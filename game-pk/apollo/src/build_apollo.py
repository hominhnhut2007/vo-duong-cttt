# Sinh tờ mảnh của Apollo (hai dạng) rồi ghi vào ../rig.js, giữa hai dấu <parts>.
# Khung xương và khối cơ thể mượn từ tờ mảnh của Gia Tuấn (dạng 3: thân trần; dạng 2: dáng võ sĩ); đầu, tóc, áo, giáp, giáo, áo choàng vẽ mới ở đây.
# Chạy: python3 -X utf8 build_apollo.py [ảnh soi thử.png]
import re, base64, io, json, sys, os, math
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); S = open(D + '/../../gia-tuan/rig.js', encoding='utf8').read()
SRC = Image.open(io.BytesIO(base64.b64decode(re.search(r"IMG\.src = 'data:image/png;base64,([^']+)'", S).group(1)))).convert('RGBA')
F = json.loads(re.search(r'const FORMS = (\{.*?\});\n', S).group(1))
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = (31, 19, 34, 255); N = 210; OX = OY = 30      # mỗi mảnh là một tờ 170x170 theo toạ độ ảnh mẫu, lệch 20 để có chỗ mọc thêm
rampof = lambda *c: [hx(x) for x in c]
SKIN = rampof('#8a4a34', '#b06a48', '#cf8a5e', '#e6a878', '#f6c898', '#ffe0b8')
SKIN2 = rampof('#96502e', '#bf7440', '#e0984f', '#f4b86c', '#ffd692', '#ffedc0')      # dạng 2: da ánh nắng
WHITE = rampof('#8d86a0', '#b7b0c4', '#d9d4de', '#f1eeee', '#ffffff')
ORANGE = rampof('#8a2a14', '#b8431a', '#e2641e', '#f98a2c', '#ffb24a')
GOLD = rampof('#6e3a10', '#a4641a', '#d6962a', '#f6c544', '#ffe88a', '#fffbe0')
CRIM = rampof('#4e0f1c', '#7c1722', '#ac2428', '#d63c2c', '#f0643a')
HAIR1 = rampof('#7a3410', '#b05a14', '#df8a1e', '#f9b432', '#ffd85e', '#fff0a6')
HAIR2 = rampof('#a8480e', '#e07a16', '#ffa928', '#ffd04a', '#ffec92', '#fffce4')
lum = lambda c: (c[0] * 3 + c[1] * 6 + c[2]) / 10
pick = lambda R, k: R[max(0, min(len(R) - 1, int(k * len(R))))]

def get(form, n):
    x, y, w, h, ox, oy = F[form]['tab'][n]; o = Image.new('RGBA', (N, N)); o.paste(SRC.crop((x, y, x + w, y + h)), (ox + OX, oy + OY)); return o
def ink(c): return lum(c) < 34
def tone(im, R, box=None, keep=None, gamma=1.0, eq=0):
    """đổi màu theo độ sáng: vùng sáng nhất của mảnh -> màu sáng nhất của bảng"""
    P = im.load(); pts = [(x, y) for y in range(N) for x in range(N) if P[x, y][3] > 127 and not ink(P[x, y]) and (box is None or box(x - OX, y - OY)) and (keep is None or not keep(P[x, y]))]
    if not pts: return im
    L = sorted(lum(P[p]) for p in pts); a, b = L[len(L) // 50], L[-1 - len(L) // 50]
    import bisect
    for p in pts: v = lum(P[p]); P[p] = pick(R, max(0, min(.999, (1 - eq) * max(0, min(1, (v - a) / max(1, b - a))) ** gamma + eq * (bisect.bisect_left(L, v) + bisect.bisect_right(L, v)) / 2 / len(L))))
    return im
class Pen:
    def __init__(s, im): s.im = im; s.d = ImageDraw.Draw(im)
    def q(s, p): return [(round(x + OX), round(y + OY)) for x, y in p]
    def poly(s, p, c, o=INK): s.d.polygon(s.q(p), fill=c, outline=o or c)
    def line(s, p, c, w=1): s.d.line(s.q(p), fill=c, width=w)
    def dot(s, x, y, c): s.d.point((round(x + OX), round(y + OY)), fill=c)
    def oval(s, x, y, rx, ry, c, o=None): s.d.ellipse([x + OX - rx, y + OY - ry, x + OX + rx, y + OY + ry], fill=c, outline=o)
def on(im, x, y): return im.getpixel((round(x + OX), round(y + OY)))[3] > 127
def solid(im):  # bỏ điểm nửa trong suốt
    P = im.load()
    for y in range(N):
        for x in range(N): P[x, y] = P[x, y][:3] + (255,) if P[x, y][3] > 127 else (0, 0, 0, 0)
    return im

# ---------- đầu ----------
def hairmask(im):
    P = im.load(); seen = set(); st = [(x, y) for x in range(N) for y in range(OY + 14) if P[x, y][3] > 127 and lum(P[x, y]) < 80]
    while st:
        p = st.pop()
        if p in seen: continue
        x, y = p; c = P[x, y]
        if c[3] < 128 or lum(c) > 84 or y - OY > 26: continue
        seen.add(p); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return seen
TIP = None
def lock(im, r, m, t, w, R, k=.55): # một lọn tóc cong: gốc r, điểm uốn m, ngọn t, bề rộng gốc w; sáng ở mép trên, tối ở mép dưới
    P = im.load(); n = 60
    for i in range(n + 1):
        u = i / n; x = (1 - u) ** 2 * r[0] + 2 * u * (1 - u) * m[0] + u * u * t[0]; y = (1 - u) ** 2 * r[1] + 2 * u * (1 - u) * m[1] + u * u * t[1]
        dx = 2 * (1 - u) * (m[0] - r[0]) + 2 * u * (t[0] - m[0]); dy = 2 * (1 - u) * (m[1] - r[1]) + 2 * u * (t[1] - m[1]); L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        if ny > 0 or ny == 0 and nx > 0: nx, ny = -nx, -ny     # nx, ny luôn chỉ lên phía sáng
        h = w / 2 * (1 - u ** 1.6)
        for j in range(-12, 13):
            v = j / 12; X, Y = round(x + nx * h * v + OX), round(y + ny * h * v + OY)
            c = k + v * .34 + (u - .4) * .22
            if v < -.8 and h > 1: c = .12
            elif .1 < v < .32 and u < .85: c += .16
            P[X, Y] = pick(TIP if TIP and u > .5 + .1 * math.sin(v * 5) else R, max(0, min(.99, c - (.25 * (u - .5) if TIP and u > .5 else 0))))
def outline(im, only=None): # viền tối bên ngoài
    P = im.load(); add = [(x, y) for y in range(1, N - 1) for x in range(1, N - 1) if P[x, y][3] < 128 and any(P[x + a, y + b][3] > 127 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for p in add: P[p] = INK
    return im

EY, IR = hx('#fffaf0'), hx('#e07a10')
def clean(im, sk):      # xoá mày, mắt, miệng cũ: lấp bằng màu da của điểm sáng gần nhất cùng hàng
    P = im.load()
    for y in range(18, 36):
        for x in range(36, 53):
            c = P[x + OX, y + OY]
            if c[3] < 128 or (x + OX, y + OY) in sk: continue
            if y < 27 or (y > 29 and 42 < x < 52): P[x + OX, y + OY] = c if lum(c) > 172 and not (y > 29) else None or FACE[4 if x < 47 else 3]
FACE = SKIN
def head(kind, form):
    global FACE; FACE = SKIN if form == 1 else SKIN2
    im = solid(get('3', 'head')); hm = hairmask(im); P = im.load(); rim = {p for p in hm if any(P[p[0] + a, p[1] + b][3] < 128 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    for y in range(N):
        for x in range(N):
            c = P[x, y]
            if c[3] > 127 and (x, y) not in hm and not ink(c): P[x, y] = pick(FACE, max(0, min(.99, (lum(c) - 70) / 150)))
    edge = {(x, y) for x in range(N) for y in range(N) if P[x, y][3] > 127 and ink(P[x, y]) and (x, y) not in hm and (x - OX > 50 or y - OY > 33 or x - OX < 36)}
    clean(im, hm | edge); R = HAIR1 if form == 1 else HAIR2; q = Pen(im)
    # tóc: bỏ tóc cũ, dựng lại từng lọn, vẽ từ sau ra trước
    back = Image.new('RGBA', (N, N)); front = Image.new('RGBA', (N, N))
    for x, y in hm: P[x, y] = (0, 0, 0, 0)
    bp = back.load()
    for x, y in hm: bp[x, y] = pick(R, .3 if y - OY > 8 else .45)
    if form == 1: # bồng bềnh, rối nhẹ, ngọn hất lên như tia nắng ngắn
        B = [((32, 21), (26, 22), (25, 27), 7, .3), ((32, 17), (24, 17), (22, 22), 8, .4), ((32, 13), (24, 11), (20, 14), 9, .5), ((34, 9), (26, 4), (23, 5), 10, .5), ((38, 7), (33, -2), (29, -3), 10, .6), ((43, 7), (42, -4), (38, -7), 10, .62), ((48, 8), (50, -2), (48, -6), 9, .6), ((52, 10), (58, 3), (58, -1), 9, .55), ((53, 13), (61, 10), (62, 6), 7, .5)]
        A = [((37, 6), (33, 12), (33, 18), 8, .5), ((42, 5), (38, 12), (38, 19), 8, .62), ((46, 5), (44, 12), (44, 18), 8, .68), ((50, 7), (50, 12), (49, 18), 7, .6), ((53, 10), (55, 14), (54, 19), 6, .5), ((40, 3), (34, 5), (31, 12), 8, .6), ((45, 3), (52, 3), (56, 10), 7, .7)]
    else: # bùng lên như ngọn lửa, lùa ra sau
        B = [((32, 22), (22, 24), (18, 33), 9, .35), ((32, 18), (19, 18), (12, 26), 11, .42), ((33, 14), (18, 9), (9, 13), 12, .5), ((35, 10), (22, -2), (12, -1), 13, .56), ((39, 7), (30, -10), (20, -14), 13, .62), ((44, 6), (41, -12), (33, -21), 13, .68), ((48, 7), (52, -8), (47, -19), 11, .66), ((52, 10), (61, 0), (60, -9), 9, .6)]
        A = [((38, 6), (32, 11), (31, 21), 8, .55), ((44, 5), (38, 10), (37, 18), 8, .66), ((49, 6), (52, 11), (54, 19), 7, .62), ((43, 4), (34, 2), (28, 10), 8, .7), ((46, 4), (45, 0), (40, -6), 7, .8)]
    global TIP; TIP = rampof('#8a1c14', '#c4341a', '#ee5a20', '#ff8a2c', '#ffb544', '#ffd870') if form == 2 else None
    for r, m, t, w, k in B: lock(back, r, m, t, w, R, k)
    TIP = None
    for r, m, t, w, k in A: lock(front, r, m, t, w, R, k)
    hair = Image.alpha_composite(back, front); full = im.copy(); # da mặt lấp chỗ tóc cũ che trán
    F_ = full.load()
    for x, y in hm:
        if 14 <= y - OY <= 22 and 36 <= x - OX <= 53: F_[x, y] = FACE[3]
    HP = front.load(); im = Image.alpha_composite(back, full); im = Image.alpha_composite(im, front); outline(im); q = Pen(im); IP = im.load()
    for y in range(OY + 12, OY + 24): # bóng tóc đổ lên trán
        for x in range(OX + 33, OX + 54):
            if HP[x, y - 1][3] > 127 and HP[x, y][3] < 128 and IP[x, y] in FACE[2:]: IP[x, y] = FACE[1]
    # vòng nguyệt quế (dạng 1: băng đô cam; dạng 2: vương miện tia nắng)
    if form == 1: # nguyệt quế: hai hàng lá mọc ngược về phía trước trán
        LEAF = rampof('#2c5a24', '#4c8a2e', '#7fb83c', '#b9dc5c')
        for i, x in enumerate((31, 35, 39, 43, 47, 51)):
            y = 13 + abs(x - 44) * .1; q.poly([(x - 1, y), (x + 1, y - 4), (x + 4, y - 4), (x + 3, y - 1)], LEAF[2 if i % 2 else 1]); q.line([(x, y - 1), (x + 3, y - 3)], LEAF[3]); q.poly([(x, y + 1), (x + 3, y), (x + 5, y + 2), (x + 2, y + 3)], LEAF[1 if i % 2 else 2]); q.line([(x + 1, y + 1), (x + 4, y + 2)], LEAF[3])
        q.oval(32, 15, 1, 1, GOLD[3], INK)
    else:
        for x, h in ((33, 5), (38, 7), (44, 10), (50, 7), (54, 5)): q.poly([(x - 2, 12), (x, 12 - h), (x + 2, 12)], GOLD[4])
        for x in range(31, 56): [q.dot(x, 12 + k, c) for k, c in ((0, INK), (1, GOLD[4]), (2, GOLD[2]), (3, INK)) if on(im, x, 12 + k)]
        q.oval(44, 13, 1, 1, CRIM[3])
    skin, dk, br = FACE[4], FACE[1], INK if form == 1 else HAIR2[0]; brow = HAIR1[0] if form == 1 else hx('#7a3008')
    def eye(x, w, m):
        if m == 'open':
            q.line([(x, 22), (x + w, 22)], INK); q.line([(x, 23), (x + w, 23)], EY); q.line([(x, 24), (x + w, 24)], EY); q.line([(x + w - 2, 23), (x + w - 2, 24)], IR); q.line([(x + w - 1, 23), (x + w - 1, 24)], INK); q.line([(x + 1, 25), (x + w - 1, 25)], dk)
        elif m == 'laugh': # ^ ^
            c = x + w / 2; q.line([(x - .5, 25), (c - .5, 22)], INK); q.line([(c + .5, 22), (x + w + .5, 25)], INK)
        elif m == 'shut': q.line([(x, 24), (x + w, 24)], INK)
        elif m == 'glow':
            q.line([(x, 22), (x + w, 23)], INK); q.line([(x, 23), (x + w, 24)], hx('#fffbe0')); q.line([(x + 1, 24), (x + w, 25)], hx('#ffd04a'))
    m = {'': 'open', 'B': 'shut', 'L': 'laugh', 'S': 'laugh', 'N': 'open'}[kind] if form == 1 else {'': 'glow', 'B': 'shut', 'S': 'glow', 'L': 'glow'}[kind]
    eye(39, 5, m); eye(49, 3, m)
    if form == 1: up = 1 if kind and kind in 'LS' else -1 if kind == 'N' else 0; q.line([(39, 20 - up), (41, 18 - up), (44, 19 - up)], brow); q.line([(49, 19 - up), (52, 18 - up)], brow)
    else: q.line([(38, 18), (44, 21)], brow); q.line([(38, 19), (44, 22)], brow); q.line([(49, 21), (52, 19)], brow)
    if form == 1 and kind in ('', 'B'): # cười nhe răng
        q.poly([(42, 30), (51, 29), (49, 33), (45, 33)], WHITE[4], INK); q.line([(41, 29), (42, 30)], dk)
    elif kind == 'L' and form == 1: # haha
        q.poly([(41, 29), (51, 28), (50, 34), (46, 36), (43, 34)], hx('#7a1624'), INK); q.line([(43, 30), (50, 29)], WHITE[4]); q.line([(43, 31), (49, 30)], WHITE[3]); q.line([(45, 34), (48, 34)], hx('#e8625a'))
    elif kind in ('S', 'L'):
        q.poly([(43, 29), (50, 29), (50, 34), (44, 34)], hx('#7a1624'), INK); q.line([(44, 30), (49, 30)], WHITE[4])
    else: q.line([(44, 32), (49, 31)], dk); q.line([(45, 33), (48, 33)], FACE[3])
    if form == 1: [q.dot(x, 28, hx('#f08a6a')) for x in (38, 39, 40)]
    return im

# ---------- thân ----------
def torso1():
    im = solid(get('3', 'torso')); skin = tone(im.copy(), SKIN); P = im.load()
    cloth = tone(im.copy(), WHITE, gamma=1.6, eq=.75); C = cloth.load(); K = skin.load(); q = Pen(cloth)
    neck = lambda x, y: y < 38 or (abs(x - 43.5) < (46 - y) * .8 and y < 46)
    for y in range(N):
        for x in range(N):
            if neck(x - OX, y - OY) and C[x, y][3]: C[x, y] = K[x, y]
    for x in range(26, 60):
        for y in range(36, 80):
            if on(cloth, x, y) and not neck(x, y) and (neck(x, y - 1.5) or neck(x + 1.5, y) or neck(x - 1.5, y)): q.dot(x, y, ORANGE[2])
    for y in range(40, 78): # sọc cam bên hông
        xs = [x for x in range(24, 62) if on(cloth, x, y)]
        if xs: a, b = xs[0], xs[-1]; [q.dot(a + k, y, ORANGE[1 + k]) for k in (1, 2)]; [q.dot(b - k, y, ORANGE[4 - k]) for k in (1, 2)]
    cx, cy = 43, 56; [q.line([(cx + math.cos(a) * 5.5, cy + math.sin(a) * 5.5), (cx + math.cos(a) * 8, cy + math.sin(a) * 8)], ORANGE[2]) for a in [i * math.pi / 4 for i in range(8)]]; q.oval(cx, cy, 4, 4, ORANGE[3], ORANGE[1]); q.oval(cx - 1, cy - 1, 1.5, 1.5, GOLD[4]); return cloth
def torso2():
    im = solid(get('3', 'torso')); skin = tone(im.copy(), SKIN2).load(); au = tone(im.copy(), GOLD, gamma=1.6, eq=.8); C = au.load(); q = Pen(au)
    for y in range(N):
        for x in range(N):
            if y - OY < 37 and C[x, y][3]: C[x, y] = skin[x, y]
    for x in range(26, 60):
        if on(au, x, 37): q.dot(x, 37, INK); q.dot(x, 38, GOLD[4])
    q.poly([(27, 38), (35, 36), (43, 42), (53, 36), (58, 39), (57, 42), (52, 40), (43, 47), (34, 40), (28, 42)], CRIM[2]); q.line([(29, 39), (35, 38), (43, 44), (52, 38)], CRIM[4]) # khăn choàng
    q.oval(43, 47, 3, 3, GOLD[4], INK); q.oval(43, 47, 1, 1, CRIM[3]); # khoá mặt trời
    for x in range(26, 60):
        for k, c in ((0, INK), (1, CRIM[3]), (2, CRIM[2]), (3, INK)):
            if on(au, x, 71 + k): q.dot(x, 71 + k, c)
    q.oval(43, 73, 2, 2, GOLD[4], INK); return au
def shift(im, dx, dy=0): o = Image.new('RGBA', (N, N)); o.paste(im, (round(dx), round(dy))); return o
def band(im, a, b, w0, w1, R): # băng ngang chi: từ a (đầu khớp) tới b, đoạn w0..w1
    P = im.load(); dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy; L = math.sqrt(L2)
    for y in range(N):
        for x in range(N):
            if P[x, y][3] < 128: continue
            u = ((x - OX - a[0]) * dx + (y - OY - a[1]) * dy) / L2; v = ((x - OX - a[0]) * -dy + (y - OY - a[1]) * dx) / L
            if w0 <= u <= w1: e = min(u - w0, w1 - u) * L; P[x, y] = INK if e < .9 else pick(R, max(.05, min(.95, .55 - v * .09 + (.15 if e < 2 else 0))))
    return im
OUT = {}
J1 = {k: list(v) for k, v in F['3']['J'].items()}; J1['palm'] = [J1['wrF'][0] + 2, J1['wrF'][1] + 5]
def form1():
    o = {'torso': torso1()}; J = J1
    for n in ('upBm', 'foreBm', 'upFm', 'foreFm', 'hand', 'fistB', 'shinBm', 'shinFm'): o[n] = tone(solid(get('3', n)), SKIN[1:], gamma=.95)
    band(o['foreBm'], J['elB'], J['wrB'], .62, .95, WHITE); band(o['foreFm'], J['elF'], J['wrF'], .62, .95, WHITE)
    for s in 'BF':
        o['thigh' + s + 'm'] = tone(solid(get('3', f'thigh{s}m')), ORANGE); h, k = J['hip' + s], J['knee' + s]
        P = o['thigh' + s + 'm'].load(); sk = tone(solid(get('3', f'thigh{s}m')), SKIN[1:], gamma=.95).load(); q = Pen(o['thigh' + s + 'm'])
        for y in range(N):
            for x in range(N):
                Y = y - OY
                if P[x, y][3] and Y > k[1] - 8 + (x - OX - k[0]) * .15: P[x, y] = sk[x, y] if Y > k[1] - 6.6 + (x - OX - k[0]) * .15 else INK
                elif P[x, y][3] and Y > k[1] - 10.5 + (x - OX - k[0]) * .15: P[x, y] = WHITE[3]
        band(o['shin' + s + 'm'], J['knee' + s], J['ank' + s], .66, 1.4, WHITE)
        f = shift(solid(get('2', f'foot{s}m')), J['ank' + s][0] - F['2']['J']['ank' + s][0], J['ank' + s][1] - F['2']['J']['ank' + s][1] + (1 if s == 'B' else 0)); P = f.load()
        for y in range(N):
            for x in range(N):
                c = P[x, y]
                if c[3] and c[0] > 90 and c[1] < 90: P[x, y] = pick(WHITE, min(.99, (lum(c) - 40) / 65))
                elif c[3] and c[1] > 110: P[x, y] = ORANGE[3]
        ys = max(y for y in range(N) for x in range(N) if P[x, y][3]) - 1
        for x in range(N):
            if P[x, ys][3] and not ink(P[x, ys]): P[x, ys] = ORANGE[2]
        o['foot' + s + 'm'] = f
    o['pelvism'] = tone(solid(get('3', 'pelvism')), ORANGE)
    for k in ('', 'B', 'S', 'L', 'N'): o['head' + k] = head(k, 1)
    return o, J
def form2():
    T = F['2']['J']; J = {k: list(v) for k, v in T.items()}; dx = -2
    for k in ('shF', 'elF', 'wrF'): J[k][0] += dx
    J['shB'][0] = 28; J['palm'] = [J['wrF'][0] + 5, J['wrF'][1] - 1]; o = {'torso': shift(torso2(), 3, -1)}
    for n in ('upBm', 'foreBm', 'upFm', 'foreFm'):
        im = tone(solid(get('2', n)), SKIN2, gamma=1.5, eq=.6); o[n] = shift(im, dx if 'F' in n else 0)
    for n in ('hand', 'fistB'): o[n] = shift(tone(solid(get('3', n)), SKIN2), J['wrF'][0] - F['3']['J']['wrF'][0] + 3, J['wrF'][1] - F['3']['J']['wrF'][1] - 5)
    h2 = solid(get('2', 'hand')); o['hand'] = shift(tone(h2, SKIN2), dx); o['fistB'] = shift(tone(solid(get('2', 'fistB')), SKIN2), dx)
    for s in 'BF':
        band(o['fore' + s + 'm'], J['el' + s], J['wr' + s], .12, 1.05, GOLD); band(o['up' + s + 'm'], J['sh' + s], J['el' + s], -.7, .42, GOLD)
        t = tone(solid(get('2', f'thigh{s}m')), SKIN2, gamma=1.6, eq=.6); o['thigh' + s + 'm'] = t; sh = tone(solid(get('2', f'shin{s}m')), SKIN2); band(sh, J['knee' + s], J['ank' + s], .1, 1.5, GOLD); o['shin' + s + 'm'] = sh
        q = Pen(sh); a, b = J['knee' + s], J['ank' + s]; q.line([(a[0] + (b[0] - a[0]) * .25 + 2, a[1] + 6), (b[0] + 2, b[1] - 3)], GOLD[5])
        f = solid(get('2', f'foot{s}m')); P = f.load()
        for y in range(N):
            for x in range(N):
                c = P[x, y]
                if c[3] and not ink(c): P[x, y] = pick(GOLD if c[1] < 90 else CRIM, min(.95, (lum(c) - 40) / 75))
        o['foot' + s + 'm'] = f
    o['pelvism'] = tone(solid(get('2', 'pelvism')), CRIM)
    # váy giáp: các dải da đỏ viền vàng, nằm đè lên đùi trước
    sk = Image.new('RGBA', (N, N)); q = Pen(sk)
    for x0, x1, L, c in ((30, 36, 15, 1), (54, 60, 15, 2), (35, 41, 18, 2), (49, 55, 18, 3), (41, 49, 20, 3)):
        m = (x0 + x1) / 2; k = (m - 44) * .22; q.poly([(x0, 71), (x1, 71), (x1 + k, 71 + L - 3), (m + k, 71 + L), (x0 + k, 71 + L - 3)], CRIM[c]); q.line([(x0 + 1, 73), (x0 + 1 + k, 71 + L - 4)], CRIM[min(4, c + 1)]); q.line([(x0 + 1 + k, 71 + L - 4), (m + k, 71 + L - 2), (x1 - 1 + k, 71 + L - 4)], GOLD[3]); q.oval(m + k * .5, 78, 1, 1, GOLD[4])
    o['leaf'] = sk
    # áo choàng
    cp = Image.new('RGBA', (N, N)); q = Pen(cp); edge = [(33, 38), (24, 40), (14, 54), (6, 72), (0, 92), (3, 90), (5, 97), (10, 91), (14, 99), (18, 91), (23, 98), (27, 88), (33, 92), (38, 74), (40, 44)]
    q.poly(edge, CRIM[2]); q.poly([(28, 41), (22, 60), (16, 82), (12, 90), (20, 90), (27, 70), (32, 46)], CRIM[1], None); q.poly([(24, 42), (14, 58), (7, 76), (4, 88), (8, 88), (14, 70), (22, 50)], CRIM[3], None); q.poly([(36, 46), (33, 68), (29, 86), (33, 88), (37, 72), (39, 48)], CRIM[3], None)
    low = [(0, 91), (3, 89), (5, 96), (10, 90), (14, 98), (18, 90), (23, 97), (27, 87), (33, 91)]; q.line([(x, y - 1) for x, y in low], GOLD[3]); q.line([(x, y - 2) for x, y in low], GOLD[2]); o['cape'] = cp
    # giáo: cán đỏ sẫm quấn vàng, lưỡi mặt trời. Ảnh mẫu đặt nằm ngang, mũi chỉ ra trước
    X, Y = J['palm']; sp = Image.new('RGBA', (N, N)); q = Pen(sp); q.poly([(X - 52, Y - 1), (X + 38, Y - 1), (X + 38, Y + 1), (X - 52, Y + 1)], CRIM[2], INK); q.line([(X - 51, Y), (X + 37, Y)], CRIM[3])
    for k in (-50, -30, -10, 10, 30): q.poly([(X + k, Y - 2), (X + k + 3, Y - 2), (X + k + 3, Y + 2), (X + k, Y + 2)], GOLD[3])
    q.poly([(X - 60, Y), (X - 52, Y - 3), (X - 50, Y), (X - 52, Y + 3)], GOLD[3])
    def blade(q, hot):
        G = [CRIM[3], hx('#ff7a2a'), hx('#ffb04a'), hx('#fff0b0')] if hot else [GOLD[1], GOLD[3], GOLD[4], GOLD[5]]
        for s in (-1, 1): q.poly([(X + 38, Y + s * 2), (X + 34, Y + s * 11), (X + 44, Y + s * 6), (X + 46, Y + s * 2)], G[1]); q.line([(X + 39, Y + s * 4), (X + 36, Y + s * 9)], G[2])
        q.poly([(X + 40, Y), (X + 47, Y - 6), (X + 56, Y - 5), (X + 74, Y), (X + 56, Y + 5), (X + 47, Y + 6)], G[1]); q.poly([(X + 43, Y - 1), (X + 48, Y - 4), (X + 56, Y - 3), (X + 70, Y)], G[2], None); q.line([(X + 43, Y), (X + 72, Y)], G[3]); q.oval(X + 41, Y, 4, 4, G[2], INK); q.oval(X + 41, Y, 1.5, 1.5, G[3])
    blade(q, 0); o['axe'] = sp; h = Image.new('RGBA', (N, N)); blade(Pen(h), 1); o['rune'] = h
    for k in ('', 'B', 'S'): o['head' + k] = shift(head(k, 2), T['neck'][0] - F['3']['J']['neck'][0], 0)
    return o, J

def pack():
    A = {}; items = []
    for f, (o, J) in (('1', form1()), ('2', form2())):
        A[f] = J
        for n, im in o.items(): im = solid(im); bb = im.getbbox(); items.append((f, n, im.crop(bb), bb))
    items.sort(key=lambda i: -i[2].height); W = 512; x = y = 1; rh = 0; tab = {'1': {}, '2': {}}; pos = []
    for f, n, im, bb in items:
        if x + im.width + 1 > W: x = 1; y += rh + 1; rh = 0
        pos.append((im, x, y)); tab[f][n] = [x, y, im.width, im.height, bb[0] - OX, bb[1] - OY]; x += im.width + 1; rh = max(rh, im.height)
    sheet = Image.new('RGBA', (W, y + rh + 1)); [sheet.paste(im, (a, b)) for im, a, b in pos]
    r = lambda J: {k: [round(v[0], 1), round(v[1], 1)] for k, v in J.items()}
    forms = {'1': {'FX': F['3']['FX'], 'FY': 124, 'torso': 6, 'rel': 1, 'J': r(A['1']), 'tab': tab['1']}, '2': {'FX': F['2']['FX'], 'FY': 124, 'torso': 6, 'rel': 1, 'axA': 90, 'J': r(A['2']), 'tab': tab['2']}}
    b = io.BytesIO(); sheet.save(b, 'PNG', optimize=True); return forms, b.getvalue(), sheet
if __name__ == '__main__':
    forms, png, sheet = pack()
    p = D + '/../rig.js'; s = open(p, encoding='utf8').read(); a = s.index('/* <parts>'); b = s.index('/* </parts> */')
    s = s[:a] + '/* <parts> tờ mảnh và bảng vị trí, do src/build_apollo.py sinh ra, đừng sửa tay */\nconst FORMS = ' + json.dumps(forms, separators=(',', ':')) + ';\nconst IMG = new Image(); IMG.src = \'data:image/png;base64,' + base64.b64encode(png).decode() + "';\n" + s[b:]; open(p, 'w', encoding='utf8').write(s); print('rig.js', len(s) // 1024, 'KB', sheet.size)
    if len(sys.argv) > 1: Z = Image.new('RGBA', sheet.size, (90, 140, 110, 255)); Z.alpha_composite(sheet); Z.resize((Z.width * 4, Z.height * 4), 0).save(sys.argv[1])
