/* Hiệu ứng riêng của KhoaX dạng 2 (Vũ Trụ): lửa xanh, trăng khuyết tím, hố đen, bụi sao, thiên thạch. Vẽ theo ô 2 điểm ảnh cho hợp nét pixel của người.
 * Đòn thường chỉ có một lưỡi trăng mảnh và ít bụi sao; hiệu ứng lớn dành cho chưởng. */
const hcell = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x / 2) * 2 - (s >> 1), Math.round(y / 2) * 2 - (s >> 1), s, s); };
function oval(x, y, rx, ry, s, c, a0 = 0, a1 = 6.283, rot = 0) { const n = Math.max(6, Math.ceil(Math.max(rx, ry) * Math.abs(a1 - a0) / 2)), cr = Math.cos(rot), sr = Math.sin(rot); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry; hcell(x + u * cr - v * sr, y + u * sr + v * cr, s, c); } }
function poly(p, c) { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
const LUA = [FG.d, FG.g, FG.l, FG.y], CAM = ['#5a1206', '#d2430e', '#ff8a24', '#ffe08a']; // lửa xanh; lửa cam của thiên thạch
// một lưỡi lửa: gốc (x, y), cao h, rộng w, ngả theo ang (0 là thẳng lên); ngọn uốn theo thời gian
function lick(x, y, h, w, t, seed = 0, ang = 0, C = LUA) {
  if (h < 2) return; const s = Math.sin(t * .23 + seed) * w * .55, b = Math.sin(t * .31 + seed * 1.7) * w * .3, c = Math.cos(ang), q = Math.sin(ang), at = (u, v) => [x + u * c + v * q, y + u * q - v * c];
  for (const [k, col] of [[1.28, C[0]], [1, C[1]], [.7, C[2]], [.38, C[3]]]) poly([at(-w * .5 * k, 0), at(-w * .56 * k + b * .4, h * .28 * k), at(-w * .26 * k + b, h * .62 * k), at(s, h * k), at(w * .2 * k + b, h * .56 * k), at(w * .52 * k + b * .4, h * .24 * k), at(w * .46 * k, 0), at(0, -w * .22 * k)], col);
}
function spark4(x, y, r, c = '#ffffff') { poly([[x - r, y], [x - r * .16, y - r * .16], [x, y - r], [x + r * .16, y - r * .16], [x + r, y], [x + r * .16, y + r * .16], [x, y + r], [x - r * .16, y + r * .16]], c); }
function stardust(x, y, n, r = 40, dx = 0, dy = -.2, life = 28) { const p = Array.from({ length: n }, (_, i) => [rnd(0, 6.283), rnd(.3, 1), rnd(1.4, 3), i % 5 === 0]); add(life, t => { const k = ease(t / life); for (const [i, [a, v, s, b]] of p.entries()) { const X = x + (Math.cos(a) + dx) * r * v * k, Y = y + (Math.sin(a) + dy) * r * v * k; g.globalAlpha = (1 - t / life) * (Math.sin(t * .7 + i * 2) > -.4 ? 1 : .35); if (b) spark4(X, Y, s * 2, HC.w); else hcell(X, Y, s > 2.3 ? 3 : 2, i % 3 ? HC.l : i % 2 ? HC.w : HC.p); } g.globalAlpha = 1; }); }
// lưỡi trăng khuyết: tâm (x, y), bán kính r, quay về hướng ang, dày th. Ngoài trắng, trong tím, đuôi loãng dần
function moon(x, y, r, ang, th, al = 1, span = 1.5) {
  const A = g.globalAlpha, arc = (R0, sp, off) => Array.from({ length: 21 }, (_, i) => { const u = i / 20 * 2 - 1, a = ang + u * sp; return [x + Math.cos(a) * R0 - Math.cos(ang) * off * (1 - u * u), y + Math.sin(a) * R0 - Math.sin(ang) * off * (1 - u * u)]; });
  for (const [k, c, o] of [[1.5, HC.m, .4], [1.15, HC.g, .75], [.7, '#8fa8ff', .85], [.38, HC.w, 1]]) { g.globalAlpha = A * al * o; poly([...arc(r, span, 0), ...arc(r, span * .98, th * k).reverse()], c); } g.globalAlpha = A;
}
// nét trăng quét theo tay: từ góc a0 tới a1 quanh vai (độ, 0 là trước mặt, âm là lên)
function moonArc(a, a0, a1, r, th = 9, cy0 = 78, life = 12) {
  const f = a.face, pt = (u, R0) => { const an = lerp(a0, a1, u) * R; return [a.x + 8 * f + f * Math.cos(an) * R0, GY - a.alt - cy0 * SHRINK + Math.sin(an) * R0 * .86]; };
  add(life, t => { const hd = ease(Math.min(1, (t + 1) / 4)), tl = clamp((t - 2) / (life - 3), 0, 1) * hd; if (hd - tl < .03) return; const band = (k, c, o) => { const P = [], Q = []; for (let i = 0; i <= 16; i++) { const u = lerp(tl, hd, i / 16), w = th * k * Math.min(1, (hd - tl) * 1.8) * Math.sin(Math.min(1, i / 16 * .88 + .1) * Math.PI) ** .9; P.push(pt(u, r)); Q.unshift(pt(u, r - w)); } g.globalAlpha = o * (1 - t / life * .5); poly([...P, ...Q], c); }; band(1.7, HC.m, .4); band(1.2, HC.g, .85); band(.7, '#8fa8ff', .9); band(.35, HC.w, 1); g.globalAlpha = 1; }, t => { if (t === 3) { const [x, y] = pt(1, r - 4); stardust(x, y, 5, 18, 0, 0, 16); } });
}
// nổ chùm sao: lõi trắng, vạch tím bắn toả tròn
function starburst(x, y, r, n = 18, C = [HC.g, HC.l, HC.w], core = 1) {
  const p = Array.from({ length: n }, (_, i) => [i / n * 6.283 + rnd(-.12, .12), rnd(.45, 1.1), rnd(.12, .3)]);
  add(20, t => { const k = ease((t + 2) / 22), fade = clamp((20 - t) / 9, 0, 1); if (t < 7) { g.globalAlpha = 1 - t / 8; disc(x, y, r * .42 * core * (1 - t / 9), C[0]); disc(x, y, r * .28 * core * (1 - t / 8), C[2]); } g.globalAlpha = fade; for (const [i, [a, v, l]] of p.entries()) { const r1 = r * v * k, r0 = r1 * (1 - l) - r * .04; line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, i % 3 ? 3 : 4.5, C[0]); line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, 1.5, i % 2 ? C[1] : C[2]); } g.globalAlpha = 1; });
}
// hố đen nhìn nghiêng treo trên đầu: đĩa xoáy tím, sét chạy quanh
function voidEye(x, y, rx, t, al = 1, C = ['#1c0c46', '#4a24b4', '#8b4ff5', '#d9b8ff']) {
  if (rx < 4 || al <= 0) return; const A = g.globalAlpha, ry = rx * .27; g.globalAlpha = A * al * .55; g.fillStyle = C[0]; g.beginPath(); g.ellipse(x, y, rx * 1.18, ry * 1.25, 0, 0, 6.283); g.fill();
  for (let j = 0; j < 5; j++) for (let k = 0; k < 2; k++) { const P = [], Q = [], s0 = j * 1.257 + t * .07 + k * .5; for (let i = 0; i <= 14; i++) { const u = i / 14, an = s0 + u * 2.3, q = lerp(1.08, .5, u) - k * .08, w = (1 - k * .5) * .075 * Math.sin(u * Math.PI) + .006; P.push([x + Math.cos(an) * rx * (q + w), y + Math.sin(an) * ry * (q + w)]); Q.unshift([x + Math.cos(an) * rx * (q - w), y + Math.sin(an) * ry * (q - w)]); } g.globalAlpha = A * al * (k ? .95 : .8); poly([...P, ...Q], k ? C[3] : j % 2 ? C[1] : C[2]); }
  g.globalAlpha = A * al; g.fillStyle = '#030108'; g.beginPath(); g.ellipse(x, y, rx * .5, ry * .52, 0, 0, 6.283); g.fill(); oval(x, y, rx * .5, ry * .52, 2, C[2]);
  if ((t >> 2) % 3) { const s = (t >> 2) % 2 ? 1 : -1, px = x + s * rx * .9; bolt(px, y + ry * .3, px + s * rnd(18, 40), y + ry + rnd(14, 44), t >> 2, 1.6, C[3]); } g.globalAlpha = A;
}
// vòng lửa xanh dưới chân lúc lơ lửng: nửa sau vẽ sau người, nửa trước vẽ đè
function fireRing(x, y, rx, t, front, k = 1) {
  const n = 9, A = g.globalAlpha; if (!front) { g.globalAlpha = A * .2 * k; g.fillStyle = FG.g; g.beginPath(); g.ellipse(x, y, rx * 1.05, rx * .2, 0, 0, 6.283); g.fill(); g.globalAlpha = A; }
  for (let i = 0; i < n; i++) { const an = (front ? 0 : Math.PI) + (i + .5) / n * Math.PI, c = Math.cos(an), px = x + c * rx, py = y + Math.sin(an) * rx * .2, h = (5 + 9 * Math.abs(c) ** 2 + 5 * Math.sin(t * .17 + i * 2.1 + (front ? 3 : 0))) * k; g.globalAlpha = A * (front ? .9 : .6); lick(px, py + 2, Math.max(2, h), 7, t, i * 1.9, c * .55); } g.globalAlpha = A;
  oval(x, y, rx * .96, rx * .19, 2, front ? FG.y : FG.g, front ? .15 : Math.PI + .1, front ? 3 : 6.18);
}
function rock(x, y, r, a, hot = 0, seed = 0) { // thiên thạch: khối đá góc cạnh, vết nứt nung đỏ
  const P = Array.from({ length: 9 }, (_, i) => { const an = i / 9 * 6.283 + a, q = r * (.8 + .32 * hash(i + seed)); return [x + Math.cos(an) * q, y + Math.sin(an) * q]; }), at = (an, q) => [x + Math.cos(an + a) * r * q, y + Math.sin(an + a) * r * q];
  poly(P.map(([u, v]) => [x + (u - x) * 1.14, y + (v - y) * 1.14]), '#140c0a'); poly(P, '#4a352b'); poly(P.map(([u, v]) => [x - r * .1 + (u - x) * .72, y - r * .14 + (v - y) * .7]), '#6b5040'); for (const [an, q, s] of [[.6, .5, .2], [2.6, .45, .26], [4.4, .55, .17]]) disc(...at(an, q), r * s, '#2f211b');
  if (hot) for (const an of [.1, 1.9, 3.7]) { const p = at(an, .1), m = at(an + .3, .5), e = at(an, .9); line(...p, ...m, Math.max(1, r * .09), '#ff7a1e'); line(...m, ...e, Math.max(1, r * .07), '#ffc05a'); }
}
function comet(x, y, ang, r, t, C = LUA, seed = 0) { // thiên thạch lửa bay theo hướng ang, đuôi lửa phía sau
  const c = Math.cos(ang), s = Math.sin(ang); for (const [k, w, col] of [[5.4, 1.5, C[0]], [4.6, 1.22, C[1]], [3.4, .95, C[2]], [2.1, .62, C[3]]]) { const L = r * k * (1 + .1 * Math.sin(t * .6 + seed)), P = [], Q = []; for (let i = 0; i <= 8; i++) { const u = i / 8, h = r * w * (1 - u) ** .8 * (1 + .24 * Math.sin(u * 9 - t * .7 + seed)), o = Math.sin(u * 5 - t * .4 + seed) * r * .32 * u, px = x - c * L * u - s * o, py = y - s * L * u + c * o; P.push([px - s * h, py + c * h]); Q.unshift([px + s * h, py - c * h]); } poly([...P, ...Q], col); }
  disc(x, y, r * 1.18, C[2]); rock(x, y, r * .92, t * .12 + seed, 1, seed);
}
// tinh thể: gốc ở (x, y), mọc theo góc ang (radian, -PI/2 là lên trời)
function crystal(x, y, len, w, ang, glow = 0) {
  if (len < 3) return; const c = Math.cos(ang), s = Math.sin(ang), at = (l, k) => [x + c * l - s * k, y + s * l + c * k];
  poly([at(-3, -w - 2), at(len * .62, -w * .9 - 2), at(len + 5, 0), at(len * .55, w + 2), at(-3, w + 2)], HC.k); poly([at(0, -w), at(len * .62, -w * .85), at(len, 0), at(0, 0)], glow ? HC.g : HC.m); poly([at(0, 0), at(len, 0), at(len * .55, w), at(0, w)], glow ? HC.m : '#150b34');
  poly([at(len * .1, -w * .45), at(len * .62, -w * .5), at(len * .9, 0), at(len * .1, -w * .1)], glow ? HC.w : HC.l);
}
// vòng phép: hai vòng, chữ rune chạy quanh, tam giác quay. kx, ky: bẹp ngang hay dọc
function rune(x, y, r, kx, ky, t, al = 1) {
  if (r < 4 || al <= 0) return; const A = g.globalAlpha; g.globalAlpha = A * al; oval(x, y, r * kx, r * ky, 2, HC.l); oval(x, y, r * .8 * kx, r * .8 * ky, 2, HC.g);
  for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .03, q = r * .9; hcell(x + Math.cos(a) * q * kx, y + Math.sin(a) * q * ky, i % 3 ? 2 : 4, i % 3 ? HC.w : HC.p); }
  for (const d of [0, 1.0472]) { const P = [0, 1, 2].map(i => { const a = i * 2.0944 + d - t * .025; return [x + Math.cos(a) * r * .78 * kx, y + Math.sin(a) * r * .78 * ky]; }); for (let i = 0; i < 3; i++) { const [u, v] = [P[i], P[(i + 1) % 3]]; line(...u, ...v, 1.5, HC.g); } }
  g.globalAlpha = A;
}
// cầu hố đen: đĩa bồi tụ nghiêng, vành sáng, hạt bị hút xoáy vào
function hole(x, y, r, t, dir = 1) {
  const A = g.globalAlpha; g.globalAlpha = A * .2; disc(x, y, r * 1.75, HC.g); g.globalAlpha = A * .3; disc(x, y, r * 1.4, HC.l); g.globalAlpha = A;
  const tilt = -.35 * dir, ringHalf = (a0, a1) => { oval(x, y, r * 1.95, r * .52, 3, HC.m, a0, a1, tilt); oval(x, y, r * 1.7, r * .42, 3, HC.l, a0, a1, tilt); oval(x, y, r * 1.45, r * .32, 2, HC.w, a0, a1, tilt); };
  ringHalf(Math.PI, 6.283); disc(x, y, r + 2, HC.l); disc(x, y, r, HC.k); oval(x, y, r - 3, r - 3, 2, HC.d, 3.6 + t * .1, 5.4 + t * .1); ringHalf(0, Math.PI);
  for (let i = 0; i < 9; i++) { const q = 1 - ((t * .045 + i * .111) % 1), a = i * 2.4 + t * .16 + q * 2, d = r * (1 + q * 1.5); g.globalAlpha = A * (1 - q * .7); hcell(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, i % 3 ? 2 : 4, i % 4 === 3 ? HC.p : HC.l); } g.globalAlpha = A;
}
// vỡ tinh thể: chớp trắng, vòng sóng, mảnh văng xoay
function shatter(x, y, r, n = 10, dirX = 0) {
  const p = Array.from({ length: n }, (_, i) => [i / n * 6.283 + rnd(-.3, .3), rnd(.5, 1.1), rnd(6, 8 + r * .13), rnd(0, 6), rnd(-.3, .3)]);
  add(22, t => { const k = ease((t + 5) / 27), fade = clamp((22 - t) / 9, 0, 1); if (t < 6) { disc(x, y, r * .34 * (1 - t / 6), 'rgba(77,255,154,.4)'); disc(x, y, r * .22 * (1 - t / 7), HC.w); }
    g.globalAlpha = fade; oval(x, y, r * (.25 + k * .8), r * (.25 + k * .8), t < 9 ? 4 : 2, t < 7 ? HC.w : HC.l); for (const [a, v, s, a2, w] of p) crystal(x + (Math.cos(a) + dirX * .6) * r * v * k, y + Math.sin(a) * r * v * k + t * t * .07, s, s * .3, a2 + w * t, t < 6); g.globalAlpha = 1; });
}
// tinh thể trồi khỏi đất: L = [[dx, dài, rộng, nghiêng, trễ], …]
function spikes(x, L, hold = 16) {
  const all = Math.max(...L.map(q => q[4])) + hold + 10;
  add(all, t => { for (const [dx, h, w, tilt, d] of L) { const q = t - d; if (q < 0) continue; const k = q < 4 ? ease(q / 4) * 1.12 : q < 7 ? 1.12 - (q - 4) * .04 : 1, out = clamp((hold + 9 - q) / 9, 0, 1); g.globalAlpha = Math.min(1, out * 1.6); crystal(x + dx, GY + 4, h * k * (.4 + .6 * out), w, -1.5708 + tilt, q < 5); } g.globalAlpha = 1; }, t => { for (const [dx, , , , d] of L) if (t === d + 1) dust(x + dx, GY, 3, 0, 5); });
}
// tan thành bụi tối viền tím bay lên
function puff(x, y, n) { const p = Array.from({ length: n }, () => [rnd(-22, 22), rnd(-46, 46), rnd(4, 11), rnd(.8, 2.6), rnd(-.8, .8)]); add(24, t => { for (const [dx, dy, s, v, w] of p) { const q = Math.round(s * (1 - t / 24)); if (q < 2) continue; hcell(x + dx + w * t, y + dy - v * t, q + 2, HC.g); hcell(x + dx + w * t, y + dy - v * t, q, HC.k); } }); }
function inflow(at, n, r0 = 64) { add(n, t => { const [x, y] = at(), k = t / n; for (let i = 0; i < 14; i++) { const q = (k * 1.6 + i / 14) % 1, a = i * 2.4 + q * 2.2, d = r0 * (1 - q); g.globalAlpha = q; line(x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a - .12) * (d + 9), y + Math.sin(a - .12) * (d + 9), 2, i % 5 ? HC.l : HC.p); } g.globalAlpha = 1; }); whoosh(); }

function fire2(a, e) { // sự kiện chiêu của dạng 2. Phần say, dark, flash, shake đã chạy ở fire()
  const tg = foeOf(a), f = a.face;
  if (e.claw) { const c = e.claw; c === 1 ? moonArc(a, -70, 34, 74) : c === 2 ? moonArc(a, 56, -64, 76) : c === 3 ? moonArc(a, 80, -14, 82, 10, 54) : moonArc(a, -100, 46, 84, 12); }
  if (e.hit) strike(a, e.hit, 'j');
  if (e.blink) { const x0 = a.x; add(13, t => { g.globalAlpha = 1 - t / 13; for (let i = 0; i < 7; i++) { const y = GY - a.alt - 12 - i * 15; line(x0 - f * 8, y, lerp(x0, a.x - 20 * f, .85), y, Math.max(1, 5 - t / 3), i % 3 === 1 ? HC.g : HC.k); } g.globalAlpha = 1; }); puff(x0, GY - a.alt - 50, 8); }
  if (e.charge) { inflow(() => handAt(a), e.charge); if (e.circle) { const n = e.circle, un = a.an; add(n, t => { if (a.an !== un) return; const k = ease(clamp(t / 7, 0, 1)) * clamp((n - t) / 6, 0, 1); rune(a.x + 34 * f, GY - a.alt - 74, 44 * k, .34, 1, t * f); }, null, 1); } }
  // j4: chưởng rồi ba cụm tinh thể nhỏ trồi dần trước mặt
  if (e.shock) { const x = a.x + 46 * f, y = GY - a.alt - 80; whoosh(); spikes(a.x + 52 * f, [[0, 26, 7, .15 * f, 0], [32 * f, 38, 9, .2 * f, 2], [66 * f, 52, 11, .26 * f, 4], [78 * f, 30, 8, .5 * f, 5]], 9);
    if (strike(a, [e.shock[0], 200, 16, 0], 'burst')) { tg.slide = 9 * f; shatter(x + 30 * f, y, 34, 5, f); } }
  // S+J: hai tay giáng xuống, tinh thể xoè hai bên
  if (e.stomp) { const sx = a.x + 34 * f; thud(.8); shake = Math.max(shake, 12); crack(sx, false, HC.l); dust(sx, GY, 10, 0, 8); spikes(sx, [[-22, 24, 8, -.5, 0], [22, 24, 8, .5, 0], [-52, 34, 9, -.4, 2], [52, 34, 9, .4, 2], [86 * f, 42, 10, .35 * f, 4]], 9);
    add(18, t => { g.globalAlpha = 1 - t / 18; const k = ease(t / 18); oval(sx, GY - 2, 24 + 130 * k, 5 + 9 * k, 3, HC.l); g.globalAlpha = 1; }, null, 1);
    const broke = tg.an === 'guard' && Math.abs(tg.x - a.x) < 175; if (broke) { tg.play('hit'); bubble(a, 'PHÁ THỦ!'); sparks(tg.x, GY - 80, WHITE, 14); }
    strike(a, [44, 175, 6, broke ? 'stun' : 'down', 1], 'burst'); }
  if (e.upper) { moonArc(a, 80, -86, 82, 12, 84); if (strike(a, [e.upper[0], 160, 2, 'launch'], 'j')) fling(tg, 2.5 * f, 12.5, { bounces: 1 }); }
  // lưỡi trăng bay (jr một lưỡi nhỏ, u ba lưỡi nối nhau, lưỡi cuối nổ chùm sao). moon: [sát thương, bán kính, nghiêng độ, 1 lưỡi cuối]
  if (e.moon) { const [dmg, r, tilt, last] = e.moon, y0 = GY - a.alt - 76, x0 = a.x + 20 * f, ang = f > 0 ? tilt * R : Math.PI - tilt * R, aim = clamp((chest(tg)[1] - y0) / 300, -.4, .4); let x = x0, y = y0, done = false, age = 0; whoosh(); zapSfx(); moonArc(a, tilt - 90, tilt + 80, r * 1.5, 13 + (last ? 7 : 0));
    add(54, () => { if (done) return; age++; const k = Math.min(1, .5 + age / 8), q = clamp((x0 + 460 * f - x) * f / 90, 0, 1); for (let j = 3; j > 0; j--) moon(x - f * j * 11, y - Math.sin(ang) * j * 5, r * k * (1 - j * .06), ang, r * .34, .2 * q); moon(x, y, r * k, ang, r * .5, q); for (let j = 0; j < 4; j++) { const u = (age * .11 + j * .25) % 1; g.globalAlpha = (1 - u) * q; hcell(x - f * u * 70, y + Math.sin(j * 5 + age * .4) * r * .8, j % 2 ? 3 : 2, j % 3 ? HC.l : HC.w); } g.globalAlpha = 1; },
      () => { if (done) return; x += 15.5 * f; y += aim * 8; const v = tg; if (Math.abs(v.x - x) < 36 && Math.abs(chest(v)[1] - y) < 84 && v.an !== 'dash' && v.hp > 0) { done = true; strike(ghostAt(a, x - 40 * f), [dmg, 120, last ? 8 : 1, last ? 'launch' : 0], 'shot'); starburst(v.x, chest(v)[1], last ? 104 : 46, last ? 30 : 12); if (last) { starburst(v.x, chest(v)[1], 60, 14, [HC.m, HC.p, HC.w]); stardust(v.x, chest(v)[1], 26, 120, .3 * f, -.2, 40); fling(tg, 5 * f, 9, { bounces: 1 }); } } if (Math.abs(x - x0) > 460) done = true; }); }
  if (e.heal) healFx(a, e.heal);
  // cầu hố đen (cũ), thương sao và thương tinh thể phóng từ cổng rune (i)
  if (e.ball) { const [dmg, sp, n, big] = e.ball, x0 = a.x + 44 * f, y0 = GY - (a.alt || 0) - (n > 1 ? 88 : 80), lance = n > 1; whoosh(); if (!lance) add(10, t => { g.globalAlpha = 1 - t / 10; oval(x0 + 12 * f, y0, 6 + t * (big ? 3 : 1.6), 14 + t * (big ? 5 : 2.6), 3, t < 4 ? HC.w : HC.l); g.globalAlpha = 1; });
    for (let i = 0; i < n; i++) { let x = a.x + 27 * f, y = y0 - 4, done = false, age = 0; /* xuất phát sát người: địch áp sát vẫn trúng */ const aim = clamp((chest(tg)[1] - y) / 260, -.5, .5), vy = lance ? (i - (n - 1) / 2) * .22 + aim * .6 : aim * .4, off = lance ? (i - (n - 1) / 2) * 34 : 0, r = big ? 17 : 10, px = x0 - (lance ? 26 - Math.abs(off) * .5 : 0) * f, py = y0 + off;
      if (lance) add(26, t => rune(px, py, 21 * ease(clamp(t / 4, 0, 1)) * clamp((26 - t) / 8, 0, 1), .36, 1, t * f + i * 9), null, 1);
      add(70, () => { if (done) return; age++; const k = Math.max(0, 1 - Math.abs(x - x0) / 110), yy = y + off * k; if (lance) { const ang = Math.atan2(vy * .6 - off * .004, f); for (let j = 1; j < 4; j++) { g.globalAlpha = .45 - j * .11; crystal(x - f * j * 16, yy - Math.sin(ang) * j * 16, 30 - j * 5, 5 - j, ang, 1); } g.globalAlpha = 1; crystal(x - 12 * f, yy, 36, 6, ang, 0); }
        else { for (let j = 1; j < 6; j++) { g.globalAlpha = .5 - j * .08; disc(x - f * j * r * .7, yy + Math.sin(T / 3 + j) * 3, r * (1 - j * .14), j % 2 ? HC.d : HC.k); hcell(x - f * (j * r * .8 + 6), yy + Math.sin(T / 2 + j * 2) * r * .8, j % 2 ? 4 : 2, j === 3 ? HC.p : HC.l); } g.globalAlpha = 1; hole(x, yy, r * Math.min(1, .5 + age / 10), T, f); } },
        () => { if (done) return; x += sp * f; y += vy * sp * .6; const v = tg, cy = chest(v)[1];
          if (Math.abs(v.x - x) < 38 && Math.abs(cy - y) < 70 && v.an !== 'dash' && v.hp > 0) { done = true; strike(ghostAt(a, x - 40 * f), [dmg, 120, lance ? 3 : 9, lance ? 0 : 'launch'], 'shot'); shatter(x, y, lance ? 40 : big ? 84 : 52, lance ? 6 : big ? 14 : 8, f * .5); if (big) add(12, t => { const k = 1 - t / 12; g.globalAlpha = k; for (let j = 0; j < 12; j++) { const an = j * .5236 + t * .2; line(x + Math.cos(an) * 110 * k, y + Math.sin(an) * 90 * k, x + Math.cos(an) * 80 * k, y + Math.sin(an) * 66 * k, 3, j % 4 ? HC.l : HC.w); } g.globalAlpha = 1; }); if (n === 1) fling(tg, 2 * f, 9, { bounces: 1 }); }
          if (x < -40 || x > W + 40 || y < 0 || y > GY + 10) done = true; }); } }
  // W+U: cổng rune trên trời và dưới đất, cột hắc quang giáng xuống, cụm tinh thể mọc quanh rồi vỡ
  if (e.pillar) { const near = Math.abs(tg.x - a.x) < 520 && tg.hp > 0, cx = near ? tg.x : clamp(a.x + 260 * f, 80, W - 80);
    add(50, t => { const o = ease(clamp(t / 10, 0, 1)) * clamp((50 - t) / 8, 0, 1); voidEye(cx, 34, 108 * o, t, o); if (t < 24) { const k = t / 24; g.globalAlpha = .25 + .3 * k; g.fillStyle = HC.d; g.fillRect(cx - 40 * k, 30, 80 * k, GY - 30); g.globalAlpha = 1; line(cx, 30, cx, GY, 1.5, t % 4 < 2 ? HC.l : HC.w); return; }
      const q = t - 24, w = (q < 3 ? 30 + q * 24 : 84 + Math.sin(q * 1.7) * 6) * clamp((22 - q) / 7, 0, 1); if (w < 2) return; for (const [k, c] of [[1.24, HC.k], [1, HC.g], [.78, HC.k], [.5, HC.l], [.26, HC.w]]) { g.fillStyle = c; g.fillRect(Math.round(cx - w * k / 2), 24, Math.round(w * k), GY - 24); } g.fillStyle = HC.l; g.beginPath(); g.ellipse(cx, GY, w * .85, w * .16, 0, 0, 6.283); g.fill(); g.fillStyle = HC.w; g.beginPath(); g.ellipse(cx, GY, w * .5, w * .09, 0, 0, 6.283); g.fill(); for (let i = 0; i < 12; i++) hcell(cx + Math.sin(i * 2.7 + q * .3) * w * .75, 30 + (q * 34 + i * 41) % (GY - 40), i % 3 ? 4 : 6, i % 4 ? HC.w : HC.p); },
      t => { if (t === 24) { thud(1); shake = Math.max(shake, 22); flash = 5; crack(cx, true, HC.l); dust(cx, GY, 12, 0, 10); spikes(cx, [[-34, 58, 11, -.34, 0], [34, 58, 11, .34, 0], [-62, 40, 9, -.6, 2], [62, 40, 9, .6, 2], [-14, 84, 12, -.1, 3], [18, 74, 12, .13, 4]], 15); if (strike(ghostAt(a, cx), [e.pillar[0], 80, 8, 'launch', 1], 'burst')) fling(tg, 2 * f, 13, { bounces: 1 }); } });
    add(24, t => rune(cx, GY - 2, 74 * ease(clamp(t / 8, 0, 1)), 1, .17, -t), null, 1); }
  // S+U: tan thành vũng bóng tối trườn dưới đất, trồi lên sau lưng địch; đường cắt hiện ra sau
  if (e.shade) { const [dist, dmg] = e.shade, from = a.x, d = (tg.x - a.x) * f, to = clamp(d > 0 && d < dist ? tg.x + 100 * f : a.x + dist * f, 70, W - 70), mx = clamp(tg.x, Math.min(from, to), Math.max(from, to)), my = chest(tg)[1];
    for (let i = 0; i <= 3; i++) { const keep = a.x; a.x = lerp(from, to, i / 4); afterImage(a, 12 + i * 4, i % 2 ? 'rgb(8,30,20)' : 'rgb(6,12,14)'); a.x = keep; } a.x = to; whoosh(); puff(from, GY - 60, 18);
    add(22, t => { const h = ease(clamp(t / 6, 0, 1)), q = clamp((t - 6) / 16, 0, 1), x1 = lerp(from, to, q), x2 = lerp(from, to, h), n = Math.abs(x2 - x1) / 8 | 0; for (let i = 0; i <= n; i++) { const x = lerp(x1, x2, i / Math.max(1, n)), w = 5 + 5 * Math.sin(i / Math.max(1, n) * 3.14) + 2 * Math.sin(i + t); g.fillStyle = HC.g; g.fillRect(x - 6 | 0, GY - w - 2 | 0, 12, w + 4); g.fillStyle = HC.k; g.fillRect(x - 6 | 0, GY - w | 0, 12, w + 4); } });
    add(16, t => { const q = t - 4; if (q < 0) return; const w = 6 * (1 - q / 12), k = ease(Math.min(1, q / 3)); for (const an of [-.5, .35, 1.2]) { const dx = Math.cos(an) * 74 * k * f, dy = Math.sin(an) * 74 * k, nx = -Math.sin(an) * w * f, ny = Math.cos(an) * w; poly([[mx - dx, my - dy], [mx + nx, my + ny], [mx + dx, my + dy], [mx - nx, my - ny]], HC.l); poly([[mx - dx * .8, my - dy * .8], [mx + nx * .4, my + ny * .4], [mx + dx * .8, my + dy * .8], [mx - nx * .4, my - ny * .4]], HC.w); } });
    if (strike(ghostAt(a, from), [dmg, Math.abs(to - from) + 40, 6, 'launch'], 'burst')) fling(tg, 2.5 * f, 9, { bounces: 1 }); }
  if (e.dots) { const [x, y] = handAt(a); kdots(x + 14 * f, y, 6 * e.dots, 30 + e.dots * 7); }
  if (e.ultStart) startUlt(a, e.ultStart);
}

/* ---------- Hố Đen Hồi Sinh (W+I): sinh khí từ hố đen rót xuống ngực ----------
 * heal: [số khung, tổng máu]. Máu hồi dần từng nhịp; trúng đòn giữa chừng là đứt, phần chưa hồi thì mất (HOOKS ở dưới). */
function healFx(a, [n, sum]) {
  const un = a.an, x0 = a.x, y1 = Math.max(46, GY - a.alt - 214); let got = 0, broke = false; hum(); a.healed = 0;
  add(n + 34, t => { const o = ease(clamp(t / 12, 0, 1)) * clamp((n + 30 - t) / 14, 0, 1), on = a.an === un && !broke; voidEye(a.x, y1, 128 * o, t, o);
    if (on && t < n + 6) { const k = clamp(t / 14, 0, 1) * clamp((n + 6 - t) / 12, 0, 1); g.globalAlpha = .13 * k; disc(a.x, GY - 74 - a.alt, 96, FG.g); g.globalAlpha = .8 * k; oval(a.x, GY - 74 - a.alt, 96, 96, 3, FG.g, t * .03, t * .03 + 6.2); g.globalAlpha = 1; for (let i = 0; i < 11; i++) { const u = (i + .5) / 11 * 2 - 1; lick(a.x + u * 62, GY + 2, (18 + 34 * (1 - u * u) + 9 * Math.sin(t * .2 + i * 2.2)) * k, 17, t, i * 1.7, u * .3); } } }, null, 1);
  add(n + 30, t => { if (a.an !== un || broke) return; const k = clamp((t - 6) / 10, 0, 1) * clamp((n + 4 - t) / 10, 0, 1), [cx, cy] = toStage(a, a.pose.core || [0, -150]); if (k <= 0) { return; }
    for (let j = 0; j < 4; j++) { const P = [], Q = []; for (let i = 0; i <= 16; i++) { const u = i / 16, w = Math.sin(u * Math.PI) ** .7 * (j ? 2.2 : 3.4) * k + .3, X = lerp(a.x + Math.sin(j * 1.9) * 16, cx, u ** 1.4) + Math.sin(u * 6.2 - t * .28 + j * 1.6) * 27 * Math.sin(u * Math.PI) * (j ? 1 : .35), Y = lerp(y1 + 8, cy, u); P.push([X - w, Y]); Q.unshift([X + w, Y]); } g.globalAlpha = .5; poly([...P, ...Q].map(([X, Y], i) => [X + (i <= 16 ? -1.6 : 1.6), Y]), '#12879c'); g.globalAlpha = .95; poly([...P, ...Q], j % 2 ? '#3fd9ec' : '#a8f7ff'); }
    g.globalAlpha = .35; disc(cx, cy, 15 + Math.sin(t * .5) * 3, '#3fd9ec'); g.globalAlpha = 1; spark4(cx, cy, 13 + Math.sin(t * .7) * 4, '#eaffff'); disc(cx, cy, 5, '#ffffff'); }, t => {
    if (broke) return; if (a.an !== un) { broke = true; if (got < sum) { sparks(a.x, GY - 80 - a.alt, HC.p, 12); say('Đứt mạch hồi!', 40); } return; }
    if (t > 10 && t <= n) { const want = Math.round(sum * (t - 10) / (n - 10)), d = want - got; got = want; a.hp = Math.min(1000, a.hp + d); a.healed = got; } if (t % 9 === 0) hum(); if (t % 7 === 0) add(24, q => { g.globalAlpha = 1 - q / 24; const px = a.x + Math.sin(t) * 40, py = GY - 30 - a.alt - q * 2.4; g.fillStyle = FG.y; g.fillRect(px - 5 | 0, py - 1 | 0, 11, 3); g.fillRect(px - 1 | 0, py - 5 | 0, 3, 11); g.globalAlpha = 1; });
    if (t === n + 1) { flash = 5; thud(.6); starburst(...toStage(a, a.pose.core || [0, -150]), 104, 20, [FG.g, FG.l, FG.w], .4); add(44, q => cineText('+' + got + ' MÁU', a.x, GY - 168 - a.alt - q * .5, 19, FG.y, clamp((44 - q) / 12, 0, 1))); } });
}
const SKIN2 = .6; // thân vũ trụ: dạng 2 nhận ít đòn hơn, bù cho nửa máu đã đổi
const HOOKS = { parry: () => 0, atk: () => 1, shield: (dmg, kind) => [me.form === 2 ? Math.round(dmg * SKIN2) : dmg, kind || (me.an === 'wi' && me.form === 2 ? 'hit' : kind)] }; // đang hồi máu thì đòn nhẹ cũng cắt được
