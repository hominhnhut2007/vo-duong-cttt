// Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]
const runPose = t => { // chạy nước rút: thân đổ trước, gối nâng cao, tay đánh mạnh
  const a = t / 4.4, l = q => { const h = 14 + 50 * Math.sin(q); return [h, h - 24 - 70 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: 26, head: -16, y: -Math.abs(Math.cos(a)) * 5, tR, kR, tL, kL, aB: -40 + Math.sin(a) * 50, fB: -100, aF: 20 - Math.sin(a) * 50, fF: 110 };
};
const LOW = { tL: -55, kL: -25, tR: 68, kR: -10 };
const STANCE = { tL: -40, kL: -20, tR: 46, kR: 0 };
const AIR = { tL: -10, kL: -70, tR: 50, kR: -30 };
const FALL = { rot: -88, x: -70, y: 74, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 };
const BASE = {
  idle: { loop: 1, f: t => { const s = Math.sin(t / 14); return { torso: 8 + s * 1.5, y: -Math.abs(s) * 2, aF: 40 + s * 4, fF: 120 + s * 4 }; } }, // nhún nhẹ, luôn sẵn sàng lao
  run: { loop: 1, f: runPose },
  guard: { k: [[1e9, { torso: -4, head: 6, aF: 70, fF: 160, aB: 50, fB: 150, ...LOW }]] },
  jump: { air: 1, k: [[8, AIR], [22, { ...AIR, aF: 120, fF: 160 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12 }]] },
  hit: { n: 'Trúng đòn', k: [[4, { eye: 2, torso: -22, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8 }], [12, { eye: 2, torso: -13, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { eye: 2, rot: -40, x: -24, y: -60, tL: 40, kL: -10, tR: 66, kR: 20, aF: 90, fF: 110 }], [12, { eye: 2, rot: -72, x: -50, y: -40, tL: 30, kL: -14, tR: 52, kR: 20 }], [10, { eye: 2, ...FALL }]] },
  down: { n: 'Ngã', k: [[8, { eye: 2, ...FALL }], [34, { eye: 2, ...FALL }], [14, { rot: -25, x: -50, y: 16, ...LOW }], [8, { x: -40, torso: 10 }]] },
  lose: { n: 'Thua', k: [[14, { eye: 2, torso: -20, head: -14, aF: 70, fF: 130, x: -8 }], [14, { eye: 2, rot: -55, x: -40, y: 40 }], [90, { eye: 2, ...FALL }]] },
  win: { n: 'Thắng', k: [[16, { eye: 1, torso: -3, aF: 150, fF: 175 }], [90, { eye: 1, torso: -4, head: -6, aF: 110, fF: 180 }], [16, { eye: 1 }]] }
};

const A1 = {
  ...BASE,
  j1: { n: 'Đá Nhanh', k: [[4, { torso: -6, tR: 60, kR: -60 }], [4, { torso: -14, tR: 92, kR: 92, x: 10 }, { hit: [30, 150, 2] }], [8, { torso: -6, tR: 50, kR: 10, x: 10 }]] },
  dash: { n: 'Lướt', k: [[2, { torso: 30, tL: -40, kL: -75, tR: 55, kR: 10 }], [8, { torso: 36, head: -20, tL: -55, kL: -80, tR: 62, kR: 24, aF: -60, fF: -50 }, { streak: 1 }], [4, { torso: 10 }]] }
};

const A2 = { ...A1 };
