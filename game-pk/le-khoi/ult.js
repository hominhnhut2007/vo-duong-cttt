// Đòn kết liễu "Mjolnir Execution" (dạng 2, S+I): mắt kính rực trắng, phóng tia chớp xé đôi màn hình,
// trói địch trong lưới sét rồi bay lên giáng Gungnir-Mjolnir Arc xuống, cột sét hủy diệt nổ tung.
const UT = { intro: 44, tear: 84, bind: 150, rise: 172, slam: 190, end: 262 };
const HITS = 8, HIT = 18, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, x0: 0, cracks: Array.from({ length: 14 }, (_, i) => [i / 13, rnd(-40, 40)]) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Mjolnir Execution';
  me.alt = me.vy = 0; me.axeOut = 0; me.x = clamp(400 - 200 * f, 110, W - 110); me.face = f; dm.face = -f; dm.x = clamp(400 + 110 * f, 110, W - 110); ult.x0 = me.x; if (dm.hp > 0) dm.play('hit');
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2) zapSfx(.3); if (t === UT.intro) { flash = 14; shake = 16; zapSfx(1); thud(.6); }
  if (t < UT.rise) me.pose = { ...OVER, ...UP2, torso: -6, hot: 1, glint: 1, head: -4 };
  else if (t < UT.slam) { const k = ease((t - UT.rise) / (UT.slam - UT.rise)); me.x = lerp(u.x0, dm.x - 60 * f, k); me.alt = Math.sin(k * Math.PI) * 170; me.pose = { ...OVER, ...UP2, hot: 1, tL: -10, kL: -70, tR: 50, kR: -40, air: true }; }
  else { me.alt = 0; me.pose = { ...OVER, ...fit2(LOW), ...CROUCH, torso: 30, hot: 1 }; }
  me.face = f;
  if (t > UT.tear - 6 && t < UT.slam) { dm.alt = 20 + Math.sin(t / 5) * 5; if (alive && dm.an !== 'hit') dm.play('hit'); } // bị lưới sét treo lơ lửng
  for (let i = 0; i < HITS; i++) if (t === UT.tear + 4 + i * 8) { shake = 6; u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); zapSfx(.3); }
  if (t === UT.slam) { flash = 18; shake = 30; dm.alt = 0; dm.an = 'idle'; thud(1); zapSfx(1); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 20 * f, 10, { bounces: 2 }); crack(dm.x, true); dust(dm.x, GY, 20, 0, 12); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = 0; me.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
function ultDraw() {
  const u = ult, t = u.t;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt: kính rực trắng, điện xẹt trên tóc dựng
    g.fillStyle = '#04060c'; g.fillRect(-40, -40, W + 80, H + 80); const k = 6 + t * .02;
    stamp({ ...OVER, glint: t > 14 ? 1 : 0, hot: 1 }, 2, 400, 225 + 155 * k, u.f, k);
    for (let i = 0; i < 3; i++) if ((t + i * 5) % 9 < 3) bolt(rnd(200, 600), rnd(0, 80), rnd(250, 550), rnd(100, 200), 2, '#8fe0ff', 6, 14);
    cineText(t < 22 ? '…' : 'Hết giờ rồi.', 400, 416, t < 22 ? 34 : 22, '#ffe08a', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); return;
  }
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(3,4,10,${clamp((t - UT.intro) / 10, 0, .86)})`; g.fillRect(-40, -40, W + 80, H + 80);
  // tia chớp xé đôi màn hình: một vết nứt sáng chạy chéo cả khung hình, hai nửa lệch nhau
  if (t < UT.slam + 20) { const k = clamp((t - UT.intro) / 12, 0, 1), w = t < UT.tear ? 10 : 4 + Math.sin(t / 2) * 2;
    g.save(); g.beginPath(); u.cracks.forEach(([p, o], i) => { const x = lerp(-20, W + 20, p * k), y = lerp(H * .9, H * .1, p) + o; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    for (const [lw, c] of [[w + 16, 'rgba(80,170,255,.35)'], [w + 6, '#bfefff'], [Math.max(2, w * .4), '#ffffff']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'miter'; g.stroke(); } g.restore(); }
  me.draw(); dm.draw(t > UT.tear && t < UT.slam && (t - UT.tear) % 8 < 3 ? 'rgba(191,239,255,.9)' : undefined);
  // lưới sét trói địch
  const cx = dm.x, cy = GY - 110 - dm.alt;
  if (t > UT.tear && t < UT.slam) for (let i = 0; i < 5; i++) { const q = i * 1.256 + t / 10; bolt(cx + Math.cos(q) * 110, cy + Math.sin(q) * 90, cx + Math.cos(q + 2.5) * 110, cy + Math.sin(q + 2.5) * 90, 2, i % 2 ? '#ffe08a' : '#8fe0ff', 8, 12); }
  if (t > UT.intro && t < UT.bind) { const k = clamp((t - UT.intro) / 10, 0, 1); cineText('MJOLNIR EXECUTION', 400, 150, 40, '#ffffff', k); cineText('Gungnir-Mjolnir Arc', 400, 184, 16, '#ffe08a', k); }
  if (t >= UT.slam) { const q = t - UT.slam; // cột sét hủy diệt
    if (q < 26) { g.save(); g.globalAlpha = 1 - q / 26; g.fillStyle = '#bfefff'; g.fillRect(cx - 70 - q * 4, -20, 140 + q * 8, GY + 20); g.fillStyle = '#ffffff'; g.fillRect(cx - 30, -20, 60, GY + 20); g.restore(); for (let i = 0; i < 4; i++) bolt(cx + rnd(-90, 90), -10, cx + rnd(-30, 30), GY, 4, '#ffe08a', 10, 26); }
    ring(cx, GY, q * 14, Math.max(1, 12 - q / 3), '#ffe08a');
    if (q > 18) { const k = clamp((q - 18) / 10, 0, 1); cineText('BLACKOUT.', 400, 170, 50, '#ffe08a', k); } }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(230,246,255,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
