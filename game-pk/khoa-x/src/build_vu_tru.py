# Sinh tờ mảnh KhoaX dạng 2 (thân vũ trụ, tay giáp bạc, áo choàng rêu) từ tờ mảnh dạng 1 trong rig.js, ghi vào vu-tru.js giữa hai dấu <parts>.
# Màu và chi tiết lấy theo clip mẫu của Khương: người đen đầy sao, thiên hà ở ngực, mắt lửa xanh, khuy vàng, chân trần. Khớp giữ đúng dạng 1.
# Chạy: python3 -X utf8 build_vu_tru.py [ảnh soi thử.png]
import re, base64, io, json, sys, os, random
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); RIG = open(D + '/../rig.js', encoding='utf8').read()
IM = Image.open(io.BytesIO(base64.b64decode(re.search(r"IMG1.src='data:image/png;base64,([^']+)'", RIG).group(1)))).convert('RGBA')
S1 = json.loads(re.search(r'const SHEET=(\{.*?\});', RIG).group(1)); random.seed(7)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#05050a'); VOID = [hx(c) for c in ('#08070f', '#0d0c18', '#141226', '#1d1a36')]; EDGE = hx('#343a5c')
STAR = [hx('#f4f8ff'), hx('#a8c8ff'), hx('#ffe2a8')]   # ba màu sao, rig.js cho nhấp nháy đúng ba màu này
SIL = [hx(c) for c in ('#2b2e36', '#4a4f5a', '#747b87', '#a3aab4', '#d3d8de', '#f7fafc')]
MOSS = [hx(c) for c in ('#16210f', '#22351d', '#2f4a28', '#3f6335', '#567f49')]; GOLD = [hx(c) for c in ('#6b4a1c', '#c08f3a', '#f0cd7a')]
FL = [hx(c) for c in ('#0d5a26', '#1fae3c', '#58e84a', '#c4ff6e', '#f7ffe0')]
lum = lambda c: (c[0] * 3 + c[1] * 6 + c[2]) / 10
def part(n, pad=(0, 0, 0, 0)):
    x, y, w, h, px, py = S1[n]; o = Image.new('RGBA', (w + pad[0] + pad[2], h + pad[1] + pad[3])); o.paste(IM.crop((x, y, x + w, y + h)), pad[:2]); return o, px + pad[0], py + pad[1]
class Pen:
    def __init__(s, im, ox=0, oy=0): s.im, s.d, s.ox, s.oy = im, ImageDraw.Draw(im), ox, oy
    def pts(s, p): return [(round(x + s.ox), round(y + s.oy)) for x, y in p]
    def poly(s, p, c, o=INK): s.d.polygon(s.pts(p), fill=c, outline=o or c)
    def line(s, p, c): s.d.line(s.pts(p), fill=c)
    def dot(s, x, y, c): s.d.point((round(x + s.ox), round(y + s.oy)), fill=c)
OUT = {}
def put(n, im, px, py): OUT[n] = (im, px, py)
def void(im, keep=lambda x, y, c: None):   # tô mảnh thành khoảng trời: đen tím, mép sáng nhẹ để đọc được dáng
    P = im.load(); S = im.copy().load(); W, H = im.size; on = lambda x, y: 0 <= x < W and 0 <= y < H and S[x, y][3] > 127
    for y in range(H):
        for x in range(W):
            if not on(x, y): P[x, y] = (0, 0, 0, 0); continue
            k = keep(x, y, S[x, y])
            if k: P[x, y] = k; continue
            l = lum(S[x, y]); P[x, y] = EDGE if not (on(x + 1, y) and on(x, y - 1)) else VOID[0 if l < 34 else 1 if l < 90 else 2 if l < 170 else 1]
    return im
def stars(im, n, big=1, box=None, avoid=()):   # rắc sao trong mảnh; big: số sao bốn cánh
    P = im.load(); W, H = im.size; C = [(x, y) for y in range(2, H - 2) for x in range(2, W - 2) if P[x, y] in VOID and all(P[x + a, y + b] in VOID for a, b in ((2, 0), (-2, 0), (0, 2), (0, -2))) and (not box or box[0] <= x <= box[2] and box[1] <= y <= box[3])]; used = list(avoid)
    random.shuffle(C)
    for x, y in C:
        if n <= 0: break
        if any(abs(x - a) + abs(y - b) < 6 for a, b in used): continue
        used.append((x, y)); P[x, y] = STAR[0 if big > 0 else random.choice((0, 0, 1, 2))]
        if big > 0:
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): P[x + a, y + b] = STAR[1]
            big -= 1
        n -= 1
    return used
def galaxy(q, x, y, r):
    for a, b, c in ((-3, 1, '#4b3f86'), (-2, 1, '#8674c8'), (-1, 0, '#c9b4ea'), (0, 0, '#fff3dc'), (1, 0, '#ffd9b0'), (2, -1, '#b08ad0'), (3, -1, '#6f5fb0'), (4, -2, '#3a3270'), (-1, 2, '#3a3270'), (1, -2, '#4b3f86'), (0, 1, '#a48bd6'), (1, -1, '#d8c0ee')):
        if abs(a) <= r: q.dot(x + a, y + b, hx(c))
def ol(im, lit=60):
    P = im.load(); A = []
    for y in range(im.height):
        for x in range(im.width):
            if P[x, y][3]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if 0 <= X < im.width and 0 <= Y < im.height and P[X, Y][3] and lum(P[X, Y]) > lit: A.append((x, y)); break
    for a in A: P[a] = INK

# ---------- đầu: tóc và mặt là trời đêm, chỉ có hai mắt cháy ----------
def eyes(q, n):
    if n == 'headH':
        q.line([(16, 27), (22, 28)], FL[2]); q.line([(31, 28), (35, 27)], FL[2]); return
    w = n in ('headS', 'headG')
    for pts, c in (([(14, 27), (11, 21), (13, 22), (13, 16), (17, 22), (23, 27), (23, 30), (17, 30)], FL[1]), ([(37, 26), (40, 20), (38, 21), (39, 15), (34, 22), (30, 27), (30, 30), (35, 30)], FL[1]), ([(15, 26), (14, 21), (18, 25), (22, 28), (22, 30), (17, 29)], FL[2]), ([(36, 25), (37, 20), (34, 24), (31, 28), (31, 30), (35, 29)], FL[2])): q.poly(pts, c, None)
    q.poly([(16, 26), (22, 28), (22, 30), (17, 29)], FL[4] if w else FL[3], None); q.poly([(36, 26), (31, 28), (31, 30), (35, 29)], FL[4] if w else FL[3], None); q.line([(18, 28), (21, 29)], FL[4]); q.line([(32, 29), (34, 28)], FL[4])
    if w: q.line([(12, 18), (10, 12)], FL[1]); q.line([(39, 17), (41, 11)], FL[1])
for n in ('head', 'headS', 'headH', 'headG'):
    src, px, py = part('head', (3, 6, 4, 2)); lit = src.copy().load(); im = void(src, lambda x, y, c: None); q = Pen(im, 3, 6)
    for a in ([(13, 9), (10, 17)], [(19, 6), (18, 13)], [(27, 6), (29, 12)], [(33, 9), (35, 15)], [(20, 19), (22, 24), (25, 18)], [(28, 18), (31, 23)]): q.line(a, VOID[3])   # vài sợi tóc
    random.seed(3); stars(im, 22, 2); eyes(q, n); put(n, im, 16 + 3, 40 + 6)
# đầu lúc tung đại tất sát: tóc hoá lửa, ba khung luân phiên
for i in range(3):
    im = Image.new('RGBA', (76, 84)); ox, oy = 17, 40; q = Pen(im, ox, oy); face, _, _ = part('head'); F = void(face); M = Image.new('RGBA', im.size); M.paste(F, (ox, oy)); P = M.load()
    for y in range(im.height):
        for x in range(im.width):
            if y - oy < 17 or x - ox < 9: P[x, y] = (0, 0, 0, 0)
    w = (0, 3, -3)[i]
    T = [((4, 26), (-12, 14 + w), 9), ((5, 18), (-15, -2 - w), 12), ((10, 12), (-6, -20 + w), 13), ((17, 9), (8, -36 - w), 14), ((25, 9), (25 + w, -30 + w), 14), ((32, 11), (41, -21 - w), 12), ((37, 17), (50, -4 + w), 10)]
    for k, c in ((1, FL[1]), (.74, FL[2]), (.46, FL[3])):
        q.d.ellipse([ox + 20 - 20 * k, oy + 14 - 14 * k, ox + 22 + 19 * k, oy + 16 + 10 * k], fill=c)
        for (rx, ry), (tx, ty), wd in T:
            tx, ty = rx + (tx - rx) * (.35 + .65 * k), ry + (ty - ry) * (.35 + .65 * k); dx, dy = tx - rx, ty - ry; l = (dx * dx + dy * dy) ** .5; nx, ny = -dy / l * wd * k / 2, dx / l * wd * k / 2; m = (rx + dx * .55 + ny * .8, ry + dy * .55 - nx * .8)
            q.poly([(rx + nx, ry + ny), (m[0] + nx * .8, m[1] + ny * .8), (tx, ty), (m[0] - nx * .7, m[1] - ny * .7), (rx - nx, ry - ny)], c, None)
    im.alpha_composite(M); q.poly([(14, 24), (17, 17), (21, 22), (25, 17), (29, 22), (34, 17), (36, 24), (30, 21), (25, 23), (19, 22)], FL[2], None); eyes(q, 'headG'); put(f'headN{i}', im, 16 + ox, 40 + oy)

# ---------- thân: trời sao, thiên hà giữa ngực, vai áo choàng cài hai khuy vàng ----------
def trunk(cloak):
    im, px, py = part('torso', (6, 4, 6, 3)); P = im.load()   # áo khoác phồng của dạng 1 gọt thành thân người: vai rộng, eo thon, hông liền đùi
    for y in range(im.height):
        t = y - 4; hw = 20 if t < 14 else 20 - (t - 14) * .3 if t < 36 else 13.4 + (t - 36) * .14
        for x in range(im.width):
            if t >= 14 and abs(x - 6 - 20.6) > hw: P[x, y] = (0, 0, 0, 0)
            elif t >= 14 and t < 53 and abs(x - 6 - 20.6) <= hw: P[x, y] = (60, 60, 60, 255) if P[x, y][3] < 128 else P[x, y]
    void(im); q = Pen(im, 6, 4); random.seed(11); used = stars(im, 16, 2, (10, 26, 44, 56), [(27, 31), (31, 29), (23, 32), (35, 27), (19, 34)]); galaxy(q, 21, 26, 4); [q.dot(21 + a, 26 + b, hx(c)) for a, b, c in ((-5, 3, '#3a3270'), (-4, 3, '#5a4a9a'), (-4, 2, '#6f5fb0'), (-3, 2, '#a48bd6'), (-2, 0, '#8674c8'), (5, -3, '#5a4a9a'), (6, -3, '#3a3270'), (4, -1, '#6f5fb0'), (3, -2, '#a48bd6'), (2, 0, '#c9b4ea'), (0, -1, '#ffd9b0'), (-1, 1, '#fff3dc'), (-3, 3, '#4b3f86'), (5, -2, '#4b3f86'))]
    if cloak:
        q.poly([(11, 1), (3, 8), (-2, 18), (0, 26), (5, 24), (10, 17), (14, 12)], MOSS[2]); q.poly([(29, 1), (37, 7), (42, 16), (41, 25), (36, 24), (31, 17), (28, 12)], MOSS[2])
        q.poly([(10, 2), (14, -2), (17, 4), (16, 12), (11, 14)], MOSS[3]); q.poly([(27, 3), (30, -2), (34, 3), (33, 12), (28, 13)], MOSS[3]); q.line([(8, 7), (3, 14), (1, 21)], MOSS[4]); q.line([(34, 7), (39, 14), (40, 21)], MOSS[4]); q.line([(11, 9), (8, 17)], MOSS[1]); q.line([(33, 10), (36, 18)], MOSS[1]); q.line([(13, 0), (15, 9)], MOSS[4])
        q.line([(13, 13), (17, 16), (22, 17), (27, 16), (31, 12)], GOLD[1]); q.line([(14, 14), (18, 17), (22, 18), (27, 17)], GOLD[0])
        for x, y in ((12, 12), (31, 11)): q.d.ellipse([x + 6 - 2, y + 4 - 2, x + 6 + 2, y + 4 + 2], fill=GOLD[1], outline=GOLD[0]); q.dot(x, y - 1, GOLD[2]); q.dot(x - 1, y - 1, GOLD[2])
    else: q.line([(10, 17), (17, 21), (24, 18)], VOID[3]); q.line([(26, 18), (33, 20), (36, 15)], VOID[3]); q.line([(12, 30), (17, 31)], VOID[3]); q.line([(28, 31), (33, 29)], VOID[3])
    return im, px, py
put('torso', *trunk(1)); put('torsoN', *trunk(0))

# ---------- tay: giáp bạc nhiều lá, khuỷu để hở khớp đen ----------
def axes(w): L = (w[0] ** 2 + w[1] ** 2) ** .5; u = (w[0] / L, w[1] / L); return L, u, (u[1], -u[0])
for n, s, el in (('upB', -1, (-10, 14)), ('upF', 1, (13, 13))):
    im = Image.new('RGBA', (60, 60)); q = Pen(im, 30, 30); L, u, v = axes(el); at = lambda a, b: (u[0] * a + v[0] * b * s, u[1] * a + v[1] * b * s); C = SIL if s > 0 else [INK] + SIL[:5]
    q.poly([at(-3, -5), at(-3, 5), at(L + 3, 5), at(L + 5, 0), at(L + 3, -5)], VOID[1]); q.poly([at(4, -6), at(4, 6), at(8, 7), at(8, -7)], C[2]); q.poly([at(8, -6), at(8, 6), at(12, 6), at(12, -6)], C[3]); q.line([at(5, 4), at(7, 5)], C[5]); q.line([at(9, 4), at(11, 4)], C[5]); q.dot(*at(15, 0), C[3]); q.dot(*at(16, 1), C[2])
    q.poly([(-7 * s, -4), (-2 * s, -8), (5 * s, -7), (10 * s, -2), (10 * s, 4), (4 * s, 7), (-4 * s, 5), (-8 * s, 1)], C[3]); q.poly([(-4 * s, -5), (0, -7), (5 * s, -5), (7 * s, -1), (1 * s, -2)], C[4], None); q.line([(1 * s, -6), (5 * s, -4)], C[5]); q.line([(-6 * s, 2), (3 * s, 4), (9 * s, 2)], C[1]); ol(im); bb = im.getbbox(); put(n, im.crop(bb), 30 - bb[0], 30 - bb[1])
for n, w, near in (('foreF', (12, -1), 1), ('foreB', (-3, 10), 0)):
    L, u, v = axes(w); C = SIL if near else [INK] + SIL[:5]; at = lambda a, b: (u[0] * a + v[0] * b, u[1] * a + v[1] * b)
    for suf in ('', 'o'):
        im = Image.new('RGBA', (80, 80)); q = Pen(im, 40, 40); q.poly([at(-5, -4), at(-5, 4), at(0, 5), at(4, 5), at(4, -5), at(0, -5)], VOID[1]); q.poly([at(-3, -2), at(0, -4), at(2, 0), at(0, 4), at(-3, 2)], C[2])
        if suf:
            q.poly([at(L - 2, -5), at(L + 6, -5), at(L + 7, 5), at(L - 2, 5)], C[3]); q.line([at(L, 3), at(L + 5, 4)], C[5])
            for b0, b1, l in ((4, 8, 13), (1.4, 3, 16), (-1.4, -2, 16), (-4, -7, 13)): q.poly([at(L + 5, b0 - 1.6), at(L + 5, b0 + 1.6), at(L + l, b1 + 1.3), at(L + l + 1, b1), at(L + l, b1 - 1.3)], C[3]); q.dot(*at(L + 9, (b0 + b1) / 2), C[1]); q.dot(*at(L + l - 1, b1), C[5])
            q.poly([at(L, 5), at(L + 4, 11), at(L + 7, 10), at(L + 5, 5)], C[3])
        else:
            q.poly([at(L - 2, -6), at(L + 4, -7), at(L + 10, -5), at(L + 11, 0), at(L + 10, 6), at(L + 3, 7), at(L - 2, 6)], C[3]); q.line([at(L + 1, 5), at(L + 8, 5)], C[5])
            for b in (-3, 0, 3): q.line([at(L + 4, b), at(L + 10, b)], C[0])
            for b in (-4, -1, 2, 5): q.dot(*at(L + 7, b), C[5]); q.dot(*at(L + 10, b), C[4])
            q.poly([at(L + 1, -1), at(L + 6, -4), at(L + 8, -2), at(L + 4, 1)], C[4])
        q.poly([at(1, -5), at(1, 6), at(L * .55, 7), at(L + 1, 6), at(L + 2, 0), at(L + 1, -6), at(L * .55, -6)], C[3]); q.poly([at(2, 2), at(L * .55, 3), at(L, 2), at(L, 5), at(L * .55, 6), at(2, 5)], C[4], None); q.line([at(3, 5), at(L - 1, 5)], C[5]); q.line([at(3, -4), at(L, -4)], C[1]); q.line([at(L - 1, -5), at(L - 1, 5)], C[1]); ol(im); bb = im.getbbox(); put(n + suf, im.crop(bb), 40 - bb[0], 40 - bb[1])

# ---------- chân: trời sao, bàn chân trần ----------
for i, (n, k) in enumerate((('thL', 10), ('thR', 11), ('shL', 7), ('shR', 7))):
    im, px, py = part(n); W0 = im.width
    if n[:2] == 'sh':   # bó ống quần loe thành cổ chân
        P = im.load(); s = -1 if n == 'shL' else 1
        for y in range(im.height):
            t = max(0, y - 12) / (im.height - 12)
            c = px + s * (4.6 * min(1, max(0, y - py) / 21.4)); r = 7.6 - 3.2 * t if y >= py - 1 else (7.6 ** 2 - (py - 1 - y) ** 2) ** .5 if abs(py - 1 - y) < 7.6 else 0
            for x in range(W0): P[x, y] = (60, 60, 60, 255) if abs(x - c) <= r and y < im.height - 1 else (0, 0, 0, 0)
    void(im); random.seed(20 + i); stars(im, k, 1); 
    if n == 'thL': galaxy(Pen(im), 13, 17, 3)
    put(n, im, px, py)
for n, s in (('ftL', -1), ('ftR', 1)):
    x0, y0, w, h, px, py = S1[n]; im = Image.new('RGBA', (w + 4, h)); px += 2; q = Pen(im, px, py); b = h - py - 1
    q.poly([(-4 * s, -1), (4 * s, -1), (7 * s, 4), (13 * s, 7), (14 * s, b), (-6 * s, b), (-6 * s, 5)], VOID[1], EDGE)
    for x in (9, 11, 13): q.dot(x * s, b - 1, EDGE)
    q.dot(2 * s, 4, STAR[0]); q.dot(7 * s, 8, STAR[2]); put(n, im, px, py)

names = sorted(OUT, key=lambda n: -OUT[n][0].height); W = 280; x = y = rh = 0; tab = {}
for n in names:
    im, px, py = OUT[n]
    if x + im.width > W: x = 0; y += rh + 1; rh = 0
    tab[n] = [x, y, im.width, im.height, px, py]; x += im.width + 1; rh = max(rh, im.height)
sheet = Image.new('RGBA', (W, y + rh))
for n in names: sheet.paste(OUT[n][0], tuple(tab[n][:2]))
buf = io.BytesIO(); sheet.save(buf, 'PNG'); b64 = base64.b64encode(buf.getvalue()).decode()
if len(sys.argv) > 1: bg = Image.new('RGBA', sheet.size, (92, 104, 118, 255)); bg.alpha_composite(sheet); bg.resize((sheet.width * 5, sheet.height * 5), 0).save(sys.argv[1])
f = D + '/../vu-tru.js'; s = open(f, encoding='utf8').read()
s = re.sub(r'(/\* <parts>[^\n]*\n).*?(/\* </parts> \*/)', lambda m: '/* <parts> do src/build_vu_tru.py sinh ra, đừng sửa tay */\nconst SHEET2 = ' + json.dumps(tab, separators=(',', ':')) + ";\nconst IMGH = new Image(); IMGH.src = 'data:image/png;base64," + b64 + "';\n" + m.group(2), s, flags=re.S); open(f, 'w', encoding='utf8').write(s); print(sheet.size, len(b64))
