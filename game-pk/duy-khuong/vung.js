// Vung kiếm của DKDZ (cả hai dạng): thân, tay cầm kiếm và lưỡi kiếm đi theo MỘT đường cong liền qua các mốc, không dừng khựng giữa các khung chính.
// Chỉ đổi hình: số khung, đòn trúng, tầm, sát thương vẫn ở moves.js. Các khớp khác (chân, chỗ đứng) vẫn theo moves.js.
//   k:  mốc [khung thứ mấy, thân, đầu, bắp tay, cẳng tay, lưỡi kiếm, bắp tay sau, cẳng tay sau]. Khung trúng đòn phải có lưỡi kiếm ở trước mặt.
//   tr: vệt chém [từ khung (lúc lưỡi bắt đầu lao đi), tới khung]
//   dr: [bắt đầu rút, rút xong] khi kiếm còn trong vỏ (chỉ dạng 1)
//   up: chém ngược từ dưới lên thì lật lưỡi cho cạnh sắc đi trước: [từ khung, tới khung]
// Quy tắc cổ tay: chém xuống thì lưỡi trễ sau cẳng tay (sa > fF), chém lên thì ngược lại (sa < fF), hết đà thì gần thẳng hàng. Đừng để chém xuống mà sa < fF: chuôi kiếm sẽ chĩa ngược lên cẳng tay.
const SWK = ['torso', 'head', 'aF', 'fF', 'sa', 'aB', 'fB'];
const CUT_DOWN = [[2.4, -10, 3, 128, 166, 206, -44, 78], [5, 9, -3, 82, 90, 106, -58, 30], [8, 20, -6, 46, 50, 56, -66, 0], [11.5, 21, -6, 36, 42, 50, -64, 4], [17, 14, -4, 34, 46, 60, -58, 24]];
const CUT_UP = h => [[h - 2.8, 20, -4, -6, 10, -30, -40, 70], [h, 3, 0, 66, 78, 72, -52, 34], [h + 3, -9, 4, 112, 128, 140, -64, 4], [h + 6.5, -11, 4, 126, 148, 172, -62, 6], [h + 13, -7, 3, 120, 144, 164, -58, 26]];
const SWING = {
  1: {
    j1: { da: [10, 8.2], k: CUT_UP(11), tr: [[8.2, 16]], up: [7.4, 40], dr: [4.6, 8.4] }, // rút kiếm chém luôn: lưỡi vừa khỏi vỏ là vút lên
    j2: { k: CUT_DOWN, tr: [[2.4, 11]] },
    j3: { k: [[3, -8, 0, -40, 70, 90, -42, 78], [5, 16, -6, 66, 84, 91, -58, 20], [6.4, 20, -8, 84, 90, 91, -62, 0], [8.8, 4, -2, -14, 72, 88, -46, 60], [11, 18, -6, 64, 82, 85, -58, 20], [12.4, 22, -8, 78, 85, 84, -62, 0], [14.8, 2, -2, -22, 74, 92, -46, 64], [17, 22, -8, 74, 90, 94, -60, 10], [18.6, 27, -10, 94, 97, 97, -68, -14], [22, 24, -9, 90, 94, 95, -66, -8], [29, 18, -6, 78, 90, 96, -60, 14]] },
    j4: { dr: [0, 4], k: [[7, -18, 3, 150, 192, 250, -40, 72], [8, -17, 3, 148, 188, 244, -42, 66], [10, 8, -4, 94, 106, 126, -58, 24], [13, 28, -9, 54, 60, 70, -74, -20], [17, 31, -10, 44, 52, 64, -76, -30], [23, 29, -9, 44, 56, 72, -72, -16], [31, 22, -7, 44, 62, 84, -64, 10]], tr: [[3.4, 16]] },
    sj: { dr: [0, 3.6], k: [[5, 15, -6, -40, -14, -84, -40, 70], [8, 27, -12, 26, 32, 22, -56, 20], [11, 35, -16, 58, 68, 84, -72, -26], [15, 35, -16, 66, 82, 104, -72, -28], [25, 28, -13, 62, 80, 108, -64, 0]], tr: [[5.4, 14]], up: [2, 40] },
    kj: { dr: [0, 4], k: [[7, -10, -4, 148, 176, 214, -52, 20], [15, -15, -6, 158, 190, 240, -62, 0], [16.6, -13, -6, 156, 186, 234, -62, 0], [20, 16, -6, 94, 102, 120, -62, -6], [23, 30, -8, 52, 54, 58, -60, -6], [27, 31, -8, 44, 46, 50, -56, 0]], tr: [[16.8, 25]] },
    u: { dr: [0, 4], k: [[7, -14, 3, 144, 184, 238, -40, 72], [10, 6, -3, 90, 102, 122, -56, 28], [13, 20, -6, 48, 54, 60, -64, 0], [16.6, 21, -5, 0, 14, -26, -44, 64], [20, 3, 0, 68, 80, 74, -54, 30], [23, -10, 4, 114, 132, 146, -64, 0], [32, -20, 3, 154, 200, 262, -44, 66], [35.2, -19, 3, 152, 196, 254, -46, 60], [38, 10, -5, 94, 106, 128, -58, 20], [41, 31, -11, 52, 58, 68, -72, -20], [46, 32, -11, 44, 52, 64, -72, -24], [63, 24, -8, 46, 62, 80, -62, 12]], tr: [[7.4, 13], [17, 24], [35.4, 45]], up: [14, 25] },
    wu: { dr: [0, 3.6], k: [[5.4, 24, -10, -22, -2, -64, -40, 66], [9, 5, -5, 60, 72, 62, -58, 24], [13, -13, -7, 128, 150, 168, -74, -30], [18, -12, -8, 142, 166, 188, -76, -40], [41, -8, -8, 144, 168, 184, -70, -34], [60, 6, -3, 60, 78, 92, -56, 24], [68, 6, -2, 40, 62, 116, -58, 44]], tr: [[5.6, 17]], up: [2, 44] },
    su: { dr: [12.6, 15.4], k: [[13, 26, -12, -34, 34, -104, -46, 50], [14.6, 26, -12, -32, 34, -100, -48, 44], [16, 28, -12, 44, 58, 16, -62, 0], [18.6, 28, -12, 90, 94, 84, -74, -44], [21, 28, -12, 97, 100, 100, -74, -50], [29, 26, -10, 94, 98, 95, -70, -40], [38, 6, -4, -10, 58, -92, -48, 40], [62, 4, 2, -22, 48, -106, -46, 40], [70, 0, 0, 28.1, 58.4, 147.6, -60.3, 63.4]] },
    cs: { dr: [0, 1.8], k: [[2.4, -11, 2, 116, 156, 214, -44, 74], [5, 11, -4, 88, 98, 114, -58, 26], [8, 28, -9, 54, 60, 66, -72, -16], [12, 30, -10, 44, 52, 62, -74, -24], [23, 22, -7, 44, 60, 78, -64, 8]], tr: [[2.4, 12]] }
  },
  2: {
    j1: { da: [4, 2.4], k: CUT_DOWN, tr: [[2.4, 11]] },
    j2: { k: CUT_UP(4).map((q, i) => i ? q : [1.6, ...q.slice(1)]), tr: [[1.6, 9]], up: [.5, 40] },
    j3: { k: [[2.2, -4, 0, -40, 70, 90, -42, 78], [4, 16, -6, 66, 84, 91, -58, 20], [5.6, 20, -8, 88, 93, 93, -62, 0], [14, 14, -6, 78, 88, 92, -58, 14]] },
    j4: { k: [[2.4, 14, -4, -26, -6, -64, -40, 66], [5, -2, 0, 62, 74, 64, -56, 26], [8, -14, 2, 128, 148, 166, -74, -34], [12, -13, 2, 140, 164, 186, -74, -40], [17, -9, 1, 138, 162, 182, -70, -24]], tr: [[2.4, 12]], up: [1, 40] },
    j5: { k: [[12, -18, 2, 150, 192, 248, -44, 66], [13.6, -17, 2, 148, 188, 242, -46, 60], [16, 10, -4, 92, 104, 124, -60, 18], [19, 26, -8, 54, 60, 70, -72, -20], [23, 28, -9, 44, 52, 64, -72, -26], [36, 20, -6, 44, 60, 80, -62, 10]], tr: [[13.6, 23]] }
  }
};
/* đường cong đơn điệu (Fritsch, Butland) qua các mốc: ở mốc đổi chiều thì vận tốc bằng 0, ở mốc giữa đường thì đi thẳng qua với đúng đà đang có */
function track(T, Y, v0) {
  const n = T.length, h = [], s = [], m = Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = T[i + 1] - T[i]; s[i] = (Y[i + 1] - Y[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); }
  m[0] = v0; return t => { if (t >= T[n - 1]) return Y[n - 1]; let i = 0; while (i < n - 2 && t > T[i + 1]) i++; const u = (t - T[i]) / h[i], u2 = u * u, u3 = u2 * u; return Y[i] * (2 * u3 - 3 * u2 + 1) + h[i] * m[i] * (u3 - 2 * u2 + u) + Y[i + 1] * (3 * u2 - 2 * u3) + h[i] * m[i + 1] * (u3 - u2); };
}
const near360 = (a, b) => a + 360 * Math.round((b - a) / 360); // cùng một góc, chọn vòng gần b nhất
/* da: [số khung lấy đà lúc viết các mốc, mốc bắt đầu vung]. Khung lấy đà trong trận có thể dài hơn (bo-phim.js nới J đầu): giãn phần lấy đà, giữ nguyên tốc độ vung, để lưỡi kiếm luôn tới đúng khung trúng đòn */
const giuNhip = (a, d) => { const them = d.da ? a.set()[a.an].k[0][0] - d.da[0] : 0, M = d.da && d.da[1]; return them ? t => t <= M ? t * (M + them) / M : t + them : t => t; };
function swingStart(a) { // gọi lúc bắt đầu đòn: nối từ đúng dáng và đà đang có, nên chém liên hoàn không bị khựng
  let d = SWING[a.form][a.an]; a.sw = null; if (!d || !d.k) return; const da = giuNhip(a, d); if (d.da) { const z = q => q && q.map(da); d = { ...d, k: d.k.map(q => [da(q[0]), ...q.slice(1)]), tr: d.tr && d.tr.map(z), up: d.up && [da(d.up[0]), d.up[1]], dr: z(d.dr) }; } const p = a.pose, v = a.vel || {}, f = {}, T = [0, ...d.k.map(q => q[0])];
  SWK.forEach((k, i) => { f[k] = track(T, [p[k] || 0, ...d.k.map(q => q[i + 1])], clamp(v[k] || 0, -16, 16)); });
  let dr = null; if (a.form === 1 && a.sh < 1) { // kiếm còn trong vỏ: tay kéo thẳng theo trục vỏ, lưỡi ra hết mới bắt đầu vung
    const [t0, t1] = d.dr || [0, 2.4]; dr = { s0: a.sh, t0, t1: t0 + (t1 - t0) * (1 - a.sh * .6) }; const R = baoArm({ ...IDLE, ...p, ...LOW, torso: f.torso(dr.t1), sh: 1 }), K = d.k.filter(q => q[0] > dr.t1 + .5), N = [dr.t1, ...K.map(q => q[0])], z = K[0][5]; R.sa = z > 100 ? R.sa + 360 : R.sa;
    ['aF', 'fF', 'sa'].forEach((k, i) => { const Y = [R[k], ...K.map(q => q[i + 3])]; f[k] = track(N, Y, clamp((Y[1] - Y[0]) / (N[1] - N[0]) * .8, -34, 34)); });
  }
  a.sw = { d, f, an: a.an, r0: p.roll ?? 1, dr }; toanBat(a, a.sw, da);
}
function swingAt(a, t, p) { // chép dáng tay kiếm ở khung t (lẻ cũng được) vào p
  const s = a.sw, r = s.dr; for (const k of SWK) p[k] = s.f[k](r && t < r.t1 && (k === 'aF' || k === 'fF' || k === 'sa') ? r.t1 : t); p.swing = 1; let u = s.d.up; if (u && r) u = [Math.max(u[0], r.t1), u[1]];
  if (a.form === 1) p.sh = r && t < r.t1 ? r.s0 + (1 - r.s0) * clamp((t - r.t0) / (r.t1 - r.t0), 0, 1) ** 1.5 : 1;
  p.roll = !u ? s.r0 + (1 - s.r0) * clamp(t / 3, 0, 1) : t < u[0] + 3 ? s.r0 + (-1 - s.r0) * clamp((t - u[0]) / 3, 0, 1) : -1 + 2 * clamp((t - u[1]) / 5, 0, 1); if (s.b) { toanAt(a, s, t, p); } return p;
}

/* ---------- bao kiếm (dạng 1) ----------
 * a.sh: 0 kiếm nằm trọn trong vỏ, 1 đã ra hẳn. Còn dưới 1 thì bàn tay và lưỡi kiếm bị khoá trên trục của vỏ (baoArm ở rig.js), không thể lệch.
 * a.pl: vỏ bị tay kia kéo lùi bao nhiêu pixel khi rút (saya-biki), a.hb: tay kia đang giữ vỏ tới đâu, a.gr: tay kiếm đang nắm chuôi tới đâu, a.bs: vỏ đung đưa bao nhiêu độ.
 * Đứng hay chạy mà kiếm còn ở ngoài: chờ NOTO[0] khung, đưa mũi kiếm về miệng vỏ trong NOTO[1] khung, rồi tra vào trong NOTO[2] khung. */
const NOTO = { idle: [8, 13, 15], run: [8, 13, 15], win: [16, 16, 20], wi: [0, 7, 8], su: [21, 7, 9] };
const NOHAND = ['hit', 'launch', 'down', 'lose'], KEEPIN = [...NOHAND, 'idle', 'run', 'jump', 'dash', 'win', 'wi', 'su'];
function notoPose(p, C, n, A, B) { // khung thứ n của động tác tra kiếm, đi từ dáng C. Trả về 1 khi kiếm đã nằm trọn trong vỏ
  if (n <= A) { const u = clamp(n / A, 0, 1), e = u * u * (3 - 2 * u), R = baoArm({ ...IDLE, ...p, sh: 1 }), z = C.sa > 200 ? R.sa + 360 : R.sa; p.aF = lerp(C.aF, R.aF, e); p.fF = lerp(C.fF, R.fF, e); p.sa = lerp(C.sa, z, e); p.roll = lerp(C.roll ?? 1, 1, clamp(u * 1.6, 0, 1)); p.sh = 1; p.swing = 1; p.hb = clamp((u - .35) / .5, 0, 1); return 0; }
  const u = clamp((n - A) / B, 0, 1); p.roll = 1; p.hb = 1; p.sh = Math.min(.999, 1 - u * u * (3 - 2 * u)); return u >= 1 ? 1 : 0;
}
function clickBao(a) { const s = swordAt(a), x = s.hand.x - a.face * 9, y = s.hand.y + 4; add(9, t => star4(x, y, Math.max(1, 6 - t * .7), t < 4 ? '#ffffff' : '#ffe2a8')); if (window.AM) AM.play('trakiem', { x: a.x }); }
function bladeStep(a) { // cuối mỗi khung: kiếm đang ở đâu so với vỏ
  if (a.form !== 1) { a.sh = 1; a.nt = 0; return; }
  const p = a.pose, an = a.an, W = NOTO[an]; if (a.sh === undefined) a.sh = 0;
  const loose = NOHAND.includes(an), swing = a.sw && a.sw.an === an && !(an === 'su' && a.nt), go = (k, to, v) => { a[k] = (a[k] || 0) + clamp(to - (a[k] || 0), -v, v); };
  let hb = 0, set = 0; a.wt = W && a.sh >= 1 ? (a.wt || 0) + 1 : 0; // đã rảnh tay bao lâu mà kiếm còn ở ngoài
  if (swing) { a.nt = 0; a.rl = null; if (a.sh < 1 && p.sh >= 1) a.hb = 1; a.sh = p.sh; if (a.sh < 1) { hb = 1; a.gr = 1; } }
  else if (a.sh < 1 && !KEEPIN.includes(an)) { if (a.t <= 1 || !a.gd) a.gd = [a.sh, a.t]; const u = clamp((a.t - a.gd[1] + 1) / 3, 0, 1); a.sh = a.gd[0] + (1 - a.gd[0]) * u ** 1.4; a.gr = 1; hb = 1; a.nt = 0; if (a.sh >= 1) { a.gd = null; const q = baoArm({ ...IDLE, ...p, sh: 1 }); a.rl = { t: 0, aF: q.aF, fF: q.fF, sa: q.sa }; } }
  if (an === 'su' && a.sh >= 1 && a.t >= W[0] && !a.nt || W && an !== 'su' && a.sh >= 1 && !a.nt && a.wt > W[0]) { a.nt = 1; a.nc = { aF: a.last?.aF ?? p.aF, fF: a.last?.fF ?? p.fF, sa: a.last?.sa ?? p.sa, roll: a.last?.roll ?? 1 }; a.nw = W; }
  else if (a.nt && !loose && KEEPIN.includes(an)) a.nt++;
  if (loose) { if (a.sh > 0 && a.sh < 1) { a.sh = clamp(a.sh + (a.sh > .5 ? .25 : -.25), 0, 1); } a.nt = 0; }
  else if (a.nt && a.sh > 0) { const k = a.sh; if (notoPose(p, a.nc, a.nt, a.nw[1], a.nw[2])) { p.sh = 0; } a.sh = p.sh; hb = p.hb; set = 1; if (!a.sh && k) { a.nt = 9999; a.clk = 1; } }
  if (a.sh === 0 && !loose) hb = 1;
  if (a.rl && a.sh >= 1) { // vừa rút xong ở thế không vung (thủ, chỉ kiếm): đưa kiếm về đúng dáng của khung chính trong 6 khung
    const K = a.set()[an]?.k?.[a.i]?.[1], u = ++a.rl.t / 6, e = u * u * (3 - 2 * u); if (!K || a.nt) a.rl = null; else { const to = { ...IDLE, ...K }; a.from = { ...a.from, aF: to.aF, fF: to.fF, sa: to.sa }; for (const k of ['aF', 'fF', 'sa']) p[k] = lerp(k === 'sa' ? near360(a.rl.sa, to.sa > 100 ? 290 : -70) : a.rl[k], to[k], Math.min(1, e)); if (u >= 1) a.rl = null; }
  }
  if (set) a.hb = Math.max(hb, (a.hb || 0) - .2); else go('hb', hb, .25); go('gr', loose ? 0 : 1, .25); go('pl', a.sh > 0 && a.sh < 1 ? 4 * Math.min(1, a.sh * 1.25) : 0, 2);
  { // vỏ đung đưa theo quán tính khi không ai giữ
    const vx = (a.x - (a.px0 ?? a.x)) * a.face, vy = a.alt - (a.py0 ?? a.alt), dx = vx - (a.vx0 || 0), dy = vy - (a.vy0 || 0), tq = Math.abs(dx) > 40 ? 0 : clamp(dx * .7 - dy * .8, -5, 5) + clamp((a.vel?.torso || 0) * .12, -2, 2); a.px0 = a.x; a.py0 = a.alt; a.vx0 = Math.abs(vx) > 40 ? 0 : vx; a.vy0 = vy;
    a.bv = ((a.bv || 0) + tq - (a.bs || 0) * .12) * .86; a.bs = clamp((a.bs || 0) + a.bv, -16, 16) * (1 - a.hb * .5);
  }
  loXo(a); p.sh = a.sh; p.pl = a.pl; p.hb = a.hb; p.gr = a.gr; p.bs = a.bs;
  if (a.sh < 1 && a.gr >= 1) { const R = baoArm({ ...IDLE, ...p }); p.aF = R.aF; p.fF = R.fF; p.sa = R.sa; }
  a.last = p; if (a.clk) { a.clk = 0; clickBao(a); }
}
