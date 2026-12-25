/* Chiêu mới của Côn dạng 1: K+U, K+I, tuyệt chiêu W+I. Dạng 2 nằm ở hukhong.js. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.6, 1.7, 1];
  const DAP = P(A1, 'sj', 1, { x: 0 }), MUC = ['#ff7a4a', '#7a1f1a'];
  const than = (D, w) => { if (D.length > 1) serpent([...D].reverse(), w); };
  /* rồng mực bay: đầu rồng và thân uốn theo đường đã bay */
  const rong = (a, x, y, vx, vy, s, o) => dan(a, { x, y, vx, vy, r: 24, dai: 14, life: 80, ...o, ve(x, y, t, q, D) { const P2 = D.filter((_, i) => i % 2 === 0).map(([px, py], i) => [px, py + Math.sin(t / 2.5 + i) * 5]); than(P2, 26 * s); g.save(); g.translate(x, y); const f = vx < 0 ? -1 : 1; g.rotate(Math.atan2(vy, Math.abs(vx)) * f); dragonHead(0, 0, f, s); g.restore(); } });

  them(1, {
    ku: { n: 'Mặc Long Phi Hạ', k: [
      [9, P(A1, 'kj', 0), { fn: a => treo(a, 20) }],
      [16, P(A1, 'kj', 1, { torso: 26 }), { fn(a) {
        const f = a.face, [tx, ty] = nguc(), x = a.x + 40 * f, y = GY - a.alt - 100, k = Math.atan2(Math.max(50, ty + 10 - y), Math.max(80, (tx - x) * f));
        rong(a, x, y, Math.cos(k) * 14 * f, Math.sin(k) * 14, .62, { trung(x, y) { if (trung(a, 128, { kb: 5, kind: 'down' })) { inkSplash(x, y, f, 14, '#e8543a'); shake = 9; } }, dat(x) { inkSplash(x, GY - 8, f, 12, '#e8543a'); crack(x, 0); } });
      } }],
      [12, P(A1, 'kj', 2)]] },
    ki: { n: 'Khai Sơn Côn', k: [
      [11, P(A1, 'kj', 0, { torso: -14, n: 230 }), { say: 'Bể đất!', fn: a => treo(a, 11, .85) }],
      [60, P(A1, 'kj', 1, { torso: 30, aF: 46, fF: 28, n: 22 }), { fn: a => lao(a, { v: 16, ve(t, x, y) { for (const d of [-22, 0, 22]) line(x + d, y - 130, x + d, y - 240, d ? 3 : 5, d ? '#ff9a6a' : '#fff3e0'); }, xong(a, x) {
        const X = x + 44 * a.face; no(X, 1, MUC[0], MUC[1]); flash = 5; for (const s of [-1, 1]) inkSplash(X, GY - 10, s, 16, '#e8543a'); if (gan(X, 145, 200)) { trung(a, 130, { kind: 'launch', kb: 5, tu: x }); add(8, () => { }, t => { if (t === 7 && dm.hp > 0) { trung(a, 120, { kind: 'launch', kb: 7, tu: x }); shake = 12; } }); }
        add(30, t => { const u = Math.min(1, t / 9), al = Math.min(1, (30 - t) / 12); g.globalAlpha = al; for (const s of [-1, 1]) { const L = []; for (let i = 0; i < 10; i++) L.push([X + s * (26 + i * 13), GY - 6 - Math.sin(i / 9 * 3.1) * 86 * u - (1 - i / 9) * 0]); serpent(L.reverse(), 18); dragonHead(X + s * 24, GY - 20 - 34 * u, -s, .5 * u); } g.globalAlpha = 1; });
      } }) }],
      [24, { ...DAP, aF: 40, fF: 26, n: 20 }]] },
    vi: { n: 'Mặc Long Xuyên Sân', k: [
      [22, P(A1, 'su', 0, { torso: -16 }), { dark: 190, say: 'Rồng ơi, dậy.', fn(a) { ten('MẶC LONG XUYÊN SÂN', '#fff1dc', '#b8301e'); const x = a.x; add(26, t => { for (let i = 0; i < 12; i++) { const k = i * .52 + t * .2, r = 130 * (1 - t / 26) + 20; disc(x + Math.cos(k) * r, GY - 130 + Math.sin(k) * r * .7, 4 + i % 3, i % 2 ? '#0d0912' : '#e8543a'); } }); } }],
      [44, P(A1, 'su', 1), { fn(a) {
        const v = dm, f = a.face, y0 = GY - 112; let got = 0, x = a.x - 200 * f, D = []; shake = 16; if (dm.alt < 250) got = 0;
        add(118, t => { if (t >= 44) return; than(D.filter((_, i) => i % 2 === 0), 46); dragonKing(x, D[0] ? D[0][1] : y0, f, .62, t, got ? .25 : .9, 0, false); },
          t => {
            if (t < 44) { x += 26 * f; D.unshift([x, y0 + Math.sin(t / 3.2) * 26]); if (D.length > 34) D.pop(); if (t % 3 === 0) { dust(x, GY, 3, -f, 8); shake = 9; }
              if (!got && v.hp > 0 && (x - v.x) * f > -70 && (x - v.x) * f < 90 && v.alt < 250) { got = trung(a, 96) ? 1 : 0; if (got) { flash = 6; stop = 4; inkSplash(v.x, GY - 110, f, 20, '#e8543a'); } }
              if (got && v.hp > 0) { giu(v); v.x = clamp(x + 60 * f, 70, W - 70); v.alt = lerp(v.alt, 60, .3); } }
          });
        a.rongBat = () => got;
      } }],
      [26, P(A1, 'su', 2), { fn(a) { // ngóc lên trời, rồng quấn thành vòng quanh địch
        const v = dm, got = a.rongBat(); if (!got || v.hp <= 0) return; const x0 = v.x;
        add(26, t => { const [cx, cy] = nguc(v), L = [], n = Math.min(26, 6 + t * 2); for (let i = 0; i < n; i++) { const k = i * .42 + t * .32; L.push([cx + Math.cos(k) * (62 + i * 1.6), cy + Math.sin(k) * 22 + (i - 13) * 5]); } serpent(L, 26); const h = L[L.length - 1]; dragonHead(h[0], h[1], Math.cos(t * .32) > 0 ? 1 : -1, .8); },
          t => { if (v.hp <= 0) return; giu(v); v.alt = lerp(v.alt, 190, .16); v.x = lerp(v.x, clamp(a.x + 150 * a.face, 90, W - 90), .12); if (t % 7 === 0) { trung(a, 16); shake = 7; } });
      } }],
      [30, P(A1, 'su', 3), { fn(a) {
        const v = dm; if (!a.rongBat() || v.hp <= 0) return; let y = -120; const X = clamp(a.x + 150 * a.face, 90, W - 90);
        add(30, t => { if (t > 9) return; g.save(); g.translate(X, y); g.rotate(Math.PI / 2 * a.face); dragonKing(0, 0, a.face, .62, t, .9, 0, false); g.restore(); const L = []; for (let i = 0; i < 9; i++) L.push([X + Math.sin(i + t) * 9, y - 30 - i * 30]); serpent(L.reverse(), 42); },
          t => { if (t < 8) { y = lerp(-120, GY - 90, (t / 7) ** 2); giu(v); v.x = X; v.alt = Math.max(0, Math.min(v.alt, GY - y - 90)); } if (t === 8) { v.alt = 1; flash = 10; stop = 6; no(X, 1.2, MUC[0], MUC[1]); trung(a, 188, { kind: 'launch', kb: 7 }); shake = 28; for (const s of [-1, 1]) inkSplash(X, GY - 20, s, 26, '#e8543a'); add(24, q => { for (let i = 0; i < 14; i++) { const k = i * .45, r = 40 + q * 12; disc(X + Math.cos(k) * r, GY - 30 + Math.sin(k) * r * .5, Math.max(1, 12 - q / 2), i % 2 ? '#0d0912' : '#e8543a'); } }); } });
      } }],
      [18, P(A1, 'su', 4)]] }
  });
}
