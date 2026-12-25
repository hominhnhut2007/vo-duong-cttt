/* Nước của Nguyên Nguyễn: trong suốt, không viền, nhiều nhất hai lớp (thân nước mờ, một vệt sáng mảnh). Không stroke, không shadowBlur.
 * Vệt nước chỉ có khi tay chuyển động: đứng im là không có gì.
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
    for (let i = 0; i < n; i++) { const p = P[i], k = 1 - p.d; p.d -= tat; p.u = p.u * .93 + roi(p.y, p.x + s * 300, T) * .05 * (.3 + k); p.v = p.v * .93 + roi(p.x + s * 300, p.y, T) * .07 * (.3 + k) + .008; p.x += p.u; p.y = Math.min(p.y + p.v, GY - 1); }
    for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i - 1], c2 = P[i + 1], w = i < 8 ? .26 : .07; p.x += ((q.x + c2.x) / 2 - p.x) * w; p.y += ((q.y + c2.y) / 2 - p.y) * w; } // sức căng mặt nước: chỗ tay đổi hướng gắt tự bo tròn
    if (!stop && n > 2) { const nn = di ? (danh ? 2 : .3 + nhanh) : 2.2; for (let q = Math.random() < nn % 1 ? Math.ceil(nn) : nn | 0; q > 0; q--) { const p = P[Math.random() ** 1.4 * n | 0], f = di ? .4 + .6 * nhanh : .15; suong(p.x + rnd(-5, 5), p.y + rnd(-5, 5), p.u * 1.3 + rnd(-1.6, 1.6) * f, p.v * 1.3 + rnd(-1.8, 1) * f, a, f); } } // giọt nước văng khỏi mép; vệt đang tan thì vỡ thành sương
    for (const p of P) if (p.d > 0) O.push(p);
  }
  a.trail = O;
}
// giọt nhỏ rời khỏi thân vệt, chậm dần rồi tắt
function suong(x, y, u, v, a, f) {
  const r = rnd(1, 1.6 + f), life = 12 + Math.random() * 12 | 0, c = Math.random() < .5 ? AQUA.w : AQUA.b;
  add(life, t => { const k = 1 - t / life, d = (1 - .9 ** t) / .1; g.globalAlpha = k * .8; cell(x + u * d, y + v * d + .03 * t * t, Math.max(1, r * (.5 + .5 * k)), c); g.globalAlpha = 1; });
}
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
/* Một dòng nước: thân mờ nhìn xuyên được, thêm một vệt sáng mảnh. Hết.
 * tan = 1: đậm nhất ở đầu (khoảng 0,6), mờ dần về 0 ở đuôi (chồng các đoạn ngắn dần); 0: đều cả dải (nét vẽ tự thuôn hai đầu). */
function dong(P, w, C, al = 1, tan = 0) {
  const n = P.length; if (n < 3) return; const lech = u => .22 * Math.sin(u * n * .19 - T * .2);
  if (!tan) { band(P, w, C.a, .5 * al, lech); band(P, u => w(u) * .13 + .15, C.w, .8 * al, u => lech(u) * 4); bongBot(P, w, C, al, 0); return; }
  for (const q of [1, .76, .52, .3]) { const m = Math.max(3, Math.round(n * q)); band(m === n ? P : P.slice(0, m), q === 1 ? w : u => w(u * q) * Math.min(1, (1 - u) * 3.5), C.a, .2 * al, u => lech(u * q)); }
  const S = P.slice(0, Math.max(3, n * .7 | 0)); band(S, u => (w(u * .7) * .12 + .15) * (1 - u), C.w, .8 * al, u => lech(u * .7) * 4); bongBot(P, w, C, al, 1);
}
// bọt trắng li ti bám hai mép nước, trôi dần về đuôi
function bongBot(P, w, C, al, tan) {
  const n = P.length, m = Math.min(9, n >> 2), A = g.globalAlpha; for (let i = 0; i < m; i++) { const u = (i / m + hash(i + 3) * .1 + T * .012) % 1, k = Math.min(n - 1, u * n | 0), p = P[k], q = P[Math.max(0, k - 1)], c = P[Math.min(n - 1, k + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1, h = w(u); if (h < 1.6) continue; const o = (i % 2 ? 1 : -1) * h * (.75 + .3 * hash(i * 7)); g.globalAlpha = A * al * .85 * (tan ? 1 - u : 1); cell(p[0] - (c[1] - q[1]) / l * o, p[1] + (c[0] - q[0]) / l * o, h > 6 && i % 3 === 0 ? 3 : 2, C.w); } g.globalAlpha = A;
}
// lưỡi khí nén: cung mỏng cong về phía trước, tâm (x, y), xoay k
function luoiKhi(x, y, rx, ry, k, f, day, al = 1) { const P = []; for (let i = 0; i <= 18; i++) { const a = (i / 18 - .5) * 2.5, u = Math.cos(a) * rx, v = Math.sin(a) * ry; P.push([x + (u * Math.cos(k) - v * Math.sin(k)) * f, y + u * Math.sin(k) + v * Math.cos(k)]); } dong(P, u => day * Math.sin(Math.PI * u) ** .8, AQUA, al); }
function ribbonDraw(a) {
  if (a.form !== 1 || !a.trail || !a.trail.length || (a.pose.al ?? 1) < .3) return; const C = wat(a), f = a.flow1 || 0;
  for (let s = 0; s < 2; s++) {
    const D = []; let v = 0, song = 0; for (const p of a.trail) { if (p.h !== s) continue; if (!D.length) song = p.d; const l = D[D.length - 1]; v = lerp(v, p.s, .3); if (!l || Math.hypot(p.x - l[0], p.y - l[1]) > 1.4) D.push([p.x, p.y, v, p.d]); }
    if (D.length < 3) continue; if (song > .9) { const [hx, hy] = handAt(a, s); D[0] = [hx, hy, D[0][2], D[0][3]]; }
    const P = cong(D), m = P.length - 1, dau = clamp(song * 1.15, 0, 1); dong(P, u => { const p = P[Math.min(m, u * m | 0)]; return (2.4 + 2.6 * f + 3.4 * clamp(p[2] / 20, 0, 1)) * (.45 + .55 * Math.sin(Math.min(1, u * 3.2) * 1.571)) * (1 - u) ** .95 * clamp(p[3] * 1.8, 0, 1); }, C, dau, 1);
  }
}
// giọt nước văng theo quán tính
function drops(x, y, n, C, dx = 0, dy = -1, sp = 4, life = 22) {
  const p = Array.from({ length: n }, () => [rnd(-1, 1) + dx, rnd(-1, .5) + dy, rnd(.4, 1) * sp, rnd(1.2, 2.8)]);
  add(life, t => { const k = 1 - t / life; for (const [i, [u, v, s, r]] of p.entries()) { g.globalAlpha = Math.min(1, k * 1.7) * .75; cell(x + u * s * t, y + v * s * t + .13 * t * t, Math.max(1, r * (.4 + .6 * k)), i % 3 ? C.a : C.w); } g.globalAlpha = 1; });
}
// nét thư pháp: cung elip quanh người, vẽ ra trong vài khung rồi cuốn đuôi. o: [dx, dy, rx, ry, góc nghiêng, a0, a1, bề rộng]; góc 0 là phía trước, âm là lên
function stroke(a, o, big = 1) {
  const [dx, dy, rx, ry, rot, a0, a1, w] = o, f = a.face, C = wat(a), life = 17, cr = Math.cos(rot * R), sr = Math.sin(rot * R), at = (an, k = 1) => { const x = Math.cos(an * R) * rx * k, y = Math.sin(an * R) * ry * k; return [a.x + f * (dx + x * cr - y * sr), GY - a.alt + dy * .82 + x * sr + y * cr]; };
  const lop = (s0, s1) => t => { const hd = ease(Math.min(1, (t + 1) / 6)), tl = clamp((t - 4) / 12, 0, 1) ** .8 * hd; if (hd - tl < .02) return; // sợi chính trước người, hai sợi phụ sau người để không che mặt
    for (let s = s0; s < s1; s++) { const P = []; for (let i = 0; i <= 18; i++) P.push(at(lerp(a0, a1, clamp(lerp(tl, hd, i / 18) - s * .045, 0, 1)), 1 - s * .15 + Math.sin(i * .6 + s * 2 + t * .3) * .02)); const wd = u => (w * big * (s ? .85 - s * .2 : .62)) * Math.sin(Math.PI * Math.min(1, u * .86 + .1)) ** .8 * (1 - t / life * .5) * .5 + .3;
      dong(P, u => wd(u) * (s ? .8 : .62), C, s ? .7 : .8); } };
  add(life, lop(1, 3), null, 1); add(life, lop(0, 1), t => { if (t === 5) { const [x, y] = at(a1), [u, v] = at(a1 - Math.sign(a1 - a0) * 12), l = Math.hypot(x - u, y - v) || 1; drops(x, y, 5 + w / 4 | 0, C, (x - u) / l * 1.3, (y - v) / l * 1.3 - .3, 3); } });
}
// vòng nước bung: một vành mờ nở ra, mép trong có vệt sáng
function splash(x, y, r, C, n = 14, flat = 1) {
  add(18, t => { const k = ease(t / 18), al = 1 - t / 18, vanh = (R1, R0, c, o) => { g.globalAlpha = o; g.fillStyle = c; g.beginPath(); for (const [R, s] of [[R1, 1], [R0, -1]]) for (let i = 0; i <= 48; i++) { const an = i / 48 * 6.283 * s, q = R * (1 + Math.sin(an * 5 + t * .4) * .025); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * q, y + Math.sin(an) * q * flat); } g.fill('evenodd'); };
    const R = r * k, d = Math.max(1, r * .16 * (1 - k * .8)); vanh(R, Math.max(0, R - d), C.a, .5 * al); vanh(R - d * .4, Math.max(0, R - d * .4 - 1.2), C.w, .8 * al); g.globalAlpha = 1; });
  drops(x, y, n, C, 0, -.4, r / 16);
}
// hơi nước: cụm mờ nở ra bay lên
function steam(x, y, n, C, r = 9, life = 30) { const p = Array.from({ length: n }, () => [rnd(-1, 1), rnd(.6, 1.6), rnd(.5, 1) * r, rnd(-8, 8)]); add(life, t => { const k = t / life; for (const [u, v, s, o] of p) { g.globalAlpha = .26 * (1 - k); disc(x + o + u * t * 1.1, y - v * t, s * (.6 + k * 1.3), '#e8f7fb'); } g.globalAlpha = 1; }); }
const cineText = (s, x, y, size, col, al = 1, align = 'center') => { g.globalAlpha = Math.max(0, al); g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size / 9); g.strokeStyle = '#08070b'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; };
