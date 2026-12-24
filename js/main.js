/* Khởi động và vòng lặp chính. */
(function () {
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000);   // chặn bước nhảy lớn khi tab bị ẩn
    last = now;
    GB.UI.frame(dt);
    requestAnimationFrame(loop);
  }
  GB.UI.showHome();

  // Tham số kiểm tra giao diện: ?show=map | intro | upgrades | book
  const show = (/[?&]show=(\w+)/.exec(location.search) || [])[1];
  if (show === 'map') GB.UI.showMap();
  if (show === 'intro') GB.UI.showIntro(0, 0);
  if (show === 'upgrades') GB.UI.showUpgrades();
  if (show === 'book') GB.UI.showBook();
  if (show === 'settings') GB.UI.showSettings();
  if (show === 'shop') GB.UI.showShop(0);

  // Mở index.html?demo=0-2 để vào thẳng một màn đang chơi dở (dùng khi kiểm tra giao diện).
  const m = /[?&]demo=(\d+)-(\d+)/.exec(location.search);
  if (m) {
    GB.UI.startLevel(Number(m[1]), Number(m[2]));
    const L = GB.UI.current(), b = L.r.bases[0].id;
    for (let i = 0; i < 3; i++) { L.spawnT = 0; L.update(0.05); }
    for (let i = 0; i < 4; i++) L.tapDough(b);
    for (let i = 0; i < 60; i++) L.update(0.1);
    L.tapCooker(b, 0); L.tapCooker(b, 1);
    L.tapTopping(L.r.toppings[0].id);
    L.tapDough(b);
    for (let i = 0; i < 20; i++) L.update(0.1);
    if (L.customers[1]) L.customers[1].pat = L.customers[1].max * 0.45;
    if (L.customers[2]) L.customers[2].pat = L.customers[2].max * 0.2;
    const last = L.cookers[b].length - 1;
    L.cookers[b][last] = { t: 999, state: 'burnt' }; L.burnt++;   // một bánh cháy đang cầm, chờ bỏ thùng rác
    L.tapCooker(b, last);
    if (/[?&]freeze/.test(location.search)) L.paused = true;
  }
  requestAnimationFrame(loop);

  // Chơi không cần mạng khi game chạy từ một trang web (không áp dụng khi mở file trực tiếp).
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* không có cũng chơi được */ });
  }
})();
