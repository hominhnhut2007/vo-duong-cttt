// Đại tất sát của KhoaX dạng 2 (3 vạch, S+I): "Diệt Thế Tinh Vân", dựng theo clip mẫu; thần thể, nền trời, thiên thạch, vụ nổ là hình cắt từ clip (than-the.js).
// 0 chắp hai nắm tay, dây sáng quấn quanh · 44 bung, không gian vỡ như kính · 62 vũ trụ, áo choàng cháy từ chân lên đầu, hiện thần thể cao gấp ba · 104 hai hố đen mở ở hai bàn tay, hút thiên thạch · 168 xoay người đẩy hai tay
// 178-268 mưa thiên thạch (6 đòn) · 286 vòm nổ xanh · 292 các hành tinh nổ theo · 336 lửa rút xuống, về lại dáng thường. Tổng sát thương 360 như các tuyệt kỹ khác.
const UT = { crack: 44, cosmos: 62, holes: 104, push: 168, rain: 182, big: 286, back: 336, end: 368 }, HITS = [184, 201, 218, 235, 252, 268], HIT = 30, FINAL = 360 - HIT * HITS.length;
const TY = 212; // ngôi sao ở bụng thần thể nằm ở độ cao này trên sân
let ROCK2 = null, HOLE = null;
function ultArt() { // thiên thạch lửa cam đổi màu từ bộ lửa xanh; hố đen xoáy vẽ sẵn một lần
  if (ROCK2) return; const im = IMGT.rock, [c, q] = mk(im.width, im.height, 1); q.drawImage(im, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const r = p[i], G = p[i + 1], b = p[i + 2], k = G - Math.max(b, r * .55); if (p[i + 3] && G > r - 12 && G - b > 26) { const y = clamp((r - 40) / 200, 0, 1); p[i] = Math.min(255, 205 + 50 * y); p[i + 1] = 62 + 175 * y; p[i + 2] = 22 + 90 * y * y; if (G < 90) { p[i] *= .5; p[i + 1] *= .5; } } } q.putImageData(d, 0, 0); ROCK2 = c;
  const [h, z] = mk(240, 240); let n = 1; const rn = () => hash(n++ * 1.91); z.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 520; i++) { const arm = i % 9 * .698 + (rn() - .5) * .34, r0 = 27 + rn() ** 1.7 * 78, L = .35 + rn() * .75, hot = 1 - (r0 - 27) / 80; z.strokeStyle = hot > .82 ? '#ffd9a0' : hot > .6 ? '#f0904a' : hot > .35 ? '#c8562a' : '#6e2c22'; z.globalAlpha = .1 + hot * .2; z.lineWidth = rn() < .3 ? 3 : 1.6; z.beginPath(); for (let j = 0; j <= 8; j++) { const a = arm + (r0 - 27) * .021 + j / 8 * L, r = r0 + j / 8 * L * 15; z[j ? 'lineTo' : 'moveTo'](120 + Math.cos(a) * r, 120 + Math.sin(a) * r); } z.stroke(); }
  z.globalCompositeOperation = 'source-over'; z.globalAlpha = 1; for (const [r, col] of [[29, '#ff9c4a'], [27, '#ffe9b4'], [24.5, '#1a0805'], [22, '#030104']]) { z.fillStyle = col; z.beginPath(); z.arc(120, 120, r, 0, 6.284); z.fill(); } HOLE = h;
}
function meteor(x, y, a, r, t, green, i) { g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); g.scale(r / 30, r / 30); g.drawImage(green ? IMGT.rock : ROCK2, 0, 88 * (((t >> 2) + i) % 5), 248, 88, -206, -44, 248, 88); g.restore(); }
const PING = [0, 1, 2, 3, 4, 3, 2, 1];
function thanThe(t) { // khung hình của thần thể theo nhịp ulti: [đoạn, số khung, cỡ]
  const at = (k, i) => [k, clamp(i | 0, 0, TT[k].length - 1)];
  if (t < UT.cosmos) return null; if (t < UT.cosmos + 26) return [...at('burn', (t - UT.cosmos) / 2.2), lerp(.7, 1, ease((t - UT.cosmos) / 26))];
  if (t < UT.push - 4) return [...at('wide', (t - UT.cosmos - 26) / 76 * 24), 1]; if (t < UT.push + 4) return [...at('turn', (t - UT.push + 4) / 4), 1];
  if (t < UT.back) return ['push', PING[((t - UT.push - 4) >> 2) % 8], 1]; const q = t - UT.back; if (q < 4) return ['turn', 1 - (q >> 1), 1]; if (q < 24) return [...at('burn', 11 - (q - 4) / 1.7), lerp(1, .42, ease((q - 4) / 20))]; return null;
}
const troi = t => [Math.sin(t / 31) * 3, Math.sin(t / 22) * 6];
function drawThan(t) { const F = thanThe(t); if (!F) return; const [k, i, s] = F, [x, y, w, h, a, b] = TT[k][i], f = me.face, [ox, oy] = troi(t), push = k === 'push' ? 9 * ease(clamp((t - UT.push - 4) / 8, 0, 1)) + 3 * Math.sin(t / 9) : 0, foot = lerp(GY - 86, TY, clamp((s - .42) / .58, 0, 1)); g.save(); g.translate(Math.round(me.x + (ox + push) * f), Math.round(foot + oy)); g.rotate(Math.sin(t / 27) * .018 * f); g.scale(f * s, s); g.drawImage(IMGT.body, x, y, w, h, a, b, w, h); g.restore(); }
const PLANETS = [[70, 366, 26, 0], [54, 128, 22, 8], [150, 262, 14, 16], [470, 74, 15, 24], [488, 392, 18, 30]]; // các hành tinh nổ theo: x, y, cỡ, trễ
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1; ult = { t: 0, a, f, nova: 0 }; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Diệt Thế Tinh Vân'; ultArt();
  me.alt = me.vy = 0; me.x = 400 - 62 * f; me.face = f; dm.face = -f; dm.x = 400 + 278 * f; ult.dx = dm.x; dm.alt = 0; if (dm.hp > 0) dm.play('hit');
}
const UP = t => 62 * ease(clamp((t - UT.crack) / 40, 0, 1)) * (1 - ease(clamp((t - UT.back - 20) / 12, 0, 1)));
const FIST0 = { torso: -2, head: 8, y: -30, aF: 34, fF: 176, aB: 22, fB: 158, fist: 1, tL: -8, kL: -26, tR: 20, kR: -28 }, WIDE = { torso: -8, head: -6, y: -20, aF: 62, fF: 96, aB: -66, fB: -46, fist: 0, nova: 1, glow: 1, tL: -2, kL: -14, tR: 10, kR: -14, fL: 50, fR: 50 }, GATHER = { ...WIDE, torso: -16, head: -10, aF: 112, fF: 150, aB: 60, fB: 132 }, SHOVE = { ...WIDE, torso: 22, head: -12, aF: 72, fF: 74, aB: 62, fB: 70, x: 14, tL: -34, kL: -62, tR: 20, kR: -26 };
function ultPose(t) { // các dáng nối nhau bằng đường cong êm, có nhịp trôi lơ lửng
  const S = (a, b, t0, n) => mix(a, b, (u => u * u * (3 - 2 * u))(clamp((t - t0) / n, 0, 1))), w = Math.sin(t / 15); let q;
  if (t < UT.crack) q = S(me.base(), FIST0, 0, 16); else if (t < UT.push - 16) q = S({ ...FIST0, nova: t >= UT.cosmos ? 1 : 0, fist: 0 }, { ...WIDE, nova: t >= UT.cosmos ? 1 : 0 }, UT.crack, 20); else if (t < UT.push) q = S(WIDE, GATHER, UT.push - 16, 14); else if (t < UT.big + 26) { const u = clamp((t - UT.push) / 7, 0, 1); q = mix(GATHER, SHOVE, ease(u)); } else q = S(SHOVE, { ...me.base(), nova: 0 }, UT.big + 26, 34);
  q = { ...q }; q.y += w * 5; q.aF += w * 2.5; q.aB -= w * 2.5; q.kL += Math.sin(t / 15 - .8) * 4; q.kR -= Math.sin(t / 15 - .8) * 4; q.nova = 0; q.hov = 1; return q;
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over; me.face = f; me.alt = UP(t); cloth(me); me.pose = ultPose(t); u.nova = !!thanThe(t);
  if (t < UT.big) { dm.x = u.dx; if (alive && !['hit', 'launch', 'down'].includes(dm.an)) dm.play('hit'); } if (alive && t > UT.crack) dm.alt = t < UT.big ? lerp(dm.alt, 58 + Math.sin(t / 13) * 6, .08) : Math.max(0, dm.alt - 7);
  if (t === 2) thud(.3); if (t < UT.crack && t % 9 === 0) hum(); if (t === UT.crack) { shake = 22; flash = 7; thud(1); whoosh(); zapSfx(); } if (t === UT.cosmos) { flash = 7; thud(.7); } if (t === UT.holes) { thud(.8); shake = 8; } if (t > UT.holes && t < UT.push && t % 10 === 0) hum(); if (t === UT.push) { shake = 14; flash = 7; whoosh(); thud(.9); starburst(me.x + 122 * f, TY - 52, 120, 22, [FG.g, FG.l, FG.w]); }
  if (t > UT.rain - 6 && t < UT.big && t % 7 === 0) whoosh();
  if (HITS.includes(t)) { me.landed = 1; if (alive) hurt(u.a, [HIT, 2000, 0, 'soft', 1], 'ult'); stop = 0; thud(.55); shake = Math.max(shake, 11); const i = HITS.indexOf(t); blast(dm.x + (hash(i) - .5) * 40, GY - 80 - dm.alt + (hash(i + 9) - .5) * 60, 58, i % 2); }
  if (t === UT.big) { flash = 11; shake = 34; thud(1); whoosh(); if (alive) hurt(u.a, [FINAL, 2000, 18, 'launch', 1], 'ult'); stop = 0; }
  for (const [x, y, r, d] of PLANETS) if (t === UT.big + 6 + d) { thud(.4); blast(f > 0 ? x : W - x, y, r * 2.6, 0); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; me.sp = null; punch(0, 1, 400, 225); me.play('idle'); }
}
function boom(img, n, cols, size, x, y, d, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(img, n % cols * size, (n / cols | 0) * size, size, size, x - d / 2, y - d / 2, d, d); g.restore(); }
function blast(x, y, r, green) { // thiên thạch nổ: khung nổ cắt từ clip, thêm đá văng
  add(26, t => { const n = Math.min(5, t / 3 | 0), fade = clamp((26 - t) / 9, 0, 1); boom(IMGT.hit, n, 6, 150, x, y, r * (2.3 + t * .02), fade); for (let i = 0; i < 9; i++) { const a = i * .698 + .3, d = r * (.4 + hash(i) * .9) * ease(t / 26); g.globalAlpha = fade; rock(x + Math.cos(a) * d, y + Math.sin(a) * d + t * t * .03, 2.5 + i % 3 * 1.5, t * .2 + i, 0, i); } g.globalAlpha = 1; });
}
function sunHole(x, y, k, t, dir) { if (k < .02) return; g.save(); g.translate(x, y); g.scale(dir * k * 1.12, k * 1.02); g.rotate(-t * .05); g.drawImage(HOLE, -120, -120); g.restore(); } // hố đen lửa cam hút thiên thạch
function glassDraw(t) { // không gian vỡ: vết nứt toả từ người, rồi từng mảnh sân rơi xuống lộ vũ trụ
  const q = t - UT.crack, x = me.x, y = GY - 96 - me.alt; if (q < 0) return;
  if (t < UT.cosmos) { for (let i = 0; i < 13; i++) { const a = i * .4833 + .2; let px = x, py = y; for (let j = 0; j < 5; j++) { const L = 36 + j * 34, b = a + (hash(i * 5 + j) - .5) * .7, nx = px + Math.cos(b) * L, ny = py + Math.sin(b) * L; if (q * 1.2 > j) { line(px, py, nx, ny, 5 - j * .6, '#0a1614'); line(px, py, nx, ny, 2.2 - j * .25, i % 3 ? '#e6fff0' : FG.l); } px = nx; py = ny; } } return; }
  const k = t - UT.cosmos; if (k > 34) return; for (let i = 0; i < 40; i++) { const cx = (i % 8 + .5) * 106 - 20, cy = ((i / 8 | 0) + .5) * 96 - 10, dx = cx - x, dy = cy - y, l = Math.hypot(dx, dy) || 1, v = 3 + hash(i) * 5, px = cx + dx / l * v * k, py = cy + dy / l * v * k * .6 + k * k * .22, a = k * (hash(i + 7) - .5) * .16, s = 1 - k / 40; g.save(); g.translate(px, py); g.rotate(a); g.scale(s, s); g.beginPath(); [[-58, -44], [12, -58], [60, -12], [34, 50], [-40, 46]].forEach(([u, w], j) => { u *= .8 + .4 * hash(i * 3 + j); w *= .8 + .4 * hash(i * 7 + j); j ? g.lineTo(u, w) : g.moveTo(u, w); }); g.closePath(); g.save(); g.clip(); g.drawImage(bgc2, -cx, -cy); g.restore(); g.strokeStyle = i % 3 ? '#c8ffe0' : FG.l; g.lineWidth = 2; g.stroke(); g.restore(); }
}
function ultDraw() {
  const u = ult, t = u.t, f = u.f, sm = g.imageSmoothingEnabled; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const zoom = t < UT.cosmos ? 1 + .75 * ease(clamp(t / 22, 0, 1)) : 1; // tới lúc hoá thần thể thì máy quay lùi ra, thần thể choán khung g.save(); if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (zoom > 1.001) { g.translate(400, 250); g.scale(zoom, zoom); g.translate(-lerp(400, me.x, clamp((zoom - 1) / .75, 0, 1)), -lerp(250, GY - 92, clamp((zoom - 1) / .75, 0, 1))); }
  const back = clamp((t - UT.back - 8) / 20, 0, 1), sky = t >= UT.cosmos && back < 1; g.drawImage(bgc2, 0, 0); if (!sky) { g.fillStyle = `rgba(3,8,8,${.55 * (1 - back)})`; g.fillRect(-60, -60, W + 120, H + 120); }
  if (sky) { g.globalAlpha = 1 - back; const dr = Math.sin(t / 90) * 10; if (f < 0) { g.save(); g.translate(W, 0); g.scale(-1, 1); } g.drawImage(IMGT.sky, -22 - dr, -12, 844, 475); if (f < 0) g.restore(); for (let i = 0; i < 20; i++) { g.globalAlpha = (1 - back) * (.3 + .6 * Math.abs(Math.sin(t * .06 + i * 1.7))); spark4(hash(i) * 800, hash(i + 50) * 430, 1.6 + hash(i + 90) * 3); } g.globalAlpha = 1; }
  const o = ease(clamp((t - UT.holes) / 26, 0, 1)) * clamp((UT.push + 16 - t) / 20, 0, 1), HX = [-1, 1].map(q => [me.x + q * 158, TY - 16 + troi(t)[1] * .5]); if (o > 0) HX.forEach((h, i) => sunHole(h[0], h[1], o, t, i ? 1 : -1));
  if (t > UT.holes && t < UT.push + 6) for (let i = 0; i < 26; i++) { const h = i % 2, q = ((t - UT.holes) * .013 + hash(i)) % 1, k = clamp((t - UT.holes) / 14, 0, 1) * clamp((UT.push + 6 - t) / 8, 0, 1), an = i * 2.4 + q * 4 * (h ? 1 : -1), r = lerp(170, 16, q ** 1.5); g.globalAlpha = k * Math.min(1, q * 6); rock(HX[h][0] + Math.cos(an) * r, HX[h][1] + Math.sin(an) * r * .8, (4 + i % 4 * 3) * (1 - q * .5), t * .05 + i, i % 3 === 0, i); } g.globalAlpha = 1; // đá trôi xoáy vào hai hố
  for (const q of fx) if (q.under) q.draw(q.t); if (t >= UT.crack && t < UT.cosmos) glassDraw(t);
  const than = !!thanThe(t); if (!than) mist(me, me.x, GY - me.alt); if (t >= UT.rain - 14 && t < UT.big + 20) meteors(t, 0); dm.draw(HITS.some(h => t >= h && t < h + 4) ? 'rgba(190,255,170,.85)' : undefined); if (than) { drawThan(t); embers2(t); } else { me.draw(); handGlow(me); }
  if (t < UT.crack + 4) { const k = clamp(t / 10, 0, 1), [x, y] = toStage(me, me.pose.hand || [40, -150]); for (let j = 0; j < 3; j++) { const P = [], Q = []; for (let i = 0; i <= 14; i++) { const a = t * .22 + j * 2.1 + i * .2, r = 30 + j * 9, w = 2.6 * Math.sin(i / 14 * Math.PI) * k; P.push([x - 6 * f + Math.cos(a) * r, y + Math.sin(a) * (r * .55 + w)]); Q.unshift([x - 6 * f + Math.cos(a) * r, y + Math.sin(a) * (r * .55 - w) + 1]); } poly([...P, ...Q], j % 2 ? '#a8f7ff' : '#3fd9ec'); } }
  if (t >= UT.crack && t < UT.crack + 22) { const q = t - UT.crack, [x, y] = [me.x, GY - 96 - me.alt], k = ease(clamp(q / 7, 0, 1)), al = clamp((22 - q) / 10, 0, 1); g.globalAlpha = al; for (let i = 0; i < 22; i++) { const a = i * .2856 + .1, L = (90 + 120 * hash(i)) * k; poly([[x + Math.cos(a - .09) * 20, y + Math.sin(a - .09) * 20], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a + .09) * 20, y + Math.sin(a + .09) * 20]], i % 4 === 0 ? HC.g : i % 2 ? FG.l : FG.y); } disc(x, y, 34 * al, '#ffffff'); g.globalAlpha = 1; }
  if (t >= UT.cosmos) glassDraw(t); if (t >= UT.rain - 14 && t < UT.big + 20) meteors(t, 1); for (const q of fx) if (!q.under) q.draw(q.t);
  if (t >= UT.big && t < UT.big + 50) { const q = t - UT.big; boom(IMGT.dome, Math.min(11, q / 4 | 0), 4, 320, u.dx - 8 * f, GY - 176, 372, clamp((50 - q) / 14, 0, 1)); }
  g.restore(); g.fillStyle = '#000'; const b = clamp(t / 12, 0, 1) * clamp((UT.end - t) / 10, 0, 1); g.fillRect(0, 0, W, 26 * b); g.fillRect(0, H - 40 * b, W, 40 * b);
  if (t > 6 && t < UT.crack) cineText('Để ta cho ngươi thấy…', 400, 438, 22, '#d8fff0', clamp((t - 6) / 8, 0, 1)); if (t > UT.cosmos + 8 && t < UT.holes + 46) cineText('DIỆT THẾ TINH VÂN', 400, 439, 30, FG.l, clamp((t - UT.cosmos - 8) / 8, 0, 1) * clamp((UT.holes + 46 - t) / 10, 0, 1));
  if (flash) { g.fillStyle = `rgba(232,255,236,${Math.min(.8, flash / 9)})`; g.fillRect(0, 0, W, H); } g.imageSmoothingEnabled = sm;
}
function meteors(t, front) { // mưa thiên thạch lửa xanh lẫn cam, tất cả lao về phía địch; viên cuối to nhất
  const f = ult.f, X = ult.dx, Y = GY - 80 - dm.alt;
  if (front) HITS.forEach((h, i) => { const q = (t - h + 24) / 24; if (q < 0 || q > 1) return; const x0 = X - f * (520 + 60 * hash(i)), y0 = -30 + 380 * hash(i + 3), x = lerp(x0, X, q ** 1.15), y = lerp(y0, Y, q ** 1.15); meteor(x, y, Math.atan2(Y - y0, X - x0), 21 + 7 * hash(i + 6), t, i % 2, i); });
  for (let i = 0; i < 26; i++) { if ((i % 3 === 0) !== !!front) continue; const s = .75 + hash(i) * .8, q = ((t - UT.rain + 14) * .017 * s + hash(i + 20)) % 1.25, k = clamp((t - UT.rain + 14) / 12, 0, 1) * clamp((UT.big + 20 - t) / 16, 0, 1), a = .38 + hash(i + 31) * .3, L = 1150, x0 = -140 + hash(i + 40) * 620, y0 = -120 - hash(i + 50) * 100 + (i % 5) * 90, x = x0 + Math.cos(a) * L * q, y = y0 + Math.sin(a) * L * q; g.globalAlpha = k * (front ? 1 : .8); meteor(f > 0 ? x : W - x, y, f > 0 ? a : Math.PI - a, (front ? 11 : 6) + hash(i + 60) ** 2 * (front ? 20 : 9), t, i % 3, i); } g.globalAlpha = 1;
  if (front) { const q = (t - UT.big + 30) / 30; if (q > 0 && q <= 1) { const x0 = X - f * 640, y0 = -90, x = lerp(x0, X, q ** 1.5), y = lerp(y0, Y, q ** 1.5); meteor(x, y, Math.atan2(Y - y0, X - x0), 54, t, 1, 3); } }
}

function embers2(t) { // đốm lửa bay lên từ tóc và hai tay
  for (let i = 0; i < 16; i++) { const q = (t * (.018 + hash(i) * .014) + hash(i + 7)) % 1, w = t >= UT.push && t < UT.back, B = i % 3 === 0 ? [w ? 18 : -2, -122] : w ? [86 + hash(i) * 40, -66] : [(i % 3 === 1 ? 1 : -1) * 101, -66], x = me.x + (B[0] + (hash(i + 3) - .5) * 46 + Math.sin(q * 7 + i) * 6) * me.face, y = TY + troi(t)[1] + B[1] - q * 58, z = 3.2 * (1 - q); g.globalAlpha = clamp((1 - q) * 2, 0, 1); g.fillStyle = q < .4 ? FG.y : q < .75 ? FG.l : FG.g; g.fillRect(x | 0, y | 0, Math.ceil(z), Math.ceil(z * 1.5)); } g.globalAlpha = 1;
}
