// Dữ liệu animation. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Anh Khoa: dạng 1 tay không cầm đá, năng lực chèn sóng/nhiễu (tách mảnh pixel ra chọi). Dạng 2 Chúa Tể Lỗi Game: vuốt khổng lồ, sửa thẳng vào trò chơi.
// BASE là bộ khung tay không dùng chung, A1/A2 thay toàn bộ chiêu.
const runPose = (t, lean) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -14 + Math.sin(a) * 40, fB: 42 + Math.sin(a) * 34, aF: 8 - Math.sin(a) * 40, fF: 72 - Math.sin(a) * 34, fist: 1 }; // chạy: hai tay đánh ngược pha với chân, khuỷu gập khi đưa tới, mở khi đưa lui
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -4, fist: 0, sa: -120 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10, fist: 0, sa: -120 }]] },
  stun: { n: 'Choáng', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1, fist: 0 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6, fist: 0 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1, fist: 0 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, fist: 0 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, fist: 0 }], [34, { rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [8, { rot: -40, x: -80, y: 40, torso: 20, tL: 74, kL: -10, tR: 84, kR: -4, aB: 60, fB: 80, aF: 40, fF: 90 }], [4, { rot: 0, x: -72, y: 18, torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, aB: -30, fB: -30, aF: 30, fF: 80 }], [6, { rot: 0, x: -70, y: 18, torso: 26, tL: -62, kL: -20, tR: 68, kR: -14, aB: -30, fB: -30, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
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

const BASE = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 14); return { torso: 6 + s, head: -2 + s * .5, aF: 34 + s * 2, fF: 104 + s * 3, aB: -12 - s * 2, fB: 8 + s * 2, tL: -18, kL: 4 + s, tR: 20, kR: 14 - s, y: Math.abs(s) * 1.5 }; } }, // nhún nhảy như võ sĩ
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



const named = (o, names) => { const r = { ...o }; for (const k in names) r[k] = { ...o[k], n: names[k] }; return r; };
const ROCKUP = { torso: -10, aF: 150, fF: 175, aB: 166, fB: 184, rock: 1 }; // hai tay giơ đá qua đầu
const THROW = { torso: 22, aF: 92, fF: 98, aB: -34, fB: 6, x: 16, rock: 0, tL: -34, kL: -6, tR: 38, kR: 22 };
const SCREAM = { torso: -14, head: -16, shout: 1, aF: 40, fF: 120, aB: 40, fB: 120, tL: -40, kL: -8, tR: 42, kR: 24, rock: 0 };
const SUMMON = { torso: -10, head: -10, aF: 156, fF: 172, aB: 170, fB: 188, rock: 0, shout: 1 };
const KICK_R = { torso: -22, tR: 100, kR: 94, fR: 10, tL: -18, kL: -6, aF: 40, fF: 140, aB: -40, fB: -20 }; // đá chân trước (phải)
const KICK_L = { torso: -18, tL: 96, kL: 92, fL: 10, tR: 18, kR: 22, aF: 30, fF: 130, aB: -50, fB: -30, flip: 1 }; // đá chân sau (trái) vòng lên
const HOOK = { torso: 26, aF: 62, fF: 92, x: 24, aB: -30, fB: 20, rock: 0 }; // móc vòng tay trước
const SLAP = { torso: 24, aF: 74, fF: 92, aB: -30, fB: 10, x: 14, rock: 0 }; // tát ngang
const BASE_K = {
  ...BASE,
  idle: { loop: 1, f: () => ({ ...IDLE }) }, // đứng yên: đúng dáng ảnh mẫu, nhịp thở do shared/motion.js lo
  run: { loop: 1, f: t => ({ ...runPose(t, 18), rock: 1, aF: 34 - Math.sin(t / 5) * 14, fF: 98 - Math.sin(t / 5) * 14 }) }
};

/* ---------- dạng 1: Anh Khoa, áo khoác chống nắng, tay cầm đá ---------- */
const A1 = {
  ...named(BASE_K, { wj: 'Hất Đá Lên', dash: 'Lướt Nhiễu' }),
  // J: đá phải -> đá trái -> móc vòng gây choáng (xa thì tự ra Ném Đá Hai Tay)
  j1: { n: 'Đá Phải', k: [[3, { torso: -10, tR: 50, kR: -30, aF: 50, fF: 150 }], [4, { ...KICK_R, x: 16 }, { hit: [30, 165, 2], gust: 1, px: 1 }], [6, { torso: -8, tR: 40, kR: 20, x: 16 }]] },
  j2: { n: 'Đá Trái', k: [[3, { torso: -6, tL: 40, kL: -40, aF: 50, fF: 140 }], [4, { ...KICK_L, x: 22 }, { hit: [32, 165, 2], gust: 1, px: 1 }], [6, { torso: -6, tL: 30, kL: 10, x: 22 }]] },
  j3: { n: 'Móc Vòng', k: [[3, { torso: -12, aF: 40, fF: 150, rock: 0 }], [4, { ...HOOK }, { hit: [40, 165, 3, 'stun'], gust: 2, px: 2 }], [10, { ...HOOK, torso: 18 }]] },
  j4: { n: 'Ném Đá Hai Tay', k: [[8, { ...ROCKUP }], [4, { ...THROW }, { rocks: [1, 0] }], [6, { ...ROCKUP, torso: -4 }], [4, { ...THROW, aB: 62, fB: 78, aF: 20, fF: 70 }, { rocks: [1, 1] }], [12, { ...THROW, torso: 14 }]] },
  jr: { n: 'Ném Đá Hai Tay', k: [[8, { ...ROCKUP }], [4, { ...THROW }, { rocks: [1, 0] }], [6, { ...ROCKUP, torso: -4 }], [4, { ...THROW, aB: 62, fB: 78, aF: 20, fF: 70 }, { rocks: [1, 1] }], [12, { ...THROW, torso: 14 }]] },
  // S+J: Chèn Nhiễu, xé hòn đá thành mảnh pixel bắn ra hình quạt
  sj: { n: 'Chèn Nhiễu', k: [[6, { torso: -6, aF: 120, fF: 160, rock: 1 }, { glitch: 6 }], [4, { ...THROW, torso: 18, rock: 0 }, { shards: [7, 1] }], [14, { ...THROW, torso: 12 }]] },
  // K J: Đập Đá Từ Trên, rơi thẳng xuống nện đá
  kj: { n: 'Đập Đá Từ Trên', air: 1, k: [[6, { torso: -10, tL: 10, kL: -70, tR: 60, kR: -40, ...ROCKUP }], [6, { torso: 30, aF: 46, fF: 62, aB: 30, fB: 52, tL: -20, kL: -60, tR: 50, kR: -30, x: 18, rock: 1 }, { slam: 1 }], [10, { torso: 20, x: 18 }]] },
  // U: Tát Gáy, chớp ra sau lưng địch tát vào gáy
  u: { n: 'Tát Gáy', k: [[4, { torso: 14, ...CROUCH, rock: 0 }, { behind: 70, glitch: 4, palm: 1 }], [3, { torso: -12, aF: 128, fF: 150, rock: 0 }], [4, { ...SLAP }, { slap: [52, 160, 2, 'stun'] }], [14, { ...SLAP, torso: 14 }]] },
  // W+U: Mưa Mảnh Pixel, mảnh nhiễu rơi như mưa trên đầu địch
  wu: { n: 'Mưa Mảnh Pixel', k: [[8, { ...SUMMON, shout: 0 }, { glitch: 8 }], [40, { ...SUMMON, shout: 0, torso: -4 }, { pxrain: 1 }], [10, { ...IDLE }]] },
  // S+U: Quét Chân Nhiễu, lướt sát đất quét chân làm ngã
  su: { n: 'Quét Chân Nhiễu', k: [[4, { torso: 20, ...CROUCH, rock: 0 }, { glitch: 4 }], [4, { torso: -6, tL: -60, kL: -20, tR: 90, kR: 80, fR: 20, aF: 20, fF: 60, aB: -60, fB: -20, x: 40, rock: 0 }, { sweep: [42, 180, 4, 'down'] }], [12, { torso: 10, ...CROUCH, x: 40 }]] },
  // I: Hét Siêu Thanh, sóng xung kích nhiều vòng
  i: { n: 'Hét Siêu Thanh', k: [[10, { ...SCREAM, shout: 0, head: -6 }, { say: 'AAAAAA!!!', charge: 10 }], [40, { ...SCREAM }, { scream: 1 }], [12, { ...IDLE }]] },
  // W+I: Xe Lửa Ủi, gọi đoàn tàu từ sau lưng ủi tới, miễn choáng lúc gọi
  wi: { n: 'Xe Lửa Ủi', k: [[8, { ...SUMMON }, { say: 'Tàu tới đây!!', armor: 70 }], [56, { ...SUMMON, torso: -14 }, { train: 1 }], [12, { ...IDLE }]] },
  // I+U (3 vạch): Khoá Màn Hình (đại tất sát dạng 1)
  qz: { n: 'Khoá Màn Hình', k: [[2, {}, { ultStart: 'qz' }], [10, {}]] },
  lose: BASE.lose,
  win: { n: 'Thắng', k: [[14, { ...ROCKUP }], [90, { ...IDLE, torso: 0, aF: 150, fF: 175, rock: 1, head: -8 }, { say: 'Câu này dễ mà.' }], [16, {}]] }
};

/* ---------- dạng 2: Chúa Tể Lỗi Game. Đánh bằng vuốt khổng lồ (cl: cỡ vuốt); chiêu lấy hình từ loi.js ---------- */
const CL = { // [lấy đà, trúng] của từng nhát vuốt
  a: [{ torso: -16, aF: -58, fF: -30, aB: 20, fB: 60, cl: 1.15 }, { torso: 22, aF: 84, fF: 90, aB: -50, fB: -10, x: 20, cl: 1.3, tL: -46, kL: -20, tR: 48, kR: 14 }],
  b: [{ torso: 20, aF: 14, fF: 34, aB: -40, fB: 0, cl: 1.2, x: 14 }, { torso: -12, aF: 138, fF: 154, aB: -60, fB: -30, x: 24, cl: 1.35, tL: -30, kL: -8, tR: 34, kR: 14 }],
  c: [{ torso: -18, aF: 164, fF: 186, aB: -20, fB: 20, cl: 1.4, x: 16 }, { torso: 28, aF: 56, fF: 66, aB: -56, fB: -20, x: 28, cl: 1.45, tL: -46, kL: -20, tR: 48, kR: 14 }],
  d: [{ torso: -24, head: -8, aF: 176, fF: 200, aB: -40, fB: 0, cl: 1.8, x: 18, tL: -30, kL: -8, tR: 34, kR: 12 }, { torso: 36, head: -10, aF: 48, fF: 54, aB: -70, fB: -40, x: 38, cl: 2, tL: -58, kL: -24, tR: 60, kR: 6 }]
};
const TYPE = { torso: 10, head: -4, aF: 60, fF: 92, aB: 50, fB: 100, cl: 1.2 }, POINT = { torso: 12, aF: 88, fF: 92, aB: -44, fB: 0, cl: 1.4 }, LIFT = { torso: -10, head: -8, aF: 146, fF: 164, aB: -40, fB: 0, cl: 1.5 };
const A2 = {
  ...named(BASE_K, { wj: 'Vuốt Thăng', dash: 'Giật Khung' }),
  idle: { loop: 1, f: () => ({ ...GOD }) }, // đứng yên: dán nguyên ảnh mẫu, nhịp thở do shared/motion.js lo
  run: { loop: 1, f: t => { const s = Math.sin(t / 14), c = Math.sin(t / 14 - .9); return { torso: 24 + s * 1.5, head: -12, y: -36 - s * 4, tL: -40 + c * 3, kL: -66 + s * 4, tR: -6 + c * 2, kR: -44 + s * 3, fL: 40, fR: 34, rock: 0, aF: -80 + c * 4, fF: -62 + s * 5, aB: -20 - c * 4, fB: 40 - s * 5, sw: .9 }; } }, // lướt lơ lửng, vuốt kéo phía sau, mảnh pixel rơi lại; // vuốt kéo lê phía sau
  j1: { n: 'Vuốt Ngang', k: [[2, CL.a[0]], [3, CL.a[1], { claw: [34, 175, 2] }], [4, { ...CL.a[1], torso: 14 }]] },
  j2: { n: 'Vuốt Ngược', k: [[2, CL.b[0]], [3, CL.b[1], { claw: [36, 175, 2] }], [4, { ...CL.b[1], torso: -6 }]] },
  j3: { n: 'Vuốt Xả', k: [[3, CL.c[0]], [3, CL.c[1], { claw: [44, 175, 3, 'stun'] }], [6, { ...CL.c[1], torso: 20 }]] },
  j4: { n: 'Nghiền Nát', k: [[6, CL.d[0]], [4, CL.d[1], { claw: [56, 190, 10, 'launch'], crush: 1 }], [8, { ...CL.d[1], torso: 26, cl: 1.7 }]] },
  jr: { n: 'Ném Con Trỏ', k: [[4, CL.a[0]], [3, POINT, { cursor: [2, 0] }], [4, CL.a[0]], [3, { ...POINT, torso: 20, x: 10 }, { cursor: [2, 1] }], [8, POINT]] },
  sj: { n: 'Cửa Sổ Lỗi', k: [[4, TYPE, { glitch: 5 }], [16, { ...POINT, torso: 6 }, { popup: 1 }], [7, TYPE]] },
  kj: { n: 'Sập Nguồn', air: 1, k: [[4, { ...CL.d[0], y: 0, x: 0 }], [4, { ...CL.d[1], y: 0, x: 18 }, { slam: 2, claw0: 1 }], [6, { ...CL.d[1], y: 0, x: 18, torso: 22 }]] },
  wj: { n: 'Vuốt Thăng', air: 1, k: [[3, { ...CL.b[0], ...CROUCH }], [4, { ...CL.b[1], cl: 1.6, tL: 10, kL: -50, tR: 40, kR: -10 }, { upper: [50, 1], claw0: 1 }], [12, { ...CL.b[1], torso: -4, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  u: { n: 'Kéo Thả', k: [[4, TYPE, { glitch: 4 }], [22, LIFT, { drag: 1 }], [6, { ...LIFT, aF: 60, fF: 72, torso: 16 }], [8, POINT]] },
  wu: { n: 'Xếp Hình', k: [[4, TYPE, { glitch: 5 }], [36, { ...LIFT, torso: -6 }, { tetris: 1 }], [6, { ...POINT, torso: 4 }]] },
  su: { n: 'Giật Lag', k: [[3, { torso: 20, ...CROUCH, cl: 1.2 }, { behind: 84, glitch: 4 }], [12, CL.c[0], { lag: 1 }], [4, CL.c[1], { claw0: 1 }], [8, { ...CL.c[1], torso: 18 }]] },
  i: { n: 'Sao Chép Dán', k: [[6, TYPE, { say: 'Ctrl C…', charge: 6 }], [44, { ...LIFT, torso: -4 }, { paste: 1 }], [8, CL.d[0]], [10, { ...CL.d[1], x: 10 }]] },
  wi: { n: 'Màn Hình Xanh', k: [[5, TYPE, { say: 'Khởi động lại nào!', armor: 50 }], [34, { ...POINT, torso: 18, cl: 1.8 }, { bsod: 1 }], [8, POINT]] },
  // S+I hoặc I+U (3 vạch): Xoá Trò Chơi
  si: { n: 'Xoá Trò Chơi', k: [[2, {}, { ultStart: 'si' }], [10, {}]] },
  lose: BASE.lose,
  win: { n: 'Thắng', k: [[12, CL.d[0]], [90, { ...GOD, torso: -6, head: -10, aF: 140, fF: 170, cl: 1.8 }, { say: 'Trò chơi này là của ta.' }], [16, {}]] }
};
for (const S of [A2]) for (const n of ['jump', 'guard', 'hit', 'stun', 'launch', 'down', 'dash']) S[n] = { ...S[n], k: S[n].k.map(([d, p, e]) => e ? [d, { rock: 0, ...p }, e] : [d, { rock: 0, ...p }]) };
A2.guard = { k: [[1e9, { torso: -8, head: 6, aF: 96, fF: 178, aB: 50, fB: 140, cl: 1.7, rock: 0 }]] }; // đỡ bằng cả bàn vuốt chắn trước người
// chuẩn khớp cho mọi dáng của cả hai dạng: khuỷu chỉ gập về trước (tối đa 150 độ), ống chân không vượt quá đùi ra phía trước.
// Chân sau của thế tấn đứng (đùi choãi ra sau, bàn chân chạm đất) thì gối xoè ngang nên được chừa ra.
const joint = p => { if (!p) return; for (const [a, f] of [['aF', 'fF'], ['aB', 'fB']]) if (p[a] !== undefined && p[f] !== undefined) p[f] = clamp(p[f], p[a] + 4, p[a] + 150); for (const [t, k] of [['tR', 'kR'], ['tL', 'kL']]) if (p[t] !== undefined && p[k] !== undefined && p[t] > -5 && p[k] > p[t]) p[k] = p[t]; };
for (const S of [A1, A2]) for (const n in S) if (S[n].k) S[n] = { ...S[n], k: S[n].k.map(([d, p, e]) => { p = { ...p }; joint(p); return e ? [d, p, e] : [d, p]; }) };

