// Combo J của DKDZ dạng 1: chuyển động CẢ NGƯỜI, mỗi khung một hình. Tay kiếm theo đường cong ở vung.js; ở đây là hông, chân, góc xoay người, đầu, tay kia, tóc, áo, vệt chém.
// Chỉ đổi hình: chỗ đứng tính đòn (pose.x), số khung, đòn trúng, sát thương vẫn ở moves.js; hông lệch khỏi chỗ đó bao nhiêu thì ghi vào pose.lx.
//   b: mốc [khung, hông x, hông cao, XOAY, cong lưng]. x tính từ chỗ đứng, về phía trước, đơn vị pixel sân.
//      XOAY (độ): 0 như ảnh mẫu; dương: vai kiếm kéo về phía người xem, ngực quay khỏi địch (lấy đà); âm: vai kiếm đẩy ra trước, ngực quay vào địch; ±180: quay lưng ra ngoài
//   R, L: các bước của chân trước, chân sau [nhấc, đặt, tới x nào, nhấc cao mấy pixel]. Ngoài lúc bước, bàn chân đứng yên trên sàn, trừ khi với không tới thì lết theo
//   xoay: [từ, tới] khung nào người quay trọn một vòng trên không, tay và kiếm văng theo vòng tròn quanh người
const TOAN = {
  j1: { b: [[5, -6, 37, 58, 3], [8.2, -1, 36, 66, 3], [11, 14, 40, -18, -1], [13.6, 15, 47, -56, -3], [18, 13, 45, -44, -2], [23, 11.3, 43, -18, -1]], R: [[4, 10, 49, 7]], L: [[13, 18, -10, 3]] },
  j2: { b: [[2.4, 9, 48, 60, -3], [5, 22, 40, -8, 1], [7.6, 26, 33, -60, 4], [11.5, 25, 34, -56, 3], [17, 17, 40, -20, 1]], R: [[.5, 5, 62, 9]], L: [[8, 13, 0, 3]] },
  j3: { b: [[3, 11, 40, 52, 1], [6, 27, 37, -52, 2], [8.8, 20, 41, 30, 0], [12, 31, 37, -52, 2], [14.8, 23, 42, 64, -1], [18.6, 41, 33, -74, 4], [22, 40, 33, -70, 3], [29, 34, 39, -24, 1]], R: [[1.5, 5, 66, 5], [9, 11.4, 71, 4], [14.4, 18, 84, 8]], L: [[8, 11, 2, 2], [19.5, 25, 10, 3]] },
  j4: { xoay: [2.6, 10], b: [[2.6, 30, 33, 46, 3], [6, 36, 60, -130, -2], [7.4, 41, 59, -235, -2], [10, 52, 41, -378, 1], [12.6, 55, 30, -424, 5], [18, 55, 31, -420, 4], [31, 42, 40, -382, 1]], R: [[3, 10, 90, 24], [21, 27, 80, 4]], L: [[3.4, 11, 26, 22], [23, 29, 20, 3]] }
};
/* thân, đầu, tay không cầm kiếm: mốc riêng [khung, thân, đầu, bắp tay sau, cẳng tay sau]. Tay này văng ngược chiều chém để giữ thăng bằng */
const NGUOI = {
  j1: [[5, 17, -6, -40, 78], [8.2, 25, -8, -40, 78], [11, 6, -3, -74, -30], [13.6, -13, 4, -116, -84], [18, -11, 4, -106, -66], [23, -5, 2, -64, 14]],
  j2: [[2.4, -14, 4, 44, 96], [5, 9, -3, -24, 26], [7.6, 27, -9, -110, -84], [11.5, 29, -9, -116, -92], [17, 15, -5, -64, 8]],
  j3: [[3, -8, 2, 58, 104], [5.6, 19, -7, -84, -50], [8.8, -2, 0, 30, 84], [11.6, 20, -7, -86, -54], [14.8, -11, 3, 66, 112], [18.2, 30, -11, -112, -100], [22, 27, -10, -114, -98], [29, 17, -6, -62, 12]],
  j4: [[2.6, 12, -5, 20, 70], [6, 4, -4, -60, -20], [10, 14, -6, -80, -40], [12.8, 34, -12, -122, -104], [18, 33, -12, -118, -96], [31, 20, -7, -64, 10]]
};
const HOC = { L: -8, R: 8 }, DE = { L: 12, R: 13 };
/* mỗi bộ phận nặng nhẹ khác nhau: [tần số, tắt dần]. Hông đi trước, thân, đầu rồi tới tay theo sau, vượt quá đích một chút rồi mới lắng lại */
const NANG = { x: [9, .75], h: [7.5, .6], yaw: [7.5, .62], cong: [6, .5], torso: [7, .55], head: [5.5, .45], aB: [5.2, .42], fB: [4.2, .36] };
function vatLy(T, Y, v0, [hz, tat], n) { // tính trước vị trí ở từng khung: vật có khối lượng bị kéo theo mốc bằng lò xo, nhìn trước đúng bằng độ trễ của nó nên khung trúng đòn không bị lệch
  const f = track(T, Y, clamp(v0, -20, 20)), w = 2 * Math.PI * hz / 60, lead = 2 * tat / w * .8, A = [Y[0]]; let x = Y[0], v = v0; for (let t = 1; t <= n; t++) { for (let i = 1; i <= 4; i++) { const u = t - 1 + i / 4, d = f(Math.max(0, u + lead * Math.min(1, u / 2.5))); v += ((d - x) * w * w - 2 * tat * w * v) / 4; x += v / 4; } A[t] = x; } return t => { t = clamp(t, 0, n); const i = Math.min(n - 1, Math.floor(t)); return lerp(A[i], A[i + 1], t - i); };
}
const chanDang = (p, s) => { const h = HOC[s] + dir(p['t' + s], LEN['t' + s])[0]; return p['t' + s] === BIND['t' + s] && p['k' + s] === BIND['k' + s] ? s === 'L' ? -19 : 37 : h + dir(p['k' + s], LEN['k' + s])[0]; }; // bàn chân cách hông bao xa ở dáng đang có
function toanBat(a, sw, da) { // gọi ở swingStart: nối từ đúng chỗ hông, hai bàn chân, góc xoay và đà đang có
  const d = a.form === 1 && TOAN[a.an]; if (!d) return; const p = { ...IDLE, ...a.pose }, V = a.vel || {}, x0 = p.x * SPRK + (p.lx || 0), T = [0, ...d.b.map(q => da(q[0]))], n = Math.ceil(T[T.length - 1]) + 2, N = NGUOI[a.an], U = [0, ...N.map(q => da(q[0]))];
  const f = (k, i, v) => vatLy(T, [v, ...d.b.map(q => q[i])], 0, NANG[k], n), g = (k, i) => vatLy(U, [p[k] || 0, ...N.map(q => q[i])], V[k] || 0, NANG[k], n);
  sw.b = { x: f('x', 1, x0), h: f('h', 2, clamp(hipUp(p) - (p.dip || 0), 30, 50)), yaw: f('yaw', 3, p.yaw || 0), cong: f('cong', 4, p.cong || 0), xoay: d.xoay };
  ['torso', 'head', 'aB', 'fB'].forEach((k, i) => { sw.f[k] = g(k, i + 1); });
  for (const s of ['L', 'R']) sw.b[s] = { x0: p.buoc ? x0 + p.buoc[s][0] : x0 + chanDang(p, s), k: d[s].map(q => [da(q[0]), da(q[1]), q[2], q[3]]) };
}
const gon = d => ((d + 180) % 360 + 360) % 360 - 180;
function toanAt(a, sw, t, p) {
  const b = sw.b, x = b.x(t), h = Math.max(27, b.h(t)), C = { h }, Y = b.yaw(t), X = b.xoay; p.lx = x - (p.x || 0) * SPRK; p.yaw = gon(Y); p.cong = b.cong(t); p.muot = 1; p.fix = 1; // fix: motion.js đừng tự đặt lại chân hay nắn góc, ở đây khung nào cũng đã đúng dáng
  let bay = 0; if (X && t > X[0] && t < X[1] + 1.4) bay = Math.min(1, (t - X[0]) / 1.2, (X[1] + 1.4 - t) / 1.6); const Q = -Y; p.mat = 0; p.hn = 0; p.yh = p.yaw * .45; p.free = 0; p.dai = 1;
  if (X && t > X[0]) { const q = Q - 40; p.mat = q < 70 ? 0 : q < 110 ? 1 : q < 170 ? 2 : q < 205 ? 3 : q < 285 ? 4 : 0; } // mặt giữ nhìn địch lâu nhất có thể rồi mới ngoắt theo người
  if (bay > 0) { p.yh = p.yaw; p.hn = (1 - Math.abs(Math.cos(p.yaw * R))) * .8 * bay; }
  const hep = 1 - .78 * p.hn;
  for (const s of ['L', 'R']) {
    let fx = b[s].x0, up = 0; for (const [t0, t1, to, cao] of b[s].k) { if (t <= t0) break; const u = clamp((t - t0) / (t1 - t0), 0, 1), e = u * u * (3 - 2 * u); up = u < 1 ? Math.sin(Math.PI * u ** .8) * cao : 0; fx = lerp(fx, to, e); }
    fx = lerp(fx, x + (fx - x) * hep, bay); if (bay) up += (s === 'L' ? 5 : 0) * bay * p.hn;
    const hx = x + HOC[s] * hep, r = LEN['t' + s] + LEN['k' + s] - .6, dy = h - DE[s] - up, m = Math.sqrt(Math.max(1, r * r - dy * dy)); if (dy > r) up += dy - r; fx = clamp(fx, hx - m, hx + m); // với không tới: chân lết theo
    C[s] = [fx - x, up]; const [T_, K] = giaiChan(s, HOC[s] * hep, [fx - x, h - DE[s] - up]); p['t' + s] = T_; p['k' + s] = K; p['f' + s] = up * (s === 'R' ? -1.1 : 1.3);
  }
  p.buoc = C; p.flip = 1; if (bay > 0) vongKiem(p, Y, t, X, bay); return p;
}
/* tay và kiếm lúc quay: chỉ ra ngoài theo bán kính, trễ sau thân; chiếu vòng tròn nằm nghiêng lên màn hình nên có lúc ngắn lại, có lúc ra sau lưng */
function vongKiem(p, Y, t, X, w) {
  const u = clamp((t - X[0]) / (X[1] - X[0]), 0, 1), el = lerp(28, -6, u) * R, V = (az, e = el) => { const c = Math.cos(az * R), s = Math.sin(az * R); return [c * Math.cos(e), -Math.sin(e) + .3 * s * Math.cos(e)]; }, m = (k, v) => { p[k] = lerp(p[k], near360(v, p[k]), w); };
  const F = V(Y + 24 * (1 - u)), S = V(Y + 58 * (1 - u) + 6), B = V(Y + 180 + 26, .1), sF = shAt(p, 16, -29), sB = shAt(p, -17, -33), q = reach(sF, [sF[0] + F[0] * 28, sF[1] + F[1] * 28], LEN.aF, LEN.fF, Math.cos(Y * R) < 0 ? -1 : 1), z = reach(sB, [sB[0] + B[0] * 25, sB[1] + B[1] * 25], LEN.aB, LEN.fB, Math.cos(Y * R) < 0 ? 1 : -1);
  m('aF', q.a); m('fF', q.f); m('aB', z.a); m('fB', z.f); m('sa', Math.atan2(S[0], S[1]) / R); p.dai = lerp(1, clamp(Math.hypot(...S), .3, 1), w); p.zK = Math.sin((Y + 40) * R) * w; p.free = 1; p.roll = 1;
}
const giaiChan = (s, hx, c) => { if (s === 'L') { const m = plant([-hx, 0], [-c[0], c[1]], LEN.tL, LEN.kL); return [-m[0], -m[1]]; } return plant([hx, 0], c, LEN.tR, LEN.kR); }; // chân sau gập gối ra sau, chân trước gập ra trước
const vaiX = (p, x) => x * Math.cos((p.yaw || 0) * R);
/* ---------- các góc nhìn mới, dựng từ đúng pixel ảnh mẫu ---------- */
const rgb = (v, k) => (v & 0xff000000 | (v >>> 16 & 255) * k << 16 | (v >>> 8 & 255) * k << 8 | (v & 255) * k) >>> 0;
const laDa = v => { const r = v & 255, g_ = v >>> 8 & 255, b = v >>> 16 & 255; return v >>> 24 && r > 95 && r - b > 38 && r > g_; };
function thanGoc(yaw, ten = 'torso') { // thân ở góc xoay bất kỳ: vải áo cuộn quanh ống thân hình bầu dục, nửa sau là lưng áo (không có cổ hở)
  const th = Math.round(gon(yaw) / 6) * 6; if (Math.abs(th) < 7) return ten; const trang = ten === 'torso3', VAI = trang ? '#d9d5ea' : '#2b2a2c', key = ten + '@' + th; if (PIX[key]) return key; const s = PIX[ten], w = 40, d = new Uint32Array(w * s.h), a = th * R, k = Math.hypot(Math.cos(a), .66 * Math.sin(a)), at = (x, y) => s.d[y * s.w + clamp(Math.round(x), 0, s.w - 1)];
  for (let y = 0; y < s.h; y++) {
    let l = 99, r = -1; for (let x = 0; x < s.w; x++) if (at(x, y) >>> 24) { l = Math.min(l, x); r = x; } if (r < 0) continue; if (y < 12) { l = Math.max(l, 2); r = Math.min(r, 30); }
    const m = (l + r) / 2, H = (r - l) / 2, W_ = Math.max(5, H * k), c = 20 + (m - s.px) * Math.cos(a) * .6; for (let X = Math.ceil(c - W_); X <= c + W_; X++) {
      const u = clamp((X - c) / W_, -1, 1), al = Math.asin(u) + a, truoc = Math.cos(al) >= 0, e = Math.sin(al) * (H - 3); let yy = y, v = at(m + (truoc ? e : -e), yy); if (laDa(v) || !(v >>> 24)) v = laDa(v) && truoc && Math.abs(th) < 26 ? v : at(m + 9, Math.min(yy, 4) + 1) >>> 24 ? u32(VAI) : v; if (!(v >>> 24)) v = u32(VAI);
      if (trang && !truoc && !light(v)) v = u32(VAI); // lưng áo trắng không có hàng nút
      const bong = u < -.55 ? .8 : u < -.25 ? .92 : 1; d[y * w + X] = Math.abs(X - c) > W_ - 1 || y === s.h - 1 ? INK : rgb(v, bong); } }
  if (Math.abs(th) > 100) for (let y = 10; y < 34; y++) { const X = 20 + Math.round(Math.sin(a) * 8 * (th > 0 ? 1 : 1)), i = y * w + X; if (d[i] >>> 24) d[i] = rgb(d[i], .82); } // sống lưng
  PIX[key] = pix(w, s.h, 20, s.py, d); return key;
}
function dauGoc(n, ten) { n = Math.round(n || 0); // 1, 3: nghiêng ra sau, chỉ còn gò má; 2: gáy; 4: quay mặt ra sau (lật ảnh mẫu, xem kBody)
  if (!n || n === 4) return ten; const key = ten + '@' + (n === 2 ? 2 : 1); if (PIX[key]) return key; const s = PIX[ten], d = s.d.slice(), W_ = s.w, day = x => 29 + ((x * 7) % 5 > 2 ? 1 : 0) - Math.max(0, Math.abs(x - 17) - 6) * .8;
  const c0 = n === 2 ? 11 : 9; // cổ: giữa gáy
  for (let y = 13; y < s.h; y++) for (let x = 0; x < W_; x++) { const i = y * W_ + x, m = day(x); if (n !== 2 && x > 25 && y > 17 && y < 32) continue;
    if (x > 3 && x < 31 && y < m) { const v = d[(5 + (y * 5 + x * 3) % 9) * W_ + clamp(x, 7, 29)]; d[i] = y + 1 >= m || !(v >>> 24) ? INK : rgb(v, .9); } else if (y >= m) d[i] = x >= c0 && x < c0 + 10 && y < 37 ? u32(x < c0 + 2 || x > c0 + 7 ? '#8f5d38' : y < m + 2 ? '#a06f45' : '#c99460') : 0; }
  if (ten.endsWith('3')) for (let y = 31; y < s.h; y++) for (let x = c0 - 1; x < c0 + 11; x++) d[y * W_ + x] = y === 31 ? u32('#8f8aa8') : u32(x < c0 + 1 || x > c0 + 8 ? '#bdb8d2' : '#eceaf5'); // dạng 2: cổ áo trắng dựng ôm gáy
  PIX[key] = pix(W_, s.h, s.px, s.py, d); return key;
}
/* ---------- uốn mảnh: trả về chỗ lấy màu trong mảnh gốc cho điểm (x, y) tính từ điểm xoay ---------- */
const UON = [0, 0];
const beoThan = p => { const co = p.cong || 0, vat = p.vat || 0; if (Math.abs(co) + Math.abs(vat) < .3) return null; return (x, y) => { const v = clamp(-y / 40, 0, 1); let X = x - co * 4 * v * (1 - v); if (v < .28) X -= vat * (1 - v / .28); UON[0] = X; UON[1] = y; return UON; }; };
const beoToc = p => { const a = p.tocX || 0, b = p.tocY || 0; if (Math.abs(a) + Math.abs(b) < .35) return null; return (x, y) => { const w = clamp((-y - 13) / 21, 0, 1) ** 1.3, c = clamp((-x - 2) / 11, 0, 1) * .55, k = Math.max(w, c); UON[0] = x - a * k; UON[1] = y - b * k; return UON; }; };
/* tóc và vạt áo là lò xo: thân lao tới thì nằm lại phía sau, thân hãm thì hất về trước */
function loXo(a) {
  const p = a.pose, on = a.form === 1 && a.sw && a.sw.b && a.sw.an === a.an, z = a.lo || (a.lo = { x: 0, vx: 0, y: 0, vy: 0, m: 0, n: 0 }); if (a.form !== 1) return;
  const td = (p.torso || 0) * R, up = on ? p.buoc.h : hipUp({ ...IDLE, ...p }), hx = (a.x * a.face + (p.x || 0) * SPRK + (p.lx || 0)) + Math.sin(td) * 48, hy = up + Math.cos(td) * 48, q = z.p || [hx, hy], dx = clamp(hx - q[0], -9, 9), dy = clamp(hy - q[1], -9, 9); z.p = [hx, hy];
  z.vx = (z.vx - z.x * .2 - (on ? dx * .27 : 0)) * .74; z.x = clamp(z.x + z.vx, -5.5, 5.5); z.vy = (z.vy - z.y * .22 + (on ? dy * .3 : 0)) * .7; z.y = clamp(z.y + z.vy, -3, 3);
  z.n = (z.n - z.m * .25 - (on ? dx * .2 : 0)) * .72; z.m = clamp(z.m + z.n, -3.5, 3.5); p.tocX = z.x; p.tocY = z.y; p.vat = z.m;
}
/* ---------- vệt chém lưỡi liềm: đuôi nhọn, dày dần về phía lưỡi, mép ngoài là đường mũi kiếm. Khúc ở sau lưng vẽ dưới người, khúc trước mặt vẽ đè lên ---------- */
function vetLiem(a, [t0, t1], col) {
  const S = [], sw = a.sw, DAI = 62; let last = t0, px = a.x, tan = 0;
  const ve = truoc => () => { const n = S.length; if (n < 3) return; const q0 = Math.min(1, tan / 9), i0 = Math.max(n - DAI, Math.floor(n - Math.min(n, DAI) * (1 - q0 ** 1.5 * .96))), day = i => { const u = (i - i0) / Math.max(1, n - 1 - i0); return Math.min(1, (n - i0) / 24) * Math.min(1, u * 1.35) ** 1.25 * (1 - q0 * .85) * Math.min(1, (n - 1 - i) / 9 + .35 * Math.max(0, 1 - q0 * 3)); };
    const K = []; for (let i = i0; i < n; i++) { if (S[i].z > 0 !== truoc) continue; const c = K[K.length - 1]; if (c && c[1] === i - 1) c[1] = i; else K.push([Math.max(i0, i - 1), i]); } if (!K.length) return;
    lowres(q => { for (const [c, w, o] of [[col[2], .62, 0], [col[1], .44, .02], [col[0], .2, .03]]) for (const [A, B] of K) { const P = [], Q = []; for (let i = A; i <= B; i++) { const z = S[i], r = 1.03 - o, at = k => [z.h.x + (z.e.x - z.h.x) * k, z.h.y + (z.e.y - z.h.y) * k]; P.push(at(r)); Q.unshift(at(r - w * day(i))); } if (P.length > 1) poly(q, [...P, ...Q], c); } }, .95 - q0 * .25); };
  add(t1 - t0 + 12, ve(false), () => { if (a.sw === sw && a.an === sw.an && a.t > last && last < t1) { const to = Math.min(a.t, t1), N = 10; for (let i = 1; i <= N; i++) { const u = i / N, t = lerp(last, to, u), P = swingAt(a, t, { ...a.pose }), s = swordAt(a, P, lerp(px, a.x, u)); S.push({ h: s.hand, e: s.tip, z: P.zK || 0 }); } last = a.t; if (last >= t1 - 1) tan++; } else tan++; px = a.x; }, true);
  if (sw.b.xoay) add(t1 - t0 + 12, ve(true));
}
