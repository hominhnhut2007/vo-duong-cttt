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
function drawClaw(slot, p, side, st, t) { // trả về canvas cùng khung với thân người
  const G = clawGeo(p, side, st, t), k = st.k, cv = B_CV[slot], q = cv.getContext('2d'); if (st.box && cv.box) q.clearRect(...cv.box); else q.clearRect(0, 0, LOW_W, LOW_H);
  B_D.fill(-9); BBX = [LOW_W, LOW_H, 0, 0]; const ph = side === 'B' ? 2.1 : 0, fw = dir(G.f, 1), nx = [-fw[1], fw[0]], len = Math.hypot(G.wr[0] - G.el[0], G.wr[1] - G.el[1]), on = clamp(k * 1.6, 0, 1), sq_ = clamp((k - .28) / .5, 0, 1);
  // 1. sợi bóng quấn quanh cẳng tay: gần khuỷu còn lộ da, càng về cổ tay càng dày. Chân sợi bò lên bò xuống nên không bao giờ thành một vòng cổ găng
  for (let i = 0; i < 5; i++) { const from = -.22 + .27 * (i % 3) + .16 * Math.sin(t / 15 + i * 2.2 + ph), P = []; for (let j = 0; j <= 9; j++) { const u = lerp(from, 1.05, j / 9), w = Math.sin(u * 5.2 + i * 1.257 - t * .11 + ph) * (5.4 - u * 1.4); P.push([G.el[0] + fw[0] * len * u + nx[0] * w, G.el[1] + fw[1] * len * u + nx[1] * w]); } limb(P.slice(0, 6), .3, 1.15 * on, -.3, -.2); limb(P.slice(5), 1.15 * on, 2.6 * on, -.2, -.1); }
  // 2. khói bị kéo ngược lại phía sau: theo quán tính của tay, rồi bốc lên
  const rx = -st.vx * 1.1 - fw[0] * 9, ry = -st.vy * 1.1 - fw[1] * 5; for (let i = 0; i < 8; i++) { // mỗi sợi: phình ở giữa, uốn lượn như khói, bay ngược hướng tay rồi bốc lên
    const u = (t * (.013 + i % 3 * .004) + i * .381) % 1, s0 = lerp(.45, 1.45, (i * .37) % 1), b = [G.el[0] + fw[0] * len * s0, G.el[1] + fw[1] * len * s0], P = [], L = (14 + (i % 4) * 5) * Math.sin(Math.PI * (.2 + u * .7)), w = (i % 3 ? 2 : 3.4) * (1 - u * .45) * on, glow = i % 3 !== 0; if (L < 5) continue;
    for (let j = 0; j <= 14; j++) { const v = j / 14, m = Math.sin(v * 6.6 - t * .15 + i * 2.1) * 5.2 * v ** .8; P.push([b[0] + rx * (v + v * v * .9) + m, b[1] + ry * v * 1.4 - v * L + Math.cos(v * 5 - t * .12 + i) * 1.8 * v]); }
    P.forEach((q, j) => { const v = j / 14, r0 = w * Math.sin(Math.PI * (.22 + v * .78)) ** .8, u_ = glow ? -2 - v : -.5 - v * .5; blob(q[0], q[1], r0, u_); const z = P[j + 1]; if (z) blob((q[0] + z[0]) / 2, (q[1] + z[1]) / 2, r0, u_); }); }
  // 3. bóng nuốt bàn tay
  if (on > .3) { const w = Math.sin(t * .23 + ph) * .5; blob(G.wr[0], G.wr[1], 3.6 * on + w, .1); blob(...plus(G.wr, dir(G.f, 3)), 5.1 * on - w, .12); blob(...plus(G.palm, dir(G.f, 1.5)), 5.6 * on, .15); }
  // 4. các ngón mọc ra: chưa tụ đủ thì chỉ là chỏm bóng, đủ thì thành khớp rồi thành vuốt cong
  if (sq_ > .05) G.D.forEach((P, i) => { const n = P.length - 1, m = sq_ * n, Q = [P[0]]; for (let j = 1; j <= n; j++) { if (j <= m) Q.push(P[j]); else { Q.push(mixP(P[j - 1], P[j], m - j + 1)); break; } } const g_ = .85 + k * .3; const tn = Q.length > n - 1 && m > n - 1.6 ? n - 2 : Q.length - 1, A = Q.slice(0, tn + 1), Z = Q.slice(tn); limb(A, 3.3 * g_, 2.3 * g_, .2, .5); if (Z.length > 1) limb(Z, 2.7 * g_, .25, .62, 1); if (m > 1.2) blob(P[1][0], P[1][1], 3.1 * g_, .42); if (m > 2.2 && n > 3) blob(P[2][0], P[2][1], 2.7 * g_, .55); });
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
  q.putImageData(im, x0, y0); cv.box = [x0, y0, w, h]; st.box = 1; return cv;
}
const newClaw = (k = 0) => ({ k, c: .4, vx: 0, vy: 0, at: null, rake: 0 });
function bongStep(a, before) { // mỗi khung: bóng tụ hay tan, tay kéo khói theo, vồ thì để lại vệt năm vuốt
  if (a.form !== 2) { a.bong = null; a.rakes = null; return; }
  const S = a.bong || (a.bong = { F: newClaw(), B: newClaw() }), key = (a.set()[a.an].k || [])[a.i] || [], e = key[2] || {}, off_ = ['hit', 'launch', 'down', 'lose'].includes(a.an), t = a.life; a.rakes = (a.rakes || []).filter(r => ++r.age < 13);
  for (const s of ['F', 'B']) {
    const st = S[s], hit = e.rake && e.rake.includes(s), strike = hit && a.ft <= 7, wind = !strike && !['idle', 'run', 'guard'].includes(a.an) && !off_, to = off_ ? .12 : a.pose.al < .5 ? .2 : strike ? 1.5 : wind ? 1.12 : .9 + Math.sin(t / 19 + (s === 'B' ? 2 : 0)) * .07;
    st.k += (to - st.k) * (off_ ? .16 : strike ? .5 : .11); st.c += ((strike ? (a.ft > 3 ? 1 : .1) : a.an === 'guard' ? .15 : wind ? .12 : .42 + Math.sin(t / 23) * .1) - st.c) * .4;
    const G = clawGeo(a.pose, s, st, t), z = st.at, w = [G.wr[0], G.wr[1] - a.alt]; if (z) { st.vx += ((w[0] - z[0] + (a.x - st.ax) * a.face) * 1.5 - st.vx) * .35; st.vy += ((w[1] - z[1]) * 1.5 - st.vy) * .35; } st.vx = clamp(st.vx, -13, 13); st.vy = clamp(st.vy, -13, 13); st.at = w; st.ax = a.x;
    if (hit && a.ft <= (e.at || 5)) { let r = a.rakes.find(r => r.s === s && r.id === a.an + a.i && r.age <= 6); if (!r) a.rakes.push(r = { s, id: a.an + a.i, age: 0, P: [[], [], [], []] }); r.age = 1;
      const x0 = st.px ?? a.x; for (let j = 1; j <= 5; j++) { const g_ = clawGeo(mix(before, a.pose, j / 5), s, st, t); for (let i = 0; i < 4; i++) { const v = g_.D[i].at(-1), X = lerp(x0, a.x, j / 5); r.P[i].push([X + (v[0] - SX) * a.face, GY - a.alt + v[1] - SY]); } } }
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
