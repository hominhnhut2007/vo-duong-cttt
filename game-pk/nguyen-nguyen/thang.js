/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // múa một vòng quyền, dải nước xoắn quanh người rồi vỡ thành mưa
    vong(t, front) { const C = wat(me), al = clamp((172 - t) / 14, 0, 1), u = vq(t, 16, 90); if (al <= 0 || u <= 0) return; g.globalAlpha = al; for (const [w, c, o] of [[17, C.deep, 3], [13, C.a, 0], [7, C.b, -3], [3, C.w, -5]]) for (let i = 0; i < 130 * u; i++) { const v = i / 130, a = v * 12.6 - t * .09; if (Math.sin(a) > 0 !== front) continue; const e = Math.sin(v / u * 3.14); cell(400 + Math.cos(a) * (104 - 26 * v), GY - 14 - v * 88 + Math.sin(a) * 4 + o * e, Math.max(2, w * (.35 + .65 * e)), c); } g.globalAlpha = 1; },
    step(t) { const C = wat(me); if (t > 20 && t < 160 && t % 7 === 0) drops(400 + rnd(-100, 100), GY - rnd(20, 150), 4, C); if (t === 162) { shake = 10; flash = 4; splash(400, GY - 90, 120, C, 26); drops(400, GY - 150, 60, C, 0, -.8, 9, 60); ring(400, GY - 80, 150, C.b, 24); } if (t > 168 && t % 3 === 0) drops(rnd(180, 620), 170, 3, C, 0, 1, 3, 40); },
    back(t) { this.vong(t, false); },
    draw(t) { this.vong(t, true); if (t > 160) { const k = vq(t, 160, 200); g.globalAlpha = .8; for (const [r, h, c] of [[170, 9, wat(me).deep], [140, 6, wat(me).a], [80, 2, wat(me).w]]) { g.fillStyle = c; g.fillRect(400 - r * k | 0, GY + 2 - (h >> 1), r * 2 * k | 0, h); } g.globalAlpha = 1; } },
  },
  2: { // nhật thực: vầng đen viền đỏ sau lưng, giơ đại kiếm rồi gầm
    zoom: 1.25,
    k: [[0, {}], [26, { torso: -10, aF: 140, fF: 170, sa: 190, rest: 0 }], [96, { torso: -10, aF: 140, fF: 170, sa: 190, rest: 0 }], [116, { torso: 4, head: -10, shout: 1 }], [250, { torso: 4, head: -10, shout: 1 }]],
    step(t) { if (t === 60) { flash = 6; shake = 10; } if (t === 116) { shake = 20; quake(400, 200, 1); rageWave(400, GY - 80, 220); scorch(230, 570, undefined, 120); fire(me, { roar: 1 }); say('Còn ai nữa?', 100); } if (t > 116 && t < 160) shake = Math.max(shake, 4); if (t % 6 === 0) { darkSmoke(400 + rnd(-150, 150), GY, 3, 1.6, 10); embers(400 + rnd(-200, 200), GY - 6, 4); } },
    back(t) { const k = vq(t, 6, 50), x = 400, y = 206, r = 88; const G_ = ['#0a0206', '#1c040a', '#2c060c', '#440a10', '#5c0d14']; g.globalAlpha = .92 * k; G_.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 83, W, i < 4 ? 84 : GY - 332); }); g.globalAlpha = k; for (let i = 0; i < 30; i++) { const a = i * .2094 + t * .004, l = r + 14 + 50 * hash(i) + Math.sin(t / 7 + i) * 8; poly([[x + Math.cos(a - .07) * r, y + Math.sin(a - .07) * r], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.cos(a + .07) * r, y + Math.sin(a + .07) * r]], i % 2 ? CRIM : RED); } const m = vq(t, 20, 60); disc(x, y, r + 6, RED); disc(x, y, r + 2, HOT); g.save(); g.beginPath(); g.arc(x, y, r + 1, 0, 6.284); g.clip(); disc(x + (1 - m) * 190, y - (1 - m) * 60, r, '#050205'); g.restore(); g.globalAlpha = 1; },
  },
};
