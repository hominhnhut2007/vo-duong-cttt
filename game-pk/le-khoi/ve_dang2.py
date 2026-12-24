# Dạng 2 của Lê Khôi (Lôi Thần): cắt mảnh từ ảnh mẫu src/mau_loi_than.png (1 điểm ảnh mẫu = 1 điểm ảnh trong sân) rồi ghi vào <parts2> trong rig.js.
# Gậy vàng hai đầu chày kim cương vẽ ở đây; tóc bện, vòng trống, mắt loé vẽ động trong rig.js. Chạy: python3 -X utf8 ve_dang2.py
import base64, io, json, math, os, re
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
s = open(P('rig.js'), encoding='utf8').read()
m = re.search(r"const FORM2 = (\{.*?\});\nconst IMG2 = new Image\(\); IMG2\.src = 'data:image/png;base64,([^']+)'", s, re.S)
MAU = Image.open(P('src', 'mau_loi_than.png')).convert('RGB'); W0, H0 = MAU.size
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = hx('#0f1428'); PANT = [hx(c) for c in ('#38507f', '#2f447a', '#242f5c', '#171f42')]
J = {'neck': [83, 97], 'pel': [82, 129], 'hipB': [70, 132], 'kneeB': [59, 153], 'ankB': [58, 173], 'hipF': [93, 132], 'kneeF': [110, 154], 'ankF': [115, 176],
     'shB': [65, 102], 'elB': [60, 112], 'wrB': [54.5, 121.5], 'shF': [101, 104], 'elF': [101, 121], 'wrF': [110, 124.5], 'palm': [117.4, 124]}
F = {'FX': 86, 'FY': 187, 'torso': 4, 'rel': -1, 'out': 1, 'axA': 158.5, 'J': J, 'mid': 14}
new = lambda: Image.new('RGBA', (W0, H0), (0, 0, 0, 0))
def inside(p, X, Y):
    r = False
    for i in range(len(p)):
        (x0, y0), (x1, y1) = p[i], p[i - 1]
        if (y0 > Y) != (y1 > Y) and X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0: r = not r
    return r
def nen(c):  # màu hào quang, tia điện, sàn: không thuộc về người
    r, g, b = c[:3]; return (b >= 138 and b - r > 45) or (g > 150 and b > r + 12)
near = lambda p: [(p[0] + a, p[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
def vung(p, giu=False):  # các điểm trong đa giác, bóc lớp nền dính ở mép
    M = {(x, y) for y in range(H0) for x in range(W0) if inside(p, x + .5, y + .5)}
    while not giu:
        bo = {q for q in M if nen(MAU.getpixel(q)) and any(n not in M for n in near(q))}
        if not bo: break
        M -= bo
    return M
def anh(M, mau={}):
    im = new()
    for q in M: im.putpixel(q, mau.get(q) or MAU.getpixel(q) + (255,))
    return im
def bone(a, b, q):
    (ax, ay), (bx, by) = J[a], J[b]; L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L; px, py = q[0] + .5 - ax, q[1] + .5 - ay
    return px * ux + py * uy, px * -uy + py * ux, L, ux, uy
tron = lambda j, r: {(x, y) for y in range(H0) for x in range(W0) if math.hypot(x + .5 - J[j][0], y + .5 - J[j][1]) < r}
OUT = {}
def put(n, im):
    b = im.getbbox(); OUT[n] = (im.crop(b), b[0], b[1])
def hai(*ns):
    for n in ns: OUT[n + 'm'] = OUT[n]
# ---- chân: chia ở gối, hai khúc chung một hình tròn quanh khớp nên gập không hở
LB = vung([(77, 129), (69, 129), (66, 133), (61, 137), (57, 137), (53, 142), (51, 148), (49, 153), (48, 160), (48, 165), (50, 169), (53, 171), (54, 174), (63, 174), (64, 170), (67, 169), (70, 165), (70, 155), (75, 150), (81, 147), (82, 133)])
LF = vung([(86, 129), (94, 129), (97, 131), (103, 137), (108, 140), (113, 143), (114, 149), (117, 153), (120, 159), (122, 163), (120, 170), (118, 174), (117, 176), (109, 176), (105, 173), (101, 170), (100, 165), (98, 160), (96, 156), (90, 153), (84, 149), (84, 135)], True)
va = {}  # chân trước bị cây gậy che: vá bằng điểm ảnh cùng chỗ của chân sau, lật gương theo xương
gx = lambda y: 117.4 - (y + .5 - 124) * .394
for q in LF:
    c = MAU.getpixel(q); che = abs(q[0] + .5 - gx(q[1])) < 4.6 or nen(c) or (c[0] > 150 and c[1] > 140)
    if any(n not in LF for n in near(q)) and (che or nen(c)): va[q] = INK; continue
    if not che: continue
    t1 = bone('kneeF', 'ankF', q); A, B, A2, B2 = ('kneeF', 'ankF', 'kneeB', 'ankB') if t1[0] > 0 else ('hipF', 'kneeF', 'hipB', 'kneeB')
    t, w, L, _, _ = bone(A, B, q); _, _, L2, ux, uy = bone(A2, B2, (0, 0)); t *= L2 / L; w = -w; r = (int(J[A2][0] + ux * t - uy * w), int(J[A2][1] + uy * t + ux * w)); c = MAU.getpixel(r) if r in LB else None
    va[q] = c + (255,) if c and c[2] > c[0] + 14 else PANT[1 if (q[0] + q[1]) % 7 else 2]
vb = {}  # vạt đai đen là mảnh riêng, dưới nó là vải quần
for M, mau in ((LB, vb), (LF, va)):
    for q in M:
        r, g, b = MAU.getpixel(q)
        if 73 < q[0] < 91 and b - r < 22 and q not in mau: mau[q] = PANT[1 if (q[0] * 2 + q[1]) % 9 else 2]
for S, M, mau in (('B', LB, vb), ('F', LF, va)):
    k = tron('knee' + S, 10.5); put('thigh' + S, anh({q for q in M if bone('knee' + S, 'ank' + S, q)[0] <= 0 or q in k}, mau)); put('shin' + S, anh({q for q in M if bone('hip' + S, 'knee' + S, q)[0] >= bone('hip' + S, 'knee' + S, q)[2] or q in k}, mau)); hai('thigh' + S, 'shin' + S)
im = new()
for y in range(125, 146):
    for x in range(62, 103):
        d = math.hypot(max(0, abs(x + .5 - 82) - 8), y + .5 - 134)
        if d < 8: im.putpixel((x, y), PANT[2 if d < 6 else 3])
put('pelvis', im); hai('pelvis')
put('footB', anh(vung([(53, 173), (63, 173), (65, 180), (62, 184), (55, 186.5), (49, 186), (43, 184), (43, 180.5), (47, 178), (52, 173)]))); put('footF', anh(vung([(109, 175), (119, 174), (122, 178), (127, 181), (130, 185), (127, 188.5), (120, 189.5), (114, 187), (108, 184.5), (108, 179)]))); hai('footB', 'footF')
i, x, y = OUT['footF']; OUT['footBrm'] = (i, x - 57, y - 3)
# ---- tay trần, băng cổ tay đen
c = tron('elB', 6.4); T_ = vung([(61, 101), (63, 98), (67, 97.5), (70, 102), (70.5, 109), (67, 117), (63, 121), (60, 125), (54, 125), (50, 121), (52, 116), (57, 109)])
put('upB', anh({q for q in T_ if bone('elB', 'wrB', q)[0] <= 0 or q in c})); put('foreB', anh({q for q in T_ if bone('elB', 'wrB', q)[0] >= 0 or q in c})); hai('upB', 'foreB')
c = tron('elF', 6.8); T_ = vung([(98.5, 101), (102, 100), (105.5, 104), (105.5, 112), (107, 118), (112, 118.5), (112, 129), (104, 129), (99, 127), (95, 122), (96, 114), (98.5, 108)])
put('upF', anh({q for q in T_ if q[1] < 121 and q[0] < 108 or q in c})); put('foreF', anh({q for q in T_ if q[0] >= 101 and q[1] >= 117 or q in c})); hai('upF', 'foreF')
put('handB', anh(vung([(47, 122), (50, 120.5), (56, 122), (58, 126), (57, 131), (54, 134), (48, 134), (45.5, 131), (45.5, 126)])))
put('hand', anh(vung([(111.5, 119), (114, 117), (118, 117), (120, 119), (124, 120), (126, 124), (123, 129.5), (118, 131.5), (112.5, 129.5), (111, 124)]))); OUT['fistB'] = OUT['hand']
# ---- thân, vạt đai
T_ = vung([(63.5, 98), (70, 95), (75, 93), (80, 91), (96, 96.5), (99.5, 99), (102, 101.5), (99.5, 104), (99.5, 110), (97, 116), (95.5, 122), (95, 126), (94, 131), (69.5, 131), (68.5, 126), (68.5, 121), (67, 117), (70, 110), (69, 103), (67, 99)])
bong = {q: hx('#8a5a44') if q[1] < 95 else hx('#a87258') for q in T_ if 78 < q[0] < 97 and q[1] < 99 and sum(MAU.getpixel(q)) > 190}  # cằm thuộc mảnh đầu, dưới cằm là bóng cổ
put('torso', anh(T_, bong)); put('leaf', anh(vung([(76, 129), (89, 129), (90.5, 137), (89.5, 146), (86, 149), (84, 147), (80, 147), (78, 149), (74, 145), (75, 137)])))
# ---- đầu
DAU = vung([(75.5, 73), (77, 68), (79, 65), (82, 62.6), (94, 62.6), (98, 65), (101, 70), (103, 75), (103, 80), (101, 83), (101, 90), (98, 95), (96, 98), (94, 99.5), (88, 99), (84, 95.5), (80, 91), (78, 90), (74, 86), (74.5, 80)], True)
bien = {q for q in DAU if any(n not in DAU for n in near(q))}
sach = {q: hx('#1c3a7a') for q in bien if q[1] < 84 and sum(MAU.getpixel(q)) < 560}
def dau(sua): return anh(DAU, {**sach, **{q: hx(c) for q, c in sua.items() if q in DAU}})
o = lambda x0, y0, x1, y1, c: {(x, y): c for y in range(y0, y1) for x in range(x0, x1)}
put('head', dau({})); DA, DS = '#deb48e', '#7a3a34'
put('headB', dau({**o(84, 82, 91, 87, DA), **o(96, 82, 100, 87, DA), **o(85, 85, 91, 86, '#3a2a30'), **o(96, 85, 100, 86, '#3a2a30')}))
put('headS', dau({**o(90, 92, 97, 97, '#5a1c22'), **o(91, 92, 96, 93, '#ffffff'), **o(90, 96, 97, 97, '#b8645a'), **o(91, 97, 96, 98, '#b8645a')}))
put('headW', dau({**o(90, 92, 97, 95, DA), **o(89, 93, 98, 95, '#6a2228'), **o(90, 93, 97, 94, '#ffffff'), (97, 92): '#6a2228', (98, 92): '#6a2228', **o(91, 95, 96, 96, '#b8645a')}))
put('headG', dau({**o(84, 82, 91, 87, '#ffffff'), **o(96, 82, 101, 87, '#ffffff'), **o(83, 83, 92, 85, '#ffffff')}))
# ---- trống: lấy từ ảnh mẫu, dán quanh vòng trong rig.js
put('trong', anh({q for q in vung([(56, 43), (77, 43), (77, 63), (56, 63)], True) if min(math.hypot(q[0] + .5 - 67.5, q[1] + .5 - 52.2), math.hypot(q[0] + .5 - 65.3, q[1] + .5 - 53)) < 9.6}))
# ---- gậy vàng (dọc cán t tính từ nắm tay, lệch ngang w): hai đầu là chày kim cương ba chấu; rune là điện bọc gậy và mũi sét nối dài lúc ra đòn
d = (math.sin(math.radians(F['axA'])), math.cos(math.radians(F['axA']))); pa = J['palm']; J['spin'] = [round(pa[0] + d[0] * 14, 1), round(pa[1] + d[1] * 14, 1)]
GOLD = [hx(c) for c in ('#fff3b8', '#f2cc58', '#c08f30', '#80571a')]
def doc(f, viền='#2a1a10'):
    im, M = new2(), set()
    for y in range(im.height):
        for x in range(im.width):
            px, py = x - 60 + .5 - pa[0], y - 60 + .5 - pa[1]; c = f(px * d[0] + py * d[1], -px * d[1] + py * d[0])
            if c: im.putpixel((x, y), c); M.add((x, y))
    if viền:
        for q in {n for p in M for n in near(p)} - M: im.putpixel(q, hx(viền))
    return im
new2 = lambda: Image.new('RGBA', (W0 + 120, H0 + 120), (0, 0, 0, 0))
def put2(n, im):
    b = im.getbbox(); OUT[n] = (im.crop(b), b[0] - 60, b[1] - 60)
def gay(t, w):
    e, b = (t - 72, 1) if t > 14 else (-46 - t, -1); a = abs(w); k = 0 if -1 < w < .2 else 1 if -1.9 < w < 1 else 2 if w < 1.8 else 3
    if e < 0: return GOLD[k] if a < 2.3 else None
    if e < 3 or 5 < e < 7: return GOLD[1 if w < 0 else 2] if a < 4 else None          # hai khoen
    if e <= 5: return GOLD[3] if a < 2.6 else None
    v = e - 7; h = 3.6 * math.sin(min(1, v / 9) * math.pi) + .4                        # ba chấu: giữa thẳng, hai bên cong ôm vào
    if v < 12 and a < 1.1: return GOLD[0]
    if v < 9 and abs(a - h) < 1.1: return GOLD[1 if w < 0 else 2]
put2('axe', doc(gay))
Z = [(118, 1), (98, -5), (102, 4), (84, 0), (70, -6), (56, 6), (40, -6), (22, 5), (8, -5), (-8, 5), (-24, -5), (-40, 5), (-54, 0)]
def dien(t, w):
    for (t0, w0), (t1, w1) in zip(Z, Z[1:]):
        q = max(0, min(1, ((t - t0) * (t1 - t0) + (w - w0) * (w1 - w0)) / ((t1 - t0) ** 2 + (w1 - w0) ** 2))); r = math.hypot(t - t0 - (t1 - t0) * q, w - w0 - (w1 - w0) * q); mui = t0 > 83 or t1 > 83
        if r < (1.5 if mui else .8): return hx('#ffffff')
        if r < (3.2 * min(1, (121 - t) / 16) if mui else 1.5): return hx('#8fe0ff')
put2('rune', doc(dien, None))
# ---- xếp tờ
X = Y = 1; H = 0; pos = {}; W = 400
for n in sorted(OUT, key=lambda n: -OUT[n][0].height):
    i = OUT[n][0]
    if id(i) in pos: continue
    if X + i.width + 1 > W: X = 1; Y += H + 1; H = 0
    pos[id(i)] = (X, Y); H = max(H, i.height); X += i.width + 1
sh = Image.new('RGBA', (W, Y + H + 1), (0, 0, 0, 0)); F['tab'] = {}
for n, (i, x, y) in OUT.items(): sh.paste(i, pos[id(i)]); F['tab'][n] = [*pos[id(i)], i.width, i.height, x, y]
sh.save('/tmp/dk/sheet2.png') if os.path.isdir('/tmp/dk') else None
buf = io.BytesIO(); sh.save(buf, 'PNG')
s = s[:m.start()] + 'const FORM2 = ' + json.dumps(F, separators=(',', ':')) + ";\nconst IMG2 = new Image(); IMG2.src = 'data:image/png;base64," + base64.b64encode(buf.getvalue()).decode() + "'" + s[m.end():]
open(P('rig.js'), 'w', encoding='utf8').write(s); print(sh.size, len(buf.getvalue()))
