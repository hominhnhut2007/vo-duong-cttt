/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sao5 = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const LEG_W = { tL: -16, kL: -6, tR: 18, kR: 8 };
const VICTORY = {
  1: { // gọi xe tới đón, khách chấm năm sao
    k: [[0, {}], [22, { ...LEG_W, ...CALL, shout: false }], [70, { ...LEG_W, ...CALL, shout: false }], [100, { ...LEG_W, torso: -3, head: -5, aF: 52, fF: 150, aB: -20, fB: 60, glow: '#37e39a' }], [250, { ...LEG_W, torso: -3, head: -3, aF: 54, fF: 148, aB: -20, fB: 60, glow: '#37e39a' }]],
    step(t) { if (t === 24) sfx('rev'); if (t === 74) { shake = 4; dust(300, GY, 12, -1, 5); } if (t === 104) say('Đặt xe không? Đi êm lắm.', 100); },
    back(t) { const k = clamp((t - 24) / 50, 0, 1), x = lerp(-140, 262, 1 - (1 - k) ** 3); if (t > 24) vehicle('car', x, GY + 3 + (t % 8 < 4 ? 0 : 1), 1, k < 1 ? 0 : clamp((82 - t) / 8, 0, 1) * 2); },
    draw(t) { const k = ease(clamp((t - 112) / 10, 0, 1)); if (k <= 0) return; g.globalAlpha = k; box(476, 252, 156, 70, '#10231c', '#37e39a'); g.fillStyle = '#dffff0'; g.font = '800 13px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText('Chuyến đi hoàn thành', 554, 274); for (let i = 0; i < 5; i++) { const q = t - 124 - i * 9; sao5(500 + i * 27, 298, q > 0 ? 11 + Math.max(0, 8 - q) : 9, q > 0 ? '#ffd24a' : '#2c4a3e'); } g.textAlign = 'left'; g.globalAlpha = 1; },
  },
  2: { // cưỡi xe giữa hai cột thác, đàn cá nhảy cầu vồng qua đầu
    zoom: 1.35,
    k: [[0, { ...RIDE }], [40, { ...RIDE, torso: -2, head: -4, aF: 60, fF: 150, tail: 26 }], [140, { ...RIDE, torso: 0, head: -4, aF: 58, fF: 148, tail: 10 }], [250, { ...RIDE, torso: -2, head: -4, aF: 60, fF: 150, tail: 26 }]],
    step(t) { if (t === 30) { shake = 8; for (const x of [180, 620]) splash(x, 26, 1.4); } if (t > 50 && t < 226 && t % 22 === 0) { const f = t % 44 ? 1 : -1; leapFish(400 - 190 * f, GY, 400 + 190 * f, GY, 225, .62, 44); splash(400 - 190 * f, 10, 1); } if (t > 40 && t % 12 === 0) for (const x of [180, 620]) splash(x, 5, .8); if (t === 60) say('Có nghe thấy gì đâu ha.', 100); },
    back(t) { const k = ease(clamp(t / 34, 0, 1)); g.fillStyle = `rgba(4,18,24,${.55 * k})`; g.fillRect(0, 0, W, GY); for (const x of [180, 620]) waterfall(x, 92, t, k); pool(400, 330 * k); },
  },
  3: { // ngai vàng hiện ra sau lưng, giơ gươm rồi chống xuống, trang sách rơi
    zoom: 1.15,
    k: [[0, {}], [34, { ...RAISE }], [96, { ...RAISE }], [124, {}], [250, {}]],
    step(t) { if (t === 122) { shake = 14; flash = 4; crack(400); dust(400, GY, 20, 0, 9); } if (t === 130) say('Ngai này, trẫm ngồi.', 100); },
    back(t) { const k = ease(clamp((t - 14) / 46, 0, 1)); g.fillStyle = `rgba(20,6,10,${.6 * k})`; g.fillRect(0, 0, W, GY); throne3(400, k, t); },
    draw(t) { if (t < 60) return; for (let i = 0; i < 14; i++) { const u = (t * .0055 + hash(i)) % 1; page3(90 + hash(i + 7) * 620 + Math.sin(u * 9 + i) * 24, 40 + u * (GY - 50), Math.sin(u * 12 + i) * .8); } },
  },
};
