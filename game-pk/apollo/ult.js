// Đại Tất Sát của Apollo dạng 2 (S+I, 3 vạch): Nine Suns – Genesis Blast, Cửu Nhật Khai Thiên.
// Xoay giáo giữa sân, ném thẳng lên trời · bật theo · trên đỉnh trời dang hai tay, chín mặt trời hiện quanh người · chúng xoay rồi hội tụ thành một quả cầu khổng lồ
// · bắt lấy giáo đang rơi, xoay người đâm xuống quả cầu · cột sáng mặt trời đổ xuống sân, nổ trắng vàng · đáp đất, giáo cắm bên cạnh, hào quang tắt dần.
const HITS = 9, HIT = 20, FINAL = 360 - HIT * HITS; // mỗi mặt trời một nhịp, tổng 360 như các tuyệt kỹ khác
const UQ = { nem: 30, nhay: 46, dinh: 72, moc: 92, tu: 136, cau: 160, bat: 172, dam: 186, giang: 204, no: 226, dap: 266, end: 306 };
const DANG = { torso: -4, head: -12, aB: -122, fB: -112, aF: 112, fF: 122, sp: 0, hai: 0, tL: -10, kL: -34, tR: 16, kR: -14, air: true }, CHOC = { torso: 26, head: 10, aB: 62, fB: 74, axA: -24, hai: 24, tL: -26, kL: -80, tR: 44, kR: -36, air: true, shout: 1 }, QUY = { torso: 24, head: -4, ...CROUCH, sp: 0, hai: 0, aB: -30, fB: 10, aF: 30, fF: 60 };
function startUlt(a) {
  if (HINH) return startHai(a); // Hải Thần: hai-ult.js
  const f = dm.x >= me.x ? 1 : -1; ult = { t: 0, a, f };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Nine Suns – Genesis Blast'; me.away = 0;
  me.alt = me.vy = 0; me.x = 400 - 70 * f; me.face = f; dm.face = -f; dm.x = 400 + 130 * f; dm.alt = 0; if (dm.hp > 0) dm.play('hit');
}
function ultStep() {
  if (ult.hai) return haiUltStep();
  const u = ult, t = ++u.t, f = u.f, Q = UQ, I = IDLES[2], alive = dm.hp > 0 && !over; me.alt = 0; me.face = f;
  if (t === 2 || t === 14) whoosh(); if (t === Q.nem) { whoosh(); thud(.6); shake = 8; } if (t === Q.nhay) { thud(.9); shake = 16; dust(me.x, GY, 16, 0, 9); } if (t === Q.dinh) flash = 7;
  if (t >= Q.moc && t < Q.moc + 36 && (t - Q.moc) % 4 === 0) { thud(.25 + (t - Q.moc) * .01); hum(); } if (t > Q.tu && t < Q.cau && t % 5 === 0) hum(); if (t === Q.cau) { flash = 10; shake = 22; thud(1); } if (t === Q.bat) { zapSfx(); thud(.5); }
  if (t === Q.dam) { flash = 6; shake = 34; thud(1); zapSfx(); } if (t === Q.giang) { flash = 8; whoosh(); thud(1); } if (t > Q.giang && t < Q.no) shake = Math.max(shake, 20);
  if (t > 4 && t < Q.no && alive && dm.an !== 'hit') dm.play('hit');
  me.pose = t < Q.nem ? { ...I, ...QUAT, torso: -4, aB: 96, fB: 128, axA: 190 - 540 * smooth(t / Q.nem), ...STEP } : t < Q.nhay ? { ...I, torso: -12, head: -18, aB: 146, fB: 172, sp: 0, hai: 0, aF: 20, fF: 50, ...STEP } : t < Q.no ? { ...I, ...DANG }
    : t < Q.dap ? { ...I, ...DANG, aB: -70, fB: -50, aF: 60, fF: 76 } : { ...mix({ ...I, ...QUY }, { ...I, torso: -2, head: -4, sp: 0, hai: 0, aB: 8, fB: 34, aF: 10, fF: 30 }, smooth(kq(t, Q.dap + 8, Q.dap + 26))), hao: 1 - kq(t, Q.dap + 6, Q.end - 6) };
  if (t >= Q.no) { const k = kq(t, Q.no, Q.dap); me.alt = 210 * (1 - k * k); } if (t === Q.dap) { thud(.5); dust(me.x, GY, 12, 0, 8); shake = 6; }
  for (let i = 0; i < HITS; i++) if (t === Q.giang + 4 + i * 2) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.35); }
  if (t === Q.no) { flash = 0; shake = 54; thud(1); hurt(u.a, [FINAL, 900, 20, 'launch', 1], 'ult'); stop = 0; crack(dm.x, true, GOLD); debris(dm.x, GY - 6, 12, '#c8943a'); fling(dm, 9 * f, 13, { bounces: 2 }); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= Q.end) { ult = null; me.alt = dm.alt = 0; me.hitAt = T; me.face = dm.x >= me.x ? 1 : -1; punch(0, 1, 400, 225); me.play('idle'); }
}
/* bầu trời trên đỉnh: vòm đêm sáng dần thành bình minh, biển mây phía dưới. day 0..1 */
const TROI = ['#0b0a24', '#161238', '#2a1a4e', '#4a2858', '#7c3c56', '#b85a44', '#e88a34', '#ffb93e', '#ffe08a'], pha = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((v, i) => v + (B[i] - v) * k | 0)})`; };
function veTroi(q, t, day) {
  for (let i = 0; i < 18; i++) { const z = clamp(i / 17 * (3 + day * 4) + day * 1.2, 0, 7.99), k = z | 0; q.fillStyle = pha(TROI[k], TROI[k + 1], Math.round((z - k) * 4) / 4); q.fillRect(-60, -60 + i * 32, W + 120, 34); }
  for (let i = 0; i < 46; i++) { q.globalAlpha = (1 - day) * (hash(i + (t >> 3)) > .2 ? .9 : .3); q.fillStyle = i % 5 ? '#c8b8e8' : '#ffffff'; q.fillRect(hash(i) * W, hash(i + 50) * 260, 2, 2); } q.globalAlpha = 1;
  for (let l = 0; l < 3; l++) for (let i = -1; i < 9; i++) { const x = ((i * 118 + l * 47 - t * (.5 + l * .6)) % 1060 + 1060) % 1060 - 120, y = 388 + l * 26 + hash(i + l * 9) * 14; q.fillStyle = pha(['#3a2a5c', '#54386a', '#745078'][l], ['#e89a4a', '#ffc870', '#fff0c0'][l], day); for (const [dx, dy, r] of [[-34, 8, 24], [0, 0, 34], [36, 7, 27]]) { q.beginPath(); q.arc(x + dx, y + dy, r, 0, 7); q.fill(); } q.fillRect(x - 70, y + 14, 150, 90); }
}
const matTroi = (q, x, y, r, t, i) => { for (const [k, c] of [[1.75, 'rgba(255,170,40,.16)'], [1.4, 'rgba(255,200,80,.22)']]) dot(q, x, y, r * k, c); for (let j = 0; j < 10; j++) { const a = j * .628 + t * .05 + i, L = r * (j % 2 ? 1.4 : 1.75); poly(q, [[x + Math.cos(a - .22) * r * .92, y + Math.sin(a - .22) * r * .92], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a + .22) * r * .92, y + Math.sin(a + .22) * r * .92]], j % 2 ? '#ffd24a' : '#ff9a2a'); } for (const [k, c] of [[1.06, '#e8801a'], [.96, '#ffb52a'], [.78, '#ffe07a'], [.52, '#fffbe0'], [.3, '#ffffff']]) dot(q, x - r * (1 - k) * .16, y - r * (1 - k) * .2, r * k, c); };
function cauLon(q, x, y, r, t, nut = 0) { // quả cầu năng lượng: lõi trắng, lớp lửa cuộn quanh, vết nứt sáng khi bị đâm
  for (const [k, c] of [[1.5, 'rgba(255,190,60,.12)'], [1.26, 'rgba(255,210,100,.2)']]) dot(q, x, y, r * k, c); for (let i = 0; i < 22; i++) { const a = i * .2856 - t * .03, L = r * (1.16 + .16 * Math.sin(t / 3 + i * 2.4)); poly(q, [[x + Math.cos(a - .1) * r * .95, y + Math.sin(a - .1) * r * .95], [x + Math.cos(a + .14) * L, y + Math.sin(a + .14) * L], [x + Math.cos(a + .1) * r * .95, y + Math.sin(a + .1) * r * .95]], i % 2 ? '#ff9a2a' : '#ffd24a'); }
  for (const [k, c, am] of [[1.03, '#e8801a', .03], [.96, '#ffa82a', .05], [.84, '#ffd24a', .09], [.68, '#fff0a0', .1], [.48, '#ffffff', .08]]) poly(q, blob(x, y, r * k, am, (t >> 2) + k * 9, 40), c);
  for (let i = 0; i < 6; i++) { q.strokeStyle = i % 2 ? 'rgba(255,150,40,.75)' : 'rgba(255,240,170,.9)'; q.lineWidth = 3; q.beginPath(); q.ellipse(x, y, r * (.86 - i * .05), r * (.2 + i * .1), t * .02 * (i % 2 ? 1 : -1) + i, 0, 3.4); q.stroke(); }
  if (nut) for (let i = 0; i < 9; i++) { let X = x, Y = y - r * .95, a = .35 + i * .3; for (let j = 0; j < 4; j++) { const L = r * .36 * nut, b = a + (hash(i * 5 + j) - .5) * .9, X1 = X + Math.cos(b) * L, Y1 = Y + Math.sin(b) * L; q.strokeStyle = '#ffffff'; q.lineWidth = 6 - j; q.beginPath(); q.moveTo(X, Y); q.lineTo(X1, Y1); q.stroke(); X = X1; Y = Y1; } }
}
const lonVong = u => u < .2 ? u * u * 3.125 : u > .8 ? 1 - (1 - u) ** 2 * 3.125 : .125 + (u - .2) * 1.25; // co người lấy đà, lộn đều, mở người ra hãm
const phu = (c, a) => { if (a > 0) { g.globalAlpha = Math.min(1, a); g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); g.globalAlpha = 1; } };
function ultDraw() {
  if (ult.hai) return haiUltDraw();
  const u = ult, t = u.t, Q = UQ, f = u.f; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const lac = z => { const s = Math.min(z, shake); if (s) { g.translate(400, 225); g.scale(1.035, 1.035); g.translate(-400 + ((hash(t * 1.3) - .5) * s | 0), -225 + ((hash(t * 1.3 + 7) - .5) * s * .6 | 0)); } }; lac(24);
  if (t < Q.dinh) { // giữa sân: xoay giáo, ném lên, bật theo; máy quay đi lên
    const c = 520 * kq(t, Q.nhay, Q.dinh) ** 2; g.save(); g.translate(0, c); if (c) g.drawImage(bgc2, 0, 0, W, 1, -40, -620, W + 80, 622); g.drawImage(bgc2, 0, 0); phu('#120822', .5 * kq(t, 0, 12)); if (c) { g.fillStyle = 'rgba(18,8,34,.5)'; g.fillRect(-60, -620, W + 120, 562); }
    lowres(q => { q.fillStyle = 'rgba(255,200,80,.16)'; for (const w of [120, 74, 36]) q.fillRect(me.x - w / 2, 0, w, GY); }, kq(t, 6, 24)); for (const q of fx) if (q.under) q.draw(q.t); dm.draw();
    if (t < Q.nhay) me.draw(); g.restore();
    if (t >= Q.nhay) { const k = kq(t, Q.nhay, Q.dinh), y = GY - 300 * ease(Math.min(1, k * 1.6)) + 90 * k; for (let i = 3; i > 0; i--) stamp({ ...IDLES[2], ...DANG, aB: 100, fB: 150, aF: 60, fF: 100, tL: 6, kL: -30, tR: 24, kR: 4, hao: .4 }, 2, me.x, y + i * 26 * (1 - k) + 60, f, .5, 'rgba(255,210,90,.35)'); stamp({ ...IDLES[2], ...DANG, aB: 120, fB: 160, aF: 60, fF: 100, tL: 6, kL: -30, tR: 24, kR: 4 }, 2, me.x, y + 60, f, .5); }
    if (t < Q.nem) { const [x, y] = handAt(me), k = t / Q.nem; g.globalAlpha = .8; for (const [r, w, cc] of [[88, 7, '#ffc02a'], [87, 3, '#fffbe0']]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 6.284 * Math.min(1, k * 1.6)); g.stroke(); } g.globalAlpha = 1; }
    else if (t < Q.nhay + 8) { const n = t - Q.nem, [x, y0] = handAt(me), y = y0 - 40 * n + .55 * n * n + c; lowres(q => { for (const [k, cc] of [[13, '#ffa82a'], [7, '#ffe07a'], [3, '#ffffff']]) poly(q, [[x - k, y], [x, Math.min(GY, y + 300)], [x + k, y]], cc); }); spearAt(x, y, -Math.PI / 2, true); }
    if (t > Q.nhay) lowres(q => { for (let i = 0; i < 22; i++) { const x = hash(i) * W, y = (hash(i + 9) * 700 + t * 46) % 700 - 120; q.fillStyle = i % 3 ? 'rgba(255,224,122,.7)' : '#ffffff'; q.fillRect(x, y, 3, 60 + hash(i + 4) * 70); } }); phu('#fffbe0', kq(t, Q.dinh - 6, Q.dinh));
  } else if (t < Q.giang) { // trên đỉnh trời
    const day = kq(t, Q.moc, Q.cau) * .85, gom = kq(t, Q.tu, Q.cau), X = 400, Y = 204, by = 318, xoay2 = t * .012 + Math.max(0, t - Q.moc) ** 2 * .00055, R1 = 160 * (1 - ease(gom) * .98), cy = lerp(Y - 8, by, ease(gom)), sauDam = t >= Q.dam, r = t < Q.cau ? 118 * smooth(gom) * .5 : lerp(66, 122, ease(kq(t, Q.cau, Q.cau + 8))) * (sauDam ? 1 - .3 * Math.sin(kq(t, Q.dam, Q.dam + 8) * Math.PI) + kq(t, Q.dam + 8, Q.giang) * .55 : 1);
    lowres(q => { veTroi(q, t, day); if (t > Q.moc) rays(q, 400, cy, 18, t * .006, .1, `rgba(255,220,120,${.06 + day * .12})`);
      if (t < Q.cau) { const n = clamp((t - Q.moc) / 4 + 1, 0, 9) | 0; if (n) { q.strokeStyle = 'rgba(255,224,122,.55)'; q.lineWidth = 2; q.beginPath(); q.arc(X, cy, Math.max(1, R1), -1.57, -1.57 + 6.284 * Math.min(1, (t - Q.moc) / 36)); q.stroke(); }
        for (let i = 0; i < n; i++) { const a = -1.5708 + i * .698 + xoay2, k = ease(clamp((t - Q.moc - i * 4) / 8, 0, 1)), x = X + Math.cos(a) * R1, y = cy + Math.sin(a) * R1; if (gom > .05) for (let j = 1; j < 6; j++) { const b = a - j * .09 * (1 + gom); q.globalAlpha = .4 * (1 - j / 6); dot(q, X + Math.cos(b) * R1, cy + Math.sin(b) * R1, 20 - j * 2, '#ffb52a'); } q.globalAlpha = 1; matTroi(q, x, y, (24 + (k < 1 ? 14 * Math.sin(k * 3.14) : 0)) * k, t, i); }
        if (gom > .3) { dot(q, X, cy, r * 1.3, 'rgba(255,200,80,.35)'); dot(q, X, cy, r, '#fff0a0'); dot(q, X, cy, r * .7, '#ffffff'); } } });
    const to = t < Q.moc - 4, k = to ? 1 : .5, base = to ? 470 : Y + 84; // vừa tới đỉnh: cận người, rồi lùi ra cho thấy trọn vòng chín mặt trời
    if (t >= Q.cau) lowres(q => { cauLon(q, X, by, r, t, sauDam ? kq(t, Q.dam, Q.dam + 6) : 0); rush(q, X, by, 16, t, 150, 20, ['#ffd24a', '#fff0a0', '#ffffff']); });
    const vao = kq(t, Q.bat, Q.dam), p = t < Q.bat - 4 ? { ...DANG, head: -12 - 6 * Math.sin(t / 9), aB: DANG.aB + Math.sin(t / 8) * 3, shout: gom > .2 && t < Q.cau ? 1 : 0 } : t < Q.bat ? { ...DANG, aB: 120, fB: 160, aF: 60, fF: 90 } : t < Q.dam ? { ...CHOC, aB: 130, fB: 160, axA: -24, hai: 0, rot: 360 * lonVong(kq(t, Q.bat, Q.dam - 2)) } : { ...CHOC }, py = t < Q.cau ? base + Math.sin(t / 10) * 4 : t < Q.dam ? lerp(base - 20, base - 74, smooth(vao)) : base - 74 + 38 * ease(kq(t, Q.dam, Q.dam + 3)), ph = { ...IDLES[2], ...p };
    stamp(ph, 2, X - (t >= Q.bat ? 22 * f : 0), py, f, k);
    if (t >= Q.cau - 6 && t < Q.bat) { const n = kq(t, Q.cau - 6, Q.bat); spearAt(X + 14 * f, lerp(-90, base - 128, n * n), t * .7, true); } // giáo rơi xuống đúng tay
    if (t >= Q.dam) lowres(q => { const n = t - Q.dam; for (let i = 0; i < 14; i++) { const a = i * .449 + 1.2, d = 20 + n * 16; shard(q, X + Math.cos(a) * d, by - 110 + Math.sin(a) * d * .7, 34, 4 * (1 - n / 18), a, i % 2 ? '#ffffff' : '#ffd24a'); } }); if (t >= Q.dam && t < Q.dam + 3) invert();
    g.setTransform(1, 0, 0, 1, 0, 0); if (t > Q.moc && t < Q.cau) cineText('NINE SUNS – GENESIS BLAST', 400, 428, 20, '#fff6c0', kq(t, Q.moc, Q.moc + 8) * (1 - kq(t, Q.cau - 8, Q.cau)));
    if (t >= Q.cau) { const z = t < Q.dam ? 'GIÁNG XUỐNG!' : 'CỬU NHẬT KHAI THIÊN', n = t < Q.dam ? t - Q.cau : t - Q.dam; g.save(); g.translate(400, 74); const w = n < 5 ? 1.8 - n * .16 : 1; g.scale(w, w); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 44px "Segoe UI","Arial Black",sans-serif'; for (const [lw, c] of [[14, '#2a0f04'], [6, '#e8801a']]) { g.lineWidth = lw; g.strokeStyle = c; g.strokeText(z, 0, 0); } g.fillStyle = '#fffbe0'; g.fillText(z, 0, 0); g.restore(); } phu('#fffbe0', kq(t, Q.giang - 5, Q.giang));
  } else { // trở lại sân: cột sáng mặt trời đổ xuống, nổ trắng vàng, đáp đất
    g.drawImage(bgc2, 0, 0); phu('#3a1a08', .55 * (1 - kq(t, Q.dap, Q.end))); for (const q of fx) if (q.under) q.draw(q.t);
    if (t >= Q.no && t < Q.end) { const c = 1 - kq(t, Q.dap + 10, Q.end); g.globalAlpha = .5 * c; g.fillStyle = '#5a2408'; g.beginPath(); g.ellipse(400 + 130 * f, GY + 4, 190, 12, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (t >= Q.no) auraBack(me); dm.draw(); const cx = 400 + 130 * f, sx = me.x - 52 * f, ve = kq(t, Q.end - 9, Q.end);
    if (t >= Q.no) { const n = kq(t, Q.no + 14, Q.no + 24), [hx, hy] = handAt(me); if (n > 0) spearAt(lerp(sx, hx, smooth(ve)), lerp(lerp(-120, GY - 74, n * n), hy, smooth(ve)), Math.PI / 2 - ve * 2.4 * f, false); if (n >= 1 && t < Q.no + 30) lowres(q => { q.fillStyle = '#c8943a'; for (let i = 0; i < 8; i++) q.fillRect(sx + (i - 3.5) * (t - Q.no - 20) * 1.6, GY - 14 + (i % 3) * 5, 4, 4); }); me.draw(); }
    if (t < Q.no + 16) { const k = Math.min(1, (t - Q.giang + 1) / 5), v = 1 - kq(t, Q.no + 2, Q.no + 16), y1 = lerp(-60, GY + 4, k), w = (96 + Math.sin(t) * 8) * v; if (w > 2) lowres(q => { q.globalAlpha = .3; q.fillStyle = '#ffd24a'; q.fillRect(cx - w * 1.9, -60, w * 3.8, y1 + 60); q.globalAlpha = 1; sunPillar(q, cx, w, t, y1, -60); if (k < 1) cauLon(q, cx, y1, 100, t); else { for (let i = 0; i < 3; i++) { const e = ((t * .09 + i / 3) % 1); q.strokeStyle = i % 2 ? '#ffffff' : '#ffd24a'; q.lineWidth = 9 * (1 - e) + 1; q.beginPath(); q.ellipse(cx, GY + 2, w * (1 + e * 2.6), 10 + e * 20, 0, 0, 7); q.stroke(); } for (let i = 0; i < 14; i++) { const a = -hash(i + (t >> 1)) * 3.14; shard(q, cx + Math.cos(a) * (w + 30), GY - 8 + Math.sin(a) * 70, 40, 4, a, i % 2 ? '#fff0a0' : '#ffb52a'); } } }); }
    for (const q of fx) if (!q.under) q.draw(q.t);
    if (t >= Q.no) { const n = t - Q.no, al = n < 12 ? 1 : 1 - kq(n, 12, 42); if (al > 0) { lowres(q => { const r = 90 + n * 46; for (const [k, c] of [[1.25, '#ffb52a'], [1.1, '#ffd24a'], [.95, '#fff0a0'], [.8, '#ffffff']]) poly(q, blob(cx, GY - 80, r * k, .12, (t >> 1) + k * 5, 34), c); rays(q, cx, GY - 80, 18, t * .02, .09, 'rgba(255,224,122,.55)'); }, al); } for (let i = 0; i < 30; i++) { const e = (n * .012 + hash(i)) % 1; g.globalAlpha = (1 - e) * (1 - kq(t, Q.dap + 10, Q.end)); g.fillStyle = i % 3 ? '#ffd24a' : '#ffffff'; g.fillRect(hash(i + 7) * W | 0, GY - 260 * (1 - e) | 0, 3, 3); } g.globalAlpha = 1; }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); if (flash) { g.fillStyle = `rgba(255,246,214,${Math.min(.8, flash / 12)})`; g.fillRect(0, 0, W, H); }
}
