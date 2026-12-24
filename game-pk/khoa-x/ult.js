// Đại tất sát của KhoaX dạng 2 (3 vạch, S+I): "Hắc Nhật".
// Cận mặt Hắc Vương, mắt bừng sáng; bay lên triệu mặt trời đen giữa vòng rune, tia hắc quang từ mặt trời quét qua lại, mỗi lần qua địch là một đòn;
// cuối cùng mặt trời sụp xuống nuốt địch rồi nổ tung thành rừng tinh thể. Tổng sát thương 360 như các tuyệt kỹ khác.
const UT = { intro: 50, B0: 120, end: 350 };
const SWEEPS = 6, GAPB = 28, HIT = 30, FINAL = 360 - HIT * SWEEPS;
const SLAM = UT.B0 + GAPB * SWEEPS + 8;
const beamAngle = (t, tg, o) => { const base = Math.atan2((GY - 80 - (tg.alt || 0)) - o[1], (tg.x - o[0])), s = (tg.x - o[0]) >= 0 ? 1 : -1; return [base, .95 * Math.sin((t - UT.B0) * Math.PI / GAPB)]; };
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Hắc Nhật';
  me.alt = me.vy = 0; me.x = clamp(400 - 230 * f, 90, W - 90); me.face = f; dm.face = -f; dm.x = clamp(400 + 200 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
}
const sunAt = t => { const f = ult.f, o = [me.x + 26 * f, GY - 292], k = ease(clamp((t - SLAM + 14) / 14, 0, 1)) ** 2; return [lerp(o[0], dm.x, k), lerp(o[1], GY - 80, k)]; }; // mặt trời đen treo trên đầu, cuối cảnh lao xuống địch
const beamOrigin = () => sunAt(0), UP = t => 46 * ease(clamp((t - UT.intro) / 40, 0, 1)) * clamp((UT.end - t) / 40, 0, 1);
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t === 2) thud(.3); if (t === UT.intro) { shake = 10; thud(.7); zapSfx(); }
  me.face = f; me.alt = UP(t); cloth(me);
  if (t > UT.intro && alive && !['hit', 'launch', 'down'].includes(dm.an)) dm.play('hit');
  if (alive && t > UT.intro) dm.alt = t < SLAM ? Math.sin(t / 6) * 4 : Math.max(0, dm.alt - 18);
  const wave = Math.sin(t / 7) * 4, A = { ...me.base(), torso: -10, head: -14, aF: 138 + wave, fF: 162 + wave, aB: -64 - wave, fB: -40, cp: 1, sh: 1, glow: 1, tL: 2, kL: -52, tR: 26, kR: -18 }, B = { ...A, torso: 24, head: -10, aF: 52, fF: 48, aB: -84, fB: -70, tL: -34, kL: -66, shout: 1, x: 10 }, k = clamp((t - SLAM + 18) / 7, 0, 1);
  me.pose = mix({ ...mix(A, B, ease(k)), shout: t > UT.B0 && t < UT.B0 + 30 || k > .2 ? 1 : 0 }, me.base(), ease(clamp((t - UT.end + 45) / 40, 0, 1)));
  if (t > UT.intro && t < UT.B0 && t % 10 === 0) hum();
  if (t === UT.B0) { flash = 10; shake = 14; thud(.9); whoosh(); }
  if (t > UT.B0 && t < SLAM && t % 6 === 0) { shake = Math.max(shake, 5); zapSfx(); }
  for (let i = 1; i <= SWEEPS; i++) if (t === UT.B0 + GAPB * i) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.5); shake = Math.max(shake, 12); rend(dm.x, GY - 78 - (dm.alt || 0), 50); }
  if (t === SLAM) { flash = 24; shake = 34; thud(1); whoosh(); dm.alt = 0; crack(dm.x, true, HC.l); debris(dm.x, GY - 6, 16, '#14251f'); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; shatter(dm.x, GY - 80, 230, 30);
    spikes(dm.x, [[0, 150, 22, 0, 0], [-34, 128, 19, -.2, 2], [36, 132, 19, .2, 2], [-72, 100, 17, -.36, 4], [74, 104, 17, .36, 4], [-112, 72, 14, -.5, 7], [114, 74, 14, .5, 7], [-150, 46, 11, -.62, 10], [152, 48, 11, .62, 10]], 50); fling(dm, 12 * f, 10); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
function sunBack(t) { // vòng rune khổng lồ và quầng sáng sau mặt trời đen
  const [x, y] = sunAt(t), k = ease(clamp((t - UT.intro) / 50, 0, 1)) * clamp((SLAM + 6 - t) / 14, 0, 1); if (k <= 0) return;
  for (let i = 0; i < 18; i++) { const a = i * .349 + t * .008, r1 = 60 * k, r2 = (150 + (i % 3) * 60) * k; g.globalAlpha = .16; poly([[x + Math.cos(a - .05) * r1, y + Math.sin(a - .05) * r1], [x + Math.cos(a) * r2, y + Math.sin(a) * r2], [x + Math.cos(a + .05) * r1, y + Math.sin(a + .05) * r1]], HC.l); } g.globalAlpha = 1;
  rune(x, y, 104 * k, 1, 1, t * 1.4, .9); rune(x, y, 150 * k, 1, 1, -t, .4);
}
function sunFront(t) { const [x, y] = sunAt(t), k = ease(clamp((t - UT.intro) / 60, 0, 1)); if (t < SLAM + 2) hole(x, y, Math.max(2, (34 + Math.sin(t / 3) * 2) * k + clamp((t - SLAM + 14) / 14, 0, 1) * 16), t, ult.f); }
function beamDraw(t) { // tia hắc quang từ mặt trời quét qua đất
  const o = beamOrigin(), [base, off] = beamAngle(t, dm, o), th = base + off * ult.f * .62, al = clamp((t - UT.B0) / 8, 0, 1) * clamp((SLAM - 14 - t) / 8, 0, 1); if (al <= 0) return;
  const len = Math.min(1100, Math.sin(th) > .05 ? (GY + 4 - o[1]) / Math.sin(th) : 1100), c = Math.cos(th), s = Math.sin(th), nx = -s, ny = c, ex = o[0] + c * len, ey = o[1] + s * len;
  for (const [w, q] of [[25, HC.k], [19, HC.g], [13, HC.k], [8, HC.l], [3.5, HC.w]]) { const v = w * (.92 + .1 * Math.sin(t * 1.3)) * al; poly([[o[0] + nx * v * .45, o[1] + ny * v * .45], [ex + nx * v, ey + ny * v], [ex - nx * v, ey - ny * v], [o[0] - nx * v * .45, o[1] - ny * v * .45]], q); }
  for (let i = 0; i < 14; i++) { const q = (t * 16 + i * 71) % len, r = Math.sin(i * 5 + t / 3) * 26 * al; hcell(o[0] + c * q + nx * r, o[1] + s * q + ny * r, i % 3 ? 4 : 6, i % 4 ? HC.l : HC.p); }
  if (len < 1000) { oval(ex, GY, 34 * al, 8 * al, 4, HC.w); for (let i = 0; i < 7; i++) crystal(ex + (i - 3) * 13, GY + 4, (14 + 14 * hash(i + (t >> 2))) * al, 5, -1.5708 + (i - 3) * .2, 1); if (t % 4 === 0) debris(ex, GY - 4, 1, '#14251f'); }
}
function ultDraw() {
  const u = ult, t = u.t, f = u.f;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt, vòng rune quay sau đầu, mắt kéo vệt sáng
    const k = 2.3 + t * .006; g.fillStyle = '#020a06'; g.fillRect(-40, -40, W + 80, H + 80); for (let i = 0; i < 6; i++) disc(400, 215, 320 - i * 44, `rgba(31,196,118,${.03 + i * .014})`);
    rune(400, 215, 190 + t, 1, 1, t * 2, .8); for (let i = 0; i < 26; i++) { const q = (t * 7 + i * 37) % 480; hcell(400 + Math.sin(i * 7.3) * 380, 450 - q, i % 3 ? 6 : 10, i % 5 ? HC.g : HC.p); }
    stamp({ ...me.base(), y: 0, torso: 0, head: 4, aF: 10, fF: 40, aB: -20, fB: 0, glow: t > 14 ? 1 : 0, shout: t > 30 ? 1 : 0, cp: 1 }, 2, 400 - 20 * f, 212 + 192 * k, f, k);
    if (t > 14) { const e = ease(clamp((t - 14) / 10, 0, 1)); g.globalAlpha = .8 * (1 - clamp((t - 34) / 14, 0, 1)); for (const s of [-1, 1]) poly([[400, 214], [400 + s * 420 * e, 211], [400, 209]], HC.l); g.globalAlpha = 1; }
    g.setTransform(1, 0, 0, 1, 0, 0); bars(1); cineText(t < 26 ? 'Ngươi đã chọc giận bóng tối…' : 'HẮC NHẬT!', 400, 432, t < 26 ? 26 : 36, '#e6fff0', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1)); // phụ đề vẽ sau, nằm gọn trong viền đen dưới
    if (t > UT.intro - 4) { g.fillStyle = `rgba(255,255,255,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(0,6,3,${t < SLAM ? .62 : .4})`; g.fillRect(-40, -40, W + 80, H + 80);
  sunBack(t); if (t < UT.B0) for (let i = 0; i < 16; i++) { const q = (t * 3 + i * 47) % 330; g.globalAlpha = 1 - q / 330; crystal(60 + (i * 137) % 680, GY - q, 8 + i % 3 * 5, 3 + i % 3, -1.57 + Math.sin(i + t / 20) * .5); } g.globalAlpha = 1; // đá vụn bị hút lên trời
  for (const q of fx) if (q.under) q.draw(q.t);
  me.draw(); if (t >= UT.B0 && t < SLAM) beamDraw(t); dm.draw(t >= UT.B0 && t < SLAM && (t - UT.B0 + 4) % GAPB < 5 ? 'rgba(200,255,225,.9)' : undefined); handGlow(me); sunFront(t);
  for (const q of fx) if (!q.under) q.draw(q.t);
  if (t >= SLAM) { const q = t - SLAM, fade = clamp((UT.end - t) / 24, 0, 1); if (q < 10) { disc(dm.x, GY - 80, 90 + q * 34, `rgba(230,255,240,${.9 - q * .09})`); } g.globalAlpha = fade * clamp(1 - q / 36, 0, 1); oval(dm.x, GY - 80, 60 + q * 13, 50 + q * 10, 6, HC.l); g.globalAlpha = 1;
    if (q > 26) cineText('BÓNG TỐI NUỐT TẤT CẢ.', 400, 150, 28, '#e6fff0', clamp((q - 26) / 10, 0, 1) * fade); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(230,255,240,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
