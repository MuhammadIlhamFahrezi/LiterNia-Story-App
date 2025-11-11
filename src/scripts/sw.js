import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { StaleWhileRevalidate, CacheFirst } from "workbox-strategies";
import { CacheableResponsePlugin } from "workbox-cacheable-response";
import { ExpirationPlugin } from "workbox-expiration";
import CONFIG from "./config";

precacheAndRoute(self.__WB_MANIFEST || []);

registerRoute(
  ({ url }) => url.origin === new URL(CONFIG.BASE_URL).origin,
  new StaleWhileRevalidate({
    cacheName: "story-api-cache",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 30 * 24 * 60 * 60,
      }),
    ],
  })
);

registerRoute(
  ({ url }) =>
    url.href.startsWith("https://tile.openstreetmap.org") ||
    url.href.startsWith("https://api.maptiler.com") ||
    url.href.startsWith("https://server.arcgisonline.com"),
  new CacheFirst({
    cacheName: "map-tiles-cache",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 24 * 60 * 60,
      }),
    ],
  })
);

registerRoute(
  ({ url }) =>
    url.origin === "https://fonts.googleapis.com" ||
    url.origin === "https://fonts.gstatic.com",
  new CacheFirst({
    cacheName: "google-fonts-cache",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
    ],
  })
);

self.addEventListener("push", (event) => {
  console.log("Service Worker: Push Received.");

  let data;
  try {
    data = event.data.json();
  } catch (e) {
    data = {
      title: "Push Notification",
      options: {
        body: "Tidak ada payload data.",
        data: { url: "/" },
      },
    };
  }

  const title = data.title;
  const options = {
    body: data.options.body,
    icon: "./images/logo-liternia.png",
    data: {
      url: data.options.data.url || "/",
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked.");

  event.notification.close();

  const urlToOpen = event.notification.data.url;

  event.waitUntil(
    clients.matchAll({ type: "window" }).then((clientsArr) => {
      const hadWindowToFocus = clientsArr.some((windowClient) =>
        windowClient.url.endsWith(urlToOpen)
          ? (windowClient.focus(), true)
          : false
      );

      if (!hadWindowToFocus) {
        clients
          .openWindow(urlToOpen)
          .then((windowClient) => (windowClient ? windowClient.focus() : null));
      }
    })
  );
});
