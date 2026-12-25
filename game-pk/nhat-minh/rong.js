/* Rồng của Côn: rồng mực đỏ ở dạng 1, Hắc Tinh Long ở dạng 2 (cảnh biến hình, ulti).
 * Đầu, hàm, gạc, chân được "nặn" một lần: mỗi khối là một hình kín, máy tính độ phồng theo khoảng cách tới mép, chiếu sáng từ trên xuống rồi ép về bảng màu ít nấc, nên ra nét pixel có khối.
 * Bờm, râu, mắt, thân vẽ sống từng khung. Hệ toạ độ của đầu: gốc ở giữa sọ, mõm quay sang phải, chóp mũi x = 222. dk(): 0 là rồng đỏ, 1 là hắc long (viewer.js). */
const RONG = (() => {
  const BANG = [ // [mực, khối tối tới sáng, xương tối tới sáng, thịt, sáng, loé]
    { muc: '#0c0203', da: ['#160305', '#2c060a', '#4e0c10', '#7e1a18', '#b83424', '#ee6a3a', '#ffb878'], xuong: ['#3a1a16', '#7c4a38', '#c99a72', '#f3dcb4', '#fffaf0'], thit: ['#2a0206', '#5c0a12', '#a01c22', '#e04a3c'], vien: '#ff6a4d', loe: '#fff1c8', bom: ['#1a0305', '#7a1512', '#f0603a'] },
    { muc: '#05030c', da: ['#06040f', '#0e0a20', '#1a1338', '#2c2160', '#4c3b9c', '#8a72e0', '#cdbcff'], xuong: ['#23213f', '#555682', '#979bc4', '#d6daf0', '#ffffff'], thit: ['#0d0420', '#2b0f58', '#5a2ba6', '#a765ee'], vien: '#9a5cf0', loe: '#f3e8ff', bom: ['#080512', '#3a2390', '#a578f0'] }];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), OX = 340, OY = 290, CW = 620, CH = 460;
  const cvs = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  /* đường cong trơn qua các điểm; điểm có phần tử thứ ba là góc nhọn */
  const cong = (q, P, kin = true) => { const n = P.length, at = i => P[kin ? (i + n) % n : clamp(i, 0, n - 1)]; q.beginPath(); q.moveTo(P[0][0], P[0][1]); for (let i = 0; i < (kin ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), u = b[2] ? 0 : 1 / 6, v = c[2] ? 0 : 1 / 6; q.bezierCurveTo(b[0] + (c[0] - a[0]) * u, b[1] + (c[1] - a[1]) * u, c[0] - (d[0] - b[0]) * v, c[1] - (d[1] - b[1]) * v, c[0], c[1]); } if (kin) q.closePath(); };
  const MK = cvs(CW, CH), MX = MK.getContext('2d', { willReadFrequently: true }), DT = new Float32Array(CW * CH), HT = new Float32Array(CW * CH);
  /* nặn một khối: ve(q) tô hình kín. r: bán kính bo tròn, mau: dải màu, b: sáng thêm, vay: cỡ vảy, sao: có sao, net: bề dày nét viền */
  function khoi(px, ve, { r = 16, mau, b = 0, vay = 0, sao = 0, net = 1.6, muc }) {
    MX.setTransform(1, 0, 0, 1, 0, 0); MX.clearRect(0, 0, CW, CH); MX.setTransform(1, 0, 0, 1, OX, OY); MX.fillStyle = '#fff'; ve(MX); const V_ = ve.bb || [-OX, -OY, CW - OX, CH - OY], bx = clamp(Math.floor(V_[0] + OX), 0, CW - 4), by = clamp(Math.floor(V_[1] + OY), 0, CH - 4), bw = clamp(Math.ceil(V_[2] + OX), bx + 4, CW) - bx, bh = clamp(Math.ceil(V_[3] + OY), by + 4, CH) - by, M = MX.getImageData(bx, by, bw, bh).data; let x0 = CW, x1 = 0, y0 = CH, y1 = 0; // chỉ đọc vùng có hình cho nhanh
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) { const i = y * CW + x, on = x > bx && y > by && x < bx + bw - 1 && y < by + bh - 1 && M[((y - by) * bw + x - bx) * 4 + 3] > 127; DT[i] = on ? 999 : 0; if (on) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } if (x1 < x0) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CW + x; if (DT[i]) DT[i] = Math.min(DT[i], DT[i - 1] + 1, DT[i - CW] + 1, DT[i - CW - 1] + 1.41, DT[i - CW + 1] + 1.41); }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) { const i = y * CW + x; if (DT[i]) DT[i] = Math.min(DT[i], DT[i + 1] + 1, DT[i + CW] + 1, DT[i + CW + 1] + 1.41, DT[i + CW - 1] + 1.41); }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * CW + x, u = 1 - Math.min(1, DT[i] / r); HT[i] = r * Math.sqrt(Math.max(0, 1 - u * u)); if (vay && DT[i]) { const v = Math.floor(y / (vay * .62)), X = (x + (v % 2) * vay / 2) / vay, dx = X - Math.floor(X) - .5, dy = y / (vay * .62) - v; HT[i] += (1 - Math.min(1, Math.hypot(dx * 1.7, dy * .9 + .1))) * vay * .5 * Math.min(1, DT[i] / 8); } }
    const n = mau.length, C = mau.map(rgb), K = rgb(muc), S = [HT];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CW + x; if (!DT[i]) continue; const o = i * 4; let c = K; if (DT[i] > net) {
        const nx = (HT[i - 1] - HT[i + 1]) * .5, ny = (HT[i - CW] - HT[i + CW]) * .5, l = Math.hypot(nx, ny, 1), tren = (nx * .34 + ny * -.78 + .52) / l, duoi = Math.max(0, (nx * -.5 + ny * .86) / l) * .34; // đèn chính từ trên trước, đèn hắt từ dưới
        const v = clamp(.12 + tren * .72 + duoi + b + ((x + y & 1) - .5) * .05, 0, .999); c = C[v * n | 0]; if (sao && v < .42 && h2(x * 3 + 7, y * 5 + 3) > .988) c = C[n - 1]; }
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; }
  }
  /* ống thuôn theo đường cong: gạc, răng, gai. P: điểm điều khiển, a..b: bán kính hai đầu */
  const vung = (ve, P, r) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); ve.bb = [Math.min(...X) - r, Math.min(...Y) - r, Math.max(...X) + r, Math.max(...Y) + r]; return ve; };
  const ong = (P, a, b, mu = 1) => vung(q => { const N = 26, L = [], R_ = [], n = P.length - 1; const at = u => { const x = Math.min(n - 1e-6, u * n), i = x | 0, k = x - i, A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(n, i + 2)]; return [0, 1].map(j => .5 * (2 * B[j] + (C[j] - A[j]) * k + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * k * k + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * k ** 3)); };
    for (let i = 0; i <= N; i++) { const u = i / N, p = at(u), s = at(Math.min(1, u + .02)), t = at(Math.max(0, u - .02)), l = Math.hypot(s[0] - t[0], s[1] - t[1]) || 1, r = lerp(a, b, u ** mu); L.push([p[0] - (s[1] - t[1]) / l * r, p[1] + (s[0] - t[0]) / l * r]); R_.unshift([p[0] + (s[1] - t[1]) / l * r, p[1] - (s[0] - t[0]) / l * r]); } q.beginPath(); for (const p of [...L, ...R_]) q.lineTo(...p); q.closePath(); q.fill(); }, P, Math.max(a, b) + 14);
  const kin = P => vung(q => { cong(q, P); q.fill(); }, P, 16);
  const MOI = [[-44, 32], [-8, 34], [22, 22], [52, 27], [84, 15], [116, 21], [146, 12], [176, 21], [200, 25], [216, 14]]; // đường môi trên lượn sóng
  const HAM = [[-46, 20], [-8, 36], [46, 34], [96, 33], [146, 28], [174, 18], [190, 20, 1]]; // mép trên hàm dưới
  const BL = [-34, 22]; // bản lề hàm
  function nan(C) {
    const tam = f => { const c = cvs(CW, CH), q = c.getContext('2d'), I = q.createImageData(CW, CH); f(I.data); q.putImageData(I, 0, 0); return c; }, da = C.da, x = C.xuong, muc = C.muc;
    const gac = (px, dx, dy, k, b) => { const T_ = P => P.map(([u, v]) => [dx + u * k, dy + v * k]), z = { mau: x, muc, r: 9 * k, b };
      khoi(px, ong(T_([[-112, -88], [-128, -128], [-124, -166], [-142, -204]]), 9 * k, 1.2), z); khoi(px, ong(T_([[-182, -120], [-206, -150], [-212, -176], [-238, -206]]), 8 * k, 1.2), z); khoi(px, ong(T_([[-58, -50], [-58, -92], [-40, -122], [-46, -156]]), 9.5 * k, 1.2), z);
      khoi(px, ong(T_([[-14, 4], [-52, -46], [-116, -92], [-194, -124], [-258, -132], [-312, -168]]), 17 * k, 1.5, .85), z);
      for (let i = 0; i < 5; i++) { const u = i * 9; khoi(px, ong(T_([[-24 - u, -20 - u * .92], [-13 - u, -30 - u * .92]]), 2.2 * k, 2.2 * k), { mau: [x[0], x[1]], muc, r: 3, net: 0 }); } };
    const rang = (px, u, v, dai, r, nga, xuong) => khoi(px, ong([[u, v], [u + nga * .35, v + dai * .5 * xuong], [u + nga, v + dai * xuong]], r, .6, 1.3), { mau: x.slice(1), muc, r: r * .9, b: .16, net: 1 });
    const sau = tam(px => gac(px, -6, -84, .84, -.2));
    const ham = tam(px => {
      for (const [u, v, a, l, r] of [[-20, 58, 2.3, 74, 11], [16, 62, 2.2, 66, 10], [54, 60, 2.1, 58, 9], [92, 58, 2.0, 48, 8], [128, 54, 1.95, 40, 7]]) khoi(px, ong([[u + 8, v - 12], [u + Math.cos(a) * l * .5 + 4, v + Math.sin(a) * l * .55], [u + Math.cos(a + .35) * l, v + Math.sin(a + .35) * l * .92]], r, .8, 1.2), { mau: da, muc, r: 8, b: -.06 }); // gai cằm
      for (const [u, v, d, r, n] of [[172, 24, 42, 7.5, -10], [148, 30, 20, 5, -5], [122, 33, 25, 5.4, -6], [96, 35, 17, 4.6, -4], [70, 36, 21, 5, -5], [44, 37, 15, 4.4, -4], [18, 38, 17, 4.6, -4]]) rang(px, u, v, d, r, n, -1);
      khoi(px, kin([...HAM, [200, 34], [192, 52], [160, 60], [112, 62], [60, 68], [8, 72], [-34, 62], [-62, 38]]), { mau: da, muc, r: 20, vay: 0, sao: 1 });
      khoi(px, kin([[-52, 30], [-20, 42], [24, 50], [50, 58], [14, 70], [-30, 62], [-58, 44]]), { mau: da, muc, r: 14, b: .04, vay: 10 });
      khoi(px, ong(HAM.slice(1).map(([u, v]) => [u, v + 7]), 6, 5), { mau: da, muc, r: 7, b: .14 });
    });
    const dau = tam(px => {
      for (const [a, l, r] of [[2.05, 92, 13], [2.4, 112, 14], [2.75, 124, 15], [3.1, 128, 15], [3.45, 116, 14]]) { const c = [-58, 2], t = a + .3; khoi(px, ong([[c[0], c[1]], [c[0] + Math.cos(a) * l * .55, c[1] + Math.sin(a) * l * .55], [c[0] + Math.cos(t) * l, c[1] + Math.sin(t) * l]], r, .8, 1.5), { mau: da, muc, r: 11, b: -.04, sao: 1 }); } // quạt gai sau má
      khoi(px, ong([[-52, -52], [-100, -66], [-150, -56], [-176, -70]], 15, .8, 1.4), { mau: da, muc, r: 11, b: .05 }); // tai
      for (const [u, v, d, r, n] of [[196, 20, 50, 8.5, -13], [168, 17, 24, 5.6, -6], [142, 13, 30, 6, -8], [114, 19, 19, 5, -5], [88, 15, 26, 5.6, -7], [60, 23, 17, 4.8, -4], [34, 22, 21, 5, -5], [8, 28, 14, 4.4, -3]]) rang(px, u, v - 5, d, r, n, 1);
      khoi(px, kin([...MOI, [225, -4], [217, -27], [196, -39], [170, -35], [144, -30], [112, -39], [84, -52], [62, -72], [30, -86], [-6, -88], [-46, -76], [-78, -48], [-88, -10], [-72, 22]]), { mau: da, muc, r: 30, sao: 1 });
      for (const [u, v, l, r] of [[152, -28, 22, 7], [128, -33, 26, 8], [102, -42, 30, 9]]) khoi(px, ong([[u, v + 7], [u - 6, v - l * .5], [u - 22, v - l]], r, .8, 1.2), { mau: x, muc, r: 6 }); // gai sống mũi
      khoi(px, kin([[-80, -30], [-44, -44], [-6, -34], [20, -10], [14, 16], [-20, 26], [-62, 20], [-84, -4]]), { mau: da, muc: da[1], r: 30, vay: 13, b: .0, net: .8 }); // cơ má có vảy
      khoi(px, kin([[56, -44], [88, -44], [120, -30], [150, -20], [178, -12], [172, 2], [140, 0], [104, 6], [70, 8], [36, 4], [30, -18]]), { mau: da, muc: da[1], r: 20, b: -.03, vay: 11, net: .8 }); // sườn mõm
      khoi(px, ong(MOI.map(([u, v]) => [u, v - 7]), 5.5, 7), { mau: da, muc, r: 8, b: .15 }); // gờ môi
      khoi(px, kin([[140, -30], [172, -37], [198, -41], [218, -28], [227, -8], [216, 7], [196, 4], [180, -8], [158, -16]]), { mau: da, muc: da[1], r: 13, b: .08, net: .9 }); // chóp mũi
      khoi(px, kin([[196, -20], [208, -22], [212, -12], [202, -8], [196, -12]]), { mau: [muc, C.thit[1]], muc, r: 6, net: .5 });
      khoi(px, kin([[24, -58], [52, -58], [82, -40], [72, -27], [44, -28], [22, -40]]), { mau: [muc, muc, da[0]], muc, r: 10 }); // hốc mắt
      khoi(px, kin([[96, -40, 1], [74, -62], [40, -86], [0, -98], [-44, -104], [-96, -128, 1], [-58, -88], [-16, -76], [22, -66], [58, -52]]), { mau: da, muc, r: 13, b: .15 }); // gờ mày kéo dài thành gai
      for (const [u, v, l, r] of [[36, -84, 42, 9], [8, -94, 54, 10]]) khoi(px, ong([[u, v + 8], [u - 8, v - l * .5], [u - 34, v - l]], r, .8, 1.2), { mau: x, muc, r: 8 });
      gac(px, -24, -82, 1, .06);
    });
    const chan = tam(px => { // chân trước: cẳng tay có vảy, bốn vuốt
      khoi(px, ong([[-190, -96], [-120, -84], [-60, -40], [0, -8]], 40, 26), { mau: da, muc, r: 30, vay: 15, sao: 1 });
      for (const [u, v, l] of [[-150, -122, 46], [-110, -112, 42], [-74, -84, 36]]) khoi(px, ong([[u, v + 12], [u - 14, v - l * .4], [u - 44, v - l * .8]], 11, 1, 1.2), { mau: da, muc, r: 9, b: .06 });
      const ngon = (a, l, b) => { const p = [Math.cos(a) * l, Math.sin(a) * l], q = [p[0] + Math.cos(a + .5) * l * .55, p[1] + Math.sin(a + .5) * l * .55]; khoi(px, ong([[q[0] - 6, q[1] - 4], [q[0] + Math.cos(a + .75) * 32, q[1] + Math.sin(a + .75) * 32], [q[0] + Math.cos(a + 1.15) * 66, q[1] + Math.sin(a + 1.15) * 66]], 11, .8, 1.1), { mau: x, muc, r: 9, b }); khoi(px, ong([[4, 0], p, q], 17, 11), { mau: da, muc, r: 14, vay: 10, b }); };
      ngon(1.75, 44, -.12); ngon(-.55, 60, -.04); ngon(-.05, 70, 0); ngon(.45, 68, .05); khoi(px, q => { q.beginPath(); q.ellipse(2, 2, 34, 28, .4, 0, 6.284); q.fill(); }, { mau: da, muc, r: 24, vay: 11, b: .04 });
    });
    const nho = [0, .5, 1].map(o => { const c = cvs(248, 184), q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.scale(.4, .4); q.translate(OX, OY); lap(q, { sau, ham, dau, C }, o, 0); return c; }); // đầu nhỏ cho bầy rồng, ba độ há
    return { sau, ham, dau, chan, nho, C };
  }
  function lap(q, B, open, t) { // ghép đầu: gạc sau, họng, lưỡi, hàm dưới, đầu
    const C = B.C, a = open * .62, c = Math.cos(a), s = Math.sin(a), xoay = ([u, v]) => [BL[0] + (u - BL[0]) * c - (v - BL[1]) * s, BL[1] + (u - BL[0]) * s + (v - BL[1]) * c];
    q.drawImage(B.sau, -OX, -OY); if (open > .04) { const M2_ = MOI.filter(([u]) => u < 190), H2 = HAM.filter(([u]) => u < 160), P = [...M2_.map(([u, v]) => [u, v - 6]), [lerp(176, 96, Math.min(1, open)), 24 + 30 * open], ...H2.map(([u, v]) => xoay([u, v + 8])).reverse()]; q.fillStyle = C.thit[0]; q.beginPath(); P.forEach(p => q.lineTo(...p)); q.fill(); q.fillStyle = C.thit[1]; q.beginPath(); P.forEach(([u, v]) => q.lineTo(lerp(-34, u, .72), lerp(26, v, .72))); q.fill();
      const L = [[-20, 34], [40, 30], [92, 16], [140, 20], [178, 2 + Math.sin(t / 5) * 9], [204, 6 + Math.sin(t / 5 - .6) * 12]].map(xoay); q.lineJoin = q.lineCap = 'round'; for (const [w, k] of [[21, C.muc], [15, C.thit[2]], [5, C.thit[3]]]) { q.strokeStyle = k; q.lineWidth = w * Math.min(1, open * 2); cong(q, L, false); q.stroke(); } }
    q.save(); q.translate(...BL); q.rotate(a); q.translate(-BL[0], -BL[1]); q.drawImage(B.ham, -OX, -OY); q.restore(); q.drawImage(B.dau, -OX, -OY);
  }
  const KHO = [null, null], bo = i => KHO[i] || (KHO[i] = nan(BANG[i]));
  const hai = f => { const k = dk(); if (k <= 0) return f(bo(0), BANG[0]); f(bo(k >= 1 ? 1 : 0), BANG[k >= 1 ? 1 : 0]); if (k < 1) { const A = g.globalAlpha; g.globalAlpha = A * k; f(bo(1), BANG[1]); g.globalAlpha = A; } }; // đang đổi màu: chồng hai con
  setTimeout(() => bo(1), 700); setTimeout(() => bo(0), 1000); // nặn sẵn lúc mới nạp, khỏi khựng khi vào cảnh
  return { bo, hai, lap, cong, OX, OY, BANG };
})();
/* bờm lửa: từng lưỡi cong mọc quanh gáy, ngả về sau */
function bomRong(C, t, n, dai, song) {
  const L = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = 3.95 - u * 1.75, l = dai * (.72 + .5 * h2(i, 5)) * (1 + .1 * Math.sin(t / 5 + i * 2)), bx = -34 + Math.cos(a) * 46, by = -8 + Math.sin(a) * 56, w = Math.sin(t / 7 + i * 1.3) * song, c = Math.cos(a * .55 + 1.42), s = Math.sin(a * .55 + 1.42); return [bx, by, c, s, l, w, 21 + 10 * h2(i, 8)]; });
  for (const [k, z, c] of [[1.06, 1.3, C.bom[2]], [1, 1, C.bom[0]], [.72, .5, C.bom[1]], [.42, .2, C.bom[2]]]) { g.fillStyle = c; g.beginPath(); for (const [x, y, c_, s_, l, w, r] of L) { const p = -s_, q = c_, R0 = r * z, L_ = l * k; g.moveTo(x + p * R0, y + q * R0); g.bezierCurveTo(x + c_ * L_ * .4 + p * (R0 * 1.2 + w), y + s_ * L_ * .4 + q * (R0 * 1.2 + w), x + c_ * L_ * .75 + p * w * 1.4, y + s_ * L_ * .75 + q * w * 1.4, x + c_ * L_ - p * w * .6, y + s_ * L_ - q * w * .6 - 12); g.bezierCurveTo(x + c_ * L_ * .7 - p * (R0 * .3 - w), y + s_ * L_ * .7 - q * (R0 * .3 - w), x + c_ * L_ * .35 - p * R0, y + s_ * L_ * .35 - q * R0, x - p * R0, y - q * R0); } g.fill(); }
}
function rauRong(C, t, k, m = 1) { // hai cặp râu mép dài, uốn như roi trong nước, thuôn dần
  for (const [x, y, a, ph] of [[204, -10, 1, 0], [184, 16, -1, 2]]) { const P = Array.from({ length: 23 }, (_, i) => { const u = i / 22; return [x + (a > 0 ? 150 : 104) * Math.sin(u * 2.7) * m - 90 * u * u, y - a * (92 * u ** 1.4) * (a > 0 ? 1.25 : .95) + Math.sin(u * 6.5 - t / 6 + ph) * 22 * u]; });
    for (const [w, c] of [[8.4, C.muc], [5.4, C.vien], [2, C.loe]]) { const A = [], B = []; P.forEach((p, i) => { const q = P[Math.min(22, i + 1)], o = P[Math.max(0, i - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, h = Math.max(.4, w * .5 * k * (1 - i / 23)); A.push([p[0] - (q[1] - o[1]) / l * h, p[1] + (q[0] - o[0]) / l * h]); B.unshift([p[0] + (q[1] - o[1]) / l * h, p[1] - (q[0] - o[0]) / l * h]); }); g.fillStyle = c; g.beginPath(); for (const p of [...A, ...B]) g.lineTo(...p); g.fill(); } }
}
function matRong(C, t, k = 1) { // mắt trắng rực dưới gờ mày, đuôi mắt kéo thành tia lửa
  const p = 1 + .12 * Math.sin(t / 5); g.save(); for (const [r, a] of [[46, .16], [30, .24], [17, .36]]) { g.globalAlpha = a * k; disc(52, -43, r * p, C.vien); } g.restore();
  for (const [z, c] of [[5, C.vien], [0, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(80 + z, -35 + z * .3); g.quadraticCurveTo(58, -52 - z, 33 - z, -54 - z * .5); g.quadraticCurveTo(38, -38 + z, 58, -33 + z); g.closePath(); g.fill(); } g.fillStyle = C.muc; g.beginPath(); g.ellipse(58, -43, 2.6, 8, -.25, 0, 6.284); g.fill();
  for (let i = 0; i < 3; i++) { const l = (54 + i * 26) * k * (.8 + .3 * Math.sin(t / 3 + i * 2)); g.fillStyle = i ? C.vien : C.loe; g.globalAlpha *= .8; g.beginPath(); g.moveTo(34, -55 + i * 4); g.quadraticCurveTo(34 - l * .5, -62 - i * 3, 34 - l, -84 - i * 10 + Math.sin(t / 4 + i) * 6); g.quadraticCurveTo(34 - l * .45, -52, 36, -47); g.fill(); }
}
function dragonKing(x, y, f, s, t, open = .5, tilt = 0, orb = true) { // đầu rồng lớn
  if (s <= .05) return; const sm = g.imageSmoothingEnabled; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f * s, s); g.rotate(tilt); g.imageSmoothingEnabled = s < .8;
  RONG.hai((B, C) => {
    const A = g.globalAlpha, R0 = 280 + Math.sin(t / 6) * 12, G_ = g.createRadialGradient(20, -10, 20, 20, -10, R0); G_.addColorStop(0, C.vien + '88'); G_.addColorStop(.5, C.vien + '30'); G_.addColorStop(1, C.vien + '00'); g.fillStyle = G_; g.fillRect(20 - R0, -10 - R0, R0 * 2, R0 * 2);
    bomRong(C, t, 17, 178, 20); RONG.lap(g, B, open, t); g.save(); matRong(C, t); g.restore();
    if (dk() >= 1) { g.fillStyle = C.loe; g.globalAlpha = A * (.55 + .45 * Math.sin(t / 7)); for (const [u, v] of CO_TU[4]) g.fillRect(-58 + u * 7 + v * 1.4, -40 + v * 6.4, 6, 5.4); g.globalAlpha = A; } // cổ tự trên má
    rauRong(C, t, 1);
    if (orb && open > .45) { const k = (open - .45) / .55, ox = 226, oy = 62 + open * 40, r = (26 + 50 * k) + Math.sin(t / 2) * 4; // hố đen tụ trước miệng
      for (let i = 3; i; i--) { g.globalAlpha = A * .2; disc(ox, oy, r + i * 22, C.vien); } g.globalAlpha = A; for (let i = 0; i < 14; i++) { const n = i * .449 + t / 9, r0 = r + 130 - (t * 6 + i * 29) % 130; g.strokeStyle = i % 2 ? C.vien : C.loe; g.lineWidth = 3; g.beginPath(); g.arc(ox, oy, r0, n, n + .24); g.stroke(); }
      const dia = tr => { for (const [m, w, c] of [[1.9, .2, C.bom[1]], [1.62, .2, C.vien], [1.38, .12, C.loe]]) { g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.ellipse(ox, oy, r * m, r * m * .27, -.18, tr ? 0 : 3.1416, tr ? 3.1416 : 6.284); g.stroke(); } }; dia(false); disc(ox, oy, r * 1.09, C.loe); disc(ox, oy, r, '#000'); dia(true); }
  });
  g.restore(); g.imageSmoothingEnabled = sm;
}
function dragonHead(x, y, f, s = 1) { // đầu rồng nhỏ: bầy rồng, chiêu dạng 1
  if (s <= .05) return; const t = typeof ult !== 'undefined' && ult ? ult.rt : T, sm = g.imageSmoothingEnabled, o = Math.sin(t / 5 + x * .01) > .2 ? 2 : 1; g.save(); g.translate(Math.round(x - 14 * f * s), Math.round(y + 6 * s)); g.scale(f * s * .38, s * .38); g.imageSmoothingEnabled = true;
  RONG.hai((B, C) => { bomRong(C, t, 9, 150, 18); g.drawImage(B.nho[o], -RONG.OX, -RONG.OY, 620, 460); matRong(C, t, .8); rauRong(C, t, 1.5, .8); }); g.restore(); g.imageSmoothingEnabled = sm;
}
function dragonClaw(x, y, f, s, t) { g.save(); g.translate(x, y); g.scale(f * s, s); g.rotate(Math.sin(t / 11) * .06); g.imageSmoothingEnabled = false; RONG.hai(B => g.drawImage(B.chan, -RONG.OX, -RONG.OY)); g.restore(); }
/* thân rồng. P: từ đuôi tới cổ, w: bề dày; bụng luôn quay xuống khi rồng bay ngang */
function serpent(P0, w) {
  if (P0.length < 2) return; const m = P0.length, L = []; let tong = 0; for (let i = 1; i < m; i++) tong += Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1]); if (tong < 6) return;
  const buoc = Math.max(5, w * .2), n0 = Math.min(w > 60 ? 130 : w > 36 ? 90 : 64, Math.ceil(tong / buoc)); for (let j = 0; j <= n0; j++) { const v = j / n0 * (m - 1), i = Math.min(m - 2, v | 0), k = v - i, a = P0[Math.max(0, i - 1)], b = P0[i], c = P0[i + 1], d = P0[Math.min(m - 1, i + 2)]; L.push([0, 1].map(z => .5 * (2 * b[z] + (c[z] - a[z]) * k + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * k * k + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * k ** 3))); }
  const n = L.length, z = L[n - 1][0] >= L[Math.max(0, n - 6)][0] ? 1 : -1, N = L.map((_, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * z, (b[0] - a[0]) / l * z]; }), W_ = L.map((_, i) => { const u = i / (n - 1); return w * .56 * (.08 + .92 * Math.sin(Math.min(1, u * 1.5) * 1.571)) * (1 - .16 * Math.max(0, u - .75) * 4); }), t = typeof ult !== 'undefined' && ult ? ult.rt : cut ? cut.t : T;
  const dai = (a, b, pad, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const r = W_[i] * a + Math.sign(a) * pad; g.lineTo(L[i][0] + N[i][0] * r, L[i][1] + N[i][1] * r); } for (let i = n - 1; i >= 0; i--) { const r = W_[i] * b + Math.sign(b) * pad; g.lineTo(L[i][0] + N[i][0] * r, L[i][1] + N[i][1] * r); } g.fill(); };
  RONG.hai((_, C) => { const D = C.da, X = C.xuong, e = w > 30 ? 1 : .6;
    for (const [k, c] of (w > 44 ? [[1.22, C.vien], [1, C.bom[0]], [.62, C.bom[1]]] : [[1.1, C.vien]])) { g.fillStyle = c; g.beginPath(); for (let i = 2; i < n - 1; i += w > 44 ? 3 : 4) { const r = W_[i], [x, y] = L[i], [nx, ny] = N[i], tx = -ny * z, ty = nx * z, h = r * (.8 + .4 * h2(i, 3) + .18 * Math.sin(i - t / 4)) * k, b = r * .42 * k; g.moveTo(x - nx * r * .8 + tx * b, y - ny * r * .8 + ty * b); g.quadraticCurveTo(x - nx * (r + h * .6) + tx * b * .3, y - ny * (r + h * .6) + ty * b * .3, x - nx * (r + h) - tx * r * .85, y - ny * (r + h) - ty * r * .85); g.quadraticCurveTo(x - nx * (r + h * .3) - tx * b, y - ny * (r + h * .3) - ty * b, x - nx * r * .8 - tx * b, y - ny * r * .8 - ty * b); } g.fill(); } // vây lưng là lưỡi lửa
    dai(-1, 1, 5 * e, C.vien); dai(-1, 1, 2.6 * e, C.muc); dai(-1, 1, 0, D[1]); dai(-.9, .34, 0, D[2]); dai(-.84, -.02, 0, D[3]); if (w > 44) dai(-.78, -.5, 0, D[4]); dai(.4, .98, 0, X[1]); dai(.46, .8, 0, X[2]); if (w > 44) dai(.5, .62, 0, X[3]); dai(.32, .42, 0, C.muc);
    g.strokeStyle = C.muc; g.lineWidth = Math.max(1.2, w * .03); g.beginPath(); for (let i = 2; i < n; i += w > 60 ? 2 : 3) { const r = W_[i], [x, y] = L[i], [nx, ny] = N[i], tx = -ny * z, ty = nx * z; g.moveTo(x + nx * r * .4, y + ny * r * .4); g.quadraticCurveTo(x + nx * r * .7 + tx * r * .14, y + ny * r * .7 + ty * r * .14, x + nx * r, y + ny * r); } g.stroke();
    const vay = (lech, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 1; i < n - 1; i += w > 60 ? 2 : 3) for (const [j, v] of (w > 44 ? [[0, -.62], [1, -.32], [0, -.02]] : [[0, -.45], [1, -.05]])) { const q = Math.min(n - 1, i + j), r = W_[q], [x, y] = L[q], [nx, ny] = N[q], tx = -ny * z, ty = nx * z, a = .19 * r; g.moveTo(x + nx * r * v - nx * a + tx * lech, y + ny * r * v - ny * a + ty * lech); g.quadraticCurveTo(x + nx * r * v - tx * r * .34 + tx * lech, y + ny * r * v - ty * r * .34 + ty * lech, x + nx * r * v + nx * a + tx * lech, y + ny * r * v + ny * a + ty * lech); } g.stroke(); };
    vay(0, C.muc, Math.max(1.4, w * .042)); if (w > 44) vay(w * .045, D[5], Math.max(1, w * .016)); // vảy hình trăng khuyết, có mép sáng
    if (dk() >= 1) { g.fillStyle = '#fff'; for (let i = 1; i < n; i++) if (h2(i, 11) > .5 && Math.sin(t / 6 + i * 3) > -.3) { const r = W_[i] * (h2(i, 13) * 1.1 - .75), s = w > 60 ? 2.4 : 1.6; g.fillRect(L[i][0] + N[i][0] * r, L[i][1] + N[i][1] * r, s, s); } }
  });
}
