/* ---------- hai hình gốc của Thác: con cá thác lác và cục áp xê ---------- */
// Cá thác lác: lưng gù, thân dẹp thuôn dần về đuôi, vây bụng dài lượn sóng. s = 1 là dài khoảng 110 px, f = hướng đầu.
function lac(x, y, s, f, rot, t, al = 1, shade = null) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(rot); g.scale(f * s, s); g.globalAlpha *= al;
  const wag = u => Math.sin(t / 3.2 + u * 4.5) * 7 * u, N = 22;
  const top = u => -24 * Math.sin(Math.PI * Math.min(1, u * 1.55 + .12)) * (1 - u) ** .7 + wag(u), bot = u => 20 * (1 - u) ** .75 * Math.min(1, u * 5 + .25) + wag(u);
  const path = (o) => { g.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N; g.lineTo(56 - u * 116, top(u) - o); } for (let i = N; i >= 0; i--) { const u = i / N; g.lineTo(56 - u * 116, bot(u) + o); } g.closePath(); };
  g.beginPath(); for (let i = 3; i <= N; i++) { const u = i / N; g.lineTo(56 - u * 118, bot(u)); } for (let i = N; i >= 3; i--) { const u = i / N; g.lineTo(56 - u * 118, bot(u) + 15 * (1 - u * .8) + Math.sin(t / 2 + i) * 3); } g.closePath();
  g.fillStyle = shade || '#665236'; g.fill();
  path(2.5); g.fillStyle = '#140d0a'; g.fill();
  path(0); g.fillStyle = shade || '#8f7850'; g.fill();
  if (!shade) {
    g.save(); g.clip();
    g.fillStyle = '#b9a67a'; g.fillRect(-64, 2, 124, 9); g.fillStyle = '#d9d2b0'; g.fillRect(-64, 11, 124, 26); g.fillStyle = '#665236'; g.fillRect(-64, -36, 124, 24);
    for (let i = 0; i < 6; i++) { const u = .38 + i * .095; disc(56 - u * 116, bot(u) - 6, 3, '#2a2015'); }
    g.restore();
    for (let i = 3; i < N; i += 2) { const u = i / N; line(56 - u * 116, bot(u) + 2, 54 - u * 120, bot(u) + 12 * (1 - u * .8), 1.4, '#c4b487'); }
    disc(38, -7, 6, '#140d0a'); disc(38, -7, 5, '#ffd23f'); g.fillStyle = '#140d0a'; g.fillRect(38, -12, 3, 10);
    line(56, 4, 36, 9, 2.2, '#140d0a'); line(26, -10, 22, 10, 1.6, '#4a3a22');
  }
  g.restore();
}
// Nổ mủ: giọt hồng vàng văng ra, vòng xung kích, vệt loang dưới đất.
function pus(x, y, pow = 1) {
  const p = Array.from({ length: Math.round(16 * pow) }, () => [rnd(-6, 6) * pow, rnd(-10, 2) * pow, rnd(2.5, 6) * Math.sqrt(pow)]);
  add(42, t => {
    if (t < 12) { ring(x, y, 12 + t * 9 * pow, Math.max(1, 7 - t / 2), '#ff9aa2'); disc(x, y, Math.round((30 - t * 2.4) * pow), t < 4 ? '#fff6e0' : '#e06a72'); }
    p.forEach(([vx, vy, r], i) => { const py = y + vy * t + .34 * t * t, q = Math.max(1, Math.round(r * (1 - t / 46))); if (py < GY + 4) { disc(x + vx * t, py, q + 1, '#5a1f2a'); disc(x + vx * t, py, q, ['#e06a72', '#ff9aa2', '#ffe08a'][i % 3]); } });
    g.globalAlpha = Math.min(1, (42 - t) / 16); g.fillStyle = '#a8434f'; const w = Math.min(t * 7, 58) * pow; g.fillRect(Math.round(x - w), GY, Math.round(w * 2), 4); g.fillStyle = '#ffe08a'; g.fillRect(Math.round(x - w * .5), GY + 1, Math.round(w), 2); g.globalAlpha = 1;
  });
}
// Đàn thác lác nhỏ bung ra từ một điểm.
function school(x, y, n, f = 0) {
  const p = Array.from({ length: n }, (_, i) => [f ? f * rnd(4, 11) + rnd(-2, 2) : Math.cos(i / n * 6.283) * rnd(5, 10), f ? rnd(-6, 2) : Math.sin(i / n * 6.283) * rnd(4, 8) - 3, rnd(.32, .55)]);
  add(38, t => p.forEach(([vx, vy, s], i) => { const py = y + vy * t + .2 * t * t; if (py < GY + 30) lac(x + vx * t, py, s, vx < 0 ? -1 : 1, Math.atan2(vy + .4 * t, Math.abs(vx)) * (vx < 0 ? -1 : 1), t + i * 5, Math.min(1, (38 - t) / 12)); }));
}
// Một con thác lác nhảy theo đường vòng cung từ A tới B.
function leapFish(x0, y0, x1, y1, h, s, life = 22) {
  const f = x1 >= x0 ? 1 : -1;
  add(life, t => {
    for (let k = 3; k >= 0; k--) { const u = clamp((t - k * 1.6) / life, 0, 1), x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * h, dy = (y1 - y0) - Math.cos(u * Math.PI) * Math.PI * h; lac(x, y, s, f, Math.atan2(dy, Math.abs(x1 - x0) + 1) * f, t, k ? .16 : 1, k ? '#bfe6ee' : null); }
  });
}
// Cột thác nước đổ từ trên trời xuống.
function waterfall(x, w, t, k) {
  if (k <= 0) return; const h = (GY + 6) * Math.min(1, k);
  for (const [ww, c] of [[1, 'rgba(63,133,150,.55)'], [.66, 'rgba(156,203,211,.6)'], [.3, 'rgba(234,255,248,.75)']]) { g.fillStyle = c; for (let y = 0; y < h; y += 6) { const q = w * ww * (1 + .08 * Math.sin(y / 21 - t / 2)); g.fillRect(Math.round(x - q / 2), y, Math.round(q), 6); } }
  for (let i = 0; i < 14; i++) { const px = x + (i / 13 - .5) * w, y = (i * 67 + t * (13 + i % 4 * 3)) % h; line(px, y, px, y + 40, 2, '#eafff8'); }
  if (k >= 1) for (let i = 0; i < 9; i++) disc(x + Math.sin(i * 2.1 + t / 5) * w * .75, GY - Math.abs(Math.sin(t / 4 + i)) * 30, 9 + i % 3 * 4, i % 2 ? '#d6f1f4' : '#9ccbd3');
}

/* ---------- lớp hiệu ứng cho từng chiêu (chỉ là hình, không đổi sát thương) ---------- */
function juice(a, e, tg, f, X, Y) {
  const two = a.form === 2, k = SPRK;
  if (e.yell) { // quát: hơi nóng hồng cuộn ra từ miệng, sàn rung bụi
    add(20, t => { for (let i = 0; i < 7; i++) { const u = t / 20, d = 30 + u * (120 + i * 16); disc(X(40) + d * f, Y(-104) + Math.sin(i * 2 + t / 2) * (10 + u * 34), Math.max(1, Math.round(6 - u * 5)), ['#ff9aa2', '#ffe08a', '#eafff8'][i % 3]); } ring(a.x, GY, 20 + t * 6, Math.max(1, 4 - t / 6), 'rgba(255,240,200,.5)'); });
  }
  if (e.drive) { // xe lao ra: vệt điện xanh chạy theo mặt đường
    let x = a.x - 220 * f; const v = e.drive[1];
    add(64, t => { for (let i = 0; i < 4; i++) { const px = x - f * (60 + i * 70); bolt(px, GY - 6 - i * 9, px - f * 80, GY - 10 - i * 12, i % 2 ? '#37e39a' : '#7dffbf'); } g.fillStyle = 'rgba(55,227,154,.28)'; g.fillRect(Math.round(f > 0 ? 0 : x), GY - 2, Math.round(f > 0 ? Math.max(0, x) : W - x), 6); }, () => { x += v * f; });
  }
  if (e.park) add(70, t => { const x = tg.x; if (t < 20) { for (let i = 0; i < 3; i++) ring(x, GY - 4, 130 - ((t * 5 + i * 40) % 120), 2, '#ff6a5a'); } else if (t < 44) { const q = t - 20; ring(x, GY - 10, q * 16, Math.max(1, 12 - q / 2), '#fff6e0'); ring(x, GY - 10, q * 10, Math.max(1, 8 - q / 3), '#7dffbf'); } });
  if (e.crawl) add(34, t => { for (let i = 0; i < 3; i++) { const x = X(60) + t * 12 * f - i * 40 * f; bolt(x, GY - 4, x + rnd(-20, 20), GY - 50 - rnd(0, 50)); } });
  if (e.charger) add(60, t => { if (t < 40) ring(clamp(a.x + clamp((tg.x - a.x) * f - 50, 90, 460) * f, 60, W - 60), GY - 60 * k, 40 + t * 3, Math.max(1, 6 - t / 8), '#37e39a'); });
  if (e.fleet) add(110, t => { for (let i = 0; i < 7; i++) { const x = ((i * 130 + t * 24 * f) % (W + 120) + W + 120) % (W + 120) - 60; line(x, GY + 14, x + 60, GY + 14, 4, i % 2 ? '#37e39a' : '#d9fff0'); } });
  if (e.apxe) add(e.apxe * 8 + 14, t => { // nòng phụt ở đít
    const q = t % 8; if (t < e.apxe * 8 && q < 6) { const x = X(52), y = Y(-80); disc(x, y, 22 - q * 3, '#e06a72'); disc(x, y, 14 - q * 2, '#ffe08a'); for (let i = 0; i < 5; i++) line(x, y, x + f * (40 + q * 10), y + (i - 2) * (10 + q * 4), 3, i % 2 ? '#ff9aa2' : '#fff6e0'); }
  });
  if (!two) return;
  if (e.arc) { // vây chém: lưỡi nước lớn và một con thác lác quẫy theo nhát chém
    const [x, y, r, a0, a1] = e.arc, px = X(x), py = Y(y);
    add(16, t => {
      g.save(); g.translate(Math.round(px), Math.round(py)); g.scale(f, 1);
      const R1 = r * (1.25 + t * .03), fade = 1 - t / 16; arc(0, 0, R1 * .42, R1 + 5, a0 - 10, a1 + 10, '#0b252e', fade); arc(0, 0, R1 * .5, R1, a0 - 6, a1 + 6, '#3f9aab', fade); arc(0, 0, R1 * .72, R1 - 3, a0, a1, '#eafff8', fade);
      g.restore();
      const n = lerp(a0, a1, ease(Math.min(1, t / 11))) * R; lac(px + Math.cos(n) * R1 * .86 * f, py + Math.sin(n) * R1 * .86, .7, f, (n + 1.4) * f, t * 2, Math.min(1, (16 - t) / 5));
    });
  }
  if (e.water !== undefined) { const x = X(e.water); add(26, t => { for (let i = 0; i < 2; i++) ring(x, GY - 4, 24 + t * (7 - i * 2), Math.max(1, 6 - t / 5), i ? '#eafff8' : '#7fe3f0'); }); }
  if (e.geyser) leapFish(X(60), GY + 40, X(130), GY + 40, 280, 1.7, 30);
  if (e.puddle) { const x = a.x; add(46, t => { const w = 70 * Math.sin(Math.min(1, t / 46) * Math.PI); lac(x + Math.cos(t / 5) * w, GY + 2 + Math.sin(t / 5) * 8, .75, Math.sin(t / 5) > 0 ? -1 : 1, 0, t, .6, '#0b252e'); }); if (e.behind) leapFish(a.x, GY + 30, a.x + 110 * a.face, GY + 30, 210, 1.1, 26); }
  if (e.dash) add(34, t => { for (let i = 0; i < 6; i++) lac(a.x - f * (70 + i * 46), GY - 40 - (i % 3) * 44 + Math.sin(t / 3 + i) * 10, .62 - i * .04, f, 0, t + i * 4, Math.min(.85, (34 - t) / 12)); });
  if (e.blink) add(20, t => { for (let i = 0; i < 9; i++) disc(a.x - f * (i * 24 - t * 2), GY - 30 - (i * 37 % 90) - t * 1.5, 3 + i % 3, i % 2 ? '#d6f1f4' : '#7fe3f0'); });
  if (e.cuts) { // sáu con thác lác lần lượt xé qua địch
    const x = tg.x, y = GY - 105 * k;
    add(78, t => {
      for (let i = 0; i < 6; i++) { const q = t - 2 - i * 10; if (q < 0 || q > 16) continue; const b = -1.2 + i * 1.1, u = q / 16, c = Math.cos(b), s = Math.sin(b), d = lerp(-270, 270, u), fx_ = c >= 0 ? 1 : -1; lac(x + c * d, y + s * d * .7, 1.05, fx_, Math.atan2(s * .7, Math.abs(c)) * fx_, t * 2); }
      if (t > 66) { const w = 78 - t; line(x - 150, y - 130, x + 150, y + 100, w, '#eafff8'); line(x - 150, y + 100, x + 150, y - 130, w, '#eafff8'); }
    });
  }
  if (e.nova) school(a.x, GY - 120 * k, 12);
}
// Hào quang lúc đứng trên sân: dạng 1 bốc hơi xê khi sắp chín, dạng 2 có hai con thác lác bơi quanh.
function auraDraw(a, front) {
  if (cut || ult || a.hp <= 0) return; const al = clamp(a.pose.al ?? 1, 0, 1); if (al < .3 || a.pose.rot) return;
  if (a.form === 3) { if (typeof aura3 === 'function') aura3(a, front, al); return; }
  const t = performance.now() / 16.7, y0 = GY - (a.alt || 0);
  if (a.form === 2) {
    for (let i = 0; i < 2; i++) { const q = t / 38 + i * Math.PI, z = Math.sin(q); if ((z > 0) !== front) continue; lac(a.x + Math.cos(q) * 92, y0 - (88 + i * 52) * SPRK + Math.sin(q * 2) * 14, .5 + z * .1, z > 0 ? -1 : 1, 0, t, (front ? .9 : .55) * al); }
    if (!front) for (let i = 0; i < 3; i++) { const r = (t * 1.4 + i * 40) % 120 + 30; g.strokeStyle = `rgba(127,227,240,${(1 - r / 150) * .7 * al})`; g.lineWidth = 2; g.beginPath(); g.ellipse(a.x, GY + 2, r, r * .16, 0, 0, 6.284); g.stroke(); }
  } else if (front && a.ap >= 55) {
    const k = (a.ap - 55) / 45, bx = a.x - 40 * a.face;
    for (let i = 0; i < 5; i++) { const u = (t * (.9 + k) + i * 19) % 95; g.globalAlpha = (1 - u / 95) * (.45 + k * .5); disc(bx + Math.sin(i * 2 + t / 17) * 16 - a.face * u * .2, y0 - 72 * SPRK - u, Math.round(4 + u * .08 + k * 3), i % 2 ? '#ff9aa2' : '#e06a72'); }
    g.globalAlpha = 1;
  }
}

/* ---------- Ultimate "Thủy Quái Xuất Bến" ----------
   Đàn thủy quái lái xe càn quét, rồi cá thác lác chúa trồi lên, quay đít bắn một quả áp xê thiên thạch. */
const UT = { call: 40, finale: 196, fire: 250, boom: 282, end: 342 };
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
    shake = 9; sfx(m.kind === 'rain' ? 'bonkBig' : 'bonk'); splash(dm.x, 10, 1); pus(dm.x, GY - dm.alt - 90 * SPRK, .55);
    hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult');
    if (alive && dm.hp > 0) { // bị xô qua xô lại, tung lên
      const push = m.kind === 'back' ? -34 : m.kind === 'rain' ? 6 : 34;
      dm.x = clamp(dm.x + push * f, 110, W - 110); u.vy = m.kind === 'rain' ? -7 : 6.5; dm.play('hit');
    }
  }
  if (t === UT.finale) { u.big = dm.x; sfx('rev'); shake = 16; }
  if (t > UT.finale && t < UT.fire && t % 10 === 0) shake = 7;
  if (t === UT.fire) { flash = 8; shake = 22; sfx('phut'); }
  if (t === UT.boom) { flash = 18; shake = 38; u.vy = 0; u.up = 0; dm.an = 'idle'; sfx('bonkBig'); sfx('pop'); pus(dm.x, GY - 80, 2.6); school(dm.x, GY - 120, 16); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; }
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
function kingDraw(u, t) { // cá thác lác chúa: trồi lên, quay đít, bắn
  const f = u.f, q = t - UT.finale, rise = ease(clamp(q / 34, 0, 1)), leave = t > UT.boom ? ease(clamp((t - UT.boom) / 50, 0, 1)) : 0;
  const turn = clamp((q - 34) / 14, 0, 1), face = turn < .5 ? f : -f, squash = Math.abs(Math.cos(turn * Math.PI)) * .85 + .15;
  const x = 400 - 250 * f, y = lerp(H + 260, 170, rise) + leave * 520 + Math.sin(t / 9) * 8, s = 3.3, rot = (-.25 + Math.sin(t / 13) * .06) * face;
  waterfall(x, 230, t, rise * (1 - leave));
  g.save(); g.translate(x, 0); g.scale(squash, 1); g.translate(-x, 0); lac(x, y, s, face, rot, t); g.restore();
  // cục áp xê phình ở đuôi (lúc này đang chĩa về phía địch)
  const bx = x + f * 172, by = y + 4, grow = ease(clamp((q - 44) / (UT.fire - UT.finale - 44), 0, 1));
  if (grow > 0 && t < UT.fire) {
    const r = 14 + 58 * grow, p = Math.sin(t / 2) * 3 * grow;
    for (let i = 0; i < 14; i++) { const a = i * .449 + t / 30, d = r + 30 + ((i * 41 - t * 7) % 130 + 130) % 130; line(bx + Math.cos(a) * d, by + Math.sin(a) * d, bx + Math.cos(a) * (d + 34), by + Math.sin(a) * (d + 34), 3, i % 2 ? '#ff9aa2' : '#ffe08a'); }
    bubble(bx, by, r + p, t);
  }
  if (t >= UT.fire && t < UT.boom) { // quả áp xê thiên thạch
    const v = ((t - UT.fire) / (UT.boom - UT.fire)) ** 1.7, tx = u.big, ty = GY - 90;
    const at = n => [lerp(bx, tx, n), lerp(by, ty, n) - Math.sin(n * Math.PI) * 150];
    for (let k = 9; k >= 1; k--) { const [px, py] = at(Math.max(0, v - k * .028)); disc(px, py, Math.round(70 - k * 5.5), k > 6 ? '#a8434f' : k > 3 ? '#e06a72' : '#ffe08a'); }
    const [px, py] = at(v); bubble(px, py, 76, t);
    for (let i = 0; i < 3; i++) ring(tx, GY - 4, 190 - ((t * 7 + i * 60) % 180), 3, '#ff6a5a');
  }
}
function ultDraw() {
  const u = ult, t = u.t, f = u.f;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(2,8,14,${.5 * Math.min(1, t / 16, (UT.end - t) / 24)})`; g.fillRect(-40, -40, W + 80, H + 80);
  if (t > UT.finale) { g.fillStyle = `rgba(90,20,35,${.38 * Math.min(1, (t - UT.finale) / 40, (UT.end - t) / 30)})`; g.fillRect(-40, -40, W + 80, H + 80); }
  const tide = Math.min(1, t / UT.call, (UT.end - t) / 40);
  if (t > 14 && t < 58) { // sóng thần đổ từ phía Thác sang, thác lác cưỡi trên ngọn sóng
    const x = (f > 0 ? -160 : W + 160) + (t - 14) * 26 * f;
    for (let i = 0; i < 40; i++) { const h = 190 * Math.sin(i / 40 * Math.PI) ** .7 * (1 - i / 90); g.fillStyle = i % 5 ? 'rgba(63,133,150,.85)' : '#8fc3cc'; g.fillRect(x - i * 9 * f, GY - h, 9, h + 20); g.fillStyle = '#eafff8'; g.fillRect(x - i * 9 * f, GY - h, 9, 5); }
    for (let i = 0; i < 4; i++) lac(x - f * (60 + i * 75), GY - 185 + i * 14 + Math.sin(t / 3 + i) * 14, 1 - i * .12, f, -.3 * f, t + i * 7);
  }
  // đàn chạy nền phía xa cho đông
  for (const e of u.extra) {
    const d = t - e.t0; if (d < 0 || t > UT.fire) continue; const x = (e.dir * f > 0 ? -90 : W + 90) + d * e.v * e.dir * f; if (x < -120 || x > W + 120) continue;
    g.globalAlpha = .55; vehicle(e.n, x, GY - 46 + e.lane * 14 + Math.sin(t / 3 + e.t0) * 3, e.dir * f, 0, .8); g.globalAlpha = 1;
  }
  if (t >= UT.finale) kingDraw(u, t);
  me.draw(); dm.draw();
  for (const m of u.mobs) {
    const [x, y, face, tilt] = mobPos(m, t); if (x < -200 || x > W + 200 || y > H + 80 || y < -120) continue;
    for (let i = 0; i < 3; i++) { const [px, py] = mobPos(m, t - 2 - i * 1.6); disc(px - face * 30, py - 20, 6 - i, '#9ccbd3'); }
    if (m.kind === 'leap') lac(x - face * 70, y - 10, .75, face, tilt * R, t, .9);
    vehicle(m.n, x, y, face, tilt, 1.35);
  }
  if (tide > 0) waterTo(GY + 14 - 34 * tide, .62);
  if (t >= UT.boom && t < UT.boom + 34) { const q = t - UT.boom; for (let i = 0; i < 28; i++) { const n = i * .2244; line(u.big + Math.cos(n) * q * 13, GY - 100 + Math.sin(n) * q * 13, u.big + Math.cos(n) * 900, GY - 100 + Math.sin(n) * 900, Math.max(1, (i % 2 ? 22 : 11) - q), i % 2 ? '#ff9aa2' : '#fff6e0'); } }
  for (const q of fx) q.draw(q.t);
  g.fillStyle = '#000'; const bar = 30 * Math.min(1, t / 12, (UT.end - t) / 12); g.fillRect(-40, H - bar, W + 80, bar + 40);
  if (t < UT.call + 24) banner('THỦY QUÁI, XUẤT BẾN!', 126, 36, '#eafff8');
  else if (t > 150 && t < UT.finale) banner('CẢ BẾN ĐỔ RA ĐƯỜNG!', 126, 30, t % 8 < 4 ? '#ffd23f' : '#ffffff');
  else if (t >= UT.finale + 6 && t < UT.fire) banner('THÁC LÁC CHÚA', 126, 42, '#ffe08a');
  else if (t >= UT.fire && t < UT.boom + 12) banner('ÁP XÊ THIÊN THẠCH!!!', 126, 40, t % 6 < 3 ? '#ff6a5a' : '#ffffff');
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash) { g.fillStyle = `rgba(255,236,230,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
