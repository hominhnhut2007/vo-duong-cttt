// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// KhoaX: dạng 1 học sinh đánh tay gọn như Naruto vs Bleach, dark magic xanh lá–đen rò rỉ và chấm Kirby; dạng 2 Vũ Trụ (lưỡi trăng, hố đen, hồi máu, đại tất sát Diệt Thế Tinh Vân).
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
  sj: { n: 'Đạp Chấn', k: [[6, { torso: -20, y: -34, tR: 104, kR: 52, fR: -10, tL: -10, kL: -60, aF: 60, fF: 120, aB: -60, fB: -20, x: 16 }], [4, { torso: 24, ...CROUCH, tR: 60, kR: 10, aF: -20, fF: 20, aB: -50, fB: -30, x: 26 }, { stomp: 1 }], [14, { torso: 18, ...CROUCH, x: 26 }]] },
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
const HEAL = [10, 60]; // Hố Đen Hồi Sinh: mỗi lần tung hồi ngẫu nhiên trong khoảng này, trên thanh 1000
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

/* ---------- dạng 2: Vũ Trụ, lơ lửng, vung tay thành lưỡi trăng; đổi nửa máu lấy sức mạnh nên có chiêu hồi máu ----------
 * Mỗi đòn: lấy đà ngược hướng, vung (chạm ở khung đầu của đoạn hai), trôi theo đà rồi thu. Khớp đi bằng lò xo nên không khựng giữa các đoạn. */
const FLY = { tL: -34, kL: -62, tR: 34, kR: -8, fL: 40, fR: 16 }, BACK2 = { tL: 12, kL: -28, tR: 36, kR: -18, fL: 20, fR: 20 }, SINK = { hov: 0, y: 0, tL: -46, kL: -58, tR: 62, kR: -4, fL: 0, fR: 0 }; // lao tới; ngả ra sau; quỳ thấp chạm đất
const A2 = {
  ...HURT, jump: { air: 1, k: [[8, { ...FLY, aF: 40, fF: 80, aB: -50, fB: -20, torso: 6 }], [18, { tL: 10, kL: -62, tR: 44, kR: -30, fL: 40, fR: 30, aF: 54, fF: 92, aB: -66, fB: -34, cp: .4 }], [14, { tL: -14, kL: -40, tR: 24, kR: -8, aF: 66, fF: 96, aB: -82, fB: -58, cp: .7 }]] },
  guard: { loop: 1, f: t => ({ torso: -5 + Math.sin(t / 16), head: 6, aF: 58, fF: 154 + Math.sin(t / 16) * 2, aB: 34, fB: 134 - Math.sin(t / 16) * 2, tL: -14, kL: -44, tR: 32, kR: -8, fL: 30, fR: 20 }) },
  idle: { loop: 1, f: t => { const s = Math.sin(t / 26), c = Math.sin(t / 26 - .9), d = Math.sin(t / 26 - 1.7); return { torso: 3 + s, head: c, y: -34 - s * 5, aF: 28 + c * 3, fF: 92 + d * 5, aB: -26 - c * 3, fB: -6 - d * 4, tL: -8 + c * 2, kL: -20 + d * 4, tR: 20 + c * 1.5, kR: -26 - d * 4 }; } },
  run: { loop: 1, f: t => { const s = Math.sin(t / 10), c = Math.sin(t / 10 - .9); return { torso: 30 + s * 1.6, head: -15, y: -32 - s * 3, aF: -26 + s * 4, fF: -2 + c * 6, aB: -58 - s * 4, fB: -40 - c * 5, tL: -24 + s * 5, kL: -66 + c * 6, tR: 8 - s * 5, kR: -42 - c * 6, fL: 48, fR: 42 }; } },
  j1: { n: 'Trăng Lưỡi Liềm', k: [[4, { torso: -13, head: 5, aF: 128, fF: 158, aB: 16, fB: 60, x: -6, fist: 0, ...BACK2 }], [4, { torso: 20, head: -8, aF: 62, fF: 74, aB: -50, fB: -22, x: 24, fist: 0, ...FLY }, { hit: [36, 175, 2], claw: 1 }], [7, { torso: 15, head: -4, aF: 30, fF: 52, aB: -40, fB: -14, x: 24, fist: 0, ...FLY }]] },
  j2: { n: 'Trăng Ngược', k: [[3, { torso: 24, head: -10, aF: -30, fF: 6, aB: -14, fB: 46, x: 16, fist: 0, ...FLY }], [4, { torso: -3, head: -4, aF: 100, fF: 108, aB: -54, fB: -26, x: 28, fist: 0, tL: 0, kL: -44, tR: 38, kR: -6, fL: 30, fR: 10 }, { hit: [38, 180, 2], claw: 2 }], [7, { torso: -9, head: 0, aF: 128, fF: 144, aB: -46, fB: -16, x: 28, fist: 0, tL: 4, kL: -40, tR: 34, kR: -12, fL: 30, fR: 10 }]] },
  j3: { n: 'Toàn Nguyệt Cước', k: [[4, { torso: 12, tR: 70, kR: -26, tL: -8, kL: -26, aF: 50, fF: 118, aB: -30, fB: 14, x: 12 }], [4, { torso: -25, head: 12, tR: 98, kR: 94, fR: -14, tL: -10, kL: -22, aF: -30, fF: 16, aB: -56, fB: -30, x: 32, cp: .5 }, { hit: [44, 190, 3, 'stun'], claw: 3 }], [8, { torso: -9, tR: 50, kR: 6, tL: -8, kL: -34, aF: 12, fF: 62, aB: -38, fB: -10, x: 32, cp: .25 }]] },
  j4: { n: 'Tinh Quyền', k: [[6, { torso: -17, head: 6, aF: -26, fF: 48, aB: 40, fB: 100, x: 6, ...BACK2, cp: .3 }, { charge: 6 }], [4, { torso: 27, head: -14, aF: 68, fF: 71, aB: -40, fB: 6, x: 38, ...FLY, cp: .5 }, { shock: [62, 1] }], [12, { torso: 19, head: -9, aF: 64, fF: 76, aB: -34, fB: 10, x: 38, ...FLY, cp: .2 }]] },
  jr: { n: 'Lưỡi Trăng Nhỏ', k: [[5, { torso: -10, head: 4, aF: 126, fF: 160, aB: -16, fB: 30, fist: 0, ...BACK2 }], [4, { torso: 16, head: -6, aF: 72, fF: 80, aB: -44, fB: -18, x: 14, fist: 0, tL: -26, kL: -52, tR: 32, kR: -6 }, { moon: [40, 24, -8] }], [10, { torso: 10, aF: 48, fF: 70, aB: -36, fB: -12, x: 14, fist: 0, tL: -18, kL: -44, tR: 28, kR: -10 }]] },
  wj: { n: 'Thăng Nguyệt', air: 1, k: [[4, { torso: 22, head: -6, aF: -16, fF: 24, aB: -40, fB: 0, x: 8, fist: 0, tL: -20, kL: -70, tR: 60, kR: -30 }], [5, { torso: -14, head: -10, aF: 132, fF: 156, aB: -50, fB: -24, x: 24, fist: 0, tL: -10, kL: -52, tR: 34, kR: -30, cp: .3 }, { upper: [50, 1] }], [16, { torso: -8, head: -6, aF: 142, fF: 168, aB: -44, fB: -14, x: 24, fist: 0, tL: 2, kL: -54, tR: 42, kR: -24, cp: .6 }]] },
  sj: { n: 'Vẫn Tinh Quyền', k: [[6, { torso: -14, head: 10, y: -84, aF: 136, fF: 160, aB: 128, fB: 150, tL: 20, kL: -66, tR: 62, kR: -40, cp: .8 }], [4, { ...SINK, torso: 32, head: -6, aF: 30, fF: 20, aB: 6, fB: 4, x: 20, cp: .6 }, { stomp: 1 }], [14, { ...SINK, torso: 26, head: -4, aF: 28, fF: 22, aB: 0, fB: 0, x: 20 }]] },
  kj: { n: 'Giáng Nguyệt', air: 1, k: [[5, { torso: -16, head: 8, aF: 138, fF: 164, aB: 40, fB: 90, fist: 0, tL: 10, kL: -70, tR: 52, kR: -40 }], [8, { torso: 32, head: -14, aF: 40, fF: 44, aB: -60, fB: -40, fist: 0, tL: -40, kL: -78, tR: -6, kR: -52, x: 20, cp: .7 }, { hit: [52, 185, 6, 'down'], claw: 4 }], [8, { torso: 20, head: -8, aF: 14, fF: 30, aB: -50, fB: -20, fist: 0, tL: -24, kL: -64, tR: 12, kR: -40, x: 20, cp: .4 }]] },
  // U, chiêu dame trong clip: ba lưỡi trăng nối nhau, tay trước, tay sau, rồi cả người vung; lưỡi cuối nổ chùm sao
  u: { n: 'Nguyệt Trảm Tinh Vân', k: [[7, { torso: -15, head: 5, aF: -34, fF: 8, aB: 24, fB: 80, x: -4, fist: 0, ...BACK2, cp: .3 }, { charge: 7, slash: 54 }], [5, { torso: 17, head: -8, aF: 94, fF: 100, aB: -46, fB: -20, x: 10, fist: 0, ...FLY, cp: .4 }, { moon: [19, 34, 16] }], [6, { torso: 11, head: -5, aF: 116, fF: 138, aB: -34, fB: 6, x: 13, fist: 0, ...FLY, cp: .35 }], [5, { torso: 21, head: -9, aB: 78, fB: 90, aF: 122, fF: 148, x: 18, fist: 0, ...FLY, cp: .45 }, { moon: [19, 34, -20] }], [8, { torso: -10, head: 2, aF: 138, fF: 164, aB: 60, fB: 96, x: 14, y: -44, fist: 0, ...BACK2, cp: .7 }], [5, { torso: 26, head: -12, aF: 70, fF: 78, aB: -40, fB: -14, x: 28, fist: 0, ...FLY, cp: .8 }, { moon: [34, 52, 0, 1] }], [15, { torso: 18, head: -7, aF: 42, fF: 62, aB: -44, fB: -18, x: 28, fist: 0, ...FLY, cp: .3 }]] },
  wu: { n: 'Hố Đen Giáng', k: [[10, { torso: -8, head: -10, y: -52, aF: 138, fF: 164, aB: -34, fB: -6, fist: 0, cp: .7, glow: 1 }, { charge: 10 }], [8, { torso: -12, head: -14, y: -60, aF: 142, fF: 170, aB: -46, fB: -20, fist: 0, cp: .9, glow: 1 }, { pillar: [68] }], [14, { torso: -12, head: -14, y: -62, aF: 143, fF: 172, aB: -48, fB: -22, fist: 0, cp: 1, glow: 1 }], [4, { torso: 18, head: -4, y: -38, aF: 44, fF: 38, aB: -58, fB: -36, tL: -20, kL: -54, tR: 28, kR: -8, cp: .5, glow: 1 }], [12, { torso: 12, aF: 32, fF: 50, aB: -42, fB: -16, tL: -14, kL: -46, tR: 24, kR: -12 }]] },
  su: { n: 'Tinh Độn', k: [[4, { ...SINK, torso: 34, head: -10, aF: 10, fF: 40, aB: -50, fB: -20, cp: .3 }], [5, { torso: 36, head: -14, aF: 62, fF: 70, aB: -70, fB: -50, al: .35, x: 30, ...FLY }, { shade: [380, 58] }], [12, { torso: 14, head: -4, aF: 96, fF: 104, aB: -62, fB: -40, x: 10, fist: 0, ...FLY, cp: .6 }]] },
  i: { n: 'Tam Tinh Thương', k: [[10, { torso: -6, head: -4, y: -56, aF: 98, fF: 128, aB: -92, fB: -70, fist: 0, cp: 1, glow: 1 }, { say: 'Quỳ xuống.', charge: 10 }], [6, { torso: 16, head: -8, y: -52, aF: 74, fF: 82, aB: -80, fB: -60, fist: 0, cp: .9, glow: 1 }, { ball: [36, 10, 3] }], [8, { torso: -6, y: -52, aF: 112, fF: 140, aB: -70, fB: -40, fist: 0, cp: .8, glow: 1 }], [6, { torso: 20, head: -10, y: -50, aF: 70, fF: 76, aB: -70, fB: -48, x: 8, fist: 0, cp: .9, glow: 1 }, { ball: [36, 12, 3] }], [14, { torso: 12, y: -40, aF: 58, fF: 78, aB: -46, fB: -18, x: 8, cp: .3 }]] },
  // W+I, chiêu hồi máu trong clip: giơ tay mở hố đen trên đầu, sinh khí rót xuống ngực, rồi nắm hai tay bừng lửa
  wi: { n: 'Hố Đen Hồi Sinh', k: [[12, { torso: -5, head: -8, y: -40, aF: 158, fF: 172, aB: -24, fB: 0, fist: 0, cp: .3, lit: 1 }, { heal: [58, ...HEAL] }], [46, t => ({ torso: -6 + Math.sin(t / 9) * 1.2, head: -10, y: -44 - Math.sin(t / 14) * 5, aF: 160 + Math.sin(t / 8) * 2, fF: 174, aB: -30 - Math.sin(t / 11) * 4, fB: 6, fist: 0, cp: .45 + Math.sin(t / 10) * .12, lit: 1, tL: -10, kL: -26 - Math.sin(t / 12) * 4, tR: 22, kR: -30 }), {}], [10, { torso: -9, head: -4, y: -50, aF: 40, fF: 84, aB: -44, fB: -14, fist: 1, cp: 1, glow: 1, lit: 1 }], [10, { torso: 1, y: -36, aF: 30, fF: 90, aB: -30, fB: -8, cp: .2, glow: 1 }]] },
  si: { n: 'Diệt Thế Tinh Vân', k: [[2, {}, { ultStart: 'si' }], [10, {}]] },
  dash: { n: 'Tinh Bộ', k: [[2, { torso: 26, head: -10, ...FLY, aB: -60, fB: -40, aF: -30, fF: 0 }], [8, { torso: 38, head: -20, tL: -46, kL: -82, tR: -4, kR: -58, fL: 50, fR: 46, aB: -76, fB: -62, aF: -52, fF: -30, al: .75 }, { blink: 1 }], [4, { torso: 12 }]] },
  lose: { n: 'Thua', k: BASE.lose.k.map(([n, q, e]) => [n, { ...q, hov: 0, y: 0 }, e]) },
  win: { n: 'Thắng', k: [[14, { torso: -4, aF: 40, fF: 120, cp: .4 }], [90, t => ({ torso: -5, head: -8, y: -52 - Math.sin(t / 18) * 4, aF: 60 + Math.sin(t / 15) * 3, fF: 146, aB: -56, fB: -30, fist: 0, cp: .9, glow: 1, lit: 1 }), { say: 'Vũ trụ này là của ta.', dots: 4 }], [16, {}]] }
};
const A3 = A2;
