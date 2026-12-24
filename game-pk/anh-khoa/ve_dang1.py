# Anh Khoa dạng 1: cắt mảnh từ ảnh đứng yên (src/mau_1.png), 1 điểm ảnh mẫu = 1 điểm ảnh sân, ghi vào <parts> trong rig.js. Chạy: python3 -X utf8 ve_dang1.py
import base64, io, json, math, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(D, *a)
M0 = Image.open(P('src', 'mau_1.png')).convert('RGBA'); W0, H0 = M0.size; px = M0.load(); nam = Image.open(P('src', 'nam_dam.png')).convert('RGBA')
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
A = lambda x, y: 0 <= x < W0 and 0 <= y < H0 and px[x, y][3] > 120
# ---- dọn mấy vệt màu lạc dính ở vai, bắp tay, đùi
def xoa(x0, y0, x1, y1): 
    for y in range(y0, y1):
        for x in range(x0, x1): px[x, y] = (0, 0, 0, 0)
def chep(x0, y0, x1, y1, tu): 
    for x in range(x0, x1):
        for y in range(y0, y1): px[x, y] = px[x, tu]
xoa(23, 51, 26, 53); xoa(17, 53, 25, 57); chep(26, 51, 32, 52, 50); chep(24, 55, 26, 56, 56); px[26, 51] = px[26, 52]
chep(70, 50, 75, 51, 49); chep(70, 51, 76, 53, 53)
chep(71, 87, 78, 88, 86); xoa(76, 86, 78, 88) ; xoa(79, 89, 86, 91); chep(73, 91, 80, 92, 92); xoa(80, 91, 86, 92); chep(77, 97, 83, 98, 98); xoa(83, 97, 86, 98)
for y, x in ((86, 75), (87, 76), (88, 76), (89, 77), (90, 78), (91, 79), (97, 82)):
    px[x, y] = hx('#3a1712')
    for z in range(x + 1, 87): px[z, y] = (0, 0, 0, 0)
    for z in range(x - 4, x):
        if px[z, y][3] < 120 or px[z, y][2] > px[z, y][0] * .75: px[z, y] = hx('#8a5231')
J = {'neck': [50, 43], 'pel': [50, 86], 'hipB': [41, 87], 'kneeB': [24.5, 98], 'ankB': [27, 122], 'hipF': [59, 87], 'kneeF': [76, 103], 'ankF': [88, 123],
     'shB': [32.5, 49], 'elB': [24, 63], 'wrB': [19.5, 72], 'shF': [68.5, 51], 'elF': [76, 66], 'wrF': [87.5, 63.5], 'palm': [92, 56]}
F = {'FX': 52, 'FY': 136, 'torso': 4, 'rel': 1, 'out': 1, 'J': J, 'grow': {'fB': 15, 'fF': 15}}
def inside(p, X, Y):
    r = False
    for i in range(len(p)):
        (x0, y0), (x1, y1) = p[i], p[i - 1]
        if (y0 > Y) != (y1 > Y) and X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0: r = not r
    return r
vung = lambda p: {(x, y) for y in range(H0) for x in range(W0) if A(x, y) and inside(p, x + .5, y + .5)}
C = lambda q: px[q]; da = lambda c: c[0] > c[2] + 55 and c[0] > 130 and c[0] > c[1] + 25   # da người
def anh(M, sua={}):
    im = Image.new('RGBA', (W0, H0), (0, 0, 0, 0))
    for q in M: im.putpixel(q, C(q))
    for q, c in sua.items(): im.putpixel(q, c)
    return im
def doc(a, b, q): (ax, ay), (bx, by) = J[a], J[b]; L = math.hypot(bx - ax, by - ay); return ((q[0] + .5 - ax) * (bx - ax) + (q[1] + .5 - ay) * (by - ay)) / L, L
tron = lambda q, j, r: math.hypot(q[0] + .5 - J[j][0], q[1] + .5 - J[j][1]) < r
OUT = {}
def put(n, im): b = im.getbbox(); OUT[n] = (im.crop(b), b[0], b[1])
def hai(*ns):
    for n in ns: OUT[n + 'm'] = OUT[n]
def vom(j, r, M, mau, vien):  # chỗ thiếu trong hình tròn quanh khớp: tô màu vải, mép tối
    s = {}
    for y in range(H0):
        for x in range(W0):
            d = math.hypot(x + .5 - J[j][0], y + .5 - J[j][1])
            if d < r and (x, y) not in M: s[x, y] = hx(mau)
    return s
def chi(M, tren, duoi, a, b, c, r, mau):
    T = {q for q in M if doc(b, c, q)[0] <= 0 or tron(q, b, r)}; U = {q for q in M if doc(a, b, q)[0] >= doc(a, b, q)[1] or tron(q, b, r)}
    put(tren, anh(T, vom(b, r - 1.2, T, mau, 0))); put(duoi, anh(U, vom(b, r - 1.2, U, mau, 0))); hai(tren, duoi)
# ---- quần
LB = vung([(27, 80), (36, 80), (50, 83), (50, 92.5), (44, 94), (36, 98), (32.5, 101), (34, 112), (35, 118), (33.5, 123), (32, 126.5), (24, 126.5), (20, 122.5), (18, 118), (19, 112), (14, 103), (14, 94), (18, 89), (23, 84)]); LB = {q for q in LB if C(q)[2] <= C(q)[0] + 8 and q[1] < 122 or q[1] >= 122 and q[0] >= 22 and C(q)[0] > C(q)[2] + 30}
LF = vung([(50, 83), (69, 79.5), (74, 83), (80, 90), (86, 100), (90, 108), (94, 115), (95, 122), (92, 127), (86, 127), (79, 121), (70, 111), (64, 104), (57, 95), (50, 92.5)]); LF = {q for q in LF if C(q)[2] <= C(q)[0] + 8 and q[1] < 122 or C(q)[0] > C(q)[2] + 30}
chi(LB, 'thighB', 'shinB', 'hipB', 'kneeB', 'ankB', 8.4, '#744126'); chi(LF, 'thighF', 'shinF', 'hipF', 'kneeF', 'ankF', 8.2, '#744126')
for n, j in (('thighBm', 'hipB'), ('thighFm', 'hipF')):  # đầu đùi tròn nằm dưới gấu áo
    i, x0, y0 = OUT[n]; im = Image.new('RGBA', (W0, H0), (0, 0, 0, 0)); im.paste(i, (x0, y0))
    for y in range(H0):
        for x in range(W0):
            if tron((x, y), j, 9) and not im.getpixel((x, y))[3]: im.putpixel((x, y), hx('#8a5231') if y < J[j][1] + 3 else hx('#6a3823'))
    put(n, im)
M = vung([(36, 80), (69, 80), (66, 89), (58, 93), (44, 93), (37, 89)]); s = {}
for y in range(74, 90):
    for x in range(34, 69):
        if (x, y) not in M or C((x, y))[2] > C((x, y))[0]:
            if math.hypot(max(0, abs(x + .5 - 51) - 9), y + .5 - 82) < 8: s[x, y] = hx('#7a4629')
put('pelvis', anh({q for q in M if q not in s}, s)); hai('pelvis')
# ---- giày
FB = {q for q in vung([(8, 121), (37, 121), (37, 137), (8, 137)]) if q not in LB and not (C(q)[0] > C(q)[2] + 60)}; FF = {q for q in vung([(82, 122), (108, 122), (108, 137), (82, 137)]) if q not in LF and not (C(q)[0] > C(q)[2] + 60)}
put('footB', anh(FB)); put('footF', anh(FF)); hai('footB', 'footF'); i, x, y = OUT['footF']; OUT['footBrm'] = (i, x - 61, y - 1)
# ---- áo khoác
T_ = vung([(36, 38), (40, 35), (47, 35), (47, 38), (56, 45), (64, 44), (67, 40), (71, 45), (70, 52), (67, 58), (67, 66), (68, 72), (70, 80), (60, 85), (42, 85), (30.5, 80.5), (32, 71), (34, 66), (34, 58), (32, 50), (31, 44)]); T_ = {q for q in T_ if not (q[1] > 78 and C(q)[0] > C(q)[2] + 14)}; s = {}
for y in range(36, 50):  # cổ nằm dưới cằm
    for x in range(44, 66):
        if y < 46 and 46 <= x < 60 - (y - 38) * .2 and ((x, y) not in T_ or da(C((x, y))) and y < 41): s[x, y] = hx('#9c563c')
        elif x >= 58 and y >= 42 and (x, y) not in T_: s[x, y] = hx('#1b2340')
put('torso', anh(T_, s))
# ---- tay
def tay(M, tren, duoi, a, b, c, r, k):
    T = {q for q in M if doc(b, c, q)[0] <= 0 or tron(q, b, r)}; U = {q for q in M if doc(a, b, q)[0] >= doc(a, b, q)[1] or tron(q, b, r)}
    put(tren, anh(T, vom(b, r - 1, T, '#26365a', 0))); hai(tren); put(duoi, anh(U, vom(b, r - 1, U, '#26365a', 0)))
    # cẳng tay lúc cử động: kéo dài k lần theo trục (ảnh mẫu vẽ co ngắn)
    (bx, by), (cx, cy) = J[b], J[c]; L = math.hypot(cx - bx, cy - by); ux, uy = (cx - bx) / L, (cy - by) / L; kh = vom(b, r - 1, U, '#26365a', 0)
    for y in range(H0):  # ống tay tròn đủ tới cổ tay
        for x in range(W0):
            u = (x + .5 - bx) * ux + (y + .5 - by) * uy; v = -(x + .5 - bx) * uy + (y + .5 - by) * ux
            if (x, y) not in U and 0 < u < L and abs(v) < r - 1 - u / L * 1.6: kh[x, y] = hx('#26365a') if abs(v) < r - 3 - u / L * 1.6 else hx('#1b2340')
    im = anh(U, kh); o = Image.new('RGBA', (W0 + 40, H0), (0, 0, 0, 0))
    for y in range(H0):
        for x in range(W0 + 40):
            u = (x + .5 - bx) * ux + (y + .5 - by) * uy; v = -(x + .5 - bx) * uy + (y + .5 - by) * ux; w = u / k if u > 0 else u; X, Y = int(bx + w * ux - v * uy), int(by + w * uy + v * ux)
            if 0 <= X < W0 and 0 <= Y < H0: o.putpixel((x, y), im.getpixel((X, Y)))
    put(duoi + 'm', o)
UB = {q for q in vung([(35, 42), (31, 43), (26, 50), (21, 59), (14, 67), (15, 70.5), (22, 71), (22, 78), (26, 77), (33, 69), (34.5, 62), (35, 50)]) if not da(C(q)) or q[1] < 66}; HB = vung([(9, 69), (23, 69), (23, 83.5), (9, 83.5)]) - UB
UF = {q for q in vung([(66, 44), (71, 44), (76, 53), (79, 59), (84, 57.5), (86, 61), (87, 65), (92, 65), (90, 71), (82, 75), (72, 75), (68, 69), (65.5, 65), (62.5, 59), (63, 50)]) if not da(C(q)) and not (q[0] > 83 and C(q)[0] > C(q)[2] + 12)}
HF = {q for q in vung([(82, 44), (103, 44), (103, 66), (84, 66), (83, 62)]) if q not in UF}; ND = {q for q in HF if da(C(q)) or (q[1] >= 52 and q[0] >= 91 and C(q)[0] > C(q)[2] + 22 and C(q)[0] < 125) or q[1] > 61 or q[0] > 99 and q[1] > 51}
tay(UB, 'upB', 'foreB', 'shB', 'elB', 'wrB', 7, 1.5); tay(UF, 'upF', 'foreF', 'shF', 'elF', 'wrF', 7.2, 1.28)
put('handB', anh(HB)); put('hand', anh(ND)); s = {q: C(q) for q in HF - ND}
for y in range(45, 62):  # phần đá khuất sau ngón tay
    for x in range(83, 101):
        if (x, y) not in s and math.hypot((x + .5 - 91.8) / 8.6, (y + .5 - 53) / 8.2) < 1: s[x, y] = hx('#7d7163') if y < 56 else hx('#5a4a42')
put('cube', anh(set(), s)); OUT['fistB'] = OUT['fistF'] = (nam, 87, 56)
# ---- đầu
H_ = vung([(36, 5), (76, 5), (76, 30), (71, 37), (68, 40), (66, 43), (62, 45.8), (56, 45.8), (51, 43), (48, 40), (46, 36.5), (41, 35), (40, 29), (36, 24)]); H_ = {q for q in H_ if not (q[1] > 36 and C(q)[2] > C(q)[0])}; o = lambda x0, y0, x1, y1, c: {(x, y): hx(c) for y in range(y0, y1) for x in range(x0, x1)}
put('head', anh(H_)); put('headB', anh(H_, {**o(54, 31, 59, 34, '#e6ad78'), **o(63, 31, 66, 34, '#e6ad78'), **o(54, 32, 59, 33, '#3a2018'), **o(63, 32, 66, 33, '#3a2018')}))
put('headS', anh(H_, {**o(55, 37, 63, 44, '#3a1418'), **o(56, 38, 62, 39, '#f6efe6'), **o(56, 39, 62, 42, '#8a1c28'), **o(57, 41, 61, 43, '#c85a5a')}))
OUT['full'] = (M0.copy(), 0, 0)
# ---- xếp tờ
X = Y = 1; H = 0; pos = {}; W = 300
for n in sorted(OUT, key=lambda n: -OUT[n][0].height):
    i = OUT[n][0]
    if id(i) in pos: continue
    if X + i.width + 1 > W: X = 1; Y += H + 1; H = 0
    pos[id(i)] = (X, Y); H = max(H, i.height); X += i.width + 1
sh = Image.new('RGBA', (W, Y + H + 1), (0, 0, 0, 0)); F['tab'] = {}
for n, (i, x, y) in OUT.items(): sh.paste(i, pos[id(i)]); F['tab'][n] = [*pos[id(i)], i.width, i.height, x, y]
buf = io.BytesIO(); sh.save(buf, 'PNG'); sh.save('/tmp/kh/sheet.png')
s = open(P('rig.js'), encoding='utf8').read(); a = s.index('/* <parts>'); b = s.index('/* </parts> */\n') + len('/* </parts> */\n')
s = s[:a] + '/* <parts> tờ mảnh và bảng vị trí, sinh bởi ve_dang1.py, đừng sửa tay. Mảnh full: nguyên ảnh đứng yên */\nconst FORM1 = ' + json.dumps(F, separators=(',', ':')) + ";\nconst IMG = new Image(); IMG.src = 'data:image/png;base64," + base64.b64encode(buf.getvalue()).decode() + "';\n/* </parts> */\n" + s[b:]
open(P('rig.js'), 'w', encoding='utf8').write(s); print(sh.size, len(buf.getvalue()))
# ghép lại xem có trùng ảnh mẫu
v = Image.new('RGBA', (W0, H0), (0, 0, 0, 0))
for n in 'upB foreB handB footB thighB shinB pelvis footF thighF shinF torso head upF foreF cube hand'.split(): i, x, y = OUT[n]; v.alpha_composite(i, (x, y))
k = sum(v.getpixel((x, y)) != M0.getpixel((x, y)) and (v.getpixel((x, y))[3] or M0.getpixel((x, y))[3]) > 0 for x in range(W0) for y in range(H0)); print('khac anh mau', k, 'diem')
b = Image.new('RGBA', (W0 * 2 + 10, H0), (140, 150, 170, 255)); b.alpha_composite(M0, (0, 0)); b.alpha_composite(v, (W0 + 10, 0)); b.resize((b.width * 6, b.height * 6), 0).save('/tmp/kh/so.png'); c = Image.new('RGBA', sh.size, (140, 150, 170, 255)); c.alpha_composite(sh); c.resize((sh.width * 5, sh.height * 5), 0).save('/tmp/kh/s5.png')
