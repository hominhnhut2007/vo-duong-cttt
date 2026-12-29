// Combo J của DKDZ dạng 1: chuyển động CẢ NGƯỜI, mỗi khung một hình. Tay kiếm vẫn theo đường cong ở vung.js; ở đây là hông, hai chân, độ vặn thân, tóc, áo, vệt chém.
// Chỉ đổi hình: chỗ đứng tính đòn (pose.x), số khung, đòn trúng, sát thương vẫn ở moves.js; hông lệch khỏi chỗ đó bao nhiêu thì ghi vào pose.lx.
//   b: mốc [khung, hông x, hông cao, vặn thân (-1 thu vai, 1 đẩy vai), cong lưng]. x tính từ chỗ đứng, về phía trước, đơn vị pixel sân
//   R, L: các bước của chân trước, chân sau [nhấc, đặt, tới x nào, nhấc cao mấy pixel]. Ngoài lúc bước, bàn chân đứng yên trên sàn (không trượt), trừ khi với không tới thì lết theo
const TOAN = {
  j1: { b: [[5, -6, 37, -1, 3], [8.2, -1, 36, -.9, 3], [11, 14, 40, .5, -1], [14.5, 15, 47, 1, -3], [18, 13, 45, .7, -2], [23, 11.3, 43, .3, -1]], R: [[4, 10, 49, 7]], L: [[13, 18, -10, 3]] },
  j2: { b: [[2.4, 9, 48, -1, -3], [5, 22, 40, .3, 1], [8, 26, 34, 1, 4], [11.5, 25, 34, 1, 3], [17, 17, 40, .4, 1]], R: [[.5, 5, 62, 9]], L: [[8, 13, 0, 3]] },
  j3: { b: [[3, 11, 40, -1, 1], [6, 27, 37, 1, 2], [8.8, 20, 41, -.8, 0], [12, 31, 37, 1, 2], [14.8, 23, 42, -1, -1], [18.6, 41, 33, 1, 4], [22, 40, 33, .9, 3], [29, 34, 39, .3, 1]], R: [[1.5, 5, 66, 5], [9, 11.4, 71, 4], [14.4, 18, 84, 8]], L: [[8, 11, 2, 2], [19.5, 25, 10, 3]] },
  j4: { b: [[3, 30, 34, -.8, 3], [6, 36, 60, -1, -4], [7.4, 41, 59, -.9, -3], [10, 52, 41, .5, 1], [12.6, 55, 30, 1, 5], [18, 55, 31, 1, 4], [31, 42, 40, .3, 1]], R: [[3.4, 10, 90, 24], [21, 27, 80, 4]], L: [[4, 11, 26, 22], [23, 29, 20, 3]] }
};
const HOC = { L: -8, R: 8 }, DE = { L: 12, R: 13 };
const chanDang = (p, s) => { const h = HOC[s] + dir(p['t' + s], LEN['t' + s])[0]; return p['t' + s] === BIND['t' + s] && p['k' + s] === BIND['k' + s] ? s === 'L' ? -19 : 37 : h + dir(p['k' + s], LEN['k' + s])[0]; }; // bàn chân cách hông bao xa ở dáng đang có
function toanBat(a, sw, da) { // gọi ở swingStart: nối từ đúng chỗ hông và hai bàn chân đang có
  const d = a.form === 1 && TOAN[a.an]; if (!d) return; const p = { ...IDLE, ...a.pose }, x0 = p.x * SPRK + (p.lx || 0), b = d.b.map(q => [da(q[0]), ...q.slice(1)]), T = [0, ...b.map(q => q[0])], f = (i, v) => track(T, [v, ...b.map(q => q[i])], 0);
  sw.b = { x: f(1, x0), h: f(2, clamp(hipUp(p) - (p.dip || 0), 30, 50)), tw: f(3, p.tw || 0), cong: f(4, p.cong || 0) };
  for (const s of ['L', 'R']) sw.b[s] = { x0: p.buoc ? x0 + p.buoc[s][0] : x0 + chanDang(p, s), k: d[s].map(q => [da(q[0]), da(q[1]), q[2], q[3]]) };
}
function toanAt(a, sw, t, p) {
  const b = sw.b, x = b.x(t), h = b.h(t), C = { h }; p.lx = x - (p.x || 0) * SPRK; p.tw = b.tw(t); p.cong = b.cong(t); p.muot = 1; p.fix = 1; // fix: motion.js đừng tự đặt lại chân hay nắn góc, ở đây khung nào cũng đã đúng dáng
 
  for (const s of ['L', 'R']) {
    let fx = b[s].x0, up = 0; for (const [t0, t1, to, cao] of b[s].k) { if (t <= t0) break; const u = clamp((t - t0) / (t1 - t0), 0, 1), e = u * u * (3 - 2 * u); up = u < 1 ? Math.sin(Math.PI * u ** .8) * cao : 0; fx = lerp(fx, to, e); }
    const hx = x + HOC[s], r = LEN['t' + s] + LEN['k' + s] - .6, dy = h - DE[s] - up, m = Math.sqrt(Math.max(1, r * r - dy * dy)); if (dy > r) up += dy - r; fx = clamp(fx, hx - m, hx + m); // với không tới: chân lết theo
    C[s] = [fx - x, up]; const [T_, K] = giaiChan(s, HOC[s], [fx - x, h - DE[s] - up]); p['t' + s] = T_; p['k' + s] = K; p['f' + s] = up * (s === 'R' ? -1.1 : 1.3);
  }
  p.buoc = C; p.flip = 1; return p;
}
const giaiChan = (s, hx, c) => { if (s === 'L') { const m = plant([-hx, 0], [-c[0], c[1]], LEN.tL, LEN.kL); return [-m[0], -m[1]]; } return plant([hx, 0], c, LEN.tR, LEN.kR); }; // chân sau gập gối ra sau, chân trước gập ra trước
/* ---------- uốn mảnh: trả về chỗ lấy màu trong mảnh gốc cho điểm (x, y) tính từ điểm xoay ---------- */
const UON = [0, 0];
const beoThan = p => { const tw = p.tw || 0, co = p.cong || 0, vat = p.vat || 0; if (Math.abs(tw) + Math.abs(co) + Math.abs(vat) < .08) return null; return (x, y) => { const v = clamp(-y / 40, 0, 1), s = 1 - .17 * Math.abs(tw) * v; let X = (x - tw * 2.5 * v - co * 4 * v * (1 - v)) / s; if (v < .28) X -= vat * (1 - v / .28); const k = clamp(X / 18, -1, 1); UON[0] = X - tw * 4.5 * v * (1 - k * k); UON[1] = y + tw * 1.6 * k * v; return UON; }; };
const vaiX = (p, x) => { const tw = p.tw || 0; return x * (1 - .17 * Math.abs(tw)) + tw * 2.5 + (x > 0 ? tw * 2 : tw * 3); };
const beoToc = p => { const a = p.tocX || 0, b = p.tocY || 0; if (Math.abs(a) + Math.abs(b) < .35) return null; return (x, y) => { const w = clamp((-y - 13) / 21, 0, 1) ** 1.3, c = clamp((-x - 2) / 11, 0, 1) * .55, k = Math.max(w, c); UON[0] = x - a * k; UON[1] = y - b * k; return UON; }; };
/* tóc và vạt áo là lò xo: thân lao tới thì nằm lại phía sau, thân hãm thì hất về trước */
function loXo(a) {
  const p = a.pose, on = a.form === 1 && a.sw && a.sw.b && a.sw.an === a.an, z = a.lo || (a.lo = { x: 0, vx: 0, y: 0, vy: 0, m: 0, n: 0 }); if (a.form !== 1) return;
  const td = (p.torso || 0) * R, up = on ? p.buoc.h : hipUp({ ...IDLE, ...p }), hx = (a.x * a.face + (p.x || 0) * SPRK + (p.lx || 0)) + Math.sin(td) * 48, hy = up + Math.cos(td) * 48, q = z.p || [hx, hy], dx = clamp(hx - q[0], -9, 9), dy = clamp(hy - q[1], -9, 9); z.p = [hx, hy];
  z.vx = (z.vx - z.x * .2 - (on ? dx * .27 : 0)) * .74; z.x = clamp(z.x + z.vx, -5.5, 5.5); z.vy = (z.vy - z.y * .22 + (on ? dy * .3 : 0)) * .7; z.y = clamp(z.y + z.vy, -3, 3);
  z.n = (z.n - z.m * .25 - (on ? dx * .2 : 0)) * .72; z.m = clamp(z.m + z.n, -3.5, 3.5); p.tocX = z.x; p.tocY = z.y; p.vat = z.m;
}
/* ---------- vệt chém lưỡi liềm: đầu nhọn ở chỗ kiếm vừa rời đi, dày dần về phía lưỡi, mép ngoài là đường mũi kiếm ---------- */
function vetLiem(a, [t0, t1], col) {
  const S = [], sw = a.sw; let last = t0, px = a.x, tan = 0;
  add(t1 - t0 + 12, () => { const n = S.length; if (n < 3) return; const q0 = Math.min(1, tan / 9), i0 = Math.floor(n * q0 ** 1.5 * .96); lowres(q => { for (const [c, w, o] of [[col[2], .62, 0], [col[1], .44, .02], [col[0], .2, .03]]) { const P = [], Q = []; for (let i = i0; i < n; i++) { const z = S[i], u = (i - i0) / Math.max(1, n - 1 - i0), day = w * Math.min(1, n / 24) * Math.min(1, u * 1.35) ** 1.25 * (1 - q0 * .85) * Math.min(1, (n - 1 - i) / 9 + .35 * Math.max(0, 1 - q0 * 3)), r = 1.03 - o, at = k => [z.h.x + (z.e.x - z.h.x) * k, z.h.y + (z.e.y - z.h.y) * k]; P.push(at(r)); Q.unshift(at(r - day)); } if (P.length > 1) poly(q, [...P, ...Q], c); } }, .95 - q0 * .25); },
    () => { if (a.sw === sw && a.an === sw.an && a.t > last && last < t1) { const to = Math.min(a.t, t1), N = 9; for (let i = 1; i <= N; i++) { const u = i / N, t = lerp(last, to, u), s = swordAt(a, swingAt(a, t, { ...a.pose }), lerp(px, a.x, u)); S.push({ h: s.hand, e: s.tip }); } last = a.t; if (last >= t1 - 1) tan++; } else tan++; px = a.x; }, true);
}
