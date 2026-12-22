// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã]
const runPose = (t, lean) => {
  const a = t / 5.6, l = q => { const h = 12 + 44 * Math.sin(q); return [h, h - 22 - 58 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { flip: 0, torso: lean, head: -lean * .6, y: -Math.abs(Math.cos(a)) * 5, tR, kR, tL, kL, fR: -kR * .55, fL: -kL * .55, aB: -8 + Math.sin(a) * 42, fB: 62 + Math.sin(a) * 36, aF: 14 - Math.sin(a) * 42, fF: 86 - Math.sin(a) * 36 }; // tay đánh ngược pha với chân, khuỷu gập như chạy thật
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { flip: 0, rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16 }], [12, { flip: 0, rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { flip: 0, rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { flip: 0, rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }], [34, { flip: 0, rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { flip: 0, rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { flip: 0, tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { flip: 0, tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { flip: 0, tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -5, head: 4, aF: 52, fF: 146, aB: 34, fB: 138, tL: -36, kL: -2, tR: 48, kR: 14 }]] };
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
const POINT = { torso: 6, aF: 92, fF: 92, aB: -44, fB: -30 }; // chỉ tay ra lệnh

const A1 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 24); return { torso: 7 + s, head: -4, aF: 38 + s * 2, fF: 84 + s * 3, aB: -34 - s, fB: 38 + s * 2, tL: -48, kL: -2 + s, tR: 50, kR: 10 - s }; } },
  run: { loop: 1, f: t => runPose(t, 20) },
  j1: { n: 'Móc Phải', k: [[3, { torso: -6, aF: -20, fF: 80 }], [4, { torso: 18, aF: 84, fF: 96, x: 16 }, { arc: [44, -122, 50, -70, 50], hit: [20, 120, 2] }], [6, { torso: 14, aF: 76, fF: 100, x: 16 }]] },
  j2: { n: 'Đá Vòng', k: [[4, { torso: -8, ...CROUCH, x: 16 }], [5, { flip: 0, torso: -34, y: -14, tR: 112, kR: 100, fR: 20, tL: -12, kL: -8, aF: -30, fF: 20, aB: -90, fB: -60, x: 36 }, { arc: [36, -112, 76, -90, 70], hit: [22, 135, 2], streak: 1 }], [7, { torso: -16, tR: 50, kR: 20, x: 36 }]] },
  j3: { n: 'Lốc Xích', k: [[5, { torso: -10, aF: 150, fF: 190, aB: -120, fB: -160, x: 36, red: 1, cast: 1 }, { whirl: 26 }], [8, { torso: 8, aF: 100, fF: 100, aB: -100, fB: -100, x: 46, red: 1, cast: 1 }, { hit: [14, 200, 1] }], [9, { torso: 4, aF: 120, fF: 150, aB: -80, fB: -60, x: 52, red: 1, cast: 1 }, { hit: [14, 260, 1], shake: 4 }]] },
  j4: { n: 'Móc Trời', k: [[6, { torso: 34, ...CROUCH, aF: 30, fF: 10, x: 52, red: 1 }], [7, { flip: 0, torso: -20, head: -16, y: -46, aF: 164, fF: 186, aB: -40, fB: -10, tR: 70, kR: -20, tL: -10, kL: -40, x: 64, red: 1, cast: 1 }, { lift: 1, shake: 8 }], [16, { flip: 0, torso: -12, head: -14, y: -40, aF: 156, fF: 180, tR: 60, kR: -10, tL: -12, kL: -36, x: 64, red: 1, cast: 1 }]] },
  j5: { n: 'Đập Trời', k: [[7, { flip: 0, y: -120, torso: -26, aF: 186, fF: 210, aB: 160, fB: 196, tR: 66, kR: -30, tL: 20, kL: -70, x: 70, red: 1, cast: 1 }], [5, { flip: 0, y: -84, torso: 40, aF: 44, fF: 20, aB: 40, fB: 16, tR: 70, kR: 30, tL: -30, kL: -80, x: 76, red: 1, cast: 1 }, { slam: 1 }], [16, { torso: 30, ...CROUCH, aF: 40, fF: 20, x: 76, red: 1 }]] },
  sj: { n: 'Quét Xích', k: [[8, { torso: 26, ...CROUCH, aF: -70, fF: -40, red: 1 }], [7, { torso: 40, ...CROUCH, aF: 60, fF: 66, x: 18, red: 1, cast: 1 }, { sweep: 1, hit: [40, 200, 4, 'down'], shake: 6 }], [13, { torso: 34, ...CROUCH, x: 16 }]] },
  kj: { n: 'Cước Không', air: 1, k: [[8, { flip: 0, torso: -6, tL: 10, kL: -70, tR: 60, kR: -40, aF: 60, fF: 130, aB: -40, fB: 10, red: 1 }], [12, { flip: 0, torso: -20, tR: 66, kR: 62, fR: 20, tL: -20, kL: -70, aF: -10, fF: 30, aB: -90, fB: -70, x: 24, red: 1 }, { arc: [40, -74, 90, -40, 90], hit: [45, 125, 7, 'down'] }], [10, { flip: 0, torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 24 }]] },
  u: { n: 'Móc Xích', k: [[8, { torso: -10, aF: -60, fF: 20, red: 1 }], [14, { torso: 16, ...CROUCH, aF: 90, fF: 90, x: 10, red: 1, cast: 1 }, { hook: 1 }], [9, { torso: 6, aF: 60, fF: 110, x: 10 }]] },
  yank: { n: 'Giật Lại', k: [[9, { torso: -26, ...CROUCH, aF: 60, fF: 30, aB: -40, fB: 20, red: 1, cast: 1 }, { yank: 1, say: 'Lại đây!' }], [6, { torso: 24, ...CROUCH, aF: -20, fF: 110, aB: -70, fB: -30, x: 24, red: 1 }, { arc: [36, -108, 56, -60, 60] }], [12, { torso: 14, x: 24 }]] },
  wu: { n: 'Lốc Trời', k: [[7, { torso: 30, ...CROUCH, aF: 20, fF: 20, red: 1, cast: 1 }, { whirl: 34 }], [9, { flip: 0, torso: -12, y: -84, aF: 160, fF: 186, aB: -130, fB: -170, tL: -10, kL: -60, tR: 40, kR: -40, red: 1, cast: 1 }, { hit: [44, 200, 2, 0, 1], shake: 6 }], [10, { flip: 0, y: -70, torso: 6, aF: 110, fF: 110, aB: -110, fB: -110, tL: -20, kL: -70, tR: 50, kR: -30, red: 1, cast: 1 }, { hit: [44, 250, 8, 'launch', 1] }], [13, { ...CROUCH, torso: 20 }]] },
  swing: { n: 'Quăng Vòng', k: [[10, { torso: -20, ...CROUCH, aF: 130, fF: 160, aB: 100, fB: 130, red: 1, cast: 1 }, { swing: 1, say: 'Bay đi!' }], [13, { torso: -8, head: -18, aF: 184, fF: 200, aB: 160, fB: 190, red: 1, cast: 1 }], [12, { torso: 40, ...CROUCH, aF: -40, fF: -20, aB: -60, fB: -40, red: 1, cast: 1 }], [12, { torso: 14 }]] },
  su: { n: 'Đu Xích', k: [[5, { torso: -8, aF: 140, fF: 176, red: 1, cast: 1 }, { zip: 1 }], [13, { flip: 0, torso: -10, aF: 168, fF: 188, tL: -20, kL: -80, tR: 40, kR: -30, red: 1, cast: 1 }], [8, { flip: 0, rot: 16, torso: -16, tR: 66, kR: 60, fR: 20, tL: -30, kL: -90, aF: -20, fF: 30, aB: -90, fB: -60, red: 1 }, { arc: [40, -60, 74, -30, 90] }], [12, { torso: 24, ...CROUCH }]] },
  shock: { n: 'Sóng Dây', k: [[10, { torso: 10, ...CROUCH, aF: 92, fF: 92, aB: 40, fB: 110, red: 1, cast: 1 }, { shock: 1, say: 'Quất!' }], [30, { torso: 16, ...CROUCH, aF: 90, fF: 90, aB: 60, fB: 100, red: 1, cast: 1 }], [12, { torso: 4 }]] },
  i: { n: 'Ly Tâm', k: [[12, { torso: 14, ...CROUCH, aF: 90, fF: 90, red: 1, cast: 1 }, { carousel: 1, dark: 120, say: 'Quay một vòng nhé!', focus: 1 }], [66, { torso: -10, head: -12, aF: 168, fF: 188, aB: -70, fB: -20, tL: -40, kL: -10, tR: 48, kR: 10, red: 1, cast: 1 }], [10, { torso: 42, ...CROUCH, aF: 40, fF: 14, aB: 30, fB: 10, red: 1, cast: 1 }], [24, { torso: 20, ...CROUCH, red: 1 }]] },
  wi: { n: 'Loạn Quyền', k: [[16, { torso: -18, ...CROUCH, aF: -80, fF: 20, aB: 50, fB: 110, red: 1 }, { dark: 80, say: 'Ăn loạt này!', focus: 1 }],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [5, i % 2 ? { torso: 22, ...CROUCH, aB: 92, fB: 92, aF: -40, fF: 70, x: 20, red: 1 } : { torso: 18, ...CROUCH, aF: 90, fF: 90, aB: -40, fB: 70, x: 20, red: 1 }, { jab: [12, 0], shake: 4 }]),
    [8, { torso: -14, ...CROUCH, aF: -90, fF: 10, x: 20, red: 1 }], [6, { torso: 32, ...CROUCH, aF: 92, fF: 92, aB: -80, fB: -50, x: 40, red: 1 }, { jab: [70, 1] }], [24, { torso: 22, ...CROUCH, aF: 90, fF: 92, x: 40 }]] },
  dash: { n: 'Bộ Pháp', k: [[2, { flip: 0, torso: 18, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: 40, fF: 92 }], [8, { flip: 0, torso: 30, head: -18, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: 46, fF: 90 }, { blink: 1 }], [4, { torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40 }, { say: 'Hết lực rồi…' }], [14, { flip: 0, torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0 }], [90, { flip: 0, torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0 }]] },
  win: { n: 'Thắng', k: [[14, { tL: -16, kL: -6, tR: 18, kR: 8, aF: 60, fF: 150 }], [90, { tL: -16, kL: -6, tR: 18, kR: 8, torso: -3, head: -5, aF: 40, fF: 165, aB: -20, fB: 10 }, { say: 'Xong, dễ mà.' }], [16, { tL: -16, kL: -6, tR: 18, kR: 8 }]] }
};

const LOW = { tL: -66, kL: -30, tR: 74, kR: -6 };
const FLY = { flip: 0, air: true, tL: -40, kL: -86, tR: 56, kR: 6, fL: 30, fR: 10 };
const F = { air: true, flip: 0, tL: -5, kL: -12, tR: 9, kR: -4, fL: 18, fR: 22 };
const CMD = { torso: 1, head: -2, aF: 74, fF: 96, aB: -16, fB: -4 }; // nâng điện thoại ra lệnh
const A2 = {
  ...HURT, jump: JUMP, guard: { k: [[1e9, { ...F, y: -18, torso: -3, aF: 50, fF: 140, aB: 20, fB: 120 }]] },
  idle: { loop: 1, f: t => { const s = Math.sin(t / 34), c = Math.sin(t / 34 - .9); return { ...F, y: -6 + s * 3, torso: 3 + c, head: -2, aF: 22 + c * 2, fF: 66 + c * 3, aB: -10 - c * 2, fB: 6 + c * 3, tL: -7 + c, kL: -13 + c, tR: 9 - c, kR: 3 - c, fL: 22, fR: 18 }; } },
  run: { loop: 1, f: t => { const s = Math.sin(t / 10), c = Math.sin(t / 10 - .9); return { ...F, y: -20 + s * 3, torso: 13 + s * 2, head: -8 - s, tL: -14 - s * 7, kL: -32 - c * 10, tR: 4 + s * 7, kR: -22 + c * 9, aF: 28 + s * 7, fF: 80 + c * 11, aB: -32 - s * 9, fB: -14 - c * 10 }; } }, // lướt: tay chân đong đưa trễ theo thân
  j1: { n: 'Điểm Xạ', k: [[4, { ...F, y: -24, torso: -4, aF: 40, fF: 140 }], [4, { ...F, y: -24, torso: 8, aF: 92, fF: 92, aB: -40, fB: -20, x: 8 }, { combo: 1, hit2: 0 }], [10, { ...F, y: -24, torso: 4, aF: 84, fF: 96, x: 8 }]] },
  j2: { n: 'Chéo Hoả', k: [[4, { ...F, y: -30, torso: -6, aF: -20, fF: 30, aB: 120, fB: 170, x: 8 }], [5, { ...F, y: -30, torso: 14, aF: 130, fF: 150, aB: 40, fB: 60, tL: -20, kL: -40, x: 16 }, { combo: 2 }], [12, { ...F, y: -28, torso: 8, aF: 110, fF: 130, x: 16 }]] },
  j3: { n: 'Đầu Chùy', k: [[7, { ...F, y: -34, torso: -20, head: -8, aF: -70, fF: -40, aB: 60, fB: 90, tR: 40, kR: 0, x: 16 }], [5, { ...F, y: -30, torso: 24, aF: 80, fF: 76, aB: -60, fB: -40, tL: -30, kL: -60, x: 30 }, { combo: 3 }], [13, { ...F, y: -30, torso: 12, aF: 70, fF: 80, x: 30 }]] },
  j4: { n: 'Tia Treo', k: [[6, { ...F, y: -40, torso: 16, aF: 20, fF: 10, x: 30 }], [6, { ...F, y: -64, torso: -16, head: -14, aF: 156, fF: 180, aB: -20, fB: 10, tL: -16, kL: -50, x: 36 }, { combo: 4 }], [14, { ...F, y: -62, torso: -10, head: -12, aF: 150, fF: 176, x: 36 }]] },
  j5: { n: 'Phán Xử', k: [[11, { ...F, y: -84, torso: -14, head: -8, aF: 170, fF: 188, aB: 160, fB: 184, x: 36 }, { combo: 5 }], [6, { ...F, y: -70, torso: 30, head: 6, aF: 46, fF: 26, aB: 40, fB: 20, x: 40 }, { combo: 6, shake: 10 }], [18, { ...F, y: -30, torso: 14, aF: 40, fF: 40, x: 40 }]] },
  sj: { n: 'Quét Đất', k: [[8, { ...F, y: -14, torso: 16, aF: 30, fF: 30 }, { sweepbeam: 1 }], [26, { ...F, y: -14, torso: 10, aF: 60, fF: 70 }]] },
  kj: { n: 'Mưa Tia', air: 1, k: [[8, { flip: 0, torso: -8, aF: 140, fF: 176, tL: -6, kL: -30, tR: 30, kR: -10 }], [14, { flip: 0, torso: 12, ...CMD }, { rain: 1 }], [10, { flip: 0 }]] },
  u: { n: 'Pháo Quỹ Đạo', k: [[10, { ...F, y: -30, torso: -8, aF: 130, fF: 170 }, { twin: 1, say: 'Khoá mục tiêu.' }], [26, { ...F, y: -30, ...CMD }], [12, { ...F, y: -26, aF: 40, fF: 104 }]] },
  wu: { n: 'Laser Thiên Đỉnh', k: [[12, { ...F, y: -36, head: -14, aF: 164, fF: 186 }, { zenith: 1, say: 'Nhìn lên đi.' }], [26, { ...F, y: -36, head: -10, aF: 160, fF: 184 }], [6, { ...F, y: -22, torso: 16, aF: 50, fF: 40 }], [14, { ...F, y: -26 }]] },
  su: { n: 'Khoá Trọng Lực', k: [[14, { ...F, y: -30, aF: 100, fF: 100 }, { gravity: 1, say: 'Nặng lên.' }], [30, { ...F, y: -34, torso: -6, aF: 160, fF: 180 }], [8, { ...F, y: -18, torso: 18, aF: 40, fF: 30 }], [14, { ...F, y: -26 }]] },
  i: { n: 'Chòm Sao', k: [[14, { ...F, y: -40, torso: -10, aF: 150, fF: 176, aB: -110, fB: -150 }, { constel: 1, dark: 110, say: 'Tất cả đầu pháo, khai hỏa.' }], [70, { ...F, y: -40, ...CMD }], [22, { ...F, y: -28 }]] },
  si: { n: 'Khai Giới: Quỹ Đạo', k: [[2, {}, { compact: 1 }], [10, {}]] },
  dash: { n: 'Phản Trọng Lực', k: [[2, { ...F, y: -22, torso: 24, al: .55 }, { jet: 1 }], [3, { ...F, y: -22, torso: 28, al: .25 }, { warp: 1 }], [5, { ...F, y: -22, torso: 10, al: 1 }]] },
  lose: { n: 'Thua', k: [[14, { torso: -18, head: -14, x: -8, aF: 80, fF: 130, aB: 60, fB: 120 }, { say: 'Mất tín hiệu…' }], [14, { flip: 0, rot: -60, x: -50, y: 40, tL: 20, kL: -10, tR: 40, kR: 10, aB: 80, fB: 110 }], [90, { flip: 0, rot: -90, x: -84, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }]] },
  win: { n: 'Thắng', k: [[16, { ...F, y: -34, aF: 40, fF: 120 }], [90, { ...F, y: -34, torso: -4, head: -5, aF: 46, fF: 150, aB: -14, fB: 6 }, { say: 'Ngắt kết nối.' }], [16, { ...F, y: -24 }]] }
};
