// Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]
// Dáng gốc (IDLE trong rig.js) là nguyên ảnh dáng đứng, mỗi dạng một ảnh. KICK là nguyên ảnh dáng đá.
const runPose = t => { // chạy nước rút: thân đổ trước, gối nâng cao, tay đánh mạnh
  const a = t / 4.4, l = q => { const h = 12 + 46 * Math.sin(q); return [h, h - 20 - 66 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: 12, head: -8, air: 1, y: -Math.abs(Math.cos(a)) * 5, tR, kR, tL, kL, aB: Math.sin(a) * 48, fB: 82 + Math.sin(a) * 34, aF: -4 - Math.sin(a) * 48, fF: 78 - Math.sin(a) * 34 };
};
const LOW = { tL: -30, kL: -30, tR: 48, kR: -4 };
const STANCE = { tL: -18, kL: -19, tR: 24.6, kR: 2.5 }; // hai chân trong ảnh dáng đứng
const AIR = { air: 1, tL: 6, kL: -58, tR: 58, kR: -18 };
const FALL = { rot: -88, torso: -4, x: -60, y: 74, tL: 6, kL: -8, tR: 20, kR: 2, aB: 40, fB: 70, aF: -30, fF: 20 };
const BASE = {
  idle: { loop: 1, f: t => { const w = o => Math.sin(t / 15 - o) > .2 ? 1 : 0; return { by: w(0), hy: w(.7) - w(0), hd: w(.4) - w(0) }; } }, // đứng nguyên ảnh mẫu, thở bằng cách hạ thân, đầu, tay đúng 1 pixel, lệch nhau nửa nhịp
  run: { loop: 1, f: runPose },
  guard: { k: [[1e9, { torso: -4, dip: 1, aF: 26, fF: 154, ...LOW }]] },
  jump: { air: 1, k: [[8, AIR], [22, { ...AIR, tR: 70, kR: -6 }], [14, { air: 1, tL: -8, kL: -36, tR: 34, kR: 0 }]] },
  hit: { n: 'Trúng đòn', k: [[4, { eye: 2, torso: -34, head: -10, aB: 40, fB: 110, aF: -50, fF: 30, x: -8 }], [12, { eye: 2, torso: -26, aB: 60, fB: 170, aF: -30, fF: 90, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { eye: 2, rot: -40, x: -24, y: -60, tL: 34, kL: -14, tR: 60, kR: 14, aB: 80, fB: 100, aF: 30, fF: 70 }], [12, { eye: 2, rot: -72, x: -50, y: -40, tL: 26, kL: -14, tR: 48, kR: 14, aB: 70, fB: 90, aF: 10, fF: 50 }], [10, { eye: 2, ...FALL }]] },
  down: { n: 'Ngã', k: [[8, { eye: 2, ...FALL }], [34, { eye: 2, ...FALL }], [14, { rot: -24, torso: 10, x: -50, y: 20, tL: 10, kL: -70, tR: 74, kR: 4, aF: -30, fF: 10, aB: 40, fB: 100 }], [8, { x: -40, torso: -2, ...LOW }]] },
  lose: { n: 'Thua', k: [[14, { eye: 2, torso: -32, head: -10, aF: -40, fF: 40, aB: 40, fB: 100, x: -8 }], [14, { eye: 2, rot: -55, x: -40, y: 40, aF: -30, fF: 30, aB: 40, fB: 80 }], [90, { eye: 2, ...FALL }]] },
  win: { n: 'Thắng', k: [[16, { eye: 1, aB: 128, fB: 176, ...STANCE }], [90, { eye: 1, aB: 138, fB: 182, ...STANCE }], [16, { eye: 1 }]] }
};

const KICK = { torso: -16, head: 0, tL: 3, kL: 2.5, tR: 126.9, kR: 113.2, aB: 74.7, fB: 204, aF: -18.4, fF: 126.9 }; // đúng từng pixel ảnh mẫu
const CHAMBER = { ...KICK, tR: 104, kR: 22 };                       // co gối lên trước khi bung
const HIGH = { ...KICK, torso: -30, tR: 146, kR: 142 };             // đá cao quá đầu
const CURL = { air: 1, torso: 60, head: 20, tL: 70, kL: -40, tR: 90, kR: -30, aB: 60, fB: 120, aF: 60, fF: 130, y: 30 };          // cuộn tròn như nhím
const A1 = {
  ...BASE,
  j1: { n: 'Đá Nhanh', k: [[4, CHAMBER], [4, { ...KICK, x: 10 }, { hit: [30, 150, 2], lunge: 6 }], [4, { ...KICK, x: 10 }], [4, { ...CHAMBER, tR: 70, kR: 0, x: 10 }]] },
  j2: { n: 'Đá Móc', k: [[5, { ...CHAMBER, torso: -22 }], [4, { ...HIGH, x: 8 }, { hit: [34, 155, 2], lunge: 6 }], [5, { ...HIGH, torso: -26, tR: 136, kR: 126, x: 8 }], [5, { ...CHAMBER, tR: 74, kR: 4, x: 8 }]] },
  j3: { n: 'Gót Xoay', k: [[5, { torso: 4, tL: 14, kL: -4, tR: -20, kR: -84, aB: 20, fB: 80, aF: -60, fF: -10 }], [5, { ...KICK, torso: -24, tR: 118, kR: 116, x: 12, aF: -50, fF: 40 }, { hit: [38, 160, 3], lunge: 8 }], [5, { ...KICK, torso: -20, tR: 112, kR: 100, x: 12 }], [5, { ...CHAMBER, tR: 66, kR: 4, x: 12 }]] },
  j4: { n: 'Liên Hoàn Cước', k: [ // năm cú đá tàn ảnh rồi một cú hất
    [4, CHAMBER, { flurry: 1 }],
    [3, { ...KICK }, { hit: [14, 165, 1], lunge: 4 }], [3, { ...HIGH, torso: -24, tR: 140, kR: 134 }, { hit: [14, 165, 1] }],
    [3, { ...KICK, tR: 100, kR: 92 }, { hit: [14, 165, 1], lunge: 4 }], [3, { ...HIGH, tR: 142, kR: 138 }, { hit: [14, 165, 1] }],
    [3, { ...KICK }, { hit: [14, 165, 1], lunge: 4 }],
    [4, { ...KICK, torso: -4, tL: 20, kL: -12, tR: 50, kR: -30 }],
    [6, { ...HIGH, air: 1, torso: -36, tR: 164, kR: 158, tL: -4, kL: -14, y: -14 }, { hit: [40, 170, 6, 'launch'], lunge: 8, shake: 10 }],
    [14, { ...CHAMBER, tR: 60, kR: 6 }]] },
  sj: { n: 'Xoạc', k: [[6, { torso: 4, ...LOW, aB: 10, fB: 60, aF: -50, fF: 0 }], // trượt sát đất, chân trước duỗi thẳng
    [10, { torso: -40, head: 6, y: 13, tR: 80, kR: 78, tL: 46, kL: -72, aB: 70, fB: 110, aF: -50, fF: -20 }, { hit: [45, 160, 3, 'down'], lunge: 30, slip: 11 }],
    [12, { torso: 0, ...LOW }]] },
  kj: { n: 'Cước Trên Không', air: 1, k: [[5, { ...AIR, tR: 98, kR: 20 }], [10, { ...KICK, air: 1, tL: 22, kL: -66 }, { hit: [35, 140, 3] }], [8, AIR]] },
  u: { n: 'Lướt Ảnh', k: [[4, { torso: 10, ...LOW, aB: 20, fB: 80, aF: -50, fF: -20 }], // xuyên qua địch, ra sau lưng
    [10, { air: 1, torso: 26, head: -10, tL: -44, kL: -74, tR: 62, kR: 12, aB: 34, fB: 104, aF: -70, fF: -46 }, { pass: 1, strike: 1 }],
    [12, { torso: -8, ...STANCE }]] },
  wu: { n: 'Cước Lốc Xoáy', k: [[5, { torso: 6, ...LOW, aF: -40, fF: 10 }], // xoáy người đá vọt lên: chống nhảy
    [6, { ...HIGH, air: 1, y: -36, tL: -4, kL: -14 }, { hit: [22, 150, 2], lunge: 30, twister: 1 }],
    [8, { ...HIGH, air: 1, y: -76, torso: -36, tR: 166, kR: 160, tL: 14, kL: -34 }, { hit: [48, 160, 4, 'launch'], shake: 10 }],
    [14, { torso: -10, ...STANCE }]] },
  i: { n: 'Phá Rào Âm Thanh', k: [[6, { torso: 16, head: -6, ...LOW, aB: 30, fB: 100, aF: -60, fF: -30 }, { sound: 1 }], [20, { ...STANCE }]] },
  su: { n: 'Nhím Cuộn', k: [[6, { ...CURL, al: 1 }], [42, { ...CURL, al: 0 }, { roll: 1, strike: 1 }], [10, { torso: 4, ...LOW, al: 1 }]] },
  wi: { n: 'Bão Gai', k: [[8, { torso: 16, ...LOW, aB: 30, fB: 100, aF: -60, fF: -30 }, { say: 'Bão Gai!', dark: 20 }], [72, { torso: 24, ...LOW, al: 0 }, { storm: 1, strike: 1 }], [12, { ...STANCE, al: 1 }]] },
  dash: { n: 'Lướt', k: [[2, { air: 1, torso: 12, tL: -32, kL: -66, tR: 50, kR: 6, aF: -50, fF: -20 }], [8, { air: 1, torso: 22, head: -10, tL: -44, kL: -74, tR: 58, kR: 14, aB: 34, fB: 104, aF: -64, fF: -46 }, { streak: 1 }], [4, { torso: -4 }]] }
};

// dạng 2 Thanh tra AI: cùng người, cùng thế đứng, ba cú đá; còn lại là nghiệp vụ thanh tra (tay sau ra lệnh, tay trước vẫn thủ)
const DESK = { ...STANCE };
const A2 = {
  ...BASE, j1: A1.j1, j2: A1.j2, sj: A1.sj, kj: A1.kj, dash: A1.dash,
  j3: { ...A1.j3, k: A1.j3.k.map((f, i) => i === 1 ? [f[0], f[1], { hit: [44, 160, 5, 'down'], lunge: 8 }] : f) },
  u: { n: 'Đóng Dấu Vi Phạm', k: [[6, { torso: -22, ...LOW, aB: 136, fB: 190 }, { dash2: 200 }], // lao tới, giơ con dấu
    [10, { torso: 6, ...LOW, aB: 78, fB: 68 }, { hit: [70, 150, 6, 'down'], stamp: 1, shake: 12 }], [14, DESK]] },
  wu: { n: 'Tua Lại', k: [[8, { ...DESK, aB: 100, fB: 170, eye: 1 }], [10, { ...DESK, aB: 60, fB: 80, eye: 1 }, { rewind: 1 }], [14, DESK]] },
  su: { n: 'Quét AI', k: [[6, { ...DESK, aB: 84, fB: 130, eye: 1 }], [30, { ...DESK, aB: 90, fB: 92, eye: 1 }, { scan: 1 }], [10, DESK]] },
  si: { n: 'Thu Hồi Quyền Truy Cập', k: [[6, { ...DESK, aB: 120, fB: 165, eye: 1 }, { revoke: 1 }], [20, DESK]] },
  i: { n: 'Lập Biên Bản', k: [[10, { ...DESK, aB: 128, fB: 176, eye: 1 }, { say: 'Lập biên bản.', dark: 40 }], [64, { ...DESK, aB: 88, fB: 100, eye: 1 }, { report: 1 }], [14, DESK]] }
};
