// Retired: the whole site is served by the site-wide service worker at the site root. Remove old caches and unregister.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("atl-")).map((k) => caches.delete(k)))).then(() => self.registration.unregister())); });
