// Tuyệt kỹ "Hắc Quang Diệt Thế" (dạng 2, S+I, 3 vạch): cận mặt nạ, khe mắt rực xanh; bay lên giữa ba vòng ấn chú,
// nén một khối cầu đen đặc Kirby dots giữa hai tay, rồi phóng tia beam khổng lồ quét từ trời xuống đất, quét qua cả màn hình,
// kết liễu bằng một vụ nổ hắc quang hất văng đối thủ.
const UT = { intro: 50, rise: 104, beam: 128, sweep: 226, end: 300 };
const HITS = 8, HIT = 24, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, seed: rnd(0, 99) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Hắc Quang Diệt Thế';
  me.alt = me.vy = 0; me.x = clamp(400 - 230 * f, 100, W - 100); me.face = f; dm.face = -f; dm.x = clamp(400 + 150 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
}
const beamAng = t => { const u = clamp((t - UT.beam) / (UT.sweep - UT.beam), 0, 1); return lerp(-38, 18, ease(u)) * R; }; // góc tia, quét từ trên trời xuống mặt đất
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2) thud(.3); if (t === UT.intro) { shake = 10; thud(.6); whoosh(); }
  if (t < UT.rise) { const k = ease(clamp((t - UT.intro) / 40, 0, 1)); me.alt = 70 * k; me.pose = { ...LORD, ...RAISE, wind: 1, y: 0, air: true }; }
  else if (t < UT.beam) me.pose = { ...LORD, ...CAST, aF: 80, fF: 70, aB: 70, fB: 60, wind: 1, air: true };
  else if (t < UT.sweep) me.pose = { ...LORD, ...CAST, aF: 90 + beamAng(t) / R, fF: 90 + beamAng(t) / R, aB: 80 + beamAng(t) / R, fB: 80 + beamAng(t) / R, torso: 10, wind: 1, air: true };
  else { me.alt = Math.max(0, me.alt - 4); me.pose = { ...LORD, wind: .4, air: me.alt > 0 }; }
  me.face = f;
  if (t > UT.beam && t % 4 === 0) { shake = Math.max(shake, 7); hum(); }
  if (t > UT.rise - 20 && t < UT.sweep) { dm.alt = 16 + Math.sin(t / 5) * 6; if (alive && dm.an !== 'hit') dm.play('hit'); }
  for (let i = 0; i < HITS; i++) if (t === UT.beam + 14 + i * 10) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.25); }
  if (t === UT.sweep) { flash = 18; shake = 30; dm.alt = 0; dm.an = 'idle'; thud(1); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 20 * f, 11, { bounces: 2 }); crack(dm.x, true); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
// tia hắc quang: lõi trắng xanh, quầng xanh độc, cầu đen trôi dọc thân tia, viền sét
function beam(x, y, ang, len, w, t, seed) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const pulse = 1 + Math.sin(t / 2) * .08;
  for (const [ww, c, a] of [[w * 1.9, GREEN, .25], [w * 1.35, GREEN, .55], [w, TOXIC, .95], [w * .45, '#f2ffe8', 1]]) { g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, -ww * pulse / 2, len, ww * pulse); }
  g.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const px = (i * 61 + t * 14) % len, py = (hash(seed + i) - .5) * w * 1.2, s = 3 + hash(i + seed * 2) * w * .14; disc(px, py, s + 2.4, TOXIC); disc(px, py, s, VOID); }
  for (let i = 0; i < 4; i++) bolt(0, (i - 1.5) * w * .4, len * .5 + i * 90, (hash(t + i) - .5) * w * 1.6, t * 3 + i, 2);
  disc(0, 0, w * .9 * pulse, TOXIC); disc(0, 0, w * .5, '#f2ffe8'); kirby(0, 0, w * 1.1, 10, (t >> 2) + seed, 1);
  g.restore();
}
function ultDraw() {
  const u = ult, t = u.t;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt nạ: khe mắt sáng dần, hắc khí cuộn quanh mũ trùm
    g.fillStyle = '#030404'; g.fillRect(-40, -40, W + 80, H + 80); const k = 6 + t * .02, gl = clamp((t - 10) / 20, 0, 1);
    for (let i = 0; i < 6; i++) disc(400, 210, 300 - i * 40, `rgba(58,211,79,${.02 + i * .012 * gl})`);
    kirby(400, 220, 360, 30, 11, .5 * gl, t / 20);
    stamp({ ...LORD, head: 4, glow: gl, wind: 1 }, 2, 400, 236 + 166 * k, u.f, k);
    if (t > 30) { const q = (t - 30) / 20; g.globalAlpha = .6 * Math.sin(q * Math.PI); g.fillStyle = TOXIC; g.fillRect(0, 166, W, 22); g.globalAlpha = 1; }
    cineText(t < 26 ? '…' : 'Biến mất đi.', 400, 400, t < 26 ? 34 : 24, '#e8ffe0', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); if (t > UT.intro - 4) { g.fillStyle = `rgba(232,255,224,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(2,6,3,${clamp((t - UT.intro) / 14, 0, .84)})`; g.fillRect(-40, -40, W + 80, H + 80);
  const hx = me.x + 40 * u.f, hy = GY - me.alt - 80;
  // ba vòng ấn sau lưng
  for (let i = 0; i < 3; i++) sigil(me.x - 10 * u.f, GY - me.alt - 80, 70 + i * 34, t / (18 - i * 4) * (i % 2 ? -1 : 1), clamp((t - UT.intro - i * 8) / 14, 0, .85) * (t > UT.sweep + 20 ? clamp((UT.end - t) / 30, 0, 1) : 1), 1);
  sigil(me.x, GY + 2, 110, t / 16, clamp((t - UT.intro) / 20, 0, .8), .3);
  // mưa Kirby dots khắp màn hình
  kirby(400, 225, 520, 40, (t >> 3) + 5, .35, t / 40);
  me.draw(); dm.draw(t > UT.beam && t < UT.sweep && (t - UT.beam) % 10 < 3 ? 'rgba(230,255,220,.9)' : undefined);
  if (t > UT.rise - 24 && t < UT.beam) { const k = clamp((t - UT.rise + 24) / 46, 0, 1); disc(hx, hy, 34 * k + 6, 'rgba(58,211,79,.35)'); disc(hx, hy, 22 * k + 4, VOID); kirby(hx, hy, 40 * k, 14, t >> 1, 1, t / 8); ring(hx, hy, 60 - k * 40, 2, TOXIC); }
  if (t >= UT.beam && t < UT.sweep + 8) beam(hx, hy, u.f > 0 ? beamAng(t) : Math.PI - beamAng(t), 1000, 64 * clamp((t - UT.beam) / 6, .2, 1) * (t > UT.sweep ? (UT.sweep + 8 - t) / 8 : 1), t, u.seed);
  if (t > UT.intro && t < UT.beam + 20) { const k = clamp((t - UT.intro) / 10, 0, 1); cineText('HẮC QUANG DIỆT THẾ', 400, 140, 42, '#e8ffe0', k); cineText('KhoaX · tuyệt kỹ', 400, 174, 16, '#8fd99a', k); }
  if (t >= UT.sweep) { const q = t - UT.sweep, cx = dm.x, cy = GY - 70 - dm.alt; if (q < 18) { disc(cx, cy, q * 9, `rgba(168,255,112,${.5 - q / 40})`); ring(cx, cy, q * 22, Math.max(1, 12 - q / 2), TOXIC); kirby(cx, cy, q * 12, 24, 31, 1 - q / 18); } if (q > 18) cineText('…Hết.', 400, 190, 30, '#e8ffe0', clamp((q - 18) / 10, 0, 1)); }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(232,255,224,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
