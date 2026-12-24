/* Nhiệm: hai cảnh phim của dạng 2.
 *   Biến hình          0 chạy tại chỗ, nhanh dần · 34 dép văng · 54 vân lưới từ quần đùi lan khắp người · 104 sét đánh: thành dạng 2 · 118 gai bật khỏi chân
 *                      134 sét khắc số 7 lên ngực · 164 khói tan, chống hông, một chiếc dép rơi xuống cạnh chân · 196 thẻ tên · 238 sóng đẩy địch · 262 hết
 *   Siêu Phẩm Phút 90  0 tiếng còi, đồng hồ 90+7, ba khung truyện tranh · 84 giậm gót, khung thành tơ mọc lên · 124 quấn địch thành quả bóng · 156 bảy Nhiệm chuyền nhau
 *                      254 bóng lên trời, ngả bàn đèn · 288 đứng hình trước con số 7 · 312 sút · 332 lưới căng · 346 nổ, VÀO! · 384 Siuuu · 456 hết */
const CUT_END = 262, C_WEB = 54, C_FORM = 104, C_SPIKE = 118, C_SEVEN = 134, C_OUT = 164, C_CARD = 196, C_WAVE = 238;
const suitCv = document.createElement('canvas'); suitCv.width = BW; suitCv.height = BH; const suitCx = suitCv.getContext('2d');
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; if (t === 2) say('Chậm quá.', 44); if (t > 20 && t < C_FORM && t % 6 === 0) shake = 3 + t / 14 | 0;
  if (t === C_WEB) tieng('to', me.x, 1, .8); if (t === C_SPIKE) tieng('gai', me.x, 1); if (t === C_SEVEN || t === C_WAVE) tieng('set', me.x, 1);
  if (t === C_FORM) { tieng('set', me.x, 1, .7); me.form = 2; me.ap = 0; me.da = 0; me.pose = { ...IDLE }; me.play('idle'); me.calm = 1; flash = 9; shake = 26; }
  if (t === C_SPIKE || t === C_SEVEN || t === C_SEVEN + 9) shake = 12; if (t === C_OUT + 4) say('Lộn sân rồi.', 46);
  if (t === C_WAVE) { hurt(me, [40, 420, 18, 'launch', 1]); flash = 6; shake = 20; const x = me.x; quake(x, 300, 2, 30); shock(x, GY - 50, 12, 150, 16); mach(x, GY - 50, 0, 150, 2); dust(x, GY, 22, 0, 13); crack(x, true); }
  if (t > C_WAVE) dm.step(); if (t >= CUT_END) { cut = null; me.pose = { ...IDLE, ...HIP_ }; }
}
function cutBack() { }
const chest = (pose, f) => { pixelBody({ ...IDLE, ...pose }, 2); const y = spr.hipAt[1], a = ((pose.torso ?? IDLE.torso) - STAND.torso) * R, dx = Math.sin(a) * 18, dy = -Math.cos(a) * 18; return [(dx + 1.5) * f, y - SY + dy]; }; // chỗ số 7 trên ngực, tính từ hông theo độ nghiêng thân
const posed = (pose, fn) => { const K = [me.pose, me.bare]; me.pose = { ...IDLE, ...pose }; me.bare = 1; fn(); [me.pose, me.bare] = K; };
function sandal(x, y, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = OUT; g.fillRect(-8, -3, 17, 7); g.fillStyle = '#d9cfbe'; g.fillRect(-7, -1, 15, 3); g.fillStyle = '#8a7a66'; g.fillRect(-7, 2, 15, 1); g.fillStyle = '#efe8da'; g.fillRect(-1, -4, 6, 4); g.restore(); }
function cutDraw() {
  const t = cut.t, f = me.face, X = me.x; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const full = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); }, out = uq(CUT_END - t, 0, 22);
  if (t < C_CARD) {
    full(`rgba(9,7,18,${uq(t, 0, 8)})`); const z = t < C_FORM ? 2 + t * .012 : t < C_OUT ? 3 : lerp(3, 2.5, uq(t, C_OUT, C_CARD)), two = t >= C_FORM, j = shake ? rnd(-shake, shake) * .3 : 0, at = (x, y) => [400 + (x - X) * z, 392 + (y - GY) * z]; // máy quay bám người
    uFocus(400, 230, two ? 190 : 300 - t, 34, t >> 1, two ? 'rgba(255,160,40,.3)' : `rgba(207,226,240,${.08 + t * .003})`);
    if (!two) for (let i = 0; i < 30; i++) { const y = (i * 53 + 17) % H, l = 60 + hash(i) * 200 * (.4 + t / 90), x = f > 0 ? W + 200 - ((t * (12 + t * .3) + i * 131) % (W + 500)) : ((t * (12 + t * .3) + i * 131) % (W + 500)) - 300; pxl([[x, y], [x + l, y]], i % 3 ? 2 : 3, i % 3 ? 'rgba(169,196,222,.4)' : '#eef8ff'); }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 393, W, 2);
    g.save(); g.translate(400 + j, 392 + j); g.scale(z, z); g.translate(-X, -GY);
    if (!two) { const sp = 1 + t * .028, P = { ...runPose(t * sp), eye: 1 }; for (let i = 3; i; i--) posed(runPose(t * sp - i * 1.1), () => me.draw('rgb(207,226,240)', .16)); me.hotNow = uq(t, 10, 60); posed(P, () => me.draw()); me.hotNow = 0;
      if (t > C_WEB) { const r = uq(t, C_WEB, C_FORM - 6) * 92, s = pixelBody({ ...IDLE, ...P }, 1); suitCx.globalCompositeOperation = 'source-over'; suitCx.clearRect(0, 0, BW, BH); suitCx.drawImage(s, 0, 0); suitCx.globalCompositeOperation = 'source-in'; const hy = SY - 42; const G_ = suitCx.createRadialGradient(SX, hy, 0, SX, hy, Math.max(1, r)); G_.addColorStop(0, 'rgba(190,60,48,.95)'); G_.addColorStop(.8, 'rgba(190,60,48,.9)'); G_.addColorStop(1, 'rgba(190,60,48,0)'); suitCx.fillStyle = G_; suitCx.fillRect(0, 0, BW, BH); suitCx.globalCompositeOperation = 'source-atop'; const keep = g; g = suitCx; mesh(SX, hy, 110, 16, 11, 1, 'rgba(40,12,16,.85)', 1); g = keep; g.save(); g.translate(Math.round(X), GY); g.scale(f, 1); g.drawImage(suitCv, -SX, -SY); g.restore(); oval(X, GY - 42, r, r, 0, 2, 'rgba(255,240,220,.7)'); } // vân lưới của quần đùi lan ra
      if (t > 46) for (const [d, v] of [[1, 5], [-1, 4]]) { const q = t - 46 - (d < 0 ? 4 : 0); if (q > 0) sandal(X + d * q * 3.4 * f, GY - 6 - v * q + .11 * q * q, q * .5 * d); } }
    else { const q = t - C_FORM, still = q < 14, P = q < 60 ? { ...SIU, torso: 8, head: 12, aF: -40, fF: -20, aB: 40, fB: 60, eye: 1, no7: t < C_SEVEN + 18 } : { ...HIP_, eye: 1 };
      for (let i = 0; i < 8; i++) { const s = (t >> 1) * 5 + i * 11, an = hash(s) * 6.283; if (q < 74) zap(X + Math.cos(an) * 24, GY - 54 + Math.sin(an) * 44, X + Math.cos(an) * (48 + hash(s + 2) * 40), GY - 54 + Math.sin(an) * (66 + hash(s + 3) * 30), 1, s, 9); }
      if (q < 16) for (let i = 0; i < 3; i++) zap(X + (i - 1) * 14, GY - 300, X + (i - 1) * 5, GY - 40, 5 - i, t + i * 9, 26); posed(P, () => me.draw(still ? 'rgb(16,8,14)' : undefined)); // sét đánh: chỉ còn bóng đen
      if (still) for (let i = 0; i < 9; i++) slab(X - 14 + hash(i + t) * 30, GY - 96 - hash(i * 3 + t) * 16, 3, LUA[1 + i % 4]); // tóc bạc cháy thành đen
      if (t >= C_SPIKE && t < C_SPIKE + 30) { const u = uq(t, C_SPIKE, C_SPIKE + 5), v = 1 - uq(t, C_SPIKE + 16, C_SPIKE + 30); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) needle(X + s * (17 + i * 1.4), GY - 50 + i * 8, s > 0 ? -.25 : 3.39, (17 + (i % 2) * 7) * u * v, 3, NGA); } // gai bật khỏi hai chân
      if (t >= C_SEVEN && t < C_OUT + 10) { g.globalAlpha = 1 - uq(t, C_OUT - 6, C_OUT + 10); { const [cx, cy] = chest(P, f), s = lerp(30, 8, ease(uq(t, C_SEVEN + 9, C_SEVEN + 18))); seven(X + cx, GY + cy, s, uq(t, C_SEVEN, C_SEVEN + 6), uq(t, C_SEVEN + 9, C_SEVEN + 15), t >> 1); } g.globalAlpha = 1; }
      if (t > C_OUT - 16) for (let i = 0; i < 16; i++) { const u = uq(t, C_OUT - 16, C_CARD + 6), s = i % 2 ? 1 : -1; g.globalAlpha = .7 * (1 - u); slab(X + s * (10 + i * 4 + u * 60), GY - 6 - (i % 5) * 9 - u * 30, 22 * (1 - u * .5), i % 3 ? '#8f8494' : '#d9d2dc'); } g.globalAlpha = 1;
      if (t > C_OUT + 8) { const q2 = t - C_OUT - 8, y = q2 < 12 ? GY - 5 - 150 * (1 - (q2 / 12) ** 2) : GY - 5 - Math.max(0, 9 - Math.abs(q2 - 17) * 1.8); sandal(X + 46 * f, y, q2 < 12 ? q2 * .5 : q2 < 22 ? .4 : 0); } }
    g.restore(); if (!two && t > 40 && t % 7 < 2) { const [x, y] = at(X, GY - 50); uFocus(x, y, 120, 18, t, 'rgba(255,255,255,.35)'); }
    if (t < C_FORM + 6 && two) full(`rgba(255,246,220,${.8 * (1 - (t - C_FORM) / 6)})`); const b = 46 * uq(t, 0, 8); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + b); g.fillRect(-60, H - b, W + 120, b + 60);
  } else { // về sân, thẻ tên
    const q = t - C_CARD, x = me.x < 400 ? 590 : 210, s = ease(uq(q, 0, 9)); g.fillStyle = `rgba(9,7,18,${.35 * out})`; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, 44 * out); g.fillRect(0, H - 44 * out, W, 44 * out); g.globalAlpha = out;
    g.save(); g.translate(x + (1 - s) * 420 * (me.x < 400 ? 1 : -1), 196); g.transform(1, 0, -.2, 1, 0, 0); g.fillStyle = '#9c1f1a'; g.fillRect(-176, -42, 352, 86); g.fillStyle = '#ffb52e'; g.fillRect(-176, 42, 352, 5); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 40px "Segoe UI",sans-serif'; g.fillText('NHÍM SÉT', -20, 2, 290); g.font = '800 17px "Segoe UI",sans-serif'; g.fillStyle = '#ffe07a'; g.fillText('SỐ 7 · Nhiệm', -20, 28, 290); g.restore(); seven(x + (1 - s) * 420 * (me.x < 400 ? 1 : -1) + 138, 196, 62, 1, 1, t >> 1, out); g.globalAlpha = 1; g.textAlign = 'left';
  }
  g.restore();
}

/* ---------- Siêu Phẩm Phút 90 ---------- */
const M9 = { stomp: 84, wrap: 124, pass: 156, loft: 254, still: 288, shoot: 312, net: 332, boom: 346, siu: 384, end: 456 }, BIKE = { air: 1, rot: -98, y: -20, torso: -8, head: 14, tR: 112, kR: 104, tL: 30, kL: -44, aF: -58, fF: -40, aB: -20, fB: 0, eye: 1 };
const PASSES = [[-250, 0], [150, 30], [-120, 84], [210, 10], [-200, 62], [70, 112], [-60, 0], [30, 150]]; // chỗ đứng của bảy Nhiệm, điểm cuối là chỗ bóng bay lên
const PASSP = [volt(98, 92, -24), { ...HIP_, air: 1, torso: -28, tR: 122, kR: 114, tL: 34, kL: -52, eye: 1 }, { ...MULE, y: 0 }, volt(60, 56, -12), { ...HIP_, air: 1, torso: -40, tR: 104, kR: 98, tL: 44, kL: -46, eye: 1 }, { ...HIP_, air: 1, torso: 8, tR: 66, kR: 60, tL: 20, kL: -60, eye: 1 }, volt(134, 128, -30)];
function startGoal(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; dm.face = -f; a.x = 400 - 294 * f; dm.x = 400 + 70 * f; a.alt = dm.alt = a.vy = dm.vy = 0; a.bkx = null; a.bu = a.met = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { kind: 'goal', t: 0, f, gx: 400 + 256 * f, ball: 0, bx: dm.x, by: GY - 54, br: 0, stop: 0, z: 1, C: [400, 225], links: [], pull: 0, rt: 0 }; $('name').textContent = 'Siêu Phẩm Phút 90'; say('Phút chín mươi cộng bảy.', 70);
}
const bikeFoot = f => footAt({ ...IDLE, ...BIKE }, 400 - 46 * f, 128, -f).foot; // mu bàn chân lúc ngả bàn đèn: bóng nằm đúng chỗ này
const passAt = i => [400 + PASSES[i][0] * ult.f + (i < 7 ? 34 * ult.f : 0), GY - 40 - PASSES[i][1]];
const low = z => GY - 172 / z; // tâm máy quay để hai bàn chân luôn nằm trên dải đen dưới
function goalStep() {
  const u = ult, a = me, f = u.f; u.rt++; T++; a.life++; if (shake) shake--; if (flash) flash--; if (u.stop) { u.stop--; return; } const t = ++u.t, pose = (p, k = .3) => { a.pose = mix(a.pose, { ...IDLE, ...p }, k); }, bump = (d, kind, an, soft) => { HITDIR = { a: an, y: u.by, x: u.bx }; const x = dm.x; hurt(a, [d, 9999, 0, kind || 0, 1], 'ult'); HITDIR = null; dm.x = x; };
  if (t < 30) pose(HIP_); else if (t < 60) pose({ ...STANCE, torso: -4, aF: 60, fF: 172, aB: 40, fB: 96, eye: 1 }, .25); else if (t < M9.stomp - 8) pose({ ...HIP_, eye: 1 }); else if (t < M9.stomp) pose(volt(118, 10, -10), .4);
  if (t === M9.stomp) { tieng('set', a.x, 1, .7); a.pose = { ...IDLE, ...volt(30, 4, 14) }; shake = 24; quake(a.x, 380, 2, 34); crack(a.x + 16 * f, true); shock(a.x, GY - 10, 10, 110, 14); say(''); } if (t > M9.stomp + 14 && t < M9.wrap) pose(volt(104, 98, -30), .3);
  if (t === M9.wrap) { tieng('to', a.x, 1); u.hook = 1; shake = 8; bump(20, 0, 0); } if (t > M9.wrap && t < M9.pass) { u.br = ease(uq(t, M9.wrap, M9.wrap + 22)) * 47; u.by = lerp(GY - 54, passAt(0)[1] - 6, uq(t, M9.wrap, M9.pass)); u.bx = lerp(dm.x, passAt(0)[0], soft3(uq(t, M9.wrap + 14, M9.pass))); pose({ ...HIP_, torso: -6, eye: 1 }, .3); }
  if (t >= M9.pass && t < M9.loft) { const q = t - M9.pass, i = Math.min(6, q / 14 | 0), k = (q % 14) / 13, A = passAt(i), B = passAt(i + 1); u.i = i; u.bx = lerp(A[0], B[0], k); u.by = lerp(A[1], B[1], k) - Math.sin(k * 3.14) * 16; u.spin = (u.spin || 0) + .5; if (q % 14 === 0) { tieng('sut', A[0], .9, .9 + i * .07); bump(30, 0, Math.atan2(B[1] - A[1], B[0] - A[0])); u.links.push([A, B, t]); shake = 8 + i * 2; mach(A[0], A[1], Math.atan2(B[1] - A[1], B[0] - A[0]), 40 + i * 6, 2, 2); shock(A[0], A[1], 4 + i, 40 + i * 6, 8); star7(A[0], A[1], 22 + i * 4); } }
  if (t >= M9.loft && t < M9.shoot) { const k = ease(uq(t, M9.loft, M9.still)), B = passAt(7), F = bikeFoot(f); u.bx = lerp(B[0], F[0], k); u.by = lerp(B[1], F[1] - 42, k); a.x = 400 - 46 * f; a.alt = 128 * k; a.face = -f; a.pose = { ...IDLE, ...BIKE, rot: lerp(0, BIKE.rot, k), tR: lerp(20, BIKE.tR, uq(t, M9.still - 8, M9.still)), kR: lerp(-30, BIKE.kR, uq(t, M9.still - 8, M9.still)) }; }
  if (t === M9.still) { shake = 14; u.stop = 2; u.C = [400 + 10 * f, 200]; u.z = 1.25; }
  if (t === M9.shoot) { tieng('sut', a.x, 1, .75); tieng('sieu', a.x, .9); shake = 30; flash = 5; mach(u.bx, u.by, Math.atan2(GY - 80 - u.by, u.gx - u.bx), 120, 2, 4); }
  if (t > M9.shoot && t <= M9.net) { const k = uq(t, M9.shoot, M9.net) ** 1.5, F = bikeFoot(f); u.bx = lerp(F[0], u.gx + 14 * f, k); u.by = lerp(F[1] - 42, GY - 78, k); shake = 10; }
  if (t > M9.net && t < M9.boom) { u.pull = ease(uq(t, M9.net, M9.boom)); u.bx = u.gx + (14 + 58 * u.pull) * f; shake = 6 + u.pull * 14 | 0; }
  if (t === M9.boom) { tieng('no', u.gx, 1, .7); tieng('set', u.gx, 1); tieng('reo', 400, 1.2); u.br = 0; u.pull = 0; u.gone = 1; flash = 10; shake = 46; dm.x = clamp(u.gx - 40 * f, 90, W - 90); HITDIR = { a: 1.57 + .9 * f, y: GY - 70, x: dm.x }; dm.an = 'idle'; hurt(a, [420, 9999, 10, 'launch', 1], 'ult'); HITDIR = null; crack(dm.x, true); debris(dm.x, GY - 6, 30); tiles(dm.x, 12, 150); quake(dm.x, 420, 2, 36); shock(u.gx, GY - 70, 14, 190, 22); embers(u.gx, GY - 60, 34, -1.57, 2.4, 17, 2); for (const d of [-1, 1]) dust(dm.x, GY, 20, d, 15); say('VÀOOOO!', 60); }
  if (t === M9.boom + 6) { a.x = 400 - 90 * f; a.alt = 0; a.face = f; a.pose = { ...IDLE, ...SPIDER, eye: 1 }; }
  if (t > M9.boom + 6 && t < M9.siu - 12) { a.pose = { ...IDLE, ...runPose(t), eye: 1 }; a.x -= 3.2 * f; a.face = -f; } if (t >= M9.siu - 12 && t < M9.siu + 8) { const k = uq(t, M9.siu - 12, M9.siu + 8); a.alt = Math.sin(k * 3.14) * 74; a.face = (t >> 2) % 2 ? 1 : -1; a.pose = { ...IDLE, ...BASE.win.k[k < .6 ? 1 : 2][1], y: 0 }; }
  if (t === M9.siu + 8) { a.alt = 0; a.face = f; a.pose = { ...IDLE, ...SIU, eye: 1 }; shake = 14; quake(a.x, 200, 2); crack(a.x, false); dust(a.x, GY, 16, 0, 10); word('SIUUU!', a.x, GY - 138, 38, '#ffe07a', 60); } if (t > M9.siu + 8 && t > M9.end - 14) pose({ ...HIP_ }, .2);
  if (dm.hurtT) dm.hurtT--; if (t < M9.wrap && t % 2 || t > M9.boom) dm.step(); if (cam.t > 0) cam.t--; if (sayT && !--sayT) say('');
  if (!(t >= M9.still && t < M9.shoot)) { for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life); }
  const Z = t < M9.stomp ? [a.x + 60 * f, low(1.5), 1.5] : t < M9.wrap ? [440, 240, 1] : t < M9.pass ? [u.bx, low(1.3), 1.3] : t < M9.loft ? [lerp(400, u.bx, .4), low(1.12 + (u.i || 0) * .025), 1.12 + (u.i || 0) * .025] : t < M9.shoot ? [400 + 10 * f, 200, 1.25] : t < M9.boom ? [u.bx, low(1.3), 1.3] : t < M9.siu - 14 ? [400, 225, 1] : [a.x, low(1.4), 1.4]; for (const i of [0, 1]) u.C[i] = lerp(u.C[i], Z[i], .13); u.z = lerp(u.z, Z[2], .13);
  if (t >= M9.end) { ult = null; fx = []; shake = 0; a.alt = dm.alt = 0; a.pose = { ...a.pose, x: 0 }; a.x = clamp(a.x, 70, W - 70); a.play('idle'); $('name').textContent = ''; }
}
function goalNet(u, k) { // khung thành bằng tơ: cột trước, xà, lưới phía sau; pull kéo lưới căng về phía sau
  const f = u.f, gx = u.gx, h = 158 * k, d = 84 * f * k, bend = (x, y) => { const q = Math.exp(-(((y - (GY - 78)) / 46) ** 2)) * u.pull; return [x + q * 74 * f * uq((x - gx) * f, -10, 60) + q * 12 * f, y]; }, L = (P, w, c) => pxl(P.map(p => bend(...p)), w, c);
  for (let i = 0; i <= 8; i++) { const v = i / 8, x1 = gx + d * (.35 + .65 * v), y0 = GY - h * (1 - v); L([[gx, y0], [gx + d * .25, y0 + 3 * k], [x1, lerp(y0, GY, .12)]], 1, 'rgba(244,248,255,.75)'); }
  for (let i = 1; i <= 7; i++) { const v = i / 7, x = gx + d * v, top = GY - h * (1 - v * .55) * (v > .95 ? .55 : 1); L([[x, GY], [x, lerp(GY, top, .33)], [x, lerp(GY, top, .66)], [x, top]], 1, 'rgba(244,248,255,.75)'); }
  L([[gx, GY - h], [gx + d * .45, GY - h * .9], [gx + d, GY - h * .46], [gx + d, GY]], 2, '#dfe9f7'); pxl([[gx, GY], [gx, GY - h]], 9, OUT); pxl([[gx, GY], [gx, GY - h]], 6, '#f4f8ff'); for (let y = GY; y > GY - h; y -= 16) pxl([[gx - 5, y], [gx + 5, y - 6]], 2, '#b9c8dd'); disc(gx, GY - h, 7, OUT); disc(gx, GY - h, 5, '#ffffff');
}
function panel90(x, y, w, h, k, fn, s = 1) { // khung truyện tranh trượt vào
  if (k <= 0) return; g.save(); g.translate(x + (1 - ease(k)) * 500 * s, y); g.transform(1, 0, -.12, 1, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(-5, -5, w + 10, h + 10); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = '#7c1d1a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,181,46,.28)'; for (let i = 0; i < w / 10; i++) for (let j = 0; j < h / 10; j++) g.fillRect(i * 10 + (j % 2) * 5, j * 10, 4, 4); fn(); g.restore();
}
function goalDraw() {
  const u = ult, t = u.t, a = me, f = u.f, z = Math.max(1, u.z), hw = 400 / z, hh = 225 / z, cx = clamp(u.C[0], hw, W - hw), cy = clamp(u.C[1], hh, H - hh), full = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); }, still = t >= M9.still && t < M9.shoot;
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; full('#05030a'); g.save(); g.translate(400 + (shake ? rnd(-shake, shake) / 2 | 0 : 0), 225 + (shake ? rnd(-shake, shake) / 3 | 0 : 0)); g.scale(z, z); g.translate(-cx, -cy);
  const foe = () => { (dm.drawHere || dm.draw).call(dm); g = main; g.imageSmoothingEnabled = false; };
  if (still) { full('#c2410c'); g.fillStyle = '#ffb52e'; for (let i = 0; i < 24; i++) { const q = i * .2618 + u.rt * .004; tri([[400, 170], [400 + Math.cos(q) * 900, 170 + Math.sin(q) * 900], [400 + Math.cos(q + .13) * 900, 170 + Math.sin(q + .13) * 900]], '#e8601a'); } seven(400 + 110 * f, 178, 215, 1, 1, 3); }
  else { g.drawImage(bgc2, 0, 0); g.fillStyle = 'rgba(8,5,18,.45)'; g.fillRect(-20, -20, W + 40, H + 40); for (const s of [-1, 1]) { const x = 400 + s * 330; g.fillStyle = 'rgba(255,240,200,.07)'; tri([[x, 60], [x - s * 480, GY], [x - s * 160, GY]], 'rgba(255,240,200,.09)'); for (let i = 0; i < 6; i++) box(x - 24 + (i % 3) * 17, 48 + (i / 3 | 0) * 13, 12, 8, '#fff6d8'); } // đèn pha sân vận động
    for (const q of fx) if (q.under) q.draw(q.t); if (t > M9.stomp && !(u.gone && t > M9.boom + 5)) goalNet(u, ease(uq(t, M9.stomp + 2, M9.stomp + 26))); }
  // bảy Nhiệm chuyền bóng: số 7 trên ngực sáng dần
  if (t >= M9.pass && t < M9.loft) { u.links.forEach(([A, B, b], i) => { g.globalAlpha = clamp(1 - (t - b) / 70, .25, 1); zap(A[0], A[1], B[0], B[1], 3, i * 7 + (t >> 1), 12); g.globalAlpha = 1; });
    for (let i = 0; i < 7; i++) { const s = passAt(i), k = t - M9.pass - i * 14, near = k > -5 && k < 14, dirX = passAt(i + 1)[0] >= s[0] ? 1 : -1, ox = s[0] - 76 * dirX, back = i === 2, x = back ? s[0] - 40 * dirX : ox; ghostAt(a, x, PASSES[i][1], back ? -dirX : dirX, near ? PASSP[i] : i === 0 && k < 0 ? { ...HIP_, eye: 1 } : { ...CHAMBER, ...HIP_, air: PASSES[i][1] ? 1 : 0, eye: 1 }, k < -26 ? 0 : near || k >= 14 && k < 30 ? 1 : .5, near ? null : 'rgba(255,170,60,.3)'); if (k > -26 && !back) { g.globalAlpha = .5 + i * .07; seven(x + 5 * dirX, s[1] - 28 - (PASSES[i][1] ? 0 : 0), 15 + i, 1, 1, t); g.globalAlpha = 1; } } }
  if (u.br > 0) { // địch cuộn trong quả bóng tơ
    if (t < M9.wrap + 6) foe(); if (t > M9.shoot && t <= M9.net) { const an = Math.atan2(GY - 120 - bikeFoot(f)[1], u.gx - bikeFoot(f)[0]), dx = Math.cos(an), dy = Math.sin(an); for (const [w, c] of [[62, SET[0]], [44, SET[1]], [20, SET[2]]]) tri([[u.bx + dx * 30, u.by + dy * 30], [u.bx - dy * w * .8, u.by + dx * w * .8], [u.bx - dx * 360, u.by - dy * 360], [u.bx + dy * w * .8, u.by - dx * w * .8]], c); for (let i = 0; i < 3; i++) oval(u.bx - dx * i * 48, u.by - dy * i * 48, 14, 84 - i * 12, an, 5 - i, i ? SET[1] : '#ffffff'); }
    if (!still) { const r = u.br, K = [dm.x, dm.alt]; g.save(); g.beginPath(); g.arc(u.bx, u.by, r - 1, 0, 6.284); g.fillStyle = OUT; g.fill(); g.clip(); g.translate(u.bx, u.by); g.rotate((u.spin || 0) * .4); g.scale(.74, .74); g.translate(-dm.x, -(GY - 52)); foe(); g.restore(); g.imageSmoothingEnabled = false; mesh(u.bx, u.by, r, 11, 4, 1, '#f4f8ff', 2); oval(u.bx, u.by, r, r, 0, 3, OUT); oval(u.bx, u.by, r - 2, r - 2, 0, 2, '#ffffff'); if (t > M9.pass) for (let i = 0; i < 2 + (u.i || 0); i++) { const q = hash(t + i) * 6.28; zap(u.bx + Math.cos(q) * r, u.by + Math.sin(q) * r, u.bx + Math.cos(q) * (r + 20), u.by + Math.sin(q) * (r + 20), 1, t + i, 8); } } }
  else foe();
  if (u.hook && t < M9.wrap + 18) thread(a.x + 40 * f, GY - 50, u.bx, u.by, 4, 3);
  if (!(t >= M9.pass && t < M9.loft)) { a.hotNow = t >= M9.stomp ? 1 : 0; if (still) { posedDark(a); disc(u.bx, u.by, u.br, '#08040a'); } else a.draw(); a.hotNow = 0; }
  if (!still) for (const q of fx) if (!q.under) q.draw(q.t);
  g.restore();
  if (t < M9.stomp) { // ba khung truyện: kính, số 7, bàn chân; đồng hồ 90+7
    const o = 1 - uq(t, 74, M9.stomp); g.globalAlpha = o; panel90(66, 74, 330, 116, uq(t, 8, 18), () => { face2(5.4, 170, 66, f); g.fillStyle = '#ffffff'; if (t > 26 && t < 36) { const x = (t - 26) * 40; tri([[x, 0], [x + 26, 0], [x - 14, 116], [x - 40, 116]], 'rgba(255,255,255,.55)'); } }, -1);
    panel90(440, 74, 128, 240, uq(t, 22, 32), () => seven(64, 122, 118, uq(t, 28, 34), uq(t, 34, 42), t >> 1), 1);
    panel90(74, 212, 318, 112, uq(t, 36, 46), () => { const s = pixelBody({ ...IDLE, ...HIP_ }, 2); g.save(); g.scale(6, 6); g.drawImage(s, SX - 36, SY - 17, 72, 20, -9, 0, 72, 20); g.restore(); for (let i = 0; i < 4; i++) zap(i * 90, 112, i * 90 + 50, 20 + hash(t + i) * 60, 2, t + i, 16); }, -1);
    panel90(594, 96, 140, 78, uq(t, 2, 10), () => { g.fillStyle = '#0a0610'; g.fillRect(0, 0, 140, 78); g.textAlign = 'center'; g.fillStyle = t % 20 < 13 ? '#ff5a3a' : '#7c1d1a'; g.font = '900 42px "Segoe UI",sans-serif'; g.fillText("90+7'", 70, 54, 130); g.textAlign = 'left'; }, 1); g.globalAlpha = 1; }
  if (t >= M9.shoot && t < M9.net) { g.fillStyle = 'rgba(255,248,220,.9)'; const k = uq(t, M9.shoot, M9.shoot + 6); g.beginPath(); for (let i = 0; i <= 14; i++) { const x = i / 14 * W * k; g.lineTo(x, 60 + Math.sin(i * 2.3) * 13); } for (let i = 14; i >= 0; i--) g.lineTo(i / 14 * W * k, 64 + Math.sin(i * 2.3) * 13 + Math.sin(i / 14 * 3.14) * 15); g.fill(); } // bầu trời nứt đôi
  const bar = 40 * uq(t, 0, 12) * uq(M9.end - t, 0, 20); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar); g.fillRect(-60, H - bar, W + 120, bar + 60);
  if (t > M9.boom && t < M9.siu - 6) { const q = t - M9.boom, o = uq(M9.siu - 6 - t, 0, 10); slamText('VÀO!', q, o, 210 + (o < 1 ? (1 - o) * 60 : 0), 120, '#c2410c'); } if (t > M9.still && t < M9.shoot) slamText('SIÊU PHẨM PHÚT 90', t - M9.still, 1, 392, 46, '#7c1d1a');
  if (flash) full(`rgba(255,244,214,${Math.min(.75, flash / 11)})`); g.restore();
}
function posedDark(a) { a.bare = 1; a.draw('rgb(8,4,10)'); a.bare = 0; }
