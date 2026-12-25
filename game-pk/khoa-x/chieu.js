/* Chiêu trên không của KhoaX dạng 2 (K+U, K+I). Bộ chiêu dạng 1 ở quy-anh.js. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.95, 2.6, 1];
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
