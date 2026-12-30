// Dữ liệu animation của Idol. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Dạng 1 đấm bốc và khí công; dạng 2 lơ lửng, điều khiển đá vàng và vòng hào quang. Sát thương ghi thẳng bằng số máu mất (BOPHIM.hs của Idol là 1), chiêu bắn nằm ở chieu.js.
const runPose = (t, lean) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; }, [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -14 + Math.sin(a) * 40, fB: 42 + Math.sin(a) * 34, aF: 8 - Math.sin(a) * 40, fF: 72 - Math.sin(a) * 34, fist: 1 };
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -20, head: -14, aB: 20, fB: 60, aF: 60, fF: 140, x: -8, tL: -30, kL: -34 }], [12, { torso: -13, head: -9, aF: 44, fF: 126, x: -10 }]] },
  stun: { n: 'Choáng', k: [[8, { torso: -12, head: 16, aF: 30, fF: 40, aB: -20, fB: 0, x: -6, blink: 1 }], [28, { torso: -4, head: -10, aF: 20, fF: 30, x: -6 }], [28, { torso: -10, head: 14, aF: 26, fF: 36, x: -6, blink: 1 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }], [34, { rot: -90, x: -88, y: 81, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -10, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -50, fB: -20 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -60, fB: -20 }]] };
const CROUCH = { tL: -62, kL: -72, tR: 68, kR: -14 }; // chân sau gập ra sau, chân trước chịu lực
const TAN = { tL: -34, kL: -44, tR: 40, kR: 10 }; // bước dài lúc tung đòn
// góc tay cộng thêm độ nghiêng thân khi vẽ: muốn nắm đấm đi ngang thì trừ phần nghiêng đó
const CHE = { aF: 50, fF: 156, aB: 34, fB: 148 }; // thế thủ quyền anh: hai nắm đấm che cằm
const JAB = { torso: 14, aF: 76, fF: 78, aB: 30, fB: 146, x: 14, ...TAN }, CROSS = { torso: 24, aF: 34, fF: 150, aB: 68, fB: 70, x: 20, ...TAN };
const HOOK0 = { torso: -12, aF: 24, fF: 110, aB: 34, fB: 148 }, HOOK1 = { torso: 22, aF: 60, fF: 104, aB: 28, fB: 146, x: 22, ...TAN };
const UP0 = { torso: 20, ...CROUCH, aF: 44, fF: 150, aB: -34, fB: 48 }, UP1 = { torso: -12, aF: 30, fF: 140, aB: 150, fB: 172, x: 20, tL: -24, kL: -30, tR: 26, kR: 8 };
const DAY0 = { torso: -8, aF: 30, fF: 130, aB: 20, fB: 126, ...CROUCH }, DAY1 = { torso: 18, aF: 72, fF: 76, aB: 66, fB: 72, x: 14, ...TAN }; // đẩy hai tay
const GIO = { torso: -6, head: -8, aF: 158, fF: 172, aB: 30, fB: 96 }, GIO2 = { torso: -6, head: -10, aF: 150, fF: 170, aB: 138, fB: 162 }; // giơ một tay, giơ hai tay
const AN0 = { torso: 10, ...CROUCH, aF: 44, fF: 116, aB: 30, fB: 118 }; // gom khí trước bụng

const CHUNG = {
  ...HURT, jump: JUMP, idle: { loop: 1, f: () => ({}) }, 
  guard: { k: [[1e9, { torso: -4, head: 6, ...CHE, aF: 58, fF: 164, tL: -28, kL: -36, tR: 34, kR: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, blink: 1 }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 24, aB: -10, fB: 0 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 20, aB: -8, fB: 0, blink: 1 }]] }
};

/* ---------- dạng 1: quyền anh và khí công ---------- */
// nhún liên tục như trên võ đài: gối nén rồi bật, hai tay trễ nửa nhịp, thân đung đưa tới lui chậm hơn
const nhunVo = t => { const q = t * .24, n = (1 - Math.cos(q)) / 2, w = Math.sin(q * .5), tre = Math.sin(q - .9); return { y: -Math.max(0, n - .55) * 12, tL: -24 - 12 * (1 - n), kL: -40 - 17 * (1 - n), tR: 28 + 11 * (1 - n), kR: -9 * (1 - n), torso: 11 + w * 4, head: -5 - w * 2, aF: 46 + tre * 6, fF: 122 - tre * 8, aB: -6 - tre * 4, fB: 122 + tre * 5 }; };
const A1 = {
  ...CHUNG, idle: { loop: 1, f: nhunVo }, run: { loop: 1, f: t => runPose(t, 22) },
  j1: { n: 'Jab', k: [[2, { torso: -4, ...CHE }], [3, JAB, { hit: [28, 158, 1], gio: 1 }], [5, { ...JAB, torso: 10 }]] },
  j2: { n: 'Cross', k: [[3, { torso: -8, ...CHE, aB: 4, fB: 124 }], [3, CROSS, { hit: [32, 166, 1], gio: 1 }], [6, { ...CROSS, torso: 18 }]] },
  j3: { n: 'Hook', k: [[4, HOOK0], [3, HOOK1, { hit: [34, 156, 2], gio: 1 }], [7, { ...HOOK1, torso: 14 }]] },
  j4: { n: 'Uppercut', k: [[6, UP0], [4, UP1, { hit: [56, 172, 4, 'launch'], gio: 1, streak: 1, tung: [5, 9] }], [14, { ...UP1, torso: -8 }]] },
  wj: { n: 'Móc Hàm Bật Nhảy', air: 1, k: [[6, { ...UP0, x: 8 }], [5, { ...UP1, torso: -14, tL: 10, kL: -50, tR: 44, kR: -20 }, { hit: [52, 160, 2, 'launch'], gio: 1 }], [16, { ...UP1, torso: -6, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  sj: { n: 'Móc Gan', k: [[6, { torso: 24, ...CROUCH, aF: 40, fF: 150, aB: -30, fB: 60 }], [4, { torso: 34, ...CROUCH, aF: 30, fF: 146, aB: 40, fB: 62, x: 22 }, { hit: [44, 160, 3, 'down'], gio: 1 }], [12, { torso: 28, ...CROUCH, aF: 30, fF: 146, aB: 40, fB: 62, x: 22 }]] },
  kj: { n: 'Búa Trời', air: 1, k: [[6, { ...GIO2, torso: -14, tL: 10, kL: -70, tR: 56, kR: -40 }], [8, { torso: 34, aF: 48, fF: 54, aB: 40, fB: 50, tL: -14, kL: -70, tR: 46, kR: -40, x: 14 }, { hit: [50, 172, 5, 'down'], gio: 1 }], [9, { torso: 16, aF: 40, fF: 70, tL: -18, kL: -40, tR: 40, kR: -6, x: 14 }]] },
  u: { n: 'Chưởng Khí', k: [[10, AN0, { tu: 10 }], [5, DAY1, { fn: a => chuongKhi(a) }], [17, { ...DAY1, torso: 12 }]] },
  wu: { n: 'Liên Hoàn Quyền', k: [[6, { torso: 14, ...CROUCH, ...CHE }, { fn: a => luotToi(a) }], ...[0, 1, 2, 3, 4, 5].map(i => [4, i % 2 ? CROSS : JAB, { fn: a => lienHoan(a, i) }]), [5, UP0], [5, UP1, { fn: a => lienHoan(a, 9) }], [13, { ...UP1, torso: -6 }]] },
  su: { n: 'Lách Phản Đòn', k: [[26, k => ({ torso: 8 + Math.sin(k * .3) * 22, head: -4 - Math.sin(k * .3) * 10, ...CHE, tL: -48, kL: -58, tR: 52, kR: 2 }), { fn: a => { a.neT = T + 26; whoosh(); } }], [10, { torso: 6, ...CHE }]] },
  pc: { n: 'Đấm Trả', k: [[3, { ...HOOK0, ...CROUCH }], [5, { ...CROSS, x: 34, torso: 30 }, { fn: a => damTra(a) }], [14, { ...CROSS, x: 30, torso: 20 }]] },
  i: { n: 'Xem Tarot', k: [[14, { torso: 4, aF: 60, fF: 118, aB: 50, fB: 116 }, { say: 'Để xem số mày tới đâu.', dark: 130 }], [104, { torso: 0, head: 2, aF: 84, fF: 104, aB: 40, fB: 126 }, { fn: a => xemTarot(a) }], [14, {}]] },
  dash: { n: 'Bước Lướt', k: [[2, { torso: 20, ...CROUCH, ...CHE }], [8, { torso: 26, head: -10, ...CHE, tL: -50, kL: -76, tR: 58, kR: 16, fL: 30, al: .8 }, { blink: 1 }], [4, { torso: 8, ...CHE }]] },
  win: { n: 'Thắng', k: [[14, CHE], [90, { torso: -4, head: -8, aF: 150, fF: 172, aB: 10, fB: 90 }, { say: 'Về phòng, hết giờ giới nghiêm rồi.' }], [16, {}]] }
};

/* ---------- dạng 2: người thần, đá vàng và hào quang ---------- luôn lơ lửng (y của IDLES[2]) */
const BONG = { tL: -20, kL: -48, tR: 34, kR: -22 }, TREO = { y: -34 }; // chân buông khi ra đòn
const CHI = { torso: 10, head: -4, aF: 78, fF: 86, aB: -46, fB: -6, x: 8, da: 0, ...BONG }, CHI0 = { torso: -10, head: 6, aF: 26, fF: 126, aB: -40, fB: 10, da: 0, ...BONG }; // chỉ tay ra lệnh
const NANG = { torso: -10, head: -8, aF: 128, fF: 152, aB: -60, fB: -26, da: 0, ...BONG }, NANG2 = { torso: -12, head: -12, aF: 138, fF: 160, aB: 128, fB: 152, da: 0, ...BONG }, AP = { torso: 14, aF: 66, fF: 96, aB: 58, fB: 92, x: 6, da: 0, ...BONG }; // nâng một tay, nâng hai tay, ép hai tay vào
const GAT = { torso: 16, aF: 34, fF: 40, aB: -56, fB: -20, x: 10, da: 0, ...BONG };
const A2 = {
  ...CHUNG,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 24), c = Math.sin(t / 24 - .8); return { y: -34 - s * 5, torso: -7 + c * 1.5, head: 9 - c * 2, aF: 62 + c * 3, fF: 104 + s * 4, aB: -48 + c * 3, fB: -14 + s * 5, tL: -12 + c * 3, kL: -34 + s * 5, tR: 40 + s * 2, kR: -34 + c * 5 }; } },
  run: { loop: 1, f: t => { const s = Math.sin(t / 15), c = Math.sin(t / 15 - .9); return { y: -36 - s * 4, torso: 24 + s * 1.5, head: -12, tL: -40 + c * 4, kL: -66 + s * 4, tR: 6 + c * 3, kR: -42 + s * 4, aF: 40 + c * 3, fF: 74, aB: -62 + s * 3, fB: -30 + c * 3 }; } }, // lướt đi trên không
  guard: { k: [[1e9, { torso: -4, head: 4, aF: 66, fF: 150, aB: 44, fB: 138, da: 0, ...BONG }]] },
  lose: { n: 'Thua', k: CHUNG.lose.k.map(([n, p]) => [n, { ...p, y: 0, da: 0 }]) },
  j1: { n: 'Thạch Phi', k: [[3, CHI0], [3, CHI, { fn: a => thachPhi(a, 0) }], [9, { ...CHI, torso: 6 }]] },
  j2: { n: 'Song Thạch', k: [[4, { ...CHI0, aB: 34, fB: 118 }], [3, { ...CHI, torso: 16, aF: 20, fF: 60, aB: 66, fB: 74 }, { fn: a => thachPhi(a, 1) }], [9, { ...CHI, torso: 12, aF: 20, fF: 60, aB: 66, fB: 74 }]] },
  j3: { n: 'Quang Luân Trảm', k: [[5, { ...NANG, torso: -14 }], [4, GAT, { hit: [36, 214, 2], fn: a => luanTram(a) }], [10, { ...GAT, torso: 10 }]] },
  j4: { n: 'Thạch Kẹp', k: [[7, { ...AP, torso: -8, aF: 104, fF: 120, aB: -84, fB: -60 }, { tu: 7 }], [5, AP, { fn: a => thachKep(a) }], [16, { ...AP, torso: 8 }]] },
  wj: { n: 'Trụ Trời Dựng', k: [[7, { ...GAT, torso: 20, aF: 10, fF: 30 }], [5, NANG, { fn: a => truTroi(a) }], [16, { ...NANG, torso: -6 }]] },
  sj: { n: 'Luân Lướt Đất', k: [[6, { ...CHI0, torso: -4 }], [4, GAT, { fn: a => luanDat(a) }], [14, { ...GAT, torso: 10 }]] },
  kj: { n: 'Thạch Giáng', air: 1, k: [[6, { ...NANG2, y: 0 }], [8, { ...AP, y: 0, torso: 24, aF: 48, fF: 58, aB: 40, fB: 52 }, { fn: a => thachGiang(a) }], [9, { ...BONG, y: 0, torso: 10, aF: 46, fF: 66, da: 0 }]] },
  u: { n: 'Quang Luân Hồi', k: [[9, { ...NANG, torso: -16, aF: 112, fF: 170 }, { tu: 9 }], [5, CHI, { fn: a => luanHoi(a) }], [20, { ...CHI, torso: 6 }], [8, {}]] },
  wu: { n: 'Mưa Thạch Kim', k: [[10, NANG2, { say: 'Trời sập đây.' }], [36, { ...NANG2, torso: -15 }, { fn: a => muaThach(a) }], [10, {}]] },
  su: { n: 'Thạch Lao', k: [[10, NANG, { say: 'Đứng yên.' }], [30, { ...CHI, aF: 86, fF: 96 }, { fn: a => thachLao(a) }], [16, AP], [12, {}]] },
  i: { n: 'Bàn Tay Khí', k: [[16, { ...AP, torso: -8, aF: 30, fF: 110, aB: -70, fB: -40 }, { say: 'Lui xuống.', dark: 70, tu: 16 }], [6, CHI, { fn: a => banTayKhi(a) }], [34, { ...CHI, torso: 14 }], [12, {}]] },
  si: { n: 'Ngã Ba KTX Khu B', k: [[2, {}, { ultStart: 'ktx' }], [10, {}]] },
  dash: { n: 'Lướt Sáng', k: [[2, { torso: 22, ...BONG, da: 0 }], [8, { torso: 34, head: -16, tL: -54, kL: -74, tR: -20, kR: -52, aB: -74, fB: -50, aF: -40, fF: -10, da: 0, al: .8 }, { blink: 1 }], [4, { torso: 6 }]] },
  win: { n: 'Thắng', k: [[14, NANG2], [90, { torso: -10, head: 12, aF: 96, fF: 112, aB: -84, fB: -60, tL: -6, kL: -22, tR: 36, kR: -44 }, { say: 'Trời đã định. Ngươi thua.' }], [16, {}]] }
};
