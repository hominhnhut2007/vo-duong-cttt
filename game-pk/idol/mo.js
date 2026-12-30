/* Cảnh biến hình của Idol (J+K, 3 vạch): đi đá banh, tróc da chân, đem phơi khô, ăn giòn rụm, mắt thức tỉnh, người nứt ra ánh vàng, giáp và vương miện bay về ráp lên thành người thần.
 * da: đá banh · troc: tróc da chân · phoi: phơi nắng · an: ăn · mat: mắt thức tỉnh · xe: nứt sáng, ráp giáp · ra: dạng 2 bước ra, sóng khí đánh bật địch · end */
const CUT = { troc: 66, phoi: 112, an: 158, mat: 204, xe: 256, ra: 308, end: 346 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0; cut = { t: seenCut ? CUT.an : 0, nhanh: seenCut }; seenCut = true; // lần sau trong trận vào thẳng đoạn ăn
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); if (Math.abs(dm.x - me.x) < 150) me.x = clamp(dm.x - 210 * me.face, 70, W - 70); $('name').textContent = 'Thức Tỉnh';
}
function goForm2() { me.form = 2; me.ap = 0; theme(2); me.pose = { ...IDLES[2] }; me.play('idle'); }
const GONG = { torso: -8, head: -14, aF: 40, fF: 66, aB: -46, fB: -14, ...CROUCH }; // gồng, hai tay dang
function cutPose(t) { return me.form === 1 ? { ...IDLES[1] } : t < CUT.ra + 16 ? { ...IDLES[2], ...NANG2, y: -50, shout: 1 } : mix({ ...IDLES[2], ...NANG2, y: -50 }, { ...IDLES[2] }, smooth(kq(t, CUT.ra + 16, CUT.end - 4))); }
function cutStep() {
  const t = ++cut.t, C = CUT; dark = t < C.ra ? 14 : 5; if (flash) flash--; if (shake) shake--; me.vy = me.alt = 0;
  if (t === 34) { thud(.8); shake = 8; } if (t === C.troc) keu('vach', .8); if (t > C.troc + 10 && t < C.phoi - 6 && t % 9 === 0) keu('rac', .6, 1.3); if (t === C.phoi) keu('gio', .8); if (t > C.an + 12 && t < C.an + 40 && t % 8 === 0) { keu('rac', .9, 1 + (t % 3) * .1); shake = 3; }
  if (t === C.mat) hum(); if (t === C.mat + 20) { flash = 9; shake = 20; keu('setto', 1); } if (t > C.mat + 20 && t < C.xe && t % 9 === 0) keu('zap', .7); if (t === C.xe) hum(); if (t === C.xe + 18) { flash = 10; shake = 34; thud(1); keu('keng', 1, .7); keu('gam', .8); }
  if (t === C.ra) { fx = []; goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); buttons(); flash = 8; shake = 34; thud(1); keu('sieu', 1); BOPHIM.bung(me.x, GY - 50, 110, PAL.vang, 'nang'); crack(me.x, true, GOLD); debris(me.x, GY - 6, 12); say('Quỳ xuống.', 80); }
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
/* hình lớn để ghép: vết nứt sáng trên người võ sĩ, bóng người vàng, các mảnh giáp cắt từ hình người thần */
const NHAP = document.createElement('canvas'); NHAP.width = 123; NHAP.height = 275; const nx_ = NHAP.getContext('2d');
function nutSang(X, Y, k, u) {
  nx_.globalCompositeOperation = 'source-over'; nx_.clearRect(0, 0, 123, 275); nx_.drawImage(TO[0], 0, 33); nx_.globalCompositeOperation = 'source-atop';
  for (const [w, c] of [[5, '#ffb52e'], [2, '#fffbe0']]) for (let i = 0; i < 11; i++) { let x = 58 + (hash(i) - .5) * 40, y = 120 + (hash(i + 20) - .4) * 90; const n = Math.floor(9 * u); nx_.fillStyle = c; for (let j = 0; j < n; j++) { const a = i * .571 + (hash(i * 9 + j) - .5) * 1.8; for (let m = 0; m < 9; m++) { x += Math.cos(a); y += Math.sin(a); nx_.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w); } } }
  nx_.fillStyle = `rgba(255,226,140,${u * u * .7})`; nx_.fillRect(0, 0, 123, 275); g.save(); g.imageSmoothingEnabled = false; g.drawImage(NHAP, X - 61 * k, Y - 33 * k, 123 * k, 275 * k); g.restore();
}
function bongVang(X, Y, k) { nx_.globalCompositeOperation = 'source-over'; nx_.clearRect(0, 0, 123, 275); nx_.drawImage(TO[0], 0, 33); nx_.globalCompositeOperation = 'source-atop'; nx_.fillStyle = '#ffe9a8'; nx_.fillRect(0, 0, 123, 275); g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = .9; g.drawImage(NHAP, X - 61 * k, Y - 33 * k, 123 * k, 275 * k); g.restore(); }
const GIAPS = [[0, 172, 123, 103, -40, 380, 0], [0, 86, 123, 86, 0, 460, 4], [0, 98, 40, 70, -460, -60, 8], [58, 98, 65, 70, 460, -60, 8], [0, 58, 123, 46, 380, -200, 12], [0, 0, 123, 58, 0, -360, 16]]; // [x, y, rộng, cao trong hình lớn, bay tới từ đâu, bắt đầu khung mấy]
let GIAPV = null; // chỉ giữ điểm ảnh vàng của hình người thần, để mảnh bay tới là giáp chứ không phải khung chữ nhật có da
function lapGiap(X, Y, k, w) {
  if (!GIAPV) { GIAPV = document.createElement('canvas'); GIAPV.width = 123; GIAPV.height = 275; const q = GIAPV.getContext('2d'); q.drawImage(TO[1], 0, 0); const im = q.getImageData(0, 0, 123, 275), D = im.data; for (let i = 0; i < D.length; i += 4) { const y = i / 4 / 123 | 0, r = D[i], b = D[i + 2]; if (!(y < 58 && (r - b > 40 || b - r > 60) || r - b > 105 && b < 125)) D[i + 3] = 0; } q.putImageData(im, 0, 0); }
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = kq(w, 18, 28); g.drawImage(TO[1], X - 61 * k, Y - 33 * k, 123 * k, 275 * k);
  for (const [x, y, a, b, dx, dy, s] of GIAPS) { const u = kq(w, s, s + 11); if (u <= 0) continue; const e = 1 - u ** 1.6; g.globalAlpha = Math.min(1, u * 3); g.drawImage(GIAPV, x, y, a, b, Math.round(X + (x - 61) * k + dx * e), Math.round(Y + (y - 33) * k + dy * e), a * k, b * k); } g.restore();
}
function cutDraw() {
  const t = cut.t, C = CUT; if (t >= C.ra) { lowres(q => tiaDien(q, me.x, GY - 90, 30, 110 + (C.end - t) * 2, 6, t >> 1, ['#ffffff', '#ffd96a'])); if (t < C.ra + 6) trang(1 - (t - C.ra) / 6); return; }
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
  } else if (t < C.xe) { // hai con mắt: từ xanh hoá vàng, ánh sáng tuôn ra
    const w = t - C.mat, sang = w >= 20, k = 9 + w * .03, cx = 400, y0 = 214 - (sang ? 74 : 41) * k; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#040814'); }); g.save(); const m = TO[sang ? 1 : 0]; g.translate(cx, y0); g.scale(k, k); g.drawImage(m, -62, 0); g.restore(); if (!sang) { g.fillStyle = `rgba(4,8,20,${.25 + .4 * kq(w, 0, 18)})`; g.fillRect(-60, -60, W + 120, H + 120); }
    lowres(q => { if (!sang) for (const x of [-8, 10]) { const r = kq(w, 6, 20) * 26; dot(q, cx + x * k, 214, r, 'rgba(255,217,106,.5)'); dot(q, cx + x * k, 214, r * .5, '#ffffff'); } else { for (const x of [-9, 9]) { const X = cx + x * k, s = x > 0 ? 1 : -1; for (const [h, c] of [[40, '#5a3410'], [27, '#e0a038'], [16, '#ffd96a'], [7, '#ffffff']]) shard(q, X + s * 130, 214 - 30, 230 + Math.sin(t) * 16, h * (.8 + .2 * Math.sin(t / 2)), -.2 * s, c); dot(q, X, 214, 34, '#fff2c0'); dot(q, X, 214, 24, '#ffffff'); tiaDien(q, X, 214, 30, 330, 6, (t >> 1) + (x + 9) * 4, ['#ffffff', '#ffd96a']); } for (let i = 0; i < 14; i++) { const u = (w - 20) / 30, a = i * .449; shard(q, cx + Math.cos(a) * (60 + u * 460), 214 + Math.sin(a) * (30 + u * 300) + u * u * 120, 12, 7, a + w * .3, i % 2 ? '#fff2c0' : '#7a6cf0'); } } });
    bars(1); if (sang) cineText('…SỨC MẠNH NÀY…', 400, 434, 28, '#ffd96a', kq(w, 24, 30)); trang(1 - kq(w, 0, 3));
  } else { // người nứt ra ánh vàng, vỏ ngoài tan, giáp và vương miện bay về ráp
    const w = t - C.xe, no = 18, k = 3, X = 400 + (w < no ? (t % 2 ? 5 : -5) * kq(w, 4, no) : 0), Y = 62; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#0e0828'); for (let i = 0; i < 40; i++) o_(q, hash(i) * W, hash(i + 50) * H, 2, 2, '#c8c0ff'); tia(q, 400, 220, 20, t * .02, .13, w < no ? '#1c1250' : '#6a4a1a'); });
    if (w < no) { nutSang(X, Y, k, kq(w, 2, no)); lowres(q => tiaDien(q, 400, 230, 90, 420, 6, t >> 1, ['#ffffff', '#ffd96a'])); }
    else {
      const u = kq(w, no, 46), hao = ease(kq(w, no + 14, no + 30)); veHao(g, X, Y + 40 * k, 58, t * .03, k * hao || .01); if (u < 1) { bongVang(X, Y, k); lapGiap(X, Y, k, w - no); } else anhTo(2, X, Y, k);
      lowres(q => { for (let i = 0; i < 18; i++) { const a = hash(i) * 6.284 + t * .02, d = 300 + hash(i + 8) * 160; khoiDa(q, 400 + Math.cos(a) * d, 225 + Math.sin(a) * d * .62, 10 + hash(i + 3) * 22, i); } });
    }
    bars(1); cineText(w < no ? 'Cái vỏ này… hết chứa nổi rồi.' : 'TA LÀ TRỜI.', 400, 434, w < no ? 24 : 32, '#ffffff', kq(w, 2, 8)); trang(Math.max(1 - kq(w, 0, 3), w >= no ? 1 - kq(w, no, no + 6) : 0, kq(t, C.ra - 5, C.ra)));
  }
  g.restore(); g.globalAlpha = 1;
}
