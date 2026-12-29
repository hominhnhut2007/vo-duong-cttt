/* Chọn hình thái dạng 2: bấm J+K thì trận dừng, hiện hai thẻ Thần Giáo Thái Dương và Hải Thần. Trái / Phải để đổi, J để chọn; hết giờ thì lấy thẻ đang sáng. Máy tự chọn ngẫu nhiên.
 * Chọn Thái Dương: chạy tiếp đúng cảnh biến hình cũ trong mo.js. Chọn Hải Thần: cảnh "Triều Dâng" ở dưới. Hết thanh Giận về dạng 1 thì lần biến hình sau được chọn lại. */
const CHON = { max: 260, chot: 20, may: [34, 34] }, HCUT = { nuoc: 26, chim: 74, mat: 78, bung: 104, kich: 128, chup: 160, land: 200, end: 246 };
const tiengN = (n, v = 1, p = 1) => { if (!window.DBG_HOLD && window.AM && AM.play && !(typeof stats !== 'undefined' && stats)) AM.play(n, { v, p, x: me ? me.x : 400 }); };
let hinhCu = 0; // thẻ chọn lần trước, để sáng sẵn
function nguoiChoi() { return typeof isHuman === 'function' && typeof SIDE !== 'undefined' ? SIDE < 2 && isHuman(SIDE) : true; }
function moChon() { // gọi ở cuối transform()
  const c = cut; c.chon = { k: 0, i: hinhCu, x: hinhCu ? 1 : 0, het: 0, nguoi: nguoiChoi() }; if (!c.chon.nguoi) { c.chon.dinh = Math.random() < .5 ? 0 : 1; c.chon.luc = CHON.may[0] + Math.random() * CHON.may[1] | 0; }
  c.phim = p => { const u = c.chon; if (!u || u.het || u.k < 10) return; if (p === 'J') return chotHinh(u.i); const n = p === 'D' ? 1 : 0; if (n !== u.i) { u.i = n; tiengN('chon', .8, 1.1 + n * .1); } };
}
function chotHinh(i) { const u = cut.chon; u.i = i; u.het = u.k || 1; hinhCu = i; tiengN('chot', 1); tiengN(i ? 'nuocto' : 'h_lua', .8); flash = 0; }
function chonStep() {
  const u = cut.chon; u.k++; dark = 0; shake = flash = 0; u.x += ((u.i ? 1 : 0) - u.x) * .18;
  if (!u.het) { if (!u.nguoi) { if (u.k === u.luc - 14 && u.i !== u.dinh) u.i = u.dinh; if (u.k >= u.luc) chotHinh(u.dinh); } else if (u.k >= CHON.max) chotHinh(u.i); }
  else if (u.k - u.het >= CHON.chot) { cut.chon = null; if (u.i) { cut.hai = 1; cut.t = 0; datHinh(1); theme(1, me.el || 0); $('name').textContent = 'Triều Dâng'; } else datHinh(0); }
}
const THE = [
  { ten: 'SOLAR ASCENDANT', phu: 'THẦN GIÁO THÁI DƯƠNG', d: ['Vũ khí: Thần Giáo', 'Nội tại: Solar Rhythm', 'Tuyệt kỹ: Nine Suns – Genesis Blast'], c: ['#fff6c0', '#ffc24a', '#5a2408'] },
  { ten: 'OCEAN SOVEREIGN', phu: 'HẢI THẦN THỐNG TRỊ', d: ['Vũ khí: Hải Thần Tam Xoa Kích', 'Nội tại: Ocean Rhythm', 'Tuyệt kỹ: Poseidon’s Wrath – Ocean Genesis'], c: ['#e2fbff', '#5fd8f0', '#081a44'] }];
function vucNuoc(q, t, k = 1) { // lòng biển: xanh thẫm dần xuống đáy, tia sáng rọi từ mặt nước
  const C = ['#2e94d8', '#2480c8', '#1c6cb6', '#1658a0', '#114688', '#0d3670', '#0a2858', '#071c42', '#051330']; for (let i = 0; i < 18; i++) { q.fillStyle = C[clamp(Math.round(i * .5 + (1 - k) * 5), 0, 8)]; q.fillRect(-60, -60 + i * 32, W + 120, 34); }
  for (let i = 0; i < 9; i++) { const x = 60 + i * 92 + Math.sin(t * .02 + i * 1.7) * 34, w = 16 + hash(i) * 26; q.globalAlpha = (.1 + .09 * Math.sin(t * .05 + i * 2)) * k; poly(q, [[x, -60], [x + w, -60], [x + w * 3 - 120, 460], [x - w - 120, 460]], '#c8f8ff'); } q.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const u = (t * (.004 + hash(i) * .005) + hash(i + 9)) % 1, r = 1.5 + hash(i + 3) * 4; q.strokeStyle = '#c8f8ff'; q.lineWidth = 1.6; q.globalAlpha = .75 * Math.min(1, (1 - u) * 5); q.beginPath(); q.arc(hash(i + 20) * W + Math.sin(t * .06 + i) * 8, 470 - u * 520, r, 0, 6.284); q.stroke(); } q.globalAlpha = 1;
}
function chonDraw() {
  const u = cut.chon, k = u.k, z0 = ease(Math.min(1, k / 12)), n = u.het ? ease(Math.min(1, (k - u.het) / 14)) : 0, s = lerp(-1, 1, u.x), D = -s * 74 - (u.het ? s * n * 620 : 0), X = y => 400 + D + (225 - y) * .32, giu = HINH; // vạch chia nghiêng, nghiêng về phía thẻ không chọn
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = z0;
  for (const i of [0, 1]) { const on = u.i === i, C = THE[i], cx = i ? lerp(lerp(654, 612, u.x), 400, n * (on ? 1 : 0)) : lerp(lerp(188, 146, u.x), 400, n * (on ? 1 : 0)), nhe = 1 - Math.abs((i ? 1 : 0) - u.x);
    g.save(); g.beginPath(); if (i) { g.moveTo(X(0), 0); g.lineTo(W + 10, 0); g.lineTo(W + 10, H); g.lineTo(X(H), H); } else { g.moveTo(X(0), 0); g.lineTo(-10, 0); g.lineTo(-10, H); g.lineTo(X(H), H); } g.closePath(); g.clip();
    if (i) lowres(q => { vucNuoc(q, T, 1); xoayNuoc(q, cx, 186, 150, T * .16, 1, .55); }); else lowres(q => { dawnSky(q, 1); rays(q, cx, 186, 16, T * .004, .12, 'rgba(255,210,90,.22)'); sunDisc(q, cx, 186, 84, T); });
    HINH = i; const dz = 1 + .02 * Math.sin(T / 14) * nhe; stamp({ ...IDLES[2], torso: 3 + Math.sin(T / 24) * 1.2, aB: -30 + Math.sin(T / 24) * 1.6, y: -nhe * 4 }, 2, cx, 372, i ? -1 : 1, 1 * (dz > 0 ? 1 : 1)); HINH = giu;
    const bd = g.createLinearGradient(0, 296, 0, 400); bd.addColorStop(0, 'rgba(4,4,12,0)'); bd.addColorStop(.5, 'rgba(4,4,12,.78)'); bd.addColorStop(1, 'rgba(4,4,12,.92)'); g.fillStyle = bd; g.fillRect(-10, 296, W + 20, H - 296);
    if (nhe < .98) { g.fillStyle = `rgba(3,3,10,${.6 * (1 - nhe)})`; g.fillRect(-10, 0, W + 20, H); }
    g.textAlign = 'center'; g.lineJoin = 'round'; const chu = (t, y, f, c, w = 5) => { g.font = f; g.lineWidth = w; g.strokeStyle = C.c[2]; g.strokeText(t, cx, y); g.fillStyle = c; g.fillText(t, cx, y); }; g.globalAlpha = z0 * lerp(.55, 1, nhe);
    chu(C.ten, 352, `900 ${Math.round(lerp(22, 29, nhe))}px "Arial Black","Segoe UI",sans-serif`, C.c[0], 7); chu(C.phu, 373, '800 15px "Segoe UI",sans-serif', C.c[1]); C.d.forEach((t, j) => chu(t, 393 + j * 16, '600 12.5px "Segoe UI",sans-serif', '#ffffff', 3.5)); g.restore(); }
  for (const [w, c] of [[15, '#05060e'], [7, '#ffffff'], [3, u.x > .5 ? '#5fd8f0' : '#ffc24a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X(-10), -10); g.lineTo(X(H + 10), H + 10); g.stroke(); }
  if (!u.het) { g.fillStyle = 'rgba(4,4,12,.8)'; g.fillRect(0, 0, W, 40); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 19px "Segoe UI",sans-serif'; g.fillText('CHỌN HÌNH THÁI DẠNG 2', 400, 27); g.font = '700 12px "Segoe UI",sans-serif'; g.fillStyle = '#c8d4e8'; if (u.nguoi) { g.textAlign = 'left'; g.fillText('◄ ►  Trái / Phải: đổi', 16, 26); g.textAlign = 'right'; g.fillText('J (nút đánh): chọn', W - 16, 26); const v = 1 - k / CHON.max; g.fillStyle = u.x > .5 ? '#5fd8f0' : '#ffc24a'; g.fillRect(400 - 200 * v, 38, 400 * v, 3); } }
  if (n) { g.globalAlpha = n; g.fillStyle = u.i ? '#e2fbff' : '#fff6c0'; if (k - u.het > 13) g.fillRect(0, 0, W, H); } g.textAlign = 'left'; g.globalAlpha = 1; g.restore();
}
/* ---------- cảnh "Triều Dâng": một giọt nước rơi, nước dâng ngập sân, dưới lòng biển tóc hoá xanh, Tam Xoa Kích trồi lên từ xoáy nước, chụp lấy rồi theo cột nước giáng xuống ---------- */
function haiPose(t) {
  const C = HCUT, I = IDLES[2]; if (me.form === 1) return { ...IDLES[1], ...BOWED, blink: 1 };
  if (t < C.land) return { ...I, torso: 30, aB: 40, fB: 52, axA: -6, hai: 22, tL: -30, kL: -70, tR: 60, kR: -30, air: true, shout: 1 };
  if (t < C.land + 16) return { ...I, ...KNEEL }; return mix({ ...I, ...KNEEL }, I, smooth(kq(t, C.land + 16, C.land + 34)));
}
function haiStep() {
  const t = ++cut.t, C = HCUT; dark = t < C.land ? 14 : 5; if (flash) flash--; if (shake) shake--;
  if (t === 13) tiengN('nuocnhe', 1, .8); if (t === C.nuoc) { tiengN('nuocto', .9, .8); thud(.6); shake = 10; } if (t > C.nuoc && t < C.chim && t % 16 === 0) tiengN('nuocnhe', .7, .7); if (t === C.mat + 8) hum();
  if (t === C.bung) { flash = 9; shake = 24; thud(1); tiengN('nuocto', 1, 1.1); } if (t === C.kich) { flash = 7; shake = 16; thud(.9); tiengN('gong', .8, 1.2); whoosh(); } if (t === C.chup) { shake = 16; thud(1); tiengN('nuocto', 1); }
  if (t === C.land - 12) { fx = []; goForm2(); me.hp = Math.min(1000, me.hp + 60); me.en = Math.max(me.en, 60); buttons(); }
  if (t >= C.land - 12) { const k = kq(t, C.land - 12, C.land); me.alt = t < C.land ? 330 * (1 - k * k) : 0; me.vy = 0; }
  if (t === C.land) { flash = 6; blast(me.x, GY - 40, 150, NUOC); songLan(me.x, 0, 230, 70); toeNuoc(me.x, GY, 16, 0, 2); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Biển cả, nghe lệnh ta!', 90); }
  if (t > C.land) dm.step();
  if (t >= C.end) { cut = null; me.alt = 0; me.hitAt = T; me.play('idle'); $('name').textContent = ''; }
}
function haiDraw() {
  const t = cut.t, C = HCUT, f = me.face; if (t >= C.land) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (shake) g.translate(((hash(t) - .5) * shake) | 0, ((hash(t + 5) - .5) * shake * .6) | 0); g.imageSmoothingEnabled = false;
  const nguoi = (o, form, x, y, k, tint) => stamp({ ...IDLES[form], ...o }, form, x, y, f, k, tint);
  if (t < C.chim) { // tối: giọt nước rơi, vòng sóng lan, nước dâng
    g.fillStyle = '#030812'; g.fillRect(-40, -40, W + 80, H + 80); const u = kq(t, C.nuoc, C.chim), y0 = 318, lv = lerp(y0 + 60, -70, u * u * (3 - 2 * u));
    lowres(q => { if (t < 13) { const y = lerp(-20, y0, (t / 13) ** 2); poly(q, [[400, y - 16], [406, y], [400, y + 7], [394, y]], '#c8f8ff'); } else for (let i = 0; i < 4; i++) { const n = (t - 13 - i * 9) / 34; if (n <= 0 || n >= 1) continue; q.globalAlpha = 1 - n; q.strokeStyle = i % 2 ? '#8ee6f4' : '#34a8dc'; q.lineWidth = 6 * (1 - n) + 1; q.beginPath(); q.ellipse(400, y0, 420 * n, 62 * n, 0, 0, 6.284); q.stroke(); } q.globalAlpha = 1; });
    const nang = u * 40; nguoi({ ...BOWED, ball: 0, blink: 1 }, 1, 400, y0 + 6 - nang, 1, u > .1 ? undefined : '#0c2038');
    if (t >= C.nuoc) lowres(q => { for (const [d, c, al] of [[0, '#0d3670', .55], [16, '#1658a0', .4], [34, '#1f74b8', .26]]) { const P = [[-70, 520]]; for (let i = 0; i <= 22; i++) P.push([-70 + i * 43, lv + d + Math.sin(i * .9 + t * .16 + d) * 11 + Math.sin(i * .37 - t * .1) * 15]); P.push([880, 520]); q.globalAlpha = al; poly(q, P, c); } q.globalAlpha = 1; botSong(q, x => lv + Math.sin((x + 70) * .0209 + t * .16) * 11 + Math.sin((x + 70) * .0086 - t * .1) * 15, 7, t); for (let i = 0; i < 30; i++) { const v = (t * .02 + hash(i)) % 1, y = 470 - v * 420; if (y < lv + 14) continue; q.strokeStyle = '#8ee6f4'; q.lineWidth = 1.6; q.beginPath(); q.arc(hash(i + 4) * W, y, 2 + hash(i + 8) * 5, 0, 6.284); q.stroke(); } });
  } else if (t < C.kich) { // dưới lòng biển, cận mặt: mở mắt, tóc hoá xanh
    const on = t >= C.bung, z = 4.2; lowres(q => { vucNuoc(q, t, on ? 1 : .35); if (on) { rays(q, 400, 210, 18, t * .018, .12, 'rgba(142,230,244,.5)'); rays(q, 400, 210, 18, -t * .013, .06, 'rgba(255,255,255,.55)'); xoayNuoc(q, 400, 215, 150 + (t - C.bung) * 9, t * .5, 1, .8); } });
    if (on) nguoi({ ball: 0, sp: 0, head: 0, aB: -20, fB: 20, aF: 10, fF: 40, hai: 0, hao: 0, shout: t > C.bung + 6 ? 1 : 0 }, 2, 400, 330 + 168 * z, z); else nguoi({ ball: 0, head: 10 - kq(t, C.mat, C.bung) * 10, blink: t < C.mat + 12 ? 1 : 0, calm: 1 }, 1, 400, 330 + 168 * z, z);
    if (!on) { g.fillStyle = `rgba(6,24,64,${.7 - kq(t, C.mat, C.bung) * .35})`; g.fillRect(-40, -40, W + 80, H + 80); }
  } else if (t < C.chup) { // Tam Xoa Kích trồi lên giữa xoáy nước
    const u = kq(t, C.kich, C.chup); lowres(q => { vucNuoc(q, t, 1); for (let i = 5; i > 0; i--) xoayNuoc(q, 400, 225, i * 62, t * (.5 + i * .05), i % 2 ? 1 : -1, .28 + .1 * (5 - i)); cotNuoc(q, 400, 54 * (1 - u * .55), t, H + 50, -70, 0); });
    g.save(); g.translate(400, lerp(470, 262, ease(Math.min(1, u * 1.5)))); g.scale(2.1, 2.1); spearAt(0, 6, -Math.PI / 2 + (1 - ease(u)) * 2.6, t < C.kich + 8); g.restore();
  } else { // chụp lấy kích, sóng thần dựng sau lưng
    const u = kq(t, C.chup, C.land); lowres(q => { troiBao(q, t); songLon(q, 420, 330 * ease(Math.min(1, u * 1.8)), t, 1); q.fillStyle = '#071c42'; q.fillRect(-60, 392, W + 120, 200); for (let i = 0; i < 12; i++) { q.fillStyle = 'rgba(142,230,244,.55)'; const w = 240 - i * 14; q.fillRect(400 - w / 2 + Math.sin(t / 5 + i) * 14, 396 + i * 5, w, 2); } });
    const p = { ...IDLES[2], torso: -4, head: -8, aB: 140, fB: 168, hai: 0, aF: 60, fF: 96, axA: 148 + (1 - ease(Math.min(1, u * 3))) * 400, shout: u > .3 ? 1 : 0 }, s = pixelBody(p, 2, undefined, { cape: -26 + Math.sin(t / 4) * 6, hot: 1 }); g.save(); g.translate(400 - 10 * f, 408); g.scale(2 * f, 2); g.drawImage(s, -BODY.SX, -BODY.SY); g.restore(); if (t > C.land - 5) { g.fillStyle = `rgba(226,251,255,${(t - C.land + 5) / 5})`; g.fillRect(-40, -40, W + 80, H + 80); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); bars(Math.min(1, t / 8)); if (t >= C.chup) cineText('OCEAN SOVEREIGN – HẢI THẦN THỐNG TRỊ', 400, 434, 26, '#c8f8ff', kq(t, C.chup + 6, C.chup + 12)); if (flash > 2) { g.fillStyle = `rgba(226,251,255,${Math.min(.8, flash / 11)})`; g.fillRect(0, 0, W, H); } g.restore();
}
