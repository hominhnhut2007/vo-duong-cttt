/* Chiêu mới của Hồ Bố: K+U, K+I ở hai dạng, tuyệt chiêu dạng 1 (W+I), chiêu W+I dạng 2. Khung chung: shared/bo-phim.js */
{
  const { P, them, trung, nguc, gan, treo, lao, dan, no, giu, ten } = BOPHIM; BOPHIM.hs = [1.4, 2.95, 1];
  const KHUYU = { torso: 28, tL: -46, kL: -64, tR: 60, kR: 4, x: 0 }, VANG = '#ffd94a';
  const NEM = { torso: 26, aF: 50, fF: 58, aB: -60, fB: -20, x: 0, tL: -20, kL: -64, tR: 48, kR: -30 };

  them(1, {
    ku: { n: 'Phi Xích', k: [
      [8, P(A1, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 24) }],
      [18, P(A1, 'kj', 0, NEM), { fn(a) {
        const f = a.face, [tx, ty] = nguc(), y0 = GY - a.alt - 104, k = Math.atan2(clamp(ty + 20 - y0, 40, 400), Math.max(70, (tx - a.x) * f)); let len = 0, ok = 0;
        add(24, t => { const [x, y] = handOf(a), x1 = a.x + (40 + Math.cos(k) * len) * f, y1 = Math.min(GY - 6, y0 + Math.sin(k) * len); if (len > 0) chain(x, y, x1, y1, { sag: t > 10 ? 14 : 0, size: 1.15, tip: 'blade', glow: true }); },
          t => { len = t <= 9 ? t * 46 : Math.max(0, len - 34); const x1 = a.x + (40 + Math.cos(k) * len) * f, y1 = y0 + Math.sin(k) * len, [cx, cy] = nguc(); if (!ok && t <= 10 && Math.abs(cx - x1) < 46 && Math.abs(cy - y1) < 92) { ok = 1; if (trung(a, 122, { kind: 'down' })) { burstFx(cx, cy, 62, '#fff1b0'); shake = 9; if (dm.hp > 0) fling(dm, -5 * f, 3, { bounces: 0 }); } } if (t === 9 && y1 > GY - 20) { dust(x1, GY, 6, f, 7); crack(x1, 0); } });
      } }],
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Chùy Rơi', k: [
      [11, P(A1, 'kj', 0, { aF: 156, fF: 184, torso: -12 }), { say: 'Đỡ đi!', fn(a) { treo(a, 11, .8); add(11, t => { const [x, y] = handOf(a), q = t * .75; chain(x, y, x + Math.cos(q) * 92, y - 30 + Math.sin(q) * 34, { size: 1.35, tip: 'ball', glow: true }); }); } }],
      [60, P(A1, 'kj', 0, { ...NEM, torso: 32, aF: 34, fF: 38, tL: -24, kL: -80 }), { fn: a => lao(a, { v: 15, ve(t, x, y) { const [hx, hy] = handOf(a), by = Math.min(GY - 24, hy + 80); chain(hx, hy, x + 44 * a.face, by, { size: 1.5, tip: 'ball', glow: true }); for (const d of [-20, 20]) line(x + d, y - 120, x + d, y - 230, 3, '#fff1b0'); }, xong(a, x) {
        const X = x + 36 * a.face; no(X, 1, '#fff1b0', '#c08a2a'); flash = 5; rubble(X, GY - 8, 16); burstFx(X, GY - 30, 150, '#fff1b0'); if (gan(X, 145, 170)) { trung(a, 250, { kind: 'launch', kb: 5, tu: x }); if (dm.hp > 0) fling(dm, 5 * Math.sign(dm.x - x || 1), 11, { bounces: 2 }); }
        add(22, t => { const [hx, hy] = handOf(a); chain(hx, hy, X, GY - 18, { size: 1.5, sag: 8, tip: 'ball' }); });
      } }) }],
      [24, P(A1, 'sj', 1, KHUYU)]] },
    vi: { n: 'Tứ Xích Phong Ấn', k: [
      [20, P(A1, 'wi', 0, { x: 0 }), { dark: 190, say: 'Đứng im đó.', fn: () => ten('TỨ XÍCH PHONG ẤN', '#ffe9a0', '#b0641c') }],
      [84, P(A1, 'kj', 0, { torso: -8, tL: -30, kL: -10, tR: 34, kR: 14, aF: 86, fF: 128, x: 0 }), { fn(a) {
        const v = dm, x0 = v.x, G = [[-250, 20], [250, 20], [-250, GY - 6], [250, GY - 6]]; let got = 0;
        add(86, t => { const c = nguc(v), q = t > 74 ? (86 - t) / 12 : 1; if (t < 8 && !got) for (const [dx, y] of G) disc(x0 + dx, y, 20 - t, '#2a1c10'); g.globalAlpha = q;
            G.forEach(([dx, y], i) => { const u = clamp((t - i * 3) / 7, 0, 1), X = got ? c[0] : x0, Y = got ? c[1] : GY - 104; if (u > 0) { const w = got && t > 24 ? Math.sin(t * 1.7 + i) * 3 : 0; chain(x0 + dx, y, lerp(x0 + dx, X, u), lerp(y, Y + (i > 1 ? 26 : -26), u) + w, { size: 1.25, tip: u < 1 ? 'blade' : 'ring', glow: true }); } });
            g.globalAlpha = 1; if (got && t > 22 && t < 74) { ring(c[0], c[1], 46 + Math.sin(t / 2) * 3, 4, '#fff1b0'); if (t % 5 < 2) bolt(c[0] + rnd(-60, 60), c[1] - 90, c[0], c[1], VANG); } },
          t => {
            if (t === 14) { got = gan(x0, 130, 260) && trung(a, 26) ? 1 : 0; shake = 14; if (got) { flash = 4; burstFx(...nguc(v), 90, '#fff1b0'); } }
            if (!got || v.hp <= 0) return; if (t < 74) { giu(v); v.alt = lerp(v.alt, 78, .14); v.x = x0 + (t % 4 < 2 ? 1.5 : -1.5); }
            if (t > 20 && t < 66 && t % 7 === 0) { trung(a, 14); shake = 7; sparks(...nguc(v), VANG, 6); }
            if (t === 72) { const f = v.x > a.x ? 1 : -1; a.face = f; v.x = clamp(a.x + 92 * f, 70, W - 70); v.alt = 20; } // giật thẳng về trước mặt
          });
      } }],
      [8, P(A1, 'j1', 1, { x: 26 }), { fn(a) { const v = dm, f = a.face; if (Math.abs(v.x - a.x) > 190 || v.hp <= 0) return; flash = 10; stop = 7; if (trung(a, 215, { kind: 'launch', kb: 14 })) { burstFx(v.x, GY - 110, 200, '#fff1b0'); shake = 28; punch(.1, 20, v.x, GY - 110); if (v.hp > 0) fling(v, 18 * f, 8, { bounces: 2, onWall: () => { crack(v.x, true); shake = 20; } }); for (let i = 0; i < 4; i++) bolt(a.x + 40 * f, GY - 110, v.x + 120 * f, GY - 190 + i * 50, VANG); } } }],
      [22, P(A1, 'j1', 2, { x: 26 })]] }
  });

  /* dạng 2: vòng Luân. sat() vẽ một vòng, tham số cuối là đang nóng sáng */
  const bui = ['#fff6d8', '#ffc24a', '#c8641a'], vanh = (x, y, rx, ry, w, c) => { g.strokeStyle = c; g.lineWidth = Math.max(1, w); g.beginPath(); g.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, 7); g.stroke(); };
  them(2, {
    ku: { n: 'Song Luân Phi Hạ', k: [
      [8, P(A2, 'kj', 0, { aF: 146, fF: 176 }), { fn: a => treo(a, 28) }],
      [24, P(A2, 'kj', 0, NEM), { fn(a) { // hai vòng bay chéo xuống, lượn hai phía rồi về tay
        const f = a.face, [tx, ty] = nguc(), y0 = GY - a.alt - 84, x0 = a.x + 36 * f, dx = clamp((tx - x0) * f, 70, 330) * f, dy = Math.min(GY - 14, ty) - y0;
        for (const i of [0, 1]) { let x = x0, y = y0, hit = 0; const D = [], t0 = i * 6, n = 30;
          add(40, t => { const q = t - t0; if (q < 0 || q > n) return; D.forEach(([u, v], j) => { g.globalAlpha = .34 - j * .06; sat(u, v, 1.15, 1, j * .5 + t * .6, true); }); g.globalAlpha = 1; sat(x, y, 1.35, 1, t * .6, true); },
            t => { const q = (t - t0) / n; if (q < 0 || q > 1) return; const u = Math.sin(q * Math.PI), s = (i ? 1 : -1) * Math.sin(q * Math.PI * 2) * 34; D.unshift([x, y]); if (D.length > 5) D.pop(); x = x0 + (a.x + 36 * f - x0) * q + dx * u; y = Math.min(GY - 12, y0 + dy * u + s); const [cx, cy] = nguc(); if (!hit && Math.abs(cx - x) < 44 && Math.abs(cy - y) < 74) { hit = 1; if (trung(a, 66, { kind: i ? 'down' : 0, kb: 3 })) { sparks(cx, cy, bui[1], 10); shake = 7; } } }); }
      } }],
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thiên Luân Giáng', k: [
      [12, P(A2, 'kj', 0), { say: 'Hạ!', fn(a) { treo(a, 12, .8); add(12, t => { for (let i = 0; i < 5; i++) sat(a.x + Math.cos(i * 1.257 + t * .4) * (70 - t * 3), GY - a.alt - 60 + Math.sin(i * 1.257 + t * .4) * 26, 1.1, 1, t * .4 + i, true); }); } }],
      [60, P(A2, 'kj', 0, { torso: 6, tL: 24, kL: -46, tR: 56, kR: -20, aF: 40, fF: 70, aB: -60, fB: -30, x: 0 }), { fn: a => lao(a, { v: 15, ve(t, x, y) { for (let i = 0; i < 4; i++) sat(x, y + 10 - i * 7, 2.6 - i * .35, 1, 0, true); for (const d of [-40, 0, 40]) line(x + d, y - 100, x + d, y - 200, 3, d ? bui[1] : bui[0]); }, under: 1, xong(a, x) {
        thud(1); no(x, 1, bui[0], bui[2]); flash = 6; add(24, t => { const k = ease(t / 24); g.globalAlpha = 1 - t / 24; for (const [m, w, c] of [[1, 9, bui[2]], [1, 5, bui[1]], [.97, 2, '#ffffff'], [.64, 4, bui[1]]]) vanh(x, GY - 4, 240 * k * m, 40 * k * m, w, c); g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const q = i * 1.047 + t * .25; sat(x + Math.cos(q) * 210 * k, GY - 20 - Math.sin(k * 3.1) * 60, 1.3, 1 - k, t * .6, true); } }); if (gan(x, 165, 200)) { trung(a, 262, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 10, { bounces: 1 }); }
      } }) }],
      [22, P(A2, 'kj', 0, { torso: 28, tL: -62, kL: -20, tR: 68, kR: -14, aF: 30, fF: 50, x: 0 })]] },
    wi: { n: 'Luân Từ Trường', k: [
      [14, P(A2, 'u', 0), { say: 'Hút!', dark: 80 }],
      [72, P(A2, 'u', 1), { fn(a) { // năm vòng rời tay bay quanh địch, từ trường giữa các vòng nhấc địch lên và giật liên tục rồi sập vào nổ
        const v = dm, x0 = v.x, NO = 66, H = handOf(a); let got = 0, het = 0;
        const tam = () => got ? nguc(v) : [x0, GY - 84], R = t => t > 58 ? lerp(104, 18, ease(clamp((t - 58) / 8, 0, 1))) : 104 + Math.sin(t * .2) * 6;
        const V = (t, sau) => { if (het || t >= NO) return; const [cx, cy] = tam(), r = R(t), al = got ? 1 : clamp((NO - t) / 14, 0, 1), u = ease(clamp((t - 8) / 8, 0, 1));
          g.save(); if (u > 0) { g.lineCap = 'butt'; g.setLineDash([16, 7]); g.lineDashOffset = -t * 3; // đường sức chạy từ đỉnh xuống chân, nửa sau vẽ sau lưng địch
            for (let i = 0; i < 3; i++) for (const d of sau ? [-1] : [1]) for (const [w, c] of [[6, 'rgba(255,140,20,.3)'], [2, i % 2 ? '#fff6d8' : '#ffc24a']]) { const q = r * (.42 + i * .3) * u; g.globalAlpha = al * (.85 - i * .2); g.strokeStyle = c; g.lineWidth = w; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(cx + m * q * .52, cy, q * .52, q * .78, 0, d > 0 ? 0 : Math.PI, d > 0 ? Math.PI : Math.PI * 2); g.stroke(); } }
            g.setLineDash([]); } g.restore();
          const N = []; for (let i = 0; i < 5; i++) { const w = i * 1.257 + t * .17, z = Math.sin(w), n = (i - 2) * .3, X = Math.cos(w) * r, Y = z * r * .34, k = ease(clamp((t - i) / 10, 0, 1)); N.push([lerp(H[0], cx + X * Math.cos(n) - Y * Math.sin(n), k), lerp(H[1], cy + X * Math.sin(n) + Y * Math.cos(n), k), z]); }
          N.forEach(([x, y, z], i) => { if (z < 0 !== !!sau) return; sat(x, y, 1.25 + z * .3, al, t * .35 + i, true); if (got && t > 14 && (t + i * 3) % 6 < 3) bolt(x, y, cx, cy, i % 2 ? '#fff6d8' : VANG); }); };
        add(NO, t => V(t, 1), () => { }, 1); add(80, t => V(t, 0), t => {
          if (het) return; if (!got) { if (t >= 13 && t <= 40 && gan(x0, 90, 200) && trung(a, 30)) { got = t; shake = 10; thud(.6); } return; } // bước vào từ trường lúc nó còn mạnh cũng dính
          if (v.hp <= 0) { het = 1; return; }
          if (t < NO) { giu(v); v.x = lerp(v.x, x0, .2) + (t % 4 < 2 ? 1.2 : -1.2); v.alt = lerp(v.alt, 46, .1); if (t > got + 4 && t < 63 && (t - got) % 6 === 0) { trung(a, 15, { kind: 'soft' }); shake = 7; sparks(...nguc(v), bui[1], 7); } }
          if (t === NO) { flash = 7; shake = 22; thud(1); const c = nguc(v); trung(a, 122, { kind: 'launch', kb: 5 }); if (v.hp > 0) fling(v, 6 * a.face, 11, { bounces: 1 }); burstFx(...c, 150, bui[0]); add(26, q => { const k = ease(q / 26); for (let i = 0; i < 5; i++) { const n = i * 1.257 - 1.57; sat(c[0] + Math.cos(n) * 220 * k, c[1] + Math.sin(n) * 160 * k, 1.6, 1 - k, q * .5 + i, true); } }); }
        });
      } }],
      [12, P(A2, 'u', 2)]] }
  });

  /* Nối chiêu: người chơi tự chọn thứ tự. Đòn trúng thì trong suốt phần thu bấm chiêu khác là nối; bấm sớm thì nhớ NHO khung rồi tự ra đúng nhịp, khỏi phải đập phím. */
  const NHO = 16; let cho = null;
  const dau = () => ['hit', 'launch', 'down', 'stun', 'lose', 'win'].includes(me.an);
  BOPHIM.noi = n => {
    if (FREE.includes(me.an) || !me.landed) return false; const S = me.set();
    if (S[n] && S[n].moi) return !['ku', 'ki'].includes(n) && !me.chain.includes(n) && (/^j[1-5]$|^sj$/.test(me.an) || SP.includes(me.an) && me.i >= (CHO_NOI[me.form][me.an] ?? 1));
    return canCancel(doiChieu(n));
  };
  BOPHIM.som = n => {
    if (cut || over || ult || n === 'tf' || n === 'cap' || n === 'ku' || n === 'ki' || me.alt > 0 || dau()) { cho = null; return false; }
    if (n === 'j' && /^j\d$/.test(me.an)) { cho = null; return false; } // chuỗi J đã có chỗ nhớ riêng
    if (FREE.includes(me.an) ? n === 'j' || n === 'dash' || !(me.skCd > 0) : BOPHIM.noi(n)) { cho = null; return false; }
    cho = { n, t: NHO, me }; return true;
  };
  BOPHIM.lay = () => {
    if (!cho || cho.me !== me) return cho = null; // sang hiệp mới thì bỏ
    const doi = me.landed && me.i < ((CHO_NOI[me.form] || {})[me.an] ?? 0); /* chiêu đã trúng, còn đánh dở nhịp: giữ lệnh */ if (dau() || cut || over || !doi && --cho.t < 0) return cho = null;
    if (FREE.includes(me.an) ? !(me.skCd > 0) || cho.n === 'j' || cho.n === 'dash' : BOPHIM.noi(cho.n)) { const n = cho.n; cho = null; return n; }
    return null;
  };
}
