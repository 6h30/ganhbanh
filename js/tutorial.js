/* Hướng dẫn ca đầu tiên: dắt người chơi qua một lượt nấu - bày - phục vụ, rồi tới đồ uống.
   Mỗi khung hình ui.js gọi GB.Tutorial.update(level) và nhận về {sel, text}:
   sel là ô cần chỉ tay vào (CSS selector bên trong .play), text là lời nhắc. */
window.GB = window.GB || {};

GB.Tutorial = (function () {
  let active = false, phase = 0, made = [false, false];

  function guest(L, slot, key) {
    const p = L.cfg.patience;
    L.customers[slot] = { face: slot, orders: [{ key: key, done: false }], pat: p, max: p, mood: 'happy' };
    L.spawned++; L.dirty = true; L.fx.push('arrive');
  }

  let mid = 3;   // số bếp nằm bên trái quầy
  const cookerSel = i => '.cookers.' + (i < mid ? 'left' : 'right') + ' .cooker:nth-child(' + (i < mid ? i + 1 : i - mid + 1) + ')';

  function cakeStep(L, base) {
    const cookers = L.cookers[base.id];
    mid = Math.ceil(cookers.length / 2);
    const plate = L.plates.findIndex(it => it && it.base === base.id);
    if (plate >= 0) return { sel: '.plates .plate:nth-child(' + (plate + 1) + ')', text: 'Bấm vào đĩa để đưa bánh cho khách.' };
    const burnt = cookers.findIndex(it => it && it.state === 'burnt');
    if (burnt >= 0) {
      if (L.held) return { sel: '.trash', text: 'Bấm thùng rác để bỏ bánh cháy.' };
      return { sel: cookerSel(burnt), text: 'Bánh để lâu quá nên cháy rồi! Bấm vào bánh cháy để cầm lên.' };
    }
    const done = cookers.findIndex(it => it && it.state === 'done');
    if (done >= 0) return { sel: cookerSel(done), text: 'Bánh chín rồi! Bấm vào bánh để gắp ra đĩa.' };
    const cooking = cookers.findIndex(it => it && it.state === 'cook');
    if (cooking >= 0) return { sel: cookerSel(cooking), text: 'Chờ bánh chín: thanh dưới bánh chạy đầy là được.', wait: true };
    return { sel: '.dough.left', text: 'Khách gọi ' + base.name.toLowerCase() + '. Bấm vào khay bánh sống để thả vào bếp.' };
  }

  return {
    active: () => active,
    wantsOutro: () => active && phase === 2,
    start(L) { active = true; phase = 0; made = [false, false]; L.spawnT = 9999; },
    end(L) { active = false; GB.Save.setTutorialDone(); if (L) { L.spawnT = 1; L.paused = false; } },

    update(L) {
      if (!active || L.over) return null;
      L.freezeT = Math.max(L.freezeT, 0.5);      // khách không sốt ruột trong lúc học
      L.spawnT = 9999;                           // khách chỉ vào theo kịch bản
      const r = L.r;
      if (phase === 0) {
        if (!made[0]) { guest(L, 1, r.bases[0].id); made[0] = true; }
        if (L.likes >= 1) phase = 1; else return cakeStep(L, r.bases[0]);
      }
      if (phase === 1) {
        if (!made[1]) { guest(L, 1, r.drink.id); made[1] = true; }
        if (L.likes >= 2) { phase = 2; L.paused = true; return null; }
        const i = L.drinks.findIndex(d => d.ready);
        if (i < 0) return { sel: '.drinks .drink:nth-child(1)', text: r.drink.name + ' đang tự pha, chờ một chút.', wait: true };
        return { sel: '.drinks .drink:nth-child(' + (i + 1) + ')', text: 'Khách gọi ' + r.drink.name.toLowerCase() + '. Đồ uống tự pha sẵn: bấm vào ly để đưa cho khách.' };
      }
      return null;
    },
  };
})();
