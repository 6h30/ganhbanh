/* Hình ảnh. Khóa nào chưa khai báo ở GB.ASSETS sẽ tự dùng emoji làm hình tạm.
   Hình được cắt từ thư mục art/ bằng tools/slice.py. Danh sách khóa: xem assets/README.md */
window.GB = window.GB || {};

(function () {
  const A = {};
  const R = 'assets/banhran/', U = 'assets/ui/', C = 'assets/customers/';

  // ----- Quán 1: Gánh Bánh Rán -----
  A['bg.banhran'] = R + 'bg.jpg';
  A['station.banhran.cooker'] = R + 'fry_tray.png';
  A['station.banhran.plate'] = R + 'plate.png';
  ['ran', 'tieu'].forEach(b => {
    A['dough.' + b] = R + 'dough_' + b + '.png';
    A['base.' + b + '.raw'] = R + b + '_raw.png';
    A['base.' + b + '.frying'] = R + b + '_frying.png';
    A['base.' + b + '.cooked'] = R + b + '_cooked.png';
    A['base.' + b + '.burnt'] = R + b + '_burnt.png';
  });
  A['dish.ran+mat'] = R + 'dish_ran_mat.png';
  A['dish.tieu+me'] = R + 'dish_tieu_me.png';
  A['dish.tieu+thotnot'] = R + 'dish_tieu_thotnot.png';
  A['top.me'] = R + 'top_me.png';
  A['top.mat'] = R + 'top_mat.png';
  A['top.thotnot'] = R + 'top_thotnot.png';
  A['drink.caphe'] = R + 'phin_full.png';
  A['drink.caphe.empty'] = R + 'phin_empty.png';

  // ----- Khách: 4 nhân vật x 3 biểu cảm -----
  for (let i = 0; i < 4; i++) ['happy', 'neutral', 'angry'].forEach(m => {
    A['face.' + i + '.' + m] = C + 'face_' + i + '_' + m + '.png';
  });

  // ----- Biểu tượng giao diện -----
  ['thumb', 'customers', 'flame', 'flame_x', 'pause', 'coin', 'star', 'heart', 'gem', 'timer', 'clock',
   'boost_love', 'boost_candy', 'boost_bell']
    .forEach(n => { A['ui.' + n] = U + n + '.png'; });

  A['bg.home'] = U + 'home.jpg';

  // ----- Hình tự vẽ bằng tools/gen_art.py cho các quán chưa có hình riêng -----
  const G = 'assets/gen/';
  A['ui.trash'] = G + 'trash.png';
  GB.RESTAURANTS.forEach(r => {
    if (A['bg.' + r.id]) return;                       // quán đã có hình riêng
    A['bg.' + r.id] = G + 'bg_' + r.id + '.jpg';
    A['station.' + r.id + '.cooker'] = G + 'cooker_' + r.id + '.png';
    A['station.' + r.id + '.plate'] = R + 'plate.png';
    r.bases.forEach(b => ['raw', 'cooked', 'burnt'].forEach(st => {
      A['base.' + b.id + '.' + st] = G + b.id + '_' + st + '.png';
    }));
    r.toppings.forEach(t => { if (!A['top.' + t.id]) A['top.' + t.id] = G + 'top_' + t.id + '.png'; });
    A['drink.' + r.drink.id] = G + 'drink_' + r.drink.id + '.png';
    A['drink.' + r.drink.id + '.empty'] = G + 'drink_' + r.drink.id + '_empty.png';
  });

  GB.ASSETS = A;
})();

/* Trả về HTML của một hình: ảnh nếu đã khai báo, ngược lại là emoji.
   key có thể là một mảng, lấy khóa đầu tiên có hình. */
GB.sprite = function (key, emoji, cls) {
  const keys = Array.isArray(key) ? key : [key];
  const found = keys.find(k => GB.ASSETS[k]);
  const c = 'spr ' + (cls || '');
  if (found) return '<img class="' + c + '" src="' + GB.ASSETS[found] + '" alt="" draggable="false">';
  return '<span class="' + c + '">' + emoji + '</span>';
};

/* Hình lót phía dưới một ô (khay chiên, đĩa...). Trả về chuỗi rỗng nếu chưa có hình. */
GB.under = function (key) {
  const src = GB.ASSETS[key];
  return src ? '<img class="under" src="' + src + '" alt="" draggable="false">' : '';
};
