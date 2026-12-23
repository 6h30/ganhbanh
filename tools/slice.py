"""Cắt các bảng hình trong art/ thành hình rời nền trong suốt, lưu vào assets/.
Chạy:  python tools/slice.py   (từ thư mục Ganhbanh)"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
OUT = os.path.join(ROOT, 'assets')
MARK = (255, 0, 255)

# Mỗi bảng: file nguồn, thư mục đích, kích thước tối đa, tên từng hình theo hàng (None = bỏ qua)
SHEETS = [
    ('12c67e71-d438-4b40-9cdc-f9c69db237d3.png', 'customers', 480, [
        ['face_0_happy', 'face_0_neutral', 'face_0_angry'],
        ['face_1_happy', 'face_1_neutral', 'face_1_angry'],
        ['face_2_happy', 'face_2_neutral', 'face_2_angry'],
        ['face_3_happy', 'face_3_neutral', 'face_3_angry'],
    ]),
    ('7333e8c3-bc27-467e-8c70-aac7757a5e34.png', 'banhran', 320, [
        ['ran_raw', 'ran_frying', 'ran_cooked', 'ran_burnt'],
        ['tieu_raw', 'tieu_frying', 'tieu_cooked', 'tieu_burnt'],
        ['dish_ran_mat', 'dish_ran_duong', 'dish_tieu_thotnot', 'dish_tieu_me'],
    ]),
    ('ea4896b9-434c-4d1b-8ec5-30beea3ec445.png', 'banhran', 420, [
        ['fry_tray', 'wood_tray', 'dough_ran', 'dough_tieu'],
        ['jar_dauxanh', 'top_me', 'top_mat', 'top_thotnot'],
        ['plate', 'phin_empty', 'phin_full'],
    ]),
    ('6d01ec23-5735-4545-96ca-6d925bd69503.png', 'ui', 320, [
        ['card_green', 'card_yellow', 'card_red'],
        ['thumb', 'customers', None],
        ['combo_meter', 'clock', 'flame_x', 'flame', 'pause'],
        ['boost_love', 'boost_candy', 'boost_bell'],
        ['coin', 'gem', 'heart', 'star', 'timer'],
    ]),
]


def cut_background(img, thresh=42):
    """Xóa nền trắng nối với mép ảnh, giữ lại màu trắng nằm bên trong vật thể."""
    rgb = img.convert('RGB')
    w, h = rgb.size
    px = rgb.load()
    seeds = [(x, y) for x in range(0, w, 16) for y in (0, h - 1)] + \
            [(x, y) for y in range(0, h, 16) for x in (0, w - 1)]
    for s in seeds:
        p = px[s]
        if p != MARK and min(p) > 225:
            ImageDraw.floodfill(rgb, s, MARK, thresh=thresh)
    out = img.convert('RGBA')
    src, dst = rgb.load(), out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y] == MARK:
                dst[x, y] = (255, 255, 255, 0)
    return out


def runs(flags, min_gap, min_len):
    """Tìm các đoạn liên tục có nội dung, gộp các khe hở nhỏ hơn min_gap."""
    segs, start, gap = [], None, 0
    for i, f in enumerate(flags):
        if f:
            if start is None:
                start = i
            gap = 0
            end = i
        elif start is not None:
            gap += 1
            if gap >= min_gap:
                segs.append((start, end + 1)); start = None
    if start is not None:
        segs.append((start, end + 1))
    return [s for s in segs if s[1] - s[0] >= min_len]


def split(img):
    """Chia bảng thành các hàng rồi các cột dựa trên khoảng trống trong suốt."""
    a = img.getchannel('A')
    w, h = img.size
    ap = a.load()
    rows = runs([any(ap[x, y] > 20 for x in range(0, w, 2)) for y in range(h)], 10, 50)
    grid = []
    for (y0, y1) in rows:
        cols = runs([any(ap[x, y] > 20 for y in range(y0, y1, 2)) for x in range(w)], 14, 50)
        grid.append([img.crop((x0, y0, x1, y1)) for (x0, x1) in cols])
    return grid


def save(sprite, folder, name, max_size):
    sprite = sprite.crop(sprite.getbbox())
    if max(sprite.size) > max_size:
        k = max_size / max(sprite.size)
        sprite = sprite.resize((round(sprite.width * k), round(sprite.height * k)), Image.LANCZOS)
    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    path = os.path.join(OUT, folder, name + '.png')
    sprite.save(path, optimize=True)
    return sprite


def main():
    made = []
    for fname, folder, max_size, names in SHEETS:
        grid = split(cut_background(Image.open(os.path.join(ART, fname))))
        print(fname[:8], 'rows:', [len(r) for r in grid], 'expected:', [len(r) for r in names])
        for r, row in enumerate(names):
            for c, name in enumerate(row):
                if name and r < len(grid) and c < len(grid[r]):
                    made.append((folder + '/' + name, save(grid[r][c], folder, name, max_size)))

    # Nền quán: giữ nguyên, lưu JPG cho nhẹ
    bg = Image.open(os.path.join(ART, 'dccbe779-8e37-4ac9-9846-e5671c6f9d0e.png')).convert('RGB')
    os.makedirs(os.path.join(OUT, 'banhran'), exist_ok=True)
    bg.save(os.path.join(OUT, 'banhran', 'bg.jpg'), quality=88)

    # Bảng tổng hợp để kiểm tra bằng mắt
    cell, per_row = 150, 9
    sheet = Image.new('RGB', (cell * per_row, cell * ((len(made) + per_row - 1) // per_row)), (60, 110, 100))
    d = ImageDraw.Draw(sheet)
    for i, (name, sp) in enumerate(made):
        t = sp.copy(); t.thumbnail((cell - 10, cell - 26))
        x, y = (i % per_row) * cell, (i // per_row) * cell
        sheet.paste(t, (x + (cell - t.width) // 2, y + 4), t)
        d.text((x + 4, y + cell - 16), name.split('/')[1], fill=(255, 255, 255))
    sheet.save(os.path.join(ROOT, 'tools', 'contact.png'))
    print('saved', len(made), 'sprites')


if __name__ == '__main__':
    main()
