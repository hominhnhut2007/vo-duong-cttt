/* Bộ chiêu dạng 2 của DKDZ: DEEKAY là cái bóng của Khương. Bình thường mờ mờ theo sau lưng, ra chiêu thì rời lưng đánh thay chủ.
 *   U Quỷ Trảo · W+U Ngục Thủ · S+U Hoán Ảnh · K+J Song Quyền · K+U Quỷ Luân · I Khai Thiên · W+I Thiên Thủ · K+I Diệt Thế. S+J Phản và S+I Vực vẫn ở moves.js, luc.js.
 * Chiêu bị ngắt (Khương trúng đòn) thì bóng tan ngay, địch được thả ra. Sát thương ghi bằng số máu mất thật (BOPHIM.trung). */
{
  const { P, them, trung, nguc, gan, treo, lao, giu } = BOPHIM, SP = 1 / SPRK;
  const px = (x, y) => [x * SP, y * SP, 1, 0], AN = { grow: 0 }; // px: đích bàn tay tính bằng pixel sân, gốc ở chân bóng. AN: bóng đã rời lưng
  const keu = (n, o) => { if (window.AM && AM.play) AM.play(n, o); };
  /* vẽ DEEKAY rời chủ, giữa ngực ở (cx, cy). S: cỡ */
  const BS = { an: 'bong' }; /* dáng của bóng đuổi theo dáng đích bằng lò xo: thân nghiêng, hàm, đầu, đuôi trễ theo hướng bay, nên chuyển dáng giữa chiêu không giật */
  const muot = (cx, cy, f, S, p) => { const n = T - (BS.T ?? -99), ro = p.roar ?? .3; if (n > 6 || n < 0) { Object.assign(BS, { x: cx, y: cy, to: p.torso || 0, ro, rv: 0, sw: 0, sv: 0, nd: 0, nv: 0, dk: null, f }); BS.T = T; } else if (n > 0) { if (BS.f !== f) { BS.f = f; BS.sw *= -1; BS.dk = null; } const xo = (k, v, d, c, z) => { BS[v] = (BS[v] + (d - BS[k]) * c) * z; BS[k] += BS[v]; }; xo('sw', 'sv', clamp((cx - BS.x) * f / S * -1.1, -18, 18), .12, .78); xo('nd', 'nv', clamp((cy - BS.y) / S * -1.2, -14, 14), .12, .78); xo('ro', 'rv', ro, .3, .62); BS.to += ((p.torso || 0) - BS.to) * .34; BS.x = cx; BS.y = cy; BS.T = T; } return { ...p, torso: BS.to, roar: clamp(BS.ro, 0, 1.15), sway: BS.sw, nod: BS.nd }; };
  const bong = (cx, cy, f, S, p, al = .92, part) => { p = muot(cx, cy, f, S, p); g.save(); g.translate(Math.round(cx + 7 * f * S), Math.round(cy + 125 * S)); g.scale(f * S, S); spiritPaint(g, { ...HOV, still: 1, ...p }, 0, 0, al, BS, part); g.restore(); };
  /* vệt bóng: chép lại hình vừa vẽ để làm tàn ảnh, khỏi vẽ lại cả con quỷ */
  const VET = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = 340; c.height = 330; return { c, q: c.getContext('2d') }; }); let vet = 0;
  const bongVet = (H, x, y, f, S, p, al) => {
    const m = VET[vet = (vet + 1) % 3], dst = g; H.forEach((h, i) => { if (Math.hypot(h[0] - x, h[1] - y) > 14) { g.globalAlpha = al * (.34 - i * .12); g.drawImage(h[2].c, Math.round(h[0] - 170), Math.round(h[1] - 170)); } }); g.globalAlpha = 1;
    m.q.clearRect(0, 0, 340, 330); g = m.q; g.imageSmoothingEnabled = false; try { bong(170, 170, f, S, p, 1); } finally { g = dst; } g.globalAlpha = al; g.imageSmoothingEnabled = false; g.drawImage(m.c, Math.round(x - 170), Math.round(y - 170)); g.globalAlpha = 1; H.unshift([x, y, m]); if (H.length > 2) H.pop();
  };
  /* vũng bóng trên sàn */
  const vung = (x, r, t) => { if (r < 4) return; lowres(q => { for (const [k, c, h] of [[1.08, '#7d45d8', 12], [1, '#150a2a', 10.5], [.72, '#0a0414', 7]]) { q.fillStyle = c; q.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, w = r * k * (1 + (noise(i % 28 + (t >> 2) * 3) - .5) * .13); q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * w, GY + 1 + Math.sin(a) * h * (.7 + r / 260)); } q.fill(); } }); for (let i = 0; i < 7; i++) { const k = (t * .035 + i * .37) % 1; g.fillStyle = k < .4 ? '#b57bff' : '#43207f'; g.fillRect(Math.round(x + (noise(i) - .5) * r * 1.7), Math.round(GY - k * 46), 3, k < .5 ? 5 : 3); } };
  const con = (a, n) => a.an === n && !over && a.hp > 0;
  const denn = (a, v, xa) => { const d = (v.x - a.x) * a.face; return d > -70 && d < xa && v.hp > 0 ? v.x : clamp(a.x + a.face * Math.min(300, xa), 60, W - 60); };

  /* vòng báo trước trên sàn: cho địch thấy chỗ sắp ăn đòn để lướt ra. r: đúng bằng tầm trúng thật, n: số khung tới lúc đòn đóng xuống */
  const bao = (x, r, n, tan) => add(n, t => { if (tan && tan()) return; const u = t / n, X = typeof x === 'function' ? x() : x; lowres(q => { for (const [z, c, w] of [[1, '#43207f', 7], [1, '#e2c8ff', 3], [1 - u * .92, '#b57bff', 3]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.ellipse(X, GY + 2, Math.max(2, r * z), Math.max(1, 13 * z), 0, 0, 6.284); q.stroke(); } }); });

  /* ---------- U: Quỷ Trảo ---------- */
  /* đường cong đi qua các mốc [khung, giá trị], trơn ở mọi mốc nên tay và thân không khựng giữa hai dáng */
  const qua = (K, t) => { const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (K[i + 1][0] < t) i++; const [a, x] = K[i], [b, y] = K[i + 1], h = b - a, doc = k => k <= 0 || k >= n - 1 ? 0 : (K[k + 1][1] - K[k - 1][1]) / (K[k + 1][0] - K[k - 1][0]), u = (t - a) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * doc(i) + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * doc(i + 1); };
  /* Bốn nhát: 9 tay trước bổ chéo xuống · 20 tay sau quạt ngang · 31 tay trước xốc từ dưới lên · 50 hai tay bổ. Mốc tay: [khung, trước ngực, trên dưới, hướng bàn tay]; số 1 ở cuối là mốc vuốt phải nằm đúng người địch */
  const TR = {
    d: [[4, 118], [9, 84], [12, 64], [16, 98], [20, 78], [23, 58], [27, 92], [31, 70], [36, 84], [45, 104], [50, 74], [54, 62], [62, 78]], // ngực cách địch bao xa
    y: [[1, -125], [5, -150], [9, -116], [12, -104], [16, -136], [20, -114], [23, -104], [27, -92], [31, -122], [36, -158], [43, -178], [47, -180], [50, -122], [53, -104], [57, -114], [62, -125]],
    than: [[1, 0], [5, -34], [9, 34], [12, 52], [16, -22], [20, 36], [23, 48], [27, 40], [31, -8], [36, -30], [46, -44], [50, 48], [53, 62], [58, 26], [62, 6]],
    ham: [[1, .3], [5, .5], [9, 1.1], [14, .5], [20, 1.05], [25, .5], [31, 1.1], [36, .8], [44, 1.15], [50, 1.15], [58, .5], [62, .1]],
    tay: [
      [[1, -44, 26, 1.7], [5, -34, 14, 2.2], [9, -62, 0, 2.7], [11, -66, -40, 3.7], [12.8, -46, -84, 4.2], [14.4, -8, -108, 4.8], [16, 48, -88, 5.5], [17.7, 74, -40, 6.1], [19.2, 2, 0, 6.6, 1], [22, 60, 46, 7.6], [25, 8, 62, 8.2], [29, -40, 40, 8.4], [33, -48, -20, 9], [37, -40, -100, 10.8], [46, -46, -112, 10.7], [48, 34, -98, 11.8], [50, 0, -8, 13.1, 1], [52, 50, 58, 13.9], [57, 24, 66, 14], [62, -36, 34, 14.2]],
      [[1, 46, 24, 1.3], [5, 6, -94, -1.9], [7, 66, -88, -.9], [9, 0, 0, .4, 1], [11, 48, 54, 1.4], [14, 4, 62, 1.9], [18, 14, 44, 1.6], [23, -6, 58, 2], [27, -14, 80, 2.2], [29, 52, 66, .8], [31, 0, 6, -.5, 1], [33, 74, -66, -1.2], [37, 40, -108, -1.7], [46, 22, -116, -2], [48, 80, -88, -.8], [50, 0, 10, .6, 1], [52, 66, 62, 1.4], [57, 48, 66, 1.5], [62, 44, 28, 1.3]]
    ]
  };
  /* vệt vuốt: ba đường mảnh bám theo đúng đầu ngón vừa quét qua */
  const vetVuot = (L, t) => { if (L.length < 2) return; lowres(q => { for (const k of [-1, 0, 1]) for (const [c, w] of [['#2a1254', 7], ['#8a4be8', 4.6], ['#f0e2ff', 2]]) { const A = [], B = []; for (let i = 0; i < L.length; i++) { const [x, y, h, t0] = L[i], z = w * Math.max(0, 1 - (t - t0) / 7) * (i / (L.length - 1)) / 2, X = x - Math.sin(h) * k * 11 + Math.cos(h) * (k ? -4 : 2), Y = y + Math.cos(h) * k * 11 + Math.sin(h) * (k ? -4 : 2), m = L[Math.min(L.length - 1, i + 1)], n = L[Math.max(0, i - 1)], dx = m[0] - n[0], dy = m[1] - n[1], l = Math.hypot(dx, dy) || 1; A.push([X - dy / l * z, Y + dx / l * z]); B.unshift([X + dy / l * z, Y - dx / l * z]); } poly(q, [...A, ...B], c); } }); };
  KIT.trao = a => {
    const v = foe(a), f = a.face, H = [], S = 1.08, x0 = a.x - 7 * f, VT = [[], []]; let x = x0, y = GY - 125, fx_ = f, tan = 0, p = {}, X = denn(a, v, 460), al = 1;
    const QUET = [[[16, 22], [47, 52]], [[6, 12], [28, 34], [47, 53]]]; // khung nào tay nào đang quét
    add(76, t => { al = tan ? Math.max(0, 1 - (t - tan) / 8) : t > 57 ? Math.max(0, (67 - t) / 10) : 1; if (al <= .02) return; bongVet(H, x, y, fx_, S, p, al * .95);
      if (BS.tay) for (const i of [0, 1]) { const L = VT[i], [hx, hy, h] = BS.tay[i]; if (QUET[i].some(([m, n]) => t >= m && t <= n) && (!L.length || L[L.length - 1][3] !== t)) L.push([x + 7 * fx_ * S + fx_ * S * hx, y + 125 * S + S * hy, fx_ > 0 ? h : Math.PI - h, t]); while (L.length && t - L[0][3] > 6) L.shift(); vetVuot(L, t); } }, t => {
      if (!tan && t < 56 && !con(a, 'u')) tan = t; if (tan) return; if (v.hp > 0 && Math.abs(v.x - X) < 130) X = lerp(X, v.x, .35); const cao = (v.alt || 0) * (Math.abs(v.x - X) < 90 ? 1 : 0), c = GY - 74 - cao;
      if (t < 56) { const vao = ease(clamp((t - 2) / 7, 0, 1)); x = lerp(x0 - Math.sin(clamp(t / 5, 0, 1) * 3.14) * 12 * f, X - f * qua(TR.d, t), vao); y = GY + qua(TR.y, t) - cao * vao; } // lùi nửa nhịp lấy đà rồi mới phóng
      else { x = lerp(x, a.x - 7 * a.face, .22); y = lerp(y, GY - a.alt - 125, .22); }
      const mt = [(X - x) * f - 12, c - y]; // địch ở đâu so với ngực bóng
      p = { torso: qua(TR.than, t), roar: qua(TR.ham, t), glow: 1, t: TR.tay.map(K => { const u = t + 1.6, g = k => qua(K.map(m => [m[0], m[4] && k < 3 ? mt[k - 1] + m[k] : m[k]]), u); return [...px((g(1)) / S - 7, g(2) / S - 125).slice(0, 3), g(3)]; }) }; // tay đi sớm một khung để bù độ trễ của khớp
      const trung3 = (h, k, d, o) => { clawMark(X, h, f, k); if (gan(X, 82, 210, v)) trung(a, d, { tu: X - f * 60, ...o }); };
      if (t === 6 || t === 17 || t === 28) keu('vungto', { v: .55, p: 1.15, x }); if (t === 9) trung3(c, .5, 25); if (t === 20) trung3(c + 4, .5, 25); if (t === 31) trung3(c - 4, .55, 25);
      if (t === 38) keu('gamquy', { v: .5, p: 1.25, x: X }); if (t === 46) keu('vungto', { v: .9, p: .8, x });
      if (t === 50) { trung3(c, .8, 78, { kind: 'launch', kb: 9 }); shake = 8; dust(X, GY, 10, f, 8); }
    });
  };

  /* ---------- W+U: Ngục Thủ ---------- */
  KIT.ngucThu = a => {
    const v = foe(a), f = a.face, S = 1.62; let x = denn(a, v, 480), bat = 0, tan = 0, e = 0, hy = -120, hw = 118, ro = 0;
    const p = () => { const b = bat && !tan ? [(v.x - x) * f, -(v.alt || 0) - 74] : [0, hy]; return { roar: ro, glow: 1, torso: 0, t: [[...px((b[0] - hw) / S + 7, b[1] / S).slice(0, 3), .4], [...px((b[0] + hw) / S + 7, b[1] / S).slice(0, 3), 2.7]] }; }; // hai lòng bàn tay úp vào nhau
    const ve = part => t => { if (e <= .02) return; const cy = GY - 125 * S + (1 - e) * 340; g.save(); g.beginPath(); g.rect(-400, -400, W + 800, GY + 402); g.clip(); const dy = (1 - e) * 340, q = p(); q.t = q.t.map(([m, n, k, z]) => [m, n - dy / S * SP, k, z]); bong(x, cy, f, S, q, .95, part); g.restore(); };
    add(86, t => vung(x, 122 * Math.min(1, t / 10) * Math.min(1, (86 - t) / 12), t), null, 1); add(86, ve(), null, 1); add(86, t => { if (bat && !tan) ve('front')(t); });
    add(86, () => { }, t => {
      if (!tan && t < 58 && !con(a, 'wu')) { tan = t; } if (t < 10 && v.hp > 0 && Math.abs(v.x - x) < 200) x += clamp(v.x - x, -5, 5);
      if (t === 9) { shake = 7; dust(x, GY, 12, 0, 9); } if (t >= 9 && !tan && t < 66) e = Math.min(1, e + .16); if (tan || t >= 68) { e = Math.max(0, e - .11); ro = Math.max(0, ro - .1); return; }
      if (t >= 16 && t < 20) { hw = lerp(hw, 34, .55); ro = .7; }
      if (t === 19) { bat = gan(x, 92, 170, v) && trung(a, 30, { tu: x }) ? 1 : 0; hw = 34; if (!bat) return; shake = 6; } if (!bat) { if (t > 19) hw = 40; return; }
      if (v.hp <= 0) { bat = 0; return; }
      if (t < 54) { giu(v); v.x = lerp(v.x, x, .3); v.alt = lerp(v.alt, 34, .2); hw = 38 + (t === 33 || t === 43 ? -10 : 0); }
      if (t === 33 || t === 43) { trung(a, 32); shake = 7; ro = 1; keu('gamquy', { v: .4, p: 1.1, x }); BOPHIM.cham(...nguc(v), 30, f, '#b57bff'); }
      if (t >= 50 && t < 56) { v.alt = lerp(v.alt, 0, .5); }
      if (t === 56) { v.alt = 1; trung(a, 86, { kind: 'launch', kb: 5, tu: x - f * 30 }); shake = 11; dust(x, GY, 14, 0, 10); blast(x, GY - 24, 110, PAL.chu, {}); bat = 0; hy = -30; hw = 40; }
    });
  };

  /* ---------- S+U: Hoán Ảnh ---------- */
  KIT.hoanAnh = a => {
    const v = foe(a), f = a.face, x0 = a.x, tx = denn(a, v, 470), H = [], S = 1; let x = a.x - 7 * f, y = GY - 125, p = { roar: .4, glow: 1 }, tan = 0, X = tx, x1 = 0;
    add(20, t => vung(x0, 62 * Math.min(1, (20 - t) / 12), t), null, 1); add(40, t => { if (x1 && t >= 8) vung(x1, 66 * Math.min(1, (t - 7) / 4) * Math.min(1, (40 - t) / 12), t); }, null, 1);
    add(54, t => { const al = tan ? Math.max(0, 1 - (t - tan) / 8) : Math.min(1, (54 - t) / 10); if (al > .02) bongVet(H, x, y, f, S, p, al * .95); }, t => {
      if (!tan && t < 26 && !con(a, 'sj')) tan = t; if (tan) return; if (t < 12 && v.hp > 0 && Math.abs(v.x - X) < 140) X = lerp(X, v.x, .5);
      if (t === 9) { x1 = X + f * 74; if (x1 < 60 || x1 > W - 60) x1 = X - f * 74; a.x = clamp(x1, 60, W - 60); a.face = X > a.x ? 1 : -1; }
      if (t < 13) { const u = ease(t / 13); x = lerp(x0 - 7 * f, X - f * 112, u); y = GY - 125 - Math.sin(u * 3.14) * 12 + u * 14; p = { torso: 24, roar: .7, glow: 1, t: [px(-60, -180), px(40, -190)] }; } else p = { torso: 24, roar: 1, glow: 1, t: [px(74, -92), px(88, -122)] };
      const c = nguc(v), trg = () => gan(X, 100, 170, v);
      if (t === 15) { slashStar(c[0], c[1], .72, NGUYEN, 92); shake = 6; if (trg()) trung(a, 62, { tu: a.x }); }
      if (t === 19) { slashStar(c[0], c[1], -.72, NGUYEN, 104); clawMark(c[0], c[1], f, .62); shake = 8; if (trg()) trung(a, 84, { kind: 'launch', kb: 5, tu: a.x }); }
      if (t > 32) { x = lerp(x, a.x - 7 * a.face, .25); p = { roar: 0 }; }
    }, 1);
  };

  /* ---------- K+U: Quỷ Luân ---------- */
  /* DEEKAY cuộn tròn: sáu vuốt cong quanh mặt nạ. a: góc quay, f: chiều lăn (mũi vuốt đi trước) */
  const luan = (x, y, r, a, f, t, al = 1) => {
    lowres(q => {
      const vuot = (b, r0, z, c) => { const A = [], B2 = []; for (let i = 0; i <= 8; i++) { const k = i / 8, n = (b + k * 1.2) * f; const ra = r0 * (.46 + .6 * Math.sin(k * 1.571)) + z, rb = r0 * (.34 + .72 * k ** 2.4) - z * (1 - k); A.push([x + Math.cos(n) * ra, y + Math.sin(n) * ra]); B2.unshift([x + Math.cos(n) * rb, y + Math.sin(n) * rb]); } poly(q, [...A, ...B2], c); };
      for (const [z, c, k] of [[3.4, '#c79bff', 1], [0, '#1c0d38', 1], [-3.5, '#5a30a8', .93]]) for (let i = 0; i < 6; i++) vuot(a + i * 1.0472, r * k, z, c);
      for (const [k, c] of [[.6, '#7d45d8'], [.54, '#0f0620']]) { q.fillStyle = c; q.beginPath(); q.arc(x, y, r * k, 0, 6.283); q.fill(); }
    }, al);
    const m = PIX.dmaskG, j = PIX.djaw, S = r / 46; g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.rotate(a * f); g.scale(f * S, S); g.translate(0, 6); g.drawImage(partCv('djaw'), -j.px, -14 - j.py); g.drawImage(partCv('dmaskG'), -m.px, -m.py); g.restore();
  };
  KIT.quyLuan = a => {
    const v = foe(a), f = a.face, RL = 50, H = [], x0 = a.x + 58 * f; let x = x0, y = GY - a.alt - 96, r = 8, q = 0, het = 0, cham = 0, vy = 0, vx = 0, k = 0;
    add(74, t => {
      const al = het ? Math.max(0, 1 - (t - het) / 9) : 1; if (al <= 0) return;
      H.forEach((h, i) => luan(h[0], h[1], h[2], h[3], f, t, al * (.3 - i * .12)));
      if (!het && y > GY - RL - 4) { g.fillStyle = '#0a0414'; g.fillRect(Math.round(Math.min(x, x - f * 70)), GY - 1, 70, 5); g.fillStyle = '#b57bff'; g.fillRect(Math.round(Math.min(x, x - f * 54)), GY, 54, 2); } // vệt cày trên sàn
      luan(x, y, r, q, f, t, al);
    }, t => {
      if (het) { r *= .93; q += .2; return; } if (t < 32 && !cham && !con(a, 'ku')) { het = t; return; }
      H.unshift([x, y, r, q]); if (H.length > 2) H.pop(); q += .5;
      if (t < 7) { r = lerp(8, RL, ease((t + 1) / 7)); x = a.x + 58 * f; y = GY - a.alt - 96; return; }
      if (t === 7) { keu('gamquy', { v: .5, p: 1.4, x }); vx = 15 * f; }
      const day = GY - RL + 3, d = (v.x - x) * f, cy = GY - 74 - (v.alt || 0);
      if (!cham) { // lao chéo xuống sàn rồi lăn tới; địch đang trên không thì bay thẳng vào người
        if ((v.alt || 0) > 70 && v.hp > 0 && d > 0) { const n = Math.atan2(cy - y, v.x - x); x += Math.cos(n) * 19; y += Math.sin(n) * 19; } else { x += vx; vx = f * Math.min(19, Math.abs(vx) + .6); vy += 3; y = Math.min(day, y + vy); if (y === day && vy > 6) { dust(x, GY, 8, f, 7); shake = 4; } if (y === day) vy = 0; }
        if (Math.abs(v.x - x) < 52 && Math.abs(cy - y) < 100 && v.hp > 0) cham = t; else if (Math.abs(x - x0) > 470 || x < 20 || x > W - 20 || t > 44) het = t; return;
      }
      const u = t - cham; q += .22; x = lerp(x, v.x - 26 * f, .4); y = lerp(y, Math.min(day, cy + 24), .35); // nghiền tại chỗ
      if (u % 3 === 0 && k < 5) { k++; trung(a, 16, { tu: x - f * 40 }); sparks(x + 30 * f, y - 14, '#c79bff', 7); }
      if (u === 17) { if (Math.abs(v.x - x) < 90) trung(a, 58, { kind: 'launch', kb: 7, tu: x - f * 40 }); BOPHIM.cham(...nguc(v), 46, f, '#c79bff'); shake = 8; het = t; }
    });
  };

  /* ---------- quỷ kiếm: thanh kiếm bằng bóng, dài hơn cả màn hình. ang: 0 ngang trước mặt, -90 dựng đứng ---------- */
  const quyKiem = (q, hx, hy, f, ang, L, k, t) => {
    q.save(); q.translate(hx, hy); q.scale(f, 1); q.rotate(ang * R); const w = 25 * k, E = (s, m) => { const o = []; for (let i = 0; i <= 14; i++) { const u = i / 14; o.push([26 + u * (L - 26), s * (w * m * (1 - u * .3) + (i % 2 ? 0 : 7) * m * (.6 + noise(i + (t >> 1) * 3 + (s > 0 ? 30 : 0)) * .8))]); } return o; };
    for (const [m, c] of [[1.55, '#2a1258'], [1.24, '#7d45d8'], [1, '#c79bff']]) poly(q, [...E(-1, m), [L + 60 * m, -w * .2], ...E(1, m).reverse()], c);
    poly(q, [[20, -w * .82], [L * .96, -w * .6], [L + 52, -w * .1], [L * .96, w * .52], [20, w * .82]], '#0f0620'); poly(q, [[30, w * .3], [L * .95, w * .24], [L + 46, 0], [L * .95, w * .5], [30, w * .8]], '#e2c8ff'); // sống đen, cạnh sắc sáng
    for (let i = 0; i < 9; i++) { const x = 60 + (i * 53 + t * 9) % Math.max(70, L - 60); q.fillStyle = i % 2 ? '#a45cff' : '#ffffff'; q.fillRect(x, -w * .32, 15, 4); }
    poly(q, [[6, -44 * k], [28, -34 * k], [22, 0], [28, 34 * k], [6, 44 * k], [12, 0]], '#e9dcc8'); poly(q, [[10, -38 * k], [22, -30 * k], [18, 0], [22, 30 * k], [10, 38 * k], [14, 0]], '#8a7a92'); poly(q, [[-70, -7], [16, -8], [16, 8], [-70, 7]], '#1c0d38'); for (let i = 0; i < 6; i++) poly(q, [[-62 + i * 13, -7], [-54 + i * 13, -7], [-60 + i * 13, 7], [-68 + i * 13, 7]], '#6a3bbd'); q.restore();
  };

  /* ---------- I: Khai Thiên ---------- */
  KIT.khaiThien = a => {
    const TAM = [30, 430]; let da = 0; const v = foe(a), f = a.face, S = 1.72, kx = clamp(a.x - f * 66, 60, W - 60), CH = 44, NO = 50; let e = 0, tan = 0, x2 = 0; const rung = t => (noise(t) - .5) * 3;
    const pose = t => { if (t < CH) { const u = ease(clamp((t - 8) / 14, 0, 1)); return { ang: lerp(-40, -148, u) - (t > 28 ? (t - 28) * .45 : 0), hx: kx + f * lerp(112, 58, u), hy: lerp(GY - 170, GY - 272, u), to: lerp(6, -16, u) }; } const u = Math.min(1, (t - CH + 1) / 6), z = u * u * (3 - 2 * u); return { ang: lerp(-155, 15.5, z), hx: kx + f * lerp(58, 172, z), hy: lerp(GY - 272, GY - 124, z) - Math.sin(z * 3.14) * 40, to: lerp(-16, 30, z) }; };
    const L = t => 480 * ease(clamp((t - 10) / 18, 0, 1)), al = t => tan ? Math.max(0, 1 - (t - tan) / 10) : t > 78 ? Math.max(0, 1 - (t - 78) / 16) : 1;
    add(100, t => { if (e <= 0) return; const q = pose(t), dy = (1 - e) * 360, lx = (q.hx - kx) * f / S + 7, ly = (q.hy - GY) / S; g.save(); g.beginPath(); g.rect(-400, -500, W + 800, GY + 502); g.clip(); bong(kx + (t > 26 && t < CH ? rung(t) : 0), GY - 125 * S + dy, f, S, { torso: q.to, roar: t < CH ? .3 + clamp((t - 14) / 30, 0, .7) : 1, glow: 1, rage: t >= CH ? 1 : 0, t: [px(lx - 9, ly + 3), px(lx + 9, ly - 3)] }, .9 * al(t)); g.restore(); }, t => {
      if (!tan && t < NO && !con(a, 'i')) tan = t; if (tan) return; e = Math.min(1, e + .085); if (t < CH) dark = Math.max(dark, 22); if (t === 2) { shake = 12; dust(kx, GY, 16, 0, 11); add(NO - 4, z => { if (tan || z < 14) return; const u = (z - 14) / (NO - 18), x0 = a.x + f * TAM[0], L1 = (TAM[1] - TAM[0]) * Math.min(1, u * 1.8); g.globalAlpha = .35 + u * .5; g.fillStyle = '#43207f'; g.fillRect(Math.round(f > 0 ? x0 : x0 - L1), GY - 1, Math.round(L1), 7); g.fillStyle = u > .8 ? '#ffffff' : '#c79bff'; g.fillRect(Math.round(f > 0 ? x0 : x0 - L1), GY + 1, Math.round(L1), 3); g.globalAlpha = 1; }); } if (t === 14) keu('gamquy', { v: 1, x: kx }); if (t > 20 && t < CH && t % 4 === 0) shake = Math.max(shake, 5 + (t - 20) / 4 | 0); }, 1);
    add(112, t => { const A = al(t); if (A <= 0 || t < 10) return; const q = pose(t), l = L(t); g.save(); g.globalAlpha = A; lowres(o => {
      if (t < CH) for (let i = 0; i < 6; i++) stream(o, kx + (noise(i + 3) - .5) * 760, i % 2 ? GY : 20, q.hx + Math.cos(q.ang * R) * l * .3 * f, q.hy + Math.sin(q.ang * R) * l * .3, 4 + t * .08, t, i * 5.3);
      if (t >= CH && t < NO + 6) { const a0 = pose(Math.max(CH - 1, t - 4)).ang, a1 = q.ang; if (a1 - a0 > 3) for (const [c, r0, r1] of [['#43207f', .3, 1.12], ['#7d45d8', .42, 1.08], ['#c79bff', .62, 1.05], ['#ffffff', .86, 1.03]]) { const p1 = [], p2 = []; for (let i = 0; i <= 14; i++) { const k = lerp(a0, a1, i / 14) * R, z = r1 * l, y = lerp(z, r0 * l, i / 14); p1.push([q.hx + Math.cos(k) * z * f, q.hy + Math.sin(k) * z]); p2.unshift([q.hx + Math.cos(k) * y * f, q.hy + Math.sin(k) * y]); } poly(o, [...p1, ...p2], c); } }
      quyKiem(o, q.hx, q.hy, f, q.ang, l, 1, t); }); g.restore();
    }, t => {
      if (tan) return; if (t === CH) { keu('kiemkhi', { v: 1, p: .6, x: a.x }); say('KHAI THIÊN!', 60); }
      if (t !== NO && t !== NO + 10) return; const d = (v.x - a.x) * f, tr = d > TAM[0] && d < TAM[1] && (v.alt || 0) < 110; // chỉ trúng dọc lưỡi kiếm: lướt qua lưng, lùi quá mũi kiếm, nhảy cao hay lướt đúng lúc kiếm đổ xuống đều thoát
      if (t === NO) { x2 = clamp(d > 60 && d < TAM[1] ? v.x : a.x + f * 230, 60, W - 60); flash = 9; inv(3); shake = 46; stop = 5; punch(.13, 22, x2, GY - 70); for (let i = 0; i < 4; i++) { crack(a.x + f * (90 + i * 110), 1); dust(a.x + f * (90 + i * 110), GY, 10, f, 12); debris(a.x + f * (90 + i * 110), GY - 6, 7, '#4a3f5e'); } che(x2, f); nut(a.x + f * 60, f); if (tr) da = trung(a, 235, { kind: 'launch', kb: 8, tu: a.x - f * 40 }); }
      else if (da && v.hp > 0) trung(a, 65, { kind: 'launch', kb: 3, tu: a.x - f * 40 });
    });
  };
  /* cả khung hình bị chẻ đôi theo một đường xiên, hai nửa trượt khỏi nhau rồi khép lại */
  const che = (x, f) => add(24, t => {
    const u = t < 4 ? ease((t + 1) / 5) : Math.max(0, 1 - (t - 9) / 13), o = 15 * Math.min(1, u), c = g.canvas; if (o < .5) return; const m = g.getTransform(), T1 = m.transformPoint ? m.transformPoint({ x: x + f * 52, y: -40 }) : { x, y: 0 }, T2 = m.transformPoint({ x: x - f * 52, y: GY + 60 }), k = c.width / W, dx = T2.x - T1.x, dy = T2.y - T1.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, F = c.width * 3;
    if (!CHE.c) { CHE.c = document.createElement('canvas'); CHE.q = CHE.c.getContext('2d'); } if (CHE.c.width !== c.width || CHE.c.height !== c.height) { CHE.c.width = c.width; CHE.c.height = c.height; } CHE.q.globalCompositeOperation = 'copy'; CHE.q.drawImage(c, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; for (const s of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(T1.x - ux * F, T1.y - uy * F); g.lineTo(T1.x + ux * F, T1.y + uy * F); g.lineTo(T1.x + ux * F - uy * F * s, T1.y + uy * F + ux * F * s); g.lineTo(T1.x - ux * F - uy * F * s, T1.y - uy * F + ux * F * s); g.closePath(); g.clip(); g.drawImage(CHE.c, ux * o * k * s, uy * o * k * s); g.restore(); }
    for (const [w, c2] of [[11, '#43207f'], [7, '#b57bff'], [3.4, '#ffffff']]) { const h = w * k * Math.min(1, u); g.fillStyle = c2; g.beginPath(); g.moveTo(T1.x - ux * F, T1.y - uy * F); g.lineTo(T1.x + dx * .5 - uy * h, T1.y + dy * .5 + ux * h); g.lineTo(T1.x + ux * F, T1.y + uy * F); g.lineTo(T1.x + dx * .5 + uy * h, T1.y + dy * .5 - ux * h); g.fill(); } g.restore();
  }), CHE = {};
  /* đường nứt chạy dọc sân, gai bóng trồi lên theo sau */
  const nut = (x0, f) => { const G = Array.from({ length: 13 }, (_, i) => [x0 + f * i * 38, 64 + rnd(0, 70) * (i % 3 ? .6 : 1.3), rnd(-.25, .45), i * .8 + rnd(0, 1.5)]); add(60, t => { g.globalAlpha = Math.min(1, (60 - t) / 18); g.fillStyle = '#0a0414'; g.fillRect(Math.round(f > 0 ? x0 - 20 : x0 - 480), GY - 2, 500, 9); g.fillStyle = t < 16 ? '#ffffff' : t < 34 ? '#b57bff' : '#7d45d8'; g.fillRect(Math.round(f > 0 ? x0 - 10 : x0 - 470), GY + 1, 480, Math.max(1, 4 - t / 16)); g.globalAlpha = 1; }, null, 1);
    add(46, t => lowres(q => { q.save(); q.beginPath(); q.rect(-400, -200, W + 800, GY + 203); q.clip(); for (const [x, h, n, t0] of G) { const u = clamp((t - t0) / 5, 0, 1), z = h * ease(u) * (1 - clamp((t - 26 - t0) / 14, 0, 1)); if (z < 4) continue; for (const [k, c] of [[1, '#43207f'], [.86, '#150a2a']]) poly(q, [[x - 17 * k, GY + 4], [x + n * z * f * .5 - 6 * k, GY - z * .55 * k], [x + n * z * f, GY - z * k], [x + n * z * f * .45 + 9 * k, GY - z * .42 * k], [x + 17 * k, GY + 4]], c); poly(q, [[x - 13, GY + 4], [x + n * z * f * .5 - 5, GY - z * .52], [x + n * z * f, GY - z * .86], [x + n * z * f * .4 - 3, GY - z * .4]], '#a45cff'); } q.restore(); })); };

  /* ---------- W+I: Thiên Thủ ---------- */
  KIT.thienThu = a => {
    const v = foe(a), f = a.face, N = 9, x0 = denn(a, v, 420), KE = Array.from({ length: N }, (_, i) => { const n = .3 - i / (N - 1) * 3.74, r = i % 2 ? 1.16 : .9; return [Math.cos(n) * 196 * r, Math.sin(n) * 142 * r, n, 0]; }), D = []; let bat = 0, tan = 0, cx = x0, cy = GY - 150, no = 0, k = 0; const CHOT = 54, VO = 63;
    const dong = t => tan ? Math.max(0, 1 - (t - tan) / 9) : t > CHOT ? Math.max(0, 1 - (t - CHOT) / 7) : 1;
    add(104, t => { const A = dong(t); if (A > 0) KE.forEach(([dx, dy, n], i) => { const u = ease(clamp((t - 1 - i * .7) / 7, 0, 1)) * A; if (u > .05) kheBong(cx + dx, cy + dy, n, u * 1.1, t + i * 3); }); }, null, 1);
    add(104, t => {
      const A = dong(t); for (const d of D) { const q = t - d.t; if (q < 0 || q > 13) continue; const u = q < 4 ? ease((q + 1) / 4) : 1 - ((q - 4) / 9) ** 1.6; tayKhe(cx + d.x, cy + d.y, cx + d.ex, cy + d.ey + (q - 3) * d.v, u, 1.25, Math.min(1, A * 1.4), d.k); }
      if (!tan && bat && t >= CHOT - 8 && t < VO + 20) { // hai cánh tay khổng lồ thò từ hai khe lớn, ép nát rồi rút về
        const m0 = ease(clamp((t - CHOT + 8) / 7, 0, 1)) * Math.min(1, (VO + 20 - t) / 9), u = t < VO - 6 ? .34 * ease(clamp((t - CHOT + 4) / 5, 0, 1)) : t < VO ? lerp(.34, 1, ((t - VO + 7) / 7) ** 2) : 1 - ease(clamp((t - VO - 5) / 14, 0, 1)), r = t < VO ? (noise(t) - .5) * 4 : 0;
        for (const m of [-1, 1]) { const X = cx + m * 318, Y = cy - 36; kheBong(X, Y, m > 0 ? 0 : 3.1416, m0 * 3, t); tayKhe(X, Y + r, cx + m * 34, cy + r, u, 2.7, m0, m > 0 ? 1 : 0); } }
    }, t => {
      if (!tan && t < VO && !con(a, 'wi')) { tan = t; bat = 0; } if (tan) return; if (t < VO) dark = Math.max(dark, 20); if (t < 5 && v.hp > 0 && Math.abs(v.x - cx) < 100) cx += clamp(v.x - cx, -5, 5); if (t === 1) bao(() => cx, 84, 13, () => tan);
      if (t === 14) { bat = gan(cx, 84, 130, v) && trung(a, 20, { tu: a.x }) ? 1 : 0; keu('gamquy', { v: .8, p: .9, x: cx }); } if (t > 17 && !bat) { tan = t; return; } if (v.hp <= 0) { if (t < VO) tan = t; return; }
      if (t >= 14 && t < VO) { if (!bat) return; giu(v); v.x = lerp(v.x, cx, .3); v.alt = lerp(v.alt, 76, .16); cy = lerp(cy, GY - 74 - v.alt, .3); }
      const gap = t < 24 ? 3 : t < 36 ? 2 : 1; if (t >= 13 && t < CHOT - 4 && t % gap === 0) { const i = k * 4 % N, K1 = KE[i]; k++; D.push({ t, k: k & 3, v: rnd(-3, 3), x: K1[0], y: K1[1], ex: -K1[0] * .1 + rnd(-14, 14), ey: -K1[1] * .1 + rnd(-24, 24) }); if (D.length > 6) D.shift(); }
      if (t >= 16 && t < CHOT && t % 4 === 0) { trung(a, 10); shake = Math.max(shake, 7 + (t >> 3)); BOPHIM.cham(cx + rnd(-22, 22), cy + rnd(-34, 34), 34, rnd(-1, 1) > 0 ? 1 : -1, '#c79bff'); }
      if (t === VO) { no = 1; stop = 6; shake = 26; keu('dap', { v: 1, p: .5, x: cx }); punch(.09, 14, cx, cy); BOPHIM.bung(cx, cy, 118, PAL.chu, 'hu', { air: cy < GY - 60 }); trung(a, 168, { kind: 'launch', kb: 9 }); }
    });
  };

  /* ---------- K+I: Diệt Thế ---------- */
  /* DEEKAY hiện nguyên hình, cao hơn cả thành phố. 0 trời tối, nó trồi lên sau sân · 22 hai bàn tay chụp địch · 28 nhấc lên trước miệng, bóp một nhát, gom lực · 47 lặng · 50 phun thẳng xuống đất, địch bị ghim trong luồng, cày một đường · 68 tắt luồng, hất văng */
  const luong = (q, x0, y0, x1, y1, w, t) => { // luồng phun: sáu lớp từ tím thẫm tới trắng, mép rách chạy theo dòng
    const L = Math.hypot(x1 - x0, y1 - y0), n = 18; q.save(); q.translate(x0, y0); q.rotate(Math.atan2(y1 - y0, x1 - x0));
    for (const [k, c] of [[1.42, '#1c0d38'], [1.2, '#43207f'], [1, '#7d45d8'], [.78, '#b57bff'], [.55, '#e2c8ff'], [.34, '#ffffff']]) { const e = (i, s) => w * k * Math.min(1, .3 + i * .09) * (.8 + noise((i - (t * 1.5 | 0)) * 3 + s + k * 9) * .36), A = [[-6, -w * k * .2]]; for (let i = 1; i <= n; i++) A.push([i / n * L, -e(i, 0)]); for (let i = n; i > 0; i--) A.push([i / n * L, e(i, 50)]); A.push([-6, w * k * .2]); poly(q, A, c); }
    for (let i = 0; i < 12; i++) { const a = (noise(i) * L + t * 46) % L; cutLine(q, a, (noise(i + 5) - .5) * w * 2.1, 46, 3.5, 0, i % 3 ? '#b57bff' : '#ffffff'); } for (let i = 0; i < 3; i++) { const a = (i * L / 3 + t * 30) % L; q.strokeStyle = i % 2 ? '#e2c8ff' : '#7d45d8'; q.lineWidth = 6 * (1 - a / L) + 2; q.beginPath(); q.ellipse(a, 0, 12, w * (.5 + a / L * .9), 0, 0, 6.284); q.stroke(); } q.restore();
  };
  KIT.dietThe = a => {
    const v = foe(a), f = a.face, S = 3.05, CHUP = 22, LANG = 46, PHUN = 50, NO = 68, HET = 104, cy = 196; let X = denn(a, v, 520), bat = 0, tan = 0, ro = .1, dat = 0, Z = X, dk = 0, tam = [X, GY - 74];
    let cx = clamp(X - 112 * f, 190, W - 190); const mieng = () => [cx + 20 * S * f, cy + 1 * S], len = t => ease(clamp((t - 3) / 17, 0, 1)), mo = t => tan ? Math.max(0, 1 - (t - tan) / 10) : t > 84 ? Math.max(0, (HET - 4 - t) / 16) : Math.min(1, t / 7);
    const toi = (x, y, g4) => { const q = px((x - cx - 7 * f * S) * f / S, (y - cy - 125 * S) / S); return [q[0], q[1], 1, g4]; };
    const dang = t => { const rung = t >= PHUN && t < NO ? (noise(t * 3) - .5) * 10 : 0, om = ease(clamp((t - 8) / 11, 0, 1)), kep = t < CHUP ? lerp(190, 84, om * om) : t < PHUN ? 84 - (t >= 36 && t < 41 ? 24 : 0) : lerp(84, 215, ease(clamp((t - PHUN) / 6, 0, 1))), y = t < CHUP ? lerp(GY - 350, tam[1], om) : t < PHUN ? tam[1] : lerp(tam[1], GY - 96, ease(clamp((t - PHUN) / 7, 0, 1))), x = t < PHUN ? tam[0] : cx + 20 * f, tr = [toi(x - kep * f, y + rung, t < PHUN ? .35 : 1.2), toi(x + kep * f, y - rung, t < PHUN ? 2.75 : 1.9)];
      return { roar: ro, glow: 1, rage: 0, torso: t < 12 ? 10 : t < CHUP ? 4 : t < LANG ? -3 : t < PHUN ? -12 : t < NO ? 15 : 4, t: tr }; };
    const ve = (t, part) => { const A = mo(t); if (A <= .02) return; g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 203); g.clip(); bong(cx + (t >= PHUN && t < NO ? (noise(t) - .5) * 7 : 0), cy + (1 - len(t)) * 330, f, S, dang(t), A, part); g.restore(); };
    add(HET, t => { const A = mo(t); if (A <= .02) return; const m = mieng(), s = t >= PHUN && t < NO + 6 ? 1 : 0;
      lowres(q => { q.fillStyle = '#07030f'; q.fillRect(-60, -60, W + 120, GY + 62); beams(q, cx, 190, t * 2.4, 18, s ? '#2a1258' : '#130927', .09); beams(q, cx, 190, -t * 3.4, 11, s ? '#45208a' : '#1d0e3c', .045);
        for (const [r, c] of [[262, '#24104a'], [232, '#5a2bb8'], [214, '#b57bff'], [206, '#05020a']]) { q.fillStyle = c; q.beginPath(); for (let i = 0; i <= 44; i++) { const n = i / 44 * 6.283, z = r * len(t) * (1 + (noise(i % 44 + (t >> 1) * 3) - .5) * (r > 210 ? .11 : .015)); q[i ? 'lineTo' : 'moveTo'](cx + Math.cos(n) * z, 178 + Math.sin(n) * z); } q.fill(); } // quầng lửa đen sau đầu
        for (let i = 0; i < 9; i++) { const w = 170 + noise(i) * 170, x = (noise(i + 5) * 1200 + t * (4 + noise(i + 9) * 5)) % 1200 - 240; q.fillStyle = i % 2 ? '#1d0e3c' : '#2c1658'; for (let j = 0; j < 7; j++) { const h = Math.sin((j + .5) / 7 * 3.14) * (15 + noise(i * 7 + j) * 20); q.fillRect(x + j / 7 * w, i * 9 - h / 2 - 4, w / 7 + 2, h); } }
        for (let i = 0; i < 16; i++) { const k = (t * (.012 + noise(i) * .012) + noise(i + 5)) % 1; rockAt(q, noise(i + 44) * W, GY + 14 - k * 400, 3 + noise(i + 2) * 9, t * .05 + i); } 
        for (let i = 0; i < 13; i++) { const w = W / 12, h = 26 + noise(i * 3) * 58; q.fillStyle = '#030108'; q.fillRect(i * w - w / 2, GY - h, w + 1, h + 4); } }, A * .96); // thành phố chỉ còn là bóng đen dưới chân nó
      ve(t);
      lowres(q => { for (let i = 0; i < 22; i++) { const h = (26 + noise(i + (t >> 1) * 3) * 62) * len(t); poly(q, [[i * 38 - 26, GY + 6], [i * 38 + (noise(i + t) - .5) * 20, GY - h], [i * 38 + 22, GY + 6]], i % 3 ? '#1c0d38' : '#43207f'); } }, A); }, null, 1);
    add(HET, t => { if (tan) return; if (t >= 16 && t < PHUN) { ve(t, 'front'); a.draw(); if (bat) { g.save(); g.beginPath(); g.rect(-60, -200, W + 120, tam[1] + 212); g.clip(); v.draw(); g.restore(); } } // tay nắm ngang người địch, nửa trên ló ra khỏi nắm tay
      const m = mieng(); if (t >= 28 && t < PHUN) lowres(q => { const k = clamp((t - 28) / 18, 0, 1), h = t >= LANG ? 1 - (t - LANG) / 5 : 1; for (let i = 0; i < 30; i++) { const n = noise(i) * 6.284, d = ((noise(i + 3) * 330 - t * 17) % 330 + 330) % 330; cutLine(q, m[0] + Math.cos(n) * (d + 14), m[1] + Math.sin(n) * (d + 14) * .8, 16 + d * .14, 3, Math.atan2(Math.sin(n) * .8, Math.cos(n)), LILA[i % 3]); } const r = (8 + k * 25 + Math.sin(t * 1.7) * 3) * h; for (const [z, c] of [[1.5, '#43207f'], [1.2, '#8a4be8'], [.95, '#e2c8ff'], [.66, '#ffffff']]) dot2(q, m[0], m[1], Math.max(1, r * z), c); });
      if (t >= LANG && t < PHUN) { g.fillStyle = `rgba(3,1,8,${(t - LANG + 1) * .17})`; g.fillRect(-60, -60, W + 120, H + 120); lowres(q => cutLine(q, m[0], m[1], 260, 4, 0, '#e2c8ff')); }
      if (t >= PHUN && t < NO + 8) lowres(q => { const u = ease(clamp((t - PHUN + 1) / 4, 0, 1)), w = 62 * Math.min(1, (t - PHUN + 2) / 4) * (t >= NO ? 1 - (t - NO) / 8 : 1) * (1 + Math.sin(t * 2.1) * .08), x1 = lerp(m[0], Z, u), y1 = lerp(m[1], GY + 6, u); luong(q, m[0], m[1], x1, y1, w, t); for (const [z, c] of [[.95, '#b57bff'], [.62, '#ffffff']]) dot2(q, m[0], m[1], w * .5 * z, c);
        if (u >= 1) { for (let i = 0; i < 20; i++) { const n = i / 19 * 2 - 1, h = (70 + noise(i + (t >> 1) * 3) * 90) * (1 - Math.abs(n) * .7), x = Z + n * 128; poly(q, [[x - 13, GY + 7], [x + n * 60, GY - h], [x + 13, GY + 7]], LILA[1 + i % 4]); } for (let i = 0; i < 12; i++) { const k = (t * .08 + noise(i)) % 1, n = noise(i + 6) * 2 - 1; rockAt(q, Z + n * (50 + k * 190), GY - Math.sin(k * 3.14) * (60 + noise(i + 2) * 110), 4 + noise(i + 8) * 9, t * .3 + i); } } });
      if (t >= PHUN && t < NO && bat) { v.draw(t % 6 < 3 ? '#0a0414' : '#3a1a68'); } // địch chỉ còn là bóng đen trong luồng sáng
    }, t => {
      if (!tan && t < NO && !con(a, 'ki')) { tan = t; bat = 0; } if (tan) return; dark = Math.max(dark, t < 90 ? 10 : 0);
      if (t === 3) keu('gamquy', { v: .8, p: .62, x: cx }); if (t < 18 && t > 3) shake = Math.max(shake, 5);
      if (t < 8 && v.hp > 0 && Math.abs(v.x - X) < 120) { X += clamp(v.x - X, -5, 5); tam = [X, GY - 74]; } // chỉ ngắm trong 8 khung đầu rồi khoá chỗ: thấy vòng báo thì lướt ra được
      if (t === 1) bao(() => X, 84, CHUP - 1, () => tan);
      ro = lerp(ro, t < 10 ? .1 : t < CHUP ? .8 : t < LANG ? .75 : t < PHUN ? .35 : t < NO + 4 ? 1.15 : .4, .4);
      if (t === CHUP) { bat = gan(X, 84, 120, v) && trung(a, 34, { tu: X - f * 30 }) ? 1 : 0; shake = 16; stop = 3; keu('dap', { v: 1, p: .55, x: X }); dust(X, GY, 14, 0, 11); Z = X; if (!bat) return; }
      if (t > CHUP && t < PHUN) { if (bat && v.hp <= 0) bat = 0; const u = ease(clamp((t - 27) / 11, 0, 1)), d = clamp(X, 90, W - 90); tam = [lerp(X, d, u) + (t > 38 ? (noise(t * 5) - .5) * 5 : 0), lerp(GY - 74, 262, u)]; if (bat) { giu(v); v.x = tam[0]; v.alt = GY - 62 - tam[1]; } }
      if (t === 37 && bat) { trung(a, 34, { tu: X - f * 30 }); shake = 10; keu('gong', { v: .8, x: X }); BOPHIM.cham(...nguc(v), 40, f, '#c79bff'); }
      if (t === PHUN) { shake = 26; flash = 6; keu('no', { v: 1, p: .8, x: X }); keu('gamquy', { v: 1, p: .9, x: X }); punch(.08, 16, X, GY - 120); Z = X - 34 * f; }
      if (t >= PHUN && t < NO) { shake = Math.max(shake, 11); Z = clamp(lerp(X - 34 * f, X + (bat ? 96 : 24) * f, ease((t - PHUN) / (NO - PHUN))), 40, W - 40); if (t % 4 === 0) dust(Z, GY, 6, f, 10); if (bat && v.hp > 0) { giu(v); v.x = lerp(v.x, clamp(Z, 30, W - 30), .5); v.alt = lerp(v.alt, 8, .3); if (t === 55 || t === 61) trung(a, 34, { tu: Z - f * 40 }); } }
      if (t === NO) { Z = clamp(Z, 60, W - 60); shake = 24; stop = 4; punch(.08, 14, Z, GY - 80); crack(Z, 1); dust(Z, GY, 18, 0, 13); BOPHIM.bung(Z, GY - 46, 155, PAL.chu, 'hu'); if (bat) { v.alt = 1; trung(a, 139, { kind: 'launch', kb: 9, tu: Z - f * 40 }); } else if (gan(Z, 100, 150, v)) trung(a, 80, { kind: 'launch', kb: 7, tu: Z - f * 40 }); bat = 0; } // chụp hụt mà địch vẫn đứng trong vùng nổ thì dính nhát nhẹ hơn
    });
  };

  const GOC = { sj: A2.sj.k.map(k => ({ ...k[1] })), kj: A2.kj.k.map(k => ({ ...k[1] })), wu: A2.wu.k.map(k => ({ ...k[1] })), u: A2.u.k.map(k => ({ ...k[1] })), i: A2.i.k.map(k => ({ ...k[1] })) }; // dáng cũ đã đúng khớp, mượn lại
  const DUNG = { flip: 1, y: 0, x: 0, t: HOV.t, open: HOV.open, glow: 0 }, CHI = { ...DUNG, ...LUNGE, torso: 16, head: -6, aF: 86, fF: 90, sa: 90, aB: -58, fB: -34 }, CAM = { ...GOC.sj[1], x: 0, y: 0, glow: 0 }, GIO = { ...DUNG, ...LOW, torso: -10, head: -8, aF: 150, fF: 178, sa: 200, aB: 118, fB: 160 }, BO = { ...DUNG, ...LUNGE, torso: 28, head: -8, aF: 50, fF: 46, sa: 34, aB: 34, fB: 38 };
  Object.assign(A2, {
    u: { n: 'Quỷ Trảo', armor: 2, k: [[7, { ...DUNG, ...LOW, torso: -8, aF: 128, fF: 170, sa: 214, aB: -40, fB: 20, glow: 1 }, { say: 'DEEKAY, xé!' }], [7, { ...CHI, ...AN }, { kit: 'trao' }], [36, { ...CHI, torso: 12, ...AN }], [14, { ...DUNG, ...WIDE, torso: 4, aF: 34, fF: 52, sa: 60, aB: -34, fB: 10, ...AN }]] },
    wu: { n: 'Ngục Thủ', armor: 2, k: [[8, { ...GOC.sj[0], x: 0, y: 0 }, { say: 'Bước vào bóng của t.' }], [62, { ...CAM, ...AN }, { kit: 'ngucThu', shake: 4 }], [12, { ...GOC.sj[3], ...DUNG }]] },
    sj: { n: 'Hoán Ảnh', k: [[6, { ...DUNG, ...LOW, tL: -72, kL: 36, tR: 78, kR: -2, torso: 24, head: -6, aF: -30, fF: 20, sa: -96, aB: -20, fB: 40, y: 0 }], [10, { ...DUNG, ...LOW, torso: 20, al: 0, ...AN }, { kit: 'hoanAnh' }], [5, { ...DUNG, ...LOW, torso: -10, aF: 146, fF: 190, sa: 236, aB: -40, fB: 40, ...AN }], [14, { ...BO, ...AN }], [10, { ...DUNG, ...WIDE, torso: 6, aF: 36, fF: 52, sa: 66, aB: -30, fB: 14 }]] },
    kj: { n: 'Song Quyền', k: [[8, { ...DUNG, ...LEAP, torso: -10, aF: 150, fF: 178, sa: 214, aB: -56, fB: -10, t: [[-40, -300, 1], [52, -304, 1], T_LB, T_LF], glow: 1 }, { fn: a => treo(a, 8, .9) }], [40, { ...DUNG, ...LEAP, torso: 24, aF: 30, fF: 22, sa: 10, aB: -40, fB: -10, t: [[64, -20, 1, 1.2], [128, -20, 1, 1.2], T_LB, T_LF], glow: 1 }, { fn: a => lao(a, { v: 16, lech: 74, xong(b, x) { const X = clamp(x + 46 * b.face, 30, W - 30); shake = 10; dust(X, GY, 14, 0, 9); BOPHIM.cham(X, GY - 26, 40, b.face, '#b57bff'); if (gan(X, 110, 120)) trung(b, 98, { kind: 'launch', kb: 6, tu: x }); } }) }], [18, { ...DUNG, ...GOC.sj[1], x: 0, y: 0, t: [[60, -8, 1, 1.4], [124, -8, 1, 1.4], T_LB, T_LF], open: [0, 0, .8, .8] }], [6, { ...DUNG }]] },
    i: { n: 'Khai Thiên', armor: 3, k: [[12, { ...GIO, ...AN, torso: -4, aF: 120, fF: 160 }, { say: 'Bóng của t… che cả trời.', kit: 'khaiThien', shake: 6 }], [32, { ...GIO, ...AN }], [6, { ...BO, ...AN }], [30, { ...BO, torso: 26, ...AN }], [14, { ...DUNG, ...WIDE, torso: 4, aF: 34, fF: 52, sa: 60, aB: -34, fB: 10 }]] }
  });
  Object.assign(HAN[2], { i: '斬' }); for (const n of ['u', 'wu', 'sj', 'kj']) delete HAN[2][n];
  for (const m of M2) { const T0 = { sj: 'Hoán Ảnh: đổi chỗ với bóng, chém hai phía', kj: 'Song Quyền: bóng nện hai tay', u: 'Quỷ Trảo: thả bóng cào xuyên người', wu: 'Ngục Thủ: bóng trồi dưới chân địch', i: 'Khai Thiên: quỷ kiếm chẻ đôi sân' }[m[1]]; if (T0) m[2] = T0; }

  const BAY = { ...DUNG, ...LEAP, aB: -56, fB: -10 };
  them(2, {
    ku: { n: 'Quỷ Luân', k: [
      [7, { ...BAY, torso: -12, aF: 140, fF: 172, sa: 212, glow: 1, ...AN }, { kit: 'quyLuan', fn: a => treo(a, 30, .46) }], [6, { ...BAY, torso: 24, aF: 52, fF: 44, sa: 30, glow: 1, ...AN }],
      [28, { ...BAY, torso: 16, aF: 60, fF: 66, sa: 58, ...AN }], [8, { ...BAY, torso: 6, aF: 36, fF: 44, sa: 40 }]] },
    ki: { n: 'Diệt Thế', armor: 2, k: [
      [12, { ...BAY, torso: -12, aF: 150, fF: 178, sa: 214, glow: 1, ...AN }, { say: 'Cúi đầu đi.', dark: 60, kit: 'dietThe', fn: a => treo(a, 68, .9) }], [34, { ...BAY, torso: -4, head: -6, aF: 158, fF: 176, sa: 186, aB: -70, fB: -30, glow: 1, ...AN }],
      [24, { ...BAY, torso: 26, aF: 52, fF: 44, sa: 30, glow: 1, ...AN }], [14, { ...CAM, ...AN }], [8, { ...DUNG }]] },
    wi: { n: 'Thiên Thủ', armor: 2, k: [
      [12, { ...DUNG, ...LOW, ...SEAL2, glow: 1 }, { say: 'Nghìn tay, một ý.', dark: 90, shake: 4 }], [66, { ...DUNG, ...LOW, ...SEAL2, torso: 6, ...AN }, { kit: 'thienThu' }], [12, { ...DUNG, ...WIDE, torso: 4, aF: 40, fF: 80, aB: -40, fB: 10, noSword: 1 }], [6, { ...DUNG }]] }
  });

  /* S+J đánh thường (Tảo của dạng 1, tự tay cầm kiếm quét); S+U là Hoán Ảnh */
  BOPHIM.thuong(2, { n: 'Tảo', k: [[7, BOPHIM.P(A2, 'sj', 0, { x: -4, y: 0, al: 1, torso: 14, head: -6, aF: -46, fF: -14, sa: -84, aB: 44, fB: 84 })], [5, BOPHIM.P(A2, 'sj', 0, { x: 22, y: 0, al: 1, torso: 34, head: -16, aF: 52, fF: 58, sa: 74, aB: -70, fB: -44, tL: -72, kL: 34, tR: 82, kR: -4 }), { hit: [82, 185, 4, 'down'], fn: a => BOPHIM.quet(a, '#ffffff', '#a86cf0', 118) }], [13, BOPHIM.P(A2, 'sj', 0, { x: 22, y: 0, al: 1, torso: 30, head: -14, aF: 66, fF: 78, sa: 104, aB: -62, fB: -40, tL: -72, kL: 34, tR: 82, kR: -4 })]] }, 'sj');
}
