// Vercel Serverless Function — Unified Meal & Notice Push Dispatcher
// Supports:
//  1) Cron / Scheduler triggers authenticated with `Authorization: Bearer <CRON_SECRET>`
//  2) Admin UI triggers authenticated with `Authorization: Bearer <Firebase ID Token>`

import admin from 'firebase-admin';

const APP_BASE_URL = 'https://messmeal4students.vercel.app';
const INVALID_TOKEN_CODES = new Set([
    'messaging/registration-token-not-registered',
    'messaging/invalid-registration-token',
    'messaging/invalid-argument'
]);

const normalizeServiceAccountEnv = (raw) => {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    const trimmed = String(raw).trim();
    if (!trimmed) return null;
    const parsed = JSON.parse(trimmed);
    if (typeof parsed.private_key === 'string') {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
    }
    return parsed;
};

const ensureAdminInitialized = () => {
    if (admin.apps.length) return true;
    const rawCreds = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT;
    const credentials = normalizeServiceAccountEnv(rawCreds);
    if (!credentials) return false;
    admin.initializeApp({
        credential: admin.credential.cert(credentials)
    });
    return true;
};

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

const detectMealByIstTime = (timeNum) => {
    if (timeNum >= 630 && timeNum < 1030) return 'Breakfast'; // ~7:00 AM IST
    if (timeNum >= 1130 && timeNum < 1500) return 'Lunch';     // ~12:00 PM IST
    if (timeNum >= 1530 && timeNum < 1830) return 'Snacks';    // ~4:00 PM IST
    if (timeNum >= 1830 && timeNum < 2200) return 'Dinner';    // ~7:00 PM IST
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
    const fallback = 'Check MessMeal for today’s menu!';
    if (!rawMeal) return fallback;
    const items = Array.isArray(rawMeal)
        ? rawMeal.map(item => String(item).trim()).filter(Boolean)
        : String(rawMeal).split('\n').map(item => item.trim()).filter(Boolean);
    if (items.length === 0) return fallback;
    const snippet = items.slice(0, 4).join(', ');
    return snippet.length > 120 ? `${snippet.slice(0, 117)}…` : snippet;
};

const extractUserTokens = (data) => {
    const found = [];
    if (Array.isArray(data?.fcmTokens)) {
        found.push(...data.fcmTokens);
    }
    if (typeof data?.fcmToken === 'string' && data.fcmToken.trim()) {
        found.push(data.fcmToken.trim());
    }
    return [...new Set(found.filter(t => typeof t === 'string' && t.trim().length > 0))];
};

async function getMenuSnippetForGroup(db, appId, hostel, messType, istNow, activeMeal) {
    const defaultSnippet = `Head to the mess hall for ${activeMeal}! Tap to view today’s menu.`;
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
    } catch {
        return { closed: false, body: defaultSnippet };
    }
}

async function sendMulticastWithCleanup(messaging, db, appId, entries, title, body, extraData = {}) {
    // entries: [{ token, userRef: DocumentReference }]
    if (entries.length === 0) return { successCount: 0, failureCount: 0, cleanedCount: 0 };

    const tokenToRefs = new Map();
    entries.forEach(({ token, userRef }) => {
        if (!tokenToRefs.has(token)) tokenToRefs.set(token, new Set());
        if (userRef) tokenToRefs.get(token).add(userRef);
    });

    const uniqueTokens = [...tokenToRefs.keys()];
    let successCount = 0;
    let failureCount = 0;
    const staleByRef = new Map();

    const CHUNK_SIZE = 500;
    for (let i = 0; i < uniqueTokens.length; i += CHUNK_SIZE) {
        const chunk = uniqueTokens.slice(i, i + CHUNK_SIZE);
        const response = await messaging.sendEachForMulticast({
            notification: { title, body },
            data: {
                url: '/',
                title,
                body,
                ...extraData
            },
            webpush: {
                headers: { Urgency: 'high' },
                notification: {
                    icon: '/pwa-512x512.png',
                    badge: '/pwa-192x192.png'
                },
                fcmOptions: { link: APP_BASE_URL }
            },
            tokens: chunk
        });

        successCount += response.successCount;
        failureCount += response.failureCount;

        response.responses.forEach((resp, idx) => {
            if (!resp.success && resp.error && INVALID_TOKEN_CODES.has(resp.error.code)) {
                const badToken = chunk[idx];
                const refs = tokenToRefs.get(badToken);
                if (refs) {
                    refs.forEach((ref) => {
                        if (!staleByRef.has(ref.path)) staleByRef.set(ref.path, { ref, tokens: [] });
                        staleByRef.get(ref.path).tokens.push(badToken);
                    });
                }
            }
        });
    }

    // Remove dead FCM tokens so subsequent sends remain clean and fast
    let cleanedCount = 0;
    if (staleByRef.size > 0) {
        const cleanupOps = [...staleByRef.values()].map(async ({ ref, tokens }) => {
            try {
                await db.runTransaction(async (transaction) => {
                    const userSnap = await transaction.get(ref);
                    if (!userSnap.exists) return;

                    const updates = {
                        fcmTokens: admin.firestore.FieldValue.arrayRemove(...tokens)
                    };
                    if (tokens.includes(userSnap.data()?.fcmToken)) {
                        updates.fcmToken = admin.firestore.FieldValue.delete();
                    }
                    transaction.update(ref, updates);
                });
                cleanedCount += tokens.length;
            } catch (error) {
                console.warn(`Failed to clean stale push tokens for ${ref.path}:`, error);
            }
        });
        await Promise.all(cleanupOps);
    }

    return { successCount, failureCount, cleanedCount };
}

async function authenticateRequest(req, db, appId) {
    const authHeader = String(req.headers.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cronSecret = process.env.CRON_SECRET;

    if (!bearer) {
        return { ok: false, status: 401, error: 'Missing Authorization Bearer token.' };
    }

    // 1) Automated cron / external scheduler check
    if (cronSecret && bearer === cronSecret) {
        return { ok: true, mode: 'cron', role: 'system', assignedHostels: [] };
    }

    // 2) Admin UI authenticated Firebase ID token check
    try {
        const decoded = await admin.auth().verifyIdToken(bearer);
        const userSnap = await db.collection('artifacts').doc(appId).collection('users').doc(decoded.uid).get();
        if (!userSnap.exists) {
            return { ok: false, status: 403, error: 'User profile not found.' };
        }
        const userData = userSnap.data() || {};
        if (!['super_admin', 'admin', 'mini_admin'].includes(userData.role)) {
            return { ok: false, status: 403, error: 'Admin privileges required.' };
        }
        if (userData.role === 'mini_admin' &&
            (userData.approved !== true || userData.adminApproved !== true)) {
            return { ok: false, status: 403, error: 'Approved mini-admin access required.' };
        }
        return {
            ok: true,
            mode: 'admin',
            uid: decoded.uid,
            role: userData.role,
            assignedHostels: Array.isArray(userData.assignedHostels)
                ? userData.assignedHostels.map(h => String(h).trim().toUpperCase())
                : []
        };
    } catch {
        if (!cronSecret) {
            return { ok: false, status: 500, error: 'Server misconfigured: CRON_SECRET is not set and token is not a valid Firebase ID token.' };
        }
        return { ok: false, status: 401, error: 'Unauthorized token.' };
    }
}

export default async function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        if (!ensureAdminInitialized()) {
            return res.status(500).json({ error: 'Firebase Admin not configured. Set FIREBASE_SERVICE_ACCOUNT in Vercel.' });
        }
    } catch (initErr) {
        return res.status(500).json({ error: `Firebase Admin init failed: ${initErr.message}` });
    }

    const db = admin.firestore();
    const messaging = admin.messaging();
    const appId = process.env.MESSMEAL_APP_ID || 'messmeal-default';

    const auth = await authenticateRequest(req, db, appId);
    if (!auth.ok) {
        return res.status(auth.status).json({ error: auth.error });
    }

    try {
        const body = req.method === 'POST' && typeof req.body === 'object' && req.body ? req.body : {};
        const pushType = String(body.type || req.query?.type || 'meal').toLowerCase();
        if (!['meal', 'notice'].includes(pushType)) {
            return res.status(400).json({ error: 'Unsupported push type.' });
        }
        const istNow = getIstNow();

        const usersSnap = await db.collection('artifacts').doc(appId).collection('users').get();

        // ── Mode A: Instant Notice Push Broadcast ────────────────────────────────────
        if (pushType === 'notice') {
            if (auth.mode === 'cron') {
                return res.status(400).json({ error: 'Notice push requires Admin authorization.' });
            }

            const titleText = String(body.title || '').trim();
            const msgText = String(body.message || '').trim();
            if (!titleText) {
                return res.status(400).json({ error: 'Notice title is required.' });
            }

            let targetHostels = Array.isArray(body.targetHostels) && body.targetHostels.length > 0
                ? body.targetHostels.map(h => String(h).trim().toUpperCase())
                : ['ALL'];
            const targetMessTypes = Array.isArray(body.targetMessTypes) && body.targetMessTypes.length > 0
                ? body.targetMessTypes.map(m => normalizeMessType(m) || 'ALL')
                : ['ALL'];

            // Enforce mini_admin hostel boundary on server as well
            if (auth.role === 'mini_admin') {
                const allowed = new Set(auth.assignedHostels);
                targetHostels = targetHostels.includes('ALL')
                    ? [...allowed]
                    : targetHostels.filter(h => allowed.has(h));
                if (targetHostels.length === 0) {
                    return res.status(403).json({ error: 'No authorized hostels selected for mini_admin.' });
                }
            }

            const entries = [];
            usersSnap.forEach(docSnap => {
                const data = docSnap.data();
                if (data?.notifPrefs?.noticeNotif === false) return;

                const userHostel = String(data.hostel || '').trim().toUpperCase();
                const userMess = normalizeMessType(data.messType);

                const hostelMatch = targetHostels.includes('ALL') || targetHostels.includes(userHostel);
                const messMatch = targetMessTypes.includes('ALL') || targetMessTypes.includes(userMess);
                if (!hostelMatch || !messMatch) return;

                extractUserTokens(data).forEach(token => {
                    entries.push({ token, userRef: docSnap.ref });
                });
            });

            if (entries.length === 0) {
                return res.status(200).json({
                    success: true,
                    type: 'notice',
                    registeredDevices: 0,
                    successCount: 0,
                    failureCount: 0,
                    message: 'Notice saved, no target devices had push tokens registered.'
                });
            }

            const pushTitle = `📢 Mess Notice: ${titleText}`;
            const pushBody = msgText.length > 140 ? `${msgText.slice(0, 137)}…` : (msgText || 'Tap to view the new MessMeal notice.');
            const stats = await sendMulticastWithCleanup(messaging, db, appId, entries, pushTitle, pushBody, {
                type: 'notice',
                date: istNow.todayStr
            });

            return res.status(200).json({
                success: true,
                type: 'notice',
                registeredDevices: entries.length,
                ...stats
            });
        }

        // ── Mode B: Scheduled or Admin-Triggered Meal Time Push ──────────────────────
        const requestedMeal = String(body.meal || req.query?.meal || '').trim();
        const validMeals = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
        const activeMeal = validMeals.find(m => m.toLowerCase() === requestedMeal.toLowerCase()) ||
            detectMealByIstTime(istNow.timeNum);

        if (auth.role === 'mini_admin') {
            return res.status(403).json({ error: 'Only Admin or Super Admin can send campus-wide meal pushes.' });
        }

        const groups = new Map(); // `${hostel}__${messType}` -> { hostel, messType, entries: [] }
        usersSnap.forEach(docSnap => {
            const data = docSnap.data();
            if (data?.notifPrefs?.mealNotif === false) return;

            const userTokens = extractUserTokens(data);
            if (userTokens.length === 0) return;

            const hostel = String(data.hostel || '').trim().toUpperCase();
            const messType = normalizeMessType(data.messType);
            const groupKey = `${hostel}__${messType}`;
            if (!groups.has(groupKey)) {
                groups.set(groupKey, { hostel, messType, entries: [] });
            }
            const bucket = groups.get(groupKey).entries;
            userTokens.forEach(token => bucket.push({ token, userRef: docSnap.ref }));
        });

        if (groups.size === 0) {
            return res.status(200).json({
                success: true,
                type: 'meal',
                meal: activeMeal,
                registeredDevices: 0,
                successCount: 0,
                failureCount: 0,
                message: 'No registered FCM tokens found. Ask students to click Allow Notifications.'
            });
        }

        let totalDevices = 0;
        let totalSuccess = 0;
        let totalFailure = 0;
        let totalCleaned = 0;

        const groupResults = await Promise.all(
            [...groups.values()].map(async ({ hostel, messType, entries }) => {
                const { closed, body: snippet } = await getMenuSnippetForGroup(db, appId, hostel, messType, istNow, activeMeal);
                if (closed) return { devices: 0, successCount: 0, failureCount: 0, cleanedCount: 0 };

                const title = `🍽️ ${activeMeal} Time! — MessMeal`;
                const stats = await sendMulticastWithCleanup(messaging, db, appId, entries, title, snippet, {
                    type: 'meal',
                    meal: activeMeal,
                    date: istNow.todayStr
                });
                return {
                    devices: entries.length,
                    successCount: stats.successCount,
                    failureCount: stats.failureCount,
                    cleanedCount: stats.cleanedCount
                };
            })
        );

        groupResults.forEach((r) => {
            totalDevices += r.devices;
            totalSuccess += r.successCount;
            totalFailure += r.failureCount;
            totalCleaned += r.cleanedCount;
        });

        return res.status(200).json({
            success: true,
            type: 'meal',
            meal: activeMeal,
            date: istNow.todayStr,
            registeredDevices: totalDevices,
            successCount: totalSuccess,
            failureCount: totalFailure,
            cleanedCount: totalCleaned
        });
    } catch (error) {
        console.error('Unified Push Error:', error);
        return res.status(500).json({ error: error.message || 'Push dispatch failed' });
    }
}
