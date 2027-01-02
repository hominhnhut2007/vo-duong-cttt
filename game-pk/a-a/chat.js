/* Chất liệu cho hiệu ứng của A À: lửa và khói tính theo nhiệt từng ô, tia năng lượng có dòng chảy, hố đen, sét phân nhánh, ánh sáng hắt, khối kim loại.
 * Mỗi ô 2 px, cùng cỡ điểm ảnh với người. Chỉ để nhìn: không đụng sát thương, không gọi Math.random (dùng hash).
 *   KHI.ve(q, P, o)   P: các cuộn khí [x, y, bán kính, nhiệt 0..1.3, độ dày]; nhiệt dưới .3 là khói. o: { m: bảng chất, t, ro: độ xé mép, boc: tốc độ bốc, al, dat: 1 cắt ở mặt đất }
 *   KHI.tia(q, x0, y0, x1, y1, w, t, m)   tia năng lượng;  KHI.lo(q, x, y, r, t, k)   hố đen;  KHI.be(x, y, r, k)   bẻ cong cảnh phía sau
 *   KHI.sang(x, y, r, màu, a, sq)   ánh sáng hắt (cộng màu), gọi ngoài lớp vẽ;  KHI.duc(...) đúc hình kim loại một lần, KHI.dan(...) dán ra */
const KHI = (() => {
  const N = 128, NZ = new Float32Array(N * N), cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (const [c, a] of [[8, .46], [16, .28], [32, .17], [64, .09]]) { const G = Float32Array.from({ length: c * c }, r), b = N / c; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / b, v = y / b, i = u | 0, j = v | 0, p = u - i, k = v - j, sp = p * p * (3 - 2 * p), sq = k * k * (3 - 2 * k), z = (m, n) => G[(n % c) * c + m % c]; NZ[y * N + x] += a * ((z(i, j) * (1 - sp) + z(i + 1, j) * sp) * (1 - sq) + (z(i, j + 1) * (1 - sp) + z(i + 1, j + 1) * sp) * sq); } } }
  const nz = (x, y) => NZ[(y & 127) * N + (x & 127)] - .5, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, u24 = ([r, g, b]) => (b << 16 | g << 8 | r) >>> 0;
  const dai = (L, n) => Uint32Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * (L.length - 1), k = Math.min(L.length - 2, u | 0), p = u - k, a = rgb(L[k]), b = rgb(L[k + 1]); return u24(a.map((v, j) => Math.round(v + (b[j] - v) * p))); });
  const M = 18, K = 7; // số bậc màu lửa, số bậc khói
  const chat = (lua, khoi, sang) => ({ l: dai(lua, M), k: dai(khoi, K), s: sang });
  const CHAT = {
    lua: chat(['#fffdf0', '#fff3b0', '#ffd25a', '#ff9e2c', '#f0641a', '#b8320f', '#64160c'], ['#a89a90', '#7d6d66', '#544845', '#352c2d', '#1f191c'], '#ff9a3c'),
    napan: chat(['#fffbe0', '#ffe27a', '#ffb032', '#ff7418', '#d63c10', '#8c1c0c', '#3c0e0a'], ['#4d4240', '#3a3031', '#292124', '#1b1518', '#100c10'], '#ff7a28'),
    dat: chat(['#fff0c0', '#ffc05a', '#e07828', '#a04c1c', '#74401e', '#54301a', '#3c2414'], ['#c09a70', '#9a7650', '#745438', '#523a28', '#33241a'], '#ffa850'),
    bui: chat(['#ffffff', '#f2ece4', '#dcd2c8', '#c4b8ae', '#a89c94', '#8c807a', '#6e6460'], ['#f0e8e0', '#d2c6bc', '#b0a49c', '#8c827c', '#6a625e'], '#ffffff'),
    nguyen: chat(['#ffffff', '#f4ffd4', '#d2ff7a', '#8cf04a', '#3cc83c', '#128a3a', '#0a4a28'], ['#7ab070', '#4a7a50', '#2c5238', '#183426', '#0c1e18'], '#7dff5a'),
    tim: chat(['#ffffff', '#f8ecff', '#dcb8ff', '#b07cff', '#7a3ce6', '#4a1ca0', '#260c56'], ['#7a66a0', '#564680', '#3a2c5e', '#241a3e', '#140e26'], '#a070ff'),
    vang: chat(['#ffffff', '#fff8d0', '#ffe486', '#ffc040', '#f0901c', '#b05a10', '#5c2a0a'], ['#8a7450', '#66543c', '#483a2e', '#2e2520', '#1a1516'], '#ffc858'),
    lam: chat(['#ffffff', '#e8fbff', '#b0f0ff', '#62d4ff', '#1e9cec', '#0e58b0', '#082c66'], ['#6a90b0', '#48688a', '#2e4664', '#1a2c44', '#0e1a2c'], '#58ccff'),
    do: chat(['#ffffff', '#fff0e0', '#ffb89a', '#ff6a4a', '#e0243a', '#960f2c', '#4a0818'], ['#7a5058', '#563840', '#3a242c', '#24161c', '#140c12'], '#ff4a4a')
  };
  const FC = document.createElement('canvas'), F = FC.getContext('2d'); let IM = null, DEN = new Float32Array(1), NH = DEN;
  const khung = (w, h) => { if (FC.width < w || FC.height < h) { FC.width = Math.max(FC.width, w); FC.height = Math.max(FC.height, h); IM = null; } if (!IM || IM.width !== w || IM.height !== h) IM = F.createImageData(w, h); const D = new Uint32Array(IM.data.buffer); D.fill(0); return D; };
  const xuat = (q, w, h, x0, y0, al = 1) => { F.putImageData(IM, 0, 0); const s = q.imageSmoothingEnabled, A = q.globalAlpha; q.imageSmoothingEnabled = false; q.globalAlpha = A * al; q.drawImage(FC, 0, 0, w, h, x0 * 2, y0 * 2, w * 2, h * 2); q.globalAlpha = A; q.imageSmoothingEnabled = s; };

  function ve(q, P, o = {}) {
    const m = CHAT[o.m || 'lua'], t = o.t || 0, ro = o.ro ?? .8, al = o.al ?? 1; if (al <= .01) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y, r] of P) if (r > 1) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }
    x0 = Math.floor(Math.max(-100, x0) / 2); y0 = Math.floor(Math.max(-100, y0) / 2); x1 = Math.ceil(Math.min(W + 100, x1) / 2); y1 = Math.ceil(Math.min(o.dat ? GY + 4 : H + 40, y1) / 2); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return; const n = w * h; if (DEN.length < n) { DEN = new Float32Array(n); NH = new Float32Array(n); } DEN.fill(0, 0, n); NH.fill(0, 0, n);
    for (const [x, y, r, nh, day = 1] of P) {
      if (r <= 1 || day <= 0) continue; const cx = x / 2 - x0, cy = y / 2 - y0, rr = r / 2, r2 = rr * rr, a0 = Math.max(0, Math.ceil(cx - rr)), a1 = Math.min(w - 1, cx + rr | 0), b0 = Math.max(0, Math.ceil(cy - rr)), b1 = Math.min(h - 1, cy + rr | 0);
      for (let j = b0; j <= b1; j++) { const dy = j - cy, mm = j * w; for (let i = a0; i <= a1; i++) { const dx = i - cx, d = 1 - (dx * dx + dy * dy) / r2; if (d > 0) { const v = d * d * day; DEN[mm + i] += v; NH[mm + i] += v * nh; } } }
    }
    const D = khung(w, h), len = t * (o.boc ?? 2.2) | 0, sd = (o.sd || 0) * 37 | 0, lk = m.l, kk = m.k, ka = o.ka ?? .92;
    for (let j = 0; j < h; j++) { const mm = j * w, J = j + y0; for (let i = 0; i < w; i++) {
      const d0 = DEN[mm + i]; if (d0 <= .02) continue; const I = i + x0, a = nz(I * 2 + sd, J * 2 + len), b = nz(I * 5 + sd * 3, J * 4 + len * 2), d = d0 + (a * 1.5 + b * .7) * ro * Math.min(1, d0 * 2.2 + .25); if (d < .14) continue; const by = BAY[(j & 3) * 4 + (i & 3)];
      const T_ = NH[mm + i] / d0 + a * .5 * ro + (Math.min(d, 1.5) - .75) * .3; let c, A;
      if (T_ > .3) { const v = (1 - cl((T_ - .3) / .82)) * (M - 1) + by; c = lk[v < 0 ? 0 : v > M - 1 ? M - 1 : v + .5 | 0]; A = cl((d - .1) * 3.4); }
      else { const e = d0 - (j > 2 && i > 1 ? DEN[mm - 3 * w + i - 2] : 0), v = 3.1 - e * 5.2 - a * 3 * ro + by * .8 + Math.max(0, .1 - T_) * 1.5; c = kk[v < 0 ? 0 : v > K - 1 ? K - 1 : v + .5 | 0]; A = cl((d - .12) * 1.7) * ka; }
      D[mm + i] = (Math.round(A * 255) << 24 | c) >>> 0;
    } }
    xuat(q, w, h, x0, y0, al);
  }

  /* tia năng lượng: lõi trắng, vỏ nhiễu chảy dọc theo tia, mép xé */
  function tia(q, ax, ay, bx, by_, w, t, mau = 'lam', o = {}) {
    if (w < 1) return; const m = CHAT[mau], L = Math.hypot(bx - ax, by_ - ay) || 1, ux = (bx - ax) / L, uy = (by_ - ay) / L, R = w * 1.7 + 4, x0 = Math.floor(Math.max(-100, Math.min(ax, bx) - R) / 2), x1 = Math.ceil(Math.min(W + 100, Math.max(ax, bx) + R) / 2), y0 = Math.floor(Math.max(-100, Math.min(ay, by_) - R) / 2), y1 = Math.ceil(Math.min(o.dat ? GY + 4 : H + 40, Math.max(ay, by_) + R) / 2), ww = x1 - x0, hh = y1 - y0; if (ww < 2 || hh < 2) return;
    const D = khung(ww, hh), v0 = t * (o.v ?? 9), sd = (o.sd || 0) * 31 | 0, dau = o.dau ?? w * 1.2;
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) {
      const X = (i + x0) * 2 + 1 - ax, Y = (j + y0) * 2 + 1 - ay, s = X * ux + Y * uy; if (s < 0 || s > L) continue; const p = X * -uy + Y * ux, k = Math.abs(p); if (k > R) continue;
      const a = nz(s * .35 - v0 + sd | 0, p * .9 + sd + 64 | 0), b = nz(s * .9 - v0 * 2.2 | 0, p * 2.4 + sd | 0), be = Math.min(1, .35 + s / dau) * (o.nhon ? Math.min(1, (L - s) / (w * 3) + .15) : 1), z = k / (w * be * (1 + a * .9)); let v = 1.04 - z * z * .72 - z * .16 + b * .55 + a * .3; if (v < .12) continue; const c = (1 - cl(v / 1.08)) * (M - 1) + BAY[(j & 3) * 4 + (i & 3)];
      D[j * ww + i] = (Math.round(cl(v * 3.2 - .3) * 255) << 24 | m.l[c < 0 ? 0 : c > M - 1 ? M - 1 : c + .5 | 0]) >>> 0;
    }
    xuat(q, ww, hh, x0, y0);
  }

  /* hố đen: bóng đen, vòng sáng sát mép, đĩa khí nghiêng xoay (bên lao tới sáng hơn), ánh đĩa phía sau bị bẻ vòng lên trên */
  function lo(q, x, y, r, t, o = {}) {
    if (r < 4) return; const m = CHAT[o.m || 'vang'], m2 = CHAT[o.m2 || 'tim'], RX = r * 3.3, RY = r * 1.75, x0 = Math.floor((x - RX) / 2), x1 = Math.ceil((x + RX) / 2), y0 = Math.floor((y - RY) / 2), y1 = Math.ceil((y + RY) / 2), w = x1 - x0, h = y1 - y0, D = khung(w, h), ng = .2, cs = Math.cos(-.16), sn = Math.sin(-.16);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X0 = ((i + x0) * 2 + 1 - x) / r, Y0 = ((j + y0) * 2 + 1 - y) / r, X = X0 * cs - Y0 * sn, Y = X0 * sn + Y0 * cs, R0 = Math.hypot(X, Y); let v = 0, tim = 0, day = 0;
      const vong = (rr, goc, lat) => { const n = nz(rr * 34 + 200 | 0, goc * 20.37 + t * (5.2 / (rr * rr + .4)) * 2 + 400 | 0) * 1.1 + nz(rr * 90 | 0, goc * 40.74 + t * 7 | 0) * .5; return (1 - Math.max(0, (rr - 1.25) / 1.95)) * (1 + n) * (1 - .42 * lat); };
      const re = Math.hypot(X, Y / ng); if (re > 1.25 && re < 3.2 && !(R0 < 1 && Y < 0)) { v = vong(re, Math.atan2(Y / ng, X), X / re) * (re < 1.4 ? (re - 1.25) / .15 : 1) * 1.05; day = 1; if (re > 2.1) tim = (re - 2.1) / 1.1; }
      if (!day || Y < 0) { const u = R0 - (Y < 0 ? 1.06 : 1.05), be = Y < 0 ? .52 : .2; if (u > 0 && u < be) { const z = (1 - u / be) * (1 - u / be * .4) * vong(1.3 + u * 2, Math.atan2(Y, X), X * .8) * (Y < 0 ? 1 : .7); if (z > v) { v = z; tim = u / be * .5; } } }
      if (R0 > .97 && R0 < 1.08) v = Math.max(v, 1.1 - Math.abs(R0 - 1.025) * 9); let A, c;
      if (R0 < 1 && !(day && Y >= 0)) { c = 0x080204; A = 1; } else { if (v < .1) { const h0 = Math.max(0, 1 - (R0 - 1) / 1.3); if (R0 < 1 || h0 <= 0) continue; c = m2.l[13]; A = h0 * h0 * .34; } else { const n = (1 - cl(v / 1.02)) * (M - 1) + BAY[(j & 3) * 4 + (i & 3)], z = n < 0 ? 0 : n > M - 1 ? M - 1 : n + .5 | 0; c = (tim + BAY[(i & 3) * 4 + (j & 3)] * .6 > .45 ? m2 : m).l[z]; A = cl(v * 3.4 - .2); } }
      D[j * w + i] = (Math.round(A * 255) << 24 | c) >>> 0;
    }
    xuat(q, w, h, x0, y0);
  }
  /* bẻ cong cảnh đã vẽ quanh một điểm, k > 0 là hút vào */
const BC = document.createElement('canvas'), BX = BC.getContext('2d'); // chép vùng cần bẻ ra một lần
  function be(x, y, r, k) { const C = g.canvas, Z = g.getTransform(), S = Z.a, X = S * x + Z.e, Y = Z.d * y + Z.f, R = r * S, n = 5; if (R < 6) return; const x0 = Math.max(0, X - R | 0), y0 = Math.max(0, Y - R | 0), w = Math.min(C.width, Math.ceil(X + R)) - x0, h = Math.min(C.height, Math.ceil(Y + R)) - y0; if (w < 2 || h < 2) return; if (BC.width < w || BC.height < h) { BC.width = Math.max(BC.width, w); BC.height = Math.max(BC.height, h); } BX.globalCompositeOperation = 'copy'; BX.drawImage(C, x0, y0, w, h, 0, 0, w, h);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const u = 1 - i / n, z = 1 + k * (1 - u) ** 1.5, ra = R * u; if (z < 1.001) continue; g.save(); g.beginPath(); g.arc(X, Y, ra, 0, 7); g.clip(); g.translate(X, Y); g.scale(z, z); g.drawImage(BC, 0, 0, w, h, x0 - X, y0 - Y, w, h); g.restore(); } g.restore(); }
  /* xẻ đôi cảnh theo đường thẳng qua (x, y) góc a, hai nửa trượt ngược nhau d px */
  function xe(x, y, a, d) { const C = g.canvas, Z = g.getTransform(), S = Z.a, X = S * x + Z.e, Y = Z.d * y + Z.f, c = Math.cos(a), s = Math.sin(a), B = 2600; for (const k of [-1, 1]) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.moveTo(X - c * B, Y - s * B); g.lineTo(X + c * B, Y + s * B); g.lineTo(X + c * B - s * B * k, Y + s * B + c * B * k); g.lineTo(X - c * B - s * B * k, Y - s * B + c * B * k); g.clip(); g.drawImage(C, c * d * S * k, s * d * S * k); g.restore(); } }

  const QS = {}; // quầng sáng đúc sẵn theo màu
  function sang(x, y, r, c, a = 1, sq = 1, q = g) { if (a <= .01 || r < 2) return; let s = QS[c]; if (!s) { s = QS[c] = document.createElement('canvas'); s.width = s.height = 64; const z = s.getContext('2d'), G = z.createRadialGradient(32, 32, 0, 32, 32, 32), v = rgb(c).join(','); for (const [u, k] of [[0, 1], [.18, .62], [.42, .24], [.7, .07], [1, 0]]) G.addColorStop(u, `rgba(${v},${k})`); z.fillStyle = G; z.fillRect(0, 0, 64, 64); } q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha *= Math.min(1, a); q.imageSmoothingEnabled = true; q.drawImage(s, x - r, y - r * sq, r * 2, r * 2 * sq); q.restore(); }

  /* sét: gãy khúc dần từ lớn tới nhỏ, có nhánh, lõi mảnh */
  function duong(x0, y0, x1, y1, s, lech, n = 5) { let P = [[x0, y0], [x1, y1]]; for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b) || 1, e = (hash(s * 3.1 + k * 17.7 + i * 5.3) - .5) * 2 * lech; Q.push([(a + c) / 2 - (d - b) / L * e, (b + d) / 2 + (c - a) / L * e], [c, d]); } P = Q; lech *= .52; } return P; }
  function set(q, x0, y0, x1, y1, s, w, C, lech = 18) {
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; const n = L > 260 ? 6 : L > 90 ? 5 : 4, P = duong(x0, y0, x1, y1, s, Math.min(lech * 1.25, L * .3), n), N_ = [[P, 1]], nn = L > 110 ? 3 : L > 50 ? 1 : 0; for (let i = 0; i < nn; i++) { const k = 2 + hash(s + i * 7.7) * (P.length - 5) | 0, [a, b] = P[k], e = Math.atan2(y1 - y0, x1 - x0) + (hash(s + i * 3.3) - .5) * 2.1, l = L * (.16 + .2 * hash(s + i)); N_.push([duong(a, b, a + Math.cos(e) * l, b + Math.sin(e) * l, s + i + 9, l * .2, 3), .5]); }
    q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; const net = (Z, l, c, a) => { q.globalAlpha = a; q.strokeStyle = c; q.lineWidth = l; q.beginPath(); Z.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); }, A = q.globalAlpha;
    q.globalCompositeOperation = 'lighter'; for (const [Z, k] of N_) { net(Z, (w * 3.4 + 7) * k, C[3], A * .2); net(Z, (w * 1.7 + 3) * k, C[3], A * .45); } q.globalCompositeOperation = 'source-over'; for (const [Z, k] of N_) { net(Z, Math.max(2, w * .85 * k + 1), C[2], A); if (k === 1 || w > 3) net(Z, Math.max(1.6, w * .42 * k), '#ffffff', A); } q.restore();
  }

  /* đúc hình: paint vẽ bằng dải màu mượt trên khung w x h (đơn vị sân, gốc ở ox, oy); sau đó hạ bậc màu, thêm hạt bẩn, viền tối */
  function duc(w, h, ox, oy, paint, vien = '#0b0c0e') {
    const c = document.createElement('canvas'), a = c.width = Math.ceil(w / 2) + 2, b = c.height = Math.ceil(h / 2) + 2, q = c.getContext('2d', { willReadFrequently: true }); q.setTransform(.5, 0, 0, .5, 1 + ox / 2, 1 + oy / 2); paint(q); const I = q.getImageData(0, 0, a, b), D = I.data, G = new Uint8Array(a * b), v = rgb(vien);
    for (let i = 0; i < a * b; i++) G[i] = D[i * 4 + 3] > 110 ? 1 : 0; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * a + i, z = k * 4; if (G[k]) { const e = 1 + nz(i * 5, j * 5) * .3, d = BAY[(j & 3) * 4 + (i & 3)] * 11; for (let l = 0; l < 3; l++) D[z + l] = Math.round((D[z + l] * e + d) / 13) * 13; D[z + 3] = 255; } else { const sat = i && G[k - 1] || i < a - 1 && G[k + 1] || j && G[k - a] || j < b - 1 && G[k + a]; D[z] = v[0]; D[z + 1] = v[1]; D[z + 2] = v[2]; D[z + 3] = sat ? 255 : 0; } }
    q.putImageData(I, 0, 0); return { c, ox: ox + 2, oy: oy + 2 };
  }
  const dan = (q, S, x, y, f = 1, rot = 0, s = 1) => { const m = q.imageSmoothingEnabled; q.save(); q.imageSmoothingEnabled = false; q.translate(x, y); q.scale(f * s, s); if (rot) q.rotate(rot); q.drawImage(S.c, -S.ox, -S.oy, S.c.width * 2, S.c.height * 2); q.restore(); q.imageSmoothingEnabled = m; };
  /* tô một mảng kim loại: dải màu từ trên xuống (hoặc theo hướng cho trước) */
  const mang = (q, P, C, x0 = 0, y0, x1 = 0, y1) => { if (y0 === undefined) { y0 = Math.min(...P.map(p => p[1])); y1 = Math.max(...P.map(p => p[1])); } const G = q.createLinearGradient(x0, y0, x1, y1); C.forEach((c, i) => G.addColorStop(i / (C.length - 1), c)); q.fillStyle = G; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); };
  const o = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  /* ---------- khuôn cuộn khí dựng sẵn ---------- */
  /* ngọn lửa cháy tại chỗ: cao h, rộng w, k 0..1 độ mạnh */
  const ngon = (P, x, h, w, t, s, k = 1, y = GY) => { const n = 11; for (let i = 0; i < n; i++) { const u = (t * .042 + i / n + hash(s)) % 1, l = Math.sin(u * 5 + t * .16 + s * 3) * w * .34 * u; P.push([x + l + (hash(s + i * 3.7) - .5) * w * .7 * (1 - u), y - h * k * u, w * (.6 - .36 * u) * (.5 + .5 * k), .92 - u * .7, .72]); } return P; };
  /* chùm đất đá phụt lên: z khung kể từ lúc nổ, L thời gian sống, H cao, w rộng */
  const phut = (P, x, z, L, Hh, w, s, nong = .5) => { for (let i = 0; i < 46; i++) { const e = (hash(s + i * 1.9) - .5) * 2, v = .3 + .7 * hash(s + i * 4.1), T_ = L * (.62 + .38 * hash(s + i)), u = z / T_; if (u >= 1) continue; const cao = 4 * u * (1 - u * .86) * Hh * .82 * v * (1 - Math.abs(e) * .45); P.push([x + e * w * (.35 + u * 1.15), GY - cao, w * (.2 + .3 * hash(i + s * 2) ** 2) * (.45 + u * .8) * (1 - Math.max(0, u - .6) / .4 * .8), (z < 7 ? nong * (1.5 - z * .16) : 0) * (1 - cao / Hh), .9]); } return P; };
  /* loé đầu nòng: hướng a, dài l */
  const loe = (P, x, y, a, l, z, L) => { const k = 1 - z / L, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 10; i++) { const u = i / 9, d = l * u * (.55 + .45 * Math.min(1, (z + 1) / 3)), r = l * (.16 + .16 * Math.sin(u * 3.1)) * (.4 + .6 * k); P.push([x + c * d - s * (hash(i + z) - .5) * r, y + s * d + c * (hash(i + z + 5) - .5) * r, r, 1.3 - u * .55 - z * .11, 1]); if (i < 4) for (const m of [-1, 1]) P.push([x + c * d * .5 - s * m * l * .1 * (i + 1), y + s * d * .5 + c * m * l * .1 * (i + 1), r * .55, 1.05 - i * .12 - z * .1, .8]); } return P; };
  /* khói tản: z khung, L sống */
  const khoi = (P, x, y, r, n, z, L, s, vx = 0) => { for (let i = 0; i < n; i++) { const u = (z - i * .5) / (L * (.7 + .3 * hash(s + i))); if (u <= 0 || u >= 1) continue; const e = hash(s + i * 2.3) * 6.283, d = Math.sqrt(hash(s + i * 9.1)); P.push([x + Math.cos(e) * d * r * (.3 + u * .8) + vx * z, y + Math.sin(e) * d * r * .6 * (.4 + u * .6) - u * r * .9, r * (.3 + .35 * hash(s + i * 5)) * (.6 + u * .7), Math.max(0, .5 - u * 3), .85 * (1 - u) ** .8]); } return P; };
  return { ve, tia, lo, be, xe, sang, set, duc, dan, mang, o, ngon, phut, loe, khoi, CHAT, nz };
})();

/* Khí tài của A À, đúc một lần rồi dán. Gốc toạ độ ở điểm bám đất hoặc tâm vật, mũi quay phải */
const KHITAI = (() => {
  const { duc, mang, o } = KHI, KH = {}, lay = (n, f) => KH[n] || (KH[n] = f()), OL = ['#a8b878', '#6f8450', '#4a5c38', '#2c3a24'], TH = ['#c8d0d8', '#8a949e', '#59626c', '#2e343c'], DEM = ['#4a5058', '#2c3036', '#181b20'], DG = ['#ffe9a0', '#e0a838', '#8a5a18'];
  const tron = (q, x, y, r, C) => { const G = q.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); C.forEach((c, i) => G.addColorStop(i / (C.length - 1), c)); q.fillStyle = G; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  const vet = (q, x0, y0, x1, y1, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); };
  const sao = (q, x, y, r) => { q.fillStyle = '#c8242a'; q.beginPath(); for (let i = 0; i < 10; i++) { const n = i * .6283 - 1.571, z = i % 2 ? r * .42 : r; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(n) * z, y + Math.sin(n) * z); } q.closePath(); q.fill(); q.strokeStyle = '#ffd86a'; q.lineWidth = 2; q.stroke(); };
  return {
    than: () => lay('than', () => duc(400, 130, 200, 118, q => { // thân xe
      mang(q, [[-184, -58], [-172, -88], [-150, -100], [118, -100], [190, -66], [184, -50], [-180, -50]], OL); mang(q, [[-150, -100], [118, -100], [134, -92], [-160, -92]], ['#c2d090', '#94a868']); mang(q, [[118, -100], [190, -66], [184, -50], [96, -60]], ['#8a9c60', '#4a5c38', '#2c3a24']);
      for (const [x, y, r] of [[-120, -76, 20], [-30, -72, 28], [60, -80, 22]]) { q.fillStyle = 'rgba(36,50,28,.75)'; q.beginPath(); q.ellipse(x, y, r, r * .42, .2, 0, 7); q.fill(); }
      for (const x of [-140, -84, -28, 28, 84]) { mang(q, o(x, -66, 50, 26), ['#6e8050', '#465636', '#28331f']); vet(q, x, -66, x, -40, 2, '#1c2416'); q.fillStyle = '#c8d29a'; q.fillRect(x + 5, -62, 3, 3); q.fillRect(x + 42, -62, 3, 3); } // giáp hông
      for (let i = 0; i < 5; i++) mang(q, o(-164 + i * 9, -98, 5, 8), DEM); mang(q, o(96, -106, 18, 8), TH); tron(q, 150, -78, 7, ['#fffbe0', '#ffd86a', '#7a5a20']); mang(q, o(-196, -74, 18, 12), DEM); for (let i = 0; i < 9; i++) { q.fillStyle = 'rgba(120,84,48,.55)'; q.fillRect(-170 + i * 40 + (i % 3) * 7, -52, 16, 6); } })), // bùn bám
    xich: () => lay('xich', () => duc(400, 70, 200, 62, q => { mang(q, [[-172, -2], [-192, -26], [-170, -50], [156, -50], [184, -32], [158, -2]], ['#3a3e40', '#1c1f22', '#101214']); mang(q, [[-160, -8], [-176, -26], [-160, -43], [150, -43], [168, -31], [150, -8]], ['#0c0e10', '#15181a']); })),
    mat: () => lay('mat', () => duc(20, 12, 10, 6, q => mang(q, o(-7, -4, 14, 7), ['#9aa2a6', '#565e62', '#2a2e32']))), // mắt xích
    banh: () => lay('banh', () => duc(48, 48, 24, 24, q => { tron(q, 0, 0, 21, ['#4a4e50', '#202325', '#0e1012']); tron(q, 0, 0, 15, ['#a0b070', '#5c7040', '#2c3a22']); for (let i = 0; i < 6; i++) tron(q, Math.cos(i * 1.047) * 9.5, Math.sin(i * 1.047) * 9.5, 2.6, ['#1a2014', '#10140c']); tron(q, 0, 0, 5, ['#e8eec0', '#8a9a60', '#3c4a2c']); })),
    thap: () => lay('thap', () => duc(230, 100, 130, 186, q => { // tháp pháo đúc tròn
      mang(q, [[-108, -100], [-116, -124], [-96, -150], [-60, -166], [6, -170], [48, -158], [76, -132], [80, -100]], OL); mang(q, [[-96, -150], [-60, -166], [6, -170], [48, -158], [30, -154], [-54, -156]], ['#d0dc9c', '#98ac6c']); mang(q, [[-58, -168], [-54, -180], [-10, -180], [-6, -168]], ['#8a9a62', '#46563a']); mang(q, o(-50, -184, 34, 5), TH); vet(q, -72, -160, -92, -186, 2.5, '#20242a');
      for (let i = 0; i < 4; i++) mang(q, o(-106 + i * 4, -134 + i * 8, 20, 6), ['#7c8e58', '#36452c']); mang(q, o(48, -146, 26, 46), ['#93a666', '#56683f', '#2a3722']); tron(q, -22, -126, 22, ['#fff2b8', '#e8b83c', '#8a6418']); sao(q, -22, -126, 17); for (let i = 0; i < 7; i++) tron(q, -92 + i * 26, -105, 2.4, ['#d8e0b0', '#4a5a38']); })),
    nong: () => lay('nong', () => duc(230, 70, 10, 36, q => { mang(q, o(0, -13, 190, 26), ['#d2dea2', '#8a9c60', '#4e6040', '#222e1c']); mang(q, o(54, -18, 34, 36), ['#c0cc90', '#71834e', '#2c3a24']); mang(q, [[176, -24], [206, -24], [206, 24], [176, 24]], ['#c8d49a', '#6e8250', '#26321e']); for (const x of [182, 192]) mang(q, o(x, -20, 4, 40), DEM); mang(q, o(202, -12, 5, 24), ['#0c0e0c', '#1c201c']); for (const x of [14, 34, 104, 126, 148]) mang(q, o(x, -17, 9, 34), TH); })),
    phao: () => lay('phao', () => duc(150, 40, 40, 20, q => { mang(q, o(-34, -11, 40, 22), ['#8e88ac', '#565074', '#2a2640']); mang(q, [[4, -8], [92, -6], [92, 6], [4, 8]], ['#c8c4e0', '#7c76a0', '#3a3656']); mang(q, o(88, -11, 16, 22), ['#ffe9a0', '#d09a38', '#6a4414']); for (const x of [92, 98]) mang(q, o(x, -8, 3, 16), DEM); mang(q, o(-6, 7, 62, 5), ['#5a5478', '#262238']); mang(q, o(20, -9, 5, 18), DG); })), // nòng lựu pháo
    be: () => lay('be', () => duc(130, 70, 72, 62, q => { mang(q, [[-66, 2], [-12, -24], [4, -24], [2, -14], [-50, 6]], ['#6a6488', '#34304c', '#1a1828']); mang(q, [[10, -58], [30, -52], [34, -6], [20, -4]], ['#c83a48', '#8e1522', '#4a0a14']); mang(q, [[10, -58], [30, -52], [30, -48], [11, -53]], ['#ff8a8a', '#d04a50']); for (const y of [-44, -22]) tron(q, 24, y, 2.4, ['#ffd0c0', '#6a1018']); })),
    banhphao: () => lay('banhphao', () => duc(48, 48, 24, 24, q => { tron(q, 0, 0, 20, ['#4a4a54', '#1e1e26', '#101016']); tron(q, 0, 0, 14.5, ['#8a84a8', '#4a4664', '#262338']); for (let i = 0; i < 5; i++) { q.save(); q.rotate(i * 1.2566); mang(q, o(4, -2.5, 9, 5), ['#12101c', '#1c1a28']); q.restore(); } tron(q, 0, 0, 4.5, DG); })),
    drone: () => lay('drone', () => duc(72, 44, 36, 24, q => { for (const d of [-1, 1]) { vet(q, 0, -3, d * 25, -10, 5, '#3a4456'); vet(q, 0, -4, d * 25, -11, 2, '#8a98b0'); mang(q, o(d * 25 - 4, -16, 8, 12), TH); } mang(q, [[-18, -6], [6, -11], [22, -2], [16, 7], [-12, 9], [-20, 3]], ['#a4b4d0', '#54627c', '#28303f']); mang(q, [[-14, -7], [6, -10], [14, -5], [-10, -2]], ['#dce8f8', '#8494b0']); mang(q, o(-8, 8, 14, 5), DEM); mang(q, o(4, 9, 20, 4), ['#8a96a8', '#2c343f']); tron(q, 12, 1, 6, ['#ffb0a0', '#ff2a3a', '#5a0a14']); })),
    may: () => lay('may', () => duc(140, 70, 70, 36, q => { // phản lực cánh cụp
      mang(q, [[-34, -8], [-52, -30], [-62, -30], [-56, -5]], ['#a6b48a', '#5e6e4a']); mang(q, [[62, 2], [44, -6], [20, -10], [-36, -9], [-62, -5], [-64, 5], [-36, 9], [36, 8]], ['#d2dcb4', '#8c9c70', '#4c5a3e', '#2a3424']); mang(q, [[38, -6], [28, -13], [10, -13], [2, -9]], ['#e8fbff', '#6ab8e0', '#24506e']); mang(q, [[12, 1], [-24, 1], [-50, 20], [-36, 21]], ['#7c8c62', '#48563a', '#28321f']); mang(q, [[-40, -1], [-58, -2], [-66, 10], [-56, 11]], ['#6e7e58', '#343f2a']); mang(q, o(-68, -5, 6, 10), DEM); tron(q, -14, -2, 4.5, ['#ffd86a', '#c8242a']); for (const x of [-4, 14]) mang(q, [[x, 8], [x + 22, 8], [x + 28, 11], [x + 22, 14], [x, 14]], ['#e8ecf0', '#707a84', '#343a42']); })),
    bom: () => lay('bom', () => duc(70, 140, 35, 78, q => { mang(q, [[-14, -46], [-24, -74], [-7, -64], [7, -64], [24, -74], [14, -46]], ['#8a949e', '#c8d0d8', '#59626c', '#2e343c'], -24, 0, 24, 0); const P = [[-17, -48], [17, -48], [25, -20], [25, 12], [14, 38], [0, 50], [-14, 38], [-25, 12], [-25, -20]]; mang(q, P, ['#55663e', '#a8ba80', '#73885a', '#33412a', '#1a2216'], -25, 0, 25, 0); mang(q, [[-25, -20], [25, -20], [25, -12], [-25, -12]], ['#a87818', '#ffe27a', '#c89020', '#5a3a0c'], -25, 0, 25, 0); mang(q, [[-25, 10], [25, 10], [23, 17], [-23, 17]], ['#7a1a14', '#ff6a50', '#a8241c', '#4a0c0a'], -25, 0, 25, 0); tron(q, -1, -1, 12, ['#fff0a0', '#ffcc30', '#a87414']); for (let i = 0; i < 3; i++) { const n = i * 2.094 - 1.57; q.fillStyle = '#17190f'; q.beginPath(); q.moveTo(-1, -1); q.arc(-1, -1, 10, n - .5, n + .5); q.fill(); } tron(q, -1, -1, 3, ['#fff0a0', '#ffcc30']); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(-14, -44, 4, 70); })),
    ten: () => lay('ten', () => duc(180, 90, 88, 45, q => { for (const s of [-1, 1]) mang(q, [[-46, s * 12], [-74, s * 36], [-80, s * 34], [-68, s * 8]], s < 0 ? ['#ff8a70', '#c8302a', '#6a1010'] : ['#a8241c', '#4a0c0a']); mang(q, [[50, -14], [-66, -14], [-66, 14], [50, 14]], ['#8a949e', '#ffffff', '#d2dae2', '#8a949e', '#454c55']); mang(q, [[84, 0], [66, -9], [50, -14], [50, 14], [66, 9]], ['#ff9a80', '#d8342a', '#7a1410', '#4a0a0a']); mang(q, o(18, -14, 12, 28), ['#c8504a', '#ff8a70', '#a8241c', '#4a0c0a']); for (const x of [-34, 0, 40]) vet(q, x, -13, x, 13, 1.6, 'rgba(40,46,54,.7)'); mang(q, o(-74, -10, 9, 20), DEM); })),
    luu: () => lay('luu', () => duc(30, 40, 15, 24, q => { mang(q, [[-7, -7], [7, -7], [9, 0], [8, 9], [0, 13], [-8, 9], [-9, 0]], ['#445634', '#a4bc74', '#5c7444', '#26321e'], -9, 0, 9, 0); vet(q, -9, 0, 9, 0, 1.6, '#1e2816'); vet(q, -8, 6, 8, 6, 1.6, '#1e2816'); vet(q, 0, -7, 0, 12, 1.6, '#1e2816'); mang(q, o(-4, -13, 8, 6), TH); mang(q, [[3, -14], [10, -10], [11, 0], [8, 0], [6, -9], [2, -11]], DG); })),
    tu: () => lay('tu', () => duc(150, 150, 62, 140, q => { // súng từ trường: chân càng, thân cuộn dây đồng, hai càng nam châm
      for (const d of [-1, 1]) mang(q, [[-4 + d * 4, -56], [4 + d * 4, -56], [d * 42 + 7, 0], [d * 42 - 7, 0]], ['#9aa0b8', '#4c5068', '#24263a']); mang(q, o(-10, -62, 20, 24), ['#b8bcd4', '#5a5e78', '#2a2c40']); q.save(); q.translate(0, -78); q.rotate(-.42); mang(q, o(-44, -17, 74, 34), ['#c4c8e0', '#6e7290', '#3a3d56', '#1e2034']); for (let i = 0; i < 6; i++) mang(q, o(-34 + i * 10, -21, 7, 42), ['#ffd8a0', '#d8803a', '#8a4418', '#4a200c']); mang(q, o(28, -24, 14, 48), ['#e0e4f4', '#7a7e9c', '#2e3148']); for (const s of [-1, 1]) { mang(q, s < 0 ? [[40, -24], [70, -24], [78, -16], [78, -9], [40, -10]] : [[40, 10], [78, 9], [78, 16], [70, 24], [40, 24]], ['#ff8a80', '#c8242f', '#6a0e18']); mang(q, o(68, s < 0 ? -22 : 10, 11, 12), ['#ffffff', '#c8d0e0', '#6a7288']); } tron(q, 36, 0, 8, ['#ffffff', '#c89aff', '#5a1cb0']); mang(q, o(-54, -12, 12, 24), DEM); q.restore(); })),
    vuot: () => lay('vuot', () => duc(70, 60, 16, 30, q => { for (const d of [-1, 0, 1]) mang(q, [[-4, d * 5 - 3], [12, d * 18 - 4], [32, d * 15 - 3], [44, d * 3], [30, d * 9 + 3], [12, d * 11 + 3], [-4, d * 5 + 3]], ['#fff6d0', '#d0a850', '#6a4414']); tron(q, 0, 0, 10, ['#d0d4e8', '#6a6e88', '#24263a']); tron(q, 0, 0, 4.5, ['#ffffff', '#b07cff', '#4a1ca0']); })),
    mx: i => lay('mx' + i, () => duc(26, 18, 13, 9, q => { if (i) mang(q, o(-9, -3, 18, 6), ['#ffe9b0', '#c89038', '#5a3a10']); else { q.strokeStyle = '#7a5420'; q.lineWidth = 6; q.beginPath(); q.ellipse(0, 0, 8, 5, 0, 0, 7); q.stroke(); q.strokeStyle = '#ffd880'; q.lineWidth = 2; q.beginPath(); q.ellipse(0, -1, 8, 5, 0, 3.2, 6.2); q.stroke(); } }))
  };
})();
