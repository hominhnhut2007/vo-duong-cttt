// Tuyệt kỹ "Phá Phá Phá (Keyboard Smash)": dấu ?, nút Report, EZ và tiếng gõ phím dồn dập vây kín địch, khoá mọi nút né 1,5 giây,
// rồi kết liễu bằng một cú đá dép lê thẳng mặt, đẩy văng đập tường.
const UT = { intro: 46, type: 66, barrage: 80, kick: 182, end: 254 }; // mở đầu: cận mặt gầm, ánh lửa hắt lên, mặt quỷ sau lưng
const HITS = 9, HIT = 20, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
const KEYS = 'QWERTYUIOPASDFGHJKLZXCVBNM?!'.split('');
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, x0: 0, icons: Array.from({ length: 18 }, (_, i) => ({ k: i % 6, a: i * .349 + rnd(0, .3), r: rnd(70, 150), s: rnd(.8, 1.3), d: i * 4 })) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Phá Phá Phá';
  me.alt = me.vy = 0; me.x = clamp(400 - 190 * f, 110, W - 110); me.face = f; dm.face = -f; dm.x = clamp(400 + 120 * f, 110, W - 110); ult.x0 = me.x; if (dm.hp > 0) dm.play('hit');
}
const TYPE = { ...DEAD, torso: 10, head: 14, aF: 60, fF: 96, aB: 50, fB: 92, shut: 1 }; // cúi đầu gõ phím
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2 || t === 30) keySfx(); if (t === UT.intro) { shake = 8; thud(.4); }
  if (t < UT.kick - 12) { const j = t % 4 < 2 ? 4 : -4; me.pose = { ...TYPE, aF: TYPE.aF + j, aB: TYPE.aB - j }; if (t > UT.type && t % 2 === 0) keySfx(); }
  else if (t < UT.kick) { const k = ease((t - UT.kick + 12) / 12); me.x = lerp(u.x0, dm.x - 80 * f, k); me.pose = { ...DEAD, torso: 18, tL: -40, kL: -30, tR: 50, kR: 10, aF: -30, fF: 0, aB: -40, fB: -20 }; if (t % 3 === 0) dust(me.x, GY, 3, -f, 6); }
  else if (t < UT.kick + 20) me.pose = { ...DEAD, torso: -24, tR: 100, kR: 92, fR: 10, tL: -16, kL: -6, aF: -50, fF: -20, aB: -60, fB: -40, barefoot: 0 };
  else me.pose = { ...DEAD, head: -4 };
  me.face = f;
  if (t > UT.barrage - 10 && t < UT.kick) { dm.alt = 12 + Math.sin(t / 6) * 4; if (alive && dm.an !== 'hit') dm.play('hit'); }
  for (let i = 0; i < HITS; i++) if (t === UT.barrage + i * 11) { shake = 6; u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.25); }
  if (t === UT.kick) { flash = 16; shake = 28; dm.alt = 0; dm.an = 'idle'; thud(1); slapSfx(); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 24 * f, 9, { bounces: 2 }); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
function keycap(x, y, s, ch, al = 1, rot = 0) { // một phím bàn phím rời
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.fillStyle = OUT; g.fillRect(-s / 2 - 2, -s / 2 - 2, s + 4, s + 6); g.fillStyle = '#d8dce4'; g.fillRect(-s / 2, -s / 2, s, s + 2); g.fillStyle = '#f4f6fa'; g.fillRect(-s / 2 + 2, -s / 2 + 2, s - 4, s - 6);
  g.font = `900 ${s * .55}px Consolas,monospace`; g.textAlign = 'center'; g.fillStyle = '#2a2c34'; g.fillText(ch, 0, s * .16); g.textAlign = 'left'; g.restore();
}
function ultDraw() {
  const u = ult, t = u.t;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt: cúi nhìn màn hình, ánh xanh hắt lên, tròng kính chạy chữ
    g.fillStyle = '#120406'; g.fillRect(-40, -40, W + 80, H + 80); const k = 5.2 + t * .02 + (t > 27 ? .3 : 0); quyDraw(400, 104 + 147 * 8.6, 8.6, clamp(t / 16, 0, 1) * .9);
    stamp({ ...IDLE2, shut: t < 27, head: t < 27 ? 4 : -2 }, 2, 400 + (t > 27 ? rnd(-3, 3) : 0), 226 + 160 * k, u.f, k); if (t > 27) for (const d of [-1, 1]) steamPuff(400 + d * 60, 330, d, clamp((t - 27) / 19, 0, 1), 4.4);
    g.fillStyle = 'rgba(255,70,30,.1)'; g.fillRect(0, 0, W, H);
    g.font = '900 13px Consolas,monospace'; for (let i = 0; i < 9; i++) { g.globalAlpha = .35; g.fillStyle = '#ffb08a'; g.fillText('?? ez gg report ??? lol '.repeat(3).slice((t + i * 5) % 20, (t + i * 5) % 20 + 60), 20, 80 + i * 34 - (t * 2 % 34)); } g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0); bars(1); cineText(t < 27 ? '…' : 'PHÁ HẾT!!!', 400, 434, t < 27 ? 34 : 30, t < 27 ? '#e8eaf0' : '#ffb04a', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1)); // phụ đề vẽ sau, nằm gọn trong viền đen dưới
    if (t > UT.intro - 4) { g.fillStyle = `rgba(245,246,250,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(8,8,14,${clamp((t - UT.intro) / 14, 0, .82)})`; g.fillRect(-40, -40, W + 80, H + 80);
  // mưa phím: chữ cái và dấu ? rơi khắp màn hình
  for (let i = 0; i < 40; i++) { const x = (i * 97 + 13) % W, y = ((t * (3 + i % 4) + i * 53) % (H + 80)) - 40; keycap(x, y, 14 + i % 3 * 4, KEYS[(i * 7 + (t >> 3)) % KEYS.length], .25 + (i % 4) * .12, (i % 5 - 2) * .12); }
  me.draw(); dm.draw(t > UT.barrage && t < UT.kick && (t - UT.barrage) % 11 < 3 ? 'rgba(255,255,255,.9)' : undefined);
  // biểu tượng vây quanh địch: ?, REPORT, EZ, mặt nhếch mép, phím
  const cx = dm.x, cy = GY - 110 - dm.alt;
  if (t > UT.type && t < UT.kick + 6) for (const q of u.icons) { const age = t - UT.type - q.d; if (age < 0) continue; const k = ease(clamp(age / 10, 0, 1)), a = q.a + t / 50, x = cx + Math.cos(a) * q.r * k, y = cy + Math.sin(a) * q.r * .6 * k, al = clamp(age / 6, 0, 1) * (t > UT.kick ? 0 : 1);
    if (q.k === 0) qmark(x, y + 8, 30 * q.s, '#ffe08a', al); else if (q.k === 1) chip('REPORT', x, y, 12 * q.s, '#c8343a', '#ffffff', al); else if (q.k === 2) chip('EZ', x, y, 16 * q.s, '#2f6fd6', '#ffffff', al); else if (q.k === 3) smirk(x, y, 10 * q.s, al); else if (q.k === 4) keycap(x, y, 18 * q.s, KEYS[(q.d + (t >> 2)) % KEYS.length], al, Math.sin(t / 7 + q.a) * .3); else qmark(x, y + 8, 22 * q.s, '#ffffff', al); }
  // chữ nhịp gõ
  if (t > UT.barrage && t < UT.kick) { const n = Math.floor((t - UT.barrage) / 4); for (let i = 0; i < 3; i++) chip(['lạch cạch', 'tạch tạch', '?????'][(n + i) % 3], 140 + i * 260, 90 + ((n + i) % 2) * 24, 14, '#22242c', '#e8eaf0', .8); }
  if (t > UT.intro && t < UT.barrage + 12) { const k = clamp((t - UT.intro) / 10, 0, 1); cineText('PHÁ PHÁ PHÁ', 400, 150, 46, '#ffffff', k); cineText('Keyboard Smash', 400, 186, 18, '#c3c9d2', k); }
  if (t >= UT.kick) { const q = t - UT.kick; if (q < 8) { ring(cx, cy, q * 26, Math.max(1, 10 - q), '#ffffff'); star(cx, cy, 40 - q * 4, '#fff6d0'); } if (q > 14) { const k = clamp((q - 14) / 10, 0, 1); chip('EZ.', 400, 160, 54, '#2f6fd6', '#ffffff', k); cineText('GG', 400, 214, 20, '#e8eaf0', k); } }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(245,246,250,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
