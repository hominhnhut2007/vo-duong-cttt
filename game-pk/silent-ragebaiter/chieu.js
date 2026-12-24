/* Chiêu mới của Nha Trang: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [3, 3.8, 1];
  const NEM = { torso: 24, aF: 54, fF: 64, aB: -50, fB: -20, x: 0, tL: -20, kL: -64, tR: 48, kR: -30 }, KHUYU = { torso: 24, tL: -62, kL: -20, tR: 68, kR: -14, aF: 40, fF: 60 };
  /* chiếc dép lê: đế xốp hai lớp, quai chéo */
  const dep = (x, y, a, s = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const E = (rx, ry, c, oy = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, oy, rx, ry, 0, 0, 7); g.fill(); }; E(29, 12, '#1a1024', 1); E(26, 9.5, '#7d6a4a', 2); E(26, 8.5, '#d9c08a', -1); E(19, 5, '#ecd9ac', -2); g.strokeStyle = '#1a1024'; g.lineWidth = 9; g.beginPath(); g.moveTo(-2, 9); g.quadraticCurveTo(9, -19, 17, 6); g.stroke(); g.strokeStyle = '#3f5a3a'; g.lineWidth = 5.5; g.stroke(); g.restore(); };
  const bach = (x, y, s, to) => { slapSfx(); add(26, t => chip(s, x + rnd(-2, 2), y - t * 1.3, to ? 26 : 14, '#d84a3a', '#ffffff', pop(t, 26))); };

  them(1, {
    ku: { n: 'Dép Bay', k: [
      [8, P(A1, 'kj', 0, { aF: 140, fF: 172 }), { fn: a => treo(a, 22) }],
      [16, P(A1, 'kj', 0, NEM), { fn(a) { // bay chéo xuống rồi vòng về tay
        const f = a.face, [tx, ty] = nguc(), x0 = a.x + 40 * f, y0 = GY - a.alt - 104, k = Math.atan2(Math.max(40, ty + 10 - y0), Math.max(80, (tx - x0) * f)); let ok = 0, x = x0, y = y0; whoosh();
        add(34, t => { for (let i = 1; i < 4; i++) { g.globalAlpha = .16; dep(x - Math.cos(k) * f * 13 * i * (t < 17 ? 1 : -1), y - Math.sin(k) * 13 * i * (t < 17 ? 1 : -1), (t - i) * .7 * f, 1.1); } g.globalAlpha = 1; dep(x, y, t * .7 * f, 1.15); },
          t => { const d = 330 * Math.sin(Math.min(1, t / 34) * Math.PI); x = x0 + Math.cos(k) * d * f; y = Math.min(GY - 12, y0 + Math.sin(k) * d); const [cx, cy] = nguc(); if (ok < 2 && (ok === 0 || t > 20) && Math.abs(cx - x) < 46 && Math.abs(cy - y) < 90) { const lan = ok; ok = t > 20 ? 2 : 1; if (trung(a, lan ? 46 : 84, { kb: lan ? -3 : 4 })) { bach(cx, cy - 34, lan ? 'BỐP' : 'BẠCH'); shake = 7; } } });
      } }],
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Đáp Xuống Bằng Dép', k: [
      [10, P(A1, 'kj', 0, { smug: 1 }), { say: 'Ủa, đứng đó hả?', fn: a => treo(a, 10, .9) }],
      [60, P(A1, 'kj', 2, { torso: 6, tL: 26, kL: -44, tR: 58, kR: -20, aF: 96, fF: 130, aB: -80, fB: -50, x: 0 }), { fn: a => lao(a, { v: 13, ve(t, x, y) { dep(x, y + 12, 0, 3.6); for (const d of [-60, 0, 60]) line(x + d, y - 110, x + d, y - 200, 3, '#e8eaf0'); }, under: 1, xong(a, x) {
        no(x, .9, '#ecd9ac', '#7d6a4a'); flash = 4; add(24, t => { g.globalAlpha = Math.min(1, (24 - t) / 9); dep(x, GY - 14, 0, 3.6); g.globalAlpha = 1; }, null, 1); if (gan(x, 135, 180)) { trung(a, 245, { kind: 'launch', kb: 6, tu: x }); bach(x, GY - 170, 'BẠCH!!!', 1); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 9); }
      } }) }],
      [22, P(A1, 'sj', 0, { ...KHUYU, smug: 1 })]] },
    vi: { n: 'Mưa Dép', k: [
      [22, P(A1, 'wu', 1, { x: 0 }), { dark: 180, say: 'Nói ít thôi.', fn: () => ten('MƯA DÉP', '#ffe9b0', '#8a3a2a') }],
      [104, P(A1, 'wu', 2, { smug: 1 }), { fn(a) {
        let X = dm.x; for (let i = 0; i < 18; i++) { const t0 = i * 3.4 | 0, x = clamp(dm.x + rnd(-150, 150) * (i % 3 ? .55 : 1), 60, W - 60), r = rnd(0, 6), sg = i % 2 ? 1 : -1, s = rnd(1.1, 1.6);
          add(104, t => { if (t < t0) return; const u = Math.min(1, (t - t0) / 11), y = lerp(-60, GY - 12, u * u); g.globalAlpha = Math.min(1, (104 - t) / 14); dep(x - (1 - u) * 90 * sg, y, u < 1 ? r + t * .5 * sg : (i % 5 - 2) * .16, s); g.globalAlpha = 1; }, t => { if (t === t0 + 11) { dust(x, GY, 3, 0, 6); shake = Math.max(shake, 5); if (gan(x, 64, 210) && trung(a, 13, { tu: x })) { slapSfx(); const [cx, cy] = nguc(); if (i % 3 === 0) add(16, q => chip('BẠCH', cx + (i % 5 - 2) * 14, cy - 40 - q, 13, '#d84a3a', '#ffffff', pop(q, 16))); } } }); }
        add(104, t => { if (t < 64) return; const u = Math.min(1, (t - 64) / 15), y = lerp(-240, GY - 40, u * u); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(X - 170 * u | 0, GY, 340 * u | 0, 7); g.globalAlpha = Math.min(1, (104 - t) / 10); dep(X, y, u < 1 ? -.25 * a.face * (1 - u) : 0, 7.4); g.globalAlpha = 1; },
          t => { if (t < 66) X = clamp(lerp(X, dm.x, .2), 100, W - 100); if (t === 79) { flash = 9; stop = 6; shake = 28; no(X, 1.2, '#ecd9ac', '#7d6a4a'); if (gan(X, 180, 240)) { trung(a, 210, { kind: 'launch', kb: 7, tu: X }); if (dm.hp > 0) fling(dm, 7 * Math.sign(dm.x - a.x || 1), 12); } bach(X, GY - 190, 'BẠCH!!!', 1); } });
      } }],
      [16, P(A1, 'u', 3, { x: 0 })]] }
  });

  const ban = (x, y, r, k, al) => { g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(k); for (const [w, c] of [[1.16, '#1a1024'], [1, '#e8eaf0'], [.7, '#b9c0d0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, r * .72 * w, r * .8 * w, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(r * (.62 + .1 * (i % 3 ? 1 : 0)), (i - 1.5) * r * .36, r * .56 * w, r * .15 * w, (i - 1.5) * .1, 0, 7); g.fill(); } g.beginPath(); g.ellipse(-r * .05, -r * .86, r * .17 * w, r * .42 * w, .7, 0, 7); g.fill(); } g.restore(); }; // bàn tay gió
  them(2, {
    ku: { n: 'Tát Gió', k: [
      [7, P(A2, 'kj', 0, { aF: 104, fF: 176, palm: 1 }), { fn: a => treo(a, 28) }],
      ...[0, 1].map(i => [9, P(A2, 'kj', 0, { torso: 16 + i * 8, aF: 90 - i * 24, fF: 66 - i * 20, palm: 1, tL: -20, kL: -64, tR: 48, kR: -30 }), { fn(a) { const f = a.face, [tx, ty] = nguc(), x = a.x + 44 * f, y = GY - a.alt - 100, k = Math.atan2(Math.max(40, ty - y), Math.max(80, (tx - x) * f)); whoosh();
        dan(a, { x, y, vx: Math.cos(k) * 15 * f, vy: Math.sin(k) * 15, r: 22, ve(x, y, t, q) { const kk = f > 0 ? q : q; ban(x - Math.cos(q) * 26, y - Math.sin(q) * 26, 24, kk, .3); ban(x, y, 30, kk, .95); }, trung(x, y) { if (trung(a, 66, { kb: 5, kind: i ? 'launch' : 0 })) { bach(x, y - 34, 'CHÁT'); shake = 8; } }, dat: x => dust(x, GY, 8, f, 7) }); } }]),
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Rơi Tự Do', k: [
      [12, P(A2, 'kj', 0, { head: 16, lid: 1 }), { say: 'Mỏi quá…', fn(a) { treo(a, 12, .7); add(30, t => { for (let i = 0; i < 3; i++) chip('Z', a.x + 30 + i * 12, GY - a.alt - 190 - i * 16 - t * .5, 11 + i * 3, '#3a3d48', '#e8eaf0', pop(Math.max(0, t - i * 4), 26)); }); } }],
      [60, P(A2, 'kj', 0, { head: 10, lid: 1, torso: 8, tL: 24, kL: -46, tR: 56, kR: -22 }), { fn: a => lao(a, { v: 18, max: 200, ve: (t, x, y) => { for (let i = 0; i < 5; i++) line(x - 36 + i * 18, y - 120, x - 36 + i * 18, y - 230 - (i % 2) * 40, 2, 'rgba(232,234,240,.85)'); }, xong(a, x) {
        no(x, 1.1, '#e8eaf0', '#6b7284'); flash = 5; shake = 22; bubble(a, 'Ờ.'); add(24, t => { for (let i = 0; i < 3; i++) { const r = (t + i * 5) * 12; g.save(); g.translate(x, GY); g.scale(1, .22); ring(0, 0, r, Math.max(1, 8 - t / 4), `rgba(232,234,240,${clamp(1 - r / 300, 0, 1)})`); g.restore(); } }); if (gan(x, 165, 200)) { trung(a, 255, { kind: 'launch', kb: 8, tu: x }); if (dm.hp > 0) fling(dm, 9 * Math.sign(dm.x - x || 1), 9); }
      } }) }],
      [26, P(A2, 'sj', 0, { head: 8, lid: 1 })]] },
    wi: { n: 'Kệ', k: [
      [18, P(A2, 'i', 0), { say: '…', dark: 70 }],
      [46, P(A2, 'i', 2, { lid: 1 }), { fn(a) { // chữ KỆ bằng đá rơi xuống đầu địch
        let X = dm.x; const chu = (x, y, s, rot, al) => { g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `900 ${s}px "Arial Black","Segoe UI",sans-serif`; for (const [dy, w, c] of [[14, 20, '#1a1024'], [14, 6, '#4c5162'], [0, 20, '#1a1024']]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText('KỆ', 0, dy); } g.fillStyle = '#5d6375'; g.fillText('KỆ', 0, 12); g.fillStyle = '#c9cede'; g.fillText('KỆ', 0, 0); g.fillStyle = '#ffffff'; g.fillText('KỆ', -2, -4); g.fillStyle = '#c9cede'; g.fillText('KỆ', 1, 1); g.restore(); };
        add(70, t => { const u = clamp((t - 6) / 14, 0, 1), y = lerp(-170, GY - 14, u * u); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(X - 96 * u | 0, GY, 192 * u | 0, 6); chu(X, y + (t > 20 && t < 28 ? Math.sin(t * 2) * 3 : 0), 128, .04, Math.min(1, (70 - t) / 14)); },
          t => { if (t < 8) X = clamp(lerp(X, dm.x, .3), 100, W - 100); if (t === 20) { shake = 26; stop = 5; flash = 6; thud(1); no(X, 1.1, '#e8eaf0', '#6b7284'); if (gan(X, 118, 230)) { trung(a, 262, { kind: 'down', tu: X }); dm.en = Math.max(0, dm.en - 40); } } });
      } }],
      [10, P(A2, 'i', 0)]] }
  });
}
