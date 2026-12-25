/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // tung hứng ba quả cầu lửa, sét, băng trên đầu, cười ha hả
    k: [[0, {}], [22, { torso: -6, head: -6, aF: 40, fF: 128, aB: 20, fB: 110 }], [250, { torso: -10, head: -10, aF: 40, fF: 128, aB: 20, fB: 110, laugh: 1 }]],
    step(t) { if (t === 26) for (const el of [0, 1, 2]) add(200, q => { const u = ease(clamp(q / 24, 0, 1)), a = q * .06 + el * 2.094, [hx, hy] = orbAt(me), o = clamp((q - 150) / 20, 0, 1); orb(lerp(hx, 400 + Math.cos(a) * 104, u), lerp(hy, GY - 176 + Math.sin(a) * 34, u), 10 + 5 * o, 1 + o, el); }); if (t === 90) { laughFx(me); say('Ha ha! Sáng rồi, dậy thôi!', 100); } if (t === 176) { flash = 5; shake = 8; for (const c of ['#ffb04a', '#ffe95a', '#8fe0ff']) ring(400, GY - 176, 150, c, 26); } },
    back(t) { const k = vq(t, 20, 60); g.fillStyle = `rgba(20,10,30,${.5 * k})`; g.fillRect(0, 0, W, GY); },
  },
  2: { // mặt trời mọc sau lưng, tia nắng quét khắp sân
    zoom: 1.2,
    k: [[0, {}], [30, { torso: -4, head: -8, aB: 142, fB: 170, axA: 184, hai: 0, aF: 70, fF: 104, ...STEP }], [110, { torso: -4, head: -8, aB: 142, fB: 170, axA: 184, hai: 0, aF: 70, fF: 104, ...STEP }], [140, { torso: -4, head: -6, aB: 44, fB: 78, axA: 184, hai: 0, aF: -14, fF: 26 }], [250, { torso: -4, head: -6, aB: 44, fB: 78, axA: 184, hai: 0, aF: -14, fF: 26 }]],
    step(t) { if (t === 96) { flash = 8; shake = 12; ring(400, 200, 220, '#ffe07a', 28); } if (t === 138) { shake = 8; dust(400, GY, 16, 0, 8); } if (t === 146) say('Mặt trời lên thì bóng tối phải quỳ.', 100); },
    back(t) { const k = vq(t, 10, 96), y = lerp(GY + 90, 196, k); g.fillStyle = `rgba(${40 + 90 * k | 0},${14 + 40 * k | 0},${30 | 0},${.8 * vq(t, 0, 30)})`; g.fillRect(0, 0, W, GY); g.save(); g.beginPath(); g.rect(0, 0, W, GY); g.clip(); lowres(q => { q.globalAlpha = .28 * k; rays(q, 400, y, 14, t * .006, .16, '#ffd24a'); q.globalAlpha = 1; for (const s of [-1, 1]) if (t > 96) sunPillar(q, 400 + s * 235, 22 * vq(t, 96, 116), t); sunDisc(q, 400, y, 92, t); }); g.restore(); },
    draw(t) { for (let i = 0; i < 22; i++) { const u = (t * .009 + hash(i)) % 1; g.globalAlpha = (1 - u) * vq(t, 60, 100); g.fillStyle = i % 3 ? '#ffd24a' : '#ffffff'; g.fillRect(100 + hash(i + 30) * 600 | 0, GY - u * 280 | 0, 4, 4); } g.globalAlpha = 1; },
  },
};
