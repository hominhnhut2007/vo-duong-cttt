/* Cảnh biến hình của Idol (J+K, 3 vạch): đi đá banh, tróc da chân, đem phơi khô, ăn giòn rụm, mắt thức tỉnh sấm sét, sức mạnh quá lớn nên xé toạc áo.
 * da: đá banh · troc: tróc da chân · phoi: phơi nắng · an: ăn · mat: mắt thức tỉnh · xe: xé áo · ra: dạng 2 bước ra, sóng khí đánh bật địch · end */
const CUT = { troc: 66, phoi: 112, an: 158, mat: 204, xe: 256, ra: 308, end: 346 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0; cut = { t: seenCut ? CUT.an : 0, nhanh: seenCut }; seenCut = true; // lần sau trong trận vào thẳng đoạn ăn
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); if (Math.abs(dm.x - me.x) < 150) me.x = clamp(dm.x - 210 * me.face, 70, W - 70); $('name').textContent = 'Thức Tỉnh';
}
function goForm2() { me.form = 2; me.ap = 0; theme(2); me.pose = { ...IDLES[2] }; me.play('idle'); }
const GONG = { torso: -8, head: -14, aF: 40, fF: 66, aB: -46, fB: -14, ...CROUCH }; // gồng, hai tay dang
function cutPose(t) { return me.form === 1 ? { ...IDLES[1] } : t < CUT.ra + 16 ? { ...IDLES[2], ...GONG, shout: 1 } : mix({ ...IDLES[2], ...GONG }, { ...IDLES[2] }, smooth(kq(t, CUT.ra + 16, CUT.end - 4))); }
function cutStep() {
  const t = ++cut.t, C = CUT; dark = t < C.ra ? 14 : 5; if (flash) flash--; if (shake) shake--; me.vy = me.alt = 0;
  if (t === 34) { thud(.8); shake = 8; } if (t === C.troc) keu('vach', .8); if (t > C.troc + 10 && t < C.phoi - 6 && t % 9 === 0) keu('rac', .6, 1.3); if (t === C.phoi) keu('gio', .8); if (t > C.an + 12 && t < C.an + 40 && t % 8 === 0) { keu('rac', .9, 1 + (t % 3) * .1); shake = 3; }
  if (t === C.mat) hum(); if (t === C.mat + 20) { flash = 9; shake = 20; keu('setto', 1); } if (t > C.mat + 20 && t < C.xe && t % 9 === 0) keu('zap', .7); if (t === C.xe) hum(); if (t === C.xe + 18) { flash = 10; shake = 34; thud(1); keu('xe', 1); keu('gam', .8); }
  if (t === C.ra) { fx = []; goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); buttons(); flash = 8; shake = 34; thud(1); keu('sieu', 1); BOPHIM.bung(me.x, GY - 60, 170, PAL.khi, 'set', { up: 1 }); crack(me.x, true, '#7fe0ff'); debris(me.x, GY - 6, 12); say('Áo chật quá!', 80); }
  if (t === C.ra + 4) { hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; } if (t > C.ra) dm.step();
  if (t >= C.end) { cut = null; me.alt = 0; me.play('idle'); $('name').textContent = ''; }
}
/* bàn chân trần nhìn từ dưới lên, hoạt hình; k: phần da đã bong */
const DA = ['#fff0d8', '#f0cfa0', '#d8a870', '#a87848'];
function banChan(q, x, y, s, k) {
  q.save(); q.translate(x, y); q.scale(s, s); q.rotate(-.12); const than = (d, c) => { poly(q, [[-34 - d, -52], [-24, -70 - d], [22, -70 - d], [36 + d, -50], [32 + d, -8], [22 + d, 30], [26 + d, 62], [14, 84 + d], [-14, 84 + d], [-26 - d, 62], [-20 - d, 24], [-32 - d, -14]], c); [[-25, -84, 14], [-4, -90, 10], [12, -87, 9], [25, -80, 8], [36, -70, 7]].forEach(([a, b, r]) => dot(q, a, b, r + d, c)); };
  than(4, V_); than(0, '#f0b890'); poly(q, [[-26, -50], [20, -54], [26, -30], [-24, -26]], '#ffd0b0'); poly(q, [[-14, 48], [14, 48], [14, 72], [-14, 72]], '#ffd0b0'); poly(q, blob(-2, -38, 20 * k, .5, 4, 14, .7), '#e87a6a'); poly(q, blob(2, 58, 15 * k, .5, 9, 12, .8), '#e87a6a');
  for (let i = 0; i < 6; i++) { const a = -1.2 + i * .5, L = 30 * k; if (L < 4) continue; const x0 = -22 + i * 9, y0 = i < 4 ? -40 + (i % 2) * 14 : 56; q.save(); q.translate(x0, y0); q.rotate(a * k); o_(q, -7, -L - 2, 14, L + 4, V_); o_(q, -5, -L, 10, L, DA[1]); o_(q, -5, -L, 10, 4, DA[0]); q.restore(); } q.restore();
}
const mieng = (q, x, y, a, s = 1, kho = 0) => xoay(q, x, y, a, s, () => { const P = [[-14, -20], [2, -24], [13, -16], [10, 2], [14, 18], [-2, 24], [-13, 16], [-10, -2]]; poly(q, P.map(([a, b]) => [a * 1.18, b * 1.12]), V_); poly(q, P, kho ? DA[2] : DA[1]); poly(q, P.map(([a, b]) => [a * .55 - 2, b * .55 - 3]), kho ? DA[1] : DA[0]); if (kho) for (const [a, b] of [[4, -8], [-4, 8], [3, 14]]) o_(q, a, b, 4, 4, DA[3]); });
function cutDraw() {
  const t = cut.t, C = CUT; if (t >= C.ra) { lowres(q => tiaDien(q, me.x, GY - 70, 30, 110 + (C.end - t) * 2, 6, t >> 1)); if (t < C.ra + 6) trang(1 - (t - C.ra) / 6); return; }
  g.save(); g.imageSmoothingEnabled = false;
  if (t < C.troc) { // sân bóng cỏ nhân tạo ban đêm
    const w = t, sut = 34, run = kq(w, 8, sut), b = kq(w, sut, 58), X = lerp(150, 330, run); lowres(q => { sanBong(q, t); khungThanh(q, 0, b >= 1 ? 1 - kq(w, 58, 66) : 0); banh(q, lerp(378, 646, b), lerp(392, 236, b) - Math.sin(b * 3.14) * 40, 14, w * .2); khungThanh(q, 1); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(X - 34, 394, 70, 6); });
    stamp({ ...IDLES[1], ...(w < 8 ? {} : w < sut - 5 ? runPose(t * 1.4, 16) : w < sut ? SUT0 : w < sut + 14 ? SUT1 : { ...GIO2, torso: -6 }) }, 1, X, 398, 1, 1); cineText(w < sut ? 'Đá trận banh cái đã.' : 'Đã quá!', 400, 434, 24, '#ffffff', kq(w, 4, 10)); trang(kq(w, 61, 66));
  } else if (t < C.phoi) { // bong da
    const w = t - C.troc; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#5a2a30'); tia(q, 400, 210, 16, t * .01, .14, '#7a3a3a'); banChan(q, 400, 214 + Math.sin(t / 2) * (w > 10 ? 3 : 0), 1.75, kq(w, 8, 36)); for (let i = 0; i < 5; i++) { const k = kq(w, 14 + i * 5, 34 + i * 5); if (k > 0 && k < 1) mieng(q, 380 + (i - 2) * 30 + (i - 2) * 90 * k, 200 - 130 * Math.sin(k * 3.14) + 200 * k * k, i + k * 5, .9); } });
    chuQ(g, 'RẸTTT…', 632, 120, 34, '#ffd24a', '#5a1a12', 8); cineText('Ui da… tróc hết da chân rồi.', 400, 434, 24, '#ffffff', kq(w, 4, 10)); trang(Math.max(1 - kq(w, 0, 5), kq(w, 42, 46)));
  } else if (t < C.an) { // phơi trên dây, mặt trời chạy vèo
    const w = t - C.phoi, k = w / 46, sx = lerp(120, 690, k), sy = 200 - Math.sin(k * 3.14) * 130; lowres(q => { ['#5ab0e8', '#7ac4f0', '#a0d8f4', '#d0ecf0', '#ffe8c0'].forEach((c, i) => o_(q, -60, -60 + i * 80, W + 120, 90, c)); tia(q, sx, sy, 14, t * .04, .1, 'rgba(255,240,170,.5)'); dot(q, sx, sy, 46, '#fff2b0'); dot(q, sx, sy, 37, '#ffd24a'); for (let i = 0; i < 4; i++) poly(q, blob((i * 260 + w * 9) % 1000 - 90, 90 + i * 26, 38, .4, i, 14, .5), '#ffffff'); o_(q, -60, 340, W + 120, 170, '#c8a878'); o_(q, -60, 340, W + 120, 8, '#a08050'); for (const x of [90, 706]) { o_(q, x, 126, 14, 250, V_); o_(q, x + 3, 126, 8, 248, '#8a94ac'); } q.strokeStyle = V_; q.lineWidth = 5; q.beginPath(); q.moveTo(97, 140); q.quadraticCurveTo(400, 196, 713, 140); q.stroke();
      for (let i = 0; i < 6; i++) { const x = 176 + i * 90, y = 140 + 28 * (1 - ((x - 405) / 308) ** 2), a = Math.sin(t / 5 + i) * .22 * (1 - k * .5); q.save(); q.translate(x, y); q.rotate(a); mieng(q, 0, 38, 0, 1.4, k > .5); o_(q, -5, -8, 10, 20, V_); o_(q, -3, -6, 6, 16, '#e8483a'); if (k < .5) dot(q, 4, 76 + (w * 3 + i * 9) % 40, 3, '#8fd0ff'); q.restore(); } });
    cineText(k < .5 ? 'Bỏ thì uổng, đem phơi.' : 'Ba nắng sau…', 400, 434, 24, '#ffffff'); trang(Math.max(1 - kq(w, 0, 4), kq(w, 42, 46)));
  } else if (t < C.mat) { // ăn
    const w = t - C.an, nhai = w > 12 && w < 42 ? Math.abs(Math.sin(w / 2.6)) * 4 : 0, x = lerp(620, 452, ease(kq(w, 0, 12))); lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#2a4a3a'); tia(q, 380, 210, 16, t * .02, .14, '#3a6a4a'); }); anhTo(1, 380, 26 + nhai, 4.4); if (w < 34) lowres(q => { q.save(); if (w > 12) { q.beginPath(); q.rect(400 + (w - 12) * 3.4, 0, 500, H); q.clip(); } mieng(q, x, 268 + nhai, 1.5, 1.9, 1); q.restore(); });
    lowres(q => { if (w > 12) for (let i = 0; i < 16; i++) { const u = (w * .06 + hash(i)) % 1, d = hash(i + 4) * 2 - 1; o_(q, 392 + d * 90 * u, 272 - 40 * u + 190 * u * u, 6, 6, DA[i % 4]); } }); if (w > 12 && w < 44) chuQ(g, ['RỘP', 'RỘP RỘP', 'GIÒN!'][(w - 12) / 11 | 0] || 'GIÒN!', 640, 130 + (w % 4 < 2 ? 3 : 0), 40, '#ffd24a', '#5a3a12', 9); cineText('Giòn. Bùi. Đủ đạm.', 400, 434, 24, '#ffffff', kq(w, 14, 20)); trang(1 - kq(w, 0, 4));
  } else if (t < C.xe) { // hai con mắt: kính nứt vỡ, sấm sét tuôn ra
    const w = t - C.mat, sang = w >= 20, k = 9 + w * .03, cx = 400, y0 = 214 - 41 * k; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#040814'); }); g.save(); const m = TO[sang ? 1 : 0]; g.translate(cx, y0); g.scale(k, k); g.drawImage(m, sang ? -62 : -65, 0); g.restore(); if (!sang) { g.fillStyle = `rgba(4,8,20,${.25 + .4 * kq(w, 0, 18)})`; g.fillRect(-60, -60, W + 120, H + 120); }
    lowres(q => { if (!sang) for (const x of [-8, 10]) { const r = kq(w, 6, 20) * 26; dot(q, cx + x * k, 214, r, 'rgba(127,224,255,.5)'); dot(q, cx + x * k, 214, r * .5, '#ffffff'); } else { for (const x of [-9, 9]) { const X = cx + x * k, s = x > 0 ? 1 : -1; for (const [h, c] of [[40, '#0e3a78'], [27, '#2f9ae8'], [16, '#7fe0ff'], [7, '#ffffff']]) shard(q, X + s * 130, 214 - 30, 230 + Math.sin(t) * 16, h * (.8 + .2 * Math.sin(t / 2)), -.2 * s, c); dot(q, X, 214, 34, '#dcfaff'); dot(q, X, 214, 24, '#ffffff'); tiaDien(q, X, 214, 30, 330, 6, (t >> 1) + (x + 9) * 4); } for (let i = 0; i < 14; i++) { const u = (w - 20) / 30, a = i * .449; shard(q, cx + Math.cos(a) * (60 + u * 460), 214 + Math.sin(a) * (30 + u * 300) + u * u * 120, 12, 7, a + w * .3, i % 2 ? '#bfe0ff' : V_); } } });
    bars(1); if (sang) cineText('…SỨC MẠNH NÀY…', 400, 434, 28, '#7fe0ff', kq(w, 24, 30)); trang(1 - kq(w, 0, 3));
  } else { // áo rách toạc, lộ hình xăm
    const w = t - C.xe, xe = 18, u = kq(w, xe, 44), k = 3.1, X = 400 + (w < xe ? (t % 2 ? 5 : -5) * kq(w, 4, xe) : 0), Y = 34; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#050c1e'); tia(q, 400, 220, 20, t * .03, .13, w < xe ? '#0a2450' : '#1c5aa8'); tiaDien(q, 400, 230, 90, 460, 9, t >> 1); });
    if (w < xe) { anhTo(1, X, Y, k); lowres(q => { q.strokeStyle = '#dcfaff'; const n = kq(w, 4, xe); q.lineWidth = 4 + n * 5; q.beginPath(); q.moveTo(X - 24, Y + 72 * k); for (let i = 1; i < 9 * n; i++) q.lineTo(X - 24 + (i % 2 ? 13 : -11), Y + (72 + i * 10) * k); q.stroke(); }); }
    else { anhTo(2, X, Y, k); for (const s of [-1, 1]) { g.save(); g.translate(X - 24 + s * u * 330, Y + 110 * k - Math.sin(u * 2.6) * 70 + u * u * 220); g.rotate(s * u * 1.5); g.scale(k, k); g.globalAlpha = 1 - kq(u, .7, 1); g.beginPath(); g.moveTo(0, -48); for (let i = 0; i < 10; i++) g.lineTo(i % 2 ? 4 : -4, -44 + i * 10); g.lineTo(s * 80, 50); g.lineTo(s * 80, -48); g.closePath(); g.clip(); g.drawImage(TO[0], 4, 64, 116, 92, -57 + 8, -46, 116, 92); g.restore(); } lowres(q => { for (let i = 0; i < 22; i++) { const a = hash(i) * 6.284, d = 60 + u * (200 + hash(i + 8) * 330); xoay(q, 400 + Math.cos(a) * d, 210 + Math.sin(a) * d * .7 + u * u * 160, a + u * 7, 1, () => { poly(q, [[-14, -8], [10, -12], [15, 7], [-6, 12]], '#0c0c14'); poly(q, [[-10, -6], [8, -9], [11, 5], [-5, 8]], '#2c2c34'); }); } }); }
    if (w >= xe) chuQ(g, 'XOẸT!!', 622, 116, 52, '#ffffff', '#0e3a78', 13); bars(1); cineText(w < xe ? 'Áo… chật quá…' : 'GRAAA!!', 400, 434, w < xe ? 24 : 32, '#ffffff', kq(w, 2, 8)); trang(Math.max(1 - kq(w, 0, 3), w >= xe ? 1 - kq(w, xe, xe + 5) : 0, kq(t, C.ra - 5, C.ra)));
  }
  g.restore(); g.globalAlpha = 1;
}
