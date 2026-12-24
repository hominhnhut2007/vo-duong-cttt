/* Long Trảo của Côn dạng 2: không phải găng. Bóng tối rỉ ra từ cẳng tay, quấn thành sợi, nuốt bàn tay rồi mới mọc thành vuốt rồng.
 * Mỗi khung dựng lại từ đầu bằng trường độ dày: từng khối bóng cộng vào nhau, chỗ nào đủ dày thì đặc, mép thì phát sáng tím.
 * k: bóng đã tụ được bao nhiêu (0 tan hết còn khói, 1 thành vuốt, hơn 1 là lúc vồ). c: độ co của các ngón. */
const B_D = new Float32Array(LOW_W * LOW_H), B_U = new Float32Array(LOW_W * LOW_H), B_CV = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); c.width = LOW_W; c.height = LOW_H; return c; });
const DIGIT = [[36, 20], [4, 23], [-27, 20]]; // ba ngón trước: [xoè so với cẳng tay, dài]; ngón cái tính riêng
let BBX = null;
function blob(x, y, r, u) { // một giọt bóng: dày nhất ở giữa. u: 0..1 dọc theo ngón (1 là đầu vuốt), âm là khói
  if (r < .25) return; const e = r + 2, x0 = Math.max(1, Math.floor(x - e)), x1 = Math.min(LOW_W - 2, Math.ceil(x + e)), y0 = Math.max(1, Math.floor(y - e)), y1 = Math.min(LOW_H - 2, Math.ceil(y + e)); if (x0 > x1 || y0 > y1) return;
  BBX[0] = Math.min(BBX[0], x0); BBX[1] = Math.min(BBX[1], y0); BBX[2] = Math.max(BBX[2], x1); BBX[3] = Math.max(BBX[3], y1);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const d = r - Math.hypot(i - x, j - y), o = j * LOW_W + i; if (d > B_D[o]) { B_D[o] = d; B_U[o] = u; } }
}
function limb(P, r0, r1, u0, u1) { // khối thuôn chạy theo đường gấp khúc
  let L = 0; const S = P.slice(1).map((q, i) => { const l = Math.hypot(q[0] - P[i][0], q[1] - P[i][1]); L += l; return l; }); let at = 0;
  for (let i = 0; i < S.length; i++) { const n = Math.max(1, Math.ceil(S[i] / .8)); for (let j = 0; j <= n; j++) { const v = (at + S[i] * j / n) / (L || 1); blob(lerp(P[i][0], P[i + 1][0], j / n), lerp(P[i][1], P[i + 1][1], j / n), lerp(r0, r1, v), lerp(u0, u1, v)); } at += S[i]; }
}
function clawGeo(p, side, st, t) { // xương vuốt trong khung người: cổ tay, hướng, năm ngón
  const K = skel(p), B = side === 'B', hip = [SX + K.pel[0], SY + K.pel[1]], spin_ = q => { q = [SX + q[0], SY + q[1]]; if (!p.rot) return q; const v = rotBy(q[0] - hip[0], q[1] - hip[1], p.rot); return [hip[0] + v[0], hip[1] + v[1]]; };
  const el = spin_(K[B ? 'elB' : 'elF']), wr = spin_(K[B ? 'wrB' : 'wrF']), sh = spin_(K[B ? 'shB' : 'shF']), f = Math.atan2(wr[0] - el[0], wr[1] - el[1]) / R, z = st.k * 1.42, palm = plus(wr, dir(f, 5)), D = [];
  DIGIT.forEach(([o, l], i) => { const w = Math.sin(t / 11 + i * 1.3 + (B ? 2 : 0)) * 3.5, a = f + o * (1 - st.c * .28) + 16 + w, q0 = plus(palm, dir(f + o * 1.6, 3.8)), L = l * z, q1 = plus(q0, dir(a, L * .36)), q2 = plus(q1, dir(a - 24 - 34 * st.c, L * .28)), q3 = plus(q2, dir(a - 58 - 58 * st.c, L * .27)), q4 = plus(q3, dir(a - 84 - 66 * st.c, L * .2)); // hai đốt rồi tới vuốt móc cong
    D.push([q0, q1, q2, q3, q4]); });
  { const a = f - 78 + Math.sin(t / 13) * 3, L = 15 * z, q0 = plus(palm, dir(f - 90, 3)), q1 = plus(q0, dir(a, L * .42)), q2 = plus(q1, dir(a + 34 + 20 * st.c, L * .34)), q3 = plus(q2, dir(a + 66 + 30 * st.c, L * .3)); D.push([q0, q1, q2, q3]); }
  return { sh, el, wr, f, palm, D };
}
const V = { ink: 0xee12060a, deep: 0xf23a1326 }, abgr = (h, a = 255) => (a << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
const C_CORE = abgr('#0a0512', 238), C_MID = abgr('#2a1257', 240), C_VEIN = abgr('#5a2ba6', 245), C_EDGE = abgr('#8b4fe0'), C_HOT = abgr('#c99bff'), C_TIP = abgr('#f3e8ff'), C_TALON = abgr('#a578f0', 250), C_SM = abgr('#0d0718', 205), C_SME = abgr('#4a2491', 190), C_HALO = abgr('#7a3fe0', 74);
/* ---------- ăn mòn da ----------
 * Bóng gặm dần từ bàn tay lên vai. s: chỗ đó cách vai bao xa trên cánh tay (0 vai, 1 cổ tay, âm là đã sang ngực). f: bóng đã ăn tới đâu.
 * Nhiễu bám theo da nên mép gặm lởm chởm và bò từ từ, không trượt trên tay. */
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), a), lerp(h2(i, j + 1), h2(i + 1, j + 1), a), b); };
const frontOf = E => 1 - E * 1.16, C_BURN = [58, 24, 78], C_NERVE = [74, 32, 140];
const blendTo = (c, k, q) => { const m = i => Math.round(lerp(c >>> i & 255, k[i / 8], q)); return (0xff000000 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0; };
function corrode(L, sh, el, wr, E, t, seed, torso) {
  if (!(E > .02)) return; const px = L.px, [x0, y0, x1, y1] = L.box, a1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, a2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, TT = a1 + a2, d1 = [(el[0] - sh[0]) / a1, (el[1] - sh[1]) / a1], d2 = [(wr[0] - el[0]) / a2, (wr[1] - el[1]) / a2], f = frontOf(E), R0 = torso ? TT * Math.max(.12, .62 - f) : 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * LOW_W + x, c = px[i]; if (!c) continue; const ax = x + .5 - sh[0], ay = y + .5 - sh[1], bx = x + .5 - el[0], by = y + .5 - el[1]; let s, al, ac;
    if (torso) { const d = Math.hypot(ax, ay); if (d > R0) continue; s = -d / TT + .06; al = -d; ac = Math.atan2(ay, ax) * 7; }
    else { const u = ax * d1[0] + ay * d1[1], v = bx * d2[0] + by * d2[1], p1 = Math.hypot(ax - d1[0] * clamp(u, 0, a1), ay - d1[1] * clamp(u, 0, a1)), p2 = Math.hypot(bx - d2[0] * clamp(v, 0, a2), by - d2[1] * clamp(v, 0, a2)); if (p1 < p2) { al = Math.min(u, a1); ac = ax * d1[1] - ay * d1[0]; } else { al = a1 + Math.max(0, v); ac = bx * d2[1] - by * d2[0]; } s = al / TT; }
    const n = vn(al * .3 + t * .012 + 90, ac * .4 + seed + 60) * .62 + vn(al * .75 + 30, ac * .8 + seed + t * .02 + 20) * .38, d = s - f + (n - .5) * .5, lum = ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10;
    if (d > .06) { const v = Math.abs(vn(al * .42 - t * .035 + 70, ac * .5 + seed + 11) - .5); if (!torso && d < .3 && vn(al * .9 + 5, ac * .9 + seed + 3) > .8) px[i] = 0; else px[i] = v < .035 ? C_VEIN : d < .4 && lum > 150 ? 0xff34182a : C_CORE | 0xff000000; } // đã bị nuốt: đen, gân tím chạy ngầm, sát mép còn thủng lỗ chỗ
    else if (d > 0) px[i] = h2(x + (t >> 2), y) > .72 ? C_TIP : h2(x, y + (t >> 3)) > .4 ? C_HOT : C_EDGE; // mép đang cháy
    else if (d > -.07) px[i] = blendTo(c, C_BURN, .62); // da cháy sém
    else if (!torso && d > -.62) { const w = .05 * (1 + d / .62) + .006, v = Math.abs(vn(al * .17 + 40, ac * .36 + seed + 80) - .5); if (v < w) px[i] = blendTo(c, C_NERVE, .55 + .3 * (1 + d / .62)); } // gân đen bò trước, luồn dưới da
  }
}
/* gân bóng bò từ vai sang ngực, cổ: mỗi nhánh gãy khúc như rễ cây, dài dần theo mức ăn, có nhịp sáng chạy dọc */
const ROOTS = [[-.95, 13, 0], [-.35, 21, 1], [.25, 26, 2], [.8, 22, 3], [1.35, 25, 4]];
function rootsOn(L, sh, E, t, inward) { // inward: hướng vào giữa ngực (1 hay -1)
  const g = clamp((E - .5) / .5, 0, 1); if (g <= 0) return; const put = (x, y, q) => { const X = Math.round(x), Y = Math.round(y), i = Y * LOW_W + X; if (X > 0 && X < LOW_W && L.px[i]) L.px[i] = q > 0 ? C_EDGE : blendTo(L.px[i], C_BURN, .85); };
  for (const [a0, len, id] of ROOTS) { let x = sh[0], y = sh[1], a = a0; const n = Math.round(len * g); for (let k = 0; k < n; k++) { if (k % 4 === 0) a = a0 + (h2(id * 7 + (k >> 2), 5) - .5) * 1.7; x += Math.cos(a) * inward; y += Math.sin(a); const lit = Math.sin(k * .5 - t * .12 + id) > .55 ? 1 : 0; put(x, y, lit); if (k < n * .45) put(x, y + 1, 0);
      if (k > 5 && k % 7 === id % 7) { let X = x, Y = y; const A = a + (h2(id, k) > .5 ? 1 : -1) * .9; for (let m = 0; m < Math.min(6, n - k); m++) { X += Math.cos(A) * inward; Y += Math.sin(A); put(X, Y, 0); } } } }
}
/* bóng ăn tới mặt: từ gáy lên nửa mặt phía sau, tròng kính bên đó mở ra một con mắt rồng. n: khớp cổ, ang: góc đầu */
function corrodeHead(L, n, ang, E, t, neck) {
  const h = clamp((E - .72) / .24, 0, 1); if (h <= 0) return; const px = L.px, [x0, y0, x1, y1] = L.box, lv = (x, y) => h * 1.18 - Math.max(0, -y) / 30 - Math.max(0, x - 5.5) * .24 - Math.max(0, y - 5) * .16 - Math.max(0, -y - 13) * .16 - Math.max(0, -2 - x) * .16 + (vn(x * .2 + 9, y * .2 + t * .01 + 40) - .5) * .4;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * LOW_W + x, c = px[i]; if (!c) continue; const [u, v] = rotBy(x + .5 - n[0], y + .5 - n[1], -ang), d = lv(u, v), lum = ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 10;
    if (d > .07) px[i] = C_CORE | 0xff000000; else if (d > .01) px[i] = h2(x, y + (t >> 3)) > .7 ? C_HOT : C_EDGE; else { // phần mặt còn lại chìm trong bóng tóc: càng lên trán càng tối, không thấy ánh mắt; chỉ tròng kính loé sáng
      if (!neck && u > 9 && u < 15.5 && v > -10 && v < -5.5 && lum > 60) { const s = (t * .035 + (u + v) * .05) % 3.2; px[i] = s < .55 ? C_TIP : s < .9 ? C_HOT : blendTo(c, C_BURN, .86); continue; }
      const q = neck ? .45 * clamp(1 - Math.hypot(u, v) / 26, 0, 1) : clamp(.5 - v * .03, .3, .86); px[i] = blendTo(c, C_DUSK, q * h * (lum > 70 ? 1 : .55)); } }
  // mắt rồng khép hờ, hé dần rồi lim dim; ra đòn thì mở to
  if (neck || h < .55) return; const lid = E > 1.02 ? 1 : clamp(.62 + .5 * Math.sin(t / 48), .3, 1), blink = t % 230 < 5;
  for (let a = -4; a <= 4; a++) for (let b = -2; b <= 2; b++) { const e = Math.abs(a) / 5 + Math.abs(b + a * .2) / (.7 + 2.3 * lid); if (e > 1) continue; const q = rotBy(EYE[0] + a, EYE[1] + b, ang), X = Math.floor(n[0] + q[0]), Y = Math.floor(n[1] + q[1]); px[Y * LOW_W + X] = a === 0 && !blink ? C_CORE | 0xff000000 : e < .55 ? C_TIP : e < .85 ? C_HOT : C_EDGE; }
}
const EYE = [5.5, -8.5]; // tròng kính phía sau, tính từ khớp cổ
/* Hắc Long bằng bóng: trồi ra từ lưng khi bóng đã ăn gần hết tay, uốn sau đầu, lúc vồ thì chồm tới há miệng. o: { g: trồi được bao nhiêu, lu: chồm, vx, vy } */
function drawDrake(p, o, t) {
  const cv = B_CV[2], q = cv.getContext('2d'); if (cv.box) q.clearRect(...cv.box); cv.box = null; if (o.g < .04) return null;
  const K = skel(p), hip = [SX + K.pel[0], SY + K.pel[1]], S = v => { v = [SX + v[0], SY + v[1]]; if (!p.rot) return v; const w = rotBy(v[0] - hip[0], v[1] - hip[1], p.rot); return [hip[0] + w[0], hip[1] + w[1]]; }, N = S(K.neck), g = o.g, lu = o.lu, sw = Math.sin(t / 21) * 2.6, lx = -o.vx * 1.3, ly = -o.vy * .8;
  B_D.fill(-9); BBX = [LOW_W, LOW_H, 0, 0]; const A = [[-6, 18], [-25, 11 + sw * .3], [-39 + lx * .4, -10 + sw], [-34 + lx * .7 + lu * 8, -34 - sw * .6], [-17 + lx + lu * 24, -47 + ly + sw + lu * 7]].map(v => plus(N, v)), P = []; // sống lưng
  for (let i = 0; i < 4; i++) { const a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(4, i + 2)]; for (let j = 0; j < 9; j++) { const u = j / 9, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3); P.push([f(0), f(1)]); } } P.push(A[4]);
  const m = Math.max(3, Math.round(g * (P.length - 1))), Q = P.slice(0, m + 1), H = Q[m], n = Q.length, rad = i => (2.2 + 4.6 * Math.sin(Math.min(1, i / 22) * 1.571)) * (.45 + .55 * g), nor = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  Q.forEach((v, i) => { blob(v[0], v[1], rad(i), .1); const z = Q[i + 1]; if (z) blob((v[0] + z[0]) / 2, (v[1] + z[1]) / 2, rad(i), .1); });
  for (let i = 3; i < n - 1; i += 3) { const [a, b] = nor(i), v = Q[i], b0 = Q[Math.max(0, i - 2)], bx = v[0] - b0[0], by = v[1] - b0[1], l = (6 + Math.sin(i * 1.7 + t / 9) * 1.6) * (.4 + .6 * g), rr = rad(i); limb([[v[0] + a * rr * .5, v[1] + b * rr * .5], [v[0] + a * (rr + l) - bx * .9, v[1] + b * (rr + l) - by * .9]], 2.2, .3, .2, .66); } // vây lưng
  for (let i = 0; i < 9; i++) { const u = (t * .014 + i * .31) % 1, v = Q[(i * 5) % n], w = Math.sin(u * 6 + i) * 4; blob(v[0] + w - 4 * u, v[1] - 4 - u * 16, 2.3 * (1 - u), i % 3 ? -.5 : -2.2); } // khói bốc từ thân
  const hs = clamp((g - .35) / .5, 0, 1), jaw = .16 + .1 * Math.sin(t / 17) + lu * .5; let F = null;
  if (hs > .05) { const tl = .1 + lu * .12, at = (x, y, a = 0) => { const c = Math.cos(tl + a), s_ = Math.sin(tl + a); return [H[0] + (x * c - y * s_) * hs, H[1] + (x * s_ + y * c) * hs]; }; F = at;
    blob(...at(1, -1), 7 * hs, .1); limb([at(4, -2), at(12, -1), at(21, 1)], 5.4 * hs, 2.6 * hs, .1, .2); blob(...at(21, -1), 2.8 * hs, .1); // sọ, mõm
    limb([at(0, 4), at(9, 5, jaw), at(18, 5, jaw)], 3.4 * hs, 1.5 * hs, .1, .3); // hàm dưới
    limb([at(-2, -5), at(-10, -11), at(-20, -12), at(-28, -8)], 2.8 * hs, .3, .25, .95); limb([at(3, -6), at(-1, -14), at(-9, -19), at(-17, -19)], 2.2 * hs, .3, .25, .95); // sừng
    for (let i = 0; i < 3; i++) limb([at(-4, 1 + i * 3), at(-11 - i, 4 + i * 4 + Math.sin(t / 10 + i) * 1.4)], 1.9 * hs, .3, .2, .62); // bờm má
    for (let i = 0; i < 4; i++) { const x = 8 + i * 3.8; limb([at(x, 2.4), at(x + .6, 5.6 - i * .3)], 1 * hs, .3, .8, 1); if (i < 3) limb([at(x + 1, 4, jaw), at(x + 1.4, 1.2, jaw)], .9 * hs, .3, .8, 1); } // răng
    limb([at(20, 0), at(27, -5 + Math.sin(t / 12) * 2), at(25 + lx * .5, -13 + Math.sin(t / 12 + 1) * 3), at(17 + lx, -19 + Math.sin(t / 12 + 2) * 3)], .9 * hs, .4, .4, .7); } // râu
  if (o.h > .3) { const v = (x, y) => { const w = rotBy(x, y, o.ang); return [N[0] + w[0], N[1] + w[1]]; }, z = (o.h - .3) / .7; limb([v(-5, -20), v(-5 - 8 * z, -20 - 4 * z), v(-5 - 13 * z, -20 - 11 * z)], 2.7, .3, .25, .3 + .65 * z); } // sừng bóng mọc sau thái dương
  shade(2, {}, t); const dot = (x, y, w, h_, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h_); };
  for (let i = 4; i < n - 4; i += 3) { const [a, b] = nor(i), rr = rad(i) - 1.6; for (let e = 0; e < rr; e++) dot(Q[i][0] - a * e, Q[i][1] - b * e, 1, 1, '#5a2ba6'); } // đốt bụng
  if (F) { const e = F(6, -3); dot(e[0] - 1, e[1] - 1, 4, 2, '#c99bff'); dot(e[0], e[1] - 1, 2, 2, '#f3e8ff'); dot(e[0] + 3, e[1], 1, 1, '#8b4fe0'); dot(...F(21, -2), 1, 1, '#c99bff'); }
  return cv;
}
const C_DUSK = [22, 10, 40];
/* sương bóng dưới chân: trùm bàn chân, bò sát đất, thỉnh thoảng vươn lên một sợi. low: chân gần đất tới đâu */
function drawMist(p, g, low, t) {
  const cv = B_CV[3], q = cv.getContext('2d'); if (cv.box) q.clearRect(...cv.box); cv.box = null; if (g * low < .06) return null; const K = skel(p), z = g * low, c = SX + (K.ankB[0] + K.ankF[0]) / 2, w = Math.abs(K.ankF[0] - K.ankB[0]) / 2 + 20; B_D.fill(-9); BBX = [LOW_W, LOW_H, 0, 0];
  for (let k = 0; k < 3; k++) { const P = [], a = t * (.02 + k * .009) * (k % 2 ? 1 : -1); for (let i = 0; i <= 40; i++) { const u = i / 40, e = Math.sin(u * Math.PI) ** .7, x = c + (u * 2 - 1) * w * (1.12 - k * .14), y = SY - .5 - k * 1.6 * e - Math.max(0, Math.sin(u * (9 + k * 4) + a)) * 2.6 * e; blob(x, y, (.5 + (1.9 - k * .25) * e) * z, .1); } } // dải sương liền, sát đất
  for (let i = 0; i < 6; i++) { const u = (t * .005 + i * .37) % 1, x = c + (((i * .43 + .1) % 1) * 2 - 1) * w * .9, h = (9 + i % 3 * 7) * Math.sin(u * Math.PI) * z, P = []; for (let j = 0; j <= 7; j++) { const v = j / 7; P.push([x + Math.sin(v * 3.4 + t / 19 + i * 2) * 4 * v, SY - 1 - h * v]); } if (h > 2) limb(P, 1.9 * z, .3, .1, .3); } // sợi vươn lên
  return shade(3, {}, t);
}
function drawClaw(slot, p, side, st, t) { // trả về canvas cùng khung với thân người
  const G = clawGeo(p, side, st, t), k = st.k, cv = B_CV[slot], q = cv.getContext('2d'); if (st.box && cv.box) q.clearRect(...cv.box); else q.clearRect(0, 0, LOW_W, LOW_H);
  B_D.fill(-9); BBX = [LOW_W, LOW_H, 0, 0]; const ph = side === 'B' ? 2.1 : 0, fw = dir(G.f, 1), nx = [-fw[1], fw[0]], len = Math.hypot(G.wr[0] - G.el[0], G.wr[1] - G.el[1]), on = clamp(k * 1.6, 0, 1), sq_ = clamp((k - .28) / .5, 0, 1);
  // 1. bóng bám trên cánh tay: chỗ đã bị ăn thì sủi lên, mép ăn thì thò vòi gặm tiếp về phía vai
  const f0 = frontOf(st.eat ?? .4), a1 = Math.hypot(G.el[0] - G.sh[0], G.el[1] - G.sh[1]) || 1, TT = a1 + len, onArm_ = (s, w) => { const l = s * TT, A = l < a1 ? G.sh : G.el, m = l < a1 ? l : l - a1, D = l < a1 ? [(G.el[0] - G.sh[0]) / a1, (G.el[1] - G.sh[1]) / a1] : fw; return [A[0] + D[0] * m - D[1] * w, A[1] + D[1] * m + D[0] * w]; }; const st0 = Math.max(f0, -.02);
  for (let i = 0; i < 12; i++) { const s = lerp(st0 + .1, 1.02, (i * .618) % 1), b = Math.max(0, Math.sin(t * .09 + i * 2.3)); blob(...onArm_(s, (i % 2 ? 1 : -1) * (3.6 + b * 1.3)), (1 + b * 1.7) * on, .12); }
  for (let i = 0; i < 4; i++) { const reach_ = .1 + .13 * (.5 + .5 * Math.sin(t * .045 + i * 1.9 + ph)), P = []; for (let j = 0; j <= 8; j++) { const v = j / 8; P.push(onArm_(st0 + .1 - v * reach_, (i - 1.5) * 2.1 + Math.sin(v * 5 + i * 2 - t * .07) * 1.6)); } limb(P, 1.5 * on, .3, -.2, -.3); }
  // tro: da bị ăn bong ra thành vảy, bay lên
  for (let i = 0; i < 10; i++) { const u = (t * (.011 + i % 4 * .003) + i * .293) % 1, b = onArm_(st0 + ((i * .37) % .4), ((i * 5) % 9) - 4), z = 1.5 * (1 - u) * on; blob(b[0] - st.vx * u * 1.6 + Math.sin(u * 7 + i) * 3 * u, b[1] - u * (12 + i % 3 * 6), z, i % 3 ? -.4 : -2.2); }
  // 2. khói bị kéo ngược lại phía sau: theo quán tính của tay, rồi bốc lên
  const calm = side === 'F' ? .25 : 1, rx = -st.vx * 1.1 - fw[0] * 9 * calm, ry = -st.vy * 1.1 - fw[1] * 5; for (let i = 0; i < 11; i++) { // mỗi sợi: phình ở giữa, uốn lượn như khói, bay ngược hướng tay rồi bốc lên
    const u = (t * (.013 + i % 3 * .004) + i * .381) % 1, s0 = lerp(st0 + .12, 1.18, (i * .37) % 1), b = onArm_(s0, 0), P = [], L = (side === 'F' ? .72 : 1) * (14 + (i % 4) * 5) * Math.sin(Math.PI * (.2 + u * .7)), glow = i % 4 === 1, w = (glow ? 1.3 : 3) * (1 - u * .45) * on; if (L < 5) continue;
    for (let j = 0; j <= 14; j++) { const v = j / 14, m = Math.sin(v * 6.6 - t * .15 + i * 2.1) * 5.2 * v ** .8; P.push([b[0] + rx * (v + v * v * .9) + m, b[1] + ry * v * 1.4 - v * L + Math.cos(v * 5 - t * .12 + i) * 1.8 * v]); }
    P.forEach((q, j) => { if (side === 'F' && q[1] < G.sh[1] + 2 && q[0] < G.sh[0] + 12) return; const v = j / 14, r0 = w * Math.sin(Math.PI * (.22 + v * .78)) ** .8, u_ = glow ? -2 - v : -.5 - v * .5; blob(q[0], q[1], r0, u_); const z = P[j + 1]; if (z) blob((q[0] + z[0]) / 2, (q[1] + z[1]) / 2, r0, u_); }); }
  // chỗ đã bị ăn hẳn: cánh tay chỉ còn là một khối bóng gồ ghề, dày dần về cổ tay
  { const s0 = clamp(st0 + .3, .02, 1), n = 12; for (let i = 0; i <= n; i++) { const v = i / n, s = lerp(s0, 1, v), wob = Math.sin(i * 1.9 + t * .1 + ph); blob(...onArm_(s, wob * .9), (Math.min(1, v * 4 + .15) * 3.5 + v * .7 + Math.sin(i * 2.7 - t * .13) * .55) * on, .1); } }
  // 3. bóng nuốt bàn tay
  if (on > .3) { const w = Math.sin(t * .23 + ph) * .5; blob(G.wr[0], G.wr[1], 3.6 * on + w, .1); blob(...plus(G.wr, dir(G.f, 3)), 5.1 * on - w, .12); blob(...plus(G.palm, dir(G.f, 1.5)), 5.6 * on, .15); }
  // 4. các ngón mọc ra: chưa tụ đủ thì chỉ là chỏm bóng, đủ thì thành khớp rồi thành vuốt cong
  if (sq_ > .05) G.D.forEach((P, i) => { const n = P.length - 1, m = sq_ * n, Q = [P[0]]; for (let j = 1; j <= n; j++) { if (j <= m) Q.push(P[j]); else { Q.push(mixP(P[j - 1], P[j], m - j + 1)); break; } } const g_ = .85 + k * .3; const tn = Q.length > n - 1 && m > n - 1.6 ? n - 2 : Q.length - 1, A = Q.slice(0, tn + 1), Z = Q.slice(tn); limb(A, 3.3 * g_, 2.3 * g_, .2, .5); if (Z.length > 1) limb(Z, 2.7 * g_, .25, .62, 1); if (m > 1.2) blob(P[1][0], P[1][1], 3.1 * g_, .42); if (m > 2.2 && n > 3) blob(P[2][0], P[2][1], 2.7 * g_, .55); });
  return shade(slot, st, t);
}
function shade(slot, st, t) { // tô trường độ dày thành hình
  const cv = B_CV[slot], q = cv.getContext('2d');
  // lõi đen, gân tím chạy trong bóng, mép sáng, đầu vuốt trắng
  const [x0, y0, x1, y1] = BBX, w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 1 || h < 1) return null; const im = q.createImageData(w, h), px = new Uint32Array(im.data.buffer);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = (j + y0) * LOW_W + i + x0, d = B_D[o], u = B_U[o]; if (d <= -1.7) continue; let c = 0;
    if (u < -1.5) { if (d <= 0) { if (d > -1 && (i + j) % 2 === 0) c = C_HALO; } else c = d > .75 ? (u > -2.45 ? C_HOT : C_EDGE) : u > -2.5 ? C_EDGE : C_SME; } // sợi khói phát sáng
    else if (u < 0) { if (d <= 0) continue; if (d < .85 && u < -.45 && (i + j + (t >> 2)) % 3 === 0) continue; c = d < .8 ? C_SME : C_SM; }
    else if (d <= 0) { if (d > -1.6 && (i + j) % 2 === 0) c = C_HALO; }
    else if (d < 1) c = u > .74 ? C_TIP : u > .36 ? C_HOT : C_EDGE;
    else if (u > .7) c = u > .9 ? C_TIP : d > 1.8 ? C_VEIN : C_TALON;
    else { const v = Math.sin((i + x0) * .55 + t * .13) + Math.sin((j + y0) * .48 - t * .1 + (i + x0) * .2); c = d < 1.7 ? C_MID : v > 1.45 ? C_VEIN : C_CORE; }
    px[j * w + i] = c;
  }
  q.putImageData(im, x0, y0); cv.box = [x0, y0, w, h]; st.box = 1; return cv;
}
const newClaw = (k = 0) => ({ k, c: .4, vx: 0, vy: 0, at: null, rake: 0 });
function bongStep(a, before) { // mỗi khung: bóng tụ hay tan, tay kéo khói theo, vồ thì để lại vệt năm vuốt
  if (a.form !== 2) { a.bong = null; a.rakes = null; a.drake = null; a.eat = .4; return; }
  a.eat = Math.min(1, (a.eat ?? .4) + .0009); // càng đánh lâu bóng càng ăn sâu: vào trận mới quá khuỷu, chừng 11 giây thì nuốt trọn tay, gân bò sang ngực
  const S = a.bong || (a.bong = { F: newClaw(), B: newClaw() }), key = (a.set()[a.an].k || [])[a.i] || [], e = key[2] || {}, off_ = ['hit', 'launch', 'down', 'lose'].includes(a.an), t = a.life; a.rakes = (a.rakes || []).filter(r => ++r.age < 13);
  for (const s of ['F', 'B']) {
    const st = S[s], hit = e.rake && e.rake.includes(s), strike = hit && a.ft <= 7, wind = !strike && !['idle', 'run', 'guard'].includes(a.an) && !off_, to = off_ ? .12 : a.pose.al < .5 ? .2 : strike ? 1.5 : wind ? 1.12 : .9 + Math.sin(t / 19 + (s === 'B' ? 2 : 0)) * .07;
    st.k += (to - st.k) * (off_ ? .16 : strike ? .5 : .11); st.c += ((strike ? (a.ft > 3 ? 1 : .1) : a.an === 'guard' ? .15 : wind ? .12 : .42 + Math.sin(t / 23) * .1) - st.c) * .4;
    st.eat = clamp(a.eat * (.55 + .45 * Math.min(1, st.k)) + Math.max(0, st.k - 1) * .16 + Math.sin(t / 27 + (s === 'B' ? 1.5 : 0)) * .025, 0, 1.06);
    const G = clawGeo(a.pose, s, st, t), z = st.at, w = [G.wr[0], G.wr[1] - a.alt]; if (z) { st.vx += ((w[0] - z[0] + (a.x - st.ax) * a.face) * 1.5 - st.vx) * .35; st.vy += ((w[1] - z[1]) * 1.5 - st.vy) * .35; } st.vx = clamp(st.vx, -13, 13); st.vy = clamp(st.vy, -13, 13); st.at = w; st.ax = a.x;
    if (hit && a.ft <= (e.at || 5)) { let r = a.rakes.find(r => r.s === s && r.id === a.an + a.i && r.age <= 6); if (!r) a.rakes.push(r = { s, id: a.an + a.i, age: 0, P: [[], [], [], []] }); r.age = 1;
      const x0 = st.px ?? a.x; for (let j = 1; j <= 5; j++) { const g_ = clawGeo(mix(before, a.pose, j / 5), s, st, t); for (let i = 0; i < 4; i++) { const v = g_.D[i].at(-1), X = lerp(x0, a.x, j / 5); r.P[i].push([X + (v[0] - SX) * a.face, GY - a.alt + v[1] - SY]); } } }
    st.px = a.x;
  }
  const b = S.B, f = S.F, k = Math.max(b.k, f.k), d = a.drake || (a.drake = { g: 0, lu: 0, vx: 0, vy: 0 }), to = clamp((a.eat - .6) / .36, 0, 1) * clamp((k - .3) * 2, 0, 1) * (a.pose.al < .5 ? 0 : 1); // rồng bóng: trúng đòn thì tan, đứng vững thì trồi lại
  d.g += (to - d.g) * (to < d.g ? .14 : .05); d.lu += (clamp((k - 1.05) / .35, 0, 1) - d.lu) * .3; d.vx += (clamp(((a.x - (d.x ?? a.x)) * a.face) * 1.6, -9, 9) - d.vx) * .2; d.vy += (clamp(((d.y ?? a.alt) - a.alt) * 1.2, -9, 9) - d.vy) * .2; d.x = a.x; d.y = a.alt;
  d.h = clamp((f.eat - .72) / .24, 0, 1);
}
function rakeDraw(a) { // bốn vệt vuốt song song, bám đúng đường đầu vuốt vừa đi qua, tan từ đuôi lên
  for (const r of a.rakes || []) { const o = clamp((r.age - 2) / 10, 0, 1), cut_ = o * o * (3 - 2 * o); for (const P of r.P) { const n = P.length; if (n < 4) continue; const i0 = Math.floor(cut_ * (n - 1));
    for (const [w, c] of [[7, '#0d0718'], [5, '#5a2ba6'], [2.6, '#c99bff'], [1.2, '#f3e8ff']]) { g.fillStyle = c; g.beginPath(); const E = []; for (let i = i0; i < n; i++) { const A = P[Math.max(0, i - 1)], B = P[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = (i - i0) / Math.max(1, n - 1 - i0), h = w * .5 * Math.sin(Math.PI * Math.min(1, u * .82 + .1)) * (1 - cut_ * .7); E.push([P[i], -(B[1] - A[1]) / l * h, (B[0] - A[0]) / l * h]); } for (const [q, x, y] of E) g.lineTo(q[0] + x, q[1] + y); for (const [q, x, y] of E.reverse()) g.lineTo(q[0] - x, q[1] - y); g.fill(); } } }
}
function clawMark(x, y, d, big) { // dấu vồ trên người trúng đòn: bốn đường cong xé chéo
  const n = big ? 4 : 3, L = big ? 58 : 36, a0 = rnd(.55, .95), D = Array.from({ length: n }, (_, i) => i - (n - 1) / 2);
  add(14, t => { const u = ease(Math.min(1, t / 4)), o = clamp((t - 5) / 9, 0, 1); for (const i of D) for (const [w, c] of [[big ? 9 : 7, '#0d0718'], [big ? 6 : 4.6, '#8b4fe0'], [big ? 3 : 2.2, '#f3e8ff']]) { g.fillStyle = c; g.beginPath(); const P = []; for (let j = 0; j <= 12; j++) { const v = lerp(o, u, j / 12) * 2 - 1, h = w * .5 * (1 - v * v) * (1 - o * .6), cx = x + d * (Math.cos(a0) * v * L + i * 11 * Math.sin(a0)), cy = y + Math.sin(a0) * v * L - i * 11 * Math.cos(a0) - (1 - v * v) * 7; P.push([cx, cy, h]); } for (const [X, Y, h] of P) g.lineTo(X + h * Math.sin(a0) * d, Y - h * Math.cos(a0)); for (const [X, Y, h] of P.reverse()) g.lineTo(X - h * Math.sin(a0) * d, Y + h * Math.cos(a0)); g.fill(); } });
}
