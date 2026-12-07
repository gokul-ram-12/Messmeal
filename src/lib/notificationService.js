// src/lib/notificationService.js
// Handles in-app, service-worker, and FCM push notifications for MessMeal.

import { getTimeMinutes, format12H } from './utils';
import { MEAL_ORDER, DEFAULT_MEAL_TIMINGS } from './constants';
import { getToken } from 'firebase/messaging';
import { ensureMessagingInstance, db, appId } from './firebase';
import { doc, setDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';

/** ─── Permission management ─────────────────────────────── */

export const getNotifPermission = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
};

export const requestNotifPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    try {
        const result = await Notification.requestPermission();
        return result;
    } catch (err) {
        console.warn("Permission request error:", err);
        return 'denied';
    }
};

/** ─── FCM Device Token Registration ─────────────────────── */

export const registerFCMToken = async (userId) => {
    if (!userId) return null;
    if (getNotifPermission() !== 'granted') return null;

    try {
        const messaging = await ensureMessagingInstance();
        if (!messaging) return null;

        let serviceWorkerRegistration;
        if ('serviceWorker' in navigator) {
            try {
                // Keep FCM SW on its dedicated scope so it does not replace the PWA /sw.js
                serviceWorkerRegistration = await navigator.serviceWorker.register(
                    '/firebase-messaging-sw.js',
                    { scope: '/firebase-cloud-messaging-push-scope' }
                );
            } catch (swErr) {
                console.warn("FCM service worker registration note:", swErr?.message || swErr);
            }
        }

        const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
        const token = await getToken(messaging, {
            ...(vapidKey ? { vapidKey } : {}),
            ...(serviceWorkerRegistration ? { serviceWorkerRegistration } : {})
        });

        if (token) {
            // Store token in student document in Firestore for backend push triggers
            await setDoc(doc(db, 'artifacts', appId, 'users', userId), {
                fcmToken: token,
                fcmTokens: arrayUnion(token),
                lastTokenSync: serverTimestamp()
            }, { merge: true });
            return token;
        }
    } catch (err) {
        console.warn("FCM token registration note:", err?.message || err);
    }
    return null;
};

/** ─── Robust local notification helper ──────────────────── */

export const showLocalNotification = async (title, body, icon = '/pwa-512x512.png') => {
    if (getNotifPermission() !== 'granted') return;

    // Prefer service-worker notification (works on Android Chrome, desktop & iOS PWA)
    if ('serviceWorker' in navigator) {
        try {
            const reg = await navigator.serviceWorker.ready;
            await reg.showNotification(title, {
                body,
                icon,
                badge: '/pwa-192x192.png',
                tag: `messmeal-${Date.now()}`,
                renotify: false,
                vibrate: [200, 100, 200],
                data: { url: '/' }
            });
            return;
        } catch (swErr) {
            console.warn("ServiceWorker showNotification failed, trying window fallback:", swErr);
        }
    }

    // Window Notification fallback (desktop only)
    try {
        new Notification(title, { body, icon });
    } catch {
        // Safe ignore on mobile where new Notification() throws TypeError
    }
};

/** ─── Meal-time notification scheduler ─────────────────────
 *  Schedules browser timeouts so that at meal start minute,
 *  a notification fires with the meal name and menu.
 */

let _scheduledTimers = [];

export const clearMealNotifTimers = () => {
    _scheduledTimers.forEach(clearTimeout);
    _scheduledTimers = [];
};

export const scheduleMealNotifications = ({
    activeTimings,
    menu,        // menu object { breakfast, lunch, snacks, dinner }
    notifPrefs,  // { mealNotif: bool, noticeNotif: bool }
}) => {
    clearMealNotifTimers();
    if (!notifPrefs?.mealNotif) return;
    if (getNotifPermission() !== 'granted') return;

    const now = new Date();
    const todayMidnight = new Date(now);
    todayMidnight.setHours(0, 0, 0, 0);

    MEAL_ORDER.forEach(meal => {
        const timing = activeTimings?.[meal] || DEFAULT_MEAL_TIMINGS[meal];
        if (!timing?.start) return;

        const [h, m] = timing.start.split(':').map(Number);
        const mealTime = new Date(todayMidnight);
        mealTime.setHours(h, m, 0, 0);

        const msUntil = mealTime.getTime() - now.getTime();
        if (msUntil <= 0) return; // Already past this meal today

        const menuText = menu?.[meal.toLowerCase()] || 'Menu is being served.';
        const formattedTime = format12H(timing.start);

        const timerId = setTimeout(() => {
            showLocalNotification(
                `🍽️ ${meal} Time! — ${formattedTime}`,
                menuText.length > 120 ? menuText.slice(0, 120) + '…' : menuText
            );
        }, msUntil);

        _scheduledTimers.push(timerId);
    });
};

/** ─── Notice push notification helper ────────────────────── */

export const maybeNotifyNotice = (notice, notifPrefs) => {
    if (!notifPrefs?.noticeNotif) return;
    if (getNotifPermission() !== 'granted') return;

    const seenKey = `notif_seen_${notice.id}`;
    if (sessionStorage.getItem(seenKey)) return;
    sessionStorage.setItem(seenKey, '1');

    showLocalNotification(
        `📢 Mess Notice: ${notice.title}`,
        notice.message?.length > 120 ? notice.message.slice(0, 120) + '…' : notice.message
    );
};
