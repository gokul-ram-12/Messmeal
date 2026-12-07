// scripts/sendMealPush.js
// 100% Free script to send meal-time push notifications via Firebase Cloud Messaging (FCM).
// Run automatically via GitHub Actions cron (7:00 AM, 12:00 PM, 4:00 PM, 7:00 PM IST) or manually.

import admin from 'firebase-admin';

// Initialize Firebase Admin with Service Account JSON from GitHub Secret
if (!admin.apps.length) {
    const serviceAccountJson = (process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '').trim();
    if (!serviceAccountJson) {
        console.error(
            '[MessMeal Push] Missing FIREBASE_SERVICE_ACCOUNT secret.\n' +
            'Download the Service Account JSON from Firebase Console > Project Settings > Service Accounts > Generate new private key,\n' +
            'and paste its entire JSON content into GitHub Repo > Settings > Secrets and variables > Actions > FIREBASE_SERVICE_ACCOUNT.'
        );
        process.exit(1);
    }

    let credentials;
    try {
        credentials = JSON.parse(serviceAccountJson);
    } catch (err) {
        console.error('[MessMeal Push] FIREBASE_SERVICE_ACCOUNT is not valid JSON:', err.message);
        process.exit(1);
    }

    admin.initializeApp({
        credential: admin.credential.cert(credentials)
    });
}

const db = admin.firestore();
const messaging = admin.messaging();
// Must match `export const appId = 'messmeal-default'` in src/lib/firebase.js
const appId = process.env.MESSMEAL_APP_ID || 'messmeal-default';

const getIstNow = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset);
    const year = istTime.getUTCFullYear();
    const month = istTime.getUTCMonth(); // 0-indexed (matches Firestore menu doc IDs)
    const dayNumber = istTime.getUTCDate();
    const hour = istTime.getUTCHours();
    const minute = istTime.getUTCMinutes();
    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(dayNumber).padStart(2, '0');
    return {
        year,
        month,
        dayNumber,
        todayStr: `${year}-${monthStr}-${dayStr}`,
        timeNum: hour * 100 + minute
    };
};

// Determine meal based on current time in IST (with tolerance for GitHub Actions cron jitter)
const getMealForCurrentTime = (timeNum) => {
    if (timeNum >= 645 && timeNum < 1030) return 'Breakfast'; // ~07:00 AM IST
    if (timeNum >= 1145 && timeNum < 1500) return 'Lunch';     // ~12:00 PM IST
    if (timeNum >= 1545 && timeNum < 1830) return 'Snacks';    // ~04:00 PM IST
    if (timeNum >= 1845 && timeNum < 2200) return 'Dinner';    // ~07:00 PM IST
    return 'Lunch';
};

const normalizeMessType = (value) => {
    const normalized = String(value || '').trim().toUpperCase();
    if (!normalized) return '';
    const aliasMap = {
        VEG: 'VEG',
        VEGETARIAN: 'VEG',
        NONVEG: 'NON-VEG',
        'NON-VEG': 'NON-VEG',
        NON_VEG: 'NON-VEG',
        SPL: 'SPL',
        'SPL STUDENT': 'SPL',
        'SPL STUDENTS': 'SPL',
        SPECIAL: 'SPL',
        'SPECIAL STUDENT': 'SPL',
        'SPECIAL STUDENTS': 'SPL'
    };
    return aliasMap[normalized] || normalized;
};

const formatMealSnippet = (rawMeal) => {
    const fallback = 'Check the webapp for today’s delicious menu!';
    if (!rawMeal) return fallback;
    const items = Array.isArray(rawMeal)
        ? rawMeal.map(item => String(item).trim()).filter(Boolean)
        : String(rawMeal).split('\n').map(item => item.trim()).filter(Boolean);
    if (items.length === 0) return fallback;
    const snippet = items.slice(0, 4).join(', ');
    return snippet.length > 120 ? snippet.slice(0, 117) + '…' : snippet;
};

const extractUserTokens = (data) => {
    const found = [];
    if (Array.isArray(data.fcmTokens)) {
        found.push(...data.fcmTokens);
    }
    if (typeof data.fcmToken === 'string' && data.fcmToken.trim()) {
        found.push(data.fcmToken.trim());
    }
    return [...new Set(found.filter(t => typeof t === 'string' && t.trim().length > 0))];
};

async function getMenuSnippetForGroup(hostel, messType, istNow, activeMeal) {
    const defaultSnippet = 'Check the webapp for today’s delicious menu!';
    if (!hostel || !messType) return { closed: false, body: defaultSnippet };

    try {
        const closureRef = db.collection('artifacts').doc(appId)
            .collection('public').doc('data')
            .collection('mess_closures').doc(`${hostel}_${messType}_${istNow.todayStr}`);
        const closureSnap = await closureRef.get();
        if (closureSnap.exists && closureSnap.data()?.isClosed) {
            return { closed: true, body: defaultSnippet };
        }

        const docId = `${hostel}_${messType}_${istNow.year}_${istNow.month}`;
        const menuSnap = await db.collection('artifacts').doc(appId)
            .collection('public').doc('data')
            .collection('menus').doc(docId).get();

        if (!menuSnap.exists) return { closed: false, body: defaultSnippet };

        const days = menuSnap.data()?.days || [];
        const dayMenu = days.find(d => Array.isArray(d.dates) && d.dates.includes(istNow.dayNumber));
        if (!dayMenu) return { closed: false, body: defaultSnippet };

        return {
            closed: false,
            body: formatMealSnippet(dayMenu[activeMeal.toLowerCase()])
        };
    } catch (e) {
        console.warn(`[MessMeal Push] Menu lookup note for ${hostel}_${messType}:`, e.message);
        return { closed: false, body: defaultSnippet };
    }
}

async function sendChunkedMulticast(tokens, title, body, activeMeal, todayStr) {
    let successCount = 0;
    let failureCount = 0;
    const CHUNK_SIZE = 500; // FCM multicast limit

    for (let i = 0; i < tokens.length; i += CHUNK_SIZE) {
        const chunk = tokens.slice(i, i + CHUNK_SIZE);
        const response = await messaging.sendEachForMulticast({
            notification: { title, body },
            data: {
                url: '/',
                meal: activeMeal,
                date: todayStr
            },
            webpush: {
                fcmOptions: { link: '/' }
            },
            tokens: chunk
        });
        successCount += response.successCount;
        failureCount += response.failureCount;
    }

    return { successCount, failureCount };
}

async function main() {
    const istNow = getIstNow();
    const activeMeal = process.env.MEAL_NAME || getMealForCurrentTime(istNow.timeNum);

    console.log(`[MessMeal Push] Running for meal: ${activeMeal} on IST date: ${istNow.todayStr} (appId: ${appId})`);

    const usersSnap = await db.collection('artifacts').doc(appId).collection('users').get();
    const groups = new Map(); // `${hostel}__${messType}` -> Set of tokens

    usersSnap.forEach(docSnap => {
        const data = docSnap.data();
        if (data?.notifPrefs?.mealNotif === false) return;

        const userTokens = extractUserTokens(data);
        if (userTokens.length === 0) return;

        const hostel = String(data.hostel || '').trim().toUpperCase();
        const messType = normalizeMessType(data.messType);
        const groupKey = `${hostel}__${messType}`;

        if (!groups.has(groupKey)) {
            groups.set(groupKey, { hostel, messType, tokens: new Set() });
        }
        const tokenSet = groups.get(groupKey).tokens;
        userTokens.forEach(t => tokenSet.add(t));
    });

    if (groups.size === 0) {
        console.log('[MessMeal Push] No registered FCM tokens found. Ensure students have enabled notifications.');
        return;
    }

    let totalSuccess = 0;
    let totalFailure = 0;

    for (const { hostel, messType, tokens } of groups.values()) {
        const tokenList = [...tokens];
        const { closed, body } = await getMenuSnippetForGroup(hostel, messType, istNow, activeMeal);
        if (closed) {
            console.log(`[MessMeal Push] Skipping ${hostel} ${messType} (${tokenList.length} tokens) — mess marked closed today.`);
            continue;
        }

        const title = `🍽️ ${activeMeal} Time! — MessMeal`;
        const { successCount, failureCount } = await sendChunkedMulticast(
            tokenList,
            title,
            body,
            activeMeal,
            istNow.todayStr
        );
        totalSuccess += successCount;
        totalFailure += failureCount;
        console.log(`[MessMeal Push] Group ${hostel || 'DEFAULT'}/${messType || 'DEFAULT'}: sent=${successCount}, failed=${failureCount}`);
    }

    console.log(`[MessMeal Push] Done. Total sent: ${totalSuccess}, Total failed: ${totalFailure}`);
}

main().catch(err => {
    console.error('[MessMeal Push] Fatal Error:', err);
    process.exit(1);
});
