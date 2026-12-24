# Sinh tờ mảnh KhoaX dạng 2 (Hắc Vương) từ tờ mảnh dạng 1 trong rig.js rồi ghi vào hac-vuong.js, giữa hai dấu <parts>.
# Chạy: python3 -X utf8 build_hac_vuong.py [ảnh soi thử.png]
import re, base64, io, json, sys, os
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); RIG = open(D + '/../rig.js', encoding='utf8').read()
IM = Image.open(io.BytesIO(base64.b64decode(re.search(r"IMG1.src='data:image/png;base64,([^']+)'", RIG).group(1)))).convert('RGBA')
S1 = json.loads(re.search(r'const SHEET=(\{.*?\});', RIG).group(1))
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#0b0e14')
OBS = [hx(c) for c in ('#121923', '#1e2834', '#2f3e4c', '#465a6a', '#6f8896', '#b0c8ce')]   # hắc diện thạch
COAT = [hx(c) for c in ('#0f1719', '#172528', '#21363a', '#2f4b4e', '#466a69')]             # vải áo đen ánh ngọc
EM = [hx(c) for c in ('#0a3d28', '#0f7a4a', '#1fc476', '#4dff9a', '#d9ffe9')]               # ngọc lục sáng
SKIN = {0: hx('#5a4048'), 1: hx('#8b6660'), 2: hx('#b98d7c'), 3: hx('#d9b09a'), 4: hx('#ecccb6')}
lum = lambda c: (c[0] * 3 + c[1] * 6 + c[2]) / 10
def ramp(R, v, a, b): return R[max(0, min(len(R) - 1, int((v - a) / (b - a) * len(R))))]
def kind(c):
    if c[3] < 128: return None
    r, gg, b, _ = c; l = lum(c)
    if r > 120 and r > b + 35: return 'skin'
    if r > 60 and r > b + 25: return 'skinD'
    if l > 120: return 'white'
    if l < 27: return 'ink'
    return 'cloth'
def part(n, pad=(0, 0, 0, 0)):   # pad: trái, trên, phải, dưới
    x, y, w, h, px, py = S1[n]; o = Image.new('RGBA', (w + pad[0] + pad[2], h + pad[1] + pad[3])); o.paste(IM.crop((x, y, x + w, y + h)), pad[:2]); return o, px + pad[0], py + pad[1]
def recolor(im, cloth, skin=None, white=None, a=24, b=64):
    P = im.load()
    for y in range(im.height):
        for x in range(im.width):
            c = P[x, y]; k = kind(c)
            if not k: P[x, y] = (0, 0, 0, 0); continue
            l = lum(c)
            if k == 'ink': P[x, y] = INK
            elif k == 'cloth': P[x, y] = ramp(cloth, l, a, b)
            elif k in ('skin', 'skinD'): P[x, y] = ramp(skin or OBS, l, 60, 195)
            else: P[x, y] = ramp(white or EM[2:], l, 120, 250)
    return im
class Pen:
    def __init__(s, im, ox=0, oy=0): s.im, s.d, s.ox, s.oy = im, ImageDraw.Draw(im), ox, oy
    def pts(s, p): return [(x + s.ox, y + s.oy) for x, y in p]
    def poly(s, p, c, o=INK): s.d.polygon(s.pts(p), fill=c, outline=o or c)
    def line(s, p, c): s.d.line(s.pts(p), fill=c)
    def dot(s, x, y, c): s.d.point((x + s.ox, y + s.oy), fill=c)
OUT = {}
def put(n, im, px, py): OUT[n] = (im, px, py)

# ---------- đầu: mặt KhoaX da tái, mắt sáng, tóc hất ngược ngọn ngọc, sừng đá đen ----------
MASK = Image.open(D + '/mat_na.png').convert('RGBA')   # mặt nạ nanh và giáp tai, cắt từ ảnh mẫu Khương gửi
def head(n, src):
    im, px, py = part(src, (13, 17, 4, 6)); base = im.copy(); B = base.load(); P = im.load(); W, H = im.size
    hair = [[0] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            c = B[x, y]; k = kind(c)
            if not k: P[x, y] = (0, 0, 0, 0); continue
            yy, xx = y - 17, x - 13; l = lum(c)
            is_eye = 23 <= yy <= 30 and 14 <= xx <= 38
            if k in ('skin', 'skinD'):
                P[x, y] = SKIN[max(0, min(4, int((l - 55) / 28)))]
            elif c[1] > 200 and c[0] < 130: P[x, y] = EM[3]
            elif k == 'white': P[x, y] = EM[4] if is_eye else c
            elif is_eye or yy > 28: P[x, y] = INK if l < 60 else SKIN[0]
            else: hair[y][x] = 1; P[x, y] = ramp([hx('#0d1216'), hx('#161f24'), hx('#223036'), hx('#33464b'), hx('#4a6466')], l, 22, 72)
    # tóc phía sau: chùm nhọn hất lên và ra sau, ngọn chuyển ngọc lục
    back = Image.new('RGBA', im.size); q = Pen(back, 13, 17)
    for root, tip, w in (((9, 19), (-7, 17), 8), ((9, 13), (-11, 6), 10), ((12, 8), (-7, -5), 11), ((18, 5), (3, -11), 11), ((25, 4), (14, -12), 10), ((31, 5), (24, -8), 9)):
        dx, dy = tip[0] - root[0], tip[1] - root[1]; L = (dx * dx + dy * dy) ** .5; nx, ny = -dy / L, dx / L
        a = (root[0] + nx * w / 2, root[1] + ny * w / 2); b = (root[0] - nx * w / 2, root[1] - ny * w / 2)
        q.poly([a, tip, b], hx('#161f24'))
        m = (root[0] + dx * .66, root[1] + dy * .66); q.line([(root[0] + nx, root[1] + ny), (m[0] + nx, m[1] + ny)], hx('#33464b')); q.poly([(m[0] + nx * w * .13, m[1] + ny * w * .13), tip, (m[0] - nx * w * .13, m[1] - ny * w * .13)], EM[1], None)
        m = (root[0] + dx * .85, root[1] + dy * .85); q.line([m, tip], EM[2]); q.dot(*tip, EM[3])
    # sừng: mọc từ thái dương, cong ra sau rồi vút lên; một chiếc khuất sau tóc
    def horn(pts, wid, lit):
        n = len(pts); up, dn = [], []
        for i, (x, y) in enumerate(pts):
            j, k = max(0, i - 1), min(n - 1, i + 1); dx, dy = pts[k][0] - pts[j][0], pts[k][1] - pts[j][1]; L = (dx * dx + dy * dy) ** .5; w = wid * (1 - i / (n - 1)) / 2 + .3; up.append((x - dy / L * w, y + dx / L * w)); dn.append((x + dy / L * w, y - dx / L * w))
        return up + dn[::-1], up, dn
    farp, fu, fd = horn([(33, 9), (38, 4), (41, -2), (40, -9)], 6, 0); q.poly(farp, OBS[2]); q.line(fu[:3], OBS[4])
    back.alpha_composite(im); im = back; q = Pen(im, 13, 17)
    np, nu, nd = horn([(13, 13), (4, 10), (-3, 4), (-6, -5), (-3, -14)], 9, 1); q.poly(np, OBS[2]); q.line(nd[:4], OBS[4]); q.line([(nd[1][0] + 1, nd[1][1] + 1), (nd[2][0] + 1, nd[2][1])], OBS[5])
    for i in (1, 2, 3): q.line([nu[i], nd[i]], EM[1 if i > 1 else 2])   # khấc sừng rỉ sáng
    # vết nứt sáng từ thái dương xuống gò má
    if 'H' not in n: q.line([(12, 25), (14, 28), (13, 31), (16, 34)], EM[1]); q.dot(14, 28, EM[3]); q.dot(13, 31, EM[3]); q.dot(16, 34, EM[2])
    # mắt rực: lòng trắng thành ánh ngọc, đuôi mắt kéo sáng
    if n in ('head', 'headS', 'headG'):
        for x0, x1, y0 in ((16, 21, 26), (30, 33, 26)):
            for x in range(x0, x1 + 1): q.dot(x, y0, EM[3]); q.dot(x, y0 + 1, EM[2 if n != 'headG' else 3])
            q.dot((x0 + x1) // 2 + 1, y0, EM[4]); q.dot((x0 + x1) // 2 + 1, y0 + 1, EM[4])
        q.dot(15, 25, EM[2]); q.dot(14, 24, EM[1])
        if n == 'headG': q.line([(15, 25), (11, 21)], EM[3]); q.dot(34, 25, EM[3]); q.dot(35, 24, EM[2])
    im.alpha_composite(MASK)
    if n == 'headS':   # gầm: hàm dưới mặt nạ mở xuống 2 điểm, kẽ răng rực sáng
        jaw = im.crop((34, 55, 53, im.height - 2)); im.paste((0, 0, 0, 0), (34, 55, 53, im.height)); im.paste(jaw, (34, 57)); P2 = im.load()
        for x in range(37, 47):
            for y in (55, 56): P2[x, y] = EM[4] if y == 55 and x % 3 else EM[3]
    ol(im); put(n, im, px, py)
def ol(im):
    P = im.load(); A = []
    for y in range(im.height):
        for x in range(im.width):
            if P[x, y][3]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if 0 <= X < im.width and 0 <= Y < im.height and P[X, Y][3] and lum(P[X, Y]) > 45: A.append((x, y)); break
    for a in A: P[a] = INK
for n in ('head', 'headS', 'headH', 'headG'): head(n, n)

# ---------- thân: áo đen mép sáng, giáp ngực nứt quanh lõi, đai có ngọc ----------
im, px, py = part('torso', (4, 2, 4, 3)); recolor(im, COAT, SKIN.values() and list(SKIN.values()), None); P = im.load(); src, _, _ = part('torso', (4, 2, 4, 3)); Q = src.load()
for y in range(im.height):
    for x in range(im.width):
        c = Q[x, y]; X, Y = x - 4, y - 2
        if kind(c) == 'white' and (13 <= X <= 26 or Y > 30 and 10 <= X <= 27): P[x, y] = ramp(OBS, lum(c), 150, 330)   # áo thun trắng thành giáp ngực
        elif kind(c) == 'white': P[x, y] = EM[2]
q = Pen(im, 4, 2)
for a in ([(14, 24), (18, 27)], [(25, 22), (21, 26)], [(19, 31), (16, 38), (18, 44)], [(20, 31), (23, 37), (22, 42)], [(15, 33), (18, 31)], [(24, 31), (21, 30)]): q.line(a, EM[1])
for a in ((18, 27), (21, 26), (19, 32), (21, 32), (17, 37), (23, 37)): q.dot(*a, EM[2])
q.line([(14, 19), (19, 22), (24, 19)], OBS[4]); q.line([(14, 36), (17, 38)], OBS[4]); q.line([(24, 39), (22, 40)], OBS[4])
q.poly([(20, 24), (23, 28), (20, 33), (17, 28)], EM[3], EM[1]); q.dot(20, 27, EM[4]); q.dot(20, 28, EM[4]); q.dot(19, 28, EM[4]); q.dot(20, 29, EM[4])
# cổ áo dựng ôm hai bên cổ
q.poly([(8, 6), (5, -1), (12, 6), (17, 18), (11, 15)], COAT[2]); q.line([(5, -1), (12, 6), (17, 18)], EM[2]); q.poly([(29, 9), (37, 1), (35, 11), (27, 19)], COAT[2]); q.line([(37, 1), (29, 9), (27, 19)], EM[2])
q.poly([(3, 47), (37, 47), (37, 52), (3, 52)], OBS[1]); q.line([(4, 48), (36, 48)], OBS[3]); q.poly([(20, 45), (24, 49), (20, 53), (16, 49)], OBS[3]); q.poly([(20, 47), (22, 49), (20, 51), (18, 49)], EM[2], None); q.dot(20, 48, EM[4]); q.dot(20, 49, EM[4])
for x in (8, 12, 28, 32): q.line([(x, 49), (x, 51)], OBS[4])
ol(im); put('torso', im, px, py)

# ---------- tay: giáp vai gai, giáp cẳng tay, vuốt ----------
for n, sgn in (('upB', -1), ('upF', 1)):
    im, px, py = part(n, (9, 9, 9, 2)); recolor(im, COAT, None, None); q = Pen(im, px, py); s = sgn
    q.poly([(-7 * s, -5), (-1 * s, -9), (6 * s, -7), (9 * s, 0), (7 * s, 6), (0, 4), (-6 * s, 2)], OBS[2]); q.poly([(1 * s, -8), (9 * s, -14), (7 * s, -4)], OBS[3]); q.poly([(6 * s, -4), (15 * s, -5), (8 * s, 2)], OBS[2])
    q.line([(-5 * s, -5), (0, -8), (5 * s, -6)], OBS[4]); q.line([(3 * s, -8), (8 * s, -13)], OBS[5]); q.line([(-5 * s, 0), (1 * s, 2), (6 * s, 4)], EM[2]); q.dot(1 * s, 2, EM[3]); q.dot(2 * s, -3, EM[3]); q.dot(3 * s, -3, EM[2]); q.dot(2 * s, -2, EM[2])
    ol(im); put(n, im, px, py)
def hand(q, o, u, v, open_, near=1):   # o: cổ tay, u: hướng cẳng tay, v: vuông góc (phía mu bàn tay)
    at = lambda a, b: (round(o[0] + u[0] * a + v[0] * b), round(o[1] + u[1] * a + v[1] * b)); m, h, t = (OBS[3], OBS[4], OBS[5]) if near else (OBS[2], OBS[3], OBS[4])
    if open_:
        q.poly([at(-1, -5), at(6, -5), at(8, 0), at(6, 5), at(-1, 5)], m); q.line([at(1, 4), at(6, 4)], h)
        for b0, b1, L in ((4, 9, 15), (1.5, 4, 18), (-1.5, -1, 18), (-4, -6, 15)):
            q.poly([at(5, b0 - 1.4), at(5, b0 + 1.4), at(L - 4, b1 + 1), at(L, b1 - .5), at(L - 5, b1 - 1.2)], m); q.line([at(L - 4, b1), at(L, b1 - .5)], EM[2]); q.dot(*at(6, b0), t)
        q.poly([at(1, -5), at(5, -11), at(6, -5)], m); q.dot(*at(5, -10), EM[2]); q.poly([at(2, -2), at(5, 0), at(2, 2)], EM[3], EM[1])
    else:
        q.poly([at(-1, -5), at(3, -6), at(9, -5), at(11, -1), at(10, 5), at(3, 6), at(-1, 5)], m); q.line([at(2, 5), at(9, 4)], t)
        for b in (-3, 0, 3): q.line([at(5, b), at(10, b)], INK); q.poly([at(9, b + 1), at(13, b + 1.5), at(9, b + 2.4)], h, None)
        q.line([at(9, -4), at(10, 4)], EM[1]); q.dot(*at(10, 2), EM[3]); q.dot(*at(10, -1), EM[3])
def fore(n, wrist, near):   # vẽ mới hẳn, gốc ở khuỷu
    L = (wrist[0] ** 2 + wrist[1] ** 2) ** .5; u = (wrist[0] / L, wrist[1] / L); v = (u[1], -u[0])
    for suf, op in (('', 0), ('o', 1)):
        im = Image.new('RGBA', (80, 80)); q = Pen(im, 40, 40); at = lambda a, b: (round(u[0] * a + v[0] * b), round(u[1] * a + v[1] * b)); C = OBS if near else [INK] + OBS[:5]
        q.poly([at(-5, -4), at(-5, 4), at(0, 6), at(4, 6), at(4, -6), at(0, -6)], COAT[2 if near else 1]); hand(q, at(L - 1, 0), u, v, op, near)
        q.poly([at(1, -6), at(1, 7), at(L * .6, 6), at(L + 1, 5), at(L + 2, 0), at(L + 1, -5), at(L * .6, -6)], C[2])   # giáp ống tay
        q.poly([at(1, 6), at(-7, 12), at(6, 7)], C[3]); q.line([at(-6, 11), at(2, 8)], C[5]); q.line([at(3, 5), at(L, 4)], C[4]); q.line([at(3, -1), at(L * .55, 1), at(L, -1)], EM[2]); q.dot(*at(L * .55, 1), EM[4]); q.line([at(L * .45, -5), at(L * .45, -3)], C[4])
        ol(im); bb = im.getbbox(); put(n + suf, im.crop(bb), 40 - bb[0], 40 - bb[1])
fore('foreF', (12, -1), 1); fore('foreB', (-3, 10), 0)

# ---------- chân: quần đen, giáp gối, giáp ống chân, giày mũi thép đế sáng ----------
PANT = [hx(c) for c in ('#10181d', '#1c2a32', '#293c46', '#38505a', '#4c6872')]
for n in ('thL', 'thR'):
    im, px, py = part(n); recolor(im, PANT, a=20, b=52); put(n, im, px, py)
for n, s in (('shL', -1), ('shR', 1)):
    im, px, py = part(n, (4, 4, 4, 1)); recolor(im, PANT, a=20, b=52); q = Pen(im, px, py)
    q.poly([(-6 * s, -5), (0, -8), (7 * s, -5), (8 * s, 2), (2 * s, 7), (-5 * s, 3)], OBS[2]); q.line([(-4 * s, -5), (0, -7), (5 * s, -5)], OBS[4]); q.line([(1 * s, -4), (3 * s, 0), (2 * s, 4)], EM[2]); q.dot(3 * s, 0, EM[4])
    q.poly([(-1 * s, 7), (7 * s, 6), (9 * s, 18), (5 * s, 21), (1 * s, 18)], OBS[2]); q.line([(7 * s, 8), (8 * s, 17)], OBS[4]); q.line([(3 * s, 9), (5 * s, 18)], EM[1]); ol(im); put(n, im, px, py)
for n, s in (('ftL', -1), ('ftR', 1)):
    im, px, py = part(n, (3, 2, 3, 0)); recolor(im, OBS[:5], None, EM[2:4], a=24, b=70); q = Pen(im, px, py); q.poly([(8 * s, 4), (18 * s, 9), (8 * s, 10)], OBS[3]); q.line([(8 * s, 5), (16 * s, 9)], OBS[5]); ol(im); put(n, im, px, py)

# ---------- xếp tờ ----------
names = list(OUT); W = 256; x = y = rh = 0; tab = {}
for n in sorted(names, key=lambda n: -OUT[n][0].height):
    im, px, py = OUT[n]
    if x + im.width > W: x = 0; y += rh + 1; rh = 0
    tab[n] = [x, y, im.width, im.height, px, py]; x += im.width + 1; rh = max(rh, im.height)
sheet = Image.new('RGBA', (W, y + rh))
for n in names: sheet.paste(OUT[n][0], tuple(tab[n][:2]))
buf = io.BytesIO(); sheet.save(buf, 'PNG'); b64 = base64.b64encode(buf.getvalue()).decode()
if len(sys.argv) > 1:
    bg = Image.new('RGBA', sheet.size, (120, 130, 150, 255)); bg.alpha_composite(sheet); bg.resize((sheet.width * 6, sheet.height * 6), 0).save(sys.argv[1])
f = D + '/../hac-vuong.js'
if os.path.exists(f):
    s = open(f, encoding='utf8').read(); s = re.sub(r'(/\* <parts>[^\n]*\n).*?(/\* </parts> \*/)', lambda m: m.group(1) + 'const SHEET2 = ' + json.dumps(tab) + ";\nconst IMGH = new Image(); IMGH.src = 'data:image/png;base64," + b64 + "';\n" + m.group(2), s, flags=re.S); open(f, 'w', encoding='utf8').write(s)
print(sheet.size, len(b64))
