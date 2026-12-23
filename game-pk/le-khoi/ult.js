/* Đòn kết liễu "Mjolnir Execution" (dạng 2, S+I).
   0 cận mặt, kính rực · 46 gọi sấm vào rìu · 100 hoá sét lướt xuyên 8 nhát, địch bị nâng dần lên · 166 vọt lên trời, rìu sấm khổng lồ hiện ra
   208 lặng một nhịp · 212 bổ xuống · 220 chạm đất, trời sập · 272 mất điện: tối đen · 298 đèn sáng lại
   Khựng hình ở mỗi nhát (u.stop), máy quay (u.cam) bám theo người đang ở tâm lực. Mặt trong sân chỉ do ultDraw vẽ. */
const UT = { intro: 46, title: 62, dash: 100, sky: 166, hush: 208, swing: 212, slam: 220, dark: 272, light: 298, end: 326 };
const HITS = 8, HIT = 18, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
const UDASH = [103, 112, 120, 128, 135, 142, 149, 157]; // nhịp dồn dần
const uq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), soft3 = k => k * k * (3 - 2 * k);
const uBody = () => [dm.x, GY - 60 - (dm.alt || 0)];
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, rt: 0, a, f, x0: 0, stop: 0, neg: 0, rot: 0, vr: 0, cam: { x: 400, y: 225, z: 1 }, side: -f, path: null, sd: rnd(0, 99), rocks: [] };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Mjolnir Execution';
  me.alt = me.vy = 0; me.axeOut = 0; me.oc = 3; me.x = clamp(400 - 190 * f, 110, W - 110); me.face = f; dm.face = -f; dm.alt = dm.vy = 0; dm.x = clamp(400 + 110 * f, 110, W - 110); ult.x0 = me.x; ult.dx = dm.x; if (dm.hp > 0) dm.play('hit');
}
function uPose(t) {
  if (t < UT.dash - 8) return { ...OVER, ...UP2, torso: -10, head: -8, hot: 1, shout: t > UT.title ? 1 : 0 };
  if (t < UT.dash) return { ...OVER, torso: 24, head: -10, ...CROUCH, aF: 50, fF: 118, axA: 200, hot: 1 };
  if (t < UT.hush) return { ...OVER, ...UP2, torso: -14, head: -10, hot: 1, tL: -14, kL: -72, tR: 54, kR: -38, air: true };
  if (t < UT.swing) return { ...OVER, ...UP2, torso: -26, head: -12, axA: 200, hot: 1, tL: -8, kL: -80, tR: 64, kR: -44, air: true, shout: 1 };
  if (t < UT.slam) { const k = uq(t, UT.swing, UT.slam) ** 1.8; return { ...OVER, torso: lerp(-26, 34, k), head: -10, aF: lerp(126, 70, k), fF: lerp(150, 86, k), axA: lerp(200, 112, k), hot: 1, tL: -20, kL: -74, tR: 58, kR: lerp(-40, 0, k), air: true, shout: 1 }; }
  if (t < UT.dark) return { ...OVER, ...fit2(LOW), ...CROUCH, torso: 32, head: -12, hot: 1 };
  return { ...OVER };
}
function uAim(u) { // máy quay: x, y, phóng, độ bám
  const t = u.t, [vx, vy] = uBody();
  if (t < UT.dash - 6) return [lerp(me.x, 400, .25), 250, 1.35 + .35 * soft3(uq(t, UT.intro, UT.dash - 8)), .1];
  if (t < UT.sky) return [vx, lerp(vy, 260, .4), 1.42 + .05 * UDASH.filter(d => t >= d).length / 2, .24];
  if (t < UT.swing) return [lerp(me.x, vx, .4), 34, .56 - .02 * uq(t, UT.sky, UT.hush), .16]; // lùi ra xa, ngước lên để thấy trọn cây rìu
  if (t < UT.slam) return [lerp(me.x, vx, .7), 190, .86, .3];
  if (t < UT.slam + 14) return [dm.x, 290, 1.25, .3];
  return [400, 225, 1, .08];
}
function ultStep() {
  const u = ult, f = u.f, alive = dm.hp > 0 && !over, C = u.cam; u.rt++; if (shake) shake--; if (u.neg) u.neg--;
  if (u.stop) { u.stop--; return; }
  const t = ++u.t, quake = n => { shake = Math.max(shake, n); }; T++;
  const reel = () => { if (dm.hp > 0 && dm.an !== 'launch') { const x = dm.x, al = dm.alt; dm.play('launch'); dm.alt = 60; for (let i = 0; i < 9; i++) { dm.vy = 0; dm.step(); dm.alt = 60; } dm.alt = al; dm.x = x; dm.vy = 0; } }; // dáng bị hất bổng, giữ nguyên tới lúc rơi
  if (t === 2) zapSfx(.3); if (t === 22) zapSfx(.5);
  if (t === UT.intro) { flash = 8; quake(14); zapSfx(1); thud(.6); C.x = me.x; C.y = 250; C.z = 1.2; }
  if (t > UT.intro && t < UT.dash - 8 && t % 9 === 0) { quake(5 + (t - UT.intro) / 6 | 0); zapSfx(.35); for (let i = 0; i < 3; i++) u.rocks.push([me.x + rnd(-120, 120), GY + 4, rnd(1, 3), rnd(3, 8) | 0]); }
  for (const r of u.rocks) r[1] -= r[2];
  if (t < UT.dash || t >= UT.sky) me.pose = t >= UT.swing || t < UT.intro + 2 ? uPose(t) : mix(me.pose, uPose(t), t >= UT.slam ? .6 : .2);
  // 8 nhát lướt: mỗi nhát hiện ra ở phía bên kia người địch, rìu đang ở đúng khung chạm
  const n = UDASH.indexOf(t);
  if (n >= 0) {
    const from = [me.x, GY - 62 - me.alt], last = n === HITS - 1, up = n % 2; u.side = -u.side; me.x = clamp(dm.x + u.side * (last ? 34 : 74), 40, W - 40); me.face = -u.side; me.alt = last ? Math.max(0, dm.alt - 30) : Math.max(0, dm.alt + (up ? 14 : -22)); u.path = { from, to: [me.x, GY - 62 - me.alt], t: 0, sd: rnd(0, 99) };
    const A = { ...OVER, ...(up || last ? { torso: 18, aF: 40, fF: 70, axA: 98 } : { torso: -14, ...UP2 }), hot: 1, tL: -26, kL: -70, tR: 60, kR: -20, air: true }, B = { ...OVER, ...(up || last ? { torso: -16, ...UP2 } : { torso: 26, aF: 66, fF: 76, axA: 108 }), hot: 1, tL: -34, kL: -60, tR: 62, kR: -8, air: true };
    trailFx(me, A, B); me.pose = mix(A, B, contact(A, B)); u.after = B; u.stop = last ? 9 : 2 + (n >> 2); quake(last ? 24 : 9 + n); C.z *= last ? 1.2 : 1.06; u.vr = (up ? 1 : -1) * (last ? 14 : 8); thud(.35 + n * .05); zapSfx(.3 + n * .05);
    u.a.landed = 1; HITDIR = { a: me.face > 0 ? (up ? -.7 : .5) : (up ? 3.8 : 2.6), y: GY - 60 - dm.alt }; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); hitSam(dm.x, GY - 60 - dm.alt, HITDIR.a, last ? 160 : 70, 2, last ? 'launch' : 0); HITDIR = null; reel(); u.lift = last ? 150 : 16 + n * 13;
    if (last) { cutX(dm.x, uBody()[1], 2, 4); flash = 5; }
  } else if (t > UT.dash && t < UT.sky && u.after) me.pose = mix(me.pose, u.after, .5);
  if (u.path) u.path.t++;
  if (t > UT.dash && t < UT.slam) { const [lo, hi] = [u.lift || 0, .2]; dm.alt = lerp(dm.alt, t < UT.sky ? lo : 58 + Math.sin(t / 7) * 5, t < UT.sky ? hi : .07); dm.x = lerp(dm.x, u.dx, .1); u.vr = (u.vr - u.rot * .06) * .88; u.rot = clamp(u.rot + u.vr, -80, 80); if (t % 3 === 0) quake(3); }
  if (t === UT.sky) { u.path = { from: [me.x, GY - 62 - me.alt], to: [dm.x - 150 * f, -20], t: 0, sd: rnd(0, 99) }; me.face = f; me.x = clamp(dm.x - 150 * f, 60, W - 60); me.alt = 210; zapSfx(.8); whoosh(); say('', 1); }
  if (t > UT.sky && t < UT.swing) { me.alt = lerp(me.alt, 176, .08) + Math.sin(t / 8) * .6; if (t % 10 === 0 && t < UT.hush) { quake(9); zapSfx(.4); } }
  if (t === UT.hush) say('Hết giờ.', 30);
  if (t >= UT.swing && t < UT.slam) { me.alt = lerp(176, 6, uq(t, UT.swing, UT.slam) ** 2); me.x = lerp(me.x, dm.x - 72 * f, .2); quake(6); if (t === UT.swing) whoosh(); }
  if (t === UT.slam) {
    me.alt = 0; me.x = clamp(dm.x - 70 * f, 60, W - 60); dm.alt = 0; u.rot = 0; dm.an = 'idle'; thud(1); zapSfx(1); HITDIR = { a: 1.2, y: GY - 40 }; hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); HITDIR = null; stop = 0; fling(dm, 13 * f, 11, { bounces: 2 });
    const x = u.bx = dm.x; u.stop = 17; u.neg = 6; shake = 50; C.z = 1.5; C.x = clamp(x, 270, W - 270); C.y = 300; crack(x, true); crack(x, true); crackle(x, 300, 2, 90); crackle(x, 170, 1, 90); spikes(x, [-1, 1], 13, 33, 165, 2); beam(x, 84, 46, 2); debris(x, GY - 6, 34); debris(x, GY - 6, 18, '#a8620c'); for (const d of [-1, 1]) dust(x, GY, 20, d, 16);
  }
  if (t === UT.slam + 1) flash = 8;
  if (t > UT.slam && t < UT.slam + 34 && t % 5 === 0) { quake(26 - (t - UT.slam) * .6 | 0); if (t % 10 === 0) { zapSfx(.5); const x = clamp(u.bx + rnd(-260, 260), 40, W - 40), sd = rnd(0, 99); add(10, q => sam(x + 30, -20, x, GY, { w: 5 - (q >> 2), c: VOLT[1], amp: 26, seed: sd + (q >> 1), fork: .4 })); crackle(x, 60, 1, 40); } }
  if (t === UT.dark) { zapSfx(.2); thud(.5); } if (t === UT.light) { me.pose = { ...OVER }; zapSfx(.15); }
  if (flash) flash--; if (sayT && !--sayT) say('');
  if (dm.hurtT) dm.hurtT--; if (me.hurtT) me.hurtT--;
  if (t < UT.dash ? t % 2 : t >= UT.slam) { if (t < UT.slam) dm.vy = 0; dm.step(); } if (t < UT.slam) dm.vy = 0; if (dm.slide) dm.slide = 0; if (cam.t > 0) cam.t--;
  const [x, y, z, s] = uAim(u); C.x = lerp(C.x, x, s); C.y = lerp(C.y, y, s); C.z = lerp(C.z, z, s);
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = 0; me.alt = 0; me.oc = 0; me.face = f; shake = 0; fx = []; punch(0, 1, 400, 225); me.play('idle'); }
}

/* ---------- vẽ ---------- */
let GIANT = null; // rìu sấm khổng lồ: chính cây rìu của Khôi nhuộm ánh sét, dựng một lần
function giantAxe() {
  if (GIANT) return GIANT; const c = document.createElement('canvas'), S = 300; c.width = c.height = S; const x = c.getContext('2d'), keep = g; g = x; x.translate(150, 150); BODY2.prop(x, 2, 'axe', 'palm', 90); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,160,255,.42)'; x.fillRect(-150, -150, S, S); x.globalCompositeOperation = 'source-over'; BODY2.prop(x, 2, 'rune', 'palm', 90); g = keep;
  const o = document.createElement('canvas'); o.width = o.height = S; const y = o.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#7fd8ff'; y.fillRect(0, 0, S, S); return GIANT = { c, glow: o };
}
function uGiant(u) { // xoay cùng cây rìu thật, gốc ở tay nắm
  const t = u.t; if (t < UT.sky + 6 || t > UT.slam + 7) return; const A = axeNow(me), G = giantAxe(), k = 3.1 * (.55 + .45 * ease(uq(t, UT.sky + 6, UT.sky + 26))), al = t > UT.slam ? 1 - (t - UT.slam) / 8 : uq(t, UT.sky + 6, UT.sky + 20), an = (90 - A.ang) * R;
  const put = (img, a, dx, dy, m = 1) => { g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = a; g.translate(A.hand[0] + dx, A.hand[1] + dy); g.scale(me.face, 1); g.rotate(an); g.scale(k * m, k * m); g.drawImage(img, -150, -150); g.restore(); };
  if (t >= UT.swing && t <= UT.slam) for (let i = 4; i >= 1; i--) { const b = uPose(Math.max(UT.swing, t - i * .9)), B = (90 - (b.axA - b.torso)) * R; g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = .3 - i * .05; g.translate(...A.hand); g.scale(me.face, 1); g.rotate(B); g.scale(k, k); g.drawImage(G.glow, -150, -150); g.restore(); } // bóng quét
  for (const [dx, dy] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) put(G.glow, al * (.55 + .25 * Math.sin(u.rt * .9)), dx, dy); put(G.c, al, 0, 0);
  if (t < UT.slam) for (let i = 0; i < 7; i++) { const r = 60 + i * 48, p = A.at(r * k / 3.1), q = i * 1.9 + u.rt * .3; sam(...p, p[0] + Math.cos(q) * 54, p[1] + Math.sin(q) * 54, { w: 3, c: VOLT[i % 2 + 1], amp: 10, seed: u.sd + i * 5 + (u.rt >> 1), fork: .3 }); }
}
function uStorm(u, y0, n, span, x0, big) { // mây giông cuộn ở đỉnh khung hình, loé sáng từng đợt
  const lit = hash((u.rt / 5 | 0) + u.sd) > .72;
  for (let i = 0; i < n; i++) { const x = ((i * 83 + u.rt * (.5 + i % 3 * .35)) % span) + x0, y = y0 + (i * 37 % 46) * big, r = (44 + i % 4 * 15) * big; g.fillStyle = lit && i % 3 === 0 ? '#2f4a78' : i % 2 ? '#0c1020' : '#151b30'; g.beginPath(); g.ellipse(x, y, r * 1.5, r * .62, 0, 0, 6.284); g.fill(); }
}
function uFocus(x, y, r0, n, seed, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const an = i / n * 6.283 + hash(i + seed) * .1, w = .008 + hash(i * 3 + seed) * .024, r = r0 + hash(i * 7 + seed) * 110; g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.lineTo(x + Math.cos(an - w) * 1000, y + Math.sin(an - w) * 1000); g.lineTo(x + Math.cos(an + w) * 1000, y + Math.sin(an + w) * 1000); } g.fill(); }
function uTitle(q, out) { // tên chiêu nện vào giữa màn hình
  const s = q < 7 ? 1 + (1 - q / 7) ** 2 * 2.4 : 1, jx = q >= 7 && q < 15 ? (q % 2 ? 3 : -3) : 0; g.save(); g.globalAlpha = Math.min(1, q / 4) * out; g.translate(400 + jx, 366); g.transform(s, 0, -.14 * s, s, 0, 0); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 50px "Segoe UI",sans-serif';
  for (const [w, c] of [[16, '#05050a'], [7, '#a8620c']]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText('MJOLNIR EXECUTION', 0, 0, 720); } g.fillStyle = '#fff6cf'; g.fillText('MJOLNIR EXECUTION', 0, 0, 720); g.restore(); g.textAlign = 'left';
}
function ultDraw() {
  const u = ult, t = u.t, f = u.f, C = u.cam;
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const full = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  if (t < UT.intro) { // cận mặt: tối, sét chạy sau lưng, tròng kính rực dần
    full('#04060c'); const k = 6, z = 1 + t * .0035, lit = t % 13 < 3 && t > 6; g.save(); g.translate(400 + (t > 24 ? rnd(-2, 2) : 0), 225); g.scale(z, z); g.translate(-400, -225);
    if (lit) full('#16284a'); uFocus(400, 210, 190, 40, t >> 2, 'rgba(60,110,190,.22)'); for (let i = 0; i < 2; i++) if ((t + i * 6) % 13 < 5) sam(140 + i * 520 + hash(t / 13 | 0) * 60, -30, 100 + i * 600, 480, { w: 5, c: VOLT[1], amp: 40, seed: u.sd + i + (t >> 1), fork: .5 });
    stamp({ ...OVER, glint: t > 22 ? 1 : 0, hot: 1 }, 2, 400 - 150 * f, 1222, f, k); // hai tròng kính nằm giữa khung hình
    if (t > 22) { const q = t - 22, r = Math.sin(Math.min(1, q / 20) * Math.PI) * 95, x = 400 + 32 * f; star(x, 196, r, '#ffffff'); g.fillStyle = '#ffffff'; g.fillRect(x - r * 4, 194, r * 8, 4); }
    g.restore(); cineText(t < 22 ? '…' : 'Hết giờ rồi.', 400, 418, t < 22 ? 34 : 24, '#ffe08a', uq(t, 0, 6) * uq(UT.intro - t, 0, 6)); g.fillStyle = '#000'; g.fillRect(0, 0, W, 44); g.fillRect(0, H - 44 + (t < 22 ? 0 : 44), W, 44); g.restore(); return;
  }
  if (t >= UT.dark && t < UT.light) { // mất điện: chỉ còn tròng kính
    full('#000000'); const q = t - UT.dark, x = me.x + 8 * f, y = GY - 103, b = q < 3 || q > 6 && q < 8 ? 0 : 1; if (b) for (const d of [-6, 5]) { g.fillStyle = '#7fd8ff'; g.fillRect(Math.round(x + d * f) - 4, y - 3, 8, 6); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + d * f) - 3, y - 2, 6, 4); }
    if (q > 5) cineText('BLACKOUT.', 400, 190, 56, '#ffe08a', uq(q, 5, 9)); g.restore(); return;
  }
  const sky = t >= UT.sky && t <= UT.slam + 6, z = sky ? C.z : Math.max(1, C.z), hw = 400 / z, hh = 225 / z, camX = sky ? C.x : clamp(C.x, hw, W - hw), camY = Math.min(sky ? C.y : Math.max(C.y, hh), H + (sky ? 14 : 0) - hh), spot = ([x, y]) => [400 + (x - camX) * z, 225 + (y - camY) * z];
  full('#04050b'); g.save(); g.translate(400 + Math.round(Math.sin(u.rt * 2.7) * shake * .3), 225 + Math.round(Math.cos(u.rt * 3.9) * shake * .4)); g.scale(z, z); g.translate(-camX, -camY);
  if (sky) { const q = g.createLinearGradient(0, -420, 0, 60); q.addColorStop(0, '#05070f'); q.addColorStop(1, '#1b2a4c'); g.fillStyle = q; g.fillRect(-700, -700, 2200, 760); g.fillStyle = '#12151f'; g.fillRect(-700, H - 40, 2200, 300); for (const x of [-800, 800]) { g.save(); g.translate(x + 800, 0); g.scale(-1, 1); g.drawImage(bgc2, 0, 130, W, H - 130, 0, 130, W, H - 130); g.restore(); } } // ngoài mép sân: soi gương nền, phía trên là trời giông
  g.drawImage(bgc2, 0, 0); const dim = t >= UT.light ? .5 * (1 - uq(t, UT.light, UT.end - 6)) : t >= UT.hush && t < UT.slam ? .9 : .62; g.fillStyle = `rgba(4,6,16,${dim})`; g.fillRect(-720, -720, 2240, 1260); if (t < UT.dark) { if (sky) uStorm(u, -330, 46, 2300, -750, 1.7); uStorm(u, -6, 22, 960, -80, 1); }
  for (const q of fx) if (q.under) q.draw(q.t);
  for (const [x, y, , s] of u.rocks) if (y > -20 && t < UT.dash) { g.fillStyle = '#ffd75e'; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#1a1c28'; g.fillRect(x, y, s, s); }
  if (t < UT.dash - 6) { // trời dồn sét vào lưỡi rìu
    const [x, y] = axeNow(me).mid, k = uq(t, UT.intro, UT.dash - 10), r = 12 + k * 30; for (let i = 0; i < 2 + k * 3; i++) if ((u.rt + i * 4) % 9 < 6) sam(x + (i - 2) * 95 + 30, -20, x, y, { w: 3 + k * 3 | 0, c: VOLT[i % 2 + 1], amp: 26, seed: u.sd + i * 11 + (u.rt >> 1), fork: .4 }); disc(x, y, r * 1.7, 'rgba(127,216,255,.22)'); disc(x, y, r, 'rgba(223,246,255,.5)'); disc(x, y, r * .5, '#ffffff');
    for (const m of [1, .62]) { g.strokeStyle = VOLT[2].m; g.lineWidth = 3; g.setLineDash([18, 9]); g.lineDashOffset = u.rt * 3 * (m === 1 ? 1 : -1); g.beginPath(); g.ellipse(me.x, GY, 120 * m * k + 20, (120 * m * k + 20) * .22, 0, 0, 6.284); g.stroke(); } g.setLineDash([]);
  }
  const P = u.path; if (P && P.t < 13) { const q = P.t / 13; g.globalAlpha = 1 - q; for (let i = 0; i < 3; i++) sam(lerp(P.from[0], P.to[0], q * .9), lerp(P.from[1], P.to[1], q * .9) + (i - 1) * 20, P.to[0], P.to[1] + (i - 1) * 9, { w: i === 1 ? 7 : 3, c: VOLT[i === 1 ? 2 : 1], amp: 18, seed: P.sd + i * 7 + (u.rt >> 1), fork: i === 1 ? .35 : 0 }); g.globalAlpha = 1; } // luồng sét chính là Khôi
  uGiant(u);
  // người trúng đòn xoay theo lực; đang chờ hành quyết thì bị xích sét ghì giữa không trung
  { const [vx, vy] = uBody(), air = t > UT.dash && t < UT.slam; if (air && t >= UT.sky) for (let i = 0; i < 4; i++) sam(vx + (i < 2 ? -1 : 1) * (150 + i % 2 * 90), GY + 4, vx, vy, { w: 3, c: VOLT[i % 2 + 1], amp: 9, seed: u.sd + i * 3 + (u.rt >> 1), fork: .15 });
    g.save(); if (air && u.rot) { g.translate(vx, vy); g.rotate(u.rot * R); g.translate(-vx, -vy); } (dm.drawHere || dm.draw).call(dm, u.stop > 1 && t < UT.sky ? 'rgba(255,255,255,.92)' : undefined); g.restore(); g = main; g.imageSmoothingEnabled = false; }
  me.draw();
  for (const q of fx) if (!q.under) q.draw(q.t);
  g.restore();
  const on = spot(uBody());
  if (u.stop && !u.neg && t < UT.sky) uFocus(...on, 140, 34, u.rt, 'rgba(255,246,207,.85)');
  if (t >= UT.swing && t < UT.slam) uFocus(...on, 170, 44, u.rt, 'rgba(191,239,255,.65)');
  if (u.neg) { g.globalCompositeOperation = 'saturation'; full('#808080'); g.globalCompositeOperation = 'difference'; full('#ffffff'); g.globalCompositeOperation = 'source-over'; uFocus(...on, 170, 40, u.rt >> 1, '#000000'); }
  const bar = 40 * uq(UT.end - t, 0, 22); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar); g.fillRect(-60, H - bar, W + 120, 60 + bar);
  if (t > UT.title && t < UT.dash) uTitle(t - UT.title, 1 - uq(t, UT.dash - 6, UT.dash));
  if (t >= UT.light && t < UT.light + 5 && t % 2) full('rgba(0,0,0,.8)'); // đèn chập chờn sáng lại
  if (flash && !u.stop) full(`rgba(230,246,255,${Math.min(.8, flash / 9)})`);
  g.restore();
}
