/* Chiêu mới của Nguyên Nguyễn: K+U, K+I ở dạng 1 (Xích Lưu dùng chung) và Berserk, W+I và S+I dạng 1, W+I Berserk. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, no, giu, ten } = BOPHIM, bay = BOPHIM.dan; BOPHIM.hs = [1.6, 1.42, 1]; BOPHIM.wuTroi = 1; // Berserk: W+U giữa trời vẫn là Guillotine
  const day = (Pt, w, C) => { band(Pt, u => w(u) + 2, C.deep, .55); band(Pt, w, C.a, .8); band(Pt, u => w(u) * .55, C.b, .8, .7); band(Pt, u => w(u) * .16 + .4, C.w, .95, -4); }; // dải nước ba lớp
  /* sóng nước đứng: chân ở (x, GY), cao h, cuộn đầu về phía f */
  const song = (x, h, w, t, C, f) => { if (h < 8) return; for (const [m, c, al] of [[1, C.deep, .8], [.86, C.a, .9], [.62, C.b, .75]]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.moveTo(x - f * w * 1.5 * m, GY + 4); g.quadraticCurveTo(x - f * w * .5, GY - h * .5 * m, x - f * w * .1, GY - h * m); g.quadraticCurveTo(x + f * w * .7 * m, GY - h * 1.12 * m, x + f * w * .95 * m, GY - h * (.74 + Math.sin(t / 4) * .03) * m); g.quadraticCurveTo(x + f * w * .4 * m, GY - h * .8 * m, x + f * w * .34 * m, GY - h * .45 * m); g.quadraticCurveTo(x + f * w * .3, GY - h * .15, x + f * w * .8 * m, GY + 4); g.closePath(); g.fill(); } g.globalAlpha = 1; g.fillStyle = C.w; for (let i = 0; i < 9; i++) { const q = i / 8; disc(x + f * w * lerp(-.1, .95, q), GY - h * (1.04 - q * q * .28) + Math.sin(t / 2 + i * 2) * 3, 4 + (i * 7 % 4), C.w); } };
  const phun = (x, n, C, h = 5) => drops(x, GY - 10, n, C, 0, -1.4, h, 30);
  them(1, {
    ku: { n: 'Thuỷ Tiễn', k: [
      [7, P(A1, 'kj', 0), { fn: a => treo(a, 26) }],
      ...[0, 1].map(i => [9, P(A1, 'kj', 1, { x: 0, torso: 18 + i * 9 }), { fn(a) { const f = a.face, C = wat(a), [tx, ty] = nguc(), x = a.x + 40 * f, y = GY - a.alt - 78, k = Math.atan2(Math.max(36, ty - y), Math.max(80, (tx - x) * f)); waterSfx(1.1); whoosh();
        bay(a, { x, y, vx: Math.cos(k) * 17 * f, vy: Math.sin(k) * 17, r: 15, dai: 8, ve(x, y, t, q, D) { if (D.length > 2) day([[x + Math.cos(q) * 16, y + Math.sin(q) * 16], ...D.map(([u, v], j) => [u - Math.sin(q) * Math.sin(t + j) * 5, v + Math.cos(q) * Math.sin(t + j) * 5])], u => 9 * (1 - u) + 1.5, C); disc(x, y, 7, C.b); disc(x, y, 4, C.w); }, trung(x, y) { if (trung(a, 64, { kind: i ? 'down' : 0, kb: 3 })) { splash(x, y, 54, C, 12); shake = 7; } }, dat(x) { splash(x, GY - 6, 44, C, 10); } }); } }]),
      [9, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thác Trời', k: [
      [10, P(A1, 'kj', 0), { say: 'Nước đổ.', fn(a) { treo(a, 10, .9); waterSfx(.8); } }],
      [60, P(A1, 'kj', 1, { x: 0, torso: 30, aB: 34, fB: 42 }), { fn(a) { const C = wat(a); lao(a, { v: 17, ve(t, x, y) { for (const s of [-1, 1]) day(Array.from({ length: 12 }, (_, i) => [x + s * Math.sin(i * .6 + t * .5) * (8 + i * 1.6), y - 20 - i * 19]), u => 10 * (1 - u) + 2, C); }, under: 1, xong(a, x) {
        thud(1); burstSfx(); no(x, .7, C.w, C.a); flash = 4; splash(x, GY - 20, 170, C, 30); phun(x, 26, C, 7); add(28, t => { const k = Math.min(1, t / 6) * Math.min(1, (28 - t) / 14); for (const s of [-1, 0, 1]) day(Array.from({ length: 9 }, (_, i) => [x + s * (22 + t * 2) + Math.sin(i * .8 + t * .4 + s) * 6, GY - i * 26 * k * (s ? .62 : 1)]), u => (s ? 11 : 19) * k * (1 - u * .8) + 1, C); }); if (gan(x, 155, 220)) { trung(a, 248, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 11); }
      } }); } }],
      [20, P(A1, 'sj', 2, { x: 0 })]] },
    wi: { n: 'Lao Thuỷ Cầu', k: [
      [12, P(A1, 'sj', 0), { say: 'Nín thở.', fn: () => waterSfx(.9) }],
      [60, P(A1, 'sj', 0, { torso: -6, aF: 92, fF: 128, aB: 70, fB: 110, tL: -30, kL: -30, tR: 34, kR: 8 }), { fn(a) { // cầu nước nhốt địch, nâng lên, nén lại rồi vỡ
        const v = dm, x0 = v.x, C = wat(a); let got = 0;
        const cau = (t, sau) => { if (t >= 52) return; const c = got ? nguc(v) : [x0, GY - 74], k = ease(Math.min(1, t / 10)), r = (t > 40 ? lerp(74, 46, (t - 40) / 12) : 74) * k + Math.sin(t / 3) * 2; if (sau) { g.globalAlpha = .55; disc(c[0], c[1], r, C.deep); g.globalAlpha = .4; disc(c[0], c[1], r * .9, C.a); g.globalAlpha = 1; return; } g.globalAlpha = .26; disc(c[0], c[1], r, C.b); g.globalAlpha = 1; for (let s = 0; s < 3; s++) { const q0 = t * .16 + s * 2.1; day(Array.from({ length: 14 }, (_, i) => { const q = q0 + i * .17; return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r * (s === 1 ? .5 : 1)]; }), u => 6 * Math.sin(u * 3.1) + 1, C); } for (let i = 0; i < 6; i++) { const q = (t * .02 + i * .17) % 1; disc(c[0] + Math.sin(i * 2.3 + t * .1) * r * .5, c[1] + r * .7 - q * r * 1.4, 2 + i % 3, C.w); } disc(c[0] - r * .42, c[1] - r * .5, r * .13, C.w); };
        add(60, t => cau(t, 1), () => { }, 1); add(60, t => cau(t, 0), t => {
          if (t === 9) { got = gan(x0, 110, 200) && trung(a, 28) ? 1 : 0; splash(x0, GY - 60, 80, C, 12); } if (!got || v.hp <= 0) return;
          if (t < 52) { giu(v); v.x = lerp(v.x, x0, .2); v.alt = lerp(v.alt, 52, .08); if (t > 12 && t % 10 === 0) { trung(a, 20); waterSfx(1.2); } }
          if (t === 52) { flash = 5; shake = 18; burstSfx(); const c = nguc(v); trung(a, 122, { kind: 'launch', kb: 5 }); splash(...c, 170, C, 34); phun(c[0], 20, C); if (v.hp > 0) fling(v, 4 * a.face, 11); }
        });
      } }],
      [12, P(A1, 'sj', 2, { x: 0 })]] },
    vi: { n: 'Đại Hải Quy Nguyên', k: [
      [24, P(A1, 'sj', 0, { x: 0 }), { dark: 170, say: 'Biển, về đây.', fn(a) { const C = wat(a); dark = 170; ten('ĐẠI HẢI QUY NGUYÊN', '#f2fdff', '#1f7f96'); waterSfx(.6); add(26, t => { for (let i = 0; i < 4; i++) { const q = ((t + i * 7) % 26) / 26; g.globalAlpha = 1 - q; g.strokeStyle = C.b; g.lineWidth = 3; g.beginPath(); g.ellipse(a.x, GY, 230 * (1 - q), 30 * (1 - q), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }); } }],
      [44, P(A1, 'sj', 2, { x: 0 }), { fn(a) { // sóng thần tràn qua sân, cuốn địch theo
        const v = dm, f = a.face, C = wat(a); let x = a.x - 190 * f; a.cuon = 0; burstSfx();
        add(52, t => { const h = 210 * ease(Math.min(1, t / 14)) * Math.min(1, (52 - t) / 10); for (let i = 3; i > 0; i--) song(x - i * 74 * f, h * (1 - i * .2), 84, t + i * 5, C, f); song(x, h, 104, t, C, f); },
          t => { x += (t < 10 ? 7 : 15) * f; shake = Math.max(shake, 8); if (t % 2 === 0) drops(x + 60 * f, GY - rnd(20, 190), 3, C, f, -.6, 5, 20); if (t % 3 === 0) dust(x + 60 * f, GY, 2, f, 6);
            if (!a.cuon && t < 40 && v.hp > 0 && (x + 80 * f - v.x) * f > 0 && (x - v.x) * f < 120 && v.alt < 230) { a.cuon = trung(a, 70) ? 1 : 0; if (a.cuon) { flash = 4; splash(v.x, GY - 80, 130, C, 20); } }
            if (a.cuon && v.hp > 0 && t < 50) { giu(v); v.x = clamp(lerp(v.x, x + 34 * f, .5), 60, W - 60); v.alt = lerp(v.alt, 118 + Math.sin(t / 3) * 16, .16); if (t % 9 === 0) trung(a, 13); } });
      } }],
      [26, P(A1, 'sj', 0, { x: 0 }), { fn(a) { // cột nước đẩy địch lên cao
        const v = dm, C = wat(a); if (!a.cuon || v.hp <= 0) return; const x0 = clamp(v.x, 90, W - 90); waterSfx(.8);
        add(32, t => { const k = Math.min(1, t / 6, (32 - t) / 7), h = v.alt + 30; for (const s of [-1, 0, 1]) day(Array.from({ length: 11 }, (_, i) => [x0 + s * 26 + Math.sin(i * .7 + t * .5 + s * 2) * 13, GY - i / 10 * h]), u => (s ? 13 : 24) * k * (1 - u * .35) + 1, C); }, t => { if (t < 26 && v.hp > 0) { giu(v); v.x = lerp(v.x, x0, .2); v.alt = lerp(v.alt, 196, .13); if (t % 8 === 0) trung(a, 14); } }, 1);
      } }],
      [26, P(A1, 'sj', 1, { x: 0 }), { fn(a) { // biển ép xuống
        const v = dm, C = wat(a); if (!a.cuon || v.hp <= 0) return; const x0 = clamp(v.x, 90, W - 90), a0 = v.alt; whoosh();
        add(36, t => { if (t < 8) { const y = lerp(-80, GY - 40, (t / 7) ** 2); for (const s of [-2, -1, 0, 1, 2]) day(Array.from({ length: 9 }, (_, i) => [x0 + s * 24 + Math.sin(i + t + s) * 5, y - i * 34]), u => 17 * (1 - u * .5) + 2, C); return; } const k = 1 - (t - 8) / 28; for (const s of [-1, 1]) song(x0 + s * (40 + (t - 8) * 9), 130 * k, 60, t, C, s); },
          t => { if (t < 7) { giu(v); v.alt = lerp(a0, 6, (t / 7) ** 2); } if (t === 8) { v.alt = 1; flash = 10; stop = 5; shake = 30; thud(1); burstSfx(); no(x0, 1.1, C.w, C.a); splash(x0, GY - 20, 240, C, 44); phun(x0, 40, C, 9); trung(a, 200, { kind: 'launch', kb: 5 }); if (v.hp > 0) fling(v, 4 * (v.x > a.x ? 1 : -1), 9); } });
      } }],
      [18, P(A1, 'sj', 2, { x: 0 })]] }
  });

  const MAU = ['#2a0508', '#8e1a1a', '#ff5a3a', '#fff0d8'];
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
    wi: { n: 'Huyết Lộ Ngũ Trảm', k: [
      [14, P(A2, 'i', 1, { x: 0 }), { say: 'Tránh… ra…', dark: 90, fn: a => darkSmoke(a.x, GY - 30, 12) }],
      [46, P(A2, 'i', 0, { al: 0 }), { fn(a) { // hoá vệt máu, chém xuyên qua địch năm lượt
        const v = dm, f = a.face, x0 = v.x; let got = 0; swingSfx(); a.huyet = 0; const K = [.2, 2.7, -.5, 3.6, 1.57];
        K.forEach((k, i) => { const t0 = 2 + i * 8; add(t0 + 14, t => { const q = t - t0; if (q < 0) return; const c = got ? nguc(v) : [x0, GY - 74], u = ease(Math.min(1, (q + 1) / 5)), al = 1 - q / 15, L = 190, xx = c[0] + Math.cos(k) * L * (u * 2 - 1), yy = c[1] + Math.sin(k) * L * (u * 2 - 1) * .8, x1 = c[0] - Math.cos(k) * L, y1 = c[1] - Math.sin(k) * L * .8; g.globalAlpha = al; const nx = -Math.sin(k), ny = Math.cos(k), mx = (x1 + xx * 2) / 3, my = (y1 + yy * 2) / 3; for (const [w, cc] of [[15, MAU[0]], [10, MAU[1]], [5.5, MAU[2]], [2, MAU[3]]]) { g.fillStyle = cc; g.beginPath(); g.moveTo(x1, y1); g.lineTo(mx + nx * w * al, my + ny * w * al); g.lineTo(xx, yy); g.lineTo(mx - nx * w * al, my - ny * w * al); g.fill(); } g.globalAlpha = 1; },
          t => { if (t === t0 + 3) { if (i === 0) got = gan(x0, 200, 220) && trung(a, 40) ? 1 : 0; else if (got && v.hp > 0) trung(a, 36); a.huyet = got; if (got) { swingSfx(1 + i * .1); shake = 10; embers(...nguc(v), 8, Math.cos(k)); } } }); });
        add(44, () => { }, () => { if (got && v.hp > 0) { giu(v); v.alt = lerp(v.alt, 30, .1); } });
      } }],
      [7, P(A2, 'j1', 0, { al: 1, x: 0 }), { fn(a) { const v = dm; if (!a.huyet || v.hp <= 0) return; a.x = clamp(v.x - 96 * a.face, 40, W - 40); if ((v.x - a.x) * a.face < 40) a.face *= -1; } }],
      [8, P(A2, 'j1', 1), { fn(a) { const v = dm, c = nguc(v); heavySfx(1); if (!a.huyet || v.hp <= 0) return; flash = 7; stop = 4; shake = 22; nguyetFx(a.x + 30 * a.face, GY - 76, a.face); trung(a, 112, { kind: 'launch', kb: 9 }); cutMark(...c, 130, 80); embers(...c, 26, a.face); fling(v, 11 * a.face, 8); } }],
      [16, P(A2, 'j1', 2)]] }
  });
  function nguyetFx(x, y, f) { add(14, t => nguyet(x + f * t * 5, y, 84 + t * 3, f > 0 ? 0 : Math.PI, 1 - t / 15)); }
}
