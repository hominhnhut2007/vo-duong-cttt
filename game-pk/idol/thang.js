/* Cảnh chiến thắng của Idol. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // đứng giữa ngã ba khu B, khí bốc ngùn ngụt, xe máy chạy ngang bấm còi
    k: [[0, {}], [20, { ...GONG }], [54, { ...GONG }], [80, { torso: -4, head: -8, aF: 150, fF: 172, aB: 10, fB: 90 }], [250, { torso: -4, head: -8, aF: 150, fF: 172, aB: 10, fB: 90 }]],
    zoom: 1.35, step(t) { if (t === 54) { shake = 12; flash = 5; keu('setto', .9); ring(400, GY - 80, 130, 8, '#7fe0ff'); } if (t === 90) { say('Ngã ba này của ai?', 120); keu('xehoi', .7); } },
    back(t) { g.globalAlpha = vq(t, 0, 34); nenNga3(t); g.globalAlpha = 1; lowres(q => { for (let i = 0; i < 26; i++) { const u = (t * 2.4 + i * 17) % 190, w = 13 * (1 - u / 190) + 2; o_(q, 400 + Math.sin(i * 2.2 + t / 15) * (70 - u * .2) - w / 2, GY - u, w, w * 2, ['#7fe0ff', '#2f9ae8', '#dcfaff'][i % 3]); } }, vq(t, 20, 54)); },
    draw(t) { if (t > 50) lowres(q => tiaDien(q, 400, GY - 80, 44, 120, 4, t >> 2)); }
  },
  2: { // trời sao mở ra, vòng hào quang khổng lồ, đá vàng xếp thành vòng quanh người
    k: [[0, {}], [34, { ...NANG2, y: -60 }], [74, { ...NANG2, y: -60 }], [100, { torso: -10, head: 12, aF: 96, fF: 112, aB: -84, fB: -60, y: -52 }], [250, { torso: -10, head: 12, aF: 96, fF: 112, aB: -84, fB: -60, y: -52 }]],
    zoom: 1.3, step(t) { if (t === 34) { shake = 14; flash = 6; thud(.8); keu('sieu', .8); } if (t === 104) say('Quỳ xuống. Mai còn đi học.', 120); if (t > 34 && t % 12 === 0) dust(400 + rnd(-160, 160), GY, 2, 0, 5); },
    back(t) { const k = vq(t, 0, 34); g.globalAlpha = k * .92; ['#0a0626', '#160c40', '#24145c', '#342078', '#4a3494'].forEach((c, i) => o_(g, 0, i * 84, W, 85, c)); g.globalAlpha = k; for (let i = 0; i < 70; i++) { const z = Math.sin(t / 14 + i * 2) > .4 ? 3 : 2; o_(g, Math.round(hash(i) * W), Math.round(hash(i + 90) * 380), z, z, i % 5 ? '#e8e2ff' : '#ffe9a0'); } lowres(q => tia(q, 400, 280, 14, t * .006, .1, 'rgba(255,217,106,.16)'), k); g.globalAlpha = 1; const u = ease(clamp((t - 30) / 30, 0, 1)); if (u > 0) veHao(g, 400, 276, 48, t * .02, 3 * u, .95); for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .012; if (Math.sin(a) < 0) khoiDa(g, 400 + Math.cos(a) * 190 * u, 300 + Math.sin(a) * 46 - (1 - u) * -120, 16 + i % 3 * 5, i); } },
    draw(t) { const u = ease(clamp((t - 30) / 30, 0, 1)); for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .012; if (Math.sin(a) >= 0) khoiDa(g, 400 + Math.cos(a) * 190 * u, 300 + Math.sin(a) * 46 + (1 - u) * 120, 20 + i % 3 * 5, i); } }
  }
};

/* Màn vào trận (arena.js gọi, 150 khung): học bá áo len đeo kính rơi từ trên cao xuống, đẩy lại gọng kính, rồi bung sức mạnh thành võ sĩ xăm mình (dạng 1). Hình học bá là dạng 3 của rig.js, chỉ dùng ở đây */
const VAO = { cham: 33, kinh: 44, gong: 70, bung: 96, the: 122 };
const INTRO = {
  step(t) {
    const C = VAO, I = IDLES[3], B = IDLES[1], ngoi = { ...I, torso: 26, head: 6, ...CROUCH, aF: -10, fF: 6, aB: -70, fB: -40 }, kinh = { ...I, torso: 0, head: 4, aF: 78, fF: 196 }, gong = { ...I, ...GONG, aF: 34, fF: 96, aB: -30, fB: 24 };
    if (t === 1) { me.alt = 300; me.vy = -2; me.an = 'idle'; me.i = me.ft = 0; me.t = 0; me.trail = []; }
    if (me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) { me.alt = me.vy = 0; shake = 10; thud(.6); dust(me.x, GY, 16, 0, 9); crack(me.x, false, WIND); } }
    if (t >= C.the) { if (t === C.the) { me.from = me.pose; me.play('idle'); } me.step(); return; }
    me.pose = t < C.cham ? { ...I, torso: 6, aF: 150 + Math.sin(t * .7) * 14, fF: 170 + Math.sin(t * .7) * 8, aB: 120 - Math.sin(t * .7) * 14, fB: 150, tL: -14, kL: -60, tR: 50, kR: -20, air: true } : t < C.kinh ? mix(ngoi, I, smooth(kq(t, C.cham + 5, C.kinh))) : t < C.gong ? mix(I, kinh, smooth(kq(t, C.kinh, C.kinh + 8))) : t < C.bung ? { ...mix(kinh, gong, smooth(kq(t, C.gong, C.gong + 10))), x: t > C.gong + 8 ? (t % 2 ? 2 : -2) : 0, shout: t > C.gong + 12 ? 1 : 0 } : t < C.bung + 14 ? { ...B, ...GONG, aF: 40, fF: 96, aB: -46, fB: 6, shout: 1 } : mix({ ...B, ...GONG, aF: 40, fF: 96, aB: -46, fB: 6 }, B, smooth(kq(t, C.bung + 14, C.the)));
    if (t === C.kinh + 4) { say('Học xong bài rồi…', 40); keu('keng', .4, 1.8); } if (t === C.gong) hum(); if (t > C.gong && t < C.bung && t % 7 === 0) { keu('zap', .5); shake = Math.max(shake, 3 + (t - C.gong) / 5 | 0); dust(me.x, GY, 3, 0, 6); }
    if (t === C.bung) { flash = 9; shake = 24; thud(1); keu('xe', .9); BOPHIM.bung(me.x, GY - 50, 66, PAL.khi, 'set'); add(14, q => ring(me.x, GY - 70, 40 + q * 11, Math.max(1, 8 - q * .5), '#7fe0ff')); crack(me.x, true, '#7fe0ff'); debris(me.x, GY - 6, 8); giay(me.x, GY - 80, 18, ['#22242e', '#2c2c34', '#bfe0ff', '#101018']); say('…tới giờ đấm!', 60); }
  },
  draw(t) {
    const C = VAO; if (t >= C.bung) { auraBack(me); me.draw(); if (t < C.bung + 24) lowres(q => tiaDien(q, me.x, GY - 70, 30, 120, 5, t >> 1)); return; }
    const u = kq(t, C.gong, C.bung); if (u > 0) { lowres(q => { for (let i = 0; i < 16; i++) { const z = (t * .05 + hash(i)) % 1, w = 12 * (1 - z) * u + 2; o_(q, me.x + Math.sin(i * 2.2 + t / 9) * (40 - z * 14) - w / 2, GY - z * 150 * u, w, w * 2.2, ['#7fe0ff', '#2f9ae8', '#dcfaff'][i % 3]); } }); }
    stamp({ ...me.pose, x: (me.pose.x || 0) }, 3, me.x, GY - me.alt, me.face, SPRK, u > .75 && t % 4 < 2 ? 'rgba(200,245,255,.8)' : undefined); if (u > 0) lowres(q => tiaDien(q, me.x, GY - 74, 24, 50 + u * 90, 2 + u * 4 | 0, t >> 1));
    if (t > C.kinh + 6 && t < C.kinh + 18) { const k = 1 - Math.abs(t - C.kinh - 12) / 6; for (const [a, L] of [[0, 16], [1.57, 9]]) line(me.x + 14 * me.face - Math.cos(a) * L * k, GY - 101 - Math.sin(a) * L * k, me.x + 14 * me.face + Math.cos(a) * L * k, GY - 101 + Math.sin(a) * L * k, 2, '#ffffff'); } // tròng kính loé sáng
  }
};
