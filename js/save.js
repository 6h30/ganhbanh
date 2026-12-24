/* Lưu tiến trình vào localStorage của trình duyệt. */
window.GB = window.GB || {};

GB.Save = (function () {
  const KEY = 'ganhbanh.save.v1';
  const fresh = () => ({
    coins: 0, stars: {},
    boosters: { love: 3, candy: 3, bell: 3 },
    upgrades: { speed: 0, plates: 0, patience: 0 },
    settings: { sound: true, music: true },
    tutorialDone: false,
  });
  let data = fresh();

  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw) {
      data.coins = raw.coins || 0;
      data.stars = raw.stars || {};
      Object.assign(data.boosters, raw.boosters);
      Object.assign(data.upgrades, raw.upgrades);
      Object.assign(data.settings, raw.settings);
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
      const b = GB.BOOSTERS.find(x => x.id === k);
      if (!this.spend(b.price)) return false;
      data.boosters[k]++; write(); return true;
    },

    upgrades: () => data.upgrades,
    upgradeCost(k) {
      const u = GB.UPGRADES.find(x => x.id === k);
      return data.upgrades[k] < u.costs.length ? u.costs[data.upgrades[k]] : null;   // null = đã tối đa
    },
    buyUpgrade(k) {
      const cost = this.upgradeCost(k);
      if (cost === null || !this.spend(cost)) return false;
      data.upgrades[k]++; write(); return true;
    },

    setting: k => !!data.settings[k],
    toggleSetting(k) { data.settings[k] = !data.settings[k]; write(); },
    tutorialDone: () => data.tutorialDone,
    setTutorialDone() { data.tutorialDone = true; write(); },

    reset() { data = fresh(); write(); },
  };
})();
