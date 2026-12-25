/* Nước của Nguyên Nguyễn (dạng 1 xanh dương, dạng 3 đỏ lửa). Vệt nước chỉ có khi tay chuyển động: đứng im là không có gì.
 * a.trail: các điểm bàn tay đã đi qua, mới nhất đứng đầu, hai tay để chung một mảng phẳng (h: tay nào) cho camera sân đấu dời theo.
 * Mỗi điểm: x y chỗ đứng, u v vận tốc trôi, s tốc độ tay lúc thả, d sức sống từ 1 về 0. Tay dừng thì sức sống tụt hết trong khoảng 0,15 giây. */
const handAt = (a, k = 0) => { const h = (k ? a.hnd2 : a.hnd) || [k ? -24 : 60, -110]; return [a.x + h[0] * SPRK * a.face * (a.hs || 1), GY - a.alt + h[1] * SPRK]; };
const roi = (x, y, t) => Math.sin(x * .021 + t * .031) + .6 * Math.sin(y * .037 - t * .047 + 1.7) + .4 * Math.sin((x + y) * .053 + t * .083); // gió rối: êm, không lặp đều
const NGUONG = 2.4; // tay (hoặc người) nhanh hơn chừng này pixel mỗi khung mới ra nước
function ribbonStep(a) {
  if (a.form !== 1) { a.trail = null; return; }
  const L = a.trail || (a.trail = []), M = a.tayCu || (a.tayCu = [null, null]), an = (a.pose.al ?? 1) < .3 || ['down', 'lose', 'hit', 'stun', 'launch', 'win'].includes(a.an), danh = !FREE.includes(a.an) && !/^(hit|stun|launch|down|lose|jump|dash|win)$/.test(a.an);
  a.flow1 = lerp(a.flow1 ?? 0, danh ? 1 : 0, danh ? .35 : .08); const than = Math.hypot(a.x - (a.nx ?? a.x), a.alt - (a.ny ?? a.alt)); a.nx = a.x; a.ny = a.alt; const O = [];
  for (let s = 0; s < 2; s++) {
    const [hx, hy] = handAt(a, s), c = M[s], dx = c ? hx - c.x : 0, dy = c ? hy - c.y : 0, far = Math.hypot(dx, dy), nhay = far > 170; let P = nhay ? [] : L.filter(p => p.h === s);
    const V = a.vt || (a.vt = [0, 0]); V[s] = lerp(V[s], nhay ? 0 : Math.max(far, than < 60 ? than : 0), .4); const di = !an && V[s] > NGUONG, nhanh = clamp(V[s] / 20, 0, 1), song = lerp(35, 55, nhanh); M[s] = { x: hx, y: hy };
    if (di && !nhay && (far > .8 || !P.length)) P.unshift({ h: s, x: hx, y: hy, u: clamp(dx * .1, -4, 4), v: clamp(dy * .1, -4, 4), s: V[s], d: 1 });
    const tat = di ? 1 / song : danh ? 1 / 15 : 1 / 9, n = P.length;
    for (let i = 0; i < n; i++) { const p = P[i], k = 1 - p.d; p.d -= tat; p.u = p.u * .93 + roi(p.y, p.x + s * 300, T) * .05 * (.3 + k); p.v = p.v * .93 + roi(p.x + s * 300, p.y, T) * .07 * (.3 + k) + (a.xich ? -.03 : .008); p.x += p.u; p.y = Math.min(p.y + p.v, GY - 1); }
    for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i - 1], c2 = P[i + 1], w = i < 8 ? .26 : .07; p.x += ((q.x + c2.x) / 2 - p.x) * w; p.y += ((q.y + c2.y) / 2 - p.y) * w; } // sức căng mặt nước: chỗ tay đổi hướng gắt tự bo tròn
    if (!stop && n > 2) { const nn = di ? (danh ? 2 : .3 + nhanh) : 2.2; for (let q = Math.random() < nn % 1 ? Math.ceil(nn) : nn | 0; q > 0; q--) { const p = P[Math.random() ** 1.4 * n | 0], f = di ? .4 + .6 * nhanh : .15; suong(p.x + rnd(-5, 5), p.y + rnd(-5, 5), p.u * 1.3 + rnd(-1.6, 1.6) * f, p.v * 1.3 + rnd(-1.8, 1) * f, a, f); } } // giọt nước văng khỏi mép; vệt đang tan thì vỡ thành sương
    for (const p of P) if (p.d > 0) O.push(p);
  }
  a.trail = O;
}
// hạt sương rời khỏi thân vệt, chậm dần rồi tắt; dạng 3 là tàn lửa bay lên
function suong(x, y, u, v, a, f) {
  const C = wat(a), hot = !!a.xich, r = rnd(1.3, 2 + f * 1.4), life = 14 + Math.random() * 14 | 0, c = Math.random() < .45 ? C.loi : Math.random() < .5 ? C.van[0] : C.vien;
  add(life, t => { const k = 1 - t / life, d = (1 - .9 ** t) / .1; g.save(); g.globalAlpha = k * .95; cell(x + u * d, y + v * d + (hot ? -.022 : .03) * t * t, Math.max(1, r * (.5 + .5 * k)), c); g.restore(); });
}
/* Vân nước (caustics): mạng lưới sáng như đáy hồ bơi, vẽ sẵn một lần thành ô 128 điểm lặp khít bốn phía. Nét sáng là chỗ hai ô Voronoi giáp nhau, bẻ cong bằng sóng sin. */
function vanNuoc([c0, c1]) {
  const n = 128, [cv, c] = mk(n, n), I = c.createImageData(n, n), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = hex(c0), B = hex(c1), P = Array.from({ length: 22 }, (_, i) => [hash(i * 3 + 1) * n, hash(i * 7 + 2) * n]), q = 6.2832 / n, vong = d => { d = Math.abs(d) % n; return d > n / 2 ? n - d : d; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x + 5 * Math.sin(y * q * 2) + 3 * Math.sin((x + y) * q * 3), Y = y + 5 * Math.sin(x * q * 2 + 1) + 3 * Math.cos((x - y) * q * 3); let a = 1e9, b = 1e9; for (const [px, py] of P) { const d = Math.hypot(vong(X - px), vong(Y - py)); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const e = b - a, k = Math.exp(-e / 2.6), m = clamp(k * 1.5 - .5, 0, 1), i = (y * n + x) * 4; for (let j = 0; j < 3; j++) I.data[i + j] = lerp(A[j], B[j], m); I.data[i + 3] = 255 * clamp(k * 1.25 - .06, 0, 1); }
  c.putImageData(I, 0, 0); return main.createPattern(cv, 'repeat');
}
AQUA.mau = vanNuoc(AQUA.van); FIRE.mau = vanNuoc(FIRE.van);
// dải thuôn hai đầu theo danh sách điểm: w(i) nửa bề rộng; shift lệch sang một bên (số, hoặc hàm theo chiều dài)
function band(P, w, c, al, shift = 0) {
  const L = [], Q = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / (n - 1), r = w(u), o = (typeof shift === 'function' ? shift(u) : shift) * r; L.push([P[i][0] + nx * (r + o), P[i][1] + ny * (r + o)]); Q.push([P[i][0] - nx * (r - o), P[i][1] - ny * (r - o)]); }
  const A = g.globalAlpha; g.globalAlpha = A * al; poly([...L, ...Q.reverse()], c); g.globalAlpha = A;
}
// đường cong Catmull-Rom qua các điểm
function cong(P) {
  const O = [], n = P.length, N = P[0].length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], m = clamp(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5 | 0, 1, 6);
    for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t, o = []; for (let k = 0; k < N; k++) o.push(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)); O.push(o); } } O.push(P[n - 1]); return O;
}
/* Một dòng nước: quầng sáng ngoài, lót đậm, thân xanh, vân nước trôi bên trong, chỗ sát tay sáng trắng. Hai mép gợn khác nhau nên không ra dải băng.
 * tan = 1: mờ dần về đuôi (chồng các đoạn ngắn dần); 0: đều cả dải (nét vẽ tự thuôn hai đầu). [mx, my]: hướng vân trôi. */
function dong(P, w, C, al = 1, tan = 0, mx = 1, my = .35) {
  const A = g.globalAlpha, O = g.globalCompositeOperation, n = P.length, doan = tan ? [[1, .34], [.78, .3], [.55, .22], [.32, .14]] : [[1, 1]]; if (n < 3) return;
  const hot = C === FIRE, gon = u => 1 + .2 * Math.sin(u * n * .23 - T * .31) + .13 * Math.sin(u * n * .51 + T * .22 + 2), lech = u => .3 * Math.sin(u * n * .17 - T * .19 + 1) + .16 * Math.sin(u * n * .43 + T * .27); C.mau.setTransform(new DOMMatrix([.62, 0, 0, .62, -mx * T * 2.1 % 79.36, -my * T * 2.1 % 79.36]));
  for (const [q, k] of doan) { const m = Math.max(3, Math.round(n * q)), S = m === n ? P : P.slice(0, m), v = q === 1 ? u => w(u) * gon(u) : u => w(u * q) * gon(u * q) * Math.min(1, (1 - u) * 3.5), l = u => lech(u * q), a = al * k; g.globalAlpha = A;
    g.globalCompositeOperation = 'lighter'; band(S, u => v(u) * 2.3, C.quang, (hot ? .05 : .1) * a, l); band(S, u => v(u) * 1.55, C.quang, (hot ? .1 : .2) * a, l);
    g.globalCompositeOperation = 'source-over'; band(S, u => v(u) * (hot ? 1 : 1.12) + (hot ? .45 : .5), C.vien, (hot ? .5 : .6) * a, l); band(S, v, C.lot, hot ? Math.min(.96, 1.9 * a) : .85 * a, l);
    g.globalCompositeOperation = 'lighter'; band(S, v, C.than, (hot ? .5 : .38) * a, l); band(S, u => v(u) * .94, C.mau, (hot ? .5 : .95) * a, l); }
  g.globalAlpha = A; if (tan) { const S = P.slice(0, Math.max(3, n * .24 | 0)); band(S, u => w(u * .24) * .75 * (1 - u) ** .8, hot ? C.van[0] : C.van[1], (hot ? .28 : .4) * al); band(S, u => w(u * .24) * (hot ? .22 : .4) * (1 - u), C.loi, .8 * al); } else band(P, u => w(u) * (hot ? .09 : .16) + .1, C.loi, .7 * al, u => lech(u) * 3);
  g.globalAlpha = A; g.globalCompositeOperation = O;
}
function ribbonDraw(a) {
  if (a.form !== 1 || !a.trail || !a.trail.length || (a.pose.al ?? 1) < .3) return; const C = wat(a), f = a.flow1 || 0; g.save();
  for (let s = 0; s < 2; s++) {
    const D = []; let v = 0, song = 0; for (const p of a.trail) { if (p.h !== s) continue; if (!D.length) song = p.d; const l = D[D.length - 1]; v = lerp(v, p.s, .3); if (!l || Math.hypot(p.x - l[0], p.y - l[1]) > 1.4) D.push([p.x, p.y, v, p.d]); }
    if (D.length < 3) continue; const [hx, hy] = handAt(a, s); if (song > .9) D[0] = [hx, hy, D[0][2], D[0][3]];
    const P = cong(D), m = P.length - 1, dau = clamp(song * 1.15, 0, 1), w = u => { const p = P[Math.min(m, u * m | 0)], nhanh = clamp(p[2] / 20, 0, 1); return (2.6 + 3.2 * f + 4 * nhanh) * (.42 + .58 * Math.sin(Math.min(1, u * 3.2) * 1.571)) * (1 - u) ** .95 * clamp(p[3] * 1.8, 0, 1) * (.45 + .55 * dau); };
    const e = P[Math.min(m, 8)], dx = P[0][0] - e[0], dy = P[0][1] - e[1], l = Math.hypot(dx, dy) || 1; dong(P, w, C, (.86 + .14 * f) * dau, 1, -dx / l, -dy / l);
    const dai = clamp((m - 10) / 24, 0, 1) * dau; if (dai > .05) for (let j = 0; j < 2; j++) { const X = P.map(([x, y], i) => { const b = P[Math.max(0, i - 1)], c = P[Math.min(m, i + 1)], l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, u = i / m, o = Math.sin(u * (6 + j * 2.7) - T * .16 + j * 2.6 + s) * (3 + 8 * u) * Math.min(1, u * 5); return [x - (c[1] - b[1]) / l * o, y + (c[0] - b[0]) / l * o]; }); // tia mảnh tách khỏi thân
      band(X, u => 1.5 * (1 - u) + .1, C.quang, .5 * dai); g.globalCompositeOperation = 'lighter'; band(X, u => .7 * (1 - u) ** .8 + .1, C === FIRE ? C.van[0] : C.van[1], .75 * dai); g.globalCompositeOperation = 'source-over'; } } g.restore();
}
// giọt nước (dạng 3: tàn lửa bay lên) văng theo quán tính
function drops(x, y, n, C, dx = 0, dy = -1, sp = 4, life = 22) {
  const hot = C === FIRE, p = Array.from({ length: n }, () => [rnd(-1, 1) + dx, rnd(-1, .5) + dy, rnd(.4, 1) * sp, rnd(1.5, 3.6)]);
  add(life, t => { const k = 1 - t / life; for (const [i, [u, v, s, r]] of p.entries()) { g.globalAlpha = Math.min(1, k * 1.7); cell(x + u * s * t, y + v * s * t + (hot && i % 2 ? -.02 : .13) * t * t, Math.max(1, r * (.4 + .6 * k)), i % 3 ? C.b : hot ? C.spark : C.w); } g.globalAlpha = 1; });
}
// nét thư pháp: cung elip quanh người, vẽ ra trong vài khung rồi cuốn đuôi. o: [dx, dy, rx, ry, góc nghiêng, a0, a1, bề rộng]; góc 0 là phía trước, âm là lên
function stroke(a, o, big = 1) {
  const [dx, dy, rx, ry, rot, a0, a1, w] = o, f = a.face, C = wat(a), life = 17, cr = Math.cos(rot * R), sr = Math.sin(rot * R), at = (an, k = 1) => { const x = Math.cos(an * R) * rx * k, y = Math.sin(an * R) * ry * k; return [a.x + f * (dx + x * cr - y * sr), GY - a.alt + dy * .82 + x * sr + y * cr]; };
  const lop = (s0, s1) => t => { const hd = ease(Math.min(1, (t + 1) / 6)), tl = clamp((t - 4) / 12, 0, 1) ** .8 * hd; if (hd - tl < .02) return; // sợi chính trước người, hai sợi phụ sau người để không che mặt
    for (let s = s0; s < s1; s++) { const P = []; for (let i = 0; i <= 18; i++) P.push(at(lerp(a0, a1, clamp(lerp(tl, hd, i / 18) - s * .045, 0, 1)), 1 - s * .15 + Math.sin(i * .6 + s * 2 + t * .3) * .02)); const wd = u => (w * big * (s ? .85 - s * .2 : .62)) * Math.sin(Math.PI * Math.min(1, u * .86 + .1)) ** .8 * (1 - t / life * .5) * .5 + .3;
      dong(P, u => wd(u) * (s ? .8 : .62), C, s ? .7 : .8); } };
  add(life, lop(1, 3), null, 1); add(life, lop(0, 1), t => { if (t === 5) { const [x, y] = at(a1), [u, v] = at(a1 - Math.sign(a1 - a0) * 12), l = Math.hypot(x - u, y - v) || 1; drops(x, y, 5 + w / 4 | 0, C, (x - u) / l * 1.3, (y - v) / l * 1.3 - .3, 3); } });
}
// vòng nước bung: cú chưởng, Phá Lãng
function splash(x, y, r, C, n = 14, flat = 1) {
  add(20, t => { const k = ease(t / 20), al = 1 - t / 20; g.globalAlpha = al; for (const [q, w, c, A] of [[1, 7, C.deep, .35], [1, 5, C.a, .7], [.93, 2.4, C.w, .95], [.68, 3, C.b, .6]]) { g.globalAlpha = al * A; g.strokeStyle = c; g.lineWidth = Math.max(.6, w * (1 - k * .7)); g.beginPath(); for (let i = 0; i <= 72; i++) { const an = i / 72 * 6.283, q2 = r * k * q * (1 + Math.sin(an * 5 + t * .4) * .022 + Math.sin(an * 11 - t * .3) * .012); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * q2, y + Math.sin(an) * q2 * flat); } g.stroke(); } g.globalAlpha = 1; });
  drops(x, y, n, C, 0, -.4, r / 16);
}
// hơi nước: cụm mờ nở ra bay lên
function steam(x, y, n, C, r = 9, life = 30) { const p = Array.from({ length: n }, () => [rnd(-1, 1), rnd(.6, 1.6), rnd(.5, 1) * r, rnd(-8, 8)]); add(life, t => { const k = t / life; for (const [u, v, s, o] of p) { g.globalAlpha = .26 * (1 - k); disc(x + o + u * t * 1.1, y - v * t, s * (.6 + k * 1.3), C === FIRE ? '#ffc9a0' : '#e8f7fb'); } g.globalAlpha = 1; }); }
// vòng xoáy Nghịch Lưu: hai nhánh nước đối xứng quay thành vòng tròn trước mặt, tan khi rời thế
function vortex(a, n) {
  const f = a.face, C = wat(a), un = a.an;
  add(n, t => { if (a.an !== un) return; const k = ease(clamp(t / 6, 0, 1)) * clamp((n - t) / 5, 0, 1), x = a.x + 34 * f, y = GY - a.alt - 76, r = 52 * k; if (r < 2) return; g.globalAlpha = .13 * k; g.fillStyle = C.a; g.beginPath(); g.ellipse(x, y, r * .8, r * 1.05, 0, 0, 6.283); g.fill(); g.globalAlpha = 1;
    for (let j = 0; j < 2; j++) for (let s = 0; s < 2; s++) { const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, an = (t * .36 - u * 3.9 + j * Math.PI) * f, q = r * (1 - s * .27 - u * .12); P.push([x + Math.cos(an) * q * .8, y + Math.sin(an) * q * 1.05]); } const w = u => (s ? 3.6 : 6.4) * Math.min(1, u * 9 + .2) * (1 - u) ** .7 * k + .3; dong(P, u => w(u) * .8, C, .95); }
    for (let i = 0; i < 8; i++) { const an = t * .3 * f + i * .785, q = r * (.35 + .75 * hash(i)); g.globalAlpha = .8; cell(x + Math.cos(an) * q * .8, y + Math.sin(an) * q * 1.05, i % 3 ? 2 : 3, C.w); } g.globalAlpha = 1; });
}
// lốc lụa quấn quanh địch: nửa sau vẽ dưới người, nửa trước vẽ đè
function whirl(a, tg, n) {
  const C = wat(a), un = a.an, half = back => t => { if (a.an !== un) return; const k = ease(clamp(t / 8, 0, 1)) * clamp((n - t) / 7, 0, 1), x = tg.x, y0 = GY - (tg.alt || 0);
    for (let j = 0; j < 4; j++) { const P = [], h = 18 + j * 36 + Math.sin(t * .12 + j) * 5, rx = (40 + j * 7) * k, tilt = Math.sin(j * 2 + t * .05) * 9; for (let i = 0; i <= 16; i++) { const an = (back ? Math.PI : 0) + i / 16 * Math.PI; P.push([x + Math.cos(an) * rx, y0 - h + Math.sin(an) * 11 * k + Math.cos(an) * tilt]); }
      const ph = t * .34 + j * 1.6 + (back ? Math.PI : 0), w = u => (6.6 * k) * (.35 + .65 * Math.abs(Math.sin(u * Math.PI / 2 - ph / 2))) + .4, d = back ? .55 : 1; dong(P, u => w(u) * .8, C, d); } g.globalAlpha = 1; };
  add(n, half(true), null, 1); add(n, half(false), t => { if (a.an === un && t % 4 === 0) { drops(tg.x + rnd(-40, 40), GY - (tg.alt || 0) - rnd(20, 130), 2, C, 0, -.6, 3, 16); if (a.xich && t % 8 === 0) steam(tg.x + rnd(-30, 30), GY - rnd(30, 110), 1, C, 8, 22); } });
}
// nước cuộn xoắn quanh cánh tay lúc lướt Xung Ba
function coil(a, n) { const C = wat(a), un = a.an; add(n, t => { if (a.an !== un) return; for (const s of [0, 1]) { const [x, y] = handAt(a, s), P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, r = 11 * (1 - u * .5); P.push([x + 10 * a.face - a.face * u * 78, y + Math.sin(u * 13 - t * .8 + s * 3.1) * r]); } const w = u => 4.6 * (1 - u) ** .6 + .3; dong(P, u => w(u) * .8, C, 1); } }); }
const cineText = (s, x, y, size, col, al = 1, align = 'center') => { g.globalAlpha = Math.max(0, al); g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size / 9); g.strokeStyle = '#08070b'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; };
// Phá Lãng: đủ tầng tích thì sóng vỡ, xuyên đỡ
function phaLang(a, tg) {
  const C = wat(a), x = tg.x, y = GY - 78 - (tg.alt || 0); splash(x, y, 96, C, 26); splash(x, y, 58, C, 8, .5); if (a.xich) steam(x, y, 8, C, 13); jolt(.05, a.face > 0 ? 0 : 180, 5, 200); burstSfx(a.xich);
  add(40, t => cineText('PHÁ LÃNG!', x, y - 72 - t * .5, 19, C.w, Math.min(1, (40 - t) / 12)));
}
