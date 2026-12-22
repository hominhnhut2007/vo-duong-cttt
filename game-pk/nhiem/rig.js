// Khung pixel của Nhiệm, nét theo Duy Khương. Mọi hình tô theo hàng điểm ảnh nên mép cứng, không khử răng cưa.
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
const SPRK = .63; // vẽ đầy đủ khoảng 185 px rồi thu về khoảng 120 px trong sân, cùng chuẩn với cả nhóm
function blit(px, py, k = SPRK, dy = 0) { STYLE.blit(g, off, px, py, k, dy); } // chốt pixel chung: shared/style.js
const R = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l]; // 0 độ là chỉ xuống, dương là ra trước
const plus = (p, v) => [p[0] + v[0], p[1] + v[1]];
const IMG = { decode: () => Promise.resolve() }; // Nhiệm vẽ hoàn toàn bằng code, không có ảnh để chờ

function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#1a1024') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function pline(P, w, c) { // đường khối vuông cho hiệu ứng
  g.fillStyle = c;
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(3, w * .42)) || 1;
    for (let k = 0; k <= n; k++) g.fillRect(Math.round((lerp(x0, x1, k / n) - w / 2) / 2) * 2, Math.round((lerp(y0, y1, k / n) - w / 2) / 2) * 2, w, w);
  }
}

/* ---------- tô điểm ảnh ---------- */
const OUT = '#140f1a';
/* tô thẳng vào bộ nhớ: thân ghép từ mấy nghìn nét 1 điểm ảnh, gọi fillRect từng nét tốn hơn 10 ms mỗi khung.
 * SOFT.on: scan, edged, dots của khung thân ghi màu vào mảng, softFlush() đẩy cả lớp ra canvas một lần. */
const SOFT = { on: false, im: null, u: null, w: 0, h: 0, x0: 0, y0: 0, x1: 0, y1: 0 }, RGBA = new Map();
const rgba = c => { let v = RGBA.get(c); if (v === undefined) { const h = c.length === 4 ? [...c.slice(1)].map(q => q + q).join('') : c.slice(1); v = (0xff000000 | parseInt(h.slice(4, 6), 16) << 16 | parseInt(h.slice(2, 4), 16) << 8 | parseInt(h.slice(0, 2), 16)) >>> 0; RGBA.set(c, v); } return v; };
function softRect(x, y, w, h, v) {
  const a = Math.max(0, x), b = Math.min(SOFT.w, x + w), q = Math.min(SOFT.h, y + h); if (a >= b) return;
  for (let j = Math.max(0, y); j < q; j++) SOFT.u.fill(v, j * SOFT.w + a, j * SOFT.w + b);
  if (a < SOFT.x0) SOFT.x0 = a; if (b > SOFT.x1) SOFT.x1 = b; if (y < SOFT.y0) SOFT.y0 = Math.max(0, y); if (q > SOFT.y1) SOFT.y1 = q;
}
function softClear() { SOFT.u.fill(0); SOFT.x0 = SOFT.w; SOFT.y0 = SOFT.h; SOFT.x1 = SOFT.y1 = 0; }
function softFlush(c) { if (SOFT.x1 > SOFT.x0 && SOFT.y1 > SOFT.y0) c.putImageData(SOFT.im, 0, 0, SOFT.x0, SOFT.y0, SOFT.x1 - SOFT.x0, SOFT.y1 - SOFT.y0); }
const soft = c => SOFT.on && c === sctx;
function spans(P) { // quét đa giác thành các đoạn ngang [x, y, rộng, ...]
  const n = P.length, out = [], xs = []; let lo = 1e9, hi = -1e9; for (const p of P) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
  for (let y = Math.floor(lo), bot = Math.ceil(hi); y <= bot; y++) {
    const q = y + .5; xs.length = 0;
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1 === n ? 0 : i + 1], y0 = a[1], y1 = b[1]; if ((y0 <= q) !== (y1 <= q)) xs.push(a[0] + (q - y0) * (b[0] - a[0]) / (y1 - y0)); }
    if (xs.length > 2) xs.sort((a, b) => a - b); else if (xs.length === 2 && xs[0] > xs[1]) { const z = xs[0]; xs[0] = xs[1]; xs[1] = z; }
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) out.push(a, y, b - a); }
  }
  return out;
}
function scan(c, P, col, dx = 0, dy = 0) { const s = spans(P); if (soft(c)) { const v = rgba(col); for (let i = 0; i < s.length; i += 3) softRect(s[i] + dx, s[i + 1] + dy, s[i + 2], 1, v); return; } c.fillStyle = col; for (let i = 0; i < s.length; i += 3) c.fillRect(s[i] + dx, s[i + 1] + dy, s[i + 2], 1); }
function edged(c, P, col, out) { // tô kèm viền 1 điểm ảnh bốn phía: quét một lần rồi dùng lại
  const s = spans(P);
  if (soft(c)) { const o = rgba(out), v = rgba(col); for (let i = 0; i < s.length; i += 3) { softRect(s[i] - 1, s[i + 1], s[i + 2] + 2, 1, o); softRect(s[i], s[i + 1] - 1, s[i + 2], 3, o); } for (let i = 0; i < s.length; i += 3) softRect(s[i], s[i + 1], s[i + 2], 1, v); return; }
  c.fillStyle = out;
  for (let i = 0; i < s.length; i += 3) { c.fillRect(s[i] - 1, s[i + 1], s[i + 2] + 2, 1); c.fillRect(s[i], s[i + 1] - 1, s[i + 2], 3); }
  c.fillStyle = col; for (let i = 0; i < s.length; i += 3) c.fillRect(s[i], s[i + 1], s[i + 2], 1);
}
const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]);
function bar(a, b, wa, wb = wa) { // thanh thuôn, đầu tròn
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), P = [];
  for (let i = 0; i <= 6; i++) { const q = an + Math.PI / 2 + i / 6 * Math.PI; P.push([a[0] + Math.cos(q) * wa / 2, a[1] + Math.sin(q) * wa / 2]); }
  for (let i = 0; i <= 6; i++) { const q = an - Math.PI / 2 + i / 6 * Math.PI; P.push([b[0] + Math.cos(q) * wb / 2, b[1] + Math.sin(q) * wb / 2]); }
  return P;
}
function dots(c, pts, w, col) { const on = soft(c), v = on ? rgba(col) : 0; if (!on) c.fillStyle = col; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let k = 0; k <= n; k++) { const x = Math.round(lerp(a[0], b[0], k / n) - w / 2), y = Math.round(lerp(a[1], b[1], k / n) - w / 2); if (on) softRect(x, y, w, w, v); else c.fillRect(x, y, w, w); } } }

/* ---------- đầu: vẽ từng điểm ảnh ở cỡ thật, nhìn 3/4 sang phải ---------- */
// tóc bạc khói ánh tím (sáng → tối), da, gọng kính browline, dây tai nghe
const HAIR = ['#e8e4f0', '#c9c4d6', '#a59fb6', '#7d7790', '#5c566e'];
const SKIN = '#f0b58a', SKIN_D = '#d18f66', SKIN_DD = '#a8654a', SKIN_H = '#ffd2ad';
const FRAME = '#3a3d48', SILVER = '#b9bfce', LENS2 = '#7fd8ff';
const HW = 76, HH = 80, HAX = 34, HAY = 72; // khung đầu và điểm neo cổ trong khung (mọi toạ độ vẽ bên dưới dời xuống 6 px)
const hairCv = Object.assign(document.createElement('canvas'), { width: HW, height: HH }), hairCv2 = Object.assign(document.createElement('canvas'), { width: HW, height: HH }), hairMask = Object.assign(document.createElement('canvas'), { width: HW, height: HH });
function drawHead(c, form, eye) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, HW, HH); c.imageSmoothingEnabled = false; c.translate(0, 6);
  const px = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const fill = (P, col, edge = true) => { if (edge) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) scan(c, P, OUT, x, y); scan(c, P, col); };
  const ln = (pts, col, w = 1) => dots(c, pts, w, col);
  // cổ ngắn, cằm chồng lên
  fill([[29, 52], [43, 56], [42, 70], [30, 70]], SKIN_D);
  scan(c, [[29, 56], [36, 59], [35, 70], [30, 70]], SKIN_DD);
  // khối đầu và mặt tròn đầy
  const FACE = [[20, 30], [24, 21], [34, 15], [46, 15], [56, 21], [60, 29], [61, 37], [61, 45], [58, 52], [54, 57], [48, 61], [42, 62], [36, 60], [30, 56], [26, 50], [22, 44], [20, 37]];
  fill(FACE, SKIN);
  scan(c, [[20, 37], [26, 36], [30, 44], [32, 52], [38, 58], [42, 62], [36, 60], [30, 56], [26, 50], [22, 44]], SKIN_D); // má sau trong bóng
  scan(c, [[30, 56], [36, 58], [42, 60], [48, 59], [54, 56], [48, 61], [42, 62], [36, 60]], SKIN_DD);               // dưới cằm
  ln([[57, 41], [59, 45]], SKIN_H, 2); px(55, 49, SKIN_H, 2, 1);                                                    // gò má sáng
  // tai sau, nút tai nghe
  fill(oval(23.5, 44, 3.5, 5, 14), SKIN); scan(c, oval(24, 44.5, 1.8, 3, 10), SKIN_D); px(23, 43, SKIN_DD, 1, 3);
  px(25, 44, '#2a2a30', 2, 3); px(25, 44, '#55565f');
  // mắt: 0 thả lỏng, 1 quyết tâm, 2 nhắm đau
  const eyeL = [34, 40], eyeR = [50, 40];
  if (eye === 2) { ln([[34, 38], [38, 40], [34, 42]], '#2a1f2a'); ln([[53, 38], [50, 40], [53, 42]], '#2a1f2a'); }
  else {
    const h = eye === 1 ? 1 : 2, lid = eye === 1 ? '#5a3328' : '#7a4a3a';
    px(eyeL[0], eyeL[1], '#ffffff', 6, h); px(eyeL[0] + 2, eyeL[1] - (h - 1), '#2a1f2a', 3, h + 1); ln([[eyeL[0] - 1, eyeL[1] - 1], [eyeL[0] + 6, eyeL[1] - (eye === 1 ? 0 : 1)]], lid);
    px(eyeR[0], eyeR[1], '#ffffff', 4, h); px(eyeR[0] + 1, eyeR[1] - (h - 1), '#2a1f2a', 2, h + 1); ln([[eyeR[0] - 1, eyeR[1] - (eye === 1 ? 0 : 1)], [eyeR[0] + 4, eyeR[1] - 1]], lid);
  }
  // mũi và miệng
  ln([[53, 42], [56, 48]], SKIN_D); px(56, 48, SKIN_H, 1, 1); ln([[53, 50], [56, 50]], SKIN_DD);
  if (eye === 2) { fill(oval(50, 54, 4, 2.6, 12), '#3a1418', false); px(48, 53, '#f4f0ea', 4, 1); }
  else { ln([[46, 53], [53, 53]], '#9c4a40'); px(47, 54, '#d98a78', 6, 2); px(48, 54, '#e8a690', 3, 1); if (eye === 1) px(45, 53, '#9c4a40'); }
  // kính browline: thanh trên đậm, viền dưới bạc mảnh, gọng ra sau tai
  const lens = form === 2 ? LENS2 : '#e2ebf2', glint = form === 2 ? '#ffffff' : '#f8fbff';
  for (const [x0, x1, y1] of [[29, 43, 44], [47, 57, 43]]) {
    scan(c, [[x0, 36], [x1, 36], [x1, y1 - 1], [x1 - 2, y1], [x0 + 2, y1], [x0, y1 - 1]], lens + (form === 2 ? '' : ''));
    if (form !== 2) { c.globalAlpha = 1; }
    ln([[x0, y1 - 1], [x0 + 2, y1], [x1 - 2, y1], [x1, y1 - 1]], SILVER);
    ln([[x0, 37], [x0, y1 - 2]], SILVER); ln([[x1, 37], [x1, y1 - 2]], SILVER);
    px(x0, 34, FRAME, x1 - x0 + 1, 3); px(x0 + 1, 34, '#5a5e6c', x1 - x0 - 3, 1);
    ln([[x0 + 3, y1 - 3], [x0 + 6, 38]], glint);
  }
  px(43, 36, FRAME, 4, 2); ln([[29, 36], [25, 40]], FRAME); // cầu kính, gọng
  if (form !== 2) { // mắt nhìn qua tròng trong
    if (eye !== 2) { px(eyeL[0] + 2, eyeL[1] - (eye === 1 ? 0 : 1), '#2a1f2a', 3, 2); px(eyeR[0] + 1, eyeR[1] - (eye === 1 ? 0 : 1), '#2a1f2a', 2, 2); }
    else { ln([[34, 38], [38, 40], [34, 42]], '#2a1f2a'); ln([[53, 38], [50, 40], [53, 42]], '#2a1f2a'); }
  }
  // tóc: lớp dưới sẫm, các lọn bông xoè từ đường ngôi giữa rủ hai bên tới gọng kính
  const HAIRP = [[14, 46], [10, 38], [9, 28], [12, 18], [18, 10], [27, 4], [38, 1], [49, 2], [58, 7], [65, 14], [69, 23], [68, 31], [65, 37], [61, 36], [57, 33], [53, 34], [49, 30], [45, 26], [41, 30], [36, 33], [31, 31], [27, 35], [24, 39], [21, 46], [17, 49]];
  const body = c; c = hairCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 6); c.clearRect(-2, -8, HW + 4, HH + 4);
  scan(c, HAIRP, HAIR[3]);
  const lock = (root, mid, tip, w, col, hi) => { // lọn tóc thuôn: gốc rộng w, cong qua mid, nhọn ở đuôi
    const pts = Array.from({ length: 9 }, (_, i) => { const q = i / 8, r = 1 - q; return [r * r * root[0] + 2 * r * q * mid[0] + q * q * tip[0], r * r * root[1] + 2 * r * q * mid[1] + q * q * tip[1]]; });
    const L = [], Rr = [];
    pts.forEach((p, i) => { const nx = pts[Math.min(8, i + 1)], pv = pts[Math.max(0, i - 1)], dx = nx[0] - pv[0], dy = nx[1] - pv[1], l = Math.hypot(dx, dy) || 1, k = w * (1 - i / 8) ** .8 / 2; L.push([p[0] - dy / l * k, p[1] + dx / l * k]); Rr.push([p[0] + dy / l * k, p[1] - dx / l * k]); });
    scan(c, [...L, ...Rr.reverse()], col);
    dots(c, pts.slice(0, 6), 1, hi); // sợi sáng dọc lọn
    dots(c, L.slice(2, 8), 1, HAIR[3]);
  };
  // lọn phía sau (trái khung) và lọn phía trước (phải khung), vẽ từ xa tới gần
  lock([36, 5], [18, 8], [12, 34], 15, HAIR[2], HAIR[1]);
  lock([38, 4], [22, 16], [17, 46], 13, HAIR[1], HAIR[0]);
  lock([52, 5], [68, 9], [67, 30], 13, HAIR[2], HAIR[1]);
  lock([40, 4], [28, 14], [25, 38], 13, HAIR[1], HAIR[0]);
  lock([48, 3], [62, 12], [63, 37], 13, HAIR[1], HAIR[0]);
  lock([42, 5], [34, 16], [31, 32], 12, HAIR[1], HAIR[0]);
  lock([46, 5], [56, 16], [57, 34], 12, HAIR[1], HAIR[0]);
  lock([43, 7], [40, 18], [37, 33], 9, HAIR[2], HAIR[1]);
  lock([45, 7], [50, 18], [52, 33], 9, HAIR[2], HAIR[1]);
  // đường ngôi: chân tóc sẫm từ đỉnh xuống trán
  dots(c, [[44, 6], [44, 14], [44, 22], [45, 26]], 1, HAIR[4]); px(43, 10, HAIR[3], 3, 1); px(44, 26, SKIN_D);
  // vệt sáng trên đỉnh, ánh tím ở chỗ tối
  for (const [a2, b2] of [[[22, 9], [32, 5]], [[52, 5], [60, 10]], [[15, 17], [20, 12]], [[30, 7], [38, 4]]]) dots(c, [a2, b2], 2, HAIR[0]);
  for (const [x, y] of [[13, 31], [64, 26]]) px(x, y, '#8a76a8', 2, 1);
  { const m = hairMask.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 6); m.clearRect(-2, -8, HW + 4, HH + 4); scan(m, [[2, 80], [3, 40], [7, 26], [12, 16], [19, 8], [28, 2], [38, -1], [44, 1], [50, -1], [59, 3], [66, 10], [71, 20], [73, 34], [74, 80]], '#000');
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(hairMask, 0, 0); c.restore(); } // bo tròn đỉnh đầu
  c = body; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); // viền tối quanh cả mái tóc rồi dán lên đầu
  const sil = hairCv2.getContext('2d'); sil.clearRect(0, 0, HW, HH); sil.globalCompositeOperation = 'source-over'; sil.drawImage(hairCv, 0, 0); sil.globalCompositeOperation = 'source-in'; sil.fillStyle = OUT; sil.fillRect(0, 0, HW, HH); sil.globalCompositeOperation = 'source-over';
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(hairCv2, x, y);
  c.drawImage(hairCv, 0, 0); c.restore();
  // dây tai nghe vàng nâu thả từ tai xuống cổ
  ln([[26, 46], [27, 52], [29, 59], [31, 66], [32, 71]], '#c8a060'); ln([[25, 47], [26, 53]], '#7a5a30');
}
const HEADS = { 1: [], 2: [] };
for (const f of [1, 2]) for (const e of [0, 1, 2]) { const cv = Object.assign(document.createElement('canvas'), { width: HW, height: HH }); drawHead(cv.getContext('2d'), f, e); HEADS[f][e] = cv; }

/* ---------- thân ---------- */
const IDLE = { x: 0, y: 0, rot: 0, torso: 8, head: 0, aB: -16, fB: 96, aF: 26, fF: 148, tL: -30, kL: -30, tR: 34, kR: 6, al: 1, eye: 0 };
const LOW_W = 360, LOW_H = 460, SX = 180, SY = 432; // gốc chân trong khung
const spr = document.createElement('canvas'); spr.width = LOW_W; spr.height = LOW_H;
const sctx = spr.getContext('2d'); SOFT.w = LOW_W; SOFT.h = LOW_H; SOFT.im = sctx.createImageData(LOW_W, LOW_H); SOFT.u = new Uint32Array(SOFT.im.data.buffer);
const armCv = document.createElement('canvas'); armCv.width = LOW_W; armCv.height = LOW_H; const armC = armCv.getContext('2d'); // tay trước nằm trên đầu nên là lớp riêng
const fillP = (P, col, edge = true) => { if (edge) edged(sctx, P, col, OUT); else scan(sctx, P, col); };

const TEE = ['#121118', '#1b1a22', '#2a2833', '#3d3a4a'];                 // áo thun đen ôm: tối → sáng
const RED = ['#5a0f16', '#8e1a22', '#c8282e', '#e0464a'], BLUE = ['#0f2456', '#183a86', '#2552b8', '#3a72e0'], WEB = '#1a0f14'; // quần đùi người nhện
const SANDAL = ['#f1e4c3', '#d9c69c', '#ad966c'];                       // dép quai ngang màu kem
const TAG = { strap: '#2a6fd6', card: '#f4f6fb', red: '#e8323a' };      // dạng 2: dây thẻ, thẻ thanh tra, băng tay
// pháp tuyến phía sau của đoạn a→b (luôn chỉ về phía lưng), dùng cho đổ bóng
function backN(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx > 0 || nx === 0 && ny < 0) { nx = -nx; ny = -ny; } return [nx, ny]; }
// chi tô ba sắc độ: nền, dải tối phía sau, vệt sáng phía trước
function limb(a, b, wa, wb, base, dark, light, edge = true) {
  fillP(bar(a, b, wa, wb), base, edge);
  const [nx, ny] = backN(a, b), off = (p, w, k) => [p[0] + nx * w * k, p[1] + ny * w * k], mid = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  scan(sctx, [off(a, wa, .18), off(b, wb, .18), off(b, wb, .46), off(a, wa, .46)], dark);
  dots(sctx, [off(mid(.18), wa, -.26), off(mid(.75), wb, -.26)], 1, light);
}
// một ống quần: đỏ phía trước có vân mạng nhện, mảng xanh phía sau
const tubeEdge = (a, b, wa, wb) => { const P = bar(a, b, wa, wb); for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]) scan(sctx, P, OUT, x, y); };
function pantTube(a, b, wa, wb) {
  scan(sctx, bar(a, b, wa, wb), RED[2]);
  const [nx, ny] = backN(a, b), off = (p, w, k) => [p[0] + nx * w * k, p[1] + ny * w * k], mid = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  scan(sctx, [off(a, wa, .08), off(b, wb, .08), off(b, wb, .52), off(a, wa, .52)], BLUE[2]);           // mảng xanh hai bên
  scan(sctx, [off(a, wa, .3), off(b, wb, .3), off(b, wb, .52), off(a, wa, .52)], BLUE[1]);
  dots(sctx, [off(mid(.1), wa, .1), off(mid(.9), wb, .1)], 1, BLUE[3]);
  dots(sctx, [off(mid(.05), wa, .04), off(mid(.95), wb, .04)], 1, WEB);                                 // đường may giữa đỏ và xanh
  // vân mạng nhện trên phần đỏ: hai đường dọc và các vạch ngang cong
  for (const k of [-.18, -.38]) dots(sctx, [off(mid(.04), wa, k), off(mid(.96), wb, k)], 1, WEB);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 7));
  for (let i = 1; i < n; i++) { const t = i / n, w = lerp(wa, wb, t), c = mid(t); dots(sctx, [off(c, w, 0), off(plus(c, [(b[0] - a[0]) / L * -1.5, (b[1] - a[1]) / L * -1.5]), w, -.28), off(c, w, -.48)], 1, WEB); }
  dots(sctx, [off(mid(.15), wa, -.44), off(mid(.85), wb, -.44)], 1, RED[3]);                           // vệt sáng mép trước
}
function leg(hip, t, k) {
  const knee = plus(hip, dir(t, 35)), foot = plus(knee, dir(k, 34)), hem = plus(hip, dir(t, 27));
  // chân trần: viền cả đùi lẫn bắp chân trước rồi mới tô, để gối liền không hở
  tubeEdge(hip, knee, 13, 12); tubeEdge(knee, foot, 12, 9);
  limb(hip, knee, 13, 12, SKIN, SKIN_D, SKIN_H, false); limb(knee, foot, 12, 9, SKIN, SKIN_D, SKIN_H, false);
  dots(sctx, [plus(knee, [2, -1]), plus(knee, [3, 1])], 1, SKIN_D);                                           // nếp gối
  // dép quai ngang màu kem: đế phẳng, quai ngang mu bàn chân, lộ ngón
  fillP([plus(foot, [-7, -4]), plus(foot, [6, -5]), plus(foot, [14, -1]), plus(foot, [16, 3]), plus(foot, [-7, 3])], SKIN);
  dots(sctx, [plus(foot, [11, 1]), plus(foot, [13, 2]), plus(foot, [15, 2])], 1, SKIN_DD);                     // ngón chân
  fillP([plus(foot, [-10, 3]), plus(foot, [18, 3]), plus(foot, [19, 6]), plus(foot, [18, 8]), plus(foot, [-10, 8])], SANDAL[0]);
  scan(sctx, [plus(foot, [-10, 6]), plus(foot, [19, 6]), plus(foot, [18, 8]), plus(foot, [-10, 8])], SANDAL[1]);
  dots(sctx, [plus(foot, [-10, 8]), plus(foot, [18, 8])], 1, SANDAL[2]);
  fillP([plus(foot, [-1, -6]), plus(foot, [9, -4]), plus(foot, [10, 3]), plus(foot, [-2, 3])], SANDAL[0]);   // quai ngang
  scan(sctx, [plus(foot, [-2, 0]), plus(foot, [10, 0]), plus(foot, [10, 3]), plus(foot, [-2, 3])], SANDAL[1]);
  dots(sctx, [plus(foot, [0, -4]), plus(foot, [8, -2])], 1, '#fff8e6');
  // quần đùi người nhện: rộng hơn đùi, gấu trên gối
  tubeEdge(hip, hem, 19, 18); pantTube(hip, hem, 19, 18);
  const [nx, ny] = backN(hip, hem); dots(sctx, [plus(hem, [nx * 9, ny * 9]), plus(hem, [-nx * 9, -ny * 9])], 1, RED[0]); // đường gấu
  return foot;
}
function fist(h) {
  fillP(oval(h[0], h[1], 5.5, 5, 12), SKIN); scan(sctx, oval(h[0] - 1.5, h[1] + 2, 3, 2.2, 8), SKIN_D);
  for (const k of [-2, 1, 3]) dots(sctx, [[h[0] + k, h[1] - 1], [h[0] + k, h[1] + 2]], 1, SKIN_DD); dots(sctx, [[h[0] - 2, h[1] - 3], [h[0] + 2, h[1] - 3]], 1, SKIN_H);
}
function arm(sh, a, f, form, front) {
  const el = plus(sh, dir(a, 23)), hand = plus(el, dir(f, 22));
  fillP(bar(sh, el, 12, 11), SKIN); fillP(bar(el, hand, 11, 9), SKIN); // viền hai khúc trước, khuỷu liền
  limb(sh, el, 12, 11, SKIN, SKIN_D, SKIN_H); limb(el, hand, 11, 9, SKIN, SKIN_D, SKIN_H);
  const sl = plus(sh, dir(a, 13)); limb(sh, sl, 16, 15, TEE[1], TEE[0], TEE[3]);                       // tay áo ngắn ôm
  if (form === 2 && front) { const b0 = plus(sh, dir(a, 14)), b1 = plus(sh, dir(a, 19)); fillP(bar(b0, b1, 12, 11), TAG.red); dots(sctx, [plus(b0, [0, 1]), plus(b1, [0, 1])], 1, '#ffb0b4'); } // băng tay đỏ
  fist(hand);
  return hand;
}

function pixelBody(p, form, tint, t = 0, opt = {}) {
  sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, LOW_W, LOW_H); sctx.imageSmoothingEnabled = false;
  const drop = Math.max(Math.cos(p.tL * R) * 35 + Math.cos(p.kL * R) * 34, Math.cos(p.tR * R) * 35 + Math.cos(p.kR * R) * 34);
  const hip = [SX + p.x, SY - 8 - (p.rot ? 66 : drop) + p.y];
  if (p.rot) { sctx.translate(...hip); sctx.rotate(p.rot * R); sctx.translate(-hip[0], -hip[1]); }
  SOFT.on = !p.rot; if (SOFT.on) softClear(); // người đang xoay (bị hất, nằm) thì vẽ kiểu cũ
  const u = [Math.sin(p.torso * R), -Math.cos(p.torso * R)], n = [-u[1], u[0]];
  const at = (h, side) => [hip[0] + u[0] * h * 1.1 + n[0] * side, hip[1] + u[1] * h * 1.1 + n[1] * side];
  const neck = at(54, 2), shB = at(44, -3), shF = at(43, -9);
  arm(shB, p.aB, p.fB, form, false);
  leg(plus(hip, [-5, 0]), p.tL, p.kL);
  leg(plus(hip, [5, 0]), p.tR, p.kR);
  limb(at(47, 0), at(57, 2), 12, 11, SKIN_D, SKIN_DD, SKIN);                                            // cổ
  // áo thun đen ôm người, dáng mảnh
  fillP([at(-3, -11), at(10, -10), at(24, -10), at(36, -14), at(45, -13), at(52, -5), at(53, 8), at(46, 13), at(37, 13), at(25, 10), at(11, 10), at(-3, 11)], TEE[1]);
  scan(sctx, [at(-3, -11), at(10, -10), at(24, -10), at(36, -14), at(44, -12), at(34, -8), at(22, -5), at(-3, -6)], TEE[0]);    // lưng trong bóng
  scan(sctx, [at(40, 2), at(44, 9), at(37, 12), at(30, 9), at(33, 3)], TEE[2]); dots(sctx, [at(43, 4), at(46, 10)], 1, TEE[3]); // ngực
  for (const h of [24, 16, 8]) dots(sctx, [at(h, 2), at(h - 1, 7)], 1, TEE[2]);                        // nếp áo ôm bụng
  dots(sctx, [at(51, -3), at(53, 3), at(51, 8)], 1, TEE[3]); dots(sctx, [at(-2, -10), at(-2, 10)], 1, TEE[0]);                 // cổ tròn, lai áo
  if (form === 2) { // dây đeo thẻ và thẻ THANH TRA AI trước ngực
    dots(sctx, [at(52, -3), at(40, 1), at(33, 4)], 2, TAG.strap); dots(sctx, [at(52, 7), at(40, 6), at(33, 5)], 2, TAG.strap);
    fillP([at(34, 0), at(34, 10), at(22, 10), at(22, 0)], TAG.card); scan(sctx, [at(34, 0), at(34, 10), at(31, 10), at(31, 0)], TAG.red);
    for (const h of [28, 25]) dots(sctx, [at(h, 2), at(h, 8)], 1, '#9aa3b8');
  }
  if (SOFT.on) softFlush(sctx);
  sctx.save(); sctx.translate(Math.round(neck[0]), Math.round(neck[1])); sctx.rotate((p.torso * .35 + p.head) * R);
  sctx.drawImage(HEADS[form === 2 ? 2 : 1][clamp(Math.round(p.eye || 0), 0, 2)], -HAX, -HAY + 4); sctx.restore();
  if (SOFT.on) softClear();
  arm(shF, p.aF, p.fF, form, true);
  if (SOFT.on) { armC.clearRect(0, 0, LOW_W, LOW_H); softFlush(armC); SOFT.on = false; sctx.drawImage(armCv, 0, 0); }
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, LOW_W, LOW_H); sctx.globalCompositeOperation = 'source-over'; }
  return spr;
}
