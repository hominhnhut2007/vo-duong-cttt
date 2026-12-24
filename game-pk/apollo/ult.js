// Đại Tất Sát của Apollo dạng 2 (S+I, 3 vạch): Sunrise Execution. Cận mặt · trời tối, một đường sáng chạy ngang chia đôi màn hình theo chân trời · Apollo lao qua đối thủ như tia nắng đầu ngày
// · đứng quay lưng, mặt trời mọc sau lưng, các vết chém lần lượt sáng lên · mặt trời bùng nổ.
const HITS = 8, HIT = 20, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
const UQ = { intro: 52, line: 60, split: 92, dash: 112, past: 120, hit: 132, gap: 6, boom: 190, back: 206, end: 246 }, HZ = 300; // HZ: độ cao đường chân trời
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1; ult = { t: 0, a, f, cuts: Array.from({ length: HITS }, (_, i) => [rnd(-1.2, 1.2), rnd(-34, 34), rnd(-46, 46)]) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Sunrise Execution'; me.away = 0;
  me.alt = me.vy = 0; me.x = clamp(400 - 200 * f, 100, W - 100); me.face = f; dm.face = -f; dm.x = clamp(400 + 60 * f, 110, W - 110); dm.alt = 0; if (dm.hp > 0) dm.play('hit');
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, Q = UQ, I = IDLES[2], alive = dm.hp > 0 && !over; me.alt = 0; me.face = f;
  if (t === 2) thud(.4); if (t === Q.intro) thud(.9); if (t === Q.line) whoosh(); if (t === Q.split) { shake = 8; thud(.6); } if (t === Q.dash) { flash = 8; shake = 30; thud(1); whoosh(); zapSfx(); me.x = clamp(dm.x + 190 * f, 80, W - 80); }
  if (t > Q.intro && t < Q.boom && alive && dm.an !== 'hit') dm.play('hit');
  me.pose = t < Q.dash ? { ...I, ...DRAW, torso: 12, ...CROUCH, axA: 78 } : t < Q.boom ? { ...I, ...LUNGE, torso: 14, x: 0, axA: 60, aF: 50, fF: 60 } : { ...I, torso: -4, axA: 176, aF: 40, fF: 80 };
  for (let i = 0; i < HITS; i++) if (t === Q.hit + i * Q.gap) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.35); zapSfx(); shake = Math.max(shake, 9); }
  if (t === Q.boom) { flash = 12; shake = 50; hurt(u.a, [FINAL, 900, 20, 'launch', 1], 'ult'); stop = 0; blast(dm.x, GY - 70, 240, PAL.sun, { up: 1 }); fling(dm, -11 * f, 13, { bounces: 2 }); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= Q.end) { ult = null; me.alt = dm.alt = 0; me.hitAt = T; me.face = dm.x >= me.x ? 1 : -1; punch(0, 1, 400, 225); me.play('idle'); }
}
function ultDraw() {
  const u = ult, t = u.t, Q = UQ, f = u.f; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) { const s = Math.min(22, shake); g.translate(400, 225); g.scale(1.035, 1.035); g.translate(-400 + ((hash(t * 1.3) - .5) * s | 0), -225 + ((hash(t * 1.3 + 7) - .5) * s * .6 | 0)); }
  if (t < Q.intro) { // cận mặt
    const gl = kq(t, 24, 34), k = 4 + t * .012; lowres(q => { q.fillStyle = gl ? '#6a1c18' : '#12060e'; q.fillRect(-60, -60, W + 120, H + 120); rays(q, 400, 210, 20, t * .012, .1, gl ? '#c8441a' : '#2a0c16'); if (gl) rays(q, 400, 210, 20, -t * .016, .06, '#ffa02a'); });
    stamp({ ...IDLES[2], sp: 0, head: 6 - gl * 6, blink: t < 22, shout: t > 28 }, 2, 400, 330 + 172 * k, f, k); if (t >= 24 && t < 27) { g.fillStyle = 'rgba(255,251,224,.8)'; g.fillRect(-40, -40, W + 80, H + 80); }
    g.setTransform(1, 0, 0, 1, 0, 0); bars(1.1); cineText(t < 26 ? 'Đêm của ngươi…' : 'TỚI ĐÂY LÀ HẾT!', 400, 434, t < 26 ? 24 : 32, '#ffe9a0', kq(t, 0, 6) * (1 - kq(t, Q.intro - 5, Q.intro))); return;
  }
  if (t < Q.boom) {
    const L = kq(t, Q.line, Q.split), day = kq(t, Q.past, Q.boom), sx = lerp(f > 0 ? -40 : W + 40, f > 0 ? W + 40 : -40, ease(L));
    lowres(q => { q.fillStyle = '#060310'; q.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 60; i++) { q.fillStyle = i % 4 ? '#5a4a70' : '#c8b0d0'; q.fillRect(hash(i) * W, hash(i + 80) * (HZ - 30), 2, 2); }
      if (t >= Q.split) { dawnSky(q, .35 + day * .65); sunDisc(q, 400, HZ + 130 - day * 150, 130 + day * 40, t); q.fillStyle = '#12060e'; q.fillRect(-60, HZ, W + 120, 260); for (let i = 0; i < 18; i++) { const w = (260 - i * 9) * (.4 + day); q.fillStyle = `rgba(255,176,74,${.55 - i * .025})`; q.fillRect(400 - w / 2 + Math.sin(t / 4 + i) * 14, HZ + 6 + i * 9, w, 3); } }
      const h = 2 + kq(t, Q.split - 6, Q.split) * 5 * (1 - day * .6); for (const [k, c] of [[3.4, '#d8401a'], [2, '#ffa02a'], [1, '#ffffff']]) { q.fillStyle = c; if (L < 1) q.fillRect(f > 0 ? -60 : sx, HZ - h * k / 2, f > 0 ? sx + 60 : W + 60 - sx, h * k); else q.fillRect(-60, HZ - h * k / 2, W + 120, h * k); } if (L > 0 && L < 1) { shard(q, sx, HZ, 90, 8, 0, '#ffffff'); poly(q, blob(sx, HZ, 26, .3, t, 16), '#fff6c0'); } });
    // hai người thành bóng đen trên nền chân trời
    const base = HZ + 62; const put = (draw, y) => { g.save(); g.translate(0, y - GY); draw(); g.restore(); };
    if (t >= Q.split - 6) { const sh = t < Q.past ? '#0c0410' : undefined; put(() => { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(dm.x - 44, GY - 1, 88, 5); g.fillRect(me.x - 44, GY - 1, 88, 5); }, base); if (dm.drawHere) { g.save(); g.translate(0, base - GY); dm.drawHere(sh || (t % 6 < 3 ? '#2a0a10' : undefined)); g.restore(); } else put(() => dm.draw(sh), base);
      if (t < Q.dash || t >= Q.past - 3) put(() => me.draw(sh), base); }
    if (t >= Q.dash && t < Q.past + 8) lowres(q => { const w = 20 * (1 - kq(t, Q.past, Q.past + 8)); laser(q, f > 0 ? -60 : W + 60, base - 70, f > 0 ? W + 60 : -60, base - 70, w, t, PAL.sun); });
    if (t >= Q.dash && t < Q.dash + 3) invert();
    lowres(q => { for (let i = 0; i < HITS; i++) { const n = t - Q.hit - i * Q.gap; if (n < 0) continue; const [a, x, y] = u.cuts[i], k = Math.min(1, (n + 1) / 3); for (const [c, w] of [['#d8401a', 9], ['#ffc04a', 5], ['#ffffff', 2]]) shard(q, dm.x + x, base - 72 + y, 120 * k, w * (n < 5 ? 1.3 : .7), a, c); } });
    if (t > Q.past + 4) cineText('SUNRISE EXECUTION', 400, 70, 34, '#fff6c0', kq(t, Q.past + 4, Q.past + 10)); if (t > Q.boom - 5) { g.fillStyle = `rgba(255,251,224,${(t - Q.boom + 5) / 5})`; g.fillRect(-40, -40, W + 80, H + 80); }
  } else { // trở lại sân: vụ nổ bình minh
    g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(60,10,8,${.6 * (1 - kq(t, Q.back, Q.end))})`; g.fillRect(-40, -40, W + 80, H + 80); for (const q of fx) if (q.under) q.draw(q.t); auraBack(me); dm.draw(); me.draw(); for (const q of fx) if (!q.under) q.draw(q.t);
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); if (flash) { g.fillStyle = `rgba(255,246,214,${Math.min(.8, flash / 12)})`; g.fillRect(0, 0, W, H); }
}
