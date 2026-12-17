// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]. Kiểu đối kháng Naruto vs Bleach: đòn tay gọn, ra nhanh, nối combo dễ.
// Dạng 1 cân bằng, chưa lộ hết sức; dạng 2 đánh nặng hơn, tầm xa hơn.
const runPose = (t, lean) => {
  const a = t / 5.4, l = q => { const h = 10 + 42 * Math.sin(q); return [h, h - 20 - 50 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -40 + Math.sin(a) * 10, fB: -30, aF: -30 - Math.sin(a) * 10, fF: -20, fist: 1 }; // chạy kiểu ninja: người đổ trước, tay quặt sau
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4, fist: 0 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10, fist: 0 }]] },
  stun: { n: 'Choáng', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1, fist: 0 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6, fist: 0 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1, fist: 0 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, fist: 0 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, fist: 0 }], [34, { rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -6, head: 4, aF: 70, fF: 160, aB: 50, fB: 150, tL: -30, kL: -2, tR: 40, kR: 14 }]] };
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
const JAB = { torso: 14, aF: 92, fF: 90, x: 14 }, CROSS = { torso: 20, aF: 96, fF: 94, aB: -30, fB: 20, x: 22, tL: -30, kL: -6, tR: 30, kR: 16 };
const HOOK0 = { torso: -10, aF: 40, fF: 150 }, HOOK1 = { torso: 22, aF: 100, fF: 160, x: 24 };
const UPPER0 = { torso: 10, ...CROUCH, aF: 10, fF: 150 }, UPPER1 = { torso: -10, aF: 170, fF: 180, x: 18, tL: -20, kL: 0, tR: 30, kR: 10 };
const CAST = { torso: 8, aF: 90, fF: 90, palm: 1, aB: -40, fB: 10 }; // đẩy bàn tay ra phóng chưởng
const RAISE = { torso: -4, head: -10, aF: 170, fF: 175, palm: 1, aB: 150, fB: 160 }; // hai tay giơ cao gọi phép

const A1 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 24); return { torso: 4 + s, head: -2 + s, aF: 30 + s * 2, fF: 96 + s * 3, aB: -6 - s, fB: 40, tL: -16, kL: 4, tR: 18, kR: 12 - s }; } },
  run: { loop: 1, f: t => runPose(t, 22) },
  j1: { n: 'Đấm Thẳng', k: [[2, { torso: -4, aF: 30, fF: 110 }], [3, { ...JAB }, { hit: [30, 150, 1], leak: 1 }], [5, { ...JAB, torso: 10 }]] },
  j2: { n: 'Đấm Chéo', k: [[2, { torso: -6, aF: 20, fF: 120, aB: 60, fB: 100 }], [3, { ...CROSS }, { hit: [32, 160, 1], leak: 1 }], [5, { ...CROSS, torso: 14 }]] },
  j3: { n: 'Móc Hắc Khí', k: [[3, { ...HOOK0, x: 18 }], [3, { ...HOOK1 }, { hit: [36, 165, 2], leak: 2 }], [6, { ...HOOK1, torso: 12 }]] },
  j4: { n: 'Đá Xoáy', k: [[4, { torso: -10, tR: 30, kR: -40, aF: -30, fF: 0, aB: -40, fB: -20, x: 24 }], [4, { torso: -26, tR: 100, kR: 92, fR: 10, tL: -16, kL: -6, aF: -50, fF: -20, aB: -60, fB: -40, x: 36 }, { hit: [52, 180, 6, 'launch'], streak: 1, leak: 3 }], [9, { torso: -8, tR: 40, kR: 20, x: 36 }]] },
  sj: { n: 'Quét Chân', k: [[5, { torso: 24, ...CROUCH, aF: -40, fF: -10 }], [5, { torso: 30, tL: -70, kL: -30, tR: 96, kR: 90, fR: 10, aF: 60, fF: 70, x: 20 }, { hit: [44, 185, 4, 'down'], sweep: 1 }], [10, { torso: 22, ...CROUCH, x: 18 }]] },
  kj: { n: 'Gối Từ Trên Không', air: 1, k: [[7, { torso: -6, tL: 10, kL: -70, tR: 60, kR: -40, aF: 60, fF: 130, aB: -40, fB: 10 }], [10, { torso: -22, tR: 76, kR: 66, fR: 20, tL: -20, kL: -70, aF: -10, fF: 30, aB: -90, fB: -70, x: 22 }, { hit: [50, 160, 6, 'down'], leak: 3 }], [9, { torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 22 }]] },
  // Skill 1: lao tới đấm, hắc khí bùng ở nắm tay
  u: { n: 'Ám Quyền', k: [[6, { torso: 24, aF: -30, fF: 40, aB: -50, fB: -20, x: 30, tL: -40, kL: -30, tR: 50, kR: 10 }, { dashIn: 90 }], [4, { ...CROSS, x: 44, torso: 26 }, { fistBurst: [62, 1] }], [14, { ...CROSS, x: 44, torso: 18 }]] },
  // Skill 2: búng ngón tay phóng mũi hắc tiễn nhỏ, bay nhanh
  wu: { n: 'Hắc Tiễn', k: [[8, { ...CAST, aF: 40, fF: 60, torso: -6 }], [4, { ...CAST }, { shot: { dmg: 48, sp: 11, r: 9, kind: 0, kb: 6 } }], [14, { ...CAST, torso: 4 }]] },
  // Skill 3: tan vào bóng, hiện ra sau lưng địch thúc khuỷu tay
  su: { n: 'Bóng Lùi', k: [[4, { torso: 18, ...CROUCH, al: .4 }, { behind: 70, smoke: 1 }], [4, { torso: -6, aF: 60, fF: 150 }], [4, { torso: 24, aF: 110, fF: 160, x: 14 }, { hit: [58, 160, 10, 'launch', 1], leak: 2 }], [12, { torso: 10, x: 14 }]] },
  i: { n: 'Liên Quyền Hắc Khí', k: [[8, { torso: -8, aF: 30, fF: 120 }, { say: 'Hừ.', focus: 1 }],
    ...[0, 1, 2, 3, 4, 5].map(i => [4, i % 2 ? { ...CROSS, x: 22 } : { ...JAB, x: 22 }, { jab: [18, 0] }]),
    [6, { ...UPPER0, x: 22 }], [5, { ...UPPER1, x: 30 }, { jab: [60, 1] }], [18, { ...UPPER1, x: 30, torso: -4 }]] },
  // vẽ ấn chú dưới chân địch: chậm một nhịp rồi trói choáng
  wi: { n: 'Hắc Ấn', k: [[10, { ...CAST, aF: 20, fF: 30, palm: 1, torso: 14, ...CROUCH }], [6, { torso: 20, aF: 60, fF: 60, palm: 1, ...CROUCH }, { seal: 1 }], [30, { torso: 16, aF: 56, fF: 56, palm: 1, ...CROUCH }]] },
  dash: { n: 'Thuấn Bộ', k: [[2, { torso: 22, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: -40, fF: -20 }], [8, { torso: 30, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: -50, fF: -20, al: .7 }, { blink: 1 }], [4, { torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, sad: 1, fist: 0 }, { say: '…' }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0, sad: 1 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0, sad: 1 }]] },
  win: { n: 'Thắng', k: [[14, { aF: 130, fF: 200, palm: 1, head: -4 }], [90, { aF: 140, fF: 205, palm: 1, head: -6 }, { say: 'Còn chưa tới đâu.' }], [16, {}]] }
};

/* ---------- dạng 2: Hắc Vương Mặt Nạ. Đứng thẳng uy nghi, áo choàng bay, đòn nặng và xa ---------- */
const A2 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 34); return { ...LORD, head: 2 + s, aF: 10 + s * 2, aB: 4 - s, y: s * 1.5 }; } },
  run: { loop: 1, f: t => ({ ...runPose(t, 14), wind: .6 }) },
  j1: { n: 'Thiết Quyền', k: [[2, { torso: -4, aF: 30, fF: 110 }], [3, { ...JAB, x: 16 }, { hit: [36, 170, 2], leak: 2 }], [5, { ...JAB, torso: 10, x: 16 }]] },
  j2: { n: 'Thiết Quyền Chéo', k: [[2, { torso: -6, aF: 20, fF: 120, aB: 60, fB: 100 }], [3, { ...CROSS, x: 24 }, { hit: [38, 175, 2], leak: 2 }], [5, { ...CROSS, torso: 14 }]] },
  j3: { n: 'Chưởng Hắc Lôi', k: [[3, { ...CAST, aF: 40, fF: 60 }], [3, { ...CAST, x: 20 }, { hit: [42, 200, 4], zap: 1 }], [7, { ...CAST, x: 20 }]] },
  j4: { n: 'Thiết Cước', k: [[4, { torso: -10, tR: 30, kR: -40, aF: -30, fF: 0, x: 24, wind: .5 }], [4, { torso: -26, tR: 100, kR: 92, fR: 10, tL: -16, kL: -6, aF: -50, fF: -20, x: 36, wind: 1 }, { hit: [62, 200, 8, 'launch'], streak: 1, leak: 3 }], [10, { torso: -8, tR: 40, kR: 20, x: 36 }]] },
  sj: { n: 'Hắc Ảnh Quét', k: [[5, { torso: 24, ...CROUCH }], [5, { torso: 30, tL: -70, kL: -30, tR: 96, kR: 90, fR: 10, x: 20, wind: 1 }, { hit: [52, 210, 4, 'down'], sweep: 1, leak: 3 }], [10, { torso: 22, ...CROUCH, x: 18 }]] },
  kj: { n: 'Thiên Giáng', air: 1, k: [[7, { torso: -6, tL: 10, kL: -70, tR: 60, kR: -40, wind: 1 }], [10, { torso: -22, tR: 76, kR: 66, fR: 20, tL: -20, kL: -70, x: 22 }, { hit: [60, 170, 6, 'down'], leak: 3 }], [9, { torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 22 }]] },
  // Skill 1: Lướt Bóng Tối: tan thành khói đen, xuyên qua người địch chém một vệt hắc khí rồi hiện ra phía sau
  u: { n: 'Lướt Bóng Tối', k: [[6, { torso: 26, ...CROUCH, aF: -20, fF: 10, wind: 1 }], [10, { torso: 30, al: .15, wind: 1 }, { shadowDash: 1 }], [6, { torso: 18, aF: 110, fF: 120, wind: .8 }], [14, { ...LORD }]] },
  // Skill 2: Chưởng Cầu Năng Lượng: nén cầu đen đặc Kirby dots giữa hai bàn tay rồi đẩy ra, bay chậm, nổ to
  wu: { n: 'Hắc Cầu', k: [[18, { ...CAST, aF: 70, fF: 40, torso: -8 }, { charge: 18 }], [4, { ...CAST, torso: 14, x: 8 }, { shot: { dmg: 88, sp: 6.5, r: 22, kind: 'launch', kb: 12, big: 1 } }], [16, { ...CAST, torso: 10, x: 8 }]] },
  // Skill 3: Cột Sáng Hủy Diệt: vẽ ấn dưới chân địch, cột sáng xanh lẫn cầu đen phụt lên trời
  su: { n: 'Cột Sáng Hủy Diệt', k: [[10, { ...RAISE, torso: -2 }, { pillar: 1 }], [30, { ...RAISE, torso: -6, head: -14 }], [12, { ...LORD }]] },
  i: { n: 'Hắc Lôi Bạo', k: [[14, { ...RAISE, wind: 1 }, { say: 'Quỳ xuống.', dark: 30 }], [6, { torso: 4, aF: 60, fF: 60, aB: -60, fB: -60, palm: 1, wind: 1 }, { storm: 0 }], [6, {}, { storm: 1 }], [6, {}, { storm: 2 }], [22, { ...LORD }]] },
  si: { n: 'Hắc Quang Diệt Thế', k: [[2, {}, { ultStart: 1 }], [10, {}]] },
  dash: { n: 'Hắc Ảnh Bộ', k: [[2, { torso: 22, tL: -30, kL: -70, tR: 50, kR: 10, wind: 1 }], [8, { torso: 26, head: -10, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, al: .35, wind: 1 }, { blink: 1, smoke: 1 }], [4, { torso: 6 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, glow: .3 }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0, glow: .1 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0, glow: 0 }]] },
  win: { n: 'Thắng', k: [[14, { ...LORD }], [90, { ...LORD, aF: 60, fF: 90, palm: 1, head: -4, wind: .5 }, { say: 'Ngươi chưa đủ tư cách.' }], [16, { ...LORD }]] }
};
