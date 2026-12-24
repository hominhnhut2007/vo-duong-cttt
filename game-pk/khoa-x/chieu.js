/* Chiêu mới của KhoaX: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I). Dạng 2 đã có W+I (hồi máu). Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.95, 2.6, 1];
  const NEM = { torso: 24, aF: 54, fF: 60, aB: -50, fB: -20, x: 0, tL: -20, kL: -64, tR: 48, kR: -30 }, KHUYU = { torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, aF: 24, fF: 30, x: 0 };
  const L1 = ['#c4ff6e', '#58e84a', '#0d5a26'];
  them(1, {
    ku: { n: 'Chấm Đen Rơi', k: [
      [8, P(A1, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 26) }],
      ...[0, 1].map(i => [9, P(A1, 'kj', 0, { ...NEM, torso: 16 + i * 9 }), { fn(a) { const f = a.face, [tx, ty] = nguc(), x = a.x + 40 * f, y = GY - a.alt - 80, k = Math.atan2(Math.max(40, ty - y), Math.max(80, (tx - x) * f)); whoosh(); dan(a, { x, y, vx: Math.cos(k) * 14 * f, vy: Math.sin(k) * 14, r: 16, duoi: .04, dai: 7, ve(x, y, t, q, D) { BOPHIM.vet(D, 14, L1[1], .6); darkOrb(x, y, 15); }, trung(x, y) { if (trung(a, 62, { kind: i ? 'down' : 0, kb: 3 })) { kdots(x, y, 14, 46); shake = 7; } }, dat(x) { kdots(x, GY - 10, 10, 36); dust(x, GY, 5, 0, 6); } }); } }]),
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Hắc Hoả Cước', k: [
      [10, P(A1, 'kj', 0), { say: 'Nhận này.', fn(a) { treo(a, 10, .9); add(10, () => { }, t => { if (t % 3 === 0) smoke(a.x, GY - a.alt - 20, 2); }); } }],
      [60, P(A1, 'kj', 0, { torso: -14, tR: 26, kR: 18, tL: 44, kL: -66, aF: 70, fF: 110, aB: -70, fB: -40, x: 0 }), { fn: a => lao(a, { v: 17, ve(t, x, y) { for (let i = -1; i < 2; i++) flame(x + i * 16, y + 14, 150 - Math.abs(i) * 40, 26, i * 3 + t / 2, .95); }, under: 1, xong(a, x) {
        thud(1); no(x, 1, L1[0], L1[2]); flash = 5; for (const d of [-80, 0, 80]) pillarFx(x + d, d ? 110 : 190, 24); kdots(x, GY - 30, 26, 90, 24); if (gan(x, 150, 200)) { trung(a, 250, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 10); }
      } }) }],
      [22, P(A1, 'kj', 0, KHUYU)]] },
    vi: { n: 'Màn Đêm Nuốt Sân', k: [
      [22, P(A1, 'wi', 0, { x: 0 }), { dark: 60, say: 'Tắt đèn.', fn() { ten('MÀN ĐÊM NUỐT SÂN', '#eaffd8', '#1fae3c'); } }],
      [92, P(A1, 'wi', 0, { x: 0 }), { fn(a) { // bóng tối dâng kín sân, chỉ còn mắt và nắm đấm từ mọi phía
        const v = dm, f = a.face; let got = 0; const Q = Array.from({ length: 11 }, (_, i) => ({ t: 16 + i * 5, k: i * 2.4 + .5 }));
        /* nắm đấm bóng tối: cẳng tay thuôn tan thành khói, bốn đốt ngón, ngón cái; viền xanh */
        const nam = (x, y, k, s, al) => { g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(k); if (Math.cos(k) < -.01) g.scale(1, -1); g.scale(s, s);
          const TAY = [[-96, -3], [-60, -8], [-22, -11], [-16, -15], [6, -16], [15, -12], [17, -4], [17, 8], [12, 13], [-8, 15], [-20, 10], [-60, 7]]; const ve = (e, c) => { g.fillStyle = c; g.strokeStyle = c; g.lineJoin = 'round'; g.lineWidth = e; g.beginPath(); TAY.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.fill(); if (e) g.stroke(); };
          ve(9, '#0d5a26'); ve(5, '#58e84a'); ve(0, '#0a120c'); g.fillStyle = '#1c3a22'; g.fillRect(-14, -13, 20, 4); g.fillStyle = '#58e84a'; for (const v of [-9, -2, 5]) g.fillRect(4, v, 13, 1.6); g.fillRect(3, -13, 1.6, 24); g.fillStyle = '#14281a'; g.fillRect(-9, 5, 16, 6); g.fillStyle = '#c4ff6e'; g.fillRect(-9, 4, 16, 1.6); g.fillRect(15, -11, 2.4, 20); g.restore(); };
        add(100, t => { const k = ease(Math.min(1, t / 12)) * (t > 86 ? (100 - t) / 14 : 1), c = nguc(v); g.save(); g.globalAlpha = .97 * k; g.fillStyle = '#030604'; g.fillRect(-500, -300, W + 1000, H + 600); const r = 84 + Math.sin(t / 3) * 4; for (const [m, al, q] of [[1.5, .14, '#0d5a26'], [1.15, .3, '#0d5a26'], [.85, .3, '#1fae3c']]) { g.globalAlpha = al * k; disc(c[0], c[1], r * m, q); } g.restore(); }, () => { }, 1); // nền tối nằm sau hai người
        add(100, t => {
          const k = ease(Math.min(1, t / 12)) * (t > 86 ? (100 - t) / 14 : 1), c = nguc(v);
          for (const q of Q) { const u = t - q.t; if (u < 0 || u > 9) continue; const d = u < 4 ? lerp(210, 30, u / 4) : 30 + (u - 4) * 5; nam(c[0] - Math.cos(q.k) * d, c[1] - Math.sin(q.k) * d * .7, Math.atan2(Math.sin(q.k) * .7, Math.cos(q.k)), 1.25, k * (1 - Math.max(0, u - 4) / 6)); }
          if (t >= 72 && t < 92) { const u = Math.min(1, (t - 72) / 8), d = lerp(420, 60, u * u); nam(c[0] - f * d, c[1], f > 0 ? 0 : Math.PI, 4.2, 1); }
        }, t => {
          if (t === 14) got = gan(v.x, 900, 260) && trung(a, 22) ? 1 : 0; if (!got || v.hp <= 0) return; if (t < 80) { giu(v); v.alt = lerp(v.alt, 40, .1); }
          for (const q of Q) if (t === q.t + 4) { trung(a, 11); shake = 7; kdots(...nguc(v), 6, 40, 12); }
          if (t === 80) { flash = 11; stop = 6; shake = 30; thud(1); trung(a, 212, { kind: 'launch', kb: 12 }); const c = nguc(v); kdots(...c, 40, 150, 30); burstFx(...c, 200); if (v.hp > 0) fling(v, 15 * f, 8, { bounces: 2 }); }
        });
      } }],
      [18, P(A1, 'j1', 2, { x: 0 })]] }
  });

  them(2, {
    ku: { n: 'Lưu Tinh Xanh', k: [
      [7, P(A2, 'kj', 0), { fn: a => treo(a, 30) }],
      ...[0, 1, 2].map(i => [6, P(A2, 'kj', 1, { x: 0, torso: 14 + i * 6 }), { fn(a) { const f = a.face, X = dm.x + (i - 1) * 54, n = 14, sd = rnd(0, 9); whoosh(); dan(a, { x: X - 210 * f, y: 0, vx: 210 / n * f, vy: (GY - 4) / n, r: 18, dai: 6, ve(x, y, t, q, D) { D.forEach(([u, v], j) => { g.globalAlpha = .6 - j * .09; disc(u, v, 16 - j * 2, [FG.l, FG.g, FG.d][j >> 1]); }); g.globalAlpha = 1; rock(x, y, 16, t * .3, 0, sd); }, trung(x, y) { if (trung(a, 48, { kind: i === 2 ? 'down' : 0, kb: 2 })) { fxBurst('pop', x, y, .9, 3); shake = 7; } }, dat(x) { fxBurst('nova', x, GY - 20, .6, 2); dust(x, GY, 6, 0, 7); if (gan(x, 56, 70)) trung(a, 34, { tu: x }); } }); } }]),
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Hố Đen Giáng', k: [
      [12, P(A2, 'kj', 0), { say: 'Sụp đổ.', fn(a) { treo(a, 12, .8); add(12, t => hole(a.x, GY - a.alt - 150, 6 + t * 1.8, t)); } }],
      [60, P(A2, 'kj', 1, { x: 0, torso: 28 }), { fn: a => lao(a, { v: 17, ve(t, x, y) { hole(x + 10 * a.face, y - 6, 30, t * 2); for (let i = 0; i < 5; i++) { g.globalAlpha = .7 - i * .12; line(x - 20 + i * 10, y - 110, x - 20 + i * 10, y - 210 - (i % 2) * 40, 3, i % 2 ? HC.l : FG.l); } g.globalAlpha = 1; }, xong(a, x) {
        thud(1); no(x, 1, HC.l, HC.m); flash = 7; fxBurst('nova', x, GY - 50, 1.5, 2); stardust(x, GY - 40, 30, 120); add(30, t => { const k = t < 8 ? t / 8 : Math.max(0, 1 - (t - 8) / 22); if (k > .03) hole(x, GY - 50, 44 * k, t * 2); }); if (gan(x, 185, 240)) { if (dm.an !== 'dash') dm.x = lerp(dm.x, x, .35); trung(a, 268, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 12); }
      } }) }],
      [22, P(A2, 'sj', 2, { x: 0 })]] }
  });
}
