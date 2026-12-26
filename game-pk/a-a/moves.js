// Dáng đánh của A À. Mỗi khung chính: [số khung ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Góc tay tính theo thân: nằm ngang ra trước = 90 - torso. aB, fB: tay gần; aF, fF: tay xa. cam: đồ cầm ở tay xa (1 súng lục, 2 đại pháo vác vai, 3 đao, 4 súng máy).
const CROUCH = { tL: -58, kL: -16, tR: 66, kR: -12 }, WIDE = { tL: -44, kL: -12, tR: 46, kR: 6 }, STEP = { tL: -28, kL: -6, tR: 30, kR: 12 };
const THE = { aB: -30, fB: 20, aF: 34, fF: 104 }, NGAM = { torso: 2, aF: 88, fF: 88, aB: -24, fB: 40, cam: 1, ...STEP }, GO = { torso: -10, head: -8, aF: 150, fF: 168, aB: -26, fB: 10, shout: 1, ...STEP }, LENH = { torso: 8, aF: 82, fF: 82, aB: -30, fB: 26, shout: 1, ...STEP };
const chay = (t, lean) => { const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; }, [tR, kR] = l(a), [tL, kL] = l(a + Math.PI), S = Math.sin(a); return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -8 + S * 38, fB: 56 + S * 30, aF: 8 - S * 36, fF: 72 - S * 28 }; };
const bay = { tL: -10, kL: -62, tR: 58, kR: -12 };
const daChan = (tR, kR, o = {}) => ({ torso: -16, head: 6, tL: -10, kL: -4, tR, kR, fR: 8, aB: -40, fB: 20, aF: 20, fF: 90, ...o });
const hurtSet = () => ({
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 50, fF: 110, x: -8, tL: -30, kL: -4, shout: 1 }], [12, { torso: -13, head: -9, aB: 10, fB: 46, aF: 40, fF: 96, x: -10, shout: 1 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, shout: 1 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12, shout: 1 }], [10, { rot: -88, x: -86, y: 72, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 72, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, blink: 1 }], [34, { rot: -90, x: -88, y: 73, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104, blink: 1 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -30, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, aB: -8, fB: 10, blink: 1 }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 22, aB: -10, fB: 0, blink: 1 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 20, aB: -8, fB: 0, blink: 1 }]] }
});

/* ================= dạng 1: Chiến Sĩ ================= */
const A1 = {
  ...hurtSet(),
  idle: { loop: 1, f: () => ({}) }, run: { loop: 1, f: t => chay(t, 18) },
  jump: { air: 1, k: [[8, { ...bay, aB: -58, fB: -30, torso: 4, aF: 60, fF: 110 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, aB: -66, fB: -44, aF: 76, fF: 120 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, aB: -60, fB: -40, aF: 50, fF: 100 }]] },
  guard: { k: [[1e9, { torso: -6, head: 4, aF: 60, fF: 132, aB: 50, fB: 138, tL: -34, kL: -6, tR: 40, kR: 10 }]] },
  j1: { n: 'Đấm Thẳng', k: [[3, { torso: -6, aF: -20, fF: 70, aB: 30, fB: 96 }], [3, { torso: 16, aF: 72, fF: 76, aB: -30, fB: 40, x: 14, ...STEP }, { hit: [26, 130, 1] }], [5, { torso: 12, aF: 66, fF: 74, aB: -26, fB: 44, x: 14, ...STEP }]] },
  j2: { n: 'Móc Sườn', k: [[3, { torso: -8, aB: -44, fB: 30, aF: 30, fF: 96, x: 6 }], [3, { torso: 22, aB: 34, fB: 82, aF: -24, fF: 30, x: 18, ...STEP }, { hit: [28, 135, 1] }], [5, { torso: 18, aB: 28, fB: 78, aF: -20, fF: 40, x: 18, ...STEP }]] },
  j3: { n: 'Đá Tống', k: [[4, { ...daChan(50, -30), x: 6 }], [4, { ...daChan(88, 86), x: 22 }, { hit: [36, 160, 4] }], [7, { ...daChan(50, -6), x: 22 }]] },
  j4: { n: 'Báng Súng Choáng', k: [[6, { torso: -14, aF: 150, fF: 190, aB: 40, fB: 90, x: 14, cam: 4, ...STEP }], [4, { torso: 28, aF: 44, fF: 50, aB: -30, fB: 10, x: 34, cam: 4, shout: 1, ...WIDE }, { hit: [50, 165, 4, 'stun'], choang: 1 }], [12, { torso: 22, aF: 38, fF: 46, aB: -26, fB: 14, x: 34, cam: 4, ...WIDE }]] },
  jr: { n: 'Súng Lục', k: [[5, { ...NGAM, aF: 70, fF: 96 }], [3, { ...NGAM, torso: -4, aF: 98, fF: 104 }, { ban: 24 }], [8, NGAM]] },
  wj: { n: 'Thượng Cước', air: 1, k: [[4, { torso: 14, ...CROUCH, aF: 0, fF: 40, aB: -20, fB: 20 }], [5, { ...daChan(140, 132), torso: -26, x: 18, tL: -20, kL: -24 }, { upper: [48, 1] }], [16, { ...daChan(96, 60), torso: -14, x: 18, tL: -10, kL: -50 }]] },
  sj: { n: 'Quét Trụ', k: [[5, { torso: 10, ...CROUCH, aB: 20, fB: 70, aF: 40, fF: 90 }], [5, { torso: -22, tL: -30, kL: -100, tR: 82, kR: 84, fR: 4, aB: -50, fB: -10, aF: 10, fF: 60, x: 16 }, { hit: [40, 170, 4, 'down'], quet: 1 }], [12, { torso: -12, tL: -34, kL: -96, tR: 66, kR: 40, aB: -40, fB: 0, aF: 20, fF: 70, x: 16 }]] },
  kj: { n: 'Đạp Xuống', air: 1, k: [[6, { torso: -8, tL: 30, kL: -60, tR: 80, kR: -20, aB: -60, fB: -20, aF: 60, fF: 110 }], [8, { torso: -14, tL: 10, kL: -70, tR: 52, kR: 50, fR: 10, aB: -70, fB: -40, aF: 40, fF: 100, x: 16 }, { hit: [44, 165, 6, 'down'] }], [9, { torso: 6, tR: 40, kR: 10, tL: -18, kL: -40, aB: -50, fB: -10, aF: 30, fF: 90, x: 16 }]] },
  dash: { n: 'Lướt Né', k: [[2, { torso: 24, tL: -30, kL: -70, tR: 50, kR: 10, aB: -60, fB: -40, aF: 20, fF: 70 }], [8, { torso: 34, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -70, fB: -56, aF: 10, fF: 60, al: .85 }, { blink: 1 }], [4, { torso: 8, ...THE }]] },
  win: { n: 'Thắng', k: [[14, { torso: -4, aF: 116, fF: 222, aB: -10, fB: -4 }], [90, { torso: -5, head: -5, aF: 116, fF: 224, aB: -8, fB: -4, laugh: 1 }, { say: 'Nhiệm vụ hoàn thành.' }], [16, {}]] }
};

/* ================= dạng 2: Thống Soái Tối Cao ================= */
const A2 = {
  ...hurtSet(),
  idle: { loop: 1, f: () => ({}) }, run: { loop: 1, f: t => chay(t, 26) },
  jump: A1.jump, guard: A1.guard, wj: { ...A1.wj, n: 'Lôi Cước Thăng Thiên' }, sj: { ...A1.sj, n: 'Lôi Quét' }, kj: { ...A1.kj, n: 'Lôi Đạp' },
  j1: { n: 'Lôi Quyền', k: [[2, { torso: -8, aF: -30, fF: 70, aB: 34, fB: 96 }], [3, { torso: 20, aF: 70, fF: 72, aB: -36, fB: 30, x: 20, ...STEP }, { hit: [28, 160, 1], loi: 1 }], [4, { torso: 16, aF: 66, fF: 72, aB: -30, fB: 36, x: 20, ...STEP }]] },
  j2: { n: 'Lôi Chỏ', k: [[2, { torso: -10, aB: -50, fB: 40, aF: 40, fF: 100, x: 8 }], [3, { torso: 26, aB: 40, fB: 100, aF: -30, fF: 20, x: 26, ...WIDE }, { hit: [30, 160, 1], loi: 1 }], [4, { torso: 22, aB: 34, fB: 94, aF: -24, fF: 26, x: 26, ...WIDE }]] },
  j3: { n: 'Lôi Cước', k: [[3, { ...daChan(56, -40), x: 10 }], [4, { ...daChan(98, 96), torso: -22, x: 28 }, { hit: [38, 190, 4], loi: 2 }], [6, { ...daChan(56, -6), x: 28 }]] },
  j4: { n: 'Lôi Đao Choáng', k: [[6, { torso: -16, aF: 160, fF: 200, aB: 40, fB: 90, x: 18, cam: 3, ...STEP }], [4, { torso: 30, aF: 36, fF: 42, aB: -40, fB: 0, x: 44, cam: 3, shout: 1, ...WIDE }, { hit: [56, 200, 4, 'stun'], choang: 1, loi: 3 }], [11, { torso: 24, aF: 30, fF: 38, aB: -34, fB: 6, x: 44, cam: 3, ...WIDE }]] },
  jr: { n: 'Lôi Đạn', k: [[4, { ...NGAM, aF: 60, fF: 104, cam: 0 }], [3, { ...NGAM, cam: 0, torso: 6 }, { ban: 28 }], [6, { ...NGAM, cam: 0 }]] },
  dash: { n: 'Lôi Bộ', k: [[2, A1.dash.k[0][1]], [8, { ...A1.dash.k[1][1], torso: 42, al: .7 }, { blink: 1 }], [4, { torso: 8 }]] },
  win: { n: 'Thắng', k: [[14, { torso: -6, aF: 60, fF: 120 }], [90, { torso: -8, head: -8, laugh: 1 }, { say: 'Quỳ xuống.' }], [16, {}]] }
};
