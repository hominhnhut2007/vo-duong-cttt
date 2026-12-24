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

  /* gian bên của võ đường kéo dài: tranh treo giữa hai cột, phủ lên giá binh khí. x: mép trái, rộng 128, từ y 82 tới 282 */
  const ROOMS = [
    g => { // cửa lùa mở ra vườn đêm
      R(g, 0, 0, 128, 200, '#4a2428'); R(g, 6, 6, 116, 190, '#1b1c4a'); ['#262560', '#3a2f74', '#573a82', '#7d4a88'].forEach((c, i) => R(g, 6, 40 + i * 24, 116, 100, c)); disc(g, 92, 40, 14, '#fff6d8'); for (let i = 0; i < 16; i++) R(g, 10 + rnd(i) * 104, 10 + rnd(i + 9) * 70, 2, 2, '#ffffff');
      for (let x = 6; x < 122; x += 2) R(g, x, 116 - S(x / 15) * 9, 2, 40, '#33265a'); R(g, 6, 140, 116, 56, '#24463e'); R(g, 6, 164, 116, 20, '#3a6a9c'); for (let i = 0; i < 6; i++) R(g, 14 + rnd(i) * 90, 166 + rnd(i + 3) * 14, 16, 2, '#9fd4e8');
      R(g, 34, 84, 8, 76, '#3a2016'); R(g, 28, 104, 26, 6, '#3a2016'); for (const [a, b, c] of [[38, 74, 26], [22, 92, 18], [56, 98, 18]]) { disc(g, a, b, c, '#8e3a5c'); disc(g, a - 2, b - 4, c - 6, '#f58aa8'); disc(g, a - 6, b - 8, c - 14, '#ffc0d0'); }
      R(g, 88, 136, 20, 6, '#8a94a4'); R(g, 90, 142, 16, 12, '#ffd86a'); R(g, 86, 154, 24, 4, '#8a94a4'); R(g, 95, 158, 6, 16, '#6a7486'); R(g, 0, 0, 8, 200, '#7c4030'); R(g, 120, 0, 8, 200, '#7c4030'); R(g, 0, 0, 128, 6, '#96503a'); },
    g => { // bàn thờ tổ, trống đồng treo trên
      R(g, 4, 0, 120, 200, '#5e1c20'); R(g, 8, 4, 112, 192, '#7c2226'); disc(g, 64, 62, 46, '#5a3a16'); disc(g, 64, 62, 43, '#c79a3a'); disc(g, 64, 62, 33, '#8a5a1e'); disc(g, 64, 62, 30, '#e8bc4c'); disc(g, 64, 62, 17, '#8a5a1e'); disc(g, 64, 62, 14, '#f2d27a'); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; R(g, 64 + Math.cos(a) * 38 - 2, 62 + S(a) * 38 - 2, 4, 4, '#fff0b0'); R(g, 64 + Math.cos(a) * 24 - 2, 62 + S(a) * 24 - 2, 4, 4, '#7c4a16'); } disc(g, 64, 62, 6, '#fff6d8');
      R(g, 2, 140, 124, 8, '#e8bc4c'); R(g, 6, 148, 116, 52, '#8e2a24'); R(g, 14, 156, 100, 4, '#e8bc4c'); R(g, 54, 122, 20, 18, '#c79a3a'); R(g, 50, 120, 28, 4, '#f2d27a'); for (const x of [20, 100]) { R(g, x, 116, 6, 24, '#d8322c'); R(g, x - 4, 136, 14, 4, '#c79a3a'); } for (const x of [58, 63, 68]) R(g, x, 104, 2, 18, '#e8a44a'); for (const x of [34, 84]) { disc(g, x + 5, 134, 7, '#ff8a4a'); disc(g, x + 5, 126, 5, '#ffb45a'); } },
    g => { // kệ cúp và huy chương
      R(g, 4, 6, 120, 190, '#3a1c22'); R(g, 8, 10, 112, 182, '#56303a'); for (const y of [66, 124, 184]) { R(g, 6, y, 116, 7, '#96503a'); R(g, 6, y, 116, 2, '#c27a52'); }
      const cup = (x, y, c, d) => { R(g, x - 10, y - 32, 20, 14, c); R(g, x - 14, y - 30, 4, 8, d); R(g, x + 10, y - 30, 4, 8, d); R(g, x - 6, y - 18, 12, 6, c); R(g, x - 2, y - 12, 4, 6, d); R(g, x - 8, y - 6, 16, 6, d); R(g, x - 6, y - 30, 4, 10, '#fff6d8'); }; cup(28, 66, '#e8bc4c', '#a87a24'); cup(64, 66, '#f2d27a', '#c79a3a'); cup(100, 66, '#c8d0dc', '#8a94a4'); cup(46, 124, '#e8bc4c', '#a87a24'); cup(84, 124, '#d8925a', '#8e5a34');
      for (const [x, c] of [[24, '#c22a26'], [50, '#2c62b8'], [76, '#c22a26'], [102, '#3f9a58']]) { R(g, x - 4, 140, 8, 20, c); disc(g, x, 166, 8, '#e8bc4c'); disc(g, x, 166, 4, '#fff0b0'); } }
  ], rooms = [];
  function room(g, k, x, y, lamp, side) { if (!rooms[k]) { rooms[k] = mk(128, 200); ROOMS[k](rooms[k].getContext('2d')); } g.drawImage(rooms[k], x, y + 82); g.fillStyle = 'rgba(30,14,34,.22)'; g.fillRect(x, y + 82, 128, 200); g.save(); g.translate(0, y); lantern(g, lamp, 26, performance.now() * .06, side, 0); g.restore(); }
  window.SAN = { draw, room };
})();

/* ---------- sàn rộng nhiều lớp ----------
 * SAN.wide(ctx, id, cam, camY, heat): vẽ sàn dài 800 + 2 × ROOM px. Mỗi lớp là một tấm vẽ sẵn trôi theo hệ số p (0: đứng yên, 1: chạy đúng theo chân), phần động vẽ thêm mỗi khung.
 * Thêm sàn: thêm một mục vào WIDE { layers: [[p, hàm vẽ tấm, hàm vẽ phần động]] } rồi khai báo trong MAPS của arena.js. Toạ độ trong tấm: x từ 0 tới bề dài tấm, y như trong sân (chân võ sinh ở 412).
 * SAN.hall(ctx, tranh, cam, camY): kéo dài võ đường, ghép thêm gian bên bằng chính tranh đang động. */
(() => {
  const W = 800, H = 450, TOP = 60, ROOM = 1000, S = Math.sin, C = Math.cos, TAU = 6.2832, OL = '#1b1730';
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
  function bush(g, x, y, w, h, seed, D = ['#1f4a24', '#2f7a34', '#58a848', '#9ad07a']) { // tán lá cùng kiểu với cây ở các sàn cũ
    const n = Math.ceil(w * h / 260) + 5; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { if (k > 1 && rnd(seed + i + k * 9) < .45) continue; const a = rnd(seed + i) * TAU, q = Math.sqrt(rnd(seed + i + 50)), r = [13, 10.5, 5.5, 2.6][k] * (.7 + rnd(seed + i + 9) * .5) * Math.min(1, w / 60 + .35); O(g, x + C(a) * q * w / 2 - k * 1.2, y + S(a) * q * h / 2 - k * 1.6, r, D[k]); }
  }
  /* mái ngói cong: x giữa, y đáy mái, w nửa bề ngang, h cao */
  function roof(g, x, y, w, h, c = '#c8452e', d = '#8e2a24') {
    g.beginPath(); g.moveTo(x - w - 16, y - 12); g.quadraticCurveTo(x - w * .7, y - 4, x - w * .42, y - h); g.lineTo(x + w * .42, y - h); g.quadraticCurveTo(x + w * .7, y - 4, x + w + 16, y - 12); g.quadraticCurveTo(x + w * .9, y + 3, x + w * .8, y + 4); g.lineTo(x - w * .8, y + 4); g.quadraticCurveTo(x - w * .9, y + 3, x - w - 16, y - 12); g.closePath();
    g.fillStyle = lin(g, 0, y - h, 0, y + 4, [[0, c], [1, d]]); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(40,10,20,.45)'; g.lineWidth = 2; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(x + i * w * .032, y - h); g.quadraticCurveTo(x + i * w * .045, y - h * .3, x + i * w * .078, y + 6); g.stroke(); } g.restore();
    g.strokeStyle = OL; g.lineWidth = 2.5; g.stroke(); B(g, x - w * .44, y - h - 5, w * .88, 7, '#e8bc4c'); O(g, x - w - 15, y - 13, 4, '#e8bc4c', 1.5); O(g, x + w + 15, y - 13, 4, '#e8bc4c', 1.5);
  }
  function pagoda(g, x, y, s, n = 3) { for (let i = 0; i < n; i++) { const w = (34 - i * 7) * s, yy = y - i * 30 * s; B(g, x - w, yy - 22 * s, w * 2, 22 * s, '#e9d3a4'); for (let k = -1; k <= 1; k++) B(g, x + k * w * .6 - 3 * s, yy - 17 * s, 6 * s, 17 * s, '#7c2f28', 1.2); roof(g, x, yy - 20 * s, w * 1.25, 14 * s); } B(g, x - 2 * s, y - n * 30 * s - 16 * s, 4 * s, 16 * s, '#e8bc4c', 1.2); }

  /* ===== Đỉnh Linh Sơn ===== */
  const may = {
    layers: [
      [.04, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 360, [[0, '#2a62d4'], [.45, '#62b0f2'], [.75, '#ffd9ae'], [1, '#ffb68c']]); g.fillRect(0, -TOP, w, H + TOP); const X = w / 2 + 130; O(g, X, 236, 190, rad(g, X, 236, 190, [[0, 'rgba(255,244,200,.95)'], [.4, 'rgba(255,226,160,.5)'], [1, 'rgba(255,210,150,0)']])); O(g, X, 236, 78, '#fff3cc'); O(g, X, 236, 70, '#fffbe8');
        g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 16; i++) { const x = rnd(i) * w, y = 20 + rnd(i + 7) * 170, l = 60 + rnd(i + 3) * 130; g.fillRect(x, y, l, 3); g.fillRect(x + l * .2, y + 5, l * .5, 2); } }],
      [.16, (g, w) => { for (const [n, c0, c1, h0, sd] of [[11, '#a9c6e8', '#f2d8c4', 170, 3], [9, '#7ba4d6', '#dfe3ee', 215, 31]]) for (let i = 0; i < n; i++) { const x = (i + rnd(sd + i) * .7) / n * w, hh = h0 * (.55 + rnd(sd + i + 8) * .6), b = 34 + rnd(sd + i + 5) * 34, y = 372 - hh, pts = [[x - b, 372]]; for (let k = 0; k <= 5; k++) pts.push([x - b * (.95 - k * .13) + (k % 2 ? 6 : -3), 372 - hh * (k + 1) / 6.2]); pts.push([x - b * .1, y - 6], [x + b * .18, y + 2]); for (let k = 4; k >= 0; k--) pts.push([x + b * (.92 - k * .12) + (k % 2 ? 5 : -5), 372 - hh * (k + 1) / 6.2]); pts.push([x + b, 372]);
          P(g, pts, lin(g, 0, y, 0, 372, [[0, c0], [1, c1]]), 0); g.save(); g.clip(); g.fillStyle = 'rgba(40,70,130,.16)'; g.fillRect(x + b * .1, y - 10, b, hh + 10); g.restore(); if (sd > 9 && i % 3 === 1) { pagoda(g, x, y + 2, .5, 3); } else bush(g, x, y + 2, b * .8, 14, sd + i, ['#4f7f8c', '#64a08c', '#86bf98', '#b4dcb0']); } },
        (g, t) => { for (let i = 0; i < 7; i++) { const x = (rnd(i) * 1100 + t * (.35 + rnd(i + 2) * .2)) % 1200 - 60, y = 90 + rnd(i + 5) * 90 + S(t / 50 + i) * 8, f = S(t / 7 + i * 2) * 7; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 13, y - f); g.quadraticCurveTo(x - 5, y - 3, x, y); g.quadraticCurveTo(x + 5, y - 3, x + 13, y - f); g.stroke(); g.fillStyle = '#e84a3a'; g.fillRect(x + 4, y - 1, 5, 2); } }],
      [.3, null, (g, t, w) => cloudSea(g, t * .18, 318, w, 1)],
      [.55, (g, w) => { for (const [x, y, s, k] of [[130, 214, 1, 0], [470, 150, .8, 1], [790, 222, .7, 0], [w - 790, 160, .85, 1], [w - 420, 190, .95, 1], [w - 130, 232, 1.1, 0]]) isle(g, x, y, s, k); },
        (g, t, w) => { for (const [x, y, s] of [[130, 214, 1], [w - 130, 232, 1.1]]) { const X = x + 44 * s; g.fillStyle = 'rgba(236,250,255,.85)'; g.fillRect(X, y + 4, 16 * s, 150); g.fillStyle = '#8fd0f4'; for (let i = 0; i < 9; i++) g.fillRect(X + 2 + (i * 5) % (13 * s), y + 6 + ((i * 19 + t * 3.2) % 140), 2, 16); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 6; i++) { const r = 7 + S(t / 8 + i) * 3; O(g, X + 8 * s + (i - 2.5) * 6, y + 154, r, 'rgba(255,255,255,.6)'); } } }],
      [.75, null, (g, t, w) => cloudSea(g, -t * .3, 352, w, 2)],
      [1, (g, w) => { const cx = w / 2;
        // sàn đá có viền chạm, trống đồng giữa sàn
        g.fillStyle = lin(g, 0, 366, 0, H, [[0, '#d9cdb8'], [.45, '#c4b49c'], [1, '#9a8876']]); g.fillRect(0, 366, w, H - 366); g.strokeStyle = 'rgba(70,52,60,.5)'; g.lineWidth = 2; for (const y of [380, 398, 422]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (let r = 0; r < 4; r++) { const y0 = [366, 380, 398, 422][r], y1 = [380, 398, 422, 450][r], sp = 74 + r * 12; for (let x = (r % 2) * sp / 2; x < w; x += sp) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (x - cx) * .012, y1); g.stroke(); if (rnd(x + r) > .6) { g.fillStyle = 'rgba(255,248,230,.18)'; g.fillRect(x + 2, y0 + 1, sp - 3, y1 - y0 - 2); } } } grain(g, 0, 368, w, 82, 900, 'rgba(80,60,60,.22)');
        g.save(); g.translate(cx, 412); g.scale(1, .2); for (const [r, c] of [[190, '#8a6a3a'], [182, '#d8a83c'], [160, '#8a6a3a'], [154, '#c99a44'], [112, '#8a6a3a'], [106, '#d8a83c'], [58, '#8a6a3a']]) O(g, 0, 0, r, c); g.fillStyle = '#f6dc8a'; for (let i = 0; i < 14; i++) { g.save(); g.rotate(i * TAU / 14); g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -54); g.lineTo(9, 0); g.fill(); g.restore(); } g.strokeStyle = '#7a5a30'; g.lineWidth = 7; for (let i = 0; i < 36; i++) { const a = i * TAU / 36; g.beginPath(); g.moveTo(C(a) * 118, S(a) * 118); g.lineTo(C(a + .09) * 148, S(a + .09) * 148); g.stroke(); } g.restore();
        // lan can đá, trụ, cờ
        B(g, -4, 334, w + 8, 8, '#efe4cf'); B(g, -4, 358, w + 8, 9, '#cbbca4'); for (let x = 10; x < w; x += 22) B(g, x, 342, 8, 16, '#ddd0ba', 1.4); for (let i = 0, x = 0; x <= w; x += 125, i++) { B(g, x - 10, 322, 20, 46, '#e8dcc6'); B(g, x - 13, 316, 26, 8, '#cbbca4'); O(g, x, 309, 8, i % 2 ? '#d8a83c' : '#e8dcc6', 2); }
        for (const x of [cx - 620, cx + 620]) { P(g, [[x - 54, 368], [x - 42, 340], [x + 42, 340], [x + 54, 368]], '#b8a88e'); P(g, [[x - 34, 300], [x + 34, 300], [x + 26, 334], [x - 26, 334]], '#d8a83c'); O(g, x, 300, 36, '#f6dc8a', 2, 7); for (const d of [-20, 0, 20]) B(g, x + d - 3, 332, 6, 10, '#8a6a3a', 1.2); for (const d of [-40, 34]) B(g, x + d, 292, 7, 18, '#d8a83c', 1.5); }
        // cổng tam quan ở giữa, nằm sau lan can
        g.globalCompositeOperation = 'destination-over'; const gt = mk(520, 320), q = gt.getContext('2d'); q.translate(260, 300); for (const x of [-150, -78, 60, 132]) { B(q, x, -150 - (Math.abs(x + 9) < 90 ? 40 : 0), 18, 200, '#b5322a'); } B(q, -166, -132, 332, 14, '#7c2420'); roof(q, -122, -140, 62, 30); roof(q, 122, -140, 62, 30); B(q, -96, -196, 192, 44, '#2a4a8a'); word(q, 'LINH SƠN', 0, -164, 28, '#ffe08a', '#14204a'); roof(q, 0, -196, 118, 46); g.drawImage(gt, cx - 260, 40); g.globalCompositeOperation = 'source-over';
        for (const x of [70, w - 70, cx - 330, cx + 330, cx - 960, cx + 960]) { const d = x < cx ? 1 : -1; bush(g, x + 12 * d, 288, 88, 54, x); B(g, x + 6 * d, 308, 8, 26, '#5a3a2c', 1.5); } },
        (g, t, w, heat) => { for (let x = 125, i = 0; x < w; x += 250, i++) { if (Math.abs(x - w / 2) < 130 || Math.abs(x - w / 2) > 480 && i % 3 === 1) continue; g.fillStyle = '#4a3428'; g.fillRect(x - 2, 180, 4, 130); const c = i % 2 ? ['#d8322c', '#a01f26'] : ['#e8a82c', '#b87414']; for (let k = 0; k < 13; k++) { const u = k / 12, a = S(t / 9 - k * .55 + i) * (3 + u * (6 + heat * 7)); g.fillStyle = S(t / 9 - k * .55 + i) > 0 ? c[0] : c[1]; g.fillRect(x + 2 + k * 5, 186 + a, 5.5, 44 - u * 12); } } for (const x of [w / 2 - 620, w / 2 + 620]) for (let i = 0; i < 9; i++) { const u = (t / 130 + i / 9) % 1; O(g, x + S(u * 7 + i) * 12 * u, 294 - u * 120, 4 + u * 12, `rgba(255,255,255,${.4 * (1 - u)})`); } petal(g, t, w); }]
    ]
  };
  function petal(g, t, w) { for (let i = 0; i < 34; i++) { const v = .6 + rnd(i) * .8, x = ((rnd(i + 9) * w + t * 1.1 * v) % (w + 40)) - 20, y = ((rnd(i + 5) * 480 + t * .6 * v) % 470) - 20 + S(t / 24 + i) * 10; g.fillStyle = i % 3 ? '#ffc4d4' : '#ff9ab8'; g.fillRect(x, y, 5, 2 + Math.abs(S(t / 11 + i)) * 3); } }
  let seaCv = null; function cloudSea(g, off, y, w, k) {
    if (!seaCv) { seaCv = mk(1000, 130); const q = seaCv.getContext('2d'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) for (const d of [-1000, 0, 1000]) puff(q, i * 111 + r * 44 + d, 46 + r * 24, 150 + rnd(i + r * 9) * 50, ['#ffe9dc', '#fff6f0', '#ffffff'][r], ['#e2b8c4', '#d8c8e4', '#cfd8f0'][r], i + r * 20); q.fillStyle = '#ffffff'; q.fillRect(0, 100, 1000, 30); }
    const p = ((off % 1000) + 1000) % 1000; g.globalAlpha = k === 1 ? .85 : 1; for (let x = -p; x < w; x += 1000) g.drawImage(seaCv, x, y - 40); g.fillStyle = '#ffffff'; g.fillRect(0, y + 88, w, 80); g.globalAlpha = 1; }
  function isle(g, x, y, s, k) { const w = 108 * s; P(g, [[x - w, y], [x - w * .86, y + 26 * s], [x - w * .6, y + 34 * s], [x - w * .44, y + 74 * s], [x - w * .2, y + 82 * s], [x - w * .02, y + 128 * s], [x + w * .2, y + 88 * s], [x + w * .46, y + 72 * s], [x + w * .62, y + 36 * s], [x + w * .9, y + 24 * s], [x + w, y]], lin(g, x - w, 0, x + w, 0, [[0, '#c9a27c'], [.5, '#a47a5c'], [1, '#6e4a48']]), 2.5);
    g.strokeStyle = 'rgba(60,30,40,.4)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const X = x + (rnd(i + x) - .5) * w * 1.3; g.beginPath(); g.moveTo(X, y + 10); g.lineTo(X + 5, y + 20 + rnd(i) * 34 * s); g.stroke(); } O(g, x, y, w, '#4f9a44', 2.5, 13 * s); O(g, x - 6, y - 3, w * .86, '#7cc45c', 0, 8 * s); if (k) pagoda(g, x + 6, y - 2, .95 * s, 4); else { roof(g, x - 14, y - 38 * s, 46 * s, 22 * s, '#3f8f96', '#23606c'); B(g, x - 42 * s, y - 36 * s, 56 * s, 34 * s, '#efe0bc'); B(g, x - 20 * s, y - 26 * s, 14 * s, 24 * s, '#7c4030', 1.5); } bush(g, x - w * .66, y - 16 * s, 58 * s, 40 * s, x); bush(g, x + w * .78, y - 14 * s, 36 * s, 34 * s, x + 7); }

  /* ===== Cầu Rồng Đà Nẵng ===== */
  const HEAD_X = 1435, dragonY = x => 322 - 172 * Math.abs(S((x - 460) * Math.PI / 480)) ** .8; // sống lưng rồng uốn từng nhịp trên cầu, đầu ở HEAD_X
  const rong = {
    layers: [
      [.03, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 300, [[0, '#0b0f33'], [.5, '#2a2468'], [.85, '#7a3a80'], [1, '#d0687c']]); g.fillRect(0, -TOP, w, H + TOP); for (let i = 0; i < 130; i++) { g.fillStyle = i % 4 ? 'rgba(210,216,255,.7)' : '#ffffff'; g.fillRect(rnd(i) * w, -TOP + rnd(i + 60) * 260, i % 9 ? 2 : 3, i % 9 ? 2 : 3); } O(g, 170, 84, 80, rad(g, 170, 84, 80, [[0, 'rgba(255,240,200,.5)'], [1, 'rgba(255,240,200,0)']])); O(g, 170, 84, 32, '#fff2c8'); O(g, 160, 78, 6, '#ecd9a0'); O(g, 180, 94, 8, '#ecd9a0'); }],
      [.05, null, fireworks],
      [.18, (g, w) => { const cols = [['#2a2d62', '#ffd98a'], ['#352a66', '#ff9ad0'], ['#1f3564', '#8fe8ff'], ['#40305e', '#ffe6b0']]; for (let r = 0; r < 2; r++) for (let x = -10, i = r * 40; x < w; i++) { const bw = 34 + rnd(i) * 40, hh = (r ? 50 : 90) + rnd(i + 3) * (r ? 80 : 130), [b, l] = cols[i % 4]; g.fillStyle = r ? b : '#1b1d48'; g.fillRect(x, 304 - hh, bw, hh); if (rnd(i + 8) > .6) g.fillRect(x + bw / 2 - 2, 304 - hh - 22, 4, 22); if (r || rnd(i + 5) > .3) for (let yy = 304 - hh + 8; yy < 296; yy += 9) for (let xx = x + 5; xx < x + bw - 6; xx += 8) if (rnd(xx * 3 + yy) > .52) { g.fillStyle = rnd(xx + yy) > .75 ? l : 'rgba(255,214,140,.65)'; g.fillRect(xx, yy, 4, 4); } if (r && rnd(i + 11) > .7) { g.fillStyle = l; g.fillRect(x + 2, 304 - hh, bw - 4, 3); } x += bw + (r ? 4 : -4); }
          // vòng quay Mặt Trời
          const X = w * .73, Y = 208; g.strokeStyle = '#ff9ad0'; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 68, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#8fe8ff'; g.beginPath(); g.arc(X, Y, 60, 0, TAU); g.stroke(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + C(a) * 68, Y + S(a) * 68); g.stroke(); O(g, X + C(a) * 68, Y + S(a) * 68, 5, i % 2 ? '#ffe04a' : '#ff6a8a'); } g.lineWidth = 5; g.strokeStyle = '#5a4a8a'; g.beginPath(); g.moveTo(X - 34, 304); g.lineTo(X, Y); g.lineTo(X + 34, 304); g.stroke();
          g.fillStyle = lin(g, 0, 300, 0, 380, [[0, '#4a3a7c'], [1, '#141a4a']]); g.fillRect(0, 302, w, 150); for (let i = 0; i < 90; i++) { const x = rnd(i) * w; g.fillStyle = ['rgba(255,214,120,.35)', 'rgba(255,130,190,.3)', 'rgba(130,230,255,.3)'][i % 3]; g.fillRect(x, 304, 3 + rnd(i + 2) * 5, 18 + rnd(i + 6) * 50); } },
        (g, t, w) => { g.fillStyle = 'rgba(255,240,210,.55)'; for (let i = 0; i < 46; i++) if (S(t / 14 + i * 1.9) > .1) g.fillRect(rnd(i) * w, 308 + rnd(i + 4) * 56, 8 + rnd(i + 1) * 16, 2); for (let k = 0; k < 2; k++) { const x = (t * (k ? .3 : -.22) + k * 500 + 4000) % (w + 160) - 80, y = 330 + k * 14; g.fillStyle = '#1a1838'; g.fillRect(x - 36, y, 72, 8); g.fillRect(x - 24, y - 12, 46, 12); for (let i = 0; i < 6; i++) { g.fillStyle = (i + (t >> 4)) % 2 ? '#ffd23a' : '#ff6a5a'; g.fillRect(x - 30 + i * 11, y - 1, 4, 4); } } }],
      [1, (g, w) => { // thân rồng vàng, dây treo, mặt cầu
        const xs = []; for (let x = -20; x <= HEAD_X - 25; x += 5) xs.push(x);
        g.strokeStyle = 'rgba(255,226,150,.55)'; g.lineWidth = 2; for (let x = 20; x < HEAD_X - 35; x += 24) { g.beginPath(); g.moveTo(x, dragonY(x)); g.lineTo(x, 346); g.stroke(); }
        const line = (dy, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.beginPath(); xs.forEach((x, i) => { const n = Math.atan2(dragonY(x + 2) - dragonY(x - 2), 4), X = x - S(n) * dy, Y = dragonY(x) + C(n) * dy; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); };
        for (let x = -10; x < HEAD_X - 35; x += 26) { const n = Math.atan2(dragonY(x + 2) - dragonY(x - 2), 4), a = [x + S(n) * 20, dragonY(x) - C(n) * 20]; P(g, [[a[0] - C(n) * 13, a[1] - S(n) * 13], [a[0] + S(n) * 20 - C(n) * 10, a[1] - C(n) * 20 - S(n) * 10], [a[0] + C(n) * 11, a[1] + S(n) * 11]], '#ff8a2a', 2); }
        line(0, 50, OL); line(0, 45, '#d8860e'); line(-3, 36, '#ffbe2e'); line(-9, 15, '#ffe27a'); line(16, 8, '#fff0b8');
        g.lineWidth = 2; g.strokeStyle = 'rgba(150,80,10,.75)'; for (let k = 0; k < xs.length; k += 3) for (const d of [-12, -1, 9]) { const x = xs[k] + (d === -1 ? 7 : 0), n = Math.atan2(dragonY(x + 2) - dragonY(x - 2), 4); g.beginPath(); g.arc(x - S(n) * d, dragonY(x) + C(n) * d, 6.5, n - 1.3, n + 1.3); g.stroke(); }
        head(g, HEAD_X, 178);
        // đuôi rồng phía bên phải cầu
        g.fillStyle = 'rgba(0,0,0,0)'; const tail = [[w - 20, 344], [w - 60, 250], [w - 118, 176], [w - 176, 142], [w - 226, 150], [w - 190, 164], [w - 150, 200], [w - 112, 262], [w - 92, 344]]; P(g, tail, lin(g, w - 220, 140, w - 40, 340, [[0, '#ffe27a'], [.5, '#ffbe2e'], [1, '#d8860e']]), 3); for (const [x, y, a] of [[w - 226, 148, 0], [w - 214, 140, -.5], [w - 206, 158, .5]]) { g.save(); g.translate(x, y); g.rotate(a); P(g, [[6, -8], [-52, -16], [-30, 0], [-50, 14], [6, 8]], '#ff8a2a', 2); g.restore(); }
        // lan can
        B(g, -4, 338, w + 8, 7, '#e9edf6'); B(g, -4, 362, w + 8, 8, '#a9b2c8'); for (let x = 6; x < w; x += 16) { g.fillStyle = '#c8d0e2'; g.fillRect(x, 345, 4, 17); }
        g.fillStyle = lin(g, 0, 370, 0, H, [[0, '#4a4f6c'], [.3, '#5b6182'], [1, '#383c58']]); g.fillRect(0, 370, w, H); grain(g, 0, 372, w, 78, 1500, 'rgba(20,20,46,.35)'); grain(g, 0, 372, w, 78, 700, 'rgba(190,200,240,.16)'); g.fillStyle = '#ffd23a'; g.fillRect(0, 377, w, 3); g.fillStyle = '#e6eaf6'; for (let x = 20; x < w; x += 120) P(g, [[x, 432], [x + 66, 432], [x + 64, 438], [x - 4, 438]], '#e6eaf6', 0); for (let x = 60, i = 0; x < w; x += 190, i++) O(g, x, 406, 88, rad(g, x, 406, 88, [[0, i % 2 ? 'rgba(255,196,90,.22)' : 'rgba(255,130,190,.18)'], [1, 'rgba(255,196,90,0)']]), 0, 26);
        for (let x = 100; x < w; x += 300) { if (Math.abs(x - HEAD_X) < 90) continue; B(g, x - 4, 196, 8, 146, '#39406a'); B(g, x - 26, 192, 52, 6, '#39406a'); for (const d of [-22, 22]) { O(g, x + d, 203, 9, '#fff2c0', 2); } }
        // tháp dây văng, quán ven cầu ở nửa sân phía đuôi rồng
        g.lineWidth = 2; for (const d of [-1, 1]) for (let i = 1; i < 11; i++) { g.strokeStyle = 'rgba(210,230,255,.75)'; g.beginPath(); g.moveTo(1990, 60 + i * 14); g.lineTo(1990 + d * i * 34, 340); g.stroke(); } P(g, [[1980, 340], [1985, 40], [1995, 40], [2000, 340]], '#e9edf6'); B(g, 1976, 120, 28, 10, '#a9b2c8');
        for (const [x, n, c] of [[1690, 'HẢI SẢN', '#e8352b'], [2290, 'KEM BƠ', '#3fb8a8']]) { B(g, x, 296, 150, 76, c, 2.5); B(g, x + 10, 306, 130, 30, '#fff0c0'); P(g, [[x - 14, 298], [x + 8, 262], [x + 142, 262], [x + 164, 298]], '#fff6e0', 2.5); for (let i = 0; i < 4; i++) P(g, [[x - 14 + i * 46, 297], [x + 8 + i * 36, 263], [x + 26 + i * 36, 263], [x + 9 + i * 46, 297]], c, 0); word(g, n, x + 75, 330, 25, c, '#fff0c0'); }
        for (const x of [HEAD_X + 150, 420, 2560]) { B(g, x - 66, 344, 132, 26, '#1f3a8c'); word(g, 'CẦU RỒNG', x, 364, 23, '#ffe04a'); } },
        (g, t, w, heat) => { for (let x = 100; x < w; x += 300) if (Math.abs(x - HEAD_X) >= 90) for (const d of [-22, 22]) O(g, x + d, 203, 34, rad(g, x + d, 203, 34, [[0, 'rgba(255,236,170,.4)'], [1, 'rgba(255,236,170,0)']]));
          for (let i = 0; i < 56; i++) { const x = 10 + i * 25; g.fillStyle = (i + (t / 7 | 0)) % 5 === 0 ? '#ffffff' : 'rgba(255,240,180,.35)'; g.fillRect(x, dragonY(x) - 6, 4, 4); }
          const b = .5 + .5 * S(t / 12); O(g, HEAD_X + 33, 142, 20, rad(g, HEAD_X + 33, 142, 20, [[0, `rgba(255,60,40,${.35 + b * .4})`], [1, 'rgba(255,60,40,0)']])); // mắt sáng
          const u = heat > .45 ? (t % 150) / 110 : (t % 560) / 130; if (u < 1) for (let i = 0; i < 46; i++) { const k = ((i / 46 + t / 34) % 1), r = (6 + k * 34) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 5), x = HEAD_X + 107 + k * 300, y = 184 + S(i * 2.4 + t / 6) * k * 34 - k * k * 46; if (r > 1) O(g, x, y, r, k < .25 ? 'rgba(255,250,210,.9)' : k < .5 ? 'rgba(255,206,70,.75)' : k < .78 ? 'rgba(255,120,30,.5)' : 'rgba(150,40,40,.28)'); } }]
    ]
  };
  function head(g, x, y) { // đầu rồng nhìn sang phải, tâm gáy ở (x, y)
    g.save(); g.translate(x, y); const G = lin(g, 0, -70, 0, 60, [[0, '#ffe88a'], [.45, '#ffbe2e'], [1, '#c8740c']]);
    P(g, [[-66, 96], [-52, 40], [-30, 6], [10, -10], [38, 30], [14, 62], [-6, 120], [-30, 166], [-86, 166]], G, 3); // cổ
    for (const [a, b, c] of [[-46, 44, .1], [-54, 14, -.1], [-50, -16, -.35], [-34, -42, -.6]]) { g.save(); g.translate(a, b); g.rotate(c); P(g, [[14, -14], [-46, -20], [-26, -4], [-52, 6], [-20, 8], [12, 16]], '#ff8a2a', 2.5); g.restore(); } // bờm
    P(g, [[-14, -30], [-34, -70], [-74, -96], [-44, -98], [-10, -80], [12, -42]], '#fff0b8', 2.5); P(g, [[14, -36], [6, -76], [-22, -112], [12, -100], [34, -76], [36, -40]], '#fff0b8', 2.5); // sừng
    P(g, [[-22, 36], [20, 44], [60, 52], [96, 38], [104, 26], [70, 26], [34, 16]], '#e8960e', 3); P(g, [[30, 18], [100, 18], [92, 32], [58, 42], [30, 34]], '#8e1a2a', 2); P(g, [[52, 34], [78, 26], [110, 30], [80, 38]], '#ff6a7a', 1.5); // hàm dưới, lưỡi
    P(g, [[-34, -14], [-14, -40], [18, -48], [42, -40], [56, -26], [86, -24], [106, -34], [120, -22], [118, 0], [104, 12], [60, 14], [30, 22], [-6, 36], [-34, 22]], G, 3); // hàm trên
    for (const [a, h] of [[50, 9], [66, 10], [82, 11], [100, 13]]) P(g, [[a - 5, 13], [a + 5, 12], [a, 13 + h]], '#ffffff', 1.5); for (const a of [58, 74, 90]) P(g, [[a - 4, 36], [a + 4, 33], [a, 23]], '#ffffff', 1.5);
    P(g, [[16, -42], [46, -50], [58, -34], [30, -28]], '#ff8a2a', 2); O(g, 34, -36 + 10, 9, '#ffffff', 2, 7); O(g, 37, -26, 4.5, '#e8281c'); O(g, 38, -27, 1.8, '#1b1730'); O(g, 108, -20, 4, '#7a3a08'); // mắt, mũi
    g.lineWidth = 5; g.strokeStyle = OL; for (const [lw, c] of [[6, OL], [3, '#ffe27a']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(112, -8); g.bezierCurveTo(140, -40, 168, 6, 186, -30); g.stroke(); g.beginPath(); g.moveTo(104, 8); g.bezierCurveTo(130, 30, 140, 60, 172, 44); g.stroke(); }
    g.strokeStyle = 'rgba(150,80,10,.7)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-22 + (i % 3) * 14, 6 + (i / 3 | 0) * 14, 7, -.6, 1.7); g.stroke(); } g.restore();
  }
  function fireworks(g, t, w, heat) { for (let k = 0; k < 4; k++) { const T = t + k * 63, n = Math.floor(T / 150), u = (T % 150) / 150, s = n * 7 + k * 31; if (heat < .4 && rnd(s + 1) < .45) continue; const x = 60 + rnd(s) * (w - 120), y = 10 + rnd(s + 2) * 110, c = [['#ff6a8a', '#ffd0dc'], ['#ffd23a', '#fff6c0'], ['#7ce8ff', '#e8fcff'], ['#b98aff', '#ecdcff']][(s % 4 + 4) % 4];
    if (u < .22) { g.fillStyle = '#ffe8b0'; g.fillRect(x, 300 - (300 - y) * (u / .22), 3, 12); continue; } const q = (u - .22) / .78, r = 74 * (1 - (1 - q) ** 3); g.globalAlpha = Math.max(0, 1 - q * q); for (let i = 0; i < 26; i++) { const a = i * TAU / 26; for (const m of [1, .62]) { g.fillStyle = m === 1 ? c[0] : c[1]; g.fillRect(x + C(a) * r * m - 1.5, y + S(a) * r * m + q * q * 26 - 1.5, 4 - q * 2, 4 - q * 2); } } g.globalAlpha = 1; } }

  /* ===== Vịnh Hạ Long ===== */
  function karst(g, x, base, w, h, seed, c0, c1, green) { const pts = [[x - w, base]]; const n = 7; for (let i = 0; i <= n; i++) { const u = i / n, r = S(u * Math.PI) ** .55; pts.push([x - w + 2 * w * u + (rnd(seed + i) - .5) * w * .16, base - h * r * (.82 + rnd(seed + i * 3) * .26)]); } pts.push([x + w, base]);
    g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(...pts[i], ...m); } g.lineTo(x + w, base); g.closePath(); g.fillStyle = lin(g, 0, base - h, 0, base, [[0, c0], [1, c1]]); g.fill(); if (green) { g.strokeStyle = OL; g.lineWidth = 2.5; g.stroke(); }
    g.save(); g.clip(); g.fillStyle = 'rgba(20,50,70,.18)'; g.fillRect(x + w * .15, base - h * 1.2, w, h * 1.3); if (green) { g.strokeStyle = 'rgba(70,70,80,.4)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const X = x + (rnd(seed + i * 5) - .5) * w * 1.7, Y = base - rnd(seed + i * 2) * h * .8; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 4, Y + 14 + rnd(i) * 26); g.stroke(); } for (let i = 0; i < 7; i++) { const u = (i + .5) / 7; bush(g, x - w + 2 * w * u, base - h * S(u * Math.PI) ** .55 * .92 + 4, w * .42, h * .24, seed + i * 11); } bush(g, x - w * .3, base - h * .4, w * .5, h * .16, seed + 90); g.fillStyle = 'rgba(40,60,70,.35)'; g.fillRect(x - w, base - 7, w * 2, 8); } g.restore(); }
  const junkCv = {}; function junk(s) { if (junkCv[s]) return junkCv[s]; const c = mk(190 * s, 190 * s), g = c.getContext('2d'); g.scale(s, s); g.translate(95, 150); g.fillStyle = '#5a3a2c'; g.fillRect(-32, -120, 5, 122); g.fillRect(18, -140, 5, 142);
    for (const [x, h, w] of [[-30, 104, 44], [20, 126, 60]]) { P(g, [[x - w * .42, -h * .16], [x - w * .5, -h * .6], [x - w * .16, -h], [x + w * .42, -h * .84], [x + w * .58, -h * .4], [x + w * .46, -h * .1]], lin(g, x - w * .5, 0, x + w * .5, 0, [[0, '#e07a36'], [.55, '#c2542a'], [1, '#8e3422']]), 2.5); g.strokeStyle = '#6e2a1c'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x - w * .47, -h * (.16 + i * .12)); g.lineTo(x + w * .54, -h * (.1 + i * .13)); g.stroke(); } }
    P(g, [[-74, -14], [-62, 16], [58, 16], [80, -20], [50, -6], [-50, -4]], lin(g, 0, -14, 0, 16, [[0, '#9a5a34'], [1, '#5a3022']]), 2.5); B(g, -22, -22, 52, 18, '#d8a86a'); for (let i = 0; i < 4; i++) B(g, -17 + i * 12, -17, 7, 8, '#4a2c24', 1); P(g, [[78, -20], [78, -42], [96, -36], [78, -30]], '#e8352b', 1.5); return junkCv[s] = c; }
  const halong = {
    layers: [
      [.03, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 300, [[0, '#1f7fd4'], [.55, '#7ccdf0'], [1, '#fdf0cc']]); g.fillRect(0, -TOP, w, H + TOP); O(g, w * .7, 96, 120, rad(g, w * .7, 96, 120, [[0, 'rgba(255,252,220,.9)'], [.3, 'rgba(255,248,200,.45)'], [1, 'rgba(255,248,200,0)']])); O(g, w * .7, 96, 30, '#fffdea'); puff(g, 150, 80, 150, '#ffffff', '#cfe6f6', 3); puff(g, 420, 130, 110, '#ffffff', '#cfe6f6', 9); puff(g, w - 60, 150, 130, '#ffffff', '#cfe6f6', 15); }],
      [.12, (g, w) => { for (let i = 0; i < 12; i++) karst(g, (i + .4 * rnd(i)) / 11 * w, 300, 52 + rnd(i + 3) * 42, 60 + rnd(i + 6) * 80, i * 13, '#9cc4d8', '#cfe4e4'); for (let i = 0; i < 8; i++) karst(g, (i + .6 * rnd(i + 40)) / 7.4 * w, 304, 46 + rnd(i + 43) * 44, 70 + rnd(i + 46) * 96, i * 17 + 200, '#6ba4b4', '#b4d8d4'); }],
      [.2, (g, w) => { g.fillStyle = lin(g, 0, 300, 0, 400, [[0, '#9fe4dc'], [.25, '#43bcc4'], [1, '#117a94']]); g.fillRect(0, 300, w, 160); },
        (g, t, w) => { for (let i = 0; i < 70; i++) { const y = 304 + rnd(i + 4) ** 1.6 * 80, k = S(t / 22 + i * 1.7); if (k > -.1) { g.fillStyle = i % 3 ? 'rgba(255,255,255,.5)' : 'rgba(14,110,140,.4)'; g.fillRect(rnd(i) * w + S(t / 60 + i) * 8, y, (10 + rnd(i + 1) * 26) * (.4 + (y - 300) / 90), 2); } } g.drawImage(junk(.5), (w * .2 + t * .12) % (w + 120) - 90, 244 + S(t / 40) * 2); }],
      [.46, (g, w) => { karst(g, 60, 330, 120, 236, 7, '#8a9a94', '#c8c4b0', 1); karst(g, 250, 332, 62, 118, 29, '#94a49a', '#c8c4b0', 1); karst(g, w * .4, 326, 88, 176, 61, '#8a9a94', '#c8c4b0', 1); karst(g, w * .62, 328, 104, 206, 47, '#94a49a', '#c8c4b0', 1); karst(g, w - 260, 330, 70, 132, 83, '#94a49a', '#c8c4b0', 1); karst(g, w - 70, 332, 134, 250, 97, '#8a9a94', '#c8c4b0', 1); g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, r] of [[60, 124], [250, 66], [w * .4, 92], [w * .62, 108], [w - 260, 74], [w - 70, 138]]) O(g, x, 332, r, 'rgba(235,255,250,.5)', 0, 4); },
        (g, t, w) => { for (const [x, s, k] of [[w * .27, 1, 0], [w * .51, .85, 1], [w * .76, .9, 2]]) { g.save(); g.translate(x + S(t / 90 + k) * 14, 344 + S(t / 34 + k) * 3); g.rotate(S(t / 46 + k) * .025); g.drawImage(junk(1), -95 * s, -166 * s, 190 * s, 190 * s); g.restore(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 66 * s, 358, 130 * s, 2); } for (let i = 0; i < 6; i++) { const x = (rnd(i) * 1300 + t * (.7 + rnd(i) * .4)) % (w + 100) - 50, y = 60 + rnd(i + 5) * 110 + S(t / 40 + i) * 10, f = S(t / 8 + i * 2) * 6; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 11, y - f); g.lineTo(x, y); g.lineTo(x + 11, y - f); g.stroke(); } }],
      [1, (g, w) => { // bè gỗ, nhà bè, thúng, phao
        g.fillStyle = lin(g, 0, 368, 0, H, [[0, '#b88450'], [.4, '#a06c3e'], [1, '#6e452c']]); g.fillRect(0, 368, w, H); for (let r = 0; r < 5; r++) { const y0 = [368, 379, 393, 411, 432][r], y1 = [379, 393, 411, 432, 452][r]; for (let i = -1; i < w / 130 + 1; i++) { const x = i * 130 + (r * 47) % 130 + rnd(i + r * 9) * 20; g.fillStyle = ['rgba(255,220,160,.16)', 'rgba(60,24,14,.16)', 'rgba(0,0,0,0)'][Math.abs(i + r) % 3]; g.fillRect(x, y0, 130, y1 - y0); g.fillStyle = '#4a2a1e'; g.fillRect(x, y0, 2, y1 - y0); g.fillRect(x + 6, y0 + 4, 3, 2); } g.fillStyle = '#4a2a1e'; g.fillRect(0, y0, w, 2); } grain(g, 0, 370, w, 80, 700, 'rgba(60,24,14,.3)', 14);
        for (let x = 30; x < w; x += 150) { B(g, x - 6, 320, 12, 56, '#7c4e30'); B(g, x - 8, 316, 16, 7, '#d8c49a'); g.strokeStyle = OL; g.lineWidth = 5; for (const y of [330, 350]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 75, y + 20, x + 150, y); g.stroke(); } g.strokeStyle = '#e8d4a0'; g.lineWidth = 2.5; for (const y of [330, 350]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 75, y + 20, x + 150, y); g.stroke(); } }
        const house = (x, s, name) => { g.save(); g.translate(x, 370); for (const d of [-86, 78]) B(g, d, -10, 10, 14, '#5a3a2c'); B(g, -92, -98, 184, 92, '#5fa8b4'); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(20,50,70,.25)'; g.fillRect(-92 + i * 21, -98, 2, 92); } B(g, -74, -78, 44, 34, '#2c4a62'); B(g, -72, -76, 19, 30, '#ffd98a', 1.5); B(g, 24, -80, 40, 74, '#8e4a30'); P(g, [[-116, -94], [-84, -140], [84, -140], [116, -94]], '#c2703a', 2.5); g.strokeStyle = 'rgba(60,20,10,.45)'; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(i * 10, -140); g.lineTo(i * 14, -94); g.stroke(); } B(g, -66, -112, 132, 30, '#2a62a8'); word(g, name, 0, -88, 24, '#fff6e0'); g.restore(); };
        house(375, 1, 'NHÀ BÈ'); house(w - 425, 1, 'HẢI SẢN'); house(1875, 1, 'CÂU MỰC');
        for (const [x, c] of [[530, '#e8352b'], [565, '#f2f2f2'], [w - 580, '#ff9a2a'], [120, '#e8352b'], [w - 120, '#f2f2f2'], [1010, '#ff9a2a'], [1560, '#e8352b'], [1600, '#f2f2f2'], [2160, '#ff9a2a']]) { O(g, x, 364, 17, c, 2.5); O(g, x, 364, 7, '#4a3a3a', 2); } for (const x of [180, 860, 1190, 1720, w - 560, w - 190]) { P(g, [[x - 34, 352], [x + 34, 352], [x + 22, 374], [x - 22, 374]], '#b8803e', 2.5); g.strokeStyle = '#6e4422'; g.lineWidth = 1.5; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(x + i * 6, 353); g.lineTo(x + i * 4, 373); g.stroke(); } O(g, x, 352, 34, '#8e5a2c', 2.5, 6); }
        for (const x of [690, 1330, 1370, 1690, 2060]) { B(g, x, 330, 34, 44, '#8a5a34'); B(g, x, 338, 34, 4, '#c8ccd4', 0); B(g, x, 362, 34, 4, '#c8ccd4', 0); } },
        (g, t, w) => { g.strokeStyle = '#3a2a2c'; g.lineWidth = 2; for (let k = 0; k * 250 < w; k++) { const x = k * 250; g.beginPath(); g.moveTo(x, 206); g.quadraticCurveTo(x + 125, 256, x + 250, 206); g.stroke(); g.fillStyle = '#7c4e30'; g.fillRect(x - 4, 200, 8, 130); for (let i = 1; i < 6; i++) { const u = i / 6, X = x + 250 * u, Y = 206 + 100 * u * (1 - u), a = S(t / 30 + i + k) * 3, c = ['#e8352b', '#ffc83a', '#3fb8a8'][(i + k) % 3]; O(g, X + a, Y + 14, 10, c, 2, 12); g.fillStyle = 'rgba(255,240,190,.55)'; g.fillRect(X + a - 3, Y + 8, 5, 12); } } }]
    ]
  };

  /* ===== Trạm CTTT-01 ===== */
  const vutru = {
    layers: [
      [.02, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, H, [[0, '#05040f'], [.6, '#120e34'], [1, '#1c1a4e']]); g.fillRect(0, -TOP, w, H + TOP); for (const [x, y, r, c] of [[180, 90, 240, '190,60,200'], [360, 160, 200, '70,90,230'], [660, 60, 230, '30,170,200'], [560, 200, 170, '230,90,120']]) { g.fillStyle = rad(g, x, y, r, [[0, `rgba(${c},.34)`], [.5, `rgba(${c},.13)`], [1, `rgba(${c},0)`]]); g.fillRect(0, -TOP, w, H + TOP); } for (let i = 0; i < 300; i++) { g.fillStyle = ['#ffffff', '#cfe0ff', '#ffe6c8'][i % 3]; g.globalAlpha = .35 + rnd(i + 2) * .65; const s = i % 17 ? 1.6 : 3; g.fillRect(rnd(i) * w, -TOP + rnd(i + 99) * 420, s, s); } g.globalAlpha = 1; },
        (g, t, w) => { for (let i = 0; i < 9; i++) { const k = S(t / 20 + i * 2); if (k > .3) { const x = rnd(i + 200) * w, y = rnd(i + 240) * 200; g.fillStyle = '#ffffff'; g.fillRect(x - 5, y, 12, 2); g.fillRect(x, y - 5, 2, 12); } } const u = (t % 260) / 46; if (u < 1) { const s = Math.floor(t / 260), x = rnd(s) * w * .8 + u * 220, y = 10 + rnd(s + 3) * 90 + u * 90; g.strokeStyle = lin(g, x, y, x - 80, y - 33, [[0, '#ffffff'], [1, 'rgba(150,200,255,0)']]); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 80, y - 33); g.stroke(); } }],
      [.1, (g, w) => { const X = w / 2 - 60, Y = 640, r = 430; O(g, X, Y, r + 46, rad(g, X, Y, r + 46, [[.88, 'rgba(90,190,255,.75)'], [.94, 'rgba(90,170,255,.28)'], [1, 'rgba(90,170,255,0)']])); O(g, X, Y, r, lin(g, X - r, 0, X + r, 0, [[0, '#4ab4f4'], [.5, '#1f72cc'], [1, '#0c2c74']])); g.save(); g.beginPath(); g.arc(X, Y, r, 0, TAU); g.clip();
          for (const [x, y, k, s] of [[-190, -330, 1, 3], [-60, -390, .7, 8], [90, -350, 1.2, 15], [230, -290, .9, 21], [-300, -250, .8, 33]]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, q = (46 + rnd(s + (i % 12)) * 34) * k; g.lineTo(X + x + C(a) * q * 1.6, Y + y + S(a) * q * .62); } g.fillStyle = '#4aa85c'; g.fill(); g.fillStyle = 'rgba(214,190,110,.5)'; g.fillRect(X + x - 20 * k, Y + y - 10, 46 * k, 14 * k); } g.fillStyle = 'rgba(255,255,255,.72)'; for (let i = 0; i < 20; i++) { const a = -2.5 + rnd(i) * 1.9, q = r * (.72 + rnd(i + 4) * .25); O(g, X + C(a) * q, Y + S(a) * q, 26 + rnd(i + 8) * 50, 'rgba(255,255,255,.6)', 0, 5 + rnd(i + 3) * 5); } g.fillStyle = lin(g, X - 80, 0, X + r, 0, [[0, 'rgba(4,4,30,0)'], [1, 'rgba(4,4,30,.75)']]); g.fillRect(X - r, Y - r, r * 2, r); g.restore();
          O(g, w - 150, 78, 36, '#c9c4d6'); O(g, w - 158, 70, 30, '#e8e4f0'); O(g, w - 166, 66, 7, '#bdb6cc'); O(g, w - 142, 84, 10, '#bdb6cc'); O(g, w - 150, 56, 4, '#bdb6cc'); }],
      [.42, (g, w) => { // các khoang trạm, tấm pin
        const pod = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); for (const d of [-1, 1]) { B(g, d > 0 ? 66 : -96, -5, 30, 10, '#8a92ac'); for (const k of [0, 1]) { const X = d > 0 ? 96 + k * 58 : -154 - k * 58; B(g, X, -44, 54, 88, '#1c3f9c', 2.5); g.strokeStyle = '#6fa4ff'; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X, -44 + i * 14.6); g.lineTo(X + 54, -44 + i * 14.6); g.stroke(); } for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(X + i * 18, -44); g.lineTo(X + i * 18, 44); g.stroke(); } P(g, [[X + 4, -40], [X + 24, -40], [X + 8, 40], [X + 4, 40]], 'rgba(200,224,255,.22)', 0); } } g.fillStyle = lin(g, 0, -34, 0, 34, [[0, '#f4f6fc'], [.5, '#b9c0d4'], [1, '#626a88']]); g.beginPath(); g.moveTo(-54, -34); g.lineTo(54, -34); g.quadraticCurveTo(74, 0, 54, 34); g.lineTo(-54, 34); g.quadraticCurveTo(-74, 0, -54, -34); g.closePath(); g.fill(); g.strokeStyle = OL; g.lineWidth = 2.5; g.stroke(); B(g, -42, -34, 7, 68, '#e8742a', 1); B(g, 35, -34, 7, 68, '#e8742a', 1); for (const k of [-18, 0, 18]) O(g, k, -6, 7, '#7ce8ff', 2); word(g, 'CTTT-01', 0, 22, 12, '#2a3050', null); g.restore(); };
        pod(250, 130, .95); pod(w * .58, 96, .75); pod(w - 230, 170, 1.1); },
        (g, t, w) => { for (const [x, y] of [[250, 92], [w - 230, 128]]) if (S(t / 14 + x) > .2) O(g, x, y, 13, rad(g, x, y, 13, [[0, '#ff6a5a'], [.3, 'rgba(255,90,80,.7)'], [1, 'rgba(255,60,60,0)']])); const u = (t * .9) % (w + 700) - 200, y = 218 - u * .06; P(g, [[u + 60, y], [u + 30, y - 11], [u - 26, y - 11], [u - 44, y - 25], [u - 36, y + 7], [u + 40, y + 8]], '#e8ecf8', 2); g.fillStyle = '#7ce8ff'; g.fillRect(u + 26, y - 6, 13, 5); for (let i = 0; i < 5; i++) O(g, u - 46 - i * 9, y + S(t / 3 + i), 6 - i, ['#ffffff', '#9fe8ff', '#5ab4ff', '#3a7ae8', 'rgba(60,90,220,.5)'][i]); }],
      [1, (g, w) => { const cx = w / 2; // vòm chắn, bảng điều khiển, sàn thép
        g.strokeStyle = OL; g.lineWidth = 17; for (let x = 0; x <= w; x += 400) { g.beginPath(); g.moveTo(x, 346); g.lineTo(x, 60); g.stroke(); } for (const [lw, c] of [[13, '#5a6488'], [4, '#aab6da']]) { g.lineWidth = lw; g.strokeStyle = c; for (let x = 0; x <= w; x += 400) { g.beginPath(); g.moveTo(x - (lw < 9 ? 3 : 0), 346); g.lineTo(x - (lw < 9 ? 3 : 0), 60); g.stroke(); } } for (let x = 0; x <= w; x += 400) { P(g, [[x - 8, 64], [x - 40, 10], [x - 20, 8], [x, 40], [x + 20, 8], [x + 40, 10], [x + 8, 64]], '#5a6488', 2.5); B(g, x - 14, 200, 28, 40, '#39406a'); B(g, x - 8, 206, 16, 5, '#38e8ff', 0); B(g, x - 8, 216, 16, 5, '#ffb43a', 0); }
        g.fillStyle = 'rgba(120,200,255,.07)'; g.fillRect(0, -TOP, w, 400); B(g, -4, 328, w + 8, 12, '#707aa2'); B(g, -4, 340, w + 8, 28, '#39406a'); for (let x = 20; x < w; x += 100) { B(g, x, 346, 60, 14, '#232848', 1.5); }
        const desk = (x, d) => { P(g, [[x - 74, 368], [x - 62, 312], [x + 62, 312], [x + 74, 368]], '#525c86', 2.5); P(g, [[x - 58, 312], [x - 48, 262], [x + 48, 262], [x + 58, 312]], '#141a3c', 2.5); g.strokeStyle = '#38e8ff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(x - 42 + i * 5.2, 288 + S(i * d) * 13); g.stroke(); for (let i = 0; i < 14; i++) B(g, x - 54 + i * 8, 322 + (i % 2) * 9, 5, 5, ['#ff5a5a', '#ffd23a', '#4af0a0', '#38e8ff'][i * 7 % 4], 0); }; for (const [x, d] of [[200, .8], [600, 1.4], [1000, .9], [w - 1000, 1.2], [w - 600, 1.1], [w - 200, .6]]) desk(x, d);
        g.fillStyle = lin(g, 0, 368, 0, H, [[0, '#4a5480'], [.35, '#6a76a6'], [1, '#343c62']]); g.fillRect(0, 368, w, H); g.strokeStyle = '#262c4c'; g.lineWidth = 2; for (const y of [382, 402, 428]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let r = 0; r < 4; r++) { const y0 = [368, 382, 402, 428][r], y1 = [382, 402, 428, 452][r]; for (let x = (r % 2) * 50; x < w; x += 100) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.fillStyle = 'rgba(210,226,255,.16)'; g.fillRect(x + 3, y0 + 2, 94, 2); g.fillStyle = '#262c4c'; for (const [a, b] of [[7, 6], [91, 6]]) g.fillRect(x + a, y0 + b, 3, 3); } } B(g, -4, 368, w + 8, 5, '#38e8ff', 0); grain(g, 0, 374, w, 76, 700, 'rgba(20,24,50,.3)', 8);
        for (let x = 0; x < w; x += 28) P(g, [[x, 440], [x + 14, 440], [x + 6, 450], [x - 8, 450]], '#ffc83a', 0);
        g.save(); g.translate(cx, 410); g.scale(1, .22); for (const [r, c] of [[170, '#262c4c'], [162, '#38e8ff'], [152, '#2c3458'], [96, '#38e8ff'], [90, '#39406a']]) O(g, 0, 0, r, c); g.restore(); g.save(); g.translate(cx, 419); g.scale(1, .42); word(g, 'CTTT', 0, 0, 50, '#e8f4ff', '#1b2348'); g.restore(); },
        (g, t, w, heat) => { const cx = w / 2, y0 = 206 + S(t / 40) * 5; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g, 0, 130, 0, 366, [[0, 'rgba(56,232,255,0)'], [1, `rgba(56,232,255,${.2 + heat * .2})`]]); g.beginPath(); g.moveTo(cx - 110, 130); g.lineTo(cx + 110, 130); g.lineTo(cx + 60, 366); g.lineTo(cx - 60, 366); g.fill(); g.strokeStyle = 'rgba(120,240,255,.8)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx, y0, 74, 74 * Math.abs(S(t / 70 + k * Math.PI / 4)), Math.PI / 2, 0, TAU); g.stroke(); } g.beginPath(); g.arc(cx, y0, 74, 0, TAU); g.stroke(); for (const d of [-37, 0, 37]) { g.beginPath(); g.ellipse(cx, y0 + d, Math.sqrt(74 * 74 - d * d), 9, 0, 0, TAU); g.stroke(); } g.restore();
          for (let i = 0; i * 50 < w; i++) { const on = (i - Math.floor(t / 4)) % 9 === 0; g.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,.12)'; g.fillRect(i * 50, 368, 26, 5); } for (let i = 0; i < 56; i++) if (S(t / 11 + i * 2.7) > .5) { g.fillStyle = ['#ff5a5a', '#4af0a0', '#ffd23a'][i % 3]; g.fillRect(26 + i * 50, 351, 5, 4); } }]
    ]
  };

  /* ---------- đồ dùng chung của các sàn trong phố ---------- */
  function slab(g, w, y, st, line, n = 4, sp = 92) { // sàn gạch: hàng gạch dày dần về phía người xem
    g.fillStyle = lin(g, 0, y, 0, H, st); g.fillRect(0, y, w, H - y + 2);
    for (let r = 0; r < n; r++) { const a = y + (H - y) * (r / n) ** 1.4, b = y + (H - y) * ((r + 1) / n) ** 1.4, s = sp * (1 + r * .18); for (let x = -(r % 2) * s / 2, i = 0; x < w; x += s, i++) { if (rnd(i * 3 + r * 17) > .6) { g.fillStyle = rnd(i + r) > .5 ? 'rgba(255,255,255,.1)' : 'rgba(20,10,30,.1)'; g.fillRect(x, a, s, b - a); } g.fillStyle = line; g.fillRect(x, a, 2, b - a); } g.fillStyle = line; g.fillRect(0, a, w, 2); }
  }
  function city(g, w, base, lo, hi, bw, cols, lit, seed, rim) { // dãy nhà cao tầng: thân, mái, cửa sổ sáng, cạnh hắt nắng
    for (let x = -20, i = seed; x < w; i++) { const b = bw * (.7 + rnd(i) * .8), h = lo + rnd(i + 3) ** 1.5 * (hi - lo), y = base - h, k = cols[i % cols.length]; g.fillStyle = k; g.fillRect(x, y, b, h);
      const top = i % 4; if (top === 0) { g.fillRect(x + b * .2, y - 14, b * .6, 14); g.fillRect(x + b * .48, y - 40, 4, 28); } if (top === 1) g.fillRect(x + b * .12, y - 8, b * .3, 8); if (top === 2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + b, y - 22); g.lineTo(x + b, y); g.fill(); }
      if (rim) { g.fillStyle = rim; g.fillRect(x + b - 4, y, 4, h); g.fillRect(x, y, b, 2); }
      if (lit) for (let Y = y + 10; Y < base - 8; Y += 14) for (let X = x + 8; X < x + b - 12; X += 12) { const q = rnd(X * 1.7 + Y * 3.1 + i); if (q > .45) { g.fillStyle = q > .72 ? lit : 'rgba(255,255,255,.13)'; g.fillRect(X, Y, 6, 8); } }
      x += b + (rnd(i + 9) > .7 ? 10 : -2); }
  }
  function moto(g, x, y, c) { // xe máy dựng bên đường
    for (const d of [-22, 22]) { O(g, x + d, y - 10, 11, '#22202c', 2); O(g, x + d, y - 10, 5, '#aab0c0'); }
    P(g, [[x - 34, y - 20], [x - 28, y - 31], [x + 2, y - 31], [x + 6, y - 20], [x + 14, y - 20], [x + 18, y - 42], [x + 26, y - 42], [x + 28, y - 20], [x + 14, y - 10], [x - 12, y - 10]], c); B(g, x - 28, y - 36, 30, 6, '#2c2a38', 1.5); g.fillStyle = '#fff0b0'; g.fillRect(x + 24, y - 38, 6, 6); g.fillStyle = '#22202c'; g.fillRect(x + 12, y - 48, 12, 4); }
  function pot(g, x, y, s, seed, D) { P(g, [[x - 15 * s, y - 22 * s], [x + 15 * s, y - 22 * s], [x + 11 * s, y], [x - 11 * s, y]], '#c2653a'); bush(g, x, y - 38 * s, 44 * s, 34 * s, seed, D); }
  function tree(g, x, y, h, s, seed, D) { P(g, [[x - 9 * s, y], [x - 5 * s, y - h], [x + 6 * s, y - h], [x + 11 * s, y]], '#6e4632'); for (const d of [-1, 1]) P(g, [[x, y - h * .7], [x + d * 34 * s, y - h - 14 * s], [x + d * 26 * s, y - h - 16 * s], [x - d * 2, y - h * .82]], '#6e4632', 1.5); for (const [a, b, c, e] of [[-44, 4, 96, 62], [46, 0, 92, 62], [0, -34, 118, 74]]) bush(g, x + a * s, y - h - (24 - b) * s, c * s, e * s, seed + a, D); }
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

  /* ===== Thành phố hoàng hôn: võ đài trên mái nhà ===== */
  const pho = {
    layers: [
      [.02, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 330, [[0, '#2a1b5e'], [.32, '#6e2f86'], [.58, '#e0527a'], [.8, '#ff9a5a'], [1, '#ffe29a']]); g.fillRect(0, -TOP, w, H + TOP); const X = w / 2 + 20, Y = 226; O(g, X, Y, 210, rad(g, X, Y, 210, [[0, 'rgba(255,240,170,.85)'], [.45, 'rgba(255,190,110,.35)'], [1, 'rgba(255,150,110,0)']])); O(g, X, Y, 96, '#ffd45a'); O(g, X, Y, 90, '#fff0a8'); g.fillStyle = '#ff9a5a'; for (let i = 0; i < 6; i++) g.fillRect(X - 100, Y + 10 + i * 15, 200, 2 + i * 1.6);
        for (let i = 0; i < 22; i++) { const x = rnd(i) * w, y = -30 + rnd(i + 7) * 230, l = 70 + rnd(i + 3) * 170; g.fillStyle = y < 60 ? '#a8488e' : '#ffb27a'; g.fillRect(x, y, l, 6); g.fillRect(x + l * .2, y - 6, l * .5, 6); g.fillStyle = y < 60 ? '#7c3684' : '#f27a6a'; g.fillRect(x + l * .1, y + 6, l * .7, 4); } for (let i = 0; i < 40; i++) { g.fillStyle = '#ffd8f0'; g.fillRect(rnd(i + 80) * w, -TOP + rnd(i + 90) * 90, 2, 2); } }],
      [.1, (g, w) => city(g, w, 372, 70, 190, 40, ['#c85a7c', '#b84e7a', '#d4667c'], null, 5)],
      [.22, (g, w) => { city(g, w, 376, 60, 190, 54, ['#7c3672', '#6c2f6e', '#8a3c74'], '#ffd27a', 41, '#e0607a');
        const X = w * .24; g.fillStyle = '#5c2a68'; for (const [a, h] of [[34, 150], [26, 200], [18, 246], [9, 284]]) g.fillRect(X - a, 376 - h, a * 2, h); g.fillRect(X - 2, 52, 4, 44); g.fillStyle = '#ffd27a'; for (let i = 0; i < 40; i++) g.fillRect(X - 16 + (i % 4) * 9, 150 + (i >> 2) * 20, 4, 10); // tháp nhiều bậc
        const Z = w * .77; P(g, [[Z - 32, 376], [Z - 38, 230], [Z - 24, 130], [Z + 6, 78], [Z + 26, 150], [Z + 32, 376]], '#5c2a68', 0); O(g, Z + 30, 178, 30, '#8a3c74', 0, 8); g.fillStyle = '#ff9a8a'; for (let i = 0; i < 11; i++) g.fillRect(Z - 26, 150 + i * 20, 48, 3); }, // tháp có sân bay trực thăng
        (g, t, w) => { for (const [x, y] of [[w * .24, 50], [w * .77 + 6, 76]]) if (S(t / 16 + x) > 0) { O(g, x, y, 9, 'rgba(255,90,90,.4)'); O(g, x, y, 4, '#ff5a5a'); } for (let i = 0; i < 9; i++) { const x = (rnd(i) * w + t * (.4 + rnd(i + 2) * .2)) % (w + 60) - 30, y = 60 + rnd(i + 5) * 90 + S(t / 50 + i) * 8, f = S(t / 7 + i * 2) * 6; g.strokeStyle = '#4a1f52'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 11, y - f); g.lineTo(x, y); g.lineTo(x + 11, y - f); g.stroke(); } }],
      [.5, (g, w) => { city(g, w, 380, 70, 210, 104, ['#43235c', '#381f54', '#4e2860'], '#ffc45a', 83, '#ff8a5a');
        [[150, 176, 'PHỞ', '#ff5a7a'], [520, 150, 'HOTEL', '#5ae8ff'], [690, 178, 'TRÀ', '#8affa0'], [1190, 150, 'KARA', '#ffd23a'], [1580, 170, 'CƠM', '#ff8a4a']].forEach(([x, y, s, c]) => { B(g, x - 20, y, 40, s.length * 28 + 12, '#1c1030'); [...s].forEach((q, i) => word(g, q, x, y + 28 + i * 28, 25, c, '#1c1030')); }); },
        (g, t) => { [[150, 176, 3, '255,90,122'], [520, 150, 5, '90,232,255'], [690, 178, 3, '138,255,160'], [1190, 150, 4, '255,210,58'], [1580, 170, 3, '255,138,74']].forEach(([x, y, n, c], i) => { const a = (t / 5 + i * 37 | 0) % 60 < 2 ? 0 : .2 + .08 * S(t / 12 + i); g.fillStyle = `rgba(${c},${a})`; g.fillRect(x - 30, y - 10, 60, n * 28 + 32); }); }],
      [1, (g, w) => { const cx = w / 2; slab(g, w, 364, [[0, '#b0647a'], [.35, '#8c4a70'], [1, '#4c2a54']], 'rgba(50,20,60,.55)');
        B(g, -4, 326, w + 8, 42, '#7c3f66'); for (let r = 0; r < 3; r++) for (let x = (r % 2) * 22; x < w; x += 44) { g.fillStyle = 'rgba(40,16,50,.45)'; g.fillRect(x, 334 + r * 11, 2, 11); g.fillRect(x, 334 + r * 11, 44, 2); if (rnd(x + r) > .75) { g.fillStyle = 'rgba(255,160,130,.22)'; g.fillRect(x + 2, 336 + r * 11, 42, 9); } } B(g, -4, 318, w + 8, 11, '#e08a7a');
        for (const d of [-150, -50, 50, 150]) { B(g, cx + d - 4, 286, 8, 36, '#38204a', 1.5); } for (const y of [284, 304]) B(g, cx - 176, y, 352, 6, '#38204a', 1.5); g.lineJoin = 'round'; for (const [k, c] of [[16, '#1c1030'], [9, '#c22a6a']]) { g.font = '800 66px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.strokeStyle = c; g.lineWidth = k; g.strokeText('SÀI GÒN', cx, 280); } g.fillStyle = '#ffd0e4'; g.fillText('SÀI GÒN', cx, 280); g.textAlign = 'left'; // chữ đèn trên giàn sắt giữa mái
        hut(g, 330, 372, 210, 150, '#c87a72', 'LỐI LÊN'); hut(g, w - 560, 372, 210, 140, '#a8687e', 'KHU C'); tank(g, 140, 376); tank(g, 236, 376); tank(g, cx + 560, 376); tank(g, w - 150, 376);
        for (const x of [640, 716, cx + 330, w - 860, w - 290]) { B(g, x, 330, 66, 46, '#cfc4d0'); O(g, x + 24, 353, 16, '#5a4a66', 2); g.fillStyle = '#cfc4d0'; g.fillRect(x + 22, 338, 4, 30); g.fillRect(x + 9, 351, 30, 4); g.fillStyle = '#6a5a78'; for (let i = 0; i < 4; i++) g.fillRect(x + 46, 338 + i * 8, 15, 3); } // cục nóng máy lạnh
        for (const [x, s] of [[600, 1], [cx - 330, 1.2], [cx + 290, 1.1], [cx + 700, 1], [w - 330, 1.1], [60, 1]]) pot(g, x, 380, s, x, ['#2c3a3c', '#3f6a4c', '#7a9a54', '#ffc06a']);
        for (const x of [880, w - 700]) { B(g, x - 3, 230, 6, 96, '#38204a'); O(g, x, 226, 34, '#e8b8b0', 2.5, 26); O(g, x + 8, 222, 5, '#38204a'); } }, // chảo ăng ten
        (g, t, w) => { const cx = w / 2, a = (t | 0) % 170 < 5 ? .05 : .22 + .07 * S(t / 14); for (const k of [1, .8, .6]) O(g, cx, 256, 250 * k, `rgba(255,90,160,${a * .4})`, 0, 84 * k); O(g, cx, 402, 230, `rgba(255,130,180,${a * .7})`, 0, 22); bulbs(g, t, w, 262, 350, 0);
          for (const X of [673, cx + 363]) for (let i = 0; i < 7; i++) { const u = (t / 90 + i / 7) % 1; O(g, X + S(u * 6 + i) * 10 * u, 326 - u * 90, 5 + u * 13, `rgba(255,220,220,${.3 * (1 - u)})`); } }]
    ]
  };

  /* ===== Sân thượng KTX ===== */
  function dorm(g, x, y, w, n, c, name) { // khối ký túc xá: hành lang, cửa, đồ phơi
    const h = n * 44 + 14, t = y - h; B(g, x, t, w, h, c, 2.5); B(g, x - 8, t - 12, w + 16, 14, '#fbf2dc');
    for (let r = 0; r < n; r++) { const Y = t + 12 + r * 44; g.fillStyle = '#6a86a0'; g.fillRect(x + 8, Y, w - 16, 32); for (let X = x + 14, i = r * 7 + x; X < x + w - 40; X += 46, i++) { B(g, X, Y + 5, 17, 27, '#a8623e', 1.2); B(g, X + 20, Y + 5, 18, 14, rnd(i) > .4 ? '#c4ecf8' : '#ffe08a', 1.2); } g.fillStyle = '#fbf2dc'; g.fillRect(x + 4, Y + 22, w - 8, 3); for (let X = x + 6; X < x + w - 6; X += 8) g.fillRect(X, Y + 24, 3, 10); for (let i = 0; i < w / 40; i++) if (rnd(i + r * 5 + x) > .5) { g.fillStyle = TEE[(i + r) % 7]; g.fillRect(x + 16 + i * 38, Y + 21, 14, 13); } }
    if (name) { B(g, x + w / 2 - 66, t - 46, 132, 36, '#d8322c'); word(g, name, x + w / 2, t - 19, 27, '#fff6e0'); } }
  const ktx = {
    layers: [
      [.02, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 330, [[0, '#2f86e0'], [.6, '#8fd6f6'], [1, '#e8f8f0']]); g.fillRect(0, -TOP, w, H + TOP); O(g, 640, 40, 130, rad(g, 640, 40, 130, [[0, 'rgba(255,252,220,1)'], [.24, 'rgba(255,250,210,.7)'], [1, 'rgba(255,250,210,0)']])); O(g, 640, 40, 28, '#fffdf0'); }],
      [.07, null, (g, t, w) => { for (const [x, y, s, k] of [[60, 90, 190, 3], [330, 50, 130, 9], [560, 140, 170, 15], [820, 80, 150, 21]]) puff(g, (x + t * .12) % (w + 240) - 120, y, s, '#ffffff', '#c4def2', k); }],
      [.12, (g, w) => { city(g, w, 380, 60, 170, 44, ['#a4cce4', '#94c0dc', '#b4d8e8'], '#d8f0f8', 11); for (let i = 0; i < 16; i++) bush(g, i / 15 * w, 330, 110, 46, i * 9, ['#4a8a78', '#5fa484', '#86c494', '#b4e0a4']); }],
      [.34, (g, w) => { dorm(g, 30, 380, 300, 5, '#f0d8a0', 'KHU A'); dorm(g, 430, 380, 230, 4, '#f4e4c0'); dorm(g, 760, 380, 320, 5, '#f0c898', 'KHU D'); dorm(g, w - 300, 380, 260, 4, '#f0d8a0', 'KHU E'); for (const x of [0, 380, 706, 1120, w - 20]) tree(g, x, 384, 70, .9, x + 3); }],
      [1, (g, w) => { const cx = w / 2; slab(g, w, 364, [[0, '#e8d2a8'], [.4, '#d4b88c'], [1, '#a4845e']], 'rgba(110,74,50,.5)');
        g.fillStyle = '#e8483a'; g.fillRect(cx - 250, 392, 500, 4); g.fillRect(cx - 290, 436, 580, 4); P(g, [[cx - 252, 392], [cx - 246, 392], [cx - 284, 440], [cx - 290, 440]], '#e8483a', 0); P(g, [[cx + 252, 392], [cx + 246, 392], [cx + 284, 440], [cx + 290, 440]], '#e8483a', 0); g.strokeStyle = '#e8483a'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, 414, 74, 13, 0, 0, TAU); g.stroke(); // sân bóng rổ sơn trên mái
        B(g, -4, 322, w + 8, 46, '#efe0be'); g.fillStyle = 'rgba(150,110,70,.35)'; for (let x = 0; x < w; x += 70) g.fillRect(x, 332, 2, 36); for (let i = 0; i < 70; i++) g.fillRect(rnd(i) * w, 336 + rnd(i + 4) * 28, 12 + rnd(i + 1) * 26, 3); B(g, -4, 314, w + 8, 12, '#fff6e0');
        g.save(); g.globalAlpha = .9; word(g, 'KTX KHU B', cx, 356, 34, '#3a8fd8', '#fff6e0'); g.restore(); for (const [x, c] of [[cx - 170, '#ffc83a'], [cx + 170, '#e8483a']]) { O(g, x, 344, 13, c, 2); O(g, x, 344, 5, '#fff6e0'); }
        hut(g, 420, 372, 220, 156, '#f4e4c0', 'KHU B'); hut(g, w - 620, 372, 200, 146, '#f0d8a0', 'KHO'); for (const x of [110, 214, 318, cx + 480, cx + 584, w - 230, w - 126]) tank(g, x, 376);
        for (const x of [cx - 420, w - 860]) { B(g, x - 4, 180, 9, 196, '#5a6272'); B(g, x + 5, 166, 14, 84, '#ffffff', 2.5); g.fillStyle = '#e8483a'; g.fillRect(x + 7, 206, 10, 5); B(g, x + 19, 226, 34, 5, '#ff6a2a', 1.5); g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 22 + i * 9, 231); g.lineTo(x + 27 + i * 6, 256); g.stroke(); } } // cột bóng rổ
        for (const [x, s] of [[680, 1.2], [736, 1], [cx + 330, 1.3], [cx + 392, 1], [w - 380, 1.2], [30, 1.2]]) pot(g, x, 382, s, x); for (const x of [cx + 700, 800]) { B(g, x, 352, 96, 8, '#a8623e'); B(g, x + 8, 360, 8, 20, '#7c4a30'); B(g, x + 80, 360, 8, 20, '#7c4a30'); } for (const x of [860, cx + 210, cx - 520, w - 760, w - 400]) B(g, x - 3, 226, 7, 146, '#7c8698', 1.5); },
        (g, t, w) => { const cx = w / 2; cloth(g, 860, cx - 520, 240, t, 0); cloth(g, cx + 210, cx + 420, 236, t, 3); cloth(g, w - 760, w - 640, 240, t, 5); cloth(g, w - 400, w - 280, 240, t, 1); g.fillStyle = '#7c8698'; g.fillRect(cx + 417, 226, 7, 100);
          for (let i = 0; i < 9; i++) { const x = cx - 380 + i * 96 + rnd(i) * 40, n = (t / 24 + i * 3 | 0) % 7 === 0 ? 4 : 0; O(g, x, 306, 8, i % 3 ? '#8f9ab0' : '#e8ecf4', 1.5, 6); O(g, x + (i % 2 ? 8 : -8), 299 + n, 4, i % 3 ? '#6a7690' : '#ffffff', 1.5); } }] // bồ câu mổ trên bờ tường
    ]
  };

  /* ===== Phòng Server ===== */
  const LED = ['#4af0a0', '#4af0a0', '#38e8ff', '#ffc83a', '#ff5a5a'];
  function rack(g, x, y, w, h, c = '#232c50') { B(g, x, y - h, w, h, c, 2.5); g.fillStyle = '#0f1430'; g.fillRect(x + 7, y - h + 8, w - 14, h - 16); for (let Y = y - h + 12; Y < y - 16; Y += 14) { g.fillStyle = '#323e6c'; g.fillRect(x + 9, Y, w - 18, 10); g.fillStyle = '#55659c'; g.fillRect(x + 9, Y, w - 18, 2); g.fillStyle = '#1a2246'; for (let X = x + w * .5; X < x + w - 14; X += 6) g.fillRect(X, Y + 4, 3, 4); } }
  const leds = (g, x, y, w, h, t, s) => { for (let Y = y - h + 16, r = 0; Y < y - 16; Y += 14, r++) for (let k = 0; k < 3; k++) if (S(t / (7 + (r * 3 + k) % 5 * 3) + r * 1.9 + k * 2.3 + s) > -.2) { g.fillStyle = LED[(r * 5 + k * 3 + (s | 0)) % 5]; g.fillRect(x + 13 + k * 7, Y + 2, 4, 4); } };
  const R1 = [70, 170, 270, 470, 570, 670, 870, 970, 1240, 1340, 1440], R2 = [40, 140, 240, 700, 800, 900, 1780, 1880, 1980, 2440, 2540, 2640];
  const server = {
    layers: [
      [.08, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 380, [[0, '#0a1030'], [.6, '#16245c'], [1, '#2a4a94']]); g.fillRect(0, -TOP, w, H + TOP); for (let x = 0; x < w; x += 46) { B(g, x, 150, 34, 220, '#1a2858', 0); for (let y = 160; y < 350; y += 10) for (let k = 0; k < 3; k++) if (rnd(x + y * 3 + k) > .4) { g.fillStyle = rnd(x * 2 + y + k) > .85 ? '#ffc83a' : '#3fd0e8'; g.fillRect(x + 6 + k * 8, y, 4, 2); } } g.fillStyle = lin(g, 0, 120, 0, 220, [[0, '#0f1a48'], [1, 'rgba(15,26,72,0)']]); g.fillRect(0, 120, w, 100); }],
      [.42, (g, w) => { for (const x of R1) rack(g, x, 378, 88, 190 + (x % 3) * 14, '#1e2850'); for (const x of [380, 780, 1080]) { B(g, x, 90, 76, 290, '#16204a', 2); g.fillStyle = 'rgba(90,232,255,.16)'; g.fillRect(x + 8, 98, 60, 272); B(g, x + 14, 210, 48, 8, '#38e8ff', 0); } for (const y of [40, 62]) { B(g, -4, y, w + 8, 14, y > 50 ? '#3a4a80' : '#2c3a6c'); g.fillStyle = '#6a7eb8'; g.fillRect(0, y + 3, w, 2); } for (let x = 60; x < w; x += 190) { B(g, x, 34, 18, 48, '#55659c'); } },
        (g, t) => { for (const x of R1) leds(g, x, 378, 88, 190 + (x % 3) * 14, t, x); }],
      [1, (g, w) => { const cx = w / 2;
        g.fillStyle = '#080c22'; g.fillRect(0, -TOP, w, 70); for (let x = 0; x < w; x += 200) { B(g, x + 20, 4, 160, 12, '#dff6ff'); g.fillStyle = lin(g, 0, 16, 0, 300, [[0, 'rgba(160,220,255,.2)'], [1, 'rgba(160,220,255,0)']]); g.beginPath(); g.moveTo(x + 24, 16); g.lineTo(x + 176, 16); g.lineTo(x + 236, 300); g.lineTo(x - 36, 300); g.fill(); } // đèn trần
        B(g, -4, 24, w + 8, 10, '#3a4a80'); g.lineWidth = 5; ['#ff8a4a', '#5ab4ff', '#ffd23a', '#c07aff', '#4af0a0'].forEach((c, k) => { for (let x = k * 130 - 60, i = k; x < w; x += 410 + k * 26, i++) { for (const [lw, q] of [[7, OL], [4, c]]) { g.lineWidth = lw; g.strokeStyle = q; g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x + 60, 74 + rnd(i) * 44, x + 130, 32); g.stroke(); } } });
        for (const x of R2) rack(g, x, 374, 92, 236, '#2c3868');
        // ba màn hình lớn và lõi AI giữa phòng
        for (const [x, s] of [[430, 'CLUSTER-07'], [w - 670, 'NODE 128']]) { B(g, x, 122, 230, 150, '#0c1a2c', 3); B(g, x + 8, 130, 214, 134, '#0f3038', 0); word(g, s, x + 115, 156, 21, '#7affd0', '#0c1a2c'); B(g, x + 100, 272, 30, 80, '#39456e'); B(g, x - 14, 338, 258, 36, '#46568c'); for (let i = 0; i < 16; i++) B(g, x + 2 + i * 14, 346, 9, 6, LED[i * 7 % 5], 0); }
        for (const d of [-1, 1]) { B(g, cx + d * 250 - 34, 170, 68, 204, '#2c3868', 2.5); B(g, cx + d * 250 - 24, 184, 48, 70, '#0f1430', 2); word(g, d < 0 ? 'GPU' : 'CPU', cx + d * 250, 228, 22, '#ffc83a'); B(g, cx + (d < 0 ? -216 : 90), 300, 126, 22, '#46568c'); B(g, cx + (d < 0 ? -216 : 90), 306, 126, 5, '#7a90d0', 0); }
        P(g, [[cx - 104, 374], [cx - 84, 336], [cx + 84, 336], [cx + 104, 374]], '#46568c', 3); P(g, [[cx - 84, 96], [cx - 104, 60], [cx + 104, 60], [cx + 84, 96]], '#46568c', 3); B(g, cx - 72, 342, 144, 26, '#1a2246'); word(g, 'LÕI AI', cx, 363, 21, '#7ae8ff', '#0f1430');
        for (const x of [350, 1060, 1690, 2100, w - 420]) { B(g, x - 12, 330, 24, 44, '#e8352b'); B(g, x - 6, 318, 12, 12, '#2c2a38'); } for (const x of [1010, 1720, 2150]) { P(g, [[x - 26, 376], [x - 22, 340], [x + 22, 340], [x + 26, 376]], '#8a6a4a'); for (let i = 0; i < 4; i++) B(g, x - 18, 330 - i * 3 + i * 14 - 6, 36, 10, ['#5a6a9c', '#46568c', '#6a7eb8', '#39456e'][i], 1.5); }
        slab(g, w, 370, [[0, '#5a6ca8'], [.35, '#44548c'], [1, '#222c58']], 'rgba(12,16,44,.7)', 4, 100); B(g, -4, 368, w + 8, 6, '#38e8ff', 0); for (let x = 30; x < w; x += 200) for (let y = 0; y < 3; y++) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(8,12,34,.5)'; g.fillRect(x + i * 10, 396 + y * 6, 5, 3); } O(g, cx, 414, 190, 'rgba(90,232,255,.16)', 0, 26); },
        (g, t, w, heat) => { const cx = w / 2; for (const x of R2) leds(g, x, 374, 92, 236, t, x);
          g.fillStyle = `rgba(56,232,255,${.16 + .06 * S(t / 16) + heat * .12})`; g.fillRect(cx - 84, 96, 168, 240); for (let i = 0; i < 9; i++) { const u = ((t / 110 + i / 9) % 1), y = 336 - u * 240; g.fillStyle = `rgba(160,250,255,${.5 * S(u * 3.14)})`; g.fillRect(cx - 78, y, 156, 4); } const r = 40 + 4 * S(t / 11) + heat * 8, y0 = 216 + S(t / 30) * 5; O(g, cx, y0, r + 24, 'rgba(56,232,255,.22)'); O(g, cx, y0, r, '#1f8fd0', 2.5); O(g, cx, y0, r * .72, '#5ae8ff'); O(g, cx, y0, r * .36, '#ffffff'); g.strokeStyle = '#d0fbff'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(cx, y0, r + 22, 14, t / 60 + k * 1.05, 0, TAU); g.stroke(); } g.strokeStyle = '#7af0ff'; g.strokeRect(cx - 84, 96, 168, 240);
          for (const x of [430, w - 670]) { g.strokeStyle = '#5affc8'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(x + 18 + i * 8, 196 + S(i * .9 + t / 14) * 12 * S(i * .37 + x) - (i % 7 === (t / 9 | 0) % 7 ? 14 : 0)); g.stroke(); for (let i = 0; i < 12; i++) { const h = 8 + 20 * Math.abs(S(t / 26 + i * 1.3)); g.fillStyle = h > 22 ? '#ff6a5a' : '#38e8a0'; g.fillRect(x + 20 + i * 16, 256 - h, 10, h); } }
          for (let i = 0; i < 28; i++) { g.fillStyle = '#dffcff'; g.fillRect((i * 100 + t * 6) % w, 368, 34, 5); } }]
    ]
  };

  /* ===== Cổng trường ===== */
  const PHUONG = ['#8e1f22', '#d8352b', '#ff6a3a', '#ffb45a'];
  const truong = {
    layers: [
      [.02, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 330, [[0, '#3a96ea'], [.6, '#a4e0f8'], [1, '#fff4d8']]); g.fillRect(0, -TOP, w, H + TOP); }],
      [.06, null, (g, t, w) => { for (const [x, y, s, k] of [[120, 60, 170, 5], [420, 110, 200, 12], [700, 40, 150, 19], [900, 130, 160, 27]]) puff(g, (x + t * .1) % (w + 240) - 120, y, s, '#ffffff', '#c8e2f4', k); }],
      [.14, (g, w) => { city(g, w, 380, 50, 130, 50, ['#a8d0e4', '#b8dcea', '#98c4dc'], '#e4f6fc', 23); for (let i = 0; i < 18; i++) bush(g, i / 17 * w, 336, 120, 60, i * 7, ['#3f8060', '#57a070', '#84c480', '#b8e49a']); }],
      [.4, (g, w) => { // toà nhà chính có tháp đồng hồ, hai dãy giảng đường
        const cx = w / 2, wing = (x, W0, n, c) => { const h = n * 46 + 10, y = 380 - h; B(g, x, y, W0, h, c, 2.5); B(g, x - 8, y - 12, W0 + 16, 14, '#d8583a'); for (let r = 0; r < n; r++) for (let X = x + 14; X < x + W0 - 34; X += 44) { B(g, X, y + 12 + r * 46, 30, 28, '#5aa8dc', 1.6); g.fillStyle = '#c4ecfc'; g.fillRect(X + 3, y + 15 + r * 46, 10, 22); g.fillStyle = '#ffffff'; g.fillRect(X - 3, y + 41 + r * 46, 36, 4); } };
        wing(30, 330, 4, '#fbeecb'); wing(w - 360, 330, 4, '#fbeecb'); wing(cx - 280, 560, 5, '#fff6e0'); B(g, cx - 56, 40, 112, 342, '#fbe4b8', 2.5); P(g, [[cx - 72, 42], [cx, -26], [cx + 72, 42]], '#d8583a', 3); O(g, cx, 92, 34, '#ffffff', 3); g.fillStyle = OL; for (let i = 0; i < 12; i++) g.fillRect(cx + C(i * TAU / 12) * 27 - 2, 92 + S(i * TAU / 12) * 27 - 2, 4, 4); for (const y of [146, 200, 254]) B(g, cx - 32, y, 64, 36, '#5aa8dc'); for (const x of [cx - 340, cx + 340, 400, w - 400]) tree(g, x, 384, 80, 1, x); },
        (g, t, w) => { const cx = w / 2; g.strokeStyle = OL; for (const [a, l, k] of [[t / 900, 22, 3], [t / 10800 - .9, 14, 4]]) { g.lineWidth = k; g.beginPath(); g.moveTo(cx, 92); g.lineTo(cx + S(a) * l, 92 - C(a) * l); g.stroke(); } }],
      [1, (g, w) => { const cx = w / 2; // vỉa hè, lòng đường
        slab(g, w, 362, [[0, '#f0b48a'], [1, '#d8906a']], 'rgba(130,60,40,.45)', 3, 60); g.fillStyle = lin(g, 0, 396, 0, H, [[0, '#8f98ac'], [1, '#5c6480']]); g.fillRect(0, 396, w, 60); for (let x = 0, i = 0; x < w; x += 56, i++) B(g, x, 391, 56, 9, i % 2 ? '#e8483a' : '#fff6e0', 1.4); grain(g, 0, 402, w, 48, 1100, 'rgba(30,30,60,.25)', 6); for (let x = 20; x < w; x += 130) P(g, [[x, 436], [x + 74, 436], [x + 70, 443], [x - 6, 443]], '#ffffff', 0);
        // hàng rào sắt trên chân gạch
        B(g, -4, 338, w + 8, 26, '#f0d8a8'); B(g, -4, 332, w + 8, 8, '#fff6e0'); for (let x = 6; x < w; x += 18) { if (Math.abs(x - cx) < 270) continue; g.fillStyle = '#2f5a8c'; g.fillRect(x, 246, 5, 88); g.fillStyle = '#ffd23a'; g.fillRect(x, 238, 5, 9); } for (const [a, b] of [[0, cx - 270], [cx + 270, w]]) for (const y of [258, 314]) { g.fillStyle = '#2f5a8c'; g.fillRect(a, y, b - a, 6); } for (let x = 90; x < w; x += 270) if (Math.abs(x - cx) > 300) { B(g, x - 15, 226, 30, 138, '#f4dcae'); B(g, x - 20, 216, 40, 13, '#d8583a'); }
        // cổng lớn
        for (const d of [-1, 1]) { B(g, cx + d * 262 - 30, 130, 60, 236, '#f4dcae', 3); g.fillStyle = 'rgba(150,90,50,.25)'; for (let y = 150; y < 360; y += 20) g.fillRect(cx + d * 262 - 28, y, 56, 2); B(g, cx + d * 262 - 38, 352, 76, 14, '#c89a6a'); B(g, cx + d * 118 - 5, 248, 10, 116, '#2f5a8c'); for (let i = 0; i < 6; i++) B(g, cx + d * (138 + i * 17) - 2, 256, 5, 106, '#3f74ac', 1.2); }
        B(g, cx - 318, 118, 636, 74, '#1f4a94', 3.5); B(g, cx - 308, 128, 616, 54, '#2a5fb8', 0); word(g, 'ĐẠI HỌC CÔNG NGHỆ THÔNG TIN', cx, 166, 35, '#ffe04a', '#14285a'); roof(g, cx, 116, 330, 34, '#e8604a', '#a8322a'); B(g, cx - 196, 200, 392, 40, '#d8322c'); word(g, 'CHÀO TÂN SINH VIÊN', cx, 229, 27, '#fff6e0', '#7c1a1c'); for (const d of [-190, 190]) { g.fillStyle = '#5a2a2a'; g.fillRect(cx + d, 190, 3, 12); }
        for (const [x, D] of [[150, PHUONG], [560, 0], [860, PHUONG], [cx + 470, PHUONG], [w - 700, 0], [w - 420, PHUONG], [w - 90, 0]]) { tree(g, x, 372, 128, 1.35, x, D || undefined); if (D) bush(g, x - 20, 268, 150, 26, x + 5); O(g, x, 372, 34, '#b8703e', 2, 8); }
        for (const [x, c] of [[330, '#e8352b'], [400, '#3a8fd8'], [w - 960, '#ffc83a'], [w - 890, '#f2f2f6'], [w - 820, '#4ab08a'], [w - 260, '#e8352b']]) moto(g, x, 384, c);
        B(g, 690, 256, 96, 116, '#5ab0d0', 2.5); B(g, 702, 272, 72, 44, '#d8f4ff'); P(g, [[676, 258], [704, 226], [772, 226], [800, 258]], '#d8583a', 2.5); B(g, 700, 326, 76, 26, '#2a5fb8'); word(g, 'BẢO VỆ', 738, 346, 18, '#fff6e0'); // chốt bảo vệ
        B(g, cx + 600, 290, 116, 82, '#ffc83a', 2.5); B(g, cx + 610, 300, 96, 34, '#fff6e0'); word(g, 'TRÀ ĐÁ', cx + 658, 325, 22, '#d8322c', '#fff6e0'); P(g, [[cx + 580, 290], [cx + 610, 254], [cx + 706, 254], [cx + 736, 290]], '#e8483a', 2.5); for (let i = 0; i < 3; i++) P(g, [[cx + 606 + i * 44, 289], [cx + 622 + i * 32, 255], [cx + 636 + i * 32, 255], [cx + 630 + i * 44, 289]], '#fff6e0', 0); for (const x of [cx + 756, cx + 790]) { B(g, x, 362, 22, 6, '#e8352b', 1.5); B(g, x + 2, 368, 4, 14, '#a01f26', 0); B(g, x + 16, 368, 4, 14, '#a01f26', 0); } },
        (g, t, w) => { const cx = w / 2; for (const d of [-1, 1]) { const x = cx + d * 262; g.fillStyle = '#c8ccd8'; g.fillRect(x - 2, 6, 5, 116); for (let k = 0; k < 14; k++) { const a = S(t / 9 - k * .5) * (1 + k * .35); g.fillStyle = S(t / 9 - k * .5) > .2 ? '#ff4a3a' : '#d8281f'; g.fillRect(x + 3 + k * 5, 10 + a, 5.5, 44); if (k > 4 && k < 9) { g.fillStyle = '#ffe04a'; g.fillRect(x + 3 + k * 5, 10 + a + (k === 6 || k === 7 ? 13 : 19), 5.5, k === 6 || k === 7 ? 18 : 6); } } }
          for (let i = 0; i < 46; i++) { const v = .5 + rnd(i) * .7, x = ((rnd(i + 9) * w + t * .5 * v) % (w + 40)) - 20, y = 150 + ((rnd(i + 5) * 280 + t * .5 * v) % 290) + S(t / 22 + i) * 7; g.fillStyle = i % 3 ? '#ff5a3a' : '#ffb45a'; g.fillRect(x, y, 6, 2 + Math.abs(S(t / 12 + i)) * 4); } }]
    ]
  };

  /* ===== Hẻm Sài Gòn ===== */
  const SHOP = [['PHỞ BÒ', '#e8a02c', '#7c1a1c'], ['SỬA XE', '#3a4a64', '#ffe04a'], ['CÀ PHÊ', '#7c4a2c', '#ffe6b0'], ['BÁNH MÌ', '#d8322c', '#ffe04a'], ['CƠM TẤM', '#2f8a4c', '#fff6e0'], ['TẠP HÓA', '#2a5fb8', '#fff6e0'], ['HỚT TÓC', '#e87aa8', '#ffffff'], ['CHÈ', '#ff8a4a', '#fff6e0'], ['BÚN BÒ', '#a8281e', '#ffe08a'], ['TIỆM NET', '#4a3a9c', '#8affe0']];
  function shop(g, x, w, i) { // nhà ống: mặt tiền mỗi căn một màu, tầng trên có ban công, dưới là tiệm
    const n = 2 + Math.floor(rnd(i * 5 + 2) * 2.99), h = 128 + n * 58, y = 366 - h, c = ['#f4c85a', '#7cc8b4', '#f49a8a', '#8ab8e4', '#f0e0b8', '#a8d07a', '#e8a4c4'][i * 3 % 7], [name, sc, tc] = SHOP[i % 10];
    B(g, x, y, w, h, c, 2.5); g.fillStyle = 'rgba(60,20,50,.16)'; g.fillRect(x + w - 20, y, 20, h); B(g, x - 3, y - 10, w + 6, 12, '#fff2d4'); if (i % 3 === 0) { P(g, [[x + 6, y - 10], [x + w / 2, y - 40], [x + w - 6, y - 10]], '#d8583a'); } else { B(g, x + 20, y - 36, 38, 26, '#c4ccd8'); g.fillStyle = '#8a96a8'; g.fillRect(x + 22, y - 26, 34, 3); }
    for (let f = 0; f < n; f++) { const Y = y + 14 + f * 58; for (const X of [x + 18, x + w / 2 + 6]) { B(g, X, Y, w / 2 - 28, 38, '#4a86ac', 1.8); g.fillStyle = rnd(i * 9 + f + X) > .55 ? '#ffe08a' : '#a8e0f0'; g.fillRect(X + 4, Y + 4, (w / 2 - 38) / 2, 30); g.fillStyle = '#fff2d4'; g.fillRect(X + (w / 2 - 28) / 2 - 1, Y, 3, 38); } B(g, x + 8, Y + 40, w - 16, 5, '#fff2d4', 1.4); g.fillStyle = '#3a4456'; for (let X = x + 10; X < x + w - 10; X += 9) g.fillRect(X, Y + 25, 2, 15); g.fillRect(x + 8, Y + 24, w - 16, 2); if (rnd(i + f * 3) > .35) bush(g, x + 26 + rnd(i + f) * (w - 60), Y + 26, 46, 22, i * 7 + f); if (rnd(i * 3 + f) > .55) { B(g, x + w - 44, Y + 4, 30, 20, '#e8ecf2', 1.6); O(g, x + w - 34, Y + 14, 6, '#8a96a8', 1.2); } }
    // tầng trệt
    B(g, x + 10, 266, w - 20, 100, '#3a2a34'); const open = i % 3 !== 1; if (open) { g.fillStyle = lin(g, 0, 266, 0, 366, [[0, '#ffd27a'], [1, '#b8683a']]); g.fillRect(x + 13, 269, w - 26, 97); for (let k = 0; k < 3; k++) B(g, x + 22, 288 + k * 20, w - 44, 4, '#7c4a30', 0); for (let k = 0; k < 12; k++) { g.fillStyle = TEE[(k + i) % 7]; g.fillRect(x + 26 + (k % 6) * ((w - 60) / 6), 278 + (k / 6 | 0) * 20, 9, 10); } B(g, x + 20, 334, w - 60, 32, '#a8623e'); } else { g.fillStyle = '#a4acbc'; g.fillRect(x + 13, 269, w - 26, 97); g.fillStyle = '#7c8698'; for (let Y = 274; Y < 366; Y += 8) g.fillRect(x + 13, Y, w - 26, 3); }
    P(g, [[x + 4, 262], [x + w - 4, 262], [x + w + 10, 284], [x - 10, 284]], sc, 2.2); g.fillStyle = 'rgba(255,255,255,.55)'; const st = (w + 4) / 9; for (let k = 0; k < 9; k += 2) P(g, [[x + 4 + k * (w - 8) / 9, 263], [x + 4 + (k + 1) * (w - 8) / 9, 263], [x - 10 + (k + 1) * (w + 20) / 9, 283], [x - 10 + k * (w + 20) / 9, 283]], 'rgba(255,255,255,.6)', 0);
    B(g, x + 8, 222, w - 16, 38, sc, 2.5); word(g, name, x + w / 2, 250, 27, tc, '#1b1730'); }
  const hem = {
    layers: [
      [.02, (g, w) => { g.fillStyle = lin(g, 0, -TOP, 0, 300, [[0, '#4aa4d8'], [.5, '#ffd8a0'], [1, '#ffb07a']]); g.fillRect(0, -TOP, w, H + TOP); O(g, 260, 70, 130, rad(g, 260, 70, 130, [[0, 'rgba(255,250,210,1)'], [.3, 'rgba(255,236,170,.6)'], [1, 'rgba(255,220,150,0)']])); O(g, 260, 70, 30, '#fffbe0'); }],
      [.05, null, (g, t, w) => { for (const [x, y, s, k] of [[90, 30, 160, 5], [420, 60, 190, 12], [720, 20, 150, 19]]) puff(g, (x + t * .1) % (w + 240) - 120, y, s, '#fff6e8', '#f4c4a4', k); }],
      [.2, (g, w) => { city(g, w, 380, 190, 320, 60, ['#d09a94', '#c08a90', '#dcaa98'], '#ffe6b0', 61); }],
      [1, (g, w) => { slab(g, w, 364, [[0, '#c8b49c'], [.3, '#a89484'], [1, '#6e5e60']], 'rgba(70,48,50,.35)', 4, 150); grain(g, 0, 368, w, 80, 1300, 'rgba(50,34,44,.25)', 5); for (const [x, r] of [[420, 90], [1180, 120], [1900, 80], [2460, 110]]) { O(g, x, 424, r, '#8aa4b8', 0, 9); O(g, x - 10, 422, r * .7, '#ffd8a8', 0, 4); }
        for (let i = 0, x = -30; x < w; i++) { const b = 150 + rnd(i + 40) * 46; shop(g, x, b, i); x += b; } g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, 40, 0, 366, [[0, 'rgba(70,30,80,.12)'], [1, 'rgba(50,20,60,.36)']]); g.fillRect(0, 0, w, 366); g.globalCompositeOperation = 'source-over'; B(g, -4, 362, w + 8, 8, '#8a7a74');
        // xe bánh mì ở giữa hẻm, quán phở vỉa hè, xe máy, chậu cây
        const cart = (x, s, c, umb) => { B(g, x - 3, 226, 6, 90, '#dfe4ec', 1.5); g.save(); g.beginPath(); g.moveTo(x - 92, 244); g.quadraticCurveTo(x, 176, x + 92, 244); g.closePath(); g.fillStyle = umb; g.fill(); g.clip(); g.fillStyle = '#fff6e0'; for (const d of [-60, 0, 60]) P(g, [[x + d - 15, 246], [x + d * .1 - 2, 200], [x + d * .1 + 4, 200], [x + d + 15, 246]], '#fff6e0', 0); g.restore(); g.strokeStyle = OL; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 92, 244); g.quadraticCurveTo(x, 176, x + 92, 244); g.closePath(); g.stroke(); B(g, x - 74, 316, 148, 52, c, 2.5); B(g, x - 66, 282, 132, 36, '#dff4fc', 2); for (let k = 0; k < 6; k++) O(g, x - 52 + k * 21, 306, 11, k % 2 ? '#e8a44a' : '#d88a34', 1.6, 6); word(g, s, x, 350, 26, '#ffe04a', '#5a1418'); for (const d of [-46, 46]) { O(g, x + d, 372, 13, '#2c2a38', 2); O(g, x + d, 372, 5, '#c4ccd8'); } };
        cart(w / 2 - 20, 'BÁNH MÌ', '#d8322c', '#e8483a'); cart(520, 'BÚN RIÊU', '#2f8a4c', '#3a8fd8'); cart(w - 560, 'KEM', '#3a8fd8', '#ff8ab0');
        const set = (x, c) => { B(g, x - 30, 352, 60, 7, '#c4ccd8'); B(g, x - 20, 359, 5, 24, '#8a96a8', 1.2); B(g, x + 15, 359, 5, 24, '#8a96a8', 1.2); O(g, x - 10, 349, 9, '#fff6e0', 1.5, 5); for (const d of [-52, 44]) { B(g, x + d, 364, 24, 6, c, 1.6); B(g, x + d + 2, 370, 4, 15, c, 1); B(g, x + d + 17, 370, 4, 15, c, 1); } }; for (const [x, c] of [[250, '#e8352b'], [700, '#3a8fd8'], [w / 2 + 210, '#e8352b'], [w / 2 + 350, '#3a8fd8'], [w - 330, '#ff8a2a']]) set(x, c);
        for (const [x, c] of [[90, '#3a8fd8'], [900, '#e8352b'], [980, '#f2f2f6'], [w / 2 - 250, '#ffc83a'], [w / 2 + 560, '#4ab08a'], [w - 780, '#e8352b'], [w - 90, '#2c2a38']]) moto(g, x, 384, c); for (const [x, s] of [[170, 1], [820, 1.2], [1110, 1], [w / 2 + 460, 1.2], [w - 900, 1], [w - 190, 1.2]]) pot(g, x, 382, s, x);
        wires(g, w, 560, 380); for (let x = 380; x < w; x += 560) pole(g, x, 376); },
        (g, t, w) => { for (const x of [250, 700, w / 2 + 210, w / 2 + 350, w - 330, 500]) for (let i = 0; i < 5; i++) { const u = (t / 80 + i / 5) % 1; O(g, x - 10 + S(u * 7 + i) * 7 * u, 344 - u * 54, 3 + u * 8, `rgba(255,255,255,${.42 * (1 - u)})`); }
          for (let k = 0; k * 280 + 100 < w; k++) { const x = k * 280 + 100, a = S(t / 40 + k) * 3; g.fillStyle = '#2c1a24'; g.fillRect(x, 118, 2, 26); O(g, x + a, 156, 26, 'rgba(255,170,80,.2)'); O(g, x + a, 156, 14, k % 2 ? '#ffb03a' : '#e8352b', 2, 16); g.fillStyle = 'rgba(255,244,190,.7)'; g.fillRect(x + a - 5, 148, 5, 15); g.fillStyle = '#ffd23a'; g.fillRect(x + a - 1, 172, 3, 10); } }]
    ]
  };

  const WIDE = { pho, ktx, server, truong, hem, may, rong, halong, vutru }, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* Cả cảnh vẽ ở nửa cỡ rồi phóng gấp đôi, màu gom về ít bậc: ra điểm ảnh 2 px cùng nét với võ đường và võ sinh. Lớp trời (lớp đầu) chuyển màu bằng chấm Bayer. */
  function build(M, L) {
    const w = Math.ceil(W + 2 * ROOM * L[0]), c = mk(w >> 1, (H + TOP) >> 1), q = c.getContext('2d'); q.scale(.5, .5); q.translate(0, TOP); L[1](q, w);
    const im = q.getImageData(0, 0, c.width, c.height), d = im.data, sky = L === M.layers[0], N = 14;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; if (d[i + 3] > 200) d[i + 3] = 255; const x = (i >> 2) % c.width, y = (i >> 2) / c.width | 0, k = sky ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47) * N : 0; for (let e = 0; e < 3; e++) d[i + e] = Math.round((d[i + e] + k) / N) * N; }
    q.putImageData(im, 0, 0); L.cv = c;
  }
  function warm() { for (const id in WIDE) for (const L of WIDE[id].layers) if (L[1] && !L.cv) return build(WIDE[id], L); } // dựng sẵn mỗi lần một lớp, để lúc xoay chọn sàn không khựng
  let lo = null;
  function wide(g, id, cam, camY, heat = 0, time) {
    if (!lo) lo = mk(W / 2 + 2, H / 2 + 2).getContext('2d', { alpha: false });
    const M = WIDE[id], t = time ?? performance.now() * .06, at = ROOM + Math.round(Math.max(-ROOM, Math.min(ROOM, cam))), bx = -(at & 1), by = -(camY & 1); // lưới điểm ảnh bám theo lớp sàn, nên chân võ sinh không trượt trên gạch
    for (const L of M.layers) {
      const [p, paint, live] = L, x = Math.round((-at * p - bx) / 2), y = Math.round((Math.round(camY * (.35 + .65 * p)) - by) / 2);
      if (paint && !L.cv) build(M, L);
      if (L.cv) lo.drawImage(L.cv, x, y - TOP / 2);
      if (live) { lo.save(); lo.setTransform(.5, 0, 0, .5, x, y); live(lo, t, Math.ceil(W + 2 * ROOM * p), heat); lo.restore(); }
    }
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(lo.canvas, bx, by, W + 4, H + 4); g.restore();
  }

  /* võ đường kéo dài: gian bên ghép từ gian có cột + giá binh khí (bề ngang 170 px, cột che mối nối), xen kẽ vườn đêm, bàn thờ tổ, kệ cúp; thảm đỏ chạy suốt */
  function hall(g, im, cam, camY) {
    const o = -Math.round(cam), y = camY, bay = (x, flip) => { if (x > W || x < -170) return; if (flip) { g.save(); g.translate(x + 170, 0); g.scale(-1, 1); g.drawImage(im, 10, 0, 170, H, 0, y, 170, H); g.restore(); } else g.drawImage(im, 10, 0, 170, H, x, y, 170, H); };
    for (let k = 1; k <= 6; k++) for (const [x, flip] of [[o + 10 - k * 170, false], [o + 790 + (k - 1) * 170, true]]) { bay(x, flip); if (k % 2 && x < W && x > -170) SAN.room(g, (k >> 1) % 3, x + (flip ? 8 : 34), y, x + (flip ? 84 : 86), k); }
    if (y) g.drawImage(im, 420, 0, 8, 1, 0, 0, W, y);
    g.drawImage(im, 10, 0, 780, H, o + 10, y, 780, H);
    if (cam) { const L = Math.max(0, Math.min(W, o + 120)), R = Math.max(0, Math.min(W, o + 680)); if (L > 0) g.drawImage(im, 120, 374, 1, 66, 0, y + 374, L, 66); if (R < W) g.drawImage(im, 680, 374, 1, 66, R, y + 374, W - R, 66); }
  }
  Object.assign(window.SAN, { wide, warm, hall, ROOM });
})();
