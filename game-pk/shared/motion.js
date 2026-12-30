/* Lớp chuyển động chung cho mọi võ sinh (sân đấu nạp file này, arena.js gắn vào từng nhân vật).
 * CHỈ đổi dáng lúc vẽ: khung hình chiêu, đòn trúng, sát thương, vị trí đều giữ nguyên, nên không ảnh hưởng cân bằng.
 *   1. Quán tính: thân, đầu, tay (và rìu, kiếm, đuôi, xúc tu) trễ một nhịp rồi vung quá đà một chút trước khi đứng lại.
 *   2. Sức nặng: nhún gối khi tiếp đất, khi hãm chạy, khi đổi hướng, khi tung đòn đứng.
 *   3. Phản ứng: dội lại khi đỡ đòn. Trúng đòn, choáng, văng, ngã, đứng dậy: xem shared/trung-don.js.
 *   4. Cử chỉ riêng khi đứng yên lâu (GESTURE).
 *   5. Mềm khớp: khuỷu và gối gập thêm khi tay, chân đang vung; ống chân trễ theo đùi; giữ dáng nào cũng còn thở và đổi trọng tâm (không đứng hình).
 *   6. Không khớp nào nhảy cóc: khớp đang vẽ xoay tối đa TURN độ mỗi khung, phần còn lại trả ở khung sau, nên cú đấm cú đá luôn có dáng ở giữa.
 *   7. Chân bám đất: bàn chân đang trụ đứng yên trên sàn dù người nghiêng hay lao tới, lệch quá tầm thì nhấc lên bước; chạy thì sải chân khớp đúng tốc độ (xem FOOT ở dưới).
 * Luật khớp (CLAUDE.md): chỉ cộng góc vào khớp có sẵn, không kéo giãn đoạn nào; khuỷu và gối không bị đẩy qua chiều ngược.
 * Chỉnh từng người ở PROFILE. Tắt thử để so: MOTION.on = false trong console. */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = v => typeof v === 'number' && isFinite(v);
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  // góc tối đa được lệch thêm (độ) và hệ số quán tính của từng khớp
  const JOINT = { torso: [7, .5], head: [10, .6], aF: [14, .55], aB: [16, .6], fF: [25, .85], fB: [28, .9], aL: [14, .6], aR: [14, .6], kL: [9, .5], kR: [9, .5], axA: [12, .5], sa: [14, .6], tail: [20, .7] };
  /* k: độ cứng (lớn = giật nhanh, đứng lại nhanh), d: độ hãm; arm/head/torso: nhân biên độ; heavy: nhún sâu cỡ nào khi tiếp đất, hãm người */
  const PROFILE = {
    khuong: { k: .15, d: .34, arm: .9, head: 1, torso: 1, heavy: .45 },
    thac: { k: .10, d: .26, arm: 1.1, head: 1, torso: 1.2, heavy: .75 },   // to con: nặng, rung lâu
    nhut: { k: .14, d: .34, arm: .9, head: 1, torso: 1, heavy: .5 },
    long: { turn: 0, k: .17, d: .40, arm: .35, head: 1, torso: .7, heavy: .4 },     // côn có vật lý riêng, tay phải khớp với vệt mực
    rage: { k: .08, d: .25, arm: 1.3, head: 1.3, torso: 1, heavy: .4, two: { k: .17, d: .38, arm: .85, head: .9, torso: .9, heavy: .5 } },    // lờ đờ, tay chân lỏng
    khoi: { turn: 58, k: .09, d: .27, arm: .8, head: .9, torso: 1.2, heavy: .7 },    // rìu nặng kéo người theo
    tuan: { k: .20, d: .42, arm: 1, head: .9, torso: 1, heavy: .4 },       // võ sĩ: gọn, bật nhanh
    idol: { k: .18, d: .39, arm: 1, head: .95, torso: 1, heavy: .4 },      // võ sĩ quyền anh: nhún gọn
    aa: { k: .17, d: .38, arm: .95, head: .9, torso: .9, heavy: .55 },    // quân nhân: gọn, dứt khoát
    apollo: { k: .16, d: .36, arm: 1, head: 1.1, torso: 1, heavy: .5 },    // dạng 1 nhún nhảy, dạng 2 vững
    khoa: { k: .15, d: .35, arm: .9, head: .9, torso: 1, heavy: .5 },
    khoax: { k: .14, d: .34, arm: .9, head: 1, torso: 1, heavy: .5 },
    nhiem: { turn: 0, legTurn: 62, k: .22, d: .42, arm: .9, head: 1, torso: 1.1, heavy: .35 },   // nhanh nhất
    nguyen: { k: .13, d: .36, arm: .7, head: 1, torso: .8, heavy: .55 } // mềm, liền; dạng 2 kiếm nặng
  };

  /* cử chỉ lúc đứng yên: GESTURE[id][dạng - 1] = [số khung, t => góc cần đưa tới]; vào ra êm tự động */
  const S = Math.sin;
  /* thở và đổi trọng tâm, luôn chạy: [biên độ (độ), nhịp, lệch pha]; mỗi khớp một pha nên sóng chuyền từ thân ra vai, khuỷu */
  const LIVE = { torso: [1.3, 1, 0], head: [1.6, 1, -1.1], aF: [3, 1, -.7], fF: [5.5, 1, -1.5], aB: [3.4, 1, -1], fB: [6, 1, -1.9], aL: [3, 1, -.7], aR: [3, 1, -1] };
  const GESTURE = {
    thac: [[70, t => ({ aF: 56, fF: 148 + S(t / 4) * 5, head: 5, glow: t % 18 < 7 && t > 16 && t < 56 ? '#37e39a' : undefined })], // giơ chìa khoá bấm tìm xe
      [80, t => ({ tail: 6 + S(t / 5) * 24, head: -2 + S(t / 9) * 6 })]],
    nhut: [[70, t => ({ aF: 44 + S(t / 6) * 7, fF: 96 + S(t / 6) * 13, torso: 4 + S(t / 6) * 2 })], // giật thử dây xích
      [80, t => ({ head: S(t / 9) * 9, torso: 2 })]],
    long: [[60, t => ({ aB: 48, fB: 160 + S(t / 5) * 3, head: 6 })], // đẩy kính
      [70, t => ({ head: S(t / 7) * 11 })]], // bẻ cổ
    rage: [[90, t => ({ aF: 128, fF: 218 + S(t / 4) * 7, head: 7, torso: 2 })], // gãi đầu
      [80, t => ({ head: -7 + S(t / 1.6) * 1.6, torso: -4 + S(t / 1.9) * .8, aF: 16, aB: -22 })]], // dạng 2: gồng người gầm, run bần bật
    idol: [[56, t => { const q = t % 28 < 14; return q ? { aF: 78, fF: 84, torso: 14 } : { aF: 34, fF: 140, torso: 8 }; }], // đấm gió
      [90, t => ({ aF: 100 + S(t / 14) * 8, fF: 122 + S(t / 14) * 8, aB: -76, fB: -40 - S(t / 14) * 8, head: 13, torso: -11 })]], // dang tay, nâng khối đá lên cao
    aa: [[80, t => ({ aF: Math.min(112, t * 8), fF: Math.min(226, 60 + t * 12), head: -4, torso: -4 })], // giơ tay chào
      [80, t => ({ head: S(t / 11) * 8 - 3, torso: -3, laugh: t > 24 && t < 64 ? 1 : undefined })]], // ngạo nghễ nhìn quanh, cười
    apollo: [[80, t => ({ aF: 46 + S(t / 6) * 14, fF: 122 + S(t / 6) * 10, head: -6 + S(t / 6) * 3, laugh: t > 14 && t < 66 ? 1 : undefined })], // tâng tâng quả cầu, cười khoái chí
      [70, t => ({ axA: 138 + Math.min(40, t * 2), aF: 30, fF: 82, head: -5 })]], // dựng giáo
    khoi: [[70, t => ({ torso: 1, head: -6, aF: 32 + S(t / 8) * 3, fF: 100, axA: 174 })], // xốc lại rìu
      [70, t => ({ torso: 3, head: S(t / 7) * 8 })]],
    tuan: [[56, t => { const q = t % 28 < 14; return q ? { aF: 84, fF: 90, torso: 10 } : { aF: 30, fF: 128, torso: 4 }; }], // đấm gió khởi động
      [60, t => ({ sa: 40 + S(t / 5) * 16, head: S(t / 10) * 5 })]],
    nhiem: [[60, t => ({ y: -Math.abs(S(t / 5)) * 7 })], // nhún tại chỗ, tay vẫn đút túi (hay thủ) như lúc đứng
      [60, t => ({ hip: 0, aF: 108, fF: 168 + S(t / 6) * 3 })]] // bỏ tay chống hông, đẩy gọng kính
  };
  const WAIT = 170, REPEAT = 330; // đứng yên bấy nhiêu khung thì làm cử chỉ, rồi lặp lại
  const GROUNDED = n => /^(idle|run|guard|hit|j\d)$/.test(n);

  const TURN = 44, TURNED = ['torso', 'aF', 'aB', 'fF', 'fB', 'tL', 'tR', 'kL', 'kR', 'axA'];
  const state = a => a._mo || (a._mo = { o: {}, v: {}, d: {}, prev: null, form: a.form, an: a.an, face: a.face, alt: 0, hp: a.hp, sq: null, idle: 0, seed: (a.x || 0) % 97, ph: (a.x || 0) % 6, bend: { aF: 0, aB: 0 }, knee: { tL: 0, tR: 0 }, live: 0 });
  function dip(m, amt, dur) { if (!m.sq || amt >= sink(m)) m.sq = { t: 0, amt, dur }; }
  function sink(m) { const q = m.sq; if (!q) return 0; return q.amt * (q.t < 3 ? smooth(q.t / 3) : 1 - smooth((q.t - 3) / q.dur)); }
  const kick = (m, k, v) => { m.v[k] = (m.v[k] || 0) + v; };

  /* hai khung cuối của nhịp lấy đà đã bắt đầu vung về dáng ra đòn, để khung trúng (đứng hình) là dáng duỗi hết chứ không nhảy cóc tới đó. Côn, kiếm DKDZ, Nguyên Nguyễn có sẵn cách riêng */
  const BODY = ['x', 'y', 'rot', 'head', 'sa'], OWN = { long: 1, khuong: 1, nguyen: 1 };
  function look(a, P, m) {
    if (OWN[a.motId] || a.i < 0 || !a.set) return null; const A = a.set()[a.an], K = A && A.k, k = K && K[a.i], after = m && m.looked === a.an + (a.i - 1) && k && k[2] && a.ft <= 2, n = after ? k : K && K[a.i + 1], p = a.pose; if (!k || !n || !n[2] || typeof n[1] !== 'object' || !after && (k[3] === 'land' || k[2] && k[2].hit) || (p.al ?? 1) < .5 || (n[1].al ?? 1) < .5 || p.ride || n[1].ride) return null;
    if (!(n[2].hit || n[2].cleave || n[2].throwAxe || n[2].show || n[2].slam || n[2].axe || n[2].thrust || n[2].stomp || n[2].seven)) return null; const left = k[0] - a.ft; if (!after && (left > 1 || k[0] < 2 || k[0] < 3 && left || left < 0)) return null; if (!after) m.looked = a.an + a.i; // khung ra đòn đi tiếp tới dáng duỗi hết, không lùi lại
    const u = after ? (a.ft === 1 ? .94 : .7) : left ? .34 : k[0] < 3 ? .5 : .7, B = P.base ? P.base(a) : {}, t = { ...B, ...n[1] }, z = {}; for (const c of [...TURNED, ...BODY]) if (num(p[c]) && num(t[c])) { const d = t[c] - p[c]; if (/^(rot|sa|axA)$/.test(c) && Math.abs(d) > 200) { if (c === 'rot') return null; continue; } z[c] = p[c] + d * u; } z.free = after && a.ft === 1; return z;
  }
  const SWUNG = ['torso', 'aF', 'fF', 'sa'];
  function tick(a, P) { // chạy đúng một lần mỗi nhịp của nhân vật
    const m = state(a), p = a.pose, w = P.heavy;
    if (m.form !== a.form) { m.o = {}; m.v = {}; m.d = {}; m.prev = null; m.sq = null; m.form = a.form; }
    /* sự kiện */
    if (m.alt > 6 && !(a.alt > 0) && !/^(down|launch|lose)$/.test(a.an)) { dip(m, w, 13); kick(m, 'torso', 2.2); kick(m, 'head', 2.5); }
    if (a.an !== m.an) {
      if (a.an === 'run') kick(m, 'torso', 3);
      if (m.an === 'run' && (a.an === 'idle' || a.an === 'guard')) { dip(m, w * .6, 11); kick(m, 'torso', -3.4); kick(m, 'head', 2); }
      if (m.an === 'dash') { dip(m, w * .7, 11); kick(m, 'torso', -3); }
      if (a.an === 'guard') dip(m, w * .4, 8);
      if (a.an === 'hit') { const h = a.heavy ? 1.5 : 1; kick(m, 'torso', -2.6 * h); kick(m, 'head', -5 * h); dip(m, .22 * h, 9); }
    } else if (a.an === 'hit' && a.t <= 1) { kick(m, 'torso', -2); kick(m, 'head', -4); } // trúng đòn liên tiếp
    if (a.hp < m.hp && a.an !== 'hit' && !/^(down|launch|lose)$/.test(a.an)) { const g = a.an === 'guard'; kick(m, 'torso', g ? -2.6 : -1.3); kick(m, 'head', -2.2); if (g) dip(m, w * .5, 8); }
    if (a.face !== m.face && a.an === 'run') dip(m, w * .5, 8);
    if (/^j\d$/.test(a.an) && a.i === 1 && a.ft === 1) dip(m, .2, 9); // dồn trọng lượng vào đòn
    /* lò xo quán tính */
    for (const k in JOINT) {
      if (!num(p[k])) { delete m.o[k]; continue; }
      if (p.swing && SWUNG.includes(k)) { m.o[k] = (m.o[k] || 0) * .6; m.v[k] = 0; m.d[k] = m.prev && num(m.prev[k]) ? p[k] - m.prev[k] : 0; continue; } // tay đang vung kiếm: đường đi đã đúng đà sẵn (duy-khuong/vung.js)
      const own = m.prev && num(m.prev[k]) ? p[k] - m.prev[k] : 0, carry = k === 'head' && m.prev && num(m.prev.torso) ? p.torso - m.prev.torso : 0;
      let d = own + carry; if (Math.abs(d) > 75) d = 0; // đổi dáng đột ngột (hiện hình, quay lưng): bỏ qua
      const d0 = m.d[k] || 0, speeding = Math.abs(d) > Math.abs(d0);
      const v = (m.v[k] || 0) + (d0 - d) * JOINT[k][1] * (speeding ? .35 : 1) - P.k * (m.o[k] || 0);
      m.v[k] = v * (1 - P.d); m.o[k] = clamp((m.o[k] || 0) + m.v[k], -60, 60); m.d[k] = d;
    }
    if (Array.isArray(p.t)) { // xúc tu của DKDZ dạng 2: đầu xúc tu văng theo
      const T = m.t || (m.t = p.t.map(() => [0, 0, 0, 0, 0, 0]));
      p.t.forEach((q, i) => { const s = T[i], b = m.prev && Array.isArray(m.prev.t) && m.prev.t[i]; if (!s) return; for (let c = 0; c < 2; c++) { let d = b ? q[c] - b[c] : 0; if (Math.abs(d) > 160) d = 0; s[2 + c] = (s[2 + c] + (s[4 + c] - d) * (Math.abs(d) > Math.abs(s[4 + c]) ? .15 : .4) - .13 * s[c]) * .7; s[c] += s[2 + c]; s[4 + c] = d; } });
    }
    /* tay, chân đang vung nhanh thì khuỷu, gối gập thêm; dừng thì duỗi ra từ từ */
    for (const [B, f] of [[m.bend, .8], [m.knee, .5]]) for (const k in B) { const v = m.prev && num(p[k]) && num(m.prev[k]) ? Math.abs(p[k] - m.prev[k]) : 0, to = v > 75 ? 0 : v * f; B[k] += (to - B[k]) * (to > B[k] ? .3 : .16); }
    /* nhịp thở: đứng yên thì chậm, đang đánh thì nhanh hơn; ngã, bay thì tắt dần */
    const calm = GROUNDED(a.an) || a.an === 'guard'; m.ph += a.an === 'idle' ? met(a) ? .105 : .062 : .1; m.th = clamp((m.th || 0) + (a.an === 'idle' && !(a.alt > 0) ? .04 : -.25), 0, 1); m.live += ((/^(down|launch|lose)$/.test(a.an) ? 0 : a.an === 'run' ? .3 : calm ? 1 : .6) - m.live) * .08;
    if (m.sq && ++m.sq.t > m.sq.dur + 3) m.sq = null;
    /* giới hạn tốc độ xoay của dáng vẽ ra; đang lộn, đang ẩn hoặc vừa đổi dạng thì theo ngay dáng thật */
    const S0 = m.prev && !p.rot && !m.prev.rot && (p.al ?? 1) > .3 && (m.prev.al ?? 1) > .3 && !p.snap ? m.shown : null; m.shown = {}; const Z = look(a, P, m); m.look = Z;
    for (const k of TURNED) if (num(p[k])) { const to = Z && num(Z[k]) ? Z[k] : p[k], lim = p.quick ? 80 : /^[tk]/.test(k) && P.legTurn || (P.turn ?? TURN), d = S0 && num(S0[k]) ? to - S0[k] : 0; m.shown[k] = lim && !(Z && Z.free) && Math.abs(d) > lim && !(p.swing && SWUNG.includes(k)) && !(Math.abs(d) > 300 && Math.abs(Math.abs(d) - 360) < lim) ? S0[k] + clamp(d, -lim, lim) : to; } // quick: đòn vung nhanh; lệch đúng một vòng 360 độ là cùng một góc
    m.idle = a.an === 'idle' ? m.idle + 1 : 0;
    m.bay = clamp((m.bay || 0) + (a.an === 'run' && BAY[a.motId + a.form] ? .14 : -.12), 0, 1); m.bn = (m.bn || 0) + 1; if (a.motId === 'khoi') m.yb = a.an === 'run' && BAY[a.motId + a.form] ? Math.max(p.y || 0, (m.yb || 0) - 4) : (m.yb || 0) * (a.alt > 0 ? 0 : .78);
    if (m.idle < 2) m.hd = m.still = m.calm = 0; // vừa cử động xong: bỏ ảnh dán của lần đứng trước
    m.prev = p; m.an = a.an; m.face = a.face; m.alt = a.alt || 0; m.hp = a.hp;
  }

  const soft = (o, cap) => cap * Math.tanh(o / cap);
  function shape(a, P, crouch, id) { // dáng để vẽ, không đụng vào dáng thật
    const m = a._mo, p = a.pose, q = { ...p }; if (!m || p.fix) return q; // fix: tay hay đầu đang chống xuống sàn, giữ đúng dáng để chỗ chống không hở
    if (m.shown && m.prev === p) { if (m.look) { for (const k of BODY) if (num(m.look[k])) q[k] = m.look[k]; if (Math.abs(q.rot || 0) < 1) q.rot = 0; } Object.assign(q, m.shown); }
    const flat = !p.rot && !p.turn && !p.ride, g0 = { ...q }; // g0: dáng gốc của khung này (đã tính phần vung sớm)
    /* cử chỉ lúc đứng yên */
    const G = GESTURE[id] && GESTURE[id][a.form - 1], gt = m.idle - WAIT;
    if (G && gt >= 0 && a.an === 'idle') { const t = gt % REPEAT; if (t < G[0]) { const e = smooth(Math.min(t, G[0] - t) / 10), z = G[1](t); for (const k in z) if (num(z[k])) q[k] = (num(p[k]) ? p[k] : 0) + (z[k] - (num(p[k]) ? p[k] : 0)) * e; else if (z[k] !== undefined) q[k] = z[k]; } }
    /* nhún gối: trộn về thế hạ thấp của chính nhân vật; bỏ qua khi bay, đá, nằm */
    const c = sink(m), stand = flat && !p.air && !(a.alt > 0) && Math.abs(p.y || 0) < 5 && GROUNDED(a.an) && num(p.tL) && num(p.kL) && g0.kR < 45 && g0.tR < 76 && g0.kL < 45 && g0.tL < 60;
    if (c > .01 && crouch && stand) {
      const u = a.an === 'run' ? c * .35 : c; for (const k of ['tL', 'kL', 'tR', 'kR']) q[k] += (crouch[k] - q[k]) * u;
      q.torso += 8 * u; q.head = (q.head || 0) - 5 * u; if (num(q.aB)) q.aB -= 8 * u;
    }
    /* sống động: thở, tay đung đưa, dồn trọng tâm qua lại giữa hai chân (gối nhún theo, bàn chân đứng yên) */
    const lv = m.live * (gt >= 0 && G && gt % REPEAT < G[0] ? .4 : 1);
    if (lv > .01) {
      for (const k in LIVE) if (num(q[k]) && !(p.swing && SWUNG.includes(k))) q[k] += LIVE[k][0] * lv * S(m.ph * LIVE[k][1] + LIVE[k][2]) * (/^[af]/.test(k) ? P.arm : 1);
      if (stand && crouch && a.an !== 'run') { const u = lv * (.09 + .09 * S(m.ph - .4)); for (const k of ['tL', 'kL', 'tR', 'kR']) q[k] += (crouch[k] - q[k]) * u; }
    }
    /* khuỷu gập theo đà vung tay */
    for (const [A, F] of [['aF', 'fF'], ['aB', 'fB']]) if (num(q[F]) && m.bend[A] > .3 && !(p.swing && A === 'aF')) q[F] += soft(m.bend[A], 20) * P.arm;
    /* quán tính */
    for (const k in JOINT) if (num(q[k]) && m.o[k]) q[k] += soft(m.o[k], JOINT[k][0]) * (k === 'torso' ? P.torso : k === 'head' ? P.head : /^[af][FBLR]$/.test(k) ? P.arm : /^k/.test(k) ? (stand && a.an !== 'run' ? .25 : 1) : 1);
    /* cổ chỉ ngả tới mức người ngả được (trừ dáng gốc đã ngả hơn, như bơi, lướt) */
    if (num(q.head)) { const lim = Math.max(20, Math.abs(p.head || 0)); q.head = clamp(q.head, -lim, lim); }
    /* khuỷu chỉ gập về trước: không để quán tính đẩy ngược quá dáng gốc */
    for (const s of ['F', 'B']) { const A = 'a' + s, F = 'f' + s; if (num(q[A]) && num(q[F])) q[F] = Math.max(q[F], q[A] + Math.min(0, p[F] - p[A])); }
    /* gối: đùi đang vung thì ống chân gập thêm ra sau; quán tính không được bẻ ống chân sang phía kia của đùi */
    for (const s of ['L', 'R']) { const T = 't' + s, K = 'k' + s; if (!num(p[T]) || !num(p[K]) || !num(q[K])) continue; const b = g0[K] - g0[T]; if (b < 0) q[K] = Math.min(q[K] - soft(m.knee[T], 14), q[T]); else q[K] = Math.max(q[K], q[T] + Math.min(b, 0)); }
    if (Array.isArray(p.t) && m.t) q.t = p.t.map((z, i) => m.t[i] ? [z[0] + soft(m.t[i][0], 16), z[1] + soft(m.t[i][1], 14), z[2], z[3]] : z);
    return q;
  }


  /* ---------- chân bám đất ----------
   * m.ft: chỗ hai bàn chân trên sân (pixel, đã cộng camera). Góc đùi, ống chân tính ngược từ đó (hai khúc xương giữ nguyên chiều dài), hông tự hạ theo chân.
   * Người bay, lơ lửng (FLOAT) và Nguyên Nguyễn (tự đặt chân, viewer.js) không dùng. */
  const RAD = Math.PI / 180, FLOAT = { khoax2: 1, long2: 1 /* cột năng lượng nâng người, không có chân */, idol2: 1 /* người thần lơ lửng */ }, RUNY = { thac1: -6, thac3: 0, rage2: 3, apollo1: 1.5, aa1: 0, aa2: 0 } /* lúc chạy: bù cho bàn chân vừa chạm vạch đất */, LIFT0 = { khuong2: -26 } /* dáng đứng đã cộng sẵn độ cao này */, y0 = (a, id) => LIFT0[id + a.form] || 0, NOGAIT = { thac2: 1, tuan2: 1, khoi2: 1, khoa2: 1, apollo2: 1, idol2: 1 }, BAY = { tuan2: 1, khoi2: 1, khoa2: 1, apollo2: 1, idol2: 1 } /* không chạy bộ: bay, lướt trên không (dáng ở moves.js, hiệu ứng ở bayFx) */, FREEFOOT = { khuong1: 1, khuong2: 1, thac1: 1, khoax1: 1, nhiem1: 1, nhiem2: 1 } /* rig tự ép hai chân cùng chạm đất: lúc chạy thì tắt */, sn = a => Math.sin(a * RAD), cs = a => Math.cos(a * RAD), camX = () => typeof CAM === 'number' ? CAM : 0, lerp = (a, b, t) => a + (b - a) * t;
  const boneOf = (a, id) => FLOAT[id + a.form] || id === 'nguyen' || !window.KHUNG || !KHUNG.RIG[id] ? null : KHUNG.RIG[id](id === 'khuong' ? 1 : a.form); // DKDZ hai dạng chung một bộ chân
  /* chạy thì người xoay nghiêng: hai hông khép lại gần nhau (hn: 0 đứng như ảnh mẫu, 1 khép hẳn), không thì hai chân mọc từ hai hông xa nhau, bắt chéo thành chữ X. Rig đọc p.hn, cùng hệ số KHEP */
  const KHEP = .78; let HN = 0; const hip0 = (c, s) => s === 'R' ? c.hx : c.hxB ?? -c.hx, hipOf = (c, s) => hip0(c, s) * (1 - KHEP * HN), ext = (c, q, s) => cs(q['t' + s]) * c[s][0] + cs(q['k' + s]) * c[s][1], outX = (c, q, s) => (q.x || 0) + hipOf(c, s) + sn(q['t' + s]) * c[s][0] + sn(q['k' + s]) * c[s][1];
  function bend(l1, l2, dx, dy, side) { // góc đùi, ống chân để cổ chân tới (dx, dy) tính từ hông; side 1: gối đưa ra trước
    const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + .5, l1 + l2 - .02), b = Math.atan2(dx, dy), t = b + side * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), e = Math.hypot(dx, dy) || 1;
    return [t / RAD, Math.atan2(dx / e * d - Math.sin(t) * l1, dy / e * d - Math.cos(t) * l1) / RAD];
  }
  const GAIT = new Map();
  const TOE = { khoi1: 18, khuong1: 15, khuong2: 15, thac1: 15, thac3: 17, nhut1: 15, nhut2: 14 }; // từ cổ chân tới mũi giày, pixel sân
  /* chân đang bay: hất gót ra sau trước, gối đưa ngang lên, rồi mới vươn ống chân ra đặt gót. Mỗi mốc: [phần thời gian bay, trước sau (theo nửa bước), cao (theo độ nhấc), góc bàn chân]. Hai mốc ngoài khoảng 0..1 nối đúng vận tốc của chân đang chạm đất.
   * CHAY: chạy thường, RUT: nước rút (gót hất cao, gối nâng ngang hông) */
  const CHAY = [[-.12, -.7, 0, 14], [0, -1, 0, 25], [.22, -1.32, .72, 58], [.42, -.82, 1, 66], [.62, .12, .8, 40], [.82, .98, .36, 2], [1, 1, 0, -12], [1.12, .7, 0, -4]], RUT = [[-.12, -.7, 0, 14], [0, -1, 0, 25], [.22, -1.5, .74, 66], [.42, -1.05, 1, 78], [.62, .12, .74, 40], [.82, 1.02, .4, 4], [1, 1, 0, -12], [1.12, .7, 0, -4]];
  /* kiểu bước riêng. D: phần thời gian chân chạm đất (đi nặng > .5), S: nửa bước, H: độ cao hông, lift: nhấc chân (theo chiều dài chân), bob: nhún, W: hai chân luôn trước sau cách nhau, L: lệch nhịp chân kia.
   * thac3 giáp nặng, khoi1 vác búa: bước nặng, luôn có chân chạm đất. long: nhún bước kiểu võ, chân trước bước chân sau rút theo, không bắt chéo */
  const NHIP = { aa2: { K: RUT, D: .34, S: .47, H: .87, lift: .58, bob: .05 } /* chạy như xé gió */, nhiem2: { K: RUT, D: .33, S: .47, H: .86, lift: .62, bob: .05 } /* nước rút: chạm đất ngắn, bay lâu, nén rồi bật */, thac3: { K: 0, D: .58, S: .44, H: .9, lift: .19, bob: -.03 }, khoi1: { K: 0, D: .55, S: .42, H: .88, lift: .24, bob: -.035 }, long1: { K: 0, D: .58, S: .3, H: .84, lift: .15, bob: .045, W: .22, L: .4 }, long2: { K: 0, D: .58, S: .3, H: .84, lift: .15, bob: .045, W: .22, L: .4 } };
  function gaitOf(a, c, f, id) { // đo dáng chạy có sẵn của nhân vật: chu kỳ, sải chân, độ nhấc chân, độ cao hông
    let G = GAIT.get(f); if (G) return G; const Q = []; for (let t = 60; t < 260; t++) Q.push(f(t, a)); if (!num(Q[0].tL) || !num(Q[0].kR)) { GAIT.set(f, G = { no: 1 }); return G; }
    const d = Q.map(q => q.tR - q.tL), up = []; for (let i = 1; i < d.length - 1; i++) if (d[i] > d[i - 1] && d[i] >= d[i + 1]) { const y0 = d[i - 1], y1 = d[i], y2 = d[i + 1]; up.push(60 + i + (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1)); }
    if (up.length < 3) { GAIT.set(f, G = { no: 1 }); return G; } const P = (up[up.length - 1] - up[0]) / (up.length - 1), LL = Math.min(c.L[0] + c.L[1], c.R[0] + c.R[1]); let x = 0, top = 0, h = 0;
    for (const q of Q) { const r = ext(c, q, 'R'), l = ext(c, q, 'L'); x = Math.max(x, Math.abs(sn(q.tR) * c.R[0] + sn(q.kR) * c.R[1])); top = Math.max(top, Math.abs(r - l)); h += Math.max(r, l) / Q.length; }
    const Z = NHIP[id] || {}; GAIT.set(f, G = { P, K: Z.K === 0 ? null : Z.K || CHAY, t0: up[0], D: Z.D || DUTY0, bob: (Z.bob ?? .035) * LL, W: (Z.W || 0) * LL, ph: Z.L || .5, S: LL * (Z.S || .46), lift: LL * (Z.lift || .4), H: LL * (Z.H || .86), LL, toe: (TOE[id] || 12.5) / c.k } /* tỷ lệ bước chạy của Nguyên Nguyễn */); return G;
  }
  /* tay lúc chạy: tay sau đưa ra trước chỉ tới ngang bụng, không vắt qua cổ che cằm; tay trước đánh ra sau thì buông cạnh sườn, không khoanh vào tay kia */
  const TAY = { thac1: 1, nhut1: 1, nhut2: 1, tuan1: 1, tuan2: 1, rage1: 1, rage2: 1, khoa1: 1, khoax1: 1, apollo1: 1, aa1: 1, aa2: 1, idol1: 1, idol2: 1, nhiem1: 3 }; // 2: chỉ tay sau (tay kia cầm côn), 3: tay bên trái hình tên là F
  function tay(w0, c, k) {
    if (!TAY[k] || !num(w0.aB) || !num(w0.aF)) return w0; if (TAY[k] === 3) { const s = tay2({ ...w0, aB: w0.aF, fB: w0.fF, aF: w0.aB, fF: w0.fB }, c, 1); return { ...w0, aF: s.aB, fF: s.fB, aB: s.aF, fB: s.fF }; } return tay2(w0, c, TAY[k]);
  }
  function tay2(w0, c, k) {
    const w = { ...w0 }, t = c.tw * (w.torso || 0), eB = w.fB - w.aB, eF = w.fF - w.aF, B = w.aB + t, F = w.aF + t;
    if (B > -12) { w.aB = -12 + (B + 12) * .42 - t; w.fB = w.aB + Math.min(eB, 74); } if (F < 6 && k !== 2) { w.aF = 6 + (F - 6) * .4 - t; w.fF = w.aF + eF; } return w;
  }
  const DUTY0 = .4;
  function bay(K, w) {
    let i = 1; while (i < K.length - 3 && w > K[i + 1][0]) i++; const [a, b, c, d] = [K[i - 1], K[i], K[i + 1], K[i + 2]], h = c[0] - b[0], t = (w - b[0]) / h, t2 = t * t, t3 = t2 * t;
    return [1, 2, 3].map(k => { const m0 = (c[k] - a[k]) / (c[0] - a[0]) * h, m1 = (d[k] - b[k]) / (d[0] - b[0]) * h; return (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1; });
  }
  function footPath(u, G) { // [ra trước sau, cao khỏi đất, góc bàn chân (dương: chúc mũi)]; chân trụ lùi đều đúng bằng tốc độ chạy: đặt gót, lăn qua cả bàn, nhón mũi rồi thu gót
    u = ((u % 1) + 1) % 1; const q = G.LL / 41.5, nhon = r => r > 0 ? G.toe * sn(r) - G.toe * .7 * (1 - cs(r)) : 0; /* nhón: mũi giày tì đất, gót nhấc */ if (u < G.D) { const z = u / G.D; return [lerp(G.S, -G.S, z), nhon((z - .6) * 62), z < .2 ? -12 * (1 - z * 5) : z > .6 ? (z - .6) * 62 : 0]; }
    const w = (u - G.D) / (1 - G.D); if (G.K) { const [x, y, r] = bay(G.K, w); return [x * G.S, Math.max(nhon(Math.max(0, r)) + 1.5 * q * Math.min(1, w * 8, (1 - w) * 8), nhon(24.8) * Math.max(0, 1 - w * 3) + Math.max(0, y) * G.lift), r] /* mũi giày chúc xuống thì cổ chân phải cao đủ, không cắm sàn */; } const e = w * w * (3 - 2 * w); return [lerp(-G.S, G.S, e) + Math.sin(w * Math.PI) * 3 * q, nhon(24.8) * (1 - w) + Math.pow(Math.sin(Math.PI * w), .85) * G.lift, w < .5 ? lerp(25, 48, w * 2) : lerp(48, -12, w * 2 - 1)];
  }
  const firm = (a, q, id) => !(a.alt > 0) && !q.air && Math.abs(q.rot || 0) < 1 && !q.ride && !q.turn && !q.prone && !q.fix && Math.abs((q.y || 0) - y0(a, id)) < 6 && (q.al ?? 1) > .3 && num(q.tL) && num(q.kL) && num(q.tR) && num(q.kR) && !FALLING.test(a.an);
  function feet(a, P, opt, id) { // sau mỗi nhịp: bàn chân nào trụ, bàn chân nào bước
    const m = a._mo, c = boneOf(a, id); m.legs = null; m.hn = clamp((m.hn || 0) + (a.an === 'run' && !FLOAT[id + a.form] && !BAY[id + a.form] && !(id === 'thac' && a.form === 2) ? .2 : a.an === 'jump' ? -.06 : -.14), 0, 1); HN = m.hn; if (!c || !MOTION.on || opt.busy()) { m.ft = null; m.gp = null; return; } const X = a.x + camX(), f = a.face * ((a.pose.mir || 0) >= .5 ? -1 : 1), k = c.k, set = a.set()[a.an], vx = X - (m.wx ?? X); m.wx = X; if (Math.abs(vx) > 45) { m.ft = null; m.gp = null; } // dịch chuyển: đặt chân lại từ đầu
   
    const G = a.an === 'run' && set && set.f && !NOGAIT[id + a.form] && !a.bkx /* Nhiệm lúc Bất Khả Xúc: đi thong thả */ ? gaitOf(a, c, set.f, id + a.form) : null;
    if (G && !G.no) {
      const v = opt.speed ? opt.speed(a) : Math.abs(vx), n = m.runT = m.gp == null ? 1 : m.runT + 1; if (m.gp == null) { m.gp = .3; m.rp = {}; } m.gp = (m.gp + v / k * G.D / (2 * G.S)) % 1;
      const w = tay(set.f(G.t0 + m.gp * G.P, a), c, id + a.form), q = { ...a.pose }, u = Math.min(1, n / 6); for (const z in w) if (num(w[z]) && !/^([tk][LR]|air|flip|n|mir)$/.test(z) && num(q[z])) { const o = m.rp[z] ?? (m.was && num(m.was[z]) ? m.was[z] : q[z]); q[z] = m.rp[z] = o + (w[z] - o) * (.25 + .35 * u); } // thân và tay đi cùng nhịp với chân
      const F = { R: footPath(m.gp, G), L: footPath(m.gp + G.ph, G) }, H = G.H + G.bob * Math.cos(4 * Math.PI * (m.gp - G.D / 2) + Math.PI), T = {};
      for (const s of ['L', 'R']) { const hx = hip0(c, s) * .18 + (s === 'R' ? G.W : -G.W), o = m.ft && m.ft[s], x = X + f * k * ((q.x || 0) + hx + F[s][0]), wx = o && u < 1 ? lerp(o.x, x, u) : x, y = o && u < 1 ? lerp(o.y, F[s][1], u) : F[s][1]; T[s] = { x: wx, y, t: 0, n: 0, x0: wx, h: 0, run: 1 }; }
      m.ft = { ...T, f }; const e = {}; for (const s of ['L', 'R']) { const hx = (q.x || 0) + hipOf(c, s), [t, kk] = bend(c[s][0], c[s][1], (T[s].x - X) * f / k - hx, H - T[s].y, 1); q['t' + s] = t; q['k' + s] = kk; q['r' + s] = lerp(m.was && num(m.was['r' + s]) ? m.was['r' + s] : 0, F[s][2], u); if (num(w['f' + s])) q['f' + s] = T[s].y > .5 ? clamp(-kk * .55, .01, 42) * Math.min(1, T[s].y / (G.lift * .4)) : .01; }
      q.air = FREEFOOT[id + a.form] || 0; const up0 = -c.hip({ ...q, tL: 0, kL: 0, tR: 0, kR: 0, air: 0, rot: 0 }) - Math.max(c.L[0] + c.L[1], c.R[0] + c.R[1]); q.y = y0(a, id) + (RUNY[id + a.form] || 0) - (H + up0 + c.hip(q)); a.pose = q; m.prev = q; m.was = q; for (const z of TURNED) if (num(q[z])) m.shown[z] = q[z]; return;
    }
    m.gp = null; const q = shape(a, P, opt.crouch, id, 1); m.was = q;
    if (!firm(a, q, id) || TRUNGDON_busy(a)) { m.ft = null; return; }
    const up = Math.max(ext(c, q, 'L'), ext(c, q, 'R')), want = {}, high = {}; for (const s of ['L', 'R']) { want[s] = X + f * k * outX(c, q, s); high[s] = up - ext(c, q, s); }
    m.off = 0; if (m.ft && m.ft.f === f) for (const s of ['L', 'R']) m.off = Math.max(m.off, Math.abs(m.ft[s].x - want[s]) / k, m.ft[s].y);
    let T = m.ft; if (!T) { m.ft = T = { f }; for (const s of ['L', 'R']) T[s] = { x: want[s], y: high[s] > 5 ? high[s] : 0, t: 0, n: 0, x0: want[s], h: 0 }; return; }
    if (T.f !== f) { [T.L, T.R] = [T.R, T.L]; T.f = f; } // quay người: hai bàn chân đổi vai trước sau, vẫn đứng nguyên chỗ
    const slide = Math.abs(vx) > 8, calm = a.an === 'idle' && m.idle > 7; T.up = up;
    for (const s of ['L', 'R']) { const z = T[s], o = T[s === 'L' ? 'R' : 'L'], to = want[s], d = to - z.x;
      if (high[s] > 5) { z.fly = (z.fly || 0) + 1; const w = z.fly > 2 || m.look && m.look.free ? 1 : .7; z.x = lerp(z.x, to, w); z.y = lerp(z.y, high[s], w); z.t = 0; continue; } // chân đang đá
      if (slide) { z.x = to; z.y = lerp(z.y, 0, .5); z.t = 0; z.fly = 0; continue; }
      if (z.t) { z.t++; const u = Math.min(1, z.t / z.n), e = u * u * (3 - 2 * u); z.x = lerp(z.x0, to, e); z.y = Math.sin(Math.PI * u) * z.h; if (u >= 1) { z.t = 0; z.y = 0; } continue; }
      if (z.y > .5) { z.y *= .4; z.x = lerp(z.x, to, .5); if (z.y <= .5) { z.y = 0; z.fly = 0; } continue; } z.y = 0; z.fly = 0; z.run = 0;
      const far = Math.abs(d) / k, hip = X + f * k * ((q.x || 0) + hipOf(c, s)), reach = Math.sqrt(Math.max(1, (c[s][0] + c[s][1] - .5) ** 2 - (up * .9) ** 2)) * k; if (far > (calm ? 1 : 13) && (!o.t || o.t > o.n * .55) && !(o.y > 1 && !o.t) || far > 40 || Math.abs(z.x - hip) > Math.max(reach, Math.abs(to - hip) + 2)) { z.x0 = z.x; z.t = 1; z.n = far > 26 ? 5 : 7; z.h = Math.min(11, 2 + far * .3); } }
  }
  const TRUNGDON_busy = a => !!(a._mo.re || a._mo.out);
  function legs(a, q, id) { // đặt lại góc chân của dáng sắp vẽ theo m.ft
    const m = a._mo, T = m.ft, c = T && boneOf(a, id); if (m.yb < -1 && id === 'khoi' && a.form === 2 && FREE_(a.an)) q.y = m.yb; /* mây nâng lên, hạ xuống từ từ */ HN = q.hn = m.hn || 0; q.chan = a.an === 'run' || a.an === 'jump' ? 1 : 0; /* chân uốn mềm (CHAN) chỉ lúc chạy, bật nhảy */ if (c && a.an === 'run' && m.gp != null) { for (const z of ['tL', 'kL', 'tR', 'kR', 'y']) q[z] = a.pose[z]; return; } if (!c || !firm(a, q, id)) return; const X = a.x + camX(), f = T.f, k = c.k, up = Math.max(ext(c, q, 'L'), ext(c, q, 'R'));
    const off = {}; let need = 0, H = up; for (const s of ['L', 'R']) { const z = T[s]; off[s] = (z.x - X) * f / k - (q.x || 0) - hipOf(c, s); const own = outX(c, q, s) - (q.x || 0) - hipOf(c, s); if (Math.abs(off[s] - own) * k > 34) return; /* vừa bị dời đi xa trong nhịp này */ if (Math.abs(off[s] - own) > .8 || z.t || z.fly) need = 1; if (!z.t && !z.fly) H = Math.min(H, Math.sqrt(Math.max(9, (c[s][0] + c[s][1] - .3) ** 2 - off[s] ** 2))); } if (!need) return;
    for (const s of ['L', 'R']) { const z = T[s], side = q['k' + s] > q['t' + s] + .5 ? -1 : 1, y = z.t || z.fly ? z.y : Math.min(3, Math.max(0, up - ext(c, q, s))); [q['t' + s], q['k' + s]] = bend(c[s][0], c[s][1], off[s], H - y, side); }
    if (FREEFOOT[id + a.form] && m.hn > 0) { const d = ext(c, q, 'L') - ext(c, q, 'R'); if (Math.abs(d) > 3) { const up0 = -c.hip({ ...q, tL: 0, kL: 0, tR: 0, kR: 0, air: 0, rot: 0 }) - Math.max(c.L[0] + c.L[1], c.R[0] + c.R[1]); q.air = 1; q.y = y0(a, id) + (RUNY[id + a.form] || 0) - (Math.max(ext(c, q, 'L'), ext(c, q, 'R')) + up0 + c.hip(q)); } } // vừa dừng, một chân còn nhấc: người tựa trên chân thấp nhất, không lún
    }

  /* bị đánh văng, ngã sát mép sân: đẩy hình vào cho cả người còn trong màn hình (như dựa vào tường). Chỉ đổi chỗ vẽ, chỗ đứng thật giữ nguyên nên tầm đánh không đổi */
  const WALL = 5, FALLING = /^(hit|stun|launch|down|lose)$/;
  function wall(a, q, id) {
    if (!FALLING.test(a.an) || a.x > 260 && a.x < 540 || !window.KHUNG || !KHUNG.RIG[id] || !num(q.aF) || !num(q.tL)) return 0;
    const c = KHUNG.RIG[id](a.form); if (!c) return 0; const [u, v] = KHUNG.span(c, q), l = a.x + c.k * (a.face > 0 ? u : -v), r = a.x + c.k * (a.face > 0 ? v : -u); if (!num(l) || !num(r)) return 0;
    return Math.round(l < WALL ? WALL - l : r > 800 - WALL ? 800 - WALL - r : 0);
  }

  /* đang đứng trên đất mà dáng bay, dáng xoay còn trộn dở: chân (hay lưng) không được xuyên qua sàn, nhấc cả người lên vừa đủ. Người cá (Thác) bơi là là nên bỏ qua */
  function floor(a, q, id, opt) {
    if (a.alt > 0 || a.an === 'run' && a._mo.gp != null || q.rag || q.fix || !(q.air || q.rot) || q.ride || id === 'khoax' && a.form === 2 /* than-ao.js tự đặt người sát đất */ || !opt.base || !window.KHUNG || !KHUNG.RIG[id] || !num(q.aF) || !num(q.tL)) return; const c = KHUNG.RIG[id](a.form); if (!c) return;
    const B = { ...opt.base(a), y: 0, air: false, rot: 0 }, bone = { ...c, hd: [0, 0, 0], sF: [0, 0, 0, 0], sB: [0, 0, 0, 0] }, up = KHUNG.lowest(c, q, -KHUNG.lowest(bone, B, 0)); const slack = id === 'thac' && a.form === 2 && a.an === 'run' ? 7 : 2; /* người cá bơi là là mặt nước */ if (num(up) && up > slack) q.y = (q.y || 0) - up + (slack > 2 ? slack : 0);
  }

  /* hiệu ứng dưới chân người bay, lướt: vẽ trước người. k: 0..1 hiện dần, tan dần; n: đếm nhịp; f: hướng mặt; đơn vị pixel sân, vẽ bằng ô vuông cho hợp hình pixel */
  const FREE_ = n => n === 'run' || n === 'idle';
  function bayFx(c, key, x, y, f, k, n, nuoc) {
    const o = (X, Y, w, h, col, al = 1) => { c.globalAlpha = al * k; c.fillStyle = col; c.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h)); }, h = q => { const z = Math.sin(q * 127.1) * 43758.5; return z - Math.floor(z); }; c.save();
    for (const [w, al] of [[34, .16], [24, .16]]) for (let i = -2; i <= 2; i++) o(x - w * Math.sqrt(1 - i * i / 9), 413 + i, 2 * w * Math.sqrt(1 - i * i / 9), 1, '#0a0a18', al); // bóng trên sàn
    if (key === 'khoi2') { // mây sét: người đứng trên, đuôi mây kéo về sau
      const B = [[-27, 4, 8], [-16, 2, 10], [-2, 3, 11], [13, 2, 11], [26, 3, 9], [37, 5, 6], [-38, 6, 6], [-48, 7, 4]], puff = (d, col) => { for (const [a, b, r] of B) { const R = (r + Math.sin(n / 7 + a) * .8 + d) * (.4 + .6 * k); for (let i = -Math.floor(R * .7); i <= R * .7; i++) { const w = Math.sqrt(Math.max(0, 1 - (i / (R * .72)) ** 2)) * R; o(x + a * f - w, y + b + i, 2 * w, 1, col); } } };
      puff(1.4, '#16224e'); puff(0, '#4f7fd6'); c.translate(0, -2); puff(-2.4, '#a9ccff'); c.translate(-2 * f, -1.5); puff(-5.4, '#eef6ff'); c.translate(2 * f, 3.5);
      for (let i = 0; i < 3; i++) { const q = Math.floor(n / 4) + i * 9; if (h(q) < .45) continue; let X = x + (h(q + 1) - .5) * 60, Y = y + 9; while (Y < 411) { const X2 = X + (h(Y + q) - .5) * 9; o(Math.min(X, X2), Y, Math.abs(X2 - X) + 2, 2, '#ffffff', .9); o(X2, Y, 2, 5, i % 2 ? '#8fe9ff' : '#d6f7ff', .9); X = X2; Y += 5; } }
    } else if (key === 'tuan2') { // vệt gió sau lưng
      for (let i = 0; i < 7; i++) { const q = (n * .055 + i * .37) % 1, s = Math.floor(n * .055 + i * .37) * 7 + i, Y = y - 62 + h(s) * 60, L = 14 + h(s + 2) * 26; o(f > 0 ? x - 26 - q * 60 - L : x + 26 + q * 60, Y, L, i % 3 ? 1 : 2, i % 3 ? '#ffffff' : '#7fb4ff', (1 - q) * .75); }
    } else if (key === 'khoa2') { // mảnh pixel vỡ rơi lại phía sau
      for (let i = 0; i < 14; i++) { const q = (n * .03 + i * .29) % 1, s = Math.floor(n * .03 + i * .29) * 11 + i, z = q < .4 ? 5 : q < .7 ? 4 : 2; o(x - f * (4 + q * 62 + h(s) * 14), y - 4 - h(s + 1) * 34 + q * 14, z, z, ['#ff4fd8', '#38e8ff', '#8a3cf0', '#c89aff'][i % 4], (1 - q) * .9); }
      for (let i = 0; i < 4; i++) o(x - 20 + h(i + (n >> 2)) * 30, y + 6 + i * 3, 8 + h(i * 3 + (n >> 2)) * 16, 1, i % 2 ? '#38e8ff' : '#ff4fd8', .7);
    } else { // Apollo: quầng nắng dưới chân, bụi vàng. Hải Thần: vệt nước, giọt xanh
      const C = nuoc ? ['#1f7fd0', '#4ab8f0', '#e2fbff'] : ['#ff9a2a', '#ffd34d', '#fff3c0'];
      for (const [w, col, al] of [[30, C[0], .35], [22, C[1], .55], [12, C[2], .8]]) for (let i = -3; i <= 3; i++) { const r = w * Math.sqrt(1 - i * i / 14) * (1 + Math.sin(n / 9) * .05); o(x - r, y + 7 + i * w / 24, 2 * r, 1.4, col, al); }
      for (let i = 0; i < 9; i++) { const q = (n * .022 + i * .31) % 1, s = Math.floor(n * .022 + i * .31) * 13 + i; o(x - f * (h(s) * 24 + q * 40), y + 8 - h(s + 1) * 20 - q * 16, q < .5 ? 3 : 2, q < .5 ? 3 : 2, i % 2 ? C[1] : C[2], 1 - q); }
    }
    c.restore();
  }

  /* nhịp thở khi đứng yên (mẫu: Idle của Pixel Prototype Player): bàn chân đứng im, gối chùng, thân hạ rồi nâng 3 px, ngực và đầu theo trễ. Hít vào hết là đúng y ảnh mẫu.
   * Không đổi dáng: lúc dán hình người lên sân thì xê từng dải hàng ngang, bớt hoặc lặp đúng một hàng ở chỗ nối, nên nét vẽ giữ nguyên.
   * THO: số px (mặc định 3; ai đã có nhún riêng khi dán ảnh thì 2). Máu dưới 30%: thở gấp và sâu hơn. m.th: 0..1 hiện dần khi đứng yên, tan nhanh khi cử động */
  const THO = { idol1: 0, idol2: 0 /* nhún, trôi sẵn trong dáng đứng */, rage1: 2, rage2: 2, khoa2: 2, khoax2: 0, thac2: 2, thac3: 2 }, met = a => a.hp > 0 && a.hp < 300;
  function hoi(a, id) { // bảng dải: [từ hàng nào (tọa độ sân), hạ mấy px], xếp từ trên xuống
    const m = a._mo, c = window.KHUNG && KHUNG.RIG[id] && KHUNG.RIG[id](id === 'khuong' ? 1 : a.form), A = THO[id + a.form] ?? 3; if (!c || !A || !(m.th > .02)) return null;
    const p = opt0(a), hip = -c.hip({ ...p, air: 0, rot: 0 }) * c.k, y = 412 + (y0(a, id) || 0) * c.k, sh = hip + -(c.sF || [0, -45])[1] * c.k * .8, neck = hip + (-c.hd[1] + c.hd[2] * .1) * c.k, am = (met(a) ? A + 1 : A) * smooth(m.th), at = lag => Math.round((1 + S(m.ph - lag)) / 2 * am);
    const T = at(0), V = at(.45), D = at(.95), L = [[-1e4, D], [y - neck, V], [y - (hip + sh) / 2, T]]; for (let i = 1; i <= T; i++) L.push([y - hip * (1 - .8 * i / (T + 1)), T - i]); // ống chân rút dần, rải đều từ hông xuống cổ chân
    const Q = L.map(q => [Math.round(q[0]), q[1]]); return Q.some(q => q[1]) ? Q : null;
  }
  const opt0 = a => { const q = a.pose || {}; return { tL: q.tL || 0, kL: q.kL || 0, tR: q.tR || 0, kR: q.kR || 0 }; };
  function xep(c, Q, ve) { // trong lúc vẽ người: mọi hình dán lên sân đều đi theo bảng dải
    const M0 = c.getTransform(), goc = CanvasRenderingContext2D.prototype.drawImage; if (M0.b || M0.c || !M0.d) return ve();
    c.drawImage = function (im, ...v) {
      const M = c.getTransform(), W = im.naturalWidth || im.width, H = im.naturalHeight || im.height; let sx = 0, sy = 0, sw = W, sh = H, x, y, w, h; if (v.length === 2) { [x, y] = v; w = W; h = H; } else if (v.length === 4) [x, y, w, h] = v; else [sx, sy, sw, sh, x, y, w, h] = v;
      const k = M.d / M0.d, f = (M.f - M0.f) / M0.d; if (Math.abs(M.b) > 1e-6 || Math.abs(M.c) > 1e-6 || !(k > 0) || !(h > 0)) return goc.call(c, im, ...v); const Y0 = y * k + f, Y1 = (y + h) * k + f, r = sh / (Y1 - Y0); // Y: tọa độ sân
      for (let i = 0; i < Q.length; i++) { const a = Math.max(Y0, Q[i][0]), z = Math.min(Y1, i + 1 < Q.length ? Q[i + 1][0] : 1e9); if (z <= a) continue; const o = Q[i][1], cuoi = z >= Y1, o2 = cuoi ? o : Q[i + 1][1], n = Math.min(z + o2 - o, Y1) - a; if (n <= 0) continue; goc.call(c, im, sx, sy + (a - Y0) * r, sw, n * r, x, (a + o - f) / k, w, n / k); }
    };
    try { return ve(); } finally { delete c.drawImage; }
  }

  const CLIPPED = { khoi1: 6, khuong1: 5 }; // búa bổ xuống thì cắm vào đất, bao kiếm lúc ngã không thọc qua sàn
  /* gắn vào lớp Actor của một nhân vật. opt: { crouch, busy() } , busy: đang chiếu cảnh phim thì để nguyên dáng */
  function install(Actor, id, opt) {
    Actor.prototype.motId = id; const P0 = { ...(PROFILE[id] || PROFILE.khuong), base: opt.base }, P2 = P0.two ? { ...P0.two, base: opt.base } : P0, P = a => a.form === 2 ? P2 : P0, step = Actor.prototype.step, draw = Actor.prototype.draw; let deep = 0;
    Actor.prototype.step = function () { deep++; try { return step.apply(this, arguments); } finally { if (!--deep) { tick(this, P(this)); if (window.TRUNGDON) TRUNGDON.tick(this, id, opt); feet(this, P(this), opt, id); } } };
    Actor.prototype.draw = function (tint, alpha) {
      if (!MOTION.on || alpha !== undefined || !this._mo || opt.busy()) return draw.apply(this, arguments);
      const real = this.pose, q = window.TRUNGDON ? TRUNGDON.shape(this, shape(this, P(this), opt.crouch, id), id, opt) : shape(this, P(this), opt.crouch, id); legs(this, q, id); floor(this, q, id, opt); q.land = !(this.alt > 0); this._q = q; const cut = q.land && CLIPPED[id + this.form] && typeof ctx !== 'undefined'; if (cut) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1600, 412 + 400 + CLIPPED[id + this.form]); ctx.clip(); } this.pose = q; const x = this.x; this.x += wall(this, q, id);
      if (this._mo.bay > .02 && typeof ctx !== 'undefined' && BAY[id + this.form] && !(this.alt > 0)) bayFx(ctx, id + this.form, this.x, 412 + Math.min(0, q.y || 0) * (KHUNG.RIG[id](this.form) || { k: .5 }).k, this.face, this._mo.bay, this._mo.bn, this.set().laNuoc);
      const Q = typeof ctx !== 'undefined' && !(this.alt > 0) ? hoi(this, id) : null; if (Q) for (const z of ['by', 'hy', 'hd', 'bob', 'nod']) if (num(q[z])) q[z] = 0; // nhịp thở cũ 1 px của từng người: thay bằng nhịp chung
      const bui = window.KHUNGDON && typeof ctx !== 'undefined' && this._mo.bui && this._mo.bui.length, cx = bui && typeof CAM === 'number' ? CAM : 0; if (bui) KHUNGDON.veBui(ctx, this, 412, cx, 0); // bụi lúc ngã: lớp sau lưng
      try { return Q ? xep(ctx, Q, () => draw.apply(this, arguments)) : draw.apply(this, arguments); }
      finally { if (cut) ctx.restore(); this.x = x; if (bui) KHUNGDON.veBui(ctx, this, 412, cx, 1); for (const k of ['hand', 'hand2', 'tip', 'core', 'feet', 'crown']) if (q[k] !== undefined) real[k] = q[k]; this.pose = real; } // khung xương ghi chỗ bàn tay vào dáng, hiệu ứng đọc lại
    };
  }

  /* người dán nguyên ảnh mẫu khi đứng yên: ảnh vẫn là ảnh đó, chỉ xê dịch từng dải 1-2 px cho sống:
   * hông nhún thì ống chân ngắn lại vài hàng (gối chùng), bàn chân đứng yên; hai tay ở hai mép ảnh lên xuống trễ hơn thân; vai và đầu lắc nhẹ. */
  function paste(g, img, x, y, a, waist = .5, w = img.width, h = img.height) {
    const m = a._mo; if (!MOTION.on || !m) return g.drawImage(img, x, y);
    const cut = Math.round(h * waist), foot = Math.round(h * .88), e = smooth(m.idle / 24), ph = m.ph;
    const drop = Math.round((1 + S(ph)) * 1.25 * e); // 0..2 px: hông hạ
    // chân: từ hông tới cổ chân rút bớt drop hàng, rải đều
    const n = drop + 1, L = foot - cut; let sy = cut, dy = y + cut + drop;
    for (let i = 0; i < n; i++) { const hh = Math.round(L * (i + 1) / n) - Math.round(L * i / n), keep = i < n - 1 ? hh - 1 : hh; g.drawImage(img, 0, sy, w, keep, x, dy, w, keep); sy += hh; dy += keep; }
    g.drawImage(img, 0, foot, w, h - foot, x, y + foot, w, h - foot);
    // thân trên: từng cột 3 px, càng ra mép càng trễ và lên xuống nhiều hơn
    const mid = w / 2; for (let c = 0; c < w; c += 3) { const cw = Math.min(3, w - c), far = clamp((Math.abs(c + 1 - mid) / mid - .34) / .5, 0, 1), up = Math.round(far * S(ph - .9 - far * .8 + (c > mid ? .5 : 0)) * 1.9 * e); g.drawImage(img, c, 0, cw, cut + 1, x + c, y + drop + up, cw, cut + 1); }
  }
  const busy = a => { const m = a._mo; if (window.CHINH_EDIT || (((window.CHINH || {})[a.motId] || {})[a.form] || {}).idle) return true; /* dáng đứng đã chỉnh tay: vẽ bằng khung xương, không dán ảnh mẫu */ if (!MOTION.on || !m) return false; if (m.idle < 9 || m.out || m.an !== a.an || sink(m) > (m.still ? .12 : .04)) { m.still = 0; m.calm = 0; return true; } if (m.still) return false; if (m.tk !== m.idle) { m.tk = m.idle; m.calm = m.off > .8 ? 0 : (m.calm || 0) + 1; } return !(m.still = m.calm > 5 ? 1 : 0); }; // còn đang nhún, hãm: vẽ bằng khung xương; chân yên liền 6 nhịp mới dán ảnh, đã dán thì giữ tới khi cử động (không nháy qua lại)

  /* đứng yên thì chuyển từ mảnh ráp sang ảnh mẫu đúng một lần: phải sát dáng mẫu liền 6 nhịp mới chuyển, chuyển rồi thì giữ tới khi cử động (nhịp thở không làm hình nháy qua lại) */
  const hold = (a, near) => { const m = a._mo; if (!MOTION.on || !m || window.CHINH_EDIT) return near; const G = GESTURE[a.motId] && GESTURE[a.motId][a.form - 1], gt = m.idle - WAIT;
    if (a.an !== 'idle' || a.pose.bieu || m.an !== 'idle' || m.out || m.re || a.alt > 0 || a.form !== m.hf || sink(m) > .12 || G && gt >= 0 && gt % REPEAT < G[0]) { m.hd = 0; m.hf = a.form; return false; }
    if (m.hd >= 6) return true; if (m.hk !== m.idle) { m.hk = m.idle; m.hd = near ? m.hd + 1 : 0; } return m.hd >= 6; };

  const MOTION = window.MOTION = { on: true, hold, install, paste, busy, shape, tick, PROFILE, GESTURE };
})();
