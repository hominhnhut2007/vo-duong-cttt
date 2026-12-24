/* Hiệu ứng riêng của KhoaX dạng 2 (Hắc Vương): vuốt, cầu hố đen, cổng rune, tinh thể đá đen. Vẽ theo ô 2 điểm ảnh cho hợp nét pixel của người.
 * Đòn thường chỉ có vệt vuốt mảnh; hiệu ứng lớn dành cho chưởng. Tầm, sát thương, thời điểm trúng giống hệt trước, chỉ đổi hình. */
const hcell = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x / 2) * 2 - (s >> 1), Math.round(y / 2) * 2 - (s >> 1), s, s); };
function oval(x, y, rx, ry, s, c, a0 = 0, a1 = 6.283, rot = 0) { const n = Math.max(6, Math.ceil(Math.max(rx, ry) * Math.abs(a1 - a0) / 2)), cr = Math.cos(rot), sr = Math.sin(rot); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry; hcell(x + u * cr - v * sr, y + u * sr + v * cr, s, c); } }
function poly(p, c) { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
// tinh thể: gốc ở (x, y), mọc theo góc ang (radian, -PI/2 là lên trời)
function crystal(x, y, len, w, ang, glow = 0) {
  if (len < 3) return; const c = Math.cos(ang), s = Math.sin(ang), at = (l, k) => [x + c * l - s * k, y + s * l + c * k];
  poly([at(-3, -w - 2), at(len * .62, -w * .9 - 2), at(len + 5, 0), at(len * .55, w + 2), at(-3, w + 2)], HC.k); poly([at(0, -w), at(len * .62, -w * .85), at(len, 0), at(0, 0)], glow ? HC.g : HC.m); poly([at(0, 0), at(len, 0), at(len * .55, w), at(0, w)], glow ? HC.m : '#14251f');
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
// vệt vuốt: ba lưỡi mảnh song song, quét từ góc a0 tới a1 quanh vai
function clawFx(a, a0, a1, r, cy0 = 78) {
  const f = a.face, who = a;
  add(9, t => { const cx = who.x + 6 * f, cy = GY - who.alt - cy0 * SHRINK, k = ease(Math.min(1, t / 3)), tail = clamp((t - 3) / 6, 0, 1); for (let n = 0; n < 3; n++) { const R0 = r - n * 9, P = [], Q = []; for (let i = 0; i <= 12; i++) { const u = tail + (k - tail) * i / 12, an = lerp(a0, a1, u) * R, w = Math.sin(i / 12 * Math.PI) * (3.4 - n * .5) + .3; P.push([cx + f * Math.cos(an) * (R0 + w), cy + Math.sin(an) * (R0 + w)]); Q.unshift([cx + f * Math.cos(an) * (R0 - w), cy + Math.sin(an) * (R0 - w)]); } g.globalAlpha = .95 - tail * .5; poly([...P, ...Q], n === 1 ? HC.l : HC.g); if (n === 0) { g.lineWidth = 1.4; g.strokeStyle = HC.w; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } } g.globalAlpha = 1; });
}
// tan thành ô vuông đen viền ngọc bay lên
function puff(x, y, n) { const p = Array.from({ length: n }, () => [rnd(-22, 22), rnd(-46, 46), rnd(4, 11), rnd(.8, 2.6), rnd(-.8, .8)]); add(24, t => { for (const [dx, dy, s, v, w] of p) { const q = Math.round(s * (1 - t / 24)); if (q < 2) continue; hcell(x + dx + w * t, y + dy - v * t, q + 2, HC.g); hcell(x + dx + w * t, y + dy - v * t, q, HC.k); } }); }
function inflow(at, n, r0 = 64) { add(n, t => { const [x, y] = at(), k = t / n; for (let i = 0; i < 14; i++) { const q = (k * 1.6 + i / 14) % 1, a = i * 2.4 + q * 2.2, d = r0 * (1 - q); g.globalAlpha = q; line(x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a - .12) * (d + 9), y + Math.sin(a - .12) * (d + 9), 2, i % 5 ? HC.l : HC.p); } g.globalAlpha = 1; }); whoosh(); }

function fire2(a, e) { // sự kiện chiêu của dạng 2. Phần say, dark, flash, shake đã chạy ở fire()
  const tg = foeOf(a), f = a.face;
  if (e.claw) { const c = e.claw; c === 1 ? clawFx(a, -48, 26, 72) : c === 2 ? clawFx(a, 44, -52, 74) : c === 3 ? clawFx(a, 62, -6, 80, 52) : clawFx(a, -80, 40, 84); }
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
  if (e.upper) { clawFx(a, 70, -78, 78, 84); if (strike(a, [e.upper[0], 160, 2, 'launch'], 'j')) fling(tg, 2.5 * f, 12.5, { bounces: 1 }); }
  // cầu hố đen (jr nhỏ, u lớn) và thương tinh thể phóng từ cổng rune (i)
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
    add(50, t => { const o = ease(clamp(t / 10, 0, 1)) * clamp((50 - t) / 8, 0, 1); rune(cx, 26, 92 * o, 1, .2, t); if (t < 24) { const k = t / 24; g.globalAlpha = .25 + .3 * k; g.fillStyle = HC.d; g.fillRect(cx - 40 * k, 30, 80 * k, GY - 30); g.globalAlpha = 1; line(cx, 30, cx, GY, 1.5, t % 4 < 2 ? HC.l : HC.w); return; }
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
