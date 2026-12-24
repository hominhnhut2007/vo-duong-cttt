/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // rìu hút sét, rồi cúp điện cả sân: chỉ còn mắt kính loé trong bóng tối
    k: [[0, {}], [24, { ...UP, grin: 1 }], [112, { ...UP, grin: 1, head: -6 }], [138, { ...GLASS }], [250, { ...GLASS, grin: 1 }]],
    step(t) { if (t > 28 && t < 104 && t % 18 === 0) { shake = 10; flash = 4; const m = axeNow(me).mid, s = t; add(12, q => { g.globalAlpha = 1 - q / 13; sam(m[0] + rnd(-90, 90), -20, m[0], m[1], { w: 5, seed: s, fork: 2, amp: 20 }); g.globalAlpha = 1; }); } if (t === 104) { flash = 8; shake = 14; } if (t === 150) say('Blackout.', 90); },
    back(t) { g.fillStyle = `rgba(3,6,16,${t > 106 ? .93 : .45 * vq(t, 0, 24)})`; g.fillRect(0, 0, W, H); if (t > 112) for (let i = 0; i < 6; i++) if ((t + i * 23) % 47 < 5) { const x = 180 + i * 88; sam(x, GY - 6, x + 40, GY - 14, { w: 1.5, amp: 7, seed: t >> 1 }); } },
    draw(t) { if (t < 142) return; for (let i = 0; i < 4; i++) { const a = t / 9 + i * 1.571, r = 62 + Math.sin(t / 7 + i) * 6; if ((t + i * 5) % 14 < 8) sam(400 + Math.cos(a) * r, GY - 76 + Math.sin(a) * 66, 400 + Math.cos(a + .5) * r, GY - 76 + Math.sin(a + .5) * 66, { w: 2, amp: 6, seed: (t >> 2) + i }); } const q = t - 156; if (q > 0 && q < 20) star(406, GY - 102, 26 * Math.sin(q / 20 * 3.14), '#dff6ff'); },
  },
  2: { // thần sấm: giáng một nhát, đá bay lên trời, cột sét vàng dựng hai bên
    zoom: 1.2,
    k: [[0, {}], [30, { ...UP2 }], [140, { ...UP2, grin: 1, head: -6, hot: 1 }], [250, { ...UP2, grin: 1, head: -6, hot: 1 }]],
    step(t) { if (t === 40) { shake = 18; flash = 6; dome(400, 150, 34, 2); crack(400); } if (t >= 60 && t < 220 && (t - 60) % 26 === 0) { const i = (t - 60) / 26; shake = Math.max(shake, 8); for (const s of [-1, 1]) beam(400 + s * (130 + i % 3 * 58), 26, 22, 2); } if (t === 120) say('Sấm đã tắt.', 90); },
    back(t) { g.fillStyle = `rgba(14,8,26,${.68 * vq(t, 0, 36)})`; g.fillRect(0, 0, W, GY); if (t > 40) stones(t, 20); if (t > 30) { const m = axeNow(me).tip; for (let i = 0; i < 3; i++) sam(250 + i * 150 + Math.sin(t / 20 + i) * 30, -20, m[0], m[1], { w: 3, c: VOLT[2], seed: (t >> 2) + i * 7, amp: 22, fork: 1 }); } },
  },
};
