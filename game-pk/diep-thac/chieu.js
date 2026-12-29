/* Chiêu mới của Thác Lác: K+U, K+I ở ba dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten, vet } = BOPHIM; BOPHIM.hs = [1.2, 1.45, 1.1] /* cố ý giữ số cũ khi hạ hệ số Thác ở arena.js: chiêu mới cũng nhẹ đi theo */; BOPHIM.cap = 1;
  const KHUYU = { torso: 24, tL: -40, kL: -58, tR: 56, kR: 6 };

  const tong = (a, x, d, o) => { if (gan(x, o.w || 80, 200)) trung(a, d, { ...o, tu: x }); };
  them(1, {
    ku: { n: 'Mô Tô Rơi', k: [
      [10, P(A1, 'kj', 0), { say: 'Xe rớt kìa!', fn: a => treo(a, 16) }],
      [16, P(A1, 'kj', 1), { fn(a) {
        const f = a.face, [tx] = nguc(), x = a.x - 50 * f, y = GY - a.alt - 190, n = 17, vx = clamp((tx - x) / n, -17, 17); let q = 0;
        dan(a, { x, y, vx, vy: (GY - 30 - y) / n - 2, g: .24, r: 34, ve(x, y, t) { vehicle('moto', x, y + 30, f, t * 13, .95); for (let i = 0; i < 3; i++) line(x - vx * (2 + i), y - 20 - i * 12, x - vx * (4 + i), y - 40 - i * 14, 2, '#d9fff0'); },
          trung(x, y) { trung(a, 128, { kind: 'down' }); sparks(x, y, '#ffcf6a', 14); no(x, .4, '#7dffbf', '#1f6d55'); }, dat(x) { no(x, .4, '#7dffbf', '#1f6d55'); tong(a, x, 80, { kb: 5 }); } });
      } }],
      [12, P(A1, 'kj', 2)]] },
    ki: { n: 'Cưỡi Xe Đáp Đất', k: [
      [10, P(A1, 'kj', 0), { say: 'Nhường đường!', fn: a => treo(a, 10, .9) }],
      [60, { ...P(A1, 'kj', 2), shout: true, torso: 8, tL: 24, kL: -52, tR: 62, kR: -18 }, { fn: a => lao(a, { v: 13, ve(t, x, y) { vehicle('car', x, y + 34, a.face, 14, 1.05); for (const d of [-50, 0, 50]) line(x + d, y - 110, x + d, y - 200, 3, '#d9fff0'); }, under: 1, xong(a, x) {
        const f = a.face; no(x, 1, '#ffcf6a', '#c8482a'); flash = 5; if (gan(x, 140, 180)) trung(a, 250, { kind: 'launch', kb: 8, tu: x });
        add(34, t => { g.globalAlpha = Math.min(1, (34 - t) / 10); vehicle('car', x, GY + 4 - Math.max(0, Math.sin(t / 7 * 1.6) * 16 * (1 - t / 34)), f, 0, 1.05); g.globalAlpha = 1; }, () => { }, 1);
      } }) }],
      [22, { ...P(A1, 'kj', 2), ...KHUYU, shout: true }]] },
    vi: { n: 'Sập Bãi Xe', k: [
      [22, { ...P(A1, 'kj', 0), torso: -12, tL: -14, kL: -16, tR: 16, kR: 10, aF: 150, fF: 176, shout: true }, { dark: 170, say: 'HẾT CHỖ GỬI RỒI!', fn: () => ten('SẬP BÃI XE', '#ffe04a', '#c8482a') }],
      [96, { ...P(A1, 'kj', 2), torso: 16, tL: -16, kL: -20, tR: 24, kR: 12, aF: 40, fF: 46, shout: true }, { fn(a) {
        const f = a.face, L = ['moto', 'car', 'moto', 'motoM', 'car', 'moto', 'car', 'moto', 'motoM', 'car'];
        L.forEach((n, i) => { const t0 = i * 6, x = clamp(dm.x + (i % 3 - 1) * 74 + (i * 37 % 40 - 20), 60, W - 60), big = n === 'car'; let yk = 0;
          add(130, t => { if (t < t0) return; const u = Math.min(1, (t - t0) / 12), y = lerp(-90, GY + 4 - (i % 4) * 10, u * u); if (u < 1) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 40 * u | 0, GY, 80 * u | 0, 5); } g.globalAlpha = Math.min(1, (130 - t) / 16); vehicle(n, x, y, i % 2 ? -f : f, u < 1 ? -30 + i * 9 : (i % 5 - 2) * 9, 1); g.globalAlpha = 1; },
            t => { if (t === t0 + 12) { shake = 12; dust(x, GY, 6, 0, 8); debris(x, GY - 10, 5); punch(.03, 8, x, GY - 40); if (gan(x, 84, 210)) trung(a, 17, { tu: x }); } }); });
        const x = clamp(dm.x, 90, W - 90); let X = x;
        add(116, t => { if (t < 68) return; const u = Math.min(1, (t - 68) / 14), y = lerp(-220, GY + 6, u * u); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(X - 110 * u | 0, GY, 220 * u | 0, 7); g.globalAlpha = Math.min(1, (116 - t) / 10); vehicle('car', X, y, f, u < 1 ? 10 : 0, 2.3); g.globalAlpha = 1; },
          t => { if (t < 68) X = clamp(lerp(X, dm.x, .16), 90, W - 90); if (t === 82) { flash = 9; stop = 5; no(X, 1.2, '#ffcf6a', '#c8482a'); shake = 28; if (gan(X, 165, 240)) trung(a, 205, { kind: 'launch', kb: 8, tu: X }); for (let i = 0; i < 3; i++) sparks(X - 60 + i * 60, GY - 60, '#ffcf6a', 14); } });
      } }],
      [18, { ...P(A1, 'kj', 2), torso: 6, tL: -14, kL: -16, tR: 18, kR: 10 }]] }
  });

  const NUOC = ['#e4f7f8', '#9ccbd3', '#5d8f9b', '#2f5f70'];
  const cot = (x, h, w, t) => { for (const [k, c] of [[1, NUOC[3]], [.78, NUOC[2]], [.52, NUOC[1]], [.2, NUOC[0]]]) { g.fillStyle = c; for (let y = 0; y < h; y += 6) { const q = w * k * (.82 + .18 * Math.sin(y / 17 + t / 2)) * (.7 + .3 * (1 - y / h)); g.fillRect(Math.round(x - q + Math.sin(y / 26 + t / 3) * 5), Math.round(GY - y - 6), Math.round(q * 2), 7); } } };
  const vay = (x, y, r, k, c, w) => { g.save(); g.translate(x, y); g.rotate(k); arc(0, 0, r - w, r, -72, 72, c, 1); g.restore(); };
  them(2, {
    ku: { n: 'Vây Nước', k: [
      [8, P(A2, 'kj', 0), { fn: a => treo(a, 20) }],
      ...[0, 1].map(i => [8, P(A2, 'kj', 1, { torso: 10 + i * 12, ...(i ? {} : { aF: 96, fF: 112 }) }), { fn(a) {
        const f = a.face, [tx, ty] = nguc(), x = a.x + 40 * f, y = GY - a.alt - 100, k = Math.atan2(Math.max(50, ty + 20 - y), Math.max(80, (tx - x) * f));
        dan(a, { x, y, vx: Math.cos(k) * 14 * f, vy: Math.sin(k) * 14, r: 24, dai: 6, ve(x, y, t, q, D) { D.forEach(([dx, dy], j) => disc(dx + (j % 2 ? 9 : -9), dy, Math.max(1, 7 - j), NUOC[j % 3])); vay(x, y, 42, q, NUOC[2], 15); vay(x, y, 40, q, NUOC[1], 9); vay(x, y, 38, q, NUOC[0], 4); },
          trung(x, y) { if (trung(a, 74, { kind: i ? 'down' : 0, kb: 3 })) { splash(x, 12); shake = 7; } }, dat: x => splash(x, 14) });
      } }]),
      [12, P(A2, 'kj', 2)]] },
    ki: { n: 'Thác Đổ', k: [
      [10, P(A2, 'kj', 0), { fn: a => { treo(a, 10, .8); splash(a.x, 6, .5); } }],
      [60, P(A2, 'kj', 1, { torso: 26, tL: -20, kL: -74, tR: 48, kR: -40 }), { fn: a => lao(a, { v: 16, ve(t, x, y) { for (let i = 0; i < 7; i++) disc(x + Math.sin(i * 1.9 + t) * 13, y - 120 - i * 26, 15 - i * 1.6, NUOC[i % 3]); }, xong(a, x) {
        splash(x, 30, 1.6); no(x, .8, NUOC[1], NUOC[2]); add(34, t => cot(x, 250 * Math.min(1, t / 6) * Math.min(1, (34 - t) / 14), 44, t)); add(26, t => { for (const s of [-1, 1]) { const q = 40 + t * 8, h = 70 * (1 - t / 26); for (let j = 0; j < 4; j++) disc(x + s * (q - j * 14), GY - h * (1 - j * .2) / 2, Math.max(2, h * .34 - j * 4), NUOC[j % 3]); } });
        if (gan(x, 170, 240)) trung(a, 250, { kind: 'launch', kb: 7, tu: x });
      } }) }],
      [22, P(A2, 'kj', 2, KHUYU)]] },
    wi: { n: 'Hố Nước Xoáy', k: [
      [14, P(A2, 'wu', 0), { say: 'Xuống đây.', fn: a => splash(a.x + 40 * a.face, 10, .7) }],
      [74, { torso: -6, head: -10, aF: 150, fF: 176, aB: -60, fB: -40, x: 0 }, { fn(a) {
        const v = dm, x0 = v.x; let got = 0; const R = 118;
        const nua = (t, k, sau) => { g.save(); g.beginPath(); g.rect(-400, sau ? GY - 60 : GY + 0, W + 800, 90); if (sau) { g.rect(0, 0, 0, 0); } for (let i = 7; i >= 0; i--) { const r = R * k * (i + 1) / 8; g.fillStyle = NUOC[(i + (t / 4 | 0)) % 4]; g.globalAlpha = .92; g.beginPath(); g.ellipse(x0 + Math.sin(t / 5 + i) * 3, GY + 1, r, r * .13, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore(); };
        add(88, t => { const k = Math.min(1, t / 10, (88 - t) / 12); nua(t, k, 1); }, () => { }, 1);
        add(88, t => { const k = Math.min(1, t / 10, (88 - t) / 12); // ba dải nước cuộn lên quanh người
          for (let s = 0; s < 3; s++) for (let i = 0; i < 26; i++) { const u = i / 26, q = t * .3 + s * 2.09 + u * 5, r = (R * .8 - u * 44) * k, x = x0 + Math.cos(q) * r, y = GY - 6 - u * 190 * k + Math.sin(q) * r * .16; if (Math.sin(q) > -.2 || u > .8) disc(x, y, Math.max(2, (9 - u * 5) * k), NUOC[(i + s) % 3]); } },
          t => {
            if (t < 12 && v.hp > 0 && Math.abs(v.x - x0) < R + 40 && !['dash'].includes(v.an)) v.x = lerp(v.x, x0, .05);
            if (t === 11) got = gan(x0, R, 130) && trung(a, 32) ? 1 : 0; if (!got || v.hp <= 0) return;
            if (t < 66) { giu(v); v.x = clamp(x0 + Math.sin(t / 4.2) * 34, 70, W - 70); v.alt = lerp(v.alt, 60 + t * .8, .12); }
            if (t > 14 && t < 60 && t % 9 === 0) { trung(a, 22); splash(v.x, 5, .6); }
            if (t === 66) { trung(a, 126, { kind: 'launch', kb: 5 }); splash(x0, 30, 1.7); shake = 18; flash = 4; add(26, q => cot(x0, 300 * Math.min(1, q / 5) * Math.min(1, (26 - q) / 12), 34, q)); }
          });
      } }],
      [12, P(A2, 'wu', 2)]] },
    /* W+J: cá thác lác con vọt từ chân mình, đớp xuống chỗ địch đứng lúc gọi. Cá bay cầu vồng 26 khung: thấy cá thì bước ra là né được */
    goi: { n: 'Cá Con Đớp', k: [
      [8, P(A2, 'j3', 0, { x: 0 })],
      [10, P(A2, 'j3', 1, { x: 0 }), { fn(a) {
        const x0 = a.x + 20 * a.face, x1 = clamp(nguc()[0], a.x - 300, a.x + 300), f = Math.sign(x1 - x0) || 1; splash(x0, 6, .6);
        add(26, t => {
          const u = t / 26, x = lerp(x0, x1 + 50 * f, u), y = GY - Math.sin(u * Math.PI) * 140;
          g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); g.rotate((u - .5) * 1.8);
          for (const [o, c] of [[2, '#1a1024'], [0, '#8f7850']]) { g.fillStyle = c; for (let i = -20; i <= 18; i++) { const w = Math.round(9 * Math.sin((i + 20) / 38 * Math.PI) ** .7) + o; g.fillRect(i, -w, 1, w * 2 + 1); } g.fillRect(-28 - o, -7 - o, 9 + o, 14 + o * 2); }
          g.fillStyle = '#fff6c8'; g.fillRect(9, -4, 4, 4); g.fillStyle = '#1a1024'; g.fillRect(11, -4, 2, 3); g.fillStyle = '#d3cdb0'; g.fillRect(-12, 3, 24, 3); g.restore();
        }, t => { if (t === 18 && !over && gan(x1, 70)) { trung(a, 100, { tu: x0 }); splash(x1, 6, .6); } });
      } }],
      [15, P(A2, 'j3', 2, { x: 0 })]] }
  });

  const VANG = '#ffd76a', MINT = '#7dffbf';
  const chuV = (x, y, s, t, al) => { g.globalAlpha = al; for (const [w, c] of [[16 * s, '#1f6d55'], [9 * s, MINT], [3 * s, '#ffffff']]) { line(x - 46 * s, y - 58 * s, x, y + 40 * s, w, c); line(x, y + 40 * s, x + 46 * s, y - 58 * s, w, c); } g.globalAlpha = 1; };
  const SHD3P = [ // Khiên Bão Tố: giơ khiên, cúi người lao, đập khiên, thu
    { gear: 'shd', torso: -8, head: 4, aF: 66, fF: 140, bl: 112, aB: 24, fB: 92, tL: -40, kL: -4, tR: 50, kR: 16, glow3: 1 },
    { gear: 'shd', torso: 20, head: 8, aF: 60, fF: 130, bl: 104, aB: 40, fB: 96, tL: -54, kL: -14, tR: 64, kR: 30, glow3: 1 },
    { gear: 'shd', torso: 26, head: 6, ...CROUCH, aF: 60, fF: 120, bl: 100, aB: 70, fB: 60, x: 10, glow3: 1 },
    { gear: 'shd', torso: 18, head: 2, ...CROUCH, aF: 60, fF: 120, bl: 100, aB: 50, fB: 70, x: 10 }];
  them(3, {
    ku: { n: 'Lôi Đạn Trút', k: [
      [8, P(A3, 'u', 0, { tL: -18, kL: -50, tR: 34, kR: -12 }), { fn: a => treo(a, 30) }],
      [26, P(A3, 'u', 1, { tL: -18, kL: -50, tR: 34, kR: -12, torso: 16 }), { fn(a) {
        for (let i = 0; i < 4; i++) add(i * 6 + 1, () => { }, t => { if (t !== i * 6 || a.an !== 'ku') return; const f = a.face, [tx, ty] = nguc(), x = a.x + 74 * f, y = GY - a.alt - 104, k = Math.atan2(ty + 10 - y, Math.max(60, (tx - x) * f)); sparks(x, y, MINT, 5);
          dan(a, { x, y, vx: Math.cos(k) * 19 * f, vy: Math.sin(k) * 19, r: 12, dai: 5, ve(x, y, t, q, D) { vet(D, 9, MINT, .8); disc(x, y, 9, MINT); disc(x, y, 5, '#ffffff'); if (D[3]) bolt(D[3][0], D[3][1], x, y, MINT); }, trung(x, y) { if (trung(a, 38, { kind: i === 3 ? 'launch' : 0, kb: 2 })) { sparks(x, y, MINT, 8); shake = 5; } }, dat: x => { sparks(x, GY - 8, MINT, 6); dust(x, GY, 3, 0, 5); } }); });
      } }],
      [10, P(A3, 'u', 2, { tL: -18, kL: -50, tR: 34, kR: -12 })]] },
    ki: { n: 'Phán Quyết', k: [
      [12, P(A3, 'kj', 0), { say: 'Quỳ xuống!', fn(a) { treo(a, 12, .8); const x = a.x; add(20, t => chuV(a.x, GY - a.alt - 250, .9, t, Math.min(1, t / 5, (20 - t) / 5))); } }],
      [60, P(A3, 'kj', 1, { torso: 24, tL: -20, kL: -74, tR: 48, kR: -40 }), { fn: a => lao(a, { v: 16, ve(t, x, y) { for (const d of [-18, 0, 18]) line(x + d, y - 130, x + d, y - 270, 4, d ? VANG : '#ffffff'); if (t % 2) bolt(x, y - 300, x + 20 * a.face, y - 30, MINT); }, xong(a, x) {
        no(x, 1, VANG, MINT); flash = 7; if (gan(x, 165, 220)) trung(a, 270, { kind: 'launch', kb: 7, tu: x });
        add(26, t => { chuV(x, GY - 90, 1.9, t, Math.min(1, (26 - t) / 14)); if (t < 14) for (const d of [-120, 0, 120]) bolt(x + d, -20, x + d * .5, GY, MINT); });
      } }) }],
      [22, P(A3, 'kj', 2, KHUYU)]] },
    /* W+J: Khiên Bão Tố (Nắm Đấm Hoàng Gia). Giơ khiên bão tố 10 khung rồi lao tới 140 px trong 10 khung: địch chạm khiên bị ủi đi theo.
     * Hết đà thì đập khiên xuống, sóng chấn trúng trong 90 px trước mặt thì quật ngã. Từ lúc giơ khiên tới lúc đập, Thác chịu đòn nhẹ đi 60% và không bị khựng, ngã, choáng (shd3 ở ult.js). Miễn phí, hồi 2 giây */
    goi: { n: 'Khiên Bão Tố', k: [
      [10, SHD3P[0], { say: 'Tường thành của Hoàng Đế!', fn: a => { a.shd3 = T + 32; sparks(a.x + 50 * a.face, GY - 110, '#ffd24a', 8); } }],
      [10, SHD3P[1], { fn(a) {
        const f = a.face, v = BOPHIM.foe(), x0 = a.x; let da = 0; if (typeof whoosh === 'function') whoosh();
        add(12, t => { const x = a.x; for (let i = 0; i < 4; i++) line(x - f * (40 + i * 18 + t * 3), GY - 50 - i * 22, x - f * (80 + i * 18 + t * 4), GY - 50 - i * 22, 3, i % 2 ? '#ffd24a' : '#fff6e0'); g.globalAlpha = .5 * (1 - t / 12); g.strokeStyle = '#ffe68a'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + 62 * f, GY - 104, 18, 58, 0, 0, 7); g.stroke(); g.globalAlpha = 1; });
        add(10, () => { }, t => { if (a.an !== 'goi' || over) return; a.x = clamp(x0 + 140 * f * ease((t + 1) / 10), 70, W - 70); const d = (v.x - a.x) * f; if (d > -20 && d < 78 && (v.alt || 0) < 60) v.x = clamp(a.x + 78 * f, 70, W - 70); if (t % 3 === 0) dust(a.x - 20 * f, GY, 2); }); // ủi địch chạm khiên đi theo
      } }],
      [6, SHD3P[2], { fn(a) {
        const f = a.face, x = a.x + 66 * f; a.shd3 = T + 6; shake = 12; flash = 3; crack(x, true); dust(x, GY, 12, 0, 8);
        add(24, t => { for (let i = 0; i < 2; i++) ring(x, GY - 4, 20 + t * (9 - i * 3), Math.max(1, 8 - t / 3), i ? '#fff6e0' : '#ffd24a'); if (t < 8) bolt(x, GY - 150, x + 10 * f, GY - 10, '#8fdcff'); });
        if (gan(x, 90) && trung(a, 95, { kind: 'down', kb: 10 })) { sparks(x, GY - 100, '#ffd24a', 14); shake = 16; }
      } }],
      [16, SHD3P[3]]] },
    /* W+I: Pháo Quỹ Đạo, tất trung. Gươm chỉ trời 10 khung. Địch đứng trong 240 px lúc bấm thì bị khoá: vòng ngắm đỏ bám theo chân địch, 22 khung sau cột sáng từ hạm đội giáng xuống đúng chỗ địch đang đứng, chạy đi đâu cũng trúng, hất tung.
     * Địch ngoài 240 px thì không khoá: vòng ngắm nằm yên ở mép tầm như bình thường. */
    wi: { n: 'Pháo Quỹ Đạo', k: [
      [10, P(A3, 'i', 0), { say: 'Hạm đội, khai hoả!', fn: a => ten('PHÁO QUỸ ĐẠO', '#ffe68a', '#2f7cf0') }],
      [30, P(A3, 'i', 0), { fn(a) {
        const v = BOPHIM.foe(), khoa = Math.abs(v.x - a.x) <= 240, R = 110, D = 22; let tx = clamp(clamp(v.x, a.x - 240, a.x + 240), 60, W - 60);
        add(D + 30, t => {
          if (t < D) { const k = 1 - t / D, r = (khoa ? 60 : R) * (.4 + .6 * k); g.globalAlpha = .5 + .5 * (t % 8 < 4); g.strokeStyle = '#ff4a3a'; g.lineWidth = 3; g.beginPath(); g.ellipse(tx, GY + 2, r, r * .18, 0, 0, 7); g.stroke(); line(tx - 14, GY + 2, tx + 14, GY + 2, 2, '#ff4a3a'); line(tx, GY - 12, tx, GY + 14, 2, '#ff4a3a'); g.globalAlpha = .25 + .35 * (t / D); line(tx, 0, tx, GY, 2 + t / 10, '#8fdcff'); g.globalAlpha = 1; return; }
          const q = t - D, w = 56 * Math.min(1, q / 3) * Math.max(0, 1 - q / 30); if (w <= 0) return;
          for (const [k, c] of [[1, '#2f7cf0'], [.66, '#8fdcff'], [.3, '#ffffff']]) { g.fillStyle = c; g.globalAlpha = .9; g.fillRect(Math.round(tx - w * k), 0, Math.round(w * k * 2), GY + 4); } g.globalAlpha = 1;
        }, t => {
          if (khoa && t < D) tx = clamp(v.x, 60, W - 60); // vòng ngắm bám theo địch
          if (t !== D || over) return; flash = 8; shake = 22; stop = 4; BOPHIM.bung(tx, GY - 20, 150, ['#e8f8ff', '#2f7cf0'], 'kim', {}); crack(tx, true);
          if (khoa || gan(tx, R, 230)) trung(a, 180, { kind: 'launch', kb: 7, tu: tx });
        });
      } }],
      [14, P(A3, 'i', 2)]] }
  });

  /* S+J đánh thường */
  BOPHIM.thuong(1, { n: 'Quét Dép', k: [[6, { torso: 22, ...CROUCH, aF: 40, fF: 90, aB: -20, fB: 30 }], [5, { torso: 8, tL: -64, kL: -26, tR: 88, kR: 82, fR: 18, aF: -20, fF: 30, aB: -60, fB: -30, x: 24 }, { hit: [58, 175, 4, 'down'], fn: a => BOPHIM.quet(a, '#ffffff', '#c8f0d8') }], [12, { torso: 18, ...CROUCH, x: 22 }]] });
// Dạng 3: S+J là Rìu Băng Phản Đòn (sj trong ult.js), đòn đỡ cận chiến theo ý chủ nhân vật
}
