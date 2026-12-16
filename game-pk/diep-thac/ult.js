// Ultimate "Thủy Quái Xuất Bến": cả đàn thủy quái lái xe tràn ra càn quét, hết đợt này tới đợt khác.
const UT = { call: 40, finale: 196, boom: 222, end: 278 };
const RIDERS = ['carM', 'motoM', 'bikeM', 'sharkM', 'jellyM'];
// [frame trúng, kiểu lao tới, loại quái]. run: xông ngang từ phía Thác, back: đánh úp từ sau lưng địch,
// leap: phóng vọt lên từ mặt nước, rain: rơi từ trên trời
const HORDE = [
  [56, 'run', 1], [64, 'run', 3], [72, 'run', 2], [80, 'run', 0],
  [92, 'back', 3], [100, 'leap', 4], [108, 'back', 1], [116, 'leap', 2],
  [128, 'rain', 0], [136, 'rain', 4], [144, 'rain', 3],
  [154, 'run', 0], [160, 'back', 2], [166, 'rain', 1], [172, 'leap', 3], [178, 'run', 4], [184, 'back', 0], [190, 'rain', 2]
];
const HIT = 12, FINAL = 360 - HIT * HORDE.length; // tổng 360

function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, mobs: [], up: 0, vy: 0, extra: Array.from({ length: 26 }, (_, i) => ({ t0: 48 + i * 5.6, n: RIDERS[i * 3 % 5], lane: i % 3, dir: i % 4 === 3 ? -1 : 1, v: 13 + i % 5 * 2 })) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Thủy Quái Xuất Bến';
  me.alt = me.vy = 0; me.x = clamp(me.x, 110, W - 110); me.face = f; dm.face = -f; if (dm.hp > 0) dm.play('hit');
}
// đường lao của từng con: đi qua đúng vị trí địch ở frame th
function mobPos(m, t) {
  const d = t - m.th, f = ult.f;
  if (m.kind === 'run') return [m.tx + d * 19 * f, GY + 4, f, 0];
  if (m.kind === 'back') return [m.tx - d * 19 * f, GY + 4, -f, 0];
  if (m.kind === 'leap') return [m.tx + d * 11 * f, GY - 96 * SPRK * (1 - (d / 17) ** 2) + 30, f, d * 2.6];
  return [m.tx + d * 9 * f, GY - 70 * SPRK + d * 17, f, 34]; // rain
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  me.pose = { ...LURK, torso: -8, head: -12, aF: 96 + Math.sin(t / 5) * 34, fF: 108 + Math.sin(t / 5) * 40, aB: -128, fB: -160, tail: -20 + Math.sin(t / 5) * 26 };
  HORDE.forEach(([th, kind, r], i) => { if (t === th - 22) { u.mobs.push({ th, kind, n: RIDERS[r], tx: dm.x }); if (i % 3 === 0) sfx('rev'); } });
  for (const m of u.mobs) if (t === m.th) {
    shake = 9; sfx(m.kind === 'rain' ? 'bonkBig' : 'bonk'); splash(dm.x, 10, 1);
    hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult');
    if (alive && dm.hp > 0) { // bị xô qua xô lại, tung lên
      const push = m.kind === 'back' ? -34 : m.kind === 'rain' ? 6 : 34;
      dm.x = clamp(dm.x + push * f, 110, W - 110); u.vy = m.kind === 'rain' ? -7 : 6.5; dm.play('hit');
    }
  }
  if (t === UT.finale) { u.big = dm.x; sfx('rev'); }
  if (t === UT.boom) { flash = 12; shake = 30; u.vy = 0; u.up = 0; dm.an = 'idle'; sfx('bonkBig'); splash(dm.x, 40, 1.6); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; }
  u.vy -= .55; u.up = Math.max(0, u.up + u.vy); if (!u.up) u.vy = Math.max(0, u.vy);
  dm.alt = t < UT.boom ? Math.min(150, u.up) : 0;
  if (t < UT.boom && alive && dm.hp > 0 && dm.an !== 'hit') dm.play('hit');
  if (shake) shake--; if (flash) flash--; dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = 0; punch(0, 1, 400, 225); me.play('idle'); }
}
function waterTo(top, a) { // mặt nước, mép trên có bọt
  for (let x = 0; x < W; x += 4) { const y = top + Math.sin(x / 30 - ult.t / 4 * ult.f) * 6 + Math.sin(x / 11 + ult.t / 3) * 2; g.fillStyle = `rgba(30,96,114,${a})`; g.fillRect(x, y | 0, 4, H - y + 20); g.fillStyle = '#d6f1f4'; g.fillRect(x, y | 0, 4, 3); }
}
function banner(s, y, size, col) { g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = 'center'; g.fillStyle = '#04121a'; g.fillText(s, 403, y + 3); g.fillStyle = col; g.fillText(s, 400, y); g.textAlign = 'left'; }
function ultDraw() {
  const u = ult, t = u.t, f = u.f;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(2,8,14,${.45 * Math.min(1, t / 16, (UT.end - t) / 24)})`; g.fillRect(-40, -40, W + 80, H + 80);
  const tide = Math.min(1, t / UT.call, (UT.end - t) / 40);
  // sóng thần đổ từ phía Thác sang lúc mở màn
  if (t > 14 && t < 58) { const x = (f > 0 ? -160 : W + 160) + (t - 14) * 26 * f; for (let i = 0; i < 40; i++) { const h = 190 * Math.sin(i / 40 * Math.PI) ** .7 * (1 - i / 90); g.fillStyle = i % 5 ? 'rgba(63,133,150,.85)' : '#8fc3cc'; g.fillRect(x - i * 9 * f, GY - h, 9, h + 20); g.fillStyle = '#eafff8'; g.fillRect(x - i * 9 * f, GY - h, 9, 5); } }
  // đàn chạy nền phía xa cho đông
  for (const e of u.extra) {
    const d = t - e.t0; if (d < 0) continue; const x = (e.dir * f > 0 ? -90 : W + 90) + d * e.v * e.dir * f; if (x < -120 || x > W + 120) continue;
    g.globalAlpha = .55; vehicle(e.n, x, GY - 46 + e.lane * 14 + Math.sin(t / 3 + e.t0) * 3, e.dir * f, 0, .8); g.globalAlpha = 1;
  }
  me.draw(); dm.draw();
  for (const m of u.mobs) {
    const [x, y, face, tilt] = mobPos(m, t); if (x < -200 || x > W + 200 || y > H + 80 || y < -120) continue;
    for (let i = 0; i < 3; i++) { const [px, py] = mobPos(m, t - 2 - i * 1.6); disc(px - face * 30, py - 20, 6 - i, '#9ccbd3'); }
    vehicle(m.n, x, y, face, tilt, 1.35);
  }
  if (t >= UT.finale && t < UT.boom + 30) { // cá voi lái ô tô khổng lồ ủi qua
    const x = u.big + (t - UT.boom) * 24 * f - 70 * f;
    for (let i = 0; i < 8; i++) disc(x - f * (170 + i * 26), GY - 14 - (i % 3) * 16, 22 - i * 2, i % 2 ? '#9ccbd3' : '#d6f1f4');
    vehicle('whaleM', x, GY + 12, f, 0, 2.3);
  }
  if (tide > 0) waterTo(GY + 14 - 34 * tide, .62);
  if (t < UT.call + 24) banner('THỦY QUÁI, XUẤT BẾN!', 110, 36, '#eafff8');
  else if (t > 150 && t < UT.finale) banner('CẢ BẾN ĐỔ RA ĐƯỜNG!', 110, 30, t % 8 < 4 ? '#ffd23f' : '#ffffff');
  else if (t >= UT.finale && t < UT.boom + 10) banner('CHUYẾN CUỐI!', 110, 42, '#ffd23f');
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash) { g.fillStyle = `rgba(234,255,248,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
