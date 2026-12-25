// Cảnh biến hình sang dạng 2: cắm kiếm, sóng xung kích, lốc xoáy đổi áo, DEEKAY gầm, giải phóng. Tuyệt kỹ S+I nằm ở luc.js.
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
/* DEEKAY trong cảnh phim: dáng đuổi theo đích bằng lò xo, nhịp theo khung của cảnh. dich: { torso, roar, t, … } */
const CS = { an: 'canh' };
function quyMuot(clk, dich) {
  const n = clk - (CS.clk ?? -9), ro = dich.roar ?? .3, to = dich.torso || 0; if (n < 0 || n > 4) Object.assign(CS, { to, tv: 0, ro, rv: 0, sw: 0, sv: 0, dk: null }); else if (n > 0) { const v0 = CS.to, xo = (k, v, d, c, z) => { CS[v] = (CS[v] + (d - CS[k]) * c) * z; CS[k] += CS[v]; }; xo('to', 'tv', to, .1, .72); xo('ro', 'rv', ro, .26, .66); xo('sw', 'sv', (CS.to - v0) * -4, .16, .8); } CS.clk = clk; return { ...dich, torso: CS.to, roar: clamp(CS.ro, 0, 1.15), sway: CS.sw };
}
/* cận mặt DEEKAY: tối om, hai mắt mở, mặt cúi hiện dần, ngẩng phắt lên gầm, cuối cùng ngoạm thẳng vào màn hình */
const GAM = 24, NGOAM = 58; function roarShot(t, f) {
  const o = clamp((t - GAM) / 5, 0, 1), show = smooth01((t - 7) / 12), e = ease(clamp((t - GAM) / 8, 0, 1)), nz = clamp((t - NGOAM) / 9, 0, 1) ** 2, thu = clamp((t - GAM + 7) / 7, 0, 1) * (1 - o), k = 3.3 + t * .007 + e * .5 + nz * 7.5 - thu * .16, rung = o * Math.max(.25, 1 - (t - GAM) / 34), jx = (noise(t * 3) - .5) * 13 * rung, jy = (noise(t * 3 + 1) - .5) * 9 * rung, x = 400 + jx, y = 196 + jy - e * 34 + thu * 10 - nz * 150;
  g.fillStyle = '#08040f'; g.fillRect(-60, -60, W + 120, H + 120);
  lowres(q => { if (o) { beams(q, 400, 236, t * 3, 26, '#1f0f3d', .09); beams(q, 400, 236, -t * 4, 18, '#3a1a72', .05); for (let i = 0; i < 4; i++) { const v = ((t - GAM) / 24 + i / 4) % 1; q.strokeStyle = LILA[2 + (i & 1)]; q.lineWidth = 12 * (1 - v) + 2; q.beginPath(); q.ellipse(400, 262, 90 + v * 470, 70 + v * 330, 0, 0, 6.284); q.globalAlpha = 1 - v; q.stroke(); q.globalAlpha = 1; } } else if (t > 7) { q.globalAlpha = show * .5; dot2(q, 400, 230, 250, '#170b2c'); dot2(q, 400, 230, 150, '#24104a'); q.globalAlpha = 1; } });
  const p = quyMuot(1000 + t, { ...HOV, still: 1, glow: t > GAM - 2 ? 1 : 0, torso: t < GAM - 7 ? 20 : t < GAM ? 30 : t < NGOAM ? -14 + Math.sin(t * .5) * 3 : 26, roar: t < GAM - 7 ? .12 : t < GAM ? 0 : t < NGOAM ? 1.02 + Math.sin(t * 1.3) * .1 : 1.15, t: t < GAM ? [[-150, -96, 1], [176, -92, 1]] : [[-236, -190, 1, -2.5], [232, -196, 1, -.6]] });
  if (show > 0) { g.save(); g.translate(x - 4 * k * f, y + 145 * k); g.rotate((1 - o) * .05 * f - nz * .1 * f); g.scale(f * k, k); spiritPaint(g, p, 0, 0, show, CS); g.restore(); }
  lowres(q => { const m = clamp((t - 1) / 7, 0, 1), chop = t > 9 && t < 13 ? Math.abs(t - 11) / 2 : 1; if (t < GAM + 3) for (const s of [-1, 1]) { const ex = x + s * 8.4 * k + 1.5 * k * f, ey = y + (s * f * -1.4 + 3.2) * k; for (const [w, h, col] of [[44, 9, LILA[4]], [32, 6, LILA[2]], [18, 3.4, '#ffffff']]) { const L = w * m * (t >= GAM - 2 ? 2.4 : 1) * (.9 + noise(t + w) * .2), h1 = h * chop * m; poly(q, [[ex - L, ey], [ex, ey - h1], [ex + L, ey], [ex, ey + h1]], col); } } // mắt mở, chớp một cái
    if (o) { for (let i = 0; i < 24; i++) { const a = noise(i + (t >> 1) * 3) * 6.284, d = 260 + noise(i + 40) * 140; cutLine(q, 400 + Math.cos(a) * d * 1.25, 225 + Math.sin(a) * d * .75, 70 + noise(i + 8) * 90, 5, a, i % 3 ? LILA[2] : '#ffffff'); } for (let i = 0; i < 12; i++) { const v = ((t - GAM) * .055 + noise(i)) % 1, a = .5 + noise(i + 5) * 2.1; q.fillStyle = i % 3 ? '#c79bff' : '#ffffff'; const z = 7 * (1 - v) + 2; q.fillRect(x + Math.cos(a) * v * 420, y + 110 + Math.sin(a) * v * 160 + v * v * 160, z, z * 1.5); } for (let i = 0; i < 3; i++) zap(q, i % 2 ? 40 : 760, noise(i + (t >> 1)) * 400, 400 + (i % 2 ? -190 : 190), 160 + noise(i + 7 + (t >> 1)) * 180, i * 4 + (t >> 1), 5, 26); } ember(q, 400, 470, t * 1.6, 44, 840, 460); });
  if (t >= GAM && t < GAM + 5) { g.fillStyle = `rgba(226,200,255,${.75 - (t - GAM) * .15})`; g.fillRect(-60, -60, W + 120, H + 120); }
  if (nz > .1) lowres(q => { const u = clamp((t - NGOAM - 3) / 6, 0, 1); for (const s of [-1, 1]) { const Y = 225 + s * (260 - 285 * u), P = [[-60, s < 0 ? -60 : H + 60], [-60, Y]]; for (let i = 0; i <= 10; i++) { P.push([i * 80 - 20, Y - s * 6]); P.push([i * 80 + 20, Y - s * (62 + noise(i + (s > 0 ? 20 : 0)) * 30)]); } P.push([W + 60, Y], [W + 60, s < 0 ? -60 : H + 60]); poly(q, P, '#05020a'); } }); // hàm răng khép lại nuốt cả màn hình
}
const smooth01 = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, dot2 = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 6.284); q.fill(); };
/* 03: DEEKAY bò lên. Vũng tối mở sau lưng chủ, tay trái rồi tay phải thò lên bấu mép, kéo thân lên, đứng vượt đầu chủ rồi cúi xuống nhìn */
const BO = { vung: 4, L: 12, R: 24, keo: 34, dung: 68 };
function quyBoLen(q0, X, Y, f, Z) {
  const kv = ease(clamp((q0 - BO.vung) / 14, 0, 1)); if (kv <= 0) return; lowres(q => { for (const [m, c] of [[1.07, '#8a4be8'], [1, '#43207f'], [.93, '#12081f'], [.7, '#05020a']]) { q.fillStyle = c; q.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 6.283, w = 1 + (noise(i % 36 + (q0 >> 1) * 5) - .5) * .09; q[i ? 'lineTo' : 'moveTo'](X - 24 * f + Math.cos(a) * 236 * kv * m * w, Y + 4 + Math.sin(a) * 27 * kv * m * w); } q.fill(); } });
  const len = u => { const a = smooth01(u); return a + Math.sin(a * 3.1416) * .07; }, up = len((q0 - BO.keo) / (BO.dung - BO.keo)), giat = q0 > BO.keo && q0 < BO.dung ? Math.sin((q0 - BO.keo) / 34 * 6.283 * 1.5) * 9 * (1 - up) : 0, dy = (1 - up) * 205 + giat, bL = ease(clamp((q0 - BO.L) / 7, 0, 1)), bR = ease(clamp((q0 - BO.R) / 7, 0, 1)), tha = smooth01((q0 - BO.dung + 8) / 16), SPi = 1 / SPRK;
  const dat = (s, b) => { const cao = Math.sin(Math.min(1, b) * 3.1416) * 62, X1 = lerp(s * 104 - 14, s < 0 ? -88 : 74, tha), Y1 = lerp((1 - b) * 70 - cao - 8 - dy, s < 0 ? -44 : -96, tha); return [X1 * SPi, Y1 * SPi, 1, lerp(1.45, 1.3, tha)]; }; // bàn tay bám cố định trên mép vũng trong lúc thân trồi lên
  const p = quyMuot(q0, { ...HOV, still: 1, torso: q0 < BO.keo ? 26 : lerp(30, -4, smooth01((q0 - BO.keo - 14) / 22)) + (q0 > BO.dung + 6 ? 12 * smooth01((q0 - BO.dung - 6) / 12) : 0), roar: q0 < BO.dung - 12 ? .1 : q0 < BO.dung + 6 ? .75 : .3, glow: q0 > BO.dung - 10 ? 1 : 0, t: [dat(-1, bL), dat(1, bR)], dat: 200 });
  g.save(); g.beginPath(); g.rect(-60, -400, W + 120, Y + 412); g.clip(); g.translate(X, Y + dy * Z); g.scale(f * Z, Z); spiritPaint(g, p, 0, 0, 1, CS); g.restore();
  lowres(q => { for (let i = 0; i < 18; i++) { const v = (q0 * .03 + noise(i)) % 1, x = X - 24 * f + (noise(i + 9) - .5) * 430 * kv, h = 20 + noise(i + 4) * 60; q.globalAlpha = 1 - v; q.fillStyle = i % 3 ? '#1c0d38' : '#8a4be8'; q.fillRect(x + Math.sin(q0 / 6 + i) * 6, Y + 6 - v * h * 2, 7 * (1 - v) + 2, 12 * (1 - v) + 3); } q.globalAlpha = 1; for (const [b, s, t0] of [[bL, -1, BO.L], [bR, 1, BO.R]]) if (b >= 1 && q0 < t0 + 18) { const u = (q0 - t0 - 7) / 11; for (let i = 0; i < 8; i++) { const n = (i - 3.5) * .3; q.fillStyle = i % 2 ? '#c79bff' : '#43207f'; const z = 9 * (1 - u); if (z > 0) q.fillRect(X + f * (s * 104 - 14) * Z + n * 90 * u * 2, Y - 6 - Math.sin(u * 3.14) * (30 + noise(i) * 40), z, z); } } });
}
let seenCut = false;
const RUT = 17; // cảnh 01: mấy khung đầu là rút kiếm khỏi bao, lưỡi ra tới đâu nhuộm tím tới đó
const CT = { slam: 44, wave: 100, spin: 156, roar: 250, free: 318, hit: 402, end: 434 };
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ctx >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') { me.rescue = 0; }
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CT.slam : 0 }; seenCut = true; fx = []; buf = null; stop = 0; say('');
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Nhập';
}
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; // sân đấu dừng trong cảnh, phải tự tắt chớp
  if (t === CT.slam + 2 && window.AM) AM.play('rutkiem', { v: .9, x: me.x }); if (t === CT.slam + RUT + 16) { shake = 16; flash = 5; } if (t === CT.wave + 8) { shake = 22; flash = 7; } if (t > CT.spin && t < CT.roar && t % 8 === 0) shake = Math.max(shake, 5); if (t === CT.spin + BO.L + 7 || t === CT.spin + BO.R + 7) { shake = 14; if (window.AM) AM.play('dap', { v: .8, p: .7, x: me.x }); } if (t === CT.spin + BO.keo) { if (window.AM) AM.play('gamquy', { v: .5, p: .7, x: me.x }); } if (t === CT.roar) { flash = 0; shake = 0; } if (t === CT.roar + GAM) shake = 26; if (t > CT.roar + GAM + 2 && t < CT.free) shake = Math.max(shake, 9);
  if (t === CT.free && me.form === 1) { flash = 16; shake = 20; me.form = 2; me.ctx = 0; me.full = 0; me.hp = Math.min(1000, me.hp + 150); me.en = Math.max(me.en, 100); me.auto = 30; me.pose = { ...HOV }; me.play('idle'); buttons(); }
  if (t === CT.free + 15) shake = 18; if (t === CT.free + 32 && window.AM) AM.play('kiem', { v: .8, x: me.x }); if (t === CT.slam + RUT + 13 && window.AM) AM.play('kiem', { v: .8, x: me.x, p: .8 });
  if (t === CT.hit) { shake = 16; fire(me, { quake: [0, 0] }); hurt(me, [60, 800, 20, 'launch', 1], 0, 1); stop = 0; $('name').textContent = ''; }
  if (t >= CT.end) cut = null;
}
function cutBack() { }
const STAND1 = { tL: -45, kL: 8.5, tR: 46.7, kR: 33.7 }, DEEP = { tL: -72, kL: 38, tR: 80, kR: -4 };
/* cả cảnh là một đường chuyển động liền (track ở vung.js), không ngắt giữa các cảnh quay. Mốc: [khung, thân, đầu, bắp tay, cẳng tay, kiếm, bắp tay sau, cẳng tay sau, đùi trái, ống trái, đùi phải, ống phải]
 * T2(...): hai tay cùng nắm chuôi ở điểm (x, cao h) */
const CK = ['torso', 'head', 'aF', 'fF', 'sa', 'aB', 'fB', 'tL', 'kL', 'tR', 'kR']; let CINE = null;
const SQUAT = { tL: -66, kL: 32, tR: 72, kR: 0 }, HANG = { tL: -16, kL: -34, tR: 26, kR: 2 };
function cinePose(t) {
  if (!CINE) {
    const T2 = (torso, head, legs, x, h, sa, gap = 4) => { const q = twoHands({ ...legs, torso, head }, x, h, gap); return [torso, head, near360(q.aF, 90), near360(q.fF, 110), sa, near360(q.aB, 0), near360(q.fB, 0), legs.tL, legs.kL, legs.tR, legs.kR]; }, L = l => [l.tL, l.kL, l.tR, l.kR], S0 = CT.slam + RUT, W0 = CT.wave, P0 = CT.spin;
    const Kf = [[S0, ...T2(-10, -4, STAND1, 10, 86, 176, 3)], [S0 + 8, ...T2(-15, -9, STAND1, 8, 91, 186, 3)], [S0 + 12, ...T2(-16, -9, STAND1, 8, 91, 184, 3)], // vươn lên lấy đà
      [S0 + 16, ...T2(17, 10, SQUAT, 10, 56, 0)], [S0 + 19, ...T2(23, 15, { tL: -70, kL: 36, tR: 77, kR: -3 }, 10, 51, 0)], [S0 + 26, ...T2(13, 10, STAND1, 9, 59, 0)], // cắm phập, gối chùng theo lực rồi mới đứng lại
      [W0 - 4, ...T2(21, 19, SQUAT, 9, 55, 0)], [W0 + 3, ...T2(6, 6, STAND1, 11, 66, 4)], // cúi gồng, giật kiếm khỏi đất
      [W0 + 8, 24, -10, 60, 68, 62, -66, -10, ...L(DEEP)], [W0 + 12, 33, -15, 40, 46, 96, -80, -44, -74, 40, 82, -6], [W0 + 24, 27, -12, 32, 44, 86, -70, -22, ...L(DEEP)], // quạt kiếm sang ngang, sóng bung ra
      [W0 + 38, 20, -8, 28, 52, 108, -62, 10, ...L(SQUAT)], [P0, 0, -6, 38, 72, 150, -64, 22, ...L(STAND1)], // từ từ đứng dậy, dựng kiếm lên
      [P0 + 20, -5, -10, 50, 80, 158, -72, 6, -34, -8, 38, 20], [P0 + 44, -15, -18, 76, 98, 170, -96, -40, ...L(HANG)], [P0 + 60, -11, -15, 70, 94, 164, -88, -28, ...L(HANG)], [CT.roar, -17, -20, 80, 102, 174, -100, -48, ...L(HANG)]]; // bị nhấc khỏi mặt đất, tay buông dang ra
    CINE = {}; CK.forEach((k, i) => { CINE[k] = track(Kf.map(q => q[0]), Kf.map(q => q[i + 1]), 0); });
  }
  const p = { ...IDLE, flip: 1, curse: 1, free: 1, stab: 1 }; for (const k of CK) p[k] = CINE[k](t);
  const up = t - CT.spin; if (up > 6) { const a = sm((up - 6) / 22); p.air = a > .2; p.fL = 34 * a; p.fR = 24 * a; p.lift = 24 * sm((up - 8) / 34) + Math.sin(t / 7) * 3 * a; }
  if (t < CT.spin && t > CT.wave - 14 && t < CT.wave + 3 || t > CT.wave + 26 && t < CT.spin - 8) p.torso += Math.sin(t * 2.4) * .9; // run lên vì sức mạnh
  p.bs = Math.sin(t / 6) * 4 + (t > CT.slam + RUT + 14 && t < CT.slam + RUT + 40 ? Math.sin((t - CT.slam - RUT - 14) / 2.4) * 14 * Math.exp(-(t - CT.slam - RUT - 14) / 9) : 0) + (t > CT.wave + 6 && t < CT.wave + 40 ? -16 * Math.exp(-(t - CT.wave - 6) / 12) : 0); return p; // bao kiếm giật theo
}
function cineSmear(t, X, Y, f, K, n = 1.7, pose = cinePose, tr = CINE) { // vệt kiếm khi kiếm đang quật nhanh
  const S = []; for (let i = 0; i <= 10; i++) { const p = pose(t - n * (1 - i / 10)), s = swordAt({ form: p.t ? 2 : 1, alt: 0, pose: p }, p, 0, 1), z = q => [X + f * q.x * K, Y + (q.y - GY) * K]; S.push([z(s.hand), z(s.tip)]); }
  if (Math.abs((tr || CINE).sa(t) - (tr || CINE).sa(t - 1)) < 9) return; lowres(q => { for (const [c, a, b] of [[LILA[3], .25, 1.04], [LILA[1], .55, 1.02], ['#ffffff', .82, 1]]) for (let i = 1; i <= 10; i++) { const [h, e] = S[i - 1], [h2, e2] = S[i], r0 = lerp(b, a, i / 10), r = lerp(b, a, (i - 1) / 10), at = (u, v, k) => [lerp(u[0], v[0], k), lerp(u[1], v[1], k)]; poly(q, [at(h, e, r), at(h, e, b), at(h2, e2, b), at(h2, e2, r0)], c); } }, .85);
}
let CINE2 = null; function freePose(q) { // cảnh cuối, dạng 2: rơi xuống, chùng gối tiếp đất, đứng lên quạt một nhát rồi về thế
  if (!CINE2) { const L = l => [l.tL, l.kL, l.tR, l.kR], Kf = [[0, -17, -20, 80, 102, 174, -100, -48, ...L(HANG)], [12, -8, -8, 96, 118, 182, -96, -40, -30, -10, 38, 14], [16, 18, 8, 58, 66, 96, -76, -20, ...L(SQUAT)], [20, 29, 12, 40, 48, 70, -72, -10, ...L(DEEP)], 
    [30, -12, 2, 134, 172, 222, -44, 66, ...L(STAND1)], [31.5, -11, 2, 130, 166, 214, -46, 58, ...L(STAND1)], [35, 10, -4, 84, 94, 104, -62, 14, -54, 16, 56, 22], [38.5, 24, -8, 48, 54, 58, -74, -16, ...L(SQUAT)], [45, 25, -8, 44, 52, 62, -72, -12, ...L(SQUAT)], [66, 0, 0, BIND.aF, BIND.fF, BIND.sa, BIND.aB, BIND.fB, BIND.tL, BIND.kL, BIND.tR, BIND.kR]];
    CINE2 = {}; CK.forEach((k, i) => { CINE2[k] = track(Kf.map(z => z[0]), Kf.map(z => z[i + 1]), 0); }); }
  const p = { ...HOV, flip: 1, free: q < 60 ? 1 : 0, stab: q < 64 ? 1 : 0, glow: 1 }; for (const k of CK) p[k] = CINE2[k](q); if (q < 15) { p.air = true; p.fL = 26; p.fR = 16; } p.lift = 84 * (1 - clamp(q / 15, 0, 1) ** 2); return p;
}
let MORPH = null, MORPH0 = null;
function morph(pose, x, y, f, k, u, t) { // áo sọc cháy dần thành áo trắng từ dưới lên, mép cháy lởm chởm
  MORPH = MORPH || mkbg(); const q = MORPH.getContext('2d'), keep = g, top = y - 126 * k, edge = i => lerp(y, top - 30, u) + (noise(i * 3.7) - .5) * 26 + Math.sin(i * .8 + t / 3) * 7;
  if (u <= 0) { figure(pose, 1, x, y, f, k); return; }
  { MORPH0 = MORPH0 || mkbg(); const z = MORPH0.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, W, H); z.imageSmoothingEnabled = false; g = z; figure(pose, 1, x, y, f, k); g = keep; for (let i = 0; i < W / 6; i++) { const e = clamp(Math.round(edge(i)), 0, H); if (e > 0) g.drawImage(MORPH0, i * 6, 0, 6, e, i * 6, 0, 6, e); } } // chỗ chưa cháy tới: vẫn áo sọc và bao kiếm; cháy qua rồi thì mất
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
    const q1 = t - CT.slam, q0 = Math.max(0, q1 - RUT), down = q0 >= 16, u = ease(clamp((q0 - 12) / 4, 0, 1)), z = K + (down ? .12 * (1 - clamp((q0 - 16) / 8, 0, 1)) : 0); sky(0);
    if (down) lowres(q => broken(q, X + 8 * K * f, Y, ease(clamp((q0 - 16) / 7, 0, 1)), 1.15));
    let P1 = cinePose(t);
    if (q1 < RUT) { // nắm chuôi, kéo thẳng ra khỏi bao rồi vung lên quá đầu
      const e = clamp((q1 - 2) / 7, 0, 1), v = easeIO(clamp((q1 - 9) / (RUT - 9), 0, 1)), b0 = { ...IDLE, ...STAND1, torso: lerp(0, 6, e), head: 2, curse: 1, hb: 1, gr: 1 };
      if (e < 1) P1 = { ...b0, sh: Math.min(.99, e ** 1.5), pl: 4 * e }; else { const R1 = baoArm({ ...b0, sh: 1 }), H1 = cinePose(CT.slam + RUT); P1 = { ...b0, torso: lerp(6, -10, v), head: lerp(2, -4, v), aF: lerp(R1.aF, H1.aF, v), fF: lerp(R1.fF, H1.fF, v), sa: lerp(R1.sa + 360, 176, v ** 1.3), aB: lerp(b0.aB, H1.aB, v * v), fB: lerp(b0.fB, H1.fB, v * v), hb: 1 - clamp(v * 2.5, 0, 1), sh: 1, free: 1, stab: 1 }; }
    }
    if (q0 < 12) mirrorFig(P1, 1, X, Y, f, z); g.save(); g.beginPath(); g.rect(0, 0, W, Y + 3); g.clip(); if (q0 > 11 && q0 < 18) cineSmear(t, X, Y, f, z); figure(P1, 1, X, Y, f, z); g.restore();
    lowres(q => { const px = X + 9 * K * f; if (q0 >= 12 && q0 < 20) poly(q, [[px - 26, 40], [px + 26, 40], [px + 5, Y], [px - 5, Y]], q0 < 16 ? LILA[1] : 'rgba(181,123,255,.4)');
      if (down) { const s = q0 >> 1; for (let i = 0; i < 6; i++) { const a = -2.8 + i * .5, L = (34 + noise(s + i) * 58); zap(q, px, Y - 4, px + Math.cos(a) * L * 1.3, Y - 4 + Math.sin(a) * L, s + i * 11, 3, 9); }
        for (let i = 0; i < 12; i++) { const h = q0 - 16, vx = (noise(i) - .5) * 15, vy = 6 + noise(i + 20) * 7; const y = Y - vy * h + .5 * h * h; if (y < Y) rockAt(q, px + vx * h, y, 4 + noise(i + 7) * 6, h * .2 + i); } } ember(q, X, Y, t, 22, 300, 180); });
    bars(1);
  } else if (t < CT.spin) { // 02: hạ tấn, sóng xung kích, đá bay ngược lên trời
    const q0 = t - CT.wave, h = Math.max(0, q0 - 8), w = ease(clamp(h / 26, 0, 1)); sky(clamp(h / 12, 0, 1)); lowres(q => { if (h) beams(q, X, Y - 60, t * 2, 16, 'rgba(125,69,216,.22)', .06); broken(q, X, Y, 1.15, 1.15); if (h) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.284, s = Math.sin(a); if (s > .1) continue; const L = (48 + noise(i) * 46) * Math.sin(clamp(h / 12, 0, 1) * 1.57) * (1 - clamp((h - 26) / 22, 0, 1) * .6), x = X + Math.cos(a) * 112, y = Y + s * 18; poly(q, [[x - 13, y + 4], [x + 13, y + 4], [x + Math.cos(a) * L * .7, y - L]], LILA[i % 3 ? 3 : 2]); } });
    const rings = front => lowres(q => { if (h) for (let i = 0; i < 3; i++) { const v = clamp((h - i * 6) / 24, 0, 1); if (v <= 0 || v >= 1) continue; q.lineWidth = 11 * (1 - v) + 2; for (const [c, d] of [[LILA[3], 0], [LILA[1], 4]]) { q.strokeStyle = c; q.beginPath(); q.ellipse(X, Y - 70 - i * 12, 60 + v * 300 - d, 15 + v * 62 - d * .4, 0, front ? 0 : Math.PI, front ? Math.PI : 6.284); q.stroke(); } } }); rings(false);
    if (q0 > 4 && q0 < 14) cineSmear(t, X, Y, f, K); figure(cinePose(t), 1, X, Y, f, K);
    rings(true); lowres(q => { if (h) { for (const s of [-1, 1]) if ((t >> 1) % 4 < 3) zap(q, X + s * (124 + noise(t >> 2) * 34), Y - 10, X + s * (86 + noise((t >> 2) + 3) * 60), 62, (t >> 1) + s * 30, 5, 24);
        for (let i = 0; i < 18; i++) { const vy = 5 + noise(i + 3) * 6, x = X + (noise(i) - .5) * 430 + (noise(i) - .5) * h * 4, y = Y - 6 - vy * h * (1 - h * .008); if (y > -20) rockAt(q, x, y, 5 + noise(i + 9) * 10, h * .12 * (i % 2 ? 1 : -1) + i); }
        for (let i = 0; i < 22; i++) { const a = Math.PI + noise(i) * Math.PI, sx = X + Math.cos(a) * 118, L = (30 + noise(i + 30) * 60) * (1 - w) * (h > 2 ? 1 : 0); poly(q, [[sx - 7, Y + 14], [sx + 7, Y + 14], [sx + Math.cos(a) * L, Y + 10 - L]], LILA[1 + i % 3]); } } ember(q, X, Y, t, 40, 460, 330); });
    if (h > 0 && h < 5) { g.fillStyle = `rgba(226,200,255,${.6 - h * .12})`; g.fillRect(-20, -20, W + 40, H + 40); } bars(1);
  } else if (t < CT.roar) { // 03: lốc xoáy nuốt người, áo cháy thành áo trắng, DEEKAY tụ lại sau lưng
    const q0 = t - CT.spin, u = clamp((q0 - 26) / 44, 0, 1), k = ease(clamp(q0 / 14, 0, 1)), Z = lerp(K, 1.62, easeIO(clamp((q0 - 8) / 46, 0, 1))); sky(1); lowres(q => { beams(q, X, 200, t * 3, 14, 'rgba(158,104,240,.16)', .08); broken(q, X, Y, 1.15, 1.15); });
    const pose = cinePose(t), YL = Y - (pose.lift || 0) * Z * SPRK;
    quyBoLen(q0, X, Y, f, Z * .96); const kx = k * (1 - .75 * smooth01((q0 - 58) / 18));
    if (kx > .3) lowres(q => vortex(q, X, Y, 270 * kx, t, kx, false)); morph(pose, X, YL, f, Z, u, t); lowres(q => { if (kx > .3) vortex(q, X, Y, 270 * kx, t, kx, true); for (let i = 0; i < 9; i++) { const y = 70 + noise(i + (t >> 1)) * 300, L = 60 + noise(i) * 120, x = noise(i * 3 + (t >> 1)) * W; cutLine(q, x, y, L, 2.4, 0, LILA[1 + i % 3]); } ember(q, X, Y, t * 1.6, 46, 420, 360); });
    bars(1); if (q0 > 10) cineText(q0 < 44 ? 'Cho t mượn sức…' : '…cho tới khi hết trận.', 400, 424, 20, '#e2c8ff');
  } else if (t < CT.free) { roarShot(t - CT.roar, f); bars(1); // 04: DEEKAY gầm
  } else { // 05: giải phóng, ngay tại sân đấu
    const q0 = t - CT.free, x = clamp(me.x, 190, 610), a = ease(clamp(q0 / 26, 0, 1)), k = lerp(1.68, 1.3, ease(clamp((q0 - 50) / 28, 0, 1))), bk = 1 - clamp((q0 - 50) / 22, 0, 1); g.drawImage(bgc2, 0, 0);
    lowres(q => { if (bk > 0) { q.globalAlpha = bk; scenery(q, t, 1, x, 190, 150); beams(q, x, 230, t * 2, 22, 'rgba(74,34,140,.6)', .08); beams(q, x, 230, -t * 3, 14, 'rgba(190,140,255,.28)', .04); q.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const r = (q0 - i * 5) * 22; if (r > 0 && r < 760) { q.strokeStyle = LILA[1 + i]; q.lineWidth = Math.max(2, 16 - q0 / 2); q.beginPath(); q.ellipse(x, 390, r, r * .24, 0, 0, 6.284); q.stroke(); } } });
    const fp = freePose(q0), yl = 408 - fp.lift * k * SPRK * .8; if (q0 > 31 && q0 < 43) cineSmear(q0, x, 408, f, k, 1.8, freePose, CINE2);
    if (q0 >= 15 && q0 < 34) lowres(q => { const u = (q0 - 15) / 19; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const r = (30 + i * 16 + u * 120) * k * .5, z = Math.max(0, (1 - u) * (13 - i)); q.fillStyle = LILA[1 + i % 3]; q.beginPath(); q.arc(x + s * r, 408 - u * 18 * noise(i), z, 0, 6.284); q.fill(); } }); // bụi khi tiếp đất
    figure({ ...fp, rage: q0 < 44 ? 1 : 0, roar: q0 < 44 ? 1 : Math.max(0, 1 - (q0 - 44) / 10), glow: 1, t: [[lerp(-128, -92, a), lerp(-226, -178, a), 1], [lerp(128, 88, a), lerp(-226, -172, a), 1]] }, 2, x, yl, f, k);
    lowres(q => { for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, h = 14 + noise(i + (t >> 2)) * 26, px = x + s * (34 + (i % 6) * 13) * k * .8; poly(q, [[px - 6, 410], [px + 6, 410], [px + s * 8, 410 - h]], LILA[2 + i % 2]); } ember(q, x, 408, t, 40, 330, 300); if (q0 < 20) for (let i = 0; i < 5; i++) zap(q, x, 250, x + (noise(i + (t >> 1)) - .5) * 700, noise(i + 9 + (t >> 1)) * 400, i + (t >> 1), 4, 22); });
    const v = ease(clamp((q0 - 36) / 9, 0, 1)), px = lerp(x < 400 ? 900 : -420, x < 400 ? 424 : 22, v); box(px + 24, 226, 312, 128, '#140d24', '#8a4be8'); g.fillStyle = '#b57bff'; g.fillRect(px + 24, 226, 8, 128); const h0 = clamp((q0 - 40) / 6, 0, 1); if (h0) han(g, '入', px + 104, 290 + (q0 > 45 && q0 < 50 ? (q0 % 2 ? 3 : -3) : 0), lerp(6, 2.3, ease(h0)), h0);
    cineText('DKDZ', px + 188, 270, 22, '#e2c8ff', 1, 'left'); cineText('NHẬP', px + 186, 322, 42, '#ffffff', 1, 'left'); bars(clamp((CT.hit - t) / 8, 0, 1));
  }
  g.restore();
}

const debrisRing = (q, x, y, r, t, front) => { for (let i = 0; i < 16; i++) { const a = t * .07 + i * .393 * (1 + noise(i) * .1), s = Math.sin(a); if (s > 0 !== front) continue; rockAt(q, x + Math.cos(a) * r * (1.5 + noise(i) * .5), y + s * r * .5 + (noise(i + 4) - .5) * 26, 3 + noise(i + 8) * 7, a * 2); } };
