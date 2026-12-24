/* Lớp chuyển động chung cho mọi võ sinh (sân đấu nạp file này, arena.js gắn vào từng nhân vật).
 * CHỈ đổi dáng lúc vẽ: khung hình chiêu, đòn trúng, sát thương, vị trí đều giữ nguyên, nên không ảnh hưởng cân bằng.
 *   1. Quán tính: thân, đầu, tay (và rìu, kiếm, đuôi, xúc tu) trễ một nhịp rồi vung quá đà một chút trước khi đứng lại.
 *   2. Sức nặng: nhún gối khi tiếp đất, khi hãm chạy, khi đổi hướng, khi tung đòn đứng.
 *   3. Phản ứng: dội lại khi đỡ đòn. Trúng đòn, choáng, văng, ngã, đứng dậy: xem shared/trung-don.js.
 *   4. Cử chỉ riêng khi đứng yên lâu (GESTURE).
 *   5. Mềm khớp: khuỷu và gối gập thêm khi tay, chân đang vung; ống chân trễ theo đùi; giữ dáng nào cũng còn thở và đổi trọng tâm (không đứng hình).
 *   6. Không khớp nào nhảy cóc: khớp đang vẽ xoay tối đa TURN độ mỗi khung, phần còn lại trả ở khung sau, nên cú đấm cú đá luôn có dáng ở giữa.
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
    khoi: { turn: 0, k: .09, d: .27, arm: .8, head: .9, torso: 1.2, heavy: .7 },    // rìu nặng kéo người theo
    tuan: { k: .20, d: .42, arm: 1, head: .9, torso: 1, heavy: .4 },       // võ sĩ: gọn, bật nhanh
    apollo: { k: .16, d: .36, arm: 1, head: 1.1, torso: 1, heavy: .5 },    // dạng 1 nhún nhảy, dạng 2 vững
    khoa: { k: .15, d: .35, arm: .9, head: .9, torso: 1, heavy: .5 },
    khoax: { k: .14, d: .34, arm: .9, head: 1, torso: 1, heavy: .5 },
    nhiem: { turn: 0, k: .22, d: .42, arm: .9, head: 1, torso: 1.1, heavy: .35 },   // nhanh nhất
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

  const TURN = 44, TURNED = ['torso', 'aF', 'aB', 'fF', 'fB', 'tL', 'tR', 'kL', 'kR'];
  const state = a => a._mo || (a._mo = { o: {}, v: {}, d: {}, prev: null, form: a.form, an: a.an, face: a.face, alt: 0, hp: a.hp, sq: null, idle: 0, seed: (a.x || 0) % 97, ph: (a.x || 0) % 6, bend: { aF: 0, aB: 0 }, knee: { tL: 0, tR: 0 }, live: 0 });
  function dip(m, amt, dur) { if (!m.sq || amt >= sink(m)) m.sq = { t: 0, amt, dur }; }
  function sink(m) { const q = m.sq; if (!q) return 0; return q.amt * (q.t < 3 ? smooth(q.t / 3) : 1 - smooth((q.t - 3) / q.dur)); }
  const kick = (m, k, v) => { m.v[k] = (m.v[k] || 0) + v; };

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
    const calm = GROUNDED(a.an) || a.an === 'guard'; m.ph += a.an === 'idle' ? .062 : .1; m.live += ((/^(down|launch|lose)$/.test(a.an) ? 0 : a.an === 'run' ? .3 : calm ? 1 : .6) - m.live) * .08;
    if (m.sq && ++m.sq.t > m.sq.dur + 3) m.sq = null;
    /* giới hạn tốc độ xoay của dáng vẽ ra; đang lộn, đang ẩn hoặc vừa đổi dạng thì theo ngay dáng thật */
    const S0 = m.prev && !p.rot && !m.prev.rot && (p.al ?? 1) > .3 && (m.prev.al ?? 1) > .3 && P.turn !== 0 && !p.snap ? m.shown : null; m.shown = {};
    for (const k of TURNED) if (num(p[k])) { const lim = p.quick ? 80 : TURN, d = S0 && num(S0[k]) ? p[k] - S0[k] : 0; m.shown[k] = Math.abs(d) > lim && !(p.swing && SWUNG.includes(k)) && !(Math.abs(d) > 300 && Math.abs(Math.abs(d) - 360) < lim) ? S0[k] + clamp(d, -lim, lim) : p[k]; } // quick: đòn vung nhanh; lệch đúng một vòng 360 độ là cùng một góc
    m.idle = a.an === 'idle' ? m.idle + 1 : 0;
    m.prev = p; m.an = a.an; m.face = a.face; m.alt = a.alt || 0; m.hp = a.hp;
  }

  const soft = (o, cap) => cap * Math.tanh(o / cap);
  function shape(a, P, crouch, id) { // dáng để vẽ, không đụng vào dáng thật
    const m = a._mo, p = a.pose, q = { ...p }; if (!m || p.fix) return q; // fix: tay hay đầu đang chống xuống sàn, giữ đúng dáng để chỗ chống không hở
    if (m.shown && m.prev === p) Object.assign(q, m.shown);
    const flat = !p.rot && !p.turn && !p.ride;
    /* cử chỉ lúc đứng yên */
    const G = GESTURE[id] && GESTURE[id][a.form - 1], gt = m.idle - WAIT;
    if (G && gt >= 0 && a.an === 'idle') { const t = gt % REPEAT; if (t < G[0]) { const e = smooth(Math.min(t, G[0] - t) / 10), z = G[1](t); for (const k in z) if (num(z[k])) q[k] = (num(p[k]) ? p[k] : 0) + (z[k] - (num(p[k]) ? p[k] : 0)) * e; else if (z[k] !== undefined) q[k] = z[k]; } }
    /* nhún gối: trộn về thế hạ thấp của chính nhân vật; bỏ qua khi bay, đá, nằm */
    const c = sink(m), stand = flat && !p.air && !(a.alt > 0) && Math.abs(p.y || 0) < 5 && GROUNDED(a.an) && num(p.tL) && num(p.kL) && p.kR < 45 && p.tR < 76 && p.kL < 45;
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
    for (const s of ['L', 'R']) { const T = 't' + s, K = 'k' + s; if (!num(p[T]) || !num(p[K]) || !num(q[K])) continue; const b = p[K] - p[T]; if (b < 0) q[K] = Math.min(q[K] - soft(m.knee[T], 14), q[T]); else q[K] = Math.max(q[K], q[T] + Math.min(b, 0)); }
    if (Array.isArray(p.t) && m.t) q.t = p.t.map((z, i) => m.t[i] ? [z[0] + soft(m.t[i][0], 16), z[1] + soft(m.t[i][1], 14), z[2], z[3]] : z);
    return q;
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
    if (a.alt > 0 || q.rag || q.fix || !(q.air || q.rot) || q.ride || id === 'thac' || id === 'khoax' && a.form === 2 /* than-ao.js tự đặt người sát đất */ || !opt.base || !window.KHUNG || !KHUNG.RIG[id] || !num(q.aF) || !num(q.tL)) return; const c = KHUNG.RIG[id](a.form); if (!c) return;
    const B = { ...opt.base(a), y: 0, air: false, rot: 0 }, bone = { ...c, hd: [0, 0, 0], sF: [0, 0, 0, 0], sB: [0, 0, 0, 0] }, up = KHUNG.lowest(c, q, -KHUNG.lowest(bone, B, 0)); if (num(up) && up > 2) q.y = (q.y || 0) - up;
  }

  /* gắn vào lớp Actor của một nhân vật. opt: { crouch, busy() } , busy: đang chiếu cảnh phim thì để nguyên dáng */
  function install(Actor, id, opt) {
    Actor.prototype.motId = id; const P0 = PROFILE[id] || PROFILE.khuong, P = a => a.form === 2 && P0.two || P0, step = Actor.prototype.step, draw = Actor.prototype.draw; let deep = 0;
    Actor.prototype.step = function () { deep++; try { return step.apply(this, arguments); } finally { if (!--deep) { tick(this, P(this)); if (window.TRUNGDON) TRUNGDON.tick(this, id, opt); } } };
    Actor.prototype.draw = function (tint, alpha) {
      if (!MOTION.on || alpha !== undefined || !this._mo || opt.busy()) return draw.apply(this, arguments);
      const real = this.pose, q = window.TRUNGDON ? TRUNGDON.shape(this, shape(this, P(this), opt.crouch, id), id, opt) : shape(this, P(this), opt.crouch, id); floor(this, q, id, opt); this.pose = q; const x = this.x; this.x += wall(this, q, id);
      try { return draw.apply(this, arguments); }
      finally { this.x = x; for (const k of ['hand', 'hand2', 'tip', 'core', 'feet', 'crown']) if (q[k] !== undefined) real[k] = q[k]; this.pose = real; } // khung xương ghi chỗ bàn tay vào dáng, hiệu ứng đọc lại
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
  const busy = a => { const m = a._mo; if (window.CHINH_EDIT || (((window.CHINH || {})[a.motId] || {})[a.form] || {}).idle) return true; /* dáng đứng đã chỉnh tay: vẽ bằng khung xương, không dán ảnh mẫu */ return !!(MOTION.on && m && (sink(m) > .04 || m.idle < 9 && Math.abs(m.o.torso || 0) > 1.5)); }; // còn đang nhún, hãm: vẽ bằng khung xương, chưa dán ảnh

  const MOTION = window.MOTION = { on: true, install, paste, busy, shape, tick, PROFILE, GESTURE };
})();
