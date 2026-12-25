// Dữ liệu animation của Phôi. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía].
// Góc tay tính theo thân: nằm ngang ra trước = 90 - torso. Cẳng tay (fB, fF) luôn lớn hơn hoặc bằng cánh tay (aB, aF): khuỷu chỉ gập ra trước.
const runPose = (t, lean) => {
  const a = t / 5, l = q => { const h = 10 + 44 * Math.sin(q); return [h, h - 20 - 52 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI), S = Math.sin(a);
  return { torso: lean, head: -lean * .5, y: -Math.abs(Math.cos(a)) * 4, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -8 + S * 40, fB: 66 + S * 34, aF: -4 - S * 38, fF: 74 - S * 32 };
};
const CROUCH = { tL: -58, kL: -64, tR: 62, kR: -6 }, WIDE = { tL: -44, kL: -50, tR: 46, kR: 6 }, STEP = { tL: -30, kL: -38, tR: 32, kR: 10 };
const hurtSet = () => ({
  hit: { n: 'Trúng đòn', k: [[4, { torso: -18, head: -12, aB: 10, fB: 50, aF: 40, fF: 110, x: -8, tL: -30, kL: -36, shout: 1 }], [12, { torso: -12, head: -8, aF: 34, fF: 100, x: -10, shout: 1 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, head: -16, shout: 1 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12, shout: 1 }], [10, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 80, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, blink: 1 }], [34, { rot: -90, x: -88, y: 81, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104, blink: 1 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 30, fF: 80 }], [8, { x: -60, torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, blink: 1 }], [14, { torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 24, aB: -10, fB: 0, blink: 1 }], [90, { torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 20, aB: -8, fB: 0, blink: 1 }]] }
});
/* vung búa: hai tay đất nung là hai cái búa. DAM: đấm thẳng tay trước; CHEO: đấm chéo tay sau; GIO: giơ búa; NEN: nện xuống */
const DAM = { torso: 16, head: -8, aF: 74, fF: 78, aB: -44, fB: 34, x: 16, ...STEP }, CHEO = { torso: 22, head: -10, aB: 68, fB: 72, aF: -8, fF: 88, x: 20, ...WIDE }, GIO = { torso: -14, head: 4, aF: 150, fF: 178, aB: 20, fB: 96, ...STEP }, NEN = { torso: 34, head: -14, aF: 44, fF: 50, aB: -36, fB: 20, x: 24, ...CROUCH }, SONG = { torso: 20, head: -10, aF: 72, fF: 76, aB: 66, fB: 72, x: 26, ...WIDE }, THU2 = { torso: -8, head: 2, aF: 0, fF: 108, aB: -20, fB: 96, ...STEP };
const BONG = { al: 0, dep: .1, torso: 20, head: 8, tL: -20, kL: -40, tR: 40, kR: -10, aF: 10, fF: 30, aB: -10, fB: 10 };
const RAI = { torso: -8, head: -6, aF: 40, fF: 118, aB: 16, fB: 104 };
const bo = two => ({
  ...hurtSet(),
  idle: { loop: 1, f: (t, a) => a.vo && a.form === 1 ? { ...KHOANH, torso: KHOANH.torso + Math.sin(t / 26) } : { torso: IDLES[two ? 2 : 1].torso + Math.sin(t / 24) * 1.2 } },
  run: { loop: 1, f: t => runPose(t, two ? 16 : 20) },
  jump: { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, aB: -40, fB: 10, torso: 4, aF: 40, fF: 110 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, aB: -50, fB: 0, aF: 60, fF: 120 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, aB: -60, fB: -20, aF: 40, fF: 100 }]] },
  guard: { k: [[1e9, { torso: -4, head: 6, aF: 58, fF: 146, aB: 48, fB: 140, ...STEP, tL: -34, kL: -40 }]] }, // hai cẳng tay đất nung khép trước mặt
  j1: { n: 'Búa Tay 1', k: [[3, { torso: -4, aF: 4, fF: 116, aB: 0, fB: 80 }], [3, DAM, { hit: [30, 150, 1], sp: 1 }], [5, { ...DAM, torso: 13, aF: 70, fF: 80 }]] },
  j2: { n: 'Búa Tay 2', k: [[3, { torso: -8, aB: -40, fB: 50, aF: 40, fF: 110 }], [3, CHEO, { hit: [32, 155, 1], sp: 1 }], [5, { ...CHEO, torso: 18 }]] },
  j3: { n: 'Búa Tay 3', k: [[5, GIO], [4, NEN, { hit: [40, 160, 2], sp: 1, slash: [-80, 60] }], [6, { ...NEN, torso: 28 }]] },
  j4: { n: 'Búa Tay 4: Xỉ Nóng', k: [[6, { ...THU2, x: 8 }], [4, SONG, { hit: [66, 180, 14, 'launch'], xi: 1 }], [13, { ...SONG, torso: 15 }]] },
  sj: { n: 'Gạt Xỉ', k: [[5, { torso: 20, ...CROUCH, aF: -30, fF: 20, aB: 20, fB: 90 }], [5, { torso: 34, head: -16, ...CROUCH, aF: 34, fF: 40, aB: -40, fB: 20, x: 18 }, { hit: [42, 175, 5, 'down'], sp: 1, gat: 1 }], [11, { torso: 26, head: -12, ...CROUCH, aF: 50, fF: 62, aB: -30, fB: 30, x: 18 }]] },
  wj: { n: 'Móc Lò', air: 1, k: [[4, { torso: 18, ...CROUCH, aF: -20, fF: 50, aB: -10, fB: 80 }], [5, { torso: -10, head: -8, aF: 132, fF: 160, aB: -40, fB: 30, x: 18, tL: 10, kL: -50, tR: 40, kR: -10 }, { upper: [48, 1] }], [16, { torso: -6, head: -8, aF: 140, fF: 164, aB: -30, fB: 30, x: 18, tL: 10, kL: -60, tR: 50, kR: -20 }]] },
  kj: { n: 'Nện Xuống', air: 1, k: [[6, { torso: -12, aF: 150, fF: 176, aB: 140, fB: 170, tL: 20, kL: -60, tR: 50, kR: -40 }], [8, { torso: 30, aF: 44, fF: 48, aB: 36, fB: 42, tL: -10, kL: -60, tR: 40, kR: -20, x: 16 }, { hit: [48, 170, 6, 'down'], sp: 1, slash: [-80, 60] }], [9, { torso: 16, aF: 34, fF: 50, aB: 20, fB: 50, tR: 40, kR: 10, tL: -18, kL: -40, x: 16 }]] },
  // U: tan thành vũng kim loại, trồi lên sau lưng địch
  u: { n: 'Đổ Khuôn', k: [[5, { torso: 18, head: 8, ...CROUCH, aF: 10, fF: 60 }, { chay: 1 }], [5, BONG], [5, BONG, { troi: 1 }], [7, { torso: 14, ...CROUCH, aF: 10, fF: 90, aB: 0, fB: 80 }], [5, {}]] },
  // S+U: lõi từ, hút địch vào tâm và nhấc nhẹ
  su: { n: 'Lõi Từ', k: [[7, { torso: -6, aF: 30, fF: 110, aB: 10, fB: 90, ...STEP }], [36, { torso: 6, head: -4, aF: 84, fF: 88, aB: -30, fB: 40, ...STEP }, { loi: 1 }], [10, { torso: 2, aF: 50, fF: 90 }]] },
  // W+U: nện đất, đe trồi lên hất địch
  wu: { n: 'Đe Trồi', k: [[7, GIO], [5, NEN, { de: 1 }], [16, { ...NEN, torso: 28 }]] },
  // I: nén nhiệt trong hai nắm tay rồi bung ra
  i: { n: 'Bung Nhiệt', k: [[13, THU2, { nen: 13 }], [6, { ...SONG, shout: 1 }, { bung: 1 }], [17, { ...SONG, torso: 13 }]] },
  dash: { n: 'Lướt', k: [[2, { torso: 24, tL: -30, kL: -70, tR: 50, kR: 10, aB: -50, fB: 0 }], [8, { torso: 30, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -60, fB: -10, aF: 10, fF: 90, al: .85 }, { blink: 1 }], [4, { torso: 8 }]] },
  win: { n: 'Thắng', k: [[14, RAI], [90, { ...KHOANH, calm: 1 }, { say: two ? 'Đúc xong. Hàng lỗi.' : 'Còn thô lắm.' }], [16, {}]] },
});
const A1 = bo(0), A2 = { ...bo(1), si: { n: 'Đúc Nguyên Khối', k: [[2, {}, { ultStart: 1 }], [10, {}]] } };
