// Mãng xà của giấc mơ Adam: thân liền một dải (lưng vảy hoa văn thoi vàng, bụng ngà chia đốt), đầu rồng rắn có sừng, mắt khe, nanh cong nhỏ nọc. Dùng cho W+U (Mãng Xà) và S+I (Vườn Địa Đàng).
const RAN = { vien: '#05170c', toi: '#12602f', nen: '#23944a', sang: '#4cc75c', bong: '#a8ee78', bung: '#f3e6b4', bung2: '#c9a868', vang: '#ffcf3f', vang2: '#b0711a', mieng: '#7d1230', loi: '#e0567a', hong: '#2a0412' };
/* đường cong mềm qua các điểm */
function muot(q, P, c) { const n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.fillStyle = c; q.beginPath(); let p = m(P[n - 1], P[0]); q.moveTo(p[0], p[1]); for (let i = 0; i < n; i++) { p = m(P[i], P[(i + 1) % n]); q.quadraticCurveTo(P[i][0], P[i][1], p[0], p[1]); } q.closePath(); q.fill(); }
/* thân: P đi từ cổ tới đuôi, r(i) bán kính. sd: chiều lưng (1 khi đầu hướng phải, -1 khi hướng trái, 0: lưng luôn ngửa lên trên, dùng cho vòng quấn). dem: số đốt đã bỏ qua, để hoa văn liền giữa các khúc */
function thanRan(q, P, r, sd, dem = 0, toi = 0) {
  const n = P.length; if (n < 2) return; const D = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return sd < 0 ? [dy / L, -dx / L] : [-dy / L, dx / L]; });
  if (!sd) { const c = n - 1 - Math.min(n >> 1, 6), lat = D[c][1] > 0; if (lat) for (const u of D) { u[0] = -u[0]; u[1] = -u[1]; } } // lưng ngửa lên ở đốt giữa vòng, các đốt khác theo cùng một bên
  const V = (i, k) => [P[i][0] + D[i][0] * r(i) * k, P[i][1] + D[i][1] * r(i) * k], dai = (i, a, b, c) => poly(q, [V(i, a), V(i + 1, a), V(i + 1, b), V(i, b)], c);
  const dot1 = i => { if (i < 0 || i > n - 2) return; const N = i + dem, le = N % 2;
    dai(i, 1, -1, RAN.nen); dai(i, 1, .8, RAN.toi); dai(i, .8, .42, RAN.sang); dai(i, .7, .56, RAN.bong); dai(i, -.24, -.42, RAN.toi);
    dai(i, -.42, -1, le ? RAN.bung : '#e4d096'); poly(q, [V(i, -.42), V(i, -1), [lerp(V(i, -1)[0], V(i + 1, -1)[0], .24), lerp(V(i, -1)[1], V(i + 1, -1)[1], .24)], [lerp(V(i, -.42)[0], V(i + 1, -.42)[0], .24), lerp(V(i, -.42)[1], V(i + 1, -.42)[1], .24)]], RAN.bung2);
    const R = r(i); if (R > 9) for (const [k, d] of [[.36, le], [.16, 1 - le], [-.04, le]]) if (d) { const [x, y] = V(i, k); dot(q, x, y, R * .1, RAN.sang); } };
  const thoi = i => { if (i < 1 || i > n - 3 || (i + dem) % 6) return; for (const [k, h, c] of [[1.35, 1.25, RAN.vien], [1, 1, RAN.vang], [.5, .5, RAN.vang2]]) { const a = V(i, .3), e = [P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]], L = Math.hypot(e[0], e[1]) || 1, R = r(i), w = R * .5 * k; poly(q, [[a[0] - e[0] / L * w, a[1] - e[1] / L * w], V(i, .3 + .4 * h), [a[0] + e[0] / L * w, a[1] + e[1] / L * w], V(i, .3 - .4 * h)], c); } };
  for (let i = n - 1; i >= 0; i--) { dot(q, P[i][0], P[i][1], r(i) + 4, RAN.vien); for (let j = 4; j >= 0; j--) if (i + j < n) dot(q, P[i + j][0], P[i + j][1], r(i + j) - .5, RAN.nen); for (let j = 4; j >= 0; j--) dot1(i + j); thoi(i + 5); thoi(i + 4); thoi(i + 3); } for (let j = 2; j >= 0; j--) thoi(j);
  if (toi) for (let i = 0; i < n - 1; i++) poly(q, [V(i, 1.1), V(i + 1, 1.1), V(i + 1, -1.1), V(i, -1.1)], `rgba(6,14,24,${toi})`);
}
function serpBody(q, P, r0, r1, t, sd = 1) { const n = P.length; thanRan(q, P, i => lerp(r0, r1, i / n) * (i > n - 12 && r1 < 20 ? Math.max(.2, (n - i) / 12) : 1), sd); }
/* đầu nhìn nghiêng, mặt hướng +x. open: độ há miệng 0..1 */
function serpHead(q, x, y, ang, s, open, t) {
  q.save(); q.translate(x, y); q.rotate(ang); if (Math.cos(ang) < 0) q.scale(1, -1); q.scale(s, s); const C = RAN, o = clamp(open, 0, 1), nanh = (a, b, l, w) => { for (const [c, k] of [[C.vien, 1.5], ['#fff9e2', 1]]) { q.fillStyle = c; q.beginPath(); q.moveTo(a - w * k, b - (k > 1 ? 1 : 0)); q.quadraticCurveTo(a + w * .9 * k, b + l * .55, a - w * 1.5, b + l * (k > 1 ? 1.1 : 1)); q.quadraticCurveTo(a - w * .1, b + l * .5, a + w * k, b - (k > 1 ? 1 : 0)); q.fill(); } };
  // sừng và gai gáy, quét ra sau
  for (const [a, b, l, h, w] of [[-20, -20, 40, -20, 7], [-30, -10, 34, -9, 6], [-34, 2, 26, 2, 5]]) for (const [c, k] of [[C.vien, 1.6], [C.vang2, 1], [C.vang, .55]]) { q.fillStyle = c; q.beginPath(); q.moveTo(a + 6, b - w * k); q.quadraticCurveTo(a - l * .5, b + h * .5 - w * k, a - l - (k > 1 ? 3 : 0), b + h - (k > 1 ? 1 : 0)); q.quadraticCurveTo(a - l * .4, b + h * .3 + w * k * .7, a + 6, b + w * k); q.fill(); }
  // hàm dưới
  q.save(); q.translate(-22, 6); q.rotate(o * .72); q.translate(22, -6);
  muot(q, [[-36, 2], [-10, 2], [24, 5], [47, 6], [53, 12], [42, 21], [12, 24], [-18, 21], [-38, 12]], C.vien); muot(q, [[-32, 4], [-8, 5], [24, 7], [45, 8], [49, 12], [40, 18], [12, 21], [-16, 18], [-34, 11]], C.nen); muot(q, [[-24, 13], [4, 14], [30, 13], [45, 12], [39, 18], [12, 21], [-14, 18]], C.bung); for (let i = 0; i < 6; i++) { q.fillStyle = C.bung2; q.fillRect(-8 + i * 8, 14, 1.6, 6); }
  if (o > .12) { muot(q, [[-24, 2], [0, 1], [26, 4], [45, 6], [40, 10], [10, 11], [-20, 9]], C.mieng); muot(q, [[-14, 4], [8, 4], [30, 6], [40, 8], [10, 9]], C.loi); for (const [a, l] of [[41, 13], [33, 7], [25, 6], [17, 5]]) { poly(q, [[a - 3, 7], [a - 1, 6 - l], [a + 2.5, 7]], C.vien); poly(q, [[a - 2, 7], [a - .8, 8 - l], [a + 1.6, 7]], '#fff9e2'); } } q.restore();
  // lòng miệng, lưỡi chẻ
  if (o > .12) { q.save(); q.rotate(o * .16); muot(q, [[-32, 2], [-8, -4], [24, -4], [40, 2], [26, 6 + o * 10], [0, 9 + o * 16], [-26, 12 + o * 8]], C.hong); muot(q, [[-28, 4], [-6, 0], [14, 0], [8, 6 + o * 7], [-14, 9 + o * 8]], C.mieng); q.restore();
    const w = Math.sin(t * .55) * 6, L = [[-4, 9 + o * 6], [26, 14 + o * 5 + w * .4], [58, 9 + o * 8 + w]]; for (const [c, z] of [[C.vien, 7], ['#ff4a6a', 3.6]]) { q.strokeStyle = c; q.lineWidth = z; q.lineCap = 'round'; q.beginPath(); q.moveTo(...L[0]); q.quadraticCurveTo(...L[1], ...L[2]); q.quadraticCurveTo(68, L[2][1] - 3, 76, L[2][1] - 9 + w * .5); q.moveTo(...L[2]); q.quadraticCurveTo(68, L[2][1] + 3, 77, L[2][1] + 6 + w * .5); q.stroke(); } q.lineCap = 'butt'; }
  // hàm trên
  q.save(); q.translate(-22, 2); q.rotate(-o * .34); q.translate(22, -2);
  if (o > .12) { muot(q, [[-22, 0], [20, -2], [50, -2], [44, 8], [10, 10], [-20, 10]], C.mieng); muot(q, [[-8, 2], [22, 1], [46, 1], [40, 6], [12, 7]], C.loi); }
  if (o > .12) { nanh(43, 4, 25 * Math.min(1, o * 1.6 + .3), 4.2); nanh(31, 5, 12, 2.6); nanh(21, 6, 9, 2.2); if (o > .5) { const d = (t % 26) / 26; dot(q, 37, 30 + d * 26, 2.6 * (1 - d * .4), '#c9ff5a'); dot(q, 37, 28, 1.8, '#e8ffb0'); } }
  const SO = [[-44, -4], [-40, -20], [-22, -31], [2, -31], [22, -25], [42, -17], [56, -8], [58, 2], [46, 6], [18, 6], [-12, 10], [-38, 10]]; muot(q, SO.map(([a, b]) => [a * 1.05, b * 1.12]), C.vien); muot(q, SO, C.nen);
  muot(q, [[-40, -10], [-34, -22], [-18, -29], [4, -29], [24, -22], [46, -13], [30, -14], [6, -20], [-16, -20], [-32, -8]], C.sang); muot(q, [[-24, -24], [-8, -28], [8, -27], [30, -18], [10, -23], [-8, -24]], C.bong);
  muot(q, [[-38, 0], [-20, -8], [-4, -4], [-2, 4], [-20, 8], [-36, 8]], C.toi); for (const [a, b, r] of [[-28, 0, 4], [-20, -3, 4], [-12, 0, 3.6], [-24, 5, 3.4], [-14, 5, 3]]) { dot(q, a, b, r, C.nen); dot(q, a - .8, b - 1, r * .5, C.sang); } // vảy má
  for (const [a, b, r] of [[-30, -14, 2.4], [-22, -19, 2.6], [-12, -17, 2.4], [16, -18, 2.2], [26, -15, 2], [36, -11, 1.8]]) dot(q, a, b, r, C.toi);
  for (let i = 0; i < 8; i++) { const a = -8 + i * 8.2, b = 4.6 - Math.max(0, i - 5) * .8; poly(q, [[a, b - 4.5], [a + 7, b - 5], [a + 6.4, b + 1.6], [a + .6, b + 2]], C.bung); } // vảy môi
  dot(q, 49, -7, 3.4, C.vien); dot(q, 50, -8, 1.2, C.sang); dot(q, 33, -6, 2, C.vien); // lỗ mũi, hố nhiệt
  dot(q, 12, -12, 12, 'rgba(255,190,40,.28)'); muot(q, [[-2, -13], [10, -20], [25, -12], [16, -5], [3, -6]], C.vien); muot(q, [[1, -12.5], [10, -17.5], [21, -12], [15, -7], [4, -7.5]], C.vang); muot(q, [[4, -11], [11, -15], [18, -11.5], [13, -8]], '#ff8a1f'); poly(q, [[11.5, -18], [13.4, -12], [11.5, -6.5], [9.6, -12]], '#1a0408'); dot(q, 7.5, -14, 1.5, '#ffffff');
  muot(q, [[-10, -18], [6, -25], [30, -13], [26, -11], [8, -19], [-6, -14]], C.vien); muot(q, [[-6, -18.5], [6, -23], [24, -14.5], [8, -20.5]], C.vang); // gờ mày
  q.restore(); q.restore();
}
/* rắn quấn quanh địch: ba vòng thân, cổ vươn khỏi vòng trên cùng, đầu cúi nhìn xuống mồi. front: nửa trước hay nửa sau */
function coil(q, t, k, front, cx) {
  const f = ult.f, siet = 1 - .1 * Math.max(0, Math.sin(t * .24)), n = 72, H0 = 150 * k, A = 15.7, goc = v => (v - 1) * A * f + .5 * f, P = [], Z = [];
  for (let i = 0; i <= n; i++) { const v = i / n, a = goc(v) + Math.sin(t / 9 + v * 5) * .07; P.push([cx + Math.sin(a) * (92 - 22 * v) * siet, GY + 6 - v * H0 + Math.cos(a) * 11]); Z.push(Math.cos(a) > 0); }
  const u = ease(clamp((k - .3) / .7, 0, 1)), [px, py] = P[n], hx = cx - (60 + 72 * u) * f + Math.sin(t / 11) * 6, hy = GY - H0 - 20 - 126 * u + Math.sin(t / 8) * 5; // cổ: nối liền từ vòng trên cùng, uốn chữ S lên cao
  if (k > .3) for (let i = 1; i <= 22; i++) { const v = i / 22, w = 1 - v; P.push([w ** 3 * px + 3 * w * w * v * (px + 120 * f) + 3 * w * v * v * (hx - 120 * f) + v ** 3 * hx, w ** 3 * py + 3 * w * w * v * (py - 34) + 3 * w * v * v * (hy + 34) + v ** 3 * hy]); Z.push(false); }
  const N = P.length, r = i => (i < 9 ? .25 + i / 12 : 1) * (i > n ? lerp(24, 20, (i - n) / 22) : 29 - 5 * i / n);
  for (let i = 0; i < N;) { const z = Z[i]; let j = i; while (j < N && Z[j] === z) j++; if (z === front) { const a = Math.max(0, i - 1), b = Math.min(N - 1, j), c = i > n ? f : 0; thanRan(q, P.slice(a, b + 1).reverse(), m => r(b - m), b === N - 1 && N > n + 1 ? f : 0, N - b, front || b === N - 1 ? 0 : .3); } i = j; }
  if (!front && k > .3) serpHead(q, hx + 14 * f, hy + 4, f > 0 ? .42 : Math.PI - .42, 1.5, .3 + Math.max(0, Math.sin(t / 6)) * .6, t);
}
/* mưa táo của S+I: cây rung, táo rụng khắp sân, nảy rồi lăn; ba quả đầu rơi trúng đầu địch, quả thứ ba khổng lồ */
function muaTao(q, t, x, truoc) {
  const Q = AU, H1 = GY - 128; const vo = (X, Y, k, z, s) => { for (let j = 0; j < 9; j++) { const a = j * .7 + s, d = k * (3 + hash(s + j) * 4) * z, y = Y + Math.sin(a) * d - k * 2 * z + k * k * .42; if (y < GY + 2) dot(q, X + Math.cos(a) * d, y, Math.max(1, (5 - k * .3) * z * (.6 + hash(j + s * 3) * .7)), ['#d8342b', '#fff0c8', '#8e1a1a'][j % 3]); } };
  if (truoc) for (let i = 0; i < 3; i++) { const h = Q.hit + i * Q.gap, d = h - t, r = i === 2 ? 44 : 19, X = x + (i - 1) * 7, y1 = H1 - r * .5; if (d > 0 && d < 17) { const u = 1 - d / 17, y = lerp(70, y1, u * u); for (let j = 1; j < 5; j++) shard(q, X + (j - 2.5) * r * .5, y - r - 22 - j * 6, 24, 2.4, 1.571, '#ffe0d0'); bigApple(q, X, y, r, t * .16 + i); } else if (d <= 0 && d > -13) { const k = -d; for (const [c, z] of [['#8e1a1a', 1.7], ['#ff8a7a', 1.35], ['#fff6e0', .9]]) poly(q, blob(X, y1, r * z * Math.max(0, 1 - k / 8), .35, i * 5 + (t >> 1), 22), c); vo(X, y1, k, i === 2 ? 2 : 1, i * 7); } }
  for (let i = 0; i < 34; i++) { const s = hash(i + 11), t0 = Q.rain + (i / 34) * 118 + s * 6, d = t - t0, z = hash(i + 40), X0 = 18 + ((i * .618 + s * .1) % 1) * 764, gan = z > .55; if (gan !== truoc || d < 0) continue; if (Math.abs(X0 - x) < 78 || Math.abs(X0 - me.x) < 44) continue;
    const r = 8 + z * 7, san = GY - 6 + (gan ? 12 : -4), y0 = 96 + hash(i + 70) * 50, g0 = .34, T1 = Math.sqrt(2 * (san - y0) / g0), dx = (hash(i + 90) - .5) * 2.2; let y, X = X0, a = i;
    if (d < T1) { y = y0 + g0 * d * d / 2; q.fillStyle = 'rgba(10,20,10,.35)'; q.beginPath(); q.ellipse(X, san + r * .7, r * (.4 + .8 * d / T1), 3, 0, 0, 6.284); q.fill(); for (let j = 1; j < 4; j++) dot(q, X, y - j * (4 + d * .16), r * (.7 - j * .16), 'rgba(216,52,43,.35)'); a += d * .12; } else { const e = d - T1, b1 = 17, b2 = 10; X += dx * Math.min(e, 34); y = san - (e < b1 ? Math.sin(e / b1 * 3.14) * 26 : e < b1 + b2 ? Math.sin((e - b1) / b2 * 3.14) * 9 : 0); a += T1 * .12 + dx * Math.min(e, 34) * .09; if (e < 9) for (let j = -2; j < 3; j++) shard(q, X0 + j * e * 1.6, san + r * .5 - Math.abs(j) - e * .8, 6 * (1 - e / 9) + 1, 2, j * .4 - 1.571, j % 2 ? '#8fe06a' : '#fff0c8'); q.fillStyle = 'rgba(10,20,10,.4)'; q.beginPath(); q.ellipse(X, san + r * .7, r, 3, 0, 0, 6.284); q.fill(); }
    bigApple(q, X, y, r, a); }
}
