// Dữ liệu animation của Apollo. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Góc tay và góc giáo (axA) tính theo thân: nằm ngang ra trước = 90 - torso. Dạng 1 đánh bằng cầu mặt trời, dạng 2 bằng giáo.
const runPose = (t, lean, two) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI), S = Math.sin(a);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -14 + S * 40, fB: 42 + S * 34, ...(two ? { aF: 4 - S * 8, fF: 62 - S * 6, axA: 70 - S * 4 } : { aF: 14 - S * 22, fF: 88 - S * 14 }) }; // tay cầm cầu hay giáo giữ gọn, tay kia đánh ngược pha chân
};
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 }, WIDE = { tL: -46, kL: -14, tR: 48, kR: 6 }, STEP = { tL: -30, kL: -6, tR: 32, kR: 14 };
const hurtSet = sp => ({
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 50, fF: 120, x: -8, tL: -30, kL: -4, shout: 1, ...sp }], [12, { torso: -13, head: -9, aF: 40, fF: 110, x: -10, shout: 1, ...sp }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, shout: 1, ...sp }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12, shout: 1, ...sp }], [10, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, ...sp }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, blink: 1, ...sp }], [34, { rot: -90, x: -88, y: 81, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104, blink: 1, ...sp }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80, ...sp }], [8, { x: -60, torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, blink: 1, ...sp }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, aB: -10, fB: 0, blink: 1, ...sp }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, aB: -8, fB: 0, blink: 1, ...sp }]] }
});

/* ================= dạng 1: Cầu Mặt Trời ================= */
const WIND1 = { torso: -12, aF: -30, fF: 20, aB: 40, fB: 90 }, PUSH = { torso: 18, aF: 70, fF: 74, aB: -40, fB: 10, x: 18, ...STEP }, SLAM = { torso: 26, aF: 40, fF: 34, aB: -40, fB: 0, x: 16, ...CROUCH }, UPB = { torso: -8, head: -8, aF: 164, fF: 172, aB: -30, fB: 20 };
const A1 = {
  ...hurtSet({ ball: 0 }),
  idle: { loop: 1, f: () => ({}) }, run: { loop: 1, f: t => runPose(t, 20) },
  jump: { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, aB: -58, fB: -30, torso: 4, aF: 60, fF: 120 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, aB: -72, fB: -50, aF: 80, fF: 130 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, aB: -96, fB: -110, aF: 50, fF: 110 }]] },
  guard: { k: [[1e9, { torso: -6, head: 4, aF: 62, fF: 128, aB: 50, fB: 140, tL: -34, kL: -6, tR: 40, kR: 10 }]] },
  // J: chơi cầu, mỗi nhịp một kiểu
  j1: { n: 'Dúi Cầu', k: [[2, { torso: -6, aF: 20, fF: 120, aB: 10, fB: 60 }], [3, { ...PUSH, x: 12 }, { hit: [28, 150, 1], sp: 1 }], [5, { ...PUSH, torso: 14, x: 12 }]] },
  j2: { n: 'Vung Cầu', k: [[3, { torso: -10, aF: 120, fF: 150, aB: -20, fB: 30 }], [3, { torso: 22, aF: 50, fF: 50, aB: -50, fB: -10, x: 16, ...STEP }, { hit: [30, 155, 1], sp: 1, arc: [-70, 40] }], [5, { torso: 18, aF: 40, fF: 40, x: 16 }]] },
  j3: { n: 'Tâng Cầu', k: [[4, { torso: -12, tR: -20, kR: -60, aF: 60, fF: 100, aB: -40, fB: 0, ball: 0 }], [4, { torso: -20, tR: 92, kR: 84, fR: 10, tL: -14, kL: -6, aF: 20, fF: 60, aB: -50, fB: -20, x: 20, ball: 0 }, { hit: [36, 175, 3], kickBall: 1 }], [8, { torso: -8, tR: 40, kR: 20, x: 20, ball: 0 }]] },
  j4: { n: 'Úp Rổ', k: [[6, { torso: -10, aF: 160, fF: 170, aB: 60, fB: 120, y: -40, x: 20, tL: 20, kL: -60, tR: 60, kR: -20, laugh: 1 }], [4, { ...SLAM, x: 34 }, { hit: [56, 170, 10, 'launch'], sp: 1, slam: 1 }], [12, { ...SLAM, torso: 20, x: 34 }]] },
  wj: { n: 'Tung Cầu', air: 1, k: [[4, { torso: 14, ...CROUCH, aF: 0, fF: 40, aB: -20, fB: 20 }], [5, { ...UPB, torso: -14, x: 18, tL: 10, kL: -50, tR: 40, kR: -10 }, { upper: [48, 1] }], [16, { ...UPB, x: 18, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  kj: { n: 'Đập Cầu', air: 1, k: [[6, { torso: -14, aF: 170, fF: 190, aB: 60, fB: 100, tL: 20, kL: -60, tR: 50, kR: -40 }], [8, { torso: 30, aF: 40, fF: 34, aB: -60, fB: -30, tL: -10, kL: -60, tR: 40, kR: -20, x: 16 }, { hit: [46, 170, 6, 'down'], sp: 1, arc: [-80, 60] }], [9, { torso: 16, aF: 30, fF: 40, tR: 40, kR: 10, tL: -18, kL: -40, x: 16 }]] },
  // S+J: Bounce Ball, cầu nảy ba lần
  sj: { n: 'Bounce Ball', k: [[7, { torso: -8, aF: 150, fF: 170, aB: 30, fB: 70 }], [4, { ...SLAM, ball: 0 }, { bounce: 1 }], [20, { torso: 16, aF: 40, fF: 70, aB: -20, fB: 40, ball: 0, ...STEP, laugh: 1 }]] },
  // U: Sun Toss, ném thẳng, nảy về tay
  u: { n: 'Sun Toss', k: [[7, { ...WIND1 }, { charge: 7 }], [4, { ...PUSH, ball: 0 }, { toss: 1 }], [18, { ...PUSH, torso: 10, ball: 0 }]] },
  // W+U: Flash Pop, bóp cầu nổ chói rồi lùi một bước
  wu: { n: 'Flash Pop', k: [[8, { torso: 8, aF: 50, fF: 110, aB: 46, fB: 116, ...STEP }, { charge: 8 }], [4, { torso: -6, aF: 74, fF: 84, aB: 60, fB: 80, ball: 0, blink: 1, x: 8 }, { pop: 1 }], [18, { torso: -14, head: 6, aF: 60, fF: 130, aB: -30, fB: 20, ball: 0, laugh: 1, ...STEP }]] },
  // S+U: Eclipse Parry, giơ cầu đỡ đòn; đỡ trúng thì chuyển sang 'sr'
  su: { n: 'Eclipse Parry', k: [[5, { torso: -4, aF: 60, fF: 100, aB: 30, fB: 90, ...STEP }], [30, { torso: -6, head: 2, aF: 78, fF: 92, aB: 40, fB: 110, ...STEP }, { ward: 1 }], [12, {}]] },
  sr: { n: 'Tia Nắng Phản Đòn', k: [[5, { torso: -10, aF: 50, fF: 120, aB: 30, fB: 80, ...STEP, laugh: 1 }], [5, { ...PUSH, laugh: 1 }, { beam: 1 }], [14, { ...PUSH, torso: 12, laugh: 1 }]] },
  // I (1 vạch): Solar Flare
  i: { n: 'Solar Flare', k: [[16, { torso: -16, head: -14, aF: 120, fF: 150, aB: 100, fB: 140, laugh: 1 }, { say: 'HA HA HA!', charge: 16, flare: 1 }], [56, { ...UPB, laugh: 1, ...STEP }], [14, {}]] },
  dash: { n: 'Lướt Nắng', k: [[2, { torso: 24, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60 }], [8, { torso: 32, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, aF: 10, fF: 60, al: .85 }, { blink: 1 }], [4, { torso: 8 }]] },
  win: { n: 'Thắng', k: [[14, { ...UPB }], [90, { torso: -10, head: -10, aF: 40, fF: 128, aB: 20, fB: 110, laugh: 1 }, { say: 'Ha ha! Sáng rồi, dậy thôi!' }], [16, {}]] }
};

/* ================= dạng 2: Giáo Thần Mặt Trời ================= */
const DRAW = { torso: -8, aF: -10, fF: 84, axA: 98, aB: 20, fB: 60, ...STEP }, LUNGE = { torso: 24, aF: 62, fF: 66, axA: 66, aB: -40, fB: -10, x: 32, ...WIDE }, OVER = { torso: -12, aF: 160, fF: 178, axA: 170, aB: 60, fB: 110 }, CUTD = { torso: 24, aF: 54, fF: 50, axA: 46, aB: -40, fB: 0, x: 22, ...WIDE }, THROW0 = { torso: -18, head: 6, aF: 150, fF: 190, axA: 112, aB: 60, fB: 80, ...WIDE }, THROW1 = { torso: 26, aF: 66, fF: 62, aB: -60, fB: -30, x: 20, ...WIDE, sp: 0 };
const A2 = {
  ...hurtSet({}),
  idle: { loop: 1, f: () => ({}) }, run: { loop: 1, f: t => { const s = Math.sin(t / 16), c = Math.sin(t / 16 - .9); return { torso: 20 + s * 1.5, head: -10, y: -34 - s * 4, tL: -34 + c * 3, kL: -60 + s * 3, tR: 14 + c * 2, kR: -30 + s * 3, fL: 34, fR: 26, aF: 6 + s * 2, fF: 62 + c * 2, axA: 72 - s * 2, aB: -24 - c * 4, fB: 24 - s * 4 }; } }, // thần mặt trời: lướt trên quầng nắng, giáo chĩa tới trước
  jump: { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, aB: -58, fB: -30, torso: 4, aF: 30, fF: 80, axA: 130 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, aB: -72, fB: -50, axA: 120 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, aB: -96, fB: -110, axA: 100 }]] },
  guard: { k: [[1e9, { torso: -4, head: 2, aF: 50, fF: 84, axA: 172, aB: 34, fB: 84, tL: -34, kL: -6, tR: 40, kR: 10 }]] }, // giáo dựng đứng chắn trước người, hai tay giữ
  j1: { n: 'Đâm Giáo', c: 1, k: [[3, DRAW], [3, { ...LUNGE, x: 20 }, { hit: [28, 200, 1], sp: 1 }], [6, { ...LUNGE, torso: 18, x: 20 }]] },
  j2: { n: 'Quét Ngang', k: [[3, { torso: -10, aF: 100, fF: 140, axA: 180, aB: 10, fB: 50 }], [4, { ...CUTD, x: 16 }, { hit: [32, 190, 2], sp: 1 }], [6, { ...CUTD, axA: 30, x: 16 }]] },
  j3: { n: 'Xoay Đốc Giáo', k: [[4, { torso: -6, aF: 40, fF: 90, axA: 200, aB: 20, fB: 70, x: 10 }], [6, { torso: 14, aF: 70, fF: 80, axA: 430, aB: -30, fB: 20, x: 20, ...STEP }, { hit: [36, 180, 3], sp: 1 }], [7, { torso: 10, aF: 60, fF: 70, axA: 440, x: 20 }]] },
  j4: { n: 'Đột Kích Rạng Đông', k: [[6, { ...DRAW, torso: 10, ...CROUCH }], [5, { ...LUNGE, torso: 30, x: 60 }, { hit: [60, 220, 11, 'launch'], sp: 1, ray: 1 }], [13, { ...LUNGE, x: 60 }]] },
  sj: { n: 'Quét Trụ', k: [[5, { torso: 14, ...CROUCH, aF: 60, fF: 120, axA: 150, aB: 20, fB: 60 }], [5, { torso: 26, ...CROUCH, aF: 40, fF: 46, axA: 62, aB: -50, fB: -20, x: 16 }, { hit: [42, 200, 5, 'down'], sp: 1, sweep: 1 }], [12, { torso: 22, ...CROUCH, aF: 44, fF: 50, axA: 70, x: 16 }]] },
  wj: { n: 'Bình Minh Thăng', air: 1, k: [[4, { torso: 16, ...CROUCH, aF: 10, fF: 40, axA: 20 }], [6, { torso: -14, aF: 158, fF: 170, axA: 176, aB: -30, fB: 0, x: 18, tL: 10, kL: -50, tR: 40, kR: -10 }, { upper: [52, 1], sp: 1 }], [16, { torso: -8, aF: 150, fF: 166, axA: 180, x: 18, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  kj: { n: 'Bổ Giáo', air: 1, k: [[6, { ...OVER, tL: 20, kL: -60, tR: 50, kR: -40 }], [8, { torso: 30, aF: 44, fF: 38, axA: 30, aB: -60, fB: -30, tL: -10, kL: -60, tR: 40, kR: -20, x: 16 }, { hit: [52, 190, 7, 'down'], sp: 1 }], [9, { torso: 20, aF: 34, fF: 40, axA: 40, tR: 40, kR: 10, tL: -18, kL: -40, x: 16 }]] },
  // U: Piercing Ray, đâm thẳng một đường dài, xuyên giáp
  u: { n: 'Piercing Ray', k: [[9, { ...DRAW, torso: 2, ...WIDE, x: -10 }, { charge: 9 }], [5, { ...LUNGE, x: 44, shout: 1 }, { pierce: 1 }], [16, { ...LUNGE, torso: 18, x: 44 }]] },
  // S+U: Dawn Dash, hoá tia sáng lướt xuyên qua đối thủ, chém ngược
  su: { n: 'Dawn Dash', k: [[6, { ...DRAW, torso: 20, ...CROUCH }, { charge: 6 }], [9, { ...LUNGE, al: 0 }, { dawn: 1 }], [4, { torso: -10, aF: 90, fF: 140, axA: 190, aB: 20, fB: 50, ...STEP }, { turn: 1 }], [5, { ...CUTD, x: 14, shout: 1 }, { back: 1, sp: 1 }], [13, { ...CUTD, axA: 34, x: 14 }]] },
  // W+U: Helios Strike, nhảy lên phóng giáo xuống như sao băng
  wu: { n: 'Helios Strike', air: 1, k: [[6, { torso: 14, ...CROUCH, aF: 20, fF: 50, axA: 100 }, { leap: 1 }], [12, { ...THROW0, axA: 70, tL: 20, kL: -60, tR: 50, kR: -40, shout: 1 }], [5, { ...THROW1, torso: 34, aF: 40, fF: 34, tL: 0, kL: -60, tR: 40, kR: -30 }, { helios: 1 }], [26, { ...THROW1, torso: 12, aF: 40, fF: 70, tL: -18, kL: -34, tR: 32, kR: 12 }], [8, {}]] },
  // I (1 vạch): Sunspear Throw, ném xuyên thấu rồi triệu hồi
  i: { n: 'Sunspear Throw', k: [[12, THROW0, { say: 'Xuyên!', charge: 12 }], [5, { ...THROW1, shout: 1 }, { spear: 1 }], [22, { ...THROW1, torso: 16 }], [8, { torso: -6, aF: 90, fF: 100, aB: -40, fB: 0, sp: 0, ...STEP }, { recall: 1 }], [12, { torso: -10, aF: 80, fF: 110, axA: 150, aB: -40, fB: 0, ...STEP }]] },
  si: { n: 'Sunrise Execution', k: [[2, {}, { ultStart: 1 }], [10, {}]] },
  dash: { n: 'Lướt Rạng Đông', k: [[2, { torso: 28, ...CROUCH, axA: 60 }], [8, { torso: 40, head: -20, tL: -58, kL: -76, tR: 60, kR: 20, aF: 30, fF: 46, axA: 48, aB: -80, fB: -70, al: .8 }, { blink: 1 }], [4, { torso: 10 }]] },
  win: { n: 'Thắng', k: [[14, { ...OVER }], [90, { torso: -4, head: -6, aF: 40, fF: 80, axA: 176, aB: -40, fB: 30 }, { say: 'Mặt trời lên thì bóng tối phải quỳ.' }], [16, {}]] }
};

/* ảnh mẫu cầm giáo tay sau, cung tay trước: các dáng trên viết theo tay trước nên đổi hai tay cho nhau, tay cầm cung giữ gần thân */
{ const swap = p => { const q = { ...p }; if (p.aF !== undefined || p.fF !== undefined) { q.aB = p.aF ?? 40; if (q.aB > 36 && q.aB < 104) q.aB -= 22; q.fB = Math.max(q.aB, p.fF ?? 70); } else { delete q.aB; delete q.fB; }
    if (p.aB !== undefined || p.fB !== undefined) { q.aF = 2 + (p.aB ?? 0) * .4; q.fF = 34 + (p.fB ?? 0) * .35; } else { delete q.aF; delete q.fF; } return q; };
  for (const n in A2) { const m = A2[n]; if (m.f) { const f = m.f; m.f = t => swap(f(t)); } else if (m.k) m.k = m.k.map(k => [k[0], swap(k[1]), ...k.slice(2)]); }
  A2.win.k[1][1] = { head: -6 }; }
