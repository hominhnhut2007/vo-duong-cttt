/* KHUNG TRÚNG ĐÒN CHUẨN: một khuôn chung cho mọi nhân vật. Chỉ đổi cách vẽ: thời gian khựng, chỗ đứng, sát thương giữ nguyên.
 *
 * Các pha: chạm (đầu giật, mặt nhăn) -> ngửa hoặc gập, giữ dáng -> dính tiếp thì dội thêm lực vào đúng dáng đang có -> văng chữ V -> mông chạm đất, nảy một lần -> nằm -> dậy.
 * Mỗi khớp là một lò xo có khối lượng riêng (LOXO). Đòn đánh KHÔNG đặt lại dáng mà đẩy thêm vận tốc (LUC), nên dính liên tiếp vẫn liền mạch.
 *   thân đi trước, đầu quật theo, bắp tay trễ hơn thân, cẳng tay trễ hơn bắp tay, bàn tay trễ hơn cẳng tay.
 *
 * Thêm nhân vật mới: viết một dòng trong MAU, khoá là id + dạng (ví dụ nhut1):
 *   bien   biên độ ngả người (1 là chuẩn, người nặng .7, người nhẹ 1.2)
 *   nang   nặng nhẹ: chia tần số lò xo (1 chuẩn, 1.3 chậm và ì hơn)
 *   dang   (tuỳ chọn) ghi đè dáng: { nguaA: {...} }
 *   nam    nằm ngửa phẳng lưng: 1 rig vẽ tay và chân F sau cùng (phía gần là F); 2 tay gần là F, chân gần là L; 3 tay gần đã ở mép sau lưng sẵn, chân gần là L; bỏ trống: nằm nghiêng (giáp, quái)
 *   cao    (tuỳ chọn) nhân độ cao lúc bị hất văng, cho người lơ lửng, chân buông dài
 *   vk     (tuỳ chọn) 'F' hoặc 'B': tay trước hay tay sau đang cầm vũ khí dài. Tay đó chỉ xê dịch quanh thế cầm, để vũ khí không quét ngang mặt
 *   vat    (tuỳ chọn) mảnh đồ cầm trên tay, trúng đòn thì văng ra, rơi có trọng lực, hết đòn thì bay về
 *   rig vẽ đọc thêm: pose.bieu (tên mặt: Dau, Keu, Soc, Nham, He), pose.xoe, pose.xoeB (tay trước, tay sau: 1 với ra, 2 buông lỏng), pose.wF, pose.wB (cổ tay), pose.gF (mũi chân trước nhấc, trụ gót)
 * Mặt: KHUNGDON.mat(ảnh, đầu gốc, toạ độ) tự vẽ ra 5 mặt từ đầu gốc, chỉ cần chỉ chỗ mắt gần, mắt xa, miệng.
 * Góc: 0 xuống dưới, dương về phía trước mặt; T, H âm là ngửa ra sau (giống trung-don.js). */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, near = (a, b) => b + (((a - b + 180) % 360 + 360) % 360 - 180);
  const CH = ['T', 'H', 'aF', 'fF', 'aB', 'fB', 'tL', 'kL', 'tR', 'kR', 'dx', 'gF', 'wF', 'wB'];
  /* [tần số Hz, độ hãm]: nhanh và hãm chắc ở hông, chân; chậm và còn đung đưa ở bàn tay */
  const LOXO = { T: [4.6, .74], H: [4.3, .5], aF: [3.7, .62], fF: [3.1, .54], aB: [3.9, .64], fB: [3.3, .56], tL: [5.2, .9], kL: [5.2, .9], tR: [5, .86], kR: [5, .86], dx: [5, .95], gF: [4.4, .7], wF: [3.2, .42], wB: [3.4, .44] };
  /* dáng giữ. nguaA: ngửa, tay trước quăng thấp, tay sau che cằm, chân trước duỗi trụ gót. nguaB: ưỡn sâu, tay sau ôm bụng, há miệng. gap: gập bụng. xoan: mặt quay đi. khuyu: sụm gối.
   * Tay là góc thật. Chân (tL, kL, tR, kR) là độ LỆCH so với thế đứng của chính nhân vật, vì mỗi người đứng rộng hẹp khác nhau. */
  const DANG = {
    nguaA: { T: -23, H: -18, aF: 48, fF: 70, aB: 46, fB: 166, tL: 16, kL: -15, tR: 8, kR: 19, dx: -14, gF: 20, bieu: 'Dau' },
    nguaB: { T: -30, H: -22, aF: 66, fF: 88, aB: -14, fB: 84, tL: 26, kL: -11, tR: 17, kR: 24, dx: -20, gF: 28, bieu: 'Keu' },
    gap: { T: 33, H: 15, aF: 40, fF: 96, aB: 22, fB: 92, tL: 12, kL: -27, tR: 16, kR: -22, dx: -15, gF: 0, bieu: 'Keu' },
    xoan: { T: -13, H: 19, aF: 24, fF: 86, aB: -44, fB: -12, tL: 8, kL: -15, tR: 10, kR: 4, dx: -10, gF: 8, bieu: 'Dau' },
    khuyu: { T: 16, H: -13, aF: 62, fF: 92, aB: -40, fB: -8, tL: 4, kL: -49, tR: 30, kR: -36, dx: -10, gF: 0, bieu: 'Dau' }
  };
  const THU = { high: ['nguaA', 'nguaB', 'xoan', 'nguaB'], mid: ['nguaA', 'gap', 'nguaB', 'nguaA'], low: ['khuyu', 'gap'] }; // trúng liên tiếp thì đi lần lượt
  /* lực lúc chạm (độ mỗi khung). Trúng đầu: đầu giật trước. Trúng bụng: đầu và tay trễ lại rồi mới quật theo */
  const LUC = { high: { T: -2.2, H: -8, aF: 3.4, fF: 6, aB: 3, fB: 7, dx: -1.6, wF: -6, wB: -5 }, mid: { T: -3.4, H: 4.5, aF: 5, fF: 7.5, aB: 4, fB: 6, dx: -2.4, wF: -7, wB: -6 }, low: { T: 2.4, H: -4, aF: 3, fF: 4, aB: -3, fB: -3, dx: -1, wF: -4, wB: 4 } };
  const GIU = 9; // giữ dáng bao nhiêu khung trước khi thả về thế thủ
  const MAU = {
    khuong1: { bien: 1, nang: 1, nam: 2 }, khuong2: { bien: .95, nang: 1, vk: 'F' }, thac1: { bien: .9, nang: 1.15, nam: 2 }, thac2: { bien: 1, nang: 1.05, nam: 2 }, thac3: { bien: .6, nang: 1.35 },
    nhut1: { bien: 1, nang: 1, nam: 1 }, nhut2: { bien: 1.05, nang: 1, nam: 1 }, long1: { bien: 1, nang: 1, nam: 1 }, long2: { bien: .8, nang: 1.1 }, rage1: { bien: 1.1, nang: 1, nam: 3 }, rage2: { bien: .75, nang: 1.1, nam: 1 },
    khoi1: { bien: .95, nang: 1.12, vk: 'F', nam: 2 }, khoi2: { bien: .85, nang: 1.05, vk: 'F', nam: 1 }, tuan1: { bien: 1, nang: 1, vat: 'cube', nam: 1 }, tuan2: { bien: 1.08, nang: 1.05, nam: 1 }, khoa1: { bien: 1, nang: 1.05, nam: 1 }, khoa2: { bien: .95, nang: 1.05, nam: 1 },
    khoax1: { bien: 1.05, nang: 1, nam: 2 }, khoax2: { bien: .9, nang: 1.05, cao: 1.9 }, nhiem1: { bien: 1.1, nang: .95, nam: 3 }, nhiem2: { bien: 1, nang: .95, nam: 3 }, apollo1: { bien: 1, nang: 1, nam: 1 }, apollo2: { bien: .7, nang: 1.2, vk: 'B', cao: 1.5, nam: 1 },
    aa1: { bien: 1, nang: 1, nam: 1 }, aa2: { bien: .9, nang: 1.05, nam: 1 }, nguyen1: { bien: 1, nang: 1, nam: 1 }, nguyen2: { bien: .55, nang: 1.4, vk: 'F' }, idol1: { bien: 1.05, nang: 1, nam: 1 }, idol2: { bien: .95, nang: 1.05, nam: 1 }
  };
  const EP = { gap: 'Keu', ngua: 'Dau', xoan: 'Dau', bat: 'Soc' };

  const co = (id, form) => MAU[id + form];
  function buoc(s, X, nang, siet = 1) { // một khung lò xo: siet > 1 thì bám dáng đích chặt hơn
    for (const f of CH) { const [hz, z] = LOXO[f], w = 6.2832 * hz * siet / nang / 60; s.w[f] = (s.w[f] + (X[f] - s.o[f]) * w * w) / (1 + 2 * z * w + w * w); s.o[f] += s.w[f]; }
  }
  function tick(a, id, m, r, cam) {
    const M = co(id, a.form); if (!M) { m.kd = null; return; }
    const hit = r && a.an === 'hit' && !(a.stun3 > 2);
    if (hit) {
      const c = m.clock, moi = !m.kd || m.kd.re !== r; let s = m.kd; const B = r.base;
      if (!s || c - s.at > 3) { s = m.kd = { o: {}, w: {}, n: -1, het: -99 }; const L = m.seen || {}; for (const f of CH) { s.o[f] = L[f] ?? B[f] ?? 0; s.w[f] = 0; } for (const f of ['aF', 'fF', 'aB', 'fB']) s.o[f] = near(s.o[f], 60); s.at = c; }
      if (moi) {
        s.n = c - s.het < 45 ? s.n + 1 : 0; s.het = c; s.re = r; s.t = 0; const by = a.hurtBy || {}, h = LUC[by.h] ? by.h : 'mid', ten = THU[h][s.n % THU[h].length], D = { ...DANG[ten], ...((M.dang || {})[ten] || {}) }, k = M.bien * (by.heavy ? 1.12 : 1); s.ten = ten;
        s.X = { ...B, wF: 0, wB: 0, gF: 0, dx: 0, ...D }; for (const f of ['T', 'H', 'dx']) s.X[f] *= k; for (const f of ['tL', 'kL', 'tR', 'kR']) s.X[f] = B[f] + D[f] * M.bien; if (M.vk) for (const f of ['a' + M.vk, 'f' + M.vk]) s.X[f] = B[f] + clamp((s.X[f] - B[f]) * .3, -16, 16); s.mat = D.bieu; for (const f in LUC[h]) s.w[f] += LUC[h][f] * k / M.nang * (h === 'mid' && ten === 'gap' && f === 'T' ? -1 : 1);
        roi(a, M, s.n, cam);
      }
      s.at = c; s.t++; const Z = { wF: 0, wB: 0, gF: 0, dx: 0 }; let X = s.X, siet = 1.12;
      if (a.ep) { X = { ...Z, ...r.fill(a.ep), gF: a.ep.T < -25 && !('tL' in a.ep) ? 24 : 0 }; s.mat = a.ep.mat || (a.ep.T < -40 ? 'Soc' : a.ep.T < -30 ? (s.t % 60 < 26 ? 'Dau' : 'Keu') : 'Dau'); s.t2 = 0; siet = 1 + (a.epV || .5) * .7; }
      else { s.t2 = (s.t2 ?? s.t) + 1; if (s.t > GIU) { const e = smooth((s.t - GIU) / 9), Y = { ...B, ...Z }; X = {}; for (const f of CH) X[f] = s.X[f] + (Y[f] - s.X[f]) * e; siet = 1; } }
      const f0 = s.o.fF, b0 = s.o.fB; for (let i = moi ? 3 : 1; i--;) buoc(s, X, M.nang, siet); /* khung chạm đi luôn 3 nhịp: lúc cả hai khựng lại thì người đã đang giật */ s.w.wF -= clamp(s.o.fF - f0, -14, 14) * .16; s.w.wB -= clamp(s.o.fB - b0, -14, 14) * .16; // bàn tay bị kéo lê theo cẳng tay
      s.o.H = clamp(s.o.H, -26, 26); s.o.wF = clamp(s.o.wF, -38, 38); s.o.wB = clamp(s.o.wB, -38, 38); s.o.gF = clamp(s.o.gF, 0, 34); s.o.kL = Math.min(s.o.kL, s.o.tL); s.o.kR = Math.min(s.o.kR, s.o.tR); s.o.fF = Math.max(s.o.fF, s.o.aF); s.o.fB = Math.max(s.o.fB, s.o.aB);
      s.tm = !a.ep && s.t > 13 ? 'He' : s.mat;
    } else if (m.kd && !r && m.out) { // vừa hết khựng: lò xo chạy tiếp cho tới khi người đứng yên hẳn
      const s = m.kd, q = m.kdB; if (q) { buoc(s, { ...q, wF: 0, wB: 0, gF: 0, dx: 0 }, M.nang, 1.1); s.o.fF = Math.max(s.o.fF, s.o.aF); s.o.fB = Math.max(s.o.fB, s.o.aB); s.o.kL = Math.min(s.o.kL, s.o.tL); s.o.kR = Math.min(s.o.kR, s.o.tR); } s.at = m.clock; s.tm = m.out < 8 ? 'He' : '';
    } else if (r) { if (r.an !== 'hit' && m.kdR !== r) roi(a, M, 2, cam); m.kdR = r; m.kd = null; } else m.kd = null;
    if (r) { m.nh = null; a.giat = null; } else { nhoi(a, m, M); const n = m.nh; if (n) { for (const f of ['T', 'H', 'aF', 'aB', 'dx']) { const [hz, z] = LOXO[f], w = 6.2832 * hz / M.nang / 60; n.w[f] = (n.w[f] - n.o[f] * w * w) / (1 + 2 * z * w + w * w); n.o[f] += n.w[f]; } if (++n.t > 24) m.nh = null; } }
    vat(a, M, m, cam); bui(a, m, r, cam);
  }
  /* nhói: dính đòn mà không bị khựng (đang có giáp, đang ra chiêu, chiêu nhiều nhát). Vẫn làm tiếp việc đang làm, chỉ cộng thêm một cú giật của thân, đầu và mặt nhăn lên dáng đang có */
  function nhoi(a, m, M) {
    if (!a.giat) return; const h = a.giat; a.giat = null; const n = m.nh || (m.nh = { o: { T: 0, H: 0, aF: 0, aB: 0, dx: 0 }, w: { T: 0, H: 0, aF: 0, aB: 0, dx: 0 }, n: 0 }), k = M.bien / Math.sqrt(M.nang), v = m.nhL && m.clock - m.nhL < 10 ? .55 : 1, L = h === 'low' ? [4, -5, 2, -2, -1.4] : h === 'high' ? [-5, -8, 3, -3, -2.2] : [-6, -6, 3.4, -3.4, -2.6];
    ['T', 'H', 'aF', 'aB', 'dx'].forEach((f, i) => { n.w[f] += L[i] * k * v; n.o[f] += L[i] * k * v; }); n.t = 0; n.n++; m.nhL = m.clock;
  }
  /* mặt khi choáng, văng, nằm, dậy */
  function mat(a, m, r) {
    if (!r) return m.kd && m.out ? m.kd.tm : ''; const t = r.t, N = r.N;
    if (r.an === 'hit' && m.kd) return m.kd.tm;
    if (r.an === 'hit' || r.an === 'stun') return m.clock % 34 < 7 ? 'Nham' : 'He';
    if (r.an === 'launch') return t < 4 ? 'Keu' : t < N * .8 ? 'Soc' : 'Dau';
    if (r.an === 'lose') { const n = r.n || t; return n < 9 ? 'Keu' : n < 26 ? 'He' : n < 42 ? 'Dau' : 'Nham'; }
    return t < 9 ? 'Dau' : t < r.t1 - 14 ? 'Nham' : t < r.t1 - 6 ? 'He' : t < r.t1 + 10 ? 'Dau' : t < N - 2 ? 'He' : '';
  }
  /* ghi phần thêm vào dáng: mặt, tay xoè, cổ tay, gót */
  function them(a, id, m, r, q) {
    const M = co(id, a.form); if (!M) return q; if (!r) nhoi(a, m, M); const n = r ? null : m.nh; if (n) { q.torso = (q.torso || 0) + n.o.T; q.head = clamp((q.head || 0) + n.o.H, -26, 26); q.x = (q.x || 0) + n.o.dx; if (M.vk !== 'F') { q.aF += n.o.aF; q.fF += n.o.aF * 1.4; } if (M.vk !== 'B') { q.aB += n.o.aB; q.fB += n.o.aB * 1.4; } }
    const f = mat(a, m, r) || (n ? n.t < 11 ? n.n % 2 ? 'Dau' : 'Keu' : n.t < 17 ? 'He' : '' : ''); if (f) q.bieu = f; if (m.vr) q.cube = 0;
    /* 1: với ra, 2: buông lỏng */ if (r) { const s = m.kd, nam = r.an === 'down' || r.an === 'lose' && (r.n || 0) > 24 || r.an === 'stun'; q.xoe = r.an === 'down' && r.t > r.t1 + 6 ? 0 : nam ? 2 : 1; q.xoeB = q.xoe && (nam || s && /nguaB|gap|khuyu/.test(s.ten) && !a.ep ? 2 : 1); } else if (m.kd && m.out && m.out < 7) q.xoe = q.xoeB = 2;
    if (m.kd && (!r || r.an === 'hit')) { const e = r ? 1 : 1 - smooth(m.out / 14); q.wF = m.kd.o.wF * e; q.wB = m.kd.o.wB * e; q.gF = m.kd.o.gF * e; } return q; // nhói thì chỉ thêm mặt và cú giật, tay chân vẫn theo chiêu
  }
  /* ---------- đồ cầm văng khỏi tay ---------- */
  function roi(a, M, n, cam) { const m = a._mo; if (!M.vat || a.form !== 1) return; const h = (m.seenHand || [90, -140]).map(v => v * .5); if (m.vr && m.vr.ve === undefined) { const v = m.vr; if (v.y > -14) { v.vy = -3.2; v.vx = -a.face * 1.4; v.g = 11; } return; } if (m.vr) { m.vr.ve = undefined; m.vr.vy = -4.5; m.vr.vx = -a.face * 1.2; return; } m.vr = { x: a.x + cam + a.face * h[0], y: h[1] - (a.alt || 0), vx: a.face * (.5 + n * .2), vy: -5.6, q: 0, g: 15 }; }
  function vat(a, M, m, cam) {
    const v = m.vr; if (!v) return; if (!M.vat || a.form !== 1) { m.vr = null; return; }
    const dang = /^(hit|stun|launch|down|lose)$/.test(a.an), h = (a.pose.hand || m.seenHand || [90, -140]).map(z => z * .5);
    if (v.ve === undefined) { v.vy += .42; v.x += v.vx; v.y += v.vy; v.q += v.g; if (v.y > -6) { v.y = -6; if (v.vy > 1.4) { v.vy *= -.42; v.vx *= .6; v.g *= .5; } else { v.vy = 0; v.vx *= .8; v.g = (Math.round(v.q / 90) * 90 - v.q) * .3; } } if (!dang) { v.nghi = (v.nghi || 0) + 1; if (v.nghi > 5) { v.ve = 0; v.x0 = v.x; v.y0 = v.y; v.q0 = v.q; } } else v.nghi = 0; }
    else { v.ve++; const t = v.ve / 12, e = smooth(t), X = a.x + cam + a.face * h[0], Y = h[1] - (a.alt || 0); v.x = v.x0 + (X - v.x0) * e; v.y = v.y0 + (Y - v.y0) * e - Math.sin(Math.PI * t) * 16; v.q = v.q0 * (1 - e); if (t >= 1) m.vr = null; }
  }
  /* ---------- bụi ----------
   * Mỗi cú chạm đất thổi ra nhiều luồng bụi sát sàn: vọt nhanh rồi bị không khí hãm, càng loang càng loãng, mép ngoài cuộn lên. Cộng mật độ các luồng lại, nhân với vân nhiễu trôi chậm,
   * nên đám bụi có mép rách, chỗ dày chỗ mỏng và tan bằng cách thủng dần chứ không teo lại. Kèm vài hạt cát bay theo trọng lực. Hai lớp: sau lưng (cao, xa) và trước người (thấp, thưa).
   * Vị trí tính sẵn, không dùng số ngẫu nhiên chung nên không ảnh hưởng trận. */
  const ng = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, BW = 280, BH = 58, NN = 64;
  const NHIEU = (() => { const o = new Float32Array(NN * NN), oc = (n, k, w) => { for (let y = 0; y < NN; y++) for (let x = 0; x < NN; x++) { const u = x / NN * n, v = y / NN * n, a = Math.floor(u), b = Math.floor(v), f = smooth(u - a), g = smooth(v - b), h = (p, q) => ng((p % n) * 17.3 + (q % n) * 71.9 + k); o[y * NN + x] += w * ((h(a, b) * (1 - f) + h(a + 1, b) * f) * (1 - g) + (h(a, b + 1) * (1 - f) + h(a + 1, b + 1) * f) * g); } }; oc(6, 3, .5); oc(13, 40, .32); oc(27, 90, .18); return o; })();
  function bui(a, m, r, cam) {
    const B = m.bui || (m.bui = []);
    for (const b of B) { b.t++; if (b.cat) { b.vy += .34; b.x += b.vx; b.y += b.vy; if (b.y > 0) { b.y = 0; b.vy *= -.3; b.vx *= .5; } } else { b.x += b.vx; b.vx *= .885; b.y += b.vy; b.vy = b.vy * .94 - .006; b.r += (b.R - b.r) * .085; } }
    if (B.length) m.bui = B.filter(b => b.t < b.L); if (!r) return;
    const lan = r.an === 'launch' && r.t >= r.N * .8 && !r.cham ? 1 : r.an === 'down' && r.t >= 2 && !r.cham ? 2 : 0; if (!lan || (a.alt || 0) > 4) return; r.cham = 1;
    const lui = -a.face, X = a.x + cam + (a.pose.x || 0) * (r.c ? r.c.k : .5) * a.face, no = (x, manh, rong, n, k) => { // no: một cú chạm ở x, rong: bề ngang chỗ chạm, bụi bị kéo thêm theo hướng người đang trượt
      for (let i = 0; i < n; i++) { const h = k + i * 7, u = (i + .5) / n * 2 - 1 + (ng(h) - .5) * .3, sau = i % 3 !== 2; m.bui.push({ x: x + u * rong, y: sau ? -5 : 3, vx: (u * 3.3 + lui * .3 + (ng(h + 1) - .5)) * manh, vy: -(.22 + ng(h + 2) * .6 + Math.abs(u) * .2) * manh * (sau ? 1 : .3), r: 3.4 + ng(h + 3) * 1.8, R: (14 + ng(h + 4) * 9) * (sau ? 1 : .68) * (.65 + manh * .35), d: (sau ? 1 : .8) * (.75 + ng(h + 5) * .5), t: -Math.floor(ng(h + 6) * 3), L: 34 + Math.floor(ng(h + 7) * 20), sau, k: h }); }
      for (let i = 0; i < n * .8; i++) { const h = k + 300 + i * 5, u = ng(h) * 2 - 1; m.bui.push({ cat: 1, x: x + u * rong, y: -1, vx: (u * 2.6 + lui * .8) * manh, vy: -(1.2 + ng(h + 1) * 2.3) * manh, t: 0, L: 16 + Math.floor(ng(h + 2) * 14), sau: i % 2, c: ng(h + 3) }); }
    };
    if (lan === 1) no(X, .85, 9, 9, 11); else { no(X + lui * 22, 1, 30, 17, 57); no(X + lui * 60, .5, 6, 4, 131); no(X - lui * 44, .8, 10, 8, 171); } // mông trước, rồi lưng và gáy
  }
  let bC = null, bD = null; const mD = new Float32Array(BW * BH);
  function veBui(g, a, san, cam, lop) { // motion.js gọi trước và sau khi vẽ người. lop 0: vẽ trước khi vẽ người, 1: vẽ sau
    const m = a._mo; if (!m || !m.bui || !m.bui.length) return; const L = m.bui.filter(b => !!b.sau === !lop && b.t >= 0); if (!L.length) return; const P = L.filter(b => !b.cat);
    if (P.length) {
      if (!bC) { bC = document.createElement('canvas'); bC.width = BW; bC.height = BH; bD = bC.getContext('2d').createImageData(BW, BH); }
      const x0 = Math.round(P.reduce((s, b) => s + b.x, 0) / P.length - BW / 2), y0 = -BH + 5, v = bD.data; mD.fill(0); v.fill(0); let l = BW, h = 0;
      for (const b of P) { const k = b.t / b.L, rx = b.r * 1.35, ry = b.r * .8, A = b.d * Math.min(1.6, 135 / (b.r * b.r)) * (1 - smooth((k - .25) / .75)) * Math.min(1, (b.t + 1) / 3), cx = b.x - x0, cy = Math.min(b.y, 1 - ry * .35) - y0, xa = Math.max(0, Math.floor(cx - rx * 1.7)), xb = Math.min(BW - 1, Math.ceil(cx + rx * 1.7)), ya = Math.max(0, Math.floor(cy - ry * 1.7)), yb = Math.min(BH - 1, Math.ceil(cy + ry * 1.7)); l = Math.min(l, xa); h = Math.max(h, xb); for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry, q = 1 - (dx * dx + dy * dy) * .36; if (q > 0) mD[y * BW + x] += A * q * q * q; } }
      const T = P[0].t, nx = T * .22, ny = T * .3;
      for (let y = 1; y < BH; y++) for (let x = l; x <= h; x++) { const i = y * BW + x, d = mD[i]; if (d < .05) continue; const n = NHIEU[(Math.floor(y * 1.5 + ny) & 63) * NN + (Math.floor(x + x0 + nx + 6400) & 63)], z = d * clamp((n - .24) * 2.7, 0, 1.6) - .06; if (z < .06) continue; // vân nhiễu đục thủng chỗ loãng
        const tren = mD[Math.max(0, y - 4) * BW + x], sang = clamp((d - tren) * 1.1 + (n - .5) * 1.7 + .3, 0, 1), q = i * 4, bac = z > .6 ? 3 : z > .34 ? 2 : z > .17 ? 1 : 0, C = sang > .62 ? [226, 217, 206] : sang > .34 ? [190, 179, 172] : [146, 134, 134]; v[q] = C[0]; v[q + 1] = C[1]; v[q + 2] = C[2]; v[q + 3] = [46, 98, 158, 212][bac] * (lop ? .66 : 1); }
      bC.getContext('2d').putImageData(bD, 0, 0); g.drawImage(bC, Math.round(x0 - cam), Math.round(san + y0));
    }
    for (const b of L) if (b.cat && b.t < b.L) { g.fillStyle = b.c > .6 ? '#d8ccbc' : b.c > .3 ? '#a3968e' : '#6f6468'; g.fillRect(Math.round(b.x - cam), Math.round(san + b.y), b.c > .75 ? 2 : 1, 1); }
  }
  /* ---------- vẽ mặt từ đầu gốc ---------- */
  /* o: { gan: [x, y] góc trên trái mắt gần (5 ô), xa: [x, y] mắt xa (3 ô), mieng: [x, y] mép trái miệng, da, bong: màu da và da bóng, may: hàng lông mày cao hơn mắt bao nhiêu } */
  const MUC = '#24141c', NAU = '#8a4f3e', RANG = '#f4ece4', MOI = '#7a2430', LUOI = '#c4545a';
  /* o.kinh: người đeo kính. gan, xa thành [x, y, rộng, cao] của lòng kính: chỉ vẽ mắt trong lòng kính, gọng giữ nguyên. gan bỏ trống: kính đục, chỉ đổi miệng.
   * o.xoa: [x, y, rộng, cao] vùng miệng gốc phải xoá (miệng cười rộng). da, bong bỏ trống thì tự lấy màu da trong ảnh. */
  function matVe(img, t, o) {
    const out = {}, src = t[6] || img, goc = document.createElement('canvas'); goc.width = t[2]; goc.height = t[3]; const g0 = goc.getContext('2d', { willReadFrequently: true }); g0.drawImage(src, t[0], t[1], t[2], t[3], 0, 0, t[2], t[3]);
    const [mx, my] = o.mieng, hut = (x, y) => { const d = g0.getImageData(x, y, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; }, toi = c => { const m = c.match(/\d+/g).map(Number); return `rgb(${m[0] * .9 | 0},${m[1] * .82 | 0},${m[2] * .8 | 0})`; }, dm = hut(...(o.mau || [mx - 3, my - 2])), da = o.da || dm, bong = o.bong || toi(/^#/.test(da) ? `rgb(${parseInt(da.slice(1, 3), 16)},${parseInt(da.slice(3, 5), 16)},${parseInt(da.slice(5, 7), 16)})` : da), co = !!o.gan, [gx, gy, gw = 5, gh = 3] = o.gan || [0, 0], [xx, xy, xw = 3, xh = 3] = o.xa || [0, 0];
    const mk = (ten, ve) => { const c = document.createElement('canvas'); c.width = t[2]; c.height = t[3]; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(goc, 0, 0); q.globalCompositeOperation = 'source-atop'; const p = (x, y, m, w = 1, h = 1) => { q.fillStyle = m; q.fillRect(x, y, w, h); }; ve(p, (...L) => { for (const [x, y, m] of L) p(x, y, m); }); out['head' + ten] = [0, 0, t[2], t[3], t[4], t[5], c]; };
    const xoaMat = p => { if (!co) return; if (o.kinh) { p(gx, gy, da, gw, gh); p(xx, xy, da, xw, xh); return; } p(gx - 1, gy - 4, da, 7, 7); p(xx, xy - 4, da, xw, 7); p(gx - 1, gy - 1, bong, 1, 3); }, xoaMieng = p => { if (o.xoa) p(o.xoa[0], o.xoa[1], da, o.xoa[2], o.xoa[3]); else p(mx - 1, my - 1, da, 7, 4); };
    const nhan = (p, v) => { // lông mày chau xuống giữa trán, hai mắt nhắm tịt, nếp nhăn ở gò má và gốc mũi
      if (!co) return; if (o.kinh) { p(gx, gy, bong, gw - 2, 1); p(gx + gw - 2, gy, MUC, 2, 1); p(gx + 1, gy + 1, MUC, gw - 1, 1); v([gx, gy + 1, NAU]); p(gx + 1, gy + 2, bong, gw - 2, 1); p(xx, xy, MUC, 1, 1); p(xx, xy + 1, MUC, xw - 1, 1); v([xx + xw - 1, xy + 1, NAU]); p(xx + 1, xy + 2, bong, Math.max(1, xw - 2), 1); return; }
      v([gx - 1, gy - 3, MUC], [gx, gy - 3, MUC], [gx + 1, gy - 2, MUC], [gx + 2, gy - 2, MUC], [gx + 3, gy - 1, MUC], [gx + 4, gy - 1, MUC], [gx + 1, gy - 3, NAU], [gx + 3, gy - 2, NAU], [gx + 5, gy - 1, NAU]);
      v([gx - 1, gy, NAU], [gx, gy + 1, MUC], [gx + 1, gy + 1, MUC], [gx + 2, gy + 1, MUC], [gx + 3, gy + 1, MUC], [gx + 4, gy + 1, NAU], [gx + 1, gy + 2, bong], [gx + 2, gy + 2, bong], [gx + 3, gy + 2, bong], [gx, gy, bong], [gx + 1, gy, bong]);
      v([xx, xy - 1, MUC], [xx + 1, xy - 2, MUC], [xx + 2, xy - 2, MUC], [xx, xy + 1, MUC], [xx + 1, xy + 1, MUC], [xx + 2, xy + 1, NAU], [xx + 1, xy + 2, bong], [xx - 1, xy - 1, bong]);
    };
    mk('Dau', (p, v) => { xoaMat(p); xoaMieng(p); nhan(p, v); p(mx, my - 1, MUC, 5, 1); p(mx - 1, my, MUC, 7, 2); p(mx, my, RANG, 5, 2); v([mx + 1, my + 1, '#b9a9a4'], [mx + 3, my + 1, '#b9a9a4'], [mx, my, '#cfc0b8']); p(mx, my + 2, MOI, 5, 1); v([mx - 2, my - 1, bong], [mx - 2, my + 2, bong]); });
    mk('Keu', (p, v) => { xoaMat(p); xoaMieng(p); nhan(p, v); p(mx, my - 2, MUC, 5, 1); p(mx - 1, my - 1, MUC, 7, 3); p(mx, my - 1, RANG, 5, 1); p(mx, my, '#4a1620', 5, 1); p(mx, my + 1, LUOI, 4, 1); p(mx, my + 2, MUC, 4, 1); v([mx - 2, my, bong], [mx - 2, my - 2, bong]); });
    mk('Soc', (p, v) => { xoaMat(p); xoaMieng(p); // mắt trợn, lông mày nhướng, miệng tròn
      if (o.kinh && co) { p(gx, gy, RANG, gw, gh); p(gx + (gw >> 1), gy + (gh > 3 ? 1 : 0), MUC, 2, 2); p(xx, xy, RANG, xw, xh); p(xx + (xw >> 1), xy + (xh > 3 ? 1 : 0), MUC, xw > 3 ? 2 : 1, 2); } else if (co) {
        p(gx, gy - 4, MUC, 4, 1); v([gx - 1, gy - 3, MUC], [gx + 4, gy - 3, NAU]); p(gx, gy - 1, MUC, 5, 1); p(gx, gy, RANG, 5, 2); v([gx - 1, gy, NAU]); p(gx + 2, gy, MUC, 2, 2); v([gx + 2, gy, '#6a5a5a']); p(gx, gy + 2, NAU, 4, 1);
        p(xx, xy - 4, MUC, 3, 1); p(xx, xy - 1, MUC, 3, 1); p(xx, xy, RANG, 3, 2); p(xx + 1, xy, MUC, 1, 2); p(xx, xy + 2, NAU, 2, 1); }
      p(mx + 1, my - 1, MUC, 3, 1); p(mx, my, MUC, 5, 2); p(mx + 1, my, '#5a1a24', 3, 2); p(mx + 1, my + 2, MUC, 3, 1); });
    mk('Nham', (p, v) => { if (co && o.kinh) { xoaMat(p); p(gx, gy + 1, MUC, gw, 1); p(xx, xy + 1, MUC, xw, 1); } else if (co) { p(gx - 1, gy - 1, da, 7, 4); p(xx, xy - 1, da, 3, 4); p(gx, gy + 1, MUC, 4, 1); v([gx - 1, gy, NAU], [gx + 4, gy, NAU], [gx + 1, gy + 2, bong], [gx + 2, gy + 2, bong]); p(xx, xy + 1, MUC, 2, 1); v([xx + 2, xy, NAU]); } xoaMieng(p); p(mx, my, NAU, 5, 1); p(mx + 1, my, MUC, 3, 1); p(mx + 1, my + 1, bong, 3, 1); });
    mk('He', (p, v) => { xoaMieng(p); if (co && o.kinh) { xoaMat(p); p(gx, gy, MUC, gw, 1); p(gx, gy + 1, RANG, gw, 1); p(gx + (gw >> 1), gy + 1, MUC, 2, 1); p(xx, xy, MUC, xw, 1); p(xx, xy + 1, RANG, xw, 1); p(xx + (xw >> 1), xy + 1, MUC, 1, 1); } else if (co) { p(gx - 1, gy - 1, da, 7, 1); p(gx, gy, MUC, 5, 1); p(gx, gy + 1, RANG, 4, 1); p(gx + 2, gy + 1, MUC, 2, 1); p(gx + 1, gy + 2, bong, 3, 1); p(xx, xy, MUC, 3, 1); v([xx, xy + 1, RANG], [xx + 1, xy + 1, MUC], [xx + 1, xy + 2, bong]); } p(mx, my, MUC, 5, 1); p(mx + 1, my + 1, '#e6d8d0', 3, 1); p(mx + 1, my + 2, NAU, 3, 1); });
    return out;
  }
  /* cho rig ghép bằng mảng điểm ảnh ({ w, h, px, py, d }): trả về { Dau: mảnh, ... } */
  function matPix(s, o, pix) { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.d.slice().buffer), s.w, s.h), 0, 0); const M = matVe(c, [0, 0, s.w, s.h, 0, 0], o), r = {}; for (const k in M) r[k.slice(4)] = pix(s.w, s.h, s.px, s.py, new Uint32Array(M[k][6].getContext('2d').getImageData(0, 0, s.w, s.h).data.buffer)); return r; }
  /* hai kiểu bàn tay, cổ tay ở mép trái. Mu bàn tay chiếm hai phần ba, ngón ngắn, cong nhẹ, chỉ tách nhau ở đầu ngón; kẽ ngón màu nâu (d) chứ không đen.
   * voi: với ra, ngón hé. tha: buông lỏng, ngón khép và rủ. h sáng nhất, l da, m bóng, d kẽ ngón, o viền */
  const TAY = {
    voi: ['.......ooo...', '..ooooohhlo..', '.ohhhhlllmo..', 'olhhllllddooo', 'lllhlllllllho', 'llllllllmdddo', 'mlllllllllllo', 'mllllllmddoo.', 'ommlllllllo..', '.ommmllmoo...', '..oooooo.....'],
    tha: ['..oooooo.....', '.ohhhhhloo...', 'ohhhhllldlo..', 'llhhllllldlo.', 'lllllllldlldo', 'llllllldlldlo', 'mlllllllldlmo', 'mmllllmdlloo.', 'ommmmddlmo...', '.oooo.ooo....']
  };
  function tay(wr, toi, kieu = 'voi', mau) { const G = TAY[kieu], c = document.createElement('canvas'), W = 13, H = G.length; c.width = W; c.height = H; const q = c.getContext('2d'), P = mau ? mau : toi ? { h: '#d9a878', l: '#cb9668', m: '#a87350', d: '#7c4a36', o: '#24141c' } : { h: '#f3cd96', l: '#e9bd86', m: '#cd9068', d: '#96583e', o: '#24141c' }; G.forEach((s, y) => [...s].forEach((k, x) => { if (P[k]) { q.fillStyle = P[k]; q.fillRect(x, y, 1, 1); } })); return [0, 0, W, H, Math.round(wr[0]) - 1, Math.round(wr[1]) - 5, c]; }
  /* ---------- nằm ngửa ----------
   * Người nằm thì nhìn từ bên: mặt ngửa lên trời (chỉ thấy một mắt, tai), thân mỏng, dây kéo sát mép trên. Vẽ ở tư thế đứng, mặt quay sang phải; lúc nằm rig xoay cả mảnh. */
  const DAUNAM = `.......kk.kkkk..kk..........
...kk.kKKkKKKKkkKKkk........
...kKkKKggKKKKKKggKKkk......
.kk.kKKKKgggKKKKKKggKKkk....
.kKkKKKKKKKKKKKKKKKKgKKKk...
..kKKKggKKKKKggKKKKKKKKKKk..
kkKKKKKggKKKKKggKKKKggKKKk..
.kKKKKKKKKKKKKKKKKKKKggKKKk.
..kKggKKKKKggKKKKKKKKKKKKKk.
kkKKKggKKKKKggKKKKKKKKKKKKk.
.kKKKKKKKKKKKKKKKKKKKKKKKk..
..kKKKKKKggKKKKKKKKKKKKKKk..
.kkKKggKKKKKKKSKKSSKKSKKk...
...kKKKKKKKKKSSKSSSSKSSKk...
..kkKKKKKvvKsSSSSSSSSSSSk...
...kKKKKKvvsSSSSDMMMMSSSk...
...kkKKkkksSSSSSSSSSDSSSk...
....kKkssdsSSSSSSSSSSSSSk...
....kKksSdksSSSSMSSSMSSSk...
.....kkSddssSSSSDMMMDSSSSk..
.....kKksdDsSSSSSsssSSSSSSk.
......kkssdsSSSSSSSSSSSSSSk.
......kkdsssSSSSSSSSSSSSdk..
.......kkdssSSSSSSSSSSSSk...
........kdssSSSSSSSSSSSSSk..
.........kdssSSSSSSSSDDMMk..
.........kddssSSSSSSSSssSk..
..........kddssSSSSSSSSSk...
...........kkddssSSSSSSSk...
.............kkddsssSSSk....
...............kkkkkkkk.....`.split('\n');
  function dauNam(mau, cho, dau) { // mau: bảng màu của nhân vật, cho: [x, y] trong ảnh mẫu
    const c = document.createElement('canvas'), W = DAUNAM[0].length, H = DAUNAM.length, q = c.getContext('2d'); c.width = W; c.height = H; const P = { k: '#17121c', K: '#1a1a1c', g: '#303032', v: '#43304a', b: '#4a3230', S: '#eac186', s: '#dfaa7e', d: '#c98c68', D: '#8a4f3e', M: '#24141c', ...mau };
    DAUNAM.forEach((r, y) => [...r].forEach((k, x) => { if (P[k]) { q.fillStyle = P[k]; q.fillRect(x, y, 1, 1); } })); const p = (x, y, m, w = 1, h = 1) => { q.fillStyle = m; q.fillRect(x, y, w, h); };
    if (dau) { p(16, 15, P.S, 5, 2); p(16, 15, P.M, 2, 1); p(18, 16, P.M, 2, 1); p(20, 17, P.M, 1, 1); p(16, 18, P.S); p(20, 18, P.S); p(16, 19, P.M); p(20, 19, P.M); p(17, 20, P.d, 3, 1); p(20, 24, P.M, 5, 1); p(19, 25, P.M, 6, 2); p(20, 25, '#f4ece4', 5, 1); p(20, 26, '#7a2430', 5, 1); p(20, 27, P.d, 4, 1); }
    return [0, 0, W, H, cho[0], cho[1], c];
  }
  /* thân xoay dần từ nhìn thẳng sang nhìn bên: f 0..1, phần trước dây kéo (cột z) bị ép mỏng lại, bỏ mẩu tay áo phía xa */
  function thanNam(img, t, z, f, bo, co = 0) { // co: số hàng cổ thừa phía trên, đầu nằm đã che
    const c = document.createElement('canvas'), W = t[2], H = t[3], q = c.getContext('2d'); c.width = W; c.height = H; q.imageSmoothingEnabled = false; const k = 1 - .58 * f, het = Math.round(W - bo * f); for (let x = 0; x < W; x++) { const s = x < z ? x : Math.round(z + (x - z) / k); if (s < het) q.drawImage(img, t[0] + s, t[1], 1, H, x, 0, 1, H); } if (f > .6 && co) { q.clearRect(0, 0, W, co); const d = q.getImageData(0, 0, W, co + 8), v = d.data; for (let i = 0; i < v.length; i += 4) if (v[i + 3] && v[i] > 90 && v[i + 1] > 60 && v[i] - v[i + 2] > 30) { v[i] = 42; v[i + 1] = 32; v[i + 2] = 48; } q.putImageData(d, 0, 0); } /* cổ khuất trong cổ áo */ return [0, 0, W, H, t[4], t[5], c];
  }
  /* cho rig tự viết: q.nam 0..1 là người đang nằm ngửa tới đâu. doi: tay (chân) phía gần dời xuống mép dưới, phía xa thụt vào sau thân. manhNam: tên mảnh thân đã ép mỏng, tự tạo khi cần (PIX là bảng mảnh dạng mảng điểm ảnh) */
  const tron = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], doi = (n, gan, xa, k = .3) => [tron(gan, xa, n), tron(xa, gan, n * k)];
  function manhNam(PIX, ten, n, pix) { const i = Math.ceil((n || 0) * 5 - .01); if (!(n > .1) || !PIX[ten]) return ten; const k = ten + '~' + i; if (!PIX[k]) { const s = PIX[ten], c = document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.d.slice().buffer), s.w, s.h), 0, 0); const t = thanNam(c, [0, 0, s.w, s.h, 0, 0], Math.round(s.w * .45), i / 5, 0); PIX[k] = pix(s.w, s.h, s.px, s.py, new Uint32Array(t[6].getContext('2d').getImageData(0, 0, s.w, s.h).data.buffer)); } return k; }
  function bangNam(img, tab, ten, n) { const i = Math.ceil((n || 0) * 5 - .01); if (!(n > .1) || !tab[ten]) return ten; const k = ten + '~' + i; if (!tab[k]) tab[k] = thanNam(img, tab[ten], Math.round(tab[ten][2] * .45), i / 5, 0); return k; } // như trên, cho bảng [x, y, rộng, cao, ...] của một tờ ảnh
  window.KHUNGDON = { doi, manhNam, bangNam, MAU, DANG, THU, LUC, LOXO, co, tick, them, matVe, matPix, dauNam, thanNam, tay, veBui, CH };
})();
