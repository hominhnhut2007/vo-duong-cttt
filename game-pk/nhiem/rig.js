// Khung pixel của Nhiệm, nét theo Duy Khương. Mọi hình tô theo hàng điểm ảnh nên mép cứng, không khử răng cưa.
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
const SPRK = .66; // vẽ đầy đủ khoảng 185 px rồi thu về khoảng 120 px trong sân, cùng chuẩn với cả nhóm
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
function scan(c, P, col, dx = 0, dy = 0) {
  c.fillStyle = col;
  const ys = P.map(p => p[1]), top = Math.floor(Math.min(...ys)), bot = Math.ceil(Math.max(...ys));
  for (let y = top; y <= bot; y++) {
    const q = y + .5, xs = [];
    for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; if ((y0 <= q) !== (y1 <= q)) xs.push(x0 + (q - y0) * (x1 - x0) / (y1 - y0)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) c.fillRect(a + dx, y + dy, b - a, 1); }
  }
}
const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]);
function bar(a, b, wa, wb = wa) { // thanh thuôn, đầu tròn
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), P = [];
  for (let i = 0; i <= 6; i++) { const q = an + Math.PI / 2 + i / 6 * Math.PI; P.push([a[0] + Math.cos(q) * wa / 2, a[1] + Math.sin(q) * wa / 2]); }
  for (let i = 0; i <= 6; i++) { const q = an - Math.PI / 2 + i / 6 * Math.PI; P.push([b[0] + Math.cos(q) * wb / 2, b[1] + Math.sin(q) * wb / 2]); }
  return P;
}
function dots(c, pts, w, col) { c.fillStyle = col; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let k = 0; k <= n; k++) c.fillRect(Math.round(lerp(a[0], b[0], k / n) - w / 2), Math.round(lerp(a[1], b[1], k / n) - w / 2), w, w); } }

/* ---------- thân ---------- */
const IDLE = { x: 0, y: 0, rot: 0, torso: 8, head: 0, aB: -60, fB: -110, aF: 40, fF: 120, tL: -30, kL: -30, tR: 34, kR: 6, al: 1, eye: 0 };
const LOW_W = 360, LOW_H = 460, SX = 180, SY = 432; // gốc chân trong khung
const spr = document.createElement('canvas'); spr.width = LOW_W; spr.height = LOW_H;
const sctx = spr.getContext('2d');
const fillP = (P, col, edge = true) => { if (edge) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) scan(sctx, P, OUT, x, y); scan(sctx, P, col); };

// hình tạm: người dáng chung, sẽ thay bằng hình Nhiệm
function pixelBody(p, form, tint, t = 0, opt = {}) {
  sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, LOW_W, LOW_H); sctx.imageSmoothingEnabled = false;
  const drop = Math.max(Math.cos(p.tL * R) * 35 + Math.cos(p.kL * R) * 34, Math.cos(p.tR * R) * 35 + Math.cos(p.kR * R) * 34);
  const hip = [SX + p.x, SY - 7 - (p.rot ? 66 : drop) + p.y];
  if (p.rot) { sctx.translate(...hip); sctx.rotate(p.rot * R); sctx.translate(-hip[0], -hip[1]); }
  const u = [Math.sin(p.torso * R), -Math.cos(p.torso * R)];
  const neck = [hip[0] + u[0] * 58, hip[1] + u[1] * 58];
  for (const [t0, k0] of [[p.tL, p.kL], [p.tR, p.kR]]) { const knee = plus(hip, dir(t0, 35)), foot = plus(knee, dir(k0, 34)); fillP(bar(hip, knee, 16), '#c8282e'); fillP(bar(knee, foot, 14), '#c8282e'); }
  fillP(bar(hip, neck, 26, 30), '#1b1a22');
  for (const [a, f] of [[p.aB, p.fB], [p.aF, p.fF]]) { const el = plus(neck, dir(a, 23)), hd = plus(el, dir(f, 22)); fillP(bar(neck, el, 10), '#1b1a22'); fillP(bar(el, hd, 9), '#eea872'); }
  fillP(oval(neck[0] + 2, neck[1] - 22, 22, 24), '#c9c4d6');
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, LOW_W, LOW_H); sctx.globalCompositeOperation = 'source-over'; }
  return spr;
}
