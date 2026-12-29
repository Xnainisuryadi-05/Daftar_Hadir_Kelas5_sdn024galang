// Ambil dari internet dulu; pakai simpanan hanya saat offline.
const CACHE = 'absensi-v16';
const FILES = ['./', 'index.html', 'app.js', 'ui.js', 'siswa.js', 'xlsx.js', 'laporan.js', 'musik.js', 'latar.js', 'hapus.js', 'jurnal.js', 'format_siswa.xlsx', 'logo.png', 'jsQR.js', 'qrcode.js', 'config.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salin = r.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
