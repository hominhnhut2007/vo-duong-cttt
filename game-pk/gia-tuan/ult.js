// Đại Tất Sát của Gia Tuấn dạng 2 (S+I hoặc W+I, 3 vạch). Hai giấc mơ có hai tuyệt kỹ hoàn toàn khác nhau:
// - Anh Hùng Trái Đất, "Pháo Quỹ Đạo": ba vệ tinh xếp hàng trên trời, Gia Tuấn dồn lực ở hai tay rồi bắn một chùm tia khổng lồ xuyên màn hình, địch bị ghim trong chùm tia và chịu 8 nhịp, cuối cùng nổ lớn.
// - Adam, "Vườn Địa Đàng": cả sân mọc thành khu vườn, con rắn khổng lồ trồi lên quấn địch nhấc bổng, siết chặt rồi quật xuống nở hoa.
const UT = { intro: 56, end: 332 };
const HITS = 8, HIT = 25, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
const isAdam = () => DREAM === 'adam';
const T_FIRE = 150, T_HIT = 12, T_END = T_FIRE + HITS * T_HIT + 10; // Pháo Quỹ Đạo: bắt đầu bắn, giữa hai nhịp, nhịp cuối
const A_LIFT = 110, A_HIT0 = 150, A_HITG = 12, A_SLAM = A_HIT0 + HITS * A_HITG + 14; // Vườn Địa Đàng
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, seed: rnd(0, 99), x0: 0 };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = isAdam() ? 'Vườn Địa Đàng' : 'Pháo Quỹ Đạo Trái Đất';
  me.alt = me.vy = 0; me.x = clamp(400 - 200 * f, 100, W - 100); me.face = f; dm.face = -f; dm.x = clamp(400 + 140 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
  ult.x0 = me.x;
}
const ARMS_UP = { ...IDLES[2], ...RAISE, cube: 0, fist: 1 };
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2) thud(.3); if (t === UT.intro) { shake = 12; thud(.7); whoosh(); }
  me.face = f; me.alt = 0;
  if (t > UT.intro && alive && dm.an !== 'hit') dm.play('hit');
  if (!isAdam()) { // ---- Pháo Quỹ Đạo
    if (t < 130) me.pose = { ...ARMS_UP, aB: 150, fB: 160, y: Math.sin(t / 9) * 2 };
    else if (t < T_FIRE) me.pose = { ...IDLES[isAdam() ? 3 : 2], torso: 4, aF: 80, fF: 100, aB: 84, fB: 104, cube: 0, fist: 1, x: 0 };
    else if (t < T_END + 20) me.pose = { ...IDLES[isAdam() ? 3 : 2], torso: 14, aF: 90, fF: 90, aB: 92, fB: 92, cube: 0, fist: 1, tL: -34, kL: -6, tR: 36, kR: 20 };
    else me.pose = { ...IDLES[isAdam() ? 3 : 2], torso: 8, aF: 60, fF: 80, aB: 60, fB: 80, cube: 0 };
    if (t > UT.intro && t < T_END + 30) dm.alt = 0;
    if (t > 70 && t < 130 && t % 8 === 0) hum();
    if (t === T_FIRE) { flash = 14; shake = 20; thud(1); whoosh(); }
    for (let i = 0; i < HITS; i++) if (t === T_FIRE + 4 + i * T_HIT) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.3); shake = Math.max(shake, 14); zapSfx(); }
    if (t === T_END) { flash = 22; shake = 34; thud(1); crack(dm.x, true, GOLD); crack(dm.x + 130, true, GOLD); debris(dm.x, GY - 6, 16); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 18 * f, 12, { bounces: 2 }); }
  } else { // ---- Vườn Địa Đàng
    if (t < A_LIFT) me.pose = { ...IDLES[isAdam() ? 3 : 2], torso: -4, aF: 100, fF: 112, aB: 100, fB: 112, cube: 0, fist: 0, y: Math.sin(t / 10) * 2 };
    else if (t < A_SLAM) me.pose = { ...IDLES[isAdam() ? 3 : 2], torso: 4, aF: 70, fF: 60, aB: 20, fB: 40, cube: 0, fist: 0, y: Math.sin(t / 10) * 2 };
    else me.pose = { ...IDLES[isAdam() ? 3 : 2], torso: 18, aF: 50, fF: 40, aB: 30, fB: 30, cube: 0, fist: 0, tL: -30, kL: -6, tR: 36, kR: 20 };
    if (alive && t > A_LIFT) dm.alt = t < A_SLAM ? lerp(0, 120, ease(clamp((t - A_LIFT) / 50, 0, 1))) + Math.sin(t / 7) * 4 : Math.max(0, dm.alt - 16);
    if (t > UT.intro && t < A_LIFT && t % 10 === 0) { shake = Math.max(shake, 5); thud(.15); }
    if (t === A_LIFT) { shake = 22; thud(1); whoosh(); crack(dm.x, true, '#3cae4a'); }
    for (let i = 0; i < HITS; i++) if (t === A_HIT0 + i * A_HITG) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.3); shake = Math.max(shake, 10); }
    if (t === A_SLAM) { flash = 22; shake = 34; thud(1); whoosh(); dm.alt = 0; crack(dm.x, true, '#3cae4a'); crack(dm.x + 120, true, '#7ad86a'); debris(dm.x, GY - 6, 14); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 16 * f, 12, { bounces: 2 }); }
  }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
/* ---------- Pháo Quỹ Đạo ---------- */
function satBig(x, y, f, s) { g.save(); g.translate(x, y); g.scale(s, s); sat(0, 0, f); g.restore(); }
function beamDraw(x, y, f, t, len) { // chùm tia nhiều lớp, mép gợn sóng
  const w = 60 + Math.sin(t / 2) * 8, x0 = f > 0 ? x : x - len;
  for (const [k, c, al] of [[1.9, WIND, .22], [1.4, GOLD, .55], [.85, WHITE, 1]]) { g.globalAlpha = al; g.fillStyle = c; g.fillRect(x0, y - w * k / 2, len, w * k); }
  g.globalAlpha = 1; for (let i = 0; i < 14; i++) { const px = x + f * ((i * 53 + t * 40) % len), py = y + Math.sin(i * 2.1 + t / 3) * w * .6; disc(px, py, 2 + i % 3, i % 2 ? WHITE : GOLD); }
}
function heroUltDraw(u, t) {
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(4,8,22,${clamp((t - UT.intro) / 14, 0, .65)})`; g.fillRect(-40, -40, W + 80, H + 80);
  const f = u.f, sx = [me.x + f * 20, me.x + f * 140, me.x + f * 260];
  // ba vệ tinh hạ xuống rồi xếp thẳng hàng trên trời
  for (let i = 0; i < 3; i++) { const k = ease(clamp((t - 66 - i * 10) / 40, 0, 1)); if (k > 0) { const y = lerp(-40, 64 + i * 6, k); satBig(sx[i], y, f, 2.4); if (t > 120 && t < T_END) { g.globalAlpha = .5 + .3 * Math.sin(t / 2); line(sx[i], y + 10, sx[i], y + 40 + (t - 120) * .6, 3, GOLD); g.globalAlpha = 1; } } }
  me.draw(); dm.draw(t >= T_FIRE && t < T_END && (t - T_FIRE) % 8 < 3 ? 'rgba(255,240,200,.9)' : undefined);
  const [hx, hy] = toStage(me, me.pose.hand || [30, -110]);
  if (t > 100 && t < T_FIRE) { const k = ease((t - 100) / 50); for (let i = 0; i < 12; i++) { const q = i * .52 + t / 4, r = 90 * (1 - k) + 10; disc(hx + Math.cos(q) * r, hy + Math.sin(q) * r, 3, i % 2 ? GOLD : WHITE); } disc(hx, hy, 6 + k * 26, 'rgba(255,210,74,.55)'); disc(hx, hy, 3 + k * 14, '#fff'); } // dồn lực
  if (t >= T_FIRE && t < T_END + 14) { const k = ease(clamp((t - T_FIRE) / 8, 0, 1)) * clamp((T_END + 14 - t) / 8, 0, 1); g.save(); g.globalAlpha = k; beamDraw(hx, hy, f, t, 820); g.restore();
    for (let i = 0; i < 3; i++) { g.globalAlpha = .6 * k; line(sx[i], 64 + i * 6, dm.x, hy, 3, GOLD); } g.globalAlpha = 1; // cả quỹ đạo cùng khai hỏa vào điểm trúng
    disc(dm.x, hy, 26 + Math.sin(t) * 6, '#fff'); ring(dm.x, hy, 40 + (t % 10) * 5, 4, WIND); }
  if (t > UT.intro && t < T_FIRE) { const k = clamp((t - UT.intro) / 10, 0, 1); cineText('PHÁO QUỸ ĐẠO TRÁI ĐẤT', 400, 120, 34, '#ffffff', k); cineText('Gia Tuấn · đại tất sát', 400, 150, 16, GOLD, k); }
  if (t >= T_END) { const q = t - T_END, k = ease(clamp(q / 26, 0, 1)), R0 = 420 * k, fade = clamp((UT.end - t) / 40, 0, 1), cx = dm.x;
    g.globalAlpha = .5 * fade; g.fillStyle = WIND; g.beginPath(); g.ellipse(cx, GY, R0 * 1.1, R0 * .8, 0, Math.PI, 0); g.fill(); g.globalAlpha = .85 * fade; g.fillStyle = GOLD; g.beginPath(); g.ellipse(cx, GY, R0 * .8, R0 * .55, 0, Math.PI, 0); g.fill();
    g.globalAlpha = fade; if (q < 14) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, GY, 120 + q * 20, 60 + q * 10, 0, Math.PI, 0); g.fill(); } ring(cx, GY - 40, R0, Math.max(1, 10 - q / 6), '#fff'); g.globalAlpha = 1;
    if (q > 70) cineText('…Sao Hỏa đã im tiếng.', 400, 196, 26, '#ffffff', clamp((q - 70) / 10, 0, 1) * fade); }
}
/* ---------- Vườn Địa Đàng ---------- */
function snakeDraw(u, t, front) { // thân rắn khổng lồ cuộn quanh địch; vẽ hai lượt (thân sau trước, thân trước sau) để địch nằm giữa các vòng
  const k = ease(clamp((t - UT.intro - 20) / 60, 0, 1)), n = 34, H0 = 270 * k, cx = dm.x;
  for (let i = 0; i < n; i++) { const v = i / n; if (((i % 8) < 4) !== front) continue; const y = GY - v * H0 + (dm.alt || 0) * 0, x = cx + Math.sin(v * 15 - t / 7) * (46 - 14 * v), r = 18 * (1 - .35 * v) + 2;
    if (v * H0 > 8 || i === 0) { disc(x, y, r + 2, OUT); disc(x, y, r, i % 2 ? '#2a7a30' : '#3cae4a'); disc(x - 3, y - 3, r * .4, '#7ad86a'); if (i % 4 === 0) { g.fillStyle = '#ffd24a'; g.fillRect((x - 2) | 0, (y - 2) | 0, 5, 5); } } }
  if (front) { const hy = GY - H0, hx = cx + Math.sin(15 - t / 7) * 32; if (k > .5) { disc(hx, hy - 6, 24, OUT); disc(hx, hy - 6, 22, '#3cae4a'); disc(hx - 8, hy - 10, 5, '#fff'); disc(hx + 8, hy - 10, 5, '#fff'); disc(hx - 8, hy - 10, 2, OUT); disc(hx + 8, hy - 10, 2, OUT); line(hx, hy + 12, hx + 4, hy + 30 + Math.sin(t / 2) * 4, 2, '#d8342b'); } }
}
function adamUltDraw(u, t) {
  g.drawImage(bgc2, 0, 0); const k = ease(clamp((t - UT.intro) / 50, 0, 1)), f = u.f;
  g.fillStyle = `rgba(20,60,24,${.35 * k})`; g.fillRect(-40, -40, W + 80, H + 80);
  for (const [x, hh, rr] of [[50, 300, 70], [170, 240, 56], [640, 250, 58], [750, 310, 72]]) { const h = hh * k; box(x - 12, GY - h, 24, h, '#5a3a20'); for (const [dx, dy, r] of [[0, -8, rr], [-rr * .6, 20, rr * .7], [rr * .6, 20, rr * .7]]) { disc(x + dx, GY - h + dy, r * k + 1, OUT); disc(x + dx, GY - h + dy, r * k, '#3cae4a'); disc(x + dx - 8, GY - h + dy - 8, r * k * .45, '#5acc5a'); } }
  for (let i = 0; i < 16; i++) { const fx_ = 40 + i * 48, hh = (10 + (i * 37 % 22)) * k; g.fillStyle = i % 3 ? '#2a7a30' : '#3cae4a'; g.fillRect(fx_, GY - hh, 5, hh); if (i % 4 === 0) disc(fx_ + 2, GY - hh - 3, 4, i % 8 ? '#f08ab0' : '#ffd24a'); } // cỏ hoa mọc dọc sàn
  snakeDraw(u, t, false); me.draw(); dm.draw(t >= A_LIFT && t < A_SLAM && (t - A_LIFT) % 12 < 3 ? 'rgba(220,255,200,.85)' : undefined); snakeDraw(u, t, true);
  if (t > A_LIFT && t < A_SLAM) { const [hx, hy] = toStage(me, me.pose.hand || [30, -110]), ay = hy - 34 - Math.sin(t / 8) * 5; apple(hx + f * 6, ay, 13 + Math.sin(t / 5)); for (let i = 0; i < 4; i++) { const q = (t * 1.1 + i * 20) % 60; g.globalAlpha = 1 - q / 60; disc(hx + f * 6 + Math.sin(i * 2 + t / 5) * 16, ay - q * .5, 2, '#ffd24a'); } g.globalAlpha = 1; }
  for (let i = 0; i < 26; i++) { const q = (t * 2.2 + i * 31) % 330, lx = (i * 97 + Math.sin(q / 14 + i) * 40 + t * 1.5) % 820 - 10; g.fillStyle = i % 2 ? '#3cae4a' : '#7ad86a'; g.fillRect(lx | 0, (-10 + q * 1.4) | 0, 6, 3); } // lá rơi khắp vườn
  if (t > UT.intro && t < A_LIFT + 20) { const kk = clamp((t - UT.intro) / 10, 0, 1); cineText('VƯỜN ĐỊA ĐÀNG', 400, 110, 36, '#ffffff', kk); cineText('Gia Tuấn · đại tất sát', 400, 142, 16, '#ffd24a', kk); }
  if (t >= A_SLAM) { const q = t - A_SLAM, kk = ease(clamp(q / 26, 0, 1)), R0 = 430 * kk, fade = clamp((UT.end - t) / 40, 0, 1), cx = dm.x;
    g.globalAlpha = .55 * fade; g.fillStyle = '#7ad86a'; g.beginPath(); g.ellipse(cx, GY, R0 * 1.1, R0 * .8, 0, Math.PI, 0); g.fill(); g.globalAlpha = .85 * fade; g.fillStyle = '#f08ab0'; g.beginPath(); g.ellipse(cx, GY, R0 * .75, R0 * .5, 0, Math.PI, 0); g.fill();
    g.globalAlpha = fade; if (q < 14) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, GY, 120 + q * 20, 60 + q * 10, 0, Math.PI, 0); g.fill(); } for (let i = 0; i < 24; i++) { const an = i * .26, rr = R0 * (.4 + (i % 5) * .12); disc(cx + Math.cos(an) * rr, GY - Math.abs(Math.sin(an)) * rr * .6, 5, i % 3 ? '#f08ab0' : '#ffd24a'); } ring(cx, GY - 40, R0, Math.max(1, 10 - q / 6), '#ffffff'); g.globalAlpha = 1;
    if (q > 70) cineText('…Địa Đàng nở hoa.', 400, 196, 26, '#ffffff', clamp((q - 70) / 10, 0, 1) * fade); }
}
function ultDraw() {
  const u = ult, t = u.t;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt Gia Tuấn, chữ tên chiêu
    const adam = isAdam(), k = 3.6 + t * .01, gl = clamp((t - 10) / 20, 0, 1);
    g.fillStyle = adam ? '#0c2410' : '#060814'; g.fillRect(-40, -40, W + 80, H + 80);
    for (let i = 0; i < 6; i++) disc(400, 210, 300 - i * 40, adam ? `rgba(122,216,106,${.02 + i * .014 * gl})` : `rgba(143,216,255,${.02 + i * .014 * gl})`);
    stamp({ ...IDLES[adam ? 3 : 2], head: 4, shout: t > 34, cube: 0 }, adam ? 3 : 2, 400, 330 + 180 * k, u.f, k);
    cineText(t < 28 ? (adam ? 'Cám dỗ…' : 'Vì Trái Đất…') : (adam ? 'Địa Đàng!' : 'Khai hỏa!'), 400, 416, t < 28 ? 30 : 36, '#ffffff', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); if (t > UT.intro - 4) { g.fillStyle = `rgba(255,255,255,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  if (isAdam()) adamUltDraw(u, t); else heroUltDraw(u, t);
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(255,255,255,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
