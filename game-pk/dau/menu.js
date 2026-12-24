/* Menu chính: điện tượng trong võ đường. Mỗi chế độ chơi là một bức tượng đứng trên bệ xoay, chọn chế độ nào thì bệ đưa tượng đó ra trước.
 *   DIEN.draw(ctx, ts, sel, go)  vẽ một khung. sel: tượng đang chọn. go: 0 đứng xem, 1 tiến lại gần (đang mở bảng), 2 tiến lại rồi tối dần (vào chế độ).
 *   DIEN.near()   máy quay đã tới sát tượng chưa.   DIEN.skip()  tua nhanh cảnh mở màn, trả về true nếu cảnh còn đang chạy.
 *   DIEN.spin(ts, sel) rồi DIEN.ring(ctx, q)  bệ xoay mô hình sàn đấu, vẽ đè lên nền có sẵn. Thêm sàn mới vào MAPS của arena.js thì thêm một mô hình cùng id vào MODEL.   DIEN.warm()  dựng trước một ảnh.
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

  /* ---------- mười mô hình sàn đấu, cùng id với MAPS trong arena.js ---------- */
  const tube = (c, R, h, m) => local(c, Math.hypot(R, h) + 1, m, (x, y, z) => Math.max(Math.hypot(x, z) - R, Math.abs(y) - h)); // ống đứng
  const roof = (x, y, z, hx, hz, h, m) => local([x, y, z], Math.hypot(hx, hz, h) + 3, m, (X, Y, Z) => { Y -= (Math.abs(X) / hx) ** 3 * 2.6; const k = clamp(Y / h); return Math.max(Math.abs(X) - hx * (1 - .5 * k), Math.abs(Z) - hz * (1 - .75 * k), -Y, Y - h) * .6; }); // mái ngói cong đầu đao
  const hash = (a, b) => { const v = S(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
  const windows = (wall, on = .6, gx = 4, gy = 5, dark = M.chu) => (x, y, z) => { const u = x + z + 200, a = Math.floor(u / gx), b = Math.floor(y / gy); return u - a * gx < gx * .55 && y - b * gy > gy * .4 ? hash(a, b) < on ? M.sang : dark : wall; };
  const sea = () => box([0, TOP + 2, 0], [27, 2.4, 15.6], (x, y, z) => S(x * .9 + z * 1.7) > .75 ? M.trang : M.nuoc);
  const pine = (x, y, z, k) => [cap([x, y, z], [x, y + 4 * k, z], 1, 1, M.go), cap([x, y + 4 * k, z], [x, y + 12 * k, z], 4 * k, .6, M.la)];
  const house = (x, w, h, m) => [box([x, TOP + h / 2, -5], [w, h / 2, 8], (X, Y, Z) => { const v = (Y - TOP) % 13, u = Math.abs(X - x); return Z > 2 && u < w * .55 && v > 3 && v < 10 ? Y < TOP + 13 ? M.chu : M.sang : m; }), box([x, TOP + h, -5], [w + .8, 1.2, 9], M.trang), ...(h > 30 ? [box([x, TOP + 14, 4], [w, 1, 2.4], M.trang), box([x, TOP + 27, 4], [w, 1, 2.4], M.trang)] : [])];
  const MODEL = {
    vo: () => [...plinth(M.do), box([0, TOP + 2, 0], [27, 2, 15], M.da), box([0, TOP + 14, -1], [20, 10, 9], (x, y, z) => z > 7 ? Math.hypot(x, y - TOP - 14) < 6.5 ? M.sang : Math.abs(x) > 15 ? M.do : M.kem : M.kem), roof(0, TOP + 24, -1, 28, 16, 11, M.do), box([0, TOP + 38, -1], [12, 5, 6], (x, y, z) => z > 4 && Math.abs(x) % 6 < 2.4 ? M.sang : M.kem), roof(0, TOP + 43, -1, 18, 11, 11, M.do), cap([0, TOP + 53, -1], [0, TOP + 59, -1], 1.6, .8, M.vang),
      ...[-1, 1].flatMap(d => [cap([d * 18, TOP + 3, 9], [d * 18, TOP + 23, 9], 1.8, 1.8, M.do), ball([d * 10, TOP + 19, 11], 2.8, M.sang)])],
    pho: () => [...plinth(M.dong), ball([4, TOP + 40, -28], 16, M.sang), ...[[-21, 34, -4, 6], [-9, 52, -5, 5.6], [3, 30, -2, 5], [13, 60, -6, 5], [23, 40, -4, 4.6]].map(([x, h, z, w], i) => box([x, TOP + h / 2, z], [w, h / 2, w], windows(i % 2 ? M.sat : M.do, .7))), cap([13, TOP + 60, -6], [13, TOP + 68, -6], .9, .6, M.sat), ...[[-15, 16], [-2, 20], [11, 14], [20, 18]].map(([x, h], i) => box([x, TOP + h / 2, 8], [5, h / 2, 5], windows(i % 2 ? M.dong : M.go, .55)))],
    ktx: () => [...plinth(M.sat), box([0, TOP + 7, 0], [27, 7, 15], windows(M.kem, .5, 6, 7)), box([0, TOP + 15, 0], [28, 1.4, 16], M.trang), box([-15, TOP + 25, -6], [9, 9, 7], (x, y, z) => z > .4 && Math.abs(x + 15) < 3.4 && y < TOP + 29 ? M.chu : M.kem), box([-15, TOP + 35, -6], [10.4, 1.4, 8.4], M.do),
      ...[-1, 1].flatMap(d => [-10, -2].map(z => cap([11 + d * 8, TOP + 16, z], [11 + d * 8, TOP + 32, z], 1.3, 1.3, M.sat))), box([11, TOP + 32, -6], [11, 1.4, 7], M.sat), cap([4, TOP + 41, -6], [18, TOP + 41, -6], 8, 8, x => [4, 11, 18].some(q => Math.abs(x - q) < 1) ? M.da : M.trang),
      cap([-24, TOP + 16, 11], [-24, TOP + 31, 11], 1, 1, M.go), cap([24, TOP + 16, 11], [24, TOP + 31, 11], 1, 1, M.go), cap([-24, TOP + 30, 11], [24, TOP + 30, 11], .7, .7, M.trang), ...[[-15, M.do], [-4, M.nuoc], [7, M.vang], [17, M.ngoc]].map(([x, m]) => box([x, TOP + 25, 11], [4, 5.4, 1.2], m))],
    server: () => { const lamp = (x, y, z) => { const b = Math.floor((y - TOP) / 5), v = (y - TOP) - b * 5, a = Math.floor((x + 60) / 2.4); return z > 5.4 && v > 1.6 && v < 3.6 ? hash(a, b) < .3 ? M.la : hash(a, b) < .5 ? M.nuoc : hash(a, b) < .58 ? M.sang : M.chu : v < .9 ? M.da : M.sat; };
      return [...plinth(M.nuoc), box([0, TOP + 1.6, 0], [27, 1.8, 15], (x, y, z) => (Math.floor((x + 90) / 6) + Math.floor((z + 90) / 6)) % 2 ? M.sat : M.nuoc), ...[-18, 0, 18].map((x, i) => box([x, TOP + 30 + (i === 1 ? 4 : 0), -3], [7.6, 28 + (i === 1 ? 4 : 0), 9], lamp)), box([0, TOP + 63, -8], [27, 1.6, 3], M.vang), ...[-20, -16, 2, 16, 20].map((x, i) => cap([x, TOP + 58, -8], [x, TOP + 64, -8], 1, 1, i % 2 ? M.do : M.nuoc))]; },
    truong: () => [...plinth(M.la), box([0, TOP + 1.4, 0], [27, 1.6, 15], M.la), box([0, TOP + 20, -9], [25, 18, 5], windows(M.kem, .25, 6, 9, M.nuoc)), roof(0, TOP + 38, -9, 27, 8, 8, M.do), ...[-1, 1].flatMap(d => [box([d * 17, TOP + 14, 8], [3.4, 13, 3.4], M.kem), box([d * 17, TOP + 28, 8], [4.4, 1.6, 4.4], M.do), ...pine(d * 25, TOP + 2, 8, 1.2)]), box([0, TOP + 26, 8], [15, 4.6, 1.8], (x, y) => Math.abs(y - TOP - 26) < 1.4 && Math.abs(x) < 12 && (x + 90) % 4 < 2.8 ? M.vang : M.do),
      cap([0, TOP + 40, -4], [0, TOP + 70, -4], 1, .8, M.trang), box([7, TOP + 64, -4], [7, 4.6, 1], (x, y) => Math.hypot(x - 7, y - TOP - 64) < 2.2 ? M.vang : M.do)],
    hem: () => [...plinth(M.vang), box([0, TOP + .8, 0], [27, 1, 15], M.da), ...house(-19, 7, 40, M.vang), ...house(-4, 7, 58, M.ngoc), ...house(12, 8, 27, M.do), ...house(24, 3.6, 46, M.nuoc), // nhà ống
      box([6, TOP + 7.6, 11], [8, 4, 3.4], (x, y) => y > TOP + 8 && y < TOP + 10.6 ? M.sang : M.nuoc), ...[0, 12].map(x => ring([x, TOP + 3.6, 14.4], 2.2, .9, M.chu, 0, Math.PI / 2)), cap([6, TOP + 11, 10], [6, TOP + 23, 10], .8, .8, M.trang), local([6, TOP + 20, 10], 14, x => (Math.floor((x + 60) / 4) % 2 ? M.do : M.trang), (x, y, z) => Math.max(Math.hypot(x, z) - (12 - y * 1.7), -y, y - 6) * .5), // xe bánh mì, dù sọc
      cap([-13, TOP, 11], [-13, TOP + 44, 11], 1.2, 1, M.da), cap([-18, TOP + 40, 11], [-8, TOP + 40, 11], .9, .9, M.go), cap([-13, TOP + 40, 11], [24, TOP + 46, 2], .5, .5, M.chu)],
    may: () => { const puff = (x, y, z, q) => ball([x, y, z], q, M.trang); return [...plinth(M.trang), puff(-17, TOP + 5, 2, 7), puff(-6, TOP + 6, 6, 8), puff(7, TOP + 5, 4, 8), puff(18, TOP + 5, 0, 7), puff(0, TOP + 8, -6, 9),
      local([0, TOP + 26, 0], 26, M.da, (x, y, z) => { const k = clamp((y + 14) / 22); return Math.max(Math.hypot(x, z * 1.35) - (3 + 19 * Math.sqrt(k)) - S(Math.atan2(z, x) * 5) * 1.4, y - 8, -14 - y) * .55; }), local([0, TOP + 35, 0], 24, M.la, (x, y, z) => Math.max(Math.hypot(x, z * 1.35) - 22.4 - S(Math.atan2(z, x) * 5) * 1.4, Math.abs(y) - 1.8) * .7),
      ...[-1, 1].map(d => cap([-4 + d * 9, TOP + 36, 3], [-4 + d * 8, TOP + 54, 3], 1.5, 1.3, M.do)), box([-4, TOP + 50, 3], [9, 1, 1.2], M.do), roof(-4, TOP + 54, 3, 14, 3.4, 4, M.do), ...pine(14, TOP + 36, -2, 1.3), ...pine(-18, TOP + 36, -4, .9), box([12, TOP + 24, 11], [2.6, 13, 1.6], (x, y) => S(x * 3 + y) > .5 ? M.trang : M.nuoc), puff(23, TOP + 47, -5, 4), puff(18, TOP + 46, -6, 3.2), puff(-24, TOP + 52, -6, 3.6)]; }, // cổng trời trên đảo bay, thác đổ
    rong: () => { const at = u => [-27 + u * 46, TOP + 27 + S(u * 8) * 12, 0], L = 18, body = Array.from({ length: L }, (_, i) => cap(at(i / L), at((i + 1) / L), 2.4 + i * .16, 2.5 + i * .16, i % 2 ? M.vang : M.dong)), [hx, hy] = at(1);
      return [...plinth(M.vang), sea(), box([0, TOP + 17, 0], [28, 1.8, 8], M.trang), box([0, TOP + 19, 7], [28, .9, .9], M.sat), ...[-18, 0, 18].map(x => cap([x, TOP + 3, 0], [x, TOP + 16, 0], 3, 3.6, M.da)), ...body, cap([hx, hy, 0], [hx + 6, hy + 7, 1], 5.2, 5.4, M.vang), cap([hx + 7, hy + 8, 2], [hx + 14, hy + 8, 3], 4, 2.6, M.vang), cap([hx + 7, hy + 4, 2], [hx + 12, hy + 2, 3], 2.2, 1.4, M.dong),
        ...[-1, 1].map(d => cap([hx + 5, hy + 12, d * 2.6], [hx - 4, hy + 20, d * 5], 1.6, .6, M.dong)), ball([hx + 9, hy + 11, 5], 1.4, M.chu), ...[-.6, 0, .6].map(a => cap([hx + 4, hy + 4, 2], [hx - 4, hy + 6 + a * 8, 6], 1.8, .7, M.do)), cap([hx + 13, hy + 5, 3], [hx + 17, hy + 3, 5], 1, 2.6, M.sang)]; },
    halong: () => { const rock = (x, z, h, w) => [cap([x, TOP + 2, z], [x, TOP + h, z], w, w * .62, (X, y, Z) => y > TOP + h - 1 + S(X * 1.3 + Z) * 3 || S(X * .8 + y * .5) > .82 ? M.la : M.da), cap([x + w * .6, TOP + 2, z + 1], [x + w * .5, TOP + h * .55, z + 1], w * .7, w * .42, (X, y) => y > TOP + h * .55 ? M.la : M.da)];
      const sail = (x, y, h, w) => local([x, y, 9], h + w, (X, Y) => (Y - y + 40) % 5 < 1 ? M.dong : M.do, (X, Y, Z) => Math.max(Math.abs(X + Y * .12) - w * (1 - .035 * Y), Math.abs(Y) - h, Math.abs(Z - .03 * X * X * .4) - 1) * .7);
      return [...plinth(M.nuoc), sea(), ...rock(-17, -5, 40, 8), ...rock(2, -8, 56, 8), ...rock(19, -4, 32, 6.4), cap([-9, TOP + 7, 9], [11, TOP + 7, 9], 2.8, 3.2, M.go), box([12, TOP + 11, 9], [3, 2.6, 2.4], M.go), cap([-2, TOP + 8, 9], [-2, TOP + 34, 9], .8, .7, M.go), cap([7, TOP + 8, 9], [7, TOP + 27, 9], .7, .6, M.go), sail(-3, TOP + 22, 10, 5.6), sail(7, TOP + 19, 7, 3.8)]; }, // thuyền buồm nâu giữa núi đá vôi
    vutru: () => { const c = [0, TOP + 18, -4]; return [...plinth(M.nuoc), ball(c, 19, (x, y, z) => { const a = Math.atan2(x, z + 4), b = (y - c[1]) / 19; return b > .84 || S(a * 7 + b * 9) * S(b * 11 - a * 2) > .62 ? M.trang : S(a * 2 + 1.1) * C(b * 2.4 - .5) + .5 * S(a * 5 + b * 4) > .3 ? M.la : M.nuoc; }),
      cap([-9, TOP + 52, 3], [9, TOP + 52, 3], 4.6, 4.6, x => Math.abs(Math.abs(x) - 6) < 1 ? M.vang : M.trang), ball([0, TOP + 52, 3], 7, (x, y, z) => z > 7 && Math.abs(y - TOP - 52) < 2 ? M.sang : M.trang), cap([0, TOP + 56, 3], [0, TOP + 66, 3], 1.4, .8, M.sat), ball([0, TOP + 67, 3], 1.8, M.sang), cap([-24, TOP + 52, 3], [24, TOP + 52, 3], 1, 1, M.sat), ring([0, TOP + 52, 3], 14, 1.5, M.sat, 0, .5),
      ...[-1, 1].map(d => box([d * 22, TOP + 52, 3], [6, 9.6, 1.2], (x, y) => (x + 90) % 4 < .9 || (y + 90) % 5 < .9 ? M.trang : M.nuoc))]; }
  };

  /* mỗi bệ xoay giữ danh sách tượng, ảnh đã dựng và vị trí đang xoay của riêng nó */
  const AW = 92, AH = 112, YAWS = 6, YAW = .8, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // khổ tượng; mỗi tượng có 13 góc xoay
  const wheel = make => { const ids = Object.keys(make), todo = []; for (let q = 0; q <= YAWS; q++) for (let i = 0; i < ids.length; i++) { todo.push([i, q]); if (q) todo.push([i, -q]); } return { ids, make, todo, prims: {}, sprites: {}, rot: { x: 0, v: 0 }, goal: null, was: 0 }; };
  const modes = wheel(STATUE), maps = wheel(MODEL);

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
  const HZ = 300, FRONT = 394, SEEN = 7; // đường chân trời, chân tượng trước, số chỗ đứng trên bệ. Bệ có nhiều tượng hơn thì tượng thừa thế chỗ nhau ở sau cùng, khuất sau tượng chính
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
    if (modes.todo.length) warm(modes); else if (T >= END && !modes.rot.v && !zoom.v) maps.todo.length ? warm(maps) : SAN.warm();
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
  function spin(ts, sel) { if (!dais) buildDais(); turn(maps, sel, clamp((ts - mapAt) / 1000, 0, .05)); mapAt = ts; return { ...facing(maps), now: ts / 1000 }; }
  window.DIEN = { draw, IDS: modes.ids, MAPS: maps.ids, sprite: (i, q, map) => sprite(map ? maps : modes, i, q), spin, ring: (g, q) => { carousel(g, maps, maps.rot.x, 1, q.now, END); g.imageSmoothingEnabled = false; }, warm: () => warm(maps), near: () => zoom.x > .93, skip() { if (T >= END) return false; rate = 7; return true; } };
})();
