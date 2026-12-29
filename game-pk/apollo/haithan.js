/* Bộ chiêu Hải Thần (Ocean Sovereign), hình thái thứ hai của dạng 2. Cùng phím, cùng tầm, cùng tổng sát thương với Thần Giáo Thái Dương nên hai hình thái ngang sức; khác động tác, vũ khí và hiệu ứng.
 *   U Tidal Dance, S+U Ocean Pierce, W+U Poseidon's Waltz, K+I Abyssal Breaker, K+U Mưa Hải Kích, W+I Vực Xoáy, I Phi Kích Xuyên Lãng, S+I Poseidon's Wrath (hai-ult.js)
 * Nội tại Ocean Rhythm dùng chung biến heat: 1 nấc Thủy Triều mỗi đòn trúng, tối đa 5, càng cao múa càng nhanh, nghỉ đánh thì tụt; đủ 5 nấc kích trắng xanh và chiêu có phần cường hoá (r5). */
const NUOC = PAL.bien;
/* ---------- hình nước ---------- */
function toeNuoc(x, y, n = 8, dir = 0, k = 1) { // nước toé: vương miện nước và các giọt văng
  const D = Array.from({ length: Math.round(n * 1.6) }, () => [rnd(-1, 1) * 4 * k + dir * 2.4, -rnd(2.5, 7.5) * k, rnd(2, 5)]), G = Array.from({ length: n }, (_, i) => [(i / (n - 1) - .5) * 2, rnd(.6, 1.1)]);
  add(24, t => lowres(q => { const u = ease(Math.min(1, (t + 1) / 7)), v = 1 - clamp((t - 6) / 14, 0, 1); q.save(); q.beginPath(); q.rect(-60, -200, W + 120, GY + 205); q.clip(); for (const [c, z] of [[NUOC[4], 1], [NUOC[2], .74], [NUOC[0], .4]]) for (const [i, h] of G) { const X = x + i * 34 * k * u, hh = 34 * k * h * u * v * (1 - Math.abs(i) * .45) * z; if (hh > 2) poly(q, [[X - 5 * z * k, y + 3], [X + i * 13 * k + dir * 7, y - hh], [X + 5 * z * k, y + 3]], c); } for (const [vx, vy, r] of D) { const X = x + vx * t, Y = y - 8 + vy * t + .34 * t * t, z = r * (1 - t / 26); q.fillStyle = NUOC[3]; q.fillRect(X, Y, z, z + 2); q.fillStyle = NUOC[1]; q.fillRect(X, Y, z * .5, z * .6); } q.restore(); }));
}
function luoiSong(q, x, y, r, an, day, t = 0) { // lưỡi sóng bán nguyệt: thân nước, mép ngoài bạc đầu, ngọn cuộn
  const n = 20, vien = (m, w, r0, gon) => { const P = []; for (let i = 0; i <= n; i++) { const u = (i / n - .5) * 2, b = an + u * 1.38, z = r * m + Math.sin(i * 1.9 - t * .8) * r * gon; P.push([x + Math.cos(b) * z, y + Math.sin(b) * z]); } for (let i = n; i >= 0; i--) { const u = (i / n - .5) * 2, b = an + u * 1.38, z = r * r0 - day * w * (1 - u * u); P.push([x + Math.cos(b) * z, y + Math.sin(b) * z]); } return P; };
  poly(q, vien(1.13, 1.25, 1, .035), NUOC[5]); poly(q, vien(1.07, 1.1, 1, .03), NUOC[4]); poly(q, vien(1, .78, .98, .02), NUOC[3]); poly(q, vien(.98, .4, .94, .02), NUOC[2]); poly(q, vien(1.06, .06, .99, .045), NUOC[0]);
  for (let i = 0; i < 6; i++) { const b = an + (i / 5 - .5) * 2.3, z = r * (1.18 + .12 * hash(i + (t >> 1))); q.fillStyle = i % 2 ? NUOC[0] : NUOC[2]; q.fillRect(x + Math.cos(b) * z - 2, y + Math.sin(b) * z - 2, 4, 4); }
}
function xoayNuoc(q, x, y, r, t, f = 1, al = 1) { // vòng xoáy: ba dòng nước cuốn quanh một tâm
  for (let k = 0; k < 3; k++) for (const [c, w] of [[NUOC[4], 1], [NUOC[3], .66], [NUOC[1], .28]]) { const P = [], Q = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = f * (t * .34 + k * 2.094 + u * 2.3), z = r * (.72 + .3 * u), d = r * .11 * w * Math.sin(u * 3.1416); P.push([x + Math.cos(a) * (z + d), y + Math.sin(a) * (z + d)]); Q.push([x + Math.cos(a) * (z - d), y + Math.sin(a) * (z - d)]); } q.globalAlpha = al; poly(q, P.concat(Q.reverse()), c); }
  for (let i = 0; i < 8; i++) { const a = f * (t * .3 + i * .785), z = r * (1.05 + .13 * hash(i + (t >> 1))); q.fillStyle = i % 2 ? NUOC[0] : NUOC[2]; q.fillRect(x + Math.cos(a) * z - 2, y + Math.sin(a) * z - 2, 4, 4); } q.globalAlpha = 1;
}
function cotNuoc(q, x, w, t, y1 = GY + 2, y0 = -40, ngon = 1) { // cột nước: thân cuộn lên, sợi nước chạy dọc, đầu xoè bọt
  const n = 18, H0 = y1 - y0; for (const [k, c] of [[1.3, NUOC[5]], [1.16, NUOC[4]], [.96, NUOC[3]], [.62, NUOC[2]], [.3, NUOC[1]]]) { const P = []; for (const s of [-1, 1]) for (let j = 0; j <= n; j++) { const i = s < 0 ? j : n - j, u = i / n, e = 1 + Math.max(0, u - .86) * 3.2 + (ngon ? Math.max(0, .12 - u) * 3 : 0); P.push([x + s * w * k * e * (.9 + .13 * Math.sin(u * 13 + t * .7 + s * 1.3 + k * 4)) + Math.sin(u * 6 + t * .4) * w * .07, y0 + H0 * u]); } poly(q, P, c); }
  for (let i = 0; i < 16; i++) { const u = ((hash(i) + t * (.05 + hash(i + 4) * .035)) % 1), X = x + (hash(i + 9) - .5) * w * 1.7, L = H0 * (.07 + hash(i + 2) * .11), Y = y1 - u * H0; q.fillStyle = i % 3 ? NUOC[0] : NUOC[4]; q.fillRect(X, Math.max(y0, Y - L), 3, Math.min(L, Y - y0)); }
  if (ngon) for (let i = 0; i < 11; i++) { const a = i / 10 * 3.1416, r = w * (.95 + .4 * hash(i + (t >> 1))); poly(q, blob(x + Math.cos(a) * r * 1.1, y0 + 6 - Math.sin(a) * r * .42, w * .32, .3, i + (t >> 2), 10), i % 2 ? NUOC[0] : NUOC[1]); }
}
function ngonSong(q, x, y, h, f, t) { // một con sóng đang đổ về phía f, chân ở (x, y)
  const V = (k, c) => { const P = [[x - f * h * 1.5, y], [x - f * h * .95, y - h * .34 * k], [x - f * h * .42, y - h * .82 * k], [x + f * h * .08, y - h * k], [x + f * h * .5, y - h * .86 * k], [x + f * h * .66, y - h * .58 * k], [x + f * h * .5, y - h * .5 * k], [x + f * h * .3, y - h * .64 * k], [x + f * h * .14, y - h * .5 * k], [x + f * h * .2, y - h * .2 * k], [x + f * h * .52, y]]; poly(q, P, c); };
  V(1.12, NUOC[5]); V(1.04, NUOC[4]); V(.9, NUOC[3]); V(.6, NUOC[2]); for (let i = 0; i < 9; i++) { const u = i / 8, X = x + f * h * lerp(-.5, .68, u), Y = y - h * (.84 + .24 * Math.sin(u * 2.6)) + Math.sin(t * .5 + i) * 2; poly(q, blob(X, Y, h * .1 + 2, .35, i + (t >> 2), 8), i % 3 ? NUOC[0] : NUOC[1]); }
}
function songLan(X, tre, R1, h) { add(30 + tre, t => { t -= tre; if (t < 0) return; const u = ease(t / 30), z = 1 - (t / 30) ** 1.6; lowres(q => { q.save(); q.beginPath(); q.rect(-60, -200, W + 120, GY + 204); q.clip(); for (const [c, w] of [[NUOC[4], 12], [NUOC[2], 6], [NUOC[0], 2.4]]) { q.strokeStyle = c; q.lineWidth = w * z + .8; q.beginPath(); q.ellipse(X, GY + 1, R1 * u, 8 + 15 * u, 0, 0, 6.284); q.stroke(); } for (const s of [-1, 1]) if (h * z > 7) ngonSong(q, X + s * (R1 * u - h * .3), GY + 3, h * z, s, t); q.restore(); }); }); } // vòng sóng lan sát đất, hai mép là hai con sóng đổ ra ngoài
function auraNuoc(a) { // hơi nước và giọt quanh người, vũng nước loang dưới chân
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt, n = 7 + (a.heat || 0) * 2; if (!(a.alt > 40)) { g.fillStyle = '#34a8dc'; g.globalAlpha = .26; g.beginPath(); g.ellipse(x, y + 1, 52, 7, 0, 0, 6.284); g.fill(); g.strokeStyle = '#c8f8ff'; g.lineWidth = 1.5; for (let i = 0; i < 2; i++) { const k = ((T * .014 + i / 2) % 1); g.globalAlpha = .7 * (1 - k); g.beginPath(); g.ellipse(x, y + 2, 14 + k * 48, 2 + k * 6, 0, 0, 6.284); g.stroke(); } }
  for (let i = 0; i < n; i++) { const q = (T * .9 + i * 17) % 90, px = x + Math.sin(i * 2.1 + T / 21) * (44 - q * .12), py = y - 8 - q * 1.25; g.globalAlpha = .85 * (1 - q / 90); g.fillStyle = i % 3 ? '#8ee6f4' : '#ffffff'; const z = i % 2 ? 3 : 4; g.fillRect(px | 0, py | 0, z, z); if (z > 3) { g.fillStyle = '#34a8dc'; g.fillRect((px | 0) + 2, (py | 0) + 2, 2, 2); } } g.globalAlpha = 1;
}
const nhieu = v => { const a = Math.floor(v), b = v - a; return lerp(hash(a), hash(a + 1), b * b * (3 - 2 * b)); }; // nhiễu trơn
function botSong(q, lv, r, t, len = 1) { // dải bọt bạc đầu chạy liền theo đường lv(x); len 1: bọt đùn lên, -1: chúc xuống
  for (const [c, k, o] of [['#4ab8f0', 1.25, .55], ['#a8ecfa', 1, .3], ['#ffffff', .72, 0]]) { const P = [], Q = []; for (let x = -70; x <= 870; x += 9) { const y = lv(x), n = nhieu(x * .045 + t * .05 + o * 9), m = nhieu(x * .13 - t * .09 + o * 5); P.push([x, y - len * r * k * (.35 + n * 1.1 + m * .45)]); Q.push([x, y + len * r * (.5 + o * 1.5 + .7 * nhieu(x * .06 - t * .04 + 40))]); } poly(q, P.concat(Q.reverse()), c); }
  for (let i = 0; i < 34; i++) { const x = hash(i) * 940 - 70, n = (t * .028 + hash(i + 3)) % 1; q.globalAlpha = 1 - n; q.fillStyle = i % 3 ? '#ffffff' : '#8ee6f4'; const z = 2 + hash(i + 9) * 3; q.fillRect(x + (hash(i + 5) - .5) * 46 * n, lv(x) - len * (r + n * 40 - n * n * 34), z, z); } q.globalAlpha = 1;
}
/* ---------- bộ chiêu ---------- */
const HT = { ...A2 }; Object.defineProperty(HT, 'laNuoc', { value: 1 }); // laNuoc: motion.js hỏi để tô màu quầng dưới chân
{
  const { trung, gan, dan, giu } = BOPHIM, r5 = a => (a.heat || 0) >= 5, foe = a => a === dm ? me : dm, BAYL = { tL: 20, kL: -60, tR: 50, kR: -40 };
  const danh = (a, d, tam, o = {}) => { const v = foe(a), q = (v.x - a.x) * a.face; return v.hp > 0 && q > -44 && q < tam && (v.alt || 0) < (o.cao || 150) ? trung(a, d, o) : 0; };
  const lat = a => { const p = a.pose; a.face = -a.face; a.pose = { ...p, axA: -(p.axA + p.torso) - p.torso }; }; // quay người, hướng kích ngoài sân giữ nguyên
  const phong = (a, px, n, cach = 74) => { const an = a.an; let c = 0; add(n, () => { }, t => { if (a.an !== an || over) return; const u = smooth(t / n), d = (u - c) * px, q = (foe(a).x - a.x) * a.face; c = u; if (q > cach || q < 0) a.x = clamp(a.x + d * a.face, 70, W - 70); }); };
  const xoay_ = (a, n = 12, r = 84) => { const an = a.an, f = a.face; add(n, t => { if (a.an !== an || a.away) return; const [x, y] = handAt(a); lowres(q => { q.save(); q.beginPath(); q.rect(-60, -200, W + 120, GY + 203); q.clip(); xoayNuoc(q, x, y, r, t, f, Math.min(1, (n - t) / 5) * .92); q.restore(); }); }); };
  const vetSong = (a, r, an, day, dy = 0) => { const f = a.face, x = a.x + 58 * f, y = GY - 78 - a.alt + dy; add(11, t => lowres(q => { q.globalAlpha = clamp((11 - t) / 6, 0, 1); luoiSong(q, x + f * t * 5, y, r * Math.min(1, (t + 3) / 5), f > 0 ? an : Math.PI - an, day * (1 - t / 14), t); q.globalAlpha = 1; })); }; // lưỡi sóng nhỏ văng theo mỗi nhát kích, chỉ để nhìn
  const song = (a, d, o = {}) => { const f = a.face, r = o.r || 26, life = o.life || 34, ng = o.ng || 0; dan(a, { x: a.x + 46 * f, y: o.y ?? GY - 74 - a.alt, vx: (o.v || 10) * f, r: r * .6, life, ve: (x, y, t) => lowres(q => { const v = clamp((life - t) / 6, 0, 1), z = r * Math.min(1, (t + 2) / 5), an = f > 0 ? ng : Math.PI - ng; for (let i = 2; i > 0; i--) { q.globalAlpha = v * .26 / i; luoiSong(q, x - f * i * 17, y, z * (1 - i * .1), an, 9, t); } q.globalAlpha = v; luoiSong(q, x, y, z, an, 15, t); q.globalAlpha = 1; }), trung: (x, y) => { trung(a, d, { kind: o.kind, kb: o.kb || 2 }); toeNuoc(x + f * 10, y + 14, 7, f, .8); hitMark(x, y, 44, f, NUOC); } }); whoosh(); };
  const xoan = (q, x0, y, L, r, t, f) => { // mũi khoan nước: ba dải xoắn quanh lõi, nhọn dần về trước
    const P = (m, c) => poly(q, [[x0, y - r * .34 * m], [x0 + f * L * .5, y - r * .62 * m], [x0 + f * L * .86, y - r * .34 * m], [x0 + f * L, y], [x0 + f * L * .86, y + r * .34 * m], [x0 + f * L * .5, y + r * .62 * m], [x0, y + r * .34 * m]], c); P(1.25, NUOC[5]); P(1.05, NUOC[4]); P(.78, NUOC[3]); P(.42, NUOC[1]);
    for (let k = 0; k < 3; k++) for (const [c, w] of [[NUOC[2], 7], [NUOC[0], 3]]) { const A = [], B = []; for (let i = 0; i <= 26; i++) { const u = i / 26, x = x0 + f * L * u, e = r * (.5 + .75 * Math.sin(u * 2.75)) * (1 - u ** 5), g0 = u * 13 - t * .95 + k * 2.094, yy = y + Math.sin(g0) * e, h = w * (.35 + .65 * Math.max(0, Math.cos(g0))) * (1 - u * .5) * .5; A.push([x, yy - h]); B.push([x, yy + h]); } poly(q, A.concat(B.reverse()), c); } };
  // rơi có gia tốc, tới đất mới qua khung kế
  const giang = (a, o) => { const an = a.an, i0 = a.i, h0 = Math.max(1, a.alt), x0 = a.x, tam = clamp((foe(a).x - a.x) * a.face - 20, 0, 250); let v = 2, het = 0; add(60, t => { if (!het && a.an === an) o.ve(t, a.x, GY - a.alt, v); }, () => { if (het) return; if (a.an !== an || a.i !== i0 || over) { het = 1; return; } a.ft = Math.min(a.ft, 30); v += 2.4; a.alt -= v; a.vy = 0; if (a.alt > 0) { a.vy = .42; a.x = clamp(x0 + tam * (1 - a.alt / h0) * a.face, 70, W - 70); } else { het = 1; a.alt = a.vy = 0; a.ft = 999; o.xong(a, a.x); } }, 1); };
  const ten = (n, m) => ({ ...m, n });

  HT.j1 = ten('Đâm Tam Xoa', A2.j1); HT.j2 = ten('Quét Triều', A2.j2); HT.j3 = ten('Hồi Kích Xoáy', A2.j3); HT.j4 = ten('Đột Kích Hải Lưu', A2.j4); HT.sj = ten('Quét Sóng Ngầm', A2.sj); HT.wj = ten('Triều Dâng', A2.wj); HT.kj = ten('Bổ Sóng', A2.kj); HT.dash = ten('Lướt Hải Lưu', A2.dash);
  HT.win = { ...A2.win, k: A2.win.k.map((k, i) => i === 1 ? [k[0], k[1], { say: 'Biển cả đã lên tiếng.' }] : k) };
  HT.i = { ...A2.i, n: 'Phi Kích Xuyên Lãng', k: A2.i.k.map((k, i) => i ? k : [k[0], k[1], { ...k[2], say: 'Xuyên sóng!' }]) };
  HT.si = { ...A2.si, n: 'Poseidon’s Wrath – Ocean Genesis' };

  /* U: Tidal Dance. Xoay kích trước người thành vòng xoáy, theo đà lao tới đâm, hạ người múc một nhát từ dưới lên, vòng kích qua đầu rồi đâm kết. Mỗi nhát văng một lưỡi sóng */
  const xoayTrung = d => (a, i) => { whoosh(); vetSong(a, 34, 0, 12); danh(a, d, 160); };
  HT.u = { n: 'Tidal Dance', k: [
    [6, { ...QUAT, torso: -10, aB: 72, fB: 106, axA: 198, ...STEP }],
    [8, { ...QUAT, torso: 0, axA: 10, quay: -360, ...STEP }, { fn(a) { a.r5 = r5(a); phong(a, 62, 24); xoay_(a, 26); } }, { nhip: 'vao', lan: 1, qua: xoayTrung(20) }],
    [11, { ...QUAT, torso: 6, axA: -108, quay: -360, x: 8, ...STEP }, 0, { nhip: 'deu', lan: 1, qua: xoayTrung(22) }],
    [8, { ...DRAW, quay: -360, axA: 92, x: 14 }, 0, { nhip: 'ra' }],
    [4, { ...LUNGE, x: 38, shout: 1 }, { sp: 1, fn(a) { phong(a, 26, 6); vetSong(a, 30, 0, 12, 6); danh(a, 28, 190, { kb: 1 }); } }],
    [6, { torso: 26, head: -10, ...CROUCH, aB: 8, fB: 34, axA: 8, hai: 14, x: 40 }],
    [5, { torso: -16, head: -10, aB: 132, fB: 160, axA: 172, hai: 0, aF: -14, fF: 26, x: 52, ...WIDE }, { sp: 1, fn(a) { phong(a, 22, 6); whoosh(); vetSong(a, 48, -.7, 17, -14); danh(a, 30, 185, { kb: 1, cao: 190 }); } }],
    [9, { torso: -4, aB: 60, fB: 104, axA: 98, quay: -360, hai: 0, aF: 60, fF: 96, x: 54, ...STEP }, { fn: a => { whoosh(); xoay_(a, 9, 70); } }],
    [5, { ...LUNGE, torso: 28, axA: 62, x: 80, shout: 1 }, { sp: 1, ray: 1, fn(a) { phong(a, 30, 7); vetSong(a, 44, 0, 17); toeNuoc(a.x + 90 * a.face, GY, 8, a.face, .9); danh(a, 48, 215, { kind: 'down', kb: 8 }); if (a.r5) song(a, 40, { r: 36, v: 13, kind: 'down', kb: 6 }); } }],
    [6, { ...LUNGE, torso: 30, axA: 60, x: 84 }],
    [9, { ...DRAW, torso: 6, axA: 92, x: 74 }]] };

  /* S+U: Ocean Pierce. Hạ thấp trọng tâm, lao xuyên qua địch theo dòng hải lưu, hãm gót, xoay người rút kích rồi đâm trả một mũi khoan nước đẩy địch văng ra xa */
  HT.su = { n: 'Ocean Pierce', k: [
    [8, { ...DRAW, torso: 30, head: -14, axA: 60, tL: -72, kL: -26, tR: 76, kR: -18, x: -12 }, { charge: 7 }],
    [9, { ...LUNGE, torso: 46, head: -18, axA: 44, y: -10, tL: -56, kL: -70, tR: 30, kR: -30, x: 0, shout: 1 }, { fn(a) {
      const v = foe(a), f = a.face, from = a.x, y = GY - 66 - a.alt, d = (v.x - a.x) * f, thru = d > -20 && d < 380 && v.hp > 0, to = clamp(thru ? v.x + 92 * f : a.x + 250 * f, 70, W - 70), di = t => { const u = clamp(t / 9, 0, 1); return u < .25 ? u * u * 2.4 : 1 - (1 - u) ** 1.7 * 1.387; }; a.r5 = r5(a); whoosh(); toeNuoc(from, GY, 9, -f, 1); let ok = 0;
      add(26, t => lowres(q => { const w = 1 - clamp((t - 8) / 17, 0, 1), xx = lerp(from, to, clamp(di(t), 0, 1)), xb = lerp(from, to, clamp((t - 10) / 15, 0, 1)); if (Math.abs(xx - xb) < 6) return; for (const [c, k] of [[NUOC[5], 22], [NUOC[4], 18], [NUOC[3], 13], [NUOC[2], 7], [NUOC[0], 2.6]]) { const P = [], Q = []; for (let i = 0; i <= 18; i++) { const u = i / 18, x = lerp(xb, xx + 40 * f, u), h = k * w * Math.sin(Math.min(1, u * 1.15) * 3.1416) ** .5, s = Math.sin(u * 9 - t * .8) * 7 * w * (1 - u); P.push([x, y + s - h]); Q.push([x, y + s + h]); } poly(q, P.concat(Q.reverse()), c); } for (let i = 0; i < 9; i++) { const u = hash(i), x = lerp(xb, xx, u); q.fillStyle = i % 2 ? NUOC[0] : NUOC[2]; q.fillRect(x, y + (hash(i + 5) - .5) * 60 + t * 1.6, 4 * w + 1, 4 * w + 1); } }),
        t => { if (t > 9 || a.an !== 'su') return; if (t % 3 === 1) afterImage(a, 12); a.x = lerp(from, to, clamp(di(t), 0, 1)); if (!ok && thru && (a.x - v.x) * f > -50) { ok = 1; trung(a, 50, { kind: 0 }); hitMark(v.x, y, 60, f, NUOC); toeNuoc(v.x, y + 20, 8, f, .9); shake = Math.max(shake, 8); } });
    } }],
    [6, { ...LUNGE, torso: -6, axA: 96, ...CROUCH, x: 0, hep: .34 }, { fn(a) { a.slide = 5 * a.face; toeNuoc(a.x + 20 * a.face, GY, 7, a.face, .8); a.quayLai = Math.abs(foe(a).x - a.x) < 270 && (foe(a).x - a.x) * a.face < 0; } }],
    [6, { ...DRAW, torso: -14, aB: -70, fB: 20, axA: 106, hai: 40, ...STEP }, { fn: a => xoay_(a, 7, 52) }, { truoc(a) { if (a.quayLai) lat(a); a.quayLai = 0; } }], // xoay người rút kích về sau hông
    [6, { ...LUNGE, torso: 28, axA: 62, x: 16, shout: 1 }, { fn(a) { const v = foe(a), f = a.face, x0 = a.x + 40 * f, y = GY - 76 - a.alt, L = a.r5 ? 214 : 184; whoosh(); thud(.6); shake = Math.max(shake, 9); add(18, t => lowres(q => { const u = ease(Math.min(1, (t + 1) / 5)), z = 1 - clamp((t - 9) / 9, 0, 1); q.globalAlpha = Math.min(1, z * 1.5); xoan(q, x0 + f * (1 - z) * 70, y, L * u, (a.r5 ? 46 : 37) * z, t, f); q.globalAlpha = 1; })); if (danh(a, a.r5 ? 118 : 96, a.r5 ? 215 : 185, { kind: 'launch', kb: 8, cao: 190 }) && v.hp > 0) { toeNuoc(v.x, GY - 50, 9, f, 1.1); fling(v, 8 * f, 8, { bounces: 1 }); } } }],
    [8, { ...LUNGE, torso: 30, axA: 60, x: 18 }],
    [8, { torso: 4, x: 10, ...STEP }]] };

  /* W+U: Poseidon's Waltz. Tung kích lên, xoay người hai lượt rồi chụp lại; múa ba vòng ở ba tầm: trước ngực, trên đầu, sát đất. Mỗi vòng thả một lưỡi sóng bán nguyệt */
  const BAY_G = 16, TUNG = { torso: -12, head: -16, aB: 140, fB: 168, axA: 190, sp: 0, hai: 0, aF: 104, fF: 136, ...STEP };
  const vong0 = (x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.stroke(); };
  const bay = a => { a.away = 1; whoosh(); const f0 = a.face; toeNuoc(a.x, GY, 6, 0, .7); add(60, t => { if (a.an !== 'wu' || a.i < 1 || a.i > 4) return; const n = (a.i - 1) * 4 + Math.min(4, a.ft), k = n / BAY_G, y = GY - a.alt - 124 - 4 * 92 * k * (1 - k), ve = (m, al) => { const w = (180 - 45 * m) * R; g.globalAlpha = al; spearAt(a.x + 12 * f0, y, Math.atan2(Math.cos(w), Math.sin(w) * f0), a.r5); }; lowres(q => xoayNuoc(q, a.x + 12 * f0, y, 62, t, f0, .6)); for (let i = 3; i > 0; i--) ve(n - i * .35, .16); ve(n, 1); g.globalAlpha = 1; }, () => { if (a.away && (a.an !== 'wu' || a.i > 4)) { a.away = 0; if (a.an !== 'wu' && a.face !== f0 && a.an === 'idle') a.face = f0; } }); };
  const VONG = [{ torso: -2, aB: 82, fB: 116, ...STEP }, { torso: -10, head: -10, aB: 138, fB: 160, ...STEP }, { torso: 22, head: -8, aB: 40, fB: 74, ...CROUCH }], CAO = [84, 104, 52], NG = [0, -.35, .2];
  const vong = i => [8, { ...QUAT, ...VONG[i], axA: 180 - VONG[i].torso, quay: -360, x: i * 8 }, { fn: a => xoay_(a, 9, [82, 74, 78][i]) }, { nhip: 'deu', lan: 1, qua(a) { song(a, 46, { r: 27 + i * 2, ng: NG[i], y: GY - CAO[i] - a.alt, kind: i === 2 && !a.r5 ? 'down' : 0 }); } }];
  HT.wu = { n: 'Poseidon’s Waltz', k: [
    [7, { torso: 14, ...CROUCH, aB: -16, fB: 34, axA: 170, hai: 0, aF: 10, fF: 40 }],
    [4, { ...TUNG, hep: .32 }, { fn(a) { a.r5 = r5(a); bay(a); } }],
    [4, { ...TUNG, aB: 74, fB: 120, aF: 74, fF: 120, hep: 1 }, 0, { truoc: lat }], [4, { ...TUNG, aB: 74, fB: 120, aF: 74, fF: 120, hep: .32 }], [4, { ...TUNG, hep: 1 }, 0, { truoc: lat }],
    vong(0), vong(1), vong(2),
    [6, { ...CUTD, x: 26, shout: 1 }, { sp: 1, fn(a) { a.away = 0; vetSong(a, 46, .25, 18); danh(a, 28, 180, { kb: 3 }); if (a.r5) song(a, 44, { r: 42, v: 12, y: GY - 80 - a.alt, kind: 'launch', kb: 5 }); } }],
    [5, { ...CUTD, torso: 28, axA: 30, x: 28 }], [8, { ...CUTD, torso: 10, axA: 66, x: 22 }]] };

  /* K+I (1 vạch): Abyssal Breaker. Bật lên, xoay kích gom nước, giáng xuống: cột nước dựng lên ở chỗ chạm đất, hai con sóng đổ ra hai bên */
  const gom = (a, r) => add(10, t => lowres(q => { const [x, y] = handAt(a); for (let j = 0; j < 10; j++) { const b = j * .628 + t * .22, d = r * (1 - t / 10) + 18; shard(q, x + Math.cos(b) * d, y + Math.sin(b) * d, 12, 3.4, b + 1.2, j % 2 ? NUOC[0] : NUOC[3]); } }));
  HT.ki = { ...A2.ki, n: 'Abyssal Breaker – Hải Uy Phá Thiên', k: [
    [6, { ...OVER, axA: 200, ...BAYL }, { say: 'Hải uy phá thiên!', fn(a) { a.r5 = r5(a); a.vy = 8.6; whoosh(); toeNuoc(a.x, GY, 8, 0, .9); } }],
    [8, { torso: 2, aB: 118, fB: 150, axA: 6, quay: -360, hai: 0, aF: 40, fF: 80, ...BAYL }, { fn: a => { gom(a, 120); xoay_(a, 14, 80); } }, { nhip: 'vao' }],
    [6, { torso: -8, aB: 130, fB: 160, axA: 160, quay: -360, hai: 0, aF: 60, fF: 96, ...BAYL }, { fn: a => { whoosh(); gom(a, 90); } }, { nhip: 'deu' }],
    [60, { torso: 34, aB: 30, fB: 40, axA: -12, hai: 22, tL: -24, kL: -78, tR: 48, kR: -40, x: 0, shout: 1 }, { fn: a => giang(a, { ve: (t, x, y, v) => lowres(q => { const L = Math.min(150, v * 5), X = x + 12 * a.face; for (const [c, w] of [[NUOC[4], 26], [NUOC[3], 18], [NUOC[1], 7]]) poly(q, [[X - w, y - 34], [X + Math.sin(t) * 5, y - 40 - L], [X + w, y - 34], [X, y - 4]], c); }), xong(a, x) {
      const X = x + 26 * a.face, v = foe(a), big = a.r5; thud(1); flash = 8; blast(X, GY - 34, 118, NUOC); songLan(X, 0, 175, 58); if (big) songLan(X, 8, 235, 74); toeNuoc(X, GY, 14, 0, 1.9);
      add(40, t => { const u = ease(Math.min(1, (t + 1) / 8)), z = 1 - clamp((t - 20) / 20, 0, 1) ** 1.5, top = lerp(GY, 74, u) + (1 - z) * 250; if (z > .03) lowres(q => cotNuoc(q, X, (big ? 58 : 46) * (.55 + .45 * z), t, GY + 3, Math.min(GY - 12, top))); });
      if (gan(X, big ? 205 : 172, 210)) { trung(a, big ? 296 : 264, { kind: 'launch', kb: 6, tu: x }); if (v.hp > 0) fling(v, 5 * Math.sign(v.x - x || 1), 13, { bounces: 1 }); }
    } }) }],
    [6, { torso: 40, head: 8, tL: -78, kL: -8, tR: 84, kR: -22, aB: 34, fB: 46, axA: -18, hai: 22, x: 0 }],
    [9, { torso: 28, ...CROUCH, aB: 32, fB: 44, axA: -4, hai: 22, x: 0 }], [9, { torso: 8, ...STEP, axA: 60, x: 0 }]] };

  // K+U: Mưa Hải Kích, ba mũi kích nước đâm chéo xuống, phản lực giữ người lơ lửng
  const tiaXuong = (a, i) => { const f = a.face, [x0, y0] = tipAt(a), x1 = clamp(dm.x + (i - 1) * 40 * f, 0, W), k = Math.max(50, (x1 - x0) * f), X = x0 + k * f, an = Math.atan2(GY - y0, X - x0), L = Math.hypot(X - x0, GY - y0); a.vy = Math.max(a.vy, 0) * .3 + 3.2; whoosh(); add(14, t => lowres(q => { const u = Math.min(1, (t + 1) / 3), v = 1 - clamp((t - 3) / 11, 0, 1), w = 12 * v + 1, at = (m, s) => [x0 + Math.cos(an) * L * m - Math.sin(an) * s, y0 + Math.sin(an) * L * m + Math.cos(an) * s], b = clamp((t - 4) / 10, 0, 1) * .8; for (const [c, z] of [[NUOC[4], 1.3], [NUOC[3], .95], [NUOC[1], .45]]) { poly(q, [at(b, -w * z * .2), at(u * .86, -w * z), at(u, 0), at(u * .86, w * z), at(b, w * z * .2)], c); for (const s of [-1, 1]) poly(q, [at(u * .74, s * w * z * .5), at(u * .8, s * w * (z + 1.1)), at(u * .95, s * w * (z * .5 + 1.1)), at(u * .82, s * w * .6)], c); } })); toeNuoc(X, GY, 7, f * .5, .8); if (gan(X, 62, 130) && trung(a, 45, { kind: i === 2 ? 'down' : 0, kb: 2 })) { hitMark(dm.x, GY - 70 - dm.alt, 46, f, NUOC); shake = 7; } };
  HT.ku = { ...A2.ku, n: 'Mưa Hải Kích', k: [
    [6, { ...BOPHIM.P(A2, 'kj', 0, { x: 0, axA: 200 }) }, { fn(a) { a.vy = Math.max(a.vy, 3); } }],
    [8, { ...QUAT, torso: 8, aB: 74, fB: 104, axA: 0, quay: -360, tL: -20, kL: -64, tR: 48, kR: -30 }, { fn: a => xoay_(a, 24, 72) }, { nhip: 'vao', goc: 52, lan: 1, qua: a => tiaXuong(a, 0) }],
    [16, { ...QUAT, torso: 14, aB: 72, fB: 102, axA: 0, quay: -720, tL: -20, kL: -64, tR: 48, kR: -30 }, 0, { nhip: 'deu', goc: 52, lan: 2, qua: (a, i) => tiaXuong(a, i + 1) }],
    [12, { ...IDLES[2], torso: 8, axA: 70, quay: -360, tL: -18, kL: -44, tR: 36, kR: 0 }, 0, { nhip: 'ra' }]] };

  // W+I (1 vạch): Vực Xoáy, xoáy nước mở dưới chân địch, ba nhịp cuốn rồi phun thành cột
  HT.wi = { ...A2.wi, n: 'Vực Xoáy', k: [
    [14, { ...OVER, axA: 190, ...STEP }, { say: 'Chìm đi!', dark: 120 }],
    [66, { torso: 20, head: -4, aB: 34, fB: 44, axA: -4, hai: 22, ...CROUCH }, { fn(a) {
      const v = dm; let X = v.x, got = 0; toeNuoc(a.x + 24 * a.face, GY, 9, a.face, 1);
      add(82, t => { const k = ease(Math.min(1, t / 12)) * (t > 68 ? Math.max(0, 1 - (t - 68) / 14) : 1), r = 104 * k; if (r > 4) lowres(q => { q.save(); q.translate(X, GY + 2); q.scale(1, .24); poly(q, blob(0, 0, r * 1.1, .06, t >> 2, 30), NUOC[5]); poly(q, blob(0, 0, r, .06, t >> 2, 30), NUOC[4]); for (let j = 0; j < 4; j++) xoayNuoc(q, 0, 0, r * (.92 - j * .22), t * (1 + j * .35), 1); dot(q, 0, 0, r * .16, NUOC[5]); q.restore(); for (let s = 0; s < 2; s++) for (let i = 0; i < 7; i++) { const a0 = t * .26 + i * .9 + s * 3.14, u = i / 7, d = r * (.95 - u * .72), y = GY - u * 118 * k; q.fillStyle = [NUOC[3], NUOC[2], NUOC[0]][i % 3]; q.fillRect(X + Math.cos(a0) * d - 5, y + Math.sin(a0) * d * .2, 10, 5); } for (const h of [16, 30, 44]) { const u = t - h; if (u >= 0 && u < 12) { q.strokeStyle = NUOC[0]; q.lineWidth = 6 * (1 - u / 12); q.beginPath(); q.ellipse(X, GY - 10 - u * 9, r * (1 - u / 15), r * .2 * (1 - u / 15), 0, 0, 6.284); q.stroke(); } } });
        if (t >= 60) { const n = t - 60, u = ease(Math.min(1, (n + 1) / 7)), z = 1 - clamp((n - 10) / 12, 0, 1); if (z > .03) lowres(q => cotNuoc(q, X, 54 * (.5 + .5 * z), t, GY + 3, Math.min(GY - 12, lerp(GY, 50, u) + (1 - z) * 260))); } },
        t => { if (t < 12) X = clamp(lerp(X, v.x, .25), 70, W - 70); if ([16, 30, 44].includes(t)) { shake = 13; thud(.6); toeNuoc(X, GY, 8, 0, 1); if (gan(X, 72, 240)) { const o = trung(a, 48); got = got || o; } } if (got && v.hp > 0 && t < 60) { giu(v); v.x = lerp(v.x, X, .15); v.alt = lerp(v.alt, 14, .1); }
          if (t === 60) { flash = 9; stop = 4; shake = 24; thud(1); blast(X, GY - 40, 110, NUOC); toeNuoc(X, GY, 14, 0, 1.8); if (gan(X, 100, 260)) { trung(a, 126, { kind: 'launch', kb: 5, tu: X }); if (v.hp > 0) fling(v, 5 * a.face, 12, { bounces: 1 }); } } });
    } }],
    [12, {}]] };
}
