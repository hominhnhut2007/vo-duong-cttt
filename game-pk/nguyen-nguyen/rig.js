// Khung xương của Nguyên Nguyễn. Ba dạng dùng chung khớp và chiều dài đoạn, chỉ khác tờ mảnh hình (manh.js).
// Dạng 1 Thanh Lưu (võ phục trắng), dạng 2 Berserk (giáp đen, đại kiếm), dạng 3 Xích Lưu (áo rách, tóc cam; trong luật vẫn là form 1 kèm cờ xich).
const IMG = { decode: () => Promise.all([IMG1.decode(), IMG2.decode(), IMG3.decode()]).then(() => NGUOI.buildParts()) };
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
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- hình cơ bản cho hiệu ứng ---------- */
function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#0a0b0e') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function poly(p, c) { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
const cell = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };

/* ---------- dáng: 0 độ = chỉ thẳng xuống, 90 = ra trước mặt, 180 = lên trời ----------
 * fist 1 nắm, 0 xoè ngón (tay chém); palm 1: gan bàn tay đẩy tới (chưởng); mir 1: quay lưng lại (nhịp xoay người).
 * Đại kiếm (dạng 2): sa hướng lưỡi kiếm; rest 1 tựa sống kiếm lên vai; drag 1 kéo lê, mũi luôn chạm đất; two 1 tay sau cùng nắm chuôi; sv 0 giấu kiếm. */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const STAND = { tL: -34, kL: -40, tR: 38, kR: 2 };
const IDLE = { x: 0, y: 0, rot: 0, torso: 3, head: -1, aB: 2, fB: 84, aF: 52, fF: 98, ...STAND, fL: 0, fR: 0, al: 1, fist: 0, palm: 1, mir: 0, sa: 244, rest: 0, drag: 0, two: 0, sv: 0 };
const ARMOR = { ...IDLE, torso: 10, head: -4, aF: 20, fF: 118, aB: -26, fB: 16, tL: -36, kL: -48, tR: 44, kR: -4, fist: 1, palm: 0, rest: 1, sv: 1 };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const BODY_GPU = [...mk(640, 420), ...mk(640, 420)];
const SX = 320, SY = 350, SHRINK = .88, SPRK = .5 * SHRINK; // một pixel mảnh hình = 2 đơn vị vẽ; .88 cho cao ngang các nhân vật khác
const SMALL = document.createElement('canvas'), SMC = SMALL.getContext('2d');
function shrink() { // thu nhỏ không nhoè: trung bình vùng phủ rồi chọn đúng màu gốc gần nhất. Chỉ làm trong khung có hình
  const { BW, BH, CX, CY, BUF, box: B } = NGUOI, K = 1 / SHRINK, cx = Math.round(CX * SHRINK), cy = Math.round(CY * SHRINK);
  const x0 = Math.max(0, Math.floor((B[0] - CX - 2) * SHRINK) + cx), y0 = Math.max(0, Math.floor((B[1] - CY - 2) * SHRINK) + cy), w = Math.max(1, Math.ceil((B[2] - B[0] + 5) * SHRINK) + 1), h = Math.max(1, Math.ceil((B[3] - B[1] + 5) * SHRINK) + 1);
  if (SMALL.width < w || SMALL.height < h) { SMALL.width = Math.max(SMALL.width, w); SMALL.height = Math.max(SMALL.height, h); }
  const im = SMC.createImageData(w, h), out = new Uint32Array(im.data.buffer), V = [0, 0, 0, 0], A = [0, 0, 0, 0];
  for (let y = 0; y < h; y++) { const v0 = (y + y0 - cy) * K + CY, j0 = Math.floor(v0), fy = Math.max(0, v0 + K - j0 - 1), hy = K - fy;
    for (let x = 0; x < w; x++) { const u0 = (x + x0 - cx) * K + CX, i0 = Math.floor(u0), fx = Math.max(0, u0 + K - i0 - 1), hx = K - fx; let r = 0, gg = 0, b = 0, a = 0, all = 0;
      for (let n = 0; n < 4; n++) { const i = i0 + (n & 1), j = j0 + (n >> 1), m = (n & 1 ? fx : hx) * (n >> 1 ? fy : hy), v = i < 0 || j < 0 || i >= BW || j >= BH ? 0 : BUF[j * BW + i]; V[n] = v; A[n] = 0; all += m; if (v >>> 24) { const e = (v & 255) + (v >>> 8 & 255) + (v >>> 16 & 255) < 110 ? m * 1.25 : m; a += m; r += (v & 255) * e; gg += (v >>> 8 & 255) * e; b += (v >>> 16 & 255) * e; A[n] = e; } }
      if (a < all * .5) continue; const t = A[0] + A[1] + A[2] + A[3]; r /= t; gg /= t; b /= t; let best = 1e9, c = 0;
      for (let n = 0; n < 4; n++) if (A[n] > .08) { const v = V[n], d = Math.abs((v & 255) - r) + Math.abs((v >>> 8 & 255) - gg) + Math.abs((v >>> 16 & 255) - b); if (d < best) { best = d; c = v; } } out[y * w + x] = c; } }
  SMC.clearRect(0, 0, SMALL.width, SMALL.height); SMC.putImageData(im, 0, 0); return [SMALL, cx - x0, cy - y0, w, h];
}
function pixelBody(pose, form, tint, full) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const [big, bc, sm1, sc1] = BODY_GPU, up = NGUOI.build(pose, form), c = full ? bc : sc1, cv = full ? big : sm1; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 640, 420); c.imageSmoothingEnabled = false;
  if (full) c.drawImage(NGUOI.sheet(), SX + Math.round((pose.x || 0) * .5) - NGUOI.CX, SY + Math.round((pose.y || 0) * .5) - Math.round(up) - NGUOI.CY);
  else { const [im, cx, cy, w, h] = shrink(); c.drawImage(im, 0, 0, w, h, SX + Math.round((pose.x || 0) * SPRK) - cx, SY + Math.round((pose.y || 0) * SPRK) - Math.round(up * SHRINK) - cy, w, h); }
  if (tint) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = tint; c.fillRect(0, 0, 640, 420); c.globalCompositeOperation = 'source-over'; } return cv;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel phóng to, dùng cho cảnh cận
  const s = pixelBody(pose, form, tint, true), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}

/* ---------- ghép người từ mảnh ----------
 * L, B: chân sau, tay sau; R, F: chân, tay phía trước mặt. */
const BLADE = 146, NGUOI = (() => {
const PIX = { 1: {}, 2: {}, 3: {} }, BW = 440, BH = 440, CX = 220, CY = 220, spr = document.createElement('canvas'); spr.width = BW; spr.height = BH;
const sctx = spr.getContext('2d'), BIM = sctx.createImageData(BW, BH), BUF = new Uint32Array(BIM.data.buffer), GID = new Uint8Array(BW * BH);
const u32 = c => (0xff000000 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0;
const INKS = { 1: u32('#2b3444'), 2: u32('#08080c'), 3: u32('#4a1c0c') }, RIM = u32('#5e1118'); let FORM = 1, BX = [0, 0, BW - 1, BH - 1], INK = 0;
function epx(s, w, h) { // Scale2x: phóng đôi, bo bậc thang, không sinh màu mới
  const o = new Uint32Array(w * h * 4), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P = s[y * w + x], A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1), i = y * 2 * w * 2 + x * 2;
    o[i] = C === A && C !== D && A !== B ? A : P; o[i + 1] = A === B && A !== C && B !== D ? B : P; o[i + 2 * w] = D === C && D !== B && C !== A ? C : P; o[i + 2 * w + 1] = B === D && B !== A && D !== C ? D : P; }
  return o;
}
function buildParts() { for (const [f, im, tab] of [[1, IMG1, SHEET1], [2, IMG2, SHEET2], [3, IMG3, SHEET3]]) { const [, q] = [0, Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight }).getContext('2d', { willReadFrequently: true })]; q.drawImage(im, 0, 0);
  for (const k in tab) { const [x, y, w, h, px, py] = tab[k], d = new Uint32Array(q.getImageData(x, y, w, h).data.buffer); for (let i = 0; i < d.length; i++) if (!(d[i] >>> 24)) d[i] = 0; PIX[f][k] = { w, h, px, py, d, u: epx(epx(d, w, h), w * 2, h * 2) }; } } }
const BIND = { aB: -35.5, fB: -16.7, aF: 45, fF: 94.8, tL: -31.8, kL: -10.8, tR: 31.8, kR: 13.4 }; // góc của mảnh trong tờ hình
const LEN = { aB: 17.2, fB: 10.44, aF: 18.38, fF: 12.04, tL: 24.7, kL: 21.38, tR: 24.7, kR: 21.59 }, SOLE = 11, FIST = 7;
function grow(a, b, c, d) { if (a < BX[0]) BX[0] = Math.max(1, a); if (b < BX[1]) BX[1] = Math.max(1, b); if (c > BX[2]) BX[2] = Math.min(BW - 2, c); if (d > BX[3]) BX[3] = Math.min(BH - 2, d); }
function stick(name, x, y, deg, gid) { // đặt một mảnh: điểm xoay nằm ở (x, y), xoay deg độ xuôi kim đồng hồ
  const s = PIX[FORM][name], { w, h, px, py } = s, c = Math.cos(deg * R), n = Math.sin(deg * R), P = [[-px, -py], [w - px, -py], [-px, h - py], [w - px, h - py]].map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]);
  const X0 = Math.max(1, Math.floor(Math.min(...P.map(q => q[0]))) - 1), X1 = Math.min(BW - 2, Math.ceil(Math.max(...P.map(q => q[0]))) + 1), Y0 = Math.max(1, Math.floor(Math.min(...P.map(q => q[1]))) - 1), Y1 = Math.min(BH - 2, Math.ceil(Math.max(...P.map(q => q[1]))) + 1), W4 = w * 4, H4 = h * 4;
  const ca = Math.round(c * 4), na = Math.round(n * 4), has = (a, b) => a >= 0 && b >= 0 && a < W4 && b < H4 && s.u[b * W4 + a] >>> 24 ? 1 : 0;
  for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { const dx = X - x, dy = Y - y, a = Math.floor((dx * c + dy * n + px + .5) * 4), b = Math.floor((-dx * n + dy * c + py + .5) * 4);
    if (!has(a, b) || has(a + ca, b - na) + has(a - ca, b + na) + has(a + na, b + ca) + has(a - na, b - ca) < 2) continue; const i = Y * BW + X; BUF[i] = s.u[b * W4 + a]; GID[i] = gid; }
  grow(X0, Y0, X1, Y1);
}
const light = v => (v & 255) + (v >>> 8 & 255) + (v >>> 16 & 255) > 150;
function edge(gid) { // mảnh sáng đè lên mảnh sáng khác thì có nét viền ngăn
  const E = []; for (let y = BX[1]; y <= BX[3]; y++) for (let x = BX[0]; x <= BX[2]; x++) { const i = y * BW + x, q = GID[i]; if (!q || q === gid || !light(BUF[i])) continue; if (GID[i - 1] === gid && light(BUF[i - 1]) || GID[i + 1] === gid && light(BUF[i + 1]) || GID[i - BW] === gid && light(BUF[i - BW]) || GID[i + BW] === gid && light(BUF[i + BW])) E.push(i); }
  for (const i of E) BUF[i] = INK;
}
const go2 = (a, deg, l) => { const v = dir(deg, l); return [a[0] + v[0], a[1] + v[1]]; };
function two(h, foot, l1, l2, s = 1) { // hai đoạn nối tới một điểm, khớp giữa gập về một phía (s 1: gập ra trước)
  const dx = foot[0] - h[0], dy = foot[1] - h[1], d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + .1, l1 + l2 - .05), base = Math.atan2(dx, dy), t = base + s * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = go2(h, t / R, l1);
  return [t / R, Math.atan2(foot[0] - k[0], foot[1] - k[1]) / R, k];
}
const legDown = (p, s) => 1 + Math.cos(p['t' + s] * R) * LEN['t' + s] + Math.cos(p['k' + s] * R) * LEN['k' + s] + SOLE;
function hipUp(p) { // hông cao bao nhiêu pixel so với mặt đất (cùng công thức với shared/khung-xuong.js)
  if (p.air) return 54; const l = legDown(p, 'L'), r = legDown(p, 'R'); if (p.rot && Math.abs(p.rot) < 45) { const s = Math.sin(p.rot * R), c = Math.cos(p.rot * R); return Math.max(...[['L', -9], ['R', 9]].map(([k, h]) => { const a = dir(p['t' + k], LEN['t' + k]), b = dir(p['k' + k], LEN['k' + k]); return (h + a[0] + b[0]) * s + (1 + a[1] + b[1] + SOLE) * c + Math.abs(s) * 7; })); }
  return !p.rot && Math.abs(l - r) < 12 ? Math.min(l, r) + .2 : Math.max(l, r); }
const near = (a, b) => a + ((b - a) % 360 + 540) % 360 - 180; // góc b, viết lại cho sát góc a
function build(p0, form = 1) {
  FORM = form; INK = INKS[form]; const p = { ...IDLE, ...p0 }; for (const k of ['aB', 'fB', 'aF', 'fF']) p[k] += p.torso; p.kL = Math.min(p.kL, p.tL + 2); p.kR = Math.min(p.kR, p.tR + 2); // gối chỉ gập ra sau
  p.fB = clamp(p.fB, p.aB, p.aB + 160); p.fF = clamp(p.fF, p.aF, p.aF + 160); // khuỷu chỉ gập ra trước
  for (let y = BX[1] - 3; y <= BX[3] + 3; y++) if (y >= 0 && y < BH) { BUF.fill(0, y * BW, y * BW + BW); GID.fill(0, y * BW, y * BW + BW); } BX = [BW, BH, 0, 0];
  const up = hipUp(p), free = p.air || p.rot, sword = form === 2 && p.sv > .5;
  const c0 = Math.cos((p.rot || 0) * R), s0 = Math.sin((p.rot || 0) * R), turn = (x, y) => p.rot ? [CX + (x - CX) * c0 - (y - CY) * s0, CY + (x - CX) * s0 + (y - CY) * c0] : [x, y];
  const put = (n, q, deg, gid) => { const [x, y] = turn(q[0], q[1]); stick(n, x, y, deg + (p.rot || 0), gid); };
  const td = p.torso, tc = Math.cos(td * R), ts = Math.sin(td * R), O = [CX, CY], on = (x, y) => [O[0] + x * tc - y * ts, O[1] + x * ts + y * tc];
  const shB = on(-17, -33), shF = on(20, -31), neck = on(3, -41), elF = go2(shF, p.aF, LEN.aF), hF = go2(elF, p.fF, LEN.fF + FIST);
  // đại kiếm: tựa vai, kéo lê, hay theo góc sa
  let sa = p.sa; if (sword) {
    if (p.rest > .01) { const v = on(16, -41); sa = lerp(sa, near(sa, Math.atan2(v[0] - hF[0], v[1] - hF[1]) / R), clamp(p.rest, 0, 1)); }
    if (p.drag > .01) { const gap = CY + up - (p.y || 0) * .5 - 3 - hF[1]; sa = lerp(sa, near(sa, -Math.acos(clamp(gap / BLADE, -.2, .96)) / R), clamp(p.drag, 0, 1)); }
    if (!p.air && !p.rot && !(p.y < -20)) { const gap = CY + up - (p.y || 0) * .5 - 2 - hF[1], m = Math.acos(clamp(gap / BLADE, 0, 1)) / R, q = near(0, sa); if (Math.abs(q) < m) sa += (q < 0 ? -m : m) - q; } // mũi kiếm không chọc xuống dưới mặt đất
  }
  let aB = p.aB, fB = p.fB, elB = go2(shB, aB, LEN.aB);
  if (sword && p.two > .05) { const grip = go2(hF, sa, -11), [a, f] = two(shB, grip, LEN.aB, LEN.fB + FIST, -1), k = clamp(p.two, 0, 1); aB = lerp(aB, near(aB, a), k); fB = lerp(fB, near(fB, f), k); fB = clamp(fB, aB, aB + 160); elB = go2(shB, aB, LEN.aB); }
  const leg = (s, gid) => {
    const h = [CX + (s === 'L' ? -9 : 9), CY + 1], l1 = LEN['t' + s], l2 = LEN['k' + s]; let t = p['t' + s], k = p['k' + s], knee = go2(h, t, l1), ank = go2(knee, k, l2), down = false;
    if (!free) { const gy = CY + up - SOLE, d = Math.abs(ank[1] - gy); if (d < 18) { if (d > .5) { [t, k, knee] = two(h, [ank[0], gy], l1, l2); ank = go2(knee, k, l2); } down = true; } }
    const dn = free ? 30 : clamp(CY + up - SOLE - ank[1], 0, 30), rot = down || p.rot && !p['f' + s] ? 0 : clamp(p['f' + s] || 0, -60, clamp(dn * 6, 0, 70));
    put('ftR', ank, rot, gid); put('sh' + s, knee, BIND['k' + s] - k, gid); put('th' + s, h, BIND['t' + s] - t, gid);
  };
  const suf = form === 2 ? (p.fist < .5 ? 'o' : '') : p.palm >= .5 ? 'p' : p.fist < .5 ? 'o' : '', sufB = form === 2 ? (p.fist < .5 || p.grab >= .5 ? 'o' : '') : suf;
  const armB = () => { put('foreB' + sufB, elB, BIND.fB - fB, 2); put('upB', shB, BIND.aB - aB, 2); edge(2); }, front = aB > 0 || fB > 50 || sword && p.two > .5;
  const blade = () => put('sword', hF, 90 - sa, 7), q = ((sa % 360) + 360) % 360, back = Math.sin(q * R) < -.15, layer = back ? (Math.cos(q * R) < .05 ? 1 : 2) : 0; // lưỡi hướng ra sau: phía trên thì gác vai (sau đầu), phía dưới thì khuất sau người
  if (!front) armB(); if (sword && layer === 2) blade();
  leg('L', 3); edge(3); leg('R', 4); edge(4); put('torso', O, td, 1); edge(1);
  if (form === 2) { put('upF', shF, BIND.aF - p.aF, 6); edge(6); } if (sword && layer === 1) blade();
  const ha = clamp(td * .35 + p.head, -36, 44); put(p.blink || p.eye === 2 ? 'headH' : p.shout ? 'headS' : p.glow ? 'headG' : 'head', neck, ha, 5); if (form !== 2) edge(5);
  if (front && !(sword && p.two > .5)) armB(); if (sword && !layer) blade(); if (front && sword && p.two > .5) armB();
  put('foreF' + suf, elF, BIND.fF - p.fF, 6); if (form !== 2) put('upF', shF, BIND.aF - p.aF, 6); edge(6);
  const out = v => { const [x, y] = turn(...v); return [(x - CX) * 2 + (p.x || 0), (y - CY - up) * 2 + (p.y || 0)]; }; // tính từ điểm chạm đất, đơn vị vẽ lớn: hiệu ứng đọc lại
  p0.hand = out(hF); p0.hand2 = out(go2(elB, fB, LEN.fB + FIST)); p0.eyeAt = out([neck[0] + 14 * Math.cos(ha * R) + 14 * Math.sin(ha * R), neck[1] - 14 * Math.cos(ha * R) + 14 * Math.sin(ha * R)]); p0.sw = sword ? sa - (p.rot || 0) : null; p0.tip = sword ? out(go2(hF, sa, BLADE)) : null;
  flush(form === 2 && !p.lite); return up;
}
function flush(rim) {
  const [x0, y0, x1, y1] = BX, E = [];
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * BW + x; if (BUF[i] >>> 24) continue; if (GID[i - 1] && light(BUF[i - 1]) || GID[i + 1] && light(BUF[i + 1]) || GID[i - BW] && light(BUF[i - BW]) || GID[i + BW] && light(BUF[i + BW])) E.push(i); }
  for (const i of E) BUF[i] = INK;
  if (rim) { const M = []; for (let y = Math.max(2, y0 - 2); y <= Math.min(BH - 3, y1 + 2); y++) for (let x = Math.max(2, x0 - 2); x <= Math.min(BW - 3, x1 + 2); x++) { const i = y * BW + x; if (!(BUF[i] >>> 24) && (BUF[i - 1] >>> 24 || BUF[i + 1] >>> 24 || BUF[i - BW] >>> 24 || BUF[i + BW] >>> 24)) M.push(i); } for (const i of M) BUF[i] = RIM; } // giáp đen: viền đỏ mảnh cho tách khỏi nền tối
  grow(x0 - 2, y0 - 2, x1 + 2, y1 + 2);
}
return { build, buildParts, hipUp, BW, BH, CX, CY, BUF, LEN, get box() { return BX; }, sheet() { sctx.putImageData(BIM, 0, 0); return spr; } };
})();

/* ---------- màu ---------- */
const AQUA = { deep: '#3f8fa3', a: '#8fd0de', b: '#c3e9f0', w: '#f4fdff', spark: '#ffffff', name: '#8fd0de' }, FIRE = { deep: '#a82a12', a: '#ee5a26', b: '#ffa45c', w: '#ffeccb', spark: '#ffd27a', name: '#ff8a3c' }; // nước xanh nhạt; nước sôi đỏ cam
const BK = '#07070b', RED = '#e3222a', CRIM = '#8c0f16', EMBER = '#ff6a48', HOT = '#ffe2cc', WHITE = '#ffffff';
const wat = a => a && a.xich ? FIRE : AQUA;
