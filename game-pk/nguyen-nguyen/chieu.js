/* Chiêu của Nguyên Nguyễn: phần vẽ, đạn bay, tốc biến của các chiêu trong moves.js (suKien), và các chiêu W+I, S+I, K+U, K+I. Khung chung: shared/bo-phim.js
 * Dạng 1: nước trong, không viền (dong, luoiKhi, splash ở nuoc.js). Dạng 2: nét cắt sắc ba tông đen, đỏ, trắng (nguyet), không nhoè. */
{
  const { P, them, trung, nguc, gan, treo, lao, giu, ten } = BOPHIM, no0 = BOPHIM.no, bay = BOPHIM.dan; BOPHIM.hs = [1.6, 1.42];
  const day = (Pt, w, C) => dong(Pt, w, C, g.globalAlpha);
  const no = (x, k) => { shake = Math.max(shake, 8 + 10 * k); punch(.03 + .03 * k, 10, x, GY - 40); dust(x, GY, 5 + 8 * k | 0, 0, 6); }; // chạm đất dạng 1: chỉ bụi và rung, không gai
  // cột nước: thân mờ thuôn lên, một vệt sáng giữa, bọt li ti
  const cot = (x, h, w, t) => { if (h < 6) return; const Q = Array.from({ length: 12 }, (_, i) => [x + Math.sin(i * .5 + t * .45) * 1.8 * i / 11, GY + 2 - i / 11 * h]); dong(Q, u => w * (1 - u ** 1.6 * .86) * (.93 + .07 * Math.sin(u * 9 + t * .6)) + .6, AQUA, 1); g.fillStyle = AQUA.w; g.globalAlpha = .7; for (let i = 0; i < 7; i++) { const q = (t * .035 + i * .143) % 1; cell(x + Math.sin(i * 2.6 + t * .1) * w * .7 * (1 - q), GY - q * h, i % 2 ? 2 : 3, AQUA.w); } g.globalAlpha = 1; };
  const phun = (x, n, C, h = 5) => drops(x, GY - 10, n, C, 0, -1.4, h, 30);
  const f_ = a => Math.sign(foeOf(a).x - a.x) || a.face;
  const tanNuoc = a => { const x = a.x, y = GY - 76 - a.alt; if (a.form === 1) { splash(x, y, 46, AQUA, 10); afterImage(a, 12, ghostTint(a), .5); waterSfx(1.3); } else { darkSmoke(x, y, 8, .4, 11); afterImage(a, 14, ghostTint(a), .6); whoosh(); } };
  // đạn bay của mình còn ở giữa hai người thì chém nát đạn thường bay ngược lại (a.luoi, HOOKS.parry)
  const chan = (a, x0, vx, n) => { const tg = foeOf(a); add(n, () => { }, t => { if ((tg.x - x0 - vx * t) * vx > 0) a.luoi = 8; }); };
  const danhXa = (a, d, o) => /^(down|dash)$/.test(dm.an) ? 0 : trung(a, d, o);

  function suKien(a, e) {
    const tg = foeOf(a), f = a.face;
    if (e.khung) BOPHIM.trong('i', () => impactFrame(tg.x, GY - 70, f > 0 ? e.khung : 180 - e.khung)); // khung đen, trắng, đỏ của nhát bổ sập
    if (e.tan) tanNuoc(a);
    if (e.hu) { const n = e.hu, un = a.an; tanNuoc(a); add(n, t => { if (a.an !== un) return; if (a.form === 2) { for (let i = 0; i < 5; i++) { const q = (t * 3 + i * 26) % 130; g.globalAlpha = .7 * (1 - q / 130); cell(a.x + Math.sin(i * 2.1 + t * .2) * 34, GY - q, 4, i % 2 ? RED : BK); } g.globalAlpha = 1; return; }
      const k = Math.min(1, t / 5, (n - t) / 4); for (let s = 0; s < 2; s++) dong(Array.from({ length: 15 }, (_, i) => { const q = t * .22 + s * 3.14 + i * .2; return [a.x + Math.cos(q) * 40, GY - 26 - i * 7.5 + Math.sin(q) * 7]; }), u => 6 * k * Math.sin(Math.PI * u) + .2, AQUA, .9 * k); for (let i = 0; i < 6; i++) { const q = (t * .03 + i * .167) % 1; g.globalAlpha = .7 * (1 - q) * k; cell(a.x + Math.sin(i * 2.3) * 32, GY - 14 - q * 130, 3, AQUA.w); } g.globalAlpha = 1; }); }
    if (e.sauLung) { const s = f_(a), d = Math.abs(tg.x - a.x); if (d <= e.sauLung) { const sau = tg.x + 62 * s, ho = sau < 70 || sau > W - 70; dich(a, ho ? tg.x - 62 * s : sau, ho ? s : -s); } else dich(a, a.x + e.sauLung * s, s); tanNuoc(a); } // địch dựa tường thì hiện ra trước mặt
    if (e.satMat) { const s = f_(a); dich(a, tg.x - 66 * s, s); a.alt = a.vy = 0; tanNuoc(a); bubble(a.x, GY - 156, 'PHẢN KÍCH', AQUA.w); }
    if (e.song) { const y = GY - 74; waterSfx(1.3); whoosh(); bay(a, { x: a.x + 40 * f, y, vx: 17 * f, r: 22, life: 44, ve(x, y, t) { luoiKhi(x - 20 * f, y, 34, 44, 0, f, 8, Math.min(1, (45 - t) / 10)); }, trung(x, y) { if (danhXa(a, 38, { kb: 3 })) splash(x, y, 40, AQUA, 6); } }); }
    if (e.chuX) { chan(a, a.x + 44 * f, 25 * f, 48); waterSfx(1.5); swingSfx(1.6); for (const s of [-1, 1]) stroke(a, [14, -84, 62, 40, s * 34, -90 * s, 40 * s, 10]);
      bay(a, { x: a.x + 44 * f, y: GY - 80, vx: 25 * f, vy: -1.5, r: 38, life: 48, xuyen: 1, ve(x, y, t) { const al = Math.min(1, (49 - t) / 10); for (const s of [-1, 1]) luoiKhi(x - 14 * f, y, 16, 76, s * .72, f, 8.5, al); }, trung(x, y) { if (danhXa(a, 78, { kb: 6 })) splash(x, y, 62, AQUA, 12); } }); }
    if (e.songDo) { const big = e.songDo === 3, y = GY - (big ? 44 : 72), k0 = [0, .15, -.5, .1][e.songDo] * f; bay(a, { x: a.x + 70 * f, y, vx: (big ? 15 : 17) * f, r: big ? 34 : 28, life: big ? 20 : 15, ve(x, y, t) { nguyet(x - 46 * f, y, big ? 66 : 54, f > 0 ? k0 : Math.PI + k0, Math.min(1, ((big ? 21 : 16) - t) / 5)); }, trung(x, y) { if (Math.abs(tg.x - a.x) > 200 && danhXa(a, big ? 44 : 30, { kb: 4 })) embers(x, y, 8, f); } }); }
    if (e.xeTroi) { chan(a, a.x + 60 * f, 17 * f, 62); heavySfx(1.1); shake = 8; bay(a, { x: a.x + 60 * f, y: GY - 84, vx: 17 * f, r: 58, dai: 5, life: 62, xuyen: 1, ve(x, y, t, q, D) { D.forEach(([u, v], j) => j % 2 && nguyet(u - 80 * f, v, 96, f > 0 ? 0 : Math.PI, .25)); nguyet(x - 80 * f, y, 104, f > 0 ? 0 : Math.PI); if (t % 2) line(x - 40 * f, GY - 1, x + 20 * f, GY - 1, 3, RED); }, trung(x, y) { if (danhXa(a, 104, { kb: 13 })) { cutMark(x, y, 80, 90); embers(x, y, 12, f); } } }); }
    if (e.chop) { const x0 = a.x, x1 = tg.x, y0 = GY - 60 - a.alt, y1 = GY - 76 - (tg.alt || 0), n = 7, M = Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), lerp(y0, y1, i / n) + (i % n ? rnd(-26, 26) : 0)]); tanNuoc(a); swingSfx(1.7); // tia chớp đỏ gấp khúc nối hai chỗ
      add(13, t => { const k = 1 - t / 13; for (const [w, c] of [[11, BK], [6.5, RED], [2, WHITE]]) for (let i = 1; i <= n; i++) if (t * 3 >= i) line(...M[i - 1], ...M[i], w * k, c); }); }
    if (e.truocMat) { const s = f_(a); dich(a, tg.x - 70 * s, s); a.alt = a.vy = 0; darkSmoke(a.x, GY - 60, 8, .5, 10); embers(a.x, GY - 70, 10); }
    if (e.nhac) { const un = a.an; add(9, () => { }, () => { if (a.an !== un || tg.hp <= 0) return; if (!/^(hit|launch|down)$/.test(tg.an) || tg.an === 'down') tg.play('hit'); tg.vy = 0; tg.x = clamp(lerp(tg.x, a.x + 64 * a.face, .5), 70, W - 70); tg.alt = lerp(tg.alt || 0, 34, .4); }); }
  }
  { const f0 = fire; fire = function (a, e) { f0(a, e); if (e) suKien(a, e); }; }

  them(1, {
    ku: { n: 'Thuỷ Tiễn', k: [
      [7, P(A1, 'kj', 0), { fn: a => treo(a, 26) }],
      ...[0, 1].map(i => [9, P(A1, 'kj', 1, { x: 0, torso: 18 + i * 9 }), { fn(a) { const f = a.face, C = wat(a), [tx, ty] = nguc(), x = a.x + 40 * f, y = GY - a.alt - 78, k = Math.atan2(Math.max(36, ty - y), Math.max(80, (tx - x) * f)); waterSfx(1.1); whoosh();
        bay(a, { x, y, vx: Math.cos(k) * 17 * f, vy: Math.sin(k) * 17, r: 15, dai: 8, ve(x, y, t, q, D) { if (D.length > 2) day([[x + Math.cos(q) * 16, y + Math.sin(q) * 16], ...D.map(([u, v], j) => [u - Math.sin(q) * Math.sin(t + j) * 5, v + Math.cos(q) * Math.sin(t + j) * 5])], u => 9 * (1 - u) + 1.5, C); g.globalAlpha = .6; disc(x, y, 7, C.a); g.globalAlpha = .9; disc(x, y, 3, C.w); g.globalAlpha = 1; }, trung(x, y) { if (trung(a, 64, { kind: i ? 'down' : 0, kb: 3 })) { splash(x, y, 54, C, 12); shake = 7; } }, dat(x) { splash(x, GY - 6, 44, C, 10); } }); } }]),
      [9, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thác Trời', k: [
      [10, P(A1, 'kj', 0), { say: 'Nước đổ.', fn(a) { treo(a, 10, .9); waterSfx(.8); } }],
      [60, P(A1, 'kj', 1, { x: 0, torso: 30, aB: 34, fB: 42 }), { fn(a) { const C = wat(a); lao(a, { v: 17, ve(t, x, y) { for (const s of [-1, 1]) day(Array.from({ length: 12 }, (_, i) => [x + s * Math.sin(i * .6 + t * .5) * (8 + i * 1.6), y - 20 - i * 19]), u => 10 * (1 - u) + 2, C); }, under: 1, xong(a, x) {
        thud(1); burstSfx(); no(x, .7); splash(x, GY - 20, 170, C, 30); phun(x, 26, C, 7); add(28, t => { const k = Math.min(1, t / 6) * Math.min(1, (28 - t) / 14); for (const s of [-1, 0, 1]) cot(x + s * (24 + t * 2), (s ? 130 : 210) * k, s ? 11 : 20, t); }); if (gan(x, 155, 220)) { trung(a, 248, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 11); }
      } }); } }],
      [20, P(A1, 'sj', 2, { x: 0 })]] },
    // S+I: ba cột sóng nổ nối nhau chạy dọc mặt đất, qua hết sân
    wi: { n: 'Nghịch Lưu Chấn Địa', k: [
      [9, P(A1, 'sj', 0, { x: 0, fist: 1 }), { say: 'Dậy sóng.', fn: () => waterSfx(.8) }],
      [24, P(A1, 'sj', 1, { x: 0, fist: 1 }), { fn(a) { const f = a.face, x0 = a.x; let got = 0; thud(1); burstSfx(); no(x0 + 40 * f, .6); splash(x0 + 40 * f, GY - 4, 90, AQUA, 10, .18);
        [[4, 125, 150], [10, 345, 185], [16, 565, 220]].forEach(([t0, d, h]) => { const x = x0 + d * f; add(t0 + 26, t => { const q = t - t0; if (q < -4) return; if (q < 0) { g.globalAlpha = .5; g.fillStyle = AQUA.a; g.beginPath(); g.ellipse(x, GY, 100, 8, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; return; } const k = ease(Math.min(1, (q + 1) / 5)) * Math.min(1, (26 - q) / 14); for (const s of [-1, 1, 0]) cot(x + s * 54, h * k * (s ? .58 : 1), s ? 22 : 38, q + s * 5); },
          t => { if (t !== t0) return; burstSfx(); shake = Math.max(shake, 13); phun(x, 14, AQUA, 7); dust(x, GY, 5, f, 6); if (got || !gan(x, 116, 165)) return; phaDo(dm); if (trung(a, 172, { kind: 'launch', kb: 4 })) { got = 1; if (dm.hp > 0) fling(dm, 3.5 * f, 13); } }); }); } }],
      [12, P(A1, 'sj', 2, { x: 0 })]] },
    // W+I: tan khỏi mặt đất, hiện trên đầu địch rồi bổ cột nước xuống. Tốn 2 vạch
    vi: { n: 'Thiên Trảm Toàn Phong', gia: 200, air: 1, k: [
      [6, AN, { btu: 40, tan: 1, say: 'Trên này.' }],
      [9, { ...AN, al: .06 }, { fn(a) { a.alt = 40; a.vy = .42; treo(a, 9); const x = dm.x; add(12, t => { const k = t / 12; for (let i = 0; i < 3; i++) luoiKhi(x, GY - 200 - i * 26, 44 + i * 16, 12, t * .4 + i, 1, 5, k * .8); }); } }],
      [9, P(A1, 'kj', 0, { x: 0 }), { fn(a) { const s = f_(a); dich(a, dm.x - 4 * s, s); a.alt = 226; a.vy = .42; treo(a, 9); tanNuoc(a); whoosh(); } }],
      [60, P(A1, 'kj', 1, { x: 0, torso: 30, aB: 34, fB: 42 }), { fn(a) { a.btu = 14; lao(a, { v: 25, lech: 0, max: 70, ve(t, x, y) { for (const s of [-1, 1]) dong(Array.from({ length: 12 }, (_, i) => [x + s * Math.sin(i * .5 + t * .6) * (10 + i * 2), y - 10 - i * 20]), u => 14 * (1 - u) + 1, AQUA, 1); }, under: 1, xong(a, x) {
        thud(1); burstSfx(); no(x, 1); splash(x, GY - 6, 230, AQUA, 26, .2); splash(x, GY - 60, 130, AQUA, 0); phun(x, 24, AQUA, 8); jolt(.05, 90, 10, 320);
        add(30, t => { const k = Math.min(1, (t + 2) / 5) * Math.min(1, (30 - t) / 16); for (const s of [-1, 1, 0]) cot(x + s * (34 + t * 2.4), (s ? 170 : 300) * k, s ? 18 : 40, t); });
        if (gan(x, 135, 250)) { phaDo(dm); if (trung(a, 300, { kind: 'launch', kb: 2, tu: x }) && dm.hp > 0) { dm.alt = Math.max(dm.alt, 1); fling(dm, 2.5 * a.face, -21); } } } }); } }],
      [18, P(A1, 'sj', 2, { x: 0 })]] }
  });

  const MAU = [BK, '#8e1018', RED, WHITE];
  const nguyet = (x, y, r, k, al = 1, m = 1) => { const A = g.globalAlpha; g.globalAlpha = A * al; g.save(); g.translate(x, y); g.rotate(k); for (const [e, c] of [[.4, MAU[0]], [.32, MAU[1]], [.17, MAU[2]], [.06, MAU[3]]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, -1.35, 1.35); g.quadraticCurveTo(r * (1.78 - 2 * e * m), 0, Math.cos(-1.35) * r, Math.sin(-1.35) * r); g.fill(); } g.restore(); g.globalAlpha = A; };
  them(2, {
    ku: { n: 'Huyết Nguyệt', k: [
      [8, P(A2, 'kj', 0), { fn: a => treo(a, 20) }],
      [16, P(A2, 'kj', 1, { x: 0 }), { fn(a) { const f = a.face, [tx, ty] = nguc(), x = a.x + 50 * f, y = GY - a.alt - 70, k = Math.atan2(Math.max(40, ty + 14 - y), Math.max(80, (tx - x) * f)); swingSfx(.8); shake = 6;
        bay(a, { x, y, vx: Math.cos(k) * 16 * f, vy: Math.sin(k) * 16, r: 28, dai: 4, ve(x, y, t, q, D) { D.forEach(([u, v], j) => j % 2 && nguyet(u - Math.cos(q) * 40, v - Math.sin(q) * 40, 54, q, .28)); nguyet(x - Math.cos(q) * 40, y - Math.sin(q) * 40, 60, q); }, trung(x, y) { if (trung(a, 136, { kind: 'down', kb: 6 })) { cutMark(x, y, 90, 60); embers(x, y, 16, f); shake = 11; } }, dat(x) { scorch(x - 60, x + 60); darkSmoke(x, GY, 8); crack(x, false); } }); } }],
      [11, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thiên Đồ Giáng', k: [
      [13, P(A2, 'kj', 0, { torso: -20 }), { say: 'GỤC!', fn(a) { treo(a, 13, .75); roarSfx(); add(13, () => { }, t => { if (t % 3 === 0) darkSmoke(a.x, GY - a.alt - 90, 4); }); } }],
      [60, P(A2, 'kj', 1, { x: 0, torso: 38, sa: 48 }), { fn: a => lao(a, { v: 18, ve(t, x, y) { for (let i = 0; i < 4; i++) nguyet(x - 20 * a.face, y - 60 - i * 34, 60, a.face > 0 ? .9 : 2.24, .5 - i * .11); for (const d of [-22, 0, 22]) line(x + d, y - 120, x + d, y - 230, 4, d ? MAU[1] : MAU[2]); }, under: 1, xong(a, x) {
        const X = x + 40 * a.face; heavySfx(.8); thud(1); flash = 6; shake = 26; no(X, 1.1, MAU[2], MAU[0]); quake(X, 210, 1); scorch(X - 130, X + 130); rageWave(X, GY - 30, 190); darkSmoke(X, GY - 10, 18, 1.4, 9); if (gan(X, 165, 200)) { trung(a, 274, { kind: 'launch', kb: 7, tu: x }); cutMark(...nguc(), 110, 90); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 11); }
      } }) }],
      [24, P(A2, 'sj', 2, { x: 0 })]] },
    // W+I: khoá chỗ địch đang đứng, cột năng lượng nổ ngay dưới chân. Có một nhịp vệt đỏ báo trước để né
    wi: { n: 'Fajin', k: [
      [10, P(A2, 'sj', 0), { say: 'Nát!', dark: 60, fn(a) { roarSfx(); darkSmoke(a.x, GY - 30, 8); } }],
      [26, P(A2, 'sj', 1), { fn(a) { const x = dm.x; heavySfx(.9); thud(1); shake = 14; crack(a.x + 60 * a.face, false); jolt(.04, 90, 7);
        add(9, t => { const k = t / 9; for (const [w, h, c] of [[78, 9, BK], [66, 6, RED], [40, 2.5, WHITE]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, GY, w * (.4 + .6 * k), h, 0, 0, 6.3); g.fill(); } }, t => { if (t !== 8) return;
          heavySfx(.6); thud(1); shake = 26; flash = 4; jolt(.1, 90, 16, 420); impactFrame(x, GY - 90, 90); quake(x, 170, 1); embers(x, GY - 20, 24, 0, -1.2, 11);
          add(24, t => { const k = Math.min(1, (t + 2) / 4), w = clamp((24 - t) / 17, 0, 1), y = GY - 380 * k; for (const [m, c] of [[1, BK], [.74, '#8e1018'], [.5, RED], [.17, WHITE]]) poly([[x - 66 * w * m, GY + 3], [x - 40 * w * m, y + 50], [x - 14 * w * m, y - 20 * m], [x + 20 * w * m, y + 24], [x + 44 * w * m, y + 60], [x + 66 * w * m, GY + 3]], c); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, h = (90 - i * 9) * w; poly([[x + s * (50 + i * 13), GY + 2], [x + s * (66 + i * 17), GY - h], [x + s * (64 + i * 13), GY + 2]], i % 3 ? BK : RED); } });
          if (gan(x, 88, 330)) { phaDo(dm); if (trung(a, 214, { kind: 'launch', kb: 3 })) { a.hs = 9; if (dm.hp > 0) fling(dm, 3 * a.face, 14.5); } } }); } }],
      [16, P(A2, 'sj', 2)]] }
  });
}
