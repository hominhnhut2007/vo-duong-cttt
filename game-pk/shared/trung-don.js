/* Trúng đòn, choáng, văng, ngã, đứng dậy: dáng riêng cho từng nhân vật, từng dạng.
 * CHỈ đổi dáng lúc vẽ (motion.js gọi vào đây). Thời gian khựng, chỗ đứng, sát thương vẫn theo moves.js của nhân vật, nên cân bằng không đổi.
 *   - Trúng cao: bật đầu. Trúng giữa: gập bụng. Trúng thấp: khuỵu gối. Trúng liên tiếp thì đổi bên, không lặp một dáng.
 *   - Đường đi là đường cong liền qua mọi dáng, đầu trễ hơn thân, cẳng tay trễ hơn bắp tay, nên không khựng ở giữa.
 *   - Văng, ngã: điểm thấp nhất của cơ thể (tính từ khung xương, khung-xuong.js) luôn đúng độ cao cần có, không lún đất, không lơ lửng.
 * DKDZ và Lê Khôi dạng 2 chỉ dùng phần văng, ngã, dậy; dáng trúng đòn của họ ở moves.js. Động tác nào đã chỉnh tay ở trang chỉnh dáng thì theo bản chỉnh tay.
 *   - Văng, ngã, nằm: thân đi theo quỹ đạo đặt sẵn, còn tay chân là búp bê vật lý (RAG): có trọng lượng, quán tính, giới hạn khớp, rơi xuống sàn thì nằm yên trên sàn. Lúc bắt đầu dậy cơ mới siết lại, trộn về động tác đứng dậy.
 * Góc ở đây: 0 = chỉ xuống dưới, dương = về phía trước mặt, tính theo cơ thể (chưa cộng độ nghiêng thân). Tắt thử: TRUNGDON.on = false. */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = v => typeof v === 'number' && isFinite(v), wrap = a => ((a + 180) % 360 + 360) % 360 - 180, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, S = Math.sin;
  const REACT = /^(hit|stun|launch|down|lose)$/, CH = ['T', 'H', 'aF', 'fF', 'aB', 'fB', 'tL', 'kL', 'tR', 'kR', 'rot', 'h', 'tail', 'dy', 'dx'];
  const PAD = { khoa1: 9, nhut1: 11, rage2: 3, nguyen2: 10, khoi2: 8 }; // người có quần áo dày hơn khung xương: nằm thì kê cao thêm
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
    idol1: { hi: [[-13, -20, 76, 168, 62, 160, .15, 5, 0], [-9, 20, 64, 158, 78, 170, .2, 2, 0]], mid: [[20, 6, 50, 152, 44, 146, .4, 0, 0], [-10, 12, 88, 170, 40, 140, .25, 6, 0]], lo: [[12, -8, 74, 160, 40, 130, .5, 0, .6]], snap: 2, bounce: .7 },
    idol2: { hi: [[-13, -20, 76, 168, 62, 160, .15, 5, 0], [-9, 20, 64, 158, 78, 170, .2, 2, 0]], mid: [[20, 6, 50, 152, 44, 146, .4, 0, 0], [-10, 12, 88, 170, 40, 140, .25, 6, 0]], lo: [[12, -8, 74, 160, 40, 130, .5, 0, .6]], snap: 2.5, bounce: 1, hover: 14, trail: 16 },
    tuan2: { hi: [[-21, -16, 84, 118, -70, -40, .1, 10, 0], [-14, 16, 110, 150, -44, -10, .1, 6, 0]], mid: [[24, 10, 46, 100, -50, -10, .35, 4, 0], [-16, -6, 30, 60, 70, 130, .2, 10, 0]], lo: [[16, -12, 70, 100, -76, -50, .5, 0, .6]], snap: 2.5, bounce: 1 },
    apollo1: { hi: [[-18, -20, 60, 140, 10, 60, .1, 10, 0], [-11, 18, 44, 116, 40, 110, .15, 6, 0]], mid: [[22, 6, 50, 140, 40, 120, .4, 0, 0], [-14, 12, 70, 140, 0, 50, .25, 8, 0]], lo: [[13, -10, 60, 130, 0, 50, .5, 0, .6]], snap: 2, bounce: .9 }, // hụt hẫng: tay che, người bật ra sau
    apollo2: { hi: [[-14, -14, 40, 90, 30, 90, .15, 6, 0], [-8, 12, 34, 84, 20, 80, .2, 3, 0]], mid: [[16, 4, 34, 90, 40, 100, .35, 0, 0], [-9, 8, 40, 90, 20, 70, .25, 5, 0]], lo: [[11, -8, 40, 90, 10, 60, .45, 0, .5]], snap: 2, bounce: .6 }, // mặc giáp: lùi ít, giáo vẫn trong tay
    aa1: { hi: [[-18, -20, 60, 140, 10, 60, .1, 10, 0], [-11, 18, 44, 116, 40, 110, .15, 6, 0]], mid: [[22, 6, 50, 140, 40, 120, .4, 0, 0], [-14, 12, 70, 140, 0, 50, .25, 8, 0]], lo: [[13, -10, 60, 130, 0, 50, .5, 0, .6]], snap: 2, bounce: .8 }, // lưng thẳng, bật ra sau rồi lấy lại thế
    aa2: { hi: [[-14, -14, 40, 90, 30, 90, .15, 6, 0], [-8, 12, 34, 84, 20, 80, .2, 3, 0]], mid: [[16, 4, 34, 90, 40, 100, .35, 0, 0], [-9, 8, 40, 90, 20, 70, .25, 5, 0]], lo: [[11, -8, 40, 90, 10, 60, .45, 0, .5]], snap: 2, bounce: .6 }, // lì đòn, lùi ít
    khoa1: { hi: [[-22, -18, 108, 148, -46, -10, .15, 9, 0], [-14, 16, 70, 142, 48, 118, .15, 5, 0]], mid: [[28, 12, 42, 118, 26, 96, .5, 0, 0], [-16, 8, 96, 160, -30, 14, .25, 8, 0]], lo: [[18, -10, 86, 128, -70, -44, .5, 0, .8]], snap: 2.5, bounce: 1.1 }, // ôm chặt cục đá
    khoa2: { hi: [[-24, -10, 66, 92, -60, -32, .05, 4, 0], [-16, 14, 44, 70, -74, -50, .05, 4, 0]], mid: [[22, 8, 52, 84, 40, 76, .1, 0, 0], [-18, -4, 80, 108, -36, -6, .05, 4, 0]], lo: [[18, -12, 60, 84, -48, -20, .2, 0, .3]], snap: 3, bounce: .9, trail: 22 },
    khoax1: { hi: [[-20, -20, 54, 136, -30, 24, .1, 12, 0], [-12, 20, 30, 108, 34, 110, .15, 8, 0]], mid: [[24, 4, 64, 148, 30, 118, .45, 0, 0], [-15, 14, 90, 154, -40, 0, .3, 12, 0]], lo: [[14, -14, 72, 140, -28, 30, .6, 0, .7]], snap: 2, bounce: .9 }, // boxing: lùi một bước rồi vào thế
    khoax2: { hi: [[-30, -14, 98, 116, -88, -66, 0, 0, 0], [-20, 14, 64, 84, -100, -84, 0, 0, 0]], mid: [[30, 14, 64, 82, 54, 76, 0, 0, 0], [-24, -6, 40, 58, 88, 112, 0, 0, 0]], lo: [[22, -14, 58, 76, -66, -46, .15, 0, .2]], snap: 2.5, bounce: 1.2, hover: 20, trail: 30 }, // bị thổi ngược, áo choàng ôm người
    nguyen1: { hi: [[-22, -16, 84, 120, -34, 10, .15, 9, 0], [-13, 16, 40, 98, 58, 122, .15, 6, 0]], mid: [[25, 8, 40, 108, 26, 92, .45, 0, 0], [-15, 8, 86, 130, -30, 14, .3, 10, 0]], lo: [[16, -12, 74, 110, -44, 0, .6, 0, .7]], snap: 2.5, bounce: 1 }, // mềm: trôi theo lực rồi hãm lại
    nguyen2: { hi: [[-12, -12, 30, 96, -40, 0, .15, 7, 0]], mid: [[14, 8, 24, 84, -30, 14, .3, 4, 0], [-9, 6, 34, 100, -44, -8, .2, 7, 0]], lo: [[14, -8, 24, 84, -34, 4, .45, 0, .4]], snap: 3.5, bounce: .5 }, // giáp nặng: chỉ khựng
    nhiem1: { hi: [[-28, -14, -44, 30, 62, 150, .2, 6, 0], [-14, 18, 50, 142, 74, 164, .3, 2, 0]], mid: [[38, 16, 56, 134, 50, 128, .8, 0, 0], [-20, 8, -30, 54, 84, 172, .3, 6, 0]], lo: [[30, 10, 44, 116, -50, -6, .9, 0, .5]], snap: 2, bounce: 1.2 }, // nhím: co cụm lại
    nhiem2: { hi: [[-20, -16, 70, 118, -66, -20, .3, 8, 0], [-12, 14, -60, -14, 80, 140, .3, 6, 0]], mid: [[34, -8, -40, 20, -56, -10, .9, 0, 0], [40, 14, 60, 130, 56, 136, .9, 0, 0]], lo: [[32, -14, 30, 74, -70, -30, 1, 0, .3]], snap: 2, bounce: .8 }
  };
  HIT.khuong1 = HIT.khuong2 = HIT.khoi2 = HIT.tuan2; // ba dạng này nay theo khuôn chung (khung-don.js), bảng trên chỉ còn làm số dự phòng
  /* bay: chuV mông dẫn đầu, tay chân kéo lê phía trước (khuôn chung); arch ưỡn ngửa, rag mềm oặt, spin lộn vòng, curl cuộn tròn, heavy bay thấp nặng nề. dậy: sit ngồi dậy, kip bật tôm, roll lộn ra sau, knee chống gối, flop giãy như cá, float bay thẳng dậy */
  const FALL = { khuong1: ['chuV', 'sit'], khuong2: ['chuV', 'sit'], khoi2: ['chuV', 'knee'], apollo1: ['chuV', 'sit'], apollo2: ['chuV', 'knee'], aa1: ['chuV', 'sit'], aa2: ['chuV', 'knee'], thac1: ['chuV', 'knee'], thac2: ['chuV', 'flop'], thac3: ['chuV', 'knee'], nhut1: ['chuV', 'sit'], nhut2: ['chuV', 'float'], long1: ['chuV', 'sit'], long2: ['chuV', 'sit'], rage1: ['chuV', 'sit'], rage2: ['chuV', 'knee'], khoi1: ['chuV', 'knee'], tuan1: ['chuV', 'sit'], tuan2: ['chuV', 'sit'], khoa1: ['chuV', 'knee'], khoa2: ['chuV', 'sit'], khoax1: ['chuV', 'sit'], khoax2: ['chuV', 'float'], nguyen1: ['chuV', 'sit'], nguyen2: ['chuV', 'knee'], idol1: ['chuV', 'sit'], idol2: ['chuV', 'float'], nhiem1: ['chuV', 'sit'], nhiem2: ['chuV', 'sit'] };
  const P = (T, H, aF, fF, aB, fB, tL, kL, tR, kR, rot, h, x) => ({ T, H, aF, fF, aB, fB, tL, kL, tR, kR, rot, h, ...x });
  /* nằm: mỗi kiểu bay để lại một dáng nằm khác nhau */
  const LIE = { chuV: P(0, 2, -14, -2, -20, -12, 54, -42, 2, -3, -89, 0), arch: P(0, -4, 150, 168, 118, 140, 4, -4, 42, -12, -89, 0), rag: P(3, 10, 96, 104, 170, 178, 2, 0, 14, 8, -90, 0), spin: P(4, 6, 64, 98, 124, 150, 30, -40, 12, 2, -88, 0), curl: P(12, 8, 58, 116, 60, 120, 56, -20, 70, -6, -86, 0), heavy: P(2, 2, 62, 112, 104, 118, 12, 2, 24, 10, -89, 0) };
  const FLY = { // [phần thời gian bay, dáng]; h tính theo đơn vị dáng
    arch: () => [[.16, P(-20, -16, 112, 142, 96, 128, 34, 2, 58, 24, -26, 38)], [.45, P(-24, -14, 150, 172, 136, 160, 40, 6, 66, 34, -54, 74)], [.78, P(-10, 6, 156, 176, 140, 164, 26, 0, 48, 22, -80, 38)], [1, P(6, 14, 128, 150, 108, 134, 34, 8, 54, 20, -90, 0)]],
    chuV: () => [[.12, P(-6, -20, 72, 86, 58, 80, 30, 2, 52, 24, -10, 26)], [.34, P(26, -16, 66, 80, 54, 74, 74, 34, 92, 52, -30, 58)], [.6, P(32, -10, 58, 74, 48, 68, 78, 30, 94, 44, -42, 40)], [.8, P(26, 10, 52, 70, 44, 66, 68, 14, 84, 26, -50, 0)], [1, P(6, 10, 34, 58, 40, 62, 44, -4, 40, 4, -86, 0)]], // mông dẫn đầu bay ra sau, tay chân kéo lê phía trước
    rag: () => [[.2, P(18, 20, 84, 92, 76, 84, 48, 6, 60, 14, -14, 34)], [.5, P(24, 22, 108, 118, 98, 110, 62, 10, 74, 20, -44, 62)], [.8, P(8, 8, 132, 146, 124, 140, 46, 14, 56, 20, -76, 32)], [1, P(-6, -12, 150, 168, 150, 170, 38, 22, 48, 28, -92, 0)]],
    spin: () => [[.18, P(-16, -12, 104, 132, 84, 116, 30, -24, 62, 0, -62, 46)], [.45, P(30, 16, 76, 122, 70, 118, 84, -10, 98, 6, -205, 80)], [.75, P(18, 10, 92, 126, 88, 124, 66, -8, 80, 4, -350, 48)], [1, P(4, 8, 108, 134, 116, 144, 40, -10, 34, 6, -448, 0)]],
    curl: () => [[.15, P(24, 14, 54, 120, 56, 124, 66, -26, 82, -14, -48, 30)], [.45, P(56, 20, 60, 130, 60, 132, 98, -8, 108, 2, -230, 66)], [.78, P(54, 20, 60, 130, 60, 132, 98, -8, 108, 2, -385, 34)], [1, P(30, 14, 60, 122, 60, 124, 76, -10, 90, 0, -446, 0)]],
    heavy: () => [[.2, P(-16, -14, 88, 124, 58, 92, 22, -2, 44, 10, -24, 20)], [.48, P(-14, -10, 116, 146, 96, 124, 34, 8, 54, 24, -56, 38)], [.78, P(2, 8, 118, 140, 104, 126, 30, 8, 46, 20, -82, 16)], [1, P(8, 14, 92, 120, 96, 116, 26, 12, 40, 22, -90, 0)]]
  };
  /* ---------- búp bê vật lý cho tay chân ----------
   * Mỗi tay, chân: gốc (vai, hông) gắn vào thân, khuỷu/gối và bàn tay/cổ chân là hai chất điểm nối bằng thanh cứng (tích phân Verlet). Toạ độ thế giới, đơn vị dáng, sàn ở y = 0, y âm là lên trên.
   * tone: cơ còn gồng bao nhiêu lúc đang bay (0: mềm oặt, 1: giữ nguyên dáng); drag: sức cản, càng lớn tay chân càng dạt về sau khi bay */
  const RAG = { on: true, G: .74, tone: { chuV: .13, arch: .035, rag: .006, spin: .06, curl: .17, heavy: .03 }, drag: { chuV: .985, arch: .985, rag: .99, spin: .985, curl: .985, heavy: .975 } };
  const LIMB = [['aF', 'fF', 0, 150, -75, 205], ['aB', 'fB', 0, 150, -85, 205], ['tL', 'kL', -140, 2, -45, 128], ['tR', 'kR', -140, 2, -45, 128]]; // [khúc trong, khúc ngoài, gập khớp giữa từ..tới, gốc xoay từ..tới]
  const D2R = Math.PI / 180, vec = (a, l) => [Math.sin(a * D2R) * l, Math.cos(a * D2R) * l], turn = ([x, y], a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; }, near = (a, b) => a + 360 * Math.round((b - a) / 360);
  const camX = () => { try { return typeof CAM === 'number' ? CAM : 0; } catch (e) { return 0; } };
  function limbs(c, o) { return [[c.sF[0], c.sF[1], c.sF[2], c.sF[3], 1], [c.sB[0], c.sB[1], c.sB[2], c.sB[3], 1], [c.hxB ?? -c.hx, c.hy, c.L[0], c.L[1], 0], [c.hx, c.hy, c.R[0], c.R[1], 0]].map(([x, y, l1, l2, arm]) => ({ at: turn(arm ? turn([x, y], o.T) : [x, y], o.rot), l: [l1, l2] })); }
  const poseOf = (c, B, o) => { const w = c.tw * o.T; return { ...B, y: 0, x: 0, air: true, torso: o.T, head: o.H, rot: o.rot, aF: o.aF - w, fF: o.fF - w, aB: o.aB - w, fB: o.fB - w, tL: o.tL, kL: o.kL, tR: o.tR, kR: o.kR }; };
  function hipHigh(r, o, contact) { // hông cao bao nhiêu (y): theo dáng đặt sẵn khi còn bay, theo riêng phần thân khi đã nằm (tay chân tự lo)
    const c = r.c, u = Math.hypot(c.hd[0], c.hd[1]) / 62, q = poseOf(c, r.B, o), z = c.hip(q), a = KHUNG.lowest(c, q, Math.abs(o.rot) > 30 ? r.ft * .8 : r.ft) - z, trunk = { ...c, sF: [c.sF[0], c.sF[1], 0, 0], sB: [c.sB[0], c.sB[1], 0, 0], R: [0, 0], L: [0, 0] }, b = contact > 0 ? KHUNG.lowest(trunk, q, 5 * u) - z : a; return -o.h - (a + (b - a) * contact);
  }
  function ragStep(a, r) {
    const c = r.c, o = {}, lose = r.an === 'lose', t = lose ? r.n = (r.n || 0) + 1 : r.t, fly = FALL[r.name][0], down = r.an === 'down' || lose && t > 35, wake = r.an === 'down' ? r.t1 - r.pre : 1e9, u = Math.hypot(c.hd[0], c.hd[1]) / 62; for (const f of CH) o[f] = sample(r.K, f, Math.max(0, t - (f === 'H' ? 1.1 : 0)));
    const contact = lose ? smooth((t - 27) / 8) : down ? 1 - smooth((t - wake) / 9) : smooth((t / r.N - .72) / .26); if (contact > 0) { const D = Math.hypot(c.hd[0], c.hd[1]) + c.hd[2] * .55, up = Math.asin(clamp((c.hd[2] * .52 - 8 * u) / D, 0, .35)) / D2R; o.rot += up * contact; o.T *= 1 - contact * .6; } // nằm thì lưng và mông cùng chạm sàn, đầu kê cao hơn một chút
    const kn = window.KHUNGDON && fly === 'chuV' ? (KHUNGDON.MAU[r.name] || {}).nam || 0 : 0; if (kn) { r.nam = contact; const c0 = r.c0 || (r.c0 = { ...c }), L = (p, q) => p + (q - p) * contact, hB = c0.hxB ?? -c0.hx; if (kn < 3) { c.sF = [L(c0.sF[0], c0.sB[0]), L(c0.sF[1], c0.sB[1]), c0.sF[2], c0.sF[3]]; c.sB = [L(c0.sB[0], c0.sB[0] + (c0.sF[0] - c0.sB[0]) * .3), L(c0.sB[1], c0.sF[1]), c0.sB[2], c0.sB[3]]; } if (kn < 3) c.hd = [c0.hd[0] - 10 * contact, c0.hd[1], c0.hd[2]]; if (kn === 1) { c.hx = L(c0.hx, hB); c.hxB = L(hB, hB + (c0.hx - hB) * .45); } } // nằm ngửa: người lật phẳng, tay chân phía gần đổi xuống mép dưới, phía xa lên mép trên
    const loose = (fly === 'arch' || fly === 'heavy') && down && t < wake ? smooth((t - (lose ? 38 : 3)) / 8) * .06 : 0; if (loose) { o.tR = fly === 'heavy' ? 30 : 42; o.kR = -34; } // nằm rồi thì một gối co hờ, không duỗi đơ cả hai
    const ease0 = num(r.hip0) && t < 9 ? 1 - smooth(t / 9) : 0, hy0 = hipHigh(r, o, contact), hy = hy0 + ((r.hip0 || 0) - hy0) * ease0, hx = a.face * (a.x + camX()) / c.k + (a.pose.x || 0), Lm = limbs(c, o), ankle = Math.max(6.5, r.ft / u * .62) + 9 * contact, knee = 6.5 + 2 * contact, xa = r.nam ? 15 * contact : 0, xR = kn > 1 ? xa : 0, xL = kn > 1 ? 0 : xa, xF = r.name === 'rage1' ? xa : 0, xB = xa - xF, rad = [[5.5 + xF, 6 + xF], [5.5 + xB, 6 + xB], [knee + xL, ankle + xL], [knee + xR, ankle + xR]] /* xa: tay chân phía xa đặt trên sàn cao hơn theo phối cảnh */, nk = turn(turn([c.hd[0], c.hd[1]], o.T), o.rot), hv = turn([0, -c.hd[2] * .55], o.T + o.rot + (r.sim ? r.sim.o.H || 0 : 0)), head = [hx + nk[0] + hv[0], hy + nk[1] + hv[1]], hr = c.hd[2] * .5 + 5 * u;
    let R = r.sim; if (!R || R.face !== a.face || Math.abs(hx - R.hx) > 60) { const old = R; R = r.sim = { face: a.face, hx, hy, L: Lm.map((L, i) => { const [A, F] = LIMB[i], S = [hx + L.at[0], hy + L.at[1]], z = old ? old.o : r.K[0][1], e = turn(vec(z[A], L.l[0]), o.rot), h = turn(vec(z[F], L.l[1]), o.rot), m = [S[0] + e[0], S[1] + e[1]], n = [m[0] + h[0], m[1] + h[1]]; return { S, m, n, pm: [...m], pn: [...n] }; }), o: { ...z0(r) } }; }
    const w0 = RAG.tone[fly], tone = lose && !down ? w0 + (.4 - w0) * (1 - smooth((t - 19) / 7)) : down ? (t < wake ? (fly === 'chuV' ? .07 + .09 * smooth(t / 10) : .004) : smooth((t - wake) / 10)) : t < 5 ? .42 * (1 - t / 5) + w0 : w0 * (fly === 'chuV' ? 1 - contact * .4 : 1 - contact), dr = RAG.drag[fly], out = { ...o };
    R.L.forEach((P, i) => {
      const [A, F, b_, b1, s0, s1] = LIMB[i], b0 = lose && i > 1 ? b_ + (i === 2 ? 118 : 90) * smooth((t - 26) / 9) : b_, L = Lm[i], S = [hx + L.at[0], hy + L.at[1]], arm = i < 2, [l1, l2] = L.l, [r1, r2] = rad[i].map(v => -v * u), up2 = down && t >= wake, gA = up2 ? R.o[A] + clamp(o[A] - R.o[A], -50, 50) : o[A], gF = up2 ? gA + (R.o[F] - R.o[A]) + clamp(o[F] - o[A] - R.o[F] + R.o[A], -50, 50) : o[F], ke = turn(vec(gA, l1), o.rot), kh = turn(vec(gF, l2), o.rot), Tm = [S[0] + ke[0], S[1] + ke[1]], Tn = [Tm[0] + kh[0], Tm[1] + kh[1]];
      const g = RAG.G * u, vm = [(P.m[0] - P.pm[0]) * dr, (P.m[1] - P.pm[1]) * dr], vn = [(P.n[0] - P.pn[0]) * dr, (P.n[1] - P.pn[1]) * dr]; P.pm = [...P.m]; P.pn = [...P.n];
      P.m = [P.m[0] + vm[0], P.m[1] + vm[1] + g]; P.n = [P.n[0] + vn[0], P.n[1] + vn[1] + g];
      for (const [p, T_] of [[P.m, Tm], [P.n, Tn]]) for (const k of [0, 1]) p[k] += (T_[k] - p[k]) * Math.max(tone, i === 3 ? loose : 0, fly === 'chuV' && (i < 2 && kn && !down ? .16 * smooth((t / r.N - .55) / .3) : (i < 2 || i === (kn > 1 ? 3 : 2)) && down && t < wake ? (i < 2 && kn ? .2 + .2 * smooth(t / 8) : .3 * smooth(t / 12)) : 0), /* tay buông xuôi dọc thân, không quật qua đầu rồi kẹt lại */ i > 1 && lose && t > 26 ? .16 * (1 - smooth((t - 40) / 16)) + (i === 2 ? .03 : 0) : 0); // ngã khi đang đứng: chân trượt duỗi ra, không gập kẹt dưới người
      for (let it = 0; it < 6; it++) {
        const stick = (A_, B_, len, wa) => { const dx = B_[0] - A_[0], dy = B_[1] - A_[1], d = Math.hypot(dx, dy) || 1, e = (d - len) / d; A_[0] += dx * e * wa; A_[1] += dy * e * wa; B_[0] -= dx * e * (1 - wa); B_[1] -= dy * e * (1 - wa); };
        stick(S, P.m, l1, 0); stick(P.m, P.n, l2, .45); stick(S, P.m, l1, 0);
        for (const [p, q, f] of [[P.m, P.pm, r1], [P.n, P.pn, r2]]) if (p[1] > f) { p[1] = f; q[1] = p[1] + (p[1] - q[1]) * -.12; q[0] += (p[0] - q[0]) * .3; } // chạm sàn: gần như không nảy, ma sát hãm lại
        if (arm && contact > .2) for (const [p, w] of [[P.n, 1], [P.m, .5]]) { const dx = p[0] - head[0], dy = p[1] - head[1], d = Math.hypot(dx, dy) || 1, R0 = hr * w * contact; if (d < R0) { const e = (R0 - d) / d * .3; p[0] += dx * e; p[1] += (Math.abs(dy) < 3 ? 3 * Math.sign(dy || -1) : dy) * e; } } // tay không úp lên mặt
        /* giới hạn khớp, tính theo cơ thể */
        const body = (p, q) => turn([q[0] - p[0], q[1] - p[1]], -o.rot), ang = v => Math.atan2(v[0], v[1]) / D2R; let x = near(ang(body(S, P.m)), out['_' + A] ?? R.o[A]), lim = arm ? o.T * -1 : 0, xx = clamp(x, s0 + lim, s1 + lim);
        if (xx !== x) { const e = turn(vec(xx, l1), o.rot), M0 = P.m; P.m = [S[0] + e[0], S[1] + e[1]]; P.n = [P.n[0] + (P.m[0] - M0[0]) * .5, P.n[1] + (P.m[1] - M0[1]) * .5]; x = xx; }
        let y = near(ang(body(P.m, P.n)), x + (b0 + b1) / 2), yy = clamp(y, x + b0, x + b1); if (yy !== y) { const e = turn(vec(yy, l2), o.rot); P.n = [P.m[0] + e[0], P.m[1] + e[1]]; y = yy; } if (P.n[1] > r2 + .2) { // khớp đã duỗi hết mà gót vẫn dưới sàn: nâng cả tay, chân lên quanh gốc
          const dx = P.n[0] - S[0], dy = P.n[1] - S[1], d = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dx, dy), a1 = (Math.sign(a0) || 1) * Math.acos(clamp((r2 - S[1]) / d, -1, 1)), e = (a0 - a1) / D2R; for (const p of [P.m, P.n]) { const q = turn([p[0] - S[0], p[1] - S[1]], e); p[0] = S[0] + q[0]; p[1] = S[1] + q[1]; } P.pn[1] = P.n[1]; P.pm[1] = P.m[1]; x += e; y += e;
        }
        out['_' + A] = x; out[A] = x; out[F] = y;
      }
      if (num(R.o[A]) && num(R.o[F]) && (t > 1 || r.cont)) { // không khớp nào vụt quá nhanh trong một khung
        const x = R.o[A] + clamp(near(out[A], R.o[A]) - R.o[A], -30, 30), y = clamp(near(R.o[F] + clamp(near(out[F], R.o[F]) - R.o[F], -42, 42), x + (b0 + b1) / 2), x + b0, x + b1); /* vẫn trong giới hạn khớp: khuỷu không lật ngược một khung */
        if (Math.abs(x - near(out[A], x)) > .01 || Math.abs(y - near(out[F], y)) > .01) { const e = turn(vec(x, l1), o.rot), h = turn(vec(y, l2), o.rot); P.m = [S[0] + e[0], S[1] + e[1]]; P.n = [P.m[0] + h[0], P.m[1] + h[1]]; out[A] = x; out[F] = y; }
      }
      delete out['_' + A]; P.S = S;
    });
    /* rìu, đại kiếm: thanh nặng quay quanh bàn tay, mũi rơi xuống sàn thì nằm tựa ở đó */
    for (const k of ['axA', 'bl', 'sa']) if (num(r.B[k]) && !(k === 'sa' && a.form === 1)) { const W = k === 'bl' ? 150 : k === 'sa' ? (r.name === 'nguyen2' ? 284 : 98) : r.name === 'apollo2' ? 168 : 112, AL = R.L[r.name === 'apollo2' ? 1 : 0], hand = AL.n, old = R.w0 ?? (r.B[k] + ((z0(r).fF - r.base.fF) * .85) - (z0(r).rot || 0)); let v = (R.wv || 0) * .93 - Math.sin(old * D2R) * 1.15 * (t < 6 && !down ? .3 : 1) - clamp((hand[0] - AL.pn[0]) * Math.cos(old * D2R) * .25, -2, 2), w = old + clamp(v, -17, 17); const lim = Math.acos(clamp((-hand[1] - 5) / W, -.2, 1)) / D2R, f = wrap(w); if (Math.abs(f) < lim) { w += (f < 0 ? -lim : lim) - f; v *= -.15; } R.wv = v; R.w0 = w; out.wp = w + o.rot; if (down && t >= wake) { const to = r.B[k] + (o.fF - r.base.fF) * .85; out.wp = near(out.wp, to) + (to - near(out.wp, to)) * tone; } }
    /* đầu: nặng, ngả theo trọng lực và quán tính của thân, cổ giữ lại */
    { const world = o.T + o.rot, sg = Math.sin((world + (R.o.H || 0)) * D2R), pull = down && t < wake ? 1 : .6, dv = R.o.rot === undefined ? 0 : clamp((o.T + o.rot) - (R.o.T + R.o.rot), -30, 30); R.hv = ((R.hv || 0) + sg * 1.5 * pull - (dv - (R.dv || 0)) * .35 - ((R.o.H || 0) - o.H * (down && t < wake ? .3 : .8)) * .11) * .8; R.dv = dv; out.H = clamp((R.o.H || 0) + R.hv, -24, 24); if (down && t >= wake) out.H += (o.H - out.H) * tone; }
    if (down && t >= wake + 8) { const e = smooth((t - wake - 8) / 7); for (const [A, F] of LIMB) { const fx = out[F] - out[A], f0 = o[F] - o[A], x = out[A]; out[A] = o[A] + (x - o[A]) * (1 - e); out[F] = out[A] + f0 + (fx - f0) * (1 - e); } } // đã dậy hẳn: theo đúng động tác
    R.hx = hx; R.hy = hy; R.o = out; r.hip = hipHigh(r, { ...out, h: o.h }, contact); if (contact > 0) r.hip = hy + (r.hip - hy) * (1 - contact); if (ease0) r.hip += (r.hip0 - r.hip) * ease0; R.hip = r.hip; r.o = out;
  }
  const z0 = r => r.K[0][1];
  const SQUAT = { c: 1, T: 28, H: -8 };
  const RISE = { // [phần thời gian đứng dậy, dáng]; {c: ..} là chân ở thế hạ thấp của chính nhân vật
    sit: [[.3, P(24, 14, 40, 84, -34, -14, 82, 14, 94, 26, -34, 0)], [.52, P(26, 10, 44, 88, -30, -10, 84, -6, 98, 6, -8, 0)], [.76, { ...SQUAT, aF: 40, fF: 84, aB: 4, fB: 40, rot: 0, h: 0 }]],
    knee: [[.28, P(26, 12, 30, 76, -44, -22, 60, -34, 86, 10, -42, 0)], [.5, P(24, 8, 52, 64, -24, -6, 6, -80, 82, -8, 0, 0)], [.72, P(28, -4, 48, 60, -10, 14, 2, -74, 76, -12, 0, 0)]],
    kip: [[.24, P(34, 18, 150, 186, 142, 180, 104, 26, 116, 38, -112, 0)], [.34, P(24, 10, 154, 188, 146, 184, 116, 66, 126, 78, -108, 0)], [.62, P(-14, -8, 124, 156, 114, 146, 26, -26, 42, -10, -40, 26)], [.83, { ...SQUAT, aF: 66, fF: 110, aB: -46, fB: -10, rot: 0, h: 0 }]],
    roll: [[.2, P(44, 20, 92, 140, 88, 138, 112, 14, 122, 26, -128, 0)], [.42, P(58, 20, 96, 150, 92, 148, 112, -10, 122, 2, -210, 0)], [.64, P(52, 14, 76, 116, 68, 108, 98, -28, 110, -12, -296, 0)], [.84, { ...SQUAT, T: 34, aF: 52, fF: 72, aB: -40, fB: -14, rot: -360, h: 0 }]],
    flop: [[.3, P(26, 12, 70, 104, -40, -10, 78, 12, 92, 24, -36, 0)], [.52, P(28, 6, 58, 90, -46, -20, 84, -4, 98, 10, -8, 0)], [.76, { ...SQUAT, aF: 60, fF: 96, aB: -60, fB: -30, rot: 0, h: 0 }]],
    float: [[.34, P(-8, -10, 60, 76, 44, 60, 14, -6, 26, 6, -66, 18)], [.66, P(-4, -4, 48, 72, -20, 0, 8, -14, 20, -2, -26, 22)], [.86, P(4, 0, 40, 70, -26, -2, 6, -14, 18, -2, -6, 16)]]
  };

  const lieOf = name => { const L = LIE[FALL[name][0]], k = window.KHUNGDON && (KHUNGDON.MAU[name] || {}).nam; return FALL[name][0] === 'chuV' && k > 1 ? { ...L, tL: L.tR, kL: L.kR, tR: L.tL, kR: L.kL } : L; }; // chân gần là L thì đổi chân co gối
  const topple = a => { const k = (a.set().lose || {}).k; return !!k && (k[k.length - 1][1].rot || 0) < -50; }; // thua mà ngã vật ra (có người chỉ quỵ gối: giữ nguyên)
  const cfgOf = (a, id) => window.CHINH_EDIT || !TRUNGDON.on ? null : (HIT[id + a.form] || FALL[id + a.form] && /^(launch|down|lose)$/.test(a.an)) && (a.an !== 'lose' || topple(a)) && !((((window.CHINH || {})[id] || {})[a.form] || {})[a.an]) ? id + a.form : null;
  const rigOf = (id, form) => window.KHUNG && KHUNG.RIG[id] ? KHUNG.RIG[id](id === 'khuong' ? 1 : form) : null; // DKDZ hai dạng chung một bộ xương
  /* dáng của game <-> dáng theo cơ thể */
  const read = (q, c, foot) => { const T = q.torso || 0, w = c.tw * T; return { T, H: q.head || 0, aF: q.aF + w, fF: q.fF + w, aB: q.aB + w, fB: q.fB + w, tL: q.tL, kL: q.kL, tR: q.tR, kR: q.kR, rot: wrap(q.rot || 0), h: Math.max(0, -KHUNG.lowest(c, q, foot)), tail: q.tail || 0, dy: 0, dx: 0 }; };
  function start(a, id, name, opt) {
    if (!(a.set()[a.an] || {}).k) return null; const m = a._mo, c = rigOf(id, a.form), B = opt.base(a), stand = { ...B, y: 0, air: false }, foot = 0; if (!c || !m) return null;
    const ft = -KHUNG.lowest({ ...c, hd: [0, 0, 0], sF: [0, 0, 0, 0], sB: [0, 0, 0, 0] }, stand, 0) , base = { ...read(stand, c, ft), h: 0 }, cr = opt.crouch || B;
    const legs = (k, s = 0, b = 0) => ({ tL: B.tL + (cr.tL - B.tL) * k - s, kL: B.kL + (cr.kL - B.kL) * k - s * .4, tR: B.tR + (cr.tR - B.tR) * k + 16 * b, kR: Math.min(B.kR + (cr.kR - B.kR) * k - 26 * b, Math.max(B.tR, B.kR)) });
    const fill = q => { const o = { ...base, ...q }; if (num(q.c)) Object.assign(o, legs(q.c, q.s, q.b)); return o; };
    const from = m.seen && m.seenForm === a.form ? { ...m.seen } : read(a.pose, c, ft), C = HIT[name] || {}, k = a.set()[a.an].k, by = a.hurtBy || { h: ['high', 'mid', 'mid', 'low'][Math.abs(Math.round(a.hp)) % 4] }, n = m.hits = (a.an === 'hit' && m.hitAt && m.clock - m.hitAt < 45 ? (m.hits || 0) + 1 : 0); m.hitAt = m.clock;
    const N = k.reduce((s, q) => s + q[0], 0), tail = C.tail || 0, K = []; let hold = null;
    if (a.an === 'hit' && !(a.stun3 > 2)) {
      const set = by.h === 'high' ? C.hi : by.h === 'low' ? C.lo : C.mid, z = set[n % set.length], amp = (by.heavy ? 1.12 : 1) * (n > 5 ? .8 : 1), tr = C.trail || 0, bob = C.hover || 0, dir = Math.sign(z[0]) || -1;
      const fold = z[0] > 0 && by.h !== 'low', X = fill({ dx: tr ? -10 : fold ? -9 : -5, T: z[0] * amp * (fold ? 1.35 : 1.12), H: z[1], aF: z[2], fF: z[3], aB: z[4], fB: z[5], c: z[6], s: z[7], b: z[8] }); if (tr) { X.tL -= dir * -tr * .5; X.tR -= dir * -tr * .8; X.kL = X.tL - 14; X.kR = X.tR - 12; }
      const mixK = (u, j) => { const o = {}; for (const f of CH) o[f] = base[f] + ((X[f] ?? 0) - base[f]) * u; return Object.assign(o, j); }, s = C.snap;
      K.push([s, { ...X, tail: base.tail - tail * dir, dy: -bob * .3 }], [s + 3.2, mixK(.82, { H: base.H + (X.H - base.H) * .5, tail: base.tail - tail * .6 * dir, dy: bob * .5 })], [s + 7, mixK(-.12 * C.bounce, { H: base.H - (X.H - base.H) * .28 * C.bounce, aF: base.aF + (X.aF - base.aF) * .3, fF: base.fF + (X.fF - base.fF) * .34, aB: base.aB + (X.aB - base.aB) * .28, fB: base.fB + (X.fB - base.fB) * .32, tail: base.tail + tail * .45 * dir, dy: bob * .7 })], [Math.max(N - 1.5, s + 9), base]);
    } else if (a.an === 'hit' || a.an === 'stun') { // choáng: 18 khung, người đảo vòng, mắt đầu lắc theo
      const L = 18, shock = id === 'khoi', limp = name === 'rage1', hv = name === 'thac3', A = limp ? .6 : hv ? .6 : 1;
      K.push([3, fill({ T: -12 * A, H: -16, aF: 34, fF: 58, aB: -20, fB: 6, c: .15, s: 4 })], [8, fill({ T: 9 * A, H: 17, aF: 20, fF: 40, aB: 12, fB: 34, c: .4, b: .35 })], [13, fill({ T: -7 * A, H: -13, aF: 26, fF: 50, aB: -12, fB: 14, c: .3, s: 5 })], [L, fill({ T: 5 * A, H: 12, aF: 18, fF: 38, aB: 4, fB: 28, c: .35, b: .2 })], [L + 6, fill({ T: -3, H: -6, c: .15 })]);
      hold = shock ? 'shock' : 'sway';
    } else if (a.an === 'lose') { // lảo đảo, khuỵu, ngã ngửa rồi nằm luôn
      const lie = fill(lieOf(name)); K.push([9, fill({ T: -17, H: -16, aF: 44, fF: 70, aB: 6, fB: 40, c: .3, s: 6 })], [18, fill({ T: 6, H: 12, aF: 16, fF: 34, aB: -6, fB: 12, c: .55, b: .3 })], [25, fill({ T: -14, H: -6, aF: 40, fF: 62, aB: 20, fB: 44, c: .5, s: 8, rot: -16 })], [35, { ...lie, h: 0 }], [40, lie]);
    } else if (a.an === 'launch') {
      const [fly] = FALL[name], up = (by.heavy ? 1.1 : 1) * (id === 'thac' && a.form === 3 ? 1.1 : 1); const cao = fly === 'chuV' && window.KHUNGDON && KHUNGDON.MAU[name] ? (1.5 - KHUNGDON.MAU[name].nang * .5) * (KHUNGDON.MAU[name].cao || 1) : 1; /* người nặng bay thấp */ for (const [u, q] of FLY[fly]()) K.push([Math.max(2, u * N), { ...fill(q), h: q.h * up * cao, tail: base.tail + tail * S(u * 7) }]);
    } else {
      const [fly, up] = FALL[name], lie = fill(lieOf(name)), t1 = k[0][0] + (k[1] ? k[1][0] : 0), pre = up === 'roll' || up === 'kip' ? 9 : 2, R = Math.max(12, N - t1) + pre, b = fly === 'heavy' ? 5 : fly === 'rag' ? 9 : 12, slow = t1 - pre - 6;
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
    return { pre: a.an === 'down' ? (FALL[name][1] === 'roll' || FALL[name][1] === 'kip' ? 9 : 2) + 4 : 0, t1: a.an === 'down' ? k[0][0] + (k[1] ? k[1][0] : 0) : 0, name, an: a.an, fill, K: [[0, from], ...K], N, c, ft, base, B, hold, form: a.form, y0: B.y || 0 };
  }
  /* đường cong đơn điệu từng khúc (Fritsch–Carlson): trơn, không vọt quá dáng đã đặt */
  function sample(K, f, t) {
    const n = K.length - 1; if (t <= K[0][0]) return K[0][1][f]; if (t >= K[n][0]) return K[n][1][f]; let i = 0; while (t > K[i + 1][0]) i++;
    const d = j => (K[j + 1][1][f] - K[j][1][f]) / (K[j + 1][0] - K[j][0]), tan = j => { if (j <= 0) return d(0); if (j >= n) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1][f] + (u3 - 2 * u2 + u) * h * tan(i) + (3 * u2 - 2 * u3) * K[i + 1][1][f] + (u3 - u2) * h * tan(i + 1);
  }
  function tick(a, id, opt) {
    const m = a._mo; if (!m) return; m.clock = (m.clock || 0) + 1; if (a.ep && --a.epT < 0) a.ep = null; const name = REACT.test(a.an) ? cfgOf(a, id) : null;
    if (name) { if (a.t === 1 && !(m.som === m.clock - 1 && m.re && m.re.an === a.an) || !m.re || m.re.an !== a.an || m.re.form !== a.form) m.re = start(a, id, name, opt); if (m.re) { const k = a.set()[a.an].k; let t = a.ft; for (let i = 0; i < a.i; i++) t += k[i] ? k[i][0] : 0; m.re.t = m.re.an === 'stun' ? a.t : t; m.out = 0; if (RAG.on && /^(launch|down|lose)$/.test(a.an) && !a.set()[a.an].air0) { if (m.sim0 && m.sim0.form === a.form && m.clock - m.sim0.at < 3 && !m.re.sim) { m.re.sim = m.sim0.sim; m.re.cont = 1; if (a.an === 'launch') m.re.hip0 = m.re.sim.hip; } ragStep(a, m.re); m.sim0 = { sim: m.re.sim, at: m.clock, form: a.form }; } } }
    if (a.ep && m.re && a.an === 'hit') { const X = m.re.fill(a.ep), o = m.epo || (m.epo = { ...m.re.base, ...(m.seen || {}) }), w = m.epw || (m.epw = {}), z = a.epV || .5; for (const f of CH) { const g = z * (f === 'T' || f[0] === 't' || f === 'dx' ? 1 : f === 'H' ? .8 : f[0] === 'a' ? .75 : .55); w[f] = ((w[f] || 0) + ((X[f] ?? m.re.base[f]) - o[f]) * g * .55) * (.62 - g * .1); o[f] += w[f]; } } else if (!a.ep) m.epo = m.epw = null; // dáng do chiêu của đối thủ ép (ep): lò xo, đầu và cẳng tay trễ hơn thân
    if (name) ; else if (m.re) { if (m.kd && m.re.an === 'hit') m.kdB = m.re.base; m.last = m.re.form === a.form && m.seen ? { ...m.seen, rot: wrap(m.seen.rot) } : null; m.re = null; m.out = 1; }
    else if (m.out && ++m.out > (m.kd && a.an === 'idle' ? 16 : 9)) { m.out = 0; m.last = null; }
    if (window.KHUNGDON) KHUNGDON.tick(a, id, m, name ? m.re : null, camX()); // khuôn trúng đòn chuẩn
  }
  function write(q, o, r, plain) { // dáng theo cơ thể -> dáng của game
    const c = r.c, w = c.tw * o.T, B = r.B; q.torso = o.T; q.head = clamp(o.H, -24, 24);
    q.aF = o.aF - w; q.fF = Math.max(o.fF, o.aF) - w; q.aB = o.aB - w; q.fB = Math.max(o.fB, o.aB) - w; q.tL = o.tL; q.kL = o.kL; q.tR = o.tR; q.kR = o.kR; if (num(q.tail)) q.tail = o.tail; q.rot = Math.abs(wrap(o.rot)) < .3 ? 0 : wrap(o.rot);
    for (const k of ['axA', 'sa', 'bl']) if (num(B[k])) q[k] = B[k] + (q.fF - B.fF) * .85; // rìu, kiếm, gươm theo cổ tay
    if (num(o.wp)) for (const k of ['axA', 'bl', 'sa']) if (num(B[k])) q[k] = o.wp - (r.name === 'nguyen2' ? 0 : w); // đại kiếm của Nguyên: góc không cộng độ nghiêng thân
    if (plain) { if (num(q.x)) q.x += o.dx || 0; return r.y0 || B.air ? q : Object.assign(q, KHUNG.plant(c, q)); } // đứng trên đất: hông tự hạ theo chân, hai bàn chân cùng chạm
    delete q.fxL; delete q.fxR; delete q.hu; if (num(q.flip)) q.flip = Math.abs(o.rot) > 6 || o.kL < -50 && o.tL > -30 ? 0 : B.flip;
    q.kL = Math.min(q.kL, q.tL + (q.flip ? 60 : 0)); q.kR = Math.min(q.kR, q.tR); q.fL = q.fR = 0; q.prone = 1; q.air = o.h > 3; q.y = 0; q.y = -o.h - KHUNG.lowest(c, q, Math.abs(o.rot) > 30 ? r.ft * .8 : r.ft) - (PAD[r.name] || 0) * smooth(Math.abs(q.rot) / 50); return q;
  }
  function shape(a, q, id, opt) {
    const m = a._mo; if (!m) return q;
    if (a.t === 0 && REACT.test(a.an) && m.som !== m.clock && window.KHUNGDON && KHUNGDON.co(id, a.form)) { const name = cfgOf(a, id); m.som = m.clock; if (name) { m.re = start(a, id, name, opt); if (m.re) { m.re.t = 0; m.out = 0; KHUNGDON.tick(a, id, m, m.re, camX()); } } } // người bên phải khựng ngay lúc vừa dính, chưa kịp bước khung nào: dựng dáng trúng đòn luôn
    const r = m.re;
    if (r && r.form === a.form && REACT.test(a.an)) {
      const o = {}, ground = r.an === 'hit' || r.an === 'stun', t = r.t; if (m.kd && r.an === 'hit') { for (const f of CH) o[f] = m.kd.o[f] ?? r.base[f]; o.rot = o.h = o.dy = 0; } else if (a.ep && m.epo && r.an === 'hit') Object.assign(o, m.epo); else if (r.o && !ground) Object.assign(o, r.o); else for (const f of CH) o[f] = sample(r.K, f, Math.max(0, t - (t < 3 ? (LAG[f] || 0) * .35 : LAG[f] || 0)));
      if (r.hold === 'shock') { const j = (m.clock % 2 ? 1 : -1) * 3.5; o.T += j * .5; o.H += j; o.aF += j; o.fF -= j * 1.6; o.aB -= j; o.fB += j * 1.6; } // tê điện: run bần bật
      const z = { ...q };
      write(z, o, r, ground); if (!ground && r.o && num(r.hip)) { z.y = 0; z.air = true; z.y = r.hip - r.c.hip(z); z.rag = 1; if (r.nam) z.nam = r.nam; if (r.an === 'down' && FALL[r.name][0] === 'chuV' && r.t > r.t1) { const e = 1 - smooth((Math.abs(z.rot) - 2) / 12), P = e > 0 ? KHUNG.plant(r.c, z) : z; for (const f of ['tL', 'kL', 'tR', 'kR']) z[f] += (P[f] - z[f]) * e; } /* đứng dậy: hai bàn chân cùng chạm đất */ const deep = KHUNG.lowest(r.c, z, Math.abs(z.rot) > 30 ? r.ft * .8 : r.ft) + (PAD[r.name] || 0) * smooth(Math.abs(z.rot) / 50); if (deep > 5) z.y -= deep - 5; } // người không lún qua sàn if (ground) { if (r.y0) z.y = r.y0 + o.dy; else if (o.rot && Math.abs(o.rot) > 1) { z.air = o.h > 3; z.y = 0; z.y = -o.h - KHUNG.lowest(r.c, z, r.ft); } else z.y = 0; z.rot = Math.abs(wrap(o.rot)) > 1 ? wrap(o.rot) : 0; }
      m.seen = o; m.seenForm = a.form; if (!ground) o.h = Math.max(0, o.h); return window.KHUNGDON ? KHUNGDON.them(a, id, m, r, z) : z;
    }
    const keep = r && !REACT.test(a.an) && m.seen && r.form === a.form; // vừa hết choáng, chưa kịp sang nhịp mới: giữ dáng đang có
    if ((keep || m.out && m.last) && !q.ride && !q.turn && (q.al ?? 1) > .5) { // thoát ra động tác khác: trộn dần, không nhảy dáng
      const c = rigOf(id, a.form), kd = !keep && m.kd, e = keep ? 1 : 1 - smooth(m.out / (kd && a.an === 'idle' ? 16 : 9)), T0 = q.torso || 0, w0 = c.tw * T0, L = keep ? m.seen : kd ? { ...m.last, ...m.kd.o } : m.last, now = { T: T0, H: q.head || 0, aF: q.aF + w0, fF: q.fF + w0, aB: q.aB + w0, fB: q.fB + w0, tL: q.tL, kL: q.kL, tR: q.tR, kR: q.kR }, z = { ...q };
      for (const k in now) if (num(now[k])) now[k] += (/^[af]/.test(k) ? wrap(L[k] - now[k]) : L[k] - now[k]) * e; const w = c.tw * now.T; z.torso = now.T; z.head = now.H; z.aF = now.aF - w; z.fF = now.fF - w; z.aB = now.aB - w; z.fB = now.fB - w; for (const k of ['tL', 'kL', 'tR', 'kR']) z[k] = now[k]; if (!keep) { m.seen = { ...L, ...now, rot: 0, h: 0 }; m.seenForm = a.form; } if (kd && num(z.x)) z.x += (m.kd.o.dx || 0) * e; return window.KHUNGDON ? KHUNGDON.them(a, id, m, null, z) : z;
    }
    if (window.KHUNGDON && (m.vr || m.nh || a.giat)) { q = { ...q }; KHUNGDON.them(a, id, m, null, q); } const c = rigOf(id, a.form); if (c && num(q.aF) && num(q.tL)) { if (m.seenT !== m.clock) { m.seenT = m.clock; m.seen = read(q, c, 0); if (!q.air && !(q.rot)) m.seen.h = 0; m.seenForm = a.form; } } else m.seen = null;
    return q;
  }
  const TRUNGDON = window.TRUNGDON = { on: true, tick, shape, HIT, FALL, FLY, RISE, LIE, RAG };
})();
