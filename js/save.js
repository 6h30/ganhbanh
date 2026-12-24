/* Lưu tiến trình vào localStorage của trình duyệt. */
window.GB = window.GB || {};

GB.Save = (function () {
  const KEY = 'ganhbanh.save.v2';   // v2: mỗi loại bánh một cửa hàng, 10 ca
  const fresh = () => ({
    coins: 0, gems: 0, stars: {},
    meta: {},                                               // hoạt động hằng ngày, thành tựu... (xem meta.js)
    boosters: { love: 3, candy: 3, bell: 3, noburn: 1, calm: 1, extra: 1 },
    equip: {},                                              // 'cửa hàng.dụng cụ' -> cấp 0..2
    settings: { soundVol: 4, musicVol: 3, vibrate: true, lang: 'vi' },   // âm lượng 0..5
    profile: { name: 'Chủ quán', avatar: 0 },
    tutorialDone: false,
  });
  let data = fresh();

  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw) {
      data.coins = raw.coins || 0;
      data.stars = raw.stars || {};
      data.gems = raw.gems || 0;
      data.meta = raw.meta || {};
      Object.assign(data.boosters, raw.boosters);
      Object.assign(data.equip, raw.equip);
      Object.assign(data.settings, raw.settings);
      Object.assign(data.profile, raw.profile);
      data.tutorialDone = !!raw.tutorialDone || Object.keys(data.stars).length > 0;   // người chơi cũ không cần học lại
    }
  } catch (e) { /* không đọc được thì chơi với dữ liệu trống */ }

  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* bỏ qua */ }
  }
  const id = (r, l) => r + '-' + l;

  return {
    coins: () => data.coins,
    addCoins(n) { data.coins += n; write(); },
    spend(n) { if (data.coins < n) return false; data.coins -= n; write(); return true; },

    gems: () => data.gems,
    addGems(n) { data.gems += n; write(); },
    spendGems(n) { if (data.gems < n) return false; data.gems -= n; write(); return true; },
    meta: () => data.meta,
    save: write,
    addBooster(k, n) { data.boosters[k] = (data.boosters[k] || 0) + n; write(); },

    stars: (r, l) => data.stars[id(r, l)] || 0,
    setStars(r, l, n) {
      if (n > (data.stars[id(r, l)] || 0)) { data.stars[id(r, l)] = n; write(); }
    },
    totalStars() { return Object.values(data.stars).reduce((a, b) => a + b, 0); },
    restaurantDone(r) {
      for (let l = 0; l < GB.LEVELS_PER_RESTAURANT; l++) if (!this.stars(r, l)) return false;
      return true;
    },
    restaurantUnlocked(r) { return r === 0 || this.restaurantDone(r - 1); },
    levelUnlocked(r, l) {
      if (!this.restaurantUnlocked(r)) return false;
      return l === 0 || this.stars(r, l - 1) > 0;
    },
    /* Ca tiếp theo nên chơi: ca đầu tiên đã mở mà chưa có sao; hết thì là ca cuối cùng. */
    nextLevel() {
      for (let r = 0; r < GB.RESTAURANTS.length; r++)
        for (let l = 0; l < GB.LEVELS_PER_RESTAURANT; l++)
          if (this.levelUnlocked(r, l) && !this.stars(r, l)) return { r: r, l: l };
      return { r: GB.RESTAURANTS.length - 1, l: GB.LEVELS_PER_RESTAURANT - 1 };
    },

    booster: k => data.boosters[k] || 0,
    useBooster(k) { if (data.boosters[k] > 0) { data.boosters[k]--; write(); } },
    buyBooster(k) {
      const b = GB.BOOSTERS.concat(GB.PREPS).find(x => x.id === k);
      if (!this.spend(b.price)) return false;
      data.boosters[k]++; write(); return true;
    },

    equip: (shopId, item) => data.equip[shopId + '.' + item] || 0,
    buyEquip(rIdx, item) {
      const it = GB.equipment(rIdx).find(x => x.id === item);
      if (!it || it.cost === null || !this.spend(it.cost)) return false;
      data.equip[GB.RESTAURANTS[rIdx].id + '.' + item] = it.lv + 1; write(); return true;
    },

    setting: k => data.settings[k],
    setSetting(k, v) { data.settings[k] = v; write(); },
    toggleSetting(k) { data.settings[k] = !data.settings[k]; write(); },
    stepSetting(k, d) { data.settings[k] = Math.max(0, Math.min(5, data.settings[k] + d)); write(); },
    profile: () => data.profile,
    setProfile(k, v) { data.profile[k] = v; write(); },
    shopStars(r) { let n = 0; for (let l = 0; l < GB.LEVELS_PER_RESTAURANT; l++) n += this.stars(r, l); return n; },
    shopCleared(r) { let n = 0; for (let l = 0; l < GB.LEVELS_PER_RESTAURANT; l++) if (this.stars(r, l)) n++; return n; },
    resetTutorial() { data.tutorialDone = false; write(); },
    tutorialDone: () => data.tutorialDone,
    setTutorialDone() { data.tutorialDone = true; write(); },

    reset() { data = fresh(); write(); },
  };
})();
