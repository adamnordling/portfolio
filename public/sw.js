/*
 * Uninstalls the offline service worker this site had in September 2026, which kept showing saved copies of old
 * versions. Browsers that still have it look for updates at this exact address, so the file must keep its name and
 * place. The site itself never registers it, so nobody else downloads it.
 */
self.addEventListener('install', () => {
    // Takes over from the old worker at once, rather than when every tab is closed
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        (async () => {
            const saved = await caches.keys();
            await Promise.all(saved.map(name => caches.delete(name)));
            await self.registration.unregister();

            // Open tabs still show the old version. Without the #hash, which would only scroll and not reload
            for (const tab of await self.clients.matchAll({ type: 'window' })) {
                tab.navigate(tab.url.split('#')[0]).catch(() => {});
            }
        })()
    );
});
