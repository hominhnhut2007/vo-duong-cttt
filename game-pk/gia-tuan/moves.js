// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Gia Tuấn: dạng 1 cầm khối rubik (tách mảnh, lồng rubik giam địch rồi kẹp). Dạng 2 là hai giấc mơ: A2 Anh Hùng Trái Đất, A3 Adam.
// BASE là bộ đòn tay không dùng chung (từ khung của Anh Hùng Trái Đất), mỗi dạng đổi tên và thay các chiêu đặc trưng.
const runPose = (t, lean) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -14 + Math.sin(a) * 40, fB: 42 + Math.sin(a) * 34, aF: 8 - Math.sin(a) * 40, fF: 72 - Math.sin(a) * 34, fist: 1 }; // chạy: hai tay đánh ngược pha với chân, khuỷu gập khi đưa tới, mở khi đưa lui
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4, fist: 0, sa: -120 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10, fist: 0, sa: -120 }]] },
  stun: { n: 'Choáng', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1, fist: 0 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6, fist: 0 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1, fist: 0 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, fist: 0 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, fist: 0 }], [34, { rot: -90, x: -88, y: 81, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -6, head: 4, aF: 70, fF: 160, aB: 50, fB: 150, tL: -30, kL: -2, tR: 40, kR: 14, sa: -70 }]] };
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
// góc tay cộng thêm độ nghiêng thân khi vẽ: đấm thẳng phải trừ phần nghiêng đó thì nắm đấm mới đi ngang
const JAB = { torso: 14, aF: 76, fF: 78, x: 14 }, CROSS = { torso: 20, aF: 70, fF: 72, aB: -30, fB: 20, x: 22, tL: -30, kL: -6, tR: 30, kR: 16 };
const HOOK0 = { torso: -10, aF: 40, fF: 150 }, HOOK1 = { torso: 22, aF: 66, fF: 92, x: 24 };
const UPPER0 = { torso: 10, ...CROUCH, aF: 10, fF: 150 }, UPPER1 = { torso: -10, aF: 170, fF: 180, x: 18, tL: -20, kL: 0, tR: 30, kR: 10 };
const KICK = { torso: -24, tR: 96, kR: 92, fR: 10, tL: -16, kL: -6, aF: 26, fF: 74, aB: -50, fB: -20 }; // tay trước thu gọn trước bụng, tay sau vung ra giữ thăng bằng; đá ngang thẳng chân
const RAISE = { torso: -4, head: -10, aF: 170, fF: 175, aB: 150, fB: 160 };
// dáng kiếm dạng 2
const SW_UP = { torso: -8, aF: 160, fF: 170, aB: -30, fB: 20, sa: -60 }; // giơ kiếm sau vai
const SW_OUT = { torso: 18, aF: 92, fF: 86, aB: -40, fB: 10, x: 24, sa: 0, tL: -30, kL: -6, tR: 34, kR: 18 }; // chém ngang, lưỡi chỉ thẳng trước
const SW_LOW = { torso: 20, aF: 50, fF: 40, aB: -30, fB: 10, x: 16, sa: 70 }; // kiếm thấp sau nhát chém xuống

const BASE = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: () => ({}) }, // dáng đứng là IDLES trong rig.js, đúng ảnh mẫu; nhịp thở do shared/motion.js và Actor.draw lo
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
  win: { n: 'Thắng', k: [[14, { ...JAB }], [90, { torso: 0, aF: 150, fF: 175, head: -8, aB: -10, fB: 30 }, { say: 'Trái Đất có ta canh giữ.' }], [16, {}]] }
};


const named = (o, names) => { const r = { ...o }; for (const k in names) r[k] = { ...o[k], n: names[k] }; return r; };
const saying = (o, k, text) => ({ ...o, [k]: { ...o[k], k: o[k].k.map((f, i) => i ? f : [f[0], f[1], { ...f[2], say: text }]) } });
const winning = text => ({ n: 'Thắng', k: [[14, { ...JAB }], [90, { torso: 0, aF: 150, fF: 175, head: -8, aB: -10, fB: 30, cube: 1 }, { say: text }], [16, {}]] });
const HOLD = { torso: 12, aF: 60, fF: 60, aB: -30, fB: 20, ...CROUCH, x: 10, cube: 0 };

/* ---------- dạng 1: Gia Tuấn cầm khối rubik ---------- */
const A1 = {
  ...named(BASE, { j1: 'Quật Khối', j2: 'Giáng Khối', j3: 'Đá Quét', j4: 'Ném Khối Xung Kích', sj: 'Đạp Chấn', wj: 'Thượng Quyền Khối', kj: 'Liên Cước Trên Không', dash: 'Trượt Dép' }),
  // U: Tách Khối, khối rubik vỡ thành 6 mảnh bay ra theo hình quạt
  u: { n: 'Lục Diện Quang', k: [[6, { torso: -8, aF: 20, fF: 110, aB: 40, fB: 90 }, { say: 'Tách!' }], [4, { ...CROSS, x: 18, cube: 0 }, { split: 6 }], [18, { torso: 4, aF: 100, fF: 120, aB: 60, fB: 110, x: 18, cube: 0, ...CROUCH }]] },
  // W+U: Xoay Tầng, vòng mảnh rubik xoay quanh người hất văng mọi kẻ áp sát
  wu: { n: 'Bão Khối', k: [[6, { torso: 10, ...CROUCH, aF: 40, fF: 120, aB: -30, fB: 20 }], [4, { ...CROSS, x: 10, torso: 6, cube: 0 }, { spin: 1 }], [24, { ...CROSS, x: 10, torso: 6, cube: 0 }]] },
  // S+U: Lồng Rubik, ráp mảnh thành khối lập phương bự giam địch rồi kẹp lại
  su: { n: 'Lồng Rubik', k: [[8, { torso: -6, aF: 150, fF: 170, aB: 120, fB: 150, cube: 0 }, { say: 'Ráp lại!', charge: 8 }], [6, HOLD, { cage: 1 }], [44, HOLD], [12, {}]] },
  // I (1 vạch): Giải Rubik, lồng xoay ba tầng rồi kẹp mạnh
  i: { n: 'Giải Rubik', k: [[10, { torso: -6, aF: 150, fF: 170, aB: 120, fB: 150, cube: 0 }, { say: 'Giải Rubik!', charge: 10 }], [6, HOLD, { cage: 2 }], [82, HOLD], [14, {}]] },
  win: winning('Giải xong rồi.')
};

/* ---------- dạng 2A: giấc mơ Anh Hùng Trái Đất (đánh người Sao Hỏa) ---------- */
let A2 = named(BASE, { j1: 'Đấm Trái Đất', j2: 'Móc Sao Hỏa', j3: 'Đá Thiên Thạch', j4: 'Trực Quyền Vệ Tinh', sj: 'Đạp Địa Chấn', wj: 'Thượng Quyền Vũ Trụ', kj: 'Cước Giáng Không', u: 'Quyền Địa Cầu', wu: 'Phi Thân Anh Hùng', su: 'Lực Hút Trái Đất', i: 'Liên Hoàn Bảo Vệ', dash: 'Bay Lướt' });
const RAISED = { torso: -6, aF: 150, fF: 170, aB: 100, fB: 150, cube: 0 };
A2 = { ...A2,
  u: { n: 'Vệ Tinh Hộ Thể', k: [[8, { ...RAISED }, { say: 'Vệ tinh, xuất kích!' }], [50, { ...RAISED }, { sats: 1 }], [14, {}]] },
  wu: { n: 'Sao Băng Giáng', k: [[8, { torso: 14, ...CROUCH, aF: 20, fF: 60, aB: 10, fB: 60, cube: 0 }], [18, { torso: -4, aF: 170, fF: 175, aB: 20, fB: 30, al: 0, cube: 0 }, { meteor: 1 }], [18, { torso: 30, ...CROUCH, aF: 30, fF: 20, aB: -60, fB: -20, al: 1, cube: 0 }]] },
  su: { n: 'Khiên Trái Đất', k: [[6, { torso: 0, head: -6, aF: 120, fF: 80, aB: 110, fB: 70, shout: 1 }, { dome: 1 }], [46, { torso: 0, head: -8, aF: 130, fF: 90, aB: 120, fB: 80, shout: 1 }], [10, {}]] },
  i: { n: 'Hạ Tàu Mẹ', k: [[10, { ...RAISED }, { say: 'Bắn hạ nó!', charge: 10 }], [80, { ...RAISED }, { ufo: 1 }], [14, {}]] } };
A2 = { ...A2, si: { n: 'Pháo Quỹ Đạo', k: [[2, {}, { ultStart: 1 }], [10, {}]] }, win: winning('Người Sao Hỏa, về nhà đi!') };

/* ---------- dạng 2B: giấc mơ Adam (công viên, chỉ có một chiếc lá) ---------- */
let A3 = named(BASE, { j1: 'Tát Lá', j2: 'Quăng Táo', j3: 'Đá Quét Công Viên', j4: 'Húc Đầu', sj: 'Đạp Cỏ', wj: 'Leo Cây', kj: 'Đá Chim Én', u: 'Ném Táo', wu: 'Trườn Như Rắn', su: 'Cám Dỗ', i: 'Trái Cấm', dash: 'Chạy Tung Tăng' });
A3 = { ...A3,
  u: { n: 'Ném Táo', k: [[8, { torso: -10, aF: 150, fF: 90, aB: 20, fB: 60, cube: 0 }], [4, { ...CROSS, x: 12, cube: 0 }, { apple: 1 }], [18, { ...CROSS, x: 12, torso: 10, cube: 0 }]] },
  wu: { n: 'Mãng Xà', k: [[6, { torso: 16, ...CROUCH, aF: 40, fF: 120 }, { say: 'Xì…' }], [4, { ...CROSS, x: 12, torso: 20, ...CROUCH }, { snake: 1 }], [56, { torso: 18, ...CROUCH }]] },
  su: { n: 'Hoa Ăn Thịt', k: [[8, { torso: 0, aF: 110, fF: 100, aB: 110, fB: 100 }, { say: 'Cắn thử đi nào…' }], [48, { torso: 0, aF: 120, fF: 110, aB: 120, fB: 110 }, { vines: 1 }], [10, {}]] },
  i: { n: 'Bão Lá Cấm', k: [[10, { ...RAISED }, { say: 'Đừng ăn táo!', charge: 10 }], [6, { ...CROSS, x: 16, cube: 0 }, { leaves: 1 }], [64, { ...CROSS, x: 16, cube: 0 }], [12, {}]] } };
A3 = { ...A3, si: { n: 'Vườn Địa Đàng', k: [[2, {}, { ultStart: 1 }], [10, {}]] }, win: winning('Công viên này… hơi lạnh nhỉ.') };

/* ---------- bộ đòn riêng cho từng giấc mơ: không đòn nào trùng dạng 1 hay trùng nhau ---------- */
const HERO_ARMS = { torso: -14, aF: 170, fF: 175, aB: 150, fB: 160 };
A1.sj = { n: 'Cột Rubik', k: [[8, { torso: -6, aF: 150, fF: 170, aB: 120, fB: 150, cube: 0 }, { say: 'Xếp tầng!' }], [5, { torso: 24, aF: 50, fF: 40, ...CROUCH, x: 12, cube: 0 }, { cubes: 1 }], [16, { torso: 22, aF: 50, fF: 40, ...CROUCH, x: 12, cube: 0 }]] };
A2 = { ...A2,
  j1: { n: 'Đấm Vệ Quốc', k: [[2, { torso: -6, aF: 20, fF: 120, aB: 60, fB: 100, cube: 0 }], [3, { ...JAB, x: 16 }, { hit: [28, 150, 1], sp: 1 }], [5, { ...JAB, x: 16, torso: 18 }]] },
  j2: { n: 'Cùi Chỏ Thiên Hà', k: [[3, { torso: -12, aF: 30, fF: 160, aB: 20, fB: 60 }], [3, { torso: 22, aF: 62, fF: 226, aB: -30, fB: 20, x: 20 }, { hit: [32, 140, 2], sp: 1 }], [5, { torso: 18, aF: 58, fF: 218, x: 20 }]] },
  j3: { n: 'Gót Sao Chổi', k: [[4, { torso: -14, tR: 130, kR: 80, aF: 30, fF: 90, x: 10 }], [4, { torso: 10, tR: 60, kR: 10, fR: -10, aF: 30, fF: 80, x: 24, tL: -14, kL: 6 }, { hit: [40, 170, 3, 'down'], sp: 1 }], [8, { torso: 6, tR: 30, kR: 10, x: 24 }]] },
  j4: { n: 'Quyền Siêu Nhân', k: [[6, { torso: 30, aF: 150, fF: 160, aB: 40, fB: 100, x: 20, ...CROUCH }], [4, { torso: 36, aF: 56, fF: 56, aB: 10, fB: 60, x: 60, tL: -40, kL: -4, tR: 50, kR: 30 }, { hit: [60, 200, 10, 'launch'], sp: 1, flyby: 1 }], [14, { torso: 30, aF: 58, fF: 60, x: 60 }]] },
  sj: { n: 'Rung Chấn Địa Cầu', k: [[8, { ...HERO_ARMS }], [5, { torso: 34, aF: 30, fF: 30, aB: 20, fB: 40, x: 16, ...CROUCH }, { quake: 1 }], [16, { torso: 30, aF: 30, fF: 30, x: 16, ...CROUCH }]] },
  wj: { n: 'Vút Lên Bầu Trời', air: 1, k: [[4, { torso: 14, ...CROUCH, aF: 40, fF: 60 }], [4, { ...UPPER1, x: 18, torso: -16, tL: 10, kL: -50, tR: 40, kR: -10 }, { hit: [14, 160, 0, 'soft'] }], [4, { ...HERO_ARMS, tL: 10, kL: -50, tR: 40, kR: -10 }, { hit: [14, 160, 0, 'soft'] }], [4, { ...HERO_ARMS, tL: 10, kL: -50, tR: 40, kR: -10 }, { hit: [34, 170, 6, 'down'], sp: 1 }], [14, { ...HERO_ARMS, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  kj: { n: 'Cước Siêu Âm', air: 1, k: [[5, { torso: -10, tL: 10, kL: -70, tR: 60, kR: -40, aF: 60, fF: 130 }], [8, { torso: 30, tR: 100, kR: 90, tL: -30, kL: -10, aF: -30, fF: 10, x: 30 }, { hit: [54, 190, 7, 'down'], sp: 1, streak: 1 }], [9, { torso: 20, tR: 40, kR: 10, x: 30 }]] },
  run: { loop: 1, f: t => { const s = Math.sin(t / 13), c = Math.sin(t / 13 - .9); return { torso: 54 + s * 2, head: -32, tL: -50 + c * 3, kL: -62 + s * 3, tR: -34 - c * 3, kR: -54 - s * 3, fL: 50, fR: 45, aF: 42 + c * 2, fF: 46 + c * 2, aB: -58 - s * 3, fB: -40 - c * 3, y: -46 - s * 4, fist: 1 }; } }, // siêu nhân: bay là là mặt sân, một tay đấm tới trước
  dash: { n: 'Bay Lướt', k: [[2, { torso: 30, ...CROUCH, aF: 40, fF: 90, aB: -10, fB: 40 }], [8, { torso: 62, head: -34, tL: -58, kL: -66, tR: -34, kR: -62, fL: 50, fR: 45, aF: 40, fF: 40, aB: -60, fB: -40, y: -26 }, { flyby: 1 }], [4, { torso: 10 }]] } };
A3 = { ...A3,
  j1: { n: 'Tát Lá', k: [[3, { torso: -14, aF: 60, fF: 20, aB: 10, fB: 30, fist: 0 }], [3, { torso: 20, aF: 100, fF: 96, aB: 10, fB: 30, x: 14, fist: 0 }, { hit: [26, 150, 1], sp: 1 }], [5, { torso: 16, aF: 100, fF: 96, x: 14, fist: 0 }]] },
  j2: { n: 'Tát Ngược', k: [[3, { torso: -8, aF: 20, fF: 40, aB: 120, fB: 100, fist: 0 }], [3, { torso: 22, aF: 30, fF: 40, aB: 96, fB: 94, x: 16, fist: 0 }, { hit: [28, 150, 1], sp: 1 }], [5, { torso: 18, aF: 30, fF: 40, aB: 96, fB: 94, x: 16, fist: 0 }]] },
  j3: { n: 'Húc Đầu', k: [[4, { torso: -10, head: -12, aF: 20, fF: 40, fist: 0 }], [4, { torso: 40, head: 14, x: 30, aF: -10, fF: 30, aB: -30, fB: 20, tL: -30, kL: -6, tR: 36, kR: 20, fist: 0 }, { hit: [38, 150, 3, 'down'], sp: 1 }], [8, { torso: 30, head: 10, x: 30, aF: -10, fF: 30, fist: 0 }]] },
  j4: { n: 'Nhảy Cóc', k: [[6, { torso: 10, ...CROUCH, aF: 20, fF: 80, aB: 20, fB: 80, fist: 0 }], [5, { torso: 34, tL: -10, kL: -70, tR: 40, kR: -60, aF: 90, fF: 60, aB: 90, fB: 60, x: 70, y: -26, fist: 0 }, { hit: [56, 190, 10, 'launch'], sp: 1 }], [12, { torso: 20, x: 70, fist: 0 }]] },
  sj: { n: 'Cỏ Mọc', k: [[6, { torso: -8, tR: 100, kR: 60, aF: 30, fF: 60, fist: 0 }], [4, { torso: 22, tR: 30, kR: 10, x: 20, aF: 30, fF: 60, fist: 0 }, { grass: 1 }], [26, { torso: 20, x: 20, fist: 0 }]] },
  wj: { n: 'Đu Dây Leo', air: 1, k: [[5, { torso: 12, ...CROUCH, aF: 170, fF: 175, aB: 160, fB: 170 }], [5, { torso: -10, aF: 170, fF: 175, aB: 160, fB: 170, tL: 10, kL: -60, tR: 40, kR: -20 }, { swing: 1 }], [16, { torso: -4, aF: 60, fF: 100, tL: 10, kL: -50, tR: 40, kR: -20, fist: 0 }]] },
  kj: { n: 'Đá Chim Én', air: 1, k: [[5, { torso: -10, tL: 10, kL: -70, tR: 60, kR: -40, aF: 150, fF: 160, aB: 150, fB: 160 }], [8, { torso: -40, tR: 100, kR: 100, tL: 90, kL: 90, aF: 150, fF: 160, aB: 150, fB: 160, x: 20 }, { hit: [48, 190, 7, 'down'], sp: 1 }], [9, { torso: -10, tR: 40, kR: 10, tL: -18, kL: -40, x: 20 }]] },
  dash: { n: 'Chạy Tung Tăng', k: [[2, { torso: 24, tL: -30, kL: -70, tR: 50, kR: 10 }], [8, { torso: 30, head: -10, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -60, fB: -30, aF: -50, fF: -20, fist: 0 }, { skip: 1 }], [4, { torso: 8 }]] } };
