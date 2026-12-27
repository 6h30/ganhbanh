# Cắt mép và nén hình từ tools/art/out/ vào assets/art/ (webp).  Chạy sau render.js:  python tools/art/pack.py
import glob, os
from multiprocessing import Pool
from PIL import Image
SRC, OUT = 'tools/art/out/', 'assets/art/'
os.makedirs(OUT, exist_ok=True)
box = {}
def name(f): return os.path.basename(f)[:-4]
files = sorted(glob.glob(SRC + '*.png'))
for f in files:                      # ba vẻ mặt của một khách dùng chung một khung để không bị giật khi đổi
    n = name(f)
    if n.startswith('face.'):
        b = Image.open(f).crop((0, 0, 408, 430)).getbbox(); k = n[:6]; o = box.get(k, b)
        box[k] = (min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3]))
def dest(f): return OUT + name(f).replace('.', '_').replace('+', '_') + '.webp'
def pack(f):
    n = name(f); im = Image.open(f)
    if n.startswith('bg.'):
        im = im.convert('RGB').resize((1448, 1086) if n == 'bg.home' else (1200, 900), Image.LANCZOS); q = 86
    else:
        im = im.convert('RGBA'); im = im.crop(box[n[:6]] if n.startswith('face.') else im.getbbox()); q = 88
        lim = 170 if n.startswith('ui.') and not n.startswith('ui.boost') else 200 if n[:4] in ('meta', 'prep') else 400
        if max(im.size) > lim: im.thumbnail((lim, lim), Image.LANCZOS)
    im.save(dest(f), quality=q, method=4)
if __name__ == '__main__':
    keep = {dest(f) for f in files}
    for x in glob.glob(OUT + '*.webp'):          # hình không còn trong bộ vẽ
        if x.replace('\\', '/') not in keep: os.remove(x)
    todo = [f for f in files if not os.path.exists(dest(f)) or os.path.getmtime(f) > os.path.getmtime(dest(f))]   # chỉ nén hình vừa vẽ lại
    with Pool() as p: p.map(pack, todo)
    print(len(todo), '/', len(files), 'hình,', round(sum(os.path.getsize(x) for x in glob.glob(OUT + '*')) / 1024), 'KB')
