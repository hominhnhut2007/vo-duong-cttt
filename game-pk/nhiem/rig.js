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

/* ---------- đầu: chép nguyên từng pixel của ảnh mẫu ---------- */
// HPX là đầu + cổ, CPX là dây chuyền, tách khỏi nền theo đúng lưới pixel của ảnh mẫu, không gom màu, không vẽ lại.
// Một pixel của ảnh = một pixel trên sân: trong sân đầu được dán 1:1 sau bước chốt pixel chung (xem draw() ở viewer.js).
const SKIN = '#d2aa7e', SKIN_D = '#b88561', SKIN_DD = '#9d6757', SKIN_H = '#dcb892'; // màu da lấy từ ảnh mẫu
const IMG = new Image(), CPX = new Image(); // sân đấu chờ IMG.decode() rồi mới vào trận
CPX.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA0AAAALCAYAAACksgdhAAAAfUlEQVR4XmNggAJHM4P/MDZRINTTiSQNLCBTGZmZiDLcVlft//9/jAi16dE+RNsGt+LVhx9E2YYBagti/3tZmRBtIxykRvrj1FSTFwmWwwiBv7//4nTmsxfvccoxxAZ7YNiWGRtA2Nmp4b5wRXHBLoQ1wICrrfl/JytTDA0A2VwlcM3T2vEAAAAASUVORK5CYII=';
IMG.src = 'data:image/png;base64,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';
const PW = 40, PH = 42, HAX = 16, HAY = 40, CAX = 6, CAY = 5; // cỡ đầu, điểm neo cổ trong ảnh đầu và trong ảnh dây chuyền
const HAIR = ['#cfc4d0', '#b3a6b2', '#918a96', '#6e6a78', '#4e4b58']; // màu tóc trong ảnh, cho hiệu ứng cuộn nhím
const HEADK = 2, HW = PW * HEADK, HH = PH * HEADK; // bản phóng 2 cho cảnh cận mặt và ảnh trên thẻ
const HEADS = { 1: [], 2: [] }, HEAD1 = { 1: [], 2: [] }; // [dạng][mắt]: 0 thường, 1 quyết tâm, 2 trúng đòn. HEAD1: cỡ thật
for (const f of [1, 2]) for (const e of [0, 1, 2]) { HEAD1[f][e] = Object.assign(document.createElement('canvas'), { width: PW, height: PH }); HEADS[f][e] = Object.assign(document.createElement('canvas'), { width: HW, height: HH }); }
function buildHeads() {
  for (const f of [1, 2]) for (const e of [0, 1, 2]) {
    const c = HEAD1[f][e].getContext('2d'), px = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    c.clearRect(0, 0, PW, PH); c.drawImage(IMG, 0, 0); // mặt gốc, dạng 1 đứng và đánh đều dùng y nguyên
    if (e === 2) { // trúng đòn: chỉ nhắm mắt và há miệng, còn lại giữ nguyên ảnh
      px(16, 24, '#cda984', 5, 3); px(16, 25, '#4a4541', 5, 1); px(26, 24, '#cda984', 4, 3); px(26, 25, '#4a4541', 4, 1);
      px(21, 33, '#5a2a2c', 5, 3); px(22, 33, '#d0cab9', 3, 1);
    }
    if (f === 2) { // Thanh tra AI: tròng kính loé xanh, mắt vẫn thấy qua kính
      c.fillStyle = 'rgba(96,214,255,.5)'; c.fillRect(15, 24, 6, 4); c.fillRect(26, 24, 5, 4); px(16, 24, '#e9fbff'); px(17, 24, '#bfeeff'); px(27, 24, '#e9fbff');
    }
    const b = HEADS[f][e].getContext('2d'); b.imageSmoothingEnabled = false; b.clearRect(0, 0, HW, HH); b.drawImage(HEAD1[f][e], 0, 0, HW, HH);
  }
}
if (IMG.complete && IMG.naturalWidth) buildHeads(); else IMG.addEventListener('load', buildHeads);
let HPASTE = null; // chỗ đặt đầu của khung vừa vẽ: { x, y, a, cv, chain, arm }

/* ---------- thân ---------- */
const IDLE = { x: 0, y: 0, rot: 0, torso: 8, head: 0, aB: -16, fB: 96, aF: 26, fF: 148, tL: -30, kL: -30, tR: 34, kR: 6, al: 1, eye: 0 };
const LOW_W = 360, LOW_H = 460, SX = 180, SY = 432; // gốc chân trong khung
const spr = document.createElement('canvas'); spr.width = LOW_W; spr.height = LOW_H;
const sctx = spr.getContext('2d'); SOFT.w = LOW_W; SOFT.h = LOW_H; SOFT.im = sctx.createImageData(LOW_W, LOW_H); SOFT.u = new Uint32Array(SOFT.im.data.buffer);
const armCv = document.createElement('canvas'); armCv.width = LOW_W; armCv.height = LOW_H; const armC = armCv.getContext('2d'); // tay trước nằm trên đầu nên là lớp riêng
const fillP = (P, col, edge = true) => { if (edge) edged(sctx, P, col, OUT); else scan(sctx, P, col); };

const TEE = ['#121118', '#1d1b1c', '#2a2833', '#3a3a52'];                 // áo thun đen ôm: tối → sáng
const RED = ['#5a2024', '#7a2a2c', '#9e403d', '#b85450'], BLUE = ['#1c2a55', '#2a3f7c', '#3a4f9c', '#4a62b4'], WEB = '#33191b'; // màu lấy từ ảnh mẫu
// // quần đùi người nhện
const SANDAL = ['#d0cab9', '#bbaf97', '#8d8370'];                       // dép quai ngang màu kem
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
const quad3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
// chi trần liền một dải: kẻ viền cả dải trước, rồi tô nền, rồi bóng và sáng chạy suốt qua khớp (không có vạch cắt ở khuỷu, gối)
function skinLimb(P, w) {
  const n = P.length; for (let i = 0; i + 1 < n; i++) tubeEdge(P[i], P[i + 1], w[i], w[i + 1]);
  for (let i = 0; i + 1 < n; i++) scan(sctx, bar(P[i], P[i + 1], w[i], w[i + 1]), SKIN);
  const N = P.slice(1).map((p, i) => { const l = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]) || 1; return [-(p[1] - P[i][1]) / l, (p[0] - P[i][0]) / l]; }), s = N[0][0] > 0 ? -1 : 1;
  const at = (i, k) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(n - 2, i)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [P[i][0] + x / l * w[i] * k * s, P[i][1] + y / l * w[i] * k * s]; };
  for (let i = 0; i + 1 < n; i++) scan(sctx, [at(i, .16), at(i + 1, .16), at(i + 1, .46), at(i, .46)], SKIN_D);
  dots(sctx, P.map((p, i) => at(i, -.25)).slice(0, -1), 1, SKIN_H);
}
function leg(hip, t, k, ground) {
  const knee = plus(hip, dir(t, 35)), foot = plus(knee, dir(k, 34)), hem = plus(hip, dir(t, 24));
  skinLimb([hip, knee, quad3(knee, foot, .3), foot], [15, 13, 13.5, 9]); // đùi, gối, bắp chân, cổ chân
  // bàn chân: chạm đất thì nằm phẳng, nhấc lên thì xoay theo cổ chân (đá thẳng: mũi chân hướng lên, co chân sau: mũi chân chúc xuống)
  const up = clamp((ground - foot[1] - 2) / 12, 0, 1), rot = up * (k > 0 ? -clamp(k - 34, 0, 95) : -k * .8) * R, co = Math.cos(rot), si = Math.sin(rot);
  const F = (x, y) => [foot[0] + x * co - y * si, foot[1] + x * si + y * co];
  fillP([F(-7, -5), F(6, -6), F(14, -1), F(16, 3), F(-7, 3)], SKIN);
  dots(sctx, [F(11, 1), F(13, 2), F(15, 2)], 1, SKIN_DD);                                                      // ngón chân
  fillP([F(-10, 3), F(18, 3), F(19, 6), F(18, 8), F(-10, 8)], SANDAL[0]);                                        // đế dép
  scan(sctx, [F(-10, 6), F(19, 6), F(18, 8), F(-10, 8)], SANDAL[1]); dots(sctx, [F(-10, 8), F(18, 8)], 1, SANDAL[2]);
  fillP([F(-1, -7), F(9, -4), F(10, 3), F(-2, 3)], SANDAL[0]); scan(sctx, [F(-2, 0), F(10, 0), F(10, 3), F(-2, 3)], SANDAL[1]); dots(sctx, [F(0, -5), F(8, -2)], 1, '#e6e0cf'); // quai ngang
  // quần đùi người nhện: ống rộng dần xuống gấu, gấu đỏ trơn ôm trên gối
  tubeEdge(hip, hem, 20, 21); pantTube(hip, hem, 20, 21);
  const [nx, ny] = backN(hip, hem), h0 = quad3(hip, hem, .97); dots(sctx, [plus(h0, [nx * 9, ny * 9]), plus(h0, [-nx * 9, -ny * 9])], 1, RED[1]);
  return foot;
}
function fist(h, f) { // nắm tay xoay theo cẳng tay: mu bàn tay, đốt ngón, ngón cái
  const [x, y] = dir(f, 1), Q = (u, v) => [h[0] + x * u + y * v, h[1] + y * u - x * v];
  fillP([Q(-5, -4.6), Q(1, -5.8), Q(6, -5), Q(7.4, -1), Q(7, 4), Q(3, 6), Q(-3, 5.4), Q(-5.4, 0)], SKIN);
  scan(sctx, [Q(-3, 2), Q(6, 2.4), Q(6, 4.6), Q(2, 6), Q(-3, 5)], SKIN_D); dots(sctx, [Q(4, -4), Q(4.4, 1)], 1, SKIN_DD); dots(sctx, [Q(0, 2), Q(6, 1.6)], 1, SKIN_DD); dots(sctx, [Q(-2, -4), Q(2, -4.4)], 1, SKIN_H);
}
function arm(sh, a, f, form, front) {
  const el = plus(sh, dir(a, 23)), hand = plus(el, dir(f, 22)), sl = plus(sh, dir(a, 14));
  skinLimb([sh, el, quad3(el, hand, .35), hand], [13, 11.5, 12, 8.5]);
  fist(plus(hand, dir(f, 2)), f);
  tubeEdge(sh, sl, 17, 17); scan(sctx, bar(sh, sl, 17, 17), TEE[1]);                                             // tay áo thun, vai tròn liền vào thân
  const [nx, ny] = backN(sh, sl); scan(sctx, [plus(sh, [nx * 3, ny * 3]), plus(sl, [nx * 3, ny * 3]), plus(sl, [nx * 8, ny * 8]), plus(sh, [nx * 8, ny * 8])], TEE[0]);
  dots(sctx, [plus(sh, [-nx * 5, -ny * 5]), plus(quad3(sh, sl, .8), [-nx * 5, -ny * 5])], 1, TEE[2]);
  if (form === 2 && front) { const b0 = plus(sh, dir(a, 7)), b1 = plus(sh, dir(a, 12)); scan(sctx, [plus(b0, [nx * 8, ny * 8]), plus(b1, [nx * 8, ny * 8]), plus(b1, [-nx * 8, -ny * 8]), plus(b0, [-nx * 8, -ny * 8])], TAG.red); dots(sctx, [plus(b0, [-nx * 5, -ny * 5]), plus(b1, [-nx * 5, -ny * 5])], 1, '#ffb0b4'); } // băng tay đỏ quấn trên tay áo
  return hand;
}

function pixelBody(p0, form, tint, t = 0, opt = {}) {
  const p = { ...p0 }; p.fB = Math.max(p.fB, p.aB); p.fF = Math.max(p.fF, p.aF); if (p.tR > 60) p.kR = Math.min(p.kR, p.tR + 4); // khuỷu chỉ gập vào trước, chân đá không ưỡn gối ngược
  sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, LOW_W, LOW_H); sctx.imageSmoothingEnabled = false;
  const drop = Math.max(Math.cos(p.tL * R) * 35 + Math.cos(p.kL * R) * 34, Math.cos(p.tR * R) * 35 + Math.cos(p.kR * R) * 34);
  const hip = [SX + p.x, SY - 8 - (p.rot ? 66 : drop) + p.y];
  if (p.rot) { sctx.translate(...hip); sctx.rotate(p.rot * R); sctx.translate(-hip[0], -hip[1]); }
  SOFT.on = !p.rot; if (SOFT.on) softClear(); // người đang xoay (bị hất, nằm) thì vẽ kiểu cũ
  const u = [Math.sin(p.torso * R), -Math.cos(p.torso * R)], n = [-u[1], u[0]];
  const at = (h, side) => [hip[0] + u[0] * h * 1.1 + n[0] * side, hip[1] + u[1] * h * 1.1 + n[1] * side];
  const neck = at(54, 2), shB = at(44, 5), shF = at(44, -7), ground = SY - 8;
  arm(shB, p.aB, p.fB, form, false);
  leg(plus(hip, [-5, 0]), p.tL, p.kL, ground);
  leg(plus(hip, [5, 0]), p.tR, p.kR, ground);
  scan(sctx, bar(at(46, 1), at(54, 2), 12, 11), SKIN_D);                                                // gốc cổ, phần trên nằm trong ảnh đầu
  // áo thun đen rộng vừa, vai xuôi, gấu phủ cạp quần
  fillP([at(-5, -12), at(8, -11), at(22, -11), at(34, -13), at(44, -14), at(50, -9), at(53, -4), at(51, 2), at(53, 8), at(49, 13), at(42, 14), at(32, 13), at(20, 11), at(8, 12), at(-5, 13)], TEE[1]);
  scan(sctx, [at(-5, -12), at(8, -11), at(22, -11), at(34, -13), at(44, -14), at(36, -9), at(20, -7), at(-5, -7)], TEE[0]);     // lưng trong bóng
  for (const [h, a, b] of [[40, 2, 8], [27, 3, 9], [17, 4, 10], [8, 3, 9]]) dots(sctx, [at(h, a), at(h - 2, b)], 1, TEE[3]);        // nếp áo ánh xanh như ảnh mẫu
  dots(sctx, [at(-4, -11), at(-4, 12)], 1, TEE[0]);
  if (form === 2) { // dây đeo thẻ và thẻ THANH TRA AI trước ngực
    dots(sctx, [at(52, -3), at(40, 1), at(33, 4)], 2, TAG.strap); dots(sctx, [at(52, 7), at(40, 6), at(33, 5)], 2, TAG.strap);
    fillP([at(34, 0), at(34, 10), at(22, 10), at(22, 0)], TAG.card); scan(sctx, [at(34, 0), at(34, 10), at(31, 10), at(31, 0)], TAG.red);
    for (const h of [28, 25]) dots(sctx, [at(h, 2), at(h, 8)], 1, '#9aa3b8');
  }
  if (SOFT.on) softFlush(sctx);
  // đầu: bản phóng 1/SPRK nằm trong khung (để có viền sáng quanh đầu và cho cảnh cận), bản 1:1 dán đè lúc lên sân
  const ha = clamp(p.torso * .35 + p.head, -34, 34) * R, hq = Math.abs(ha) < .17 ? 0 : ha, hcv = HEAD1[form === 2 ? 2 : 1][clamp(Math.round(p.eye || 0), 0, 2)];
  const k1 = 1 / SPRK, m = sctx.getTransform(), hp = m.transformPoint(new DOMPoint(neck[0], neck[1])), up = Math.atan2(m.b, m.a);
  sctx.save(); sctx.translate(neck[0], neck[1]); sctx.scale(k1, k1); sctx.save(); sctx.rotate(Math.abs(p.torso) < 14 ? 0 : p.torso * R); sctx.drawImage(CPX, -CAX, -CAY); sctx.restore(); sctx.rotate(hq); sctx.drawImage(hcv, -HAX, -HAY); sctx.restore();
  HPASTE = { x: hp.x, y: hp.y, a: up + hq, ca: up + (Math.abs(p.torso) < 14 ? 0 : p.torso * R), cv: hcv, tint, arm: false };
  if (SOFT.on) softClear();
  const fh = arm(shF, p.aF, p.fF, form, true), nearHead = fh[1] < neck[1] + 10 || shF[1] + Math.cos(p.aF * R) * 23 < neck[1] + 8; // tay trước giơ ngang mặt thì phải dán lại đè lên đầu
  if (SOFT.on) { armC.clearRect(0, 0, LOW_W, LOW_H); softFlush(armC); SOFT.on = false; sctx.drawImage(armCv, 0, 0); HPASTE.arm = nearHead;
    if (tint) { armC.globalCompositeOperation = 'source-atop'; armC.fillStyle = tint; armC.fillRect(0, 0, LOW_W, LOW_H); armC.globalCompositeOperation = 'source-over'; } }
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, LOW_W, LOW_H); sctx.globalCompositeOperation = 'source-over'; }
  return spr;
}
