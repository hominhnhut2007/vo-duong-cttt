/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const CHAO = { torso: -4, head: -4, aF: 112, fF: 226, aB: -8, fB: -4 };
const VICTORY = {
  1: { zoom: 1.2, // chào kiểu quân đội, phi đội bay qua kéo khói màu, pháo hoa
    k: [[0, {}], [24, CHAO], [150, CHAO], [172, {}], [250, { laugh: 1 }]],
    step(t) { if (t === 26) say('Nhiệm vụ hoàn thành.', 100); if (t === 40) whoosh(); if (t > 60 && t % 22 === 0) thud(.3); },
    back(t) { const k = vq(t, 0, 30); g.fillStyle = `rgba(40,10,16,${.62 * k})`; g.fillRect(0, 0, W, H); lowres(q => { q.globalAlpha = .5 * k; rays(q, 400, 300, 16, t * .004, .16, '#8a2018'); q.globalAlpha = 1;
      const X = -160 + (t - 36) * 7.5; if (t > 36) for (let i = 0; i < 5; i++) { const s = Math.abs(i - 2), x = X - s * 74, y = 150 + (i - 2) * 25; { const c = ['#e8382a', '#ffd84a', '#ffffff', '#ffd84a', '#e8382a'][i], a = 1 - vq(t, 120, 165); for (let j = 0; j < 46; j++) { const X_ = x - 60 - j * 17; if (X_ < -70) break; q.globalAlpha = a * (.8 - j * .012); q.fillStyle = c; q.beginPath(); q.ellipse(X_, y + Math.sin(j * .5 + t * .05 + i) * (1 + j * .1), 12, 5 + j * .16 + 1.5 * hash(j + i), 0, 0, 7); q.fill(); } q.globalAlpha = 1; } mayBay(q, x, y, 1, .8); }
      for (let i = 0; i < 6; i++) { const z = (t - 50 - i * 19) % 114; if (t < 50 + i * 19 || z > 40) continue; const x = 110 + hash(i * 5 + 1) * 580, y = 110 + hash(i * 5 + 2) * 110, r = 78 * ease(z / 40); { const c = ['#ffd84a', '#ff5a3a', '#8affc0'][i % 3], m = 1 - z / 40; KHI.sang(x, y, 60 + r, c, .5 * m, 1, q); for (let j = 0; j < 40; j++) { const e = j * 2.4, d = r * (.45 + .55 * Math.sqrt(hash(j + i))), X_ = x + Math.cos(e) * d, Y = y + Math.sin(e) * d + z * z * .025; vet2(q, X_, Y, X_ - Math.cos(e) * 14 * m, Y - Math.sin(e) * 14 * m - z * .2, 3 * m, z < 8 ? '#ffffff' : c); } } } }); },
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
function mayBay(q, x, y, f, s = 1) { const L = []; for (let i = 0; i < 7; i++) L.push([x - f * s * (70 + i * 8), y + 1, s * (9 - i * .9), 1.25 - i * .14, 1]); KHI.ve(q, L, { m: 'lua', t: T, sd: x & 15, ro: .5 }); KHI.dan(q, KHITAI.may(), x, y, f, 0, s); }
