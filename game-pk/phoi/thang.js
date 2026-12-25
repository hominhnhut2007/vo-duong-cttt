/* Cảnh chiến thắng cuối trận. arena.js gọi: k = dáng [khung, dáng], back(t) vẽ sau lưng, draw(t) vẽ trước mặt, step(t) phát hiệu ứng */
const VICTORY = {
  1: { // nện hai nắm tay toé lửa rồi khoanh tay, vỏ khuôn bật quanh người
    k: [[0, {}], [20, { ...THU2 }], [34, { torso: 4, head: 4, aF: -24, fF: 106, aB: 56, fB: 88, ...STEP }], [70, { torso: 4, head: 4, aF: -24, fF: 106, aB: 56, fB: 88, ...STEP }], [100, { ...KHOANH, calm: 1 }], [250, { ...KHOANH, calm: 1 }]],
    step(t) { if (t === 34 || t === 52) { const [x, y] = handAt(me); thud(.9); shake = 8; embers(x, y, 16, me.face, '#ffb43c'); sparks(x, y, '#fff6d8', 14); } if (t === 104) { me.vo = 1; me.voT = T; whoosh(); say('Còn thô lắm.', 110); } },
    draw() { voVe(me); },
  },
  2: { // đứng trước dòng kim loại đang rót, lõi lò sáng
    zoom: 1.3, k: [[0, {}], [30, { ...RAI, calm: 1 }], [90, { ...KHOANH, calm: 1 }], [250, { ...KHOANH, calm: 1 }]],
    step(t) { if (t === 96) say('Đúc xong. Hàng lỗi.', 110); if (t % 40 === 20) thud(.3); },
    back(t) { const k = vq(t, 6, 40); g.fillStyle = `rgba(28,12,8,${.8 * k})`; g.fillRect(0, 0, W, GY); lowres(q => { for (const s of [-1, 1]) sunPillar(q, 400 + s * 190, 26 * k, t); rays(q, 400, GY - 90, 14, t * .005, .1, `rgba(255,138,36,${.16 * k})`); }); },
  },
};
