/* Lên dạng 2 ra hình thái nào: xem máu lúc bấm J+K. Đang ít máu hơn địch thì biển nổi giận, ra Hải Thần; bằng hoặc nhiều hơn thì mặt trời lên, ra Thần Giáo.
 * Thanh Giận đổi sang xanh khi đang nghiêng về Hải Thần (dau/arena.js). Thần Giáo dùng cảnh biến hình cũ trong mo.js, Hải Thần dùng cảnh "Triều Dâng" ở dưới. */
const HCUT = { nuoc: 26, chim: 74, mat: 78, bung: 104, kich: 128, chup: 160, land: 200, end: 246 };
const tiengN = (n, v = 1, p = 1) => { if (!window.DBG_HOLD && window.AM && AM.play && !(typeof stats !== 'undefined' && stats)) AM.play(n, { v, p, x: me ? me.x : 400 }); };
const seHai = () => me.hp < dm.hp; // lên dạng ngay lúc này thì ra Hải Thần
function dinhHinh() { const h = seHai() ? 1 : 0; datHinh(h); if (!h) return; cut.hai = 1; cut.t = 0; theme(1, me.el || 0); $('name').textContent = 'Triều Dâng'; } // gọi ở cuối transform()
function vucNuoc(q, t, k = 1) { // lòng biển: xanh thẫm dần xuống đáy, tia sáng rọi từ mặt nước
  manNuoc(q, (x, y) => { const xa = x - y * .32, a = nn(xa * .42 + t * .1, 20 + y * .03), b = nn(xa * 1.1 - t * .16, 70 + y * .05), n = nn(x * .7 + t * .2, y * .7 - t * .35), sau = y / NH, l = Math.abs(n + nn(x * .8 - t * .22, y * .9 + 40) - 1); return clamp((.52 - sau * .5 + (Math.max(0, a - .5) * 1.1 + Math.max(0, b - .55) * .6) * (1 - sau * .75) + (l < .03 ? .16 : 0) * (1 - sau)) * (.3 + .7 * k), 0, 1); }); // lòng biển: tia nắng xiên lay động, gợn sáng gần mặt nước, đáy tối
  for (let i = 0; i < 26; i++) { const u = (t * (.004 + hash(i) * .005) + hash(i + 9)) % 1, r = 1.5 + hash(i + 3) * 4; q.strokeStyle = '#c8f8ff'; q.lineWidth = 1.6; q.globalAlpha = .75 * Math.min(1, (1 - u) * 5); q.beginPath(); q.arc(hash(i + 20) * W + Math.sin(t * .06 + i) * 8, 470 - u * 520, r, 0, 6.284); q.stroke(); } q.globalAlpha = 1;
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
  if (t === C.land) { flash = 6; noNuoc(me.x, GY - 40, 150); songLan(me.x, 0, 230, 70); toeNuoc(me.x, GY, 16, 0, 2); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Biển cả, nghe lệnh ta!', 90); }
  if (t > C.land) dm.step();
  if (t >= C.end) { cut = null; me.alt = 0; me.hitAt = T; me.play('idle'); $('name').textContent = ''; }
}
function haiDraw() {
  const t = cut.t, C = HCUT, f = me.face; if (t >= C.land) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (shake) g.translate(((hash(t) - .5) * shake) | 0, ((hash(t + 5) - .5) * shake * .6) | 0); g.imageSmoothingEnabled = false;
  const nguoi = (o, form, x, y, k, tint) => stamp({ ...IDLES[form], ...o }, form, x, y, f, k, tint);
  if (t < C.chim) { // tối: giọt nước rơi, vòng sóng lan, nước dâng
    g.fillStyle = '#030812'; g.fillRect(-40, -40, W + 80, H + 80); const u = kq(t, C.nuoc, C.chim), y0 = 318, lv = lerp(y0 + 60, -70, u * u * (3 - 2 * u));
    lowres(q => { if (t < 13) { const y = lerp(-20, y0, (t / 13) ** 2); for (let i = 0; i < 5; i++) giot(400, y - i * 4, 7 - i * 1.3, i ? 0 : .2); loNuoc(q); } else for (let i = 0; i < 4; i++) { const n = (t - 13 - i * 9) / 34; if (n <= 0 || n >= 1) continue; q.globalAlpha = 1 - n; q.strokeStyle = i % 2 ? '#8ee6f4' : '#34a8dc'; q.lineWidth = 6 * (1 - n) + 1; q.beginPath(); q.ellipse(400, y0, 420 * n, 62 * n, 0, 0, 6.284); q.stroke(); } q.globalAlpha = 1; });
    const nang = u * 40; nguoi({ ...BOWED, ball: 0, blink: 1 }, 1, 400, y0 + 6 - nang, 1, u > .1 ? undefined : '#0c2038');
    if (t >= C.nuoc) lowres(q => { longNuoc(q, x => lv + Math.sin((x + 70) * .0209 + t * .16) * 11 + Math.sin((x + 70) * .0086 - t * .1) * 15, t, .74); botSong(q, x => lv + Math.sin((x + 70) * .0209 + t * .16) * 11 + Math.sin((x + 70) * .0086 - t * .1) * 15, 7, t); for (let i = 0; i < 30; i++) { const v = (t * .02 + hash(i)) % 1, y = 470 - v * 420; if (y < lv + 14) continue; q.strokeStyle = '#8ee6f4'; q.lineWidth = 1.6; q.beginPath(); q.arc(hash(i + 4) * W, y, 2 + hash(i + 8) * 5, 0, 6.284); q.stroke(); } });
  } else if (t < C.kich) { // dưới lòng biển, cận mặt: mở mắt, tóc hoá xanh
    const on = t >= C.bung, z = 4.2; lowres(q => { vucNuoc(q, t, on ? 1 : .35); if (on) { rays(q, 400, 210, 18, t * .018, .12, 'rgba(142,230,244,.5)'); rays(q, 400, 210, 18, -t * .013, .06, 'rgba(255,255,255,.55)'); xoayNuoc(q, 400, 215, 150 + (t - C.bung) * 9, t * .5, 1, .8); } });
    if (on) nguoi({ ball: 0, sp: 0, head: 0, aB: -20, fB: 20, aF: 10, fF: 40, hai: 0, hao: 0, shout: t > C.bung + 6 ? 1 : 0 }, 2, 400, 330 + 168 * z, z); else nguoi({ ball: 0, head: 10 - kq(t, C.mat, C.bung) * 10, blink: t < C.mat + 12 ? 1 : 0, calm: 1 }, 1, 400, 330 + 168 * z, z);
    if (!on) { g.fillStyle = `rgba(6,24,64,${.7 - kq(t, C.mat, C.bung) * .35})`; g.fillRect(-40, -40, W + 80, H + 80); }
  } else if (t < C.chup) { // Tam Xoa Kích trồi lên giữa xoáy nước
    const u = kq(t, C.kich, C.chup); lowres(q => { vucNuoc(q, t, 1); for (let i = 5; i > 0; i--) xoayNuoc(q, 400, 225, i * 62, t * (.5 + i * .05), i % 2 ? 1 : -1, .28 + .1 * (5 - i)); cotNuoc(q, 400, 54 * (1 - u * .55), t, H + 50, -70, 0); });
    g.save(); g.translate(400, lerp(470, 262, ease(Math.min(1, u * 1.5)))); g.scale(2.1, 2.1); spearAt(0, 6, -Math.PI / 2 + (1 - ease(u)) * 2.6, t < C.kich + 8); g.restore();
  } else { // chụp lấy kích, sóng thần dựng sau lưng
    const u = kq(t, C.chup, C.land); lowres(q => { troiBao(q, t); songLon(q, 420, 330 * ease(Math.min(1, u * 1.8)), t, 1); manNuoc(q, (x, y) => clamp(matBien(x, y, y - 192, t) - .06, 0, 1), 0, 196, NW - 1, NH - 1); });
    const p = { ...IDLES[2], torso: -4, head: -8, aB: 140, fB: 168, hai: 0, aF: 60, fF: 96, axA: 148 + (1 - ease(Math.min(1, u * 3))) * 400, shout: u > .3 ? 1 : 0 }, s = pixelBody(p, 2, undefined, { cape: -26 + Math.sin(t / 4) * 6, hot: 1 }); g.save(); g.translate(400 - 10 * f, 408); g.scale(2 * f, 2); g.drawImage(s, -BODY.SX, -BODY.SY); g.restore(); if (t > C.land - 5) { g.fillStyle = `rgba(226,251,255,${(t - C.land + 5) / 5})`; g.fillRect(-40, -40, W + 80, H + 80); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); bars(Math.min(1, t / 8)); if (t >= C.chup) cineText('OCEAN SOVEREIGN – HẢI THẦN THỐNG TRỊ', 400, 434, 26, '#c8f8ff', kq(t, C.chup + 6, C.chup + 12)); if (flash > 2) { g.fillStyle = `rgba(226,251,255,${Math.min(.8, flash / 11)})`; g.fillRect(0, 0, W, H); } g.restore();
}
