// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã]
const runPose = (t, lean) => {
  const a = t / 5.6, l = q => { const h = 12 + 44 * Math.sin(q); return [h, h - 22 - 58 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { flip: 0, torso: lean, head: -lean * .6, y: -Math.abs(Math.cos(a)) * 5, tR, kR, tL, kL, fR: -kR * .55, fL: -kL * .55, aB: -8 + Math.sin(a) * 36, fB: 62 + Math.sin(a) * 30, aF: 6 - Math.sin(a) * 34, fF: 98 - Math.sin(a) * 34, bag: Math.sin(a * 2 - .8) * 16 }; // tay đánh ngược pha với chân, khuỷu gập như chạy thật
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { flip: 0, rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16 }], [12, { flip: 0, rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { flip: 0, rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { flip: 0, rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }], [34, { flip: 0, rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { flip: 0, rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
// dạng 2, 3: ngã nằm, ngồi, ngồi xổm rồi mới đứng (tổng số khung như HURT)
const HURT2 = { ...HURT, down: { n: 'Ngã và dậy', k: [HURT.down.k[0], HURT.down.k[1], [8, { rot: -14, x: -82, y: 60, torso: 20, tL: 88, kL: 4, tR: 100, kR: 16, aB: -30, fB: -14, aF: 40, fF: 96 }], [7, { x: -72, torso: 34, tL: 60, kL: -56, tR: 84, kR: -24, aB: -6, fB: 50, aF: 40, fF: 96 }], [7, { x: -60, torso: 12 }]] } };
const JUMP = { air: 1, k: [[8, { flip: 0, tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { flip: 0, tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { flip: 0, tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -5, head: 4, aF: 52, fF: 146, aB: 34, fB: 138, tL: -36, kL: -2, tR: 48, kR: 14 }]] };
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
const CALL = { torso: -6, aF: 104, fF: 128, aB: -40, fB: -20, glow: '#37e39a', shout: true }; // giơ chìa khoá, quát gọi xe
// Câu quát của dạng 1. Sửa, thêm, bớt thoải mái ở đây, rồi chạy build_voice.py để thu giọng.
const LINES = {
  lenh: ['Lẹ lên!', 'Tránh ra!', 'Đứng im!', 'Câm!'],
  chui: ['Cút đi!', 'Biến!', 'Mù hả?!', 'Điếc hả?!'],
  to: ['ĐỒ VÔ DỤNG!', 'KHÔNG NGHE HẢ?!', 'MUỐN ĂN ĐÒN HẢ?!', 'GÀ MÀ CÒN LÌ!'],
  troi: ['Quỳ!', 'Nằm!', 'Xuống!'],
  bienhinh: ['Ui da! Đít tui!'] // cảnh biến hình
};

// dạng 1: cùng số khung với HURT, dáng đặt theo người mới (tay không che mặt, không lún sàn). Trong sân thì shared/trung-don.js lo phần này
const HURT1 = {
  hit: { ...HURT.hit, k: [[4, { torso: -20, head: -14, aB: -70, fB: -20, aF: 60, fF: 140, x: -8, tL: -40, kL: 0, bag: 18 }], [12, { torso: -13, head: -9, aB: -56, fB: -10, aF: 44, fF: 126, x: -10, bag: -10 }]] },
  launch: { ...HURT.launch, k: [[10, { flip: 0, rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: -50, fB: -10, aF: 70, fF: 110, head: -16 }], [12, { flip: 0, rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: -30, fB: 10, aF: 100, fF: 130, head: -12 }], [10, { flip: 0, rot: -88, x: -86, y: 50, tL: 8, kL: -6, tR: 24, kR: 8, aB: 10, fB: 40, aF: 120, fF: 140 }]] },
  down: { ...HURT.down, k: [[8, { flip: 0, rot: -88, x: -86, y: 50, tL: 8, kL: -6, tR: 24, kR: 8, aB: 10, fB: 40, aF: 120, fF: 140 }], [34, { flip: 0, rot: -90, x: -88, y: 48, tL: 5, kL: -2, tR: 20, kR: 6, aB: 14, fB: 44, aF: 130, fF: 150 }], [14, { flip: 0, x: -72, torso: 26, tL: 10, kL: -84, tR: 84, kR: -6, aB: -30, fB: 0, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const A1 = {
  ...HURT1, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const w = o => Math.sin(t / 19 - o) > .2 ? 1 : 0; return { by: w(0), hy: w(.7) - w(0), hd: w(.4) - w(0) }; } }, // đứng nguyên ảnh mẫu, thở bằng cách hạ thân, tay, đầu đúng 1 pixel
  run: { loop: 1, f: t => runPose(t, 20) },
  j1: { n: 'Quát 1: ra lệnh', k: [[4, { torso: -9, aF: 60, fF: 170, aB: -40 }], [4, { torso: 10, aF: 84, fF: 92, x: 6, shout: true }, { yell: [['lenh', 0, 20, 0]] }], [7, { shout: true, torso: 7, aF: 76, fF: 88, x: 6 }]] },
  j2: { n: 'Quát 2: chửi', k: [[4, { torso: 8, aB: -70, fB: -30, x: 6 }], [4, { torso: 16, aB: 80, fB: 92, aF: 10, fF: 60, x: 12, shout: true }, { yell: [['chui', 0, 20, 0]] }], [7, { shout: true, torso: 13, aB: 70, fB: 88, aF: 10, fF: 60, x: 12 }]] },
  j3: { n: 'Quát 3: chửi to', k: [[6, { torso: -14, aF: 70, fF: 160, aB: -50, fB: -6, x: 10 }], [4, { torso: 12, aF: 96, fF: 100, aB: -70, fB: -60, x: 18, shout: true }, { yell: [['to', 0, 28, 0]], shake: 5 }], [11, { shout: true, torso: 9, aF: 86, fF: 94, aB: -60, fB: -50, x: 18 }]] },
  j4: { n: 'Quát 4: gọi xe máy điện tông', k: [[9, { ...CALL, x: 14 }], [8, { torso: 12, aF: 88, fF: 92, aB: -60, fB: -50, x: 18, glow: '#37e39a', shout: true }, { drive: ['moto', 14, 42, 'launch'], say: 'Tông nó!' }], [16, { torso: 8, aF: 80, fF: 90, x: 16 }]] },
  sj: { n: 'Rò Điện', k: [[6, { torso: 18, ...CROUCH, aF: 60, fF: 120 }], [6, { torso: 30, ...CROUCH, aF: 24, fF: 22, glow: '#37e39a' }, { crawl: 1 }], [16, { torso: 27, ...CROUCH, aF: 22, fF: 24 }]] },
  kj: { n: 'Quát Từ Trên Trời', air: 1, k: [[8, { flip: 0, tL: 16, kL: -60, tR: 60, kR: -20, aF: 120, fF: 184, torso: -10, fL: 30 }], [12, { flip: 0, tL: -18, kL: -50, tR: 30, kR: -6, aF: 60, fF: 50, torso: 20, fL: 24, shout: true }, { yell: [['troi', .62, 13, 0], ['troi', .5, 13, 10], ['troi', .38, 13, 20]] }], [10, { shout: true, flip: 0, tL: -18, kL: -40, tR: 30, kR: 6, aF: 50, fF: 60, torso: 14 }]] },
  u: { n: 'Gọi Xe Chữ V', k: [[9, CALL], [18, { ...CALL, torso: 8, aF: 88, fF: 90 }, { drive: ['car', 15, 72, 'launch'], say: 'Xe đâu?! Tông nó cho tao!' }], [12, {}]] },
  wu: { n: 'Đỗ Xe Từ Trên Trời', k: [[8, { ...CALL, aF: 140, fF: 176, head: -12 }], [24, { ...CALL, aF: 136, fF: 174, head: -8 }, { park: 1, say: 'Đỗ lên đầu nó!' }], [12, { aF: 50, fF: 70 }]] },
  su: { n: 'Trạm Sạc', k: [[10, { torso: 20, ...CROUCH, aF: 50, fF: 80, glow: '#37e39a' }], [14, { torso: 26, ...CROUCH, aF: 40, fF: 50, glow: '#37e39a', shout: true }, { charger: 1, say: 'Giật nó!' }]] },
  i: { n: 'Đoàn Xe Chữ V', k: [[16, { ...CALL, aF: 130, fF: 176 }, { dark: 130, say: 'Cả lũ, lên hết cho tao!' }], [96, { ...CALL, torso: -3, aF: 92, fF: 92, aB: -60, fB: -50 }, { fleet: 1 }], [22, { aF: 50, fF: 90 }]] },
  dash: { n: 'Lướt Dép', k: [[2, { flip: 0, torso: 18, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: 40, fF: 92 }], [8, { flip: 0, torso: 26, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: 46, fF: 90 }, { blink: 1 }], [4, { torso: 8 }]] },
  wi: { n: 'Chu Đít: Bắn Áp Xê', k: [[10, { turn: true, flip: 0, torso: 40, head: -34, ...CROUCH, aF: 36, fF: 14, aB: 24, fB: 2, boil: .7 }, { sfx: 'rev' }], [8, { turn: true, flip: 0, torso: 50, head: -42, ...CROUCH, aF: 30, fF: 8, aB: 20, fB: 0, boil: 1.1, shout: true }, { say: 'Ăn áp xê nè!' }], [44, { turn: true, flip: 0, torso: 50, head: -42, ...CROUCH, aF: 30, fF: 8, aB: 20, fB: 0, boil: 1, shout: true }, { apxe: 5 }], [12, { turn: true, flip: 0, torso: 22, head: -16, ...CROUCH, boil: .3 }], [6, {}]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40 }, { say: 'Hết pin rồi…' }], [14, { flip: 0, torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0 }], [90, { flip: 0, torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0 }]] },
  win: { n: 'Thắng', k: [[14, { tL: -16, kL: -6, tR: 18, kR: 8, aF: 60, fF: 150 }], [90, { tL: -16, kL: -6, tR: 18, kR: 8, torso: -3, head: -5, aF: 52, fF: 150, aB: -20, fB: 60, glow: '#37e39a' }, { say: 'Đặt xe không? Đi êm lắm.' }], [16, { tL: -16, kL: -6, tR: 18, kR: 8 }]] }
};

const A2 = {
  ...HURT2, jump: JUMP, guard: { k: [[1e9, { ...GUARD.k[0][1], tail: 40 }]] },
  idle: { loop: 1, f: () => ({}) }, // đứng yên dán ảnh mẫu, nhịp thở và đuôi ở ve.js
  run: { loop: 1, f: t => { const s = Math.sin(t / 4.5), c = Math.cos(t / 4.5); return { // bơi sải là là mặt nước
    air: true, flip: 0, y: 36 + Math.round(s * 2), rot: 74 + s * 4, torso: 6, head: -56 - s * 4, tL: 4 + s * 16, kL: -8 + s * 22, tR: 8 - s * 16, kR: -4 - s * 22, fL: 50, fR: 50,
    aF: 142 + c * 42, fF: 150 + c * 40, aB: 142 - c * 42, fB: 150 - c * 40, tail: -58 + Math.sin(t / 3) * 16, al: .72 }; } },
  j1: { n: 'Vây Cắt 1', k: [[4, { torso: 2, aF: 90, fF: 168 }], [4, { torso: 24, aF: 64, fF: 58, x: 18, tail: 30 }, { arc: [36, -86, 72, -80, 70], hit: [25, 145, 3] }], [7, { torso: 20, aF: 54, fF: 54, x: 18 }]] },
  j2: { n: 'Vây Cắt 2', k: [[4, { torso: 10, aB: -70, fB: -30, x: 18 }], [4, { torso: 27, aB: 78, fB: 88, aF: -10, fF: 30, x: 34, tail: -14 }, { arc: [40, -90, 72, -60, 90], hit: [25, 140, 3] }], [7, { torso: 22, aB: 68, fB: 80, aF: -6, fF: 34, x: 34 }]] },
  j3: { n: 'Vây Cắt 3', k: [[4, { torso: 4, aF: 100, fF: 170, aB: 80, fB: 160, x: 34 }], [4, { torso: 28, aF: 60, fF: 52, aB: 50, fB: 46, x: 50, tail: 34 }, { arc: [42, -100, 78, -90, 80], hit: [30, 150, 4] }], [8, { torso: 24, aF: 50, fF: 50, aB: 44, fB: 46, x: 50 }]] },
  j4: { n: 'Vây Cắt 4: quật đuôi', k: [[7, { torso: 34, ...CROUCH, aF: 20, fF: 40, x: 50, tail: -20 }], [6, { flip: 0, torso: -18, head: 8, y: -26, tL: 6, kL: -40, tR: 78, kR: 70, aB: -80, fB: -80, x: 66, tail: 70 }, { arc: [30, -60, 96, -100, 60], hit: [50, 160, 9, 'launch'], water: 70 }], [18, { torso: 6, x: 66 }]] },
  sj: { n: 'Quét Đáy', k: [[8, { torso: 34, ...CROUCH, aF: 30, fF: 40 }], [7, { torso: 40, tL: -66, kL: -26, tR: 88, kR: 84, aF: 10, fF: 10, x: 22, tail: -30 }, { arc: [30, -12, 110, -70, 20], water: 100, hit: [45, 160, 5, 'down'] }], [15, { torso: 34, ...CROUCH, x: 20 }]] },
  kj: { n: 'Lao Đáy', air: 1, k: [[8, { flip: 0, torso: 10, tL: 10, kL: -70, tR: 50, kR: -50, aF: 120, fF: 170, aB: 110, fB: 170 }], [12, { flip: 0, rot: 24, torso: 14, tL: -20, kL: -40, tR: 10, kR: -20, aF: 70, fF: 60, aB: 60, fB: 50, x: 20, tail: 50 }, { arc: [40, -70, 80, -60, 100], hit: [55, 140, 8, 'down'] }], [10, { flip: 0, torso: 14, tL: -18, kL: -40, tR: 30, kR: 6, x: 20 }]] },
  u: { n: 'Xe Im Lặng', k: [[12, { ...RIDE, al: .5 }, { say: '…' }], [24, { ...RIDE, torso: 22, al: .16, tail: 30 }, { dash: [0, 24], hitAt: [12, 75, 'launch'] }], [14, { ...RIDE, torso: 4, al: 1 }], [8, {}]] },
  wu: { n: 'Vọt Nước', k: [[10, { torso: 32, ...CROUCH, aF: 20, fF: 20, aB: 10, fB: 10 }], [10, { flip: 0, torso: -8, head: -14, y: -40, aF: 150, fF: 176, aB: -60, fB: -40, tL: -10, kL: -40, tR: 40, kR: -20, x: 20, tail: -30 }, { geyser: 1, hit: [85, 190, 6, 'launch'] }], [22, { torso: 6, x: 20 }]] },
  su: { n: 'Lặn', k: [[7, { torso: 36, ...CROUCH, y: 30, al: .6 }, { puddle: 1 }], [13, { torso: 40, ...CROUCH, y: 90, al: 0 }], [4, { torso: 30, ...CROUCH, y: 60, al: .3 }, { behind: 58, puddle: 1 }], [8, { flip: 0, torso: -6, y: -34, al: 1, aF: 140, fF: 170, aB: 120, fB: 160, tL: -10, kL: -30, tR: 30, kR: -10, tail: -24 }, { water: 40, hit: [90, 190, 8, 'launch'] }], [22, { torso: 10 }]] },
  i: { n: 'Nhát Cắt Không Tiếng', k: [[14, { torso: 30, ...CROUCH, aF: 60, fF: 150, aB: -70, fB: -60 }, { dark: 120, say: 'Suỵt.' }], [66, { torso: 30, ...CROUCH, al: 0 }, { cuts: 1 }], [4, { torso: 30, ...CROUCH, al: 1, aF: 10, fF: 10 }, { behind: 90 }], [30, { torso: 30, ...CROUCH, aF: 8, fF: 8, aB: -80, fB: -80 }, { flash: 7, shake: 9, hit: [80, 900, 10, 'launch', 1] }]] },
  si: { n: 'Thủy Quái Xuất Bến', k: [[2, {}, { compact: 1 }], [10, {}]] },
  dash: { n: 'Quẫy Đuôi', k: [[3, { torso: 20, ...CROUCH, tail: -30 }], [8, { flip: 0, air: true, rot: 66, y: 30, torso: 8, head: -50, tL: 6, kL: -10, tR: -6, kR: -22, fL: 50, fR: 50, aF: -20, fF: -30, aB: -40, fB: -50, tail: -60 }, { blink: 1, water: -30 }], [4, {}]] },
  lose: { n: 'Thua', k: [[14, { torso: -18, head: -14, x: -8, aF: 80, fF: 130, aB: 60, fB: 120 }, { say: 'Cạn nước rồi…', water: 0 }], [14, { flip: 0, rot: -60, x: -50, y: 40, tL: 20, kL: -10, tR: 40, kR: 10, aB: 80, fB: 110 }], [90, { flip: 0, rot: -90, x: -84, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }]] },
  win: { n: 'Thắng', k: [[16, { ...RIDE, al: .7 }], [90, { ...RIDE, torso: -2, head: -4, aF: 60, fF: 150, tail: 26 }, { say: 'Có nghe thấy gì đâu ha.' }], [16, { ...RIDE, al: .4 }]] }
};
