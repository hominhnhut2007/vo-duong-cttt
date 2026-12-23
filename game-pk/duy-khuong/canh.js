// Cảnh biến hình sang dạng 2 (cắm kiếm, sóng xung kích, lốc xoáy đổi áo, giải phóng) và tuyệt kỹ S+I dạng 2 (chắp tay, DEEKAY dồn cầu nguyền rồi bắn).
const LILA = ['#ffffff', '#e2c8ff', '#b57bff', '#7d45d8', '#43207f', '#1c0d38'];
/* tia chớp gãy khúc, vẽ bằng nét pixel; s: số để đổi hình */
function zap(q, x0, y0, x1, y1, s, w = 4, amp = 16) {
  const n = 7, P = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; for (let i = 1; i < n; i++) { const u = i / n, k = (noise(s * 7.3 + i) - .5) * 2 * amp; P.push([x0 + dx * u - dy / L * k, y0 + dy * u + dx / L * k]); } P.push([x1, y1]);
  for (const [c, k] of [[LILA[3], w + 4], [LILA[2], w], [LILA[0], Math.max(1, w * .4)]]) { q.strokeStyle = c; q.lineWidth = k; q.lineJoin = 'miter'; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); }
}
/* lốc khói: nhiều vạt cong nhọn hai đầu quay quanh trục đứng, vạt nào ở nửa sau thì vẽ trước người, nửa trước vẽ đè lên người */
function vortex(q, cx, base, h, t, k, front) {
  for (let b = 0; b < 26; b++) { const n1 = noise(b), n2 = noise(b + 31), n3 = noise(b + 67), v = (n1 + t * .0035 * (1 + n2)) % 1, y0 = base - 4 - v * h, R0 = (62 + Math.sin(v * 2.9 + .3) * 78 + (n2 - .5) * 44) * k, a0 = b * 2.4 + t * (.13 + n3 * .07), len = 1.1 + n2 * 1.7, wmax = (9 + n3 * 17) * k * Math.sin(Math.min(1, v * 6 + .15) * 1.57);
    if (Math.sin(a0 + len / 2) > 0 !== front) continue; const pt = (u, o) => { const a = a0 + u * len, r = R0 * (1 + (u - .5) * .22) - o * .35; return [cx + Math.cos(a) * r, y0 + Math.sin(a) * R0 * .27 - u * 20 + Math.sin(u * 7 + b + t / 6) * 3 + o]; };
    for (const [c, s, d] of [[LILA[5], 1.35, 1], [LILA[4], 1, 1], [LILA[3], .72, -.12], [LILA[2], .4, -.3], [LILA[1], .16, -.42]]) { if (n1 < .3 && c === LILA[1]) continue; const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, w = wmax * s * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.5)), .8); P.push(pt(u, wmax * d * .4 * (d < 1 ? 1 : 0) - w / 2)); } for (let i = 14; i >= 0; i--) { const u = i / 14, w = wmax * s * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.5)), .8); P.push(pt(u, wmax * d * .4 * (d < 1 ? 1 : 0) + w / 2)); } poly(q, P, c); } }
}
/* mặt đất nứt toác quanh chân: k 0..1 */
function broken(q, x, y, k, S) {
  if (k <= 0) return; q.fillStyle = '#3b3548'; q.beginPath(); q.ellipse(x, y + 3, 118 * S * k, 21 * S * k, 0, 0, 6.284); q.fill(); q.fillStyle = '#57506a'; q.beginPath(); q.ellipse(x, y, 112 * S * k, 18 * S * k, 0, 0, 6.284); q.fill();
  for (let i = 0; i < 15; i++) { const a = i * .419 + noise(i) * .3; let px = x, py = y; for (let j = 1; j <= 4; j++) { const r = 29 * j * S * k, b = a + (noise(i * 5 + j) - .5) * .5, nx = x + Math.cos(b) * r, ny = y + Math.sin(b) * r * .17; q.strokeStyle = '#120c1e'; q.lineWidth = 5 - j; q.beginPath(); q.moveTo(px, py); q.lineTo(nx, ny); q.stroke(); if (j < 3) { q.strokeStyle = LILA[2]; q.lineWidth = 1.6; q.stroke(); } px = nx; py = ny; } }
}
function rockAt(q, x, y, s, a) { const P = [0, 1, 2, 3, 4].map(i => { const b = a + i * 1.257, r = s * (.75 + noise(i + s) * .5); return [x + Math.cos(b) * r, y + Math.sin(b) * r]; }); q.fillStyle = '#1a1424'; q.beginPath(); P.forEach(([u, v], i) => i ? q.lineTo(u + (u - x) * .22, v + (v - y) * .22) : q.moveTo(u + (u - x) * .22, v + (v - y) * .22)); q.fill(); poly(q, P, '#6d6458'); poly(q, [P[3], P[4], P[0], [x, y]], '#a1957f'); }
const figure = (pose, form, x, y, f, k) => stamp(pose, form, x, y, f, k * SPRK); // k: mấy điểm màn hình cho một pixel của người
const ember = (q, x, y, t, n, w, h) => { for (let i = 0; i < n; i++) { const age = (t * (.012 + noise(i) * .014) + noise(i + 40)) % 1, z = age < .5 ? 5 : 3; q.fillStyle = LILA[1 + Math.min(3, age * 4 | 0)]; q.fillRect(Math.round(x + (noise(i + 80) - .5) * w + Math.sin(t / 14 + i) * 8), Math.round(y - age * h), z, z); } };

/* ---------- biến hình ---------- */
/* phông cảnh: trời tím chuyển bậc, trăng lớn có quầng, mây trôi, hai lớp phố, sàn bóng soi trăng. m: độ dữ 0..1 */
function scenery(q, t, m, mx = 400, my = 170, mr = 104) {
  const S = ['#120d22', '#181130', '#20153f', '#2a1a50', '#382163', '#4a2a78']; for (let i = 0; i < 6; i++) { q.fillStyle = S[i]; q.fillRect(-40, -40 + i * 64 + (i ? 40 : 0), W + 80, i ? 66 : 106); } for (let i = 1; i < 6; i++) { q.fillStyle = S[i]; for (let x = i % 2 * 8; x < W; x += 16) q.fillRect(x, i * 64 - 8, 8, 8); }
  for (let i = 0; i < 40; i++) { if ((t / 9 + i * 3 | 0) % 11 < 2) continue; q.fillStyle = i % 4 ? '#7a5cb8' : '#e2c8ff'; const z = i % 5 ? 2 : 4; q.fillRect(noise(i) * W | 0, noise(i + 50) * 210 | 0, z, z); }
  for (const [k, col] of [[1.5, '#33205c'], [1.27, '#4b2f86'], [1.1, '#7a53c4'], [1, '#e9dcff']]) { q.fillStyle = col; q.beginPath(); q.arc(mx, my, mr * k + (k > 1 ? Math.sin(t / 9 + k * 5) * 3 * (1 + m) : 0), 0, 6.284); q.fill(); } q.fillStyle = '#cdb5f2'; for (const [a, b, z] of [[-.4, -.3, .2], [.3, .1, .26], [-.1, .5, .15], [.5, -.42, .1], [-.55, .2, .11]]) { q.beginPath(); q.arc(mx + a * mr, my + b * mr, z * mr, 0, 6.284); q.fill(); }
  for (let i = 0; i < 9; i++) { const w = 150 + noise(i) * 190, x = ((noise(i + 5) * 1200 + t * (.5 + noise(i + 9)) * (1 + m * 5)) % 1200) - 260, y = 60 + i * 27; for (const [d, col] of [[0, '#2a1a4e'], [-5, '#43297a']]) { q.fillStyle = col; for (let j = 0; j < 7; j++) { const s = Math.sin((j + .5) / 7 * 3.14); q.fillRect(x + j / 7 * w | 0, (y + d - s * (12 + noise(i * 7 + j) * 12)) | 0, (w / 7 + 2) | 0, (s * (15 + d)) | 0); } } }
  for (const [n, h, col, lit] of [[17, 120, '#1b1236', '#5a3f98'], [12, 84, '#0f0a20', '#a77df0']]) for (let i = 0; i <= n; i++) { const w = W / n, H1 = h * (.55 + noise(i * 3 + n) * .75), x = i * w - w / 2; q.fillStyle = col; q.fillRect(x | 0, 336 - H1 | 0, w + 1 | 0, H1 + 2); if (i % 4 === 1) q.fillRect(x + w / 2 | 0, 336 - H1 - 24 | 0, 4, 24); q.fillStyle = lit; for (let b = 0; b < H1 / 18 - 1; b++) for (let a = 0; a < 3; a++) if (noise(i * 31 + b * 7 + a * 3 + n) > .56) q.fillRect(x + 8 + a * w / 3.6 | 0, 336 - H1 + 10 + b * 18 | 0, 4, 7); }
  const F = ['#4a2a78', '#1c1338', '#170f2e', '#120b25']; q.fillStyle = F[0]; q.fillRect(-40, 334, W + 80, 4); for (let i = 1; i < 4; i++) { q.fillStyle = F[i]; q.fillRect(-40, 338 + (i - 1) * 34, W + 80, 80); } for (let i = 0; i < 15; i++) { const z = 340 + i * 7.5, w = (mr * (1 - i * .035)) * (.72 + .28 * Math.sin(t / 6 + i * 1.9)); q.fillStyle = i % 2 ? '#4b2f86' : '#6a48b0'; q.fillRect(mx - w | 0, z | 0, w * 2 | 0, 3); }
}
/* bóng người đổ xuống sàn bóng */
function mirrorFig(pose, form, x, y, f, k) { g.save(); g.beginPath(); g.rect(-40, y + 2, W + 80, 90); g.clip(); g.globalAlpha *= .26; g.translate(0, y * 2 + 5); g.scale(1, -1); figure(pose, form, x, y, f, k); g.restore(); }
/* tia sáng toả sau lưng, xoay chậm */
function beams(q, x, y, t, n, col, w = .07) { q.fillStyle = col; q.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.284 + t * .008, z = w * (.55 + noise(i) * .9); q.moveTo(x, y); q.lineTo(x + Math.cos(a - z) * 950, y + Math.sin(a - z) * 950); q.lineTo(x + Math.cos(a + z) * 950, y + Math.sin(a + z) * 950); q.closePath(); } q.fill(); }
/* cận mặt nạ DEEKAY: tối om, hai mắt loé, mặt hiện ra, hàm há gầm, sóng âm */
function roarShot(t, f) {
  const o = ease(clamp((t - 20) / 9, 0, 1)), show = clamp((t - 9) / 10, 0, 1), k = 4.5 + t * .008 + o * .75, jx = o ? (noise(t * 3) - .5) * 9 * o : 0, jy = o ? (noise(t * 3 + 1) - .5) * 7 * o : 0, x = 400 + jx, y = 232 + jy; g.fillStyle = '#08040f'; g.fillRect(-40, -40, W + 80, H + 80);
  lowres(q => { if (o) { beams(q, 400, 236, t * 3, 26, '#1f0f3d', .09); beams(q, 400, 236, -t * 4, 18, '#3a1a72', .05); for (let i = 0; i < 4; i++) { const v = ((t - 20) / 26 + i / 4) % 1; q.strokeStyle = LILA[2 + (i & 1)]; q.lineWidth = 12 * (1 - v) + 2; q.beginPath(); q.ellipse(400, 262, 90 + v * 470, 70 + v * 330, 0, 0, 6.284); q.globalAlpha = 1 - v; q.stroke(); q.globalAlpha = 1; } } });
  if (show > 0) { g.save(); g.translate(x + 7 * k * f, y + 160 * k); g.scale(f * k, k); spiritPaint(g, { ...HOV, still: 1, roar: o, glow: 1, t: [[lerp(-90, -118, o), lerp(-166, -216, o), 1], [lerp(94, 122, o), lerp(-176, -222, o), 1]] }, 0, 0, show); g.restore(); }
  lowres(q => { const e = clamp((t - 2) / 5, 0, 1), off = 1 - clamp((t - 24) / 26, 0, .55); for (const s of [-1, 1]) { const ex = x + s * 9 * k, ey = y - (1.2 + o * 1.6) * k; for (const [w, h, col] of [[62, 8, LILA[4]], [46, 5, LILA[2]], [26, 3, '#ffffff']]) { const L = w * e * off * (.85 + noise(t + w) * .3), h1 = h * off; poly(q, [[ex - L, ey], [ex, ey - h1], [ex + L, ey], [ex, ey + h1]], col); } }
    if (o) for (let i = 0; i < 26; i++) { const a = noise(i + (t >> 1) * 3) * 6.284, d = 250 + noise(i + 40) * 140; cutLine(q, 400 + Math.cos(a) * d * 1.25, 225 + Math.sin(a) * d * .75, 70 + noise(i + 8) * 90, 5, a, i % 3 ? LILA[2] : '#ffffff'); } ember(q, 400, 470, t * 1.6, 44, 840, 460); if (o) for (let i = 0; i < 3; i++) zap(q, i % 2 ? 40 : 760, noise(i + (t >> 1)) * 400, 400 + (i % 2 ? -190 : 190), 160 + noise(i + 7 + (t >> 1)) * 180, i * 4 + (t >> 1), 5, 26); });
  if (t >= 20 && t < 25) { g.fillStyle = `rgba(226,200,255,${.75 - (t - 20) * .15})`; g.fillRect(-40, -40, W + 80, H + 80); }
}
let seenCut = false;
const CT = { slam: 44, wave: 100, spin: 156, roar: 230, free: 292, hit: 376, end: 408 };
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ctx >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') { me.rescue = 0; }
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CT.slam : 0 }; seenCut = true; fx = []; buf = null; stop = 0; say('');
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Gọi DEEKAY';
}
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; // sân đấu dừng trong cảnh, phải tự tắt chớp
  if (t === CT.slam + 16) { shake = 16; flash = 5; } if (t === CT.wave + 8) { shake = 22; flash = 7; } if (t > CT.spin && t < CT.roar && t % 8 === 0) shake = Math.max(shake, 5); if (t === CT.roar) flash = 0; if (t === CT.roar + 20) shake = 26; if (t > CT.roar + 22 && t < CT.free) shake = Math.max(shake, 9);
  if (t === CT.free && me.form === 1) { flash = 16; shake = 20; me.form = 2; me.ctx = 0; me.full = 0; me.hp = Math.min(1000, me.hp + 150); me.en = Math.max(me.en, 100); me.auto = 30; me.pose = { ...HOV }; me.play('idle'); buttons(); }
  if (t === CT.hit) { shake = 16; fire(me, { quake: [0, 0] }); hurt(me, [60, 800, 20, 'launch', 1], 0, 1); stop = 0; $('name').textContent = ''; }
  if (t >= CT.end) cut = null;
}
function cutBack() { }
const STAND1 = { tL: -45, kL: 8.5, tR: 46.7, kR: 33.7 }, DEEP = { tL: -72, kL: 38, tR: 80, kR: -4 };
let MORPH = null;
function morph(pose, x, y, f, k, u, t) { // áo sọc cháy dần thành áo trắng từ dưới lên, mép cháy lởm chởm
  MORPH = MORPH || mkbg(); const q = MORPH.getContext('2d'), keep = g, top = y - 126 * k, edge = i => lerp(y, top - 30, u) + (noise(i * 3.7) - .5) * 26 + Math.sin(i * .8 + t / 3) * 7;
  g.save(); figure({ ...pose, curse: 1 }, 1, x, y, f, k); g.restore(); if (u <= 0) return;
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; g = q; figure({ ...HOV, ...pose, grow: 0 }, 2, x, y, f, k); g = keep; const w = 6;
  for (let i = 0; i < W / w; i++) { const e = clamp(Math.round(edge(i)), 0, H); if (e < H) g.drawImage(MORPH, i * w, e, w, H - e, i * w, e, w, H - e); }
  q.globalCompositeOperation = 'source-in'; q.fillStyle = LILA[1]; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; if (u < 1) for (let i = 0; i < W / w; i++) { const e = clamp(Math.round(edge(i)), 0, H - 5); g.drawImage(MORPH, i * w, e - 3, w, 6, i * w, e - 3, w, 6); }
}
function cutDraw() {
  const t = cut.t; if (t >= CT.hit) return; const f = me.face, X = 400, Y = 366, K = 2.5, night = (a, b) => { const c = g.createLinearGradient(0, 0, 0, H); c.addColorStop(0, a); c.addColorStop(1, b); g.fillStyle = c; g.fillRect(0, 0, W, H); }, sky = m => lowres(q => scenery(q, t, m, 400, 178, 112));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) { g.fillStyle = '#08040f'; g.fillRect(0, 0, W, H); } if (shake) g.translate((noise(t) - .5) * shake | 0, (noise(t + 5) - .5) * shake * .7 | 0);
  if (t < CT.slam) { // cận mặt: cúi đầu, tròng kính bừng tím
    night('#171a28', '#232736'); const on = t > 20; rays(400, 215, on ? '#43207f' : '#252a3c', t, 230); const k = 6 + t * .02, x = 400 - 4 * k * f, y = 215 + 150 * k; lowres(q => ember(q, 400, 460, t, on ? 40 : 12, 820, 420));
    stamp({ head: lerp(16, -3, ease(clamp((t - 12) / 12, 0, 1))), curse: on ? 1 : 0 }, 1, x, y, f, k);
    if (on && t < 30) { const u = (t - 20) / 10; lowres(q => { cutLine(q, 400 + 14 * f, 240, 420 * ease(u), 10 * (1 - u) + 1, 0, LILA[2]); cutLine(q, 400 + 14 * f, 240, 380 * ease(u), 4 * (1 - u) + 1, 0, '#ffffff'); }); }
    bars(clamp(t / 10, 0, 1)); cineText(on ? 'DEEKAY. Tới đây.' : 'Đủ rồi…', 400, 424, 22, on ? '#e2c8ff' : '#ffffff', clamp((on ? t - 20 : t - 4) / 6, 0, 1));
  } else if (t < CT.wave) { // 01: nhấc kiếm rồi cắm phập xuống đất
    const q0 = t - CT.slam, down = q0 >= 16, u = ease(clamp((q0 - 12) / 4, 0, 1)), z = K + (down ? .12 * (1 - clamp((q0 - 16) / 8, 0, 1)) : 0); sky(0);
    if (down) lowres(q => broken(q, X + 8 * K * f, Y, ease(clamp((q0 - 16) / 7, 0, 1)), 1.15));
    const hi = { ...STAND1, torso: -10, head: -4 }, lo = { ...STAND1, torso: 12, head: 10 }, body = q0 < 12 ? twoHands(hi, 10, 86 + Math.min(6, q0 * .8), 3) : twoHands(mix(hi, lo, u), lerp(10, 9, u), lerp(92, 60, u), 5);
    const P1 = { ...body, sa: q0 < 12 ? 176 : lerp(150, 0, u), stab: 1, curse: 1 }; if (q0 < 12) mirrorFig(P1, 1, X, Y, f, z); g.save(); g.beginPath(); g.rect(0, 0, W, Y + 3); g.clip(); figure(P1, 1, X, Y, f, z); g.restore();
    lowres(q => { const px = X + 9 * K * f; if (q0 >= 12 && q0 < 20) poly(q, [[px - 26, 40], [px + 26, 40], [px + 5, Y], [px - 5, Y]], q0 < 16 ? LILA[1] : 'rgba(181,123,255,.4)');
      if (down) { const s = q0 >> 1; for (let i = 0; i < 6; i++) { const a = -2.8 + i * .5, L = (34 + noise(s + i) * 58); zap(q, px, Y - 4, px + Math.cos(a) * L * 1.3, Y - 4 + Math.sin(a) * L, s + i * 11, 3, 9); }
        for (let i = 0; i < 12; i++) { const h = q0 - 16, vx = (noise(i) - .5) * 15, vy = 6 + noise(i + 20) * 7; const y = Y - vy * h + .5 * h * h; if (y < Y) rockAt(q, px + vx * h, y, 4 + noise(i + 7) * 6, h * .2 + i); } } ember(q, X, Y, t, 22, 300, 180); });
    bars(1);
  } else if (t < CT.spin) { // 02: hạ tấn, sóng xung kích, đá bay ngược lên trời
    const q0 = t - CT.wave, h = Math.max(0, q0 - 8), w = ease(clamp(h / 26, 0, 1)); sky(clamp(h / 12, 0, 1)); lowres(q => { if (h) beams(q, X, Y - 60, t * 2, 16, 'rgba(125,69,216,.22)', .06); broken(q, X, Y, 1.15, 1.15); if (h) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.284, s = Math.sin(a); if (s > .1) continue; const L = (48 + noise(i) * 46) * Math.sin(clamp(h / 12, 0, 1) * 1.57) * (1 - clamp((h - 26) / 22, 0, 1) * .6), x = X + Math.cos(a) * 112, y = Y + s * 18; poly(q, [[x - 13, y + 4], [x + 13, y + 4], [x + Math.cos(a) * L * .7, y - L]], LILA[i % 3 ? 3 : 2]); } });
    const rings = front => lowres(q => { if (h) for (let i = 0; i < 3; i++) { const v = clamp((h - i * 6) / 24, 0, 1); if (v <= 0 || v >= 1) continue; q.lineWidth = 11 * (1 - v) + 2; for (const [c, d] of [[LILA[3], 0], [LILA[1], 4]]) { q.strokeStyle = c; q.beginPath(); q.ellipse(X, Y - 70 - i * 12, 60 + v * 300 - d, 15 + v * 62 - d * .4, 0, front ? 0 : Math.PI, front ? Math.PI : 6.284); q.stroke(); } } }); rings(false);
    const pre = q0 < 8 ? ease(q0 / 8) : 1; figure({ ...mix({ ...IDLE, ...STAND1, torso: 12 }, { ...IDLE, ...DEEP, torso: 30, head: -14, aF: 14, fF: 34, sa: 84, aB: 38, fB: 46 }, pre), curse: 1 }, 1, X, Y, f, K);
    rings(true); lowres(q => { if (h) { for (const s of [-1, 1]) if ((t >> 1) % 4 < 3) zap(q, X + s * (124 + noise(t >> 2) * 34), Y - 10, X + s * (86 + noise((t >> 2) + 3) * 60), 62, (t >> 1) + s * 30, 5, 24);
        for (let i = 0; i < 18; i++) { const vy = 5 + noise(i + 3) * 6, x = X + (noise(i) - .5) * 430 + (noise(i) - .5) * h * 4, y = Y - 6 - vy * h * (1 - h * .008); if (y > -20) rockAt(q, x, y, 5 + noise(i + 9) * 10, h * .12 * (i % 2 ? 1 : -1) + i); }
        for (let i = 0; i < 22; i++) { const a = Math.PI + noise(i) * Math.PI, sx = X + Math.cos(a) * 118, L = (30 + noise(i + 30) * 60) * (1 - w) * (h > 2 ? 1 : 0); poly(q, [[sx - 7, Y + 14], [sx + 7, Y + 14], [sx + Math.cos(a) * L, Y + 10 - L]], LILA[1 + i % 3]); } } ember(q, X, Y, t, 40, 460, 330); });
    if (h > 0 && h < 5) { g.fillStyle = `rgba(226,200,255,${.6 - h * .12})`; g.fillRect(-20, -20, W + 40, H + 40); } bars(1);
  } else if (t < CT.roar) { // 03: lốc xoáy nuốt người, áo cháy thành áo trắng, DEEKAY tụ lại sau lưng
    const q0 = t - CT.spin, u = clamp((q0 - 22) / 46, 0, 1), k = ease(clamp(q0 / 14, 0, 1)), Z = lerp(K, 1.62, easeIO(clamp((q0 - 8) / 46, 0, 1))); sky(1); lowres(q => { beams(q, X, 200, t * 3, 14, 'rgba(158,104,240,.16)', .08); broken(q, X, Y, 1.15, 1.15); });
    const sway = Math.sin(t / 3) * 3, pose = { ...STAND1, torso: -6 + sway, head: -8 - sway, aF: 40 + sway * 2, fF: 74, sa: 156, aB: -66 - sway * 2, fB: 24 };
    if (q0 > 16) { g.save(); g.translate(X, Y); g.scale(f * Z * .96, Z * .96); spiritPaint(g, { ...HOV, grow: ease(clamp((q0 - 16) / 54, 0, 1)), t: [[-84, -150, 1], [82, -150, 1]] }, 0, 0, .45 + u * .5); g.restore(); }
    lowres(q => vortex(q, X, Y, 270, t, k, false)); morph(pose, X, Y, f, Z, u, t); lowres(q => { vortex(q, X, Y, 270, t, k, true); for (let i = 0; i < 9; i++) { const y = 70 + noise(i + (t >> 1)) * 300, L = 60 + noise(i) * 120, x = noise(i * 3 + (t >> 1)) * W; cutLine(q, x, y, L, 2.4, 0, LILA[1 + i % 3]); } ember(q, X, Y, t * 1.6, 46, 420, 360); });
    bars(1); if (q0 > 10) cineText(q0 < 44 ? 'Cho t mượn sức…' : '…cho tới khi hết trận.', 400, 424, 20, '#e2c8ff');
  } else if (t < CT.free) { roarShot(t - CT.roar, f); bars(1); if (t - CT.roar > 24) cineText('GRAAAAH!!', 400, 424, 26, t % 4 < 2 ? '#ffffff' : '#b57bff'); // 04: DEEKAY gầm
  } else { // 05: giải phóng, ngay tại sân đấu
    const q0 = t - CT.free, x = clamp(me.x, 190, 610), a = ease(clamp(q0 / 26, 0, 1)), k = lerp(1.68, 1.3, ease(clamp((q0 - 50) / 28, 0, 1))), bk = 1 - clamp((q0 - 50) / 22, 0, 1); g.drawImage(bgc2, 0, 0);
    lowres(q => { if (bk > 0) { q.globalAlpha = bk; scenery(q, t, 1, x, 190, 150); beams(q, x, 230, t * 2, 22, 'rgba(74,34,140,.6)', .08); beams(q, x, 230, -t * 3, 14, 'rgba(190,140,255,.28)', .04); q.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const r = (q0 - i * 5) * 22; if (r > 0 && r < 760) { q.strokeStyle = LILA[1 + i]; q.lineWidth = Math.max(2, 16 - q0 / 2); q.beginPath(); q.ellipse(x, 390, r, r * .24, 0, 0, 6.284); q.stroke(); } } });
    figure({ ...HOV, torso: lerp(-12, 0, a), aF: lerp(96, BIND.aF, a), fF: lerp(120, BIND.fF, a), sa: lerp(200, BIND.sa, a), aB: lerp(-90, BIND.aB, a), fB: lerp(-30, BIND.fB, a), rage: q0 < 44 ? 1 : 0, roar: q0 < 44 ? 1 : Math.max(0, 1 - (q0 - 44) / 10), glow: 1, t: [[lerp(-128, -92, a), lerp(-226, -178, a), 1], [lerp(128, 88, a), lerp(-226, -172, a), 1]] }, 2, x, 408, f, k);
    lowres(q => { for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, h = 14 + noise(i + (t >> 2)) * 26, px = x + s * (34 + (i % 6) * 13) * k * .8; poly(q, [[px - 6, 410], [px + 6, 410], [px + s * 8, 410 - h]], LILA[2 + i % 2]); } ember(q, x, 408, t, 40, 330, 300); if (q0 < 20) for (let i = 0; i < 5; i++) zap(q, x, 250, x + (noise(i + (t >> 1)) - .5) * 700, noise(i + 9 + (t >> 1)) * 400, i + (t >> 1), 4, 22); });
    const v = ease(clamp((q0 - 14) / 10, 0, 1)), px = lerp(x < 400 ? 900 : -420, x < 400 ? 424 : 22, v); box(px, 262, 354, 92, '#140d24', '#8a4be8'); g.fillStyle = '#b57bff'; g.fillRect(px, 262, 8, 92);
    cineText('DUY KHƯƠNG', px + 28, 290, 17, '#e2c8ff', 1, 'left'); cineText('LINH HỒN GIẢI PHÓNG', px + 28, 324, 27, '#ffffff', 1, 'left'); cineText('[ DEEKAY NHẬP TRẬN ]', px + 28, 345, 13, '#b57bff', 1, 'left'); bars(clamp((CT.hit - t) / 8, 0, 1));
  }
  g.restore();
}

/* ---------- tuyệt kỹ dạng 2: Đại Pháo Nguyền Lực. Mốc nổ (214) và lúc hết (272) giữ như cũ vì trọng tài sân đấu dựa vào đó ---------- */
const UT = { call: 44, orbit: 104, press: 170, boom: 214, end: 272 };
function startUlt(a) {
  ult = { t: 0, a }; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Đại Pháo Nguyền Lực';
  me.alt = me.vy = 0; me.x = clamp(me.x, 110, W - 110); if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; dm.hurtT = 0;
}
function ultStep() {
  if (ult.kind === 'void') return voidStep(); // Lĩnh Vực: Trảm Không (kiem.js)
  const u = ult, t = ++u.t; if (t < UT.boom) { if (shake) shake--; if (flash) flash--; }
  if (t === UT.call) { shake = 16; flash = 6; } if (t > UT.orbit && t < UT.boom && t % 6 === 0) shake = 4 + (t - UT.orbit) / 12 | 0;
  if (t === UT.boom) { flash = 12; shake = 34; dm.an = 'idle'; dm.alt = 0; hurt(u.a, [380, 900, 16, 'launch', 1]); stop = 0; fx = fx.filter(f => !f.under); }
  if (t > UT.boom) { if (shake) shake--; if (flash) flash--; dm.step(); stepPower(); for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life); }
  if (t >= UT.end) { ult = null; punch(0, 1, 400, 225); me.play('idle'); }
}
/* quả cầu nguyền: lõi trắng, vỏ tím sôi, chớp quấn quanh, đá vụn bay vòng */
function orb(q, x, y, r, t, hot) {
  if (r < 2) return; const n = 20, blob = (k, amp, sp) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.284, z = r * k * (1 + Math.sin(a * 3 + t * sp) * amp + (noise(i + (t >> 1)) - .5) * amp); P.push([x + Math.cos(a) * z, y + Math.sin(a) * z]); } return P; };
  poly(q, blob(1.24, .1, .2), LILA[5]); poly(q, blob(1.1, .1, -.24), LILA[4]); poly(q, blob(.96, .07, .3), LILA[3]); poly(q, blob(.74, .07, -.35), LILA[2]); poly(q, blob(.5, .06, .4), LILA[1]); poly(q, blob(hot ? .4 : .28, .05, .5), '#ffffff');
  for (let i = 0; i < 4; i++) { const a = noise(i + (t >> 1)) * 6.284; zap(q, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, x + Math.cos(a + .5) * r * (1.5 + noise(i + t) * .7), y + Math.sin(a + .5) * r * (1.5 + noise(i + t) * .7), i * 5 + (t >> 1), 3, 12); }
}
const debrisRing = (q, x, y, r, t, front) => { for (let i = 0; i < 16; i++) { const a = t * .07 + i * .393 * (1 + noise(i) * .1), s = Math.sin(a); if (s > 0 !== front) continue; rockAt(q, x + Math.cos(a) * r * (1.5 + noise(i) * .5), y + s * r * .5 + (noise(i + 4) - .5) * 26, 3 + noise(i + 8) * 7, a * 2); } };
function ultDraw() {
  if (ult.kind === 'void') return voidDraw();
  const t = ult.t, f = me.face, mx = me.x, C = [mx + f * 82, 214]; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  if (t < UT.call) { // cận: chắp tay trước ngực, điện tím chạy qua khớp ngón tay
    g.fillStyle = '#120c20'; g.fillRect(-40, -40, W + 80, H + 80); rays(400, 260, '#2f1a5c', t * 1.5, 170); const k = 3.4 + t * .012, y = 286 + 60 * k, x = 400 - 4 * k * f, u = ease(clamp(t / 12, 0, 1)), p = { ...LOW, torso: 3, head: 6 }, A = twoHands(p, 4, 60, 1), S = { ...HOV, ...A, aF: lerp(A.aF + 40, A.aF, u), fF: lerp(A.fF + 70, A.fF, u), aB: lerp(A.aB - 40, A.aB, u), fB: lerp(A.fB - 70, A.fB, u), noSword: 1, grow: 0 };
    g.save(); g.translate(400, 560); g.scale(f * 2.5, 2.5); spiritPaint(g, { ...HOV, grow: clamp(t / 34, 0, 1), rage: 0 }, 0, 0, .35); g.restore(); figure(S, 2, x, y, f, k); const hx = x + 4 * k * f, hy = y - 60 * k;
    lowres(q => { if (u >= 1) { for (let i = 0; i < 6; i++) { const a = noise(i + (t >> 1)) * 6.284, L = 36 + noise(i + 6 + (t >> 1)) * 70; zap(q, hx, hy, hx + Math.cos(a) * L, hy + Math.sin(a) * L, i * 9 + (t >> 1), 4, 13); } if (t < 22) { const v = (t - 12) / 10; q.strokeStyle = LILA[1]; q.lineWidth = 12 * (1 - v) + 1; q.beginPath(); q.arc(hx, hy, 20 + v * 330, 0, 6.284); q.stroke(); } } ember(q, 400, 470, t, 40, 820, 440); });
    bars(clamp(t / 8, 0, 1)); if (t > 14) cineText('DEEKAY, dồn hết vào đây.', 400, 424, 22, '#e2c8ff');
  } else {
    const q0 = t - UT.call, dim = t < UT.boom ? clamp(q0 / 20, 0, 1) * .62 : Math.max(0, .62 - (t - UT.boom) / 60), grow = ease(clamp(q0 / 26, 0, 1)), v = clamp((t - UT.call - 12) / 100, 0, 1), sq = clamp((t - UT.press) / 40, 0, 1), after = t - UT.boom, r = t < UT.boom ? lerp(8 + ease(v) * 76, 34, ease(sq)) + Math.sin(t) * 2 : Math.max(0, 60 - after * 1.5);
    g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(8,4,18,${dim})`; g.fillRect(-40, -40, W + 80, H + 80);
    lowres(q => { if (t < UT.boom) for (let i = 0; i < 26; i++) { const a = noise(i) * 6.284, d = 60 + ((noise(i + 3) * 420 - t * 11) % 420 + 420) % 420; cutLine(q, C[0] + Math.cos(a) * d, C[1] + Math.sin(a) * d, 18 + d * .07, 2.6, a, LILA[1 + i % 4]); } });
    dm.draw(); // hai tay DEEKAY khổng lồ ôm quả cầu
    const S = 1.75, hop = after > 0 ? Math.max(0, 1 - after / 40) : 1, spread = r / S + 16; g.save(); g.translate(mx - f * 26, GY + (1 - grow) * 200); g.scale(f * S, S); const lx = (C[0] - mx + f * 26) * f / S / SPRK, ly = (C[1] - GY) / S / SPRK;
    spiritPaint(g, { ...HOV, t: [[lx - spread / SPRK, ly + 6, 1, -.35], [lx + spread / SPRK, ly + 6, 1, after > 0 ? -.2 : Math.PI + .35]], open: [.8, .8], rage: t > UT.orbit ? 1 : 0, glow: 1 }, 0, 0, .55 + .45 * hop); g.restore();
    const seal = twoHands({ ...LOW, torso: 3 }, 4, 60, 1); me.pose = after > 0 ? { ...HOV, ...LUNGE, torso: 16, aF: 84, fF: 90, aB: -60, fB: -36, noSword: 1, grow: 0, x: 0 } : { ...HOV, ...seal, noSword: 1, grow: 0, x: 0 };
    lowres(q => debrisRing(q, C[0], C[1], r + 20, t, false));
    if (after >= 0) { // tia bắn ngang cả sân
      const w = Math.max(0, after < 5 ? after * 16 : 80 - Math.max(0, after - 22) * 2.6), dx = dm.x - C[0], ang = Math.atan2(GY - 74 - C[1], Math.max(90, Math.abs(dx))) * .8;
      if (w > 1) { g.save(); g.translate(0, 0); lowres(q => { q.save(); q.translate(C[0], C[1]); q.scale(f, 1); q.rotate(ang); const L = 1000 * ease(clamp(after / 5, 0, 1)); for (const [k, c] of [[1.3, LILA[5]], [1.12, LILA[4]], [.95, LILA[3]], [.72, LILA[2]], [.5, LILA[1]], [.3, '#ffffff']]) { const P = [[0, -w * k * .25]]; for (let i = 1; i <= 22; i++) P.push([i / 22 * L, -w * k * (.62 + noise(i + (t >> 1) + k * 9) * .3)]); for (let i = 22; i >= 1; i--) P.push([i / 22 * L, w * k * (.62 + noise(i + 50 + (t >> 1) + k * 9) * .3)]); P.push([0, w * k * .25]); poly(q, P, c); }
        for (let i = 0; i < 16; i++) { const a = (noise(i) * 1000 + t * 46) % 1000, y = (noise(i + 5) - .5) * w * 2.2; if (a < L) cutLine(q, a, y, 40, 3, 0, i % 2 ? '#ffffff' : LILA[2]); } for (let i = 0; i < 3; i++) zap(q, 0, (i - 1) * 10, L, (noise(i + (t >> 1)) - .5) * w * 3, i * 7 + (t >> 1), 5, 40); q.restore(); }); g.restore(); }
    }
    lowres(q => { orb(q, C[0], C[1], r, t, sq > .5); debrisRing(q, C[0], C[1], r + 20, t, true); if (after < 0) { for (let i = 0; i < 3; i++) if ((t + i) % 5 < 3) zap(q, C[0], C[1], C[0] + (noise(i + (t >> 1)) - .5) * 520, GY, i + (t >> 1), 4, 30); } ember(q, mx, GY, t, 50, 520, 380); });
    me.draw(); if (after < 0) lowres(q => { const hx = mx + 4 * f, hy = GY - 58; for (let i = 0; i < 3; i++) { const a = noise(i + t) * 6.284; zap(q, hx, hy, hx + Math.cos(a) * 26, hy + Math.sin(a) * 26, i + t, 2, 6); } });
    for (const x of fx) x.draw(x.t);
    if (t > UT.press && after < 0) cineText('ĐẠI PHÁO NGUYỀN LỰC', 400, 78, 34, t % 6 < 3 ? '#ffffff' : '#b57bff'); if (t >= UT.boom - 5 && after < 0) { g.fillStyle = '#07030f'; g.fillRect(-40, -40, W + 80, H + 80); lowres(q => orb(q, C[0], C[1], 6 + (UT.boom - t) * 5, t, 1)); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash) { g.fillStyle = `rgba(240,228,255,${Math.min(.95, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
