/* Chiêu mới của Hồ Bố: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.53, 1.8, 1];
  const KHUYU = { torso: 28, tL: -46, kL: -64, tR: 60, kR: 4, x: 0 }, VANG = '#ffd94a', LAM = '#6fd8ff';
  const NEM = { torso: 26, aF: 50, fF: 58, aB: -60, fB: -20, x: 0, tL: -20, kL: -64, tR: 48, kR: -30 };

  them(1, {
    ku: { n: 'Phi Xích', k: [
      [8, P(A1, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 24) }],
      [18, P(A1, 'kj', 0, NEM), { fn(a) {
        const f = a.face, [tx, ty] = nguc(), y0 = GY - a.alt - 104, k = Math.atan2(clamp(ty + 20 - y0, 40, 400), Math.max(70, (tx - a.x) * f)); let len = 0, ok = 0;
        add(24, t => { const [x, y] = handOf(a), x1 = a.x + (40 + Math.cos(k) * len) * f, y1 = Math.min(GY - 6, y0 + Math.sin(k) * len); if (len > 0) chain(x, y, x1, y1, { sag: t > 10 ? 14 : 0, size: 1.15, tip: 'blade', glow: true }); },
          t => { len = t <= 9 ? t * 46 : Math.max(0, len - 34); const x1 = a.x + (40 + Math.cos(k) * len) * f, y1 = y0 + Math.sin(k) * len, [cx, cy] = nguc(); if (!ok && t <= 10 && Math.abs(cx - x1) < 46 && Math.abs(cy - y1) < 92) { ok = 1; if (trung(a, 122, { kind: 'down' })) { burstFx(cx, cy, 62, '#fff1b0'); shake = 9; if (dm.hp > 0) fling(dm, -5 * f, 3, { bounces: 0 }); } } if (t === 9 && y1 > GY - 20) { dust(x1, GY, 6, f, 7); crack(x1, 0); } });
      } }],
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Chùy Rơi', k: [
      [11, P(A1, 'kj', 0, { aF: 156, fF: 184, torso: -12 }), { say: 'Đỡ đi!', fn(a) { treo(a, 11, .8); add(11, t => { const [x, y] = handOf(a), q = t * .75; chain(x, y, x + Math.cos(q) * 92, y - 30 + Math.sin(q) * 34, { size: 1.35, tip: 'ball', glow: true }); }); } }],
      [60, P(A1, 'kj', 0, { ...NEM, torso: 32, aF: 34, fF: 38, tL: -24, kL: -80 }), { fn: a => lao(a, { v: 15, ve(t, x, y) { const [hx, hy] = handOf(a), by = Math.min(GY - 24, hy + 80); chain(hx, hy, x + 44 * a.face, by, { size: 1.5, tip: 'ball', glow: true }); for (const d of [-20, 20]) line(x + d, y - 120, x + d, y - 230, 3, '#fff1b0'); }, xong(a, x) {
        const X = x + 36 * a.face; no(X, 1, '#fff1b0', '#c08a2a'); flash = 5; rubble(X, GY - 8, 16); burstFx(X, GY - 30, 150, '#fff1b0'); if (gan(X, 145, 170)) { trung(a, 250, { kind: 'launch', kb: 5, tu: x }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 11, { bounces: 2 }); }
        add(22, t => { const [hx, hy] = handOf(a); chain(hx, hy, X, GY - 18, { size: 1.5, sag: 8, tip: 'ball' }); });
      } }) }],
      [24, P(A1, 'sj', 1, KHUYU)]] },
    vi: { n: 'Tứ Xích Phong Ấn', k: [
      [20, P(A1, 'wi', 0, { x: 0 }), { dark: 190, say: 'Đứng im đó.', fn: () => ten('TỨ XÍCH PHONG ẤN', '#ffe9a0', '#b0641c') }],
      [84, P(A1, 'kj', 0, { torso: -8, tL: -30, kL: -10, tR: 34, kR: 14, aF: 86, fF: 128, x: 0 }), { fn(a) {
        const v = dm, x0 = v.x, G = [[-250, 20], [250, 20], [-250, GY - 6], [250, GY - 6]]; let got = 0;
        add(86, t => { const c = nguc(v), q = t > 74 ? (86 - t) / 12 : 1; if (t < 8 && !got) for (const [dx, y] of G) disc(x0 + dx, y, 20 - t, '#2a1c10'); g.globalAlpha = q;
            G.forEach(([dx, y], i) => { const u = clamp((t - i * 3) / 7, 0, 1), X = got ? c[0] : x0, Y = got ? c[1] : GY - 104; if (u > 0) { const w = got && t > 24 ? Math.sin(t * 1.7 + i) * 3 : 0; chain(x0 + dx, y, lerp(x0 + dx, X, u), lerp(y, Y + (i > 1 ? 26 : -26), u) + w, { size: 1.25, tip: u < 1 ? 'blade' : 'ring', glow: true }); } });
            g.globalAlpha = 1; if (got && t > 22 && t < 74) { ring(c[0], c[1], 46 + Math.sin(t / 2) * 3, 4, '#fff1b0'); if (t % 5 < 2) bolt(c[0] + rnd(-60, 60), c[1] - 90, c[0], c[1], VANG); } },
          t => {
            if (t === 14) { got = gan(x0, 130, 260) && trung(a, 26) ? 1 : 0; shake = 14; if (got) { flash = 4; burstFx(...nguc(v), 90, '#fff1b0'); } }
            if (!got || v.hp <= 0) return; if (t < 74) { giu(v); v.alt = lerp(v.alt, 78, .14); v.x = x0 + (t % 4 < 2 ? 1.5 : -1.5); }
            if (t > 20 && t < 66 && t % 7 === 0) { trung(a, 14); shake = 7; sparks(...nguc(v), VANG, 6); }
            if (t === 72) { const f = v.x > a.x ? 1 : -1; a.face = f; v.x = clamp(a.x + 92 * f, 70, W - 70); v.alt = 20; } // giật thẳng về trước mặt
          });
      } }],
      [8, P(A1, 'j1', 1, { x: 26 }), { fn(a) { const v = dm, f = a.face; if (Math.abs(v.x - a.x) > 190 || v.hp <= 0) return; flash = 10; stop = 7; if (trung(a, 215, { kind: 'launch', kb: 14 })) { burstFx(v.x, GY - 110, 200, '#fff1b0'); shake = 28; punch(.1, 20, v.x, GY - 110); if (v.hp > 0) fling(v, 18 * f, 8, { bounces: 2, onWall: () => { crack(v.x, true); shake = 20; } }); for (let i = 0; i < 4; i++) bolt(a.x + 40 * f, GY - 110, v.x + 120 * f, GY - 190 + i * 50, VANG); } } }],
      [22, P(A1, 'j1', 2, { x: 26 })]] }
  });

  them(2, {
    ku: { n: 'Song Pháo Lưng Trời', k: [
      [8, P(A2, 'kj', 0), { fn: a => treo(a, 26) }],
      [22, P(A2, 'kj', 1), { fn(a) { const f = a.face; [[-34, -200, 0], [56, -176, 7]].forEach(([dx, dy, d], i) => gunsat(a, clamp(a.x + dx * f, 40, W - 40), Math.max(46, GY + dy - a.alt), nguc, { charge: 9, fire: 8, width: 20, k: 1.05, delay: d, onFire: () => { if (trung(a, 66, { kind: i ? 'down' : 0 })) { shake = 9; burstFx(...nguc(), 54, '#bfefff'); } } })); } }],
      [10, P(A2, 'kj', 2)]] },
    ki: { n: 'Quỹ Đạo Giáng', k: [
      [12, P(A2, 'kj', 0), { say: 'Hạ xuống.', fn(a) { treo(a, 12, .8); add(12, t => sat(a.x, GY - a.alt - 250 + t * 3, 1.6, t / 12, 0, t > 6)); } }],
      [60, P(A2, 'kj', 1, { torso: 10, tL: -14, kL: -60, tR: 44, kR: -24 }), { fn: a => lao(a, { v: 12, ve(t, x, y) { sat(x, y - 4, 1.5, 1, 0, true); laser(x, y + 26, x, GY, 34 + t % 3 * 4); disc(x, GY - 4, 26, '#ffffff'); }, under: 1, xong(a, x) {
        no(x, 1, '#bfefff', '#2f78dc'); flash = 6; burstFx(x, GY - 30, 170, '#bfefff'); add(18, t => { for (const d of [-96, 0, 96]) laser(x + d, 40, x + d, GY, (d ? 26 : 60) * (1 - t / 18)); }); if (gan(x, 160, 300)) trung(a, 265, { kind: 'launch', kb: 6, tu: x });
      } }) }],
      [22, P(A2, 'kj', 2, KHUYU)]] },
    wi: { n: 'Lồng Laser', k: [
      [12, P(A2, 'u', 0), { say: 'Đóng lồng.', dark: 80 }],
      [80, P(A2, 'u', 1), { fn(a) {
        const v = dm, x0 = v.x; let got = 0; const D = (t, i) => { const r = lerp(170, 74, ease(clamp((t - 20) / 44, 0, 1))), k = -Math.PI / 2 + i * 2.0944 + t * .03; return [x0 + Math.cos(k) * r, GY - 118 + Math.sin(k) * r * .82]; };
        add(80, t => { const al = Math.min(1, t / 8, (80 - t) / 8), Q = [0, 1, 2].map(i => D(t, i)); if (t > 12 && t < 68) for (let i = 0; i < 3; i++) laser(...Q[i], ...Q[(i + 1) % 3], 9 + Math.sin(t) * 2); Q.forEach(([x, y], i) => sat(x, y, 1.05, al, t / 30 + i, t > 12)); if (t < 14) reticle(x0, GY - 110, 90 - t * 3, t); },
          t => {
            if (t === 14) got = gan(x0, 130, 220) && trung(a, 30) ? 1 : 0; if (!got || v.hp <= 0) return;
            if (t < 66) { giu(v); v.x = lerp(v.x, x0, .2); v.alt = lerp(v.alt, 46, .1); if (t > 18 && t % 8 === 0) { trung(a, 18); sparks(...nguc(v), LAM, 7); shake = 6; } }
            if (t === 67) { flash = 7; shake = 20; const c = nguc(v); trung(a, 128, { kind: 'launch', kb: 8 }); add(16, q => { for (let i = 0; i < 3; i++) laser(...D(67, i), ...c, 26 * (1 - q / 16)); disc(...c, 54 * (1 - q / 16), '#ffffff'); }); burstFx(...c, 150, '#bfefff'); }
          });
      } }],
      [10, P(A2, 'u', 2)]] }
  });
}
