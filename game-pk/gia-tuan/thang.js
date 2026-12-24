/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
let CUP = null; // khối rubik đang tự giải
const TAY_CAO = { torso: 0, aF: 150, fF: 175, head: -8, aB: -10, fB: 30 };
const NGUOI_HUNG = { // Trái Đất mọc sau lưng, vệ tinh bay vòng quanh
  k: [[0, {}], [30, { ...TAY_CAO }], [250, { ...TAY_CAO }]],
  step(t) { if (t === 60) say('Trái Đất có ta canh giữ.', 110); if (t === 34) { flash = 4; shake = 6; ring(400, GY - 100, 150, '#8fd8ff', 22); } },
  sat(q, t, front) { for (let i = 0; i < 4; i++) { const a = t * .024 + i * 1.571, z = Math.sin(a), k = vq(t, 40, 80); if (z > 0 === front) satArt(q, 400 + Math.cos(a) * 262 * k, 214 + z * 52 - Math.cos(a) * 26, .8 + z * .2, t, 0); } },
  back(t) { const k = vq(t, 6, 60); g.fillStyle = `rgba(5,8,28,${.82 * k})`; g.fillRect(0, 0, W, GY); lowres(q => { for (let i = 0; i < 60; i++) if ((t + i * 13) % 90 > 12) dot(q, hash(i) * W, hash(i + 60) * 370, 1.6, '#ffffff'); globe(q, 400, 390 - 150 * k, 150, t); this.sat(q, t, false); }, k); },
  draw(t) { lowres(q => this.sat(q, t, true), vq(t, 40, 80)); },
};
const DIA_DANG = { // trái cấm rơi vào tay, rắn bò ra ngóc đầu sau lưng
  k: [[0, {}], [30, { ...TAY_CAO }], [250, { ...TAY_CAO }]],
  step(t) { if (t === 70) { shake = 5; ring(...handAt(me), 40, '#ff9ab0', 14); } if (t === 96) say('Trái cấm này, ta hái.', 100); },
  back(t) { const k = vq(t, 0, 40), u = vq(t, 60, 130); lowres(q => eden(q, t, k), k); if (u <= .03) return; lowres(q => { q.beginPath(); q.rect(0, 0, W, GY + 2); q.clip(); const P = []; for (let i = 0; i <= 50 * u; i++) { const v = i / 50; P.push([lerp(690, 500, v) + Math.sin(v * 9 + t / 16) * 40 * (1 - v * .6), GY + 16 - Math.max(0, v - .25) * 250]); } if (P.length < 3) return; const h = P[P.length - 1]; serpBody(q, P.reverse(), 12, 19, t); serpHead(q, h[0], h[1] - 8, Math.PI - .15, 1.15, .3 + Math.max(0, Math.sin(t / 8)) * .4, t); }); },
  draw(t) { if (t < 40) return; const [x, y] = handAt(me), v = clamp((t - 40) / 30, 0, 1), yy = lerp(60, y - 12, v * v); lowres(q => { bigApple(q, x, yy, 12, Math.sin(t / 12) * .15 * v); for (let i = 0; i < 16; i++) { const u = (t * .006 + hash(i)) % 1; q.fillStyle = i % 3 ? '#f8a8c8' : '#ffffff'; q.fillRect(130 + hash(i + 9) * 540 + Math.sin(u * 9 + i) * 26, 130 + u * 280, 7, 4); } }); },
};
const VICTORY = {
  1: { // khối rubik tự xoay trên tay, giải xong thì nổ thành hoa giấy sáu màu
    k: [[0, { cube: 0 }], [24, { ...TAY_CAO, cube: 0 }], [250, { ...TAY_CAO, cube: 0 }]],
    step(t) { if (t === 1) CUP = scramble(8); if (t >= 30 && t < 126 && (t - 30) % 12 === 11) { turnCube(CUP.C, ...CUP.M[(t - 30) / 12 | 0]); shake = 2; } if (t === 134) { flash = 6; shake = 8; const [x, y] = handAt(me), P = Array.from({ length: 70 }, (_, i) => [rnd(-7, 7), rnd(-9, 1), RC[i % 6], rnd(5, 9) | 0]); add(110, q => P.forEach(([u, v, c, s], i) => { const Y = Math.min(GY - 3, y - 30 + v * q + .12 * q * q); g.fillStyle = c; g.fillRect(x + u * q * .8 | 0, Y | 0, s, Y > GY - 4 ? 3 : Math.max(2, Math.abs(Math.sin(q / 5 + i)) * s) | 0); })); say('Giải xong rồi.', 100); } },
    draw(t) { if (t < 6) return; const [x, y] = handAt(me), i = Math.floor((t - 30) / 12), on = t >= 30 && i < 8, m = on ? CUP.M[i] : null, S = 40 * vq(t, 6, 26) + (t > 134 ? Math.sin(t / 10) * 2 : 0); if (t > 134) for (let j = 0; j < 12; j++) { const a = j * .5236 + t * .02; line(x + Math.cos(a) * 44, y - 34 + Math.sin(a) * 44, x + Math.cos(a) * 62, y - 34 + Math.sin(a) * 62, 4, RC[j % 6]); } lowres(q => cube3(q, x, y - S * .85, S, CUP.C, -.44, .6 + t * .03, { turn: on ? [m[0], m[1], m[2] * 1.5708 * ease((t - 30) % 12 / 12)] : null })); },
  },
  2: { get _() { return isAdam() ? DIA_DANG : NGUOI_HUNG; }, get k() { return this._.k; }, zoom: 1.25, step(t) { this._.step(t); }, back(t) { this._.back(t); }, draw(t) { this._.draw(t); } },
};
