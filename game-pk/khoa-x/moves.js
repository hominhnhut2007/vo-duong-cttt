// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// KhoaX: dạng 1 học sinh đánh tay gọn như Naruto vs Bleach, dark magic xanh lá–đen rò rỉ và chấm Kirby; dạng 2 Doctor Doom hắc ám (lướt bóng tối, chưởng cầu, cột sáng, beam quét màn).
// BASE là bộ khung tay không dùng chung, A1/A2 thay toàn bộ chiêu.
const runPose = (t, lean) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -14 + Math.sin(a) * 40, fB: 42 + Math.sin(a) * 34, aF: 8 - Math.sin(a) * 40, fF: 72 - Math.sin(a) * 34, fist: 1 }; // chạy: hai tay đánh ngược pha với chân, khuỷu gập khi đưa tới, mở khi đưa lui
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -38, fist: 0, sa: -120 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10, fist: 0, sa: -120 }]] },
  stun: { n: 'Choáng', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1, fist: 0 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6, fist: 0 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1, fist: 0 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, fist: 0 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, fist: 0 }], [34, { rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [8, { rot: -40, x: -80, y: 40, torso: 20, tL: 74, kL: -10, tR: 84, kR: -4, aB: 60, fB: 80, aF: 40, fF: 90 }], [4, { rot: 0, x: -72, y: 18, torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, aB: -30, fB: -30, aF: 30, fF: 80 }], [6, { rot: 0, x: -70, y: 18, torso: 26, tL: -62, kL: -20, tR: 68, kR: -14, aB: -30, fB: -30, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -6, head: 4, aF: 70, fF: 160, aB: 50, fB: 150, tL: -22, kL: -34, tR: 34, kR: 10, sa: -70 }]] };
const CROUCH = { tL: -38, kL: -60, tR: 66, kR: -8 }; // thế thấp: đùi sau lùi, gối trước chùng; hai chân cùng chạm đất
// góc tay cộng thêm độ nghiêng thân khi vẽ: đấm thẳng phải trừ phần nghiêng đó thì nắm đấm mới đi ngang
const JAB = { torso: 14, aF: 76, fF: 78, x: 14 }, CROSS = { torso: 20, aF: 70, fF: 72, aB: -30, fB: 20, x: 22, tL: -22, kL: -34, tR: 30, kR: 6 };
const HOOK0 = { torso: -10, aF: 40, fF: 150 }, HOOK1 = { torso: 22, aF: 66, fF: 92, x: 24 };
const UPPER0 = { torso: 10, ...CROUCH, aF: 10, fF: 150 }, UPPER1 = { torso: -10, aF: 170, fF: 180, x: 18, tL: -20, kL: 0, tR: 30, kR: 10 };
const KICK = { torso: -24, tR: 96, kR: 92, fR: 10, tL: -16, kL: -6, aF: -40, fF: 20, aB: -50, fB: -20 }; // đá ngang thẳng chân
const RAISE = { torso: -4, head: -10, aF: 170, fF: 175, aB: 150, fB: 160 };
// dáng kiếm dạng 2
const SW_UP = { torso: -8, aF: 160, fF: 170, aB: -30, fB: 20, sa: -60 }; // giơ kiếm sau vai
const SW_OUT = { torso: 18, aF: 92, fF: 86, aB: -40, fB: 10, x: 24, sa: 0, tL: -30, kL: -6, tR: 34, kR: 18 }; // chém ngang, lưỡi chỉ thẳng trước
const SW_LOW = { torso: 20, aF: 50, fF: 40, aB: -30, fB: 10, x: 16, sa: 70 }; // kiếm thấp sau nhát chém xuống

const BASE = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 14); return { torso: 6 + s, head: -2 + s * .5, aF: 48 + s * 2, fF: 100 + s * 3, aB: -38 - s * 2, fB: -20 + s * 2, tL: -10, kL: -12 + s, tR: 20, kR: 6 - s, y: Math.abs(s) * 1.5 }; } }, // nhún nhảy như võ sĩ
  run: { loop: 1, f: t => runPose(t, 24) },
  // Đánh thường J: móc trái, móc phải, đá quét, đấm thẳng xung kích
  j1: { n: 'Đấm Móc', k: [[2, { ...HOOK0 }], [3, { ...HOOK1, x: 14 }, { hit: [30, 150, 1], gust: 1 }], [5, { ...HOOK1, torso: 14, x: 14 }]] },
  j2: { n: 'Móc Ngược', k: [[2, { torso: -6, aF: 20, fF: 120, aB: 60, fB: 100 }], [3, { ...CROSS, aF: 82, fF: 112 }, { hit: [32, 160, 1], gust: 1 }], [5, { ...CROSS, torso: 14 }]] },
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
  win: { n: 'Thắng', k: [[14, { ...JAB }], [90, { torso: 0, aF: 150, fF: 175, head: -8, aB: -10, fB: 30 }, { say: 'Mới khởi động thôi.' }], [16, {}]] }

};
const named = (o, names) => { const r = { ...o }; for (const k in names) r[k] = { ...o[k], n: names[k] }; return r; };
// thêm sự kiện chấm Kirby vào cú trúng của một chiêu có sẵn
const dotted = (m, n = 1) => ({ ...m, k: m.k.map(f => f[2] && f[2].hit ? [f[0], f[1], { ...f[2], dots: n }] : f) });
const PALM = { torso: 10, aF: 92, fF: 48, aB: -10, fB: 30, x: 18 }, CAST = { torso: -6, head: -4, aF: 118, fF: 96, aB: 104, fB: 90 }, RAISE2 = { torso: -8, head: -8, aF: 165, fF: 175, aB: 150, fB: 170 };
const SLASH = { torso: 24, aF: 100, fF: 60, aB: -30, fB: 20, x: 22 };

/* dạng 1 đứng tấn rộng như ảnh mẫu: thay góc chân của bộ khung chung cho hợp. Khung hình, đòn trúng, sát thương giữ nguyên. */
const STEP1 = { tL: -46, kL: -16, tR: 42, kR: 4 }, LOW1 = { tL: -54, kL: 6, tR: 60, kR: 2 }; // chùng gối dồn tới; hạ tấn thấp
const same = (q, o) => Object.keys(o).every(k => q[k] === o[k]);
function legs1(q) { // dáng của bộ khung chung -> dáng dạng 1
  if (q.aF === KICK.aF && q.fF === KICK.fF && q.tR === KICK.tR) q = { ...q, aF: 46, fF: 128 }; // đá: tay trước co lên thủ, không che mặt
  if (same(q, CROUCH)) return { ...q, ...LOW1 };
  if (q.tL === undefined && q.tR === undefined) return q;
  if (q.tL === CROSS.tL && q.kL === CROSS.kL) return { ...q, ...STEP1 };
  if (q.tL === -38 && q.kL === -60) return { ...q, ...LOW1, tR: q.tR, kR: q.kR }; // CROUCH nhưng chân trước đang giậm
  return { ...q, flip: 0 }; // đá, nhảy, lướt, ngã: hai bàn chân cùng hướng
}
const stance1 = o => { const r = {}; for (const n in o) r[n] = o[n].k ? { ...o[n], k: o[n].k.map(f => [f[0], legs1(f[1]), ...f.slice(2)]) } : o[n]; return r; };
/* ---------- dạng 1: học sinh bình thường, cân bằng, chưa bộc lộ hết sức ---------- */
const A1 = stance1({
  ...named(BASE, { j1: 'Đấm Thẳng', j2: 'Móc Phải', j3: 'Đá Quét', j4: 'Trực Quyền Rò Hắc Khí', sj: 'Đạp Chấn Hắc Khí', wj: 'Thượng Quyền', kj: 'Cước Trên Không', u: 'Tia Dark Magic', wu: 'Ảnh Bộ Liên Kích', su: 'Hút Hắc Khí', i: 'Liên Hoàn Hắc Quyền', dash: 'Lướt Bóng' }),
  idle: { loop: 1, f: t => { const w = o => Math.sin(t / 14 - o) > .2 ? 1 : 0; return { by: w(0), hy: w(.7) - w(0), hd: w(.4) - w(0) }; } }, // đứng nguyên ảnh mẫu, nhún bằng cách hạ thân, tay, đầu đúng 1 pixel
  run: { loop: 1, f: t => ({ ...runPose(t, 20), flip: 0 }) },
  guard: { k: [[1e9, { torso: -5, head: 4, aF: 72, fF: 158, aB: 40, fB: 138, ...STEP1 }]] },
  hit: { ...HURT.hit, k: [[4, { torso: -18, head: -14, aB: -60, fB: -20, aF: 60, fF: 130, x: -8, blink: 1 }], [12, { torso: -12, head: -9, aB: -50, fB: -24, aF: 48, fF: 116, x: -10, blink: 1 }]] },
  j1: { ...dotted(BASE.j1), n: 'Đấm Thẳng' }, j2: { ...dotted(BASE.j2), n: 'Móc Phải' }, j3: { ...dotted(BASE.j3), n: 'Đá Quét' },
  // xa: bắn tia dark magic nhỏ
  jr: { n: 'Tia Hắc Khí Nhỏ', k: [[5, { torso: -6, aF: 20, fF: 110, aB: 40, fB: 90 }], [4, { ...CROSS, x: 14 }, { wave: { dmg: 30, sp: 12, reach: 420, kb: 3 }, dots: 1 }], [10, { ...CROSS, x: 14, torso: 14 }]] },
  u: { n: 'Tia Dark Magic', k: [[6, { torso: -8, aF: 20, fF: 110, aB: 40, fB: 90 }, { dots: 1 }], [4, { ...CROSS, x: 18 }, { wave: { dmg: 46, sp: 13, reach: 340, kb: 6 }, dots: 2 }], [14, { ...CROSS, x: 18, torso: 14 }]] },
  // W+I: Bão Chấm Kirby, hàng trăm chấm li ti nổ quanh người, hất địch áp sát
  wi: { n: 'Bão Chấm Kirby', k: [[10, { ...RAISE, torso: -8 }, { say: 'Nổ…', charge: 10 }], [6, { torso: 14, aF: 80, fF: 80, aB: 80, fB: 80 }, { dotburst: [54, 190] }], [20, { torso: 8, aF: 60, fF: 70, aB: 60, fB: 70 }]] },
  lose: BASE.lose,
  win: { n: 'Thắng', k: [[14, { ...JAB }], [90, { torso: 0, aF: 80, fF: 60, head: -6, aB: -10, fB: 30 }, { say: 'Mới khởi động thôi.', dots: 3 }], [16, {}]] }
});

/* ---------- dạng 2: Doctor Doom hắc ám, lơ lửng, uy lực và tầm xa hơn ---------- */
const A2 = {
  ...named(BASE, { wj: 'Thăng Thiên Chưởng', dash: 'Bóng Tối Bước' }),
  idle: { loop: 1, f: t => { const s = Math.sin(t / 22); return { ...GOD, torso: 2 + s * .6, y: -18 - s * 3, aF: 24 + s * 3, fF: 70 + s * 4, kL: -18 + s * 2, kR: -10 - s * 2 }; } },
  run: { loop: 1, f: t => { const s = Math.sin(t / 9), c = Math.sin(t / 9 - .9); return { ...GOD, torso: 14 + s * 2, y: -16 - Math.sin(t / 6) * 2, aF: 32 + s * 9, fF: 84 + c * 13, aB: -34 - s * 9, fB: 30 - c * 13, tL: 36 + s * 8, kL: -32 + c * 11, tR: -12 - s * 8, kR: -44 - c * 11 }; } }, // lướt: tay chân đong đưa trễ theo thân
  j1: { n: 'Chưởng Tối', k: [[3, { torso: -8, aF: 60, fF: 150 }], [4, { ...PALM }, { hit: [36, 175, 2], gust: 2, dots: 2 }], [7, { ...PALM, torso: 14 }]] },
  j2: { n: 'Vuốt Tối', k: [[3, { torso: -10, aF: 30, fF: 140, aB: 70, fB: 100 }], [4, { ...SLASH }, { hit: [38, 180, 2], gust: 2, dots: 2 }], [7, { ...SLASH, torso: 16 }]] },
  j3: { n: 'Cước Bóng Tối', k: [[4, { torso: -12, tR: 40, kR: -40, aF: 40, fF: 120 }], [4, { ...KICK, x: 28 }, { hit: [44, 190, 3, 'stun'], streak: 1, gust: 3, dots: 2 }], [8, { torso: -8, tR: 40, kR: 20, x: 28 }]] },
  j4: { n: 'Chưởng Xung Kích', k: [[6, { ...CAST, torso: -14 }, { charge: 6 }], [4, { ...PALM, aB: 92, fB: 50, x: 30, torso: 22 }, { shock: [62, 1], dots: 3 }], [12, { ...PALM, x: 30, torso: 16 }]] },
  jr: { n: 'Cầu Tối', k: [[5, { ...CAST }, { dots: 1 }], [4, { ...PALM }, { ball: [40, 12, 1] }], [10, { ...PALM, torso: 12 }]] },
  sj: { n: 'Đất Nứt Giáng', k: [[6, { torso: -20, y: -44, aF: 80, fF: 90, aB: 70, fB: 90 }], [4, { torso: 26, ...CROUCH, aF: 20, fF: 40, aB: 20, fB: 40, x: 20 }, { stomp: 1, dots: 3 }], [14, { torso: 18, ...CROUCH, x: 20 }]] },
  kj: { n: 'Giáng Bóng Tối', air: 1, k: [[5, { torso: -8, tL: 10, kL: -70, tR: 60, kR: -40, ...CAST }], [8, { ...KICK, tL: -20, kL: -70, x: 20 }, { hit: [52, 185, 6, 'down'], gust: 3, dots: 3 }], [8, { torso: -8, tR: 40, kR: 10, tL: -18, kL: -40, x: 20 }]] },
  // U: chưởng cầu năng lượng lớn bay thẳng
  u: { n: 'Chưởng Cầu Năng Lượng', k: [[8, { ...CAST, torso: -12 }, { charge: 8, dots: 2 }], [4, { ...PALM, aB: 96, fB: 60, x: 22, torso: 20 }, { ball: [64, 11, 1] }], [14, { ...PALM, x: 22, torso: 14 }]] },
  // W+U: Cột Sáng Hủy Diệt, giáng xuống chân địch sau một nhịp báo trước
  wu: { n: 'Cột Sáng Hủy Diệt', k: [[10, { ...RAISE2 }, { charge: 10, dots: 3 }], [8, { ...RAISE2, torso: -14 }, { pillar: [86] }], [30, { ...CAST, torso: 4 }]] },
  // S+U: Lướt Bóng Tối, hoá bóng xuyên qua địch
  su: { n: 'Lướt Bóng Tối', k: [[4, { torso: 24, ...CROUCH, aF: -30, fF: 30, aB: -40, fB: 30 }, { dots: 2 }], [5, { torso: 34, aF: -60, fF: 20, aB: -60, fB: 20, al: .4, x: 30 }, { shade: [380, 58] }], [12, { torso: 8, aF: 40, fF: 80, x: 10 }]] },
  // I (1 vạch): Mưa Cầu Hắc Ám, ba quả cầu toả quạt
  i: { n: 'Mưa Cầu Hắc Ám', k: [[10, { ...RAISE2 }, { say: 'Quỳ xuống.', charge: 10, dots: 3 }], [6, { ...CAST, torso: 8 }, { ball: [44, 10, 3] }], [8, { ...CAST }], [6, { ...CAST, torso: 12 }, { ball: [44, 12, 3] }], [14, { ...PALM }]] },
  // S+I (3 vạch): Tia Hủy Diệt Quét Màn (đại tất sát)
  si: { n: 'Tia Beam Quét Màn', k: [[2, {}, { ultStart: 'si' }], [10, {}]] },
  lose: BASE.lose,
  win: { n: 'Thắng', k: [[14, { ...CAST }], [90, { ...GOD, torso: 0, aF: 150, fF: 170, aB: 140, fB: 170, head: -8, glow: 1 }, { say: 'Quyền lực là tất cả.', dots: 4 }], [16, {}]] }
};
const A3 = A2;
