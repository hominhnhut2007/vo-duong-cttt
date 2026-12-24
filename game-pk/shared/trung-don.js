/* Trúng đòn, choáng, văng, ngã, đứng dậy: dáng riêng cho từng nhân vật, từng dạng.
 * CHỈ đổi dáng lúc vẽ (motion.js gọi vào đây). Thời gian khựng, chỗ đứng, sát thương vẫn theo moves.js của nhân vật, nên cân bằng không đổi.
 *   - Trúng cao: bật đầu. Trúng giữa: gập bụng. Trúng thấp: khuỵu gối. Trúng liên tiếp thì đổi bên, không lặp một dáng.
 *   - Đường đi là đường cong liền qua mọi dáng, đầu trễ hơn thân, cẳng tay trễ hơn bắp tay, nên không khựng ở giữa.
 *   - Văng, ngã: điểm thấp nhất của cơ thể (tính từ khung xương, khung-xuong.js) luôn đúng độ cao cần có, không lún đất, không lơ lửng.
 * DKDZ và Lê Khôi dạng 2 không dùng lớp này. Động tác nào đã chỉnh tay ở trang chỉnh dáng thì theo bản chỉnh tay.
 * Góc ở đây: 0 = chỉ xuống dưới, dương = về phía trước mặt, tính theo cơ thể (chưa cộng độ nghiêng thân). Tắt thử: TRUNGDON.on = false. */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = v => typeof v === 'number' && isFinite(v), wrap = a => ((a + 180) % 360 + 360) % 360 - 180, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, S = Math.sin;
  const REACT = /^(hit|stun|launch|down)$/, CH = ['T', 'H', 'aF', 'fF', 'aB', 'fB', 'tL', 'kL', 'tR', 'kR', 'rot', 'h', 'tail', 'dy', 'dx'];
  const PAD = { nhut1: 11 }; // người có quần áo dày hơn khung xương: nằm thì kê cao thêm
  const LAG = { H: 1.1, aF: .8, aB: .9, fF: 1.9, fB: 2.1, tail: 2.6 }; // trễ bao nhiêu khung so với thân
  /* dáng trúng đòn: [nghiêng thân, đầu, bắp tay trước, cẳng tay trước, bắp tay sau, cẳng tay sau, khuỵu 0..1, bước lùi chân sau, sụm gối trước] */
  const HIT = {
    thac1: { hi: [[-24, -18, 78, 128, -58, -20, .15, 8, 0], [-16, 16, 40, 84, 60, 120, .2, 4, 0]], mid: [[26, 14, 34, 104, 30, 98, .5, 0, 0], [-15, -8, -20, 24, 62, 128, .3, 8, 0]], lo: [[20, -14, 66, 96, -64, -34, .55, 0, .8]], snap: 3, bounce: .9 }, // béo: ôm bụng, quơ tay giữ thăng bằng
    thac2: { hi: [[-20, -16, 112, 150, -96, -50, .2, 6, 0], [-14, 14, 84, 116, -110, -80, .2, 4, 0]], mid: [[34, 12, 60, 112, -84, -30, .45, 0, 0], [-12, -10, 118, 160, -40, 20, .3, 6, 0]], lo: [[30, -16, 88, 120, -98, -70, .55, 0, .7]], snap: 2.5, bounce: 1.3, tail: 40 }, // người cá: uốn như sóng, vây xoè, đuôi quất
    thac3: { hi: [[-15, -14, 42, 104, 30, 90, .15, 6, 0]], mid: [[12, 10, 24, 80, 20, 70, .3, 4, 0], [-11, 8, 52, 112, 30, 90, .2, 6, 0]], lo: [[14, -8, 18, 74, 20, 70, .45, 0, .45]], snap: 3.5, bounce: .5 }, // giáp nặng: chỉ rung, gươm không rời tay
    nhut1: { hi: [[-22, -16, 70, 160, 34, 128, .1, 8, 0], [-14, 18, 104, 172, 60, 150, .15, 4, 0]], mid: [[24, 6, 58, 150, 40, 132, .4, 2, 0], [-18, 6, 20, 96, 84, 158, .25, 8, 0]], lo: [[18, -12, 80, 130, -40, 10, .5, 0, .9]], snap: 2.5, bounce: 1 }, // co tay che mặt
    nhut2: { hi: [[-30, -14, 96, 122, 70, 104, 0, 0, 0], [-20, 16, 30, 60, 100, 140, 0, 0, 0]], mid: [[34, 10, 70, 96, 58, 86, 0, 0, 0], [-24, 4, 110, 146, -30, 10, 0, 0, 0]], lo: [[26, -14, 50, 80, -50, -20, .3, 0, 0]], snap: 2.5, bounce: 1.4, hover: 16, trail: 34 }, // bay: cả người trôi, chân vung theo
    long1: { hi: [[-26, -8, 26, 60, 74, 158, .15, 12, 0], [-16, 18, 40, 76, 66, 150, .1, 8, 0]], mid: [[22, 14, 20, 48, 36, 112, .4, 4, 0], [-20, -4, 60, 92, 30, 96, .3, 12, 0]], lo: [[16, -10, 58, 80, -46, -8, .7, 0, .6]], snap: 2.5, bounce: .7 }, // tay sau đẩy lại gọng kính
    long2: { hi: [[-18, -6, 44, 80, -40, 10, .3, 14, 0], [-12, 16, 24, 62, -58, -20, .3, 10, 0]], mid: [[28, 0, 10, 40, -30, 20, .7, 8, 0], [-14, 4, 64, 96, -46, -6, .4, 14, 0]], lo: [[30, -16, 40, 62, -70, -40, .9, 0, .4]], snap: 2, bounce: .5 }, // hạ tấn, trượt lùi
    rage1: { hi: [[-20, -20, 6, 16, -20, -8, 0, 5, 0], [-10, 20, 10, 24, -10, 4, 0, 4, 0]], mid: [[22, 20, 20, 30, 14, 26, .15, 0, 0], [-14, 18, 26, 44, -22, -10, .1, 5, 0]], lo: [[14, 16, 24, 34, -16, -6, .35, 0, .7]], snap: 4, bounce: 1.7 }, // mềm oặt, tay buông thõng, đầu lắc theo sau
    rage2: { hi: [[-13, -20, 4, 10, -12, -6, 0, 3, 0], [-8, 20, 4, 12, -8, 0, 0, 2, 0]], mid: [[16, 22, 12, 20, 10, 18, .1, 0, 0]], lo: [[9, 20, 12, 18, -8, 0, .2, 0, .5]], snap: 5, bounce: 2 }, // tỉnh bơ: gần như không thèm đỡ
    khoi1: { hi: [[-26, -14, 62, 96, -52, -20, .2, 10, 0], [-16, 14, 90, 124, -24, 10, .2, 6, 0]], mid: [[28, 8, 4, 28, 36, 104, .5, 4, 0], [20, -10, -26, 4, 40, 80, .4, 6, 0]], lo: [[24, -14, 14, 34, -60, -30, .7, 0, .7]], snap: 3.5, bounce: 1.1 }, // cây rìu nặng kéo lệch người
    tuan1: { hi: [[-13, -20, 76, 168, 62, 160, .15, 5, 0], [-9, 20, 64, 158, 78, 170, .2, 2, 0]], mid: [[20, 6, 50, 152, 44, 146, .4, 0, 0], [-10, 12, 88, 170, 40, 140, .25, 6, 0]], lo: [[12, -8, 74, 160, 40, 130, .5, 0, .6]], snap: 2, bounce: .7 }, // võ sĩ: hai tay vẫn che cằm
    tuan2: { hi: [[-21, -16, 84, 118, -70, -40, .1, 10, 0], [-14, 16, 110, 150, -44, -10, .1, 6, 0]], mid: [[24, 10, 46, 100, -50, -10, .35, 4, 0], [-16, -6, 30, 60, 70, 130, .2, 10, 0]], lo: [[16, -12, 70, 100, -76, -50, .5, 0, .6]], snap: 2.5, bounce: 1 },
    khoa1: { hi: [[-22, -18, 108, 148, -46, -10, .15, 9, 0], [-14, 16, 70, 142, 48, 118, .15, 5, 0]], mid: [[28, 12, 42, 118, 26, 96, .5, 0, 0], [-16, 8, 96, 160, -30, 14, .25, 8, 0]], lo: [[18, -10, 86, 128, -70, -44, .5, 0, .8]], snap: 2.5, bounce: 1.1 }, // ôm chặt cục đá
    khoa2: { hi: [[-24, -10, 66, 92, -60, -32, .05, 4, 0], [-16, 14, 44, 70, -74, -50, .05, 4, 0]], mid: [[22, 8, 52, 84, 40, 76, .1, 0, 0], [-18, -4, 80, 108, -36, -6, .05, 4, 0]], lo: [[18, -12, 60, 84, -48, -20, .2, 0, .3]], snap: 3, bounce: .9, trail: 22 },
    khoax1: { hi: [[-20, -20, 54, 136, -30, 24, .1, 12, 0], [-12, 20, 30, 108, 34, 110, .15, 8, 0]], mid: [[24, 4, 64, 148, 30, 118, .45, 0, 0], [-15, 14, 90, 154, -40, 0, .3, 12, 0]], lo: [[14, -14, 72, 140, -28, 30, .6, 0, .7]], snap: 2, bounce: .9 }, // boxing: lùi một bước rồi vào thế
    khoax2: { hi: [[-30, -14, 98, 116, -88, -66, 0, 0, 0], [-20, 14, 64, 84, -100, -84, 0, 0, 0]], mid: [[30, 14, 64, 82, 54, 76, 0, 0, 0], [-24, -6, 40, 58, 88, 112, 0, 0, 0]], lo: [[22, -14, 58, 76, -66, -46, .15, 0, .2]], snap: 2.5, bounce: 1.2, hover: 20, trail: 30 }, // bị thổi ngược, áo choàng ôm người
    nguyen1: { hi: [[-22, -16, 84, 120, -34, 10, .15, 9, 0], [-13, 16, 40, 98, 58, 122, .15, 6, 0]], mid: [[25, 8, 40, 108, 26, 92, .45, 0, 0], [-15, 8, 86, 130, -30, 14, .3, 10, 0]], lo: [[16, -12, 74, 110, -44, 0, .6, 0, .7]], snap: 2.5, bounce: 1 }, // mềm: trôi theo lực rồi hãm lại
    nguyen2: { hi: [[-12, -12, 30, 96, -40, 0, .15, 7, 0]], mid: [[14, 8, 24, 84, -30, 14, .3, 4, 0], [-9, 6, 34, 100, -44, -8, .2, 7, 0]], lo: [[14, -8, 24, 84, -34, 4, .45, 0, .4]], snap: 3.5, bounce: .5 }, // giáp nặng: chỉ khựng
    nhiem1: { hi: [[-28, -14, -44, 30, 62, 150, .2, 6, 0], [-14, 18, 50, 142, 74, 164, .3, 2, 0]], mid: [[38, 16, 56, 134, 50, 128, .8, 0, 0], [-20, 8, -30, 54, 84, 172, .3, 6, 0]], lo: [[30, 10, 44, 116, -50, -6, .9, 0, .5]], snap: 2, bounce: 1.2 }, // nhím: co cụm lại
    nhiem2: { hi: [[-20, -16, 70, 118, -66, -20, .3, 8, 0], [-12, 14, -60, -14, 80, 140, .3, 6, 0]], mid: [[34, -8, -40, 20, -56, -10, .9, 0, 0], [40, 14, 60, 130, 56, 136, .9, 0, 0]], lo: [[32, -14, 30, 74, -70, -30, 1, 0, .3]], snap: 2, bounce: .8 }
  };
  /* bay: arch ưỡn ngửa, rag mềm oặt, spin lộn vòng, curl cuộn tròn, heavy bay thấp nặng nề. dậy: sit ngồi dậy, kip bật tôm, roll lộn ra sau, knee chống gối, flop giãy như cá, float bay thẳng dậy */
  const FALL = { thac1: ['heavy', 'knee'], thac2: ['arch', 'flop'], thac3: ['heavy', 'knee'], nhut1: ['arch', 'kip'], nhut2: ['spin', 'float'], long1: ['arch', 'roll'], long2: ['spin', 'roll'], rage1: ['rag', 'sit'], rage2: ['rag', 'sit'], khoi1: ['heavy', 'knee'], tuan1: ['arch', 'kip'], tuan2: ['spin', 'sit'], khoa1: ['rag', 'knee'], khoa2: ['arch', 'kip'], khoax1: ['arch', 'roll'], khoax2: ['spin', 'float'], nguyen1: ['arch', 'roll'], nguyen2: ['heavy', 'knee'], nhiem1: ['curl', 'kip'], nhiem2: ['curl', 'roll'] };
  const P = (T, H, aF, fF, aB, fB, tL, kL, tR, kR, rot, h, x) => ({ T, H, aF, fF, aB, fB, tL, kL, tR, kR, rot, h, ...x });
  /* nằm: mỗi kiểu bay để lại một dáng nằm khác nhau */
  const LIE = { arch: P(0, -4, 150, 168, 118, 140, 4, -4, 42, -12, -89, 0), rag: P(3, 10, 96, 104, 170, 178, 2, 0, 14, 8, -90, 0), spin: P(4, 6, 64, 98, 124, 150, 30, -40, 12, 2, -88, 0), curl: P(12, 8, 58, 116, 60, 120, 56, -20, 70, -6, -86, 0), heavy: P(2, 2, 62, 112, 104, 118, 12, 2, 24, 10, -89, 0) };
  const FLY = { // [phần thời gian bay, dáng]; h tính theo đơn vị dáng
    arch: () => [[.16, P(-20, -16, 112, 142, 96, 128, 34, 2, 58, 24, -26, 38)], [.45, P(-24, -14, 150, 172, 136, 160, 40, 6, 66, 34, -54, 74)], [.78, P(-10, 6, 156, 176, 140, 164, 26, 0, 48, 22, -80, 38)], [1, P(6, 14, 128, 150, 108, 134, 34, 8, 54, 20, -90, 0)]],
    rag: () => [[.2, P(18, 20, 84, 92, 76, 84, 48, 6, 60, 14, -14, 34)], [.5, P(24, 22, 108, 118, 98, 110, 62, 10, 74, 20, -44, 62)], [.8, P(8, 8, 132, 146, 124, 140, 46, 14, 56, 20, -76, 32)], [1, P(-6, -12, 150, 168, 150, 170, 38, 22, 48, 28, -92, 0)]],
    spin: () => [[.18, P(-16, -12, 104, 132, 84, 116, 30, -24, 62, 0, -62, 46)], [.45, P(30, 16, 76, 122, 70, 118, 84, -10, 98, 6, -205, 80)], [.75, P(18, 10, 92, 126, 88, 124, 66, -8, 80, 4, -350, 48)], [1, P(4, 8, 108, 134, 116, 144, 40, -10, 34, 6, -448, 0)]],
    curl: () => [[.15, P(24, 14, 54, 120, 56, 124, 66, -26, 82, -14, -48, 30)], [.45, P(56, 20, 60, 130, 60, 132, 98, -8, 108, 2, -230, 66)], [.78, P(54, 20, 60, 130, 60, 132, 98, -8, 108, 2, -385, 34)], [1, P(30, 14, 60, 122, 60, 124, 76, -10, 90, 0, -446, 0)]],
    heavy: () => [[.2, P(-16, -14, 88, 124, 58, 92, 22, -2, 44, 10, -24, 20)], [.48, P(-14, -10, 116, 146, 96, 124, 34, 8, 54, 24, -56, 38)], [.78, P(2, 8, 118, 140, 104, 126, 30, 8, 46, 20, -82, 16)], [1, P(8, 14, 92, 120, 96, 116, 26, 12, 40, 22, -90, 0)]]
  };
  const SQUAT = { c: 1, T: 28, H: -8 };
  const RISE = { // [phần thời gian đứng dậy, dáng]; {c: ..} là chân ở thế hạ thấp của chính nhân vật
    sit: [[.3, P(24, 14, 40, 84, -34, -14, 82, 14, 94, 26, -34, 0)], [.52, P(26, 10, 44, 88, -30, -10, 84, -6, 98, 6, -8, 0)], [.76, { ...SQUAT, aF: 40, fF: 84, aB: 4, fB: 40, rot: 0, h: 0 }]],
    knee: [[.28, P(26, 12, 30, 76, -44, -22, 60, -34, 86, 10, -42, 0)], [.5, P(24, 8, 52, 64, -24, -6, 6, -80, 82, -8, 0, 0)], [.72, P(28, -4, 48, 60, -10, 14, 2, -74, 76, -12, 0, 0)]],
    kip: [[.24, P(34, 18, 150, 186, 142, 180, 104, 26, 116, 38, -112, 0)], [.34, P(24, 10, 154, 188, 146, 184, 116, 66, 126, 78, -108, 0)], [.62, P(-14, -8, 124, 156, 114, 146, 26, -26, 42, -10, -40, 26)], [.83, { ...SQUAT, aF: 66, fF: 110, aB: -46, fB: -10, rot: 0, h: 0 }]],
    roll: [[.2, P(44, 20, 92, 140, 88, 138, 112, 14, 122, 26, -128, 0)], [.42, P(58, 20, 96, 150, 92, 148, 112, -10, 122, 2, -210, 0)], [.64, P(52, 14, 76, 116, 68, 108, 98, -28, 110, -12, -296, 0)], [.84, { ...SQUAT, T: 34, aF: 52, fF: 72, aB: -40, fB: -14, rot: -360, h: 0 }]],
    flop: [[.3, P(26, 12, 70, 104, -40, -10, 78, 12, 92, 24, -36, 0)], [.52, P(28, 6, 58, 90, -46, -20, 84, -4, 98, 10, -8, 0)], [.76, { ...SQUAT, aF: 60, fF: 96, aB: -60, fB: -30, rot: 0, h: 0 }]],
    float: [[.34, P(-8, -10, 60, 76, 44, 60, 14, -6, 26, 6, -66, 18)], [.66, P(-4, -4, 48, 72, -20, 0, 8, -14, 20, -2, -26, 22)], [.86, P(4, 0, 40, 70, -26, -2, 6, -14, 18, -2, -6, 16)]]
  };

  const cfgOf = (a, id) => window.CHINH_EDIT || !TRUNGDON.on || id === 'khuong' ? null : HIT[id + a.form] && !((((window.CHINH || {})[id] || {})[a.form] || {})[a.an]) ? id + a.form : null;
  const rigOf = (id, form) => window.KHUNG && KHUNG.RIG[id] ? KHUNG.RIG[id](form) : null;
  /* dáng của game <-> dáng theo cơ thể */
  const read = (q, c, foot) => { const T = q.torso || 0, w = c.tw * T; return { T, H: q.head || 0, aF: q.aF + w, fF: q.fF + w, aB: q.aB + w, fB: q.fB + w, tL: q.tL, kL: q.kL, tR: q.tR, kR: q.kR, rot: wrap(q.rot || 0), h: Math.max(0, -KHUNG.lowest(c, q, foot)), tail: q.tail || 0, dy: 0, dx: 0 }; };
  function start(a, id, name, opt) {
    const m = a._mo, c = rigOf(id, a.form), B = opt.base(a), stand = { ...B, y: 0, air: false }, foot = 0; if (!c || !m) return null;
    const ft = -KHUNG.lowest({ ...c, hd: [0, 0, 0], sF: [0, 0, 0, 0], sB: [0, 0, 0, 0] }, stand, 0) , base = { ...read(stand, c, ft), h: 0 }, cr = opt.crouch || B;
    const legs = (k, s = 0, b = 0) => ({ tL: B.tL + (cr.tL - B.tL) * k - s, kL: B.kL + (cr.kL - B.kL) * k - s * .4, tR: B.tR + (cr.tR - B.tR) * k + 16 * b, kR: Math.min(B.kR + (cr.kR - B.kR) * k - 26 * b, Math.max(B.tR, B.kR)) });
    const fill = q => { const o = { ...base, ...q }; if (num(q.c)) Object.assign(o, legs(q.c, q.s, q.b)); return o; };
    const from = m.seen && m.seenForm === a.form ? { ...m.seen } : read(a.pose, c, ft), C = HIT[name], k = a.set()[a.an].k, by = a.hurtBy || { h: ['high', 'mid', 'mid', 'low'][Math.abs(Math.round(a.hp)) % 4] }, n = m.hits = (a.an === 'hit' && m.hitAt && m.clock - m.hitAt < 45 ? (m.hits || 0) + 1 : 0); m.hitAt = m.clock;
    const N = k.reduce((s, q) => s + q[0], 0), tail = C.tail || 0, K = []; let hold = null;
    if (a.an === 'hit' && !(a.stun3 > 2)) {
      const set = by.h === 'high' ? C.hi : by.h === 'low' ? C.lo : C.mid, z = set[n % set.length], amp = (by.heavy ? 1.12 : 1) * (n > 5 ? .8 : 1), tr = C.trail || 0, bob = C.hover || 0, dir = Math.sign(z[0]) || -1;
      const fold = z[0] > 0 && by.h !== 'low', X = fill({ dx: tr ? -10 : fold ? -9 : -5, T: z[0] * amp * (fold ? 1.35 : 1.12), H: z[1], aF: z[2], fF: z[3], aB: z[4], fB: z[5], c: z[6], s: z[7], b: z[8] }); if (tr) { X.tL -= dir * -tr * .5; X.tR -= dir * -tr * .8; X.kL = X.tL - 14; X.kR = X.tR - 12; }
      const mixK = (u, j) => { const o = {}; for (const f of CH) o[f] = base[f] + ((X[f] ?? 0) - base[f]) * u; return Object.assign(o, j); }, s = C.snap;
      K.push([s, { ...X, tail: base.tail - tail * dir, dy: -bob * .3 }], [s + 3.2, mixK(.82, { H: base.H + (X.H - base.H) * .5, tail: base.tail - tail * .6 * dir, dy: bob * .5 })], [s + 7, mixK(-.12 * C.bounce, { H: base.H - (X.H - base.H) * .28 * C.bounce, aF: base.aF + (X.aF - base.aF) * .3, fF: base.fF + (X.fF - base.fF) * .34, aB: base.aB + (X.aB - base.aB) * .28, fB: base.fB + (X.fB - base.fB) * .32, tail: base.tail + tail * .45 * dir, dy: bob * .7 })], [Math.max(N - 1.5, s + 9), base]);
    } else if (a.an === 'hit' || a.an === 'stun') { // choáng: 18 khung, người đảo vòng, mắt đầu lắc theo
      const L = 18, shock = id === 'khoi', limp = id === 'rage', hv = name === 'thac3', A = limp ? .6 : hv ? .6 : 1;
      K.push([3, fill({ T: -12 * A, H: -16, aF: 34, fF: 58, aB: -20, fB: 6, c: .15, s: 4 })], [8, fill({ T: 9 * A, H: 17, aF: 20, fF: 40, aB: 12, fB: 34, c: .4, b: .35 })], [13, fill({ T: -7 * A, H: -13, aF: 26, fF: 50, aB: -12, fB: 14, c: .3, s: 5 })], [L, fill({ T: 5 * A, H: 12, aF: 18, fF: 38, aB: 4, fB: 28, c: .35, b: .2 })], [L + 6, fill({ T: -3, H: -6, c: .15 })]);
      hold = shock ? 'shock' : 'sway';
    } else if (a.an === 'launch') {
      const [fly] = FALL[name], up = (by.heavy ? 1.1 : 1) * (id === 'thac' && a.form === 3 ? 1.1 : 1); for (const [u, q] of FLY[fly]()) K.push([Math.max(2, u * N), { ...fill(q), h: q.h * up, tail: base.tail + tail * S(u * 7) }]);
    } else {
      const [fly, up] = FALL[name], lie = fill(LIE[fly]), t1 = k[0][0] + (k[1] ? k[1][0] : 0), pre = up === 'roll' || up === 'kip' ? 9 : 2, R = Math.max(12, N - t1) + pre, b = fly === 'heavy' ? 5 : fly === 'rag' ? 9 : 12, slow = t1 - pre - 6;
      K.push([3.5, { ...lie, T: lie.T - 5, H: lie.H - 12, h: b, aF: lie.aF - 18, fF: lie.fF - 26, aB: lie.aB - 16, fB: lie.fB - 22, tL: lie.tL + 16, kL: lie.kL + 12, tR: lie.tR + 14, kR: lie.kR + 12, rot: lie.rot + 4 }], [8, { ...lie, h: 0, T: lie.T + 3, H: lie.H + 6, tL: lie.tL + 3 }], [11.5, { ...lie, h: b * .25, tL: lie.tL + 6, tR: lie.tR + 5 }], [15, lie]);
      if (up === 'flop') for (const [t, w] of [[18, 1], [21, -1], [24, .8], [27, -.6]]) K.push([t, { ...lie, h: w > 0 ? 13 * w : 0, T: lie.T + 20 * w, tL: lie.tL + 22 * w, kL: lie.kL + 26 * w, tR: lie.tR + 18 * w, kR: lie.kR + 24 * w, aF: lie.aF - 24 * w, H: lie.H - 10 * w, tail: base.tail + 38 * w }]);
      else if (slow > 19) K.push([slow - 1, { ...lie, H: lie.H + 7, T: lie.T + 2, kR: lie.kR - 6, fF: lie.fF + 8 }]); // thở dốc
      K.push([t1 - pre - 2, { ...lie, H: lie.H + (up === 'sit' ? 2 : 10), tR: lie.tR + 14, kR: lie.kR - 12, aB: lie.aB - 10, T: lie.T + 4 }]);
      for (const [u, q] of RISE[up]) K.push([t1 - pre + u * R, fill(q)]);
      K.push([N - .5, { ...base, rot: up === 'roll' ? -360 : 0, h: up === 'float' ? Math.max(0, -(B.y || 0)) : 0 }]);
    }
    /* góc xoay cả người đi theo đường ngắn nhất từ dáng đang có */
    from.rot = K[0][1].rot + wrap(from.rot - K[0][1].rot); if (a.an === 'down') from.h = Math.min(from.h, 14);
    for (const z of K) for (const f of ['tail', 'dy', 'dx']) if (!num(z[1][f])) z[1][f] = base[f];
    return { t1: a.an === 'down' ? k[0][0] + (k[1] ? k[1][0] : 0) : 0, name, an: a.an, K: [[0, from], ...K], N, c, ft, base, B, hold, form: a.form, y0: B.y || 0 };
  }
  /* đường cong đơn điệu từng khúc (Fritsch–Carlson): trơn, không vọt quá dáng đã đặt */
  function sample(K, f, t) {
    const n = K.length - 1; if (t <= K[0][0]) return K[0][1][f]; if (t >= K[n][0]) return K[n][1][f]; let i = 0; while (t > K[i + 1][0]) i++;
    const d = j => (K[j + 1][1][f] - K[j][1][f]) / (K[j + 1][0] - K[j][0]), tan = j => { if (j <= 0) return d(0); if (j >= n) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1][f] + (u3 - 2 * u2 + u) * h * tan(i) + (3 * u2 - 2 * u3) * K[i + 1][1][f] + (u3 - u2) * h * tan(i + 1);
  }
  function tick(a, id, opt) {
    const m = a._mo; if (!m) return; m.clock = (m.clock || 0) + 1; const name = REACT.test(a.an) ? cfgOf(a, id) : null;
    if (name) { if (a.t === 1 || !m.re || m.re.an !== a.an || m.re.form !== a.form) m.re = start(a, id, name, opt); if (m.re) { const k = a.set()[a.an].k; let t = a.ft; for (let i = 0; i < a.i; i++) t += k[i] ? k[i][0] : 0; m.re.t = m.re.an === 'stun' ? a.t : t; m.out = 0; } }
    else if (m.re) { m.last = m.re.form === a.form && m.seen ? { ...m.seen, rot: wrap(m.seen.rot) } : null; m.re = null; m.out = 1; }
    else if (m.out && ++m.out > 9) { m.out = 0; m.last = null; }
  }
  function write(q, o, r, plain) { // dáng theo cơ thể -> dáng của game
    const c = r.c, w = c.tw * o.T, B = r.B; q.torso = o.T; q.head = clamp(o.H, -24, 24);
    q.aF = o.aF - w; q.fF = Math.max(o.fF, o.aF) - w; q.aB = o.aB - w; q.fB = Math.max(o.fB, o.aB) - w; q.tL = o.tL; q.kL = o.kL; q.tR = o.tR; q.kR = o.kR; if (num(q.tail)) q.tail = o.tail; q.rot = Math.abs(wrap(o.rot)) < .3 ? 0 : wrap(o.rot);
    for (const k of ['axA', 'sa', 'bl']) if (num(B[k])) q[k] = B[k] + (q.fF - B.fF) * .85; // rìu, kiếm, gươm theo cổ tay
    if (plain) { if (num(q.x)) q.x += o.dx || 0; return r.y0 || B.air ? q : Object.assign(q, KHUNG.plant(c, q)); } // đứng trên đất: hông tự hạ theo chân, hai bàn chân cùng chạm
    delete q.fxL; delete q.fxR; delete q.hu; if (num(q.flip)) q.flip = Math.abs(o.rot) > 6 || o.kL < -50 && o.tL > -30 ? 0 : B.flip;
    q.kL = Math.min(q.kL, q.tL + (q.flip ? 60 : 0)); q.kR = Math.min(q.kR, q.tR); q.fL = q.fR = 0; q.prone = 1; q.air = o.h > 3; q.y = 0; q.y = -o.h - KHUNG.lowest(c, q, Math.abs(o.rot) > 30 ? r.ft * .8 : r.ft) - (PAD[r.name] || 0) * smooth(Math.abs(q.rot) / 50); return q;
  }
  function shape(a, q, id, opt) {
    const m = a._mo, r = m && m.re; if (!m) return q;
    if (r && r.form === a.form && REACT.test(a.an)) {
      const o = {}, ground = r.an === 'hit' || r.an === 'stun', t = r.t; for (const f of CH) o[f] = sample(r.K, f, Math.max(0, t - (t < 3 ? (LAG[f] || 0) * .35 : LAG[f] || 0)));
      if (r.hold === 'shock') { const j = (m.clock % 2 ? 1 : -1) * 3.5; o.T += j * .5; o.H += j; o.aF += j; o.fF -= j * 1.6; o.aB -= j; o.fB += j * 1.6; } // tê điện: run bần bật
      const z = { ...q };
      write(z, o, r, ground); if (ground) { if (r.y0) z.y = r.y0 + o.dy; else if (o.rot && Math.abs(o.rot) > 1) { z.air = o.h > 3; z.y = 0; z.y = -o.h - KHUNG.lowest(r.c, z, r.ft); } else z.y = 0; z.rot = Math.abs(wrap(o.rot)) > 1 ? wrap(o.rot) : 0; }
      m.seen = o; m.seenForm = a.form; if (!ground) o.h = Math.max(0, o.h); return z;
    }
    const keep = r && !REACT.test(a.an) && m.seen && r.form === a.form; // vừa hết choáng, chưa kịp sang nhịp mới: giữ dáng đang có
    if ((keep || m.out && m.last) && !q.ride && !q.turn && (q.al ?? 1) > .5) { // thoát ra động tác khác: trộn dần, không nhảy dáng
      const c = rigOf(id, a.form), e = keep ? 1 : 1 - smooth(m.out / 9), T0 = q.torso || 0, w0 = c.tw * T0, L = keep ? m.seen : m.last, now = { T: T0, H: q.head || 0, aF: q.aF + w0, fF: q.fF + w0, aB: q.aB + w0, fB: q.fB + w0, tL: q.tL, kL: q.kL, tR: q.tR, kR: q.kR }, z = { ...q };
      for (const k in now) if (num(now[k])) now[k] += (/^[af]/.test(k) ? wrap(L[k] - now[k]) : L[k] - now[k]) * e; const w = c.tw * now.T; z.torso = now.T; z.head = now.H; z.aF = now.aF - w; z.fF = now.fF - w; z.aB = now.aB - w; z.fB = now.fB - w; for (const k of ['tL', 'kL', 'tR', 'kR']) z[k] = now[k]; if (!keep) { m.seen = { ...L, ...now, rot: 0, h: 0 }; m.seenForm = a.form; } return z;
    }
    const c = rigOf(id, a.form); if (c && num(q.aF) && num(q.tL)) { if (m.seenT !== m.clock) { m.seenT = m.clock; m.seen = read(q, c, 0); if (!q.air && !(q.rot)) m.seen.h = 0; m.seenForm = a.form; } } else m.seen = null;
    return q;
  }
  const TRUNGDON = window.TRUNGDON = { on: true, tick, shape, HIT, FALL, FLY, RISE, LIE };
})();
