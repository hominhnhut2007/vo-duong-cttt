# Cắt dạng 2 của DKDZ và DEEKAY từ ảnh mẫu (src/mau_dang2.png: 1 điểm ảnh = 1 pixel sân, lấy mẫu từ ảnh gốc lưới 6,82), ghép vào atlas trong rig.js.
# LƯU Ý: phần DEEKAY ở đây là bản cũ; chạy xong file này phải chạy tiếp src/cat_deekay.py để lấy lại DEEKAY mới.
# Chạy sau src/ao_trang.py (mượn mảnh kiếm tím, bàn tay). Quần, chân, crocs tím dùng chung mảnh dạng 1, không sửa.
import re, base64, io, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); RIG = os.path.join(H, '..', 'rig.js'); s = open(RIG, encoding='utf8').read()
m = re.search(r"IMG\.src = 'data:image/png;base64,([^']+)'", s); im = Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA')
SH = {k: [int(v) for v in re.split(r',\s*', b)] for k, b in re.findall(r"(\w+): \[([^\]]+)\]", re.search(r"const SHEET = \{(.*?)\};", s)[1])}
A = np.asarray(im).astype(int); N = np.asarray(Image.open(os.path.join(H, 'mau_dang2.png')).convert('RGB')).astype(int); r, g, b = N[..., 0], N[..., 1], N[..., 2]; lum = N.sum(-1) / 3; h, w = lum.shape; yy, xx = np.mgrid[:h, :w]
HX, HY = 71, 167   # hông trong ảnh mẫu
INK = [28, 15, 20, 255]; RIM = [21, 10, 42, 255]
def poly(P): i = Image.new('L', (w, h), 0); ImageDraw.Draw(i).polygon([tuple(p) for p in P], fill=1); return np.asarray(i) > 0
def big(k, n=1): lab, c = nd.label(k, np.ones((3, 3))); sz = nd.sum(k, lab, range(1, c + 1)); o = np.zeros_like(k); [o.__ior__(lab == i + 1) for i in np.argsort(sz)[::-1][:n]]; return o
RGBA = np.dstack([N, np.full((h, w), 255)])
out = {}
def put(n, mask, piv, src=None):
    src = RGBA if src is None else src; ys, xs = np.where(mask); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; a = src[y0:y1, x0:x1].copy(); a[~mask[y0:y1, x0:x1]] = 0; out[n] = (a, int(round(piv[0] - x0)), int(round(piv[1] - y0)))
def old(n): x, y, W, Q, px, py = SH[n]; return A[y:y + Q, x:x + W].copy(), px, py
cloth = (lum > 128) & (abs(r - b) < 42) & (b >= r - 6); gold = (r > b + 45) & (lum > 95); white = [250, 250, 253, 255]; pale = [222, 220, 238, 255]; fold = [186, 183, 210, 255]
# ---- thân áo: thêm phần bị tay che, cổ áo tách riêng để đè lên cổ
tp = poly([(56, 129), (64, 125), (67, 130), (73, 137), (83, 130), (86, 133), (86, 149), (84, 152), (85, 158), (88, 160), (83, 164), (76, 167), (66, 167), (55, 161), (58, 157), (58, 146), (56, 143)])
T = RGBA.copy(); tk = tp & (cloth | gold | ((lum > 70) & (xx > 58) & (xx < 85) & (yy > 134))); hole = poly([(57, 129), (63, 127), (85, 131), (86, 150), (58, 150)]) & ~tk; T[hole] = pale; sk = poly([(66, 126), (74, 126), (80, 132), (74, 138), (68, 134)]) & ~cloth; T[sk] = [150, 104, 72, 255]; tk |= hole | sk
put('torso3', tk, (HX, HY), T)
ck = (poly([(63, 125), (67, 125), (73, 136), (72, 141), (66, 138), (62, 131)]) | poly([(73, 137), (77, 133), (84, 130), (86, 134), (80, 139), (74, 140)])) & cloth & ~((xx > 66) & (yy < 130)); put('collar3', ck, (HX, HY))
# ---- tay áo ngắn, ống tay trong
def sleeve(n, o, P, piv, cap):
    k = poly(P) & cloth; S = RGBA.copy(); hem = nd.binary_dilation(k, np.ones((3, 3))) & ~k & (lum < 75) & ((xx < 57) & (yy > 136) if 'B' in n else (xx > 85) & (yy > 147)); S[hem] = INK; c = (np.hypot(xx - cap[0], yy - cap[1]) < cap[2]) & ~k; S[c] = white; put(n, big(k | c | hem), piv, S)
sleeve('sleeveB3', 'sleeveB', [(41, 136), (57, 128), (59, 131), (59, 143), (49, 144), (46, 141)], (54, 134), (54, 135, 5.5)); sleeve('sleeveF3', 'sleeveF', [(84, 131), (90, 133), (99, 149), (89, 157), (85, 151)], (87, 138), (87, 138, 4.6))
for n in ('foreB', 'foreBx', 'foreF', 'foreFx'):
    a, px, py = old(n); ox, oy = ((40, 142) if 'B' in n else (95, 153)); ox -= px; oy -= py; ax = np.array((12, 5.5) if 'B' in n else (13.5, 8.5)); L = np.hypot(*ax); ln = .52 if 'B' in n else .66
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if not a[y, x, 3]: continue
            X, Y = x + ox, y + oy; d = ((x - px) * ax[0] + (y - py) * ax[1]) / L / L; dark = a[y, x, :3].sum() < 210
            if cloth[Y, X] and d < ln + .16: a[y, x] = RGBA[Y, X]
            elif d < ln: a[y, x] = INK if dark else pale
    out[n + '3'] = (a, px, py)
for n in ('upF', 'upB'):
    a, px, py = old(n); a[a[..., 3] > 0] = white; o = a[..., 3] > 0; a[o & ~np.roll(o, 2, 0)] = pale; out[n + '3'] = (a, px, py)
# ---- đầu: tóc dựng, kính sáng
hk = poly([(59, 97), (97, 97), (97, 122), (90, 124), (89, 128), (82, 135), (75, 137), (68, 132), (65, 127), (58, 118)]) & ((b - r < 15) & ~((abs(r - 35) < 6) & (abs(g - 39) < 6) & (abs(b - 53) < 7)) | (lum > 70) & (xx > 63) & (xx < 90) & (yy > 115))
hk &= ~(cloth & ((yy > 125) & (xx < 69) | (yy > 128) & (xx > 72))); hk &= ~((yy > 134) & (xx > 76)); hk = nd.binary_fill_holes(big(nd.binary_closing(hk, np.ones((2, 2))))) ; put('head3', hk, (71, 133))
HH = RGBA.copy(); SK = [214, 160, 112, 255]
for x0, x1 in ((74, 81), (84, 89)): HH[122:127, x0:x1] = SK; HH[124, x0:x1] = [44, 26, 22, 255]; HH[121, x0:x1] = [44, 26, 22, 255]
HH[129:132, 78:83] = [92, 34, 34, 255]; HH[130, 79:82] = [236, 230, 218, 255]; put('headH3', hk, (71, 133), HH)
# ================= DEEKAY =================
sword = (b > 150) & (b > g + 50) & (xx > 110) | (lum > 165) & (xx > 118) & (yy > 104) & ~((xx > 145) | (yy < 104)); body = (r - g > 1) & (b > r + 4) | (lum < 24) & (r >= g); claw = (lum > 85) & (abs(r - b) < 40)
face = poly([(51, 44), (56, 38), (60, 35), (69, 35), (74, 39), (78, 45), (80, 52), (79, 59), (75, 65), (71, 70), (68, 74), (60, 74), (56, 68), (52, 60), (50, 53)]); bone = (lum > 92) & (abs(r - b) < 60)
hr = (poly([(42, 16), (51, 16), (50, 30), (57, 40), (56, 46), (48, 46), (42, 34)]) | poly([(78, 16), (87, 16), (87, 34), (82, 46), (73, 46), (72, 40), (80, 32)]) | poly([(43, 43), (47, 44), (52, 52), (52, 60), (48, 59)]) | poly([(85, 43), (81, 45), (78, 52), (78, 60), (82, 58)])) & bone
mk = face | hr; ring = nd.binary_dilation(mk) & ~mk & (yy < 76); M = RGBA.copy(); M[ring] = RIM; mk |= ring; C = (64, 70)
jaw = mk & (yy >= 66); J = M.copy(); put('djaw', jaw, C, J); up = mk & (yy < 67); put('dmask', up, C, M); E = M.copy(); e = face & (yy > 48) & (yy < 56) & (b > g + 40); E[e] = np.where((lum[e] > 150)[:, None], [255, 255, 255, 255], [214, 140, 255, 255]); put('dmaskG', up, C, E)
hp = poly([(4, 16), (48, 16), (62, 19), (74, 22), (80, 34), (80, 46), (72, 50), (54, 50), (52, 60), (46, 61), (40, 58), (32, 58), (26, 63), (20, 70), (15, 79), (10, 78), (4, 70)]); hk2 = hp & body & ~(hr | face); hk2 |= poly([(52, 34), (76, 34), (76, 48), (52, 48)]) & ~hk2; HR = RGBA.copy(); HR[(face | hr) & hk2] = [34, 16, 66, 255]; hk2 = big(hk2, 3); put('dhair', hk2, C, HR)
B = RGBA.copy(); man = poly([(58, 96), (98, 96), (98, 168), (36, 168), (36, 139), (50, 130), (60, 124)]) & ((xx >= 60) | (yy > 128)); mirror = np.clip(128 - xx, 0, w - 1); B2 = B[yy, mirror]; q = man & (xx > 64); B[q] = B2[q]; dk = poly([(48, 58), (80, 58), (76, 76), (52, 76)]) & (face | mk); B[dk] = [26, 13, 52, 255]
q = (yy > 97) & (xx > 58) & (xx <= 64); B[q] = B[yy, np.clip(xx - 9, 0, w - 1)][q]
bad = (B[..., 2] - B[..., 0] < 16) & (yy > 96); near = nd.distance_transform_edt(bad, return_distances=False, return_indices=True); B = np.where(bad[..., None], B[near[0], near[1]], B)
tb = poly([(40, 63), (50, 58), (79, 58), (90, 63), (99, 66), (106, 75), (102, 82), (94, 86), (91, 92), (89, 101), (85, 112), (81, 122), (77, 128), (51, 128), (47, 122), (42, 112), (38, 100), (34, 92), (31, 84), (23, 80), (23, 73), (30, 66)]); bd = (B[..., 0] - B[..., 1] > 1) | (B[..., :3].sum(-1) < 80); tb &= bd; tb = nd.binary_fill_holes(big(nd.binary_closing(tb, np.ones((3, 3))))); B[(B[..., :3].sum(-1) > 330) & tb] = [70, 44, 128, 255]; put('dbody', tb, (64, 122), B)
def limb(n, P, piv, extra=None):
    k = poly(P) & (body | claw) & ~sword; k = nd.binary_fill_holes(big(nd.binary_closing(k, np.ones((2, 2))))); S = RGBA.copy(); bad = k & ~(body | claw) | k & sword; S[bad] = [44, 24, 84, 255]; ring = nd.binary_dilation(k) & ~k; S[ring] = RIM; put(n, k | ring, piv, S)
limb('duL', [(13, 86), (18, 77), (23, 73), (31, 70), (40, 77), (37, 88), (33, 94), (22, 94), (18, 93)], (33, 78)); limb('dfL', [(4, 88), (9, 85), (12, 83), (19, 84), (21, 92), (21, 101), (32, 102), (40, 110), (40, 117), (32, 127), (19, 132), (8, 131), (0, 127), (0, 101), (4, 98)], (16, 88))
limb('duR', [(90, 82), (92, 73), (100, 70), (108, 75), (118, 80), (119, 92), (110, 93), (96, 91)], (95, 78)); limb('dfR', [(109, 82), (119, 80), (127, 86), (133, 92), (136, 97), (147, 97), (152, 101), (152, 112), (150, 128), (144, 126), (142, 108), (134, 110), (132, 128), (124, 128), (112, 124), (113, 117), (122, 116), (121, 101), (112, 99), (108, 92)], (114, 87))
# ---- ghép atlas
for k in list(SH):
    if k in out: del SH[k]
old_h = 342; base = im.crop((0, 0, 190, old_h)); X = 0; Y = old_h + 1; row = 0; place = {}
SH = {k: v for k, v in SH.items() if v[1] < old_h}
for n, (a, px, py) in sorted(out.items(), key=lambda z: -z[1][0].shape[0]):
    q, W = a.shape[:2]
    if X + W > 190: X = 0; Y += row + 1; row = 0
    place[n] = (X, Y, W, q, px, py); X += W + 1; row = max(row, q)
B_ = Image.new('RGBA', (190, Y + row + 1)); B_.paste(base, (0, 0))
for n, (a, px, py) in out.items(): B_.paste(Image.fromarray(a.astype('uint8'), 'RGBA'), place[n][:2])
SH.update({n: list(v) for n, v in place.items()}); buf = io.BytesIO(); B_.save(buf, 'PNG', optimize=True)
s = s.replace(m[1], base64.b64encode(buf.getvalue()).decode()); s = re.sub(r"const SHEET = \{.*?\};", lambda _: 'const SHEET = { ' + ', '.join(f"{k}: [{', '.join(map(str, v))}]" for k, v in SH.items()) + ' };', s, count=1); open(RIG, 'w', encoding='utf8').write(s)
B_.crop((0, old_h, 190, B_.height)).save('/tmp/dq/new.png'); print(B_.size, len(buf.getvalue()), {k: v[2:] for k, v in place.items()})
