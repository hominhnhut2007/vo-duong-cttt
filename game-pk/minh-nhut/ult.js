// Ultimate "Khai Giới: Quỹ Đạo Vô Tận": mở lãnh địa là một đại sảnh trong đêm, đòn trong đó chắc chắn trúng.
const UT = { snap: 24, open: 52, first: 104, turn: 236, boom: 270, end: 318 };
const HITS = 11, HIT = 20, FINAL = 370 - HIT * HITS; // tổng 370
const PRO = 74; // số khung của cảnh mở mắt trước khi vào lãnh địa
const cutAt = i => { const a = i * 2.399 + .3; return [Math.cos(a), Math.sin(a) * .62]; };

function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: -PRO, a, f };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Khai Giới: Quỹ Đạo Vô Tận';
  me.alt = me.vy = 0; me.x = clamp(400 - 200 * f, 110, W - 110); me.face = f; dm.face = -f; dm.x = clamp(400 + 130 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  me.face = t >= UT.turn ? -f : f; // cuối trận quay lưng, búng tay
  me.pose = t < UT.open ? { ...F, y: -22 - ease(clamp(t / 34, 0, 1)) * 34, torso: 0, head: t < UT.snap ? 6 : -3, aF: 62, fF: 172, aB: -16, fB: 40, noBlade: 1 }
    : t < UT.turn ? { ...AGILE, torso: -2, head: -4, aF: 34, fF: 44, aB: -20, fB: 44, tL: -12, kL: -4, tR: 14, kR: 8 }
      : { ...AGILE, torso: 0, head: t < UT.boom ? 4 : -4, aF: t < UT.boom ? 70 : 40, fF: t < UT.boom ? 176 : 150, aB: -18, fB: 46, tL: -10, kL: -4, tR: 12, kR: 6, noBlade: 1 };
  if (t > UT.open && t < UT.boom) { dm.alt = 26 + Math.sin(t / 8) * 5; if (alive && dm.an !== 'hit') dm.play('hit'); }
  for (let i = 0; i < HITS; i++) if (t === UT.first + i * 11) { shake = 7; u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.3); }
  if (t === UT.boom) { flash = 16; shake = 30; dm.alt = 0; dm.an = 'idle'; thud(1); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}

/* ---------- cảnh mở mắt: cận mặt, nhịp tim, mắt hé rồi bừng sáng, khí xanh dâng lên ---------- */
const EYE_POSE = { ...IDLE, air: false, torso: 0, head: 0, aF: 26, fF: 60, aB: -16, fB: -4, tL: -5, kL: -12, tR: 9, kR: -4, noBlade: 1 };
function auraParticles(k, n, x0, x1, speed, col) { // hạt khí pixel dâng lên từ đáy màn hình
  for (let i = 0; i < n; i++) { const x = x0 + (i * 53 % 997) / 997 * (x1 - x0) + Math.sin(k / 14 + i) * 10, y = H + 20 - ((k * (speed + i % 5) + i * 37) % (H + 60)), s = 2 + i % 4 * 2, al = clamp(1 - Math.abs(y - 200) / 260, .1, 1); g.globalAlpha = al * .85; g.fillStyle = i % 4 ? col : '#ffffff'; g.fillRect(Math.round(x), Math.round(y), s, s * 2); }
  g.globalAlpha = 1;
}
function prologue(k) { // k: 0 → PRO
  const S = lerp(7, 8.6, k / PRO) * (1 + .02 * Math.max(0, Math.sin(k / 5.5)) ** 10), x0 = 400 - 17.5 * S, y0 = 210 + 149.5 * S;
  const open = ease(clamp((k - 34) / 18, 0, 1)), glow = clamp((k - 38) / 10, 0, 1);
  g.fillStyle = '#02040b'; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(400, 215, 20, 400, 215, 380); rg.addColorStop(0, `rgba(34,230,255,${.1 + glow * .28})`); rg.addColorStop(1, 'rgba(2,4,11,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  auraParticles(k, 70, 0, W, 2.2, '#22e6ff');
  stamp(EYE_POSE, 2, x0, y0, 1, S);
  const P = (px, py) => [x0 + (1 + px - 20) * S, y0 + (-142.5 + py - 42) * S]; // toạ độ điểm ảnh của đầu → màn hình
  const eyes = [[26, 35, 9], [40, 35, 6]];
  for (const [ex, ey, w] of eyes) { // mí mắt: khép kín → hé → mở
    const [ax, ay] = P(ex, 32), rows = 6, cl = Math.round(rows * (1 - open)); if (cl <= 0) continue;
    g.fillStyle = '#d48c5e'; g.fillRect(ax, ay, (w + 2) * S, cl * S); g.fillStyle = '#9a5a3a'; g.fillRect(ax, ay + (cl - 1) * S, (w + 2) * S, S * .8); g.fillStyle = '#b0714a'; g.fillRect(ax, ay + cl * S, (w + 2) * S, S * .4);
  }
  if (glow > 0) { // mắt bừng xanh
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [px, py] of [[31, 36], [42, 36]]) { const [cx, cy] = P(px, py); const gr = g.createRadialGradient(cx, cy, 2, cx, cy, S * 9); gr.addColorStop(0, `rgba(120,245,255,${.85 * glow})`); gr.addColorStop(1, 'rgba(34,230,255,0)'); g.fillStyle = gr; g.fillRect(cx - S * 10, cy - S * 10, S * 20, S * 20); disc(cx, cy, S * 1.7 * glow, `rgba(34,230,255,${.9 * glow})`); disc(cx, cy, S * .8 * glow, '#ffffff'); }
    const [mx, my] = P(36.5, 36); line(mx - 380 * glow, my, mx + 380 * glow, my, 3 + glow * 3, 'rgba(160,250,255,.9)'); line(mx - 520 * glow, my, mx + 520 * glow, my, 1, 'rgba(255,255,255,.8)'); line(mx, my - 90 * glow, mx, my + 90 * glow, 2, 'rgba(160,250,255,.5)');
    g.restore();
    for (let i = 0; i < 3; i++) { const q = (k - 38) * 12 - i * 40; if (q > 0) ring(...P(36.5, 36), q, Math.max(1, 6 - q / 80), `rgba(111,216,255,${clamp(1 - q / 560, 0, 1)})`); }
  }
  if (k > 40) for (let i = 0; i < 12; i++) { const a = i * .5236 + k / 40, d = 140 + (k * 6 + i * 31) % 220; line(400 + Math.cos(a) * d, 210 + Math.sin(a) * d * .5, 400 + Math.cos(a) * (d + 50), 210 + Math.sin(a) * (d + 50) * .5, 2, 'rgba(111,216,255,.55)'); }
  bars(1);
  if (k < 8) { g.fillStyle = `rgba(0,0,0,${1 - k / 8})`; g.fillRect(0, 0, W, H); }
  if (k > PRO - 8) { g.fillStyle = `rgba(210,250,255,${(k - PRO + 8) / 8})`; g.fillRect(0, 0, W, H); }
  if (k > 46 && k < PRO - 10) hudText('QUỸ ĐẠO ĐÃ KHOÁ', 400, 392, 15, '#bfefff', clamp((k - 46) / 8, 0, 1), 'center');
}
function auraColumn(a, t, power = 1) { // cột khí cao vút sau lưng, hạt khí xoáy quanh
  const cx = a.x + a.pose.x * a.face, top = -20;
  for (const [w, c] of [[130, .2], [90, .3], [54, .46]]) { const gr = g.createLinearGradient(0, top, 0, GY); gr.addColorStop(0, 'rgba(34,230,255,0)'); gr.addColorStop(.55, `rgba(34,230,255,${c * power})`); gr.addColorStop(1, `rgba(190,250,255,${c * 1.6 * power})`); g.fillStyle = gr; g.fillRect(cx - w * .5, top, w, GY - top); }
  auraParticles(t, 36, cx - 70, cx + 70, 3, '#22e6ff');
  g.save(); g.translate(cx, GY); g.scale(1, .24); for (let i = 0; i < 3; i++) ring(0, 0, 40 + (t * 3 + i * 26) % 80, 4, `rgba(111,216,255,${.6 - ((t * 3 + i * 26) % 80) / 160})`); g.restore();
}
function skullHalo(a, t, k = 1, spread = 1) { // vòng đầu pháo xoay sau lưng, mắt phát sáng
  const cx = a.x, cy = GY - a.alt - 130 + (a.pose.y || 0) * .5;
  for (let i = 0; i < 8; i++) { const q = t / 70 + i * .7854, r = 96 * spread; sat(cx + Math.cos(q) * r, cy + Math.sin(q) * r * .34 - 20, (1.1 + Math.sin(q) * .25) * k, k * (.55 + Math.sin(q) * .3), Math.cos(q) * .25, Math.sin(q + t / 20) > .3); }
}
function hall(t) { // giữa quỹ đạo: sao, hành tinh bên dưới, lưới định vị, vệ tinh dày đặc
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#02030a'); sky.addColorStop(1, '#0a1630'); g.fillStyle = sky; g.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 90; i++) disc((i * 137 + t * (i % 3) * .3) % W, (i * 71) % 330, 1 + (i % 7 === 0), i % 5 ? 'rgba(200,220,255,.75)' : '#ffffff');
  disc(400, 1010, 690, '#123a6e'); disc(400, 1018, 690, '#0d2a52'); ring(400, 1010, 692, 4, '#6fd8ff');
  for (let i = -8; i <= 8; i++) line(400 + i * 22, 322, 400 + i * 120, H + 20, 1, 'rgba(111,216,255,.28)');
  for (let i = 0; i < 7; i++) { const y = 322 + ((i * 22 + t) % 130) ** 1.12 * .72; line(-40, y, W + 40, y, 1, 'rgba(111,216,255,.22)'); }
  for (let i = 0; i < 3; i++) { g.save(); g.translate(400, 190); g.rotate(.25 - i * .25); g.scale(1, .28 + i * .06); ring(0, 0, 250 + i * 60, 3, 'rgba(111,216,255,.35)'); g.restore(); }
  for (let i = 0; i < 12; i++) { const q = i * .524 + t / 90; sat(400 + Math.cos(q) * 340, 140 + Math.sin(q) * 96, .7 + Math.sin(q) * .18, .9, Math.cos(q) * .2); }
}
function slash(i, age, al = 1) { // tia vệ tinh chiếu vào địch
  const cx = dm.x, cy = GY - 100 - dm.alt, [dx, dy] = cutAt(i), x0 = cx + dx * 460, y0 = cy - Math.abs(dy) * 420 - 40, k = clamp(age / 3, 0, 1);
  g.globalAlpha = al; laser(x0, y0, lerp(x0, cx, k), lerp(y0, cy, k), Math.max(2, 18 - age)); if (k === 1) disc(cx, cy, Math.max(2, 14 - age), '#ffffff'); sat(cx + dx * 250, cy - Math.abs(dy) * 230 - 30, 1.2, al, Math.atan2(dx * 250, Math.abs(dy) * 230 - 30), true); g.globalAlpha = 1;
}
function ultDraw() {
  const u = ult, t = u.t;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 0) { prologue(t + PRO); for (const q of fx) q.draw(q.t); return; }
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  const inside = t >= UT.open && t < UT.boom + 6;
  if (inside) hall(t); else { g.drawImage(bgc2, 0, 0); if (t < UT.open) { g.fillStyle = `rgba(3,3,8,${clamp(t / 20, 0, .8)})`; g.fillRect(-40, -40, W + 80, H + 80); } }
  if (inside) for (const a of [me, dm]) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(a.x, GY + 2, 50, 7, 0, 0, 6.284); g.fill(); }
  if (t < UT.open) { auraColumn(me, t, clamp(t / 20, 0, 1)); skullHalo(me, t, clamp(t / 30, 0, 1), 1.2 - clamp(t / 60, 0, .2)); } else if (inside && t < UT.turn + 30) { skullHalo(me, t, .8, 1.4); auraParticles(t, 22, me.x - 60, me.x + 60, 2.5, '#22e6ff'); }
  me.draw(); dm.draw(inside && t > UT.first && (t - UT.first) % 11 < 3 && t < UT.turn ? 'rgba(255,255,255,.95)' : undefined);
  if (t < UT.open) { // nạp khí: cột sáng dâng, vòng đầu pháo hiện ra, búng tay thì thế giới nứt như kính
    if (t >= UT.snap) { const x = me.x + 40 * u.f, y = GY - 126; if (t < UT.snap + 8) { ring(x, y, (t - UT.snap) * 22, 4, '#ffffff'); disc(x, y, 12 - (t - UT.snap), '#fff1c0'); } cracks(x, y, (t - UT.snap) / 24); }
    if (t > UT.open - 8) { g.fillStyle = `rgba(235,248,255,${(t - UT.open + 8) / 8})`; g.fillRect(-40, -40, W + 80, H + 80); }
  }
  if (t >= UT.open && t < UT.open + 10) { g.fillStyle = `rgba(235,248,255,${1 - (t - UT.open) / 10})`; g.fillRect(-40, -40, W + 80, H + 80); }
  if (t > UT.open + 6 && t < UT.first - 6) { const k = clamp((t - UT.open - 6) / 10, 0, 1); line(400 - 250 * k, 108, 400 + 250 * k, 108, 2, '#6fd8ff'); cineText('KHAI GIỚI', 400, 96, 22, '#6fd8ff', k); cineText('Quỹ Đạo Vô Tận', 400, 150, 44, '#ffffff', k); }
  for (let i = 0; i < HITS; i++) { const age = t - (UT.first + i * 11); if (age >= 0 && age < 12 && t < UT.turn + 10) slash(i, age, 1 - age / 14); }
  if (t >= UT.turn && t < UT.boom) for (let i = 0; i < HITS; i++) if (t > UT.turn + i * 2) slash(i, 6, .5); // mọi vết chém hiện lại cùng lúc
  if (t >= UT.turn + 10 && t < UT.boom) cineText('“Khai hỏa.”', 400, 108, 30, '#ffffff', clamp((t - UT.turn - 10) / 8, 0, 1));
  if (t >= UT.boom) { // lãnh địa vỡ thành mảnh kính
    const q = t - UT.boom; for (let i = 0; i < HITS; i++) if (q < 8) slash(i, q);
    for (let i = 0; i < 46; i++) { const a = i * 2.399, v = 5 + i * 7 % 11, x = 400 + Math.cos(a) * (60 + i * 6 + q * v), y = 225 + Math.sin(a) * (40 + i * 3 + q * v * .7) + q * q * .12, s = 26 - i % 5 * 4; g.save(); g.translate(x, y); g.rotate(a + q / 8); g.globalAlpha = clamp(1 - q / 46, 0, 1); shape(`M0,${-s} L${s * .7},${s * .5} L${-s * .8},${s * .3} Z`, i % 3 ? '#2a2650' : '#e9e6df', '#ffffff', 1.4); g.restore(); }
    g.globalAlpha = 1;
  }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); if (inside) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); } else hud(); if (flash) { g.fillStyle = `rgba(235,248,255,${Math.min(.92, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
