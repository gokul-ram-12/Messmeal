import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import { registerSW } from 'virtual:pwa-register'

// Register Service Worker for PWA with seamless background auto-update
if ('serviceWorker' in navigator) {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // Automatically apply update and refresh without forcing logout or annoying confirm popups
      updateSW(true);
    },
    onOfflineReady() {
      console.log('App ready to work offline');
    },
    onRegisteredSW(swUrl, r) {
      if (r) {
        // Check for updates when user returns to or opens the app
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible' && navigator.onLine) {
            r.update().catch(() => {});
          }
        });
        // Also check every 15 minutes
        setInterval(() => {
          if (navigator.onLine) {
            r.update().catch(() => {});
          }
        }, 15 * 60 * 1000);
      }
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)