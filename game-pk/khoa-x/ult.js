// Đại tất sát của KhoaX dạng 2 (3 vạch, S+I): "Tia Beam Quét Màn".
// Cận mặt mặt nạ Doom, mắt xanh lá bừng sáng; rồi tụ cầu năng lượng khổng lồ, bắn một tia beam xoay quét qua toàn màn hình
// (từ trời xuống đất, đảo qua lại quanh địch), mỗi lần tia quét qua địch là một đòn; kết thúc bằng vụ nổ xanh lá hất văng. Tổng sát thương 360 như các tuyệt kỹ khác.
const UT = { intro: 50, B0: 120, end: 350 };
const SWEEPS = 6, GAPB = 28, HIT = 30, FINAL = 360 - HIT * SWEEPS;
const SLAM = UT.B0 + GAPB * SWEEPS + 8;
const beamAngle = (t, tg, o) => { const base = Math.atan2((GY - 80 - (tg.alt || 0)) - o[1], (tg.x - o[0])), s = (tg.x - o[0]) >= 0 ? 1 : -1; return [base, .95 * Math.sin((t - UT.B0) * Math.PI / GAPB)]; };
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Tia Beam Quét Màn';
  me.alt = me.vy = 0; me.x = clamp(400 - 230 * f, 90, W - 90); me.face = f; dm.face = -f; dm.x = clamp(400 + 200 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
}
const beamOrigin = () => [me.x + 34 * SHRINK * ult.f, GY - 118 * SHRINK];
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2) thud(.3); if (t === UT.intro) { shake = 10; thud(.7); zapSfx(); }
  me.face = f; me.alt = 0;
  if (t > UT.intro && alive && !['hit', 'launch', 'down'].includes(dm.an)) dm.play('hit');
  if (alive && t > UT.intro) dm.alt = t < SLAM ? Math.sin(t / 6) * 4 : Math.max(0, dm.alt - 18);
  if (t < UT.B0) me.pose = { ...me.base(), aF: 110 + Math.sin(t / 6) * 6, fF: 100, aB: 100, fB: 96, torso: -8, glow: 1, shout: t > UT.intro + 40 };
  else me.pose = { ...me.base(), aF: 96, fF: 80, aB: 90, fB: 76, torso: 8, glow: 1, shout: 1, x: 0 };
  if (t > UT.intro && t < UT.B0 && t % 10 === 0) hum();
  if (t === UT.B0) { flash = 10; shake = 14; thud(.9); whoosh(); }
  if (t > UT.B0 && t < SLAM && t % 6 === 0) { shake = Math.max(shake, 5); zapSfx(); }
  for (let i = 1; i <= SWEEPS; i++) if (t === UT.B0 + GAPB * i) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.5); shake = Math.max(shake, 12); kdots(dm.x, GY - 90 - (dm.alt || 0), 18, 50, 18); burstFx(dm.x, GY - 90, 60, true); }
  if (t === SLAM) { flash = 24; shake = 34; thud(1); whoosh(); dm.alt = 0; crack(dm.x, true, WIND); debris(dm.x, GY - 6, 16, '#0a2a1a'); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 12 * f, 10); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
function beamDraw(t) { // tia beam xoay từ tay ra mép màn hình
  const o = beamOrigin(), [base, off] = beamAngle(t, dm, o), f = ult.f, th = base + off * f, grow = clamp((t - UT.B0) / 8, 0, 1), fade = clamp((SLAM - t) / 10, 0, 1) * grow;
  const len = 1100, ex = o[0] + Math.cos(th) * len, ey = o[1] + Math.sin(th) * len, nx = -Math.sin(th), ny = Math.cos(th);
  g.save(); g.globalAlpha = fade;
  for (const [w, c] of [[44, BLK], [34, WIND], [20, VIOLET], [9, '#ffffff']]) { const w0 = w * .3, w1 = w * 1.2; g.fillStyle = c; g.beginPath(); g.moveTo(o[0] + nx * w0, o[1] + ny * w0); g.lineTo(ex + nx * w1, ey + ny * w1); g.lineTo(ex - nx * w1, ey - ny * w1); g.lineTo(o[0] - nx * w0, o[1] - ny * w0); g.fill(); }
  for (let i = 0; i < 16; i++) { const q = ((t * 14 + i * 71) % len), px = o[0] + Math.cos(th) * q + nx * Math.sin(i * 5 + t / 3) * (10 + q * .02), py = o[1] + Math.sin(th) * q + ny * Math.sin(i * 5 + t / 3) * (10 + q * .02); g.fillStyle = KDC[i % 5]; g.fillRect(px | 0, py | 0, 4, 4); }
  g.restore(); darkOrb(o[0], o[1], 26 + Math.sin(t / 2) * 3);
  // chỗ tia quét qua đất: tia lửa
  const gy = GY, tx = o[0] + (gy - o[1]) / Math.max(.05, Math.sin(th)) * Math.cos(th); if (Math.sin(th) > .05 && tx > 0 && tx < W) for (let i = 0; i < 6; i++) disc(tx + rnd(-24, 24), gy - rnd(0, 18), rnd(2, 5), i % 2 ? GOLD : WHITE);
}
function ultDraw() {
  const u = ult, t = u.t, f = u.f;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt Doom, mắt xanh lá bừng sáng
    const k = 3.4 + t * .01; g.fillStyle = '#020a06'; g.fillRect(-40, -40, W + 80, H + 80);
    for (let i = 0; i < 6; i++) disc(400, 210, 300 - i * 40, `rgba(57,224,138,${.03 + i * .016})`);
    stamp({ ...me.base(), head: 4, glow: 1, shout: t > 30 }, 2, 400, 330 + 180 * k, f, k);
    cineText(t < 26 ? 'Ngươi đã chọc giận bóng tối…' : 'Tia Beam Quét Màn!', 400, 416, t < 26 ? 26 : 36, '#e6fff0', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); if (t > UT.intro - 4) { g.fillStyle = `rgba(255,255,255,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(0,6,3,${t < UT.B0 ? .6 : .38})`; g.fillRect(-40, -40, W + 80, H + 80);
  me.draw(); dm.draw(t >= UT.B0 && t < SLAM && (t - UT.B0 + 4) % GAPB < 5 ? 'rgba(200,255,225,.9)' : undefined);
  if (t < UT.B0) { const o = beamOrigin(), k = ease(clamp((t - UT.intro) / (UT.B0 - UT.intro), 0, 1)); for (let i = 0; i < 12; i++) { const an = i * .52 + t / 6, r = 120 * (1 - k) + 20; g.globalAlpha = .9; g.fillStyle = KDC[i % 5]; g.fillRect(o[0] + Math.cos(an) * r | 0, o[1] + Math.sin(an) * r | 0, 4, 4); } g.globalAlpha = 1; darkOrb(o[0], o[1], 8 + k * 20); }
  else if (t < SLAM + 4) beamDraw(t);
  if (t >= SLAM) { const q = t - SLAM, k = ease(clamp(q / 20, 0, 1)), fade = clamp((UT.end - t) / 30, 0, 1), hx = dm.x, hy = GY - 80;
    g.globalAlpha = fade; for (let i = 0; i < 26; i++) { const an = i * .24, r = 190 * k * (.6 + (i % 4) * .15); g.fillStyle = KDC[i % 5]; g.fillRect(hx + Math.cos(an) * r - 5 | 0, hy + Math.sin(an) * r * .7 - 5 | 0, 10, 10); }
    if (q < 12) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(hx, hy, 60 + q * 14, 40 + q * 8, 0, 0, 6.3); g.fill(); } ring(hx, hy, 230 * k, Math.max(1, 8 - q / 5), WIND); g.globalAlpha = 1;
    if (q > 30) cineText('BÓNG TỐI NUỐT TẤT CẢ.', 400, 200, 28, '#e6fff0', clamp((q - 30) / 10, 0, 1) * fade); }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(230,255,240,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
