/* Cảnh chiến thắng cuối trận (250 khung). arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng.
 * Cả hai dạng đều vẽ kín màn trong draw(t), không dùng người đứng sẵn giữa sân. Từ khung 24 có dải tên ở đáy (y > 394). */
const TK = (n, o) => { if (window.AM) AM.play(n, { x: 400, ...o }); };
const NEN = {}; const tam = n => NEN[n] || (NEN[n] = mkbg()); // canvas tạm cỡ sân
const veTam = (n, ve) => { const c = tam(n), q = c.getContext('2d'), keep = g; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; g = q; try { ve(); } finally { g = keep; } return c; };
/* chữ Hán dập từ to xuống, rung một nhịp */
const dapChu = (c, x, y, t, t0, s) => { const k = t - t0; if (k < 0) return; const u = ease(clamp(k / 6, 0, 1)); han(g, c, x + (k > 5 && k < 12 ? (k % 2 ? 4 : -4) : 0), y, lerp(s * 3, s, u), clamp(k / 4, 0, 1)); if (k > 4 && k < 18) lowres(q => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.284 + noise(i) * .3, d = 60 * s / 2 + (k - 4) * 13; cutLine(q, x + Math.cos(a) * d, y + Math.sin(a) * d, 34 * (1 - (k - 4) / 14), 5, a, i % 2 ? '#ffffff' : LILA[2]); } }); };

/* ---------- dạng 1: tra kiếm. Khung 66 "tách": lúc đó cả khung hình mới bị chém đứt ---------- */
const TACH = 66, CHEM = [[-.42, 215], [.3, 190], [-.08, 262]]; // các nhát chém: góc, độ cao ở giữa màn hình
function dangTra(t) { // từ thế vừa chém xong, đứng dậy, đưa mũi kiếm về miệng bao, đẩy chậm vào, dừng một nhịp rồi ấn hết
  if (t < 16) return cinePose(CT.wave + 14 + t * .3); const v = 1 - easeIO(clamp((t - 16) / 16, 0, 1)), e = t < 32 ? 1 : t < 56 ? lerp(1, .16, easeIO((t - 32) / 24)) : t < TACH ? .16 : Math.max(0, .16 - (t - TACH + 1) * .06);
  const cui = t < TACH ? 1 : 1 - easeIO(clamp((t - TACH - 22) / 34, 0, 1)), DUNG = { tL: -20, kL: -4, tR: 22, kR: 6 }, L1 = {}; for (const n in DUNG) L1[n] = lerp(DUNG[n], STAND1[n], cui); const b0 = { ...IDLE, ...L1, torso: 7 * cui, head: 12 * cui - 7 * (1 - cui), curse: 1, hb: 1, gr: 1 }; if (v <= 0) return { ...b0, sh: e < .02 ? 0 : Math.min(.99, e ** 1.5), pl: 4 * e };
  const R1 = baoArm({ ...b0, sh: 1 }), P0 = cinePose(CT.wave + 18.8), m = 1 - v; return { ...b0, torso: lerp(P0.torso, 7, m), head: lerp(P0.head, 12, m), aF: lerp(P0.aF, R1.aF, m) + 34 * Math.sin(m * 3.1416), fF: lerp(P0.fF, R1.fF, m) + 40 * Math.sin(m * 3.1416), sa: lerp(P0.sa, R1.sa, m), aB: lerp(P0.aB, b0.aB ?? 0, m), fB: lerp(P0.fB, b0.fB ?? 0, m), tL: lerp(P0.tL, b0.tL, m), kL: lerp(P0.kL, b0.kL, m), tR: lerp(P0.tR, b0.tR, m), kR: lerp(P0.kR, b0.kR, m), hb: clamp((m - .6) * 2.5, 0, 1), sh: 1, free: 1, stab: 1 };
}
function canhTra(t, lop = 3) { // lop: 1 chỉ nền, 2 chỉ người, 3 cả hai
  const K = lerp(2.15, 2.5, smooth01(t / 60)) - (t > TACH + 26 ? .35 * smooth01((t - TACH - 26) / 40) : 0), X = 400, Y = 374, p = dangTra(t); if (lop & 1) { lowres(q => { scenery(q, t, 0, 520, 170, 118); }); mirrorFig(p, 1, X, Y, 1, K); } if (lop & 2) figure(p, 1, X, Y, 1, K); if (lop & 1) lowres(q => { for (let i = 0; i < 26; i++) { const v = (t * (.004 + noise(i) * .004) + noise(i + 7)) % 1; q.fillStyle = i % 3 ? '#b57bff' : '#e2c8ff'; const x = W + 40 - v * 900 + Math.sin(t / 14 + i) * 20, y = 40 + noise(i + 3) * 300 + v * 90; poly(q, [[x, y], [x + 7, y - 3 + Math.sin(t / 5 + i) * 3], [x + 12, y + 2], [x + 5, y + 4]], i % 3 ? '#8a4be8' : '#e2c8ff'); } }); // cánh hoa tím bay ngang
  if (t > 40 && t < TACH) { const u = (t - 40) / 26; g.fillStyle = `rgba(4,2,10,${u * .5})`; g.fillRect(-60, -60, W + 120, H + 120); lowres(q => { const s = baoMieng(p, X, Y, K); cutLine(q, s[0], s[1], 26 + u * 22, 2.5, 0, '#ffffff'); cutLine(q, s[0], s[1], 16 + u * 14, 2, 1.571, '#e2c8ff'); }); } // tối dần, chỉ còn ánh thép ở miệng bao
}
const baoMieng = (p, X, Y, K) => { const q = baoGeom(p); return [X + (q.P ? q.P[0] : 0) * K * SPRK * 1.5, Y - 62 * K]; };

/* ---------- dạng 2: quạt kiếm, tắt đèn cả phố, DEEKAY trồi lên gầm, đóng thành poster ---------- */
const TAT = 40, HIEN = 62, GAMT = 104, DONG = 146;
function phoDem(q, t, tat) { // phố đêm nhìn từ sân thượng; tat: bán kính vùng đã mất điện
  const S = ['#0c0819', '#140d28', '#1d1339', '#2a1a50', '#3a2470', '#503291']; S.forEach((c, i) => { q.fillStyle = c; q.fillRect(-40, i ? -40 + i * 64 : -60, W + 80, 104); });
  for (let i = 0; i < 46; i++) { q.fillStyle = i % 4 ? '#6a4fa8' : '#e2c8ff'; if ((t / 9 + i * 3 | 0) % 11 > 1) q.fillRect(noise(i) * W | 0, noise(i + 50) * 190 | 0, i % 5 ? 2 : 4, i % 5 ? 2 : 4); }
  for (const [n, h, col, y0] of [[15, 210, '#1b1236', 346], [11, 160, '#120b26', 360], [8, 96, '#090514', 376]]) for (let i = 0; i <= n; i++) { const w = W / n, h1 = h * (.45 + noise(i * 3 + n) * .75), x = i * w - w / 2; q.fillStyle = col; q.fillRect(x | 0, y0 - h1 | 0, w - 3 | 0, h1 + 80); for (let b = 0; b < h1 / 15 - 1; b++) for (let a = 0; a < 4; a++) { if (noise(i * 31 + b * 7 + a * 3 + n) < .45) continue; const wx = x + 6 + a * w / 4.6, wy = y0 - h1 + 9 + b * 15; if (Math.abs(wx - 400) + noise(i + b * 5) * 40 < tat) continue; q.fillStyle = noise(i + b + a) > .6 ? '#ffd9a0' : n === 15 ? '#8d6ad6' : '#c79bff'; q.fillRect(wx | 0, wy | 0, 5, 7); } }
  q.fillStyle = '#05020c'; q.fillRect(-40, 376, W + 80, 120); q.fillStyle = '#3a2470'; q.fillRect(-40, 374, W + 80, 3);
}
const khoi = (q, x, y, r, s, c) => { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.284, z = r * (.8 + .2 * Math.abs(Math.sin(a * 3.5 + s * 5))); q.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } q.fill(); };
function canhBong(t) {
  const tat = t < TAT ? 0 : (t - TAT) * 26, len = smooth01((t - HIEN) / 34), gam = t >= GAMT && t < DONG ? 1 : 0, u = gam ? (t - GAMT) / (DONG - GAMT) : 0, dong = t >= DONG, v = t - DONG, rung = gam ? 10 * (1 - u * .6) : 0, jx = (noise(t * 3) - .5) * rung, jy = (noise(t * 3 + 1) - .5) * rung;
  g.save(); g.translate(jx | 0, jy | 0); lowres(q => { phoDem(q, t, tat);
    if (gam || dong) { q.globalAlpha = dong ? 1 : .75; if (dong) { q.fillStyle = '#0a0518'; q.fillRect(-60, -60, W + 120, H + 120); } beams(q, 400, 190, t * (gam ? 9 : 1.6), 24, dong ? '#1d0e3c' : '#24104a', .09); beams(q, 400, 190, -t * (gam ? 11 : 1.2), 13, '#4a1f8c', .035); q.globalAlpha = 1; }
    if (dong) for (const [z, c] of [[1.42, '#24104a'], [1.22, '#43207f'], [1.08, '#8a4be8'], [1, '#e9dcff']]) { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.284, e = 186 * z * (1 + (z > 1 ? (noise(i + (t >> 1) * 3) - .5) * .06 : 0)); q.lineTo(440 + Math.cos(a) * e, 186 + Math.sin(a) * e); } q.fill(); }
    // khói đen cuộn lên trước khi con quái lộ mặt
    if (t > TAT + 4 && !dong) for (let i = 0; i < 40; i++) { const n = noise(i), k = clamp((t - TAT - 4 - n * 16) / 40, 0, 1); if (k <= 0) continue; const x = 400 + (noise(i + 9) - .5) * 700 * (.5 + k * .5), y = 400 - k * (90 + noise(i + 5) * 250) + Math.sin(t / 12 + i) * 8, r = (30 + noise(i + 2) * 46) * k; khoi(q, x, y, r * 1.12, n, '#1d0e3c'); khoi(q, x - 2, y + 2, r, n + .3, '#0a0516'); khoi(q, x - r * .2, y - r * .25, r * .55, n + .6, '#130a26'); } });
  const Xm = dong ? 292 : lerp(384, 318, smooth01((t - 56) / 30)), Xk = dong ? 512 : lerp(400, 528, smooth01((t - 52) / 32)), s = dong ? 1.62 + v * .0012 : lerp(1.75, 2, len) + u * .12, y = dong ? 158 : lerp(380, 150, len) + Math.sin(t / 15) * 3, mo = clamp((t - HIEN - 2) / 12, 0, 1);
  if (dong) lowres(q => { q.fillStyle = '#120826'; q.beginPath(); q.ellipse(Xm - 20, y - 40, 175, 120, 0, 0, 6.284); q.fill(); }); // lót sau tóc cho khỏi lọt ánh trăng
  if (len > 0) lowres(q => canMat(q, { x: Xm, y, s, f: 1, al: dong ? 1 : clamp((t - HIEN - 6) / 20, 0, 1), ha: gam ? 1.2 + Math.sin(t * 1.4) * .05 : dong ? .62 + Math.sin(t / 16) * .05 : .42 + len * .12, ngua: gam ? -.12 + Math.sin(t * 1.7) * .02 : .04 + Math.sin(t / 22) * .02, mat: mo * (gam ? 1.4 : 1.05 + Math.sin(t / 7) * .1), nut: gam ? 1 : dong ? .55 : 0, rot: Math.sin(t / 26) * .012 }));
  if (len > 0 && t < HIEN + 26) lowres(q => canMat(q, { x: Xm, y, s, f: 1, ha: 1, chiMat: 1, mat: mo * 1.3, ngua: .04 + Math.sin(t / 22) * .02, rot: Math.sin(t / 26) * .012 })); // mắt sáng lên trước, thân hiện sau
  if (gam) lowres(q => { for (let i = 0; i < 4; i++) { const k = ((t - GAMT) / 22 + i / 4) % 1; q.globalAlpha = 1 - k; q.strokeStyle = LILA[1 + (i & 1)]; q.lineWidth = 13 * (1 - k) + 2; q.beginPath(); q.ellipse(Xm + 42, y + 112, 50 + k * 560, 34 + k * 380, 0, 0, 6.284); q.stroke(); } q.globalAlpha = 1; vetGom(q, t, 26); daiRai(q, Xm + 42, y + 120, t, .05); });
  // Khương đứng trước, nhỏ, quay lưng về phía bóng tối
  const q1 = clamp(15 + t * .62, 15, 66), K = dong ? lerp(2.05, 1.86, ease(clamp(v / 8, 0, 1))) : lerp(1.7, 1.5, smooth01((t - 30) / 40)), Yk = dong ? 392 : 384, p = { ...freePose(q1), lift: 0, grow: 0, glow: 1 }; if (dong) { p.head = -6; p.torso = -4; }
  lowres(q => { const ys = dong ? 386 : 376; q.fillStyle = '#05020c'; q.fillRect(-60, ys, W + 120, 140); q.fillStyle = dong ? '#8a4be8' : '#3a2470'; q.fillRect(-60, ys - 3, W + 120, 3); if (dong) for (let i = 0; i < 13; i++) { const z = ys + 6 + i * 5, w = (190 - i * 6) * (.7 + .3 * Math.sin(t / 7 + i * 1.9)); q.fillStyle = i % 2 ? '#24104a' : '#43207f'; q.fillRect(440 - w | 0, z | 0, w * 2 | 0, 2); } // sàn che chân con quái, soi ánh trăng
    if (gam) { q.globalAlpha = .8; cotLua(q, Xk, 384, 70, 170 * u + 60, t, [LILA[5], LILA[4], LILA[3]]); q.globalAlpha = 1; } }); figure(p, 2, Xk, Yk, 1, K); if (q1 > 30.5 && q1 < 41) cineSmear(q1, Xk, Yk, 1, K, 1.3, freePose, CINE2);
  lowres(q => { ember(q, 400, 430, t * (gam ? 2 : 1), dong ? 60 : 34, 860, 440); if (dong) for (let i = 0; i < 24; i++) { const h = 16 + noise(i + (t >> 1) * 3) * 46, x = i * 36 - 14; poly(q, [[x - 26, H + 20], [x + (noise(i + t) - .5) * 18, 452 - h], [x + 26, H + 20]], i % 2 ? '#1c0d38' : '#43207f'); }
    const g0 = (t - DONG - 34) / 12; if (g0 > 0 && g0 < 1) { const x = Xk + 5 * K, yy = Yk - 89 * K; cutLine(q, x, yy, 120 * Math.sin(g0 * 3.14), 4, 0, '#ffffff'); cutLine(q, x, yy, 60 * Math.sin(g0 * 3.14), 3, 1.571, '#ffffff'); } }); // kính loé một cái
  g.restore();
}
const VICTORY = {
  1: {
    zoom: 1,
    step(t) { if (t === 2) TK('gio', { v: .8 }); if (t === 34) TK('kiem', { v: .5, p: .7 }); if (t === TACH) { TK('trakiem', { v: 1 }); stop = 0; } if (t === TACH + 6) { shake = 18; TK('chem', { v: 1, p: .7 }); TK('no', { v: .6, p: 1.2 }); } if (t === 132) { shake = 8; TK('dap', { v: 1, p: .6 }); } if (t === 96) say('Prompt bén thì chém mới bén.', 120); },
    draw(t) {
      const k = t - TACH; if (k < 0) return canhTra(t); const rg = k > 5 && k < 18 ? (18 - k) * .8 : 0; g.fillStyle = '#05020a'; g.fillRect(-60, -60, W + 120, H + 120);
      if (k < 3) { canhTra(TACH - 1); return; } // đứng hình một nhịp sau tiếng "tách"
      if (k < 7) { const am = k > 4; g.fillStyle = am ? '#f6efff' : '#05020a'; g.fillRect(0, 0, W, H); const c = am ? '#05020a' : '#f6efff'; bongDen(() => figure(dangTra(TACH), 1, 400, 374, 1, 2.5), c); lowres(q => CHEM.forEach(([a, y], i) => cutLine(q, 400, y, 900 * clamp((k - 2 - i * .5) / 2, 0, 1), 9, a, c))); return; }
      // cảnh bị cắt thành bốn mảnh theo ba nhát chém, trượt khỏi nhau rồi khép lại
      const c = veTam('tra', () => canhTra(t, 1)), o = 54 * Math.min(1, (k - 6) / 4) * (1 - easeIO(clamp((k - 24) / 22, 0, 1))); g.save(); g.translate((noise(t * 3) - .5) * rg, (noise(t * 3 + 1) - .5) * rg);
      g.drawImage(c, 0, 0); if (o >= .5) { const M = CHEM.slice(0, 2).map(([a, y]) => [Math.cos(a), Math.sin(a), y]); for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) { g.save(); [[M[0], s1], [M[1], s2]].forEach(([[cx, sy, y], s]) => { g.beginPath(); g.moveTo(400 - cx * 1400, y - sy * 1400); g.lineTo(400 + cx * 1400, y + sy * 1400); g.lineTo(400 + cx * 1400 - sy * 1400 * s, y + sy * 1400 + cx * 1400 * s); g.lineTo(400 - cx * 1400 - sy * 1400 * s, y - sy * 1400 + cx * 1400 * s); g.closePath(); g.clip(); }); g.drawImage(c, (M[0][0] * s1 + M[1][0] * s2) * o * .8, (M[0][1] * s1 + M[1][1] * s2) * o * .8 + (s1 + s2) * o * .16); g.restore(); } }
      const l = (1 - clamp((k - 8) / 22, 0, 1)) ** 1.4; if (l > 0) lowres(q => CHEM.forEach(([a, y]) => { cutLine(q, 400, y, 950, 13 * l, a, LILA[2]); cutLine(q, 400, y, 950, 5 * l, a, '#ffffff'); })); canhTra(t, 2); g.restore();
      // mẩu code bị chém đứt rơi xuống
      const T0k = ['if (win)', 'return', '{ }', 'await', '=>', 'const', 'bug', '404', 'null', '&&'], MA = Object.values(SYN); T0k.forEach((s, i) => { const n = k - 6 - noise(i) * 5; if (n < 0) return; const x = 70 + i * 74 + (noise(i + 4) - .5) * 3 * n, y = 215 - (i - 4.5) * 20 - (3 + noise(i + 8) * 3) * n + .1 * n * n; if (y < 388) codeTok(x, y, s, MA[i % MA.length], .95); });
      if (k < 10) { g.fillStyle = `rgba(246,239,255,${(10 - k) * .2})`; g.fillRect(-60, -60, W + 120, H + 120); }
      dapChu('斬', 158, 176, t, 126, 3.5); [[142, '$ git commit -m "thắng rồi"', '#e6e6e6'], [164, '$ git push origin chien-thang', '#e6e6e6'], [188, 'MERGED: 0 bug, 0 xung đột', '#39ff9a']].forEach(([a, s, col], i) => { if (t > a) term(640, 306 + i * 28, s.slice(0, (t - a) * 1.8 | 0) + (t % 20 < 10 && t < a + 26 ? '_' : ''), col, 11); });
    },
  },
  2: {
    zoom: 1,
    step(t) { if (t === 24) TK('kiemkhi', { v: .9, p: .8 }); if (t === TAT) { shake = 6; TK('dap', { v: 1, p: .45 }); } if (t === HIEN) TK('gamquy', { v: .35, p: .5 }); if (t === GAMT) TK('gamquy', { v: 1, p: .95 }); if (t === DONG) { TK('no', { v: .9, p: .8 }); } if (t === DONG + 16) TK('dap', { v: 1, p: .6 }); if (t === DONG + 34) { TK('kiem', { v: .6, p: 1.2 }); } if (t === HIEN - 10) say('Về thôi, DEEKAY.', 80); },
    draw(t) {
      const v = t - DONG; if (v >= 0 && v < 5) { const am = v > 2; g.fillStyle = am ? '#05020a' : '#f6efff'; g.fillRect(-60, -60, W + 120, H + 120); const c = am ? '#f6efff' : '#05020a'; lowres(q => gaiMuc(q, 400, 210, 150, 900, 54, v >> 1, c)); bongDen(() => figure({ ...freePose(66), lift: 0, grow: 0 }, 2, 512, 392, 1, 2.05), c); return; }
      canhBong(t); if (v >= 5 && v < 11) { g.fillStyle = `rgba(246,239,255,${(11 - v) * .13})`; g.fillRect(-60, -60, W + 120, H + 120); }
      dapChu('滅', 696, 150, t, DONG + 12, 3.1);
    },
  },
};
