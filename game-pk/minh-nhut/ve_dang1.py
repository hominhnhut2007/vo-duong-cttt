# Dạng 1 của Hồ Bố: cắt mảnh từ ảnh mẫu src/mau_1.png (1 điểm ảnh mẫu = 1 điểm ảnh trong sân) rồi ghi vào <parts1> trong rig.js. Chạy: python3 -X utf8 ve_dang1.py
import base64, io, json, math, os, re
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
O = 8; m0 = Image.open(P('src', 'mau_1.png')).convert('RGB'); MAU = Image.new('RGB', (m0.width + 2 * O, m0.height + 2 * O)); MAU.paste(m0, (O, O)); W0, H0 = MAU.size  # nới lề vì bàn chân sát mép ảnh
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#120c18')
J0 = {'neck': [47.5, 38], 'pel': [44, 78], 'hipB': [32, 77], 'kneeB': [18.5, 92], 'ankB': [18, 108], 'hipF': [55, 77], 'kneeF': [65.5, 95], 'ankF': [70, 112],
      'shB': [25.5, 43], 'elB': [17.5, 54], 'wrB': [24.5, 64.5], 'shF': [59, 43.5], 'elF': [64.5, 57.5], 'wrF': [75.5, 61.8]}
J = {k: [x + O, y + O] for k, (x, y) in J0.items()}
F = {'FX': 44 + O, 'FY': 122.5 + O, 'torso': 5, 'rel': -1, 'out': 1, 'J': J}
new = lambda: Image.new('RGBA', (W0, H0), (0, 0, 0, 0))
def inside(p, X, Y):
    r = False
    for i in range(len(p)):
        (x0, y0), (x1, y1) = p[i], p[i - 1]
        if (y0 > Y) != (y1 > Y) and X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0: r = not r
    return r
near = lambda p: [(p[0] + a, p[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
C = lambda q: MAU.getpixel(q)
lum = lambda c: (c[0] * 3 + c[1] * 6 + c[2]) / 10
def vung(p, bo=None):  # các điểm trong đa giác; bo: màu nền dính ở mép thì bóc
    p = [(x + O, y + O) for x, y in p]; M = {(x, y) for y in range(H0) for x in range(W0) if inside(p, x + .5, y + .5)}
    while bo:
        B = {q for q in M if bo(C(q)) and any(n not in M for n in near(q))}
        if not B: break
        M -= B
    return M
toi = lambda c: lum(c) < 62                                   # viền và nền tối quanh quần áo trắng, da
def vien(M): return {n for q in M for n in near(q)} - M
def anh(M, sua=None, v=()):
    im = new()
    for q in v:
        if 0 <= q[0] < W0 and 0 <= q[1] < H0: im.putpixel(q, INK)
    for q in M: im.putpixel(q, (sua(q) if sua else None) or C(q) + (255,))
    return im
def bone(a, b, q):
    (ax, ay), (bx, by) = J[a], J[b]; L = math.hypot(bx - ax, by - ay); return ((q[0] + .5 - ax) * (bx - ax) + (q[1] + .5 - ay) * (by - ay)) / L, L
def tron(q, j, r): return math.hypot(q[0] + .5 - J[j][0], q[1] + .5 - J[j][1]) < r
OUT = {}
def put(n, im):
    b = im.getbbox(); OUT[n] = (im.crop(b), b[0], b[1])
def hai(*ns):
    for n in ns: OUT[n + 'm'] = OUT[n]
def chi(M, tren, duoi, a, b, c, r, sua=None):  # tách một chi ở khớp b, hai khúc chung hình tròn quanh khớp
    V = vien(M); T = lambda q: bone(b, c, q)[0] <= 0 or tron(q, b, r); U = lambda q: bone(a, b, q)[0] >= bone(a, b, q)[1] or tron(q, b, r)
    put(tren, anh({q for q in M if T(q)}, sua, {q for q in V if T(q)})); put(duoi, anh({q for q in M if U(q)}, sua, {q for q in V if U(q)})); hai(tren, duoi)
# ---- quần trắng thụng, chữ in dọc ống trước
LB = vung([(42, 76), (36, 75), (33, 72.5), (30, 70.5), (27, 70), (24, 70.5), (20, 74.5), (16, 78.5), (13, 81.5), (11.5, 85), (11, 92), (11, 98), (10, 99.5), (10.5, 105), (14, 107.5), (21, 109), (22, 106.5), (25, 105), (25, 100), (26, 96), (26, 90.5), (29, 88), (34, 85), (38, 83), (42, 83)], toi)
LF = vung([(41, 76), (47, 76), (50, 74), (54, 71.5), (60, 71.5), (62, 74), (64.5, 77), (67.5, 80), (70, 84), (71.5, 88), (73, 93), (74, 98), (74.5, 102), (76.5, 104), (76.5, 108), (75, 111), (73, 112.5), (66, 112.5), (63.5, 110), (61.5, 107), (61, 103), (59.5, 100), (58, 96), (57, 92), (54, 90), (50, 87), (46, 84), (41, 83)], toi)
chi(LB, 'thighB', 'shinB', 'hipB', 'kneeB', 'ankB', 8.6); chi(LF, 'thighF', 'shinF', 'hipF', 'kneeF', 'ankF', 8.6)
M = vung([(33, 74.5), (55, 74.5), (55, 80), (50, 83), (37, 83), (33, 80)]); im = anh({q for q in M if lum(C(q)) > 62}, None, set())
for y in range(68, 84):  # lưng quần kéo lên dưới áo, thân ngả tới trước thì không hở nền
    for x in range(30, 58):
        d = math.hypot(max(0, abs(x + .5 - 44) - 7), (y + .5 - 76) * .95)
        if d < 7 and not im.getpixel((x + O, y + O))[3]: im.putpixel((x + O, y + O), hx('#c4c1c9') if d < 6 else hx('#8f8b9a'))
put('pelvis', im); hai('pelvis')
# ---- dép quai ngang trắng, hở ngón
def dep(q):
    c = C(q); return hx('#e9e7e4') if lum(c) > 238 else None
FB = vung([(13, 106.5), (21, 107.5), (22, 111), (24, 112), (24, 115.5), (20, 118), (13, 119), (1, 119), (0, 118), (0, 115), (1.5, 113), (4, 111), (8, 109), (13, 109)], lambda c: lum(c) < 45); FF = vung([(66, 111.5), (75, 111), (76, 114), (81, 114), (83.5, 116.5), (86.5, 119), (88, 121), (88, 124), (86, 125), (74, 124.5), (68, 122.5), (64, 121), (64, 117), (66, 117)], lambda c: lum(c) < 45)
put('footB', anh(FB, dep, vien(FB))); put('footF', anh(FF, dep, vien(FF))); hai('footB', 'footF'); i, x, y = OUT['footF']; OUT['footBrm'] = (i, x - 52, y - 4)
# ---- áo thun đen: nâng nhẹ độ sáng cho nổi trên sân tối, mép trên bắt sáng
def vai(M):
    def f(q):
        r, g, b = C(q)
        if r > g + 14 and r > 104: return None                    # da
        if lum((r, g, b)) > 44 or r > g + 9: r, g, b = 25, 27, 26  # hạt nền, gấu quần dính ở mép
        k = 1.35; c = (min(255, int(r * k + 7)), min(255, int(g * k + 7)), min(255, int(b * k + 11)))
        if (q[0], q[1] - 1) not in M: c = (74, 77, 88)
        return c + (255,)
    return f
T_ = vung([(30, 36.5), (36, 36), (39, 36), (39.5, 32), (44, 33), (50, 37), (52, 39), (57, 39.5), (61, 42), (62, 46), (60, 52), (58.5, 58), (57, 62), (58, 67), (60, 71), (55, 73), (50, 75), (46, 76.3), (38, 76.3), (34, 74), (30, 72), (26.5, 70), (28, 64), (28.5, 60), (28.5, 52), (27, 46), (25, 42), (26, 38.5)])
def than(q):
    x, y = q[0] - O, q[1] - O
    if 39 <= x < 52 and y < 39 and y < 33 + (x - 40) * .62: return hx('#8a4d35')  # cằm thuộc mảnh đầu, dưới cằm là bóng cổ
    return vai(T_)(q)
put('torso', anh(T_, than, vien(T_)))
A = vung([(30, 37), (25, 38.5), (21.5, 41), (18.5, 45), (17, 49), (14.5, 51), (14, 55), (16, 58), (20, 61.5), (22, 66), (23.5, 69.5), (25.5, 69), (28, 65.5), (29, 62), (25.5, 61), (24, 58), (22, 55), (24, 56), (27, 55), (29, 51), (29.5, 44)])
A = {q for q in A if not (lum(C(q)) < 45 and q[1] - O > 56)}; U = {q for q in A if bone('elB', 'wrB', q)[0] <= 0 or tron(q, 'elB', 4.8)}; L_ = {q for q in A if C(q)[0] > C(q)[1] + 14 and (q[1] - O >= 53 or tron(q, 'elB', 4.8))}; tay = {q for q in L_ if bone('elB', 'wrB', q)[0] > bone('elB', 'wrB', q)[1] - 1}
put('upB', anh(U, vai(A), {q for q in vien(A) if bone('elB', 'wrB', q)[0] <= 0 or tron(q, 'elB', 5.4)})); put('foreB', anh(L_ - tay, None, {q for q in vien(L_) if bone('elB', 'wrB', q)[0] < 12 and (bone('shB', 'elB', q)[0] > bone('shB', 'elB', q)[1] - 1)})); put('handB', anh(tay, None, {q for q in vien(L_) if bone('elB', 'wrB', q)[0] >= 11})); hai('upB', 'foreB')
A = vung([(54, 39), (59, 40), (63, 43.5), (65, 48), (66.5, 50.5), (68.5, 53), (69.5, 55), (67, 56.5), (65, 58), (62.5, 60), (60, 58), (58, 53), (56.5, 46)]); K_ = vung([(61.5, 59), (65, 57), (68, 54.5), (69.5, 57), (74, 58.5), (76.5, 60), (76.5, 65), (69, 65.5), (65, 64.5), (62, 61.5)], toi)
B = {q for q in A if C(q)[0] <= C(q)[1] + 14} | {q for q in K_ if tron(q, 'elF', 4.6)}; put('upF', anh(B, vai(B), {q for q in vien(B) if bone('elF', 'wrF', q)[0] < 3})); put('foreF', anh(K_, None, {q for q in vien(K_) if q[0] - O < 76})); hai('upF', 'foreF')
H_ = vung([(75, 60), (77, 57.5), (78, 56.5), (81, 56.5), (82, 59.5), (85, 59.5), (85.5, 63), (83.5, 66), (81, 67.5), (77, 67.5), (75, 64.5)], lambda c: lum(c) < 45); put('hand', anh(H_, None, vien(H_))); OUT['fistB'] = OUT['hand']
# ---- đầu
DAU = vung([(34, 31.5), (32.5, 29), (32.5, 24), (34.5, 22), (36, 21), (35, 19.5), (34, 18), (33.5, 16), (35, 14.5), (37, 12.5), (40, 10.5), (43.5, 9), (53, 9), (56, 10.3), (58, 11.5), (60, 13.5), (61, 17), (60.7, 20), (59.5, 22), (60.2, 25), (60.2, 30), (58.5, 32), (57, 34), (55.5, 37), (53, 38.3), (49.5, 38.3), (46, 36.5), (43, 34), (40.5, 31), (38, 32.3), (35, 32.3)], lambda c: 44 < lum(c) < 64 and c[0] - c[2] < 26)
def dau(sua={}):
    def f(q):
        x, y = q[0] - O, q[1] - O
        if (x, y) in sua: return hx(sua[x, y])
        r, g, b = C(q)
        if lum((r, g, b)) < 40 and r < g + 12: return (min(255, int(r * 1.3 + 8)), min(255, int(g * 1.3 + 7)), min(255, int(b * 1.3 + 10)), 255)  # tóc
    return anh(DAU, f, vien(DAU))
o = lambda x0, y0, x1, y1, c: {(x, y): c for y in range(y0, y1) for x in range(x0, x1)}
DA = '#c48a60'; put('head', dau())
put('headB', dau({**o(45, 24, 50, 27, DA), **o(54, 24, 58, 27, DA), **o(45, 26, 50, 27, '#3a2018'), **o(54, 26, 58, 27, '#3a2018')}))
put('headS', dau({**o(48, 32, 55, 36, DA), **o(49, 32, 55, 36, '#4a1a18'), **o(49, 32, 55, 33, '#f4efe8'), **o(49, 36, 55, 37, '#b56a55')}))
# ---- phi tiêu cuối xích
K_ = vung([(80, 85), (85, 85), (86, 89.5), (88.5, 89.5), (88, 93), (84.5, 102), (83.5, 106), (82, 106), (81, 102), (78, 93), (77.5, 89.5), (80, 89.5)], lambda c: lum(c) < 78 or c[0] > c[2] + 12); put('phi', anh(K_, None, vien(K_)))
# ---- ảnh chọn võ sinh: ghép lại đúng dáng ảnh mẫu, thêm sợi xích, lật mặt sang trái như ảnh cũ
K2 = vung([(80.5, 66), (85.5, 66), (85.5, 86), (80.5, 86)]); K2 = {q for q in K2 if lum(C(q)) > 78 and C(q)[0] < C(q)[2] + 14}; vs = new()
for n in ('foreB', 'upB', 'handB', 'footB', 'shinB', 'thighB', 'pelvis', 'footF', 'shinF', 'thighF', 'torso', 'head'): vs.alpha_composite(OUT[n][0], OUT[n][1:])
vs.alpha_composite(anh(K2, None, vien(K2)))
for n in ('phi', 'upF', 'foreF', 'hand'): vs.alpha_composite(OUT[n][0], OUT[n][1:])
b = vs.getbbox(); vs = vs.crop(b).transpose(Image.FLIP_LEFT_RIGHT); vs.save(P('..', 'dau', 'assets', 'vs-nhut.png')); print('ảnh chọn', vs.size, 'tâm đầu', b[2] - (47 + O))
# ---- xếp tờ
X = Y = 1; H = 0; pos = {}; W = 300
for n in sorted(OUT, key=lambda n: -OUT[n][0].height):
    i = OUT[n][0]
    if id(i) in pos: continue
    if X + i.width + 1 > W: X = 1; Y += H + 1; H = 0
    pos[id(i)] = (X, Y); H = max(H, i.height); X += i.width + 1
sh = Image.new('RGBA', (W, Y + H + 1), (0, 0, 0, 0)); F['tab'] = {}
for n, (i, x, y) in OUT.items(): sh.paste(i, pos[id(i)]); F['tab'][n] = [*pos[id(i)], i.width, i.height, x, y]
sh.save('/tmp/dk/sheet1.png') if os.path.isdir('/tmp/dk') else None
buf = io.BytesIO(); sh.save(buf, 'PNG'); s = open(P('rig.js'), encoding='utf8').read()
khoi = '/* <parts1> dạng 1: tờ mảnh và bảng vị trí, sinh bởi ve_dang1.py, đừng sửa tay */\nconst FORM1 = ' + json.dumps(F, separators=(',', ':')) + ";\nconst IMG1 = new Image(); IMG1.src = 'data:image/png;base64," + base64.b64encode(buf.getvalue()).decode() + "';\n/* </parts1> */\n"
if '<parts1>' in s: a = s.index('/* <parts1>'); b = s.index('/* </parts1> */\n') + len('/* </parts1> */\n'); s = s[:a] + khoi + s[b:]
else: a = s.index('const $ = id'); s = s[:a] + khoi + s[a:]
open(P('rig.js'), 'w', encoding='utf8').write(s); print(sh.size, len(buf.getvalue()))
