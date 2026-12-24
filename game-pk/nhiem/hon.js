/* Nhiệm: cảnh biến hình thành Người Nhím.
 * Năm linh hồn lần lượt hiện ra, đứng quanh Nhiệm rồi nhập vào người, mỗi linh hồn để lại một món:
 *   Nhím -> gai ở chân · Nhện -> tơ dệt áo · Số 7 -> con số trên ngực · Tia Chớp -> hào quang điện · Hỏa Cước -> đôi chân nóng
 * Ba linh hồn hình người dùng chung khung xương với Nhiệm (than2, dáng có hon: tên) nên khớp nào cũng đúng; con nhím và con nhện vẽ riêng từng pixel.
 *   0 gọi · 24 năm màn giới thiệu, mỗi màn 38 khung · 214 đứng quanh · 240 nhện, hỏa cước, tia chớp nhập · 282 sét đánh: thành dạng 2 · 296 nhím nhập, gai bật
 *   314 bóng số 7 bay vào ngực, khắc số · 346 khói tan, chống hông · 374 thẻ tên · 414 sóng đẩy địch · 438 hết */
const C_SHOW = 24, SHOW = 38, C_RING = C_SHOW + SHOW * 5, C_IN = 240, C_FORM = 282, C_SPIKE = 296, C_SEVEN = 314, C_OUT = 346, C_CARD = 374, C_WAVE = 414, CUT_END = 438;
const HON = { // m: bậc màu tối tới sáng; hien: dòng chữ; x, y: chỗ đứng quanh Nhiệm; vao: lúc nhập vào người
  nhim: { ten: 'NHÍM', cho: 'Gai', c: '#ffb45a', nen: '#2a1608', x: -168, y: 0, vao: C_SPIKE - 12 },
  nhen: { ten: 'NHỆN', cho: 'Tơ', c: '#cfc4ff', nen: '#15102a', x: 0, y: 112, vao: C_IN },
  cau: { ten: 'SỐ 7', cho: 'Cú sút', c: '#ffd968', nen: '#0d2216', x: 92, y: 0, vao: C_SEVEN - 14 },
  set: { ten: 'TIA CHỚP', cho: 'Tốc độ', c: '#7fe4ff', nen: '#061a2e', x: -88, y: 0, vao: C_FORM - 14 },
  lua: { ten: 'HỎA CƯỚC', cho: 'Chân lửa', c: '#ff7a3a', nen: '#2c0a08', x: 172, y: 0, vao: C_IN + 14 }
}, HONS = Object.keys(HON);
const ramp = (...c) => c.map(u32), HMAU = {
  da: ramp('#3a1d08', '#7d4212', '#c27a24', '#eeb04a', '#ffe29a'), ao: ramp('#4a3a22', '#a08a5c', '#dccda0', '#f6edd0', '#ffffff'), quan: ramp('#0a1c14', '#123a26', '#1d6240', '#2f8f5c', '#6fc792'),
  set: ramp('#082038', '#125a96', '#2c9fe0', '#86e2ff', '#f4feff'), setx: ramp('#0a3c5e', '#2c9fe0', '#86e2ff', '#e4fbff', '#ffffff'), than: ramp('#120a0e', '#281820', '#432a30', '#6b4038', '#a0603e'), hong: ramp('#3c0d08', '#8f2410', '#dd5a1a', '#ffa83a', '#fff0b0')
};
function honMau(p) { // than2 gọi trước khi dán đầu: đổi màu từng khúc theo linh hồn, giữ nguyên sáng tối của hình gốc
  const near2 = (J, x, y) => { let best = [0, 0], d = 1e9; for (let s = 0; s < 2; s++) { const [a, b] = [J[s], J[s + 1]], L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L, 0, 1), q = Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t); if (q < d) { d = q; best = [s, t]; } } return best; };
  for (let y = BX[1]; y <= BX[3]; y++) for (let x = BX[0]; x <= BX[2]; x++) {
    const i = y * BW + x, id = GID[i]; if (!id || id === 5) continue; const v = BUF[i]; if (id === T_ID && p.hon === 'cau' && SO7.has(v)) continue;
    const lum = ((v & 255) + (v >>> 8 & 255) + (v >>> 16 & 255)) / 765, limb = id !== T_ID, J = limb && J2.by[id], [s, t] = J ? near2(J, x, y) : [0, 0], leg = id === 3 || id === 4; let C = HMAU.set;
    if (p.hon === 'cau') C = id === T_ID ? (y > J2.c[1] + 5 && !p.rot ? HMAU.quan : HMAU.ao) : leg ? (s === 0 ? t < .62 ? HMAU.quan : HMAU.da : t > .3 ? HMAU.ao : HMAU.da) : s === 0 && t < .72 ? HMAU.ao : HMAU.da;
    else if (p.hon === 'lua') C = leg && s === 1 ? HMAU.hong : HMAU.than; else if (limb && s === 1 && t > .45) C = HMAU.setx;
    BUF[i] = C[Math.min(4, lum * 7.4 | 0)];
  }
}
/* ---------- bút vẽ từng pixel: dùng cho đầu linh hồn, con nhím, con nhện ---------- */
const mk = (w, h) => ({ w, h, d: new Uint32Array(w * h) }), at2 = (b, x, y) => x < 0 || y < 0 || x >= b.w || y >= b.h ? 0 : b.d[y * b.w + x], dot = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = c; };
const cuc = (b, cx, cy, rx, ry, C, k = 1) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy) / ry, r = u * u + v * v; if (r > 1) continue; const l = (.72 - (u * .45 + v * .75) * .55 - r * .3) * k + ((x + y) & 1 ? .04 : -.04); dot(b, x, y, C[clamp(l * 5 | 0, 0, 4)]); } };
const stroke = (b, x0, y0, x1, y1, w0, w1, C) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6) + 1; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t), w = lerp(w0, w1, t), c = typeof C === 'function' ? C(t) : C; for (let a = -w / 2; a <= w / 2; a += .7) for (let e = -w / 2; e <= w / 2; e += .7) if (a * a + e * e <= w * w / 4 + .2) dot(b, x + a, y + e, Array.isArray(c) ? c[clamp(2 - (e + a) / w * 2.2 | 0, 0, 4)] : c); } };
const vien = b => { const E = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!(at2(b, x, y) >>> 24) && (at2(b, x - 1, y) || at2(b, x + 1, y) || at2(b, x, y - 1) || at2(b, x, y + 1))) E.push(y * b.w + x); for (const i of E) b.d[i] = INK; return b; };
const honCv = document.createElement('canvas'), honCx = honCv.getContext('2d');
const dan = (b, x, y, f, px, py, al = 1) => { honCv.width = b.w; honCv.height = b.h; honCx.putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), b.w, b.h), 0, 0); const k = g.globalAlpha; g.globalAlpha = k * al; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); g.imageSmoothingEnabled = false; g.drawImage(honCv, -px, -py); g.restore(); g.globalAlpha = k; };
{ // ba cái đầu, cùng cỡ và cùng chốt cổ với đầu Nhiệm; mặt không có nét ai cả, chỉ có đôi mắt sáng
  const eye = (b, x, y, c) => { for (const d of [0, 9]) { dot(b, x + d, y, c); dot(b, x + d + 1, y, c); dot(b, x + d + 2, y, c); dot(b, x + d + 1, y + 1, c); dot(b, x + d + 2, y + 1, c); } }, W1 = u32('#ffffff');
  let b = mk(48, 46); cuc(b, 27, 28, 12, 13, HMAU.set, 1.05); stroke(b, 24, 38, 24, 43, 8, 8, HMAU.set); // Tia Chớp: đầu trơn như giọt nước, bờm là tia sét hất ngược ra sau
  for (const [y, l, w] of [[17, 21, 5], [22, 24, 5], [28, 19, 5], [34, 13, 4]]) { stroke(b, 24, y, 24 - l * .4, y - 4, w + 1, w, HMAU.setx); stroke(b, 24 - l * .4, y - 4, 24 - l * .5, y + 1, w, w - 1, HMAU.setx); stroke(b, 24 - l * .5, y + 1, 24 - l, y - 5, w - 1, 1, HMAU.setx); }
  stroke(b, 25, 27, 38, 27, 3, 2, W1); stroke(b, 25, 27, 17, 25, 2, 1, W1); PIX.hon_set = pix(48, 46, 24, 43, b.d);
  b = mk(52, 54); const T5 = HMAU.hong; for (let i = 0; i < 11; i++) { const u = i / 10, x = 12 + i * 2.8, h = (10 + Math.sin(u * 3.1) * 13) * (i % 2 ? 1 : .72), dx = -5 - 5 * (1 - u); stroke(b, x, 30, x + dx * .35, 30 - h * .55, 8, 5, t => T5[t < .5 ? 3 : 2]); stroke(b, x + dx * .35, 30 - h * .55, x + dx, 28 - h, 5, 1, t => T5[t < .5 ? 2 : 1]); } // Hỏa Cước: tóc là lửa hất ra sau
  cuc(b, 27, 36, 12.5, 12, HMAU.than, 1.2); for (let i = 0; i < 6; i++) stroke(b, 16 + i * 4.4, 26, 14 + i * 4.4, 29 + (i % 2) * 3, 4, 1, T5[3 + (i & 1)]); stroke(b, 23, 45, 23, 51, 9, 9, HMAU.than); eye(b, 25, 36, T5[4]); stroke(b, 17, 37, 20, 40, 1, 1, T5[2]); stroke(b, 20, 40, 19, 44, 1, 1, T5[2]); PIX.hon_lua = pix(52, 54, 23, 51, b.d);
  b = mk(44, 46); const TOC = ramp('#1a0d08', '#2f190d', '#4a2a14', '#6e4320', '#9a6a34'); stroke(b, 20, 38, 20, 44, 9, 9, HMAU.da); cuc(b, 21, 22, 15, 15, TOC, 1.1); for (let i = 0; i < 6; i++) stroke(b, 33 - i * 5, 12 - Math.sin(i / 5 * 3) * 3, 27 - i * 5, 5 - Math.sin(i / 5 * 3) * 2 + (i > 3 ? (i - 3) * 4 : 0), 6, 1, TOC[2 + (i & 1)]); // Số 7: tóc ngắn dựng nhẹ, băng trán trắng buộc sau gáy
  for (let y = 19; y < 42; y++) for (let x = 8; x < 38; x++) { const u = (x - 24.5) / 11.5, v = (y - 27) / 13; if (u * u + v * v > 1 || x < 15 && y < 27) continue; const l = .8 - u * .2 - v * .3 + ((x + y) & 1 ? .04 : -.04); dot(b, x, y, HMAU.da[clamp(l * 4.6 | 0, 1, 4)]); }
  cuc(b, 13, 29, 2.6, 3.6, HMAU.da); stroke(b, 7, 23, 35, 18, 3, 3, u32('#f6edd0')); stroke(b, 7, 24, 1, 28, 2, 1, u32('#dccda0')); stroke(b, 7, 24, 3, 32, 2, 1, u32('#a08a5c')); eye(b, 21, 26, W1); stroke(b, 26, 34, 30, 33, 1, 1, u32('#7d4212')); PIX.hon_cau = pix(44, 46, 20, 43, b.d);
}
/* ---------- con nhím ---------- */
const NAU = ramp('#2a160c', '#4c2c18', '#7a4c28', '#ab7440', '#d8a868'), KEM = ramp('#7a5a3c', '#a8825a', '#d0a878', '#ecd0a4', '#fff0d2'), GAI5 = ['#3a2010', '#8a5a2c', '#e2b878', '#fff6dc'].map(u32);
function conNhim(t, xu, ball) { // xu 0..1: xù gai; ball: cuộn tròn, góc xoay
  const b = mk(110, 84), cx = 54, cy = 54, quill = (x, y, a, l, hot) => stroke(b, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 3, 1, q => q < .3 ? GAI5[0] : q < .6 ? GAI5[1] : q < .86 ? GAI5[2] : hot ? u32('#ffb03a') : GAI5[3]);
  if (ball !== undefined) { for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) { const a = ball + i / 22 * 6.283 + r * .14, R0 = 18 - r * 6; quill(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0, a + .5, 13 - r * 2, r === 0); } cuc(b, cx, cy, 7, 7, NAU); return vien(b); }
  const walk = Math.sin(t * .9), bob = Math.abs(Math.cos(t * .9)) * 1.4 * (1 - xu); for (const [x, s, far] of [[38, 1, 1], [60, -1, 1], [44, -1, 0], [66, 1, 0]]) { const d = walk * s * 4 * (1 - xu); stroke(b, x, 64, x + d, 73 - Math.max(0, d) * .5, 6, 5, far ? NAU[1] : NAU[2]); stroke(b, x + d, 74 - Math.max(0, d) * .5, x + d + 4, 74 - Math.max(0, d) * .5, 4, 3, far ? NAU[1] : KEM[1]); }
  const y0 = cy - bob; cuc(b, 52, y0 + 4, 25, 16, NAU); cuc(b, 74, y0 + 6, 12, 9, KEM, 1.05); stroke(b, 78, y0 + 6, 92, y0 + 9, 9, 4, KEM); cuc(b, 93, y0 + 8, 2.6, 2.4, ramp('#120a0c', '#120a0c', '#2c1c20', '#5a4448', '#8a7478')); // mõm nhọn, mũi đen
  for (let i = 0; i < 84; i++) { const row = i / 84, a = 3.05 + hash(i * 1.7) * 2.75, R1 = .35 + .62 * (1 - row), x = 50 + Math.cos(a) * 24 * R1, y = y0 + 6 + Math.sin(a) * 18 * R1, lay = lerp(a - .55, a, xu); quill(x, y, lay, (8 + hash(i) * 4) * (1 + xu * .75), xu > .4 && i % 3 === 0); }
  cuc(b, 68, y0 - 1, 4, 4.4, KEM); cuc(b, 68, y0, 2, 2.4, ramp('#5a3020', '#7a4430', '#96604a', '#96604a', '#96604a')); stroke(b, 78, y0 + 2, 78, y0 + 4, 3, 3, u32('#160c10')); dot(b, 78, y0 + 2, u32('#ffffff')); if (xu > .5) stroke(b, 74, y0 - 1, 80, y0 + 1, 1, 1, u32('#2a160c'));
  return vien(b);
}
/* ---------- con nhện: tám chân, mỗi chân hai đốt dài không đổi, gối luôn chĩa lên trên và ra ngoài ---------- */
const BACH = ramp('#1c1636', '#3f3570', '#7569b4', '#b4a8e6', '#f1ecff');
function conNhen(t, spread) {
  const b = mk(150, 120), cx = 75, cy = 52, L1 = 25, L2 = 32;
  const leg = (s, i) => { const h = [cx + s * 7, cy + 4 + i * 2.4], w = Math.sin(t * .35 + i * 1.6 + s) * 2.5, reach = [30, 42, 44, 34][i] * spread, F = [h[0] + s * reach + w, h[1] + [-34, -8, 22, 42][i] * (.6 + .4 * spread) + w]; let dx = F[0] - h[0], dy = F[1] - h[1], d = clamp(Math.hypot(dx, dy), 12, L1 + L2 - 1); const base = Math.atan2(dy, dx), A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), a = base - A * s, K = [h[0] + Math.cos(a) * L1, h[1] + Math.sin(a) * L1], E = [h[0] + Math.cos(base) * d, h[1] + Math.sin(base) * d]; stroke(b, h[0], h[1], K[0], K[1], 5, 4, BACH); stroke(b, K[0], K[1], E[0], E[1], 4, 1.4, q => BACH[q > .8 ? 4 : q > .4 ? 3 : 2]); };
  for (const i of [0, 3]) for (const s of [-1, 1]) leg(s, i); cuc(b, cx, cy - 16, 16, 19, BACH); for (const [y, w] of [[-26, 4], [-19, 7], [-12, 5]]) { stroke(b, cx - w, cy + y - 3, cx, cy + y, 2, 2, BACH[4]); stroke(b, cx, cy + y, cx + w, cy + y - 3, 2, 2, BACH[4]); } // lưng có ba nét chữ V sáng
  for (const i of [1, 2]) for (const s of [-1, 1]) leg(s, i); cuc(b, cx, cy + 8, 10, 10, BACH, 1.05); const G = u32(t % 50 < 3 ? '#3f3570' : '#ffffff'), V = u32('#d8b8ff'); for (const s of [-1, 1]) { cuc(b, cx + s * 3.6, cy + 12, 2.2, 2.4, [G, G, G, G, G]); dot(b, cx + s * 7, cy + 8, V); dot(b, cx + s * 5, cy + 6, V); dot(b, cx + s * 2, cy + 6, V); stroke(b, cx + s * 2.4, cy + 17, cx + s * 1.6, cy + 21, 2, 1, BACH[4]); }
  return vien(b);
}
/* ---------- linh hồn hình người ---------- */
const bong = (x, y, r, c, al) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, c); G.addColorStop(1, c + '00'); const k = g.globalAlpha; g.globalAlpha = k * al; g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = k; };
function nguoi(kind, pose, x, y, f, al = 1, hot = 0, tint) { const s = pixelBody({ ...IDLE, ...pose, eye: 0, hon: kind, mir: f < 0 ? 1 : 0 }, 2, tint, hot), k = g.globalAlpha; g.save(); g.globalAlpha = k * al; g.translate(Math.round(x), Math.round(y) - s.lift); g.scale(f, 1); g.imageSmoothingEnabled = false; g.drawImage(s, -SX, -SY); g.restore(); const J = J2.by[4].map(([a, b]) => [x + (a - SX) * f, y + b - SY]); return { hip: J[0], knee: J[1], foot: J[2] }; }
function lua2(x, y, t, n = 7, r = 9) { for (let i = 0; i < n; i++) { const u = (t * .06 + hash(i * 5.1)) % 1, a = hash(i * 2.3) * 6.283; slab(x + Math.cos(a) * r * .6 + Math.sin(t * .3 + i) * 2, y + Math.sin(a) * r * .4 - u * 26, 7 * (1 - u) + 1, LUA[u < .25 ? 1 : u < .5 ? 2 : u < .75 ? 3 : 4]); } }
const bongda = (x, y, r, a) => { g.fillStyle = OUT; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.fill(); g.fillStyle = '#f7f3e6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#2a2430'; for (let i = 0; i < 5; i++) { const q = a + i * 1.257; g.beginPath(); g.arc(x + Math.cos(q) * r * .72, y + Math.sin(q) * r * .72, r * .22, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y, r * .27, 0, 7); g.fill(); };
const REST = { cau: { ...SIU }, set: { ...LOW, torso: 14, head: -8, aF: -52, fF: 20, aB: 30, fB: 100 }, lua: { torso: -10, head: 4, tL: 4, kL: 1, tR: 104, kR: 24, aF: -40, fF: 20, aB: 50, fB: 90 } }; // dáng đứng chờ quanh Nhiệm
function honDung(kind, t, x, y, f, al = 1, tint) { // linh hồn đứng chờ, hoặc đang lao vào người
  if (kind === 'nhim') return dan(conNhim(t, .5), x, y, f, 54, 76, al); if (kind === 'nhen') { g.globalAlpha *= al; pxl([[x, y - 300], [x, y - 70]], 1, '#e6e0ff'); g.globalAlpha /= al; return dan(conNhen(t, 1), x, y + Math.sin(t * .12) * 3, f, 75, 100, al); }
  const J = nguoi(kind, REST[kind], x, y, f, al, kind === 'lua' ? 1 : 0, tint); if (kind === 'lua') lua2(J.foot[0], J.foot[1], t); if (kind === 'set' && t % 4 < 3) zap(x - 16 * f, y - 90, x + 18 * f, y - 10, 1, t >> 1, 14, ['#0e4a78', '#4fc8ff', '#f4feff']);
}
/* ---------- năm màn giới thiệu, q: 0..38 ---------- */
const MAN = {
  nhim(q) { // chạy lon ton vào, xù gai, cuộn tròn rồi lao thẳng ra
    const x = q < 12 ? lerp(-130, 0, uq(q, 0, 12)) : q < 27 ? 0 : (q - 27) ** 2 * 1.5, xu = ease(uq(q, 13, 17)); if (q >= 13 && q < 24) for (let i = 0; i < 16; i++) { const a = -3.3 + i * .23, r = 30 + (q - 13) * 9; needle(x + Math.cos(a) * r, -26 + Math.sin(a) * r, a, 9, 2, NGA); }
    if (q < 25) dan(conNhim(q, xu), x + (q > 13 && q < 18 ? rnd(-1, 1) : 0), 0, 1, 54, 76); else { for (let i = 3; i; i--) dan(conNhim(0, 1, (q - i) * .7), x - i * (q - 25) * 1.6, 0, 1, 54, 76, .22); dan(conNhim(0, 1, q * .7), x, 0, 1, 54, 76); for (let i = 0; i < 6; i++) slab(x - 20 - hash(i + q) * 34, -2 - hash(i * 3 + q) * 12, 3, LUA[1 + i % 3]); } },
  nhen(q) { // thả mình xuống theo sợi tơ, nhún một nhịp, tám chân bung ra
    const y = -168 * (1 - ease(uq(q, 2, 13))) - 22 + Math.sin(clamp(q - 13, 0, 30) * .5) * 7 * (1 - uq(q, 13, 34)), sp = .45 + .55 * ease(uq(q, 11, 18)); pxl([[0, -240], [0, y - 66]], 1, '#f1ecff'); if (q > 15) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = ease(uq(q, 15 + i * 2, 21 + i * 2)); pxl([[s * 12, y - 40 + i * 10], [s * lerp(12, 170, k), y - 40 + i * 10 + (i - 1) * 52 * k]], 1, '#cfc4ff'); } dan(conNhen(q * 2, sp), 0, y, 1, 75, 100); },
  cau(q) { // đặt chân trụ, vung chân sút, bóng bay thẳng vào màn hình
    const P = q < 9 ? mix(REST.cau, { torso: 16, head: -6, tL: 14, kL: -4, tR: -46, kR: -96, aF: 40, fF: 70, aB: -40, fB: -10 }, uq(q, 0, 9)) : q < 13 ? { torso: -14, head: 4, tL: 2, kL: 0, tR: lerp(-46, 92, uq(q, 9, 12)), kR: lerp(-96, 84, uq(q, 9, 12)), aF: -50, fF: -20, aB: 60, fB: 84 } : { torso: -20, head: 6, tL: 3, kL: 1, tR: 104, kR: 96, aF: -56, fF: -26, aB: 66, fB: 90 };
    seven(64, -78, 74, 1, 1, q >> 1, .4); nguoi('cau', P, -12, 0, 1); const u = uq(q, 12, 30); if (q < 12) bongda(20, -5, 6, 0); else if (u < 1) { bongda(20 + u * 26 + 14, -8 - 34 - u * 26, 6 + u ** 2.4 * 90, q * .5); if (q < 18) for (let i = 0; i < 8; i++) { const a = i * .785; pxl([[34 + Math.cos(a) * 9, -40 + Math.sin(a) * 9], [34 + Math.cos(a) * (14 + (q - 12) * 5), -40 + Math.sin(a) * (14 + (q - 12) * 5)]], 2, '#fff6cf'); } } },
  set(q) { // nước rút tại chỗ, cả thế giới trôi ngược, tàn ảnh kéo dài
    const C = ['#0e4a78', '#4fc8ff', '#f4feff'], X = q < 6 ? lerp(-150, 0, ease(q / 6)) : q > 32 ? (q - 32) ** 2 * 7 : 0; for (let i = 4; i; i--) nguoi('set', sprint((q - i * .9) / 13), X - i * 17, 0, 1, .34 - i * .06, 0, 'rgba(80,200,255,.75)'); nguoi('set', sprint(q / 13), X, 0, 1); for (let i = 0; i < 4; i++) zap(X - 12, -84 + i * 22, X - 70 - hash(i + (q >> 1)) * 60, -90 + i * 24 + hash(i * 3 + q) * 12, 2, (q >> 1) + i * 7, 12, C); },
  lua(q) { // co gối, xoay hông tung cú đá cao, lửa quét thành vòng
    const P = q < 8 ? mix(REST.lua, { torso: 10, head: -4, tL: 10, kL: -8, tR: 84, kR: -36, aF: -50, fF: 0, aB: 30, fB: 80 }, uq(q, 0, 8)) : { torso: lerp(-6, -30, uq(q, 8, 12)), head: 8, tL: 3, kL: 1, tR: lerp(84, 134, uq(q, 8, 12)), kR: lerp(-36, 128, uq(q, 8, 12)), aF: -56, fF: -24, aB: 58, fB: 86 };
    if (q > 8) { const k = ease(uq(q, 8, 15)), al = 1 - uq(q, 24, 36); g.globalAlpha = al; for (const [r, w, c] of [[66, 15, LUA[4]], [66, 10, LUA[3]], [67, 6, LUA[2]], [68, 2, LUA[0]]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, -44, r, 1.35, 1.35 - 2.3 * k, true); g.stroke(); } g.globalAlpha = 1; }
    const J = nguoi('lua', P, 0, 0, 1, 1, 1); lua2(J.foot[0], J.foot[1], q * 2, 12, 11); lua2(J.knee[0], J.knee[1], q * 2 + 9, 5, 7); }
};
/* ---------- cảnh biến hình ---------- */
const chest = (pose, f) => { pixelBody({ ...IDLE, ...pose }, 2); return [(J2.seven[0] - SX + .6) * f, J2.seven[1] - SY]; }; // chỗ số 7 trên ngực, theo đúng vị trí số in trên áo
const posed = (pose, fn) => { const K = [me.pose, me.bare]; me.pose = { ...IDLE, ...pose }; me.bare = 1; fn(); [me.pose, me.bare] = K; };
function sandal(x, y, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = OUT; g.fillRect(-8, -3, 17, 7); g.fillStyle = '#d9cfbe'; g.fillRect(-7, -1, 15, 3); g.fillStyle = '#8a7a66'; g.fillRect(-7, 2, 15, 1); g.fillStyle = '#efe8da'; g.fillRect(-1, -4, 6, 4); g.restore(); }
function cutBack() { }
function cutStep() {
  const t = ++cut.t, q = t - C_SHOW, i = Math.floor(q / SHOW), k = q - i * SHOW; dark = 12; if (flash) flash--; if (shake) shake--;
  if (t === 2) say('Ra đây hết đi.', 40); if (t === C_RING + 4) say('Nhập!', 40); if (t === C_OUT + 4) say('Lộn sân rồi.', 46);
  if (i >= 0 && i < 5) { const h = HONS[i]; // tiếng và rung của từng màn
    if (k === 0) tieng('xe', me.x, .8, .8 + i * .08); if (h === 'nhim' && k === 13) { tieng('gai', me.x, 1); shake = 8; } if (h === 'nhen' && k === 13) { tieng('to', me.x, 1); shake = 5; } if (h === 'cau' && k === 12) { tieng('sut', me.x, 1); shake = 12; } if (h === 'set' && k === 5) { tieng('set', me.x, 1); shake = 9; } if (h === 'lua' && k === 10) { tieng('no', me.x, .6, 1.3); shake = 12; } }
  if (t === C_RING) tieng('sieu', me.x, .7); for (const h of HONS) if (t === HON[h].vao + 11) { tieng('xe', me.x, 1, 1.2); shake = Math.max(shake, 9); }
  if (t === C_FORM) { tieng('set', me.x, 1, .7); me.form = 2; me.ap = 0; me.da = 0; me.pose = { ...IDLE }; me.play('idle'); me.calm = 1; flash = 9; shake = 26; }
  if (t === C_SPIKE) tieng('gai', me.x, 1); if (t === C_SEVEN - 8) tieng('sut', me.x, .9); if (t === C_SEVEN || t === C_WAVE) tieng('set', me.x, 1); if (t === C_SPIKE || t === C_SEVEN || t === C_SEVEN + 9) shake = 12;
  if (t === C_WAVE) { hurt(me, [40, 420, 18, 'launch', 1]); flash = 6; shake = 20; const x = me.x; quake(x, 300, 2, 30); shock(x, GY - 50, 12, 150, 16); mach(x, GY - 50, 0, 150, 2); dust(x, GY, 22, 0, 13); crack(x, true); }
  if (t > C_WAVE) dm.step(); if (t >= CUT_END) { cut = null; me.pose = { ...IDLE, ...HIP_ }; }
}
const full2 = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); }, vien2d = b => { g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + b); g.fillRect(-60, H - b, W + 120, b + 60); };
function manHon(i, q) { // một màn giới thiệu: nền màu riêng, linh hồn phóng to, dải tên chạy vào
  const kind = HONS[i], M = HON[kind], side = i % 2 ? -1 : 1, j = shake ? rnd(-shake, shake) * .4 : 0, z = { nhim: 3.7, nhen: 2.6, cau: 2.75, set: 2.7, lua: 2.35 }[kind] + q * .006, cx = 400 - 122 * side; full2(M.nen); bong(cx, 236, 330, M.c, .5); uFocus(cx, 230, 210, 40, (q >> 1) + i * 9, M.c + '2e');
  if (kind === 'set' || kind === 'nhim') for (let n = 0; n < 22; n++) { const y = (n * 53 + 17) % H, l = 60 + hash(n) * 180, x = W + 200 - ((q * 34 + n * 131) % (W + 500)); pxl([[x, y], [x + l, y]], n % 3 ? 2 : 3, M.c + '55'); }
  if (kind === 'lua') for (let n = 0; n < 40; n++) { const u = (q * .025 + hash(n)) % 1; slab(hash(n * 3) * W + Math.sin(q * .1 + n) * 10, H - 40 - u * 360, 7 * (1 - u) + 1, LUA[1 + n % 4]); } if (kind === 'cau') { for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,246,207,.12)'; g.beginPath(); g.moveTo(400 + s * 380, 40); g.lineTo(400 + s * 60, 400); g.lineTo(400 - s * 160, 400); g.fill(); } }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-60, 392, W + 120, 120); g.fillStyle = M.c + '66'; g.fillRect(-60, 392, W + 120, 2);
  g.save(); g.translate(cx + j, 392 + j * .6 - (kind === 'nhen' ? 14 : 0)); g.scale(z, z); MAN[kind](q); g.restore();
  const s = ease(uq(q, 3, 11)) - uq(q, 34, 38), x = 400 + 226 * side + (1 - s) * 520 * side; g.save(); g.translate(x, 342); g.transform(1, 0, -.2, 1, 0, 0); g.fillStyle = 'rgba(8,6,14,.88)'; g.fillRect(-150, -38, 300, 74); g.fillStyle = M.c; g.fillRect(-150, 33, 300, 5); g.fillRect(-150, -38, 9, 74); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 38px "Segoe UI",sans-serif'; g.fillText(M.ten, 4, 4, 270); g.font = '800 17px "Segoe UI",sans-serif'; g.fillStyle = M.c; g.fillText(M.cho, 4, 25, 270); g.restore(); g.textAlign = 'left';
  if (q < 6) { const k = q / 6; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(lerp(-300, 1000, k), -60); g.lineTo(lerp(-300, 1000, k) + 240 * (1 - k), -60); g.lineTo(lerp(-420, 880, k) + 240 * (1 - k), H + 60); g.lineTo(lerp(-420, 880, k), H + 60); g.fill(); if (q < 2) full2('rgba(255,255,255,.55)'); } // vệt trắng chém ngang để chuyển màn
  vien2d(46);
}
function nhap(kind, t, X) { // linh hồn quanh người, tới lượt thì lao vào và tan thành ánh sáng
  const M = HON[kind], q = t - M.vao, side = Math.sign(M.x) || 1, k = uq(q, 0, 11) ** 2, y = GY - M.y; if (q >= 20) return; const born = uq(t, C_RING + HONS.indexOf(kind) * 2, C_RING + 8 + HONS.indexOf(kind) * 2);
  if (q < 11) { const x = X + M.x * (1 - k), yy = kind === 'nhen' ? lerp(y, GY - 20, k) : y; bong(x, yy - 44, 62, M.c, .55 * born); if (q > 0) for (let i = 3; i; i--) { const kk = uq(q - i * 1.3, 0, 11) ** 2; bong(X + M.x * (1 - kk), (kind === 'nhen' ? lerp(y, GY - 20, kk) : y) - 44, 40, M.c, .5); } honDung(kind, t, x, yy, -side, born * (1 - k * .55), q > 0 ? M.c + (q > 5 ? 'dd' : '88') : undefined); }
  else { const u = (q - 11) / 9; oval(X, GY - 48, 20 + u * 74, 26 + u * 70, 0, 5 * (1 - u) + 1, M.c); bong(X, GY - 50, 100, M.c, .8 * (1 - u)); }
}
function toQuan(X, k, front) { // tơ quấn từ chân lên đầu: từng vòng nghiêng, nửa trước và nửa sau người vẽ riêng
  const n = 13; for (let i = 0; i < n; i++) { const u = uq(k, i / n * .8, i / n * .8 + .2); if (!u) continue; const y = GY - 6 - i * 8, rx = i > 8 ? 17 : 22 - Math.abs(i - 6) * .6; for (let a = 0; a < 16 * u; a++) { const q0 = a / 16 * 6.283 - 1.57, q1 = (a + 1) / 16 * 6.283 - 1.57; if ((Math.sin(q0 + .2) > 0) !== front) continue; pxl([[X + Math.cos(q0) * rx, y + Math.sin(q0) * 4 + Math.cos(q0) * 3], [X + Math.cos(q1) * rx, y + Math.sin(q1) * 4 + Math.cos(q1) * 3]], front ? 2 : 1, front ? '#f4f0ff' : '#8f86c4'); } }
}
function cutDraw() {
  const t = cut.t, f = me.face, X = me.x; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const out = uq(CUT_END - t, 0, 22);
  if (t >= C_SHOW && t < C_RING) manHon((t - C_SHOW) / SHOW | 0, (t - C_SHOW) % SHOW);
  else if (t < C_CARD) {
    const two = t >= C_FORM, ring = t >= C_RING, j = shake ? rnd(-shake, shake) * .3 : 0, z = !ring ? 2 + t * .03 : !two ? 1.62 + (t - C_RING) * .006 : lerp(2.02, t < C_OUT ? 3 : 2.5, ease(uq(t, two && t < C_OUT ? C_FORM + 26 : C_OUT, t < C_OUT ? C_SEVEN : C_CARD)));
    full2(`rgba(9,7,18,${uq(t, 0, 8)})`); uFocus(400, 230, two ? 190 : 260, 34, t >> 1, two ? 'rgba(255,160,40,.3)' : 'rgba(207,196,255,.12)'); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 393, W, 2);
    g.save(); g.translate(400 + j, 392 + j); g.scale(z, z); g.translate(-X, -GY);
    if (!two) { const k = uq(t, C_RING + 4, C_IN + 6), P = mix({ ...IDLE, ...POCK }, { ...IDLE, ...SIU, torso: -12, head: -8, eye: 1, pk: 0 }, soft3(k)); P.pk = k < .12 ? 1 : 0; const silk = uq(t, HON.nhen.vao + 9, C_FORM - 4), heat2 = uq(t, HON.lua.vao + 9, HON.lua.vao + 16);
      if (ring) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + t * .03; slab(X + Math.cos(a) * 60, GY - 2 + Math.sin(a) * 6, 3, HON[HONS[i]].c); } oval(X, GY - 1, 60, 6, 0, 1, 'rgba(255,255,255,.35)'); } for (const h of ['set', 'cau', 'nhim', 'lua', 'nhen']) if (ring && t < HON[h].vao) nhap(h, t, X);
      if (silk) toQuan(X, silk, false); me.hotNow = heat2 || .001; posed(P, () => me.draw()); me.hotNow = 0; if (silk) toQuan(X, silk, true); if (t > HON.set.vao + 10) for (let i = 0; i < 5; i++) zap(X + (hash(i + t) - .5) * 40, GY - 100 + hash(i * 3 + t) * 80, X + (hash(i * 5 + t) - .5) * 90, GY - 110 + hash(i * 7 + t) * 110, 1, t + i, 10); for (const h of ['set', 'nhen', 'lua']) if (ring && t >= HON[h].vao) nhap(h, t, X); }
    else { const q = t - C_FORM, still = q < 12, P = t < C_OUT - 2 ? { ...SIU, torso: 8, head: 12, aF: -40, fF: -20, aB: 40, fB: 60, eye: 1, no7: t < C_SEVEN + 18 } : { ...HIP_, eye: 1 };
      for (let i = 0; i < 8; i++) { const s = (t >> 1) * 5 + i * 11, an = hash(s) * 6.283; if (q < 74) zap(X + Math.cos(an) * 24, GY - 54 + Math.sin(an) * 44, X + Math.cos(an) * (48 + hash(s + 2) * 40), GY - 54 + Math.sin(an) * (66 + hash(s + 3) * 30), 1, s, 9); }
      if (q < 14) for (let i = 0; i < 3; i++) zap(X + (i - 1) * 14, GY - 300, X + (i - 1) * 5, GY - 40, 5 - i, t + i * 9, 26); for (const h of ['cau', 'nhim']) if (t < HON[h].vao) nhap(h, t, X); posed(P, () => me.draw(still ? 'rgb(16,8,14)' : undefined)); // sét đánh: chỉ còn bóng đen
      if (q < 22) for (let i = 0; i < 18; i++) { const a = hash(i) * 6.283, r = 16 + q * (2 + hash(i * 3) * 4), x = X + Math.cos(a) * r, y = GY - 54 + Math.sin(a) * r + q * q * .08; g.globalAlpha = 1 - q / 22; pxl([[x, y], [x + Math.cos(a * 3) * 9, y + Math.sin(a * 3) * 9]], 2, '#f4f0ff'); g.globalAlpha = 1; } // kén tơ nổ tung
      for (const [d, v] of [[1, 5], [-1, 4]]) if (q > 1 && q < 40) sandal(X + d * q * 3.4 * f, GY - 6 - v * q + .11 * q * q, q * .5 * d); // đôi dép văng đi
      if (still) for (let i = 0; i < 9; i++) slab(X - 14 + hash(i + t) * 30, GY - 96 - hash(i * 3 + t) * 16, 3, LUA[1 + i % 4]); // tóc bạc cháy thành đen
      for (const h of ['cau', 'nhim', 'set']) if (t >= HON[h].vao) nhap(h, t, X);
      if (t >= C_SPIKE && t < C_SPIKE + 30) { const u = uq(t, C_SPIKE, C_SPIKE + 5), v = 1 - uq(t, C_SPIKE + 16, C_SPIKE + 30); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) needle(X + s * (17 + i * 1.4), GY - 50 + i * 8, s > 0 ? -.25 : 3.39, (17 + (i % 2) * 7) * u * v, 3, NGA); } // gai bật khỏi hai chân
      if (t >= C_SEVEN && t < C_OUT + 10) { g.globalAlpha = 1 - uq(t, C_OUT - 6, C_OUT + 10); { const [cx, cy] = chest(P, f), s = lerp(17, 9, ease(uq(t, C_SEVEN + 9, C_SEVEN + 18))); seven(X + cx, GY + cy, s, uq(t, C_SEVEN, C_SEVEN + 6), uq(t, C_SEVEN + 9, C_SEVEN + 15), t >> 1); } g.globalAlpha = 1; }
      if (t > C_OUT - 16) for (let i = 0; i < 16; i++) { const u = uq(t, C_OUT - 16, C_CARD + 6), s = i % 2 ? 1 : -1; g.globalAlpha = .7 * (1 - u); slab(X + s * (10 + i * 4 + u * 60), GY - 6 - (i % 5) * 9 - u * 30, 22 * (1 - u * .5), i % 3 ? '#8f8494' : '#d9d2dc'); } g.globalAlpha = 1;
      if (t > C_OUT + 6) { const q2 = t - C_OUT - 6, y = q2 < 12 ? GY - 5 - 150 * (1 - (q2 / 12) ** 2) : GY - 5 - Math.max(0, 9 - Math.abs(q2 - 17) * 1.8); sandal(X + 46 * f, y, q2 < 12 ? q2 * .5 : q2 < 22 ? .4 : 0); } }
    g.restore(); if (two && t < C_FORM + 6) full2(`rgba(255,246,220,${.8 * (1 - (t - C_FORM) / 6)})`); if (ring && t < C_RING + 5) full2(`rgba(255,255,255,${.7 * (1 - (t - C_RING) / 5)})`); vien2d(46 * uq(t, 0, 8));
  } else { // về sân, thẻ tên
    const q = t - C_CARD, x = me.x < 400 ? 590 : 210, s = ease(uq(q, 0, 9)); g.fillStyle = `rgba(9,7,18,${.35 * out})`; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, 44 * out); g.fillRect(0, H - 44 * out, W, 44 * out); g.globalAlpha = out;
    g.save(); g.translate(x + (1 - s) * 420 * (me.x < 400 ? 1 : -1), 196); g.transform(1, 0, -.2, 1, 0, 0); g.fillStyle = '#9c1f1a'; g.fillRect(-176, -42, 352, 86); g.fillStyle = '#ffb52e'; g.fillRect(-176, 42, 352, 5); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 40px "Segoe UI",sans-serif'; g.fillText('NGƯỜI NHÍM', -20, 2, 290); g.font = '800 17px "Segoe UI",sans-serif'; g.fillStyle = '#ffe07a'; g.fillText('Nhiệm · Dạng 2', -20, 28, 290); g.restore(); seven(x + (1 - s) * 420 * (me.x < 400 ? 1 : -1) + 138, 196, 62, 1, 1, t >> 1, out); g.globalAlpha = 1; g.textAlign = 'left';
  }
  g.restore();
}
