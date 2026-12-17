// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Dạng 1: tay không, tốc độ cao, xung kích khí động học xanh trắng. Dạng 2: Huyết Ảnh Kiếm, lửa đỏ tím, sấm sét đỏ.
// sa: góc lưỡi kiếm so với cẳng tay (độ), dạng 2 mới có kiếm.
const runPose = (t, lean) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -30 + Math.sin(a) * 40, fB: 70, aF: 40 - Math.sin(a) * 40, fF: 110, fist: 1 }; // chạy nước rút, tay đánh mạnh
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4, fist: 0, sa: -120 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10, fist: 0, sa: -120 }]] },
  stun: { n: 'Choáng', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1, fist: 0 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6, fist: 0 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1, fist: 0 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, fist: 0 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, fist: 0 }], [34, { rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -6, head: 4, aF: 70, fF: 160, aB: 50, fB: 150, tL: -30, kL: -2, tR: 40, kR: 14, sa: -70 }]] };
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
const JAB = { torso: 14, aF: 92, fF: 90, x: 14 }, CROSS = { torso: 20, aF: 96, fF: 94, aB: -30, fB: 20, x: 22, tL: -30, kL: -6, tR: 30, kR: 16 };
const HOOK0 = { torso: -10, aF: 40, fF: 150 }, HOOK1 = { torso: 22, aF: 100, fF: 160, x: 24 };
const UPPER0 = { torso: 10, ...CROUCH, aF: 10, fF: 150 }, UPPER1 = { torso: -10, aF: 170, fF: 180, x: 18, tL: -20, kL: 0, tR: 30, kR: 10 };
const KICK = { torso: -24, tR: 96, kR: 92, fR: 10, tL: -16, kL: -6, aF: -40, fF: 20, aB: -50, fB: -20 }; // đá ngang thẳng chân
const RAISE = { torso: -4, head: -10, aF: 170, fF: 175, aB: 150, fB: 160 };
// dáng kiếm dạng 2
const SW_UP = { torso: -8, aF: 160, fF: 170, aB: -30, fB: 20, sa: -60 }; // giơ kiếm sau vai
const SW_OUT = { torso: 18, aF: 92, fF: 86, aB: -40, fB: 10, x: 24, sa: 0, tL: -30, kL: -6, tR: 34, kR: 18 }; // chém ngang, lưỡi chỉ thẳng trước
const SW_LOW = { torso: 20, aF: 50, fF: 40, aB: -30, fB: 10, x: 16, sa: 70 }; // kiếm thấp sau nhát chém xuống

const A1 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 14); return { torso: 6 + s, head: -2 + s * .5, aF: 34 + s * 2, fF: 104 + s * 3, aB: -8 - s, fB: 50, tL: -18, kL: 4 + s, tR: 20, kR: 14 - s, y: Math.abs(s) * 1.5 }; } }, // nhún nhảy như võ sĩ
  run: { loop: 1, f: t => runPose(t, 24) },
  // Đánh thường J: móc trái, móc phải, đá quét, đấm thẳng xung kích
  j1: { n: 'Đấm Móc', k: [[2, { ...HOOK0 }], [3, { ...HOOK1, x: 14 }, { hit: [30, 150, 1], gust: 1 }], [5, { ...HOOK1, torso: 14, x: 14 }]] },
  j2: { n: 'Móc Ngược', k: [[2, { torso: -6, aF: 20, fF: 120, aB: 60, fB: 100 }], [3, { ...CROSS, aF: 110, fF: 150 }, { hit: [32, 160, 1], gust: 1 }], [5, { ...CROSS, torso: 14 }]] },
  j3: { n: 'Đá Quét', k: [[4, { torso: -10, tR: 30, kR: -40, aF: -30, fF: 0, x: 20 }], [4, { ...KICK, x: 30 }, { hit: [38, 180, 3], streak: 1, gust: 2 }], [8, { torso: -8, tR: 40, kR: 20, x: 30 }]] },
  j4: { n: 'Trực Quyền Xung Kích', k: [[5, { torso: -10, aF: -20, fF: 40, aB: 70, fB: 110, x: 26, tL: -36, kL: -10, tR: 36, kR: 20 }], [4, { ...CROSS, x: 40, torso: 28 }, { shock: [56, 1] }], [12, { ...CROSS, x: 40, torso: 20 }]] },
  sj: { n: 'Đạp Chấn', k: [[6, { torso: -20, y: -34, tR: 150, kR: 170, fR: -20, tL: -10, kL: -60, aF: 60, fF: 120, aB: -60, fB: -20, x: 16 }], [4, { torso: 24, ...CROUCH, tR: 60, kR: 10, aF: -20, fF: 20, aB: -50, fB: -30, x: 26 }, { stomp: 1 }], [14, { torso: 18, ...CROUCH, x: 26 }]] },
  wj: { n: 'Thượng Quyền', air: 1, k: [[4, { ...UPPER0, x: 10 }], [5, { ...UPPER1, x: 26, torso: -16, tL: 10, kL: -50, tR: 40, kR: -10 }, { upper: [50, 1] }], [16, { ...UPPER1, x: 26, torso: -6, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  kj: { n: 'Liên Cước Trên Không', air: 1, k: [[6, { torso: -6, tL: 10, kL: -70, tR: 60, kR: -40, aF: 60, fF: 130, aB: -40, fB: 10 }], [8, { ...KICK, tL: -20, kL: -70, x: 20 }, { hit: [46, 170, 6, 'down'], gust: 2 }], [9, { torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 20 }]] },
  // U: Phá Không Kích, đấm vào không khí bắn sóng xung kích ngắn
  u: { n: 'Phá Không Kích', k: [[6, { torso: -8, aF: 20, fF: 110, aB: 40, fB: 90 }], [4, { ...CROSS, x: 18 }, { wave: { dmg: 46, sp: 13, reach: 330, kb: 6 } }], [14, { ...CROSS, x: 18, torso: 14 }]] },
  // W+U: Ảnh Bộ Liên Kích, để dư ảnh tại chỗ, chớp ra sau lưng tung cú đá xoay
  wu: { n: 'Ảnh Bộ Liên Kích', k: [[4, { torso: 18, ...CROUCH }, { behind: 74 }], [4, { torso: -10, rot: -20, tR: 50, kR: 30, aF: -20, fF: 0, aB: -40, fB: 0 }], [5, { ...KICK, rot: -10, x: 10 }, { hit: [60, 170, 10, 'launch', 1], gust: 3, streak: 1 }], [12, { torso: -6, tR: 40, kR: 20, x: 10 }]] },
  // S+U: Hấp Dẫn Xung Kích, dậm chân hút địch lại, đấm thẳng vào bụng gây choáng
  su: { n: 'Hấp Dẫn Xung Kích', k: [[6, { torso: 10, ...CROUCH, tR: 30, kR: 0, aF: 40, fF: 120, aB: -30, fB: 20 }, { pull: 1 }], [10, { torso: 14, ...CROUCH, aF: 30, fF: 130 }], [4, { ...CROSS, torso: 26, x: 18, ...CROUCH }, { hit: [44, 160, 2, 'stun'], gust: 2 }], [16, { ...CROSS, torso: 18, x: 18 }]] },
  // I (1 vạch): Break Impact, tụ lực nắm đấm, lướt dư ảnh, liên hoàn 5 cú rồi nổ xung kích lớn
  i: { n: 'Break Impact', k: [[12, { torso: -10, aF: -30, fF: 60, aB: 60, fB: 120, ...CROUCH }, { say: 'Break…', charge: 12 }], [6, { torso: 30, aF: 60, fF: 80, tL: -50, kL: -60, tR: 50, kR: 10, al: .75 }, { rush: 320 }],
    ...[0, 1, 2, 3, 4].map(i => [4, i % 2 ? { ...CROSS, x: 20 } : { ...JAB, x: 20 }, { jab: [18, 0] }]),
    [7, { torso: -12, aF: -30, fF: 40, aB: 60, fB: 100, x: 14 }], [5, { ...CROSS, x: 36, torso: 30 }, { jab: [84, 1] }], [20, { ...CROSS, x: 36, torso: 20 }]] },
  dash: { n: 'Lướt Dư Ảnh', k: [[2, { torso: 24, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: -40, fF: -20 }], [8, { torso: 32, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: -50, fF: -20, al: .8 }, { blink: 1 }], [4, { torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, fist: 0, blink: 1 }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0, blink: 1 }]] },
  win: { n: 'Thắng', k: [[14, { ...JAB }], [90, { torso: 0, aF: 150, fF: 175, head: -8, aB: -10, fB: 30 }, { say: 'Trái Đất có ta canh giữ.' }], [16, {}]] }
};

/* ---------- dạng 2: Awakened Form. Đứng thẳng, lửa đỏ tím bao quanh, Huyết Ảnh Kiếm trong tay ---------- */
const A2 = {
  ...HURT, jump: { ...JUMP, k: JUMP.k.map(([n, p]) => [n, { ...p, sa: -120 }]) }, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 26); return { ...LORD, head: s, aF: 24 + s * 2, aB: 6 - s, y: s * 1.5 }; } },
  run: { loop: 1, f: t => ({ ...runPose(t, 20), aF: 30, fF: 60, sa: 120 }) },
  // J: bốn nhát chém kiếm khí, nhát cuối bổ xuống nứt đất nổ lửa
  j1: { n: 'Huyết Kiếm: Nhất', k: [[3, { ...SW_UP }], [3, { ...SW_OUT }, { hit: [38, 190, 2], slash: [-80, 20] }], [5, { ...SW_OUT, torso: 12 }]] },
  j2: { n: 'Huyết Kiếm: Nhị', k: [[3, { torso: 16, aF: 60, fF: 30, aB: -20, fB: 10, x: 20, sa: 80 }], [3, { torso: -6, aF: 140, fF: 150, x: 26, sa: -40 }, { hit: [40, 195, 2], slash: [50, -50] }], [5, { torso: -4, aF: 140, fF: 150, x: 26, sa: -40 }]] },
  j3: { n: 'Huyết Kiếm: Tam', k: [[3, { torso: 20, aF: 40, fF: 40, x: 22, sa: 70, ...CROUCH }], [3, { torso: -12, aF: 170, fF: 175, x: 30, sa: -20 }, { hit: [44, 195, 4], slash: [70, -100] }], [6, { torso: -10, aF: 170, fF: 175, x: 30, sa: -20 }]] },
  j4: { n: 'Huyết Kiếm: Bổ Địa', k: [[6, { torso: -14, aF: 176, fF: 186, aB: 150, fB: 160, x: 26, sa: -40, y: -10 }], [4, { ...SW_LOW, torso: 30, ...CROUCH, x: 40 }, { hit: [70, 210, 8, 'down'], slash: [-100, 60], slam: 1 }], [14, { ...SW_LOW, torso: 26, ...CROUCH, x: 40 }]] },
  // S+J: Địa Liệt Trảm, cắm kiếm xuống đất, đường nứt lao tới, ba cột lửa phụt lên
  sj: { n: 'Địa Liệt Trảm', k: [[8, { ...SW_UP, torso: -6 }], [4, { torso: 34, aF: 40, fF: 20, aB: -30, fB: 10, sa: 100, x: 20, ...CROUCH }, { rift: 1 }], [34, { torso: 32, aF: 40, fF: 20, aB: -30, fB: 10, sa: 100, x: 20, ...CROUCH }], [8, { ...LORD }]] },
  // W+J: Lôi Hỏa Xung Thiên, vọt lên trong cột lửa, kéo địch theo, chém liên hoàn trên không
  wj: { n: 'Lôi Hỏa Xung Thiên', air: 1, k: [[4, { torso: 16, ...CROUCH, aF: 40, fF: 40, sa: 70 }], [6, { torso: -14, aF: 170, fF: 178, sa: -10, tL: 10, kL: -60, tR: 40, kR: -20 }, { rise: [40] }],
    [5, { ...SW_OUT, x: 10, tL: 10, kL: -60, tR: 40, kR: -20 }, { airSlash: [24, 0], slash: [-80, 30] }], [5, { torso: -6, aF: 140, fF: 150, sa: -40, x: 10, tL: 10, kL: -60 }, { airSlash: [24, 0], slash: [50, -60] }],
    [6, { ...SW_UP, tL: 20, kL: -50, tR: 40, kR: -30 }], [5, { ...SW_LOW, tL: 10, kL: -40, tR: 30, kR: -10 }, { airSlash: [52, 1], slash: [-100, 70] }], [12, { ...SW_LOW }]] },
  kj: { n: 'Huyết Kiếm Giáng Không', air: 1, k: [[6, { ...SW_UP, tL: 10, kL: -70, tR: 60, kR: -40 }], [8, { ...SW_LOW, tL: -20, kL: -70, tR: 76, kR: 66, x: 20 }, { hit: [54, 180, 6, 'down'], slash: [-90, 60] }], [9, { ...SW_LOW, tR: 40, kR: 10, tL: -18, kL: -40, x: 20 }]] },
  // U: Huyết Nguyệt Trảm, lưỡi kiếm khí bán nguyệt bay xa, xuyên qua mục tiêu
  u: { n: 'Huyết Nguyệt Trảm', k: [[7, { ...SW_UP, torso: -12 }], [4, { ...SW_OUT, x: 14 }, { moon: { dmg: 62, sp: 10 }, slash: [-80, 20] }], [14, { ...SW_OUT, x: 14, torso: 10 }]] },
  // W+U: Thuấn Sát Huyết Lôi, hoá tia sét đỏ lao vào địch (tự khóa ở tầm trung), chém một nhát chí mạng
  wu: { n: 'Thuấn Sát Huyết Lôi', k: [[6, { torso: 24, ...CROUCH, aF: 40, fF: 40, sa: 90, al: .9 }], [4, { torso: 30, aF: 60, fF: 60, sa: 60, al: .1 }, { flashStep: 430 }], [4, { ...SW_OUT, x: 30, torso: 30 }, { hit: [88, 190, 12, 'launch'], slash: [-90, 40], crit: 1 }], [16, { ...SW_OUT, x: 30, torso: 22 }]] },
  // S+U: Bộc Phá Hào Quang, giải phóng vòng lửa đỏ tím, đẩy lùi mọi kẻ áp sát (dùng được cả khi đang bị đánh)
  su: { n: 'Bộc Phá Hào Quang', k: [[6, { torso: 0, head: -8, aF: 120, fF: 80, aB: 110, fB: 70, sa: -80, shout: 1 }, { nova: 1 }], [18, { torso: -4, head: -12, aF: 130, fF: 90, aB: 120, fB: 80, sa: -80, shout: 1 }], [10, { ...LORD }]] },
  // I (1 vạch): Crimson Shatter, lướt siêu thanh kèm vòng áp suất, chém chữ X rồi nổ năng lượng đỏ đen
  i: { n: 'Crimson Shatter', k: [[10, { ...SW_UP, torso: -10 }, { say: 'Vỡ vụn đi!', charge: 10 }], [6, { torso: 34, aF: 50, fF: 40, sa: 80, tL: -50, kL: -60, tR: 50, kR: 10 }, { rush2: 340 }],
    [4, { ...SW_UP, torso: -4, x: 10 }], [4, { ...SW_LOW, x: 26 }, { xslash: [44, 0], slash: [-120, 50] }], [4, { torso: 6, aF: 60, fF: 30, sa: 90, x: 26 }], [4, { torso: -10, aF: 160, fF: 170, sa: -40, x: 30 }, { xslash: [44, 1], slash: [60, -110] }],
    [8, { torso: -10, aF: 160, fF: 170, sa: -40, x: 30 }], [6, { ...SW_OUT, x: 34 }, { blast: 96 }], [22, { ...SW_OUT, x: 34, torso: 12 }]] },
  si: { n: 'Shadow Break: Cataclysm', k: [[2, {}, { ultStart: 1 }], [10, {}]] },
  // L: Di chuyển siêu thanh, bay lướt sát đất kèm sét đỏ, vòng sóng siêu thanh húc văng địch cản đường
  dash: { n: 'Di Chuyển Siêu Thanh', k: [[2, { torso: 26, tL: -30, kL: -70, tR: 50, kR: 10, aF: 20, fF: 40, sa: 150 }], [8, { torso: 40, head: -16, tL: -64, kL: -84, tR: 66, kR: 30, fL: 40, aF: 10, fF: 30, sa: 160, aB: -80, fB: -70, y: -8 }, { sonic: 1 }], [4, { torso: 10 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, glow: .3, sa: 120 }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0, glow: .1, sa: 150 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0, glow: 0, sa: 160 }]] },
  win: { n: 'Thắng', k: [[14, { ...SW_UP }], [90, { ...LORD, aF: 100, fF: 60, sa: -80, head: -4 }, { say: 'Bóng tối này… để bảo vệ Trái Đất.' }], [16, { ...LORD }]] }
};
