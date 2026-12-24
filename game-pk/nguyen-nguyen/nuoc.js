/* Nước của Nguyên Nguyễn (dạng 1 xanh nhạt, dạng 3 đỏ cam). Hai dải nước chảy ra từ hai bàn tay, luôn bật; ra đòn thì bung thành nét thư pháp.
 * Dải nước là dây điểm có quán tính, cất ở a.trail (hai dây nối liền nhau) để camera sân đấu trôi thì điểm trôi theo. */
const RN = 26, handAt = (a, k = 0) => { const h = (k ? a.hnd2 : a.hnd) || [k ? -24 : 60, -110]; return [a.x + h[0] * SPRK * a.face * (a.hs || 1), GY - a.alt + h[1] * SPRK]; };
function ribbonStep(a) {
  if (a.form !== 1) { a.trail = null; return; }
  if (!a.trail || a.trail.length !== RN * 2) a.trail = Array.from({ length: RN * 2 }, (_, i) => { const [x, y] = handAt(a, i >= RN ? 1 : 0); return { x: x - a.face * (i % RN) * 2, y, u: 0, v: 0 }; });
  const max = a.xich ? 3 : 5, want = !FREE.includes(a.an) && !/^(hit|stun|launch|down|lose|jump)$/.test(a.an) ? 1 : .16 + .3 * (a.tich || 0) / max; a.flow1 = lerp(a.flow1 ?? .2, want, want > (a.flow1 || 0) ? .3 : .06);
  const f = a.flow1, seg = 3.3 + 2.1 * f;
  for (let s = 0; s < 2; s++) { const at = s * RN, [hx, hy] = handAt(a, s), h = a.trail[at]; if (Math.hypot(hx - h.x, hy - h.y) > 170) for (let i = 0; i < RN; i++) Object.assign(a.trail[at + i], { x: hx, y: hy, u: 0, v: 0 }); h.x = hx; h.y = hy;
    for (let i = 1; i < RN; i++) { const p = a.trail[at + i], q = a.trail[at + i - 1];
      p.u = (p.u - a.face * .24 + Math.sin(T * .06 + i * .33 + s * 3.14) * .1) * .84; p.v = (p.v + Math.cos(T * .075 + i * .4 + s * 3.14) * .2 + (p.y > GY - 34 ? -.12 : .015)) * .84; p.x += p.u; p.y = Math.min(p.y + p.v, GY - 1);
      const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > seg) { const k = (d - seg) / d; p.x -= dx * k; p.y -= dy * k; p.u -= dx * k * .12; p.v -= dy * k * .12; } else if (d < seg * .55) { p.x += dx / d * .9 - a.face * .3; p.y += dy / d * .9; } } }
}
// dải thuôn hai đầu theo danh sách điểm: w(i) nửa bề rộng
function band(P, w, c, al, shift = 0) {
  const L = [], Q = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = w(i / (n - 1)), o = shift * r; L.push([P[i][0] + nx * (r + o), P[i][1] + ny * (r + o)]); Q.push([P[i][0] - nx * (r - o), P[i][1] - ny * (r - o)]); }
  const A = g.globalAlpha; g.globalAlpha = A * al; poly([...L, ...Q.reverse()], c); g.globalAlpha = A;
}
function ribbonDraw(a, s) {
  if (a.form !== 1 || !a.trail || (a.pose.al ?? 1) < .3 || ['down', 'lose'].includes(a.an)) return; const C = wat(a), f = a.flow1 || .2, amp = 2.2 + f * 2.4, P = [];
  for (let i = 0; i < RN; i++) { const p = a.trail[s * RN + i], q = a.trail[s * RN + Math.max(0, i - 1)], n = a.trail[s * RN + Math.min(RN - 1, i + 1)], l = Math.hypot(n.x - q.x, n.y - q.y) || 1, o = Math.sin(i * .62 - T * .2 + s * 3.14) * amp * Math.min(1, i / 6); P.push([p.x - (n.y - q.y) / l * o, p.y + (n.x - q.x) / l * o]); }
  const w = u => (2 + 4.2 * f) * Math.min(1, .45 + u * 4) * (1 - u) ** .65 + .35; g.save();
  band(P, u => w(u) + 1.3, C.deep, .3); band(P, w, C.a, .5); band(P, u => w(u) * .55, C.b, .62, .5); band(P, u => w(u) * .16 + .3, C.w, .8, -3.2);
  for (let i = 0; i < 6; i++) { const k = (T * .5 + i * 4.3 + s * 2) % RN | 0, p = P[k]; g.globalAlpha = .85 * (1 - k / RN); cell(p[0] + Math.sin(i * 5 + T * .1) * (3 + f * 5), p[1] + Math.cos(i * 3 + T * .13) * (3 + f * 5), i % 3 ? 2 : 3, a.xich && i % 2 ? C.spark : C.w); } g.restore();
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
      band(P, u => wd(u) + 1.3, C.deep, .2); band(P, wd, C.a, s ? .4 : .32); band(P, u => wd(u) * .45, C.b, .42, .8); band(P, u => wd(u) * .1 + .35, C.w, s ? .6 : .85, -6); } };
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
    for (let j = 0; j < 2; j++) for (let s = 0; s < 2; s++) { const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, an = (t * .36 - u * 3.9 + j * Math.PI) * f, q = r * (1 - s * .27 - u * .12); P.push([x + Math.cos(an) * q * .8, y + Math.sin(an) * q * 1.05]); } const w = u => (s ? 3.6 : 6.4) * Math.min(1, u * 9 + .2) * (1 - u) ** .7 * k + .3; band(P, u => w(u) + 1.3, C.deep, .22); band(P, w, C.a, .4); band(P, u => w(u) * .5, C.b, .5, .7); band(P, u => w(u) * .13 + .35, C.w, .9, -5); }
    for (let i = 0; i < 8; i++) { const an = t * .3 * f + i * .785, q = r * (.35 + .75 * hash(i)); g.globalAlpha = .8; cell(x + Math.cos(an) * q * .8, y + Math.sin(an) * q * 1.05, i % 3 ? 2 : 3, C.w); } g.globalAlpha = 1; });
}
// lốc lụa quấn quanh địch: nửa sau vẽ dưới người, nửa trước vẽ đè
function whirl(a, tg, n) {
  const C = wat(a), un = a.an, half = back => t => { if (a.an !== un) return; const k = ease(clamp(t / 8, 0, 1)) * clamp((n - t) / 7, 0, 1), x = tg.x, y0 = GY - (tg.alt || 0);
    for (let j = 0; j < 4; j++) { const P = [], h = 18 + j * 36 + Math.sin(t * .12 + j) * 5, rx = (40 + j * 7) * k, tilt = Math.sin(j * 2 + t * .05) * 9; for (let i = 0; i <= 16; i++) { const an = (back ? Math.PI : 0) + i / 16 * Math.PI; P.push([x + Math.cos(an) * rx, y0 - h + Math.sin(an) * 11 * k + Math.cos(an) * tilt]); }
      const ph = t * .34 + j * 1.6 + (back ? Math.PI : 0), w = u => (6.6 * k) * (.35 + .65 * Math.abs(Math.sin(u * Math.PI / 2 - ph / 2))) + .4, d = back ? .55 : 1; band(P, u => w(u) + 1.3, C.deep, .22 * d); band(P, w, C.a, .36 * d); band(P, u => w(u) * .5, C.b, .45 * d, .7); band(P, u => w(u) * .12 + .35, C.w, .85 * d, -5); } g.globalAlpha = 1; };
  add(n, half(true), null, 1); add(n, half(false), t => { if (a.an === un && t % 4 === 0) { drops(tg.x + rnd(-40, 40), GY - (tg.alt || 0) - rnd(20, 130), 2, C, 0, -.6, 3, 16); if (a.xich && t % 8 === 0) steam(tg.x + rnd(-30, 30), GY - rnd(30, 110), 1, C, 8, 22); } });
}
// nước cuộn xoắn quanh cánh tay lúc lướt Xung Ba
function coil(a, n) { const C = wat(a), un = a.an; add(n, t => { if (a.an !== un) return; for (const s of [0, 1]) { const [x, y] = handAt(a, s), P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, r = 11 * (1 - u * .5); P.push([x + 10 * a.face - a.face * u * 78, y + Math.sin(u * 13 - t * .8 + s * 3.1) * r]); } const w = u => 4.6 * (1 - u) ** .6 + .3; band(P, u => w(u) + 1.2, C.deep, .3); band(P, w, C.a, .55); band(P, u => w(u) * .5, C.b, .65, .7); } }); }
const cineText = (s, x, y, size, col, al = 1, align = 'center') => { g.globalAlpha = Math.max(0, al); g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size / 9); g.strokeStyle = '#08070b'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; };
// Phá Lãng: đủ tầng tích thì sóng vỡ, xuyên đỡ
function phaLang(a, tg) {
  const C = wat(a), x = tg.x, y = GY - 78 - (tg.alt || 0); splash(x, y, 96, C, 26); splash(x, y, 58, C, 8, .5); if (a.xich) steam(x, y, 8, C, 13); jolt(.05, a.face > 0 ? 0 : 180, 5, 200); burstSfx(a.xich);
  add(40, t => cineText('PHÁ LÃNG!', x, y - 72 - t * .5, 19, C.w, Math.min(1, (40 - t) / 12)));
}
