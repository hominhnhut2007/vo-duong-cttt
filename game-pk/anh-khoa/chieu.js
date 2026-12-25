/* Chiêu mới của Anh Khoa: K+U, K+I ở hai dạng. W+I dạng 1 là Khoá Màn Hình (qz). Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu } = BOPHIM; BOPHIM.hs = [2.5, 2.05, 1];
  const NEM = { torso: 26, aF: 48, fF: 60, aB: 30, fB: 50, x: 0, tL: -20, kL: -64, tR: 48, kR: -30 }, KHUYU = { torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, aF: 30, fF: 44, aB: 10, fB: 30, x: 0 };
  them(1, {
    ku: { n: 'Đá Tảng Chéo Trời', k: [
      [9, P(A1, 'kj', 0), { fn: a => treo(a, 18) }],
      [14, P(A1, 'kj', 1, { ...NEM, rock: 0 }), { fn(a) { const f = a.face, [tx, ty] = nguc(), x = a.x + 30 * f, y = GY - a.alt - 150, k = Math.atan2(Math.max(60, ty + 30 - y), Math.max(70, (tx - x) * f)), sd = rnd(0, 99); whoosh();
        dan(a, { x, y, vx: Math.cos(k) * 14 * f, vy: Math.sin(k) * 14, r: 26, dai: 5, ve(x, y, t, q, D) { lowres(w => { if (D[4]) tail(w, x, y, D[4][0] - x, D[4][1] - y, 24, 90, t, FXP.gl); boulder(w, x, y, 27, t * .3 * f, sd); bits(w, x, y, 44, 6, sd + (t >> 1), LCOL, 8); }); }, trung(x, y) { if (trung(a, 126, { kind: 'down', kb: 5 })) { shake = 12; debris(x, y, 12, '#8a8478'); } }, dat(x) { no(x, .5, '#38e8ff', '#5a1a9a'); debris(x, GY - 6, 10, '#8a8478'); if (gan(x, 80, 60)) trung(a, 74, { tu: x }); } }); } }],
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Sập Khung Hình', k: [
      [11, P(A1, 'kj', 0, { rock: 0 }), { say: 'Đang tải… rớt mạng!', fn(a) { treo(a, 11, .85); zapSfx(); add(11, t => marquee(a.x, GY - a.alt - 96, 130 + t * 3, 200, t * 3)); } }],
      [60, P(A1, 'kj', 0, { rock: 0, torso: 6, tL: 24, kL: -46, tR: 56, kR: -20, aF: 96, fF: 130, aB: -80, fB: -50 }), { fn: a => lao(a, { v: 14, ve(t, x, y) { win(x, y + 34, 190, 78, 'khung_hinh.exe', 'Không phản hồi', 1, {}); for (const d of [-70, 0, 70]) line(x + d, y - 100, x + d, y - 210, 3, d ? '#ff4fd8' : '#38e8ff'); }, under: 1, xong(a, x) {
        thud(1); zapSfx(); flash = 6; no(x, 1, '#38e8ff', '#b14cff'); loiBlast(x, GY - 40, 110); tear(12, 30); add(20, t => { if (t < 9) win(x, GY - 40, 190, 78, 'khung_hinh.exe', 'Không phản hồi', 1, {}); else lowres(q => bits(q, x, GY - 60, 60 + t * 7, 26, 3 + (t >> 1), LCOL, 13)); }, () => { }, 1); if (gan(x, 145, 190)) { trung(a, 246, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 10); }
      } }) }],
      [22, P(A1, 'kj', 1, { ...KHUYU, rock: 0 })]] }
  });
  them(2, {
    ku: { n: 'Nhấp Đúp', k: [
      [7, P(A2, 'kj', 0), { fn: a => treo(a, 30) }],
      [26, P(A2, 'kj', 1, { x: 0, torso: 16 }), { fn(a) { // con trỏ khổng lồ nhấp hai cái lên người địch
        const f = a.face; let X = dm.x, Y = nguc()[1]; add(30, t => { const d = t < 6 ? 90 * (1 - t / 6) : (t === 8 || t === 9 || t === 18 || t === 19) ? -8 : 12, x = X - 10 - d * f * .5, y = Y - 20 - d; lowres(q => cursor(q, x, y, 4.2)); for (const h of [8, 18]) { const q = t - h; if (q >= 0 && q < 9) for (const [r, c] of [[1, '#38e8ff'], [.62, '#ff4fd8']]) ring(X, Y, (14 + q * 11) * r, Math.max(1, 6 - q * .6), c); } marquee(X, Y, 96, 150, t * 2); },
          t => { if (t < 7) { X = dm.x; Y = nguc()[1]; } if (t === 8 || t === 18) { zapSfx(); shake = 9; if (Math.abs(dm.x - X) < 74 && Math.abs(nguc()[1] - Y) < 120 && trung(a, t === 8 ? 62 : 74, { kind: t === 18 ? 'down' : 0 })) hitLoi(X, Y, .6, 60, 0); } });
      } }],
      [8, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Rớt Hệ Thống', k: [
      [10, P(A2, 'kj', 0), { say: 'Xuống cấp.', fn(a) { treo(a, 10, .9); zapSfx(); tear(8, 20); } }],
      [60, P(A2, 'kj', 1, { x: 0, torso: 34, tL: -24, kL: -78, tR: 50, kR: -40 }), { fn(a) { const x9 = a.x; lao(a, { v: 17, ve(t, x, y) { for (let i = 1; i < 6; i++) { g.globalAlpha = .75 - i * .12; win(x - i * 5 * a.face, y - 60 - i * 34, 116 - i * 7, 64, 'loi_' + i, '', 1, { plain: 1 }); } g.globalAlpha = 1; }, under: 1, xong(a, x) {
        thud(1); zapSfx(); flash = 7; invert(); no(x, 1.1, '#ff4fd8', '#8a3cf0'); loiBlast(x, GY - 40, 150, { up: 1 }); tear(16, 44); [-120, 0, 120].forEach((d, i) => add(34, t => { const q = t - i * 3; if (q < 0) return; const u = Math.min(1, q / 7); g.globalAlpha = Math.min(1, (34 - t) / 9); win(x + d, lerp(-40, GY - 34, u * u), 104, 62, ERR[i], '', 1, { plain: 1 }); g.globalAlpha = 1; })); if (gan(x, 170, 220)) { trung(a, 268, { kind: 'launch', kb: 7, tu: x }); if (dm.hp > 0) fling(dm, 7 * Math.sign(dm.x - x || 1), 11); }
      } }); } }],
      [22, P(A2, 'kj', 1, { ...KHUYU })]] }
  });

  /* S+J đánh thường; nhiễu và cửa sổ lỗi sang S+U */
  BOPHIM.thuong(1, { n: 'Gạt Trụ', k: [[5, { torso: 20, ...CROUCH, rock: 1 }], [5, { torso: -6, tL: -60, kL: -20, tR: 90, kR: 80, fR: 20, aF: 20, fF: 60, aB: -60, fB: -20, x: 34, rock: 1 }, { hit: [38, 175, 4, 'down'], sp: 1, fn: a => BOPHIM.quet(a, '#ffffff', '#c8b0ff') }], [11, { torso: 10, ...CROUCH, x: 32, rock: 1 }]] }, ['sj', 'su', 12]);
  BOPHIM.thuong(2, { n: 'Vuốt Quét Đất', k: [[4, { torso: 22, ...CROUCH, aF: -40, fF: -14, aB: -40, fB: 0, cl: 1.2 }], [4, { torso: 36, head: -10, ...CROUCH, aF: 44, fF: 40, aB: -60, fB: -30, x: 24, cl: 1.35 }, { hit: [48, 185, 4, 'down'], sp: 1, fn: a => BOPHIM.quet(a, '#ffffff', '#b14cff', 112) }], [11, { torso: 28, ...CROUCH, aF: 52, fF: 56, aB: -50, fB: -20, x: 24, cl: 1.2 }]] }, ['sj', 'su', 16]);
}
