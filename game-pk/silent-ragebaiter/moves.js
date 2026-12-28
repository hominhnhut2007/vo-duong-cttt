// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]. Dạng 1 đánh nhẹ, ra đòn nhanh; dạng 2 đánh chắc hơn.
const runPose = (t, lean) => { // lê dép lẹt xẹt: bước ngắn, nhanh
  const a = t / 4.8, l = q => { const h = 8 + 36 * Math.sin(q); return [h, h - 18 - 44 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 3, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -6 + Math.sin(a) * 28, fB: 46 + Math.sin(a) * 24, aF: 0 - Math.sin(a) * 26, fF: 50 - Math.sin(a) * 30 }; // tay thả lỏng, đánh ngược pha với chân
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10 }]] },
  stun: { n: 'Ngơ Ngác', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }], [34, { rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [10, { rot: -14, x: -80, y: 60, torso: 20, tL: 88, kL: 4, tR: 100, kR: 16, aB: -30, fB: -14, aF: 40, fF: 96 }], [8, { x: -70, torso: 34, tL: 60, kL: -56, tR: 84, kR: -24, aB: -6, fB: 50, aF: 40, fF: 96 }], [8, { x: -60, torso: 12 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -6, head: 4, aF: 70, fF: 160, aB: 50, fB: 150, tL: -30, kL: -2, tR: 40, kR: 14 }]] };
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
const GLASS = { aF: 150, fF: 215, point: 1 }; // ngón tay đẩy gọng kính
const SHRUG = { torso: -2, head: 6, aF: 26, fF: 118, aB: -26, fB: -118, palm: 1, smug: 1 }; // nhún vai, cười mỉm
const SLAP0 = { torso: -10, aF: 104, fF: 176, palm: 1 }, SLAP1 = { torso: 16, aF: 96, fF: 70, palm: 1, x: 14 };

const A1 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: () => ({}) }, // đứng yên dán nguyên ảnh mẫu, nhịp thở do shared/motion.js lo
  run: { loop: 1, f: t => runPose(t, 14) },
  j1: { n: 'Chọc Vai', k: [[2, { torso: -4, aF: 20, fF: 60 }], [3, { torso: 12, aF: 86, fF: 90, x: 12, point: 1 }, { hit: [14, 155, 1], tilt: 3 }], [5, { torso: 10, aF: 80, fF: 94, x: 12, point: 1 }]] },
  j2: { n: 'Búng Trán', k: [[2, { torso: -6, aF: 60, fF: 140 }], [3, { torso: 14, aF: 100, fF: 120, x: 16, point: 2 }, { hit: [14, 160, 1], tilt: 3 }], [5, { torso: 10, aF: 96, fF: 116, x: 16 }]] },
  j3: { n: 'Vỗ Má', k: [[3, { ...SLAP0, x: 16 }], [3, { ...SLAP1, x: 22 }, { hit: [16, 165, 2], slap: 1, tilt: 3 }], [6, { ...SLAP1, torso: 10, x: 22 }]] },
  j4: { n: 'Đạp Dép', k: [[4, { torso: -10, tR: 30, kR: -40, aF: -30, fF: 0, aB: -40, fB: -20, x: 22 }], [4, { torso: -24, tR: 96, kR: 86, fR: 10, tL: -16, kL: -6, aF: -50, fF: -20, aB: -60, fB: -40, x: 34 }, { hit: [24, 175, 6, 'launch'], streak: 1, tilt: 4 }], [9, { torso: -8, tR: 40, kR: 20, x: 34 }]] },
  sj: { n: 'Lướt Dép Quét', k: [[5, { torso: 24, ...CROUCH, aF: -40, fF: -10 }], [5, { torso: 30, tL: -70, kL: -30, tR: 96, kR: 90, fR: 10, aF: 60, fF: 70, x: 20 }, { hit: [26, 185, 4, 'down'], sweep: 1, tilt: 4 }], [10, { torso: 22, ...CROUCH, x: 18 }]] },
  kj: { n: 'Dép Từ Trên Trời', air: 1, k: [[7, { torso: -6, tL: 10, kL: -70, tR: 60, kR: -40, aF: 60, fF: 130, aB: -40, fB: 10 }], [10, { torso: -22, tR: 76, kR: 66, fR: 20, tL: -20, kL: -70, aF: -10, fF: 30, aB: -90, fB: -70, x: 22 }, { hit: [30, 160, 6, 'down'], tilt: 4 }], [9, { torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 22 }]] },
  // Skill 1: chạy tới giả vờ đấm, khựng lại nhún vai cười mỉm. Địch lỡ tay né hoặc ra đòn trong lúc đó thì Ngơ Ngác
  u: { n: 'Nhấp Nhả Cửa Cái', k: [[6, { torso: 20, aF: -30, fF: 10, aB: -50, fB: -20, x: 40, tL: -40, kL: -30, tR: 50, kR: 10 }, { dashIn: 70 }], [5, { torso: 22, aF: 80, fF: 84, x: 56 }], [4, { torso: 4, aF: 60, fF: 100, x: 56 }, { feint: 1 }], [28, { ...SHRUG, x: 56 }], [6, { x: 56 }]] },
  // Skill 2: đẩy gọng kính, tròng kính loé sáng vào mắt địch: gần như không mất máu nhưng chói mắt, ngắt chiêu đang gồng
  wu: { n: 'Đẩy Kính Lóe Sáng', k: [[8, { ...GLASS, torso: -4, head: -6 }], [4, { ...GLASS, torso: -6, head: -10, glint: 1 }, { glint: 1 }], [16, { ...GLASS, torso: -4, head: -8, glint: .5 }], [8, {}]] },
  // Skill 3: lướt dép ra sau lưng địch, phủi bụi trên vai, vỗ nhẹ một cái rồi chạy mất
  su: { n: 'Chạy Vòng Tròn & Phủi Bụi', k: [[9, { torso: 18, ...CROUCH, al: .6 }, { behind: 60, blink: 1 }], [10, { torso: 6, aF: 110, fF: 160, palm: 1 }, { pat: [6, 0] }], [8, { torso: 10, aF: 100, fF: 120, palm: 1 }, { pat: [8, 1] }], [8, { torso: 20, tL: -40, kL: -30, tR: 50, kR: 10, aF: -30, fF: 0, smug: 1 }, { flee: 150 }], [8, { smug: 1 }]] },
  i: { n: 'Cấu Rỉa Liên Hoàn', k: [[10, { torso: -10, aF: -20, fF: 30, smug: 1 }, { say: 'Từ từ thôi…', focus: 1 }],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [4, i % 2 ? { ...SLAP1, x: 20, torso: 20 } : { torso: 14, aF: 88, fF: 92, point: 1, x: 20 }, { jab: [10, 0] }]),
    [6, { ...SLAP0, x: 20 }], [5, { ...SLAP1, x: 34 }, { jab: [36, 1], slap: 1 }], [18, { ...SHRUG, x: 34 }]] },
  wi: { n: 'Cười Mỉm', k: [[10, { ...SHRUG }], [44, { ...SHRUG, head: 10 }, { smug: 1 }], [8, {}]] },
  dash: { n: 'Lẹt Xẹt', k: [[2, { torso: 18, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: 40, fF: 92 }], [8, { torso: 26, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: 46, fF: 90 }, { blink: 1 }], [4, { torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40 }, { say: 'Ờ.' }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0 }]] },
  win: { n: 'Thắng', k: [[14, { ...GLASS }], [90, { aF: 160, fF: 185, palm: 1, smug: 1, head: -4 }, { say: 'GG. EZ.' }], [16, {}]] }
};

/* ---------- dạng 2: Cay Thật Rồi. Bộ võ mới: quyền, gối, cước, dậm đất, biến ra sau lưng, nắm đấm quỷ. Không chữ, chỉ có đòn ----------
 * Mỗi đòn: lấy đà ngược chiều, vung quá tầm một nhịp, ghì lại rồi mới thu. */
const POCKET = { aF: 40, fF: 128, aB: -26, fB: 62, shut: 1 }; // thủ: nắm chặt hai tay, nghiến răng
const LOW2 = { tL: -58, kL: -26, tR: 66, kR: -10 }; // trung bình tấn thấp
const PUNCHF = { torso: 20, head: -6, aF: 70, fF: 72, aB: -52, fB: 44, tL: -50, kL: -34, tR: 46, kR: 4 }, PUNCHB = { torso: 28, head: -10, aB: 60, fB: 62, aF: -34, fF: 78, tL: -54, kL: -36, tR: 50, kR: 2 };
const FLEX = { aF: 74, fF: 176, aB: 52, fB: 168, torso: 14, head: 10, ...LOW2, shut: 1 }; // hai tay bắt chéo trước mặt
const A2 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: () => ({}) },
  run: { loop: 1, f: t => ({ ...runPose(t, 24), aB: -20 + Math.sin(t / 4.8) * 34, fB: 66 + Math.sin(t / 4.8) * 26, aF: 8 - Math.sin(t / 4.8) * 34, fF: 92 - Math.sin(t / 4.8) * 26, shut: 1 }) },
  dodge: { n: 'Ảnh Tàn', k: [[4, { ...POCKET, torso: -28, head: -8, x: -26, tL: -44, kL: -12, tR: 20, kR: 30, al: .5 }, { ghost: 1 }], [6, { ...POCKET, torso: -18, x: -30 }], [3, { ...POCKET, x: -30 }]] }, // lách xong là đánh trả được ngay
  j1: { n: 'Trực Quyền', k: [[3, { torso: -12, head: 4, aF: -30, fF: 78, aB: -6, fB: 238, x: -3, shut: 1 }], [5, { ...PUNCHF, aB: -40, fB: 226, x: 18 }, { at: 2, tr: 'F', hit: [18, 165, 1] }], [7, { ...PUNCHF, aB: -30, fB: 232, torso: 12, aF: 52, fF: 84, x: 16 }]] },
  j2: { n: 'Hậu Quyền', k: [[3, { torso: -10, aB: -66, fB: 26, aF: 50, fF: 122, x: 10, shut: 1 }], [5, { ...PUNCHB, x: 30 }, { at: 2, tr: 'B', hit: [18, 168, 1] }], [7, { ...PUNCHB, torso: 18, aB: 44, fB: 72, x: 28 }]] },
  j3: { n: 'Gối Phá Giáp', k: [[4, { torso: 16, aF: 84, fF: 128, aB: 70, fB: 120, tL: -30, kL: -30, tR: 6, kR: -44, x: 22, shut: 1 }], [6, { torso: -14, head: 6, y: -12, aF: 12, fF: 96, aB: -36, fB: 54, tR: 108, kR: -8, tL: -8, kL: -20, x: 42, shut: 1 }, { at: 3, tr: 'K', hit: [22, 165, 2] }], [7, { torso: -4, y: -4, tR: 74, kR: -20, tL: -14, kL: -20, aF: 18, fF: 102, x: 42, shut: 1 }]] },
  j4: { n: 'Cước Xoáy', k: [[5, { torso: 26, head: 10, aF: -46, fF: 34, aB: 56, fB: 118, ...LOW2, tR: 30, kR: -40, x: 24, shut: 1 }], [8, { torso: -30, head: 12, aF: -62, fF: -14, aB: 40, fB: 84, tR: 104, kR: 98, tL: -14, kL: -4, x: 44, shut: 1 }, { at: 3, tr: 'R', hit: [34, 185, 8, 'launch'], streak: 1 }], [6, { torso: -16, aF: -10, fF: 60, aB: 6, fB: 74, tR: 84, kR: 26, tL: -18, kL: -10, x: 44, shut: 1 }], [7, { ...POCKET, torso: 0, tR: 50, kR: 0, tL: -34, kL: -16, x: 44 }]] },
  sj: { n: 'Tảo Địa', k: [[5, { torso: 26, ...LOW2, tR: 20, kR: -30, aF: 56, fF: 110, aB: -50, fB: 26, shut: 1 }], [7, { torso: 36, tL: -72, kL: -30, tR: 98, kR: 92, aF: -30, fF: 40, aB: 66, fB: 96, x: 24, shut: 1 }, { at: 3, tr: 'R', hit: [34, 190, 4, 'down'], sweep: 1 }], [7, { torso: 28, tL: -66, kL: -28, tR: 84, kR: 50, aF: 0, fF: 70, aB: 30, fB: 84, x: 23, shut: 1 }], [7, { ...POCKET, torso: 12, ...LOW2, x: 20 }]] },
  kj: { n: 'Giáng Gót', air: 1, k: [[6, { torso: -24, tL: -4, kL: -60, tR: 146, kR: 140, aF: -40, fF: 10, aB: -70, fB: -20, shut: 1 }], [11, { torso: 24, tR: 42, kR: 34, tL: -30, kL: -84, aF: 60, fF: 100, aB: -70, fB: -20, x: 24, shut: 1 }, { at: 3, tr: 'R', hit: [38, 165, 6, 'down'] }], [9, { ...POCKET, torso: 6, tR: 40, kR: 10, tL: -18, kL: -40, x: 24 }]] },
  // U: lao vào, tám quyền liên hồi, ghì tay ra sau rồi một quyền đấm văng
  u: { n: 'Mưa Đấm', k: [[6, { torso: 26, ...POCKET, tL: -58, kL: -60, tR: 62, kR: 10, x: 8 }, { dashIn: 100, ghost: 1 }],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [4, i % 2 ? { ...PUNCHB, torso: 24, aF: 16, fF: 108, ...LOW2, x: 26 } : { ...PUNCHF, torso: 16, aB: -30, fB: 66, ...LOW2, x: 24 }, { at: 3, tr: i % 2 ? 'B' : 'F', rain: 8 }]),
    [10, { torso: -26, head: 12, aF: -80, fF: 10, aB: 62, fB: 104, ...LOW2, x: 16, shut: 1 }, { charge: 1 }], [7, { ...PUNCHF, torso: 32, aF: 60, fF: 62, x: 48 }, { at: 3, tr: 'F', finish: 44 }], [10, { ...PUNCHF, torso: 26, aF: 60, fF: 66, x: 48 }], [8, { ...POCKET, torso: 6, x: 48 }]] },
  // W+U: dậm chân, cột lửa mọc dần tới tận chân địch, bắt được cả địch đang nhảy
  wu: { n: 'Địa Chấn', k: [[9, { torso: -14, head: -6, tR: 112, kR: 10, tL: -10, kL: -6, aF: 118, fF: 170, aB: 92, fB: 160, shut: 1 }, { charge: 1 }], [7, { torso: 32, head: 12, ...LOW2, aF: 30, fF: 40, aB: -6, fB: 14, x: 8, shut: 1 }, { at: 3, tr: 'F', quake: 56 }], [18, { torso: 26, head: 6, ...LOW2, aF: 34, fF: 50, aB: -10, fB: 20, x: 8, shut: 1 }], [9, { ...POCKET, torso: 6, x: 8 }]] },
  // S+U: biến ra sau lưng, đá tung lên, hiện trên đầu rồi bổ gót xuống
  su: { n: 'Quỷ Ảnh Song Cước', k: [[4, { ...POCKET, torso: 24, ...LOW2, al: .25 }, { ghost: 1, behind: 58, blink: 1 }], [4, { torso: 28, ...LOW2, tR: 20, kR: -30, aF: -20, fF: 40, aB: 40, fB: 90, shut: 1 }], [8, { torso: -40, head: 20, tR: 146, kR: 148, tL: -6, kL: -2, aF: -56, fF: -6, aB: 10, fB: 60, x: 10, shut: 1 }, { at: 3, tr: 'R', hit: [16, 170, 0, 'launch', 1], streak: 1 }], [3, { torso: -40, tR: 140, kR: 140, tL: -6, kL: -2, aF: -50, fF: 0, aB: 10, fB: 60, al: 0, x: 10 }, { above: 1 }],
    [7, { air: 1, torso: -26, tL: -4, kL: -70, tR: 152, kR: 146, aF: -50, fF: 0, aB: -70, fB: -20, shut: 1 }], [7, { air: 1, torso: 28, tR: 34, kR: 26, tL: -30, kL: -90, aF: 66, fF: 108, aB: -70, fB: -20, shut: 1 }, { at: 3, tr: 'R', spike: 48 }], [13, { torso: 30, ...LOW2, aF: 20, fF: 64, aB: -36, fB: 20, shut: 1 }], [8, { ...POCKET, torso: 4 }]] },
  // I: kéo tay ra sau, nắm đấm quỷ bằng lửa bay hết sân, cuốn địch theo rồi nổ
  i: { n: 'Quỷ Quyền', k: [[18, { torso: -32, head: 16, aF: -84, fF: 8, aB: 68, fB: 100, ...LOW2, x: -8, shut: 1 }, { charge: 2, dark: 34 }], [7, { ...PUNCHF, torso: 34, aF: 58, fF: 60, x: 26 }, { at: 3, tr: 'F', giant: 1 }], [18, { ...PUNCHF, torso: 28, aF: 60, fF: 64, x: 26 }], [9, { ...POCKET, torso: 4, x: 20 }]] },
  // W+I: gồng. Dính đòn trong 0,55 giây đầu thì nổ trả 120%; gồng trọn thì mở thêm hai cổng
  wi: { n: 'Gồng', k: [[6, { ...FLEX }, { counter: 34, charge: 1 }], [30, { ...FLEX, torso: 16 }], [12, { head: -10, torso: -8 }, { gate: 2, roar: 1 }]] },
  pc: { n: 'Nổ Trả', k: [[4, { ...FLEX }], [20, { head: -12, torso: -12, aF: 30, fF: 96, aB: -44, fB: 262 }], [8, {}]] },
  si: { n: 'Bát Môn', k: [[2, {}, { compact: 1 }], [10, {}]] },
  dash: { n: 'Lướt Lửa', k: [[3, { ...POCKET, torso: 22, tL: -30, kL: -70, tR: 50, kR: 10 }, { ghost: 1 }], [8, { ...POCKET, torso: 34, head: -14, aF: -50, fF: -20, aB: -70, fB: -40, tL: -62, kL: -84, tR: 64, kR: 20 }, { blink: 1 }], [7, { ...POCKET, torso: 6 }]] },
  lose: { ...A1.lose, k: A1.lose.k.map(([n, p]) => [n, p]) },
  win: { n: 'Thắng', k: [[10, { ...FLEX }], [94, { head: -8, torso: -6 }, { roar: 1 }], [16, {}]] }
};
