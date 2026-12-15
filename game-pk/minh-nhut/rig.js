// Model của Minh Nhựt: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với hai nhân vật kia.
const IMG = new Image();
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const NP = {"head1":[2,2,54,50,20,42],"torso1":[60,2,57,74,25,69],"sleeve1":[121,2,22,36,17,8],"fore1":[147,2,28,34,19,7],"foot1":[179,2,34,18,10,4],"head2":[217,2,54,50,20,42],"torso2":[2,80,57,74,25,69],"sleeve2":[63,80,22,36,17,8],"fore2":[89,80,28,34,19,7],"foot2":[121,80,34,18,10,4],"thighL":[159,80,47,40,34,9],"thighR":[210,80,49,41,12,9],"shinL":[263,80,24,39,10,7],"shinR":[2,158,35,44,10,7]};
const NP_COLORS = "000000 000005 010302 050304 070807 0d0809 0d0c10 0d0c12 100e0d 141015 14141c 14151d 15121f 161614 171212 17161b 17171e 1a1024 1a1a23 1b1b1a 1c0f0a 1d1f29 1e1f1d 1f2029 212129 232127 2a2228 2a2b37 2a2d39 2b2d38 30303a 312b27 332f35 38322e 383c4a 393b49 393c49 40424f 484d5c 4a4e5d 4a5064 4b4e5d 4e463b 5a5f6f 63677a 6d7488 8a3f34 8c92a4 8d4a2b 8d5436 9aa3b6 9c5d3f a7adbd ab6641 af6945 b06f47 b36c46 b4664f b4bac9 c3c6d6 cfc6b0 d18859 d2905f d48c5e d48f5e d58c5e d5d9e3 d8dbe6 e2a672 e8ecf4 eef0f5 f4e6da f4f4f7 ffffff";
IMG.src = "data:image/png;base64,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";
/* </parts> */
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
const R = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;

/* ---------- hình cơ bản cho hiệu ứng ---------- */
function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#1a1024') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function arc(x, y, r0, r1, a0, a1, c, k = 1) { // vệt chém hình lưỡi liềm
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = (a0 + (a1 - a0) * i / 24) * R; g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }
  for (let i = 24; i >= 0; i--) { const u = i / 24, a = (a0 + (a1 - a0) * u) * R, r = r1 - (r1 - r0) * Math.sin(Math.PI * u) * k; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.fill();
}
// cổng dịch chuyển: khe elip gọn, viền trắng tím
function gate(x, y, rx, ry, t, col = '#8f7ad0', k = 1) {
  if (k <= .05) return; rx *= k; ry *= k;
  const oval = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.5, a), Math.max(.5, b), 0, 0, 6.284); g.fill(); };
  oval(rx + 3, ry + 3, col); oval(rx, ry, '#f2eeff'); oval(rx - 2.5, ry - 2.5, '#0d0a1c');
  for (let i = 0; i < 10; i++) { const a = i * .63 + t / 9, q = 1 - (i / 10 + t / 40) % 1; line(x + Math.cos(a) * rx * q * .8, y + Math.sin(a) * ry * q * .8, x + Math.cos(a + .5) * rx * q * .65, y + Math.sin(a + .5) * ry * q * .65, 1.4, col); }
}
// sợi xích: các mắt xích xen kẽ mặt trước, mặt cạnh
function chain(x0, y0, x1, y1, { sag = 0, size = 1, tip = null, glow = false } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, at_ = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
  if (glow) { g.strokeStyle = 'rgba(255,190,40,.35)'; g.lineWidth = 12 * size; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke(); }
  const n = Math.max(2, Math.ceil((L + Math.abs(sag)) / (6.4 * size)));
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at_(i / n), [bx, by] = at_((i + 1) / n), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate((ax + bx) / 2, (ay + by) / 2); g.rotate(a); g.lineCap = 'round';
    for (const [w, c] of [[4.2, '#14121c'], [2, i % 2 ? '#aeb6c6' : '#eef1f7']]) { g.strokeStyle = c; g.lineWidth = w * size; g.beginPath(); if (i % 2) { g.moveTo(-4 * size, 0); g.lineTo(4 * size, 0); } else g.ellipse(0, 0, 4.6 * size, 2.8 * size, 0, 0, 6.284); g.stroke(); }
    g.restore();
  }
  if (tip) { const [px, py] = at_(.96); chainTip(x1, y1, Math.atan2(y1 - py, x1 - px), tip, size); }
}
function chainTip(x, y, a, kind, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
  const shape = (P, c) => { g.beginPath(); P.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.strokeStyle = '#14121c'; g.lineWidth = 3; g.stroke(); g.fillStyle = c; g.fill(); };
  if (kind === 'blade') { shape([[-4, -7], [22, 0], [-4, 7], [2, 0]], '#dfe5ef'); shape([[2, 0], [22, 0], [-4, 7]], '#8f99ad'); }
  else if (kind === 'ball') { for (let i = 0; i < 10; i++) { const b = i * .628; shape([[Math.cos(b - .22) * 19 + 16, Math.sin(b - .22) * 19], [Math.cos(b) * 34 + 16, Math.sin(b) * 34], [Math.cos(b + .22) * 19 + 16, Math.sin(b + .22) * 19]], '#c5ccda'); } disc(16, 0, 22, '#14121c'); disc(16, 0, 20, '#5a6274'); disc(10, -7, 8, '#aab3c6'); }
  else { g.strokeStyle = '#14121c'; g.lineWidth = 6; g.beginPath(); g.arc(6, 0, 7, -2.4, 2.4); g.stroke(); g.strokeStyle = '#e6eaf2'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}

/* ---------- khung xương: 0 độ = chỉ thẳng xuống, dương = về phía trước mặt ---------- */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const IDLE = { x: 0, y: 0, rot: 0, torso: 0, head: 0, aB: -22, fB: 8, aF: 26, fF: 96, tL: -20, kL: -6, tR: 22, kR: 8, fL: 0, fR: 0, flip: 0, al: 1, tail: 0 };
const AGILE = { ...IDLE, torso: 9, head: -7, aB: -34, fB: 30, aF: 30, fF: 118, tL: -34, kL: -10, tR: 40, kR: 6 };
const LEG = 35, SHIN = 34;
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#15121f';

// đoạn chi thuôn dần, có viền và mảng tối phía sau (kiểu tô cel của anime)
function limb(x0, y0, x1, y1, w0, w1, col, dark) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  const path = (p, q) => { g.beginPath(); g.moveTo(x0 + nx * p, y0 + ny * p); g.lineTo(x1 + nx * q, y1 + ny * q); g.arc(x1, y1, q, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * p, y0 - ny * p); g.arc(x0, y0, p, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath(); };
  path(w0 / 2, w1 / 2); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); const s = nx > 0 ? -1 : 1; g.fillStyle = dark; g.beginPath(); g.moveTo(x0 + nx * w0 * .1 * s, y0 + ny * w0 * .1 * s); g.lineTo(x1 + nx * w1 * .1 * s, y1 + ny * w1 * .1 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.fill(); g.restore();
}
function shape(d, fill, stroke = OUT, w = 2.2) { const p = new Path2D(d); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(p); } if (fill) { g.fillStyle = fill; g.fill(p); } }
function stroke(d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); }

const SKIN = '#cf9466', SKIN_D = '#a86f48';
const WEAR = {
  1: { coat: '#393b49', coatD: '#14151a', trim: '#3c404b', pant: '#575d73', pantD: '#3d4256', shoe: '#eef0f4', shoeD: '#b9bfcc' },
  2: { coat: '#212129', coatD: '#0d0c12', trim: '#30303a', pant: '#222c47', pantD: '#161d31', shoe: '#eef0f5', shoeD: '#b4bac9' }
};

/* ---------- sprite pixel: tô theo tâm điểm ảnh nên không nhòe, cùng cách với atlas của hai nhân vật kia ---------- */
function pix(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d', { willReadFrequently: true });
  const dot = (x, y, col) => { x2.fillStyle = col; x2.fillRect(x, y, 1, 1); };
  const fill = (test, col) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (test(x + .5, y + .5)) dot(x, y, col); };
  const api = {
    c,
    poly(P, col) { fill((x, y) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) q = !q; } return q; }, col); },
    ell(cx, cy, rx, ry, col) { fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, col); },
    rect(x, y, rw, rh, col) { x2.fillStyle = col; x2.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh)); },
    line(P, lw, col) { for (let k = 0; k < P.length - 1; k++) { const [a, b] = P[k], [e, f] = P[k + 1], n = (Math.max(Math.abs(e - a), Math.abs(f - b)) * 2 | 0) + 1; for (let i = 0; i <= n; i++) api.ell(a + (e - a) * i / n, b + (f - b) * i / n, Math.max(.6, lw / 2), Math.max(.6, lw / 2), col); } },
    edge() { // viền tối 1px quanh hình
      const d = x2.getImageData(0, 0, w, h).data, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 127;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!solid(x, y) && (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1))) dot(x, y, OUT);
      return api;
    }
  };
  return api;
}
function phone(x, y, a) { // điện thoại điều khiển vệ tinh
  g.save(); g.translate(x, y); g.rotate(a * .25 - .35); shape('M-4,-11 L8,-11 L8,9 L-4,9 Z', '#0d0c12', OUT, 2.4); shape('M-2,-9 L6,-9 L6,6 L-2,6 Z', '#6fd8ff', null); shape('M-1,-7 L3,-7 L3,-5 L-1,-5 Z', '#ffffff', null); g.restore();
}
const PARTS = {};
function part(key, make) { return PARTS[key] || (PARTS[key] = make()); }

function bit(n) { const p = NP[n]; g.drawImage(IMG, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]); }
function at(x, y, rot, f) { g.save(); g.translate(x, y); g.rotate(rot * R); f(); g.restore(); }
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất. Khung ghép mảnh giống hệt Duy Khương
  const reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -78 : -(reach + 12);
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate(p.rot * R);
  const T0 = performance.now() / 90, t = p.torso * R;
  const arm = (sx, a, f, back) => {
    const [x0, y0] = [sx * Math.cos(t) + 47 * Math.sin(t), sx * Math.sin(t) - 47 * Math.cos(t)];
    const E = dir(a + p.torso, 27), H_ = dir(f + p.torso, 25), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1];
    if (form === 1) { at(ex, ey, -34 - f - p.torso, () => bit('fore' + form)); at(x0, y0, -28 - a - p.torso, () => bit('sleeve' + form)); }
    else { // tay áo len rộng, bo cổ tay
      const col = back ? '#17171e' : '#212129';
      limb(x0, y0, ex, ey, 16, 14, col, '#0d0c12'); limb(ex, ey, hx - H_[0] * .08, hy - H_[1] * .08, 14, 11, col, '#0d0c12');
      for (const u of [.25, .5, .75]) stroke(`M${lerp(x0, ex, u) - 3},${lerp(y0, ey, u)} l6,1`, '#30303a', 1.4);
      stroke(`M${hx - H_[0] * .2},${hy - H_[1] * .2} L${hx - H_[0] * .06},${hy - H_[1] * .06}`, '#30303a', 11);
      disc(hx + H_[0] * .12, hy + H_[1] * .12, 5.4, OUT); disc(hx + H_[0] * .12, hy + H_[1] * .12, 4.2, back ? SKIN_D : SKIN);
    }
    if (form === 1 && back) { shape(`M${hx - 8},${hy} L${hx + 7},${hy - 2} L${hx + 10},${hy + 22} L${hx + 1},${hy + 27} L${hx - 10},${hy + 20} Z`, '#4f7fd6'); stroke(`M${hx - 4},${hy + 6} l9,5 M${hx - 5},${hy + 16} l10,4`, '#2b4a9a', 3); }
    const fx_ = hx + H_[0] * .14, fy = hy + H_[1] * .14;
      const pt = g.getTransform().transformPoint(new DOMPoint(fx_, fy)); p.hand = [pt.x - SX, pt.y - SY]; // xích buông được vẽ riêng để đung đưa theo vật lý
    if (form === 2 && !back) phone(fx_ + 1, fy, Math.atan2(H_[1], H_[0]));
  };
  const leg = (hx, th, k, f, back) => { // quần dài một ống từ hông tới giày, có ly quần
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], C = WEAR[form], col = back ? C.pantD : C.pant;
    const wide = form === 2; limb(hx, 0, kx, ky, back ? (wide ? 19 : 16) : wide ? 21 : 18, wide ? 17 : 12.5, col, C.pantD); limb(kx, ky, ax, ay, wide ? 17 : 12.5, wide ? 15 : 11, col, C.pantD);
    stroke(`M${hx + 3},6 L${kx + 2},${ky} L${ax + 2},${ay - 4}`, back ? '#2b2d38' : form === 2 ? '#3a4a70' : '#5a5f6f', 1.6);
    const hi = form === 2 ? '#3a4a70' : '#7a8097', lo = C.pantD, mx = (u, p0, p1) => p0 + (p1 - p0) * u;
    if (!back) stroke(`M${hx + 5},8 L${kx + 4},${ky - 6}`, hi, 2.6);
    for (const [u, d] of [[.82, 5], [.94, -4]]) stroke(`M${mx(u, hx, kx) - 6},${mx(u, 2, ky)} q6,${d} 12,0`, lo, 1.8);
    for (const u of [.12, .8]) stroke(`M${mx(u, kx, ax) - 5},${mx(u, ky, ay)} q5,4 10,-1`, lo, 1.8);
    stroke(`M${mx(.9, kx, ax) - 6},${mx(.9, ky, ay)} l12,0`, OUT, 1.4);
    at(ax, ay, f, () => bit('foot' + form));
  };
  arm(-21, p.aB, p.fB, true);
  leg(-9, p.tL, p.kL, p.fL, true);
  leg(9, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t); bit('torso' + form);
  g.save(); g.translate(1, -62); g.rotate(p.head * R); bit('head' + form); g.restore();
  g.restore();
  arm(21, p.aF, p.fF, false);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
const PAL = ('15121f 22e6ff 1a1a23 2a2b37 393b49 4b4e5d 63677a cfc6b0 575d73 3d4256 7a8097 14141c 6fd8ff bfefff 22407a 4f7fd6 2b4a9a 8c92a4 d8dbe6 212129 17171e 30303a 222c47 161d31 3a4a70 40424f eef0f5 4a4e5d 5a5f6f 383c4a 484d5c c3c6d6 e8c876 c9a45a 9a2f3c 101118 c9ccd6 f4eee6 1f2029 2b2d38 393c49 d8dbe6 eef0f5 0d0c12 cf9466 a86f48 8c5838 8a3f38 fdf8f2 ffffff 120a08 4a2b1c 2f7d86 ffb01f fff1b0 ' +
  '17161d 1d1c25 4b4d63 d99a1e f0b52c ffdf7a a8690f e8eaf0 b9bfcb 23242b 1f8a86 145e62 f2c53d f4f4f7 8a5a2c ffd94a b0785a ff6a3d ' +
  '3d3f4d 2a2b36 b88a20 2f313b 1d1e26 5a5d6b 3b2b52 8b8e9e 3a3c46 7f8698 0c0c10 17181d dfe4ee aeb6c6 8f99ad ' +
  'd9a174 c58a5e 9f6844 0b0b10 2a2c37 444759 3b3438 3c404b 5a5d6b 2fd0ff 2b4a9a 4f7fd6 9fd0ff fff27a f2b51d 7a6a58 a8957c 5a4c40 c9b89c 6fae5c d8452f 8f2318 ff9a3d ffc75a 5c1a2c' + ' ' + NP_COLORS).split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
const LUT = new Map();
function snap(cv, ctx2, x, y, w, h) {
  const im = ctx2.getImageData(x, y, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 120) { d[i + 3] = 0; continue; }
    const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3; let c = LUT.get(k);
    if (!c) { let best = 1e9; for (const p of PAL) { const q = (p[0] - d[i]) ** 2 * 3 + (p[1] - d[i + 1]) ** 2 * 4 + (p[2] - d[i + 2]) ** 2 * 2; if (q < best) { best = q; c = p; } } LUT.set(k, c); }
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  ctx2.putImageData(im, x, y);
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const [spr, sctx] = mk(560, 380), SX = 280, SY = 330;
function pixelBody(pose, form, tint) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 560, 380);
  sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore();
  snap(spr, sctx, 0, 0, 560, 380);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 560, 380); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; return spr;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel lên sân
  const s = pixelBody(pose, form, tint), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}

/* ---------- đầu lâu pháo (thiết kế riêng): mặt nạ máy, hai lưỡi ăng-ten, mắt khe xanh, há hàm để bắn ---------- */
const skullImg = {};
function skullSprite(open) { // 48×58, quay mặt xuống dưới
  if (skullImg[open]) return skullImg[open];
  const a = pix(48, 58), W0 = '#ffffff', W1 = '#f4f4f7', G1 = '#d8dbe6', G2 = '#8c92a4', D = '#0d0c12', C = '#22e6ff', C2 = '#bfefff', j = open ? 10 : 0;
  // hai lưỡi ăng-ten vuốt ra sau, đầu phát sáng
  a.poly([[12, 14], [2, 1], [7, 0], [19, 9]], G1); a.poly([[2, 1], [7, 0], [8, 4], [5, 5]], C);
  a.poly([[36, 14], [46, 1], [41, 0], [29, 9]], G1); a.poly([[46, 1], [41, 0], [40, 4], [43, 5]], C);
  // tấm má góc cạnh
  a.poly([[10, 16], [1, 24], [5, 26], [2, 33], [12, 30]], G2); a.poly([[38, 16], [47, 24], [43, 26], [46, 33], [36, 30]], G2);
  // hàm dưới rời, hạ xuống khi há
  a.poly([[11, 34 + j], [15, 46 + j], [21, 50 + j], [27, 50 + j], [33, 46 + j], [37, 34 + j], [31, 40 + j], [17, 40 + j]], G1);
  a.poly([[17, 46 + j], [21, 50 + j], [27, 50 + j], [31, 46 + j]], G2);
  for (const x of [15, 31]) a.poly([[x, 40 + j], [x + 3, 40 + j], [x + 1, 33 + j]], W0);
  if (open) { a.poly([[13, 34], [35, 34], [31, 46], [17, 46]], D); a.ell(24, 42, 7, 6, '#2b4a9a'); a.ell(24, 42, 5, 4.4, C); a.ell(24, 42, 2.4, 2, W0); }
  // hộp sọ lục giác
  a.poly([[17, 6], [31, 6], [39, 13], [40, 27], [34, 34], [31, 39], [17, 39], [14, 34], [8, 27], [9, 13]], W1);
  a.poly([[8, 27], [14, 34], [17, 39], [21, 39], [17, 31], [13, 25], [12, 14], [9, 13]], G1);
  a.poly([[18, 8], [30, 8], [35, 12], [24, 14], [13, 12]], W0);
  // cảm biến trán hình thoi và đường ráp
  a.poly([[24, 9], [28, 14], [24, 19], [20, 14]], D); a.poly([[24, 11], [26, 14], [24, 17], [22, 14]], C);
  a.line([[24, 20], [24, 25]], 1.4, G2); a.line([[13, 30], [18, 33]], 1.2, G2); a.line([[35, 30], [30, 33]], 1.2, G2);
  // mắt khe xếch
  for (const [P, Q] of [[[[11, 19], [21, 24], [19, 29], [12, 26]], [[14, 22], [19, 25], [18, 27], [14, 25]]], [[[37, 19], [27, 24], [29, 29], [36, 26]], [[34, 22], [29, 25], [30, 27], [34, 25]]]]) { a.poly(P, D); a.poly(Q, C); }
  a.rect(15, 23, 2, 2, C2); a.rect(32, 23, 2, 2, C2);
  // khe thoát nhiệt và răng trên
  a.poly([[21, 29], [27, 29], [25, 33], [23, 33]], D);
  for (let x = 17; x < 31; x += 4) a.poly([[x, 38], [x + 3, 38], [x + 1, 43]], W0);
  return (skullImg[open] = a.edge().c);
}
function sat(x, y, k = 1, al = 1, tilt = 0, open = false) {
  const s = skullSprite(open ? 1 : 0), sm = g.imageSmoothingEnabled, q = k * .9;
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = al; g.translate(Math.round(x), Math.round(y)); g.rotate(tilt); g.scale(q, q);
  if (open) disc(0, 16, 16, 'rgba(34,230,255,.28)');
  g.drawImage(s, -24, -27); g.restore(); g.imageSmoothingEnabled = sm;
}
function laser(x0, y0, x1, y1, w) { for (const [k, c] of [[1, 'rgba(47,120,220,.55)'], [.62, '#6fd8ff'], [.26, '#ffffff']]) line(x0, y0, x1, y1, Math.max(1, w * k), c); }
function reticle(x, y, r, t) { ring(x, y, r, 2, '#6fd8ff'); ring(x, y, r * .45, 1, '#ffffff'); for (let i = 0; i < 4; i++) { const q = i * 1.5708 + t / 9; line(x + Math.cos(q) * r * .7, y + Math.sin(q) * r * .7, x + Math.cos(q) * r * 1.4, y + Math.sin(q) * r * 1.4, 2, '#6fd8ff'); } }
// một vệ tinh bay từ sau lưng tới vị trí, ngắm, bắn, rồi rút đi
function gunsat(a, px, py, aimFn, { delay = 0, charge = 10, fire: hold = 8, width = 14, onFire, k = 1 } = {}) {
  const sx = a.x - 30 * a.face, sy = GY - 170; let tx = 0, ty = 0;
  add(delay + charge + hold + 10, t => { const q = t - delay; if (q < 0) return; const u = ease(clamp(q / 7, 0, 1)), x = lerp(sx, px, u), y = lerp(sy, py, u) - Math.sin(u * Math.PI) * 30, ang = Math.atan2(ty - py, tx - px);
      if (q < charge) { if (q > 3) { line(x, y, tx, ty, 1, 'rgba(111,216,255,.45)'); disc(x + Math.cos(ang) * 22 * k, y + Math.sin(ang) * 22 * k, 1 + (q / charge) * 6, '#bfefff'); } }
      else if (q < charge + hold) { const w = width * clamp((charge + hold - q) / hold + .25, 0, 1); laser(x + Math.cos(ang) * 16 * k, y + Math.sin(ang) * 16 * k, x + Math.cos(ang) * 900, y + Math.sin(ang) * 900, w); disc(x + Math.cos(ang) * 18, y + Math.sin(ang) * 18, w * .55, '#ffffff'); }
      sat(x, y, k * 1.15, clamp((delay + charge + hold + 10 - t) / 8, 0, 1), q > 3 ? ang - Math.PI / 2 : 0, q > charge * .5 && q < charge + hold + 2); },
    t => { const q = t - delay; if (q >= 0 && q <= Math.max(1, charge - 4)) [tx, ty] = aimFn(); if (q === charge) { thud(clamp(width / 40, .1, .8), true); if (onFire) onFire(tx, ty); } });
}
function orbit(a, front) { // bốn vệ tinh quay quanh người, nửa sau vẽ trước, nửa trước vẽ sau thân
  if (a.form === 1) { if (front && (a.pose.al ?? 1) > .5) dangle(a); return; }
  if (a.form !== 2 || (a.pose.al ?? 1) < .5 || ['down', 'lose'].includes(a.an)) return;
  for (let i = 0; i < 4; i++) { const q = T / 38 + i * 1.5708, s = Math.sin(q); if ((s > 0) !== front) continue; sat(a.x + a.pose.x * a.face + Math.cos(q) * 74, GY - a.alt - 112 + s * 22 + Math.sin(T / 14 + i) * 4, .72 + s * .1, 1, Math.cos(q) * .12); }
}
