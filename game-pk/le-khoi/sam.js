/* Bộ hiệu ứng sấm và rìu của Lê Khôi. Mọi chiêu lấy hình từ đây để cùng một kiểu:
 *   axeAt      chỗ nắm và hướng cán rìu thật của một dáng, trong toạ độ sân
 *   trailFx    vệt chém đi đúng đường lưỡi rìu vừa quét qua (dựng từ dáng lấy đà tới dáng ra đòn)
 *   hitSam     chớp trúng đòn, bắn theo hướng nhát chém, không che người
 *   crackle    sàn nứt còn chạy điện · spikes: hàng gai sét mọc lan trên đất · beam: cột lôi phạt · dome: vòm sét
 * Chỉ để nhìn: khung hình chiêu, tầm, sát thương nằm ở moves.js và viewer.js. */
const VOLT = { 1: { m: '#7fd8ff', d: '#1d5fb0', l: '#dff6ff' }, 2: { m: '#ffd75e', d: '#a8620c', l: '#fff6cf' } };
let HITDIR = null; // hướng và chỗ lưỡi rìu chạm người của nhát đang ra: { a, x, y }
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function pxl(P, w, c) { // đường gấp khúc bằng khối vuông, nét như pixel của nhân vật
  g.fillStyle = c; g.beginPath(); const h = w / 2;
  for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], dx = P[i + 1][0] - x0, dy = P[i + 1][1] - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / Math.max(1, w * .7))); for (let j = 0; j <= n; j++) g.rect(Math.round(x0 + dx * j / n - h), Math.round(y0 + dy * j / n - h), w, w); }
  g.fill();
}
function zig(x0, y0, x1, y1, amp, seed, n) { // khung gấp khúc của một tia sét; cùng seed thì cùng hình
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; n = n || clamp(Math.round(L / 17), 3, 22); const P = [[x0, y0]];
  for (let i = 1; i < n; i++) { const u = i / n + (hash(seed + i * 3.1) - .5) * .5 / n, k = (hash(seed + i * 7.7) - .5) * 2 * amp * Math.min(1, Math.min(i, n - i) / 1.5); P.push([x0 + dx * u - dy / L * k, y0 + dy * u + dx / L * k]); }
  P.push([x1, y1]); return P;
}
function sam(x0, y0, x1, y1, { w = 3, c = VOLT[1], amp = 12, seed = 1, fork = 0 } = {}) { // một tia sét hoàn chỉnh: viền tối, thân màu, lõi trắng, nhánh rẽ
  const P = zig(x0, y0, x1, y1, amp, seed);
  if (fork) for (let i = 2; i < P.length - 1; i++) if (hash(seed + i * 13.3) < fork) { const [x, y] = P[i], a = Math.atan2(y1 - y0, x1 - x0) + (hash(seed + i * 5.9) - .5) * 2.2, l = 16 + hash(seed + i * 2.3) * 44, Q = zig(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, amp * .5, seed + i); pxl(Q, Math.max(2, w), c.d); pxl(Q, Math.max(1, w - 2), c.m); }
  pxl(P, w + 3, c.d); pxl(P, w, c.m); pxl(P, Math.max(1, Math.round(w * .4)), '#ffffff'); return P;
}

/* ---------- hình học của cây rìu ---------- */
const BLADE = { 1: [54, 97, 78], 2: [74, 119, 94] }; // cách chỗ nắm: mép trong, mép ngoài, giữa lưỡi
function axeAt(p, form, x, alt, f) {
  let h;
  if (form === 2) { const K = BODY2.skel(p, 2), v = dir(K.fF, 7); h = [K.wrF[0] + v[0], K.wrF[1] + v[1]]; }
  else { const T_ = p.torso * R, hip = p.air ? -88 : -(footDepth(p) + 20), E = dir(p.aF, 28), V = dir(Math.max(p.aF, p.fF), 23), u = [23 + E[0] + V[0], -47 + E[1] + V[1]]; h = [(p.x + u[0] * Math.cos(T_) - u[1] * Math.sin(T_)) * SPRK, (p.y + hip + u[0] * Math.sin(T_) + u[1] * Math.cos(T_)) * SPRK]; }
  const d = dir(p.axA - p.torso, 1), at_ = r => [x + (h[0] + d[0] * r) * f, GY - alt + h[1] + d[1] * r];
  return { at: at_, hand: at_(0), mid: at_(BLADE[form][2]), tip: at_(BLADE[form][1]), ang: p.axA - p.torso };
}
const axeNow = a => axeAt(a.pose, a.form, a.x, a.alt || 0, a.face);
// lúc chạm: rìu nằm ngang tầm người. Trả về phần đường vung đã đi được ở khung trúng đòn
function contact(from, to) { const a = (from.axA ?? 90) - (from.torso ?? 0), b = to.axA - to.torso, u = (84 - a) / ((b - a) || 1); return clamp(u > 0 && u < 1 ? u : .9, .34, .92); }
function trailFx(a, from, to) {
  const f = a.face, x = a.x, alt = a.alt || 0, form = a.form, c = VOLT[form], [r0, r1] = BLADE[form], N = 26, uc = contact(from, to), big = Math.abs((from.axA - from.torso) - (to.axA - to.torso)) > 70;
  const S = Array.from({ length: N + 1 }, (_, i) => axeAt(mix(from, to, i / N), form, x, alt, f)), seed = rnd(0, 99);
  const pt = u => { const v = clamp(u, 0, 1) * N, i = Math.min(N - 1, v | 0), k = v - i; return r => { const A = S[i].at(r), B = S[i + 1].at(r); return [lerp(A[0], B[0], k), Math.min(GY + 4, lerp(A[1], B[1], k))]; }; };
  { const A = pt(uc - .12)(r1), B = pt(uc)(r1), m = pt(uc)(BLADE[form][2]); HITDIR = { a: Math.atan2(B[1] - A[1], B[0] - A[0]), x: m[0], y: m[1] }; }
  add(11, t => {
    const head = t <= 1 ? uc : Math.min(1, uc + (1 - uc) * (t - 1) / 2), tail = Math.max(0, (t - 2) / 8) * head, span = head - tail; if (span < .02) return;
    const band = (k0, k1, col, al) => { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); // k: 0 mép ngoài, 1 mép trong; đuôi vót nhọn
      for (let i = 0; i <= 20; i++) { const q = pt(tail + span * i / 20)(r1 - (r1 - r0) * k0 * (i / 20) ** .8); i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = 20; i >= 0; i--) g.lineTo(...pt(tail + span * i / 20)(r1 - (r1 - r0) * k1 * (i / 20) ** .8)); g.fill(); };
    const al = t < 5 ? 1 : 1 - (t - 5) / 7; band(0, 1, c.d, .5 * al); band(0, .66, c.m, .85 * al); band(0, .3, '#ffffff', al); g.globalAlpha = al;
    pxl(Array.from({ length: 15 }, (_, i) => pt(tail + span * i / 14)(r1 + 2)), 2, c.l);
    if (t < 8) for (let i = 0; i < (big ? 4 : 2); i++) { const u = tail + span * (.35 + i * .2), p0 = pt(u)(r1), p1 = pt(u + .05)(r1 + 24 + hash(seed + i) * 16); sam(...p0, ...p1, { w: 2, c, amp: 5, seed: seed + i * 9 + (t >> 1) }); }
    g.globalAlpha = 1;
  });
}

/* ---------- trúng đòn ---------- */
function hitSam(x, y, a, dmg, form, kind) {
  const c = VOLT[form], big = !!kind || dmg >= 110, L = clamp(34 + dmg * .34, 40, 118), n = big ? 7 : 5, seed = rnd(0, 999), dx = Math.cos(a), dy = Math.sin(a);
  const bits = Array.from({ length: big ? 20 : 11 }, () => { const q = a + rnd(-1, 1), v = rnd(3, big ? 13 : 9); return [Math.cos(q) * v, Math.sin(q) * v - rnd(1, 4), rnd(2, 6) | 0, Math.random() < .5]; });
  add(16, t => {
    const k = ease(Math.min(1, (t + 1) / 4)), fly = Math.max(0, t - 3) / 9;
    if (t < 11) for (let i = 0; i < n; i++) { const s = (i / (n - 1) - .5) * 1.9, q = a + s, l = L * (1.25 - Math.abs(s) * .5) * k, r0 = l * fly; if (r0 > l - 6) continue; sam(x + Math.cos(q) * r0, y + Math.sin(q) * r0, x + Math.cos(q) * l, y + Math.sin(q) * l, { w: t < 5 ? big ? 4 : 3 : 2, c, amp: 6, seed: seed + i * 11 + (t >> 1) }); }
    if (t < 7) { const s = (big ? 30 : 21) * (1 - t / 7); for (const [m, col] of [[1.35, c.d], [1, c.m], [.62, '#ffffff']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * .785, r = (i % 2 ? .34 : i % 4 ? .8 : 1.55) * s * m; g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } g.fill(); } } // lõi: sao bốn cánh dài theo hướng chém
    if (t < 9) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = c.l; g.lineWidth = Math.max(1, 4 - t * .4); g.beginPath(); g.ellipse(t * 3, 0, (big ? 7 : 5) + t * 2.2, (big ? 26 : 18) + t * (big ? 8 : 5), 0, 0, 6.284); g.stroke(); g.restore(); } // sóng dẹt vuông góc với đường chém
    for (const [vx, vy, s, w] of bits) { const px = x + vx * t, py = Math.min(GY - 2, y + vy * t + .42 * t * t), z = Math.max(1, Math.round(s * (1 - t / 17))); g.fillStyle = w ? '#ffffff' : c.m; g.fillRect(Math.round(px), Math.round(py), z, z); }
  });
}
function crackle(x, w, form, life = 46) { // sàn nứt, dòng điện còn chạy trong khe rồi tắt dần
  const c = VOLT[form], L = Array.from({ length: 6 }, (_, i) => zig(x, GY + 3, x + (i % 2 ? 1 : -1) * w * (.55 + hash(x + i) * .5), GY + 6 + (i >> 1) * 9, 5, x + i * 4));
  add(life, t => { const n = Math.min(1, (t + 1) / 5), al = t > life - 16 ? (life - t) / 16 : 1; g.globalAlpha = al; L.forEach((P, i) => { const Q = P.slice(0, Math.max(2, Math.ceil(P.length * n))); pxl(Q, 5, '#0c0a14'); if (t < life * .7 && (t + i * 3) % 7 < (t < 14 ? 7 : 3)) { pxl(Q, 3, c.m); pxl(Q, 1, '#ffffff'); } }); g.globalAlpha = 1; }, null, 1);
}
function spikes(x, dirs, n, step, h, form) { // gai sét mọc dọc mặt đất, chạy ra xa dần, mỗi gai kéo đất đá theo
  const c = VOLT[form], seed = rnd(0, 99);
  add(n * 2 + 16, t => { for (const d of dirs) for (let i = 0; i < n; i++) { const q = t - i * 1.7; if (q < 0 || q > 15) continue; const px = x + d * (24 + i * step), H_ = h * (1 - i / n * .5) * (q < 3 ? (q + 1) / 4 : 1 - (q - 3) / 14), b = 13 - i * .5; if (H_ < 6) continue;
    for (const [m, col] of [[1.25, c.d], [1, c.m], [.5, '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.moveTo(px - b * m, GY + 3); g.lineTo(px - b * .2 * m + d * H_ * .1, GY - H_ * .5 * m); g.lineTo(px - b * .5 * m + d * H_ * .16, GY - H_ * .52 * m); g.lineTo(px + d * H_ * .34, GY - H_ * (m > 1 ? 1.08 : m)); g.lineTo(px + b * .35 * m + d * H_ * .16, GY - H_ * .42 * m); g.lineTo(px + b * .1 * m + d * H_ * .08, GY - H_ * .4 * m); g.lineTo(px + b * m, GY + 3); g.fill(); }
    if (q < 6) sam(px, GY, px + d * H_ * .4, GY - H_ * 1.25, { w: 2, c, amp: 7, seed: seed + i * 5 + (t >> 1) }); } });
}
function beam(x, w, life, form, y1 = GY) { // cột lôi phạt: mép răng cưa đổi hình mỗi 2 khung, lõi trắng, nhánh sét ôm quanh
  const c = VOLT[1], c2 = VOLT[form], seed = rnd(0, 99);
  add(life, t => { const u = t / life, k = t < 3 ? .5 + t * .25 : Math.max(0, 1 - ((t - 3) / (life - 3)) ** 1.6), W_ = w * k; if (W_ < 2) return;
    const side = (m, s0) => { const P = []; for (let i = 0; i <= 14; i++) P.push([x - W_ * m * (1 + (hash(s0 + i) - .5) * .7), -30 + (y1 + 30) * i / 14]); for (let i = 14; i >= 0; i--) P.push([x + W_ * m * (1 + (hash(s0 + i + 40) - .5) * .7), -30 + (y1 + 30) * i / 14]); return P; };
    for (const [m, col, al] of [[1.7, c.d, .45], [1.1, c.m, .9], [.72, '#dff6ff', 1], [.42, '#ffffff', 1]]) { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); side(m, seed + (t >> 1) * 7 + m).forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.fill(); } g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) sam(x + (i - 1) * w * 1.1, -20, x + (hash(seed + i + (t >> 1)) - .5) * w, y1, { w: 3, c: i % 2 ? c2 : c, amp: 22, seed: seed + i * 17 + (t >> 1), fork: .3 });
    for (const [m, lw, col] of [[1, 5, '#ffffff'], [1.5, 3, c2.m]]) { g.strokeStyle = col; g.lineWidth = Math.max(1, lw * (1 - u)); g.beginPath(); g.ellipse(x, y1, w * (1 + u * 4.2) * m, w * (.24 + u * .7) * m, 0, 0, 6.284); g.stroke(); } });
}
function dome(x, r, life, form) { // vòm sét nổ quanh người
  const c = VOLT[form], seed = rnd(0, 99);
  add(life, t => { const k = ease(Math.min(1, (t + 1) / 7)), al = t < 6 ? 1 : 1 - (t - 6) / (life - 6), q = r * k; g.globalAlpha = al * .34; g.fillStyle = c.d; g.beginPath(); g.ellipse(x, GY + 2, q, q * .86, 0, Math.PI, 0); g.fill(); g.globalAlpha = al;
    for (const [m, lw, col] of [[1, 9, c.d], [1, 5, c.m], [.985, 2, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = lw * (1 - t / life * .7); g.beginPath(); g.ellipse(x, GY + 2, q * m, q * .86 * m, 0, Math.PI, 0); g.stroke(); }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + (i + .5) / 9), z = seed + i * 7 + (t >> 1); sam(x + Math.cos(a) * q * .25, GY - 40 + Math.sin(a) * q * .2, x + Math.cos(a) * q, GY + 2 + Math.sin(a) * q * .86, { w: 3, c: i % 3 ? c : VOLT[1], amp: 12, seed: z, fork: .2 }); } g.globalAlpha = 1; });
}
function cutX(x, y, form, n = 3) { // vết cắt dài xé qua người, hiện muộn một nhịp sau khi lướt qua
  const c = VOLT[form], A = Array.from({ length: n }, (_, i) => [-.5 + i * .62 + rnd(-.12, .12), rnd(105, 150)]);
  add(14, t => { A.forEach(([a, L], i) => { const q = t - i * 1.5; if (q < 0) return; const u = ease(Math.min(1, (q + 1) / 3)), z = Math.max(0, (q - 5) / 7), dx = Math.cos(a), dy = Math.sin(a), w = Math.max(1, 5 - q * .45); if (z >= 1) return; for (const [m, col] of [[w + 5, c.d], [w + 1, c.m], [Math.max(1, w - 1), '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x - dx * L * u * (1 - z), y - dy * L * u * (1 - z)); g.lineTo(x - dy * m, y + dx * m); g.lineTo(x + dx * L * u, y + dy * L * u); g.lineTo(x + dy * m, y - dx * m); g.fill(); } }); });
}
