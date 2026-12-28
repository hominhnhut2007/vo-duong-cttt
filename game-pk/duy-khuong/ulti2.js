/* TỦ ĐỒ CỦA DEEKAY: tuyệt kỹ S+I dạng 2 của DKDZ.
 * lãnh địa nuốt sân -> DEEKAY mở bụng như mở tủ -> chọn ĐAO, LOA hay NHẪN -> ra đòn -> cảnh hoá xám, địch quỵ rồi gục, lãnh địa vỡ.
 * Mọi trạng thái của cảnh (máy quay, rung, màu xám, chọn vũ khí, chỗ vẽ địch) nằm trong biến `ult`. Cảnh hết, bị huỷ hay đấu lại thì ult = null là sạch, không có timer hay filter nào ở ngoài. */

const [startUlt, ultStep, ultDraw] = (() => {
/* ---------- bảng thời gian (khung, 60 khung = 1 giây) và sát thương: chỉnh nhịp cảnh ở đây ---------- */
const UL = {
  mo: { zoom: 16, lan: 26, phu: 78, het: 90 },            // pha 1: máy quay vào, vòng lãnh địa bắt đầu lan, phủ kín, hết pha
  tu: { troi: 20, bau: 34, gong: 40, keo: 56, cach: 78, het: 90 }, // pha 2: trồi lên, tay tới bụng, gồng, kéo cửa, "cạch", hết pha
  chon: { max: 120, may: [34, 58], chot: 40 },            // pha 3: tối đa cho người, khoảng máy đấu tự chốt, vũ khí bay ra tay và cửa đóng lại
  dao: { da: 22, dam: 30, dung: 8, roc: 52, chem: 70, nhip: [9, 8, 7, 6, 5, 5, 4, 4, 4, 4], bo: 142, cham: 150, het: 186 },
  loa: { dua: 18, hit: 44, het_: 52, nhanh: 15.5, tan: 40, thu: 34 }, // nhanh: sóng chạy mấy px mỗi khung, tới người địch thì mới trúng; tan: tan hết trong bao lâu; thu: hạ loa
  nhan: { tu: 20, nen: 96, cam: 112, ban: 118, tat: 160, het: 178 },
  ket: { im: 14, tu: 44, quy: 66, guc: 84, mau: 128, vo: 134, het: 176 }, // pha 5: tính từ lúc đòn xong. tu: chỉ loa (hạt tụ lại)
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
const TU = { w: 27, tren: -51, duoi: -9, S: 1.9, cao: 150 }; // cửa tủ trên thân: nửa bề ngang, mép trên, mép dưới (px của mảnh, gốc là giữa eo); S: DEEKAY to gấp mấy; cao: eo cách đất
/* o: hien 0..1 trồi lên · mo 0..1 cửa mở · bau 0..1 tay bấu mép bụng · run độ rung lúc gồng · ha hàm há · sang ánh sáng trong tủ · mon: hàm vẽ đồ trong tủ */
function veTruoc(q, X, Y, S, o) {
  const D = dkManh(), t = ST(), hien = ease(clamp(o.hien, 0, 1)); if (hien <= .02) return; const tho = Math.sin(t / 26) * 1.3, rx = o.run ? (noise(t | 0) - .5) * 3 * o.run : 0, w = TU.w, H = TU.duoi - TU.tren, go = o.mo * 1.95, cs = Math.cos(go), sn = Math.sin(go);
  q.save(); q.imageSmoothingEnabled = false; q.translate(X, Y + (1 - hien) * 150); q.scale(S, S); q.translate(rx, tho); q.globalAlpha *= hien * (o.al ?? 1);
  // tóc: chép từng hàng, ngọn lượn nhiều hơn gốc
  const hy = -74 + (o.run || 0) * 2 + (o.ngua || 0); for (let j = 0; j < 71; j += 2) { const k = Math.abs(j - 50) / 50, dx = Math.sin(t / 11 + j * .12) * 2.6 * k; q.drawImage(D.toc, 0, j, 146, 2, -73 + dx, hy - 53 + j, 146, 2); }
  q.fillStyle = '#0a0512'; poly(q, [[-22, -22], [22, -22], [16, 40], [-16, 40]], '#0a0512'); q.drawImage(partCv('dtail'), -29, -15); q.drawImage(D.than, -45, -80);
  const ha = clamp(o.ha ?? .3, 0, 1); q.drawImage(D.ham, -15, hy - 17 + ha * 17); q.drawImage(D.dau, -32, hy - 56);
  if (o.mo > 0 || o.nut) { // khoang tủ
    const ho = o.mo > 0 ? w * Math.max(.04, 1 - Math.max(0, cs)) : 0, sang = o.sang ?? o.mo; q.save();
    if (ho > .5) { q.save(); q.beginPath(); q.rect(-w, TU.tren, w * 2, H); q.clip(); const z = q.createRadialGradient(0, TU.tren + H * .55, 2, 0, TU.tren + H * .5, w * 1.35); z.addColorStop(0, '#f6eaff'); z.addColorStop(.28, '#cf9bff'); z.addColorStop(.6, '#7a35d8'); z.addColorStop(1, '#2a0d55'); q.fillStyle = z; q.fillRect(-w, TU.tren, w * 2, H);
      for (let i = 0; i < 9; i++) { const y = TU.tren + ((i * 11.3 - t * .35) % H + H) % H; q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(Math.round(-w + noise(i) * w * 2), Math.round(y), 1, 1 + i % 2); } // bụi sáng bay trong tủ
      q.fillStyle = '#1c0d38'; q.fillRect(-w, TU.tren, w * 2, 2); q.fillRect(-w, TU.duoi - 3, w * 2, 3); q.fillStyle = '#5a2bb8'; q.fillRect(-w, TU.duoi - 4, w * 2, 1); q.fillStyle = '#1c0d38'; for (const s of [-1, 1]) q.fillRect(s * w - (s > 0 ? 2 : 0), TU.tren, 2, H); q.restore();
      if (o.mon) o.mon(q); }
    // hai cánh cửa: xoay quanh bản lề ở mép ngoài, xẻ thành dải dọc để có phối cảnh; quá 90 độ thì thấy mặt trong
    for (const s of [-1, 1]) for (let i = 0; i < w; i++) { const u0 = i / w, x0 = s * w * (1 - u0 * cs), x1 = s * w * (1 - (i + 1) / w * cs), g0 = 1 + sn * u0 * .3, h = H * g0, y = TU.tren - (h - H) / 2, sx = s < 0 ? 45 - w + i : 45 + w - 1 - i, a = Math.min(x0, x1), b = Math.max(.3, Math.abs(x1 - x0) + .35); if (cs >= 0) q.drawImage(D.than, sx, 80 + TU.tren, 1, H, a, y, b, h); else { q.fillStyle = i < 2 || i > w - 3 ? '#b57bff' : i % 5 < 1 ? '#5a2bb8' : '#2a1250'; q.fillRect(a, y, b, h); q.fillStyle = '#1c0d38'; q.fillRect(a, y, b, 1.5); q.fillRect(a, y + h - 1.5, b, 1.5); } }
    if (o.nut && ho < 1) { q.fillStyle = `rgba(226,200,255,${o.nut})`; for (let j = 0; j < H; j += 2) q.fillRect(Math.round((noise(j + 2) - .5) * 2.4), TU.tren + j, 1, 2); }
    // máu tím rỉ ở mép cửa: vài vệt mảnh, chảy chậm
    if (o.mo > .15) for (let i = 0; i < 5; i++) { const x = [-23, -11, 5, 14, 24][i], L = (4 + noise(i + 3) * 13) * clamp((o.mo - .15) * 1.4 - i * .06, 0, 1), v = (t * .012 + noise(i)) % 1; q.fillStyle = '#4d1590'; q.fillRect(x, TU.duoi - 1, 2, L); q.fillStyle = '#8e3fe0'; q.fillRect(x, TU.duoi - 1, 1, L * .8); q.fillStyle = '#a95cff'; q.fillRect(x, TU.duoi - 2 + L, 2, 2); if (L > 6) { q.fillStyle = '#6a22b8'; q.fillRect(x, TU.duoi + L + v * v * 46, 1, 3); } }
    if (sang > .05) { q.globalCompositeOperation = 'lighter'; const z = q.createRadialGradient(0, -30, 4, 0, -30, 100); z.addColorStop(0, `rgba(170,100,255,${.42 * sang})`); z.addColorStop(1, 'rgba(90,30,200,0)'); q.fillStyle = z; q.fillRect(-110, -140, 220, 230); }
    q.restore();
  }
  // hai tay: tâm lòng bàn tay bám theo mép cánh cửa
  const mep = w * (1 - cs), b = ease(clamp(o.bau, 0, 1)), nghi = [[-66, -2], [66, -2]]; bdXoa();
  const Tx = lerp(66, mep + 33 + (o.run || 0) * 2, b), Ty = lerp(-2, -30, b), h = lerp(1.4, lerp(2.9, 3.05, o.mo), b), [u, f] = khopTay(32, -58, Tx - Math.cos(h) * DK.LH[1], Ty - Math.sin(h) * DK.LH[1], b); // tính tay phải rồi soi gương cho tay trái
  for (const i of [0, 1]) { const m = v => i ? v : Math.PI - v; veTay(i, i ? 32 : -32, -58, 0, m(u) - Math.atan2(DK.up[i][1], DK.up[i][0]), m(f) - Math.atan2(DK.fo[i][1], DK.fo[i][0]), m(h) - DK.aH[i]); }
  const W0 = BB[2] - BB[0], H0 = BB[3] - BB[1]; if (W0 > 0 && H0 > 0) { BD.q.putImageData(BD.im, 0, 0, BB[0], BB[1], W0, H0); q.drawImage(BD.c, BB[0], BB[1], W0, H0, BB[0] - BD.ox, BB[1] - BD.oy, W0, H0); }
  q.restore();
}
/* vai (sx, sy), cổ tay (x, y): trả góc bắp tay, cẳng tay. Khuỷu chìa ra ngoài và hướng lên khi bấu (b = 1), buông xuống khi nghỉ */
function khopTay(sx, sy, x, y, b) { const A = DK.LU[1], B = DK.LF[1], dx = x - sx, dy = y - sy, d = clamp(Math.hypot(dx, dy), Math.abs(A - B) + 4, A + B - .5), g0 = Math.atan2(dy, dx), q = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), u = g0 - q * lerp(.35, 1, b), ex = sx + Math.cos(u) * A, ey = sy + Math.sin(u) * A; return [u, Math.atan2(y - ey, x - ex)]; }
/* chỗ của ba món trong tủ (px sân), và cách bày */
const choMon = (u, i) => [me.x + (i - 1) * 33, GY - TU.cao + (TU.tren + TU.duoi) / 2 * TU.S + (i === 0 ? 4 : 0)];

/* ---------- tiếng riêng, tạo bằng WebAudio trên cùng một đường ra với game ---------- */
const imLang = () => !window.AM || typeof stats !== 'undefined' && stats;
const keu = (n, v = .8, p = 1, x = 400) => { if (!imLang()) AM.play(n, { v, p, x }); };
function tieng(n) {
  if (imLang() || AM.ghi) return; const c = AM.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime, ra = c.destination;
  const vo = (v, at, len, d = 0) => { const k = c.createGain(); k.gain.setValueAtTime(.0001, t + d); k.gain.linearRampToValueAtTime(v, t + d + at); k.gain.exponentialRampToValueAtTime(.0001, t + d + at + len); k.connect(ra); return k; };
  const o = (type, f, to, len, d = 0) => { const s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t + d); s.connect(to); s.start(t + d); s.stop(t + d + len); return s; };
  const xi = (loai, f, q, to, len, d = 0) => { const b = c.createBuffer(1, c.sampleRate * len | 0, c.sampleRate), z = b.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), l = c.createBiquadFilter(); s.buffer = b; l.type = loai; l.frequency.value = f; l.Q.value = q; s.connect(l).connect(to); s.start(t + d); return l; };
  if (n === 'keo') { const l = c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = 760; l.Q.value = 5; l.connect(vo(.9, .06, .5)); const s = o('sawtooth', 58, l, .6); for (let i = 0; i < 12; i++) s.frequency.setValueAtTime(52 + i * 7 + Math.random() * 38, t + i * .042); const m = c.createBiquadFilter(); m.type = 'bandpass'; m.frequency.value = 1900; m.Q.value = 9; m.connect(vo(.35, .1, .4)); const s2 = o('sawtooth', 96, m, .55); for (let i = 0; i < 14; i++) s2.frequency.setValueAtTime(90 + Math.random() * 130, t + i * .036); } // bản lề kẽo kẹt: răng cưa giật cục qua lọc hẹp
  if (n === 'cach') { xi('highpass', 2400, .7, vo(.6, .001, .035), .06); xi('bandpass', 900, 2, vo(.7, .001, .06, .035), .1, .035); const s = o('triangle', 190, vo(.8, .002, .13, .03), .2, .03); s.frequency.exponentialRampToValueAtTime(70, t + .16); }
  if (n === 'dao') { for (const [f, v, l] of [[1710, .16, .9], [2630, .13, .7], [4120, .09, .5], [5480, .05, .3]]) o('sine', f, vo(v, .002, l), l + .05); xi('bandpass', 5200, 1.2, vo(.4, .01, .22), .3).frequency.exponentialRampToValueAtTime(1500, t + .25); }
  if (n === 'loa') { const s = o('sine', 760, vo(.16, .09, .28), .42); s.frequency.exponentialRampToValueAtTime(2300, t + .3); xi('highpass', 3000, .5, vo(.14, .002, .05), .1); } // loa hú
  if (n === 'het') { const w = c.createWaveShaper(), K = new Float32Array(257); for (let i = 0; i < 257; i++) K[i] = Math.tanh((i / 128 - 1) * 7); w.curve = K; const l = c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.setValueAtTime(900, t); l.frequency.linearRampToValueAtTime(1700, t + .16); l.frequency.linearRampToValueAtTime(700, t + .8); l.Q.value = 1.1; w.connect(l).connect(vo(.75, .02, .85)); for (const f of [118, 121, 178, 239]) { const s = o('sawtooth', f, w, .9); s.frequency.linearRampToValueAtTime(f * 1.35, t + .14); s.frequency.exponentialRampToValueAtTime(f * .72, t + .85); } }
  if (n === 'nhan') for (const [f, v, d] of [[1046, .16, 0], [1568, .13, .05], [2093, .1, .1], [3136, .07, .16]]) o('sine', f, vo(v, .004, 1.1, d), 1.2, d);
}

/* ---------- nền lãnh địa: bốn lớp, lớp càng xa trôi càng chậm theo máy quay ---------- */
let LOPV = null;
function lopVuc() {
  if (LOPV) return LOPV; const mk = ve => { const c = document.createElement('canvas'); c.width = 800; c.height = 225; const q = c.getContext('2d'); q.scale(.5, .5); q.imageSmoothingEnabled = false; ve(q); return c; }; // mỗi lớp rộng 1600 px sân, vẽ nửa cỡ
  const xa = mk(q => { for (let i = 0; i < 240; i++) { q.fillStyle = i % 5 ? '#3a1a68' : '#b57bff'; q.fillRect(noise(i) * 1600, noise(i + 70) * 270, i % 7 ? 2 : 4, 2); } for (let i = 0; i < 46; i++) { const x = i * 36 - 10, h = 18 + noise(i) * 56; poly(q, [[x - 34, 336], [x - 6, 336 - h], [x + 5, 336 - h * .8], [x + 38, 336]], '#160a2c'); } });
  const suon = mk(q => { for (let i = 0; i < 9; i++) { const x = 60 + i * 185 + noise(i) * 40, h = 190 + noise(i + 4) * 70, s = i % 2 ? 1 : -1; for (const [w, c, d] of [[15, '#0c0519', 0], [10, '#2a1250', 0], [3, '#5a35a0', -3]]) { q.strokeStyle = c; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x + d, 345); q.bezierCurveTo(x - s * 70 + d, 345 - h * .5, x - s * 40 + d, 345 - h, x + s * 62 + d, 345 - h - 14); q.stroke(); } } }); // xương sườn khổng lồ mọc từ đất
  const gan = mk(q => { const kiem = (x, y, s, a, k) => { q.save(); q.translate(x, y); q.rotate(a); for (const [col, w] of [['#0a0416', 6], [k, 3]]) { q.fillStyle = col; q.fillRect(-w * s / 2, -62 * s, w * s, 64 * s); q.fillRect(-9 * s, -66 * s, 18 * s, w * s); q.fillRect(-w * s / 2, -88 * s, w * s, 24 * s); } q.fillStyle = '#c9a8f0'; q.fillRect(.4 * s, -58 * s, 1.2 * s, 44 * s); q.restore(); }; for (let i = 0; i < 44; i++) kiem(noise(i + 5) * 1600, 350 + noise(i + 30) * 16, .42 + noise(i) * .3, (noise(i + 12) - .5) * .9, i % 3 ? '#3a2468' : '#5b3c9a');
    for (const [x, y, s, a] of [[250, 368, .9, -.22], [560, 356, .55, .3], [980, 360, .7, -.35], [1330, 368, .95, .24]]) { q.save(); q.beginPath(); q.rect(x - 90, y - 160, 180, 160); q.clip(); q.translate(x, y + 14 * s); q.rotate(a); q.drawImage(partCv('dmask'), -21 * s, -50 * s, 42 * s, 50 * s); q.globalCompositeOperation = 'source-atop'; q.restore(); } });
  return LOPV = [[xa, .3], [suon, .55], [gan, .82]];
}
function nenVuc(u, du) { // vẽ theo màn hình; du 0..1: độ dữ (càng cao mặt trời đen càng rực)
  const t = ST(), c = u.cam, lop = (p, ve) => { g.save(); const z = 1 + (c.z - 1) * p; g.translate(400, 225); g.scale(z, z); g.translate(-(400 + (c.x - 400) * p), -(225 + (c.y - 225) * p)); ve(); g.restore(); }; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (u.lac) g.translate(u.lac[0], u.lac[1]);
  ['#07030f', '#0b0517', '#110722', '#180a30', '#220f45', '#30155a'].forEach((k, i) => { g.fillStyle = k; g.fillRect(-40, i ? 20 + i * 52 : -40, W + 80, 500); });
  lop(.12, () => lr(q => { const X = 400, Y = 128, r = 74; beams(q, X, Y, t * (1.2 + du * 3), 20, `rgba(125,69,216,${.13 + du * .16})`, .06); for (const [k, col] of [[1.6, '#22104a'], [1.38, '#43207f'], [1.2, '#8a4be8'], [1.09, '#e2c8ff'], [1, '#05020a']]) { const p = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.284, z = r * k * (k > 1 ? 1 + (noise(i + (t >> 3) * 3 + k * 7) - .45) * (.13 + du * .16) : 1); p.push([X + Math.cos(a) * z, Y + Math.sin(a) * z]); } poly(q, p, col); } }));
  const L = lopVuc(); lop(L[0][1], () => g.drawImage(L[0][0], -400, 0, 1600, 450)); lop(L[1][1], () => g.drawImage(L[1][0], -400, 0, 1600, 450)); lop(.65, () => { const z = g.createLinearGradient(0, 250, 0, 350); z.addColorStop(0, 'rgba(70,30,140,0)'); z.addColorStop(1, 'rgba(90,40,170,.4)'); g.fillStyle = z; g.fillRect(-600, 250, 2000, 100); });
  g.restore(); // mặt đất và lớp gần theo toạ độ sân
  ['#5a2f9c', '#170a2e', '#120823', '#0d051a', '#080311'].forEach((k, i) => { g.fillStyle = k; g.fillRect(-900, i ? 337 + (i - 1) * 26 : 334, 2600, 420); }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (u.lac) g.translate(u.lac[0], u.lac[1]); lop(L[2][1], () => g.drawImage(L[2][0], -400, 0, 1600, 450)); g.restore();
  for (let i = 0; i < 4; i++) { const k = (t * .009 + i / 4) % 1; g.strokeStyle = `rgba(181,123,255,${.42 * (1 - k)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(me.x, GY + 2, 30 + k * 420, 5 + k * 44, 0, 0, 6.284); g.stroke(); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 64; i++) { const p = .3 + noise(i + 8) * 1.1, k = (t * (.0016 + noise(i) * .003) * (1 + du) + noise(i + 60)) % 1, x = ((noise(i + 90) * 900 + Math.sin(t / 34 + i) * 16 - (c.x - 400) * p * c.z) % 860 + 860) % 860 - 30, z = p > 1 ? 4 : p > .6 ? 3 : 2; g.globalAlpha = Math.min(1, k * 6, (1 - k) * 4) * (.35 + p * .5); g.fillStyle = LILA[1 + i % 3]; g.fillRect(x | 0, (440 - k * 440) | 0, z, z); } g.restore(); // hạt sáng: gần thì to và trôi nhanh hơn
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
const DUNG = { ...LOW, noSword: 1, grow: 0, torso: 0, head: 0, x: 0, y: 0, dip: 0 };
const D_ = {
  an: { ...DUNG, ...twoHands({ ...LOW, torso: 3 }, 4, 62, 1), torso: 3, head: 5 },                                    // kết ấn
  an2: { ...DUNG, ...twoHands({ ...LOW, torso: -5 }, 9, 78, 1), torso: -5, head: -8 },                                // ấn bung: ngẩng lên
  cho: { ...DUNG, aF: 16, fF: 46, sa: 40, aB: -24, fB: 22, torso: 2 },                                               // đứng chờ chọn
  bat: { ...DUNG, tL: -40, kL: 0, tR: 44, kR: 10, torso: -7, head: -12, aF: 158, fF: 172, sa: 170, aB: -34, fB: 12 }, // giơ tay bắt vũ khí
  // đao
  daHa: { ...DUNG, tL: -74, kL: 40, tR: 76, kR: 4, torso: 24, head: -14, aF: -46, fF: 26, sa: 82, aB: 52, fB: 96 },   // hạ người, đao kéo ngang hông
  lao: { ...DUNG, tL: -66, kL: -58, tR: 70, kR: 14, torso: 36, head: -22, aF: 20, fF: 74, sa: 90, aB: -70, fB: -50 },
  dam: { ...DUNG, tL: -72, kL: -28, tR: 72, kR: 2, torso: 26, head: -14, aF: 86, fF: 90, sa: 91, aB: -70, fB: -52 },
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
const gocMon = () => (90 - (me.pose.sa ?? 90)) * R;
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
const CHEM = [[-60, 0, 1, -.7], [62, 34, 0, .8], [-66, 46, 2, .05], [58, 6, 3, -1.25], [-44, 74, 4, .55], [70, 22, 5, -.35], [-70, 14, 1, 1.05], [40, 70, 0, -.95], [-54, 40, 2, .3], [64, 50, 3, -.15]]; // [đứng cách địch, cao, dáng, góc vệt chém]
const NHIP = UL.dao.nhip.reduce((L, d) => (L.push(L[L.length - 1] + d), L), [UL.dao.chem]).slice(0, UL.dao.nhip.length);
const MAUCHEM = [['#ffffff', '#b57bff', '#43207f'], ['#ffffff', '#ff9ad8', '#8a1f6a'], ['#ffffff', '#8fd0ff', '#1f4fa0'], ['#ffffff', '#e2c8ff', '#5a2bb8']];
const DAO = {
  dai: () => UL.dao.het,
  vao(u) { u.x0 = me.x; u.xE = u.E.x; u.vet = []; u.bong = []; u.roc = 0; u.lao = 0; u.soLao = clamp(Math.round(Math.abs(u.xE - me.x) / 38), 8, 18); }, // soLao: địch đứng xa thì lao nhiều khung hơn, không thành dịch chuyển,
  buoc(u, k) {
    const C = UL.dao, f = u.f, X = u.xE, b = (n, v = .3) => { me.x += (n - me.x) * v; }; const de = () => u.bong.push({ x: me.x, y: me.alt, f: me.face, p: me.pose, k: u.t, m: 1 });
    if (k < C.da) { dang(D_.daHa, .2); b(u.x0 - f * 16, .12); nhin(u, (me.x + X) / 2, 262, 1.22); if (k === 4) keu('rutkiem', .8); if (k === C.da - 8) keu('gong', .5, 1.4); }
    else if (k < C.dam) { const n = u.lao++, z = Math.min(1, u.lao / u.soLao); u.k = u.lao < u.soLao ? C.da : C.dam; me.x = lerp(u.x0 - f * 16, X - f * 66, z * z * (3 - 2 * z)); dang(z < .7 ? D_.lao : D_.dam, z < .7 ? .5 : .7); de(); nhin(u, lerp(me.x, X, .5 + z * .5), 290, 1.5, .2); if (!n) { keu('luot', 1); keu('gio', .8, .8); dust(me.x, GY, 9, -f, 9); } }
    else if (k < C.dam + C.dung) { if (k === C.dam) { me.x = X - f * 66; me.pose = { ...me.pose, ...D_.dam }; danh(u, 60); u.loe = 4; giat(u, 26); tieng('dao'); keu('chemto', 1); keu('nang', .8); sparks(X, GY - 74, '#e2c8ff', 18); } nhin(u, X, 312, 1.8, .4); } // hit-stop: người và địch đứng im, chỉ màn hình rung
    else if (k < C.roc) { const z = (k - C.dam - C.dung) / (C.roc - C.dam - C.dung); if (z === 0) { danh(u, 36); keu('xe', .9); tieng('dao'); } u.up = 1; dang(D_.roc, .1 + z * .4); u.roc = z; b(X - f * 58, .2); u.dich.dy = -46 * ease(z); giat(u, 9); nhin(u, X, 292 - 24 * z, 1.45, .16); giatDich(u); if (k % 3 === 0) sparks(X, GY - 60 - 60 * z, '#d9b8ff', 6); }
    else if (k < C.chem) { u.up = 0; const z = (k - C.roc) / (C.chem - C.roc); u.roc = 1; dang(D_.gio, .16); u.dich.dy = -46 - 26 * Math.sin(z * 1.57); me.alt += (18 - me.alt) * .14; giatDich(u); nhin(u, X, 268, 1.36, .1); }
    else if (k < C.bo) {
      const i = NHIP.filter(n => k >= n).length - 1, q = CHEM[i], n0 = NHIP[i], dn = C.nhip[i], z = Math.min(1, (k - n0 + 1) / Math.min(dn, 5));
      if (k === n0) { if (i < 9 || !u.s10) { danh(u, 12); u.s10 = i === 9; } const c = MAUCHEM[i % 4]; u.vet.push({ k, a: q[3], c, x: X + (noise(i) - .5) * 16, y: GY - 122 + (noise(i + 3) - .5) * 26, r: 104 + i * 5 }); giat(u, 6 + i * 1.3); keu(i % 2 ? 'chem' : 'kiemkhi', .7 + i * .03, .9 + i * .05); if (i % 3 === 0) tieng('dao'); u.dich.lac = (i % 2 ? 1 : -1) * 9; }
      const last = k > n0 + dn + 1 && i === 9; if (!last) { const nx = X + q[0] * f * 1.05, v = .3 + i * .035; me.x += (nx - me.x) * v; me.alt += (q[1] + 14 - me.alt) * v; const nf = X >= me.x ? 1 : -1; if (Math.abs(X - me.x) > 14) me.face = nf; dang(D_.chem[q[2]], .42 + i * .03); u.up = q[3] > .4; de(); } else { me.x += (X - f * 74 - me.x) * .2; me.alt += (104 - me.alt) * .2; me.face = f; u.up = 0; dang(D_.gio, .26); }
      u.dich.dy = -72 + Math.sin(k * .3) * 3; giatDich(u); nhin(u, X, last ? 236 : 262, last ? 1.12 : 1.3 + i * .012, .12); if (last && k === C.bo - 10) keu('gong', .6, 1.5);
    }
    else if (k < C.cham) { const z = (k - C.bo + 1) / (C.cham - C.bo); me.alt = 104 * (1 - z * z); me.face = f; b(X - f * 66, .3); dang(D_.bo, .24 + z * .4); de(); if (k === C.bo) { u.vet.push({ k, a: 1.57, c: MAUCHEM[0], x: X + f * 6, y: GY - 90, r: 190, to: 1 }); keu('vungto', 1); tieng('dao'); } if (z > .35) u.dich.dy = lerp(-72, 0, ((z - .35) / .65) ** 2); nhin(u, X, 280, 1.3, .24); }
    else { if (k === C.cham) { me.alt = 0; u.dich.dy = 0; danh(u, 180, 1); if (u.E.set().lose) { u.E.play('lose'); u.n = 0; u.daQuy = 1; } u.loe = 5; giat(u, 40); crack(X, 1); dust(X, GY, 16, 0, 12); debris(X, GY - 6, 12, '#4a3f5e'); thud(X, GY - 40, 120, PAL.chu, {}); keu('bum', 1, .9); keu('n_dat', 1); keu('chemto', 1, .8); }
      if (u.daQuy) while (u.n < Math.min(27, (k - C.cham + 1) * 5)) { buocDich(u); u.n++; } // bị đập quỵ xuống ngay
      dang(k < C.cham + 16 ? D_.bo : D_.thuDao, k < C.cham + 16 ? .3 : .13); if (k > C.cham + 12) b(X - f * 96, .06); u.dich.nen = ease(clamp((k - C.cham) / 5, 0, 1)) * (1 - ease(clamp((k - C.cham - 14) / 18, 0, 1))); nhin(u, (me.x + X) / 2, 262, 1.2, .07); if (k === C.cham + 24) { keu('trakiem', .8); } }
    if (u.dich.lac) u.dich.lac *= .7; u.vet = u.vet.filter(v => k - v.k < (v.to ? 22 : 17)); u.bong = u.bong.filter(v => u.t - v.k < 9);
  },
  sau(u, k) { for (const b of u.bong) { const n = u.t - b.k, z = 1 - n / 9; if (n % 2 || !n) continue; bongMe(u, b, z * .42); } },
  truoc(u, k) {
    const C = UL.dao, X = u.xE, f = u.f; lr(q => {
      if (k >= C.da && k < C.dam) for (let i = 0; i < 16; i++) cutLine(q, me.x - f * (40 + noise(i + u.lao) * 190), GY - 14 - noise(i + 9) * 110, 60, 3, 0, LILA[i % 4]);
      if (k >= C.dam && k < C.dam + C.dung + 4) { const n = k - C.dam, y = GY - 74; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.284 + .2, l = (70 + noise(i) * 90) * (Math.abs(Math.cos(a)) * .7 + .5); cutLine(q, X + Math.cos(a) * (30 + n * 7), y + Math.sin(a) * (30 + n * 7), l * (1 - n / 13), 6 * (1 - n / 13), a, i % 2 ? '#b57bff' : '#ffffff'); } cutLine(q, X + f * 60, y, 190 * (1 - n / 14), 7 * (1 - n / 14), 0, '#ffffff'); }
      if (u.roc > 0 && k < C.chem + 6) { const z = Math.min(1, u.roc * 1.1), al = k < C.roc ? 1 : 1 - (k - C.roc) / (C.chem + 6 - C.roc), y0 = GY - 62 + u.dich.dy, y1 = y0 - 118 * z; for (const [w, c] of [[17, '#43207f'], [11, '#b57bff'], [5, '#ffffff']]) { const P = [], n = 12; for (let i = 0; i <= n; i++) { const m = i / n; P.push([X + f * (Math.sin(m * 2.2) * 15 - 4) - w * al * Math.sin(m * 3.14) * .6 - .5, lerp(y0, y1, m)]); } for (let i = n; i >= 0; i--) { const m = i / n; P.push([X + f * (Math.sin(m * 2.2) * 15 - 4) + w * al * Math.sin(m * 3.14) * .6 + .5, lerp(y0, y1, m)]); } poly(q, P, c); } } // vết rọc dọc thân
      for (const v of u.vet) { const n = k - v.k, L = v.to ? 22 : 17, z = ease(Math.min(1, (n + 1) / (v.to ? 5 : 4))), al = 1 - Math.max(0, n - 4) / (L - 4); if (v.to) { q.save(); q.translate(X - f * 60, GY - 96); q.scale(f, 1); for (const [c, w, r] of [['#1c0d38', 74, 1.05], ['#7d45d8', 56, 1.02], ['#e2c8ff', 30, 1], ['#ffffff', 14, .98]]) moon(q, 0, 0, 128 * r, w * al, lerp(-1.9, -.3, z), 1.5 * z, c); q.restore(); continue; }
        q.save(); q.translate(v.x, v.y); q.rotate(v.a); q.scale(1, .42); for (const [i, w] of [[2, 58], [1, 40], [0, 16]]) moon(q, 0, 46, v.r, w * al, -1.57, 1.25 * z, v.c[i]); q.restore(); cutLine(q, v.x, v.y, v.r * 1.7 * z, 4.6 * al, v.a, '#ffffff'); for (let i = 0; i < 5; i++) { const d = (noise(i + v.k) - .5) * 2 * v.r * 1.5, s = 5 * al + 1; q.fillStyle = v.c[1]; q.fillRect(v.x + Math.cos(v.a) * d, v.y + Math.sin(v.a) * d + n * n * .16 * (noise(i) + .3), s, s); } }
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
    else if (k < C.hit) { const z = (k - C.dua) / (C.hit - C.dua); dang(D_.hit, .07 + z * .08); u.gocLoa = lerp(u.gocLoa, -.16, .12); nhin(u, me.x + f * 14, 296, 1.42 + z * .3, .08); if (k === C.dua + 2) keu('hut', .9, .8); if (k === C.hit - 4) keu('tim', .8); } // hít: chậm rãi, người căng dần
    else if (k < C.het_) { dang(D_.hit, .2); if (k > C.het_ - 4) dang(D_.het, .4); }
    else { if (k === C.het_) { u.loe = 5; giat(u, 44); tieng('het'); keu('gamquy', 1, 1.1); keu('bum', .9, 1.1); } dang(k < C.tan ? D_.het : D_.loaXuong, k < C.tan ? .5 : .1); if (k < C.tan) { u.gocLoa = lerp(u.gocLoa, 0, .4) + (noise(k) - .5) * .05; me.x -= f * Math.max(0, 1.6 - (k - C.het_) * .06); if (k < C.tan - 10) giat(u, 16); } else u.gocLoa = lerp(u.gocLoa, .55, .1); nhin(u, k < C.tan ? (me.x + X) / 2 : lerp(me.x, X, .5), 236, k < C.tan ? 1.02 : 1.12, .16);
      if (k > C.het_ && k < C.toi + 16 && (k - C.het_) % 4 === 1) { const x = me.x + f * (70 + (k - C.het_) * C.nhanh); if (x > -60 && x < 860) { crack(x, (k & 7) === 1 ? 1 : 0); dust(x, GY, 7, f, 11); if ((k & 7) === 1) debris(x, GY - 4, 4, '#4a3f5e'); } if ((k - C.het_) % 12 === 1) keu('n_dat', .7, 1, x); } }
    if (k === C.toi) { u.dich.snap = 1; u.cho = 0; danh(u, 60); giat(u, 26); keu('n_hu', 1); keu('rac', .8); u.dich.chup = 1; } if (k > C.toi && k < C.tan) { u.tan = (k - C.toi) / (C.tan - C.toi); if ((k - C.toi) % 6 === 0) danh(u, 16); } if (k === C.tan) { danh(u, 240 + Math.max(0, 96 - 16 * Math.floor((C.tan - C.toi - 1) / 6)), 1); u.tan = 1; } if (k > C.toi) u.dich.an = u.hat || (typeof stats !== 'undefined' && stats) ? 1 : 0;
  },
  sau(u, k) { if (k >= UL.loa.dua && k < UL.loa.het_) { const [x, y] = LOA.mieng(), z = (k - UL.loa.dua) / (UL.loa.het_ - UL.loa.dua); lr(q => { for (let i = 0; i < 30; i++) { const v = (k * .045 + noise(i + 7)) % 1, a = (noise(i) - .5) * 2.1, d = (1 - v) * 230 + 14, dx = Math.cos(a) * d * me.face, dy = Math.sin(a) * d; cutLine(q, x + dx, y + dy, 12 + (1 - v) * 26, 2.4 * z + .6, Math.atan2(dy, dx), LILA[1 + i % 3]); } }); } }, // không khí bị hút vào miệng loa
  truoc(u, k) {
    const C = u.C, f = u.f, n = k - C.het_; if (n >= 0 && n < 62) { const [x, y] = LOA.mieng(); lr(q => {
      for (let i = 0; i < 9; i++) { const m = n - i * 4.4; if (m < 0) continue; const X = x + f * m * C.nhanh, h = 34 + m * 7.2, al = clamp(1 - m / 58, 0, 1); if (al <= 0) continue; q.globalAlpha = al; for (const [c, w, d] of [['#43207f', 19, 7], ['#b57bff', 10, 2], ['#ffffff', 4, 0]]) { q.strokeStyle = c; q.lineWidth = w * al + 1; q.beginPath(); q.ellipse(X - f * d, y, 12 + m * .9, h, 0, f > 0 ? -1.5 : 1.64, f > 0 ? 1.5 : 4.64); q.stroke(); } } q.globalAlpha = 1;
      for (let i = 0; i < 34; i++) { const v = (n * .05 + noise(i)) % 1, X = x + f * (20 + v * 760), Y = y + (noise(i + 5) - .5) * (60 + v * 330); if (n < 54) cutLine(q, X, Y, 34 + v * 40, 2.6 * (1 - v) + 1, (Y - y) / 900 * f, LILA[i % 3]); }
      if (n < 7) for (const [r, c] of [[1.3, '#b57bff'], [.8, '#ffffff']]) dot2(q, x + f * 16, y, (34 - n * 4) * r, c); });
    }
    if (u.hat && u.tan < 1) veHat(u, u.tan, 0);
  },
  chu(u, k) { const n = k - UL.loa.het_; if (n >= 0 && n < 58) chuTo('CHẾT ĐI!', 400, 118, n, 58); }
};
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

const NHAN = {
  dai: () => UL.nhan.het,
  vao(u) { u.xE = u.E.x; u.x0 = me.x; },
  tam: u => [me.x + u.f * 104, GY - 172],
  buoc(u, k) {
    const C = UL.nhan, f = u.f, X = u.xE, pw = clamp((k - C.tu) / (C.nen - C.tu), 0, 1);
    if (k < C.ban) { const n = k >= C.nen; dang(n ? D_.nen : D_.tuLuc, n ? .16 : .14); me.x = lerp(me.x, u.x0 - f * (pw * 14 + (n ? 14 : 0)), .1); nhin(u, me.x + f * 70, 232, 1.16 + pw * .12 + (n ? .1 : 0), .07); if (k > C.tu && k < C.nen) giat(u, 1 + pw * pw * 15); if (k >= C.cam) u.rung = 0; if (k === 6) { tieng('nhan'); keu('kiemkhi', .5, .7); } if (k === C.tu) keu('gong', .8); const i = [24, 40, 54, 66, 76, 84, 91].indexOf(k); if (i >= 0) { keu('day2', .6 + i * .05, .8 + i * .07); keu('trong', .5 + i * .07, .8 + i * .05); if (i % 2) keu('zap', .6, .9 + i * .05); u.nhay = 9; } if (k === C.nen) { keu('hut', 1, .7); tieng('nhan'); } }
    else if (k < C.tat) { if (k === C.ban) { u.loe = 8; giat(u, 60); keu('bum', 1, .8); keu('n_hu', 1); keu('no', .9, .8); } dang(D_.ban, .5); me.x -= f * Math.max(0, 1.5 - (k - C.ban) * .05); giat(u, 26); nhin(u, me.x + f * 250, 222, .84, .2); giatDich(u); u.dich.lac = (noise(k) - .5) * 10; u.dich.dy = lerp(u.dich.dy, -10, .1); if ((k - C.ban) % 5 === 2) danh(u, 17); }
    else { if (k === C.tat) { danh(u, 260, 1); keu('n_dat', 1); crack(X, 1); dust(X, GY, 14, f, 11); } u.dich.lac = 0; u.dich.dy *= .7; dang(k < C.tat + 8 ? D_.ban : D_.thuTay, .13); nhin(u, (me.x + X) / 2, 250, 1.08, .06); }
    if (u.nhay) u.nhay--; u.quy = clamp(k < C.tat ? (k - 9) / 22 : 1 - (k - C.tat) / 16, 0, 1);
  },
  sau(u, k) { // DEEKAY đứng sau DKDZ, hai tay ôm quả cầu; giống ulti cũ
    const C = UL.nhan, f = u.f, [cx, cy] = NHAN.tam(u), S = 1.7, kick = k >= C.ban ? 1 : 0, up = ease(u.quy), pw = clamp((k - C.tu) / (C.nen - C.tu), 0, 1), sq = clamp((k - C.nen) / (C.cam - C.nen), 0, 1), r = NHAN.r(u, k), bx = me.x - f * 40; if (up <= 0) return;
    if (!kick) lr(q => { if (k > 8 && !sq) for (let i = 0; i < 5 + pw * 10; i++) stream(q, cx + (noise(i + 11) - .5) * 900, i % 4 ? 360 + noise(i) * 60 : -40, cx, cy, 4 + pw * 8, ST(), i * 5.3); for (let i = 0; i < pw * 22; i++) { const v = (ST() * .012 + noise(i + 5)) % 1; rockAt(q, cx + (noise(i + 44) - .5) * 860, GY + 10 - v * 380, 5 + noise(i + 2) * 12, ST() * .05 + i); } });
    g.save(); g.beginPath(); g.rect(-900, -400, 2600, GY + 406); g.clip(); g.translate(bx - f * (kick ? 26 : sq * 12), GY + (1 - up) * 260); g.scale(f * S, S); const lx = (cx - bx) * f / S / SPRK, ly = (cy - GY) / S / SPRK, sp = (r / S + 13) / SPRK; u.dk = u.dk || { t: 0, an: 'si', giu: [] }; u.dk.clk = u.t; spiritPaint(g, { ...HOV, torso: kick ? 8 : -8 * sq, t: kick ? [[lx + 2, ly - 16, 1, 0], [lx + 14, ly + 22, 1, 0]] : [[lx - sp * .9, ly - sp * .45, 1, 0], [lx + sp * .9, ly + sp * .45, 1, 0]], glow: 1, rage: pw > .5 || kick ? 1 : 0, roar: kick ? 1 : pw * .6 + (u.nhay || 0) * .04 }, 0, 0, up, u.dk); g.restore();
  },
  r(u, k) { const C = UL.nhan, pw = clamp((k - C.tu) / (C.nen - C.tu), 0, 1); return k < C.ban ? lerp(4 + ease(pw) * 62 + (u.nhay || 0) * 1.3, 5, ease(clamp((k - C.nen) / (C.cam - C.nen), 0, 1))) : Math.max(0, 40 - Math.max(0, k - C.tat) * 4); },
  truoc(u, k) {
    const C = UL.nhan, f = u.f, [cx, cy] = NHAN.tam(u), t = ST(), pw = clamp((k - C.tu) / (C.nen - C.tu), 0, 1), sq = clamp((k - C.nen) / (C.cam - C.nen), 0, 1), r = NHAN.r(u, k);
    if (k < C.ban) lr(q => { if (k < C.tu) { const [hx, hy] = tayCam(), z = k / C.tu; zap(q, hx, hy, lerp(hx, cx, z), lerp(hy, cy, z), k >> 1, 5, 14); }
      for (let i = 0; i < 26 + pw * 40; i++) { const v = (t * .017 + noise(i)) % 1, a = noise(i + 3) * 6.284 + v * 1.6, d = (1 - v) * (190 + noise(i + 5) * 170) + r, z = 2 + (1 - v) * 4; if (!sq) { q.fillStyle = LILA[i % 4]; q.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, z, z); } } // hạt năng lượng xoáy vào tâm
      if (k > 6) darkOrb(q, cx, cy, Math.max(3, r), t, sq ? 1 : clamp((pw - .3) / .6, 0, 1)); for (let i = 0; i < 2 + pw * 3; i++) if ((k + i) % 5 < 3 && k > C.tu && !sq) { const a = noise(i + (k >> 1) * 7) * 6.284, L = r + 60 + noise(i + 3 + k) * 170; zap(q, cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * L, Math.min(GY, cy + Math.sin(a) * L), i + (k >> 1), 4 + pw * 3, 26); }
      if (sq) { for (let i = 0; i < 40; i++) { const a = noise(i) * 6.284, d = 24 + ((noise(i + 3) * 460 - k * 44) % 460 + 460) % 460; cutLine(q, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 36 + d * .2, 5 * (k < C.cam ? 1 : .3), a, LILA[i % 3]); } if (k >= C.cam) for (const a of [0, 1.57]) cutLine(q, cx, cy, a ? 60 : 230, 5, a, '#ffffff'); } }); // một điểm sáng, im bặt rồi mới bắn
    else if (k < C.het) { // chùm nằm ngang: dày gần hết màn hình, phủ hết bề ngang sân
      const n = k - C.ban, mo = ease(clamp((n + 1) / 5, 0, 1)), dong = 1 - ease(clamp((k - C.tat) / 14, 0, 1)), w = 196 * mo * dong * (1 + Math.sin(n * 1.9) * .05), L = 1700 * ease(clamp((n + 1) / 4, 0, 1)); if (w < 1) return;
      lr(q => { q.save(); q.translate(cx, cy + 14 * mo); q.scale(f, 1); for (const [z, c] of [[1.24, LILA[5]], [1.1, LILA[4]], [.97, LILA[3]], [.79, LILA[2]], [.57, LILA[1]], [.38, '#ffffff']]) { const P = [[-30 * z, 0]]; for (let i = 0; i <= 36; i++) P.push([i / 36 * L, -w * z * Math.min(1, .34 + i * .3) * (.86 + noise((i - n * 1.5 | 0) * 3 + z * 9) * .22)]); for (let i = 36; i >= 0; i--) P.push([i / 36 * L, w * z * Math.min(1, .34 + i * .3) * (.86 + noise((i - n * 1.5 | 0) * 3 + 50 + z * 9) * .22)]); poly(q, P, c); }
        for (let i = 0; i < 34; i++) { const a = (noise(i) * L + n * 84) % Math.max(1, L), y = (noise(i + 5) - .5) * w * 2.1; cutLine(q, a, y, 110, 5 * dong, 0, i % 3 ? LILA[2 + i % 2] : '#ffffff'); } for (let i = 0; i < 6; i++) { const a = (i * 250 + n * 38) % 1500; if (a > L) continue; q.strokeStyle = LILA[i % 2 ? 1 : 3]; q.lineWidth = 9 * dong; q.beginPath(); q.ellipse(a, 0, 26, w * 1.24, 0, -1.7, 1.7); q.stroke(); } for (let i = 0; i < 4; i++) zap(q, 0, 0, L, (noise(i + (k >> 1)) - .5) * w * 2.6, i * 7 + (k >> 1), 7, 60); q.restore(); darkOrb(q, cx, cy, Math.max(4, (50 + Math.sin(k * 2) * 6) * dong), t * 3, 1); });
      if (k < C.tat) { u.dich.trong = 1; veDich(u, k % 6 < 3 ? '#0a0414' : '#3a1a68'); u.dich.trong = 0; lr(q => { for (let i = 0; i < 18; i++) { const v = (n * .08 + noise(i)) % 1, z = 13 * (1 - v); q.fillStyle = i % 2 ? '#0a0414' : '#7d45d8'; q.fillRect(u.xE + f * v * 300, GY - 20 - noise(i + 6) * 110 - v * 40 * (noise(i + 3) - .3), z, z); } }); }
    }
  }
};
const MODUN = [DAO, LOA, NHAN];

/* ---------- cảnh ---------- */
function laNguoi() { if (!coSan() || typeof isHuman !== 'function') return !bot; return SIDE < 2 && isHuman(SIDE); }
function startUlt(a) {
  if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; const E = dichThat(); fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Tủ Đồ';
  ult = { kind: 'tu', khongDo: 1, t: 0, k: 0, pha: 'mo', a, f: me.face, E, mon: -1, chon: 1, het: 0, nguoi: laNguoi(), cam: { x: 400, y: 225, z: 1 }, may: null, rung: 0, lac: null, loe: 0, xam: 0, map: 1, no: 0, chet: 0, cam_: 0, n: 0, dich: { dy: 0, an: 0, lac: 0, san: E.san || 0, nen: 0 }, cy0: typeof CAMY !== 'undefined' && coSan() ? CAMY : 0, cyk: 1, alt0: E.alt || 0, sam: me.san || 0,
    phim(c) { if (ult !== this || this.pha !== 'chon' || this.het) return; if (c === 'A' || c === 'D') { const n = clamp(this.chon + (c === 'D' ? 1 : -1), 0, 2); if (n !== this.chon) { this.chon = n; this.doi = 8; keu('chon', .8, 1.1 + n * .1); } } else if (c === 'J') this.chot(this.chon); },
    chot(i) { this.mon = this.chon = i; this.het = this.k || 1; keu('chot', 1); tieng(MON[i]); this.loe = 3; } };
  dm.hurtT = 0; ult.dat = [me.x, 0]; me.alt = me.vy = 0;
}
const sang = (u, p) => { u.pha = p; u.k = 0; };
function ultStep() {
  if (ult.kind === 'void') return voidStep(); // Không: tuyệt kỹ dạng 1 (kiem.js)
  const u = ult, E = u.E, f = u.f; u.t++; const k = u.k++; u.rung *= .84; if (u.rung < .6) u.rung = 0; if (u.loe) u.loe--; if (u.doi) u.doi--; E.hurtT = 0; me.hurtT = 0;
  if (u.pha === 'mo') {
    const C = UL.mo; if (k === 0) { keu('oan', .9); keu('tim', .9); u.rung = 0; } const z = ease(clamp(k / C.lan, 0, 1));
    dang({ ...(k < C.lan ? D_.an : D_.an2), grow: 1 - ease(clamp((k - 4) / 22, 0, 1)) }, k < C.lan ? .2 : .16); nhin(u, me.x, 268, 1.62 - .34 * ease(clamp((k - C.lan) / 50, 0, 1)), .11);
    if (k === C.lan) { keu('gong', 1); keu('n_hu', .9); u.loe = 3; giat(u, 22); } if (k > C.lan && k < C.phu) { giat(u, 5); if ((k - C.lan) % 16 === 4) keu('hut', .5, .7); } if (k === C.phu) keu('bum', .7, .8);
    u.lan = clamp((k - C.lan) / (C.phu - C.lan), 0, 1); u.map = 1 - ease(clamp((k - C.lan) / 30, 0, 1)); u.cyk = u.map;
    const r = ease(clamp(k / 24, 0, 1)); E.vy = 0; E.alt = u.alt0 * (1 - r) ** 1.4; u.dich.san = (u.dich.san || 0) * .86; if (k >= 24) E.alt = 0; if (k === 8 && E.an !== 'idle' && !(u.alt0 > 4)) E.play('idle'); if (k === 22 && E.an !== 'idle') E.play('idle'); dm.step(); E.alt = Math.max(0, u.alt0 * (1 - r) ** 1.4); E.vy = 0; if (Math.abs(me.x - E.x) > 20) E.face = me.x > E.x ? 1 : -1;
    if (k >= C.het) sang(u, 'tu');
  } else if (u.pha === 'tu') {
    const C = UL.tu; dang(D_.cho, .12); nhin(u, me.x, 224, 1.08, .08); dm.step(); if (k === 2) { keu('gamquy', .8); keu('khoi', .7); giat(u, 10); } if (k === C.bau) keu('bop', .8); if (k === C.gong) { keu('gong', .6, .8); } if (k > C.gong && k < C.keo) giat(u, 3 + (k - C.gong) * .3); if (k === C.keo) { tieng('keo'); keu('xe', .5, .8); } if (k === C.cach) { tieng('cach'); keu('go', .9, .8); giat(u, 14); u.loe = 2; }
    if (k >= C.het) sang(u, 'chon');
  } else if (u.pha === 'chon') {
    const C = UL.chon; dm.step(); nhin(u, me.x, 224, 1.08, .08); if (!u.het) { dang(D_.cho, .1); if (!k) u.may_ = C.may[0] + rnd(0, C.may[1] - C.may[0]) | 0, u.dinh = Math.random() * 3 | 0; if (!u.nguoi) { if (k > 8 && k % 11 === 0 && u.chon !== u.dinh) u.phim(u.dinh > u.chon ? 'D' : 'A'); if (k >= u.may_) u.chot(u.dinh); } else if (k >= C.max) { u.chot(Math.random() * 3 | 0); } if (u.nguoi && C.max - k <= 60 && (C.max - k) % 20 === 0) keu('tim', .6); }
    else { const n = k - u.het; dang(D_.bat, .16); if (n === 14) tieng('keo'); if (n === 28) { tieng('cach'); keu('go', 1, .7); giat(u, 10); } if (n === 24) { u.cam_ = 1; keu('keng', .8); u.loe = 2; sparks(...tayCam(), '#e2c8ff', 12); } if (n >= C.chot) { sang(u, 'don'); MODUN[u.mon].vao(u); $('name').textContent = 'Tủ Đồ: ' + TEN[u.mon]; } }
  } else if (u.pha === 'don') {
    const M = MODUN[u.mon]; if (E.an === 'idle') dm.step(); M.buoc(u, k); if (u.k >= M.dai(u)) { sang(u, 'ket'); u.dich.dy = u.dich.lac = u.dich.nen = 0; me.alt = 0; me.face = f; u.up = 0; }
  } else if (u.pha === 'ket') {
    const C = UL.ket, loa = u.mon === 1, b0 = loa ? C.tu : 6, X = E.x; dang({ ...(u.mon === 0 ? D_.thuDao : loa ? D_.loaXuong : D_.thuTay), grow: ease(clamp((k - C.vo - 6) / 30, 0, 1)) }, .12);
    if (k === 0) { u.loe = 4; keu('ko', .8, .9); } u.xam = k < C.mau ? ease(clamp(k / 5, 0, 1)) : u.xam; if (loa && k === C.im) { keu('hut', .6, 1.3); } if (loa) { u.tan = 1 - clamp((k - C.im) / (C.tu - C.im), 0, 1); u.dich.an = k < C.tu ? 1 : 0; }
    if (k === b0 && !u.daQuy) { u.n = 0; if (E.set().lose) E.play('lose'); u.dich.guc = 0; } if (k > b0 && k <= C.quy && !u.daQuy) { const n = 28 * ease((k - b0) / (C.quy - b0)) | 0; while (u.n < n) { buocDich(u); u.n++; } } // khuỵu gối
    if (k === b0 + 16 && !u.daQuy) keu('buoc_da', .8); if (k === C.quy) { u.n = 0; if (E.set().down) E.play('down'); } if (k > C.quy && k <= C.guc) { const n = E.an === 'down' ? 18 : 20, m = n * ((k - C.quy) / (C.guc - C.quy)) ** 1.5 | 0; while (u.n < m) { buocDich(u); u.n++; } } if (k === C.guc) { while (u.n < 18) { buocDich(u); u.n++; } keu('nga', 1); dust(X, GY, 10, 0, 8); giat(u, 6); } E.alt = E.vy = 0; // gục hẳn
    if (k < C.guc) nhin(u, lerp(me.x, X, .62), 270, 1.26, .05); else nhin(u, 400, 225, 1, .085);
    if (k === C.mau) keu('vach', .6); if (k > C.mau) u.lanMau = (k - C.mau) / 24; if (k === C.vo) { keu('rac', 1, .8); keu('pha', .9); giat(u, 20); u.loe = 2; } if (k >= C.vo) { u.map = ease(clamp((k - C.vo) / 26, 0, 1)); if (u.cam_ && k === C.vo + 8) { u.cam_ = 0; sparks(...tayCam(), '#b57bff', 14); } }
    if (k >= C.het) return xongUlti(u);
  }
  stepPower(); for (const x of [...fx]) { x.t++; if (x.tick) x.tick(x.t); } fx = fx.filter(x => x.t < x.life); shake = dark = flash = 0;
  // máy quay: luôn đuổi theo điểm nhắm; khi còn thấy sân cũ thì không lia ra ngoài mép sân
  if (u.may) { const c = u.cam, [x, y, z, v] = u.may; c.z += (z - c.z) * v; const w = 400 / c.z, h = 225 / c.z, m = u.pha === 'mo' || u.pha === 'ket' ? Math.max(u.map, 0) : 0, kx = clamp(x, w, 800 - w), nx = m > .02 || u.pha === 'mo' ? kx : clamp(x, w - 260, 1060 - w), ny = c.z >= 1 ? clamp(y, h, 450 - h) : 450 - h + 6; c.x += (nx - c.x) * v; c.y += (ny - c.y) * v; if (u.pha === 'mo' || m > .02) { c.x = clamp(c.x, w, 800 - w); } if (c.z >= 1) c.y = clamp(c.y, h, 450 - h); if (u.pha === 'ket' && u.k > UL.ket.vo) { const q = ease(clamp((u.k - UL.ket.vo) / 34, 0, 1)); c.x = lerp(c.x, 400, q); c.y = lerp(c.y, 225, q); c.z = lerp(c.z, 1, q); } }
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
    const mo2 = chot >= 0 ? 1 - clamp(chot / 14, 0, 1) : 1; if (mo2 <= 0) continue; veMon(g, n, x, y + dy, s, go, { tam: 1, vien: ch ? (t / 4 | 0) % 4 ? '#ffffff' : '#ffe04a' : 0, al: (ch || u.pha !== 'chon' ? 1 : .72) * mo2 }); if (u.pha === 'chon' && !ch) veMon(g, n, x, y + dy, s, go, { tam: 1, phang: '#1c0d38', al: .34 * mo2 });
  }
}
function ultDraw() {
  if (ult.kind === 'void') return voidDraw();
  const u = ult, k = u.k, M = u.pha === 'don' ? MODUN[u.mon] : null, c = u.cam, full = u.pha !== 'mo' || u.lan >= 1, C = UL.ket, vo = u.pha === 'ket' && k > C.vo; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  if (u.dich.chup) { u.dich.chup = 0; u.hat = chupDich(u); u.dich.an = 1; } const r = Math.min(26, u.rung), T_ = u.t; u.lac = r ? [(noise(T_ * 1.3) - .5) * r | 0, (noise(T_ * 1.3 + 7) - .5) * r * .7 | 0] : null;
  g.fillStyle = '#07030f'; g.fillRect(0, 0, W, H); const may = () => { g.setTransform(1, 0, 0, 1, 0, 0); if (u.lac) g.translate(u.lac[0], u.lac[1]); g.translate(400, 225); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }; may(); const du = u.pha === 'don' ? clamp(k / 90, .2, 1) : .2;
  if (!full || vo) nenSan(u);
  if (!vo) { g.save(); const R0 = 8 + (u.lan || 0) ** 1.8 * 980, vien = d => { for (let i = 0; i <= 72; i++) { const a = i % 72 / 72 * 6.284, z = (R0 + d) * (1 + (noise(i % 72 + (T_ >> 1) * 3) - .5) * .1), x = me.x + Math.cos(a) * z, y = GY - 4 + Math.sin(a) * z * (Math.sin(a) > 0 ? .34 : 1); i ? P2.lineTo(x, y) : P2.moveTo(x, y); } }; let P2 = g; if (!full) { if (u.lan > 0) { g.fillStyle = `rgba(7,3,15,${.45 * Math.min(1, u.lan * 3)})`; g.fillRect(-60, -60, 920, 570); } g.beginPath(); vien(0); g.clip(); } if (full || u.lan > 0) nenVuc(u, du); g.restore(); may();
    if (!full && u.lan > 0) lr(q => { P2 = q; for (const [col, w, d] of [[LILA[5], 30, 9], [LILA[3], 20, 4], [LILA[1], 9, 0], [LILA[0], 4, 0]]) { q.strokeStyle = col; q.lineWidth = w * (.35 + u.lan * .8); q.beginPath(); vien(d); q.stroke(); } for (let i = 0; i < 10; i++) { const a = -noise(i + (T_ >> 1)) * 3.14; zap(q, me.x + Math.cos(a) * R0, GY - 4 + Math.sin(a) * R0, me.x + Math.cos(a) * (R0 + 70), GY - 4 + Math.sin(a) * (R0 + 70), i + (T_ >> 1), 5, 20); } }); } // mép lãnh địa: vành lửa tím ăn dần ra
  else manhVo(u, k - C.vo);
  may();
  // DEEKAY chính diện
  if (u.pha === 'tu' || u.pha === 'chon' || u.pha === 'don' && k < 18) { const A = UL.tu, don = u.pha === 'don', ch = u.pha === 'chon', n = ch && u.het ? k - u.het : -1, keo = ch ? 1 : don ? 0 : clamp((k - A.keo) / (A.cach - A.keo), 0, 1), mo = n >= 0 ? 1 - ease(clamp((n - 14) / 14, 0, 1)) : keo < 1 ? keo * keo * (3 - 2 * keo) : ch || don ? keo : 1 + Math.sin(Math.min(1, (k - A.cach) / 8) * 3.14) * .05, gong = !ch && !don ? clamp((k - A.gong) / 10, 0, 1) * (1 - clamp((k - A.keo) / 8, 0, 1)) : 0, bau = don ? 1 - k / 10 : ch ? n > 28 ? 1 - clamp((n - 28) / 10, 0, 1) : 1 : clamp((k - A.troi + 4) / (A.bau - A.troi + 4), 0, 1);
    const Y = GY - TU.cao; if (mo > .05) { const z = g.createRadialGradient(me.x, Y - 54, 10, me.x, Y - 54, 300); z.addColorStop(0, `rgba(190,120,255,${.34 * mo})`); z.addColorStop(1, 'rgba(90,30,200,0)'); g.fillStyle = z; g.fillRect(me.x - 320, Y - 370, 640, 640); lr(q => { for (let i = 0; i < 9; i++) { const a = -2.7 + i * .29 + Math.sin(T_ / 40 + i) * .05, w = .05 + noise(i) * .05; q.fillStyle = `rgba(200,140,255,${.1 * mo})`; q.beginPath(); q.moveTo(me.x, Y - 54); q.lineTo(me.x + Math.cos(a - w) * 620, Y - 54 + Math.sin(a - w) * 620); q.lineTo(me.x + Math.cos(a + w) * 620, Y - 54 + Math.sin(a + w) * 620); q.fill(); } }); } // sáng hắt ra ngoài
    veTruoc(g, me.x, Y, TU.S, { hien: ch ? 1 : don ? 1 - k / 18 : k / A.troi, bau, mo: Math.min(1.05, mo), run: gong, nut: gong, ngua: -gong * 4, ha: gong ? .9 : .25 + mo * .3, sang: mo }); if (!don) { g.save(); if (n >= 14) { g.beginPath(); const hw = TU.w * TU.S * mo; g.rect(me.x - hw, Y + TU.tren * TU.S - 60, hw * 2, 240); if (n < 24) g.rect(-900, -400, 2600, 1400); g.clip(); } veMonTu(u); g.restore(); } }
  if (M && M.sau) M.sau(u, k);
  // bóng dưới chân, địch, DKDZ
  const dy = lechDat(me.x) * u.map - u.sam * (u.pha === 'mo' ? Math.max(0, 1 - k / 20) : 0), E = u.dich; g.fillStyle = 'rgba(0,0,0,.4)'; if (!E.an) g.fillRect(dm.x - 46 | 0, GY - 1 + lechDat(dm.x) * u.map | 0, 92, 4); g.fillRect(me.x - 40 | 0, GY - 1 + dy | 0, 80, 4);
  const xuyen = u.pha === 'don' && u.mon === 0 && k >= UL.dao.da && k < UL.dao.roc; if (xuyen) veCam(u); // lúc đâm: lưỡi đao nằm sau thân địch, mũi ló ra sau lưng
  if (!E.an) { g.save(); g.translate(E.lac || 0, 0); if (E.nen) { g.translate(dm.x, GY); g.scale(1 + E.nen * .12, 1 - E.nen * .16); g.translate(-dm.x, -GY); } veDich(u); g.restore(); }
  if (u.pha === 'ket' && u.mon === 1 && u.hat && k < C.tu && k >= C.im) veHat(u, u.tan, 1);
  g.save(); g.translate(0, dy); if (u.mon !== 1 && !xuyen) veCam(u); me.draw(); if (u.mon === 1) veCam(u); g.restore(); g.globalAlpha = 1;
  if (M) M.truoc(u, k); for (const x of fx) x.draw(x.t); g.globalAlpha = 1; if (vo) manhVo(u, k - C.vo, 1);
  // ---- lớp theo màn hình ----
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (u.xam > 0 && u.pha === 'ket') { g.save(); if (u.lanMau > 0) { const [x, y] = [(me.x - c.x) * c.z + 400, (GY - 60 - c.y) * c.z + 225]; g.beginPath(); g.rect(0, 0, W, H); g.arc(x, y, Math.max(1, ease(Math.min(1, u.lanMau)) * 980), 0, 6.284); g.clip('evenodd'); } if (!(u.lanMau >= 1)) { g.globalCompositeOperation = 'saturation'; g.globalAlpha = u.xam; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .16 * u.xam; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); } g.restore(); } // xám phủ lúc vẽ, không dùng filter nên không thể sót lại
  if (M && M.chu) M.chu(u, k);
  const vien = (u.pha === 'mo' ? ease(clamp(k / 14, 0, 1)) : u.pha === 'ket' ? 1 - ease(clamp((k - C.vo) / 24, 0, 1)) : 1) * 22; if (vien > .5) { g.fillStyle = '#000'; g.fillRect(0, 0, W, vien); g.fillRect(0, H - vien, W, vien); }
  if (u.pha === 'mo' && k > UL.mo.lan) cineText('Bành trướng lãnh địa.', 400, 430, 18, '#e2c8ff', clamp((k - UL.mo.lan) / 10, 0, 1));
  if (u.pha === 'chon') { // tên món dưới tủ, phím và đồng hồ nằm trong dải đen
    const n = u.het ? k - u.het : 0, al = u.het ? 1 - clamp((n - 16) / 12, 0, 1) : clamp(k / 8, 0, 1), i = u.chon, x = clamp((me.x - c.x) * c.z + 400, 150, 650), p2 = coSan() && SIDE === 1 && mode === '2p' && !NET.role;
    cineText(TEN[i], x, 302 - (u.doi || 0) * .6, 30 + (u.doi || 0), u.het ? '#ffe04a' : '#ffffff', al, 'center'); if (!u.het && u.nguoi) { cineText(p2 ? '← →  ĐỔI MÓN      NUM 1  CHỐT' : 'A  D  ĐỔI MÓN      J  CHỐT', 400, 443, 13, '#ffe04a', al); const z = 1 - k / UL.chon.max; g.globalAlpha = al; g.fillStyle = k > UL.chon.max - 40 ? '#ff5a7a' : '#b57bff'; g.fillRect(400 - 200 * z, 427, 400 * z, 3); g.globalAlpha = 1; } }
  if (u.loe) { g.fillStyle = `rgba(246,239,255,${Math.min(.85, u.loe * .16)})`; g.fillRect(0, 0, W, H); }
}
/* lãnh địa vỡ như kính: hình chụp nền lãnh địa cắt mảnh, rơi và xoay; sau lưng là sân thật. truoc = 1 vẽ vài mảnh gần bay trước mặt */
function manhVo(u, n, truoc) {
  if (!u.anh) { const c = u.anh = mkbg(), q = c.getContext('2d'), g0 = g, cu = { ...u.cam }, l = u.lac; u.lac = null; g = q; g.setTransform(1, 0, 0, 1, 0, 0); g.translate(400, 225); g.scale(cu.z, cu.z); g.translate(-cu.x, -cu.y); nenVuc(u, .2); g = g0; u.lac = l; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (u.lac) g.translate(u.lac[0], u.lac[1]); const N = 10, M = 6, P = (i, j) => [i / N * W + (i && i < N ? (noise(i * 7 + j * 3) - .5) * 64 : 0), j / M * H + (j && j < M ? (noise(i * 5 + j * 11) - .5) * 56 : 0)];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const s = noise(i * 13 + j * 17), gan = s > .82; if (!!truoc !== gan) continue; const cx = (i + .5) / N * W, cy = (j + .5) / M * H, w = Math.max(0, n - 5 - Math.hypot(cx - 400, cy - 260) * .012 - s * 6), dx = (cx - 400) * .012 * w, dy = -1.6 * w * s + .5 * w * w; if (cy + dy > H + 90) continue; if (truoc && w <= 0) { continue; } const z = Math.max(.1, 1 - w * .008); g.save(); g.translate(cx + dx, cy + dy); g.rotate((s - .5) * w * .1); g.scale(z * Math.abs(Math.cos(w * .07 * (s + .3))) + .04, z); g.translate(-cx, -cy); g.beginPath(); for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) g.lineTo(...P(a, b)); g.closePath(); g.save(); g.clip(); g.drawImage(u.anh, 0, 0); g.restore(); g.strokeStyle = n < 5 ? '#ffffff' : LILA[1 + (s * 3 | 0)]; g.lineWidth = 2; g.stroke(); g.restore(); }
  g.restore();
}
return [startUlt, ultStep, ultDraw];
})(); // gói kín: tên biến trong file này không đụng các file khác của DKDZ
