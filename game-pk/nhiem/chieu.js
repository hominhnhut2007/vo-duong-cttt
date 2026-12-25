/* Chiêu mới của Nhiệm: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I). Dạng 2 đã có W+I (Bất Khả Xúc). Khung chung: shared/bo-phim.js
 * Chiêu nào cũng trộn vài thứ trong năm thứ Nhiệm mang theo: nhím (gai, cuộn tròn), người nhện (tơ), tốc độ, số 7 (bóng), chân lửa. Tay chỉ bắn tơ, đánh thì luôn là chân. */
{
  const { P, them, trung, nguc, gan, no, giu, ten } = BOPHIM, thud = v => tieng(v > .8 ? 'no' : 'sut', dm.x, v), whoosh = () => tieng('xe', me.x, .6), toBan = () => tieng('to', me.x, .8);
  const fling = (v, vx) => add(26, () => { }, t => { if (['launch', 'down', 'hit'].includes(v.an)) v.x = clamp(v.x + vx * .9 ** t, 30, W - 30); }); // hất văng: trượt xa dần
  BOPHIM.hs = [2.25, 1.7, 1];

  /* ---------- dáng ---------- (snap: vào dáng ngay, để khung trúng đòn chân đã duỗi hết) */
  const BANTO = { air: 1, pk: 0, torso: 10, head: 2, tL: 8, kL: -66, tR: 66, kR: -14, aB: 66, fB: 70, aF: -36, fF: 20 };          // một tay bắn tơ chéo xuống
  const NA0 = { air: 1, pk: 0, torso: 12, head: -6, tL: 66, kL: -48, tR: 86, kR: -32, aB: 92, fB: 96, aF: -84, fF: -78 };          // hai tay dang, móc tơ hai đầu
  const NA1 = { air: 1, pk: 0, torso: -20, head: 8, tL: 88, kL: -38, tR: 102, kR: -24, aB: 98, fB: 102, aF: -70, fF: -62 };        // bị kéo lùi, thu gối
  const CUON = { air: 1, pk: 0, hip: 0, torso: 62, head: 40, tL: 118, kL: -26, tR: 128, kR: -14, aB: -20, fB: 110, aF: -30, fF: 100 }; // cuộn như nhím: gối ép ngực, tay ôm ống chân
  const DAPDOI = { air: 1, pk: 0, torso: -60, head: 20, tL: 87, kL: 84, tR: 97, kR: 94, aB: 20, fB: 52, aF: -58, fF: -38, snap: 1 };        // hai chân đạp thẳng
  const DAP = { ...POCK, air: 1, torso: -30, head: 6, tR: 80, kR: 76, tL: 46, kL: -72, snap: 1 };                                          // một chân đạp chúi xuống, tay trong túi
  const CUOI = { ...HIP_, air: 1, torso: -30, head: 4, tR: 112, kR: 107, tL: 30, kL: -66, eye: 1 };                                // cú đá trên không của dạng 2

  const trungO = (a, d, o, x, y, k) => { HITDIR = { a: k, x, y }; const ok = trung(a, d, o); HITDIR = null; return ok; }; // dấu trúng đòn nằm đúng mũi chân

  /* ---------- khung chạy chiêu ---------- */
  /* dieu: một hiệu ứng cầm nhịp cả đoạn dài. nhip(t) trả về 1 thì sang khung kế. Người ra chiêu bị cắt ngang, hay hiệu ứng bị địch phá combo xoá mất, thì khung tự trôi hết, không ai bị kẹt */
  const dieu = (a, o) => { const an = a.an, i0 = a.i, E = []; let het = 0; const xong = () => { het = 1; for (const f of E) f.life = 0; };
    if (o.sau) { add(600, t => { if (!het && a.an === an) o.sau(t); }, () => { }, 1); E.push(last()); }
    add(600, t => { if (!het && a.an === an) o.ve(t); }, t => { if (het) return; if (a.an !== an || a.i !== i0 || over) { xong(); if (o.huy) o.huy(); return; } a.ft = 1; if (o.nhip(t)) { xong(); a.ft = 999; } }); E.push(last()); };
  const dang = (a, p) => { a.pose = { ...IDLE, ...p }; }, phim = (K, t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [t0, p] = K[i], [t1, q] = K[i + 1]; return mix({ ...IDLE, ...p }, { ...IDLE, ...q }, soft3(uq(t, t0, t1))); };
  const len = (a, cao, k = 5) => { a.vy = clamp((cao - a.alt) / k, -9, 9) + .42; }; // đưa người tới độ cao này rồi giữ ở đó
  const dat = (a, alt) => { a.alt = Math.max(.5, alt); a.vy = .42; };
  const tay = (a, k) => { const p = a.pose, f = a.face, [hx, hy] = footAt(p, a.x, a.alt || 0, f).hip, q = ((p.torso ?? -4) + 4) * R, [sx, sy] = k === 'B' ? [11, -24] : [-15, -23], A = dir(p['a' + k], LEN.aF), B = dir(p['f' + k], 15); return [hx + (sx * Math.cos(q) - sy * Math.sin(q) + A[0] + B[0]) * f, hy + sx * Math.sin(q) + sy * Math.cos(q) + A[1] + B[1]]; }; // nắm tay đang ở đâu, để tơ mọc đúng từ đó
  /* người cuộn tròn quay quanh tâm mình (không quanh hông). Tâm luôn ở (a.x, GY - alt - 48) */
  const cuon = (rot, o) => { const c = Math.cos(rot * R), s = Math.sin(rot * R), [x, y] = [20, -13]; return { ...CUON, rot, x: -(x * c - y * s) / SPRK, y: -(x * s + y * c) / SPRK, ...o }; };
  const gai = (x, y, rot, f, k = 1, c = NGA) => { for (let i = 0; i < 17; i++) { const u = i / 17 * 6.283, lung = Math.max(0, Math.cos(u - 3.9)), q = f > 0 ? u + rot * R : 3.1416 - u - rot * R, l = (15 + 15 * lung + (i % 2) * 5) * k; needle(x + Math.cos(q) * 25, y + Math.sin(q) * 25, q, l, 2.8 + lung * 1.4, c); } }; // gai mọc quanh người cuộn, phía lưng dài nhất
  const toe = (x, y, n = 12, c = NGA, r = 120, life = 20) => { const sd = rnd(0, 9); add(life, t => { const k = ease(t / life); g.globalAlpha = 1 - (t / life) ** 2; for (let i = 0; i < n; i++) { const q = i / n * 6.283 + hash(sd + i) * .4, l = 26 + r * k * (.6 + hash(sd + i * 3) * .5); needle(x + Math.cos(q) * l, y + Math.sin(q) * l, q, 17, 3, c); } g.globalAlpha = 1; }); }; // gai toé ra tứ phía
  const vut = (P0, P1, life = 12) => add(life, t => { const k = t / life; g.globalAlpha = 1 - k; thread(lerp(P0[0], P1[0], k * .5), lerp(P0[1], P1[1], k * .5) + k * 16, P1[0], P1[1], 12 * k, 2); g.globalAlpha = 1; }); // sợi tơ đứt, chùng xuống rồi tan
  const mau = (h, k) => { h = h.slice(1); k = k.slice(1); return u => '#' + [0, 2, 4].map(i => Math.round(lerp(parseInt(h.substr(i, 2), 16), parseInt(k.substr(i, 2), 16), u)).toString(16).padStart(2, '0')).join(''); };

  /* tàn ảnh dạng 2 vẽ sẵn một lần rồi dán lại: vẽ thẳng bằng ghostAt thì mỗi khung ghép lại cả người, mấy lớp chồng nhau là rớt khung */
  const KHO = new Map(), anhSan = (ma, f, pose, tint, vien) => { const k = ma + (f < 0 ? 'T' : 'P'); if (KHO.has(k)) return KHO.get(k);
    const c = document.createElement('canvas'); c.width = BW; c.height = BH; const x = c.getContext('2d'), P_ = { ...IDLE, ...pose, ...(f < 0 ? { mir: 1 } : 0) }; let s; // vien: màu viền sáng quanh người
    if (vien) { s = pixelBody({ ...P_ }, 2, vien, 0); for (const [i, j] of [[-3, 0], [3, 0], [0, 3], [0, -3]]) x.drawImage(s, i, j); } s = pixelBody({ ...P_ }, 2, tint, tint ? 0 : 1); x.drawImage(s, 0, 0); c.lift = s.lift; KHO.set(k, c); return c; };
  const danAnh = (c, x, alt, f, al) => { if (al <= .02) return; g.save(); g.globalAlpha = al; g.imageSmoothingEnabled = false; g.translate(Math.round(x), GY - Math.round(alt) - c.lift); g.scale(f, 1); g.drawImage(c, -SX, -SY); g.restore(); };

  /* ---------- quả bóng tơ của Quả Bóng Vàng: kín đặc, trắng tơ rồi nóng dần thành vàng ---------- */
  const B_TOI = mau('#6f7c9a', '#a34a06'), B_VUA = mau('#c3cee4', '#ffb01e'), B_SANG = mau('#f6f9ff', '#fff3a0'), B_MIENG = mau('#3d4560', '#7a2a04');
  const bongTo = (x, y, r, quay, nong, dai = 1) => { // dai: gai đã cắm vào tới đâu (0 chưa có)
    if (nong > .3) for (let i = 0; i < 7; i++) tongue(x + (i - 3) * r * .3, y + r * .35, r * (1.1 + nong * .9) * (.75 + hash(i + (quay * 4 | 0)) * .5), r * .3, quay * 4 + i);
    if (dai > 0) for (let i = 0; i < 12; i++) { const q = quay + i * .5236, l = r + 22 * (1 - dai) * 4; needle(x + Math.cos(q) * l, y + Math.sin(q) * l, q, 17, 3.4, nong > .6 ? { m: '#ffd75a', d: '#a34a06' } : NGA); }
    disc(x, y, r + 2, OUT); disc(x, y, r, B_TOI(nong)); disc(x - r * .08, y - r * .1, r * .88, B_VUA(nong)); disc(x - r * .24, y - r * .28, r * .5, B_SANG(nong));
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
    g.fillStyle = B_MIENG(nong); for (let i = 0; i < 6; i++) { const q = quay + i * 1.2566, d = i === 5 ? 0 : r * .82, cx = x + Math.cos(q) * d, cy = y + Math.sin(q) * d, z = i === 5 ? r * .26 : r * .3; g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(cx + Math.cos(q + j * 1.2566) * z, cy + Math.sin(q + j * 1.2566) * z); g.fill(); } // miếng da năm cạnh
    for (let i = 0; i < 7; i++) { const q = quay * .7 + i * .449; g.strokeStyle = i % 2 ? B_TOI(nong) : '#ffffff'; g.lineWidth = i % 2 ? 1 : 2; g.globalAlpha = .8; g.beginPath(); g.ellipse(x, y, r, r * (.18 + .7 * Math.abs(Math.sin(i * 1.7))), q, 0, 6.284); g.stroke(); } // tơ quấn chằng chịt
    g.restore(); g.globalAlpha = 1;
  };

  them(1, {
    /* K+U: bắn sợi tơ chéo xuống địch, chạy dọc sợi tơ, chân châm cháy dây như ngòi nổ, tới nơi đạp một cú */
    ku: { n: 'Dây Cháy Chậm', k: [
      [10, BANTO, { fn(a) {
        const f = a.face, v = dm, BAN = 8; let Q = [v.x, GY - 58 - (v.alt || 0)], S = null, E, n = 9, dinh = 0; const L = []; toBan(); const nham = (Q[0] - a.x) * f <= 340 && (Q[0] - a.x) * f >= 40, qy = () => Q[1] + (nham ? a.lech || 0 : 0); if (!nham) Q = [a.x + 230 * f, GY - 30]; // qy: chỗ vẽ đầu dây, dời theo bậc đất địch đứng (a.lech do dau/arena.js tính)
        const tren = () => { const [x0, y0] = S || tay(a, 'B'), k = Math.atan2(qy() - y0, Q[0] - x0); return [x0 - Math.cos(k) * 460, y0 - Math.sin(k) * 460]; }; // đầu trên của sợi tơ, khuất ngoài màn
        dieu(a, { sau(t) { // sợi tơ và lửa nằm sau người
            if (t <= BAN) return; const [fx0, fy0] = L[L.length - 1] || S, w = t % 2; thread(fx0, fy0 + 1, Q[0], qy(), w, 2); // phía trước: dây còn nguyên
            const M = tren(), k = uq(t, BAN, BAN + 20); if (k < 1) { g.globalAlpha = 1 - k; pxl([M, S], 2, '#3a2420'); g.globalAlpha = 1; } // phía sau: dây đã thành than
            L.forEach(([x, y], i) => { const u = (L.length - i) / 20; if (u < 1) tongue(x, y + 3, 34 * (1 - u) + 6, 8 * (1 - u) + 2, t * .8 + i * 2); }); disc(fx0 - 5 * f, fy0, 6, LUA[2]); disc(fx0 - 5 * f, fy0, 3, LUA[0]); },
          ve(t) { if (t > BAN) return; const [hx, hy] = tay(a, 'B'), k = ease(Math.min(1, t / 5)), M = tren(); thread(hx, hy, lerp(hx, Q[0], k), lerp(hy, qy(), k), 6 * (1 - k), 2); if (k >= 1) { mesh(Q[0], qy(), 13, 8, 2); } g.globalAlpha = uq(t, 3, 7); pxl([M, [hx, hy]], 2, TO[1]); g.globalAlpha = 1; },
          nhip(t) {
            if (t <= BAN) { len(a, Math.max(126, a.alt)); if (t === 5 && gan(Q[0], 62, 260) && v.an !== 'dash') dinh = 1; if (t === BAN) { S = [a.x, GY - a.alt]; if (dinh) Q = [v.x, GY - 58 - (v.alt || 0)]; n = clamp(Math.round(Math.abs(Q[0] - a.x) / 14), 8, 22); whoosh(); } return; }
            if (dinh && v.an !== 'dash') Q = [lerp(Q[0], v.x, .5), lerp(Q[1], GY - 58 - (v.alt || 0), .5)]; // tơ dính vào người thì địch đi đâu dây theo đó
            const u = Math.min(1, (t - BAN) / n); E = [Q[0] - 46 * f, lerp(S[1], Q[1], Math.max(.2, 1 - 46 / Math.max(60, Math.abs(Q[0] - S[0]))))]; a.x = clamp(lerp(S[0], E[0], u), 60, W - 60); dat(a, GY - lerp(S[1], E[1], u)); L.push([a.x, GY - a.alt]);
            dang(a, { ...runPose(t * 2.1), torso: 26, head: -14, y: 0 }); if (u < 1) return; dang(a, DAP); return 1; } });
      } }],
      [9, DAP, { fn(a) { const f = a.face, [x, y] = footAt(DAP, a.x, a.alt, f).foot; a.vy = 3.6; thud(.7); if (gan(x, 70, 260) && Math.abs((dm.alt || 0) + 62 - a.alt) < 90 && trungO(a, 126, { kind: 'down', kb: 5, tu: a.x - 20 * f }, x, y, f > 0 ? .5 : 2.64)) { shake = 8; stop = Math.max(stop, 3); }
        embers(x, y, 24, f > 0 ? .3 : 2.84, 1.1, 8); add(13, t => { const k = 1 - t / 13; for (let i = 0; i < 9; i++) { const q = i * .698, l = 10 + t * 3.4; tongue(x + Math.cos(q) * l, y + Math.sin(q) * l * .8, 26 * k, 8 * k + 1, t + i * 3); } if (t < 5) disc(x, y, 11 - t * 2, LUA[t < 3 ? 0 : 1]); }); } }], // ngòi cháy tới nơi: nổ một chùm lửa ở mũi chân
      [12, { ...AIR, ...POCK }]] },

    /* K+I: hai sợi tơ móc hai mép sân, kéo lùi căng như ná, buông ra thành viên đạn gai */
    ki: { n: 'Ná Tơ', k: [
      [10, NA0, { say: 'Căng dây…', fn(a) {
        const f = a.face, v = dm, MOC = 7, CANG = 23, A = [f > 0 ? 806 : -6, GY - 172], C = [f > 0 ? -6 : 806, GY - 172], x0 = a.x, x1 = clamp(a.x - 74 * f, 58, W - 58); let rot = 0, xa = 0; const D = []; toBan();
        const tam = () => [a.x, GY - a.alt - 48], muc = () => clamp((v.an === 'down' ? 0 : 28) + (v.alt || 0), 8, 190);
        dieu(a, { sau(t) { if (t <= CANG) return; const [x, y] = tam(); D.forEach(([u, w, q], i) => { g.globalAlpha = .45 * (i + 1) / D.length; gai(u, w, q, f, .8); }); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const s = (hash(t + i * 7) - .5) * 60; pxl([[x - 40 * f, y + s], [x - (110 + hash(i + t) * 70) * f, y + s]], 2, i % 2 ? '#ffffff' : BAC.m); } for (let i = 0; i < 3; i++) tri([[x - 12 * f, y - 20 + i * 6], [x - (86 - i * 18) * f, y], [x - 12 * f, y + 20 - i * 6]], LUA[3 - i]); gai(x, y, rot, f); },
          ve(t) { if (t > CANG) return; const k = ease(Math.min(1, t / MOC)), c = uq(t, MOC, CANG), rung = c > .5 ? (t % 2 ? 2 : -2) * c : 0, h1 = tay(a, 'B'), h2 = tay(a, 'F');
            for (const o of [-1, 1]) { const M = [A[0], A[1] + (o + 1) * 62]; thread(h1[0], h1[1], lerp(h1[0], M[0], k), lerp(h1[1], M[1], k), rung * o, 2 + (c > .3)); } thread(h2[0], h2[1], lerp(h2[0], C[0], k), lerp(h2[1], C[1], k), rung, 2 + (c > .3));
            if (c > .2) for (let i = 0; i < 3; i++) { const u = hash(t + i * 3), M = [lerp(h1[0], A[0], u), lerp(h1[1], A[1], u)]; slab(M[0], M[1] - 3, 4, '#ffffff'); } }, // dây rung, hơi căng bắn ra dọc dây
          nhip(t) {
            if (t <= MOC) { len(a, 66); return; }
            if (t <= CANG) { const c = ease(uq(t, MOC, CANG)); a.x = lerp(x0, x1, c); len(a, lerp(66, muc(), c), 4); dang(a, mix({ ...IDLE, ...NA0 }, { ...IDLE, ...NA1 }, c)); if (t === CANG) { const h1 = tay(a, 'B'), h2 = tay(a, 'F'); vut(h1, [A[0], A[1]]); vut(h1, [A[0], A[1] + 124]); vut(h2, C); mach(a.x, GY - a.alt - 48, f > 0 ? 0 : 3.14, 74, 1, 3); tieng('sieu', a.x, .8); shake = 12; } return; }
            D.push([...tam(), rot]); if (D.length > 6) D.shift(); rot += 33; const b = a.x; a.x = clamp(a.x + 23 * f, 44, W - 44); xa += Math.abs(a.x - b); dat(a, a.alt + clamp(muc() - a.alt, -7, 7)); dang(a, cuon(rot % 360));
            const d = (v.x - a.x) * f; if (d < 74 && d > -46 && v.hp > 0 && v.an !== 'dash') { a.x = clamp(v.x - 66 * f, 44, W - 44); a.trungNa = 1; dang(a, DAPDOI); return 1; } if (xa > 620 || a.x === b) { a.trungNa = 0; dang(a, DAPDOI); return 1; } } });
      } }],
      [11, DAPDOI, { fn(a) { // sát địch mới bung: hai chân lửa đạp thẳng, gai toé ra
        const f = a.face, x = a.x + 62 * f, y = GY - a.alt - 40; a.vy = 2.4; if (!a.trungNa) return; thud(1); toe(a.x, y - 6, 13, NGA, 130, 18);
        if (trungO(a, 250, { kind: 'launch', kb: 7, tu: a.x - 20 * f }, x, y, f > 0 ? 0 : 3.14)) { flash = 6; shake = 22; if (dm.hp > 0) fling(dm, 13 * f); }
        for (let i = 0; i < 3; i++) mach(x + i * 34 * f, y, f > 0 ? 0 : 3.14, 82 - i * 18); lane(x - 30 * f, y, x + 190 * f, y, 16, 20, 1, { d: LUA[4], m: LUA[2], l: LUA[1] }); embers(x, y, 30, f > 0 ? 0 : 3.14, .8, 13); burn(x, x + 210 * f, 38, 24, 1); } }],
      [16, { ...LOW, pk: 0, torso: 14, ...BAL }]] },

    /* W+I: chạy vòng quanh nhanh tới chỉ còn vệt, tơ quấn địch thành quả bóng, gai cắm quanh, tâng ba cái cho nóng vàng rồi vô lê nổ ở mép sân */
    vi: { n: 'Quả Bóng Vàng', k: [
      [20, P(A1, 'sj', 0), { dark: 220, say: 'Mượn làm bóng chút nha.', fn() { ten('QUẢ BÓNG VÀNG', '#fff3c0', '#b26a00'); } }],
      [10, { ...LOW, ...POCK, torso: 12 }, { fn(a) {
        const v = dm, QUAN = 50, GAI = 60, CHAM = [70, 92, 114], SUT = 148, XOAY = [128, 139], dang0 = v.form; let ok = 0, X = v.x, s = 1, no_ = 0, xe = 0; const bo = { x: X, y: GY - 42, r: 40, q: 0, nong: 0 }, V = [];
        const DUNG = { ...STANCE, ...POCK, head: -8 }, TRAI = (tL, kL, torso) => ({ ...POCK, torso, head: -6, tR: 6, kR: 2, tL, kL }), VONG = { ...POCK, torso: -2, head: -4, tL: 4, kL: 0, tR: 52, kR: -44 }; // tay không rời túi
        const KHI = [[60, { ...STANCE, ...POCK, torso: -4 }], [65, leg(-6, -52, 2)], [70, leg(56, 46, -10)], [76, leg(84, 72, -16)], [83, DUNG], [87, TRAI(30, -50, 2)], [92, TRAI(100, 6, -10)], [98, TRAI(110, 24, -14)], [105, DUNG], [109, leg(4, -46, 2)], [114, leg(100, 94, -22)], [120, leg(110, 104, -28)], [125, { ...LOW, ...POCK, torso: 8, head: -10 }], [XOAY[0], VONG], [XOAY[1], VONG], [143, leg(-26, -96, 18, 0, { tL: 14, kL: -16 })], [SUT, leg(110, 106, -34, 12)], [240, leg(104, 100, -30, 12)]]; // tâng bằng mu bàn chân, bằng đầu gối, hất cao, xoay một vòng rồi vô lê
        const CAO = [GY - 48, GY - 88, GY - 98, GY - 66], NGANG = [56, 60, 66, 94], BAYCAO = [74, 78, 138], BUNG = SUT + 6; // chỗ chân chạm bóng, và bóng nảy cao cỡ nào sau mỗi cú tâng
        const kin = t => ok && t > QUAN - 6 && !no_, chay = t => { const u = t - 6; return u * .3 + u * u * .011; }; // góc chạy, càng lúc càng nhanh
        const vong = (t, truoc) => { if (t < 3 || t > QUAN + 4) return; const al = 1 - uq(t, QUAN - 4, QUAN + 4), nhanh = uq(t, 14, 40); // vòng chạy: lúc đầu còn thấy người, sau chỉ còn vệt
          for (let i = 0; i < 5; i++) { const y = GY - 8 - i * 21, q0 = chay(t) + i * 1.3, L_ = .5 + nhanh * 2.2; for (const [w, c] of [[8, LUA[3]], [5, i % 2 ? LUA[2] : BAC.m], [2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * (.4 + nhanh * .6); g.globalAlpha = al * (.35 + .6 * nhanh); g.beginPath(); let mo = 0; for (let j = 0; j <= 14; j++) { const q = q0 - L_ * j / 14; if (Math.sin(q) >= 0 !== truoc) { mo = 0; continue; } const px = X + Math.cos(q) * (92 - i * 3), py = y + Math.sin(q) * 15; mo ? g.lineTo(px, py) : g.moveTo(px, py); mo = 1; } g.stroke(); } }
          for (let i = 3; i >= 0; i--) { const q = chay(t) - i * (.3 + nhanh * .35), z = Math.sin(q); if (z >= 0 !== truoc) continue; g.globalAlpha = 1; ghostAt(a, X + Math.cos(q) * 88, -z * 9, -z > 0 ? 1 : -1, { ...runPose(t * 2.4 + i), torso: 24 }, al * (i ? .4 - i * .09 : 1 - nhanh * .72), i ? 'rgba(255,140,50,.6)' : null); } g.globalAlpha = 1; };
        const xoay = (t, truoc) => { if (t < XOAY[0] - 1 || t > XOAY[1] + 4) return; const al = 1 - uq(t, XOAY[1] - 1, XOAY[1] + 4); // gió và lửa cuốn quanh người đang xoay: nửa trước vẽ đè lên người, nửa sau nằm khuất
          for (let i = 0; i < 4; i++) for (const [w, c] of [[6, i % 2 ? LUA[3] : BAC.d], [3, i % 2 ? LUA[1] : '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = al * .9; g.beginPath(); let mo = 0; for (let j = 0; j <= 12; j++) { const q = t * 1.05 + i * 1.6 - j * .2; if (Math.sin(q) >= 0 !== truoc) { mo = 0; continue; } const x = a.x + Math.cos(q) * (27 + i * 2), y = GY - 8 - i * 17 + Math.sin(q) * 7; mo ? g.lineTo(x, y) : g.moveTo(x, y); mo = 1; } g.stroke(); } g.globalAlpha = 1; };
        dieu(a, {
          sau(t) { if (!ok) return; vong(t, false); xoay(t, false); if (kin(t) && v.an === 'hit') { bo.al = v.pose.al ?? 1; v.pose = { ...v.pose, al: 0 }; bo.giau = 1; } }, // địch nằm trong bóng: chỉ ẩn lúc vẽ, trọng tài vẫn thấy địch
          ve(t) { if (bo.giau) { v.pose = { ...v.pose, al: bo.al }; bo.giau = 0; } if (!ok) return;
            if (t <= QUAN) { const n = clamp((t - 8) / 3 | 0, 0, 13), k = uq(t, QUAN - 14, QUAN - 4), Y = GY - (v.alt || 0); for (let i = 0; i < n; i++) { const y = lerp(Y - 8 - i * 7.6, bo.y, k * .3), rx = lerp(38, 23, i / 12); g.strokeStyle = OUT; g.lineWidth = 6; g.beginPath(); g.ellipse(v.x, y, rx, 7, i % 2 ? .3 : -.3, 0, 3.14); g.stroke(); g.strokeStyle = i % 2 ? TO[1] : '#d5deee'; g.lineWidth = 4; g.stroke(); } if (t > 8) { const q = chay(t); thread(v.x, Y - 10 - n * 7, X + Math.cos(q) * 88, GY - 46, 5, 2); } }
            if (kin(t)) { for (let i = V.length - 1; i > 0; i--) { g.globalAlpha = .5 * (1 - i / V.length); disc(V[i][0], V[i][1], bo.r * (1 - i / (V.length + 2)), LUA[Math.min(4, 1 + (i >> 1))]); } g.globalAlpha = 1; const k = uq(t, QUAN - 6, QUAN), nen = t < QUAN + 4 ? 1.22 - .22 * uq(t, QUAN, QUAN + 4) : 1; bongTo(bo.x, bo.y, bo.r * lerp(.5, 1, ease(k)) * nen, bo.q, bo.nong, uq(t, QUAN + 1, GAI)); }
            xoay(t, true);
            vong(t, true); },
          huy() { a.pose = { ...a.pose, al: 1 }; },
          nhip(t) {
            if (t === 1) { whoosh(); lane(a.x, GY - 40, v.x - 60 * a.face, GY - 40, 12, 14); ok = gan(v.x, 330, 230) && Math.abs(v.x - a.x) < 460 && trung(a, 24) && v.hp > 0 && v.an === 'hit' ? 1 : 0; if (!ok) return 1; X = clamp(v.x, 130, W - 130); s = X < W / 2 ? 1 : -1; }
            if (v.hp <= 0 || v.form !== dang0 || v.an === 'lose') { ok = 0; dang(a, { ...STANCE, ...POCK }); return 1; } // địch gục hoặc biến hình giữa chừng: thả ra ngay
            if (!no_) { giu(v); if (v.an === 'hit' && v.t > 7) v.play('hit'); a.hold = 3; } // giữ trong dáng trúng đòn, không cho tỉnh giữa chừng
            if (t <= QUAN) { v.x = lerp(v.x, X, .2); if (v.alt > 0) v.alt = Math.max(0, v.alt - 9); dang(a, { ...runPose(t), al: 0 }); a.x = clamp(X + Math.cos(chay(t)) * 88, 40, W - 40); if (t % 9 === 0) { whoosh(); toBan(); shake = 4 + t / 8; } if (t === QUAN) { bo.x = v.x = X; flash = 7; shake = 14; tieng('sut', X, 1); quake(X, 130); a.x = X - NGANG[0] * s; a.face = s; } if (t > QUAN - 8) smoke(X + rnd(-30, 30), GY - 6, 1); return; }
            if (t < 190) dang(a, { ...phim(KHI, Math.max(60, t)), fix: 1 }); a.face = t >= XOAY[0] && t < XOAY[1] && (t - XOAY[0]) % 6 < 3 ? -s : s; // hai vòng xoay /* fix: lớp ghim bàn chân tính trước khi đặt dáng này, để nó chạy thì chân đang tâng bị kéo xuống đất */ if (t === QUAN + 2) tieng('gai', X, .9); if (t === GAI) shake = 9;
            const T4 = [...CHAM, SUT], i = CHAM.filter(q => t >= q).length;
            if (t <= SUT) { if (i) { const u = (t - T4[i - 1]) / (T4[i] - T4[i - 1]); bo.x = a.x + lerp(NGANG[i - 1], NGANG[i], u) * s; bo.y = lerp(CAO[i - 1], CAO[i], u) - 4 * BAYCAO[i - 1] * u * (1 - u); bo.q += .16 * s; }
              const c = CHAM.indexOf(t); if (c >= 0) { trung(a, 30); bo.nong = (c + 1) / 3; thud(.55 + c * .1); shake = 8 + c * 4; mach(bo.x, bo.y + 26, -1.57, 40 + c * 14, 1, 2); embers(bo.x, bo.y + 30, 10 + c * 6, 1.57, 1.3, 7); if (c === 2) { word('VÀNG!', bo.x, bo.y - 70, 26, '#ffe07a', 34, '#7a2a04'); star(bo); } }
              if (t === SUT) { flash = 10; shake = 26; tieng('sieu', a.x, 1); focus(bo.x, bo.y, 110, 34, 'rgba(255,236,170,.8)', 9); for (let j = 0; j < 3; j++) mach(bo.x + j * 38 * s, bo.y, s > 0 ? 0 : 3.14, 96 - j * 20); embers(bo.x, bo.y, 30, s > 0 ? 0 : 3.14, .8, 13); burn(a.x, a.x + 260 * s, 46, 22, 1); }
              v.x = clamp(bo.x, 30, W - 30); v.alt = clamp(GY - 42 - bo.y, 0, 230); return; }
            if (t <= BUNG) { bo.q += .02 * s; return; } // khựng một nhịp ở mũi chân rồi mới bay
            if (!no_) { // bóng bay ra mép sân
              V.unshift([bo.x, bo.y]); if (V.length > 8) V.pop(); xe = s > 0 ? W - 84 : 84; bo.x += 47 * s; bo.y = lerp(bo.y, GY - 112, .2); bo.q += .6 * s; if ((bo.x - xe) * s >= 0) { bo.x = xe; no_ = t; }
              v.x = clamp(bo.x, 30, W - 30); v.alt = clamp(GY - 42 - bo.y, 0, 230); if (!no_) return;
              thud(1); noVang(xe, bo.y, s); trung(a, 226, { kind: 'launch', kb: 0, tu: xe + 60 * s }); if (v.hp > 0) fling(v, -9 * s); return; }
            return t > no_ + 16; } });
        function star(b) { const x = b.x, y = b.y; add(16, t => { g.globalAlpha = 1 - t / 17; for (let i = 0; i < 12; i++) { const q = i * .5236 + .1, r = 46 + ease(t / 16) * 70; needle(x + Math.cos(q) * r, y + Math.sin(q) * r - t * 6, q, i % 2 ? 26 : 14, 2.6, { m: '#ffe07a', d: '#b26a00' }); } g.globalAlpha = 1; }); }
        function noVang(x, y, s) { // quả bóng nổ: hoa vàng, gai và mảnh tơ toé ngược vào sân
          flash = 13; shake = 34; stop = Math.max(stop, 6); no(x, 1, LUA[1], LUA[2]); tiles(x, 14, 150); quake(x, 260); punch(.08, 18, x, y); toe(x, y, 16, { m: '#ffd75a', d: '#a34a06' }, 210, 26); embers(x, y, 40, s > 0 ? 3.14 : 0, 1.5, 15); burn(x, x - 260 * s, 50, 30, 1); const sd = rnd(0, 9);
          add(24, t => { const k = 1 - (1 - t / 24) ** 3, al = 1 - uq(t, 10, 24); for (const [m, c] of [[1, LUA[3]], [.82, LUA[2]], [.6, LUA[1]], [.36, '#ffffff']]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 28; i++) { const q = i / 28 * 6.283, r = (34 + 128 * k) * m * (i % 2 ? .72 + hash(sd + i) * .16 : 1 + hash(sd + i) * .22); g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } if (t > 8) { const h = uq(t, 8, 24) * 150 * m; g.moveTo(x + h, y); g.arc(x, y, h, 0, 6.284, true); } g.fill('evenodd'); } g.globalAlpha = 1; });
          add(30, t => { g.globalAlpha = 1 - t / 31; for (let i = 0; i < 12; i++) { const q = 1.57 * s + 1.57 + (hash(sd + i) - .5) * 2.6, r = t * (5 + hash(sd + i * 3) * 7), px = x + Math.cos(q) * r, py = y + Math.sin(q) * r + t * t * .16; pxl([[px, py], [px + Math.cos(t * .4 + i) * 16, py + Math.sin(t * .4 + i) * 16]], 3, i % 2 ? TO[1] : '#ffe07a'); } g.globalAlpha = 1; }); }
      } }],
      [22, P(A1, 'j1', 3)]] }
  });

  them(2, {
    /* K+U: đá vào khoảng không, số 7 hiện trên người địch; chừng hai giây sau cú đá mới ập tới chỗ địch đứng, vẫn né hoặc đỡ được */
    ku: { n: 'Cú Đá Đến Muộn', chan(a) { if (!a.muon || !fx.includes(a.muon)) return 0; say('Cú trước còn chưa tới', 40); return 1; }, k: [
      [6, { ...CUOI, torso: 8, tR: 84, kR: -40 }, { fn: a => BOPHIM.treo(a, 18) }],
      [10, CUOI, { fn(a) {
        const f = a.face, v = dm, d = (v.x - a.x) * f, KHOA = 91, TOI = 112, k0 = { ...IDLE, ...CUOI, torso: 8, tR: 84, kR: -40 }, k1 = { ...IDLE, ...CUOI }; whoosh(); kickArc(a, k0, k1, 0); a.pose = k1; const X0 = a.x, A0 = a.alt; add(16, t => ghostAt(a, X0 + 6 * f, A0, f, k1, .5 * (1 - t / 16), 'rgba(255,190,90,.6)'));
        if (d < -40 || d > 470 || v.hp <= 0) return; let X = v.x, Y = v.alt || 0, dl = a.lech || 0; tieng('set', v.x, .5); // dl: địch đứng cao thấp hơn mình bao nhiêu px, khoá cùng lúc với X
        const theoDat = ve => t => { if (t < KHOA) dl = a.lech || 0; g.save(); g.translate(0, dl); ve(t); g.restore(); };
        add(TOI, theoDat(t => { if (t < KHOA) return; const q = uq(t, KHOA, TOI) ** 2, gx = X - lerp(330, 52, q) * f, my = GY - Y - lerp(46, 14, q) - 46; for (let i = 0; i < 4; i++) tri([[gx + 6 * f, my - 26 + i * 6], [gx - (190 - i * 40) * f, my - 44 + i * 11], [gx + 6 * f, my + 26 - i * 6]], [SET[0], '#f07a12', SET[1], SET[2]][i]); for (const o of [-24, 4, 26]) zap(gx - 230 * f, my - 46 + o, gx - 16 * f, my + o * .6, o === 4 ? 4 : 2, t + o, 15); }), () => { }, 1); // đuôi sét sáng nằm sau mọi người: cú đá nổi hẳn khỏi nền mà không che mặt ai
        add(TOI + 14, theoDat(t => { const cho = t < TOI, x = t < KHOA ? v.x : X, y = GY - 74 - (t < KHOA ? v.alt || 0 : Y);
          if (cho) { const k = t < 8 ? 1.7 - .7 * ease(t / 8) : 1, gap = t > KHOA - 26 && t % 6 < 3; seven(x, y - 62, 34 * k, 1, 1, t >> 2, .16); seven(x, y - 62, 34 * k, uq(t, 6, 48), uq(t, 48, KHOA), t >> 1, gap ? .6 : 1); if (t % 9 < 2) shock(x, y - 62, 2, 26, 3); } // số 7 viết dần: viết xong nét chéo là cú đá tới
          if (t >= KHOA) { const u = uq(t, KHOA, TOI), q = u * u, gx = X - lerp(330, 52, q) * f, gy = Y + lerp(46, 14, q), al = cho ? Math.min(1, (t - KHOA + 1) / 4) : 1 - (t - TOI) / 14;
            if (cho && t % 4 < 2) oval(X, GY + 2, 34 - 14 * u, 6, 0, 2, SET[1]);
            for (let i = 2; i > 0; i--) if (cho) danAnh(anhSan('muonmo', f, DIVE, 'rgba(255,150,40,.7)'), gx - i * (12 + 24 * q) * f, gy + i * 4, f, .4 - i * .12);
            danAnh(anhSan('muon', f, DIVE, null, 'rgb(255,226,140)'), gx, gy, f, al); } }), // viền sáng quanh người rõ nét
          t => { if (t === KHOA) { X = v.x; Y = v.alt || 0; tieng('xe', X, .7); } if (t !== TOI || a.hp <= 0 || v.hp <= 0 || over) return; const l = a.landed, an = a.an; tieng('sut', X, .8); shock(X, GY - 66 - Y + dl, 5, 46, 9);
            if (Math.abs(v.x - X) < 54 && Math.abs((v.alt || 0) - Y) < 70 && trung(a, 140, { kind: 'down', kb: 5, tu: X - 30 * f })) { star7(X, GY - 70 - Y + dl, 40); embers(X, GY - 70 - Y + dl, 14, f > 0 ? 0 : 3.14, .9, 9, 2); } if (an !== 'ku') a.landed = l; }); a.muon = fx[fx.length - 1];
      } }],
      [9, { ...AIR, ...HIP_, eye: 1 }]] },

    /* K+I: cuộn tròn như nhím, treo trên một sợi tơ; tàn ảnh sút xuống, tơ giật ngược lên, tàn ảnh thứ hai sút thêm cú nữa */
    ki: { n: 'Cầu Gai Dây Tơ', k: [
      [10, { ...CUON, eye: 1 }, { say: 'Hai chạm.', fn(a) {
        const f = a.face, v = dm, CO = 12, LEN_ = 15, CAO1 = 104, CAO2 = 158; let g1 = 0, g2 = 0, rot = 0, trung1 = 0, P0, P1; const dau = a.pose; const D = [], moc = [a.x + 30 * f, -30]; toBan();
        const tam = () => [a.x, GY - a.alt - 48], G1 = { x: 0, alt: 0, t: 0 }, G2 = { x: 0, alt: 0, t: 0 };
        const SUT0 = { ...HIP_, air: 1, torso: 16, tR: -20, kR: -92, tL: 24, kL: -34, eye: 1 }, SUT1 = { ...HIP_, air: 1, torso: -8, tR: 58, kR: 46, tL: 20, kL: -58, eye: 1 }; // tàn ảnh: vung chân ra sau rồi sút chúi xuống
        const anh = (G, t, vung) => { const q = t - G.t; if (q > 16) return; danAnh(anhSan('sut' + Math.max(0, q), f, q < 0 ? SUT0 : phim([[0, SUT0], [3, SUT1], [16, { ...SUT1, tR: 84, kR: 78 }]], q), 'rgba(255,206,110,.2)'), G.x, G.alt, f, q < 0 ? uq(q, -vung, -2) * .9 : .95 * (1 - uq(q, 6, 16))); };
        dieu(a, {
          sau(t) { const [x, y] = tam(); thread(lerp(moc[0], x, .3), moc[1], x, y, g1 && !g2 && t < g1 + 5 ? 0 : 3, 3); D.forEach(([u, w, q], i) => { g.globalAlpha = .4 * (i + 1) / D.length; gai(u, w, q, f, .8); }); g.globalAlpha = 1; gai(x, y, rot, f, ease(uq(t, 2, CO)) * 1.05 + .02, t % 6 < 2 && g1 ? { m: SET[1], d: SET[0] } : NGA); if (t % 3 < 2) shock(x, y, 1, 56, 2); },
          ve(t) { anh(G1, t, 8); if (g1) anh(G2, t, 10); },
          nhip(t) {
            if (t === 1) { G1.x = a.x - 34 * f; G1.t = CO; G1.alt = CAO1 + 26; }
            if (t <= CO) { len(a, CAO1); G1.x = a.x - 34 * f; G1.alt = a.alt + 24; rot = ease(t / CO) * 60; dang(a, mix({ ...IDLE, ...dau }, { ...IDLE, ...cuon(rot), eye: 1 }, ease(Math.min(1, t / 7)))); if (t === CO) { P0 = [a.x, a.alt]; P1 = [clamp(clamp((v.x - a.x) * f - 14, 20, 270) * f + a.x, 60, W - 60), clamp((v.alt || 0) - 6, 0, 120)]; thud(.6); shake = 9; mach(a.x, GY - a.alt - 48, Math.atan2(P0[1] - P1[1], P1[0] - P0[0]), 52, 2, 2); behind(() => star7(G1.x, GY - G1.alt - 54, 52)); } return; }
            const ghi = () => { D.push([...tam(), rot]); if (D.length > 4) D.shift(); };
            if (!g1) { const n = clamp(Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) / 30, 4, 10), u = Math.min(1, (t - CO) / n); ghi(); rot += 40; a.x = lerp(P0[0], P1[0], u); dat(a, lerp(P0[1], P1[1], u)); dang(a, { ...cuon(rot % 360), eye: 1 }); if (u < 1) return;
              g1 = t; thud(.8); const [x, y] = tam(); if (gan(a.x, 96, 170)) { trung1 = trung(a, 100) && v.an === 'hit' ? 1 : 0; shake = 14; } shock(x, y, 8, 80, 12); toe(x, y, 9, NGA, 70, 14); quake(a.x, 130, 2); dust(a.x, GY, 10, 0, 8); P0 = [a.x, a.alt]; G2.t = t + LEN_ + 3; G2.x = 0; tieng('to', a.x, 1); D.length = 0; return; }
            const q = t - g1; if (trung1 && !g2 && v.hp > 0) giu(v); // cú đầu trúng thật thì địch còn choáng tới cú sau; đỡ được thì không
            if (q <= LEN_ + 3) { const u = 1 - (1 - Math.min(1, q / LEN_)) ** 2.4; ghi(); rot -= 26; a.x = lerp(P0[0], clamp(v.x - 26 * f, 60, W - 60), u); dat(a, lerp(P0[1], CAO2, u)); dang(a, { ...cuon(((rot % 360) + 360) % 360), eye: 1 }); G2.x = a.x - 26 * f; G2.alt = a.alt + 30;
              if (q === LEN_ + 3) { P1 = [clamp(v.x, 60, W - 60), 0]; P0 = [a.x, a.alt]; thud(.8); shake = 12; flash = 4; behind(() => star7(G2.x, GY - G2.alt - 54, 60)); mach(a.x, GY - a.alt - 60, 1.57, 70, 2, 3); D.length = 0; } return; }
            const u = Math.min(1, (q - LEN_ - 3) / 5); ghi(); rot += 48; a.x = lerp(P0[0], P1[0], u); dat(a, lerp(P0[1], P1[1], u)); dang(a, { ...cuon(((rot % 360) + 360) % 360), eye: 1 }); if (u < 1) return; g2 = t; a.alt = a.vy = 0; return 1; } });
      } }],
      [8, { ...SPIDER, snap: 1, eye: 1 }, { fn(a) { // cú sút thứ hai: cầu gai nện xuống, mạng tơ nứt ra sàn
        const x = a.x, f = a.face; a.alt = a.vy = 0; a.pose = { ...IDLE, ...SPIDER, eye: 1 }; thud(1); no(x, 1, SET[1], SET[0]); flash = 7; shake = Math.max(shake, 24); quake(x, 230, 2); tiles(x, 14, 150); shock(x, GY - 30, 10, 130, 14); toe(x, GY - 34, 14, NGA, 150, 22); behind(() => add(26, t => { g.globalAlpha = 1 - t / 27; g.save(); g.translate(x, GY + 2); g.scale(1, .26); mesh(0, 0, 170 * ease(Math.min(1, t / 7)), 14, 5, 1, TO[1], 3); g.restore(); g.globalAlpha = 1; }));
        if (gan(x, 150, 180)) { trung(a, 164, { kind: 'launch', kb: 7, tu: x - 10 * f }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || f)); } } }],
      [16, { ...SPIDER, eye: 1 }]] }
  });
}
