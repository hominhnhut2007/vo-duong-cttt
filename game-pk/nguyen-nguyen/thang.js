/* Màn mở đầu và màn chiến thắng của Nguyên Nguyễn. arena.js gọi INTRO.step/draw (150 khung) lúc vào sân, VICTORY lúc thắng trận: back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng.
 * Dáng ghi theo khung chính [khung, dáng] rồi nối bằng đường cong (khoa), nên tay đi liền một mạch, không khựng ở mỗi khung. */
function khoa(K, t, B) {
  const n = K.length, J = K.J || (K.J = K.map(([q, p]) => [q, { ...B, ...p }])); let i = 0; while (i < n - 2 && t >= J[i + 1][0]) i++; const a = J[Math.max(0, i - 1)], b = J[i], c = J[i + 1], d = J[Math.min(n - 1, i + 2)], L = c[0] - b[0], u = clamp((t - b[0]) / L, 0, 1), o = { ...c[1] };
  for (const k in o) { if (k === 'mir' || k === 'ngoai' || k === 'cuoi') { o[k] = u < 1 ? b[1][k] || 0 : c[1][k] || 0; continue; } const y1 = b[1][k], y2 = c[1][k]; if (typeof y1 !== 'number' || typeof y2 !== 'number') continue; const dg = (p, q, r, s, y) => { const m1 = (y - p[1][k]) / (q[0] - p[0] || 1), m2 = (r[1][k] - y) / (s - q[0] || 1); return m1 * m2 <= 0 ? 0 : (m1 + m2) / 2; };
    const s1 = i ? dg(a, b, c, c[0], y1) * L : 0, s2 = i < n - 2 ? dg(b, c, d, d[0], y2) * L : 0, u2 = u * u, u3 = u2 * u; o[k] = y1 * (2 * u3 - 3 * u2 + 1) + s1 * (u3 - 2 * u2 + u) + y2 * (3 * u2 - 2 * u3) + s2 * (u3 - u2); }
  return o;
}
const DUNG = { torso: 0, head: 0, tL: -12, kL: -8, tR: 14, kR: 4, aF: 10, fF: 24, aB: -10, fB: 6, palm: 0, fist: 0 }; // đứng thả lỏng
const lap = (x, y, t, n, c, r = 26) => { const k = Math.sin(clamp(t / n, 0, 1) * 3.14); if (k <= 0) return; g.save(); g.globalAlpha = k; for (const [w, h] of [[r * k, 1.6], [2, r * .55 * k]]) poly([[x - w, y], [x, y - h], [x + w, y], [x, y + h]], c); disc(x, y, 2.4 * k, '#ffffff'); g.restore(); }; // chớp hình sao bốn cánh

const MO = [ // múa thế Lưu Thủy: tay trước quét từ trên xuống, tay sau quét vòng ngược từ thấp lên cao, rồi hạ tấn
  [0, { ...DUNG }], [13, { ...DUNG, torso: -5, head: -4, aF: 158, fF: 184, aB: -16, fB: 4, palm: 1 }], [28, { ...DUNG, torso: 3, aF: 96, fF: 112, aB: -30, fB: -12, palm: 1 }], [41, { ...DUNG, torso: 9, head: 2, aF: 24, fF: 66, aB: -52, fB: -40, palm: 0 }],
  [54, { ...DUNG, torso: 10, head: 2, aF: 14, fF: 104, aB: 6, fB: 34, palm: 0, tL: -26, kL: -10, tR: 24, kR: 4 }], [68, { ...DUNG, torso: 0, head: -4, aF: 40, fF: 124, aB: 92, fB: 112, tL: -26, kL: -10, tR: 24, kR: 4 }], [80, { ...DUNG, torso: -8, head: -6, aF: 74, fF: 150, aB: 150, fB: 176, tL: -20, kL: -8, tR: 20, kR: 4 }],
  [91, { torso: 14, head: -6, ...DEEP, tL: -62, kL: 2, tR: 60, kR: 12, palm: 1 }], [101, { torso: 5, head: -2 }], [116, {}], [150, {}]];
/* hai dòng nước lớn: dòng 0 vòng từ trên đầu qua trước mặt xuống ngang người, dòng 1 từ thấp phía sau luồn lên cao phía trước, cắt chéo dòng 0. u: 0 đuôi, 1 đầu (sát bàn tay) */
const DONGMO = [[2, 44, u => { const a = (-196 + 262 * u) * R; return [Math.cos(a) * (112 - 14 * u), -82 + Math.sin(a) * (80 - 6 * u)]; }], [42, 86, u => { const a = (150 - 236 * u) * R; return [Math.cos(a) * (120 - 26 * u) + 6, -74 + Math.sin(a) * (58 + 26 * u) + 16 * Math.sin(u * 6.3)]; }]];
function dongMo(i, t) { // danh sách điểm từ đầu dòng về đuôi, kèm độ đậm
  const [t0, t1, F] = DONGMO[i], h = vao(t, t0, t1), tan = 1 - clamp((t - (i ? 88 : 80)) / 20, 0, 1), duoi = clamp((t - t1 + 6) / 46, 0, .6); if (h <= .03 || tan <= 0) return null; const f = me.face, [hx, hy] = handAt(me, i), n = 46, P = [], keo = 1 - clamp((t - t1) / 14, 0, 1);
  for (let j = 0; j < n; j++) { const q = j / (n - 1), u = lerp(h, duoi * h, q), [x, y] = F(u), k = keo * (1 - q * 3.2) ** 2 * (q < .31 ? 1 : 0), r = 3 * q, no = vao(h, 0, .4); /* mới ra khỏi tay thì còn cuộn sát tay rồi mới bung rộng */ P.push([lerp(hx, lerp(me.x + x * f + roi(y, x, t) * r, hx, k), no), lerp(hy, lerp(GY + y + roi(x, y, t) * r, hy, k), no)]); }
  return [P, tan, h];
}
const vao = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function veMo(i, t, truoc) { const Q = dongMo(i, t); if (!Q) return; const [P, tan, h] = Q, n = P.length, S = truoc ? P.slice(0, i ? n : n * .55 | 0) : P, m = S.length / n, w = u => { const q = u * m; return (13.5 * tan ** .6 * Math.min(1, h * 2.4)) * (.3 + .7 * Math.sin(Math.min(1, q * 2.4) * 1.571)) * (1 - q) ** .8 * (m < 1 ? Math.min(1, (1 - u) * 6) : 1); }; if (truoc || !i) dong(S, w, wat(me), tan * (truoc ? 1 : .8), 0, me.face * (i ? 1 : -1), .4);
  if (truoc) for (let j = 0; j < 2; j++) { const X = P.map(([x, y], k) => { const u = k / n, a = u * (8 + 3 * j) - t * .12 + j * 2.4; z = vao(h, .12, .5); return [x + Math.cos(a) * (6 + 16 * u) * z, y + Math.sin(a) * (6 + 14 * u) * z]; }); g.save(); band(X, u => 1.8 * (1 - u) + .1, AQUA.vien, .55 * tan); g.globalCompositeOperation = 'lighter'; band(X, u => .8 * (1 - u) + .1, AQUA.van[1], .8 * tan); g.restore(); } }
const INTRO = {
  step(t) {
    if (t === 1) { me.ropes = null; me.trail = []; me.tayCu = null; me.an = 'idle'; me.i = me.ft = 0; } me.t = t; me.pose = khoa(MO, t, BASE[1]); plant(me); me.trail = []; for (const i of [0, 1]) { const Q = t > 2 && dongMo(i, t); if (Q) for (let q = 0; q < (Q[1] < 1 ? 5 : 2); q++) { const [x, y] = Q[0][Math.random() * 44 | 0]; suong(x + rnd(-10, 10), y + rnd(-10, 10), rnd(-1.4, 1.4), rnd(-1.6, .8), me, Q[1] < 1 ? .9 : .5); } } const C = wat(me);
    if (t === 14 || t === 50) waterSfx(t === 14 ? .8 : .95); if (t > 44 && t < 92 && t % 3 === 0) drops(me.x + rnd(-80, 80), GY - rnd(20, 150), 1, C, 0, -.4, 2, 26);
    if (t === 90) { shake = 9; thud(.55); burstSfx(); splash(me.x, GY - 4, 130, C, 26, .17); splash(me.x, GY - 4, 80, C, 0, .2); for (const s of [-1, 1]) drops(me.x + 40 * s, GY - 6, 12, C, s * .9, -1, 5, 28); }
    if (t === 128) { for (let i = 0; i < 46; i++) suong(me.x + rnd(-112, 112), GY - 152 + rnd(-13, 9), rnd(-.8, .8), rnd(-1, .4), me, .5); }
  },
  draw(t) {
    const k = clamp(t / 12, 0, 1) * clamp((146 - t) / 16, 0, 1); g.fillStyle = `rgba(4,8,22,${.5 * k})`; g.fillRect(-60, -60, W + 120, H + 120); veMo(0, t, false); me.draw(); veMo(0, t, true); veMo(1, t, true);
    const e = me.eyeR; if (e && t >= 90 && t < 106) lap(me.x + e[0] * SPRK * me.face + 5 * me.face, GY + e[1] * SPRK + 1, t - 90, 16, '#9fdcff', 34);
    if (t >= 90 && t < 130) { const u = ease(clamp((t - 90) / 9, 0, 1)), al = clamp((129 - t) / 7, 0, 1) * u, x = me.x, y = GY - 146; g.save(); g.globalAlpha = al * .8; g.translate(x, y - 8); g.rotate(-.045); band(Array.from({ length: 20 }, (_, i) => [(-128 + 256 * i / 19) * u, Math.sin(i * .5) * 3]), v => 15 * Math.sin(Math.PI * v) ** .5 + .3, AQUA.deep, .75); g.restore(); // vệt cọ sau chữ
      g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(-.045); g.scale(1.35 - .35 * u, 1.35 - .35 * u); g.font = 'italic 900 25px "Segoe UI",Georgia,serif'; g.textAlign = 'center'; g.lineJoin = 'round'; for (const [w, c] of [[8, '#06123a'], [4.5, '#0a6cff']]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText('THANH LƯU QUYỀN', 0, 0); } g.fillStyle = '#fff'; g.fillText('THANH LƯU QUYỀN', 0, 0); g.restore(); }
  }
};

const LUNGX = { ...DUNG, torso: -3, tL: -13, kL: -8, tR: 13, kR: 5, aF: 4, fF: 14, aB: -8, fB: 4 };
const THANG1 = [ // Thanh Lưu: thu thế, bẻ cổ, xoay lưng rồi ngoái nhìn
  [0, {}], [40, { ...DUNG }], [50, { ...DUNG, head: 2 }], [60, { ...DUNG, torso: 2, head: 20 }], [68, { ...DUNG, torso: 1, head: 21 }], [77, { ...DUNG, torso: -2, head: -9 }], [86, { ...DUNG, co: 1 }], [95, { ...LUNGX, torso: 2, co: .3 }], [96, { ...LUNGX, torso: 2, co: .3, mir: 1, ngoai: 0 }], [106, { ...LUNGX, torso: 0, head: 4, co: 1, mir: 1, ngoai: 0 }], [107, { ...LUNGX, head: 4, co: 1, mir: 1, ngoai: 1 }], [120, { ...LUNGX, head: 7, co: 1, mir: 1, ngoai: 1, cuoi: 1 }], [400, { ...LUNGX, head: 7, co: 1, mir: 1, ngoai: 1, cuoi: 1 }]];
const GU = { ...DUNG, torso: 24, head: 8, tL: -34, kL: -8, tR: 34, kR: 2, aF: -6, fF: 14, aB: -30, fB: -6 };
const SAN3 = { torso: 31, head: -22, tL: -50, kL: -6, tR: 52, kR: 8, aF: -14, fF: 14, aB: -54, fB: -14, palm: 0, fist: 1 };
const THANG3 = [ // Xích Lưu: thở dốc, quệt miệng bằng mu bàn tay, gù vai săn mồi
  [0, {}], [22, GU], [46, GU], [58, { ...GU, torso: 8, head: 0, aF: 88, fF: 226, fist: 1 }], [63, { ...GU, torso: 7, head: -1, aF: 86, fF: 232, fist: 1 }], [71, { ...GU, torso: 6, head: -9, aF: 104, fF: 214, fist: 1 }], [79, { ...GU, torso: 11, head: -6, aF: 52, fF: 96, fist: 1 }], [98, SAN3], [400, SAN3]];
const dangThang = (t, a) => { const B = a.base(), o = khoa(a.xich ? THANG3 : THANG1, t, B); if (a.xich) { const s = Math.sin(t / 7.5), k = t < 46 || t > 96 ? 1 : .3; o.torso += 3.4 * s * k; o.head -= 2.6 * s * k; o.aF += 3 * s * k; o.aB -= 3 * s * k; o.bob = s * k > .2 ? 1 : 0; } else if (t > 118) o.nod = Math.sin(t / 19) > 0 ? 1 : 0; return o; };
const VICTORY = {
  get 1() { return me.xich ? this.xich : this.thanh; },
  thanh: {
    zoom: 1.85,
    step(t) { const C = wat(me); if (t < 46 && t % 2 === 0) for (const s of [0, 1]) { const [x, y] = handAt(me, s); suong(x + rnd(-7, 7), y + rnd(-7, 7), rnd(-.5, .5), rnd(-2.6, -1), { xich: 0 }, .7); } if (t === 4) waterSfx(1.3); if (t === 96) waterSfx(1.5); if (t === 120) say('Nước chảy thì đá mòn.', 100); if (t > 110 && t % 9 === 0) suong(me.x + rnd(-150, 150), GY - rnd(0, 30), rnd(-.2, .2), rnd(-2.2, -1), me, .6); },
    draw(t) { const e = me.eyeR; if (!e) return; const x = me.x + e[0] * SPRK * me.face * (me.hs || 1), y = GY + e[1] * SPRK; if (t >= 62 && t < 80) lap(x + 7, y, t - 62, 18, '#dff2ff', 22); if (t >= 122 && t < 140) lap(x + 5, y + 1, t - 122, 18, '#9fdcff', 26); }
  },
  xich: {
    zoom: 1.85,
    step(t) { const C = FIRE; if (t % 5 === 0) steam(me.x + rnd(-24, 24), GY - rnd(30, 104), 1, C, 8, 44); if (t % 4 === 0) { const x = me.x + rnd(-46, 46); suong(x, GY - rnd(4, 90), rnd(-.4, .4), rnd(-2, -.7), me, .7); } if (t === 26 || t === 50) steam(me.x + 26, GY - 92, 4, C, 5, 26); if (t === 70) whoosh();
      if (t === 98) { shake = 7; thud(.4); roarSfx(); splash(me.x, GY - 3, 170, C, 14, .13); steam(me.x, GY - 6, 12, C, 12, 46); } if (t === 112) say('Tới nữa đi...', 100); if (t > 98 && t % 47 === 0) steam(me.x + 34, GY - 82, 3, C, 5, 26); },
    back(t) { const k = clamp((t - 96) / 20, 0, 1); if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const q = (t * .9 + i * 22) % 110; g.globalAlpha = .1 * k * Math.sin(q / 110 * 3.14); disc(me.x + Math.sin(i * 2.4 + t / 26) * 30, GY - 14 - q, 20 + q * .12, '#c8401a'); } g.restore(); },
    draw(t) { const e = me.eyeR; if (!e || t < 100) return; const x = me.x + e[0] * SPRK * me.face, y = GY + e[1] * SPRK, q = t - 100; g.save(); g.globalCompositeOperation = 'lighter'; if (q < 24) { const u = ease(clamp(q / 7, 0, 1)), h = clamp((24 - q) / 15, 0, 1); for (const [l, w, c, al] of [[74, 4.6, '#c2260c', .7], [60, 2.4, '#ff7a2a', .95], [40, 1, '#fff2c0', 1]]) { g.globalAlpha = al * h; poly([[x - l * u, y], [x, y - w], [x + l * 1.25 * u, y], [x, y + w]], c); } } g.globalAlpha = .28 + .1 * Math.sin(t / 8); for (const d of [-5, 5]) disc(x + d, y + 1, 2.6, '#ff5a1c'); g.restore(); }
  },
  2: { // nhật thực: vầng đen viền đỏ sau lưng, giơ đại kiếm rồi gầm
    zoom: 1.25,
    k: [[0, {}], [26, { torso: -10, aF: 140, fF: 170, sa: 190, rest: 0 }], [96, { torso: -10, aF: 140, fF: 170, sa: 190, rest: 0 }], [116, { torso: 4, head: -10, shout: 1 }], [250, { torso: 4, head: -10, shout: 1 }]],
    step(t) { if (t === 60) { flash = 6; shake = 10; } if (t === 116) { shake = 20; quake(400, 200, 1); rageWave(400, GY - 80, 220); scorch(230, 570, undefined, 120); fire(me, { roar: 1 }); say('Còn ai nữa?', 100); } if (t > 116 && t < 160) shake = Math.max(shake, 4); if (t % 6 === 0) { darkSmoke(400 + rnd(-150, 150), GY, 3, 1.6, 10); embers(400 + rnd(-200, 200), GY - 6, 4); } },
    back(t) { const k = vq(t, 6, 50), x = 400, y = 206, r = 88; const G_ = ['#0a0206', '#1c040a', '#2c060c', '#440a10', '#5c0d14']; g.globalAlpha = .92 * k; G_.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 83, W, i < 4 ? 84 : GY - 332); }); g.globalAlpha = k; for (let i = 0; i < 30; i++) { const a = i * .2094 + t * .004, l = r + 14 + 50 * hash(i) + Math.sin(t / 7 + i) * 8; poly([[x + Math.cos(a - .07) * r, y + Math.sin(a - .07) * r], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.cos(a + .07) * r, y + Math.sin(a + .07) * r]], i % 2 ? CRIM : RED); } const m = vq(t, 20, 60); disc(x, y, r + 6, RED); disc(x, y, r + 2, HOT); g.save(); g.beginPath(); g.arc(x, y, r + 1, 0, 6.284); g.clip(); disc(x + (1 - m) * 190, y - (1 - m) * 60, r, '#050205'); g.restore(); g.globalAlpha = 1; },
  },
};
