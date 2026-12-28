/* Chiêu mới của Gia Tuấn: K+U, K+I ở ba bộ (Rubik, Siêu Nhân, Adam), W+I và S+I dạng 1, W+I ở hai giấc mơ. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [2.5, 2.4, 1];
  const NEM = { torso: 24, aF: 54, fF: 64, aB: -50, fB: -20, x: 0, tL: -20, kL: -64, tR: 48, kR: -30 }, DUNG = { tL: 24, kL: -46, tR: 56, kR: -20, torso: 6, x: 0 };
  const KHUYU = { torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, aF: 30, fF: 44, x: 0 };
  const cheo = (a, o) => { const f = a.face, [tx, ty] = nguc(), x = a.x + 44 * f, y = GY - a.alt - 100 + (o.dy || 0), k = Math.atan2(Math.max(40, ty + (o.lech || 0) - y), Math.max(80, (tx - x) * f)), v = o.v || 15; dan(a, { ...o, x, y, vx: Math.cos(k) * v * f, vy: Math.sin(k) * v }); };
  const khoi = (x, y, s, rx, ry, o) => lowres(q => cube3(q, x, y, s, CUBIE, rx, ry, o || {}));
  const VO = ['#ff3b3b', '#ffd21f', '#2fae4a', '#2f6fe0', '#ff8a1f', '#ffffff'];
  const vo = (x, y, n, s = 1) => { const p = Array.from({ length: n }, (_, i) => [rnd(-7, 7) * s, rnd(-11, -2) * s, rnd(6, 13), VO[i % 6]]); add(38, t => { for (const [u, v, z, c] of p) { const Y = y + v * t + .4 * t * t; if (Y < GY + 4) box(x + u * t - z / 2, Y - z / 2, z, z, c, '#14141c'); } }); }; // khối vỡ thành ô màu

  them(1, {
    ku: { n: 'Ba Khối Ném', k: [
      [7, P(A1, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 28) }],
      ...[0, 1, 2].map(i => [6, P(A1, 'kj', 0, { ...NEM, torso: 14 + i * 6, aF: 74 - i * 10, fF: 84 - i * 10 }), { fn(a) { const sd = i * 2; whoosh(); cheo(a, { r: 14, dy: i * 14 - 14, lech: i * 10 - 10, ve: (x, y, t) => khoi(x, y, 30, .5 + t * .25, t * .3 + sd), trung(x, y) { if (trung(a, 44, { kind: i === 2 ? 'down' : 0, kb: 3 })) { vo(x, y, 6, .8); shake = 6; } }, dat(x) { vo(x, GY - 8, 5, .6); dust(x, GY, 4, 0, 6); } }); } }]),
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Rubik Nghìn Cân', k: [
      [10, P(A1, 'kj', 0), { say: 'Nặng đó nha!', fn(a) { treo(a, 10, .9); hum(); } }],
      [60, P(A1, 'kj', 0, DUNG), { fn: a => lao(a, { v: 13, ve: (t, x, y) => khoi(x, y + 34, 92, .42, .62 + t * .02), under: 1, xong(a, x) {
        thud(1); no(x, 1, '#ffd21f', '#2f6fe0'); flash = 5; add(16, t => { if (t < 12) khoi(x, GY - 34, 92, .42, .62); }, t => { if (t === 12) vo(x, GY - 40, 22, 1.2); }, 1); if (gan(x, 130, 180)) { trung(a, 250, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 10); }
      } }) }],
      [22, P(A1, 'kj', 0, KHUYU)]] },
    wi: { n: 'Tường Rubik Ép', k: [
      [12, P(A1, 'wu', 0, { x: 0 }), { say: 'Kẹp lại!', fn: () => hum() }],
      [46, P(A1, 'wu', 1, { x: 0 }), { fn(a) { // hai bức tường khối trồi hai bên rồi ập vào nhau
        const v = dm, x0 = v.x; let got = 0; const X = t => t < 18 ? 190 : lerp(190, 34, ease(clamp((t - 18) / 8, 0, 1)));
        add(46, t => { const up = ease(Math.min(1, t / 9)), al = t < 34 ? 1 : 0; if (!al) return; for (const s of [-1, 1]) for (let j = 0; j < 3; j++) khoi(x0 + s * X(t), GY - 30 - j * 58 + (1 - up) * 200, 58, .3, .5 + j * .7 + (t < 18 ? t * .03 : .54)); },
          t => { if (t === 4) { shake = 10; for (const s of [-1, 1]) dust(x0 + s * 190, GY, 8, 0, 8); } if (t === 26) { thud(1); shake = 22; flash = 6; stop = 4; if (gan(x0, 150, 190)) got = trung(a, 120); no(x0, .7, '#ffd21f', '#2f6fe0'); } if (got && t > 26 && t < 34 && v.hp > 0) { giu(v); v.x = x0; } if (t === 34) { for (const s of [-1, 1]) vo(x0 + s * 30, GY - 90, 16, 1); if (got && v.hp > 0) { trung(a, 118, { kind: 'launch', kb: 4 }); fling(v, 3 * a.face, 13); shake = 14; } } });
      } }],
      [12, P(A1, 'wu', 0, { x: 0 })]] },
    vi: { n: 'Nhà Tù Rubik', k: [
      [22, P(A1, 'i', 0, { x: 0 }), { dark: 200, say: 'Sáu mặt, một lối ra. À, không có.', fn() { ten('NHÀ TÙ RUBIK', '#ffffff', '#2f6fe0'); hum(); } }],
      [112, P(A1, 'i', 1, { x: 0 }), { fn(a) {
        const v = dm, x0 = v.x, S = 176, Y0 = GY - 112, M = [[1, -1, 1], [0, 1, -1], [2, 0, 1], [1, 1, -1], [0, -1, 1], [2, -1, -1]]; let got = 0; const C = scramble(9).C;
        const V = (t, back) => { const k = ease(Math.min(1, t / 12)), ep = t > 78 ? ease(Math.min(1, (t - 78) / 10)) : 0, s = S * (1 + (1 - k) * .8) * (1 - .52 * ep), i = clamp((t - 18) / 10 | 0, 0, 5), q = (t - 18) % 10, turn = t >= 18 && t < 78 ? [M[i][0], M[i][1], M[i][2] * Math.min(1, q / 7) * Math.PI / 2] : null; lowres(w => cube3(w, x0, Y0 + (1 - k) * -40, s, C, .42, .62 + t * .012, { back, turn, gap: back ? 0 : .02 }), (back ? 1 : t > 78 ? 1 : .62) * k); };
        add(90, t => V(t, 1), () => { }, 1); add(90, t => V(t, 0), t => {
          if (t === 12) { got = gan(x0, 110, 200) && trung(a, 24) ? 1 : 0; thud(.8); shake = 14; }
          if (t >= 18 && t < 78 && (t - 18) % 10 === 7) { const m = M[(t - 18) / 10 | 0]; turnCube(C, m[0], m[1], m[2]); thud(.5); shake = 8; if (got) trung(a, 17); }
          if (got && t < 88 && v.hp > 0) { giu(v); v.x = lerp(v.x, x0, .3); v.alt = lerp(v.alt, 48, .2); }
          if (t === 88) { flash = 11; stop = 6; shake = 28; thud(1); vo(x0, Y0, 34, 1.5); BOPHIM.bung(x0, Y0, 155, PAL.rub, 'khoi', { air: 1, bits: RC }); punch(.1, 20, x0, Y0); if (got && v.hp > 0) { trung(a, 218, { kind: 'launch', kb: 6 }); fling(v, 8 * a.face, 12); } }
        });
      } }],
      [18, P(A1, 'i', 3, { x: 0 })]] }
  });

  const sao = (x, y, r, k, t) => { for (let i = 5; i > 0; i--) disc(x - Math.cos(k) * i * r * .62, y - Math.sin(k) * i * r * .62, r * (1 - i * .15), ['#fff2a8', '#ffb52e', '#f0561a', '#b5260c', '#5c0f0a'][i - 1]); disc(x, y, r, '#3a2018'); disc(x - r * .2, y - r * .25, r * .6, '#7a4a30'); disc(x + r * .3, y + r * .2, r * .2, '#ffb52e'); };
  them(2, {
    ku: { n: 'Mưa Sao Băng Nhỏ', k: [
      [7, P(A2, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 28) }],
      ...[0, 1, 2].map(i => [6, P(A2, 'kj', 0, { ...NEM, torso: 14 + i * 5, aF: 80 - i * 10, fF: 86 - i * 10 }), { fn(a) { const f = a.face, X = dm.x + (i - 1) * 56, y = 10, n = 15; dan(a, { x: X - 200 * f, y, vx: 200 / n * f, vy: (GY - y) / n, r: 16, ve: (x, y, t, k) => sao(x, y, 17, k, t), trung(x, y) { if (trung(a, 46, { kind: i === 2 ? 'down' : 0, kb: 2 })) { sparks(x, y, '#ffb52e', 10); shake = 7; } }, dat(x) { no(x, .2, '#ffe07a', '#f0561a', { kieu: 'lua' }); if (gan(x, 54, 60)) trung(a, 34, { tu: x }); } }); } }]),
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Cú Đấm Vượt Âm', k: [
      [10, P(A2, 'kj', 0, { aF: 156, fF: 184, torso: -12 }), { say: 'Tới liền!', fn(a) { treo(a, 10, .9); hum(); add(10, t => ring(a.x, GY - a.alt - 100, 90 - t * 8, 3, GOLD)); } }],
      [60, P(A2, 'kj', 0, { torso: 38, aF: 34, fF: 36, aB: -70, fB: -40, tL: -30, kL: -78, tR: 20, kR: -56, x: 0 }), { fn: a => lao(a, { v: 21, ve(t, x, y) { for (let i = 0; i < 6; i++) disc(x + Math.sin(i * 2 + t) * 8, y - 110 - i * 24, 18 - i * 2.4, i % 2 ? '#ffb52e' : '#fff2a8'); g.save(); g.translate(x, y - 26); g.scale(1, .34); ring(0, 0, 46 + t % 4 * 9, 4, '#ffffff'); g.restore(); }, xong(a, x) {
        const X = x + 30 * a.face; thud(1); no(X, 1.1, '#8fd8ff', '#1b3ea8', { up: 1 }); flash = 7; burstFx(X, GY - 40, 180); if (gan(X, 165, 200)) { trung(a, 268, { kind: 'launch', kb: 8, tu: x }); if (dm.hp > 0) fling(dm, 9 * Math.sign(dm.x - x || 1), 10); }
      } }) }],
      [22, P(A2, 'kj', 0, { ...KHUYU, torso: 34, aF: 22, fF: 18 })]] },
    wi: { n: 'Hành Tinh Rơi', k: [
      [18, P(A2, 'u', 0, { x: 0 }), { say: 'Mượn đỡ cái này!', dark: 100, fn: () => hum() }],
      [52, P(A2, 'u', 1, { x: 0 }), { fn(a) { // hành tinh có vành đai đè xuống
        let X = dm.x; const R0 = 92, Y = t => t < 34 ? lerp(-150, GY - R0 + 12, (t / 34) ** 2.2) : GY - R0 + 12;
        const vanh = (x, y, sau) => { g.save(); g.translate(x, y); g.rotate(-.32); for (const [rx, w, c] of [[R0 * 1.75, 13, '#8a5a1a'], [R0 * 1.72, 8, '#ffd76a'], [R0 * 1.5, 5, '#fff2c8']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, rx, rx * .24, 0, sau ? Math.PI : 0, sau ? 6.284 : Math.PI); g.stroke(); } g.restore(); };
        add(60, t => { if (t >= 46) return; const y = Y(t), s = t > 34 ? rnd(-2, 2) : 0; g.fillStyle = 'rgba(0,0,0,.45)'; const w = 110 * Math.min(1, t / 30); g.fillRect(X - w | 0, GY, w * 2 | 0, 6); if (t > 12 && t < 34) for (let i = -3; i < 4; i++) line(X + i * 26, y + R0 * .7, X + i * 18, y - R0 - 60, 4, i % 2 ? '#ffb52e' : '#fff2a8'); vanh(X + s, y, 1); lowres(q => globe(q, X + s, y, R0, t)); vanh(X + s, y, 0); },
          t => { if (t < 16) X = clamp(lerp(X, dm.x, .12), 110, W - 110); if (t === 34) { thud(1); shake = 28; stop = 5; flash = 7; no(X, 1.2, '#ffd76a', '#2f6fe0'); if (gan(X, 150, 260)) trung(a, 150, { kind: 'down', tu: X }); } if (t === 46) { shake = 18; BOPHIM.bung(X, GY - 70, 155, PAL.fire, 'lua'); burstFx(X, GY - 70, 200); const p = Array.from({ length: 16 }, (_, i) => [rnd(-9, 9), rnd(-12, -3), rnd(8, 18), i % 3]); add(36, q => { for (const [u, v, r, c] of p) { const y = GY - 70 + v * q + .42 * q * q; if (y < GY) disc(X + u * q, y, r * (1 - q / 60), ['#2f6fe0', '#3cae4a', '#0c1a48'][c]); } }); if (gan(X, 170, 200)) { trung(a, 118, { kind: 'launch', kb: 5, tu: X }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - a.x || 1), 11); } } });
      } }],
      [12, P(A2, 'u', 0, { x: 0 })]] }
  });

  const LA = ['#0a2410', '#1f6b2a', '#3cae4a', '#a8e070'];
  const goc = (P2, w) => { for (const [e, c] of [[5, LA[0]], [0, '#5a3a1c'], [-4, '#8a6030']]) for (let i = 0; i + 1 < P2.length; i++) line(...P2[i], ...P2[i + 1], Math.max(1, w * (1 - i / P2.length * .7) + e), c); for (let i = 2; i < P2.length; i += 3) { const [x, y] = P2[i]; g.fillStyle = LA[2]; g.beginPath(); g.ellipse(x + (i % 2 ? 8 : -8), y - 3, 9, 4, i % 2 ? -.5 : .5, 0, 7); g.fill(); } };
  them(3, {
    ku: { n: 'Chùm Táo', k: [
      [7, P(A3, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 28) }],
      ...[0, 1, 2].map(i => [6, P(A3, 'kj', 0, { ...NEM, torso: 14 + i * 6, aF: 76 - i * 10, fF: 86 - i * 10 }), { fn(a) { whoosh(); cheo(a, { r: 14, dy: i * 12 - 12, lech: i * 16 - 16, v: 14, ve: (x, y, t) => lowres(q => bigApple(q, x, y, 13, t * .35)), trung(x, y) { if (choangTao(a, () => trung(a, 44, { kind: 'stun', kb: 2 }))) { sparks(x, y, '#ff6a5a', 10); shake = 6; } }, dat(x) { dust(x, GY, 4, 0, 6); sparks(x, GY - 8, '#d8342b', 7); } }); } }]),
      [10, P(A3, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Trái Cấm Nghìn Cân', k: [
      [10, P(A3, 'kj', 0), { say: 'Né ra kìa!', fn: a => treo(a, 10, .9) }],
      [60, P(A3, 'kj', 0, DUNG), { fn: a => lao(a, { v: 13, ve: (t, x, y) => lowres(q => bigApple(q, x, y + 40, 46, Math.sin(t / 4) * .1)), under: 1, xong(a, x) {
        thud(1); no(x, 1.2, '#ff8a7a', '#8e1a1a', { kieu: 'tao' }); flash = 5; const p = Array.from({ length: 22 }, (_, i) => [rnd(-9, 9), rnd(-11, -2), rnd(4, 11), i % 3]); add(36, t => { for (const [u, v, r, c] of p) { const y = GY - 40 + v * t + .42 * t * t; if (y < GY) disc(x + u * t, y, r, ['#d8342b', '#fff0c8', '#8e1a1a'][c]); } }); if (gan(x, 135, 180)) choangTao(a, () => trung(a, 248, { kind: 'stun', kb: 3, tu: x })); // táo nện trúng: choáng tại chỗ, không hất văng
      } }) }],
      [22, P(A3, 'kj', 0, KHUYU)]] },
    wi: { n: 'Rễ Địa Đàng', k: [
      [14, P(A3, 'su', 0, { x: 0 }), { say: 'Đất này của ta.', dark: 80 }],
      [72, P(A3, 'su', 1, { x: 0 }), { fn(a) { // rễ cây trồi lên quấn địch, siết ba nhịp rồi quật xuống
        const v = dm, x0 = v.x; let got = 0; const f = a.face;
        const re = (t, sau) => { const u = ease(Math.min(1, t / 12)) * (t > 66 ? Math.max(0, 1 - (t - 66) / 10) : 1); for (let s = 0; s < 4; s++) { if ((s % 2 === 0) !== sau) continue; const L = [], n = 20, siet = got && t > 16 && t < 60 ? 1 - .25 * Math.max(0, Math.sin((t - 16) / 14 * Math.PI)) : 1; for (let i = 0; i <= n * u; i++) { const q = i / n, k = s * 1.57 + q * 5.2 + t * .02; L.push([x0 + Math.cos(k) * lerp(86, 24, Math.min(1, q * 2)) * siet, GY + 4 - q * (170 + (got ? v.alt : 0)) + Math.sin(k) * 7]); } goc(L, 15); } };
        add(78, t => re(t, true), () => { }, 1); add(78, t => re(t, false), t => {
          if (t === 1) { shake = 10; dust(x0, GY, 14, 0, 9); crack(x0, false); } if (t === 10) got = gan(x0, 100, 140) && trung(a, 28) ? 1 : 0; if (!got || v.hp <= 0) return;
          if (t < 60) { giu(v); v.x = lerp(v.x, x0, .2); v.alt = lerp(v.alt, 54, .12); if (t === 23 || t === 37 || t === 51) { trung(a, 40); shake = 10; sparks(...nguc(v), '#a8e070', 9); } }
          if (t === 60) { trung(a, 110, { kind: 'down', kb: 2 }); if (v.hp > 0) trungDoc(a); v.alt = 1; thud(1); shake = 20; flash = 4; no(x0 + 20 * f, .8, '#a8e070', '#1f6b2a'); }
        });
      } }],
      [12, P(A3, 'su', 2, { x: 0 })]] }
  });

  /* S+J đánh thường */
  BOPHIM.thuong(1, { n: 'Quét Trụ', k: [[5, { torso: 18, ...CROUCH, aF: 40, fF: 110, aB: -30, fB: 20 }], [5, { torso: -6, tL: -60, kL: -20, tR: 90, kR: 80, fR: 20, aF: 20, fF: 60, aB: -60, fB: -20, x: 34 }, { hit: [37, 175, 4, 'down'], sp: 1, fn: a => BOPHIM.quet(a, '#ffffff', '#ffb0a0') }], [11, { torso: 12, ...CROUCH, x: 32 }]] });
  BOPHIM.thuong(3, { n: 'Gạt Giò', k: [[5, { torso: 18, ...CROUCH, aF: 30, fF: 80, aB: -20, fB: 40, fist: 0 }], [5, { torso: -6, tL: -60, kL: -20, tR: 90, kR: 80, fR: 20, aF: 20, fF: 60, aB: -60, fB: -20, x: 34, fist: 0 }, { hit: [38, 175, 4, 'down'], sp: 1, fn: a => BOPHIM.quet(a, '#ffffff', '#bfe89a') }], [11, { torso: 12, ...CROUCH, x: 32, fist: 0 }]] });
}
