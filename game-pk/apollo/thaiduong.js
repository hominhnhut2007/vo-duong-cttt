/* Bộ chiêu Thần Giáo Thái Dương (dạng 2 Solar Ascendant): U Solar Dance, S+U Piercing Dawn, W+U Helios Waltz, K+I Solar Breaker.
 * Nhịp chiêu nằm hết ở khung hình (k) nên nấc Thái Dương càng cao thì cả chuỗi càng nhanh. Đủ 5 nấc: mỗi chiêu có phần cường hoá riêng (du5). */
{
  const { them, trung, gan, dan, no } = BOPHIM, du5 = a => (a.heat || 0) >= 5, foe = a => a === dm ? me : dm, BAYL = { tL: 20, kL: -60, tR: 50, kR: -40 };
  // đánh tầm giáo trước mặt
  const danh = (a, d, tam, o = {}) => { const v = foe(a), q = (v.x - a.x) * a.face; return v.hp > 0 && q > -44 && q < tam && (v.alt || 0) < (o.cao || 150) ? trung(a, d, o) : 0; };
  const vong0 = (x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.stroke(); };
  // vành sáng quanh tay cầm lúc xoay giáo
  const vanh = (a, n = 9, r = 88) => { const an = a.an; add(n, t => { if (a.an !== an || a.away) return; const [x, y] = handAt(a), k = t / n; g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 203); g.clip(); g.globalAlpha = .75 * (1 - k); vong0(x, y, r, 7, '#ffc02a'); vong0(x, y, r - 1, 3, '#fffbe0'); vong0(x, y, r - 13, 1.5, '#ffe07a'); g.globalAlpha = .16 * (1 - k); disc(x, y, r, '#ffe07a'); g.restore(); }); };
  // lưỡi trăng hình mặt trời: cung sáng có gai nắng ở mép ngoài
  const luoi = (q, x, y, r, an, day, t = 0) => { for (const [c, m, w] of [['#e8801a', 1.08, 1.25], ['#ffc02a', 1, 1], ['#fff0a0', .94, .62], ['#ffffff', .9, .3]]) { const P = [], n = 14; for (let i = 0; i <= n; i++) { const u = (i / n - .5) * 2, b = an + u * 1.3, z = r * m * (i % 2 ? 1.2 + .06 * Math.sin(t + i) : 1) * (1 - .02 * Math.abs(u)); P.push([x + Math.cos(b) * z, y + Math.sin(b) * z]); } for (let i = n; i >= 0; i--) { const u = (i / n - .5) * 2, b = an + u * 1.3, z = r * m - day * w * (1 - u * u); P.push([x + Math.cos(b) * z, y + Math.sin(b) * z]); } poly(q, P, c); } };
  // lưỡi sóng nhiệt bay tới trước
  const song = (a, d, o = {}) => { const f = a.face, r = o.r || 24; dan(a, { x: a.x + 46 * f, y: o.y ?? GY - 74 - a.alt, vx: (o.v || 10) * f, r: r * .6, life: o.life || 34, ve: (x, y, t) => lowres(q => { const v = clamp(((o.life || 34) - t) / 6, 0, 1), z = r * Math.min(1, (t + 2) / 5); q.globalAlpha = v; for (let i = 2; i > 0; i--) { q.globalAlpha = v * .28 / i; luoi(q, x - f * i * 15, y, z * (1 - i * .1), f > 0 ? 0 : Math.PI, 9, t); } q.globalAlpha = v; luoi(q, x, y, z, f > 0 ? 0 : Math.PI, 14, t); }), trung: (x, y) => { trung(a, d, { kind: o.kind, kb: o.kb || 2 }); hitMark(x, y, 46, f, PAL.sun); } }); whoosh(); };
  // cung sáng lớn nửa vòng
  const cung = (a, r, ca = 0) => { const f = a.face, x = a.x + 12 * f, y = GY - 80 - a.alt; add(17, t => { const u = ease(Math.min(1, (t + 1) / 5)), v = 1 - clamp((t - 5) / 12, 0, 1), m = ca ? Math.PI : 1.62; g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 204); g.clip(); lowres(q => { for (const [c, k, w] of [['#e8801a', 1.04, 30], ['#ffc02a', 1, 23], ['#fff0a0', .97, 14], ['#ffffff', .95, 6]]) { const P = [], n = 26, a0 = -m, a1 = lerp(-m, m, u); for (let i = 0; i <= n; i++) { const b = lerp(a0, a1, i / n); P.push([x + f * Math.cos(b) * r * k, y + Math.sin(b) * r * k]); } for (let i = n; i >= 0; i--) { const b = lerp(a0, a1, i / n), z = r * k - w * v * (ca ? 1 : Math.sin(i / n * Math.PI) ** .7); P.push([x + f * Math.cos(b) * z, y + Math.sin(b) * z]); } q.globalAlpha = Math.min(1, v * 1.6); poly(q, P, c); } q.globalAlpha = v; for (let i = 0; i < 9; i++) { const b = lerp(-m, m, i / 8) * .92; if (b > lerp(-m, m, u)) continue; shard(q, x + f * Math.cos(b) * (r + 6 + t * 1.5), y + Math.sin(b) * (r + 6 + t * 1.5), 13 * v, 3.4, Math.atan2(Math.sin(b), f * Math.cos(b)), i % 2 ? '#fff0a0' : '#ffc02a'); } q.globalAlpha = 1; }); g.restore(); }); };

  const hutNang = (a, r) => add(9, t => lowres(q => { const [x, y] = handAt(a); for (let j = 0; j < 8; j++) { const b = j * .785 + t * .2, d = r * (1 - t / 9) + 20; shard(q, x + Math.cos(b) * d, y + Math.sin(b) * d, 11, 3, b, j % 2 ? '#fff0a0' : '#ffb52a'); } })); // nắng bị hút vào giáo
  // quay người: đổi mặt giữa lúc thân đang hẹp nhất (hep), hướng giáo ngoài sân giữ nguyên
  const lat = a => { const p = a.pose; a.face = -a.face; a.pose = { ...p, axA: -(p.axA + p.torso) - p.torso }; };
  // lao tới rồi hãm: nhanh dần, chậm dần, không trượt đều
  const phong = (a, px, n, cach = 74) => { const an = a.an; let c = 0; add(n, () => { }, t => { if (a.an !== an || over) return; const u = smooth(t / n), d = (u - c) * px, q = (foe(a).x - a.x) * a.face; c = u; if (q > cach || q < 0) a.x = clamp(a.x + d * a.face, 70, W - 70); }); };
  // rơi có gia tốc: tự rơi cộng lực đạp, tới đất mới qua khung kế
  const giang = (a, o) => { const an = a.an, i0 = a.i, h0 = Math.max(1, a.alt), x0 = a.x, tam = clamp((foe(a).x - a.x) * a.face - 20, 0, 250); let v = 2, het = 0; add(60, t => { if (!het && a.an === an) o.ve(t, a.x, GY - a.alt, v); }, () => { if (het) return; if (a.an !== an || a.i !== i0 || over) { het = 1; return; } a.ft = Math.min(a.ft, 30); v += 2.4; a.alt -= v; a.vy = 0; if (a.alt > 0) { a.vy = .42; a.x = clamp(x0 + tam * (1 - a.alt / h0) * a.face, 70, W - 70); } else { het = 1; a.alt = a.vy = 0; a.ft = 999; o.xong(a, a.x); } }, 1); };

  /* U: Solar Dance. Giáo vào đà, xoay hơn một vòng đều tay rồi hãm thành nhát bổ, thu về đâm, quét, theo đà vòng ra sau qua đầu, đâm kết. Sát thương ra đúng lúc lưỡi quét ngang trước mặt */
  const xoayTrung = d => (a, i) => { whoosh(); danh(a, d, 160); };
  A2.u = { n: 'Solar Dance', k: [
    [6, { ...QUAT, torso: -8, axA: 202 }],
    [8, { ...QUAT, torso: 0, axA: 10, quay: -360, ...STEP }, { fn(a) { a.r5 = du5(a); phong(a, 62, 24); vanh(a, 16); } }, { nhip: 'vao', lan: 1, qua: xoayTrung(20) }],
    [11, { ...QUAT, torso: 6, axA: -108, quay: -360, x: 8, ...STEP }, { fn: a => vanh(a, 12) }, { nhip: 'deu', lan: 1, qua: xoayTrung(22) }],
    [8, { ...QUAT, torso: 14, axA: 40, quay: -360, x: 14, ...STEP }, 0, { nhip: 'ra' }],
    [5, { ...DRAW, x: 16 }],
    [4, { ...LUNGE, x: 38, shout: 1 }, { sp: 1, fn(a) { phong(a, 26, 6); danh(a, 28, 190, { kb: 1 }); } }],
    [5, { torso: -8, aB: 96, fB: 140, axA: 178, hai: 14, x: 40, ...STEP }],
    [5, { ...CUTD, x: 48 }, { sp: 1, fn(a) { phong(a, 22, 6); danh(a, 30, 185, { kb: 1 }); } }],
    [11, { torso: -6, aB: 60, fB: 104, axA: 98, quay: -360, hai: 0, aF: 60, fF: 96, x: 52, ...STEP }, { fn: () => whoosh() }],
    [5, { ...LUNGE, torso: 28, axA: 62, x: 80, shout: 1 }, { sp: 1, ray: 1, fn(a) { phong(a, 30, 7); danh(a, 48, 215, { kind: 'down', kb: 8 }); if (a.r5) song(a, 40, { r: 34, v: 13, kind: 'down', kb: 6 }); } }],
    [6, { ...LUNGE, torso: 30, axA: 60, x: 84 }],
    [9, { ...DRAW, torso: 6, axA: 92, x: 74 }]] };

  // S+U: Piercing Dawn, đạp đất lao đâm xuyên qua địch, hãm gót, xoay người, giáo theo đà vòng qua đầu bổ xuống
  A2.su = { n: 'Piercing Dawn', k: [
    [8, { ...DRAW, torso: 18, axA: 72, ...CROUCH, x: -10 }, { charge: 7 }],
    [9, { ...LUNGE, torso: 42, head: -16, axA: 48, y: -14, tL: -52, kL: -74, tR: 26, kR: -26, x: 0, shout: 1 }, { fn(a) { // lao xuyên qua
      const v = foe(a), f = a.face, from = a.x, y = GY - 70 - a.alt, d = (v.x - a.x) * f, thru = d > -20 && d < 380 && v.hp > 0, to = clamp(thru ? v.x + 92 * f : a.x + 250 * f, 70, W - 70), di = t => { const u = clamp(t / 9, 0, 1); return u < .25 ? u * u * 2.4 : 1 - (1 - u) ** 1.7 * 1.387; }; a.r5 = du5(a); whoosh(); zapSfx(); dust(from, GY, 8, -f, 7); let ok = 0; // đạp đất bật đi, cuối đường mới hãm
      add(24, t => lowres(q => { const w = 1 - clamp((t - 8) / 15, 0, 1), xx = lerp(from, to, clamp(di(t), 0, 1)), xb = lerp(from, to, clamp((t - 10) / 14, 0, 1)); for (const [c, k] of [['#e8801a', 11], ['#ffc02a', 7.5], ['#fff0a0', 4.5], ['#ffffff', 2]]) poly(q, [[xb, y], [lerp(xb, xx, .7), y - k * w], [xx + 30 * f, y], [lerp(xb, xx, .7), y + k * w]], c); }), t => { if (t > 9 || a.an !== 'su') return; if (t % 3 === 1) afterImage(a, 12); a.x = lerp(from, to, clamp(di(t), 0, 1)); if (!ok && thru && (a.x - v.x) * f > -50) { ok = 1; trung(a, 50, { kind: 0 }); hitMark(v.x, y, 60, f, PAL.sun); shake = Math.max(shake, 8); } });
    } }],
    [6, { ...LUNGE, torso: -6, axA: 96, ...CROUCH, x: 0, hep: .34 }, { fn(a) { a.slide = 5 * a.face; dust(a.x + 20 * a.face, GY, 7, a.face, 6); a.quayLai = Math.abs(foe(a).x - a.x) < 270 && (foe(a).x - a.x) * a.face < 0; } }], // chân trước cắm hãm, thân ngả sau
    [5, { ...QUAT, torso: -12, aB: 84, fB: 128, axA: 222, ...STEP }, 0, { truoc(a) { if (a.quayLai) lat(a); a.quayLai = 0; } }],
    [7, { ...QUAT, torso: 22, aB: 50, fB: 66, axA: 22, x: 14, shout: 1, ...WIDE }, { fn(a) { const v = foe(a); whoosh(); thud(.6); shake = Math.max(shake, 9); cung(a, a.r5 ? 122 : 98, a.r5); if (danh(a, a.r5 ? 118 : 96, a.r5 ? 215 : 185, { kind: 'launch', kb: 8, cao: 190 }) && v.hp > 0) fling(v, 6 * a.face, 9.5, { bounces: 1 }); } }],
    [7, { ...QUAT, torso: 26, aB: 40, fB: 54, axA: 10, x: 16, ...WIDE }],
    [8, { torso: 4, x: 10, ...STEP }]] };

  /* W+U: Helios Waltz. Giáo tung lên theo đường ném, vẫn giữ nguyên đà xoay; người xoay một vòng, chụp lại đúng góc rồi múa tiếp ba vòng cùng tốc độ, mỗi lần lưỡi quét qua trước mặt văng ra một lưỡi sóng nhiệt */
  const BAY_G = 16, TUNG = { torso: -10, head: -14, aB: 132, fB: 160, axA: 190, sp: 0, hai: 0, aF: 92, fF: 124, ...STEP };
  const bayGiao = a => { a.away = 1; whoosh(); const f0 = a.face, x0 = a.x; add(60, () => { if (a.an !== 'wu' || a.i < 1 || a.i > 4) return; const n = (a.i - 1) * 4 + Math.min(4, a.ft), k = n / BAY_G, y = GY - a.alt - 122 - 4 * 74 * k * (1 - k), ve = (m, al) => { const w = (180 - 45 * m) * R; g.globalAlpha = al; spearAt(a.x + 12 * f0, y, Math.atan2(Math.cos(w), Math.sin(w) * f0), a.r5); }; for (let i = 3; i > 0; i--) ve(n - i * .35, .16); ve(n, 1); g.globalAlpha = .4; vong0(a.x + 12 * f0, y, 87, 4, '#ffd24a'); g.globalAlpha = 1; }, () => { if (a.away && (a.an !== 'wu' || a.i > 4)) { a.away = 0; if (a.an !== 'wu' && a.face !== f0 && a.an === 'idle') a.face = f0; } }); };
  const vong = i => [8, { ...QUAT, torso: [-2, 4, 8][i], aB: [82, 74, 70][i], fB: [116, 106, 102][i], axA: 180 - [-2, 4, 8][i], quay: -360, x: i * 8, ...STEP }, { fn: a => vanh(a) }, { nhip: 'deu', lan: 1, qua(a) { song(a, 46, { r: 24 + i * 2, y: GY - [96, 60, 78][i] - a.alt, kind: i === 2 && !a.r5 ? 'down' : 0 }); } }];
  A2.wu = { n: 'Helios Waltz', k: [
    [7, { torso: 10, ...CROUCH, aB: -10, fB: 40, axA: 170, hai: 0, aF: 20, fF: 50 }],
    [4, { ...TUNG, hep: .32 }, { fn(a) { a.r5 = du5(a); bayGiao(a); } }],
    [4, { ...TUNG, aB: 60, fB: 100, hep: 1 }, 0, { truoc: lat }], [4, { ...TUNG, aB: 60, fB: 100, hep: .32 }], [4, { ...TUNG, hep: 1 }, 0, { truoc: lat }],
    vong(0), vong(1), vong(2),
    [6, { ...CUTD, x: 26, shout: 1 }, { sp: 1, fn(a) { a.away = 0; danh(a, 28, 180, { kb: 3 }); if (a.r5) song(a, 44, { r: 40, v: 12, y: GY - 80 - a.alt, kind: 'launch', kb: 5 }); } }],
    [5, { ...CUTD, torso: 28, axA: 30, x: 28 }], [8, { ...CUTD, torso: 10, axA: 66, x: 22 }]] };

  // K+I (1 vạch): Solar Breaker, bật thêm một nhịp, giáo vào đà trong lúc bay lên, tới đỉnh thì bổ người theo giáo, rơi nhanh dần
  them(2, {
    ki: { n: 'Solar Breaker – Phá Nhật', k: [
      [6, { ...OVER, axA: 200, ...BAYL }, { say: 'Phá Nhật!', fn(a) { a.r5 = du5(a); a.vy = 8.6; whoosh(); } }],
      [8, { torso: 2, aB: 118, fB: 150, axA: 6, quay: -360, hai: 0, aF: 40, fF: 80, ...BAYL }, { fn: a => { hutNang(a, 120); vanh(a, 12); } }, { nhip: 'vao' }],
      [6, { torso: -8, aB: 130, fB: 160, axA: 160, quay: -360, hai: 0, aF: 60, fF: 96, ...BAYL }, { fn: a => { whoosh(); hutNang(a, 90); } }, { nhip: 'deu' }],
      [60, { torso: 34, aB: 30, fB: 40, axA: -12, hai: 22, tL: -24, kL: -78, tR: 48, kR: -40, x: 0, shout: 1 }, { fn: a => giang(a, { ve: (t, x, y, v) => lowres(q => { const n = Math.min(9, v / 2.4 | 0); for (let i = 0; i < n; i++) poly(q, blob(x + 10 * a.face, y - 50 - i * v, 28 - i * 2.7, .4, t + i * 3, 12), PAL.sun[Math.min(4, 1 + (i >> 1))]); }), xong(a, x) {
        const X = x + 26 * a.face, v = foe(a), S = Array.from({ length: 17 }, (_, i) => [i / 8 - 1, rnd(.7, 1.15)]); thud(1); flash = 8; no(X, 1, '#fffbe0', '#ffb020'); blast(X, GY - 34, 125, PAL.sun);
        const vongSong = (tre, R1, h) => add(26 + tre, t => { t -= tre; if (t < 0) return; const u = ease(t / 26), z = 1 - t / 26; lowres(q => { for (const [c, w, o] of [['#e8801a', 13, 0], ['#ffc02a', 8, 0], ['#ffffff', 3, 0]]) { q.strokeStyle = c; q.lineWidth = w * z + 1; q.beginPath(); q.ellipse(X, GY + 1, R1 * u, 9 + 17 * u, 0, 0, 6.284); q.stroke(); } for (const [i, k] of S) { const sx = X + i * R1 * u, hh = h * k * z * (.35 + .65 * Math.abs(i)); for (const [c, w, m] of [['#e8801a', 9, 1], ['#ffd24a', 6, .8], ['#ffffff', 2.6, .5]]) poly(q, [[sx - w, GY + 3], [sx + i * 12, GY - hh * m], [sx + w, GY + 3]], c); } }); }); // vòng sóng lan sát đất, gai nắng dựng ở hai mép
        vongSong(0, 190, 70); if (a.r5) vongSong(9, 265, 96);
        if (gan(X, a.r5 ? 205 : 172, 210)) { trung(a, a.r5 ? 296 : 264, { kind: 'launch', kb: 6, tu: x }); if (v.hp > 0) fling(v, 5 * Math.sign(v.x - x || 1), 13, { bounces: 1 }); }
      } }) }],
      [6, { torso: 40, head: 8, tL: -78, kL: -8, tR: 84, kR: -22, aB: 34, fB: 46, axA: -18, hai: 22, x: 0 }], // chạm đất: gối khuỵu nuốt lực
      [9, { torso: 28, ...CROUCH, aB: 32, fB: 44, axA: -4, hai: 22, x: 0 }], [9, { torso: 8, ...STEP, axA: 60, x: 0 }]] }
  });
}
