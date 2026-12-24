// DEEKAY: linh hồn theo DKDZ ở dạng 2. Mọi mảnh (tóc, mặt nạ, hàm, thân, hai tay hai khớp) là pixel gốc cắt từ ảnh mẫu (src/cat_dang2.py), đứng yên thì y như ảnh.
// Tay dài cố định: đánh xa thì cả thân lao tới, đuôi khói nối về lưng chủ. Khói và lửa tính bằng mật độ rồi chia bậc màu nên mép luôn là pixel cứng. Gốc toạ độ: chân DKDZ, đơn vị pixel sân.
const noise = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
const mkBuf = (w, h, ox, oy) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h); return { w, h, ox, oy, c, q, im, u: new Uint32Array(im.data.buffer), d: new Float32Array(w * h) }; };
const BD = mkBuf(230, 210, 115, 140), SMK = mkBuf(520, 400, 260, 340), NGUYEN = ['#ffffff', '#d9b8ff', '#8a4be8'];
const SMOKE = ['#150a2a', '#221046', '#33196a', '#4a2794', '#6a3bbd', '#9a62e6'].map(u32), FLAME = ['#2c1250', '#4d2085', '#7a37b4', '#a758d8', '#d694ff'].map(u32);
const wipe = S => { const b = S.b; if (b) for (let j = b[1]; j <= b[3]; j++) { S.d.fill(0, j * S.w + b[0], j * S.w + b[2] + 1); S.u.fill(0, j * S.w + b[0], j * S.w + b[2] + 1); } S.b = null; };
function puff(S, x, y, r, a = 1) { // một cụm khói tròn, cộng dồn vào mật độ
  x += S.ox; y += S.oy; const { w, h, d } = S, x0 = Math.max(1, x - r | 0), x1 = Math.min(w - 2, x + r + 1 | 0), y0 = Math.max(1, y - r | 0), y1 = Math.min(h - 2, y + r + 1 | 0), k = 1 / (r * r); if (x1 < x0 || y1 < y0) return; const B = S.b; if (!B) S.b = [x0, y0, x1, y1]; else { if (x0 < B[0]) B[0] = x0; if (y0 < B[1]) B[1] = y0; if (x1 > B[2]) B[2] = x1; if (y1 > B[3]) B[3] = y1; }
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = 1 - ((i - x) * (i - x) + (j - y) * (j - y)) * k; if (q > 0) d[j * w + i] += q * a; }
}
const bez = (A, B, C, D, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * A[0] + b * B[0] + c * C[0] + d * D[0], a * A[1] + b * B[1] + c * C[1] + d * D[1]]; };
function ribbon(S, A, B, C, D, r0, r1, a = 1) { const n = Math.ceil(Math.hypot(D[0] - A[0], D[1] - A[1]) / 2.6) + 6; for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = bez(A, B, C, D, t); puff(S, x, y, r0 + (r1 - r0) * t, a); } }
function smokeOut(S, pal, t, cut, al, x, y) { // mật độ -> bậc màu, vân khói chạy, mép rách
  const { w, d, u, b } = S, n = pal.length - 1; if (!b) return; for (let j = b[1]; j <= b[3]; j++) { const row = Math.sin(j * .13 + t / 15) * 3.2; for (let i = b[0]; i <= b[2]; i++) { const k = j * w + i, v0 = d[k]; if (v0 < cut) continue; const v = v0 - (.5 + .5 * Math.sin(i * .31 + row - t / 8)) * .3; if (v < cut) continue; const s = v - cut; u[k] = pal[s < .16 ? 0 : clamp(1 + (s * 2.1 + (d[k + w] - d[k - w]) * .9 | 0), 1, n)]; } }
  const W = b[2] - b[0] + 1, H = b[3] - b[1] + 1; S.q.putImageData(S.im, 0, 0, b[0], b[1], W, H); g2(S, al, x, y, b, W, H); wipe(S);
}
let OUT = null; const g2 = (S, al, x, y, b, W, H) => { const q = OUT; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= al; q.drawImage(S.c, b[0], b[1], W, H, Math.round(x - S.ox) + b[0], Math.round(y - S.oy) + b[1], W, H); q.restore(); };
/* đặt một mảnh vào khung BD: điểm xoay của mảnh ở (x, y), xoay deg độ xuôi kim đồng hồ */
function place(name, x, y, deg = 0) {
  const s = PIX[name], { w, h, px, py } = s, S = BD; x += S.ox; y += S.oy;
  if (Math.abs(deg) < 3.5) { const ox = Math.round(x) - px, oy = Math.round(y) - py; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = s.d[j * w + i], X = ox + i, Y = oy + j; if (v >>> 24 && X >= 0 && Y >= 0 && X < S.w && Y < S.h) S.u[Y * S.w + X] = v; } return; }
  const c = Math.cos(deg * R), n = Math.sin(deg * R), W4 = w * 4, H4 = h * 4, U = [-px - 1, w - px], V = [-py - 1, h - py], xs = U.flatMap(u => V.map(v => u * c - v * n)), ys = U.flatMap(u => V.map(v => u * n + v * c)); // bốn góc mảnh sau khi xoay
  const X0 = Math.max(0, Math.floor(x + Math.min(...xs))), X1 = Math.min(S.w - 1, x + Math.max(...xs)), Y1 = Math.min(S.h - 1, y + Math.max(...ys)); for (let Y = Math.max(0, Math.floor(y + Math.min(...ys))); Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { const dx = X - x, dy = Y - y, a = Math.floor((dx * c + dy * n + px + .5) * 4), b = Math.floor((-dx * n + dy * c + py + .5) * 4); if (a < 0 || b < 0 || a >= W4 || b >= H4) continue; const v = s.u[b * W4 + a]; if (v >>> 24) S.u[Y * S.w + X] = v; }
}
function mane(x, y, t, whip) { // tóc: gốc đứng yên, càng ra ngọn càng lượn; whip: hất mạnh khi gầm, khi lao
  const s = PIX.dhair, S = BD; for (let i = -8; i < s.w; i++) { const d = clamp((s.px - 6 - i) / 48, 0, 1.2), e = d * d, a = Math.round(i + Math.cos(t / 13 - d * 2.2) * 1.6 * e + whip * 5 * e), X = Math.round(x + S.ox) - s.px + i; if (a < 0 || a >= s.w || X < 0 || X >= S.w) continue;
    for (let j = -8; j < s.h + 8; j++) { const b = e ? Math.round(j + Math.sin(t / 9 - d * 3.4 + j * .07) * (2.6 + Math.abs(whip) * 2) * e - whip * 3 * e) : j, Y = Math.round(y + S.oy) - s.py + j; if (b < 0 || b >= s.h) continue; const v = s.d[b * s.w + a]; if (v >>> 24 && Y >= 0 && Y < S.h) S.u[Y * S.w + X] = v; } }
}
const MAW = ['#0f0419', '#3a1272', '#7a35d8', '#c792ff'].map(u32); const ST = () => performance.now() / 16.7;
/* khung xương DEEKAY: gốc là eo; vai, cổ tính từ eo; tay trên và cẳng tay (tới giữa lòng bàn tay) theo ảnh mẫu */
const DK = { rest: [-7, -91], neck: [0, -52], sh: [[-31, -44], [31, -44]], up: [[-17, 10], [19, 9]], fo: [[-2, 20], [17, 14]], LU: [19.7, 21], LF: [20.1, 22] };
function dkPose(p) { // tính chỗ đứng của thân và góc hai tay sao cho bàn tay tới đúng đích mà tay không dài ra
  const show = p.grow ?? 1, lift = Math.min(0, (p.y || 0) + 26) * SPRK, lie = p.rot ? clamp(-p.rot / 70, 0, 1) : 0, root = [DK.rest[0] + (p.x || 0) * SPRK - lie * 12 + (p.lagX || 0), DK.rest[1] + (p.lagY || 0) + lift + (1 - show) * 34 + lie * 26], T = [0, 1].map(i => [p.t[i][0] * SPRK, p.t[i][1] * SPRK, p.t[i][3] !== undefined]), hit = T[0][2] || T[1][2]; let lean = (p.torso || 0) * .35;
  const at = (v, a) => { const c = Math.cos(a * R), n = Math.sin(a * R); return [root[0] + v[0] * c - v[1] * n, root[1] + v[0] * n + v[1] * c]; }; const x0 = root[0];
  for (let k = 0; k < 6; k++) for (const i of [0, 1]) { if (hit && !T[i][2]) continue; const s = at(DK.sh[i], lean), dx = T[i][0] - s[0], dy = T[i][1] - s[1], d = Math.hypot(dx, dy), far = d - (DK.LU[i] + DK.LF[i] - 1.5); if (far > 0) { const w = hit && T[0][2] && T[1][2] || !hit ? .6 : 1; root[0] += dx / d * far * w; root[1] += dy / d * far * w; lean = (p.torso || 0) * .35 + clamp((root[0] - x0) * .3, -26, 30); } }
  root[1] = Math.min(root[1], -34);
  const arm = [0, 1].map(i => { const s = at(DK.sh[i], lean), a = DK.LU[i], b = DK.LF[i], dx = T[i][0] - s[0], dy = T[i][1] - s[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 4, a + b - .1), base = Math.atan2(dy, dx), q = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), side = i ? 1 : -1, E = [q, -q].map(z => [s[0] + Math.cos(base + z) * a, s[1] + Math.sin(base + z) * a]), e = E[0][0] * side - E[0][1] * .5 > E[1][0] * side - E[1][1] * .5 ? E[0] : E[1], h = [s[0] + Math.cos(base) * d, s[1] + Math.sin(base) * d], g2 = (v, w) => { const z = (Math.atan2(v[1], v[0]) - Math.atan2(w[1], w[0])) / R; return ((z + 540) % 360) - 180; };
    return { s, e, h, du: g2([e[0] - s[0], e[1] - s[1]], DK.up[i]), df: g2([h[0] - e[0], h[1] - e[1]], DK.fo[i]) }; });
  return { root, lean, arm, neck: at(DK.neck, lean), show, lie, hit, lunge: clamp(Math.hypot(root[0] - x0, root[1] - DK.rest[1] - lift) / 60, 0, 1) };
}
/* DEEKAY là cái bóng: mờ và chậm hơn chủ một nhịp. BONG: độ đậm [lúc đi đứng, lúc ra đòn] */
const BONG = [.7, .86];
function theoSau(a) { // bóng lệch lại phía sau bao nhiêu khi chủ di chuyển; ra đòn thì bắt kịp ngay để tay với đúng tầm
  const b = a.bg; if (!b) return {}; return { lagX: clamp((b[0] - a.x) * a.face, -44, 44) * b[2], lagY: clamp(a.alt - b[1], -34, 34) * b[2] };
}
function buocBong(a) { if (a.form !== 2) { a.bg = null; return; } const b = a.bg || (a.bg = [a.x, a.alt, 1]), ra = !(FREE.includes(a.an) || a.an === 'jump' || a.an === 'dash'); if (Math.abs(b[0] - a.x) > 150) b[0] = a.x - Math.sign(a.x - b[0]) * 60; b[0] += (a.x - b[0]) * .16; b[1] += (a.alt - b[1]) * .2; b[2] += ((ra ? 0 : 1) - b[2]) * .3; }
/* vẽ DEEKAY theo dáng p lên ngữ cảnh q. part: undefined cả người, 'front' chỉ hai tay che trước mặt chủ (khi thủ) */
function spiritPaint(q, p, x, y, al = 1, a, part) {
  if ((p.grow ?? 1) <= .02 || !PIX.dbody) return; if (!p.t) p = { ...p, t: HOV.t }; const t = ST(), K = dkPose(p), cyc = t % 460, idle = a && a.an === 'idle' && a.t > 60, roar = p.roar ?? (p.rage ? 1 : idle && cyc < 70 ? Math.sin(cyc / 70 * Math.PI) : K.hit ? .7 : 0), bob = p.still ? 0 : Math.sin(t / 24) * 1.6 * (1 - K.lunge), A = al * Math.min(1, K.show * 1.4), sx = roar > .6 ? Math.sin(t * 1.9) * .8 : 0;
  OUT = q; const [rx, ry] = K.root, hx = K.neck[0] + sx, hy = K.neck[1] + bob;
  const arms = names => { for (const i of [0, 1]) { const z = K.arm[i], n = i ? 'R' : 'L'; if (names.includes('u')) place('du' + n, z.s[0] - rx, z.s[1] - ry + bob, z.du); if (names.includes('f')) place('df' + n, z.e[0] - rx, z.e[1] - ry + bob, z.df); } }, body = () => { BD.q.putImageData(BD.im, 0, 0); q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= A; q.drawImage(BD.c, Math.round(x + rx - BD.ox), Math.round(y + ry - BD.oy)); q.restore(); };
  BD.u.fill(0); if (part === 'front') { arms('f'); return body(); }
  // đuôi khói: từ eo cuộn về lưng chủ rồi xoáy xuống gót chân
  const S = SMK; wipe(S); const lx = (p.x || 0) * SPRK, ly = Math.min(0, (p.y || 0) + 26) * SPRK, far = Math.hypot(rx - lx + 7, ry - ly + 91), pull = clamp(far / 70, 0, 1);
  if (K.show > .2) for (let k = 0; k < 6; k++) { const o = k - 2.5, w = (f, m) => Math.sin(t / f + m + k * .8), sp = 1 - pull * .4, A0 = [rx + o * 5 * sp, ry + 2 + bob], M = [lx - 40 + o * 3.6 + w(15, 1) * 3, ly - 46 + o * 2.2 + w(12, 3) * 3], N = [lx - 4 + o * 2.4 + w(13, 2) * 3, ly - 22 + o * 2.6], r1 = 3.8 - Math.abs(o) * .5; // sáu sợi chảy song song thành một dòng chữ S: eo -> sau lưng -> luồn giữa hai chân
    ribbon(S, A0, [A0[0] - 2 + w(13, 0) * 4 - pull * 30, A0[1] + 24 + w(7, 0) * 9 * pull], [M[0] + 5 + pull * 40, M[1] - 24 + w(6, 2) * 12 * pull], M, 5 - Math.abs(o) * .4, r1, .52); ribbon(S, M, [M[0] - 5, M[1] + 22], [N[0] - 20, N[1] - 6], N, r1, r1 * .8, .56); ribbon(S, N, [N[0] + 15, N[1] + 5], [N[0] + 14 + w(10, 1) * 3, N[1] + 15], [N[0] + 1 + o * 2 + w(9, 4) * 4, N[1] + 20], r1 * .8, .8, .6); if (k === 0 || k === 5) ribbon(S, M, [M[0] - 12, M[1] + 8], [M[0] - 18 + w(11, 2) * 5, M[1] + 14 + k * 3], [M[0] - 9 + w(9, 1) * 5, M[1] + 27 + k * 2], 2.4, .8, .6); }
  smokeOut(S, SMOKE, t, .34, A * .85, x, y);
  mane(hx - rx, hy - ry, t, roar * Math.sin(t / 4) * .8 + K.lunge * 1.1); if (p.cover) arms('u'); else arms('u'); place('dbody', 0, bob, K.lean); if (!p.cover) arms('f');
  const jaw = Math.round(roar * 7), cx = hx - rx, cy = hy - ry; if (jaw > 0) { // vòm họng: tối ở rìa, lửa nguyền cháy ở giữa
    const S2 = BD, X0 = Math.round(cx + S2.ox) - 6, Y0 = Math.round(cy + S2.oy) - 4, n = jaw + 2; for (let j = 0; j < n; j++) for (let i = 0; i < 13; i++) { const e = Math.hypot((i - 6) / 6.2, (j - n * .62) / (n * .72)) + Math.sin(i * 1.7 + t / 3) * .07; S2.u[(Y0 + j) * S2.w + X0 + i] = MAW[e > .8 || roar < .4 ? 0 : e > .58 ? 1 : e > .34 ? 2 : 3]; } }
  place('djaw', cx, cy + jaw); place(p.glow || roar > .3 || p.rage ? 'dmaskG' : 'dmask', cx, cy - Math.round(roar * 1.5)); body();
  // khói quấn eo: che chỗ thân tan vào đuôi
  if (K.show > .2) { const c = Math.cos(K.lean * R), n = Math.sin(K.lean * R); for (let k = 0; k < 9; k++) { const o = k - 4, v = Math.sin(t / 11 + k * 1.7), h = -8 - (k * 37 % 11) + v * 2; ribbon(S, [rx + o * 4.2 * c - h * n, ry + o * 4.2 * n + h * c + bob], [rx + o * 4.2, ry + 3 + bob], [rx + o * 2.6 - 3 + v * 3, ry + 9 + bob], [rx + o * 1.7 - 7 + v * 5, ry + 13 + (k * 5 % 9) + bob], 3.4, .7, .5); } smokeOut(S, SMOKE, t, .34, A * .95, x, y); }
  // lửa tím: nhiều lưỡi mảnh liếm trên vai và cẳng tay
  const c = Math.cos(K.lean * R), n = Math.sin(K.lean * R), E = [[-32, -52], [-25, -56], [21, -57], [28, -58], [35, -53]].map(([u, v]) => [rx + u * c - v * n, ry + u * n + v * c + bob]); for (const i of [0, 1]) { const z = K.arm[i], s = i ? 1 : -1; for (const f of [.05, .3, .55]) E.push([lerp(z.e[0], z.h[0], f) + s * 5, lerp(z.e[1], z.h[1], f) - 4 + bob]); }
  E.forEach(([ex, ey], i) => { const H = (13 + noise(i) * 15) * (1 + roar * .8), dr = -K.lunge * 16; for (let k = 0; k < 10; k++) { const v = (k / 10 + t * (.014 + noise(i + 5) * .014)) % 1, s = Math.sin(v * 6.5 + t / 8 + i * 2.3) * (.8 + v * 4.6); puff(S, ex + s + dr * v, ey + 2 - v * H, 3.5 * (1 - v) + .9, .8 * (1 - v * .3)); } });
  smokeOut(S, FLAME, t * 1.8, .36, A * .7, x, y);
  if (roar > .25 || p.glow) { // mắt kéo vệt sáng
    q.save(); q.globalAlpha *= A; for (const s of [-7.5, 7.5]) for (let i = 1; i < 9; i++) { q.fillStyle = i < 3 ? '#f0d4ff' : i < 6 ? '#b45cff' : '#5b22a8'; q.fillRect(Math.round(x + hx + s - i * 1.7), Math.round(y + hy - 17 - i * .5 + Math.sin(t / 5 + i) * .8), 2, 1); } q.restore(); }
}
/* lửa chú lực liếm dọc lưỡi kiếm và mấy tàn lửa bay lên quanh chân */
function bladeFire(a) {
  const s = swordAt(a), t = ST(), C = ['#ffffff', '#d9b8ff', '#9d5cff', '#5a2bb8'];
  for (let i = 0; i < 26; i++) { const v = .22 + (i * .618 % 1) * .8, age = (t * .055 + i * .37) % 1, x = lerp(s.hand.x, s.tip.x, v) - a.face * age * 5 + Math.sin(t / 5 + i * 2) * 2, y = lerp(s.hand.y, s.tip.y, v) - age * 13, z = age < .35 ? 2 : 1; g.fillStyle = C[Math.min(3, age * 3.4 + .7 | 0)]; g.fillRect(Math.round(x), Math.round(y), z, z + (age < .5 ? 1 : 0)); }
  for (let i = 0; i < 9; i++) { const age = (t * .018 + i * .29) % 1, x = a.x + Math.sin(i * 5.1) * 52 + Math.sin(t / 20 + i) * 4, y = GY - a.alt - 2 - age * 58; g.fillStyle = age < .4 ? '#c79bff' : age < .75 ? '#8a4be8' : '#47228c'; g.fillRect(Math.round(x), Math.round(y), age < .5 ? 2 : 1, age < .5 ? 2 : 1); }
}
/* vầng nguyền dưới chân: lưỡi lửa thấp chạy vòng quanh, tia điện nhỏ, vệt sáng bò trên sàn */
function floorCurse(a) {
  if (a.alt > 30 || a.pose.rot) return; const t = ST(), x = a.x + (a.pose.x || 0) * SPRK * a.face, C = ['#e2c8ff', '#a45cff', '#6a2fc0', '#35166e'];
  g.save(); g.globalAlpha *= .8; for (let i = 0; i < 18; i++) { const n = i / 18 * 6.284 + t * .013, s = Math.sin(n), px = x + Math.cos(n) * 60, py = GY + 1 + s * 5, h = (3 + noise(i) * 11) * (.55 + .45 * Math.sin(t / 6 + i * 1.7)), sw = Math.sin(t / 7 + i) * 2; if (s < -.35) continue; for (let k = 0; k < h; k++) { const v = k / h; g.fillStyle = C[v < .25 ? 1 : v < .6 ? 2 : 3]; g.fillRect(Math.round(px + sw * v), Math.round(py - k), v < .35 ? 2 : 1, 1); } }
  for (let i = 0; i < 5; i++) { const v = (noise(i) + t * .009) % 1; g.fillStyle = C[v < .5 ? 0 : 1]; g.fillRect(Math.round(x - 62 + noise(i + 9) * 124), Math.round(GY - 4 - v * 74), 2, 2); } g.restore();
  if ((t / 5 | 0) % 9 < 3) { const k = t / 5 | 0, s = noise(k) > .5 ? 1 : -1; let px = x + s * 24, py = GY - 3; for (let i = 0; i < 6; i++) { const nx = px + s * (5 + noise(k + i) * 6), ny = GY - 2 - noise(k * 3 + i) * 13; line(px, py, nx, ny, 1, i % 2 ? '#e2c8ff' : '#b57bff'); px = nx; py = ny; } }
}
/* vết cào của DEEKAY: ba đường xé chéo, loé trắng rồi tím dần, mảnh khói văng ra */
function clawMark(x, y, f, k = 1) {
  const S = Array.from({ length: 14 }, () => [rnd(-1, 1), rnd(-1, .6), rnd(2, 6)]);
  add(17, t => lowres(q => { const u = ease(Math.min(1, t / 4)), v = Math.max(0, 1 - Math.max(0, t - 5) / 12); for (let i = -1; i <= 1; i++) { const L = 74 * k * u, ox = x + i * 21 * k * f, oy = y + i * 5; for (const [c, w] of [['#1c0d38', 13], ['#7d45d8', 9], ['#d9b8ff', 5], ['#ffffff', 2.4]]) { const P = [], n = 9, z = w * v * k; for (let j = 0; j <= n; j++) { const m = j / n * 2 - 1; P.push([ox - f * m * L * .55 + Math.cos(m * 1.4) * 14 * f - z * Math.cos(m * 1.57) / 2, oy + m * L]); } for (let j = n; j >= 0; j--) { const m = j / n * 2 - 1; P.push([ox - f * m * L * .55 + Math.cos(m * 1.4) * 14 * f + z * Math.cos(m * 1.57) / 2, oy + m * L]); } poly(q, P, c); } }
    for (const [a, b, r] of S) { const d = t * 6; q.fillStyle = t < 7 ? '#b57bff' : '#43207f'; q.fillRect(x + a * d + f * t * 3, y + b * d, r * v + 2, r * v + 2); } }));
}
/* nhát chém nguyền: vầng trăng khuyết tím có viền lửa rách, đi theo hướng kiếm */
function curseCut(a, from, to, r = 92) {
  const f = a.face, x = a.x + (a.pose.x || 0) * SPRK * f + 12 * f, y = GY - a.alt - 62, T0 = 13; add(T0, t => lowres(q => { q.save(); q.translate(x, y); q.scale(f, 1); const u = ease(Math.min(1, t / 5)), v = 1 - Math.max(0, t - 4) / (T0 - 4), A = lerp(from, to, u), sp = Math.abs(to - from) / 2 * u, m = (from + A) / 2; for (const [c, w, k] of [['#1c0d38', 44, 1.06], ['#5a2bb8', 36, 1.02], ['#9d5cff', 25, 1], ['#e2c8ff', 13, .98], ['#ffffff', 6, .97]]) moon(q, 0, 0, r * k, w * v, m, sp, c);
    for (let i = 0; i < 12; i++) { const n = lerp(from, A, noise(i)), R1 = r * (1 + noise(i + t) * .28 * u); q.fillStyle = i % 3 ? '#9d5cff' : '#ffffff'; q.fillRect(Math.cos(n) * R1, Math.sin(n) * R1, 5 * v + 1, 5 * v + 1); } q.restore(); }));
}
/* ---------- bàn tay DEEKAY vẽ rời (tay thứ ba tự đánh, tay trồi từ đất). Cách gọi: từ (x0, y0) tới (x3, y3) ---------- */
const PCV = {}; const partCv = n => PCV[n] || (PCV[n] = (() => { const s = PIX[n], c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d'), im = x.createImageData(s.w, s.h); new Uint32Array(im.data.buffer).set(s.d); x.putImageData(im, 0, 0); return c; })());
function tentacle(x0, y0, x3, y3, up, side, open, grow, ang) {
  const L = Math.hypot(x3 - x0, y3 - y0), P1 = up ? [x0 + side * -18, y0 - Math.max(46, L * .42)] : [x0 + side * 52, y0 - 8], P2 = ang !== undefined ? [x3 - Math.cos(ang) * 60, y3 - Math.sin(ang) * 60] : up ? [x3 - side * 30, y3 - Math.max(30, L * .22)] : [x3 + side * 4, y3 - 70], n = Math.max(10, Math.ceil(L / 5)), pts = [], t0 = ST() / 6; for (let i = 0; i <= n * grow; i++) pts.push([...bez([x0, y0], P1, P2, [x3, y3], i / n), i / n]); if (pts.length < 2 || !PIX.dfR) return;
  const r = (i, t) => 8 + 8 * t + Math.sin(i * .9 - t0) * 2.6; pts.forEach(([a, b, t], i) => disc(a, b, r(i, t) + 2, '#150a2a')); pts.forEach(([a, b, t], i) => disc(a, b, r(i, t), i % 3 ? '#33196a' : '#221046')); pts.forEach(([a, b, t], i) => { disc(a - 2, b - 3, r(i, t) * .55, i % 4 ? '#4a2794' : '#6a3bbd'); if (i % 6 === 0) disc(a - 3, b - r(i, t) - 4 - (t0 * 3 + i) % 9, 3, '#7a37b4'); });
  const e = pts[pts.length - 1], f = pts[Math.max(0, pts.length - 4)], s = PIX.dfR; g.save(); g.imageSmoothingEnabled = false; g.translate(e[0], e[1]); g.rotate(Math.atan2(e[1] - f[1], e[0] - f[0]) - Math.atan2(DK.fo[1][1], DK.fo[1][0])); g.scale(1.6, 1.6); g.drawImage(partCv('dfR'), -s.px - 10, -s.py - 8); g.restore();
}
/* trúng đòn dạng 2: hai vết chém chéo toé sáng, mảnh nguyền văng nhọn, vòng khói rách. r: cỡ */
function curseHit(x, y, r, f) {
  if (!BIG[me.form].includes(me.an) && !ult) { const two = me.form === 2, M = two ? '#b57bff' : '#ffd45e', a = -.62 * f + rnd(-.3, .3), l = Math.min(r, 58) * 1.15, ca = Math.cos(a), sa = Math.sin(a), D = Array.from({ length: 5 }, () => [rnd(-1, 1), rnd(-1, .5), rnd(3, 6)]); return add(10, t => lowres(q => { const v = 1 - t / 10, u = ease(Math.min(1, (t + 1) / 3)); for (const [c, w] of [[two ? '#43207f' : '#7a3a10', 9], [M, 5.5], ['#ffffff', 2.4]]) { const h = w * v; poly(q, [[x - ca * l * u, y - sa * l * u], [x - sa * h, y + ca * h], [x + ca * l * u, y + sa * l * u], [x + sa * h, y - ca * h]], c); } for (const [dx, dy, z] of D) { q.fillStyle = M; q.fillRect(x + dx * t * 5, y + dy * t * 5 + t * t * .2, z * v + 1, z * v + 1); } })); } // đòn thường: một vệt chém và vài mảnh
  const n = 12, big = r >= 66, S = Array.from({ length: n }, (_, i) => [i / n * 6.284 + rnd(-.22, .22), rnd(.6, 1.35), rnd(5, 10)]), tilt = rnd(-.25, .25), C = ['#1c0d38', '#5a2bb8', '#a45cff', '#e2c8ff', '#ffffff'];
  add(big ? 20 : 15, t => lowres(q => { const L = big ? 20 : 15, u = ease(Math.min(1, (t + 1) / 4)), v = Math.max(0, 1 - t / L), lens = (a, len, w) => C.forEach((c, i) => { const l = len * (1 - i * .09), h = w * (1 - i * .2), ca = Math.cos(a), sa = Math.sin(a); if (h > .4) poly(q, [[x - ca * l, y - sa * l], [x - sa * h, y + ca * h], [x + ca * l, y + sa * l], [x + sa * h, y - ca * h]], c); });
    for (const [a, len, w] of S) { const d = r * (.25 + t * .11) * len, z = r * .42 * v * len, ca = Math.cos(a), sa = Math.sin(a) * .85, h = w * v; for (const [c, m] of [[C[0], 1.5], [C[2], 1], [C[4], .4]]) poly(q, [[x + ca * d, y + sa * d], [x + ca * (d + z * .3) - sa * h * m, y + sa * (d + z * .3) + ca * h * m], [x + ca * (d + z), y + sa * (d + z)], [x + ca * (d + z * .3) + sa * h * m, y + sa * (d + z * .3) - ca * h * m]], c); }
    if (t > 1) { const R0 = r * (.45 + t * .085); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.284, k = noise(i * 3 + (t >> 1)); if (k < .3) continue; q.fillStyle = C[1 + (k * 3 | 0)]; const z = 7 * v * k + 1; q.fillRect(x + Math.cos(a) * R0 * (1 + k * .16), y + Math.sin(a) * R0 * .8, z, z); } }
    lens(-.62 * f + tilt, r * 1.45 * u, r * .2 * v); if (big && t > 1) lens(.75 * f + tilt, r * 1.25 * ease(Math.min(1, (t - 1) / 4)), r * .16 * v); if (t < 6) { q.fillStyle = C[4]; q.beginPath(); q.arc(x, y, r * .2 * (1 - t / 7), 0, 6.284); q.fill(); } }));
}
