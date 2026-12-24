# Cắt "thần thể" (dạng ulti của KhoaX dạng 2) thẳng từ clip mẫu của Khương, xuất ra than-the.js. Clip nguồn giữ trên máy, không đưa lên repo.
# Trước đó: ffmpeg -ss 5.6 -t 3.4 -i clip.mov f%03d.png; ffmpeg -ss 8.6 -i clip.mov e/%03d.png   Chạy: python3 -X utf8 build_than_the.py <thư mục khung hình> [ảnh soi.png]
# Bốn đoạn: burn (áo choàng cháy lên tới đầu), wide (xoè tay), turn (xoay người), push (đẩy hai tay)
import cv2, numpy as np, sys, os, io, base64, json
from scipy import ndimage as nd
from PIL import Image
D = sys.argv[1]; OUT = os.path.dirname(os.path.abspath(__file__)) + '/../than-the.js'
F = lambda i: cv2.imread(f'{D}/f{i:03d}.png')[..., ::-1].astype(np.float32)
green = lambda a: a[..., 1] - np.maximum(a[..., 0], a[..., 2])
fire = lambda a, t=26: (green(a) > t) | ((a[..., 1] - a[..., 2] > 45) & (a[..., 1] >= a[..., 0] - 3) & (a[..., 1] > 130))   # kể cả lõi vàng nhạt
def big(m, n=70): L, c = nd.label(m, np.ones((3, 3))); z = nd.sum(m, L, range(c + 1)); return z[L] >= n   # bỏ đốm vụn
S = .5; X0, X1, Y0, Y1 = -300, 270, -370, 350   # khung cắt quanh ngôi sao ở bụng, đơn vị điểm ảnh của clip
def poly(*P):
    m = np.zeros((720, 1280), np.uint8)
    for p in P: cv2.fillPoly(m, [np.array(p, np.int32)], 1)
    return m > 0
def shift(m, dx, dy): return cv2.warpAffine(m.astype(np.uint8), np.float32([[1, 0, dx], [0, 1, dy]]), (1280, 720)) > 0
REF = F(29)[355:425, 575:675].astype(np.uint8)
REF2 = F(82)[355:425, 575:675].astype(np.uint8)   # dáng xoay người thì so với khung 82
def star(a, near=(0, 0), r=70, REF=REF):   # lệch của bụng so với khung 29
    y, x = 355 + near[1], 575 + near[0]; R = a[y - r:y + 70 + r, x - r:x + 100 + r].astype(np.uint8); q = cv2.matchTemplate(R, REF, cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(q); return p[0] - r + near[0], p[1] - r + near[1], v
def flood(a, thr=18, seed=(613, 377)):   # vùng nằm trong viền sáng xanh
    w = nd.binary_closing(green(a) > thr, iterations=2); L = nd.label(~w)[0]; e = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))) - {0}; return ~np.isin(L, list(e)), green(a) > thr
def near(m, body, d): # giữ các mảng chạm vào thân
    L, n = nd.label(m); B = nd.binary_dilation(body, iterations=d); return np.isin(L, list(set(np.unique(L[B & m])) - {0}))
def crop(a, m, dx, dy):   # thu nửa cỡ, mép cứng, nét rõ
    m = big(m).copy()
    if m[719, 480:700].any():   # mũi chân bị mép clip xén: vo tròn lại
        x = np.where(m[704, 480:700])[0]; c, h = 480 + x.mean(), (x.max() - x.min()) / 2 + 1
        for y in range(704, 720): k = h * (1 - ((y - 704) / 16.5) ** 2) ** .5; m[y, :int(c - k)] = 0; m[y, int(c + k):] = 0
    x0, y0 = 614 + dx + X0, 377 + dy + Y0; w, h = X1 - X0, Y1 - Y0; M = np.float32([[1, 0, -x0], [0, 1, -y0]]); a = cv2.warpAffine(a, M, (w, h)); m = cv2.warpAffine(m.astype(np.float32), M, (w, h)); w2, h2 = int(w * S), int(h * S)
    c = cv2.resize(a * m[..., None], (w2, h2), interpolation=cv2.INTER_AREA); k = cv2.resize(m, (w2, h2), interpolation=cv2.INTER_AREA); c = c / np.maximum(k, .02)[..., None]
    b = cv2.GaussianBlur(c, (0, 0), 1); c = c + (c - b) * .7; y = c.mean(-1, keepdims=True); c = y + (c - y) * 1.18; c = c * 1.1 + 2; return np.clip(c, 0, 255), k > .5
fr = {}
# ---- áo choàng cháy
HEAD = [(478, 205), (468, 150), (500, 118), (550, 98), (600, 112), (622, 140), (622, 170), (606, 200), (604, 228), (520, 230)]
CAPE = [(520, 224), (606, 214), (652, 232), (680, 262), (700, 335), (752, 335), (752, 374), (706, 374), (712, 410), (728, 440), (775, 470), (745, 500), (440, 500), (440, 440), (470, 400), (438, 402), (446, 360), (484, 338), (488, 285), (505, 245)]
for i, cut in ((17, 470), (18, 480), (19, 480), (21, 440), (22, 420), (23, 390), (24, 372), (26, 340), (27, 280)):
    a = F(i); f, g = flood(a); yy = np.arange(720)[:, None]
    body = poly(HEAD) | (poly(CAPE) & (yy < cut)) if i < 26 else poly([(560, 170), (625, 165), (612, 222), (655, 232), (690, 262), (690, 300), (500, 300), (495, 262), (520, 232)]) & (yy < cut)
    if i < 19: continue
    box = np.zeros_like(f); box[80:705, 316:880] = 1; m = near((f | g) & box, body | poly([(400, 330), (470, 330), (470, 400), (400, 400)], [(740, 300), (820, 300), (820, 360), (740, 360)], [(500, 480), (720, 480), (660, 640), (500, 660)]), 6) | body
    if i < 23: m &= ~(((a[..., 1] < 120) & (yy > 505)) & ~poly([(520, 505), (605, 505), (560, 610), (515, 610)], [(640, 500), (715, 500), (715, 520), (660, 570), (640, 560)]))   # bỏ vòng lửa mờ dưới sàn
    fr['burn', len([k for k in fr if k[0] == 'burn'])] = crop(a, m, 0, 0)
for i in (28, 29, 31, 32, 33): a = F(i); f, g = flood(a); dx, dy, _ = star(a); m = near(f, poly([(560, 380), (660, 380), (660, 420), (560, 420)]), 4) | near(g & (np.indices(g.shape)[1] < 880) & (np.indices(g.shape)[0] < 719), f, 9); fr['burn', len([k for k in fr if k[0] == 'burn'])] = crop(a, m, dx, dy)
# ---- xoè tay: từng khung đầy đủ; khung nào viền sáng bị hố đen che đứt (thân lọt ra ngoài vùng kín) thì bỏ
p = (0, 0); yy, xx = np.indices((720, 1280)); n = 0
al = lambda im, dx, dy: cv2.warpAffine(im.astype(np.float32), np.float32([[1, 0, -dx], [0, 1, -dy]]), (1280, 720))
for i in range(34, 76):
    if i % 5 == 0: continue
    a = F(i); dx, dy, v = star(a, p, 14); p = (dx, dy); f, g = flood(a); m = near(f, poly([(560 + dx, 380 + dy), (660 + dx, 380 + dy), (660 + dx, 420 + dy), (560 + dx, 420 + dy)]), 4); far = abs(xx - 614 - dx) > 95
    ok = 110300 < m.sum() < 138000 and i < 65; print(i, int(m.sum()), 'x' if not ok else '', end=' | ')
    if not ok: continue
    m &= ~(far & (a[..., 0] > a[..., 1] + 6) & (a[..., 0] > a[..., 2] + 6)); m &= ~(far & (yy > 372 + dy) & (yy < 460) & ~fire(a, 14) & (nd.uniform_filter(fire(a, 40).astype(float), 25) < .05)); m = nd.binary_opening(m) | (m & fire(a))
    fr['wide', n] = crop(a, m | near(fire(a) & (yy < 719), m, 9), dx, dy); n += 1
print()
# ---- xoay người
LEGS = [(592, 262), (680, 262), (694, 315), (680, 350), (678, 380), (700, 410), (733, 455), (732, 475), (665, 500), (650, 500), (680, 453), (645, 425), (632, 430), (620, 455), (575, 525), (545, 552), (525, 535), (530, 505), (562, 470), (580, 430), (607, 365), (610, 345), (593, 310)]
LEG0 = [(605, 330), (676, 330), (676, 375), (700, 410), (716, 450), (716, 478), (650, 512), (645, 500), (668, 455), (638, 418), (620, 440), (585, 530), (560, 560), (542, 540), (548, 505), (570, 480), (574, 430), (600, 350)]
for i, P in ((77, None), (78, [LEG0, [(625, 208), (665, 215), (680, 200), (690, 270), (720, 282), (800, 293), (805, 325), (745, 322), (690, 295), (685, 335), (600, 335), (620, 250)]]), (79, [LEG0, [(625, 215), (690, 215), (690, 330), (600, 330)], [(705, 280), (735, 287), (800, 290), (805, 318), (745, 325), (705, 310)]]), (81, None)):
    if not P: continue
    a = F(i); f, g = flood(a); g |= fire(a); b = poly(*P); r = (a[..., 0] > a[..., 1] + 6) & (a[..., 0] > 60) & (np.indices(g.shape)[1] > 690); yy, xx = np.indices(g.shape); g &= (xx < 868) & (xx > 410) & (yy < 650) & ~((yy > 385) & (xx < 566 - (yy - 385) * .06) & (yy < 520)); m = (near(g, b, 5) | b) & ~r; m |= nd.binary_fill_holes(m & (yy < 210)) | (nd.binary_closing(m & (yy > 480), iterations=6) & fire(a, 5)); m = nd.binary_closing(m, iterations=1); fr['turn', len([k for k in fr if k[0] == 'turn'])] = crop(a, m, *star(a, (0, 0), 14, REF2)[:2])
# ---- đẩy tay: từng khung đầy đủ, thân theo đa giác, lửa theo màu; bỏ mấy viên thiên thạch bay sát người
ARM = [(600, 262), (618, 253), (640, 257), (672, 270), (745, 275), (745, 298), (640, 300), (600, 298), (594, 285)]; FACE = [(638, 228), (655, 205), (700, 205), (692, 240), (686, 262), (672, 268), (655, 256)]; HANDS = [(728, 262), (800, 250), (866, 262), (866, 285), (800, 312), (728, 312)]
b = poly(LEGS, ARM, FACE, HANDS); dx0 = dy0 = 0; p = (0, 0); LG = nd.binary_dilation(poly(LEGS), iterations=8)
Z = ((yy < 280) & (yy > 95) & (xx > 560) & (xx < 738)) | ((yy > 228) & (yy < 332) & (xx > 590) & (xx < 876 - np.maximum(0, yy - 290) * .9)) | ((yy > 474) & (yy < 640) & (xx > 480) & (xx < 676)) | LG
for k, i in enumerate((81, 82, 83, 84, 86)):
    a = F(i); a = np.where((yy > 322)[..., None], F(min(i, 83)), a);   # thiên thạch lướt ngang chân từ khung 84: chân lấy khung 83
    p = star(a, p, 14, REF2)[:2]; v = al(a, p[0] - dx0, p[1] - dy0); m = (fire(v, 20) & Z) | ((green(v) > 12) & LG); m = near(m, b, 5) | b; m = nd.binary_closing(m, iterations=2); m |= nd.binary_fill_holes(m & (yy < 250)) & (xx > 612); print(i, p); fr['push', k] = crop(v, m, dx0, dy0)
# ---- xếp vào một tờ
im = {}
for k, (c, m) in fr.items():
    ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im[k] = (np.dstack([c, m * 255.])[y0:y1, x0:x1], int(x0 + X0 * S), int(y0 + Y0 * S))
SW = 1600; x = y = hmax = 0; pos = {}
for k in sorted(im, key=lambda k: -im[k][0].shape[0]):
    h, w = im[k][0].shape[:2]
    if x + w > SW: x = 0; y += hmax + 2; hmax = 0
    pos[k] = (x, y); x += w + 2; hmax = max(hmax, h)
sheet = np.zeros((y + hmax, SW, 4), np.uint8)
for k, (a, b) in pos.items(): h, w = im[k][0].shape[:2]; sheet[b:b + h, a:a + w] = im[k][0]
R = {}
for k in sorted(im): h, w = im[k][0].shape[:2]; R.setdefault(k[0], []).append([*map(int, pos[k]), w, h, im[k][1], im[k][2]])
def webp(a, q): b = io.BytesIO(); Image.fromarray(a.astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, alpha_quality=100); print(a.shape, len(b.getvalue()) // 1024, 'KB'); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
# ---- nền vũ trụ: khung 36 (chưa có hố đen); chỗ người đứng, bóng địch bên phải và dấu của máy tạo clip thì loang màu xung quanh vào rồi rắc lại sao
E = lambda i: cv2.imread(f'{D}/e/{i:03d}.png')[..., ::-1].astype(np.float32); T = np.stack([E(i) for i in range(11, 42)]); BASE = np.percentile(T, 12, axis=0)
a = F(36); f, g = flood(a); m = nd.binary_dilation(f | (fire(a, 12) & (xx > 330) & (xx < 880)), iterations=16) | poly([(1160, 260), (1280, 250), (1280, 510), (1165, 510)]); z = np.zeros_like(m); z[570:636, 1128:1196] = 1
fl = np.zeros_like(a); left = m.copy()
for sg in (14, 34, 80): k = cv2.GaussianBlur((~m).astype(np.float32), (0, 0), sg); c = cv2.GaussianBlur(np.minimum(a, 90) * (~m)[..., None], (0, 0), sg) / np.maximum(k, 1e-4)[..., None]; q = left & (k > .12); fl[q] = c[q]; left &= ~q
fl[left] = c[left]; fl = cv2.GaussianBlur(fl + np.where(m, 0, 1)[..., None] * np.minimum(a, 90), (0, 0), 9); w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 6)[..., None]; bg = a * (1 - w) + fl * w; r0 = np.random.RandomState(4); bg += w * cv2.GaussianBlur(r0.randn(720, 1280).astype(np.float32), (0, 0), 3)[..., None] * 22
bg = cv2.inpaint(np.clip(bg, 0, 255).astype(np.uint8), nd.binary_dilation(z & (bg.mean(-1) > 92), iterations=5).astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA); ys, xs = np.where(nd.binary_erosion(m, iterations=10))
for j in r0.choice(len(ys), 120): v = int(r0.randint(90, 240)); cv2.circle(bg, (int(xs[j]), int(ys[j])), int(r0.rand() < .3), (v, v, min(255, v + 25)), -1)
BG = cv2.resize(bg, (720, 405), interpolation=cv2.INTER_AREA); BG = np.clip(BG.astype(np.float32) * 1.12, 0, 255)
# ---- thiên thạch lửa xanh bay ngang: 6 khung, neo ở tâm hòn đá
MT = []; 
for i in (14, 16, 17, 18, 19):
    a = E(i); g = fire(a, 30) & (yy > 310) & (yy < 510) & (xx < 640); hsv = a.max(-1); w = nd.binary_closing(g | ((a[..., 0] - a[..., 2] > 80) & (a[..., 0] > 150) & (yy > 330) & (yy < 500)), iterations=3); full = nd.binary_fill_holes(w); L, n = nd.label(full); z = nd.sum(full, L, range(1, n + 1)); m = L == 1 + int(np.argmax(z)); hole = m & ~nd.binary_dilation(g, iterations=2); L2, n2 = nd.label(hole)
    if n2 == 0: print('hụt', i); continue
    r = L2 == 1 + int(np.argmax(nd.sum(hole, L2, range(1, n2 + 1)))); cy, cx = nd.center_of_mass(nd.binary_opening(r, iterations=16)); print(i, round(cx), round(cy), int(r.sum()), end=' ')
    if r.sum() < 3000: continue
    m = m | (near(g, m, 40) & (xx < cx)); m &= (xx < cx + 22) | (np.hypot(xx - cx, yy - cy) < 46); m &= ~((xx > cx + 38) & (a[..., 0] > a[..., 1] + 14)); M = np.float32([[1, 0, 330 - cx], [0, 1, 70 - cy]]); c = cv2.warpAffine(a, M, (396, 140)); k = cv2.warpAffine(big(m, 14).astype(np.float32), M, (396, 140)); W2 = (248, 88); c = cv2.resize(c * k[..., None], W2, interpolation=cv2.INTER_AREA); k = cv2.resize(k, W2, interpolation=cv2.INTER_AREA); MT.append(np.dstack([np.clip(c / np.maximum(k, .02)[..., None] * 1.08, 0, 255), (k > .5) * 255.]))
print('thiên thạch', len(MT)); MT = np.vstack(MT)
# ---- vụ nổ: lấy phần sáng hơn nền, vẽ cộng sáng trong game
def glow(i, r, out, gain=1.): a = E(i); x0, y0 = 1012 - r, 376 - r; p = cv2.copyMakeBorder(np.maximum(0, a - BASE * (1 - a.max(-1, keepdims=True) / 262)), 0, 0, 0, 64, cv2.BORDER_CONSTANT)[max(0, y0):y0 + 2 * r, x0:x0 + 2 * r]; h, w = p.shape[:2]; Y, X = np.indices((h, w)); d = np.hypot(X - r, Y - r) / r; p = p * np.clip((1 - d) * 7, 0, 1)[..., None]; return np.clip(cv2.resize(p, (out, out), interpolation=cv2.INTER_AREA) * gain - 6, 0, 255)
HI = [i for i in (6, 7, 8, 9, 11, 12)]; DO = [17, 18, 19, 21, 22, 23, 24, 26, 27, 28, 31, 34]
def row(L, r, out, per): c = [glow(i, r, out) for i in L]; c += [c[0] * 0] * (-len(c) % per); return np.vstack([np.hstack(c[j:j + per]) for j in range(0, len(c), per)])
HIT_ = row(HI, 120, 150, 6); DOME = row(DO, 268, 320, 4)
open(OUT, 'w', encoding='utf8').write('// Hình của ulti KhoaX cắt từ clip mẫu bằng src/build_than_the.py, đừng sửa tay. TT: khung thần thể [x, y, rộng, cao, lệch x, lệch y so với ngôi sao ở bụng]\nconst TT = ' + json.dumps(R, separators=(',', ':')) + ';\nconst IMGT = {}; for (const [k, s] of Object.entries({\n' + ',\n'.join(f"  {k}: '{v}'" for k, v in (('body', webp(sheet, 74)), ('sky', webp(BG, 78)), ('rock', webp(MT, 84)), ('hit', webp(HIT_, 72)), ('dome', webp(DOME, 68)))) + '\n})) { IMGT[k] = new Image(); IMGT[k].src = s; }\n')
print({k: len(v) for k, v in R.items()}, sheet.shape, os.path.getsize(OUT) // 1024, 'KB')
if len(sys.argv) > 2:
    P = lambda a: Image.fromarray(a.astype(np.uint8)).convert('RGBA'); L = [P(BG), P(MT), P(HIT_), P(DOME)]; o = Image.new('RGBA', (1300, 1500), (60, 30, 70, 255)); o.alpha_composite(L[0], (0, 0)); o.alpha_composite(L[1], (740, 0)); o.alpha_composite(L[2], (0, 410)); o.alpha_composite(L[3].resize((960, 720)), (0, 760)); o.save(sys.argv[2])
