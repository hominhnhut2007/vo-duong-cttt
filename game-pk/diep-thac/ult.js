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
  if (pow >= 1.4) BOPHIM.bung(x, y, 80 * pow, ['#ffb0b4', '#a8434f'], 'nuoc', { air: y < GY - 60 });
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
  if (e.park) add(70, t => { const x = tg.x; if (t < 20) { BOPHIM.vong(() => ring(x, GY - 4, 70 - t * 2, 2, '#ff6a5a')); } else if (t < 44) { const q = t - 20; ring(x, GY - 10, q * 16, Math.max(1, 12 - q / 2), '#fff6e0'); ring(x, GY - 10, q * 10, Math.max(1, 8 - q / 3), '#7dffbf'); } });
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
  if (cut || ult || a.hp <= 0) return; let al = clamp(a.pose.al ?? 1, 0, 1); const an_ = al < .3 || !!a.pose.rot; if (a.form !== 2) a.caK = 0;
  if (an_ && !(a.form === 2 && a.caK > 0)) return;
  if (a.form === 3) { if (typeof aura3 === 'function') aura3(a, front, al); return; }
  const t = performance.now() / 16.7, y0 = GY - (a.alt || 0);
  if (a.form === 2) { // cá và vòng nước hiện dần, tan dần, không bật tắt đột ngột
    if (!front) a.caK = clamp((a.caK || 0) + (an_ ? -.09 : .06), 0, 1); al = (an_ ? .6 : al) * (a.caK || 0); if (al < .02) return;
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

/* ==================== DẠNG 3: THỐNG SOÁI CHỮ V (người cá mặc giáp) ==================== */
// Dạng 3 của Diệp Thác: Thống Soái Chữ V.
// Thác bị bắt về xưởng, cải tạo thành chiến tướng mặc giáp khổng lồ. Giữ nguyên nét của Thác:
// mặt và tóc của Thác, giáp xanh Ultramarine có lá (áo), giáp đùi xanh jean (quần), ủng kiểu dép xanh, logo V, Gươm Hoàng Đế cháy lửa và Súng Điện Chữ V. Câu hô: "Vì Hoàng Đế V!"
// File riêng: chỉ trang xem thử tải file này, sân đấu chung chưa dùng dạng 3.

const S3 = 1.3; // to hơn dạng 1 khoảng 30%
const P3 = {
  o: '#120c18',
  mint: ['#0e2a6e', '#1d4fae', '#3a7ae0', '#a8c8ff'], // xanh Ultramarine (tên cũ 'mint' giữ cho khỏi sửa nhiều chỗ)
  navy: ['#10162c', '#1c2547', '#2c3a6b', '#4a5d9c'],
  gold: ['#5e3e0e', '#9c6d1a', '#d9a636', '#ffe68a'],
  steel: '#4a4a60'
};
const dim = p => [p[0], p[0], p[1], p[2]]; // bản tối cho tay chân phía sau

/* ---------- mảnh giáp ---------- */
// tấm giáp hình thang chỉ thẳng xuống từ (0, 0), rộng w0 ở trên, w1 ở dưới
function slab(w0, w1, len, pal, rim) {
  const q = (o, c, a = -.5, b = .5) => { g.fillStyle = c; g.beginPath(); g.moveTo(w0 * a - o, -o); g.lineTo(w0 * b + o, -o); g.lineTo(w1 * b + o, len + o); g.lineTo(w1 * a - o, len + o); g.closePath(); g.fill(); };
  q(2, P3.o); q(0, pal[1]); q(0, pal[2], .05, .5); q(0, pal[3], .26, .4); q(0, pal[0], -.5, -.3);
  if (rim) { g.fillStyle = rim; g.fillRect(Math.round(-w1 / 2), len - 3, Math.round(w1), 3); }
}
const seg = (x, y, ang, len, w0, w1, pal, rim) => at(x, y, -ang, () => slab(w0, w1, len, pal, rim));
function vmark(x, y, s, c = P3.mint[3]) { line(x - s, y - s, x, y + s, 4, P3.o); line(x, y + s, x + s, y - s, 4, P3.o); line(x - s, y - s, x, y + s, 2, c); line(x, y + s, x + s, y - s, 2, c); }
function leafMark(x, y, s, c0, c1) {
  g.save(); g.translate(x, y); g.rotate(-.7);
  g.fillStyle = P3.o; g.beginPath(); g.ellipse(0, 0, s + 2, s * .5 + 2, 0, 0, 6.284); g.fill();
  g.fillStyle = c0; g.beginPath(); g.ellipse(0, 0, s, s * .5, 0, 0, 6.284); g.fill();
  g.fillStyle = c1; g.fillRect(-s, -1, s * 2, 2); g.restore();
}
function boot3(x, y, rot, flip, pal) { // ủng giáp động lực: cổ cao có khớp mềm, mũi giày 3 lớp xếp chồng, đế dày
  at(x, y, rot, () => {
    g.scale(flip ? -1 : 1, 1);
    box(-14, -14, 30, 16, '#26262e'); g.fillStyle = '#3a3a48'; for (let i = 0; i < 3; i++) g.fillRect(-14, -12 + i * 5, 30, 2); // khớp mềm cổ chân, gân đen
    box(-17, -3, 34, 15, pal[1]); g.fillStyle = pal[2]; g.fillRect(-17, -3, 34, 4); g.fillStyle = pal[0]; g.fillRect(-17, 8, 34, 2);
    box(15, 0, 14, 12, pal[1]); g.fillStyle = pal[2]; g.fillRect(15, 0, 14, 3);
    box(27, 3, 12, 9, pal[2]); g.fillStyle = pal[3]; g.fillRect(27, 3, 12, 2);
    g.fillStyle = P3.gold[2]; g.fillRect(12, -3, 3, 15); g.fillRect(25, 0, 3, 12); // viền vàng giữa các lớp (quai dép cũ)
    box(-19, 12, 60, 6, '#1a1a22'); g.fillStyle = '#3a3a48'; g.fillRect(-19, 12, 60, 2); g.fillStyle = '#1d4fae'; g.fillRect(-19, 17, 60, 1); // đế dày, mép xanh như đế dép
  });
}
function pauldron(x, y, front) { // vai giáp to, viền vàng, vai trước khắc chữ V
  const pal = front ? P3.mint : dim(P3.mint), dome = (rx, ry, o, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx + o, ry + o, 0, Math.PI, 0); g.lineTo(x + rx + o, y + 13 + o); g.lineTo(x - rx - o, y + 13 + o); g.closePath(); g.fill(); };
  dome(22, 17, 2, P3.o); dome(22, 17, 0, pal[1]); dome(15, 12, 0, pal[2]);
  g.fillStyle = pal[3]; g.beginPath(); g.ellipse(x + 6, y - 9, 6, 3, -.3, 0, 6.284); g.fill();
  g.fillStyle = P3.gold[2]; g.fillRect(x - 22, y + 8, 44, 5); g.fillStyle = P3.gold[3]; g.fillRect(x - 22, y + 8, 44, 1);
  if (front) vmark(x + 2, y - 4, 8);
}
function greatsword(x, y, ang, glow, cold) { // Gươm Hoàng Đế: lưỡi rộng có rãnh khắc chữ, chắn tay vàng xoè hình chữ V, lửa cháy dọc hai mép
  const t = performance.now() / 16.7, L = 136, k = cold ? 0 : glow ? 1 : .5; if (cold) glow = 0; // cold: thép trơn, chưa có lửa
  at(x, y, -ang, () => {
    disc(0, -31, 8, P3.o); disc(0, -31, 7, P3.gold[2]); disc(-2, -33, 3, P3.gold[3]); disc(0, -30, 3, P3.mint[2]); // núm chuôi gắn ngọc
    box(-4, -24, 8, 32, P3.navy[1]); for (let i = 0; i < 4; i++) { g.fillStyle = P3.gold[2]; g.fillRect(-4, -21 + i * 8, 8, 2); } // chuôi quấn, đai vàng
    const wing = s => { // cánh chắn tay cong lên ôm lấy lưỡi
      for (const [o, c] of [[2, P3.o], [0, P3.gold[2]]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 5 - o); g.lineTo(s * (31 + o), 17 - o); g.lineTo(s * (37 + o), 32 + o); g.lineTo(s * 26, 25 + o); g.lineTo(0, 17 + o); g.closePath(); g.fill(); }
      g.fillStyle = P3.gold[3]; g.beginPath(); g.moveTo(0, 7); g.lineTo(s * 29, 18); g.lineTo(s * 30, 21); g.lineTo(0, 11); g.closePath(); g.fill();
      g.fillStyle = P3.gold[0]; for (let i = 1; i < 4; i++) g.fillRect(Math.round(s * i * 8 - 1), 12 + i * 3, 2, 4); // khía lông vũ
      disc(s * 35, 30, 3, P3.o); disc(s * 35, 30, 2, P3.mint[3]);
    };
    wing(-1); wing(1); disc(0, 12, 6, P3.o); disc(0, 12, 5, P3.mint[1]); disc(-1, 11, 2, P3.mint[3]); // ngọc giữa
    if (k) for (let i = 0; i < 13; i++) { // lửa
      const yy = 26 + i * 8.5, fl = (Math.sin(t / 2.6 + i * 1.9) + 1) / 2;
      for (const s of [-1, 1]) { const w = (3 + fl * 6) * k, h = (6 + fl * 8) * k; g.globalAlpha = .9; g.fillStyle = '#c84a2a'; g.beginPath(); g.ellipse(s * (12 + w * .4), yy, w, h, 0, 0, 6.284); g.fill(); g.fillStyle = '#ffb04a'; g.beginPath(); g.ellipse(s * (11 + w * .2), yy, w * .6, h * .7, 0, 0, 6.284); g.fill(); g.globalAlpha = 1; }
    }
    g.fillStyle = P3.o; g.beginPath(); g.moveTo(-12, 18); g.lineTo(12, 18); g.lineTo(11, L - 20); g.lineTo(0, L); g.lineTo(-11, L - 20); g.closePath(); g.fill();
    g.fillStyle = '#9aa8bc'; g.beginPath(); g.moveTo(-10, 20); g.lineTo(10, 20); g.lineTo(9, L - 20); g.lineTo(0, L - 4); g.lineTo(-9, L - 20); g.closePath(); g.fill();
    g.fillStyle = '#d6dee8'; g.beginPath(); g.moveTo(0, 20); g.lineTo(10, 20); g.lineTo(9, L - 20); g.lineTo(0, L - 4); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(8, 22, 2, L - 44); g.fillStyle = glow ? '#ffe68a' : '#eef2f6'; g.fillRect(-10, 22, 2, L - 44);
    g.fillStyle = '#5d6c80'; g.fillRect(-2, 26, 4, L - 60); // rãnh giữa
    for (let i = 0; i < 6; i++) { g.fillStyle = P3.gold[i % 2 ? 2 : 3]; g.fillRect(-1, 30 + i * 13, 2, i % 2 ? 3 : 7); } // chữ khắc
    if (glow) { g.globalAlpha = .35 + .2 * Math.sin(t / 3); g.fillStyle = '#ffe68a'; g.fillRect(-12, 18, 24, L - 36); g.globalAlpha = 1; }
  });
}
function bolterV(x, y, ang, flash) { // Súng Điện Chữ V: thân hộp to, nòng dày, pin vàng gắn ngang, bắn cầu điện
  at(x, y, -ang, () => {
    box(-10, -10, 20, 34, P3.navy[1]); g.fillStyle = P3.navy[3]; g.fillRect(-10, -10, 6, 34); g.fillStyle = P3.navy[0]; g.fillRect(6, -10, 4, 34);
    g.fillStyle = P3.gold[2]; g.fillRect(-10, 4, 20, 3); g.fillRect(-10, 18, 20, 2);
    box(10, -4, 10, 16, P3.gold[1]); g.fillStyle = P3.gold[3]; g.fillRect(10, -4, 10, 2); // băng đạn
    box(-7, 24, 14, 18, '#2a2a36'); g.fillStyle = '#56566e'; g.fillRect(-7, 24, 4, 18); g.fillStyle = '#0a0a10'; g.fillRect(-3, 38, 6, 4); // nòng
    vmark(-1, 11, 4, P3.mint[3]);
    g.fillStyle = flash ? '#eaf4ff' : '#379ae3'; g.fillRect(-3, 26, 6, 4); // đèn sạc trên nòng
    if (flash && (performance.now() / 45 | 0) % 2) { disc(0, 52, 11, '#379ae3'); disc(0, 50, 6, '#eaf4ff'); for (const a of [-.6, 0, .6]) bolt(0, 46, Math.sin(a) * 30, 46 + Math.cos(a) * 30, '#7dc4ff'); }
  });
}
function cape(t, p) { // áo choàng xanh jean, lót mint, viền vàng (Giáp Định Mệnh: đỏ thẫm)
  const CN = SILVER3 ? ['#3a060c', '#5a0e16', '#7a1a22', '#9a2a2a'] : P3.navy;
  const top = -78, bot = 82, n = bot - top, flow = p.flow || 0;
  for (let y = top; y < bot; y += 3) {
    const u = (y - top) / n, wv = Math.sin(y / 16 - t / 8) * 6 * u, L = Math.round(-26 - u * (34 + flow * 46) - wv), Rr = Math.round(12 - u * 10 - wv * .5);
    g.fillStyle = P3.o; g.fillRect(L - 2, y, Rr - L + 4, 3);
    g.fillStyle = CN[1]; g.fillRect(L, y, Rr - L, 3);
    for (let k = 1; k < 4; k++) { const fx = lerp(L, Rr, k / 4) + Math.sin(y / 22 + k * 2 - t / 10) * 3; g.fillStyle = k % 2 ? CN[2] : CN[0]; g.fillRect(Math.round(fx), y, 3, 3); }
    g.fillStyle = P3.mint[1]; g.fillRect(L, y, 3, 3);
    if (y > bot - 10) { g.fillStyle = P3.gold[2]; g.fillRect(L, y, Rr - L, 3); }
  }
}
function chest() {
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
  const out = [[-22, 8], [22, 8], [40, -50], [34, -80], [-34, -80], [-40, -50]];
  poly([[-24, 10], [24, 10], [42, -50], [36, -82], [-36, -82], [-42, -50]], P3.o);
  poly(out, P3.mint[1]);
  poly([[4, 8], [22, 8], [40, -50], [34, -80], [6, -80]], P3.mint[2]);
  poly([[14, -76], [30, -76], [34, -50], [20, -50]], P3.mint[3]);
  poly([[-22, 8], [-12, 8], [-24, -78], [-34, -80], [-40, -50]], P3.mint[0]);
  for (let i = 0; i < 3; i++) box(-15 - i * 2, -26 + i * 8, 30 + i * 4, 5, i === 0 ? P3.navy[3] : P3.navy[2]); // bụng: đai xanh jean
  g.fillStyle = P3.gold[2]; g.fillRect(-32, -82, 64, 4); g.fillRect(-38, -50, 4, 4); g.fillRect(34, -50, 4, 4);
  leafMark(6, -54, 15, P3.gold[2], P3.gold[0]); // logo lá trên áo, giờ đúc vàng
  box(-25, -2, 50, 9, P3.gold[1]); g.fillStyle = P3.gold[3]; g.fillRect(-25, -2, 50, 2);
  box(-7, -4, 14, 13, '#262a39'); vmark(0, 2, 4); // khoá thắt lưng chữ V
  if (SILVER3) { const n = me.seals3 ?? 3; [[-18, -66, 3], [18, -70, 2], [22, -34, 2]].slice(0, n).forEach(q => seal3(...q)); g.fillStyle = '#e8c070'; g.fillRect(-30, -45, 60, 2); }
  for (const [x0, pal] of [[-26, dim(P3.mint)], [4, P3.mint]]) { box(x0, 9, 24, 24, pal[1]); g.fillStyle = pal[2]; g.fillRect(x0, 9, 24, 5); g.fillStyle = P3.gold[2]; g.fillRect(x0, 30, 24, 3); } // tấm che hông
}
function laurel() { // vòng nguyệt quế vàng kiểu La Mã: hai cành ôm quanh đầu, lá xếp đôi so le chĩa về trán, hai ngọn gặp nhau trước trán; nơ và hai dải lụa bay sau gáy
  const t = performance.now() / 16.7;
  const band = u => [-22 + u * 48, -29 - Math.sin(u * Math.PI) * 5 + u * 1.5]; // u: 0 sau gáy → 1 trước trán
  const leaf = (x, y, a, L, c0, c1) => { // lá thuôn hai đầu: viền tối, nửa trên sáng, gân giữa
    g.save(); g.translate(x, y); g.rotate(a);
    const sh = (o, c, half) => { g.fillStyle = c; g.beginPath(); g.moveTo(-o, 0); g.quadraticCurveTo(L * .45, -L * .36 - o, L + o, 0); if (!half) g.quadraticCurveTo(L * .45, L * .36 + o, -o, 0); else g.closePath(); g.fill(); };
    sh(1.5, P3.o); sh(0, c0); sh(-.2, c1, 1);
    g.fillStyle = P3.gold[0]; g.fillRect(1, 0, Math.round(L * .75), 1);
    g.restore();
  };
  // dải lụa sau gáy, nằm dưới lá
  for (const [k, c] of [[0, P3.mint[2]], [1, P3.mint[1]]]) {
    let px = -22, py = -29;
    const n = k ? 5 : 6;
    for (let i = 1; i <= n; i++) { const w = i < n ? 6 : 4, nx = -22 - i * (k ? 3.8 : 2.4), ny = -29 + i * (k ? 2.2 : 3.6) + Math.sin(t / 6 + i * .8 + k * 1.7) * (.6 + i * .4); line(px, py, nx, ny, w + 2, P3.o); line(px, py, nx, ny, w, c); px = nx; py = ny; }
    line(px - 1, py + 1, px - 3, py + 4, 3, P3.o); line(px + 1, py, px + 2, py + 4, 3, P3.o); // đuôi lụa cắt chữ V
  }
  const N = 8;
  for (let i = 0; i < N; i++) { const u = (i + .3) / N, [x, y] = band(u); leaf(x + 1, y + 1, .55 + u * .1, 7 + u * 2, P3.gold[1], P3.gold[2]); } // hàng lá dưới, trong bóng
  for (let i = 0; i < 16; i++) { const a = band(i / 16), b = band((i + 1) / 16); line(...a, ...b, 4, P3.o); line(...a, ...b, 2, P3.gold[1]); } // cành
  for (let i = 0; i < N; i++) { const u = (i + .75) / N, [x, y] = band(u), back = u < .35; leaf(x, y, -.6 - u * .15, 8 + u * 3, back ? P3.gold[1] : P3.gold[2], back ? P3.gold[2] : P3.gold[3]); } // hàng lá trên, đón sáng
  const [fx, fy] = band(1); leaf(fx - 1, fy, -.15, 10, P3.gold[2], P3.gold[3]); leaf(fx - 2, fy + 1, .3, 8, P3.gold[1], P3.gold[2]); // hai ngọn trước trán
  for (const u of [.3, .55, .8]) { const [x, y] = band(u); disc(x + 2, y + 3, 2, P3.o); disc(x + 2, y + 3, 1, '#c8304a'); } // quả nguyệt quế
  disc(-22, -29, 4, P3.o); disc(-22, -29, 3, P3.gold[2]); disc(-23, -30, 1, P3.gold[3]); // nơ buộc sau gáy
  const q = (t / 4 | 0) % 40; if (q < 6) { const [x, y] = band(.35 + q * .1); star4(x, y - 4, 3 - Math.abs(q - 3) / 2 | 0, '#fffbe8'); } // ánh vàng lướt qua vòng
}
function eyes(k) { // mắt phát sáng lúc thức tỉnh
  g.globalAlpha = k; g.fillStyle = '#eaf4ff'; g.fillRect(9, -19, 7, 3); g.fillRect(21, -19, 6, 3);
  g.globalAlpha = k * .5; g.fillStyle = '#7dc4ff'; g.fillRect(4, -21, 28, 7); g.globalAlpha = 1;
}

/* ---------- vẽ cả người, cùng khung xương với dạng 1 và 2 ---------- */
// p.build: 0 → 1, giáp gắn dần lên trong cảnh cải tạo. p.bl: góc lưỡi kiếm. p.glow3: kiếm sáng. p.flow: áo choàng bay.
// Giáp Định Mệnh (Armour of Fate) của Guilliman: xanh Ultramarine sáng, mảng phụ mạ vàng, áo choàng đỏ thẫm, thêm dấu niêm phong sáp đỏ có dải giấy kinh
// trên ngực và vai. Bật từ lúc thức tỉnh trong tuyệt kỹ (me.silver3), giữ tới hết hiệp.
/* ---------- người cá của dạng 2 bên trong bộ giáp ---------- */
const FISH3 = ['#4a3620', '#7a5c36', '#a8865a', '#d8c290']; // da cá nâu của dạng 2: tối → sáng
function fin3(x, y, ang, s = 1) { // vây cá chĩa ra từ khe giáp: 3 gai, màng nâu, gân sáng
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const pts = [[0, -6], [17, -12], [9, -3], [21, 0], [9, 3], [17, 12], [0, 6]];
  const poly = c => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fill(); };
  g.strokeStyle = P3.o; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.stroke();
  poly(FISH3[1]); g.fillStyle = FISH3[2]; g.beginPath(); g.moveTo(0, -4); g.lineTo(15, -10); g.lineTo(8, -2); g.closePath(); g.fill();
  for (const [a, b] of [[17, -12], [21, 0], [17, 12]]) line(1, 0, a * .85, b * .85, 1, FISH3[3]);
  g.restore();
}
function tail3(t, p) { // đuôi cá thò ra sau hông, bọc ba khoanh giáp viền vàng, chóp vây để trần
  at(-12, 2, (p.torso || 0) * .5 + (p.tail || 0) + Math.sin(t / 10) * 5, () => {
    g.save(); g.scale(1.2, 1.2); part('tail');
    for (const u of [.06, .2, .34]) {
      const cx = -62 * u, cy = 2 + 28 * u, hh = 12 * (1 - u * .8);
      at(cx, cy, -24, () => { box(-3, -hh, 7, hh * 2, u < .1 ? P3.navy[2] : P3.navy[1]); g.fillStyle = P3.gold[2]; g.fillRect(-3, -hh, 2, hh * 2); g.fillStyle = P3.navy[3]; g.fillRect(1, -hh, 2, 3); });
    }
    g.restore();
  });
}
const SILV = { mint: ['#123a8c', '#2a62d0', '#5a96f4', '#d4e6ff'], navy: ['#4a300a', '#7a5414', '#b88a2a', '#f0cc66'] }; // Giáp Định Mệnh của Roboute Guilliman: xanh hoàng gia sáng, mảng phụ mạ đồng vàng
let SILVER3 = 0;
function seal3(x, y, n) { // dấu niêm phong: sáp đỏ, dải giấy kinh rủ xuống
  for (let i = 0; i < n; i++) { const h = 16 + i * 5, sx = x - 4 + i * 5; box(sx, y + 2, 4, h, '#e8dcc0'); g.fillStyle = '#8a7a5a'; for (let j = 4; j < h; j += 3) g.fillRect(sx + 1, y + 2 + j, 2, 1); }
  disc(x, y, 6, P3.o); disc(x, y, 5, '#8a1a1a'); disc(x - 1, y - 1, 2, '#c8403a'); vmark(x, y, 2, '#e8c070');
}
function drawArmor(p) {
  const silver = typeof me !== 'undefined' && me && me.silver3 && me.form === 3 && !cut, keep = [P3.mint, P3.navy];
  if (silver) { P3.mint = SILV.mint; P3.navy = SILV.navy; SILVER3 = 1; }
  const awake = typeof me !== 'undefined' && me && me.silver3; // chưa thức tỉnh: gươm thép trơn
  try { drawArmor0(awake ? p : { ...p, cold: 1 }); } finally { P3.mint = keep[0]; P3.navy = keep[1]; SILVER3 = 0; }
}
function drawArmor0(p) {
  const B = p.build ?? 1, on = v => B >= v, t = performance.now() / 16.7;
  const dep = Math.max(dir(p.tL, 36)[1] + dir(p.kL, 38)[1], dir(p.tR, 36)[1] + dir(p.kR, 38)[1]);
  const hip = p.air ? -100 : -(dep + 18);
  g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.scale(S3, S3);
  g.translate(0, Math.round(hip)); g.rotate(p.rot * R);
  const rod = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, 7, P3.o); line(x0, y0, x1, y1, 4, P3.steel); };
  const arm = (sx, sy, a, f, front) => {
    const E = dir(a, 34), Wd = dir(f, 28), ex = sx + E[0], ey = sy + E[1], hx = ex + Wd[0], hy = ey + Wd[1];
    if (on(.5)) {
      fin3(ex + Wd[0] * .35, ey + Wd[1] * .35, Math.atan2(Wd[1], Wd[0]) + 1.75, front ? .9 : .75);
      seg(sx, sy, a, 34, 19, 16, front ? P3.mint : dim(P3.mint));
      disc(ex, ey, 8, P3.o); disc(ex, ey, 7, P3.navy[2]);
      seg(ex, ey, f, 26, 18, 22, front ? P3.navy : dim(P3.navy), P3.gold[2]);
    } else { rod(sx, sy, ex, ey); rod(ex, ey, hx, hy); }
    if (front && on(.92)) greatsword(hx, hy, p.bl ?? f + 80, p.glow3, p.cold);
    if (!front && on(.5) && !p.noGun) bolterV(hx, hy, f, p.muzzle);
    disc(hx, hy, 10, P3.o); disc(hx, hy, 9, front ? P3.navy[2] : P3.navy[1]); disc(hx - 2, hy - 2, 4, P3.navy[3]);
  };
  const leg = (hx, tt, k, f, flip, front) => {
    const K = dir(tt, 36), A = dir(k, 38), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1];
    if (on(.15)) {
      const M = front ? P3.mint : dim(P3.mint), N = front ? P3.navy : dim(P3.navy);
      disc(kx - 5, ky + 3, 11, P3.o); disc(kx - 5, ky + 3, 10, '#26262e'); g.fillStyle = '#3a3a48'; g.fillRect(Math.round(kx - 13), Math.round(ky), 14, 2); g.fillRect(Math.round(kx - 13), Math.round(ky + 5), 14, 2); // khớp mềm sau gối
      boot3(ax, ay, f, flip, M);
      seg(kx, ky, k, 36, 28, 34, M, P3.gold[2]); // ống quyển hình chuông
      at(kx, ky, -k, () => { g.fillStyle = M[3]; g.fillRect(6, 6, 4, 24); g.fillStyle = M[0]; g.fillRect(-15, 22, 31, 2); g.fillRect(-14, 12, 4, 18); });
      seg(hx, 2, tt, 36, 33, 29, N); // đùi ống trụ to
      at(hx, 2, -tt, () => { g.fillStyle = N[3]; g.fillRect(5, 4, 6, 26); g.fillStyle = P3.gold[2]; g.fillRect(-15, 15, 31, 3); g.fillStyle = N[0]; g.fillRect(-15, 4, 5, 26); });
      at(kx, ky, -k, () => { // ốp gối hình khiên nhô ra trước, khắc chữ V
        const sh = (o, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-6 - o, -17 - o); g.lineTo(23 + o, -17 - o); g.lineTo(23 + o, 4); g.quadraticCurveTo(23 + o, 18 + o, 8, 23 + o); g.quadraticCurveTo(-6 - o, 18 + o, -6 - o, 4); g.closePath(); g.fill(); };
        sh(2, P3.o); sh(0, P3.gold[front ? 2 : 1]); sh(-3, M[1]); g.fillStyle = M[2]; g.fillRect(8, -14, 12, 20); g.fillStyle = M[3]; g.fillRect(12, -13, 6, 3);
        if (front) vmark(8, 3, 5, P3.gold[3]);
      });
    } else { rod(hx, 2, kx, ky); rod(kx, ky, ax, ay); box(ax - 8, ay - 3, 24, 6, P3.steel); }
  };
  g.save(); g.rotate(p.torso * R);
  if (on(.8)) cape(t, p);
  arm(-16, -64, p.aB, p.fB, false); if (on(.65)) pauldron(-18, -64, false);
  if (on(.65)) { fin3(-34, -70, -2.5, 1.1); fin3(-26, -80, -2.0, .9); } // vây lưng chĩa lên khỏi vai sau
  g.restore();
  tail3(t, p);
  leg(-10, p.tL, p.kL, p.fL, p.flip, false);
  leg(10, p.tR, p.kR, p.fR, 0, true);
  g.rotate(p.torso * R);
  if (on(.35)) chest(); else { rod(0, 4, 0, -76); for (let i = 0; i < 4; i++) rod(-16, -64 + i * 12, 16, -64 + i * 12); }
  if (on(.35)) { box(-14, -88, 28, 10, P3.gold[1]); g.fillStyle = P3.gold[3]; g.fillRect(-14, -88, 28, 2); }
  at(4, -86, p.head, () => { part('headX'); /* đầu người cá của dạng 2: vây má, cần câu, răng nhọn */ if (B >= 1) laurel(); if (p.eyes) eyes(p.eyes); });
  arm(14, -64, p.aF, p.fF, true); if (on(.65)) { pauldron(12, -62, true); fin3(2, -76, -2.2, .7); }
  g.restore();
}

/* ---------- đòn đánh ---------- */
// Bộ chiêu không dùng lại xe của dạng 1. Đủ các kiểu:
//   cận chiến: J 5 đòn (4 nhát trường đao Nemesis, cú cuối búa Kỳ Nhông Lửa móc lên hất tung), K J (cưa xích và cánh Thiên Thần Máu), W+J Khiên Bão Tố của Nắm Đấm Hoàng Gia (chieu.js)
//   phòng thủ: S+J Rìu Băng Phản Đòn của Sói Tuyết: đỡ đòn đánh tới từ trước mặt, chém trả làm CHOÁNG
//   đánh xa:   U Súng Plasma của Thiên Thần Tối (4 phát)
//   áp sát:    W+U Vuốt Sét của Quạ Đen (biến mất, hiện ra sau lưng địch, cào làm ngã)
//   áp sát:    S+U Hàm Kẹp Xích của Tay Sắt (móc trúng thì kéo địch về sát mặt, CHOÁNG)
//   tăng sức:  I Chiến Kỳ Hoàng Đế (cờ hồi máu, năng lượng) và Lời Thề Hoàng Kim 8 giây
//   đánh xa:   W+I Pháo Quỹ Đạo (chieu.js): vòng ngắm bám theo địch, tất trung
//   tuyệt kỹ:  S+I Phụ Hoàng Giáng Thế: cảnh chiếu riêng trong thánh đường, Hoàng Đế V hiện về, xong thì hồi 100 máu và Thánh Chiến 6 giây
// Choáng: địch lảo đảo khoảng 1,2 giây, đánh thường không làm tỉnh, sau đó miễn choáng khoảng 4 giây.
const STUN = { n: 'Choáng', k: [[8, { torso: -14, head: -12, aF: 60, fF: 120, aB: 20, fB: 60, x: -6 }], [64, { torso: -5, head: 12, aF: 18, fF: 36, aB: -8, fB: 8, tL: -20, kL: 4, tR: 24, kR: 12 }, { dizzy: 64 }]] };
A1.stun = A2.stun = STUN;
const IDLE3 = { ...IDLE, torso: 2, head: -5, aB: -2, fB: 20, aF: 22, fF: 92, bl: 166, tL: -24, kL: -13, tR: 27, kR: 5, flip: 1, flow: 0, glow3: 0, muzzle: 0 }; // thế đứng giáp Terminator: một tay cầm gươm, một tay là Power Fist gắn súng
const RAISE = { aF: 140, fF: 150, bl: 178, glow3: 1 }; // giơ gươm lên trời
const SHOOT = { gun: 1, torso: -6, aB: 30, fB: 84, aF: 8, fF: 40, bl: 64 }; // giơ súng, hạ trường đao
// Kho vũ khí quân đoàn: mỗi chiêu rút một món (wp: tay cầm gươm, gear: lắp lên Power Fist, wing: cánh). Mỗi món một bộ màu vệt chém: viền tối, thân, lõi, mép.
const PSY3 = ['#0a1a4a', '#2f7cf0', '#f2fcff', '#8fdcff'], ICE3 = ['#123048', '#5cb4e0', '#eafaff', '#98d2ea'], LAVA3 = ['#3a0e04', '#e0501a', '#ffe9a0', '#ff9a3c'], BLOOD3 = ['#2a0406', '#b81e24', '#ffd0c0', '#ff5a4a'], RAVEN3 = ['#0a1a3c', '#2c93e6', '#ffffff', '#6ccbff'];
const A3 = {
  ...HURT2, jump: JUMP, stun: STUN,
  guard: { k: [[1e9, { torso: -4, head: 2, aF: 62, fF: 140, bl: 110, aB: 14, fB: 98, tL: -36, kL: -2, tR: 48, kR: 14 }]] },
  idle: { loop: 1, f: () => ({}) }, // đứng yên dán ảnh mẫu, nhịp thở ở ve.js
  run: { loop: 1, f: t => ({ ...runPose(t, 10), aF: 26 + Math.sin(t / 5.6) * 10, fF: 104, bl: 160, aB: -30 - Math.sin(t / 5.6) * 12, fB: 0, flow: .7 }) },
  j1: { n: 'Trường Đao Nemesis', k: [[5, { torso: -8, aF: 150, fF: 172, bl: 200 }], [4, { torso: 14, aF: 84, fF: 62, bl: 52, x: 10 }, { slash: [70, -130, 118, -70, 60], hit: [30, 190, 4] }], [8, { torso: 10, aF: 74, fF: 56, bl: 44, x: 10 }]] }, // 1: bổ từ trên xuống
  j2: { n: 'Trường Đao: Hất Ngược', k: [[5, { torso: 12, aF: 36, fF: 14, bl: -24, x: 10 }], [4, { torso: -10, head: -4, aF: 150, fF: 160, bl: 172, x: 16 }, { slash: [62, -110, 112, -110, 20], hit: [30, 190, 4] }], [8, { torso: -8, aF: 144, fF: 156, bl: 168, x: 16 }]] }, // 2: hất ngược từ dưới lên
  j3: { n: 'Trường Đao: Quét Ngang', k: [[5, { torso: -16, aF: 128, fF: 120, bl: 108, aB: 30, fB: 90, x: 14 }], [4, { torso: 18, aF: 96, fF: 92, bl: 90, x: 26, tL: -44, kL: -8, tR: 52, kR: 20 }, { slash: [50, -200, 112, 20, 160], hit: [32, 200, 5] }], [8, { torso: 16, aF: 92, fF: 88, bl: 86, x: 26, tL: -44, kL: -8, tR: 52, kR: 20 }]] }, // 3: quét ngang một vòng rộng
  j4: { n: 'Trường Đao: Trảm Chéo', k: [[6, { torso: -12, head: -6, aF: 160, fF: 178, bl: 206, x: 26, glow3: 1 }], [4, { torso: 22, aF: 70, fF: 46, bl: 26, x: 40, tL: -50, kL: -12, tR: 60, kR: 30, glow3: 1 }, { slash: [74, -126, 130, -84, 72], hit: [36, 200, 6], shake: 6 }], [8, { torso: 20, aF: 66, fF: 44, bl: 24, x: 40, tL: -50, kL: -12, tR: 60, kR: 30 }]] }, // 4: trảm chéo nặng tay
  j5: { n: 'Búa Lò Rèn (Kỳ Nhông Lửa)', k: [[8, { wp: 'hammer', torso: 20, ...CROUCH, aF: 40, fF: 50, bl: 64, x: 40 }, { arm: '#ff7a1c', fn: a => sparks(a.x + 90 * a.face, GY - 6, '#ffb04a', 6) }], [5, { wp: 'hammer', torso: -12, head: -8, aF: 120, fF: 132, bl: 140, x: 58, tL: -40, kL: -6, tR: 50, kR: 22 }, { slash: [60, -100, 124, -80, 60], col: LAVA3, flame: 1, stomp: 70, hit: [62, 230, 12, 'launch'], shake: 10, call: ['BÚA LÒ RÈN', 'KỲ NHÔNG LỬA · MÓC TỪ DƯỚI LÊN, HẤT TUNG'] }], [16, { wp: 'hammer', torso: -10, aF: 116, fF: 128, bl: 136, x: 58, tL: -40, kL: -6, tR: 50, kR: 22 }]] }, // 5: búa móc từ dưới lên, hất tung
  sj: { n: 'Rìu Băng Phản Đòn (Sói Tuyết)', k: [[4, { wp: 'axe', torso: -6, head: 2, aF: 62, fF: 140, bl: 110, aB: 14, fB: 98, tL: -36, kL: -2, tR: 48, kR: 14, glow3: 1 }, { arm: '#98d2ea', parry: 34, call: ['RÌU BĂNG PHẢN ĐÒN', 'SÓI TUYẾT · ĐỠ ĐÚNG LÚC THÌ CHÉM TRẢ, CHOÁNG'] }], [34, { wp: 'axe', torso: -6, head: 2, aF: 62, fF: 140, bl: 110, aB: 14, fB: 98, tL: -36, kL: -2, tR: 48, kR: 14, glow3: 1 }], [10, { wp: 'axe' }]] },
  pc: { n: 'Phản Kích Băng', k: [[4, { wp: 'axe', torso: 12, aF: 44, fF: 24, bl: -10, x: 10, glow3: 1 }], [4, { wp: 'axe', torso: -6, aF: 140, fF: 152, bl: 168, x: 22, glow3: 1 }, { slash: [60, -130, 120, -80, 60], col: ICE3, frost: 1, hit: [48, 220, 6, 'stun'] }], [14, { wp: 'axe', torso: -4, aF: 132, fF: 146, bl: 160, x: 22 }]] },
  kj: { n: 'Cưa Xích Giáng Thiên (Thiên Thần Máu)', air: 1, k: [[8, { wp: 'saw', wing: 1, flip: 0, tL: 10, kL: -60, tR: 60, kR: -30, aF: 150, fF: 176, bl: 200 }, { arm: '#ff5a4a', feather: 1 }], [10, { wp: 'saw', wing: .82, flip: 0, torso: 20, aF: 80, fF: 40, bl: 20, tL: -20, kL: -40, tR: 30, kR: 0 }, { slash: [60, -100, 120, -60, 80], col: BLOOD3, feather: 1, hit: [56, 180, 8, 'down'], call: ['CƯA XÍCH GIÁNG THIÊN', 'THIÊN THẦN MÁU · QUẬT NGÃ'] }], [10, { wp: 'saw', wing: .9, flip: 0, torso: 14, aF: 70, fF: 30, bl: 10 }]] },
  u: { n: 'Súng Plasma (Thiên Thần Tối)', k: [[8, { ...SHOOT, gear: 'plas', torso: -4 }, { arm: '#5ff0b4' }], [30, { ...SHOOT, gear: 'plas', muzzle: 1 }, { bolter: 4, call: ['PLASMA', 'THIÊN THẦN TỐI · ĐÁNH XA'] }], [10, { gear: 'plas' }]] },
  wu: { n: 'Vuốt Sét (Quạ Đen)', k: [[10, { gear: 'claw', torso: 12, ...CROUCH, aF: 40, fF: 110, bl: 150, aB: 20, fB: 100 }, { arm: '#6ccbff', warp: 1, say: 'Dịch chuyển!', call: ['VUỐT SÉT', 'QUẠ ĐEN · HIỆN RA SAU LƯNG'] }], [14, { gear: 'claw', torso: 12, ...CROUCH, aF: 40, fF: 110, bl: 150, aB: 20, fB: 100, al: 0 }], [4, { gear: 'claw', torso: -8, head: -4, aF: 20, fF: 70, bl: 140, aB: 168, fB: 178, y: -40, tL: -10, kL: -40, tR: 40, kR: -20 }, { behind: 70, warpOut: 1 }], [5, { gear: 'claw', torso: 28, ...CROUCH, aF: 14, fF: 60, bl: 130, aB: 58, fB: 74 }, { claws: [66, -112, 120, -60, 70], stomp: 1, hit: [62, 180, 8, 'down'], shake: 12 }], [18, { gear: 'claw', torso: 22, ...CROUCH, aF: 14, fF: 60, bl: 130, aB: 44, fB: 58 }]] },
  su: { n: 'Hàm Kẹp Xích (Tay Sắt)', k: [[8, { ...SHOOT, gear: 'grip', torso: 4 }, { arm: '#c8d4e0' }], [30, { ...SHOOT, torso: -10 }, { chain: 1, say: 'Lại đây!', call: ['HÀM KẸP XÍCH', 'TAY SẮT · KÉO VỀ, CHOÁNG'] }], [10, { gear: 'grip' }]] },
  i: { n: 'Chiến Kỳ Hoàng Đế', k: [[10, { ...RAISE, head: -10 }], [6, { torso: 24, ...CROUCH, aF: 70, fF: 20, bl: 0, glow3: 1 }, { banner: 1, inq: 1, say: 'Vì Hoàng Đế! Đứng vững dưới cờ!', call: ['CHIẾN KỲ HOÀNG ĐẾ', 'GẦN CỜ HỒI MÁU · LỜI THỀ HOÀNG KIM 8 GIÂY'] }], [22, { torso: 22, ...CROUCH, aF: 70, fF: 20, bl: 0, glow3: 1 }], [10, {}]] },
  wi: { n: 'Thánh Ấn Thẩm Tra', k: [[9, { torso: 6, head: 4, aF: 40, fF: 96, bl: 172, aB: 10, fB: 60 }], [16, { torso: -8, head: -10, aF: 128, fF: 150, bl: 178, aB: 40, fB: 96, flow: .6, glow3: 1, eyes: 1 }, { inq: 1, say: 'Nhân danh Toà Thẩm Tra!', call: ['THÁNH ẤN THẨM TRA', 'TỐC ĐỘ · HÚT MÁU · ĐỐT NĂNG LƯỢNG'] }], [14, { torso: -4, head: -4, aF: 60, fF: 110, bl: 174, aB: 20, fB: 60, glow3: 1 }], [8, {}]] },
  si: { n: 'Vì Bác Vượng', k: [[2, {}, { ult3: 1 }], [10, {}]] },
  dash: { n: 'Phản Lực', k: [[2, { flip: 0, torso: 16, tL: -30, kL: -60, tR: 50, kR: 10 }], [8, { flip: 0, torso: 22, tL: -40, kL: -60, tR: 50, kR: 10, aF: 40, fF: 92, bl: 130, flow: 1 }, { blink: 1, jet: 1 }], [4, {}]] },
  lose: { n: 'Thua', k: [[14, { torso: 16, head: 12, x: -6, aF: 20, fF: 40, bl: 20 }, { say: 'Thần… có lỗi với Hoàng Đế V…' }], [14, { flip: 0, torso: 22, head: 16, tL: 30, kL: -86, tR: 80, kR: -10, aF: 20, fF: 14, bl: 0 }], [90, { flip: 0, torso: 25, head: 18, tL: 30, kL: -88, tR: 82, kR: -8, aF: 18, fF: 10, bl: 0 }]] },
  win: { n: 'Thắng', k: [[14, {}], [90, { ...RAISE, head: -6, flow: .5 }, { say: 'Chiến thắng này, dâng Hoàng Đế V!' }], [16, {}]] }
};
const M3 = [['J', 'j', 'Bốn nhát trường đao rồi búa móc hất tung (bấm liên tục, 5 đòn)'], ['S+J', 'sj', 'Rìu Băng Phản Đòn của Sói Tuyết (đỡ, chém trả choáng)'], ['K J', 'kj', 'Cưa Xích Giáng Thiên'], ['U', 'u', 'Súng Plasma (xa)'], ['W+U', 'wu', 'Vuốt Sét (áp sát, sau lưng)'], ['S+U', 'su', 'Hàm Kẹp Xích (kéo về, choáng)'], ['I', 'i', 'Chiến Kỳ Hoàng Đế (cờ hồi máu, năng lượng; Lời Thề Hoàng Kim 8 giây: tốc độ, hút máu, đốt năng lượng địch, lì đòn)'], ['W+J', 'goi', 'Khiên Bão Tố (giơ khiên lao tới, lì đòn, đập ngã)'], ['W+I', 'wi', 'Pháo Quỹ Đạo (vòng ngắm bám theo địch, tất trung)'], ['S+I', 'si', 'Vì Bác Vượng (tuyệt kỹ)'], ['L', 'dash', 'Phản Lực'], ['', 'pc', 'Phản Kích'], ['', 'stun', 'Bị choáng'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];

/* ---------- sự kiện riêng của dạng 3 ---------- */
// Thế Thủ: đòn tới từ trước mặt bị gạt đi, người đỡ phản đòn ngay (Phản Đòn làm choáng). Gọi từ hurt() trong viewer.js.
function parry3(v, A) {
  if ((A.x - v.x) * v.face < -30) return false; // đòn từ sau lưng thì không đỡ được
  v.parryT = 0; v.face = A.x > v.x ? 1 : -1; sfx('bonkBig'); shake = 10; flash = 4;
  const x = v.x + 40 * v.face; sparks(x, GY - 130, '#ffe68a', 14); add(14, q => ring(x, GY - 130, 10 + q * 7, Math.max(1, 7 - q / 2), '#ffe68a'));
  v.zeal3 = T + 240; if (v === me) say('Đỡ được!', 60); callout3(v, 'PHẢN KÍCH!', 'CUỒNG NỘ CHÍNH NGHĨA 4 GIÂY');
  v.play('pc'); return true;
}
// Khiên Hoàng Kim: hurt() trong viewer.js gọi hàm này với sát thương đã tính xong. Trả về [sát thương còn lại, kiểu ngã].
function shield3(v, dmg, kind) {
  if (v.inq3 > T) { dmg = Math.round(dmg * .85); if (kind === 'stun') kind = 0; }
  if (v.shd3 > T) { dmg = Math.round(dmg * .4); kind = 0; } // Khiên Bão Tố: đang giơ khiên lao tới thì chịu đòn nhẹ đi 60%, không khựng, ngã hay choáng // Lời Thề Hoàng Kim: chịu đòn nhẹ hơn, không bị choáng
  if (v.doc3 > T) dmg = Math.round(dmg * .85); // Học Thuyết Hoàn Hảo: chịu đòn nhẹ hơn
  if (!(v.shieldT > T) || v.shieldHP <= 0) {
    if (v.seals3 > 0 && v.silver3 && dmg >= 30) { // Ấn Niêm Phong: một dấu sáp bung ra, chặn trọn đòn
      v.seals3--; const x = v.x, f = v.face; sfx('bonkBig'); sparks(x, GY - 140, '#c8403a', 12); callout3(v, 'ẤN NIÊM PHONG', 'CÒN ' + v.seals3 + ' DẤU'); if (v === me) say('Ấn niêm phong!', 50);
      let sx = x + 10 * f, sy = GY - 150, vx = -f * 2.5, vy = -5; add(46, q => { sx += vx; sy += vy; vy += .4; if (sy > GY - 4) { sy = GY - 4; vy = 0; vx *= .7; } g.globalAlpha = Math.min(1, (46 - q) / 10); seal3(sx | 0, sy | 0, 2); g.globalAlpha = 1; if (q < 12) ring(x, GY - 130, 20 + q * 6, Math.max(1, 6 - q / 2), '#e8c070'); });
      return [0, 0];
    }
    return [dmg, v.zeal3 > T ? 0 : kind]; // Cuồng Nộ: không đòn nào làm ngã hay cắt ngang
  }
  const take = Math.min(dmg, v.shieldHP); v.shieldHP -= take; if (v.shieldHP <= 0) v.shieldBreak = 1;
  sparks(v.x, GY - 120, '#ffe68a', 8); return [dmg - take, 0]; // còn khiên thì không bị khựng, ngã hay choáng
}
// CODEX ASTARTES: binh pháp của Thống Soái. Bốn nhóm chiêu: cận chiến (J, K J), đánh xa (U, S+U, W+I), áp sát (W+U, W+J),
// phòng thủ (I, S+J và Phản Kích Băng). Đánh trúng bằng nhóm nào thì sáng ô nhóm đó; sáng đủ 4 ô thì bật HỌC THUYẾT HOÀN HẢO 10 giây:
// được ngay 40 năng lượng, đòn mạnh hơn 15%, chịu đòn nhẹ hơn 15%, mỗi đòn trúng hồi thêm 3 năng lượng. Hết học thuyết thì phải gom lại từ đầu.
const CODEX3 = { j1: 0, j2: 0, j3: 0, j4: 0, j5: 0, dn: 0, kj: 0, u: 1, su: 1, wi: 1, wu: 2, goi: 2, i: 3, sj: 3, pc: 3 }, DOC3 = 600, DOC3_EN = 40;
function codex3(a, cat) {
  if (cat === undefined || a.doc3 > T || a.form !== 3) return;
  const bit = 1 << cat; if ((a.codex3 || 0) & bit) return; a.codex3 = (a.codex3 || 0) | bit; sfx('pop');
  const x = a.x; add(16, q => ring(x, GY - (a.alt || 0) - 200, 4 + q * 2, Math.max(1, 4 - q / 4), '#a8c8ff'));
  if (a.codex3 !== 15) return;
  a.codex3 = 0; a.doc3 = T + DOC3; a.en = Math.min(300, a.en + DOC3_EN); sfx('bonkBig'); shake = Math.max(shake, 10); flash = Math.max(flash, 4);
  callout3(a, 'CODEX ASTARTES', 'HỌC THUYẾT HOÀN HẢO · 10 GIÂY'); if (a === me) say('Theo đúng Codex!', 70);
  const pages = Array.from({ length: 10 }, (_, i) => [i * .628, rnd(60, 110), rnd(-.4, .4)]);
  add(46, q => { const k = ease(Math.min(1, q / 12)); for (const [a0, r, sp] of pages) { const an = a0 + q / 14, px = a.x + Math.cos(an) * r * k, py = GY - 110 + Math.sin(an) * r * .5 * k - q * .6; g.globalAlpha = Math.min(1, (46 - q) / 12); page3(px, py, sp + q / 30); } g.globalAlpha = 1; for (let i = 0; i < 2; i++) ring(a.x, GY - 100, 20 + q * (6 + i * 3), Math.max(1, 7 - q / 6), i ? '#a8c8ff' : '#ffd24a'); });
}
// đại bàng hai đầu (biểu tượng Hoàng Đế): thân giữa, hai đầu quay ra hai phía, cánh xoè bậc thang. s: cỡ, c: thân, d: bóng
function aquila3(x, y, s, c, d) {
  const R = [[-3, -4, 6, 12], [-6, -9, 3, 6], [3, -9, 3, 6], [-10, -13, 5, 5], [5, -13, 5, 5], [-13, -11, 3, 2], [10, -11, 3, 2], [-4, 8, 8, 3], [-5, 11, 10, 2], [-6, 12, 3, 3], [3, 12, 3, 3]], F = [];
  for (let i = 0; i < 6; i++) F.push([-8 - i * 4, -6 - i * 3, 4, 12 + i], [4 + i * 4, -6 - i * 3, 4, 12 + i]); // cánh xoè vút lên hai bên, lông dài dần ra mép
  g.save(); g.translate(x | 0, y | 0); g.scale(s, s);
  g.fillStyle = P3.o; for (const [a, b, w, h] of [...F, ...R]) g.fillRect(a - 1, b - 1, w + 2, h + 2);
  g.fillStyle = c; for (const [a, b, w, h] of [...F, ...R]) g.fillRect(a, b, w, h);
  g.fillStyle = d; for (const [a, b, w, h] of F) { g.fillRect(a, b + h - 3, w, 3); g.fillRect(a + w - 1, b + 2, 1, h - 5); } g.fillRect(-1, -3, 2, 10); g.fillRect(-12, -10, 2, 1); g.fillRect(10, -10, 2, 1); // vạch lông, sống lưng, mỏ cong
  g.fillStyle = '#c8303a'; g.fillRect(-9, -12, 1, 1); g.fillRect(8, -12, 1, 1); // mắt
  g.restore();
}
function skull3(x, y, c) { g.save(); g.translate(x | 0, y | 0); g.fillStyle = P3.o; g.fillRect(-6, -6, 12, 12); g.fillStyle = c; g.fillRect(-5, -5, 10, 7); g.fillRect(-3, 2, 6, 3); g.fillStyle = P3.o; g.fillRect(-4, -2, 3, 3); g.fillRect(1, -2, 3, 3); g.fillRect(-1, 3, 1, 2); g.fillRect(1, 3, 1, 2); g.restore(); }
function page3(x, y, rot) { g.save(); g.translate(x | 0, y | 0); g.rotate(rot); box(-7, -9, 14, 18, '#e8dcc0'); g.fillStyle = '#8a7a5a'; for (let j = -5; j < 7; j += 3) g.fillRect(-5, j, 10, 1); g.fillStyle = '#7a1a22'; g.fillRect(-7, -9, 2, 18); g.restore(); }
// thanh Codex dưới thanh năng lượng; c là canvas để vẽ (trang xem hoặc đấu trường), r = bên phải thì lật
function codexHud3(c, x, y, r, a) {
  const W0 = 800, at = (o, w) => r ? W0 - x - o - w : x + o, on = a.doc3 > T;
  const rect = (o, yy, w, h, col) => { c.fillStyle = col; c.fillRect(at(o, w), yy, w, h); };
  rect(0, y, 198, 14, '#1a1622'); rect(0, y, 198, 1, '#5e3e0e');
  if (on) { const k = (a.doc3 - T) / DOC3, n = Math.round(194 * k), p = T % 20 < 10; rect(2, y + 2, 194, 10, '#2b2734'); c.fillStyle = p ? '#ffd24a' : '#ffe68a'; c.fillRect(r ? W0 - x - 2 - n : x + 2, y + 2, n, 10); c.fillStyle = '#120c18'; c.font = '800 9px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.fillText('HỌC THUYẾT HOÀN HẢO', at(0, 198) + 99, y + 10); return; }
  const ic = [['#d6dee8', (X, Y) => { c.fillRect(X + 7, Y + 1, 2, 8); c.fillRect(X + 4, Y + 8, 8, 2); c.fillRect(X + 7, Y + 10, 2, 2); }],
    ['#7dc4ff', (X, Y) => { c.fillRect(X + 2, Y + 4, 10, 4); c.fillRect(X + 12, Y + 5, 3, 2); c.fillRect(X + 4, Y + 8, 3, 3); }],
    ['#bfa8ff', (X, Y) => { c.fillRect(X + 8, Y + 1, 3, 4); c.fillRect(X + 5, Y + 5, 6, 2); c.fillRect(X + 5, Y + 7, 3, 4); }],
    ['#ffd24a', (X, Y) => { c.fillRect(X + 4, Y + 1, 8, 6); c.fillRect(X + 5, Y + 7, 6, 2); c.fillRect(X + 7, Y + 9, 2, 2); }]];
  const m = a.codex3 || 0;
  ic.forEach(([col, draw], i) => { const lit = m & (1 << i), X = at(2 + i * 22, 18), Y = y + 1; c.fillStyle = lit ? '#1d4fae' : '#2b2734'; c.fillRect(X, Y, 18, 12); c.fillStyle = lit ? col : '#4a4258'; draw(X + 1, Y); });
  c.fillStyle = '#d9a636'; c.font = '800 9px "Segoe UI",sans-serif'; c.textAlign = r ? 'right' : 'left'; c.fillText('CODEX ASTARTES', r ? W0 - x - 94 : x + 94, y + 10);
}
// Ấn Phán Xét (và hồi năng lượng của Cuồng Nộ): gọi mỗi khi đòn thường của Thác dạng 3 trúng, trả về sát thương cộng thêm.
// Mỗi đòn in một vạch chữ V lên địch; đủ 6 vạch thì nổ chữ V vàng. Vạch tự mất nếu 4 giây không đánh trúng.
const JUDGE3 = { need: 6, dmg: 35, keep: 240 };
function judge3(A, v, dealt = 0) {
  if (A.inq3 > T && A.hp > 0) { // Lời Thề Hoàng Kim: hút 25% số máu địch vừa mất, đốt 6 năng lượng của địch
    const n = Math.min(1000 - A.hp, dealt * .25), burn = Math.min(v.en || 0, 6); A.hp += n; v.en = Math.max(0, (v.en || 0) - burn); const x0 = A.x, vx = v.x, y0 = GY - 150;
    if (n >= 1) add(34, q => { g.globalAlpha = Math.min(1, (34 - q) / 10); cineText('+' + Math.round(n), x0, y0 - q * 1.1, 15, '#9dffb0', 1); for (let i = 0; i < 3; i++) { const x = x0 - 26 + i * 26, y = y0 + 40 - q * (1.2 + i * .3); g.fillStyle = '#7dffa0'; g.fillRect(x - 1 | 0, y - 4 | 0, 3, 9); g.fillRect(x - 4 | 0, y - 1 | 0, 9, 3); } g.globalAlpha = 1; });
    if (burn > 0) add(16, q => { g.globalAlpha = 1 - q / 16; for (let i = 0; i < 2; i++) bolt(vx, GY - 120, vx + (i ? 34 : -34), GY - 170 - q, '#8fdcff'); g.globalAlpha = 1; });
  }
  if (A.zeal3 > T) A.en = Math.min(300, A.en + 3); if (A.doc3 > T) A.en = Math.min(300, A.en + 3); codex3(A, CODEX3[A.an]);
  if (!(A.judgeT > T)) A.judgeN = 0; A.judgeT = T + JUDGE3.keep;
  if (++A.judgeN < JUDGE3.need) return 0;
  A.judgeN = 0; A.judgeT = 0; const x = v.x, y = GY - (v.alt || 0) - 120;
  sfx('bonkBig'); sfx('pop'); shake = Math.max(shake, 14); flash = Math.max(flash, 3); sparks(x, y, '#ffe68a', 18);
  add(34, q => { const k = 1 - q / 34; g.globalAlpha = k; vmark(x, y - q, 16 + q * 2.4, '#ffe68a'); vmark(x, y - q, 8 + q * 1.4, '#fff6e0'); g.globalAlpha = 1; for (let i = 0; i < 2; i++) ring(x, y, 12 + q * (7 + i * 4), Math.max(1, 8 - q / 4), i ? '#fff6e0' : '#d9a636'); if (q < 8) { g.globalAlpha = .6 * (1 - q / 8); g.fillStyle = '#fff6e0'; g.fillRect(x - 24 + q * 3, 0, 48 - q * 6, GY); g.globalAlpha = 1; } });
  callout3(A, 'ẤN PHÁN XÉT', 'NỔ · CHOÁNG'); if (A === me) say('Phán xét!', 50);
  return JUDGE3.dmg;
}
// sóng lửa nhỏ phóng ra từ mỗi nhát gươm khi đang Thánh Chiến
function flameWave(a, x0, f, dmg) {
  const tg = () => a === dm ? me : dm; let x = x0, hit = 0;
  add(26, t => { const h = 70 - t; for (let i = 0; i < 6; i++) disc(x - f * i * 6, GY - 20 - (i * 37 % 1) - Math.abs(Math.sin(t / 2 + i)) * h * .9, Math.max(2, 10 - i), i < 2 ? '#e8f8ff' : '#4fa8ff'); }, () => {
    x += 15 * f; if (!hit && Math.abs(tg().x - x) < 30 && (tg().alt || 0) < 120) { hit = 1; hurt(a, [dmg, 9999, 2, 0, 1]); }
  });
}
// bảng tên chiêu: dải xanh viền vàng trượt vào góc trên, chiêu mới đè chiêu cũ
let CALL3 = 0;
function callout3(a, name, sub) {
  if (a !== me) return; const id = ++CALL3;
  add(70, t => {
    if (id !== CALL3) return; const k = ease(Math.min(1, t / 7)), o = Math.max(0, (t - 60) / 10), x = lerp(-360, 0, k) - o * 380, y = 58;
    g.fillStyle = 'rgba(4,18,26,.85)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 330, y); g.lineTo(x + 304, y + 52); g.lineTo(x, y + 52); g.closePath(); g.fill();
    g.fillStyle = P3.gold[2]; g.fillRect(x, y, 330, 3); g.fillRect(x, y + 49, 304, 3); g.fillStyle = P3.mint[2]; g.fillRect(x, y + 3, 6, 46);
    vmark(x + 30, y + 26, 10, P3.gold[3]);
    cineText(name, x + 52, y + 28, 22, '#ffe68a', 1, 'left'); cineText(sub, x + 54, y + 45, 11, '#7dc4ff', 1, 'left');
  });
}
function fire3(a, e, tg, f, X, Y) {
  if (e.call) callout3(a, e.call[0], e.call[1]);
  const k = SPRK * S3;
  if (e.slash) { // nhát chém vàng có viền mint
    const [x, y, r, a0, a1] = e.slash, [c0, c1, c2, c3] = e.col || PSY3, px = X(x * k), py = Y(y * k); sfx('bonk'); if (a.holyT > T) flameWave(a, X(60), f, 12);
    add(14, t => { g.save(); g.translate(Math.round(px), Math.round(py)); g.scale(f, 1); const R1 = r * (1.1 + t * .03), fade = 1 - t / 14; arc(0, 0, R1 * .45, R1 + 5, a0 - 8, a1 + 8, c0, fade); arc(0, 0, R1 * .55, R1, a0 - 4, a1 + 4, c1, fade); arc(0, 0, R1 * .78, R1 - 3, a0, a1, c2, fade); arc(0, 0, R1 - 3, R1, a0, a1, c3, fade); if (t < 10) for (let i = 0; i < 3; i++) { const an = lerp(a0, a1, (i + h01(t + i * 9)) / 3) * R, n = (t / 2 | 0) + i * 37; zap(Math.cos(an) * R1 * .5, Math.sin(an) * R1 * .5, Math.cos(an + .25) * (R1 + 26), Math.sin(an + .25) * (R1 + 26), c3, n, 9, 1.6, fade); } g.restore(); }); // sét văng ra theo vệt chém
  }
  if (e.arm) { // vũ khí dịch chuyển tới tay: chớp sáng màu quân đoàn
    sfx('pop'); add(12, t => { const w = 1 - t / 12, x = a.x + 46 * a.face, y = GY - (a.alt || 0) - 118; g.globalAlpha = w; star4(x, y, 8 + t * 2.4, '#ffffff'); ring(x, y, 8 + t * 4, Math.max(1, 5 - t / 3), e.arm); for (let i = 0; i < 6; i++) { const n = i * 1.05; line(x + Math.cos(n) * (12 + t * 3), y + Math.sin(n) * (12 + t * 3), x + Math.cos(n) * (18 + t * 5), y + Math.sin(n) * (18 + t * 5), 2, e.arm); } g.globalAlpha = 1; });
  }
  if (e.frost) { // rìu băng: gai băng mọc dọc mặt đất theo hướng chém
    const x0 = X(56); add(30, t => { for (let i = 0; i < 6; i++) { const h = (18 + (i * 7 % 4) * 7) * clamp((t - i) / 4, 0, 1) * clamp((30 - t) / 9, 0, 1); if (h < 1) continue; const x = x0 + i * 19 * f, y = GY + 2; for (const [w, c] of [[8, ICE3[0]], [6, ICE3[1]], [2.4, ICE3[2]]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + (6 + i) * f, y - h - (w > 7 ? 3 : 0)); g.lineTo(x + w, y); g.fill(); } } });
  }
  if (e.feather) { // lông vàng rơi từ đôi cánh
    const p = Array.from({ length: 7 }, () => [rnd(-70, 70), rnd(-170, -90), rnd(-1.4, 1.4), rnd(0, 6)]), x0 = a.x, h0 = a.alt || 0; add(40, t => { g.globalAlpha = Math.min(1, (40 - t) / 12); for (const [x, y, v, q] of p) { g.save(); g.translate(x0 + x + v * t, GY - h0 + y + t * 1.7); g.rotate(Math.sin(t / 6 + q)); g.fillStyle = P3.o; g.fillRect(-7, -2.5, 14, 5); g.fillStyle = '#ffd86a'; g.fillRect(-6, -1.5, 12, 3); g.fillStyle = '#ffffff'; g.fillRect(-6, -1.5, 5, 1); g.restore(); } g.globalAlpha = 1; });
  }
  if (e.claws) { // bốn vết vuốt song song
    const [x, y, r, a0, a1] = e.claws, px = X(x * k), py = Y(y * k); sfx('bonk'); if (a.holyT > T) flameWave(a, X(60), f, 12);
    add(16, t => { g.save(); g.translate(Math.round(px), Math.round(py)); g.scale(f, 1); const fade = 1 - t / 16; for (let i = 0; i < 4; i++) { const R1 = r * (.5 + i * .2 + t * .02); arc(0, 0, R1 - 8, R1 + 3, a0 - 4 + i * 4, a1 + i * 4, RAVEN3[0], fade); arc(0, 0, R1 - 6, R1, a0 + i * 4, a1 - 4 + i * 4, RAVEN3[1], fade); arc(0, 0, R1 - 4, R1 - 1, a0 + 4 + i * 4, a1 - 10 + i * 4, RAVEN3[2], fade); if (t < 10) zap(Math.cos(a1 * R) * R1 * .6, Math.sin(a1 * R) * R1 * .6, Math.cos((a0 + a1) / 2 * R) * (R1 + 14), Math.sin((a0 + a1) / 2 * R) * (R1 + 14), RAVEN3[3], (t / 2 | 0) + i * 41, 9, 1.4, fade); } g.restore(); });
  }
  if (e.thrust) { // thương đâm thẳng: tia sét và vòng "tách"
    const y = Y(-118); sfx('rev');
    add(16, t => { const x0 = X(60), x1 = X(60 + 220 * ease(Math.min(1, t / 5))); line(x0, y, x1, y, Math.max(1, 12 - t * .7), '#7dc4ff'); line(x0, y, x1, y, Math.max(1, 5 - t * .3), '#fff6e0'); if (t > 4) ring(x1, y, 10 + (t - 4) * 4, Math.max(1, 5 - t / 4), '#ffd24a'); });
  }
  if (e.stomp) { const x = X(e.stomp > 1 ? e.stomp : 50); crack(x, true); dust(x, GY, 14, 0, 9); debris(x, GY - 6, 9, '#6b4a30'); sfx('bonkBig'); add(26, t => { for (let i = 0; i < 2; i++) ring(x, GY - 4, 30 + t * (10 - i * 3), Math.max(1, 8 - t / 4), i ? '#fff6e0' : '#ffd24a'); }); }
  if (e.bolter) for (let i = 0; i < e.bolter; i++) { // cầu plasma xanh lục bắn ra từ nòng súng, kéo theo tia điện
    const wait = i * 7, last = i === e.bolter - 1; let x, y, done = 0;
    add(wait + 70, t => { if (done || t <= wait) return; for (let j = 4; j >= 0; j--) disc(x - f * j * 9, y, Math.max(2, (last ? 13 : 9) - j * 2), j ? '#22b07a' : '#e6fff2'); bolt(x - f * 50, y + rnd(-6, 6), x, y, '#5ff0b4'); }, t => {
      if (done || t <= wait) return; if (t === wait + 1) { x = X(70); y = Y(-113); sfx('phut'); shake = 3; }
      x += 13 * f; if (x < -40 || x > W + 40) { done = 1; return; }
      if (Math.abs(tg.x - x) < 28 && y > GY - (tg.alt || 0) - 170) { done = 1; sfx('pop'); sparks(x, y, '#5ff0b4', 12); const bx = x, by = y; add(12, q => { bolt(bx, by, bx + rnd(-40, 40), by + rnd(-40, 40), '#5ff0b4'); ring(bx, by, 6 + q * 3, 2, '#e6fff2'); }); hurt(a, [last ? 34 : 20, 9999, 3, last ? 'launch' : 0, 1]); }
    });
  }
  if (e.flame) { const px = X(80), py = Y(-90); add(26, t => { for (let i = 0; i < 12; i++) { const ang = -1.2 + i * .22, r = 40 + t * 3 + (i % 3) * 10; disc(px + Math.cos(ang) * r * f, py + Math.sin(ang) * r - t * 1.5, Math.max(1, 9 - t / 3), e.col === LAVA3 ? (i % 3 ? '#ffb04a' : '#fff0a0') : i % 3 ? '#4fa8ff' : '#e8f8ff'); } }); }
  if (e.dizzy) add(24, t => cineText('CHOÁNG!', a.x, GY - (a.alt || 0) - (a.form === 3 ? 200 : 160) - t, 18, '#ffe68a', 1 - t / 24));
  if (e.dizzy) add(e.dizzy, t => { if (a.an !== 'stun') return; const hy = GY - (a.alt || 0) - (a.form === 3 ? 172 : 132); for (let i = 0; i < 3; i++) { const q = t / 6 + i * 2.09; star4(a.x + Math.cos(q) * 24, hy + Math.sin(q) * 7, 6, i % 2 ? '#ffe68a' : '#ffffff'); } });
  if (e.parry) { a.parryT = T + e.parry; add(e.parry, t => { if (!(a.parryT > T)) return; g.save(); g.translate(Math.round(a.x + 46 * a.face), GY - 120); g.scale(a.face, 1); arc(0, 0, 40, 52, -70, 70, t % 6 < 3 ? '#ffe68a' : '#fff6c8', 1); g.restore(); }); }
  if (e.warp) { // dịch chuyển: cột sáng nuốt lấy Thác, vạch nhiễu ngang; vòng ngắm hiện sau lưng địch báo trước chỗ Thác sẽ đáp
    const x0 = a.x; sfx('rev');
    add(26, t => {
      const w = 9 + Math.min(t, 10) - Math.max(0, t - 18) * 3; // cột sáng mảnh, vừa đủ thấy người biến mất
      if (w > 0) { g.globalAlpha = .55; g.fillStyle = '#eaf4ff'; g.fillRect(x0 - w | 0, 0, w * 2 | 0, GY); g.globalAlpha = .9; g.fillStyle = '#ffffff'; g.fillRect(x0 - w / 4 | 0, 0, w / 2 | 0, GY); g.globalAlpha = 1; }
      for (let i = 0; i < 2; i++) { g.fillStyle = i % 2 ? '#7dc4ff' : '#ffe68a'; g.fillRect(x0 - 60 + rnd(-20, 20) | 0, GY - 20 - rnd(0, 200) | 0, rnd(30, 90) | 0, 2); }
      if (t > 8) { const side = tg.x + 70 * f > W - 70 || tg.x + 70 * f < 70 ? -1 : 1, tx = clamp(tg.x + 70 * f * side, 70, W - 70), r = 40 - (t - 8) * 1.4; BOPHIM.vong(() => ring(tx, GY - 4, r, 3, t % 4 < 2 ? '#ffe68a' : '#7dc4ff')); line(tx, GY - 4, tx, GY - 60, 2, 'rgba(234,255,244,.6)'); }
    });
  }
  if (e.warpOut) { const x = a.x; flash = 4; sfx('pop'); sparks(x, GY - 110, '#eaf4ff', 14); add(16, t => { ring(x, GY - 100, 10 + t * 8, Math.max(1, 6 - t / 3), '#eaf4ff'); for (let i = 0; i < 2; i++) bolt(x, GY - 100, x + rnd(-80, 80), GY - 100 + rnd(-80, 80), '#7dc4ff'); }); }
  if (e.chain) { // móc xích điện bay tới tối đa khoảng 430 px; móc trúng thì kéo địch về sát mặt rồi choáng
    const x0 = X(70), y = Y(-113); let hx = x0, st = 0, from = 0, sx0 = 0; sfx('rev');
    add(64, t => {
      if (st === 2) return; const hy = st === 1 ? GY - (tg.alt || 0) - 110 : y, sx = X(38);
      const n = Math.max(1, Math.round(Math.hypot(hx - sx, hy - y) / 9)); line(sx, y, hx, hy, 3, P3.o); // xích sắt, đầu là hàm kẹp của Tay Sắt
      for (let i = 0; i < n; i++) { const lx = lerp(sx, hx, i / n), ly = lerp(y, hy, i / n) + Math.sin(i / n * 3.14) * (st === 1 ? 0 : 5); g.fillStyle = P3.o; g.fillRect(lx - 5 | 0, ly - 4 | 0, 10, i % 2 ? 4 : 8); g.fillStyle = i % 2 ? '#8a9aac' : '#c8d4e0'; g.fillRect(lx - 4 | 0, ly - 3 | 0, 8, i % 2 ? 2 : 6); if (i % 2 === 0) { g.fillStyle = P3.o; g.fillRect(lx - 2 | 0, ly - 1 | 0, 4, 2); } }
      const hk = HK; HK = 1; g.save(); g.translate(Math.round(hx - f * 8), Math.round(hy)); g.scale(f * 1.3, 1.3); mp(MAU[3], 'grip', 0, 0, 90); g.restore(); HK = hk;
    }, t => {
      if (st === 0) { hx += 22 * f; if (Math.abs(hx - x0) > 470 || hx < 0 || hx > W) { st = 2; return; } if (Math.abs(tg.x - hx) < 30 && (tg.alt || 0) < 150 && tg.an !== 'down') { st = 1; from = t; sx0 = tg.x; sfx('bonk'); hurt(a, [16, 9999, 0, 0, 1]); } }
      else if (st === 1) { const q = Math.min(1, (t - from) / 14); tg.x = lerp(sx0, clamp(a.x + 95 * f, 70, W - 70), ease(q)); hx = tg.x; if (q >= 1) { st = 2; shake = 8; hurt(a, [40, 9999, 0, 'stun', 1]); sparks(tg.x, GY - 110, '#7dc4ff', 12); } }
    });
  }
  if (e.banner) { // chiến kỳ Hoàng Đế cắm xuống đất 6 giây: cột vàng có xà ngang, đại bàng hai đầu trên đỉnh, cờ đỏ viền vàng đuôi nhọn có tua. Đứng trong 160 px quanh cờ thì hồi máu (tối đa 144) và năng lượng đều đều
    codex3(a, 3);
    const bx = clamp(X(-80), 60, W - 60), top = GY - 236, RED = ['#3a0608', '#7a1218', '#b0222a', '#e0464a']; a.buff3 = T + 360; sfx('bonkBig'); shake = 8; dust(bx, GY, 10);
    add(360, t => {
      g.globalAlpha = t > 330 ? (360 - t) / 30 : 1; const h = Math.min(1, t / 10);
      line(bx, GY, bx, GY - 236 * h, 7, P3.o); line(bx, GY, bx, GY - 236 * h, 4, P3.gold[1]); line(bx - 1, GY, bx - 1, GY - 236 * h, 1, P3.gold[3]);
      if (h >= 1) {
        for (let y = 0; y < 112; y += 2) { // vải cờ treo dưới xà, gợn sóng theo gió, đuôi nhọn chữ V
          const sw = Math.round(Math.sin(y / 16 - t / 8) * 3 * (y / 112)), cut = y > 92 ? (y - 92) * 2.1 : 0, x0 = bx - 40 + sw, w = 80;
          for (const [a0, a1] of cut ? [[0, 40 - cut], [40 + cut, 80]] : [[0, 80]]) { if (a1 <= a0) continue; g.fillStyle = P3.o; g.fillRect(x0 + a0 - 1, top + 14 + y, a1 - a0 + 2, 2); const edge = y < 4 || y > 86 && y < 92; g.fillStyle = edge ? P3.gold[2] : y % 8 < 2 ? RED[1] : RED[2]; g.fillRect(x0 + a0, top + 14 + y, a1 - a0, 2); g.fillStyle = P3.gold[2]; g.fillRect(x0 + a0, top + 14 + y, 3, 2); g.fillRect(x0 + a1 - 3, top + 14 + y, 3, 2); }
        }
        const sw = Math.round(Math.sin(1.5 - t / 8) * 1.5);
        aquila3(bx + sw, top + 56, 1.25, P3.gold[3], P3.gold[1]); // đại bàng hai đầu giữa cờ
        skull3(bx + sw, top + 86, P3.gold[3]);
        for (const d of [-36, 36]) { const sx = bx + d + Math.round(Math.sin(t / 9 + d) * 2); line(sx, top + 14, sx, top + 132, 2, P3.gold[0]); disc(sx, top + 134, 3, P3.gold[2]); } // tua vàng hai mép
        line(bx - 46, top + 13, bx + 46, top + 13, 6, P3.o); line(bx - 45, top + 13, bx + 45, top + 13, 3, P3.gold[2]); for (const d of [-46, 46]) disc(bx + d, top + 13, 4, P3.gold[3]); // xà ngang
        aquila3(bx, top - 2, 1, P3.gold[3], P3.gold[1]); // đại bàng nhỏ trên đỉnh cột
        for (const d of [-30, 30]) { const sx = bx + d + Math.round(Math.sin(t / 11 + d) * 2); g.fillStyle = P3.o; g.fillRect(sx - 5, top + 17, 10, 34); g.fillStyle = '#e8dcc0'; g.fillRect(sx - 4, top + 18, 8, 32); g.fillStyle = '#8a7a5a'; for (let j = 0; j < 5; j++) g.fillRect(sx - 3, top + 28 + j * 4, 6, 1); disc(sx, top + 20, 5, '#7a1218'); disc(sx, top + 20, 3, '#c8303a'); } // hai dải giấy lời thề có dấu sáp, treo dưới xà
        if (a.inq3 > T) { const k = .35 + .25 * Math.sin(t / 6), ax = a.x, ay = GY - (a.alt || 0) - 120; g.globalAlpha = k; line(bx, top - 4, ax, ay, 3, '#ffd24a'); g.globalAlpha = k * 1.4; line(bx, top - 4, ax, ay, 1, '#fff6e0'); for (let i = 0; i < 3; i++) { const u = ((t / 30 + i / 3) % 1); disc(lerp(bx, ax, u), lerp(top - 4, ay, u), 2, '#fff6e0'); } g.globalAlpha = 1; } // Lời Thề Hoàng Kim: sợi sáng vàng nối đỉnh cờ với người
      }
      if (t % 30 < 15) ring(bx, GY + 2, 40 + (t % 30) * 3, 2, 'rgba(255,214,90,.5)'); if (t % 40 < 20) ring(bx, GY + 2, 160, 1, 'rgba(255,214,90,.25)'); g.globalAlpha = 1;
    }, () => { if (a.buff3 > T && a.hp > 0 && Math.abs(a.x - bx) < 160) { a.en = Math.min(300, a.en + .12); a.hp = Math.min(1000, a.hp + .4); } }, 1);
  }
  if (e.inq) { // Lời Thề Hoàng Kim: cột sáng vàng chiếu xuống người, rồi 8 giây hào quang vàng (tốc độ, hút máu, đốt năng lượng địch, lì đòn; không cộng sát thương)
    codex3(a, 3); a.inq3 = T + INQ3; sfx('rev'); sfx('bonkBig'); shake = 10; flash = 4; const x = a.x;
    add(30, t => { const w = 34 * Math.min(1, t / 4) * Math.max(0, 1 - t / 30); g.globalAlpha = .55; g.fillStyle = '#ffe68a'; g.fillRect(x - w | 0, 0, w * 2 | 0, GY); g.globalAlpha = .8; g.fillStyle = '#fff6e0'; g.fillRect(x - w / 3 | 0, 0, w / 1.5 | 0, GY); g.globalAlpha = 1; }, null, 1);
    add(30, t => { if (t < 11) return; for (let i = 0; i < 2; i++) ring(x, GY - 4, (t - 10) * (8 + i * 4), Math.max(1, 8 - t / 4), i ? '#fff2c0' : '#d9a636'); if (t === 11) { dust(x, GY, 10); crack(x, false); } });
  }
  if (e.aegis) { // cắm gươm xuống đất: sóng vàng đẩy lùi cả hai bên, rồi khiên vàng bọc người 5 giây
    a.shieldHP = SHD3; a.shieldT = T + 300; a.shieldBreak = 0; sfx('bonkBig'); shake = 12; flash = 5; crack(a.x, true);
    hurt(a, [32, 170, 16, 'launch', 1]);
    add(24, t => { for (let i = 0; i < 2; i++) ring(a.x, GY - 90, 30 + t * (9 - i * 3), Math.max(1, 9 - t / 3), i ? '#fff6e0' : '#ffd24a'); });
    let done = 0;
    add(300, () => { }, function (t) { // khiên vỡ thì nổ, gây sát thương quanh người
      if (done) return; if (!(a.shieldT > T)) { done = 1; return; }
      if (a.shieldBreak) { done = 1; a.shieldT = 0; a.shieldBreak = 0; flash = 6; shake = 12; sfx('pop'); BOPHIM.bung(a.x, GY - 90, 130, ['#ffe68a', '#c8882a'], 'kim', { air: 1 }); hurt(a, [50, 180, 14, 'launch', 1]); if (a === me) say('Khiên vỡ!', 50); }
    });
  }
  if (e.ult3 && a === me) startUlt3(a);
  if (e.jet) add(12, t => { for (let i = 0; i < 5; i++) disc(a.x - f * (24 + i * 14 + t * 2), GY - 8 - rnd(0, 8), Math.max(1, 8 - i - t / 3), i < 2 ? '#fff0a0' : i < 4 ? '#ffb04a' : '#c84a2a'); });
}
// biểu tượng Toà Thẩm Tra: chữ I có chân và ba vạch ngang. h: chiều cao, c: màu nét, o: màu viền
const INQ3 = 480, SHD3 = 220; // Lời Thề Hoàng Kim kéo dài 8 giây; SHD3: khiên cũ (không còn chiêu nào bật)
function inqMark(x, y, h, c, o) {
  const L = [[-.27, -.5, .54, .1], [-.27, .4, .54, .1], [-.08, -.5, .16, 1], [-.27, -.23, .54, .09], [-.27, -.045, .54, .09], [-.27, .14, .54, .09]], b = Math.max(1, h * .035);
  g.fillStyle = o; for (const [a, q, w, l] of L) g.fillRect(Math.round(x + a * h - b), Math.round(y + q * h - b), Math.round(w * h + 2 * b), Math.round(l * h + 2 * b));
  g.fillStyle = c; for (const [a, q, w, l] of L) g.fillRect(Math.round(x + a * h), Math.round(y + q * h), Math.max(1, Math.round(w * h)), Math.max(1, Math.round(l * h)));
}
// hào quang dạng 3: vòng vàng dưới chân, tàn lửa vàng bay lên
function aura3(a, front, al) {
  const t = performance.now() / 16.7, y0 = GY - (a.alt || 0);
  if (front && a.shieldT > T) { g.globalAlpha = .35 + .15 * Math.sin(t / 5); g.strokeStyle = '#ffe68a'; g.lineWidth = 3; g.beginPath(); g.ellipse(a.x, y0 - 95, 78, 112, 0, 0, 6.284); g.stroke(); g.globalAlpha = .12; g.fillStyle = '#ffd24a'; g.fill(); g.globalAlpha = 1; }
  if (front && a.holyT > T) for (let i = 0; i < 8; i++) { const u = (t * 2 + i * 13) % 90; g.globalAlpha = (1 - u / 90) * .8; disc(a.x + Math.sin(i * 2.3 + t / 9) * 44, y0 - 10 - u * 2, Math.max(2, 7 - u / 15), i % 2 ? '#4fa8ff' : '#e8f8ff'); }
  if (front && a.doc3 > T) for (let i = 0; i < 4; i++) { const an = t / 28 + i * 1.571; page3(a.x + Math.cos(an) * 56, y0 - 120 + Math.sin(an) * 22, Math.sin(t / 20 + i) * .4); }
  if (front && a.zeal3 > T) { for (let i = 0; i < 10; i++) { const u = (t * 3 + i * 11) % 60; g.globalAlpha = (1 - u / 60) * .85; disc(a.x + Math.sin(i * 1.7 + t / 6) * 34, y0 - 30 - u * 2.6, Math.max(2, 6 - u / 12), i % 2 ? '#ff5a4a' : '#ffe68a'); } g.globalAlpha = .25 + .15 * Math.sin(t / 3); g.strokeStyle = '#ff5a4a'; g.lineWidth = 3; g.beginPath(); g.ellipse(a.x, y0 - 95, 64, 104, 0, 0, 6.284); g.stroke(); g.globalAlpha = 1; }
  if (front && a.judgeN > 0 && a.judgeT > T) { const v = a === me ? dm : me; if (v) { const n = a.judgeN, yy = GY - (v.alt || 0) - 190; for (let i = 0; i < JUDGE3.need; i++) { const xx = v.x + (i - (JUDGE3.need - 1) / 2) * 14; vmark(xx, yy, 5, P3.o); vmark(xx, yy, 4, i < n ? (n === JUDGE3.need - 1 && t % 8 < 4 ? '#ffffff' : '#ffd24a') : '#4a4258'); } } }
  if (front) { g.globalAlpha = 1; let y = y0 - 205; for (const [on, k, c] of [[a.shieldT > T, a.shieldHP / SHD3, '#ffd24a'], [a.holyT > T, (a.holyT - T) / 480, '#4fa8ff'], [a.buff3 > T, (a.buff3 - T) / 360, '#7dffa0'], [a.inq3 > T, (a.inq3 - T) / INQ3, '#f0d8a0'], [a.zeal3 > T, (a.zeal3 - T) / 240, '#ff5a4a'], [a.doc3 > T, (a.doc3 - T) / DOC3, '#a8c8ff']]) if (on) { box(a.x - 30, y, 60, 4, '#2b2734'); g.fillStyle = c; g.fillRect(a.x - 30, y, Math.round(60 * clamp(k, 0, 1)), 4); g.font = '700 9px "Segoe UI",sans-serif'; g.textAlign = 'right'; g.fillText(c === '#ffd24a' ? 'KHIÊN' : c === '#4fa8ff' ? 'THÁNH CHIẾN' : c === '#ff5a4a' ? 'CUỒNG NỘ' : c === '#a8c8ff' ? 'CODEX' : c === '#f0d8a0' ? 'LỜI THỀ' : 'CỜ', a.x - 34, y + 5); g.textAlign = 'left'; y -= 10; } }
  if (!front && a.inq3 > T) { const q = t % 90; g.globalAlpha = Math.min(1, (a.inq3 - T) / 40) * (.13 + (q < 24 ? .1 * (1 - q / 24) : 0)); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(a.x, y0 - 100, 62, 118, 0, 0, 7); g.fill(); g.globalAlpha = 1; for (let i = 0; i < 8; i++) { const u = (t * 1.6 + i * 17) % 110; g.globalAlpha = (1 - u / 110) * .8; disc(a.x + Math.sin(i * 2.1 + t / 11) * 52, y0 - 10 - u * 1.8, 1 + i % 3, i % 2 ? '#ffe68a' : '#fff6e0'); } g.globalAlpha = 1; } // Lời Thề Hoàng Kim: hào quang vàng, bụi vàng bay lên
  if (!front) { for (let i = 0; i < 2; i++) { const r = (t * 1.1 + i * 60) % 120 + 30; g.strokeStyle = `rgba(110,196,255,${(1 - r / 150) * .6 * al})`; g.lineWidth = 2; g.beginPath(); g.ellipse(a.x, GY + 2, r, r * .16, 0, 0, 6.284); g.stroke(); } return; }
  for (let i = 0; i < 6; i++) { const u = (t * .8 + i * 23) % 120; g.globalAlpha = (1 - u / 120) * .7 * al; disc(a.x + Math.sin(i * 1.9 + t / 23) * 50, y0 - 20 - u * 1.4, 1 + i % 2, i % 3 ? '#6ccbff' : '#f0fbff'); }
  g.globalAlpha = 1;
}
// sân dạng 3: bình minh vàng đỏ
let BG3 = null;
function bg3() {
  if (BG3) return BG3; BG3 = document.createElement('canvas'); BG3.width = W; BG3.height = H;
  STYLE.stage(BG3, { sky: ['#1a0c08', '#2e140c', '#4a2010', '#6e3214', '#9a4e1a', '#c8782a'], sun: [610, 150, 52, '#ffe6a0'], far: '#3a1e14', near: '#1c0e0c', win: ['#ffcf5a', '#6e3a1a'], lit: .28, ground: ['#2a1c18', '#c8a050', '#4a3428'] });
  return BG3;
}

/* ---------- cảnh cải tạo: bị bắt, ghép xương, lắp giáp, thức tỉnh ---------- */
const CT = { lab: 72, armor: 150, wake: 218, show: 262, back: 304, end: 334 };
let seenCut3 = false; // từ lần thứ hai chỉ chiếu từ đoạn thức tỉnh
function transform3(free) {
  if (cut || over || ult) return;
  if (me.form === 3) { if (!free) return; reset(2); }
  if (!free) { if (me.form !== 2) return say('Chỉ người cá dạng 2 mới bị bắt đi cải tạo', 60); if (me.en < 300) return say('Cần đầy cây năng lượng', 60); me.en = 100; }
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle');
  cut = { t: seenCut3 && !free ? CT.wake : 0, k3: 1, from: me.form }; seenCut3 = true; say(''); fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 220) dm.x = clamp(me.x + 240 * me.face, 70, W - 70); $('name').textContent = 'Cải Tạo Thống Soái';
}
function cut3Step() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--;
  if (t === 12) sfx('rev');
  if (t === 40) { shake = 12; sfx('bonkBig'); }
  if (t > CT.lab && t < CT.armor && t % 9 === 0) { sfx('phut'); shake = 4; }
  if (t > CT.armor && t < CT.wake && (t - CT.armor) % 10 === 0) { sfx('bonk'); shake = 6; }
  if (t === CT.wake + 22) { flash = 6; shake = 10; sfx('pop'); }
  if (t === CT.show) { flash = 16; shake = 18; sfx('bonkBig'); me.form = 3; me.ap = 0; me.full = 0; me.hp = Math.min(1000, me.hp + 150); me.en = Math.max(me.en, 100); me.pose = { ...IDLE3 }; me.play('idle'); buttons(); }
  if (t === CT.back) { flash = 12; shake = 16; stop = 0; hurt(me, [40, 800, 20, 'launch', 1]); fire3(me, { stomp: 1 }, dm, me.face, o => me.x + o * me.face, o => GY + o); say('Vì Hoàng Đế V!', 100); $('name').textContent = ''; }
  if (t >= CT.end) cut = null;
}
function console3(lines, u, t) { // màn hình xưởng: chữ xanh, thanh tiến độ
  box(24, 70, 330, 26 + lines.length * 18, 'rgba(4,20,14,.85)', '#0e2a6e');
  g.font = '700 13px Consolas, "Courier New", monospace'; g.fillStyle = '#7dc4ff';
  lines.forEach((s, i) => g.fillText(s, 34, 88 + i * 18));
  const y = 82 + lines.length * 18; box(34, y, 300, 8, '#0b1a2e', '#0e2a6e'); g.fillStyle = t % 10 < 5 ? '#7dc4ff' : '#c8e4ff'; g.fillRect(34, y, Math.round(300 * clamp(u, 0, 1)), 8);
}
function lab(t) { // xưởng cải tạo: tường thép, bể gen xanh, đèn đỏ
  g.fillStyle = '#0a0e12'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 64) { g.fillStyle = x % 128 ? '#121920' : '#161f28'; g.fillRect(x, 0, 62, 372); g.fillStyle = '#1f2a35'; g.fillRect(x, 40, 62, 3); g.fillRect(x, 300, 62, 3); }
  for (const tx of [70, 730]) { box(tx - 34, 120, 68, 252, 'rgba(40,150,110,.35)', '#2a3a44'); for (let i = 0; i < 6; i++) { const y = 360 - ((t * 2 + i * 43) % 230); disc(tx + Math.sin(i * 2 + t / 9) * 18, y, 3 + i % 3, 'rgba(168,240,204,.7)'); } g.fillStyle = '#2a3a44'; g.fillRect(tx - 40, 110, 80, 12); g.fillRect(tx - 40, 368, 80, 12); }
  g.fillStyle = '#05080b'; g.fillRect(0, 372, W, 78); g.fillStyle = '#0e2a6e'; g.fillRect(0, 372, W, 3);
  box(338, 70, 124, 304, '#232a33', '#0a0e12'); g.fillStyle = '#2e3742'; g.fillRect(338, 70, 124, 8);
  if (t % 24 < 4) { g.fillStyle = 'rgba(200,40,40,.16)'; g.fillRect(0, 0, W, H); }
  g.fillStyle = t % 24 < 12 ? '#c83030' : '#4a1010'; disc(400, 30, 8, g.fillStyle);
}
function robotArm(x0, y0, tx, ty, t, i) { // tay máy có mũi khoan, toé lửa
  const mx = lerp(x0, tx, .5) + Math.sin(t / 7 + i) * 20, my = lerp(y0, ty, .5) - 60;
  for (const [w, c] of [[14, '#0a0e12'], [10, '#56566e']]) { line(x0, y0, mx, my, w, c); line(mx, my, tx, ty, w - 2, c); }
  disc(mx, my, 9, '#33334a'); disc(tx, ty, 7, '#d9a636');
  if ((t + i * 5) % 8 < 4) for (let j = 0; j < 6; j++) { const a = rnd(0, 6.28), r = rnd(8, 26); line(tx, ty, tx + Math.cos(a) * r, ty + Math.sin(a) * r, 2, j % 2 ? '#ffe68a' : '#ffffff'); }
}
const STRAP = { ...IDLE, head: 14, torso: 4, aF: 40, fF: 60, aB: -40, fB: -20, tL: -12, kL: 0, tR: 14, kR: 4 };
function cut3Draw() {
  const t = cut.t; if (t >= CT.back) return;
  const f = me.face, fr = cut.from;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (t < CT.lab) { // 1. đang đi êm thì bị gắp đi
    g.drawImage(fr === 2 ? bgc2 : bgc, 0, 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
    const caught = t >= 40, lift = ease(clamp((t - 46) / 24, 0, 1)), x = 400, y = 410 - lift * 220, k = 1.5;
    g.filter = 'brightness(.25) saturate(.3)'; vehicle('car', lerp(1000, 610, ease(clamp((t - 6) / 20, 0, 1))), 412, -1, 0, 2); g.filter = 'none';
    const base = fr === 2 ? LURK : IDLE, scared = caught ? { aF: 150, fF: 170, aB: 140, fB: 170, head: -12, shout: fr === 1 } : {};
    stamp({ ...base, ...scared }, fr, x + (caught ? rnd(-3, 3) : 0), y, f, k);
    const cy = caught ? y - 300 : lerp(-120, 110, ease(clamp((t - 18) / 22, 0, 1)));
    line(x, 0, x, cy - 20, 6, '#0a0e12'); line(x, 0, x, cy - 20, 3, '#56566e'); box(x - 26, cy - 28, 52, 22, '#33334a', '#0a0e12'); disc(x, cy - 17, 4, t % 10 < 5 ? '#ff4a3a' : '#5a1010');
    for (const s of [-1, 0, 1]) { line(x + s * 18, cy - 8, x + s * 44, cy + 26, 6, '#0a0e12'); line(x + s * 18, cy - 8, x + s * 44, cy + 26, 3, '#7a7a90'); }
    if (caught) { g.strokeStyle = 'rgba(160,170,190,.8)'; g.lineWidth = 2; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(x + i * 18, cy + 10); g.lineTo(x + i * 14, y + 6); g.stroke(); } for (let j = 0; j < 9; j++) { const yy = lerp(cy + 20, y, j / 8), w = lerp(90, 76, j / 8); g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.stroke(); } }
    bars(clamp(t / 12, 0, 1));
    if (caught) { g.fillStyle = '#8a1010'; g.fillRect(0, 56, W, 26); cineText('⚠ ĐÃ BẮT GIỮ MẪU VẬT: DIỆP THÁC', 400, 76, 18, t % 8 < 4 ? '#ffe68a' : '#ffffff'); }
    cineText(t < 30 ? 'Tối nay đi êm ghê ha…' : t < 46 ? 'Hả…?' : 'Ê! THẢ TUI RA!!!', 400 + (t >= 46 ? rnd(-3, 3) : 0), 422, t >= 46 ? 26 : 20, t >= 46 ? '#ff8a6a' : '#eaf6ff', clamp((t - 4) / 8, 0, 1));
  } else if (t < CT.armor) { // 2. xưởng cải tạo: ghép xương, tiêm gen
    lab(t); const u = (t - CT.lab) / (CT.armor - CT.lab), j = u * 3;
    stamp(STRAP, 2, 400 + rnd(-j, j), 360, 1, 1.45);
    for (const yy of [150, 240, 330]) { box(344, yy, 112, 8, P3.gold[1], '#0a0e12'); }
    for (const [x0, ty, i] of [[0, 160, 0], [W, 200, 1], [0, 280, 2], [W, 120, 3]]) robotArm(x0, 20 + i * 40, 400 + (x0 ? 26 : -26), ty + Math.sin(t / 6 + i) * 10, t, i);
    for (const tx of [70, 730]) { g.strokeStyle = 'rgba(88,199,154,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, 140); g.quadraticCurveTo((tx + 400) / 2, 60 + Math.sin(t / 8) * 20, 400 + (tx < 400 ? -10 : 10), 190); g.stroke(); }
    console3(['CHƯƠNG TRÌNH: THỐNG SOÁI CHỮ V', 'GIAI ĐOẠN 1/2: GHÉP XƯƠNG, TIÊM GEN', `TIẾN ĐỘ: ${Math.round(u * 55)}%`], u * .55, t);
    g.strokeStyle = '#ff4a3a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 160; i++) { const q = (i + t * 3) % 60; g.lineTo(600 + i, 100 - (q < 4 ? q * 8 : q < 8 ? (8 - q) * 8 - 10 : 0)); } g.stroke();
    bars(1); cineText(t < 110 ? 'Đau… đau quá…!' : 'Đừng mà… tui chỉ là sinh viên thôi…!', 400 + rnd(-2, 2), 422, 20, '#ffffff');
  } else if (t < CT.wake) { // 3. lắp giáp: từng mảnh gắn lên, người to dần
    lab(t); const u = (t - CT.armor) / (CT.wake - CT.armor), B = ease(clamp(u * 1.08, 0, 1));
    g.globalAlpha = clamp(1 - B * 1.5, 0, 1); stamp(STRAP, 2, 400, 360, 1, 1.45); g.globalAlpha = 1;
    stamp({ ...IDLE3, head: lerp(14, 4, B), aF: 30, fF: 70, aB: -30, fB: -10, bl: 150, build: B }, 3, 400, 366, 1, lerp(.95, 1.08, B));
    if ((t - CT.armor) % 10 < 3) { const y = 360 - [40, 110, 170, 200, 230, 210, 260][Math.min(6, (t - CT.armor) / 10 | 0)] * 1.1; for (let i = 0; i < 12; i++) { const a = i * .52, r = rnd(20, 60); line(400, y, 400 + Math.cos(a) * r, y + Math.sin(a) * r, 3, i % 2 ? '#ffe68a' : '#ffffff'); } disc(400, y, 10, '#fff6e0'); }
    for (const [x0, i] of [[0, 0], [W, 1]]) robotArm(x0, 40 + i * 60, 400 + (x0 ? 40 : -40), 220 + Math.sin(t / 5 + i) * 60, t, i);
    const parts = ['Ủng giáp kiểu dép ✔', 'Giáp ngực lá ✔', 'Súng Điện Chữ V ✔', 'Vai chữ V ✔', 'Áo choàng ✔', 'Trường Đao Nemesis ✔'];
    console3(['GIAI ĐOẠN 2/2: LẮP GIÁP', ...parts.slice(0, Math.min(6, Math.floor(B * 6.4)))], .55 + B * .45, t);
    bars(1); cineText('Cái gì… đang gắn vô người tui vậy…?', 400, 422, 20, '#eaf6ff');
  } else if (t < CT.show) { // 4. thức tỉnh: cận mặt, mắt sáng lên
    const q = t - CT.wake, lit = q > 22 ? 1 : q > 16 ? (q % 2) : 0;
    g.fillStyle = lit ? '#0f1a16' : '#020403'; g.fillRect(0, 0, W, H);
    if (lit) rays(400, 200, 'rgba(88,199,154,.25)', t, 160);
    const k = 3.1, hy = 250, footY = hy + 152 * S3 * k;
    if (q === 33) { shake = 12; sfx('bonkBig'); } // gương mặt dạng 1 hiện lại, mắt loé sáng, sét tâm linh chạy khắp giáp
    stamp({ ...IDLE3, head: 0, torso: 0, eyes: clamp((q - 6) / 8, 0, 1), aF: 22, fF: 90, bl: 150 }, 3, 400 + 6 * S3 * k * f, footY, f, k);
    if (!lit) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, W, H); }
    bars(1);
    console3(['HỆ THỐNG: THỐNG SOÁI ĐÃ SẴN SÀNG'], 1, t);
    cineText(q < 22 ? '…Tui… là ai…?' : q < 34 ? 'Tui là DIỆP THÁC.' : 'Tui chiến đấu… vì Hoàng Đế V.', 400, 422, q < 22 ? 20 : 26, q < 22 ? '#eaf6ff' : '#ffe68a');
  } else { // 5. ra mắt
    const q = t - CT.show; g.drawImage(bg3(), 0, 0); rays(400, 200, 'rgba(255,214,90,.28)', t, 220);
    const x = me.x < 400 ? 250 : 550, k = lerp(1.25, 1.02, ease(clamp(q / 14, 0, 1)));
    for (let i = 0; i < 3; i++) { const r = ((q * 5 + i * 46) % 140) + 40; g.strokeStyle = `rgba(255,214,90,${1 - r / 180})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 404, r, r * .18, 0, 0, 6.284); g.stroke(); }
    stamp({ ...IDLE3, aF: 140, fF: 150, bl: 178, head: -6, glow3: 1, flow: .6 }, 3, x, 410, f, k);
    for (let i = 0; i < 30; i++) { const u2 = (q * 4 + i * 17) % 300; disc(x + Math.sin(i * 1.7 + q / 9) * 160, 410 - u2, 1 + i % 3, i % 3 ? '#ffd24a' : '#fff0a0'); }
    const u = ease(clamp((q - 6) / 10, 0, 1)), px = lerp(x < 400 ? 900 : -440, x < 400 ? 424 : 22, u);
    box(px, 292, 360, 92, '#1c0e0a', '#d9a636'); g.fillStyle = '#d9a636'; g.fillRect(px, 292, 8, 92);
    cineText('DIỆP THÁC', px + 28, 320, 17, '#ffe68a', 1, 'left'); cineText('THỐNG SOÁI CHỮ V', px + 28, 354, 28, '#ffffff', 1, 'left'); cineText('[ GIÁP: ĐÃ KHOÁ · VÌ HOÀNG ĐẾ V ]', px + 28, 375, 13, '#7dc4ff', 1, 'left');
    bars(clamp((CT.back - t) / 8, 0, 1));
  }
  g.restore();
}

/* ---------- tuyệt kỹ dạng 3: VÌ BÁC VƯỢNG ----------
   1. Cận cảnh: Thác quỳ một gối trong thánh đường, cúi đầu, hai tay chống chuôi gươm cắm trước mặt (dáng của Guilliman).
   2. Cột sáng từ trời giáng xuống, kính màu vỡ tung, máy quay giật lùi: Hoàng Đế V hiện ra, khổng lồ, hào quang xoay.
   3. Thác đứng dậy nhận ánh sáng, xả Súng Điện; bàn tay ánh sáng của Hoàng Đế tóm địch giữ trên không.
   4. Hai cha con cùng giơ gươm, trời tối sầm, sét nối hai thanh gươm; Hoàng Đế chém xuống, màn hình bị xẻ đôi.
   Mạch truyện (lấy ý cảnh đấu kinh điển kiểu Heresy): giao chiến bằng gươm thép trơn, Thác bị kiếm địch đâm xuyên rồi quỳ gục,
   tim đập chậm, Ngai Vàng hiện về, Thác thức tỉnh: đội mũ Grey Knight, giáp hoá thép xám Grey Knight; Hoàng Đế tóm địch, chém liên hoàn, nhát cuối, địch gục.
   Tổng sát thương 348 như các tuyệt kỹ khác. Xong cảnh: hồi 100 máu và Thánh Chiến 6 giây. */
const UT3 = { rush: 10, cut1: 30, cut2: 52, stab: 74, pull: 110, kneel: 128, come: 196, wake: 262, stand: 276, grab: 294, slash: 326, raise: 402, boom: 430, end: 506 };
const CUTS3 = 5, CUT3 = 20, GRAB3 = 30, FINAL3 = 348 - 2 * 18 - CUTS3 * CUT3 - GRAB3; // tổng 348 như các tuyệt kỹ khác
const BEATS3 = [146, 168, 190]; // nhịp tim lúc quỳ
const KNEEL3 = { torso: 6, head: 26, tL: -5, kL: -95, tR: 88, kR: 0, aF: 60, fF: 170, aB: 24, fB: 40, bl: -4, noGun: 1, flow: .1 };
function startUlt3(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { k3: 1, t: 0, a, f, again: !!me.silver3, halo0: !!me.halo3, lift: 0, shards: [], ghosts: [], x0: me.x, ex: 0, motes: Array.from({ length: 26 }, (_, i) => [rnd(-40, 40), rnd(0, 260), rnd(.3, .9), i]) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Vì Bác Vượng';
  me.alt = me.vy = 0; me.face = f; dm.face = -f;
  dm.x = clamp(dm.x, 260, W - 260); me.x = clamp(me.x, 90, W - 90); if (Math.abs(dm.x - me.x) < 200) me.x = clamp(dm.x - f * 240, 90, W - 90);
  if (dm.hp > 0) dm.play('hit');
}
function ult3Step() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over, hit = (dmg, kb, kind) => hurt(u.a, [dmg, 900, kb, kind, 1], 'ult');
  const X = o => me.x + o * me.face, Y = o => GY + o, near = clamp(dm.x - f * 110, 80, W - 80);
  if (t >= UT3.rush && t < UT3.cut1) me.x = lerp(u.x0, near, ease((t - UT3.rush) / (UT3.cut1 - UT3.rush)));
  if (t === UT3.pull) u.xs = me.x;
  if (t >= UT3.pull && t < UT3.kneel) me.x = lerp(u.xs, clamp(u.xs - f * 70, 80, W - 80), ease((t - UT3.pull) / (UT3.kneel - UT3.pull)));
  if (t >= UT3.slash && t < UT3.raise && (t - UT3.slash) % 15 === 0 && t < UT3.slash + CUTS3 * 15) { const side = ((t - UT3.slash) / 15) % 2 ? 1 : -1; u.ghosts.push([me.x, t]); me.x = clamp(dm.x + side * f * 96, 80, W - 80); me.face = dm.x > me.x ? 1 : -1; }
  if (t === UT3.raise) { u.ghosts.push([me.x, t]); me.x = clamp(dm.x - f * 120, 80, W - 80); me.face = f; }
  const cold = t < UT3.wake, SL = (t - UT3.slash) % 15 < 6;
  me.pose = t < UT3.rush ? { ...IDLE3, cold }
    : t < UT3.cut1 ? { ...IDLE3, torso: 22, tL: -40, kL: -60, tR: 50, kR: 10, aF: 150, fF: 172, bl: 200, flow: 1, cold }
      : t < UT3.stab ? (t < UT3.cut2 ? { ...IDLE3, torso: 14, aF: 84, fF: 62, bl: 40, cold } : { ...IDLE3, torso: -6, aF: 140, fF: 152, bl: 168, cold })
        : t < UT3.pull ? { ...IDLE3, torso: -12, head: 22, aF: 22, fF: 30, bl: 12, aB: 10, fB: 20, tL: -14, kL: -6, tR: 20, kR: 10, flow: .2, cold }
          : t < UT3.kneel ? { ...IDLE3, torso: 14, head: 30, aF: 30, fF: 40, bl: 20, aB: 20, fB: 30, ...CROUCH, cold }
            : t < UT3.stand ? { ...IDLE3, ...KNEEL3, cold, glow3: t >= UT3.wake ? 1 : 0, visor: u.again ? 1 : ease(clamp((t - UT3.wake - 10) / 14, 0, 1)), halo: u.halo0 ? 1 : ease(clamp((t - UT3.wake - 6) / 18, 0, 1)), eyes: t > UT3.come + 24 ? Math.min(1, (t - UT3.come - 24) / 30) : 0, head: t >= UT3.wake ? -6 : 26 }
              : t < UT3.slash ? { ...IDLE3, eyes: 1, head: -8, flow: .6, glow3: 1 }
                : t < UT3.raise ? (SL ? { ...IDLE3, torso: 16, aF: 84, fF: 62, bl: 40, glow3: 1, eyes: 1, flow: 1 } : { ...IDLE3, torso: -8, aF: 140, fF: 152, bl: 168, glow3: 1, eyes: 1, flow: 1 })
                  : t < UT3.boom ? { ...IDLE3, ...RAISE, eyes: 1, head: -10, flow: .9 }
                    : t < UT3.boom + 30 ? { ...IDLE3, torso: 30, ...CROUCH, aF: 72, fF: 20, bl: 0, glow3: 1, eyes: 1, flow: 1 }
                      : { ...IDLE3, torso: -2, head: 4, aF: 30, fF: 12, bl: 0, glow3: 1, eyes: .6, flow: .4 };
  // 1. giao chiến bằng gươm thép trơn
  if (t === UT3.cut1) { hit(18, 2, 'soft'); fire3(me, { slash: [70, -130, 110, -70, 60] }, dm, me.face, X, Y); shake = 6; }
  if (t === UT3.cut2) { hit(18, 2, 'soft'); fire3(me, { slash: [60, -130, 110, -80, 60] }, dm, me.face, X, Y); shake = 6; }
  if (t === UT3.cut2 + 12 && alive) dm.play('idle');
  // 2. Thác bị kiếm của địch đâm xuyên
  if (t === UT3.stab) { shake = 20; flash = 3; sfx('bonkBig'); sfx('pop'); sparks(me.x, GY - 125, '#ff5a4a', 20); }
  if (t === UT3.pull) { shake = 10; sfx('bonk'); sparks(me.x, GY - 125, '#ff5a4a', 12); }
  for (const b of BEATS3) if (t === b) { shake = 4; sfx('bonk'); }
  // 3. Ngai Vàng hiện về
  if (t === UT3.come) { u.ex = clamp(me.x - f * 120, 150, W - 150); flash = 14; shake = 26; sfx('bonkBig'); sfx('pop');
    for (const wx of [80, 240, 560, 720]) for (let i = 0; i < 16; i++) u.shards.push({ x: wx + rnd(-30, 30), y: rnd(60, 290), vx: rnd(-5, 5) + (wx < 400 ? -2 : 2), vy: rnd(-6, 1), c: ['#7a1a22', '#d9a636', '#1e3a6b', '#1d4fae', '#ffe68a'][i % 5], s: rnd(3, 8) | 0 }); }
  for (const q of u.shards) { q.x += q.vx; q.y += q.vy; q.vy += .35; if (q.y > GY) { q.y = GY; q.vy *= -.25; q.vx *= .6; } }
  // 4. thức tỉnh: đội mũ Grey Knight, giáp xanh hoá thép xám Grey Knight
  if (t === UT3.wake) { flash = 18; shake = 24; sfx('bonkBig'); sfx('pop'); if (u.again) me.halo3 = 1; /* giáp đã xám sẵn: thêm vòng halo sau đầu, giữ tới hết hiệp */ me.silver3 = 1; me.seals3 = 3; fire3(me, { flame: 1 }, dm, me.face, X, Y); }
  if (t === UT3.wake + 24 && !u.again) { shake = 12; sfx('bonk'); sparks(me.x, GY - 150, '#bfe6ff', 14); } // mũ Grey Knight sập xuống khoá vào cổ giáp
  if (t === UT3.stand) { shake = 10; sfx('bonkBig'); }
  // 5. bàn tay Hoàng Đế tóm địch, chém liên hoàn
  if (t === UT3.grab + 14) { shake = 16; flash = 4; sfx('bonkBig'); hit(GRAB3, 0, 'soft'); }
  if (t > UT3.grab + 10 && t < UT3.boom) u.lift = Math.min(120, u.lift + 6); else if (t >= UT3.boom) u.lift = Math.max(0, u.lift - 24);
  for (let i = 0; i < CUTS3; i++) if (t === UT3.slash + 2 + i * 15) { hit(CUT3, 0, 'soft'); fire3(me, { slash: [70, -120, 130, -80, 70], flame: 1 }, dm, me.face, X, Y); shake = 9; sfx('bonk'); }
  if (t > UT3.raise && t < UT3.boom && t % 6 === 0) { shake = 5 + (t - UT3.raise) / 5 | 0; sfx('bonk'); }
  // 6. nhát chém cuối, địch gục
  if (t === UT3.boom) { flash = 20; shake = 40; sfx('bonkBig'); sfx('pop'); dm.an = 'idle'; dm.alt = 0; hit(FINAL3, 26, 'launch'); crack(dm.x, true); crack(dm.x - 90, false); crack(dm.x + 90, false); debris(dm.x, GY - 6, 16, '#6b4a30'); stop = 0; }
  dm.alt = t < UT3.boom ? u.lift : 0;
  if (t < UT3.cut2 + 12 && alive && dm.hp > 0 && dm.an !== 'hit') dm.play('hit');
  if (t >= UT3.grab && t < UT3.boom && alive && dm.hp > 0 && dm.an !== 'hit') dm.play('hit');
  if (shake) shake--; if (flash) flash--; dm.step();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT3.end) { ult = null; dm.alt = 0; punch(0, 1, 400, 225); me.face = dm.x > me.x ? 1 : -1; me.play('idle'); me.hp = Math.min(1000, me.hp + 100); me.holyT = T + 360; }
}
// chữ đập vào màn hình: dải đen chéo viền vàng, chữ phóng từ to xuống, có bóng nhoè
function slam3(text, sub, q, y, size, col, life) {
  if (q < 0 || q > life) return; const k = ease(Math.min(1, q / 6)), o = Math.max(0, (q - life + 8) / 8), al = 1 - o, sc = lerp(2.4, 1, k);
  g.save(); g.globalAlpha = al; g.translate(400, y); g.rotate(-.05);
  const w = 860 * Math.min(1, q / 5), h = size * 1.25 + (sub ? 22 : 0);
  g.fillStyle = 'rgba(4,6,12,.86)'; g.fillRect(-w / 2, -h / 2 - 6, w, h + 12);
  g.fillStyle = P3.gold[2]; g.fillRect(-w / 2, -h / 2 - 10, w, 4); g.fillRect(-w / 2, h / 2 + 6, w, 4);
  g.fillStyle = 'rgba(255,246,200,.35)'; const sx = ((q * 40) % 1100) - 550; g.beginPath(); g.moveTo(sx, -h / 2 - 6); g.lineTo(sx + 60, -h / 2 - 6); g.lineTo(sx + 20, h / 2 + 6); g.lineTo(sx - 40, h / 2 + 6); g.closePath(); g.fill();
  for (const sd of [-1, 1]) vmark(sd * 340, sub ? -10 : 0, 14, P3.gold[3]);
  g.scale(sc, sc);
  if (k < 1) for (let i = 1; i <= 3; i++) cineText(text, 0, (sub ? -4 : 8) + i * 4, size, 'rgba(255,214,90,.25)', al * .6);
  cineText(text, 0, sub ? -4 : 8 + size * .3, size, col, al);
  if (sub) cineText(sub, 0, size * .55 + 8, 14, '#7dc4ff', al);
  g.restore(); g.globalAlpha = 1;
}
// câu thoại phụ đề: khung vàng hai đầu
function line3(text, col, al) { if (al <= 0) return; g.globalAlpha = al; const w = Math.min(760, text.length * 12 + 60); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(400 - w / 2, H - 78, w, 34); g.fillStyle = P3.gold[2]; g.fillRect(400 - w / 2, H - 78, 4, 34); g.fillRect(400 + w / 2 - 4, H - 78, 4, 34); g.globalAlpha = 1; cineText(text, 400, H - 54, 20, col, al); }
let ZC3 = null;
function zoom3(z, cx, cy) { // phóng vùng quanh (cx, cy) lên cả màn hình, như máy quay áp sát
  if (z <= 1.01) return; if (!ZC3) { ZC3 = document.createElement('canvas'); ZC3.width = W; ZC3.height = H; }
  const q = ZC3.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.drawImage(main.canvas, 0, 0);
  const sw = W / z, sh = H / z, sx = clamp(cx - sw / 2, 0, W - sw), sy = clamp(cy - sh * .55, 0, H - sh);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(ZC3, sx, sy, sw, sh, 0, 0, W, H); g.restore();
}
function split3(x, y, q) { // nhát chém xẻ đôi màn hình theo đường chéo qua (x, y)
  if (!ZC3) { ZC3 = document.createElement('canvas'); ZC3.width = W; ZC3.height = H; }
  const c = ZC3.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(main.canvas, 0, 0);
  const off = Math.max(0, 10 - q) * 1.4, ax = x - 500, ay = y + 260, bx = x + 500, by = y - 260;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(-100, -100); g.lineTo(-100, H + 100); g.closePath(); g.clip(); g.drawImage(ZC3, -off, -off * .5); g.restore();
  g.save(); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(W + 100, -100); g.lineTo(W + 100, H + 100); g.closePath(); g.clip(); g.drawImage(ZC3, off, off * .5); g.restore();
  line(ax, ay, bx, by, Math.max(1, 12 - q), '#fff6e0'); line(ax, ay, bx, by, Math.max(1, 4 - q / 3), '#ffffff');
  g.restore();
}
// thánh đường gô-tích: cửa kính màu vòm nhọn hình chữ V, cột đá, ngai vàng mờ phía sau, nến dưới sàn
function cathedral(t) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#07050c'); gr.addColorStop(.7, '#1a0e16'); gr.addColorStop(1, '#2a1610');
  g.fillStyle = gr; g.fillRect(-60, -60, W + 120, H + 120);
  const pane = ['#7a1a22', '#d9a636', '#1e3a6b', '#1d4fae', '#a8321f'];
  for (let i = 0; i < 5; i++) {
    const cx = 80 + i * 160; if (cx > 300 && cx < 500) continue;
    const arch = () => { g.beginPath(); g.moveTo(cx - 34, 300); g.lineTo(cx - 34, 112); g.quadraticCurveTo(cx - 34, 62, cx, 48); g.quadraticCurveTo(cx + 34, 62, cx + 34, 112); g.lineTo(cx + 34, 300); g.closePath(); };
    g.fillStyle = '#2a1c24'; arch(); g.fill(); g.save(); arch(); g.clip();
    for (let y = 48; y < 300; y += 14) for (let x = cx - 34; x < cx + 34; x += 12) { g.globalAlpha = .55 + .25 * Math.sin(t / 20 + x * .3 + y * .2); g.fillStyle = pane[(Math.abs(x * 7 + y * 3) / 12 | 0) % 5]; g.fillRect(x + 1, y + 1, 10, 12); }
    g.globalAlpha = 1; g.restore(); vmark(cx, 170, 18, '#ffe68a'); disc(cx, 92, 10, '#ffe68a'); disc(cx, 92, 6, '#7a1a22');
    g.globalAlpha = .07; g.fillStyle = '#ffe6a0'; g.beginPath(); g.moveTo(cx - 34, 120); g.lineTo(cx + 34, 120); g.lineTo(cx + 120, GY); g.lineTo(cx + 20, GY); g.closePath(); g.fill(); g.globalAlpha = 1;
  }
  for (let i = 0; i < 6; i++) { const x = i * 160; box(x - 14, 20, 28, GY - 20, '#1c1218'); g.fillStyle = '#34242c'; g.fillRect(x - 14, 20, 4, GY - 20); box(x - 20, GY - 30, 40, 30, '#241820'); }
  g.fillStyle = '#140c10'; g.fillRect(-60, GY, W + 120, H);
  for (let x = 0; x < W; x += 40) { g.fillStyle = (x / 40) % 2 ? '#1e1418' : '#18101a'; g.fillRect(x, GY, 40, H - GY); }
  for (let i = 0; i < 12; i++) { const x = 30 + i * 68; box(x, GY - 14, 4, 14, '#e8dcc0'); disc(x + 2, GY - 18 + Math.sin(t / 3 + i) * 1.5, 3, '#ffcf5a'); disc(x + 2, GY - 17, 1.5, '#fff6e0'); }
}
// HOÀNG ĐẾ V: người khổng lồ bằng ánh sáng vàng sau lưng Thác. Từ sau ra trước: quầng sáng, tia thánh, đôi cánh ánh sáng,
// vầng hào quang hai vòng có vạch chữ xoay, áo choàng đỏ thẫm, chân giáp và vạt áo, thân giáp chữ V có cánh, vai giáp ba lớp,
// tay giáp, gươm lửa khổng lồ, cổ áo cao, tóc đen dài, mặt sáng, mắt trắng có vệt sáng, vòng nguyệt quế. spin: lúc mới hiện, hào quang quay nhanh.
function emperorV(x, t, al, swordUp, handOut, spin = 0, face = 1) {
  if (al <= 0) return; g.save(); g.globalAlpha = al;
  const G = P3.gold, CR = ['#3a060c', '#5a0e16', '#7a1a22', '#9a2a2a'], bob = Math.round(Math.sin(t / 30) * 3);
  g.translate(x, GY); g.scale(1.12 * face, 1.12); g.translate(-x, -GY + bob); // phía +x là phía địch
  const hy = 64, A = (a, r0, r1, w, c) => line(x + Math.cos(a) * r0, hy + Math.sin(a) * r0, x + Math.cos(a) * r1, hy + Math.sin(a) * r1, w, c);
  { const gr = g.createRadialGradient(x, 170, 20, x, 170, 380); gr.addColorStop(0, 'rgba(255,236,170,.6)'); gr.addColorStop(.45, 'rgba(255,200,90,.22)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(x - 400, -80, 800, GY + 80); }
  for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * .19 + Math.sin(t / 40 + i) * .03; g.globalAlpha = al * .13; g.fillStyle = '#fff0b0'; g.beginPath(); g.moveTo(x, 160); g.lineTo(x + Math.cos(a - .05) * 760, 160 + Math.sin(a - .05) * 760); g.lineTo(x + Math.cos(a + .05) * 760, 160 + Math.sin(a + .05) * 760); g.closePath(); g.fill(); }
  // đôi cánh ánh sáng: bốn lớp lông vũ, lớp sau dài và mờ, lớp trước ngắn và rực
  const flap = Math.sin(t / 26) * 3;
  for (let row = 0; row < 4; row++) for (const sd of [-1, 1]) for (let i = 0; i < 10; i++) {
    const a = (-22 + i * 11 + row * 2 + flap) * R, L = 150 + i * 17 - row * 34, bx = x + sd * 64, by = 150 + row * 8;
    const tx = bx + sd * Math.cos(a) * L, ty = by - Math.sin(a) * L; // a > 0: chĩa lên, a < 0: rủ xuống
    g.globalAlpha = al * [.3, .45, .62, .85][row]; line(bx, by, tx, ty, 15 - row * 2, ['#fff6d0', '#ffe68a', '#ffd24a', '#d9a636'][row]);
    if (row === 3) { g.globalAlpha = al * .9; line(bx, by, tx, ty, 3, '#fff6e0'); }
  }
  g.globalAlpha = al;
  // vầng hào quang
  const sp = t / 120 + spin * spin * 6;
  for (let i = 0; i < 36; i++) A(i * 10 * R + sp, 60, 60 + (i % 2 ? 54 : 104), i % 2 ? 2 : 5, i % 2 ? '#fff6c8' : '#ffd24a');
  ring(x, hy, 58, 6, '#fff6c8'); ring(x, hy, 66, 2, '#ffd24a'); ring(x, hy, 82, 3, '#ffe68a'); ring(x, hy, 172, 1, 'rgba(255,230,150,.5)');
  for (let i = 0; i < 16; i++) { const a = i * 22.5 * R - sp * 1.6; box(x + Math.cos(a) * 74 - 3, hy + Math.sin(a) * 74 - 3, 6, 6, i % 4 ? '#fff6c8' : '#7a1a22'); }
  // áo choàng đỏ thẫm
  const wv = Math.sin(t / 20) * 8;
  g.fillStyle = CR[0]; g.beginPath(); g.moveTo(x - 118, 112); g.lineTo(x + 118, 112); g.lineTo(x + 196 + wv, GY + 20); g.lineTo(x - 196 - wv, GY + 20); g.closePath(); g.fill();
  g.fillStyle = CR[1]; g.beginPath(); g.moveTo(x - 108, 116); g.lineTo(x + 108, 116); g.lineTo(x + 180 + wv, GY + 20); g.lineTo(x - 180 - wv, GY + 20); g.closePath(); g.fill();
  for (let i = -3; i <= 3; i++) line(x + i * 26, 130, x + i * 50 + wv * (i / 3), GY + 10, 4, CR[0]);
  g.fillStyle = G[2]; g.fillRect(x - 190, GY - 2, 380, 5);
  // chân giáp và vạt áo đỏ giữa hai chân
  for (const sd of [-1, 1]) { box(x + sd * 36 - 22, 328, 44, GY - 328, G[1]); g.fillStyle = G[2]; g.fillRect(x + sd * 36 - 22, 328, 10, GY - 328); disc(x + sd * 36, 362, 18, G[2]); disc(x + sd * 36, 362, 9, CR[2]); g.fillStyle = '#3a2608'; for (let y = 384; y < GY; y += 9) g.fillRect(x + sd * 36 - 22, y, 44, 2); }
  g.fillStyle = CR[2]; g.beginPath(); g.moveTo(x - 24, 250); g.lineTo(x + 24, 250); g.lineTo(x + 30, GY); g.lineTo(x - 30, GY); g.closePath(); g.fill();
  g.fillStyle = G[2]; g.fillRect(x - 30, GY - 6, 60, 6); g.fillRect(x - 26, 250, 3, GY - 250); g.fillRect(x + 23, 250, 3, GY - 250); vmark(x, 300, 14, G[3]);
  // thân giáp
  const torso = (o, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 84 - o, 106 - o); g.lineTo(x + 84 + o, 106 - o); g.lineTo(x + 62 + o, 236); g.lineTo(x + 46 + o, 262 + o); g.lineTo(x - 46 - o, 262 + o); g.lineTo(x - 62 - o, 236); g.closePath(); g.fill(); };
  torso(4, '#2a1a04'); torso(0, G[1]); g.fillStyle = G[2]; g.fillRect(x - 54, 116, 108, 100); g.fillStyle = G[0]; g.fillRect(x - 2, 116, 4, 108);
  g.fillStyle = G[0]; for (let i = 0; i < 3; i++) { g.fillRect(x - 44, 214 + i * 14, 40, 3); g.fillRect(x + 4, 214 + i * 14, 40, 3); }
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) line(x + sd * 14, 150 + i * 6, x + sd * (54 - i * 6), 128 + i * 12, 4, i % 2 ? G[3] : '#fff6c8'); // cánh xoè hai bên chữ V
  vmark(x, 170, 30, '#fff6c8'); disc(x, 136, 11, CR[2]); disc(x, 136, 6, '#ffe68a'); ring(x, 136, 13, 2, '#fff6c8');
  box(x - 64, 262, 128, 18, G[0]); disc(x, 271, 13, CR[2]); disc(x, 271, 7, '#ffe68a'); for (const sd of [-1, 1]) disc(x + sd * 40, 271, 5, '#7dc4ff');
  // vai giáp ba lớp
  for (const sd of [-1, 1]) { const px = x + sd * 98; disc(px, 116, 54, '#2a1a04'); disc(px, 116, 51, G[0]); disc(px, 112, 44, G[1]); disc(px + sd * -4, 104, 33, G[2]); disc(px + sd * -8, 96, 16, G[3]); ring(px, 116, 51, 4, '#fff6c8'); ring(px, 112, 40, 2, G[3]); disc(px, 132, 8, CR[2]); disc(px, 132, 4, '#ffe68a'); }
  // tay sau (phía -x) cầm gươm lửa khổng lồ dựng đứng; tay trước (phía +x) buông nắm đấm, hoặc vươn về phía địch
  const sx = x - 134, sy = swordUp ? 88 : 226, sex = swordUp ? x - 156 : x - 146, sey = swordUp ? 148 : 182;
  { const by0 = sy - 8, by1 = swordUp ? -80 : 0, bw = 26; g.fillStyle = '#fff6e0'; g.fillRect(sx - bw / 2, by1, bw, by0 - by1); g.fillStyle = '#ffd24a'; g.fillRect(sx - bw / 2, by1, 5, by0 - by1); g.fillStyle = '#fffbe8'; g.fillRect(sx - 2, by1, 4, by0 - by1);
    g.fillStyle = '#fff6e0'; g.beginPath(); g.moveTo(sx - bw / 2, by1); g.lineTo(sx, by1 - 26); g.lineTo(sx + bw / 2, by1); g.closePath(); g.fill();
    for (let i = 0; i < 16; i++) { const yy = by1 + i * (by0 - by1) / 16 - (t * 4 + i * 9) % 20; disc(sx - bw / 2 - 4 + Math.sin(t / 2 + i) * 6, yy, 12 - (i % 3) * 3, i % 2 ? '#ffb04a' : '#fff0a0'); disc(sx + bw / 2 + 4 - Math.sin(t / 2 + i) * 6, yy + 6, 11 - (i % 3) * 3, i % 2 ? '#fff0a0' : '#ffb04a'); }
    g.fillStyle = G[2]; g.beginPath(); g.moveTo(sx - 62, by0 - 10); g.lineTo(sx + 62, by0 - 10); g.lineTo(sx + 34, by0 + 6); g.lineTo(sx - 34, by0 + 6); g.closePath(); g.fill(); vmark(sx, by0 - 2, 12, '#fff6c8'); disc(sx, by0 - 2, 6, CR[2]);
    box(sx - 7, by0 + 4, 14, 36, '#3a2608'); for (let y = by0 + 8; y < by0 + 40; y += 6) { g.fillStyle = G[2]; g.fillRect(sx - 7, y, 14, 2); } disc(sx, by0 + 44, 9, G[3]); }
  limb3(x - 98, 124, sex, sey, 40, 34); cop3(sex, sey, 20); limb3(sex, sey, sx, sy + 10, 32, 38, 1);
  gauntlet3(sx, sy + 6, swordUp ? -Math.PI / 2 : Math.PI / 2, 1, 1.7, 1);
  if (handOut) { limb3(x + 98, 124, x + 158, 134, 40, 34); cop3(x + 158, 134, 20); limb3(x + 158, 134, x + 212, 142, 32, 38, 1); gauntlet3(x + 214, 142, .05, .1, 1.8, 0); }
  else { limb3(x + 98, 124, x + 132, 192, 40, 34); cop3(x + 132, 192, 20); limb3(x + 132, 192, x + 128, 246, 32, 38, 1); gauntlet3(x + 128, 250, Math.PI / 2, .95, 1.6, 0); }
  // cổ áo cao, tóc dài, mặt
  g.fillStyle = G[1]; g.beginPath(); g.moveTo(x - 46, 112); g.lineTo(x - 36, 78); g.lineTo(x + 36, 78); g.lineTo(x + 46, 112); g.closePath(); g.fill(); g.fillStyle = G[3]; g.fillRect(x - 36, 78, 72, 3);
  g.fillStyle = '#140c06'; g.fillRect(x - 34, 22, 68, 24); g.fillRect(x - 38, 30, 16, 80); g.fillRect(x + 22, 30, 16, 80); g.fillStyle = '#3a2a1a'; g.fillRect(x - 30, 24, 4, 20); g.fillRect(x + 12, 24, 4, 18); g.fillRect(x - 34, 50, 3, 50); g.fillRect(x + 31, 50, 3, 50);
  g.fillStyle = '#f6dcae'; g.fillRect(x - 22, 34, 44, 50); g.fillStyle = '#e2bf88'; g.fillRect(x - 22, 34, 5, 50); g.fillRect(x + 17, 34, 5, 50); g.fillRect(x - 22, 74, 44, 10); g.fillRect(x - 2, 54, 4, 14);
  g.fillStyle = '#2a1a0c'; g.fillRect(x - 17, 46, 13, 3); g.fillRect(x + 4, 46, 13, 3); g.fillStyle = '#b08a5a'; g.fillRect(x - 8, 75, 16, 2);
  g.fillStyle = '#ffffff'; g.fillRect(x - 16, 52, 12, 5); g.fillRect(x + 4, 52, 12, 5);
  g.globalAlpha = al * (.55 + .25 * Math.sin(t / 7)); g.fillStyle = '#fff6c8'; g.fillRect(x - 60, 53, 120, 3); g.fillRect(x - 26, 49, 52, 11); g.globalAlpha = al;
  for (let i = 0; i < 9; i++) { const lx = x - 40 + i * 10, ly = 30 - Math.sin(i / 8 * Math.PI) * 6; disc(lx, ly, 6, G[2]); disc(lx, ly - 3, 4, G[3]); } disc(x, 22, 5, '#7dc4ff');
  g.restore();
}
// khúc tay giáp vàng: thuôn từ w0 tới w1, viền tối, sọc sáng một bên, đai ngang; vam = ống tay có nhiều đai
function limb3(x0, y0, x1, y1, w0, w1, vam) {
  const G = P3.gold, a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), L = Math.hypot(x1 - x0, y1 - y0);
  const quad = (o, c, k = 1) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 + nx * (w0 / 2 + o) * k, y0 + ny * (w0 / 2 + o) * k); g.lineTo(x1 + nx * (w1 / 2 + o) * k, y1 + ny * (w1 / 2 + o) * k); g.lineTo(x1 - nx * (w1 / 2 + o), y1 - ny * (w1 / 2 + o)); g.lineTo(x0 - nx * (w0 / 2 + o), y0 - ny * (w0 / 2 + o)); g.closePath(); g.fill(); };
  quad(3, '#2a1a04'); quad(0, G[1]); quad(-4, G[2], .35);
  g.fillStyle = G[3]; g.beginPath(); g.moveTo(x0 + nx * w0 * .3, y0 + ny * w0 * .3); g.lineTo(x1 + nx * w1 * .3, y1 + ny * w1 * .3); g.lineTo(x1 + nx * w1 * .18, y1 + ny * w1 * .18); g.lineTo(x0 + nx * w0 * .18, y0 + ny * w0 * .18); g.closePath(); g.fill();
  const bands = vam ? [.2, .45, .7, .9] : [.5];
  for (const u of bands) { const bx = lerp(x0, x1, u), by = lerp(y0, y1, u), w = lerp(w0, w1, u) / 2 + 2; line(bx + nx * w, by + ny * w, bx - nx * w, by - ny * w, 4, '#3a2608'); line(bx + nx * w, by + ny * w - 1, bx - nx * w, by - ny * w - 1, 2, G[3]); }
  if (vam) { const mx = lerp(x0, x1, .58), my = lerp(y0, y1, .58); disc(mx, my, 5, '#7a1a22'); disc(mx, my, 2.5, '#ffe68a'); }
}
function cop3(x, y, r) { disc(x, y, r + 3, '#2a1a04'); disc(x, y, r, P3.gold[1]); disc(x - r * .2, y - r * .25, r * .62, P3.gold[2]); ring(x, y, r - 2, 2, P3.gold[3]); disc(x, y, r * .25, '#7a1a22'); }
// găng tay giáp: cổ găng, mu bàn tay, bốn ngón ba đốt và ngón cái; k = 0 xoè thẳng, 1 nắm chặt; ang là hướng các ngón chĩa ra
function gauntlet3(x, y, ang, k, sc, flipThumb) {
  const G = P3.gold, O = '#2a1a04';
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, flipThumb ? -sc : sc);
  box(-18, -12, 14, 24, G[0]); g.fillStyle = G[3]; g.fillRect(-18, -12, 14, 2); g.fillRect(-18, 10, 14, 2);
  g.fillStyle = O; g.beginPath(); g.moveTo(-6, -13); g.lineTo(14, -12); g.lineTo(17, 11); g.lineTo(-6, 13); g.closePath(); g.fill();
  g.fillStyle = G[1]; g.beginPath(); g.moveTo(-5, -11); g.lineTo(13, -10); g.lineTo(15, 9); g.lineTo(-5, 11); g.closePath(); g.fill();
  g.fillStyle = G[2]; g.fillRect(-4, -10, 17, 7); vmark(5, 0, 4, G[3]);
  for (let i = 0; i < 4; i++) { let px = 14, py = -8 + i * 5.3, a = (i - 1.5) * .05; const lens = [8, 6.5, 5.5 - i * .5];
    for (let j = 0; j < 3; j++) { a += k * (j ? 1.15 : .7); const nx = px + Math.cos(a) * lens[j], ny = py + Math.sin(a) * lens[j]; line(px, py, nx, ny, 5.2, O); line(px, py, nx, ny, 3.4, j ? G[2] : G[1]); disc(px, py, 2.2, G[3]); px = nx; py = ny; }
    disc(px, py, 2.3, G[3]); }
  { let px = 2, py = -11, a = -1.25 + k * 1.1; for (let j = 0; j < 2; j++) { const nx = px + Math.cos(a) * 8, ny = py + Math.sin(a) * 8; line(px, py, nx, ny, 6, O); line(px, py, nx, ny, 4, G[2]); px = nx; py = ny; a += k * 1.2; } disc(px, py, 2.5, G[3]); }
  g.restore();
}
// NGAI VÀNG: bậc thềm ba tầng, bệ ngồi đệm đỏ, tay vịn chạm chữ V, lưng ngai gô-tích năm ngọn tháp,
// mặt trời đỏ vàng giữa lưng ngai, hai tháp canh hai bên, dây cáp to rủ xuống từ đỉnh
function throne3(x, al, t) {
  if (al <= 0) return; const G = P3.gold, CR = ['#3a060c', '#5a0e16', '#7a1a22', '#9a2a2a'], O = '#1a1004';
  g.save(); g.globalAlpha = al;
  { const gr = g.createRadialGradient(x, 150, 10, x, 150, 320); gr.addColorStop(0, 'rgba(255,214,120,.35)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(x - 330, -40, 660, GY + 40); }
  for (let i = 0; i < 6; i++) { const x0 = x - 125 + i * 50, x1 = x - 250 + i * 100; g.strokeStyle = O; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, 60); g.quadraticCurveTo((x0 + x1) / 2 + (i < 3 ? -40 : 40), 200, x1, GY - 60); g.stroke(); g.strokeStyle = '#3a3040'; g.lineWidth = 4; g.stroke(); }
  for (const sd of [-1, 1]) { const tx = x + sd * 168; box(tx - 20, 70, 40, GY - 124, G[0]); g.fillStyle = G[1]; g.fillRect(tx - 16, 74, 32, GY - 132); for (let y = 90; y < GY - 70; y += 26) { g.fillStyle = '#2a1a04'; g.fillRect(tx - 9, y, 18, 16); g.fillStyle = `rgba(255,${180 + Math.sin(t / 9 + y) * 40 | 0},90,.85)`; g.fillRect(tx - 6, y + 3, 12, 10); }
    g.fillStyle = G[2]; g.beginPath(); g.moveTo(tx - 24, 72); g.lineTo(tx, 18); g.lineTo(tx + 24, 72); g.closePath(); g.fill(); disc(tx, 30, 5, '#ffe68a'); }
  const back = (o, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 132 - o, GY - 150); g.lineTo(x - 132 - o, 150); g.lineTo(x - 104, 86 - o); g.lineTo(x - 76, 128); g.lineTo(x - 42, 40 - o); g.lineTo(x - 18, 84); g.lineTo(x, -6 - o); g.lineTo(x + 18, 84); g.lineTo(x + 42, 40 - o); g.lineTo(x + 76, 128); g.lineTo(x + 104, 86 - o); g.lineTo(x + 132 + o, 150); g.lineTo(x + 132 + o, GY - 150); g.closePath(); g.fill(); };
  back(5, O); back(0, G[0]);
  g.save(); g.beginPath(); g.rect(x - 120, 60, 240, GY - 210); g.clip(); back(-12, G[1]); g.restore();
  for (let i = -4; i <= 4; i++) line(x + i * 26, 150, x + i * 26, GY - 160, 3, i % 2 ? G[0] : G[2]);
  for (const [px, py] of [[-104, 86], [-42, 40], [0, -6], [42, 40], [104, 86]]) disc(x + px, py + 6, 5, '#ffe68a');
  disc(x, 176, 56, O); disc(x, 176, 52, CR[1]); for (let i = 0; i < 20; i++) { const a = i * 18 * R + t / 90; line(x + Math.cos(a) * 26, 176 + Math.sin(a) * 26, x + Math.cos(a) * 50, 176 + Math.sin(a) * 50, i % 2 ? 2 : 4, G[i % 2 ? 2 : 3]); } disc(x, 176, 24, G[2]); disc(x, 176, 16, '#fff0b0'); vmark(x, 176, 12, CR[2]);
  for (const sd of [-1, 1]) { const ax = x + sd * 150; box(ax - 24, GY - 204, 48, 150, G[1]); g.fillStyle = G[2]; g.fillRect(ax - 24, GY - 204, 48, 10); disc(ax, GY - 210, 18, G[2]); disc(ax, GY - 214, 9, G[3]); vmark(ax, GY - 140, 12, G[3]); g.fillStyle = O; g.fillRect(ax - 24, GY - 98, 48, 3); }
  box(x - 118, GY - 152, 236, 98, G[1]); g.fillStyle = G[2]; g.fillRect(x - 108, GY - 140, 216, 72); g.fillStyle = G[0]; for (let i = -3; i <= 3; i++) g.fillRect(x + i * 30 - 1, GY - 140, 2, 72);
  box(x - 100, GY - 166, 200, 18, CR[2]); g.fillStyle = CR[3]; g.fillRect(x - 100, GY - 166, 200, 4);
  for (let i = 0; i < 3; i++) { const w = 420 - i * 70, y = GY - 18 * (i + 1); box(x - w / 2, y, w, 18, G[i]); g.fillStyle = G[Math.min(3, i + 1)]; g.fillRect(x - w / 2, y, w, 3); }
  g.restore();
}
function ult3Draw() {
  const u = ult, t = u.t, f = u.f, ex = u.ex || clamp(me.x - f * 120, 150, W - 150), C = UT3.come;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  g.drawImage(bg3(), 0, 0); const k = Math.min(1, t / 14, (UT3.end - t) / 24);
  g.globalAlpha = k; cathedral(t); g.globalAlpha = 1;
  if (t >= UT3.raise && t < UT3.boom + 10) { g.fillStyle = `rgba(4,2,10,${.5 * Math.min(1, (t - UT3.raise) / 14)})`; g.fillRect(-60, -60, W + 120, H + 120); }
  // ánh sáng chiếu xuống người đang quỳ
  if (t >= UT3.kneel && t < C + 6) { const w = 34 + Math.sin(t / 6) * 4, a = Math.min(1, (t - UT3.kneel) / 14); g.globalAlpha = .32 * a; g.fillStyle = '#ffe6a0'; g.beginPath(); g.moveTo(me.x - w / 2, 0); g.lineTo(me.x + w / 2, 0); g.lineTo(me.x + w * 2.2, GY); g.lineTo(me.x - w * 2.2, GY); g.closePath(); g.fill(); g.globalAlpha = 1;
    for (const [mx, my, sp, i] of u.motes) { const y = GY - ((my + t * sp * 1.4) % 260); g.globalAlpha = a * (.4 + .4 * Math.sin(t / 9 + i)); g.fillStyle = '#fff6d0'; g.fillRect(me.x + mx + Math.sin(t / 15 + i) * 4 | 0, y | 0, 2, 2); } g.globalAlpha = 1; }
  // Ngai Vàng và Hoàng Đế
  const eal = t < C ? 0 : t < UT3.end - 30 ? Math.min(.95, (t - C) / 12) : (UT3.end - t) / 30 * .95;
  if (eal > 0) { g.fillStyle = `rgba(6,2,10,${.4 * eal})`; g.fillRect(-60, -60, W + 120, H + 120); }
  throne3(ex, eal, t);
  if (t >= C - 4 && t < C + 30) { const q = t - C, w = q < 0 ? 4 : Math.max(0, 130 - q * 4); g.globalAlpha = .85; g.fillStyle = '#fff6e0'; g.fillRect(ex - w / 2 | 0, 0, w | 0, GY); g.globalAlpha = .5; g.fillStyle = '#ffd24a'; g.fillRect(ex - w | 0, 0, w * 2 | 0, GY); g.globalAlpha = 1;
    if (q >= 0) for (let i = 0; i < 3; i++) { g.save(); g.translate(ex, GY - 2); g.scale(1, .22); ring(0, 0, q * (20 + i * 9), Math.max(1, 12 - q / 2), i ? '#fff6e0' : '#ffd24a'); g.restore(); }
    if (q >= 0 && q < 16) for (let i = 0; i < 4; i++) bolt(ex + rnd(-30, 30), 0, ex + rnd(-140, 140), GY - rnd(0, 120), '#fff6c8'); }
  for (const q of u.shards) { g.fillStyle = q.c; g.fillRect(q.x | 0, q.y | 0, q.s, q.s); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(q.x | 0, q.y | 0, q.s, 1); }
  emperorV(ex, t, eal, t >= UT3.raise, t >= UT3.grab && t < UT3.boom, t < C + 30 ? (C + 30 - t) / 30 : 0, f);
  // ban phước: dòng sáng chảy vào Thác lúc thức tỉnh
  if (t >= UT3.wake - 20 && t < UT3.stand + 6) { const q = t - UT3.wake + 20; for (let i = 0; i < 12; i++) { const s0 = ((q * 3 + i * 10) % 40) / 40; disc(lerp(ex, me.x, s0) + Math.sin(i + q / 3) * 10, lerp(150, GY - 110, s0), 4, i % 2 ? '#ffe68a' : '#fff6e0'); } }
  if (t >= UT3.wake && t < UT3.wake + 28) { const q = t - UT3.wake; for (let i = 0; i < 3; i++) ring(me.x, GY - 110, q * (12 + i * 6), Math.max(1, 10 - q / 3), i ? '#fff6e0' : '#ffb04a'); const w = Math.max(0, 60 - q * 2); g.globalAlpha = .6; g.fillStyle = '#ffb04a'; g.fillRect(me.x - w / 2 | 0, 0, w | 0, GY); g.globalAlpha = 1; for (let i = 0; i < 14; i++) disc(me.x + rnd(-40, 40), GY - rnd(0, 260), rnd(3, 9), i % 2 ? '#ffb04a' : '#fff0a0'); }
  // bàn tay ánh sáng khổng lồ tóm địch
  if (t >= UT3.grab && t < UT3.boom) { const q = t - UT3.grab, y = GY - 115 - u.lift, cl = Math.min(1, Math.max(0, (q - 6) / 10)), hx = lerp(ex + f * 220, dm.x - f * 30, Math.min(1, q / 10));
    g.globalAlpha = .4; line(ex + f * 236, 156, hx, y, 26, '#ffd24a'); line(ex + f * 236, 156, hx, y, 10, '#fff6e0'); g.globalAlpha = .82;
    gauntlet3(hx - f * 40, y, f > 0 ? 0 : Math.PI, .15 + cl * .75, 3.4, f < 0); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { g.save(); g.translate(dm.x, y); g.scale(1, .35); ring(0, 0, 66 + i * 12 + Math.sin(q / 3 + i) * 4, 3, '#ffe68a'); g.restore(); } }
  // bóng mờ của những lần lướt chém
  for (const [gx, gt] of u.ghosts) { const q = t - gt; if (q > 14) continue; const keep = me.x; me.x = gx; me.draw('rgba(255,200,90,.7)', .45 * (1 - q / 14)); me.x = keep; }
  me.draw(); dm.draw(t >= UT3.grab + 14 && t < UT3.boom ? 'rgba(255,220,120,.35)' : undefined);
  // kiếm của địch đâm xuyên người Thác: lưỡi thép đen viền đỏ, mũi kiếm lòi ra sau lưng
  if (t >= UT3.stab - 4 && t < UT3.pull + 8) { const q = t - UT3.stab + 4, out = t < UT3.pull ? ease(Math.min(1, q / 5)) : 1 - ease((t - UT3.pull) / 8), hx = dm.x - f * 36, y = GY - 122, tip = lerp(hx + f * 20, me.x - f * 64, out);
    line(hx, y, tip, y, 11, '#0a0608'); line(hx, y, tip, y, 7, '#3a3440'); line(hx, y - 2, tip, y - 2, 2, '#ff5a4a'); g.fillStyle = '#0a0608'; g.beginPath(); g.moveTo(tip, y - 7); g.lineTo(tip - f * 18, y); g.lineTo(tip, y + 7); g.closePath(); g.fill();
    box(hx - 4, y - 16, 8, 32, '#2a0a10'); box(hx - 14 * f - 4, y - 4, 14, 8, '#1a0a0c');
    if (t >= UT3.stab && t < UT3.pull) { g.globalAlpha = .5 + .3 * Math.sin(t / 2); disc(me.x, y, 10, '#ff5a4a'); g.globalAlpha = 1; } }
  // nhát chém cuối
  if (t > UT3.raise && t < UT3.boom) { const w = 14 + (t - UT3.raise) * .9; g.globalAlpha = .55; g.fillStyle = '#ffd24a'; g.fillRect(me.x + f * 10 - w / 2 | 0, 0, w | 0, GY - 170); g.globalAlpha = 1; for (let i = 0; i < 2; i++) bolt(ex - f * 150, -20, me.x + f * 10, GY - 230, i ? '#fff6c8' : '#ffd24a'); }
  if (t >= UT3.boom && t < UT3.boom + 34) { const q = t - UT3.boom, wd = Math.max(1, 40 - q), uu = ease(Math.min(1, q / 4));
    g.save(); g.translate(dm.x, GY - 40); arc(0, 0, 220 * uu, 260 * uu, -150, -30, '#d9a636', Math.max(0, 1 - q / 30)); arc(0, 0, 230 * uu, 252 * uu, -150, -30, '#fff6e0', Math.max(0, 1 - q / 30)); g.restore();
    for (const sd of [-1, 1]) { const x0 = dm.x + sd * 260; line(x0, -20, lerp(x0, dm.x, uu), lerp(-20, GY, uu), wd, '#d9a636'); line(x0, -20, lerp(x0, dm.x, uu), lerp(-20, GY, uu), Math.max(1, wd * .4), '#fff6e0'); }
    const pw = Math.max(0, 90 - q * 3); g.globalAlpha = .7; g.fillStyle = '#fff6e0'; g.fillRect(dm.x - pw / 2 | 0, 0, pw | 0, GY); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) ring(dm.x, GY - 20, q * (18 + i * 8), Math.max(1, 14 - q / 2), i ? '#fff6e0' : '#ffe68a'); for (let i = 0; i < 4; i++) bolt(dm.x + rnd(-70, 70), 0, dm.x + rnd(-20, 20), GY - 10, '#7dc4ff');
    if (q > 8) { g.globalAlpha = Math.max(0, 1 - (q - 8) / 26) * .7; vmark(dm.x, 120, 60, '#ffe68a'); g.globalAlpha = 1; } }
  for (const q of fx) q.draw(q.t);
  // máy quay: áp sát lúc quỳ bên người lính, giật lùi khi Ngai Vàng hiện về, khẽ dí vào lúc giơ gươm
  const KZ = UT3.kneel, beat = BEATS3.reduce((m, b) => Math.max(m, t >= b && t < b + 10 ? 1 - (t - b) / 10 : 0), 0), z = t >= UT3.stab && t < UT3.pull ? 1 + Math.min(1, (t - UT3.stab) / 6) * .2 : t >= KZ && t < C ? lerp(1, 1.45, ease(Math.min(1, (t - KZ) / 20))) + (t - KZ) / (C - KZ) * .12 + beat * .05 : t >= C && t < C + 12 ? lerp(1.55, 1, ease((t - C) / 12)) : t >= UT3.wake && t < UT3.stand ? 1 + Math.sin((t - UT3.wake) / (UT3.stand - UT3.wake) * Math.PI) * .15 : t > UT3.raise && t < UT3.boom ? 1 + (t - UT3.raise) / (UT3.boom - UT3.raise) * .25 : 1;
  zoom3(z, t >= UT3.stab && t < UT3.pull ? (me.x + dm.x) / 2 : t < C + 12 ? me.x + f * 20 : (me.x + dm.x) / 2, t >= UT3.stab && t < UT3.pull ? GY - 110 : t < C + 12 ? GY - 40 : GY - 150);
  if (beat > 0) { g.setTransform(1, 0, 0, 1, 0, 0); const rv = g.createRadialGradient(400, 225, 120, 400, 225, 480); rv.addColorStop(0, 'rgba(120,0,0,0)'); rv.addColorStop(1, `rgba(120,0,10,${.6 * beat})`); g.fillStyle = rv; g.fillRect(0, 0, W, H); }
  if (t >= UT3.boom && t < UT3.boom + 12) split3(dm.x, GY - 120, t - UT3.boom);
  // khung điện ảnh và chữ
  g.setTransform(1, 0, 0, 1, 0, 0);
  const vg = g.createRadialGradient(400, 225, 160, 400, 225, 520); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${t >= UT3.stab && t < C ? .75 : .45})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#000'; const bar = (t >= UT3.stab && t < C ? 48 : 38) * Math.min(1, t / 10, (UT3.end - t) / 12); g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
  const L = (a, b, txt, col) => { if (t > a && t < b) line3(txt, col, Math.min(1, (t - a) / 8, (b - t) / 8)); };
  L(C + 24, UT3.wake - 4, '“Đứng dậy, con trai ta.”', '#ffe68a');
  slam3(u.again ? 'THĂNG THÁNH' : 'THỨC TỈNH', null, t - UT3.wake, 120, 64, '#ffb04a', 34);
  slam3('VÌ BÁC VƯỢNG!!!', null, t - UT3.raise - 2, 118, 56, t % 6 < 3 ? '#ffe68a' : '#ffffff', UT3.boom - UT3.raise + 8);
  if (t >= UT3.boom + 30) { const q = t - UT3.boom - 30, a = Math.min(1, q / 8, (UT3.end - t) / 8), x = lerp(-420, 30, ease(Math.min(1, q / 8)));
    g.globalAlpha = a; g.fillStyle = 'rgba(4,6,12,.88)'; g.beginPath(); g.moveTo(x, H - 128); g.lineTo(x + 420, H - 128); g.lineTo(x + 390, H - 56); g.lineTo(x, H - 56); g.closePath(); g.fill(); g.fillStyle = P3.gold[2]; g.fillRect(x, H - 132, 420, 4); g.fillRect(x, H - 56, 390, 4); g.fillStyle = P3.mint[2]; g.fillRect(x, H - 128, 8, 72); g.globalAlpha = 1;
    vmark(x + 44, H - 92, 18, P3.gold[3]); cineText('VÌ BÁC VƯỢNG', x + 78, H - 90, 30, '#ffe68a', a, 'left'); cineText('THỐNG SOÁI CHỮ V', x + 80, H - 68, 12, '#c3cad8', a, 'left'); }
  hud(); if (flash) { g.fillStyle = `rgba(255,246,224,${Math.min(.92, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
