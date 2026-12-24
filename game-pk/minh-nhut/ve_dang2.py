# Dạng 2 của Hồ Bố: cắt mảnh từ ảnh mẫu src/mau_2.png (1 điểm ảnh mẫu = 1 điểm ảnh trong sân) rồi ghi vào <parts2> trong rig.js. Chạy: python3 -X utf8 ve_dang2.py
import base64, io, json, math, os, re
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
O = 0; MAU = Image.open(P('src', 'mau_3.png')).convert('RGB'); W0, H0 = MAU.size
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#0d0b14')
J = {'neck': [80, 61], 'pel': [78, 103], 'hipB': [69, 105], 'kneeB': [52, 127], 'ankB': [44, 147], 'hipF': [88, 105], 'kneeF': [104, 126], 'ankF': [113, 147],
     'shB': [63, 69], 'elB': [53, 80], 'wrB': [69, 77], 'shF': [92, 68], 'elF': [107, 74], 'wrF': [123, 66]}
F = {'FX': 78, 'FY': 158, 'torso': 0, 'rel': -1, 'out': 1, 'frontB': 1, 'J': J}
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
# ảnh mẫu Shang-Chi: áo khoác đỏ, quần đen, mười vòng sáng ở cẳng tay. Nền tím đêm và ô cửa sổ dính ở mép thì bóc.
def nenc(c):
    r, g, b = c; return b > r * 1.5 and lum(c) < 45 or b > 140 and r < 160 and g < 130
def cua(c): r, g, b = c; return nenc(c) or r > 200 and g > 170 and b < 120   # thêm ô cửa sổ vàng (không dùng cho tay: vòng cũng vàng)
def sang(q):
    r, g, b = C(q)
    if lum((r, g, b)) > 70: return (r, g, b, 255)
    f = lambda v: min(255, int(255 * (v / 255) ** .8)); return (f(r), f(g), f(b), 255)
def nen(p, bo=cua): return vung(p, bo)
quang = lambda c: nenc(c) or lum(c) < 50   # quầng tối quanh vòng tay
# ---- chân: quần đen
LB = nen([(62, 101), (78, 101), (80, 110), (75, 114), (70, 117), (64, 121), (59, 127), (55, 132), (53, 137), (50, 142), (49, 147.5), (40, 147.5), (40, 142), (42, 135), (43, 129), (45, 121), (49, 114), (55, 107)])
LF = nen([(77, 101), (93, 101), (100, 107), (106, 113), (110, 119), (112, 126), (113.5, 132), (116, 139), (118.5, 147.5), (107, 148), (105, 141), (102, 134), (100, 129), (96, 123), (90, 118), (84, 113), (79, 110)])
def quan(q): return sang(q) if lum(C(q)) < 90 else hx('#2b2933')
chi(LB, 'thighB', 'shinB', 'hipB', 'kneeB', 'ankB', 7.6, quan); chi(LF, 'thighF', 'shinF', 'hipF', 'kneeF', 'ankF', 7.6, quan)
im = new()
for y in range(97, 116):
    for x in range(60, 98):
        d = math.hypot(max(0, abs(x + .5 - 78.5) - 9), y + .5 - 105)
        if d < 7: im.putpixel((x, y), quan((x, y)) if (x, y) in LB | LF else hx('#25232d'))
put('pelvis', im); hai('pelvis')
FB = nen([(40, 145.5), (50, 145.5), (49.5, 150), (48, 154), (47, 157), (41, 158.5), (31, 158.5), (30, 155), (33, 152), (38, 150)])
FF = nen([(107, 146), (118.5, 145.5), (120, 150), (124, 152), (127, 155), (126.5, 158.5), (112, 158.5), (109, 156), (107.5, 152)])
def giay(q): r, g, b, _ = sang(q); return (r, g, b, 255)
put('footB', anh(FB, giay, vien(FB))); put('footF', anh(FF, giay, vien(FF))); hai('footB', 'footF'); i, x, y = OUT['footF']; OUT['footBrm'] = (i, x - 69, y)
# ---- tay (cắt trước để biết chỗ nào che thân)
AB = nen([(62, 62.5), (66.5, 64), (66, 72), (64, 77), (60, 82), (55, 85.5), (50, 84), (48.5, 79), (49.5, 74), (55, 68)], nenc)
FB_ = nen([(48.5, 76), (53, 73), (60, 72.5), (66, 74), (69.5, 73), (70.5, 81), (67, 85), (61, 88), (55, 88), (50, 85), (48, 80)], quang)
NAM = nen([(67, 72.5), (71.5, 70), (76, 70.5), (79.5, 74), (78.5, 79), (74, 81.5), (68, 80.5)], nenc)
# ---- áo khoác đỏ: chỗ bị tay sau và nắm tay che thì chép vải bên dưới lên
T_ = vung([(73, 59.5), (79, 63), (84, 60), (89, 61), (93, 63), (95.5, 68), (93.5, 74), (91.5, 80), (93, 88), (94, 96), (97.5, 101), (95, 104.5), (91, 101.5), (86, 99.5), (78, 100.5), (70, 99.5), (62.5, 104), (59, 102), (61.5, 98), (64, 92), (65, 86), (63, 76), (62, 69), (62.5, 63.5), (66, 61)])
def than(q):
    x, y = q
    if q in FB_ | NAM:  # vải khuất: đỏ sẫm, có đường khuy giữa
        base = hx('#b02c38') if (x + y) % 2 else hx('#9c2432')
        return hx('#2a1018') if 77 <= x <= 78 else base
    return sang(q)
put('torso', anh(T_, than, vien(T_)))
put('upB', anh(AB, sang, vien(AB))); put('foreB', anh(FB_, sang, vien(FB_))); hai('upB', 'foreB')  # khuỷu gập sát: chi() sẽ cắt mất cẳng tay, nên cắt hai khúc riêng
put('handB', anh(NAM, sang, vien(NAM)))
AF = nen([(90, 63), (96, 62), (101, 63.5), (107, 67.5), (110, 66.5), (116, 63), (123, 62.5), (127.5, 66), (127, 73.5), (121, 78), (113, 80.5), (107.5, 79), (102, 77), (96, 75), (91, 73)], quang)
chi(AF, 'upF', 'foreF', 'shF', 'elF', 'wrF', 6.2, sang)
M = nen([(120.5, 67), (121.5, 61), (125, 59.5), (125, 54), (129, 52.5), (133.5, 56), (135, 63.5), (132, 67.5), (128, 71), (123.5, 70.5)], nenc)
put('hand', anh(M, sang, vien(M)))
a = math.radians(math.degrees(math.atan2(J['wrF'][0] - J['elF'][0], J['wrF'][1] - J['elF'][1])) - math.degrees(math.atan2(J['wrB'][0] - J['elB'][0], J['wrB'][1] - J['elB'][1]))); im = new(); g_ = anh(NAM, sang, vien(NAM))  # nắm đấm tay sau xoay theo hướng cẳng tay trước (doll.js lấy hướng đó làm gốc)
for y in range(48, 92):
    for x in range(105, 142):
        dx, dy = x + .5 - J['wrF'][0], y + .5 - J['wrF'][1]; u, v = int(J['wrB'][0] + dx * math.cos(a) - dy * math.sin(a)), int(J['wrB'][1] + dx * math.sin(a) + dy * math.cos(a))
        c = g_.getpixel((u, v)) if 0 <= u < W0 and 0 <= v < H0 else (0, 0, 0, 0)
        if c[3]: im.putpixel((x, y), c)
put('fistB', im)
# ---- đầu, tai nghe và cổ
DAU = vung([(80, 28.5), (89, 29), (94, 33.5), (96.5, 40), (95.5, 45), (93.5, 47), (93.5, 54), (90.5, 58), (87, 61), (83, 62), (80, 63), (77, 62), (74.5, 57), (73.5, 54), (68, 53.5), (66.5, 49), (68, 45), (69.5, 43), (70, 37), (73, 33), (76, 30)], cua)
def dau(sua={}):
    def f(q):
        if q in sua: return hx(sua[q])
        r, g, b = C(q)
        if lum((r, g, b)) < 60 and r < g + 14: return (min(255, int(r * 1.3 + 8)), min(255, int(g * 1.25 + 7)), min(255, int(b * 1.2 + 8)), 255)
    return anh(DAU, f, vien(DAU))
o = lambda x0, y0, x1, y1, c: {(x, y): c for y in range(y0, y1) for x in range(x0, x1)}
MAT = {**o(80, 49, 84, 51, '#f3ece4'), **o(81, 49, 83, 51, '#1c1012'), **o(88, 49, 92, 51, '#f3ece4'), **o(89, 49, 91, 51, '#1c1012')}
DA = '#c89070'; put('head', dau(MAT)); put('headB', dau({**o(80, 49, 84, 51, DA), **o(88, 49, 92, 51, DA), **o(80, 50, 84, 51, '#4a2a20'), **o(88, 50, 92, 51, '#4a2a20')})); put('headS', dau({**MAT, **o(83, 55, 89, 59, DA), **o(84, 55, 89, 58, '#4a1a18'), **o(84, 55, 89, 56, '#f4efe8')}))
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

# ---- dạng 1 dùng chung mặt với dạng 2: chép ba đầu sang tờ mảnh dạng 1 (đặt theo cổ), chạy lại nhiều lần vẫn đúng
s = open(P('rig.js'), encoding='utf8').read()
m1 = re.search(r'const FORM1 = (\{.*?\});', s); F1 = json.loads(m1.group(1)); i1 = re.search(r"IMG1.src = 'data:image/png;base64,([^']+)'", s)
s1 = Image.open(io.BytesIO(base64.b64decode(i1.group(1)))).convert('RGBA'); cao = F1.setdefault('H1', s1.height); n1 = F1['J']['neck']
heads = [OUT[n] for n in ('head', 'headB', 'headS')]; m = Image.new('RGBA', (s1.width, cao + max(i.height for i, _, _ in heads) + 2), (0, 0, 0, 0)); m.paste(s1.crop((0, 0, s1.width, cao)), (0, 0)); X = 1
for n, (i, x, y) in zip(('head', 'headB', 'headS'), heads):
    m.paste(i, (X, cao + 1)); F1['tab'][n] = [X, cao + 1, i.width, i.height, round(n1[0] + x - J['neck'][0]), round(n1[1] + y - J['neck'][1])]; X += i.width + 1
buf = io.BytesIO(); m.save(buf, 'PNG'); s = s[:i1.start(1)] + base64.b64encode(buf.getvalue()).decode() + s[i1.end(1):]
s = s[:m1.start(1)] + json.dumps(F1, separators=(',', ':')) + s[m1.end(1):]
open(P('rig.js'), 'w', encoding='utf8').write(s)
