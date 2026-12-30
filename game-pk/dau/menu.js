/* Menu chính: điện tượng trong võ đường. Mỗi chế độ chơi là một bức tượng đứng trên bệ xoay, chọn chế độ nào thì bệ đưa tượng đó ra trước.
 *   DIEN.draw(ctx, ts, sel, go)  vẽ một khung. sel: tượng đang chọn. go: 0 đứng xem, 1 tiến lại gần (đang mở bảng), 2 tiến lại rồi tối dần (vào chế độ).
 *   DIEN.near()   máy quay đã tới sát tượng chưa.   DIEN.skip()  tua nhanh cảnh mở màn, trả về true nếu cảnh còn đang chạy.
 *   DIEN.spin(ts, sel) rồi DIEN.space(ctx, q)  chọn sàn: mỗi sàn một hành tinh trên quỹ đạo. DIEN.fly(ctx, i, now, y, r, warp)  bay tới hành tinh i (màn chờ vào trận). Thêm sàn mới vào MAPS của arena.js thì thêm một hành tinh cùng id vào PLANET.   DIEN.warm()  dựng trước một hành tinh.
 * Tượng dựng bằng khối 3D (cầu, ống, hộp) rồi chiếu xuống lưới pixel, nên xoay được mà vẫn ra nét pixel. Đơn vị là một điểm pixel tượng (2 px trên màn). x phải, y lên, z về phía người xem. */
(() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; // người dùng tắt chuyển động: bỏ cảnh mở màn, tượng đổi chỗ ngay

  /* ---------- khối 3D ---------- */
  const ramp = s => s.split(' ').map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  const M = {
    da: ramp('#17141f #2a2634 #403b4c #5b5566 #7b7484 #a09aa6'), vang: ramp('#3a1c0c #6b3a14 #a0641e #d0942e #f2c65a #fff0b0'),
    dong: ramp('#1e0f10 #432014 #74401e #a8682c #d69a48 #f8d890'), sat: ramp('#10141f #222b3c #3b4a60 #5c7088 #8ba0b4 #d4e2ea'),
    do: ramp('#220a10 #4c121a #7e2020 #b23a2a #dc6a42 #ffb884'), ngoc: ramp('#08201e #0f3f38 #1c6a56 #35987a #6cc8a0 #c8f6d6'),
    go: ramp('#1e100c #3e2014 #653820 #8f5630 #b87c48 #e4b47c'), nuoc: ramp('#0a1c34 #12365c #1e5c8c #3488b8 #6cbcdc #c8f0fa'), la: ramp('#0c1c10 #1c3a1c #2e5c28 #4c8a38 #84b858 #c8e898'), trang: ramp('#3a3448 #6a6478 #9a94a4 #c8c2c8 #e8e4e0 #ffffff'), kem: ramp('#3a2418 #6e4a2c #a47a48 #d0a868 #ecd09a #fff4d0'),
    tim: ramp('#120a2a #2a1850 #4a2a7e #7644a8 #ae74d4 #e8c0ff'), hong: ramp('#2a0c2c #5c1c48 #a03a62 #e0667a #ffa48c #ffe0b8'), dien: ramp('#06202e #0c4a5e #14849a #2ec4d8 #7af0f4 #e8ffff'), dem: ramp('#080a18 #10142c #1a2246 #283464 #3e4e88 #6a7eb8'), phuong: ramp('#2c0a12 #641420 #a82424 #e0442c #ff7a42 #ffc078'), bien: ramp('#06262e #0c4c56 #147c84 #2cb0ac #74dccc #d8fff0'), may: ramp('#2a3460 #4a5c94 #7a90c4 #a8c0e4 #d4e4f6 #ffffff'),
    hoa: ramp('#4a1a3a #8a2e5c #c8588a #f08cb0 #ffb8cc #ffe6ee'), voi: ramp('#1c2630 #3a4854 #62727c #909ea4 #bcc8c8 #ecf2ec'),
    sang: ramp('#ff5a2a #ff8a3a #ffb84a #ffe07a #fff4c0 #ffffff'), chu: ramp('#0c0a12 #0c0a12 #14101c #1c1626 #1c1626 #241c30')
  };
  const cap = (a, b, ra, rb, m) => { const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, L = dx * dx + dy * dy + dz * dz || 1;
    return { m, a, b, r: Math.max(ra, rb), d: (x, y, z) => { const u = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / L); return Math.hypot(x - ax - dx * u, y - ay - dy * u, z - az - dz * u) - ra - (rb - ra) * u; } }; };
  const ball = (a, r, m) => cap(a, a, r, r, m);
  // khối có trục riêng: nghiêng theo x rồi xoay quanh trục đứng
  const local = (c, r, m, f, ry = 0, rx = 0) => { const cy = C(ry), sy = S(ry), cx = C(rx), sx = S(rx); return { m, a: c, b: c, r, d: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const X = x * cy - z * sy, Z = x * sy + z * cy; return f(X, y * cx + Z * sx, Z * cx - y * sx); } }; };
  const box = (c, h, m, ry, rx) => local(c, Math.hypot(...h) + 1, m, (x, y, z) => { const a = Math.abs(x) - h[0] + 1, b = Math.abs(y) - h[1] + 1, e = Math.abs(z) - h[2] + 1; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - 1; }, ry, rx);
  const ring = (c, R, r, m, ry, rx) => local(c, R + r, m, (x, y, z) => Math.hypot(Math.hypot(x, z) - R, y) - r, ry, rx);
  const gear = (c, R, hole, n, off, m) => local(c, R + 5, m, (x, y, z) => { const q = Math.hypot(x, y), t = clamp(C(Math.atan2(y, x) * n + off) * 3, -1, 1) * 2.2; return Math.max(q - R - t, hole - q, Math.abs(z) - 4) * .6; });

  /* ---------- thân người và người máy: khớp tính ngược từ bàn tay, bàn chân nên mỗi đoạn xương luôn giữ nguyên chiều dài ---------- */
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  function joint(a, b, l, hint) { // hai đoạn cùng chiều dài l nối a với b, khớp giữa gập về phía hint
    let v = add(b, a, -1), d = Math.hypot(...v); const e = v.map(q => q / d); if (d > l * 1.98) { d = l * 1.98; b = add(a, e, d); }
    const k = hint[0] * e[0] + hint[1] * e[1] + hint[2] * e[2], h = add(hint, e, -k), n = Math.hypot(...h); return [add(add(a, e, d / 2), h, Math.sqrt(l * l - d * d / 4) / n), b];
  }
  /* at: chỗ đứng, hd: hướng mặt (0 nhìn ra ngoài), k: cỡ. feet [trước, ngang], hands [trước, cao, ngang] tính theo thân */
  function body(bot, { at, hd = 0, k = 1, hip = 26, lean = 2, feet, hands, m }) {
    const F = [S(hd), 0, C(hd)], R = [C(hd), 0, -S(hd)], P = (f, u, s) => [at[0] + (F[0] * f + R[0] * s) * k, at[1] + u * k, at[2] + (F[2] * f + R[2] * s) * k], out = [], l2 = (a, b, r, q, mm) => out.push(cap(a, b, r * k, q * k, mm)), bx = (c, h, mm) => out.push(box(c, h.map(v => v * k), mm, hd));
    const sh = hip + 19, dark = bot ? M.sat : M.do;
    for (const i of [0, 1]) { const sd = i ? 1 : -1, H = P(0, hip, sd * 4), [kn, an] = joint(H, P(feet[i][0], 3, feet[i][1]), 15 * k, add(F, R, sd * .35)); // gối gập ra trước, hơi xoè
      const toe = add(an, F, 5 * k); if (bot) { l2(H, kn, 3, 3, M.sat); l2(kn, an, 4.6, 5.4, m); out.push(ball(kn, 4.4 * k, M.vang)); bx(add(an, F, 2 * k), [4.6, 2.8, 7], m); } else { l2(H, kn, 5.6, 4.6, m); l2(kn, an, 4.6, 4.2, m); l2(add(an, F, -k), toe, 2.8, 2.4, M.chu); }
      const A = P(lean, sh, sd * 9), [el, hn] = joint(A, P(...hands[i]), 12 * k, add([0, -1, 0], R, sd * .5)); // khuỷu trỏ xuống, cẳng tay gập vào trước
      if (bot) { l2(A, el, 3, 3, M.sat); l2(el, hn, 4, 5, m); out.push(ball(A, 6.4 * k, m), ball(el, 3.6 * k, M.vang)); bx(hn, [4.4, 4.2, 4.4], M.sat); } else { l2(A, el, 4.6, 3.8, m); l2(el, hn, 3.8, 2.8, m); out.push(ball(hn, 3.4 * k, M.vang)); } }
    if (bot) { bx(P(0, hip + 1, 0), [6, 4, 4.6], M.sat); bx(P(lean / 2, hip + 12, 0), [8.6, 7.6, 6.4], m); bx(P(lean / 2 + 6, hip + 13, 0), [3, 3, 1.4], M.sang); l2(P(lean, sh, 0), P(lean, sh + 5, 0), 2.6, 2.6, M.sat); bx(P(lean + 1, sh + 10, 0), [6.2, 5.6, 5.8], m); bx(P(lean + 6.4, sh + 10.4, 0), [4.8, 1.5, 1], M.sang); bx(P(lean, sh + 17, 0), [1, 3, 3.6], M.vang); }
    else { l2(P(0, hip, 0), P(lean, sh - 2, 0), 6.4, 7.2, m); l2(P(lean, sh - 1, -6), P(lean, sh - 1, 6), 4.8, 4.8, m); l2(P(.5, hip + 4, -3), P(.5, hip + 4, 3), 5.8, 5.8, dark); l2(P(5.6, hip + 4, 1), P(8, hip - 5, 2), 1.4, 1.2, dark); // đai và đầu đai buông
      l2(P(lean, sh, 0), P(lean + 1, sh + 6, 0), 3, 3, M.vang); out.push(ball(P(lean + 1.4, sh + 11, 0), 6 * k, M.vang), ball(P(lean - 1.8, sh + 13.4, 0), 6 * k, M.chu), ball(P(lean - 2, sh + 20, 0), 2.6 * k, M.chu)); l2(P(lean + 6.4, sh + 11.4, 0), P(lean + 6.7, sh + 9.8, 0), .8, 1, M.vang); for (const q of [-2.2, 2.2]) out.push(ball(P(lean + 6.8, sh + 12, q), 1 * k, M.chu)); }
    return out;
  }

  /* ---------- bảy bức tượng ---------- */
  const TOP = 24; // mặt bệ
  const plinth = m => [box([0, 4, 0], [31, 4, 19], M.da), box([0, 13, 0], [26, 7, 15], M.da), box([0, 9, 0], [27.4, 1.4, 16.4], m), box([0, 21.6, 0], [29, 2.4, 17.6], M.da)];
  const GLYPH = { W: '10001100011010110101 01010', A: '01110100011111110001 10001', S: '01111100000111000001 11110', D: '11110100011000110001 11110' };
  const keycap = (ch, x, y, z) => { const g = GLYPH[ch].replace(' ', ''), T = -.5; return box([x, y, z], [7, 7, 4.4], (X, Y, Z) => { const dy = Y - y, dz = Z - z, v = dy * C(T) + dz * S(T), n = dz * C(T) - dy * S(T), i = Math.floor((X - x + 3.75) / 1.5), j = Math.floor((3.75 - v) / 1.5); return n > 3 && i >= 0 && i < 5 && j >= 0 && j < 5 && g[j * 5 + i] === '1' ? M.do : M.vang; }, 0, T); };
  const face = (q, R, a, b) => q > R * .5 && q < R * .82 ? b : a; // rãnh lõm trên mặt bánh răng
  const STATUE = {
    cpu: () => [...plinth(M.do), ...body(true, { at: [0, TOP, -2], k: 1.12, hip: 27, m: M.do, feet: [[1, -10], [1, 10]], hands: [[14, 36, -9], [9, 27, 13]] })],
    '2p': () => [...plinth(M.vang), ...[-1, 1].flatMap(d => body(false, { at: [d * 15.5, TOP, 0], hd: -d * Math.PI / 2, k: .86, hip: 28, lean: 3, m: d < 0 ? M.ngoc : M.dong, feet: d < 0 ? [[-13, -5], [9, 4]] : [[9, -4], [-13, 5]], hands: d < 0 ? [[10, 41, -4], [20, 48, 3]] : [[20, 43, -3], [10, 46, 4]] }))],
    net: () => { const c = [0, TOP + 38, 0]; return [...plinth(M.ngoc), cap([0, TOP, 0], [0, TOP + 5, 0], 13, 7, M.vang), cap([0, TOP + 5, 0], [0, TOP + 18, 0], 4, 4, M.vang), cap([0, TOP + 16, 0], [0, TOP + 21, 0], 5, 9, M.vang),
      local(c, 19, (x, y, z) => { y -= c[1]; const a = Math.atan2(x, z), b = Math.asin(clamp(y / 18, -1, 1)), land = S(a * 2 + 1.1) * C(b * 2.4 - .5) + .55 * S(a * 5 + b * 4) + .35 * C(b * 7 - a * 3); return land > .32 ? M.vang : M.ngoc; }, (x, y, z) => Math.hypot(x, y, z) - 18),
      ring(c, 25, 1.4, M.vang, .5, .42), ring(c, 25, 1.4, M.dong, -.6, -.62), ...[[.5, .42, 1.1], [.5, .42, 4.2], [-.6, -.62, 2.4], [-.6, -.62, 5.4]].map(([ry, rx, t]) => { const X = C(t) * 25, q = S(t) * 25, y = -q * S(rx), Z = q * C(rx); return ball([c[0] + X * C(ry) + Z * S(ry), c[1] - y * -1, Z * C(ry) - X * S(ry)], 3.2, M.sang); })]; },
    watch: () => [...plinth(M.sat), ...[-1, 1].flatMap(d => body(true, { at: [d * 16.5, TOP, 0], hd: -d * Math.PI / 2, k: .8, hip: 28, lean: 2, m: d < 0 ? M.sat : M.do, feet: d < 0 ? [[-12, -6], [9, 6]] : [[9, -6], [-12, 6]], hands: d < 0 ? [[4, 34, -11], [17, 43, 2]] : [[17, 43, -2], [4, 34, 11]] })), ball([0, TOP + 34, 1], 3.4, M.sang), ...[0, 1, 2, 3, 4, 5].map(i => cap([0, TOP + 34, 1], [C(i * TAU / 6 + .3) * 9, TOP + 34 + S(i * TAU / 6 + .3) * 9, 3], 1.4, .5, M.sang))],
    train: () => { const arm = (y, a) => cap([0, y, 0], [S(a) * 23, y + 2, C(a) * 23], 3, 1.8, M.go); // mộc nhân: cột gỗ, ba tay, một chân
      return [...plinth(M.go), cap([0, TOP + 2, 0], [0, TOP + 62, 0], 8, 8, (x, y) => [18, 34, 55].some(q => Math.abs(y - TOP - q) < 1.4) ? M.do : M.go), ball([0, TOP + 65, 0], 8.4, M.go), arm(TOP + 50, -.62), arm(TOP + 48, .62), arm(TOP + 38, 0.05), cap([0, TOP + 22, 0], [5, TOP + 16, 17], 3.6, 3.2, M.go), cap([5, TOP + 16, 17], [7, TOP + 3, 15], 3.2, 2.6, M.go),
        ...[-1, 1].map(d => box([d * 23, TOP + 32, -7], [2.4, 32, 2.4], M.go)), ...[58, 12].map(y => box([0, TOP + y, -8], [25, 2, 1.6], M.go))]; },
    keys: () => [...plinth(M.vang), box([0, TOP + 9, -3], [15, 9, 8], M.da), box([0, TOP + 4, -2], [21, 3, 11], M.da), box([0, TOP + 33, -3], [27, 19, 3.4], M.da, 0, -.5), keycap('W', 0, TOP + 43.4, -3.4), keycap('A', -16, TOP + 29.4, 4.2), keycap('S', 0, TOP + 29.4, 4.2), keycap('D', 16, TOP + 29.4, 4.2)],
    opts: () => [...plinth(M.vang), box([-8, TOP + 9, -4], [4, 10, 3], M.da), box([15, TOP + 17, -4], [3, 18, 3], M.da), gear([-8, TOP + 25, 0], 16, 5, 10, 0, (x, y) => face(Math.hypot(x + 8, y - TOP - 25), 16, M.vang, M.dong)), cap([-8, TOP + 25, -4], [-8, TOP + 25, 6], 3.4, 3.4, M.sat), gear([15, TOP + 45, 0], 11, 3.4, 7, 2.2, (x, y) => face(Math.hypot(x - 15, y - TOP - 45), 11, M.dong, M.do)), cap([15, TOP + 45, -4], [15, TOP + 45, 6], 2.4, 2.4, M.sat)]
  };

  /* ---------- hành tinh của từng sàn đấu, cùng id với MAPS trong arena.js ----------
   * Vẽ thẳng từng điểm lên khung 400x225 rồi phóng đôi, nên quay được thật mà vẫn một cỡ điểm ảnh.
   * tex(x, y, z, a): màu bề mặt tại điểm trên cầu đơn vị (y lên, a kinh độ 0..1) trả về [dải màu, sáng thêm, độ phát sáng ban đêm]. ring: vành đai. moons: [cỡ, khoảng cách, tốc độ, dải màu]. */
  const SW = 400, SH = 225, TW = 256, TH = 128, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hash = (x, y, z = 0) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t);
  const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = soft(x - X), v = soft(y - Y), w = soft(z - Z), k = c => mix(mix(hash(X, Y, c), hash(X + 1, Y, c), u), mix(hash(X, Y + 1, c), hash(X + 1, Y + 1, c), u), v); return mix(k(Z), k(Z + 1), w); };
  const fbm = (x, y, z, n = 4) => { let s = 0, a = .5, all = 0; for (; n > 0; n--) { s += a * noise(x, y, z); all += a; x = x * 2 + 17; y = y * 2 + 5; z = z * 2 + 11; a *= .5; } return s / all; };
  const cell = (a, y, cols, rows, shift = 0) => { const v = (y + 1) / 2 * rows, r = Math.floor(v), u = a * cols + (r % 2) * shift; return [((Math.floor(u) % cols) + cols) % cols, r, u - Math.floor(u), v - r]; }; // ô gạch quấn quanh cầu: cột, hàng, vị trí trong ô
  const band = (d, a, b) => d > a && d < b, FACADE = [M.vang, M.ngoc, M.do, M.nuoc, M.kem, M.la, M.hong];
  const PLANET = {
    vo: { size: .92, air: [255, 170, 90], tex: (x, y, z) => { const w = y * 5 + fbm(x * 2, y * 5, z * 2) * 1.6, k = w - Math.floor(w), eye = Math.hypot(x - .62, (y + .22) * 1.5, z - .7); return eye < .2 ? [M.sang, 0, .6] : eye < .3 ? [M.vang, .1, 0] : k < .16 ? [M.vang, .05, 0] : [k < .6 ? M.do : M.go, (fbm(x * 3, y * 14, z * 3) - .5) * .7, 0]; }, // vân gỗ sơn son, mắt bão là cửa sổ trăng
      ring: { a: 1.34, b: 1.86, flat: .26, roll: -.3, c: d => band(d, 1.5, 1.56) || band(d, 1.7, 1.73) ? null : d < 1.5 ? M.do[3] : d > 1.8 ? M.vang[5] : M.vang[4] } },
    pho: { size: 1, air: [255, 120, 170], tex: (x, y, z) => { const n = fbm(x * 2.2 + 3, y * 2.2, z * 2.2), town = noise(x * 5, y * 5, z * 5); return n > .5 && town > .5 && hash(Math.floor(x * 34), Math.floor(y * 34), Math.floor(z * 34)) > .8 ? [M.sang, 0, .75] : n > .5 ? [M.tim, (n - .62) * 1.6, 0] : [M.hong, (n - .5) * 1.4 - .12, 0]; }, moons: [[5, 1.75, .5, M.sang]] }, // đất tím đầy đèn phố, biển hoàng hôn
    ktx: { size: .9, air: [150, 220, 255], tex: (x, y, z) => { const c = fbm(x * 2.4 + 9, y * 4.6, z * 2.4), n = fbm(x * 1.9, y * 1.9 + 4, z * 1.9); return c > .56 ? [M.trang, (c - .6) * 1.4, 0] : n > .53 ? [M.kem, (n - .6) * 1.6, 0] : [M.nuoc, .12, 0]; }, // trời xanh mây trắng, vành đai là dây phơi áo
      ring: { a: 1.4, b: 1.72, flat: .22, roll: .26, c: (d, a) => { const k = a * 26, i = Math.floor(k), f = k - i; return band(d, 1.42, 1.46) ? M.trang[4] : d > 1.46 && f < .62 && (d < 1.62 || band(f, .12, .5)) ? FACADE[i % 7][4] : null; } } },
    server: { size: .96, air: [70, 230, 255], tex: (x, y, z, a) => { const [i, r, u, v] = cell(a, y, 30, 15), wire = u < .13 && hash(i, r) > .36 || v < .15 && hash(i, r, 3) > .3; return u < .2 && v < .24 && hash(i, r, 7) > .72 ? [M.sang, 0, 1] : wire ? [M.dien, .3, .8] : [M.dem, (hash(i, r, 9) - .5) * .3, 0]; }, // bảng mạch phát sáng, vòng dữ liệu
      ring: { a: 1.4, b: 1.66, flat: .3, roll: .4, c: (d, a, t) => { const k = (a + t * .06) * 34; return band(d, 1.5, 1.56) ? null : hash(Math.floor(k), d > 1.53 ? 1 : 2) > .42 && k % 1 < .74 ? M.dien[d > 1.53 ? 4 : 3] : null; } } },
    truong: { size: 1, air: [180, 240, 200], tex: (x, y, z) => { const n = fbm(x * 2, y * 2 + 8, z * 2), p = fbm(x * 4.4 + 5, y * 4.4, z * 4.4), c = fbm(x * 3, y * 7, z * 3 + 6); return c > .64 ? [M.trang, 0, 0] : n < .41 ? [M.nuoc, .1, 0] : n < .44 ? [M.kem, .1, 0] : p > .54 ? [M.phuong, (p - .6) * 2, 0] : [M.la, (p - .4) * 1.4, 0]; }, moons: [[6, 1.6, .6, M.phuong], [3.4, 2, -.4, M.vang]] }, // rừng phượng đỏ xen rừng xanh
    hem: { size: .98, air: [255, 200, 120], tex: (x, y, z, a) => { const [i, r, u, v] = cell(a, y, 20, 11, .5); if (u < .1 || v < .12) return [M.dem, -.1, 0]; const wu = (u * 3) % 1, wv = (v * 2.4) % 1; return band(wu, .3, .75) && band(wv, .3, .75) ? hash(i * 3 + Math.floor(u * 3), r * 3 + Math.floor(v * 2.4)) > .45 ? [M.sang, 0, .9] : [M.dem, .1, 0] : [FACADE[Math.floor(hash(i, r) * 7)], .06, 0]; }, // mỗi ô là một mặt nhà ống
      ring: { a: 1.44, b: 1.62, flat: .24, roll: -.22, c: (d, a, t) => { const k = (a + t * .02) * 22, f = k % 1; return band(d, 1.5, 1.53) ? M.go[3] : Math.hypot((f - .5) * 9, (d - 1.53) * 30) < 2.2 ? Math.floor(k) % 2 ? M.sang[3] : M.do[4] : null; } } },
    may: { size: 1.04, air: [255, 226, 236], tex: (x, y, z) => { const w = fbm(x * 1.6, y * 1.6, z * 1.6) * 3, s = fbm(x * 2 + w, y * 6 + w * .6, z * 2), g = noise(x * 4 + 7, y * 4, z * 4); return g > .8 ? [M.la, .16, 0] : g > .74 ? [M.go, .1, 0] : [s > .55 ? M.trang : s > .45 ? M.may : M.hong, s > .55 ? .1 : .2, 0]; }, // biển mây cuộn, đảo xanh nhô lên
      ring: { a: 1.36, b: 1.78, flat: .2, roll: .16, c: (d, a, t) => { const p = a * TAU, n = noise(C(p) * 7 + t * .2, S(p) * 7, d * 9); return n > .52 ? M.trang[n > .66 ? 5 : 3] : null; } } },
    rong: { size: .96, air: [255, 180, 60], tex: (x, y, z) => { const n = fbm(x * 2, y * 2.4 + 6, z * 2), w = noise(x * 9, y * 30, z * 9); if (n < .5) return w > .74 ? [M.sang, 0, .45] : [M.nuoc, -.12 + (w - .5) * .3, 0]; return n < .52 ? [M.vang, .1, .35] : hash(Math.floor(x * 30), Math.floor(y * 30), Math.floor(z * 30)) > .86 ? [M.sang, 0, .7] : [M.dem, .16 + (n - .6), 0]; }, moons: [[4, 1.7, .4, M.trang]] }, // sông Hàn đêm loang ánh đèn, hai bờ phố
    halong: { size: 1, air: [150, 240, 240], tex: (x, y, z) => { const n = noise(x * 6.4, y * 6.4, z * 6.4) * .7 + noise(x * 13, y * 13, z * 13) * .3, c = fbm(x * 2, y * 5, z * 2 + 3); return n > .7 ? [M.la, .1, 0] : n > .64 ? [M.da, .34, 0] : n > .6 ? [M.trang, 0, 0] : c > .66 ? [M.trang, -.05, 0] : [M.bien, (fbm(x * 9, y * 16, z * 9) - .5) * .8 + .1, 0]; }, moons: [[4, 1.55, .5, M.dong]] }, // biển ngọc rải núi đá vôi viền bọt sóng
    vutru: { size: .96, air: [170, 200, 255], tex: (x, y, z, a) => { const dish = Math.hypot(x - .5, y - .5, z - .7), [i, r, u, v] = cell(a, y, 24, 13, .5); if (dish < .4) return dish > .36 || band(dish, .2, .23) ? [M.sat, -.2, 0] : dish < .08 ? [M.dien, .3, 1] : [M.sat, .1 - dish * .4, 0]; if (Math.abs(y) < .045) return hash(Math.floor(a * 90), 1) > .5 ? [M.dien, .2, .9] : [M.dem, 0, 0]; return u < .07 || v < .09 ? [M.dem, .2, 0] : hash(i, r, 4) > .84 && band(u, .3, .6) && band(v, .3, .6) ? [M.sang, 0, .9] : [M.sat, (hash(i, r) - .5) * .34, 0]; }, sat: 1 } // trạm thép khổng lồ, vệ tinh bay quanh
  };
  const maps = { ids: Object.keys(PLANET), rot: { x: 0, v: 0 }, goal: null, was: 0 }, BALLS = Object.values(PLANET), skins = [];
  function skin(i) { // trải bề mặt ra bảng kinh độ x độ cao, tính một lần
    if (skins[i]) return skins[i]; const n = TW * TH, col = Array(n), up = new Float32Array(n), lamp = new Float32Array(n);
    for (let r = 0, o = 0; r < TH; r++) { const y = (r + .5) / TH * 2 - 1, c = Math.sqrt(1 - y * y); for (let k = 0; k < TW; k++, o++) { const a = (k + .5) / TW; [col[o], up[o], lamp[o]] = BALLS[i].tex(S(a * TAU) * c, y, C(a * TAU) * c, a); } }
    return skins[i] = { col, up, lamp };
  }
  const warmMap = () => { const i = BALLS.findIndex((_, k) => !skins[k] || !lands[k] || lands[k].todo.length); if (i >= 0) skins[i] ? grow(i) : skin(i); return i >= 0; }; // dựng trước một món, trả về false khi đã đủ

  /* ---------- cảnh vật đứng trên mặt hành tinh ----------
   * Mỗi sàn: [khối, cỡ, vĩ độ, kinh độ]. Món đầu ở đỉnh nên lúc nào cũng thấy, các món sau rải quanh thân, quay theo hành tinh. Chân vật ở y = 0. */
  const tube = (c, R, h, m) => local(c, Math.hypot(R, h) + 1, m, (x, y, z) => Math.max(Math.hypot(x, z) - R, Math.abs(y) - h)); // ống đứng
  const roof = (x, y, z, hx, hz, h, m) => local([x, y, z], Math.hypot(hx, hz, h) + 3, m, (X, Y, Z) => { Y -= (Math.abs(X) / hx) ** 3 * 2.6; const k = clamp(Y / h); return Math.max(Math.abs(X) - hx * (1 - .5 * k), Math.abs(Z) - hz * (1 - .75 * k), -Y, Y - h) * .6; }); // mái ngói cong đầu đao
  const windows = (wall, on = .6, gx = 4, gy = 5) => (x, y, z) => { const u = x + z + 200, a = Math.floor(u / gx), b = Math.floor(y / gy); return u - a * gx < gx * .55 && y - b * gy > gy * .4 ? hash(a, b) < on ? M.sang : M.chu : wall; };
  const tower = (x, z, w, h, wall, on = .55) => box([x, h / 2, z], [w, h / 2, w], windows(wall, on, 6, 7));
  const tree = (x, z, k, m) => [cap([x, 0, z], [x + k, 9 * k, z], 1.5 * k, 1.1 * k, M.go), ball([x + k, 13 * k, z], 6 * k, m), ball([x - 4 * k, 11 * k, z + 2 * k], 4.4 * k, m), ball([x + 6 * k, 11 * k, z - 2 * k], 4.6 * k, m)];
  const pine = (x, y, z, k) => [cap([x, y, z], [x, y + 4 * k, z], 1, 1, M.go), cap([x, y + 4 * k, z], [x, y + 13 * k, z], 4.4 * k, .6, M.la)];
  const lamp = (x, z, h) => [cap([x, 0, z], [x, h, z], 1.4, 1.2, M.do), cap([x, h, z], [x + 6, h, z], 1, 1, M.do), ball([x + 6, h - 5, z], 3.8, M.sang)];
  const gate = (y, k) => [...[-1, 1].map(d => cap([d * 9 * k, y, 0], [d * 8 * k, y + 19 * k, 0], 1.7 * k, 1.5 * k, M.do)), box([0, y + 14 * k, 0], [10 * k, 1.2 * k, 1.4 * k], M.do), roof(0, y + 19 * k, 0, 15 * k, 4 * k, 5 * k, M.do)];
  const house = (x, z, w, h, m) => [box([x, h / 2, z], [w, h / 2, 8], (X, Y, Z) => { const v = Y % 13, u = Math.abs(X - x); return Math.abs(Z - z) > 6 && u < w * .55 && v > 3 && v < 10 ? Y < 13 ? M.chu : M.sang : m; }), box([x, h, z], [w + .8, 1.3, 9], M.trang), ...(h > 30 ? [box([x, 14, z + 9], [w, 1, 2.4], M.trang), box([x, 27, z + 9], [w, 1, 2.4], M.trang)] : [])]; // nhà ống
  const stripes = (x, y, z, R) => local([x, y, z], R + 7, (X, Y, Z) => Math.floor((Math.atan2(X - x, Z - z) / TAU + 1) * 10) % 2 ? M.do : M.trang, (X, Y, Z) => Math.max(Math.hypot(X, Z) - (R - Y * 1.7), -Y, Y - 6) * .5); // dù sọc
  const cart = [box([0, 7, 0], [9, 4, 4.4], (x, y) => y > 7.6 && y < 10.4 ? M.sang : M.nuoc), ...[-6, 6].map(x => ball([x, 2.4, 4], 2.6, M.chu)), cap([0, 10, 0], [0, 23, 0], .9, .9, M.trang), stripes(0, 20, 0, 13)];
  const tank = (x, z, h) => [...[-4, 4].flatMap(a => [-4, 4].map(b => cap([x + a, 0, z + b], [x + a, h, z + b], 1.1, 1.1, M.da))), box([x, h, z], [7, 1.2, 7], M.da), tube([x, h + 9, z], 6.6, 8, (X, Y) => Math.abs(Y - h - 9) < 1.2 ? M.nuoc : M.trang), ball([x, h + 16, z], 5, M.trang)];
  const line = [...[-22, 22].map(x => cap([x, 0, 0], [x, 21, 0], 1.3, 1.2, M.go)), cap([-22, 20, 0], [22, 20, 0], .8, .8, M.trang), ...[[-15, M.do], [-5, M.nuoc], [5, M.vang], [15, M.ngoc]].map(([x, m]) => box([x, 13.5, 0], [4, 6, 1.6], m))]; // dây phơi
  const rack = (x, z, h) => box([x, h / 2, z], [7.4, h / 2, 7.4], (X, y, Z) => { const b = Math.floor(y / 6), v = y - b * 6, a = Math.floor((X + Z + 90) / 3), q = hash(a, b); return v < 1.2 ? M.sat : v > 2 && v < 4.6 && q < .62 ? q < .34 ? M.dien : q < .5 ? M.la : M.sang : M.dem; });
  const puff = (x, y, z, r) => [ball([x, y, z], r, M.trang), ball([x - r, y - r * .25, z + 1], r * .7, M.trang), ball([x + r, y - r * .2, z - 1], r * .75, M.trang)];
  const isle = (y, k) => [local([0, y, 0], 24 * k, M.da, (X, Y, Z) => { const u = clamp((Y / k + 14) / 16); return Math.max(Math.hypot(X, Z) - (2 + 18 * Math.sqrt(u)) * k - S(Math.atan2(Z, X) * 5) * k, Y - 2 * k, -14 * k - Y) * .55; }), local([0, y + 3 * k, 0], 23 * k, M.la, (X, Y, Z) => Math.max(Math.hypot(X, Z) - 21 * k - S(Math.atan2(Z, X) * 5) * k, Math.abs(Y) - 1.9 * k) * .7)]; // đảo bay
  const rock = (x, z, h, w) => [cap([x, 0, z], [x, h, z], w, w * .6, (X, y, Z) => y > h - 2 + S(X * 1.3 + Z) * 3 || S(X * .8 + y * .5) > .8 ? M.la : M.voi), cap([x + w * .7, 0, z + 2], [x + w * .6, h * .55, z + 2], w * .7, w * .42, (X, y) => y > h * .5 ? M.la : M.voi)]; // núi đá vôi
  const sail = (x, y, z, h, w) => local([x, y, z], h + w, (X, Y) => (Y - y + 40) % 5 < 1.2 ? M.dong : M.do, (X, Y, Z) => Math.max(Math.abs(X + Y * .12) - w * (1 - .035 * Y), Math.abs(Y) - h, Math.abs(Z) - 1.2) * .7);
  const junk = (x, z) => [cap([x - 10, 3, z], [x + 10, 3, z], 3.4, 3.8, M.go), box([x + 11, 8, z], [3.4, 3, 3], M.go), cap([x - 3, 4, z], [x - 3, 31, z], .9, .8, M.go), cap([x + 6, 4, z], [x + 6, 24, z], .8, .7, M.go), sail(x - 4, 19, z, 10, 6.4), sail(x + 6, 16, z, 7, 4.4)]; // thuyền buồm nâu
  const wheelOf = (y, R) => [ring([0, y, 0], R, 1.5, M.hong, 0, Math.PI / 2), ...[0, 1, 2, 3].map(k => cap([C(k * .785) * -R, y + S(k * .785) * -R, 0], [C(k * .785) * R, y + S(k * .785) * R, 0], .7, .7, M.trang)), ...Array.from({ length: 8 }, (_, k) => ball([C(k * .785) * R, y + S(k * .785) * R, 0], 2.6, k % 2 ? M.sang : M.dien)), ...[-1, 1].map(d => cap([d * R * .7, 0, 0], [0, y, 0], 1.5, 1.3, M.trang))]; // vòng quay Mặt Trời
  const dome = (x, z, r) => ball([x, 0, z], r, (X, Y) => Y < 2 ? M.vang : Math.floor((Math.atan2(X - x, 1) + 4) * 3) % 3 ? M.dien : M.sat);
  const solar = [cap([0, 0, 0], [0, 12, 0], 1.4, 1.2, M.sat), box([0, 14, 0], [15, 1.4, 7], (x, y, z) => (x + 90) % 5 < 1 || Math.abs(z) < .6 ? M.trang : M.nuoc, 0, .6)];
  const dish = [cap([0, 0, 0], [0, 11, 0], 2.4, 1.4, M.sat), local([0, 17, 0], 13, M.trang, (x, y, z) => Math.max(Math.abs(Math.hypot(x, y + 3, z) - 11) - 1.3, -y - 6 + 0, y + 3) * .8, 0, -.7), ball([0, 21, 3], 1.8, M.sang)];
  const rocket = [cap([0, 9, 0], [0, 27, 0], 5, 4.4, (x, y) => Math.abs(y - 22) < 2 ? M.nuoc : M.trang), cap([0, 28, 0], [0, 37, 0], 4.2, .8, M.do), ...[0, 1, 2].map(k => cap([S(k * 2.1) * 4, 9, C(k * 2.1) * 4], [S(k * 2.1) * 9, 0, C(k * 2.1) * 9], 1.8, 1.4, M.do)), cap([0, 3, 0], [0, 5, 0], 3, 3, M.sat)];
  const LAND = {
    vo: () => [[[box([0, 2, 0], [27, 2, 17], M.da), box([0, 14, 0], [20, 10, 10], (x, y, z) => Math.abs(z) > 8 ? Math.hypot(x, y - 14) < 6.5 ? M.sang : Math.abs(x) > 15 ? M.do : M.kem : M.kem), roof(0, 24, 0, 28, 17, 11, M.do), box([0, 38, 0], [12, 5, 6], (x, y, z) => Math.abs(x + z + 60) % 6 < 2.6 ? M.sang : M.kem), roof(0, 43, 0, 18, 11, 11, M.do), cap([0, 53, 0], [0, 60, 0], 1.8, .9, M.vang), ...[-1, 1].flatMap(d => [-1, 1].map(e => cap([d * 18, 3, e * 12], [d * 18, 23, e * 12], 1.8, 1.8, M.do)))], .56, 90, 0], // chánh điện hai tầng mái
      ...[20, 92, 164, 236, 308].map((a, i) => [i % 2 ? [...lamp(-4, 0, 22), ...lamp(10, 0, 17)] : tree(0, 0, 1.5, M.hoa), .56, 34 - i % 2 * 16, a]), [gate(0, 1.3), .6, 14, 56], [gate(0, 1.3), .6, 10, 200]], // hoa đào, đèn lồng, cổng
    pho: () => [[[tower(-19, -4, 6, 34, M.do), tower(-8, 4, 5.6, 54, M.sat), tower(4, -6, 5, 38, M.tim), tower(13, 5, 5, 64, M.nuoc), tower(22, -4, 4.8, 42, M.hong), cap([13, 64, 5], [13, 76, 5], 1, .7, M.sat), ball([13, 77, 5], 1.6, M.sang), box([-8, 60, 4], [9, 5, 1.6], (x, y) => Math.abs(y - 60) < 2.6 && (x + 90) % 5 < 3 ? M.sang : M.do), tower(-14, 14, 4.6, 18, M.dong), tower(4, 14, 5, 22, M.go)], .54, 90, 0], // cao ốc, bảng đèn trên nóc
      ...[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => [[tower(-6, 0, 5, 22 + hash(i, 1) * 16, FACADE[i % 7]), tower(6, 3, 5, 14 + hash(i, 2) * 26, FACADE[(i + 3) % 7]), tower(1, -9, 4, 12 + hash(i, 3) * 14, M.sat)], .48, i % 2 ? 40 : 8, a])],
    ktx: () => [[[box([0, 9, 0], [27, 9, 16], windows(M.kem, .5, 6, 7)), box([0, 18, 0], [28.4, 1.6, 17.4], M.trang), box([-16, 26, -6], [8, 7, 7], (x, y, z) => z > 0 && Math.abs(x + 16) < 3.4 && y < 30 ? M.chu : M.kem), box([-16, 34, -6], [9.4, 1.4, 8.4], M.do), ...tank(12, -6, 14).map(p => ({ ...p, a: [p.a[0], p.a[1] + 18, p.a[2]], b: [p.b[0], p.b[1] + 18, p.b[2]], m: typeof p.m === 'function' ? (x, y, z) => p.m(x, y - 18, z) : p.m, d: (x, y, z) => p.d(x, y - 18, z) })),
      ...[-24, 24].map(x => cap([x, 18, 12], [x, 36, 12], 1.2, 1.2, M.go)), cap([-24, 35, 12], [24, 35, 12], .8, .8, M.trang), ...[[-16, M.do], [-5, M.nuoc], [6, M.vang], [17, M.ngoc]].map(([x, m]) => box([x, 29, 12], [4, 5.6, 1.4], m))], .56, 90, 0], // toà ký túc xá: bồn nước, dây phơi trên sân thượng
      ...[10, 130, 250].map(a => [line, .5, 26, a]), ...[70, 190, 310].map(a => [tank(0, 0, 10), .6, 12, a]), [[cap([0, 0, 0], [0, 24, 0], 1.6, 1.4, M.sat), box([0, 28, 1], [10, 7, 1.2], (x, y) => Math.abs(x) < 4 && Math.abs(y - 27) < 3 ? M.do : M.trang), ring([0, 23, 6], 4, 1, M.do)], .6, 46, 95], [[box([0, 7, 0], [12, 7, 9], windows(M.kem, .5, 6, 7)), box([0, 14, 0], [13, 1.4, 10], M.do)], .55, 44, 215]], // bồn nước, cột bóng rổ
    server: () => [[[tube([0, 4, 0], 20, 4, M.sat), cap([0, 8, 0], [0, 58, 0], 6, 6, (x, y) => y % 9 < 5 ? M.dien : M.trang), ring([0, 20, 0], 11, 1.8, M.sat), ring([0, 46, 0], 11, 1.8, M.sat), tube([0, 60, 0], 12, 3, M.sat), ball([0, 68, 0], 7, M.dien), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => rack(a * 16, b * 10, 34))], .56, 90, 0], // lõi AI giữa bốn tủ máy
      ...[0, 60, 120, 180, 240, 300].map((a, i) => [[rack(-8, 0, 26 + i % 3 * 6), rack(8, 0, 32 - i % 2 * 8)], .48, i % 2 ? 38 : 8, a])],
    truong: () => [[[box([5, 14, -6], [22, 14, 7], windows(M.nuoc, .3, 6, 9)), box([-15, 27, -10], [9, 27, 7], windows(M.trang, .3, 6, 9)), ...[-1, 1].map(d => box([d * 17, 8, 14], [3, 8, 3], M.trang)), box([0, 18, 14], [21, 3.4, 2], (x, y) => Math.abs(y - 18) < 1.4 && (x + 90) % 4 < 2.8 ? M.trang : M.nuoc), cap([-22, 0, 8], [-22, 44, 8], 1.1, .9, M.trang), box([-15, 38, 8], [6.4, 4.6, 1.2], (x, y) => Math.hypot(x + 15, y - 38) < 2.4 ? M.vang : M.do)], .56, 90, 0], // toà nhà xanh và cao ốc UIT, bảng tên, cột cờ
      ...[0, 50, 100, 150, 200, 250, 300].map((a, i) => [tree(0, 0, i % 2 ? 1.5 : 1.8, i % 3 === 2 ? M.la : M.phuong), .54, [40, 14, 30][i % 3], a]), [[box([0, 8, 0], [13, 8, 6], windows(M.nuoc, .3, 6, 9)), box([0, 17, 0], [14, 1.4, 7], M.trang)], .5, -4, 74]], // hàng phượng
    hem: () => [[[...house(-20, -4, 7, 40, M.vang), ...house(-5, -6, 7, 60, M.ngoc), ...house(10, -4, 7, 32, M.hong), ...house(23, -6, 5, 50, M.nuoc), box([7, 7.6, 14], [8, 4, 3.8], (x, y) => y > 8 && y < 10.8 ? M.sang : M.nuoc), cap([7, 11, 13], [7, 22, 13], .9, .9, M.trang), stripes(7, 19, 13, 12), cap([-14, 0, 13], [-14, 46, 13], 1.3, 1.1, M.da), cap([-20, 42, 13], [-8, 42, 13], 1, 1, M.go), cap([-14, 42, 13], [23, 48, 2], .6, .6, M.chu)], .56, 90, 0], // dãy nhà ống, xe bánh mì, cột điện
      ...[0, 48, 96, 144, 192, 240, 288].map((a, i) => i % 3 === 1 ? [cart, .56, 12, a] : [[...house(-6, 0, 6, 24 + i * 3, FACADE[i % 7]), ...house(7, 0, 6, 40 - i * 3, FACADE[(i + 2) % 7])], .44, i % 2 ? 38 : 16, a])],
    may: () => [[[...isle(26, 1.15), ...gate(30, 1.35), ...pine(16, 30, -5, 1.3), ...pine(-17, 30, -6, 1.1), box([10, 15, 17], [2.6, 14, 1.6], (x, y) => S(x * 3 + y) > .4 ? M.trang : M.nuoc), ...puff(-12, 5, 6, 8), ...puff(12, 5, 2, 8.5), ...puff(0, 6, -10, 8), ...puff(24, 34, 0, 4)], .56, 90, 0], // cổng trời trên đảo bay, thác đổ xuống mây
      ...[0, 60, 120, 180, 240, 300].map((a, i) => i % 2 ? [[...isle(20, .8), ...pine(-5, 22, 0, 1), ...pine(5, 22, 3, .8)], .5, 30, a] : [puff(0, 7, 0, 10), .6, 12, a]), [puff(0, 7, 0, 9), .6, 48, 80], [puff(0, 7, 0, 9), .6, 50, 260]],
    rong: () => { const at = u => [-31 + u * 46, 27 + S(u * 7.6 + .2) * 13, 0], L = 24, [hx, hy] = at(1);
      return [[[box([0, 10, 0], [36, 2, 9], M.trang), ...[-9, 9].map(z => box([0, 13.4, z], [36, 1.4, .9], M.voi)), ...[-27, -9, 9, 27].map(x => cap([x, 0, 0], [x, 10, 0], 3, 3.8, M.voi)), ...Array.from({ length: L }, (_, i) => cap(at(i / L), at((i + 1) / L), 3.2 + i * .16, 3.3 + i * .16, i % 2 ? M.vang : M.dong)), ...Array.from({ length: 8 }, (_, i) => { const [x, y] = at((i + .5) / 8); return cap([x, y + 3, 0], [x - 2, y + 9 + i * .3, 0], 1.8, .5, M.phuong); }), cap([hx, hy, 0], [hx + 6, hy + 7, 0], 7.4, 8, M.vang), cap([hx + 8, hy + 9, 0], [hx + 19, hy + 9, 0], 5.6, 3.8, M.vang), cap([hx + 8, hy + 2, 0], [hx + 17, hy, 0], 3, 2, M.dong),
        ...[-1, 1].flatMap(d => [cap([hx + 4, hy + 13, d * 4], [hx - 9, hy + 25, d * 7], 2.4, 1, M.kem), ball([hx + 11, hy + 13, d * 5], 2.4, M.chu), cap([hx + 1, hy + 6, d * 6], [hx - 10, hy + 9, d * 10], 3, 1, M.phuong)]), cap([hx + 19, hy + 4, 0], [hx + 28, hy + 1, 0], 1.6, 4.6, M.sang)], .62, 90, 0], // cầu Rồng: thân uốn trên mặt cầu, đầu phun lửa
        [wheelOf(19, 15), .6, 24, 40], [wheelOf(19, 15), .6, 18, 220], ...[100, 160, 280, 340].map((a, i) => [[tower(-6, 0, 5, 26 + i * 5, FACADE[(i * 2 + 1) % 7]), tower(6, 2, 5, 40 - i * 5, M.sat)], .46, i % 2 ? 36 : 10, a])]; },
    halong: () => [[[...rock(-19, -4, 40, 9), ...rock(2, -9, 60, 9), ...rock(20, -4, 32, 7.4), ...junk(0, 13)], .56, 90, 0], // cụm núi đá vôi, thuyền buồm
      ...[0, 52, 104, 156, 208, 260, 312].map((a, i) => i % 3 === 1 ? [junk(0, 0), .62, 16, a] : [[...rock(-5, 0, 26 + i * 2, 7), ...rock(9, 3, 16 + i % 2 * 8, 5)], .54, i % 2 ? 40 : 14, a])],
    vutru: () => [[[tube([0, 4, 0], 19, 4, (x, y, z) => y > 3 && y < 6 && (Math.atan2(x, z) * 8 + 90) % 2 < 1 ? M.sang : M.sat), cap([0, 8, 0], [0, 40, 0], 6.4, 5.4, (x, y) => Math.abs(y - 24) < 1.4 ? M.vang : M.trang), ring([0, 28, 0], 17, 2.6, (x, y, z) => (Math.atan2(x, z) * 6 + 90) % 2 < .8 ? M.sang : M.sat), ...[0, 1, 2].map(k => cap([S(k * 1.047) * -16, 28, C(k * 1.047) * -16], [S(k * 1.047) * 16, 28, C(k * 1.047) * 16], 1, 1, M.sat)), ball([0, 44, 0], 7, (x, y) => Math.abs(y - 44) < 2 ? M.dien : M.trang), cap([0, 50, 0], [0, 66, 0], 1.3, .8, M.sat), ball([0, 67, 0], 1.8, M.sang), ...[-1, 1].flatMap(d => [cap([d * 5, 40, 0], [d * 16, 40, 0], 1.1, 1.1, M.sat), box([d * 21, 40, 0], [6, 9, 1.4], (x, y) => (x + 90) % 4 < 1 || y % 5 < 1 ? M.trang : M.nuoc)])], .56, 90, 0], // trạm có vành xoay và hai cánh pin
      [rocket, .62, 22, 0], [rocket, .62, 14, 185], ...[60, 235].map(a => [dish, .62, 34, a]), ...[125, 300].map(a => [solar, .56, 18, a]), [[dome(-7, 0, 9), dome(8, 2, 7)], .56, 44, 95], [[dome(0, 0, 10), dome(12, 0, 6)], .56, 40, 275]]
  };
  const RAD = 47, PITCH = .42, ROLL = .14, LX = -.56, LY = .5, LZ = .66, cP = C(PITCH), sP = S(PITCH), cR = C(ROLL), sR = S(ROLL); // cỡ chuẩn của hành tinh; trục ngả về phía người xem để thấy chân công trình
  function voxels([prims, s, lat, lon], out) { // cắt khối thành lớp vỏ điểm, đặt lên cầu. Mỗi điểm: vị trí, pháp tuyến, dải màu, độ khuất
    const h = .72 / s, a = lat * Math.PI / 180, b = lon * Math.PI / 180, G = [C(a) * S(b), S(a), C(a) * C(b)], ul = Math.hypot(G[0], G[1] + 1.5, G[2]), U = [G[0] / ul, (G[1] + 1.5) / ul, G[2] / ul], E = [C(b), 0, -S(b)], N = [U[1] * E[2] - U[2] * E[1], U[2] * E[0] - U[0] * E[2], U[0] * E[1] - U[1] * E[0]].map(v => -v), F = lat === 90 ? [0, 0, 1] : N.map(v => -v);
    const lo = [0, 1, 2].map(k => Math.min(...prims.map(p => Math.min(p.a[k], p.b[k]) - p.r))), hi = [0, 1, 2].map(k => Math.max(...prims.map(p => Math.max(p.a[k], p.b[k]) + p.r))); lo[1] = -13 / s; // ngả bớt về phía đỉnh, để vật ở mặt trước vẫn thấy dáng đứng thay vì chỉ thấy nóc
    const D = (x, y, z, list = prims) => { let d = 1e9; for (const p of list) { const q = p.d(x, Math.max(y, .5), z); if (q < d) { d = q; top = p; } } return d; }; let top = null; // dưới y = 0 kéo dài chân xuống cho khỏi hở mặt cầu
    for (let y = lo[1]; y <= hi[1]; y += h) for (let z = lo[2]; z <= hi[2]; z += h) { const near = prims.filter(p => z > Math.min(p.a[2], p.b[2]) - p.r && z < Math.max(p.a[2], p.b[2]) + p.r && Math.max(y, .5) > Math.min(p.a[1], p.b[1]) - p.r && Math.max(y, .5) < Math.max(p.a[1], p.b[1]) + p.r); if (near.length) for (let x = lo[0]; x <= hi[0]; x += h) { // mỗi hàng chỉ xét khối chạm tới hàng đó
      const d = D(x, y, z, near); if (d > 0) { x += Math.floor(d * .5 / h) * h; continue; } if (d < -h) continue; const p = top, P = [0, 1, 2].map(k => G[k] * (RAD - 1.5) + U[k] * y * s + E[k] * x * s + F[k] * z * s); if (Math.hypot(...P) < RAD - .5) continue;
      const e = .4, n1 = D(x + e, y - e, z - e), n2 = D(x - e, y - e, z + e), n3 = D(x - e, y + e, z - e), n4 = D(x + e, y + e, z + e), nx = n1 - n2 - n3 + n4, ny = n3 + n4 - n1 - n2, nz = n2 + n4 - n1 - n3, l = Math.hypot(nx, ny, nz) || 1, ao = clamp(D(x + nx / l * 4, y + ny / l * 4, z + nz / l * 4) / 4);
      const c = typeof p.m === 'function' ? p.m(x, y, z) : p.m; out.q.push(...P.map(v => v / RAD), ...[0, 1, 2].map(k => (U[k] * ny + E[k] * nx + F[k] * nz) / l), .5 + .5 * ao); out.c.push(c);
    } }
  }
  const lands = []; // mỗi lần gọi grow dựng thêm một món của hành tinh i, trả về true khi đủ
  const grow = i => { const o = lands[i] || (lands[i] = { q: [], c: [], todo: Object.values(LAND)[i]() }); if (o.todo.length) { voxels(o.todo.shift(), o); if (!o.todo.length) o.q = Float32Array.from(o.q); } return !o.todo.length; };
  const land = i => { while (!grow(i)); return lands[i]; };
  const zb = new Float32Array(SW * SH); let sky = null, im = null, px = null, pic = null;
  const dot = (x, y, c, k = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= SW || y >= SH) return; const o = (y * SW + x) * 4; px[o] += (c[0] - px[o]) * k; px[o + 1] += (c[1] - px[o + 1]) * k; px[o + 2] += (c[2] - px[o + 2]) * k; };
  function space0() { // nền vũ trụ: tinh vân chấm Bayer, vẽ một lần
    im = new ImageData(SW, SH); px = im.data; pic = mk(SW, SH);
    for (let y = 0, o = 0; y < SH; y++) for (let x = 0; x < SW; x++, o += 4) { const X = (x >> 1) / 46, Y = (y >> 1) / 46, w = fbm(X, Y, 2, 3), n = clamp((fbm(X + w * 1.6, Y + w, 7) - .42) * 3.4), m = clamp((fbm(X * 1.3 + 9, Y * 1.3, 4) - .48) * 4), b = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * 11, q = v => Math.round((v + b) / 11) * 11; px[o] = q(12 + n * 58 + m * 14); px[o + 1] = q(9 + n * 16 + m * 34); px[o + 2] = q(30 + n * 66 + m * 60); px[o + 3] = 255; }
    sky = px.slice();
  }
  const put = (x, y, z, c, k = 1) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < SW && y < SH && z > zb[y * SW + x]) dot(x, y, c.map(v => v * k)); }; // chấm một điểm nếu không bị che
  function belt(p, cx, cy, r, now, dim) {
    const q = p.ring; if (!q) return; const R = Math.min(r * q.b, 460), c = C(q.roll), s = S(q.roll), up = Math.sqrt(1 - q.flat ** 2);
    for (let j = Math.max(-Math.ceil(R), -Math.ceil(cy)); j <= R && cy + j < SH; j++) for (let k = Math.max(-Math.ceil(R), -cx); k <= R && cx + k < SW; k++) { const x = (k * c - j * s) / r, y = (k * s + j * c) / r / q.flat; const d = Math.hypot(x, y); if (d < q.a || d > q.b) continue; const a = Math.atan2(y, x) / TAU + .5;
      const v = q.c(d, a, now); if (v) put(cx + k, cy + j, y * up * r, v, dim * (y > 0 || Math.abs(x) > .9 || x < -.2 ? 1 : .45)); }
  }
  function moons(p, cx, cy, r, now, dim) {
    for (const [m, far, sp, ramp] of p.moons || []) { const a = now * sp + far * 9, z = S(a), R = Math.max(1.5, m * r / 46), X = cx + C(a) * far * r, Y = cy + z * far * r * .24 - C(a) * r * .3; for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) { const e = (j * j + k * k) / R / R; if (e <= 1) put(X + k, Y + j, z * far * r, ramp[clamp(Math.floor(.6 + Math.max(0, (LX * k - LY * j) / R + LZ * Math.sqrt(1 - e)) * 5), 0, 5)], dim); } }
    if (p.sat) { const a = now * .45, z = S(a), k = Math.max(.35, r / 46), X = cx + C(a) * r * 1.6, Y = cy + z * r * .4 - C(a) * r * .3; for (let j = -4 * k; j <= 4 * k; j++) for (let e = -13 * k; e <= 13 * k; e++) { const u = Math.abs(e / k), v = Math.abs(j / k), c = u < 3.4 ? M.trang[j < 0 ? 5 : 3] : u > 5 && v < 3.6 ? (u | 0) % 3 ? M.nuoc[3] : M.nuoc[4] : v < .8 ? M.sat[4] : null; if (c) put(X + e, Y + j, z * r * 1.6, c, dim); } }
  }
  function orb(i, cx, cy, r, now, dim = 1) { // một hành tinh: quả cầu, công trình, rồi vành đai và vệ tinh; zb giữ độ sâu để che nhau đúng
    const p = BALLS[i], t = skin(i), sp = now * .035 + i * .37, K = [0, 0, 0], haze = Math.max(2, r * .09), lim = r + haze, B = Math.ceil(r * 2.2), x0 = Math.max(0, cx - B), x1 = Math.min(SW, cx + B); cy = Math.round(cy);
    for (let y = Math.max(0, cy - B); y < Math.min(SH, cy + B); y++) zb.fill(-1e9, y * SW + x0, y * SW + x1);
    for (let j = Math.max(-Math.ceil(lim), -cy); j <= lim && cy + j < SH; j++) for (let k = Math.max(-Math.ceil(lim), -cx); k <= lim && cx + k < SW; k++) {
      const nx = k / r, ny = -j / r, e = nx * nx + ny * ny, b = BAYER[((cy + j) & 3) * 4 + ((cx + k) & 3)] / 16;
      if (e >= 1) { const d = (Math.sqrt(e) - 1) * r / haze; if (d < 1 && b < (1 - d) * clamp(.55 + LX * nx + LY * ny)) dot(cx + k, cy + j, p.air, .5 * dim); continue; }
      const nz = Math.sqrt(1 - e), X = nx * cR - ny * sR, H = nx * sR + ny * cR, Y = H * cP + nz * sP, a = Math.atan2(X, nz * cP - H * sP) / TAU + sp, o = clamp((Y + 1) / 2 * TH | 0, 0, TH - 1) * TW + ((a - Math.floor(a)) * TW | 0), lit = Math.max(0, LX * nx + LY * ny + LZ * nz), glow = t.lamp[o], rim = (1 - nz) ** 3 * lit * .75;
      const c = t.col[o][clamp(Math.floor(Math.max(glow, .04 + .94 * lit ** .85 + t.up[o] * (.2 + .8 * lit)) * 5.2 + (b - .5) * .7 + .25), 0, 5)], sh = dim * (glow ? 1 : .5 + .5 * clamp(lit * 3)); for (let q = 0; q < 3; q++) K[q] = mix(c[q], p.air[q], rim) * sh; dot(cx + k, cy + j, K); zb[(cy + j) * SW + cx + k] = nz * r;
    }
    const cs = C(sp * TAU), sn = S(sp * TAU), w = Math.ceil(.72 * r / RAD + .1), { q: V, c: ink } = land(i), step = Math.max(1, Math.floor((RAD / r) ** 2 * .9)), mark = [];
    for (let n = 0, m = 0; n < ink.length; n += step, m = n * 7) {
      const vx = V[m], vy = V[m + 1], vz = V[m + 2], az = vz * cs + vx * sn, z = (vy * sP + az * cP) * r; if (z < -r * .6) continue; const ax = vx * cs - vz * sn, H = vy * cP - az * sP, x = Math.floor(cx + (ax * cR + H * sR) * r), y = Math.floor(cy - (H * cR - ax * sR) * r); if (x <= -w || y <= -w || x >= SW || y >= SH || w === 1 && z <= zb[y * SW + x]) continue;
      const nx = V[m + 3], ny = V[m + 4], nz = V[m + 5], bx = nx * cs - nz * sn, bz = nz * cs + nx * sn, I = ny * cP - bz * sP, l = Math.max(0, LX * (bx * cR + I * sR) + LY * (I * cR - bx * sR) + LZ * (ny * sP + bz * cP)), day = clamp(.75 + (LX * (x - cx) - LY * (y - cy) + LZ * z) / r, .3, 1), ramp = ink[n], hot = ramp === M.sang || ramp === M.dien, c = ramp[Math.min(5, Math.floor((hot ? .5 + .4 * l : (.16 + .84 * l) * V[m + 6] * day) * 5.6 + .3))], sh = dim * (hot ? 1 : .55 + .45 * day);
      for (let f = Math.max(0, y); f < Math.min(SH, y + w); f++) for (let e = Math.max(0, x); e < Math.min(SW, x + w); e++) { const o = f * SW + e; if (z <= zb[o]) continue; zb[o] = z; o4(o, c, sh); if (w < 3 && r > 14) mark.push(o); } // sát quá thì đang lao tới, nhỏ quá thì rối, khỏi kẻ viền
    }
    for (const o of mark) { const e = zb[o] - r * .12, x = o % SW; if (x && zb[o - 1] < e) o4(o - 1, INK, 1); if (x < SW - 1 && zb[o + 1] < e) o4(o + 1, INK, 1); if (o >= SW && zb[o - SW] < e) o4(o - SW, INK, 1); if (o < SW * (SH - 1) && zb[o + SW] < e) o4(o + SW, INK, 1); } // viền tối quanh công trình cho tách khỏi nền trời
    belt(p, cx, cy, r, now, dim); moons(p, cx, cy, r, now, dim);
  }
  const INK = [14, 10, 20], o4 = (o, c, k) => { px[o *= 4] = c[0] * k; px[o + 1] = c[1] * k; px[o + 2] = c[2] * k; };
  let drew = 0; // lần vẽ gần nhất: đang xoay thì tối đa 72 hình/giây, đứng yên thì 30 vì hành tinh tự quay rất chậm
  const show = (g, fresh = true) => { if (fresh) pic.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(pic, 0, 0, SW * 2, SH * 2); };

  /* bệ xoay: danh sách tượng, ảnh đã dựng và vị trí đang xoay */
  const AW = 92, AH = 112, YAWS = 6, YAW = .8; // khổ tượng; mỗi tượng có 13 góc xoay
  const wheel = make => { const ids = Object.keys(make), todo = []; for (let q = 0; q <= YAWS; q++) for (let i = 0; i < ids.length; i++) { todo.push([i, q]); if (q) todo.push([i, -q]); } return { ids, make, todo, prims: {}, sprites: {}, rot: { x: 0, v: 0 }, goal: null, was: 0 }; };
  const modes = wheel(STATUE);

  /* ---------- chiếu khối xuống lưới pixel ---------- */
  function sprite(w, i, q) {
    const key = i * 100 + q; if (w.sprites[key]) return w.sprites[key];
    const list = w.prims[i] || (w.prims[i] = w.make[w.ids[i]]()), a = q / YAWS * YAW, c = C(a), s = S(a), im = new ImageData(AW, AH), dep = new Float32Array(AW * AH).fill(-99);
    const pj = list.map(p => { const [ax, bx] = [p.a, p.b].map(v => v[0] * c + v[2] * s), dx = bx - ax, dy = p.b[1] - p.a[1]; return { p, ax, ay: p.a[1], dx, dy, L: dx * dx + dy * dy || 1, r: p.r + .6, z: Math.max(p.a[2] * c - p.a[0] * s, p.b[2] * c - p.b[0] * s) + p.r }; }), near = []; // bóng của từng khối trên lưới: điểm nào chỉ tính khối phủ lên điểm đó
    const dist = (X, y, Z) => { const x = X * c - Z * s, z = X * s + Z * c; let b = 1e9; hit = null; for (const p of near) { const d = p.d(x, y, z); if (d < b) { b = d; hit = p; } } return b; };
    let hit = null;
    for (let j = 0; j < AH; j++) for (let k = 0; k < AW; k++) {
      const X = k - AW / 2 + .5, y = AH - 3.5 - j; let Z = -44; near.length = 0; for (const o of pj) { const u = clamp(((X - o.ax) * o.dx + (y - o.ay) * o.dy) / o.L), a = X - o.ax - o.dx * u, b = y - o.ay - o.dy * u; if (a * a + b * b < o.r * o.r) { near.push(o.p); if (o.z > Z) Z = o.z; } } if (!near.length) continue;
      let d = 9; for (let n = 0; n < 60 && Z > -44; n++) { d = dist(X, y, Z); if (d < .06) break; Z -= Math.max(.06, d * .9); } if (d > .3) continue;
      const p = hit, x = X * c - Z * s, z = X * s + Z * c, r = typeof p.m === 'function' ? p.m(x, y, z) : p.m, e = .35, n1 = dist(X + e, y - e, Z - e), n2 = dist(X - e, y - e, Z + e), n3 = dist(X - e, y + e, Z - e), n4 = dist(X + e, y + e, Z + e), nx = n1 - n2 - n3 + n4, ny = n3 + n4 - n1 - n2, nz = n2 + n4 - n1 - n3, l = Math.hypot(nx, ny, nz) || 1;
      const lit = Math.max(0, (-.5 * nx + .66 * ny + .56 * nz) / l), ao = clamp(dist(X + nx / l * 4, y + ny / l * 4, Z + nz / l * 4) / 4), rim = nx > 0 ? (1 - clamp(nz / l)) ** 3 * .3 : 0, v = r === M.sang ? .55 + lit * .45 : (.12 + lit * .8) * (.45 + .55 * ao) + rim;
      const [R, G, B] = r[clamp(Math.floor(v * 5.4 + (BAYER[(j & 3) * 4 + (k & 3)] / 16 - .5) * .55 + .3), 0, 5)], o = (j * AW + k) * 4; im.data[o] = R; im.data[o + 1] = G; im.data[o + 2] = B; im.data[o + 3] = 255; dep[j * AW + k] = Z;
    }
    const px = im.data, edge = []; // viền tối: mép ngoài và chỗ khối trước đè khối sau
    for (let j = 0; j < AH; j++) for (let k = 0; k < AW; k++) { const n = j * AW + k, D = (a, b) => a < 0 || a >= AW || b < 0 || b >= AH ? -99 : dep[b * AW + a]; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => D(k + a, j + b) + D(k - a, j - b) - 2 * dep[n] > 5 && D(k + a, j + b) - dep[n] > 5)) edge.push(n * 4); } // trừ độ dốc hai phía: mặt bên nhìn xiên không bị coi là mép
    for (const o of edge) { px[o] = 14; px[o + 1] = 10; px[o + 2] = 20; px[o + 3] = 255; }
    const small = mk(AW, AH), on = new OffscreenCanvas(AW * 2, AH * 2), off = new OffscreenCanvas(AW * 2, AH * 2); small.getContext('2d').putImageData(im, 0, 0);
    for (const v of [on, off]) { const g = v.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, AW * 2, AH * 2); if (v === off) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#120c1c'; g.fillRect(0, 0, AW * 2, AH * 2); } }
    return w.sprites[key] = [on.transferToImageBitmap(), off.transferToImageBitmap()]; // off: bóng đen của tượng, phủ lên để làm tối. Ảnh cố định vẽ nhanh hơn canvas nhiều trên card yếu
  }
  const warm = w => { if (w.todo.length) sprite(w, ...w.todo.shift()); }; // dựng dần mỗi khung một ảnh, lúc màn hình đang đứng yên

  /* ---------- bệ xoay ---------- */
  const HZ = 300, FRONT = 394, SEEN = 7; // đường chân trời, chân tượng trước, số chỗ đứng trên bệ. Hành tinh nhiều hơn số chỗ thì những quả thừa khuất ở phía sau
  function place(u, rho = 1) { // u: cách tượng đang chọn mấy bậc. Góc nắn lại để tượng hai bên không che nhau
    const w = u * TAU / SEEN, th = w - .244 * S(w) - .167 * S(2 * w) + .076 * S(3 * w), z = C(th) * rho, s = 1 / (1 + (1 - z) * .5); return { x: 400 + S(th) * rho * 390 * (.55 + .45 * s), y: HZ + (FRONT - HZ) * s, s, z, th };
  }
  let dais = null;
  function buildDais() { // vẽ nửa cỡ, bỏ viền mờ rồi phóng đôi cho ra pixel
    const h = mk(400, 225), g = h.getContext('2d'), oval = (rho, dy, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 90; i++) { const p = place(i * SEEN / 90, rho); g.lineTo(p.x / 2, (p.y + dy) / 2); } g.fill(); };
    oval(1.26, 12, '#120c18'); oval(1.26, 9, '#3a2630'); oval(1.26, 3, '#c79a3a'); oval(1.26, 0, '#5c404a'); oval(1.2, 0, '#2c1c28'); oval(1.17, 0, '#4a3038'); oval(.74, 0, '#c79a3a'); oval(.72, 0, '#6b1a22'); oval(.3, 0, '#c79a3a'); oval(.27, 0, '#8c1f26');
    const d = g.getImageData(0, 0, 400, 225); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 127 ? 255 : 0; g.putImageData(d, 0, 0); dais = h;
  }

  /* ---------- cửa võ đường ---------- */
  let door = null;
  function buildDoor() { // cánh phải; cánh trái lật gương
    const c = door = mk(400, 450), g = c.getContext('2d'), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    R(0, 0, 400, 450, '#5a1418'); for (let x = 0; x < 400; x += 50) { R(x, 0, 48, 450, x % 100 ? '#6b1a1e' : '#631619'); R(x, 0, 2, 450, '#8c2a28'); R(x + 48, 0, 2, 450, '#2c0a10'); for (let i = 0; i < 9; i++) R(x + 8 + (i * 37 + x) % 34, (i * 53 + x * 3) % 450, 2, 24 + i % 4 * 12, '#541216'); }
    for (const y of [26, 208, 390]) { R(0, y, 400, 34, '#1f0f18'); R(0, y + 2, 400, 30, '#c79a3a'); R(0, y + 2, 400, 4, '#f2d27a'); R(0, y + 26, 400, 6, '#8a6020'); for (let x = 24; x < 400; x += 50) { R(x - 6, y + 10, 14, 14, '#6b4414'); R(x - 6, y + 8, 12, 12, '#fff0b0'); R(x - 4, y + 10, 12, 12, '#d8a83c'); } }
    R(0, 0, 8, 450, '#2c0a10'); R(8, 0, 4, 450, '#c79a3a');
  }

  /* ---------- trạng thái chuyển động: lò xo tắt dần tới hạn, chạy theo thời gian thật nên màn 60 hay 144 Hz đều như nhau ---------- */
  const spring = (q, to, w, dt) => { if (calm) { q.x = to; q.v = 0; return; } for (let n = Math.ceil(dt / .008), h = dt / n; n > 0; n--) { q.v += (w * w * (to - q.x) - 2 * w * q.v) * h; q.x += q.v * h; } if (Math.abs(to - q.x) < .0008 && Math.abs(q.v) < .004) { q.x = to; q.v = 0; } };
  const wrap = (u, n) => u - n * Math.round(u / n);
  function turn(w, sel, dt) { if (w.goal === null) w.goal = w.rot.x = w.was = sel; w.goal += wrap(sel - w.was, w.ids.length); w.was = sel; spring(w.rot, w.goal, 7.5, dt); }
  const facing = w => { const at = Math.round(w.rot.x), n = w.ids.length; return { i: ((at % n) + n) % n, clear: 1 - Math.min(1, Math.abs(w.rot.x - at) * 2.4) }; }; // tượng đang ở trước, và chữ mờ đi khi bệ đang xoay
  const END = 6.2, LAMP = [[508, 158, 2.3], [292, 158, 2.3], [96, 136, 2.8], [704, 136, 2.8]];
  const zoom = { x: 0, v: 0 }, buf = mk(800, 450), dark = mk(800, 450);
  let T = calm ? END : 0, rate = 1, last = 0, painted = -1e9;

  function carousel(g, w, r, kf, now, T) { // bệ và các tượng. kf: độ phóng của máy quay, T: giây thứ mấy của cảnh mở màn
    g.imageSmoothingEnabled = false; g.drawImage(dais, 0, 0, 800, 450);
    for (let i = 0; i < 42; i++) { const p = place(i * SEEN / 42 - r, 1.2), a = i % 6 ? 2.4 : 5; if (p.z > -.75) { g.fillStyle = i % 6 ? '#c79a3a' : '#ffe08a'; g.fillRect(p.x - a * p.s, p.y - 1.5 * p.s, a * 2 * p.s, 3 * p.s); } } // đinh vàng trên vành chạy theo bệ
    const glow = (x, y, rx, ry, col, al) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
    const lit = i => ease((T - 3 - (SEEN - 1 - i) * .24) / .5); // i: thứ tự từ trước ra sau; tượng xa sáng trước, tượng chính sáng cuối
    const row = w.ids.map((_, i) => ({ i, u: wrap(i - r, w.ids.length) })).filter(p => Math.abs(p.u) < SEEN / 2).map(p => ({ ...p, ...place(p.u) })).sort((a, b) => b.s - a.s).map((p, n) => ({ ...p, on: lit(n) })).reverse(), flick = .92 + .08 * S(now * 5.3) * S(now * 2.1);
    for (const p of row) {
      const front = clamp((p.z - .86) / .14), W = AW * 2 * p.s, h = AH * 2 * p.s, x = p.x - W / 2, y = p.y - h + 5 * p.s;
      if (front) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = front * p.on * flick; const q = g.createLinearGradient(0, 20, 0, p.y); q.addColorStop(0, 'rgba(255,226,160,.34)'); q.addColorStop(1, 'rgba(255,190,110,.05)'); g.fillStyle = q; g.beginPath(); g.moveTo(p.x - 16, -40); g.lineTo(p.x + 16, -40); g.lineTo(p.x + 88, p.y); g.lineTo(p.x - 88, p.y); g.fill(); g.restore(); glow(p.x, p.y, 118, 24, 'rgba(255,190,100,.75)', front * p.on * flick); }
      g.fillStyle = 'rgba(8,4,14,.5)'; g.beginPath(); g.ellipse(p.x, p.y - 1, 66 * p.s, 11 * p.s, 0, 0, TAU); g.fill();
      const [on, off] = sprite(w, p.i, Math.round(clamp(S(p.th), -1, 1) * YAWS)); g.imageSmoothingEnabled = p.s * kf < .999;
      g.drawImage(on, x, y, W, h); g.globalAlpha = 1 - p.on * (.34 + .66 * clamp((p.z + 1.1) / 1.9)); if (g.globalAlpha > .004) g.drawImage(off, x, y, W, h); g.globalAlpha = 1;
    }
    for (let i = 0; i < 16 && T >= END; i++) { const u = (now * (.16 + i % 5 * .03) + i * .37) % 1, x = 400 + S(i * 2.4 + now * .5) * (30 + i * 5), a = S(u * Math.PI); g.fillStyle = `rgba(255,220,140,${.75 * a})`; g.fillRect(Math.round(x), Math.round(390 - u * 190), 2, 2); } // bụi vàng bốc lên trong vệt đèn
  }

  function draw(g, ts, sel, go) {
    const dt = clamp((ts - last) / 1000, 0, .05); last = ts;
    if (!door) { buildDoor(); buildDais(); }
    if (T < END) { const a = T; T = Math.min(END, T + dt * rate); for (const [t, n, v] of [[2.3, 'trong', .6], [2.8, 'trong', .7], [4.9, 'cong', .35]]) if (a < t && T >= t && window.AM) AM.play(n, { v }); }
    turn(modes, sel, dt); spring(zoom, go ? 1 : 0, 6, dt);
    if (modes.todo.length) warm(modes); else if (T >= END && !modes.rot.v && !zoom.v) warmMap() || SAN.warm();
    const now = ts / 1000, r = modes.rot.x - 2.6 * (1 - ease((T - 2.9) / 2.3)), tilt = 1 - ease((T - 1.5) / 2.9), z = zoom.x, pan = S(r * TAU / SEEN) * 26;

    // võ đường vắng người, ban đêm. Nền tiến chậm hơn tượng nên có chiều sâu
    if (ts - painted > 32) { painted = ts; SAN.draw(buf.getContext('2d'), 0, undefined, true); } // nền 30 hình/giây là đủ, nhường sức máy cho tượng
    const view = (k, x, y) => g.setTransform(k, 0, 0, k, 400 - x * k, 225 - y * k), kb = 1.08 + .32 * z + .3 * tilt; g.save(); view(kb, 400, 225 + 8 * z + (tilt - .12) * -58); g.imageSmoothingEnabled = true;
    g.drawImage(buf, -pan * .5, 0);
    g.fillStyle = 'rgba(16,9,28,.5)'; g.fillRect(-60, -60, 920, 570);

    // tượng: máy quay lại gần bức ở giữa
    const kf = 1 + .85 * z + .16 * tilt; view(kf, 400, 225 + 62 * z - tilt * 40); carousel(g, modes, r, kf, now, T);

    // cảnh mở màn: tối om, đèn lồng thắp dần
    if (T < 4.6) { const q = dark.getContext('2d'), a = .94 * (1 - ease((T - 3) / 1.6)); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 800, 450); q.fillStyle = `rgba(7,4,14,${a})`; q.fillRect(0, 0, 800, 450); q.globalCompositeOperation = 'destination-out';
      for (const [x, y, t] of [...LAMP, [400, 212, 1.4]]) { const k = ease((T - t) / .7), rr = 30 + 210 * k; if (!k) continue; const e = q.createRadialGradient(x, y, 0, x, y, rr); e.addColorStop(0, `rgba(0,0,0,${.85 * k})`); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
      view(kb, 400, 225 + (tilt - .12) * -58); g.fillStyle = `rgba(7,4,14,${a})`; for (const [x, y, w, h] of [[-90, -90, 980, 90], [-90, 450, 980, 90], [-90, 0, 90, 450], [800, 0, 90, 450]]) g.fillRect(x, y, w, h); g.imageSmoothingEnabled = true; g.drawImage(dark, 0, 0); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    const o = ease((T - 1.3) / 1.7); if (o < 1) { const s = 1 + .25 * o, x = 400 + 400 * o, w = 400 * s, h = 450 * s, y = 225 - h / 2; g.drawImage(door, x, y, w, h); g.save(); g.translate(800, 0); g.scale(-1, 1); g.drawImage(door, x, y, w, h); g.restore(); if (T < .7) { g.fillStyle = `rgba(6,4,12,${1 - T / .7})`; g.fillRect(0, 0, 800, 450); } }
    if (go === 2) { g.fillStyle = `rgba(6,4,12,${clamp((z - .5) / .42)})`; g.fillRect(0, 0, 800, 450); }
    g.restore();
    const { i, clear } = facing(modes); return { i, text: clear * ease((T - 5.4) / .7) * (1 - clamp(z * 2)), bar: ease((T - 5) / .7) * (1 - clamp(z * 2)), logo: ease((T - .3) / .6) * (1 - ease((T - 1.3) / .8)), now };
  }
  let mapAt = 0;
  const spin = (ts, sel) => { turn(maps, sel, clamp((ts - mapAt) / 1000, 0, .05)); mapAt = ts; return { ...facing(maps), now: ts / 1000 }; };
  const DAI = 184, CHO = [[0, 192, 29], [59, 205, 16], [97, 205, 13], [127, 204, 10.6], [150, 203, 9], [170, 201, 7.5], [184, 200, 7]]; // dải quỹ đạo bắt đầu từ hàng 184; chỗ đứng thứ 0..6 tính từ giữa ra: lệch ngang, y, bán kính
  function space(g, q) { // dải quỹ đạo dưới đáy màn, phía trên để trống cho cảnh sàn; hành tinh đang chọn to nhất ở giữa, nhô lên khỏi dải
    if (Math.abs(q.now - drew) < (maps.rot.v ? .012 : .03)) return show(g, false); drew = q.now; if (!sky) space0(); px.set(sky); const n = maps.ids.length, r = maps.rot.x, at = u => { const a = Math.abs(u), k = Math.min(5, Math.floor(a)), [x, y, c] = CHO[k].map((v, e) => mix(v, CHO[k + 1][e], a - k)); return { x: Math.round(200 + Math.sign(u) * x), y: Math.round(y), r: c }; };
    for (let i = 0; i < 60; i++) { const deep = .3 + hash(i, 5) * .7, x = ((hash(i, 1) * SW - r * 26 * deep) % SW + SW) % SW; dot(x, DAI + hash(i, 2) * (SH - DAI), i % 7 ? [214, 220, 255] : [255, 226, 170], (.35 + .65 * Math.abs(S(q.now * (.6 + hash(i, 3) * 1.6) + i))) * deep); }
    for (let x = 0; x < SW; x++) if ((x + Math.round(r * 40) & 7) < 4) dot(x, 201 + Math.abs(x - 200) * -.02 + 4, [150, 160, 230], .4);
    const ho = DAI * SW * 4; for (let o = 0; o < ho; o += 4) { px[o] = 1; px[o + 1] = 2; px[o + 2] = 3; } // 1, 2, 3: chỗ trống, vẽ xong thì cho trong suốt
    maps.ids.map((_, i) => ({ i, u: wrap(i - r - .5, n) + .5 })).map(p => ({ ...p, ...at(p.u), to: clamp((n / 2 - Math.abs(p.u - .5)) * 2) })).sort((a, b) => a.r - b.r).forEach(p => { if (p.to > .2) orb(p.i, p.x, p.y + Math.round(S(q.now * .9 + p.i * 2) * 1.2), p.r * p.to * BALLS[p.i].size, q.now, .6 + .4 * Math.min(1, p.r / 20)); }); // quả đi vòng ra sau thì nhỏ dần rồi hiện lại ở đầu kia
    for (let o = 0; o < ho; o += 4) px[o + 3] = px[o] === 1 && px[o + 1] === 2 && px[o + 2] === 3 ? 0 : 255; show(g);
  }
  function fly(g, i, now, y, r, warp) { // lao tới hành tinh i: tâm (200, y), bán kính r, warp: vệt sao dài cỡ nào
    if (Math.abs(now - drew) < .012) return show(g, false); drew = now; if (!sky) space0(); px.set(sky); if (calm) warp = 0;
    for (let k = 0; k < 110; k++) { const a = hash(k, 1) * TAU, u = (hash(k, 2) + now * (.1 + warp * .5) * (.5 + hash(k, 3))) % 1, d = 30 + u * u * 240, L = 1 + warp * d * .16; for (let e = 0; e < L; e++) dot(200 + C(a) * (d + e), y + S(a) * (d + e) * .8, k % 6 ? [200, 214, 255] : BALLS[i].air, u * (1 - e / L * .8)); }
    orb(i, 200, Math.round(y), r * BALLS[i].size, now); show(g);
  }
  window.DIEN = { draw, IDS: modes.ids, MAPS: maps.ids, sprite: (i, q) => sprite(modes, i, q), skin, air: i => BALLS[i].air, land, spin, space, fly, warm: warmMap, near: () => zoom.x > .93, skip() { if (T >= END) return false; rate = 7; return true; } };
})();
