/* Sàn đấu động "Võ Đường CTTT": vẽ hoàn toàn bằng canvas, không cần ảnh.
 *   SAN.draw(ctx, heat, time, quiet)  vẽ cả màn 800x450. heat 0..1: khán giả hào hứng cỡ nào (sân đấu tăng khi có đòn trúng, K.O.).
 *   quiet: võ đường vắng, không môn sinh, không trống (menu chính).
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

  function draw(g, heat = 0, time, quiet) {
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
    if (!quiet) { for (const p of crowd) pupil(g, p, t, heat);
    g.fillStyle = 'rgba(34,14,32,.34)'; g.fillRect(0, 284, W, 64); // khán giả tối hơn một nấc để hai người đấu nổi lên
    drum(g, 128, t, heat); drum(g, 672, t, heat); }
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

  window.SAN = { draw, pupil, drum, crowd: buildCrowd() };
})();

/* ---------- sàn rộng nhiều lớp ----------
 * SAN.wide(ctx, id, cam, camY, heat): vẽ sàn dài 800 + 2 × ROOM px, gồm nhiều lớp trôi theo hệ số p (0: đứng yên, 1: chạy đúng theo chân).
 * Mỗi sàn là một mục trong WIDE:
 *   dat     hình dáng mặt đất: [[x tính từ giữa sàn, cao mấy px], ...], nối các điểm bằng đường thẳng; bac: cao mỗi bậc thang (0: dốc trơn)
 *   layers  [[p, tấm, phần động]]; tấm là tên ảnh trong assets/san (nướng từ ảnh thật bằng nen/san.py) hoặc hàm vẽ (g, w, on)
 *   san     hàm vẽ mặt đất phẳng khi không dùng ảnh <id>-san, <id>-bo;  tong: ngả màu đồ vẽ tay theo ánh sáng của cảnh
 * on(x, vẽ, ...): vẽ đồ vật đứng trên đất tại x, tự nâng theo độ cao chỗ đó. Toạ độ như trong sân: chân võ sinh ở y 412 khi đất cao 0. */
(() => {
  const W = 800, H = 450, TOP = 260, ROOM = 1000, S = Math.sin, C = Math.cos, TAU = 6.2832, OL = '#1b1730', MID = ROOM + W / 2, BACK = 366, LIP = 440; // BACK..LIP: mặt đất nhìn từ trên xuống, dưới LIP là mặt đứng
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rnd = s => { const v = S(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const lin = (g, x0, y0, x1, y1, st) => { const k = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([u, c]) => k.addColorStop(u, c)); return k; };
  const rad = (g, x, y, r, st) => { const k = g.createRadialGradient(x, y, 0, x, y, r); st.forEach(([u, c]) => k.addColorStop(u, c)); return k; };
  const B = (g, x, y, w, h, c, o = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (o) { g.strokeStyle = OL; g.lineWidth = o === 1 ? 2 : o; g.strokeRect(x, y, w, h); } };
  const P = (g, pts, c, o = 2) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (o) { g.strokeStyle = OL; g.lineWidth = o; g.lineJoin = 'round'; g.stroke(); } };
  const O = (g, x, y, r, c, o = 0, ry = r) => { g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fillStyle = c; g.fill(); if (o) { g.strokeStyle = OL; g.lineWidth = o; g.stroke(); } };
  const grain = (g, x, y, w, h, n, c, big = 3) => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(x + rnd(i * 3 + x) * w, y + rnd(i * 7 + y) * h, 1 + rnd(i) * big, 1 + rnd(i + 4) * 1.5); };
  const word = (g, s, x, y, size, c, o = '#1b1730', font = '"Segoe UI",system-ui,sans-serif') => { g.font = `800 ${size}px ${font}`; g.textAlign = 'center'; g.lineJoin = 'round'; if (o) { g.strokeStyle = o; g.lineWidth = 4; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); g.textAlign = 'left'; };
  function puff(g, x, y, w, c, sh, seed = 1) { // cụm mây: bóng dưới, thân trắng trên
    for (const [col, dy] of [[sh, 5], [c, 0]]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const u = i / 7, r = w * (.1 + .13 * S(u * Math.PI) + rnd(seed + i) * .05); g.moveTo(x + (u - .5) * w + r, y); g.arc(x + (u - .5) * w, y - S(u * Math.PI) * w * .1 + dy, r, 0, TAU); } g.fill(); }
  }
  function bush(g, x, y, w, h, seed, D = ['#1e3a22', '#35602e', '#5c8440', '#98ac62']) { // tán lá cùng kiểu với cây ở các sàn cũ
    const n = Math.ceil(w * h / 260) + 5; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { if (k > 1 && rnd(seed + i + k * 9) < .45) continue; const a = rnd(seed + i) * TAU, q = Math.sqrt(rnd(seed + i + 50)), r = [13, 10.5, 5.5, 2.6][k] * (.7 + rnd(seed + i + 9) * .5) * Math.min(1, w / 60 + .35); O(g, x + C(a) * q * w / 2 - k * 1.2, y + S(a) * q * h / 2 - k * 1.6, r, D[k]); }
  }
  /* mái ngói cong: x giữa, y đáy mái, w nửa bề ngang, h cao */
  function roof(g, x, y, w, h, c = '#c8452e', d = '#8e2a24') {
    g.beginPath(); g.moveTo(x - w - 16, y - 12); g.quadraticCurveTo(x - w * .7, y - 4, x - w * .42, y - h); g.lineTo(x + w * .42, y - h); g.quadraticCurveTo(x + w * .7, y - 4, x + w + 16, y - 12); g.quadraticCurveTo(x + w * .9, y + 3, x + w * .8, y + 4); g.lineTo(x - w * .8, y + 4); g.quadraticCurveTo(x - w * .9, y + 3, x - w - 16, y - 12); g.closePath();
    g.fillStyle = lin(g, 0, y - h, 0, y + 4, [[0, c], [1, d]]); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.5; g.stroke(); g.save(); g.clip(); g.strokeStyle = 'rgba(40,10,20,.45)'; g.lineWidth = 2; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(x + i * w * .032, y - h); g.quadraticCurveTo(x + i * w * .045, y - h * .3, x + i * w * .078, y + 6); g.stroke(); } g.restore();
    B(g, x - w * .44, y - h - 5, w * .88, 7, '#e8bc4c'); O(g, x - w - 15, y - 13, 4, '#e8bc4c', 1.5); O(g, x + w + 15, y - 13, 4, '#e8bc4c', 1.5);
  }
  function petal(g, t, w) { for (let i = 0; i < 34; i++) { const v = .6 + rnd(i) * .8, x = ((rnd(i + 9) * w + t * 1.1 * v) % (w + 40)) - 20, y = ((rnd(i + 5) * 480 + t * .6 * v) % 470) - 20 + S(t / 24 + i) * 10; g.fillStyle = i % 3 ? '#ffc4d4' : '#ff9ab8'; g.fillRect(x, y, 5, 2 + Math.abs(S(t / 11 + i)) * 3); } }
  let seaCv = null; function cloudSea(g, off, y, w, k) {
    if (!seaCv) { seaCv = mk(1000, 170); const q = seaCv.getContext('2d'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) for (const d of [-1000, 0, 1000]) puff(q, i * 111 + r * 44 + d, 86 + r * 24, 150 + rnd(i + r * 9) * 50, ['#ffe9dc', '#fff6f0', '#ffffff'][r], ['#e2b8c4', '#d8c8e4', '#cfd8f0'][r], i + r * 20); q.fillStyle = '#ffffff'; q.fillRect(0, 140, 1000, 30); }
    const p = ((off % 1000) + 1000) % 1000; g.globalAlpha = k === 1 ? .85 : 1; for (let x = -p; x < w; x += 1000) g.drawImage(seaCv, x, y - 80); g.fillStyle = '#ffffff'; g.fillRect(0, y + 88, w, 80); g.globalAlpha = 1; }
  function fireworks(g, t, w, heat) { for (let k = 0; k < 4; k++) { const T = t + k * 63, n = Math.floor(T / 150), u = (T % 150) / 150, s = n * 7 + k * 31; if (heat < .4 && rnd(s + 1) < .45) continue; const x = 60 + rnd(s) * (w - 120), y = 10 + rnd(s + 2) * 110, c = [['#ff6a8a', '#ffd0dc'], ['#ffd23a', '#fff6c0'], ['#7ce8ff', '#e8fcff'], ['#b98aff', '#ecdcff']][(s % 4 + 4) % 4];
    if (u < .22) { g.fillStyle = '#ffe8b0'; g.fillRect(x, 300 - (300 - y) * (u / .22), 3, 12); continue; } const q = (u - .22) / .78, r = 74 * (1 - (1 - q) ** 3); g.globalAlpha = Math.max(0, 1 - q * q); for (let i = 0; i < 26; i++) { const a = i * TAU / 26; for (const m of [1, .62]) { g.fillStyle = m === 1 ? c[0] : c[1]; g.fillRect(x + C(a) * r * m - 1.5, y + S(a) * r * m + q * q * 26 - 1.5, 4 - q * 2, 4 - q * 2); } } g.globalAlpha = 1; } }
  const junkCv = {}; function junk(s) { if (junkCv[s]) return junkCv[s]; const c = mk(190 * s, 190 * s), g = c.getContext('2d'); g.scale(s, s); g.translate(95, 150); g.fillStyle = '#5a3a2c'; g.fillRect(-32, -120, 5, 122); g.fillRect(18, -140, 5, 142);
    for (const [x, h, w] of [[-30, 104, 44], [20, 126, 60]]) { P(g, [[x - w * .42, -h * .16], [x - w * .5, -h * .6], [x - w * .16, -h], [x + w * .42, -h * .84], [x + w * .58, -h * .4], [x + w * .46, -h * .1]], lin(g, x - w * .5, 0, x + w * .5, 0, [[0, '#e07a36'], [.55, '#c2542a'], [1, '#8e3422']]), 2.5); g.strokeStyle = '#6e2a1c'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x - w * .47, -h * (.16 + i * .12)); g.lineTo(x + w * .54, -h * (.1 + i * .13)); g.stroke(); } }
    P(g, [[-74, -14], [-62, 16], [58, 16], [80, -20], [50, -6], [-50, -4]], lin(g, 0, -14, 0, 16, [[0, '#9a5a34'], [1, '#5a3022']]), 2.5); B(g, -22, -22, 52, 18, '#d8a86a'); for (let i = 0; i < 4; i++) B(g, -17 + i * 12, -17, 7, 8, '#4a2c24', 1); P(g, [[78, -20], [78, -42], [96, -36], [78, -30]], '#e8352b', 1.5); return junkCv[s] = c; }
  function moto(g, x, y, c) { // xe máy dựng bên đường
    for (const d of [-22, 22]) { O(g, x + d, y - 10, 11, '#22202c', 2); O(g, x + d, y - 10, 5, '#aab0c0'); }
    P(g, [[x - 34, y - 20], [x - 28, y - 31], [x + 2, y - 31], [x + 6, y - 20], [x + 14, y - 20], [x + 18, y - 42], [x + 26, y - 42], [x + 28, y - 20], [x + 14, y - 10], [x - 12, y - 10]], c); B(g, x - 28, y - 36, 30, 6, '#2c2a38', 1.5); g.fillStyle = '#fff0b0'; g.fillRect(x + 24, y - 38, 6, 6); g.fillStyle = '#22202c'; g.fillRect(x + 12, y - 48, 12, 4); }
  function pot(g, x, y, s, seed, D) { P(g, [[x - 15 * s, y - 22 * s], [x + 15 * s, y - 22 * s], [x + 11 * s, y], [x - 11 * s, y]], '#c2653a'); bush(g, x, y - 38 * s, 44 * s, 34 * s, seed, D); }
  function pole(g, x, y) { B(g, x - 5, 40, 10, y - 40, '#7a6e68'); for (const d of [58, 76]) B(g, x - 34, d, 68, 6, '#5c4a44', 1.5); for (const d of [-28, -12, 12, 28]) for (const e of [52, 70]) { g.fillStyle = '#dfe8f0'; g.fillRect(x + d - 2, e, 5, 7); } B(g, x - 13, 96, 26, 34, '#8f97a4'); }
  function wires(g, w, step, x0) { g.strokeStyle = 'rgba(28,22,36,.85)'; g.lineWidth = 2; for (let x = x0 - step; x < w; x += step) for (let k = 0; k < 6; k++) { const y = 54 + k * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + step / 2, y + 34 + k * 7, x + step, y); g.stroke(); } }
  function hut(g, x, y, w, h, c, name) { // buồng cầu thang trên mái
    B(g, x, y - h, w, h, c); g.fillStyle = 'rgba(40,20,40,.22)'; g.fillRect(x + w * .72, y - h, w * .28, h); B(g, x - 8, y - h - 12, w + 16, 14, '#e8dcc6'); B(g, x + 22, y - 82, 48, 82, '#3f6f8a'); B(g, x + 29, y - 74, 34, 28, '#9fd4e8', 1.5); O(g, x + 62, y - 38, 3, '#ffd23a'); O(g, x + 46, y - h + 14, 7, '#fff2c0', 1.5); if (name) { B(g, x + 80, y - h + 24, w - 92, 28, '#b5322a'); word(g, name, x + 80 + (w - 92) / 2, y - h + 45, 19, '#fff6e0'); } }
  function tank(g, x, y) { for (const d of [-32, 26]) B(g, x + d, y - 46, 7, 46, '#5a6272'); P(g, [[x - 30, y - 4], [x + 30, y - 44], [x + 30, y - 38], [x - 26, y]], '#5a6272', 1); g.fillStyle = lin(g, x - 44, 0, x + 44, 0, [[0, '#8a96a8'], [.25, '#f4f8fc'], [.5, '#c4ccd8'], [1, '#66708a']]); g.fillRect(x - 44, y - 122, 88, 76); g.strokeStyle = OL; g.lineWidth = 2.5; g.strokeRect(x - 44, y - 122, 88, 76); O(g, x, y - 122, 44, '#dfe6ee', 2.5, 9); O(g, x, y - 128, 11, '#aeb8c8', 2, 5); g.fillStyle = 'rgba(60,70,90,.45)'; for (const d of [102, 84, 66]) g.fillRect(x - 43, y - d, 86, 3); }
  const TEE = ['#e8483a', '#3a8fd8', '#ffc83a', '#f4f4f8', '#4ab08a', '#e87aa8', '#6a5acd'];
  function cloth(g, x0, x1, y, t, seed) { // dây phơi: áo thun, khăn bay theo gió
    g.strokeStyle = '#2c2838'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + 14, x1, y); g.stroke();
    for (let x = x0 + 26, i = seed; x < x1 - 26; x += 48, i++) { const u = (x - x0) / (x1 - x0), Y = y + 28 * u * (1 - u), a = S(t / 18 + i * 1.3) * 4, c = TEE[i % 7]; if (i % 3 === 1) P(g, [[x - 18, Y], [x + 18, Y], [x + 18 + a, Y + 46], [x - 18 + a, Y + 46]], c, 2); else P(g, [[x - 9, Y], [x + 9, Y], [x + 22, Y + 12], [x + 15 + a * .4, Y + 20], [x + 11 + a * .3, Y + 16], [x + 12 + a, Y + 42], [x - 12 + a, Y + 42], [x - 11 + a * .3, Y + 16], [x - 15 + a * .4, Y + 20], [x - 22, Y + 12]], c, 2); }
  }
  function bulbs(g, t, w, y, step, x0 = 0) { // dây đèn tròn thắp sáng
    for (let k = 0; x0 + k * step < w; k++) { const x = x0 + k * step; g.strokeStyle = '#2a1a30'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + step / 2, y + 44, x + step, y); g.stroke(); for (let i = 1; i < 8; i++) { const u = i / 8, X = x + step * u, Y = y + 88 * u * (1 - u) + 6, on = S(t / 26 + i * 2.1 + k) > -.7; if (on) O(g, X, Y, 11, 'rgba(255,196,90,.28)'); O(g, X, Y, 4, on ? '#fff0b0' : '#b8803e'); } }
  }
  function dorm(g, x, y, w, n, c, name) { // khối ký túc xá: hành lang, cửa, đồ phơi
    const h = n * 44 + 14, t = y - h; B(g, x, t, w, h, c, 2.5); B(g, x - 8, t - 12, w + 16, 14, '#fbf2dc');
    for (let r = 0; r < n; r++) { const Y = t + 12 + r * 44; g.fillStyle = '#6a86a0'; g.fillRect(x + 8, Y, w - 16, 32); for (let X = x + 14, i = r * 7 + x; X < x + w - 40; X += 46, i++) { B(g, X, Y + 5, 17, 27, '#a8623e', 1.2); B(g, X + 20, Y + 5, 18, 14, rnd(i) > .4 ? '#c4ecf8' : '#ffe08a', 1.2); } g.fillStyle = '#fbf2dc'; g.fillRect(x + 4, Y + 22, w - 8, 3); for (let X = x + 6; X < x + w - 6; X += 8) g.fillRect(X, Y + 24, 3, 10); for (let i = 0; i < w / 40; i++) if (rnd(i + r * 5 + x) > .5) { g.fillStyle = TEE[(i + r) % 7]; g.fillRect(x + 16 + i * 38, Y + 21, 14, 13); } }
    if (name) { B(g, x + w / 2 - 66, t - 46, 132, 36, '#d8322c'); word(g, name, x + w / 2, t - 19, 27, '#fff6e0'); } }
  const each = (on, w, step, f) => { for (let x = 0, i = 0; x < w; x += step, i++) on(x + step / 2, f, x, i); }; // lan can, tường: chia khúc để leo theo bậc
  const wall = (g, on, w, y, h, c, cap, ho = () => false) => each(on, w, 20, (x, i) => { if (ho(x)) return; B(g, x, y, 20, h, c, 0); g.fillStyle = 'rgba(30,16,40,.22)'; for (let r = 0; r * 12 < h; r++) { g.fillRect(x, y + r * 12, 20, 2); if ((i + r) % 2) g.fillRect(x + 4, y + r * 12, 2, 12); } B(g, x, y - 9, 20, 11, cap, 0); g.fillStyle = OL; g.fillRect(x, y - 10, 20, 2); g.fillRect(x, y + 1, 20, 1); });
  const shade = (g, x, r) => O(g, x, 374, r, 'rgba(20,10,30,.35)', 0, 7); // bóng dưới chân đồ vật
  function gate(g, name, c = '#b5322a', sign = '#2a4a8a') { // cổng tam quan, gốc ở giữa chân cổng
    for (const x of [-150, -78, 60, 132]) { shade(g, x + 9, 24); B(g, x, x > -100 && x < 100 ? 116 : 156, 18, x > -100 && x < 100 ? 256 : 216, c); B(g, x - 4, 358, 26, 14, '#b8a890'); } B(g, -166, 174, 332, 14, '#7c2420'); roof(g, -122, 166, 62, 30); roof(g, 122, 166, 62, 30); B(g, -118, 112, 236, 46, sign); word(g, name, 0, 146, name.length > 9 ? 26 : 32, '#ffe08a', '#14204a'); roof(g, 0, 110, 136, 46); }
  function lamp(g, x, y, i, t) { const a = S(t / 40 + i) * 3; g.fillStyle = '#2c1a24'; g.fillRect(x, y, 2, 26); O(g, x + a, y + 38, 26, 'rgba(255,170,80,.25)'); O(g, x + a, y + 38, 14, i % 2 ? '#ffb03a' : '#e8352b', 2, 16); g.fillStyle = 'rgba(255,244,190,.7)'; g.fillRect(x + a - 5, y + 30, 5, 15); g.fillStyle = '#ffd23a'; g.fillRect(x + a - 1, y + 54, 3, 10); }

  /* ---------- bục đứng được ----------
   * buc: [[x, nửa bề ngang, cao, kiểu vẽ, ...màu/chữ]], x tính từ giữa sàn. arena.js (dapSan) dùng ba số đầu để đỡ chân võ sinh, nên hình phải khớp số.
   * Chân đứng ở dòng y = 412 - cao, giữa mặt trên; chân bục lùi về y = 404 để người dưới đất đi ngang phía trước. */
  const matBuc = (g, X, w, y, c, d) => { P(g, [[X - w + 9, y - 10], [X + w - 9, y - 10], [X + w, y + 6], [X - w, y + 6]], c, 2.5); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X - w + 10, y - 8, w * 2 - 20, 2); B(g, X - w, y + 6, w * 2, 8, d, 2.5); };
  const bongBuc = (g, X, w) => O(g, X, 405, w + 6, 'rgba(16,8,26,.4)', 0, 7);
  const BUC = {
    dai(g, X, w, y, c = '#b8743c', d = '#7c4626', v = '#c8322c') { // đài gỗ: chân cột, diềm vải
      bongBuc(g, X, w); g.fillStyle = 'rgba(16,8,26,.5)'; g.fillRect(X - w + 10, y + 14, w * 2 - 20, 388 - y); const n = Math.max(1, Math.round(w / 55)); for (let i = 0; i <= n; i++) B(g, X - w + 4 + (w * 2 - 18) * i / n, y + 12, 10, 392 - y, d, 2);
      if (v) for (let x = X - w + 2; x < X + w - 8; x += 24) P(g, [[x, y + 14], [x + 22, y + 14], [x + 11, y + 27]], v, 1.5); matBuc(g, X, w, y, c, d); for (let x = X - w + 30; x < X + w - 12; x += 30) { g.fillStyle = 'rgba(40,16,10,.35)'; g.fillRect(x, y - 9, 2, 14); } },
    khoi(g, X, w, y, c = '#3a78b8', d = '#28507e', chu = '', kieu = 0) { // khối đặc: thùng hàng, tủ, bồn hoa. kieu 0: gân tôn, 1: nan gỗ, 2: khối bê tông
      bongBuc(g, X, w); B(g, X - w + 2, y + 8, w * 2 - 4, 396 - y, c, 2.5);
      if (kieu === 0) for (let x = X - w + 12; x < X + w - 8; x += 14) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, y + 16, 4, 380 - y); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 4, y + 16, 2, 380 - y); }
      if (kieu === 1) { const m = Math.max(1, Math.round(w / 32)), k = (w * 2 - 4) / m; for (let i = 0; i < m; i++) { const x = X - w + 2 + i * k; B(g, x, y + 14, k, 390 - y, c, 2); g.strokeStyle = d; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 5, y + 20); g.lineTo(x + k - 5, 398); g.stroke(); g.strokeStyle = d; g.strokeRect(x + 4, y + 18, k - 8, 382 - y); } }
      if (kieu === 2) { g.fillStyle = 'rgba(0,0,0,.16)'; for (let q = y + 30, i = 0; q < 402; q += 18, i++) { g.fillRect(X - w + 3, q, w * 2 - 6, 2); for (let x = X - w + 20 + i % 2 * 24; x < X + w - 6; x += 48) g.fillRect(x, q - 16, 2, 16); } }
      if (chu) { const z = Math.min(26, (396 - y) * .55); word(g, chu, X, (y + 410) / 2 + z * .36, z, '#fff6e0', '#1b1730'); } matBuc(g, X, w, y, c, d); },
    mai(g, X, w, y, c = '#e8483a', d = '#fff6e0', chu = '') { // mái hiên: bốn cột mảnh, diềm sọc, bên dưới đi qua được
      bongBuc(g, X, w); for (const k of [-1, 1]) B(g, X + k * (w - 14) - 4, y + 8, 8, 396 - y, '#8a92a8', 2); matBuc(g, X, w, y, c, c); const n = Math.round(w / 11), k = w * 2 / n; for (let i = 0; i < n; i++) { const q = i % 2 ? d : c, x = X - w + i * k; P(g, [[x, y + 13], [x + k, y + 13], [x + k, y + 26], [x + k / 2, y + 32], [x, y + 26]], q, 1.5); }
      if (chu) { B(g, X - 60, y + 36, 120, 26, c, 2); word(g, chu, X, y + 56, 20, '#fff6e0', '#1b1730'); } },
    da(g, X, w, y, c = '#a8a498', d = '#6e6a66') { // tảng đá: mặt trên phẳng, thân lởm chởm
      bongBuc(g, X, w + 6); const Q = [[X - w + 4, y + 2]]; for (let i = 0; i <= 4; i++) Q.push([X - w - 2 - rnd(i + X) * 10, y + 10 + (394 - y) * i / 4]); for (let i = 4; i >= 0; i--) Q.push([X + w + 2 + rnd(i + X + 9) * 10, y + 10 + (394 - y) * i / 4]); Q.push([X + w - 4, y + 2]); P(g, Q, d, 2.5);
      for (let i = 0; i < w / 9; i++) { const x = X - w + 8 + rnd(i + X * 3) * (w * 2 - 34), q = y + 16 + rnd(i + X * 5) * Math.max(4, 366 - y); P(g, [[x, q], [x + 14 + rnd(i) * 12, q - 5], [x + 22, q + 8], [x + 6, q + 13]], i % 2 ? c : 'rgba(30,26,40,.3)', 0); }
      P(g, [[X - w + 8, y - 11], [X + w - 14, y - 10], [X + w, y + 1], [X + w - 12, y + 9], [X + 10, y + 7], [X - w + 14, y + 10], [X - w - 2, y + 1]], c, 2.5); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(X - w + 12, y - 8, w * 2 - 34, 3); for (let i = 0; i < w / 16; i++) { g.fillStyle = '#7f9a4c'; g.fillRect(X - w + 6 + rnd(i + X) * (w * 2 - 20), y + 4, 9, 5 + rnd(i) * 7); } },
    gian(g, X, w, y, c = '#c8844a', d = '#7c4626', chu = '') { // giàn cao: hai trụ, thanh chéo, nhìn xuyên qua được
      bongBuc(g, X, w); const a = X - w + 13, b = X + w - 13, t = y + 14, n = Math.max(2, Math.round((404 - t) / 90)), m = (404 - t) / n; for (let i = 0; i < n; i++) for (const [o, k] of [[9, OL], [5, d]]) { g.strokeStyle = k; g.lineWidth = o; g.beginPath(); g.moveTo(a, t + m * i); g.lineTo(b, t + m * (i + 1)); g.moveTo(b, t + m * i); g.lineTo(a, t + m * (i + 1)); g.stroke(); }
      for (let i = 1; i < n; i++) B(g, a, t + m * i - 5, b - a, 9, d, 2); for (const x of [a, b]) B(g, x - 7, t - 4, 14, 408 - t, c, 2.5); matBuc(g, X, w, y, c, d); if (chu) { B(g, X - w + 14, t + 14, w * 2 - 28, 30, d, 2.5); word(g, chu, X, t + 37, 20, '#fff6e0', '#1b1730'); } },
    bay(g, X, w, y, c = '#8a96c4', d = '#39406a', v = '#38e8ff') { // tấm nổi: luồng sáng đẩy bên dưới
      O(g, X, 405, w * .8, 'rgba(16,8,26,.35)', 0, 6); for (const k of [-.55, .55]) P(g, [[X + w * k - 13, y + 22], [X + w * k + 13, y + 22], [X + w * k + 24, 404], [X + w * k - 24, 404]], lin(g, 0, y + 20, 0, 404, [[0, v + 'aa'], [1, v + '00']]), 0);
      for (const k of [-.55, .55]) B(g, X + w * k - 15, y + 12, 30, 11, d, 2); matBuc(g, X, w, y, c, d); g.fillStyle = v; for (let x = X - w + 8; x < X + w - 12; x += 22) g.fillRect(x, y + 9, 12, 3); }
  };
  const WIDE = {
    /* sân võ đường: hai dãy nhà ngói, đình bát giác, môn sinh đứng xem sau tường thấp */
    vo: { buc: [[-480, 62, 232, 'gian', '#c8844a', '#8a4a28'], [-345, 50, 300, 'gian', '#c8844a', '#8a4a28'], [-1120, 60, 232, 'gian', '#c8844a', '#8a4a28'], [-1260, 56, 300, 'gian', '#c8844a', '#8a4a28'], [1050, 56, 232, 'gian', '#c8844a', '#8a4a28'], [1190, 60, 300, 'gian', '#c8844a', '#8a4a28'], [-345, 60, 154, 'gian', '#c8844a', '#8a4a28'], [-1260, 70, 156, 'gian', '#c8844a', '#8a4a28'], [1190, 80, 150, 'gian', '#c8844a', '#8a4a28'], [-1060, 110, 88, 'dai', '#c8844a', '#8a4a28'], [-905, 70, 48, 'dai', '#c8844a', '#8a4a28'], [-440, 95, 52, 'dai'], [440, 95, 52, 'dai'], [0, 105, 92, 'dai', '#c8844a', '#8a4a28'], [960, 120, 88, 'da', '#b8a890', '#7a6a5c']],
      bac: 8, tong: [1, .92, .82], dat: [[-1400, 32], [-780, 32], [-600, 0], [600, 0], [780, 32], [1400, 32]], layers: [
      [.05, 'vo-xa'], [.3, 'vo-gan'],
      [1, null, (g, t, w, heat, on) => { SAN.crowd.forEach((p, i) => { for (const d of [-400, 520 + i, -1300 + i]) { const x = MID + d + p.x; if (Math.abs(x - MID) > 178) on(x, () => { g.translate(0, 8); SAN.pupil(g, { ...p, x }, t, heat); }); } }); }],
      [1, (g, w, on) => { on(MID, () => { g.translate(MID, 0); gate(g, 'VÕ ĐƯỜNG CTTT', '#a83226', '#4a1418'); });
        wall(g, on, w, 349, 22, '#c8b498', '#e4d4b8', x => Math.abs(x - MID) < 178);
        for (const x of [-960, -640, -330, 330, 640, 960]) on(MID + x, () => { const X = MID + x; shade(g, X, 24); B(g, X - 5, 176, 10, 196, '#8e2a24'); B(g, X - 34, 172, 68, 8, '#5e1c20'); B(g, X - 12, 356, 24, 16, '#b8a890'); });
        for (const x of [-1180, -480, 480, 1180]) on(MID + x, () => { const X = MID + x; shade(g, X, 40); P(g, [[X - 44, 340], [X + 44, 340], [X + 30, 374], [X - 30, 374]], '#a89880', 2.5); P(g, [[X - 5, 342], [X - 12, 300], [X + 14, 270], [X + 20, 274], [X, 304], [X + 6, 342]], '#6e4632', 1.5); bush(g, X + 14, 264, 62, 30, x); bush(g, X - 18, 296, 44, 24, x + 5); }); },
        (g, t, w, heat, on) => { for (const [i, x] of [-960, -640, -330, 330, 640, 960].entries()) on(MID + x, () => { for (const d of [-26, 24]) lamp(g, MID + x + d, 180, i + d, t); }); for (const x of [-230, 230]) on(MID + x, () => { g.translate(0, 18); SAN.drum(g, MID + x, t, heat); }); petal(g, t, w); }]
    ] },

    /* mái nhà giữa Sài Gòn: các mái cao thấp khác nhau, bước qua bằng bậc bê tông */
    pho: { buc: [[-385, 50, 232, 'gian', '#b0567e', '#5c3a66'], [-290, 52, 300, 'gian', '#b0567e', '#5c3a66'], [-1330, 52, 230, 'gian', '#b0567e', '#5c3a66'], [760, 60, 232, 'gian', '#b0567e', '#5c3a66'], [888, 56, 300, 'gian', '#b0567e', '#5c3a66'], [-290, 74, 154, 'gian', '#b0567e', '#5c3a66'], [-1214, 74, 150, 'gian', '#7a8ab0', '#46507a'], [888, 74, 156, 'gian', '#7a8ab0', '#46507a'], [-1240, 90, 52, 'khoi', '#8a8494', '#5a5468', '', 2], [-800, 120, 88, 'mai', '#c84a6a', '#ffe0c8'], [-150, 95, 52, 'khoi', '#c84a3a', '#7a2620', '', 2], [70, 95, 92, 'khoi', '#4a6a94', '#2e4468', 'BỒN NƯỚC'], [820, 110, 56, 'khoi', '#c84a3a', '#7a2620', '', 2], [1270, 90, 88, 'mai', '#3a8fb0', '#ffe0c8']],
      bac: 8, tong: [.86, .66, .88], dat: [[-1400, 0], [-1120, 0], [-980, 24], [-600, 24], [-450, 0], [430, 0], [650, 40], [980, 40], [1160, 8], [1400, 8]], layers: [
      [.12, 'pho-xa', (g, t, w) => { for (const [x, y] of [[w * .452, 36], [w * .33, 110], [w * .86, 104]]) if (S(t / 16 + x) > 0) O(g, x, y, 4, '#ff5a5a'); for (let i = 0; i < 16; i++) { const u = (t / 260 + i / 16) % 1; g.fillStyle = i % 2 ? '#ffe9a0' : '#ff8a5a'; g.fillRect(w * (.79 - u * .1), 372 - u * 96, 3, 3); } }],
      [1, (g, w, on) => { wall(g, on, w, 330, 40, '#8a5a78', '#d89a90');
        on(MID, () => { const c = MID; for (const d of [-150, -50, 50, 150]) B(g, c + d - 4, 286, 8, 40, '#38204a', 1.5); for (const y of [284, 304]) B(g, c - 176, y, 352, 6, '#38204a', 1.5); g.lineJoin = 'round'; g.font = '800 66px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; for (const [k, q] of [[16, '#1c1030'], [9, '#e0307a']]) { g.strokeStyle = q; g.lineWidth = k; g.strokeText('SÀI GÒN', c, 280); } g.fillStyle = '#ffffff'; g.fillText('SÀI GÒN', c, 280); g.textAlign = 'left'; });
        on(MID - 860, () => { shade(g, MID - 755, 116); hut(g, MID - 860, 374, 210, 140, '#c87a72', 'LỐI LÊN'); }); on(MID + 700, () => { shade(g, MID + 790, 100); hut(g, MID + 700, 374, 180, 130, '#a8687e', 'KHU C'); });
        for (const x of [-1320, -1220, 940, 1290]) on(MID + x, () => { shade(g, MID + x, 44); tank(g, MID + x, 376); });
        for (const x of [-420, 330, 1200]) on(MID + x, () => { const X = MID + x; shade(g, X + 33, 40); B(g, X, 330, 66, 46, '#cfc4d0'); O(g, X + 24, 353, 16, '#5a4a66', 2); g.fillStyle = '#cfc4d0'; g.fillRect(X + 22, 338, 4, 30); g.fillRect(X + 9, 351, 30, 4); g.fillStyle = '#6a5a78'; for (let i = 0; i < 4; i++) g.fillRect(X + 46, 338 + i * 8, 15, 3); });
        for (const [x, s] of [[-340, 1.2], [-620, 1], [290, 1.1], [670, 1], [1100, 1.1]]) on(MID + x, () => { shade(g, MID + x, 24); pot(g, MID + x, 380, s, x + 9000); });
        for (const x of [-960, 910]) on(MID + x, () => { const X = MID + x; B(g, X - 3, 246, 6, 126, '#38204a'); O(g, X, 236, 34, '#e8b8b0', 2.5, 26); O(g, X + 8, 232, 5, '#38204a'); }); },
        (g, t, w, heat, on) => { const a = (t | 0) % 170 < 5 ? .05 : .22 + .07 * S(t / 14); for (const k of [1, .8, .6]) O(g, MID, 256, 250 * k, `rgba(255,90,160,${a * .4})`, 0, 84 * k); O(g, MID, 402, 230, `rgba(255,130,180,${a * .7})`, 0, 22); bulbs(g, t, w, 230, 350, 0);
          for (const x of [-396, 354]) on(MID + x, () => { for (let i = 0; i < 7; i++) { const u = (t / 90 + i / 7) % 1; O(g, MID + x + S(u * 6 + i) * 10 * u, 326 - u * 90, 5 + u * 13, `rgba(255,220,220,${.3 * (1 - u)})`); } }); }]
    ] },

    /* sân thượng ký túc xá: sân bóng rổ giữa, bên phải bước lên sàn bồn nước, bên trái xuống sàn phơi đồ */
    ktx: { buc: [[-300, 58, 232, 'gian', '#e0a848', '#94602e'], [-160, 52, 300, 'gian', '#e0a848', '#94602e'], [-1160, 58, 232, 'gian', '#e0a848', '#94602e'], [-1290, 54, 300, 'gian', '#e0a848', '#94602e'], [1300, 60, 230, 'gian', '#e0a848', '#94602e'], [-1290, 72, 150, 'gian', '#e0a848', '#94602e'], [-160, 74, 156, 'gian', '#3a8fc8', '#2a5a8a'], [1160, 80, 152, 'gian', '#e0a848', '#94602e'], [-1080, 110, 54, 'khoi', '#d8a468', '#94602e', '', 1], [-340, 95, 54, 'dai', '#3a8fc8', '#2a5a8a', ''], [120, 105, 90, 'khoi', '#9aa6ba', '#5c6a82', 'BỒN NƯỚC', 0], [330, 80, 50, 'khoi', '#d8a468', '#94602e', '', 1], [940, 110, 90, 'mai', '#3a8fd8', '#ffffff']],
      bac: 8, tong: [1, .97, .92], dat: [[-1400, 0], [-700, 0], [-520, 16], [440, 16], [640, 44], [1400, 44]], layers: [
      [.1, 'ktx-xa'],
      [.34, (g, w) => { for (let i = 0; i < 16; i++) bush(g, i / 15 * w, 372, 130, 56, i * 9); dorm(g, 30, 392, 300, 5, '#f0d8a0', 'KHU A'); dorm(g, 430, 392, 230, 4, '#f4e4c0'); dorm(g, 760, 392, 320, 5, '#f0c898', 'KHU D'); dorm(g, w - 300, 392, 260, 4, '#f0d8a0', 'KHU E'); for (const x of [0, 380, 706, 1120, w - 20]) bush(g, x, 350, 96, 90, x + 3); }],
      [1, (g, w, on) => { wall(g, on, w, 326, 44, '#e6d2a8', '#fff2d8');
        on(MID, () => { const c = MID; g.fillStyle = '#d8483a'; g.fillRect(c - 250, 386, 500, 3); g.fillRect(c - 290, 430, 580, 4); P(g, [[c - 252, 386], [c - 246, 386], [c - 284, 434], [c - 290, 434]], '#d8483a', 0); P(g, [[c + 252, 386], [c + 246, 386], [c + 284, 434], [c + 290, 434]], '#d8483a', 0); g.strokeStyle = '#d8483a'; g.lineWidth = 4; g.beginPath(); g.ellipse(c, 409, 74, 12, 0, 0, TAU); g.stroke(); word(g, 'KTX KHU B', c, 360, 34, '#3a8fd8', '#fff6e0'); });
        on(MID + 960, () => { shade(g, MID + 1060, 108); hut(g, MID + 960, 374, 200, 140, '#f0d8a0', 'KHO'); }); on(MID - 1160, () => { shade(g, MID - 1050, 116); hut(g, MID - 1160, 374, 220, 150, '#f4e4c0', 'KHU B'); }); for (const x of [700, 804, 908, 1240, 1340]) on(MID + x, () => { shade(g, MID + x, 44); tank(g, MID + x, 376); });
        for (const x of [-440, 400]) on(MID + x, () => { const X = MID + x, d = x < 0 ? 1 : -1; shade(g, X, 20); B(g, X - 4, 180, 9, 196, '#5a6272'); B(g, X + 5 * d - (d < 0 ? 14 : 0), 166, 14, 84, '#ffffff', 2.5); B(g, X + (d > 0 ? 19 : -53), 226, 34, 5, '#ff6a2a', 1.5); g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X + (22 + i * 9) * d, 231); g.lineTo(X + (27 + i * 6) * d, 256); g.stroke(); } });
        for (const [x, s] of [[-330, 1.3], [320, 1.2], [-1200, 1], [660, 1], [1190, 1.2]]) on(MID + x, () => { shade(g, MID + x, 24); pot(g, MID + x, 382, s, x + 9000); }); for (const x of [-890, -760, -740, 180, 310]) on(MID + x, () => B(g, MID + x - 3, 226, 7, 146, '#7c8698', 1.5)); },
        (g, t, w, heat, on) => { on(MID - 800, () => cloth(g, MID - 890, MID - 740, 240, t, 0)); on(MID + 240, () => cloth(g, MID + 180, MID + 310, 236, t, 3)); on(MID, () => { for (let i = 0; i < 7; i++) { const x = MID - 300 + i * 90 + rnd(i) * 40, n = (t / 24 + i * 3 | 0) % 7 === 0 ? 4 : 0; O(g, x, 310, 8, i % 3 ? '#8f9ab0' : '#e8ecf4', 1.5, 6); O(g, x + (i % 2 ? 8 : -8), 303 + n, 4, i % 3 ? '#6a7690' : '#ffffff', 1.5); } }); }]
    ] },

    /* phòng máy chủ: bục giữa có lõi AI, dốc sắt thoải xuống hai dãy tủ */
    server: { buc: [[250, 56, 232, 'bay', '#e0643a', '#7a2c1c'], [380, 50, 300, 'bay', '#e0643a', '#7a2c1c'], [-1080, 56, 234, 'bay', '#e0643a', '#7a2c1c'], [-1210, 56, 302, 'bay', '#e0643a', '#7a2c1c'], [1070, 56, 230, 'bay', '#e0643a', '#7a2c1c'], [-1210, 76, 158, 'bay', '#e0643a', '#7a2c1c'], [380, 64, 156, 'bay', '#e0643a', '#7a2c1c'], [1210, 80, 152, 'gian', '#e0643a', '#7a2c1c'], [-1000, 110, 88, 'bay', '#e0643a', '#7a2c1c'], [-820, 70, 48, 'bay', '#e0643a', '#7a2c1c'], [-270, 95, 54, 'khoi', '#e0643a', '#7a2c1c', 'GPU 01', 0], [270, 95, 54, 'khoi', '#e0643a', '#7a2c1c', 'GPU 02', 0], [0, 105, 92, 'bay', '#e0643a', '#7a2c1c'], [980, 120, 88, 'khoi', '#e0643a', '#7a2c1c', 'BACKUP', 0]],
      bac: 0, tong: [.86, .9, 1.04], dat: [[-1400, 0], [-640, 0], [-460, 28], [460, 28], [640, 0], [1400, 0]], layers: [
      [.16, 'server-xa'], [.42, 'server-gan', (g, t, w) => { B(g, -4, 6, w + 8, 24, '#1c2450'); /* xà che mép trên hàng tủ */ for (let i = 0; i < 90; i++) if (S(t / (6 + i % 7) + i * 2.3) > .2) { g.fillStyle = LED[i % 5]; g.fillRect([-120, 200, 660, 980, 1520][i % 5] + 24 + rnd(i) * 250, 60 + rnd(i + 5) * 260, 4, 4); } }],
      [1, (g, w, on) => { const c = MID; g.fillStyle = '#080c22'; g.fillRect(0, -TOP, w, TOP - 126); for (let x = 0; x < w; x += 200) { B(g, x + 20, -126, 160, 12, '#dff6ff'); g.fillStyle = lin(g, 0, -114, 0, 300, [[0, 'rgba(160,220,255,.2)'], [1, 'rgba(160,220,255,0)']]); g.beginPath(); g.moveTo(x + 24, -114); g.lineTo(x + 176, -114); g.lineTo(x + 236, 300); g.lineTo(x - 36, 300); g.fill(); }
        B(g, -4, 24, w + 8, 10, '#3a4a80'); ['#ff8a4a', '#5ab4ff', '#ffd23a', '#c07aff', '#4af0a0'].forEach((q, k) => { for (let x = k * 130 - 60, i = k; x < w; x += 410 + k * 26, i++) for (const [lw, z] of [[7, OL], [4, q]]) { g.lineWidth = lw; g.strokeStyle = z; g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x + 60, 74 + rnd(i) * 44, x + 130, 32); g.stroke(); } });
        each(on, w, 50, x => { if (Math.abs(x + 25 - c) < 110) return; B(g, x, 334, 50, 5, '#8fa4d8', 0); B(g, x, 352, 50, 4, '#5a6ca8', 0); B(g, x + 22, 334, 6, 38, '#5a6ca8', 1); }); // lan can sắt
        for (const [x, s] of [[-970, 'CLUSTER-07'], [730, 'NODE 128']]) on(c + x + 115, () => { const X = c + x; shade(g, X + 115, 130); B(g, X, 122, 230, 150, '#0c1a2c', 3); B(g, X + 8, 130, 214, 134, '#0f3038', 0); word(g, s, X + 115, 156, 21, '#7affd0', '#0c1a2c'); B(g, X + 100, 272, 30, 80, '#39456e'); B(g, X - 14, 338, 258, 36, '#46568c'); for (let i = 0; i < 16; i++) B(g, X + 2 + i * 14, 346, 9, 6, LED[i * 7 % 5], 0); });
        on(c, () => { for (const d of [-1, 1]) { shade(g, c + d * 250, 44); B(g, c + d * 250 - 34, 170, 68, 204, '#2c3868', 2.5); B(g, c + d * 250 - 24, 184, 48, 70, '#0f1430', 2); word(g, d < 0 ? 'GPU' : 'CPU', c + d * 250, 228, 22, '#ffc83a'); for (let i = 0; i < 6; i++) B(g, c + d * 250 - 24, 266 + i * 16, 48, 9, '#46568c', 1); B(g, c + (d < 0 ? -216 : 90), 300, 126, 22, '#46568c'); B(g, c + (d < 0 ? -216 : 90), 306, 126, 5, '#7a90d0', 0); }
          P(g, [[c - 104, 374], [c - 84, 336], [c + 84, 336], [c + 104, 374]], '#46568c', 3); P(g, [[c - 84, 96], [c - 104, 60], [c + 104, 60], [c + 84, 96]], '#46568c', 3); B(g, c - 8, 30, 16, 32, '#46568c'); B(g, c - 72, 342, 144, 26, '#1a2246'); word(g, 'LÕI AI', c, 363, 21, '#7ae8ff', '#0f1430'); });
        for (const x of [-700, -350, 350, 700, 1180]) on(c + x, () => { shade(g, c + x, 18); B(g, c + x - 12, 330, 24, 44, '#e8352b'); B(g, c + x - 6, 318, 12, 12, '#2c2a38'); }); for (const x of [-1180, 1080]) on(c + x, () => { const X = c + x; shade(g, X, 34); P(g, [[X - 26, 376], [X - 22, 340], [X + 22, 340], [X + 26, 376]], '#8a6a4a'); for (let i = 0; i < 4; i++) B(g, X - 18, 324 + i * 11, 36, 10, ['#5a6a9c', '#46568c', '#6a7eb8', '#39456e'][i], 1.5); }); },
        (g, t, w, heat, on) => { const c = MID; on(c, () => { g.fillStyle = `rgba(56,232,255,${.2 + .06 * S(t / 16) + heat * .12})`; g.fillRect(c - 84, 96, 168, 240); for (let i = 0; i < 9; i++) { const u = (t / 110 + i / 9) % 1; g.fillStyle = `rgba(160,250,255,${.5 * S(u * 3.14)})`; g.fillRect(c - 78, 336 - u * 240, 156, 4); } const r = 40 + 4 * S(t / 11) + heat * 8, y = 216 + S(t / 30) * 5; O(g, c, y, r + 24, 'rgba(56,232,255,.22)'); O(g, c, y, r, '#1f8fd0', 2.5); O(g, c, y, r * .72, '#5ae8ff'); O(g, c, y, r * .36, '#ffffff'); g.strokeStyle = '#d0fbff'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(c, y, r + 22, 14, t / 60 + k * 1.05, 0, TAU); g.stroke(); } g.strokeStyle = '#7af0ff'; g.strokeRect(c - 84, 96, 168, 240); O(g, c, 408, 190, 'rgba(90,232,255,.16)', 0, 24); });
          for (const x of [-970, 730]) on(c + x + 115, () => { const X = c + x; g.strokeStyle = '#5affc8'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(X + 18 + i * 8, 196 + S(i * .9 + t / 14) * 12 * S(i * .37 + X) - (i % 7 === (t / 9 | 0) % 7 ? 14 : 0)); g.stroke(); for (let i = 0; i < 12; i++) { const h = 8 + 20 * Math.abs(S(t / 26 + i * 1.3)); g.fillStyle = h > 22 ? '#ff6a5a' : '#38e8a0'; g.fillRect(X + 20 + i * 16, 256 - h, 10, h); } });
          for (let i = 0; i < 28; i++) { const x = (i * 100 + t * 6) % w; on(x, () => { g.fillStyle = '#7ae8ff'; g.fillRect(x, LIP - 3, 30, 4); }); } }]
    ] },

    /* cổng trường: con dốc thoải trước cổng, hàng phượng sau rào sắt */
    truong: { buc: [[-572, 56, 232, 'gian', '#4a9fe0', '#2a5fa0'], [-448, 48, 300, 'gian', '#4a9fe0', '#2a5fa0'], [1110, 60, 230, 'gian', '#4a9fe0', '#2a5fa0'], [980, 54, 298, 'gian', '#4a9fe0', '#2a5fa0'], [-1190, 58, 232, 'gian', '#4a9fe0', '#2a5fa0'], [-1058, 68, 152, 'gian', '#4a9fe0', '#2a5fa0'], [-448, 60, 154, 'gian', '#4a9fe0', '#2a5fa0'], [980, 70, 150, 'gian', '#4a9fe0', '#2a5fa0'], [-1180, 120, 90, 'mai', '#2a7fd0', '#ffffff', 'NHÀ XE'], [-385, 90, 88, 'dai', '#dfe8f2', '#2a7fd0', '#ffd23a'], [0, 110, 50, 'khoi', '#d8dee6', '#8a98aa', '', 2], [385, 85, 88, 'dai', '#dfe8f2', '#2a7fd0', '#ffd23a'], [1120, 120, 88, 'mai', '#2a7fd0', '#ffffff', 'NHÀ XE']],
      bac: 0, tong: [1, .97, .92], dat: [[-1400, 0], [-980, 0], [-700, 22], [480, 22], [900, 48], [1400, 48]], layers: [
      [.06, 'truong-xa'],
      [.36, 'truong-uit'],
      [.5, 'truong-gan'],
      [1, (g, w, on) => { const c = MID; // hàng rào, bảng tên trường UIT, chốt bảo vệ, quán trà đá
        each(on, w, 50, (x, i) => { if (Math.abs(x + 25 - c) < 370) return; bush(g, x + 25, 330, 70, 40, i * 7); }); each(on, w, 50, (x, i) => { if (Math.abs(x + 25 - c) < 370) return; B(g, x, 344, 50, 26, '#dcc090', 0); B(g, x - 1, 338, 52, 8, '#f6ead0', 1.5); for (let k = 4; k < 50; k += 16) { g.fillStyle = '#2f5a8c'; g.fillRect(x + k, 252, 5, 88); g.fillStyle = '#ffd23a'; g.fillRect(x + k, 244, 5, 9); } g.fillStyle = '#2f5a8c'; g.fillRect(x, 264, 50, 6); g.fillRect(x, 320, 50, 6); if (i % 5 === 1) { B(g, x + 10, 232, 30, 138, '#e8d0a0'); B(g, x + 5, 222, 40, 13, '#2a7fd0'); } });
        on(c, () => { shade(g, c, 330); for (let i = 0; i < 15; i++) bush(g, c - 336 + i * 48, 336, 70, 38, i * 7); for (const d of [-300, -100, 100, 300]) B(g, c + d - 5, 290, 10, 84, '#8fa6bc'); // bảng cao hơn đầu võ sinh để đọc được tên
          B(g, c - 340, 226, 680, 68, '#eef4fa', 3); B(g, c - 340, 226, 116, 68, '#1f6fc4', 3); word(g, 'UIT', c - 282, 277, 46, '#ffffff', '#12407c'); word(g, 'ĐẠI HỌC QUỐC GIA TP.HCM', c + 58, 250, 18, '#1f6fc4', '#eef4fa'); word(g, 'TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN', c + 58, 281, 25, '#12407c', '#eef4fa'); });
        for (const [x, q] of [[-1240, '#e8352b'], [-1160, '#3a8fd8'], [-1080, '#f2f2f6'], [960, '#ffc83a'], [1040, '#4ab08a'], [1290, '#e8352b']]) on(c + x, () => { shade(g, c + x, 44); moto(g, c + x, 384, q); });
        on(c - 620, () => { const X = c - 620; shade(g, X, 60); B(g, X - 48, 256, 96, 118, '#5ab0d0', 2.5); B(g, X - 36, 272, 72, 44, '#d8f4ff'); P(g, [[X - 62, 258], [X - 34, 226], [X + 34, 226], [X + 62, 258]], '#2a7fd0', 2.5); B(g, X - 38, 326, 76, 26, '#2a5fb8'); word(g, 'BẢO VỆ', X, 346, 18, '#fff6e0'); });
        on(c + 640, () => { const X = c + 640; shade(g, X, 80); B(g, X - 58, 290, 116, 84, '#ffc83a', 2.5); B(g, X - 48, 300, 96, 34, '#fff6e0'); word(g, 'TRÀ ĐÁ', X, 325, 22, '#d8322c', '#fff6e0'); P(g, [[X - 78, 290], [X - 48, 254], [X + 48, 254], [X + 78, 290]], '#e8483a', 2.5); for (let i = 0; i < 3; i++) P(g, [[X - 52 + i * 44, 289], [X - 36 + i * 32, 255], [X - 22 + i * 32, 255], [X - 28 + i * 44, 289]], '#fff6e0', 0); }); },
        (g, t, w, heat, on) => { on(MID, () => { for (const d of [-1, 1]) { const x = MID + d * 366; g.fillStyle = '#c8ccd8'; g.fillRect(x - 2, 66, 5, 306); for (let k = 0; k < 14; k++) { const a = S(t / 9 - k * .5) * (1 + k * .35); g.fillStyle = S(t / 9 - k * .5) > .2 ? '#ff4a3a' : '#d8281f'; g.fillRect(x + 3 + k * 5, 70 + a, 5.5, 44); if (k > 4 && k < 9) { g.fillStyle = '#ffe04a'; g.fillRect(x + 3 + k * 5, 70 + a + (k === 6 || k === 7 ? 13 : 19), 5.5, k === 6 || k === 7 ? 18 : 6); } } } });
          for (let i = 0; i < 46; i++) { const v = .5 + rnd(i) * .7, x = ((rnd(i + 9) * w + t * .5 * v) % (w + 40)) - 20, y = 150 + ((rnd(i + 5) * 280 + t * .5 * v) % 290) + S(t / 22 + i) * 7; g.fillStyle = i % 3 ? '#ff5a3a' : '#ffb45a'; g.fillRect(x, y, 6, 2 + Math.abs(S(t / 12 + i)) * 4); } }]
    ] },

    /* hẻm Sài Gòn: nền xi măng chỗ cao chỗ thấp, bậc thềm trước quán */
    hem: { buc: [[-600, 58, 232, 'gian', '#c88a4a', '#84502a'], [-462, 52, 300, 'gian', '#c88a4a', '#84502a'], [215, 54, 230, 'gian', '#c88a4a', '#84502a'], [1315, 58, 232, 'gian', '#c88a4a', '#84502a'], [1185, 54, 300, 'gian', '#c88a4a', '#84502a'], [-462, 74, 156, 'gian', '#c88a4a', '#84502a'], [342, 68, 152, 'gian', '#4a9a5c', '#28603a'], [1185, 74, 150, 'gian', '#c88a4a', '#84502a'], [-1190, 100, 54, 'khoi', '#c88a4a', '#84502a', '', 1], [-640, 110, 88, 'mai', '#2f8a4c', '#fff6e0', 'TẠP HOÁ'], [-300, 85, 50, 'khoi', '#c88a4a', '#84502a', '', 1], [160, 110, 92, 'mai', '#d8322c', '#fff6e0', 'CÀ PHÊ'], [898, 52, 54, 'khoi', '#c84a3a', '#86281f', '', 0], [1240, 90, 90, 'mai', '#3a8fd8', '#fff6e0', 'BIDA']],
      bac: 7, tong: [1, .94, .86], dat: [[-1400, 21], [-1000, 21], [-860, 0], [420, 0], [600, 28], [960, 28], [1100, 7], [1400, 7]], layers: [
      [.5, 'hem-xa'],
      [1, (g, w, on) => { const c = MID, cart = (x, s, q, umb) => { shade(g, x, 84); B(g, x - 3, 226, 6, 90, '#dfe4ec', 1.5); const arc = () => { g.beginPath(); g.moveTo(x - 92, 244); g.quadraticCurveTo(x, 176, x + 92, 244); g.closePath(); }; g.save(); arc(); g.fillStyle = umb; g.fill(); g.clip(); for (const d of [-60, 0, 60]) P(g, [[x + d - 15, 246], [x + d * .1 - 2, 200], [x + d * .1 + 4, 200], [x + d + 15, 246]], '#fff6e0', 0); g.restore(); g.strokeStyle = OL; g.lineWidth = 2.5; arc(); g.stroke(); B(g, x - 74, 316, 148, 52, q, 2.5); B(g, x - 66, 282, 132, 36, '#dff4fc', 2); for (let k = 0; k < 6; k++) O(g, x - 52 + k * 21, 306, 11, k % 2 ? '#e8a44a' : '#d88a34', 1.6, 6); word(g, s, x, 350, 26, '#ffe04a', '#5a1418'); for (const d of [-46, 46]) { O(g, x + d, 372, 13, '#2c2a38', 2); O(g, x + d, 372, 5, '#c4ccd8'); } };
        for (const [x, ...a] of [[-20, 'BÁNH MÌ', '#d8322c', '#e8483a'], [-1080, 'BÚN RIÊU', '#2f8a4c', '#3a8fd8'], [780, 'KEM', '#3a8fd8', '#ff8ab0']]) on(c + x, () => cart(c + x, ...a));
        for (const [x, q] of [[-1290, '#e8352b'], [-700, '#3a8fd8'], [210, '#e8352b'], [340, '#3a8fd8'], [1240, '#ff8a2a']]) on(c + x, () => { const X = c + x; shade(g, X, 60); B(g, X - 30, 352, 60, 7, '#c4ccd8'); B(g, X - 20, 359, 5, 24, '#8a96a8', 1.2); B(g, X + 15, 359, 5, 24, '#8a96a8', 1.2); O(g, X - 10, 349, 9, '#fff6e0', 1.5, 5); for (const d of [-52, 28]) { B(g, X + d, 364, 24, 6, q, 1.6); B(g, X + d + 2, 370, 4, 15, q, 1); B(g, X + d + 17, 370, 4, 15, q, 1); } });
        for (const [x, q] of [[-560, '#e8352b'], [-480, '#f2f2f6'], [-250, '#ffc83a'], [660, '#4ab08a'], [920, '#e8352b'], [1340, '#2c2a38']]) on(c + x, () => { shade(g, c + x, 44); moto(g, c + x, 384, q); }); for (const [x, s] of [[-960, 1.2], [-380, 1], [460, 1.2], [1160, 1.2]]) on(c + x, () => { shade(g, c + x, 24); pot(g, c + x, 382, s, x + 9000); });
        wires(g, w, 560, 380); for (let x = 380; x < w; x += 560) on(x, () => { shade(g, x, 16); pole(g, x, 376); }); },
        (g, t, w, heat, on) => { for (const x of [-1290, -700, 210, 340, 1240, -1100]) on(MID + x, () => { for (let i = 0; i < 5; i++) { const u = (t / 80 + i / 5) % 1; O(g, MID + x - 10 + S(u * 7 + i) * 7 * u, 344 - u * 54, 3 + u * 8, `rgba(255,255,255,${.42 * (1 - u)})`); } }); for (let k = 0; k * 280 + 100 < w; k++) lamp(g, k * 280 + 100, 112, k, t); }]
    ] },

    /* đỉnh núi: võ đài trên cùng, bậc đá đi xuống hai bên có chiếu nghỉ */
    may: { buc: [[318, 48, 236, 'da', '#b8b2a4', '#77726c'], [436, 44, 304, 'da', '#b8b2a4', '#77726c'], [-1205, 50, 232, 'da', '#b8b2a4', '#77726c'], [-1325, 46, 300, 'da', '#b8b2a4', '#77726c'], [1225, 52, 232, 'da', '#b8b2a4', '#77726c'], [-1325, 58, 156, 'da'], [436, 54, 158, 'da', '#b8b2a4', '#77726c'], [1108, 58, 152, 'da'], [-1220, 110, 88, 'da'], [-790, 90, 54, 'da'], [-330, 95, 54, 'da'], [0, 100, 94, 'da', '#b8b2a4', '#77726c'], [330, 95, 54, 'da'], [790, 90, 54, 'da'], [1220, 110, 88, 'da']],
      bac: 8, tong: [1, .97, .92], dat: [[-1400, 0], [-1040, 0], [-900, 24], [-680, 24], [-500, 48], [500, 48], [680, 24], [900, 24], [1040, 0], [1400, 0]], layers: [
      [.12, 'may-xa', (g, t, w) => { for (let i = 0; i < 7; i++) { const x = (rnd(i) * 1100 + t * (.35 + rnd(i + 2) * .2)) % (w + 120) - 60, y = 70 + rnd(i + 5) * 90 + S(t / 50 + i) * 8, f = S(t / 7 + i * 2) * 7; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 13, y - f); g.quadraticCurveTo(x - 5, y - 3, x, y); g.quadraticCurveTo(x + 5, y - 3, x + 13, y - f); g.stroke(); g.fillStyle = '#e84a3a'; g.fillRect(x + 4, y - 1, 5, 2); } }],
      [.3, null, (g, t, w) => cloudSea(g, t * .18, 330, w, 1)], [.42, 'may-gan'], [.75, null, (g, t, w) => cloudSea(g, -t * .3, 372, w, 2)],
      [1, (g, w, on) => { const c = MID;
        on(c, () => { g.save(); g.translate(c, 408); g.scale(1, .17); for (const [r, q] of [[190, '#8a6a3a'], [182, '#d8a83c'], [160, '#8a6a3a'], [154, '#c99a44'], [112, '#8a6a3a'], [106, '#d8a83c'], [58, '#8a6a3a']]) O(g, 0, 0, r, q); g.fillStyle = '#f6dc8a'; for (let i = 0; i < 14; i++) { g.save(); g.rotate(i * TAU / 14); g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -54); g.lineTo(9, 0); g.fill(); g.restore(); } g.strokeStyle = '#7a5a30'; g.lineWidth = 7; for (let i = 0; i < 36; i++) { const a = i * TAU / 36; g.beginPath(); g.moveTo(C(a) * 118, S(a) * 118); g.lineTo(C(a + .09) * 148, S(a + .09) * 148); g.stroke(); } g.restore(); g.save(); g.translate(c, 0); gate(g, 'LINH SƠN'); g.restore(); });
        each(on, w, 125, (x, i) => { B(g, x, 334, 125, 8, '#efe4cf', 1.5); B(g, x, 358, 125, 12, '#cbbca4', 1.5); for (let k = 14; k < 120; k += 22) B(g, x + k, 342, 8, 16, '#ddd0ba', 1.4); B(g, x - 10, 322, 20, 50, '#e8dcc6'); B(g, x - 13, 316, 26, 8, '#cbbca4'); O(g, x, 309, 8, i % 2 ? '#d8a83c' : '#e8dcc6', 2); });
        for (const x of [-780, 780]) on(c + x, () => { const X = c + x; shade(g, X, 60); P(g, [[X - 54, 372], [X - 42, 340], [X + 42, 340], [X + 54, 372]], '#b8a88e'); P(g, [[X - 34, 300], [X + 34, 300], [X + 26, 334], [X - 26, 334]], '#d8a83c'); O(g, X, 300, 36, '#f6dc8a', 2, 7); for (const d of [-20, 0, 20]) B(g, X + d - 3, 332, 6, 10, '#8a6a3a', 1.2); for (const d of [-40, 34]) B(g, X + d, 292, 7, 18, '#d8a83c', 1.5); });
        for (const x of [-1240, -350, 350, 1240]) on(c + x, () => { const X = c + x; P(g, [[X - 6, 372], [X - 14, 326], [X + 18, 286], [X + 26, 290], [X, 330], [X + 10, 372]], '#5a3a2c', 1.5); bush(g, X + 18, 282, 92, 34, x + 4000); bush(g, X - 26, 318, 62, 26, x + 4100); }); },
        (g, t, w, heat, on) => { for (let x = 62, i = 0; x < w; x += 250, i++) if (Math.abs(x - MID) > 200) on(x, () => { g.fillStyle = '#4a3428'; g.fillRect(x - 2, 180, 4, 160); const q = i % 2 ? ['#d8322c', '#a01f26'] : ['#e8a82c', '#b87414']; for (let k = 0; k < 13; k++) { const u = k / 12, a = S(t / 9 - k * .55 + i) * (3 + u * (6 + heat * 7)); g.fillStyle = S(t / 9 - k * .55 + i) > 0 ? q[0] : q[1]; g.fillRect(x + 2 + k * 5, 186 + a, 5.5, 44 - u * 12); } }); for (const x of [-780, 780]) on(MID + x, () => { for (let i = 0; i < 9; i++) { const u = (t / 130 + i / 9) % 1; O(g, MID + x + S(u * 7 + i) * 12 * u, 294 - u * 120, 4 + u * 12, `rgba(255,255,255,${.4 * (1 - u)})`); } }); petal(g, t, w); }]
    ] },

    /* cầu cong bên sông Hàn: mặt cầu vồng nhẹ ở giữa */
    rong: { buc: [[-280, 54, 232, 'gian', '#d8a040', '#8a5a24'], [-405, 48, 300, 'gian', '#d8a040', '#8a5a24'], [-790, 56, 158, 'gian', '#d8a040', '#8a5a24'], [-930, 52, 232, 'gian', '#d8a040', '#8a5a24'], [795, 58, 230, 'gian', '#d8a040', '#8a5a24'], [928, 48, 298, 'gian', '#d8a040', '#8a5a24'], [-405, 64, 154, 'gian', '#d8a040', '#8a5a24'], [928, 62, 154, 'gian', '#d8a040', '#8a5a24'], [1325, 54, 150, 'gian', '#d8a040', '#8a5a24'], [-1320, 50, 50, 'khoi', '#d8a468', '#94602e', '', 1], [-908, 80, 90, 'mai', '#e8352b', '#fff6e0', 'BẮP NƯỚNG'], [-385, 80, 54, 'khoi', '#c8862a', '#7c4a1c', '', 1], [-190, 100, 90, 'dai', '#d8b04a', '#8a5a24', '#c8322c'], [240, 95, 54, 'khoi', '#c8862a', '#7c4a1c', '', 1], [890, 90, 90, 'mai', '#3fb8a8', '#fff6e0', 'NƯỚC MÍA']],
      bac: 0, tong: [.74, .7, .98], dat: [[-1400, 0], [-1260, 0], [-1000, 24], [-720, 24], [-480, 44], [480, 44], [720, 24], [1000, 24], [1260, 0], [1400, 0]], layers: [
      [.24, 'rong-xa', (g, t, w, heat) => { fireworks(g, t, w, heat); g.fillStyle = 'rgba(255,240,210,.55)'; for (let i = 0; i < 40; i++) if (S(t / 14 + i * 1.9) > .1) g.fillRect(rnd(i) * w, 400 + rnd(i + 4) * 50, 8 + rnd(i + 1) * 16, 2);
        const X = 716, Y = 88, u = heat > .45 ? (t % 150) / 110 : (t % 560) / 130; if (u < 1) for (let i = 0; i < 46; i++) { const k = (i / 46 + t / 34) % 1, r = (6 + k * 34) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 5); if (r > 1) O(g, X - k * 260, Y + S(i * 2.4 + t / 6) * k * 34 - k * k * 40, r, k < .25 ? 'rgba(255,250,210,.9)' : k < .5 ? 'rgba(255,206,70,.75)' : k < .78 ? 'rgba(255,120,30,.5)' : 'rgba(150,40,40,.28)'); } }],
      [1, (g, w, on) => { const c = MID; each(on, w, 32, (x, i) => { B(g, x, 334, 32, 7, '#e9edf6', 0); B(g, x, 362, 32, 9, '#a9b2c8', 0); g.fillStyle = OL; g.fillRect(x, 332, 32, 2); g.fillStyle = '#c8d0e2'; for (const k of [4, 20]) g.fillRect(x + k, 341, 4, 21); if (i % 4 === 0) B(g, x - 6, 326, 12, 46, '#c8d0e2', 1.5); });
        for (let x = 100; x < w; x += 300) if (x !== MID + 200) on(x, () => { shade(g, x, 16); B(g, x - 4, 176, 8, 196, '#39406a'); B(g, x - 26, 172, 52, 6, '#39406a'); for (const d of [-22, 22]) O(g, x + d, 183, 9, '#fff2c0', 2); });
        for (const [x, n, q] of [[-760, 'HẢI SẢN', '#e8352b'], [720, 'KEM BƠ', '#3fb8a8']]) on(c + x, () => { const X = c + x - 75; shade(g, X + 75, 90); B(g, X, 296, 150, 78, q, 2.5); B(g, X + 10, 306, 130, 30, '#fff0c0'); P(g, [[X - 14, 298], [X + 8, 262], [X + 142, 262], [X + 164, 298]], '#fff6e0', 2.5); for (let i = 0; i < 4; i++) P(g, [[X - 14 + i * 46, 297], [X + 8 + i * 36, 263], [X + 26 + i * 36, 263], [X + 9 + i * 46, 297]], q, 0); word(g, n, X + 75, 330, 25, q, '#fff0c0'); });
        for (const x of [-1130, 0, 1130]) on(c + x, () => { B(g, c + x - 70, 338, 140, 30, '#1f3a8c'); word(g, 'CẦU RỒNG', c + x, 361, 24, '#ffe04a'); }); },
        (g, t, w, heat, on) => { for (let x = 100, i = 0; x < w; x += 300, i++) if (x !== MID + 200) on(x, () => { for (const d of [-22, 22]) O(g, x + d, 183, 34, rad(g, x + d, 183, 34, [[0, 'rgba(255,236,170,.45)'], [1, 'rgba(255,236,170,0)']])); O(g, x, 400, 100, rad(g, x, 400, 100, [[0, i % 2 ? 'rgba(255,196,90,.26)' : 'rgba(255,130,190,.2)'], [1, 'rgba(255,196,90,0)']]), 0, 26); }); }]
    ] },

    /* bè gỗ trên vịnh: mấy tấm bè nối nhau bằng ván dốc, bè nổi cao thấp khác nhau */
    halong: { buc: [[-268, 54, 232, 'gian', '#b8743c', '#6e4024'], [-388, 48, 300, 'gian', '#b8743c', '#6e4024'], [-1252, 58, 230, 'gian', '#b8743c', '#6e4024'], [655, 58, 230, 'gian', '#b8743c', '#6e4024'], [785, 52, 298, 'gian', '#b8743c', '#6e4024'], [-388, 62, 154, 'gian', '#b8743c', '#6e4024'], [-1130, 60, 150, 'gian', '#b8743c', '#6e4024'], [785, 64, 156, 'gian', '#b8743c', '#6e4024'], [-1230, 110, 54, 'khoi', '#a8703c', '#6a4022', '', 1], [-760, 110, 90, 'mai', '#4a8a96', '#ffe0a0'], [-250, 95, 52, 'khoi', '#a8703c', '#6a4022', '', 1], [-20, 105, 92, 'dai', '#b8743c', '#6e4024', '#e8a03a'], [250, 80, 50, 'khoi', '#a8703c', '#6a4022', '', 1], [690, 110, 90, 'mai', '#c8583a', '#ffe0a0'], [1200, 110, 54, 'khoi', '#a8703c', '#6a4022', '', 1]],
      bac: 0, tong: [.98, .78, .72], dat: [[-1400, 4], [-1060, 4], [-960, 20], [-560, 20], [-460, 0], [400, 0], [500, 18], [860, 18], [1000, 0], [1400, 0]],
      san: (g, w) => { g.fillStyle = lin(g, 0, BACK, 0, LIP, [[0, '#a87848'], [1, '#6e452c']]); g.fillRect(0, BACK, w, LIP - BACK); for (let r = 0; r < 5; r++) { const y0 = [366, 377, 390, 405, 422][r], y1 = [377, 390, 405, 422, 440][r]; for (let i = -1; i < w / 130 + 1; i++) { const x = i * 130 + (r * 47) % 130 + rnd(i + r * 9) * 20; g.fillStyle = ['rgba(255,220,160,.16)', 'rgba(60,24,14,.16)', 'rgba(0,0,0,0)'][Math.abs(i + r) % 3]; g.fillRect(x, y0, 130, y1 - y0); g.fillStyle = '#4a2a1e'; g.fillRect(x, y0, 2, y1 - y0); g.fillRect(x + 6, y0 + 4, 3, 2); } g.fillStyle = '#4a2a1e'; g.fillRect(0, y0, w, 2); } grain(g, 0, BACK, w, LIP - BACK, 700, 'rgba(60,24,14,.3)', 14);
        g.fillStyle = '#5a3422'; g.fillRect(0, LIP, w, 16); g.fillStyle = '#8a5a36'; g.fillRect(0, LIP, w, 3); g.fillStyle = '#1c4a5c'; g.fillRect(0, LIP + 16, w, 90); for (let x = 10; x < w; x += 76) { O(g, x + 26, LIP + 26, 30, '#2a6ab0', 2, 13); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 8, LIP + 18, 34, 3); } },
      layers: [
      [.14, 'halong-xa', (g, t, w) => { for (let i = 0; i < 90; i++) { const y = 326 + rnd(i + 4) ** 1.6 * 110, k = S(t / 22 + i * 1.7); if (k > -.1) { g.fillStyle = i % 3 ? 'rgba(255,214,190,.55)' : 'rgba(40,90,130,.4)'; g.fillRect(rnd(i) * w + S(t / 60 + i) * 8, y, (10 + rnd(i + 1) * 26) * (.4 + (y - 320) / 90), 2); } } }],
      [.4, null, (g, t, w) => { for (const [x, s, k] of [[w * .16, .9, 0], [w * .5, .7, 1], [w * .82, 1, 2]]) { g.save(); g.translate(x + S(t / 90 + k) * 14, 362 + S(t / 34 + k) * 3); g.rotate(S(t / 46 + k) * .025); g.drawImage(junk(1), -95 * s, -166 * s, 190 * s, 190 * s); g.restore(); g.fillStyle = 'rgba(255,220,200,.6)'; g.fillRect(x - 66 * s, 376, 130 * s, 2); } for (let i = 0; i < 6; i++) { const x = (rnd(i) * 1300 + t * (.7 + rnd(i) * .4)) % (w + 100) - 50, y = 60 + rnd(i + 5) * 110 + S(t / 40 + i) * 10, f = S(t / 8 + i * 2) * 6; g.strokeStyle = '#3a3048'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 11, y - f); g.lineTo(x, y); g.lineTo(x + 11, y - f); g.stroke(); } }],
      [1, (g, w, on) => { const c = MID; each(on, w, 75, x => { g.lineJoin = 'round'; for (const [lw, q] of [[5, OL], [2.5, '#e8d4a0']]) { g.strokeStyle = q; g.lineWidth = lw; for (const y of [330, 350]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 37, y + 12, x + 75, y); g.stroke(); } } B(g, x - 6, 320, 12, 54, '#7c4e30'); B(g, x - 8, 316, 16, 7, '#d8c49a'); });
        for (const [x, n] of [[-760, 'NHÀ BÈ'], [680, 'HẢI SẢN'], [1230, 'CÂU MỰC']]) on(c + x, () => { g.translate(c + x, 372); O(g, 0, 2, 104, 'rgba(20,10,30,.35)', 0, 7); B(g, -92, -98, 184, 98, '#4a8a96'); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(20,50,70,.25)'; g.fillRect(-92 + i * 21, -98, 2, 98); } B(g, -74, -78, 44, 34, '#2c4a62'); B(g, -72, -76, 19, 30, '#ffe6a0', 1.5); B(g, 24, -80, 40, 80, '#8e4a30'); P(g, [[-116, -94], [-84, -140], [84, -140], [116, -94]], '#c2703a', 2.5); g.strokeStyle = 'rgba(60,20,10,.45)'; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(i * 10, -140); g.lineTo(i * 14, -94); g.stroke(); } B(g, -66, -112, 132, 30, '#2a62a8'); word(g, n, 0, -88, 24, '#fff6e0'); });
        for (const [x, q] of [[-1300, '#e8352b'], [-620, '#f2f2f2'], [-390, '#ff9a2a'], [-350, '#e8352b'], [330, '#f2f2f2'], [540, '#ff9a2a'], [1080, '#e8352b']]) on(c + x, () => { O(g, c + x, 364, 17, q, 2.5); O(g, c + x, 364, 7, '#4a3a3a', 2); }); for (const x of [-1180, -880, -210, 250, 830, 1040]) on(c + x, () => { const X = c + x; shade(g, X, 34); P(g, [[X - 34, 352], [X + 34, 352], [X + 22, 374], [X - 22, 374]], '#b8803e', 2.5); g.strokeStyle = '#6e4422'; g.lineWidth = 1.5; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(X + i * 6, 353); g.lineTo(X + i * 4, 373); g.stroke(); } O(g, X, 352, 34, '#8e5a2c', 2.5, 6); });
        for (const x of [-1090, -70, -30, 380, 900]) on(c + x, () => { const X = c + x; shade(g, X + 17, 24); B(g, X, 330, 34, 44, '#8a5a34'); B(g, X, 338, 34, 4, '#c8ccd4', 0); B(g, X, 362, 34, 4, '#c8ccd4', 0); }); },
        (g, t, w) => { g.lineWidth = 2; for (let k = 0; k * 250 < w; k++) { const x = k * 250; g.strokeStyle = '#3a2a2c'; g.beginPath(); g.moveTo(x, 190); g.quadraticCurveTo(x + 125, 240, x + 250, 190); g.stroke(); g.fillStyle = '#6a4028'; g.fillRect(x - 4, 184, 8, 150); for (let i = 1; i < 6; i++) { const u = i / 6, X = x + 250 * u, Y = 190 + 100 * u * (1 - u), a = S(t / 30 + i + k) * 3, q = ['#e8352b', '#ffc83a', '#3fb8a8'][(i + k) % 3]; O(g, X + a, Y + 14, 18, 'rgba(255,200,120,.25)'); O(g, X + a, Y + 14, 10, q, 2, 12); g.fillStyle = 'rgba(255,240,190,.6)'; g.fillRect(X + a - 3, Y + 8, 5, 12); } } }]
    ] },

    /* trạm không gian: bệ hạ cánh giữa, dốc thép lên hai khoang bên */
    vutru: { buc: [[245, 56, 236, 'bay', '#f0a030', '#8a4a14'], [370, 48, 304, 'bay', '#f0a030', '#8a4a14'], [-1320, 58, 236, 'bay', '#f0a030', '#8a4a14'], [-1180, 56, 304, 'bay', '#f0a030', '#8a4a14'], [1325, 56, 234, 'bay', '#f0a030', '#8a4a14'], [-1180, 76, 160, 'bay', '#f0a030', '#8a4a14'], [370, 60, 158, 'bay', '#f0a030', '#8a4a14'], [1190, 76, 156, 'bay', '#f0a030', '#8a4a14'], [-1000, 120, 92, 'bay', '#f0a030', '#8a4a14'], [-790, 70, 50, 'bay', '#f0a030', '#8a4a14'], [-280, 95, 54, 'bay', '#f0a030', '#8a4a14'], [0, 100, 96, 'bay', '#f0a030', '#8a4a14'], [280, 95, 54, 'bay', '#f0a030', '#8a4a14'], [1000, 120, 92, 'bay', '#f0a030', '#8a4a14'], [790, 70, 50, 'bay', '#f0a030', '#8a4a14']],
      bac: 0, dat: [[-1400, 36], [-640, 36], [-440, 0], [440, 0], [640, 36], [1400, 36]],
      san: (g, w) => { g.fillStyle = lin(g, 0, BACK, 0, LIP, [[0, '#4a5480'], [.35, '#6a76a6'], [1, '#434c78']]); g.fillRect(0, BACK, w, LIP - BACK); const Y = [366, 380, 398, 418, 440]; for (let r = 0; r < 4; r++) for (let x = (r % 2) * 50; x < w; x += 100) { g.fillStyle = '#262c4c'; g.fillRect(x, Y[r], 2, Y[r + 1] - Y[r]); g.fillRect(x, Y[r], 100, 2); g.fillStyle = 'rgba(210,226,255,.16)'; g.fillRect(x + 3, Y[r] + 2, 94, 2); g.fillStyle = '#262c4c'; for (const a of [7, 91]) g.fillRect(x + a, Y[r] + 6, 3, 3); } grain(g, 0, BACK, w, LIP - BACK, 700, 'rgba(20,24,50,.3)', 8);
        for (let x = 0; x < w; x += 28) P(g, [[x, 432], [x + 14, 432], [x + 6, 440], [x - 8, 440]], '#ffc83a', 0); g.fillStyle = '#2c3458'; g.fillRect(0, LIP, w, 90); for (let x = 0; x < w; x += 70) { B(g, x + 4, LIP + 6, 62, 34, '#39406a', 1.5); g.fillStyle = '#5a6488'; g.fillRect(x + 8, LIP + 9, 54, 2); } },
      layers: [
      [.1, 'vutru-xa', (g, t, w) => { for (let i = 0; i < 9; i++) if (S(t / 20 + i * 2) > .3) { const x = rnd(i + 200) * w, y = rnd(i + 240) * 180; g.fillStyle = '#ffffff'; g.fillRect(x - 5, y, 12, 2); g.fillRect(x, y - 5, 2, 12); } const u = (t % 260) / 46; if (u < 1) { const s = Math.floor(t / 260), x = rnd(s) * w * .8 + u * 220, y = 10 + rnd(s + 3) * 60 + u * 60; g.strokeStyle = lin(g, x, y, x - 80, y - 22, [[0, '#ffffff'], [1, 'rgba(150,200,255,0)']]); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 80, y - 22); g.stroke(); } if (S(t / 14) > .2) O(g, w * .5, 76, 5, '#ff5a4a'); }],
      [.42, null, (g, t, w) => { const u = (t * .9) % (w + 700) - 200, y = 178 - u * .06; P(g, [[u + 60, y], [u + 30, y - 11], [u - 26, y - 11], [u - 44, y - 25], [u - 36, y + 7], [u + 40, y + 8]], '#e8ecf8', 2); g.fillStyle = '#7ce8ff'; g.fillRect(u + 26, y - 6, 13, 5); for (let i = 0; i < 5; i++) O(g, u - 46 - i * 9, y + S(t / 3 + i), 6 - i, ['#ffffff', '#9fe8ff', '#5ab4ff', '#3a7ae8', 'rgba(60,90,220,.5)'][i]); }],
      [1, (g, w, on) => { const c = MID; g.fillStyle = 'rgba(120,200,255,.05)'; g.fillRect(0, -TOP, w, 440); for (let x = 0; x <= w; x += 400) on(x, () => { B(g, x - 7, 30, 14, 342, '#5a6488', 2); B(g, x - 4, 30, 3, 340, '#aab6da', 0); P(g, [[x - 8, 34], [x - 40, -20], [x - 20, -22], [x, 10], [x + 20, -22], [x + 40, -20], [x + 8, 34]], '#5a6488', 2.5); B(g, x - 14, 200, 28, 40, '#39406a'); B(g, x - 8, 206, 16, 5, '#38e8ff', 0); B(g, x - 8, 216, 16, 5, '#ffb43a', 0); });
        each(on, w, 50, x => { B(g, x, 332, 50, 10, '#707aa2', 0); B(g, x, 342, 50, 28, '#39406a', 0); B(g, x + 6, 348, 38, 14, '#232848', 1.5); g.fillStyle = OL; g.fillRect(x, 330, 50, 2); });
        for (const [x, d] of [[-1100, .8], [-760, 1.4], [-330, .9], [330, 1.2], [760, 1.1], [1100, .6]]) on(c + x, () => { const X = c + x; shade(g, X, 80); P(g, [[X - 74, 372], [X - 62, 312], [X + 62, 312], [X + 74, 372]], '#525c86', 2.5); P(g, [[X - 58, 312], [X - 48, 262], [X + 48, 262], [X + 58, 312]], '#141a3c', 2.5); g.strokeStyle = '#38e8ff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(X - 42 + i * 5.2, 288 + S(i * d) * 13); g.stroke(); for (let i = 0; i < 14; i++) B(g, X - 54 + i * 8, 322 + (i % 2) * 9, 5, 5, ['#ff5a5a', '#ffd23a', '#4af0a0', '#38e8ff'][i * 7 % 4], 0); });
        g.save(); g.translate(c, 408); g.scale(1, .18); for (const [r, q] of [[170, '#262c4c'], [162, '#38e8ff'], [152, '#2c3458'], [96, '#38e8ff'], [90, '#39406a']]) O(g, 0, 0, r, q); g.restore(); g.save(); g.translate(c, 415); g.scale(1, .36); word(g, 'CTTT', 0, 0, 50, '#e8f4ff', '#1b2348'); g.restore(); },
        (g, t, w, heat, on) => { const c = MID, y = 206 + S(t / 40) * 5; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g, 0, 130, 0, BACK, [[0, 'rgba(56,232,255,0)'], [1, `rgba(56,232,255,${.2 + heat * .2})`]]); g.beginPath(); g.moveTo(c - 110, 130); g.lineTo(c + 110, 130); g.lineTo(c + 60, BACK); g.lineTo(c - 60, BACK); g.fill(); g.strokeStyle = 'rgba(120,240,255,.8)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(c, y, 74, 74 * Math.abs(S(t / 70 + k * Math.PI / 4)), Math.PI / 2, 0, TAU); g.stroke(); } g.beginPath(); g.arc(c, y, 74, 0, TAU); g.stroke(); for (const d of [-37, 0, 37]) { g.beginPath(); g.ellipse(c, y + d, Math.sqrt(74 * 74 - d * d), 9, 0, 0, TAU); g.stroke(); } g.restore();
          for (let i = 0; i * 50 < w; i++) on(i * 50 + 25, () => { g.fillStyle = (i - Math.floor(t / 4)) % 9 === 0 ? '#ffffff' : '#38a8d8'; g.fillRect(i * 50 + 12, 368, 26, 4); if (S(t / 11 + i * 2.7) > .5) { g.fillStyle = ['#ff5a5a', '#4af0a0', '#ffd23a'][i % 3]; g.fillRect(i * 50 + 23, 353, 5, 4); } }); }]
    ] }
  };
  const LED = ['#4af0a0', '#4af0a0', '#38e8ff', '#ffc83a', '#ff5a5a'];

  /* ---------- mặt đất cao thấp ---------- */
  function dat(id, x) { // độ cao mặt đất tại x (px, tính từ giữa sàn)
    const D = WIDE[id].dat; let i = 1; while (i < D.length - 1 && D[i][0] < x) i++; const [a, p] = D[i - 1], [b, q] = D[i];
    return p + (q - p) * Math.max(0, Math.min(1, (x - a) / (b - a)));
  }
  const bacOf = (M, h) => M.bac ? Math.round(h / M.bac) * M.bac : Math.round(h / 2) * 2; // cao theo bậc, để vẽ
  const onFor = (g, id) => (x, f, ...a) => { g.save(); g.translate(0, -bacOf(WIDE[id], dat(id, x - MID))); f(...a); g.restore(); };

  const pics = {}, pic = n => { if (!pics[n]) { pics[n] = new Image(); pics[n].src = 'assets/san/' + n + '.png' + (window.VER ? '?v=' + window.VER : ''); } return pics[n]; }, has = i => i.complete && i.naturalWidth > 0;
  const need = id => { const M = WIDE[id]; return [...M.layers.map(L => L[1]).filter(q => typeof q === 'string'), ...M.san ? [] : [id + '-san', id + '-bo']]; };
  const tai = (n, lan = 2) => pic(n).decode().catch(() => { delete pics[n]; if (!lan) throw new Error('thiếu ảnh sàn ' + n); return tai(n, lan - 1); }); // mạng chập chờn thì tải lại
  const load = id => Promise.all(need(id).map(n => tai(n))); // arena.js chờ xong mới mở trận

  /* Cả cảnh ở nửa cỡ rồi phóng gấp đôi, màu gom về ít bậc: ra điểm ảnh 2 px cùng nét với ảnh nền đã nướng và võ sinh. */
  function gom(c, M) {
    const q = c.getContext('2d'), im = q.getImageData(0, 0, c.width, c.height), d = im.data, N = 14, k = M.tong || [1, 1, 1]; let z = 7;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; if (d[i + 3] > 200) d[i + 3] = 255; z = Math.imul(z, 1103515245) + 12345 | 0; const n = d[i + 3] > 200 ? (z >>> 16 & 15) * .8 - 6 : 0; for (let e = 0; e < 3; e++) d[i + e] = Math.round((d[i + e] * k[e] + n) / N) * N; } // thêm chút hạt cho đồ vẽ tay ăn với ảnh thật
    q.putImageData(im, 0, 0); return c;
  }
  const half = (w, h) => { const c = mk(w >> 1, h + TOP >> 1), q = c.getContext('2d'); q.scale(.5, .5); q.translate(0, TOP); return [c, q]; };
  function build(id, L) {
    const M = WIDE[id], w = Math.ceil(W + 2 * ROOM * L[0]), [c, q] = half(w, H); const on = onFor(q, id); L[1](q, w, on); if (L[0] === 1) for (const [x, n, cao, kieu, ...a] of [...M.buc].sort((a, b) => b[2] - a[2])) on(MID + x, () => { q.filter = 'brightness(.72) saturate(1.6) contrast(1.15)'; BUC[kieu](q, MID + x, n, 412 - cao, ...a); }); gom(c, M); L.cv = c; if (L[0] < 1) return;
    // mặt đất: vẽ phẳng một tấm, rồi nhấc từng cột theo độ cao
    const [f, z] = half(w, H + 80), fw = f.width, b = BACK + TOP >> 1, l = LIP + TOP >> 1;
    if (M.san) { M.san(z, w); gom(f, M); } else { z.setTransform(1, 0, 0, 1, 0, 0); const s = pic(id + '-san'), e = pic(id + '-bo'); for (let x = 0; x < fw; x += s.width) z.drawImage(s, x, b); for (let x = 0; x < fw; x += e.width) for (const y of [l, l + e.height, l + 2 * e.height]) z.drawImage(e, x, y); }
    z.setTransform(1, 0, 0, 1, 0, 0); z.fillStyle = 'rgba(20,10,30,.28)'; z.fillRect(0, b, fw, 3); z.fillStyle = 'rgba(255,246,224,.22)'; z.fillRect(0, l - 1, fw, 1); z.fillStyle = 'rgba(16,8,26,.55)'; z.fillRect(0, l, fw, 1); z.fillStyle = 'rgba(16,8,26,.3)'; z.fillRect(0, l + 1, fw, f.height);
    const [G, u] = half(w, H); u.setTransform(1, 0, 0, 1, 0, 0); const up = x => bacOf(M, dat(id, x * 2 - MID)) / 2;
    for (let x = 0, n; x < fw; x = n) { const h = up(x); n = x + 1; while (n < fw && up(n) === h) n++; u.drawImage(f, x, b, n - x, f.height - b, x, b - h, n - x, f.height - b);
      if (M.bac && x) { const p = up(x - 1), thap = Math.min(h, p), cao = Math.max(h, p); u.fillStyle = 'rgba(16,8,26,.34)'; u.fillRect(p > h ? x : x - 3, b - thap, 3, l - b); u.fillRect(p > h ? x : x - 1, b - cao, 1, l - b + cao - thap); u.fillStyle = 'rgba(255,246,224,.22)'; u.fillRect(p > h ? x - 2 : x, b - cao, 2, l - b); } }
    u.drawImage(c, 0, 0); L.cv = G;
  }
  const todo = (id, L) => typeof L[1] === 'function' && !L.cv && (L[0] < 1 || WIDE[id].san || need(id).map(pic).every(has));
  function warm() { for (const id in WIDE) { if (need(id).map(pic).some(i => !i.complete)) return; for (const L of WIDE[id].layers) if (todo(id, L)) return build(id, L); } } // tải ảnh lần lượt từng sàn, dựng sẵn mỗi lần một lớp, để lúc xoay chọn sàn không khựng
  let lo = null;
  function wide(g, id, cam, camY, heat = 0, time) {
    if (!lo) lo = mk(W / 2 + 2, H / 2 + 2).getContext('2d', { alpha: false });
    const M = WIDE[id], t = time ?? performance.now() * .06, at = ROOM + Math.round(Math.max(-ROOM, Math.min(ROOM, cam))), bx = -(at & 1), by = -(camY & 1), on = onFor(lo, id); // lưới điểm ảnh bám theo lớp sàn, nên chân võ sinh không trượt trên gạch
    lo.fillStyle = '#1b1730'; lo.fillRect(0, 0, W, H);
    for (const L of M.layers) {
      const [p, paint, live] = L, x = Math.round((-at * p - bx) / 2), v = camY * (.35 + .65 * p), y = Math.round((Math.round(p < 1 ? 58 * Math.tanh(v / 58) : v) - by) / 2), im = typeof paint === 'string' ? pic(paint) : L.cv;
      if (todo(id, L)) { build(id, L); lo.drawImage(L.cv, x, y - TOP / 2); } else if (typeof paint === 'string') { if (has(im)) lo.drawImage(im, x, y - 30); } else if (im) lo.drawImage(im, x, y - TOP / 2);
      if (live) { lo.save(); lo.setTransform(.5, 0, 0, .5, x, y); live(lo, t, Math.ceil(W + 2 * ROOM * p), heat, on); lo.restore(); }
    }
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(lo.canvas, bx, by, W + 4, H + 4); g.restore();
  }
  Object.assign(window.SAN, { wide, warm, load, dat, ROOM, WIDE });
})();
