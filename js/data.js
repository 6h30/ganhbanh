/* Dữ liệu game: nhà hàng, bánh, topping, đồ uống, công thức tạo màn.
   Muốn thêm quán mới: thêm một mục vào GB.RESTAURANTS, không cần sửa code khác. */
window.GB = window.GB || {};

GB.LEVELS_PER_RESTAURANT = 10;  // số ca mỗi cửa hàng (10 ca x 3 sao = 30 sao); qua đủ mới mở cửa hàng kế
GB.CUSTOMER_SLOTS = 3;
GB.FACES = ['🐱', '🐃', '🐶', '🦆', '🐸', '🐷'];   // khách: mèo nón lá, trâu khăn rằn, cún khăn đỏ, vịt áo dài, ếch, bà heo

/* Hỗ trợ chọn trước khi mở bán, có tác dụng suốt cả ca. Mỗi lần dùng tốn một cái. */
GB.PREPS = [
  { id: 'noburn', name: 'Găng chống cháy', emoji: '🧤', desc: 'Cả ca không bánh nào cháy',      price: 300 },
  { id: 'calm',   name: 'Khách vui cả ca', emoji: '🍵', desc: 'Cả ca khách không mất kiên nhẫn', price: 300 },
  { id: 'extra',  name: 'Thêm giờ bán',    emoji: '⏰', desc: 'Thêm 3 khách, mục tiêu giữ nguyên', price: 250 },
];

/* Trợ giúp dùng trong màn chơi. price: giá mua thêm 1 cái. */
GB.BOOSTERS = [
  { id: 'love',  name: 'Khách vui',   emoji: '😍', desc: 'Làm đầy kiên nhẫn của mọi khách', price: 150 },
  { id: 'candy', name: 'Kẹo mút',     emoji: '🍭', desc: 'Khách ngừng sốt ruột 10 giây',     price: 150 },
  { id: 'bell',  name: 'Chuông thần', emoji: '🛎️', desc: 'Phục vụ ngay khách gấp nhất',      price: 200 },
];

/* Dụng cụ của mỗi cửa hàng, nâng cấp bằng xu, 3 cấp (hiện bằng 1-3 sao).
   Mỗi cửa hàng nâng cấp riêng. Giá = costs x (1 + 0.6 x số thứ tự cửa hàng). */
GB.EQUIP = {
  cooker:  { costs: [300, 900], slots: [2, 4, 6], speed: [1, 0.85, 0.7] },   // số bếp, hệ số thời gian chín
  plate:   { costs: [200, 600], slots: [2, 3, 4] },                           // số đĩa
  drink:   { costs: [250, 750], slots: [1, 2, 3], speed: [1, 0.85, 0.7] },   // số ly, hệ số thời gian pha
  topping: { costs: [150, 450], bonus: [0, 4, 8] },                           // xu cộng thêm mỗi lần bán
};

/* Danh sách dụng cụ của một cửa hàng, kèm cấp hiện tại và giá lên cấp kế (null = tối đa). */
GB.equipment = function (rIdx) {
  const r = GB.RESTAURANTS[rIdx], b = r.bases[0], mul = 1 + 0.6 * rIdx;
  const item = (id, kind, name, icon, emoji) => {
    const def = GB.EQUIP[kind], lv = GB.Save.equip(r.id, id);
    return { id: id, kind: kind, name: name, icon: icon, emoji: emoji, def: def, lv: lv,
             cost: lv < def.costs.length ? Math.round(def.costs[lv] * mul / 50) * 50 : null };
  };
  return r.toppings.map(t => item('top.' + t.id, 'topping', t.name, 'top.' + t.id, t.emoji)).concat([
    item('cooker', 'cooker', 'Bếp ' + b.name.toLowerCase(), 'station.' + r.id + '.cooker', '🍳'),
    item('plate', 'plate', 'Đĩa bày bánh', 'station.' + r.id + '.plate', '🍽️'),
    item('drink', 'drink', 'Quầy ' + r.drink.name.toLowerCase(), 'drink.' + r.drink.id, r.drink.emoji),
  ]);
};

/* Mỗi cửa hàng bán MỘT loại bánh:
   set      – bộ hình dùng chung (nền quán, bếp): hai cửa hàng liền nhau dùng chung một bộ.
   bases    – đúng một loại bánh. cookTime: giây để chín, burnTime: giây từ lúc chín đến lúc cháy,
              slots: số bếp (3 bên trái quầy, 3 bên phải).
   toppings – hai loại, thêm lên bánh đã ra đĩa.
   drink    – đồ uống tự pha, chạm để phục vụ.
   dishes   – các món khách có thể gọi, xếp theo thứ tự mở dần qua các ca.
              Món = "<bánh>" hoặc "<bánh>+<topping>+<topping>" (topping xếp theo ABC) hoặc "<đồ uống>". */
GB.RESTAURANTS = [
  {
    id: 'ran', name: 'Gánh Bánh Rán', emoji: '🍩', set: 'banhran',
    theme: { wall: '#ffe2b8', counter: '#2bb5a8' },
    bases: [{ id: 'ran',  name: 'Bánh rán',  emoji: '🍩', raw: '⚪', cookTime: 4, burnTime: 7, price: 20, slots: 6 }],
    toppings: [
      { id: 'mat', name: 'Mật ong', emoji: '🍯', on: ['ran'], price: 8 },
      { id: 'dauxanh', name: 'Đậu xanh', emoji: '🟡', on: ['ran'], price: 8 },
    ],
    drink: { id: 'caphe', name: 'Cà phê sữa đá', emoji: '🧋', brewTime: 5, price: 15, slots: 3 },
    dishes: ['ran', 'caphe', 'ran+mat', 'ran+dauxanh', 'ran+dauxanh+mat'],
    plates: 4,
  },
  {
    id: 'tieu', name: 'Tiệm Bánh Tiêu', emoji: '🥯', set: 'banhran',
    theme: { wall: '#ffe2b8', counter: '#2a9d8f' },
    bases: [{ id: 'tieu', name: 'Bánh tiêu', emoji: '🥯', raw: '🫓', cookTime: 5, burnTime: 7, price: 22, slots: 6 }],
    toppings: [
      { id: 'me', name: 'Mè', emoji: '🌾', on: ['tieu'], price: 8 },
      { id: 'thotnot', name: 'Đường thốt nốt', emoji: '🍫', on: ['tieu'], price: 10 },
    ],
    drink: { id: 'caphe', name: 'Cà phê sữa đá', emoji: '🧋', brewTime: 5, price: 15, slots: 3 },
    dishes: ['tieu', 'caphe', 'tieu+me', 'tieu+thotnot', 'tieu+me+thotnot'],
    plates: 4,
  },
  {
    id: 'xeo', name: 'Quán Bánh Xèo', emoji: '🥞', set: 'banhxeo',
    theme: { wall: '#ffd9a0', counter: '#e07a3f' },
    bases: [{ id: 'xeo',  name: 'Bánh xèo',  emoji: '🥞', raw: '🥣', cookTime: 5, burnTime: 6, price: 30, slots: 6 }],
    toppings: [
      { id: 'tom', name: 'Tôm', emoji: '🍤', on: ['xeo'], price: 12 },
      { id: 'rau', name: 'Rau sống', emoji: '🥬', on: ['xeo'], price: 6 },
    ],
    drink: { id: 'trada', name: 'Trà đá', emoji: '🍵', brewTime: 4, price: 10, slots: 3 },
    dishes: ['xeo', 'trada', 'xeo+tom', 'xeo+rau', 'xeo+rau+tom'],
    plates: 4,
  },
  {
    id: 'khot', name: 'Lò Bánh Khọt', emoji: '🧆', set: 'banhxeo',
    theme: { wall: '#ffd9a0', counter: '#c8663a' },
    bases: [{ id: 'khot', name: 'Bánh khọt', emoji: '🧆', raw: '🥄', cookTime: 4, burnTime: 6, price: 26, slots: 6 }],
    toppings: [
      { id: 'tom', name: 'Tôm', emoji: '🍤', on: ['khot'], price: 12 },
      { id: 'mohanh', name: 'Mỡ hành', emoji: '🌿', on: ['khot'], price: 6 },
    ],
    drink: { id: 'trada', name: 'Trà đá', emoji: '🍵', brewTime: 4, price: 10, slots: 3 },
    dishes: ['khot', 'trada', 'khot+tom', 'khot+mohanh', 'khot+mohanh+tom'],
    plates: 4,
  },
  {
    id: 'bao', name: 'Tiệm Bánh Bao', emoji: '🥟', set: 'banhbao',
    theme: { wall: '#e8f1ff', counter: '#5b8def' },
    bases: [{ id: 'bao', name: 'Bánh bao', emoji: '🥟', raw: '⚪', cookTime: 6, burnTime: 6, price: 28, slots: 6 }],
    toppings: [
      { id: 'trungmuoi', name: 'Trứng muối', emoji: '🥚', on: ['bao'], price: 12 },
      { id: 'tuongot', name: 'Tương ớt', emoji: '🌶️', on: ['bao'], price: 5 },
    ],
    drink: { id: 'suadau', name: 'Sữa đậu nành', emoji: '🥛', brewTime: 4, price: 12, slots: 3 },
    dishes: ['bao', 'suadau', 'bao+trungmuoi', 'bao+tuongot', 'bao+trungmuoi+tuongot'],
    plates: 4,
  },
  {
    id: 'gio', name: 'Hàng Bánh Giò', emoji: '🍙', set: 'banhbao',
    theme: { wall: '#e8f1ff', counter: '#4a78d0' },
    bases: [{ id: 'gio', name: 'Bánh giò', emoji: '🍙', raw: '🍃', cookTime: 7, burnTime: 6, price: 32, slots: 6 }],
    toppings: [
      { id: 'cha', name: 'Chả lụa', emoji: '🍥', on: ['gio'], price: 12 },
      { id: 'tuongot', name: 'Tương ớt', emoji: '🌶️', on: ['gio'], price: 5 },
    ],
    drink: { id: 'suadau', name: 'Sữa đậu nành', emoji: '🥛', brewTime: 4, price: 12, slots: 3 },
    dishes: ['gio', 'suadau', 'gio+cha', 'gio+tuongot', 'gio+cha+tuongot'],
    plates: 4,
  },
  {
    id: 'nuong', name: 'Lò Bánh Nướng', emoji: '🥮', set: 'trungthu',
    theme: { wall: '#2a2f5b', counter: '#b5482f' },
    bases: [{ id: 'nuong', name: 'Bánh nướng', emoji: '🥮', raw: '🟡', cookTime: 7, burnTime: 5, price: 45, slots: 6 }],
    toppings: [
      { id: 'trungmuoi', name: 'Trứng muối', emoji: '🥚', on: ['nuong'], price: 14 },
      { id: 'hatsen', name: 'Hạt sen', emoji: '🪷', on: ['nuong'], price: 10 },
    ],
    drink: { id: 'trasen', name: 'Trà sen', emoji: '🍵', brewTime: 5, price: 18, slots: 3 },
    dishes: ['nuong', 'trasen', 'nuong+trungmuoi', 'nuong+hatsen', 'nuong+hatsen+trungmuoi'],
    plates: 4,
  },
  {
    id: 'deo', name: 'Tiệm Bánh Dẻo', emoji: '🍡', set: 'trungthu',
    theme: { wall: '#2a2f5b', counter: '#9c3f2a' },
    bases: [{ id: 'deo',   name: 'Bánh dẻo',   emoji: '🍡', raw: '⚪', cookTime: 3, burnTime: 8, price: 40, slots: 6 }],
    toppings: [
      { id: 'hatsen', name: 'Hạt sen', emoji: '🪷', on: ['deo'], price: 10 },
      { id: 'me', name: 'Mè', emoji: '🌾', on: ['deo'], price: 8 },
    ],
    drink: { id: 'trasen', name: 'Trà sen', emoji: '🍵', brewTime: 5, price: 18, slots: 3 },
    dishes: ['deo', 'trasen', 'deo+hatsen', 'deo+me', 'deo+hatsen+me'],
    plates: 4,
  },
  {
    id: 'chung', name: 'Bếp Bánh Chưng', emoji: '🟩', set: 'banhtet',
    theme: { wall: '#ffe0e0', counter: '#2f8f4e' },
    bases: [{ id: 'chung', name: 'Bánh chưng', emoji: '🟩', raw: '🍃', cookTime: 9, burnTime: 5, price: 60, slots: 6 }],
    toppings: [
      { id: 'duahanh', name: 'Dưa hành', emoji: '🧅', on: ['chung'], price: 8 },
      { id: 'cha', name: 'Chả lụa', emoji: '🍥', on: ['chung'], price: 14 },
    ],
    drink: { id: 'traman', name: 'Trà mạn', emoji: '🍵', brewTime: 4, price: 15, slots: 3 },
    dishes: ['chung', 'traman', 'chung+duahanh', 'chung+cha', 'chung+cha+duahanh'],
    plates: 4,
  },
  {
    id: 'tet', name: 'Bếp Bánh Tét', emoji: '🥒', set: 'banhtet',
    theme: { wall: '#ffe0e0', counter: '#27784a' },
    bases: [{ id: 'tet',   name: 'Bánh tét',   emoji: '🥒', raw: '🍃', cookTime: 8, burnTime: 5, price: 55, slots: 6 }],
    toppings: [
      { id: 'cha', name: 'Chả lụa', emoji: '🍥', on: ['tet'], price: 14 },
      { id: 'kieu', name: 'Củ kiệu', emoji: '🧄', on: ['tet'], price: 8 },
    ],
    drink: { id: 'traman', name: 'Trà mạn', emoji: '🍵', brewTime: 4, price: 15, slots: 3 },
    dishes: ['tet', 'traman', 'tet+cha', 'tet+kieu', 'tet+cha+kieu'],
    plates: 4,
  },
];

/* ---------- Hàm tiện ích về món ---------- */

GB.dishKey = function (base, tops) {
  return [base].concat(tops.slice().sort()).join('+');
};

GB.parseKey = function (key) {
  const parts = key.split('+');
  return { base: parts[0], tops: parts.slice(1) };
};

GB.isDrink = function (r, key) { return r.drink.id === key; };

GB.priceOf = function (r, key) {
  if (GB.isDrink(r, key)) return r.drink.price;
  const p = GB.parseKey(key);
  let total = r.bases.find(b => b.id === p.base).price;
  p.tops.forEach(t => {
    total += r.toppings.find(x => x.id === t).price + GB.EQUIP.topping.bonus[GB.Save.equip(r.id, 'top.' + t)];
  });
  return total;
};

GB.dishName = function (r, key) {
  if (GB.isDrink(r, key)) return r.drink.name;
  const p = GB.parseKey(key);
  const base = r.bases.find(b => b.id === p.base).name;
  const tops = p.tops.map(t => r.toppings.find(x => x.id === t).name.toLowerCase());
  return tops.length ? base + ' ' + tops.join(', ') : base;
};

/* Số thứ tự ca trong cửa hàng: 1..10 */
GB.levelNo = function (rIdx, lIdx) { return lIdx + 1; };

/* Luật riêng của từng ca, lần lượt xoay vòng:
   likes – chiều lòng khách: cần nhiều lượt thích hơn bình thường.
   burnt – hạn chế bánh cháy: cháy quá limit bánh là thua ngay.
   trash – hạn chế bỏ thùng rác: bỏ quá limit lần (bánh cháy hay món trên đĩa đều tính) là thua ngay. */
GB.RULE_ORDER = ['likes', 'burnt', 'trash'];
GB.RULES = {
  likes: { name: 'Chiều lòng khách',       text: () => 'Khách khó tính hơn: cần nhiều lượt thích' },
  burnt: { name: 'Hạn chế bánh cháy',      text: n => 'Không để cháy quá ' + n + ' bánh' },
  trash: { name: 'Hạn chế bỏ thùng rác',   text: n => 'Không bỏ thùng rác quá ' + n + ' lần' },
};

/* Công thức độ khó. Chỉnh ở đây để cân bằng toàn bộ game. */
GB.UNLOCKS = [1, 2, 3, 3, 4, 4, 5, 5, 5, 5];   // số món trong dishes được bán ở từng ca

GB.levelConfig = function (rIdx, lIdx) {
  const r = GB.RESTAURANTS[rIdx];
  const pool = r.dishes.slice(0, GB.UNLOCKS[lIdx]);
  const prev = lIdx > 0 ? GB.UNLOCKS[lIdx - 1] : 0;
  // Trong một tiệm, ca sau khó hơn ca trước: đông khách hơn, khách đến dồn dập và kém kiên nhẫn hơn,
  // gọi hai món nhiều hơn, bánh chín xong mau cháy hơn, và phải làm hài lòng tỉ lệ khách cao hơn.
  const customers = 6 + Math.round(lIdx * 1.3) + Math.floor(rIdx / 3);
  // Ca 1 là ca làm quen; từ ca 2 các luật xoay vòng.
  const type = lIdx === 0 ? 'likes' : GB.RULE_ORDER[lIdx % GB.RULE_ORDER.length];
  const share = Math.min(0.85, 0.55 + lIdx * 0.025 + (type === 'likes' && lIdx > 0 ? 0.07 : 0));
  return {
    customers: customers,
    goal: Math.ceil(customers * share),                  // số khách hài lòng để qua màn
    rule: { type: type, limit: type === 'likes' ? 0 : (lIdx < 4 ? 3 : lIdx < 7 ? 2 : 1) },
    patience: Math.max(14, 30 - lIdx * 1.2 - rIdx * 0.15),        // giây khách chịu chờ
    spawnEvery: Math.max(2.6, 6 - lIdx * 0.28 - rIdx * 0.02),        // giây giữa hai khách
    burnMul: 1 - lIdx * 0.03,                           // bánh chín để lâu mau cháy hơn
    multi: lIdx < 3 ? 0 : 0.15 + (lIdx - 3) * 0.06,      // xác suất một khách gọi hai món
    level: 1 + Math.round(lIdx / (GB.LEVELS_PER_RESTAURANT - 1) * 4),   // độ khó 1..5 để hiện ở sổ ca
    pool: pool,
    newDishes: r.dishes.slice(prev, GB.UNLOCKS[lIdx]),   // món mới mở ở ca này
    maxItems: lIdx >= 3 ? 2 : 1,                         // số món tối đa mỗi khách
  };
};
