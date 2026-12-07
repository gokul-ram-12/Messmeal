// src/lib/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
    getFirestore,
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager
} from 'firebase/firestore';
import { getMessaging, isSupported } from 'firebase/messaging';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

  const REQUIRED_FIREBASE_ENV_KEYS = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID'
  ];

  export const getMissingFirebaseEnvVars = () => {
    return REQUIRED_FIREBASE_ENV_KEYS.filter((key) => {
      const value = import.meta.env[key];
      return typeof value !== 'string' || value.trim().length === 0;
    });
  };

  export const hasValidFirebaseConfig = () => getMissingFirebaseEnvVars().length === 0;

export const app = initializeApp(firebaseConfig);
if (typeof window !== 'undefined' && import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY) {
    try {
        initializeAppCheck(app, {
            provider: new ReCaptchaV3Provider(import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY),
            isTokenAutoRefreshEnabled: true
        });
    } catch (err) {
        console.warn('App Check initialization skipped:', err);
    }
}
export const auth = getAuth(app);

// Initialize Firestore with persistent local cache (multi-tab safe)
let dbInstance;
try {
    dbInstance = initializeFirestore(app, {
        localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
        })
    });
} catch {
    // Fallback to non-configured instance if environment does not support this API
    dbInstance = getFirestore(app);
}
export const db = dbInstance;
export const appId = 'messmeal-default';

// Initialize Messaging conditionally (not supported in all browsers)
// Keep messaging internal - don't export to avoid initialization issues
let messagingInstance = null;

const messagingInitPromise = (async () => {
  try {
    const supported = await isSupported();
    if (supported) {
      messagingInstance = getMessaging(app);
    }
  } catch (err) {
    console.warn('Messaging not supported:', err);
  }
  return messagingInstance;
})();

// Safe exports
export const getMessagingInstance = () => messagingInstance;
export const ensureMessagingInstance = () => messagingInitPromise;
