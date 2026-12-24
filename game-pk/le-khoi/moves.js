// Dữ liệu animation của Lê Khôi. Mỗi frame chính: [số frame ở 60fps, tư thế thay đổi, sự kiện].
// hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]. axA: hướng cán rìu (0 = chĩa xuống, 90 = ngang ra trước, 180 = dựng đứng).
// Bruiser: dạng 1 ra đòn chậm mà nặng; dạng 2 Asgardian Overdrive đổi toàn bộ sang tốc độ cao.
const runPose = (t, lean) => { // bước nặng, rìu vác vai
  const a = t / 6, l = q => { const h = 6 + 34 * Math.sin(q); return [h, h - 16 - 42 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: lean, head: -lean * .4, y: -Math.abs(Math.cos(a)) * 3, tR, kR, tL, kL, fR: -kR * .3, fL: -kL * .3, aB: -10 + Math.sin(a) * 34, fB: 40 + Math.sin(a) * 28, aF: 40 - Math.sin(a) * 4, fF: 120 - Math.sin(a) * 5, axA: 230 + Math.cos(a * 2) * 3 };
};
const HURT = {
  hit: { n: 'Trúng đòn', k: [[4, { torso: -18, head: -14, aB: 20, fB: 60, aF: 40, fF: 80, axA: 120, x: -8, tL: -30, kL: -4 }], [12, { torso: -12, head: -8, aF: 34, fF: 76, x: -10 }]] },
  stun: { n: 'Tê liệt', k: [[30, { torso: -10, head: 10, aF: 20, fF: 40, axA: 60, aB: -10, fB: 0, x: -6, blink: 1 }], [30, { torso: -6, head: -8, aF: 24, fF: 44, x: -6 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { rot: -38, x: -24, y: -70, tL: 40, kL: -10, tR: 66, kR: 20, aB: 80, fB: 110, aF: 70, fF: 110, axA: 140, head: -16 }], [12, { rot: -72, x: -60, y: -84, tL: 30, kL: -14, tR: 52, kR: 20, aB: 90, fB: 120, aF: 80, fF: 110, head: -12 }], [10, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100 }]] },
  down: { n: 'Ngã và dậy', k: [[8, { rot: -88, x: -86, y: 60, tL: 6, kL: -8, tR: 22, kR: 6, aB: 70, fB: 100, aF: 60, fF: 100, axA: 100 }], [34, { rot: -90, x: -88, y: 62, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104 }], [14, { rot: -24, x: -72, y: 4, torso: 26, tL: 20, kL: -84, tR: 84, kR: -6, aB: -40, fB: -40, aF: 40, fF: 80, axA: 150 }], [8, { x: -60, torso: 8 }]] }
};
const JUMP = { air: 1, k: [[8, { tL: -10, kL: -62, tR: 58, kR: -12, fL: 30, fR: 8, aB: -58, fB: -30, torso: 4, aF: 120, fF: 160, axA: 210 }], [18, { tL: 22, kL: -58, tR: 62, kR: -20, fL: 30, fR: 10, aB: -72, fB: -50 }], [14, { tL: -18, kL: -34, tR: 32, kR: 12, fL: 14, fR: 0, aB: -96, fB: -110 }]] };
const GUARD = { k: [[1e9, { torso: -6, head: 4, aF: 70, fF: 150, axA: 175, aB: 50, fB: 150, tL: -36, kL: -2, tR: 48, kR: 14 }]] }; // dựng cán rìu chắn trước mặt
const CROUCH = { tL: -62, kL: -20, tR: 68, kR: -14 };
const UP = { aF: 160, fF: 192, axA: 205 }; // giơ rìu qua đầu
const MID = { aF: 96, fF: 96, axA: 92 }; // rìu ngang trước mặt
const LOW = { aF: 40, fF: 48, axA: 74 }; // rìu chúc xuống sau cú bổ
/* dạng 2 cầm rìu lưỡi đôi to và dài hơn: giơ lên thì nắm tay ở trước trán chứ không che mặt, bổ xuống thì lưỡi cắm một phần vào đất, vác chạy thì dựng rìu.
 * fit2 nắn mọi dáng lấy từ dạng 1 theo các giới hạn đó. */
const UP2 = { aF: 126, fF: 150, axA: 198 };
const fit2 = p => {
  const q = { ...p }; if (q.aF > 126) q.aF = 126; if (q.fF > 152) q.fF = 152;
  if (q.axA < 0) { q.aF = 66; q.fF = 128; q.axA = 198; } // lấy đà quét: vung rìu lên cao chứ không kéo lê sau lưng
  if (q.axA !== undefined) q.axA = clamp(q.axA, 80 + (q.torso ?? 4), 200); return q;
};
const fitSet = S => { for (const n in S) { const a = S[n]; S[n] = a.f ? { ...a, f: t => fit2(a.f(t)) } : { ...a, k: a.k.map(([d, p, e]) => e ? [d, fit2(p), e] : [d, fit2(p)]) }; } return S; };
const GLASS = { aB: 150, fB: 115, glint: 1 }; // tay sau đưa lên đẩy gọng kính

/* ---------- dạng 1: chậm, nặng ---------- */
const A1 = {
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: t => { const s = Math.sin(t / 28); return { torso: 4 + s, head: s, aF: 27 + s * 2, fF: 90 + s * 2, axA: 148 + s * 1.5, aB: -28 - s, fB: -34, tL: -42 - s * 1.5, kL: 8, tR: 43 + s * 1.5, kR: 31 }; } }, // chân y như Duy Khương
  run: { loop: 1, f: t => { const q = runPose(t, 12); return { ...q, aF: q.aF - 14, fF: q.fF - 22, axA: 142 + Math.cos(t / 3) * 5 }; } },
  j1: { n: 'Nện Ngang', k: [[5, { torso: -10, aF: 140, fF: 170, axA: 170 }], [4, { torso: 16, ...MID, x: 14 }, { hit: [22, 175, 3], slash: 1 }], [8, { torso: 14, aF: 66, fF: 74, axA: 76, x: 14 }]] },
  j2: { n: 'Nện Ngược', k: [[5, { torso: 16, aF: 34, fF: 44, axA: 70, x: 14 }], [4, { torso: -6, aF: 120, fF: 150, axA: 150, x: 22 }, { hit: [24, 175, 4], slash: -1 }], [8, { torso: -4, aF: 130, fF: 160, axA: 170, x: 22 }]] },
  j3: { n: 'Bổ Búa', k: [[6, { torso: -14, ...UP, x: 22 }], [4, { torso: 26, ...LOW, x: 34, ...CROUCH }, { hit: [30, 180, 5], chop: 1 }], [10, { torso: 20, ...LOW, x: 34 }]] },
  j4: { n: 'Hất Sấm', k: [[6, { torso: 24, aF: 26, fF: 36, axA: 78, x: 34, ...CROUCH }], [5, { torso: -16, ...UP, x: 44 }, { hit: [40, 185, 7, 'launch'], uplift: 1 }], [12, { torso: -8, ...UP, x: 44 }]] },
  sj: { n: 'Quét Sấm', k: [[6, { torso: 24, ...CROUCH, aF: 70, fF: 128, axA: 205 }], [5, { torso: 30, tL: -70, kL: -30, tR: 70, kR: 40, aF: 80, fF: 70, axA: 70, x: 20 }, { hit: [32, 190, 4, 'down'], sweep: 1 }], [12, { torso: 22, ...CROUCH, x: 18 }]] },
  kj: { n: 'Bổ Từ Trên Không', air: 1, k: [[7, { torso: -10, tL: 10, kL: -70, tR: 60, kR: -40, ...UP }], [10, { torso: 24, tR: 60, kR: 20, tL: -20, kL: -60, ...LOW, x: 22 }, { hit: [34, 170, 6, 'down'], chop: 1 }], [9, { torso: 10, tR: 40, kR: 10, tL: -18, kL: -40, x: 22 }]] },
  // Skill 1: ném rìu xuyên thấu, rìu bay ra rồi sét kéo về tay (trúng cả lúc đi lẫn lúc về)
  u: { n: 'Thunder Recall', k: [[9, { torso: -14, aF: 170, fF: 200, axA: 220, head: -4 }], [4, { torso: 22, aF: 92, fF: 92, axA: 92, x: 10 }, { throwAxe: 1 }], [40, { torso: 8, aF: 90, fF: 92, x: 10, noAxe: 1, palm: 1 }], [10, { torso: 4, aF: 70, fF: 120, axA: 168, x: 10 }]] },
  // Skill 2: nhảy lên bổ rìu xuống đất, sóng xung kích hai bên hất tung
  wu: { n: 'Skyfall Cleave', k: [[8, { torso: 20, ...CROUCH, ...LOW }], [10, { torso: -18, y: -120, ...UP, tL: -10, kL: -70, tR: 50, kR: -40, air: true }, { leap: 1 }], [6, { torso: -22, y: -130, ...UP, tL: -10, kL: -70, tR: 50, kR: -40 }], [5, { torso: 30, y: 0, ...LOW, ...CROUCH, x: 30 }, { cleave: 1 }], [18, { torso: 24, ...LOW, ...CROUCH, x: 30 }]] },
  // Skill 3: hoá tia sét lướt ra sau lưng đối thủ, chém chéo
  su: { n: 'Flash Step', k: [[4, { torso: 20, ...CROUCH, al: .4 }, { step: 70 }], [3, { torso: -10, ...UP }], [4, { torso: 22, aF: 66, fF: 70, axA: 72, x: 10 }, { hit: [34, 175, 6], slash: 2 }], [12, { torso: 14, ...LOW, x: 10 }]] },
  // Tuyệt kỹ dạng 1: đẩy kính, màn hình tối đen, cột lôi phạt bổ thẳng xuống chỗ địch đứng
  i: { n: 'Ragnarok Blackout', k: [[10, { ...GLASS, aF: 30, fF: 70 }, { say: 'Tắt đèn.', glintOn: 1 }], [26, { torso: -8, ...UP, aB: -20, fB: 0, head: -10 }, { blackout: 1 }], [8, { torso: 20, aF: 100, fF: 100, axA: 100 }], [20, { torso: 12, ...LOW }]] },
  // W+I: xả hết nấc Overcharge thành vụ nổ sét quanh người
  wi: { n: 'Lôi Bộc', k: [[12, { torso: -6, ...UP, shout: 1 }, { say: 'Overcharge!' }], [6, { torso: 26, ...LOW, ...CROUCH, shout: 1 }, { discharge: 1 }], [18, { torso: 20, ...LOW, ...CROUCH }]] },
  dash: { n: 'Lôi Bộ', k: [[2, { torso: 18, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: 40, fF: 120, axA: 230 }], [8, { torso: 26, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, al: .55 }, { zap: 1 }], [4, { torso: 8 }]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 40, fF: 84, axA: 186 }, { say: 'Mất điện rồi…' }], [14, { torso: 20, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 44, fF: 92, axA: 194 }], [90, { torso: 24, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 44, fF: 94, axA: 198 }]] },
  win: { n: 'Thắng', k: [[14, { ...GLASS, ...UP }], [90, { ...UP, grin: 1, glint: 1, head: -6 }, { say: 'Blackout.' }], [16, {}]] }
};

/* ---------- dạng 2: Asgardian Overdrive. Nhanh, xuyên giáp, mỗi nhát để lại dư chấn sét ---------- */
const sp = (mv, k = .65) => ({ ...mv, k: mv.k.map(([n, p, e]) => e ? [Math.max(2, Math.round(n * k)), p, e] : [Math.max(2, Math.round(n * k)), p]) }); // tăng tốc độ một đòn
const A2 = fitSet({
  ...HURT, jump: JUMP, guard: GUARD,
  idle: { loop: 1, f: () => ({}) }, // đứng yên = đúng ảnh mẫu, nhịp thở do Actor.draw lo
  run: { loop: 1, f: t => { const s = Math.sin(t / 15); return { torso: 13 + s * 1.5, head: -6, y: -30 - s * 3 }; } }, // Lôi Thần: đứng trên mây sét lướt đi, không chạy bộ
  j1: { n: 'Lôi Trảm 1', k: sp(A1.j1).k.map(([n, p, e]) => [n, p, e && { ...e, hit: [26, 180, 3] }]) },
  j2: { n: 'Lôi Trảm 2', k: sp(A1.j2).k.map(([n, p, e]) => [n, p, e && { ...e, hit: [28, 180, 4] }]) },
  j3: { n: 'Lôi Trảm 3', k: sp(A1.j3).k.map(([n, p, e]) => [n, p, e && { ...e, hit: [34, 185, 5] }]) },
  j4: { n: 'Lôi Trảm 4: Hất Trời', k: sp(A1.j4).k.map(([n, p, e]) => [n, p, e && { ...e, hit: [46, 190, 8, 'launch'] }]) },
  sj: { n: 'Quét Lôi', k: sp(A1.sj).k.map(([n, p, e]) => [n, p, e && { ...e, hit: [38, 195, 4, 'down'] }]) },
  kj: { n: 'Giáng Lôi', air: 1, k: sp(A1.kj).k.map(([n, p, e]) => [n, p, e && { ...e, hit: [40, 175, 6, 'down'] }]) },
  u: { n: 'Thunder Recall: Song Lôi', k: [[6, { torso: -14, aF: 170, fF: 200, axA: 220, head: -4 }], [3, { torso: 22, aF: 92, fF: 92, axA: 92, x: 10 }, { throwAxe: 2 }], [30, { torso: 8, aF: 90, fF: 92, x: 10, noAxe: 1, palm: 1 }], [7, { torso: 4, aF: 70, fF: 120, axA: 168, x: 10 }]] },
  wu: { n: 'Skyfall Cleave: Thiên Phạt', k: [[5, { torso: 20, ...CROUCH, ...LOW }], [8, { torso: -18, y: -140, ...UP, tL: -10, kL: -70, tR: 50, kR: -40, air: true }, { leap: 1 }], [4, { torso: -22, y: -150, ...UP, tL: -10, kL: -70, tR: 50, kR: -40 }], [4, { torso: 30, y: 0, ...LOW, ...CROUCH, x: 30 }, { cleave: 2 }], [12, { torso: 24, ...LOW, ...CROUCH, x: 30 }]] },
  su: { n: 'Flash Step: Song Ảnh', k: [[3, { torso: 20, ...CROUCH, al: .4 }, { step: 70 }], [3, { torso: 22, aF: 60, fF: 40, axA: 45, x: 10 }, { hit: [26, 175, 0], slash: 2 }], [3, { torso: 20, ...CROUCH, al: .4 }, { step: 70 }], [3, { torso: 22, aF: 60, fF: 40, axA: 45, x: 10 }, { hit: [34, 175, 8], slash: 2 }], [8, { torso: 14, ...LOW, x: 10 }]] },
  i: { n: 'Ragnarok Blackout', k: [[8, { ...GLASS, aF: 30, fF: 70 }, { say: 'Tắt đèn.', glintOn: 1 }], [22, { torso: -8, ...UP, aB: -20, fB: 0, head: -10 }, { blackout: 2 }], [6, { torso: 20, aF: 100, fF: 100, axA: 100 }], [16, { torso: 12, ...LOW }]] },
  si: { n: 'Mjolnir Execution', k: [[2, {}, { execute: 1 }], [10, {}]] },
  dash: { n: 'Lôi Bộ', k: [[2, { torso: 18, tL: -30, kL: -70, tR: 50, kR: 10, aB: -70, fB: -60, aF: 40, fF: 120, axA: 230 }], [7, { torso: 26, head: -14, tL: -58, kL: -80, tR: 62, kR: 24, fL: 40, aB: -86, fB: -80, al: .45 }, { zap: 1 }], [3, { torso: 8 }]] },
  lose: A1.lose,
  win: { n: 'Thắng', k: [[14, { ...UP }], [90, { ...UP, grin: 1, head: -6, hot: 1 }, { say: 'Sấm đã tắt.' }], [16, {}]] }
});
