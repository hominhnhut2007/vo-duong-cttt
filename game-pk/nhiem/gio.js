/* Nhiệm: bộ hiệu ứng dùng chung hai dạng. Dạng 1: lửa đỏ rực ở chân, gió trắng bạc. Dạng 2: sét cam vàng, gai ngà, tơ trắng.
 * Công thức một cú đá nặng: hút lực, im một nhịp -> vệt quét theo đúng đường bàn chân -> khựng hình âm bản -> nổ -> dư chấn. Đá nhẹ chỉ có vệt quét và khựng.
 * Hiệu ứng nằm sau người hoặc tan nhanh, để lúc nào cũng thấy rõ dáng đá. Chỉ để nhìn: khung hình, tầm, sát thương nằm ở moves.js và các hàm chiêu. */
const GIO = { 1: { m: '#ff8a2a', d: '#9c1f0c', l: '#ffe07a' }, 2: { m: '#ffb52e', d: '#a83c00', l: '#fff2b8' } };
const BAC = { m: '#cfe2f0', d: '#5f7d99', l: '#ffffff' }, NGA = { m: '#f1e4cc', d: '#a88a66', l: '#ffffff' }; // gió bạc, gai ngà
const LUA = ['#fffbe0', '#ffe07a', '#ffa02e', '#f0561a', '#b5260c', '#5c0f0a'], SET = ['#a83c00', '#ffb52e', '#fff8dc'], TO = ['#8fa3bd', '#f4f8ff'];
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function pxl(P, w, c) { g.fillStyle = c; g.beginPath(); const h = w / 2; for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], dx = P[i + 1][0] - x0, dy = P[i + 1][1] - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / Math.max(1, w * .7))); for (let j = 0; j <= n; j++) g.rect(Math.round(x0 + dx * j / n - h), Math.round(y0 + dy * j / n - h), w, w); } g.fill(); }
const oval = (x, y, rx, ry, a, w, c) => { if (rx <= 0 || ry <= 0) return; g.strokeStyle = c; g.lineWidth = Math.max(1, w); g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 6.284); g.stroke(); };
const uq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), soft3 = k => k * k * (3 - 2 * k);
function needle(x, y, a, l, w, c) { // gai: kim nhọn hai đầu, nửa sáng nửa tối
  const dx = Math.cos(a), dy = Math.sin(a); for (const [m, s, col] of [[1.9, 1.12, OUT], [1.35, 1.05, c.d], [1, 1, c.m], [.45, .9, '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x + dx * l * s, y + dy * l * s); g.lineTo(x - dy * w * m, y + dx * w * m); g.lineTo(x - dx * l * .5 * s, y - dy * l * .5 * s); g.lineTo(x + dy * w * m, y - dx * w * m); g.fill(); }
}
const tri = (P, c) => { g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
const slab = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.max(1, Math.round(s)), Math.max(1, Math.round(s))); };

/* ---------- sét, tơ, lửa ---------- */
function zap(x0, y0, x1, y1, w = 2, seed = 0, amp = 11, c = SET) { // một tia sét gãy khúc, đổi seed thì đổi hình
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.round(L / 13)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, o = i && i < n ? (hash(seed + i * 7.31) - .5) * 2 * amp : 0; return [lerp(x0, x1, u) + nx * o, lerp(y0, y1, u) + ny * o]; });
  pxl(P, w + 3, c[0]); pxl(P, w + 1, c[1]); pxl(P, Math.max(1, w - 1), c[2]); return P;
}
function thread(x0, y0, x1, y1, sag = 10, w = 2) { // một sợi tơ nhện, chùng xuống ở giữa
  const P = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag]; }); pxl(P, w + 2, OUT); pxl(P, w, TO[1]); for (let i = 1; i < 10; i += 2) slab(P[i][0], P[i][1] + 2, 2, TO[0]);
}
function mesh(x, y, r, n = 12, rings = 4, k = 1, c = TO[1], w = 2) { // mạng nhện tròn, bung ra theo k
  const A = i => i / n * 6.283 + .13; for (let i = 0; i < n; i++) pxl([[x, y], [x + Math.cos(A(i)) * r * k, y + Math.sin(A(i)) * r * k]], w, c);
  for (let j = 1; j <= rings; j++) { const q = r * k * j / rings; for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1), m = (a + b) / 2; pxl([[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(m) * q * .9, y + Math.sin(m) * q * .9], [x + Math.cos(b) * q, y + Math.sin(b) * q]], Math.max(1, w - 1), c); } }
}
const behind = fn => { const n = fx.length; fn(); for (let i = n; i < fx.length; i++) fx[i].under = 1; }; // vẽ sau lưng hai người, không che dáng
function embers(x, y, n = 10, a = -1.57, spread = 1.4, v = 6, form = 1) { // than hồng (dạng 1) hoặc tia lửa điện (dạng 2)
  const p = Array.from({ length: n }, () => { const q = a + rnd(-spread, spread), s = rnd(v * .4, v); return [Math.cos(q) * s, Math.sin(q) * s, rnd(3, 7), rnd(14, 28)]; });
  add(28, t => { for (const [vx, vy, s, l] of p) { const u = t / l; if (u >= 1) continue; const k = 1 - (1 - u) ** 2, px = x + vx * 11 * k, py = y + vy * 11 * k - t * .5 + (form === 2 ? t * t * .05 : 0); if (form === 2) pxl([[px, py], [px - vx * 1.6 * (1 - u), py - vy * 1.6 * (1 - u)]], Math.max(1, Math.round(s * .5 * (1 - u))), u < .4 ? SET[2] : SET[1]); else slab(px, py, s * (1 - u * .7), LUA[Math.min(5, u * 6 | 0)]); } });
}
function tongue(x, y, h, w, seed, c = LUA) { // một lưỡi lửa pixel, đứng trên (x, y)
  for (let i = 0; i < h; i += 3) { const u = i / h, q = w * (1 - u) ** .8 * (u < .15 ? .75 : 1), o = Math.sin(seed + i * .23) * u * 5; for (const [m, j] of [[1, 4], [.76, 3], [.5, 2], [.26, 1]]) { if (u > .4 + j * .15) continue; const s = Math.max(1, Math.round(q * m)); g.fillStyle = c[j]; g.fillRect(Math.round(x + o - s), Math.round(y - i - 3), s * 2, 3); } }
}
function burn(x0, x1, life = 34, h = 17, late = 0) { // lửa liếm dọc sàn
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 11)), sd = rnd(0, 99); add(life, t => { for (let i = 0; i <= n; i++) { const q = t - i * late; if (q < 0) continue; const k = Math.min(1, q / 4) * (1 - uq(q, life * .4 - i * .3, life - 2)); if (k > .06) tongue(lerp(x0, x1, i / n), GY + 2, h * k * (.6 + hash(sd + i) * .7), 5, t * .5 + i * 2); } });
}
function smoke(x, y, n = 6, dir = 0) { const p = Array.from({ length: n }, () => [rnd(-1, 1) + dir, rnd(.5, 1.6), rnd(5, 11)]); add(34, t => { const u = t / 34; g.globalAlpha = .55 * (1 - u); for (const [vx, vy, r] of p) { slab(x + vx * t * 1.6, y - vy * t * 1.3, r * (1 + u), '#b9b3bd'); slab(x + vx * t * 1.6 - 2, y - vy * t * 1.3 - 2, r * .6 * (1 + u), '#ece8ee'); } g.globalAlpha = 1; }); }

/* ---------- khựng hình âm bản: chỉ hai, ba lần vẽ, dù trận đang khựng bao lâu ---------- */
function negate() { let n = 0; add(3, () => { if (n++ > 2) return; g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-900, -500, 2600, 1500); g.restore(); }); }
function focus(x, y, r0 = 120, n = 34, c = 'rgba(255,240,200,.75)', life = 6) { const sd = rnd(0, 99); add(life, t => { g.globalAlpha = 1 - t / (life + 1); uFocus(x, y, r0, n, sd + (t >> 1), c); g.globalAlpha = 1; }); }
function uFocus(x, y, r0, n, seed, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const an = i / n * 6.283 + hash(i + seed) * .1, w = .008 + hash(i * 3 + seed) * .024, r = r0 + hash(i * 7 + seed) * 110; g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.lineTo(x + Math.cos(an - w) * 1000, y + Math.sin(an - w) * 1000); g.lineTo(x + Math.cos(an + w) * 1000, y + Math.sin(an + w) * 1000); } g.fill(); }

/* ---------- vệt đá ---------- */
let HITDIR = null; // hướng và chỗ mũi giày chạm người của cú đang ra
function footAt(p, x, alt, f) { // chân đang đá (chân giơ cao hơn): hông và mũi giày trong toạ độ sân
  if (p.rot) { const c = Math.cos(p.rot * R), s = Math.sin(p.rot * R), a = dir(p.tR, LEN.t), b = dir(p.kR, LEN.k + 9), vx = a[0] + b[0], vy = a[1] + b[1], hx = x + (p.x || 0) * SPRK * f, hy = GY - alt - 48 + (p.y || 0) * SPRK; return { hip: [hx, hy], foot: [hx + (vx * c - vy * s) * f, hy + vx * s + vy * c] }; }
  const R_ = p.hk || p.kR > p.kL, t = R_ ? p.tR : p.tL, k = R_ ? p.kR : p.kL, up = Math.max(Math.cos(p.tL * R) * LEN.t + Math.cos(p.kL * R) * LEN.k, Math.cos(p.tR * R) * LEN.t + Math.cos(p.kR * R) * LEN.k) + 6, hx = x + (p.x || 0) * SPRK * f, hy = GY - alt - clamp(up, 14, 48) + Math.min(0, p.y || 0) * SPRK, a = dir(t, LEN.t), b = dir(k, LEN.k + 9);
  return { hip: [hx, hy], foot: [hx + (a[0] + b[0]) * f, hy + a[1] + b[1]] };
}
function kickArc(a, from, to, heavy, mute) { // mute: chỉ tính hướng trúng, chưa vẽ (Vô Ảnh Cước: đau trước, thấy sau)
  const f = a.face, x = a.x, alt = a.alt || 0, two = a.form === 2, N = 22, S = Array.from({ length: N + 1 }, (_, i) => footAt(mix(from, to, i / N), x, alt, f)), seed = rnd(0, 99), life = heavy ? 13 : 9;
  const pt = u => { const v = clamp(u, 0, 1) * N, i = Math.min(N - 1, v | 0), k = v - i, A = S[i], B = S[i + 1]; return r => { const px = lerp(A.foot[0], B.foot[0], k), py = lerp(A.foot[1], B.foot[1], k), hx = lerp(A.hip[0], B.hip[0], k), hy = lerp(A.hip[1], B.hip[1], k); return [hx + (px - hx) * r, hy + (py - hy) * r]; }; };
  { const A = pt(.7)(1), B = pt(1)(1); HITDIR = { a: Math.atan2(B[1] - A[1], B[0] - A[0] + 14 * f), y: B[1], x: B[0] }; }
  if (!mute) add(life, t => { const tail = Math.max(0, (t - 1) / (life - 2)), span = 1 - tail, al = 1 - t / (life + 1); if (span < .04) return;
    const band = (r0, r1, col, o) => { g.globalAlpha = o * al; g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 16; i++) { const q = pt(tail + span * i / 16)(r0); i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = 16; i >= 0; i--) g.lineTo(...pt(tail + span * i / 16)(r0 - (r0 - r1) * (i / 16) ** .7)); g.fill(); };
    if (!two) { band(1.34, .9, BAC.m, .5); band(1.26, .5, LUA[4], .75); band(1.18, .62, LUA[3], .9); band(1.12, .76, LUA[2], 1); band(1.06, .9, LUA[0], 1); // trăng khuyết lửa, mép ngoài là gió bạc
      g.globalAlpha = al; for (let i = 0; i < 7; i++) { const u = tail + span * (.12 + i * .14), q = pt(u)(1.12), h = pt(u)(.3), an = Math.atan2(q[1] - h[1], q[0] - h[0]) - .7 * f, l = 9 + hash(seed + i + t) * 13; tri([[q[0] + Math.cos(an) * l, q[1] + Math.sin(an) * l], [q[0] - Math.sin(an) * 4, q[1] + Math.cos(an) * 4], [q[0] + Math.sin(an) * 4, q[1] - Math.cos(an) * 4]], LUA[i % 2 ? 2 : 3]); } }
    else { band(1.2, .5, SET[0], .55); band(1.14, .72, SET[1], .9); band(1.06, .9, SET[2], 1); g.globalAlpha = al; // lưỡi sét, có gai ngà và tia rẽ nhánh
      for (let i = 0; i < 4; i++) { const u = tail + span * (.2 + i * .26), q = pt(u)(1.12), h = pt(u)(.4), an = Math.atan2(q[1] - h[1], q[0] - h[0]); needle(q[0], q[1], an, 9 + hash(seed + i) * 9, 1.8, NGA); if (t < 6) zap(q[0], q[1], q[0] + Math.cos(an + hash(seed + i + t) - .5) * 26, q[1] + Math.sin(an + hash(seed + i + t) - .5) * 26, 1, seed + i + t, 7); } }
    g.globalAlpha = 1; });
}
/* ---------- trúng đòn: vòng khí nén, mảnh lửa hoặc tia sét bắn theo hướng đá ---------- */
function hitGio(x, y, a, dmg, form, kind) {
  const c = GIO[form], big = !!kind || dmg >= 80, s = clamp(16 + dmg * .16, 18, 46), dx = Math.cos(a), dy = Math.sin(a), seed = rnd(0, 99), bits = Array.from({ length: big ? 18 : 9 }, () => { const q = a + rnd(-.8, .8), v = rnd(4, big ? 14 : 9); return [Math.cos(q) * v, Math.sin(q) * v, rnd(2, 6) | 0]; });
  add(15, t => {
    for (let i = 0; i < (big ? 3 : 2); i++) { const q = t - i * 2; if (q < 0 || q > 10) continue; g.globalAlpha = 1 - q / 11; oval(x + dx * (q * 4 + i * 12), y + dy * (q * 4 + i * 12), 4 + q * 1.6, s * .6 + q * (big ? 7 : 4.6), a, 5 - q * .4, i ? form === 1 ? BAC.m : c.m : '#ffffff'); }
    g.globalAlpha = 1;
    if (form === 2) { if (t < 9) for (let i = 0; i < (big ? 7 : 4); i++) { const q = a + (i / (big ? 6 : 3) - .5) * 1.9 + (hash(seed + i) - .5) * .5, l = s * (1 + hash(seed + i * 3) * 1.1) * ease(Math.min(1, (t + 2) / 5)); g.globalAlpha = 1 - t / 10; zap(x, y, x + Math.cos(q) * l, y + Math.sin(q) * l, big ? 2 : 1, seed + i * 9 + (t >> 1), 9); } }
    else if (t < 9) for (let i = 0; i < (big ? 8 : 5); i++) { const q = a + (i / (big ? 7 : 4) - .5) * 1.7, d = t * (5 + hash(seed + i) * 5), l = (s * .7 + hash(seed + i * 3) * 14) * (1 - t / 9); tri([[x + Math.cos(q) * (d + l), y + Math.sin(q) * (d + l)], [x + Math.cos(q) * d - Math.sin(q) * 4, y + Math.sin(q) * d + Math.cos(q) * 4], [x + Math.cos(q) * d + Math.sin(q) * 4, y + Math.sin(q) * d - Math.cos(q) * 4]], LUA[Math.min(4, 1 + (t >> 1))]); }
    g.globalAlpha = 1;
    if (t < 5) { const r = s * (1 - t / 6); for (const [m, col] of [[1.3, c.d], [1, c.m], [.62, '#ffffff']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * .785, l = (i % 2 ? .3 : i % 4 ? .62 : 1.35) * r * m; g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); } g.fill(); } }
    for (const [vx, vy, w] of bits) slab(x + vx * t, y + vy * t + .22 * t * t, Math.max(1, w * (1 - t / 16)), form === 1 ? LUA[Math.min(5, t / 3 | 0)] : w % 2 ? '#ffffff' : c.m);
  });
}
function mach(x, y, a, r, form = 1, n = 3) { const c = form === 1 ? BAC : GIO[2]; add(16, t => { for (let i = 0; i < n; i++) { const q = t - i * 2.5; if (q < 0) continue; const k = ease(Math.min(1, q / 12)); g.globalAlpha = 1 - q / 16; const px = x - Math.cos(a) * i * 26, py = y - Math.sin(a) * i * 26; oval(px, py, r * .26 * k, r * k, a, 7 * (1 - k) + 1, c.m); oval(px, py, r * .22 * k, r * .9 * k, a, 2, '#ffffff'); } g.globalAlpha = 1; }); } // nón âm thanh: vòng dẹt vuông góc đường bay
function lane(x0, y0, x1, y1, life = 14, w = 9, form = 1, c = form === 1 ? BAC : GIO[2]) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, sd = rnd(0, 99); // vệt lao: vót nhọn ở đuôi, rút dần về chỗ dừng
  add(life, t => { const k = ease(t / life) * .95, sx = lerp(x0, x1, k), sy = lerp(y0, y1, k), al = 1 - t / life; g.globalAlpha = al; for (const [m, col] of [[1.7, c.d], [1, c.m], [.42, '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.moveTo(sx, sy); g.lineTo(x1 + nx * w * m, y1 + ny * w * m); g.lineTo(x1 - nx * w * m, y1 - ny * w * m); g.fill(); }
    if (form === 2) { zap(sx, sy, x1, y1, 2, sd + (t >> 1), 15); zap(sx, sy - 14, x1, y1 + 10, 1, sd + 50 + (t >> 1), 18); } else for (let i = 0; i < 6; i++) { const o = (hash(sd + i) - .5) * 84, u0 = k + (1 - k) * hash(sd + i * 3) * .5; pxl([[lerp(x0, x1, u0) + nx * o, lerp(y0, y1, u0) + ny * o], [x1 + nx * o, y1 + ny * o]], i % 2 ? 1 : 2, i % 2 ? c.l : c.m); } g.globalAlpha = 1; }); }
function quake(x, r, form = 1, life = 22) { add(life, t => { const k = ease(t / life); g.globalAlpha = 1 - t / life; for (let i = 0; i < 2; i++) { const q = r * k * (1 - i * .32); oval(x, GY + 2, q, q * .16, 0, 6 - 4 * k, i ? GIO[form].m : '#ffffff'); } g.globalAlpha = 1; }); } // sóng chấn động lan trên sàn
function tiles(x, n = 8, w = 90) { const p = Array.from({ length: n }, (_, i) => [lerp(-w, w, (i + .5) / n) + rnd(-6, 6), rnd(4, 9), rnd(-.3, .3), rnd(12, 20) | 0]); add(34, t => { for (const [ox, vy, w0, s] of p) { const y = GY - 2 - vy * t + .5 * t * t; if (y > GY + 6) continue; g.save(); g.translate(x + ox * (1 + t * .02), y); g.rotate(w0 * t); g.fillStyle = OUT; g.fillRect(-s / 2 - 1, -4, s + 2, 8); g.fillStyle = '#6d6472'; g.fillRect(-s / 2, -3, s, 6); g.fillStyle = '#9d93a3'; g.fillRect(-s / 2, -3, s, 2); g.restore(); } }); } // gạch lát sàn lật tung

/* ---------- cầu gai: quả bóng của Nhiệm ---------- */
function spikeBall(x, y, r, spin, form = 1, hot = 0) {
  const c = form === 2 ? NGA : { m: HAIR[1], d: HAIR[3], l: '#fff' }; if (hot) for (let i = 0; i < 5; i++) tongue(x + (i - 2) * r * .4, y + r * .6, r * (1.7 + hash(i + (spin * 3 | 0))), r * .34, spin * 3 + i);
  for (let i = 0; i < 13; i++) { const a = spin + i / 13 * 6.283; needle(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, a, r * (i % 2 ? .62 : .84), Math.max(1.4, r * .15), c); }
  disc(x, y, r + 1, OUT); disc(x, y, r - 1, form === 2 ? '#7c2a22' : HAIR[3]); disc(x - r * .12, y - r * .12, r * .76, form === 2 ? '#c24c40' : HAIR[2]); disc(x - r * .28, y - r * .28, r * .45, hot ? LUA[1] : form === 2 ? '#e88a6c' : HAIR[0]);
}
function shock(x, y, n = 5, r = 40, life = 10, form = 2) { const sd = rnd(0, 99); add(life, t => { g.globalAlpha = 1 - t / (life + 1); for (let i = 0; i < n; i++) { const a = hash(sd + i) * 6.283, l = r * (.5 + hash(sd + i * 5) * .7); zap(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 1, sd + i * 9 + (t >> 1), 9); } g.globalAlpha = 1; }); }
function word(s, x, y, size, c = '#ffe07a', life = 40, o = OUT) { add(life, t => { const k = t < 6 ? 1.7 - .7 * ease(t / 6) : 1; g.save(); g.globalAlpha = 1 - uq(t, life - 12, life); g.translate(x, y - t * .5); g.transform(k, 0, -.16 * k, k, 0, 0); g.font = `900 ${size}px "Segoe UI",sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size / 5; g.strokeStyle = o; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); g.textAlign = 'left'; }); } // chữ kiểu truyện tranh
function dots(x, y, r, c, life = 12) { add(life, t => { const k = 1 - t / life; g.fillStyle = c; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const px = i * 9 + (j & 1) * 4.5, py = j * 8, d = Math.hypot(px, py); if (d > r) continue; const s = 5 * k * (1 - d / r * .6); if (s >= 1) g.fillRect(Math.round(x + px - s / 2), Math.round(y + py - s / 2), Math.round(s), Math.round(s)); } }); } // chấm in truyện tranh

/* ---------- tàn ảnh ---------- */
const uBody = () => [dm.x, GY - 58 - (dm.alt || 0)];
function ghostAt(a, x, alt, face, pose, al, tint = 'rgba(255,190,90,.5)') { const K = [a.x, a.alt, a.face, a.pose, a.bare]; a.x = x; a.alt = alt; a.face = face; a.pose = { ...IDLE, ...pose }; a.bare = 1; a.draw(tint || undefined, al); [a.x, a.alt, a.face, a.pose, a.bare] = K; }
function legGhost(a, pose, al, x = a.x, form = a.form) { // chỉ vẽ riêng cái chân đang đá, nóng rực: tàn ảnh mưa cước
  const s = pixelBody({ ...IDLE, ...pose }, form, null, 1, 1), sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save(); g.globalAlpha = al; g.translate(Math.round(x), GY - Math.round(a.alt || 0)); g.scale(a.face, 1); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}
function trailOf(a, n = 5, life = 16, tint) { const L = []; add(life, t => { L.forEach((q, i) => ghostAt(a, q[0], q[1], q[2], q[3], (.12 + i * .08) * (1 - t / life), tint)); }, t => { if (L.length < n) L.push([a.x, a.alt, a.face, a.pose]); }); }
function face2(k, x, y, f = 1, e = 1, form = 2) { const c = HEADS[form][e]; g.save(); g.translate(x, y); g.scale(f, 1); g.imageSmoothingEnabled = false; g.drawImage(c, -(4 + 18) * HEADK * k, -(3 + 21) * HEADK * k, c.width * k, c.height * k); g.restore(); } // tâm ở sống mũi
function slamText(txt, q, out, y = 366, size = 52, edge = '#c2410c') { const s = q < 7 ? 1 + (1 - q / 7) ** 2 * 2.4 : 1, jx = q >= 7 && q < 15 ? (q % 2 ? 3 : -3) : 0; g.save(); g.globalAlpha = Math.min(1, q / 4) * out; g.translate(400 + jx, y); g.transform(s, 0, -.2 * s, s, 0, 0); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `900 ${size}px "Segoe UI",sans-serif`; for (const [w, c] of [[16, '#05070f'], [7, edge]]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText(txt, 0, 0, 740); } g.fillStyle = '#fffbe8'; g.fillText(txt, 0, 0, 740); g.restore(); g.textAlign = 'left'; }
