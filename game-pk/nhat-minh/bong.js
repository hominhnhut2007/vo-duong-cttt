/* Long Trảo của Côn dạng 2: không phải găng. Bóng tối rỉ ra từ cẳng tay, quấn thành sợi, nuốt bàn tay rồi mới mọc thành vuốt rồng.
 * Mỗi khung dựng lại từ đầu bằng trường độ dày: từng khối bóng cộng vào nhau, chỗ nào đủ dày thì đặc, mép thì phát sáng tím.
 * k: bóng đã tụ được bao nhiêu (0 tan hết còn khói, 1 thành vuốt, hơn 1 là lúc vồ). c: độ co của các ngón. */
const B_D = new Float32Array(LOW_W * LOW_H), B_U = new Float32Array(LOW_W * LOW_H), B_CV = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = LOW_W; c.height = LOW_H; return c; });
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
/* tia sét tím bò quanh cánh tay và mu vuốt: mỗi tia sống vài khung, giật sang dáng khác rồi tắt, chỗ khác lại loé */
function tiaSet(q, onArm_, G, st, t, seed) {
  const dot = (x, y, w, c) => { q.fillStyle = c; q.fillRect(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w); }, wild = st.k > 1.1;
  for (let i = 0; i < 4; i++) { if (st.lite && (i === 1 || i === 2)) continue; const per = 26 + i * 7, T = t + i * 11 + seed, n = Math.floor(T / per), age = T % per, live = wild ? 20 : 13; if (age > live) continue; const f = n * 13 + i * 5 + seed, jig = f + (age >> 2) * 31, a = h2(f, 1), side_ = h2(f, 2) > .5 ? 1 : -1, P = []; // jig: đổi dáng mỗi 4 khung
    if (i === 3) { const D = G.D[Math.floor(a * 3)], b = plus(G.wr, dir(G.f, -7)); for (let j = 0; j <= 6; j++) { const v = j / 6, c = mixP(b, D[2], v); P.push([c[0] + (h2(jig, j) - .5) * 7, c[1] - 5 - Math.sin(v * 3.1) * 4 + (h2(jig, j + 9) - .5) * 7]); } } // vắt từ cổ tay sang mu vuốt
    else { const s0 = .2 + a * .22, L = .5 + h2(f, 3) * .25; for (let j = 0; j <= 5; j++) { const v = j / 5; P.push(onArm_(s0 + L * v, side_ * (Math.sin(v * 3.1) * (i === 0 ? 10 : 4) - 2) + (h2(jig, j) - .5) * 5)); } } // vòng ra ngoài cánh tay rồi chui lại vào
    const m = Math.ceil(P.length * clamp((age + 1) / 3, 0, 1)), line = (A, w, c) => { for (let j = 0; j + 1 < A.length; j++) { const [x, y] = A[j], [X, Y] = A[j + 1], z = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)))); for (let e = 0; e <= z; e++) dot(lerp(x, X, e / z), lerp(y, Y, e / z), w, c); } }, Q = P.slice(0, m), k = Q[Q.length >> 1], fork = [k, plus(k, [(h2(jig, 21) - .5) * 9, -3 - h2(jig, 22) * 4]), plus(k, [(h2(jig, 23) - .5) * 14, -6 - h2(jig, 24) * 5])], dim = age > live - 4;
    { const Z = new Set(); q.fillStyle = 'rgba(150,70,255,.34)'; for (let j = 0; j + 1 < Q.length; j++) for (let e = 0; e <= 8; e++) { const x = Math.round(lerp(Q[j][0], Q[j + 1][0], e / 8)), y = Math.round(lerp(Q[j][1], Q[j + 1][1], e / 8)); for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (!Z.has(Y * 999 + X)) { Z.add(Y * 999 + X); q.fillRect(X, Y, 1, 1); } } } if (Q.length > 4) line(fork, 1, '#a45cff'); line(Q, 1, dim ? '#a45cff' : '#efb4ff'); if (!dim) for (let j = 1; j < Q.length; j += 3) dot(...Q[j], 1, '#ffffff'); }
}
function drawClaw(slot, p, side, st, t) { // trả về canvas cùng khung với thân người
  const G = clawGeo(p, side, st, t), k = st.k, cv = B_CV[slot], q = cv.getContext('2d'); if (st.box && cv.box) q.clearRect(...cv.box); else q.clearRect(0, 0, LOW_W, LOW_H);
  B_D.fill(-9); BBX = [LOW_W, LOW_H, 0, 0]; const ph = side === 'B' ? 2.1 : 0, fw = dir(G.f, 1), nx = [-fw[1], fw[0]], len = Math.hypot(G.wr[0] - G.el[0], G.wr[1] - G.el[1]), on = clamp(k * 1.6, 0, 1), sq_ = clamp((k - .28) / .5, 0, 1);
  // 1. bóng bám trên cánh tay: chỗ đã bị ăn thì sủi lên, mép ăn thì thò vòi gặm tiếp về phía vai
  const f0 = frontOf(st.eat ?? .4), a1 = Math.hypot(G.el[0] - G.sh[0], G.el[1] - G.sh[1]) || 1, TT = a1 + len, onArm_ = (s, w) => { const l = s * TT, A = l < a1 ? G.sh : G.el, m = l < a1 ? l : l - a1, D = l < a1 ? [(G.el[0] - G.sh[0]) / a1, (G.el[1] - G.sh[1]) / a1] : fw; return [A[0] + D[0] * m - D[1] * w, A[1] + D[1] * m + D[0] * w]; }; const st0 = Math.max(f0, -.02);
  const ca = st.lite; if (!ca) for (let i = 0; i < 12; i++) { const s = lerp(st0 + .1, 1.02, (i * .618) % 1), b = Math.max(0, Math.sin(t * .09 + i * 2.3)); blob(...onArm_(s, (i % 2 ? 1 : -1) * (3.6 + b * 1.3)), (1 + b * 1.7) * on, .12); }
  if (!ca) for (let i = 0; i < 4; i++) { const reach_ = .1 + .13 * (.5 + .5 * Math.sin(t * .045 + i * 1.9 + ph)), P = []; for (let j = 0; j <= 8; j++) { const v = j / 8; P.push(onArm_(st0 + .1 - v * reach_, (i - 1.5) * 2.1 + Math.sin(v * 5 + i * 2 - t * .07) * 1.6)); } limb(P, 1.5 * on, .3, -.2, -.3); }
  // tro: da bị ăn bong ra thành vảy, bay lên
  for (let i = 0; i < 10; i++) { const u = (t * (.011 + i % 4 * .003) + i * .293) % 1, b = onArm_(st0 + ((i * .37) % .4), ((i * 5) % 9) - 4), z = 1.5 * (1 - u) * on; blob(b[0] - st.vx * u * 1.6 + Math.sin(u * 7 + i) * 3 * u, b[1] - u * (12 + i % 3 * 6), z, i % 3 ? -.4 : -2.2); }
  // 2. khói bị kéo ngược lại phía sau: theo quán tính của tay, rồi bốc lên
  const calm = side === 'F' ? .25 : 1, rx = -st.vx * 1.1 - fw[0] * 9 * calm, ry = -st.vy * 1.1 - fw[1] * 5; for (let i = 0; i < 11; i++) { if (ca && i % 3) continue; // mỗi sợi: phình ở giữa, uốn lượn như khói, bay ngược hướng tay rồi bốc lên
    const u = (t * (.013 + i % 3 * .004) + i * .381) % 1, s0 = lerp(ca ? .5 : st0 + .12, 1.18, (i * .37) % 1), b = onArm_(s0, 0), P = [], L = (side === 'F' ? .72 : 1) * (14 + (i % 4) * 5) * Math.sin(Math.PI * (.2 + u * .7)), glow = i % 4 === 1, w = (glow ? 1.3 : 3) * (1 - u * .45) * on; if (L < 5) continue;
    for (let j = 0; j <= 14; j++) { const v = j / 14, m = Math.sin(v * 6.6 - t * .15 + i * 2.1) * 5.2 * v ** .8; P.push([b[0] + rx * (v + v * v * .9) + m, b[1] + ry * v * 1.4 - v * L + Math.cos(v * 5 - t * .12 + i) * 1.8 * v]); }
    P.forEach((q, j) => { if (side === 'F' && q[1] < G.sh[1] + 2 && q[0] < G.sh[0] + 12) return; const v = j / 14, r0 = w * Math.sin(Math.PI * (.22 + v * .78)) ** .8, u_ = glow ? -2 - v : -.5 - v * .5; blob(q[0], q[1], r0, u_); const z = P[j + 1]; if (z) blob((q[0] + z[0]) / 2, (q[1] + z[1]) / 2, r0, u_); }); }
  // chỗ đã bị ăn hẳn: cánh tay chỉ còn là một khối bóng gồ ghề, dày dần về cổ tay
  if (!ca) { const s0 = clamp(st0 + .3, .02, 1), n = 12; for (let i = 0; i <= n; i++) { const v = i / n, s = lerp(s0, 1, v), wob = Math.sin(i * 1.9 + t * .1 + ph); blob(...onArm_(s, wob * .9), (Math.min(1, v * 4 + .15) * 3.5 + v * .7 + Math.sin(i * 2.7 - t * .13) * .55) * on, .1); } }
  if (on > .4) for (let i = 0; i < 7; i++) { const u = (t * .021 + i * .143 + ph) % 1, a = i / 7 * 6.283 + ph, r = 7 + (i % 3) * 2.5, b = [G.palm[0] + Math.cos(a) * r * 1.1, G.palm[1] + Math.sin(a) * r], h = (9 + i % 3 * 5) * Math.sin(u * 3.1416) * Math.min(1.3, k), P = []; for (let j = 0; j <= 6; j++) { const v = j / 6; P.push([b[0] + Math.sin(v * 4 + t / 6 + i * 2) * 2.6 * v - st.vx * .8 * v * v, b[1] - h * v - st.vy * .5 * v]); } if (h > 2) limb(P, 1.9, .3, -2.7, -2.9); } // lửa tím bao quanh bàn tay
  // 3. bóng nuốt bàn tay
  if (on > .3 && !ca) { const w = Math.sin(t * .23 + ph) * .5; blob(G.wr[0], G.wr[1], 3.6 * on + w, .1); blob(...plus(G.wr, dir(G.f, 3)), 5.1 * on - w, .12); blob(...plus(G.palm, dir(G.f, 1.5)), 5.6 * on, .15); }
  // 4. các ngón mọc ra: chưa tụ đủ thì chỉ là chỏm bóng, đủ thì thành khớp rồi thành vuốt cong
  if (sq_ > .05 && !ca) G.D.forEach((P, i) => { const n = P.length - 1, m = sq_ * n, Q = [P[0]]; for (let j = 1; j <= n; j++) { if (j <= m) Q.push(P[j]); else { Q.push(mixP(P[j - 1], P[j], m - j + 1)); break; } } const g_ = .85 + k * .3; const tn = Q.length > n - 1 && m > n - 1.6 ? n - 2 : Q.length - 1, A = Q.slice(0, tn + 1), Z = Q.slice(tn); limb(A, 3.3 * g_, 2.3 * g_, .2, .5); if (Z.length > 1) limb(Z, 2.7 * g_, .25, .62, 1); if (m > 1.2) blob(P[1][0], P[1][1], 3.1 * g_, .42); if (m > 2.2 && n > 3) blob(P[2][0], P[2][1], 2.7 * g_, .55); });
  // 5. tô: lõi đen, gân tím chạy trong bóng, mép sáng, đầu vuốt trắng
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
  q.putImageData(im, x0, y0); cv.box = [x0 - 14, y0 - 14, w + 28, h + 28]; st.box = 1; if (on > .5) tiaSet(q, onArm_, G, st, t, side === 'B' ? 50 : 0); return cv;
}
const newClaw = (k = 0) => ({ k, c: .4, vx: 0, vy: 0, at: null, rake: 0 });
function bongStep(a, before) { // mỗi khung: bóng tụ hay tan, tay kéo khói theo, vồ thì để lại vệt năm vuốt
  if (a.form !== 2) { a.bong = null; a.rakes = null; return; }
  a.vX = lerp(a.vX || 0, (a.x - (a.oX ?? a.x)) * a.face * 1.4, .25); a.oX = a.x; a.vY = lerp(a.vY || 0, ((a.oY ?? a.alt) - a.alt) * .9, .25); a.oY = a.alt; a.eat = 1.06; // thân đã là bóng cả
  const S = a.bong || (a.bong = { F: newClaw(), B: newClaw() }), key = (a.set()[a.an].k || [])[a.i] || [], e = key[2] || {}, off_ = ['hit', 'launch', 'down', 'lose'].includes(a.an), t = a.life; a.rakes = (a.rakes || []).filter(r => ++r.age < 13);
  for (const s of ['F', 'B']) {
    const st = S[s], hit = e.rake && e.rake.includes(s), strike = hit && a.ft <= 7, wind = !strike && !['idle', 'run', 'guard'].includes(a.an) && !off_, to = off_ ? .12 : a.pose.al < .5 ? .2 : strike ? 1.5 : wind ? 1.12 : .9 + Math.sin(t / 19 + (s === 'B' ? 2 : 0)) * .07;
    st.k += (to - st.k) * (off_ ? .16 : strike ? .5 : .11); st.c += ((strike ? (a.ft > 3 ? 1 : .1) : a.an === 'guard' ? .15 : wind ? .12 : .42 + Math.sin(t / 23) * .1) - st.c) * .4;
    st.lite = 1; st.eat = clamp(a.eat + Math.max(0, st.k - 1) * .16 + Math.sin(t / 27 + (s === 'B' ? 1.5 : 0)) * .025, 0, 1.06);
    const G = clawGeo(a.show, s, st, t), z = st.at, w = [G.wr[0], G.wr[1] - a.alt]; if (z) { st.vx += ((w[0] - z[0] + (a.x - st.ax) * a.face) * 1.5 - st.vx) * .35; st.vy += ((w[1] - z[1]) * 1.5 - st.vy) * .35; } st.vx = clamp(st.vx, -13, 13); st.vy = clamp(st.vy, -13, 13); st.at = w; st.ax = a.x;
    if (hit && a.ft <= (e.at || 5)) { let r = a.rakes.find(r => r.s === s && r.id === a.an + a.i && r.age <= 6); if (!r) a.rakes.push(r = { s, id: a.an + a.i, age: 0, P: [[], [], [], []] }); r.age = 1;
      const x0 = st.px ?? a.x; for (let j = 1; j <= 5; j++) { const g_ = clawGeo(mix(before, a.show, j / 5), s, st, t); for (let i = 0; i < 4; i++) { const v = g_.D[i].at(-1), X = lerp(x0, a.x, j / 5); r.P[i].push([X + (v[0] - SX) * a.face, GY - a.alt + v[1] - SY]); } } }
    st.px = a.x;
  }
}
function rakeDraw(a) { // bốn vệt vuốt song song, bám đúng đường đầu vuốt vừa đi qua, tan từ đuôi lên
  for (const r of a.rakes || []) { const o = clamp((r.age - 2) / 10, 0, 1), cut_ = o * o * (3 - 2 * o); for (const P of r.P) { const n = P.length; if (n < 4) continue; const i0 = Math.floor(cut_ * (n - 1));
    for (const [w, c] of [[7, '#0d0718'], [5, '#5a2ba6'], [2.6, '#c99bff'], [1.2, '#f3e8ff']]) { g.fillStyle = c; g.beginPath(); const E = []; for (let i = i0; i < n; i++) { const A = P[Math.max(0, i - 1)], B = P[Math.min(n - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = (i - i0) / Math.max(1, n - 1 - i0), h = w * .5 * Math.sin(Math.PI * Math.min(1, u * .82 + .1)) * (1 - cut_ * .7); E.push([P[i], -(B[1] - A[1]) / l * h, (B[0] - A[0]) / l * h]); } for (const [q, x, y] of E) g.lineTo(q[0] + x, q[1] + y); for (const [q, x, y] of E.reverse()) g.lineTo(q[0] - x, q[1] - y); g.fill(); } } }
}
function clawMark(x, y, d, big) { // dấu vồ trên người trúng đòn: bốn đường cong xé chéo
  const n = big ? 4 : 3, L = big ? 58 : 36, a0 = rnd(.55, .95), D = Array.from({ length: n }, (_, i) => i - (n - 1) / 2);
  add(14, t => { const u = ease(Math.min(1, t / 4)), o = clamp((t - 5) / 9, 0, 1); for (const i of D) for (const [w, c] of [[big ? 9 : 7, '#0d0718'], [big ? 6 : 4.6, '#8b4fe0'], [big ? 3 : 2.2, '#f3e8ff']]) { g.fillStyle = c; g.beginPath(); const P = []; for (let j = 0; j <= 12; j++) { const v = lerp(o, u, j / 12) * 2 - 1, h = w * .5 * (1 - v * v) * (1 - o * .6), cx = x + d * (Math.cos(a0) * v * L + i * 11 * Math.sin(a0)), cy = y + Math.sin(a0) * v * L - i * 11 * Math.cos(a0) - (1 - v * v) * 7; P.push([cx, cy, h]); } for (const [X, Y, h] of P) g.lineTo(X + h * Math.sin(a0) * d, Y - h * Math.cos(a0)); for (const [X, Y, h] of P.reverse()) g.lineTo(X - h * Math.sin(a0) * d, Y + h * Math.cos(a0)); g.fill(); } });
}
