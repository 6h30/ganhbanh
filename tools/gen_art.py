# Tự vẽ hình tạm cho các quán chưa có hình từ họa sĩ/GPT.
# Chạy từ thư mục gốc của game:  python tools/gen_art.py
# Kết quả nằm trong assets/gen/. Muốn thay hình nào, chỉ cần ghi đè file cùng tên
# (PNG nền trong suốt, giữ nguyên tỉ lệ khung), rồi chạy tools/build_pwa.py.
# Chạy lại script này sẽ vẽ đè lên mọi file trong assets/gen/, kể cả hình bạn đã sửa:
# hình đã sửa xong nên ghi tên vào KEEP bên dưới để script bỏ qua.
import os, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT = 'assets/gen'
KEEP = set()          # ví dụ: {'xeo_cooked.png', 'bg_banhxeo.jpg'}
K = 3                 # vẽ lớn gấp 3 rồi thu nhỏ cho mịn
INK = (92, 52, 28)    # màu viền nâu

# ---------- Công cụ vẽ ----------

def canvas(w, h):
    return Image.new('RGBA', (w * K, h * K), (0, 0, 0, 0))

def mask_of(size, fn):
    m = Image.new('L', size, 0)
    fn(ImageDraw.Draw(m))
    return m

def solid(mask, color, light=.38, dark=.34):
    """Tô một khối màu có bóng sáng phía trên-trái và bóng tối phía dưới-phải."""
    w, h = mask.size
    box = mask.getbbox()
    if not box: return Image.new('RGBA', mask.size, (0, 0, 0, 0))
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    img = Image.new('RGBA', mask.size, tuple(color) + (255,))
    hl = Image.new('L', mask.size, 0)
    ImageDraw.Draw(hl).ellipse([x0 + bw * .12, y0 + bh * .08, x0 + bw * .62, y0 + bh * .5], fill=int(255 * light))
    hl = hl.filter(ImageFilter.GaussianBlur(bw * .12))
    img = Image.composite(Image.new('RGBA', mask.size, (255, 255, 255, 255)), img, hl)
    sh = ImageChops.subtract(mask, ImageChops.offset(mask, -int(bw * .07), -int(bh * .09)))
    sh = sh.filter(ImageFilter.GaussianBlur(bw * .05)).point(lambda v: int(v * dark))
    img = Image.composite(Image.new('RGBA', mask.size, (60, 30, 10, 255)), img, sh)
    img.putalpha(mask)
    return img

def outlined(img, width=3, color=INK):
    a = img.getchannel('A')
    fat = a.filter(ImageFilter.MaxFilter(2 * width * K + 1))
    out = Image.new('RGBA', img.size, tuple(color) + (0,))
    out.putalpha(fat)
    return Image.alpha_composite(out, img)

def blob(img, fn, color, **kw):
    """Vẽ một khối (hàm fn vẽ lên mặt nạ) chồng lên img."""
    return Image.alpha_composite(img, solid(mask_of(img.size, fn), color, **kw))

def flat(img, fn, color):
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    fn(ImageDraw.Draw(layer), tuple(color) + ((255,) if len(color) == 3 else ()))
    return Image.alpha_composite(img, layer)

def ground(img, cx, cy, rx, ry):
    """Bóng đổ mềm dưới vật."""
    sh = Image.new('L', img.size, 0)
    ImageDraw.Draw(sh).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=90)
    sh = sh.filter(ImageFilter.GaussianBlur(ry * .6))
    layer = Image.new('RGBA', img.size, (40, 20, 5, 0)); layer.putalpha(sh)
    return Image.alpha_composite(layer, img)

def tint(img, color, amount):
    """Pha màu toàn bộ hình về phía color (giữ độ trong suốt)."""
    rgb = Image.blend(img.convert('RGB'), Image.new('RGB', img.size, color), amount)
    rgb.putalpha(img.getchannel('A'))
    return rgb

def darken(img, f):
    rgb = img.convert('RGB').point(lambda v: int(v * f))
    rgb.putalpha(img.getchannel('A'))
    return rgb

def save(img, name, size=None):
    if name in KEEP: return
    w, h = img.size[0] // K, img.size[1] // K
    img = img.resize(size or (w, h), Image.LANCZOS)
    if name.endswith('.jpg'): img.convert('RGB').save(os.path.join(OUT, name), quality=88)
    else: img.save(os.path.join(OUT, name))

def s(v): return int(v * K)
def E(cx, cy, rx, ry): return [s(cx - rx), s(cy - ry), s(cx + rx), s(cy + ry)]
def ell(cx, cy, rx, ry): return lambda d, fill=255: d.ellipse(E(cx, cy, rx, ry), fill=fill)
def rrect(x0, y0, x1, y1, r): return lambda d, fill=255: d.rounded_rectangle([s(x0), s(y0), s(x1), s(y1)], s(r), fill=fill)
def poly(pts): return lambda d, fill=255: d.polygon([(s(x), s(y)) for x, y in pts], fill=fill)
def line(pts, w): return lambda d, fill=255: d.line([(s(x), s(y)) for x, y in pts], fill=fill, width=s(w), joint='curve')
def arc(cx, cy, rx, ry, a0, a1, w): return lambda d, fill=255: d.arc(E(cx, cy, rx, ry), a0, a1, fill=fill, width=s(w))

def specks(img, rnd, n, box, colors, r=(2, 4)):
    x0, y0, x1, y1 = box
    def fn(d, _):
        for _i in range(n):
            x, y, q = rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(*r)
            d.ellipse(E(x, y, q, q * .7), fill=tuple(rnd.choice(colors)) + (255,))
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0)); fn(ImageDraw.Draw(layer), None)
    layer.putalpha(ImageChops.multiply(layer.getchannel('A'), img.getchannel('A')))   # chỉ rắc trong hình
    return Image.alpha_composite(img, layer)

def shrimp(img, cx, cy, r):
    img = blob(img, arc(cx, cy, r, r, 150, 400, r * .55), (240, 120, 80))
    for a in (190, 250, 310, 370):
        x, y = cx + r * .75 * math.cos(math.radians(a)), cy + r * .75 * math.sin(math.radians(a))
        img = flat(img, lambda d, c, x=x, y=y: d.ellipse(E(x, y, r * .09, r * .2), fill=c), (255, 200, 170))
    return img

# ---------- Bánh (256x256) ----------

def cake_xeo(rnd):
    im = canvas(256, 256)
    def half(d, fill=255):
        d.pieslice(E(128, 150, 108, 96), 180, 360, fill=fill)
        d.ellipse(E(128, 150, 108, 16), fill=fill)
    im = blob(im, half, (243, 196, 72))
    im = flat(im, arc(128, 150, 104, 92, 185, 355, 7), (214, 150, 48))
    im = specks(im, rnd, 26, (40, 70, 216, 150), [(200, 132, 40), (226, 170, 60)], (3, 7))
    im = specks(im, rnd, 14, (50, 80, 206, 150), [(92, 160, 70), (120, 185, 90)], (2, 4))
    for x in (78, 104, 150, 176):                      # giá đỗ ló ra
        im = flat(im, line([(x, 158), (x + rnd.uniform(-8, 8), 176)], 4), (250, 246, 228))
    im = shrimp(im, 128, 160, 15)
    return ground(outlined(im), s(128), s(182), s(100), s(16))

def cake_khot(rnd):
    im = canvas(256, 256)
    im = blob(im, ell(128, 150, 92, 62), (226, 168, 62))
    im = blob(im, ell(128, 138, 78, 46), (250, 226, 150), dark=.15)
    im = specks(im, rnd, 16, (70, 110, 186, 165), [(96, 165, 72), (130, 190, 96)], (2, 4))
    im = shrimp(im, 128, 132, 26)
    return ground(outlined(im), s(128), s(206), s(84), s(14))

def cake_bao(rnd):
    im = canvas(256, 256)
    def body(d, fill=255):
        d.ellipse(E(128, 134, 100, 92), fill=fill)
        d.rounded_rectangle([s(34), s(150), s(222), s(222)], s(40), fill=fill)
    im = blob(im, body, (252, 247, 236), light=.5, dark=.22)
    for i in range(9):                                   # nếp gấp tỏa từ đỉnh
        a = math.radians(20 + i * 17.5)
        im = flat(im, line([(128 + 14 * math.cos(a), 88 + 8 * math.sin(a)),
                            (128 + 74 * math.cos(a), 92 + 60 * math.sin(a))], 3), (214, 200, 178))
    im = blob(im, ell(128, 84, 13, 10), (240, 232, 214), dark=.3)
    return ground(outlined(im), s(128), s(224), s(92), s(13))

def cake_gio(rnd):
    im = canvas(256, 256)
    tri = mask_of(im.size, poly([(128, 34), (236, 214), (20, 214)]))
    tri = tri.filter(ImageFilter.GaussianBlur(s(13))).point(lambda v: 255 if v > 118 else 0)
    im = Image.alpha_composite(im, solid(tri, (96, 150, 66)))
    for x in (70, 100, 128, 156, 186):                  # gân lá
        im = flat(im, line([(128, 52), (x, 208)], 3), (70, 118, 48))
    im = flat(im, line([(74, 150), (182, 150)], 5), (232, 214, 150))
    im = flat(im, line([(128, 46), (128, 150)], 5), (232, 214, 150))
    return ground(outlined(im), s(128), s(218), s(104), s(13))

def mooncake(color, deco, rnd):
    im = canvas(256, 256)
    def scallop(d, fill=255):
        d.ellipse(E(128, 132, 86, 86), fill=fill)
        for i in range(12):
            a = math.radians(i * 30)
            d.ellipse(E(128 + 86 * math.cos(a), 132 + 86 * math.sin(a), 24, 24), fill=fill)
    im = blob(im, scallop, color)
    im = flat(im, arc(128, 132, 74, 74, 0, 360, 4), deco)
    for i in range(8):                                   # hoa 8 cánh dập nổi
        a = math.radians(i * 45)
        x, y = 128 + 40 * math.cos(a), 132 + 40 * math.sin(a)
        im = flat(im, arc(x, y, 24, 24, 0, 360, 4), deco)
    im = flat(im, lambda d, c: d.ellipse(E(128, 132, 14, 14), fill=c), deco)
    return ground(outlined(im), s(128), s(226), s(92), s(13))

def cake_nuong(rnd): return mooncake((206, 132, 48), (150, 86, 26), rnd)
def cake_deo(rnd): return mooncake((247, 242, 228), (206, 192, 160), rnd)

def cake_chung(rnd):
    im = canvas(256, 256)
    im = blob(im, rrect(36, 44, 220, 220, 20), (104, 150, 70))
    for i in range(7):
        y = 60 + i * 24
        im = flat(im, line([(44, y), (212, y + rnd.uniform(-6, 6))], 2), (82, 126, 54))
    for v in (96, 160):                                  # lạt buộc
        im = flat(im, line([(v, 44), (v, 220)], 6), (236, 220, 160))
        im = flat(im, line([(36, v + 4), (220, v + 4)], 6), (236, 220, 160))
    return ground(outlined(im), s(128), s(224), s(96), s(13))

def cake_tet(rnd):
    im = canvas(256, 256)
    im = blob(im, rrect(14, 80, 242, 184, 50), (104, 150, 70))
    for i in range(5):
        y = 94 + i * 19
        im = flat(im, line([(30, y), (226, y + rnd.uniform(-4, 4))], 2), (82, 126, 54))
    for x in (56, 92, 128, 164, 200):
        im = flat(im, line([(x, 80), (x, 184)], 6), (236, 220, 160))
    im = flat(im, line([(22, 132), (234, 132)], 5), (236, 220, 160))
    return ground(outlined(im), s(128), s(196), s(108), s(13))

CAKES = {   # id: (hàm vẽ, màu pha khi còn sống, lượng pha)
    'xeo': (cake_xeo, (252, 240, 200), .55), 'khot': (cake_khot, (252, 240, 200), .5),
    'bao': (cake_bao, (232, 226, 214), .45), 'gio': (cake_gio, (150, 205, 96), .4),
    'nuong': (cake_nuong, (242, 216, 160), .6), 'deo': (cake_deo, (255, 252, 244), .3),
    'chung': (cake_chung, (150, 205, 96), .4), 'tet': (cake_tet, (150, 205, 96), .4),
}

# ---------- Bếp nấu (350x199, nằm dưới miếng bánh) ----------

def cooker_pan():
    im = canvas(350, 199)
    im = blob(im, rrect(262, 84, 346, 110, 12), (86, 60, 44))             # cán chảo
    im = blob(im, ell(150, 100, 136, 84), (58, 56, 60), light=.2)
    im = blob(im, ell(150, 96, 116, 68), (38, 36, 40), light=.25, dark=.1)
    im = flat(im, arc(150, 96, 96, 54, 200, 300, 5), (120, 110, 90, 150))  # ánh dầu
    return ground(outlined(im, 2), s(160), s(178), s(140), s(14))

def cooker_steamer():
    im = canvas(350, 199)
    im = blob(im, ell(175, 104, 160, 84), (206, 164, 100))
    im = blob(im, ell(175, 96, 138, 66), (236, 208, 150), dark=.15)
    for i in range(-5, 6):                                # nan tre
        im = flat(im, line([(175 + i * 24, 96 - 60), (175 + i * 24, 96 + 60)], 3), (206, 170, 110, 170))
    hole = mask_of(im.size, ell(175, 96, 138, 66))
    a = im.getchannel('A'); rim = mask_of(im.size, ell(175, 104, 160, 84))
    im.putalpha(ImageChops.multiply(a, ImageChops.lighter(hole, rim)))
    im = flat(im, arc(175, 104, 160, 84, 20, 160, 7), (170, 126, 70))
    return ground(outlined(im, 2), s(175), s(184), s(150), s(12))

def cooker_tray():
    im = canvas(350, 199)
    im = blob(im, rrect(14, 22, 336, 178, 22), (168, 170, 176))
    im = blob(im, rrect(34, 40, 316, 160, 12), (246, 236, 212), dark=.12)  # giấy nến
    return ground(outlined(im, 2), s(175), s(184), s(156), s(11))

def cooker_pot():
    im = canvas(350, 199)
    im = blob(im, rrect(4, 78, 60, 116, 14), (150, 152, 160))
    im = blob(im, rrect(290, 78, 346, 116, 14), (150, 152, 160))
    im = blob(im, ell(175, 100, 144, 88), (176, 180, 188))
    im = blob(im, ell(175, 94, 124, 70), (150, 186, 190), light=.5, dark=.1)   # nước sôi
    for x, y, r in ((120, 80, 9), (200, 116, 7), (232, 78, 6), (150, 124, 6)):
        im = flat(im, arc(x, y, r, r * .7, 0, 360, 2), (236, 248, 248, 220))
    return ground(outlined(im, 2), s(175), s(184), s(146), s(12))

COOKERS = {'banhxeo': cooker_pan, 'banhbao': cooker_steamer, 'trungthu': cooker_tray, 'banhtet': cooker_pot}

# ---------- Topping (250x270) ----------

def bowl(fill_fn):
    im = canvas(250, 270)
    im = blob(im, lambda d, fill=255: d.pieslice(E(125, 150, 108, 96), 0, 180, fill=fill), (238, 242, 250))
    im = flat(im, arc(125, 150, 96, 80, 25, 155, 6), (70, 110, 180))       # viền men lam
    im = blob(im, ell(125, 150, 108, 34), (250, 252, 255), dark=.1)
    im = fill_fn(im)
    return ground(outlined(im), s(125), s(248), s(86), s(12))

def top_tom(rnd):
    def f(im):
        for x, y in ((92, 138), (150, 134), (122, 116)): im = shrimp(im, x, y, 26)
        return im
    return bowl(f)

def top_rau(rnd):
    def f(im):
        for i in range(9):
            x, y = 125 + rnd.uniform(-62, 62), 136 + rnd.uniform(-22, 10)
            im = blob(im, ell(x, y, rnd.uniform(24, 34), rnd.uniform(16, 22)), rnd.choice([(96, 172, 74), (126, 196, 92), (74, 148, 62)]))
        return im
    return bowl(f)

def top_mohanh(rnd):
    def f(im):
        im = blob(im, ell(125, 150, 92, 26), (226, 212, 110), dark=.1)
        return specks(im, rnd, 40, (40, 130, 210, 172), [(70, 150, 60), (110, 180, 80)], (3, 6))
    return bowl(f)

def mound(color, n, rx, ry, rnd, spread=58):
    def f(im):
        pts = sorted(((125 + rnd.uniform(-spread, spread), 140 + rnd.uniform(-20, 8)) for _ in range(n)), key=lambda p: p[1])
        for x, y in pts: im = blob(im, ell(x, y, rx, ry), color)
        return im
    return f

def top_trungmuoi(rnd): return bowl(mound((244, 150, 40), 4, 28, 26, rnd, 50))
def top_hatsen(rnd): return bowl(mound((246, 232, 196), 11, 16, 13, rnd))
def top_duahanh(rnd): return bowl(mound((250, 238, 240), 8, 18, 22, rnd))
def top_kieu(rnd): return bowl(mound((250, 246, 222), 9, 13, 24, rnd))

def top_cha(rnd):
    def f(im):
        for x in (78, 110, 142, 174):
            im = blob(im, ell(x, 128, 34, 40), (250, 226, 216))
            im = flat(im, arc(x, 128, 34, 40, 0, 360, 3), (226, 190, 176))
        return im
    return bowl(f)

def top_tuongot(rnd):
    im = canvas(250, 270)
    im = blob(im, rrect(78, 96, 172, 250, 26), (214, 48, 40))
    im = blob(im, rrect(100, 48, 150, 110, 12), (214, 48, 40))
    im = blob(im, rrect(96, 22, 154, 56, 10), (64, 150, 72))
    im = blob(im, rrect(90, 140, 160, 210, 10), (252, 240, 214), dark=.1)
    im = blob(im, lambda d, fill=255: d.pieslice(E(125, 176, 26, 30), 200, 520, fill=fill), (214, 48, 40), dark=.1)
    return ground(outlined(im), s(125), s(252), s(60), s(10))

TOPS = {'tom': top_tom, 'rau': top_rau, 'mohanh': top_mohanh, 'trungmuoi': top_trungmuoi, 'tuongot': top_tuongot,
        'cha': top_cha, 'hatsen': top_hatsen, 'duahanh': top_duahanh, 'kieu': top_kieu}

# ---------- Đồ uống (213x376), bản đầy và bản rỗng ----------

def glass(liquid, ice, rnd):
    im = canvas(213, 376)
    body = poly([(36, 96), (177, 96), (160, 352), (53, 352)])
    im = blob(im, body, (232, 244, 248), light=.5, dark=.15)
    if liquid:
        im = blob(im, poly([(42, 138), (171, 138), (158, 344), (55, 344)]), liquid, light=.25)
        if ice:
            for x, y in ((80, 166), (128, 180), (98, 214)):
                sq = canvas(213, 376)
                sq = blob(sq, rrect(x - 22, y - 22, x + 22, y + 22, 7), (255, 255, 255)).rotate(rnd.uniform(-25, 25), center=(s(x), s(y)))
                sq.putalpha(sq.getchannel('A').point(lambda v: int(v * .6)))
                im = Image.alpha_composite(im, sq)
    im = flat(im, line([(52, 110), (64, 330)], 6), (255, 255, 255, 170))
    return ground(outlined(im), s(106), s(354), s(64), s(11))

def teacup(liquid, lotus):
    im = canvas(213, 376)
    im = blob(im, ell(106, 318, 96, 26), (240, 244, 250))                   # đĩa lót
    im = flat(im, arc(106, 318, 82, 20, 0, 360, 4), (70, 110, 180))
    im = blob(im, arc(174, 240, 30, 34, 270, 450, 12), (240, 244, 250))     # quai
    im = blob(im, lambda d, fill=255: d.pieslice(E(100, 210, 80, 108), 0, 180, fill=fill), (240, 244, 250))
    im = blob(im, ell(100, 210, 80, 24), (252, 253, 255), dark=.1)
    if liquid: im = blob(im, ell(100, 212, 68, 18), liquid, light=.3, dark=.1)
    im = flat(im, arc(100, 240, 66, 60, 30, 150, 5), (70, 110, 180))
    if lotus:
        for dx in (-14, 0, 14):
            im = blob(im, ell(40 + dx, 316 - abs(dx) * .3, 9, 16), (244, 160, 190))
    if liquid:                                                               # khói nóng
        for x in (80, 118):
            im = flat(im, line([(x, 176), (x - 10, 150), (x + 8, 124), (x - 4, 98)], 5), (255, 255, 255, 150))
    return ground(outlined(im), s(106), s(344), s(88), s(10))

DRINKS = {
    'trada':  lambda rnd, full: glass((206, 150, 60) if full else None, True, rnd),
    'suadau': lambda rnd, full: glass((250, 242, 222) if full else None, False, rnd),
    'trasen': lambda rnd, full: teacup((214, 196, 96) if full else None, True),
    'traman': lambda rnd, full: teacup((150, 92, 44) if full else None, False),
}

# ---------- Thùng rác (200x230) ----------

def trash_bin():
    im = canvas(200, 230)
    im = blob(im, poly([(40, 74), (160, 74), (148, 214), (52, 214)]), (62, 150, 110))
    for x in (76, 100, 124):
        im = flat(im, line([(x, 98), (x + (x - 100) * .12, 194)], 7), (40, 110, 80))
    im = blob(im, rrect(26, 50, 174, 78, 12), (78, 172, 128))
    im = blob(im, rrect(80, 30, 120, 54, 8), (78, 172, 128))
    return ground(outlined(im), s(100), s(214), s(60), s(10))

# ---------- Nền quán (1024x768): tường phía trên, mặt quầy từ 51.5% trở xuống ----------

def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def background(wall, counter, rnd):
    W, H, top = 1024, 768, int(768 * .515)
    im = Image.new('RGB', (W, H), wall)
    d = ImageDraw.Draw(im)
    dark_wall = sum(wall) < 300
    for y in range(top):                                  # tường sáng dần xuống dưới
        d.line([(0, y), (W, y)], fill=mix(mix(wall, (0, 0, 0), .12), mix(wall, (255, 255, 255), .2), y / top))
    floor = mix(wall, (120, 70, 40), .55)
    d.rectangle([0, top - 96, W, top], fill=floor)        # sàn gỗ
    for x in range(0, W, 64): d.line([(x, top - 96), (x - 40, top)], fill=mix(floor, (0, 0, 0), .15), width=2)
    d.rectangle([0, top - 104, W, top - 96], fill=mix(floor, (0, 0, 0), .3))
    frame = (58, 120, 96)
    for x0 in (70, 754):                                  # hai cửa sổ
        d.rounded_rectangle([x0, 70, x0 + 200, 250], 10, fill=frame)
        sky = (20, 26, 60) if dark_wall else (190, 226, 244)
        pane = Image.new('RGB', (172, 152), sky); pd = ImageDraw.Draw(pane)
        if dark_wall: pd.ellipse([106, 16, 150, 60], fill=(250, 240, 190))     # trăng rằm
        else: pd.ellipse([16, 70, 156, 220], fill=(120, 180, 110))             # tán cây
        im.paste(pane, (x0 + 14, 84))
        d.rectangle([x0 + 14, 84, x0 + 186, 236], outline=frame, width=4)
        d.line([(x0 + 100, 84), (x0 + 100, 236)], fill=frame, width=8)
        d.line([(x0 + 14, 160), (x0 + 186, 160)], fill=frame, width=8)
    d.line([(300, 46), (724, 46)], fill=(90, 60, 40), width=3)   # dây đèn lồng
    for x in (340, 426, 512, 598, 684):
        d.line([(x, 46), (x, 66)], fill=(90, 60, 40), width=3)
        d.ellipse([x - 26, 64, x + 26, 124], fill=(214, 60, 44))
        d.rectangle([x - 12, 60, x + 12, 68], fill=(230, 180, 70)); d.rectangle([x - 12, 120, x + 12, 128], fill=(230, 180, 70))
        d.line([(x, 128), (x, 150)], fill=(230, 180, 70), width=3)
    d.rounded_rectangle([392, 170, 632, 258], 12, fill=(150, 44, 34), outline=(230, 180, 70), width=5)   # biển hiệu trống
    for y in range(top, H):                               # mặt quầy
        d.line([(0, y), (W, y)], fill=mix(mix(counter, (255, 255, 255), .1), mix(counter, (0, 0, 0), .16), (y - top) / (H - top)))
    d.rectangle([0, top, W, top + 7], fill=mix(counter, (255, 255, 255), .45))
    d.rectangle([0, top + 7, W, top + 10], fill=mix(counter, (0, 0, 0), .25))
    noise = Image.effect_noise((W, H), 14).convert('RGB')
    im = Image.blend(im, ImageChops.multiply(im, noise), .16)
    return im.filter(ImageFilter.GaussianBlur(.6))

SHOPS = {'banhxeo': ('#ffd9a0', '#e07a3f'), 'banhbao': ('#e8f1ff', '#5b8def'),
         'trungthu': ('#2a2f5b', '#b5482f'), 'banhtet': ('#ffe0e0', '#2f8f4e')}

# ---------- Chạy ----------

def main():
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for cid, (fn, raw_color, amt) in CAKES.items():
        cooked = fn(random.Random(cid))
        save(cooked, cid + '_cooked.png')
        save(tint(cooked, raw_color, amt), cid + '_raw.png')
        save(darken(tint(cooked, (40, 30, 26), .45), .55), cid + '_burnt.png')
        n += 3
    for rid, fn in COOKERS.items(): save(fn(), 'cooker_' + rid + '.png'); n += 1
    for tid, fn in TOPS.items(): save(fn(random.Random(tid)), 'top_' + tid + '.png'); n += 1
    for did, fn in DRINKS.items():
        save(fn(random.Random(did), True), 'drink_' + did + '.png')
        save(fn(random.Random(did), False), 'drink_' + did + '_empty.png'); n += 2
    save(trash_bin(), 'trash.png'); n += 1
    for rid, (wall, counter) in SHOPS.items():
        if 'bg_' + rid + '.jpg' not in KEEP:
            background(hexrgb(wall), hexrgb(counter), random.Random(rid)).save(os.path.join(OUT, 'bg_' + rid + '.jpg'), quality=88)
        n += 1
    print(n, 'hình ->', OUT)

if __name__ == '__main__':
    main()
