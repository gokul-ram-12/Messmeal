// Vercel Serverless Function to send meal push notifications
import admin from 'firebase-admin';

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT;
    if (serviceAccountKey) {
      const credentials = typeof serviceAccountKey === 'string' ? JSON.parse(serviceAccountKey) : serviceAccountKey;
      admin.initializeApp({
        credential: admin.credential.cert(credentials),
      });
    }
  } catch (err) {
    console.error('Firebase Admin init error:', err);
  }
}

export default async function handler(req, res) {
  // Fail-closed security token check
  const authHeader = req.headers.authorization;
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return res.status(500).json({ error: 'Server misconfigured: CRON_SECRET is not set.' });
  }
  if (authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!admin.apps.length) {
    return res.status(500).json({ error: 'Firebase Admin not configured. Set FIREBASE_SERVICE_ACCOUNT in Vercel.' });
  }

  try {
    const db = admin.firestore();
    const appId = process.env.MESSMEAL_APP_ID || 'messmeal-default';

    // Determine current meal in IST
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset);
    const hour = istTime.getUTCHours();
    const minute = istTime.getUTCMinutes();
    const timeInMin = hour * 60 + minute;

    let mealType = 'Meal';
    if (timeInMin >= 405 && timeInMin < 630) mealType = 'Breakfast';      // ~7:00 AM IST
    else if (timeInMin >= 705 && timeInMin < 900) mealType = 'Lunch';     // ~12:00 PM IST
    else if (timeInMin >= 945 && timeInMin < 1110) mealType = 'Snacks';   // ~4:00 PM IST
    else if (timeInMin >= 1125 && timeInMin < 1320) mealType = 'Dinner';  // ~7:00 PM IST

    // Fetch active FCM tokens from all users
    const usersSnapshot = await db.collection('artifacts').doc(appId).collection('users').get();
    const tokens = new Set();

    usersSnapshot.forEach(docSnap => {
      const data = docSnap.data();
      if (data?.notifPrefs?.mealNotif === false) return;
      if (Array.isArray(data.fcmTokens)) {
        data.fcmTokens.forEach(t => {
          if (typeof t === 'string' && t.trim()) tokens.add(t.trim());
        });
      }
      if (data.fcmToken && typeof data.fcmToken === 'string' && data.fcmToken.trim()) {
        tokens.add(data.fcmToken.trim());
      }
    });

    if (tokens.size === 0) {
      return res.status(200).json({ message: 'No registered FCM tokens found.' });
    }

    const tokenList = Array.from(tokens);
    const message = {
      notification: {
        title: `MessMeal - ${mealType} is Starting!`,
        body: `Head over to the mess hall! Check today's fresh ${mealType} menu.`,
      },
      data: {
        mealType,
        click_action: 'https://messmeal.vercel.app',
      },
      tokens: tokenList,
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    return res.status(200).json({
      success: true,
      mealType,
      successCount: response.successCount,
      failureCount: response.failureCount,
    });
  } catch (error) {
    console.error('Push error:', error);
    return res.status(500).json({ error: error.message });
  }
}
