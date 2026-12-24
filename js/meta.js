/* Hoạt động ngoài màn chơi: ngọc, quà đăng nhập, niềm vui mỗi ngày, nhiệm vụ hằng ngày,
   thành tựu, heo đất, thử thách "Vượt cầu khỉ", chợ phiên (chơi vô tận), tiệm ngọc.
   Tất cả lưu trên máy, không cần máy chủ. Giao diện nằm ở metaui.js. */
window.GB = window.GB || {};

GB.Meta = (function () {
  const S = GB.Save;
  const DAY = 864e5;
  const clock = { offset: 0 };                       // lệch giờ (ms), chỉ dùng khi kiểm thử
  const now = () => Date.now() + clock.offset;
  const dayStr = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const today = () => dayStr(now());
  const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / DAY);

  /* Phần thưởng: {coins, gems, boosts:[id]} */
  function give(r) {
    if (r.coins) S.addCoins(r.coins);
    if (r.gems) S.addGems(r.gems);
    (r.boosts || []).forEach(b => S.addBooster(b, 1));
  }

  const LOGIN = [{ coins: 100 }, { boosts: ['love'] }, { coins: 200 }, { boosts: ['candy'] }, { gems: 3 }, { boosts: ['bell'] }, { gems: 10, coins: 300 }];
  const LOGIN_MILES = [{ at: 8, gems: 5 }, { at: 15, gems: 10 }, { at: 23, gems: 15 }, { at: 30, gems: 30 }];

  const HAPPY = [
    { secs: 5, vi: 'Cười thật tươi 5 giây', en: 'Smile big for 5 seconds' },
    { secs: 10, vi: 'Hít thở sâu 10 giây', en: 'Breathe deeply for 10 seconds' },
    { secs: 5, vi: 'Nghĩ về 1 điều bạn biết ơn', en: 'Think of 1 thing you\'re grateful for' },
    { secs: 6, vi: 'Đọc to câu tục ngữ này', en: 'Read this proverb out loud', quote: true },
  ];
  const QUOTES = [
    { vi: 'Một nụ cười bằng mười thang thuốc bổ.', en: 'One smile is worth ten doses of medicine.' },
    { vi: 'Có công mài sắt, có ngày nên kim.', en: 'Grind iron long enough and it becomes a needle.' },
    { vi: 'Ăn quả nhớ kẻ trồng cây.', en: 'When you eat the fruit, remember who planted the tree.' },
    { vi: 'Thương người như thể thương thân.', en: 'Love others as you love yourself.' },
    { vi: 'Đi một ngày đàng, học một sàng khôn.', en: 'A day of travel brings a basketful of wisdom.' },
  ];
  const HAPPY_GIFTS = [{ at: 3, gems: 3 }, { at: 5, gems: 5 }, { at: 7, gems: 10 }];

  const DUTIES = [
    { id: 'drinks', goal: 15, gems: 2, vi: 'Bán 15 ly đồ uống', en: 'Serve 15 drinks' },
    { id: 'served', goal: 25, gems: 2, vi: 'Làm hài lòng 25 khách', en: 'Please 25 customers' },
    { id: 'streak', goal: 3, gems: 3, vi: 'Thắng 3 ca liên tiếp', en: 'Win 3 shifts in a row' },
    { id: 'coins', goal: 400, gems: 2, vi: 'Kiếm 400 xu', en: 'Earn 400 coins' },
    { id: 'perfect', goal: 2, gems: 3, vi: 'Đạt 3 sao ở 2 ca', en: 'Get 3 stars in 2 shifts' },
    { id: 'noburn', goal: 2, gems: 2, vi: 'Thắng 2 ca không cháy bánh nào', en: 'Win 2 shifts without burning a cake' },
  ];
  const DUTY_GIFTS = [{ at: 5, gems: 5 }, { at: 15, gems: 10 }, { at: 30, gems: 20 }, { at: 50, gems: 40 }];

  const PIGGY_MIN = 30, PIGGY_MAX = 60;
  const QUEST_LEN = 7, QUEST_GEMS = 30, QUEST_MS = DAY;
  const LIVES = 3;

  const SHOP = [
    { id: 'c1', gems: 5, give: { coins: 300 } },
    { id: 'c2', gems: 20, give: { coins: 1500 } },
    { id: 'love', gems: 3, give: { boosts: ['love'] } },
    { id: 'candy', gems: 3, give: { boosts: ['candy'] } },
    { id: 'bell', gems: 4, give: { boosts: ['bell'] } },
    { id: 'pack', gems: 8, give: { boosts: ['love', 'candy', 'bell'] } },
  ];

  function pickDuties(day) {
    let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const ids = DUTIES.map(d => d.id), out = [];
    while (out.length < 3) { out.push(ids.splice(h % ids.length, 1)[0]); h = Math.floor(h / 7) + 13; }
    return out.map(id => ({ id: id, prog: 0, claimed: false }));
  }

  /* Trạng thái đã lưu, tự điền phần còn thiếu và tự sang ngày mới. */
  function st() {
    const m = S.meta(), t = today();
    m.stats = m.stats || {}; m.ach = m.ach || {};
    m.login = m.login || { last: '', idx: 0, total: 0 };
    m.happy = m.happy || { day: '', done: [], streak: 0, last: '', gifts: 0 };
    m.duty = m.duty || { day: '', list: [], total: 0, gifts: 0 };
    m.piggy = m.piggy || 0;
    m.quest = m.quest || { start: 0, wins: 0, claimed: false };
    m.endless = m.endless || {}; m.records = m.records || [];
    if (m.duty.day !== t) { m.duty.day = t; m.duty.list = pickDuties(t); }
    if (m.happy.day !== t) {
      const gap = m.happy.last ? dayDiff(m.happy.last, t) : 0;
      if (gap > 1 || m.happy.streak >= 7) { m.happy.streak = 0; m.happy.gifts = 0; }   // bỏ một ngày, hoặc xong vòng 7 ngày
      m.happy.day = t; m.happy.done = [];
    }
    return m;
  }

  function track(stat, n) {
    const m = st();
    m.stats[stat] = (m.stats[stat] || 0) + n;
    m.duty.list.forEach(d => { if (d.id === stat) d.prog = Math.min(DUTIES.find(x => x.id === stat).goal, d.prog + n); });
  }

  const questActive = m => m.quest.start > 0 && now() - m.quest.start < QUEST_MS;

  /* Gọi khi một ca thường kết thúc. */
  function levelEnd(L, win) {
    const m = st();
    track('coins', L.coins);
    if (win) {
      track('wins', 1); track('streak', 1);
      if (L.stars === 3) track('perfect', 1);
      if (L.burnt === 0) track('noburn', 1);
      m.piggy = Math.min(PIGGY_MAX, m.piggy + L.stars);
      if (questActive(m) && m.quest.wins < QUEST_LEN) m.quest.wins++;
    } else {
      m.duty.list.forEach(d => { if (d.id === 'streak' && d.prog < 3) d.prog = 0; });
      if (questActive(m) && m.quest.wins < QUEST_LEN) m.quest.wins = 0;
    }
    S.save();
  }

  function endlessDone(rIdx, score) {
    const m = st(), id = GB.RESTAURANTS[rIdx].id;
    const e = m.endless[id] = m.endless[id] || { best: 0, total: 0 };
    const isBest = score > e.best;
    e.best = Math.max(e.best, score); e.total += score;
    m.records.push({ s: score, r: id, d: today() });
    m.records.sort((a, b) => b.s - a.s); m.records.length = Math.min(5, m.records.length);
    m.stats.endlessBest = Math.max(m.stats.endlessBest || 0, score);
    track('coins', score);
    S.save();
    return isBest;
  }

  /* ---------- Thành tựu ---------- */
  function achievements() {
    const m = st();
    const list = GB.RESTAURANTS.map((r, i) => ({
      id: 'shop.' + r.id, goals: [10, 20, 30], gems: [2, 3, 5], value: S.shopStars(i), shop: r.name,
    })).concat([
      { id: 'served', goals: [50, 250, 1000], gems: [2, 4, 8], vi: ['Chủ quán mát tay', 'Làm hài lòng {n} khách.'], en: ['Crowd pleaser', 'Please {n} customers.'] },
      { id: 'drinks', goals: [30, 150, 500], gems: [2, 4, 8], vi: ['Tay pha chế', 'Bán {n} ly đồ uống.'], en: ['Barista', 'Serve {n} drinks.'] },
      { id: 'wins', goals: [10, 40, 100], gems: [2, 4, 8], vi: ['Chăm chỉ mở hàng', 'Thắng {n} ca.'], en: ['Hard worker', 'Win {n} shifts.'] },
      { id: 'coins', goals: [2000, 10000, 50000], gems: [2, 4, 8], vi: ['Buôn may bán đắt', 'Kiếm tổng cộng {n} xu.'], en: ['Booming business', 'Earn {n} coins in total.'] },
      { id: 'endlessBest', goals: [300, 800, 2000], gems: [2, 4, 8], vi: ['Vua chợ phiên', 'Đạt {n} điểm trong một phiên chợ.'], en: ['Market champion', 'Score {n} in one market fair.'] },
    ].map(a => Object.assign(a, { value: m.stats[a.id] || 0 })));
    list.forEach(a => {
      a.tier = m.ach[a.id] || 0;
      a.goal = a.goals[Math.min(a.tier, 2)];
      a.ready = a.tier < 3 && a.value >= a.goal;
      a.reward = a.gems[Math.min(a.tier, 2)];
    });
    return list;
  }

  const api = {
    clock: clock, now: now, today: today, state: st, track: track, levelEnd: levelEnd, endlessDone: endlessDone,
    LOGIN: LOGIN, LOGIN_MILES: LOGIN_MILES, HAPPY: HAPPY, HAPPY_GIFTS: HAPPY_GIFTS, DUTIES: DUTIES, DUTY_GIFTS: DUTY_GIFTS,
    PIGGY_MIN: PIGGY_MIN, PIGGY_MAX: PIGGY_MAX, QUEST_LEN: QUEST_LEN, QUEST_GEMS: QUEST_GEMS, LIVES: LIVES, SHOP: SHOP,
    achievements: achievements,
    quote() { const t = today(); let h = 0; for (const ch of t) h += ch.charCodeAt(0); return QUOTES[h % QUOTES.length]; },

    loginReady: () => st().login.last !== today(),
    claimLogin() {
      const m = st(); if (m.login.last === today()) return null;
      const got = [LOGIN[m.login.idx]];
      m.login.idx = (m.login.idx + 1) % LOGIN.length; m.login.total++; m.login.last = today();
      const mile = LOGIN_MILES.find(x => x.at === m.login.total); if (mile) got.push({ gems: mile.gems });
      got.forEach(give); S.save(); return got;
    },

    happyDone(i) {
      const m = st(); if (m.happy.done[i]) return;
      m.happy.done[i] = true; S.addGems(1);
      if (HAPPY.every((_, k) => m.happy.done[k]) && m.happy.last !== today()) { m.happy.streak++; m.happy.last = today(); }
      S.save();
    },
    happyGiftReady() { const m = st(), g = HAPPY_GIFTS[m.happy.gifts]; return !!g && m.happy.streak >= g.at; },
    claimHappyGift() { if (!this.happyGiftReady()) return; const m = st(); S.addGems(HAPPY_GIFTS[m.happy.gifts].gems); m.happy.gifts++; S.save(); },

    claimDuty(i) {
      const m = st(), d = m.duty.list[i], def = d && DUTIES.find(x => x.id === d.id);
      if (!d || d.claimed || d.prog < def.goal) return;
      d.claimed = true; m.duty.total++; S.addGems(def.gems); S.save();
    },
    dutyGiftReady() { const m = st(), g = DUTY_GIFTS[m.duty.gifts]; return !!g && m.duty.total >= g.at; },
    claimDutyGift() { if (!this.dutyGiftReady()) return; const m = st(); S.addGems(DUTY_GIFTS[m.duty.gifts].gems); m.duty.gifts++; S.save(); },

    claimAch(id) {
      const a = achievements().find(x => x.id === id); if (!a || !a.ready) return;
      st().ach[id] = a.tier + 1; S.addGems(a.reward); S.save();
    },

    breakPiggy() { const m = st(); if (m.piggy < PIGGY_MIN) return 0; const n = m.piggy; m.piggy = 0; S.addGems(n); S.save(); return n; },

    questActive: () => questActive(st()),
    questLeft: () => Math.max(0, st().quest.start + QUEST_MS - now()),
    startQuest() { const m = st(); if (questActive(m)) return; m.quest = { start: now(), wins: 0, claimed: false }; S.save(); },
    questReady() { const q = st().quest; return q.wins >= QUEST_LEN && !q.claimed; },
    claimQuest() { if (!this.questReady()) return; st().quest.claimed = true; S.addGems(QUEST_GEMS); S.save(); },

    buy(id) { const it = SHOP.find(x => x.id === id); if (!it || !S.spendGems(it.gems)) return false; give(it.give); return true; },

    /* Nút nào ở màn hình chính cần chấm đỏ. */
    badges() {
      const m = st();
      return {
        login: m.login.last !== today(),
        happy: HAPPY.some((_, k) => !m.happy.done[k]) || this.happyGiftReady(),
        duty: m.duty.list.some(d => !d.claimed && d.prog >= DUTIES.find(x => x.id === d.id).goal) || this.dutyGiftReady(),
        ach: achievements().some(a => a.ready),
        piggy: m.piggy >= PIGGY_MIN,
        quest: this.questReady(),
      };
    },
  };
  return api;
})();
