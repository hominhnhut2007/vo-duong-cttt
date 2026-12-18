// Model của Minh Nhựt: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với hai nhân vật kia.
const IMG = new Image();
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const NP = {"head1":[2,2,54,50,20,42],"torso1":[60,2,57,74,25,69],"sleeve1":[121,2,22,36,17,8],"fore1":[147,2,28,34,19,7],"foot1":[179,2,41,26,11,4],"head2":[224,2,54,50,20,42],"torso2":[2,80,57,74,25,69],"sleeve2":[63,80,22,36,17,8],"fore2":[89,80,28,34,19,7],"foot2":[121,80,41,26,11,4],"thighL":[166,80,47,40,34,9],"thighR":[217,80,49,41,12,9],"shinL":[270,80,24,39,10,7],"shinR":[2,158,35,44,10,7]};
const NP_COLORS = "000000 000005 010302 050304 070807 0d0809 0d0c10 0d0c12 0d0e14 100e0d 141015 14151c 15121f 161614 171212 17161b 171821 1a1024 1b1b1a 1c0f0a 1c202e 1e1f1d 1f212b 232127 232532 292f42 2a2228 2c2f3d 312b27 31344a 332f35 38322e 383f58 3b3f52 454a63 4a5373 4e463b 51566e 646f96 6a6f88 8a3f34 8c92a4 8d4a2b 8d5436 9c5d3f a7adbd af6945 b06f47 b36c46 b4664f b4bac9 b88665 c3c6d6 d18859 d2905f d48f5e d58c5e d5d9e3 d8dbe6 e2a672 eef0f5 f4e6da f4f4f7 ffffff";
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
const OUT = '#15121f';

function shape(d, fill, stroke = OUT, w = 2.2) { const p = new Path2D(d); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(p); } if (fill) { g.fillStyle = fill; g.fill(p); } }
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
function bit(n, rot = 0, fx = 1) { const p = NP[n]; g.save(); g.rotate(rot * R); g.scale(fx, 1); g.drawImage(IMG, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]); g.restore(); }
function at(x, y, rot, f) { g.save(); g.translate(x, y); g.rotate(rot * R); f(); g.restore(); }
// khớp nối liền: lót ống vải và ống da dưới các mảnh tay, gập mạnh cũng không hở (cùng cách với Duy Khương)
function bridge(x0, y0, x1, y1, r, c) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (const [rr, cc] of [[r + 1, '#1a1024'], [r, c]]) for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, rr, cc);
}
function footDepth(p) { const a = dir(p.tL, 30), b = dir(p.kL, 35), c = dir(p.tR, 38), d = dir(p.kR, 37); return Math.max(a[1] + b[1], c[1] + d[1] + 1); }
// HAND (khai báo ở power.js): cổ tay trước trong toạ độ lớp nháp, để xích buông từ đúng nắm tay
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất. Cùng khung ghép mảnh với Duy Khương (draw1)
  const hip = p.air ? -88 : -(footDepth(p) + 20), C = form === 1 ? '#343746' : '#2a2c3a';
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate(p.rot * R);
  const leg = (hx, t, k, f, th, sh, lt, lk, bt, bk) => {
    const K = dir(t, lt), A = dir(k, lk);
    at(hx + K[0] + A[0], 2 + K[1] + A[1], f, () => bit('foot' + form));
    at(hx + K[0], 2 + K[1], 0, () => bit(sh, bk - k));
    at(hx, 2, 0, () => bit(th, bt - t));
  };
  leg(13, p.tR, p.kR, p.fR, 'thighR', 'shinR', 38, 37, 43, 31);
  leg(-13, p.tL, p.kL, p.fL, 'thighL', 'shinL', 30, 35, -42, 8);
  g.rotate(p.torso * R);
  const arm = (sx, sy, a, f, l, front) => {
    const E = dir(a, l), W_ = dir(f, 22), ex = sx + E[0], ey = sy + E[1], skin = front ? '#d2905f' : '#b06f47';
    bridge(sx, sy, ex, ey, 6, C); bridge(ex, ey, ex + W_[0], ey + W_[1], 4, skin);
    at(ex, ey, 0, () => bit('fore' + form, -34 - f)); at(sx, sy, 0, () => bit('sleeve' + form, -28 - a));
    if (front) { const H2 = dir(f, 24), q = g.getTransform().transformPoint(new DOMPoint(ex + H2[0], ey + H2[1])); HAND = { x: q.x, y: q.y }; if (form === 2) phone(ex + H2[0] * .9, ey + H2[1] * .9, Math.atan2(H2[1], H2[0])); }
  };
  if (p.aB <= 10) arm(-23, -47, p.aB, p.fB, 26, false); // tay sau xuôi ra sau thì nằm sau thân, gập ra trước thì vẽ đè lên thân để còn thấy
  bit('torso' + form);
  g.save(); g.translate(1, -62); g.rotate(p.head * R); g.scale(HS, HS); bit('head' + form); g.restore();
  if (p.aB > 10) arm(-23, -47, p.aB, p.fB, 26, false);
  arm(23, -47, p.aF, p.fF, 28, true);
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
const SPRK = .63, HS = 1.05; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px (cùng số với Duy Khương)
function blit(px, py, k = SPRK, dy = 0) { STYLE.blit(g, off, px, py, k, dy); } // chốt pixel chung: shared/style.js
function pixelBody(pose, form, tint) { // bản đầy đủ cho cảnh cận mặt: gốc chân ở (SX, SY), mặt quay phải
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
    t => { const q = t - delay; if (q >= 0 && q <= Math.max(1, charge - 4)) [tx, ty] = aimFn(); if (q === charge) { thud(clamp(width / 40, .1, .8), true); const tg = foeOf(a), L = Math.hypot(tx - px, ty - py) || 1, off = Math.abs((tg.x - px) * (ty - py) - (GY - 60 - (tg.alt || 0) - py) * (tx - px)) / L; if (onFire && off < width / 2 + 55) onFire(tx, ty); } });
}
function orbit(a, front) { // bốn vệ tinh quay quanh người, nửa sau vẽ trước, nửa trước vẽ sau thân
  if (a.form === 1) { if (front && (a.pose.al ?? 1) > .5) dangle(a); return; }
  if (a.form !== 2 || (a.pose.al ?? 1) < .5 || ['down', 'lose'].includes(a.an)) return;
  for (let i = 0; i < 4; i++) { const q = T / 38 + i * 1.5708, s = Math.sin(q); if ((s > 0) !== front) continue; sat(a.x + a.pose.x * a.face + Math.cos(q) * 74, GY - a.alt - 112 + s * 22 + Math.sin(T / 14 + i) * 4, .72 + s * .1, 1, Math.cos(q) * .12); }
}
