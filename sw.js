/* Tự sinh bởi tools/build_pwa.py. Đừng sửa tay; chạy lại script khi đổi file. */
const CACHE = 'ganhbanh-3ff4b89019';
const FILES = [
 "assets/banhran/bg.jpg",
 "assets/banhran/dish_ran_duong.png",
 "assets/banhran/dish_ran_mat.png",
 "assets/banhran/dish_tieu_me.png",
 "assets/banhran/dish_tieu_thotnot.png",
 "assets/banhran/dough_ran.png",
 "assets/banhran/dough_tieu.png",
 "assets/banhran/fry_tray.png",
 "assets/banhran/jar_dauxanh.png",
 "assets/banhran/phin_empty.png",
 "assets/banhran/phin_full.png",
 "assets/banhran/plate.png",
 "assets/banhran/ran_burnt.png",
 "assets/banhran/ran_cooked.png",
 "assets/banhran/ran_frying.png",
 "assets/banhran/ran_raw.png",
 "assets/banhran/tieu_burnt.png",
 "assets/banhran/tieu_cooked.png",
 "assets/banhran/tieu_frying.png",
 "assets/banhran/tieu_raw.png",
 "assets/banhran/top_mat.png",
 "assets/banhran/top_me.png",
 "assets/banhran/top_thotnot.png",
 "assets/banhran/wood_tray.png",
 "assets/customers/face_0_angry.png",
 "assets/customers/face_0_happy.png",
 "assets/customers/face_0_neutral.png",
 "assets/customers/face_1_angry.png",
 "assets/customers/face_1_happy.png",
 "assets/customers/face_1_neutral.png",
 "assets/customers/face_2_angry.png",
 "assets/customers/face_2_happy.png",
 "assets/customers/face_2_neutral.png",
 "assets/customers/face_3_angry.png",
 "assets/customers/face_3_happy.png",
 "assets/customers/face_3_neutral.png",
 "assets/icons/apple-touch-icon.png",
 "assets/icons/icon-192.png",
 "assets/icons/icon-512.png",
 "assets/icons/icon-maskable-512.png",
 "assets/ui/boost_bell.png",
 "assets/ui/boost_candy.png",
 "assets/ui/boost_love.png",
 "assets/ui/card_green.png",
 "assets/ui/card_red.png",
 "assets/ui/card_yellow.png",
 "assets/ui/clock.png",
 "assets/ui/coin.png",
 "assets/ui/combo_meter.png",
 "assets/ui/customers.png",
 "assets/ui/flame.png",
 "assets/ui/flame_x.png",
 "assets/ui/gem.png",
 "assets/ui/heart.png",
 "assets/ui/home.jpg",
 "assets/ui/pause.png",
 "assets/ui/star.png",
 "assets/ui/thumb.png",
 "assets/ui/timer.png",
 "css/style.css",
 "index.html",
 "js/assets.js",
 "js/data.js",
 "js/game.js",
 "js/main.js",
 "js/save.js",
 "js/ui.js",
 "manifest.webmanifest"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ganhbanh-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Lấy từ bộ nhớ đệm trước, không có mới ra mạng. Bỏ qua tham số ?demo=... khi tìm.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
