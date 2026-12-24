/* Côn dạng 2, thân bóng theo ảnh mẫu: đầu lửa đen, mắt sét, cổ lông trắng, lõi sao giữa ngực, giáp vai lửa, đai bạc có kim cương, áo choàng trời sao viền bạc,
 * hai dải lụa trắng, đuôi khói thay chân nên luôn lơ lửng, dưới đất có vòng bóng tối nứt sét. Mảnh vDau0..5 (tóc lay sáu khung), vDauN (nhắm mắt), vThan, vVai, vHong nằm trong tờ mảnh ở rig.js.
 * Vải, đuôi khói, tay vẽ thẳng vào bộ nhớ điểm ảnh của sctx (rig.js); vuốt thì bong.js vẽ đè lên sau. */
const V_DEN = abgr('#07050f'), V_THAM = abgr('#17102e'), V_TIM = abgr('#2f2468'), V_SANG = abgr('#5a4bb4'), vR = L => L.map(h => abgr(h));
const V_SAO = vR(['#0b0820', '#151040', '#221a62', '#33278a']), V_BAC = vR(['#6b7090', '#a9afc6', '#eef0f8']), V_AO = vR(['#170a26', '#2a1140', '#431e66', '#5c2c88']), V_LUA = vR(['#9c94cf', '#d5d0ee', '#ffffff']), V_NGON = vR(['#3a2180', '#6a42bd', '#9c74e6']);
const vPut = (x, y, c) => { if (x > 0 && y > 0 && x < LOW_W - 1 && y < LOW_H - 1) { sctx.px[y * LOW_W + x] = c; const b = sctx.box; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x >= b[2]) b[2] = x + 1; if (y >= b[3]) b[3] = y + 1; } };
/* dáng đem đi vẽ: không có chân nên mọi thế đều lướt; thế xuống tấn thì hạ thấp người, lúc yên thì dập dềnh. Thân, vuốt, vệt cào đều dùng dáng này */
function noi(p, t) {
  const L_ = { tL: -6, kL: -14, tR: 10, kR: -4 }; if (p.rot) return { ...p, ...L_ };
  return { ...p, ...L_, y: p.y - 15 + clamp((-28 - p.tL) / 10, 0, 1) * 9 + Math.sin(t / 25) * 3 };
}
/* một dải vải: đi từng nửa điểm theo hướng h0 (bend: cong dần, wave: sóng lan từ gốc ra ngọn), bị gió kéo ngược chiều bay. half(u): nửa bề rộng; ink(u, v, x, y, i): màu, 0 là chừa trống */
function dai(at, h0, bend, len, wave, t, sd, lag, half, ink) {
  let [x, y] = at; const n = len * 2; for (let i = 0; i < n; i++) {
    const u = i / n, h = h0 + bend * u + Math.sin(u * 4.2 - t * .066 + sd) * wave * (.2 + u * .8), dx = Math.cos(h) - lag[0] * .2 * u, dy = Math.sin(h) - lag[1] * .2 * u, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, W = half(u); x += dx / l * .5; y = Math.min(y + dy / l * .5, SY - 1);
    for (let e = -W; e <= W; e += .5) { const X = Math.round(x + nx * e), Y = Math.round(y + ny * e), c = ink(u, W > .4 ? e / W : 0, X, Y, i); if (c) vPut(X, Y, c); }
  }
}
const saoO = (a, b, t) => { const h = h2(a, b); return h > .955 && Math.sin(t * .07 + h * 400) > -.35; }; // sao lấp lánh
/* vạt áo choàng trời sao: lá nhọn, một mép viền bạc (phia), mép kia lởm chởm */
function vatSao(at, h0, bend, len, w, t, sd, lag, phia) {
  dai(at, h0, bend, len, .34, t, sd, lag, u => w * (.4 + .6 * smooth(Math.min(1, u / .28))) * (1 - u) ** .62 + .4, (u, v, x, y, i) => {
    const q = v * phia, f = vn(u * 7 + sd * 3, v * 1.7 - t * .006); if (q < -.72 && vn(u * 11 + sd * 5, 5) < -q * 1.5 - 1) return 0; if (q > .7) return u > .97 ? V_BAC[0] : V_BAC[q > .9 ? 0 : vn(u * 11 - t * .05, sd) > .45 ? 2 : 1]; if (q > .56 || q < -.84) return V_DEN;
    if (saoO((i >> 2) + (sd * 10 | 0), Math.round(v * w * .7) + 60, t)) return 0xffffffff; const g_ = Math.sin(u * 9 + v * 2.4 + sd - t * .05) * .5 + f; return V_SAO[g_ < .25 ? 0 : g_ < .6 ? 1 : g_ < .95 ? 2 : 3]; });
}
/* dải lụa trắng: cong như trăng khuyết, ngọn ngả tím, thuôn nhọn */
function luaTrang(at, h0, bend, len, w, t, sd, lag) {
  dai(at, h0, bend, len, .42, t, sd, lag, u => w * (.45 + .55 * Math.min(1, u / .2)) * (u > .74 ? ((1 - u) / .26) ** .75 : 1) * (.86 + .14 * Math.sin(u * 8 - t * .05 + sd)) + .3, (u, v, x, y) => { const tim = (u - .8) * 7 + (h2(x >> 1, y >> 1) - .5) * .9 > 0, k = v < -.68 ? 0 : v > .72 ? 0 : v < -.2 ? 1 : v < .4 ? 2 : 1; return (tim ? V_NGON : V_LUA)[k]; });
}
/* vạt trong rách: xoè từ đai xuống, gấu răng cưa, có lỗ thủng, gợn theo gió */
function vatRach(at, len, xoe, t, lag, nghieng) {
  const c_ = Math.cos(nghieng), s_ = Math.sin(nghieng); for (let c = -1; c <= 1; c += .5 / (9 + xoe)) { const L_ = len * (.78 + .3 * vn(c * 4 + 9, 2)) - 7 * Math.abs(Math.sin(c * 9.5 + .6)) + Math.sin(t * .06 + c * 4) * 1.5; for (let s = 0; s < L_; s += .5) { const u = s / len; if (u > .5 && vn(c * 8 + 30, s * .22) > .83) continue;
    const X = c * (8 + xoe * u ** 1.15) + Math.sin(s * .13 - t * .075 + c * 2.6) * 2.6 * u - lag[0] * 1.5 * u * u, Y = s * (1 - Math.abs(c) * .16) - lag[1] * .9 * u * u, f = Math.sin(c * 13 + Math.sin(s * .1 - t * .05) * .7); vPut(Math.round(at[0] + X * c_ - Y * s_), Math.min(SY - 1, Math.round(at[1] + X * s_ + Y * c_)), V_AO[s > L_ - 1.2 ? 0 : f < -.45 ? 0 : f < .25 ? 1 : f < .8 ? 2 : 3]); } }
}
/* tay lấy từ ảnh mẫu: bắp tay, cẳng tay, bàn vuốt. [khớp xoay trong mảnh x, y, góc của đoạn tay trong ảnh]. tF: tay đưa ra trước, tB: tay buông phía sau */
const TAY = {tF1: [3.6, 4.3, 57.3], tF2: [5.7, 17.8, 86.3], tF3: [1.0, 15.5, 86.3], tB1: [12.6, 3.3, -41.3], tB2: [12.7, 12.0, -59.1], tB3: [23.2, 12.9, -59.1]};
function manhTay(n, at, goc, to = 1) {
  const q = PT[n], [px, py, a0] = TAY[n]; if (!IMG.naturalWidth) return; let da = goc - a0; da = Math.abs(da) < 1.2 ? 0 : Math.round(da / 2) * 2; lctx.clear();
  if (!da && to === 1) lctx.drawImage(IMG, q[0], q[1], q[2], q[3], Math.round(at[0] - px), Math.round(at[1] - py), q[2], q[3]); else { lctx.save(); lctx.translate(at[0], at[1]); lctx.rotate(-da * R); lctx.drawImage(big(n), -(px + 1) * to, -(py + 1) * to, (q[2] + 2) * to, (q[3] + 2) * to); lctx.restore(); }
  sctx.over(lctx);
}
/* cột năng lượng bóng tối xoáy từ mặt đất lên nâng người. Trên là đai, giữa thắt lại, dưới xoè vào vòng đất; bay lên cao thì thu thành đuôi sao chổi. cao: đang cách đất bao nhiêu */
function cotNang(top, t, lag, cao) {
  const bay = clamp(cao / 26, 0, 1), y0 = Math.round(top[1]), y1 = Math.round(lerp(SY - 1, Math.min(LOW_H - 4, y0 + 58), bay)), n = Math.max(8, y1 - y0), tam = h => top[0] + Math.sin(h * 5.5 - t * .1) * 2.6 * Math.sin(h * 3.14) - lag[0] * 2.4 * h * h, rong = h => lerp(h < .42 ? lerp(10, 6.4, smooth(h / .42)) : 6.4 + 12 * ((h - .42) / .58) ** 2.3, 9 * (1 - h) ** .8 + .4, bay);
  const vong = truoc => { for (let i = 0; i < 4; i++) { const u = (t * .013 + i / 4) % 1, h = 1 - u, W = rong(h) * 1.28 + 1.5, cx = tam(h), cy = y0 + h * n, s0 = t * .19 + i * 1.9; for (let a = 0; a < 4.6; a += .7 / W) { const f = s0 + a, z = Math.sin(f); if (z > 0 !== truoc) continue; const X = Math.round(cx + Math.cos(f) * W), Y = Math.round(cy + z * W * .3 - a * 1.1); vPut(X, Y, a > 3.9 ? 0xffffffff : a > 2.6 ? C_HOT : a > 1.2 ? C_EDGE : V_SANG); if (a > 2) vPut(X, Y + 1, V_TIM); } } }; // dải sáng quấn quanh cột, xoáy dần lên
  vong(false);
  for (let y = y0; y <= y1 + 5 * (1 - bay); y++) { const h = Math.min(1, (y - y0) / n), W = rong(h), cx = tam(h); for (let x = Math.floor(cx - W - 2); x <= cx + W + 2; x++) { const v = (x + .5 - cx) / W, f = Math.asin(clamp(v, -1, 1)), m = vn(f * 1.5 + t * .06 + 20, y * .17 + t * .15), d = Math.sin(f * 2.2 + y * .34 + t * .24 + m * 2.4); if (Math.abs(v) > .66 + m * .52 || y > y1 && (y - y1) / 5 > Math.sqrt(Math.max(0, 1 - v * v)) * (.6 + m * .6)) continue; vPut(x, y, Math.abs(v) > .5 + m * .5 ? (m > .5 ? C_EDGE : V_SANG) : d > .95 ? C_HOT : d > .84 ? C_EDGE : d > .5 ? V_SANG : d > .05 ? V_TIM : m > .55 ? V_THAM : V_DEN); } }
  vong(true); for (let i = 0; i < 12; i++) { const u = (t * (.016 + i % 3 * .005) + i * .21) % 1, h = 1 - u, X = tam(h) + Math.sin(i * 2.7 + t * .05) * (rong(h) + 5); vPut(Math.round(X), Math.round(y0 + h * n), i % 3 ? C_EDGE : 0xffffffff); if (i % 3) vPut(Math.round(X), Math.round(y0 + h * n) + 1, V_SANG); } // hạt sáng bị hút lên
}
/* tia sét một điểm ảnh; put: hàm chấm */
function tiaNho(P, put, core = '#efb4ff') { for (let j = 0; j + 1 < P.length; j++) { const [x, y] = P[j], [X, Y] = P[j + 1], z = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)))); for (let e = 0; e < z; e++) put(Math.round(lerp(x, X, e / z)), Math.round(lerp(y, Y, e / z)), core); } }
const gay = (a, b, n, amp, sd) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = i && i < n ? amp : 0; return [lerp(a[0], b[0], u) + (h2(sd, i) - .5) * 2 * e, lerp(a[1], b[1], u) + (h2(sd, i + 30) - .5) * 2 * e]; });
const MAT = [[-2, -8.4, .55, -5.8, -11.4, -1], [7.8, -7.8, -.42, 10.6, -8.6, 1]]; // hai mắt, tính từ khớp cổ: tâm, độ xếch, đuôi mắt, phía
function vuaBody(p, tint, t, o = {}) {
  sctx.clear(); const K = skel(p), hip = [SX + K.pel[0], SY + K.pel[1]], T = q => { q = [SX + q[0], SY + q[1]]; if (!p.rot) return q; const v = rotBy(q[0] - hip[0], q[1] - hip[1], p.rot); return [hip[0] + v[0], hip[1] + v[1]]; }, G = {}; for (const n of ['shB', 'elB', 'wrB', 'shF', 'elF', 'wrF', 'neck', 'pel']) G[n] = T(K[n]);
  const lag = o.lag || [0, 0], R_ = (p.rot || 0) * R, dT = K.dT, back = (x, y) => T(plus(K.pel, rotBy(x, y, dT * .8))), hang = Math.PI / 2 + R_ * .6, beat = .5 + .5 * Math.sin(t / 15);
  const manh = (n, j, q, da) => { lctx.clear(); lctx.save(); if (p.rot) { lctx.translate(...hip); lctx.rotate(p.rot * R); lctx.translate(-hip[0], -hip[1]); } piece(lctx, n, j, SX + q[0], SY + q[1], da); lctx.restore(); sctx.over(lctx); };
  // sau lưng: hai vạt trời sao bay về sau, vạt trong rách, vạt trước
  vatSao(back(-7, -9), hang + 1.12, .85, 62, 7.5, t, 2.7, lag, -1); vatSao(back(-6, -1), hang + .92, .85, 80, 12.5, t, .6, lag, -1); vatSao(back(7, -2), hang - 1.08, .62, 56, 8, t, 4.4, lag, 1);
  if (!p.rot) cotNang(plus(G.pel, [0, 6]), t, lag, o.cao || 0); vatRach(back(-1, 0), 37, 29, t, lag, R_ * .6);
  const arm = s => { const st = (o.tay || {})[s] || { k: 1, c: .42 }, sh = G['sh' + s], el = G['el' + s], wr = G['wr' + s], a = Math.atan2(el[0] - sh[0], el[1] - sh[1]) / R, f = Math.atan2(wr[0] - el[0], wr[1] - el[1]) / R, raw = s === 'B' ? p.aB : p.aF, M = (s === 'B' ? raw > 10 : raw > -20) ? 'tF' : 'tB', to = 1 + clamp(st.k - 1.02, 0, .5) * .34; manhTay(M + 1, sh, a); manhTay(M + 2, el, f); manhTay(M + 3, wr, f + (st.c - .42) * (M === 'tF' ? -34 : 20), Math.round(to * 20) / 20); }, front = p.aB > 10; // vồ thì bàn vuốt vươn to và gập cổ tay
  luaTrang(back(-8, 1), hang + .7, .62, 60, 2, t, 4.1, lag); luaTrang(back(9, 1), hang - .62, -.62, 46, 1.9, t, 1.7, lag);
  if (!front) arm('B');
  manh('vThan', 'pel', K.pel, -dT);
  { const c = back(-2.8, -23.4), L = 3.5 + beat * 4.5; for (let i = 0; i < 8; i++) { const a = i * .785 + dT * R, l = (i % 2 ? .55 : 1) * L * (i === 2 || i === 6 ? 1.35 : 1); for (let q = 0; q < l; q += .7) vPut(Math.round(c[0] + Math.cos(a) * q), Math.round(c[1] + Math.sin(a) * q), q < l * .5 ? 0xffffffff : C_HOT); } vPut(Math.round(c[0]) + 1, Math.round(c[1]) + 1, 0xffffffff); vPut(Math.round(c[0]) - 1, Math.round(c[1]) - 1, 0xffffffff);
    for (let i = 0; i < 3; i++) { const T_ = t + i * 17, f = Math.floor(T_ / 11) * 7 + i, a = h2(f, 3) * 6.283; if (T_ % 11 < 6) tiaNho(gay(plus(c, [Math.cos(a) * 4, Math.sin(a) * 4]), plus(c, [Math.cos(a) * 15, Math.sin(a) * 12]), 4, 2, f), (x, y) => { const q = sctx.px[y * LOW_W + x]; if (q) vPut(x, y, C_HOT); }); } } // lõi sao đập, vết nứt toả ra ngực
  manh('vHong', 'pel', K.pel, -dT * .35 + clamp(lag[0], -6, 6) * .8);
  if (front) arm('B'); manh('vVai', 'shB', K.shB, clamp(p.aB * .1, -12, 12) - dT * .7);
  // đầu lửa, mắt sét
  const ang = dT * .35 + p.head, H = q => T(plus(K.neck, rotBy(q[0], q[1], ang))), lid = o.mat ?? (t % 230 < 5 ? .1 : 1); manh(lid < .9 ? 'vDauN' : 'vDau' + Math.floor(t / 6) % 6, 'neck', K.neck, -ang);
  for (const [i, [ex, ey, sl, cx, cy, sd]] of MAT.entries()) {
    if (lid < .9) for (let a = -4; a <= 4; a += .5) { const q = H([ex + a, ey + a * sl]); vPut(Math.round(q[0]), Math.round(q[1]), lid < .06 ? V_DEN : Math.abs(a) < 2.5 ? 0xffffffff : C_HOT); }
    else { const w = beat > .5 || o.mat > 1 ? 1 : 0; for (let a = -2 - w * (sd < 0); a <= 2 + w * (sd > 0); a++) { const q = H([ex + a, ey + a * sl]); vPut(Math.round(q[0]), Math.round(q[1]), 0xffffffff); } for (let k = 0; k < 2; k++) { const f = Math.floor((t + i * 5 + k * 9) / 7) * 5 + i + k * 40; if (h2(f, 1) > .25) tiaNho(gay(H([cx, cy]), H([cx + sd * (5 + h2(f, 2) * 7), cy - 1 - h2(f, 4) * 9]), 4, 1.7, f), (x, y, c) => vPut(x, y, k ? C_EDGE : C_HOT)); } }
  }
  arm('F');
  return sctx.flush(tint);
}
/* vòng bóng tối dưới đất: xoáy chậm, rìa bốc khói, mặt đất nứt, sét lách tách. k: rõ tới đâu (bay cao thì tan) */
function vongDat(a, k, gy) { // vẽ sẵn ra tấm riêng, ba khung mới vẽ lại một lần cho nhẹ
  if (k < .05) return; const c = a.vC || (a.vC = Object.assign(document.createElement('canvas'), { width: 200, height: 72 })), n = a.life / 3 | 0; if (a.vN !== n) { a.vN = n; const G0 = g; g = c.getContext('2d'); g.clearRect(0, 0, 200, 72); vongVe(100, n * 3, 1, 56); g = G0; }
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = k; g.drawImage(c, Math.round(a.x) - 100, gy - 56); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
}
function vongVe(x, t, k, gy) {
  const dot = (X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), w, h); }, RX = 64 * (.7 + .3 * k), RY = 7; g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(8,3,18,.34)'; g.beginPath(); g.ellipse(x, gy, RX, RY, 0, 0, 6.284); g.fill();
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + .4, P = gay([x + Math.cos(a) * 12, gy + Math.sin(a) * 2], [x + Math.cos(a) * RX * .95, gy + Math.sin(a) * RY], 5, 3, 200 + i); P.forEach(q => q[1] = clamp(q[1], gy - RY, gy + RY)); const on = (t + i * 13) % 46 < 12; tiaNho(P, (X, Y) => dot(X, Y, 1, 1, on ? '#c77dff' : '#1b0a26')); } // vết nứt
  for (const vien of [1, 0]) for (const [m, sd, w] of [[1, 7, 6], [.84, 23, 4], [1.1, 41, 3]]) for (let a = 0; a < 6.283; a += .025) { const n = vn(a * 1.9 + t * .014 * (sd === 23 ? -1 : 1) + sd, sd) + .12 * Math.sin(a * 3 + t * .02), h = (n - .4) * 2.2 * w * (Math.sin(a) > 0 ? .55 : 1); if (h < .7) continue; const q = m * (1 + .05 * Math.sin(a * 2 + sd + t * .02)), X = x + Math.cos(a) * RX * q, Y = gy + Math.sin(a) * RY * q; if (vien) { if (h > 1.6) dot(X - 1, Y - h * .5 - 1, 4, h + 2, '#3a1f80'); } else dot(X, Y - h * .5, 2, h, '#080412'); } // vệt bóng quét thành vòng, chỗ dày chỗ đứt
  for (let i = 0; i < 6; i++) { const u = (t * .008 + i * .37) % 1, a = i * 1.047 + .9 + t * .004, h = (20 + i % 3 * 12) * Math.sin(u * 3.1416), X = x + Math.cos(a) * RX, Y = gy + Math.sin(a) * RY; for (let j = 0; j < h; j++) { const v = j / h; g.globalAlpha = k * (.85 - v * .6); dot(X + Math.sin(v * 4.2 + t / 16 + i) * 7 * v, Y - j, Math.max(1, 5 * (1 - v) ** 1.3), 1, i % 3 ? '#0a0516' : '#2a1560'); } } g.globalAlpha = k;
  for (let i = 0; i < 8; i++) { const per = 19 + i * 4, T_ = t + i * 9, f = Math.floor(T_ / per) * 11 + i, age = T_ % per; if (age > 9) continue; const a = h2(f, 1) * 6.283, X = x + Math.cos(a) * RX, Y = gy + Math.sin(a) * RY, P = gay([X, Y], [X + (h2(f, 2) - .5) * 26, Y - 10 - h2(f, 3) * 26], 6, 3.6, f + (age >> 2)); tiaNho(P, (q, w) => dot(q - 1, w, 3, 1, 'rgba(150,70,255,.4)')); tiaNho(P, (q, w) => dot(q, w, 1, 1, age > 5 ? '#a45cff' : '#fbe6ff')); }
  g.restore();
}
/* mảnh bóng vỡ bay lên quanh người */
function manhVo(x, y, t) { for (let i = 0; i < 16; i++) { const u = ((t * (.9 + i % 3 * .35) + i * 31) % 130) / 130, X = Math.round(x + Math.sin(i * 2.4) * (30 + i % 4 * 9) + Math.sin(t / 21 + i) * 5), Y = Math.round(y - u * 128), s = 1 - u; if (s < .12) continue; g.globalAlpha = Math.min(1, s * 1.6); g.fillStyle = i % 4 === 0 ? '#7a4be0' : i % 5 === 0 ? '#efd8ff' : '#0b0616'; if (i % 5 === 0) g.fillRect(X, Y, 1, 1); else { const h = i % 3 ? 3 : 5; g.fillRect(X, Y, 1, h); g.fillRect(X + (i % 2 ? 1 : -1), Y + 1, 1, h - 2); } } g.globalAlpha = 1; }
