/* Cảnh biến hình của Nhiệm: chạy nhanh hơn tiếng động.
 * 0 "Chậm quá.", đẩy kính, máy quay áp sát · set vào thế xuất phát, không khí bị hút vào · run nước rút trong đường hầm tốc độ, đồng hồ km/h tăng dần
 * wall chạm tường âm thanh, bị ghì lại · hit im bặt một nhịp, hình đảo màu và nứt · boom tường vỡ: MACH 1 · head cận mặt, gai tóc bật ra từng cái
 * eyes mở mắt, kính loé · ball hoá cầu gai xé ngang sân ba lượt · land giáng xuống · name thẻ tên · wave sóng âm hất địch · end
 * Hiệu lực (40 sát thương gốc, hất văng) giữ như cũ. Các hình gió, gai, chữ dùng chung với gio.js. */
const CUT = { set: 26, run: 52, wall: 124, hit: 146, boom: 156, head: 176, eyes: 218, ball: 236, land: 266, name: 272, wave: 312, end: 334 };
const GAI = 8, GAI_T = i => CUT.head + 6 + i * 4.4; // tám múi gai, bật từ đỉnh đầu vòng ra sau gáy
A1.cut0 = { n: 'Chậm quá.', k: [[8, { ...STANCE, aB: 128, fB: 178 }], [12, { ...STANCE, aB: 134, fB: 184, head: -4 }], [10, { torso: 34, head: -20, ...LOW, tL: -46, kL: -66, tR: 66, kR: -10, aB: -50, fB: -20, aF: -60, fF: -34 }], [400, { torso: 40, head: -24, ...LOW, tL: -50, kL: -70, tR: 70, kR: -12, aB: -58, fB: -30, aF: -66, fF: -40 }]] };
A2.cut1 = { n: '', k: [[CUT.land - CUT.boom, { al: 0, eye: 1 }], [9, { al: 1, eye: 1, torso: 44, head: -22, tL: -44, kL: -74, tR: 74, kR: -14, aB: -40, fB: -10, aF: 10, fF: 24, y: 6 }], [16, { eye: 1, torso: 26, head: -14, ...LOW, aB: -30, fB: 0, aF: -10, fF: 20 }], [12, { ...STANCE, eye: 1, aB: 132, fB: 182 }], [400, { ...STANCE, eye: 1 }]] };
const FRC = document.createElement('canvas'); FRC.width = W; FRC.height = H; const FRX = FRC.getContext('2d');
const grab = () => { FRX.setTransform(1, 0, 0, 1, 0, 0); FRX.clearRect(0, 0, W, H); FRX.drawImage(main.canvas, 0, 0, W, H); }; // chép khung hình đang có, để phóng to, làm nứt
const all = c => { g.fillStyle = c; g.fillRect(-80, -80, W + 160, H + 160); }, easeIn = k => k * k * k;

function startCut() { cut = { t: 0, sd: rnd(0, 99), px: 0 }; me.play('cut0'); $('name').textContent = 'Nhím Bạc'; }
function cutStep() {
  const c = cut, t = ++c.t, on = CUT; dark = t < on.ball ? 12 : 3; if (flash) flash--; if (shake) shake--;
  if (t === 3) say('Chậm quá.', 44); if (t > on.set && t < on.run && t % 5 === 0) shake = 4 + (t - on.set) / 5 | 0;
  if (t === on.run) { shake = 18; flash = 9; } if (t > on.run && t < on.wall && t % 9 === 0) shake = 3 + (t - on.run) / 9 | 0; if (t >= on.wall && t < on.hit && t % 3 === 0) shake = 9 + (t - on.wall) / 2 | 0;
  c.px += speedAt(t);
  if (t === on.boom) { me.form = 2; me.ap = 0; me.pose = { ...IDLE, al: 0 }; me.play('cut1'); flash = 12; shake = 34; }
  for (let i = 0; i < GAI; i++) if (t === Math.round(GAI_T(i))) shake = i === GAI - 1 ? 20 : 11;
  if (t === on.eyes) { flash = 9; shake = 14; }
  if (t === on.ball + 8 || t === on.ball + 17) shake = 12;
  if (t === on.land) { const x = me.x; flash = 10; shake = 40; crack(x, true); crack(x, true); debris(x, GY - 6, 10, '#5b6a8e'); debris(x, GY - 6, 6, '#12a5ea'); for (const d of [-1, 1]) dust(x, GY, 16, d, 13); mach(x, GY - 6, 1.57, 230, 2, 3);
    for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, k = i >> 1, px = x + d * (30 + k * 26), h = 92 - k * 10; add(46, q => { const z = q - k * 1.6; if (z < 0) return; const s = z < 4 ? ease(z / 4) : 1 - uq(z, 20, 34); if (s > .04) needle(px, GY - h * .28 * s, -1.57 + d * .4, h * s, 6 - k * .4, GIO[2]); }); } } // gai bạc mọc toả ra hai bên chỗ đáp
  if (t === on.wave) { hurt(me, [40, 420, 18, 'launch', 1]); flash = 8; shake = 24; const x = me.x; mach(x, GY - 50, 1.57, 280, 2, 4); mach(x, GY - 50, 0, 170); dust(x, GY, 22, 0, 13); crack(x, true); }
  if (t > on.wave) dm.step();
  if (t >= on.end) { cut = null; me.pose = { ...me.pose, al: 1 }; me.play('idle'); $('name').textContent = ''; say('Thử đuổi theo xem.', 70); }
}
function cutBack() { }
/* tốc độ khung cảnh trôi (px mỗi khung), và số trên đồng hồ */
const speedAt = t => t < CUT.run ? 0 : t < CUT.wall ? 12 + 78 * easeIn(uq(t, CUT.run, CUT.wall)) ** .6 : t < CUT.hit ? 92 : 0;
const kmh = t => Math.round(t < CUT.wall ? 1190 * uq(t, CUT.run, CUT.wall) ** 1.7 : lerp(1190, 1234, uq(t, CUT.wall, CUT.hit - 2)));
function big(pose, form, x, y, k, f = 1, tint, al = 1, rot = 0) { // vẽ người phóng to k lần, từng pixel vẫn vuông; (x, y) là chỗ chạm đất
  const s = pixelBody({ ...IDLE, ...pose }, form, tint); g.save(); g.globalAlpha *= al; g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot); g.scale(f * k, k); g.imageSmoothingEnabled = false; g.drawImage(s, -SX, -SY - s.lift); g.restore();
}
const sprintPose = (t, k) => k < .45 ? { ...runPose(t * 1.1), torso: 20 + k * 20, head: -12, eye: 1 } : { ...A2.run.f(t * 1.35), torso: 30 + k * 10, head: -20, eye: 1 };

/* đường hầm tốc độ: trời, hai lớp nhà bị kéo dài theo tốc độ, mặt đường, vệt gió */
function speedWorld(t, v, px, two) {
  const k = clamp(v / 90, 0, 1), sky = two ? ['#04203e', '#0a3f74', '#1577b8', '#46c3f0'] : ['#070b1a', '#0d1830', '#153054', '#245a86']; sky.forEach((c, i) => { g.fillStyle = c; g.fillRect(-80, -80 + i * 112 + (i ? 80 : 0), W + 160, 240); });
  for (const [sp, y0, h0, c, w] of [[.12, 300, 120, '#101c38', 90], [.34, 322, 84, '#0a1226', 64]]) { const L = w * (1 + k * 3.4), n = Math.ceil(W / L) + 3, o = px * sp % L, id = Math.floor(px * sp / L); g.fillStyle = c; for (let i = -1; i < n; i++) { const h = h0 * (.45 + hash(id + i + w) * .75); g.fillRect(Math.round(i * L - o), y0 - h, Math.ceil(L * .86), h + 60); } g.fillStyle = '#7fd8ff'; for (let i = -1; i < n; i++) for (let j = 0; j < 3; j++) { const q = hash((id + i) * 7 + j + w); if (q < .55) { g.globalAlpha = .5; g.fillRect(Math.round(i * L - o + q * L), Math.round(y0 - 14 - hash(q * 91) * h0 * .5), Math.round(4 + k * 70), 3); g.globalAlpha = 1; } } }
  g.fillStyle = '#0b1020'; g.fillRect(-80, 340, W + 160, 200); g.fillStyle = '#1f3a5c'; g.fillRect(-80, 340, W + 160, 3); for (let i = 0; i < 4; i++) { const y = 352 + i * i * 9 + i * 8, L = 210 + i * 130, o = px * (1 + i * .35) % L; g.fillStyle = i % 2 ? '#3f6f9c' : '#7fb4d8'; for (let x = -L; x < W + L; x += L) g.fillRect(Math.round(x - o), y, Math.round(26 + i * 18 + k * L * .55), 2 + i); }
  for (let i = 0; i < 14 + k * 30; i++) { const y = hash(i * 3 + 1) * 420, l = 50 + hash(i) * 120 + k * 260, sp = 1.1 + hash(i * 5) * .9, x = W + 260 - (px * sp + hash(i * 9) * 1400) % (W + 260 + l + 60); g.globalAlpha = .25 + k * .5; g.fillStyle = i % 4 ? '#a9d8f2' : '#ffffff'; g.fillRect(Math.round(x), Math.round(y), Math.round(l), i % 5 ? 2 : 4); } g.globalAlpha = 1;
}
function gauge(t, al) { // đồng hồ tốc độ, chữ không lật theo hướng mặt
  const v = kmh(t), hot = t >= CUT.wall, x = 772, y = 384, j = hot ? rnd(-2, 2) : 0; g.globalAlpha = al; g.textAlign = 'right'; g.lineJoin = 'round'; g.font = '900 58px "Segoe UI",sans-serif'; g.lineWidth = 10; g.strokeStyle = '#05070f'; const s = v.toLocaleString('de-DE'); g.strokeText(s, x - 76 + j, y + j); g.fillStyle = hot ? '#ffffff' : '#d4fbff'; g.fillText(s, x - 76 + j, y + j);
  g.font = '800 22px "Segoe UI",sans-serif'; g.lineWidth = 6; g.strokeText('km/h', x, y); g.fillStyle = '#35c8ff'; g.fillText('km/h', x, y); g.textAlign = 'left'; for (let i = 0; i < 24; i++) { const on = i < 24 * v / 1235; g.fillStyle = '#05070f'; g.fillRect(x - 243 + i * 10, y + 9, 9, 11); g.fillStyle = on ? i > 20 ? '#ffffff' : i > 14 ? '#7fe4ff' : '#35c8ff' : '#17324e'; g.fillRect(x - 242 + i * 10, y + 10, 7, 9); } g.globalAlpha = 1;
}
function cone(x, y, k, t, hot) { // không khí dồn trước mặt thành nón, càng nhanh càng khép lại
  for (let i = 0; i < 6; i++) { const w = lerp(150, 34, k) + i * lerp(46, 13, k), h = lerp(80, 128, k) + i * 14, o = (.15 + k * .75) * (1 - i / 7), jx = hot ? rnd(-3, 3) : 0; g.globalAlpha = o; g.strokeStyle = i === 0 ? '#ffffff' : i % 2 ? '#35c8ff' : '#d4fbff'; g.lineWidth = i ? 3 : 4 + k * 5; g.beginPath(); for (let j = 0; j <= 18; j++) { const q = -1 + j / 9, px = x + jx - Math.abs(q) ** 1.7 * w * (.5 + k * .35), py = y + q * h; j ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } g.globalAlpha = 1;
}
/* đầu dạng 2 mọc gai: mỗi múi quanh tâm đầu phóng ra riêng, lố rồi thu về */
const HCX = 43 * 2 - 14, HCY = 39 * 2 - 30; let WHITE2 = null;
function headGrow(t, k, x, y) {
  const c = HEADS[2][t < CUT.eyes ? 0 : 1], hx = x + (HCX - 86) * k, hy = y + (HCY - 78) * k;
  if (!WHITE2) { WHITE2 = document.createElement('canvas'); WHITE2.width = c.width; WHITE2.height = c.height; const q = WHITE2.getContext('2d'); q.drawImage(HEADS[2][1], 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#eafcff'; q.fillRect(0, 0, c.width, c.height); }
  const put = (im, s, al = 1) => { g.save(); g.globalAlpha = al; g.translate(hx, hy); g.scale(s, s); g.drawImage(im, -HCX * k, -HCY * k, c.width * k, c.height * k); g.restore(); }, all_ = t >= GAI_T(GAI - 1) + 4;
  if (all_) { const q = t - GAI_T(GAI - 1) - 4; put(c, 1 + .07 * Math.max(0, 1 - q / 7)); if (q < 6) put(WHITE2, 1 + .07 * Math.max(0, 1 - q / 7), 1 - q / 6); return; }
  for (let i = 0; i < GAI; i++) { const q = t - GAI_T(i); if (q < 0) continue; const a0 = -1.05 - i * .47, a1 = a0 - .5, s = q < 2.5 ? lerp(.62, 1.24, q / 2.5) : 1 + .24 * Math.max(0, 1 - (q - 2.5) / 6) * Math.cos((q - 2.5) * 1.1), RR = 900;
    g.save(); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a0 + .02) * RR, hy + Math.sin(a0 + .02) * RR); g.lineTo(hx + Math.cos((a0 + a1) / 2) * RR, hy + Math.sin((a0 + a1) / 2) * RR); g.lineTo(hx + Math.cos(a1) * RR, hy + Math.sin(a1) * RR); g.closePath(); g.clip(); put(c, s); if (q < 4) put(WHITE2, s, 1 - q / 4); g.restore();
    if (q < 9) { const am = (a0 + a1) / 2; for (let j = 0; j < 3; j++) { const an = am + (j - 1) * .17, d = (90 + q * 34) * k / 4.6; needle(hx + Math.cos(an) * d, hy + Math.sin(an) * d, an, 34 * (1 - q / 9), 5, GIO[2]); } } }
  face2(k, x, y, 1, 0, 1); // đầu dạng 1 nằm trên, gai mọc ra từ phía sau nên không lộ đường ghép; múi cuối bung xong thì cả đầu hoá bạc
  const w = uq(t, GAI_T(GAI - 1), GAI_T(GAI - 1) + 4); if (w > 0) put(WHITE2, 1, w);
}
function shards(q, k = 1) { // khung hình vừa chép vỡ thành mảnh bay ra khỏi màn hình
  const N = 20; for (let i = 0; i < N; i++) { const a0 = i / N * 6.283 + hash(i) * .12, a1 = (i + 1) / N * 6.283 + hash((i + 1) % N) * .12, r = i % 2 ? 190 : 620, am = (a0 + a1) / 2, d = q * (18 + hash(i * 3) * 22) * k, sp = (hash(i * 7) - .5) * q * .09;
    for (const [r0, r1] of [[0, r], [r, 620]]) { if (r1 <= r0) continue; const dd = d * (r0 ? 1.5 : 1), mx = 440 + Math.cos(am) * (r0 + r1) / 2, my = 215 + Math.sin(am) * (r0 + r1) / 2; g.save(); g.translate(mx + Math.cos(am) * dd, my + Math.sin(am) * dd + q * q * .35); g.rotate(sp); g.scale(1 + q * .03, 1 + q * .03); g.translate(-mx, -my); g.beginPath(); const P = (a, r_) => [440 + Math.cos(a) * r_, 215 + Math.sin(a) * r_]; g.moveTo(...P(a0, r0)); g.lineTo(...P(a0, r1)); g.lineTo(...P(a1, r1)); g.lineTo(...P(a1, r0)); g.closePath(); g.save(); g.clip(); g.drawImage(FRC, 0, 0); g.restore(); g.strokeStyle = '#eafcff'; g.lineWidth = 2; g.stroke(); g.restore(); } }
}
const barsN = k => { g.fillStyle = '#000'; g.fillRect(-80, -80, W + 160, 80 + 44 * k); g.fillRect(-80, H - 44 * k, W + 160, 80 + 44 * k); };

function cutDraw() {
  const t = cut.t, on = CUT, f = me.face; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const quake = () => { if (shake) g.translate(Math.round(Math.sin(t * 2.7) * shake * .4), Math.round(Math.cos(t * 3.9) * shake * .45)); }, mir = () => { if (f < 0) { g.translate(W, 0); g.scale(-1, 1); } };
  if (t < on.run) { // máy quay áp sát, thế giới mất màu, gió bị hút vào chân
    grab(); const z = 1 + 1.7 * soft3(uq(t, 2, 30)) + .5 * easeIn(uq(t, on.set, on.run)), cx = clamp(me.x + 16 * f, 400 / z, W - 400 / z), cy = clamp(GY - 62, 225 / z, H - 225 / z + 14), k = uq(t, on.set, on.run); all('#04060c'); g.save(); quake(); g.translate(400, 225); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(FRC, 0, 0);
    g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(110,115,125,${.85 * uq(t, 4, 20)})`; g.fillRect(-20, -20, W + 40, H + 40); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(6,16,36,${.4 * uq(t, 4, 20)})`; g.fillRect(-20, -20, W + 40, H + 40); g.imageSmoothingEnabled = false; if (k > 0) for (let i = 0; i < 3; i++) oval(me.x, GY - 1, 22 + ((t * 2.4 + i * 22) % 66), 4 + ((t * 2.4 + i * 22) % 66) * .16, 0, 1.4, i % 2 ? '#d4fbff' : '#35c8ff'); me.draw(); g = main;
    for (let i = 0; i < 26; i++) { const an = i * 2.399, r = k > 0 ? 170 - (t * (3 + k * 8) + i * 31) % 160 : 60 + hash(i) * 110, px = me.x + Math.cos(an) * r, py = GY - 44 + Math.sin(an) * r * .5; if (k > 0) needle(px, py, an + 2.5, 5 + k * 9, 1.1, GIO[1]); else { g.fillStyle = `rgba(220,240,255,${.7 * uq(t, 4, 16)})`; g.fillRect(px | 0, py | 0, 1.5, 1.5); } }
    g.restore(); if (t > 10 && t < 20) { const q = (t - 10) / 10, r = Math.sin(q * Math.PI) * 46, sx = 400 + (me.x + 9 * f - cx) * z, sy = 225 + (GY - 104 - cy) * z; g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const n = i * .785, m = i % 2 ? r * .12 : i % 4 ? r * .4 : r; g.lineTo(sx + Math.cos(n) * m, sy + Math.sin(n) * m); } g.fill(); } // kính loé
    if (k > .3) uFocus(400, 250, 300 - k * 90, 40, t >> 1, `rgba(170,216,242,${k * .4})`); barsN(uq(t, 0, 10));
  } else if (t < on.hit) { // nước rút
    const v = speedAt(t), k = uq(t, on.run, on.wall), w = uq(t, on.wall, on.hit), feet = t >= on.run + 22 && t < on.run + 38, foot = GY - 34; g.save(); mir(); g.translate(400, 225); g.rotate(-.05 * k - .02 * w); g.scale(1.07, 1.07); g.translate(-400, -225); quake();
    if (feet) { // chen một cú máy sát chân: giày nện xuống đường
      speedWorld(t, v * 1.6, cut.px * 1.7, false); const p = sprintPose(t * 1.1, k); for (let i = 2; i > 0; i--) big(sprintPose((t - i * 1.2) * 1.1, k), 1, 380 - i * 60, 404, 5.4, 1, 'rgba(90,190,240,.85)', .28); big(p, 1, 390, 404, 5.4); for (let i = 0; i < 16; i++) { const q = (t * 5 + i * 23) % 90 / 90; g.globalAlpha = 1 - q; g.fillStyle = i % 3 ? '#a9d8f2' : '#ffffff'; const s = Math.round(4 + hash(i) * 9); g.fillRect(Math.round(360 - q * (300 + hash(i) * 260)), Math.round(400 - Math.sin(q * 2.6) * (30 + hash(i * 3) * 110)), s, s); } g.globalAlpha = 1;
    } else {
      speedWorld(t, v, cut.px, w > .5); const K = 2.5, x = lerp(300, 430, soft3(k)) - w * 16 + (w ? rnd(-3, 3) * (1 + w) : 0), y = foot + Math.round(Math.sin(t * 1.4) * 2); cone(x + 112, y - 128, k, t, w > 0);
      for (let i = 4; i > 0; i--) if (k > .2) big(sprintPose(t - i * 1.3, k), 1, x - i * (16 + k * 34), y, K, 1, 'rgba(90,200,255,.9)', .34 * (1 - i / 5) * (.4 + k));
      const pop = w > 0 && (t % 7 < 2 || t > on.hit - 5) || k > .82 && t % 11 < 2; big(sprintPose(t, k), pop ? 2 : 1, x, y, K, 1, undefined); if (pop) big(sprintPose(t, k), 2, x, y, K, 1, 'rgba(215,250,255,.55)', 1); // gai chực bung ra, chớp thấy rồi mất
      for (let i = 0; i < 9; i++) { const q = (t * 4 + i * 19) % 70 / 70; g.globalAlpha = (1 - q) * .9; g.fillStyle = i % 3 ? '#a9d8f2' : '#ffffff'; const s = Math.round(3 + hash(i) * 6); g.fillRect(Math.round(x - 40 - q * (160 + k * 260)), Math.round(y - 4 - Math.sin(q * 3) * (12 + hash(i * 3) * 40)), s, s); } g.globalAlpha = 1;
      if (w > 0) { uFocus(x + 116, y - 128, 190 - w * 60, 44, t, `rgba(234,252,255,${.25 + w * .5})`); for (let i = 0; i < 9; i++) if (i / 9 < w * 1.2) { const an = -1.9 + i * .47, P = [[x + 122, y - 128]]; for (let j = 1; j < 6; j++) P.push([P[j - 1][0] + Math.cos(an + (hash(i * 9 + j) - .5) * 1.3) * 44, P[j - 1][1] + Math.sin(an + (hash(i * 5 + j) - .5) * 1.3) * 44]); pxl(P.slice(0, 2 + Math.ceil(w * 5)), 3, '#ffffff'); } } // không khí nứt
    }
    g.restore(); gauge(t, uq(t, on.run + 3, on.run + 10)); if (t < on.run + 6) all(`rgba(234,252,255,${1 - (t - on.run) / 6})`); barsN(1);
  } else if (t < on.boom) { // im bặt: nền trắng, bóng đen, vết nứt
    g.save(); mir(); const q = t - on.hit; if (q < 2) all('#000000'); else all('#ffffff'); const ink = q < 2 ? '#ffffff' : '#04060c'; big(sprintPose(on.hit, 1), q < 5 ? 1 : 2, 414, GY - 34, 2.5, 1, q < 2 ? 'rgb(255,255,255)' : 'rgb(4,6,12)'); for (let i = 0; i < 16; i++) { const an = i * .3927 + hash(i) * .2, P = [[536, 250]]; for (let j = 1; j < 9; j++) P.push([P[j - 1][0] + Math.cos(an + (hash(i * 9 + j) - .5) * .9) * 66, P[j - 1][1] + Math.sin(an + (hash(i * 5 + j) - .5) * .9) * 66]); pxl(P.slice(0, 2 + q), i % 3 ? 3 : 5, ink); } g.restore(); barsN(1); if (t === on.boom - 1) grab();
  } else if (t < on.head) { // tường vỡ
    const q = t - on.boom; all('#06203c'); g.save(); quake(); uFocus(440, 215, 60 + q * 9, 60, t, 'rgba(53,200,255,.75)'); uFocus(440, 215, 130 + q * 9, 30, t + 40, 'rgba(255,255,255,.8)'); for (let i = 0; i < 4; i++) { const r = q * 46 - i * 60; if (r > 0) oval(440, 215, r, r * .8, 0, 20 - i * 4, i % 2 ? '#35c8ff' : '#ffffff'); }
    for (let i = 0; i < 30; i++) { const an = i * .2094, d = 70 + q * (20 + hash(i) * 22); needle(440 + Math.cos(an) * d, 215 + Math.sin(an) * d * .8, an, 40 + hash(i * 3) * 40, 6, GIO[2]); } if (q < 16) shards(q); g.restore(); if (q > 1) slamText('MACH 1', q - 1, 1 - uq(t, on.head - 4, on.head), 262, 118); if (q < 4) all(`rgba(240,253,255,${1 - q / 4})`); barsN(1);
  } else if (t < on.ball) { // cận mặt: gai bật từng cái, rồi mở mắt
    const q = t - on.head, e = t - on.eyes; all('#040a18'); g.save(); mir(); quake(); const n = uq(t, on.head, on.eyes); uFocus(410, 225, 330 - n * 80, 44, t >> 1, `rgba(30,120,200,${.25 + n * .4})`); if (e >= 0) { uFocus(410, 225, 220 + e * 8, 40, t, 'rgba(53,200,255,.75)'); for (let i = 0; i < 3; i++) { const r = e * 34 - i * 70; if (r > 0) oval(410, 215, r, r * .72, 0, 10 - i * 2, i ? '#35c8ff' : '#ffffff'); } }
    const z = e < 0 ? 4 + n * .5 : 4.5 + .9 * Math.exp(-e / 3) + e * .025, hx = 440, hy = 270 + (q < 8 ? (1 - ease(q / 8)) * 260 : 0); headGrow(t, z, hx, hy);
    if (e >= 0) { const r = Math.sin(Math.min(1, (e + 1) / 13) * Math.PI) * 170; for (const dx of [-24, 50]) { g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const m = i % 2 ? r * .08 : i % 4 ? r * .3 : r; g.lineTo(hx + dx + Math.cos(i * .785) * m, hy - 8 + Math.sin(i * .785) * m); } g.fill(); } g.fillStyle = `rgba(212,251,255,${.8 * (1 - uq(e, 2, 14))})`; g.fillRect(-80, hy - 11, W + 160, 6); } // tia sáng quét ngang tròng kính
    g.restore(); if (q < 5) all(`rgba(234,252,255,${.8 * (1 - q / 5)})`); if (t > on.ball - 5) all(`rgba(234,252,255,${1 - (on.ball - t) / 5})`); barsN(1);
  } else { // trở lại sân
    const x = me.x, q = t - on.ball; if (shake && t < on.name + 14) { grab(); g.save(); quake(); g.drawImage(FRC, 0, 0); g.restore(); }
    if (t < on.land) { // cầu gai xé ngang sân ba lượt rồi giáng xuống
      g.fillStyle = 'rgba(4,8,20,.45)'; g.fillRect(0, 0, W, H); const L = [[-120, 330, 920, 250], [920, 170, -120, 90], [x - 420 * f, -160, x, GY - 26]], i = Math.min(2, q / 9 | 0), pass = j => { const [x0, y0, x1, y1] = L[j]; return j < 2 && f < 0 ? [W - x0, y0, W - x1, y1] : [x0, y0, x1, y1]; };
      for (let j = 0; j <= i; j++) { const [x0, y0, x1, y1] = pass(j), k = j < i ? 1 : uq(q, j * 9, j * 9 + (j === 2 ? 11 : 8)) ** (j === 2 ? 1.6 : 1), al = j < i ? 1 - uq(q, j * 9 + 8, j * 9 + 20) : 1; if (al <= 0) continue; const bx = lerp(x0, x1, k), by = lerp(y0, y1, k), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; g.globalAlpha = al; for (const [m, c] of [[34, 'rgba(11,95,168,.7)'], [23, '#35c8ff'], [10, '#ffffff']]) { const w = m * (j < i ? al : 1); g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0); g.lineTo(bx + nx * w, by + ny * w); g.lineTo(bx - nx * w, by - ny * w); g.fill(); } g.globalAlpha = 1;
        if (j === i) { silver(bx, by, 30, t * .9 * f); for (let n = 0; n < 3; n++) oval(bx - dx / l * (36 + n * 40), by - dy / l * (36 + n * 40), 9, 50 - n * 9, Math.atan2(dy, dx), 4 - n, n ? '#35c8ff' : '#ffffff'); } }
      if (i === 2) uFocus(x, GY - 40, 200 - (q - 18) * 6, 40, t, 'rgba(120,215,255,.5)'); if (q < 5) all(`rgba(234,252,255,${1 - q / 5})`);
    } else { const n = t - on.land, r = 190 * ease(uq(n, -1, 12)), al = 1 - uq(n, 4, 13); if (al > 0) { g.globalAlpha = al * .85; for (const [m, c] of [[1.15, 'rgba(11,95,168,.5)'], [1, '#35c8ff'], [.82, '#d4fbff'], [.62, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, GY + 4, r * m, r * m * .62, 0, Math.PI, 0); g.fill(); } g.globalAlpha = 1; if (n > 2) { me.draw(); g = main; } }
      if (t < on.wave) for (let i = 0; i < 12; i++) { const z = (n * 2.2 + i * 11) % 80, a = i * 2.4; g.globalAlpha = 1 - z / 80; needle(x + Math.cos(a) * (22 + i * 3), GY - 10 - z * 1.7, -1.57, 6, 1.2, GIO[2]); } g.globalAlpha = 1; if (t > on.wave - 16 && t < on.wave) { const k = uq(t, on.wave - 16, on.wave); for (let i = 0; i < 3; i++) oval(x, GY - 50, (1 - k) * (150 + i * 40) + 14, ((1 - k) * (150 + i * 40) + 14) * .7, 0, 2 + k * 3, i % 2 ? '#35c8ff' : '#ffffff'); } } // khí thu lại trước khi nổ
    const out = uq(on.end - t, 0, 10); if (t >= on.name) { const n = t - on.name, cx = x < 400 ? 586 : 214, s = n < 7 ? 1 + (1 - n / 7) ** 2 * 1.8 : 1; g.save(); g.globalAlpha = Math.min(1, n / 4) * out; g.translate(cx + (n >= 7 && n < 13 ? (n % 2 ? 3 : -3) : 0), 176); g.transform(s, 0, -.2 * s, s, 0, 0); const L = 370 * ease(uq(n, 1, 10)); g.fillStyle = '#0b5fa8'; g.fillRect(-L / 2, -44, L, 90); g.fillStyle = '#35c8ff'; g.fillRect(-L / 2, 42, L, 5); g.fillStyle = 'rgba(255,255,255,.28)'; const gx = -260 + n * 22; g.save(); g.beginPath(); g.rect(-L / 2, -44, L, 90); g.clip(); g.fillRect(gx, -44, 26, 90); g.fillRect(gx + 36, -44, 8, 90); g.restore();
      g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 46px "Segoe UI",sans-serif'; g.lineWidth = 9; g.strokeStyle = '#05070f'; g.strokeText('NHÍM BẠC', 0, 6, 340); g.fillStyle = '#ffffff'; g.fillText('NHÍM BẠC', 0, 6, 340); g.font = '800 17px "Segoe UI",sans-serif'; g.fillStyle = '#d4fbff'; g.globalAlpha *= uq(n, 8, 14); g.fillText('SIÊU THANH · Nhiệm', 0, 32, 340); g.restore(); g.textAlign = 'left'; }
    barsN(out);
  }
  if (flash > 4 && t >= on.land) all(`rgba(235,250,255,${(flash - 4) / 10})`); g.restore();
}
