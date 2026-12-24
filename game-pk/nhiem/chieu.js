/* Chiêu mới của Nhiệm: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I). Dạng 2 đã có W+I (Bất Khả Xúc). Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, no, giu, ten } = BOPHIM, bay = BOPHIM.dan, thud = v => tieng(v > .8 ? 'no' : 'sut', dm.x, v), whoosh = () => tieng('xe', me.x, .6);
  const fling = (v, vx) => add(26, () => { }, t => { if (['launch', 'down', 'hit'].includes(v.an)) v.x = clamp(v.x + vx * .9 ** t, 30, W - 30); }); // hất văng: trượt xa dần
  BOPHIM.hs = [2.25, 1.7, 1];
  const GOT = { air: 1, torso: -14, tR: 26, kR: 20, tL: 58, kL: -58, aF: -50, fF: -20, aB: 58, fB: 84, x: 0 };
  const KHUYU = P(A1, 'sj', 3, { torso: 22, tL: -46, kL: -58, tR: 60, kR: -6, x: 0 });
  them(1, {
    ku: { n: 'Vô Lê Lửa', k: [
      [7, P(A1, 'kj', 2, { torso: -10 }), { fn(a) { treo(a, 20); add(8, t => bongda(a.x + 30 * a.face, GY - a.alt - 40 - Math.sin(t / 8 * 3.1) * 24, 8, t * .4)); } }],
      [12, P(A1, 'kj', 1, { x: 0 }), { fn(a) { // tung bóng rồi sút chéo xuống, bóng cháy
        const f = a.face, [tx, ty] = nguc(), x = a.x + 44 * f, y = GY - a.alt - 46, k = Math.atan2(Math.max(36, ty + 10 - y), Math.max(80, (tx - x) * f)); whoosh(); thud(.6); shake = 6; lane(x, y, x + Math.cos(k) * 130 * f, y + Math.sin(k) * 130);
        bay(a, { x, y, vx: Math.cos(k) * 19 * f, vy: Math.sin(k) * 19, r: 15, dai: 7, ve(x, y, t, q, D) { D.forEach(([u, v], j) => { g.globalAlpha = .8 - j * .1; disc(u, v, 13 - j * 1.5, LUA[Math.min(5, 1 + (j >> 1))]); }); g.globalAlpha = 1; bongda(x, y, 9, t * .8 * f); }, trung(x, y) { if (trung(a, 126, { kind: 'down', kb: 5 })) { embers(x, y, 16, f > 0 ? 0 : 3.14); flare(x, y); shake = 10; } }, dat(x) { embers(x, GY - 6, 12); burn(x - 30, x + 30, 26, 14); quake(x, 70); } });
      } }],
      [12, P(A1, 'kj', 2)]] },
    ki: { n: 'Gót Sập Sân', k: [
      [11, P(A1, 'kj', 2, { torso: -20, tR: 128, kR: 122, tL: 10, kL: -64 }), { say: 'Coi chừng!', fn: a => treo(a, 11, .85) }],
      [60, { ...P(A1, 'kj', 1), ...GOT }, { fn: a => lao(a, { v: 17, ve(t, x, y) { for (let i = -2; i < 3; i++) tongue(x + 8 * a.face + i * 9, y + 6, 100 - Math.abs(i) * 26, 13, t + i * 3); }, under: 1, xong(a, x) {
        thud(1); no(x, 1, LUA[1], LUA[3]); flash = 5; quake(x, 200); tiles(x, 12, 130); burn(x - 120, x + 120, 36, 22); embers(x, GY - 14, 22); if (gan(x, 150, 180)) { trung(a, 250, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 10); }
      } }) }],
      [20, KHUYU]] },
    vi: { n: 'Một Trận Một Bóng', k: [
      [20, P(A1, 'sj', 0), { dark: 180, say: 'Bóng đâu?', fn() { ten('MỘT TRẬN MỘT BÓNG', '#fff3c0', '#c2410c'); } }],
      [78, { al: 0 }, { fn(a) { // biến địch thành trái bóng: lao như chớp sút qua sút lại hai mép sân, càng lúc càng nhanh
        const v = dm; let got = gan(v.x, 330, 230) && trung(a, 24) ? 1 : 0, s = v.x > a.x ? 1 : -1, i = 0, x0 = v.x, x1 = v.x, t0 = 0, t1 = 6; const N = [6, 19, 31, 42, 52, 61, 69], tr = [], h = [0, 60, 30, 84, 44, 96, 60]; whoosh(); if (got) flare(...nguc(v));
        a.sutTrung = got; if (!got) return;
        add(80, t => { tr.forEach(([x, y], j) => { g.globalAlpha = .34 - j * .045; disc(x, y, 30 - j * 3, LUA[Math.min(5, 1 + (j >> 1))]); }); g.globalAlpha = 1; },
          t => { if (v.hp <= 0) return; giu(v); const q = clamp((t - t0) / (t1 - t0), 0, 1); v.x = lerp(x0, x1, q); v.alt = lerp(h[Math.max(0, i - 1)], h[i] || 60, q) + Math.sin(q * 3.14) * 20; tr.unshift(nguc(v)); if (tr.length > 7) tr.pop();
            if (N.includes(t)) { i++; const cu = v.x; x0 = v.x; t0 = t; t1 = N[i] || t + 9; x1 = t === 69 ? clamp(a.x + 96 * a.face, 90, W - 90) : s > 0 ? W - 90 : 90; const d = x1 > cu ? 1 : -1; ghostKick(cu - 46 * d, v.alt, d, i); trung(a, 13); thud(.6); shake = 9 + i; mach(cu, nguc(v)[1], d > 0 ? 0 : 3.14, 46 + i * 6); s = -s; } });
        function ghostKick(x, alt, d, i) { add(12, t => ghostAt(a, x, alt * .8, d, i % 2 ? P(A1, 'j1', 2) : P(A1, 'kj', 1), 1 - t / 13, t > 3 ? 'rgba(255,150,60,.6)' : null)); }
      } }],
      [9, P(A1, 'j1', 0, { al: 1 }), { fn(a) { if (dm.hp > 0 && a.sutTrung) { giu(dm); dm.alt = 24; a.face = dm.x > a.x ? 1 : -1; dm.x = clamp(a.x + 84 * a.face, 40, W - 40); } focus(a.x + 84 * a.face, GY - 80, 120, 30, 'rgba(255,240,200,.75)', 9); } }],
      [9, P(A1, 'j1', 1), { fn(a) { if (!a.sutTrung) return; const v = dm, f = a.face, c = nguc(v); flash = 11; stop = 6; shake = 30; thud(1); trung(a, 226, { kind: 'launch', kb: 14 }); for (let i = 0; i < 3; i++) mach(c[0] + i * 40 * f, c[1], f > 0 ? 0 : 3.14, 90 - i * 18); embers(...c, 34, f > 0 ? -.2 : 3.34, 1, 9); burn(a.x, a.x + 300 * f, 44, 24); punch(.1, 18, ...c); if (v.hp > 0) fling(v, 17 * f, 9, { bounces: 2 }); } }],
      [20, P(A1, 'j1', 3)]] }
  });

  them(2, {
    ku: { n: 'Mưa Gai', k: [
      [6, P(A2, 'kj', 2, { torso: -14 }), { fn: a => treo(a, 26) }],
      [20, P(A2, 'kj', 1, { x: 0 }), { fn(a) { // năm gai ngà xoè quạt, găm xuống người địch
        const f = a.face, sd = rnd(0, 9); for (let i = 0; i < 5; i++) add(i * 3 + 1, () => { }, t => { if (t !== i * 3 || a.an !== 'ku') return; const [tx, ty] = nguc(), x = a.x + 34 * f, y = GY - a.alt - 40, k = Math.atan2(Math.max(30, ty + (i - 2) * 15 - y), Math.max(80, (tx - x) * f)); whoosh(); let zx = 0;
          bay(a, { x, y, vx: Math.cos(k) * 21 * f, vy: Math.sin(k) * 21, r: 12, dai: 3, ve(x, y, t, q, D) { if (D[2]) zap(D[2][0], D[2][1], x, y, 2, sd + i + (t >> 1), 7); needle(x, y, q, 30, 7, NGA); }, trung(x, y) { if (trung(a, 28, { kind: i === 4 ? 'down' : 0, kb: 1 })) { shock(x, y, 4, 34); shake = 5; } }, dat(x) { const q = Math.atan2(Math.sin(k), Math.cos(k) * f); add(24, t => { g.globalAlpha = Math.min(1, (24 - t) / 8); needle(x - Math.cos(q) * 10, GY - 8, q, 26, 6, NGA); g.globalAlpha = 1; }); shock(x, GY - 6, 3, 24); } }); }); } }],
      [8, P(A2, 'kj', 2)]] },
    ki: { n: 'Cầu Gai Sấm Sét', k: [
      [10, P(A2, 'kj', 0, { torso: 50 }), { say: 'Cuộn!', fn(a) { treo(a, 10, .9); add(10, t => spikeBall(a.x, GY - a.alt - 56, 12 + t * 3, t * .5, 2, 1)); } }],
      [60, P(A2, 'kj', 0, { al: 0 }), { fn(a) { const sd = rnd(0, 9); lao(a, { v: 20, ve(t, x, y) { for (const d of [-24, 24]) zap(x + d, y - 240, x + d * .4, y - 60, 3, sd + d + (t >> 1), 14); spikeBall(x, y - 40, 40, t * .7 * a.face, 2, 1); }, xong(a, x) {
        thud(1); no(x, 1, SET[1], SET[0]); flash = 6; quake(x, 230, 2); tiles(x, 14, 150); shock(x, GY - 30, 10, 130, 14); for (let i = 0; i < 9; i++) { const k = -Math.PI * (i + .5) / 9; add(22, t => { const r = 24 + ease(t / 22) * 110; g.globalAlpha = 1 - t / 23; needle(x + Math.cos(k) * r, GY - 20 + Math.sin(k) * r, k, 34, 8, NGA); g.globalAlpha = 1; }); } if (gan(x, 160, 200)) { trung(a, 264, { kind: 'launch', kb: 7, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 11); }
      } }); } }],
      [20, P(A2, 'sj', 0, { al: 1, torso: 22, tL: -46, kL: -58, tR: 60, kR: -6, x: 0 })]] }
  });
}
