/* Cảnh biến hình "Cơn Giận Mặt Trời": đang cười thì tắt hẳn · tối sầm, chỉ còn quả cầu và hai mắt · quả cầu bay lên, hút hết ánh sáng, kéo dài thành ngọn giáo
 * · cận mặt, tóc bùng lửa vàng, giáp thần hiện ra · chụp lấy giáo trước mặt trời mọc · lao xuống sân, chấn văng địch. Lần sau trong trận bỏ bớt đoạn cười. */
const CUT = { stop: 34, night: 46, rise: 74, spear: 112, face: 138, burst: 158, grab: 180, land: 214, end: 262 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Thanh Giận chưa đầy', 60);
  me.ctx = 0; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0; me.away = 0;
  cut = { t: seenCut ? 20 : 0, from: { ...IDLES[1], ...me.pose } }; seenCut = true; $('name').textContent = 'Cơn Giận Mặt Trời';
  if (Math.abs(dm.x - me.x) < 170) { dm.x = clamp(me.x + 190 * me.face, 70, W - 70); if (Math.abs(dm.x - me.x) < 130) me.x = clamp(dm.x - 190 * me.face, 70, W - 70); }
  moChon(); // chọn hình thái trước (hai-chon.js), rồi mới tới cảnh biến hình
}
const LAUGHP = { torso: -14, head: -12, aF: 40, fF: 126, aB: 30, fB: 116, laugh: 1 }, BOWED = { torso: 12, head: 24, aF: 20, fF: 60, aB: -8, fB: 14, calm: 1 }, KNEEL = { torso: 26, head: -12, ...CROUCH, aB: 32, fB: 44, axA: -2, hai: 22 };
function cutPose(t) { // dáng thật trên sân, gọi từ Actor.step
  if (cut.chon) return { ...IDLES[1], ...me.pose, ...cut.from }; if (cut.hai) return haiPose(t);
  const C = CUT; if (me.form === 1) return t < C.stop ? mix(cut.from, { ...IDLES[1], ...LAUGHP, y: -Math.abs(Math.sin(t / 3)) * 4 }, ease(clamp(t / 8, 0, 1))) : { ...IDLES[1], ...BOWED };
  const I = IDLES[2]; if (t < C.land) return { ...I, torso: 30, aB: 40, fB: 52, axA: -6, hai: 22, tL: -30, kL: -70, tR: 60, kR: -30, air: true, shout: 1 };
  if (t < C.land + 16) return { ...I, ...KNEEL }; return mix({ ...I, ...KNEEL }, I, smooth(kq(t, C.land + 16, C.land + 34)));
}
function goForm2() { me.form = 2; me.ctx = 100; me.heat = 0; me.lau = 0; me.laughT = 0; me.hitAt = T; theme(2); me.pose = { ...IDLES[2] }; me.play('idle'); }
function cutStep() {
  if (cut.chon) return chonStep(); if (cut.hai) return haiStep();
  const t = ++cut.t, C = CUT; dark = t < C.land ? 14 : 5; if (flash) flash--; if (shake) shake--;
  if (t < C.stop && t % 9 === 4) { thud(.14); say('HA' + ' HA'.repeat(Math.min(3, t / 9 | 0)) + '!', 14); }
  if (t === C.stop) { say(''); shake = 4; } if (t === C.night) thud(.8); if (t > C.night && t < C.rise && t % 14 === 0) thud(.3); // nhịp tim
  if (t > C.rise && t < C.spear && t % 5 === 0) hum(); if (t === C.spear) { flash = 9; shake = 20; thud(1); whoosh(); zapSfx(); } if (t === C.face) whoosh();
  if (t === C.burst) { flash = 9; shake = 26; thud(1); whoosh(); } if (t === C.grab) { shake = 14; thud(.8); }
  if (t === C.land - 12) { fx = []; goForm2(); me.hp = Math.min(1000, me.hp + 60); me.en = Math.max(me.en, 60); buttons(); }
  if (t >= C.land - 12) { const k = kq(t, C.land - 12, C.land); me.alt = t < C.land ? 330 * (1 - k * k) : 0; me.vy = 0; }
  if (t === C.land) { flash = 6; blast(me.x, GY - 40, 150, PAL.sun); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; debris(me.x, GY - 6, 10, '#c8743a'); say('Hết giờ đùa rồi.', 90); }
  if (t > C.land) dm.step();
  if (t >= C.end) { cut = null; me.alt = 0; me.hitAt = T; me.play('idle'); $('name').textContent = ''; }
}
function cutBack() { }
const dawnSky = (q, k, hy = 300) => { const A = ['#0a0410', '#1c0818', '#3a1020', '#6a1c28', '#a83a28', '#e06a2c', '#ffb04a']; for (let i = 0; i < 9; i++) { q.fillStyle = A[clamp(Math.round(i * k * .8), 0, 6)]; q.fillRect(-60, -60 + i * 42, W + 120, i > 7 ? 200 : 60); } };
function bust(form, o, x, y, k, f) { stamp({ ...IDLES[form], ball: 0, sp: 0, ...o }, form, x, y, f, k); }
function cutDraw() {
  if (cut.chon) return chonDraw(); if (cut.hai) return haiDraw();
  const t = cut.t, C = CUT, f = me.face; if (t >= C.land) return; if (t < C.stop) { const k = kq(t, 0, 10) * .5; bars(k); return; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (shake) g.translate(((hash(t) - .5) * shake) | 0, ((hash(t + 5) - .5) * shake * .6) | 0); g.imageSmoothingEnabled = false;
  if (t < C.night) { // cận mặt: nụ cười tắt
    lowres(q => { q.fillStyle = '#ffc860'; q.fillRect(-60, -60, W + 120, H + 120); rays(q, 400, 225, 16, t * .004, .14, '#ffdc8a'); }); const z = 4; bust(1, t < C.stop + 5 ? { laugh: 1, head: -4 } : { head: 6, calm: 1 }, 400, 330 + 168 * z, z, f); g.fillStyle = `rgba(0,0,0,${kq(t, C.stop + 6, C.night - 1)})`; g.fillRect(-40, -40, W + 80, H + 80);
  } else if (t < C.spear) { // tối: cầu bay lên, hút ánh sáng
    const u = kq(t, C.rise, C.spear), y0 = 300, y = lerp(y0, 190, smooth(u)), h = Math.min(3, u * 4 | 0); g.fillStyle = '#050208'; g.fillRect(-40, -40, W + 80, H + 80);
    lowres(q => { if (u > 0) rush(q, 400, y, 30, t, 70 + (1 - u) * 160, 26 + u * 40, ['#ffd24a', '#ff8a2a', '#ffffff']); poly(q, blob(400, y, 60 + u * 40, .1, t >> 2, 22), 'rgba(255,138,42,.14)'); });
    const s = pixelBodyDark({ ...IDLES[1], ...BOWED, blink: 0, ball: 0 }); g.save(); g.translate(400 - 40 * f, 418); g.scale(2 * f, 2); g.globalAlpha = 1; g.drawImage(s, -BODY.SX, -BODY.SY); g.restore();
    if (t > C.night + 8) for (const d of [-1, 0]) { g.fillStyle = t % 40 < 3 ? '#ffffff' : '#ffb040'; } g.save(); const r = 13 + u * 12; g.translate(400, y); const st = 1 + kq(t, C.spear - 10, C.spear) * 4; g.scale(1 / Math.sqrt(st), st); if (u < .75) for (let i = 1; i < 3; i++) { const n = i * 3.14 + t * .16, d = 110 * (1 - u / .75) + 8; orb(Math.cos(n) * d, Math.sin(n) * d * .55, 13, h, i); } orb(0, 0, r, h, 0); g.restore();
  } else if (t < C.face) { // giáo hiện hình, xoay chậm
    const u = kq(t, C.spear, C.face); lowres(q => { q.fillStyle = '#2a1406'; q.fillRect(-60, -60, W + 120, H + 120); rays(q, 400, 225, 18, t * .01, .1, '#6a3a0c'); rays(q, 400, 225, 18, -t * .014, .05, '#e89a2a'); sunPillar(q, 400, 60 * (1 - u) + 14, t, H + 40, -60); });
    g.save(); g.translate(400, 246); g.scale(2.1, 2.1); spearAt(0, 6, -Math.PI / 2 + (1 - ease(u)) * 1.6, t < C.spear + 8); g.restore();
  } else if (t < C.grab) { // cận mặt: tóc bùng lửa
    const on = t >= C.burst, z = 4.2; lowres(q => { q.fillStyle = on ? '#a85a10' : '#0c0408'; q.fillRect(-60, -60, W + 120, H + 120); if (on) { rays(q, 400, 210, 20, t * .02, .13, '#e8921e'); rays(q, 400, 210, 20, -t * .016, .07, '#ffd24a'); for (let i = 0; i < 26; i++) { const k = (t * .05 + hash(i)) % 1; poly(q, blob(hash(i + 9) * W, H + 20 - k * 520, 26 * (1 - k), .5, i + (t >> 1), 10), PAL.sun[2 + i % 3]); } } });
    if (on) bust(2, { head: 0, aB: -20, fB: 20, aF: 10, fF: 40, hai: 0, shout: t > C.burst + 6 }, 400, 330 + 172 * z, z, f); else bust(1, { head: 10 - kq(t, C.face, C.burst) * 10, blink: t < C.face + 10, calm: 1 }, 400, 330 + 168 * z, z, f);
    if (!on) { g.fillStyle = `rgba(6,2,8,${.72 - kq(t, C.face, C.burst) * .3})`; g.fillRect(-40, -40, W + 80, H + 80); }
  } else { // chụp giáo trước mặt trời mọc
    const u = kq(t, C.grab, C.land); lowres(q => { dawnSky(q, 1); sunDisc(q, 400, 330 - u * 90, 120, t); q.fillStyle = '#1c0810'; q.fillRect(-60, 372, W + 120, 200); for (let i = 0; i < 12; i++) { q.fillStyle = 'rgba(255,176,74,.5)'; const w = 200 - i * 12; q.fillRect(400 - w / 2 + Math.sin(t / 5 + i) * 12, 378 + i * 6, w, 2); } });
    const p = { ...IDLES[2], torso: -4, head: -8, aB: 140, fB: 168, hai: 0, aF: 60, fF: 96, axA: 148 + (1 - ease(Math.min(1, u * 3))) * 400, shout: u > .3 }; const s = pixelBody(p, 2, undefined, { cape: -26 + Math.sin(t / 4) * 6, hot: 1 }); g.save(); g.translate(400 - 10 * f, 408); g.scale(2 * f, 2); g.drawImage(s, -BODY.SX, -BODY.SY); g.restore();
    if (t > C.land - 5) { g.fillStyle = `rgba(255,251,224,${(t - C.land + 5) / 5})`; g.fillRect(-40, -40, W + 80, H + 80); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); bars(1); if (t >= C.grab) cineText('SOLAR ASCENDANT – THẦN GIÁO THÁI DƯƠNG', 400, 434, 26, '#ffe9a0', kq(t, C.grab + 6, C.grab + 12)); if (flash > 2) { g.fillStyle = `rgba(255,246,214,${Math.min(.8, flash / 11)})`; g.fillRect(0, 0, W, H); } g.restore();
}
function pixelBodyDark(p) { return pixelBody(p, 1, '#160a14'); }
