# DEEKAY bản mới: cắt từ ảnh mẫu src/mau_deekay.png (đã tách nền, 864x1152) thành các mảnh: tóc, mặt nạ, hàm, thân, đuôi khói, hai cánh tay liền khối, rút về pixel sân (K), ghép vào atlas trong rig.js thay cho con cũ.
# Cánh tay là một mảnh liền vai -> đầu vuốt, linh.js uốn cong ở khuỷu và cổ tay như da thật nên không hở khớp. In ra khung xương DK để dán vào linh.js. Chạy lại được nhiều lần.
import re, base64, io, os, sys
import numpy as np, cv2
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); RIG = os.path.join(H, '..', 'rig.js'); K = .19
src = np.asarray(Image.open(os.path.join(H, 'mau_deekay.png')).convert('RGBA')).astype(np.float32); h, w = src.shape[:2]; rgb, al = src[..., :3], src[..., 3]
yy, xx = np.mgrid[:h, :w]
J = dict(eo=(300, 640), co=(480, 330), vaiL=(250, 340), khuyuL=(82, 520), coL=(100, 815), longL=(135, 950), ngonL=(155, 1080), vaiR=(585, 395), khuyuR=(603, 640), coR=(752, 508), longR=(752, 625), ngonR=(757, 820))
def poly(*P, r=0):
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(P, np.int32)], 1); return m > 0
def dia(c, r): return np.hypot(xx - c[0], yy - c[1]) < r
fg = al > 90
bone = (rgb.min(2) > 118) & (rgb[..., 0] > rgb[..., 2] - 14)
so = poly((398, 262), (408, 232), (418, 196), (440, 186), (480, 180), (540, 186), (572, 214), (580, 262), (576, 318), (556, 350), (548, 372), (520, 384), (470, 402), (440, 392), (430, 372), (412, 318), (392, 296))
rang = poly((428, 340), (560, 340), (548, 386), (520, 400), (520, 432), (440, 420), (436, 392)) & ((rgb.min(2) > 120) | (yy < 366))
sung = poly((330, 30), (352, 36), (400, 105), (430, 120), (436, 200), (398, 236), (392, 300), (350, 250), (318, 150), (318, 128), (360, 190), (390, 200), (352, 100)) | poly((448, 40), (500, 50), (512, 90), (508, 190), (470, 190), (474, 110)) | poly((556, 210), (575, 160), (570, 100), (585, 95), (604, 120), (606, 160), (590, 215), (660, 195), (655, 215), (600, 270), (640, 262), (640, 280), (590, 296), (572, 270))
mat = so | rang | (sung & cv2.dilate((bone & sung).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool))
ham = poly((396, 322), (420, 318), (440, 350), (545, 350), (548, 372), (520, 420), (500, 520), (482, 545), (466, 640), (440, 640), (424, 575), (412, 520), (404, 420)) & fg
tayR = poly((553, 640), (560, 520), (520, 455), (545, 420), (548, 372), (590, 330), (640, 300), (645, 372), (622, 440), (640, 500), (640, 560), (640, 640), (668, 655), (660, 690), (530, 700), (510, 680))
banR = poly((690, 560), (704, 494), (735, 474), (720, 400), (820, 400), (850, 860), (640, 860), (650, 600))
canR = poly((570, 600), (640, 575), (722, 488), (772, 482), (772, 548), (690, 600), (640, 668), (672, 640), (672, 690), (515, 706), (508, 676), (572, 662)) & ~(banR & (xx > 730) & (yy > 545))
bapR = tayR & ~((yy > 655)) & (yy < 660)
bapL = poly((196, 160), (238, 170), (256, 300), (318, 318), (322, 352), (292, 392), (235, 412), (180, 470), (140, 560), (60, 560), (62, 500), (110, 428), (170, 392), (196, 330), (208, 250))
canL = poly((30, 350), (72, 370), (80, 480), (152, 470), (150, 580), (136, 700), (146, 830), (140, 862), (62, 862), (66, 760), (40, 560))
banL = poly((60, 795), (150, 795), (215, 850), (280, 990), (290, 1120), (60, 1120))
than = poly((150, 262), (230, 215), (420, 230), (470, 300), (620, 320), (640, 380), (575, 430), (520, 520), (420, 575), (340, 580), (350, 660), (170, 690), (196, 560), (215, 470), (205, 400), (170, 330))
toc = poly((80, 40), (680, 40), (680, 420), (590, 330), (560, 300), (400, 330), (300, 262), (190, 330), (100, 440), (60, 300)) & ~poly((196, 300), (240, 255), (330, 250), (400, 300), (400, 360), (190, 360))
# ---- thân: chỗ bị hàm, tay, tóc che thì bù màu da rồi tối dần về phía dưới cằm
che = ham | mat | (bapL & ~poly((250, 300), (330, 300), (330, 400), (250, 400))) | (bapR & (xx > 560)) | ~fg
B = rgb.copy(); v = than & che; nho = cv2.resize(np.where(v[..., None], 0, B).astype(np.uint8), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); mn = cv2.resize(v.astype(np.uint8), (nho.shape[1], nho.shape[0]), interpolation=cv2.INTER_NEAREST); bu = cv2.resize(cv2.inpaint(nho, cv2.dilate(mn, np.ones((3, 3), np.uint8)), 6, cv2.INPAINT_TELEA), (w, h)); B[v] = bu[v]
toi = np.clip((xx - 380) / 130, 0, 1) * np.clip((yy - 250) / 60, 0, 1); toi = np.where(than, toi, 0)[..., None] * .8; B = B * (1 - toi) + np.array([30, 23, 38]) * toi
rng = np.random.default_rng(3); mep = 628 + 26 * np.interp(xx[0], np.arange(150, 400, 14), rng.uniform(-1, 1, 18)); than = than & (yy < mep[None])
thanA = than & (fg | (che & poly((210, 300), (600, 315), (604, 395), (550, 410), (500, 455), (446, 520), (405, 566), (380, 572), (240, 420))))
sang = rgb.max(2) > 104; banL &= (cv2.dilate(sang.astype(np.uint8), np.ones((11, 11), np.uint8)) > 0) & ~poly((200, 880), (222, 900), (236, 960), (262, 990), (290, 985), (290, 900), (240, 850)) | poly((60, 795), (150, 795), (190, 860), (180, 920), (60, 1000)) | poly((150, 820), (215, 850), (262, 985), (236, 975), (180, 880))
khoi = poly((192, 905), (228, 960), (290, 995), (300, 1052), (262, 1068), (225, 1040), (206, 985)); banL &= ~khoi
HM = rgb.copy(); HM[rang & (yy > 330)] = (22, 9, 30); HM[(ham) & (yy < 392) & (xx > 432)] = (22, 9, 30)
# ---- đuôi khói: mọi thứ tối hoặc tím đậm từ eo trở xuống, bỏ quầng trắng của nền ảnh, bịt lỗ thủng
lum = rgb.mean(2); sat = rgb.max(2) - rgb.min(2); tay_ = cv2.dilate(((banL & (lum > 96)) | (canL & (xx < 150))).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
vd = poly((150, 566), (404, 566), (480, 660), (520, 760), (540, 720), (560, 690), (640, 690), (690, 800), (706, 900), (706, 1010), (560, 1110), (330, 1128), (150, 1100), (140, 860), (120, 640))
D0 = vd & (al > 40) & ~tay_ & ((lum < 88) | ((sat > 40) & (lum < 150))) & ((yy > 652) | (lum < 74)); D0 = cv2.morphologyEx(D0.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
goc = poly((150, 880), (290, 850), (400, 880), (480, 960), (440, 1040), (280, 1060), (170, 1030)); D0 |= goc # chỗ bàn tay che: bù khói đen để tay nhấc lên không hở
n_, lb_, st_, _ = cv2.connectedComponentsWithStats(D0.astype(np.uint8)); D0 = np.isin(lb_, [q for q in range(1, n_) if st_[q, 4] > 240])
n_, lb_, st_, _ = cv2.connectedComponentsWithStats((~D0).astype(np.uint8), connectivity=4); D0 |= np.isin(lb_, [q for q in range(1, n_) if st_[q, 4] < 700])
DM = rgb.copy(); xau = D0 & ((lum > 128) | tay_ | (al < 120)); nho = cv2.resize(DM.astype(np.uint8), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); mn = cv2.dilate(cv2.resize(xau.astype(np.uint8), (nho.shape[1], nho.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8)); bu = cv2.resize(cv2.inpaint(nho, mn, 5, cv2.INPAINT_TELEA), (w, h)).astype(np.float32); DM[xau] = bu[xau] * np.minimum(1, 34 / np.maximum(1, bu[xau].mean(-1, keepdims=True))); van = np.clip((sat - 34) / 40, 0, 1)[..., None] * (~xau)[..., None]; DM = DM * (1 - van) + (DM * np.array([1.12, .82, 1.5]) + np.array([14, 0, 26])) * van # vân tím rực hơn trên nền khói đen
fgD = D0
taL = (bapL | canL | banL) & fg & ~((yy > 1000) & (xx > 262)); taR = (bapR | (canR & ~((yy > 664) & (xx < 600))) | banR) & fg & ~ham & ~mat
P = { # tên: (mặt nạ, điểm xoay, ảnh)
 'dhair': (toc & fg & ~mat, J['co'], rgb), 'dbody': (thanA, J['eo'], B), 'dtail': (D0, J['eo'], DM), 'dmask': (mat & fg | so, J['co'], rgb), 'djaw': (ham & ~(so & (yy < 330)), J['co'], HM),
 'darL': (taL, J['vaiL'], rgb), 'darR': (taR, J['vaiR'], rgb) }
nen = cv2.resize(fg.astype(np.float32), None, fx=K, fy=K, interpolation=cv2.INTER_AREA)
def rut(m, piv, im): # rút về pixel sân, làm nét, đậm màu tím, viền tối ở mép ngoài thật (mép cắt ở khớp thì không viền)
    M = np.float32([[K, 0, 40.5 - piv[0] * K + 60], [0, K, 40.5 - piv[1] * K + 160]]); W = (330, 380); a = m.astype(np.float32); f = 5
    big = cv2.warpAffine(np.dstack([im * a[..., None] / 255, a]), np.float32([[K * f, 0, M[0, 2] * f], [0, K * f, M[1, 2] * f]]), (W[0] * f, W[1] * f), flags=cv2.INTER_AREA); s = cv2.resize(big, W, interpolation=cv2.INTER_AREA)
    A = s[..., 3]; c = s[..., :3] / np.maximum(A, .02)[..., None] * 255; bl = cv2.GaussianBlur(c, (0, 0), 1); c = np.where(A[..., None] > .4, c + .5 * (c - bl), c); c = (c - 128) * 1.1 + 120; l = c.mean(2, keepdims=True); c = np.clip(l + (c - l) * (1.75 if m is D0 else 2.0), 0, 255); on = A > .46
    n, lb, st, _ = cv2.connectedComponentsWithStats(on.astype(np.uint8), connectivity=8)
    for i in range(1, n):
        if st[i, 4] < 24: on[lb == i] = False
    o = np.zeros((W[1], W[0], 4), np.uint8); o[..., :3] = c; o[..., 3] = on * 255
    F = cv2.warpAffine(fg.astype(np.float32), M, W, flags=cv2.INTER_AREA) if m is not thanA and m is not D0 else cv2.warpAffine((D0 if m is D0 else fg | thanA).astype(np.float32), M, W, flags=cv2.INTER_AREA)
    r = cv2.dilate(on.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))).astype(bool) & ~on & (F < .5); o[r] = (24, 13, 34, 255); return o, 100, 200
out = {n: rut(*v) for n, v in P.items()}
# ---- hốc mắt: tím sáng; bản G (gầm, ra chiêu): mắt trắng, vết nứt mặt nạ rực tím
def mat_(o, G):
    a = o[0].copy(); X, Y = o[1], o[2]
    for (ex, ey), r in (((430, 296), 1), ((518, 283), 1)):
        x, y = X + round((ex - J['co'][0]) * K), Y + round((ey - J['co'][1]) * K)
        V = {1: 'ffffff', 2: 'd070ff', 3: '8a2cd8', 4: '3a1060'}; Q = [(dx, dy, V[1 if dy == 0 and abs(dx) < 2 else 2 if abs(dx) + abs(dy) * 1.5 < 3 else 3 if abs(dx) + abs(dy) * 1.4 < 4 else 4]) for dy in range(-2, 3) for dx in range(-3, 4) if abs(dx) + abs(dy) * 1.4 < 5]
        for dx, dy, c in Q:
            c = c if not G else {'3a1060': '8a2cd8', '8a2cd8': 'e0a0ff', 'd070ff': 'ffffff'}.get(c, c); a[y + dy, x + dx] = [int(c[i:i + 2], 16) for i in (0, 2, 4)] + [255]
    if G:
        S = np.zeros_like(a[..., 0]); 
        for L in ([(505, 190), (512, 230), (522, 262)], [(470, 200), (462, 250), (470, 320), (476, 360)], [(545, 215), (552, 262), (545, 330)], [(430, 215), (424, 262)]): cv2.polylines(S, [np.array([[X + round((p - J['co'][0]) * K), Y + round((q - J['co'][1]) * K)] for p, q in L], np.int32)], False, 1)
        k = (S > 0) & (a[..., 3] > 0); a[k] = (190, 96, 255, 255)
    return a, X, Y
crop = {}
out['dmaskG'] = (out['dmask'][0].copy(), *out['dmask'][1:])
for n, (a, X, Y) in out.items(): q, p = np.where(a[..., 3] > 0); x0, y0 = p.min(), q.min(); crop[n] = (a[y0:q.max() + 1, x0:p.max() + 1], int(X - x0), int(Y - y0))
a, X, Y = crop['darL']; crop['darR'] = (a[:, ::-1].copy(), a.shape[1] - 1 - X, Y) # tay phải trong ảnh đang gập gắt, duỗi ra là méo: dùng tay trái (gần thẳng) lật gương
# bảng màu chung cho cả con
al_ = np.concatenate([a[a[..., 3] > 0][:, :3] for a, _, _ in crop.values()]); bang = Image.fromarray(al_[None].astype(np.uint8)).quantize(56, method=Image.Quantize.MEDIANCUT, dither=0); N = np.asarray(bang.convert('RGB'))[0]; i = 0
for n, (a, X, Y) in crop.items(): k = a[..., 3] > 0; c = int(k.sum()); a[k, :3] = N[i:i + c]; i += c
crop['dmaskG'] = mat_(crop['dmaskG'], 1); crop['dmask'] = mat_(crop['dmask'], 0) # vẽ sau khi gộp màu để mắt không bị phai
# ---- ghép atlas
s = open(RIG, encoding='utf8').read(); m = re.search(r"IMG\.src = 'data:image/png;base64,([^']+)'", s); im = Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA'); mt = re.search(r"const SHEET = \{(.*?)\};", s)
SH = {k: [int(v) for v in re.split(r',\s*', b)] for k, b in re.findall(r"(\w+): \[([^\]]+)\]", mt[1])}; A = np.asarray(im).copy()
for n in ('dhair', 'dbody', 'dmask', 'dmaskG', 'djaw', 'dtail', 'darL', 'darR', 'duL', 'duR', 'dfL', 'dfR', 'dhL', 'dhR'):
    if n in SH: x, y, W, Q, _, _ = SH.pop(n); A[y:y + Q, x:x + W] = 0
bot = max(v[1] + v[3] for v in SH.values()) + 1; X, Y, row = 0, bot, 0
for n, (a, px, py) in sorted(crop.items(), key=lambda z: -z[1][0].shape[0]):
    q, W = a.shape[:2]
    if X + W > 190: X = 0; Y += row + 1; row = 0
    SH[n] = [X, Y, W, q, px, py]; X += W + 1; row = max(row, q)
B_ = Image.new('RGBA', (190, Y + row + 1)); B_.paste(Image.fromarray(A[:min(bot, A.shape[0])]), (0, 0))
for n in crop: B_.paste(Image.fromarray(crop[n][0], 'RGBA'), tuple(SH[n][:2]))
b = io.BytesIO(); B_.save(b, 'PNG', optimize=True); s = s.replace(m[1], base64.b64encode(b.getvalue()).decode()).replace(mt[0], 'const SHEET = {' + ', '.join(f'{k}: [' + ', '.join(map(str, v)) + ']' for k, v in SH.items()) + '};'); open(RIG, 'w', encoding='utf8').write(s)
d = lambda a, b: [round((J[b][0] - J[a][0]) * K, 1), round((J[b][1] - J[a][1]) * K, 1)]
print('neck', d('eo', 'co'), 'sh', [d('eo', 'vaiL'), d('eo', 'vaiR')], 'up', [d('vaiL', 'khuyuL'), d('vaiR', 'khuyuR')], 'fo', [d('khuyuL', 'coL'), d('khuyuR', 'coR')], 'hd', [d('coL', 'longL'), d('coR', 'longR')], 'ngon', [d('coL', 'ngonL'), d('coR', 'ngonR')], B_.size, len(b.getvalue()))
if len(sys.argv) > 1: # ảnh soi: từng mảnh, và ghép lại theo khung
    T = Image.new('RGB', (1500, 900), '#6a8a6a'); x = y = 8; r_ = 0
    for n, (a, px, py) in crop.items():
        t = Image.fromarray(a, 'RGBA').resize((a.shape[1] * 4, a.shape[0] * 4), 0)
        if x + t.width > 1050: x = 8; y += r_ + 8; r_ = 0
        T.paste(t, (x, y), t); x += t.width + 8; r_ = max(r_, t.height)
    pos = dict(dhair='co', dbody='eo', dtail='eo', dmask='co', djaw='co', darL='vaiL', darR='vaiR')
    for n in ('dhair', 'dbody', 'dtail', 'darL', 'djaw', 'dmask', 'darR'): a, px, py = crop[n]; c = J[pos[n]]; t = Image.fromarray(a, 'RGBA').resize((a.shape[1] * 3, a.shape[0] * 3), 0); T.paste(t, (int(1010 + round(c[0] * K - px) * 3), int(30 + round(c[1] * K - py) * 3)), t)
    T.save(sys.argv[1])
