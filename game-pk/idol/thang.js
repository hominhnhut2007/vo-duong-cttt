/* Cảnh chiến thắng của Idol. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // bảng đen hiện lời giải, bài kiểm tra điểm mười rơi vào tay
    k: [[0, {}], [30, { ...GIO, torso: 0, head: -4 }], [250, { ...GIO, torso: 0, head: -4 }]],
    step(t) { if (t === 74) { flash = 4; keu('reo', .9); giay(...handAt(me), 14, ['#ffd24a', '#ffffff', '#8fd0ff', '#ff8a6a']); say('Bài này dễ mà.', 110); } },
    back(t) { const k = vq(t, 4, 34); lowres(q => bangDen(q, 274, lerp(-140, 268, k), 250, 150, ['Bài 1: tính xác suất thắng', 'P(thua) = 0', '⇒ P(thắng) = 1', 'Vậy ta thắng. (đpcm)'].map((s, i) => s.slice(0, Math.max(0, Math.floor((t - 34 - i * 14) * 1.6)))))); },
    draw(t) { const u = clamp((t - 40) / 34, 0, 1), [x, y] = handAt(me); if (t < 40) return; if (u === 1) for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .02; line(x + Math.cos(a) * 40, y - 18 + Math.sin(a) * 40, x + Math.cos(a) * 54, y - 18 + Math.sin(a) * 54, 4, i % 2 ? '#ffd24a' : '#ffffff'); } deThi(g, x + Math.sin(t / 7) * 20 * (1 - u), lerp(20, y - 20, u), Math.sin(t / 9) * .3 * (1 - u), 1.3, '10'); }
  },
  2: { // đứng giữa ngã ba khu B, khí bốc ngùn ngụt, xe máy chạy ngang bấm còi
    k: [[0, {}], [20, { ...GONG }], [54, { ...GONG }], [80, { torso: -4, head: -8, aF: 150, fF: 172, aB: 10, fB: 90 }], [250, { torso: -4, head: -8, aF: 150, fF: 172, aB: 10, fB: 90 }]],
    zoom: 1.35, step(t) { if (t === 54) { shake = 12; flash = 5; keu('setto', .9); ring(400, GY - 80, 130, 8, '#7fe0ff'); } if (t === 90) { say('Ngã ba này của ai?', 120); keu('xehoi', .7); } },
    back(t) { g.globalAlpha = vq(t, 0, 34); nenNga3(t); g.globalAlpha = 1; lowres(q => { for (let i = 0; i < 26; i++) { const u = (t * 2.4 + i * 17) % 190, w = 13 * (1 - u / 190) + 2; o_(q, 400 + Math.sin(i * 2.2 + t / 15) * (70 - u * .2) - w / 2, GY - u, w, w * 2, ['#7fe0ff', '#2f9ae8', '#dcfaff'][i % 3]); } }, vq(t, 20, 54)); },
    draw(t) { if (t > 50) lowres(q => tiaDien(q, 400, GY - 80, 44, 120, 4, t >> 2)); }
  }
};
