/* Chất nước của Hải Thần. Nước không vẽ bằng mảng màu có viền mà dựng thành "độ dày": mỗi giọt cộng một gò tròn vào lưới 400×225, giọt gần nhau tự dính thành khối.
 * Xong mới tô từng điểm ảnh: chỗ dày thì xanh sâu, chỗ mỏng thì trong, sườn hướng lên trên trái bắt sáng, gợn chảy theo dòng, giọt mang bọt (b) thì trắng xốp. Màu trộn bằng lưới chấm cho hợp hình pixel.
 *   giot(x, y, r, b)            thêm một giọt, tọa độ sân         loNuoc(q, o)    tô mọi giọt đã thêm rồi xóa lưới. o: al độ rõ, vx vy hướng nước chảy, kx ky độ kéo sợi
 *   hat(x, y, z, vx, vy)        hạt nước bay nhỏ, kéo vệt theo vận tốc, tô cùng lượt loNuoc
 *   manNuoc(q, f)               tô cả màn theo công thức f(x, y) -> độ sáng 0..1, âm là để trống (dùng cho biển, sóng thần, quả cầu) */
const NW = 400, NH = 225, NDAY = new Float32Array(NW * NH), NBOT = new Float32Array(NW * NH), NHAT = [], NB = { x0: NW, x1: -1, y0: NH, y1: -1 };
const NC = document.createElement('canvas'); NC.width = NW; NC.height = NH; const NX = NC.getContext('2d', { willReadFrequently: true }), NIM = NX.createImageData(NW, NH), NPX = new Uint32Array(NIM.data.buffer);
const NMAU = ['#07173a', '#0a2350', '#0e3269', '#134584', '#17609f', '#1d78b4', '#2892c4', '#3fabd2', '#62c4de', '#90daea', '#c0edf5', '#e6f9fd', '#ffffff'].map(h => parseInt(h.slice(1, 3), 16) | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(5, 7), 16) << 16), NMAX = NMAU.length - 1;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
const NNH = (() => { const n = 128, o = new Float32Array(n * n), G = (s, m) => (x, y) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (i, j) => hash(((i % m + m) % m) * 7.13 + ((j % m + m) % m) * 31.7 + s); return lerp(lerp(h(X, Y), h(X + 1, Y), u), lerp(h(X, Y + 1), h(X + 1, Y + 1), u), v); }; // nhiễu mịn lặp kín 128×128
  const A = G(1, 8), B = G(50, 16), C = G(90, 32); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) o[y * n + x] = A(x / 16, y / 16) * .5 + B(x / 8, y / 8) * .32 + C(x / 4, y / 4) * .18; return o; })();
const nn = (x, y) => NNH[((y | 0) & 127) << 7 | (x | 0) & 127]; // nhiễu tại một điểm
const gan01 = (v, a, b) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };
const chamM = (x, y, v, al) => NMAU[v <= 0 ? 0 : v >= 1 ? NMAX : (v * NMAX + BAYER[(y & 3) << 2 | x & 3] + .5) | 0] | (al > 255 ? 255 : al) << 24;
function giot(x, y, r, b = 0) {
  x *= .5; y *= .5; r *= .8; if (!(r > .4)) return; const x0 = Math.max(0, Math.ceil(x - r)), x1 = Math.min(NW - 1, Math.floor(x + r)), y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(NH - 1, Math.floor(y + r)); if (x0 > x1 || y0 > y1) return;
  const k = 1 / (r * r); if (x0 < NB.x0) NB.x0 = x0; if (x1 > NB.x1) NB.x1 = x1; if (y0 < NB.y0) NB.y0 = y0; if (y1 > NB.y1) NB.y1 = y1;
  for (let j = y0; j <= y1; j++) { const dy = (j - y) * (j - y); for (let i = x0, o = j * NW + x0; i <= x1; i++, o++) { const d = 1 - ((i - x) * (i - x) + dy) * k; if (d > 0) { const v = d * d; NDAY[o] += v; if (b) NBOT[o] += v * b; } } }
}
const hat = (x, y, z, vx = 0, vy = 0) => { NHAT.push([x, y, z, vx, vy]); };
function loNuoc(q, o = {}) {
  const { al = 1, vx = 0, vy = 0, kx = 1, ky = 1 } = o, TH = .36, tx = T * vx, ty = T * vy; let { x0, x1, y0, y1 } = NB; const co = x1 >= x0;
  if (co) { x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(NW - 1, x1 + 1); y1 = Math.min(NH - 1, y1 + 1); }
  let X0 = co ? x0 : NW, X1 = co ? x1 : -1, Y0 = co ? y0 : NH, Y1 = co ? y1 : -1; for (const h of NHAT) { const a = h[0] / 2, b = h[1] / 2; if (a < 3 || a > NW - 4 || b < 6 || b > NH - 4) { h[2] = 0; continue; } X0 = Math.min(X0, a - 3 | 0); X1 = Math.max(X1, a + 4 | 0); Y0 = Math.min(Y0, b - 6 | 0); Y1 = Math.max(Y1, b + 4 | 0); }
  if (X1 < X0) { NHAT.length = 0; return; } X0 = Math.max(0, X0); Y0 = Math.max(0, Y0); X1 = Math.min(NW - 1, X1); Y1 = Math.min(NH - 1, Y1);
  for (let y = Y0; y <= Y1; y++) NPX.fill(0, y * NW + X0, y * NW + X1 + 1);
  if (co) for (let y = y0; y <= y1; y++) for (let x = x0, p = y * NW + x0; x <= x1; x++, p++) {
    const h = NDAY[p]; if (h < TH) continue; const L = x > 0 ? NDAY[p - 1] : h, Rr = x < NW - 1 ? NDAY[p + 1] : h, U = y > 0 ? NDAY[p - NW] : h, D = y < NH - 1 ? NDAY[p + NW] : h, e = 1 / (.35 + h), gx = (Rr - L) * e, gy = (D - U) * e, day = 1 - Math.exp(-(h - TH) * 1.15);
    const n1 = nn((x + gx * 9) * kx - tx + 64, (y + gy * 9) * ky - ty + 64), n2 = nn((x * 2.1 + n1 * 16) * kx - tx * 1.7, (y * 2.1) * ky - ty * 1.7), sang = gx * .62 + gy * .95, vien = h < TH + .16;
    let v = .47 + sang * .5 + (n1 - .5) * .72 - day * .13 + (n2 > .66 ? (n2 - .66) * 1.5 : 0); if (vien) v += sang > .12 ? .3 : sang < -.12 ? -.26 : .05; if (sang > .2 && n2 > .5) v += .3; // mép hứng sáng, mép khuất, ánh lóe
    const b = NBOT[p] / h; if (b > 0) { const f = gan01(b + (n2 - .5) * 1.1 + (n1 - .5) * .5, .3, .62); if (f > 0) v = lerp(v, .84 + sang * .3 + (n2 - .5) * .42, f); }
    NPX[p] = chamM(x, y, v, (vien ? 200 : 214 + day * 41) | 0);
  }
  for (const [a0, b0, z, vX, vY] of NHAT) { if (!z) continue; const a = a0 / 2 | 0, b = b0 / 2 | 0, s = Math.hypot(vX, vY) || 1, m = z > 2.6 ? 3 : z > 1.5 ? 2 : 1; for (let i = m; i > 0; i--) { const c = (a - vX / s * i + .5) | 0, d = (b - vY / s * i + .5) | 0; NPX[d * NW + c] = chamM(c, d, .62, 210 - i * 45); } NPX[b * NW + a] = chamM(a, b, .95, 255); if (z > 2) { NPX[b * NW + a + 1] = chamM(a + 1, b, .7, 255); NPX[(b + 1) * NW + a] = chamM(a, b + 1, .55, 255); NPX[(b + 1) * NW + a + 1] = chamM(a + 1, b + 1, .4, 255); } }
  dan_(q, X0, Y0, X1, Y1, al); if (co) for (let y = y0; y <= y1; y++) { NDAY.fill(0, y * NW + x0, y * NW + x1 + 1); NBOT.fill(0, y * NW + x0, y * NW + x1 + 1); } NB.x0 = NW; NB.x1 = -1; NB.y0 = NH; NB.y1 = -1; NHAT.length = 0;
}
function dan_(q, x0, y0, x1, y1, al = 1) { const w = x1 - x0 + 1, h = y1 - y0 + 1; NX.putImageData(NIM, 0, 0, x0, y0, w, h); const s = q.imageSmoothingEnabled, a = q.globalAlpha; q.imageSmoothingEnabled = false; q.globalAlpha = a * al; q.drawImage(NC, x0, y0, w, h, x0 * 2, y0 * 2, w * 2, h * 2); q.globalAlpha = a; q.imageSmoothingEnabled = s; }
function manNuoc(q, f, x0 = 0, y0 = 0, x1 = NW - 1, y1 = NH - 1, al = 1, duc = 255) { // tọa độ ở đây là điểm của lưới (nửa tọa độ sân)
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(NW - 1, x1 | 0); y1 = Math.min(NH - 1, y1 | 0); if (x1 < x0 || y1 < y0) return;
  for (let y = y0; y <= y1; y++) for (let x = x0, p = y * NW + x0; x <= x1; x++, p++) { const v = f(x, y); NPX[p] = v < 0 ? 0 : chamM(x, y, v, duc); } dan_(q, x0, y0, x1, y1, al);
}
/* ---------- hình nước dựng từ giọt ---------- */
const dongGiot = (P, w, b = 0) => { for (let i = 0; i < P.length; i++) { const z = w * (P[i][2] ?? 1); giot(P[i][0], P[i][1], z, b); } }; // chuỗi giọt dọc một đường
function toeNuoc(x, y, n = 8, dir = 0, k = 1) { // nước toé: gò nước đùn lên, các ngón nước vươn ra rồi đứt thành giọt, giọt rơi theo trọng lực, chạm đất còn nảy hạt nhỏ
  const G = .42, S = Array.from({ length: Math.round(n * 1.1) }, (_, i) => { const u = (i + .5) / Math.round(n * 1.1) * 2 - 1; return { vx: (u * 3.6 + rnd(-.5, .5)) * k + dir * 2.3, vy: -(rnd(4.6, 8.6) * (1.1 - Math.abs(u) * .5)) * Math.sqrt(k), r: rnd(3.2, 5.6) * Math.sqrt(k), d: u * 13 * k }; });
  const H = Array.from({ length: Math.round(n * 2.6) }, () => ({ vx: rnd(-1, 1) * 5.4 * k + dir * 3, vy: -rnd(3, 10.5) * Math.sqrt(k), z: rnd(.8, 3.2), s: rnd(0, 3) })), san = y >= GY - 6;
  add(40, t => lowres(q => { const u = Math.min(1, (t + 1) / 6), v = Math.max(0, 1 - t / 15); if (v > 0) for (let i = -3; i <= 3; i++) giot(x + i * 9 * k * (.5 + u) + dir * t * .8, y - 3 - 15 * k * u * v * (1 - Math.abs(i) * .2), (8 - Math.abs(i)) * k * (.35 + .65 * v), .75);
    for (const p of S) for (let j = 0; j < 5; j++) { const s = t - j * .85; if (s < 0) continue; const X = x + p.d + p.vx * s, Y = y - 4 + p.vy * s + G * s * s * .5, z = p.r * (1 - j * .17) * (1 - t / 46); if (san && Y > GY + 1) continue; if (t < 9 || j < 2) giot(X, Y, z, j ? .2 : .45); else hat(X, Y, z * .4, p.vx, p.vy + G * s); }
    for (const p of H) { const s = t - p.s; if (s < 0 || s > 34) continue; const Y = y - 5 + p.vy * s + G * s * s * .5; if (san && Y > GY + 2) { const e = s - (-p.vy + Math.sqrt(p.vy * p.vy + 2 * G * 5)) / G; if (e < 6) hat(x + p.vx * (s - e) + p.vx * e * .3, GY - 5 * Math.sin(e / 6 * 3.14), .8, p.vx, 0); continue; } hat(x + p.vx * s, Y, p.z * (1 - s / 40), p.vx, p.vy + G * s); }
    loNuoc(q, { vy: -1.4, ky: .7 }); }));
}
function luoiSong(q, x, y, r, an, day, t = 0) { // lưỡi sóng: màn nước cong, mép trước cuộn bọt, đuôi tơi thành giọt
  const n = Math.max(26, r * 1.1 | 0); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, b = an + u * 1.42, m = 1 - Math.abs(u) ** 2.2, g1 = nhieu(u * 7 - t * .55 + 30), z = r * (1 + (g1 - .5) * .13); giot(x + Math.cos(b) * (z - day * .5 * m), y + Math.sin(b) * (z - day * .5 * m), day * (.24 + .5 * m)); giot(x + Math.cos(b) * z, y + Math.sin(b) * z, 1.6 + day * .3 * m * (.6 + g1 * .8), 1); if (i % 3 === 0) giot(x + Math.cos(b) * (z + 3 + g1 * 6 * m), y + Math.sin(b) * (z + 3 + g1 * 6 * m), 2.4 * m + .6, 1); }
  for (let i = 0; i < 11; i++) { const e = (t * .11 + hash(i)) % 1, b = an + (hash(i + 4) * 2 - 1) * 1.4, d = r - day * .6 - e * r * .9; hat(x + Math.cos(b) * d, y + Math.sin(b) * d + e * e * 14, 2.6 * (1 - e), Math.cos(an) * 6, Math.sin(an) * 6 + e * 3); } loNuoc(q, { vx: Math.cos(an) * -1.8, vy: Math.sin(an) * -1.8 });
}
function xoayNuoc(q, x, y, r, t, f = 1, al = 1) { // vòng xoáy: ba dòng nước đuổi nhau, đầu dày đuôi mảnh, ly tâm hất hạt ra ngoài theo tiếp tuyến
  const n = Math.max(24, Math.min(80, r * .62 | 0)); for (let k = 0; k < 3; k++) for (let i = 0; i <= n; i++) { const u = i / n, a = f * (t * .34 + k * 2.094 + u * 1.9), z = r * (.8 + .2 * u + .05 * (nhieu(k * 7 + u * 6 - t * .2) - .5)), d = r * .082 * Math.sin(Math.min(1, u * 1.06) * 3.1416) ** .7 * (.5 + u * .7); giot(x + Math.cos(a) * z, y + Math.sin(a) * z, d + .6, u > .72 ? (u - .72) * 3 : 0); }
  for (let i = 0; i < 16; i++) { const e = (t * .07 + hash(i)) % 1, a = f * (t * .34 - e * 1.1 + i * 2.399), z = r * (1 + e * .34), vX = -Math.sin(a) * f, vY = Math.cos(a) * f; hat(x + Math.cos(a) * z, y + Math.sin(a) * z + e * e * 16, 2.8 * (1 - e), vX * 5, vY * 5 + e * 4); } loNuoc(q, { al });
}
function cotNuoc(q, x, w, t, y1 = GY + 2, y0 = -40, ngon = 1) { // cột nước phun: sợi nước lao lên theo thân tròn, chân sủi bọt, đầu bung thành tán rồi rơi ngược xuống quanh cột
  const cx = x / 2, H0 = Math.max(4, (y1 - y0) / 2), Y1 = y1 / 2, Y0 = y0 / 2, ww = w * .62, loe = u => ww * (1 + .55 * Math.max(0, 1 - u * 7) ** 1.5 + (ngon ? .5 * gan01(u, .72, 1) : 0)) * .8;
  manNuoc(q, (X, Y) => { const u = (Y1 - Y) / H0, lech = (nn(9, Y * .32 + t * 1.5) - .5) * ww * .34 + Math.sin(u * 5 + t * .33) * ww * .06, b0 = loe(u), gon = (nn(X > cx ? 70 : 20, Y * .8 + t * 4.2) - .5) * ww * .5, s = (X - cx - lech) / (b0 + gon), as = Math.abs(s); if (as >= 1) return -1;
    const cong = Math.asin(s) * 16, n1 = nn(cong * 1.3 + 40, Y * .2 + t * 3), n2 = nn(cong * 3.4 + n1 * 9, Y * .34 + t * 5.2), tron = Math.sqrt(1 - s * s); let v = .4 - s * .2 + tron * .1 + (n1 - .5) * .85 + (n2 > .6 ? (n2 - .6) * 1.6 : 0) - gan01(as, .8, 1) * (s > 0 ? .22 : -.12);
    const bot = Math.max(gan01(u, .09, 0) * .85, ngon ? gan01(u, .82, 1) * .8 : 0) + gan01(as, .72, 1) * .28, f = gan01(bot + (n2 - .5) * 1.3, .32, .66); return clamp(lerp(v, .86 + (n2 - .5) * .5 - s * .1, f), 0, 1); }, cx - w * 1.1, Math.max(0, Y0), cx + w * 1.1, Y1, 1, 246);
  if (ngon) { for (let i = 0; i < 17; i++) { const a = i / 16 * 3.1416, m = nhieu(i * 1.7 + t * .16), d = w * (.55 + .42 * m); giot(x + Math.cos(a) * d * 1.15, y0 + 4 - Math.sin(a) * d * .55, w * (.2 + .16 * m), .95); giot(x + Math.cos(a) * d * .6, y0 + 8 - Math.sin(a) * d * .3, w * .3, .55); }
    for (let i = 0; i < 26; i++) { const e = (t * .034 + hash(i)) % 1, s = i % 2 ? 1 : -1, d = w * (.7 + (.5 + hash(i + 5)) * 1.15 * e), Y = y0 - 14 - w * .55 * e + (y1 - y0) * .95 * e * e; if (Y < y1) { if (i % 3) hat(x + s * d, Y, 3 * (1 - e * .5), s * 2, 1 + e * 8); else for (let j = 0; j < 3; j++) giot(x + s * (d - j * .8), Y - j * 6 * e, (4.6 - j) * (1 - e * .45), .5); } } }
  for (let i = 0; i < 9; i++) { const m = nhieu(i * 2.3 + t * .3); giot(x + (i / 4 - 1) * w * 1.25, y1 - 4 - m * w * .2, w * .15 + m * 5, .9); } loNuoc(q, { vy: 1.2 });
}
function ngonSong(q, x, y, h, f, t) { // con sóng đổ về phía f: lưng thoai thoải, mặt trước dựng, môi sóng cuộn qua rồi rơi thành bọt
  const n = 16; for (let i = 0; i <= n; i++) { const u = i / n, X = x + f * h * lerp(-1.35, .26, u), cao = h * (.1 + .88 * u ** 1.7) * (.96 + .08 * nhieu(i * .8 - t * .2)); for (let j = 0, m = Math.max(1, Math.ceil(cao / (h * .22))); j <= m; j++) giot(X + f * h * .1 * (j / m) ** 2, y - 2 - cao * .9 * j / m, h * (.11 + .05 * u), j === m ? .5 : j ? 0 : .5); }
  for (let i = 0; i <= 11; i++) { const u = i / 11, a = -1.9 + u * 3.1, cx = x + f * h * .32, cy = y - h * .74, d = h * (.27 - .05 * u); giot(cx + f * Math.cos(a) * d * 1.2, cy + Math.sin(a) * d, h * (.13 - .055 * u) + 1.5 * nhieu(i + t * .4), .35 + u * .7); }
  for (let i = 0; i < 9; i++) { const m = nhieu(i * 1.9 + t * .33); giot(x + f * h * (.1 + i * .075), y - 3 - m * h * .13, h * (.05 + .06 * m), 1); }
  for (let i = 0; i < 16; i++) { const e = (t * .06 + hash(i)) % 1; hat(x + f * h * (.2 + hash(i + 3) * .5 - e * .55), y - h * (.95 + .5 * Math.sin(e * 3) * hash(i + 6)) + e * e * h * .35, 2.8 * (1 - e), -f * 3, -2 + e * 6); } loNuoc(q, { vx: f * -1.3, vy: 1 });
}
function dongNuoc(q, P, w, t) { // dòng hải lưu dọc theo đường P, thân tròn, thỉnh thoảng sủi bọt và rớt giọt
  const n = P.length; if (n < 2) return; for (let i = 0; i < n; i++) { const [x, y, z = 1] = P[i], m = nhieu(i * .32 - t * .35); giot(x, y, w * z * (.86 + .3 * m), m > .68 ? (m - .68) * 3.4 : 0); if (i % 9 === 4) { const e = (t * .05 + hash(i)) % 1; hat(x + (hash(i + 2) - .5) * w * 2.6, y + w * .6 + e * e * 70, 2.8 * (1 - e) * z, 0, 5); } } loNuoc(q, { vx: 1.6, vy: -.8 });
}
function noNuoc(x, y, r) { // khối nước vỡ tung: vòng nước loang ra, mỏng dần rồi rách thành giọt
  const D = Array.from({ length: 34 }, (_, i) => [i / 34 * 6.284 + rnd(-.1, .1), rnd(.55, 1.15), rnd(3, 7)]); add(26, t => lowres(q => { const u = ease(Math.min(1, (t + 1) / 13)), v = 1 - clamp((t - 5) / 18, 0, 1); q.save(); q.beginPath(); q.rect(-60, -200, W + 120, GY + 205); q.clip();
    if (t < 9) { const n = 20; for (let i = 0; i < n; i++) { const a = i / n * 6.284, d = r * u * .5; giot(x + Math.cos(a) * d, y + Math.sin(a) * d, r * .3 * (1 - t / 9) + 2, .8); } giot(x, y, r * .55 * (1 - t / 9), .9); }
    for (const [a, d, z] of D) for (let j = 0; j < 6; j++) { const e = Math.max(0, u - j * .05), X = x + Math.cos(a) * r * 1.25 * d * e, Y = y + Math.sin(a) * r * 1.05 * d * e + t * t * .07; giot(X, Y, z * v * (1 - j * .13), j ? .25 : .7); } loNuoc(q); q.restore(); }));
}
const tiaNuoc = (q, x0, y0, x1, y1, w, t) => { const P = [], n = Math.max(6, Math.hypot(x1 - x0, y1 - y0) / 5 | 0), L = Math.hypot(x1 - x0, y1 - y0) || 1, X = -(y1 - y0) / L, Y = (x1 - x0) / L; for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(u * 14 - t * 1.1) * w * .32; P.push([lerp(x0, x1, u) + X * s, lerp(y0, y1, u) + Y * s, .25 + .75 * Math.min(1, u * 1.5)]); } dongNuoc(q, P, w, t); }; // tia nước bắn thẳng, gốc mảnh ngọn dày
/* ---------- biển lớn, tô theo từng điểm ảnh ---------- */
const nhieu = v => { const a = Math.floor(v), b = v - a; return lerp(hash(a), hash(a + 1), b * b * (3 - 2 * b)); }; // nhiễu trơn một chiều
const matBien = (x, y, z0, t, cx = 200) => { // mặt nước nằm, nhìn chếch: xa thì gợn mau và phẳng, gần thì gợn lớn. z0: khoảng tới chân trời (điểm lưới)
  const z = 90 / (z0 + 2.5), X = (x - cx) * z * .34 + 64, Y = z * 40, em = Math.min(1, z0 / 16), n1 = nn(X + t * .22, Y - t * .5), n2 = nn(X * 1.9 - t * .35 + n1 * 14, Y * 2.1 - t * .8), l = Math.abs(n1 + n2 - 1.02); return .33 + ((n1 - .5) * .55 + (n2 - .5) * .3 + (l < .03 ? .36 : l < .07 ? .14 : 0)) * (.25 + .75 * em); };
function songLon(q, y, h, t, k = 1) { // sóng thần: chân tối, mặt nước bị kéo thành sợi lên ngọn, gần ngọn nắng xuyên qua xanh ngọc, môi sóng vỡ bọt, bọt loang thành lưới trên mặt sóng
  if (h < 6) return; const B = Math.min(NH - 1, y / 2), D = new Float32Array(NW); let mn = NH; for (let x = 0; x < NW; x++) { const X = x * 2; D[x] = (y - h * (.8 + .2 * Math.sin(X * .0058 + 1.2 + t * .006)) - Math.sin(X * .021 + t * .08) * h * .03 - (nn(x * .5 + t * .5, 7) - .5) * h * .07) / 2; if (D[x] < mn) mn = D[x]; }
  const moi = 5 + h * .022; manNuoc(q, (x, Y) => { const d = Y - D[x], rach = d < moi * 2 || Y > B - 12 ? nn(x * 1.5 + t * 1.6, Y * 1.5 - t * .7) : .5; if (d < -(rach - .42) * moi * 1.5) return -1; const n0 = nn(x * .34 + t * .3, Y * .3 - t * .2); const s = d / Math.max(4, B - D[x]);
    const xo = x + (n0 - .5) * 26 + s * s * 34 - t * .4, soi = nn(xo * .62, Y * .3 + t * .8), soi2 = nn(xo * 1.5 + 30, Y * .42 + t * 1.3); let v = .33 + (soi - .5) * .36 + (soi2 > .68 ? (soi2 - .68) * .7 : 0) - s * .17 + (s < .5 ? .24 / (1 + (s - .17) * (s - .17) * 90) : 0) - (d < moi * 4 ? .2 / (1 + (d - moi * 1.5) * (d - moi * 1.5) / moi) : 0);
    const luoi = s > .8 ? 0 : 1 - Math.abs(nn(xo * .8 + 11, Y * .95 + t * .75) + n0 * .5 - .75) * 15; if (luoi > 0) v += luoi * (.42 * Math.max(0, 1 - s * 1.35) + .1); // lưới bọt
    const f = gan01(Math.max(1.15 - d / moi, gan01(s, .9, 1.04)) + (rach - .5) * 1.3, .3, .66); return clamp(f > 0 ? lerp(v, .87 + (rach - .5) * .55 - gan01(d, 0, moi * 1.4) * .1, f) : v, 0, 1); }, 0, mn - moi * 1.4, NW - 1, B, 1, 255);
  for (let i = 0; i < 46; i++) { const e = (t * .021 + hash(i)) % 1, x = hash(i + 4) * W + e * 46, X = clamp(x / 2 | 0, 0, NW - 1); hat(x, D[X] * 2 - 6 - Math.sin(e * 3.1) * (12 + h * .08 * hash(i + 8)) + e * e * 20, 3 * (1 - e), 3, -3 + e * 7); } loNuoc(q);
}
function bienNguoc(q, t, k) { // đại dương treo trên đầu: mặt biển nhìn từ dưới lên, xa dần tới chân trời, xoáy quanh tâm, mép vỡ bọt và rót nước xuống
  const lv = lerp(-46, 62, k), L = x => lv + (nn(x * .3 + t * .25, 3) - .5) * 15 + Math.sin(x * .022 + t * .05) * 5; const D = new Float32Array(NW); let mx = 0; for (let x = 0; x < NW; x++) { D[x] = L(x); mx = Math.max(mx, D[x]); } if (mx < 0) return;
  manNuoc(q, (x, y) => { const d = D[x] - y, n = nn(x * 1.6 - t * .5, y * 1.4 - t * 1.4); if (d < -(n - .36) * 11) return -1; const v = matBien(x, y, Math.max(0, lv - y + 6), -t * 1.3) + .1 - gan01(d, 26, 0) * .13, f = gan01(1.05 - Math.abs(d) / 5.5 + (n - .5) * 1.5, .3, .7); return clamp(lerp(v, .84 + (n - .5) * .6, f), 0, 1); }, 0, 0, NW - 1, mx + 8, 1, 255);
  for (let i = 0; i < 40; i++) { const x = hash(i) * W, e = (t * (.012 + hash(i + 2) * .01) + hash(i + 6)) % 1, Y = D[clamp(x / 2 | 0, 0, NW - 1)] * 2 + 8 + e * e * 330; if (i % 5) hat(x, Y, 3.2 * (1 - e * .5), 0, 9); else for (let j = 0; j < 4; j++) giot(x, Y - j * 7 * e, (4.6 - j) * (1 - e * .4), .2); } loNuoc(q, { vy: 2 });
}
function cauNuoc(q, x, y, r, t) { // quả cầu nước: khối trong suốt, nước cuộn bên trong, viền khúc xạ sáng, đáy tụ ánh sáng, mặt gồ ghề bắn hạt quanh
  const cx = x / 2, cy = y / 2, r0 = r / 2; if (r0 < 1.5) return; for (const [m, a] of [[1.5, .1], [1.24, .14]]) dot(q, x, y, r * m, `rgba(110,200,240,${a})`);
  manNuoc(q, (X, Y) => { const dx = X - cx, dy = Y - cy, g0 = Math.atan2(dy, dx), R1 = r0 * (1 + (nn(g0 * 13 + 64 + t * .9, 30 + t * .5) - .5) * .1), d = Math.hypot(dx, dy) / R1; if (d >= 1) return -1; const z = Math.sqrt(1 - d * d), nx = dx / R1, ny = dy / R1, k = 1.15 - .3 * z;
    const u = Math.atan2(nx * k, z + .25) * 30 + t * 1.6 + ny * 16, w = ny * k * 40, n1 = nn(u + 64, w - t * .25), n2 = nn(u * 1.7 + n1 * 22 + t * .7, w * 1.8 + n1 * 16), l = Math.abs(n1 * .6 + n2 * .4 - .5); let v = .27 + (n1 - .5) * .85 - (nx * .3 + ny * .42) * .34 + (l < .018 ? .42 : l < .045 ? .17 : 0) + .34 * gan01(nx * .5 + ny * .8, .35, .95) * gan01(d, .98, .7); // ánh sáng xuyên qua tụ ở đáy bên phải
    v += gan01(d, .86, .99) * (.24 - (nx + ny) * .1); if (n2 > .7) v += .2; const s = Math.hypot(nx + .42 + (n1 - .5) * .12, (ny + .5) * 1.25 + (n2 - .5) * .1); if (s < .2) v = lerp(1.1, v, gan01(s, .1, .2)); return clamp(v, 0, 1); }, cx - r0 * 1.08, cy - r0 * 1.08, cx + r0 * 1.08, cy + r0 * 1.08, 1, 250);
  for (let i = 0; i < 24; i++) { const e = (t * .024 + hash(i)) % 1, a = i * 2.399 + t * .05, d = r * (1 + e * .4); if (i % 4) hat(x + Math.cos(a) * d, y + Math.sin(a) * d, 3 * (1 - e), -Math.sin(a) * 4, Math.cos(a) * 4); else for (let j = 0; j < 4; j++) giot(x + Math.cos(a - j * .05) * (r * .99 + Math.sin(e * 3.14) * r * .12), y + Math.sin(a - j * .05) * (r * .99 + Math.sin(e * 3.14) * r * .12), 5.4 - j, .5); } loNuoc(q);
}
function botSong(q, lv, r, t, len = 1) { // mép nước sủi bọt chạy theo đường lv(x), dưới mép còn loang vệt bọt
  const D = new Float32Array(NW); let a = NH, b = 0; for (let x = 0; x < NW; x++) { D[x] = lv(x * 2) / 2; a = Math.min(a, D[x]); b = Math.max(b, D[x]); }
  manNuoc(q, (x, y) => { const d = (y - D[x]) * len, n = nn(x * 1.3 + t * .8, y * 1.6 - t * .5), m = nn(x * .7 - t * .3, y * 1.1 + 40); if (d < -(n - .3) * r * .9) return -1; if (d < r * (.35 + m * .7)) return .8 + (n - .5) * .65; return d < r * 2.6 && Math.abs(n + m - 1) < .07 * (1 - d / (r * 2.6)) + .012 ? .8 : -1; }, 0, a - r * 3 - 2, NW - 1, b + r * 3 + 2, 1, 240);
  for (let i = 0; i < 26; i++) { const x = hash(i) * W, e = (t * .03 + hash(i + 3)) % 1; hat(x + e * 14, lv(x) - len * (r + Math.sin(e * 3.1) * 16), 2.6 * (1 - e), 1, -2 + e * 5); } loNuoc(q);
}
const tia = (q, x, y, L, w, a) => { const c = Math.cos(a), s = Math.sin(a), n = Math.max(3, L / 2.2 | 0); for (let i = 0; i <= n; i++) giot(x + c * L * (i / n * 1.4 - .7), y + s * L * (i / n * 1.4 - .7), .8 + w * .9 * i / n, i === n ? .8 : .2); }; // vệt nước bay: đầu tròn đuôi nhọn, gom vào lưới, nhớ gọi loNuoc sau vòng lặp
function longNuoc(q, lv, t, al = .6) { // khối nước trong ngập sân, nhìn xuyên được: càng sâu càng tối, ánh sáng mặt nước hắt thành lưới lay động
  const D = new Float32Array(NW); let a = NH; for (let x = 0; x < NW; x++) { D[x] = lv(x * 2) / 2; a = Math.min(a, D[x]); }
  manNuoc(q, (x, y) => { const d = y - D[x]; if (d < 0) return -1; const n1 = nn(x * .62 + t * .35, y * .8 - t * .2), n2 = nn(x * .7 - t * .3 + 50, y * .9 + t * .25), l = Math.abs(n1 + n2 - 1), xa = nn((x + d * .5) * .5 + t * .12, 90); return clamp(.5 - d * .0024 + (l < .03 ? .3 : l < .07 ? .12 : 0) * Math.max(.25, 1 - d / 150) + (xa > .58 ? (xa - .58) * .9 : 0), .04, 1); }, 0, a, NW - 1, NH - 1, al, 255);
}
