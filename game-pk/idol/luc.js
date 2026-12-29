// Đồ dùng chung cho chiêu của Idol: lớp vẽ pixel to, bảng màu nổ, và các món vẽ bằng code (bút, sách, phấn, thước, compa, đề thi, bảng đen, lá tarot, bàn tay khí).
const BIG = ['i', 'wi', 'vi', 'ki'];
const LOC = document.createElement('canvas'); LOC.width = W / 2; LOC.height = H / 2; const LOX = LOC.getContext('2d');
function lowres(paint, al = 1) { LOX.setTransform(1, 0, 0, 1, 0, 0); LOX.globalAlpha = 1; LOX.clearRect(0, 0, W / 2, H / 2); LOX.setTransform(.5, 0, 0, .5, 0, 0); LOX.save(); paint(LOX); LOX.restore(); const sm = g.imageSmoothingEnabled; g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.drawImage(LOC, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore(); g.imageSmoothingEnabled = sm; }
const poly = (q, P, c) => { q.fillStyle = c; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); };
const dot = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, Math.max(.5, r), 0, 6.284); q.fill(); };
const shard = (q, x, y, L, w, a, c) => { const ca = Math.cos(a), sa = Math.sin(a); poly(q, [[x - ca * L, y - sa * L], [x - sa * w, y + ca * w], [x + ca * L, y + sa * L], [x + sa * w, y - ca * w]], c); };
const blob = (x, y, r, amp, s, n = 26, sq = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.284, z = r * (1 + (hash(i * 1.7 + s) - .5) * amp * 1.6); return [x + Math.cos(a) * z, y + Math.sin(a) * z * sq]; });
// từ lõi trắng ra viền tối
const PAL = { muc: ['#ffffff', '#e2f0ff', '#8fd0ff', '#3a78d8', '#1c3a6a', '#0a1428'], khi: ['#ffffff', '#dcfaff', '#7fe0ff', '#2f9ae8', '#0e3a78', '#061428'], vang: ['#ffffff', '#fff6c0', '#ffd24a', '#f08a2a', '#9a3a12', '#2a0e06'], do: ['#ffffff', '#ffe0d0', '#ff8a6a', '#e8483a', '#8e1a1a', '#2a060a'], tim: ['#ffffff', '#f0e0ff', '#c79aff', '#8f54e8', '#3a1a78', '#120628'] };
const PNOW = () => me.form === 1 ? PAL.muc : PAL.khi;
/* khung âm bản lúc va chạm mạnh: đếm theo lần vẽ, cách nhau ít nhất 0,7 giây nên không nhấp nháy */
function invert() { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.restore(); }
let invAt = 0; function inv(n = 3) { const now = performance.now(); if (now - invAt < 700) return; invAt = now; let c = 0; add(6, () => { if (c++ < n) invert(); }); }
/* vết trúng đòn thường: một vệt chéo và vài mảnh */
function hitMark(x, y, r, f, P) { const a = -.6 * f + rnd(-.35, .35), D = Array.from({ length: 5 }, () => [rnd(-1, 1), rnd(-1, .5), rnd(3, 6)]); add(10, t => lowres(q => { const v = 1 - t / 10, u = ease(Math.min(1, (t + 1) / 3)); for (const [c, w] of [[P[4], 9], [P[2], 5.5], ['#ffffff', 2.4]]) shard(q, x, y, r * u, w * v, a, c); for (const [dx, dy, z] of D) { q.fillStyle = P[2]; q.fillRect(x + dx * t * 5, y + dy * t * 5 + t * t * .2, z * v + 1, z * v + 1); } })); }
function blast() { } // shared/no.js thay bằng bộ vụ nổ chung

/* ================= đồ học tập ================= q: ngữ cảnh vẽ, a: góc xoay */
const V_ = '#12101c', KY = 'Consolas,"Segoe UI",monospace', CT = ['E=mc²', 'a²+b²=c²', '∫f(x)dx', 'S=πr²', 'F=m·a', 'Δ=b²−4ac', 'sin²+cos²=1', 'lim x→0'];
const xoay = (q, x, y, a, s, ve) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); ve(); q.restore(); };
const o_ = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
const chuQ = (q, s, x, y, px, c = '#ffffff', v = V_, w = 5) => { q.save(); q.font = `900 ${px}px ${KY}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = w; q.strokeStyle = v; q.strokeText(s, x, y); q.fillStyle = c; q.fillText(s, x, y); q.restore(); };
const but = (q, x, y, a, s = 1, c = '#3a78d8') => xoay(q, x, y, a, s, () => { o_(q, -22, -6, 38, 12, V_); poly(q, [[16, -6], [30, 0], [16, 6]], V_); o_(q, -20, -4, 30, 8, c); o_(q, -20, -4, 30, 3, '#bfe0ff'); o_(q, 8, -4, 6, 8, '#f4f4f0'); poly(q, [[14, -4], [24, 0], [14, 4]], '#ffd24a'); o_(q, -16, -8, 14, 3, '#e8e8f0'); });
const sach = (q, x, y, a, s = 1, c = '#c8342b', ten = '') => xoay(q, x, y, a, s, () => { o_(q, -20, -15, 40, 30, V_); o_(q, -18, -13, 36, 26, c); o_(q, -18, -13, 7, 26, 'rgba(0,0,0,.3)'); o_(q, 13, -11, 5, 22, '#f6eed8'); o_(q, 14, -7, 3, 2, '#b8ac90'); o_(q, 14, 1, 3, 2, '#b8ac90'); o_(q, -8, -8, 17, 5, '#ffd24a'); if (ten) chuQ(q, ten, 0, 5, 11, '#ffffff', V_, 3); });
const phan = (q, x, y, a, c = '#ffffff') => xoay(q, x, y, a, 1, () => { o_(q, -10, -5, 20, 10, V_); o_(q, -8, -3, 16, 6, c); o_(q, -8, 1, 16, 2, 'rgba(60,70,110,.35)'); });
const thuoc = (q, x, y, a, L = 92) => xoay(q, x, y, a, 1, () => { o_(q, 0, -9, L, 18, V_); o_(q, 2, -7, L - 4, 14, '#ffd24a'); o_(q, 2, -7, L - 4, 4, '#fff2b0'); for (let i = 1; i < L / 8 - 1; i++) o_(q, i * 8, 1, 2, i % 5 ? 4 : 7, '#7a4a12'); });
const compa = (q, x, y, s, mo, a = 0) => xoay(q, x, y, a, s, () => { for (const d of [-1, 1]) { const X = Math.sin(mo) * 74 * d, Y = Math.cos(mo) * 74; for (const [w, c] of [[11, V_], [7, d > 0 ? '#c8d0e0' : '#8a94ac'], [2, '#ffffff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(0, 0); q.lineTo(X, Y); q.stroke(); } if (d > 0) xoay(q, X, Y - 2, 0, 1, () => { o_(q, -5, -10, 10, 18, V_); o_(q, -3, -8, 6, 12, '#3a78d8'); }); } dot(q, 0, 0, 11, V_); dot(q, 0, 0, 8, '#ffd24a'); dot(q, 0, 0, 3, '#7a4a12'); o_(q, -4, -20, 8, 11, V_); o_(q, -2, -18, 4, 8, '#c8d0e0'); });
const deThi = (q, x, y, a, s = 1, diem = '') => xoay(q, x, y, a, s, () => { o_(q, -17, -22, 34, 44, V_); o_(q, -15, -20, 30, 40, '#fbf8ee'); for (let i = 0; i < 6; i++) o_(q, -11, -9 + i * 5, i % 3 === 2 ? 13 : 22, 2, '#9aa4bc'); o_(q, -11, -17, 12, 4, '#3a78d8'); if (diem) chuQ(q, diem, 6, -10, 15, '#e8342b', '#fbf8ee', 3); });
const tuDien = (q, x, y, s = 1, a = 0) => xoay(q, x, y, a, s, () => { o_(q, -36, -24, 72, 48, V_); o_(q, -33, -21, 66, 42, '#7a1f2a'); o_(q, -33, -21, 66, 5, '#b8404a'); o_(q, -33, 11, 66, 7, '#f6eed8'); o_(q, -33, 13, 66, 1, '#b8ac90'); o_(q, -33, 18, 66, 3, '#4a0f18'); o_(q, -26, -12, 52, 18, '#ffd24a'); o_(q, -24, -10, 48, 14, '#7a1f2a'); chuQ(q, 'TỪ ĐIỂN', 0, -3, 11, '#ffd24a', '#4a0f18', 3); });
const bangDen = (q, x, y, w, h, dong) => { o_(q, x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10, V_); o_(q, x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, '#a8703a'); o_(q, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, '#1f4a38'); o_(q, x - w / 2 + 2, y - h / 2 + 2, w - 4, 5, '#2f6a50'); dong.forEach((d, i) => chuQ(q, d, x, y - h / 2 + (i + 1) * h / (dong.length + 1), Math.min(17, h / (dong.length + .6)), i % 2 ? '#ffe9a0' : '#ffffff', '#1f4a38', 1)); };
/* mảnh giấy, bụi phấn tung ra; chỉ là hình */
function giay(x, y, n = 8, C = ['#fbf8ee', '#ffffff', '#bfe0ff']) { const p = Array.from({ length: n }, (_, i) => [rnd(-5, 5), rnd(-8, -1), rnd(4, 9), rnd(0, 6), C[i % C.length]]); add(30, t => { for (const [u, v, z, k, c] of p) { const Y = Math.min(GY - 2, y + v * t + .3 * t * t), w = Math.max(2, Math.abs(Math.sin(t / 4 + k)) * z); g.fillStyle = c; g.fillRect(Math.round(x + u * t - w / 2), Math.round(Y - z / 2), Math.round(w), Math.round(Y > GY - 4 ? 2 : z)); } }); }
/* chữ công thức bật lên ở chỗ trúng */
const bat = (s, x, y, c = '#ffffff', px = 18) => add(26, t => { g.globalAlpha = 1 - Math.max(0, t - 14) / 12; chuQ(g, s, x, y - ease(t / 26) * 26, px * (t < 5 ? 1.5 - t * .1 : 1), c, V_, 5); g.globalAlpha = 1; });

/* ================= lá tarot ================= mo: 0 úp, 1 ngửa (lật quanh trục dọc) */
const TAROT = [
  { ten: 'THÁP ĐỔ', so: 'XVI', c: '#3a4a8a', ve(q) { o_(q, -9, -8, 18, 34, '#8a94ac'); o_(q, -12, -12, 24, 6, '#c8d0e0'); o_(q, -4, 2, 6, 8, '#ffd24a'); poly(q, [[4, -34], [-6, -14], [2, -14], [-6, 4], [12, -18], [4, -18], [12, -34]], '#ffe95a'); } },
  { ten: 'TỬ THẦN', so: 'XIII', c: '#3a2050', ve(q) { dot(q, 0, -8, 12, '#f2eee0'); o_(q, -7, -2, 14, 8, '#f2eee0'); o_(q, -7, -11, 5, 6, '#1a1024'); o_(q, 2, -11, 5, 6, '#1a1024'); o_(q, -5, 3, 2, 4, '#1a1024'); o_(q, 0, 3, 2, 4, '#1a1024'); q.strokeStyle = '#c8d0e0'; q.lineWidth = 5; q.beginPath(); q.arc(-4, 14, 24, -1.5, .1); q.stroke(); } },
  { ten: 'MẶT TRỜI', so: 'XIX', c: '#c8642a', ve(q) { for (let i = 0; i < 12; i++) shard(q, Math.cos(i * .524) * 19, -4 + Math.sin(i * .524) * 19, 9, 4, i * .524, i % 2 ? '#fff2b0' : '#ffd24a'); dot(q, 0, -4, 13, '#fff2b0'); dot(q, 0, -4, 10, '#ffd24a'); o_(q, -5, -7, 3, 4, '#7a3a12'); o_(q, 3, -7, 3, 4, '#7a3a12'); o_(q, -4, 1, 8, 2, '#7a3a12'); } },
  { ten: 'BÁNH XE', so: 'X', c: '#1f6a5a', ve(q) { banhXe(q, 0, -3, 21, .2); } },
  { ten: 'NGÔI SAO', so: 'XVII', c: '#24407a', ve(q) { sao5(q, 0, -6, 20, 0, '#ffe95a'); for (const [x, y] of [[-17, -24], [18, -22], [-18, 16], [17, 18]]) sao5(q, x, y, 5, 0, '#ffffff'); } }
];
const sao5 = (q, x, y, r, a, c) => poly(q, Array.from({ length: 10 }, (_, i) => { const k = a - 1.57 + i * .6283, z = i % 2 ? r * .45 : r; return [x + Math.cos(k) * z, y + Math.sin(k) * z]; }), c);
const banhXe = (q, x, y, r, a) => { dot(q, x, y, r + 3, V_); dot(q, x, y, r, '#ffd24a'); dot(q, x, y, r * .78, '#1f6a5a'); for (let i = 0; i < 8; i++) shard(q, x + Math.cos(a + i * .785) * r * .5, y + Math.sin(a + i * .785) * r * .5, r * .5, r * .08, a + i * .785, i % 2 ? '#fff2b0' : '#ffd24a'); dot(q, x, y, r * .24, '#fff2b0'); };
function laBai(q, x, y, s, mo, i, sang = 0) {
  const k = Math.cos((1 - mo) * Math.PI), w = Math.max(.06, Math.abs(k)), ngua = k > 0, C = TAROT[i]; q.save(); q.translate(x, y); q.scale(s * w, s);
  if (sang) { q.globalAlpha *= sang; for (let j = 0; j < 10; j++) shard(q, Math.cos(j * .628) * 44, Math.sin(j * .628) * 56, 24, 5, j * .628, '#ffe9a0'); q.globalAlpha /= sang; }
  o_(q, -34, -50, 68, 100, V_); o_(q, -31, -47, 62, 94, '#ffd24a'); o_(q, -28, -44, 56, 88, ngua ? C.c : '#2a1a50');
  if (ngua) { q.save(); q.beginPath(); q.rect(-28, -44, 56, 88); q.clip(); C.ve(q); q.restore(); o_(q, -28, 29, 56, 15, '#fbf0d0'); chuQ(q, C.ten, 0, 37, 11, '#2a1a30', '#fbf0d0', 1); chuQ(q, C.so, 0, -37, 10, '#ffe9a0', V_, 3); }
  else { for (let j = -2; j < 3; j++) for (let h = -3; h < 4; h++) shard(q, j * 12, h * 13, 6, 3, .785, (j + h) % 2 ? '#8f74ff' : '#5a3aa8'); dot(q, 0, 0, 11, V_); dot(q, 0, 0, 9, '#ffd24a'); poly(q, [[-7, 0], [0, -5], [7, 0], [0, 5]], '#fbf8ee'); dot(q, 0, 0, 3, '#2a1a50'); }
  q.restore();
}

/* ================= bàn tay khí ================= lòng bàn tay hướng ra trước, ngón chỉ lên; a: góc xoay, s: 1 = cao khoảng 100 */
const NGON = [[-25, -20, -33, -57, 7.5], [-9, -28, -12, -74, 8], [8, -28, 10, -72, 8], [23, -21, 30, -56, 7]];
function banTay(q, x, y, s, a = 0, P = PAL.khi, al = 1, lat = 1) {
  q.save(); q.translate(x, y); q.rotate(a); q.scale(s * lat, s); q.globalAlpha *= al; q.lineCap = 'round';
  const than = (d, c) => { q.fillStyle = q.strokeStyle = c; for (const [x0, y0, x1, y1, w] of [...NGON, [-24, 14, -50, -12, 8.5]]) { q.lineWidth = Math.max(1, (w + d) * 2); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); } poly(q, [[-33 - d, -24 - d], [31 + d, -25 - d], [33 + d, 8], [22 + d, 34 + d], [-20 - d, 34 + d], [-32 - d, 12]], c); };
  than(5, P[5]); than(2, P[3]); than(-1.5, P[2]); q.save(); q.translate(2, 3); than(-5.5, P[1]); q.restore();
  q.strokeStyle = P[3]; q.lineWidth = 3; for (const [ax, ay, bx, by, cx, cy] of [[-25, -8, 0, -16, 26, -8], [-22, 6, 0, -2, 24, 8], [-14, -14, -14, 14, -2, 30]]) { q.beginPath(); q.moveTo(ax, ay); q.quadraticCurveTo(bx, by, cx, cy); q.stroke(); } // ba đường chỉ tay
  for (const [x0, y0, x1, y1] of NGON) for (const u of [.42, .72]) { const X = lerp(x0, x1, u), Y = lerp(y0, y1, u); o_(q, X - 5, Y - 1, 10, 2.4, P[3]); }
  q.restore();
}
function namDam(q, x, y, s, f = 1, P = PAL.khi, al = 1) { // nắm đấm khí nhìn ngang, đấm về phía f
  q.save(); q.translate(x, y); q.scale(s * f, s); q.globalAlpha *= al; for (const [d, c] of [[5, P[5]], [2, P[3]], [-1, P[2]]]) { poly(q, [[-60 - d * 3, -11 - d], [-20, -15 - d], [-20, 16 + d], [-60 - d * 3, 12 + d]], c); poly(q, blob(2, 0, 25 + d, .1, 3, 14), c); for (let i = 0; i < 4; i++) dot(q, 20, -17 + i * 11.5, 8 + d, c); } for (let i = 0; i < 4; i++) dot(q, 18, -19 + i * 11.5, 5, P[1]); q.strokeStyle = P[3]; q.lineWidth = 3; q.beginPath(); q.moveTo(-8, 10); q.lineTo(12, 5); q.stroke(); q.restore();
}
const tiaDien = (q, x, y, r0, r1, n, sd, C = ['#ffffff', '#7fe0ff']) => { for (let i = 0; i < n; i++) { const a = hash(sd + i * 3.1) * 6.283; let px = x + Math.cos(a) * r0, py = y + Math.sin(a) * r0; q.lineWidth = 3; for (let j = 1; j < 5; j++) { const r = lerp(r0, r1, j / 4), k = a + (hash(sd + i * 7 + j) - .5) * .7, nx = x + Math.cos(k) * r, ny = y + Math.sin(k) * r; q.strokeStyle = C[(i + j) % C.length]; q.beginPath(); q.moveTo(px, py); q.lineTo(nx, ny); q.stroke(); px = nx; py = ny; } } };
