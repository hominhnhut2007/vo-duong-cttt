/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
function cupVang(x, y, t) { // cúp vô địch, (x, y) là giữa đáy
  box(x - 20, y - 12, 40, 12, '#5a3a1a'); box(x - 5, y - 30, 10, 18, '#c98a1a'); for (const s of [-1, 1]) { box(x + s * 27 - 6, y - 66, 12, 24, '#c98a1a'); g.fillStyle = '#2a1a0a'; g.fillRect(x + s * 25 - 3, y - 61, 6, 13); }
  box(x - 22, y - 74, 44, 34, '#ffc93a'); box(x - 14, y - 40, 28, 11, '#e0a020'); g.fillStyle = '#fff3b0'; g.fillRect(x - 17, y - 70, 6, 24); g.fillStyle = '#8a4a10'; g.fillRect(x - 3, y - 66, 6, 18); g.fillRect(x - 7, y - 63, 5, 4); if (t % 40 < 10) { const r = t % 40; line(x + 14 - r, y - 68, x + 14 + r, y - 68, 2, '#ffffff'); line(x + 14, y - 68 - r, x + 14, y - 68 + r, 2, '#ffffff'); }
}
const CX_ = 512, LEG_W = { tL: -16, kL: -6, tR: 18, kR: 8 };
const VICTORY = {
  1: { // quăng xích lên trời, giật cúp vô địch xuống
    k: [[0, {}], [18, { ...LEG_W, torso: -8, aF: 20, fF: 60 }], [30, { ...LEG_W, torso: 4, aF: 136, fF: 150, cast: 1 }], [66, { ...LEG_W, torso: 4, aF: 138, fF: 152, cast: 1 }], [86, { ...LEG_W, torso: -10, aF: 62, fF: 112, cast: 1 }], [130, { ...LEG_W, torso: -3, head: -5, aF: 40, fF: 165, aB: -20, fB: 10 }], [250, { ...LEG_W, torso: -3, head: -5, aF: 42, fF: 163, aB: -20, fB: 10 }]],
    step(t) { if (t === 88) { shake = 12; crack(CX_); dust(CX_, GY, 18, 0, 8); ring(CX_, GY - 6, 60, '#ffd94a', 16); } if (t === 134) say('Xong, dễ mà.', 100); },
    draw(t) { if (t < 30) return; const u = clamp((t - 66) / 22, 0, 1), y = lerp(-20, GY, u * u), [hx, hy] = handOf(me); if (t > 60) cupVang(CX_, y, t); if (t < 118) { const e = t < 48 ? vq(t, 28, 48) : 1, ty = t > 60 ? y - 60 : 0, tx = lerp(hx, CX_ - 26, e), yy = lerp(hy, ty, e), sag = t > 88 ? 26 : 0; g.globalAlpha = clamp((118 - t) / 14, 0, 1); links([[hx, hy], [(hx + tx) / 2, (hy + yy) / 2 + sag], [tx, yy]], 1, null, true); g.globalAlpha = 1; } },
  },
  2: { // bốn rồng nguyên tố vươn lên sau lưng
    zoom: 1.12,
    k: [[0, { ...G, ...HOLD }], [40, { ...G, ...HOLD, aF: 92, fF: 150 }], [130, { ...G, ...HOLD, aF: 92, fF: 150 }], [160, { ...G, ...LEG_W, torso: -3, head: -5, aF: 46, fF: 150, aB: 30, fB: 140 }], [250, { ...G, ...LEG_W, torso: -3, head: -5, aF: 46, fF: 150, aB: 30, fB: 140 }]],
    step(t) { if (t > 24 && t < 80 && t % 14 === 0) { shake = 8; dust(400 + (t % 28 ? 120 : -120), GY, 12, 0, 7); } if (t === 164) say('Xin nhường.', 80); },
    back(t) { g.fillStyle = `rgba(10,4,30,${.6 * vq(t, 0, 40)})`; g.fillRect(0, 0, W, GY); g.save(); g.beginPath(); g.rect(0, 0, W, GY + 4); g.clip();
      HE.forEach((c, i) => { const u = vq(t, 22 + i * 14, 90 + i * 14), s = i < 2 ? -1 : 1, o = i % 2, w = Math.sin(t / 24 + i) * 10; if (u <= .02) return; const P = [[400 + s * (60 + o * 90), GY + 60], [400 + s * (300 + o * 60), GY - 60], [400 + s * (120 + o * 220), 200 - o * 20], [400 + s * (150 + o * 130) + w, 128 + o * 92]]; voiRong(P, 0, u, 20, 13, c, t); const [x, y] = bz(P, u), [x2, y2] = bz(P, Math.max(0, u - .05)); veDau(c, x, y, u > .9 ? -s * 8 : x - x2, u > .9 ? 3 : y - y2, 1.7, t); }); g.restore(); },
  },
};
