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

  /* tàn ảnh dạng 2 vẽ sẵn một lần rồi dán lại: vẽ thẳng bằng ghostAt thì mỗi khung ghép lại cả người, mấy lớp chồng nhau là rớt khung */
  const KHO = new Map(), anhSan = (ma, f, pose, tint, vien) => { const k = ma + (f < 0 ? 'T' : 'P'); if (KHO.has(k)) return KHO.get(k);
    const c = document.createElement('canvas'); c.width = BW; c.height = BH; const x = c.getContext('2d'), P_ = { ...IDLE, ...pose, ...(f < 0 ? { mir: 1 } : 0) }; let s; // vien: màu viền sáng quanh người
    if (vien) { s = pixelBody({ ...P_ }, 2, vien, 0); for (const [i, j] of [[-3, 0], [3, 0], [0, 3], [0, -3]]) x.drawImage(s, i, j); } s = pixelBody({ ...P_ }, 2, tint, tint ? 0 : 1); x.drawImage(s, 0, 0); c.lift = s.lift; KHO.set(k, c); return c; };
  const danAnh = (c, x, alt, f, al) => { if (al <= .02) return; g.save(); g.globalAlpha = al; g.imageSmoothingEnabled = false; g.translate(Math.round(x), GY - Math.round(alt) - c.lift); g.scale(f, 1); g.drawImage(c, -SX, -SY); g.restore(); };

  /* ---------- số 7 bằng lửa của Ký Tên Bằng Chân: ba nét A→B, B→C, D→E quanh điểm X. k: mỗi nét đã viết tới đâu; gai: gai mọc dài cỡ nào ---------- */
  const NET7 = [[[-98, -222], [94, -222]], [[94, -222], [-36, -44]], [[100, -130], [-150, -130]]], VE7 = [NET7[0], NET7[1], [[92, -130], [-50, -130]]]; // NET7: đường người bay; VE7: nét vẽ
  const so7 = (X, k, t, { al = 1, gai: G = 0, trang = 0 } = {}) => { const S = VE7.map(([[x0, y0], [x1, y1]], i) => { const u = k[i], L = Math.hypot(x1 - x0, y1 - y0), d = [(x1 - x0) / L, (y1 - y0) / L]; return { x: X + x0, y: GY + y0, X: X + lerp(x0, x1, u), Y: GY + lerp(y0, y1, u), d, L: L * u, u }; }).filter(q => q.u > .01);
    g.globalAlpha = al; if (G > 0) for (const q of S) for (let j = 8, i = 0; j < q.L; j += 15, i++) for (const c of [-1, 1]) needle(q.x + q.d[0] * j - q.d[1] * 9 * c, q.y + q.d[1] * j + q.d[0] * 9 * c, Math.atan2(q.d[0] * c, -q.d[1] * c) + (hash(i * 3 + c) - .5) * .5, (20 + hash(i + c * 7) * 16) * G, 3.2, trang ? { m: '#ffffff', d: '#ffe07a' } : NGA);
    for (const [w, c] of trang ? [[15, LUA[2]], [11, '#ffffff']] : [[15, OUT], [13, LUA[4]], [10, LUA[3]], [6, LUA[1]], [2.5, '#ffffff']]) for (const q of S) { const n = [-q.d[1], q.d[0]], r = w * (1 + .1 * Math.sin(t * .9 + w)), e = r * .55; // nét cọ: đầu mảnh, cuối đậm
      tri([[q.x + n[0] * e, q.y + n[1] * e], [q.X + n[0] * r, q.Y + n[1] * r], [q.X + q.d[0] * r * .9, q.Y + q.d[1] * r * .9], [q.X - n[0] * r, q.Y - n[1] * r], [q.x - n[0] * e, q.y - n[1] * e]], c); }
    if (!trang) for (const q of S) for (let j = 4, i = 0; j < q.L; j += 19, i++) tongue(q.x + q.d[0] * j, q.y + q.d[1] * j - 3, 15 + hash(i + (t >> 2)) * 17, 6, t * .7 + i * 2);
    g.globalAlpha = 1; };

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
      [9, DAP, { fn(a) { const f = a.face, [x, y] = footAt(DAP, a.x, a.alt, f).foot; a.vy = 3.6; thud(.7); if (gan(x, 70, 260) && Math.abs((dm.alt || 0) + 62 - a.alt) < 90 && trungO(a, 138, { kind: 'down', kb: 5, tu: a.x - 20 * f }, x, y, f > 0 ? .5 : 2.64)) { shake = 8; stop = Math.max(stop, 3); }
        BOPHIM.bung(x, y, 84, [LUA[1], LUA[2]], 'lua', { air: y < GY - 50 }); embers(x, y, 24, f > 0 ? .3 : 2.84, 1.1, 8); add(13, t => { const k = 1 - t / 13; for (let i = 0; i < 9; i++) { const q = i * .698, l = 10 + t * 3.4; tongue(x + Math.cos(q) * l, y + Math.sin(q) * l * .8, 26 * k, 8 * k + 1, t + i * 3); } if (t < 5) disc(x, y, 11 - t * 2, LUA[t < 3 ? 0 : 1]); }); } }], // ngòi cháy tới nơi: nổ một chùm lửa ở mũi chân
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

    /* W+I: chạy vòng quanh nhanh tới thành lốc, cuốn địch lên trời; rồi đá địch bay dọc hai nét của số 7 khổng lồ, cú cuối gạch nét giữa: con số mọc gai rồi nổ sau lưng */
    vi: { n: 'Ký Tên Bằng Chân', k: [
      [20, P(A1, 'sj', 0), { dark: 205, say: 'Xin chữ ký hả?', fn() { ten('KÝ TÊN BẰNG CHÂN', '#fff3c0', '#b5260c'); } }],
      [10, { ...LOW, ...POCK, torso: 12 }, { fn(a) {
        const v = dm, LOC = 46, NGANG = 62, HET1 = 74, CHEO = 87, HET2 = 97, VE_DAT = 109, GACH = 130, HET3 = 140, DAP_DAT = 152, BUM = 162, dang0 = v.form; let ok = 0, X = v.x, no_ = 0, P0 = [0, 0], P1 = [0, 0], r0 = 0, cham = 0; const ta = { rot: 0, x: 0, y: 0 }, k7 = [0, 0, 0];
        const K1 = { ...POCK, air: 1, torso: -24, head: 4, tR: 97, kR: 93, tL: 44, kL: -66, snap: 1 }, K2 = { ...POCK, air: 1, torso: -30, head: 12, tR: 42, kR: 38, tL: 82, kL: -34, snap: 1 }, K3 = { ...POCK, air: 1, torso: -56, head: 18, tR: 95, kR: 92, tL: 52, kL: -58, snap: 1 }; // đá ngang, đạp chéo xuống, phóng người đá thẳng
        const VUNG = leg(-26, -96, 14, 0, { tL: 14, kL: -16 }), HA = { ...LOW, ...POCK, torso: 12, head: -8 }, DUNG = { ...STANCE, ...POCK, torso: -4, head: -4 };
        const chan = (p, x, y, f) => { const F = footAt({ ...IDLE, ...p }, 0, 0, f).foot; return [x - F[0], F[1] - y]; }, dung = ([x, alt]) => { a.x = clamp(x, 16, W - 16); dat(a, alt); }, net = (i, k) => [X + lerp(NET7[i][0][0], NET7[i][1][0], k), GY + lerp(NET7[i][0][1], NET7[i][1][1], k)]; // chan: đứng đâu thì mũi chân tới đúng (x, y)
        const dich = (x, y, rot) => { v.x = clamp(x, 30, W - 30); v.alt = clamp(GY - 50 - y, 0, 230); if (rot !== undefined) ta.rot = rot; }, kin = t => ok && t > 8 && !no_;
        const chay = t => { const u = t - 6; return u * .3 + u * u * .011; }, leo = t => 172 * ease(uq(t, 18, LOC)); // góc chạy càng lúc càng nhanh; chạy xoắn ốc lên lưng lốc
        const loc = (t, truoc) => { if (t < 3 || t > HET1 + 6) return; const cao = ease(uq(t, 8, LOC - 4)), al = 1 - uq(t, NGANG, HET1 + 6), nhanh = uq(t, 14, 40), n = 12, R_ = i => 34 + i * (3 + 5 * cao), lac = i => Math.sin(t * .17 + i * .5) * (2 + i * 1.1) * cao, Y_ = i => GY - 8 - i * (6 + 15 * cao);
          if (!truoc) { g.globalAlpha = al * .2 * nhanh; tri([...Array.from({ length: n }, (_, i) => [X + lac(i) - R_(i), Y_(i)]), ...Array.from({ length: n }, (_, i) => [X + lac(n - 1 - i) + R_(n - 1 - i), Y_(n - 1 - i)])], BAC.m); }
          for (let i = 0; i < n; i++) { const y = Y_(i), q0 = chay(t) + i * 1.3, L_ = .5 + nhanh * 2.2; for (const [w, c] of [[8, i % 3 ? LUA[3] : BAC.d], [5, i % 3 ? LUA[2] : BAC.m], [2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * (.4 + nhanh * .6); g.globalAlpha = al * (.3 + .55 * nhanh); g.beginPath(); let mo = 0; for (let j = 0; j <= 14; j++) { const q = q0 - L_ * j / 14; if (Math.sin(q) >= 0 !== truoc) { mo = 0; continue; } const px = X + lac(i) + Math.cos(q) * R_(i), py = y + Math.sin(q) * (9 + i * .9); mo ? g.lineTo(px, py) : g.moveTo(px, py); mo = 1; } g.stroke(); } }
          g.globalAlpha = al * nhanh; for (let i = 0; i < 14; i++) { const u = (hash(i) + t * .021) % 1, j = u * (n - 1), q = t * .42 + i * 2.1; if (Math.sin(q) >= 0 === truoc) slab(X + lac(j) + Math.cos(q) * (R_(j) + 8), Y_(j) + Math.sin(q) * 12, 4 + i % 3 * 2, i % 2 ? '#57505c' : LUA[2]); } // gạch vụn, than hồng bị cuốn theo
          if (t <= LOC) for (let i = 3; i >= 0; i--) { const q = chay(t) - i * (.3 + nhanh * .35), z = Math.sin(q), h = leo(t - i); if (z >= 0 !== truoc) continue; g.globalAlpha = 1; ghostAt(a, X + Math.cos(q) * (84 + h * .16), h - z * 9, -z > 0 ? 1 : -1, { ...runPose(t * 2.4 + i), torso: 24 }, i ? .4 - i * .09 : 1 - nhanh * .5, i ? 'rgba(255,140,50,.6)' : null); } g.globalAlpha = 1; };
        const theoDat = ve => { g.save(); g.translate(0, a.lech || 0); ve(); g.restore(); }; // lốc, con số và địch neo theo bậc đất chỗ địch đứng (a.lech do dau/arena.js tính)
        dieu(a, {
          sau(t) { if (!ok) return; theoDat(() => { loc(t, false); if (t >= NGANG && !no_) so7(X, k7, t, { gai: ease(uq(t, HET3, BUM - 6)), trang: t > BUM - 4 && t % 2 }); }); if (t >= GACH && t <= HET3) { const F = footAt(a.pose, a.x, a.alt, a.face).foot; for (const [w, l, c] of [[30, 230, LUA[4]], [22, 190, LUA[3]], [14, 150, LUA[1]], [7, 110, '#ffffff']]) tri([[F[0] - 20, F[1]], [F[0] + 12, F[1] - w], [F[0] + l, F[1] + (t % 2 ? 6 : -6)], [F[0] + 12, F[1] + w]], c); } // mũi lửa nằm sau người, vẫn thấy rõ cái chân đang đá
            if (kin(t) && v.an === 'hit') { ta.al = v.pose.al ?? 1; v.pose = { ...v.pose, al: 0 }; ta.giau = 1; } }, // địch đang xoay giữa trời: ẩn lúc vẽ thường rồi vẽ lại theo góc xoay, trọng tài vẫn thấy địch
          ve(t) { if (ta.giau) { v.pose = { ...v.pose, al: ta.al }; ta.giau = 0; if (ok && ta.al > .05) { const y = GY - 50 - (v.alt || 0); g.save(); g.translate(v.x, y + (a.lech || 0)); g.rotate(ta.rot * R); g.translate(-v.x, -y); (v.drawHere || v.draw).call(v); g.restore(); g.imageSmoothingEnabled = false; } } if (!ok) return;
            theoDat(() => loc(t, true));
            if (t > LOC + 2 && t < NGANG) { const [hx, hy] = tay(a, 'B'), k = ease(uq(t, LOC + 2, LOC + 7)), y = GY - 50 - v.alt + (a.lech || 0); thread(hx, hy, lerp(hx, v.x, k), lerp(hy, y, k), 8 * (1 - k), 2); if (k >= 1) mesh(v.x, y, 15, 8, 2); }
            if (t > HET1 && t < CHEO) gai(a.x, GY - a.alt - 48, (t - HET1) * 30, a.face, .9);
            if (t > VE_DAT && t < GACH) { const F = footAt(a.pose, a.x, a.alt, a.face).foot, k = uq(t, VE_DAT, GACH - 4); for (let i = 0; i < 5; i++) tongue(F[0] + (i - 2) * 6, F[1] + 5, (16 + hash(i + t) * 22) * (.4 + k), 6, t + i * 2); } }, // gót chân nung nóng dần
          huy() { a.pose = { ...a.pose, al: 1 }; },
          nhip(t) {
            if (t === 1) { whoosh(); lane(a.x, GY - 40, v.x - 60 * a.face, GY - 40, 12, 14); ok = gan(v.x, 330, 230) && Math.abs(v.x - a.x) < 460 && trung(a, 24) && v.hp > 0 && v.an === 'hit' ? 1 : 0; if (!ok) return 1; X = clamp(v.x, 205, W - 205); }
            if (v.hp <= 0 || v.form !== dang0 || v.an === 'lose') { if (no_) return t > no_ + 18; ok = 0; a.alt = a.vy = 0; dang(a, { ...STANCE, ...POCK }); return 1; } // địch gục hoặc biến hình giữa chừng: thả ra ngay
            if (!no_) { giu(v); if (v.an === 'hit' && v.t > 7) v.play('hit'); a.hold = 3; } // giữ trong dáng trúng đòn, không cho tỉnh giữa chừng
            if (t <= LOC) { const u = uq(t, 12, LOC); dich(lerp(v.x, X + Math.cos(chay(t) * .5) * 52 * u, .25), GY - 50 - 172 * ease(u), ta.rot + 15 * u); dang(a, { ...runPose(t), al: 0 }); a.x = clamp(X + Math.cos(chay(t)) * 88, 40, W - 40); if (t % 9 === 0) { whoosh(); shake = 4 + t / 7; } if (t < 40 && t % 2) smoke(X + rnd(-50, 50), GY - 6, 1);
              if (t === LOC) { a.face = 1; dung([X - 168, 150]); dang(a, BANTO); toBan(); flash = 4; r0 = ta.rot % 360; P0 = [v.x, GY - 50 - v.alt]; P1 = [a.x, a.alt]; } return; }
            if (t < NGANG) { const k = ease(uq(t, LOC, NGANG - 2)), A = net(0, 0), T_ = chan(K1, A[0] - 22, A[1] + 8, 1), u = uq(t, NGANG - 7, NGANG) ** 2; dich(lerp(P0[0], A[0], k), lerp(P0[1], A[1], k), lerp(r0, 360, k)); a.face = 1; dung([lerp(P1[0], T_[0], u), lerp(P1[1], T_[1], u)]); dang(a, t < NGANG - 6 ? BANTO : mix({ ...IDLE, ...BANTO }, { ...IDLE, ...K1 }, uq(t, NGANG - 7, NGANG - 1))); return; } // phóng tơ dính địch, đu tới
            if (t <= HET1) { const k = ease(uq(t, NGANG, HET1)), [x, y] = net(0, k); if (t === NGANG) cu(x, y, 0, 0); k7[0] = k; dich(x, y, 14 + 62 * k); a.face = 1; dung(chan(K1, x - 22, y + 8, 1)); dang(a, K1); if (t === HET1) P0 = [a.x, a.alt]; return; } // nét ngang
            if (t < CHEO) { const u = uq(t, HET1, CHEO), [x, y] = net(0, 1), T_ = chan(K2, x + 14, y - 22, -1); a.face = t < CHEO - 5 ? 1 : -1; dich(x, y - Math.sin(u * 3.14) * 9, lerp(76, 205, u)); dung([lerp(P0[0], T_[0], u), lerp(P0[1], T_[1], u) + Math.sin(u * 3.14) * 34]); dang(a, t < CHEO - 3 ? cuon((t - HET1) * 30 % 360) : K2); if (t === HET1 + 1) whoosh(); return; } // cuộn tròn như nhím, lộn qua đầu địch
            if (t <= HET2) { const k = uq(t, CHEO, HET2) ** 1.4, [x, y] = net(1, k); if (t === CHEO) cu(x, y, 1, 2.15); k7[1] = k; dich(x, y, 205 - 25 * k); a.face = -1; dung(chan(K2, x + 14, y - 22, -1)); dang(a, K2); // nét chéo: đạp cắm xuống đất
              if (t === HET2) { P0 = [a.x, a.alt]; thud(1); no(x, .8, LUA[1], LUA[2]); quake(x, 190); tiles(x, 9, 110); shake = 22; stop = Math.max(stop, 3); } return; }
            if (t < GACH) { const u = ease(uq(t, HET2, GACH - 6)), C = net(1, 1), M = net(2, .3); dich(lerp(C[0], M[0], u), lerp(C[1], M[1], u) - Math.sin(u * 3.14) * 22, lerp(180, 450, u)); // địch nảy lên, lơ lửng đúng chỗ nét giữa
              const w = uq(t, HET2, VE_DAT); a.face = -1; if (w < 1) { dung([lerp(P0[0], X + 138, w), lerp(P0[1], 0, w) + Math.sin(w * 3.14) * 40]); dang(a, { ...AIR, ...POCK }); } else { a.x = X + 138; a.alt = a.vy = 0; dang(a, { ...mix({ ...IDLE, ...HA }, { ...IDLE, ...VUNG }, ease(uq(t, VE_DAT + 6, GACH - 4))), fix: 1 }); }
              if (t === VE_DAT) { dust(a.x, GY, 8, 0, 7); thud(.5); } if (t === GACH - 12) focus(M[0], M[1], 96, 36, 'rgba(255,214,140,.7)', 12); if (t > VE_DAT && t % 4 === 0) shake = 3; if (t === GACH - 1) P0 = [a.x, 0]; return; }
            if (t <= HET3) { const k = uq(t, GACH, HET3), [x, y] = net(2, k), M = net(2, .3); if (t === GACH) { whoosh(); tieng('sieu', a.x, 1); mach(x, y, 3.14, 90); burn(X - 60, X + 130, 30, 14, 1); } a.face = -1; dung(chan(K3, x, y, -1)); dang(a, K3); k7[2] = clamp((k * 250 - 8) / 142, 0, 1); dich(M[0], M[1], 90); if (!cham && x <= M[0] + 12) { cham = 1; cu(M[0], M[1], 2, 3.14); } if (t === HET3) P0 = [a.x, a.alt]; return; } // nét gạch giữa: xuyên qua người địch
            if (!no_ && t < BUM) { const w = uq(t, HET3, DAP_DAT), M = net(2, .3); dich(M[0] + (t % 2 ? 2 : -2), M[1], 90); a.face = -1; if (w < 1) { dung([lerp(P0[0], X - 158, w), lerp(P0[1], 0, w * w)]); dang(a, w < .75 ? { ...AIR, ...POCK } : HA); } else { a.x = clamp(X - 158, 16, W - 16); a.alt = a.vy = 0; dang(a, { ...mix({ ...IDLE, ...HA }, { ...IDLE, ...DUNG }, ease(uq(t, DAP_DAT, BUM - 3))), fix: 1 }); } if (t === DAP_DAT) { dust(a.x, GY, 8, 0, 7); tieng('gai', X, 1); shake = 8; } return; } // đáp xuống, đút tay túi, quay lưng lại con số đang mọc gai
            a.x = clamp(X - 158, 16, W - 16); a.alt = a.vy = 0; dang(a, { ...DUNG, fix: 1 });
            if (!no_) { no_ = t; thud(1); no7(X, a.lech || 0); trung(a, 226, { kind: 'launch', kb: 0, tu: v.x - 60 }); if (v.hp > 0) fling(v, 8); return; }
            return t > no_ + 18; } });
        function cu(x, y, i, k) { // một cú đá vào người địch: i là nét thứ mấy
          trungO(a, 30, {}, x, y, k); thud(.6 + i * .15); shake = 10 + i * 5; flash = i > 1 ? 7 : 3; stop = Math.max(stop, 2 + i); mach(x, y, k, 58 + i * 20, 1, 2 + (i > 1)); embers(x, y, 14 + i * 8, k, 1, 9); toe(x, y, 7 + i * 3, NGA, 70 + i * 25, 14); }
        function no7(X, dl) { // cả con số nổ: chớp trắng, từng đoạn nét phụt lửa, gai bắn ra
          flash = 13; shake = 34; stop = Math.max(stop, 6); no(X, 1, LUA[1], LUA[2]); tiles(X, 14, 170); quake(X, 280); punch(.08, 18, X, GY - 130); tieng('sieu', X, .8); burn(X - 150, X + 150, 46, 28, 1); const sd = rnd(0, 9), D = VE7.flatMap(([[x0, y0], [x1, y1]], j) => Array.from({ length: j > 1 ? 3 : 5 }, (_, i) => [X + lerp(x0, x1, (i + .5) / (j > 1 ? 3 : 5)), GY + dl + lerp(y0, y1, (i + .5) / (j > 1 ? 3 : 5)), hash(sd + j * 7 + i) * 5 | 0]));
          add(26, t => { for (const [x, y, d] of D) { const q = t - d; if (q < 0 || q > 20) continue; const k = 1 - (1 - q / 20) ** 3, al = 1 - uq(q, 8, 20); for (const [m, c] of [[1, LUA[3]], [.78, LUA[2]], [.52, LUA[1]], [.28, '#ffffff']]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 18; i++) { const z = i / 18 * 6.283, r = (14 + 46 * k) * m * (i % 2 ? .62 + hash(sd + i + x) * .16 : 1 + hash(sd + i + y) * .3); g.lineTo(x + Math.cos(z) * r, y + Math.sin(z) * r); } if (q > 7) { const h = uq(q, 7, 20) * 58 * m; g.moveTo(x + h, y); g.arc(x, y, h, 0, 6.284, true); } g.fill('evenodd'); } } g.globalAlpha = 1; });
          add(30, t => { g.save(); g.translate(0, dl); so7(X, [1, 1, 1], t, { al: 1 - uq(t, 3, 30), trang: 1 }); g.restore(); }, () => { }, 1); for (const [x, y] of D) toe(x, y, 4, NGA, 120, 22); embers(X, GY - 130, 34, -1.57, 3, 13); }
      } }],
      [18, { ...STANCE, ...POCK, torso: -4, head: -4 }]] }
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
            if (Math.abs(v.x - X) < 54 && Math.abs((v.alt || 0) - Y) < 70 && trung(a, 154, { kind: 'down', kb: 5, tu: X - 30 * f })) { star7(X, GY - 70 - Y + dl, 40); embers(X, GY - 70 - Y + dl, 14, f > 0 ? 0 : 3.14, .9, 9, 2); } if (an !== 'ku') a.landed = l; }); a.muon = fx[fx.length - 1];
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
