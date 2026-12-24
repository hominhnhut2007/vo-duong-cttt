/* Chiêu mới của Apollo: K+U, K+I ở hai dạng, W+I và S+I dạng 1, W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [2, 2, 1];
  const KHUYU = { torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, x: 0 }, tim = v => [v.x, GY - 70 - (v.alt || 0)];
  them(1, {
    ku: { n: 'Cầu Lao Dốc', k: [
      [8, P(A1, 'kj', 0), { fn: a => treo(a, 26) }],
      [22, P(A1, 'kj', 1, { torso: 22, aF: 56, fF: 62, x: 0, ball: 0 }), { fn(a) { // đập cầu chéo xuống, cầu nảy đất rồi về tay
        const f = a.face, [x0, y0] = orbAt(a), v = dm, dx = clamp((v.x - x0) * f, 60, 330) * f, y1 = Math.min(GY - 10, tim(v)[1] + 30); let ok = 0; whoosh();
        flyBall(a, t => { if (t <= 9) return [x0 + dx * t / 9, lerp(y0, y1, t / 9)]; const k = clamp((t - 9) / 20, 0, 1), [hx, hy] = orbAt(a); return [lerp(x0 + dx, hx, k), lerp(y1, hy, k) - Math.sin(k * 3.14) * 46]; }, 30, (t, [x, y]) => {
          const [cx, cy] = tim(v); if (!ok && t < 13 && Math.abs(cx - x) < 46 && Math.abs(cy - y) < 80) { ok = 1; if (trung(a, 124, { kind: 'down', kb: 4 })) { touch(a, x, y); hitMark(x, y, 58, f, PNOW()); shake = 9; } } if (t === 9 && y1 > GY - 20) { dust(x, GY, 8, 0, 7); blast(x, GY - 14, 40, PNOW()); } });
      } }],
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Mặt Trời Lặn', k: [
      [11, P(A1, 'kj', 0), { say: 'Ha ha, xuống nè!', fn(a) { treo(a, 11, .85); add(11, t => { const [x, y] = orbAt(a); lowres(q => sunDisc(q, x, y - 10, 6 + t * 2.4, t)); }); } }],
      [60, P(A1, 'kj', 1, { torso: 30, aF: 26, fF: 22, tL: -24, kL: -76, tR: 48, kR: -40, x: 0 }), { fn: a => lao(a, { v: 15, ve: (t, x, y) => lowres(q => sunDisc(q, x + 16 * a.face, y - 6, 34, t * 6)), xong(a, x) {
        const EP = PNOW(); thud(1); flash = 7; no(x, .8, EP[2], EP[4]); blast(x, GY - 40, 140, EP); if (gan(x, 155, 200)) { trung(a, 248, { kind: 'launch', kb: 6, tu: x }); touch(a, dm.x, GY - 70); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 11, { bounces: 1 }); }
      } }) }],
      [22, P(A1, 'sj', 1, { ...KHUYU, aF: 30, fF: 28 })]] },
    wi: { n: 'Tam Cầu Luân Chuyển', k: [
      [12, P(A1, 'wu', 0, { x: 0 }), { say: 'Ba quả một lượt!' }],
      [54, P(A1, 'u', 2, { x: 0, torso: 4 }), { fn(a) { // cầu lửa, sét, băng xoay quanh địch rồi chập vào
        const v = dm, x0 = v.x; let got = 0; a.used = 1; a.away = 1; const at = (i, t) => { const c = got ? tim(v) : [x0, GY - 74], r = t < 40 ? lerp(30, 104, Math.min(1, t / 8)) : lerp(104, 0, clamp((t - 40) / 8, 0, 1) ** 2), q = i * 2.094 + t * .24; return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r * .5]; };
        add(58, t => { if (t >= 48) return; for (let i = 0; i < 3; i++) { for (let j = 6; j > 0; j--) { const [x, y] = at(i, Math.max(0, t - j * .7)); g.globalAlpha = .5 * (1 - j / 7); disc(x, y, 9 - j, RAMP[i][3]); } g.globalAlpha = 1; const [x, y] = at(i, t); orb(x, y, 11, 1, i); } },
          t => { if (t === 9) got = gan(x0, 120, 200) && trung(a, 26) ? 1 : 0; if (t >= 56) a.away = 0; if (t === 48) { flash = 8; shake = 20; thud(1); const c = got ? tim(v) : [x0, GY - 74]; ELP.forEach((E, i) => blast(c[0] + (i - 1) * 34, c[1] - (i === 1 ? 24 : 0), 74, E)); if (got && v.hp > 0) { trung(a, 128, { kind: 'launch', kb: 6 }); touch(a, ...c); fling(v, 5 * a.face, 11, { bounces: 1 }); } }
            if (got && t < 48 && v.hp > 0) { giu(v); v.x = lerp(v.x, x0, .2); v.alt = lerp(v.alt, 30, .1); if (t > 12 && t % 8 === 0 && t < 44) { trung(a, 21); hitMark(...tim(v), 40, a.face, ELP[t / 8 % 3 | 0]); } } });
      } }],
      [12, P(A1, 'u', 0, { x: 0 }), { fn(a) { a.away = 0; } }]] },
    vi: { n: 'Mặt Trời Rơi', k: [
      [24, P(A1, 'i', 0, { x: 0 }), { dark: 190, fn(a) { ten('MẶT TRỜI RƠI', '#fff6c0', '#c8441a'); laughFx(a); } }],
      [96, P(A1, 'i', 1, { x: 0 }), { fn(a) { // mặt trời lớn dần trên trời rồi rơi đúng đầu địch
        const v = dm; let X = v.x; const R1 = t => 18 + 74 * ease(Math.min(1, t / 44)), Y = t => t < 52 ? 86 - 10 * Math.sin(t / 9) : lerp(80, GY - 74, clamp((t - 52) / 14, 0, 1) ** 2);
        add(100, t => { if (t >= 90) return; const y = Y(t), z = t > 66 ? 1 + (t - 66) * .008 : 1; lowres(q => { if (t < 52) for (let i = 0; i < 12; i++) { const k = i * .52 + t * .05, d = 230 * (1 - (t * .05 + hash(i)) % 1); shard(q, X + Math.cos(k) * d, y + Math.sin(k) * d * .8, 12, 3, k, i % 2 ? '#ffe07a' : '#ff8a2a'); } sunDisc(q, X, y, R1(t) * z, t * (t > 66 ? 5 : 1)); }); if (t < 60) { g.globalAlpha = .3 + t / 120; g.fillStyle = GOLD; g.beginPath(); g.ellipse(X, GY + 2, 40 + t, 8 + t / 12, 0, 0, 7); g.fill(); g.globalAlpha = 1; } },
          t => { if (t < 50) X = clamp(lerp(X, v.x, .1), 80, W - 80); if (t === 66) { flash = 9; shake = 26; thud(1); crack(X, true, GOLD); if (gan(X, 140, 260)) a.dinh = trung(a, 70); else a.dinh = 0; }
            if (t > 66 && t < 90) { shake = Math.max(shake, 9); if (a.dinh && v.hp > 0) { giu(v); v.x = lerp(v.x, X, .1); if (t % 6 === 0) trung(a, 16); } }
            if (t === 90) { flash = 13; stop = 5; shake = 30; thud(1); blast(X, GY - 70, 210, PAL.sun, { bits: 1 }); add(26, q => lowres(w => sunPillar(w, X, 70 * (1 - q / 26), q))); if (a.dinh && v.hp > 0) { trung(a, 218, { kind: 'launch', kb: 8, tu: X }); burn(a, 5, 5); fling(v, 8 * Math.sign(v.x - a.x || 1), 12, { bounces: 1 }); } } });
      } }],
      [18, P(A1, 'wu', 2, { x: 0 })]] }
  });

  const tia = (a, x0, y0, x1, y1, w, n) => add(n, t => lowres(q => laser(q, x0, y0, x1, y1, w * (1 - t / n) + 1, t, PAL.sun)));
  them(2, {
    ku: { n: 'Nắng Xuyên Mây', k: [
      [7, P(A2, 'kj', 0), { fn: a => treo(a, 30) }],
      ...[0, 1, 2].map(i => [7, P(A2, 'kj', 1, { torso: 12 + i * 7, axA: 62 - i * 10, tL: -20, kL: -64, tR: 48, kR: -30, x: 0 }), { fn(a) { // ba tia nắng đâm chéo xuống
        const f = a.face, [x0, y0] = tipAt(a), x1 = clamp(dm.x + (i - 1) * 40 * f, a.x + 50 * f < a.x ? 0 : 0, W), k = Math.max(50, (x1 - x0) * f), X = x0 + k * f; whoosh(); zapSfx(); tia(a, x0, y0, X, GY, 13, 13); blast(X, GY - 12, 38, PAL.sun); if (gan(X, 62, 130) && trung(a, 45, { kind: i === 2 ? 'down' : 0, kb: 2 })) { hitMark(dm.x, GY - 70 - dm.alt, 46, f, PNOW()); shake = 7; } } }]),
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Nhật Giáng', k: [
      [10, P(A2, 'kj', 0), { say: 'Bình minh tới!', fn(a) { treo(a, 10, .9); const x = a.x; add(12, t => lowres(q => sunPillar(q, a.x, 6 + t, t, GY - a.alt))); } }],
      [60, P(A2, 'kj', 1, { torso: 32, axA: 18, tL: -24, kL: -78, tR: 48, kR: -40, x: 0 }), { fn: a => lao(a, { v: 19, ve: (t, x, y) => lowres(q => { for (let i = 0; i < 8; i++) poly(q, blob(x, y - 60 - i * 24, 26 - i * 2.6, .4, t + i * 3, 12), PAL.sun[Math.min(4, 1 + (i >> 1))]); }), under: 1, xong(a, x) {
        const X = x + 24 * a.face; thud(1); flash = 8; no(X, 1, '#fffbe0', '#d8401a'); blast(X, GY - 40, 150, PAL.sun); add(24, t => lowres(q => { for (const d of [-104, 0, 104]) sunPillar(q, X + d, (d ? 20 : 44) * (1 - t / 24), t); })); if (gan(X, 165, 240)) { trung(a, 264, { kind: 'launch', kb: 7, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 11, { bounces: 1 }); }
      } }) }],
      [22, P(A2, 'sj', 2, { torso: 26, x: 0 })]] },
    wi: { n: 'Nhật Thực', k: [
      [14, P(A2, 'wu', 0, { x: 0 }), { say: 'Tắt nắng!', dark: 120 }],
      [66, P(A2, 'su', 2, { x: 0 }), { fn(a) { // mặt trời đen trên đầu địch, ba cột nắng xuyên xuống rồi bừng sáng
        const v = dm; let X = v.x, got = 0; const y = 92;
        add(72, t => { const k = ease(Math.min(1, t / 10)) * (t > 60 ? Math.max(0, 1 - (t - 60) / 10) : 1), r = 50 * k; lowres(q => { sunDisc(q, X, y, r * 1.04, t * 2); dot(q, X, y, r * .98, '#1a0a12'); dot(q, X - r * .1, y - r * .1, r * .84, '#07030a'); for (const h of [16, 30, 44]) { const u = t - h; if (u >= 0 && u < 12) sunPillar(q, X, (18 + h / 3) * (1 - u / 12), t, GY + 2, y + r * .8); } }); },
          t => { if (t < 12) X = clamp(lerp(X, v.x, .25), 70, W - 70); if ([16, 30, 44].includes(t)) { shake = 13; thud(.6); crack(X, false, GOLD); if (gan(X, 72, 240)) { const o = trung(a, 48); got = got || o; } } if (got && v.hp > 0 && t < 60) { giu(v); v.x = lerp(v.x, X, .15); v.alt = lerp(v.alt, 30, .1); }
            if (t === 60) { flash = 11; stop = 4; shake = 24; thud(1); blast(X, y, 120, PAL.sun); add(20, q => lowres(w => sunPillar(w, X, 64 * (1 - q / 20), q))); if (gan(X, 100, 260)) { trung(a, 126, { kind: 'launch', kb: 5, tu: X }); if (v.hp > 0) fling(v, 5 * a.face, 11, { bounces: 1 }); } } });
      } }],
      [12, P(A2, 'su', 0, { x: 0 })]] }
  });
}
