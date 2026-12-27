/* Giao diện của các hoạt động trong meta.js. Chữ viết sẵn hai ngôn ngữ bằng t(vi, en). */
window.GB = window.GB || {};

GB.MetaUI = (function () {
  const S = GB.Save, M = GB.Meta;
  const t = (vi, en) => GB.lang() === 'en' ? en : vi;
  const X = '<button class="x" data-act="close" aria-label="Đóng">✕</button>';
  const gem = n => '<span class="gemtag">💎 ' + n + '</span>';
  const bar = (v, max, txt) => '<span class="mbar" role="img" aria-label="' + (txt || v + '/' + max) + '"><i style="width:' + Math.min(100, v / max * 100) + '%"></i><b>' + (txt || v + '/' + max) + '</b></span>';
  const boost = id => GB.BOOSTERS.find(b => b.id === id);
  let timer = null;

  function open(html) { clearInterval(timer); timer = null; GB.UI.open(html); }
  const head = (title, sub) => X + '<h2>' + title + '</h2>' + (sub ? '<p class="msub">' + sub + '</p>' : '');

  /* Mô tả một phần thưởng: "100 xu", "💎 3", "1 Kẹo mút" */
  function rewardText(r) {
    const out = [];
    if (r.coins) out.push('🪙 ' + r.coins);
    if (r.gems) out.push('💎 ' + r.gems);
    (r.boosts || []).forEach(b => out.push(boost(b).emoji + ' ' + GB.tr(boost(b).name)));
    return out.join(' + ');
  }

  /* ---------- Nút ở màn hình chính ---------- */
  function homeHTML() {
    const b = M.badges();
    const btn = (act, icon, label, dot) => '<button class="mbtn" data-act="m-' + act + '"><span>' + GB.sprite('meta.' + act, icon, 'mi') + '</span><small>' + label + '</small>' +
      (dot ? '<i class="dot" role="img" aria-label="' + t('Có quà chờ nhận', 'Reward waiting') + '"></i>' : '') + '</button>';
    return '<div class="hcol left">' +
        btn('login', '🎁', t('Quà mỗi ngày', 'Daily gift'), b.login) + btn('happy', '😊', t('Niềm vui', 'Happiness'), b.happy) +
        btn('duty', '📋', t('Nhiệm vụ', 'Duties'), b.duty) + btn('ach', '🏆', t('Thành tựu', 'Awards'), b.ach) + '</div>' +
      '<div class="hcol right">' +
        btn('quest', '🌉', t('Cầu khỉ', 'Bridge'), b.quest) + btn('endless', '🎪', t('Chợ phiên', 'Market'), false) +
        btn('piggy', '🐷', t('Heo đất', 'Piggy'), b.piggy) + btn('shop', '💎', t('Tiệm ngọc', 'Gem shop'), false) + '</div>';
  }

  /* ---------- Quà đăng nhập ---------- */
  function showLogin(got) {
    const m = M.state(), L = m.login, ready = M.loginReady();
    const doneAll = !ready && L.idx === 0 && L.total > 0;
    open('<div class="panel meta">' + head(t('Quà mỗi ngày', 'Daily gift'), t('Mỗi ngày vào chơi nhận một món quà.', 'Come back every day for a gift.')) +
      '<div class="miles"><span class="total">📅 ' + t('Tổng số ngày', 'Total days') + ': <b>' + L.total + '</b></span>' +
        M.LOGIN_MILES.map(x => '<span class="mile ' + (L.total >= x.at ? 'on' : '') + '">' + x.at + ' ' + t('ngày', 'days') + '<br>' + gem(x.gems) + '</span>').join('') + '</div>' +
      '<div class="days">' + M.LOGIN.map((r, i) => {
        const done = doneAll || i < L.idx, cur = ready && i === L.idx;
        return '<div class="day ' + (done ? 'done' : '') + (cur ? ' cur' : '') + (i === 6 ? ' big' : '') + '"><b>' + t('Ngày', 'Day') + ' ' + (i + 1) + '</b>' +
          '<span class="gift">' + (done ? '✔' : i === 6 ? '🧰' : '🎁') + '</span><small>' + rewardText(r) + '</small></div>';
      }).join('') + '</div>' +
      (got ? '<p class="got">' + t('Bạn nhận được', 'You got') + ': ' + got.map(rewardText).join(' + ') + '</p>' : '') +
      (ready ? '<button class="gbtn" data-act="m-login-claim">' + t('Nhận quà hôm nay', 'Claim today\'s gift') + '</button>'
             : '<p class="msub">' + t('Mai quay lại nhận quà tiếp nhé!', 'Come back tomorrow for the next gift!') + '</p>') + '</div>');
  }

  /* ---------- Niềm vui mỗi ngày ---------- */
  function showHappy() {
    const m = M.state(), H = m.happy, g = M.HAPPY_GIFTS[H.gifts];
    open('<div class="panel meta">' + head(t('Niềm vui mỗi ngày', 'Daily happiness'), t('Bốn việc nhỏ cho một ngày vui. Làm đủ cả bốn để nối chuỗi ngày.', 'Four small things for a good day. Do all four to keep your streak.')) +
      M.HAPPY.map((h, i) => '<div class="mrow"><span class="mtext">' + t(h.vi, h.en) + '</span>' + gem(1) +
        (H.done[i] ? '<span class="udone" aria-label="' + t('Đã xong', 'Done') + '">✔</span>'
                   : '<button class="gbtn" data-act="m-happy-go" data-a="' + i + '">' + t('Bắt đầu', 'Start') + '</button>') + '</div>').join('') +
      '<div class="streak">' + [1, 2, 3, 4, 5, 6, 7].map(d => {
        const gift = M.HAPPY_GIFTS.find(x => x.at === d);
        return '<span class="sd ' + (H.streak >= d ? 'on' : '') + '">' + (gift ? '🎁' : '') + '<small>' + t('Ngày', 'Day') + ' ' + d + '</small></span>';
      }).join('') + '</div>' +
      (M.happyGiftReady() ? '<button class="gbtn" data-act="m-happy-gift">' + t('Nhận quà chuỗi ngày', 'Claim streak gift') + ' ' + gem(g.gems) + '</button>' : '') + '</div>');
  }

  function runHappy(i) {
    const h = M.HAPPY[i], q = M.quote();
    let left = h.secs;
    open('<div class="panel meta focus">' + X + '<h2>' + t(h.vi, h.en) + '</h2>' +
      (h.quote ? '<blockquote>“' + t(q.vi, q.en) + '”</blockquote>' : '') +
      '<div class="count" id="m-count" aria-live="polite">' + left + '</div></div>');
    timer = setInterval(() => {
      left--;
      const el = document.getElementById('m-count');
      if (!el) { clearInterval(timer); timer = null; return; }
      if (left > 0) { el.textContent = left; return; }
      M.happyDone(i); GB.Audio.play('happy'); showHappy();
    }, 1000);
  }

  /* ---------- Nhiệm vụ hằng ngày ---------- */
  function showDuty() {
    const m = M.state(), D = m.duty, g = M.DUTY_GIFTS[D.gifts];
    const max = M.DUTY_GIFTS[M.DUTY_GIFTS.length - 1].at;
    open('<div class="panel meta">' + head(t('Nhiệm vụ hằng ngày', 'Daily duties'), t('Mỗi ngày có ba nhiệm vụ mới.', 'Three new duties every day.')) +
      D.list.map((d, i) => {
        const def = M.DUTIES.find(x => x.id === d.id), ok = d.prog >= def.goal;
        return '<div class="mrow two"><span class="mtext">' + t(def.vi, def.en) + '</span>' + gem(def.gems) +
          (d.claimed ? '<span class="udone" aria-label="' + t('Đã nhận', 'Claimed') + '">✔</span>'
            : ok ? '<button class="gbtn" data-act="m-duty-claim" data-a="' + i + '">' + t('Nhận', 'Claim') + '</button>'
                 : '<button class="gbtn blue" data-act="m-play">' + t('Đi làm', 'Go') + '</button>') +
          bar(d.prog, def.goal, d.claimed ? t('Hoàn thành', 'Completed') : '') + '</div>';
      }).join('') +
      '<div class="gifts">' + bar(D.total, max, t('Đã xong', 'Done') + ': ' + D.total) +
        '<div class="gmarks">' + M.DUTY_GIFTS.map((x, k) => '<span class="' + (k < D.gifts ? 'on' : '') + '" style="left:' + x.at / max * 100 + '%">' + (k < D.gifts ? '✔' : '🎁') + '<small>' + x.at + '</small></span>').join('') + '</div></div>' +
      (M.dutyGiftReady() ? '<button class="gbtn" data-act="m-duty-gift">' + t('Mở hộp quà', 'Open gift') + ' ' + gem(g.gems) + '</button>' : '') + '</div>');
  }

  /* ---------- Thành tựu ---------- */
  function showAch() {
    open('<div class="panel meta scroll">' + head(t('Thành tựu', 'Achievements')) + '<div class="alist">' +
      M.achievements().map(a => {
        const name = a.shop ? t('Ngôi sao ', 'Star of ') + GB.tr(a.shop) : t(a.vi[0], a.en[0]);
        const desc = a.shop ? t('Đạt ' + a.goal + ' sao ở ' + a.shop + '.', 'Get ' + a.goal + ' stars at ' + GB.tr(a.shop) + '.')
                            : t(a.vi[1], a.en[1]).replace('{n}', a.goal);
        return '<div class="ach"><span class="cup" role="img" aria-label="' + t('Bậc ', 'Tier ') + a.tier + '/3">🏆<small>' + '★'.repeat(a.tier) + '<i>' + '★'.repeat(3 - a.tier) + '</i></small></span>' +
          '<div class="ainfo"><b>' + name + '</b><span>' + desc + '</span>' + bar(Math.min(a.value, a.goal), a.goal) + '</div>' +
          (a.tier >= 3 ? '<span class="udone" aria-label="' + t('Đã đạt hết', 'All tiers done') + '">✔</span>'
            : a.ready ? '<button class="gbtn" data-act="m-ach-claim" data-a="' + a.id + '">' + t('Nhận', 'Claim') + ' ' + gem(a.reward) + '</button>' : gem(a.reward)) + '</div>';
      }).join('') + '</div></div>');
  }

  /* ---------- Heo đất ---------- */
  function showPiggy(n) {
    const p = M.state().piggy, ok = p >= M.PIGGY_MIN;
    open('<div class="panel meta">' + head(t('Heo đất', 'Piggy bank')) +
      '<div class="piggy ' + (ok ? 'ok' : '') + '">🐷</div>' + bar(p, M.PIGGY_MAX, '💎 ' + p + '/' + M.PIGGY_MAX) +
      (n ? '<p class="got">' + t('Bạn nhận được', 'You got') + ' 💎 ' + n + '</p>' : '') +
      '<p>' + t('Mỗi ngôi sao khi thắng ca bỏ thêm 1 viên ngọc vào heo. Đủ ' + M.PIGGY_MIN + ' viên thì đập heo được, heo chứa tối đa ' + M.PIGGY_MAX + ' viên.',
                'Every star you win drops 1 gem into the piggy. Break it once it holds ' + M.PIGGY_MIN + '; it holds up to ' + M.PIGGY_MAX + '.') + '</p>' +
      '<button class="gbtn" data-act="m-piggy-break"' + (ok ? '' : ' disabled') + '>' + t('Đập heo', 'Break it') + '</button></div>');
  }

  /* ---------- Thử thách Vượt cầu khỉ ---------- */
  function showQuest() {
    const q = M.state().quest, active = M.questActive(), left = M.questLeft();
    const hrs = Math.floor(left / 36e5), mins = Math.floor(left % 36e5 / 6e4);
    const done = q.wins >= M.QUEST_LEN;
    open('<div class="panel meta quest">' + head(t('Vượt cầu khỉ', 'Monkey bridge'),
        t('Thắng ' + M.QUEST_LEN + ' ca liên tiếp trong 24 giờ. Thua một ca là rơi cầu, đi lại từ đầu.', 'Win ' + M.QUEST_LEN + ' shifts in a row within 24 hours. Lose one and you start over.')) +
      '<div class="bridge">' + Array.from({ length: M.QUEST_LEN }, (_, i) =>
        '<span class="plank ' + (active && i < q.wins ? 'on' : '') + '">' + (active && i === q.wins - 1 ? '🧑‍🍳' : i + 1) + '</span>').join('') +
        '<span class="prize">🧰<small>💎 ' + M.QUEST_GEMS + '</small></span></div>' +
      (active ? '<p class="msub">⏱️ ' + t('Còn ' + hrs + ' giờ ' + mins + ' phút', hrs + ' h ' + mins + ' min left') + ' · ' + q.wins + '/' + M.QUEST_LEN + '</p>' : '') +
      (!active ? '<button class="gbtn" data-act="m-quest-start">' + t('Bắt đầu thử thách', 'Start the challenge') + '</button>'
        : M.questReady() ? '<button class="gbtn" data-act="m-quest-claim">' + t('Nhận thưởng', 'Claim prize') + ' ' + gem(M.QUEST_GEMS) + '</button>'
        : done ? '<p class="got">' + t('Đã nhận thưởng. Thử thách mới mở khi hết giờ.', 'Prize claimed. A new challenge opens when the timer ends.') + '</p>'
        : '<button class="gbtn" data-act="m-play">' + t('Vào ca', 'Play') + '</button>') + '</div>');
  }

  /* ---------- Chợ phiên: chơi vô tận ---------- */
  function showEndless() {
    const m = M.state();
    const shops = GB.RESTAURANTS.map((r, i) => ({ r: r, i: i })).filter(x => S.restaurantUnlocked(x.i));
    open('<div class="panel meta scroll wide2">' + head(t('Chợ phiên', 'Market fair'),
        t('Khách đến không ngớt và ngày càng vội. Để ' + M.LIVES + ' khách bỏ đi là hết phiên. Điểm là số xu kiếm được.', 'Customers keep coming, faster and faster. The fair ends when ' + M.LIVES + ' customers leave. Your score is the coins you earn.')) +
      '<div class="eshops">' + shops.map(x => {
        const e = m.endless[x.r.id] || { best: 0, total: 0 }, b = x.r.bases[0];
        return '<button class="eshop" data-act="m-endless-go" data-a="' + x.i + '"><b>' + x.r.name + '</b>' + GB.sprite('base.' + b.id + '.cooked', b.emoji) +
          '<span>' + t('Cao nhất', 'Best') + ': ' + e.best + '</span><span>' + t('Tổng', 'Total') + ': ' + e.total + '</span></button>';
      }).join('') + '</div>' +
      '<h3>' + t('Kỷ lục của bạn', 'Your records') + '</h3>' +
      (m.records.length ? '<ol class="records">' + m.records.map(r => '<li><b>' + r.s + '</b> <span>' + GB.tr((GB.RESTAURANTS.find(x => x.id === r.r) || {}).name || '') + '</span> <small>' + r.d + '</small></li>').join('') + '</ol>'
                        : '<p class="msub">' + t('Chưa có phiên nào. Chọn một cửa hàng để bắt đầu.', 'No fairs yet. Pick a shop to start.') + '</p>') + '</div>');
  }

  function endlessResult(L) {
    const e = M.state().endless[L.r.id];
    return '<div class="panel result"><h2>' + t('Hết phiên chợ', 'Fair is over') + '</h2>' +
      (L.newBest ? '<p class="unlock">' + t('Kỷ lục mới!', 'New record!') + '</p>' : '') +
      '<div class="bigscore">' + L.coins + '</div>' +
      '<p>👍 ' + L.likes + ' · 🪙 +' + L.coins + '<br>' + t('Cao nhất', 'Best') + ': ' + e.best + '</p>' +
      '<div class="acts"><button class="btn" data-act="retry">' + t('Chơi lại', 'Play again') + '</button>' +
      '<button class="btn ghost" data-act="home">' + t('Về màn hình chính', 'Home') + '</button></div></div>';
  }

  /* ---------- Tiệm ngọc: đổi ngọc lấy xu và trợ giúp ---------- */
  function showShop() {
    open('<div class="panel meta">' + head(t('Tiệm ngọc', 'Gem shop'), t('Bạn có', 'You have') + ' 💎 ' + S.gems() + ' · 🪙 ' + S.coins()) +
      '<div class="sgrid">' + M.SHOP.map(it =>
        '<div class="sitem"><span class="big">' + (it.give.coins ? '🪙' : it.give.boosts.map(b => boost(b).emoji).join('')) + '</span>' +
        '<b>' + (it.give.coins ? it.give.coins + ' ' + t('xu', 'coins') : it.give.boosts.length > 1 ? t('Bộ ba trợ giúp', 'Booster trio') : GB.tr(boost(it.give.boosts[0]).name)) + '</b>' +
        '<button class="gbtn" data-act="m-buy" data-a="' + it.id + '"' + (S.gems() < it.gems ? ' disabled' : '') + '>💎 ' + it.gems + '</button></div>').join('') + '</div>' +
      '<p class="msub">' + t('Ngọc kiếm được từ nhiệm vụ, thành tựu, heo đất và quà mỗi ngày.', 'Earn gems from duties, achievements, the piggy bank and daily gifts.') + '</p></div>');
  }

  function onTap(act, a) {
    switch (act) {
      case 'm-login': showLogin(); break;
      case 'm-login-claim': { const got = M.claimLogin(); if (got) GB.Audio.play('magic'); showLogin(got); break; }
      case 'm-happy': showHappy(); break;
      case 'm-happy-go': runHappy(Number(a)); break;
      case 'm-happy-gift': M.claimHappyGift(); GB.Audio.play('magic'); showHappy(); break;
      case 'm-duty': showDuty(); break;
      case 'm-duty-claim': M.claimDuty(Number(a)); GB.Audio.play('coin'); showDuty(); break;
      case 'm-duty-gift': M.claimDutyGift(); GB.Audio.play('magic'); showDuty(); break;
      case 'm-ach': showAch(); break;
      case 'm-ach-claim': M.claimAch(a); GB.Audio.play('coin'); showAch(); break;
      case 'm-piggy': showPiggy(); break;
      case 'm-piggy-break': { const n = M.breakPiggy(); if (n) GB.Audio.play('magic'); showPiggy(n); break; }
      case 'm-quest': showQuest(); break;
      case 'm-quest-start': M.startQuest(); showQuest(); break;
      case 'm-quest-claim': M.claimQuest(); GB.Audio.play('magic'); showQuest(); break;
      case 'm-endless': showEndless(); break;
      case 'm-endless-go': clearInterval(timer); GB.UI.startLevel(Number(a), GB.LEVELS_PER_RESTAURANT - 1, { endless: true }); break;
      case 'm-shop': showShop(); break;
      case 'm-buy': if (M.buy(a)) GB.Audio.play('coin'); showShop(); break;
      case 'm-play': { const n = S.nextLevel(); GB.UI.showIntro(n.r, n.l); break; }
    }
  }

  return { homeHTML: homeHTML, onTap: onTap, endlessResult: endlessResult };
})();
