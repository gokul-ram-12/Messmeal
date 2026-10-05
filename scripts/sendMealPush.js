// scripts/sendMealPush.js
// 100% Free script to send meal-time push notifications via Firebase Cloud Messaging (FCM).
// Can be run manually or automatically via free GitHub Actions cron (4 times a day).

import admin from 'firebase-admin';

// Initialize Firebase Admin with Service Account JSON or environment variables
if (!admin.apps.length) {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (serviceAccountJson) {
        const credentials = JSON.parse(serviceAccountJson);
        admin.initializeApp({
            credential: admin.credential.cert(credentials)
        });
    } else {
        // Fallback to default application credentials
        admin.initializeApp();
    }
}

const db = admin.firestore();
const messaging = admin.messaging();
const appId = process.env.VITE_FIREBASE_APP_ID || 'messmeal-default';

// Determine meal based on current hour in IST (UTC + 5:30)
const getMealForCurrentTime = () => {
    const now = new Date();
    // UTC offset for IST (+5.5 hours)
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset);
    const hour = istTime.getUTCHours();
    const minute = istTime.getUTCMinutes();
    const timeNum = hour * 100 + minute;

    // Breakfast: ~07:30 (07:00 - 09:30)
    if (timeNum >= 700 && timeNum < 1000) return 'Breakfast';
    // Lunch: ~12:30 (12:00 - 14:30)
    if (timeNum >= 1200 && timeNum < 1500) return 'Lunch';
    // Snacks: ~16:45 (16:30 - 18:30)
    if (timeNum >= 1630 && timeNum < 1830) return 'Snacks';
    // Dinner: ~19:15 (19:00 - 21:30)
    if (timeNum >= 1900 && timeNum < 2200) return 'Dinner';

    return 'Lunch'; // default fallback
};

async function main() {
    const activeMeal = process.env.MEAL_NAME || getMealForCurrentTime();
    const todayStr = new Date().toISOString().split('T')[0];

    console.log(`[MessMeal Push] Running for meal: ${activeMeal} on date: ${todayStr}`);

    // 1. Fetch all registered student FCM tokens
    const usersSnap = await db.collection('artifacts').doc(appId).collection('users').get();
    const tokens = [];

    usersSnap.forEach(docSnap => {
        const data = docSnap.data();
        if (Array.isArray(data.fcmTokens) && data.fcmTokens.length > 0) {
            tokens.push(...data.fcmTokens);
        }
    });

    const uniqueTokens = [...new Set(tokens)].filter(Boolean);
    if (uniqueTokens.length === 0) {
        console.log('[MessMeal Push] No registered FCM tokens found. Ensure students have enabled notifications.');
        return;
    }

    console.log(`[MessMeal Push] Found ${uniqueTokens.length} active device token(s).`);

    // 2. Fetch today's menu from Firestore public data
    let menuSnippet = 'Check the webapp for today’s delicious menu!';
    try {
        const menuSnap = await db.collection('artifacts').doc(appId)
            .collection('public').doc('data')
            .collection('menus')
            .where('date', '==', todayStr)
            .limit(1)
            .get();

        if (!menuSnap.empty) {
            const menuData = menuSnap.docs[0].data();
            const mealText = menuData[activeMeal.toLowerCase()];
            if (mealText) {
                menuSnippet = mealText.split('\n').filter(Boolean).slice(0, 3).join(', ');
            }
        }
    } catch (e) {
        console.warn('[MessMeal Push] Menu lookup note:', e.message);
    }

    // 3. Send multicast push message
    const message = {
        notification: {
            title: `🍽️ ${activeMeal} Time! — MessMeal`,
            body: menuSnippet.length > 100 ? menuSnippet.slice(0, 100) + '…' : menuSnippet
        },
        data: {
            url: '/',
            meal: activeMeal,
            date: todayStr
        },
        tokens: uniqueTokens
    };

    const response = await messaging.sendEachForMulticast(message);
    console.log(`[MessMeal Push] Successfully sent: ${response.successCount}, Failed: ${response.failureCount}`);
}

main().catch(err => {
    console.error('[MessMeal Push] Fatal Error:', err);
    process.exit(1);
});
