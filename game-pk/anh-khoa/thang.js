/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // câu đố cuối: AI THẮNG? con trỏ rê rồi bấm trúng tên mình
    k: [[0, {}], [22, { ...ROCKUP }], [50, { ...ROCKUP }], [80, { torso: 0, aF: 150, fF: 175, rock: 1, head: -8 }], [250, { torso: 0, aF: 150, fF: 175, rock: 1, head: -8 }]],
    step(t) { if (t === 126) { shake = 6; pxBurst(508, 296, 26); say('Câu này dễ mà.', 100); } },
    draw(t) { const k = clamp((t - 30) / 10, 0, 1); win(548, 252, 190, 132, 'CÂU HỎI CUỐI', t > 126 ? 'ĐÚNG RỒI!' : 'AI THẮNG?', k, { plain: 1, size: 20, btn: ['Anh Khoa', 'Đối thủ'], on: t > 126 ? 0 : t > 74 && t < 100 ? 1 : -1 }); if (k >= 1) { const u = vq(t, 54, 76), v = vq(t, 98, 120); cursor(g, lerp(lerp(650, 600, u), 520, v), lerp(lerp(390, 300, u), 298, v), t > 122 && t < 128 ? 1.2 : 1.5); } if (t > 130) for (let i = 0; i < 3; i++) label('+100', 500 + i * 50, 180 - ((t - 130 + i * 14) % 42) * .8, 14, 1, i % 2 ? LC.cy : '#ffe07a'); },
  },
  2: { // chúa tể lỗi game: cửa sổ YOU WIN nhân bản thành thác
    zoom: 1.2,
    k: [[0, {}], [22, { ...CL.d[0] }], [50, { torso: -6, head: -10, aF: 140, fF: 170, cl: 1.8 }], [250, { torso: -6, head: -10, aF: 140, fF: 170, cl: 1.8 }]],
    step(t) { if (t === 46) { shake = 10; flash = 5; glitchFx(me, 26); } if (t > 60 && t % 40 === 0) glitchFx(me, 10); if (t === 70) say('Trò chơi này là của ta.', 110); },
    back(t) { g.fillStyle = `rgba(11,7,22,${.75 * vq(t, 0, 40)})`; g.fillRect(0, 0, W, GY); for (let i = 0; i < 22; i++) { const q = t - 48 - i * 6; if (q < 0) continue; const s = i % 2 ? 1 : -1, j = i >> 1; win(400 + s * (292 - j * 19), 128 + j * 21, 150, 84, i % 3 ? 'win.exe' : 'LỖI 0x7777', i % 3 ? 'YOU WIN' : 'KHÔNG CÓ ĐỐI THỦ', q < 5 ? q / 5 : 1, { plain: 1, size: i % 3 ? 20 : 13, col: i % 4 ? LC.v[1] : LC.md }); } },
    draw(t) { if (t % 34 < 3 && t > 60) for (let i = 0; i < 7; i++) { g.fillStyle = [LC.mg, LC.cy, '#ffffff'][i % 3]; g.globalAlpha = .6; g.fillRect(70 + hash(i + t) * 600, 110 + hash(i * 3 + t) * 280, 40 + hash(i) * 90, 4); } g.globalAlpha = 1; },
  },
};
