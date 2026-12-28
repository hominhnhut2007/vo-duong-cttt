/* Chiêu mới của Nha Trang: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [2.95, 4.1, 1];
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
        no(x, .9, '#ecd9ac', '#7d6a4a'); flash = 4; add(24, t => { g.globalAlpha = Math.min(1, (24 - t) / 9); dep(x, GY - 14, 0, 3.6); g.globalAlpha = 1; }, () => { }, 1); if (gan(x, 135, 180)) { trung(a, 245, { kind: 'launch', kb: 6, tu: x }); bach(x, GY - 170, 'BẠCH!!!', 1); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 9); }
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


  /* dạng 2, Khang: lửa, dung nham, không có chữ trong lúc đánh */
  them(2, {
    ku: { n: 'Quỷ Quyền Lưng Trời', k: [
      [7, P(A2, 'kj', 0, { torso: -10, tL: 10, kL: -70, tR: 60, kR: -40, aF: 146, fF: 176 }), { fn: a => treo(a, 30) }],
      ...[0, 1].map(i => [9, P(A2, 'kj', 1, { torso: 20 + i * 8, tL: -20, kL: -64, tR: 48, kR: -30, x: 0, ...(i ? { aB: 44, fB: 48, aF: -30, fF: 40 } : { aF: 52, fF: 56, aB: -40, fB: 40 }) }), { fn(a) { const f = a.face, [tx, ty] = nguc(), x = a.x + 40 * f, y = GY - a.alt - 76, k = Math.atan2(Math.max(40, ty - y), Math.max(80, (tx - x) * f)); whoosh();
        dan(a, { x, y, vx: Math.cos(k) * 16 * f, vy: Math.sin(k) * 16, r: 20, ve(x, y, t) { for (const [d, al] of [[34, .25], [17, .5], [0, 1]]) armField(x - Math.cos(k) * d * f, y - Math.sin(k) * d, f, 1.25, k, al); if (t % 2 === 0) for (let j = 0; j < 5; j++) sq(x - Math.cos(k) * f * (30 + j * 13) + rnd(-9, 9), y - Math.sin(k) * (30 + j * 13) + rnd(-9, 9), 7 - j, HOTC[Math.min(5, j + 1)]); },
          trung(x, y) { if (trung(a, 68, { kb: 5, kind: i ? 'launch' : 0 })) { hotStar(x, y, i ? 2 : 1, f); fireBurst(x, y, 16, 5, f); shake = 9; } }, dat(x) { fireBurst(x, GY - 8, 14, 5); lavaCrack(x, 0); } }); } }]),
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Quỷ Vẫn Tinh', k: [
      [10, P(A2, 'kj', 0, { torso: -12, tL: 10, kL: -70, tR: 60, kR: -40 }), { fn(a) { treo(a, 10, .9); roarSfx(.6); add(10, t => { if (t % 2 === 0) fireBurst(a.x, GY - a.alt - 60, 6, 4); }); } }],
      [60, P(A2, 'kj', 1, { torso: 14, tR: 26, kR: 14, tL: 40, kL: -70, aF: 100, fF: 140, aB: -90, fB: -60, x: 0 }), { fn: a => lao(a, { v: 20, ve(t, x, y) { for (let i = 0; i < 26; i++) { const u = i / 26, w = 30 * (1 - u); sq(x + Math.sin(i * 2.4 + t) * w, y - 20 - u * 190, 4 + (1 - u) * 14 & ~1, HOTC[Math.min(6, 1 + u * 5 | 0)]); } }, under: 1, xong(a, x) {
        thud(1); roarSfx(.8); flash = 7; shake = 26; punch(.08, 14, x, GY - 40); lavaCrack(clamp(x, 60, W - 60), 1); dust(x, GY, 16, 0, 10); debris(x, GY - 6, 14); BOPHIM.bung(x, GY - 40, 150, ['#ffc24a', '#d8361a'], 'lua'); fireBurst(x, GY - 20, 40, 9); for (const d of [0, -86, 86]) add(9, () => { }, t => { if (t === Math.abs(d) / 14 | 0) firePillar(x + d, d ? 1.1 : 1.6); }); if (gan(x, 160, 200)) { trung(a, 266, { kind: 'launch', kb: 8, tu: x }); if (dm.hp > 0) fling(dm, 7 * Math.sign(dm.x - x || 1), 11); }
      } }) }],
      [22, P(A2, 'sj', 0, { torso: 28, tL: -58, kL: -26, tR: 66, kR: -10, aF: 20, fF: 64, aB: -36, fB: 20, x: 0 })]] },
    /* W+J: hai tay đút túi, nghiêng người chờ. Trong 16 khung đầu mà địch vung đòn thường hay nhào vào vật thì lách khỏi (parry2 trong viewer.js), địch đánh hụt và hở. Bấm hớ thì mình hở */
    goi: { n: 'Lách Đòn', k: [
      [16, P(A2, 'dodge', 2, { x: 0, torso: -8, head: -4 }), { fn(a) { a.lach = T + (a.gate >= 8 ? 26 : 17); } }],
      [17, P(A2, 'dodge', 2, { x: 0 })]] }
  });
}
