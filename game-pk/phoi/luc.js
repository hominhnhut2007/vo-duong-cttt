// Đồ vẽ chung cho hiệu ứng (lớp pixel to, vụ nổ, cột sáng) và luật riêng của Phôi.
const KIT = {}, BIG = ['wu', 'i'];
const LOC = document.createElement('canvas'); LOC.width = W / 2; LOC.height = H / 2; const LOX = LOC.getContext('2d');
function lowres(paint, al = 1) { LOX.setTransform(1, 0, 0, 1, 0, 0); LOX.globalAlpha = 1; LOX.clearRect(0, 0, W / 2, H / 2); LOX.setTransform(.5, 0, 0, .5, 0, 0); LOX.save(); paint(LOX); LOX.restore(); const sm = g.imageSmoothingEnabled; g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.drawImage(LOC, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore(); g.imageSmoothingEnabled = sm; }
const poly = (q, P, c) => { q.fillStyle = c; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); };
const dot = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, Math.max(.5, r), 0, 6.284); q.fill(); };
const shard = (q, x, y, L, w, a, c) => { const ca = Math.cos(a), sa = Math.sin(a); poly(q, [[x - ca * L, y - sa * L], [x - sa * w, y + ca * w], [x + ca * L, y + sa * L], [x + sa * w, y - ca * w]], c); };
const blob = (x, y, r, amp, s, n = 26, sq = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.284, z = r * (1 + (hash(i * 1.7 + s) - .5) * amp * 1.6); return [x + Math.cos(a) * z, y + Math.sin(a) * z * sq]; });
function zig(q, x0, y0, x1, y1, s, w, C, amp = 18) { const n = 7, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, P = [[x0, y0]]; for (let i = 1; i < n; i++) { const u = i / n, k = (hash(s * 7.3 + i) - .5) * 2 * amp; P.push([x0 + dx * u - dy / L * k, y0 + dy * u + dx / L * k]); } P.push([x1, y1]); for (const [c, k] of [[C[3], w + 4], [C[1], w], ['#ffffff', w * .4]]) { q.strokeStyle = c; q.lineWidth = k; q.lineJoin = 'miter'; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); } }
// bảng màu nổ: từ lõi trắng ra viền tối
const PAL = { sun: ['#ffffff', '#fff6d8', '#ffd060', '#ff8a24', '#c8441a', '#2c100a'], dat: ['#fff0d8', '#f4c88c', '#d8954a', '#a8602c', '#5e3420', '#1e1210'] }, PNOW = () => me.form === 1 ? PAL.dat : PAL.sun;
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

/* ---------- Nhiệt lò (ctx): đánh trúng, bị đánh, Vỏ Khuôn đỡ được đều làm lò nóng lên; đầy thì J+K ---------- */
const ghostAt = (a, x) => ({ x, face: a.face, form: a.form, alt: 0 }), XUONG = 480; // Xưởng Đúc kéo dài 480 khung = 8 giây
const nap = (a, n) => { if (a.form === 1) a.ctx = Math.min(100, (a.ctx || 0) + n); };
/* ---------- Vỏ Khuôn (vo): sáu tấm khuôn đất quanh người. Đòn tới bị chặn trước khi tính sát thương, Phôi không khựng, vẫn đi và đánh bình thường ---------- */
const VO_R = 58, tamVo = a => [a.x + (a.pose.x || 0) * SPRK * a.face, GY - a.alt - 62];
function batVo(a) { // W+I: bật, tắt, không tốn gì
  if (cut || ult || over || a.hp <= 0 || ['hit', 'launch', 'down', 'lose', 'win'].includes(a.an) && !a.vo) return; if (!a.vo && a.voVo > T) return say('Vỏ đang nung lại', 30);
  a.vo = a.vo ? 0 : 1; a.voT = T; whoosh(); thud(.25); say(a.vo ? 'Vỏ Khuôn: BẬT' : 'Vỏ Khuôn: TẮT', 36); if (a.an === 'idle') { a.t = 0; }
}
function chanVo(a, by, spec, isUlt) { // trả true: đòn bị vô hiệu
  if (!a.vo || spec[3] === 'burn') return false; if (isUlt) { voVo(a); return false; } // tuyệt kỹ phá được vỏ
  const v = foeOf(a), [cx, cy] = tamVo(a), xa = Math.abs(v.x - a.x) > 175, s = by.x >= a.x || v.x >= a.x && by.x === a.x ? 1 : -1, dir = xa ? (v.x >= a.x ? 1 : -1) : s; let vy = cy + rnd(-18, 14);
  if (!xa && v.pose && v.pose.hand) vy = clamp(GY - (v.alt || 0) + v.pose.hand[1] * SPRK, cy - 40, cy + 34); const an = Math.atan2(vy - cy, Math.sqrt(Math.max(1, VO_R ** 2 - (vy - cy) ** 2)) * dir); nap(a, .8); if (a.voCh === T) return true; a.voCh = T; gonVo(a, an); if (xa) treoDan(a, an); return true;
}
function gonVo(a, an) { // chỗ chạm: tấm khuôn sáng lên, vân nứt loang ra
  thud(.18); const sd = rnd(0, 99); add(20, t => { const [cx, cy] = tamVo(a), k = t / 20, x = cx + Math.cos(an) * VO_R, y = cy + Math.sin(an) * VO_R; lowres(q => { q.globalAlpha = 1 - k; for (let r = 0; r < 3; r++) { const R = 8 + k * 30 - r * 8; if (R < 3) continue; q.strokeStyle = r % 2 ? '#fff0d8' : '#54c8a8'; q.lineWidth = 4 - r; q.beginPath(); for (let i = 0; i <= 6; i++) { const b = i * 1.047 + an; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(b) * R * .55, y + Math.sin(b) * R); } q.stroke(); } for (let i = 0; i < 5; i++) { const b = an + 1.57 + (hash(sd + i) - .5) * 2.6 + (i % 2 ? 3.14 : 0); shard(q, x + Math.cos(b) * (6 + k * 26), y + Math.sin(b) * (6 + k * 26), 7 * (1 - k) + 1, 2, b, i % 2 ? '#a8f0d8' : '#e8b070'); } q.globalAlpha = 1; }); });
}
function treoDan(a, an) { add(24, t => { const [cx, cy] = tamVo(a), x = cx + Math.cos(an) * (VO_R + 12), y = cy + Math.sin(an) * (VO_R + 12), k = t < 16 ? 1 : 1 - (t - 16) / 8; lowres(q => { q.globalAlpha = k; for (let i = 0; i < 7; i++) { const b = i * .9 + t * .02; shard(q, x + Math.cos(b) * (7 + Math.sin(t / 2 + i) * 1.5), y + Math.sin(b) * 7, 5, 2, b, i % 2 ? '#fff0d8' : '#54c8a8'); } dot(q, x, y, 5 + Math.sin(t) * .8, '#a8f0d8'); q.globalAlpha = 1; }); }); } // đạn không theo khung chung: mảnh đạn lơ lửng ngoài vỏ 0,4 giây rồi tan
function voVo(a) { a.vo = 0; a.voVo = T + 300; const [cx, cy] = tamVo(a); thud(1); say('Vỏ Khuôn vỡ!', 50); add(30, t => lowres(q => { for (let i = 0; i < 16; i++) { const b = i * .393, d = VO_R + t * 4; shard(q, cx + Math.cos(b) * d, cy + Math.sin(b) * d + t * t * .16, 13 * (1 - t / 30), 6 * (1 - t / 30), b + t * .2, i % 2 ? '#a89c90' : '#54c8a8'); } })); }
function voVe(a) { // sáu tấm khuôn trong mờ xoay chậm, hở khe
  if (cut || !a.vo && T - (a.voT || -99) > 12 || ['lose'].includes(a.an)) return; const k = a.vo ? clamp((T - a.voT) / 10, 0, 1) : 1 - (T - a.voT) / 12, [cx, cy] = tamVo(a), R0 = VO_R * (a.vo ? 1.5 - .5 * ease(k) : 1 + .3 * (1 - k)), w = T * .012;
  lowres(q => { q.globalAlpha = .07 * k; dot(q, cx, cy, R0, '#54c8a8'); for (let i = 0; i < 6; i++) { const b = w + i * 1.047, h = Math.sin(T / 9 + i * 1.7) * 1.6, P = []; for (const [d, r] of [[-.42, 0], [-.2, 3], [.2, 3], [.42, 0]]) P.push([cx + Math.cos(b + d) * (R0 + r + h), cy + Math.sin(b + d) * (R0 + r + h)]); for (const d of [.42, 0, -.42]) P.push([cx + Math.cos(b + d) * (R0 - 5 + h), cy + Math.sin(b + d) * (R0 - 5 + h)]); q.globalAlpha = (.34 + .14 * Math.sin(T / 11 + i * 2)) * k; poly(q, P, i % 2 ? '#e8c8a0' : '#8fdcc4'); q.globalAlpha = .75 * k; q.strokeStyle = '#d8fff0'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(...P[0]); q.lineTo(...P[1]); q.lineTo(...P[2]); q.lineTo(...P[3]); q.stroke(); } q.globalAlpha = 1; });
}
function pulse(a) { // gọi mỗi khung: đồng hồ Xưởng Đúc, đạn khựng trước vỏ
  if (a.voCham !== undefined && a.voCham !== null) { gonVo(a, a.voCham); nap(a, .8); a.voCham = null; }
  if (a.form !== 2 || cut || ult) return; if (over || a.hp <= 0 || dm.hp <= 0) { dm.ducT = 0; return; }
  if (a.duc > 0) { a.duc--; a.ctx = a.duc / XUONG * 100; dm.ducT = Math.max(2, a.duc); dm.nhuom = 'rgba(196,112,52,.42)'; dm.nhuomT = 2; } // địch bị đúc cứng: khoá mọi phím, xem ducT ở dau/arena.js
  if (a.duc <= 0 && FREE.includes(a.an)) veDang1(a);
}
function veDang1(a, im) { // hết giờ hoặc sau tuyệt kỹ: mở khuôn, trả phím cho địch
  dm.ducT = 0; a.duc = 0; a.form = 1; a.ctx = 0; theme(1); a.pose = { ...IDLES[1] }; a.play('idle'); buttons(); if (im) return; say('Nguội rồi.', 50); thud(.7); flash = Math.max(flash, 9); voNen();
}
