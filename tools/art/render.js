/* Vẽ toàn bộ hình của game.  Chạy:  node tools/art/render.js [lọc]   rồi  python tools/art/pack.py
   Cần Node + Playwright. PNG thô nằm ở tools/art/out/, pack.py cắt mép và lưu vào assets/art/. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const lib = require('./lib'), out = path.join(__dirname, 'out');
const ART = {}; ['food', 'icons', 'people', 'scenes'].forEach(f => { if (fs.existsSync(path.join(__dirname, f + '.js'))) Object.assign(ART, require('./' + f).A); });
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), only = process.argv[2] && new RegExp(process.argv[2]);
  const todo = Object.keys(ART).filter(k => !only || only.test(k)), n = todo.length;
  const worker = async () => {
    const p = await b.newPage({ deviceScaleFactor: 1.2 });
    for (let k = todo.shift(); k; k = todo.shift()) {
      const f = ART[k], w = f.w || 300, h = f.h || 300, m = w > 900 ? 0 : 20;
      lib.reset(); const body = f(), pic = lib.svg(w, h, body);        // chạy liền một mạch, không xen giữa hai hình
      await p.setViewportSize({ width: w + 40, height: h + 40 });
      await p.setContent(`<body style="margin:0;background:transparent"><div id="a" style="width:${w + 2 * m}px;height:${h + 2 * m}px">${pic.replace('<svg ', `<svg style="overflow:visible;display:block;margin:${m}px" `)}</div>`);
      await p.locator('#a').screenshot({ path: path.join(out, k.replace('+*', '+all') + '.png'), omitBackground: true });
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  await b.close(); console.log(n, 'hình');
})();
