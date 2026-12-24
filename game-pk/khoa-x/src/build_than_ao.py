# Cắt mảnh cơ thể KhoaX dạng 2 (đầu lửa mắt, thân sao, tay giáp, chân, mũ trùm) từ clip mẫu, xuất ra than-ao.parts.js.
# Trước đó: ffmpeg -t 6 -i clip.mov a%03d.png   Chạy: python3 -X utf8 build_than_ao.py <thư mục khung> [ảnh soi.png]
# Toạ độ đa giác là điểm ảnh của clip. Mảnh xuất ở cỡ gấp đôi cỡ trên sân: 1 điểm khung 1 = K điểm mảnh. Áo choàng không cắt: than-ao.js dựng bằng vải mô phỏng.
import cv2, numpy as np, sys, os, io, base64, json
from scipy import ndimage as nd
from PIL import Image
D = sys.argv[1]; OUT = os.path.dirname(os.path.abspath(__file__)) + '/../than-ao.parts.js'; K = .61
F = lambda i: cv2.imread(f'{D}/a{i:03d}.png')[..., ::-1].astype(np.float32); f1, f90, f97 = F(1), F(90), F(97)
def mask(P, ss=4):
    m = np.zeros((720 * ss, 1280 * ss), np.uint8); cv2.fillPoly(m, [np.round(np.array(P, np.float32) * ss).astype(np.int32)], 255); return cv2.resize(m, (1280, 720), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
rng = np.random.RandomState(5); O = {}
def lift(c, g=1.0): b = cv2.GaussianBlur(c, (0, 0), 1.1); return np.clip(c + (c - b) * .75, 0, 255)
def cut(n, a, m, piv, k, axis=None, flip=False, gain=1.0):
    if n[:2] in ('sh', 'ft'): m = m * (1 - np.clip(cv2.GaussianBlur(nd.binary_dilation(a[..., 1] > a[..., 0] + 14).astype(np.float32), (0, 0), .6) * 1.3, 0, 1))   # bỏ ánh lửa xanh lem ở mép chân
    ys, xs = np.where(m > .02); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4; w, h = int(np.ceil((x1 - x0) * k)), int(np.ceil((y1 - y0) * k)); M = np.float32([[1 / k, 0, x0 + .5 / k - .5], [0, 1 / k, y0 + .5 / k - .5]])
    s = max(0, .42 / k - .35); pm = np.dstack([a * m[..., None], m]).astype(np.float32); pm = cv2.GaussianBlur(pm, (0, 0), s) if s > .05 else pm; q = cv2.warpAffine(pm, M, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP); al = np.clip(q[..., 3], 0, 1); c = lift(q[..., :3] / np.maximum(al, .03)[..., None]) * gain
    im = np.dstack([np.clip(c, 0, 255), np.clip((al - .12) / .76, 0, 1) * 255]); px, py = (piv[0] - x0) * k, (piv[1] - y0) * k; ang = 0 if axis is None else float(np.degrees(np.arctan2(axis[0], axis[1])))
    if flip: im = im[:, ::-1]; px = w - px; ang = -ang
    O[n] = (im, px, py, ang)
sky = f1.copy()   # chỗ áo che thân: tô trời đêm, rắc sao
cape = (f1[..., 1] > f1[..., 0] + 7) & (f1.max(-1) < 110); yy, xx = np.indices(cape.shape); gold = (f1[..., 0] > f1[..., 2] + 14) & (yy < 354) & (yy > 326); giap = (f1.max(-1) > 52) & (yy > 322) & (yy < 440) & ((xx < 612) | (xx > 688)); fill = nd.binary_dilation(cape | gold | giap, iterations=3); base = np.array([15, 16, 24], np.float32) + cv2.GaussianBlur(rng.randn(720, 1280, 3).astype(np.float32), (0, 0), 5) * 26; sky[fill] = np.clip(base, 7, 60)[fill]
def star(a, x, y, s=0): a[y, x] = (235, 240, 255); [a.__setitem__((y + v, x + u), np.maximum(a[y + v, x + u], (150, 165, 215))) for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1))] if s else None
for _ in range(60): x, y = rng.randint(590, 712), rng.randint(335, 480); (star(sky, x, y, rng.rand() < .3) if fill[y, x] else None)
cut('torso', sky, mask([(618, 296), (678, 296), (684, 318), (708, 336), (712, 380), (698, 425), (694, 450), (702, 476), (676, 486), (655, 478), (644, 472), (630, 486), (600, 482), (597, 468), (606, 440), (600, 400), (586, 366), (584, 340), (606, 326)]), (648, 462), K)
# ---- đầu: các khung lửa mắt khác nhau
HEAD = [(586, 236), (584, 228), (590, 220), (589, 212), (598, 211), (603, 203), (612, 202), (618, 196), (630, 197), (636, 192), (650, 193), (657, 190), (664, 196), (676, 195), (680, 199), (692, 198), (690, 205), (700, 211), (698, 217), (704, 225), (700, 232), (705, 241), (699, 248), (701, 257), (694, 264), (691, 276), (684, 284), (679, 298), (671, 308), (660, 316), (647, 317), (634, 312), (624, 305), (616, 297), (610, 289), (601, 285), (595, 276), (593, 262), (586, 256), (588, 247), (581, 242)]
T0 = f1[198:250, 610:690].astype(np.uint8); hm = mask(HEAD); n = 0
for i in range(1, 15):
    if i % 5 == 0: continue
    a = F(i); q = cv2.matchTemplate(a[188:260, 600:700].astype(np.uint8), T0, cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(q); dx, dy = p[0] - 10, p[1] - 10; a = cv2.warpAffine(a, np.float32([[1, 0, -dx], [0, 1, -dy]]), (1280, 720)); print(i, dx, dy, round(v, 2), end=' | ')
    red = (a[..., 0] > a[..., 1] + 45) & (a[..., 0] > 95) & (a[..., 2] < a[..., 0] - 25); yy, xx = np.indices(red.shape); red &= (xx > 576) & (xx < 718) & (yy > 200) & (yy < 278); fl = (a[..., 1] - np.maximum(a[..., 0], a[..., 2]) > 34) & (yy > 205) & (yy < 288) & (xx > 598) & (xx < 704)
    m = np.maximum(hm, cv2.GaussianBlur((red | fl).astype(np.float32), (0, 0), .5)); b = a.copy(); far = nd.binary_dilation(red, iterations=1) & (hm < .3); b[far & ~red] = (60, 8, 12); cut(f'head{n}', b, m, (650, 312), K); n += 1
a = f1.copy(); yy, xx = np.indices(a.shape[:2]); eye = nd.binary_dilation((a[..., 1] - a[..., 2] > 22) & (yy > 200) & (yy < 290) & (xx > 590) & (xx < 706), iterations=3); eye |= nd.binary_dilation((a.min(-1) > 120) & (yy > 255) & (yy < 286) & (xx > 612) & (xx < 690), iterations=3); a = np.where(eye[..., None], np.clip(base, 7, 40), a)
for P in ([(618, 262), (634, 268), (646, 279), (630, 276)], [(690, 262), (676, 268), (664, 279), (680, 275)]): e = mask(P)[..., None]; a = a * (1 - e) + e * np.array([120, 230, 70])
cut('headH', a, hm, (650, 312), K)
# ---- chân
for nme, P, piv, ax in (('thL', [(598, 456), (652, 462), (643, 480), (638, 500), (630, 520), (624, 540), (606, 549), (586, 541), (584, 522), (591, 497), (595, 476)], (617, 466), (-13, 67)), ('shL', [(585, 524), (606, 514), (629, 520), (622, 542), (618, 556), (609, 576), (603, 590), (600, 614), (566, 614), (570, 595), (575, 575), (577, 552), (582, 536)], (604, 533), (-21, 73)), ('ftL', [(568, 598), (601, 598), (601, 620), (600, 642), (590, 645), (575, 642), (565, 635), (561, 628), (566, 614)], (583, 606), None),
                        ('thR', [(648, 462), (692, 450), (701, 478), (709, 500), (713, 512), (706, 529), (690, 539), (674, 536), (667, 519), (674, 508), (664, 490), (655, 474)], (676, 464), (17, 56)), ('shR', [(690, 503), (712, 505), (713, 521), (704, 541), (691, 553), (682, 565), (678, 580), (677, 602), (652, 607), (648, 597), (638, 589), (636, 578), (648, 569), (656, 560), (656, 545), (661, 530), (674, 511)], (693, 520), (-29, 78)), ('ftR', [(648, 590), (677, 590), (679, 605), (684, 618), (677, 627), (662, 629), (654, 621), (649, 606)], (664, 598), None)): cut(nme, sky if nme == 'thL' or nme == 'thR' else f1, mask(P), piv, K, ax)
# ---- tay giáp
def arm(n, a, P, piv, k, axis, flip=False, tight=0, them=None):
    m = mask(P); mx, mn = a.max(-1), a.min(-1); gr = (a[..., 1] > a[..., 0] + 12) & (a[..., 1] > a[..., 2] + 6) & ~((mx - mn < 40) & (mx > 105)); m = m * (1 - np.clip(cv2.GaussianBlur(nd.binary_opening(gr).astype(np.float32), (0, 0), .7) * 1.4, 0, 1))
    if tight: s = nd.binary_dilation(nd.binary_opening((mx - mn < 34) & (mx > 82)), iterations=tight); m = m * cv2.GaussianBlur(s.astype(np.float32), (0, 0), .7)
    if them: m = np.maximum(m, mask(them))
    L, c = nd.label(m > .4, np.ones((3, 3))); z = nd.sum(m > .4, L, range(c + 1)); m = m * nd.binary_dilation((z[L] > 26) & (L > 0), iterations=2); cut(n, a, m, piv, k, axis, flip)
arm('padB', f1, [(559, 338), (568, 326), (590, 327), (604, 342), (604, 352), (598, 354), (566, 359), (559, 352)], (583, 346), K, (0, 1)); arm('upB', f1, [(562, 354), (600, 350), (608, 364), (596, 380), (580, 400), (566, 400), (553, 396), (540, 390), (539, 372), (552, 366)], (583, 346), K, (-23, 46))
arm('foreB', f1, [(538, 390), (552, 386), (570, 388), (580, 397), (574, 410), (566, 422), (565, 430), (573, 432), (578, 446), (573, 460), (560, 467), (545, 470), (535, 462), (534, 440), (537, 425), (534, 400)], (560, 392), K, (-9, 62))
s = K / 1.5; arm('padF', f97, [(660, 386), (678, 380), (692, 390), (695, 412), (676, 417), (661, 407)], (678, 398), s, (0, 1)); arm('upF', f97, [(660, 420), (676, 410), (694, 410), (702, 428), (706, 446), (720, 452), (704, 478), (692, 502), (674, 494), (668, 474), (662, 452)], (678, 398), s, (16, 70))
arm('foreF', f97, [(698, 456), (714, 450), (736, 456), (752, 466), (766, 452), (790, 443), (816, 458), (824, 480), (818, 506), (802, 520), (774, 520), (754, 510), (720, 507), (698, 494)], (696, 470), s, (92, 18))
OP = [(420, 334), (420, 400), (395, 394), (360, 380), (340, 372), (322, 364), (306, 372), (290, 366), (268, 356), (260, 342), (264, 322), (268, 306), (270, 292), (288, 272), (306, 272), (318, 278), (326, 268), (338, 272), (348, 298), (348, 316), (364, 328), (384, 330)]; arm('foreBo', f97, OP, (424, 374), s, (-104, -39), tight=3, them=[(290, 312), (300, 305), (318, 298), (338, 304), (350, 326), (358, 345), (350, 362), (318, 356), (300, 348), (288, 335)]); arm('foreFo', f97, OP, (424, 374), s, (-104, -39), flip=True, tight=3, them=[(290, 312), (300, 305), (318, 298), (338, 304), (350, 326), (358, 345), (350, 362), (318, 356), (300, 348), (288, 335)])
# ---- mũ trùm, khuy và dây chuyền (khung 90 to gấp đôi)
to = lambda x, y: (650 + (x - 648) * 2, 411 + (y - 340) * 2)
HL = [(583, 322), (560, 321), (546, 328), (536, 342), (524, 358), (506, 372), (492, 384), (488, 402), (500, 396), (520, 393), (545, 400), (566, 404), (584, 410), (587, 420), (600, 425), (610, 418), (610, 400), (602, 380), (592, 360), (584, 342)]; HR = [(702, 337), (716, 350), (736, 364), (756, 378), (770, 390), (772, 402), (752, 400), (736, 404), (722, 408), (712, 422), (702, 426), (692, 418), (690, 398), (698, 376), (704, 354)]; CH = [(596, 412), (612, 414), (640, 420), (668, 420), (692, 412), (704, 412), (692, 424), (668, 432), (640, 432), (612, 424)]
m = np.maximum(np.maximum(mask(HL), mask(HR)), mask(CH)); au = (f90[..., 1] > 120) & (f90[..., 1] > f90[..., 0] + 40); m = m * (1 - cv2.GaussianBlur(au.astype(np.float32), (0, 0), .8)); cut('hood', f90, m, to(648, 462), K / 2)
# ---- xếp tờ
SW = 520; x = y = h0 = 0; pos = {}
for n in sorted(O, key=lambda n: -O[n][0].shape[0]):
    h, w = O[n][0].shape[:2]
    if x + w > SW: x = 0; y += h0 + 2; h0 = 0
    pos[n] = (x, y); x += w + 2; h0 = max(h0, h)
S = np.zeros((y + h0, SW, 4), np.uint8)
for n, (a, b) in pos.items(): h, w = O[n][0].shape[:2]; S[b:b + h, a:a + w] = O[n][0]
R = {n: [*map(int, pos[n]), O[n][0].shape[1], O[n][0].shape[0], round(O[n][1], 1), round(O[n][2], 1), round(O[n][3], 1)] for n in O}; b = io.BytesIO(); Image.fromarray(S).save(b, 'WEBP', quality=92, method=6, alpha_quality=100)
open(OUT, 'w', encoding='utf8').write('// Mảnh cơ thể KhoaX dạng 2 cắt từ clip mẫu bằng src/build_than_ao.py, đừng sửa tay. [x, y, rộng, cao, khớp x, khớp y, góc gốc]\nconst VTP = ' + json.dumps(R, separators=(',', ':')) + ", IMGV = new Image();\nIMGV.src = 'data:image/webp;base64," + base64.b64encode(b.getvalue()).decode() + "';\n"); print('\n', S.shape, len(b.getvalue()) // 1024, 'KB')
if len(sys.argv) > 2: bg = Image.new('RGBA', (SW, S.shape[0]), (70, 100, 110, 255)); bg.alpha_composite(Image.fromarray(S)); bg.resize((SW * 3, S.shape[0] * 3), 0).save(sys.argv[2])
