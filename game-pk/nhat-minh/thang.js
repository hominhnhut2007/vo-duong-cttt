/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // rồng mực uốn quanh người rồi đóng triện đỏ
    zoom: 1.35,
    k: [[0, {}], [26, { eye: 1, torso: -3, aF: 122, fF: 146 }], [96, { eye: 1, torso: -3, aF: 122, fF: 146 }], [126, { eye: 1, torso: -2, head: -4, aF: 84, fF: 132 }], [250, { eye: 1, torso: -2, head: -4, aF: 84, fF: 132 }]],
    step(t) { if (t === 24) { inkSplash(400, GY - 40, 1, 16, '#5a2ba6'); inkSplash(400, GY - 40, -1, 16, '#5a2ba6'); } if (t === 150) { shake = 8; dust(560, 210, 8, 0, 5); } },
    rong(t, front) { const n = 60, u = vq(t, 20, 120), P = []; for (let i = 0; i <= n * u; i++) { const v = i / n, a = v * 11 + 1.2 - t / 60; P.push([400 + Math.cos(a) * (170 - 50 * v), GY + 20 - v * 250 + Math.sin(a) * 6, Math.sin(a)]); } if (P.length < 3) return; let S = []; const put = () => { if (S.length > 1) for (const [w, c] of [[30, '#0d0912'], [20, '#3b3346'], [8, '#8a8298']]) pline(S, w, c); S = []; }; for (const p of P) { if (p[2] > 0 === front) S.push(p); else { if (S.length) S.push(p); put(); } } put(); const h = P[P.length - 1], b = P[P.length - 3]; if (h[2] > 0 === front) dragonHead(h[0], h[1], h[0] >= b[0] ? 1 : -1, .8); },
    back(t) { g.fillStyle = `rgba(244,238,224,${.72 * vq(t, 0, 30)})`; g.fillRect(0, 0, W, GY); this.rong(t, false); },
    draw(t) { this.rong(t, true); if (t < 144) return; const s = 60 + Math.max(0, 150 - t) * 9; box(590 - s / 2, 210 - s / 2, s, s, '#c8342b', '#7d1d17'); g.fillStyle = '#f4e6d8'; const u = s / 14; for (const [a, b, c, d] of [[3, 3, 8, 2], [6, 3, 2, 8], [3, 6, 8, 2], [3, 10, 8, 2], [9, 8, 2, 2]]) g.fillRect(590 - s / 2 + a * u, 210 - s / 2 + b * u, c * u, d * u); },
  },
  2: { // long vương trồi lên từ cổng hư không phía sau, gầm một tiếng
    zoom: 1.12,
    k: [[0, {}], [40, { eye: 1, torso: -3, aF: 122, fF: 146 }], [130, { eye: 1, torso: -3, aF: 122, fF: 146 }], [170, { eye: 1, torso: -2, head: -4, aF: 84, fF: 132, sw: 1 }], [250, { eye: 1, torso: -2, head: -4, aF: 84, fF: 132, sw: 1 }]],
    step(t) { if (t === 104) { shake = 18; flash = 5; ring(400, 190, 200, '#d2adff', 24); } if (t > 104 && t < 140) shake = Math.max(shake, 4); },
    back(t) { const k = vq(t, 6, 40), u = vq(t, 34, 92), r = 170 * k; g.fillStyle = `rgba(8,3,18,${.7 * k})`; g.fillRect(0, 0, W, GY); if (r > 4) { disc(400, 200, r + 8, '#8b4fe0'); disc(400, 200, r, '#43207e'); disc(400, 200, r * .9, '#050208'); for (let i = 0; i < 40; i++) { const a = i * .45 + t / 14, q = r * (1 - i / 44); g.fillStyle = i % 3 ? '#8b4fe0' : '#c79bff'; g.fillRect(400 + Math.cos(a) * q - 3 | 0, 200 + Math.sin(a) * q - 3 | 0, 6, 6); } } if (u > .02) dragonKing(382, 250 - 86 * u, 1, .3 + .6 * u, t, t > 100 && t < 146 ? 1 : .25, 0, false); if (u > .02) for (const [q, c] of [[86, '139,79,224'], [70, '199,155,255'], [52, '244,232,255']]) disc(400, GY - 74, q * u + Math.sin(t / 9) * 2, `rgba(${c},.4)`); },
  },
};
