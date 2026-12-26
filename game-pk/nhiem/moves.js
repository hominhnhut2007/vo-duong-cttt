// Mỗi khung chính: [số khung ở 60fps, tư thế thay đổi, sự kiện]. hit: [sát thương, tầm, đẩy lùi, kiểu ngã, đánh cả hai phía]
// Dáng gốc (IDLE trong rig.js) là nguyên ảnh dáng đứng, mỗi dạng một ảnh. KICK là nguyên ảnh dáng đá.
// Nhiệm chỉ đánh bằng chân: tay đút túi (POCK), chống hông (HIP_), chống đất hoặc giữ thăng bằng, không bao giờ chạm vào địch.
const POCK = { pk: 1, aF: -30, fF: 50, aB: -12, fB: -6 };
const HIP_ = { hip: 1, aF: -58, fF: 40, aB: 58, fB: -44 };
const BAL = { aF: -52, fF: -34, aB: 58, fB: 84 };                    // dang tay giữ thăng bằng
const runPose = t => { // chạy nước rút: thân đổ trước, gối nâng cao, tay đánh mạnh
  const a = t / 4.4, l = q => { const h = 12 + 46 * Math.sin(q); return [h, h - 20 - 66 * Math.max(0, Math.cos(q))]; };
  const [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { torso: 12, head: -8, air: 1, y: -Math.abs(Math.cos(a)) * 5, tR, kR, tL, kL, aB: Math.sin(a) * 48, fB: 82 + Math.sin(a) * 34, aF: -4 - Math.sin(a) * 48, fF: 78 - Math.sin(a) * 34 };
};
const strollPose = (t, arms = POCK) => { // đi bộ thong thả
  const a = t / 7, l = q => { const h = 4 + 17 * Math.sin(q); return [h, h - 5 - 24 * Math.max(0, Math.cos(q))]; }, [tR, kR] = l(a), [tL, kL] = l(a + Math.PI);
  return { ...arms, torso: -5, tR, kR, tL, kL, by: Math.sin(a * 2) > .3 ? 1 : 0 };
};
const LOW = { tL: -30, kL: -30, tR: 48, kR: -4 };
const STANCE = { tL: -18, kL: -19, tR: 24.6, kR: 2.5 }; // hai chân trong ảnh dáng đứng
const WIDE = { tL: -34, kL: -34, tR: 38, kR: 26 };      // CR7: hai chân dang rộng
const AIR = { air: 1, tL: 6, kL: -58, tR: 58, kR: -18 };
const FALL = { rot: -88, torso: -4, x: -60, y: 74, tL: 6, kL: -8, tR: 20, kR: 2, aB: 12, fB: 38, aF: -16, fF: 16 };
const SIU = { torso: -9, head: -7, ...WIDE, aF: -44, fF: -38, aB: 46, fB: 52 };
const SPIDER = { torso: 76, head: -34, tL: 86, kL: -76, tR: 80, kR: 74, aF: -4, fF: 2, aB: -76, fB: -58 }; // đáp kiểu Người Nhện: một chân gập, một chân duỗi, một tay chống đất, tay kia vung ra sau
const calmIdle = (rest, t, a) => { // xa địch thì thong thả (dạng 1 đút túi, dạng 2 chống hông), địch tới gần thì vào thế thủ như ảnh mẫu
  const w = o => Math.sin(t / 15 - o) > .2 ? 1 : 0, br = { by: w(0), hy: w(.7) - w(0), hd: w(.4) - w(0) }, k = a ? a.calm : 1; if (k < .01) return br; if (k > .99) return { ...br, ...rest };
  const o = { ...br }; for (const n in rest) o[n] = (IDLE[n] || 0) + (rest[n] - (IDLE[n] || 0)) * k; return o;
};
const BASE = {
  run: { loop: 1, f: runPose },
  jump: { air: 1, k: [[8, AIR], [22, { ...AIR, tR: 70, kR: -6 }], [14, { air: 1, tL: -8, kL: -36, tR: 34, kR: 0 }]] },
  hit: { n: 'Trúng đòn', k: [[4, { eye: 2, torso: -34, head: -10, aB: 40, fB: 110, aF: -50, fF: 30, x: -8 }], [12, { eye: 2, torso: -26, aB: 60, fB: 170, aF: -30, fF: 90, x: -10 }]] },
  launch: { n: 'Văng', next: 'down', k: [[10, { eye: 2, rot: -40, x: -24, y: -60, tL: 34, kL: -14, tR: 60, kR: 14, aB: 80, fB: 100, aF: 30, fF: 70 }], [12, { eye: 2, rot: -72, x: -50, y: -40, tL: 26, kL: -14, tR: 48, kR: 14, aB: 70, fB: 90, aF: 10, fF: 50 }], [10, { eye: 2, ...FALL }]] },
  down: { n: 'Ngã', k: [[8, { eye: 2, ...FALL }], [34, { eye: 2, ...FALL }], [14, { rot: -24, torso: 10, x: -50, y: 20, tL: 10, kL: -70, tR: 74, kR: 4, aF: -30, fF: 10, aB: 40, fB: 100 }], [8, { x: -40, torso: -2, ...LOW }]] },
  lose: { n: 'Thua', k: [[14, { eye: 2, torso: -32, head: -10, aF: -40, fF: 40, aB: 40, fB: 100, x: -8 }], [14, { eye: 2, rot: -55, x: -40, y: 40, aF: -30, fF: 30, aB: 40, fB: 80 }], [90, { eye: 2, ...FALL }]] },
  win: { n: 'Siuuu', k: [[9, { ...LOW, torso: 16, aF: -60, fF: -40, aB: -34, fB: 0, eye: 1 }], [9, { air: 1, y: -88, torso: -4, tL: 4, kL: -34, tR: 26, kR: -10, aF: 130, fF: 150, aB: 136, fB: 158, eye: 1 }, { siu: 1 }], [8, { air: 1, y: -52, ...WIDE, torso: 4, aF: 30, fF: 50, aB: 80, fB: 100, eye: 1 }], [5, { ...SIU, torso: 6, dip: 4, eye: 1 }, { siuLand: 1 }], [96, { ...SIU, eye: 1 }]] } // CR7: xoay người trên không, đáp dang chân
};

const KICK = { torso: -16, head: 0, tL: 3, kL: 2.5, tR: 126.9, kR: 113.2, aB: 74.7, fB: 204, aF: -18.4, fF: 126.9 }; // đúng từng pixel ảnh mẫu
const CHAMBER = { ...KICK, tR: 104, kR: 22 };                       // co gối lên trước khi bung
const HIGH = { ...KICK, torso: -30, tR: 146, kR: 142 };             // đá cao quá đầu
const CURL = { air: 1, torso: 60, head: 20, tL: 70, kL: -40, tR: 90, kR: -30, aB: 60, fB: 120, aF: 60, fF: 130, y: 30 };          // cuộn tròn như nhím
const SPRINT_ = { air: 1, torso: 34, head: -14, tL: -50, kL: -78, tR: 66, kR: 10, aB: -58, fB: -40, aF: -78, fF: -60, eye: 1 }; // lao người, tay hất ra sau
const SLIDE = { torso: -40, head: 6, y: 13, tR: 80, kR: 78, tL: 46, kL: -72, aB: 70, fB: 110, aF: -50, fF: -20 }; // xoạc sát đất, chân trước duỗi thẳng
const HEEL = { torso: 22, head: -14, tL: 12, kL: -8, tR: -22, kR: -98, aF: -58, fF: -36, aB: 58, fB: 82, hk: 1 };  // giật gót ra sau lưng
const leg = (tR, kR, torso, x = 0, o) => ({ ...KICK, ...POCK, aF: 6, fF: 54, torso, tR, kR, x, ...o });              // đá mà hai tay vẫn đút túi
/* trồng chuối: người lộn ngược, tay chống sàn. MULE: quay lưng lại địch, hai gót đạp ngược lên trời. MILL: xoay trên đỉnh đầu, hai tay dang giữ thăng bằng, hai chân xoạc ngang làm cánh quạt */
const MULE = { fix: 1, air: 1, rot: 132, y: -20, torso: -6, head: -16, tL: -26, kL: -30, tR: -16, kR: -20, aB: 128, fB: 136, aF: 104, fF: 122 };
const MILL = { fix: 1, air: 1, rot: 178, y: -23, torso: -4, head: 0, tL: -62, kL: -66, tR: 70, kR: 62, aB: 125, fB: 145, aF: 205, fF: 237 };
/* né ngửa người kiểu Ma Trận rồi móc gót: Giác Quan Gai */
const LEAN = { torso: -58, head: -4, tL: 34, kL: -30, tR: 52, kR: -26, aF: -34, fF: -20, aB: 10, fB: 34, eye: 1 };
const COUNTER = [[8, LEAN, { dodge: 1 }], [4, { torso: 8, tL: 10, kL: -6, tR: -18, kR: -70, ...BAL, eye: 1 }], [6, { ...KICK, ...BAL, torso: -30, tR: 122, kR: 112, x: 10, eye: 1 }, { hit: [1, 175, 7, 'down', 1], hook: 1 }], [9, { ...STANCE, torso: -8, eye: 1 }]];

const A1 = {
  ...BASE,
  idle: { loop: 1, f: (t, a) => calmIdle(POCK, t, a) },
  guard: { k: [[1e9, { ...POCK, aF: 6, fF: 54, torso: -12, head: 4, tL: 4, kL: 1, tR: 110, kR: 22 }]] }, // giơ gối, đỡ bằng ống chân, tay vẫn trong túi
  gq: { n: 'Giác Quan Gai', k: COUNTER },
  // ba cú hạ dần cổ, sườn, gối rồi trận mưa chân: hai tay không rời túi quần
  j1: { n: 'Đá Cổ', k: [[4, leg(106, 26, -12)], [4, leg(136, 130, -22, 10), { hit: [30, 150, 2], lunge: 6 }], [4, leg(134, 128, -20, 10)], [4, leg(74, 2, -8, 10)]] },
  j2: { n: 'Đá Sườn', k: [[5, leg(96, -8, -14)], [4, leg(104, 98, -32, 12), { hit: [34, 155, 2], lunge: 6 }], [5, leg(103, 96, -30, 12)], [4, leg(66, -4, -6, 10)]] },
  j3: { n: 'Đá Gối', k: [[5, leg(100, 34, 0)], [5, leg(58, 54, -20, 14, { tL: 12, kL: -14 }), { hit: [38, 160, 3], lunge: 8, snap: 1 }], [5, leg(58, 52, -18, 14, { tL: 12, kL: -14 })], [4, leg(60, 0, -4, 12)]] },
  j4: { n: 'Mưa Cước', k: [
    [4, leg(104, 14, -14), { rain: 1 }],
    [3, leg(112, 106, -20), { hit: [10, 165, 1], lunge: 4 }], [3, leg(134, 128, -24), { hit: [10, 165, 1] }], [3, leg(92, 84, -16), { hit: [10, 165, 1], lunge: 4 }],
    [3, leg(124, 118, -22), { hit: [10, 165, 1] }], [3, leg(74, 68, -14), { hit: [10, 165, 1], lunge: 4 }], [3, leg(116, 108, -20), { hit: [10, 165, 1] }],
    [5, leg(108, -26, 10, 0, { tL: 12, kL: -12 })],
    [7, leg(100, 98, -42, 18), { hit: [60, 180, 7, 'launch'], lunge: 14, thrust: 1, shake: 12 }],
    [6, leg(98, 94, -38, 18)], [9, leg(56, 0, -4, 10)]] },
  sj: { n: 'Quét Trụ', k: [[5, { ...SPIDER, tR: 92, kR: -56, torso: 56 }, { coil: 1 }], [7, { ...SPIDER, torso: 60, tR: 82, kR: 80 }, { hit: [56, 160, 3, 'down'], lunge: 12, sweep: 1 }], [5, { ...SPIDER, torso: 62 }], [8, { torso: 6, ...LOW }]] },
  kj: { n: 'Búa Gót', air: 1, k: [[8, { ...CURL, y: 0, rot: 360, al: -1 }, { ball: 8 }], [10, { air: 1, ...POCK, torso: 14, head: -8, tR: 74, kR: 70, tL: 14, kL: -62 }, { hit: [46, 150, 3], axe: 1 }], [10, AIR]] },
  u: { n: 'Xỏ Háng', k: [[5, { ...POCK, torso: 8, tL: -22, kL: -40, tR: 40, kR: 14 }, { step: 1 }], [5, { ...POCK, torso: 6, tL: 34, kL: -6, tR: -14, kR: -46 }, { step: -1 }], // hai cú đảo chân, xoạc xuyên háng, giật gót cầu gai vào lưng
    [9, SLIDE, { nut: 1 }], [3, { ...LOW, torso: 20, ...BAL }], [7, HEEL, { back: 1 }], [9, { ...STANCE, ...POCK, torso: -4 }]] },
  wu: { n: 'Nghịch Thiên Cước', k: [[4, { ...SPIDER, torso: 40 }, { turn: 1 }], [4, { ...MULE, rot: 104, y: 7, tL: 70, kL: -30, tR: 80, kR: -20 }], // quay lưng, chống tay, hai gót đạp ngược lên trời
    [5, { ...MULE }, { hit: [30, 135, 0, 0, 1], pillar: 1 }], [7, { ...MULE, y: -58, rot: 140 }, { hit: [58, 150, 4, 'launch', 1], pillar: 2, shake: 12 }], [6, { ...CURL, y: -20, rot: 360 }], [9, SPIDER, { land: 1 }]] },
  su: { n: 'Cối Xay Cước', k: [[5, { ...SPIDER }], ...[0, 1, 2, 3, 4, 5].map(i => [4, { ...MILL, ...(i % 2 ? { tL: 62, kL: 56, tR: -58, kR: -62 } : {}) }, { hit: [11, 150, 0, 0, 1], mill: i, up: 1 }]), [6, { ...MILL, tL: 44, kL: 40, tR: 60, kR: 56, rot: 214, y: -8 }, { hit: [42, 170, 6, 'down', 1], millEnd: 1, shake: 12 }], [12, { ...SPIDER, rot: 360 }, { land: 1 }]] },
  wi: { n: 'Một Mình Một Đội', k: [[20, { ...SIU, aF: -30, fF: -14, aB: 34, fB: 42, eye: 1 }, { breath: 1, dark: 26 }], [64, { ...LOW, al: 0 }, { solo: 1, strike: 1 }], [12, { ...SPIDER, al: 1 }, { land: 1 }]] },
  i: { n: 'Phá Rào Âm Thanh', k: [[6, { torso: 16, head: -6, ...LOW, aB: 30, fB: 100, aF: -60, fF: -30 }, { sound: 1 }], [20, { ...STANCE }]] },
  dash: { n: 'Đạp Gió', k: [[2, { air: 1, torso: 12, tL: -32, kL: -66, tR: 50, kR: 6, aF: -50, fF: -20 }], [8, { air: 1, torso: 22, head: -10, tL: -44, kL: -74, tR: 58, kR: 14, aB: 34, fB: 104, aF: -64, fF: -46 }, { gust: 1 }], [4, { torso: -4 }]] }
};

/* ---------- dạng 2: Người Nhím. Cùng bộ xương; bị đánh trúng trước, thấy cú đá sau ---------- */
const volt = (tR, kR, torso, x = 0, o) => ({ ...KICK, ...HIP_, torso, tR, kR, x, eye: 1, ...o }); // đá mà hai tay vẫn chống hông
const DIVE = { air: 1, torso: -26, head: 4, tR: 58, kR: 54, tL: 64, kL: -58, ...BAL, eye: 1 };       // phi cước kiểu Kamen Rider
const TROT = { torso: 24, head: -16, ...LOW, tL: -50, kL: -76, tR: 44, kR: -10, aF: -70, fF: -40, aB: -40, fB: -8, eye: 1 };
const unseen = (p, h) => [4, { ...p }, { ...h, unseen: 1 }];
/* một chu kỳ của một chân, đo theo người chạy nước rút: [thời điểm, đùi, ống chân]. Bàn chân chạm đất quét ra sau đúng bằng quãng người đi tới (18 khung một chu kỳ) nên không trượt */
const STRIDE = [[0, 27, 10], [.13, 6, -10], [.33, -27, -40], [.47, -22, -86], [.62, 20, -84], [.78, 66, -26], [.9, 52, 14]];
const stride = u => { // nối êm qua các mốc (Catmull-Rom), vòng khép kín
  u = (u % 1 + 1) % 1; const n = STRIDE.length, at = i => { const q = STRIDE[(i % n + n) % n], w = Math.floor(i / n); return [q[0] + w, q[1], q[2]]; }; let i = 0; while (i + 1 < n && STRIDE[i + 1][0] <= u) i++;
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], h = c[0] - b[0], t = (u - b[0]) / h, f = k => { const m0 = (c[k] - a[k]) / (c[0] - a[0]) * h, m1 = (d[k] - b[k]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1; }; return [f(1), f(2)];
};
const sprint = u => {
  const [tR, kR] = stride(u), [tL, kL] = stride(u + .5), low = (t, k) => Math.cos(t * R) * LEN.t + Math.cos(k * R) * LEN.k, s = Math.sin((u - .03) * 6.283), hip = 39.5 + .9 * Math.cos(u * 12.566 + .6); // hông giữ độ cao, chỉ nhấp nhô 1 pixel
  return { torso: 11, head: -5, air: 1, y: -Math.max(0, hip - Math.max(low(tR, kR), low(tL, kL))) / SPRK, tR, kR, tL, kL, aF: -4 - 48 * s, fF: 90 - 48 * s, aB: 2 + 48 * s, fB: 98 + 48 * s };
};
const A2 = {
  ...BASE,
  idle: { loop: 1, f: (t, a) => calmIdle(HIP_, t, a) },
  guard: { k: [[1e9, { ...HIP_, torso: -12, head: 4, tL: 4, kL: 1, tR: 110, kR: 22, eye: 1 }]] },
  run: { loop: 1, f: t => ({ ...sprint(t / 18), torso: 32, head: -19 }) }, // chạy nước rút đủ bước, tay đánh so le với chân
  gq: { n: 'Giác Quan Gai', k: COUNTER },
  j1: { n: 'Vô Ảnh Cước 1', k: [[3, { ...HIP_, torso: 2, ...STANCE, eye: 1 }], unseen({ ...HIP_, torso: -2, ...STANCE, eye: 1 }, { hit: [35, 165, 1], lunge: 10 }), [4, volt(132, 124, -22, 10), { show: 1 }], [3, volt(70, 0, -6, 10)]] },
  j2: { n: 'Vô Ảnh Cước 2', k: [[3, volt(66, -10, -4)], unseen(volt(60, -14, -4), { hit: [40, 165, 1], lunge: 10 }), [4, volt(102, 96, -34, 12), { show: 1 }], [3, volt(62, -8, -4, 10)]] },
  j3: { n: 'Vô Ảnh Cước 3', k: [[3, volt(76, -30, 10)], unseen(volt(76, -30, 12), { hit: [45, 170, 1], lunge: 12 }), [4, volt(148, 144, -36, 12), { show: 1 }], [3, volt(80, 6, -8, 10)]] },
  j4: { n: 'Ấn Số 7', k: [[4, volt(100, 0, 6)], // nét ngang rồi nét chéo giáng xuống: số 7 cháy giữa không trung rồi nổ
    [6, volt(112, 108, -26, 12), { hit: [44, 175, 1], lunge: 12, seven: 1 }], [4, { ...HIP_, air: 1, y: -34, torso: -30, tR: 160, kR: 154, tL: 12, kL: -40, x: 12, eye: 1 }],
    [6, { ...HIP_, torso: 20, tR: 54, kR: 48, tL: 16, kL: -22, x: 14, eye: 1 }, { hit: [50, 175, 1], seven: 2, shake: 8 }], [12, { ...HIP_, ...LOW, torso: 12, x: 14, eye: 1 }], [7, { ...HIP_, x: 8, eye: 1 }]] },
  sj: { n: 'Lằn Chớp', k: [[3, { ...TROT }], [13, { torso: -46, head: 12, y: 13, tR: 82, kR: 80, tL: 52, kL: -70, aB: 66, fB: 96, aF: -60, fF: -34, eye: 1 }, { akira: 1 }], [9, { torso: -14, ...WIDE, tR: 52, kR: 44, ...BAL, eye: 1 }, { skid: 1 }]] },
  kj: { n: 'Sao Băng Cước', air: 1, k: [[5, { ...CURL, y: 0, eye: 1 }, { charge7: 1 }], [16, DIVE, { meteor: 1, strike: 1 }], [7, { ...AIR, eye: 1 }]] },
  // U: bắn gai kéo tơ, chạy vòng quấn, điện chạy dọc tơ, đạp dây kéo địch về rồi đạp thẳng
  u: { n: 'Trói Điện', k: [[5, volt(100, -10, -8)], [8, volt(106, 100, -26, 6), { hook7: 1 }], [26, { ...TROT, al: 0 }, { wrap: 1, strike: 1 }], [5, volt(66, 40, 14, 0, { al: 1 }), { yank: 1 }], [7, volt(102, 98, -40, 14), { hit: [104, 185, 9, 'launch'], lunge: 12, thrust: 1, shake: 14 }], [9, { ...HIP_, torso: -6, eye: 1 }]] },
  wu: { n: 'Gai Thăng Thiên', k: [[5, volt(108, 10, -6)], [6, volt(34, 6, 16, 0, { tL: 14, kL: -16 }), { hit: [52, 185, 1, 'launch'], stairs: 1, shake: 10 }], [10, { ...runPose(4), torso: 4, y: -60, eye: 1 }, { climb: 1 }], [5, { ...HIP_, air: 1, y: -196, torso: -28, tR: 158, kR: 152, tL: 20, kL: -44, eye: 1 }, { above: 1 }], [6, { ...HIP_, torso: 20, tR: 56, kR: 50, tL: 20, kL: -60, air: 1, y: -4, eye: 1 }, { hit: [102, 175, 4, 'down', 1], stomp: 1 }], [11, { ...SPIDER, eye: 1 }]] },
  su: { n: 'Vạn Gai', k: [[7, volt(92, -20, 8)], [9, volt(118, 112, -26), { quills: 1 }], [7, volt(92, 86, -20), { flick: 1 }], [6, volt(136, 130, -30), { flick: 2 }], [7, volt(104, 100, -40, 10), { flick: 3, shake: 6 }], [16, { ...HIP_, torso: -6, eye: 1 }]] },
  wi: { n: 'Bất Khả Xúc', k: [[16, { ...HIP_, torso: -8, head: 5, eye: 1 }, { ghost: 1, dark: 18 }]] },
  boom: { n: 'Nổ Dấu', k: [[5, volt(118, 16, -10)], [6, volt(30, 4, 18, 0, { tL: 16, kL: -20 }), { detonate: 1, shake: 14 }], [12, { ...HIP_, torso: -4, eye: 1 }]] },
  i: { n: 'Thất Ảnh', k: [[11, { ...LOW, torso: 18, ...BAL, eye: 1 }, { say: 'Đếm tới bảy.', dark: 74 }], [68, { ...LOW, torso: 10, al: 0, eye: 1 }, { seven7: 1, strike: 1 }], [13, { ...SPIDER, al: 1, eye: 1 }]] },
  si: { n: 'Siêu Phẩm Phút 90', k: [[2, { ...HIP_, eye: 1 }, { goal: 1 }], [10, { ...HIP_ }]] },
  dash: { n: 'Thuấn Bộ', k: [[2, { air: 1, torso: 16, tL: -32, kL: -66, tR: 50, kR: 6, aF: -50, fF: -20, eye: 1 }], [7, { ...SPRINT_ }, { warp: 1 }], [3, { ...HIP_, torso: -4, eye: 1 }]] }
};
/* đang Bất Khả Xúc: chỉ đi bộ chống hông */
const A2X = { ...A2, idle: { loop: 1, f: t => ({ ...HIP_, torso: -7, head: 4, eye: 1, by: Math.sin(t / 12) > .2 ? 1 : 0 }) }, run: { loop: 1, f: t => ({ ...strollPose(t, HIP_), torso: -7, head: 4, eye: 1 }) } };
