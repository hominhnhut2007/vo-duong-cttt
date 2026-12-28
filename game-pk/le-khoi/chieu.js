/* Chiêu mới của Lê Khôi: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [2.8, 2.6, 1];
  const KHUYU = { torso: 30, tL: -62, kL: -20, tR: 68, kR: -14, aF: 36, fF: 42, axA: 70, x: 0 };
  /* lưỡi sét hình trăng khuyết bay theo hướng chém */
  const trang = (x, y, k, r, C, sd) => { for (const [w, c, m] of [[13, '#0b1230', 1.05], [9, C.d, 1.02], [6, C.m, 1], [2.5, '#ffffff', .98]]) pxl(Array.from({ length: 13 }, (_, i) => { const q = k - 1.15 + 2.3 * i / 12, e = r * m * (1 + (hash(sd + i) - .5) * .07); return [x + Math.cos(q) * e, y + Math.sin(q) * e]; }), w, c); };
  const chem = (a, i, d, kind, C) => { const f = a.face, [tx, ty] = nguc(), x = a.x + 44 * f, y = GY - a.alt - 92, k = Math.atan2(Math.max(45, ty + 14 - y), Math.max(80, (tx - x) * f)), sd = rnd(0, 99); zapSfx(.5); whoosh();
    dan(a, { x, y, vx: Math.cos(k) * 17 * f, vy: Math.sin(k) * 17, r: 24, dai: 4, ve(x, y, t, q, D) { if (D[2]) for (const s of [-18, 18]) sam(D[2][0] - Math.sin(q) * s, D[2][1] + Math.cos(q) * s, x, y, { w: 2, c: C, amp: 9, seed: sd + s + (t >> 1) }); trang(x - Math.cos(q) * 26, y - Math.sin(q) * 26, q, 40, C, sd + (t >> 1)); },
      trung(x, y) { if (trung(a, d, { kind, kb: 4 })) { shake = 9; const s = rnd(0, 9); add(10, t => { for (let j = 0; j < 4; j++) sam(x, y, x + Math.cos(j * 1.57 + s) * 60, y + Math.sin(j * 1.57 + s) * 60, { w: 3, c: C, amp: 12, seed: s + j + (t >> 1) }); }); } }, dat(x) { crackle(x, 60, a.form, 26); spikes(x, [f], 3, 24, 44, a.form); } }); };

  them(1, {
    ku: { n: 'Lôi Nguyệt Trảm', k: [
      [8, P(A1, 'kj', 0), { fn: a => treo(a, 16) }],
      [14, P(A1, 'kj', 1, { x: 0 }), { fn: a => chem(a, 0, 128, 'down', VOLT[1]) }],
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thiên Lôi Phủ', k: [
      [12, P(A1, 'kj', 0, { torso: -16 }), { say: 'Xuống!', fn(a) { treo(a, 12, .8); const sd = rnd(0, 99); zapSfx(.6); add(14, t => { const [x, y] = axeNow(a).mid; sam(x + 30, -14, x, y, { w: 5, c: VOLT[1], amp: 20, seed: sd + (t >> 1), fork: .4 }); disc(x, y, 10 + t, 'rgba(127,216,255,.4)'); }); } }],
      [60, P(A1, 'kj', 1, { torso: 34, aF: 44, fF: 48, axA: 84, tL: -24, kL: -80, tR: 50, kR: -40, x: 0 }), { fn(a) { const sd = rnd(0, 99); lao(a, { v: 16, ve(t, x, y) { for (const d of [-22, 0, 22]) sam(x + d, y - 260, x + d * .4, y - 110, { w: d ? 2 : 4, c: VOLT[1], amp: 14, seed: sd + d + (t >> 1) }); }, xong(a, x) {
        const X = x + 40 * a.face; zapSfx(1); thud(1); no(X, .8, '#dff6ff', '#1d5fb0'); flash = 6; beam(X, 30, 20, 1); crackle(X, 150, 1, 50); spikes(X, [-1, 1], 6, 28, 84, 1); if (gan(X, 155, 300)) { trung(a, 252, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 10); }
      } }); } }],
      [24, P(A1, 'kj', 1, KHUYU)]] },
    vi: { n: 'Vạn Lôi Quy Nhất', k: [
      [24, P(A1, 'i', 1, { x: 0 }), { dark: 200, say: 'Bão, tới đây.', fn(a) { ten('VẠN LÔI QUY NHẤT', '#eaf8ff', '#1d5fb0'); const sd = rnd(0, 99); zapSfx(.9); add(30, t => { const [x, y] = axeNow(a).mid; if (t % 6 < 4) sam(x + Math.sin(sd) * 60, -14, x, y, { w: 6, c: VOLT[1], amp: 26, seed: sd + (t >> 1), fork: .5 }); disc(x, y, 8 + t * .7, 'rgba(127,216,255,.35)'); disc(x, y, 5 + t * .25, '#ffffff'); }); } }],
      [88, P(A1, 'i', 1, { x: 0, torso: -12 }), { fn(a) {
        const v = dm, x0 = v.x, sd = rnd(0, 99), N = 9; let got = 0;
        add(92, t => { if (t < 78) { const k = 1 - Math.min(1, t / 78); for (const [m, w] of [[1, 3], [.66, 2]]) { g.strokeStyle = t % 4 < 2 ? '#ffffff' : VOLT[1].m; g.lineWidth = w; g.beginPath(); g.ellipse(x0, GY, (54 + 190 * k) * m, (54 + 190 * k) * m * .2, 0, 0, 6.284); g.stroke(); } } // vòng ngắm siết lại
            const [ax, ay] = axeNow(a).mid; if (t < 76) for (let i = 0; i < 3; i++) sam(ax, ay, ax + Math.cos(i * 2.1 + t * .4) * 34, ay + Math.sin(i * 2.1 + t * .4) * 34, { w: 2, c: VOLT[1], amp: 7, seed: sd + i + t }); },
          t => { for (let i = 0; i < N; i++) if (t === 8 + i * 7) { const d = (N - i) * 24 * (i % 2 ? 1 : -1), x = clamp(x0 + d, 40, W - 40); zapSfx(.5); shake = 9; crackle(x, 60, 1, 30); dust(x, GY, 5, 0, 7); const s = sd + i * 17; add(12, q => { g.globalAlpha = 1 - q / 13; sam(x + 40 * Math.sin(s), -14, x, GY, { w: q < 5 ? 7 : 4, c: VOLT[1], amp: 22, seed: s + (q >> 1), fork: .4 }); g.globalAlpha = 1; }); const h = gan(x0, 190, 270); if (!got && i > 0 && h) got = trung(a, 18) ? 1 : 0; else if (got) trung(a, 13); }
            if (got && t < 78 && v.hp > 0) { giu(v); v.x = lerp(v.x, x0, .2); v.alt = lerp(v.alt, 40, .1); }
            if (t === 78) { flash = 12; stop = 7; shake = 30; thud(1); zapSfx(1); beam(x0, 74, 34, 1); BOPHIM.bung(x0, GY - 50, 150, [VOLT[1].m, VOLT[1].d], 'set'); crack(x0, true); crackle(x0, 230, 1, 60); spikes(x0, [-1, 1], 9, 32, 120, 1); debris(x0, GY - 6, 24); punch(.1, 20, x0, GY - 90); if (gan(x0, 120, 400)) { trung(a, 222, { kind: 'launch', kb: 7, tu: x0 }); if (v.hp > 0) fling(v, 7 * Math.sign(v.x - a.x || 1), 13); } } });
      } }],
      [22, P(A1, 'i', 3, { x: 0 })]] }
  });

  them(2, {
    ku: { n: 'Kim Lôi Song Nguyệt', k: [
      [6, P(A2, 'kj', 0), { fn: a => treo(a, 24) }],
      [9, P(A2, 'kj', 1, { x: 0, torso: 16 }), { fn: a => chem(a, 0, 68, 0, VOLT[2]) }],
      [9, P(A2, 'kj', 1, { x: 0, torso: 28, aF: 30, fF: 38, axA: 84 }), { fn: a => chem(a, 1, 72, 'down', VOLT[2]) }],
      [8, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thiên Phạt', k: [
      [10, P(A2, 'kj', 0, { torso: -16 }), { say: 'Quỳ.', fn(a) { treo(a, 10, .8); const sd = rnd(0, 99); zapSfx(.7); add(12, t => { const [x, y] = axeNow(a).mid; for (const d of [-60, 40]) sam(x + d, -14, x, y, { w: 5, c: VOLT[2], amp: 20, seed: sd + d + (t >> 1), fork: .4 }); disc(x, y, 12 + t, 'rgba(255,215,94,.4)'); }); } }],
      [60, P(A2, 'kj', 1, { torso: 34, aF: 44, fF: 48, axA: 104, tL: -24, kL: -80, tR: 50, kR: -40, x: 0 }), { fn(a) { const sd = rnd(0, 99); lao(a, { v: 18, ve(t, x, y) { for (const d of [-26, 0, 26]) sam(x + d, y - 280, x + d * .4, y - 110, { w: d ? 3 : 5, c: VOLT[2], amp: 14, seed: sd + d + (t >> 1) }); }, xong(a, x) {
        const X = x + 40 * a.face; zapSfx(1); thud(1); no(X, 1, '#fff6cf', '#a8620c'); flash = 7; for (const d of [-110, 0, 110]) beam(X + d, d ? 18 : 40, 22, 2); crackle(X, 200, 2, 54); spikes(X, [-1, 1], 8, 30, 110, 2); if (gan(X, 175, 300)) { trung(a, 272, { kind: 'launch', kb: 7, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 11); }
      } }); } }],
      [20, P(A2, 'kj', 1, { ...KHUYU, axA: 100 })]] },
    wi: { n: 'Lôi Ngục', k: [
      [10, P(A2, 'sj', 0, { x: 0 }), { say: 'Hết đường chạy.', dark: 90 }],
      [74, P(A2, 'sj', 1, { x: 0, tR: 68, kR: -14, tL: -62, kL: -20, aF: 34, fF: 40, axA: 96 }), { fn(a) { // sáu cột sét dựng quanh địch, khép dần rồi chập làm một
        const v = dm, x0 = v.x, sd = rnd(0, 99); let got = 0; shake = 12; crackle(a.x + 50 * a.face, 80, 2, 40);
        const R = t => lerp(168, 34, ease(clamp((t - 18) / 46, 0, 1)));
        const nua = sau => t => { if (t >= 66) return; const u = Math.min(1, t / 8); for (let i = 0; i < 6; i++) { const k = i * 1.047 + t * .045, z = Math.sin(k); if ((z < 0) !== sau) continue; const x = x0 + Math.cos(k) * R(t), y = GY + z * 13; sam(x, y - 250 * u, x, y, { w: z > 0 ? 6 : 4, c: VOLT[2], amp: 11, seed: sd + i * 13 + (t >> 1) }); disc(x, y, 6, '#ffffff'); } if (!sau && t > 10) for (const h of [60, 150]) sam(x0 - R(t), GY - h, x0 + R(t), GY - h, { w: 2, c: VOLT[2], amp: 9, seed: sd + h + (t >> 1) }); };
        add(80, nua(true), () => { }, 1); add(80, nua(false), t => {
          if (t === 9) got = gan(x0, 140, 240) && trung(a, 30) ? 1 : 0; if (t % 9 === 0 && t < 60) zapSfx(.3); if (!got || v.hp <= 0) return;
          if (t < 66) { giu(v); v.x = lerp(v.x, x0, .15); v.alt = lerp(v.alt, 40, .1); if (t > 14 && t % 9 === 0) { trung(a, 17); shake = 7; } }
          if (t === 66) { flash = 9; stop = 5; shake = 24; thud(1); zapSfx(1); beam(x0, 56, 28, 2); dome(x0, 150, 20, 2); crack(x0, true); trung(a, 136, { kind: 'launch', kb: 6, tu: x0 }); if (v.hp > 0) fling(v, 5 * a.face, 12); }
        });
      } }],
      [12, P(A2, 'sj', 2, { x: 0 })]] }
  });
}
