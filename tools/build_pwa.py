# Đóng gói game thành web app cài được trên điện thoại (PWA).
# Chạy lại mỗi khi thêm hoặc đổi hình/code:  python tools/build_pwa.py   (từ thư mục Ganhbanh)
# Tạo: assets/icons/*.png, manifest.webmanifest, sw.js (danh sách file để chơi không cần mạng).
import os, json, hashlib
from PIL import Image, ImageDraw

BG = (242, 184, 75)            # vàng nghệ, cùng tông tường quán
CODE_ART = "GB.ART = 'code'" in open('js/assets.js', encoding='utf8').read()
SPRITE = 'assets/art/base_ran_cooked.webp' if CODE_ART else 'assets/banhran/ran_cooked.png'
# Bộ hình không dùng thì không tải về máy người chơi
SKIP = ('assets/banhran', 'assets/customers', 'assets/gen', 'assets/ui') if CODE_ART else ('assets/art',)

def icon(size, scale):
    """Nền vàng + hình bánh ở giữa. scale: phần cạnh mà bánh chiếm."""
    im = Image.new('RGB', (size, size), BG)
    w = int(size * scale)
    if os.path.exists(SPRITE):
        sp = Image.open(SPRITE).convert('RGBA')
        sp.thumbnail((w, w), Image.LANCZOS)
        im.paste(sp, ((size - sp.width) // 2, (size - sp.height) // 2), sp)
    else:                      # chưa có hình thì vẽ tạm một cái bánh tròn
        d = ImageDraw.Draw(im)
        a = (size - w) // 2
        d.ellipse([a, a, a + w, a + w], fill=(214, 137, 44))
        d.ellipse([a + w * .3, a + w * .3, a + w * .7, a + w * .7], fill=BG)
    return im

os.makedirs('assets/icons', exist_ok=True)
icon(192, .78).save('assets/icons/icon-192.png')
icon(512, .78).save('assets/icons/icon-512.png')
icon(512, .56).save('assets/icons/icon-maskable-512.png')   # chừa lề cho Android cắt bo tròn
icon(180, .78).save('assets/icons/apple-touch-icon.png')

manifest = {
    'name': 'Gánh Bánh',
    'short_name': 'Gánh Bánh',
    'description': 'Game nấu ăn quản lý thời gian về các món bánh Việt.',
    'lang': 'vi',
    'start_url': './index.html',
    'scope': './',
    'display': 'fullscreen',
    'display_override': ['fullscreen', 'standalone'],
    'orientation': 'landscape',
    'background_color': '#2b1a0e',
    'theme_color': '#2f7d57',
    'icons': [
        {'src': 'assets/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': 'assets/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
        {'src': 'assets/icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}
with open('manifest.webmanifest', 'w', encoding='utf8', newline='\n') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

# Danh sách file game cần để chạy không mạng, kèm mã phiên bản tính từ nội dung.
files = ['index.html', 'manifest.webmanifest']
for top in ('css', 'js', 'assets'):
    for root, _, names in os.walk(top):
        if root.replace('\\', '/').startswith(SKIP):
            continue
        for n in sorted(names):
            if n.lower().endswith(('.css', '.js', '.png', '.jpg', '.jpeg', '.webp', '.mp3', '.ogg')):
                files.append(os.path.join(root, n).replace('\\', '/'))
files = sorted(set(files))
h = hashlib.md5()
for p in files:
    h.update(p.encode()); h.update(open(p, 'rb').read())
version = h.hexdigest()[:10]

sw = '''/* Tự sinh bởi tools/build_pwa.py. Đừng sửa tay; chạy lại script khi đổi file. */
const CACHE = 'ganhbanh-%s';
const FILES = %s;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ganhbanh-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Lấy từ bộ nhớ đệm trước, không có mới ra mạng. Bỏ qua tham số ?demo=... khi tìm.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
''' % (version, json.dumps(files, indent=1))
open('sw.js', 'w', encoding='utf8', newline='\n').write(sw)
size = sum(os.path.getsize(p) for p in files)
print('version', version, '|', len(files), 'files |', round(size / 1e6, 1), 'MB')
