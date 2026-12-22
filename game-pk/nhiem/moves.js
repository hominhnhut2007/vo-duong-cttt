// Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]
const runPose = t => { // chạy nước rút: thân đổ trước, gối nâng cao, tay đánh mạnh
  const a = t / 4.4, l = q => { const h = 14 + 50 * Math.sin(q); return [h, h - 24 - 70 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: 26, head: -16, y: -Math.abs(Math.cos(a)) * 5, tR, kR, tL, kL, aB: -8 + Math.sin(a) * 54, fB: 78 + Math.sin(a) * 40, aF: 16 - Math.sin(a) * 54, fF: 98 - Math.sin(a) * 40 };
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

const KICK = { torso: -16, head: 8, tL: -12, kL: -16, aB: -70, fB: -30, aF: 60, fF: 150 }; // thân ngả sau, chân trụ thẳng, tay giữ thăng bằng
const CURL = { torso: 70, head: 40, tL: 70, kL: -40, tR: 90, kR: -30, aB: 60, fB: 120, aF: 80, fF: 150, y: 30 };          // cuộn tròn như nhím
const A1 = {
  ...BASE,
  j1: { n: 'Đá Nhanh', k: [[4, { torso: -6, tR: 60, kR: -60 }], [4, { ...KICK, tR: 92, kR: 92, x: 10 }, { hit: [30, 150, 2], lunge: 6 }], [8, { torso: -6, tR: 50, kR: 10, x: 10 }]] },
  j2: { n: 'Đá Móc', k: [[5, { ...KICK, torso: -8, tR: 80, kR: 0 }], [4, { ...KICK, torso: -30, head: 14, tR: 118, kR: 140, x: 8 }, { hit: [34, 155, 2], lunge: 6 }], [10, { torso: -6, tR: 60, kR: 20, x: 8 }]] },
  j3: { n: 'Gót Xoay', k: [[5, { ...KICK, rot: 8, torso: 20, head: -10, tR: -50, kR: -90, aF: -40, fF: 10 }], [5, { ...KICK, torso: -34, head: 16, tR: 100, kR: 104, x: 12 }, { hit: [38, 160, 3], lunge: 8 }], [10, { torso: -6, tR: 50, kR: 10, x: 12 }]] },
  j4: { n: 'Liên Hoàn Cước', k: [ // năm cú đá tàn ảnh rồi một cú hất
    [4, { ...KICK, tR: 70, kR: 0 }, { flurry: 1 }],
    [3, { ...KICK, tR: 96, kR: 98 }, { hit: [14, 165, 1], lunge: 4 }], [3, { ...KICK, torso: -24, tR: 116, kR: 130 }, { hit: [14, 165, 1] }],
    [3, { ...KICK, tR: 84, kR: 76 }, { hit: [14, 165, 1], lunge: 4 }], [3, { ...KICK, torso: -26, tR: 120, kR: 136 }, { hit: [14, 165, 1] }],
    [3, { ...KICK, tR: 98, kR: 100 }, { hit: [14, 165, 1], lunge: 4 }],
    [4, { ...KICK, torso: 6, tR: 40, kR: -40, y: 6 }],
    [6, { ...KICK, torso: -36, head: 20, tR: 160, kR: 172, y: -14 }, { hit: [40, 170, 6, 'launch'], lunge: 8, shake: 10 }],
    [14, { torso: -4, tR: 50, kR: 10 }]] },
  sj: { n: 'Xoạc', k: [[6, { torso: 26, ...LOW, aB: -40, fB: -10 }], // trượt sát đất, chân trước duỗi thẳng
    [10, { torso: -34, head: 18, y: 40, tR: 92, kR: 94, tL: 40, kL: -70, aB: -150, fB: -170, aF: 60, fF: 120 }, { hit: [45, 160, 3, 'down'], lunge: 30, slip: 11 }],
    [12, { torso: 20, ...LOW }]] },
  kj: { n: 'Cước Trên Không', air: 1, k: [[5, { ...AIR, tR: 60, kR: 10 }], [10, { ...AIR, torso: -14, tR: 112, kR: 120 }, { hit: [35, 140, 3] }], [8, AIR]] },
  u: { n: 'Lướt Ảnh', k: [[4, { torso: 30, ...LOW, aF: -40, fF: -20 }], // xuyên qua địch, ra sau lưng
    [10, { torso: 40, head: -22, tL: -60, kL: -84, tR: 64, kR: 30, aB: -80, fB: -60, aF: -70, fF: -50 }, { pass: 1, strike: 1 }],
    [12, { torso: 10, ...STANCE }]] },
  wu: { n: 'Cước Lốc Xoáy', k: [[5, { torso: 24, ...LOW, aF: -30, fF: 10 }], // xoáy người đá vọt lên: chống nhảy
    [6, { ...KICK, y: -36, torso: -22, tR: 150, kR: 168, tL: -6, kL: -10 }, { hit: [22, 150, 2], lunge: 30, twister: 1 }],
    [8, { ...KICK, y: -76, rot: -6, torso: -32, head: 20, tR: 172, kR: 182, tL: 10, kL: -20 }, { hit: [48, 160, 4, 'launch'], shake: 10 }],
    [14, { torso: 6, ...STANCE }]] },
  i: { n: 'Phá Rào Âm Thanh', k: [[6, { torso: 34, head: -14, ...LOW, aB: -60, aF: -60, fF: -30 }, { sound: 1 }], [20, { torso: 8, ...STANCE }]] },
  su: { n: 'Nhím Cuộn', k: [[6, { ...CURL, al: 1 }], [42, { ...CURL, al: 0 }, { roll: 1, strike: 1 }], [10, { torso: 16, ...LOW, al: 1 }]] },
  wi: { n: 'Bão Gai', k: [[8, { torso: 34, ...LOW, aB: -60, aF: -60, fF: -30 }, { say: 'Bão Gai!', dark: 20 }], [72, { torso: 40, ...LOW, al: 0 }, { storm: 1, strike: 1 }], [12, { torso: 8, ...STANCE, al: 1 }]] },
  dash: { n: 'Lướt', k: [[2, { torso: 30, tL: -40, kL: -75, tR: 55, kR: 10 }], [8, { torso: 36, head: -20, tL: -55, kL: -80, tR: 62, kR: 24, aF: -60, fF: -50 }, { streak: 1 }], [4, { torso: 10 }]] }
};

// dạng 2 Thanh tra AI: ba cú đá, còn lại là nghiệp vụ thanh tra
const DESK = { torso: 4, head: 6, aF: 70, fF: 150, aB: -20, fB: 30, ...STANCE };
const A2 = {
  ...BASE, j1: A1.j1, j2: A1.j2, sj: A1.sj, kj: A1.kj, dash: A1.dash,
  j3: { ...A1.j3, k: A1.j3.k.map((f, i) => i === 1 ? [f[0], f[1], { hit: [44, 160, 5, 'down'], lunge: 8 }] : f) },
  u: { n: 'Đóng Dấu Vi Phạm', k: [[6, { torso: 20, ...LOW, aF: 170, fF: 200 }, { dash2: 200 }], // lao tới, giơ con dấu
    [10, { torso: 30, head: -6, ...LOW, aF: 100, fF: 90 }, { hit: [70, 150, 6, 'down'], stamp: 1, shake: 12 }], [14, DESK]] },
  wu: { n: 'Tua Lại', k: [[8, { ...DESK, aF: 110, fF: 190, eye: 1 }], [10, { ...DESK, aF: 120, fF: 60, eye: 1 }, { rewind: 1 }], [14, DESK]] },
  su: { n: 'Quét AI', k: [[6, { ...DESK, aF: 90, fF: 120, head: -6, eye: 1 }], [30, { ...DESK, aF: 92, fF: 92, head: -4, eye: 1 }, { scan: 1 }], [10, DESK]] },
  si: { n: 'Thu Hồi Quyền Truy Cập', k: [[6, { ...DESK, aF: 160, fF: 190, eye: 1 }, { revoke: 1 }], [20, DESK]] },
  i: { n: 'Lập Biên Bản', k: [[10, { ...DESK, aF: 150, fF: 170, eye: 1 }, { say: 'Lập biên bản.', dark: 40 }], [64, { ...DESK, aF: 60, fF: 140, eye: 1 }, { report: 1 }], [14, DESK]] }
};
