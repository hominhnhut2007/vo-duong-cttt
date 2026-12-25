# Cận mặt DEEKAY cho cảnh biến hình (hù, ngoạm): cắt từ src/mau_deekay.png ở nửa cỡ gốc thành ba lớp: thân + tóc, hàm dưới, mặt nạ + sừng + răng trên. Ghi ra canmat.js.
# Chạy: python3 -W ignore src/cat_canmat.py [anh_soi.png]
import os, sys, io, base64
import numpy as np, cv2
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); a = np.asarray(Image.open(os.path.join(H, 'mau_deekay.png')).convert('RGBA')).copy(); h, w = a.shape[:2]
def poly(*P): m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(P, np.int32)], 1); return m > 0
X0, Y0, X1, Y1, K = 40, 20, 700, 700, .5
al = (a[..., 3] > 90).astype(np.uint8); rgb = a[..., :3].copy()
# bịt lỗ thủng nhỏ do tách nền
n, lb, st, _ = cv2.connectedComponentsWithStats(1 - al, connectivity=4); lo = np.isin(lb, [i for i in range(1, n) if st[i, 4] < 1500]); lo &= ~poly((60, 300), (150, 300), (150, 460), (60, 460))
rgb = cv2.inpaint(rgb, cv2.dilate((lo | ((a[..., 3] < 250) & (al > 0) & (cv2.erode(al | lo.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0))).astype(np.uint8), np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA); fg = (al > 0) | lo
so = poly((386, 262), (404, 236), (414, 196), (440, 184), (480, 178), (540, 184), (574, 214), (582, 262), (580, 322), (560, 350), (548, 366), (500, 362), (470, 358), (444, 344), (428, 330), (410, 318), (388, 296))
sung = poly((326, 28), (356, 34), (404, 100), (440, 120), (440, 200), (398, 240), (392, 296), (350, 250), (318, 150), (318, 122), (360, 190), (392, 200), (352, 100)) | poly((446, 40), (500, 44), (516, 90), (508, 192), (470, 192), (474, 110)) | poly((552, 206), (560, 150), (590, 110), (584, 78), (612, 92), (610, 170), (596, 200), (580, 230))
rang = poly((436, 336), (552, 350), (548, 372), (536, 420), (520, 404), (505, 408), (492, 404), (478, 398), (462, 392), (440, 380))
tren = (so | sung) & fg | rang & fg & ((rgb.max(2) > 96) | (np.mgrid[:h, :w][0] < 372))
ham = poly((386, 312), (412, 318), (432, 336), (444, 372), (540, 392), (524, 420), (512, 455), (500, 520), (484, 548), (468, 640), (440, 640), (420, 575), (408, 520), (398, 420)) & fg & ~so
than = fg & ~tren & ~ham
# sau hàm và mặt nạ: tối đen, để khi hàm mở rộng không lộ nền
T = rgb.copy(); hong = poly((400, 300), (560, 330), (550, 376), (440, 366), (406, 350)); hong &= fg; T[hong] = (12, 5, 18); than |= hong
HM = rgb.copy(); HM[ham & (rang | poly((436, 336), (552, 350), (548, 400), (440, 384)))] = (12, 5, 18)
def rut(m, im):
    W, Q = int((X1 - X0) * K), int((Y1 - Y0) * K); f = m[Y0:Y1, X0:X1].astype(np.float32); c = im[Y0:Y1, X0:X1].astype(np.float32); s = cv2.resize(np.dstack([c * f[..., None], f]), (W, Q), interpolation=cv2.INTER_AREA); A = s[..., 3]; c = s[..., :3] / np.maximum(A, .02)[..., None]
    c = (c - 128) * 1.16 + 116; l = c.mean(2, keepdims=True); c = np.clip(l + (c - l) * 1.7 + np.array([2, -7, 11]), 0, 255); on = A > .5; r = cv2.dilate(on.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~on; o = np.zeros((Q, W, 4), np.uint8); o[..., :3] = c; o[..., 3] = on * 255; o[r] = (14, 7, 22, 255); return o
L = [rut(than, T), rut(ham, HM), rut(tren, rgb)]; S = np.concatenate(L, 1); k = S[..., 3] > 0; b = Image.fromarray(S[k][:, :3][None]).quantize(40, method=Image.Quantize.MEDIANCUT, dither=0); S[k, :3] = np.asarray(b.convert('RGB'))[0]; S[~k] = 0
im = Image.fromarray(S, 'RGBA'); u = np.unique(S.reshape(-1, 4), axis=0); P = {tuple(v): i for i, v in enumerate(u)}; ix = np.array([P[tuple(v)] for v in S.reshape(-1, 4)], np.uint8).reshape(S.shape[:2]); p = Image.fromarray(ix, 'P'); p.putpalette(u[:, :3].astype(np.uint8).tobytes()); tr = bytes(int(v[3]) for v in u); o = io.BytesIO(); p.save(o, 'PNG', optimize=True, transparency=tr)
q = lambda x, y: [round((x - X0) * K, 1), round((y - Y0) * K, 1)]
js = f"// Tự sinh từ src/cat_canmat.py, đừng sửa tay. Ba lớp cận mặt DEEKAY xếp ngang: thân, hàm, mặt nạ. khop: khớp hàm; mat: hai con ngươi; mom: giữa miệng\nconst CAN = {{ w: {L[0].shape[1]}, h: {L[0].shape[0]}, khop: {q(410, 330)}, mat: [{q(430, 296)}, {q(517, 285)}], mom: {q(484, 400)}, im: new Image() }}; CAN.im.src = 'data:image/png;base64,{base64.b64encode(o.getvalue()).decode()}';\n"
open(os.path.join(H, '..', 'canmat.js'), 'w', encoding='utf8').write(js); print(len(js), L[0].shape)
if len(sys.argv) > 1:
    G = Image.new('RGB', (im.width * 1, im.height * 3), '#3a6a3a'); G.paste(im, (0, 0), im); W = L[0].shape[1]
    Z = Image.new('RGBA', (W, L[0].shape[0]), '#1a1030')
    for i in range(3): t = im.crop((i * W, 0, i * W + W, im.height)); Z.alpha_composite(t.convert('RGBA'))
    G.paste(Z.resize((W * 2, im.height * 2), 0).convert('RGB'), (0, im.height)); G.save(sys.argv[1])
