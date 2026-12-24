# Sinh ba tờ mảnh hình của Nguyên Nguyễn vào manh.js, mỗi dạng một tờ, cùng khớp và chiều dài đoạn:
#   1 võ phục trắng viền nước, tóc buộc; 2 giáp đen gai + đại kiếm; 3 võ phục rách, tóc cam, vết xước.
# Hình nền (tỉ lệ người, nếp vải) lấy từ tờ mảnh KhoaX dạng 1 rồi vẽ lại. Chạy: python3 -X utf8 build_manh.py [ảnh soi thử.png]
import re, base64, io, json, sys, os
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); RIG = open(D + '/../../khoa-x/rig.js', encoding='utf8').read()
IM = Image.open(io.BytesIO(base64.b64decode(re.search(r"IMG1.src='data:image/png;base64,([^']+)'", RIG).group(1)))).convert('RGBA')
S1 = json.loads(re.search(r'const SHEET=(\{.*?\});', RIG).group(1))
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#08080c')
ST = [hx(c) for c in ('#0c0d12', '#15171e', '#20232d', '#303542', '#4d5566', '#8b94a6')]   # thép đen
CL = [hx(c) for c in ('#0b0b10', '#121218', '#1a1a22', '#24242e')]                          # vải, da lót
RD = [hx(c) for c in ('#3d070b', '#8c0f16', '#e3222a', '#ff6a48', '#ffe2cc')]               # đỏ rực
SK = [hx(c) for c in ('#55281c', '#a8694a', '#d3966c', '#e9b48c', '#f7d3b0')]               # da
lum = lambda c: (c[0] * 3 + c[1] * 6 + c[2]) / 10
def part(n, pad=(0, 0, 0, 0)):
    x, y, w, h, px, py = S1[n]; o = Image.new('RGBA', (w + pad[0] + pad[2], h + pad[1] + pad[3])); o.paste(IM.crop((x, y, x + w, y + h)), pad[:2]); return o, px + pad[0], py + pad[1]
class Pen:
    def __init__(s, im, ox=0, oy=0): s.im, s.d, s.ox, s.oy = im, ImageDraw.Draw(im), ox, oy
    def pts(s, p): return [(round(x + s.ox), round(y + s.oy)) for x, y in p]
    def poly(s, p, c, o=INK): s.d.polygon(s.pts(p), fill=c, outline=o or c)
    def line(s, p, c): s.d.line(s.pts(p), fill=c)
    def dot(s, x, y, c): s.d.point((round(x + s.ox), round(y + s.oy)), fill=c)
def ol(im, col=INK, lit=30):   # nét viền tối quanh mảnh
    P = im.load(); A = []
    for y in range(im.height):
        for x in range(im.width):
            if P[x, y][3]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if 0 <= X < im.width and 0 <= Y < im.height and P[X, Y][3] and lum(P[X, Y]) > lit: A.append((x, y)); break
    for a in A: P[a] = col
def axes(w): L = (w[0] ** 2 + w[1] ** 2) ** .5; u = (w[0] / L, w[1] / L); return L, u, (u[1], -u[0])   # u: dọc cẳng tay, v: phía ngón cái

def ramp(R, v, a, b): return R[max(0, min(len(R) - 1, int((v - a) / (b - a) * len(R))))]
def kind(c):
    if c[3] < 128: return None
    r, gg, b, _ = c; l = lum(c)
    if r > 120 and r > b + 35: return 'skin'
    if r > 60 and r > b + 25: return 'skinD'
    if l > 120: return 'white'
    return 'ink' if l < 27 else 'cloth'
SHEETS = {}; OUT = {}
def put(n, im, px, py): OUT[n] = (im, px, py)
def b64(im): b = io.BytesIO(); im.save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()
def pack(key):
    names = sorted(OUT, key=lambda n: -OUT[n][0].height); W = 260; x = y = rh = 0; tab = {}
    for n in names:
        im, px, py = OUT[n]
        if x + im.width > W: x = 0; y += rh + 1; rh = 0
        tab[n] = [x, y, im.width, im.height, px, py]; x += im.width + 1; rh = max(rh, im.height)
    sheet = Image.new('RGBA', (W, y + rh))
    for n in names: sheet.paste(OUT[n][0], tuple(tab[n][:2]))
    SHEETS[key] = (tab, sheet); OUT.clear()

# ---------- dạng 1 và 3 ----------
def recolor(im, cloth, a=22, b=64, skin=None, ink=None, white=None):
    P = im.load()
    for y in range(im.height):
        for x in range(im.width):
            c = P[x, y]; k = kind(c)
            if not k: P[x, y] = (0, 0, 0, 0); continue
            l = lum(c)
            if k == 'ink': P[x, y] = ink or INK
            elif k == 'cloth': P[x, y] = ramp(cloth, l, a, b)
            elif k in ('skin', 'skinD'): P[x, y] = ramp(skin or SK, l, 40, 200)
            else: P[x, y] = ramp(white or cloth, l, 120, 250)
    return im
ROBE = [hx(c) for c in ('#6d8093', '#9fb2c1', '#c9d6df', '#e4ecf1', '#f8fbfc')]; RINK = hx('#2b3444')
AQ = [hx(c) for c in ('#1f5468', '#3b8ba3', '#73c3d3', '#b4e6ee')]
PANT = [hx(c) for c in ('#171c29', '#212839', '#2d374d', '#3c4963')]
HAIR = {1: [hx(c) for c in ('#120f18', '#211b2a', '#352c40', '#54465f', '#7d6a86')], 3: [hx(c) for c in ('#4a1c0c', '#9a4316', '#dd7426', '#f8a651', '#ffd79a')]}
def person(F):
    torn = F == 3; HR = HAIR[F]; TR = AQ if not torn else [hx(c) for c in ('#5a2114', '#8d3a1e', '#c25a2c', '#e89058')]; cloth = ROBE if not torn else [hx(c) for c in ('#5d6067', '#8c8f94', '#b5b5b3', '#d2cfc8', '#e6e2d8')]
    def scar(q, *L):
        for a, b in L: q.line([a, b], hx('#9c2b22')); q.dot(*a, hx('#d8584a'))
    for n in ('head', 'headS', 'headH', 'headG'):
        im, px, py = part(n, (16, 6, 6, 4)); P = im.load(); ox, oy = 16, 6; hairpx = []
        for y in range(im.height):
            for x in range(im.width):
                c = P[x, y]; k = kind(c); X, Y = x - ox, y - oy
                if not k: P[x, y] = (0, 0, 0, 0); continue
                eye = 22 <= Y <= 31 and 15 <= X <= 37
                if k in ('skin', 'skinD'): P[x, y] = ramp(SK, lum(c), 45, 205)
                elif c[1] > 200 and c[0] < 140: P[x, y] = RD[3]
                elif eye or Y > 30 or k == 'white': P[x, y] = c
                else: P[x, y] = ramp(HR, lum(c), 18, 70); hairpx.append((x, y))
        back = Image.new('RGBA', im.size); q = Pen(back, ox, oy)   # đuôi tóc buộc thấp sau gáy
        q.poly([(8, 20), (0, 20), (-7, 26), (-11, 36), (-9, 41), (-5, 37), (-3, 41), (1, 32), (9, 27)], HR[1]); q.line([(4, 22), (-3, 25), (-8, 34)], HR[3]); q.line([(3, 26), (-3, 32), (-4, 38)], HR[2])
        back.alpha_composite(im); im = back; q = Pen(im, ox, oy)
        if not torn: q.poly([(3, 19), (8, 18), (9, 26), (4, 27)], AQ[2], AQ[0]); q.line([(4, 20), (5, 26)], AQ[3])
        q.poly([(20, 6), (31, 5), (38, 11), (39, 21), (35, 17), (33, 23), (29, 16), (24, 22), (22, 16), (16, 25), (14, 17), (11, 29), (8, 20), (11, 9)], HR[2], HR[0])   # mái rẽ, tóc mai dài trước tai
        q.line([(13, 11), (12, 20)], HR[3]); q.line([(18, 9), (17, 18)], HR[3]); q.line([(26, 8), (25, 16)], HR[4]); q.line([(32, 8), (34, 14)], HR[3]); q.line([(22, 7), (29, 7)], HR[4])
        if torn:
            if n in ('head', 'headS'): [q.dot(x, y, hx('#ff7a2e')) for x, y in ((20, 27), (21, 27), (34, 27), (33, 27))]; q.dot(21, 26, hx('#ffd9a0'))
            scar(q, ((15, 33), (19, 35)), ((27, 36), (30, 34)))
        ol(im, HR[0]); put(n, im, 16 + ox, 40 + oy)
    im, px, py = part('torso', (4, 2, 4, 6)); recolor(im, cloth, ink=RINK, white=cloth); q = Pen(im, 4, 2)   # áo vạt chéo, đai lưng
    neck = part('torso', (4, 2, 4, 6))[0].load(); P = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if kind(neck[x, y]) in ('skin', 'skinD'): P[x, y] = ramp(SK, lum(neck[x, y]), 45, 205)
    q.poly([(8, 9), (14, 9), (20, 17), (27, 12), (33, 9), (36, 13), (36, 44), (6, 44), (5, 14)], cloth[3], None)
    q.poly([(13, 10), (20, 22), (28, 12), (24, 14), (18, 14)], SK[2], None); q.line([(14, 12), (20, 21)], SK[1])
    q.line([(9, 16), (10, 30), (8, 42)], cloth[1]); q.line([(33, 16), (32, 30), (34, 42)], cloth[1]); q.line([(16, 30), (20, 38)], cloth[1]); q.line([(27, 26), (24, 38)], cloth[2]); q.line([(12, 24), (13, 36)], cloth[2]); q.line([(29, 20), (30, 34)], cloth[4]); q.line([(14, 26), (15, 34)], cloth[4])
    q.poly([(30, 8), (34, 10), (17, 38), (13, 36)], TR[2], TR[0]); q.line([(31, 10), (16, 35)], TR[3]); q.poly([(9, 9), (13, 8), (22, 23), (19, 27)], TR[2], TR[0]); q.line([(11, 10), (20, 24)], TR[3])
    if torn:   # hở vai, hở sườn, chỉ tơi
        q.poly([(6, 12), (13, 12), (17, 22), (14, 27), (16, 31), (11, 30), (12, 25), (7, 24)], SK[2], SK[0]); q.line([(8, 14), (13, 16), (14, 21)], SK[3]); q.line([(9, 20), (13, 22)], SK[1])
        q.poly([(27, 29), (33, 27), (32, 32), (35, 35), (29, 38), (25, 34)], SK[2], SK[0]); q.line([(28, 32), (32, 30)], SK[3]); scar(q, ((9, 16), (13, 20)), ((28, 34), (31, 31)), ((23, 18), (25, 21)))
        P = im.load()
        for x, d in ((5, 3), (6, 2), (14, 2), (22, 3), (23, 2), (33, 3), (34, 3)): pass
    q.poly([(4, 42), (37, 42), (37, 49), (4, 49)], TR[1], TR[0]); q.line([(5, 43), (36, 43)], TR[2]); q.line([(5, 46), (36, 46)], TR[0]); q.poly([(26, 45), (31, 45), (33, 57), (28, 55), (26, 57)], TR[1], TR[0]); q.line([(28, 47), (29, 54)], TR[2]); q.poly([(23, 41), (30, 41), (30, 49), (23, 49)], TR[2], TR[0])
    ol(im, RINK, 45); put('torso', im, px, py)
    for n, s in (('upB', -1), ('upF', 1)):
        im, px, py = part(n, (3, 3, 3, 3)); bare = torn and n == 'upF'; recolor(im, SK[1:] if bare else cloth, ink=SK[0] if bare else RINK); q = Pen(im, px, py)
        if bare: q.poly([(-6 * s, -5), (2 * s, -8), (9 * s, -4), (11 * s, 3), (7 * s, 2), (6 * s, 6), (2 * s, 3), (0, 7), (-4 * s, 3)], cloth[2], RINK); q.line([(-3 * s, -4), (6 * s, -4)], cloth[4]); scar(q, ((8 * s, 9), (12 * s, 12)))
        else:
            q.line([(-3 * s, -5), (4 * s, -5), (8 * s, 1)], cloth[4])
            if torn: q.poly([(4 * s, 5), (9 * s, 7), (10 * s, 12), (5 * s, 11)], SK[2], SK[0]); scar(q, ((6 * s, 8), (8 * s, 10)))
        ol(im, SK[0] if bare else RINK, 45); put(n, im, px, py)
    for n, wrist in (('foreF', (12, -1)), ('foreB', (-3, 10))):   # cẳng tay: ống tay loe, ba kiểu bàn tay: '' nắm, 'o' chém, 'p' chưởng
        L, u, v = axes(wrist); src, px, py = part(n, (14, 14, 14, 14)); fist = src.copy(); P = src.load(); Q = fist.load()
        for y in range(src.height):
            for x in range(src.width):
                c = P[x, y]; a = (x - px) * u[0] + (y - py) * u[1]
                if c[3] and (a > L + 1 or (c[0] > c[2] + 25 and a > L - 5)): P[x, y] = (0, 0, 0, 0)
                else: Q[x, y] = (0, 0, 0, 0)
        recolor(src, SK[1:] if torn else cloth, ink=SK[0] if torn else RINK); recolor(fist, SK); q = Pen(src, px, py); at0 = lambda a, b: (u[0] * a + v[0] * b, u[1] * a + v[1] * b)
        if torn:   # cẳng tay trần quấn băng
            for a in (3, 6, 9): q.line([at0(a, -5), at0(a + 1, 5)], cloth[3]); q.line([at0(a + 1, -5), at0(a + 2, 5)], cloth[1])
            scar(q, (at0(1, 2), at0(3, 4)))
        else: q.poly([at0(L - 8, -6), at0(L + 1, -8), at0(L + 2, 7), at0(L - 7, 6)], cloth[3], RINK); q.line([at0(L, -7), at0(L + 1, 6)], TR[2]); q.line([at0(L - 1, -7), at0(L, 6)], TR[1]); q.line([at0(L - 6, 4), at0(L - 1, 5)], cloth[4])
        for suf in ('', 'o', 'p'):
            hand = Image.new('RGBA', src.size); q = Pen(hand, px, py); o = (u[0] * (L - 1), u[1] * (L - 1)); at = lambda a, b: (o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b)
            if suf == '': hand = fist.copy()
            elif suf == 'o':
                q.poly([at(-1, -4), at(7, -5), at(15, -4), at(18, -1), at(17, 3), at(8, 4), at(-1, 4)], SK[2], SK[0]); q.line([at(1, 3), at(15, 2)], SK[4]); q.line([at(1, 2), at(9, 2)], SK[3]); q.line([at(8, 0), at(16, 0)], SK[1]); q.line([at(8, -2), at(15, -2)], SK[1]); q.poly([at(2, 3), at(6, 8), at(9, 7), at(7, 3)], SK[3], SK[0])
            else:
                q.poly([at(-1, -5), at(5, -5), at(8, -2), at(8, 6), at(6, 14), at(3, 15), at(1, 6), at(-1, 4)], SK[2], SK[0]); q.line([at(7, -2), at(7, 6), at(6, 12)], SK[4]); q.line([at(6, -3), at(6, 5)], SK[3]); q.line([at(4, 7), at(4, 13)], SK[1]); q.poly([at(3, 0), at(9, 3), at(10, 6), at(6, 4)], SK[3], SK[0])
            hand.alpha_composite(src); ol(hand, RINK if not torn else SK[0], 45); bb = hand.getbbox(); put(n + suf, hand.crop(bb), px - bb[0], py - bb[1])
    for n, s in (('thL', -1), ('thR', 1)):
        im, px, py = part(n); recolor(im, PANT, 16, 46); q = Pen(im, px, py); q.line([(9 * s, 2), (14 * s, 13)], PANT[3])
        if torn and s > 0: q.poly([(8, 12), (14, 11), (16, 17), (10, 19)], SK[2], SK[0]); scar(q, ((10, 14), (13, 16)))
        put(n, im, px, py)
    for n, s in (('shL', -1), ('shR', 1)):
        im, px, py = part(n); recolor(im, PANT, 16, 46); q = Pen(im, px, py); q.line([(5 * s, 4), (7 * s, 16)], PANT[3])
        if torn and s < 0: q.poly([(-7, 7), (-1, 5), (0, 11), (-6, 13)], SK[2], SK[0])
        put(n, im, px, py)
    for n, s in (('ftL', -1), ('ftR', 1)): im, px, py = part(n); recolor(im, [hx(c) for c in ('#121318', '#1d1f28', '#2c303c')], 20, 80, white=[hx('#b9b6ac'), hx('#f1efe6')]); q = Pen(im, px, py); q.poly([(-3 * s, 0), (6 * s, 0), (4 * s, 5), (-2 * s, 5)], hx('#dfe5ea') if not torn else SK[2], None); put(n, im, px, py)   # giày vải đế trắng
person(1); pack(1); person(3); pack(3)

# ---------- dạng 2: giáp đen ----------
def plate(q, p, c=2, hi=None): q.poly(p, ST[c]); hi and q.line(hi, ST[4])
def head(n):   # mũ kín: gáy vuốt năm gai ra sau, khe mắt xếch rực đỏ, hàm sắt xẻ khe
    im = Image.new('RGBA', (74, 66)); ox, oy = 24, 17; q = Pen(im, ox, oy)
    for root, tip, w in (((8, 25), (-13, 27), 7), ((7, 18), (-19, 14), 9), ((10, 11), (-17, 0), 10), ((17, 6), (-6, -12), 10), ((26, 4), (10, -15), 8)):   # gai gáy
        dx, dy = tip[0] - root[0], tip[1] - root[1]; l = (dx * dx + dy * dy) ** .5; nx, ny = -dy / l * w / 2, dx / l * w / 2
        q.poly([(root[0] + nx, root[1] + ny), tip, (root[0] - nx, root[1] - ny)], ST[2]); q.line([(root[0] - nx * .5, root[1] - ny * .5), (root[0] + dx * .8, root[1] + dy * .8)], ST[4]); q.dot(*tip, ST[5])
    q.poly([(9, 38), (6, 29), (5, 18), (9, 9), (17, 4), (27, 3), (35, 8), (39, 17), (39, 27), (35, 36), (26, 42), (19, 42)], ST[2])           # vòm mũ
    q.poly([(9, 10), (17, 4), (27, 3), (35, 8), (38, 16), (30, 12), (20, 11), (12, 15)], ST[3], None); q.line([(12, 9), (18, 5), (27, 4), (34, 8)], ST[5]); q.line([(24, 5), (31, 11), (35, 20)], ST[1])
    q.poly([(6, 20), (13, 18), (16, 27), (14, 37), (8, 34)], ST[1]); q.line([(8, 21), (12, 20)], ST[4]); q.poly([(9, 30), (2, 37), (12, 36)], ST[3])   # má, gai má
    q.poly([(30, 14), (41, 19), (36, 23), (27, 21), (18, 20), (15, 16)], ST[3]); q.line([(16, 16), (29, 15), (39, 19)], ST[5])                 # sống trán chìa ra như lưỡi mày
    q.poly([(15, 20), (27, 23), (38, 23), (38, 29), (28, 30), (16, 27)], INK)                                                                # khe mắt
    q.poly([(17, 30), (28, 31), (38, 29), (36, 36), (27, 43), (20, 43), (15, 37)], ST[2]); q.line([(18, 31), (28, 32), (37, 30)], ST[4])        # hàm
    for a, b in (((20, 33), (21, 40)), ((24, 33), (24, 42)), ((28, 33), (27, 41)), ((32, 32), (30, 38))): q.line([a, b], INK)
    if n == 'headH': q.line([(18, 25), (23, 26)], RD[1]); q.line([(31, 26), (35, 26)], RD[1])
    else:
        for e in ([(17, 22), (24, 25), (24, 27), (19, 26)], [(31, 25), (37, 23), (36, 27), (31, 27)]): q.poly(e, RD[2], RD[1])
        q.line([(19, 24), (23, 26)], RD[3]); q.line([(32, 26), (35, 25)], RD[3]); q.dot(22, 25, RD[4]); q.dot(33, 25, RD[4])
        if n != 'head': q.poly([(18, 23), (24, 25), (23, 27)], RD[4], RD[3]); q.poly([(31, 26), (36, 24), (35, 27)], RD[4], RD[3]); q.line([(17, 22), (13, 19)], RD[2])
        if n == 'headS':
            for a, b in (((20, 34), (21, 40)), ((24, 34), (24, 41)), ((28, 34), (27, 40)), ((32, 33), (30, 37))): q.line([a, b], RD[2])
    ol(im); put(n, im, 16 + ox, 40 + oy)
for n in ('head', 'headS', 'headH', 'headG'): head(n)

im = Image.new('RGBA', (62, 66)); px, py = 20 + 9, 52 + 7; q = Pen(im, 9, 7)   # thân, cùng cỡ mảnh dạng 1 (42x52)
q.poly([(3, 14), (12, 5), (31, 5), (40, 15), (38, 32), (35, 50), (5, 50), (3, 34)], ST[1])
q.poly([(15, -1), (29, 0), (31, 9), (22, 15), (12, 9)], CL[2]); q.poly([(9, 8), (12, 1), (21, 13), (32, 1), (35, 8), (23, 19), (20, 19)], ST[3]); q.line([(12, 2), (21, 14), (32, 2)], ST[5])   # cổ giáp
q.poly([(5, 14), (12, 10), (20, 18), (20, 31), (10, 32), (5, 26)], ST[2]); q.poly([(23, 18), (32, 10), (39, 15), (37, 27), (32, 32), (23, 31)], ST[2]); q.line([(6, 14), (12, 11), (19, 18)], ST[4]); q.line([(24, 18), (32, 11), (38, 15)], ST[5])
q.line([(9, 18), (14, 22), (12, 28)], RD[1]); q.line([(34, 17), (30, 22), (33, 28)], RD[1]); q.dot(14, 22, RD[2]); q.dot(30, 22, RD[2])
for i, y in enumerate((31, 36, 41)): q.poly([(9 + i, y), (21, y + 3), (34 - i, y), (33 - i, y + 5), (21, y + 8), (10 + i, y + 5)], ST[2 if i % 2 else 3]); q.line([(10 + i, y + 1), (21, y + 4), (33 - i, y + 1)], ST[4])
q.poly([(5, 46), (36, 46), (38, 52), (31, 58), (27, 52), (21, 56), (15, 52), (10, 58), (3, 52)], ST[2]); q.line([(6, 47), (35, 47)], ST[5]); q.line([(21, 49), (21, 54)], RD[2])
ol(im); put('torso', im, px, py)

for n, s in (('upB', -1), ('upF', 1)):   # bắp tay + giáp vai ba gai
    src, px, py = part(n, (12, 14, 12, 3)); im = Image.new('RGBA', src.size); P, Q = src.load(), im.load()
    for y in range(im.height):
        for x in range(im.width):
            if P[x, y][3] > 127: Q[x, y] = CL[min(3, int(lum(P[x, y]) / 20))]
    q = Pen(im, px, py); k = 0 if s > 0 else -1
    q.poly([(1 * s, 8), (9 * s, 5), (14 * s, 12), (8 * s, 17)], ST[2 + k]); q.line([(8 * s, 6), (13 * s, 12)], ST[4 + k])
    for a, t, b in (((-5, -5), (-6, -15), (1, -8)), ((0, -8), (6, -19), (7, -6)), ((6, -6), (17, -11), (10, 0))): q.poly([(a[0] * s, a[1]), (t[0] * s, t[1]), (b[0] * s, b[1])], ST[3 + k]); q.line([(t[0] * s, t[1]), ((a[0] + b[0]) / 2 * s, (a[1] + b[1]) / 2)], ST[5 + k])
    q.poly([(-8 * s, -4), (-1 * s, -9), (7 * s, -7), (12 * s, 0), (9 * s, 7), (1 * s, 5), (-7 * s, 3)], ST[2 + k]); q.line([(-6 * s, -4), (-1 * s, -8), (6 * s, -6), (11 * s, 0)], ST[5 + k]); q.line([(-6 * s, 1), (1 * s, 3), (8 * s, 5)], RD[1]); q.dot(1 * s, 3, RD[2]); q.line([(-4 * s, -1), (2 * s, 0), (8 * s, 2)], ST[1])
    ol(im); put(n, im, px, py)
for n, wrist, near in (('foreF', (12, -1), 1), ('foreB', (-3, 10), 0)):   # cẳng tay: gai khuỷu, găng sắt
    L, u, v = axes(wrist); C = ST if near else [INK] + ST[:5]
    for suf in ('', 'o'):
        im = Image.new('RGBA', (90, 90)); q = Pen(im, 45, 45); at = lambda a, b: (u[0] * a + v[0] * b, u[1] * a + v[1] * b)
        q.poly([at(-5, -4), at(-5, 4), at(0, 6), at(4, 6), at(4, -6), at(0, -6)], CL[1])
        if suf:   # xoè để chụp
            q.poly([at(L - 2, -5), at(L + 6, -5), at(L + 7, 5), at(L - 2, 5)], C[3])
            for b0, b1, l in ((4, 9, 13), (1.5, 4, 16), (-1.5, -1, 16), (-4, -7, 13)): q.poly([at(L + 5, b0 - 1.6), at(L + 5, b0 + 1.6), at(L + l - 3, b1 + 1.2), at(L + l, b1 - 1), at(L + l - 4, b1 - 1.4)], C[3]); q.line([at(L + 6, b0), at(L + l - 1, b1)], C[5])
            q.poly([at(L, 5), at(L + 5, 12), at(L + 6, 5)], C[3])
        else:
            q.poly([at(L - 2, -6), at(L + 4, -7), at(L + 10, -5), at(L + 11, 0), at(L + 10, 6), at(L + 3, 7), at(L - 2, 6)], C[3]); q.line([at(L + 2, 6), at(L + 9, 5)], C[5])
            for b in (-3, 0, 3): q.line([at(L + 5, b), at(L + 10, b)], INK)
            for b in (-4, -1, 2, 5): q.dot(*at(L + 11, b), C[5])
        q.poly([at(0, -6), at(1, 8), at(L * .6, 7), at(L + 1, 6), at(L + 2, 0), at(L + 1, -6), at(L * .6, -7)], C[2]); q.poly([at(1, 7), at(-9, 13), at(7, 7)], C[3]); q.line([at(-8, 12), at(3, 8)], C[5]); q.poly([at(L * .5, 7), at(L * .3, 13), at(L, 6)], C[3])
        q.line([at(3, 5), at(L, 4)], C[5]); q.line([at(3, -1), at(L * .55, 1), at(L, -1)], RD[1]); q.dot(*at(L * .55, 1), RD[3 if near else 2])
        ol(im); bb = im.getbbox(); put(n + suf, im.crop(bb), 45 - bb[0], 45 - bb[1])
for n, s in (('thL', -1), ('thR', 1)):   # đùi: vải tối, giáp ngoài
    src, px, py = part(n, (4, 0, 4, 0)); im = Image.new('RGBA', src.size); P, Q = src.load(), im.load(); W = im.width
    for y in range(im.height):
        for x in range(W):
            if P[x, y][3] > 127: Q[x, y] = CL[min(3, max(0, int((lum(P[x, y]) - 8) / 12)))]
    q = Pen(im, px, py); q.poly([(1 * s, 1), (9 * s, -2), (17 * s, 8), (18 * s, 18), (11 * s, 15), (4 * s, 9)], ST[2]); q.line([(9 * s, -1), (16 * s, 8), (17 * s, 16)], ST[5]); q.line([(5 * s, 4), (12 * s, 13)], ST[1]); ol(im); put(n, im, px, py)
for n, s in (('shL', -1), ('shR', 1)):   # ống chân: gối nhọn, ốp ống
    src, px, py = part(n, (9, 9, 9, 1)); im = Image.new('RGBA', src.size); P, Q = src.load(), im.load()
    for y in range(im.height):
        for x in range(im.width):
            if P[x, y][3] > 127: Q[x, y] = CL[min(3, max(0, int((lum(P[x, y]) - 8) / 12)))]
    q = Pen(im, px, py); q.poly([(-2 * s, 5), (7 * s, 4), (10 * s, 19), (6 * s, 22), (0, 20)], ST[2]); q.line([(7 * s, 5), (9 * s, 18)], ST[5]); q.line([(3 * s, 8), (5 * s, 18)], RD[1])
    q.poly([(4 * s, -4), (15 * s, -9), (8 * s, 3)], ST[3]); q.line([(5 * s, -3), (14 * s, -8)], ST[5]); q.poly([(-6 * s, -4), (0, -8), (7 * s, -5), (9 * s, 1), (3 * s, 7), (-5 * s, 4)], ST[3]); q.line([(-4 * s, -4), (0, -7), (6 * s, -4), (8 * s, 1)], ST[5]); q.dot(2 * s, 0, RD[2]); q.dot(3 * s, 1, RD[2])
    ol(im); put(n, im, px, py)
for n, s in (('ftL', -1), ('ftR', 1)):   # giày sắt mũi nhọn
    x0, y0, w, h, px, py = S1[n]; im = Image.new('RGBA', (w + 12, h + 2)); px += 6; q = Pen(im, px, py); b = h - py - 1
    q.poly([(-6 * s, 0), (4 * s, -2), (9 * s, 3), (21 * s, b), (-7 * s, b), (-8 * s, 5)], ST[2]); q.poly([(3 * s, 0), (9 * s, 3), (12 * s, 7), (1 * s, 6)], ST[3], None); q.line([(4 * s, -1), (9 * s, 3), (19 * s, b - 1)], ST[5]); q.line([(-6 * s, b), (20 * s, b)], INK); q.line([(-4 * s, 6), (8 * s, 7)], ST[0]); q.poly([(-6 * s, 4), (-12 * s, 1), (-6 * s, 7)], ST[3])
    ol(im); put(n, im, px, py)

# ---------- đại kiếm: nằm ngang, mũi chỉ sang phải, điểm xoay ở chuôi (chỗ nắm tay trước) ----------
im = Image.new('RGBA', (176, 40)); cy = 20; q = Pen(im, 26, cy)
q.poly([(-24, -2), (12, -2), (12, 2), (-24, 2)], CL[2]); [q.line([(x, -2), (x + 2, 2)], ST[3]) for x in range(-20, 11, 4)]; q.poly([(-25, -4), (-20, -3), (-20, 3), (-25, 4)], ST[3])
q.poly([(14, -10), (30, -11), (52, -10), (55, -8), (60, -10), (128, -10), (134, -7), (148, 6), (140, 9), (88, 11), (84, 8), (79, 11), (30, 11), (14, 10)], ST[1])   # phiến lưỡi, hai chỗ mẻ
q.poly([(14, -9), (30, -10), (52, -9), (60, -9), (128, -9), (133, -6), (120, -3), (14, -3)], ST[2], None); q.line([(15, -9), (51, -9)], ST[4]); q.line([(60, -9), (128, -9), (146, 6)], ST[4]); q.line([(16, 9), (78, 10)], ST[0]); q.line([(89, 10), (140, 8)], ST[3])
q.line([(24, 1), (120, 1)], INK); q.line([(24, 2), (118, 2)], ST[0])
for p in ([(30, 1), (38, -2), (44, 3), (52, 0)], [(70, 2), (77, -3), (84, 1)], [(100, 0), (108, 4), (115, 1)]): q.line(p, RD[0])
q.poly([(9, -13), (15, -15), (18, -6), (18, 6), (15, 15), (9, 13), (12, 0)], ST[3]); q.line([(10, -12), (13, -1)], ST[5]); q.dot(15, 0, RD[2]); q.dot(15, 1, RD[2])
ol(im); bb = im.getbbox(); put('sword', im.crop(bb), 26 - bb[0], cy - bb[1])

pack(2)
if len(sys.argv) > 1:
    hs = [SHEETS[k][1] for k in (1, 3, 2)]; bg = Image.new('RGBA', (260, sum(h.height + 4 for h in hs)), (112, 122, 142, 255)); y = 0
    for h in hs: bg.alpha_composite(h, (0, y)); y += h.height + 4
    bg.resize((bg.width * 4, bg.height * 4), 0).save(sys.argv[1])
open(D + '/../manh.js', 'w', encoding='utf8').write('/* Mảnh hình ba dạng của Nguyên Nguyễn, do src/build_manh.py sinh ra, đừng sửa tay. tên: [x, y, rộng, cao, khớp x, khớp y] */\n' + ''.join(f"const SHEET{k} = {json.dumps(t, separators=(',', ':'))};\nconst IMG{k} = new Image(); IMG{k}.src = 'data:image/png;base64,{b64(im)}';\n" for k, (t, im) in sorted(SHEETS.items())))
print({k: v[1].size for k, v in SHEETS.items()})
