// Chiêu của Apollo và đồ dùng chung cho hiệu ứng: lớp vẽ pixel to, vụ nổ, cột nắng.
// Ba cầu của dạng 1 (el) đổi luân phiên sau mỗi chiêu dùng cầu: lửa đốt thêm Hao Máu, sấm sét giật thêm một nhịp và cho năng lượng, băng làm chậm đối thủ.
// Cơ chế: dạng 1 tích Tiếng Cười (lau 0..3, cầu sáng dần), đủ 3 thì cười lớn, đối thủ Hao Máu; Solar Flare tiêu hết nấc. Dạng 2 tích Nhiệt (heat 0..5): đánh đau hơn, cháy nắng, nhưng thanh Giận (ctx) tụt nhanh hơn, cạn thì về dạng 1.
const KIT = {}, BIG = ['u', 'wu', 'su', 'sr', 'i'];
const LOC = document.createElement('canvas'); LOC.width = W / 2; LOC.height = H / 2; const LOX = LOC.getContext('2d');
function lowres(paint, al = 1) { LOX.setTransform(1, 0, 0, 1, 0, 0); LOX.globalAlpha = 1; LOX.clearRect(0, 0, W / 2, H / 2); LOX.setTransform(.5, 0, 0, .5, 0, 0); LOX.save(); paint(LOX); LOX.restore(); const sm = g.imageSmoothingEnabled; g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.drawImage(LOC, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore(); g.imageSmoothingEnabled = sm; }
const poly = (q, P, c) => { q.fillStyle = c; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); };
const dot = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, Math.max(.5, r), 0, 6.284); q.fill(); };
const shard = (q, x, y, L, w, a, c) => { const ca = Math.cos(a), sa = Math.sin(a); poly(q, [[x - ca * L, y - sa * L], [x - sa * w, y + ca * w], [x + ca * L, y + sa * L], [x + sa * w, y - ca * w]], c); };
const blob = (x, y, r, amp, s, n = 26, sq = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.284, z = r * (1 + (hash(i * 1.7 + s) - .5) * amp * 1.6); return [x + Math.cos(a) * z, y + Math.sin(a) * z * sq]; });
function zig(q, x0, y0, x1, y1, s, w, C, amp = 18) { const n = 7, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, P = [[x0, y0]]; for (let i = 1; i < n; i++) { const u = i / n, k = (hash(s * 7.3 + i) - .5) * 2 * amp; P.push([x0 + dx * u - dy / L * k, y0 + dy * u + dx / L * k]); } P.push([x1, y1]); for (const [c, k] of [[C[3], w + 4], [C[1], w], ['#ffffff', w * .4]]) { q.strokeStyle = c; q.lineWidth = k; q.lineJoin = 'miter'; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); } }
// bảng màu nổ: từ lõi trắng ra viền tối
const PAL = { ball: ['#ffffff', '#fff6c0', '#ffd24a', '#ff8a2a', '#c8441a', '#3a1208'], sun: ['#ffffff', '#fffbe0', '#ffe07a', '#ffa02a', '#d8401a', '#3a0a08'] };
PAL.volt = ['#ffffff', '#eef2ff', '#b8c8ff', '#6a6af0', '#3a2aa8', '#100830']; PAL.ice = ['#ffffff', '#eafcff', '#a8ecff', '#48b4e0', '#1f6a9c', '#06233a'];
const ELP = [PAL.ball, PAL.volt, PAL.ice], PNOW = () => me.form === 1 ? ELP[me.el || 0] : PAL.sun;
/* khung âm bản lúc va chạm mạnh: đếm theo lần vẽ, cách nhau ít nhất 0,7 giây nên không nhấp nháy */
function invert() { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.restore(); }
let invAt = 0; function inv(n = 3) { const now = performance.now(); if (now - invAt < 700) return; invAt = now; let c = 0; add(6, () => { if (c++ < n) invert(); }); }
/* vết trúng đòn thường: một vệt chéo và vài mảnh */
function hitMark(x, y, r, f, P) { const a = -.6 * f + rnd(-.35, .35), D = Array.from({ length: 5 }, () => [rnd(-1, 1), rnd(-1, .5), rnd(3, 6)]); add(10, t => lowres(q => { const v = 1 - t / 10, u = ease(Math.min(1, (t + 1) / 3)); for (const [c, w] of [[P[4], 9], [P[2], 5.5], ['#ffffff', 2.4]]) shard(q, x, y, r * u, w * v, a, c); for (const [dx, dy, z] of D) { q.fillStyle = P[2]; q.fillRect(x + dx * t * 5, y + dy * t * 5 + t * t * .2, z * v + 1, z * v + 1); } })); }
/* vụ nổ nặng. o.up: cột sáng dựng lên trời; o.air: nổ trên không */
function blast(x, y, R1, P, o = {}) {
  const L = o.up ? 50 : 36, sd = rnd(0, 99), S = Array.from({ length: 20 }, (_, i) => [i / 20 * 6.284 + rnd(-.13, .13), rnd(.7, 1.6), rnd(.05, .12)]), C = Array.from({ length: R1 / 6 | 0 }, () => [rnd(-1, 1) * R1 * .11, -rnd(.05, .15) * R1 - 3, rnd(4, 11)]), M = Array.from({ length: 12 }, () => [rnd(-1, 1), rnd(-.2, 1), rnd(.18, .36), rnd(0, 8)]);
  thud(clamp(R1 / 140, .5, 1)); shake = Math.max(shake, clamp(R1 / 5, 12, 42) | 0); punch(clamp(R1 / 1300, .05, .18), 20, x, y); if (R1 >= 140) inv(3);
  if (!o.air) { crack(x, true, P[2]); dust(x, GY, 16, 0, 12); add(70, t => { const k = Math.min(1, t / 6), v = t > 44 ? 1 - (t - 44) / 26 : 1; g.globalAlpha = .7 * v; g.fillStyle = P[5]; g.beginPath(); g.ellipse(x, GY + 4, R1 * .9 * k, 10, 0, 0, 6.284); g.fill(); g.globalAlpha = 1; }, null, 1); }
  add(L, t => lowres(q => { const u = ease(Math.min(1, (t + 1) / 9)), v = clamp((t - 9) / 17, 0, 1); q.save(); if (!o.air) { q.beginPath(); q.rect(-60, -200, W + 120, GY + 204); q.clip(); }
    if (o.up) { const w = R1 * .6 * Math.min(1, (t + 2) / 5) * (1 - clamp((t - 20) / 26, 0, 1)); if (w > 1) for (const [k, c] of [[1.35, P[5]], [1.12, P[4]], [.9, P[3]], [.62, P[2]], [.36, P[1]], [.18, P[0]]]) { const p = []; for (const s of [-1, 1]) for (let j = 0; j <= 12; j++) { const i = s < 0 ? j : 12 - j; p.push([x + s * w * k * (.8 + hash(i + (s > 0 ? 40 : 0) + (t >> 1) * 5 + k) * .4), -20 + i / 12 * (GY + 20)]); } poly(q, p, c); } }
    for (const [mx, my, mr, w] of M) { const k = (t - 6 - w) / 26; if (k < 0 || k > 1) continue; const r = R1 * mr * (1 + k) * (1 - k * k), ox = x + mx * R1 * (.7 + k * .5), oy = y - my * R1 * .7 - k * R1 * .7; poly(q, blob(ox, oy, r, .4, w * 5 + (t >> 2), 13), P[5]); poly(q, blob(ox, oy, r * .72, .4, w * 5 + (t >> 2), 13), P[4]); }
    for (const [a, len, w] of S) { const r0 = R1 * v * 1.2, r1 = R1 * len * u * 1.5, h = R1 * w * (1 - v), ca = Math.cos(a), sa = Math.sin(a); if (h < .6 || r1 < r0) continue; for (const [c, k] of [[P[5], 1.9], [P[3], 1.2], [P[0], .55]]) poly(q, [[x + ca * r0 - sa * h * k, y + sa * r0 + ca * h * k], [x + ca * r1, y + sa * r1], [x + ca * r0 + sa * h * k, y + sa * r0 - ca * h * k]], c); }
    if (v < 1) { const r = R1 * (.35 + .65 * u + v * .3); for (const [c, k, a] of [[P[5], 1.12, .22], [P[4], 1, .2], [P[3], .86, .17], [P[2], .7, .15], [P[1], .52, .12], [P[0], .36, .1]]) poly(q, blob(x, y, r * k * (1 - v * v * .35), a + v * .3, sd + (t >> 1) * 1.7 + k * 9, 36), c); if (v > .05) { q.globalCompositeOperation = 'destination-out'; poly(q, blob(x, y, r * v * 1.12, .25 + v * .3, sd + (t >> 1) * 2.3, 30), '#000'); q.globalCompositeOperation = 'source-over'; } }
    for (const [vx, vy, z] of C) { const px = x + vx * t, py = y + vy * t + .31 * t * t; for (let i = 2; i >= 0; i--) { q.fillStyle = o.bits ? o.bits[(z * 7 | 0) % o.bits.length] : i ? P[Math.min(4, 1 + i)] : P[0]; const zz = Math.max(1, z * (1 - t / L) * (1 - i * .2)); q.fillRect(px - vx * i * .9, py - (vy + .62 * t) * i * .9, zz, zz); } } q.restore();
    if (!o.air) for (let i = 0; i < 2; i++) { const k = (t - i * 4) / 20; if (k <= 0 || k >= 1) continue; for (const [c, d] of [[P[3], 0], [P[0], 5]]) { q.lineWidth = 14 * (1 - k) + 1; q.strokeStyle = c; q.beginPath(); q.ellipse(x, GY + 1, Math.max(1, R1 * (.4 + k * 2.4) - d), Math.max(1, R1 * (.06 + k * .2) - d * .3), 0, 0, 6.284); q.stroke(); } }
    if (t < 7 && R1 >= 100) { const w = 1 - t / 7; for (const [c, k] of [[P[2], 1], [P[0], .5]]) shard(q, x, y, 640, 15 * w * k, 0, c); }
  })); if (R1 > 90) debris(x, GY - 8, 9);
}
/* tia laser: lõi trắng, vỏ màu, mép răng cưa */
function laser(q, x0, y0, x1, y1, w, t, P) { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); q.save(); q.translate(x0, y0); q.rotate(a); for (const [k, c] of [[1.5, P[4]], [1.15, P[3]], [.8, P[2]], [.42, '#ffffff']]) { const p = [], n = Math.max(6, L / 26 | 0); for (let i = 0; i <= n; i++) p.push([i / n * L, -w * k * (.8 + hash(i + (t | 0) * 3 + k) * .4)]); for (let i = n; i >= 0; i--) p.push([i / n * L, w * k * (.8 + hash(i + 50 + (t | 0) * 3 + k) * .4)]); poly(q, p, c); } q.restore(); }

const SNAPC = document.createElement('canvas'); SNAPC.width = W; SNAPC.height = H; const SNX = SNAPC.getContext('2d');
const snapNow = () => { SNX.setTransform(1, 0, 0, 1, 0, 0); SNX.clearRect(0, 0, W, H); SNX.drawImage(main.canvas, 0, 0, W, H); };
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 46 * k); g.fillRect(0, H - 46 * k, W, 46 * k); }
const kq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), smooth = k => k * k * (3 - 2 * k);
const rays = (q, x, y, n, sp, w, c) => { for (let i = 0; i < n; i++) { const a = i / n * 6.284 + sp; poly(q, [[x, y], [x + Math.cos(a) * 950, y + Math.sin(a) * 950], [x + Math.cos(a + w) * 950, y + Math.sin(a + w) * 950]], c); } };
const rush = (q, x, y, n, t, r, L, c) => { for (let i = 0; i < n; i++) { const a = hash(i + (t >> 1) * 3) * 6.284, d = r + hash(i + 7 + (t >> 1)) * 160; shard(q, x + Math.cos(a) * d, y + Math.sin(a) * d * .7, L, 4.5, Math.atan2(Math.sin(a) * .7, Math.cos(a)), c[i % c.length]); } };
/* cột nắng từ trên trời giáng xuống */
function sunPillar(q, x, w, t, y1 = GY + 2, y0 = -40, P = PAL.sun) { for (const [k, c] of [[1.42, P[5]], [1.2, P[4]], [1, P[3]], [.78, P[2]], [.54, P[1]], [.3, P[0]]]) { const p = []; for (const s of [-1, 1]) for (let j = 0; j <= 14; j++) { const i = s < 0 ? j : 14 - j, e = i > 11 ? 1 + (i - 11) * .2 : 1; p.push([x + s * w * k * e * (.84 + hash(i - (t * 1.3 | 0) + (s > 0 ? 40 : 0) + k * 7) * .32), lerp(y0, y1, i / 14)]); } poly(q, p, c); } }
/* mặt trời lớn: đĩa sáng nhiều lớp, tia quay */
function sunDisc(q, x, y, r, t, al = 1) { for (let i = 0; i < 16; i++) { const a = i * .3927 + t * .008, L = r * (i % 2 ? 1.5 : 1.95) + Math.sin(t / 6 + i) * r * .05; poly(q, [[x + Math.cos(a - .1) * r, y + Math.sin(a - .1) * r], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a + .1) * r, y + Math.sin(a + .1) * r]], i % 2 ? '#ffb040' : '#ff8a2a'); } for (const [k, c] of [[1.12, '#ff8a2a'], [1, '#ffc04a'], [.86, '#ffe07a'], [.66, '#fff6c0'], [.4, '#ffffff']]) poly(q, blob(x, y, r * k, .05, (t >> 2) + k * 9, 40), c); }

/* ---------- Tiếng Cười, Nhiệt, Hao Máu ---------- */
function burn(a, n, dmg) { // Hao Máu: n nhịp, mỗi nhịp 0,4 giây; không kết liễu (trọng tài chặn ở 1 máu). Lần sau mạnh hơn thì thay lần trước
  const tg = foeOf(a), left = a.brn && a.brn.left > 0 ? a.brn.left * a.brn.dmg : 0; if (left > n * dmg || tg.hp <= 0) return; const b = a.brn = { left: n, dmg };
  add(n * 24 + 2, t => { if (a.brn !== b || tg.hp <= 0) return; const al = clamp((n * 24 - t) / 14, 0, 1); for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i * 11) % 40, x = tg.x + Math.sin(i * 2.2 + t / 9) * 24, y = GY - (tg.alt || 0) - 12 - i * 15 - q * .6; g.globalAlpha = al * (1 - q / 40); disc(x, y, 5 - q * .08, i % 2 ? EMBER : RED); disc(x, y, 2.4, GOLD); } g.globalAlpha = 1; },
    t => { if (a.brn !== b || t % 24 || over || tg.hp <= 0) return; b.left--; hurt(a, [dmg, 9999, 0, 'burn', 1], 'burn'); });
}
function glare(tg) { // chói: màn hình chớp nhẹ, quanh đầu đối thủ có vệt nhiễu trong một phần tư giây
  flash = Math.max(flash, 10); add(18, t => { const y = GY - 108 - (tg.alt || 0); for (let i = 0; i < 9; i++) { const w = 20 + hash(i + (t >> 1) * 3) * 60, x = tg.x - w / 2 + (hash(i * 3 + (t >> 1)) - .5) * 40; g.globalAlpha = .75 * (1 - t / 18); g.fillStyle = i % 3 ? '#fff6c0' : '#ffffff'; g.fillRect(x | 0, (y + i * 7 - 18) | 0, w | 0, 2 + i % 3); } g.globalAlpha = 1; });
}
function gotHit(a) { // Apollo vừa đánh trúng, đỡ được hoặc phản được
  a.hitAt = T; if (a.lastStack && T - a.lastStack < 14) return; a.lastStack = T;
  if (a.form === 2) { a.heat = Math.min(5, (a.heat || 0) + 1); a.ctx = Math.min(100, (a.ctx || 0) + 1.2); if (a.heat >= 3) burn(a, 2 + (a.heat > 4 ? 1 : 0), 3 + a.heat - 3); return; }
  if ((a.lau || 0) >= 3) return; a.lau = (a.lau || 0) + 1;
  if (a.lau === 3) { a.lauAt = T; a.laughT = 54; say('HA HA HA!', 50); laughFx(a); glare(foeOf(a)); burn(a, 5, 6); }
}
function laughFx(a) { const x = a.x, f = a.face; add(46, t => { for (let i = 0; i < 3; i++) { const k = t - i * 7; if (k < 0) continue; const y = GY - a.alt - 128 - i * 20 - k * .7, z = 15 + i * 4; g.globalAlpha = clamp((46 - t) / 12, 0, 1) * clamp(k / 3, 0, 1); g.font = `italic 800 ${z}px "Segoe UI",sans-serif`; g.textAlign = 'center'; const X = x + f * (16 + i * 20) + Math.sin(k / 3) * 2; g.fillStyle = OUT; g.fillText('HA', X + 2, y + 2); g.fillStyle = i % 2 ? '#fff6c0' : '#ffc24a'; g.fillText('HA', X, y); } g.textAlign = 'left'; g.globalAlpha = 1; }); }
function soak(a, d) { if (a.form === 1) a.ctx = Math.min(100, (a.ctx || 0) + d * .17); else a.ctx = Math.min(100, (a.ctx || 0) + d * .03); } // bị đánh thì thanh Giận đầy lên
function pulse(a) { // gọi mỗi khung: nấc cũ thì tan, dạng 2 cạn thanh Giận thì về dạng 1
  if (a.laughT > 0) a.laughT--; if (a.f0 !== a.form) { a.f0 = a.form; if (a.form === 2 && !(a.ctx > 0)) a.ctx = 100; }
  if (a.form === 1) { if (a.used && !a.away && FREE.includes(a.an) && !(a.brk > 0)) nextBall(a); if (a.lau === 3 && T - a.lauAt > 420 || a.lau && T - a.hitAt > 480) a.lau = 0; return; }
  if (a.heat && T - a.hitAt > 200 && T % 50 === 0) a.heat--;
  if (cut || ult || over) return; a.ctx = (a.ctx ?? 100) - .058 * (1 + (a.heat || 0) * .14);
  if (a.ctx <= 0) { a.ctx = 0; if (FREE.includes(a.an) && !(a.alt > 0)) calm(a); }
}
function calm(a) { // hết giận
  a.form = 1; a.heat = a.lau = 0; a.pose = { ...IDLES[1] }; theme(1, a.el || 0); a.play('idle'); say('Phù… Ha ha!', 60); whoosh(); const x = a.x; add(26, t => { const k = t / 26; g.globalAlpha = 1 - k; ring(x, GY - 70, 90 * (1 - k) + 8, 4, WIND); for (let i = 0; i < 10; i++) disc(x + Math.cos(i * .63 + k) * 80 * (1 - k), GY - 70 + Math.sin(i * .63 + k) * 80 * (1 - k), 3, i % 2 ? GOLD : EMBER); g.globalAlpha = 1; });
}
const chill = foe => !!foe && me.form === 1 && me.iceT > T && T % 3 === 0; // cầu băng: đối thủ mất một phần ba số nhịp
function parrySun(a, by, spec, isUlt) { // Eclipse Parry: cầu hút đòn rồi trả một tia nắng
  if (a.form !== 1 || a.an !== 'su' || !(a.wardT > T) || isUlt || spec[3] === 'burn') return false; a.wardT = 0; gotHit(a); a.back = Math.min(90, 34 + spec[0] * .3); a.ctx = Math.min(100, (a.ctx || 0) + 8);
  const [x, y] = orbAt(a); thud(.6); flash = Math.max(flash, 5); stop = 5; add(14, t => { const k = 1 - t / 14; for (let i = 0; i < 12; i++) { const n = i * .524 + t * .1; line(x + Math.cos(n) * 90 * k, y + Math.sin(n) * 70 * k, x + Math.cos(n) * (90 * k + 18), y + Math.sin(n) * (70 * k + 14), 3, i % 2 ? WHITE : GOLD); } ring(x, y, 60 * k + 6, 3, '#3a1608'); });
  a.face = by.x >= a.x ? 1 : -1; a.pose = { ...a.pose, x: 0 }; buf = null; a.play('sr'); say('Trả nắng nè!', 40); return true;
}
const orbAt = a => { if (!a.pose.orb) joints(a.pose, 1); const h = a.pose.orb; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
const tipAt = a => { if (!a.pose.tip) joints(a.pose, 2); const h = a.pose.tip; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
const ghostAt = (a, x) => ({ x, face: a.face, form: a.form, alt: 0 });
const hotk = a => a.form === 2 ? 1 + (a.heat || 0) * .04 : 1;

/* ================= dạng 1 ================= */
function touch(a, x, y) { // hiệu lực của quả cầu đang dùng khi chiêu trúng
  const tg = foeOf(a), el = a.el || 0; y = y ?? GY - 76 - (tg.alt || 0); x = tg.x;
  if (el === 0) burn(a, 3, 4);
  else if (el === 1) { a.en = Math.min(300, a.en + 8); zapSfx(); const sd = rnd(0, 99); add(16, t => { if (t < 5) return; lowres(q => zig(q, x + 40 * Math.sin(sd), -20, tg.x, GY - 20, sd + (t >> 1), 7 * (1 - (t - 5) / 11) + 1, PAL.volt, 34)); }, t => { if (t === 5) { strike(ghostAt(a, tg.x), [14, 60, 0, 'soft', 1], 'burst'); shake = Math.max(shake, 7); } }); }
  else { a.iceT = T + 80; const S = Array.from({ length: 7 }, (_, i) => [(i - 3) * 9 + rnd(-3, 3), rnd(14, 30)]); add(80, t => { const k = Math.min(1, t / 5) * clamp((80 - t) / 10, 0, 1), Y = GY - (tg.alt || 0); lowres(q => { for (const [dx, h] of S) for (const [w, c, m] of [[7, PAL.ice[4], 1.12], [5, PAL.ice[2], 1], [2, '#ffffff', .8]]) poly(q, [[tg.x + dx - w, Y + 3], [tg.x + dx * 1.25, Y - h * k * m], [tg.x + dx + w, Y + 3]], c); }, .9); for (let i = 0; i < 5; i++) { const q = (t + i * 15) % 40; g.globalAlpha = k * (1 - q / 40); disc(tg.x + Math.sin(i * 2 + t / 12) * 26, Y - 20 - i * 18 + q * .5, 2, '#eafcff'); } g.globalAlpha = 1; }); }
}
function nextBall(a) { // chiêu xong, cầu đã về tay: đổi sang quả kế tiếp
  a.used = 0; a.el = ((a.el || 0) + 1) % 3; if (a === me && a.form === 1) theme(1, a.el); a.pose.orb = null; const el = a.el, nm = EL_NAME[el]; add(18, t => { const [x, y] = orbAt(a), k = t / 18; g.globalAlpha = 1 - k; ring(x, y, 10 + 22 * k, Math.max(1, 5 - t / 4), RAMP[el][3]); ring(x, y, 6 + 12 * k, 2, '#ffffff'); g.globalAlpha = 1; });
  add(34, t => { g.globalAlpha = clamp((34 - t) / 10, 0, 1); g.font = '800 11px "Segoe UI",sans-serif'; g.textAlign = 'center'; const y = GY - a.alt - 140 - t * .3; g.fillStyle = OUT; g.fillText(nm, a.x + 1, y + 1); g.fillStyle = RAMP[el][4]; g.fillText(nm, a.x, y); g.textAlign = 'left'; g.globalAlpha = 1; });
}
// cầu bay: chạy theo path(t) -> [x, y], trúng một lần lượt đi, một lần lượt về rồi về tay
function flyBall(a, path, life, events) { const heat = a.lau || 0, el = a.el || 0; a.used = 1; let tr = []; a.away = 1; add(life, t => { tr.forEach(([x, y], i) => { g.globalAlpha = i / tr.length * .45; disc(x, y, 3 + i * .7, RAMP[el][3]); }); g.globalAlpha = 1; const p = path(t); orb(p[0], p[1], 9, heat, el); }, t => { const p = path(t); tr.push(p); if (tr.length > 8) tr.shift(); events(t, p); if (t >= life - 1) { a.away = 0; sparks(p[0], p[1], GOLD, 5); } }); }
KIT.toss = a => { // Sun Toss
  const f = a.face, [x0, y0] = orbAt(a), tg = foeOf(a), REACHT = 330, OUTT = 20; whoosh(); let turnAt = OUTT, xT = x0 + REACHT * f, hit1 = 0, hit2 = 0; if (a.lau >= 1) embers(x0, y0, 6, f);
  flyBall(a, t => { if (t <= turnAt) return [lerp(x0, x0 + REACHT * f, t / OUTT), y0]; const k = clamp((t - turnAt) / (50 - turnAt), 0, 1), [hx, hy] = orbAt(a); return [lerp(xT, hx, k), lerp(y0, hy, k) - Math.sin(k * 3.14) * 62]; }, 51, (t, [x, y]) => {
    const near = Math.abs(tg.x - x) < 36 && Math.abs(y - (GY - 76 - (tg.alt || 0))) < 76 && tg.hp > 0 && tg.an !== 'dash';
    if (t <= turnAt && !hit1 && near) { hit1 = 1; turnAt = t; xT = x; if (strike(ghostAt(a, x - 40 * f), [44, 130, 6, 0], 'shot')) touch(a); hitMark(x, y, 50, f, PNOW()); } else if (t === turnAt && !hit1) xT = x;
    if (t > turnAt + 6 && !hit1 && !hit2 && near) { hit2 = 1; strike(ghostAt(a, x + 40 * f), [26, 130, -4, 0, 1], 'shot'); } });
};
KIT.bounce = a => { // Bounce Ball: ba lần nảy, mỗi lần xa hơn
  const f = a.face, [x0, y0] = orbAt(a), tg = foeOf(a), N = [[0, 6, 40, 0], [6, 22, 135, 56], [22, 38, 230, 46]]; whoosh();
  flyBall(a, t => { if (t < 38) { let p = [x0, y0]; for (const [a0, a1, d, h] of N) if (t >= a0) { const k = (t - a0) / (a1 - a0), d0 = a0 ? a0 === 6 ? 40 : 135 : 0; p = a0 ? [x0 + f * lerp(d0, d, k), GY - 9 - Math.sin(k * 3.14) * h] : [x0 + f * 40 * k, lerp(y0, GY - 9, k)]; } return p; } const k = clamp((t - 38) / 17, 0, 1), [hx, hy] = orbAt(a); return [lerp(x0 + 230 * f, hx, k), lerp(GY - 9, hy, k) - Math.sin(k * 3.14) * 80]; }, 56, (t, [x]) => {
    const n = [6, 22, 38].indexOf(t); if (n < 0) return; thud(.3); dust(x, GY, 5, 0, 6); shake = Math.max(shake, 5); add(16, u => { const k = u / 16; g.globalAlpha = 1 - k; ring(x, GY - 6, 12 + 46 * k, Math.max(1, 6 - u / 3), n % 2 ? WHITE : GOLD); g.globalAlpha = 1; }, null, 1);
    if (strike(ghostAt(a, x - 50 * f), n < 2 ? [15, 108, 1, 0] : [24, 116, 6, 'down'], 'shot') && !a.bn) { a.bn = 1; touch(a); } if (n === 2) a.bn = 0; });
};
KIT.pop = a => { // Flash Pop
  a.used = 1; const EP = PNOW(), f = a.face, [x, y] = orbAt(a); a.away = 1; add(34, () => { }, t => { if (t >= 33) a.away = 0; }); flash = Math.max(flash, 11); zapSfx(); thud(.7); shake = Math.max(shake, 12);
  add(22, t => lowres(q => { const k = t / 22, u = ease(Math.min(1, (t + 1) / 6)); for (let i = 0; i < 18; i++) shard(q, x + Math.cos(i * .349) * 60 * u, y + Math.sin(i * .349) * 60 * u, (60 + hash(i) * 60) * (1 - k), 7 * (1 - k), i * .349, i % 2 ? '#ffffff' : EP[2]); if (k < .6) for (const [r, c] of [[1.15, EP[3]], [1, EP[2]], [.7, EP[1]], [.45, '#ffffff']]) poly(q, blob(x, y, 62 * u * r * (1 - k * 1.2), .25, t + r * 9, 20), c); }));
  if (strike(ghostAt(a, a.x), [40, 178, 5, 'stun'], 'burst')) { glare(foeOf(a)); touch(a); } a.slide = -8 * f; };
KIT.ward = a => { a.wardT = T + 28; add(28, t => { if (a.an !== 'su') return; const [x, y] = orbAt(a), k = pop(t, 28); g.globalAlpha = .9 * k; disc(x, y, 21, '#1a0c10'); ring(x, y, 23 + Math.sin(t / 2) * 1.5, 3, GOLD); for (let i = 0; i < 10; i++) { const n = i * .628 + t * .06; line(x + Math.cos(n) * 24, y + Math.sin(n) * 24, x + Math.cos(n) * (32 + i % 2 * 7), y + Math.sin(n) * (32 + i % 2 * 7), 2, i % 2 ? WHITE : EMBER); } g.globalAlpha = 1; }); hum(); }; // nhật thực: cầu tối lại, viền sáng
KIT.beam = a => { a.used = 1; const EP = PNOW(), f = a.face, [x, y] = orbAt(a), tg = foeOf(a); whoosh(); zapSfx(); shake = Math.max(shake, 10); add(18, t => lowres(q => laser(q, x, y, x + f * 520, GY - 74 - (tg.alt || 0) * .6, 15 * (1 - t / 18), t, EP))); if (strike(a, [a.back || 40, 560, 12, 'launch'], 'shot')) touch(a); };
KIT.flare = a => { // Solar Flare: cười, khoá chỗ địch đứng, cột nắng giáng xuống
  const tg = foeOf(a), n = a.lau || 0, el = a.el || 0, EP = ELP[el]; let x = tg.x; a.lau = 0; a.used = 1; a.laughT = 80; laughFx(a); dark = 60;
  add(70, t => { if (t < 18) { const k = t / 18; g.globalAlpha = .25 + k * .5; g.fillStyle = GOLD; g.beginPath(); g.ellipse(x, GY + 2, 64 * (1.5 - k * .5), 9, 0, 0, 6.284); g.fill(); line(x, -20, x, GY, 1 + k * 5, WHITE); g.globalAlpha = 1; return; }
    const w = (46 + n * 8) * Math.min(1, (t - 17) / 4) * (1 - clamp((t - 56) / 13, 0, 1)); if (w > 1) lowres(q => { sunPillar(q, x, w, t, GY + 2, -40, EP); if (el === 1) for (let i = 0; i < 4; i++) zig(q, x + (i - 1.5) * w * .8, -20, x + (i - 1.5) * w * 1.1, GY, i + (t >> 1), 6, EP, 40); if (el === 2) for (let i = 0; i < 9; i++) { const X = x + (i - 4) * w * .42, hh = (40 + hash(i) * 60) * Math.min(1, (t - 17) / 6); for (const [k, c] of [[1.2, EP[4]], [1, EP[2]], [.5, '#ffffff']]) poly(q, [[X - 13 * k, GY + 3], [X + (i - 4) * 5, GY - hh * k], [X + 13 * k, GY + 3]], c); } for (let i = 0; i < 4; i++) { const y = ((i * 120 + t * 24) % 500) - 40; q.strokeStyle = i % 2 ? '#ffffff' : EP[2]; q.lineWidth = 7; q.beginPath(); q.ellipse(x, y, w * 1.35, 16, 0, 0, 3.14); q.stroke(); } }); },
    t => { if (t < 12) x = tg.x; if (t === 18) { flash = Math.max(flash, 13); shake = 26; thud(1); crack(x, true, GOLD); } if (t > 18 && t < 58) { shake = Math.max(shake, 8); if ((t - 20) % 8 === 0 && t < 52) strike(ghostAt(a, x), [15, 78 + n * 8, 0, 'soft', 1], 'burst'); }
      if (t === 56 && strike(ghostAt(a, x), [66 + n * 8, 84 + n * 8, 8, 'launch', 1], 'burst')) { blast(x, GY - 60, 110, EP); a.used = 0; touch(a); a.used = 1; burn(a, 5 + n, 4 + n * 3); } }); };
KIT.kickBall = a => { const f = a.face, x0 = a.x + 44 * f, y0 = GY - a.alt - 56, h = a.lau || 0, el = a.el || 0; a.away = 1; add(18, t => { const k = t / 18, [hx, hy] = orbAt(a); orb(k < .5 ? x0 + f * 60 * Math.sin(k * 3.14) : lerp(x0 + f * 60, hx, k * 2 - 1), k < .5 ? y0 - 40 * k : lerp(y0 - 20, hy, k * 2 - 1), 9, h, el); }, t => { if (t >= 17) a.away = 0; }); };
KIT.slam = a => { const x = a.x + 50 * a.face; thud(.5); dust(x, GY, 8, 0, 8); embers(x, GY - 30, 8, a.face); };

/* ================= dạng 2 ================= */
KIT.ray = a => { const [x, y] = tipAt(a), f = a.face; whoosh(); add(10, t => { g.globalAlpha = 1 - t / 10; line(x - f * 120, y, x + f * (30 + t * 8), y, Math.max(1, 9 - t), GOLD); line(x - f * 90, y, x + f * (20 + t * 8), y, Math.max(1, 4 - t / 3), WHITE); g.globalAlpha = 1; }); };
KIT.sweep = a => { const x = a.x + 30 * a.face, f = a.face; add(14, t => { const k = t / 14; g.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) flame(x + f * (i * 18 * (.4 + k)), GY + 2, 34 * (1 - k) + 6, 14, i * 3 + t, 1 - k); g.globalAlpha = 1; }, null, 1); };
KIT.pierce = a => { // Piercing Ray
  const f = a.face, [x, y] = tipAt(a), x0 = a.x + 20 * f, tg = foeOf(a), yy = GY - 82 - a.alt; zapSfx(); whoosh(); flash = Math.max(flash, 5); shake = Math.max(shake, 14); a.slide = 9 * f;
  add(18, t => lowres(q => { const w = 13 * (1 - t / 18); laser(q, x0, yy, x0 + f * 430, yy, w, t, PAL.sun); for (let i = 0; i < 3; i++) { const d = 90 + i * 110 + t * 6; q.strokeStyle = i % 2 ? '#ffffff' : '#ffe07a'; q.lineWidth = 5 * (1 - t / 18) + 1; q.beginPath(); q.ellipse(x0 + f * d, yy, 8, 34 * (1 - t / 24), 0, 0, 6.284); q.stroke(); } }));
  if (strike(a, [74, 440, 10, 'down'], 'shot')) { hitMark(tg.x, yy, 80, f, PNOW()); embers(tg.x, yy, 14, f); } };
KIT.dawn = a => { // Dawn Dash: lướt xuyên qua
  const tg = foeOf(a), f = a.face, from = a.x, d = (tg.x - a.x) * f, thru = d > -20 && d < 380 && tg.hp > 0; let to = thru ? tg.x + 84 * f : a.x + 270 * f; if (to < 70 || to > W - 70) to = thru ? clamp(to, 70, W - 70) : clamp(to, 70, W - 70); const y = GY - 72 - a.alt; whoosh(); afterImage(a, 20); a.dawnTo = to; a.thru = thru;
  add(20, t => lowres(q => { const k = Math.min(1, t / 7), v = 1 - clamp((t - 7) / 13, 0, 1), xx = lerp(from, to, k), xb = lerp(from, to, clamp((t - 6) / 13, 0, 1)); laser(q, xb, y, xx, y, 16 * v + 1, t, PAL.sun); if (t < 9) poly(q, blob(xx, y, 26, .3, t, 16), '#ffffff'); }), t => { if (t === 4 && thru) strike(a, [22, 420, 0, 'soft', 1], 'burst'); if (t === 8) a.x = to; }); };
KIT.turn = a => { const tg = foeOf(a); if (a.dawnTo !== undefined) a.x = a.dawnTo; a.dawnTo = undefined; if (Math.abs(tg.x - a.x) < 240) a.face = tg.x >= a.x ? 1 : -1; sparks(a.x, GY - 80, WHITE, 10); };
KIT.back = a => { const f = a.face, tg = foeOf(a); const x = a.x + 46 * f, y = GY - 80 - a.alt; add(12, t => { g.globalAlpha = 1 - t / 12; crescent(x, y, 54 + t * 3, fwd(f, 0), 15, GOLD, '#fffbe0', WHITE); g.globalAlpha = 1; }); if (strike(a, [58, 190, 10, 'launch'], 'burst')) fling(tg, 6 * f, 9, { bounces: 1 }); };
KIT.leap = a => { a.vy = 11.4; dust(a.x, GY, 10, 0, 8); whoosh(); };
KIT.helios = a => { // Helios Strike
  const tg = foeOf(a), [x0, y0] = handAt(a), x1 = Math.abs(tg.x - a.x) < 420 && tg.hp > 0 ? tg.x : a.x + 220 * a.face, y1 = GY - 18, N = 11, an = Math.atan2(y1 - y0, x1 - x0); a.away = 1; whoosh(); if (a.vy < 2) a.vy = 2; const h = (a.heat || 0) >= 3;
  add(96, t => { if (t <= N) { const k = t / N, x = lerp(x0, x1, k), y = lerp(y0, y1, k); lowres(q => { for (let i = 0; i < 9; i++) poly(q, blob(x - Math.cos(an) * i * 15, y - Math.sin(an) * i * 15, 20 - i * 2, .4, t + i * 3, 12), PAL.sun[Math.min(4, 1 + (i >> 1))]); }); spearAt(x, y, an, h); } else if (t < 60) spearAt(x1, y1 - 34, an, h); else { const k = ease((t - 60) / 20), [hx, hy] = handAt(a); if (t < 80) { line(x1, y1 - 30, hx, hy, 3, GOLD); spearAt(lerp(x1, hx, k), lerp(y1 - 34, hy, k), an + k * 5, h); } } },
    t => { if (t === N) { blast(x1, GY - 40, 105, PAL.sun); strike(ghostAt(a, x1), [80, 132, 6, 'launch', 1], 'burst') && fling(tg, 3 * a.face, 12, { bounces: 1 }); for (let j = 0; j < 2; j++) { const s = j ? 1 : -1; add(26, u => { const k = u / 26; for (let i = 0; i < 4; i++) flame(x1 + s * (20 + k * 190 - i * 14), GY + 3, 60 * (1 - k) + 8, 18, i * 5 + u, 1 - k); }, null, 1); } } if (t >= 78 || !(a.an === 'wu')) a.away = t >= 78 || a.an !== 'wu' && t > N ? 0 : a.away; }); };
function spearAt(x, y, an, hot) { const sm = g.imageSmoothingEnabled, d = 90 - an / R; g.save(); g.translate(Math.round(x), Math.round(y)); BODY.prop(g, 2, 'axe', 'palm', d); if (hot) BODY.prop(g, 2, 'rune', 'palm', d); g.restore(); g.imageSmoothingEnabled = sm; } // giáo rời tay; an: góc màn hình, 0 = sang phải
KIT.spear = a => { // Sunspear Throw: bay hết tầm, xuyên thấu, rồi quay về theo tia nắng
  const f = a.face, [x0, y0] = handAt(a), y = GY - 84 - a.alt, tg = foeOf(a), h = (a.heat || 0) >= 3; a.away = 1; whoosh(); zapSfx(); shake = Math.max(shake, 12); let n = 0, m = 0; const S = a.spr = { back: 0, x: x0, y };
  add(70, t => { if (S.done) return; const an = S.back ? Math.atan2(S.y - handAt(a)[1], S.x - handAt(a)[0]) : f > 0 ? 0 : Math.PI; lowres(q => { if (!S.back) laser(q, S.x - f * 190, y, S.x + f * 40, y, 9, t, PAL.sun); else laser(q, S.x, S.y, ...handAt(a), 5, t, PAL.sun); }); spearAt(S.x, S.y, an, h); },
    t => { if (S.done) return; if (!S.back) { S.x += 27 * f; if (Math.abs(tg.x - S.x) < 60 && n < 1) { n++; strike(ghostAt(a, S.x - 40 * f), [62, 150, 3, 0], 'shot'); } if (n && n < 4 && t % 4 === 0 && Math.abs(tg.x - S.x) < 150) { n++; strike(ghostAt(a, tg.x), [12, 200, 0, 'soft', 1], 'shot'); } if (t > 24) S.x -= 26 * f; }
      else { S.k++; const [hx, hy] = handAt(a), k = clamp(S.k / 10, 0, 1); S.x = lerp(S.x0, hx, k * k); S.y = lerp(y, hy, k * k); if (!m && Math.abs(tg.x - S.x) < 50 && tg.hp > 0) { m = 1; if (strike(ghostAt(a, S.x + 40 * f), [52, 140, -8, 'launch', 1], 'shot')) burn(a, 4, 5); } if (k >= 1) { S.done = 1; a.away = 0; sparks(hx, hy, WHITE, 10); thud(.4); } }
      if (t >= 69 || !['i'].includes(a.an)) { S.done = 1; a.away = 0; } }); };
KIT.recall = a => { const S = a.spr; if (S && !S.done) { S.back = 1; S.k = 0; S.x0 = S.x; whoosh(); } };
