// Đại Tất Sát của Gia Tuấn dạng 2 (S+I hoặc W+I, 3 vạch). Mỗi giấc mơ một cảnh phim riêng, tổng sát thương như nhau:
// - Anh Hùng Trái Đất, "Pháo Quỹ Đạo": ngoài vũ trụ sáu vệ tinh ráp thành vòng pháo, nạp năng lượng rồi bắn xuống; máy quay lao theo tia xuyên mây; cột sáng khổng lồ dội trúng địch, cả Trái Đất loé lên.
// - Adam, "Vườn Địa Đàng": cây trái cấm mọc cao tới trời, mãng xà quấn địch nhấc bổng, cận mặt rắn há miệng ngoạm, rồi cả khu vườn nổ hoa.
const HITS = 8, HIT = 25, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
const isAdam = () => DREAM === 'adam';
const HU = { intro: 56, dock: 70, load: 112, fire: 158, dive: 166, land: 186, hit: 192, gap: 11, boom: 284, orbit: 304, back: 334, end: 366 }; // Pháo Quỹ Đạo
const AU = { intro: 56, tree: 60, snake: 104, lift: 134, hit: 150, gap: 11, face: 240, bite: 262, boom: 270, end: 344 }; // Vườn Địa Đàng
const UQ = () => isAdam() ? AU : HU;
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, seed: rnd(0, 99), x0: 0 };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = isAdam() ? 'Vườn Địa Đàng' : 'Pháo Quỹ Đạo';
  me.alt = me.vy = 0; me.x = clamp(400 - 200 * f, 100, W - 100); me.face = f; dm.face = -f; dm.x = clamp(400 + 140 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
  ult.x0 = me.x; if (window.CHINH) ult.x0 = me.x;
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over, Q = UQ(), I = IDLES[isAdam() ? 3 : 2];
  if (t === 2) thud(.3); if (t === Q.intro) { shake = 12; thud(.7); whoosh(); } me.face = f; me.alt = 0;
  if (t > Q.intro && t < Q.boom && alive && dm.an !== 'hit') dm.play('hit');
  if (!isAdam()) {
    me.pose = t < Q.boom ? { ...I, torso: -8, head: -10, aF: 168, fF: 176, aB: -30, fB: 20, tL: -34, kL: -4, tR: 38, kR: 14, cube: 0, fist: 1 } : { ...I, torso: 6, aF: 40, fF: 60, aB: -20, fB: 30, cube: 0, fist: 1 };
    if (t < Q.boom) dm.alt = t < Q.land ? 0 : 20 + Math.sin(t) * 3;
    if (t > Q.dock && t < Q.dock + 36 && (t - Q.dock) % 6 === 5) { thud(.5); shake = 7; } if (t > Q.load && t < Q.fire && t % 7 === 0) { hum(); shake = Math.max(shake, 3 + (t - Q.load) / 8 | 0); }
    if (t === Q.fire) { flash = 9; shake = 34; thud(1); whoosh(); } if (t > Q.dive && t < Q.land) shake = Math.max(shake, 14);
    if (t === Q.land) { flash = 10; shake = 40; thud(1); crack(dm.x, true, GOLD); debris(dm.x, GY - 6, 14); } if (t > Q.land && t < Q.boom) shake = Math.max(shake, 18);
  } else {
    me.pose = t < Q.snake ? { ...I, torso: -4, aF: 100, fF: 112, aB: 100, fB: 112, cube: 0, fist: 0, y: Math.sin(t / 10) * 2 } : t < Q.boom ? { ...I, torso: -8, head: -8, aF: 150, fF: 160, aB: 130, fB: 150, cube: 0, fist: 0, tL: -34, kL: -4, tR: 38, kR: 14 } : { ...I, torso: 14, aF: 60, fF: 50, aB: 30, fB: 30, cube: 0, fist: 0, tL: -30, kL: -6, tR: 36, kR: 20 };
    if (alive && t > Q.lift && t < Q.boom) dm.alt = ease(clamp((t - Q.lift) / 30, 0, 1)) * 128 + Math.sin(t / 5) * 4;
    if (t > Q.tree && t < Q.lift && t % 7 === 0) { shake = Math.max(shake, 7); thud(.2); } if (t === Q.snake) { shake = 26; thud(1); crack(dm.x, true, '#3cae4a'); debris(dm.x, GY - 6, 12); whoosh(); } if (t === Q.bite) { flash = 8; shake = 30; thud(1); }
  }
  for (let i = 0; i < HITS; i++) if (t === Q.hit + i * Q.gap) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.35); shake = Math.max(shake, 14); if (!isAdam()) zapSfx(); }
  if (t === Q.boom) { flash = 12; shake = 54; thud(1); dm.alt = 0; hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; blast(dm.x, GY - 70, 250, isAdam() ? PAL.sin : PAL.hero, { up: 1, bits: isAdam() ? ['#f8a8c8', '#ffffff', '#ffd24a', '#9be07a'] : undefined }); fling(dm, 14 * f, 13, { bounces: 2 }); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= Q.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
function sceneAct() { for (const q of fx) if (q.under) q.draw(q.t); }

/* ---------- Pháo Quỹ Đạo ---------- */
function space(q, t, ex, ey, er) { // trời sao, dải tinh vân, đường cong Trái Đất
  ['#04050f', '#070a1c', '#0b1030', '#101844', '#182358'].forEach((c, i) => { q.fillStyle = c; q.fillRect(-60, -60 + i * 100, W + 120, 200); }); for (let i = 0; i < 9; i++) poly(q, blob(90 + i * 88, 150 - i * 11 + Math.sin(i) * 26, 66, .6, i * 3, 14, .5), i % 2 ? 'rgba(58,60,150,.35)' : 'rgba(110,60,150,.28)');
  for (let i = 0; i < 130; i++) { if ((t / 7 + i * 5 | 0) % 13 === 0) continue; q.fillStyle = i % 5 ? '#8fa8e0' : '#ffffff'; const z = i % 7 ? 2 : 4; q.fillRect(hash(i) * W, hash(i + 200) * 330, z, z); }
  for (const [k, c] of [[1.09, 'rgba(58,140,255,.25)'], [1.05, 'rgba(143,216,255,.45)'], [1.018, '#e2f4ff']]) dot(q, ex, ey, er * k, c); dot(q, ex, ey, er, '#1b4fc0'); q.save(); q.beginPath(); q.arc(ex, ey, er, 0, 6.284); q.clip(); for (let i = 0; i < 15; i++) { const n = (hash(i) * 3.2 + t * .0016) % 3.2 - 1.6 - 1.57, r = er * (.55 + hash(i + 9) * .42); poly(q, blob(ex + Math.cos(n) * r, ey + Math.sin(n) * r, er * (.07 + hash(i + 30) * .1), .8, i * 7, 18, .62), i % 3 ? '#2f9a44' : '#7ac05a'); } for (let i = 0; i < 24; i++) { const n = (hash(i + 50) * 3.4 + t * .0026) % 3.4 - 1.7 - 1.57, r = er * (.62 + hash(i + 80) * .37); poly(q, blob(ex + Math.cos(n) * r, ey + Math.sin(n) * r, er * .07, .7, i * 5, 12, .3), 'rgba(240,248,255,.8)'); } q.fillStyle = 'rgba(4,8,36,.5)'; q.beginPath(); q.arc(ex - er * .16, ey + er * .1, er, 0, 6.284); q.rect(ex + er * 2, ey - er * 2, -er * 4, er * 4); q.fill('evenodd'); q.restore(); }
function cannon(q, t, x, y) { // vòng pháo sáu vệ tinh
  const Q = HU, spin = t * .012 + Math.max(0, t - Q.load) ** 2 * .0006, ch = clamp((t - Q.load) / (Q.fire - Q.load), 0, 1), S = []; for (let i = 0; i < 6; i++) { const k = ease(clamp((t - Q.dock - i * 6) / 14, 0, 1)), n = i * 1.047 + spin, far = (1 - k) * 560; S.push([x + Math.cos(n) * (128 + far), y + Math.sin(n) * (52 + far * .6), Math.sin(n), k, i]); } S.sort((a, b) => a[2] - b[2]);
  const ringP = front => { if (t < Q.dock + 40) return; for (const [c, w] of [['#0c1430', 26], ['#8a97b4', 19], ['#dfe6f2', 8]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.ellipse(x, y, 128, 52, 0, front ? 0 : Math.PI, front ? Math.PI : 6.284); q.stroke(); } for (let i = 0; i < 10; i++) { const n = i * .628 + spin * 3; if (Math.sin(n) > 0 !== front) continue; dot(q, x + Math.cos(n) * 128, y + Math.sin(n) * 52, 4 + ch * 4, i / 10 < ch ? '#fff0b0' : '#3a4a70'); } };
  ringP(false); for (const s of S) if (s[2] <= 0) satArt(q, s[0], s[1], 1.25 + s[2] * .25, t, ch * s[3]);
  if (ch > 0) { for (let i = 0; i < 22; i++) { const k = (t * .05 + hash(i)) % 1, n = hash(i + 7) * 6.284, d = (1 - k) * 330 + 20; shard(q, x + Math.cos(n) * d, y + 10 + Math.sin(n) * d * .7, 24 + d * .12, 4, Math.atan2(Math.sin(n) * .7, Math.cos(n)), i % 2 ? '#ffffff' : '#8fd8ff'); } for (const s of S) zig(q, s[0], s[1] + 18, x, y + 10, s[4] + (t >> 1), 2 + ch * 3, PAL.hero, 14); const r = 10 + ch * 50 + Math.sin(t) * 3; for (const [k, c] of [[1.5, '#1b3ea8'], [1.25, '#3a8cff'], [1, '#8fd8ff'], [.7, '#fff0b0'], [.45, '#ffffff']]) poly(q, blob(x, y + 10, r * k, .16, (t >> 1) + k * 5), c); }
  for (const s of S) if (s[2] > 0) satArt(q, s[0], s[1], 1.25 + s[2] * .25, t, ch * s[3]); ringP(true);
}
function pillar(q, x, w, t, y1 = GY, y0 = -30) { for (const [k, c] of [[1.42, PAL.hero[5]], [1.2, PAL.hero[4]], [1, PAL.hero[3]], [.78, PAL.hero[2]], [.56, '#fff0b0'], [.36, '#ffffff']]) { const p = []; for (const s of [-1, 1]) for (let j = 0; j <= 12; j++) { const i = s < 0 ? j : 12 - j, e = i > 9 ? 1 + (i - 9) * .22 : 1; p.push([x + s * w * k * e * (.82 + hash(i - (t * 1.3 | 0) + (s > 0 ? 40 : 0) + k * 7) * .36), lerp(y0, y1, i / 12)]); } poly(q, p, c); } }
function heroUltDraw(u, t) {
  const Q = HU, f = u.f;
  if (t < Q.dive) { // ngoài quỹ đạo
    lowres(q => { space(q, t, 400, 690, 400); cannon(q, t, 400, 150); if (t >= Q.fire) { const k = (t - Q.fire) / 8; pillar(q, 400, 46 * Math.min(1, k * 2), t, lerp(160, 330, Math.min(1, k * 2)), 160); poly(q, blob(400, 322, 30 + k * 90, .4, t, 26, .5), '#ffffff'); } });
    if (t > Q.dock + 6 && t < Q.fire) { const k = clamp((t - Q.dock - 6) / 8, 0, 1); cineText('PHÁO QUỸ ĐẠO', 400, 388, 42, '#ffffff', k); if (t > Q.load) { const c = Math.min(100, (t - Q.load) / (Q.fire - Q.load) * 104 | 0); g.fillStyle = '#0c1430'; g.fillRect(268, 402, 264, 12); g.fillStyle = c > 98 ? '#ffffff' : '#ffd24a'; g.fillRect(271, 405, 258 * c / 100, 6); } }
  } else if (t < Q.land) { // lao theo tia xuống tầng mây
    const k = (t - Q.dive) / (Q.land - Q.dive); lowres(q => { ['#101a4a', '#1a2f78', '#2a4fa8', '#4a7ad0'].forEach((c, i) => { q.fillStyle = c; q.fillRect(-60, -60 + i * 130, W + 120, 200); }); for (let i = 0; i < 30; i++) { const y = ((hash(i) * 600 - t * (34 + hash(i + 4) * 30)) % 640 + 640) % 640 - 90, x = hash(i + 30) * W, z = 40 + hash(i + 60) * 90; poly(q, blob(x, y, z, .5, i * 3, 14, .45), i % 3 ? 'rgba(220,236,255,.55)' : 'rgba(143,190,240,.5)'); } for (let i = 0; i < 26; i++) shard(q, hash(i + (t >> 1) * 7) * W, hash(i + 5 + (t >> 1)) * H, 130, 3.4, 1.571, i % 3 ? '#8fd8ff' : '#ffffff'); pillar(q, 400, 70 + k * 26, t, H + 60, -40); for (let i = 0; i < 4; i++) { const y = ((i * 150 - t * 50) % 600 + 600) % 600 - 60; q.strokeStyle = '#ffffff'; q.lineWidth = 7; q.beginPath(); q.ellipse(400, y, 170, 28, 0, 0, 3.14); q.stroke(); } });
  } else if (t < Q.orbit || t >= Q.back) { // cột sáng dội xuống sân
    const w = t < Q.boom ? 104 * ease(clamp((t - Q.land + 1) / 5, 0, 1)) * (1 + Math.sin(t * 1.7) * .06) : 104 * Math.max(0, 1 - (t - Q.boom) / 12); g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(4,8,30,${t < Q.orbit ? .62 : .62 * Math.max(0, 1 - (t - Q.back) / 20)})`; g.fillRect(-40, -40, W + 80, H + 80); sceneAct();
    if (t < Q.boom) lowres(q => { for (let i = 0; i < 18; i++) { const n = i * .349 + t * .01; poly(q, [[dm.x, GY - 40], [dm.x + Math.cos(n) * 900, GY - 40 + Math.sin(n) * 900], [dm.x + Math.cos(n + .12) * 900, GY - 40 + Math.sin(n + .12) * 900]], 'rgba(58,140,255,.16)'); } });
    me.draw(); if (w > 1) lowres(q => { q.beginPath(); q.rect(-60, -60, W + 120, GY + 66); q.clip(); pillar(q, dm.x, w, t); for (let i = 0; i < 5; i++) { const y = ((i * 110 + t * 22) % 520) - 50; q.strokeStyle = i % 2 ? '#ffffff' : '#8fd8ff'; q.lineWidth = 8; q.beginPath(); q.ellipse(dm.x, y, w * 1.35, 20, 0, 0, 3.14); q.stroke(); } });
    dm.draw(t < Q.boom ? (t % 6 < 3 ? '#081230' : '#1b3ea8') : undefined);
    if (t < Q.boom) lowres(q => { for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, k = (t * .05 + hash(i)) % 1, x = dm.x + s * (60 + k * 330), h = (46 + hash(i + 7) * 70) * (1 - k); poly(q, [[x - 13, GY + 6], [x + s * 26, GY - h], [x + 13, GY + 6]], PAL.hero[i % 4 + 1]); } for (let i = 0; i < 3; i++) { const k = (t * .045 + i / 3) % 1; q.strokeStyle = i ? '#ffffff' : '#ffd24a'; q.lineWidth = 12 * (1 - k) + 1; q.beginPath(); q.ellipse(dm.x, GY + 2, 70 + k * 460, 10 + k * 50, 0, 0, 6.284); q.stroke(); } for (let i = 0; i < 16; i++) { const k = (t * .02 + hash(i + 40)) % 1; poly(q, blob(dm.x + (hash(i + 50) - .5) * 560, GY - k * 330, 6 + hash(i + 60) * 12, .6, i, 7), i % 2 ? '#39425e' : '#5a6688'); } for (let i = 0; i < 3; i++) zig(q, dm.x + (hash(i + (t >> 1)) - .5) * 160, -10, dm.x + (hash(i + 9 + (t >> 1)) - .5) * 420, GY, i + (t >> 1), 4, PAL.hero, 40); });
    for (const q of fx) if (!q.under) q.draw(q.t); if (t === Q.land + 1 || t === Q.land + 2 || t === Q.land + 3) invert();
  } else { // nhìn từ vũ trụ: Trái Đất loé một vầng nổ
    const k = (t - Q.orbit) / (Q.back - Q.orbit); lowres(q => { space(q, t, 400, 470, 300 - k * 20); const x = 400 + 60 * f, y = 226 + k * 8; for (let i = 0; i < 3; i++) { const v = clamp(k * 1.5 - i * .16, 0, 1); if (v <= 0) continue; q.strokeStyle = PAL.hero[i]; q.lineWidth = 16 * (1 - v) + 1; q.beginPath(); q.ellipse(x, y, v * 330, v * 92, .08, 0, 6.284); q.stroke(); } for (let i = 0; i < 14; i++) shard(q, x, y, (170 + hash(i) * 190) * (1 - k * .8), 9 * (1 - k), i * .449, i % 2 ? '#ffffff' : '#ffd24a'); for (const [z, c] of [[1.3, '#3a8cff'], [1, '#8fd8ff'], [.7, '#fff0b0'], [.45, '#ffffff']]) poly(q, blob(x, y, 74 * z * (1 - k * .55), .3, (t >> 1) + z * 5, 24, .7), c); cannon(q, 60, 400, -400); }); cineText('Trái Đất, bình yên.', 400, 408, 24, '#ffffff', clamp((k - .25) * 5, 0, 1));
  }
}
/* ---------- Vườn Địa Đàng ---------- */
function eden(q, t, k) { // trời hoàng hôn hồng, tia nắng, cây trái cấm khổng lồ ở giữa
  ['#2a1238', '#5a1f4e', '#8e3560', '#c8606a', '#eda070', '#f8d49a'].forEach((c, i) => { q.fillStyle = c; q.fillRect(-60, -60 + i * 72, W + 120, 140); }); for (let i = 0; i < 16; i++) { const n = i * .393 + t * .004; poly(q, [[400, 190], [400 + Math.cos(n) * 900, 190 + Math.sin(n) * 900], [400 + Math.cos(n + .16) * 900, 190 + Math.sin(n + .16) * 900]], 'rgba(255,236,170,.13)'); } dot(q, 400, 190, 120, '#ffe6a8'); dot(q, 400, 190, 98, '#fff8dc');
  for (let i = 0; i < 12; i++) poly(q, blob(i * 74 - 10, 352, 58 + hash(i) * 30, .4, i, 16), i % 2 ? '#3a2448' : '#4a2c50'); q.fillStyle = '#1f4a2c'; q.fillRect(-60, 372, W + 120, 120);
  const h = 330 * k, W0 = 46; const trunk = (w, c) => { const P = []; for (let i = 0; i <= 10; i++) { const v = i / 10; P.push([400 - w * (1 - v * .55 + (v < .2 ? (.2 - v) * 5 : 0)) + Math.sin(v * 6) * 9, GY + 6 - v * h]); } for (let i = 10; i >= 0; i--) { const v = i / 10; P.push([400 + w * (1 - v * .55 + (v < .2 ? (.2 - v) * 5 : 0)) + Math.sin(v * 6) * 9, GY + 6 - v * h]); } poly(q, P, c); }; trunk(W0 + 6, '#1a0c14'); trunk(W0, '#4a2a26'); trunk(W0 * .5, '#6a4030');
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const y = GY - h * (.52 + j * .16), l = (190 - j * 46) * k; for (const [c, w] of [['#1a0c14', 24 - j * 4], ['#4a2a26', 16 - j * 3]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(400, y); q.quadraticCurveTo(400 + s * l * .6, y - 8, 400 + s * l, y - 62); q.stroke(); } }
  const kk = clamp((k - .45) / .55, 0, 1); if (kk > 0) for (const [c, z, d] of [['#0a2410', 1.12, 0], ['#1f6a2c', 1, 0], ['#3cae4a', .8, -14], ['#8fe06a', .42, -30]]) for (let i = 0; i < 13; i++) { const x = 400 + (i - 6) * 58, y = 98 - Math.cos((i - 6) * .26) * 58 + (i % 2) * 34; poly(q, blob(x + d * .4, y + d, 70 * z * kk, .3, i * 3 + (t >> 4), 16), c); } if (kk > .7) for (let i = 0; i < 11; i++) { const x = 90 + i * 62, y = 112 + (i * 47 % 60) + Math.sin(t / 14 + i) * 4; dot(q, x, y, 20, 'rgba(255,226,120,.3)'); bigApple(q, x, y, 11, Math.sin(t / 14 + i) * .2); }
  for (let i = 0; i < 40; i++) { const x = i * 21 - 8, hh = (12 + hash(i) * 26) * k; poly(q, [[x - 5, GY + 8], [x + Math.sin(t / 12 + i) * 5, GY - hh], [x + 6, GY + 8]], i % 3 ? '#2a7a30' : '#5ac84a'); if (i % 4 === 0) { const y = GY - hh - 6; for (let j = 0; j < 5; j++) dot(q, x + Math.cos(j * 1.257) * 6 * k, y + Math.sin(j * 1.257) * 6 * k, 4 * k, i % 8 ? '#f8a8c8' : '#ffd24a'); dot(q, x, y, 3 * k, '#ffffff'); } }
}
function coil(q, t, k, front, cx) { // rắn quấn quanh địch, đầu vươn cao phía trên
  const n = 52, H0 = 300 * k, P = i => { const v = i / n; return [cx + Math.sin(v * 17 - t / 8) * (66 - 26 * v), GY + 14 - v * H0, Math.cos(v * 17 - t / 8), 27 - v * 8]; }; for (const [d, c] of [[4, 1], [0, 0]]) for (let i = 0; i < n; i++) { const [x, y, z, r] = P(i); if (z > 0 !== front) continue; dot(q, x, y, r + d, c ? '#0a2410' : i % 4 < 2 ? '#3cae4a' : '#2a8a38'); if (!c) { dot(q, x - 3, y - r * .36, r * .5, i % 4 < 2 ? '#8fe06a' : '#5ac84a'); if (i % 4 === 0) poly(q, [[x - 9, y - 4], [x, y - 14], [x + 9, y - 4], [x, y + 5]], '#ffd24a'); } }
  if (front && k > .4) { const [x, y] = P(n - 1); const f = ult.f; serpHead(q, x, y - 18, f > 0 ? Math.PI - .35 : .35, 1.75, .35 + Math.max(0, Math.sin(t / 5)) * .45, t); }
}
function adamUltDraw(u, t) {
  const Q = AU, f = u.f, k = ease(clamp((t - Q.tree) / 46, 0, 1));
  if (t >= Q.face && t < Q.boom) { // cận: đầu mãng xà lao tới, há miệng rồi ngoạm sập
    const q0 = t - Q.face, o = t < Q.bite ? ease(clamp((q0 - 4) / 12, 0, 1)) : Math.max(0, 1 - (t - Q.bite) / 2.5), z = 4.4 + ease(q0 / 22) * 1.6; lowres(q => { q.fillStyle = '#14041a'; q.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 24; i++) { const n = i * .262 + t * .02; poly(q, [[400, 220], [400 + Math.cos(n) * 900, 220 + Math.sin(n) * 900], [400 + Math.cos(n + .1) * 900, 220 + Math.sin(n + .1) * 900]], i % 2 ? '#3a1030' : '#1f3a1c'); } for (let i = 0; i < 22; i++) { const n = hash(i + (t >> 1)) * 6.284; shard(q, 400 + Math.cos(n) * 370, 225 + Math.sin(n) * 230, 90, 5, n, i % 2 ? '#ffffff' : '#9be07a'); } q.save(); q.translate(400, 225); q.scale(f, 1); q.translate(-400, -225); const P = []; for (let i = 0; i < 10; i++) P.push([330 - i * 42 - z * 8, 240 + i * 13 + Math.sin(t / 4 + i) * 8]); serpBody(q, P, 27 * z * .82, 27 * z * .74, t); serpHead(q, 346 + q0 * 1.6, 228, -.04 + Math.sin(t) * .02, z, o, t); q.restore(); });
    if (t >= Q.bite) { g.fillStyle = `rgba(255,255,255,${.25 + (t - Q.bite) * .09})`; g.fillRect(-40, -40, W + 80, H + 80); } return;
  }
  const out = t > Q.end - 26 ? (Q.end - t) / 26 : 1; if (out < 1) g.drawImage(bgc2, 0, 0); g.save(); g.globalAlpha = out; lowres(q => eden(q, t, k)); g.restore(); sceneAct(); const sk = t < Q.boom ? ease(clamp((t - Q.snake) / 26, 0, 1)) : 0;
  if (sk) lowres(q => { q.beginPath(); q.rect(-60, -60, W + 120, GY + 66); q.clip(); coil(q, t, sk, false, dm.x); }); me.draw(); dm.draw(t >= Q.hit && t < Q.boom && (t - Q.hit) % Q.gap < 3 ? 'rgba(255,220,230,.85)' : undefined);
  if (sk) lowres(q => { q.beginPath(); q.rect(-60, -60, W + 120, GY + 66); q.clip(); coil(q, t, sk, true, dm.x); });
  lowres(q => { for (let i = 0; i < 44; i++) { const v = (t * (.006 + hash(i) * .006) + hash(i + 50)) % 1; shard(q, (hash(i + 90) * 900 + t * 1.6 + Math.sin(v * 9 + i) * 40) % 860 - 30, v * 470 - 20, 8, 4, t * .08 + i, i % 3 ? '#f8a8c8' : i % 2 ? '#ffffff' : '#9be07a'); } if (t > Q.lift && t < Q.boom) for (let i = 0; i < 5; i++) { const n = hash(i + (t >> 2)) * 6.284; shard(q, dm.x + Math.cos(n) * 120, GY - 190 + Math.sin(n) * 90, 34, 4, n, '#ffffff'); } });
  for (const q of fx) if (!q.under) q.draw(q.t);
  if (t > Q.tree + 6 && t < Q.snake + 2) { const c = clamp((t - Q.tree - 6) / 10, 0, 1) * clamp((Q.snake + 2 - t) / 6, 0, 1); cineText('VƯỜN ĐỊA ĐÀNG', 400, 232, 46, '#ffffff', c); }
}
function ultDraw() {
  const u = ult, t = u.t, Q = UQ();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) { const s = Math.min(24, shake); g.translate(400, 225); g.scale(1.035, 1.035); g.translate(-400 + ((hash(t * 1.3) - .5) * s | 0), -225 + ((hash(t * 1.3 + 7) - .5) * s * .6 | 0)); }
  if (t < Q.intro) { // cận mặt Gia Tuấn
    const adam = isAdam(), k = 3.6 + t * .014, gl = clamp((t - 24) / 10, 0, 1); lowres(q => { q.fillStyle = adam ? '#0c2410' : '#060a1e'; q.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 22; i++) { const n = i * .2856 + t * .012 * (1 + gl * 2); poly(q, [[400, 210], [400 + Math.cos(n) * 900, 210 + Math.sin(n) * 900], [400 + Math.cos(n + .1) * 900, 210 + Math.sin(n + .1) * 900]], adam ? (gl ? '#1f5a2c' : '#133a1c') : (gl ? '#1b3ea8' : '#101c4a')); } if (gl) for (let i = 0; i < 20; i++) { const n = hash(i + (t >> 1)) * 6.284; shard(q, 400 + Math.cos(n) * 380, 220 + Math.sin(n) * 240, 80, 5, n, i % 2 ? '#ffffff' : adam ? '#9be07a' : '#ffd24a'); } });
    stamp({ ...IDLES[adam ? 3 : 2], head: 4, shout: t > 28, cube: 0 }, adam ? 3 : 2, 400, 330 + 180 * k, u.f, k); if (t >= 28 && t < 31) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-40, -40, W + 80, H + 80); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 48); g.fillRect(0, H - 56, W, 56); cineText(t < 28 ? (adam ? 'Đừng ăn táo…' : 'Trái Đất gọi…') : (adam ? 'Vì có rắn đấy!' : 'KHAI HỎA!'), 400, 432, t < 28 ? 24 : 32, '#ffffff', clamp(t / 6, 0, 1) * clamp((Q.intro - t) / 5, 0, 1)); if (t > Q.intro - 4) { g.fillStyle = `rgba(255,255,255,${(t - Q.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  if (isAdam()) adamUltDraw(u, t); else heroUltDraw(u, t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash && !(!isAdam() && t > HU.land && t < HU.land + 4)) { g.fillStyle = `rgba(255,255,255,${Math.min(.85, flash / 11)})`; g.fillRect(0, 0, W, H); }
}
