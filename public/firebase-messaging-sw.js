/**
 * Firebase Cloud Messaging (FCM) Background Service Worker
 * Handles background push notifications for Web Browsers & Installed PWA ("App").
 */

importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js');

function readFirebaseConfigFromQuery() {
  try {
    const url = new URL(self.location.href);
    const apiKey = url.searchParams.get('apiKey');
    const projectId = url.searchParams.get('projectId');
    const messagingSenderId = url.searchParams.get('messagingSenderId');
    const appId = url.searchParams.get('appId');

    if (!apiKey || !projectId || !messagingSenderId || !appId) {
      return null;
    }

    return {
      apiKey,
      authDomain: url.searchParams.get('authDomain') || '',
      projectId,
      storageBucket: url.searchParams.get('storageBucket') || '',
      messagingSenderId,
      appId,
      measurementId: url.searchParams.get('measurementId') || '',
    };
  } catch {
    return null;
  }
}

const swFirebaseConfig = readFirebaseConfigFromQuery();

if (swFirebaseConfig && typeof firebase !== 'undefined') {
  if (!firebase.apps.length) {
    firebase.initializeApp(swFirebaseConfig);
  }

  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title = payload?.notification?.title || payload?.data?.title || 'VillageMart Update';
    const body =
      payload?.notification?.body ||
      payload?.data?.body ||
      'Your fresh grocery order or offer update is here!';
    const link = payload?.fcmOptions?.link || payload?.data?.link || '/orders';

    const notificationOptions = {
      body,
      icon: payload?.notification?.icon || '/favicon.svg',
      badge: '/favicon.svg',
      tag: payload?.data?.tag || 'villagemart-fcm-notification',
      data: { link, ...payload?.data },
      actions: [
        { action: 'open', title: 'View Details' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
    };

    return self.registration.showNotification(title, notificationOptions);
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetUrl = event.notification?.data?.link || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
