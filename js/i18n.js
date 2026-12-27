/* Ngôn ngữ. Game viết bằng tiếng Việt; các ngôn ngữ khác được dịch lúc hiển thị:
   GB.tr(text) dịch một câu, GB.localize(el) dịch mọi chữ bên trong một phần tử.
   Thêm ngôn ngữ: thêm một mục vào GB.LANGS và một bảng trong DICT (câu cố định) + RULES (câu có số/tên). */
window.GB = window.GB || {};

GB.LANGS = [
  { id: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { id: 'en', name: 'English', flag: '🇬🇧' },
];

(function () {
  const DICT = { en: {
    // Màn hình chính, bản đồ
    'Gánh Bánh': 'Gánh Bánh', 'Phố Bánh': 'Cake Street', 'Sổ bánh': 'Cake book', 'Cài đặt': 'Settings',
    'Bản đồ các quán': 'Shop map', 'Nâng cấp dụng cụ': 'Upgrade tools', 'Nâng cấp': 'Upgrades',
    'Về màn hình chính': 'Home', 'Đóng': 'Close', 'Thùng rác': 'Trash bin', 'Nâng cấp dụng cụ để mở thêm chỗ này.': 'Upgrade your tools to unlock this spot.', 'Chỗ chưa mở': 'Locked spot', 'Tạm dừng': 'Paused',
    '🔒 Chưa mở': '🔒 Locked', 'Cửa hàng trước': 'Previous shop', 'Cửa hàng sau': 'Next shop', 'Đã tối đa': 'Maxed out',
    // Sổ ca, kết quả
    'Trợ giúp': 'Boosters', 'Mở bán': 'Open shop', 'Món mới': 'New dish', 'Ca tiếp': 'Next shift',
    'Chơi lại': 'Retry', 'Chơi tiếp': 'Resume', 'Hết ca, đạt rồi!': 'Shift cleared!', 'Chưa đạt': 'Not enough likes',
    'Phạm luật của ca': 'Shift rule broken', 'Chiều lòng khách': 'Please the customers',
    'Hạn chế bánh cháy': 'Limit burnt cakes', 'Hạn chế bỏ thùng rác': 'Limit trash use',
    'Khách vui': 'Happy customers', 'Kẹo mút': 'Lollipop', 'Chuông thần': 'Magic bell',
    'Làm đầy kiên nhẫn của mọi khách': 'Refill every customer\'s patience',
    'Khách ngừng sốt ruột 10 giây': 'Customers stop losing patience for 10 seconds',
    'Phục vụ ngay khách gấp nhất': 'Instantly serve the most impatient customer',
    // Cài đặt
    'BẬT': 'ON', 'TẮT': 'OFF', 'Rung': 'Vibration', '📘 Hướng dẫn': '📘 Tutorial', 'ℹ️ Giới thiệu': 'ℹ️ About',
    '🗑 Xóa tiến trình': '🗑 Reset progress', '🌐 Ngôn ngữ': '🌐 Language', 'Chọn ngôn ngữ': 'Select language',
    'Đổi tên': 'Rename', 'Tên của bạn': 'Your name', 'Xóa toàn bộ tiến trình?': 'Erase all progress?', 'Không đủ xu.': 'Not enough coins.',
    'Game nấu ăn về các món bánh Việt.': 'A cooking game about Vietnamese cakes.',
    'Tiến trình lưu ngay trên máy này.': 'Progress is saved on this device.', 'Chủ quán': 'Shop owner',
    // Lời nhắc trong màn chơi
    'Khách bỏ đi mất rồi!': 'A customer left!', 'Bếp đang đầy!': 'The stove is full!', 'Bánh chưa chín.': 'Not cooked yet.',
    'Hết đĩa trống!': 'No empty plate!', 'Chưa có khách gọi món này.': 'Nobody ordered this.', 'Đang pha...': 'Still brewing...',
    'Bánh cháy rồi! Bấm thùng rác để bỏ.': 'It\'s burnt! Tap the trash bin to throw it away.',
    'Đã bỏ bánh cháy vào thùng rác.': 'Burnt cake thrown away.', 'Đã bỏ món.': 'Dish thrown away.',
    'Chạm vào đĩa hoặc bánh cháy muốn bỏ.': 'Tap the plate or burnt cake to throw away.',
    'Hết trợ giúp này rồi.': 'None of this booster left.', 'Chưa có khách nào.': 'No customers yet.',
    'Khách vui trở lại!': 'Customers are happy again!', 'Khách ngừng sốt ruột 10 giây.': 'Customers are calm for 10 seconds.',
    // Hướng dẫn
    'Bỏ qua': 'Skip', 'Bán tiếp': 'Keep selling', 'Bạn biết bán bánh rồi đó!': 'You know how to run the stall!',
    'Bấm vào đĩa để đưa bánh cho khách.': 'Tap the plate to serve the cake.',
    'Bấm thùng rác để bỏ bánh cháy.': 'Tap the trash bin to throw away the burnt cake.',
    'Bánh để lâu quá nên cháy rồi! Bấm vào bánh cháy để cầm lên.': 'It stayed too long and burnt! Tap the burnt cake to pick it up.',
    'Bánh chín rồi! Bấm vào bánh để gắp ra đĩa.': 'It\'s cooked! Tap the cake to move it to a plate.',
    'Chờ bánh chín: thanh dưới bánh chạy đầy là được.': 'Wait for it to cook: the bar under the cake fills up.',
    '• Bánh để lâu trên bếp sẽ cháy. Bánh cháy phải bấm vào rồi bỏ thùng rác.': '• Cakes left on the stove burn. Tap a burnt cake, then the trash bin.',
    '• Phục vụ càng nhanh, khách càng vui và cho thêm xu.': '• The faster you serve, the happier the customer and the bigger the tip.',
    '• Mỗi ca có luật riêng, xem ở sổ ca trước khi mở bán.': '• Every shift has its own rule; check the shift book before opening.',
    '• Ba nút bên phải là trợ giúp khi quán đông.': '• The three buttons on the right are boosters for busy moments.',
    'Khách khó tính hơn: cần nhiều lượt thích': 'Pickier customers: more likes needed',
    // Tên cửa hàng, topping, đồ uống (tên bánh giữ nguyên tiếng Việt)
    'Gánh Bánh Rán': 'Bánh Rán Stall', 'Tiệm Bánh Tiêu': 'Bánh Tiêu Shop', 'Quán Bánh Xèo': 'Bánh Xèo Diner',
    'Lò Bánh Khọt': 'Bánh Khọt Oven', 'Tiệm Bánh Bao': 'Bánh Bao Shop', 'Hàng Bánh Giò': 'Bánh Giò Stand',
    'Lò Bánh Nướng': 'Mooncake Bakery', 'Tiệm Bánh Dẻo': 'Snow Mooncake Shop', 'Bếp Bánh Chưng': 'Bánh Chưng Kitchen',
    'Bếp Bánh Tét': 'Bánh Tét Kitchen',
    'Mật ong': 'Honey', 'Đậu xanh': 'Mung bean', 'Mè': 'Sesame', 'Đường thốt nốt': 'Palm sugar', 'Tôm': 'Shrimp',
    'Rau sống': 'Fresh herbs', 'Mỡ hành': 'Scallion oil', 'Trứng muối': 'Salted egg', 'Tương ớt': 'Chili sauce',
    'Chả lụa': 'Pork roll', 'Hạt sen': 'Lotus seeds', 'Dưa hành': 'Pickled onion', 'Củ kiệu': 'Pickled leek',
    'Cà phê sữa đá': 'Iced milk coffee', 'Trà đá': 'Iced tea', 'Sữa đậu nành': 'Soy milk', 'Trà sen': 'Lotus tea', 'Trà mạn': 'Hot tea',
    'Đĩa bày bánh': 'Serving plates', 'Bản đồ': 'Map', 'Có thể nâng cấp': 'Upgrade available',
    'Hỗ trợ cả ca': 'Whole-shift helpers', 'Găng chống cháy': 'Fireproof mitt', 'Khách vui cả ca': 'Happy all shift', 'Thêm giờ bán': 'Extra selling time',
    'Cả ca không bánh nào cháy': 'No cake burns this shift', 'Cả ca khách không mất kiên nhẫn': 'Customers never lose patience this shift',
    'Thêm 3 khách, mục tiêu giữ nguyên': '3 more customers, same goal', 'Độ khó': 'Difficulty',
    'Xoay ngang điện thoại để chơi dễ hơn': 'Rotate your phone to landscape for easier play',
  } };

  /* Tên viết thường trong câu ("cà phê sữa đá") -> tên đã dịch, cũng viết thường. */
  function name(d, s) {
    const key = Object.keys(d).find(k => k.toLowerCase() === s.toLowerCase());
    return key ? d[key].toLowerCase() : s;
  }

  const RULES = { en: d => [
    [/^Vào ca (\d+)$/, 'Start shift $1'], [/^Ca (\d+)$/, 'Shift $1'],
    [/^(\d+) khách$/, '$1 customers'], [/^(\d+) lượt thích$/, '$1 likes'],
    [/^Bạn có (\d+) xu$/, 'You have $1 coins'], [/^\+1 · (\d+) xu$/, '+1 · $1 coins'],
    [/^Không để cháy quá (\d+) bánh$/, 'Burn no more than $1'], [/^Không bỏ thùng rác quá (\d+) lần$/, 'Trash no more than $1 times'],
    [/^Để cháy quá (\d+) bánh\.$/, 'More than $1 cakes burnt.'], [/^Bỏ thùng rác quá (\d+) lần\.$/, 'Trash used more than $1 times.'],
    [/^\+(\d+) xu, khách rất hài lòng!$/, '+$1 coins, happy customer!'], [/^\+(\d+) xu$/, '+$1 coins'],
    [/^Chuông thần phục vụ xong! \+(\d+) xu$/, 'Magic bell served them! +$1 coins'],
    [/^Chưa có bánh nào hợp với (.+)\.$/, (m, a) => 'No cake here takes ' + name(d, a) + '.'],
    [/^Chưa có khách gọi (.+)\.$/, (m, a) => 'Nobody ordered ' + name(d, a) + '.'],
    [/^Khách gọi (.+)\. Bấm vào khay bánh sống để thả vào bếp\.$/, (m, a) => 'A customer wants ' + a + '. Tap the raw cakes to put one on the stove.'],
    [/^Khách gọi (.+)\. Đồ uống tự pha sẵn: bấm vào ly để đưa cho khách\.$/, (m, a) => 'A customer wants ' + name(d, a) + '. Drinks brew by themselves: tap the glass to serve.'],
    [/^(.+) đang tự pha, chờ một chút\.$/, (m, a) => (d[a] || a) + ' is brewing, wait a moment.'],
    [/^Mở khóa: (.+)$/, (m, a) => 'Unlocked: ' + (d[a] || a)],
    [/^👍 (\S+) khách hài lòng$/, '👍 $1 happy customers'], [/^🪙 \+(\d+) xu$/, '🪙 +$1 coins'], [/^Bánh cháy: (\d+)$/, 'Burnt cakes: $1'],
    [/^(.*) · Qua hết (\d+) ca để mở cửa hàng kế$/, '$1 · Clear all $2 shifts to open the next shop'],
    [/^Qua hết (\d+) ca quán trước$/, 'Clear all $1 shifts of the previous shop'],
    [/^Bản chơi thử: (\d+) cửa hàng, (\d+) ca\.$/, 'Preview build: $1 shops, $2 shifts.'],
    [/^(\d+)\. (.+)$/, (m, n, a) => n + '. ' + (d[a] || a)],
    [/^Bếp (bánh .+)$/, (m, a) => a.charAt(0).toUpperCase() + a.slice(1) + ' stove'],
    [/^Quầy (.+)$/, (m, a) => { const n = name(d, a); return n.charAt(0).toUpperCase() + n.slice(1) + ' station'; }],
    [/^(Giảm|Tăng) (âm thanh|nhạc nền)$/, (m, a, b) => (a === 'Giảm' ? 'Lower ' : 'Raise ') + (b === 'âm thanh' ? 'sound' : 'music')],
    [/^(âm thanh|nhạc nền) (\d) trên 5$/, (m, a, n) => (a === 'âm thanh' ? 'Sound ' : 'Music ') + n + ' of 5'],
    [/^Cấp (\d) trên 3$/, 'Level $1 of 3'],
    [/^Còn thiếu (\d+) khách hài lòng để qua ca$/, '$1 more happy customers needed to pass'],
    [/^Thêm (\d+) khách hài lòng nữa để được (\d) sao$/, '$1 more happy customers for $2 stars'], [/^Độ khó (\d) trên 5$/, 'Difficulty $1 of 5'], [/^Ảnh đại diện (\d)$/, 'Avatar $1'],
    [/^(.+): (Làm đầy.+|Khách ngừng.+|Phục vụ ngay.+)$/, (m, a, b) => (d[a] || a) + ': ' + (d[b] || b)],
    [/^(.+) ✎$/, (m, a) => (d[a] || a) + ' ✎'],
    // Tên món: "Bánh rán mật ong, đậu xanh" hoặc danh sách món mới cách nhau bằng dấu phẩy
    [/^(Bánh \S+) (.+)$/, (m, a, b) => a + ' with ' + b.split(', ').map(x => name(d, x)).join(' & ')],
  ] };

  let lang = 'vi', dict = null, rules = null;

  GB.lang = () => lang;
  GB.setLang = function (id) {
    lang = GB.LANGS.some(l => l.id === id) ? id : 'vi';
    dict = DICT[lang] || null;
    rules = RULES[lang] ? RULES[lang](dict) : null;
    document.documentElement.lang = lang;
    const rot = document.getElementById('rotate');
    if (rot) { rot.dataset.vi = rot.dataset.vi || rot.textContent; rot.textContent = GB.tr(rot.dataset.vi); }
  };

  GB.tr = function (text) {
    if (!dict || !text) return text;
    if (dict[text] !== undefined) return dict[text];
    for (const r of rules) if (r[0].test(text)) return text.replace(r[0], r[1]);
    return text;
  };

  /* Dịch mọi chữ và nhãn trợ năng bên trong một phần tử vừa vẽ xong. */
  GB.localize = function (root) {
    if (!dict || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const raw = n.nodeValue, t = raw.trim();
      if (!t) continue;
      const out = GB.tr(t);
      if (out !== t) n.nodeValue = raw.replace(t, out);
    }
    root.querySelectorAll('[aria-label],[title]').forEach(el => ['aria-label', 'title'].forEach(a => {
      const v = el.getAttribute(a); if (v) el.setAttribute(a, GB.tr(v));
    }));
  };

  GB.setLang(GB.Save.setting('lang'));
})();
