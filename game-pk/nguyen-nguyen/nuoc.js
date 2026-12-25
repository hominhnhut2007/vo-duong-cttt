/* Nước của Nguyên Nguyễn (dạng 1 xanh nhạt, dạng 3 đỏ cam). Hai vệt nước chảy ra từ hai lòng bàn tay, luôn bật; ra đòn thì bung thành nét thư pháp.
 * Vệt là lịch sử chỗ bàn tay đi qua: mỗi nhịp thả một điểm mới, điểm cũ trôi theo quán tính cộng gió rối rồi tan. Chỉ số trong a.trail chính là tuổi
 * (0 là mới nhất; hai tay nối liền nhau) để camera sân đấu trôi thì điểm trôi theo. */
const RN = 40, handAt = (a, k = 0) => { const h = (k ? a.hnd2 : a.hnd) || [k ? -24 : 60, -110]; return [a.x + h[0] * SPRK * a.face * (a.hs || 1), GY - a.alt + h[1] * SPRK]; };
const roi = (x, y, t) => Math.sin(x * .021 + t * .031) + .6 * Math.sin(y * .037 - t * .047 + 1.7) + .4 * Math.sin((x + y) * .053 + t * .083); // gió rối: êm, không lặp đều
function ribbonStep(a) {
  if (a.form !== 1) { a.trail = null; return; }
  if (!a.trail || a.trail.length !== RN * 2) a.trail = Array.from({ length: RN * 2 }, (_, i) => { const [x, y] = handAt(a, i >= RN ? 1 : 0); return { x: x - a.face * (i % RN) * 1.7, y, u: -a.face, v: 0, s: 0 }; });
  const max = a.xich ? 3 : 5, danh = !FREE.includes(a.an) && !/^(hit|stun|launch|down|lose|jump|guard)$/.test(a.an), chay = /^(run|dash|jump)$/.test(a.an), want = danh ? 1 : chay ? .5 : .12 * (a.tich || 0) / max;
  a.flow1 = lerp(a.flow1 ?? 0, want, want > (a.flow1 || 0) ? .3 : .06); const f = a.flow1;
  for (let s = 0; s < 2; s++) { const at = s * RN, [hx, hy] = handAt(a, s), h = a.trail[at], far = Math.hypot(hx - h.x, hy - h.y);
    if (far > 170) for (let i = 0; i < RN; i++) Object.assign(a.trail[at + i], { x: hx, y: hy, u: 0, v: 0, s: 0 });
    const last = a.trail[at + RN - 1]; for (let i = RN - 1; i > 0; i--) a.trail[at + i] = a.trail[at + i - 1]; // già thêm một nhịp
    const du = far > 170 ? 0 : hx - h.x, dv = far > 170 ? 0 : hy - h.y; a.trail[at] = Object.assign(last, { x: hx, y: hy, u: clamp(du * .12, -5, 5) - a.face * (2.5 + .3 * f), v: clamp(dv * .12, -4, 4) + (.55 + .5 * f) * Math.sin(T * .13 + s * 2.4 + .8 * roi(s * 210, 40, T)), s: Math.hypot(du, dv) });
    for (let i = 1; i < RN; i++) { const p = a.trail[at + i], k = i / RN, r = .05 + .13 * k; p.u = p.u * .982 + roi(p.y, p.x + s * 300, T) * r * .5; p.v = p.v * .965 + roi(p.x + s * 300, p.y, T) * r + (a.xich ? -.035 : p.y > GY - 26 ? -.12 : .006); p.x += p.u; p.y = Math.min(p.y + p.v, GY - 1); }
    for (let z = 0; z < 2; z++) for (let i = 1; i < RN - 1; i++) { const p = a.trail[at + i], q = a.trail[at + i - 1], c = a.trail[at + i + 1], w = .34; p.x += ((q.x + c.x) / 2 - p.x) * w; p.y += ((q.y + c.y) / 2 - p.y) * w; } // sức căng mặt nước: chỗ tay đổi hướng gắt tự bo tròn
    if (!stop && (a.pose.al ?? 1) > .5 && !['down', 'lose'].includes(a.an)) { const n = f > .75 ? 2 : f > .3 ? T % 3 === 0 : T % 16 === s * 8; for (let q = 0; q < n; q++) { const i = 1 + Math.random() * (10 + 20 * f) | 0, p = a.trail[at + i]; suong(p.x + rnd(-4, 4), p.y + rnd(-4, 4), p.u * 1.2 + rnd(-1, 1) * (.4 + f * 1.4), p.v * 1.2 + rnd(-1, .6) * (.4 + f * 1.2), a, f); } } }
}
// hạt sương rời khỏi thân vệt, chậm dần rồi tắt; dạng 3 là tàn lửa bay lên
function suong(x, y, u, v, a, f) {
  const C = wat(a), hot = !!a.xich, r = rnd(1.2, 1.9 + f), life = 16 + Math.random() * 12 | 0, c = Math.random() < .5 ? C.loi : hot ? C.spark : C.than;
  add(life, t => { const k = 1 - t / life, d = (1 - .9 ** t) / .1; g.save(); g.globalAlpha = k * .9; g.globalCompositeOperation = 'lighter'; cell(x + u * d, y + v * d + (hot ? -.022 : .012) * t * t, Math.max(1, r * (.5 + .5 * k)), c); g.restore(); });
}
// dải thuôn hai đầu theo danh sách điểm: w(i) nửa bề rộng
function band(P, w, c, al, shift = 0) {
  const L = [], Q = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = w(i / (n - 1)), o = shift * r; L.push([P[i][0] + nx * (r + o), P[i][1] + ny * (r + o)]); Q.push([P[i][0] - nx * (r - o), P[i][1] - ny * (r - o)]); }
  const A = g.globalAlpha; g.globalAlpha = A * al; poly([...L, ...Q.reverse()], c); g.globalAlpha = A;
}
// đường cong Catmull-Rom qua các điểm
function cong(P) {
  const O = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], m = clamp(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5 | 0, 1, 6);
    for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; O.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } O.push(P[n - 1]); return O;
}
/* Ba lớp ánh sáng cộng dồn: quầng ngoài, thân nước, lõi trắng. Lót một lớp màu thường rất mờ bên dưới, vì cộng thẳng lên thảm đỏ thì xanh hoá hồng.
 * tan = 1: mờ dần về đuôi (chồng các đoạn ngắn dần); 0: đều cả dải (nét vẽ tự thuôn hai đầu). */
function lop3(P, w, C, al = 1, tan = 0) {
  const A = g.globalAlpha, O = g.globalCompositeOperation, n = P.length, doan = tan ? [[1, .3], [.74, .3], [.5, .25], [.28, .15]] : [[1, 1]]; if (n < 3) return;
  for (const [q, k] of doan) { const m = Math.max(3, Math.round(n * q)), S = m === n ? P : P.slice(0, m), v = q === 1 ? w : u => w(u * q) * Math.min(1, (1 - u) * 4), a = al * k; g.globalAlpha = A;
    g.globalCompositeOperation = 'source-over'; band(S, v, C.lot, .62 * a); g.globalCompositeOperation = 'lighter';
    band(S, u => v(u) * 2.5, C.ngoai, .07 * a); band(S, u => v(u) * 1.6, C.ngoai, .2 * a); band(S, v, C.than, .34 * a); band(S, u => v(u) * .5, C.than, .22 * a, .7); band(S, u => v(u) * .17 + .12, C.loi, .92 * a, -1.2); }
  g.globalAlpha = A; g.globalCompositeOperation = O;
}
function ribbonDraw(a) {
  if (a.form !== 1 || !a.trail || (a.pose.al ?? 1) < .3 || ['down', 'lose'].includes(a.an)) return; const C = wat(a), f = a.flow1 || 0, n = Math.round(lerp(26, RN, f)); g.save();
  for (let s = 0; s < 2; s++) { const D = []; let v = 0; for (let i = 0; i < n; i++) { const p = a.trail[s * RN + i], l = D[D.length - 1]; v = lerp(v, p.s, .3); if (!l || i === n - 1 || Math.hypot(p.x - l[0], p.y - l[1]) > 1.2) D.push([p.x, p.y, v]); } if (D.length < 3) continue;
    const P = cong(D), m = P.length - 1, w = u => { const i = u * m | 0, nhanh = Math.min(1, P[i][2] / 22); return (2.3 + 3.1 * f) * (1 + .8 * nhanh) * (.4 + .6 * Math.min(1, u * 7)) * (1 - u) ** 1.15; };
    lop3(P, w, C, .5 + .42 * f, 1);
    if (f > .35) for (let j = 0; j < 2; j++) { const k = clamp((f - .35) / .4, 0, 1), X = P.map(([x, y], i) => { const b = P[Math.max(0, i - 1)], c = P[Math.min(m, i + 1)], l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, u = i / m, o = Math.sin(u * (7 + j * 2.5) - T * .16 + j * 2.6 + s) * (3 + 7 * u) * k * Math.min(1, u * 5); return [x - (c[1] - b[1]) / l * o, y + (c[0] - b[0]) / l * o]; }); // sợi phụ quấn quanh sợi chính
      g.globalCompositeOperation = 'lighter'; band(X, u => 1.7 * (1 - u) + .1, C.ngoai, .22 * k); band(X, u => .65 * (1 - u) ** .8 + .1, C.loi, .6 * k); g.globalCompositeOperation = 'source-over'; } } g.restore();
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
      lop3(P, u => wd(u) * (s ? .8 : .62), C, s ? .7 : .8); } };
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
    for (let j = 0; j < 2; j++) for (let s = 0; s < 2; s++) { const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, an = (t * .36 - u * 3.9 + j * Math.PI) * f, q = r * (1 - s * .27 - u * .12); P.push([x + Math.cos(an) * q * .8, y + Math.sin(an) * q * 1.05]); } const w = u => (s ? 3.6 : 6.4) * Math.min(1, u * 9 + .2) * (1 - u) ** .7 * k + .3; lop3(P, u => w(u) * .8, C, .95); }
    for (let i = 0; i < 8; i++) { const an = t * .3 * f + i * .785, q = r * (.35 + .75 * hash(i)); g.globalAlpha = .8; cell(x + Math.cos(an) * q * .8, y + Math.sin(an) * q * 1.05, i % 3 ? 2 : 3, C.w); } g.globalAlpha = 1; });
}
// lốc lụa quấn quanh địch: nửa sau vẽ dưới người, nửa trước vẽ đè
function whirl(a, tg, n) {
  const C = wat(a), un = a.an, half = back => t => { if (a.an !== un) return; const k = ease(clamp(t / 8, 0, 1)) * clamp((n - t) / 7, 0, 1), x = tg.x, y0 = GY - (tg.alt || 0);
    for (let j = 0; j < 4; j++) { const P = [], h = 18 + j * 36 + Math.sin(t * .12 + j) * 5, rx = (40 + j * 7) * k, tilt = Math.sin(j * 2 + t * .05) * 9; for (let i = 0; i <= 16; i++) { const an = (back ? Math.PI : 0) + i / 16 * Math.PI; P.push([x + Math.cos(an) * rx, y0 - h + Math.sin(an) * 11 * k + Math.cos(an) * tilt]); }
      const ph = t * .34 + j * 1.6 + (back ? Math.PI : 0), w = u => (6.6 * k) * (.35 + .65 * Math.abs(Math.sin(u * Math.PI / 2 - ph / 2))) + .4, d = back ? .55 : 1; lop3(P, u => w(u) * .8, C, d); } g.globalAlpha = 1; };
  add(n, half(true), null, 1); add(n, half(false), t => { if (a.an === un && t % 4 === 0) { drops(tg.x + rnd(-40, 40), GY - (tg.alt || 0) - rnd(20, 130), 2, C, 0, -.6, 3, 16); if (a.xich && t % 8 === 0) steam(tg.x + rnd(-30, 30), GY - rnd(30, 110), 1, C, 8, 22); } });
}
// nước cuộn xoắn quanh cánh tay lúc lướt Xung Ba
function coil(a, n) { const C = wat(a), un = a.an; add(n, t => { if (a.an !== un) return; for (const s of [0, 1]) { const [x, y] = handAt(a, s), P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, r = 11 * (1 - u * .5); P.push([x + 10 * a.face - a.face * u * 78, y + Math.sin(u * 13 - t * .8 + s * 3.1) * r]); } const w = u => 4.6 * (1 - u) ** .6 + .3; lop3(P, u => w(u) * .8, C, 1); } }); }
const cineText = (s, x, y, size, col, al = 1, align = 'center') => { g.globalAlpha = Math.max(0, al); g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size / 9); g.strokeStyle = '#08070b'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; };
// Phá Lãng: đủ tầng tích thì sóng vỡ, xuyên đỡ
function phaLang(a, tg) {
  const C = wat(a), x = tg.x, y = GY - 78 - (tg.alt || 0); splash(x, y, 96, C, 26); splash(x, y, 58, C, 8, .5); if (a.xich) steam(x, y, 8, C, 13); jolt(.05, a.face > 0 ? 0 : 180, 5, 200); burstSfx(a.xich);
  add(40, t => cineText('PHÁ LÃNG!', x, y - 72 - t * .5, 19, C.w, Math.min(1, (40 - t) / 12)));
}
