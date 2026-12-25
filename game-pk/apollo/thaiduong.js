/* Bộ chiêu Thần Giáo Thái Dương (dạng 2 Solar Ascendant): U Solar Dance, S+U Piercing Dawn, W+U Helios Waltz, K+I Solar Breaker.
 * Nhịp chiêu nằm hết ở khung hình (k) nên nấc Thái Dương càng cao thì cả chuỗi càng nhanh. Đủ 5 nấc: mỗi chiêu có phần cường hoá riêng (du5). */
{
  const { them, trung, gan, treo, lao, dan, no } = BOPHIM, du5 = a => (a.heat || 0) >= 5, foe = a => a === dm ? me : dm, BAYL = { tL: 20, kL: -60, tR: 50, kR: -40 };
  // đánh tầm giáo trước mặt
  const danh = (a, d, tam, o = {}) => { const v = foe(a), q = (v.x - a.x) * a.face; return v.hp > 0 && q > -44 && q < tam && (v.alt || 0) < (o.cao || 150) ? trung(a, d, o) : 0; };
  // vừa múa vừa tiến, dừng lại khi đã sát địch
  const tien = (a, px, n, cach = 74) => { const an = a.an; add(n, () => { }, () => { if (a.an !== an || over) return; const q = (foe(a).x - a.x) * a.face; if (q > cach || q < 0) a.x = clamp(a.x + px / n * a.face, 70, W - 70); }); };
  const vong0 = (x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.stroke(); };
  // vành sáng quanh tay cầm lúc xoay giáo
  const vanh = (a, n = 9, r = 88) => { const an = a.an; add(n, t => { if (a.an !== an || a.away) return; const [x, y] = handAt(a), k = t / n; g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 203); g.clip(); g.globalAlpha = .75 * (1 - k); vong0(x, y, r, 7, '#ffc02a'); vong0(x, y, r - 1, 3, '#fffbe0'); vong0(x, y, r - 13, 1.5, '#ffe07a'); g.globalAlpha = .16 * (1 - k); disc(x, y, r, '#ffe07a'); g.restore(); }); };
  // lưỡi trăng hình mặt trời: cung sáng có gai nắng ở mép ngoài
  const luoi = (q, x, y, r, an, day, t = 0) => { for (const [c, m, w] of [['#e8801a', 1.08, 1.25], ['#ffc02a', 1, 1], ['#fff0a0', .94, .62], ['#ffffff', .9, .3]]) { const P = [], n = 14; for (let i = 0; i <= n; i++) { const u = (i / n - .5) * 2, b = an + u * 1.3, z = r * m * (i % 2 ? 1.2 + .06 * Math.sin(t + i) : 1) * (1 - .02 * Math.abs(u)); P.push([x + Math.cos(b) * z, y + Math.sin(b) * z]); } for (let i = n; i >= 0; i--) { const u = (i / n - .5) * 2, b = an + u * 1.3, z = r * m - day * w * (1 - u * u); P.push([x + Math.cos(b) * z, y + Math.sin(b) * z]); } poly(q, P, c); } };
  // lưỡi sóng nhiệt bay tới trước
  const song = (a, d, o = {}) => { const f = a.face, r = o.r || 24; dan(a, { x: a.x + 46 * f, y: o.y ?? GY - 74 - a.alt, vx: (o.v || 10) * f, r: r * .6, life: o.life || 34, ve: (x, y, t) => lowres(q => { const v = clamp(((o.life || 34) - t) / 6, 0, 1), z = r * Math.min(1, (t + 2) / 5); q.globalAlpha = v; for (let i = 2; i > 0; i--) { q.globalAlpha = v * .28 / i; luoi(q, x - f * i * 15, y, z * (1 - i * .1), f > 0 ? 0 : Math.PI, 9, t); } q.globalAlpha = v; luoi(q, x, y, z, f > 0 ? 0 : Math.PI, 14, t); }), trung: (x, y) => { trung(a, d, { kind: o.kind, kb: o.kb || 2 }); hitMark(x, y, 46, f, PAL.sun); } }); whoosh(); };
  // cung sáng lớn nửa vòng
  const cung = (a, r, ca = 0) => { const f = a.face, x = a.x + 12 * f, y = GY - 80 - a.alt; add(17, t => { const u = ease(Math.min(1, (t + 1) / 5)), v = 1 - clamp((t - 5) / 12, 0, 1), m = ca ? Math.PI : 1.62; g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 204); g.clip(); lowres(q => { for (const [c, k, w] of [['#e8801a', 1.04, 30], ['#ffc02a', 1, 23], ['#fff0a0', .97, 14], ['#ffffff', .95, 6]]) { const P = [], n = 26, a0 = -m, a1 = lerp(-m, m, u); for (let i = 0; i <= n; i++) { const b = lerp(a0, a1, i / n); P.push([x + f * Math.cos(b) * r * k, y + Math.sin(b) * r * k]); } for (let i = n; i >= 0; i--) { const b = lerp(a0, a1, i / n), z = r * k - w * v * (ca ? 1 : Math.sin(i / n * Math.PI) ** .7); P.push([x + f * Math.cos(b) * z, y + Math.sin(b) * z]); } q.globalAlpha = Math.min(1, v * 1.6); poly(q, P, c); } q.globalAlpha = v; for (let i = 0; i < 9; i++) { const b = lerp(-m, m, i / 8) * .92; if (b > lerp(-m, m, u)) continue; shard(q, x + f * Math.cos(b) * (r + 6 + t * 1.5), y + Math.sin(b) * (r + 6 + t * 1.5), 13 * v, 3.4, Math.atan2(Math.sin(b), f * Math.cos(b)), i % 2 ? '#fff0a0' : '#ffc02a'); } q.globalAlpha = 1; }); g.restore(); }); };

  // U: Solar Dance, hai vòng giáo quanh người rồi đâm, quét, xoay, đâm
  A2.u = { n: 'Solar Dance', k: [
    [4, { ...QUAT, torso: -8, axA: 190 }],
    [8, { ...QUAT, torso: 2, axA: 190, quay: -360, ...STEP }, { fn(a) { a.r5 = du5(a); tien(a, 60, 16); vanh(a); whoosh(); danh(a, 20, 150); } }],
    [8, { ...QUAT, torso: 8, axA: 120, quay: -360, x: 8, ...STEP }, { fn(a) { vanh(a); whoosh(); danh(a, 22, 155); } }],
    [4, { ...DRAW, x: 12 }],
    [4, { ...LUNGE, x: 34, shout: 1 }, { sp: 1, fn(a) { tien(a, 26, 4); danh(a, 28, 190, { kb: 1 }); } }],
    [5, { torso: -8, aB: 96, fB: 140, axA: 178, hai: 14, x: 40, ...STEP }],
    [4, { ...CUTD, x: 48 }, { sp: 1, fn(a) { tien(a, 22, 4); danh(a, 30, 185, { kb: 1 }); } }],
    [7, { torso: -4, aB: 146, fB: 174, axA: 96, quay: -360, hai: 0, aF: 60, fF: 96, x: 52, ...STEP }, { fn: () => whoosh() }],
    [5, { ...LUNGE, torso: 28, axA: 62, x: 80, shout: 1 }, { sp: 1, ray: 1, fn(a) { tien(a, 30, 5); danh(a, 48, 215, { kind: 'down', kb: 8 }); if (a.r5) song(a, 40, { r: 34, v: 13, kind: 'down', kb: 6 }); } }],
    [12, { ...LUNGE, torso: 18, x: 80 }]] };

  // S+U: Piercing Dawn, đâm xuyên qua địch rồi xoay người rút giáo
  A2.su = { n: 'Piercing Dawn', k: [
    [7, { ...DRAW, torso: 16, axA: 74, ...CROUCH, x: -8 }, { charge: 7 }],
    [9, { ...LUNGE, torso: 42, head: -16, axA: 48, y: -16, tL: -52, kL: -74, tR: 26, kR: -26, x: 0, shout: 1 }, { fn(a) { // lao xuyên qua
      const v = foe(a), f = a.face, from = a.x, y = GY - 70 - a.alt, d = (v.x - a.x) * f, thru = d > -20 && d < 380 && v.hp > 0, to = clamp(thru ? v.x + 92 * f : a.x + 250 * f, 70, W - 70); a.r5 = du5(a); a.toi = to; whoosh(); zapSfx(); let ok = 0;
      add(24, t => lowres(q => { const w = 1 - clamp((t - 7) / 16, 0, 1), xx = lerp(from, to, Math.min(1, t / 7)), xb = lerp(from, to, clamp((t - 9) / 15, 0, 1)); for (const [c, k] of [['#e8801a', 11], ['#ffc02a', 7.5], ['#fff0a0', 4.5], ['#ffffff', 2]]) poly(q, [[xb, y], [lerp(xb, xx, .7), y - k * w], [xx + 30 * f, y], [lerp(xb, xx, .7), y + k * w]], c); }), t => { if (t > 7) return; if (t % 2) afterImage(a, 14); a.x = lerp(from, to, t / 7); if (!ok && thru && (a.x - v.x) * f > -50) { ok = 1; trung(a, 50, { kind: 0 }); hitMark(v.x, y, 60, f, PAL.sun); shake = Math.max(shake, 8); } });
    } }],
    [4, { ...QUAT, torso: -10, aB: 40, fB: 70, axA: 60, ...STEP }, { fn(a) { const v = foe(a); if (a.toi !== undefined) a.x = a.toi; a.toi = undefined; if (Math.abs(v.x - a.x) < 260) a.face = v.x >= a.x ? 1 : -1; } }],
    [7, { ...QUAT, torso: 6, aB: 74, fB: 96, axA: 168, quay: 360, x: 12, shout: 1, ...WIDE }, { fn(a) { const v = foe(a); whoosh(); thud(.6); shake = Math.max(shake, 9); cung(a, a.r5 ? 122 : 98, a.r5); if (danh(a, a.r5 ? 118 : 96, a.r5 ? 215 : 185, { kind: 'launch', kb: 8, cao: 190 }) && v.hp > 0) fling(v, 6 * a.face, 9.5, { bounces: 1 }); } }],
    [13, { torso: -4, aB: 60, fB: 92, axA: 172, hai: 12, x: 12, ...STEP }]] };

  // W+U: Helios Waltz, tung giáo, xoay người bắt lại, mỗi vòng xoay một lưỡi sóng nhiệt
  const vong = i => [8, { ...QUAT, torso: [0, 6, 10][i], aB: [80, 62, 54][i], fB: [104, 86, 78][i], axA: 150, quay: -360, x: i * 8, ...STEP }, { fn(a) { vanh(a); song(a, 46, { r: 24 + i * 2, y: GY - [96, 60, 78][i] - a.alt, kind: i === 2 && !a.r5 ? 'down' : 0 }); } }];
  A2.wu = { n: 'Helios Waltz', k: [
    [5, { torso: 10, ...CROUCH, aB: -10, fB: 40, axA: 170, hai: 0, aF: 20, fF: 50 }],
    [16, { torso: -10, head: -10, aB: 138, fB: 166, sp: 0, hai: 0, aF: 100, fF: 128, ...STEP }, { fn(a) { // giáo xoay tít trên đầu, người xoay hai lần
      const f0 = a.face, n = Math.max(9, Math.round(15 / (1 + (a.heat || 0) * .07))), h = (a.r5 = du5(a)); a.away = 1; whoosh();
      add(n, t => { const k = t / n, y = GY - a.alt - 128 - Math.sin(k * Math.PI) * 92; for (let i = 3; i > 0; i--) { g.globalAlpha = .16; spearAt(a.x + 8 * f0, y, t * .85 - i * .28, h); } g.globalAlpha = 1; spearAt(a.x + 8 * f0, y, t * .85, h); g.globalAlpha = .5; vong0(a.x + 8 * f0, y, 86, 4, '#ffd24a'); g.globalAlpha = 1; },
        t => { if (a.an !== 'wu') { a.away = 0; return; } if (t === (n * .3 | 0)) a.face = -f0; if (t === (n * .62 | 0)) a.face = f0; if (t >= n - 1) { a.away = 0; a.face = f0; thud(.3); sparks(...handAt(a), '#ffe07a', 7); } });
    } }],
    vong(0), vong(1), vong(2),
    [5, { ...CUTD, x: 26, shout: 1 }, { sp: 1, fn(a) { a.away = 0; danh(a, 28, 180, { kb: 3 }); if (a.r5) song(a, 44, { r: 40, v: 12, y: GY - 80 - a.alt, kind: 'launch', kb: 5 }); } }],
    [12, { ...CUTD, torso: 16, axA: 34, x: 26 }]] };

  // K+I (1 vạch): Solar Breaker, vọt lên xoay giáo rồi giáng xuống
  them(2, {
    ki: { n: 'Solar Breaker – Phá Nhật', k: [
      [7, { ...OVER, axA: 200, ...BAYL }, { say: 'Phá Nhật!', fn(a) { a.r5 = du5(a); a.vy = 10.5; whoosh(); } }],
      ...[0, 1].map(i => [8, { torso: 2 + i * 4, aB: 140, fB: 172, axA: 190, quay: -360, hai: 0, aF: 40, fF: 80, ...BAYL }, { fn(a) { if (!i) treo(a, 18, .5); whoosh(); vanh(a, 9, 88); const n = i; add(9, t => lowres(q => { const [x, y] = handAt(a); for (let j = 0; j < 8; j++) { const b = j * .785 + t * .2, d = (120 - n * 20) * (1 - t / 9) + 20; shard(q, x + Math.cos(b) * d, y + Math.sin(b) * d, 11, 3, b, j % 2 ? '#fff0a0' : '#ffb52a'); } })); } }]),
      [60, { torso: 32, aB: 30, fB: 40, axA: -8, hai: 22, tL: -24, kL: -78, tR: 48, kR: -40, x: 0, shout: 1 }, { fn: a => lao(a, { v: 21, ve: (t, x, y) => lowres(q => { for (let i = 0; i < 9; i++) poly(q, blob(x + 10 * a.face, y - 50 - i * 25, 28 - i * 2.7, .4, t + i * 3, 12), PAL.sun[Math.min(4, 1 + (i >> 1))]); }), under: 1, xong(a, x) {
        const X = x + 26 * a.face, v = foe(a), S = Array.from({ length: 17 }, (_, i) => [i / 8 - 1, rnd(.7, 1.15)]); thud(1); flash = 8; no(X, 1, '#fffbe0', '#ffb020'); blast(X, GY - 34, 125, PAL.sun);
        const vongSong = (tre, R1, h) => add(26 + tre, t => { t -= tre; if (t < 0) return; const u = ease(t / 26), z = 1 - t / 26; lowres(q => { for (const [c, w, o] of [['#e8801a', 13, 0], ['#ffc02a', 8, 0], ['#ffffff', 3, 0]]) { q.strokeStyle = c; q.lineWidth = w * z + 1; q.beginPath(); q.ellipse(X, GY + 1, R1 * u, 9 + 17 * u, 0, 0, 6.284); q.stroke(); } for (const [i, k] of S) { const sx = X + i * R1 * u, hh = h * k * z * (.35 + .65 * Math.abs(i)); for (const [c, w, m] of [['#e8801a', 9, 1], ['#ffd24a', 6, .8], ['#ffffff', 2.6, .5]]) poly(q, [[sx - w, GY + 3], [sx + i * 12, GY - hh * m], [sx + w, GY + 3]], c); } }); }); // vòng sóng lan sát đất, gai nắng dựng ở hai mép
        vongSong(0, 190, 70); if (a.r5) vongSong(9, 265, 96);
        if (gan(X, a.r5 ? 205 : 172, 210)) { trung(a, a.r5 ? 296 : 264, { kind: 'launch', kb: 6, tu: x }); if (v.hp > 0) fling(v, 5 * Math.sign(v.x - x || 1), 13, { bounces: 1 }); }
      } }) }],
      [22, { torso: 28, ...CROUCH, aB: 32, fB: 44, axA: -2, hai: 22, x: 0 }]] }
  });
}
