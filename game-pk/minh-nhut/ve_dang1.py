# Dạng 1 của Hồ Bố: cắt mảnh từ src/mau_4.png (ảnh mẫu mau_4_goc.webp thu về cỡ sân, kính và mắt tô lại cho gọn; 1 điểm = 1 điểm ảnh trong sân)
# rồi ghi <parts1> trong rig.js, chép ba đầu sang dạng 2 và xuất ảnh chọn võ sinh. Chạy: python -X utf8 ve_dang1.py
import base64, io, json, math, os, re
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
O = 8; m0 = Image.open(P('src', 'mau_4.png')).convert('RGB'); MAU = Image.new('RGB', (m0.width + 2 * O, m0.height + 2 * O), (43, 41, 63)); MAU.paste(m0, (O, O)); W0, H0 = MAU.size
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#120c18')
J0 = {'neck': [23.5, 31], 'pel': [25, 74], 'hipB': [17, 76], 'kneeB': [14.5, 95], 'ankB': [11, 114], 'hipF': [33, 76], 'kneeF': [33, 95], 'ankF': [32.5, 114],
      'shB': [9.5, 38], 'elB': [6.5, 55], 'wrB': [11, 71], 'shF': [37, 38], 'elF': [38.5, 55], 'wrF': [40, 71]}
J = {k: [x + O, y + O] for k, (x, y) in J0.items()}
F = {'FX': 25 + O, 'FY': 128 + O, 'torso': 0, 'rel': -1, 'out': 1, 'J': J}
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
def vien(M): return {n for q in M if lum(C(q)) > 36 for n in near(q)} - M  # ảnh mẫu đã có viền tối, chỉ kẻ thêm chỗ cắt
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
da = lambda c: c[0] > c[2] + 14 and c[0] > c[1] + 9 and c[0] > 60
nen = lambda c: c[2] > c[0] + 11 and lum(c) < 56   # trời đêm sau lưng
toi = lambda c: lum(c) < 98 and not da(c) and c[2] < c[0] + 40
# ---- quần jogger trắng, chữ dọc ống trước; chỗ cổ tay che thì tô vải
def vai_quan(q):
    c = C(q); return hx('#c4c2c8') if da(c) and q[0] < 15 + O or da(c) and q[1] < 74 + O else hx('#b5b1bd') if lum(c) < 45 and q[1] < 82 + O else None
LB = vung([(12, 68), (25, 71), (28, 79), (25, 83), (24, 88), (22, 95), (21, 101), (19.5, 110), (15, 115), (7, 115), (5, 110), (5, 103), (7.5, 92), (8, 80), (9, 71)], toi)
LF = vung([(24, 71), (38, 67), (41, 70), (41, 80), (40.5, 94), (39.5, 105), (39.5, 110), (36.5, 115), (28.5, 115), (25.5, 110), (25.5, 92), (24.5, 84), (26, 79)], toi)
chi(LB, 'thighB', 'shinB', 'hipB', 'kneeB', 'ankB', 7.6, vai_quan); chi(LF, 'thighF', 'shinF', 'hipF', 'kneeF', 'ankF', 7.6, vai_quan)
M = {q for q in LB | LF if q[1] < 82 + O}; im = anh(M, vai_quan, set())
for y in range(66, 84):  # lưng quần kéo lên dưới áo, thân ngả tới trước thì không hở nền
    for x in range(8, 42):
        d = math.hypot(max(0, abs(x + .5 - 25) - 8), y + .5 - 74)
        if d < 8 and not im.getpixel((x + O, y + O))[3]: im.putpixel((x + O, y + O), hx('#c4c1c9') if d < 7 else hx('#8f8b9a'))
put('pelvis', im); hai('pelvis')
# ---- dép quai ngang trắng, hở ngón
det = lambda c: lum(c) < 98 and not da(c)
FB = vung([(6, 114.5), (15.5, 114.5), (15.5, 119), (17, 123), (17, 127), (14, 130), (6, 130), (3, 127), (3, 122), (6, 118)], det); FF = vung([(27, 114), (36.5, 114), (37.5, 117), (41, 116), (46, 120), (49, 122.5), (49, 128), (38, 128), (30, 126), (25, 123.5), (25, 119)], det)
FB = {q for q in FB if q[1] >= 115 + O or da(C(q))}; FF = {q for q in FF if q[1] >= 115 + O or da(C(q))}
put('footB', anh(FB, None, vien(FB))); put('footF', anh(FF, None, vien(FF))); hai('footB', 'footF'); i, x, y = OUT['footF']; OUT['footBrm'] = (i, x - 21, y)
# ---- áo thun đen: nâng nhẹ độ sáng cho nổi trên sân tối
def ao(q):
    r, g, b = C(q)
    if da((r, g, b)) or lum((r, g, b)) > 80 or nen((r, g, b)): r, g, b = 43, 43, 46
    return (min(255, int(r * 1.12 + 4)), min(255, int(g * 1.12 + 4)), min(255, int(b * 1.12 + 5)), 255)
AB = {q for q in vung([(17, 31), (10, 32.5), (5, 36), (3, 43), (0.5, 49), (0.5, 52), (4, 53.5), (10, 55), (12, 54), (12, 41), (15, 38)], nen) if not da(C(q))}
AF = {q for q in vung([(33, 33), (37, 33.5), (40, 38), (41, 44), (43, 49), (42, 52.5), (36, 54), (36, 42)], nen) if not da(C(q))}
T_ = vung([(17.5, 31), (10, 34), (9, 38), (12, 42), (12, 70), (20, 72.5), (33, 72.5), (36.5, 69), (36.5, 42), (39, 38), (37, 34), (30, 31), (28, 35), (20, 35), (18, 32)], nen)
T_ = {q for q in T_ if not (lum(C(q)) > 80 and q[1] > 60 + O or da(C(q)) and q[1] < 40 + O)}
put('torso', anh(T_, ao, vien(T_)))
KB = {q for q in vung([(2.5, 51), (11, 51), (12, 56), (14, 66), (14.5, 72), (12, 75), (9, 75), (6, 66), (2.5, 60)]) if da(C(q))}; KF = {q for q in vung([(35, 52), (40, 52), (42, 56), (42, 72), (38, 72), (36, 60)]) if da(C(q))}
def tay(s, A, K):  # ống áo và cẳng tay
    A0, A = A, {q for q in A if bone('sh' + s, 'el' + s, q)[0] > 0 or tron(q, 'sh' + s, 6.6)}; M = A | {q for q in K if tron(q, 'el' + s, 3.4)}  # bộ cử động: đầu vai bo tròn quanh khớp
    put('up' + s + 'm', anh(M, lambda q: ao(q) if q in A else None, vien(M))); A = A0
    f = lambda V: anh(A | {q for q in K if tron(q, 'el' + s, 3.4)}, lambda q: ao(q) if q in A else None, V)
    put('up' + s, f(vien(A) - T_)); put('fore' + s, anh(K, None, vien(K)))
tay('B', AB, KB); tay('F', AF, KF); hai('foreB')
def keo(n, j, e, lat):  # tay trước trong ảnh bị thân che chỉ còn một dải: lúc cử động thì mượn tay sau, xô ngang từng hàng cho hợp hướng
    i, x0, y0 = OUT[n]; (ax, ay), (bx, by), (cx, cy), (dx, dy) = J[j + 'B'], J[e + 'B'], J[j + 'F'], J[e + 'F']; im = new()
    for y in range(i.height):
        k = (y + y0 + .5 - ay) / (by - ay); u, v = ax + (bx - ax) * k, cx + (dx - cx) * k
        for x in range(i.width):
            c = i.getpixel((x, y)); X = math.floor(v - (x + x0 + .5 - u) if lat else v + x + x0 + .5 - u); Y = round(y + y0 + cy - ay)
            if c[3] and 0 <= X < W0: im.putpixel((X, Y), c)
    return im
put('upFm', keo('upBm', 'sh', 'el', 1)); put('foreFm', keo('foreB', 'el', 'wr', 0))
# ---- nắm đấm (ảnh mẫu đút tay túi quần): vẽ theo màu da mẫu, tay buông thẳng xuống, ngón cái quay ra trước
NAM = ['..iiiiii..', '.iLLLLLMi.', '.iLLLLLLMi', 'iLLLLLDDMi', 'iLLLLDLLMi', 'iLLLLDMMi.', 'iLDLDLDMi.', 'iMDMDMDi..', '.iiiiiii..']
MAU_DA = {'i': '#3a1a1c', 'L': '#e2a97f', 'M': '#c9805f', 'D': '#9a5540'}
def nam(j):
    im = new()
    for y, h in enumerate(NAM):
        for x, c in enumerate(h):
            if c != '.': im.putpixel((int(J[j][0]) - 5 + x, int(J[j][1]) - 2 + y), hx(MAU_DA[c]))
    return im
put('hand', nam('wrF')); OUT['fistB'] = OUT['hand']; put('handB', nam('wrB'))
# ---- đầu, tai nghe và cổ
DAU = vung([(9, 0), (41, 0), (41, 27), (34, 30), (30, 34), (29, 36), (20, 36), (17.5, 33), (17, 29), (9, 26)], nen); DAU = {q for q in DAU if q[1] < 29 + O or da(C(q))}
while True:  # đốm nền sót quanh tóc
    B = {q for q in DAU if sum(n in DAU for n in near(q)) < 2}
    if not B: break
    DAU -= B
def dau(sua={}):
    def f(q):
        x, y = q[0] - O, q[1] - O
        if (x, y) in sua: return hx(sua[x, y])
        r, g, b = C(q)
        if lum((r, g, b)) < 62 and not da((r, g, b)) and y < 29: return (min(255, int(r * 1.2 + 6)), min(255, int(g * 1.2 + 5)), min(255, int(b * 1.2 + 6)), 255)  # tóc
    return anh(DAU, f, vien(DAU))
o = lambda x0, y0, x1, y1, c: {(x, y): c for y in range(y0, y1) for x in range(x0, x1)}
DA = '#e2a97f'; put('head', dau())
put('headB', dau({**o(22, 18, 26, 21, DA), **o(30, 18, 34, 21, DA), **o(22, 19, 26, 20, '#6a3a32'), **o(30, 19, 34, 20, '#6a3a32')}))
put('headS', dau({**o(25, 24, 31, 28, DA), **o(26, 24, 31, 28, '#4a1a18'), **o(26, 24, 31, 25, '#f4efe8'), **o(27, 27, 30, 28, '#b56a55')}))
OUT['phi'] = (Image.open(P('src', 'phi.png')).convert('RGBA'), 0, 0)  # phi tiêu cuối xích
# ---- ảnh chọn võ sinh: đúng dáng ảnh mẫu, lật mặt sang trái như ảnh cũ
vs = new()
for n in ('footB', 'shinB', 'thighB', 'footF', 'shinF', 'thighF', 'pelvis', 'torso', 'upF', 'foreF', 'foreB', 'upB', 'head'): vs.alpha_composite(OUT[n][0], OUT[n][1:])
b = vs.getbbox(); vs = vs.crop(b); vs.transpose(Image.FLIP_LEFT_RIGHT).save(P('..', 'dau', 'assets', 'vs-nhut.png')); print('ảnh chọn', vs.size, 'tâm đầu', b[2] - (25 + O), 'ô đầu', OUT['head'][1] - O, OUT['head'][2] - O)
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

# ---- dạng 2 dùng chung mặt với dạng 1: chép ba đầu sang tờ mảnh dạng 2 (đặt theo cổ), chạy lại nhiều lần vẫn đúng
s = open(P('rig.js'), encoding='utf8').read()
m2 = re.search(r'const FORM2 = (\{.*?\});', s); F2 = json.loads(m2.group(1)); i2 = re.search(r"IMG2.src = 'data:image/png;base64,([^']+)'", s)
s2 = Image.open(io.BytesIO(base64.b64decode(i2.group(1)))).convert('RGBA'); cao = F2.setdefault('H2', s2.height); n2 = F2['J']['neck']; ba = [OUT[n] for n in ('head', 'headB', 'headS')]
m = Image.new('RGBA', (s2.width, cao + max(i.height for i, _, _ in ba) + 2), (0, 0, 0, 0)); m.paste(s2.crop((0, 0, s2.width, cao)), (0, 0)); X = 1
for n, (i, x, y) in zip(('head', 'headB', 'headS'), ba):
    m.paste(i, (X, cao + 1)); F2['tab'][n] = [X, cao + 1, i.width, i.height, round(n2[0] + x - J['neck'][0]), round(n2[1] + y - J['neck'][1])]; X += i.width + 1
buf = io.BytesIO(); m.save(buf, 'PNG'); s = s[:i2.start(1)] + base64.b64encode(buf.getvalue()).decode() + s[i2.end(1):]
s = s[:m2.start(1)] + json.dumps(F2, separators=(',', ':')) + s[m2.end(1):]
open(P('rig.js'), 'w', encoding='utf8').write(s)
