/* Logic một màn chơi. Không đụng tới giao diện: ui.js đọc trạng thái ở đây để vẽ.
   Mỗi khi cấu trúc thay đổi (thêm/bớt bánh, khách...) thì đặt this.dirty = true. */
window.GB = window.GB || {};

GB.Level = function (rIdx, lIdx, opts) {
  const r = GB.RESTAURANTS[rIdx];
  this.rIdx = rIdx; this.lIdx = lIdx; this.r = r;
  this.cfg = GB.levelConfig(rIdx, lIdx);
  this.endless = !!(opts && opts.endless);
  this.preps = (opts && opts.preps) || [];                // hỗ trợ cả ca đã chọn ở sổ ca
  this.noBurn = this.preps.includes('noburn');
  this.patMul = this.preps.includes('calm') ? 0 : 1;
  if (this.preps.includes('extra')) this.cfg.customers += 3;
  if (this.endless) {   // chợ phiên: khách đến mãi, nhanh dần; để mất đủ số khách thì hết phiên
    Object.assign(this.cfg, { customers: Infinity, goal: Infinity, pool: r.dishes.slice(), maxItems: 2,
      rule: { type: 'likes' }, patience: 26, spawnEvery: 5, multi: 0.4, burnMul: 1 });
  }

  this.customers = Array(GB.CUSTOMER_SLOTS).fill(null);   // {face, orders:[{key,done}], pat, max, mood}
  this.cookers = {};                                      // baseId -> [null | {t, state}]
  const E = GB.EQUIP, lv = id => GB.Save.equip(r.id, id);  // dụng cụ đã nâng cấp của cửa hàng này
  r.bases.forEach(b => { this.cookers[b.id] = Array(E.cooker.slots[lv('cooker')]).fill(null); });
  this.cookMul = E.cooker.speed[lv('cooker')];
  this.brewTime = r.drink.brewTime * E.drink.speed[lv('drink')];
  this.plates = Array(E.plate.slots[lv('plate')]).fill(null);   // null | {base, tops:[]}
  this.drinks = Array.from({ length: E.drink.slots[lv('drink')] }, () => ({ t: 0, ready: false }));

  this.spawned = 0; this.likes = 0; this.lost = 0; this.coins = 0;
  this.combo = 0; this.comboT = 0;
  this.spawnT = 1;
  this.freezeT = 0; this.burnt = 0; this.trashed = 0;
  this.failed = '';                                       // lý do thua vì phạm luật của ca
  this.held = null;                                       // bánh cháy đang cầm: {base, i}
  this.trash = false; this.paused = false; this.over = false; this.stars = 0;
  this.msg = ''; this.msgT = 0;
  this.pops = [];                                         // chữ bay lên ở chỗ khách: {i, text, bad}
  this.fx = [];                                           // tên âm thanh chờ phát, ui.js lấy ra mỗi khung hình
  this.dirty = true;
};

GB.Level.COMBO_WINDOW = 4;   // giây giữa hai lần phục vụ để giữ chuỗi

GB.Level.prototype.say = function (text) { this.msg = text; this.msgT = 2.2; };

GB.Level.prototype.cookTime = function (base) { return base.cookTime * this.cookMul; };
GB.Level.prototype.burnTime = function (base) { return base.burnTime * this.cfg.burnMul; };

GB.Level.prototype.remaining = function () {
  if (this.endless) return GB.Meta.LIVES - this.lost;
  return this.cfg.customers - this.spawned + this.customers.filter(Boolean).length;
};

/* ---------- Vòng lặp ---------- */

GB.Level.prototype.update = function (dt) {
  if (this.over || this.paused) return;
  const r = this.r;

  // Khách mới
  this.spawnT -= dt;
  if (this.spawnT <= 0 && this.spawned < this.cfg.customers) {
    const slot = this.customers.indexOf(null);
    if (slot >= 0) {
      if (this.endless) { this.cfg.spawnEvery = Math.max(2.2, 5 - this.spawned * 0.06); this.cfg.patience = Math.max(13, 26 - this.spawned * 0.2); }
      this.spawnCustomer(slot); this.spawnT = this.cfg.spawnEvery;
    }
    else this.spawnT = 0.8;
  }

  // Kiên nhẫn của khách (đứng yên khi đang dùng kẹo mút)
  if (this.freezeT > 0) this.freezeT -= dt;
  this.customers.forEach((c, i) => {
    if (!c) return;
    if (this.freezeT <= 0) c.pat -= dt * this.patMul;
    const f = c.pat / c.max;
    const mood = f > 0.6 ? 'happy' : f > 0.3 ? 'neutral' : 'angry';
    if (mood !== c.mood) { c.mood = mood; this.dirty = true; }
    if (c.pat <= 0) {
      this.customers[i] = null; this.lost++; this.combo = 0;
      this.say('Khách bỏ đi mất rồi!'); this.dirty = true; this.fx.push('leave'); this.pops.push({ i: i, text: '💢', bad: true });
    }
  });

  // Bếp: sống -> chín -> cháy
  r.bases.forEach(b => {
    const ct = this.cookTime(b);
    this.cookers[b.id].forEach(it => {
      if (!it || it.state === 'burnt' || (this.noBurn && it.state === 'done')) return;
      it.t += dt;
      if (it.state === 'cook' && it.t >= ct) { it.state = 'done'; this.dirty = true; this.fx.push('ding'); }
      else if (it.state === 'done' && it.t >= ct + this.burnTime(b)) { it.state = 'burnt'; this.burnt++; this.dirty = true; this.fx.push('burn'); this.checkRule(); }
    });
  });

  // Đồ uống tự pha
  this.drinks.forEach(d => {
    if (d.ready) return;
    d.t += dt;
    if (d.t >= this.brewTime) { d.ready = true; this.dirty = true; }
  });

  if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
  if (this.msgT > 0) { this.msgT -= dt; if (this.msgT <= 0) this.msg = ''; }

  if (this.endless ? this.lost >= GB.Meta.LIVES : this.spawned >= this.cfg.customers && !this.customers.some(Boolean)) this.finish();
};

/* Ưu tiên con vật chưa có mặt ở quán, để hai khách giống nhau không đứng cạnh nhau. */
GB.Level.prototype.newFace = function () {
  const all = GB.FACES.map((_, i) => i), free = all.filter(i => !this.customers.some(c => c && c.face === i));
  const from = free.length ? free : all;
  return from[Math.floor(Math.random() * from.length)];
};

GB.Level.prototype.spawnCustomer = function (slot) {
  const pool = this.cfg.pool;
  const n = this.cfg.maxItems > 1 && Math.random() < this.cfg.multi ? 2 : 1;
  const orders = [];
  for (let i = 0; i < n; i++) orders.push({ key: pool[Math.floor(Math.random() * pool.length)], done: false });
  this.customers[slot] = {
    face: this.newFace(),
    orders: orders, pat: this.cfg.patience, max: this.cfg.patience, mood: 'happy',
  };
  this.spawned++; this.dirty = true; this.fx.push('arrive');
};

/* Phạm luật của ca thì thua ngay, vẫn giữ số xu đã kiếm. */
GB.Level.prototype.checkRule = function () {
  const rule = this.cfg.rule;
  if (this.over) return;
  if (rule.type === 'burnt' && this.burnt > rule.limit) this.failed = 'Để cháy quá ' + rule.limit + ' bánh.';
  if (rule.type === 'trash' && this.trashed > rule.limit) this.failed = 'Bỏ thùng rác quá ' + rule.limit + ' lần.';
  if (this.failed) { this.fx.push('lose'); this.over = true; this.stars = 0; GB.Save.addCoins(this.coins); this.dirty = true; GB.Meta.levelEnd(this, false); }
};

GB.Level.prototype.finish = function () {
  const c = this.cfg;
  this.over = true;
  if (this.endless) {
    this.fx.push('win'); GB.Save.addCoins(this.coins);
    this.newBest = GB.Meta.endlessDone(this.rIdx, this.coins);
    return;
  }
  if (this.likes >= c.goal) this.stars = 1;
  if (this.likes >= Math.ceil((c.goal + c.customers) / 2)) this.stars = 2;
  if (this.likes >= c.customers) this.stars = 3;
  this.fx.push(this.stars ? 'win' : 'lose');
  GB.Save.addCoins(this.coins);
  if (this.stars) GB.Save.setStars(this.rIdx, this.lIdx, this.stars);
  GB.Meta.levelEnd(this, this.stars > 0);
};

/* ---------- Phục vụ ---------- */

/* Đưa món cho khách đang cần nó (ưu tiên khách sắp hết kiên nhẫn). Trả về true nếu có người nhận. */
GB.Level.prototype.serve = function (key) {
  let best = -1;
  this.customers.forEach((c, i) => {
    if (!c || !c.orders.some(o => !o.done && o.key === key)) return;
    if (best < 0 || c.pat < this.customers[best].pat) best = i;
  });
  if (best < 0) return false;

  const c = this.customers[best];
  c.orders.find(o => !o.done && o.key === key).done = true;

  if (GB.isDrink(this.r, key)) GB.Meta.track('drinks', 1);
  this.combo = this.comboT > 0 ? this.combo + 1 : 1;
  this.comboT = GB.Level.COMBO_WINDOW;
  let pay = GB.priceOf(this.r, key) + (this.combo - 1) * 2;

  if (c.orders.every(o => o.done)) {
    const tip = Math.round(5 * c.pat / c.max);
    pay += tip;
    this.likes++; GB.Meta.track('served', 1);
    this.customers[best] = null;
    this.say('+' + pay + ' xu, khách rất hài lòng!'); this.fx.push('happy');
  } else {
    this.say('+' + pay + ' xu'); this.fx.push('coin');
  }
  this.coins += pay;
  this.pops.push({ i: best, text: '+' + pay });
  this.dirty = true;
  return true;
};

GB.Level.prototype.wantedKeys = function () {
  const keys = [];
  this.customers.forEach(c => { if (c) c.orders.forEach(o => { if (!o.done) keys.push(o.key); }); });
  return keys;
};

/* ---------- Thao tác của người chơi ---------- */

GB.Level.prototype.tapDough = function (baseId) {
  const slots = this.cookers[baseId];
  const i = slots.indexOf(null);
  if (i < 0) return this.say('Bếp đang đầy!');
  slots[i] = { t: 0, state: 'cook' };
  this.dirty = true; this.fx.push('drop');
};

GB.Level.prototype.tapCooker = function (baseId, i) {
  const it = this.cookers[baseId][i];
  if (!it) return this.tapDough(baseId);
  if (it.state === 'cook') return this.say('Bánh chưa chín.');
  if (it.state === 'burnt') {
    // Bánh cháy không tự biến mất: phải cầm lên rồi bỏ vào thùng rác.
    if (this.trash) { this.trash = false; return this.discardBurnt(baseId, i); }
    const same = this.held && this.held.base === baseId && this.held.i === i;
    this.held = same ? null : { base: baseId, i: i };
    this.say(same ? '' : 'Bánh cháy rồi! Bấm thùng rác để bỏ.');
    this.dirty = true; return;
  }
  const p = this.plates.indexOf(null);
  if (p < 0) return this.say('Hết đĩa trống!');
  this.plates[p] = { base: baseId, tops: [] };
  this.cookers[baseId][i] = null;
  this.dirty = true; this.fx.push('pop');
};

GB.Level.prototype.tapTopping = function (id) {
  const top = this.r.toppings.find(t => t.id === id);
  const wanted = this.wantedKeys().map(GB.parseKey);
  let fallback = -1, target = -1;
  this.plates.forEach((it, i) => {
    if (target >= 0 || !it || !top.on.includes(it.base) || it.tops.includes(id)) return;
    if (fallback < 0) fallback = i;
    const next = it.tops.concat(id);
    // Ưu tiên đĩa mà thêm topping này vẫn đúng với một món khách đang gọi
    if (wanted.some(w => w.base === it.base && next.every(t => w.tops.includes(t)))) target = i;
  });
  if (target < 0) target = fallback;
  if (target < 0) return this.say('Chưa có bánh nào hợp với ' + top.name.toLowerCase() + '.');
  this.plates[target].tops.push(id);
  this.dirty = true; this.fx.push('pop');
};

GB.Level.prototype.tapPlate = function (i) {
  const it = this.plates[i];
  if (!it) return;
  if (this.trash) {
    this.plates[i] = null; this.trash = false; this.dirty = true; this.trashed++; this.fx.push('trash');
    this.say('Đã bỏ món.');
    return this.checkRule();
  }
  if (this.serve(GB.dishKey(it.base, it.tops))) { this.plates[i] = null; this.dirty = true; }
  else this.say('Chưa có khách gọi món này.');
};

GB.Level.prototype.tapDrink = function (i) {
  const d = this.drinks[i];
  if (!d.ready) return this.say('Đang pha...');
  if (this.serve(this.r.drink.id)) { d.ready = false; d.t = 0; this.dirty = true; }
  else this.say('Chưa có khách gọi ' + this.r.drink.name.toLowerCase() + '.');
};

GB.Level.prototype.discardBurnt = function (baseId, i) {
  this.cookers[baseId][i] = null; this.held = null; this.combo = 0; this.trashed++; this.fx.push('trash');
  this.say('Đã bỏ bánh cháy vào thùng rác.'); this.dirty = true;
  this.checkRule();
};

GB.Level.prototype.toggleTrash = function () {
  if (this.held) return this.discardBurnt(this.held.base, this.held.i);
  this.trash = !this.trash;
  this.say(this.trash ? 'Chạm vào đĩa hoặc bánh cháy muốn bỏ.' : '');
  this.dirty = true;
};

/* ---------- Trợ giúp ---------- */

GB.Level.prototype.useBooster = function (id) {
  if (this.over || this.paused) return;
  if (GB.Save.booster(id) <= 0) return this.say('Hết trợ giúp này rồi.');
  const waiting = this.customers.filter(Boolean);
  if (!waiting.length) return this.say('Chưa có khách nào.');

  if (id === 'love') {
    waiting.forEach(c => { c.pat = c.max; });
    this.say('Khách vui trở lại!');
  } else if (id === 'candy') {
    this.freezeT = 10;
    this.say('Khách ngừng sốt ruột 10 giây.');
  } else if (id === 'bell') {
    let i = -1;
    this.customers.forEach((c, k) => { if (c && (i < 0 || c.pat < this.customers[i].pat)) i = k; });
    const c = this.customers[i];
    let pay = Math.round(5 * c.pat / c.max);
    c.orders.forEach(o => { if (!o.done) pay += GB.priceOf(this.r, o.key); });
    this.coins += pay; this.likes++;
    this.customers[i] = null;
    this.say('Chuông thần phục vụ xong! +' + pay + ' xu');
  }
  GB.Save.useBooster(id);
  this.dirty = true; this.fx.push('magic');
};
