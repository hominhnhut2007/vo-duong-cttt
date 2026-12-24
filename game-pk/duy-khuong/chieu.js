/* Chiêu mới của Duy Khương: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.22, 1.1, 1]; BOPHIM.doiSU = 1;
  const huong = (vx, vy) => Math.atan2(vx, vy) * 180 / Math.PI;
  const DAP = P(A1, 'sj', 1, { x: 0, aF: 30, fF: 24, sa: 6, torso: 30 }); // khuỵu gối, mũi kiếm cắm đất

  them(1, {
    ku: { n: 'Phi Nguyệt', k: [
      [8, P(A1, 'kj', 0, { glow: '#cfeaff' }), { fn: a => treo(a, 14) }],
      [4, P(A1, 'kj', 2, { torso: 22, aF: 58, fF: 52, sa: 40, x: 0 }), { fn(a) {
        const f = a.face, [tx, ty] = nguc(), x = a.x + 46 * f, y = GY - a.alt - 96, k = Math.atan2(Math.max(60, ty + 30 - y), Math.max(70, (tx - x) * f));
        dan(a, { x, y, vx: Math.cos(k) * 15 * f, vy: Math.sin(k) * 15, r: 26, dai: 5,
          ve(x, y, t, g0, D) { lowres(q => { D.forEach(([dx, dy], i) => i % 2 && moon(q, dx, dy, 40 - i * 4, 9, g0, 1.15, STEEL[2])); moon(q, x, y, 50, 17, g0, 1.25, STEEL[2]); moon(q, x, y, 48, 10, g0, 1.15, STEEL[1]); moon(q, x, y, 46, 4, g0, 1, STEEL[0]); }); },
          trung(x, y) { if (trung(a, 126, { kb: 6 })) { slashStar(x, y, .7 * f, STEEL, 96); sparks(x, y, '#cfeaff', 12); shake = 8; } },
          dat(x) { crack(x, 0); dust(x, GY, 8, f, 7); add(16, t => { const h = 58 * (1 - t / 16); line(x - 8 * f, GY, x + 14 * f, GY - h, 6 * (1 - t / 16) + 1, '#cfeaff'); }); } });
      } }],
      [14, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thiên Kiếm Giáng', k: [
      [10, P(A1, 'kj', 1), { say: 'Rơi.', fn: a => treo(a, 10, .9) }],
      [60, P(A1, 'kj', 2, { torso: 14, aF: 26, fF: 16, sa: 4, aB: -64, fB: -40, tL: -20, kL: -78, tR: 52, kR: -46, x: 0, glow: '#ffffff' }), { fn: a => lao(a, { v: 17, ve: (t, x, y) => { for (const d of [-26, 0, 26]) line(x + d, y - 150, x + d, y - 260 + Math.abs(d) * 2, 3, d ? '#7fb4ff' : '#ffffff'); }, xong(a, x) {
        no(x, .8, '#cfeaff', '#7fb4ff'); if (gan(x, 105)) trung(a, 120, { kind: 'launch', kb: 3, tu: x }); flash = 4;
        [-150, -78, 78, 150, 0].forEach((d, i) => { const X = x + d, t0 = 4 + i * 4; let ok = 0; add(58, t => { if (t < t0) return; const u = Math.min(1, (t - t0) / 6), y = lerp(-60, GY - 50, u); g.globalAlpha = Math.min(1, (58 - t) / 12); if (u < 1) line(X, y - 130, X, y, 5, '#7fb4ff'); drawSword(X, y, 0, 'real', 1.05); g.globalAlpha = 1; }, t => { if (t === t0 + 6 && !ok) { ok = 1; dust(X, GY, 5, 0, 6); shake = 7; if (gan(X, 60, 230)) trung(a, 42, { kind: i === 4 ? 'down' : 0, tu: X }); } }); });
      } }) }],
      [26, DAP], [6, P(A1, 'sj', 2, { x: 0 })]] },
    vi: { n: 'Vạn Kiếm Quy Tông', k: [
      [20, P(A1, 'u', 0, { x: 0, glow: '#ffffff' }), { dark: 190, fn(a) { ten('VẠN KIẾM QUY TÔNG', '#ffffff', '#3a6fd8'); const x = a.x + 24 * a.face; add(24, t => { const h = 420 * Math.min(1, t / 9); for (const [w, c] of [[26, '#3a6fd8'], [14, '#7fb4ff'], [5, '#ffffff']]) line(x, GY - 150, x, GY - 150 - h, w * (1 - t / 26), c); }); } }],
      [96, P(A1, 'u', 4, { x: 0, glow: '#cfeaff' }), { fn(a) {
        const v = dm, N = 16, cx0 = v.x, got = gan(v.x, 900, 260) && trung(a, 24); const S = Array.from({ length: N }, (_, i) => ({ k: i / N * 6.283, go: 42 + (i * 7 % N) * 2.6, hit: 0 }));
        const vt = (s, t) => { const c = got ? nguc(v) : [cx0, GY - 104], mo = ease(Math.min(1, t / 18)), r = 150 * mo + 260 * (1 - mo), k = s.k + t * .055 + (t > 30 ? (t - 30) * .012 : 0); let q = clamp((t - s.go) / 6, 0, 1); q = q * q; return [c[0] + Math.cos(k) * r * (1 - q * .93), c[1] + Math.sin(k) * r * .72 * (1 - q * .93), huong(-Math.cos(k), -Math.sin(k)), q, k]; };
        add(112, t => {
          const c = got ? nguc(v) : [cx0, GY - 104]; if (t < 44) { ring(c[0], c[1], 150 * Math.min(1, t / 18), 2, '#7fb4ff'); }
          for (const s of S) { const [x, y, d, q, k] = vt(s, t); g.globalAlpha = Math.min(1, t / 8, (112 - t) / 14); if (q > 0 && q < 1) line(x + Math.cos(k) * 130, y + Math.sin(k) * 94, x, y, 5, '#cfeaff'); drawSword(x, y, d, 'real', .92); } g.globalAlpha = 1;
        }, t => {
          if (!got) return; if (t < 96 && v.hp > 0) { giu(v); v.alt = lerp(v.alt, 62, .1); }
          for (const s of S) if (!s.hit && t >= s.go + 5) { s.hit = 1; trung(a, 9); slashStar(...nguc(v), s.k, STEEL, 60); shake = 5; }
          if (t === 94) { flash = 10; stop = 5; const c = nguc(v); trung(a, 178, { kind: 'launch', kb: 9 }); thud(c[0], c[1], 150, PAL.kiem, {}); for (let i = 0; i < 6; i++) slashStar(c[0], c[1], i * .52, STEEL, 190); shake = 24; punch(.09, 18, c[0], c[1]); crack(c[0], 1); }
        });
      } }],
      [8, P(A1, 'u', 5, { x: 0, glow: '#ffffff' })], [22, P(A1, 'u', 6, { x: 0 })]] }
  });

  const TT = (n, o) => P(A2, 'kj', 0, { y: 0, x: 0, ...o }); // dáng bay của dạng 2, xúc tu mở như lúc nhảy
  const BAY = TT(0, { t: [[70, -210, 1], [-66, -226, 1], [-46, -60, 0], [44, -56, 0]], open: [.3, .3, .5, .5] });
  const cau = (x, y, r, t) => lowres(q => darkOrb(q, x, y, r, t, 1));
  them(2, {
    ku: { n: 'Hắc Vũ', k: [
      [8, { ...BAY, torso: -12, aF: 132, fF: 168, sa: 210 }, { fn: a => treo(a, 26) }],
      ...[0, 1, 2].map(i => [6, { ...BAY, torso: 14 + i * 5, aF: 70 - i * 10, fF: 74 - i * 10, sa: 66 - i * 12 }, { fn(a) {
        const f = a.face, [tx, ty] = nguc(), x = a.x + (40 + i * 8) * f, y = GY - a.alt - 150 + i * 34, k = Math.atan2(Math.max(50, ty - y), Math.max(80, (tx - x) * f));
        dan(a, { x, y, vx: Math.cos(k) * 13 * f, vy: Math.sin(k) * 13, r: 14, duoi: .05, dai: 7, ve(x, y, t, q, D) { BOPHIM.vet(D, 13, '#7d45d8', .7); cau(x, y, 17, t); },
          trung(x, y) { if (trung(a, 46, { kind: i === 2 ? 'launch' : 0, kb: 3 })) { curseHit(x, y, 46, f); shake = 6; } }, dat: x => blast(x, GY - 16, 34, PAL.chu, { air: 1, lite: 1 }) });
      } }]),
      [12, { ...BAY, torso: 18, aF: 50, fF: 52, sa: 40 }]] },
    ki: { n: 'Hắc Tinh', k: [
      [12, { ...BAY, torso: -14, aF: 150, fF: 178, sa: 214, glow: 1 }, { fn(a) { treo(a, 12, .8); add(12, t => cau(a.x + 10 * a.face, GY - a.alt - 230, 8 + t * 3.4, t)); } }],
      [60, { ...BAY, torso: 26, aF: 28, fF: 20, sa: 8, tL: -24, kL: -78, tR: 50, kR: -44, glow: 1, t: [[-40, -300, 1, 1.4], [40, -310, 1, -1.4], [-60, -240, 0], [60, -240, 0]], open: [.1, .1, .3, .3] }, { fn: a => lao(a, { v: 15, ve: (t, x, y) => cau(x + 16 * a.face, y - 22, 40 + t % 3 * 3, t), xong(a, x) {
        no(x, 1, '#b57bff', '#43207f'); flash = 6; blast(x, GY - 34, 150, PAL.chu, { up: 1 }); if (gan(x, 165, 220)) trung(a, 265, { kind: 'launch', kb: 9, tu: x });
      } }) }],
      [24, P(A2, 'sj', 1, { x: 0, aF: 30, fF: 16, sa: 4 })], [6, P(A2, 'sj', 3)]] },
    wi: { n: 'Lao Ngục Xúc Tu', k: [
      [14, P(A2, 'sj', 0, { glow: 1 }), { say: 'Đứng yên.', dark: 90 }],
      [70, P(A2, 'sj', 1, { x: 0, glow: 1 }), { fn(a) {
        const v = dm, x0 = v.x; let got = 0; shake = 8;
        add(84, t => {
          const x = got ? v.x : x0, k = Math.min(1, t / 8) * Math.min(1, (84 - t) / 12), si = got && t > 14 && t < 62 ? 1 - .22 * Math.max(0, Math.sin((t - 14) / 16 * Math.PI)) : 1;
          lowres(q => { q.fillStyle = '#150a2a'; q.beginPath(); q.ellipse(x, GY - 2, 104 * k, 13 * k, 0, 0, 7); q.fill(); q.fillStyle = '#43207f'; q.beginPath(); q.ellipse(x, GY - 2, 78 * k, 8 * k, 0, 0, 7); q.fill(); });
          [[-96, 1], [92, -1], [-52, 1], [56, -1]].forEach(([d, e], i) => { const u = Math.min(1, Math.max(0, t - i) / 8) * Math.min(1, (84 - t) / 12), h = (i < 2 ? 96 : 150) * u; if (h > 16) tentacle(x + d, GY + 6, x + d * .22 * si, GY - h - (got ? v.alt * .6 + Math.sin(t / 3 + i) * 5 : 0), 1, e, .1, u, d > 0 ? Math.PI * 1.06 : -Math.PI * .06); });
        }, t => {
          if (t === 7) { got = gan(x0, 96, 120) && trung(a, 30) ? 1 : 0; dust(x0, GY, 12, 0, 8); crack(x0, 0); }
          if (!got || v.hp <= 0) return; if (t < 64) { giu(v); v.alt = lerp(v.alt, 74, .12); }
          if (t === 22 || t === 38 || t === 54) { trung(a, 48); shake = 11; curseHit(...nguc(v), 54, a.face); }
          if (t === 64) { trung(a, 106, { kind: 'down' }); v.alt = 1; flash = 5; no(v.x, .8, '#b57bff', '#43207f'); }
        }, 0);
      } }],
      [14, P(A2, 'sj', 3)]] }
  });
}
