# Cắt hiệu ứng dạng 2 của KhoaX từ clip mẫu: vòng lửa chân, hồi máu, lưỡi trăng, nổ sao. Đưa mọi khung về cùng hệ toạ độ khung 1 (bù máy quay zoom, lia) rồi trừ nền.
import cv2, numpy as np, sys, os, json
from scipy import ndimage as nd
D = sys.argv[1]; F = lambda i: cv2.imread(f'{D}/a{i:03d}.png')[..., ::-1].astype(np.float32); f1 = F(1)
def sq(a): r, g, b = a[..., 0], a[..., 1], a[..., 2]; return ((g > 170) & (r < 110) & (b > 95) & (b < 175) | (r > 190) & (b > 150) & (g < 185) & (g > 110)).astype(np.float32)   # ô cửa sổ xanh, hồng: mốc để bù máy quay
P0 = [(484, 152), (437, 152), (437, 207), (484, 207), (531, 207), (437, 320), (484, 320), (437, 429), (484, 429), (531, 374), (803, 231), (803, 342), (890, 425)]
def boxes(a):
    m = sq(a) > 0; m = nd.binary_opening(m, iterations=3); L, n = nd.label(m); out = []
    for s in nd.find_objects(L):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
        if 14 <= w <= 60 and 1.05 < h / w < 1.6: out.append(((s[1].start + s[1].stop - 1) / 2, (s[0].start + s[0].stop - 1) / 2, w))
    return np.array(out).reshape(-1, 3)
B1 = boxes(f1); print('mốc', len(B1))
def fit(i, guess):   # s, tx, ty: khung i = s * khung 1 + t
    b = boxes(F(i)); best = None
    for s in np.linspace(guess[0] * .9, guess[0] * 1.12, 45):
        for q in b:
            for r in B1:
                t = q[:2] - s * r[:2]
                if abs(t[0] - guess[1]) > 90 or abs(t[1] - guess[2]) > 60: continue
                d = np.sqrt((((s * B1[:, None, :2] + t) - b[None, :, :2]) ** 2).sum(-1)).min(1); v = np.minimum(d, 8).sum()
                if best is None or v < best[0]: best = (v, s, *t)
    return best
def track():   # quãng máy quay của từng khung; bám được khung 1-48 (hồi máu) và 101-159 (chém)
    G = {}; g = (1, 0, 0)
    for i in range(1, 49):
        if i % 5 == 0: continue
        r = fit(i, g)
        if r and (r[1] >= g[0] - .012): g = r[1:]
        G[i] = [float(x) for x in g]
    return G
KX, KV = [101, 104, 107, 109, 113, 117, 121, 127, 131, 136, 139, 141, 144, 149, 153, 159], [-92, -99.5, -108.5, -113, -126.2, -140, -154.2, -170, -180, -194.8, -206, -217, -223.4, -230, -232, -234]
def norm(i, cam, x0, y0, w, h, k):   # khung i về toạ độ khung 1, vùng (x0, y0, w, h), cỡ k
    s, tx, ty = cam; M = np.float32([[s / k, 0, s * x0 + tx], [0, s / k, s * y0 + ty]]); a = cv2.GaussianBlur(F(i), (0, 0), max(.01, .42 * s / k - .3)); return cv2.warpAffine(a, M, (round(w * k), round(h * k)), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT)
def noBox(d, x0, y0, k, m0=None):   # xoá vết ô cửa sổ
    m = np.zeros(d.shape[:2], np.uint8)
    for x, y in [(b[0], b[1]) for b in B1] + P0: cv2.rectangle(m, (int((x - 15 - x0) * k), int((y - 18 - y0) * k)), (int((x + 15 - x0) * k) + 1, int((y + 18 - y0) * k) + 1), 1, -1)
    return cv2.inpaint(d.astype(np.uint8), m, 3, cv2.INPAINT_TELEA).astype(np.float32)
def edge(d, l=0, r=0, t=0, b=0):   # nhạt dần ở mép
    h, w = d.shape[:2]; X, Y = np.arange(w)[None], np.arange(h)[:, None]; k = np.ones((h, w))
    for v, e in ((X, l), (w - 1 - X, r), (Y, t), (h - 1 - Y, b)): k = k * (np.clip(v / e, 0, 1) if e else 1)
    return d * k[..., None]
def sheet(L, per): L = L + [L[0] * 0] * (-len(L) % per); return np.vstack([np.hstack(L[j:j + per]) for j in range(0, len(L), per)])
def webp(a, q):
    import io, base64; from PIL import Image; b = io.BytesIO(); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6); print(a.shape, len(b.getvalue()) // 1024, 'KB'); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
if __name__ == '__main__':
    k = .305; O = {}; META = {}
    # ---- chém: tím, trắng, lơ xanh; trừ nền là phân vị thấp của cả đoạn
    I = [i for i in range(101, 156) if i % 5 not in (0, 3)]; X = (140, 0, 1540, 760); cam = lambda i: (.891, float(np.interp(i, KX, KV)), 3.7); A = np.stack([norm(i, cam(i), *X, k) for i in I]); BG = np.percentile(A, 25, axis=0); C = {}
    for n, i in enumerate(I):
        a = A[n]; d = np.clip(a - BG - 10, 0, 255); mx, mn = a.max(-1), a.min(-1); st = (mx - mn) / np.maximum(mx, 1); ok = a[..., 2] > a[..., 1] * .84; core = (mx > 226) & ok; w = np.clip((st - .2) * 5, 0, 1) * (a[..., 2] > a[..., 1] * .98); w *= np.clip((mx - 62) / 26, 0, 1); w = np.maximum(w, nd.binary_closing(core | (w > .5), iterations=2) * ok); red = (a[..., 0] > a[..., 2] + 30); yy, xx = np.indices(mx.shape); mat = (yy > 240 * k) & (yy < 306 * k) & (xx > (560 - X[0]) * k) & (xx < (770 - X[0]) * k); L_, n_ = nd.label((mx > 120) & ((a[..., 1] >= a[..., 2] - 6) | (st < .36))); z_ = nd.sum(np.ones(mx.shape), L_, range(n_ + 1)); red |= nd.binary_dilation(mat & (L_ > 0) & (z_[L_] < 60)); C[i] = noBox(np.where(core[..., None], np.maximum(d, a * .92), d) * (w * ~red)[..., None], X[0], X[1], k)
    S = [edge(C[i][:, :318], r=26) for i in I if i <= 141]; O['slash'] = webp(sheet(S, 6), 74); META['slash'] = [318, S[0].shape[0], 6, len(S), (648 - X[0]) * k, (660 - X[1]) * k]
    def burst(i, cx, cy, r):   # vụ nổ quanh địch; nửa phải bị mép clip cắt thì soi gương nửa trái
        a = C[i]; x, y = int((cx - X[0]) * k), int((cy - X[1]) * k); p = np.zeros((2 * r, 2 * r, 3), np.float32); y0, y1 = max(0, y - r), min(a.shape[0], y + r); L = a[y0:y1, x - r:x]; p[y0 - y + r:y1 - y + r, :r] = L; p[y0 - y + r:y1 - y + r, r:] = L[:, ::-1]; Rr = a[y0:y1, x:x + r]; w = Rr.shape[1]; p[y0 - y + r:y1 - y + r, r:r + w] = np.maximum(Rr, 0) if w >= r - 2 else p[y0 - y + r:y1 - y + r, r:r + w]; Y, X_ = np.indices((2 * r, 2 * r)); return p * np.clip((1 - np.hypot(X_ - r, Y - r) / r) * 6, 0, 1)[..., None]
    b1 = [burst(i, 1296, 488, 46) for i in (109, 111, 112, 114)]; O['pop'] = webp(sheet(b1, 4), 76); META['pop'] = [92, 92, 4, 4]
    b2 = [burst(i, 1386, 459, 92) for i in I if i >= 136]; O['nova'] = webp(sheet(b2, 5), 72); META['nova'] = [184, 184, 5, len(b2)]
    a = C[137]; c = a[int(200 * k):int(720 * k), int((880 - 140) * k):int((1120 - 140) * k)]; yy, xx = np.indices(c.shape[:2]); c = c * ~((xx < 53) & (yy > 40) & (yy < 68) & (c[..., 1] > c[..., 0]))[..., None]; O['moon'] = webp(edge(c, l=6, r=6, t=4, b=4), 88); META['moon'] = [c.shape[1], c.shape[0]]
    # ---- hồi máu
    LINE = np.array([72, 226, 150], np.float32)
    def san(a, bg, y0, k):   # hàng vạch xanh của sàn: chỗ nào không phải màu vạch là lửa
        yy = np.arange(a.shape[0])[:, None] / k + y0; r = (yy > 598) & (yy < 628); v = np.abs(a - np.median(bg[(yy[:, 0] > 606) & (yy[:, 0] < 618)][:, :8].reshape(-1, 3), 0)).max(-1) > 34; return r & np.ones(a.shape[:2], bool), v
    def vaChan(d, x0, y0, k):   # chân người che lửa: soi gương nửa kia rồi loang vào
        h, w = d.shape[:2]; cx = round((648 - x0) * k); yy, xx = np.indices((h, w)); m = (yy > (500 - y0) * k) & (yy < (652 - y0) * k) & (np.abs(xx - cx) < 88 * k); f = np.zeros_like(d)
        for x in range(w):
            if 0 <= 2 * cx - x < w: f[:, x] = d[:, 2 * cx - x]
        q = np.where(m[..., None], np.maximum(d, f), d); e = m & (q.max(-1) < 26); return np.where(e[..., None], cv2.inpaint(np.clip(q, 0, 255).astype(np.uint8), e.astype(np.uint8), 5, cv2.INPAINT_TELEA) * .85, q)
    G = track(); H = (258, 0, 780, 700); k2 = .305; bg = norm(1, (1, 0, 0), *H, k2); body = np.zeros((720, 1280), np.uint8); cv2.fillPoly(body, [np.array([(580, 190), (715, 190), (720, 330), (800, 360), (820, 560), (700, 650), (550, 650), (455, 560), (530, 330)])], 1); bm = cv2.resize(body[H[1]:H[1] + 700, H[0]:H[0] + 780].astype(np.float32), (bg.shape[1], bg.shape[0])) > .5; bg = np.where(bm[..., None], 16, bg); L, M, TIM, THAY = [], [], [], []
    for i in range(9, 49):
        if i % 5 in (0, 3): continue
        a = norm(i, G[i], *H, k2); al = np.clip(((a - bg).max(-1) - 12) / 40, 0, 1); hang, khac = san(a, bg, H[1], k2); al = np.where(hang, khac * 1., al); d = a * al[..., None]; r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(-1), a.min(-1); st = (mx - mn) / np.maximum(mx, 1); lua = (g_ > 92) & (g_ > r_ + 26) & (g_ > b_ + 14); xanh = (b_ > 120) & (g_ > 120) & (b_ > r_ + 36); tim = (b_ > 62) & (b_ > g_ + 18); w = cv2.GaussianBlur((lua & ~xanh).astype(np.float32), (0, 0), .7); lan = xanh | tim | ((mx > 226) & (st < .3) & (b_ > r_ + 4)); w2 = cv2.GaussianBlur((lan & ~nd.binary_erosion(lua & ~xanh)).astype(np.float32), (0, 0), .7); yy = np.arange(d.shape[0])[:, None]; w = w * (yy > 58); d1 = noBox(d * np.clip(w * 1.3, 0, 1)[..., None], H[0], H[1], k2); L.append(edge(vaChan(d1, H[0], H[1], k2), l=26, r=26, b=6)); THAY.append((720 - G[i][2]) / G[i][0]); d2 = noBox(np.clip(d * 1.05, 0, 255) * np.clip(w2 * 1.3, 0, 1)[..., None], H[0], H[1], k2); M.append(d2); TIM.append(tim)
    # máy quay zoom thì gốc lửa cũng bị xén: vá hàng dưới bằng khung gần nhất còn đủ chân lửa
    full = [j for j, v in enumerate(THAY) if v > 690]; yy = np.arange(L[0].shape[0])[:, None]; L0 = [x.copy() for x in L]
    for j, v in enumerate(THAY):
        if v <= 690: q = full[-1 - (j % 3)]; u = np.clip((yy - ((v - H[1]) * k2 - 16)) / 9, 0, 1)[..., None]; L[j] = L0[j] * (1 - u) + L0[q] * u
    print('khung đủ chân lửa', full)
    # hố đen: máy quay zoom vào nên các khung sau bị xén mất nửa trên; mượn vòng xoáy của các khung đầu, còn nguyên đĩa
    yy = np.arange(M[0].shape[0])[:, None]; top = np.clip((66 - yy) / 14, 0, 1); V6 = [m * (np.where(t, 1, .0)[..., None] if j > 5 else 1) for j, (m, t) in enumerate(zip(M, TIM))]
    for j in range(len(M)):
        if j <= 5: continue
        q = [2, 3, 4, 5, 4, 3][j % 6]; tim = cv2.GaussianBlur(TIM[j].astype(np.float32), (0, 0), 1); M[j] = np.maximum(M[j] * (1 - np.clip(tim * 1.4, 0, 1) * top)[..., None], M[q] * top[..., None])
    M = [edge(m, l=8, r=8, t=3, b=6) for m in M]; O['flow'] = webp(sheet(M, 6), 76); META['flow'] = [M[0].shape[1], M[0].shape[0], 6, len(M), (648 - H[0]) * k2, (660 - H[1]) * k2]
    O['heal'] = webp(sheet(L, 6), 74); META['heal'] = [L[0].shape[1], L[0].shape[0], 6, len(L), (648 - H[0]) * k2, (660 - H[1]) * k2]
    # ---- vòng lửa chân
    V = (478, 500, 344, 190); L = []
    for i in (1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14):
        if i % 5 == 3: continue
        a = norm(i, G[i], *V, k2); full = norm(i, G[i], 400, V[1], 500, V[3], k2); base = np.median(np.concatenate([full[:, :14], full[:, -14:]], 1), 1, keepdims=True); al = np.clip(((a - base)[..., 1] - 9) / 34, 0, 1); hang, khac = san(a, full, V[1], k2); al = np.where(hang, khac * .8, al); d = a * al[..., None]; g_ = a[..., 1]; ok = (g_ > a[..., 0] + 22) & (g_ > a[..., 2] + 8); d = d * cv2.GaussianBlur(ok.astype(np.float32), (0, 0), .6)[..., None]; L.append(edge(vaChan(d, V[0], V[1], k2), l=5, r=5, t=8, b=3))
    O['ring'] = webp(sheet(L, 5), 86); META['ring'] = [L[0].shape[1], L[0].shape[0], 5, len(L), (648 - V[0]) * k2, (660 - V[1]) * k2]
    p = os.path.dirname(os.path.abspath(__file__)) + '/../vu-fx.js'; META = {a: [round(float(v), 1) for v in b] for a, b in META.items()}
    open(p, 'w', encoding='utf8').write('// Hiệu ứng dạng 2 của KhoaX cắt từ clip mẫu bằng src/build_vu_fx.py, đừng sửa tay. Vẽ cộng sáng. [rộng, cao, số cột, số khung, gốc x, gốc y (chân người)]\nconst FXM = ' + json.dumps(META) + ', FXI = {};\nfor (const [k, s] of Object.entries({\n' + ',\n'.join(f"  {a}: '{b}'" for a, b in O.items()) + '\n})) { FXI[k] = new Image(); FXI[k].src = s; }\n'); print(META, os.path.getsize(p) // 1024, 'KB')
    if len(sys.argv) > 2:
        import io, base64; from PIL import Image
        for a, b in O.items(): Image.open(io.BytesIO(base64.b64decode(b.split(',')[1]))).save(f'{sys.argv[2]}/fx_{a}.png')
