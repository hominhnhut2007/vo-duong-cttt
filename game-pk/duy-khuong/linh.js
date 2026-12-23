// DEEKAY: linh hồn theo DKDZ ở dạng 2. Khói tím đặc lại thành người, mặt đeo mặt nạ sứ nứt có sừng trăng khuyết, hai bàn tay khói lớn làm thay việc của chủ.
// Khói tính bằng mật độ rồi chia bậc màu, không làm mờ, nên mép luôn là pixel cứng. Toạ độ: gốc ở chân DKDZ, đơn vị pixel sân.
const SP = { w: 320, h: 250, ox: 160, oy: 214, pal: ['#150a2a', '#2a1553', '#432381', '#6438b0', '#8c5de0', '#bd97ff'].map(u32) };
SP.c = document.createElement('canvas'); SP.c.width = SP.w; SP.c.height = SP.h; SP.q = SP.c.getContext('2d'); SP.im = SP.q.createImageData(SP.w, SP.h); SP.u = new Uint32Array(SP.im.data.buffer); SP.d = new Float32Array(SP.w * SP.h);
function puff(x, y, r, a = 1) { // một cụm khói tròn, cộng dồn vào mật độ
  x += SP.ox; y += SP.oy; const { w, h, d } = SP, x0 = Math.max(1, x - r | 0), x1 = Math.min(w - 2, x + r + 1 | 0), y0 = Math.max(1, y - r | 0), y1 = Math.min(h - 2, y + r + 1 | 0), k = 1 / (r * r);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = 1 - ((i - x) * (i - x) + (j - y) * (j - y)) * k; if (q > 0) d[j * w + i] += q * a; }
}
const bez = (A, B, C, D, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * A[0] + b * B[0] + c * C[0] + d * D[0], a * A[1] + b * B[1] + c * C[1] + d * D[1]]; };
function ribbon(A, B, C, D, r0, r1, a = 1) { const n = Math.ceil(Math.hypot(D[0] - A[0], D[1] - A[1]) / 2.6) + 5; for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = bez(A, B, C, D, t); puff(x, y, r0 + (r1 - r0) * t, a); } }
function dot(x, y, c, w = 1, h = 1) { x = Math.round(x + SP.ox); y = Math.round(y + SP.oy); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i >= 0 && y + j >= 0 && x + i < SP.w && y + j < SP.h) SP.u[(y + j) * SP.w + x + i] = c; }
function bone(x0, y0, x1, y1, w0, w1, c) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.max(1, Math.round(w0 + (w1 - w0) * t)); dot(x0 + (x1 - x0) * t - w / 2, y0 + (y1 - y0) * t - w / 2, c, w, w); } }
/* bàn tay khói: lòng bàn tay và bốn ngón dài hai đốt; open 0 nắm lại, 1 xoè; ang: hướng cánh tay */
function hand(x, y, ang, open, side, k = 1) {
  const F = [-1.05, -.38, .2, .8], O = SP.pal[0], C = SP.pal[3], L = SP.pal[5];
  for (const pass of [0, 1, 2]) { if (pass < 2) bone(x - Math.cos(ang) * 5 * k, y - Math.sin(ang) * 5 * k, x + Math.cos(ang) * 4 * k, y + Math.sin(ang) * 4 * k, (pass ? 9 : 12) * k, (pass ? 10 : 13) * k, pass ? C : O);
    F.forEach((f, i) => { const a1 = ang + f * (.45 + open * .75), l1 = (9 - (i === 0 ? 2 : 0)) * k, l2 = (9 - (i === 3 ? 2 : 0)) * k, a2 = a1 + side * lerp(2.1, .35, open), sx = x + Math.cos(a1) * 5 * k, sy = y + Math.sin(a1) * 5 * k, mx = sx + Math.cos(a1) * l1, my = sy + Math.sin(a1) * l1, ex = mx + Math.cos(a2) * l2, ey = my + Math.sin(a2) * l2;
      if (pass === 0) { bone(sx, sy, mx, my, 6 * k, 5 * k, O); bone(mx, my, ex, ey, 5 * k, 3 * k, O); } else if (pass === 1) { bone(sx, sy, mx, my, 4 * k, 3 * k, i % 2 ? C : SP.pal[4]); bone(mx, my, ex, ey, 3 * k, 1, L); dot(ex, ey, 0xffffffff); } }); }
  dot(x - 2 * k, y - 3 * k, SP.pal[4], Math.max(2, 4 * k | 0), Math.max(1, 2 * k | 0));
}
/* mặt nạ: dựng một lần cho mỗi mức giận (0 lim dim, 1 mở mắt, 2 mở con mắt thứ ba) */
const MASK = {};
function maskOf(rage) {
  if (MASK[rage]) return MASK[rage]; const w = 60, h = 62, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), u = new Uint32Array(im.data.buffer), cx = 28, C = ['#fbf8ff', '#ded6f2', '#b3a5d6', '#7d6ba8', '#1a0d30'].map(u32), G = ['#ffffff', '#e2b8ff', '#a64dff'].map(u32), IN = new Uint8Array(w * h);
  const half = y => y < 24 ? 0 : y < 32 ? 11 + (y - 24) * .5 : y < 40 ? 15 - (y - 32) * .15 : 13.8 - Math.pow((y - 40) / 17, 1.5) * 12.5; // trán rộng, cằm nhọn
  for (let y = 24; y < 57; y++) for (let x = 0; x < w; x++) { const d = (x + .5 - cx) / Math.max(.1, half(y)); if (Math.abs(d) > 1) continue; IN[y * w + x] = 1; let s = d < -.62 ? 2 : d < -.2 ? 1 : d > .8 ? 1 : 0; if (y > 47) s++; if (y < 27) s = Math.max(s, 1); u[y * w + x] = C[Math.min(3, s)]; }
  for (const s of [-1, 1]) for (let i = 0; i <= 60; i++) { const t = i / 60, a = 1.35 - t * 2.05, r = 17, hx = cx + s * (9 + r - Math.cos(a - 1.2) * 0 - 0) + s * (Math.sin(t * 2.6) * 7 - 14), hy = 27 - t * 25 + Math.sin(t * 3) * 2, k = Math.max(1, Math.round(5.5 * (1 - t))); for (let b = 0; b < k; b++) for (let e = 0; e < k; e++) { const X = Math.round(hx - k / 2 + e), Y = Math.round(hy - k / 2 + b); if (X < 1 || Y < 1 || X >= w - 1) continue; IN[Y * w + X] = 1; u[Y * w + X] = e < k * .35 ? C[2] : i % 9 < 2 ? C[3] : C[1]; } } // sừng trăng khuyết
  const P = (x, y, k) => { if (IN[y * w + x]) u[y * w + x] = k; }, L = (x0, y0, x1, y1, k) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) P(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), k); };
  for (const s of [-1, 1]) { const ex = cx + s * 7; for (let i = -5; i <= 5; i++) { const t = (i + 5) / 10, y0 = 36 - s * i * .42, o = Math.sin(t * Math.PI) * (rage ? 3.4 : 1.7); for (let j = -5; j <= 4; j++) { const v = j / Math.max(.6, o); if (Math.abs(v) < 1.7) P(ex + i, Math.round(y0 + j), C[4]); } for (let j = Math.ceil(-o); j <= o; j++) P(ex + i, Math.round(y0 + j), Math.abs(j) < o * .4 ? G[0] : Math.abs(j) < o * .8 ? G[1] : G[2]); } // mắt xếch phát sáng
    L(ex, 41, ex - s, 50, G[2]); L(ex + s, 41, ex, 46, SP.pal[3]); } // vệt lệ tím
  L(cx + 1, 25, cx + 3, 30, C[4]); L(cx + 3, 30, cx - 1, 34, C[4]); L(cx - 1, 34, cx + 2, 40, C[4]); L(cx + 3, 30, cx + 7, 28, C[3]); // vết nứt
  L(cx - 3, 50, cx + 3, 50, C[4]); P(cx - 4, 49, C[3]); P(cx + 4, 49, C[3]); // miệng khép
  if (rage > 1) for (let j = -4; j <= 4; j++) { const o = 2.6 * (1 - Math.abs(j) / 5); for (let i = -3; i <= 3; i++) if (Math.abs(i) < o + 1.2) P(cx + i, 29 + j, Math.abs(i) < o ? (Math.abs(i) < 1 ? G[0] : G[1]) : C[4]); }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!IN[i] && (IN[i - 1] || IN[i + 1] || IN[i - w] || IN[i + w])) u[i] = C[4]; }
  q.putImageData(im, 0, 0); return MASK[rage] = c;
}
const NGUYEN = ['#ffffff', '#d9b8ff', '#8a4be8'];
const ST = () => performance.now() / 16.7;
/* vẽ DEEKAY theo dáng p lên ngữ cảnh q (gốc ở chân DKDZ). o: { size, alpha, rise 0..1 hiện dần, hide } */
function spiritPaint(q, p, x, y, al = 1, a) {
  const show = p.grow ?? 1; if (show <= .02) return; const t = ST(), u = SP.u, d = SP.d, dy = Math.min(0, (p.y || 0) + 26) * SPRK, lean = (p.torso || 0) * .5, lie = p.rot ? clamp(-p.rot / 70, 0, 1) : 0, cx = (p.x || 0) * SPRK - 12 + lean * .55 - lie * 18, sink = lie * 46 + (1 - show) * 40;
  d.fill(0); u.fill(0); const bob = Math.sin(t / 24) * 3, by = dy + bob + sink, S0 = [cx - 24, by - 122], S1 = [cx + 24, by - 124], M = [cx + 5 + lean * .3, by - 154];
  // thân: cột khói phình ở vai, xoắn nhỏ dần xuống chân
  for (let i = 0; i <= 15; i++) { const v = i / 15, w = Math.sin(t / 15 + v * 5) * (3 + v * 9); puff(cx + w, by - 130 + v * 118 * show, 29 - v * 14, .5 - v * .2); }
  puff(cx, by - 124, 28, .55); puff(S0[0], S0[1], 15, .8); puff(S1[0], S1[1], 15, .8);
  // tóc khói bay ngược ra sau
  for (let i = 0; i < 8; i++) { const n = i / 7, s = Math.sin(t / 13 + i * 1.3) * 7, c = Math.cos(t / 17 + i) * 5; ribbon([M[0] - 8 + n * 14, M[1] - 6 + n * 3], [M[0] - 22 - n * 4, M[1] - 24 - n * 12 + c], [M[0] - 40 + n * 6, M[1] - 8 - n * 26 + s], [M[0] - 56 + n * 22 + s, M[1] + 16 - n * 44 + c], 6, 1.6, .62); }
  // hai cánh tay
  const H = [0, 1].map(i => { const T_ = p.t[i], hx = lerp(cx, T_[0] * SPRK, show), hy = lerp(by - 100, T_[1] * SPRK + (T_[3] === undefined ? bob * .6 : 0) + lie * 0, show), s = i ? S1 : S0, L = Math.hypot(hx - s[0], hy - s[1]), out = i ? 1 : -1, e = [s[0] + (hx - s[0]) * .32 + out * Math.max(0, 26 - L * .16), s[1] + (hy - s[1]) * .25 - 12 - L * .06], f = [hx - (hx - s[0]) * .3 + out * 5, hy - (hy - s[1]) * .3 - 8]; ribbon(s, e, f, [hx, hy], 12, 7.5, .72); const b = bez(s, e, f, [hx, hy], .9); return [hx, hy, T_[3] !== undefined ? T_[3] : Math.atan2(hy - b[1], hx - b[0]), i]; });
  // mật độ -> bậc màu; sáng từ phía trên trước mặt; gần đất thì tan bằng chấm so le
  const { w, h, pal } = SP, floor = SP.oy + 6; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i, v = d[k]; if (v < .3 || j > floor) continue; const low = (j - SP.oy + 46) / 60; if (low > 0 && low > ((i * 7 + j * 13) % 16) / 16 + .25) continue;
    if (v < .42) { u[k] = pal[0]; continue; } const gx = d[k + 1] - d[k - 1], gy = d[k + w] - d[k - w], z = 1.35 + (gy - gx * .7) * 3.4 + Math.sin(i * .21 + Math.sin(j * .13 + t / 19) * 2.4 + j * .09 - t / 9) * .42 + (((i & 1) ^ (j & 1)) - .5) * .35; u[k] = pal[clamp(Math.round(z), 0, 4)]; }
  for (const [hx, hy, an, i] of H) hand(hx, hy, an, clamp(p.open[i], 0, 1), i ? 1 : -1, 1.05);
  SP.q.putImageData(SP.im, 0, 0); const mk = maskOf(p.rage ? 2 : p.glow ? 1 : 0);
  SP.q.imageSmoothingEnabled = false; SP.q.save(); SP.q.translate(Math.round(M[0] + SP.ox), Math.round(M[1] + SP.oy)); SP.q.rotate(clamp(lean * .8 + lie * -30, -40, 40) * R); SP.q.drawImage(mk, -28, -40); SP.q.restore();
  q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= al * .9 * Math.min(1, show * 1.5); q.drawImage(SP.c, x - SP.ox, y - SP.oy); q.restore();
}
/* lửa chú lực liếm dọc lưỡi kiếm và mấy tàn lửa bay lên quanh chân */
function bladeFire(a) {
  const s = swordAt(a), t = ST(), C = ['#ffffff', '#d9b8ff', '#9d5cff', '#5a2bb8'];
  for (let i = 0; i < 26; i++) { const v = .22 + (i * .618 % 1) * .8, age = (t * .055 + i * .37) % 1, x = lerp(s.hand.x, s.tip.x, v) - a.face * age * 5 + Math.sin(t / 5 + i * 2) * 2, y = lerp(s.hand.y, s.tip.y, v) - age * 13, z = age < .35 ? 2 : 1; g.fillStyle = C[Math.min(3, age * 3.4 + .7 | 0)]; g.fillRect(Math.round(x), Math.round(y), z, z + (age < .5 ? 1 : 0)); }
  for (let i = 0; i < 9; i++) { const age = (t * .018 + i * .29) % 1, x = a.x + Math.sin(i * 5.1) * 52 + Math.sin(t / 20 + i) * 4, y = GY - a.alt - 2 - age * 58; g.fillStyle = age < .4 ? '#c79bff' : age < .75 ? '#8a4be8' : '#47228c'; g.fillRect(Math.round(x), Math.round(y), age < .5 ? 2 : 1, age < .5 ? 2 : 1); }
}
/* ---------- cánh tay khói vẽ rời (tay thứ ba tự đánh, tay trồi từ đất…). Cùng cách gọi cũ: từ (x0, y0) tới (x3, y3) ---------- */
function ghostHand(x, y, a, open) {
  for (const [w, k, c] of [[11, 1.08, '#150a2a'], [7, 1, '#6438b0'], [3, 1, '#bd97ff']]) for (let i = 0; i < 4; i++) { const f = [-1, -.35, .3, .95][i] * (.4 + open * .75), a1 = a + f, a2 = a1 + (i < 2 ? 1 : -1) * lerp(1.7, .25, open), mx = x + Math.cos(a1) * 24, my = y + Math.sin(a1) * 24; line(x, y, mx, my, w, c); line(mx, my, mx + Math.cos(a2) * 20 * k, my + Math.sin(a2) * 20 * k, Math.max(2, w - 3), c); }
  disc(x, y, 13, '#150a2a'); disc(x, y, 11, '#432381'); disc(x - 2, y - 3, 6, '#8c5de0');
}
function tentacle(x0, y0, x3, y3, up, side, open, grow, ang) {
  const L = Math.hypot(x3 - x0, y3 - y0), P1 = up ? [x0 + side * -18, y0 - Math.max(46, L * .42)] : [x0 + side * 52, y0 - 8], P2 = ang !== undefined ? [x3 - Math.cos(ang) * 60, y3 - Math.sin(ang) * 60] : up ? [x3 - side * 30, y3 - Math.max(30, L * .22)] : [x3 + side * 4, y3 - 70];
  const n = Math.max(10, Math.ceil(L / 5)), pts = [], t0 = ST() / 6; for (let i = 0; i <= n * grow; i++) pts.push([...bez([x0, y0], P1, P2, [x3, y3], i / n), i / n]); if (pts.length < 2) return;
  const r = (i, t) => 15 - 5 * t + Math.sin(i * .9 - t0) * 2.4;
  pts.forEach(([a, b, t], i) => disc(a, b, r(i, t) + 2, '#150a2a')); pts.forEach(([a, b, t], i) => disc(a, b, r(i, t), i % 3 ? '#432381' : '#2a1553')); pts.forEach(([a, b, t], i) => { disc(a - 2, b - 3, r(i, t) * .6, i % 4 ? '#6438b0' : '#8c5de0'); if (i % 5 === 0) disc(a - 4, b - 6, 2, '#bd97ff'); });
  const e = pts[pts.length - 1], f = pts[Math.max(0, pts.length - 4)]; ghostHand(e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), open);
}
