// src/lib/notificationService.js
// Handles in-app, service-worker, sound, and FCM push notifications for MessMeal.

import { format12H } from './utils';
import { MEAL_ORDER, DEFAULT_MEAL_TIMINGS } from './constants';
import { getToken, onMessage } from 'firebase/messaging';
import { ensureMessagingInstance, db, appId } from './firebase';
import { doc, setDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';

/** ─── Notification Sound (Web Audio Chime) ──────────────── */

let _audioCtx = null;

const getAudioContext = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!_audioCtx) {
        _audioCtx = new AudioCtx();
    }
    return _audioCtx;
};

// Unlock AudioContext on first user interaction so async notifications can play sound
if (typeof window !== 'undefined') {
    const unlockAudio = () => {
        try {
            const ctx = getAudioContext();
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }
        } catch {
            // ignore
        }
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
}

export const playNotificationSound = async () => {
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
            await ctx.resume().catch(() => {});
        }
        if (ctx.state !== 'running') return;

        const now = ctx.currentTime;
        const playTone = (freq, startOffset, duration) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + startOffset);

            gain.gain.setValueAtTime(0.001, now + startOffset);
            gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + startOffset);
            osc.stop(now + startOffset + duration);
        };

        playTone(880, 0, 0.16);
        playTone(1174.66, 0.12, 0.24);
    } catch {
        // Safe fallback if browser blocks autoplay audio
    }
};

/** ─── Permission & Prefs Management ────────────────────── */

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
        console.warn('Permission request error:', err);
        return 'denied';
    }
};

export const syncNotifPrefsToFirestore = async (userId, prefs) => {
    if (!userId || !prefs) return;
    try {
        await setDoc(doc(db, 'artifacts', appId, 'users', userId), {
            notifPrefs: {
                mealNotif: prefs.mealNotif !== false,
                noticeNotif: prefs.noticeNotif !== false
            },
            updatedAt: serverTimestamp()
        }, { merge: true });
    } catch (err) {
        console.warn('Could not sync notification preferences:', err?.message || err);
    }
};

/** ─── FCM Device Token Registration & Foreground Listener ─ */

const waitForServiceWorkerActive = (registration, timeoutMs = 5000) => {
    if (!registration) return Promise.resolve(null);
    if (registration.active) return Promise.resolve(registration);

    return new Promise((resolve) => {
        const sw = registration.installing || registration.waiting;
        if (!sw) {
            resolve(registration);
            return;
        }
        const timer = setTimeout(() => resolve(registration), timeoutMs);
        const onStateChange = () => {
            if (sw.state === 'activated' || sw.state === 'redundant') {
                clearTimeout(timer);
                sw.removeEventListener('statechange', onStateChange);
                resolve(registration);
            }
        };
        sw.addEventListener('statechange', onStateChange);
    });
};

export const registerFCMToken = async (userId) => {
    if (!userId) return { ok: false, token: null, reason: 'Not signed in' };
    const permission = getNotifPermission();
    if (permission === 'unsupported') {
        return { ok: false, token: null, reason: 'Browser does not support push notifications' };
    }
    if (permission !== 'granted') {
        return { ok: false, token: null, reason: permission === 'denied' ? 'Blocked in browser settings' : 'Permission not granted yet' };
    }

    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
    if (!vapidKey) {
        return { ok: false, token: null, reason: 'VAPID public key (VITE_FIREBASE_VAPID_KEY) missing' };
    }

    try {
        const messaging = await ensureMessagingInstance();
        if (!messaging) {
            return { ok: false, token: null, reason: 'Push messaging unavailable in this browser/session (try installing PWA on iOS)' };
        }

        let serviceWorkerRegistration;
        if ('serviceWorker' in navigator) {
            try {
                // Dedicated scope prevents replacing the Workbox PWA /sw.js
                const reg = await navigator.serviceWorker.register(
                    '/firebase-messaging-sw.js',
                    { scope: '/firebase-cloud-messaging-push-scope' }
                );
                serviceWorkerRegistration = await waitForServiceWorkerActive(reg);
            } catch (swErr) {
                console.warn('FCM service worker registration note:', swErr?.message || swErr);
            }
        }

        const token = await getToken(messaging, {
            vapidKey,
            ...(serviceWorkerRegistration ? { serviceWorkerRegistration } : {})
        });

        if (token) {
            await setDoc(doc(db, 'artifacts', appId, 'users', userId), {
                fcmToken: token,
                fcmTokens: arrayUnion(token),
                lastTokenSync: serverTimestamp()
            }, { merge: true });
            return { ok: true, token, reason: 'Device synced for background push' };
        }
        return { ok: false, token: null, reason: 'No push token returned by browser' };
    } catch (err) {
        const msg = err?.message || String(err);
        console.warn('FCM token registration note:', msg);
        return { ok: false, token: null, reason: msg };
    }
};

export const subscribeForegroundFCM = async (onPayload) => {
    try {
        const messaging = await ensureMessagingInstance();
        if (!messaging) return () => {};
        return onMessage(messaging, (payload) => {
            onPayload?.(payload);
        });
    } catch {
        return () => {};
    }
};

/** ─── Robust local notification helper ──────────────────── */

export const showLocalNotification = async (title, body, icon = '/pwa-512x512.png') => {
    playNotificationSound();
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
                renotify: true,
                silent: false,
                vibrate: [200, 100, 200],
                data: { url: '/' }
            });
            return;
        } catch (swErr) {
            console.warn('ServiceWorker showNotification failed, trying window fallback:', swErr);
        }
    }

    // Window Notification fallback (desktop only)
    try {
        new Notification(title, { body, icon, silent: false });
    } catch {
        // Safe ignore on mobile where new Notification() throws TypeError
    }
};

/** ─── Meal-time notification scheduler (Timers + Wake-Resistant Catch-Up) ─ */

let _scheduledTimers = [];
let _mealPollInterval = null;
let _visibilityHandler = null;

export const clearMealNotifTimers = () => {
    _scheduledTimers.forEach(clearTimeout);
    _scheduledTimers = [];
    if (_mealPollInterval) {
        clearInterval(_mealPollInterval);
        _mealPollInterval = null;
    }
    if (_visibilityHandler && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', _visibilityHandler);
        _visibilityHandler = null;
    }
};

const getTodayKey = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const scheduleMealNotifications = ({
    activeTimings,
    menu,
    notifPrefs,
    onInAppAlert
}) => {
    clearMealNotifTimers();
    if (!notifPrefs?.mealNotif) return;

    const fireMealIfDue = (meal, timing, now) => {
        if (!timing?.start) return;
        const [h, m] = timing.start.split(':').map(Number);
        if (Number.isNaN(h) || Number.isNaN(m)) return;

        const mealStart = new Date(now);
        mealStart.setHours(h, m, 0, 0);

        const diffMs = now.getTime() - mealStart.getTime();
        // Trigger if right at meal start or caught up within a 20-minute window after sleeping
        if (diffMs < 0 || diffMs > 20 * 60 * 1000) return;

        const todayKey = getTodayKey(now);
        const firedStorageKey = `messmeal_meal_fired_${todayKey}_${meal}`;
        try {
            if (localStorage.getItem(firedStorageKey)) return;
            localStorage.setItem(firedStorageKey, '1');
        } catch {
            // ignore storage errors
        }

        const rawMenuText = menu?.[meal.toLowerCase()];
        const menuText = typeof rawMenuText === 'string' && rawMenuText.trim()
            ? rawMenuText.trim()
            : 'Menu is now being served!';
        const snippet = menuText.length > 120 ? `${menuText.slice(0, 120)}…` : menuText;
        const title = `🍽️ ${meal} Time! — ${format12H(timing.start)}`;

        onInAppAlert?.(meal, title, snippet);
        if (getNotifPermission() === 'granted') {
            showLocalNotification(title, snippet);
        } else {
            playNotificationSound();
        }
    };

    const runCheckAndArmTimers = () => {
        const now = new Date();
        const todayMidnight = new Date(now);
        todayMidnight.setHours(0, 0, 0, 0);

        // Clear old exact timers before re-arming
        _scheduledTimers.forEach(clearTimeout);
        _scheduledTimers = [];

        MEAL_ORDER.forEach((meal) => {
            const timing = activeTimings?.[meal] || DEFAULT_MEAL_TIMINGS[meal];
            if (!timing?.start) return;

            fireMealIfDue(meal, timing, now);

            const [h, m] = timing.start.split(':').map(Number);
            if (Number.isNaN(h) || Number.isNaN(m)) return;
            const mealTime = new Date(todayMidnight);
            mealTime.setHours(h, m, 0, 0);

            const msUntil = mealTime.getTime() - now.getTime();
            if (msUntil > 0) {
                const timerId = setTimeout(() => {
                    fireMealIfDue(meal, timing, new Date());
                }, msUntil);
                _scheduledTimers.push(timerId);
            }
        });
    };

    runCheckAndArmTimers();
    // 30-second heartbeat catches browsers that suspend setTimeout when backgrounded
    _mealPollInterval = setInterval(runCheckAndArmTimers, 30000);

    if (typeof document !== 'undefined') {
        _visibilityHandler = () => {
            if (document.visibilityState === 'visible') {
                runCheckAndArmTimers();
            }
        };
        document.addEventListener('visibilitychange', _visibilityHandler);
    }
};

/** ─── Notice push notification helper ────────────────────── */

export const maybeNotifyNotice = (notice, notifPrefs) => {
    if (notifPrefs?.noticeNotif === false) return;

    const seenKey = `notif_seen_${notice.id}`;
    if (sessionStorage.getItem(seenKey)) return;
    sessionStorage.setItem(seenKey, '1');

    showLocalNotification(
        `📢 Mess Notice: ${notice.title}`,
        notice.message?.length > 120 ? `${notice.message.slice(0, 120)}…` : notice.message
    );
};
