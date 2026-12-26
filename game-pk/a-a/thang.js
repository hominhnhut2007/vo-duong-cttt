/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const CHAO = { torso: -4, head: -4, aF: 112, fF: 226, aB: -8, fB: -4 };
const VICTORY = {
  1: { zoom: 1.2, // chào kiểu quân đội, phi đội bay qua kéo khói màu, pháo hoa
    k: [[0, {}], [24, CHAO], [150, CHAO], [172, {}], [250, { laugh: 1 }]],
    step(t) { if (t === 26) say('Nhiệm vụ hoàn thành.', 100); if (t === 40) whoosh(); if (t > 60 && t % 22 === 0) thud(.3); },
    back(t) { const k = vq(t, 0, 30); g.fillStyle = `rgba(40,10,16,${.62 * k})`; g.fillRect(0, 0, W, H); lowres(q => { q.globalAlpha = .5 * k; rays(q, 400, 300, 16, t * .004, .16, '#8a2018'); q.globalAlpha = 1;
      const X = -160 + (t - 36) * 7.5; if (t > 36) for (let i = 0; i < 5; i++) { const s = Math.abs(i - 2), x = X - s * 74, y = 150 + (i - 2) * 25; q.fillStyle = ['#e8382a', '#ffd84a', '#ffffff', '#ffd84a', '#e8382a'][i]; q.globalAlpha = .75 * (1 - vq(t, 120, 165)); q.fillRect(-60, y - 5, Math.max(0, x + 10), 10); q.globalAlpha = 1; mayBay(q, x, y, 1, .8); }
      for (let i = 0; i < 6; i++) { const z = (t - 50 - i * 19) % 114; if (t < 50 + i * 19 || z > 40) continue; const x = 110 + hash(i * 5 + 1) * 580, y = 110 + hash(i * 5 + 2) * 110, r = 78 * ease(z / 40); for (let j = 0; j < 18; j++) shard(q, x + Math.cos(j * .349) * r, y + Math.sin(j * .349) * r + z * z * .012, 9 * (1 - z / 40), 4 * (1 - z / 40), j * .349, ['#ffd84a', '#ff5a3a', '#8affc0'][(i + j) % 3]); } }); },
  },
  2: { // hố đen sau lưng, vành kiếm vàng, áo choàng bay
    zoom: 1.25,
    k: [[0, {}], [30, { torso: -6, head: -8, aF: 70, fF: 140 }], [70, { torso: -3, head: -6 }], [250, { torso: -3, head: -6, laugh: 1 }]],
    step(t) { me.cape = 34 + Math.sin(t / 8) * 12; if (t === 34) { flash = 7; shake = 12; thud(1); zapSfx(); } if (t === 74) say('Quỳ xuống.', 100); if (t % 24 === 0) hum(); },
    back(t) { const k = vq(t, 0, 26), u = ease(vq(t, 30, 60)); g.fillStyle = `rgba(8,3,16,${.88 * k})`; g.fillRect(0, 0, W, H); lowres(q => { q.beginPath(); q.rect(-60, -60, W + 120, GY + 60); q.clip(); q.globalAlpha = k; rays(q, 400, 210, 14, t * .006, .1, '#1e0c34'); q.globalAlpha = 1; hoDen(q, 400, 214, 92 * u, t); for (let i = 0; i < 12; i++) kiemVang(q, 400 + Math.cos(i * .5236 + t * .01) * 150 * u, 214 + Math.sin(i * .5236 + t * .01) * 150 * u, i * .5236 + t * .01, 46 * u); if (u > .9) for (let i = 0; i < 3; i++) { const s = i * 9 + (t >> 2); if (hash(s) > .5) zig(q, 400 + Math.cos(s) * 120, 214 + Math.sin(s) * 110, 400 + Math.cos(s + .7) * 250, 214 + Math.sin(s + .7) * 190, t >> 1, 4, i % 2 ? PAL.vang : PAL.set, 22); } }); },
    draw(t) { for (let i = 0; i < 20; i++) { const u = (t * .01 + hash(i)) % 1; g.globalAlpha = (1 - u) * vq(t, 30, 60); g.fillStyle = i % 3 ? '#ffb52e' : '#d0a8ff'; g.fillRect(150 + hash(i + 30) * 500 | 0, GY - u * 260 | 0, 4, 4); } g.globalAlpha = 1; },
  },
};
/* máy bay phản lực nhìn nghiêng, mũi hướng theo f */
function mayBay(q, x, y, f, s = 1) { const P = L => L.map(([u, w]) => [x + u * f * s, y + w * s]); poly(q, P([[62, 2], [44, -7], [22, -10], [-34, -9], [-52, -30], [-64, -30], [-58, -6], [-66, 0], [-58, 8], [40, 8]]), '#10141a'); poly(q, P([[56, 2], [42, -4], [22, -7], [-36, -6], [-54, -26], [-60, -26], [-54, -3], [-60, 1], [-54, 5], [38, 5]]), '#6a7a58'); poly(q, P([[42, -4], [22, -7], [-36, -6], [-36, -3], [40, -1]]), '#a4b688'); poly(q, P([[34, -5], [26, -13], [10, -12], [6, -7]]), '#7fd4ff'); poly(q, P([[14, 0], [-22, 0], [-46, 20], [-34, 21]]), '#10141a'); poly(q, P([[10, 1], [-20, 1], [-40, 17], [-34, 17]]), '#8a9a70'); poly(q, P([[-4, -6], [0, -2], [-4, 2], [-8, -2]]), '#e8382a'); const l = 26 + hash(x + T) * 16; poly(q, P([[-62, -4], [-62 - l, 1], [-62, 6]]), '#ff8a2a'); poly(q, P([[-62, -2], [-62 - l * .6, 1], [-62, 4]]), '#fff6c0'); }
