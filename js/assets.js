/* Hình ảnh. Khóa nào chưa khai báo ở GB.ASSETS sẽ tự dùng emoji làm hình tạm.
   Có hai bộ hình: 'code' (vẽ bằng tools/art/, nằm ở assets/art/) và 'gpt' (cắt từ art/ bằng tools/slice.py).
   Đổi bộ: sửa GB.ART bên dưới rồi chạy lại tools/build_pwa.py. */
window.GB = window.GB || {};
GB.ART = 'code';

(function () {
  const A = {};
  const R = 'assets/banhran/', U = 'assets/ui/', C = 'assets/customers/';

  // ----- Quán 1: Gánh Bánh Rán -----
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

  A['top.dauxanh'] = R + 'jar_dauxanh.png';

  // ----- Hình tự vẽ bằng tools/gen_art.py cho các cửa hàng chưa có hình riêng -----
  const G = 'assets/gen/';
  A['ui.trash'] = G + 'trash.png';
  GB.RESTAURANTS.forEach(r => {
    const own = r.set === 'banhran';                    // bộ hình vẽ tay của quán đầu
    A['bg.' + r.id] = own ? R + 'bg.jpg' : G + 'bg_' + r.set + '.jpg';
    A['station.' + r.id + '.cooker'] = own ? R + 'fry_tray.png' : G + 'cooker_' + r.set + '.png';
    A['station.' + r.id + '.plate'] = R + 'plate.png';
    if (own) return;
    r.bases.forEach(b => ['raw', 'cooked', 'burnt'].forEach(st => {
      A['base.' + b.id + '.' + st] = G + b.id + '_' + st + '.png';
    }));
    r.toppings.forEach(t => { if (!A['top.' + t.id]) A['top.' + t.id] = G + 'top_' + t.id + '.png'; });
    A['drink.' + r.drink.id] = G + 'drink_' + r.drink.id + '.png';
    A['drink.' + r.drink.id + '.empty'] = G + 'drink_' + r.drink.id + '_empty.png';
  });

  // ----- Bộ hình vẽ bằng code: ghi đè mọi khóa ở trên -----
  if (GB.ART === 'code') {
    const X = 'assets/art/', set = (k, f) => { A[k] = X + (f || k).replace(/[.+]/g, '_') + '.webp'; };
    Object.keys(A).forEach(k => { if (/^(face|ui|bg|top|drink)\./.test(k)) set(k); else if (/^(dish|dough|base)\./.test(k)) delete A[k]; });
    GB.RESTAURANTS.forEach(r => {
      set('station.' + r.id + '.cooker', 'cooker.' + r.set); set('station.' + r.id + '.plate', 'plate');
      r.bases.forEach(b => {
        ['raw', 'cooked', 'burnt'].forEach(st => set('base.' + b.id + '.' + st)); set('dough.' + b.id);
        if (r.set === 'banhran') set('base.' + b.id + '.frying');
      });
      r.dishes.forEach(d => { const n = d.split('+').length; if (n > 1) set('dish.' + d, n > 2 ? 'dish.' + d.split('+')[0] + '+all' : ''); });
    });
    GB.FACES.forEach((_, i) => ['happy', 'neutral', 'angry'].forEach(m => set('face.' + i + '.' + m)));
    ['login', 'happy', 'duty', 'ach', 'quest', 'endless', 'piggy', 'shop'].forEach(k => set('meta.' + k));
    ['noburn', 'calm', 'extra'].forEach(k => set('prep.' + k));
    ['chest', 'gear', 'sound', 'music', 'vibrate', 'lock', 'globe', 'book', 'map', 'tools'].forEach(k => set('ui.' + k));

    // Emoji còn trong chữ của giao diện được thay bằng icon cùng bộ
    const EMO = { '🪙': 'ui.coin', '💎': 'ui.gem', '⚙': 'ui.gear', '🔒': 'ui.lock', '🔥': 'ui.flame', '👥': 'ui.customers', '👍': 'ui.thumb', '🗑': 'ui.trash', '⏱': 'ui.timer',
      '🔊': 'ui.sound', '🎵': 'ui.music', '📳': 'ui.vibrate', '📘': 'ui.book', '🌐': 'ui.globe', '🎁': 'meta.login', '🧰': 'ui.chest', '🏆': 'meta.ach', '🐷': 'meta.piggy',
      '😍': 'ui.boost_love', '🍭': 'ui.boost_candy', '🛎': 'ui.boost_bell', '🧤': 'prep.noburn', '🍵': 'prep.calm', '⏰': 'prep.extra', '🍽': 'station.ran.plate' };
    const RE = new RegExp('(' + Object.keys(EMO).join('|') + ')\\uFE0F?', 'u');
    const swap = n => {
      const parts = n.nodeValue.split(RE); if (parts.length < 2 || !n.parentNode) return;
      const f = document.createDocumentFragment();
      parts.forEach(p => {
        if (!EMO[p]) { if (p) f.appendChild(document.createTextNode(p)); return; }
        const im = document.createElement('img'); im.className = 'emo'; im.alt = ''; im.draggable = false; im.src = A[EMO[p]]; f.appendChild(im);
      });
      n.parentNode.replaceChild(f, n);
    };
    const scan = el => {
      if (el.nodeType === 3) return swap(el);
      if (el.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(el.tagName)) return;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [];
      while (w.nextNode()) list.push(w.currentNode);
      list.forEach(swap);
    };
    new MutationObserver(ms => ms.forEach(m => m.type === 'childList' ? m.addedNodes.forEach(scan) : scan(m.target)))
      .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  if (GB.ART !== 'code') GB.FACES.length = 4;          // bộ hình cũ chỉ có 4 khách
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
