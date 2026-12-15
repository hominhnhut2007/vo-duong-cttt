// Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]
const runPose = t => {
  const a = t / 5.6, l = q => { const h = 10 + 42 * Math.sin(q); return [h, h - 20 - 55 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: 20, head: -12, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, aB: -50 + Math.sin(a) * 25, fB: -10, aF: 10 - Math.sin(a) * 25, fF: 60 };
};
const LOW = { tL: -55, kL: -25, tR: 68, kR: -10 };
const STANCE = { tL: -44, kL: -14, tR: 52, kR: -4 };
const AIR = { tL: -10, kL: -65, tR: 55, kR: -20 };
const FALL = { rot: -88, x: -70, y: 74, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 };
const BASE = {
  idle: { loop: 1, f: t => { const s = Math.sin(t / 22); return { torso: 3 + s * 1.5, y: s, aF: 14 + s * 3, fF: 42 + s * 6 }; } },
  run: { loop: 1, f: runPose },
  guard: { k: [[1e9, { n: 160, g: .6, torso: -6, head: 5, aF: 55, fF: 150, aB: 40, fB: 140, ...LOW }]] },
  jump: { air: 1, k: [[8, AIR], [22, { ...AIR, aF: 120, fF: 160 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12 }]] },
  hit: { n: 'Trúng đòn', k: [[4, { eye: 2, torso: -22, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8 }], [12, { eye: 2, torso: -13, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -40, x: -24, y: -60, tL: 40, kL: -10, tR: 66, kR: 20, aF: 90, fF: 110 }], [12, { rot: -72, x: -50, y: -40, tL: 30, kL: -14, tR: 52, kR: 20 }], [10, FALL]] },
  down: { n: 'Ngã', k: [[8, FALL], [34, FALL], [14, { rot: -25, x: -50, y: 16, ...LOW }], [8, { x: -40, torso: 10 }]] },
  lose: { n: 'Thua', k: [[14, { torso: -20, head: -14, aF: 70, fF: 130, x: -8 }], [14, { rot: -55, x: -40, y: 40 }], [90, FALL]] },
  win: { n: 'Thắng', k: [[16, { eye: 1, torso: -3, aF: 150, fF: 175 }], [90, { eye: 1, torso: -4, head: -6, aF: 110, fF: 180, sw: 1 }], [16, { eye: 1 }]] }
};

const A1 = {
  ...BASE,
  j1: { n: 'Điểm Côn', k: [[5, { torso: -8, aF: -30, fF: 50, n: -40 }], [4, { torso: 18, aF: 88, fF: 92, x: 16, n: 94, g: 1 }, { hit: [30, 170, 2] }], [9, { torso: 12, aF: 62, fF: 100, x: 16, n: 70 }]] },
  j2: { n: 'Quét Côn', k: [[8, { torso: -12, aF: 150, fF: 195, x: 16, n: 230 }], [4, { torso: 22, aF: 66, fF: 60, x: 36, n: 55, g: 1, ...STANCE }, { hit: [55, 185, 3] }], [14, { torso: 16, aF: 36, fF: 60, x: 36, n: -20, ...STANCE }]] },
  j3: { n: 'Giáng Côn', k: [[14, { torso: -16, aF: 170, fF: 215, y: -30, ...AIR, x: 36, n: 260 }], [5, { torso: 34, aF: 48, fF: 30, x: 52, n: 30, g: 1, ...LOW }, { hit: [95, 190, 8, 'down'], seal: 1, shake: 8 }], [22, { torso: 26, aF: 34, fF: 34, x: 52, n: 20, ...LOW }]] },
  sj: { n: 'Quét Đất', k: [[8, { torso: 24, ...LOW, aF: -60, fF: -30, n: -100 }], [6, { torso: 38, ...LOW, aF: 55, fF: 74, x: 18, n: 82, g: 1 }, { hit: [40, 190, 4, 'down'] }], [14, { torso: 30, ...LOW, x: 18, n: 130 }]] },
  kj: { n: 'Không Côn', air: 1, k: [[8, { ...AIR, aF: 150, fF: 200, n: 220 }], [12, { ...AIR, torso: 22, aF: 60, fF: 44, n: 40, g: 1 }, { hit: [50, 180, 6, 'down'] }], [10, { ...AIR, n: 0 }]] },
  u: { n: 'Hắc Long Liên Côn', k: [[9, { torso: -10, aF: -30, fF: 40, n: -60, ...STANCE }],
    // bốn nhát nối thành một đường quay số 8 liên tục
    ...[0, 1, 2, 3].map(i => [6, { torso: i % 2 ? 10 : 20, aF: i % 2 ? 116 : 66, fF: i % 2 ? 150 : 58, x: 24 + i * 22, n: 100 + i * 180, g: .9, ...STANCE }, { hit: [25, 180, i === 3 ? 7 : 1, i === 3 ? 'down' : 0], seal: i === 3, lunge: 16 }]),
    [18, { torso: 14, aF: 40, fF: 70, x: 90, n: 786, ...STANCE }]] },
  wu: { n: 'Long Trảo', k: [[7, { torso: 28, ...LOW, aF: -20, fF: 10, n: -90 }], [8, { torso: -18, head: -14, y: -54, aF: 165, fF: 185, n: 180, g: 1, ...AIR }, { claw: 1, hit: [120, 175, 3, 'launch'], seal: 1, shake: 10 }], [28, { torso: -8, y: -30, aF: 140, fF: 180, n: 230, ...AIR }]] },
  su: { n: 'Long Thủ', k: [[18, { torso: -18, aF: -70, fF: -20, aB: 60, fB: 120, n: -110, ...LOW }, { say: 'Long Thủ!' }], [6, { torso: 30, aF: 92, fF: 92, n: 92, g: 1, ...LOW, x: 24 }, { dragon: 1 }], [24, { torso: 20, aF: 80, fF: 90, n: 80, ...LOW, x: 24 }]] },
  i: { n: 'Mực Long Cuồng Vũ', k: [[12, { torso: -14, aF: 160, fF: 200, n: -40, ...STANCE }, { dark: 70, say: 'Hắc Long!' }],
    ...[0, 1, 2, 3, 4, 5].map(i => [6, { torso: i % 2 ? 12 : 22, aF: i % 2 ? 124 : 62, fF: i % 2 ? 156 : 54, x: 20 + i * 14, n: 100 + i * 180, g: .9, ...STANCE }, { hit: [28, 200, 1], lunge: 8 }]),
    [8, { torso: 26, aF: 50, fF: 40, n: 1110, g: 1, ...LOW }, { claw: 1, hit: [90, 220, 9, 'launch', 1], seal: 1, shake: 18 }], [26, { torso: 16, n: 1146 }]] },
  wi: { n: 'Long Thủ Song Kích', k: [[16, { torso: -20, aF: -70, fF: -20, n: -100, ...LOW }, { dark: 60, say: 'Nuốt!' }], [8, { torso: 30, aF: 92, fF: 92, n: 92, g: 1, ...LOW }, { dragon: 1 }], [18, { torso: -8, aF: 140, fF: 170, n: 200, ...STANCE }], [8, { torso: 30, aF: 92, fF: 92, n: 92, g: 1, ...LOW }, { dragon: 1 }], [24, { torso: 18, n: 70 }]] },
  dash: { n: 'Lướt', k: [[2, { n: -70, torso: 26, tL: -40, kL: -75, tR: 55, kR: 10 }], [8, { n: -90, torso: 34, head: -20, tL: -55, kL: -80, tR: 62, kR: 24, aF: -60, fF: -50 }, { streak: 1 }], [4, { torso: 10 }]] }
};

const A2 = {
  ...BASE,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 14); return { torso: 6 + s * 1.5, y: -Math.abs(s) * 2, aF: -34 + s * 4, fF: 6 + s * 5, aB: 34, fB: 96, tL: -30, kL: -12, tR: 34, kR: 8 }; } },
  j1: { n: 'Hư Côn 1', k: [[4, { torso: -4, aF: -30, fF: 60, n: -40 }], [4, { torso: 20, aF: 90, fF: 92, x: 20, n: 94, g: 1 }, { hit: [35, 190, 2], brush: [-60, 60, 66] }], [7, { torso: 16, aF: 80, fF: 100, x: 20 }]] },
  j2: { n: 'Hư Côn 2', k: [[5, { torso: -10, aF: 150, fF: 200, x: 20, n: 230 }], [4, { torso: 24, aF: 60, fF: 40, x: 40, n: 55, g: 1, ...LOW }, { hit: [45, 195, 3], brush: [-130, 40, 82] }], [9, { torso: 18, x: 40 }]] },
  j3: { n: 'Long Vĩ', k: [[12, { torso: -20, ...LOW, x: 40 }], [6, { torso: 14, aF: 60, fF: 120, x: 48 }, { tail: 1 }], [22, { torso: 8, x: 48 }]] },
  sj: A1.sj, kj: A1.kj,
  u: { n: 'Xuyên Không: sau lưng', k: [[16, { torso: 6, aF: 70, fF: -60 }], [4, { torso: 16, aF: 82, fF: -30 }, { portal: 'mid' }], [20, { torso: 10, aF: 70, fF: -40 }]] },
  wu: { n: 'Xuyên Không: sau gáy', k: [[16, { torso: -10, aF: 130, fF: 250 }], [4, { torso: 4, aF: 150, fF: 270 }, { portal: 'high' }], [20, { torso: 0, aF: 130, fF: 240 }]] },
  su: { n: 'Xuyên Không: dưới chân', k: [[16, { torso: 30, ...LOW, aF: 50, fF: -80 }], [4, { torso: 38, ...LOW, aF: 40, fF: -40 }, { portal: 'low' }], [20, { torso: 30, ...LOW }]] },
  i: { n: 'Hư Hóa', k: [[4, { torso: -8, head: -6 }, { phase: 100, say: 'Hư Hóa' }], [6, { torso: -4, aF: 40, fF: 140 }]] },
  hut: { n: 'Hút Không Gian', k: [[14, { torso: -12, head: -8, aF: 70, fF: 160, ...LOW }, { suck: 1, say: 'Vào đi.', dark: 40 }], [10, { torso: 24, aF: 92, fF: 92, ...LOW }], [20, { torso: 8 }]] },
  si: { n: 'Hắc Long Hư Không', k: [[30, { torso: -20, head: -14, aF: 120, fF: 150, aB: -100, fB: -130, ...LOW }, { dark: 150, flash: 6, say: 'Hắc Long Hư Không!' }], [24, { torso: 16, aF: 90, fF: 100, ...LOW }, { dragon: 2 }], [28, { torso: 24, ...LOW }, { claw: 1, hit: [60, 9999, 0, 0, 1], shake: 12 }], [40, { torso: 14 }, { finale: 1 }]] },
  dash: { n: 'Bước Hư Không', k: [[3, { torso: 28, ...LOW, al: .4 }], [3, { al: 0 }, { warp: 1 }], [6, { torso: 14, al: 1 }]] }
};
