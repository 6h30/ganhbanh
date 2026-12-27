/* Giao diện: màn hình chính, bản đồ, sổ ca, màn chơi, các bảng phủ.
   Chỉ đọc trạng thái từ GB.Level / GB.Save và gọi các hàm của chúng. */
window.GB = window.GB || {};

GB.UI = (function () {
  const app = document.getElementById('app');
  const overlay = document.getElementById('overlay');
  let level = null;       // màn đang chơi (GB.Level) hoặc null khi ở ngoài
  let resultShown = false;
  let preps = [];         // hỗ trợ cả ca đang chọn trong sổ ca
  let pending = null;     // ca đang xem trong sổ: {r, l}
  let screen = 'home';    // 'home' | 'map' | 'play'

  const $ = id => document.getElementById(id);
  const S = GB.Save;
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const ico = (k, e, cls) => GB.sprite('ui.' + k, e, cls || 'ico');
  const boostIco = b => GB.sprite('ui.boost_' + b.id, b.emoji);

  function closeOverlay() { overlay.className = ''; overlay.innerHTML = ''; }
  function openOverlay(html) { overlay.className = 'on'; overlay.innerHTML = html; GB.localize(overlay); }

  /* ---------- Hình một món ---------- */

  function dishHTML(r, key) {
    if (GB.isDrink(r, key)) return GB.sprite('drink.' + key, r.drink.emoji, 'dish');
    if (GB.ASSETS['dish.' + key]) return GB.sprite('dish.' + key, '', 'dish');
    const p = GB.parseKey(key);
    const base = r.bases.find(b => b.id === p.base);
    const tops = p.tops.map(t => GB.sprite('top.' + t, r.toppings.find(x => x.id === t).emoji, 'tp')).join('');
    return '<span class="dishwrap">' + GB.sprite('base.' + base.id + '.cooked', base.emoji, 'dish') +
      (tops ? '<span class="tps">' + tops + '</span>' : '') + '</span>';
  }

  /* ---------- Màn hình chính ---------- */

  function showHome() {
    level = null; pending = null; screen = 'home'; closeOverlay();
    const bg = GB.ASSETS['bg.home'];
    const n = S.nextLevel();
    app.className = 'playing';
    app.innerHTML =
      '<div class="home ' + (bg ? 'hasbg' : '') + '"' + (bg ? ' style="background-image:url(' + bg + ')"' : '') + '>' +
        '<div class="hpill p1">' + ico('star', '★') + '<b>' + S.totalStars() + '</b></div>' +
        '<div class="hpill p2">' + ico('coin', '🪙') + '<b>' + S.coins() + '</b></div>' +
        '<div class="hpill p3"><span class="ico">💎</span><b>' + S.gems() + '</b></div>' + GB.MetaUI.homeHTML() +
        '<button class="hset" data-act="settings" aria-label="Cài đặt">' + '⚙️' + '</button>' +
        '<h1 class="htitle">Gánh Bánh</h1>' +
        '<button class="hbtn b1" data-act="map" aria-label="Bản đồ các quán"><span>🗺️</span><small>Bản đồ</small></button>' +
        '<button class="hbtn b2" data-act="book" aria-label="Sổ bánh"><span>📖</span><small>Sổ bánh</small></button>' +
        '<button class="hbtn b3" data-act="upgrades" aria-label="Nâng cấp dụng cụ"><span>🥄</span><small>Nâng cấp</small>' +
          (GB.equipment(n.r).some(x => x.cost !== null && x.cost <= S.coins()) ? '<i class="dot" role="img" aria-label="Có thể nâng cấp"></i>' : '') + '</button>' +
        '<button class="hstart" data-act="intro" data-a="' + n.r + '" data-b="' + n.l + '">' +
          '<small>' + GB.RESTAURANTS[n.r].name + '</small>Vào ca ' + GB.levelNo(n.r, n.l) + '</button>' +
      '</div>';
    GB.localize(app);
  }

  /* ---------- Bản đồ: lưới thẻ cửa hàng ---------- */

  function showMap() {
    level = null; pending = null; screen = 'map'; app.className = ''; closeOverlay();
    const per = GB.LEVELS_PER_RESTAURANT, maxAll = GB.RESTAURANTS.length * per * 3;
    let cleared = 0; GB.RESTAURANTS.forEach((r, ri) => { cleared += S.shopCleared(ri); });
    const cur = S.nextLevel().r;
    let html = '<div class="map"><header class="maphead">' +
      '<button class="back" data-act="home" aria-label="Về màn hình chính">‹</button><h1>Phố Bánh</h1>' +
      '<div class="mapstats"><span>★ ' + S.totalStars() + '/' + maxAll + '</span>' +
      '<span>⬆ ' + Math.round(cleared / (GB.RESTAURANTS.length * per) * 100) + '%</span></div></header><div class="shops">';
    GB.RESTAURANTS.forEach((r, ri) => {
      const open = S.restaurantUnlocked(ri), b = r.bases[0];
      html += '<button class="shopcard ' + (open ? '' : 'locked') + (open && ri === cur ? ' current' : '') + '" ' +
        (open ? 'data-act="shop" data-a="' + ri + '"' : 'disabled') + ' style="--c:' + r.theme.counter + ';--w:' + r.theme.wall + '">' +
        '<span class="sname">' + r.name + '</span><span class="snum">' + (ri + 1) + '</span>' +
        '<span class="spic">' + GB.sprite('base.' + b.id + '.cooked', b.emoji) + (open ? '' : '<i>🔒</i>') + '</span>' +
        '<span class="sfoot">' + (open ? '★ ' + S.shopStars(ri) + '/' + per * 3 + ' · ⬆ ' + Math.round(S.shopCleared(ri) / per * 100) + '%'
                                      : 'Qua hết ' + per + ' ca quán trước') + '</span></button>';
    });
    html += '</div></div>';
    app.innerHTML = html;
    GB.localize(app);
  }

  /* Danh sách ca của một cửa hàng. */
  function showShop(ri) {
    const r = GB.RESTAURANTS[ri];
    let html = '<div class="panel wide"><button class="x" data-act="close" aria-label="Đóng">✕</button>' +
      '<h2>' + (ri + 1) + '. ' + r.name + '</h2><p class="wallet">★ ' + S.shopStars(ri) + '/' + GB.LEVELS_PER_RESTAURANT * 3 +
      ' · Qua hết ' + GB.LEVELS_PER_RESTAURANT + ' ca để mở cửa hàng kế</p><div class="lvls" style="--c:' + r.theme.counter + '">';
    for (let li = 0; li < GB.LEVELS_PER_RESTAURANT; li++) {
      const ok = S.levelUnlocked(ri, li);
      html += '<button class="lvl" ' + (ok ? 'data-act="intro" data-a="' + ri + '" data-b="' + li + '"' : 'disabled') +
        ' aria-label="Ca ' + (li + 1) + '"><b>' + (ok ? li + 1 : '🔒') + '</b><small>' + (ok ? stars(S.stars(ri, li)) : '') + '</small></button>';
    }
    openOverlay(html + '</div></div>');
  }

  /* ---------- Sổ ca: mục tiêu và trợ giúp trước khi mở bán ---------- */

  function showIntro(ri, li) {
    if (!pending || pending.r !== ri || pending.l !== li) preps = [];
    pending = { r: ri, l: li };
    const r = GB.RESTAURANTS[ri], cfg = GB.levelConfig(ri, li);
    openOverlay('<div class="panel book">' +
      '<button class="x" data-act="close" aria-label="Đóng">✕</button>' +
      '<div class="page">' +
        '<h2 class="badge">Ca ' + GB.levelNo(ri, li) + '</h2><p class="shop">' + r.name + '</p>' +
        '<p class="diff" role="img" aria-label="Độ khó ' + cfg.level + ' trên 5">Độ khó <span>' + '🔥'.repeat(cfg.level) + '</span></p>' +
        (cfg.newDishes.length ? '<div class="newcake">' + dishHTML(r, cfg.newDishes[0]) + '<span>Món mới<b>' + cfg.newDishes.map(k => GB.dishName(r, k)).join(', ') + '</b></span></div>' : '') +
        '<h3>' + GB.RULES[cfg.rule.type].name + '</h3>' +
        '<div class="goal">' + ico('customers', '👥', '') + '<b>' + cfg.customers + ' khách</b></div>' +
        '<div class="goal">' + ico('thumb', '👍', '') + '<b>' + cfg.goal + ' lượt thích</b></div>' +
        (cfg.rule.type === 'likes' ? '' : '<div class="goal rule">' + (cfg.rule.type === 'burnt' ? ico('flame_x', '♨️', '') : ico('trash', '🗑', '')) +
          '<b>' + GB.RULES[cfg.rule.type].text(cfg.rule.limit) + '</b></div>') +
        '<div class="menu">' + cfg.pool.map(k => dishHTML(r, k)).join('') + '</div>' +
      '</div>' +
      '<div class="page">' +
        '<h3>Trợ giúp</h3>' +
        '<div class="bsts">' + GB.BOOSTERS.map(b =>
          '<div class="bst">' + boostIco(b) + '<b>x' + S.booster(b.id) + '</b><small>' + b.desc + '</small>' +
          '<button class="buy" data-act="buyBoost" data-a="' + b.id + '"' + (S.coins() < b.price ? ' disabled' : '') + '>+1 · ' + b.price + ' xu</button></div>').join('') +
        '</div>' +
        '<h3>Hỗ trợ cả ca</h3>' +
        '<div class="bsts">' + GB.PREPS.map(b => {
          const n = S.booster(b.id), on = preps.includes(b.id) && n > 0;
          return '<div class="bst"><button class="prep ' + (on ? 'on' : '') + '" data-act="prep" data-a="' + b.id + '" aria-pressed="' + on + '" aria-label="' + b.name + '"' + (n > 0 ? '' : ' disabled') + '>' +
            '<span>' + b.emoji + '</span>' + (on ? '<i>✔</i>' : '') + '</button><b>x' + n + '</b><small>' + b.desc + '</small>' +
            '<button class="buy" data-act="buyBoost" data-a="' + b.id + '"' + (S.coins() < b.price ? ' disabled' : '') + '>+1 · ' + b.price + ' xu</button></div>';
        }).join('') + '</div>' +
        '<p class="wallet">Bạn có ' + S.coins() + ' xu</p>' +
        '<button class="btn ghost" data-act="upgrades">Nâng cấp dụng cụ</button>' +
        '<button class="btn big" data-act="open">Mở bán</button>' +
      '</div></div>');
  }

  /* ---------- Nâng cấp dụng cụ của từng cửa hàng ---------- */

  let upShop = 0;   // cửa hàng đang xem trong bảng nâng cấp

  function statRows(it) {
    const d = it.def, n = it.lv, m = Math.min(n + 1, d.costs.length), r = GB.RESTAURANTS[upShop];
    const row = (icon, a, b) => '<span class="ustat">' + icon + ' ' + a + (it.cost === null ? '' : ' ▶ <b>' + b + '</b>') + '</span>';
    const secs = (base, lv) => (Math.round(base * d.speed[lv] * 10) / 10) + 's';
    if (it.kind === 'topping') { const p = r.toppings.find(t => 'top.' + t.id === it.id).price; return row('🪙', p + d.bonus[n], p + d.bonus[m]); }
    if (it.kind === 'plate') return row('🍽️', d.slots[n], d.slots[m]);
    const base = it.kind === 'cooker' ? r.bases[0].cookTime : r.drink.brewTime;
    return row('⏱️', secs(base, n), secs(base, m)) + row('🛎️', d.slots[n], d.slots[m]);
  }

  function showUpgrades(ri) {
    if (ri !== undefined) upShop = ri;
    const r = GB.RESTAURANTS[upShop];
    const prev = upShop > 0, next = upShop + 1 < GB.RESTAURANTS.length && S.restaurantUnlocked(upShop + 1);
    openOverlay('<div class="panel upg">' +
      '<button class="x" data-act="close" aria-label="Đóng">✕</button>' +
      '<div class="uhead"><h2>Nâng cấp</h2><span class="ucoins">' + ico('coin', '🪙', '') + ' ' + S.coins() + '</span>' +
        '<span class="ushop"><button data-act="upshop" data-a="' + (upShop - 1) + '"' + (prev ? '' : ' disabled') + ' aria-label="Cửa hàng trước">‹</button>' +
        '<b>' + r.name + '</b>' +
        '<button data-act="upshop" data-a="' + (upShop + 1) + '"' + (next ? '' : ' disabled') + ' aria-label="Cửa hàng sau">›</button></span></div>' +
      '<div class="ugrid">' + GB.equipment(upShop).map(it =>
        '<div class="ucard">' + GB.sprite(it.icon, it.emoji) +
        '<span class="ustars" role="img" aria-label="Cấp ' + (it.lv + 1) + ' trên 3">' + '★'.repeat(it.lv + 1) + '<i>' + '★'.repeat(2 - it.lv) + '</i></span>' +
        '<b class="uname">' + it.name + '</b>' + statRows(it) +
        (it.cost === null ? '<span class="udone" aria-label="Đã tối đa">✔</span>'
          : '<button class="gbtn" data-act="buyUp" data-a="' + it.id + '"' + (S.coins() < it.cost ? ' disabled' : '') + '>🪙 ' + it.cost + '</button>') +
        '</div>').join('') + '</div></div>');
  }

  /* ---------- Sổ bánh: các món đã mở ---------- */

  function showBook() {
    openOverlay('<div class="panel wide">' +
      '<button class="x" data-act="close" aria-label="Đóng">✕</button><h2>Sổ bánh</h2>' +
      GB.RESTAURANTS.map((r, ri) => {
        const open = S.restaurantUnlocked(ri);
        return '<div class="brow ' + (open ? '' : 'locked') + '"><b>' + (ri + 1) + '. ' + r.name + '</b>' +
          (open ? '<div class="menu">' + r.dishes.map(k => '<span title="' + GB.dishName(r, k) + '">' + dishHTML(r, k) + '</span>').join('') + '</div>'
                : '<small>🔒 Chưa mở</small>') + '</div>';
      }).join('') + '</div>');
  }

  /* ---------- Màn chơi ---------- */

  function startLevel(ri, li, opts) {
    level = new GB.Level(ri, li, opts);
    resultShown = false; pending = null; screen = 'play';
    closeOverlay();
    const r = level.r;
    const bg = GB.ASSETS['bg.' + r.id];
    app.className = 'playing';
    app.innerHTML =
      '<div class="play ' + (bg ? 'hasbg ' : '') + 'set-' + r.set + '" style="--wall:' + r.theme.wall + ';--counter:' + r.theme.counter + ';' +
      (bg ? 'background-image:url(' + bg + ')' : '') + '">' +
        '<button class="round" data-act="pause" aria-label="Tạm dừng">' + ico('pause', '⏸') + '</button>' +
        '<div class="pill coins">' + ico('coin', '🪙') + '<b id="h-coins"></b></div>' +
        '<div class="hud">' +
          '<div class="pill">' + ico('customers', '👥') + '<b id="h-left"></b></div>' +
          '<div class="pill grow">' + ico('thumb', '👍') + '<div class="meter"><i id="h-like"></i><b id="h-liketxt"></b></div></div>' +
          '<div class="pill combo" id="p-combo"><b id="h-combo"></b><span class="cbar"><i id="h-cbar"></i></span></div>' +
          '<div class="pill" id="p-burnt">' + ico('flame_x', '♨️') + '<b id="h-burnt"></b></div>' +
          (level.cfg.rule.type === 'trash' ? '<div class="pill" id="p-trash">' + ico('trash', '🗑') + '<b id="h-trash"></b></div>' : '') +
        '</div>' +
        '<div class="side">' + GB.BOOSTERS.map(b =>
          '<button class="bbtn" id="bb-' + b.id + '" data-act="boost" data-a="' + b.id + '" aria-label="' + b.name + ': ' + b.desc + '">' +
          boostIco(b) + '<b id="bn-' + b.id + '"></b></button>').join('') + '</div>' +
        '<div class="custs" id="custs"></div>' +
        '<div class="custs fxl" id="fxl" aria-hidden="true"></div>' +
        '<div class="counter" id="counter"></div>' +
        '<div class="msgbar"><span id="msg"></span></div>' +
        '<div class="tut" id="tut" hidden><div class="tutring" id="tutring"><span>👆</span></div>' +
          '<div class="tutbox"><span id="tuttext"></span><button data-act="tutskip">Bỏ qua</button></div></div>' +
      '</div>';
    GB.localize(app);
    if (ri === 0 && li === 0 && !(opts && opts.endless) && !S.tutorialDone()) GB.Tutorial.start(level);
    renderDynamic();
  }

  function customersHTML(L) {
    return L.customers.map((c, i) => {
      if (!c) return '<div class="cust empty"></div>';
      return '<div class="cust">' +
        '<div class="face">' + GB.sprite(['face.' + c.face + '.' + c.mood, 'face.' + c.face], GB.FACES[c.face]) + '</div>' +
        '<div class="card"><div class="pat"><i id="pat-' + i + '"></i></div><div class="orders">' +
        c.orders.map(o => '<div class="ord ' + (o.done ? 'done' : '') + '">' + dishHTML(L.r, o.key) + '</div>').join('') +
        '</div></div></div>';
    }).join('');
  }

  /* Quầy luôn bày đủ chỗ; chỗ chưa nâng cấp hiện mờ, kèm ổ khóa. */
  const most = kind => GB.EQUIP[kind].slots[2];
  const ghosts = (n, cls, art) => ('<button class="slot art ghost ' + cls + '" data-act="ghost" aria-label="Chỗ chưa mở">' + art +
    GB.sprite('ui.lock', '🔒', 'lk') + '</button>').repeat(Math.max(0, n));

  /* Bếp của bánh: các ô from..to-1 nằm ở một bên quầy. */
  function cookersHTML(L, base, side, from, to) {
    const tray = GB.under('station.' + L.r.id + '.cooker');
    const held = L.held && L.held.base === base.id ? L.held.i : -1;
    return '<div class="cookers ' + side + '">' + L.cookers[base.id].slice(from, to).map((it, k) => {
      const i = from + k;
      let inner = '', cls = 'empty';
      if (it) {
        cls = it.state;
        const pre = 'base.' + base.id + '.';
        const keys = it.state === 'cook' ? [pre + 'frying', pre + 'raw'] : it.state === 'done' ? [pre + 'cooked'] : [pre + 'burnt'];
        const emo = it.state === 'cook' ? base.raw : it.state === 'done' ? base.emoji : '⚫';
        inner = GB.sprite(keys, emo, 'food') +
          (it.state !== 'burnt' ? '<span class="bar"><i id="ck-' + base.id + '-' + i + '"></i></span>' : '');
      }
      return '<button class="slot cooker ' + cls + (tray ? ' art' : '') + (i === held ? ' held' : '') + '" data-act="cooker" data-a="' + base.id + '" data-b="' + i + '">' +
        tray + inner + '</button>';
    }).join('') + ghosts(most('cooker') / 2 - (to - from), 'gcook', tray) + '</div>';
  }

  function toppingsHTML(L, list, side) {
    return '<div class="tops ' + side + '">' + list.map(t =>
      '<button class="slot top' + (GB.ASSETS['top.' + t.id] ? ' art' : '') +
      (L.cfg.pool.some(k => GB.parseKey(k).tops.includes(t.id)) ? '' : ' locked') + '" data-act="top" data-a="' + t.id + '">' + GB.sprite('top.' + t.id, t.emoji) +
      '<small>' + t.name + '</small></button>').join('') + '</div>';
  }

  function doughHTML(L, base, side) {
    const art = GB.under('dough.' + base.id);
    return '<button class="dough ' + side + (art ? ' art' : '') + '" data-act="dough" data-a="' + base.id + '" aria-label="' + base.name + '">' +
      (art || '<span class="pile">' + GB.sprite('base.' + base.id + '.raw', base.raw).repeat(3) + '</span><small>' + base.name + '</small>') +
      '</button>';
  }

  function counterHTML(L) {
    const r = L.r, half = Math.floor(r.toppings.length / 2);
    const plateArt = GB.under('station.' + r.id + '.plate');
    const plates = '<div class="plates">' + L.plates.map((it, i) =>
      '<button class="slot plate ' + (it ? 'full' : '') + (plateArt ? ' art' : '') + '" data-act="plate" data-a="' + i + '">' +
      plateArt + (it ? dishHTML(r, GB.dishKey(it.base, it.tops)) : '') + '</button>').join('') +
      ghosts(most('plate') - L.plates.length, 'gplate', plateArt) + '</div>';
    const trash = '<button class="slot trash ' + (L.trash ? 'on' : '') + (L.held ? ' want' : '') + '" data-act="trash" aria-label="Thùng rác">' + GB.sprite('ui.trash', '🗑') + '</button>';
    const drinks = '<div class="drinks">' + L.drinks.map((d, i) =>
      '<button class="slot drink ' + (d.ready ? 'ready' : '') + '" data-act="drink" data-a="' + i + '">' +
      (d.ready ? GB.sprite('drink.' + r.drink.id, r.drink.emoji)
        : (GB.ASSETS['drink.' + r.drink.id + '.empty'] ? GB.sprite('drink.' + r.drink.id + '.empty', '') : '') +
          '<span class="bar"><i id="dk-' + i + '"></i></span>') +
      '</button>').join('') + ghosts(most('drink') - L.drinks.length, 'gdrink', GB.sprite(['drink.' + r.drink.id + '.empty', 'drink.' + r.drink.id], r.drink.emoji)) + trash + '</div>';
    const b = r.bases[0], n = L.cookers[b.id].length, mid = Math.ceil(n / 2);
    return cookersHTML(L, b, 'left', 0, mid) + toppingsHTML(L, r.toppings.slice(0, half), 'left') + plates +
      toppingsHTML(L, r.toppings.slice(half), 'right') + cookersHTML(L, b, 'right', mid, n) +
      doughHTML(L, b, 'left') + drinks + doughHTML(L, b, 'right');
  }

  /* Vẽ lại phần thay đổi cấu trúc (khách, quầy). Chỉ gọi khi level.dirty. */
  function renderDynamic() {
    $('custs').innerHTML = customersHTML(level);
    $('counter').innerHTML = counterHTML(level);
    GB.localize($('custs')); GB.localize($('counter'));
    level.dirty = false;
  }

  /* Cập nhật mỗi khung hình: thanh tiến trình và số liệu. */
  function renderFrame() {
    const L = level, r = L.r;
    $('h-left').textContent = L.remaining();
    $('h-like').style.width = Math.min(100, L.likes / L.cfg.goal * 100) + '%';
    $('h-liketxt').textContent = L.endless ? L.likes : L.likes + '/' + L.cfg.goal;
    $('h-combo').textContent = 'Combo' + (L.combo > 1 ? ' x' + L.combo : '');
    $('h-cbar').style.width = (L.combo ? Math.max(0, L.comboT / GB.Level.COMBO_WINDOW) * 100 : 0) + '%';
    $('p-combo').classList.toggle('hot', L.combo > 1);
    while (L.pops.length) {
      const pop = L.pops.shift(), el = document.createElement('span');
      el.className = 'floaty' + (pop.bad ? ' bad' : ''); el.textContent = pop.text; el.style.gridColumn = pop.i + 1;
      $('fxl').appendChild(el); setTimeout(() => el.remove(), 1000);
    }
    const rule = L.cfg.rule;
    $('h-burnt').textContent = L.burnt + (rule.type === 'burnt' ? '/' + rule.limit : '');
    if (rule.type === 'burnt') $('p-burnt').classList.toggle('warn', L.burnt >= rule.limit);
    if (rule.type === 'trash') {
      $('h-trash').textContent = L.trashed + '/' + rule.limit;
      $('p-trash').classList.toggle('warn', L.trashed >= rule.limit);
    }
    $('h-coins').textContent = L.coins;
    $('msg').textContent = GB.tr(L.msg);
    GB.BOOSTERS.forEach(b => {
      const n = S.booster(b.id);
      $('bn-' + b.id).textContent = n;
      $('bb-' + b.id).classList.toggle('none', n <= 0);
    });

    L.customers.forEach((c, i) => {
      const el = c && $('pat-' + i); if (!el) return;
      const f = Math.max(0, c.pat / c.max);
      el.style.height = f * 100 + '%';
      el.style.background = L.freezeT > 0 ? '#4aa3ff' : f > 0.5 ? '#4caf50' : f > 0.25 ? '#f5b301' : '#e53935';
    });
    r.bases.forEach(b => L.cookers[b.id].forEach((it, i) => {
      const el = it && $('ck-' + b.id + '-' + i); if (!el) return;
      const ct = L.cookTime(b);
      const f = it.state === 'cook' ? it.t / ct : (it.t - ct) / L.burnTime(b);
      el.style.width = Math.min(100, f * 100) + '%';
    }));
    L.drinks.forEach((d, i) => {
      const el = !d.ready && $('dk-' + i); if (el) el.style.width = Math.min(100, d.t / L.brewTime * 100) + '%';
    });
  }

  /* ---------- Bảng phủ: tạm dừng, kết quả ---------- */

  function volRow(key, icon, label) {
    const v = S.setting(key);
    return '<div class="vrow"><span class="vico" aria-hidden="true">' + (v ? icon : '🔇') + '</span>' +
      '<button class="vbtn" data-act="vol" data-a="' + key + '" data-b="-1" aria-label="Giảm ' + label + '">−</button>' +
      '<span class="vbar" role="img" aria-label="' + label + ' ' + v + ' trên 5"><i style="width:' + v * 20 + '%"></i></span>' +
      '<button class="vbtn" data-act="vol" data-a="' + key + '" data-b="1" aria-label="Tăng ' + label + '">+</button></div>';
  }

  function soundRows() {
    const vib = S.setting('vibrate');
    return volRow('soundVol', '🔊', 'âm thanh') + volRow('musicVol', '🎵', 'nhạc nền') +
      '<div class="vrow"><span class="vico" aria-hidden="true">📳</span>' +
      '<button class="switch ' + (vib ? 'on' : '') + '" data-act="toggle" data-a="vibrate" aria-pressed="' + vib + '" aria-label="Rung">' +
      '<i></i><b>' + (vib ? 'BẬT' : 'TẮT') + '</b></button></div>';
  }

  /* Cài đặt: bên trái là người chơi, bên phải là âm thanh và các nút. */
  function showSettings() {
    const pf = S.profile();
    openOverlay('<div class="panel settings"><button class="x" data-act="close" aria-label="Đóng">✕</button>' +
      '<div class="sleft"><h2>Cài đặt</h2>' +
        '<div class="avatar">' + GB.sprite('face.' + pf.avatar + '.happy', GB.FACES[pf.avatar]) + '</div>' +
        '<button class="pname" data-act="rename" aria-label="Đổi tên">' + pf.name.replace(/</g, '&lt;') + ' ✎</button>' +
        '<div class="avs">' + GB.FACES.map((f, i) => '<button class="av ' + (i === pf.avatar ? 'on' : '') + '" data-act="avatar" data-a="' + i +
          '" aria-label="Ảnh đại diện ' + (i + 1) + '">' + GB.sprite('face.' + i + '.happy', f) + '</button>').join('') + '</div>' +
      '</div><div class="sright">' + soundRows() +
        '<div class="sbtns">' +
          '<button class="gbtn" data-act="replaytut">📘 Hướng dẫn</button>' +
          '<button class="gbtn" data-act="about">ℹ️ Giới thiệu</button>' +
          '<button class="gbtn" data-act="language">🌐 Ngôn ngữ</button>' +
          '<button class="gbtn red half" data-act="reset">🗑 Xóa tiến trình</button>' +
        '</div></div></div>');
  }

  function showLanguage() {
    openOverlay('<div class="panel wide"><button class="x" data-act="settings" aria-label="Đóng">✕</button><h2>Chọn ngôn ngữ</h2>' +
      '<div class="sbtns">' + GB.LANGS.map(l => '<button class="gbtn lang ' + (l.id === GB.lang() ? 'on' : '') + '" data-act="lang" data-a="' + l.id +
        '" lang="' + l.id + '" aria-pressed="' + (l.id === GB.lang()) + '"><span>' + l.flag + '</span> ' + l.name + (l.id === GB.lang() ? ' ✔' : '') + '</button>').join('') +
      '</div></div>');
  }

  function showAbout() {
    openOverlay('<div class="panel wide"><button class="x" data-act="settings" aria-label="Đóng">✕</button><h2>Gánh Bánh</h2>' +
      '<p class="tips">Game nấu ăn về các món bánh Việt.<br>Bản chơi thử: ' + GB.RESTAURANTS.length + ' cửa hàng, ' +
      GB.RESTAURANTS.length * GB.LEVELS_PER_RESTAURANT + ' ca.<br>Tiến trình lưu ngay trên máy này.</p></div>');
  }

  /* Bảng tổng kết sau phần hướng dẫn. */
  function showTutorialOutro() {
    openOverlay('<div class="panel wide"><h2>Bạn biết bán bánh rồi đó!</h2>' +
      '<p class="tips">• Bánh để lâu trên bếp sẽ cháy. Bánh cháy phải bấm vào rồi bỏ thùng rác.<br>' +
      '• Phục vụ càng nhanh, khách càng vui và cho thêm xu.<br>' +
      '• Mỗi ca có luật riêng, xem ở sổ ca trước khi mở bán.<br>' +
      '• Ba nút bên phải là trợ giúp khi quán đông.</p>' +
      '<button class="btn big" data-act="tutdone">Bán tiếp</button></div>');
  }

  /* Đặt vòng chỉ dẫn lên ô cần bấm. */
  function renderTutorial() {
    const box = $('tut'); if (!box) return;
    const t = GB.Tutorial.update(level);
    if (GB.Tutorial.wantsOutro() && !overlay.className) showTutorialOutro();
    if (!t) { box.hidden = true; return; }
    box.hidden = false;
    $('tuttext').textContent = GB.tr(t.text);
    const el = document.querySelector('.play ' + t.sel), ring = $('tutring');
    if (!el) { ring.hidden = true; return; }
    const a = el.getBoundingClientRect(), p = box.parentNode.getBoundingClientRect();
    ring.hidden = false;
    ring.className = 'tutring' + (t.wait ? ' wait' : '');
    ring.style.left = (a.left - p.left) + 'px'; ring.style.top = (a.top - p.top) + 'px';
    ring.style.width = a.width + 'px'; ring.style.height = a.height + 'px';
  }

  function reshowSound() { if (level && level.paused && screen === 'play') showPause(); else showSettings(); }

  function showPause() {
    level.paused = true;
    openOverlay('<div class="panel"><h2>Tạm dừng</h2>' + soundRows() +
      '<button class="btn" data-act="resume">Chơi tiếp</button>' +
      '<button class="btn ghost" data-act="retry">Chơi lại</button>' +
      '<button class="btn ghost" data-act="home">Về màn hình chính</button></div>');
  }

  function showResult() {
    resultShown = true;
    const L = level, win = L.stars > 0;
    if (L.endless) return openOverlay(GB.MetaUI.endlessResult(L));
    const lastOfShop = L.lIdx + 1 >= GB.LEVELS_PER_RESTAURANT;
    const nr = lastOfShop ? L.rIdx + 1 : L.rIdx, nl = lastOfShop ? 0 : L.lIdx + 1;
    const hasNext = win && nr < GB.RESTAURANTS.length;
    const c = L.cfg, marks = [c.goal, Math.ceil((c.goal + c.customers) / 2), c.customers];
    const need = L.stars < 3 && !L.failed ? marks[L.stars] - L.likes : 0;
    const hint = need > 0 ? (L.stars === 0 ? 'Còn thiếu ' + need + ' khách hài lòng để qua ca' : 'Thêm ' + need + ' khách hài lòng nữa để được ' + (L.stars + 1) + ' sao') : '';
    openOverlay('<div class="panel result"><h2>' + (win ? 'Hết ca, đạt rồi!' : L.failed ? 'Phạm luật của ca' : 'Chưa đạt') + '</h2>' +
      (L.failed ? '<p class="failwhy">' + L.failed + '</p>' : '') +
      '<div class="bigstars">' + stars(L.stars) + '</div>' +
      '<p>👍 ' + L.likes + '/' + L.cfg.goal + ' khách hài lòng<br>🪙 +' + L.coins + ' xu' +
      (L.burnt ? '<br>Bánh cháy: ' + L.burnt : '') + '</p>' +
      (hint ? '<p class="hint">' + hint + '</p>' : '') +
      (hasNext && lastOfShop ? '<p class="unlock">Mở khóa: ' + GB.RESTAURANTS[nr].name + '</p>' : '') +
      '<div class="acts">' + (hasNext ? '<button class="btn" data-act="intro" data-a="' + nr + '" data-b="' + nl + '">Ca tiếp</button>' : '') +
      '<button class="btn ' + (hasNext ? 'ghost' : '') + '" data-act="retry">Chơi lại</button>' +
      '<button class="btn ghost" data-act="home">Về màn hình chính</button></div></div>');
  }

  /* Đóng bảng phủ: quay về sổ ca nếu đang mở dở, không thì về màn phía dưới. */
  function closePanel(fromIntro) {
    if (pending && !fromIntro) return showIntro(pending.r, pending.l);
    pending = null;
    if (screen === 'play') return showHome();   // màn chơi phía dưới đã kết thúc
    closeOverlay();
    if (screen === 'home') showHome(); else showMap();   // cập nhật số xu, sao
  }

  /* ---------- Bắt thao tác ---------- */

  function onTap(e) {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const a = b.dataset.a, n = Number(b.dataset.b);
    switch (b.dataset.act) {
      case 'home': showHome(); break;
      case 'settings': showSettings(); break;
      case 'toggle': S.toggleSetting(a); GB.Audio.play('ding'); reshowSound(); break;
      case 'vol': S.stepSetting(a, n); GB.Audio.refresh(); GB.Audio.play('coin'); reshowSound(); break;
      case 'avatar': S.setProfile('avatar', Number(a)); showSettings(); break;
      case 'rename': { const v = prompt(GB.tr('Tên của bạn'), S.profile().name); if (v && v.trim()) S.setProfile('name', v.trim().slice(0, 16)); showSettings(); break; }
      case 'about': showAbout(); break;
      case 'language': showLanguage(); break;
      case 'lang': S.setSetting('lang', a); GB.setLang(a); showHome(); showLanguage(); break;
      case 'replaytut': S.resetTutorial(); startLevel(0, 0); break;
      case 'shop': showShop(Number(a)); break;
      case 'tutskip': GB.Tutorial.end(level); break;
      case 'tutdone': GB.Tutorial.end(level); closeOverlay(); break;
      case 'map': showMap(); break;
      case 'book': showBook(); break;
      case 'upgrades': showUpgrades(pending ? pending.r : S.nextLevel().r); break;
      case 'upshop': showUpgrades(Number(a)); break;
      case 'intro': showIntro(Number(a), n); break;
      case 'prep': preps = preps.includes(a) ? preps.filter(x => x !== a) : preps.concat(a); showIntro(pending.r, pending.l); break;
      case 'open': {
        const use = preps.filter(x => S.booster(x) > 0); use.forEach(x => S.useBooster(x)); preps = [];
        startLevel(pending.r, pending.l, use.length ? { preps: use } : undefined);
        if (use.length) { level.msg = use.map(x => GB.PREPS.find(q => q.id === x).emoji).join(' '); level.msgT = 4; }
        break;
      }
      case 'close': closePanel(!!b.closest('.book')); break;
      case 'buyBoost': if (!S.buyBooster(a)) alert(GB.tr('Không đủ xu.')); showIntro(pending.r, pending.l); break;
      case 'buyUp': if (S.buyEquip(upShop, a)) GB.Audio.play('happy'); showUpgrades(); break;
      case 'reset': if (confirm(GB.tr('Xóa toàn bộ tiến trình?'))) { S.reset(); showHome(); } break;
      case 'retry': startLevel(level.rIdx, level.lIdx, level.endless ? { endless: true } : undefined); break;
      case 'pause': showPause(); break;
      case 'resume': level.paused = false; closeOverlay(); break;
      case 'boost': level.useBooster(a); break;
      case 'dough': level.tapDough(a); break;
      case 'cooker': level.tapCooker(a, n); break;
      case 'top': level.tapTopping(a); break;
      case 'ghost': level.say('Nâng cấp dụng cụ để mở thêm chỗ này.'); break;
      case 'plate': level.tapPlate(Number(a)); break;
      case 'drink': level.tapDrink(Number(a)); break;
      case 'trash': level.toggleTrash(); break;
      default: GB.MetaUI.onTap(b.dataset.act, a, n);
    }
  }
  // Dùng click cho nút menu, pointerdown cho quầy để phản hồi nhanh và không mất thao tác khi vẽ lại.
  document.addEventListener('pointerdown', e => { if (e.target.closest('.counter')) onTap(e); });
  const closeBtn = () => overlay.querySelector('[data-act=close]');
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && closeBtn()) closeBtn().click(); });
  document.addEventListener('click', e => {
    if (e.target === overlay) { if (closeBtn()) closeBtn().click(); return; }   // chạm ra ngoài bảng để đóng
    if (e.target.closest('.counter')) return;
    if (e.target.closest('[data-act]')) GB.Audio.play('tap');
    onTap(e);
  });

  /* Gọi mỗi khung hình từ main.js */
  function frame(dt) {
    if (!level || screen !== 'play') return;
    level.update(dt);
    renderTutorial();
    while (level.fx.length) GB.Audio.play(level.fx.shift());
    if (level.dirty) renderDynamic();
    renderFrame();
    if (level.over && !resultShown) showResult();
  }

  return {
    showHome: showHome, showMap: showMap, showIntro: showIntro, showUpgrades: showUpgrades, showBook: showBook, showSettings: showSettings, showShop: showShop,
    startLevel: startLevel, frame: frame, open: openOverlay, current: () => level,
  };
})();
