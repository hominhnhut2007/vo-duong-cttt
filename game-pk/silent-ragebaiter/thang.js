/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const KHIA = [['GG', 292, 226, 26, '#e23a4a'], ['EZ', 508, 206, 30, '#2f6fe0'], ['?', 246, 300, 26, '#6a4bd0'], ['REPORT', 556, 280, 18, '#e2761a'], ['LAG À?', 226, 356, 16, '#1f9a5a'], ['AFK', 584, 344, 18, '#4a4f66'], ['+1 TỨC', 400, 192, 16, '#c02a7a']];
const VICTORY = {
  1: { // đẩy kính, nhún vai, khung chat cà khịa nổ đầy màn hình
    k: [[0, {}], [22, { ...GLASS }], [56, { ...GLASS }], [76, { ...SHRUG }], [150, { ...SHRUG }], [172, { aF: 160, fF: 185, palm: 1, smug: 1, head: -4 }], [250, { aF: 160, fF: 185, palm: 1, smug: 1, head: -4 }]],
    step(t) { if (t === 28) add(16, q => star(407, GY - 109, 16 * Math.sin(q / 16 * 3.14), '#ffffff')); if (t === 80) say('GG. EZ.', 70); if (t === 176) say('Chơi lại không? Chấp một tay.', 66); },
    back(t) { for (let i = 0; i < 5; i++) { const q = t - 100 - i * 16; if (q > 0) smirk([176, 268, 532, 624, 224][i], 372 - q * 1.1, 13 + i % 2 * 4, clamp(Math.min(q / 8, (150 - q) / 30), 0, 1)); } },
    draw(t) { KHIA.forEach(([s, x, y, z, c], i) => { const q = t - 82 - i * 12; if (q > 0) chip(s, x + (q < 10 ? rnd(-2, 2) : 0), y + Math.sin(t / 16 + i) * 3, z * (1 + Math.max(0, 7 - q) * .12), c); }); g.textAlign = 'left'; },
  },
  2: { // gồng rồi gầm, đất nứt dung nham, cột lửa phụt lên hai bên
    zoom: 1.3,
    k: [[0, {}], [20, { ...FLEX }], [56, { ...FLEX }], [68, { head: -10, torso: -8, shut: 1 }], [250, { head: -8, torso: -6, shut: 1 }]],
    step(t) { if (t === 62) { lavaCrack(400, 1); roarSfx(1); shake = 20; flash = 6; fireBurst(400, GY - 90, 34, 6); } if (t > 62 && t < 120) shake = Math.max(shake, 5); if (t >= 70 && t < 220) { const i = (t - 70) / 12; if (i % 1 === 0) for (const s of [-1, 1]) firePillar(400 + s * (120 + i % 3 * 66)); } if (t === 150) say('HẾT NHỊN NỔI!', 80); },
    back(t) { g.fillStyle = `rgba(40,4,2,${.6 * vq(t, 0, 56)})`; g.fillRect(0, 0, W, GY); },
    draw(t) { for (let j = 0; j < 3; j++) { const u = (t - 68 - j * 14) / 34; if (u > 0 && u < 1) for (const s of [-1, 1]) steamPuff(400 + s * 12, GY - 134, s, u, 1.2); } },
  },
};
