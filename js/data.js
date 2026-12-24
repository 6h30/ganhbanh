/* Dữ liệu game: nhà hàng, bánh, topping, đồ uống, công thức tạo màn.
   Muốn thêm quán mới: thêm một mục vào GB.RESTAURANTS, không cần sửa code khác. */
window.GB = window.GB || {};

GB.LEVELS_PER_RESTAURANT = 2;   // ca đầu của quán bán bánh thứ nhất, ca sau mở thêm bánh thứ hai
GB.CUSTOMER_SLOTS = 3;
GB.FACES = ['👩', '🧑‍🎓', '👵', '👨‍💼'];

/* Trợ giúp dùng trong màn chơi. price: giá mua thêm 1 cái. */
GB.BOOSTERS = [
  { id: 'love',  name: 'Khách vui',   emoji: '😍', desc: 'Làm đầy kiên nhẫn của mọi khách', price: 150 },
  { id: 'candy', name: 'Kẹo mút',     emoji: '🍭', desc: 'Khách ngừng sốt ruột 10 giây',     price: 150 },
  { id: 'bell',  name: 'Chuông thần', emoji: '🛎️', desc: 'Phục vụ ngay khách gấp nhất',      price: 200 },
];

/* Nâng cấp bếp, mua bằng xu, áp dụng cho mọi quán. costs: giá từng cấp. */
GB.UPGRADES = [
  { id: 'speed',    name: 'Bếp nhanh',     desc: 'Bánh chín nhanh hơn 12% mỗi cấp', costs: [300, 600, 1200] },
  { id: 'plates',   name: 'Thêm đĩa',      desc: 'Thêm 1 đĩa bày bánh mỗi cấp',     costs: [400, 900] },
  { id: 'patience', name: 'Quán dễ chịu',  desc: 'Khách chờ lâu hơn 10% mỗi cấp',   costs: [300, 600, 1200] },
];

/* Mỗi quán:
   bases    – bánh cần nấu. Quán có đúng 2 loại: loại đầu nằm bên trái quầy, loại sau bên phải.
              cookTime: giây để chín, burnTime: giây từ lúc chín đến lúc cháy, slots: số bếp.
   toppings – thêm lên bánh đã ra đĩa. on: áp dụng cho những bánh nào.
   drink    – đồ uống tự pha, chạm để phục vụ.
   dishes   – các món khách có thể gọi, xếp từ dễ đến khó (màn sau mở dần).
              Món = "<bánh>" hoặc "<bánh>+<topping>+<topping>" (topping xếp theo ABC) hoặc "<đồ uống>". */
GB.RESTAURANTS = [
  {
    id: 'banhran', name: 'Gánh Bánh Rán', emoji: '🍩',
    theme: { wall: '#ffe2b8', counter: '#2bb5a8' },
    bases: [
      { id: 'ran',  name: 'Bánh rán',  emoji: '🍩', raw: '⚪', cookTime: 4, burnTime: 7, price: 20, slots: 3 },
      { id: 'tieu', name: 'Bánh tiêu', emoji: '🥯', raw: '🫓', cookTime: 5, burnTime: 7, price: 22, slots: 3 },
    ],
    toppings: [
      { id: 'me',      name: 'Mè',             emoji: '🌾', on: ['tieu'], price: 8 },
      { id: 'mat',     name: 'Mật ong',        emoji: '🍯', on: ['ran'],  price: 8 },
      { id: 'thotnot', name: 'Đường thốt nốt', emoji: '🍫', on: ['tieu'], price: 10 },
    ],
    drink: { id: 'caphe', name: 'Cà phê sữa đá', emoji: '🧋', brewTime: 5, price: 15, slots: 3 },
    dishes: ['ran', 'caphe', 'ran+mat', 'tieu', 'tieu+me', 'tieu+thotnot'],
    plates: 4,
  },
  {
    id: 'banhxeo', name: 'Quán Bánh Xèo', emoji: '🥞',
    theme: { wall: '#ffd9a0', counter: '#e07a3f' },
    bases: [
      { id: 'xeo',  name: 'Bánh xèo',  emoji: '🥞', raw: '🥣', cookTime: 5, burnTime: 6, price: 30, slots: 3 },
      { id: 'khot', name: 'Bánh khọt', emoji: '🧆', raw: '🥄', cookTime: 4, burnTime: 6, price: 26, slots: 3 },
    ],
    toppings: [
      { id: 'tom',    name: 'Tôm',     emoji: '🍤', on: ['xeo', 'khot'], price: 12 },
      { id: 'rau',    name: 'Rau sống', emoji: '🥬', on: ['xeo'],        price: 6 },
      { id: 'mohanh', name: 'Mỡ hành', emoji: '🌿', on: ['khot'],        price: 6 },
    ],
    drink: { id: 'trada', name: 'Trà đá', emoji: '🍵', brewTime: 4, price: 10, slots: 3 },
    dishes: ['xeo', 'trada', 'xeo+tom', 'khot', 'khot+mohanh', 'xeo+rau', 'khot+tom', 'xeo+rau+tom'],
    plates: 4,
  },
  {
    id: 'banhbao', name: 'Tiệm Bánh Bao', emoji: '🥟',
    theme: { wall: '#e8f1ff', counter: '#5b8def' },
    bases: [
      { id: 'bao', name: 'Bánh bao', emoji: '🥟', raw: '⚪', cookTime: 6, burnTime: 6, price: 28, slots: 3 },
      { id: 'gio', name: 'Bánh giò', emoji: '🍙', raw: '🍃', cookTime: 7, burnTime: 6, price: 32, slots: 3 },
    ],
    toppings: [
      { id: 'trungmuoi', name: 'Trứng muối', emoji: '🥚', on: ['bao'],        price: 12 },
      { id: 'tuongot',   name: 'Tương ớt',   emoji: '🌶️', on: ['bao', 'gio'], price: 5 },
      { id: 'cha',       name: 'Chả lụa',    emoji: '🍥', on: ['gio'],        price: 12 },
    ],
    drink: { id: 'suadau', name: 'Sữa đậu nành', emoji: '🥛', brewTime: 4, price: 12, slots: 3 },
    dishes: ['bao', 'suadau', 'bao+trungmuoi', 'gio', 'gio+cha', 'bao+tuongot', 'gio+tuongot', 'gio+cha+tuongot'],
    plates: 4,
  },
  {
    id: 'trungthu', name: 'Tiệm Bánh Trung Thu', emoji: '🥮',
    theme: { wall: '#2a2f5b', counter: '#b5482f' },
    bases: [
      { id: 'nuong', name: 'Bánh nướng', emoji: '🥮', raw: '🟡', cookTime: 7, burnTime: 5, price: 45, slots: 3 },
      { id: 'deo',   name: 'Bánh dẻo',   emoji: '🍡', raw: '⚪', cookTime: 3, burnTime: 8, price: 40, slots: 3 },
    ],
    toppings: [
      { id: 'trungmuoi', name: 'Trứng muối', emoji: '🥚', on: ['nuong'],        price: 14 },
      { id: 'hatsen',    name: 'Hạt sen',    emoji: '🪷', on: ['nuong', 'deo'], price: 10 },
      { id: 'me',        name: 'Mè',         emoji: '🌾', on: ['deo'],          price: 8 },
    ],
    drink: { id: 'trasen', name: 'Trà sen', emoji: '🍵', brewTime: 5, price: 18, slots: 3 },
    dishes: ['nuong', 'trasen', 'nuong+trungmuoi', 'deo', 'deo+me', 'nuong+hatsen', 'deo+hatsen', 'nuong+hatsen+trungmuoi'],
    plates: 4,
  },
  {
    id: 'banhtet', name: 'Bếp Bánh Tết', emoji: '🎋',
    theme: { wall: '#ffe0e0', counter: '#2f8f4e' },
    bases: [
      { id: 'chung', name: 'Bánh chưng', emoji: '🟩', raw: '🍃', cookTime: 9, burnTime: 5, price: 60, slots: 3 },
      { id: 'tet',   name: 'Bánh tét',   emoji: '🥒', raw: '🍃', cookTime: 8, burnTime: 5, price: 55, slots: 3 },
    ],
    toppings: [
      { id: 'duahanh', name: 'Dưa hành', emoji: '🧅', on: ['chung'],        price: 8 },
      { id: 'cha',     name: 'Chả lụa',  emoji: '🍥', on: ['chung', 'tet'], price: 14 },
      { id: 'kieu',    name: 'Củ kiệu',  emoji: '🧄', on: ['tet'],          price: 8 },
    ],
    drink: { id: 'traman', name: 'Trà mạn', emoji: '🍵', brewTime: 4, price: 15, slots: 3 },
    dishes: ['chung', 'traman', 'chung+duahanh', 'tet', 'tet+kieu', 'chung+cha', 'tet+cha', 'chung+cha+duahanh'],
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
  p.tops.forEach(t => { total += r.toppings.find(x => x.id === t).price; });
  return total;
};

GB.dishName = function (r, key) {
  if (GB.isDrink(r, key)) return r.drink.name;
  const p = GB.parseKey(key);
  const base = r.bases.find(b => b.id === p.base).name;
  const tops = p.tops.map(t => r.toppings.find(x => x.id === t).name.toLowerCase());
  return tops.length ? base + ' ' + tops.join(', ') : base;
};

/* Số thứ tự ca tính xuyên suốt các quán: 1, 2, 3... */
GB.levelNo = function (rIdx, lIdx) { return rIdx * GB.LEVELS_PER_RESTAURANT + lIdx + 1; };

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
GB.levelConfig = function (rIdx, lIdx) {
  const r = GB.RESTAURANTS[rIdx];
  const g = GB.levelNo(rIdx, lIdx) - 1;                  // 0, 1, 2... xuyên suốt game
  const bases = r.bases.slice(0, lIdx + 1).map(b => b.id);   // bánh đã mở ở ca này
  const customers = 8 + g;
  const type = GB.RULE_ORDER[g % GB.RULE_ORDER.length];
  return {
    customers: customers,
    goal: Math.ceil(customers * (type === 'likes' ? 0.85 : 0.7)),   // số khách hài lòng để qua màn
    rule: { type: type, limit: type === 'likes' ? 0 : Math.max(1, 3 - Math.floor(g / 4)) },
    patience: Math.max(18, 30 - g),                      // giây khách chịu chờ
    spawnEvery: Math.max(3, 6 - g * 0.3),                // giây giữa hai khách
    bases: bases,
    newBase: r.bases[Math.min(lIdx, r.bases.length - 1)].id,
    pool: r.dishes.filter(k => GB.isDrink(r, k) || bases.includes(GB.parseKey(k).base)),
    maxItems: g >= 1 ? 2 : 1,                            // số món tối đa mỗi khách
  };
};
