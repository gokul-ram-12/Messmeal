// Firebase Messaging Service Worker for MessMeal
// Handles background push notifications when the webapp is closed.

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  self.clients.claim();
});

// Handle incoming FCM push events
self.addEventListener('push', (event) => {
  let data = {
    title: '🍽️ MessMeal Notification',
    body: 'Meal session or new update is available.',
    icon: '/pwa-512x512.png',
    badge: '/pwa-192x192.png',
    url: '/'
  };

  try {
    if (event.data) {
      const payload = event.data.json();
      data = {
        title: payload.notification?.title || payload.data?.title || data.title,
        body: payload.notification?.body || payload.data?.body || data.body,
        icon: payload.notification?.icon || payload.data?.icon || data.icon,
        badge: data.badge,
        url: payload.data?.url || payload.notification?.click_action || '/'
      };
    }
  } catch (err) {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const notificationOptions = {
    body: data.body,
    icon: data.icon,
    badge: data.badge,
    tag: 'messmeal-push',
    renotify: true,
    vibrate: [200, 100, 200],
    data: {
      url: data.url
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, notificationOptions)
  );
});

// Focus or open webapp on notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
