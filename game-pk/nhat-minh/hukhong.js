/* Côn dạng 2: bộ chiêu Vua Hư Không (nạp sau chieu.js). Chất liệu: đá khắc cổ tự, trời sao, hố đen, trọng lực. Rồng chỉ còn ở đại tuyệt chiêu S+I (ult.js).
 * Hình vẽ ở nửa độ phân giải rồi phóng 2 lần cho cùng cỡ điểm ảnh với người. Sát thương ghi bằng số máu mất, xem shared/bo-phim.js. */
{
  const { them, nguc, gan, treo, no, giu, chu } = BOPHIM;
  const LUC = 1.18, trung = (a, d, o) => BOPHIM.trung(a, d * (window.HK_LUC || LUC), o); // LUC: hệ số chung của cả bộ, chỉnh theo đấu thử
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
  const kheP = (x, y, a, L, w) => { const c = Math.cos(a), s = Math.sin(a), P = []; for (let i = 0; i <= 10; i++) { const v = i / 5 - 1, h = w * (1 - v * v) * (i % 2 ? 1 : .72); P.push([x + c * v * L - s * h, y + s * v * L + c * h]); } for (let i = 9; i > 0; i--) { const v = i / 5 - 1, h = w * (1 - v * v) * (i % 2 ? .7 : 1); P.push([x + c * v * L + s * h, y + s * v * L - c * h]); } return P; }, khe = (q, x, y, a, L, w, t) => troiSao(q, kheP(x, y, a, L, w), t, TRANG, 3); // vết rách không gian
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

  /* ---------- Ấn Hư Không ----------
   * J J J, U, W+U, S+U, K+U trúng: khắc một ấn lên địch (tối đa 3, giữ 8 giây). I, K+I, W+I trúng: mọi ấn nổ lần lượt. */
  const soAn = a => a.anHK > 0 && T - a.anT < 480 ? a.anHK : 0;
  const khacAn = a => {
    const v = foe(a); if (v.hp <= 0) return; a.anHK = Math.min(3, soAn(a) + 1); a.anT = T; const id = a.anId = (a.anId || 0) + 1, moi = a.anHK - 1;
    add(480, t => { if (a.anId !== id || !a.anHK || (t > 420 && t % 8 < 3)) return; const y = GY - (v.alt || 0) - 172; ve(q => { for (let i = 0; i < a.anHK; i++) { const n = i * 2.094 + t * .06, z = i === moi && t < 10 ? 1 + (10 - t) * .16 : 1; tron(q, v.x + Math.cos(n) * 34, y + Math.sin(n) * 9, 15 * z, 'rgba(139,79,224,.35)'); da(q, v.x + Math.cos(n) * 34, y + Math.sin(n) * 9, -1.571, .46 * z, i * 3 + 1); } }); });
  };
  const noAn = (a, d = 34) => {
    const n = soAn(a), v = foe(a); a.anHK = 0; if (!n) return; const [x, y] = nguc(v); add(46, t => { if (t > 3) chu('ẤN NỔ ×' + n, x, y - 96 - t * .5, t % 6 < 3 ? '#ffffff' : SANG, 17); });
    for (let i = 0; i < n; i++) { const k = -.9 + i * .9, t0 = 4 + i * 5; add(t0 + 13, t => { const z = t - t0; if (z < 0) return; const [cx, cy] = nguc(v), u = ease(Math.min(1, (z + 1) / 3)), w = 1 - clamp((z - 3) / 9, 0, 1); ve(q => { khe(q, cx, cy, k, 120 * u, 17 * w, t); khe(q, cx, cy, k + 1.571, 70 * u, 11 * w, t); }); }, t => { if (t === t0 + 1 && v.hp > 0) { trung(a, d, { tu: v.x - 10 * a.face }); shake = Math.max(shake, 14); const [cx, cy] = nguc(v); manh(cx, cy, 7, 0, 1); } }); }
  };

  /* ---------- J J J: cú kết để lại vết rách, vết rách nổ sau một nhịp ---------- */
  const xeKhongGian = a => { const f = a.face, v = foe(a), x = a.x + 118 * f, y = GY - 78, N = 13; add(N + 15, t => { const u = ease(Math.min(1, (t + 1) / 4)), z = t - N, w = z < 0 ? 5 + t * .4 : 24 * (1 - clamp((z - 2) / 11, 0, 1)); if (w > .4) ve(q => { for (const n of [-.75, .75]) khe(q, x, y, n, (z < 0 ? 74 : 112) * u, w, t); if (z >= 0 && z < 4) tron(q, x, y, 30 - z * 6, '#fff'); }); }, t => { if (t === N) { manh(x, y, 9, 3 * f, 1); shake = Math.max(shake, 5); if (gan(x, 105, 190, v) && trung(a, 62, { kind: 'launch', kb: 5, tu: x - 20 * f })) khacAn(a); } }); };
  A2.j3 = { n: 'Song Trảo Phá', k: [[9, { torso: -16, head: 4, aF: 132, fF: 168, aB: 118, fB: 156, x: 40 }], [6, { torso: 34, aF: 44, fF: 40, aB: 36, fB: 34, x: 58 }, { at: 3, hit: [100, 170, 6, 'down'], rake: 'FB', shake: 7, fn: xeKhongGian }], [17, { torso: 26, aF: 30, fF: 48, aB: 20, fB: 40, x: 58 }]] };

  /* ---------- U: Quần Long Xuất Uyên ---------- */
  /* một con rồng theo vết đã bay D (đầu ở D[0]). s: cỡ đầu, w: bề dày thân */
  const veRong = (D, s, w, al = 1, vua = 0, t = 0) => { if (D.length < 3 || al <= 0) return; const A = g.globalAlpha; g.globalAlpha = A * al; serpent([...D].reverse(), w); const [x, y] = D[0], [u, v] = D[2], k = Math.atan2(y - v, x - u), f = Math.cos(k) >= 0 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(f > 0 ? k : k - Math.PI); if (vua) dragonKing(0, 0, f, s, t, .95, 0, false); else dragonHead(0, 0, f, s); g.restore(); g.globalAlpha = A; };
  const quanLong = a => { // ba vết rách mở sau lưng, sáu con rồng con lao ra uốn mình đuổi địch, rồi một con rồng lớn ngoạm chốt
    const f = a.face, v = foe(a), CG = [[-52, -128], [-14, -186], [-84, -182]], G = CG.map(([x, y]) => [a.x + x * f, GY - a.alt + y]), TH = 38; let dut = 0;
    const S = Array.from({ length: 7 }, (_, i) => ({ i, to: i === 6, t0: i === 6 ? TH : 7 + i * 4, c: i === 6 ? 1 : i % 3, st: 0, D: [], n: 0, da: 0, k: 0, x: 0, y: 0 }));
    add(104, t => {
      const mo = Math.min(1, t / 6) * (1 - clamp((t - TH - 10) / 10, 0, 1)) * (dut && t < TH ? 0 : 1); if (mo > 0) ve(q => G.forEach(([x, y], i) => { const p = i === 1 && t > 28 ? 1 + Math.min(1, (t - 28) / 10) * .8 : 1; khe(q, x, y, 1.571 - .35 * f, 54 * mo * p, 19 * mo * p, t + i * 20); }));
      for (const m of S) if (m.st) veRong(m.D, m.to ? .4 : .5, m.to ? 40 : 17, m.st === 2 ? 1 - m.n / 9 : 1, m.to, t);
    }, t => {
      if (!con(a, 'u') && t < TH) dut = 1; const [cx, cy] = nguc(v);
      for (const m of S) {
        if (m.st === 3) continue;
        if (!m.st) { if (t < m.t0) continue; if (dut) { m.st = 3; continue; } m.st = 1; [m.x, m.y] = G[m.c]; m.k = Math.atan2(cy - m.y, cx - m.x) + (m.to ? 0 : (m.i % 2 ? .75 : -.75)); if ((cx - m.x) * f < 0) m.k = f > 0 ? .3 : Math.PI - .3; m.D = [[m.x, m.y], [m.x - 4 * f, m.y - 1], [m.x - 8 * f, m.y - 2]]; if (m.to) shake = Math.max(shake, 5); }
        m.n++; const V_ = m.to ? 24 : 19; if (!m.da) { let d = Math.atan2(cy - m.y, cx - m.x) - m.k; d = Math.atan2(Math.sin(d), Math.cos(d)); if (m.n < 26) m.k += clamp(d, -.17, .17); } const uon = m.to ? 0 : Math.sin(m.n * .7 + m.i) * 3.2;
        m.x += Math.cos(m.k) * V_ - Math.sin(m.k) * uon; m.y = Math.min(GY - (m.to ? 34 : 16), m.y + Math.sin(m.k) * V_ + Math.cos(m.k) * uon); m.D.unshift([m.x, m.y]); if (m.D.length > (m.to ? 15 : 9)) m.D.pop();
        if (m.st === 2) { if (m.n > 8) m.st = 3; continue; }
        if (!m.da && Math.abs(cx - m.x) < (m.to ? 62 : 36) && Math.abs(cy - m.y) < 72 && v.hp > 0 && v.an !== 'dash') { m.da = 1; if (m.to) { if (trung(a, 94, { tu: m.x - 20 * f, kb: 8, kind: 'launch' })) khacAn(a); manh(cx, cy, 12, 5 * f, 1.3); shake = 5; } else { trung(a, 26, { tu: m.x - 20 * f, kb: .5 }); manh(m.x, m.y, 3, 3 * f, .7); } }
        if (m.da && ++m.da > (m.to ? 9 : 4) || m.n > 40 || m.x < -120 || m.x > W + 120) { m.st = 2; m.n = 0; } // bay xuyên qua rồi tan vào hư không
      }
    });
  };
  A2.u = { n: 'Quần Long Xuất Uyên', k: [[8, { torso: -10, head: 4, aF: 116, fF: 150, aB: -60, fB: -84 }, { fn: quanLong }], [24, { torso: 12, head: -8, aF: 92, fF: 98, aB: -66, fB: -90 }], [6, { torso: -14, head: 4, aF: 138, fF: 164, aB: -80, fB: -104 }], [16, { torso: 24, head: -8, aF: 80, fF: 84, aB: -60, fB: -84 }]] };

  /* ---------- W+U: Hư Trụ Khai Thiên ---------- */
  const motTru = (a, x, cho, s_, cuoi) => { // đất nứt ra, cột bóng sao phun ngược lên trời
    const v = foe(a), f = a.face, MO = 9;
    duoi(46 + cho, t0 => { const t = t0 - cho; if (t < 0) return; ve(q => { const u = Math.min(1, t / MO), tan = clamp((t - 32) / 12, 0, 1), r = 58 * s_ * u * (1 - tan); tron(q, x, GY + 2, r + 8, TO, .16); tron(q, x, GY + 2, r + 3, DEN, .16); for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1; vach(q, [[x, GY + 2], [x + d * r * (.7 + i * .1), GY + (i - 2) * 3], [x + d * r * (1.15 + i * .12), GY + (i - 2) * 5]], 3, i % 3 ? THAM : SANG); } }); });
    add(46 + cho, t0 => { const t = t0 - cho, z = t - MO; if (z < 0) return; const len = z < 5 ? ease((z + 1) / 5) : 1, tan = clamp((z - 18) / 14, 0, 1), top = GY - 268 * len, w = 40 * (1 - tan) ** .8; if (w < 1) return;
      const luoi = (dx, r, h, ph, z = 0) => { const L = [], R_ = [], n = 12; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(GY + 4, GY - h, u), c = Math.sin(u * 6.5 - t * .55 + ph) * 15 * u + dx * (1 + u * .5), b = Math.max(0, r * (1 - u) ** .62 * (.86 + .22 * Math.sin(u * 13 - t * .9 + ph)) - z); L.push([x + c - b - (i % 3 === 1 ? 9 * (1 - u) : 0), y - (i % 3 === 1 ? 7 : 0)]); R_.unshift([x + c + b + (i % 3 === 2 ? 9 * (1 - u) : 0), y - (i % 3 === 2 ? 7 : 0)]); } return [...L, ...R_]; };
      ve(q => { q.translate(x, GY); q.scale(s_, s_); q.translate(-x, -GY); const h = 285 * len * (1 - tan * .35), k = w / 40; for (const [dx, r, m, ph] of [[-30, 22, .56, 1], [31, 24, .66, 3], [-14, 26, .82, 5], [15, 24, .9, 2]]) { da_(q, luoi(dx, r * k + 4, h * m + 8, ph), TO); da_(q, luoi(dx, r * k, h * m, ph), DEN); da_(q, luoi(dx, r * k * .5, h * m * .7, ph), TIM); } // lửa đen quanh lõi
        troiSao(q, luoi(0, 27 * k, h, 0), t * 9, SANG, 4); da_(q, luoi(0, 9 * k, h * .72, 0), SANG); da_(q, luoi(0, 4.5 * k, h * .6, 0), '#fff');
        for (const s of [-1, 1]) { const h = 58 * len * (1 - tan); da_(q, [[x + s * 48 - 13, GY + 3], [x + s * (74 + 8 * Math.sin(t * .6 + s)), GY - h], [x + s * 48 + 15, GY + 3]], DEN); da_(q, [[x + s * 48 - 5, GY + 3], [x + s * 68, GY - h * .6], [x + s * 48 + 7, GY + 3]], TIM); }
        for (let i = 0; i < 4; i++) { const u = (z * .05 + i * .25) % 1; da(q, x + Math.sin(i * 2.6 + z * .3) * 62, GY - 20 - u * 240 * len, z * .2 + i, .5 * (1 - tan), i); } }); },
      t0 => { const z = t0 - cho - MO; if (z === 0) { shake = Math.max(shake, 5); } if (z === 1 && gan(x, 66 * s_, 300, v)) trung(a, cuoi ? 62 : 44, { tu: x, kb: 0 }); if (z === 5 && cuoi && gan(x, 78 * s_, 320, v)) { if (trung(a, 128, { kind: 'launch', kb: 3, tu: x - 10 * f })) khacAn(a); shake = 5; } });
  };
  const huTru = a => { const x = clamp(foe(a).x, 60, W - 60); motTru(a, x, 0, 1.3, 1); motTru(a, x - 78, 5, .74, 0); motTru(a, x + 78, 5, .74, 0); }; // trồi ngay dưới chân địch, hai cột nhỏ kẹp hai bên chặn đường lách
  A2.wu = { n: 'Hư Trụ Khai Thiên', k: [[9, { torso: 26, head: -10, aF: 24, fF: 44, aB: -20, fB: 6 }], [24, { torso: -12, head: -10, aF: 128, fF: 160, aB: -104, fB: -136 }, { fn: huTru }], [18, { torso: 0, aF: 70, fF: 96 }]] };

  /* ---------- S+U: Kính Hư Không ---------- */
  const KINH = [[-6, -74], [22, -58], [30, -8], [20, 48], [-4, 72], [-24, 40], [-28, -14], [-20, -56]];
  const kinh = (q, x, y, f, k, t, loe = 0) => { const P = KINH.map(([u, v]) => [x + u * f * k * .8, y + v * k]); troiSao(q, P, t * 3, loe ? TRANG : SANG, 4 + loe * 3); for (const [A, B] of [[1, 5], [7, 3], [2, 6]]) vach(q, [P[A], [x + 2 * f, y - 6 * k], P[B]], 2, 'rgba(243,232,255,.5)'); const s = (t * 5) % 150 - 75; q.save(); duong(q, P); q.clip(); vach(q, [[x - 40, y + s + 24], [x + 40, y + s - 24]], 9, 'rgba(255,255,255,.35)'); q.restore(); };
  const moKinh = a => { a.counter = 46; add(52, t => { if (!a.counter || a.an !== 'su') return; const k = Math.min(1, (t + 1) / 5); ve(q => kinh(q, a.x + 48 * a.face, GY - 88, a.face, k, t)); }); };
  const voKinh = a => { a.counter = 0; const x = a.x + 52 * a.face, f = a.face; manh(x, GY - 92, 14, 7 * f, 1.2); add(4, () => { }, t => { if (t === 3 && (foe(a).x - a.x) * f > -10 && gan(x + 80 * f, 140, 170, foe(a))) trung(a, 96, { kb: 8, tu: a.x, kind: 'down' }) && khacAn(a); }); }; // hết giờ không ai đánh: kính vỡ, mảnh văng ra trước
  A2.su = { n: 'Kính Hư Không', k: [[4, { torso: -6, head: 4, aF: 74, fF: 104, aB: -50, fB: -70 }, { fn: moKinh, say: 'Đánh đi.' }], [42, { torso: -8, head: 5, aF: 78, fF: 100, aB: -56, fB: -78 }], [8, { torso: 20, aF: 92, fF: 90, aB: -80, fB: -96 }, { fn: voKinh }], [12, { torso: 8 }]] };
  const chuiQua = a => { const v = foe(a), x1 = a.x, f0 = a.face, s = v.x > a.x ? 1 : -1; let X = clamp(v.x + s * 104, 80, W - 80); if (Math.abs(X - v.x) < 60) X = clamp(v.x - s * 104, 80, W - 80);
    manh(x1 + 48 * f0, GY - 90, 12, 0, 1.1); for (const x of [x1, X]) duoi(18, t => { const k = Math.min(1, t / 4, (18 - t) / 7); ve(q => khe(q, x, GY - 86, 1.571, 96 * k, 30 * k, t)); }); a.x = X; a.face = v.x > X ? 1 : -1; };
  const NGUNG = 32, dinhChi = a => { // thời gian ngừng quanh địch: tám vết rách lần lượt hiện ra mà chưa đau, búng tay một cái thì tất cả cùng nổ
    const v = foe(a), x0 = v.x, h0 = v.alt || 0, y0 = GY - 74 - h0, K_ = Array.from({ length: 8 }, (_, i) => [i * 2.4, 26 * Math.cos(i * 1.9), 34 * Math.sin(i * 2.7), 62 + 30 * h2(i, 3)]);
    add(NGUNG + 20, t => ve(q => { const z = t - NGUNG, al = z < 0 ? Math.min(1, t / 6) : Math.max(0, 1 - z / 6); if (al > 0) { q.globalAlpha = al; for (const [r, w, c] of [[108, 7, DEN], [108, 3, SANG], [84, 2, TO]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(x0, y0, r, 0, 6.284); q.stroke(); } for (let i = 0; i < 12; i++) { const n = i * .5236 - 1.571; vach(q, [[x0 + Math.cos(n) * 92, y0 + Math.sin(n) * 92], [x0 + Math.cos(n) * 104, y0 + Math.sin(n) * 104]], i % 3 ? 3 : 6, TRANG); } const n = -1.571 + (t / 4 | 0) * .785; vach(q, [[x0, y0], [x0 + Math.cos(n) * 76, y0 + Math.sin(n) * 76]], 5, SANG); q.globalAlpha = 1; }
      K_.forEach(([n, dx, dy, L], i) => { const t0 = i * 3.4 + 2, u = clamp((t - t0) / 3, 0, 1); if (!u) return; const w = z < 0 ? 4 : 19 * (1 - clamp((z - 3) / 13, 0, 1)); if (w > .5) khe(q, x0 + dx, y0 + dy, n, L * u * (z < 0 ? 1 : 1.35), w, t + i * 9); }); if (z >= 0 && z < 5) tron(q, x0, y0, 50 - z * 8, '#fff'); }),
      t => { if (v.hp <= 0) return; if (t < NGUNG) { giu(v); v.x = x0; v.alt = h0; v.slide = 0; } if (t >= NGUNG && t < NGUNG + 12 && t % 2 === 0) trung(a, 24, { tu: x0 - 5 * a.face, kb: 0 }); if (t === NGUNG + 13) { if (trung(a, 128, { kind: 'launch', kb: 9 })) khacAn(a); manh(x0, y0, 16, 6 * a.face, 1.3); shake = 5; } });
  };
  A2.phan = { n: 'Kính Hư Không: thời gian ngừng', k: [[7, { al: 0, torso: 10 }, { fn: chuiQua, say: 'Dừng.' }], [6, { al: 1, torso: -14, head: 4, aF: 112, fF: 148, aB: -60, fB: -84 }], [NGUNG, { torso: -6, head: 6, aF: 96, fF: 128, aB: -70, fB: -96 }, { fn: dinhChi }], [8, { torso: 18, head: -4, aF: 64, fF: 72, aB: -84, fB: -104 }], [14, { torso: 8 }]] };

  /* ---------- I: Hắc Động ---------- */
  const hacDong = a => {
    const v = foe(a), f = a.face, x0 = a.x + 62 * f, y0 = GY - 100, X = clamp(clamp(v.x, a.x - 520, a.x + 520), 110, W - 110), SAP = 62; let x = x0, y = y0, bat = 0; const Y = GY - 100;
    const co = t => t < 9 ? 13 : t < SAP - 6 ? lerp(13, 64, ease(Math.min(1, (t - 9) / 14))) + Math.sin(t * .5) * 2 : Math.max(3, 64 * (1 - (t - SAP + 6) / 6));
    duoi(SAP, t => ve(q => HO(q, x, y, co(t), t, false))); add(SAP, () => { }, t => { if (t < 9) { x = lerp(x0, X, ease(t / 8)); y = lerp(y0, Y, t / 8); return; } x = X; y = Y; if (v.hp <= 0) return; shake = Math.max(shake, 4);
      const d = Math.abs(v.x - X); if (!bat && d < 420 && v.an !== 'dash') v.x = lerp(v.x, X, d > 90 ? .075 : .14); // hút dần: lướt là thoát
      if (t >= 15 && t % 6 === 0 && t < SAP - 4 && gan(X, 96, 280, v)) { if (trung(a, 22)) bat = 1; } if (bat) { giu(v); v.x = lerp(v.x, X, .25); v.alt = lerp(v.alt, 38 + Math.sin(t * .5) * 8, .2); } });
    add(SAP, t => ve(q => { HO(q, x, y, co(t), t, true); if (t > 9) for (let i = 0; i < 7; i++) { const u = 1 - ((t * .03 + i / 7) % 1), n = i * 2.1 + u * 4.2, r = 60 + 210 * u; q.globalAlpha = Math.min(1, (1 - u) * 2); da(q, X + Math.cos(n) * r, Math.min(GY - 8, Y + Math.sin(n) * r * .6), n + t * .2, .35 + .5 * u, i); } if (t > 9) for (let i = 0; i < 16; i++) { const u = 1 - ((t * .045 + i * .0625) % 1), n = i * 2.4 + u * 2.6, r = 70 + 250 * u; q.globalAlpha = 1 - u; vach(q, [[X + Math.cos(n) * r, Y + Math.sin(n) * r * .6], [X + Math.cos(n + .1) * (r + 26), Y + Math.sin(n + .1) * (r + 26) * .6]], 3, i % 3 ? TO : TRANG); } q.globalAlpha = 1; }), () => { });
    add(SAP + 26, t => { const z = t - SAP; if (z < 0) return; const u = 1 - (1 - z / 26) ** 3; ve(q => { const R_ = 50 + 178 * u, P = []; for (let i = 0; i < 46; i++) { const n = i * .1366, r = R_ * (.86 + (h2(i, 3) ** 2.2) * .5); P.push([X + Math.cos(n) * r, Y + Math.sin(n) * r * .86]); } if (z < 5) da_(q, P, TRANG); else { q.save(); q.beginPath(); q.rect(-200, -200, W + 400, H + 400); q.ellipse(X, Y, R_ * u * .98, R_ * u * .84, 0, 0, 6.284); q.clip('evenodd'); troiSao(q, P, t, SANG, 5); q.restore(); } for (let i = 0; i < 6; i++) xet(q, [X + Math.cos(i * 1.05) * 30, Y + Math.sin(i * 1.05) * 24], [X + Math.cos(i * 1.05 + .2) * (R_ + 30), Y + Math.sin(i * 1.05 + .2) * (R_ + 10) * .8], i * 7 + (z >> 2), 2); }, 1 - clamp((z - 13) / 13, 0, 1)); },
      t => { if (t === SAP) { flash = 7; stop = 5; shake = 24; no(X, .8, SANG, TIM); manh(X, Y, 12, 0, 1.3); if (gan(X, 180, 320, v)) { trung(a, 96, { tu: X - f, kb: 0 }); trung(a, 170, { kind: 'launch', kb: 8, tu: X - f }); noAn(a); } } });
    add(SAP + 24, t => { const z = t - SAP; if (z < 0) return; const w = 74 * (1 - (z / 24) ** 2) * Math.min(1, (z + 1) / 3); ve(q => { for (const [k, c] of [[1.25, DEN], [1, TO], [.66, SANG], [.34, '#fff']]) { const P = []; for (let i = 0; i <= 14; i++) P.push([X - w * k * (.8 + .4 * h2(i, (t >> 1) + 3)), -60 + i * (GY + 64) / 14]); for (let i = 14; i >= 0; i--) P.push([X + w * k * (.8 + .4 * h2(i + 20, (t >> 1) + 3)), -60 + i * (GY + 64) / 14]); da_(q, P, c); } }); }, () => { }); // cột sáng dựng lên trời lúc hố đen sập
  };
  A2.i = { n: 'Hắc Động', k: [[14, { torso: -8, head: 4, aF: 58, fF: 118, aB: 34, fB: 92 }, { dark: 96, say: 'Biến mất đi.', fn: a => add(14, t => { const r = 3 + t * .8, x = a.x + 46 * a.face, y = GY - 100; ve(q => { tron(q, x, y, r + 4, TO); tron(q, x, y, r + 1, TRANG); tron(q, x, y, r, '#000'); for (let i = 0; i < 7; i++) { const n = i * .9 + t * .2, z = 60 * (1 - t / 15) + 12; vach(q, [[x + Math.cos(n) * z, y + Math.sin(n) * z], [x + Math.cos(n) * (z + 14), y + Math.sin(n) * (z + 14)]], 3, i % 2 ? SANG : TO); } }); }) }],
    [54, { torso: 12, head: -8, aF: 88, fF: 96, aB: -78, fB: -104 }, { fn: hacDong }], [10, { torso: -6, head: 6, aF: 104, fF: 140, aB: -90, fB: -120 }], [12, { torso: 4 }]] };

  /* ---------- W+I, K+U, K+I ---------- */
  const longKhac = a => { // rạch một vết cắt không gian ngang trời, nửa đầu rồng chui ra từ vết cắt, há miệng khạc luồng lửa hư không xuống đầu địch, chốt bằng một cục hắc cầu
    const v = foe(a), f = a.face, Y = 40, NG = .82, CN = Math.cos(NG), SN = Math.sin(NG), SZ = .76, LO = 16, KHAC = 36, HET = 66, NO = 73, VE = 80, XONG = 102, CX = clamp(v.x - 70 * f, 200, W - 200); let X = clamp(v.x, 120, W - 120), bat = 0, xong = 0;
    const mo = t => ease(Math.min(1, t / 12)) * (1 - ease(clamp((t - VE - 6) / 14, 0, 1))), lo = t => ease(clamp((t - LO) / 12, 0, 1)) * (1 - ease(clamp((t - VE) / 10, 0, 1))), ha = t => t < KHAC - 8 ? .25 + .5 * clamp((t - LO) / 8, 0, 1) : t < KHAC ? .3 : t < HET ? 1 : t < HET + 3 ? .35 : t < NO + 4 ? 1 : .3;
    const giat = t => t >= KHAC && t < HET ? Math.sin(t * 1.9) * 3 : t >= HET - 1 && t < HET + 4 ? -14 : 0, HX = () => clamp(X - 172 * f, CX - 175, CX + 175), ra = t => -190 + 232 * lo(t) + giat(t), goc_ = t => NG + Math.sin(t / 7) * .035, mieng = t => { const d = ra(t), k = goc_(t), u = 178 * SZ, w = (30 + 16 * ha(t)) * SZ; return [HX() + (d * CN + u * Math.cos(k) - w * Math.sin(k)) * f, Y + d * SN + u * Math.sin(k) + w * Math.cos(k)]; };
    const cat_ = t => kheP(CX, Y - 2, .03, 262 * ease(Math.min(1, t / 7)), (t < 7 ? 5 : lerp(5, 36, ease(Math.min(1, (t - 7) / 8))) + 7 * lo(t) + Math.sin(t * .4) * 1.5) * mo(t + 8)); // vết cắt: một đường mảnh xoẹt ngang trời, rồi mới há ra
    duoi(XONG, t => { if (mo(t + 8) > .03) ve(q => { troiSao(q, cat_(t), t, TRANG, 3); if (t < 9) vach(q, [[CX - 290 * Math.min(1, t / 6), Y - 8], [CX + 290 * Math.min(1, t / 6), Y + 6]], 9 - t, '#fff'); for (let i = 0; i < 4; i++) if (t > 8 && (t + i * 5) % 17 < 6) xet(q, [CX + (i - 1.5) * 110, Y + 6], [CX + (i - 1.5) * 140 + 20, Y + 62 + i % 2 * 26], (t >> 2) + i * 9, 2); }); });
    add(XONG, t => {
      if (lo(t) > .02) { const hx = HX(), P = cat_(t), N_ = P.length; g.save(); g.beginPath(); P.slice(10).concat([P[0]]).reverse().forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x, y)); g.lineTo(CX + 420, Y + 20); g.lineTo(CX + 420, H); g.lineTo(CX - 420, H); g.lineTo(CX - 420, Y + 20); g.closePath(); if (N_) g.clip(); dragonKing(hx + ra(t) * CN * f, Y + ra(t) * SN, f, SZ, t, ha(t), goc_(t), false); g.restore(); } // mép trên vết cắt che phần cổ còn nằm trong hư không
      ve(q => {
        const [mx, my] = mieng(t);
        if (t >= KHAC - 12 && t < KHAC) { const u = (t - KHAC + 12) / 12; for (let i = 0; i < 14; i++) { const n = i * 2.4, d = (1 - ((t * .09 + i * .071) % 1)) * 120; vach(q, [[mx + Math.cos(n) * d, my + Math.sin(n) * d * .8], [mx + Math.cos(n) * (d + 18), my + Math.sin(n) * (d + 18) * .8]], 3, i % 3 ? TO : TRANG); } tron(q, mx, my, 22 * u + 4, TO); tron(q, mx, my, 14 * u + 2, '#fff'); } // hít hơi
        if (t >= KHAC && t < HET + 4) { // luồng lửa: loe dần xuống đất, mép cuộn chảy xuống
          const dau = ease(Math.min(1, (t - KHAC + 1) / 5)), day = lerp(my, GY + 4, dau), tan = clamp((t - HET) / 4, 0, 1), dinh = lerp(my - 6, GY, tan * .8);
          const lua = (w0, w1, ph) => { const L = [], R2 = [], n = 16; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(dinh, day, u), w = lerp(w0, w1, u ** .8) * (1 + .2 * Math.sin(u * 11 - t * 1.1 + ph)) * (dau < 1 ? 1 - u ** 5 : 1) + (i % 2 ? 7 * u : 0), c = Math.sin(u * 5 - t * .6 + ph) * 7 * u; L.push([mx + (X - mx) * u + c - w, y]); R2.unshift([mx + (X - mx) * u + c + w, y]); } return [...L, ...R2]; };
          da_(q, lua(17, 78, 0), TO); da_(q, lua(14, 70, 0), DEN); troiSao(q, lua(11, 56, .4), t * 10, SANG, 2); da_(q, lua(8, 34, .8), TO); da_(q, lua(5, 22, 1.1), SANG); da_(q, lua(3, 11, 1.4), '#fff');
          if (dau >= 1) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = ((t * .07 + i * .083) % 1), x = X + s * (30 + u * 150), h = 58 * (1 - u) * (1 - tan); da_(q, [[x - 15, GY + 5], [x + s * 24, GY - h - 7], [x + 15, GY + 5]], i % 4 < 2 ? TO : DEN); da_(q, [[x - 7, GY + 5], [x + s * 17, GY - h * .6], [x + 8, GY + 5]], i % 4 < 2 ? SANG : TIM); }
        }
        if (t >= HET + 2 && t < NO) { const u = ((t - HET - 2) / (NO - HET - 2)) ** 1.4, y = lerp(my + 10, GY - 34, u), cx_ = X; { const X = lerp(mx, cx_, u), r = 44; for (let i = 3; i > 0; i--) tron(q, X - (cx_ - mx) * .09 * i, y - i * 24, r * (1 - i * .2), i % 2 ? TO : TIM); tron(q, X, y, r + 8, TO); tron(q, X, y, r + 3, '#fff'); tron(q, X, y, r, '#000'); vach(q, [[X - r * 1.6, y + 6], [X + r * 1.6, y - 6]], 6, SANG); } } // hắc cầu
        if (t >= NO && t < NO + 20) { const z = t - NO, u = 1 - (1 - z / 20) ** 3, r = 50 + 130 * u, P = Array.from({ length: 40 }, (_, i) => { const n = i * .157, m = r * (.84 + h2(i, 6) ** 2 * .5); return [X + Math.cos(n) * m, GY - 44 + Math.sin(n) * m * .8]; }); q.save(); q.beginPath(); q.rect(-200, -200, W + 400, 200 + GY + 6); q.clip(); if (z < 4) da_(q, P, TRANG); else { q.beginPath(); q.rect(-200, -200, W + 400, H + 400); q.ellipse(X, GY - 44, r * u, r * u * .8, 0, 0, 6.284); q.clip('evenodd'); q.globalAlpha = 1 - clamp((z - 12) / 8, 0, 1); troiSao(q, P, t, SANG, 5); } q.restore(); }
      });
    }, t => {
      if (t === LO + 4) shake = Math.max(shake, 14); if (t < NO - 3 && v.hp > 0 && !bat) X = clamp(X + clamp(v.x - X, -4, 4), 110, W - 110); // rồng rê đầu theo địch, chậm hơn người chạy
      if (t >= KHAC + 4 && t < HET) { shake = Math.max(shake, 7); if (t % 3 === 0) dust(X + rnd(-60, 60), GY, 2, 0, 7); if (t % 4 === 0 && gan(X, 82, 330, v) && trung(a, 24, { tu: X, kb: 0 })) bat = 1; } if (bat && t < NO && v.hp > 0) { giu(v); v.x = lerp(v.x, X, .1); v.alt = lerp(v.alt || 0, 6, .3); }
      if (t === NO && !xong) { xong = 1; flash = 9; stop = 6; shake = 34; no(X, 1.4, SANG, TIM); manh(X, GY - 20, 20, 0, 1.6); if (gan(X, 146, 300, v)) { trung(a, 84, { tu: X - f, kb: 0 }); trung(a, 160, { kind: 'launch', kb: 6, tu: X - f }); noAn(a); } }
    });
  };
  const tinhVi = a => { // sao chổi ba nhát: người tan thành trời sao, xuyên qua địch, vòng lên bổ chéo ngược lại, rồi xuyên thêm nhát cuối
    const v = foe(a), f = a.face, x0 = a.x, h0 = a.alt, d = (v.x - x0) * f, xa = d > 0 && d < 420, N = xa ? 9 : 11, SO = xa ? 3 : 1, D = [], NO = []; let dut = 0, L_ = [];
    const chang = i => { const vx = v.x, vh = Math.max(12, (v.alt || 0) - 2), s = i % 2 ? -f : f, A = [a.x, a.alt], B = !xa ? [clamp(x0 + 320 * f, 72, W - 72), 44] : [clamp(vx + s * (i === 2 ? 120 : 112), 72, W - 72), i === 0 ? vh + 92 : i === 1 ? vh + 58 : Math.max(26, vh)]; return { A, M: xa ? [vx, vh + 4] : null, B, ok: 0 }; };
    const sao = (q, x, y, r, t) => { tron(q, x, y, r, SANG); tron(q, x, y, r * .66, '#fff'); for (let i = 0; i < 4; i++) { const k = i * 1.571 + t * .3; da_(q, [[x + Math.cos(k) * r * 2, y + Math.sin(k) * r * 2], [x + Math.cos(k + 1.5) * 7, y + Math.sin(k + 1.5) * 7], [x - Math.cos(k + 1.5) * 7, y - Math.sin(k + 1.5) * 7]], TRANG); } };
    add(N * SO + 16, t => { if (D.length < 2) return; ve(q => {
      for (let c = 0; c < SO; c++) { const m = D.filter(p => p[2] === c), n = m.length; if (n < 2) continue; const tan = clamp((t - (c + 1) * N) / 13, 0, 1); if (tan >= 1) continue; const L = [], R_ = []; m.forEach(([x, y], i) => { const u = i / (n - 1), w = 3 + 27 * u ** 1.2 * (1 - tan), A = m[Math.max(0, i - 1)], B = m[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, p = -(B[1] - A[1]) / l, r = (B[0] - A[0]) / l, k = i % 2 ? 1 : .72; L.push([x + p * w * k, y + r * w * k]); R_.unshift([x - p * w * k, y - r * w * k]); }); troiSao(q, [...L, ...R_], t * 4, SANG, 4); }
      if (t <= N * SO && !dut) sao(q, D[D.length - 1][0], D[D.length - 1][1], 21, t); for (const [x, y, t0] of NO) { const z = t - t0; if (z < 9) { const r = 60 * ease(Math.min(1, (z + 1) / 4)); for (let i = 0; i < 6; i++) { const k = i * 1.047 + t0; da_(q, [[x + Math.cos(k) * r, y + Math.sin(k) * r], [x + Math.cos(k + 1.5) * 9 * (1 - z / 9), y + Math.sin(k + 1.5) * 9 * (1 - z / 9)], [x - Math.cos(k + 1.5) * 9 * (1 - z / 9), y - Math.sin(k + 1.5) * 9 * (1 - z / 9)]], i % 2 ? '#fff' : SANG); } } } }); },
      t => { if (dut || t > N * SO) return; if (!con(a, 'ku')) { dut = 1; return; } const c = Math.min(SO - 1, (t - 1) / N | 0), u = (t - c * N) / N; if (!L_[c]) { L_[c] = chang(c); } const m = L_[c]; if (m.M) { const k = u < .55 ? u / .55 : (u - .55) / .45, P = u < .55 ? m.A : m.M, Q = u < .55 ? m.M : m.B; a.x = lerp(P[0], Q[0], k); a.alt = Math.max(2, lerp(P[1], Q[1], k)); } else { a.x = lerp(m.A[0], m.B[0], u); a.alt = Math.max(2, lerp(m.A[1], m.B[1], u)); } a.vy = .4; D.push([a.x, GY - a.alt - 70, c]);
        if (!m.ok && Math.abs(v.x - a.x) < 62 && Math.abs((v.alt || 0) - a.alt) < 104 && v.hp > 0) { m.ok = 1; const cuoi = c === SO - 1, tr = trung(a, cuoi ? 104 : 54, { kind: cuoi ? 'down' : 0, kb: cuoi ? 5 : 0, tu: a.x - 20 * f }); if (tr && cuoi) khacAn(a); const [cx, cy] = nguc(v); NO.push([cx, cy, t]); manh(cx, cy, cuoi ? 9 : 4, 3 * f); shake = Math.max(shake, 3); } if (t === N * SO) { a.face = v.x > a.x ? 1 : -1; a.vy = 2.4; } });
  };
  /* K+I: Hư Ảnh Liên Trảm. Năm khe rách mở quanh địch; người nhảy vào khe trước mặt rồi nảy từ khe này sang khe kia, mỗi lần xuyên qua là một nhát vuốt,
   * mỗi khe để lại một hư ảnh mắt đỏ nhe răng. Cuối cùng rơi thẳng từ khe trên đầu, hai vuốt đập địch xuống đất, mọi hư ảnh cùng nổ. */
  const LUOT = 7, SO_L = 5, MO_K = 9, BO = MO_K + LUOT * SO_L + 9, DAP_ = BO + 6, HET_ = DAP_ + 40;
  const DANG = [{ torso: 34, head: -14, aF: 92, fF: 84, aB: -86, fB: -112 }, { torso: 26, head: -10, aF: 128, fF: 150, aB: 74, fB: 96 }], BODAP = { torso: 20, head: 16, aF: 148, fF: 172, aB: 132, fB: 158 };
  const vuotLon = (q, x, y, k, L, w, z, so = 4) => { // bốn vệt vuốt cong, thuôn hai đầu; z: 0 vừa chém, 1 tan hết
    const c = Math.cos(k), e = Math.sin(k), u = ease(Math.min(1, z * 5 + .25)), m = 1 - z; for (let n = 0; n < so; n++) { const o = (n - (so - 1) / 2) * w, l = L * (1 - Math.abs(n - (so - 1) / 2) * .13); for (const [h, col] of [[11, DEN], [8, TO], [5, SANG], [2.2, '#fff']]) { const A = [], B = []; for (let i = 0; i <= 10; i++) { const v = i / 10 * 2 - 1; if (v > u * 2 - 1) break; const b = (1 - v * v) * 20, t = h * m * (1 - v * v) + (h > 8 ? 1 : 0); A.push([x + c * v * l - e * (o + b + t), y + e * v * l + c * (o + b + t)]); B.unshift([x + c * v * l - e * (o + b - t), y + e * v * l + c * (o + b - t)]); } if (A.length > 1) da_(q, [...A, ...B], col); } } };
  const lienTram = a => {
    const v = foe(a), f = a.face, x0 = a.x, h0 = a.alt, trong_ = Math.abs(v.x - a.x) < 470, CX = trong_ ? v.x : clamp(a.x + 240 * f, 120, W - 120); let cx = clamp(CX, 150, W - 150), bat = 0, dut = 0, xong = 0; const NHAT = [], ANH = [];
    const KE = [[-150 * f, 20, .5 * f], [146 * f, 118, -.5 * f], [-138 * f, 128, -.45 * f], [152 * f, 14, .45 * f], [-96 * f, 176, -.9 * f], [0, 262, 1.571]].map(([dx, h, n]) => ({ dx, h, n })); // [lệch ngang, độ cao chân, góc khe]
    const vt = i => [clamp(cx + KE[i].dx, 74, W - 74), KE[i].h], tam = i => { const [x, h] = vt(i); return [x, GY - h - 78]; };
    /* chụp dáng người vào một tờ nhỏ, đổ đen viền tím làm hư ảnh */
    const chup = o => { const w = 230, h = 250, X = Math.round(o.x - w / 2), Y = Math.round(GY - o.h - 205), c = document.createElement('canvas'), q = c.getContext('2d'), k = document.createElement('canvas'), r = k.getContext('2d'); c.width = k.width = w; c.height = k.height = h; q.drawImage(off, a.pxV - w / 2, Y, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(9,4,20,.86)'; q.fillRect(0, 0, w, h); for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) r.drawImage(c, dx, dy); r.globalCompositeOperation = 'source-in'; r.fillStyle = TO; r.fillRect(0, 0, w, h); r.globalCompositeOperation = 'source-over'; r.drawImage(c, 0, 0); o.c = k; o.X = X; o.Y = Y; };
    add(HET_, t => {
      for (const o of ANH) { if (!o.c) { if (T >= o.T0) chup(o); continue; } const z = t - o.t0, no_ = t - DAP_ - o.i; if (no_ > 8) continue; const A = g.globalAlpha, lac = no_ > 0 ? 0 : h2(o.i, t >> 2) > .8 ? 5 : 0; g.globalAlpha = A * (no_ > 0 ? 1 - no_ / 9 : z % 7 < 1 ? .45 : .92); g.drawImage(o.c, o.X + lac, o.Y); // mắt đỏ, miệng cười răng cưa
        const x = o.x + lac + o.mx * o.f, y = GY - o.h - o.my; for (const [d, r] of [[-7, 5], [7, 5]]) { g.globalAlpha = A * .35; disc(x + d, y, r + 5, '#ff2038'); g.globalAlpha = A * (no_ > 0 ? 1 - no_ / 9 : 1); da_(g, [[x + d - 6, y - 3 + (d < 0 ? 0 : 3)], [x + d + 6, y - 3 + (d < 0 ? 3 : 0)], [x + d + 2, y + 4], [x + d - 3, y + 4]], '#ff3048'); g.fillStyle = '#fff'; g.fillRect(x + d - 1, y, 2, 2); }
        const m = Math.min(1, z / 6); da_(g, Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [x + u * 13 * m, y + 15 - u * u * 6]; }).concat(Array.from({ length: 13 }, (_, i) => { const u = 1 - i / 12 * 2; return [x + u * 13 * m, y + 15 - u * u * 6 + (1 - u * u) * 7 * m]; })), '#ff3048'); g.fillStyle = '#0a0410'; for (let i = -2; i < 3; i++) g.fillRect(x + i * 5 - 1, y + 9, 2, 13); g.globalAlpha = A; }
      ve(q => {
        for (const n of NHAT) { const z = (t - n.t) / 13; if (z < 1) vuotLon(q, n.x, n.y, n.k, n.L || 118, n.w || 17, z); }
        if (t >= BO && t < DAP_ + 3) { const x = a.x, y = GY - a.alt - 176; for (const d of [-26, 26]) da_(q, [[x + d - 15, y], [x + d - 5, y - 210], [x + d + 5, y - 210], [x + d + 15, y]], d < 0 ? TO : SANG); da_(q, [[x - 13, y], [x, y - 260], [x + 13, y]], '#fff'); }
        if (t >= DAP_) { const z = t - DAP_, u = 1 - (1 - z / 24) ** 3; if (z < 24) { for (const [m, w, c] of [[1.12, 15, DEN], [1, 9, TO], [.9, 4, '#fff']]) { q.strokeStyle = c; q.lineWidth = w * (1 - u) + 1; q.beginPath(); q.ellipse(cx, GY + 2, 210 * u * m, 26 * u * m, 0, 0, 6.284); q.stroke(); } for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, n = .22 + (i >> 1) * .3, L = 170 * u; khe(q, cx + s * Math.cos(n) * L * .62, GY - 6 - Math.sin(n) * L * .62, s > 0 ? -n : n, L * .42, 15 * (1 - z / 24), t + i * 7); } } }
      });
    }, t => {
      if (dut || xong) return; if (!con(a, 'ki')) { dut = 1; return; } a.vy = 0; const phi = DANG[0];
      if (t < 5) cx = clamp(lerp(cx, v.x, trong_ ? .5 : 0), 150, W - 150);
      if (t <= MO_K) { const [x, h] = [x0 + 46 * f, h0]; const u = clamp((t - 3) / 5, 0, 1); a.x = lerp(x0, x, u); a.alt = Math.max(2, h); a.pose = { ...a.pose, ...DANG[1], x: 0, al: t < 7 ? 1 : 0 }; return; } // tự xé khe trước mặt rồi lao vào
      const n = Math.floor((t - MO_K - 1) / LUOT), u = (t - MO_K - 1 - n * LUOT + 1) / LUOT;
      if (n < SO_L) { const [A, B] = [vt(n), vt(n + 1 > 4 ? 5 : n + 1)], s = B[0] >= A[0] ? 1 : -1, qua = clamp(u * 1.25 - .12, 0, 1), giua = [cx, Math.max(4, (v.alt || 0) + 4)], k = qua < .5 ? qua * 2 : qua * 2 - 1, P = qua < .5 ? A : giua, Q = qua < .5 ? giua : B; a.x = lerp(P[0], Q[0], k); a.alt = Math.max(2, lerp(P[1], Q[1], k)); a.face = s; a.pose = { ...a.pose, ...DANG[n % 2], x: 0, al: u > .06 && u < .98 ? 1 : 0 };
        const giay = t - MO_K - 1 - n * LUOT; if (giay === 3) { const [cx_, cy_] = [cx, GY - giua[1] - 74], k_ = Math.atan2(-(B[1] - A[1]), B[0] - A[0]) + (n % 2 ? .5 : -.45); NHAT.push({ t, x: cx_, y: cy_, k: k_ }); shake = Math.max(shake, 8); if (Math.abs(v.x - cx) < 96 && (v.alt || 0) < 230 && v.hp > 0 && trung(a, 27, { tu: a.x - 20 * s, kb: 0 })) { bat = 1; manh(cx_, cy_, 4, 4 * s, .9); } }
        if (giay === 5) ANH.push({ i: n, t0: t, T0: T + 0, x: a.x, h: a.alt, f: s, c: null, mx: n % 2 ? 40 : 24, my: n % 2 ? 131 : 119 }); }
      else if (t < BO) { a.x = cx; a.alt = 262; a.pose = { ...a.pose, al: 0 }; if (t === BO - 6) shake = Math.max(shake, 5); }
      else if (t < DAP_) { const k = (t - BO + 1) / (DAP_ - BO); a.x = cx - 6 * f; a.alt = Math.max(2, lerp(262, 8, k * k)); a.face = f; a.pose = { ...a.pose, ...BODAP, x: 0, al: 1 }; }
      else { xong = 1; a.x = cx - 34 * f; a.alt = 0; a.face = f; flash = 8; stop = 6; shake = 32; no(cx, 1.2, SANG, TIM); manh(cx, GY - 14, 20, 0, 1.6); for (const d of [-1, 1]) NHAT.push({ t, x: cx + d * 20, y: GY - 80, k: 1.571 + d * .25, L: 150, w: 20 }); if (gan(cx, 120, 260, v)) { v.alt = 0; trung(a, 92, { tu: cx - f, kb: 0 }); trung(a, 165, { kind: 'down', kb: 2, tu: cx - f }); noAn(a); } }
      if (bat && !xong && v.hp > 0) { giu(v); v.x = lerp(v.x, cx, .3); v.alt = lerp(v.alt || 0, t < BO ? 46 + Math.sin(t) * 4 : 20, .25); v.slide = 0; }
    });
    duoi(HET_, t => ve(q => { // các khe rách quanh địch: hiện lần lượt, loé to lúc có người chui qua, khép lại khi đập
      { const u = clamp(t / 4, 0, 1) * (1 - clamp((t - 9) / 5, 0, 1)); if (u > 0) khe(q, x0 + 62 * f, GY - h0 - 88, 1.571, 84 * u, 25 * u, t); }
      KE.forEach((k, i) => { if (t > DAP_ + 6 || dut && t < BO) return; const t0 = i === 5 ? MO_K + LUOT * 4 : 2 + i * 2, u = ease(clamp((t - t0) / 6, 0, 1)) * (1 - clamp((t - (i === 5 ? DAP_ - 2 : DAP_ - 4)) / 6, 0, 1)); if (u <= 0) return; const [x, y] = tam(i), qua = Math.abs(t - MO_K - 1 - i * LUOT) < 4 ? 1.7 : 1; khe(q, x, i === 5 ? 34 : y, i === 5 ? 0 : 1.571 + k.n, (i === 5 ? 120 : 66) * u, (i === 5 ? 26 : 12) * qua * u + Math.sin(t * .9 + i) * 1.5, t + i * 31); if ((t + i * 5) % 13 < 5) xet(q, [x, y - 40], [x + (i % 2 ? 34 : -34), y + 30], (t >> 2) + i * 5, 2, 9); });
    }));
  };
  them(2, {
    ku: { n: 'Tinh Vĩ Tam Trảm', k: [[7, { torso: -10, aF: 104, fF: 138, aB: -96, fB: -120 }, { fn: a => treo(a, 8, .5) }], [28, { al: 0, torso: 24 }, { fn: tinhVi }], [12, { al: 1, torso: 14, aF: 60, fF: 78, aB: -84, fB: -100 }]] },
    ki: { n: 'Hư Ảnh Liên Trảm', k: [[10, { torso: -12, head: 4, aF: 146, fF: 174, aB: 128, fB: 160 }, { dark: 92, say: 'Đoán xem ta ở đâu.', fn: a => treo(a, 10, .5) }], [DAP_ + 8, { torso: 30, aF: 58, fF: 62, aB: 40, fB: 50 }, { fn: lienTram }], [20, { torso: 34, head: -6, aF: 40, fF: 44, aB: 26, fB: 34 }]] },
    wi: { n: 'Hắc Long Thổ Tức', k: [[15, { torso: -8, head: -8, aF: 142, fF: 168, aB: -60, fB: -84 }, { say: 'Thò đầu ra đi.', dark: 128 }], [32, { torso: -12, head: -12, aF: 154, fF: 174, aB: -124, fB: -152 }, { fn: longKhac }], [40, { torso: 20, head: -8, aF: 58, fF: 66, aB: -80, fB: -98 }], [14, { torso: 6 }]] }
  });
}
