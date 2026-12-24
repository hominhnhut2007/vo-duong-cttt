// Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]
const runPose = t => {
  const a = t / 5.6, l = q => { const h = 10 + 42 * Math.sin(q); return [h, h - 20 - 55 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: 20, head: -12, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, aB: -14 + Math.sin(a) * 38, fB: 52 + Math.sin(a) * 32, aF: 10 - Math.sin(a) * 25, fF: 60 };
};
const LOW = { tL: -38, kL: -62, tR: 68, kR: -10 }; // gối chỉ gập ra sau: góc ống chân luôn nhỏ hơn góc đùi
const STANCE = { tL: -28, kL: -50, tR: 52, kR: -4 };
const AIR = { tL: -10, kL: -65, tR: 55, kR: -20 };
const FALL = { rot: -88, x: -70, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 };
const BASE = {
  idle: { loop: 1, f: () => ({}) }, // dáng đứng là IDLE trong rig.js, đúng ảnh mẫu; nhịp thở do shared/motion.js và Actor.draw lo
  run: { loop: 1, f: t => { const q = runPose(t), s = Math.sin(t / 2.8); return { ...q, torso: 9, head: -4, aB: 18 + s * 3, fB: 128 + s * 4, aF: 22 + s * 3, fF: 74 + s * 3 }; } }, // nhún bước kiểu võ, tay sau thủ, tay trước cầm côn
  guard: { k: [[1e9, { n: 160, g: .6, torso: -6, head: 5, aF: 55, fF: 150, aB: 40, fB: 140, ...LOW }]] },
  jump: { air: 1, k: [[8, AIR], [22, { ...AIR, aF: 120, fF: 160 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12 }]] },
  hit: { n: 'Trúng đòn', k: [[4, { eye: 2, torso: -22, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8 }], [12, { eye: 2, torso: -13, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -40, x: -24, y: -60, tL: 40, kL: -10, tR: 66, kR: 20, aF: 90, fF: 110 }], [12, { rot: -72, x: -50, y: -40, tL: 30, kL: -14, tR: 52, kR: 20 }], [10, FALL]] },
  down: { n: 'Ngã', k: [[8, FALL], [34, FALL], [14, { rot: -25, x: -50, y: 16, ...LOW }], [8, { x: -40, torso: 10 }]] },
  lose: { n: 'Thua', k: [[14, { torso: -20, head: -14, aF: 70, fF: 130, x: -8 }], [14, { rot: -55, x: -40, y: 40 }], [90, FALL]] },
  win: { n: 'Thắng', k: [[16, { eye: 1, torso: -3, aF: 122, fF: 146 }], [90, { eye: 1, torso: -2, head: -4, aF: 84, fF: 132, sw: 1 }], [16, { eye: 1 }]] }
};

const A1 = {
  ...BASE,
  j1: { n: 'Điểm Côn', k: [[5, { torso: -8, aF: -30, fF: 50, n: -40 }], [4, { torso: 18, aB: -58, fB: 4, aF: 88, fF: 92, x: 16, n: 94, g: 1 }, { hit: [30, 140, 2] }], [9, { torso: 12, aF: 62, fF: 100, x: 16, n: 70 }]] },
  j2: { n: 'Quét Côn', k: [[8, { torso: -12, aF: 126, fF: 164, x: 16, n: 230 }], [4, { torso: 22, aB: -66, fB: -20, aF: 66, fF: 60, x: 36, n: 55, g: 1, ...STANCE }, { hit: [55, 150, 3] }], [14, { torso: 16, aF: 36, fF: 60, x: 36, n: -20, ...STANCE }]] },
  j3: { n: 'Giáng Côn', k: [[14, { torso: -16, aF: 134, fF: 172, aB: -20, fB: 40, y: -30, ...AIR, x: 36, n: 260 }], [5, { torso: 34, aB: -84, fB: -46, aF: 48, fF: 30, x: 52, n: 30, g: 1, ...LOW }, { hit: [95, 165, 8, 'down'], seal: 1, shake: 8 }], [22, { torso: 26, aF: 34, fF: 34, x: 52, n: 20, ...LOW }]] },
  sj: { n: 'Quét Đất', k: [[8, { torso: 24, ...LOW, aF: -60, fF: -30, n: -100 }], [6, { torso: 38, ...LOW, aB: -86, fB: -50, aF: 55, fF: 74, x: 18, n: 82, g: 1 }, { hit: [40, 150, 4, 'down'] }], [14, { torso: 30, ...LOW, x: 18, n: 130 }]] },
  kj: { n: 'Không Côn', air: 1, k: [[8, { ...AIR, aF: 126, fF: 166, n: 220 }], [12, { ...AIR, torso: 22, aB: -70, fB: -26, aF: 60, fF: 44, n: 40, g: 1 }, { hit: [50, 125, 6, 'down'] }], [10, { ...AIR, n: 0 }]] },
  u: { n: 'Phi Côn', k: [[12, { torso: -18, aF: -110, fF: -60, n: -130, ...STANCE }], [6, { torso: 28, aF: 96, fF: 92, n: 92, g: 1, x: 18, ...LOW }, { boomerang: 1, say: 'Đi!' }], [52, { torso: 12, aF: 70, fF: 110, x: 18, ua: 1, ...STANCE }], [14, { torso: 6, aF: 40, fF: 80, x: 18, n: 66, ...STANCE }]] },
  wu: { n: 'Thăng Long', k: [[12, { torso: 34, ...LOW, aF: -30, fF: 0, n: -100 }, { charge: 12 }], [48, { torso: -16, head: -16, y: -170, aF: 146, fF: 168, n: 900, g: 1, ...AIR }, { ride: 1, say: 'Thăng!' }], [12, { torso: 30, y: -30, aF: 50, fF: 30, n: 1150, g: 1, ...AIR }], [20, { torso: 20, n: 1146, ...LOW }]] },
  su: { n: 'Long Tiên', k: [[12, { torso: -20, aF: 130, fF: 168, n: 230, ...STANCE }], [16, { torso: 30, aF: 92, fF: 88, n: 88, g: 1, ua: 1, ...LOW }, { whip: 1, say: 'Lại đây.' }], [28, { torso: -24, head: -14, aF: 134, fF: 170, ua: 1, ...STANCE }], [30, { torso: 36, aF: 40, fF: 16, ua: 1, ...LOW }], [18, { torso: 12, aF: 40, fF: 80, n: 66, ...STANCE }]] },
  i: { n: 'Nhất Thiểm Cửu Long', k: [[48, { torso: 36, head: -10, ...LOW, aF: -50, fF: -20, n: -110 }, { dark: 165, say: 'Nhất thiểm.', charge: 48, iai: 48 }], [72, { torso: 30, al: 0, ...LOW }, { flicker: 1 }], [36, { torso: -6, head: 8, aF: 20, fF: 150, n: 200, al: 1, ...STANCE }], [20, { torso: 6, n: 66, al: 1, ...STANCE }]] },
  wi: { n: 'Điểm Nhãn', k: [[46, { torso: -8, aF: 120, fF: 150, n: 800, g: .8, ...STANCE }, { dark: 60, paint: 1, say: 'Vẽ rồng…' }], [10, { torso: 26, aF: 92, fF: 92, n: 812, g: 1, ...LOW }, { say: '…điểm mắt.', flash: 6, shake: 14 }], [14, { torso: 8, n: 786, ...STANCE }]] },
  dash: { n: 'Lướt', k: [[2, { n: -70, torso: 26, tL: -40, kL: -75, tR: 55, kR: 10 }], [8, { n: -90, torso: 34, head: -20, tL: -55, kL: -80, tR: 62, kR: 24, aF: -60, fF: -50 }, { streak: 1 }], [4, { torso: 10 }]] }
};

const IDLE2 = { ...IDLE, aB: -42, fB: -59 }; // dạng 2 không chống hông: tay sau luôn dang ra cho thấy vuốt
const A2 = {
  ...BASE,
  // dạng 2 bỏ côn, đánh bằng Long Trảo (bong.js): bóng tối tụ trên hai tay. rake: tay nào vồ
  idle: { loop: 1, f: t => ({ torso: 5 + Math.sin(t / 25 - .8) * 1.6, head: -2 - Math.sin(t / 25 - 1.4) * 1.5, aF: 58 + Math.sin(t / 25) * 3, fF: 87 + Math.sin(t / 25 - .9) * 5, aB: -42 - Math.sin(t / 25 + .4) * 3, fB: -59 - Math.sin(t / 25 - .5) * 5, ...STANCE }) }, // lơ lửng: thân, đầu, tay thở lệch pha nhau
  run: { loop: 1, f: t => ({ torso: 27 + Math.sin(t / 14) * 1.5, head: -17, y: Math.sin(t / 14) * 2, aB: -98 + Math.sin(t / 14) * 4, fB: -84 + Math.sin(t / 14 - .8) * 6, aF: 30 + Math.sin(t / 14 + 1) * 5, fF: 66 + Math.sin(t / 14) * 7, ...STANCE }) }, // không chạy mà lướt: người đổ tới, tay sau kéo theo gió
  jump: { air: 1, k: [[8, { torso: 14, aF: 34, fF: 54, aB: -46, fB: -20 }], [22, { torso: -8, head: -6, aF: 100, fF: 122, aB: -100, fB: -126 }], [14, { torso: 6, aF: 58, fF: 78, aB: -74, fB: -44 }]] },
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: -34, fB: 12, aF: 74, fF: 132, x: -8 }], [12, { torso: -12, head: -4, aB: -50, fB: -10, aF: 64, fF: 104, x: -10 }]] },
  win: { n: 'Thắng', k: [[18, { y: -12, torso: -6, head: -8, aF: 98, fF: 124, aB: -98, fB: -124 }], [90, { y: -16, torso: -4, head: -10, aF: 106, fF: 138, aB: -106, fB: -138 }], [18, {}]] },
  guard: { k: [[1e9, { torso: -4, head: 5, aF: 62, fF: 148, aB: 44, fB: 134, ...LOW }]] },
  j1: { n: 'Trảo Xé', k: [[4, { torso: -10, aF: 128, fF: 168, aB: -50, fB: -6, x: 2 }], [5, { torso: 24, aF: 48, fF: 56, aB: -66, fB: -26, x: 20, ...STANCE }, { at: 2, hit: [35, 140, 2], rake: 'F' }], [7, { torso: 18, aF: 30, fF: 58, aB: -60, fB: -20, x: 20, ...STANCE }]] },
  j2: { n: 'Trảo Hất', k: [[5, { torso: 20, aF: 34, fF: 70, aB: -74, fB: -48, x: 20, ...STANCE }], [6, { torso: 8, aB: 74, fB: 106, aF: -20, fF: 30, x: 40, ...LOW }, { at: 3, hit: [45, 150, 3], rake: 'B' }], [9, { torso: 6, aB: 84, fB: 122, aF: -10, fF: 44, x: 40, ...LOW }]] },
  j3: { n: 'Long Vĩ', k: [[12, { torso: -20, ...LOW, x: 40 }], [6, { torso: 14, aF: 60, fF: 120, x: 48 }, { tail: 1 }], [22, { torso: 8, x: 48 }]] },
  sj: { n: 'Trảo Quét', k: [[8, { torso: 22, ...LOW, aF: -58, fF: -30, aB: -40, fB: 0 }], [6, { torso: 38, ...LOW, aB: -86, fB: -50, aF: 52, fF: 62, x: 18 }, { at: 3, hit: [40, 150, 4, 'down'], rake: 'F' }], [14, { torso: 30, ...LOW, aF: 66, fF: 88, x: 18 }]] },
  kj: { n: 'Trảo Bổ', air: 1, k: [[8, { ...AIR, torso: -12, aF: 136, fF: 172, aB: 120, fB: 160 }], [12, { ...AIR, torso: 26, aF: 42, fF: 40, aB: 34, fB: 34 }, { at: 3, hit: [50, 125, 6, 'down'], rake: 'FB' }], [10, { ...AIR, aF: 30, fF: 60, aB: -30, fB: 10 }]] },
  u: { n: 'Song Long Giáp Kích', k: [[14, { torso: -14, aF: 126, fF: 164, aB: 118, fB: 160, n: 220, ...STANCE }, { charge: 14 }], [44, { torso: 20, aF: 88, fF: 92, aB: 70, fB: 100, ua: 1, ...LOW }, { pincer: 1, say: 'Kẹp!' }], [20, { torso: 8, aF: 30, fF: 80, n: 66, ...STANCE }]] },
  wu: { n: 'Thôn Thiên', k: [[16, { torso: 38, ...LOW, aF: 30, fF: 6, n: 10, g: 1 }, { swallow: 1, say: 'Nuốt.' }], [86, { torso: 16, aF: 100, fF: 140, n: 160, ...LOW }], [20, { torso: 6, n: 66, ...STANCE }]] },
  su: { n: 'Phản Long', k: [[4, { torso: -10, head: 6, aF: 70, fF: 150, n: 170, g: .7, ...STANCE }, { counter: 48 }], [48, { torso: -12, head: 8, aF: 74, fF: 156, n: 176, g: .7, ...STANCE }], [24, { torso: 4, n: 66, ...STANCE }]] },
  phan: { n: 'Phản Long: trả đòn', k: [[8, { al: 0, torso: 10 }, { riposte: 1 }], [10, { al: 1, torso: -16, aF: 134, fF: 172, aB: 118, fB: 158, ...STANCE }], [8, { torso: 38, aB: 30, fB: 26, aF: 46, fF: 30, ...LOW }, { at: 3, rake: 'FB', hit: [95, 220, 10, 'launch', 1], seal: 1, shake: 20, flash: 5 }], [26, { torso: 20, n: 40, ...LOW }]] },
  i: { n: 'Hư Hóa', k: [[4, { torso: -8, head: -6, aF: 60, fF: 130, aB: -40, fB: 10 }, { phase: 100, say: 'Hư Hóa' }], [6, { torso: -4, aF: 40, fF: 140, aB: -50, fB: 0 }]] },
  hut: { n: 'Hút Không Gian', k: [[14, { torso: -12, head: -8, aF: 70, fF: 160, ...LOW }, { suck: 1, say: 'Vào đi.', dark: 40 }], [10, { torso: 24, aF: 92, fF: 92, ...LOW }], [20, { torso: 8 }]] },
  si: { n: 'Vạn Long Quy Nhất', k: [[6, { torso: -10, head: -10, aF: 60, fF: 150, n: 180, g: 1, ...LOW }, { voidult: 1 }], [30, { torso: 8, n: 66, ...STANCE }]] },
  dash: { n: 'Bước Hư Không', k: [[3, { torso: 28, ...LOW, al: .4 }], [3, { al: 0 }, { warp: 1 }], [6, { torso: 14, al: 1 }]] }
};
