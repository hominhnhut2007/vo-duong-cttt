/* Sàn đấu động "Võ Đường CTTT": vẽ hoàn toàn bằng canvas, không cần ảnh.
 *   SAN.draw(ctx, heat)  vẽ cả màn 800x450. heat 0..1: khán giả hào hứng cỡ nào (sân đấu tăng khi có đòn trúng, K.O.).
 *   SAN.thumb()          ảnh tĩnh cho ô chọn sàn.   SAN.menu(ctx)  đèn quét và pháo giấy cho menu chính.
 * Phần đứng yên (tường, cột, sàn gỗ) vẽ một lần rồi giữ lại, mỗi khung chỉ vẽ phần động. Mọi toạ độ chẵn 2 px cho ra nét pixel. */
(() => {
  const W = 800, H = 450, FLOOR = 346, S = Math.sin, TAU = 6.283;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const e2 = v => Math.round(v / 2) * 2;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(e2(x), e2(y), Math.max(2, e2(w)), Math.max(2, e2(h))); };
  const rnd = s => { const v = S(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const MOON = { x: 400, y: 212, r: 92 }; // cửa sổ tròn giữa tường
  let back = null, wall = null, glow = null, shine = null, crowd = null, t0 = 0;

  function disc(g, x, y, r, c) { g.fillStyle = c; for (let j = -r; j < r; j += 2) { const w = Math.sqrt(Math.max(0, r * r - (j + 1) ** 2)); g.fillRect(e2(x - w), e2(y + j), e2(w * 2), 2); } }

  /* bầu trời đêm và núi sau cửa sổ tròn */
  function buildBack() {
    const c = mk(W, H), g = c.getContext('2d'), sky = ['#1b1c4a', '#262560', '#3a2f74', '#573a82', '#7d4a88', '#a85f86', '#d07f80'];
    sky.forEach((k, i) => R(g, MOON.x - 100, 112 + i * 26, 200, 28, k));
    for (let i = 0; i < 34; i++) R(g, MOON.x - 92 + rnd(i) * 184, 118 + rnd(i + 50) * 90, 2, 2, i % 3 ? '#b8b4e8' : '#ffffff');
    disc(g, 434, 176, 26, '#ffe9b0'); disc(g, 434, 176, 22, '#fff6d8'); disc(g, 426, 170, 5, '#f3dfa6'); disc(g, 442, 184, 4, '#f3dfa6');
    for (let x = 300; x < 500; x += 2) { R(g, x, 258 - S(x / 23) * 13 - S(x / 9 + 1) * 5, 2, 60, '#4a3470'); R(g, x, 278 - S(x / 17 + 2) * 9 - S(x / 7) * 3, 2, 40, '#33265a'); }
    for (let k = 0; k < 4; k++) { const y = 236 + k * 13, w = 20 + k * 7; R(g, 346 - w / 2, y, w, 4, '#1d1740'); R(g, 346 - w / 2 - 3, y - 2, 4, 3, '#1d1740'); R(g, 346 + w / 2 - 1, y - 2, 4, 3, '#1d1740'); R(g, 346 - w / 2 + 5, y + 4, w - 10, 10, '#2a2152'); R(g, 344, y + 6, 4, 5, '#ffcf6a'); }
    R(g, 345, 224, 3, 12, '#1d1740');
    return c;
  }

  function scroll(g, x, y, a, b) { // câu đối treo tường
    R(g, x - 23, y - 6, 46, 7, '#3a2016'); R(g, x - 20, y, 40, 132, '#8e1f22'); R(g, x - 16, y + 4, 32, 124, '#f0dcae'); R(g, x - 23, y + 130, 46, 7, '#3a2016');
    g.font = '900 23px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.fillStyle = '#2a1a1c'; [a, b].forEach((w, i) => { g.save(); g.translate(x, y + 36 + i * 60); const k = Math.min(.8, 27 / g.measureText(w).width); g.scale(k, 1.15); g.fillText(w, 0, 6); g.restore(); });
    R(g, x + 4, y + 112, 9, 10, '#c22a26');
  }

  /* tường, cột, mái, sàn: đục sẵn lỗ cửa sổ tròn */
  function buildWall() {
    const c = mk(W, H), g = c.getContext('2d');
    R(g, 0, 0, W, FLOOR, '#c9a878'); for (let i = 0; i < 260; i++) R(g, rnd(i) * W, 70 + rnd(i + 9) * 250, 6 + rnd(i + 3) * 16, 2, i % 2 ? '#c2a070' : '#d2b284');
    const sh = g.createLinearGradient(0, 0, 0, FLOOR); sh.addColorStop(0, 'rgba(30,14,34,.86)'); sh.addColorStop(.4, 'rgba(54,24,36,.5)'); sh.addColorStop(1, 'rgba(46,20,30,.42)'); g.fillStyle = sh; g.fillRect(0, 0, W, FLOOR);
    // xà ngang và ván ốp chân tường
    R(g, 0, 0, W, 66, '#2a1620'); for (let x = 0; x < W; x += 50) { R(g, x, 0, 24, 66, '#351c26'); R(g, x, 0, 3, 66, '#4a2830'); }
    R(g, 0, 66, W, 14, '#5a2c26'); R(g, 0, 66, W, 3, '#7c4030'); R(g, 0, 78, W, 3, '#1f0f18');
    R(g, 0, 296, W, 50, '#43222a'); for (let x = 0; x < W; x += 26) { R(g, x, 296, 2, 50, '#2c1520'); R(g, x + 2, 296, 2, 50, '#56303a'); } R(g, 0, 294, W, 4, '#6e3c36');
    // vành cửa sổ tròn
    disc(g, MOON.x, MOON.y, MOON.r + 12, '#24121c'); disc(g, MOON.x, MOON.y, MOON.r + 9, '#7c4030'); disc(g, MOON.x, MOON.y, MOON.r + 4, '#4a2428');
    g.globalCompositeOperation = 'destination-out'; disc(g, MOON.x, MOON.y, MOON.r, '#000'); g.globalCompositeOperation = 'source-over';
    // bốn cột gỗ
    for (const x of [12, 250, 522, 760]) { R(g, x - 2, 66, 32, 282, '#1f0f18'); R(g, x, 66, 28, 280, '#6b3228'); R(g, x + 3, 66, 5, 280, '#96503a'); R(g, x + 20, 66, 8, 280, '#4a2024'); for (const y of [92, 286]) { R(g, x - 3, y, 34, 9, '#c79a3a'); R(g, x - 3, y, 34, 3, '#f2d27a'); } R(g, x - 6, 334, 40, 14, '#3a2630'); R(g, x - 6, 334, 40, 3, '#5c404a'); }
    scroll(g, 206, 116, 'TÔN', 'SƯ'); scroll(g, 594, 116, 'TRỌNG', 'ĐẠO');
    // giá binh khí
    const rack = (x, d) => { R(g, x, 196, 108, 5, '#2c1520'); R(g, x, 262, 108, 5, '#2c1520'); R(g, x + 4, 186, 5, 112, '#3a1c22'); R(g, x + 99, 186, 5, 112, '#3a1c22');
      [0, 1, 2, 3].forEach(i => { const X = x + 20 + i * 22; R(g, X, 136 + (i % 2) * 14, 4, 158 - (i % 2) * 14, i % 2 ? '#a8743c' : '#7c4a2c'); const y = 136 + (i % 2) * 14, k = (i + d) % 4;
        if (k === 0) { R(g, X - 2, y - 22, 8, 22, '#c8d0dc'); R(g, X, y - 28, 4, 8, '#eef4fa'); R(g, X - 4, y, 12, 4, '#c22a26'); }
        if (k === 1) { R(g, X - 2, y - 4, 8, 6, '#d8a83c'); }
        if (k === 2) { R(g, X - 2, y - 26, 12, 26, '#b4bcc8'); R(g, X + 6, y - 30, 6, 14, '#e4eaf2'); R(g, X - 4, y, 12, 4, '#d8a83c'); }
        if (k === 3) { for (const q of [-6, 0, 6]) R(g, X + q, y - 18, 3, 18, '#c8d0dc'); R(g, X - 6, y - 2, 16, 4, '#8a94a4'); } }); };
    rack(56, 0); rack(638, 2);
    // sàn gỗ theo phối cảnh
    R(g, 0, FLOOR, W, H - FLOOR, '#8a4f30');
    const rows = [0, 8, 18, 31, 47, 67, 92, 124];
    rows.forEach((y, i) => { const y0 = FLOOR + y, h = (rows[i + 1] || 124) - y; for (let k = -1; k < 11; k++) { const w = 74 + i * 14, x = k * w + (i % 2) * w / 2 - i * 20; R(g, x, y0, w, h, ['#8a4f30', '#935635', '#81482c', '#98603a'][(k + 5 + i * 3) % 4]); R(g, x, y0, 2, h, '#5e3020'); for (let q = 0; q < 3; q++) R(g, x + rnd(i * 40 + k * 3 + q) * w * .7, y0 + rnd(k * 7 + q + i) * h, 14 + rnd(q + k) * 22, 2, 'rgba(70,32,20,.35)'); } R(g, 0, y0, W, 2, '#5e3020'); R(g, 0, y0 + 2, W, 2, 'rgba(255,205,140,.13)'); });
    // thảm đấu đỏ, viền vàng, huy hiệu giữa thảm
    const mat = (y, x0, x1, c) => R(g, x0, y, x1 - x0, 2, c);
    for (let y = 376; y < 438; y += 2) { const u = (y - 376) / 62, x0 = 96 - u * 58, x1 = W - x0, ed = y < 380 || y > 432; mat(y, x0, x1, ed ? '#d8a83c' : '#a3282c'); if (!ed) { mat(y, x0, x0 + 6, '#d8a83c'); mat(y, x1 - 6, x1, '#d8a83c'); mat(y, x0 + 12, x0 + 14, '#7c1a22'); mat(y, x1 - 14, x1 - 12, '#7c1a22'); if (y % 6 === 0) mat(y, x0 + 16, x1 - 16, '#9a2428'); } }
    for (let j = -20; j <= 20; j += 2) { const w = Math.sqrt(1 - (j / 21) ** 2) * 112, v = Math.sqrt(Math.max(0, 1 - (j / 17) ** 2)) * 102; mat(406 + j, 400 - w, 400 + w, '#d8a83c'); if (Math.abs(j) < 17) mat(406 + j, 400 - v, 400 + v, '#8c1f26'); }
    g.save(); g.translate(400, 415); g.scale(1, .5); g.font = '900 54px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#e8bc4c'; g.fillText('CTTT', 0, 0); g.restore();
    const fs = g.createLinearGradient(0, FLOOR, 0, H); fs.addColorStop(0, 'rgba(30,12,28,.5)'); fs.addColorStop(.3, 'rgba(30,12,28,.12)'); fs.addColorStop(1, 'rgba(30,12,28,.4)'); g.fillStyle = fs; g.fillRect(0, FLOOR, W, H - FLOOR);
    // trống lớn hai bên (mặt trống vẽ động)
    return c;
  }

  function soft(r, col) { const c = mk(r * 2, r * 2), g = c.getContext('2d'), k = g.createRadialGradient(r, r, 0, r, r, r); k.addColorStop(0, col); k.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = k; g.fillRect(0, 0, r * 2, r * 2); return c; }

  /* môn sinh ngồi dọc tường: áo võ trắng, đai mỗi người một màu */
  const SKIN = ['#e8b48c', '#d89a70', '#f0c4a0', '#c88860'], HAIR = ['#1c1420', '#2c1c1c', '#3a2418', '#16121c'], BELT = ['#c22a26', '#2c62b8', '#e8bc4c', '#1c1420', '#3f9a58'];
  function buildCrowd() { return Array.from({ length: 24 }, (_, i) => ({ x: 42 + i * 31 + (rnd(i) - .5) * 9, s: rnd(i + 20), skin: SKIN[i * 7 % 4], hair: HAIR[i * 5 % 4], belt: BELT[i * 3 % 5], long: rnd(i + 70) > .6, fan: rnd(i + 33) > .82 })); }
  function pupil(g, p, t, heat) {
    const beat = t / 60 * (3 + p.s) + p.s * 9, jump = heat * Math.max(0, S(beat * 2.2)) * (9 + p.s * 7), sway = S(beat * .5) * 1.4, x = p.x + sway, y = 346 - jump - (S(beat * .6) > .3 ? 2 : 0), up = heat > .28 && p.s > .25;
    R(g, x - 12, y - 10, 24, 12, '#d8d2e0'); R(g, x - 10, y - 26, 20, 18, '#f0ecf4'); R(g, x + 4, y - 26, 6, 18, '#cfc8dc'); R(g, x - 2, y - 26, 4, 8, p.skin); R(g, x - 10, y - 12, 20, 4, p.belt);
    if (up) { const w = S(beat * 2.2 + 1) * 4; R(g, x - 14 - w / 2, y - 44, 5, 20, '#e4deec'); R(g, x + 9 + w / 2, y - 44, 5, 20, '#cfc8dc'); R(g, x - 14 - w / 2, y - 48, 5, 5, p.skin); R(g, x + 9 + w / 2, y - 48, 5, 5, p.skin); if (p.fan) { R(g, x + 6 + w / 2, y - 62, 12, 15, p.belt); R(g, x + 8 + w / 2, y - 60, 3, 11, '#fff6e0'); } }
    else { R(g, x - 13, y - 24, 5, 14, '#e4deec'); R(g, x + 8, y - 24, 5, 14, '#cfc8dc'); }
    R(g, x - 7, y - 40, 14, 14, p.skin); R(g, x - 8, y - 43, 16, 7, p.hair); R(g, x - 8, y - 40, 3, p.long ? 14 : 6, p.hair); if (p.long) R(g, x + 6, y - 40, 3, 14, p.hair);
    const blink = (t + p.s * 400) % 190 < 6; if (!blink) { R(g, x - 4, y - 34, 2, 3, '#1c1420'); R(g, x + 3, y - 34, 2, 3, '#1c1420'); } if (up) R(g, x - 1, y - 30, 4, 3, '#7c1a22');
  }

  function drum(g, x, t, heat) { // trống: mặt trống rung theo nhịp, dùi gõ khi sân nóng
    const b = Math.max(0, S(t / 60 * (heat > .28 ? 13 : 3.2) + x)) ** 6, r = 27 + b * 1.6;
    R(g, x - 30, 338, 8, 16, '#3a1c22'); R(g, x + 22, 338, 8, 16, '#3a1c22'); disc(g, x, 316, 32, '#24121c'); disc(g, x, 316, 30, '#a3282c'); disc(g, x, 316, r, '#f0dcae'); disc(g, x, 316, 14, '#c22a26'); disc(g, x, 316, 10, '#f0dcae'); disc(g, x, 316, 5, '#c22a26');
    for (let i = 0; i < 12; i++) R(g, x + Math.cos(i * TAU / 12) * 29 - 1, 316 + S(i * TAU / 12) * 29 - 1, 3, 3, '#f2d27a');
  }

  function lantern(g, x, len, t, i, heat) {
    const a = S(t / 60 * 1.1 + i * 1.7) * (.07 + heat * .08), bx = x + S(a) * len, by = 78 + Math.cos(a) * len, fl = .82 + .1 * S(t / 9 + i * 2.1) + .08 * S(t / 3.7 + i);
    g.strokeStyle = '#1f0f18'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 78); g.lineTo(bx, by); g.stroke(); g.lineWidth = 1;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * fl; g.drawImage(glow, bx - 80, by - 62); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    R(g, bx - 8, by - 2, 16, 4, '#c79a3a'); [[10, 2], [15, 4], [18, 14], [15, 4], [10, 2]].reduce((y, [w, h]) => { R(g, bx - w, y, w * 2, h, '#d8322c'); R(g, bx - w * .5, y, w, h, fl > .84 ? '#ffb054' : '#ff9a44'); R(g, bx + w - 4, y, 4, h, '#a01f26'); return y + h; }, by + 2); R(g, bx - 8, by + 28, 16, 4, '#c79a3a');
    const tx = S(a - .25 * S(t / 60 * 1.1 + i * 1.7 - .7)) * 7; for (let k = 0; k < 5; k++) R(g, bx - 1 + tx * k / 5, by + 32 + k * 4, 3, 4, k < 1 ? '#f2d27a' : '#c22a26');
  }

  function sign(g, t) { // hoành phi treo bằng hai dây, lắc nhẹ
    const a = S(t / 60 * .8) * .008; g.save(); g.translate(400, 66); g.rotate(a);
    R(g, -122, 0, 3, 16, '#c79a3a'); R(g, 120, 0, 3, 16, '#c79a3a'); R(g, -146, 14, 292, 42, '#1f0f18'); R(g, -143, 17, 286, 36, '#c79a3a'); R(g, -138, 21, 276, 28, '#4a1418'); R(g, -143, 17, 286, 3, '#f2d27a');
    g.font = '900 24px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.fillStyle = '#1f0f18'; g.fillText('VÕ ĐƯỜNG CTTT', 2, 45); g.fillStyle = '#ffd86a'; g.fillText('VÕ ĐƯỜNG CTTT', 0, 43);
    const u = (t % 420) / 90; if (u < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4 * S(u * 3.14); g.fillStyle = '#fff2c0'; g.beginPath(); const X = -150 + u * 280; g.moveTo(X, 49); g.lineTo(X + 12, 21); g.lineTo(X + 30, 21); g.lineTo(X + 18, 49); g.fill(); } // ánh sáng lướt qua biển
    g.restore();
  }

  function branch(g, t) { // cành đào vắt qua cửa sổ, đung đưa theo gió
    const w = S(t / 60 * .9) * 3 + S(t / 60 * 2.3) * 1; let x = 492, y = 152;
    for (let i = 0; i < 26; i++) { const nx = 492 - i * 5, ny = 152 + S(i / 4) * 7 + i * .5 + w * i / 26; R(g, nx, ny, 6, i < 10 ? 5 : 3, '#2a1620'); x = nx; y = ny; if (i > 3 && i % 2) for (let k = 0; k < 2; k++) { const fx = nx + (rnd(i * 3 + k) - .5) * 16 + w * .4, fy = ny + (rnd(i * 5 + k) - .5) * 20; R(g, fx - 3, fy, 8, 4, '#f59ab4'); R(g, fx - 1, fy - 2, 4, 8, '#ffc0d0'); R(g, fx, fy, 2, 2, '#ffe9a0'); } }
  }
  function petals(g, t, n, front) { for (let i = 0; i < n; i++) { const s = i + (front ? 60 : 0), v = .5 + rnd(s) * .7, k = (t * v + rnd(s + 5) * 900) % 560, x = ((rnd(s + 9) * 940 - t * .35 * v + S(t / 40 + s) * 16) % 860 + 860) % 860 - 30, y = 70 + k * .72, z = front ? 6 : 4, f = Math.abs(S(t / 14 + s)); if (y > 448) continue; R(g, x, y, z, 2 + f * (z - 2), i % 3 ? '#ffb4c8' : '#f58aa8'); } }

  function draw(g, heat = 0, time) {
    if (!back) { back = buildBack(); wall = buildWall(); glow = soft(80, 'rgba(255,150,70,.6)'); shine = soft(60, 'rgba(255,180,90,.5)'); crowd = buildCrowd(); t0 = performance.now(); }
    const t = time !== undefined ? time : (performance.now() - t0) * .06, fast = window.STYLE && STYLE.fast; // t: đếm theo khung 60 fps
    g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    // sau cửa sổ: trời, mây trôi, sao nhấp nháy, cành đào
    g.drawImage(back, 300, 112, 200, 200, 300, 112, 200, 200);
    for (let i = 0; i < 5; i++) { const x = 290 + ((i * 71 + t * (.12 + i * .03)) % 250) - 20, y = 150 + i * 19; R(g, x, y, 44 - i * 3, 4, i % 2 ? '#8f6aa8' : '#b98ab4'); R(g, x + 8, y - 4, 22, 4, i % 2 ? '#8f6aa8' : '#b98ab4'); }
    for (let i = 0; i < 6; i++) if (S(t / 16 + i * 2.4) > .2) R(g, 320 + rnd(i + 2) * 90, 126 + rnd(i + 8) * 50, 2, 4, '#ffffff');
    branch(g, t);
    g.drawImage(wall, 0, 0);
    // môn sinh và trống
    for (const p of crowd) pupil(g, p, t, heat);
    g.fillStyle = 'rgba(34,14,32,.34)'; g.fillRect(0, 284, W, 64); // khán giả tối hơn một nấc để hai người đấu nổi lên
    drum(g, 128, t, heat); drum(g, 672, t, heat);
    // đèn lồng
    [[96, 26], [292, 48], [508, 48], [704, 26]].forEach(([x, l], i) => lantern(g, x, l, t, i, heat));
    sign(g, t);
    // ánh đèn hắt xuống sàn và vệt nắng trăng
    g.globalCompositeOperation = 'lighter';
    [96, 292, 508, 704].forEach((x, i) => { g.globalAlpha = .2 + .07 * S(t / 9 + i * 2.1); g.drawImage(shine, x - 110, 352, 220, 60); });
    if (!fast) { g.globalAlpha = .07 + .02 * S(t / 50); g.fillStyle = '#c8c0ff'; g.beginPath(); g.moveTo(330, 150); g.lineTo(470, 150); g.lineTo(610, 440); g.lineTo(190, 440); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // khói nhang bốc lên hai góc
    if (!fast) for (const x0 of [30, 770]) for (let i = 0; i < 16; i++) { const u = (t * .5 + i * 9) % 144, x = x0 + S(u / 18 + x0) * (2 + u / 14); g.globalAlpha = .22 * (1 - u / 144); R(g, x, 330 - u, 4 + u / 26, 6, '#e8e0f0'); }
    g.globalAlpha = .9; petals(g, t, fast ? 10 : 22, false); g.globalAlpha = 1; petals(g, t, fast ? 3 : 7, true);
    g.restore();
  }

  /* menu chính: đèn sân khấu quét qua lại, pháo giấy rơi */
  function menu(g) {
    const t = performance.now() * .06; g.save(); g.globalCompositeOperation = 'lighter';
    [100, 206, 294, 506, 594, 700].forEach((x, i) => { const a = S(t / 60 * .7 + i * 1.3) * 90, k = g.createLinearGradient(0, 30, 0, 380); k.addColorStop(0, `rgba(255,226,160,${.2 + .06 * S(t / 11 + i)})`); k.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = k; g.beginPath(); g.moveTo(x - 7, 30); g.lineTo(x + 7, 30); g.lineTo(x + a + 52, 380); g.lineTo(x + a - 52, 380); g.fill(); });
    g.globalCompositeOperation = 'source-over'; const C = ['#ffd23a', '#e8352b', '#5ab4ff', '#7cff9a', '#ff9ad5'];
    for (let i = 0; i < 46; i++) { const v = .6 + rnd(i) * .9, y = (t * v + rnd(i + 5) * 470) % 470 - 10, x = rnd(i + 9) * W + S(t / 30 + i) * 14, f = Math.abs(S(t / 9 + i)); R(g, x, y, 4, 2 + f * 4, C[i % 5]); }
    g.restore();
  }
  let th = null; const thumb = () => { if (!th) { th = mk(W, H); draw(th.getContext('2d'), .5, 40); } return th; };
  window.SAN = { draw, thumb, menu };
})();
