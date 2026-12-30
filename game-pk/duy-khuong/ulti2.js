/* TỦ ĐỒ CỦA DEEKAY: tuyệt kỹ S+I dạng 2 của DKDZ.
 * lãnh địa nuốt sân -> DEEKAY mở bụng như mở tủ -> chọn ĐAO, LOA hay NHẪN -> ra đòn -> cảnh hoá xám, địch quỵ rồi gục, lãnh địa xám thu nhỏ về người DKDZ, sân thật hiện lại.
 * Mọi trạng thái của cảnh (máy quay, rung, màu xám, chọn vũ khí, chỗ vẽ địch) nằm trong biến `ult`. Cảnh hết, bị huỷ hay đấu lại thì ult = null là sạch, không có timer hay filter nào ở ngoài. */

const [startUlt, ultStep, ultDraw] = (() => {
/* ---------- bảng thời gian (khung, 60 khung = 1 giây) và sát thương: chỉnh nhịp cảnh ở đây ---------- */
const UL = {
  mo: { zoom: 16, lan: 26, phu: 78, het: 90 },            // pha 1: máy quay vào, vòng lãnh địa bắt đầu lan, phủ kín, hết pha
  tu: { troi: 20, bau: 34, gong: 40, keo: 56, cach: 78, het: 90 }, // pha 2: trồi lên, tay tới bụng, gồng, kéo cửa, "cạch", hết pha
  chon: { max: 120, may: [34, 58], chot: 40 },            // pha 3: tối đa cho người, khoảng máy đấu tự chốt, vũ khí bay ra tay và cửa đóng lại
  dao: { da: 26, dam: 34, dung: 12, roc: 62 }, // dung: khựng lúc đâm; roc: rút đao hất địch lên, từ đó là song đao (SONG ĐAO bên dưới)
  loa: { dua: 18, hit: 44, noi: 48, di: 73, het_: 100, nhanh: 15.5, tan: 40, thu: 34 }, // noi, di: lúc giọng bắt đầu nói "chết", rồi "đi"; het_: nói xong thì nổ. nhanh: sóng chạy mấy px mỗi khung, tới người địch thì mới trúng; tan: tan hết trong bao lâu; thu: hạ loa
  nhan: { tu: 26, nen: 118, cam: 138, ban: 148, tat: 196, het: 216, nhip: [38, 54, 68, 80, 91, 101, 110] }, // nhip: các nhịp dồn lực; nen: ép lại; cam: im bặt; ban: bắn
  ket: { im: 14, tu: 44, quy: 66, guc: 84, vo: 126, thu: 42, het: 176 }, // pha 5: tính từ lúc đòn xong. vo: lãnh địa bắt đầu thu lại, thu: thu trong bao nhiêu khung. tu: chỉ loa (hạt tụ lại)
  mau: 396                                                // tổng sát thương gốc, ba món bằng nhau
};
const TEN = ['ĐAO', 'LOA', 'NHẪN'];

/* lớp nháp nửa cỡ như lowres(), nhưng đi theo máy quay nên phủ kín màn hình kể cả khi máy lia ra ngoài 0..800 */
function lr(ve, al = 1) { const m = g.getTransform(), h = .5; LOX.setTransform(1, 0, 0, 1, 0, 0); LOX.globalAlpha = 1; LOX.globalCompositeOperation = 'source-over'; LOX.clearRect(0, 0, W / 2, H / 2); LOX.setTransform(m.a * h, m.b * h, m.c * h, m.d * h, m.e * h, m.f * h); ve(LOX); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.drawImage(LOC, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore(); }

/* ---------- sprite: vẽ bằng đa giác nhỏ rồi ép về đúng bảng màu nên cạnh luôn là pixel cứng ---------- */
const TIM = ['#0d0618', '#1c0d38', '#43207f', '#7d45d8', '#b57bff', '#e2c8ff', '#ffffff'];
function dieu(w, h, mau, ve) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); ve(q); const im = q.getImageData(0, 0, w, h), d = im.data, M = mau.map(s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)));
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 120) { d[i + 3] = 0; continue; } let b = 1e9, k = M[0]; for (const m of M) { const e = (m[0] - d[i]) ** 2 + (m[1] - d[i + 1]) ** 2 + (m[2] - d[i + 2]) ** 2; if (e < b) { b = e; k = m; } } d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255; }
  q.putImageData(im, 0, 0); return c;
}
const HINH = {}, hinh = n => HINH[n] || (HINH[n] = VE_HINH[n]());
/* mỗi món: c ảnh, (gx, gy) điểm nắm trong tay, mũi hướng sang phải */
const VE_HINH = {
  dao: () => ({ gx: 9, gy: 15, dai: 82, c: dieu(96, 30, ['#0d0618', '#241038', '#4a2470', '#8a5a2c', '#e0b050', '#5b5670', '#9d98b8', '#dcd8ee', '#ffffff', '#b57bff', '#7d45d8'], q => {
    poly(q, [[23, 9], [40, 7], [62, 5], [80, 1], [95, 0], [90, 10], [80, 18], [62, 23], [40, 23], [23, 21]], '#0d0618'); // bóng lưỡi
    poly(q, [[25, 10], [42, 8], [63, 6], [81, 2], [93, 1], [87, 9], [78, 16], [61, 21], [41, 21], [25, 19]], '#5b5670'); poly(q, [[25, 14], [44, 13], [64, 11], [82, 6], [92, 2], [87, 9], [78, 16], [61, 21], [41, 21], [25, 19]], '#9d98b8');
    poly(q, [[25, 17], [44, 17], [63, 16], [79, 11], [91, 3], [87, 9], [78, 16], [61, 21], [41, 21], [25, 19]], '#dcd8ee'); poly(q, [[30, 20], [61, 19.6], [78, 14.6], [90, 4], [78, 16], [61, 21.4], [41, 21.4]], '#ffffff');
    for (const [x, y] of [[33, 12], [43, 11.5], [53, 10.5], [63, 9.5]]) { q.fillStyle = '#7d45d8'; q.fillRect(x, y, 5, 2); q.fillStyle = '#b57bff'; q.fillRect(x + 1, y, 2, 1); } // chú văn trên sống đao
    poly(q, [[20, 6], [25, 6], [26, 24], [20, 24]], '#0d0618'); poly(q, [[21, 7], [24, 7], [25, 23], [21, 23]], '#e0b050'); q.fillStyle = '#8a5a2c'; q.fillRect(21, 15, 4, 8);
    q.fillStyle = '#0d0618'; q.fillRect(1, 11, 20, 8); q.fillStyle = '#4a2470'; q.fillRect(2, 12, 18, 6); q.fillStyle = '#241038'; for (let i = 0; i < 5; i++) poly(q, [[3 + i * 4, 12], [5 + i * 4, 12], [3 + i * 4, 18], [1 + i * 4, 18]], '#241038'); q.fillStyle = '#e0b050'; q.fillRect(0, 11, 3, 8);
  }) }),
  loa: () => ({ gx: 12, gy: 20, dai: 34, c: dieu(40, 32, ['#0d0618', '#2a1250', '#4d2a90', '#7d45d8', '#b57bff', '#f0e8ff', '#c9bcdc', '#8d7fa8', '#e0b050', '#ff5a7a'], q => {
    q.fillStyle = '#0d0618'; q.fillRect(9, 16, 7, 14); q.fillStyle = '#4d2a90'; q.fillRect(10, 17, 5, 12); q.fillStyle = '#2a1250'; q.fillRect(10, 20, 5, 2); q.fillRect(10, 24, 5, 2); // tay cầm
    q.fillStyle = '#ff5a7a'; q.fillRect(16, 18, 2, 4);
    poly(q, [[0, 8], [6, 6], [18, 6], [32, 0], [39, 0], [39, 28], [32, 28], [18, 20], [6, 19], [0, 17]], '#0d0618');
    poly(q, [[1, 9], [6, 8], [6, 17], [1, 16]], '#8d7fa8'); poly(q, [[7, 7], [18, 7], [18, 18], [7, 18]], '#4d2a90'); poly(q, [[7, 8], [18, 8], [18, 11], [7, 11]], '#7d45d8');
    poly(q, [[19, 7], [32, 2], [32, 26], [19, 18]], '#f0e8ff'); poly(q, [[19, 14], [32, 17], [32, 26], [19, 18]], '#c9bcdc'); poly(q, [[24, 5], [27, 4], [27, 22], [24, 20.5]], '#7d45d8');
    poly(q, [[33, 1], [36, 1], [38, 8], [38, 20], [36, 27], [33, 27]], '#b57bff'); poly(q, [[35, 4], [37, 9], [37, 19], [35, 24]], '#2a1250'); q.fillStyle = '#e0b050'; q.fillRect(11, 12, 3, 3); // miệng loa
    for (const [x, y] of [[33, 5], [33, 11], [33, 17], [33, 22]]) poly(q, [[x, y], [x + 4, y + 1.5], [x, y + 3]], '#f0e8ff'); // răng quanh vành
  }) }),
  nhan: () => ({ gx: 14, gy: 20, dai: 20, c: dieu(28, 32, ['#0d0618', '#8a5a2c', '#c98a34', '#f0c860', '#fff2b8', '#43207f', '#7d45d8', '#b57bff', '#ffffff'], q => {
    const vong = (r, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.ellipse(14, 21, r, r * .95, 0, 0, 6.284); q.stroke(); }; vong(8, 5.4, '#0d0618'); vong(8, 3.2, '#c98a34'); q.strokeStyle = '#f0c860'; q.lineWidth = 1.6; q.beginPath(); q.ellipse(14, 21, 8.6, 8.2, 0, 2.5, 4.9); q.stroke(); q.strokeStyle = '#8a5a2c'; q.beginPath(); q.ellipse(14, 21, 7.4, 7, 0, .3, 2.2); q.stroke();
    poly(q, [[14, 0], [22, 6], [19, 14], [9, 14], [6, 6]], '#0d0618'); poly(q, [[14, 1.5], [20.5, 6.5], [18, 13], [10, 13], [7.5, 6.5]], '#7d45d8'); poly(q, [[14, 1.5], [7.5, 6.5], [12, 7]], '#b57bff'); poly(q, [[12, 7], [16.5, 7], [14, 13]], '#b57bff'); poly(q, [[16.5, 7], [20.5, 6.5], [18, 13], [14, 13]], '#43207f'); poly(q, [[14, 1.5], [12, 7], [16.5, 7]], '#ffffff');
    q.fillStyle = '#fff2b8'; q.fillRect(8, 14, 3, 2); q.fillRect(17, 14, 3, 2);
  }) })
};
const MON = ['dao', 'loa', 'nhan'];
/* vẽ một món: (x, y) là điểm nắm (tay cầm) hoặc tâm ảnh; go: góc quay, rad, theo chiều mũi hướng phải; vien: viền sáng */
function veMon(q, n, x, y, s, go = 0, o = {}) {
  const H = hinh(n), cx = o.tam ? H.c.width / 2 : H.gx, cy = o.tam ? H.c.height / 2 : H.gy; q.save(); q.imageSmoothingEnabled = false; q.translate(x, y); q.scale(o.lat ? -1 : 1, 1); q.rotate(go); if (o.up) q.scale(1, -1); q.scale(s, s); if (o.al !== undefined) q.globalAlpha *= o.al;
  if (o.vien) { const b = bongMon(n, o.vien); for (const [a, c] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]]) q.drawImage(b, a - cx, c - cy); } q.drawImage(o.phang ? bongMon(n, o.phang) : H.c, -cx, -cy); q.restore();
}
const BONGM = {}; function bongMon(n, mau) { const k = n + mau; if (BONGM[k]) return BONGM[k]; const s = hinh(n).c, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const q = c.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = mau; q.fillRect(0, 0, c.width, c.height); return BONGM[k] = c; }

/* ---------- DEEKAY chính diện: ghép đối xứng từ nửa trái của các mảnh sẵn có, hai tay dùng chung bộ khớp dkTay/veTay ---------- */
let DKF = null;
function dkManh() { // than, dau, toc: ảnh đối xứng quanh trục giữa
  if (DKF) return DKF; const doi = (n, tu, den, w0) => { const s = partCv(n), w = den - tu, c = document.createElement('canvas'); c.width = w * 2; c.height = s.height; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(s, tu, 0, w, s.height, 0, 0, w, s.height); q.save(); q.translate(w * 2, 0); q.scale(-1, 1); q.drawImage(s, tu, 0, w, s.height, 0, 0, w, s.height); q.restore(); return c; };
  return DKF = { than: doi('dbody', 0, 45), dau: doi('dmaskG', 0, 32), toc: doi('dhair', 0, 73), ham: doi('djaw', 0, 15) };
}
const TU = { w: 37, tren: -57, duoi: 1, S: 1.9, cao: 150 }; // vết mở trên thân: nửa bề ngang lúc mở hết, mép trên, mép dưới (px của mảnh, gốc là giữa eo); S: DEEKAY to gấp mấy; cao: eo cách đất
const KH = { w: 300, h: 260, x: 150, y: 142 }; let khung = null, MAT = null; // khung nháp ghép DEEKAY: ghép đặc rồi mới dán một lần, nên lúc mờ hay tan không lộ các mảnh chồng nhau
const nhap = () => { if (!khung) { khung = document.createElement('canvas'); khung.width = KH.w; khung.height = KH.h; } const q = khung.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, KH.w, KH.h); q.imageSmoothingEnabled = false; return q; };
/* tan từng hạt pixel: k 0 chưa có gì, 1 đủ hình. Phần dưới hiện trước để trông như trồi lên từ bóng */
function tanHat(q, k) { if (k >= 1) return; if (!MAT) MAT = Array.from({ length: 13 }, (_, n) => { const c = document.createElement('canvas'); c.width = KH.w; c.height = KH.h; const z = c.getContext('2d'); for (let y = 0; y < KH.h; y += 2) for (let x = 0; x < KH.w; x += 2) if (noise(x * 3.13 + y * 7.77) * .6 + (1 - y / KH.h) * .4 < n / 12) z.fillRect(x, y, 2, 2); return c; }); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(MAT[clamp(Math.round(k * 12), 0, 12)], 0, 0); q.globalCompositeOperation = 'source-over'; }
const heMo = (o, v, s) => TU.w * o * Math.pow(Math.max(0, Math.sin(v * 3.1416)), .5) * (1 + (noise((v * 17 | 0) + s * 50) - .5) * .22); // nửa bề ngang vết mở ở độ cao v (0 trên, 1 dưới), mép lởm chởm
const nhipTim = t => Math.pow(Math.max(0, Math.sin(t / 13)), 6); // thịt bên trong phập phồng
/* bên trong thân: vách thịt, xương sống, xương sườn mặt trong, gân máu. Không có nội tạng */
function trongBung(q, o, t) {
  const H = TU.duoi - TU.tren, W = TU.w * o, dap = nhipTim(t), cx = Math.sin(t / 40) * .6; q.fillStyle = '#1a0526'; q.fillRect(-W - 3, TU.tren, W * 2 + 6, H);
  const z = q.createRadialGradient(0, TU.tren + H * .52, 2, 0, TU.tren + H * .52, W * 1.05 + 4); z.addColorStop(0, dap > .4 ? '#e07af0' : '#c45ae0'); z.addColorStop(.3, '#8a2fb0'); z.addColorStop(.62, '#561a72'); z.addColorStop(.86, '#2e0b42'); z.addColorStop(1, '#1a0526'); q.fillStyle = z; q.fillRect(-W - 3, TU.tren, W * 2 + 6, H);
  for (let i = 0; i < 26; i++) { const x = (noise(i) * 2 - 1) * W, y0 = TU.tren + noise(i + 9) * H * .5, L = 10 + noise(i + 4) * 26; q.fillStyle = i % 3 ? '#4d1670' : '#7d2ea8'; for (let j = 0; j < L; j += 2) q.fillRect(Math.round(x + Math.sin(j * .22 + i) * 1.6), Math.round(y0 + j), 1, 2); } // thớ cơ dọc
  for (let j = 0; j < 6; j++) { const y = TU.tren + 9 + j * 7.4; for (const s of [-1, 1]) for (const [c, w, d] of [['#1a0526', 4.6, .9], ['#a878cc', 3, 0], ['#f0dcff', 1.2, -.9]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(cx + s * 2, y + d - 3); q.bezierCurveTo(s * W * .5, y - 9 + d, s * W * .95, y - 4 + d, s * (W * .92), y + 7 + d + dap); q.stroke(); } } // xương sườn nhìn từ trong ra
  for (let j = 0; j < 9; j++) { const y = TU.tren + 3 + j * 5.8, x = Math.round(cx + Math.sin(j * .7) * .8); q.fillStyle = '#1a0526'; q.fillRect(x - 4, y - 1, 8, 6); q.fillStyle = '#a27cc4'; q.fillRect(x - 3, y, 6, 4); q.fillStyle = '#ead6f8'; q.fillRect(x - 2, y, 3, 2); q.fillStyle = '#5a3480'; q.fillRect(x - 5, y + 2, 2, 1); q.fillRect(x + 3, y + 2, 2, 1); } // xương sống
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; let x = s * (W + 1), y = TU.tren + 8 + i * 7.6; q.fillStyle = dap > .3 ? '#f07ae0' : '#b8429e'; for (let k = 0; k < 11 * o; k++) { q.fillRect(Math.round(x), Math.round(y), k < 5 ? 2 : 1, 1); x -= s * (1 + noise(i * 7 + k)); y += (noise(i * 11 + k * 3) - .5) * 3.4; } } // gân máu bò từ vách vào
  q.fillStyle = 'rgba(255,214,255,.55)'; for (let i = 0; i < 12; i++) if ((t / 9 + i * 3 | 0) % 7 < 4) q.fillRect(Math.round((noise(i + 20) * 2 - 1) * W * .9), Math.round(TU.tren + 6 + noise(i + 31) * (H - 12)), 1, 1); // thịt ướt
}
/* o: hien 0..1 hiện ra · mo 0..1 bụng mở · bau 0..1 tay bấu mép bụng · run độ rung lúc gồng · ha hàm há · nut khe nứt sáng trước khi rách */
function veTruoc(X, Y, S, o) {
  const D = dkManh(), t = ST(), hien = clamp(o.hien, 0, 1); if (hien <= .02) return; const q = nhap(), tho = Math.sin(t / 26) * 1.3, rx = o.run ? (noise(t | 0) - .5) * 3 * o.run : 0, mo = clamp(o.mo, 0, 1.06), H = TU.duoi - TU.tren, hy = -74 + (o.run || 0) * 2 + (o.ngua || 0);
  q.translate(KH.x + rx, KH.y + tho);
  // khối tối sau đầu và cổ, để không nhìn xuyên ra nền qua kẽ tóc
  q.fillStyle = '#0c0618'; for (const [x, y, a, b] of [[0, hy - 12, 35, 30], [-24, hy + 2, 20, 17], [24, hy + 2, 20, 17], [0, hy + 14, 30, 16]]) { q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 6.284); q.fill(); }
  for (const [k0, al] of [[.8, .55], [1, 1]]) { q.save(); q.translate(0, hy); q.scale(k0, k0); for (let j = 0; j < 71; j += 2) { const k = Math.abs(j - 50) / 50, dx = Math.sin(t / 11 + j * .12 + k0 * 9) * 2.6 * k; q.globalAlpha = al; q.drawImage(D.toc, 0, j, 146, 2, -73 + dx, -53 + j, 146, 2); } q.restore(); }
  if (PIX.dtail) donDuoi(PIX.dtail); q.fillStyle = '#0a0512'; poly(q, [[-27, -26], [27, -26], [20, 6], [13, 34], [-13, 34], [-20, 6]], '#0a0512'); q.drawImage(duoiSach(), -29, -15); q.save(); q.scale(-1, 1); q.drawImage(duoiSach(), 0, 0, 100, 70, -30, -13, 100, 70); q.restore();
  // thân: từng hàng da bị kéo dạt sang hai bên theo vết mở, nên thấy da thật sự căng và dồn lại
  if (mo > .01) { q.save(); q.beginPath(); for (const s of [-1, 1]) for (let j = 0; j <= 26; j++) { const v = (s < 0 ? j : 26 - j) / 26, x = s * (heMo(mo, v, s) + 1), y = TU.tren + v * H; s < 0 && !j ? q.moveTo(x, y) : q.lineTo(x, y); } q.closePath(); q.clip(); trongBung(q, mo, t); q.restore(); }
  for (let y = -80; y < 0; y++) { const v = (y - TU.tren) / H, trong = mo > .01 && v > 0 && v < 1; for (const s of [-1, 1]) { const h = trong ? heMo(mo, v, s) : 0, w = 45 - h * .5; q.save(); q.scale(s, 1); q.drawImage(D.than, 45, 80 + y, 45, 1, h, y, w, 1); if (h > 1) { q.fillStyle = 'rgba(26,5,38,.55)'; q.fillRect(h, y, 4, 1); q.fillStyle = '#2a0838'; q.fillRect(h - 1.4, y, 1.4, 1); q.fillStyle = (y & 3) === 0 ? '#ff9af0' : '#c2489e'; q.fillRect(h, y, 1.6, 1); } q.restore(); } }
  if (mo > .08) { // xương sườn gãy chìa ra ở mép, màng thịt còn dính
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const v = .16 + j * .135, x = heMo(mo, v, s), y = TU.tren + v * H, L = (5 + noise(j + s * 3) * 5) * Math.min(1, mo * 1.5); q.save(); q.scale(s, 1); poly(q, [[x + 7, y - 2.4], [x - L * .5, y - 1.8 + 1], [x - L, y + 3], [x - L * .4, y + 2.6], [x + 7, y + 2]], '#2a0838'); poly(q, [[x + 6, y - 1.4], [x - L * .5, y - .4], [x - L + 1, y + 2.4], [x - L * .3, y + 1.4], [x + 6, y + 1]], '#dcc4ee'); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y - 1), 3, 1); q.restore(); }
    for (let i = 0; i < 8; i++) { const v = [.06, .12, .2, .34, .5, .66, .86, .94][i], dut = [9, 9, .8, .45, .3, .55, .9, 9][i]; if (mo > dut) { const p = Math.min(1, (mo - dut) * 5); for (const s of [-1, 1]) { const x = s * heMo(mo, v, s), L = 7 * (1 - p * .5); q.strokeStyle = '#a83a90'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(x, TU.tren + v * H); q.quadraticCurveTo(x - s * L * .6, TU.tren + v * H + 2, x - s * L * .7, TU.tren + v * H + 5 + p * 4); q.stroke(); } continue; } const a = -heMo(mo, v, -1), b = heMo(mo, v, 1), y = TU.tren + v * H; for (const [c, w] of [['#4a1048', 2.6], ['#d860c0', 1.2]]) { q.strokeStyle = c; q.lineWidth = w * (1.3 - mo * .5); q.beginPath(); q.moveTo(a, y); q.quadraticCurveTo((a + b) / 2, y + 3 + Math.sin(t / 7 + i) * 1.2, b, y + (noise(i) - .5) * 5); q.stroke(); } } // gân, màng: căng ra rồi đứt
    for (let i = 0; i < 6; i++) { const x = [-17, -9, -2, 7, 13, 20][i] * Math.min(1, mo), y0 = TU.duoi - 3 - Math.abs(x) * .3, L = (5 + noise(i + 3) * 15) * clamp((mo - .2) * 1.5 - i * .05, 0, 1), v = (t * .013 + noise(i)) % 1; q.fillStyle = '#4d1590'; q.fillRect(x, y0, 2, L); q.fillStyle = '#9a45e8'; q.fillRect(x, y0, 1, L * .8); q.fillStyle = '#b872ff'; q.fillRect(x, y0 + L - 1, 2, 2); if (L > 6) { q.fillStyle = '#7a2cc8'; q.fillRect(x, y0 + L + v * v * 50, 1, 3); } } // máu tím rỉ vài vệt
  }
  if (o.nut && mo < .1) for (let j = 0; j < H; j += 1) { const x = Math.round((noise((j >> 1) + 2) - .5) * 4), w = Math.sin(j / H * 3.14) * 2.4 * o.nut; q.fillStyle = '#2a0838'; q.fillRect(x - w - 1, TU.tren + j, w * 2 + 2, 1); q.fillStyle = '#ff9af0'; q.fillRect(x - w * .5, TU.tren + j, Math.max(.6, w), 1); }
  const ha = clamp(o.ha ?? .3, 0, 1); q.drawImage(D.ham, -15, hy - 17 + ha * 17); q.drawImage(D.dau, -32, hy - 56);
  // hai tay: đầu ngón bám theo mép vết mở
  const mep = heMo(mo, .5, 1), b = ease(clamp(o.bau, 0, 1)), Tx = lerp(66, mep + 33 + (o.run || 0) * 2, b), Ty = lerp(-2, -30, b), h = lerp(1.4, lerp(2.9, 3.05, mo), b), [u, f] = khopTay(32, -58, Tx - Math.cos(h) * DK.LH[1], Ty - Math.sin(h) * DK.LH[1], b); bdXoa(); // tính tay phải rồi soi gương cho tay trái
  for (const i of [0, 1]) { const m = v => i ? v : Math.PI - v; veTay(i, i ? 32 : -32, -58, 0, m(u) - Math.atan2(DK.up[i][1], DK.up[i][0]), m(f) - Math.atan2(DK.fo[i][1], DK.fo[i][0]), m(h) - DK.aH[i]); }
  const W0 = BB[2] - BB[0], H0 = BB[3] - BB[1]; if (W0 > 0 && H0 > 0) { BD.q.putImageData(BD.im, 0, 0, BB[0], BB[1], W0, H0); q.drawImage(BD.c, BB[0], BB[1], W0, H0, BB[0] - BD.ox, BB[1] - BD.oy, W0, H0); }
  tanHat(q, hien); dan_(X, Y + (1 - ease(hien)) * 46, S, 1); if (hien < 1) buiTim(X, Y, S, hien);
}
let DUOI = null; const duoiSach = () => { if (DUOI) return DUOI; donDuoi(PIX.dtail); const s = PIX.dtail, c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d'), im = x.createImageData(s.w, s.h); new Uint32Array(im.data.buffer).set(s.d); x.putImageData(im, 0, 0); return DUOI = c; };
function dan_(X, Y, S, f) { g.save(); g.beginPath(); g.rect(-900, -600, 2600, GY + 606); g.clip(); g.imageSmoothingEnabled = false; g.translate(X, Y); g.scale(S * f, S); g.drawImage(khung, -KH.x, -KH.y); g.restore(); }
const buiTim = (X, Y, S, k) => lr(q => { const m = Math.sin(clamp(k, 0, 1) * 3.14); for (let i = 0; i < 46; i++) { const a = noise(i) * 6.284, d = (30 + noise(i + 3) * 90) * S * .6 * (1.3 - k * .4), z = (3 + noise(i + 5) * 7) * m; q.fillStyle = [LILA[2], LILA[3], LILA[4], '#1c0d38'][i % 4]; q.fillRect(X + Math.cos(a) * d, Y - 40 * S + Math.sin(a) * d - (1 - k) * 20, z, z); } }); // khói hạt lúc hiện, lúc tan
/* vai (sx, sy), cổ tay (x, y): trả góc bắp tay, cẳng tay. Khuỷu chìa ra ngoài và hướng lên khi bấu (b = 1), buông xuống khi nghỉ */
function khopTay(sx, sy, x, y, b) { const A = DK.LU[1], B = DK.LF[1], dx = x - sx, dy = y - sy, d = clamp(Math.hypot(dx, dy), Math.abs(A - B) + 4, A + B - .5), g0 = Math.atan2(dy, dx), q = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), u = g0 - q * lerp(.35, 1, b), ex = sx + Math.cos(u) * A, ey = sy + Math.sin(u) * A; return [u, Math.atan2(y - ey, x - ex)]; }
/* chỗ của ba món trong tủ (px sân), và cách bày */
const choMon = (u, i) => [me.x + (i - 1) * 31, GY - TU.cao + (TU.tren + TU.duoi) / 2 * TU.S + (i === 0 ? 4 : 0)];

/* ---------- tiếng riêng, tạo bằng WebAudio trên cùng một đường ra với game ---------- */
const imLang = () => !window.AM || typeof stats !== 'undefined' && stats;
const keu = (n, v = .8, p = 1, x = 400) => { if (!imLang()) AM.play(n, { v, p, x }); };
const loaAm = (n, v, x, p) => { if (!imLang() && !(AM.ghi && !AM.ghi.thu)) LOA_AM(n, v, x, p); }, im = (f, giu, mo) => { if (!imLang() && AM.uTai && !(AM.ghi && !AM.ghi.thu)) { AM.uTai(f, giu, mo); AM.nep(.12, giu); } }; // im: các tiếng khác và nhạc lùi xuống
function tieng(n) {
  if (imLang() || AM.ghi && !AM.ghi.thu) return; const c = AM.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime, ra = c.destination;
  const vo = (v, at, len, d = 0) => { const k = c.createGain(); k.gain.setValueAtTime(.0001, t + d); k.gain.linearRampToValueAtTime(v, t + d + at); k.gain.exponentialRampToValueAtTime(.0001, t + d + at + len); k.connect(ra); return k; };
  const o = (type, f, to, len, d = 0) => { const s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t + d); s.connect(to); s.start(t + d); s.stop(t + d + len); return s; };
  const xi = (loai, f, q, to, len, d = 0) => { const b = c.createBuffer(1, c.sampleRate * len | 0, c.sampleRate), z = b.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), l = c.createBiquadFilter(); s.buffer = b; l.type = loai; l.frequency.value = f; l.Q.value = q; s.connect(l).connect(to); s.start(t + d); return l; };
  if (n === 'keo') { const l = c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = 760; l.Q.value = 5; l.connect(vo(.9, .06, .5)); const s = o('sawtooth', 58, l, .6); for (let i = 0; i < 12; i++) s.frequency.setValueAtTime(52 + i * 7 + Math.random() * 38, t + i * .042); const m = c.createBiquadFilter(); m.type = 'bandpass'; m.frequency.value = 1900; m.Q.value = 9; m.connect(vo(.35, .1, .4)); const s2 = o('sawtooth', 96, m, .55); for (let i = 0; i < 14; i++) s2.frequency.setValueAtTime(90 + Math.random() * 130, t + i * .036); } // bản lề kẽo kẹt: răng cưa giật cục qua lọc hẹp
  if (n === 'thit') { for (let i = 0; i < 9; i++) { const d = i * .034 + Math.random() * .02, l = xi('bandpass', 500 + Math.random() * 1500, 3, vo(.5, .004, .05, d), .08, d); l.frequency.exponentialRampToValueAtTime(260, t + d + .07); } xi('lowpass', 420, .8, vo(.7, .05, .34), .45); } // rách ướt
  if (n === 'xuong') for (const [d, f, v] of [[0, 1500, .8], [.045, 2300, .55], [.08, 1100, .7], [.15, 1900, .4]]) { xi('bandpass', f, 4, vo(v, .001, .03, d), .06, d); o('triangle', f * .18, vo(v * .6, .001, .05, d), .08, d); } // xương gãy
  if (n === 'cach') { xi('highpass', 2400, .7, vo(.6, .001, .035), .06); xi('bandpass', 900, 2, vo(.7, .001, .06, .035), .1, .035); const s = o('triangle', 190, vo(.8, .002, .13, .03), .2, .03); s.frequency.exponentialRampToValueAtTime(70, t + .16); }
  if (n === 'dao') { for (const [f, v, l] of [[1710, .16, .9], [2630, .13, .7], [4120, .09, .5], [5480, .05, .3]]) o('sine', f, vo(v, .002, l), l + .05); xi('bandpass', 5200, 1.2, vo(.4, .01, .22), .3).frequency.exponentialRampToValueAtTime(1500, t + .25); }
  if (n === 'loa') { const s = o('sine', 760, vo(.16, .09, .28), .42); s.frequency.exponentialRampToValueAtTime(2300, t + .3); xi('highpass', 3000, .5, vo(.14, .002, .05), .1); } // loa hú
  if (n === 'nhan') for (const [f, v, d] of [[1046, .16, 0], [1568, .13, .05], [2093, .1, .1], [3136, .07, .16]]) o('sine', f, vo(v, .004, 1.1, d), 1.2, d);
}

/* ---------- nền lãnh địa ----------
 * Hố đen có đĩa sáng, mây xoáy quanh nó; lồng sườn khổng lồ xếp từ gần tới xa hút mắt vào giữa; đảo đá vỡ treo xích; mặt nước đen soi lại cả bầu trời; rừng kiếm cắm dưới nước.
 * Dựng ở nửa cỡ (400 x 225, một điểm = 2 px sân) nên điểm ảnh đều nhau. Mảnh tĩnh vẽ sẵn một lần (lopVuc), mỗi khung chỉ xoay, trôi và soi bóng. Lớp càng xa trôi càng chậm theo máy quay. */
let LOPV = null, NV = null, NQ = null;
const HO = { x: 400, y: 126, r: 58 }; // hố đen
function vanXoay(n, P, seed) { const o = (u, v) => { const a = Math.floor(u), b = Math.floor(v), x = u - a, y = v - b, e = x * x * (3 - 2 * x), h = y * y * (3 - 2 * y), k = (i, j) => noise(((i % P) + P) % P * 7.13 + j * 31.7 + seed); return lerp(lerp(k(a, b), k(a + 1, b), e), lerp(k(a, b + 1), k(a + 1, b + 1), e), h); }; return o(n[0] * P, n[1]); } // nhiễu trơn, khép kín theo vòng
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function toMau(c, w, h, mau, f) { const q = c.getContext('2d'), im = q.createImageData(w, h), M = mau.map(m => m && [1, 3, 5].map(i => parseInt(m.slice(i, i + 2), 16))); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); if (!(v > 0)) continue; const k = clamp(Math.floor(v * M.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47) * .8), 0, M.length - 1), m = M[k]; if (!m) continue; const i = (y * w + x) * 4; im.data[i] = m[0]; im.data[i + 1] = m[1]; im.data[i + 2] = m[2]; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); return c; }
function lopVuc() {
  if (LOPV) return LOPV; const vai = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, cham = (q, x, y, r, c) => { q.fillStyle = c; const R0 = Math.max(1, Math.round(r)); for (let j = -R0; j <= R0; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); if (w || !j) q.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } };
  const may = toMau(vai(420, 420), 420, 420, [null, null, '#1a0b36', '#2a1254', '#43207f', '#6a3ab8', '#a878ee'], (x, y) => { const dx = x - 210, dy = y - 210, r = Math.hypot(dx, dy); if (r > 209 || r < 16) return 0; const l = Math.log(r / 16), a = ((Math.atan2(dy, dx) / 6.2832 + l * .62) % 1 + 1) % 1, d = vanXoay([a, l * 2.2], 5, 3) * .5 + vanXoay([a, l * 5], 11, 40) * .3 + vanXoay([a, l * 11], 25, 90) * .2; return clamp((d - .3) * 2.1, 0, 1) * (1 - clamp((r - 120) / 89, 0, 1) ** 1.6) * (.72 + .5 * Math.exp(-l * .9)); }); // mây cuốn theo đường xoắn ốc
  const suong = toMau(vai(512, 44), 512, 44, [null, null, '#2a1254', '#3d1d74', '#5a2f9c'], (x, y) => { const a = x / 512, v = y / 44; return clamp((vanXoay([a, y * .07], 9, 11) * .6 + vanXoay([a, y * .16], 23, 70) * .4 - .22) * 1.7, 0, 1) * Math.sin(Math.min(1, v * 1.15) * 3.14) ** 1.7; }); // sương bò sát chân trời
  const da = vai(800, 80), dq = da.getContext('2d'); for (let i = 0; i < 74; i++) { const x = noise(i + 3) * 800, xa = Math.abs(x - 400) / 400, h = (9 + noise(i + 50) ** 2 * 46) * (.35 + xa * .8), w = 3 + noise(i + 9) * 6, n = (noise(i + 21) - .5) * 12, f = x < 400 ? 1 : -1; poly(dq, [[x - w, 80], [x + n - 1, 80 - h], [x + n + 1, 80 - h], [x + w, 80]], '#0d0520'); poly(dq, [[x + n, 80 - h], [x + n + f, 80 - h], [x + f * w * .9, 80], [x + f * w * .35, 80]], noise(i) > .5 ? '#2c1454' : '#3d1d74'); } // tinh thể đá đen, cạnh quay về hố đen thì sáng
  // sườn: gốc choãi ra, phình rồi quặp vào giữa. b: bề dày gốc
  const suon = (h, b, seed, gay) => { const c = vai(Math.ceil(h * .75) + 20, h + 14), q = c.getContext('2d'), w = c.width, P = u => { const v = 1 - u, A = [w * .52, h + 12], B = [w * -.12, h * .62], C = [w * .02, h * .02], D = [w - 8, h * .1]; return [0, 1].map(k => v ** 3 * A[k] + 3 * v * v * u * B[k] + 3 * v * u * u * C[k] + u ** 3 * D[k]); }, N = h * 2, het = gay ? .72 : 1, day = u => (b * (1 - u) ** .85 * (1 + .35 * Math.sin(u * 3.14)) + .5) * (1 + .1 * Math.sin(u * 58 + seed) + (noise(seed + (u * 30 | 0)) - .5) * .2);
    for (const [m, col] of [[1.4, '#07030f'], [0, '#1f0e40']]) for (let i = 0; i <= N * het; i++) { const u = i / N, [x, y] = P(u); cham(q, x, y, day(u) + m, col); }
    for (let i = 0; i <= N * het; i++) { const u = i / N, [x, y] = P(u), [x2, y2] = P(Math.min(1, u + .01)), l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l, r = day(u); if (noise(seed + i * .37) > .12) cham(q, x + nx * r * .34, y + ny * r * .34, r * .56, '#43207f'); if (noise(seed + 9 + i * .29) > .24) cham(q, x + nx * r * .62, y + ny * r * .62, r * .3, '#8a5ad0'); if (noise(seed + 5 + i * .21) > .5 && r > 2) { q.fillStyle = '#c9a8f0'; q.fillRect(Math.round(x + nx * r * .9), Math.round(y + ny * r * .9), 1, 1); } } // mặt trong hứng sáng hố đen
    for (let k = 0; k < 11; k++) { const u = .06 + k * .062 * (gay ? .9 : 1.1); if (u > het - .05) break; const [x, y] = P(u), [x2, y2] = P(u + .01), l = Math.hypot(x2 - x, y2 - y), nx = -(y2 - y) / l, ny = (x2 - x) / l, r = day(u); q.strokeStyle = '#0d0520'; q.lineWidth = 1; q.beginPath(); q.moveTo(x - nx * r, y - ny * r); q.lineTo(x + nx * r * .7 + ny * 2, y + ny * r * .7 - nx * 2); q.stroke(); if (k % 2) { const g0 = r * (.9 + noise(seed + k) * .9); poly(q, [[x - nx * r * .7 - ny * 2, y - ny * r * .7 + nx * 2], [x - nx * (r + g0) + ny * 2, y - ny * (r + g0) - nx * 2], [x - nx * r * .7 + ny * 2.5, y - ny * r * .7 - nx * 2.5]], '#160a2c'); } } // khớp nứt và gai lưng
    if (gay) { const [x, y] = P(het), r = day(het); poly(q, [[x - 1, y - r - 1], [x + 6, y - r + 1], [x + 1, y - 1], [x + 8, y + 1], [x, y + r + 1]], '#07030f'); poly(q, [[x - 2, y - r], [x + 3, y - r + 1], [x, y], [x + 4, y + 1], [x - 1, y + r]], '#8a5ad0'); } return c; }; // gãy: đầu toè răng cưa
  const SUON = [[176, 92, 3, .34, 0], [250, 134, 4.6, .46, 1], [340, 176, 6.8, .6, 0], [462, 212, 9.6, .78, 0]].map(([d, h, b, p, gay], i) => ({ d, p, h, L: suon(h, b, i * 13 + 2, 0), R: suon(h, b, i * 17 + 60, gay) })); // d: cách giữa bao nhiêu px sân, xa thì nhỏ và sát giữa
  const dao = [0, 1, 2, 3, 4].map(k => { const w = 46 + noise(k + 2) * 40 | 0, c = vai(w + 4, 74), q = c.getContext('2d'), A = [[2, 12]], n = 7; for (let i = 1; i < n; i++) A.push([2 + w * i / n, 9 + noise(k * 9 + i) * 5]); A.push([w + 2, 12]); const D = [...A]; for (let i = n - 1; i > 0; i--) D.push([2 + w * i / n, 16 + Math.sin(i / n * 3.14) * (16 + noise(k * 5 + i) * 26)]); poly(q, D, '#07030f'); poly(q, D.map(([x, y]) => [(x - 2 - w / 2) * .93 + 2 + w / 2, y > 15 ? y - 3 : y + 1]), '#24104a'); for (let i = 1; i <= n; i++) { const [x, y] = D[D.length - i] || D[0], x0 = 2 + w * (i - 1) / n, x1 = 2 + w * i / n, yd = 14 + Math.sin((i - .5) / n * 3.14) * (15 + noise(k * 5 + i) * 22); poly(q, [[x0 + 1, 12], [x1, 12], [(x0 + x1) / 2 + 1, yd]], ['#2c1454', '#3d1d74', '#1f0e40'][(i + k) % 3]); poly(q, [[x0 + 1, 12], [x0 + (x1 - x0) * .4, 12], [(x0 + x1) / 2, yd - 3]], '#5a2f9c'); } q.fillStyle = '#b57bff'; for (let i = 0; i < n; i++) { const [x, y] = A[i], [x2, y2] = A[i + 1]; for (let z = 0; z < 12; z++) if (noise(k + i * 3 + z) > .2) q.fillRect(lerp(x, x2, z / 12) | 0, lerp(y, y2, z / 12) | 0, 1, 1); } for (const z of [.3, .62]) if (noise(k + z * 10) > .3) { const x = 2 + w * z | 0, h = 5 + noise(k * 3 + z) * 4 | 0; q.fillStyle = '#0d0520'; q.fillRect(x, 12 - h, 3, h); q.fillStyle = '#43207f'; q.fillRect(x, 12 - h, 1, h); } return c; }); // đảo vỡ, trên có cột gãy
  // rừng kiếm cắm dưới nước, có bóng soi. gan: hàng gần
  const kiem = gan => { const c = vai(800, 130), q = c.getContext('2d'); q.imageSmoothingEnabled = false; const X = []; for (let i = 0; i < (gan ? 13 : 40); i++) X.push([noise(i + (gan ? 205 : 5)) * 800, 66 + noise(i + 30) * (gan ? 9 : 7), i]); X.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of X) { const s = (gan ? .62 : .32) + noise(i + 77) * .2, a = (noise(i + 12) - .5) * .8, kieu = i % 4, ve = m => { const S = gan ? '#12082a' : '#160a2c', sg = gan ? '#6a3ab8' : '#3d1d74'; q.fillStyle = '#07030f'; q.fillRect(-2, -38, 5, 39); q.fillStyle = S; q.fillRect(-1, -38, 3, 39); q.fillStyle = sg; q.fillRect(x < 400 ? 1 : -1, -37, 1, kieu === 2 ? 20 : 37); if (kieu === 1) { q.fillStyle = '#07030f'; q.fillRect(-3, -32, 7, 24); q.fillStyle = S; q.fillRect(-2, -32, 5, 24); q.fillStyle = sg; q.fillRect(x < 400 ? 2 : -2, -31, 1, 22); } q.fillStyle = '#07030f'; q.fillRect(-7, -42, 15, 4); q.fillStyle = sg; q.fillRect(-6, -41, 13, 1); q.fillStyle = '#07030f'; q.fillRect(-1, -53, 3, 12); q.fillStyle = S; q.fillRect(0, -52, 1, 10); q.fillStyle = '#a878ee'; q.fillRect(-1, -55, 3, 2); if (kieu === 3 && !m) { q.fillStyle = '#2c1454'; for (let z = 0; z < 5; z++) q.fillRect(-6 - z, -40 + z * 4, 3, 4); } };
      q.save(); q.translate(x | 0, y | 0); q.save(); q.globalAlpha = .34; q.scale(1, -.62); q.rotate(a); q.scale(s, s); ve(1); q.restore(); q.rotate(a); q.scale(s, s); ve(0); q.restore(); q.fillStyle = gan ? '#7d45d8' : '#5a2f9c'; q.fillRect((x | 0) - 4 * s, y | 0, 8 * s + 1, 1); } return c; };
  return LOPV = { may, suong, da, SUON, dao, xa: kiem(0), gan: kiem(1) };
}
setTimeout(() => { try { lopVuc(); } catch (e) { LOPV = null; } }, 900); // vẽ sẵn lúc đang vào trận, để lúc bung lãnh địa không khựng
function nenVuc(u, du) { // du 0..1: độ dữ (càng cao hố đen càng rực, mây xoáy càng nhanh, sét càng dày)
  const L = lopVuc(), t = ST(), c = u.cam; if (!NV) { NV = document.createElement('canvas'); NV.width = 400; NV.height = 225; NQ = NV.getContext('2d'); } const q = NQ, nn = i => { const a = Math.floor(i), f = i - a; return lerp(noise(a), noise(a + 1), f * f * (3 - 2 * f)); };
  u.vx = (u.vx ?? t * .0022) + .0022 + du * .0065; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = false;
  const lop = (p, ve) => { q.save(); const z = 1 + (c.z - 1) * p; q.setTransform(.5 * z, 0, 0, .5 * z, 200 - (400 + (c.x - 400) * p) * .5 * z, 112.5 - (225 + (c.y - 225) * p) * .5 * z); ve(q); q.restore(); }, anh = (im, x, y, k = 2) => q.drawImage(im, x, y, im.width * k, im.height * k), hy = clamp(Math.round(((334 - c.y) * c.z + 225) / 2), 0, 225);
  { const z = q.createLinearGradient(0, hy - 170, 0, hy); [[0, '#05020b'], [.45, '#0d051c'], [.75, '#1d0c3a'], [.93, '#351966'], [1, '#6434b0']].forEach(([k, m]) => z.addColorStop(k, m)); q.fillStyle = z; q.fillRect(0, 0, 400, 225); }
  // sét loé trong mây: một tia lớn rồi tắt, thỉnh thoảng mới có
  const nhipS = Math.round(lerp(96, 42, du)), ks = t % nhipS, hs = Math.floor(t / nhipS), loe = ks < 9 && noise(hs + 3) > .25 ? 1 - ks / 9 : 0;
  lop(.12, () => { q.save(); q.translate(HO.x, HO.y); q.scale(1.62, .98); q.rotate(u.vx); q.globalAlpha = .9; q.drawImage(L.may, -420, -420, 840, 840); q.rotate(u.vx * .8 + 2); q.scale(.62, .62); q.globalAlpha = .55; q.drawImage(L.may, -420, -420, 840, 840); q.restore();
    beams(q, HO.x, HO.y, -t * (.7 + du * 1.6), 14, `rgba(150,96,240,${.06 + du * .08})`, .045);
    if (loe) { q.globalAlpha = loe; for (const [w, col] of [[7, '#7d45d8'], [3, '#e2c8ff'], [1.6, '#ffffff']]) { q.strokeStyle = col; q.lineWidth = w; for (let k = 0; k < 2; k++) { const a = noise(hs * 3 + k * 9) * 6.284, R1 = 300 + noise(hs + k) * 160; q.beginPath(); for (let i = 0; i <= 9; i++) { const r = lerp(HO.r + 16, R1, i / 9), b = a + (noise(hs * 11 + i * 3 + k * 40) - .5) * .5 + i * .03, x = HO.x + Math.cos(b) * r * 1.3, y = HO.y + Math.sin(b) * r * .8; i ? q.lineTo(x, y) : q.moveTo(x, y); if (i === 5) { const x2 = x + (noise(hs + k) - .5) * 160, y2 = y + 40; q.lineTo(x2, y2); q.moveTo(x, y); } } q.stroke(); } } q.globalAlpha = 1; } });
  // hố đen: quầng lửa, nửa đĩa sau, đĩa đen, vành sáng, nửa đĩa trước
  lop(.13, () => { const { x: X, y: Y, r } = HO, th = 1 + Math.sin(t * .05) * .012 + du * .05, dia = truoc => { q.save(); q.translate(X, Y + 2); q.rotate(-.2); q.beginPath(); q.rect(-400, truoc ? 0 : -200, 800, 200); q.clip(); for (const [a, b, w, col] of [[2.62, .36, 15, '#43207f'], [2.36, .31, 12, '#7d45d8'], [2.06, .26, 9, '#b57bff'], [1.8, .215, 5, '#e2c8ff'], [1.66, .19, 2.6, '#ffffff']]) { q.strokeStyle = col; q.lineWidth = w * th; q.beginPath(); q.ellipse(0, 0, r * a * th, r * b * th, 0, 0, 6.284); q.stroke(); }
      for (let i = 0; i < 34; i++) { const a = noise(i) * 6.284 - t * (.02 + noise(i + 5) * .022) * (1 + du), k = 1.7 + noise(i + 9), x = Math.cos(a) * r * k, y = Math.sin(a) * r * k * .125; q.fillStyle = i % 3 ? '#2a1254' : '#ffffff'; q.fillRect(x, y, 14 - i % 3 * 3, 2); } q.restore(); };
    for (const [k, col, d] of [[1.62, '#2a1254', .34], [1.36, '#5a2f9c', .26], [1.19, '#a878ee', .16], [1.09, '#ffffff', .05]]) { const p = []; for (let i = 0; i < 72; i++) { const a = i / 72 * 6.284, lua = nn(i % 72 * .45 + 60 + k * 9 + t * .07) * .6 + nn((i % 72) * 1.3 + 200 - t * .11) * .4, mep = Math.min(1, Math.min(i, 72 - i) / 5), z = r * th * (1 + (k - 1) * (1 + (lerp(.5, lua, mep) - .5) * 2 * (d / (k - 1)) * (1 + du * .8))); p.push([X + Math.cos(a) * z, Y + Math.sin(a) * z]); } poly(q, p, col); }
    dia(0); q.fillStyle = '#020106'; q.beginPath(); q.arc(X, Y, r * th, 0, 6.284); q.fill(); q.strokeStyle = '#e2c8ff'; q.lineWidth = 2; q.beginPath(); q.arc(X, Y, r * th * 1.02, 0, 6.284); q.stroke(); dia(1); });
  lop(.24, () => anh(L.da, -400, 178));
  [[70, 92, .3, 0, 1.5], [742, 70, .33, 1, 1.7], [236, 40, .2, 2, 1], [596, 128, .22, 3, .95], [905, 150, .36, 4, 1.6]].forEach(([x, y, p, k, z], i) => lop(p, () => { const d = Math.sin(t * .018 + i * 2) * 5, w = L.dao[k].width * z; q.fillStyle = '#160a2c'; for (const m of [.24, .74]) for (let y0 = y + d + 12 * z; y0 > -60; y0 -= 9) { const xx = x + w * m + (y - y0) * (m < .5 ? -.12 : .12); q.fillRect(xx - 2, y0, 4, 5); q.fillRect(xx - 1, y0 - 4, 2, 4); } anh(L.dao[k], x, y + d, z); }));
  L.SUON.forEach((b, i) => { lop(b.p, () => { const w = b.L.width * 2, y = 344 - b.h * 2 + i * 2, d = Math.sin(t * .02 + i) * 1.5; q.drawImage(b.L, 400 - b.d - w * .52, y + d, w, b.L.height * 2); q.save(); q.translate(400 + b.d + w * .52, y - d); q.scale(-1, 1); q.drawImage(b.R, 0, 0, w, b.R.height * 2); q.restore(); }); if (i < 3) { const z = q.createLinearGradient(0, hy - 90, 0, hy); z.addColorStop(0, 'rgba(90,47,156,0)'); z.addColorStop(1, 'rgba(100,54,176,.2)'); q.fillStyle = z; q.fillRect(0, hy - 90, 400, 90); } }); // giữa hai lớp sườn có một lớp khói mỏng cho lớp xa nhạt đi
  if (loe) { q.globalAlpha = loe * .2; q.fillStyle = '#b57bff'; q.fillRect(0, 0, 400, hy); q.globalAlpha = 1; }
  // mặt nước: soi lại từng hàng điểm ảnh của phần trên, gợn mạnh dần về phía gần
  if (hy < 225) { const X0 = 200 + ((HO.x + (c.x - 400) * -.13 - 400) * .5); q.fillStyle = '#05020b'; q.fillRect(0, hy, 400, 225 - hy); for (let y = hy; y < 225; y++) { const n = y - hy, sy = hy - 1 - n * 1.75 - (Math.sin(n * .9 + t * .1) * Math.min(3, n * .12) | 0); if (sy < 0) break; const dx = Math.round(Math.sin(n * .55 - t * .09) * (.5 + n * .07) + Math.sin(n * 1.7 + t * .16) * n * .03); q.globalAlpha = clamp(.95 - n * .0068, .3, 1); q.drawImage(NV, 0, sy | 0, 400, 1, dx, y, 400, 1); } q.globalAlpha = 1;
    { const z = q.createLinearGradient(0, hy, 0, 225); z.addColorStop(0, 'rgba(8,3,20,.2)'); z.addColorStop(1, 'rgba(5,2,12,.62)'); q.fillStyle = z; q.fillRect(0, hy, 400, 225 - hy); } q.fillStyle = '#e2c8ff'; q.fillRect(0, hy, 400, 1); q.fillStyle = '#5a2f9c'; for (let i = 0; i < 40; i++) { const n = 1 + (noise(i + 4) ** 1.7) * 70, x = ((noise(i + 60) * 480 + Math.sin(t * .02 + i) * 6 - (c.x - 400) * .45 * c.z) % 480 + 480) % 480 - 40, w = 4 + n * .45 * noise(i + 8), al = .2 + .4 * Math.max(0, Math.sin(t * .05 + i * 1.7)); q.globalAlpha = al; q.fillRect(x, hy + n, w, 1); }
    q.globalAlpha = 1; q.fillStyle = '#c9a8f0'; for (let i = 0; i < 30; i++) { const n = 2 + i * 2.4, w = (13 + n * .16) * (.4 + noise(i + (t >> 3) * 5)); if (hy + n > 225) break; q.globalAlpha = .34 * (1 - i / 34); q.fillRect(X0 - w / 2 + Math.sin(n * .4 + t * .08) * 3, hy + n, w, 1); } q.globalAlpha = 1; } // vệt sáng hố đen kéo dài trên nước
  for (const [v, al, y, k] of [[.16, .8, -30, 1], [-.1, .5, -18, 0]]) { q.globalAlpha = al; const x = -(((t * v + (c.x - 400) * .2 * (k + 1)) % 512) + 512) % 512; for (const z of [x, x + 512]) q.drawImage(L.suong, z | 0, hy + y); } q.globalAlpha = 1;
  lop(.82, () => anh(L.xa, -400, 344 - 140)); lop(.94, () => anh(L.gan, -400, 360 - 140));
  // tro rơi chậm và đốm sáng bốc lên, gần thì to và nhanh hơn
  for (let i = 0; i < 70; i++) { const p = .3 + noise(i + 8) * 1.1, len = i % 3 > 0, k = (t * (.0016 + noise(i) * .003) * (1 + du) + noise(i + 60)) % 1, x = (((noise(i + 90) * 900 + Math.sin(t / 34 + i) * 18 - (c.x - 400) * p * c.z) % 860 + 860) % 860 - 30) / 2, y = (len ? 440 - k * 440 : k * 440) / 2, z = p > 1.05 ? 2 : 1; q.globalAlpha = Math.min(1, k * 6, (1 - k) * 4) * (.3 + p * .5); q.fillStyle = len ? LILA[1 + i % 3] : '#6b5a88'; q.fillRect(x | 0, y | 0, z, len && du > .5 ? z + 2 : z); } q.globalAlpha = 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (u.lac) g.translate(u.lac[0], u.lac[1]); if (u.lac) g.drawImage(NV, -28, -16, 856, 482); else g.drawImage(NV, 0, 0, 800, 450); g.restore();
  for (let i = 0; i < 4; i++) { const k = (t * .009 + i / 4) % 1; g.strokeStyle = `rgba(200,160,255,${.5 * (1 - k)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(me.x, GY + 2, 30 + k * 420, 5 + k * 44, 0, 0, 6.284); g.stroke(); } // sóng loang từ chân DKDZ
}
/* sân thật (trong đấu trường), hoặc nền của trang xem chiêu */
const coSan = () => typeof SAN !== 'undefined' && typeof MAPS !== 'undefined' && typeof SIDES !== 'undefined' && !!SIDES[1];
const caoSan = () => coSan() ? SAN.dat(MAPS[mapIdx].id, CAM + (me.x + dm.x) / 2 - 400) : 0;
const lechDat = x => coSan() ? Math.round(caoSan()) - Math.round(SAN.dat(MAPS[mapIdx].id, CAM + x - 400)) : 0;
function nenSan(u) {
  if (!coSan()) return g.drawImage(bgc2, 0, 0); SAN.wide(g, MAPS[mapIdx].id, CAM, Math.round(u.cy0 * (u.cyk ?? 0)) + Math.round(caoSan()), 0); g.imageSmoothingEnabled = false;
  g.fillStyle = 'rgba(8,6,22,.3)'; g.fillRect(-20, -20, 840, 490); const z = g.createRadialGradient(me.x, 340, 20, me.x, 340, 380); z.addColorStop(0, COLORS.khuong + '70'); z.addColorStop(1, COLORS.khuong + '00'); g.fillStyle = z; g.fillRect(-20, -20, 840, 490); // y hệt lớp phủ của arena.js khi có người ở dạng 2, để vào và ra cảnh không bị đổi sáng
}

/* ---------- dáng DKDZ trong cảnh. Góc tay: 0 chỉ xuống, 90 chỉ tới trước, 180 chỉ lên ---------- */
const DUNG = { ...LOW, noSword: 1, yen: 1, grow: 0, torso: 0, head: 0, x: 0, y: 0, dip: 0 };
const D_ = {
  an: { ...DUNG, ...twoHands({ ...LOW, torso: 3 }, 4, 62, 1), torso: 3, head: 5 },                                    // kết ấn
  an2: { ...DUNG, ...twoHands({ ...LOW, torso: -5 }, 9, 78, 1), torso: -5, head: -8 },                                // ấn bung: ngẩng lên
  cho: { ...DUNG, aF: 16, fF: 46, sa: 40, aB: -24, fB: 22, torso: 2 },                                               // đứng chờ chọn
  bat: { ...DUNG, tL: -40, kL: 0, tR: 44, kR: 10, torso: -7, head: -12, aF: 158, fF: 172, sa: 170, aB: -34, fB: 12 }, // giơ tay bắt vũ khí
  // đao
  daHa: { ...DUNG, tL: -74, kL: 40, tR: 76, kR: 4, torso: 24, head: -14, aF: -46, fF: 26, sa: 82, aB: 52, fB: 96 },   // hạ người, đao kéo ngang hông
  lao: { ...DUNG, tL: -66, kL: -58, tR: 70, kR: 14, torso: 36, head: -22, aF: 20, fF: 74, sa: 90, aB: -70, fB: -50 },
  dam: { ...DUNG, tL: -72, kL: -28, tR: 72, kR: 2, torso: 26, head: -14, aF: 86, fF: 90, sa: 91, aB: -70, fB: -52 },
  hat1: { ...DUNG, yaw: 58, tL: -72, kL: 30, tR: 70, kR: 14, torso: 26, head: -12, aF: -44, fF: 0, sa: -72, aB: 44, fB: 92 },   // thu người, đao kéo thấp ra sau lưng
  hat2: { ...DUNG, yaw: -152, mat: 2, tL: -70, kL: -40, tR: 66, kR: 4, torso: -8, head: 0, aF: 176, fF: 200, sa: 262, aB: -72, fB: -28 }, // hất hết đà: xoay nửa lưng, đao vắt qua đầu
  roc: { ...DUNG, tL: -34, kL: -4, tR: 40, kR: 6, torso: -12, head: -16, aF: 152, fF: 166, sa: 172, aB: -46, fB: -10 },
  chem: [
    { ...DUNG, ...LEAP, torso: 22, aF: 44, fF: 40, sa: 26, aB: -66, fB: -40 }, { ...DUNG, ...LEAP, torso: -10, aF: 128, fF: 150, sa: 168, aB: -50, fB: -10 }, { ...DUNG, ...LEAP, torso: 16, aF: 92, fF: 98, sa: 96, aB: -72, fB: -54 },
    { ...DUNG, ...LEAP, torso: 28, aF: 26, fF: 14, sa: -8, aB: -40, fB: 10 }, { ...DUNG, ...LEAP, torso: 4, aF: 112, fF: 132, sa: 140, aB: -60, fB: -30 }, { ...DUNG, ...LEAP, torso: 20, aF: 66, fF: 62, sa: 52, aB: -74, fB: -60 }],
  gio: { ...DUNG, ...LEAP, torso: -16, head: 6, aF: 160, fF: 196, sa: 214, aB: 146, fB: 186 },                         // giơ đao quá đầu, hai tay
  bo: { ...DUNG, tL: -70, kL: 34, tR: 78, kR: 0, torso: 38, head: -20, aF: 48, fF: 44, sa: 60, aB: 34, fB: 40 },
  thuDao: { ...DUNG, tL: -34, kL: 0, tR: 38, kR: 8, torso: 4, head: 4, aF: 24, fF: 40, sa: 30, aB: -26, fB: 18 },
  // loa: tay trước đưa tay cầm lên ngang miệng
  loaLen: { ...DUNG, ...tayMieng(4, 0), aB: -18, fB: 30, torso: 4 },
  hit: { ...DUNG, tL: -42, kL: 4, tR: 40, kR: 4, ...tayMieng(-15, 5), aB: -58, fB: 6, torso: -15, head: -14, dip: -4 }, // hít sâu: ngực ưỡn, vai nhấc
  het: { ...DUNG, tL: -70, kL: 24, tR: 70, kR: 2, ...tayMieng(17, 0), aB: -72, fB: -36, torso: 17, head: 2, dip: 3 },
  loaXuong: { ...DUNG, tL: -36, kL: 0, tR: 40, kR: 8, aF: 26, fF: 62, sa: 90, aB: -26, fB: 18, torso: 5, head: 6 },
  // nhẫn
  tuLuc: { ...DUNG, ...twoHands({ ...LOW, torso: 4 }, 24, 62, 6), torso: 4, head: 2 },
  nen: { ...DUNG, ...twoHands({ tL: -72, kL: 36, tR: 78, kR: -2, torso: -6 }, -6, 54, 4), tL: -72, kL: 36, tR: 78, kR: -2, torso: -6, head: 8 },
  ban: { ...DUNG, ...LUNGE, torso: 24, head: -8, aF: 86, fF: 92, aB: 70, fB: 88 },
  thuTay: { ...DUNG, tL: -34, kL: 0, tR: 38, kR: 8, torso: 3, head: 4, aF: 20, fF: 34, aB: -20, fB: 20 }
};
function tayMieng(torso, len) { const q = twoHands({ ...LOW, torso }, 21 + torso * .55, 79 + len, 0); return { aF: q.aF, fF: q.fF, sa: 90, free: 1 }; }
/* mọi đổi dáng đều đi qua đây: khớp đuổi theo dáng đích, v càng lớn càng dứt khoát; không bao giờ gán thẳng nên không nhảy dáng */
function dang(P, v) { me.pose = { ...mix({ ...DUNG, ...me.pose }, P, v), noSword: 1, still: 0 }; }
/* bàn tay trước và góc vũ khí của DKDZ (toạ độ sân) */
const tayCam = () => { const s = swordAt(me); return [s.hand.x, s.hand.y]; };
const gocMon = () => (90 - (me.pose.sa ?? 90) + (me.pose.rot || 0)) * R;
function veCam(u) { // vũ khí luôn vẽ từ đúng bàn tay của khung này
  if (!u.cam_) return; const [x, y] = tayCam(), n = MON[u.mon]; if (n === 'dao') veMon(g, n, x, y, 1, gocMon(), { lat: me.face < 0, up: u.up }); else if (n === 'loa') veMon(g, n, x, y, .95, u.gocLoa || 0, { lat: me.face < 0 }); else { veMon(g, n, x + me.face * 3, y - 2, .42, 0, { tam: 1 }); lr(q => { const t = ST(), z = 5 + Math.sin(t / 5) * 2; for (const a of [0, 1.57]) cutLine(q, x + me.face * 3, y - 5, z * 3, 2, a + t * .02, '#e2c8ff'); }); }
}

/* ---------- địch thật (không qua lớp đại diện của trọng tài), để diễn đúng kịch bản với mọi nhân vật ---------- */
const dichThat = () => coSan() ? SIDES[1 - SIDE].me() : dm;
const dichIm = () => { if (coSan() && SIDES[1 - SIDE].say) SIDES[1 - SIDE].say(''); };
const veDich = (u, tint) => { const e = u.dich; if (e.an) return; g.save(); g.translate(0, e.dy + lechDat(dm.x) * u.map - (e.san || 0)); (dm.drawHere ? dm.drawHere(tint) : dm.draw(tint)); g.restore(); };
/* trừ máu. Nhát giữa chừng mà đủ giết thì để dành cho nhát cuối, để địch không gục khi cảnh chưa xong */
function danh(u, d, cuoi) {
  const E = u.E, an = E.an; if (!cuoi && E.hp <= d * 2.2) { u.no += d; return; } const q = QUIET, n0 = fx.length; QUIET = 1; hurt(u.a, [cuoi ? d + u.no : d, 9999, 0, cuoi ? 'down' : 0, 1]); QUIET = q; stop = 0; me.landed = 1; if (d < 40) fx.length = Math.min(fx.length, n0); /* nhát nhỏ không hiện số, khỏi đè nhau */ E.hurtT = 0; E.slide = 0; E.vy = E.alt = 0;
  if (cuoi) { u.no = 0; u.chet = E.hp <= 0; } if (E.an !== 'hit') E.play('hit'); if (E.set().hit) for (let i = 0; i < 3; i++) dm.step(); E.alt = E.vy = 0;
}
const giatDich = u => { if (u.E.an !== 'hit') u.E.play('hit'); u.E.t = Math.min(u.E.t, 4); dm.step(); if (u.E.an !== 'hit') u.E.play('hit'); u.E.alt = u.E.vy = 0; };
const giat = (u, r) => { u.rung = Math.max(u.rung, r); };
const nhin = (u, x, y, z, v = .1) => { u.may = [x, y, z, v]; };

/* ---------- ba vũ khí. Mỗi khối: vao() lúc bắt đầu, buoc(u, k) mỗi khung, sau(u, k) vẽ sau lưng hai người, truoc(u, k) vẽ trước mặt; dai: số khung ---------- */
const MAUCHEM = [['#ffffff', '#e2c8ff', '#9d5cff', '#3a1478'], ['#ffffff', '#ffd0f4', '#e05cd0', '#5a1060']]; // lõi, sáng, thân, viền; bộ thứ hai cho nhát nhấn
/* một vệt chém: lưỡi liềm dày đuổi theo mũi đao, đầu bén đuôi thon, bên trong có sọc gió. n: khung thứ mấy, L: sống bao lâu */
function vetChem(q, v, n, L) {
  const dau = ease(Math.min(1, (n + 1) / 4)), duoi = ease(clamp((n - 2) / (L - 3), 0, 1)), a0 = -1.62 + duoi * 2.9, a1 = -1.62 + dau * 3.24, M = v.mau; if (a1 - a0 < .05) return; q.save(); q.translate(v.x, v.y); q.rotate(v.a); q.scale(v.lat, .5);
  for (const [i, w, r] of [[3, 1.28, 1.05], [2, 1, 1], [1, .6, .985], [0, .28, .97]]) { const P = [], N = 22, R0 = v.r * r, B = v.day * w * (1 - duoi) ** .75; for (let j = 0; j <= N; j++) { const a = lerp(a0, a1, j / N); P.push([Math.sin(a) * R0, -Math.cos(a) * R0]); } for (let j = N; j >= 0; j--) { const m = j / N, a = lerp(a0, a1, m), b = B * Math.sin(Math.min(1, m * 1.18) * 3.0) ** .8 * (.35 + m * .65); P.push([Math.sin(a) * (R0 - b), -Math.cos(a) * (R0 - b)]); } poly(q, P, M[i]); }
  q.restore();
}
/* vệt chém xé: viền ngoài trắng dày, thân tím, mép trong rách thành ngọn quét ngược chiều chém. a0 -> a1: góc đầu, cuối (0: phía trước, âm: lên trên); dau: lưỡi đã đi tới đâu; xe: đang tan bao nhiêu (rách từ đuôi) */
function vetXe(q, x, y, f, v) {
  const { rx, ry, a0, a1, day, dau, xe, h } = v, s0 = xe ** 1.25 * .82, S1 = dau; if (S1 - s0 < .03) return;
  const P = (s, r) => { const a = lerp(a0, a1, s); return [x + f * Math.cos(a) * (rx - r), y + Math.sin(a) * (ry - r * ry / rx)]; }, be = s => { const u = clamp((s - s0) / (S1 - s0), 0, 1); return day * Math.sin(Math.PI * Math.min(1, u ** .8 * 1.02)) ** .75 * (1 - xe * .72); };
  const lop = (c, ngoai, trong, n = 34) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, S1, i / n), w = be(s); A.push(P(s, ngoai * w)); B.unshift(P(s, trong * w)); } poly(q, [...A, ...B], c); };
  const ngon = (i, c, goc, dai, w) => { const s = lerp(s0, S1, .16 + i * .8), W_ = be(s), D_n = dai * (.6 + noise(h + i * 31)), A = [], B = []; for (let j = 0; j <= 10; j++) { const u = j / 10, t = Math.max(s0, s - D_n * u), r = goc * W_ + W_ * .3 * u * (1 - u) + W_ * .16 * u, day_ = Math.min(1, u * 3.2) * (1 - u) ** .8; A.push(P(t, r - w * W_ * day_ * .5)); B.unshift(P(t, r + w * W_ * day_ * .5)); } poly(q, [...A, ...B], c); };
  lop('#2a0f5c', -.06, 1.06); for (let i = 0; i < 9; i++) ngon(i / 9, '#2a0f5c', 1.02, .2, .5);
  lop('#9a5cf6', 0, .94); for (let i = 0; i < 9; i++) ngon(i / 9 + .02, '#9a5cf6', .98, .18, .34);
  lop('#ffffff', .03, .44 * (1 - xe * .7)); for (let i = 0; i < 10; i++) ngon(i / 10, '#ffffff', .46 * (1 - xe * .6), .17, .2);
  if (xe > .05) { q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) { const s = lerp(s0, S1, noise(h + i * 7)), W_ = be(s), r = W_ * noise(h + i * 13), d = .05 + xe * .16, w = W_ * xe * .34; poly(q, [P(s + d * .35, r), P(s, r - w), P(s - d, r + w * .4), P(s, r + w)], '#000'); } q.globalCompositeOperation = 'source-over'; } // rách thành khe nhọn, xoá hẳn chứ không tô đen
}
/* chớp trúng đòn: 3 khung cục sáng trắng, rồi tia vàng bung ra, rồi vụn lửa văng */
function chopLua(q, x, y, n, s, h) {
  if (n < 0 || n > 20) return; const sao = (r, r1, k, c, g0) => { const A = []; for (let i = 0; i < k * 2; i++) { const a = g0 + i * Math.PI / k, d = i % 2 ? r1 : r * (.6 + noise(h + i * 3) * .65); A.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } poly(q, A, c); };
  if (n < 8) { const z = Math.min(1, (n + 1.4) / 3), m = n < 3 ? 1 : 1 - (n - 3) / 5; sao(86 * s * z, 20 * s * m + 2, 11, '#d8641c', h); sao(70 * s * z, 17 * s * m + 2, 11, '#ffc24a', h); sao(46 * s * z * m, 15 * s * m, 9, '#ffffff', h + .3); }
  for (let i = 0; i < 22; i++) { const a = noise(h + i) * 6.284, v = (5 + noise(h + i * 5) * 9) * s, d = 16 * s + v * n * (1 - n * .018), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .85 + n * n * .1, L = Math.max(0, 17 * s * (1 - n / (11 + noise(h + i * 9) * 9))); if (n > 1 && L > 1) cutLine(q, X, Y, L, 1.7 * s, a, n < 6 ? '#fff0b0' : n < 12 ? '#ffb43c' : '#c8501c'); }
}
/* dáng địch khi trúng đòn (trung-don.js đổi ra khớp của từng người): T thân, H đầu, âm là ngửa ra sau */
const DAU = { gap: { T: 38, H: 20, aF: 66, fF: 84, aB: 50, fB: 74, c: .5, dx: -8 }, ngua: { T: -38, H: -26, aF: 92, fF: 74, aB: -52, fB: -4, c: .3, s: 20 }, xoan: { T: -22, H: 22, aF: 30, fF: 96, aB: -80, fB: -44, c: .35, s: 12 }, bat: { T: -42, H: -24, aF: 118, fF: 96, aB: 96, fB: 70, tL: 30, kL: -20, tR: 62, kR: 8 } };
const dau = (u, n, v = .5) => { u.E.ep = DAU[n]; u.E.epT = 3; u.E.epV = v; };
const RAY = { a0: 2.75, a1: -2.65, rx: 132, ry: 112, day: 62, h: 4 }, BO = { a0: -2.7, a1: 2.5, rx: 164, ry: 132, day: 84, h: 19 };
/* ---------- SONG ĐAO: DEEKAY hất, DKDZ hứng. Mọi vị trí tính từ chỗ địch đứng (x: theo hướng f, y: cao hơn đất), theo giờ cảnh s ----------
 * Người bay theo trọng lực: HÔNG đi đúng đường parabol, chân co duỗi quanh hông chứ không kéo hông theo. Khớp chạy bằng lò xo: thân, đùi đi trước, cẳng tay và đao trễ theo.
 * s 0 thu người · 14 đạp đất · 34 chém ngược · 52 đáp lên tay DEEKAY · 60 được hất lên · 63..82 lộn một vòng · 98 chém chéo nhau · 130 cùng bổ xuống */
const SG = 1.0, G_ = .5; // G_: trọng lực (px mỗi khung mỗi khung)
const DANH = [[20, 'dk', 2.5], [34, 'kh', -1.1], [44, 'dk', .6], [68, 'kh', -.9], [74, 'dk', -2.3], [80, 'kh', .5]], CHEO = 98, DAP = 130; // [giờ, ai đánh, góc vệt chém]
const GIO_ = (() => { const L = []; let s = 0; const nhip = v => { const d = DANH.find(q => v >= q[0] && v < q[0] + .5); if (d) return .14; if (v >= 84 && v < 95) return .42; if (v >= 101 && v < 102.2) return .1; return 1; }; while (s < DAP) { const d = nhip(s); L.push([s, d]); s += d; } L.push([DAP, 1]); return L; })();
/* đường qua các mốc [giờ, giá trị], trơn ở mọi mốc */
const quaM = (K, t, i1 = 1) => { const n = K.length; if (t <= K[0][0]) return K[0][i1]; if (t >= K[n - 1][0]) return K[n - 1][i1]; let i = 0; while (K[i + 1][0] < t) i++; const [a, b] = [K[i][0], K[i + 1][0]], x = K[i][i1], y = K[i + 1][i1], h = b - a, doc = k => k <= 0 || k >= n - 1 ? 0 : (K[k + 1][i1] - K[k - 1][i1]) / (K[k + 1][0] - K[k - 1][0]), u = (t - a) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * doc(i) + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * doc(i + 1); };
/* địch: giữa hai cú đánh là một cung rơi tự do, bị đánh mới đổi hướng. [giờ, x, y, góc xoay] */
const DICH = [[0, 34, 0, 0], [20, 60, 128, .5], [34, 8, 138, -.25], [44, 26, 178, .3], [68, 0, 176, -5.9], [74, 12, 196, -6.5], [80, -4, 206, -6.5], [98, 0, 214, -7.3], [104, 0, 214, -7.2], [130, 0, 0, -7.5]];
const dichO = s => { let i = 0; while (i < DICH.length - 2 && DICH[i + 1][0] <= s) i++; const A = DICH[i], B = DICH[i + 1], T_ = B[0] - A[0], u = clamp((s - A[0]) / T_, 0, 1), roi = i === DICH.length - 2; return [lerp(A[1], B[1], u), roi ? lerp(A[2], B[2], u * u * u) : lerp(A[2], B[2], u) + .19 * T_ * T_ * u * (1 - u), lerp(A[3], B[3], i === 3 ? u : ease(u))]; };
/* hông DKDZ khi bay: đạp ở (t0, x0, y0), phải tới (t1, x1, y1) */
const cung = (t0, x0, y0, t1, x1, y1, g0 = G_) => { const T_ = t1 - t0, vy = (y1 - y0) / T_ + g0 * T_ / 2; return s => { const t = s - t0; return [lerp(x0, x1, t / T_), y0 + vy * t - g0 * t * t / 2]; }; };
const TREO = s => [-84 - (s - 84) * .5, 306 - (s - 84) ** 2 * .05], LUOT = s => { const u = clamp((s - 96) / 5, 0, 1), e = u * u * (3 - 2 * u); return [lerp(-90, 116, e), lerp(299, 250, e)]; }, BAY3 = cung(103, 116, 250, 116, 98, 276, .55);
const CHAN_ = { duoi: { tL: -10, kL: -16, tR: 8, kR: 2, fL: 46, fR: 40 }, co: { tL: 56, kL: -62, tR: 92, kR: -14, fL: 24, fR: 14 }, sai: { tL: -30, kL: -62, tR: 54, kR: -6, fL: 34, fR: 12 }, don: { tL: 22, kL: -12, tR: 40, kR: 6, fL: -6, fR: -10 }, ngoi: { tL: 58, kL: -44, tR: 78, kR: -36, fL: 0, fR: 0 } };
const BAYD = { ...DUNG, flip: 0, air: 1, muot: 1 };
/* dáng đích của DKDZ: [từ giờ nào, dáng, độ nhanh] */
const DANG_ = [
  [0, { ...D_.hat2, muot: 1 }, 1], // còn đà cú hất
  [3, { ...DUNG, muot: 1, flip: 0, ...CHAN_.ngoi, torso: 40, head: -26, aF: -14, fF: 18, sa: 76, aB: -78, fB: -58 }, 1.25], // ngồi nhún, tay không vung ra sau lấy đà
  [12, { ...BAYD, ...CHAN_.duoi, torso: 12, head: -20, aF: 16, fF: 34, sa: 20, aB: 96, fB: 128 }, 1.7], // đạp duỗi hết chân, tay vung lên kéo người
  [18, { ...BAYD, ...CHAN_.co, torso: 22, head: -20, yaw: 40, aF: -52, fF: -18, sa: -66, aB: 62, fB: 96 }, 1.3], // co gối, xoay vai lấy đà
  [32.4, { ...BAYD, ...CHAN_.sai, torso: -14, head: -4, yaw: -40, aF: 134, fF: 150, sa: 168, aB: -58, fB: -26 }, 2.3], // chém ngược, chân duỗi trả lực
  [38, { ...BAYD, ...CHAN_.co, torso: 18, head: 6, aF: 70, fF: 96, sa: 120, aB: 40, fB: 84 }, 1.2],
  [44, { ...BAYD, ...CHAN_.don, torso: 8, head: 14, aF: 48, fF: 70, sa: 96, aB: -66, fB: -40 }, 1], // vươn chân tìm chỗ đáp
  [51, { ...DUNG, muot: 1, flip: 0, ...CHAN_.ngoi, torso: 38, head: -24, aF: -52, fF: -26, sa: -46, aB: -70, fB: -50 }, 1.35], // đáp: gối nuốt lực
  [58.7, { ...BAYD, ...CHAN_.duoi, torso: 10, head: -22, aF: 30, fF: 60, sa: 60, aB: 110, fB: 140 }, 1.9], // được hất, duỗi thẳng
  [62.5, { ...BAYD, ...CHAN_.co, torso: 24, head: -8, aF: 84, fF: 92, sa: 94, aB: 44, fB: 100 }, 1.8], // ôm gối lộn ngược ra sau, đao vươn thẳng nên quét trọn vòng
  [82, { ...BAYD, tL: 30, kL: -66, tR: 84, kR: -4, fL: 30, fR: 10, torso: -10, head: 0, aF: 150, fF: 180, sa: 200, aB: 120, fB: 160 }, 1.3], // bung người, giơ đao
  [88, { ...BAYD, ...CHAN_.sai, torso: -22, head: 6, yaw: -24, aF: 166, fF: 200, sa: 232, aB: 150, fB: 194 }, 1.3], // căng hết như dây cung
  [95, { ...BAYD, tL: -46, kL: -58, tR: 60, kR: 10, fL: 40, fR: 6, torso: 36, head: -18, aF: 58, fF: 52, sa: 40, aB: -62, fB: -44 }, 2.6], // lao chéo qua
  [103, { ...BAYD, ...CHAN_.co, torso: 6, head: 4, aF: 120, fF: 150, sa: 178, aB: 96, fB: 140 }, .9],
  [112, { ...BAYD, ...CHAN_.sai, torso: -20, head: 8, aF: 160, fF: 196, sa: 218, aB: 146, fB: 188 }, 1.1], // ưỡn hết cỡ trước khi bổ
  [122, { ...BAYD, ...CHAN_.don, torso: 30, head: -10, aF: 78, fF: 74, sa: 82, aB: 60, fB: 66 }, 2],
  [128, { ...DUNG, muot: 1, tL: -66, kL: 30, tR: 76, kR: -22, torso: 42, head: -24, aF: 46, fF: 42, sa: 56, aB: 32, fB: 38 }, 2.2]];
/* lò xo từng khớp: [tần số, độ tắt]. Gần hông nhanh và chắc, càng ra ngọn càng trễ */
const XO = { torso: [4.6, .82], yaw: [4.4, .8], tL: [4.8, .8], tR: [4.8, .8], kL: [4.2, .72], kR: [4.2, .72], aF: [4.4, .74], aB: [4, .7], fF: [3.9, .68], fB: [3.5, .64], sa: [3.8, .72], head: [3.3, .7], fL: [3.4, .7], fR: [3.4, .7] };
function khopXo(u, P, m, dt) { const p = { ...DUNG, yaw: 0, fL: 0, fR: 0, ...me.pose }, V = u.vk || (u.vk = {}), q = { ...p, ...P }; for (const k in XO) { let x = p[k] ?? 0, v = V[k] || 0; const w = XO[k][0] * m * .1047, d = P[k] ?? 0, h = dt / 3; for (let i = 0; i < 3; i++) { v += ((d - x) * w * w - 2 * XO[k][1] * w * v) * h; x += v * h; } V[k] = v; q[k] = x; } q.mat = Math.abs(q.yaw) > 100 ? 2 : 0; me.pose = { ...q, noSword: 1, still: 0 }; if (me.alt < 70 && !q.rot) { const h = GY - tayCam()[1] - 5, m = Math.acos(clamp(h / 84, -1, 1)) / R, a = ((me.pose.sa + 180) % 360 + 360) % 360 - 180; if (h < 84 && Math.abs(a) < m) me.pose.sa += (a < 0 ? -m : m) - a; } } // mũi đao không thọc xuống sàn
const caoHong = () => hipUp({ ...IDLE, ...me.pose });

/* DEEKAY trong song đao: tay trước mọc thành lưỡi đao, tay sau để không, đỡ được người. [giờ, ngực x, ngực y, thân, hàm] */
const QUY = { x: [[4, 150], [14, 142], [20, 128], [26, 96], [34, 150], [44, 104], [50, 132], [60, 134], [68, 140], [74, 96], [80, 124], [92, 128], [96, 122], [101, -96]], y: [[4, 10], [14, 150], [20, 226], [26, 206], [34, 262], [44, 262], [50, 214], [55, 204], [60, 238], [68, 280], [74, 290], [80, 310], [92, 326], [96, 322], [101, 262]],
  than: [[4, 0], [14, -26], [20, 24], [26, 40], [34, -28], [44, 38], [50, 18], [55, 26], [60, -14], [68, -30], [74, 34], [80, 6], [92, -34], [96, -30], [101, 48]], ham: [[4, .3], [14, .9], [20, 1.1], [34, .5], [44, 1.1], [52, .3], [60, .9], [74, 1.1], [92, 1.15], [101, 1.1]],
  // tay đao: [giờ, x, y so với ngực (trước mặt, dưới là dương), hướng lưỡi (rad, 0 chỉ trước, dương chúc xuống)]
  dao: [[4, 30, 60, 1.4], [13, -34, -74, -2.5], [17, 30, -92, -1.4], [20, 74, -20, -.1], [23, 60, 46, 1.2], [28, 14, 66, 2.1], [34, -40, 10, 3.6], [39, -30, -76, 3.9], [42, 34, -90, 4.9], [44, 78, -30, 6.0], [47, 66, 40, 7.3], [54, -6, 60, 8.3], [62, -46, 30, 8.6], [69, -50, 40, 8.4], [72, 20, 66, 7.4], [74, 78, 4, 6.1], [77, 62, -66, 5], [84, -6, -98, 3.9], [94, -42, -78, 3.7], [97, 40, -76, 5.2], [99, 80, -4, 6.4], [101, 58, 52, 7.4], [104, 40, 60, 7.6]] };
const QUY2 = { x: [[106, -150], [116, -112], [122, -100], [130, -92]], y: [[106, 300], [116, 318], [122, 268], [130, 96]], than: [[106, 0], [116, -36], [124, 20], [130, 46]], ham: [[106, .4], [116, 1.1], [130, 1.15]], dao: [[106, 0, -20, -1], [114, -40, -88, -2.6], [120, -14, -98, -2], [125, 66, -50, -.6], [130, 74, 44, .8]] }; // sang bên kia, bổ xuống cùng DKDZ
const LUOI_ = (() => { // lưỡi xương của DEEKAY, gốc ở cổ tay, mũi hướng sang phải
  let P = null, H = {}; const ve = q => { const N = [[0, 15], [4, 8], [16, 5], [22, 0], [27, 7], [52, 5], [84, 8], [108, 15], [125, 27], [104, 27], [92, 32], [70, 30], [52, 27], [44, 33], [37, 26], [18, 25], [10, 29], [6, 23]]; poly(q, N, '#0d0618'); poly(q, [[3, 15], [8, 10], [24, 9], [52, 7], [84, 10], [106, 16], [120, 25], [96, 20], [60, 15], [20, 15]], '#5b4d78'); poly(q, [[4, 18], [20, 16], [60, 16], [96, 21], [121, 26], [102, 25.5], [92, 29.5], [70, 28], [50, 25], [44, 29], [38, 24], [16, 23]], '#cbbbe0'); poly(q, [[40, 23.6], [70, 26], [92, 28], [103, 25], [121, 26.4], [102, 27], [92, 31], [70, 29.4], [52, 26.4]], '#ffffff'); poly(q, [[22, 9], [22, 2], [25, 8]], '#cbbbe0'); for (let i = 0; i < 7; i++) { const x = 12 + i * 13; poly(q, [[x, 14], [x + 9, 12.6 + i * .5], [x + 12, 15 + i * .7], [x + 4, 15.6 + i * .4]], i % 2 ? '#b57bff' : '#7d45d8'); } };
  return (x, y, a, f, al = 1) => { if (!P) { const c = dieu(128, 36, ['#0d0618', '#2a2140', '#5b4d78', '#8f84a8', '#cbbbe0', '#ffffff', '#7d45d8', '#b57bff'], ve), d = new Uint32Array(c.getContext('2d').getImageData(0, 0, 128, 36).data.buffer.slice(0)); P = pix(128, 36, 4, 17, d); }
    const n = Math.round(a / .0698), k = ((n % 90) + 90) % 90; let c = H[k]; if (!c) { c = H[k] = document.createElement('canvas'); c.width = c.height = 260; const q = c.getContext('2d'), im = q.createImageData(260, 260), o = new Uint32Array(im.data.buffer), C = Math.cos(k * .0698), S = Math.sin(k * .0698); for (let j = 0; j < 260; j++) for (let i = 0; i < 260; i++) { const X = i - 130, Y = j - 130, p = Math.floor((X * C + Y * S + P.px + .5) * 4), t = Math.floor((-X * S + Y * C + P.py + .5) * 4); if (p >= 0 && t >= 0 && p < 512 && t < 144) o[j * 260 + i] = P.u[t * 512 + p]; } q.putImageData(im, 0, 0); }
    g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); g.drawImage(c, -130, -130); g.restore(); };
})();
const SPX = 1 / SPRK, BQ = { an: 'bong' };
function quyO(s) { const Q = s >= 105 ? QUY2 : QUY, lat = s >= 105 ? 1 : -1; return { Q, lat, x: quaM(Q.x, s), y: quaM(Q.y, s), al: s < 10 ? clamp((s - 4) / 6, 0, 1) : s >= 102 && s < 105 ? 1 - (s - 102) / 3 : s >= 105 && s < 111 ? (s - 105) / 6 : 1 }; }
function veQuy(u, s, k) { // lat: -1 quay mặt về phía DKDZ
  if (s < 4) return; const X = u.xE, f = u.f, o = quyO(s), fd = f * o.lat, cx = X + f * o.x, cy = GY - o.y, d = quaM(o.Q.dao, s + .8), dn = [1, 2, 3].map(i => quaM(o.Q.dao, s + .8, i)), xo = u.xq || (u.xq = { sw: 0, sv: 0, nd: 0, nv: 0, x: cx, y: cy, fd });
  if (u.kq !== k) { if (xo.fd !== fd) { Object.assign(xo, { sw: 0, sv: 0, nd: 0, nv: 0, x: cx, y: cy, fd }); BQ.dk = null; BQ.giu = null; } xo.sv = (xo.sv + (clamp((cx - xo.x) * fd * -1.1, -18, 18) - xo.sw) * .12) * .78; xo.sw += xo.sv; xo.nv = (xo.nv + (clamp((cy - xo.y) * -1.2, -14, 14) - xo.nd) * .12) * .78; xo.nd += xo.nv; xo.x = cx; xo.y = cy; u.kq = k; BQ.clk = k; }
  let tay = [-46, 46, 1.6]; if (s >= 46 && s < 66) { const v = Math.min(1, (s - 46) / 4) * (1 - clamp((s - 61) / 5, 0, 1)), p = tayDo(s), tx = (p[0] - o.x) * o.lat, ty = o.y - p[1]; tay = [lerp(-46, tx, v), lerp(46, ty, v), lerp(1.6, .1, v)]; }
  const S = SG, P = (x, y, a) => [(x / S - 7) * SPX, (y / S - 125) * SPX, 1, a], p = { ...HOV, still: 1, glow: 1, torso: quaM(o.Q.than, s), roar: clamp(quaM(o.Q.ham, s), 0, 1.15), sway: xo.sw, nod: xo.nd, t: [P(...tay), P(...dn)] };
  g.save(); g.translate(Math.round(cx + 7 * fd * S), Math.round(cy + 125 * S)); g.scale(fd * S, S); TAYDAO = 1; try { spiritPaint(g, p, 0, 0, o.al, BQ); } finally { TAYDAO = 0; } g.restore();
  const [hx, hy, ha] = BQ.tay[1], wx = hx - Math.cos(ha) * (DK.LH[1] - 2), wy = hy - Math.sin(ha) * (DK.LH[1] - 2), x0 = cx + 7 * fd * S + fd * S * wx, y0 = cy + 125 * S + S * wy; u.luoi = { x: x0, y: y0, a: ha, f: fd, mx: x0 + fd * Math.cos(ha) * 118, my: y0 + Math.sin(ha) * 118 }; LUOI_(x0, y0, ha, fd, o.al);
  const [px_, py_] = BQ.tay[0]; u.mu = [(cx + 7 * fd * S + fd * S * px_ - X) * f, GY - (cy + 125 * S + S * py_)];
}
const tayDo = s => [44, s < 52 ? 116 : s < 56 ? 116 - 14 * Math.sin((s - 52) / 4 * 1.57) : lerp(102, 132, ss((s - 55.5) / 6))]; // bàn tay đỡ: nhún theo người rồi hất
function songDao(u, k) {
  const X = u.xE, f = u.f, n = k - UL.dao.roc, xong = n >= GIO_.length, [s, dt] = GIO_[Math.min(n, GIO_.length - 1)], toe = (n, a, m, x, y) => { for (let i = 0; i < n; i++) { const g0 = a + (Math.random() - .5) * 1.1, v = m * (.35 + Math.random()); u.giot.push([x, y, Math.cos(g0) * v, Math.sin(g0) * v, 2 + Math.random() * 5, 0, i % 4]); } }, qua_ = t => s >= t && u.sTr < t;
  if (!n) { u.sTr = -1; u.vk = {}; u.day = 0; BQ.dk = null; me.pose = { ...me.pose, muot: 1 }; } u.s = s;
  if (!xong) {
    const D = DANG_.filter(d => s >= d[0]).pop(); khopXo(u, D[1], D[2], dt); const [dx, dy, go] = dichO(s); u.dich.dy = -dy; u.dich.lac = f * dx; u.dich.go = f * go; giatDich(u); const cx = X + f * dx, cy = GY - 74 - dy; u.tamDap = [cx, cy];
    // DKDZ: đất -> bay -> tay DEEKAY -> bay
    const hong = () => [(me.x - X) * f, me.alt + caoHong()]; if (qua_(14)) u.b1 = cung(s, ...hong(), 52, 44, 166); if (qua_(60)) u.b2 = cung(s, ...hong(), 84, -84, 306); // cú đạp bắt đầu từ đúng chỗ hông đang đứng
    let H = null, rot = 0; if (s < 14) { me.x += (X - f * 92 - me.x) * .2; me.alt = 0; me.face = f; } else if (s < 51.5) H = u.b1(s); else if (s < 60) { me.x += (X + f * 44 - me.x) * .5; me.alt = (u.mu ? tayDo(s)[1] : 116) + 3; } else if (s < 84) { H = u.b2(s); rot = -360 * clamp((s - 66) / 16, 0, 1); if (rot <= -360) rot = 0; } else if (s < 96) H = TREO(s); else if (s < 103) H = LUOT(s); else if (s < 116) H = BAY3(s); else { const v = (s - 116) / (DAP - 116); H = [lerp(98, 74, v), lerp(276, 42, v * v)]; }
    me.face = s < 103 ? f : -f; me.pose = { ...me.pose, rot };
    if (H) { me.x = X + f * H[0]; me.alt = Math.max(0, H[1] - caoHong()); }
    if (qua_(3)) keu('gong', .6, 1.4); if (qua_(14)) { keu('luot', 1); keu('gio', .9, .9); dust(me.x, GY, 14, 0, 10); crack(me.x, 0); giat(u, 8); } if (qua_(6)) { keu('khoi', .7); keu('gamquy', .7, 1.2); } if (qua_(52)) { keu('dap', .6, 1.2); giat(u, 5); } if (qua_(60)) { keu('vungto', 1, .8); keu('luot', 1, .9); giat(u, 12); toe(10, 1.57, 9, me.x, GY - me.alt); } if (qua_(84)) keu('gong', .8, 1.6);
    for (const [t, ai, a] of DANH) { if (qua_(t - 3)) keu('vungto', .6, ai === 'dk' ? .85 : 1.15); if (!qua_(t)) continue; const la = ai === 'dk', huong = la ? -f : me.face; danh(u, 20); u.vet.push({ k, a: a * (huong > 0 ? 1 : 1), lat: huong, mau: MAUCHEM[la ? 0 : 1], x: cx - huong * 26, y: cy, r: la ? 138 : 112, day: la ? 40 : 34 }); u.tia.push({ k, x: cx, y: cy, s: .6 }); u.dich.trang = 3; u.dap = .05; giat(u, 11); toe(12, huong > 0 ? 0 : 3.14, 12, cx, cy); tieng('dao'); keu(la ? 'chemto' : 'kiemkhi', .95, la ? .85 : 1.05); keu('xe', .5); }
    if (qua_(CHEO)) { danh(u, 40); u.muc = 7; u.gocMuc = -.5; u.dap = .16; giat(u, 34); for (const l of [1, -1]) u.vet.push({ k, a: .78 * l, lat: l * f, mau: MAUCHEM[l > 0 ? 1 : 0], x: cx, y: cy, r: 176, day: 58 }); u.tia.push({ k, x: cx, y: cy, s: 1.3 }); for (let i = 0; i < 6; i++) toe(8, i * 1.05, 15, cx, cy); keu('pha', 1); keu('chemto', 1); keu('n_kim', .9); keu('bum', .8, 1.2); tieng('dao'); }
    if (qua_(118)) { u.chot_ = { k: k + 4, x: X, y: GY - 104 }; keu('vungto', 1); tieng('dao'); keu('gamquy', .8); }
    dau(u, s < 20 ? 'ngua' : s < 34 ? 'xoan' : s < 44 ? 'ngua' : s < 68 ? 'bat' : s < 74 ? 'ngua' : s < 80 ? 'xoan' : s < 116 ? 'bat' : 'ngua', .4);
    if (s > 14 && n % 2 === 0) u.bong.push({ x: me.x, y: me.alt, f: me.face, p: me.pose, k: u.t }); u.toi += ((s > 84 && s < 98 ? .7 : .2) - u.toi) * .1; u.may_cao = 1;
    const z = s < 8 ? 1.3 : s < 84 ? 1.16 : s < 97 ? 1.3 : s < 104 ? 1.22 : 1.12, yy = s < 14 ? 270 : lerp(cy, GY - me.alt - 50, .4); nhin(u, X + f * lerp(dx, (me.x - X) * f, .35), s > 118 ? 262 : yy, z, s > 118 ? .16 : .1);
  } else {
    const m = n - GIO_.length; if (!m) { me.alt = 0; me.x = X + f * 74; u.dich.dy = u.dich.go = u.dich.lac = 0; danh(u, 140, 1); if (u.E.set().lose) { u.E.play('lose'); u.n = 0; u.daQuy = 1; } u.muc = 6; u.gocMuc = 1.57; giat(u, 46); u.dap = .22; for (const d of [0, 40, -40]) { crack(X + d, 1); dust(X + d * 1.5, GY, d ? 8 : 22, Math.sign(d), 12); } thud(X, GY - 40, 130, PAL.chu, {}); u.tia.push({ k, x: X, y: GY - 34, s: 1.5 }); keu('bum', 1, .8); keu('n_dat', 1); keu('chemto', 1, .8); keu('pha', .8, .8); for (let i = 0; i < 26; i++) u.giot.push([X + (noise(i) - .5) * 90, GY - 4, (noise(i + 4) - .5) * 14, -6 - noise(i + 9) * 11, 5 + noise(i + 2) * 9, 0, 9]); }
    if (u.daQuy) while (u.n < Math.min(27, (m + 1) * 4)) { buocDich(u); u.n++; } u.toi *= .92; me.alt = 0; me.face = -f; khopXo(u, m < 16 ? DANG_[DANG_.length - 1][1] : { ...D_.thuDao, muot: 1 }, m < 16 ? 1.3 : .6, 1); u.dich.nen = ease(clamp(m / 4, 0, 1)) * (1 - ease(clamp((m - 14) / 18, 0, 1))); nhin(u, X, 262, 1.24, .1); if (m === 30) keu('trakiem', .9); u.may_cao = m < 12 ? 1 : 0;
  }
  u.sTr = s;
}
const DAO = {
  dai: () => UL.dao.roc + GIO_.length + 46,
  vao(u) { u.s = 0; u.chot_ = null; u.may_cao = 0; u.x0 = me.x; u.xE = u.E.x; u.vet = []; u.day = 0; u.tia = []; u.ray = null; u.bong = []; u.treo = []; u.giot = []; u.roc = 0; u.lao = 0; u.soLao = clamp(Math.round(Math.abs(u.xE - me.x) / 38), 8, 18); }, // soLao: địch đứng xa thì lao nhiều khung hơn, không thành dịch chuyển
  buoc(u, k) {
    const C = UL.dao, f = u.f, X = u.xE, b = (n, v = .3) => { me.x += (n - me.x) * v; }; const de = () => u.bong.push({ x: me.x, y: me.alt, f: me.face, p: me.pose, k: u.t }); u.tamDap = [X, GY - 74 + u.dich.dy];
    const toe = (n, a, m, y = GY - 74) => { for (let i = 0; i < n; i++) { const g0 = a + (Math.random() - .5) * 1.1, v = m * (.35 + Math.random()); u.giot.push([X, y + u.dich.dy, Math.cos(g0) * v, Math.sin(g0) * v, 2 + Math.random() * 5, 0, i % 4]); } };
    if (k < C.da) { dang(D_.daHa, .17); b(u.x0 - f * 24, .1); u.toi = Math.min(1, k / 14) * .8; nhin(u, me.x + f * 70, 262, 1.34); if (k === 3) { keu('rutkiem', .9); } if (k === 12) tieng('dao'); if (k === C.da - 9) keu('gong', .6, 1.5); }
    else if (k < C.dam) { const n = u.lao++, z = Math.min(1, u.lao / u.soLao); u.k = u.lao < u.soLao ? C.da : C.dam; me.x = lerp(u.x0 - f * 24, X - f * 64, z * z * (3 - 2 * z)); dang(z < .7 ? D_.lao : D_.dam, z < .7 ? .5 : .75); de(); nhin(u, lerp(me.x, X, .5 + z * .5), 290, 1.5, .2); u.toi *= .8; if (!n) { keu('luot', 1); keu('gio', .9, .8); dust(me.x, GY, 12, -f, 10); crack(me.x, 0); } }
    else if (k < C.dam + C.dung) { const n = k - C.dam; if (!n) { me.x = X - f * 64; me.pose = { ...me.pose, ...D_.dam }; danh(u, 60); u.muc = 6; u.gocMuc = 0; giat(u, 30); u.dap = .16; tieng('dao'); keu('chemto', 1); keu('nang', 1); keu('n_kim', .8); } if (n === 7) { sparks(X, GY - 74, '#e2c8ff', 22); toe(26, f > 0 ? 0 : 3.14, 13); keu('xe', .7); } nhin(u, X, 306, 1.9, .5); } // khựng: hai người đứng im, khung mực rồi máu tím phụt ra sau lưng
    else if (k < C.roc) { // rút đao, thu người hết cỡ, vung đúng 3 khung, rồi đứng im ở dáng cuối: lực nằm ở chỗ dừng
      const n = k - C.dam - C.dung; giatDich(u);
      if (n < 6) { if (!n) { fx.length = 0; keu('keng', .6, .6); keu('gong', .5, 1.7); } dang(D_.hat1, .42); b(X - f * 104, .3); dau(u, 'gap', .4); nhin(u, X - f * 40, 300, 1.42, .14); }
      else { if (n === 6) { u.ray = { x: X - f * 92, y: GY - 84, k }; keu('vungto', 1); dust(me.x - f * 20, GY, 14, -f, 11); } b(X - f * 96, .5); u.day = n < 8 ? 0 : Math.min(34, (u.day || 0) + (34 - (u.day || 0)) * .35); dang(D_.hat2, n < 9 ? .62 : .3); if (n === 8) { danh(u, 36); u.dap = .14; u.nghieng = -f * .05; giat(u, 26); tieng('dao'); keu('chemto', 1, 1.1); keu('xe', 1); u.tia.push({ k, x: X + f * 6, y: GY - 88, s: .72 }); toe(30, -1.2 * f + (f < 0 ? 3.14 : 0), 16); } if (n >= 8) dau(u, 'ngua', .55); nhin(u, X - f * 44, 268, 1.36, .2); } }
    else songDao(u, k); // từ đây hai người cùng đánh
    if (u.dich.trang) u.dich.trang--; u.vet = u.vet.filter(v => k - v.k < 15); u.bong = u.bong.filter(v => u.t - v.k < 10);
    for (const p of u.giot) { p[0] += p[2]; p[1] += p[3]; p[2] *= .94; p[3] = p[3] * .97 + .55; p[5]++; } u.giot = u.giot.filter(p => p[5] < 34 && p[1] < GY + 6);
  },
  sau(u, k) { // vệt lớn vẽ sau lưng cả hai: không bao giờ che người trúng đòn
    if (u.ray && k - u.ray.k < 27) lr(q => { const n = k - u.ray.k; vetXe(q, u.ray.x, u.ray.y, u.f, { ...RAY, dau: Math.min(1, (n + 1) / 3), xe: clamp((n - 12) / 15, 0, 1) }); });
    if (u.chot_ && k - u.chot_.k < 27) lr(q => { const n = k - u.chot_.k; for (const l of [1, -1]) if (n >= 0) vetXe(q, u.xE - u.f * l * 62, GY - 98, u.f * l, { ...BO, day: l > 0 ? 70 : 56, dau: Math.min(1, (n + 1) / 7), xe: clamp((n - 12) / 15, 0, 1) }); }); // hai vầng đao bổ từ hai bên
    for (const b of u.bong) { const n = u.t - b.k, z = 1 - n / 10; if (n % 2 || !n) continue; bongMe(u, b, z * .34); }
    if (k >= UL.dao.roc) { const s = u.s ?? 0, m = k - UL.dao.roc - GIO_.length; if (m < 26) { g.save(); g.globalAlpha = m > 12 ? 1 - (m - 12) / 14 : 1; veQuy(u, s, k); g.restore(); } }
    if (k < UL.dao.da) lr(q => { const z = k / UL.dao.da; for (let i = 0; i < 16; i++) { const v = (k * .04 + noise(i)) % 1, x = me.x + (noise(i + 3) - .5) * 130, h = 16 + noise(i + 6) * 40; q.fillStyle = LILA[1 + i % 3]; q.fillRect(x, GY - v * 130, 2, h * z * (1 - v)); } }); }, // khí bốc quanh người lúc lấy đà
  truoc(u, k) {
    const C = UL.dao, X = u.xE, f = u.f, yE = GY - 74 + u.dich.dy; lr(q => {
      if (k < C.da && k > 8 && k < 22) { const [x, y] = tayCam(), z = (k - 8) / 14, a = gocMon(), L = 82 * z, gx = x + me.face * Math.cos(a) * L, gy = y + Math.sin(a) * L, w = Math.sin(z * 3.14); for (const t of [.4, 1.97]) cutLine(q, gx, gy, 34 * w, 4 * w, t, '#ffffff'); } // ánh thép chạy dọc lưỡi
      if (k >= C.da && k < C.dam) for (let i = 0; i < 22; i++) cutLine(q, me.x - f * (30 + noise(i + u.lao) * 260), GY - 10 - noise(i + 9) * 124, 80, 3.4, 0, LILA[i % 4]);
      if (k >= C.dam + 5 && k < C.dam + C.dung + 6) { const n = k - C.dam - 5, y = GY - 74, m = 1 - n / 14; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.284 + .2, l = (80 + noise(i) * 110) * (Math.abs(Math.cos(a)) * .8 + .4); cutLine(q, X + Math.cos(a) * (34 + n * 9), y + Math.sin(a) * (34 + n * 9), l * m, 7 * m, a, i % 2 ? '#b57bff' : '#ffffff'); } cutLine(q, X + f * 90, y, 260 * m, 9 * m, 0, '#ffffff'); }
      for (const v of u.vet) vetChem(q, v, k - v.k, 15);
      if (u.chot_) { const n = k - u.chot_.k; if (n >= 0 && n < 26) { const z = ease(Math.min(1, (n + 1) / 6)), al = 1 - clamp((n - 7) / 19, 0, 1); q.save(); q.translate(X - f * 56, GY - 104); q.scale(f, 1); q.restore();
          const m = n - 7; if (m >= 0) { const v = 1 - m / 19; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const no_ = noise(i * 3 + s + 7), x = X + s * (24 + i * 34 + no_ * 22 + m * 7), h = (104 - i * 11) * (.45 + no_ * .8) * Math.sin(Math.min(1, (m + 3) / 9) * 2.2) * v; if (h > 2) { poly(q, [[x - 13, GY + 4], [x + s * 15, GY - h], [x + 13, GY + 4]], '#43207f'); poly(q, [[x - 7, GY + 4], [x + s * 11, GY - h * .74], [x + 8, GY + 4]], '#b57bff'); } } cutLine(q, X, GY + 2, 440 * ease(Math.min(1, m / 6)), 8 * v, 0, '#ffffff'); } } } // vầng đao cuối và đất trồi hai bên
      for (const t of u.tia) chopLua(q, t.x, t.y, k - t.k, t.s, t.k % 9);
      for (const [x, y, vx, vy, z, n, c] of u.giot) { const v = 1 - n / 34, w = z * v + 1; q.fillStyle = c === 9 ? '#2c1454' : ['#ffffff', '#c98aff', '#8a3fe0', '#54189a'][c]; if (c === 9) { q.fillRect(x - w, y - w, w * 2, w * 2); q.fillStyle = '#6a3fae'; q.fillRect(x - w, y - w, w * 2, 2); } else cutLine(q, x, y, Math.hypot(vx, vy) * 1.5 + 2, w * .6, Math.atan2(vy, vx), q.fillStyle); }
    });
  }
};
function bongMe(u, b, al) { const s = [me.x, me.alt, me.face, me.pose]; me.x = b.x; me.alt = b.y; me.face = b.f; me.pose = b.p; me.draw('rgb(150,92,240)', al); g.globalAlpha = 1; [me.x, me.alt, me.face, me.pose] = s; }

const LOA = {
  dai: u => u.C.het,
  vao(u) { u.xE = u.E.x; u.tan = 0; u.hat = null; const C = UL.loa, toi = C.het_ + clamp(Math.round((Math.abs(u.xE - me.x) - 58) / C.nhanh), 3, 60); u.C = { ...C, toi, tan: toi + C.tan, het: toi + C.tan + C.thu }; },
  mieng: () => { const [x, y] = tayCam(); return [x + me.face * 26, y - 7]; },
  buoc(u, k) {
    const C = u.C, f = u.f, X = u.xE;
    if (k < C.dua) { dang(D_.loaLen, .2); u.gocLoa = lerp(u.gocLoa ?? .5, 0, .2); nhin(u, me.x + f * 30, 286, 1.42); if (k === 8) tieng('loa'); }
    else if (k < C.hit) { const z = (k - C.dua) / (C.hit - C.dua); dang(D_.hit, .07 + z * .08); u.gocLoa = lerp(u.gocLoa, -.16, .12); nhin(u, me.x + f * 14, 296, 1.42 + z * .3, .08); if (k === C.dua + 1) loaAm('hit', .75, me.x); if (k === C.hit - 9) im(70, 1.02, .06); } // hít: chậm rãi, người căng dần
    else if (k < C.het_) { // im bặt, chỉ còn giọng nói qua loa: mỗi tiếng một nhịp giật nhẹ, khung hình tối và siết dần
      if (k === C.noi) loaAm('noi', 1.5, me.x); const n = k >= C.di ? k - C.di : k - C.noi, nhan = n >= 0 ? Math.exp(-n / 9) : 0; dang(k < C.noi ? D_.hit : D_.het, k < C.noi ? .2 : .1 + nhan * .12); u.gocLoa = lerp(u.gocLoa, k < C.noi ? -.1 : (noise(k) - .5) * .09 * nhan, .3); u.toi = lerp(u.toi, .8, .08); if (n === 0) giat(u, 5); nhin(u, me.x + f * 24, 292, 1.72 + (k - C.hit) * .0035, .07); }
    else { if (k === C.het_) { u.loe = 5; giat(u, 44); u.toi = 0; loaAm('no', 1.25, me.x); loaAm('dk', 1.15, me.x); keu('gamquy', .8, 1.1); } dang(k < C.tan ? D_.het : D_.loaXuong, k < C.tan ? .5 : .1); if (k < C.tan) { u.gocLoa = lerp(u.gocLoa, 0, .4) + (noise(k) - .5) * .05; me.x -= f * Math.max(0, 1.6 - (k - C.het_) * .06); if (k < C.tan - 10) giat(u, 16); } else u.gocLoa = lerp(u.gocLoa, .55, .1); nhin(u, k < C.tan ? (me.x + X) / 2 : lerp(me.x, X, .5), 236, k < C.tan ? 1.02 : 1.12, .16);
      if (k > C.het_ && k < C.toi + 16 && (k - C.het_) % 4 === 1) { const x = me.x + f * (70 + (k - C.het_) * C.nhanh); if (x > -60 && x < 860) { crack(x, (k & 7) === 1 ? 1 : 0); dust(x, GY, 7, f, 11); if ((k & 7) === 1) debris(x, GY - 4, 4, '#4a3f5e'); } if ((k - C.het_) % 12 === 1) keu('n_dat', .7, 1, x); } }
    if (k === C.toi) { u.dich.snap = 1; u.cho = 0; danh(u, 60); giat(u, 26); loaAm('trung', 1.1, X); u.dich.chup = 1; } if (k === C.toi + 4) loaAm('tan', .5, X); if (k === C.toi + 14) { im(480, 2, 1.1); loaAm('u', .3); } if (k > C.toi && k < C.tan) { u.tan = (k - C.toi) / (C.tan - C.toi); if ((k - C.toi) % 6 === 0) danh(u, 16); } if (k === C.tan) { danh(u, 240 + Math.max(0, 96 - 16 * Math.floor((C.tan - C.toi - 1) / 6)), 1); u.tan = 1; } if (k > C.toi) u.dich.an = u.hat || (typeof stats !== 'undefined' && stats) ? 1 : 0;
  },
  sau(u, k) { if (k >= UL.loa.dua && k < UL.loa.noi) { const [x, y] = LOA.mieng(), z = (k - UL.loa.dua) / (UL.loa.noi - UL.loa.dua); lr(q => { for (let i = 0; i < 30; i++) { const v = (k * .045 + noise(i + 7)) % 1, a = (noise(i) - .5) * 2.1, d = (1 - v) * 230 + 14, dx = Math.cos(a) * d * me.face, dy = Math.sin(a) * d; cutLine(q, x + dx, y + dy, 12 + (1 - v) * 26, 2.4 * z + .6, Math.atan2(dy, dx), LILA[1 + i % 3]); } }); } }, // không khí bị hút vào miệng loa
  truoc(u, k) {
    const C = u.C, f = u.f, n = k - C.het_; if (k >= C.noi && n < 0) { const [x, y] = LOA.mieng(); lr(q => { for (const s of [C.noi + 3, C.di + 2]) for (let i = 0; i < 3; i++) { const m = k - s - i * 5; if (m < 0 || m > 20) continue; const e = m / 20; q.globalAlpha = (1 - e) * .8; q.strokeStyle = LILA[i % 2 ? 1 : 0]; q.lineWidth = 2.6 * (1 - e) + .8; q.beginPath(); q.ellipse(x + f * (4 + m * 3.4), y, 3 + m * .5, 8 + m * 1.9, 0, f > 0 ? -1.3 : 1.84, f > 0 ? 1.3 : 4.44); q.stroke(); } q.globalAlpha = 1; }); } /* gợn sóng nhỏ theo từng tiếng nói */ if (n >= 0 && n < 62) { const [x, y] = LOA.mieng(); lr(q => {
      for (let i = 0; i < 9; i++) { const m = n - i * 4.4; if (m < 0) continue; const X = x + f * m * C.nhanh, h = 34 + m * 7.2, al = clamp(1 - m / 58, 0, 1); if (al <= 0) continue; q.globalAlpha = al; for (const [c, w, d] of [['#43207f', 19, 7], ['#b57bff', 10, 2], ['#ffffff', 4, 0]]) { q.strokeStyle = c; q.lineWidth = w * al + 1; q.beginPath(); q.ellipse(X - f * d, y, 12 + m * .9, h, 0, f > 0 ? -1.5 : 1.64, f > 0 ? 1.5 : 4.64); q.stroke(); } } q.globalAlpha = 1;
      for (let i = 0; i < 34; i++) { const v = (n * .05 + noise(i)) % 1, X = x + f * (20 + v * 760), Y = y + (noise(i + 5) - .5) * (60 + v * 330); if (n < 54) cutLine(q, X, Y, 34 + v * 40, 2.6 * (1 - v) + 1, (Y - y) / 900 * f, LILA[i % 3]); }
      if (n < 7) for (const [r, c] of [[1.3, '#b57bff'], [.8, '#ffffff']]) dot2(q, x + f * 16, y, (34 - n * 4) * r, c); });
    }
    if (u.hat && u.tan < 1) veHat(u, u.tan, 0);
  },
  chu(u, k) { const n = k - UL.loa.het_; if (n >= 0 && n < 58) chuTo('CHẾT ĐI!', 400, 118, n, 58); }
};
/* khung mực: vài khung chỉ còn hai màu, người thành bóng đen, tia mực toé từ điểm chạm */
function khungMuc(u) { const [x, y] = u.tamDap || [400, 300], dao_ = u.muc % 4 < 2, A = dao_ ? '#0a0414' : '#f3eaff', B = dao_ ? '#f3eaff' : '#0a0414'; g.fillStyle = A; g.fillRect(-900, -600, 2600, 1500); lr(q => { gaiMuc(q, x, y, 64, 1100, 54, u.muc * 3, B); cutLine(q, x, y, 900, 7, u.gocMuc || 0, B); }); if (!u.dich.an) veDich(u, dao_ ? '#c89aff' : '#3a1070'); const p = me.pose; me.draw(B); me.pose = p; }
/* chữ hét: từng chữ cái đóng vào, viền dày, rung giảm dần */
function chuTo(s, X, Y, n, L) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const al = clamp((L - n) / 12, 0, 1); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; lr(q => { const r = 1 + Math.max(0, 5 - n) * .2; for (const [c, k] of [['#0d0618', 1.12], ['#43207f', 1]]) { const P = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.284, z = (i % 2 ? .74 : 1 + noise(i + (n >> 2)) * .25) * k * r; P.push([X + Math.cos(a) * 268 * z, Y + Math.sin(a) * 78 * z]); } poly(q, P, c); } }, al * .92);
  let w = 0; g.font = '900 86px "Segoe UI Black","Arial Black",Impact,system-ui,sans-serif'; const W0 = [...s].map(c => g.measureText(c).width * .94), T0 = W0.reduce((a, b) => a + b, 0), sc = Math.min(1, 440 / T0); [...s].forEach((c, i) => { const m = n - i * .7; if (m >= 0) { const z = 1 + Math.max(0, 6 - m) * .22, j = Math.max(1.6, 9 - m * .4); g.save(); g.translate(X + (w + W0[i] / 2 - T0 / 2) * sc + (noise(n * 3 + i) - .5) * j, Y + (i % 2 ? 5 : -5) + (noise(n * 5 + i + 9) - .5) * j); g.rotate((noise(i + 3) - .5) * .22); g.scale(sc * z, sc * z); g.lineWidth = 16; g.strokeStyle = '#0d0618'; g.strokeText(c, 0, 0); g.lineWidth = 6; g.strokeStyle = '#7d45d8'; g.strokeText(c, 0, 0); g.fillStyle = n < 4 ? '#e2c8ff' : '#ffffff'; g.fillText(c, 0, 0); g.restore(); } w += W0[i]; }); g.restore();
}
/* địch thành hạt pixel. chup: chép hình địch đúng cỡ sân; veHat(u, k, ve): k 0 nguyên hình, 1 tan hết; ve = 1 là đang tụ lại */
function chupDich(u) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(1, 0, 0, 1, 400 - Math.round(dm.x), 0); (dm.drawHere ? dm.drawHere() : dm.draw()); g.setTransform(1, 0, 0, 1, 0, 0); const d = g.getImageData(400 - 130, 412 - 236, 260, 240).data, P = []; g.clearRect(0, 0, W, H); g.restore(); // chụp trước khi vẽ nền nên khung hình lúc này còn trống
  for (let y = 1; y < 240; y += 3) for (let x = 1; x < 260; x += 3) { const i = (y * 260 + x) * 4; if (d[i + 3] > 110) P.push([x - 130, y - 236, `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`, noise(x * 7.3 + y * 3.1), noise(x * 1.7 + y * 9.7)]); } return P;
}
function veHat(u, k, ve) { const X = u.E.x, f = u.f, t = ST(); for (const [x, y, c, a, b] of u.hat) { const tr = ve ? a * .4 : clamp((x * f + 110) / 230, 0, 1) * .42 + a * .14, m = clamp((k - tr) / (ve ? .6 : .44), 0, 1), e = ve ? 1 - ease(1 - m) : m * m, s = 3 * (1 - m * .72); if (m >= 1 && !ve) continue; const dx = f * e * (120 + b * 210) + Math.sin(t / 9 + a * 20) * 8 * e, dy = -e * (30 + a * 130) + (b - .5) * 60 * e; g.globalAlpha = ve ? 1 - m * .75 : 1 - m * m; g.fillStyle = m > .06 && (a * 97 | 0) % 3 === 0 ? LILA[1 + (b * 3 | 0)] : c; g.fillRect(Math.round(X + x + dx), Math.round(GY + y + dy), Math.ceil(s), Math.ceil(s)); } g.globalAlpha = 1; }

/* lưỡi khí bốc ngược: ngọn nhọn, thân uốn, h cao, w rộng ở gốc */
function luoiKhi(q, x, y, w, h, t, sd, L) { for (const [c, k] of L) { const P = [], Q = [], n = 9; for (let i = 0; i <= n; i++) { const m = i / n, u = Math.sin(m * 5 - t * .34 + sd * 7) * w * .5 * m, b = w * k * (1 - m) ** .7 * (.75 + noise(sd * 9 + i + (t >> 2)) * .45); P.push([x + u - b, y - h * m * (k * .3 + .7)]); Q.push([x + u + b, y - h * m * (k * .3 + .7)]); } poly(q, P.concat(Q.reverse()), c); } }
/* sóng dội: vành răng cưa dày, không phải vòng tròn đều */
function songDoi(q, x, y, R1, day, sd, c, det = 1) { if (R1 < 4 || day < .6) return; const N = 54, P = [], Q = []; for (let i = 0; i <= N; i++) { const a = i / N * 6.284, z = noise(i % N + sd * 13), o = R1 * (1 + (z - .5) * .1) + (i % 3 ? 0 : day * 1.4 * z), n = Math.max(1, R1 * (1 + (z - .5) * .06) - day * (.5 + z)); P.push([x + Math.cos(a) * o, y + Math.sin(a) * o * det]); Q.push([x + Math.cos(a) * n, y + Math.sin(a) * n * det]); } poly(q, P.concat(Q.reverse()), c); }
/* tia sét to: gãy khúc, có nhánh, gốc dày ngọn mảnh */
function setTo(q, x0, y0, x1, y1, sd, w) { const n = 9, L = []; for (let i = 0; i <= n; i++) { const m = i / n, e = Math.sin(m * 3.14) * 46; L.push([lerp(x0, x1, m) + (noise(sd + i * 3.7) - .5) * e * 1.6, lerp(y0, y1, m) + (noise(sd + i * 5.3 + 9) - .5) * e * .6]); } for (const [c, k] of [['#3a1478', 2.6], ['#9d5cff', 1.5], ['#ffffff', .6]]) { q.strokeStyle = c; q.lineJoin = 'miter'; for (let i = 0; i < n; i++) { q.lineWidth = w * k * (1 - i / n * .5); q.beginPath(); q.moveTo(...L[i]); q.lineTo(...L[i + 1]); q.stroke(); } for (const b of [3, 5]) { const [a, d] = L[b]; q.lineWidth = w * k * .5; q.beginPath(); q.moveTo(a, d); q.lineTo(a + (noise(sd + b) - .5) * 90, d + 26 + noise(sd + b + 2) * 34); q.stroke(); } } }
/* dải năng lượng xoắn ốc cuốn vào tâm: đuôi to ở ngoài, thon dần khi vào */
function xoan(q, x, y, g0, xa, w, t, c, k) { const P = [], Q = [], n = 16, dau = (t % 1), goc = u => g0 + u * 2.7, bk = u => 8 + xa * Math.pow(1 - u, 1.35); for (let i = 0; i <= n; i++) { const u = clamp(dau * 1.35 - .35 + i / n * .35, 0, 1), a = goc(u), r1 = bk(u), h = w * Math.sin(i / n * 3.14) * k; P.push([x + Math.cos(a) * (r1 + h), y + Math.sin(a) * (r1 + h) * .74]); Q.push([x + Math.cos(a) * (r1 - h), y + Math.sin(a) * (r1 - h) * .74]); } poly(q, P.concat(Q.reverse()), c); }
const daTim = (q, x, y, z, a) => { const P = [0, 1, 2, 3, 4].map(i => { const b = a + i * 1.257, d = z * (.75 + noise(i + z) * .5); return [x + Math.cos(b) * d, y + Math.sin(b) * d]; }); poly(q, P.map(([m, n]) => [m + (m - x) * .25, n + (n - y) * .25]), '#0c0519'); poly(q, P, '#3a2068'); poly(q, [P[3], P[4], [x, y]], '#7a50b8'); poly(q, [P[4], P[0], [x, y]], '#5a35a0'); };
const NHAN = {
  dai: () => UL.nhan.het,
  vao(u) { u.xE = u.E.x; u.x0 = me.x; u.nac = 0; u.nhay = 0; u.song = []; u.dk = null; },
  tam: u => [me.x + u.f * 104, GY - 188],
  luc: k => clamp((k - UL.nhan.tu) / (UL.nhan.nen - UL.nhan.tu), 0, 1),
  buoc(u, k) {
    const C = UL.nhan, f = u.f, X = u.xE, pw = NHAN.luc(k), T0 = NHAN.tam(u); u.tamDap = T0;
    if (k < C.ban) { const n = k >= C.nen; me.pose.dip = (me.pose.dip || 0) * .8 + (u.nhay || 0) * .12; dang(n ? D_.nen : { ...D_.tuLuc, torso: 4 + pw * 7 + (noise(k) - .5) * pw * 5, head: 2 - (u.nhay || 0) * 1.4, aF: D_.tuLuc.aF + (noise(k + 5) - .5) * pw * 9, aB: D_.tuLuc.aB + (noise(k + 8) - .5) * pw * 9 }, n ? .12 : .2); me.x = lerp(me.x, u.x0 - f * (pw * 22 + (n ? 16 : 0)), .1);
      nhin(u, me.x + f * (64 + pw * 14), 236, 1.1 + pw * .2 + (n ? .16 : 0), .07); u.toi += ((n ? 1 : .35 + pw * .5) - u.toi) * .06; if (k === 4) { loaAm('chuong', .55, me.x); keu('kiemkhi', .5, .7); } if (k === C.tu) loaAm('tich', .24, T0[0]); if (k > C.tu && !n) { giat(u, 1.5 + pw * pw * 15); if (u.nac > 1) { giatDich(u); u.dich.go = f * (.04 + pw * .12) + (noise(k) - .5) * pw * .05; u.dich.lac = (noise(k + 4) - .5) * pw * 7; } } if (n) { u.dich.go = (u.dich.go || 0) * .9; u.dich.lac = 0; }
      const i = C.nhip.indexOf(k); if (i >= 0) { u.nac = i + 1; u.nhay = 12; u.song.push({ k, r: 1 + i * .12 }); u.dap = .05 + i * .02; u.nghieng = (i % 2 ? 1 : -1) * (.01 + i * .005); u.set = { k, x: X + (noise(i * 3) - .5) * 420, s: i * 31 }; if (i === 6) { u.muc = 5; u.gocMuc = .3; } if (i > 2) keu('setto', .2 + i * .04, .8 + i * .05); giat(u, 14 + i * 5); loaAm('nhip', .2 + i * .03, T0[0], .8 + i * .075); keu('trong', .22 + i * .035, .75 + i * .06); if (i % 2) keu('zap', .35, .85 + i * .06); keu('n_dat', .15 + i * .035, 1 - i * .04); if (i > 1) { crack(me.x + (i % 2 ? 1 : -1) * (26 + i * 13), i > 4 ? 1 : 0); dust(me.x, GY, 5 + i, 0, 8); } }
      if (n) { u.rung = k < C.cam ? (C.cam - k) * .35 : 0; if (k === C.nen) { loaAm('ep', .34, T0[0]); u.dap = .1; } for (const [q, v] of [[C.nen + 5, .8], [C.nen + 10, 1], [C.nen + 15, 1.25]]) if (k === q) { keu('keng', .5, v); keu('go', .35, v); u.dap = .05; u.nhay = 6; } if (k === C.cam - 5) im(40, .22, .04); if (k === C.cam) loaAm('tia', .07, T0[0]); } }
    else if (k < C.tat) { const n = k - C.ban; if (!n) { u.muc = 6; u.gocMuc = 0; u.loe = 0; giat(u, 60); u.dap = .2; u.toi = 0; loaAm('phao', 1.15, me.x); keu('n_hu', .6); keu('gamquy', .7); } if (n === 6) u.loe = 5; dang(D_.ban, .5); me.x -= f * Math.max(0, 2.2 - n * .06); giat(u, 24); nhin(u, me.x + f * 250, 222, .84, .2); giatDich(u); u.dich.lac = (noise(k) - .5) * 12; u.dich.go = f * (.1 + noise(k + 3) * .06); u.dich.dy = lerp(u.dich.dy, -16, .1); if (n % 6 === 2) danh(u, 17); if (n % 9 === 4) { u.dap = .03; keu('n_hu', .3, .9 + n * .01); } }
    else { if (k === C.tat) { danh(u, 260, 1); loaAm('sap', 1.2, X); keu('n_dat', .7); crack(X, 1); dust(X, GY, 18, f, 12); u.dap = .1; } u.dich.lac = 0; u.dich.go = (u.dich.go || 0) * .8; u.dich.dy *= .7; if (k === C.tat + 15) { im(480, 2, 1.1); loaAm('u', .3); } dang(k < C.tat + 8 ? D_.ban : D_.thuTay, .13); nhin(u, (me.x + X) / 2, 250, 1.08, .06); }
    if (u.nhay) u.nhay--; u.song = u.song.filter(v => k - v.k < 26); u.quy = clamp(k < C.tat ? (k - 11) / 16 : 1 - (k - C.tat) / 16, 0, 1);
  },
  r(u, k) { const C = UL.nhan, co = u.nac / 7; if (k < C.nen) return 5 + ease(NHAN.luc(k)) * 16 + co * 58 + Math.sin(u.nhay / 12 * 3.14) * (10 + u.nac * 2.4) + (noise(k) - .5) * u.nac * 1.4; if (k < C.ban) return lerp(79, 6, ease(clamp((k - C.nen) / (C.cam - C.nen), 0, 1))); return Math.max(0, 44 - Math.max(0, k - C.tat) * 4); },
  sau(u, k) { // DEEKAY đứng sau DKDZ, hai tay ôm quả cầu
    const C = UL.nhan, f = u.f, [cx, cy] = NHAN.tam(u), S = 1.7, t = ST(), kick = k >= C.ban ? 1 : 0, pw = NHAN.luc(k), sq = clamp((k - C.nen) / (C.cam - C.nen), 0, 1), r = NHAN.r(u, k), bx = me.x - f * 40;
    if (!kick) lr(q => { // cột sáng dựng lên từ mặt đất, đá bị nhấc lên
      q.fillStyle = `rgba(5,1,14,${(.25 + pw * .5) * (1 - sq * .3)})`; q.fillRect(-900, -500, 2600, 1500); // cả thế giới tối lại, chỉ quả cầu sáng
      const nut = (u.nac + (u.nhay ? 1 - u.nhay / 12 : 1) - 1) / 7; if (nut > 0) for (let i = 0; i < 13; i++) { const s0 = i % 2 ? 1 : -1, xa = (90 + noise(i + 2) * 470) * nut, n = 7, L = []; let y = GY + 2; for (let j = 0; j <= n; j++) { L.push([me.x + s0 * xa * j / n, y]); y = GY + 2 + Math.abs(noise(i * 7 + j) - .3) * 40 * j / n; } for (const [c, w] of [['#05020a', 11], ['#7d45d8', 6], ['#e2c8ff', 2.4]]) { q.strokeStyle = c; for (let j = 0; j < n; j++) { q.lineWidth = w * (1 - j / n * .75) * (.6 + nut * .6); q.beginPath(); q.moveTo(...L[j]); q.lineTo(...L[j + 1]); q.stroke(); } } } // khe nứt sáng chạy khắp mặt đất
      for (let i = 0; i < 16; i++) { const on = clamp(u.nac - 1 - i * .28, 0, 1) * (1 - sq * .8); if (on <= 0) continue; const s0 = i % 2 ? 1 : -1, x = me.x + s0 * (44 + (i >> 1) * 42 + noise(i) * 16), h = (16 + noise(i + 3) * 34) * on + Math.sin(u.nhay / 12 * 3.14) * 9, w = 15 + noise(i + 6) * 12, ng = s0 * (8 + noise(i + 9) * 14); poly(q, [[x - w, GY + 8], [x - w * .7 + ng, GY - h], [x + w * .6 + ng, GY - h * .72], [x + w, GY + 8]], '#0c0519'); poly(q, [[x - w + 3, GY + 8], [x - w * .7 + ng + 2, GY - h + 3], [x + w * .1 + ng, GY - h * .84], [x + w * .1, GY + 8]], '#5a35a0'); poly(q, [[x + w * .1, GY + 8], [x + w * .1 + ng, GY - h * .84], [x + w * .6 + ng - 2, GY - h * .7], [x + w - 3, GY + 8]], '#2c1454'); } // tảng đất bị bẻ trồi lên
      if (u.nac > 3) { const m = clamp((u.nac - 3) / 3, 0, 1) * (1 - sq), w = (16 + 34 * m + u.nhay * 1.6) * m; for (const [z, c] of [[1.9, '#2a0f5c'], [1.3, '#5a2bb8'], [.8, '#b57bff'], [.36, '#ffffff']]) { const P = [], Q = [], n = 16; for (let i = 0; i <= n; i++) { const v = i / n, b = w * z * (1.5 - v * .9) * (.8 + noise(i * 3 - (t >> 1) + z * 7) * .4); P.push([cx - b, lerp(-420, cy, v)]); Q.push([cx + b, lerp(-420, cy, v)]); } poly(q, P.concat(Q.reverse()), c); } } // thác năng lượng đổ từ trời vào cầu
      for (let i = 0; i < 11; i++) { const m = clamp(u.nac - i * .3, 0, 1) * (1 - sq * .7); if (m <= 0) continue; const s0 = i / 10 * 2 - 1; luoiKhi(q, me.x - f * 14 + s0 * (66 + pw * 60), GY + 6, (13 + noise(i) * 9) * m, (90 + noise(i + 4) * 120 + pw * 130 + u.nhay * 4) * (1 - Math.abs(s0) * .45) * m, t | 0, i, [['#2a0f5c', 1.35], ['#6a35c8', .9], ['#b57bff', .45]]); } // khí bốc quanh DKDZ và DEEKAY
      for (let i = 0; i < 4 + u.nac * 4; i++) { const v = (t * (.006 + pw * .006) + noise(i + 5)) % 1, z = 4 + noise(i + 2) * 12, X = cx + (noise(i + 44) - .5) * 900, Y = GY + 14 - v * 400; daTim(q, lerp(X, cx, sq * .8), lerp(Y, cy, sq * .8), z * (1 - sq * .8) * Math.min(1, v * 8), t * .04 + i); }
      for (const v of u.song) { const n = (k - v.k) / 26; for (const [c, w] of [['#43207f', 40], ['#b57bff', 22], ['#ffffff', 9]]) songDoi(q, me.x, GY + 3, 40 + ease(n) * 520 * v.r, w * (1 - n), v.k, c, .12); } });
    if (u.quy > 0) { const q = nhap(), lx = (cx - bx) * f / S / SPRK, ly = (cy - GY) / S / SPRK, sp = (r / S + 13) / SPRK, run = kick ? 0 : pw * 1.6; q.translate(KH.x - 30, KH.h - 34); u.dk = u.dk || { t: 0, an: 'si', giu: [] }; u.dk.clk = u.t; const g0 = g; spiritPaint(q, { ...HOV, dat: 0, torso: kick ? 8 : -8 * sq + (noise(k) - .5) * run, t: kick ? [[lx + 2, ly - 16, 1, 0], [lx + 14, ly + 22, 1, 0]] : [[lx - sp * .9, ly - sp * .45, 1, 0], [lx + sp * .9, ly + sp * .45, 1, 0]], glow: 1, rage: pw > .4 || kick ? 1 : 0, roar: kick ? 1 : pw * .6 + u.nhay * .035 }, 0, 0, 1, u.dk); g = g0; tanHat(q, u.quy);
      g.save(); g.beginPath(); g.rect(-900, -600, 2600, GY + 606); g.clip(); g.imageSmoothingEnabled = false; g.translate(bx - f * (kick ? 26 : sq * 12), GY); g.scale(f * S, S); g.drawImage(khung, -(KH.x - 30), -(KH.h - 34)); g.restore(); if (u.quy < 1) buiTim(bx, GY - 50, S, u.quy); }
    if (!kick) lr(q => { const z = q.createRadialGradient(cx, cy, 6, cx, cy, 90 + r * 2.4); z.addColorStop(0, `rgba(190,120,255,${.25 + pw * .35})`); z.addColorStop(1, 'rgba(80,20,180,0)'); q.fillStyle = z; q.fillRect(cx - 420, cy - 420, 840, 840); if (u.nac && sq < 1) for (let i = 0; i < 4 + u.nac * 2; i++) { const xa = 170 + noise(i + 3) * 190, v = t * (.012 + pw * .015 + sq * .03) + noise(i), a = noise(i + 7) * 6.284; q.globalAlpha = .5 + pw * .3; xoan(q, cx, cy, a, xa, 2.5 + noise(i + 11) * 4 + u.nac * .5, v, [LILA[4], LILA[3], LILA[3], LILA[2]][i % 4], 1); xoan(q, cx, cy, a + .03, xa, 1 + u.nac * .15, v + .02, LILA[1], 1); } q.globalAlpha = 1; });
    if (!kick) NHAN.cau(u, k);
  },
  cau(u, k) { // quả cầu lúc tích lực: vẽ sau lưng hai người để không làm mờ mặt họ
    const C = UL.nhan, f = u.f, [cx, cy] = NHAN.tam(u), t = ST(), pw = NHAN.luc(k), sq = clamp((k - C.nen) / (C.cam - C.nen), 0, 1), r = NHAN.r(u, k);
    lr(q => {
      if (k < 22) { const [hx, hy] = tayCam(), z = ease(clamp((k - 4) / 14, 0, 1)); if (z > 0) for (let i = 0; i < 9; i++) { const v = Math.max(0, z - i * .05), s = 10 - i; q.fillStyle = i < 2 ? '#ffffff' : i % 2 ? LILA[1] : LILA[2]; q.fillRect(lerp(hx, cx, v) - s / 2, lerp(hy, cy, v) - Math.sin(v * 3.14) * 40 - s / 2, s, s); } } // tia sáng từ chiếc nhẫn bay lên thành quả cầu
      for (let i = 0; i < 24 + u.nac * 12; i++) { const v = (t * (.012 + pw * .012) + noise(i)) % 1, a = noise(i + 3) * 6.284 + v * 2.4, d = (1 - v) ** 1.2 * (170 + noise(i + 5) * 260) + r * .8, z = 1.5 + (1 - v) * 4.5; if (sq < .9) { q.fillStyle = LILA[i % 4]; q.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, z, z); } }
      if (k > 12) darkOrb(q, cx, cy, Math.max(3, r), t * (1 + pw), sq > .5 ? 1 : clamp((u.nac - 2) / 4, 0, 1));
      for (const v of u.song) { const n = (k - v.k) / 26, m = 1 - n; q.globalAlpha = m; for (const [c, w] of [['#5a2bb8', 17], ['#b57bff', 9], ['#ffffff', 3.5]]) songDoi(q, cx, cy, r * .9 + ease(n) * 300 * v.r, w * m * m * v.r, v.k + (k >> 1), c); } q.globalAlpha = 1; // mỗi nấc một cú dội
      if (u.nac > 1 && !sq) for (let i = 0; i < 12 + u.nac * 3; i++) { const a = i / (12 + u.nac * 3) * 6.284 + t * .012, L = (26 + noise(i + (k >> 1) * 3) * 62) * (.4 + pw) + u.nhay * 3, w = .07 + noise(i) * .06; poly(q, [[cx + Math.cos(a - w) * r * .96, cy + Math.sin(a - w) * r * .96], [cx + Math.cos(a) * (r + L), cy + Math.sin(a) * (r + L)], [cx + Math.cos(a + w) * r * .96, cy + Math.sin(a + w) * r * .96]], i % 3 ? '#b57bff' : '#ffffff'); } // gai năng lượng chọc ra từ vỏ cầu
      if (u.set && k - u.set.k < 11 && !sq) { const n = k - u.set.k, w = (5 + u.nac * 1.1) * (1 - n / 12); if (n % 4 !== 2) { setTo(q, cx, cy + r * .7, u.set.x, GY + 2, u.set.s + (n >> 2) * 5, w); if (u.nac > 3) setTo(q, cx, cy + r * .7, 2 * cx - u.set.x + 60, GY + 2, u.set.s + 50 + (n >> 2) * 5, w * .8); } for (let i = 0; i < 10; i++) { const a = -noise(i + u.set.s) * 3.14; cutLine(q, u.set.x + Math.cos(a) * n * 9, GY + Math.sin(a) * n * 7, 22, 4 * (1 - n / 11), a, i % 2 ? '#ffffff' : '#b57bff'); } } // sét to từ cầu giáng xuống đất
      if (u.nac > 2 && sq < .6) for (let i = 0; i < u.nac - 1; i++) if ((k + i * 3) % 7 < 4) { const a = noise(i + (k >> 2) * 7) * 6.284, L = r * 1.1 + 26 + noise(i + 3 + (k >> 2)) * 74; zap(q, cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8, cx + Math.cos(a) * L, cy + Math.sin(a) * L, i + (k >> 1), 3 + pw * 2, 13); } // điện ngắn quanh vỏ cầu
      if (k >= C.cam) { const n = (k - C.cam) / (C.ban - C.cam); dot2(q, cx, cy, 9 - n * 5, '#ffffff'); cutLine(q, cx, cy, 90 + n * 640, 3 + n * 3, 0, '#ffffff'); cutLine(q, cx, cy, 60 * (1 - n) + 14, 4, 1.57, '#e2c8ff'); } }); // im bặt: chỉ còn một điểm và một vạch ngang kéo dài
  },
  truoc(u, k) {
    const C = UL.nhan, f = u.f, [cx, cy] = NHAN.tam(u), t = ST(), pw = NHAN.luc(k), sq = clamp((k - C.nen) / (C.cam - C.nen), 0, 1), r = NHAN.r(u, k);
    if (k >= C.ban && k < C.het) { // chùm phóng thẳng từ hai tay DEEKAY, không còn quả cầu: loé một vạch, phình quá cỡ, gầm, dồn lên lần cuối rồi tắt về một vạch
      const n = k - C.ban, cuoi = clamp((k - C.tat + 9) / 9, 0, 1), dong = 1 - ease(clamp((k - C.tat) / 13, 0, 1)), mo = n < 2 ? .07 : 1 + .42 * Math.exp(-(n - 2) / 4.5) * Math.cos((n - 2) * .5), w = 150 * mo * dong * (1 + Math.sin(n * 1.7) * .035 + (k < C.tat ? cuoi * cuoi * .22 : .22)), L = n < 1 ? 900 : 1700; if (w < 1.2) return;
      const nm = v => { const a = Math.floor(v), b = v - a; return lerp(noise(a), noise(a + 1), b * b * (3 - 2 * b)); }, loe = x => .12 + .88 * (1 - Math.exp(-x / 78)) + .1 * x / 1700, phong = x => 1 + .11 * Math.max(0, Math.sin(x * .0125 - n * .62)) ** 3; // loe: miệng hẹp rồi toả; phong: các đợt phồng chạy dọc chùm
      const luoi = (x, sd, d) => { const v = (x - n * 46) / d + sd * 7.3, a = v - Math.floor(v); return a * a * (.45 + .55 * noise(Math.floor(v) * 3 + sd)); }, mep = (x, z, s0, tho) => w * z * loe(x) * phong(x) * s0 + s0 * tho * Math.min(1, x / 150) * dong * (luoi(x, s0 + z * 5, 260) + .32 * luoi(x, s0 * 3 + z * 9, 97)); // mép là các lưỡi lửa quét về phía trước
      lr(q => { q.save(); q.translate(cx - f * 6, cy + 12); q.scale(f, 1); const N = 100, thanh = (z, tho, c) => { const P = [[-14 * z, 0]]; for (let i = 0; i <= N; i++) { const x = i / N * L; const y = mep(x, z, -1, tho), d = -y - w * z * loe(x) * phong(x); P.push([x + d * 1.5, y]); } for (let i = N; i >= 0; i--) { const x = i / N * L; const y = mep(x, z, 1, tho), d = y - w * z * loe(x) * phong(x); P.push([x + d * 1.5, y]); } poly(q, P, c); };
        for (const [z, tho, c] of [[1.24, 58, '#12062a'], [1.13, 50, '#3a1478'], [1, 40, LILA[4]], [.85, 32, LILA[3]], [.68, 24, LILA[2]], [.52, 16, LILA[1]], [.39, 9, '#ffffff']]) thanh(z, tho, c);
        // dòng chảy: các sợi toả ra từ miệng chùm rồi chạy thẳng, sợi đứt quãng lao về phía trước
        for (let i = 0; i < 26; i++) { const v = (i / 25 - .5) * 2, x0 = ((noise(i + 31) * 1500 + n * (80 + noise(i) * 46)) % 1700) - 260, dai = 200 + noise(i + 9) * 340, P = [], Q = []; for (let j = 0; j <= 8; j++) { const m = j / 8, x = Math.max(0, x0 + dai * m), y = v * w * .98 * loe(x), h = (.8 + 3.6 * noise(i + 17)) * Math.sin(m * 3.14) * dong; P.push([x, y - h]); Q.push([x, y + h]); } poly(q, P.concat(Q.reverse()), Math.abs(v) < .42 ? LILA[1 + i % 2] : i % 2 ? '#ffffff' : '#43207f'); }
        for (let i = 0; i < 70; i++) { const x = (noise(i) * L + n * (62 + noise(i + 3) * 50)) % L, v = (noise(i + 5) - .5) * 2, y = v * w * 1.12 * loe(x), trong = Math.abs(v) < .4; cutLine(q, x, y, 70 + noise(i + 2) * 150, (1.4 + noise(i + 8) * 3.4) * dong, 0, trong ? LILA[1 + i % 2] : i % 3 ? '#ffffff' : '#2a0f5c'); } // vệt tốc độ: tối trên mép, sáng trong thân
        for (const s0 of [-1, 1]) for (let b = 0; b < 3; b++) if ((k + b) % 3) { let x = 60 + noise(b * 5 + (k >> 1) + s0) * 520, y = mep(x, 1.05, s0, 20); q.lineJoin = 'miter'; const P = [[x, y]]; for (let i = 0; i < 9; i++) { x += 34 + noise(i + k + b) * 34; P.push([x, mep(x, 1.05, s0, 20) + (noise(i * 3 + (k >> 1) * 7 + b) - .4) * 52 * s0]); } for (const [c, d] of [['#7d45d8', 7], ['#ffffff', 2.6]]) { q.strokeStyle = c; q.lineWidth = d * dong; q.beginPath(); P.forEach(([a, c2], i) => i ? q.lineTo(a, c2) : q.moveTo(a, c2)); q.stroke(); } } // sét bò dọc mép
        // miệng chùm: tia toé dẹt và các vành khí giật ngược, không có quả cầu
        for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 2.5 + (noise(i + k) - .5) * .16, d = (90 + noise(i * 3 + (k >> 1)) * 130) * Math.min(1, w / 120), z = .05 + noise(i + 4) * .03; poly(q, [[Math.cos(a - z) * 12, Math.sin(a - z) * 26], [Math.cos(a) * d, Math.sin(a) * d], [Math.cos(a + z) * 12, Math.sin(a + z) * 26]], i % 3 ? LILA[1] : '#ffffff'); }
        poly(q, [[-22, 0], [2, -30 * dong], [46, 0], [2, 30 * dong]], '#ffffff');
        for (let i = 0; i < 3; i++) { const m = ((n + i * 5) % 15) / 15; if (n < i * 5) continue; q.globalAlpha = 1 - m; for (const [c, d] of [['#5a2bb8', 13], ['#e2c8ff', 5]]) { q.strokeStyle = c; q.lineWidth = d * (1 - m) * dong + .5; q.beginPath(); q.ellipse(18 - m * 26, 0, 9 + m * 22, 34 + m * 165, 0, 0, 6.284); q.stroke(); } } q.globalAlpha = 1; q.restore();
        // mặt nước bị xẻ: hai bức tường nước bạt về sau, hắt sáng
        for (let i = 0; i < 26; i++) { const x = cx + f * (20 + (i * 58 + n * 21) % 1500), h = (20 + noise(i * 3 + (k >> 1)) * 62) * dong * Math.min(1, mo), b = 13 + noise(i + 2) * 12; poly(q, [[x - f * b, GY + 9], [x + f * (34 + h * .75), GY - h], [x + f * b, GY + 9]], ['#2a0f5c', LILA[3], LILA[1]][i % 3]); if (i % 3 === 0) { const v = (n * .07 + noise(i)) % 1, z = 9 * (1 - v); q.fillStyle = '#12062a'; q.fillRect(x + f * v * 190, GY - 20 - Math.sin(v * 3.14) * 90, z, z); } } });
      if (k < C.tat) { // địch ở giữa chùm: chùm bị rẽ đôi ở ngực, sau lưng là vệt tối
        const X = u.xE + (u.dich.lac || 0), Y = GY - 74 + (u.dich.dy || 0), P = d => { const R1 = [], R2 = []; for (let i = 0; i <= 16; i++) { const v = i / 16 * 2 - 1, a = v * 1.5, b = (9 + d) * (1 - v * v) ** .8, x = -Math.cos(a) * 46 + Math.abs(v) ** 3 * 66, y = Math.sin(a) * 88; R1.push([X + f * (x - b), Y + y]); R2.push([X + f * x, Y + y]); } return R1.concat(R2.reverse()); };
        lr(q => { for (let i = 0; i < 20; i++) { const v = i / 19 * 2 - 1, d = (150 + noise(i + (k >> 1) * 5) * 230) * (1 - v * v * .7), y = Y + 4 + v * 58; cutLine(q, X + f * d * .5, y, d * .5, 5.5 - Math.abs(v) * 2.5, 0, i % 3 ? '#1c0d38' : '#5a2bb8'); } }); // vệt khuất sau lưng: nhiều sợi tối dài ngắn khác nhau
        veDich(u, k % 6 < 3 ? '#0a0414' : '#3a1a68');
        lr(q => { poly(q, P(13 + noise(k) * 7), LILA[2]); poly(q, P(0), '#ffffff'); for (let i = 0; i < 16; i++) { const s0 = i % 2 ? 1 : -1, v = (n * .11 + noise(i)) % 1, a = .5 + v * .9; cutLine(q, X + f * (v * 190 - 30), Y + s0 * (62 + Math.sin(a) * 26 + v * 26), 46 * (1 - v) + 12, 4.5 * (1 - v) + .8, Math.atan2(s0 * .3, f), i % 3 ? '#ffffff' : LILA[1]); }
          for (let i = 0; i < 22; i++) { const v = (n * .08 + noise(i)) % 1, z = 13 * (1 - v); q.fillStyle = i % 2 ? '#0a0414' : '#7d45d8'; q.fillRect(X + f * v * 360, GY - 20 - noise(i + 6) * 110 - v * 40 * (noise(i + 3) - .3), z, z); } }); }
    }
  }
};
const MODUN = [DAO, LOA, NHAN];

/* ---------- cảnh ---------- */
function laNguoi() { if (!coSan() || typeof isHuman !== 'function') return !bot; return SIDE < 2 && isHuman(SIDE); }
function startUlt(a) {
  if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; const E = dichThat(); fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Tủ Đồ';
  ult = { kind: 'tu', khongDo: 1, t: 0, k: 0, pha: 'mo', a, f: me.face, E, mon: -1, chon: 1, het: 0, nguoi: laNguoi(), cam: { x: 400, y: 225, z: 1 }, may: null, rung: 0, lac: null, loe: 0, xam: 0, map: 1, no: 0, chet: 0, cam_: 0, n: 0, nghieng: 0, dap: 0, muc: 0, toi: 0, dich: { dy: 0, an: 0, lac: 0, san: E.san || 0, nen: 0 }, cy0: typeof CAMY !== 'undefined' && coSan() ? CAMY : 0, cyk: 1, alt0: E.alt || 0, sam: me.san || 0,
    phim(c) { if (ult !== this || this.pha !== 'chon' || this.het) return; if (c === 'A' || c === 'D') { const n = clamp(this.chon + (c === 'D' ? 1 : -1), 0, 2); if (n !== this.chon) { this.chon = n; this.doi = 8; keu('chon', .8, 1.1 + n * .1); } } else if (c === 'J') this.chot(this.chon); },
    chot(i) { this.mon = this.chon = i; this.het = this.k || 1; keu('chot', 1); tieng(MON[i]); this.loe = 3; } };
  dm.hurtT = 0; ult.dat = [me.x, 0]; me.alt = me.vy = 0;
}
const sang = (u, p) => { u.pha = p; u.k = 0; };
function ultStep() {
  if (ult.kind === 'void') return voidStep(); // Không: tuyệt kỹ dạng 1 (kiem.js)
  const u = ult, E = u.E, f = u.f; u.t++; const k = u.k++; u.rung *= .84; if (u.rung < .6) u.rung = 0; if (u.loe) u.loe--; if (u.muc) u.muc--; u.nghieng *= .8; u.dap *= .8; if (u.doi) u.doi--; E.hurtT = 0; me.hurtT = 0;
  if (u.pha === 'mo') { if (k === 1 && !imLang()) LOA_AM.nap();
    const C = UL.mo; if (k === 0) { keu('oan', .9); keu('tim', .9); u.rung = 0; } const z = ease(clamp(k / C.lan, 0, 1));
    dang({ ...(k < C.lan ? D_.an : D_.an2), grow: 1 - ease(clamp((k - 4) / 22, 0, 1)) }, k < C.lan ? .2 : .16); nhin(u, me.x, 268, 1.62 - .34 * ease(clamp((k - C.lan) / 50, 0, 1)), .11);
    if (k === C.lan) { keu('gong', 1); keu('n_hu', .9); u.loe = 3; giat(u, 22); } if (k > C.lan && k < C.phu) { giat(u, 5); if ((k - C.lan) % 16 === 4) keu('hut', .5, .7); } if (k === C.phu) keu('bum', .7, .8);
    u.lan = clamp((k - C.lan) / (C.phu - C.lan), 0, 1); u.map = 1 - ease(clamp((k - C.lan) / 30, 0, 1)); u.cyk = u.map;
    const r = ease(clamp(k / 24, 0, 1)); E.vy = 0; E.alt = u.alt0 * (1 - r) ** 1.4; u.dich.san = (u.dich.san || 0) * .86; if (k >= 24) E.alt = 0; if (k === 8 && E.an !== 'idle' && !(u.alt0 > 4)) E.play('idle'); if (k === 22 && E.an !== 'idle') E.play('idle'); dm.step(); E.alt = Math.max(0, u.alt0 * (1 - r) ** 1.4); E.vy = 0; if (Math.abs(me.x - E.x) > 20) E.face = me.x > E.x ? 1 : -1;
    if (k >= C.het) sang(u, 'tu');
  } else if (u.pha === 'tu') {
    const C = UL.tu; dang(D_.cho, .12); { const g0 = k > C.gong && k < C.het; nhin(u, me.x, g0 ? 206 : 224, g0 ? 1.34 : 1.08, .07); } dm.step(); if (k === 2) { keu('gamquy', .8); keu('khoi', .7); giat(u, 10); } if (k === C.bau) keu('bop', .8); if (k === C.gong) { keu('gong', .6, .8); } if (k > C.gong && k < C.keo) giat(u, 3 + (k - C.gong) * .3); if (k === C.keo) { tieng('keo'); tieng('thit'); keu('xe', .9, .7); giat(u, 12); } if (k === C.keo + 9) { tieng('xuong'); giat(u, 9); } if (k === C.cach) { tieng('xuong'); tieng('thit'); keu('bopto', .9, .8); giat(u, 18); }
    if (k >= C.het) sang(u, 'chon');
  } else if (u.pha === 'chon') {
    const C = UL.chon; dm.step(); nhin(u, me.x, u.het ? 224 : 212, u.het ? 1.08 : 1.2, .07); if (!u.het) { dang(D_.cho, .1); if (!k) u.may_ = C.may[0] + rnd(0, C.may[1] - C.may[0]) | 0, u.dinh = Math.random() * 3 | 0; if (!u.nguoi) { if (k > 8 && k % 11 === 0 && u.chon !== u.dinh) u.phim(u.dinh > u.chon ? 'D' : 'A'); if (k >= u.may_) u.chot(u.dinh); } else if (k >= C.max) { u.chot(Math.random() * 3 | 0); } if (u.nguoi && C.max - k <= 60 && (C.max - k) % 20 === 0) keu('tim', .6); }
    else { const n = k - u.het; dang(D_.bat, .16); if (n === 1) tieng('thit'); if (n === 14) tieng('keo'); if (n === 28) { tieng('xuong'); keu('bopto', .9, .9); giat(u, 10); } if (n === 24) { u.cam_ = 1; keu('keng', .8); u.loe = 2; sparks(...tayCam(), '#e2c8ff', 12); } if (n >= C.chot) { sang(u, 'don'); MODUN[u.mon].vao(u); $('name').textContent = 'Tủ Đồ: ' + TEN[u.mon]; } }
  } else if (u.pha === 'don') {
    const M = MODUN[u.mon]; if (E.an === 'idle') dm.step(); M.buoc(u, k); if (u.k >= M.dai(u)) { sang(u, 'ket'); u.dich.dy = u.dich.lac = u.dich.nen = u.dich.go = u.dich.trang = 0; u.toi = 0; me.alt = 0; me.face = f; u.up = 0; }
  } else if (u.pha === 'ket') {
    const C = UL.ket, loa = u.mon === 1, b0 = loa ? C.tu : 6, X = E.x; dang({ ...(u.mon === 0 ? D_.thuDao : loa ? D_.loaXuong : D_.thuTay), grow: ease(clamp((k - C.vo - 6) / 30, 0, 1)) }, .12);
    if (k === 0) { u.loe = 4; keu('ko', .8, .9); } u.xam = ease(clamp(k / 5, 0, 1)); if (loa && k === C.im) { keu('hut', .6, 1.3); } if (loa) { u.tan = 1 - clamp((k - C.im) / (C.tu - C.im), 0, 1); u.dich.an = k < C.tu ? 1 : 0; }
    if (k === b0 && !u.daQuy) { u.n = 0; if (E.set().lose) E.play('lose'); u.dich.guc = 0; } if (k > b0 && k <= C.quy && !u.daQuy) { const n = 28 * ease((k - b0) / (C.quy - b0)) | 0; while (u.n < n) { buocDich(u); u.n++; } } // khuỵu gối
    if (k === b0 + 16 && !u.daQuy) keu('buoc_da', .8); if (k === C.quy) { u.n = 0; if (E.set().down) E.play('down'); } if (k > C.quy && k <= C.guc) { const n = E.an === 'down' ? 18 : 20, m = n * ((k - C.quy) / (C.guc - C.quy)) ** 1.5 | 0; while (u.n < m) { buocDich(u); u.n++; } } if (k === C.guc) { while (u.n < 18) { buocDich(u); u.n++; } keu('nga', 1); dust(X, GY, 10, 0, 8); giat(u, 6); } E.alt = E.vy = 0; // gục hẳn
    if (k < C.guc) nhin(u, lerp(me.x, X, .62), 270, 1.26, .05); else nhin(u, 400, 225, 1, .085);
if (k === C.vo) { keu('hut', 1, .8); keu('gio', .7, .7); giat(u, 6); } if (k >= C.vo) { const n = k - C.vo; u.map = ease(clamp(n / C.thu, 0, 1)); if (n === C.thu) { if (u.cam_) { u.cam_ = 0; sparks(...tayCam(), '#b57bff', 14); } keu('bum', .5, 1.5); giat(u, 9); } }
    if (k >= C.het) return xongUlti(u);
  }
  stepPower(); for (const x of [...fx]) { x.t++; if (x.tick) x.tick(x.t); } fx = fx.filter(x => x.t < x.life); shake = dark = flash = 0;
  // máy quay: luôn đuổi theo điểm nhắm; khi còn thấy sân cũ thì không lia ra ngoài mép sân
  if (u.may) { const c = u.cam, [x, y, z, v] = u.may; c.z += (z - c.z) * v; const w = 400 / c.z, h = 225 / c.z, m = u.pha === 'mo' || u.pha === 'ket' ? Math.max(u.map, 0) : 0, kx = clamp(x, w, 800 - w), nx = m > .02 || u.pha === 'mo' ? kx : clamp(x, w - 260, 1060 - w), ny = c.z >= 1 ? clamp(u.pha === 'tu' || u.pha === 'chon' ? y : u.may_cao ? y : Math.max(y, GY + 14 - 202 / c.z), h, 450 - h) : 450 - h + 6; /* bàn chân luôn nằm trên dải đen */ c.x += (nx - c.x) * v; c.y += (ny - c.y) * v; if (u.pha === 'mo' || m > .02) { c.x = clamp(c.x, w, 800 - w); } if (c.z >= 1) c.y = clamp(c.y, h, 450 - h); if (u.pha === 'ket' && u.k > UL.ket.vo) { const q = ease(clamp((u.k - UL.ket.vo) / 34, 0, 1)); c.x = lerp(c.x, 400, q); c.y = lerp(c.y, 225, q); c.z = lerp(c.z, 1, q); } }
}
function buocDich(u) { dm.step(); if (!u.chet) dichIm(); }
function xongUlti(u) { // trả sân lại sạch sẽ: người ra đòn về thế đứng, địch nằm tự đứng dậy (hoặc nằm luôn nếu hết máu)
  const E = u.E; ult = null; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; punch(0, 1, 400, 225); me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); $('name').textContent = '';
  E.alt = E.vy = E.slide = E.hurtT = 0; if (E.hp > 0 && E.an === 'lose') E.play('hit');
}
function veMonTu(u) { // bày ba món trong tủ (gọi sau khi DEEKAY đã vẽ, theo toạ độ sân)
  const chot = u.pha === 'chon' && u.het ? u.k - u.het : -1, mo = u.pha === 'chon' ? 1 : clamp((u.k - UL.tu.keo - 8) / 22, 0, 1), t = ST(); if (mo <= 0) return; const thu = [0, 1, 2].sort((a, b) => (a === u.chon) - (b === u.chon));
  for (const i of thu) { const n = MON[i], [x, y] = choMon(u, i), ch = u.pha === 'chon' && i === u.chon, z = u.zo || (u.zo = [0, 0, 0]); z[i] += ((ch ? 1 : 0) - z[i]) * .2; const s0 = [.74, .98, 1.1][i], s = s0 * mo * (1 + z[i] * .5), dy = -z[i] * 8 + Math.sin(t / 15 + i * 2) * 1.6, go = i === 0 ? -1.2 + z[i] * .35 : i === 1 ? -.12 : 0;
    if (chot >= 0 && i === u.mon) { const v = clamp(chot / 24, 0, 1); if (v >= 1) continue; const e = v * v * (3 - 2 * v), [hx, hy] = tayCam(), bx = lerp(x, hx, e), by = lerp(y + dy, hy, e) - Math.sin(e * 3.14) * 46, s1 = lerp(s, [1, .95, .42][i], e), g1 = lerp(me.face < 0 ? Math.PI + (i ? Math.PI : 0) + go * 0 : go, i === 0 ? gocMon() : 0, e) + e * (1 - e) * 5; lr(q => { for (let j = 0; j < 8; j++) { const w = Math.max(0, e - j * .03); q.fillStyle = LILA[1 + j % 3]; const a = 7 - j * .7; q.fillRect(lerp(x, hx, w) - a / 2, lerp(y + dy, hy, w) - Math.sin(w * 3.14) * 46 - a / 2, a, a); } }); veMon(g, n, bx, by, s1, i === 0 && me.face < 0 ? go : g1, { tam: v < .85, vien: '#ffffff', lat: me.face < 0 && i !== 0 ? 1 : 0 }); continue; }
    lr(q => { const dut = chot >= 0 && i !== u.mon ? 1 : 0; for (const [ax, ay, bx] of i === 0 ? [[-56, -34, -4], [-58, 26, -8]] : i === 1 ? [[-26, -52, -6], [30, -50, 8]] : [[57, -30, 5], [55, 30, 7]]) { const w = Math.min(1, mo) * (dut ? Math.max(0, 1 - chot / 12) : 1); if (w <= .1) continue; const X0 = me.x + ax * w, Y0 = GY - TU.cao - 56 + ay, X1 = x + bx, Y1 = y + dy + ay * .16; for (const [c, z] of [['#2a0838', 6], ['#a83a90', 3.4], ['#ff9af0', 1.2]]) { q.strokeStyle = c; q.lineWidth = z; q.beginPath(); q.moveTo(X0, Y0); q.quadraticCurveTo((X0 + X1) / 2, (Y0 + Y1) / 2 + 9 + Math.sin(t / 9 + i) * 2, X1, Y1); q.stroke(); } } });
    const mo2 = chot >= 0 ? 1 - clamp(chot / 14, 0, 1) : 1; if (mo2 <= 0) continue; veMon(g, n, x, y + dy, s, go, { tam: 1, vien: ch ? (t / 4 | 0) % 4 ? '#ffffff' : '#ffe04a' : '#1a0526', al: (ch || u.pha !== 'chon' ? 1 : .72) * mo2 }); if (u.pha === 'chon' && !ch) veMon(g, n, x, y + dy, s, go, { tam: 1, phang: '#1c0d38', al: .34 * mo2 });
  }
}
function ultDraw() {
  if (ult.kind === 'void') return voidDraw();
  const u = ult, k = u.k, M = u.pha === 'don' ? MODUN[u.mon] : null, c = u.cam, full = u.pha !== 'mo' || u.lan >= 1, C = UL.ket, vo = u.pha === 'ket' && k > C.vo; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  if (u.dich.chup) { u.dich.chup = 0; u.hat = chupDich(u); u.dich.an = 1; } const r = Math.min(26, u.rung), T_ = u.t; u.lac = r ? [(noise(T_ * 1.3) - .5) * r | 0, (noise(T_ * 1.3 + 7) - .5) * r * .7 | 0] : null;
  g.fillStyle = '#07030f'; g.fillRect(0, 0, W, H); const may = () => { g.setTransform(1, 0, 0, 1, 0, 0); if (u.lac) g.translate(u.lac[0], u.lac[1]); g.translate(400, 225); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }; may(); const du = u.pha === 'don' ? clamp(k / 90, .2, 1) : .2;
  if (!full || vo) nenSan(u); const th = vo ? thuLai(u, k - C.vo) : null;
  if (th) { if (th.r > 0) { g.save(); g.beginPath(); vongThu(g, th, 0, T_); g.clip(); nenVuc(u, du); g.restore(); may(); vienThu(th, T_, k - C.vo); } }
  else { g.save(); const R0 = 8 + (u.lan || 0) ** 1.8 * 980, vien = d => { for (let i = 0; i <= 72; i++) { const a = i % 72 / 72 * 6.284, z = (R0 + d) * (1 + (noise(i % 72 + (T_ >> 1) * 3) - .5) * .1), x = me.x + Math.cos(a) * z, y = GY - 4 + Math.sin(a) * z * (Math.sin(a) > 0 ? .34 : 1); i ? P2.lineTo(x, y) : P2.moveTo(x, y); } }; let P2 = g; if (!full) { if (u.lan > 0) { g.fillStyle = `rgba(7,3,15,${.45 * Math.min(1, u.lan * 3)})`; g.fillRect(-60, -60, 920, 570); } g.beginPath(); vien(0); g.clip(); } if (full || u.lan > 0) nenVuc(u, du); g.restore(); may();
    if (!full && u.lan > 0) lr(q => { P2 = q; for (const [col, w, d] of [[LILA[5], 30, 9], [LILA[3], 20, 4], [LILA[1], 9, 0], [LILA[0], 4, 0]]) { q.strokeStyle = col; q.lineWidth = w * (.35 + u.lan * .8); q.beginPath(); vien(d); q.stroke(); } for (let i = 0; i < 10; i++) { const a = -noise(i + (T_ >> 1)) * 3.14; zap(q, me.x + Math.cos(a) * R0, GY - 4 + Math.sin(a) * R0, me.x + Math.cos(a) * (R0 + 70), GY - 4 + Math.sin(a) * (R0 + 70), i + (T_ >> 1), 5, 20); } }); } // mép lãnh địa: vành lửa tím ăn dần ra
  may();
  // DEEKAY chính diện
  if (u.pha === 'tu' || u.pha === 'chon' || u.pha === 'don' && k < 13) { const A = UL.tu, don = u.pha === 'don', ch = u.pha === 'chon', n = ch && u.het ? k - u.het : -1, keo = ch ? 1 : don ? 0 : clamp((k - A.keo) / (A.cach - A.keo), 0, 1), mo = n >= 0 ? 1 - ease(clamp((n - 14) / 14, 0, 1)) : keo < 1 ? keo * keo * (3 - 2 * keo) : ch || don ? keo : 1 + Math.sin(Math.min(1, (k - A.cach) / 8) * 3.14) * .05, gong = !ch && !don ? clamp((k - A.gong) / 10, 0, 1) * (1 - clamp((k - A.keo) / 8, 0, 1)) : 0, bau = don ? 1 - k / 10 : ch ? n > 28 ? 1 - clamp((n - 28) / 10, 0, 1) : 1 : clamp((k - A.troi + 4) / (A.bau - A.troi + 4), 0, 1);
    const Y = GY - TU.cao; if (mo > .05) { const z = g.createRadialGradient(me.x, Y - 54, 10, me.x, Y - 54, 300); z.addColorStop(0, `rgba(190,120,255,${.22 * mo * (.8 + nhipTim(ST()) * .4)})`); z.addColorStop(1, 'rgba(90,30,200,0)'); g.fillStyle = z; g.fillRect(me.x - 320, Y - 370, 640, 640); lr(q => { for (let i = 0; i < 9; i++) { const a = -2.7 + i * .29 + Math.sin(T_ / 40 + i) * .05, w = .05 + noise(i) * .05; q.fillStyle = `rgba(200,140,255,${.065 * mo})`; q.beginPath(); q.moveTo(me.x, Y - 54); q.lineTo(me.x + Math.cos(a - w) * 620, Y - 54 + Math.sin(a - w) * 620); q.lineTo(me.x + Math.cos(a + w) * 620, Y - 54 + Math.sin(a + w) * 620); q.fill(); } }); } // sáng hắt ra ngoài
    veTruoc(me.x, Y, TU.S, { hien: ch ? 1 : don ? 1 - k / 13 : k / A.troi, bau, mo: Math.min(1.05, mo), run: gong, nut: gong, ngua: -gong * 4, ha: gong ? .95 : .2 + mo * .35 }); if (!don) { g.save(); if (n >= 14) { g.beginPath(); const hw = TU.w * TU.S * mo * .96; g.rect(me.x - hw, Y + TU.tren * TU.S - 60, hw * 2, 240); if (n < 24) g.rect(-900, -400, 2600, 1400); g.clip(); } veMonTu(u); g.restore(); } }
  if (M && M.sau) M.sau(u, k);
  // bóng dưới chân, địch, DKDZ
  const dy = lechDat(me.x) * u.map - u.sam * (u.pha === 'mo' ? Math.max(0, 1 - k / 20) : 0), E = u.dich; g.fillStyle = 'rgba(0,0,0,.4)'; if (!E.an) g.fillRect(dm.x + (u.day || 0) * u.f - 46 | 0, GY - 1 + lechDat(dm.x) * u.map | 0, 92, 4); g.fillRect(me.x - 40 | 0, GY - 1 + dy | 0, 80, 4);
  const xuyen = u.pha === 'don' && u.mon === 0 && k >= UL.dao.da && k < UL.dao.roc; if (xuyen) veCam(u); // lúc đâm: lưỡi đao nằm sau thân địch, mũi ló ra sau lưng
  if (!E.an) { g.save(); g.translate((E.lac || 0) + (u.day || 0) * u.f, 0); if (E.go) { g.translate(dm.x, GY - 60 + E.dy); g.rotate(-E.go); g.translate(-dm.x, -(GY - 60 + E.dy)); } if (E.nen) { g.translate(dm.x, GY); g.scale(1 + E.nen * .12, 1 - E.nen * .16); g.translate(-dm.x, -GY); } veDich(u, E.trang ? 'rgba(255,240,255,.85)' : undefined); g.restore(); }
  if (u.pha === 'ket' && u.mon === 1 && u.hat && k < C.tu && k >= C.im) veHat(u, u.tan, 1);
  g.save(); g.translate(0, dy); if (u.mon !== 1 && !xuyen) veCam(u); me.draw(); if (u.mon === 1) veCam(u); g.restore(); g.globalAlpha = 1;
  if (M) M.truoc(u, k); for (const x of fx) x.draw(x.t); g.globalAlpha = 1;
  // ---- lớp theo màn hình ----
  if (u.muc) khungMuc(u); g.setTransform(1, 0, 0, 1, 0, 0);
  if (Math.abs(u.nghieng) > .002 || u.dap > .002) { const c2 = u.dem || (u.dem = mkbg()), z = c2.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.drawImage(main.canvas, 0, 0); const [a, b] = u.tamDap || [400, 225], x = (a - c.x) * c.z + 400, y = (b - c.y) * c.z + 225, k = 1 + u.dap + Math.abs(u.nghieng) * 1.9; g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate(u.nghieng); g.scale(k, k); g.translate(-x, -y); g.drawImage(c2, 0, 0); g.restore(); } // nghiêng và dập cả khung hình theo hướng chém
  if (u.toi > .01) { const z = g.createRadialGradient(400, 225, 120, 400, 225, 480); z.addColorStop(0, 'rgba(4,1,10,0)'); z.addColorStop(1, `rgba(4,1,10,${.9 * u.toi})`); g.fillStyle = z; g.fillRect(0, 0, W, H); }
  if (u.xam > 0 && u.pha === 'ket' && !(th && th.r <= 0)) { g.save(); if (th) { may(); g.beginPath(); vongThu(g, th, 0, T_); g.setTransform(1, 0, 0, 1, 0, 0); g.clip(); } g.globalCompositeOperation = 'saturation'; g.globalAlpha = u.xam; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .16 * u.xam; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore(); } // xám phủ lúc vẽ, không dùng filter nên không thể sót lại. Lúc thu: chỉ trong vòng còn xám
  if (th) chopThu(th, k - C.vo, may);
  if (M && M.chu) M.chu(u, k);
  const vien = (u.pha === 'mo' ? ease(clamp(k / 14, 0, 1)) : u.pha === 'ket' ? 1 - ease(clamp((k - C.vo) / 24, 0, 1)) : 1) * 22; if (vien > .5) { g.fillStyle = '#000'; g.fillRect(0, 0, W, vien); g.fillRect(0, H - vien, W, vien); }
  if (u.pha === 'mo' && k > UL.mo.lan) cineText('Bành trướng lãnh địa.', 400, 444, 15, '#e2c8ff', clamp((k - UL.mo.lan) / 10, 0, 1));
  if (u.pha === 'chon') { // tên món dưới tủ, phím và đồng hồ nằm trong dải đen
    const n = u.het ? k - u.het : 0, al = u.het ? 1 - clamp((n - 16) / 12, 0, 1) : clamp(k / 8, 0, 1), i = u.chon, x = clamp((me.x - c.x) * c.z + 400, 150, 650), p2 = coSan() && SIDE === 1 && mode === '2p' && !NET.role;
    cineText(TEN[i], x, 316 - (u.doi || 0) * .6, 30 + (u.doi || 0), u.het ? '#ffe04a' : '#ffffff', al, 'center'); if (!u.het && u.nguoi) { cineText(p2 ? '← →  ĐỔI MÓN      NUM 1  CHỐT' : 'A  D  ĐỔI MÓN      J  CHỐT', 400, 443, 13, '#ffe04a', al); const z = 1 - k / UL.chon.max; g.globalAlpha = al; g.fillStyle = k > UL.chon.max - 40 ? '#ff5a7a' : '#b57bff'; g.fillRect(400 - 200 * z, 427, 400 * z, 3); g.globalAlpha = 1; } }
  if (u.loe) { g.save(); g.globalCompositeOperation = 'lighter'; const v = Math.min(1, u.loe * .17); g.fillStyle = `rgb(${200 * v | 0},${170 * v | 0},${255 * v | 0})`; g.fillRect(0, 0, W, H); g.restore(); } // cộng sáng, không phủ xám
}
/* ---------- lãnh địa thu lại: vòng xám khẽ phồng ra, rồi co ngày càng nhanh về ngực DKDZ và tắt; ngoài vòng là sân thật đủ màu ---------- */
function thuLai(u, n) { // r: bán kính; bet: nửa dưới bẹt theo mặt sàn, càng nhỏ càng tròn; (x, y): tâm
  const z = clamp(n / UL.ket.thu, 0, 1), xa = Math.max(me.x, 800 - me.x) + 60, r = z >= 1 ? 0 : xa * (1 + .05 * Math.sin(Math.min(1, z / .18) * 3.14)) * (1 - clamp((z - .1) / .9, 0, 1) ** 1.55), t = 1 - clamp((r - 60) / 260, 0, 1), m = t * t * (3 - 2 * t), y1 = GY - 58 - (me.alt || 0) + lechDat(me.x) * u.map; return { r, x: me.x, y: lerp(GY - 4, y1, m), bet: lerp(.34, 1, m), z };
}
function vongThu(q, th, d, t) { const R0 = Math.max(0, th.r + d), k = .02 * clamp(th.r / 200, .4, 1); for (let i = 0; i <= 90; i++) { const a = i % 90 / 90 * 6.284, z = R0 * (1 + (Math.sin(a * 5 + t * .16) + Math.sin(a * 11 - t * .23) * .6) * k * .55), x = th.x + Math.cos(a) * z, y = th.y + Math.sin(a) * z * (Math.sin(a) > 0 ? th.bet : 1); i ? q.lineTo(x, y) : q.moveTo(x, y); } } // mép gợn chậm, không nhảy ngẫu nhiên từng khung
function vienThu(th, t, n) { // mép sáng và các vệt bị hút theo vào tâm
  lr(q => { const w = clamp(th.r / 260, .3, 1); for (const [c, l, d] of [['#1b0b33', 26, 7], [LILA[3], 15, 3], [LILA[1], 7, 0], ['#ffffff', 2.6, 0]]) { q.strokeStyle = c; q.lineWidth = l * w; q.beginPath(); vongThu(q, th, d * w, t); q.stroke(); }
    for (let i = 0; i < 26; i++) { const v = (n * .05 + noise(i + 11)) % 1, a = noise(i + 40) * 6.284, d = th.r + (1 - v) * 130 + 12, s = Math.sin(a), x = th.x + Math.cos(a) * d, y = th.y + s * d * (s > 0 ? th.bet : 1); if (y > GY + 34) continue; q.globalAlpha = Math.min(1, v * 2.4) * .85; cutLine(q, x, y, 10 + v * 24, 1.2 + v * 1.8, Math.atan2(y - th.y, x - th.x), LILA[i % 3]); } q.globalAlpha = 1; });
}
function chopThu(th, n, may) { // vừa tắt: một chớp nhỏ và một vòng lan nhẹ ở ngực
  const m = n - UL.ket.thu; if (m < 0 || m > 9) return; may(); lr(q => { const e = m / 9, R0 = 14 + 62 * (1 - (1 - e) ** 2); q.globalAlpha = 1 - e; q.strokeStyle = LILA[1]; q.lineWidth = 7 * (1 - e) + 1; q.beginPath(); q.arc(th.x, th.y, R0, 0, 6.284); q.stroke(); if (m < 4) { q.fillStyle = '#ffffff'; q.beginPath(); q.arc(th.x, th.y, 17 - m * 4, 0, 6.284); q.fill(); } q.globalAlpha = 1; }); g.setTransform(1, 0, 0, 1, 0, 0);
}
return [startUlt, ultStep, ultDraw];
})(); // gói kín: tên biến trong file này không đụng các file khác của DKDZ
