/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const TANG = { torso: -6, tL: 0, kL: -4, tR: 72, kR: -8, ...BAL, eye: 1 }, CHO = { ...STANCE, torso: -4, ...BAL, eye: 1 }, SK = BASE.win.k;
const siuK = t0 => [[t0, SK[0][1]], [t0 + 9, SK[1][1]], [t0 + 20, SK[2][1]], [t0 + 27, SK[3][1]], [t0 + 34, SK[4][1]], [250, SK[4][1]]];
const siuStep = (t, t0) => { if (t === t0 + 6) { fire(me, { siu: 1 }); } if (t === t0 + 27) { me.face = 1; fire(me, { siuLand: 1 }); } };
const VICTORY = {
  1: { // tâng bóng ba cái bằng gối, sút tung lưới trời rồi SIUUU
    k: [[0, {}], [10, CHO], [18, TANG], [30, CHO], [40, TANG], [52, CHO], [62, TANG], [74, CHO], [84, { ...CHAMBER }], [90, { ...HIGH }], [102, { ...HIGH }], [118, CHO], ...siuK(128)],
    step(t) { siuStep(t, 128); if ([18, 40, 62].includes(t)) dust(424, GY - 66, 4, 0, 3); if (t === 90) { shake = 10; flash = 4; mach(452, GY - 126, -1, 60, 1); embers(452, GY - 126, 18, -1, .8, 9, 1); } },
    draw(t) { const y0 = GY - 74, n = [18, 40, 62], hop = (a, b, h) => { const u = (t - a) / (b - a); return y0 - Math.sin(u * Math.PI) * h; }; if (t < 18) bongda(424, lerp(y0 - 170, y0, (t / 18) ** 2), 9, t * .1); else if (t < 40) bongda(424, hop(18, 40, 62), 9, t * .2); else if (t < 62) bongda(424, hop(40, 62, 62), 9, t * .2); else if (t < 90) bongda(lerp(424, 454, (t - 62) / 28), lerp(y0, GY - 130, (t - 62) / 28) - Math.sin((t - 62) / 28 * Math.PI) * 62, 9, t * .2); else if (t < 122) { const q = t - 90; for (let i = 3; i >= 0; i--) { g.globalAlpha = i ? .16 : 1; bongda(454 + (q - i) * 9, GY - 130 - (q - i) * 13, 9, t * .5); } g.globalAlpha = 1; } },
  },
  2: { // số 7 sét cháy sau lưng, nhím xanh chạy vòng quanh rồi SIUUU
    zoom: 1.3,
    k: [[0, {}], [20, { ...STANCE, ...HIP_, torso: -6, eye: 1 }], [130, { ...STANCE, ...HIP_, torso: -6, eye: 1 }], ...siuK(138)],
    step(t) { siuStep(t, 138); if (t === 44 || t === 62) { shake = 10; flash = 4; shock(400, 220, 7, 130, 12); } if (t > 80 && t < 130 && t % 16 === 0) embers(rnd(260, 540), GY - 4, 6, -1.57, .8, 6, 2); },
    nhim(t, front) { if (t < 64 || t > 134) return; const a = t * .13, z = Math.sin(a), x = 400 + Math.cos(a) * 165; if (z > 0 !== front) return; for (let i = 3; i >= 0; i--) { const b = a - i * .12; dan(conNhim(t, 1, t * .7), 400 + Math.cos(b) * 165, GY - 2 + Math.sin(b) * 8, -z > 0 ? 1 : -1, 54, 76, i ? .2 : 1); } if (t % 3 === 0) zap(x, GY - 20, x + rnd(-40, 40), GY - 70, 1, t, 10); },
    back(t) { g.fillStyle = `rgba(6,10,30,${.7 * vq(t, 0, 36)})`; g.fillRect(0, 0, W, GY); seven(400, 268, 176, clamp((t - 34) / 10, 0, 1), clamp((t - 46) / 16, 0, 1), t >> 2, .95); this.nhim(t, false); },
    draw(t) { this.nhim(t, true); },
  },
};
