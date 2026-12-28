// Cảnh biến hình sang dạng 2: cắm kiếm, sóng xung kích, vòng tím siết quanh người, tắt đèn, DEEKAY hù thẳng vào màn hình, ngoạm, bung ra dạng 2. Tuyệt kỹ S+I nằm ở luc.js.
const LILA = ['#ffffff', '#e2c8ff', '#b57bff', '#7d45d8', '#43207f', '#1c0d38'];
/* tia chớp gãy khúc, vẽ bằng nét pixel; s: số để đổi hình */
function zap(q, x0, y0, x1, y1, s, w = 4, amp = 16) {
  const n = 7, P = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; for (let i = 1; i < n; i++) { const u = i / n, k = (noise(s * 7.3 + i) - .5) * 2 * amp; P.push([x0 + dx * u - dy / L * k, y0 + dy * u + dx / L * k]); } P.push([x1, y1]);
  for (const [c, k] of [[LILA[3], w + 4], [LILA[2], w], [LILA[0], Math.max(1, w * .4)]]) { q.strokeStyle = c; q.lineWidth = k; q.lineJoin = 'miter'; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); }
}
/* lốc khói: nhiều vạt cong nhọn hai đầu quay quanh trục đứng, vạt nào ở nửa sau thì vẽ trước người, nửa trước vẽ đè lên người */
function vortex(q, cx, base, h, t, k, front) {
  for (let b = 0; b < 26; b++) { const n1 = noise(b), n2 = noise(b + 31), n3 = noise(b + 67), v = (n1 + t * .0035 * (1 + n2)) % 1, y0 = base - 4 - v * h, R0 = (62 + Math.sin(v * 2.9 + .3) * 78 + (n2 - .5) * 44) * k, a0 = b * 2.4 + t * (.13 + n3 * .07), len = 1.1 + n2 * 1.7, wmax = (9 + n3 * 17) * k * Math.sin(Math.min(1, v * 6 + .15) * 1.57);
    if (Math.sin(a0 + len / 2) > 0 !== front) continue; const pt = (u, o) => { const a = a0 + u * len, r = R0 * (1 + (u - .5) * .22) - o * .35; return [cx + Math.cos(a) * r, y0 + Math.sin(a) * R0 * .27 - u * 20 + Math.sin(u * 7 + b + t / 6) * 3 + o]; };
    for (const [c, s, d] of [[LILA[5], 1.35, 1], [LILA[4], 1, 1], [LILA[3], .72, -.12], [LILA[2], .4, -.3], [LILA[1], .16, -.42]]) { if (n1 < .3 && c === LILA[1]) continue; const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, w = wmax * s * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.5)), .8); P.push(pt(u, wmax * d * .4 * (d < 1 ? 1 : 0) - w / 2)); } for (let i = 14; i >= 0; i--) { const u = i / 14, w = wmax * s * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.5)), .8); P.push(pt(u, wmax * d * .4 * (d < 1 ? 1 : 0) + w / 2)); } poly(q, P, c); } }
}
/* mặt đất nứt toác quanh chân: k 0..1 */
function broken(q, x, y, k, S) {
  if (k <= 0) return; q.fillStyle = '#3b3548'; q.beginPath(); q.ellipse(x, y + 3, 118 * S * k, 21 * S * k, 0, 0, 6.284); q.fill(); q.fillStyle = '#57506a'; q.beginPath(); q.ellipse(x, y, 112 * S * k, 18 * S * k, 0, 0, 6.284); q.fill();
  for (let i = 0; i < 15; i++) { const a = i * .419 + noise(i) * .3; let px = x, py = y; for (let j = 1; j <= 4; j++) { const r = 29 * j * S * k, b = a + (noise(i * 5 + j) - .5) * .5, nx = x + Math.cos(b) * r, ny = y + Math.sin(b) * r * .17; q.strokeStyle = '#120c1e'; q.lineWidth = 5 - j; q.beginPath(); q.moveTo(px, py); q.lineTo(nx, ny); q.stroke(); if (j < 3) { q.strokeStyle = LILA[2]; q.lineWidth = 1.6; q.stroke(); } px = nx; py = ny; } }
}
function rockAt(q, x, y, s, a) { const P = [0, 1, 2, 3, 4].map(i => { const b = a + i * 1.257, r = s * (.75 + noise(i + s) * .5); return [x + Math.cos(b) * r, y + Math.sin(b) * r]; }); q.fillStyle = '#1a1424'; q.beginPath(); P.forEach(([u, v], i) => i ? q.lineTo(u + (u - x) * .22, v + (v - y) * .22) : q.moveTo(u + (u - x) * .22, v + (v - y) * .22)); q.fill(); poly(q, P, '#6d6458'); poly(q, [P[3], P[4], P[0], [x, y]], '#a1957f'); }
const figure = (pose, form, x, y, f, k) => stamp(pose, form, x, y, f, k * SPRK); // k: mấy điểm màn hình cho một pixel của người
const ember = (q, x, y, t, n, w, h) => { for (let i = 0; i < n; i++) { const age = (t * (.012 + noise(i) * .014) + noise(i + 40)) % 1, z = age < .5 ? 5 : 3; q.fillStyle = LILA[1 + Math.min(3, age * 4 | 0)]; q.fillRect(Math.round(x + (noise(i + 80) - .5) * w + Math.sin(t / 14 + i) * 8), Math.round(y - age * h), z, z); } };

/* ---------- biến hình ---------- */
/* phông cảnh: trời tím chuyển bậc, trăng lớn có quầng, mây trôi, hai lớp phố, sàn bóng soi trăng. m: độ dữ 0..1 */
function scenery(q, t, m, mx = 400, my = 170, mr = 104) {
  const S = ['#120d22', '#181130', '#20153f', '#2a1a50', '#382163', '#4a2a78']; for (let i = 0; i < 6; i++) { q.fillStyle = S[i]; q.fillRect(-40, -40 + i * 64 + (i ? 40 : 0), W + 80, i ? 66 : 106); } for (let i = 1; i < 6; i++) { q.fillStyle = S[i]; for (let x = i % 2 * 8; x < W; x += 16) q.fillRect(x, i * 64 - 8, 8, 8); }
  for (let i = 0; i < 40; i++) { if ((t / 9 + i * 3 | 0) % 11 < 2) continue; q.fillStyle = i % 4 ? '#7a5cb8' : '#e2c8ff'; const z = i % 5 ? 2 : 4; q.fillRect(noise(i) * W | 0, noise(i + 50) * 210 | 0, z, z); }
  for (const [k, col] of [[1.5, '#33205c'], [1.27, '#4b2f86'], [1.1, '#7a53c4'], [1, '#e9dcff']]) { q.fillStyle = col; q.beginPath(); q.arc(mx, my, mr * k + (k > 1 ? Math.sin(t / 9 + k * 5) * 3 * (1 + m) : 0), 0, 6.284); q.fill(); } q.fillStyle = '#cdb5f2'; for (const [a, b, z] of [[-.4, -.3, .2], [.3, .1, .26], [-.1, .5, .15], [.5, -.42, .1], [-.55, .2, .11]]) { q.beginPath(); q.arc(mx + a * mr, my + b * mr, z * mr, 0, 6.284); q.fill(); }
  for (let i = 0; i < 9; i++) { const w = 150 + noise(i) * 190, x = ((noise(i + 5) * 1200 + t * (.5 + noise(i + 9)) * (1 + m * 5)) % 1200) - 260, y = 60 + i * 27; for (const [d, col] of [[0, '#2a1a4e'], [-5, '#43297a']]) { q.fillStyle = col; for (let j = 0; j < 7; j++) { const s = Math.sin((j + .5) / 7 * 3.14); q.fillRect(x + j / 7 * w | 0, (y + d - s * (12 + noise(i * 7 + j) * 12)) | 0, (w / 7 + 2) | 0, (s * (15 + d)) | 0); } } }
  for (const [n, h, col, lit] of [[17, 120, '#1b1236', '#5a3f98'], [12, 84, '#0f0a20', '#a77df0']]) for (let i = 0; i <= n; i++) { const w = W / n, H1 = h * (.55 + noise(i * 3 + n) * .75), x = i * w - w / 2; q.fillStyle = col; q.fillRect(x | 0, 336 - H1 | 0, w + 1 | 0, H1 + 2); if (i % 4 === 1) q.fillRect(x + w / 2 | 0, 336 - H1 - 24 | 0, 4, 24); q.fillStyle = lit; for (let b = 0; b < H1 / 18 - 1; b++) for (let a = 0; a < 3; a++) if (noise(i * 31 + b * 7 + a * 3 + n) > .56) q.fillRect(x + 8 + a * w / 3.6 | 0, 336 - H1 + 10 + b * 18 | 0, 4, 7); }
  const F = ['#4a2a78', '#1c1338', '#170f2e', '#120b25']; q.fillStyle = F[0]; q.fillRect(-40, 334, W + 80, 4); for (let i = 1; i < 4; i++) { q.fillStyle = F[i]; q.fillRect(-40, 338 + (i - 1) * 34, W + 80, 80); } for (let i = 0; i < 15; i++) { const z = 340 + i * 7.5, w = (mr * (1 - i * .035)) * (.72 + .28 * Math.sin(t / 6 + i * 1.9)); q.fillStyle = i % 2 ? '#4b2f86' : '#6a48b0'; q.fillRect(mx - w | 0, z | 0, w * 2 | 0, 3); }
}
/* bóng người đổ xuống sàn bóng */
function mirrorFig(pose, form, x, y, f, k) { g.save(); g.beginPath(); g.rect(-40, y + 2, W + 80, 90); g.clip(); g.globalAlpha *= .26; g.translate(0, y * 2 + 5); g.scale(1, -1); figure(pose, form, x, y, f, k); g.restore(); }
/* tia sáng toả sau lưng, xoay chậm */
function beams(q, x, y, t, n, col, w = .07) { q.fillStyle = col; q.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.284 + t * .008, z = w * (.55 + noise(i) * .9); q.moveTo(x, y); q.lineTo(x + Math.cos(a - z) * 950, y + Math.sin(a - z) * 950); q.lineTo(x + Math.cos(a + z) * 950, y + Math.sin(a + z) * 950); q.closePath(); } q.fill(); }
/* DEEKAY trong cảnh phim: dáng đuổi theo đích bằng lò xo, nhịp theo khung của cảnh. dich: { torso, roar, t, … } */
const CS = { an: 'canh' };
function quyMuot(clk, dich) {
  const n = clk - (CS.clk ?? -9), ro = dich.roar ?? .3, to = dich.torso || 0; if (n < 0 || n > 4) Object.assign(CS, { to, tv: 0, ro, rv: 0, sw: 0, sv: 0, dk: null }); else if (n > 0) { const v0 = CS.to, xo = (k, v, d, c, z) => { CS[v] = (CS[v] + (d - CS[k]) * c) * z; CS[k] += CS[v]; }; xo('to', 'tv', to, .1, .72); xo('ro', 'rv', ro, .26, .66); xo('sw', 'sv', (CS.to - v0) * -4, .16, .8); } CS.clk = clk; return { ...dich, torso: CS.to, roar: clamp(CS.ro, 0, 1.15), sway: CS.sw };
}
const smooth01 = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, dot2 = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 6.284); q.fill(); };
/* 04: tắt đèn. Lốc sập xuống, chỉ còn Khương trong bóng tối; sau lưng hai mắt hé ra rồi tắt mất */
function tatDen(q0, t, f) {
  const X = 400, Y = 372, chap = q0 > 1 && q0 < 5 ? .35 : 1; g.fillStyle = '#04020a'; g.fillRect(-60, -60, W + 120, H + 120);
  lowres(q => { const m = (1 - q0 / 26) * chap; for (const [z, c] of [[1, '#0d0719'], [.7, '#150b28'], [.42, '#1f1039']]) { q.globalAlpha = m; q.fillStyle = c; q.beginPath(); q.ellipse(X, Y + 2, 210 * z, 26 * z, 0, 0, 6.284); q.fill(); } q.globalAlpha = 1; });
  g.save(); g.globalAlpha = chap; figure({ ...cinePose(CT.wave - 6), head: q0 > 9 ? -10 : 6, lift: 0 }, 1, X, Y, f, 1.5); g.restore();
  const m = clamp((q0 - 7) / 3, 0, 1) * (q0 > 14 ? 0 : 1); if (m) lowres(q => { for (const s of [-1, 1]) matGian(q, X + s * 62, 118, 40, 10 * m, s, 1); });
}
/* mắt giận: hai khe xếch, đuôi mắt ngoài vểnh lên, đầu trong chúc xuống. s: bên trái -1, bên phải 1 */
function matGian(q, x, y, w, h, s, al = 1) { for (const [k, c] of [[1.5, LILA[4]], [1.12, LILA[2]], [.66, '#ffffff']]) poly(q, [[x - s * w * k, y + h * 1.1 * k], [x + s * w * .1, y - h * .35 * k], [x + s * w * k * 1.15, y - h * 1.5 * k], [x + s * w * .35, y + h * .75 * k]], c); }
/* đầu DEEKAY cận cảnh, ghép ba lớp cắt từ hình gốc (canmat.js). Gốc toạ độ ở giữa hai mắt. ha: hàm há (0.4 ngậm, 1 như hình gốc, 1.25 hết cỡ); ngua: ngửa đầu (rad); chiMat: chỉ vẽ hai mắt; mat: độ sáng mắt; nut: vết nứt toả sáng 0..1 */
const NUT = [[[238, 131], [246, 112], [241, 98], [250, 84]], [[238, 134], [251, 140], [262, 134], [268, 142]], [[195, 138], [206, 126], [203, 110], [214, 92]], [[195, 141], [204, 152], [200, 164]], [[216, 88], [221, 106], [217, 124], [224, 146], [219, 166]], [[238, 138], [232, 152], [240, 168]]];
function canMat(q, o) {
  if (!CAN.im.complete || !CAN.im.width) return; const { w, h, khop: [kx, ky], mat: [m1, m2] } = CAN, lop = n => o.chiMat || q.drawImage(CAN.im, n * w, 0, w, h, 0, 0, w, h), al = o.al ?? 1; q.save(); q.globalAlpha *= al; q.imageSmoothingEnabled = false; q.translate(o.x, o.y); q.rotate(o.rot || 0); q.scale(o.f * o.s, o.s); q.translate(-(m1[0] + m2[0]) / 2, -(m1[1] + m2[1]) / 2);
  if (!o.dau) lop(0); q.translate(kx, ky); q.rotate(o.ngua || 0); q.save(); q.rotate(Math.max(0, (o.ha - 1) * .55)); q.scale(1, o.ha); q.translate(-kx, -ky); lop(1); q.restore(); q.translate(-kx, -ky); lop(2);
  const M = o.mat ?? 1, n = o.nut || 0; if (n > 0) for (const L of NUT) { const k = n * (L.length - 1); for (const [c, z] of [[LILA[3], 4.6], [LILA[2], 2.8], ['#ffffff', 1.3]]) { q.strokeStyle = c; q.lineWidth = z * (.6 + n * .7); q.lineJoin = 'miter'; q.beginPath(); q.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const u = clamp(k - i + 1, 0, 1); if (u > 0) q.lineTo(lerp(L[i - 1][0], L[i][0], u), lerp(L[i - 1][1], L[i][1], u)); } q.stroke(); } }
  if (M > 0) for (const [[x, y], s] of [[m1, -1], [m2, 1]]) for (const [k, c] of [[1.9, LILA[4]], [1.35, LILA[3]], [1, LILA[1]], [.6, '#ffffff']]) { const a = 7.6 * k * M, b = 3.3 * k * M; poly(q, [[x - s * a * .8, y + b * .9], [x - s * a * .1, y - b * .55], [x + s * a, y - b * 1.5], [x + s * a * .35, y + b * .8]], c); } // mắt nằm đúng hốc, đuôi mắt vểnh lên
  q.restore();
}
const nenGam = (q, t, m = 1) => { q.fillStyle = '#07030f'; q.fillRect(-60, -60, W + 120, H + 120); beams(q, 400, 200, t * 11 * m, 24, '#1d0e3c', .08); beams(q, 400, 200, -t * 13 * m, 15, '#4a1f8c', .035); }, vetGom = (q, t, n = 30) => { for (let i = 0; i < n; i++) { const a = noise(i + (t >> 1) * 3) * 6.284, d = 340 + noise(i + 40) * 130; cutLine(q, 400 + Math.cos(a) * d * 1.15, 225 + Math.sin(a) * d * .7, 80 + noise(i + 8) * 110, 6, a, i % 3 ? LILA[2] : '#ffffff'); } };
const daiRai = (q, X, Y, k, v0) => { for (let i = 0; i < 18; i++) { const v = (k * v0 + noise(i)) % 1, a = .3 + noise(i + 5) * 2.5; q.fillStyle = i % 3 ? '#c79bff' : '#ffffff'; const z = 11 * v + 3; q.fillRect(X + Math.cos(a) * v * 480, Y + Math.sin(a) * v * 200 + v * v * 160, z, z * 1.6); } }; // nước dãi văng vào ống kính
/* 05: hù. Đầu DEEKAY lao thẳng vào màn hình trong bốn khung, há hết cỡ, giật liên hồi */
function hu(k, t, f) {
  const s = k < 4 ? [.9, 1.8, 3.1, 2.7][k] : 2.4 + (k - 4) * .014 + Math.sin(k * 1.7) * .03, rung = k < 4 ? 0 : 1 + Math.max(0, 1 - (k - 4) / 12) * 1.2, X = 392 + (noise(t * 3) - .5) * 26 * rung, Y = 146 + (noise(t * 3 + 1) - .5) * 20 * rung, o = { x: X, y: Y, s, f, rot: (noise(t * 2 + 9) - .5) * .07 * rung, ha: 1.16 + Math.sin(k * 2.3) * .06, ngua: -.05 + Math.sin(k * 1.9) * .025, mat: 1.1 + noise(t) * .4 };
  lowres(q => { nenGam(q, t); if (k < 12) canMat(q, { ...o, s: s * 1.14, al: .28 }); canMat(q, o); vetGom(q, t); daiRai(q, X + 40 * f, Y + 130, k, .06); });
  if (k < 3) { g.fillStyle = `rgba(246,239,255,${.85 - k * .28})`; g.fillRect(-60, -60, W + 120, H + 120); }
}
/* 06a: vươn lên trên đầu Khương, ngửa cổ há hàm lấy đà, rồi bổ xuống */
const BO = 20; function voTuTren(k, t, f) {
  const u = smooth01(k / BO), b = clamp((k - BO) / 5, 0, 1) ** 2, run = u * (1 - b) * 3, X = lerp(lerp(330, 300, u), 440, b), Y = lerp(lerp(190, 132, u), 330, b) + (noise(t * 3) - .5) * run * 2, s = lerp(lerp(1.35, 1.5, u), 3.3, b), Xk = f > 0 ? 505 : 295, X1 = f > 0 ? X : 800 - X;
  lowres(q => { q.fillStyle = '#05020c'; q.fillRect(-60, -60, W + 120, H + 120); for (const [z, c] of [[1, '#120926'], [.72, '#1d0e3c'], [.45, '#33176a']]) { q.fillStyle = c; q.beginPath(); q.ellipse(X1 + 60 * f, 200, 420 * z, 260 * z, 0, 0, 6.284); q.fill(); } q.fillStyle = '#05020a'; q.fillRect(-60, 374, W + 120, 130); q.fillStyle = '#43207f'; q.fillRect(-60, 372, W + 120, 3); });
  const kh = () => figure({ ...cinePose(CT.wave - 6), head: -14 * u, lift: 0 }, 1, Xk, 384, f, 1.12); if (b < .55) { lowres(q => { q.fillStyle = 'rgba(0,0,0,.7)'; q.beginPath(); q.ellipse(Xk, 386, 60 + u * 90, 9 + u * 5, 0, 0, 6.284); q.fill(); }); }
  lowres(q => { canMat(q, { x: X1, y: Y, s, f, rot: (lerp(-.04, -.2, u) + b * .75) * f, ha: lerp(.5, 1.3, u), ngua: lerp(.1, -.2, u) * (1 - b), mat: .9 + u * .4 }); for (let i = 0; i < 5; i++) { const v = (k * .05 + noise(i)) % 1; q.fillStyle = '#c9b4ee'; q.fillRect(X1 + (70 + i * 9) * f, Y + 190 + v * v * 160, 3, 10 + v * 14); } }); if (b < .3) kh();
  if (b > 0) lowres(q => { for (let i = 0; i < 22; i++) cutLine(q, noise(i + k) * W, noise(i + 5 + k * 3) * H, 90 + noise(i) * 120, 5, .9 * f, i % 3 ? LILA[2] : '#ffffff'); }); if (k >= BO + 4) { g.fillStyle = '#05020a'; g.fillRect(-60, -60, W + 120, H + 120); }
}
/* một hàm răng cong theo vòm miệng: nanh có khối, chân răng cắm vào nướu gồ. s: -1 hàm trên, 1 hàm dưới; Y: đường chân răng ở giữa màn hình */
function hamRang(q, Y, s, t) {
  const cong = x => Y - s * ((x - 400) / 400) ** 2 * 46, R0 = Array.from({ length: 13 }, (_, i) => { const x = i * 70 - 22 + (s > 0 ? 35 : 0) + (noise(i + s * 9) - .5) * 14, nanh = [3, 8].includes(i); return { x, y: cong(x), h: (nanh ? 158 : 82) + noise(i * 3 + s) * 34, w: (nanh ? 40 : 30) + noise(i + 5) * 6, c: (400 - x) * .07 + (noise(i + 7) - .5) * 16 }; });
  const rang = (z, k, col, o = 0) => ({ x, y, h, w, c }) => { q.fillStyle = col; q.beginPath(); q.moveTo(x - w * z, y + s * 14); q.quadraticCurveTo(x - w * z * .9 + c * .1, y - s * h * .55 * k, x + c, y - s * h * k); q.quadraticCurveTo(x + w * (z - o) * .75 + c * .5, y - s * h * .5 * k, x + w * (z - o), y + s * 14); q.fill(); };
  const P = [[-60, s < 0 ? -80 : H + 80]]; for (let x = -60; x <= 860; x += 40) P.push([x, cong(x)]); P.push([W + 60, s < 0 ? -80 : H + 80]); poly(q, P, '#1a0a26');
  for (const r of R0) { rang(1.16, 1.05, '#05020a')(r); rang(1, 1, '#7d6a9e')(r); rang(.92, .95, '#cdbfe0', .5)(r); rang(.66, .82, '#f4eefc', .62)(r); }
  for (const { x, w } of R0) for (const [z, d, col] of [[1.32, 4, '#05020a'], [1.18, 8, '#4a1a4e'], [.8, 14, '#7a3270']]) { q.fillStyle = col; q.beginPath(); q.ellipse(x, cong(x) + s * (d + 16), w * z, 26 * z, 0, 0, 6.284); q.fill(); } // nướu phồng quanh từng chân răng
  for (let i = 0; i < 9; i++) { const x = noise(i + s * 3) * W, L = 26 + noise(i + 4) * 60; if (s < 0) { q.fillStyle = '#c9b4ee'; q.fillRect(x, cong(x) + 6, 3, L + Math.sin(t / 4 + i) * 8); } }
}
/* 06b: nhìn từ trong họng. Hai hàm răng sập xuống người Khương, khung mực lúc răng chạm răng, nhả ra một khe rồi nghiến phập nhát nữa */
const KHEP = 8, NGHIEN = 17; function ngoam(k, t, f) {
  const sap = k < KHEP ? (k / KHEP) ** 2.4 : k < KHEP + 4 ? 1 : k < NGHIEN ? 1 - Math.sin(clamp((k - KHEP - 4) / (NGHIEN - KHEP - 4), 0, 1) * 1.5708) * .3 : 1, cu = k >= NGHIEN ? NGHIEN : KHEP, dut = k >= cu && k < cu + 6 ? (cu + 6 - k) * 2.4 * (k % 2 ? 1 : -1) : 0, Yt = lerp(-50, 176, sap) + dut, Yd = lerp(H + 50, 274, sap) + dut;
  if (k === KHEP || k === NGHIEN) { const am = k === NGHIEN; g.fillStyle = am ? '#05020a' : '#f6efff'; g.fillRect(-60, -60, W + 120, H + 120); lowres(q => gaiMuc(q, 400, 225, 90, 900, 50, k, am ? '#f6efff' : '#05020a')); bongDen(() => lowres(q => { hamRang(q, 170, -1, t); hamRang(q, 280, 1, t); }), am ? '#f6efff' : '#05020a'); return; }
  g.fillStyle = '#0a0414'; g.fillRect(-60, -60, W + 120, H + 120); lowres(q => { for (const [z, c] of [[1, '#1c0a2e'], [.74, '#2c1048'], [.5, '#3f1766'], [.28, '#07030f']]) { q.fillStyle = c; q.beginPath(); q.ellipse(400, 225, 470 * z, 270 * z, 0, 0, 6.284); q.fill(); } });
  if (k < KHEP) { const z = 1.3 + k * .05; figure({ ...cinePose(CT.spin + 50), lift: 0, head: -14 }, 1, 400, 322, f, z); lowres(q => { for (let i = 0; i < 5; i++) { const x = 90 + i * 155 + noise(i) * 40; q.fillStyle = '#c9b4ee'; q.fillRect(x, Yt, 3, (Yd - Yt) * (k < 5 ? 1 : 0)); } }); } // dây dãi nối hai hàm, đứt khi sắp sập
  lowres(q => { hamRang(q, Yt - 6, -1, t); hamRang(q, Yd + 6, 1, t); const h = 1 - (k - cu) / 7; if (k > cu && h > 0) { cutLine(q, 400, 225, 640, 11 * h, 0, '#ffffff'); for (let i = 0; i < 34; i++) { const a = noise(i + cu) * 6.284, d = (k - cu + 1) * (14 + noise(i + 4) * 34); cutLine(q, 400 + (noise(i + 9) - .5) * 560 + Math.cos(a) * d, 225 + Math.sin(a) * d, 16 * h + 3, 3.5 * h + 1, a, i % 3 ? '#e2c8ff' : '#ffffff'); } } }); // tia lửa răng nghiến răng
}
/* 06c: ngậm chặt miệng, nhai; ánh tím rọi ra từ mắt, kẽ răng, rồi mặt nạ nứt toác */
function nutMat(k, t, f) {
  const u = clamp(k / 22, 0, 1), nhai = Math.max(0, Math.sin(k * .8)) * (1 - u) * .12, X = 392, Y = 196 - u * 8, r = 2 + u * u * 16, x = X + (noise(t * 3) - .5) * r, y = Y + (noise(t * 3 + 1) - .5) * r, s = 2.5 + u * .35, M = [x + 21 * s * f, y + 53 * s];
  lowres(q => { nenGam(q, t, .5 + u); const tia = (px, py, n, w0, L, sd) => { for (let i = 0; i < n; i++) { const a = i * 2.399 + sd + Math.sin(t / 9 + i) * .1, l = L * (.5 + noise(i + sd) * .8) * u, w = (.012 + noise(i + 3) * .03) * w0; for (const [z, c] of [[1.5, LILA[3]], [.8, i % 3 ? LILA[1] : '#ffffff']]) poly(q, [[px, py], [px + Math.cos(a - w * z) * l * .38, py + Math.sin(a - w * z) * l * .38], [px + Math.cos(a) * l, py + Math.sin(a) * l], [px + Math.cos(a + w * z) * l * .38, py + Math.sin(a + w * z) * l * .38]], c); } };
    canMat(q, { x, y, s, f, rot: Math.sin(k * .8) * .03 * f, ha: .36 + nhai + u * u * .1, ngua: .06 - u * .1, mat: 1 + u * 1.3, nut: clamp((k - 4) / 15, 0, 1) });
    if (u > .3) { tia(M[0], M[1], 14, 1.3, 520, 1); tia(x - 21.7 * s * f, y + 1.5 * s, 8, 1, 430, 4); tia(x + 21.7 * s * f, y - 1.5 * s, 8, 1, 430, 7); for (const [m, c] of [[1.5, LILA[3]], [1, LILA[1]], [.6, '#ffffff']]) { const A = [], B2 = []; for (let i = 0; i <= 10; i++) { const n = i / 5 - 1, e = (1 - n * n) * 26 * m * u; A.push([M[0] + n * 34 * s * .9, M[1] - e * (i % 2 ? .35 : 1)]); B2.unshift([M[0] + n * 34 * s * .9, M[1] + e * (i % 2 ? 1 : .4)]); } poly(q, [...A, ...B2], c); } for (const [px, py, z] of [[x - 21.7 * s * f, y + 1.5 * s, 13], [x + 21.7 * s * f, y - 1.5 * s, 13]]) for (const [m, c] of [[1.5, LILA[2]], [1, LILA[1]], [.6, '#ffffff']]) { q.fillStyle = c; q.beginPath(); q.ellipse(px, py, z * m * u * 1.7, z * m * u, 0, 0, 6.284); q.fill(); } }
    for (let i = 0; i < 20; i++) { const v = (k * .05 + noise(i)) % 1, a = noise(i + 4) * 6.284; q.globalAlpha = 1 - v; const z = 16 * v + 6; q.fillStyle = i % 2 ? '#43207f' : '#1c0d38'; q.fillRect(M[0] + Math.cos(a) * (40 + v * 190) * 1.3, M[1] - v * 90 + Math.sin(a) * 30, z, z); } q.globalAlpha = 1; vetGom(q, t, 8 + u * 26 | 0); }); // khói tím phì ra hai bên mép
  if (k > 19) { g.fillStyle = `rgba(246,239,255,${(k - 19) * .3})`; g.fillRect(-60, -60, W + 120, H + 120); }
}
/* cột lửa đen tím dựng đứng, lưỡi nhọn chạy ngược lên */
function cotLua(q, x, base, w, h, t, C = [LILA[5], LILA[4], LILA[3], LILA[2], LILA[1]]) {
  C.forEach((c, k) => { const z = 1 - k * .19, P = [], n = 22, e = (i, s) => { const v = i / n; return w * z * (1 - v * .45) * (.74 + noise((i + (t * 1.1 | 0)) * 2.7 + s + k * 13) * .5) * (v > .9 ? (1 - v) * 10 : 1); }; for (let i = 0; i <= n; i++) P.push([x - e(i, 0), base - i / n * h * (1 - k * .05)]); for (let i = n; i >= 0; i--) P.push([x + e(i, 60), base - i / n * h * (1 - k * .05)]); poly(q, P, c); });
}
/* gai mực toả tròn, dùng cho khung va đập đen trắng */
function gaiMuc(q, x, y, r0, r1, n, s, c) { for (let i = 0; i < n; i++) { const a = i / n * 6.284 + noise(i + s) * .3, w = .02 + noise(i * 3 + s) * .055, d = r0 * (.8 + noise(i * 7 + s) * .7); poly(q, [[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1], [x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1]], c); } }
function bongDen(ve, mau) { // vẽ gì đó rồi tô đặc một màu
  MORPH = MORPH || mkbg(); const q = MORPH.getContext('2d'), keep = g; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; g = q; try { ve(); } finally { g = keep; } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = mau; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; g.drawImage(MORPH, 0, 0);
}
/* bung nổ: ba khung mực đen trắng, rồi cột lửa, DEEKAY dang tay phía sau, Khương áo trắng đứng giữa */
function bungNo(k, t, f) {
  const X = 400, Y = 384, Z = 1.36 + .6 * (1 - ease(clamp((k - 6) / 16, 0, 1))), pose = { ...freePose(4), lift: 0, grow: 0 }, nguoi = () => figure(pose, 2, X, Y + Math.sin(t / 7) * 3, f, Z);
  if (k < 6) { const am = k >= 3; g.fillStyle = am ? '#05020a' : '#f6efff'; g.fillRect(-60, -60, W + 120, H + 120); const c = am ? '#f6efff' : '#05020a'; lowres(q => gaiMuc(q, X, 226, 120 + k * 26, 900, 54, k >> 1, c)); bongDen(nguoi, c); return; }
  const v = k - 6, e = ease(clamp(v / 9, 0, 1)); lowres(q => { q.fillStyle = '#0c0519'; q.fillRect(-40, -40, W + 80, H + 80); beams(q, X, 230, t * 5, 22, '#24104a', .09); beams(q, X, 230, -t * 6, 14, '#43207f', .045); for (let i = 0; i < 3; i++) { const r = (v - i * 4) * 34; if (r <= 0 || r > 900) continue; q.strokeStyle = LILA[i]; q.lineWidth = Math.max(2, 26 - v); q.beginPath(); q.arc(X, 230, r, 0, 6.284); q.stroke(); } cotLua(q, X, 480, 190 * e, 620, t); });
  const S = 2.35 + v * .006, p = quyMuot(3000 + k, { ...HOV, still: 1, glow: 1, rage: 1, torso: -10, roar: 1.1, t: [[-236, -196, 1, -2.4], [236, -204, 1, -.7]] }); g.save(); g.translate(X - 4 * S * f, 176 + 145 * S - e * 14); g.scale(f * S, S); spiritPaint(g, p, 0, 0, e, CS); g.restore();
  lowres(q => { q.globalAlpha = .75; cotLua(q, X, 480, 74 * (1 + Math.sin(t * 1.9) * .06), 330 * e, t * 1.3, [LILA[5], LILA[4], LILA[3]]); q.globalAlpha = 1; }); nguoi();
  lowres(q => { for (let i = 0; i < 20; i++) { const a = noise(i) * 6.284, d = 40 + v * (13 + noise(i + 5) * 17); rockAt(q, X + Math.cos(a) * d, 230 + Math.sin(a) * d * .8, 5 + noise(i + 8) * 13, v * .3 + i); } for (let i = 0; i < 16; i++) { const h = 40 + noise(i + (t >> 1) * 3) * 90, x = i * 54 - 6; poly(q, [[x - 26, 460], [x + (noise(i + t) - .5) * 26, 420 - h * .6], [x + 26, 460]], i % 2 ? LILA[5] : LILA[4]); } ember(q, X, 470, t * 2, 60, 860, 460); });
  if (v < 5) { g.fillStyle = `rgba(246,239,255,${.8 - v * .16})`; g.fillRect(-60, -60, W + 120, H + 120); }
}
let seenCut = false;
const RUT = 17; // cảnh 01: mấy khung đầu là rút kiếm khỏi bao, lưỡi ra tới đâu nhuộm tím tới đó
const CT = { slam: 44, wave: 100, spin: 148, toi: 204, hu: 222, vo: 250, ngoam: 275, nut: 298, bung: 321, free: 351, hit: 435, end: 467 };
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ctx >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') { me.rescue = 0; }
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CT.slam : 0 }; seenCut = true; fx = []; buf = null; stop = 0; say('');
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Nhập';
}
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; // sân đấu dừng trong cảnh, phải tự tắt chớp
  if (t === CT.slam + 2 && window.AM) AM.play('rutkiem', { v: .9, x: me.x }); if (t === CT.slam + RUT + 16) { shake = 16; flash = 5; } if (t === CT.wave + 8) { shake = 22; flash = 7; } const tieng = (n, o) => { if (window.AM) AM.play(n, { x: me.x, ...o }); }; if (t === 3) tieng('gong', { v: .6, p: .8 }); if (t === 12 || t === 30) tieng('tim', { v: .8 }); if (t === CT.slam + RUT) tieng('vungto', { v: .8 }); if (t === CT.slam + RUT + 16) { tieng('sut', { v: 1 }); tieng('chemto', { v: .6 }); } if (t === CT.wave - 6) tieng('hut', { v: .6 }); if (t === CT.wave + 8) { tieng('bum', { v: .9 }); tieng('n_hu', { v: .8 }); }
  if (t > CT.spin && t < CT.toi - 6 && (t - CT.spin) % 11 === 5) tieng('vut', { v: .4 + (t - CT.spin) / 110, p: .8 + (t - CT.spin) / 110 }); if (t === CT.spin + 4) tieng('gong', { v: .9 }); if (t > CT.spin + 10 && t < CT.toi && t % 7 === 0) shake = Math.max(shake, 4 + (t - CT.spin) / 9 | 0); if (t === CT.toi) { shake = 0; flash = 0; } if (t === CT.toi + 7) tieng('gamquy', { v: .22, p: .5 });
  if (t === CT.hu) { shake = 46; tieng('gamquy', { v: 1, p: 1.25 }); tieng('no', { v: 1, p: .9 }); } if (t > CT.hu && t < CT.vo) shake = Math.max(shake, 15); if (t === CT.hu + 13) tieng('gamquy', { v: 1, p: .85 }); if (t === CT.vo) { shake = 0; tieng('gong', { v: .8 }); } if (t === CT.vo + BO) tieng('gamquy', { v: .8, p: 1.4 }); for (const m of [KHEP, NGHIEN]) if (t === CT.ngoam + m) { shake = m === KHEP ? 38 : 48; tieng('dap', { v: 1, p: .45 }); tieng('chem', { v: 1, p: .5 }); } if (t === CT.nut + 4 || t === CT.nut + 11 || t === CT.nut + 16) { shake = 12; tieng('kiem', { v: .7, p: .5 }); } if (t === CT.bung) { shake = 30; tieng('no', { v: 1, p: .75 }); } if (t > CT.bung + 6 && t < CT.free) shake = Math.max(shake, 8);
  if (t === CT.free && me.form === 1) { flash = 16; shake = 20; me.form = 2; me.ctx = 0; me.full = 0; me.hp = Math.min(1000, me.hp + 150); me.en = Math.max(me.en, 100); me.auto = 30; me.pose = { ...HOV }; me.play('idle'); buttons(); }
  if (t === CT.free + 15) shake = 18; if (t === CT.free + 32 && window.AM) AM.play('kiem', { v: .8, x: me.x }); if (t === CT.slam + RUT + 13 && window.AM) AM.play('kiem', { v: .8, x: me.x, p: .8 });
  if (t === CT.hit) { shake = 16; fire(me, { quake: [0, 0] }); hurt(me, [60, 800, 20, 'launch', 1], 0, 1); stop = 0; $('name').textContent = ''; }
  if (t >= CT.end) cut = null;
}
function cutBack() { }
const STAND1 = { tL: -45, kL: 8.5, tR: 46.7, kR: 33.7 }, DEEP = { tL: -72, kL: 38, tR: 80, kR: -4 };
/* cả cảnh là một đường chuyển động liền (track ở vung.js), không ngắt giữa các cảnh quay. Mốc: [khung, thân, đầu, bắp tay, cẳng tay, kiếm, bắp tay sau, cẳng tay sau, đùi trái, ống trái, đùi phải, ống phải]
 * T2(...): hai tay cùng nắm chuôi ở điểm (x, cao h) */
const CK = ['torso', 'head', 'aF', 'fF', 'sa', 'aB', 'fB', 'tL', 'kL', 'tR', 'kR']; let CINE = null;
const SQUAT = { tL: -66, kL: 32, tR: 72, kR: 0 }, HANG = { tL: -16, kL: -34, tR: 26, kR: 2 };
function cinePose(t) {
  if (!CINE) {
    const T2 = (torso, head, legs, x, h, sa, gap = 4) => { const q = twoHands({ ...legs, torso, head }, x, h, gap); return [torso, head, near360(q.aF, 90), near360(q.fF, 110), sa, near360(q.aB, 0), near360(q.fB, 0), legs.tL, legs.kL, legs.tR, legs.kR]; }, L = l => [l.tL, l.kL, l.tR, l.kR], S0 = CT.slam + RUT, W0 = CT.wave, P0 = CT.spin;
    const Kf = [[S0, ...T2(-10, -4, STAND1, 10, 86, 176, 3)], [S0 + 8, ...T2(-15, -9, STAND1, 8, 91, 186, 3)], [S0 + 12, ...T2(-16, -9, STAND1, 8, 91, 184, 3)], // vươn lên lấy đà
      [S0 + 16, ...T2(17, 10, SQUAT, 10, 56, 0)], [S0 + 19, ...T2(23, 15, { tL: -70, kL: 36, tR: 77, kR: -3 }, 10, 51, 0)], [S0 + 26, ...T2(13, 10, STAND1, 9, 59, 0)], // cắm phập, gối chùng theo lực rồi mới đứng lại
      [W0 - 4, ...T2(21, 19, SQUAT, 9, 55, 0)], [W0 + 3, ...T2(6, 6, STAND1, 11, 66, 4)], // cúi gồng, giật kiếm khỏi đất
      [W0 + 8, 24, -10, 60, 68, 62, -66, -10, ...L(DEEP)], [W0 + 12, 33, -15, 40, 46, 96, -80, -44, -74, 40, 82, -6], [W0 + 24, 27, -12, 32, 44, 86, -70, -22, ...L(DEEP)], // quạt kiếm sang ngang, sóng bung ra
      [W0 + 38, 20, -8, 28, 52, 108, -62, 10, ...L(SQUAT)], [P0, 0, -6, 38, 72, 150, -64, 22, ...L(STAND1)], // từ từ đứng dậy, dựng kiếm lên
      [P0 + 20, -5, -10, 50, 80, 158, -72, 6, -34, -8, 38, 20], [P0 + 44, -15, -18, 76, 98, 170, -96, -40, ...L(HANG)], [P0 + 60, -11, -15, 70, 94, 164, -88, -28, ...L(HANG)], [P0 + 90, -17, -20, 80, 102, 174, -100, -48, ...L(HANG)]]; // bị nhấc khỏi mặt đất, tay buông dang ra
    CINE = {}; CK.forEach((k, i) => { CINE[k] = track(Kf.map(q => q[0]), Kf.map(q => q[i + 1]), 0); });
  }
  const p = { ...IDLE, flip: 1, curse: 1, free: 1, stab: 1 }; for (const k of CK) p[k] = CINE[k](t);
  const up = t - CT.spin; if (up > 6) { const a = sm((up - 6) / 22); p.air = a > .2; p.fL = 34 * a; p.fR = 24 * a; p.lift = 24 * sm((up - 8) / 34) + Math.sin(t / 7) * 3 * a; }
  if (t < CT.spin && t > CT.wave - 14 && t < CT.wave + 3 || t > CT.wave + 26 && t < CT.spin - 8) p.torso += Math.sin(t * 2.4) * .9; // run lên vì sức mạnh
  p.bs = Math.sin(t / 6) * 4 + (t > CT.slam + RUT + 14 && t < CT.slam + RUT + 40 ? Math.sin((t - CT.slam - RUT - 14) / 2.4) * 14 * Math.exp(-(t - CT.slam - RUT - 14) / 9) : 0) + (t > CT.wave + 6 && t < CT.wave + 40 ? -16 * Math.exp(-(t - CT.wave - 6) / 12) : 0); return p; // bao kiếm giật theo
}
function cineSmear(t, X, Y, f, K, n = 1.7, pose = cinePose, tr = CINE) { // vệt kiếm khi kiếm đang quật nhanh
  const S = []; for (let i = 0; i <= 10; i++) { const p = pose(t - n * (1 - i / 10)), s = swordAt({ form: p.t ? 2 : 1, alt: 0, pose: p }, p, 0, 1), z = q => [X + f * q.x * K, Y + (q.y - GY) * K]; S.push([z(s.hand), z(s.tip)]); }
  if (Math.abs((tr || CINE).sa(t) - (tr || CINE).sa(t - 1)) < 9) return; lowres(q => { for (const [c, a, b] of [[LILA[3], .25, 1.04], [LILA[1], .55, 1.02], ['#ffffff', .82, 1]]) for (let i = 1; i <= 10; i++) { const [h, e] = S[i - 1], [h2, e2] = S[i], r0 = lerp(b, a, i / 10), r = lerp(b, a, (i - 1) / 10), at = (u, v, k) => [lerp(u[0], v[0], k), lerp(u[1], v[1], k)]; poly(q, [at(h, e, r), at(h, e, b), at(h2, e2, b), at(h2, e2, r0)], c); } }, .85);
}
let CINE2 = null; function freePose(q) { // cảnh cuối, dạng 2: rơi xuống, chùng gối tiếp đất, đứng lên quạt một nhát rồi về thế
  if (!CINE2) { const L = l => [l.tL, l.kL, l.tR, l.kR], Kf = [[0, -17, -20, 80, 102, 174, -100, -48, ...L(HANG)], [12, -8, -8, 96, 118, 182, -96, -40, -30, -10, 38, 14], [16, 18, 8, 58, 66, 96, -76, -20, ...L(SQUAT)], [20, 29, 12, 40, 48, 70, -72, -10, ...L(DEEP)], 
    [30, -12, 2, 134, 172, 222, -44, 66, ...L(STAND1)], [31.5, -11, 2, 130, 166, 214, -46, 58, ...L(STAND1)], [35, 10, -4, 84, 94, 104, -62, 14, -54, 16, 56, 22], [38.5, 24, -8, 48, 54, 58, -74, -16, ...L(SQUAT)], [45, 25, -8, 44, 52, 62, -72, -12, ...L(SQUAT)], [66, 0, 0, BIND.aF, BIND.fF, BIND.sa, BIND.aB, BIND.fB, BIND.tL, BIND.kL, BIND.tR, BIND.kR]];
    CINE2 = {}; CK.forEach((k, i) => { CINE2[k] = track(Kf.map(z => z[0]), Kf.map(z => z[i + 1]), 0); }); }
  const p = { ...HOV, flip: 1, free: q < 60 ? 1 : 0, stab: q < 64 ? 1 : 0, glow: 1 }; for (const k of CK) p[k] = CINE2[k](q); if (q < 15) { p.air = true; p.fL = 26; p.fR = 16; } p.lift = 84 * (1 - clamp(q / 15, 0, 1) ** 2); return p;
}
let MORPH = null;
function cutDraw() {
  const t = cut.t; if (t >= CT.hit) return; const f = me.face, X = 400, Y = 366, K = 2.5, night = (a, b) => { const c = g.createLinearGradient(0, 0, 0, H); c.addColorStop(0, a); c.addColorStop(1, b); g.fillStyle = c; g.fillRect(0, 0, W, H); }, sky = m => lowres(q => scenery(q, t, m, 400, 178, 112));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) { g.fillStyle = '#08040f'; g.fillRect(0, 0, W, H); } if (shake) g.translate((noise(t) - .5) * shake | 0, (noise(t + 5) - .5) * shake * .7 | 0);
  if (t < CT.slam) { // cận mặt: cúi đầu, tròng kính bừng tím
    night('#171a28', '#232736'); const on = t > 20; rays(400, 215, on ? '#43207f' : '#252a3c', t, 230); const k = 6 + t * .02, x = 400 - 4 * k * f, y = 215 + 150 * k; lowres(q => ember(q, 400, 460, t, on ? 40 : 12, 820, 420));
    stamp({ head: lerp(16, -3, ease(clamp((t - 12) / 12, 0, 1))), curse: on ? 1 : 0 }, 1, x, y, f, k);
    if (on && t < 30) { const u = (t - 20) / 10; lowres(q => { cutLine(q, 400 + 14 * f, 240, 420 * ease(u), 10 * (1 - u) + 1, 0, LILA[2]); cutLine(q, 400 + 14 * f, 240, 380 * ease(u), 4 * (1 - u) + 1, 0, '#ffffff'); }); }
    bars(clamp(t / 10, 0, 1)); cineText(on ? 'DEEKAY. Tới đây.' : 'Đủ rồi…', 400, 424, 22, on ? '#e2c8ff' : '#ffffff', clamp((on ? t - 20 : t - 4) / 6, 0, 1));
  } else if (t < CT.wave) { // 01: nhấc kiếm rồi cắm phập xuống đất
    const q1 = t - CT.slam, q0 = Math.max(0, q1 - RUT), down = q0 >= 16, u = ease(clamp((q0 - 12) / 4, 0, 1)), z = K + (down ? .12 * (1 - clamp((q0 - 16) / 8, 0, 1)) : 0); sky(0);
    if (down) lowres(q => broken(q, X + 8 * K * f, Y, ease(clamp((q0 - 16) / 7, 0, 1)), 1.15));
    let P1 = cinePose(t);
    if (q1 < RUT) { // nắm chuôi, kéo thẳng ra khỏi bao rồi vung lên quá đầu
      const e = clamp((q1 - 2) / 7, 0, 1), v = easeIO(clamp((q1 - 9) / (RUT - 9), 0, 1)), b0 = { ...IDLE, ...STAND1, torso: lerp(0, 6, e), head: 2, curse: 1, hb: 1, gr: 1 };
      if (e < 1) P1 = { ...b0, sh: Math.min(.99, e ** 1.5), pl: 4 * e }; else { const R1 = baoArm({ ...b0, sh: 1 }), H1 = cinePose(CT.slam + RUT); P1 = { ...b0, torso: lerp(6, -10, v), head: lerp(2, -4, v), aF: lerp(R1.aF, H1.aF, v), fF: lerp(R1.fF, H1.fF, v), sa: lerp(R1.sa + 360, 176, v ** 1.3), aB: lerp(b0.aB, H1.aB, v * v), fB: lerp(b0.fB, H1.fB, v * v), hb: 1 - clamp(v * 2.5, 0, 1), sh: 1, free: 1, stab: 1 }; }
    }
    if (q0 < 12) mirrorFig(P1, 1, X, Y, f, z); g.save(); g.beginPath(); g.rect(0, 0, W, Y + 3); g.clip(); if (q0 > 11 && q0 < 18) cineSmear(t, X, Y, f, z); figure(P1, 1, X, Y, f, z); g.restore();
    lowres(q => { const px = X + 9 * K * f; if (q0 >= 12 && q0 < 20) poly(q, [[px - 26, 40], [px + 26, 40], [px + 5, Y], [px - 5, Y]], q0 < 16 ? LILA[1] : 'rgba(181,123,255,.4)');
      if (down) { const s = q0 >> 1; for (let i = 0; i < 6; i++) { const a = -2.8 + i * .5, L = (34 + noise(s + i) * 58); zap(q, px, Y - 4, px + Math.cos(a) * L * 1.3, Y - 4 + Math.sin(a) * L, s + i * 11, 3, 9); }
        for (let i = 0; i < 12; i++) { const h = q0 - 16, vx = (noise(i) - .5) * 15, vy = 6 + noise(i + 20) * 7; const y = Y - vy * h + .5 * h * h; if (y < Y) rockAt(q, px + vx * h, y, 4 + noise(i + 7) * 6, h * .2 + i); } } ember(q, X, Y, t, 22, 300, 180); });
    bars(1);
  } else if (t < CT.spin) { // 02: hạ tấn, sóng xung kích, đá bay ngược lên trời
    const q0 = t - CT.wave, h = Math.max(0, q0 - 8), w = ease(clamp(h / 26, 0, 1)); sky(clamp(h / 12, 0, 1)); lowres(q => { if (h) beams(q, X, Y - 60, t * 2, 16, 'rgba(125,69,216,.22)', .06); broken(q, X, Y, 1.15, 1.15); if (h) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.284, s = Math.sin(a); if (s > .1) continue; const L = (48 + noise(i) * 46) * Math.sin(clamp(h / 12, 0, 1) * 1.57) * (1 - clamp((h - 26) / 22, 0, 1) * .6), x = X + Math.cos(a) * 112, y = Y + s * 18; poly(q, [[x - 13, y + 4], [x + 13, y + 4], [x + Math.cos(a) * L * .7, y - L]], LILA[i % 3 ? 3 : 2]); } });
    const rings = front => lowres(q => { if (h) for (let i = 0; i < 3; i++) { const v = clamp((h - i * 6) / 24, 0, 1); if (v <= 0 || v >= 1) continue; q.lineWidth = 11 * (1 - v) + 2; for (const [c, d] of [[LILA[3], 0], [LILA[1], 4]]) { q.strokeStyle = c; q.beginPath(); q.ellipse(X, Y - 70 - i * 12, 60 + v * 300 - d, 15 + v * 62 - d * .4, 0, front ? 0 : Math.PI, front ? Math.PI : 6.284); q.stroke(); } } }); rings(false);
    if (q0 > 4 && q0 < 14) cineSmear(t, X, Y, f, K); figure(cinePose(t), 1, X, Y, f, K);
    rings(true); lowres(q => { if (h) { for (const s of [-1, 1]) if ((t >> 1) % 4 < 3) zap(q, X + s * (124 + noise(t >> 2) * 34), Y - 10, X + s * (86 + noise((t >> 2) + 3) * 60), 62, (t >> 1) + s * 30, 5, 24);
        for (let i = 0; i < 18; i++) { const vy = 5 + noise(i + 3) * 6, x = X + (noise(i) - .5) * 430 + (noise(i) - .5) * h * 4, y = Y - 6 - vy * h * (1 - h * .008); if (y > -20) rockAt(q, x, y, 5 + noise(i + 9) * 10, h * .12 * (i % 2 ? 1 : -1) + i); }
        for (let i = 0; i < 22; i++) { const a = Math.PI + noise(i) * Math.PI, sx = X + Math.cos(a) * 118, L = (30 + noise(i + 30) * 60) * (1 - w) * (h > 2 ? 1 : 0); poly(q, [[sx - 7, Y + 14], [sx + 7, Y + 14], [sx + Math.cos(a) * L, Y + 10 - L]], LILA[1 + i % 3]); } } ember(q, X, Y, t, 40, 460, 330); });
    if (h > 0 && h < 5) { g.fillStyle = `rgba(226,200,255,${.6 - h * .12})`; g.fillRect(-20, -20, W + 40, H + 40); } bars(1);
  } else if (t < CT.toi) { // 03: vòng tím quấn quanh người, nhấc khỏi đất, siết dần rồi sập
    const q0 = t - CT.spin, n = CT.toi - CT.spin, k = ease(clamp(q0 / 14, 0, 1)) * (1 - .55 * clamp((q0 - n + 9) / 9, 0, 1)), Z = lerp(K, 2.1, easeIO(clamp((q0 - 8) / 40, 0, 1))), nh = t + q0 * q0 * .014; sky(1); lowres(q => { beams(q, X, 200, t * 3, 14, 'rgba(158,104,240,.16)', .08); broken(q, X, Y, 1.15, 1.15); });
    const pose = cinePose(t), YL = Y - (pose.lift || 0) * Z * SPRK; lowres(q => vortex(q, X, Y, 290 * k, nh, k, false)); figure(pose, 1, X, YL, f, Z); lowres(q => { vortex(q, X, Y, 290 * k, nh, k, true); for (let i = 0; i < 12; i++) { const y = 70 + noise(i + (t >> 1)) * 300, L = 60 + noise(i) * 120, x = noise(i * 3 + (t >> 1)) * W; cutLine(q, x, y, L, 2.4, 0, LILA[1 + i % 3]); } ember(q, X, Y, t * 1.6, 46, 420, 360); });
    bars(1); if (q0 > 8 && q0 < n - 5) cineText('Cho t mượn sức…', 400, 424, 20, '#e2c8ff');
  } else if (t < CT.hu) { tatDen(t - CT.toi, t, f); bars(1);
  } else if (t < CT.vo) { hu(t - CT.hu, t, f); bars(t < CT.hu + 4 ? .4 : .55);
  } else if (t < CT.ngoam) { voTuTren(t - CT.vo, t, f); bars(.7);
  } else if (t < CT.nut) { ngoam(t - CT.ngoam, t, f); bars(.55);
  } else if (t < CT.bung) { nutMat(t - CT.nut, t, f); bars(.55);
  } else if (t < CT.free) { bungNo(t - CT.bung, t, f); bars(1); // 07: bung ra thành dạng 2
  } else { // 08: giải phóng, ngay tại sân đấu
    const q0 = t - CT.free, x = clamp(me.x, 190, 610), a = ease(clamp(q0 / 26, 0, 1)), k = lerp(1.68, 1.3, ease(clamp((q0 - 50) / 28, 0, 1))), bk = 1 - clamp((q0 - 50) / 22, 0, 1); g.drawImage(bgc2, 0, 0);
    lowres(q => { if (bk > 0) { q.globalAlpha = bk; scenery(q, t, 1, x, 190, 150); beams(q, x, 230, t * 2, 22, 'rgba(74,34,140,.6)', .08); beams(q, x, 230, -t * 3, 14, 'rgba(190,140,255,.28)', .04); q.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const r = (q0 - i * 5) * 22; if (r > 0 && r < 760) { q.strokeStyle = LILA[1 + i]; q.lineWidth = Math.max(2, 16 - q0 / 2); q.beginPath(); q.ellipse(x, 390, r, r * .24, 0, 0, 6.284); q.stroke(); } } });
    if (q0 < 56) lowres(q => { const h = (q0 < 14 ? .55 : 1.15 - (q0 - 14) * .028) * 460, w = 120 * (q0 < 14 ? .6 : 1.2 - (q0 - 14) * .02); if (h > 20 && w > 6) cotLua(q, x, 412, w, h, t * 1.4); if (q0 >= 15) broken(q, x, 408, ease(clamp((q0 - 15) / 6, 0, 1)) * bk, 1.1); });
    const fp = freePose(q0), yl = 408 - fp.lift * k * SPRK * .8; if (q0 > 31 && q0 < 43) cineSmear(q0, x, 408, f, k, 1.8, freePose, CINE2);
    if (q0 >= 15 && q0 < 34) lowres(q => { const u = (q0 - 15) / 19; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const r = (30 + i * 16 + u * 120) * k * .5, z = Math.max(0, (1 - u) * (13 - i)); q.fillStyle = LILA[1 + i % 3]; q.beginPath(); q.arc(x + s * r, 408 - u * 18 * noise(i), z, 0, 6.284); q.fill(); } }); // bụi khi tiếp đất
    figure({ ...fp, rage: q0 < 44 ? 1 : 0, roar: q0 < 44 ? 1 : Math.max(0, 1 - (q0 - 44) / 10), glow: 1, t: [[lerp(-128, -92, a), lerp(-226, -178, a), 1], [lerp(128, 88, a), lerp(-226, -172, a), 1]] }, 2, x, yl, f, k);
    lowres(q => { for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, h = 14 + noise(i + (t >> 2)) * 26, px = x + s * (34 + (i % 6) * 13) * k * .8; poly(q, [[px - 6, 410], [px + 6, 410], [px + s * 8, 410 - h]], LILA[2 + i % 2]); } ember(q, x, 408, t, 40, 330, 300); });
    const v = ease(clamp((q0 - 36) / 9, 0, 1)), px = lerp(x < 400 ? 900 : -420, x < 400 ? 424 : 22, v); box(px + 24, 226, 312, 128, '#140d24', '#8a4be8'); g.fillStyle = '#b57bff'; g.fillRect(px + 24, 226, 8, 128); const h0 = clamp((q0 - 40) / 6, 0, 1); if (h0) han(g, '入', px + 104, 290 + (q0 > 45 && q0 < 50 ? (q0 % 2 ? 3 : -3) : 0), lerp(6, 2.3, ease(h0)), h0);
    cineText('DKDZ', px + 188, 270, 22, '#e2c8ff', 1, 'left'); cineText('NHẬP', px + 186, 322, 42, '#ffffff', 1, 'left'); bars(clamp((CT.hit - t) / 8, 0, 1));
  }
  g.restore();
}

