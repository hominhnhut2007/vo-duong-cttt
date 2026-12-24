/* Côn dạng 2, thân bóng theo ảnh mẫu: đầu lửa đen, mắt sét, cổ lông trắng, lõi sao giữa ngực, giáp vai lửa, đai bạc có kim cương, áo choàng trời sao viền bạc,
 * hai dải lụa trắng, đuôi khói thay chân nên luôn lơ lửng, dưới đất có vòng bóng tối nứt sét. Mảnh vDau0..5 (tóc lay sáu khung), vDauN (nhắm mắt), vThan, vVai, vHong nằm trong tờ mảnh ở rig.js.
 * Vải, đuôi khói, tay vẽ thẳng vào bộ nhớ điểm ảnh của sctx (rig.js); vuốt thì bong.js vẽ đè lên sau. */
const V_DEN = abgr('#07050f'), V_THAM = abgr('#17102e'), V_TIM = abgr('#2f2468'), V_SANG = abgr('#5a4bb4'), vR = L => L.map(h => abgr(h));
const V_SAO = vR(['#0b0820', '#151040', '#221a62', '#33278a']), V_BAC = vR(['#6b7090', '#a9afc6', '#eef0f8']), V_AO = vR(['#170a26', '#2a1140', '#431e66', '#5c2c88']), V_LUA = vR(['#9c94cf', '#d5d0ee', '#ffffff']), V_NGON = vR(['#3a2180', '#6a42bd', '#9c74e6']);
const vPut = (x, y, c) => { if (x > 0 && y > 0 && x < LOW_W - 1 && y < LOW_H - 1) { sctx.px[y * LOW_W + x] = c; const b = sctx.box; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x >= b[2]) b[2] = x + 1; if (y >= b[3]) b[3] = y + 1; } };
/* dáng đem đi vẽ: không có chân nên mọi thế đều lướt; thế xuống tấn thì hạ thấp người, lúc yên thì dập dềnh. Thân, vuốt, vệt cào đều dùng dáng này */
function noi(p, t) {
  const L_ = { tL: -6, kL: -14, tR: 10, kR: -4 }; if (p.rot) return { ...p, ...L_ };
  return { ...p, ...L_, y: p.y - 30 + clamp((-28 - p.tL) / 10, 0, 1) * 9 + Math.sin(t / 25) * 3 };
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
/* các luồng bóng tối nâng người: hai luồng lớn cong phồng ra hai bên rồi chụm về gốc, hai luồng xoắn vào nhau ở giữa, sợi mảnh bám theo ngoài. Năng lượng chảy từ đất lên.
 * Bay lên cao (cao: cách đất bao nhiêu) thì các luồng rời đất, chụm lại thành đuôi. */
const NL = vR(['#07050f', '#120a26', '#22134a', '#3b2180', '#5b35b8']);
const cong = (P, u) => { const n = P.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = x | 0, q = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * q + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * q ** 3)); };
function luong(F, n, w, t, sd, nhat = 0) { // F(u): điểm trên luồng, u 0 ở trên, 1 ở đất; vệt cọ chạy ngược lên
  let q = F(0); for (let i = 1; i <= n; i++) { const u = i / n, z = F(u), dx = z[0] - q[0], dy = z[1] - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, W = w(u); for (let e = -W; e <= W; e += .5) { const v = W > .4 ? e / W : 0; if (Math.abs(v) > .62 && vn(u * 13 + t * .07, v * 3 + sd * 5) < .36) continue; // mép tưa như nét cọ
    const f = vn(u * 4.5 + t * .055 + sd, v * 2.6 + sd * 3) + .22 * Math.sin(v * 5 + u * 9 + t * .09); vPut(Math.round(z[0] + nx * e), Math.round(z[1] + ny * e), NL[clamp((Math.abs(v) > .8 ? 0 : f < .42 ? 0 : f < .55 ? 1 : f < .68 ? 2 : f < .84 ? 3 : 4) - nhat, 0, 4)]); } q = z; }
}
function nguon(top, t, lag, cao) {
  const bay = smooth(clamp(cao / 34, 0, 1)), y0 = top[1] + 23, y1 = lerp(SY - 1, Math.min(LOW_H - 4, y0 + 40), bay), H = y1 - y0, thu = 1 - .82 * bay, X = (x, h) => top[0] + x * lerp(1, thu, Math.min(1, h * 1.6)) - lag[0] * 2.6 * h * (1 - h * .5) * (1 + bay), tho = Math.sin(t / 25) * 1.4, lay = (h, k) => Math.sin(h * 5 - t * .085 + k) * 1.7 * Math.sin(h * 3.14);
  const ben = (d, k, no, tre) => u => { const p = cong([[d * 13, -.12], [d * (25 + no), .16], [d * (34 + no + tho), .46], [d * (27 + no * .8), .76], [d * (7 + no * .5), 1.02]], u), h = p[1]; return [X(p[0] + lay(h, k) + tre * Math.sin(u * 9 - t * .1 + k), h), y0 + h * H]; };
  const xoan = (k, r = 9.5) => u => { const h = lerp(-.1, 1, u), a = h * 6.6 - t * .075 + k; return [X(Math.sin(a) * r * (.55 + .6 * Math.sin(Math.min(1, h + .1) * 3.0)), h), y0 + h * H]; };
  const wB = u => (2 + 3.4 * Math.sin(Math.min(1, u * 1.12) * 2.9)) * (1 - .45 * bay * u) + .3, wX = u => (2.6 + 1.6 * Math.sin(u * 3.14)) * (1 - .5 * bay * u);
  for (const d of [-1, 1]) { luong(ben(d, d + 9, 8, 1.2), 90, u => 1.1 * Math.sin(u * 3.14) ** .6, t, 4 + d); luong(ben(d, d + 4, -7, .8), 80, u => 1.3 * Math.sin(u * 3.14) ** .6, t, 8 + d); }
  const truoc = Math.cos(-t * .075) > 0; luong(xoan(truoc ? 0 : 3.14), 84, wX, t, 2.2, 1); for (const d of [-1, 1]) luong(ben(d, d * 2, 0, 0), 110, wB, t, 1 + d * .7); luong(xoan(truoc ? 3.14 : 0), 84, wX, t, 6.1);
  // sét chạy dọc các luồng
  const D_ = [ben(-1, -2, 0, 0), ben(1, 2, 0, 0), xoan(0), xoan(3.14), ben(-1, -2, -3, 0)]; D_.forEach((F, i) => { const per = 27 + i * 7, T_ = t + i * 13, f = Math.floor(T_ / per) * 13 + i, age = T_ % per; if (age > 15) return; const a = h2(f, 1) * .45, L = .35 + h2(f, 2) * .25, g_ = f + (age >> 2) * 17, P = Array.from({ length: 8 }, (_, k) => { const q = F(Math.min(1, a + L * k / 7)); return [q[0] + (h2(g_, k) - .5) * 6, q[1] + (h2(g_, k + 9) - .5) * 4]; }), m = Math.ceil(8 * Math.min(1, (age + 1) / 3)), Q = P.slice(0, m), mo = age > 11;
    tiaNho(Q, (x, y) => { for (const [u, v] of [[1, 0], [-1, 0], [0, 1]]) vPut(x + u, y + v, V_SANG); }); tiaNho(Q, (x, y) => vPut(x, y, mo ? C_EDGE : C_TIP)); if (m > 5) tiaNho(gay(P[3], [P[3][0] + (h2(f, 5) - .5) * 24, P[3][1] + 5 + h2(f, 6) * 9], 3, 2, g_), (x, y) => vPut(x, y, mo ? V_SANG : C_HOT)); });
  for (let i = 0; i < 10; i++) { const u = (t * (.011 + i % 3 * .004) + i * .21) % 1, h = 1 - u; vPut(Math.round(X(Math.sin(i * 2.7 + t * .03) * (12 + i * 2.6), h)), Math.round(y0 + h * H), i % 3 ? C_EDGE : 0xffffffff); }
}
/* tia sét một điểm ảnh; put: hàm chấm */
function tiaNho(P, put, core = '#efb4ff') { for (let j = 0; j + 1 < P.length; j++) { const [x, y] = P[j], [X, Y] = P[j + 1], z = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)))); for (let e = 0; e < z; e++) put(Math.round(lerp(x, X, e / z)), Math.round(lerp(y, Y, e / z)), core); } }
const gay = (a, b, n, amp, sd) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = i && i < n ? amp : 0; return [lerp(a[0], b[0], u) + (h2(sd, i) - .5) * 2 * e, lerp(a[1], b[1], u) + (h2(sd, i + 30) - .5) * 2 * e]; });
const MAT = [[-2, -8.4, .55, -5.8, -11.4, -1], [7.8, -7.8, -.42, 10.6, -8.6, 1]]; // hai mắt, tính từ khớp cổ: tâm, độ xếch, đuôi mắt, phía
function vuaBody(p, tint, t, o = {}) {
  sctx.clear(); const K = skel(p), hip = [SX + K.pel[0], SY + K.pel[1]], T = q => { q = [SX + q[0], SY + q[1]]; if (!p.rot) return q; const v = rotBy(q[0] - hip[0], q[1] - hip[1], p.rot); return [hip[0] + v[0], hip[1] + v[1]]; }, G = {}; for (const n of ['shB', 'elB', 'wrB', 'shF', 'elF', 'wrF', 'neck', 'pel']) G[n] = T(K[n]);
  const lag = o.lag || [0, 0], R_ = (p.rot || 0) * R, dT = K.dT, back = (x, y) => T(plus(K.pel, rotBy(x, y, dT * .8))), hang = Math.PI / 2 + R_ * .6, beat = .5 + .5 * Math.sin(t / 15);
  SPOTS = [back(-2.8, -23.4), G.shB, G.pel, G.shF, G.wrB, G.wrF].map((q, i) => ({ type: i ? 'arm' : 'mid', x: q[0], y: q[1], r: 3 })); // chỗ rồng phóng ra trong chiêu cuối (ult.js): lõi sao, vai, đai, hai tay
  const manh = (n, j, q, da) => { lctx.clear(); lctx.save(); if (p.rot) { lctx.translate(...hip); lctx.rotate(p.rot * R); lctx.translate(-hip[0], -hip[1]); } piece(lctx, n, j, SX + q[0], SY + q[1], da); lctx.restore(); sctx.over(lctx); };
  // sau lưng: hai vạt trời sao bay về sau, vạt trong rách, vạt trước
  vatSao(back(-7, -9), hang + 1.12, .85, 62, 7.5, t, 2.7, lag, -1); vatSao(back(-6, -1), hang + .92, .85, 80, 12.5, t, .6, lag, -1); vatSao(back(7, -2), hang - 1.08, .62, 56, 8, t, 4.4, lag, 1);
  if (!p.rot) nguon(G.pel, t, lag, o.cao || 0); vatRach(back(-1, 0), 37, 29, t, lag, R_ * .6);
  const arm = s => { const st = (o.tay || {})[s] || { k: 1, c: .42 }, sh = G['sh' + s], el = G['el' + s], wr = G['wr' + s], a = Math.atan2(el[0] - sh[0], el[1] - sh[1]) / R, f = Math.atan2(wr[0] - el[0], wr[1] - el[1]) / R, raw = s === 'B' ? p.aB : p.aF, M = (s === 'B' ? raw > 10 : raw > -20) ? 'tF' : 'tB', to = 1 + clamp(st.k - 1.02, 0, .5) * .34; manhTay(M + 1, sh, a); manhTay(M + 2, el, f); manhTay(M + 3, wr, f + (st.c - .42) * (M === 'tF' ? -34 : 20), Math.round(to * 20) / 20); }, front = p.aB > 10; // vồ thì bàn vuốt vươn to và gập cổ tay
  luaTrang(back(-8, 1), hang + 1.2, .3, 62, 2.2, t, 4.1, lag);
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
  if (k < .05) return; const c = a.vC || (a.vC = Object.assign(document.createElement('canvas'), { width: 220, height: 72 })), n = a.life / 3 | 0; if (a.vN !== n) { a.vN = n; const G0 = g; g = c.getContext('2d'); g.clearRect(0, 0, 220, 72); vongVe(110, n * 3, 1, 56); g = G0; }
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = k; g.drawImage(c, Math.round(a.x) - 110, gy - 56); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
}
function vongVe(x, t, k, gy) { // không có vòng phép: chỉ bóng loang, đất nứt, gai lửa đen vươn chếch ra ngoài và sét
  const dot = (X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), w, h); };
  for (let i = 0; i < 12; i++) { const a = i * .5236 + .2, P = gay([x + Math.cos(a) * 30, gy + Math.sin(a) * 4], [x + Math.cos(a) * (58 + h2(i, 5) * 26), gy + Math.sin(a) * (6 + h2(i, 6) * 6)], 5, 2.4, 300 + i); tiaNho(P, (X, Y) => dot(X, Y, 1, 1, '#14060f')); if (h2(i, 8) > .4) tiaNho(gay(P[3], [P[3][0] + Math.cos(a) * 9, P[3][1] + (h2(i, 9) - .5) * 8], 2, 1.5, 400 + i), (X, Y) => dot(X, Y, 1, 1, '#1b0a16')); if ((t + i * 17) % 61 < 9) tiaNho(P, (X, Y) => dot(X, Y, 1, 1, '#a45cff')); } // vết nứt, lâu lâu sáng lên
  for (let l = 3; l >= 0; l--) { const n = 1 + .05 * Math.sin(t * .07 + l); g.fillStyle = ['#07040f', '#0f0820', '#22104a', 'rgba(70,32,140,.35)'][l]; g.beginPath(); for (let a = 0; a < 6.3; a += .16) { const m = n * (.86 + .3 * vn(a * 2.4 + t * .02 + l, l * 5)), R0 = 27 + l * 7; g.lineTo(Math.round(x + Math.cos(a) * R0 * m), Math.round(gy + Math.sin(a) * (3 + l * 1.3) * m)); } g.fill(); }
  for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, m = i >> 1, ox = d * (15 + m * 6), h = (17 + h2(i, 3) * 20) * (.72 + .28 * Math.sin(t * .11 + i * 1.9)) * (1 - m * .045), nga = d * (4 + m * 2.3), w0 = 6 - m * .5, y0 = gy + 2 - Math.abs(m - 3) * .5; // gai lửa: gốc to, ngọn nhọn, ngả ra ngoài, lòng tím
    for (let j = 0; j < h; j++) { const v = j / h, X = x + ox + nga * v ** 1.5 + Math.sin(v * 4 - t * .14 + i) * 1.6 * v, w = w0 * (1 - v) ** .85 + .3; for (let e = -w; e <= w; e += 1) dot(X + e, y0 - j, 1, 1, Math.abs(e) < w * .42 && v < .55 && w > 1.2 ? (v < .25 ? '#6a3cc8' : '#41248c') : Math.abs(e) > w - 1 && v < .8 ? '#1d1040' : '#07040f'); } }
  for (let i = 0; i < 7; i++) { const to = i < 3, per = to ? 41 + i * 13 : 21 + i * 5, T_ = t + i * 9, f = Math.floor(T_ / per) * 11 + i, age = T_ % per; if (age > (to ? 12 : 9)) continue; const side = h2(f, 1) > .5 ? 1 : -1, X = x + side * (to ? 34 + h2(f, 4) * 14 : 14 + h2(f, 4) * 44), Y = gy + (h2(f, 5) - .4) * 6, P = gay([X, Y], to ? [X + side * (10 + h2(f, 2) * 16), Y - 24 - h2(f, 3) * 14] : [X + (h2(f, 2) - .5) * 22, Y - 9 - h2(f, 3) * 15], to ? 7 : 5, to ? 4 : 3.2, f + (age >> 2));
    const ve = (P, d) => { tiaNho(P, (q_, w) => { dot(q_ - 1, w, 3, 1, 'rgba(150,70,255,.42)'); if (d) dot(q_, w - 1, 1, 3, 'rgba(150,70,255,.3)'); }); tiaNho(P, (q_, w) => dot(q_, w, d && age < 7 ? 2 : 1, 1, age > (to ? 8 : 5) ? '#a45cff' : '#fbe6ff')); }; ve(P, to); if (to) for (const n of [2, 4]) ve(gay(P[n], [P[n][0] + (h2(f, n + 20) - .35) * 18 * side, P[n][1] - 5 - h2(f, n + 30) * 9], 3, 2, f + n + (age >> 2)), 0); }
}
/* cổ tự 3x5 điểm ảnh, tự đặt, không phải chữ thật */
const CO_TU = ['110010110101011', '101111010010110', '011100110001110', '111101001010100', '100110101011001', '010101111100010', '110101010101011', '101010111010101'].map(q => [...q].flatMap((c, i) => c === '1' ? [[i % 3, i / 3 | 0]] : []));
/* mảnh bóng vỡ bay lên quanh người */
const DA = ['..#..', '.###.', '.####', '#####', '#####', '#####', '#####', '####.', '.###.', '.##..', '..#..'], DA_AT = [[-49, -106, 0], [-50, -46, 1], [45, -124, 2], [56, -64, 3], [-28, -132, 4], [40, -88, 5], [31, -40, 4]];
function manhVo(x, y, t) {
  for (let i = 0; i < 18; i++) { const u = ((t * (.9 + i % 3 * .35) + i * 31) % 130) / 130, X = Math.round(x + Math.sin(i * 2.4) * (30 + i % 4 * 9) + Math.sin(t / 21 + i) * 5), Y = Math.round(y - u * 128), s = 1 - u; if (s < .12) continue; g.globalAlpha = Math.min(1, s * 1.6); g.fillStyle = i % 4 === 0 ? '#7a4be0' : i % 5 === 0 ? '#efd8ff' : '#0b0616'; if (i % 5 === 0) g.fillRect(X, Y, 1, 1); else { const h = i % 3 ? 3 : 5; g.fillRect(X, Y, 1, h); g.fillRect(X + (i % 2 ? 1 : -1), Y + 1, 1, h - 2); } }
  g.globalAlpha = 1; for (const [ax, ay, n] of DA_AT) { const X = Math.round(x + ax + Math.sin(t / 34 + n * 1.7) * 4), Y = Math.round(y + ay + Math.sin(t / 27 + n * 2.3) * 4), sang = .55 + .45 * Math.sin(t / 13 + n * 1.9), nho = n > 3; // đá lơ lửng, chữ khắc sáng theo nhịp
    for (const [q, c] of [[1, `rgba(140,70,240,${.25 + sang * .3})`], [0, '#0c0718']]) DA.forEach((R_, j) => { if (nho && (j < 2 || j > 7)) return; [...R_].forEach((k, i) => { if (k !== '#' || nho && (i < 1 || i > 3)) return; g.fillStyle = c; g.fillRect(X + i - 2 - q, Y + j - 5 - q, 1 + q * 2, 1 + q * 2); }); });
    if (nho) { g.fillStyle = sang > .5 ? '#f1c8ff' : '#a45cff'; g.fillRect(X, Y - 1, 1, 3); g.fillRect(X + 1, Y, 1, 1); } else for (const [u, v] of CO_TU[n]) { g.fillStyle = sang > .6 ? '#f1c8ff' : '#a45cff'; g.fillRect(X + u - 1, Y + v - 2, 1, 1); } }
}
