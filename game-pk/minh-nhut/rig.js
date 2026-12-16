// Model của Minh Nhựt: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với hai nhân vật kia.
const IMG = new Image();
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const NP = {"head1":[2,2,54,50,20,42],"torso1":[60,2,57,74,25,69],"sleeve1":[121,2,22,36,17,8],"fore1":[147,2,28,34,19,7],"foot1":[179,2,34,18,10,4],"head2":[217,2,54,50,20,42],"torso2":[2,80,57,74,25,69],"sleeve2":[63,80,22,36,17,8],"fore2":[89,80,28,34,19,7],"foot2":[121,80,34,18,10,4],"thighL":[159,80,47,40,34,9],"thighR":[210,80,49,41,12,9],"shinL":[263,80,24,39,10,7],"shinR":[2,158,35,44,10,7]};
const NP_COLORS = "000000 000005 010302 050304 070807 0d0809 0d0c10 0d0c12 100e0d 141015 14141c 14151d 15121f 161614 171212 17161b 17171e 1a1024 1a1a23 1b1b1a 1c0f0a 1d1f29 1e1f1d 1f2029 212129 232127 2a2228 2a2b37 2a2d39 2b2d38 30303a 312b27 332f35 38322e 383c4a 393b49 393c49 40424f 484d5c 4a4e5d 4a5064 4b4e5d 4e463b 5a5f6f 63677a 6d7488 8a3f34 8c92a4 8d4a2b 8d5436 9c5d3f a7adbd ab6641 af6945 b06f47 b36c46 b4664f b4bac9 c3c6d6 d18859 d2905f d48c5e d48f5e d58c5e d5d9e3 d8dbe6 e2a672 eef0f5 f4e6da f4f4f7 ffffff";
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
const IDLE = { x: 0, y: 0, rot: 0, torso: 5, head: -3, aB: 30, fB: 132, aF: 46, fF: 142, tL: -38, kL: 6, tR: 40, kR: 24, fL: 0, fR: 0, flip: 0, al: 1, tail: 0 };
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
    if (form === 1) { // khớp nối liền: lót một ống vải từ vai tới khuỷu và một ống da từ khuỷu tới cổ tay dưới các mảnh, nên gập mạnh cũng không hở
      limb(x0, y0, ex, ey, 14, 13, '#31323f', '#1b1a23'); disc(x0, y0, 7, OUT); disc(x0, y0, 6, '#31323f');
      limb(ex, ey, hx, hy, 11, 9, back ? SKIN_D : SKIN, SKIN_D); disc(ex, ey, 6.5, OUT); disc(ex, ey, 5.5, '#31323f');
      at(ex, ey, -34 - f - p.torso, () => bit('fore' + form)); at(x0, y0, -28 - a - p.torso, () => bit('sleeve' + form));
    }
    else { // tay áo len rộng, bo cổ tay
      const col = back ? '#17171e' : '#212129';
      limb(x0, y0, ex, ey, 16, 14, col, '#0d0c12'); limb(ex, ey, hx - H_[0] * .08, hy - H_[1] * .08, 14, 11, col, '#0d0c12');
      for (const u of [.25, .5, .75]) stroke(`M${lerp(x0, ex, u) - 3},${lerp(y0, ey, u)} l6,1`, '#30303a', 1.4);
      stroke(`M${hx - H_[0] * .2},${hy - H_[1] * .2} L${hx - H_[0] * .06},${hy - H_[1] * .06}`, '#30303a', 11);
      disc(hx + H_[0] * .12, hy + H_[1] * .12, 5.4, OUT); disc(hx + H_[0] * .12, hy + H_[1] * .12, 4.2, back ? SKIN_D : SKIN);
    }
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
  if (p.aB <= 10) arm(-21, p.aB, p.fB, true); // tay sau xuôi ra sau thì nằm sau thân, gập ra trước thì vẽ đè lên thân để còn thấy
  leg(-9, p.tL, p.kL, p.fL, true);
  leg(9, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t); bit('torso' + form);
  g.save(); g.translate(1, -62); g.rotate(p.head * R); g.scale(HS, HS); bit('head' + form); g.restore();
  g.restore();
  if (p.aB > 10) arm(-21, p.aB, p.fB, true);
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
const [spr, sctx] = mk(560, 380), [spr2, sctx2] = mk(560, 380), SX = 280, SY = 330;
const SPRK = .66, HS = 1; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px; // cỡ người trong sân so với bản vẽ đầy đủ (kiểu BvN: nhỏ, đầu nhỏ, nét mềm)
function pixelBody(pose, form, tint, full) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 560, 380);
  sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore();
  if (!(window.STYLE && STYLE.fast)) snap(spr, sctx, 0, 0, 560, 380);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 560, 380); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; if (full) return spr; // full: bản đầy đủ cho cảnh cận mặt
  sctx2.setTransform(1, 0, 0, 1, 0, 0); sctx2.clearRect(0, 0, 560, 380); sctx2.imageSmoothingEnabled = true; sctx2.imageSmoothingQuality = 'high';
  sctx2.translate(SX, SY); sctx2.scale(SPRK, SPRK); sctx2.drawImage(spr, -SX, -SY); sctx2.setTransform(1, 0, 0, 1, 0, 0); return spr2;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel lên sân
  const s = pixelBody(pose, form, tint, true), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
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
    t => { const q = t - delay; if (q >= 0 && q <= Math.max(1, charge - 4)) [tx, ty] = aimFn(); if (q === charge) { thud(clamp(width / 40, .1, .8), true); const tg = foeOf(a), L = Math.hypot(tx - px, ty - py) || 1, off = Math.abs((tg.x - px) * (ty - py) - (GY - 60 - (tg.alt || 0) - py) * (tx - px)) / L; if (onFire && off < width / 2 + 55) onFire(tx, ty); } });
}
function orbit(a, front) { // bốn vệ tinh quay quanh người, nửa sau vẽ trước, nửa trước vẽ sau thân
  if (a.form === 1) { if (front && (a.pose.al ?? 1) > .5) dangle(a); return; }
  if (a.form !== 2 || (a.pose.al ?? 1) < .5 || ['down', 'lose'].includes(a.an)) return;
  for (let i = 0; i < 4; i++) { const q = T / 38 + i * 1.5708, s = Math.sin(q); if ((s > 0) !== front) continue; sat(a.x + a.pose.x * a.face + Math.cos(q) * 74, GY - a.alt - 112 + s * 22 + Math.sin(T / 14 + i) * 4, .72 + s * .1, 1, Math.cos(q) * .12); }
}
