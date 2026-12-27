// Use the newest version when online, the saved copy when offline.
const C = 'blockling-bay';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.json', 'icon-192.png', 'sounds.js', 'cats.js', 'kin.js', 'petvoice.js', 'jade.js', 'choc.js', 'butter.js', 'themes.js', 'scene.js', 'ambience.js', 'music.js', 'letters.js', 'pieces.js', 'decor.js', 'menus.js', 'rooms.js', 'homes/treehouse.js', 'homes/spring.js', 'homes/train.js', 'homes/moon.js', 'homes/bookshop.js', 'homes/greenhouse.js', 'homes/camper.js', 'homes/flowers.js', 'homes/sea.js', 'arrange.js', 'pantry.js', 'toys.js', 'roam.js', 'stories.js', 'tales.js', 'cheer.js', 'wishes.js', 'door.js', 'catroom.js', 'perch.js', 'catvoice.js', 'daily.js', 'backup.js', 'hideouts.js', 'seek.js', 'backdrop.js', 'places.js', 'differ.js', 'catmap.js', 'match.js', 'merge.js', 'rugs.js', 'unwind.js', 'todays.js', 'support.js', 'hub.js', 'admin.js', ...['ice', 'lava', 'cats', 'brick', 'jade', 'pinkice', 'galaxy', 'soap', 'wrap', 'choc', 'bakery', 'boba', 'shell', 'autumn', 'winter', 'spring', 'butter', 'china'].map(n => `looks/${n}.png`), ...[1, 2, 3, 4, 5, 6, 7].map(n => `looks/butter-${n}.webp`)]))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); return r; }).catch(() => caches.match(e.request)));
});
