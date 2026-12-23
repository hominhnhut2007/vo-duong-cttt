# Dựng bộ đồ dạng 2 của DKDZ (áo trắng viền tím, kiếm nhuốm tím, kính phát sáng) từ chính các mảnh dạng 1, rồi ghép lại atlas trong rig.js.
# Quần short, chân, dép tím dùng chung mảnh dạng 1, không sửa. Chạy lại: python src/ao_trang.py
import re, base64, io, os, math
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); RIG = os.path.join(H, '..', 'rig.js'); s = open(RIG, encoding='utf8').read()
m = re.search(r"IMG\.src = 'data:image/png;base64,([^']+)'", s); im = Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA')
SH = {k: [int(v) for v in re.split(r',\s*', b)] for k, b in re.findall(r"(\w+): \[([^\]]+)\]", re.search(r"const SHEET = \{(.*?)\};", s)[1])}
SH = {k: v for k, v in SH.items() if not k.endswith('3') and k not in ('torso2', 'sleeveF2', 'sleeveB2', 'thL2', 'thR2')}
A = np.asarray(im).astype(int)
def part(n): x, y, w, h, px, py = SH[n]; return A[y:y + h, x:x + w].copy(), px, py
hx = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)] + [255]
INK = hx('#1c0f14'); W = [hx(c) for c in ('#ffffff', '#ece9f6', '#cfc9e4', '#a59dc6', '#776e9e')]; V = [hx(c) for c in ('#b78cff', '#7d45d8', '#4c238f')]; GOLD = hx('#e8c878')
lum = lambda a: a[..., :3].sum(-1) / 3
def edge(a):
    o = a[..., 3] > 0; e = o.copy(); e[1:-1, 1:-1] = o[1:-1, 1:-1] & ~(o[:-2, 1:-1] & o[2:, 1:-1] & o[1:-1, :-2] & o[1:-1, 2:]); return e
def line(a, p, q, c, w=1):
    n = int(max(abs(q[0] - p[0]), abs(q[1] - p[1])) * 2) + 1
    for i in range(n + 1):
        x, y = p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n
        for d in range(w):
            X, Y = int(round(x)) + d, int(round(y))
            if 0 <= Y < a.shape[0] and 0 <= X < a.shape[1] and a[Y, X, 3]: a[Y, X] = c
out = {}
# --- thân áo: cổ đứng, vạt chéo viền tím, nút thắt vàng, lai áo tím ---
t, px, py = part('torso'); o = t[..., 3] > 0; h, w = o.shape
for y in range(h):
    xs = np.where(o[y])[0]
    if not len(xs): continue
    a0, a1 = xs[0], xs[-1]
    for x in xs:
        u = (x - a0) / max(1, a1 - a0); q = 2.7 - u * 2.9 + (.5 if y > 30 else 0) + math.sin(y * .55) * .22 + (.2 if (x + y) % 2 and y % 3 == 0 else 0)   # bên lưng tối, bên ngực sáng, chuyển bằng chấm so le
        if u > .93: q += 1.2
        t[y, x] = W[int(min(4, max(0, q)))]
for p, q_, c in (((3, 16), (11, 21), 3), ((2, 22), (12, 29), 3), ((3, 23), (12, 30), 2), ((5, 30), (13, 34), 3), ((28, 20), (20, 27), 2), ((29, 27), (21, 32), 3), ((28, 28), (21, 33), 1), ((26, 13), (21, 18), 2)): line(t, p, q_, W[c])   # nếp vải
line(t, (19, 7), (24, 14), V[1]); line(t, (24, 14), (22, 33), V[1]); line(t, (20, 7), (25, 14), V[0]); line(t, (25, 14), (23, 33), V[0])   # vạt chéo
for x, y in ((25, 15), (24, 22), (23, 29)): t[y, x - 2:x + 2] = GOLD; t[y + 1, x - 2:x + 2] = hx('#9a7434')
for x, y in ((12, 13), (11, 14), (10, 15), (10, 16), (11, 17), (12, 18), (13, 12), (14, 14), (13, 15), (14, 16), (13, 17)): t[y, x] = V[1] if x < 13 else V[0]   # huy hiệu trăng khuyết và tia sét
ys = [np.where(o[:, x])[0] for x in range(w)]
for x in range(w):
    if len(ys[x]): b = ys[x][-1]; t[b, x] = INK; t[b - 1, x] = V[2]; t[b - 2, x] = V[1]; t[b - 3, x] = V[0] if (x // 3) % 2 else V[1]
e = edge(t); e[:10] &= False; t[e] = INK; out['torso3'] = (t, px, py)
# --- cổ áo đứng, vẽ đè lên cổ ---
c = np.zeros((8, 17, 4), int)
for y in range(8):
    for x in range(17):
        top = 1 + abs(x - 9) * .12 if x < 13 else 2; 
        if y >= top and 0 < x < 16: c[y, x] = W[1] if x > 7 else W[2]
    c[y, 0] = c[y, 16] = [0, 0, 0, 0]
for x in range(1, 16): yy = int(np.argmax(c[:, x, 3] > 0)); c[yy, x] = V[1]; c[yy + 1, x] = V[0] if x % 3 else W[0]; c[7, x] = W[3]
c[2:8, 11] = V[1]; c[2:7, 1] = INK; c[3:7, 15] = INK; out['collar3'] = (c, 7, 34)
# --- tay áo: giữ độ sáng tối của mảnh gốc nhưng thay sọc bằng vải trắng ---
def cloth(n, folds, dark=0):
    a, px, py = part(n); o = a[..., 3] > 0; h, w = o.shape
    for y in range(h):
        xs = np.where(o[y])[0]
        for x in xs: u = (x - xs[0]) / max(1, xs[-1] - xs[0]); a[y, x] = W[int(min(4, max(0, 2 - u * 2.1 + dark)))]
    for p, q, c in folds: line(a, p, q, W[c])
    a[edge(a)] = INK; out[n + '3'] = (a, px, py)
cloth('sleeveF', [((3, 9), (11, 7), 2), ((4, 13), (13, 11), 3), ((6, 17), (12, 14), 2)]); cloth('sleeveB', [((6, 5), (10, 13), 2), ((10, 3), (14, 13), 3), ((4, 8), (7, 14), 3)], .5)
for n, d in (('upF', 0), ('upB', .6)):
    a, px, py = part(n); o = a[..., 3] > 0
    for y, x in zip(*np.where(o)): a[y, x] = W[int(min(4, .6 + d + (.8 if x - y * .3 < 3 else 0)))]
    a[edge(a)] = INK; out[n + '3'] = (a, px, py)
# --- cẳng tay: tay áo dài tới cổ tay, bo tay tím, bàn tay giữ nguyên ---
for n, ax, ln in (('foreF', (13.5, 8.5), .70), ('foreFx', (13.5, 8.5), .70), ('foreB', (12, 5.5), .52), ('foreBx', (12, 5.5), .52)):
    a, px, py = part(n); L = math.hypot(*ax); ux, uy = ax[0] / L, ax[1] / L; l = lum(a); o = a[..., 3] > 0
    for y, x in zip(*np.where(o)):
        d = ((x - px) * ux + (y - py) * uy) / L
        if d >= ln: continue
        if l[y, x] < 70: a[y, x] = INK; continue
        q = 0 if l[y, x] > 160 else 1 if l[y, x] > 140 else 2 if l[y, x] > 115 else 3; q += 1 if 'B' in n else 0
        a[y, x] = W[min(4, q)] if d < ln - .2 else V[0] if q < 2 else V[1]
    out[n + '3'] = (a, px, py)
# --- kiếm nhuốm chú lực tím ---
def blade(n, bands=0):
    a, px, py = part(n); l = lum(a)
    for y, x in zip(*np.where(a[..., 3] > 0)):
        r, g, b = a[y, x, :3]
        if bands:
            if r > g + 45: a[y, x] = V[0] if r > 200 else V[1]
        elif y < 44 and (x > 14): k = l[y, x] / 255; a[y, x] = hx('#ffffff') if k > .86 else hx('#e2ccff') if k > .68 else hx('#a873ff') if k > .5 else hx('#6a36cf') if k > .33 else hx('#3b1c80')
    out[n + '3'] = (a, px, py)
blade('sword'); blade('saya', 1)
# --- kính phát sáng ---
a, px, py = part('head'); l = lum(a)
for x0, y0, x1, y1 in ((15, 23, 21, 26), (25, 23, 30, 26)):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if y < h and a[y, x, 3] and l[y, x] > 60: a[y, x] = hx('#ffffff') if y == y0 + 1 and x < x1 - 1 else hx('#e6d4ff') if y <= y0 + 2 else hx('#c9a8ff')
out['head3'] = (a, px, py)
# --- ghép atlas: hàng mới nằm dưới y = 250 ---
base = im.crop((0, 0, 190, 250)); X = 0; Y = 251; row = 0; place = {}
for n, (a, px, py) in sorted(out.items(), key=lambda z: -z[1][0].shape[0]):
    h, w = a.shape[:2]
    if X + w > 190: X = 0; Y += row + 1; row = 0
    place[n] = (X, Y, w, h, px, py); X += w + 1; row = max(row, h)
big = Image.new('RGBA', (190, Y + row + 1)); big.paste(base, (0, 0))
for n, (a, px, py) in out.items(): big.paste(Image.fromarray(a.astype('uint8'), 'RGBA'), place[n][:2])
SH.update({n: list(v) for n, v in place.items()}); buf = io.BytesIO(); big.save(buf, 'PNG', optimize=True)
s = s.replace(m[1], base64.b64encode(buf.getvalue()).decode()); s = re.sub(r"const SHEET = \{.*?\};", lambda _: 'const SHEET = { ' + ', '.join(f"{k}: [{', '.join(map(str, v))}]" for k, v in SH.items()) + ' };', s, count=1)
open(RIG, 'w', encoding='utf8').write(s); big.save('/tmp/dk/atlas3.png'); print(big.size, place)
