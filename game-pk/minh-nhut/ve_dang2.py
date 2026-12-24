# Dạng 2 của Hồ Bố: cắt mảnh từ ảnh mẫu src/mau_2.png (1 điểm ảnh mẫu = 1 điểm ảnh trong sân) rồi ghi vào <parts2> trong rig.js. Chạy: python3 -X utf8 ve_dang2.py
import base64, io, json, math, os, re
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
O = 0; MAU = Image.open(P('src', 'mau_2.png')).convert('RGB'); W0, H0 = MAU.size
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#0d0b14')
J = {'neck': [89, 69], 'pel': [88, 107], 'hipB': [79, 109], 'kneeB': [77, 129], 'ankB': [74, 147], 'hipF': [97, 109], 'kneeF': [103, 125], 'ankF': [95, 142],
     'shB': [71.5, 73], 'elB': [70, 88], 'wrB': [71.5, 99.5], 'shF': [101, 74], 'elF': [107.5, 88.5], 'wrF': [115, 94]}
F = {'FX': 86, 'FY': 166, 'torso': 3, 'rel': -1, 'out': 1, 'J': J}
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
# ảnh mẫu tối, nâng sáng quần áo và giày cho nổi trên sân đêm; mép giáp nền tối thì bóc rồi kẻ viền lại
toi = lambda c: lum(c) < 21 or c[2] > c[0] * 2.2 and lum(c) < 26
def sang(q):
    r, g, b = C(q); f = lambda v, k: min(255, int((v / 255) ** .74 * 255 * k)); return (f(r, 1), f(g, 1), f(b, 1.03), 255)
def nen(p, bo=toi): return vung(p, bo)
# ---- chân: quần jean ống ôm
LB = nen([(75.5, 104), (90, 104), (90, 110), (88, 113), (86, 116), (85, 121), (83.5, 125), (82.5, 129), (82.5, 133), (80, 137), (78, 141), (77, 147.5), (70, 147.5), (70, 143), (69, 139), (69, 134), (70, 130), (70, 125), (71, 119), (71, 112), (74.5, 108)])
LF = nen([(87, 104), (104, 104), (104, 112), (106, 118), (107.5, 121), (107, 126), (105, 130), (103, 135), (101, 139), (98, 142.5), (91, 142.5), (90, 140), (90.5, 133), (93, 129), (94, 125), (93, 121), (91, 117), (88, 112)])
def quan(q): return sang(q) if lum(C(q)) < 120 else hx('#5a6c80')
chi(LB, 'thighB', 'shinB', 'hipB', 'kneeB', 'ankB', 6.6, quan); chi(LF, 'thighF', 'shinF', 'hipF', 'kneeF', 'ankF', 6.8, quan)
im = new()
for y in range(101, 116):
    for x in range(72, 105):
        d = math.hypot(max(0, abs(x + .5 - 88) - 8), y + .5 - 108)
        if d < 7: im.putpixel((x, y), quan((x, y)) if (x, y) in LB | LF else hx('#34455a'))
put('pelvis', im); hai('pelvis')
FB = nen([(70, 146.5), (77, 146.5), (78, 150), (78, 157), (76, 161), (74.5, 165), (67, 165), (66, 161), (66, 157), (68, 153), (70, 150)]); FF = nen([(90.5, 141), (97, 141), (98, 145), (98, 148.5), (101, 152), (103, 155), (103, 159), (100, 160.5), (96, 159.5), (92, 156), (89, 152), (86, 149.5), (87, 146), (89, 143.5)])
put('footB', anh(FB, sang, vien(FB))); put('footF', anh(FF, sang, vien(FF))); hai('footB', 'footF'); i, x, y = OUT['footF']; OUT['footBrm'] = (i, x - 21, y + 5)
# ---- áo khoác, cổ sơ mi trắng
T_ = vung([(72, 68), (76, 66), (81, 65.5), (82, 62), (86, 64), (95, 65), (96, 69), (99, 67.5), (102, 68), (104, 71), (102.5, 76), (102.5, 82), (101.5, 89), (102, 95), (104, 98), (104, 103), (100, 105), (94, 106.5), (82, 106.5), (76, 104), (75, 100), (74, 96), (73, 90), (73, 80), (72, 73)])
DAU = vung([(83, 60), (84, 62.5), (86, 65), (88, 67.5), (91, 69), (95, 69), (98, 66), (100.8, 63), (101.5, 58), (102, 55.5), (104, 53), (105, 50), (106, 47), (105, 43), (103, 40), (101, 37), (98.5, 37), (97.5, 35), (88.5, 35), (87, 36.5), (82.5, 37.5), (80, 40), (77.5, 43), (76, 48), (77.5, 52), (75.7, 53), (75, 56), (75.7, 60), (77, 61.2), (80, 61.2), (82, 60)])
def than(q):
    x, y = q; r, g, b = C(q)
    if 81 <= x < 97 and y < 71 and (r > b + 12 or q in DAU): return hx('#7d4a35') if q in DAU else (min(255, r + 10), g + 6, b + 6, 255)  # cổ: chỗ khuất sau cằm là bóng
    return sang(q)
put('torso', anh(T_, than, vien(T_)))
AB = nen([(74, 67.5), (71, 69.5), (68, 74), (66, 79), (65, 85), (65.5, 92), (67, 98), (69, 101), (74, 100.5), (74, 92), (74.5, 84), (75, 76)], lambda c: lum(c) < 17); chi(AB, 'upB', 'foreB', 'shB', 'elB', 'wrB', 4.8, lambda q: sang(q) if lum(C(q)) < 130 else hx('#5a5b6e'))
G_ = nen([(68.8, 100), (73, 100), (76, 101.5), (76, 105), (74, 107.5), (71, 107.5), (69, 104.5)], lambda c: lum(c) < 110); put('handB', anh(G_, None, vien(G_)))
AF = nen([(98.5, 69), (103, 69), (106, 73), (109, 79.5), (111, 86), (110.5, 88.5), (118, 89.5), (118, 97.5), (114, 97), (109, 94), (104, 92.5), (102, 88), (101, 80), (99, 75)], lambda c: lum(c) < 17 or lum(c) > 125)
def tayF(q):
    r, g, b, _ = sang(q); l = (r * 3 + g * 6 + b) / 10; return (int(l * .93), int(l * .97), min(255, int(l * 1.18)), 255) if q[0] > 107 and q[1] > 87 else (r, g, b, 255)  # bỏ ánh xanh của điện thoại in trên ống tay
chi(AF, 'upF', 'foreF', 'shF', 'elF', 'wrF', 5.4, tayF)
DT = vung([(117.6, 89), (124.4, 89), (124.4, 100), (117.6, 100)]); TAY = vung([(112.5, 90.5), (118, 90), (118, 98.5), (114.5, 97.5), (112.5, 95)]); M = DT | TAY
def dt(q):
    x, y = q
    if q not in DT: return hx('#d9dbe8') if y < 94 else hx('#a9adc4')                          # găng trắng như tay sau
    if x in (118, 123) or y in (89, 99): return hx('#1f4a5c')
    return hx('#ffffff') if x < 121 and y < 93 else hx('#a6f3ff') if x < 122 else hx('#62cfe6')
put('hand', anh(M, dt, vien(M)))
a = math.radians(math.degrees(math.atan2(J['wrF'][0] - J['elF'][0], J['wrF'][1] - J['elF'][1]))); im = new(); g_ = anh(G_, None, vien(G_))  # nắm tay sau xoay theo hướng cẳng tay trước (doll.js lấy hướng đó làm gốc)
for y in range(80, 112):
    for x in range(104, 132):
        dx, dy = x + .5 - J['wrF'][0], y + .5 - J['wrF'][1]; u, v = int(J['wrB'][0] + dx * math.cos(a) - dy * math.sin(a)), int(J['wrB'][1] + dx * math.sin(a) + dy * math.cos(a))
        c = g_.getpixel((u, v)) if 0 <= u < W0 and 0 <= v < H0 else (0, 0, 0, 0)
        if c[3]: im.putpixel((x, y), c)
put('fistB', im)
# ---- đầu
def dau(sua={}):
    def f(q):
        if q in sua: return hx(sua[q])
        r, g, b = C(q)
        if lum((r, g, b)) < 60 and r < g + 14: return (min(255, int(r * 1.35 + 8)), min(255, int(g * 1.3 + 7)), min(255, int(b * 1.3 + 10)), 255)
    return anh(DAU, f, vien(DAU))
o = lambda x0, y0, x1, y1, c: {(x, y): c for y in range(y0, y1) for x in range(x0, x1)}
MAT = {**o(88, 56, 92, 58, '#f3ece4'), **o(89, 56, 91, 58, '#1c1012'), (89, 56): '#6b4a3a', **o(97, 56, 100, 58, '#f3ece4'), **o(97, 56, 99, 58, '#1c1012'), (97, 56): '#6b4a3a'}  # mắt nét hơn bản nén jpeg
DA = '#d09c70'; put('head', dau(MAT)); put('headB', dau({**o(88, 55, 93, 58, DA), **o(96, 55, 100, 58, DA), **o(88, 57, 92, 58, '#4a2a20'), **o(97, 57, 100, 58, '#4a2a20')})); put('headS', dau({**MAT, **o(91, 63, 97, 67, DA), **o(92, 63, 97, 66, '#4a1a18'), **o(92, 63, 97, 64, '#f4efe8'), **o(92, 66, 97, 67, '#b56a55')}))
# ---- ảnh xem thử ghép lại
vs = new()
for n in ('upB', 'foreB', 'handB', 'footB', 'shinB', 'thighB', 'pelvis', 'footF', 'shinF', 'thighF', 'torso', 'head', 'upF', 'foreF', 'hand'): vs.alpha_composite(OUT[n][0], OUT[n][1:])
if os.path.isdir('/tmp/dk'): vs.crop(vs.getbbox()).save('/tmp/dk/vs2.png')
# ---- xếp tờ
X = Y = 1; H = 0; pos = {}; W = 300
for n in sorted(OUT, key=lambda n: -OUT[n][0].height):
    i = OUT[n][0]
    if id(i) in pos: continue
    if X + i.width + 1 > W: X = 1; Y += H + 1; H = 0
    pos[id(i)] = (X, Y); H = max(H, i.height); X += i.width + 1
sh = Image.new('RGBA', (W, Y + H + 1), (0, 0, 0, 0)); F['tab'] = {}
for n, (i, x, y) in OUT.items(): sh.paste(i, pos[id(i)]); F['tab'][n] = [*pos[id(i)], i.width, i.height, x, y]
sh.save('/tmp/dk/sheet2n.png') if os.path.isdir('/tmp/dk') else None
buf = io.BytesIO(); sh.save(buf, 'PNG'); s = open(P('rig.js'), encoding='utf8').read()
khoi = '/* <parts2> dạng 2: tờ mảnh và bảng vị trí, sinh bởi ve_dang2.py, đừng sửa tay */\nconst FORM2 = ' + json.dumps(F, separators=(',', ':')) + ";\nconst IMG2 = new Image(); IMG2.src = 'data:image/png;base64," + base64.b64encode(buf.getvalue()).decode() + "';\n/* </parts2> */\n"
if '<parts2>' in s: a = s.index('/* <parts2>'); b = s.index('/* </parts2> */\n') + len('/* </parts2> */\n'); s = s[:a] + khoi + s[b:]
else: a = s.index('const $ = id'); s = s[:a] + khoi + s[a:]
open(P('rig.js'), 'w', encoding='utf8').write(s); print(sh.size, len(buf.getvalue()))
