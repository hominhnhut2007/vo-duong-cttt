/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // gom chấm năng lượng thành quả cầu đen trong tay rồi bóp nát
    k: [[0, {}], [26, { torso: 0, aF: 80, fF: 60, head: -4, aB: -10, fB: 30, fist: 0 }], [124, { torso: 0, aF: 82, fF: 62, head: -4, aB: -10, fB: 30, fist: 0 }], [132, { torso: -3, aF: 84, fF: 74, head: -8, aB: -14, fB: 26, fist: 1 }], [250, { torso: -3, aF: 84, fF: 74, head: -8, aB: -14, fB: 26, fist: 1 }]],
    step(t) { const [x, y] = handAt(me); if (t > 120 && t < 134) shake = 3; if (t === 132) { shake = 14; flash = 6; kdots(x + 16, y, 70, 130, 40); kdots(x + 16, y, 40, 70, 30); ring(x + 16, y, 120, HC.l, 22); smoke(x + 10, y, 8); } if (t > 140 && t % 16 === 0) smoke(x + 8, y, 2); if (t === 146) say('Mới khởi động thôi.', 100); },
    back(t) { g.fillStyle = `rgba(4,8,8,${.6 * vq(t, 0, 40) * (1 - .6 * vq(t, 130, 160))})`; g.fillRect(0, 0, W, GY); },
    draw(t) { if (t < 26 || t >= 132) return; const [x, y] = handAt(me), k = vq(t, 30, 110), r = 4 + 24 * k; for (let i = 0; i < 46; i++) { const u = (t * .022 + hash(i)) % 1, a = hash(i + 50) * 6.283 + u * 3, d = (1 - u) * 190; if (t < 40 + i) continue; disc(x + 16 + Math.cos(a) * d, y - r * .4 + Math.sin(a) * d * .8, 1.5 + 3 * (1 - u), KDC[i % 5]); } darkOrb(x + 16, y - r * .4, r); },
  },
  2: { // hố đen mở sau lưng, thiên thạch bay vòng, trận đồ dưới chân
    zoom: 1.2,
    k: [[0, {}], [40, { torso: -5, head: -8, y: -52, aF: 60, fF: 146, aB: -56, fB: -30, fist: 0, cp: .9, glow: 1, lit: 1 }], [120, { torso: -5, head: -8, y: -58, aF: 62, fF: 146, aB: -56, fB: -30, fist: 0, cp: .9, glow: 1, lit: 1 }], [190, { torso: -5, head: -8, y: -50, aF: 60, fF: 146, aB: -56, fB: -30, fist: 0, cp: .9, glow: 1, lit: 1 }], [250, { torso: -5, head: -8, y: -56, aF: 62, fF: 146, aB: -56, fB: -30, fist: 0, cp: .9, glow: 1, lit: 1 }]],
    step(t) { if (t === 44) { shake = 14; flash = 4; } if (t > 30 && t % 14 === 0) stardust(400, GY - 100, 10, 150); if (t === 80) say('Vũ trụ này là của ta.', 110); },
    da(t, front) { for (let i = 0; i < 9; i++) { const a = t * .022 + i * .698, z = Math.sin(a), k = vq(t, 40 + i * 3, 90 + i * 3); if (z > 0 === front && k > 0) rock(400 + Math.cos(a) * (225 + i % 3 * 26), 236 + z * 112 + (1 - k) * 220, (11 + i % 3 * 5) * (1 + z * .25), t * .03 + i, i % 2, i); } },
    back(t) { const k = vq(t, 8, 60); g.fillStyle = `rgba(5,3,14,${.82 * k})`; g.fillRect(0, 0, W, GY); for (let i = 0; i < 50; i++) if ((t + i * 11) % 80 > 10) cellSao(hash(i) * W, hash(i + 40) * 380, i % 7 ? 2 : 3, i % 3 ? '#ffffff' : HC.l, k); if (k > .05) hole(400, 214, 96 * k, t); this.da(t, false); rune(400, GY - 2, 150 * k, 1, .16, t); },
    draw(t) { this.da(t, true); },
  },
};
function cellSao(x, y, s, c, al) { g.globalAlpha = al; g.fillStyle = c; g.fillRect(x | 0, y | 0, s, s); g.globalAlpha = 1; }
