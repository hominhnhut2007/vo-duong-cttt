/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // tra kiếm vào bao, "tách" một tiếng thì vết chém mới hiện, code rơi lả tả rồi terminal báo merge xong
    step(t) { if (t === 54) { flash = 5; shake = 8; const P = ['if (win)', 'return', '{ }', 'await', '=>', 'const', 'bug', '404', 'null', '&&'].map((s, i) => [s, 205 + i * 42, rnd(-3, -1), rnd(-.6, .6), Object.values(SYN)[i % Object.values(SYN).length]]); add(110, q => P.forEach(([s, x, v, u, c], i) => { const y = 260 - (i - 4.5) * 14 + v * q + .055 * q * q; if (y < GY - 6) codeTok(x + u * q, y, s, c, .85); }), null, true); } },
    back(t) { if (t < 54) return; const k = clamp((84 - t) / 30, 0, 1); if (k > 0) { line(110, 372, 690, 152, 12 * k, '#5a2bb8'); line(110, 372, 690, 152, 5 * k, '#ffffff'); } },
    draw(t) { [[96, '$ git commit -m "thắng rồi"', '#e6e6e6'], [122, '$ git push origin chien-thang', '#e6e6e6'], [150, 'MERGED: 0 bug, 0 xung đột', '#39ff9a']].forEach(([a, s, c], i) => { if (t > a) term(538, 300 + i * 26, s.slice(0, (t - a) * 1.6 | 0) + (t % 20 < 10 && t < a + 26 ? '_' : ''), c, 11); }); },
  },
  2: { // DEEKAY giơ hai tay, ba agent nộp bài
    zoom: 1.3,
    k: [[0, {}], [26, { y: -20, t: [[-100, -190, 1], [110, -190, 1], bL, bR] }], [60, { y: -22, head: 5, t: [[-84, -222, 1], [94, -222, 1], bL, bR], glow: 1 }], [250, { y: -26, head: 5, t: [[-80, -228, 1], [90, -228, 1], bL, bR], glow: 1 }]],
    step(t) { if (t === 50) { shake = 6; say('Về thôi, DEEKAY.', 90); } },
    draw(t) { ['gpt', 'gem', 'cla'].forEach((id, i) => { const q = t - 70 - i * 18; if (q < 0) return; const x = [172, 628, 628][i], y = [230, 176, 286][i]; agentBox(x, y, q, id, 400); if (q > 22) term(x, y + 48, 'xong 100%', '#39ff9a', 10); }); if (t > 146) term(172, 330, 'ALL TASKS COMPLETED', t % 24 < 16 ? '#39ff9a' : '#c9a2ff', 11); },
  },
};
