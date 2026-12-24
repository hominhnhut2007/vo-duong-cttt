# Vẽ mảnh hình dạng 2 mới của Lê Khôi (võ phục Bão, tóc sét) lên khung khớp cũ rồi ghi vào <parts2> trong rig.js.
# Giữ từ tờ cũ (src/parts2_cu.png): mặt, bàn tay, rìu, cổ ngữ, dáng giày. Chạy: python3 -X utf8 ve_dang2.py
import base64, io, json, math, os, re
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
s = open(P('rig.js'), encoding='utf8').read()
cu, js = P('src', 'parts2_cu.png'), P('src', 'parts2_cu.json')
m = re.search(r"const FORM2 = (\{.*?\});\nconst IMG2 = new Image\(\); IMG2\.src = 'data:image/png;base64,([^']+)'", s, re.S)
if not os.path.exists(cu):
    open(cu, 'wb').write(base64.b64decode(m.group(2))); open(js, 'w').write(m.group(1))
OLD, F = Image.open(cu).convert('RGBA'), json.load(open(js)); J, tab = F['J'], F['tab']
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = (31, 19, 34, 255)
ROBE = [hx(c) for c in ('#f6f9ff', '#d3dcee', '#9fabc9', '#6c7799')]
PANT = [hx(c) for c in ('#5d6288', '#434766', '#30334e', '#20223a')]
SKIN = [hx(c) for c in ('#f0cfae', '#e3b893', '#c4946f', '#9a6c50')]
GOLD = [hx(c) for c in ('#fff0b0', '#f2c84a', '#c08a1c', '#7d5510')]
MAY = [hx(c) for c in ('#5577c4', '#36539c', '#263b78', '#1a2850')]
BOOT = [hx(c) for c in ('#8288a6', '#555a78', '#363a55', '#22243a')]
new = lambda: Image.new('RGBA', (150, 215), (0, 0, 0, 0))
def tone(v): return 0 if v > .5 else 1 if v > -.25 else 2 if v > -.72 else 3
def limb(im, a, b, ra, rb, pal, bands=(), fold=0, cap=1):  # đoạn chi: hai đầu tròn quanh khớp nên gập không hở
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L
    for y in range(im.height):
        for x in range(im.width):
            px, py = x + .5 - a[0], y + .5 - a[1]; t = (px * ux + py * uy) / L; q = max(0, min(1, t)); r = ra + (rb - ra) * q
            ox, oy = px - ux * L * q, py - uy * L * q; d = math.hypot(ox, oy)
            if d > r or (not cap and t > 1): continue
            v = (ox * .45 - oy * .75) / r - .12; c = pal
            for t0, t1, p in bands:
                if t0 <= t * 1 < t1: c = p
            k = tone(v)
            if fold and c is pal and int(t * L + (ox * -uy + oy * ux) * .6) % fold == 0 and k < 3: k += 1
            im.putpixel((x, y), c[k])
def poly(im, pts, f):
    for y in range(im.height):
        for x in range(im.width):
            X, Y, ins = x + .5, y + .5, False
            for i in range(len(pts)):
                (x0, y0), (x1, y1) = pts[i], pts[i - 1]
                if (y0 > Y) != (y1 > Y) and X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0: ins = not ins
            if ins:
                c = f(x, y)
                if c: im.putpixel((x, y), c)
def seg(x, y, a, b):  # khoảng cách tới đường thẳng ab và vị trí dọc theo nó
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); t = ((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / L
    return abs((x + .5 - a[0]) * dy - (y + .5 - a[1]) * dx) / L, t / L
def pts(im, P_, c):
    for x, y in P_: im.putpixel((x, y), c)
def bolt(im, P_, c):
    for (x0, y0), (x1, y1) in zip(P_, P_[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1): im.putpixel((round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)), c)
old = lambda n: OLD.crop((tab[n][0], tab[n][1], tab[n][0] + tab[n][2], tab[n][1] + tab[n][3]))
VU_KHI = 'loi'  # 'loi': Lôi Thương (cây thương tia sét) · 'riu': rìu lưỡi đôi cũ. Đổi chữ này rồi chạy lại là xong
OUT = {}
def put(n, im):
    b = im.getbbox(); OUT[n] = (im.crop(b), b[0], b[1])
j = J
# ---- chân: quần thụng túm vào ủng
for S, r in (('B', (9, 7.6)), ('F', (9.2, 7.8))):
    im = new(); limb(im, j['hip' + S], j['knee' + S], *r, PANT, fold=7); put('thigh' + S, im); OUT['thigh' + S + 'm'] = OUT['thigh' + S]
    im = new(); limb(im, j['knee' + S], j['ank' + S], 7.6, 5, PANT, [(.52, .62, GOLD), (.62, 2, BOOT)], fold=6); put('shin' + S, im); OUT['shin' + S + 'm'] = OUT['shin' + S]
im = new(); limb(im, (37, 142), (54, 142), 9, 9, PANT); put('pelvis', im); OUT['pelvism'] = OUT['pelvis']
def giay(n):
    o = old(n); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            r, g, b, a = q[x, y]
            if a < 128: q[x, y] = (0, 0, 0, 0); continue
            l = (r * 3 + g * 6 + b) / 10
            if r - b > 45: q[x, y] = GOLD[1 if l > 120 else 2]     # cổ chân cũ hở da: thành khoen vàng
            elif l > 150: q[x, y] = hx('#a9defc')
            else: q[x, y] = INK if l < 17 else BOOT[3] if l < 24 else BOOT[2] if l < 40 else BOOT[1]
    return o
for n in ('footB', 'footF', 'footBrm'): OUT[n] = (giay(n), tab[n][4], tab[n][5])
OUT['footBm'], OUT['footFm'] = OUT['footB'], OUT['footF']
# ---- tay: tay áo lỡ xoè, cẳng tay trần đeo giáp cổ tay vàng
for S in 'BF':
    im = new(); limb(im, j['el' + S], j['wr' + S], 4.6, 4, SKIN, [(.42, .56, GOLD), (.56, .92, MAY), (.92, 2, GOLD)]); put('fore' + S, im); OUT['fore' + S + 'm'] = OUT['fore' + S]
    im = new(); limb(im, j['sh' + S], j['el' + S], 6.6, 7.4, ROBE, [(.86, 1.02, MAY), (1.02, 3, GOLD)], fold=6)
    if S == 'F':  # giáp vai thép xanh viền vàng, chỉ một bên
        a = j['shF']; poly(im, [(a[0] - 8, a[1] - 5), (a[0] - 2, a[1] - 9), (a[0] + 6, a[1] - 7), (a[0] + 9, a[1] - 1), (a[0] + 9, a[1] + 5), (a[0] + 1, a[1] + 3), (a[0] - 7, a[1] + 3)], lambda x, y: BOOT[0] if y < a[1] - 5 else BOOT[1] if y < a[1] - 1 else BOOT[2] if y < a[1] + 1 else GOLD[1] if x > a[0] - 3 else GOLD[2]); bolt(im, [(66, 104), (64, 107), (67, 107), (65, 110)], hx('#dff6ff'))
    put('up' + S, im); OUT['up' + S + 'm'] = OUT['up' + S]
for n in ('handB', 'hand', 'fistB', 'axe', 'rune'): OUT[n] = (old(n), tab[n][4], tab[n][5])
F['mid'] = 49
if VU_KHI == 'loi':  # toạ độ (dọc cán tính từ nắm tay, lệch ngang); tầm với bằng rìu cũ nên luật chơi không đổi
    F['mid'] = 35; pa, d = J['palm'], (math.sin(math.radians(F['axA'])), math.cos(math.radians(F['axA'])))
    at = lambda t, w: (pa[0] + d[0] * t - d[1] * w, pa[1] + d[1] * t + d[0] * w); J['spin'] = [round(v, 1) for v in at(35, 0)]
    GAP = [(123, 5), (61, -8), (73, 9), (22, -3), (0, 0), (-9, -7), (-15, 8), (-56, -3)]  # đường gấp khúc của tia sét
    M = new()
    for y in range(M.height):
        for x in range(M.width):
            px, py = x + .5 - pa[0], y + .5 - pa[1]; t, w = px * d[0] + py * d[1], -px * d[1] + py * d[0]
            for (t0, w0), (t1, w1) in zip(GAP, GAP[1:]):
                q = max(0, min(1, ((t - t0) * (t1 - t0) + (w - w0) * (w1 - w0)) / ((t1 - t0) ** 2 + (w1 - w0) ** 2))); T_ = t0 + (t1 - t0) * q
                r = 5.4 * min(1, (124 - T_) / 46 + .08, (T_ + 57) / 34 + .08) * (.72 if -8 < T_ < 14 else 1)
                if math.hypot(t - T_, w - w0 - (w1 - w0) * q) < r: M.putpixel((x, y), (255, 255, 255, 255))
    m0 = {(x, y) for y in range(M.height) for x in range(M.width) if M.getpixel((x, y))[3]}
    near4 = lambda p: [(p[0] + a, p[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; lop = [m0]
    while lop[-1]: lop.append({p for p in lop[-1] if all(q in lop[-1] for q in near4(p))})
    vien = {q for p in m0 for q in near4(p)} - m0
    for n, mau in (('axe', ('#ffe08a', '#3fa9f0', '#9fe6ff', '#ffffff')), ('rune', ('#fff6cf', '#bfefff', '#ffffff', '#ffffff'))):
        im = new(); pts(im, [p for p in vien if 0 <= p[0] < 150 and p[1] >= 0], hx('#123f8c'))
        for i, c in enumerate(mau): pts(im, lop[i] if i < len(lop) else [], hx(c))
        put(n, im)
# ---- thân: áo vạt chéo, nẹp mây viền vàng, đai thừng vàng khoá sấm
im = new(); limb(im, (51, 92), (50, 104), 5.4, 6, SKIN)
BODY = [(43, 101), (47, 104), (55, 104), (58, 101), (66, 105), (70, 112), (67, 123), (62, 132), (62, 142), (34, 142), (35, 132), (32, 122), (30, 112), (35, 105)]
def ao(x, y):
    d1, t1 = seg(x, y, (43, 101), (62, 128)); d2, t2 = seg(x, y, (58, 101), (47, 114)); right = (x - 43) * 27 - (y - 101) * 19 > 0
    if y < 116 and right and (x - 58) * 13 + (y - 101) * 11 < 0: return SKIN[2] if y < 108 else MAY[3] if (x + y) % 5 == 0 else MAY[2]  # khe cổ
    if d1 < 3.2: return GOLD[1] if d1 > 2.3 else MAY[0 if x < 52 else 1]
    if right and d2 < 2.6 and t2 < 1: return GOLD[2] if d2 > 1.7 else MAY[2]
    v = .55 if x > 60 else .1 if x > 42 else -.5 if x > 35 else -.9
    if y > 122: v -= .25
    k = tone(v)
    if k < 3 and ((not right and (x * 2 + y) % 17 == 0 and y > 113) or (right and (x - y) % 13 == 0 and y > 112)): k += 1
    return ROBE[k]
poly(im, BODY, ao); bolt(im, [(39, 109), (36, 114), (40, 114), (37, 120), (41, 120), (39, 126)], hx('#2f66bd'))
poly(im, [(34, 131), (63, 130), (63, 139), (34, 140)], lambda x, y: GOLD[3] if y in (130, 139) else GOLD[(x + y * 2) % 6 // 2 if (x + y * 2) % 6 < 4 else 2])
poly(im, [(47, 128), (52, 128), (55, 132), (55, 138), (52, 142), (47, 142), (44, 138), (44, 132)], lambda x, y: BOOT[1] if (x - 49.5) ** 2 + (y - 135) ** 2 < 20 else GOLD[0 if y < 133 else 1]); bolt(im, [(51, 131), (48, 135), (51, 135), (48, 139)], hx('#dff6ff'))
put('torso', im)
# ---- vạt áo: ba mảnh, mảnh giữa nhọn thêu sấm, hai bên xẻ
im = new()
def vat(x, y, k0):
    k = k0 + (1 if (x + y // 6) % 7 == 0 else 0); return ROBE[min(3, k)]
def panel(P_, k0):
    poly(im, P_, lambda x, y: vat(x, y, k0)); n = len(P_)
    for i in range(1, n - 2):  # viền vàng quanh gấu
        a, b = P_[i], P_[i + 1]; poly(im, P_, lambda x, y: (GOLD[1 if k0 < 2 else 2] if seg(x, y, a, b)[0] < 1.6 and -.05 <= seg(x, y, a, b)[1] <= 1.05 else None))
panel([(36, 139), (26, 157), (34, 160), (43, 139)], 2); panel([(54, 139), (55, 158), (69, 155), (61, 139)], 1); panel([(40, 139), (39, 157), (48, 167), (57, 157), (56, 139)], 1)
bolt(im, [(49, 143), (45, 149), (50, 149), (46, 157)], hx('#2f66bd')); put('leaf', im)
# ---- đầu: giữ nguyên mặt và kính, tóc hoá sét: chân tóc xanh thẫm, ngọn trắng
HAIR = [hx(c) for c in ('#2a4a86', '#5790d0', '#97cdf2', '#d9f1ff', '#ffffff')]
for n in ('head', 'headB', 'headS', 'headW', 'headG'):
    o = old(n); q = o.load()
    for y in range(35):
        for x in range(o.width):
            r, g, b, a = q[x, y]
            if a < 128: continue
            l = (r * 3 + g * 6 + b) / 10; hair = y <= 24 or (l < 96 and (y <= 30 or x < 13 and y <= 32 or x > 32 and y <= 33) and not (y >= 29 and 18 <= x <= 21))
            if not hair: continue
            if l > 150 and b > r: q[x, y] = hx('#ffffff'); continue
            if l < 23 and (y < 23 and (r > g + 12 or b > g + 9)): q[x, y] = INK; continue
            k = (l - 24) / 44 * 2 + (28 - y) / 28 * 2.6; q[x, y] = HAIR[max(0, min(4, int(k)))]
    OUT[n] = (o, tab[n][4], tab[n][5])
# ---- xếp tờ
X = Y = 1; H = 0; pos = {}; W = 400
for n in sorted(OUT, key=lambda n: -OUT[n][0].height):
    i = OUT[n][0]
    if id(i) in pos: continue
    if X + i.width + 1 > W: X = 1; Y += H + 1; H = 0
    pos[id(i)] = (X, Y); H = max(H, i.height); X += i.width + 1
sh = Image.new('RGBA', (W, Y + H + 1), (0, 0, 0, 0))
F['tab'] = {}
for n, (i, x, y) in OUT.items(): sh.paste(i, pos[id(i)]); F['tab'][n] = [*pos[id(i)], i.width, i.height, x, y]
sh.save('/tmp/dk/sheet2.png') if os.path.isdir('/tmp/dk') else None
buf = io.BytesIO(); sh.save(buf, 'PNG')
s = s[:m.start()] + 'const FORM2 = ' + json.dumps(F, separators=(',', ':')) + ";\nconst IMG2 = new Image(); IMG2.src = 'data:image/png;base64," + base64.b64encode(buf.getvalue()).decode() + "'" + s[m.end():]
open(P('rig.js'), 'w', encoding='utf8').write(s); print(sh.size, len(buf.getvalue()))
