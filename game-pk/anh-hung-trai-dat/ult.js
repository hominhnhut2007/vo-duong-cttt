// Đại Tất Sát "Shadow Break: Cataclysm" (dạng 2, W+I hoặc S+I, 3 vạch): cận mặt, mắt rực đỏ; bay lơ lửng lên cao giữa hào quang đỏ tím và sấm sét,
// Huyết Ảnh Kiếm phóng đại thành đại kiếm năng lượng khổng lồ, rồi lao sầm xuống giáng một nhát bổ trời, sàn đấu rung chuyển,
// vụ nổ hủy diệt bao trùm hơn nửa màn hình.
const UT = { intro: 56, rise: 120, grow: 170, dive: 198, end: 316 };
const HITS = 6, HIT = 25, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, seed: rnd(0, 99), x0: 0 };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Shadow Break: Cataclysm';
  me.alt = me.vy = 0; me.x = clamp(400 - 200 * f, 100, W - 100); me.face = f; dm.face = -f; dm.x = clamp(400 + 120 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
  ult.x0 = me.x;
}
// góc đại kiếm: dựng thẳng lên trời, rồi bổ xuống trước mặt
const bigAng = t => t < UT.grow ? -90 : lerp(-90, 40, ease(clamp((t - UT.grow) / (UT.dive - UT.grow), 0, 1)));
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2) thud(.3); if (t === UT.intro) { shake = 12; thud(.7); whoosh(); }
  if (t < UT.grow) { const k = ease(clamp((t - UT.intro) / 50, 0, 1)); me.alt = 150 * k; me.pose = { ...LORD, ...RAISE, aB: -20, fB: 20, sa: -20, glow: 1, air: true, y: Math.sin(t / 9) * 3 }; }
  else if (t < UT.dive) { const k = ease((t - UT.grow) / (UT.dive - UT.grow)); me.alt = lerp(150, 20, k); me.x = lerp(u.x0, dm.x - 90 * f, k); me.pose = { ...LORD, torso: lerp(-10, 30, k), aF: lerp(175, 60, k), fF: lerp(180, 40, k), aB: -30, fB: 10, sa: -20, glow: 1, air: true }; }
  else { me.alt = Math.max(0, me.alt - 4); me.pose = { ...LORD, torso: 26, ...CROUCH, aF: 60, fF: 40, sa: 60, glow: 1, air: me.alt > 0 }; }
  me.face = f;
  if (t > UT.intro && t < UT.dive && t % 9 === 0) { zapSfx(); shake = Math.max(shake, 5); }
  if (t > UT.rise && t < UT.grow && t % 5 === 0) hum();
  if (t > UT.intro && t < UT.dive + 70) { dm.alt = t < UT.dive ? 10 + Math.sin(t / 6) * 4 : 0; if (alive && dm.an !== 'hit') dm.play('hit'); }
  if (t === UT.dive) { flash = 22; shake = 34; thud(1); whoosh(); crack(dm.x, true); crack(dm.x + 140, true); crack(dm.x - 140, true); debris(dm.x, GY - 6, 16); }
  for (let i = 0; i < HITS; i++) if (t === UT.dive + 6 + i * 9) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.3); shake = Math.max(shake, 14); }
  if (t === UT.dive + 72) { flash = 14; shake = 26; dm.alt = 0; dm.an = 'idle'; thud(1); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 18 * f, 12, { bounces: 2 }); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
// đại kiếm năng lượng: lõi đen, mép đỏ rực, quầng tím, sét bò dọc thân
function greatsword(x, y, ang, len, w, t) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const p = 1 + Math.sin(t / 2) * .06;
  for (const [k, c, a] of [[2.2, PURP, .22], [1.6, RED, .4]]) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(0, -w * k * p / 2); g.lineTo(len * .86, -w * k * p / 2); g.lineTo(len + w * k * .5, 0); g.lineTo(len * .86, w * k * p / 2); g.lineTo(0, w * k * p / 2); g.fill(); }
  g.globalAlpha = 1;
  g.fillStyle = RED; g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(len * .86, -w / 2); g.lineTo(len, 0); g.lineTo(len * .86, w / 2); g.lineTo(0, w / 2); g.fill();
  g.fillStyle = BLK; g.beginPath(); g.moveTo(0, -w * .3); g.lineTo(len * .84, -w * .3); g.lineTo(len - w * .4, 0); g.lineTo(len * .84, w * .3); g.lineTo(0, w * .3); g.fill();
  line(w * .4, -w * .12, len * .8, -w * .12, Math.max(1, w * .08), '#ffd0c0');
  for (let i = 0; i < 3; i++) bolt(len * (.1 + i * .3), (hash(t + i) - .5) * w, len * (.3 + i * .3), (hash(t * 2 + i) - .5) * w * 1.6, t * 3 + i, 2);
  g.fillStyle = '#2a2a30'; g.fillRect(-w * .2, -w * 1.1, w * .5, w * 2.2); // chắn tay
  g.restore();
}
function ultDraw() {
  const u = ult, t = u.t;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt: mắt đỏ rực dần, sét tím bò quanh, tóc đỏ dựng ngược
    g.fillStyle = '#080204'; g.fillRect(-40, -40, W + 80, H + 80); const k = 6 + t * .02, gl = clamp((t - 10) / 20, 0, 1);
    for (let i = 0; i < 6; i++) disc(400, 210, 300 - i * 40, `rgba(255,58,74,${.02 + i * .014 * gl})`);
    for (let i = 0; i < 7; i++) flame(60 + i * 115, H + 10, 160 + gl * 120, 40, i * 9, .7 * gl);
    stamp({ ...LORD, head: 4, glow: gl, shout: t > 34 }, 2, 400, 236 + 166 * k, u.f, k);
    if (t > 14) for (let i = 0; i < 3; i++) bolt(400 + (i - 1) * 240, 0, 400 + (i - 1) * 120 + (hash(t + i) - .5) * 100, 200, t + i * 7, 3);
    cineText(t < 28 ? 'Shadow…' : 'Break.', 400, 416, t < 28 ? 30 : 36, '#ffe0d8', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); if (t > UT.intro - 4) { g.fillStyle = `rgba(255,224,216,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(14,2,6,${clamp((t - UT.intro) / 14, 0, .8)})`; g.fillRect(-40, -40, W + 80, H + 80);
  // hào quang đỏ tím quanh người và sét đánh xuống sàn
  const mx = me.x, my = GY - me.alt - 70, au = clamp((t - UT.intro) / 20, 0, 1) * (t > UT.dive + 40 ? clamp((UT.end - t) / 40, 0, 1) : 1);
  if (t < UT.dive + 10) { for (let i = -3; i <= 3; i++) flame(mx + i * 14, GY - me.alt + 6, 130 - Math.abs(i) * 14, 22, i * 5 + t / 3, au * .85); for (let i = 0; i < 4; i++) bolt(mx, my, mx + Math.cos(t / 5 + i * 1.6) * 90, my + Math.sin(t / 5 + i * 1.6) * 70, t + i, 2); }
  if (t > UT.intro + 10 && t < UT.dive && t % 9 < 4) { const bx = 80 + hash(t >> 3) * 640; bolt(bx, -10, bx + rnd(-40, 40), GY, t, 4, t % 2 ? VIOLET : RED); }
  me.draw(); dm.draw(t > UT.dive && t < UT.dive + 70 && (t - UT.dive) % 9 < 3 ? 'rgba(255,230,220,.9)' : undefined);
  // đại kiếm mọc dài ra từ tay
  if (t > UT.rise - 10 && t < UT.dive + 14) {
    const [hx, hy] = toStage(me, me.pose.hand || [30, -110]), len = 330 * ease(clamp((t - UT.rise + 10) / 40, 0, 1)), a = bigAng(t) * R, ang = u.f > 0 ? a : Math.PI - a;
    greatsword(hx, hy, ang, len, 34, t);
    if (t > UT.grow && t < UT.dive) { g.globalAlpha = .35; for (let i = 1; i <= 3; i++) { const b = bigAng(t - i * 3) * R; greatsword(hx, hy, u.f > 0 ? b : Math.PI - b, len, 30, t); } g.globalAlpha = 1; } // vệt bổ
  }
  if (t > UT.intro && t < UT.grow + 10) { const k = clamp((t - UT.intro) / 10, 0, 1); cineText('SHADOW BREAK: CATACLYSM', 400, 140, 38, '#ffe0d8', k); cineText('Anh Hùng Trái Đất · đại tất sát', 400, 172, 16, '#ff9aa4', k); }
  // vụ nổ hủy diệt: vòm lửa đỏ đen phủ hơn nửa màn hình
  if (t >= UT.dive) {
    const q = t - UT.dive, cx = dm.x, k = ease(clamp(q / 26, 0, 1)), R0 = 470 * k, fade = clamp((UT.end - t) / 40, 0, 1);
    g.globalAlpha = .5 * fade; g.fillStyle = PURP; g.beginPath(); g.ellipse(cx, GY, R0 * 1.1, R0 * .8, 0, Math.PI, 0); g.fill();
    g.globalAlpha = .8 * fade; g.fillStyle = RED; g.beginPath(); g.ellipse(cx, GY, R0 * .85, R0 * .6, 0, Math.PI, 0); g.fill();
    g.globalAlpha = .9 * fade; g.fillStyle = BLK; g.beginPath(); g.ellipse(cx, GY, R0 * .6, R0 * .42, 0, Math.PI, 0); g.fill();
    g.globalAlpha = fade; if (q < 14) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, GY, 120 + q * 20, 60 + q * 10, 0, Math.PI, 0); g.fill(); }
    for (let i = 0; i < 12; i++) flame(cx + (i - 5.5) * R0 * .15, GY + 4, R0 * .5 * (.6 + hash(i) * .6), 34, i * 7 + q / 2, fade * .9);
    ring(cx, GY - 40, R0, Math.max(1, 10 - q / 6), '#ffd0c0'); g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) bolt(cx, GY - 60, cx + Math.cos(i * 1.26 + q / 9) * R0 * .9, GY - 60 + Math.sin(i * 1.26 + q / 9) * R0 * .4, q + i, 3, i % 2 ? VIOLET : RED);
    if (q > 70) cineText('…Trái Đất vẫn đứng vững.', 400, 196, 26, '#ffe0d8', clamp((q - 70) / 10, 0, 1) * fade);
  }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(255,232,224,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
