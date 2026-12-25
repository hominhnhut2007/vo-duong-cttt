/* Côn dạng 2: bộ chiêu Vua Hư Không (nạp sau chieu.js). Chất liệu: đá khắc cổ tự, trời sao, hố đen, trọng lực. Rồng chỉ còn ở đại tuyệt chiêu S+I (ult.js).
 * Hình vẽ ở nửa độ phân giải rồi phóng 2 lần cho cùng cỡ điểm ảnh với người. Sát thương ghi bằng số máu mất, xem shared/bo-phim.js. */
{
  const { them, trung, nguc, gan, treo, no, giu } = BOPHIM;
  const foe = a => a === dm ? me : dm;
  const DEN = '#07050f', THAM = '#17102e', TIM = '#2f2468', XANH = '#5a4bb4', TO = '#8b4fe0', SANG = '#c99bff', TRANG = '#f3e8ff', X0 = 80;
  const LC = document.createElement('canvas'); LC.width = (W + 2 * X0) / 2; LC.height = (H + 2 * X0) / 2; const LX = LC.getContext('2d');
  const ve = (f, al = 1) => { if (al <= 0) return; LX.setTransform(1, 0, 0, 1, 0, 0); LX.globalAlpha = 1; LX.clearRect(0, 0, LC.width, LC.height); LX.setTransform(.5, 0, 0, .5, X0 / 2, X0 / 2); LX.save(); f(LX); LX.restore(); const s = g.imageSmoothingEnabled, A = g.globalAlpha; g.globalAlpha = A * Math.min(1, al); g.imageSmoothingEnabled = false; g.drawImage(LC, -X0, -X0, W + 2 * X0, H + 2 * X0); g.globalAlpha = A; g.imageSmoothingEnabled = s; };
  const duong = (q, P) => { q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); }, da_ = (q, P, c) => { duong(q, P); q.fillStyle = c; q.fill(); };
  const tron = (q, x, y, r, c, sy = 1) => { if (r <= 0) return; q.fillStyle = c; q.beginPath(); q.ellipse(x, y, r, r * sy, 0, 0, 6.284); q.fill(); };
  const vach = (q, P, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.lineJoin = 'miter'; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); };
  /* tô một hình bằng trời sao: nền tím thẫm, vài dải tinh vân, sao đứng yên trong không gian nên hình đi qua như cửa sổ */
  const troiSao = (q, P, t, vien = SANG, w = 5) => {
    if (w) { duong(q, P); q.strokeStyle = DEN; q.lineWidth = w + 5; q.lineJoin = 'round'; q.stroke(); q.strokeStyle = vien; q.lineWidth = w; q.stroke(); }
    q.save(); duong(q, P); q.clip(); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
    q.fillStyle = '#0b0820'; q.fillRect(a, b, c - a, d - b); for (let i = 0; i < 4; i++) { const u = h2(i, 7), y = b + (d - b) * ((u + t * .004 + i * .27) % 1); q.fillStyle = i % 2 ? '#221a62' : '#33278a'; q.globalAlpha = .75; q.beginPath(); q.ellipse(a + (c - a) * h2(i, 9), y, 20 + (c - a) * .3, 9 + 8 * u, -.5, 0, 6.284); q.fill(); } q.globalAlpha = 1;
    for (let gx = Math.floor(a / 14); gx * 14 < c; gx++) for (let gy = Math.floor(b / 14); gy * 14 < d; gy++) { const h = h2(gx + 90, gy + 40); if (h < .52) continue; const s = Math.sin(t * .2 + h * 60) > -.3 ? (h > .93 ? 4 : 2) : 0; if (s) { q.fillStyle = h > .8 ? '#fff' : SANG; q.fillRect(gx * 14 + h * 11, gy * 14 + h * 173 % 11, s, s); } }
    q.restore();
  };
  /* đá khắc cổ tự: mảnh đá nhọn một đầu, mũi hướng theo a. s: cỡ (1 dài chừng 44), n: chữ nào, k: chữ sáng tới đâu */
  const da = (q, x, y, a, s, n, k = 1) => {
    q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); const V_ = [[30, 0], [12, -11], [-10, -12], [-24, -5], [-20, 6], [-4, 12], [14, 9]];
    duong(q, V_); q.lineJoin = 'miter'; q.strokeStyle = TO; q.lineWidth = 6 / Math.max(.8, s); q.stroke(); da_(q, V_, '#0c0718'); da_(q, [[30, 0], [12, -11], [-10, -12], [-6, -4], [14, -2]], '#2a1f52'); da_(q, [[-10, -12], [-24, -5], [-20, 6], [-6, -4]], '#1a1236');
    q.fillStyle = k > .6 ? TRANG : SANG; q.globalAlpha *= .35 + .65 * k; const z = 3.4; for (const [u, v] of CO_TU[n % CO_TU.length]) q.fillRect(-9 + v * z, -5 + u * z, z, z); q.restore();
  };
  const manh = (x, y, n, tx, s = 1) => { const M = Array.from({ length: n }, () => [rnd(-7, 7) + tx, rnd(-9, 1), rnd(4, 10) * s, rnd(0, 6.3), rnd(-.3, .3), Math.random() < .3]); // mảnh đá, mảnh gương văng
    add(26, t => ve(q => { for (const [vx, vy, r, a, w, l] of M) { const X = x + vx * t, Y = Math.min(GY - 3, y + vy * t + .32 * t * t), b = a + w * t, z = r * (1 - t / 30); da_(q, [[X + Math.cos(b) * z * 1.5, Y + Math.sin(b) * z * 1.5], [X + Math.cos(b + 2.3) * z, Y + Math.sin(b + 2.3) * z], [X + Math.cos(b + 4) * z, Y + Math.sin(b + 4) * z]], l ? SANG : t % 8 < 4 ? TIM : THAM); } }, 1 - Math.max(0, t - 16) / 10)); };
  const xet = (q, A, B, seed, w = 3, amp = 12) => { const n = Math.max(3, Math.hypot(B[0] - A[0], B[1] - A[1]) / 26 | 0), P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = i && i < n ? amp : 0; return [lerp(A[0], B[0], u) + (h2(seed, i) - .5) * 2 * e, lerp(A[1], B[1], u) + (h2(seed, i + 30) - .5) * 2 * e]; }); vach(q, P, w + 5, 'rgba(139,79,224,.55)'); vach(q, P, w, TRANG); };
  const khe = (q, x, y, a, L, w, t) => { const c = Math.cos(a), s = Math.sin(a), P = []; for (let i = 0; i <= 10; i++) { const v = i / 5 - 1, h = w * (1 - v * v) * (i % 2 ? 1 : .72); P.push([x + c * v * L - s * h, y + s * v * L + c * h]); } for (let i = 9; i > 0; i--) { const v = i / 5 - 1, h = w * (1 - v * v) * (i % 2 ? .7 : 1); P.push([x + c * v * L + s * h, y + s * v * L - c * h]); } troiSao(q, P, t, TRANG, 3); }; // vết rách không gian
  /* lớp vẽ dưới chân người. Sân đấu cho lớp này chạy cả lúc khựng hình, nên nó phải đọc giờ của một hiệu ứng thường thì mới khớp với lớp trên */
  const duoi = (n, f) => { let c = 0; add(n, () => { }, t => { c = t >= n - 1 ? n : t; }); add(n + 200, () => { if (c < n) f(c); }, null, 1); };
  const HO = (q, x, y, r, t, truoc) => { // đĩa bồi tụ nghiêng: nửa sau vẽ dưới người, nửa trước vẽ trên
    const a0 = truoc ? 0 : Math.PI, cung = (R_, w, c, n = 0) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.ellipse(x, y, R_, R_ * .27, -.16, a0 + n, a0 + Math.PI - n); q.stroke(); };
    if (!truoc) { for (const [k, c] of [[2.35, 'rgba(47,36,104,.4)'], [1.75, 'rgba(90,75,180,.35)']]) tron(q, x, y, r * k + Math.sin(t / 4) * 3, c); for (let i = 0; i < 5; i++) { const P = []; for (let j = 0; j < 12; j++) { const n = i * 1.257 + j * .2 - t * .16, z = r * (1.15 + j * .17); P.push([x + Math.cos(n) * z, y + Math.sin(n) * z * .82]); } vach(q, P, 4, i % 2 ? TIM : XANH); } }
    cung(r * 2.15, r * .22, TIM); cung(r * 1.85, r * .24, TO); cung(r * 1.52, r * .17, SANG); if (!truoc) { tron(q, x, y, r * 1.12, TRANG); tron(q, x, y, r * 1.04, TO); tron(q, x, y, r, '#000'); } else cung(r * 1.34, r * .1, '#fff', .12);
    for (let i = 0; i < 9; i++) { const n = (i * .7 + t * .23) % 6.283; if ((n < Math.PI) !== truoc) continue; const z = r * (1.4 + i % 3 * .34); q.fillStyle = '#fff'; q.fillRect(x + Math.cos(n) * z, y + Math.sin(n) * z * .27 - Math.cos(n) * z * .16, 4, 4); }
  };
  VHK = { da, HO, troiSao, khe }; // cho cảnh biến hình (mo.js), ulti (ult.js) mượn
  const con = (a, n) => a.an === n && !over;

  /* ---------- J J J: cú kết ---------- */
  A2.j3 = { n: 'Song Trảo Phá', k: [[9, { torso: -16, head: 4, aF: 132, fF: 168, aB: 118, fB: 156, x: 40 }], [6, { torso: 34, aF: 44, fF: 40, aB: 36, fB: 34, x: 58 }, { at: 3, hit: [100, 170, 8, 'down'], rake: 'FB', shake: 7 }], [17, { torso: 26, aF: 30, fF: 48, aB: 20, fB: 40, x: 58 }]] };

  /* ---------- U: Tinh Thạch ---------- */
  const tinhThach = a => { // năm viên đá xoay lên quanh người rồi lần lượt phóng, viên cuối to
    for (let i = 0; i < 5; i++) {
      const to = i === 4, s = to ? 1.3 : .86, cho = 8 + i * 5; let x = a.x, y = GY - 90, k = 0, vx = 0, vy = 0, ban = 0, het = 0, D = [];
      add(74, t => { if (het) return; ve(q => { if (D.length > 1) { const [u, v] = D[D.length - 1], c = Math.cos(k), e = Math.sin(k); for (const [w, z, m] of [[11, TO, 0], [5, SANG, .35]]) da_(q, [[x - e * w * s, y + c * w * s], [lerp(u, x, m), lerp(v, y, m)], [x + e * w * s, y - c * w * s]], z); } da(q, x, y, k, s * Math.min(1, (t + 2) / 7), i, ban ? 1 : .5); }); }, t => {
        if (het) return; const v = foe(a), f = a.face;
        if (!ban) { if (!con(a, 'u')) { het = 1; if (t > 3) manh(x, y, 3, 0, .7); return; } const n = -2.75 + i * .52, r = 26 + 34 * Math.min(1, t / 7); x = a.x + Math.cos(n) * r * f * 1.15; y = GY - 104 - a.alt + Math.sin(n) * r; const [cx, cy] = nguc(v); k = Math.atan2(cy - y, cx - x); if (t < cho) return; ban = 1; if ((cx - x) * f < 20) k = f > 0 ? .15 : Math.PI - .15; vx = Math.cos(k) * 23; vy = Math.sin(k) * 23; return; }
        D.unshift([x, y]); if (D.length > 6) D.pop(); x += vx; y += vy; const [cx, cy] = nguc(v);
        if (Math.abs(cx - x) < 34 && Math.abs(cy - y) < 66 && v.hp > 0 && v.an !== 'dash') { het = 1; trung(a, to ? 50 : 23, { tu: x - vx, kb: to ? 7 : 1, kind: to ? 'down' : 0 }); manh(x, y, to ? 9 : 4, vx * .12, to ? 1.1 : .7); } else if (y > GY - 4 || x < -60 || x > W + 60) { if (y > GY - 4) manh(x, GY - 6, 4, 0, .7); het = 1; }
      });
    }
  };
  A2.u = { n: 'Tinh Thạch', k: [[8, { torso: -10, head: 4, aF: 116, fF: 150, aB: -60, fB: -84 }, { fn: tinhThach }], [24, { torso: 16, head: -8, aF: 86, fF: 92, aB: -66, fB: -90 }], [12, { torso: 8, aF: 66, fF: 88 }]] };

  /* ---------- W+U: Hư Trụ ---------- */
  const huTru = a => { // đất dưới chân địch nứt ra, cột bóng sao phun ngược lên trời
    const v = foe(a), x = clamp(v.x, a.x - 400, a.x + 400), f = a.face, MO = 9;
    duoi(46, t => ve(q => { const u = Math.min(1, t / MO), tan = clamp((t - 32) / 12, 0, 1), r = 58 * u * (1 - tan); tron(q, x, GY + 2, r + 8, TO, .16); tron(q, x, GY + 2, r + 3, DEN, .16); for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1; vach(q, [[x, GY + 2], [x + d * r * (.7 + i * .1), GY + (i - 2) * 3], [x + d * r * (1.15 + i * .12), GY + (i - 2) * 5]], 3, i % 3 ? THAM : SANG); } }));
    add(46, t => { const z = t - MO; if (z < 0) return; const len = z < 5 ? ease((z + 1) / 5) : 1, tan = clamp((z - 18) / 14, 0, 1), top = GY - 268 * len, w = 40 * (1 - tan) ** .8; if (w < 1) return;
      const luoi = (dx, r, h, ph, z = 0) => { const L = [], R_ = [], n = 12; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(GY + 4, GY - h, u), c = Math.sin(u * 6.5 - t * .55 + ph) * 15 * u + dx * (1 + u * .5), b = Math.max(0, r * (1 - u) ** .62 * (.86 + .22 * Math.sin(u * 13 - t * .9 + ph)) - z); L.push([x + c - b - (i % 3 === 1 ? 9 * (1 - u) : 0), y - (i % 3 === 1 ? 7 : 0)]); R_.unshift([x + c + b + (i % 3 === 2 ? 9 * (1 - u) : 0), y - (i % 3 === 2 ? 7 : 0)]); } return [...L, ...R_]; };
      ve(q => { const h = 285 * len * (1 - tan * .35), k = w / 40; for (const [dx, r, m, ph] of [[-30, 22, .56, 1], [31, 24, .66, 3], [-14, 26, .82, 5], [15, 24, .9, 2]]) { da_(q, luoi(dx, r * k + 4, h * m + 8, ph), TO); da_(q, luoi(dx, r * k, h * m, ph), DEN); da_(q, luoi(dx, r * k * .5, h * m * .7, ph), TIM); } // lửa đen quanh lõi
        troiSao(q, luoi(0, 27 * k, h, 0), t * 9, SANG, 4); da_(q, luoi(0, 9 * k, h * .72, 0), SANG); da_(q, luoi(0, 4.5 * k, h * .6, 0), '#fff');
        for (const s of [-1, 1]) { const h = 58 * len * (1 - tan); da_(q, [[x + s * 48 - 13, GY + 3], [x + s * (74 + 8 * Math.sin(t * .6 + s)), GY - h], [x + s * 48 + 15, GY + 3]], DEN); da_(q, [[x + s * 48 - 5, GY + 3], [x + s * 68, GY - h * .6], [x + s * 48 + 7, GY + 3]], TIM); }
        for (let i = 0; i < 4; i++) { const u = (z * .05 + i * .25) % 1; da(q, x + Math.sin(i * 2.6 + z * .3) * 62, GY - 20 - u * 240 * len, z * .2 + i, .5 * (1 - tan), i); } }); },
      t => { const z = t - MO; if (z === 1 && gan(x, 62, 280, v)) { trung(a, 44, { tu: x }); } if (z === 5 && gan(x, 72, 290, v)) { trung(a, 106, { kind: 'launch', kb: 3, tu: x - 10 * f }); shake = 5; } });
  };
  A2.wu = { n: 'Hư Trụ', k: [[9, { torso: 26, head: -10, aF: 24, fF: 44, aB: -20, fB: 6 }], [24, { torso: -12, head: -10, aF: 128, fF: 160, aB: -104, fB: -136 }, { fn: huTru }], [13, { torso: 0, aF: 70, fF: 96 }]] };

  /* ---------- S+U: Kính Hư Không ---------- */
  const KINH = [[-6, -74], [22, -58], [30, -8], [20, 48], [-4, 72], [-24, 40], [-28, -14], [-20, -56]];
  const kinh = (q, x, y, f, k, t, loe = 0) => { const P = KINH.map(([u, v]) => [x + u * f * k * .8, y + v * k]); troiSao(q, P, t * 3, loe ? TRANG : SANG, 4 + loe * 3); for (const [A, B] of [[1, 5], [7, 3], [2, 6]]) vach(q, [P[A], [x + 2 * f, y - 6 * k], P[B]], 2, 'rgba(243,232,255,.5)'); const s = (t * 5) % 150 - 75; q.save(); duong(q, P); q.clip(); vach(q, [[x - 40, y + s + 24], [x + 40, y + s - 24]], 9, 'rgba(255,255,255,.35)'); q.restore(); };
  const moKinh = a => { a.counter = 46; add(52, t => { if (!a.counter || a.an !== 'su') return; const k = Math.min(1, (t + 1) / 5); ve(q => kinh(q, a.x + 48 * a.face, GY - 88, a.face, k, t)); }); };
  const voKinh = a => { a.counter = 0; const x = a.x + 52 * a.face, f = a.face; manh(x, GY - 92, 14, 7 * f, 1.2); add(4, () => { }, t => { if (t === 3 && (foe(a).x - a.x) * f > -10 && gan(x + 60 * f, 105, 150, foe(a))) trung(a, 62, { kb: 6, tu: a.x }); }); }; // hết giờ không ai đánh: kính vỡ, mảnh văng ra trước
  A2.su = { n: 'Kính Hư Không', k: [[4, { torso: -6, head: 4, aF: 74, fF: 104, aB: -50, fB: -70 }, { fn: moKinh, say: 'Đánh đi.' }], [42, { torso: -8, head: 5, aF: 78, fF: 100, aB: -56, fB: -78 }], [8, { torso: 20, aF: 92, fF: 90, aB: -80, fB: -96 }, { fn: voKinh }], [12, { torso: 8 }]] };
  const chuiQua = a => { const v = foe(a), x1 = a.x, f0 = a.face, s = v.x > a.x ? 1 : -1; let X = clamp(v.x + s * 104, 80, W - 80); if (Math.abs(X - v.x) < 60) X = clamp(v.x - s * 104, 80, W - 80);
    manh(x1 + 48 * f0, GY - 90, 12, 0, 1.1); for (const x of [x1, X]) duoi(18, t => { const k = Math.min(1, t / 4, (18 - t) / 7); ve(q => khe(q, x, GY - 86, 1.571, 96 * k, 30 * k, t)); }); a.x = X; a.face = v.x > X ? 1 : -1; };
  const xeBa = a => { const v = foe(a), [cx, cy] = nguc(v); [[-.75, 0], [.7, 4], [-.05, 9]].forEach(([n, t0], i) => add(t0 + 13, t => { const z = t - t0; if (z < 0) return; const u = ease(Math.min(1, (z + 1) / 4)), w = 1 - clamp((z - 4) / 9, 0, 1); ve(q => khe(q, cx, cy, n * a.face, 104 * u, (i === 2 ? 17 : 12) * w, t)); }, t => { if (t === t0 + 1 && gan(cx, 120, 260, v)) trung(a, i < 2 ? 36 : 92, i < 2 ? {} : { kind: 'launch', kb: 9 }); })); };
  A2.phan = { n: 'Kính Hư Không: xé sau lưng', k: [[7, { al: 0, torso: 10 }, { fn: chuiQua, say: 'Sau lưng.' }], [6, { al: 1, torso: -14, aF: 130, fF: 166, aB: 114, fB: 150 }], [13, { torso: 30, aF: 46, fF: 44, aB: 36, fB: 34 }, { at: 3, rake: 'FB', fn: xeBa }], [16, { torso: 16, aF: 36, fF: 60 }]] };

  /* ---------- I: Hắc Động ---------- */
  const hacDong = a => {
    const v = foe(a), f = a.face, x0 = a.x + 62 * f, y0 = GY - 100, X = clamp(clamp(v.x, a.x - 430, a.x + 430), 110, W - 110), SAP = 56; let x = x0, y = y0, bat = 0; const Y = GY - 100;
    const co = t => t < 9 ? 13 : t < SAP - 6 ? lerp(13, 40, ease(Math.min(1, (t - 9) / 9))) : Math.max(3, 40 * (1 - (t - SAP + 6) / 6));
    duoi(SAP, t => ve(q => HO(q, x, y, co(t), t, false))); add(SAP, () => { }, t => { if (t < 9) { x = lerp(x0, X, ease(t / 8)); y = lerp(y0, Y, t / 8); return; } x = X; y = Y; if (v.hp <= 0) return; shake = Math.max(shake, 4);
      const d = Math.abs(v.x - X); if (!bat && d < 265 && v.an !== 'dash') v.x = lerp(v.x, X, d > 90 ? .055 : .12); // hút dần: lướt là thoát
      if (t >= 15 && t % 8 === 0 && t < SAP - 4 && gan(X, 78, 260, v)) { if (trung(a, 21)) bat = 1; } if (bat) { giu(v); v.x = lerp(v.x, X, .25); v.alt = lerp(v.alt, 38 + Math.sin(t * .5) * 8, .2); } });
    add(SAP, t => ve(q => { HO(q, x, y, co(t), t, true); if (t > 9) for (let i = 0; i < 10; i++) { const u = 1 - ((t * .045 + i * .1) % 1), n = i * 2.4 + u * 2.6, r = 50 + 190 * u; q.globalAlpha = 1 - u; vach(q, [[X + Math.cos(n) * r, Y + Math.sin(n) * r * .6], [X + Math.cos(n + .1) * (r + 26), Y + Math.sin(n + .1) * (r + 26) * .6]], 3, i % 3 ? TO : TRANG); } q.globalAlpha = 1; }));
    add(SAP + 26, t => { const z = t - SAP; if (z < 0) return; const u = 1 - (1 - z / 26) ** 3; ve(q => { const R_ = 40 + 128 * u, P = []; for (let i = 0; i < 46; i++) { const n = i * .1366, r = R_ * (.86 + (h2(i, 3) ** 2.2) * .5); P.push([X + Math.cos(n) * r, Y + Math.sin(n) * r * .86]); } if (z < 5) da_(q, P, TRANG); else { q.save(); q.beginPath(); q.rect(-200, -200, W + 400, H + 400); q.ellipse(X, Y, R_ * u * .98, R_ * u * .84, 0, 0, 6.284); q.clip('evenodd'); troiSao(q, P, t, SANG, 5); q.restore(); } for (let i = 0; i < 6; i++) xet(q, [X + Math.cos(i * 1.05) * 30, Y + Math.sin(i * 1.05) * 24], [X + Math.cos(i * 1.05 + .2) * (R_ + 30), Y + Math.sin(i * 1.05 + .2) * (R_ + 10) * .8], i * 7 + (z >> 2), 2); }, 1 - clamp((z - 13) / 13, 0, 1)); },
      t => { if (t === SAP) { flash = 7; stop = 5; shake = 24; no(X, .8, SANG, TIM); manh(X, Y, 12, 0, 1.3); if (gan(X, 135, 280, v)) trung(a, 172, { kind: 'launch', kb: 8, tu: X - f }); } });
  };
  A2.i = { n: 'Hắc Động', k: [[14, { torso: -8, head: 4, aF: 58, fF: 118, aB: 34, fB: 92 }, { dark: 78, say: 'Biến mất đi.', fn: a => add(14, t => { const r = 3 + t * .8, x = a.x + 46 * a.face, y = GY - 100; ve(q => { tron(q, x, y, r + 4, TO); tron(q, x, y, r + 1, TRANG); tron(q, x, y, r, '#000'); for (let i = 0; i < 7; i++) { const n = i * .9 + t * .2, z = 60 * (1 - t / 15) + 12; vach(q, [[x + Math.cos(n) * z, y + Math.sin(n) * z], [x + Math.cos(n) * (z + 14), y + Math.sin(n) * (z + 14)]], 3, i % 2 ? SANG : TO); } }); }) }],
    [48, { torso: 12, head: -8, aF: 88, fF: 96, aB: -78, fB: -104 }, { fn: hacDong }], [10, { torso: -6, head: 6, aF: 104, fF: 140, aB: -90, fB: -120 }], [12, { torso: 4 }]] };

  /* ---------- W+I, K+U, K+I ---------- */
  const tinhTruy = a => {
    const v = foe(a), f = a.face, CX = clamp(v.x, 170, W - 170), CUOI = 62;
    duoi(98, t => { const k = Math.min(1, t / 9) * (1 - clamp((t - 84) / 14, 0, 1)); ve(q => { khe(q, CX, 38, .03, 250 * k, 34 * k, t); for (let i = 0; i < 4; i++) if ((t + i * 5) % 17 < 6) xet(q, [CX + (i - 1.5) * 110, 40], [CX + (i - 1.5) * 140 + 20, 96 + i % 2 * 26], (t >> 2) + i * 9, 2); }); }); // trời rách
    [-34, 26, -12, 38, -28, 14].forEach((lech, i) => { const t0 = 12 + i * 7, s = .8 + i % 3 * .16; let X = 0, x = 0, y = 0, het = 0; const n = 1.571 + (i % 2 ? .2 : -.2);
      add(t0 + 13, t => { const z = t - t0; if (z < 0 || het) return; ve(q => { const c = Math.cos(n), d = Math.sin(n); da_(q, [[x + d * 13 * s, y - c * 13 * s], [x - c * 150, y - d * 150], [x - d * 13 * s, y + c * 13 * s]], TO); da_(q, [[x + d * 6 * s, y], [x - c * 100, y - d * 100], [x - d * 6 * s, y]], SANG); da(q, x, y, n, s, i); }); }, t => { const z = t - t0; if (z < 0 || het) return; if (z === 0) X = clamp(v.x + lech, 60, W - 60); const u = Math.min(1, (z + 1) / 9) ** 1.4; x = X - Math.cos(n) * (1 - u) * 320; y = lerp(30, GY - 16, u);
        if (u >= 1) { het = 1; manh(X, GY - 10, 5, 0, .9); dust(X, GY, 5, 0, 6); shake = Math.max(shake, 7); if (gan(X, 58, 90, v)) trung(a, 23, { tu: X }); } }); });
    let X = CX, xong = 0; // cột đá cuối
    add(CUOI + 44, t => { const z = t - CUOI; if (z < -14) return; if (z < 0) return ve(q => { const u = (z + 14) / 14; tron(q, X, GY + 3, 78 * u, 'rgba(139,79,224,.5)', .15); tron(q, X, GY + 3, 66 * u, DEN, .15); }); const u = Math.min(1, z / 6) ** 1.8, y = lerp(-190, GY - 74, u), tan = clamp((z - 26) / 18, 0, 1);
      ve(q => { if (z < 7) { da_(q, [[X - 46, y - 30], [X - 20, y - 400], [X + 20, y - 400], [X + 46, y - 30]], TO); da_(q, [[X - 24, y - 30], [X - 9, y - 400], [X + 9, y - 400], [X + 24, y - 30]], TRANG); } q.save(); q.beginPath(); q.rect(-200, -300, W + 400, 300 + GY + 6); q.clip(); da(q, X, y, 1.571, 4, 2, .5 + .5 * Math.sin(z * .5)); q.restore(); }, 1 - tan); },
      t => { if (t === CUOI - 14) X = clamp(v.x, 90, W - 90); if (t === CUOI + 6 && !xong) { xong = 1; flash = 9; stop = 6; shake = 28; no(X, 1.2, SANG, TIM); manh(X, GY - 20, 18, 0, 1.6); if (gan(X, 98, 260, v)) trung(a, 150, { kind: 'launch', kb: 6, tu: X - f }); } });
  };
  const tinhVi = a => { // sao chổi: người tan thành trời sao, bay xuyên qua địch rồi hiện lại phía sau
    const v = foe(a), f = a.face, x0 = a.x, h0 = a.alt, d = (v.x - x0) * f, xa = d > 0 && d < 360, X = clamp(x0 + (xa ? d + 116 : 300) * f, 72, W - 72), cy = Math.max(0, (v.alt || 0) - 6), h1 = xa ? Math.max(26, cy) : 40, N = 11; let D = [], ok = 0, dut = 0;
    add(26, t => { if (D.length < 2) return; const m = D.slice(Math.max(0, t - N) * 1.2 | 0), n = m.length; if (n < 2) return; ve(q => { const L = [], R_ = []; m.forEach(([x, y], i) => { const u = i / (n - 1), w = 3 + 25 * u ** 1.4 * (1 - clamp((t - N) / 12, 0, 1)), A = m[Math.max(0, i - 1)], B = m[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, p = -(B[1] - A[1]) / l, r = (B[0] - A[0]) / l, k = i % 2 ? 1 : .72; L.push([x + p * w * k, y + r * w * k]); R_.unshift([x - p * w * k, y - r * w * k]); }); troiSao(q, [...L, ...R_], t * 4, SANG, 4); if (t < N + 1) { const [x, y] = m[n - 1]; tron(q, x, y, 21, SANG); tron(q, x, y, 14, '#fff'); for (let i = 0; i < 4; i++) { const k = i * 1.571 + t * .3; da_(q, [[x + Math.cos(k) * 42, y + Math.sin(k) * 42], [x + Math.cos(k + 1.5) * 7, y + Math.sin(k + 1.5) * 7], [x - Math.cos(k + 1.5) * 7, y - Math.sin(k + 1.5) * 7]], TRANG); } } }); },
      t => { if (dut || t > N) return; if (!con(a, 'ku')) { dut = 1; return; } const u = t / N; a.x = lerp(x0, X, u); a.alt = Math.max(2, u < .6 && xa ? lerp(h0, Math.max(12, cy + 4), u / .6) : lerp(xa ? Math.max(12, cy + 4) : h0, h1, xa ? (u - .6) / .4 : u)); a.vy = .4; D.push([a.x, GY - a.alt - 70]); if (!ok && Math.abs(v.x - a.x) < 58 && Math.abs((v.alt || 0) - a.alt) < 96 && v.hp > 0) { ok = 1; trung(a, 134, { kind: 'down', kb: 5, tu: x0 }); manh(v.x, GY - 80 - (v.alt || 0), 6, 4 * f); shake = 3; } if (t === N) { a.face = xa ? -f : f; a.vy = 2.4; } });
  };
  const trongLuc = a => {
    const v = foe(a), f = a.face, d = clamp((v.x - a.x) * f, 40, 330), X = clamp(a.x + d * f, 110, W - 110), RR = 104, DAP = 46; let bat = 0;
    duoi(DAP + 30, t => { const k = Math.min(1, t / 7) * (1 - clamp((t - DAP - 12) / 18, 0, 1)), n = t > DAP ? 1.25 : 1; ve(q => { tron(q, X, GY + 2, RR * k * n + 8, TO, .17); tron(q, X, GY + 2, RR * k * n + 3, DEN, .17); q.strokeStyle = SANG; q.lineWidth = 3; q.beginPath(); q.ellipse(X, GY + 2, RR * k * .74, RR * k * .11, 0, 0, 6.284); q.stroke(); for (let i = 0; i < 8; i++) { const u = i * .785 + t * .05; q.fillStyle = TRANG; for (const [cx, cy] of CO_TU[i]) q.fillRect(X + Math.cos(u) * RR * .87 * k - 5 + cx * 4, GY + Math.sin(u) * RR * .14 * k - 4 + cy * 2, 3.4, 2); } }); });
    const R0 = 92, cao = t => t < DAP - 6 ? lerp(-150, GY - 236, ease(Math.min(1, t / 26))) + Math.sin(t * .8) * 2 : lerp(GY - 236, GY - R0 * .72, clamp((t - DAP + 6) / 6, 0, 1) ** 1.7);
    const S0 = Array.from({ length: 44 }, (_, i) => { const n = i * .1428; return [Math.cos(n), Math.sin(n)]; });
    const veSao = (t, tren) => { if (tren !== t > DAP - 7) return; const y = cao(t), tan = clamp((t - DAP - 3) / 13, 0, 1), r = R0 * (1 + tan * .25); ve(q => { // hắc tinh: quả cầu sao, vành đai đá, quầng lửa đen
        const quang = (z, c) => da_(q, S0.map(([a, b], i) => { const m = r + z + (i % 2 ? 5 : 0) + 9 * h2(i, t >> 2); return [X + a * m, y + b * m]; }), c), vanh = tr => { for (const [m, w, c] of [[1.62, 13, DEN], [1.62, 7, TO], [1.44, 4, SANG]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.ellipse(X, y, r * m, r * m * .23, -.13, tr ? 0 : Math.PI, tr ? Math.PI : 6.284); q.stroke(); } for (let i = 0; i < 8; i++) { const n = (i * .785 + t * .045) % 6.283; if ((n < Math.PI) === tr) da(q, X + Math.cos(n) * r * 1.62, y + Math.sin(n) * r * .37 - Math.cos(n) * r * .2, n + 1.5, .42, i); } };
        vanh(false); quang(8, TO); quang(3, DEN); troiSao(q, S0.map(([a, b]) => [X + a * r, y + b * r]), t * 2, SANG, 4); q.save(); q.beginPath(); q.arc(X, y, r, 0, 6.284); q.clip(); q.fillStyle = 'rgba(7,5,15,.62)'; q.beginPath(); q.rect(X - r, y - r, r * 2, r * 2); q.arc(X - r * .3, y - r * .36, r * .98, 0, 6.284, true); q.fill(); q.restore(); vanh(true);
        if (t < DAP) for (let i = 0; i < 12; i++) { const u = (t * .09 + h2(i, 4)) % 1, a = X + (h2(i, 8) - .5) * RR * 1.8, b = lerp(y + r * .7, GY - 24, u); vach(q, [[a, b], [a, b + 30]], i % 3 ? 3 : 5, i % 3 ? TO : TRANG); } // sức ép
      }, (1 - tan) * Math.min(1, t / 5)); }; duoi(DAP + 16, t => veSao(t, false)); // lúc hạ thì nằm sau người, lúc nghiền thì trùm lên
    add(DAP + 16, t => veSao(t, true),
      t => { if (v.hp <= 0) return; const trong_ = Math.abs(v.x - X) < RR; if (trong_ && t > 5 && t < DAP) { v.alt = Math.max(0, (v.alt || 0) - 16); if (v.an !== 'dash' && !bat) v.x += (X - v.x) * .02; } if (t >= 8 && t < DAP - 3 && t % 7 === 1 && gan(X, RR, 300, v)) { if (trung(a, 21, { tu: X })) bat = 1; dust(v.x, GY, 4, 0, 6); shake = Math.max(shake, 7); } if (bat && t < DAP && v.hp > 0) { giu(v); v.alt = 0; } });
    add(DAP + 2, () => { }, t => { if (t === DAP) { flash = 7; stop = 5; shake = 26; no(X, 1.1, SANG, TIM); manh(X, GY - 12, 16, 0, 1.4); if (gan(X, RR + 14, 200, v)) trung(a, 160, { kind: 'down', kb: 2, tu: X - f }); } });
  };
  them(2, {
    ku: { n: 'Tinh Vĩ', k: [[7, { torso: -10, aF: 104, fF: 138, aB: -96, fB: -120 }, { fn: a => treo(a, 8, .5) }], [12, { al: 0, torso: 24 }, { fn: tinhVi }], [12, { al: 1, torso: 14, aF: 60, fF: 78, aB: -84, fB: -100 }]] },
    ki: { n: 'Hắc Tinh Giáng', k: [[13, { torso: -10, head: 6, aF: 138, fF: 170, aB: -132, fB: -160 }, { dark: 74, say: 'Quỳ xuống.', fn: a => treo(a, 13, .5) }], [48, { torso: 14, head: -14, aF: 44, fF: 62, aB: -40, fB: -54 }, { fn(a) { treo(a, 48, .42); trongLuc(a); } }], [14, { torso: 4, aF: 50, fF: 70 }]] },
    wi: { n: 'Vạn Tinh Trụy', k: [[15, { torso: -8, head: -8, aF: 142, fF: 168, aB: -60, fB: -84 }, { say: 'Sao rơi rồi.', dark: 118 }], [58, { torso: -12, head: -12, aF: 154, fF: 174, aB: -124, fB: -152 }, { fn: a => { tinhTruy(a); } }], [16, { torso: 22, head: -6, aF: 52, fF: 60, aB: -72, fB: -90 }], [14, { torso: 6 }]] }
  });
}
