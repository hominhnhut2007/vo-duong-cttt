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
        const vt = (s, t) => { const c = got ? nguc(v) : [cx0, GY - 74], mo = ease(Math.min(1, t / 18)), r = 150 * mo + 260 * (1 - mo), k = s.k + t * .055 + (t > 30 ? (t - 30) * .012 : 0); let q = clamp((t - s.go) / 6, 0, 1); q = q * q; return [c[0] + Math.cos(k) * r * (1 - q * .93), c[1] + Math.sin(k) * r * .72 * (1 - q * .93), huong(-Math.cos(k), -Math.sin(k)), q, k]; };
        add(112, t => {
          const c = got ? nguc(v) : [cx0, GY - 74]; if (t < 44) { ring(c[0], c[1], 150 * Math.min(1, t / 18), 2, '#7fb4ff'); }
          for (const s of S) { const [x, y, d, q, k] = vt(s, t); g.globalAlpha = Math.min(1, t / 8, (112 - t) / 14); if (q > 0 && q < 1) line(x + Math.cos(k) * 130, y + Math.sin(k) * 94, x, y, 5, '#cfeaff'); drawSword(x, y, d, 'real', .92); } g.globalAlpha = 1;
        }, t => {
          if (!got) return; if (t < 96 && v.hp > 0) { giu(v); v.alt = lerp(v.alt, 62, .1); }
          for (const s of S) if (!s.hit && t >= s.go + 5) { s.hit = 1; trung(a, 9); slashStar(...nguc(v), s.k, STEEL, 60); shake = 5; }
          if (t === 94) { flash = 10; stop = 5; const c = nguc(v); trung(a, 178, { kind: 'launch', kb: 9 }); thud(c[0], c[1], 150, PAL.kiem, {}); for (let i = 0; i < 6; i++) slashStar(c[0], c[1], i * .52, STEEL, 190); shake = 24; punch(.09, 18, c[0], c[1]); crack(c[0], 1); }
        });
      } }],
      [8, P(A1, 'u', 5, { x: 0, glow: '#ffffff' })], [22, P(A1, 'u', 6, { x: 0 })]] }
  });

  /* W+J dạng 2: tay thứ ba của DEEKAY. Khe bóng mở sau lưng chỗ địch đang đứng, một nhịp sau tay quỷ mới cào xuống: thấy khe thì bước ra hoặc lướt là né được */
  them(2, {
    goi: { n: 'Tay Quỷ', k: [
      [9, P(A2, 'j3', 0, { x: 0 }), { fn(a) {
        const f = a.face, x = clamp(nguc()[0], a.x - 340, a.x + 340), flip = Math.floor(T / 48) % 2 ? 1 : -1, y0 = GY + (flip > 0 ? -150 : -46), kx = -f * 104, kieu = flip > 0 ? 1 : 0;
        add(38, t => { const m = Math.min(1, t / 5) * Math.min(1, (38 - t) / 7); if (m <= 0) return; kheBong(x + kx, y0, Math.atan2(GY - 74 - y0, -kx), m * .9, t);
          if (t > 15) { const v = t - 16, u = v < 7 ? ease(clamp((v - 1) / 6, 0, 1)) : 1 - ease(clamp((v - 9) / 11, 0, 1)), s = clamp((v - 3) / 6, 0, 1); tayKhe(x + kx, y0, x + f * 8, GY - 74 + lerp(-flip * 34, flip * 26, s), u, 1.05, .96, kieu); }
        }, t => { if (t === 21 && !over && gan(x, 70)) trung(a, 100, { tu: x + kx }); }, 1);
      } }],
      [8, P(A2, 'j3', 1, { x: 0 })], [15, P(A2, 'j3', 2, { x: 0 })]] }
  });
}
