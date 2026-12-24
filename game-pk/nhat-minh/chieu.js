/* Chiêu mới của Côn: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.6, 1.7, 1];
  const vuot = (x, y, len, s, t) => { g.save(); g.translate(x, y); g.rotate(len ? Math.PI / 2 : -Math.PI / 2); dragonClaw(0, 0, 1, s, t); g.restore(); }; // len 1: vuốt bổ xuống, 0: thọc lên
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

  const HU = ['#c79bff', '#43207e'];
  them(2, {
    ku: { n: 'Trảo Hư Không', k: [
      [9, P(A2, 'kj', 0), { fn: a => treo(a, 28) }],
      [22, P(A2, 'kj', 1, { torso: 8, aF: 88, fF: 104, n: 96 }), { fn(a) { // cổng mở trên đầu địch, vuốt rồng bổ xuống
        const v = dm, x = v.x, y = Math.max(60, GY - 262 - v.alt * .5), f = a.face; portalFx(x, y, 44, 34); let ok = 0;
        add(34, t => { if (t < 9) return; const u = t < 15 ? (t - 9) / 6 : 1 - Math.max(0, t - 21) / 12; g.save(); g.beginPath(); g.rect(-300, y, W + 600, H); g.clip(); vuot(x, y - 60 + 150 * u * u, 1, .62, t); g.restore(); if (t > 13 && t < 22) for (const d of [-26, 0, 26]) line(x + d, y + 40, x + d + 14 * f, GY - 40, 4 * (1 - (t - 13) / 9) + 1, d ? '#8b4fe0' : '#ffffff'); },
          t => { if (t === 15 && !ok) { ok = 1; if (gan(x, 82, 260)) { trung(a, 132, { kind: 'down' }); inkSplash(v.x, GY - 110, f, 14, '#8b4fe0'); shake = 10; } } });
      } }],
      [10, P(A2, 'kj', 2)]] },
    ki: { n: 'Hư Giáng', k: [
      [8, P(A2, 'kj', 0), { say: 'Sau lưng.', fn: a => { treo(a, 14); portalFx(a.x, GY - a.alt - 90, 60, 16); } }],
      [6, P(A2, 'kj', 0, { al: 0 }), { fn(a) { const v = dm; a.x = clamp(v.x, 80, W - 80); a.alt = Math.max(150, Math.min(230, v.alt + 150)); portalFx(a.x, GY - a.alt - 90, 66, 24); } }],
      [60, P(A2, 'kj', 1, { torso: 30, aF: 46, fF: 28, n: 22, al: 1 }), { fn: a => lao(a, { v: 17, max: 90, ve(t, x, y) { for (const d of [-24, 0, 24]) line(x + d, y - 130, x + d, y - 260, d ? 4 : 6, d ? '#8b4fe0' : '#efe2ff'); }, xong(a, x) {
        no(x, 1, HU[0], HU[1]); flash = 6; for (const s of [-1, 1]) inkSplash(x, GY - 10, s, 16, '#8b4fe0'); portalFx(x, GY - 14, 84, 22); if (gan(x, 150, 220)) { trung(a, 135, { kind: 'launch', kb: 5, tu: x }); add(8, () => { }, t => { if (t === 7 && dm.hp > 0) { trung(a, 125, { kind: 'launch', kb: 7, tu: x }); shake = 12; } }); }
      } }) }],
      [22, P(A2, 'sj', 1, { x: 0, aF: 40, fF: 26, n: 20 })]] },
    wi: { n: 'Long Vực', k: [
      [16, P(A2, 'wu', 0), { say: 'Vực mở.', dark: 90 }],
      [72, P(A2, 'wu', 1), { fn(a) {
        const v = dm, x0 = v.x; let got = 0; const f = a.face;
        add(86, t => { const k = Math.min(1, t / 9, (86 - t) / 12); for (let i = 6; i >= 0; i--) { const r = 122 * k * (i + 1) / 7; g.fillStyle = ['#050208', '#150a2a', '#2a1450', '#43207e', '#5f30ad', '#8b4fe0', '#c79bff'][i]; g.beginPath(); g.ellipse(x0, GY, r, r * .13, 0, 0, 7); g.fill(); } }, () => { }, 1);
        add(86, t => { // ba vuốt rồng lần lượt thọc lên từ vực, cú cuối là đầu rồng đớp
          [[16, -60, 1], [30, 58, -1], [44, -8, 1]].forEach(([t0, d, s]) => { const q = t - t0; if (q < 0 || q > 16) return; const u = q < 5 ? q / 5 : 1 - (q - 5) / 11; g.save(); g.beginPath(); g.rect(-300, -100, W + 600, GY + 104); g.clip(); vuot(x0 + d, GY + 90 - 170 * u, 0, .62, t); g.restore(); });
          if (t > 58) { const q = t - 58, u = q < 7 ? q / 7 : 1 - Math.max(0, q - 14) / 12; g.save(); g.beginPath(); g.rect(-300, -200, W + 600, GY + 204); g.clip(); g.translate(x0, GY + 110 - 210 * clamp(u, 0, 1)); g.rotate(-Math.PI / 2 * f); dragonKing(0, 0, f, .6, t, q < 8 ? 1 : .15, 0, false); g.restore(); }
        }, t => {
          if (t < 14 && v.hp > 0 && Math.abs(v.x - x0) < 170 && v.an !== 'dash') v.x = lerp(v.x, x0, .06);
          if (t === 12) got = gan(x0, 124, 130) && trung(a, 26) ? 1 : 0; if (!got || v.hp <= 0) return;
          if (t < 65) { giu(v); v.x = lerp(v.x, x0, .1); v.alt = lerp(v.alt, 40, .1); }
          if (t === 21 || t === 35 || t === 49) { trung(a, 42); shake = 11; inkSplash(v.x, GY - 90, t === 35 ? -1 : 1, 12, '#8b4fe0'); }
          if (t === 65) { trung(a, 120, { kind: 'launch', kb: 4 }); flash = 7; stop = 4; shake = 22; inkSplash(v.x, GY - 120, f, 24, '#c79bff'); }
        });
      } }],
      [16, P(A2, 'wu', 2)]] }
  });
}
