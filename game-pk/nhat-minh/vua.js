/* Côn dạng 2, thân bóng: cả người là bóng đen gân tím, đầu cháy như lửa đen với đôi mắt sáng, cổ lông trắng, giáp vai gai, đai và giáp gối bạc,
 * chân tan thành khói nên luôn lơ lửng, dải lụa và vạt áo bay theo chuyển động. Mảnh vDau, vThan, vHong, vGoi, vVai nằm trong tờ mảnh ở rig.js.
 * Lụa, tay, chân vẽ thẳng vào bộ nhớ điểm ảnh của sctx (rig.js); vuốt thì vẫn là bong.js vẽ đè lên sau. */
JT.goi = [5, 7];
const vC = h => abgr(h), vR = L => L.map(vC);
const LUA = { trang: { a: vR(['#a9a0cc', '#dcd8ee', '#fbfaff']), b: vR(['#4b2a86', '#7a48c0', '#a874ea']) }, sao: { a: vR(['#0b0820', '#191245', '#2b1f74']), b: vR(['#120c30', '#2a1a66', '#4b2f9c']), sao: 1 }, ao: { a: vR(['#1b0a2c', '#3c1558', '#5e2488']), b: vR(['#2a1040', '#54207a', '#7f3bb0']) } };
const vPut = (x, y, c) => { if (x > 0 && y > 0 && x < LOW_W - 1 && y < LOW_H - 1) { sctx.px[y * LOW_W + x] = c; const b = sctx.box; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x >= b[2]) b[2] = x + 1; if (y >= b[3]) b[3] = y + 1; } };
/* bóng của mọi thế đánh: chân khép lại, rũ xuống, người nhấc khỏi đất và dập dềnh. Mọi chỗ vẽ thân, vuốt, vệt cào đều dùng dáng này */
function noi(p, t) {
  if (p.rot) return { ...p, tL: lerp(p.tL, 2, .4), kL: lerp(p.kL, -14, .4) };
  return { ...p, tL: lerp(p.tL, -8, .74), kL: lerp(p.kL, -24, .66), tR: lerp(p.tR, 12, .74), kR: lerp(p.kR, -8, .7), y: p.y - 9 + Math.sin(t / 23) * 2.6 };
}
/* dải lụa: đi từng điểm theo hướng, uốn sóng lan từ gốc ra ngọn, xoắn lật hai mặt; ngọn rách. lag: bị kéo ngược chiều chạy */
function lua(at, h0, len, w, K, t, sd, lag, bend = 0) {
  let [x, y] = at; const n = len * 2; for (let i = 0; i < n; i++) {
    const u = i / n, h = h0 + bend * u + Math.sin(u * 4.4 - t * .062 + sd) * (.16 + u * .62), dx = Math.cos(h) - lag[0] * .13 * u, dy = Math.sin(h) - lag[1] * .08 * u, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; x += dx / l * .5; y = Math.min(y + dy / l * .5, SY - 2); // chạm đất thì lướt theo mặt đất
    const tw = Math.cos(u * 5.2 + sd * 1.7 - t * .024), W = w * (.22 + .78 * Math.abs(tw) ** .7) * Math.min(1, .4 + u * 5) * (u > .66 ? 1 - ((u - .66) / .34) ** 1.5 * .72 : 1), mat = tw > -.35, P = mat ? K.a : K.b, fold = Math.sin(u * 9 + sd * 2 - t * .05) * .5;
    for (let e = -W; e <= W; e += .5) {
      const v = W > .3 ? e / W : 0; if (u > .84 && Math.abs(v + .12) < (u - .84) * 3.4) continue; // ngọn xẻ đuôi én
      const X = Math.round(x + nx * e), Y = Math.round(y + ny * e), tip = K === LUA.trang ? (u - .7) * 3 + (h2(X >> 1, Y >> 1) - .5) * .5 : 0; let k = v < fold - .3 ? 1 : v < fold + .22 ? 2 : v > .55 ? 0 : 1; if (W > 2 && Math.abs(v) > .84) k = 0;
      vPut(X, Y, K.sao && h2((i >> 2) + (sd * 10 | 0), Math.round(v * 4) + 40) > .955 ? 0xffffffff : (tip > .45 ? LUA.trang.b : P)[k]);
    }
  }
}
/* chi bằng bóng: lõi đen, một vệt tím theo thớ cơ, gân sáng li ti trôi dọc */
function chi(A, B, r0, r1, t, sd) {
  const ax = B[0] - A[0], ay = B[1] - A[1], L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L, R0 = Math.max(r0, r1) + 1, x0 = Math.floor(Math.min(A[0], B[0]) - R0), x1 = Math.ceil(Math.max(A[0], B[0]) + R0), y0 = Math.floor(Math.min(A[1], B[1]) - R0), y1 = Math.ceil(Math.max(A[1], B[1]) + R0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5 - A[0], py = y + .5 - A[1], s = clamp(px * ux + py * uy, 0, L), d = Math.hypot(px - ux * s, py - uy * s), r = lerp(r0, r1, s / L); if (d > r) continue; const e = (px * uy - py * ux) / r, f = vn(s * .26 - t * .03 + sd, e * 1.6 + sd * 3); vPut(x, y, e > .1 && e < .62 && f > .52 ? (f > .7 ? V_SANG : V_TIM) : e < -.55 && f > .6 ? V_THAM : V_DEN); }
}
const V_DEN = abgr('#07050f'), V_THAM = abgr('#17102e'), V_TIM = abgr('#2f2468'), V_SANG = abgr('#5a4bb4');
function luoi(x, y, h, w, sway, c0, c1) { for (let i = 0; i < h; i++) { const u = i / h, r = w * (1 - u) ** .8, X = x + sway * u * u + Math.sin(u * 3.4 + sway) * 1.6 * u; for (let e = -r; e <= r; e++) vPut(Math.round(X + e), Math.round(y - i), Math.abs(e) > r - 1 && u > .25 ? c1 : c0); } } // một lưỡi lửa đen
function vuaBody(p, tint, t, o = {}) {
  sctx.clear(); const K = skel(p), hip = [SX + K.pel[0], SY + K.pel[1]], T = q => { q = [SX + q[0], SY + q[1]]; if (!p.rot) return q; const v = rotBy(q[0] - hip[0], q[1] - hip[1], p.rot); return [hip[0] + v[0], hip[1] + v[1]]; }, G = { }; for (const n of ['shB', 'elB', 'wrB', 'shF', 'elF', 'wrF', 'hipB', 'kneeB', 'ankB', 'hipF', 'kneeF', 'ankF', 'neck', 'pel']) G[n] = T(K[n]);
  const lag = o.lag || [0, 0], R_ = (p.rot || 0) * R, dT = K.dT, back = (x, y) => T(plus(K.pel, rotBy(x, y, dT))), hang = Math.PI / 2 + R_ * .5;
  const manh = (n, j, q, da) => { lctx.clear(); lctx.save(); if (p.rot) { lctx.translate(...hip); lctx.rotate(p.rot * R); lctx.translate(-hip[0], -hip[1]); } piece(lctx, n, j, SX + q[0], SY + q[1], da); lctx.restore(); sctx.over(lctx); };
  // sau lưng: áo choàng từ vai, vạt áo dài, lụa trời sao, lụa trắng
lua(back(-7, -24), hang + .72, 62, 7, LUA.ao, t, .4, lag, .2); lua(back(-9, -3), hang + .98, 92, 4.6, LUA.sao, t, 2.2, lag, .35); lua(back(-7, -5), hang + 1.22, 88, 3.3, LUA.trang, t, 4.1, lag, -.35); lua(back(-4, -1), hang + .34, 50, 7, LUA.ao, t, 1.3, lag, .15); lua(back(4, 0), hang - .1, 42, 5.5, LUA.ao, t, 5.3, lag, .1); lua(back(8, -2), hang - .95, 74, 3, LUA.sao, t, 3.4, lag, .5);
  // chân: đùi, ống chân rồi tan dần thành khói nhọn
  const leg = (s, sd) => { const h = G['hip' + s], k = G['knee' + s], a = G['ank' + s], dx = a[0] - k[0], dy = a[1] - k[1], l = Math.hypot(dx, dy) || 1, sw = Math.sin(t / 13 + sd) * 1.6, e = [a[0] + dx / l * 9 + sw - lag[0] * .5, a[1] + dy / l * 9]; chi(h, k, 6.2, 4.6, t, sd); chi(k, a, 4.6, 2.5, t, sd + 3); chi(a, e, 2.5, .5, t, sd + 5);
    for (let i = 0; i < 4; i++) { const u = (t * .017 + i * .27 + sd * .1) % 1, q = mixP(k, e, .35 + i * .19), sd_ = i % 2 ? 1 : -1; for (let j = 0; j < 9 * Math.sin(u * 3.14); j++) vPut(Math.round(q[0] + sd_ * (2 + j * .55 + Math.sin(j * .7 + t / 9) * 1.2)), Math.round(q[1] - j - u * 3), j > 5 ? V_TIM : V_THAM); } // khói rứt ra từ ống chân
    manh('vGoi', 'goi', [K['knee' + s][0] + .5, K['knee' + s][1]], 0); };
  leg('B', 1); const arm = (s, sd) => { chi(G['sh' + s], G['el' + s], 4.6, 3.6, t, sd); chi(G['el' + s], G['wr' + s], 3.7, 2.9, t, sd + 4); chi(G['wr' + s], plus(G['wr' + s], dir(Math.atan2(G['wr' + s][0] - G['el' + s][0], G['wr' + s][1] - G['el' + s][1]) / R, 4)), 3.3, 2.2, t, sd + 7); }, front = p.aB > 10;
  if (!front) arm('B', 11); leg('F', 6);
  manh('vThan', 'pel', K.pel, -dT);
  { const c = back(-1, -14), z = .5 + .5 * Math.sin(t / 17); for (let y = -13; y <= 13; y++) for (let x = -11; x <= 12; x++) { const X = Math.round(c[0] + x), Y = Math.round(c[1] + y), i = Y * LOW_W + X, q = sctx.px[i]; if (!q) continue; const b = q >> 16 & 255, r_ = q & 255; if (b > 90 && b > r_ + 20 && Math.abs(vn(x * .2 + 9, y * .2 - t * .04) - .5) < .06 + z * .07) sctx.px[i] = b > 170 ? C_TIP : C_HOT; } } // gân ngực sáng lên từng nhịp
  manh('vHong', 'pel', K.pel, -dT * .35);
  if (front) arm('B', 11); manh('vVai', 'shB', K.shB, clamp((p.aB - 0) * .12, -14, 14) - dT * .6);
  // đầu lửa đen, đôi mắt sáng
  const ang = dT * .35 + p.head, H = q => T(plus(K.neck, rotBy(q[0], q[1], ang)));
  for (let i = 0; i < 9; i++) { const q = H([-13 + i * 3, -25 - 5 * Math.sin((i + .6) / 9 * 3.14)]), f = .5 + .5 * Math.sin(t / 7 + i * 1.9); luoi(q[0], q[1] + 3, 4 + 6 * f + (i % 3) * 1.6, 2.2, -3 - lag[0] * .8 + Math.sin(t / 9 + i) * 2.5, V_DEN, V_TIM); }
  manh('vDau', 'neck', K.neck, -ang);
  const lid = o.mat ?? (t % 210 < 5 ? .15 : 1); for (const [ex, ey, w, sl] of [[-4.5, -11.4, 3.7, .36], [4.6, -12, 3.2, -.42]]) for (let a = -6; a <= 6; a++) for (let b = -4; b <= 4; b++) { const e = Math.abs(a) / w + Math.abs(b - a * sl) / (2 * lid + .3); if (e > 1.75) continue; const q = H([ex + a, ey + b]), X = Math.round(q[0]), Y = Math.round(q[1]), i = Y * LOW_W + X; if (e > 1 && !sctx.px[i]) continue; if (e <= .62) vPut(X, Y, 0xffffffff); else if (e <= 1) vPut(X, Y, C_HOT); else if (e < 1.4 || (X + Y) % 2) vPut(X, Y, e < 1.4 ? C_EDGE : C_VEIN); }
  for (let i = 0; i < 7; i++) { const u = i / 7, q = H([7.4 + u * 3, -14 - i * 1.2]); if (h2(i, t >> 2) > u * .7) vPut(Math.round(q[0] + Math.sin(t / 5 + i) * u * 1.5 - lag[0] * u * .6), Math.round(q[1]), i < 2 ? C_HOT : C_EDGE); } // lửa tím bốc ở đuôi mắt
  arm('F', 21);
  // phía trước: một dải lụa trắng, một mảnh khăn
  lua(back(9, 1), hang - .62, 76, 3.2, LUA.trang, t, .9, lag, .35);
  return sctx.flush(tint);
}
