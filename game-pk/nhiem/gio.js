/* Nhiệm: bộ hiệu ứng gió dùng chung hai dạng, và toàn bộ chiêu dạng 2 "Nhím Điện Siêu Thanh".
 *   kickArc   vệt đá đi đúng đường bàn chân vừa quét qua · hitGio  sóng nén khí bắn theo hướng đá · mach  nón âm thanh · lane  vệt lao người
 * Chỉ để nhìn. Khung hình, tầm, sát thương: moves.js và các hàm chiêu ở dưới. */
const GIO = { 1: { m: '#a9d8f2', d: '#3f6f9c', l: '#eef8ff' }, 2: { m: '#ff8a1c', d: '#b03c08', l: '#ffe6b0' } };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function pxl(P, w, c) { g.fillStyle = c; g.beginPath(); const h = w / 2; for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], dx = P[i + 1][0] - x0, dy = P[i + 1][1] - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / Math.max(1, w * .7))); for (let j = 0; j <= n; j++) g.rect(Math.round(x0 + dx * j / n - h), Math.round(y0 + dy * j / n - h), w, w); } g.fill(); }
const oval = (x, y, rx, ry, a, w, c) => { if (rx <= 0 || ry <= 0) return; g.strokeStyle = c; g.lineWidth = Math.max(1, w); g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 6.284); g.stroke(); };
const uq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), soft3 = k => k * k * (3 - 2 * k);
function needle(x, y, a, l, w, c) { // gai điện: kim nhọn hai đầu, nửa sáng nửa tối
  const dx = Math.cos(a), dy = Math.sin(a); for (const [m, s, col] of [[1.9, 1.12, OUT], [1.35, 1.05, c.d], [1, 1, c.m], [.45, .9, '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x + dx * l * s, y + dy * l * s); g.lineTo(x - dy * w * m, y + dx * w * m); g.lineTo(x - dx * l * .5 * s, y - dy * l * .5 * s); g.lineTo(x + dy * w * m, y - dx * w * m); g.fill(); }
}

function set2(x0, y0, x1, y1, w, seed) { // tia sét gãy khúc trên sân, cùng ba lớp màu với hào quang
  const P = gayKhuc([[x0, y0], [x1, y1]], w * 2.4, xucxac(seed * 977 + 13), w * 4.5); pxl(P, w + 4, '#b03c08'); pxl(P, w, '#ff8a1c'); pxl(P, Math.max(1, w * .45 | 0), '#fff4c8');
}

/* ---------- vệt đá ---------- */
let HITDIR = null; // hướng và chỗ mũi giày chạm người của cú đang ra
function footAt(p, x, alt, f) { // chân đang đá (chân giơ cao hơn): hông và mũi giày trong toạ độ sân
  const R_ = p.kR > p.kL, t = R_ ? p.tR : p.tL, k = R_ ? p.kR : p.kL, hx = x + (p.x || 0) * SPRK * f, hy = GY - alt - 46 + Math.min(0, p.y || 0) * SPRK, a = dir(t, LEN.t), b = dir(k, LEN.k + 9);
  return { hip: [hx, hy], foot: [hx + (a[0] + b[0]) * f, hy + a[1] + b[1]] };
}
function kickArc(a, from, to) {
  const f = a.face, x = a.x, alt = a.alt || 0, c = GIO[a.form], N = 22, S = Array.from({ length: N + 1 }, (_, i) => footAt(mix(from, to, i / N), x, alt, f)), seed = rnd(0, 99), two = a.form === 2;
  const pt = u => { const v = clamp(u, 0, 1) * N, i = Math.min(N - 1, v | 0), k = v - i, A = S[i], B = S[i + 1]; return r => { const px = lerp(A.foot[0], B.foot[0], k), py = lerp(A.foot[1], B.foot[1], k), hx = lerp(A.hip[0], B.hip[0], k), hy = lerp(A.hip[1], B.hip[1], k); return [hx + (px - hx) * r, hy + (py - hy) * r]; }; };
  { const A = pt(.7)(1), B = pt(1)(1); HITDIR = { a: Math.atan2(B[1] - A[1], B[0] - A[0] + 14 * f), y: B[1] }; }
  add(9, t => { const tail = Math.max(0, (t - 1) / 7), span = 1 - tail, al = 1 - t / 10; if (span < .04) return;
    const band = (r0, r1, col, o) => { g.globalAlpha = o * al; g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 16; i++) { const q = pt(tail + span * i / 16)(r0); i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = 16; i >= 0; i--) g.lineTo(...pt(tail + span * i / 16)(r0 - (r0 - r1) * (i / 16) ** .7)); g.fill(); };
    band(1.1, .42, c.d, .4); band(1.1, .66, c.m, .8); band(1.1, .88, '#ffffff', 1); if (two) { g.globalAlpha = al; for (let i = 0; i < 4; i++) { const q = pt(tail + span * (.3 + i * .22))(1.12), h = pt(tail + span * (.3 + i * .22))(.4); needle(q[0], q[1], Math.atan2(q[1] - h[1], q[0] - h[0]), 11 + hash(seed + i) * 9, 2, c); } } g.globalAlpha = 1; });
}
/* ---------- trúng đòn: không khí bị nén thành vòng, gai bắn theo hướng đá ---------- */
function hitGio(x, y, a, dmg, form, kind) {
  const c = GIO[form], big = !!kind || dmg >= 80, s = clamp(16 + dmg * .16, 18, 44), dx = Math.cos(a), dy = Math.sin(a), seed = rnd(0, 99), bits = Array.from({ length: big ? 16 : 8 }, () => { const q = a + rnd(-.8, .8), v = rnd(4, big ? 14 : 9); return [Math.cos(q) * v, Math.sin(q) * v, rnd(2, 5) | 0]; });
  add(14, t => {
    for (let i = 0; i < (big ? 3 : 2); i++) { const q = t - i * 2; if (q < 0 || q > 10) continue; g.globalAlpha = 1 - q / 11; oval(x + dx * (q * 4 + i * 12), y + dy * (q * 4 + i * 12), 4 + q * 1.6, s * .6 + q * (big ? 7 : 4.6), a, 5 - q * .4, i ? c.m : '#ffffff'); }
    g.globalAlpha = 1; if (t < 8) for (let i = 0; i < (big ? 7 : 4); i++) { const q = a + (i / (big ? 6 : 3) - .5) * 1.5, d = t * (6 + hash(seed + i) * 5); needle(x + Math.cos(q) * d, y + Math.sin(q) * d, q, (s * .8 + hash(seed + i * 3) * 14) * (1 - t / 9), form === 2 ? 2.6 : 1.8, c); }
    if (t < 5) { const r = s * (1 - t / 6); for (const [m, col] of [[1.3, c.d], [1, c.m], [.62, '#ffffff']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * .785, l = (i % 2 ? .3 : i % 4 ? .62 : 1.35) * r * m; g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); } g.fill(); } }
    for (const [vx, vy, w] of bits) { const z = Math.max(1, Math.round(w * (1 - t / 15))); g.fillStyle = w % 2 ? '#ffffff' : c.m; g.fillRect(Math.round(x + vx * t), Math.round(y + vy * t + .22 * t * t), z, z); }
  });
}
function mach(x, y, a, r, form = 2, n = 3) { const c = GIO[form]; add(16, t => { for (let i = 0; i < n; i++) { const q = t - i * 2.5; if (q < 0) continue; const k = ease(Math.min(1, q / 12)); g.globalAlpha = 1 - q / 16; const px = x - Math.cos(a) * i * 26, py = y - Math.sin(a) * i * 26; oval(px, py, r * .26 * k, r * k, a, 7 * (1 - k) + 1, c.m); oval(px, py, r * .22 * k, r * .9 * k, a, 2, '#ffffff'); } g.globalAlpha = 1; }); } // nón âm thanh: vòng dẹt vuông góc đường bay
function lane(x0, y0, x1, y1, life = 14, w = 9, form = 2) { const c = GIO[form], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, sd = rnd(0, 99); // vệt lao: vót nhọn ở đuôi, rút dần về chỗ dừng
  add(life, t => { const k = ease(t / life) * .95, sx = lerp(x0, x1, k), sy = lerp(y0, y1, k), al = 1 - t / life; g.globalAlpha = al; for (const [m, col] of [[1.7, c.d], [1, c.m], [.42, '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.moveTo(sx, sy); g.lineTo(x1 + nx * w * m, y1 + ny * w * m); g.lineTo(x1 - nx * w * m, y1 - ny * w * m); g.fill(); }
    for (let i = 0; i < 5; i++) { const o = (hash(sd + i) - .5) * 74, u0 = k + (1 - k) * hash(sd + i * 3) * .5; pxl([[lerp(x0, x1, u0) + nx * o, lerp(y0, y1, u0) + ny * o], [x1 + nx * o, y1 + ny * o]], i % 2 ? 1 : 2, i % 2 ? c.l : c.m); } g.globalAlpha = 1; }); }
function silver(x, y, r, spin, c = GIO[2]) { // cầu điện gai phát sáng (dạng 2)
  for (let i = 0; i < 16; i++) { const a = spin + i * .3927; needle(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, a, r * (i % 2 ? .75 : 1), r * .16, c); } disc(x, y, r + 1, OUT); disc(x, y, r - 1, '#b0501a'); disc(x - r * .12, y - r * .12, r * .78, '#ff9a30'); disc(x - r * .28, y - r * .28, r * .45, '#fff2cc'); for (let i = 0; i < 3; i++) { g.strokeStyle = c.m; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * (.35 + i * .22), spin * 1.3 + i * 2, spin * 1.3 + i * 2 + 1.5); g.stroke(); }
}

/* ---------- chiêu dạng 2 ---------- */
const uBody = () => [dm.x, GY - 58 - (dm.alt || 0)];
function ghostAt(a, x, alt, face, pose, al, tint = 'rgb(255,170,80)') { const K = [a.x, a.alt, a.face, a.pose]; a.x = x; a.alt = alt; a.face = face; a.pose = pose; a.draw(tint, al); [a.x, a.alt, a.face, a.pose] = K; }
const FLYKICK = { ...KICK, air: 1, torso: -34, tR: 104, kR: 100, tL: 40, kL: -62, eye: 1 }, AXEKICK = { ...KICK, air: 1, torso: 22, tR: 62, kR: 58, tL: 10, kL: -70, eye: 1 }, SPRINT = { air: 1, torso: 34, head: -14, tL: -50, kL: -78, tR: 66, kR: 10, aB: -58, fB: -40, aF: -78, fF: -60, eye: 1 };
function fire2(a, e) {
  const f = a.face, tg = dm;
  if (e.zigzag) { // Âm Bạo Bộ: ba lần lao xuyên qua người, mỗi lần nhanh hơn
    let side = -f, n = 0, wait = 0, x0 = a.x; const go = () => { x0 = a.x; const x1 = clamp(tg.x - side * 104, 60, W - 60); a.face = x1 > x0 ? 1 : -1; side = -side; mach(x0, GY - 56, 0, 54); dust(x0, GY, 6, -a.face, 7); return x1; }; let x1 = go(), t0 = 0;
    add(30, () => { }, t => { if (!kept(a, 'u') || n >= 3) return; if (wait) { if (!--wait) { x1 = go(); t0 = t; } return; }
      const k = Math.min(1, (t - t0) / 4), px = a.x; a.x = lerp(x0, x1, ease(k)); if (!(n & 8) && (px - tg.x) * (a.x - tg.x) <= 0 && !a.cutOnce) { a.cutOnce = 1; HITDIR = { a: a.face > 0 ? 0 : 3.14, y: GY - 58 - (tg.alt || 0) }; hurt(a, n < 2 ? [24, 9999, 0, 0, 1] : [44, 9999, 4, 'launch', 1]); HITDIR = null; }
      if (k >= 1) { a.cutOnce = 0; lane(x0, GY - 54, a.x, GY - 54, 15, 11); n++; wait = 3; if (n >= 3) { a.face = tg.x >= a.x ? 1 : -1; dust(a.x, GY, 10, -a.face, 8); } } }); a.busy = last();
  }
  if (e.rise) { mach(a.x + 20 * f, GY - 30, -1.57, 60); dust(a.x, GY, 10, 0, 8); for (let i = 0; i < 5; i++) { const x = a.x + (12 + i * 15) * f, h = 46 + (i === 2 ? 40 : 14 * (i % 2)), d = i; add(18, t => { const q = t - d; if (q < 0) return; const k = q < 4 ? ease(q / 4) : 1 - uq(q, 8, 14); if (k > .05) needle(x, GY - h * .3 * k, -1.57 + (i - 2) * .12 * f, h * k, 6, GIO[2]); }); } } // gai mọc từ đất hất lên
  if (e.above) { const x0 = a.x, y0 = GY - 80; a.x = clamp(tg.x - 30 * f, 60, W - 60); a.face = f; lane(x0, y0, a.x, GY - 150, 12, 7); mach(a.x, GY - 150, -1.2, 40); } // hiện ra trên đầu
  if (e.stomp) { const x = clamp(a.x + 34 * f, 40, W - 40); shake = 18; flash = 3; crack(x, true); dust(x, GY, 18, 0, 11); debris(x, GY - 6, 12); mach(x, GY - 6, 1.57, 150, 2, 2); lane(a.x - 14 * f, GY - 190, x, GY - 14, 12, 15); }
  if (e.spines) { // Vạn Gai: gai ở chân bung ra thành quạt, vòng lại cắm vào người rồi nổ
    const N = 11, x0 = a.x - 12 * f, y0 = GY - 34, S = Array.from({ length: N }, (_, i) => ({ a: (f > 0 ? 3.14 : 0) + (i / (N - 1) - .5) * 2.7 * f + (f > 0 ? .5 : -.5) * f, d: i * .55, x: x0, y: y0, on: 0, ox: rnd(-15, 15), oy: rnd(-34, 32), r: rnd(-.7, .7) })); let n = 0, boom = 0; mach(x0, y0, f > 0 ? 3.6 : -.5, 46);
    add(58, t => { for (const s of S) { if (t < s.d || boom) continue; const [x, y] = s.on ? [tg.x + s.ox, GY - 58 - (tg.alt || 0) + s.oy] : [s.x, s.y]; if (!s.on && s.px !== undefined) pxl([[s.px, s.py], [x, y]], 2, 'rgba(255,138,28,.7)'); needle(x, y, s.h ?? s.a, s.on ? 13 : 19, 3, t > 36 && t % 4 < 2 ? { d: '#ff8a1c', m: '#ffffff' } : GIO[2]); } },
      t => { if (a.hp <= 0 || boom) return; for (const s of S) { if (t < s.d || s.on) continue; const q = t - s.d; s.px = s.x; s.py = s.y; const p0 = [x0, y0], p1 = [x0 + Math.cos(s.a) * 150, y0 + Math.sin(s.a) * 60], p2 = [tg.x + s.ox, GY - 58 - (tg.alt || 0) + s.oy], k = Math.min(1, q / 17) ** 1.25, r = 1 - k; s.x = r * r * p0[0] + 2 * r * k * p1[0] + k * k * p2[0]; s.y = Math.min(GY - 4, r * r * p0[1] + 2 * r * k * p1[1] + k * k * p2[1]); s.h = q < 2 ? s.a : Math.atan2(s.y - s.py, s.x - s.px); if (k >= 1) { s.on = 1; if (++n % 2 === 1 && inBox(tg, tg.x, 999, 300)) { HITDIR = { a: s.h, y: s.y }; hurt(a, [9, 9999, 0, 'soft', 1]); HITDIR = null; } } }
        if (t === 42) { boom = 1; const [x, y] = uBody(); for (const s of S) hitGio(x + s.ox, y + s.oy, s.h + 3.14, 20, 2); mach(x, y, 0, 80); mach(x, y, 1.57, 80); shake = 14; HITDIR = { a: f > 0 ? -.6 : 3.74, y }; hurt(a, [52, 9999, 6, 'down', 1]); HITDIR = null; } });
  }
  if (e.clones) { // Thất Ảnh: sáu phân thân vây tròn, cùng lấy đà một nhịp rồi đá từ mọi phía, bản thể giáng từ trên trời
    const cx = clamp(tg.x, 170, W - 170), C = Array.from({ length: 6 }, (_, i) => { const s = i % 2 ? 1 : -1; return { x: cx + s * (150 - (i >> 1) * 22), alt: (i >> 1) * 66, f: -s, at: 3 + i * 2, go: 24 + i * 4 }; }), CR = { ...IDLE, ...CHAMBER, torso: 10, air: 1, eye: 1 }; let done = 0;
    add(62, t => { if (!kept(a, 'i')) return; for (const c of C) { if (t < c.at) continue; const k = uq(t, c.go - 4, c.go), q = t - c.go; if (q > 9) continue; const x = lerp(c.x, cx - c.f * 40, k ** 2) + (q > 0 ? c.f * q * 26 : 0), y = lerp(c.alt, 6 + c.alt * .35, k ** 2); g.globalAlpha = 1; ghostAt(a, x, y, c.f, k > .3 ? { ...IDLE, ...FLYKICK } : CR, q > 0 ? .85 * (1 - q / 10) : Math.min(.85, (t - c.at) / 5), 'rgba(255,150,50,.42)'); if (t - c.at < 4) oval(c.x, GY - 50 - c.alt, 8 + (t - c.at) * 9, 14 + (t - c.at) * 12, 0, 3, '#ffe6b0'); }
      if (t > 44 && t < 51) { const k = uq(t, 44, 50) ** 2; ghostAt(a, lerp(cx - 120 * f, cx - 20 * f, k), lerp(330, 34, k), f, { ...IDLE, ...AXEKICK }, 1, undefined); } },
      t => { if (!kept(a, 'i')) return; for (const c of C) { if (t === c.go) { lane(c.x, GY - 50 - c.alt, cx + c.f * 130, GY - 54, 12, 9); HITDIR = { a: c.f > 0 ? .1 * (c.alt / 60) : 3.14 - .1 * (c.alt / 60), y: GY - 58 }; hurt(a, [15, 9999, 0, 0, 1]); shake = 9; HITDIR = null; tg.x = clamp(cx + c.f * 9, 70, W - 70); } }
        if (t === 50 && !done) { done = 1; a.x = clamp(cx - 46 * f, 60, W - 60); a.face = f; flash = 7; shake = 26; lane(cx - 150 * f, GY - 360, cx, GY - 10, 16, 22); crack(cx, true); debris(cx, GY - 6, 18); dust(cx, GY, 20, 0, 13); mach(cx, GY - 8, 1.57, 210, 2, 3); HITDIR = { a: 1.2, y: GY - 40 }; hurt(a, [92, 9999, 10, 'down', 1]); HITDIR = null; } });
    a.busy = last();
  }
  if (e.warp) { const x0 = a.x; add(11, () => { }, t => { if (t === 9 && kept(a, 'dash')) lane(x0, GY - 54, a.x, GY - 54, 12, 9); }); mach(x0, GY - 54, 0, 50); dust(x0, GY, 7, -f, 7); }
}

/* ---------- tuyệt kỹ dạng 2: Tuyệt Đối Vận Tốc ----------
   0 cận mặt · 44 nén khí · 72 biến mất, thời gian đứng lại · 76-148 hai mươi bốn đường xé ngang người · 150 đi bộ ra sau lưng, đẩy kính
   188 thời gian chạy lại: mọi cú đá nổ dồn · 218 vọt lên trời · 236 sao băng gai giáng xuống · 296 hết */
const MC = { charge: 44, title: 50, gone: 72, cuts: 76, calm: 150, snap: 188, sky: 218, fall: 226, slam: 236, end: 298 }, MHITS = 14, MHIT = 11, MFINAL = 300 - MHIT * MHITS;
function startMach(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; dm.face = -f; a.x = clamp(400 - 190 * f, 110, W - 110); dm.x = clamp(400 + 110 * f, 130, W - 130); a.alt = dm.alt = a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { kind: 'mach', t: 0, rt: 0, f, dx: dm.x, stop: 0, neg: 0, rot: 0, vr: 0, cam: { x: 400, y: 225, z: 1 }, L: [], seen: 1, sd: rnd(0, 99) }; $('name').textContent = 'Tuyệt Đối Vận Tốc';
}
function machPose(t) {
  if (t < MC.gone) return { ...IDLE, torso: 26, head: -14, ...LOW, tL: -46, kL: -60, tR: 62, kR: -8, aB: -50, fB: -20, aF: -66, fF: -40, eye: 1 };
  if (t < MC.snap) return { ...IDLE, ...STANCE, torso: -6, aB: t > MC.calm + 12 ? 132 : 40, fB: t > MC.calm + 12 ? 182 : 120, eye: 1 };
  if (t < MC.sky) return { ...IDLE, ...STANCE, torso: -8, head: -6, eye: 1 };
  return { ...IDLE, torso: 14, ...LOW, aB: -20, fB: 60, aF: -40, fF: 20, eye: 1 };
}
function machStep() {
  const u = ult, f = u.f, a = me, C = u.cam; u.rt++; if (shake) shake--; if (u.neg) u.neg--; if (u.stop) { u.stop--; return; }
  const t = ++u.t, quake = n => { shake = Math.max(shake, n); }, [vx, vy] = uBody(); a.life++; T++;
  const reel = () => { if (dm.hp > 0 && dm.an !== 'launch') { const x = dm.x, al = dm.alt; dm.play('launch'); dm.alt = 60; for (let i = 0; i < 9; i++) { dm.vy = 0; dm.step(); dm.alt = 60; } dm.alt = al; dm.x = x; dm.vy = 0; } };
  a.pose = t === MC.calm || t === MC.slam ? machPose(t) : mix(a.pose, machPose(t), .2);
  if (t === 24) say('Đừng chớp mắt.', 44); if (t === MC.charge) { flash = 7; quake(12); C.x = a.x; C.y = 270; C.z = 1.5; } if (t > MC.charge && t < MC.gone && t % 6 === 0) quake(5 + (t - MC.charge) / 4 | 0);
  if (t === MC.gone) { u.seen = 0; flash = 6; quake(24); u.stop = 5; for (let i = 0; i < 3; i++) mach(a.x + i * 34 * f, GY - 50, 0, 90 + i * 30); dust(a.x, GY, 22, -f, 13); crack(a.x, true); debris(a.x, GY - 4, 14); }
  if (t >= MC.cuts && t < MC.calm - 2 && (t - MC.cuts) % 3 === 0) { const i = u.L.length, an = i * 2.4 + rnd(-.3, .3), l = 620; u.L.push({ a: an, x: u.dx + rnd(-16, 16), y: GY - 60 + rnd(-30, 26), t, l, pop: 0, k: i % SOUND_KICKS.length }); quake(4 + i / 5 | 0); }
  if (t === MC.calm) { u.seen = 1; a.x = clamp(u.dx + 118 * f, 60, W - 60); a.face = f; a.alt = 0; }
  if (t > MC.calm && t < MC.snap) a.x = clamp(a.x + .35 * f, 50, W - 50); if (t === MC.calm + 14) say('Xong rồi.', 36);
  if (t === MC.snap) { flash = 5; u.stop = 6; quake(16); }
  if (t > MC.snap && t <= MC.snap + MHITS * 2 && (t - MC.snap) % 2 === 1) { const n = (t - MC.snap) >> 1; for (let j = 0; j < 2; j++) { const q = u.L[(n * 2 + j) % u.L.length]; if (!q.pop) q.pop = t; } const q = u.L[(n * 2) % u.L.length]; HITDIR = { a: q.a, y: vy }; hurt(a, [MHIT, 9999, 0, n % 3 ? 'soft' : 0, 1], 'ult'); hitGio(vx, vy, q.a, 60, 2, n % 3 === 0); HITDIR = null; reel(); quake(12); u.vr = (n % 2 ? 1 : -1) * 9; dm.x = clamp(u.dx + Math.cos(q.a) * 16, 80, W - 80); dm.alt = Math.min(130, (dm.alt || 0) + 11); u.stop = 1; }
  if (t > MC.snap && t < MC.slam) { u.vr = (u.vr - u.rot * .06) * .88; u.rot = clamp(u.rot + u.vr, -80, 80); dm.vy = 0; if (t > MC.sky) dm.alt = lerp(dm.alt, 118, .1); }
  if (t === MC.sky) { u.seen = 0; lane(a.x, GY - 40, a.x - 60 * f, -40, 16, 13); mach(a.x, GY - 40, -1.57, 90); dust(a.x, GY, 16, 0, 11); crack(a.x, false); }
  if (t === MC.slam) { u.seen = 1; dm.alt = 0; u.rot = 0; const x = u.bx = dm.x; dm.an = 'idle'; a.x = clamp(x - 84 * f, 60, W - 60); a.face = f; HITDIR = { a: 1.1, y: GY - 40 }; hurt(a, [MFINAL, 9999, 16, 'launch', 1], 'ult'); HITDIR = null; a.x = clamp(x - 84 * f, 60, W - 60); a.face = f; a.alt = 0; u.stop = 17; u.neg = 6; shake = 50; C.z = 1.5; C.x = clamp(x, 270, W - 270); C.y = 300; crack(x, true); crack(x, true); debris(x, GY - 6, 36, '#5b6a8e'); debris(x, GY - 6, 20, '#ffab3a'); for (const d of [-1, 1]) dust(x, GY, 22, d, 17); mach(x, GY - 6, 1.57, 330, 2, 4); mach(x, GY - 60, 1.57, 210, 2, 3);
    for (let i = 0; i < 18; i++) { const d = i % 2 ? 1 : -1, k = i >> 1, px = x + d * (26 + k * 34), h = 128 - k * 11; add(44, q => { const z = q - k * 1.5; if (z < 0) return; const s = z < 4 ? ease(z / 4) : 1 - uq(z, 18, 32); if (s > .04) needle(px, GY - h * .28 * s, -1.57 + d * .38, h * s, 8 - k * .4, GIO[2]); }); } } // gai điện mọc toả ra hai bên hố
  if (t === MC.slam + 1) flash = 8; if (t > MC.slam && t < MC.slam + 28 && t % 5 === 0) quake(24 - (t - MC.slam) * .7 | 0);
  if (dm.hurtT) dm.hurtT--; if (t < MC.gone && t % 2 || t >= MC.slam) { if (t < MC.slam) dm.vy = 0; dm.step(); }
  const [x, y, z, s] = t < MC.gone - 2 ? [lerp(a.x, 400, .2), 275, 1.5 + .4 * soft3(uq(t, MC.charge, MC.gone)), .12] : t < MC.calm ? [u.dx, 285, 1.05 + .5 * uq(t, MC.gone, MC.calm), .1] : t < MC.snap ? [u.dx + 50 * f, 296, 1.8, .07] : t < MC.sky ? [vx, lerp(vy, 260, .4), 1.45, .25] : t < MC.slam ? [vx, 170, 1.06, .16] : t < MC.slam + 14 ? [u.bx, 300, 1.25, .3] : [400, 225, 1, .08];
  C.x = lerp(C.x, x, s); C.y = lerp(C.y, y, s); C.z = lerp(C.z, z, s);
  if (!(t > MC.gone + 6 && t < MC.snap)) { for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life); } // thời gian đứng: bụi, đá lơ lửng
  if (flash) flash--; if (sayT && !--sayT) say(''); if (cam.t > 0) cam.t--;
  if (t >= MC.end) { ult = null; fx = []; shake = 0; a.alt = 0; dm.alt = 0; a.pose = { ...a.pose, x: 0 }; a.play('idle'); $('name').textContent = ''; }
}
function uFocus(x, y, r0, n, seed, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const an = i / n * 6.283 + hash(i + seed) * .1, w = .008 + hash(i * 3 + seed) * .024, r = r0 + hash(i * 7 + seed) * 110; g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.lineTo(x + Math.cos(an - w) * 1000, y + Math.sin(an - w) * 1000); g.lineTo(x + Math.cos(an + w) * 1000, y + Math.sin(an + w) * 1000); } g.fill(); }
function slamText(txt, q, out, y = 366, size = 52) { const s = q < 7 ? 1 + (1 - q / 7) ** 2 * 2.4 : 1, jx = q >= 7 && q < 15 ? (q % 2 ? 3 : -3) : 0; g.save(); g.globalAlpha = Math.min(1, q / 4) * out; g.translate(400 + jx, y); g.transform(s, 0, -.2 * s, s, 0, 0); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `900 ${size}px "Segoe UI",sans-serif`; for (const [w, c] of [[16, '#05070f'], [7, '#d9520a']]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText(txt, 0, 0, 740); } g.fillStyle = '#fff6e2'; g.fillText(txt, 0, 0, 740); g.restore(); g.textAlign = 'left'; }
function face2(k, x, y, f = 1, e = 1, form = 2) { const c = HEADS[form][e]; g.save(); g.translate(x, y); g.scale(f, 1); g.imageSmoothingEnabled = false; const ox = 4 + 18, oy = 3 + 21; g.drawImage(c, -ox * HEADK * k, -oy * HEADK * k, c.width * k, c.height * k); g.restore(); } // tâm ở sống mũi
function machDraw() {
  const u = ult, t = u.t, f = u.f, a = me, C = u.cam; g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const full = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  if (t < MC.charge) { full('#050912'); const k = 1 + t * .004; g.save(); g.translate(400 + (t > 22 ? rnd(-2, 2) : 0), 225); g.scale(k, k); g.translate(-400, -225); uFocus(400, 225, 170, 46, t >> 1, 'rgba(190,80,20,.35)'); uFocus(400, 225, 260, 26, (t >> 1) + 50, 'rgba(255,230,176,.35)'); face2(5, 420, 256, f); if (t > 20) { const q = t - 20, r = Math.sin(Math.min(1, q / 20) * Math.PI) * 110; g.fillStyle = '#ffffff'; for (const dx of [-26, 60]) { g.beginPath(); for (let i = 0; i < 8; i++) { const n = i * .785, m = i % 2 ? r * .1 : i % 4 ? r * .45 : r; g.lineTo(420 + dx * f + Math.cos(n) * m, 247 + Math.sin(n) * m); } g.fill(); } } g.restore(); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); g.restore(); return; }
  const z = Math.max(1, C.z), hw = 400 / z, hh = 225 / z, cx = clamp(C.x, hw, W - hw), cy = clamp(C.y, hh, H - hh), spot = ([x, y]) => [400 + (x - cx) * z, 225 + (y - cy) * z], frozen = t > MC.gone + 2 && t < MC.snap || t === MC.snap && u.stop > 3;
  full('#04060c'); g.save(); g.translate(400 + Math.round(Math.sin(u.rt * 2.7) * shake * .3), 225 + Math.round(Math.cos(u.rt * 3.9) * shake * .4)); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(4,8,20,${t < MC.gone ? .4 : .3})`; g.fillRect(-20, -20, W + 40, H + 40);
  for (const q of fx) if (q.under) q.draw(q.t);
  { const [vx, vy] = uBody(); g.save(); if (u.rot) { g.translate(vx, vy); g.rotate(u.rot * R); g.translate(-vx, -vy); } (dm.drawHere || dm.draw).call(dm); g.restore(); g = main; g.imageSmoothingEnabled = false; }
  if (frozen) { for (const q of fx) if (!q.under) q.draw(q.t); g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#7a7f88'; g.fillRect(-20, -20, W + 40, H + 40); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(20,50,90,.34)'; g.fillRect(-20, -20, W + 40, H + 40); g.restore(); for (let i = 0; i < 46; i++) { g.fillStyle = i % 3 ? 'rgba(200,225,245,.5)' : '#ffffff'; g.fillRect((i * 137) % W, 60 + (i * 89) % 340, 2, 2); } } // thế giới mất màu, bụi treo lơ lửng
  // đường xé: mỗi đường là một lần Nhiệm lao xuyên qua, còn treo lại cho tới khi thời gian chạy
  for (const q of u.L) { const n = t - q.t, dx = Math.cos(q.a), dy = Math.sin(q.a), age = q.pop ? t - q.pop : -1; if (age > 5) continue; const k = Math.min(1, (n + 1) / 2), w = q.pop ? 9 * (1 - age / 6) : n < 3 ? 8 : 1.3; for (const [m, c] of [[w + 3, '#b03c08'], [w, '#ff8a1c'], [w * .45, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(q.x - dx * q.l, q.y - dy * q.l); g.lineTo(q.x - dy * m, q.y + dx * m); g.lineTo(q.x - dx * q.l + dx * q.l * 2 * k, q.y - dy * q.l + dy * q.l * 2 * k); g.lineTo(q.x + dy * m, q.y - dx * m); g.fill(); } if (n < 5 && t < MC.calm) ghostAt(a, q.x + dx * (60 + n * 34), Math.max(0, GY - 50 - q.y - dy * (60 + n * 20)), dx > 0 ? 1 : -1, { ...IDLE, ...SOUND_KICKS[q.k], eye: 1 }, .9 - n * .17, 'rgba(255,150,50,.35)'); }
  if (frozen && u.L.length) { const o = g.globalAlpha; g.globalAlpha = .8; (dm.drawHere || dm.draw).call(dm, 'rgba(70,95,130,.5)'); g = main; g.globalAlpha = o; g.imageSmoothingEnabled = false; } // người trúng đòn vẫn thấy rõ giữa chùm vệt
  if (t < MC.gone) { const [px, py] = [a.x, GY - 46], k = uq(t, MC.charge, MC.gone); for (let i = 0; i < 34; i++) { const an = i * 2.399 + t * .12, r = 180 - (t * (5 + k * 9) + i * 29) % 170; needle(px + Math.cos(an) * r, py + Math.sin(an) * r * .6, an + 2.2, 7 + k * 8, 1.4, GIO[2]); } for (let i = 0; i < 3; i++) oval(px, GY - 2, 40 + i * 26 + Math.sin(t / 3 + i) * 5, 8 + i * 5, 0, 2, i % 2 ? '#ffe6b0' : '#ff8a1c'); }
  if (u.seen) a.draw();
  if (t >= MC.fall && t < MC.slam) { const k = uq(t, MC.fall, MC.slam) ** 1.7, [vx, vy] = uBody(), sx = vx - 330 * f, x = lerp(sx, vx, k), y = lerp(-190, vy, k), an = Math.atan2(vy + 190, vx - sx); for (const [m, c] of [[46, 'rgba(176,60,8,.6)'], [32, '#ff8a1c'], [15, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - Math.cos(an) * 330, y - Math.sin(an) * 330); g.lineTo(x - Math.sin(an) * m, y + Math.cos(an) * m); g.lineTo(x + Math.sin(an) * m, y - Math.cos(an) * m); g.fill(); } silver(x, y, 34, u.rt * .9); for (let i = 0; i < 3; i++) oval(x - Math.cos(an) * (40 + i * 44), y - Math.sin(an) * (40 + i * 44), 11, 58 - i * 9, an, 4 - i, i ? '#ff8a1c' : '#ffffff'); } // sao băng gai
  if (!frozen) for (const q of fx) if (!q.under) q.draw(q.t);
  if (t >= MC.slam) { const q = t - MC.slam, x = u.bx, r = 200 * ease(uq(q, -1, 12)), al = 1 - uq(q, 8, 26); if (al > 0) { g.globalAlpha = al; for (const [m, c] of [[1.15, 'rgba(176,60,8,.5)'], [1, '#ff8a1c'], [.8, '#ffe6b0'], [.6, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, GY + 6, r * m, r * m * .7, 0, Math.PI, 0); g.fill(); } g.globalAlpha = 1; } }
  g.restore(); const on = spot(uBody());
  if (u.stop && !u.neg && t >= MC.snap && t < MC.sky) uFocus(...on, 150, 34, u.rt, 'rgba(255,230,176,.8)'); if (t >= MC.fall && t < MC.slam) uFocus(...on, 170, 44, u.rt, 'rgba(255,170,80,.6)');
  if (u.neg) { g.globalCompositeOperation = 'saturation'; full('#808080'); g.globalCompositeOperation = 'difference'; full('#ffffff'); g.globalCompositeOperation = 'source-over'; uFocus(...on, 170, 40, u.rt >> 1, '#000000'); }
  const bar = 42 * uq(MC.end - t, 0, 22); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar); g.fillRect(-60, H - bar, W + 120, 60 + bar);
  if (t > MC.title && t < MC.gone + 4) slamText('TUYỆT ĐỐI VẬN TỐC', t - MC.title, 1 - uq(t, MC.gone, MC.gone + 4), 150);
  if (flash && !u.stop) full(`rgba(255,246,228,${Math.min(.8, flash / 9)})`); g.restore();
}

/* ---------- cảnh biến hình ----------
   0 cận mặt dạng 1, gió nổi · 60 gió xoáy, sét cam loé · 104 sét nổ: thành dạng 2 · 150 bước ra, thẻ tên · 222 sóng đẩy địch · 240 hết */
const CUT_END = 240, C_WIND = 60, C_FORM = 104, C_OUT = 150, C_WAVE = 222;
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; if (t === 2) say('Chậm quá.', 50); if (t > C_WIND && t < C_FORM && t % 6 === 0) shake = 6 + (t - C_WIND) / 5 | 0;
  if (t === C_FORM) { me.form = 2; me.ap = 0; me.pose = { ...IDLE }; me.play('idle'); flash = 14; shake = 26; }
  if (t === C_WAVE) { hurt(me, [40, 420, 18, 'launch', 1]); flash = 8; shake = 20; const x = me.x; mach(x, GY - 50, 1.57, 260, 2, 4); mach(x, GY - 50, 0, 150); dust(x, GY, 22, 0, 13); crack(x, true); }
  if (t > C_WAVE) dm.step(); if (t >= CUT_END) { cut = null; say('Thử đuổi theo xem.', 70); }
}
function cutBack() { }
function cutDraw() {
  const t = cut.t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const jx = () => shake ? rnd(-shake, shake) * .3 : 0;
  if (t < C_OUT) { const o = uq(t, 0, 8); g.fillStyle = `rgba(5,8,18,${o})`; g.fillRect(0, 0, W, H); g.save(); g.translate(jx(), jx()); const two = t >= C_FORM, wind = uq(t, 20, C_FORM), f = me.face;
    uFocus(410, 225, two ? 210 : 330 - wind * 130, 30 + wind * 22 | 0, t >> 1, two ? 'rgba(255,138,28,.5)' : `rgba(120,170,210,${.1 + wind * .35})`);
    if (!two) for (let i = 0; i < 26; i++) { const y = (i * 53 + 17) % H, l = 60 + hash(i) * 180 * (.4 + wind), x = W + 200 - ((t * (14 + wind * 34) + i * 131) % (W + 500)); pxl([[x, y], [x + l, y]], i % 3 ? 2 : 3, i % 3 ? 'rgba(169,216,242,.55)' : '#eef8ff'); } // gió tạt ngang mặt, mạnh dần
    if (two) { const q = t - C_FORM; for (let i = 0; i < 16; i++) { const an = i * .3927 + ((t >> 2) * 1.7) % .39, d0 = 128 + 40 * hash(i + (t >> 2)), d1 = d0 + 60 + ease(Math.min(1, q / 12)) * 260; set2(410 + Math.cos(an) * d0, 215 + Math.sin(an) * d0 * .8, 410 + Math.cos(an) * d1, 215 + Math.sin(an) * d1 * .8, 5, i * 31 + (t >> 2)); } for (let i = 0; i < 3; i++) { const r = q * 24 - i * 70; if (r > 0 && r < 620) oval(410, 215, r, r * .72, 0, 8 - i * 2, i ? '#ff8a1c' : '#ffffff'); } }
    face2(4.4 + (two ? .5 * (1 - ease(uq(t, C_FORM, C_FORM + 12))) : t * .003), 410 + (t > C_WIND && !two ? rnd(-3, 3) * wind : 0), 264, f, 1, two ? 2 : 1); g.restore();
    if (two && t < C_FORM + 12) { g.fillStyle = `rgba(255,248,232,${1 - (t - C_FORM) / 12})`; g.fillRect(0, 0, W, H); } g.fillStyle = '#000'; g.fillRect(0, 0, W, 50 * o); g.fillRect(0, H - 50 * o, W, 50 * o); }
  else { const q = t - C_OUT, out = uq(CUT_END - t, 0, 14), x = me.x < 400 ? 590 : 210; g.fillStyle = `rgba(5,8,18,${.35 * out})`; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, 44 * out); g.fillRect(0, H - 44 * out, W, 44 * out); g.globalAlpha = out; const s = ease(uq(q, 0, 9)); g.save(); g.translate(x + (1 - s) * 420, 196); g.transform(1, 0, -.2, 1, 0, 0); g.fillStyle = '#b03c08'; g.fillRect(-176, -40, 352, 84); g.fillStyle = '#ffab3a'; g.fillRect(-176, 40, 352, 5); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 40px "Segoe UI",sans-serif'; g.fillText('NHÍM ĐIỆN', 0, 2, 330); g.font = '800 17px "Segoe UI",sans-serif'; g.fillStyle = '#ffe6b0'; g.fillText('SIÊU THANH · Nhiệm', 0, 28, 330); g.restore(); g.globalAlpha = 1; g.textAlign = 'left'; }
  if (flash > 4 && t > C_OUT) { g.fillStyle = `rgba(255,248,232,${(flash - 4) / 10})`; g.fillRect(0, 0, W, H); } g.restore();
}
