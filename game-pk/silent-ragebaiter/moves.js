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
  su: { n: 'Chạy Vòng Tròn & Phủi Bụi', k: [[4, { torso: 18, ...CROUCH, al: .6 }, { behind: 60, blink: 1 }], [10, { torso: 6, aF: 110, fF: 160, palm: 1 }, { pat: [6, 0] }], [8, { torso: 10, aF: 100, fF: 120, palm: 1 }, { pat: [8, 1] }], [8, { torso: 20, tL: -40, kL: -30, tR: 50, kR: 10, aF: -30, fF: 0, smug: 1 }, { flee: 150 }], [8, { smug: 1 }]] },
  i: { n: 'Cấu Rỉa Liên Hoàn', k: [[10, { torso: -10, aF: -20, fF: 30, smug: 1 }, { say: 'Từ từ thôi…', focus: 1 }],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [4, i % 2 ? { ...SLAP1, x: 20, torso: 20 } : { torso: 14, aF: 88, fF: 92, point: 1, x: 20 }, { jab: [10, 0] }]),
    [6, { ...SLAP0, x: 20 }], [5, { ...SLAP1, x: 34 }, { jab: [36, 1], slap: 1 }], [18, { ...SHRUG, x: 34 }]] },
  wi: { n: 'Cười Mỉm', k: [[10, { ...SHRUG }], [44, { ...SHRUG, head: 10 }, { smug: 1 }], [8, {}]] },
  dash: { n: 'Lẹt Xẹt', k: [[2, { torso: 18, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: 40, fF: 92 }], [8, { torso: 26, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: 46, fF: 90 }, { blink: 1 }], [4, { torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40 }, { say: 'Ờ.' }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0 }]] },
  win: { n: 'Thắng', k: [[14, { ...GLASS }], [90, { aF: 160, fF: 185, palm: 1, smug: 1, head: -4 }, { say: 'GG. EZ.' }], [16, {}]] }
};

/* ---------- dạng 2: Cay Thật Rồi. Đứng gồng như ảnh mẫu, lúc ra đòn thì nắm chặt hai tay, nghiến răng ---------- */
const POCKET = { aF: 26, fF: 112, aB: -34, fB: 58, shut: 1 };
const A2 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: () => ({}) },
  run: { loop: 1, f: t => ({ ...runPose(t, 20), aB: -20 + Math.sin(t / 4.8) * 34, fB: 66 + Math.sin(t / 4.8) * 26, aF: 8 - Math.sin(t / 4.8) * 34, fF: 92 - Math.sin(t / 4.8) * 26, shut: 1 }) },
  dodge: { n: 'Đánh Vào Không Khí', k: [[4, { ...POCKET, torso: -26, head: -8, x: -26, tL: -40, kL: -10, tR: 20, kR: 30 }], [10, { ...POCKET, torso: -18, x: -30 }], [6, { ...POCKET, x: -30 }]] },
  j1: { n: 'Tát Cháy Má', k: [[3, { ...SLAP0 }], [3, { ...SLAP1 }, { hit: [18, 160, 1], slap: 1 }], [6, { ...SLAP1, torso: 10 }]] },
  j2: { n: 'Búng Trán', k: [[2, { torso: -6, aF: 60, fF: 140 }], [3, { torso: 14, aF: 100, fF: 120, x: 16, point: 2 }, { hit: [18, 160, 1] }], [6, { torso: 10, aF: 96, fF: 116, x: 16 }]] },
  j3: { n: 'Vỗ Vai', k: [[3, { torso: -4, aF: 120, fF: 170, palm: 1, x: 16 }], [3, { torso: 18, aF: 110, fF: 100, palm: 1, x: 24 }, { hit: [22, 165, 2], slap: 1 }], [6, { torso: 10, x: 24 }]] },
  j4: { n: 'Đạp Cay Cú', k: [[4, { ...POCKET, torso: -10, tR: 30, kR: -40, x: 24 }], [4, { ...POCKET, torso: -24, tR: 96, kR: 86, fR: 10, tL: -16, kL: -6, x: 36 }, { hit: [34, 180, 8, 'launch'], streak: 1 }], [10, { ...POCKET, torso: -8, tR: 40, kR: 20, x: 36 }]] },
  sj: { n: 'Quét Chân', k: [[5, { ...POCKET, torso: 24, ...CROUCH }], [5, { ...POCKET, torso: 30, tL: -70, kL: -30, tR: 96, kR: 90, fR: 10, x: 20 }, { hit: [34, 185, 4, 'down'], sweep: 1 }], [10, { ...POCKET, torso: 22, ...CROUCH, x: 18 }]] },
  kj: { n: 'Dẫm Mặt', air: 1, k: [[7, { ...POCKET, torso: -6, tL: 10, kL: -70, tR: 60, kR: -40 }], [10, { ...POCKET, torso: -22, tR: 76, kR: 66, fR: 20, tL: -20, kL: -70, x: 22 }, { hit: [38, 160, 6, 'down'] }], [9, { ...POCKET, torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 22 }]] },
  // Skill 1: cởi dép quất liên hoàn 5 nhát, nhát cuối đánh rơi mặt địch xuống đất rồi xỏ dép lại
  u: { n: 'Cầm Dép Vỗ Má', k: [[8, { torso: 20, aF: 20, fF: -40, tR: 60, kR: -60, fR: 40, barefoot: 1 }, { say: 'Bạch.' }], [4, { torso: 10, aF: 96, fF: 170, slip: 1, barefoot: 1, x: 10 }, { dashIn: 60 }],
    ...[0, 1, 2, 3].map(i => [5, i % 2 ? { torso: -8, aF: 112, fF: 176, slip: 1, barefoot: 1, x: 30 } : { torso: 18, aF: 84, fF: 62, slip: 1, barefoot: 1, x: 30 }, { whack: [16, 0] }]),
    [6, { torso: -12, aF: 160, fF: 200, slip: 1, barefoot: 1, x: 30 }], [5, { torso: 34, aF: 70, fF: 20, slip: 1, barefoot: 1, x: 40, ...CROUCH }, { whack: [44, 1] }], [16, { torso: 14, aF: 30, fF: -10, tR: 40, kR: -40, x: 40 }]] },
  // Skill 2: giơ một ngón tay ra cản: dính đòn trong 0,55s đầu thì phản lại 120% sát thương và đẩy văng đập tường; hụt thì đứng hở sườn
  wu: { n: 'Đổi Vai Trò', k: [[6, { ...POCKET, aF: 110, fF: 150, point: 1, head: -4 }, { counter: 34 }], [44, { aB: -4, fB: 20, aF: 112, fF: 152, point: 1, head: -2, lid: 1 }], [8, {}]] },
  pc: { n: 'Có vậy thôi à?', k: [[4, { aF: 120, fF: 150, point: 1, torso: -4 }], [24, { aF: 116, fF: 148, point: 1, head: 4, smug: 1 }], [10, {}]] },
  su: { n: 'Phủi Bụi', k: [[4, { torso: 18, ...CROUCH, al: .6 }, { behind: 60, blink: 1 }], [9, { torso: 6, aF: 110, fF: 160, palm: 1 }, { pat: [14, 0] }], [7, { torso: 10, aF: 100, fF: 120, palm: 1 }, { pat: [16, 0] }], [7, { torso: 24, aF: 96, fF: 92, palm: 1, x: 16 }, { pat: [34, 2] }], [10, { ...POCKET, smug: 1 }]] },
  i: { n: 'Phì Khói', k: [[14, { ...POCKET, aF: 40, fF: 150, aB: 20, fB: 130, head: 12, torso: 16 }, { say: 'Haizz…', dark: 40 }], [6, { aF: 34, fF: 104, aB: -46, fB: 262, head: -12, torso: -12 }, { sigh: 1 }], [26, { head: -6, torso: -5 }]] },
  si: { n: 'Phá Phá Phá', k: [[2, {}, { compact: 1 }], [10, {}]] },
  dash: { n: 'Lẹt Xẹt', k: [[2, { ...POCKET, torso: 18, tL: -30, kL: -70, tR: 50, kR: 10 }], [8, { ...POCKET, torso: 22, head: -10, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40 }, { blink: 1 }], [4, { ...POCKET, torso: 6 }]] },
  lose: A1.lose,
  win: { n: 'Thắng', k: [[14, { ...POCKET }], [90, { head: -6, torso: -5 }, { say: 'Có vậy thôi à?' }], [16, {}]] }
};
