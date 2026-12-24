// Tuyệt kỹ Bát Môn: xông qua tám cánh cổng, mỗi cổng mở ra người càng rực; lặng một nhịp, máu bốc hơi thành khí đỏ;
// tám đòn từ tám hướng, rồi dồn hết vào một cú đá bọc trong mặt quỷ. Đánh xong tắt lửa, tự mất một ít máu. Không chữ.
const UT = { gates: 156, hush: 176, burst: 214, rush: 298, wind: 344, fly: 366, ink: 378, boom: 412, end: 474 };
const GT = [8, 34, 57, 77, 95, 111, 125, 137], HITS = 8, HIT = 20, FINAL = 360 - HIT * HITS, PRICE = 50; // tổng 360 như các tuyệt kỹ khác; PRICE: máu tự mất, không bao giờ chết vì nó
const GLOW = ['#e8dcc0', '#ffe9a0', '#ffd05a', '#ffb02e', '#ff8a22', '#ff5a1c', '#ff3020', '#ff1238'];
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1; ult = { t: 0, a, v: dm, f, x0: 0 }; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Bát Môn';
  me.alt = me.vy = 0; me.x = clamp(400 - 190 * f, 110, W - 110); me.face = f; dm.face = -f; dm.x = clamp(400 + 120 * f, 110, W - 110); ult.x0 = me.x; if (dm.hp > 0) dm.play('hit');
}
const KICK = { ...IDLE2, torso: -38, head: 18, tR: 100, kR: 98, tL: -34, kL: -96, aF: -70, fF: -30, aB: -60, fB: -10, air: 1 }, CROUCH2 = { ...IDLE2, torso: 40, head: -14, tL: -66, kL: -20, tR: 74, kR: -22, aF: -40, fF: 30, aB: -80, fB: -30, shut: 1 };
const RP = [PUNCHF, KICK, PUNCHB, { torso: -16, tR: 112, kR: -8, tL: -8, kL: -20, aF: 8, fF: 96, aB: -40, fB: 50 }, KICK, PUNCHF, { torso: 30, tR: 34, kR: 26, tL: -30, kL: -90, aF: 70, fF: 110, aB: -80, fB: -30, air: 1 }, KICK].map(p => ({ ...IDLE2, ...p, x: 0, y: 0 }));
const RA = [0, -.5, 3.6, 1.5, .55, 2.75, -1.5, 3.14]; // hướng lao vào của từng đòn
const RQ = [[430, 236], [470, 214], [520, 180], [452, 220], [452, 150], [380, 172], [420, 116], [430, 250], [540, 150]]; // địch bị hất tới đâu sau từng đòn
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  GT.forEach((k, i) => { if (t === k) { thud(.6 + i * .06); crackSfx(.3 + i * .05); } if (t === k + 5) { shake = 8 + i * 2; thud(1); } });
  if (t === UT.gates + 8) lub(1.7); if (t === UT.hush) { roarSfx(1); thud(1); shake = 34; } if (t > UT.hush && t < UT.burst && t % 8 === 0) shake = Math.max(shake, 10);
  for (let i = 0; i < HITS; i++) if (t === UT.burst + i * 10 + 4) { shake = 18; u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.8); slapSfx(); }
  if (t === UT.rush + 2) lub(1.4); if (t === UT.rush + 20) whoosh(); if (t > UT.rush && t < UT.wind) shake = Math.max(shake, 2 + (t - UT.rush) / 7 | 0); if (t === UT.wind) { roarSfx(1); whoosh(); thud(1); shake = 30; }
  if (t === UT.fly) { shake = 34; dm.alt = 0; dm.an = 'idle'; thud(1); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; } if (t === UT.ink) { thud(1); shake = 40; }
  if (t === UT.boom) { me.x = clamp(400 - 60 * f, 110, W - 110); dm.x = clamp(400 + 150 * f, 90, W - 90); dm.alt = 230; dm.play('launch'); fling(dm, 7 * f, -1, { bounces: 1 }); dm.hurtT = 0; lavaCrack(400, 1); me.gate = 0; if (alive || me.hp > PRICE) me.hp = Math.max(1, me.hp - PRICE); }
  me.pose = t < UT.boom ? { ...IDLE2 } : { ...IDLE2, torso: 34, head: 22, ...LOW2, aF: 30, fF: 46, aB: -16, fB: 10, shut: 1, blink: 1 }; if (t > UT.end - 14) me.pose = { ...IDLE2, shut: 1 }; me.face = f;
  if (t < UT.fly) { dm.alt = 0; if (alive && dm.an !== 'hit') dm.play('hit'); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}

/* ---------- cổng: hai cánh đá nẹp sắt, dựng theo hạt pixel ---------- */
const GWD = 74, GHT = 112; let DOOR = null;
function doorArt() { // một cánh; đinh tán, nẹp, nửa vòng mặt quỷ khắc ở mép trong
  if (DOOR) return DOOR; const [c, q] = lay(GWD, GHT), p = (x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); }; p(0, 0, GWD, GHT, '#120a0c');
  for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const x = 2 + i * 18 - (j % 2 ? 8 : 0), y = 2 + j * 16, s = hash(i + j * 7, 3); p(Math.max(2, x), y, Math.min(17, GWD - 3 - x), 15, ['#4a3a38', '#544240', '#43332f', '#5c4a46'][s * 4 | 0]); p(Math.max(2, x), y, Math.min(17, GWD - 3 - x), 2, '#75605a'); p(Math.max(2, x), y + 13, Math.min(17, GWD - 3 - x), 2, '#2c1f1e'); }
  for (const y of [16, 54, 92]) { p(0, y, GWD, 9, '#1c1416'); p(0, y + 1, GWD, 6, '#6a5a58'); p(0, y + 1, GWD, 2, '#9a8680'); for (let x = 6; x < GWD; x += 13) { p(x, y + 2, 4, 4, '#241a1c'); p(x, y + 2, 3, 2, '#c8b4aa'); } }
  q.strokeStyle = '#1c1012'; q.lineWidth = 7; q.beginPath(); q.arc(GWD, 60, 25, 1.571, 4.712); q.stroke(); q.strokeStyle = '#8a7068'; q.lineWidth = 3; q.beginPath(); q.arc(GWD, 60, 25, 1.571, 4.712); q.stroke(); q.beginPath(); q.arc(GWD, 60, 13, 1.571, 4.712); q.stroke(); return DOOR = c;
}
function gateDraw(rel, i, t) { // rel: khoảng cách tới cổng; càng gần càng to. Tường đá che kín quanh cổng, chỉ nhìn được qua khe cửa
  const s = 2.1 / rel, w = GWD * s, h = GHT * s, cx = 400, cy = 222, o = clamp((t - GT[i]) / 7, 0, 1), op = 1 - (1 - o) ** 3, sq_ = Math.max(.05, 1 - op * .95), al = clamp((rel - .3) / .28, 0, 1), c = GLOW[i], D = doorArt(), L = cx - w, Rr = cx + w, Tp = cy - h / 2, Bt = cy + h / 2; if (al <= 0) return;
  g.save(); g.globalAlpha = al; g.imageSmoothingEnabled = false; const wall = (x, y, ww, hh) => { if (ww > 0 && hh > 0) g.fillRect(x, y, ww, hh); }; g.fillStyle = '#170d10'; wall(-60, -60, L + 60, H + 120); wall(Rr, -60, W + 60 - Rr, H + 120); wall(L, -60, w * 2, Tp + 60); wall(L, Bt, w * 2, H + 60 - Bt);
  g.fillStyle = '#251619'; for (let k = -9; k < 16; k++) { const y = Tp + k * 17 * s; if (y < -20 || y > H) continue; for (let m = 1; m < 7; m++) { const x0 = L - (m * 26 - (k & 1) * 12) * s, x1 = Rr + (m * 26 - 26 + (k & 1) * 12) * s; wall(x0, y, 23 * s, 14 * s); wall(x1, y, 23 * s, 14 * s); } } // gạch tường
  g.fillStyle = '#0c0608'; wall(L - 13 * s, Tp - 15 * s, 13 * s, h + 15 * s); wall(Rr, Tp - 15 * s, 13 * s, h + 15 * s); wall(L - 20 * s, Tp - 21 * s, w * 2 + 40 * s, 19 * s); g.fillStyle = '#6a5450'; wall(L - 11 * s, Tp - 3 * s, 8 * s, h + 3 * s); wall(Rr + 3 * s, Tp - 3 * s, 8 * s, h + 3 * s); wall(L - 18 * s, Tp - 19 * s, w * 2 + 36 * s, 14 * s); g.fillStyle = '#927a72'; wall(L - 18 * s, Tp - 19 * s, w * 2 + 36 * s, 3 * s);
  for (let k = 0; k < 8; k++) { const on_ = k < i || k === i && o > 0; g.fillStyle = on_ ? GLOW[k] : '#2a1c1c'; wall(cx + (k - 4) * 17 * s + 3 * s, Tp - 14 * s, 11 * s, 6 * s); } // tám ô trên xà: cổng thứ mấy thì sáng bấy nhiêu ô
  for (const d of [-1, 1]) { g.save(); g.translate(cx + d * w, cy); g.scale(-d * s * sq_, s); g.drawImage(D, 0, -GHT / 2); g.globalAlpha = al * op * .5; g.fillStyle = c; g.fillRect(0, -GHT / 2, GWD, GHT); g.restore(); }
  if (o < 1) { const pre = clamp((t - GT[i] + 16) / 16, 0, 1), lw = (1.2 + op * 46) * s; g.globalAlpha = al * pre * (1 - op * .6); g.fillStyle = c; wall(cx - lw, Tp, lw * 2, h); g.fillStyle = '#ffffff'; wall(cx - lw * .4, Tp, lw * .8, h); } // khe sáng trước lúc bật
  g.restore();
}
let RED = null; const redArt = () => { // bản da đỏ rực của thân và mặt: chỉ đổi màu da, quần và tóc giữ nguyên
  if (RED) return RED; const mkR = im => { const [c, q] = lay(im.naturalWidth, im.naturalHeight); q.drawImage(im, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), a = d.data; for (let k = 0; k < a.length; k += 4) { const r = a[k], gg = a[k + 1], b = a[k + 2]; if (a[k + 3] && r > 95 && gg > r * .42 && gg < r * .9 && b < gg) { a[k] = Math.min(255, r * 1.06 + 8); a[k + 1] = gg * .46; a[k + 2] = b * .44; } } q.putImageData(d, 0, 0); return c; }; return RED = [mkR(THAN), mkR(HIMG2)];
};
const heatOf = t => clamp(GT.filter(k => t >= k + 4).length / 8, 0, 1);
function redMan(x, y, z, kind, t, red) { // Khang nét cao, da đỏ dần theo nhiệt
  layers(); const [RB, RH] = redArt(), q = HD2.k * z; on(LT, () => { g.imageSmoothingEnabled = false; g.drawImage(THAN, 0, 0); g.globalAlpha = red; g.drawImage(RB, 0, 0); g.globalAlpha = 1; crackPix(GAN, .3 + red * .9, t); }); g.save(); g.imageSmoothingEnabled = false; g.drawImage(LT[0], Math.round(x + THANO[2] * z), Math.round(y + THANO[3] * z), THANO[0] * q, THANO[1] * q);
  g.translate(x, y); g.scale(z, z); head2(g, kind); if (red > 0) { g.globalAlpha = red; g.drawImage(RH, HD2.keys.indexOf(kind) * HD2.w, 0, HD2.w, HD2.h, HD2.x, HD2.y, HD2.w * HD2.k, HD2.h * HD2.k); } g.restore();
  if (red > .3 && kind !== 'B') headFire(x, y, z, t, .5 + red * .5);
}
function vapor(x, y, n, t, w, h, al = 1) { // khí đỏ: máu bốc hơi, từng cụm cuộn lên
  g.save(); for (let i = 0; i < n; i++) { const v = ((t * (1.1 + hash(i, 1)) + hash(i, 2) * 90) % 70) / 70, X = x + (hash(i, 3) - .5) * w * (1 + v * .5) + Math.sin(t / 9 + i) * 7, Y = y - v * h, s = (4 + hash(i, 4) * 8) * (1 - v * .5); g.globalAlpha = al * (1 - v) * .8; const z = Math.max(4, Math.round(s) * 2 & ~3); g.fillStyle = ['#ff1a34', '#c00c24', '#ff6a5a', '#7a0818'][i % 4]; g.fillRect(Math.round(X / 4) * 4, Math.round(Y / 4) * 4, z, z); } g.restore();
}
let RF = null; const redFire = (t, cool, al = 1) => { if (!RF) { RF = fireNew(204, 86); RF.pal = REDPAL; } g.save(); g.globalAlpha *= al; fireDraw(RF, 400, 404, 4, t, () => .72 + Math.random() * .4, cool); g.restore(); }; // biển lửa đỏ thẫm
const REDPAL = (() => { const S = [[26, 2, 8], [70, 4, 16], [130, 8, 24], [196, 14, 34], [240, 34, 48], [255, 96, 84], [255, 178, 156], [255, 240, 230]], O = []; for (let i = 0; i <= 36; i++) { const k = S[Math.min(7, Math.floor(i / 36 * 7.99))]; O.push(i < 3 ? 0 : (0xff000000 | k[2] << 16 | k[1] << 8 | k[0]) >>> 0); } return O; })();

function gatesScene(t) { // máy lao qua tám cổng, Khang đứng cuối đường tiến lại
  const h = heatOf(t), n = GT.filter(k => t >= k + 5).length, last = GT[Math.max(0, n - 1)] + 5, since = t - last;
  let c = 0; for (let i = 0; i < 8; i++) c += (1 - (1 - clamp((t - GT[i] - 5) / Math.max(9, ((GT[i + 1] || 156) - GT[i]) * .62), 0, 1)) ** 2); // vị trí máy: mở cổng nào thì lướt qua cổng đó
  g.fillStyle = '#0a0406'; g.fillRect(-40, -40, W + 80, H + 80); const col = GLOW[Math.max(0, n - 1)]; g.save(); for (let i = 7; i > 0; i--) { g.globalAlpha = .05 + h * .07; disc(400, 222, i * 58 + (n && since < 8 ? (8 - since) * 5 : 0), n ? col : '#5a3a30'); } g.restore();
  if (h > .3) redFire(t, 1.05 - h * .35, clamp(h * 1.6 - .4, 0, 1)); if (h > .55) quyDraw(400, 118 + 147 * 6.4, 6.4, (h - .5) * 1.8);
  redMan(400 + rnd(-1, 1) * h * 3, 200 + h * 30, 1.5 + h * h * 5.4, n % 2 || h > .85 ? '' : 'N', t, h); vapor(400, 420, 10 + h * 60 | 0, t, 200 + h * 260, 330, clamp(h * 1.5 - .3, 0, 1));
  for (let i = 7; i >= 0; i--) { const rel = i - c + .62; if (rel > .3 && (rel < 1.5 || t >= GT[i - 1])) gateDraw(rel, i, t); }
  if (n && since < 7) { speedLines(34, 120 + since * 16, t, [col, '#ffffff'], 1.3); g.fillStyle = `rgba(255,240,220,${Math.max(0, .34 - since * .06)})`; g.fillRect(-40, -40, W + 80, H + 80); } else speedLines(12, 340, t, [n ? col : '#6a5048'], .6); embers(20 + n * 10, t, .4 + h * .6);
}
function hushScene2(t) { // lặng: tối đen, một nhịp tim, khí đỏ rỉ ra từ da
  const q = t - UT.gates, b = q - 8; g.fillStyle = '#000'; g.fillRect(-40, -40, W + 80, H + 80); if (b < 0) return; const k = clamp(1 - b / 12, 0, 1); for (let i = 6; i > 0; i--) disc(400, 230, i * 54 + b * 8, `rgba(200,8,30,${k * .17})`); layers();
  for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4]]) shadowMan('#ff1a34', 400 + dx, 290 + dy, 8, 'N'); shadowMan('#050102', 400, 290, 8, 'N'); g.save(); g.globalAlpha = clamp(b / 5, 0, 1); for (const ex of [380, 455]) { g.fillStyle = '#ff2a3a'; g.fillRect(Math.round((400 + (ex - 403) * .1145 * 8 - 14) / 4) * 4, 192, 28, 8); g.fillStyle = '#ffffff'; g.fillRect(Math.round((400 + (ex - 403) * .1145 * 8 - 6) / 4) * 4, 192, 12, 4); } g.restore(); vapor(400, 400, b * 5 | 0, t, 330, 260, .9);
}
function burstScene(t) { // toàn thân, khí đỏ bùng thành cột
  const q = t - UT.hush, w = 1 - Math.exp(-q / 3), z = lerp(5.2, 2.5, w) + q * .006, sy = lerp(230, 172, w); g.fillStyle = '#140208'; g.fillRect(-40, -40, W + 80, H + 80); for (let i = 7; i > 0; i--) disc(400, 230, i * 66, 'rgba(255,16,48,.07)');
  quyDraw(400, 104 + 147 * 6 + Math.sin(t / 5) * 4, 6, 1); redFire(t, .62); eyesOpen(1, 400, 104 + 147 * 6 + Math.sin(t / 5) * 4, 6); for (let i = 0; i < 4; i++) if (hash(t >> 2, i) > .4) bolt(80 + hash(t >> 2, i + 4) * 640, 30, 60 + hash(t >> 2, i + 8) * 680, 404, (t >> 2) + i * 7, 4, ['#ff1a34', '#ffffff']);
  const C = burstScene.F || (burstScene.F = Object.assign(fireNew(80, 100), { taper: 1.4, pal: REDPAL })); fireDraw(C, 400, 408, 4, t, i => { const e = Math.abs(i - 39.5) / 39.5; return e > .7 ? 0 : 1.2 - e; }, .34); for (let i = 0; i < 9; i++) { const v = ((t * (1.6 + hash(i, 1)) + hash(i, 2) * 300) % 300) / 300; rock(i, 400 + (i % 2 ? 1 : -1) * (90 + hash(i, 3) * 280), 430 - v * 430, 1.8 + hash(i, 4) * 2.4, t / 20 + i); }
  redMan(400 + rnd(-2, 2), sy, z, '', t, 1); vapor(400, 400, 70, t, 260, 340); if (q < 10) { ring(400, 230, 40 + q * 44, 22 - q * 2, '#ffffff'); ring(400, 230, 20 + q * 34, 16 - q, '#ff1a34'); } speedLines(q < 10 ? 44 : 16, q < 10 ? 160 : 320, t, ['#ff3a48', '#ffffff'], q < 10 ? 1.5 : .7); if (q < 4) { g.fillStyle = `rgba(255,255,255,${.95 - q * .24})`; g.fillRect(-40, -40, W + 80, H + 80); }
}
const REDC = new Map(); // da đỏ rực cho người nhỏ (mỗi dáng tính một lần)
function skinRed(s, pose) { let c = REDC.get(pose); if (c) return c; c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const q = c.getContext('2d'); q.drawImage(s, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), a = d.data; for (let k = 0; k < a.length; k += 4) { const r = a[k], h = a[k + 1], b = a[k + 2]; if (a[k + 3] && r > 95 && h > r * .42 && h < r * .9 && b < h) { a[k] = Math.min(255, r * 1.06 + 8); a[k + 1] = h * .46; a[k + 2] = b * .44; } } q.putImageData(d, 0, 0); REDC.set(pose, c); return c; }
function zoomFit(u, x, y, z) { // như zoomOf, nhưng người cao to thì thu lại cho vừa khung
  if (!u.hi) { const X = clamp(Math.round(u.v.x) - 40, 0, W - 80), d = off.getContext('2d').getImageData(X, 0, 80, GY).data; let top = GY - 120; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) { top = i / 320 | 0; break; } u.hi = clamp(GY - (u.v.alt || 0) - top, 100, 300); }
  const q = z * Math.min(1, 132 / u.hi); g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.scale(q, q); g.drawImage(off, -u.v.x, -(GY - (u.v.alt || 0) - u.hi / 2)); g.restore();
}
function tintMan(pose, x, y, f, z, tint, al = 1, rot = 0) { let s = pixelBody({ ...pose }, 2, tint); if (!tint) s = skinRed(s, pose); g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate(rot); g.scale(f * z, z); g.drawImage(s, -SX, -SY + 62); if (!tint) { const p = { ...pose }; pixelBody(p, 2); g.translate(-SX, -SY + 62); g.transform(...p.headAt.m); if (!p.headAt.cover) { head2(g, p.headAt.k); g.drawImage(redArt()[1], HD2.keys.indexOf(p.headAt.k) * HD2.w, 0, HD2.w, HD2.h, HD2.x, HD2.y, HD2.w * HD2.k, HD2.h * HD2.k); } } g.restore(); } // gốc: giữa thân
function rushScene(u, t) { // tám đòn từ tám hướng
  const q = t - UT.burst, i = Math.min(HITS - 1, q / 10 | 0), a = q - i * 10, hit = a >= 4, P0 = RQ[i], P1 = RQ[i + 1], k = hit ? 1 - Math.exp(-(a - 4) / 1.8) : 0, ex = lerp(P0[0], P1[0], k), ey = lerp(P0[1], P1[1], k);
  g.fillStyle = i % 2 ? '#1c0208' : '#0c0206'; g.fillRect(-40, -40, W + 80, H + 80); quyDraw(400, 118 + 147 * 6.4, 6.4, .5); redFire(t, .95); speedLines(20, 250, t, ['rgba(255,40,60,.5)', 'rgba(255,255,255,.35)'], .9);
  for (let j = Math.max(0, i - 3); j <= i; j++) { const A = RA[j], C = RQ[j], age = q - j * 10, al = clamp(1 - (age - 4) / 26, 0, 1), L = 900, h = clamp(age / 4, 0, 1); if (al <= 0) continue; g.save(); g.translate(C[0], C[1]); g.rotate(A); g.globalAlpha = al; const x0 = -L, x1 = lerp(-L, L * .9, h), w = 26 * al; for (const [m, c] of [[1.7, '#5a0612'], [1, '#ff1a34'], [.4, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x0, 0); g.lineTo(lerp(x0, x1, .72), -w * m); g.lineTo(x1, 0); g.lineTo(lerp(x0, x1, .72), w * m); g.fill(); } g.restore(); } // vệt đỏ xuyên màn hình, mấy vệt cũ còn vương lại
  g.save(); g.translate(ex + (hit ? rnd(-5, 5) : 0), ey + 20); g.rotate((i % 2 ? 1 : -1) * (.25 + (hit ? k * .9 : .9 * (1 - a / 4)))); zoomFit(u, 0, 0, 2); g.restore();
  const A = RA[i], pre = clamp(a / 4, 0, 1), D = hit ? 46 + (a - 4) * 70 : -lerp(620, 34, pre * pre), kx = P0[0] + Math.cos(A) * D, ky = P0[1] + Math.sin(A) * D, fl = Math.cos(A) >= -.01 ? 1 : -1, rot = fl > 0 ? A : A - Math.PI; for (const [d, al] of [[90, .25], [45, .45]]) tintMan(RP[i], kx - Math.cos(A) * d, ky - Math.sin(A) * d, fl, 2.1, 'rgb(255,26,52)', al, rot * .7); tintMan(RP[i], kx, ky, fl, 2.1, a % 4 < 2 && hit ? 'rgb(255,240,230)' : undefined, 1, rot * .7);
  if (hit) { const b = a - 4; pix2(P0[0], P0[1], 4, 1, () => { for (const [m, c] of [[1.3, '#7a0818'], [1, '#ff1a34'], [.6, '#ffffff']]) { if (b > 3 && m < .7) continue; g.fillStyle = c; g.beginPath(); for (let j = 0; j < 20; j++) { const an = j * .314 + i, r = (16 + b * 5) * m * (j % 2 ? .36 : .7 + hash(i, j) * .55); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); } }); ring(P0[0], P0[1], 30 + b * 26, Math.max(1, 12 - b * 2), '#ffffff'); if (b < 1) { g.fillStyle = 'rgba(255,220,220,.55)'; g.fillRect(-40, -40, W + 80, H + 80); } } embers(50, t, 1);
}
function windScene(u, t) { // địch lơ lửng trên cao, Khang hạ tấn, mọi thứ hút về chân
  const q = t - UT.rush, k = clamp(q / 46, 0, 1); g.fillStyle = '#0a0104'; g.fillRect(-40, -40, W + 80, H + 80); for (let i = 7; i > 0; i--) disc(230, 320, i * (30 + k * 46), `rgba(255,16,44,${.05 + k * .05})`);
  if (q >= 16 && q < 30) { // chen cận: chỉ đôi mắt
    const z = 19 + (q - 16) * .12; g.save(); g.beginPath(); g.rect(-40, 128, W + 80, 190); g.clip(); redFire(t, .7); redMan(400 + 6 + rnd(-3, 3), 222 + 12.1 * z, z, 'N', t, 1); g.restore(); g.fillStyle = '#ff1a34'; g.fillRect(-40, 122, W + 80, 6); g.fillRect(-40, 318, W + 80, 6); g.fillStyle = '#ffffff'; g.fillRect(-40, 126, W + 80, 2); g.fillRect(-40, 318, W + 80, 2); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.8)' : 'rgba(255,60,70,.8)'; const y = 60 + hash(i, t >> 1) * 340; if (y < 122 || y > 322) g.fillRect(hash(i, 2 + (t >> 1)) * 500, y, 120 + hash(i, 5) * 260, 3); } return; }
  redFire(t, 1.0 - k * .3); quyDraw(230, 340 + 147 * (1.5 + k * 1.6) - 60, 1.5 + k * 1.6, .4 + k * .6); eyesOpen(1, 230, 340 + 147 * (1.5 + k * 1.6) - 60, 1.5 + k * 1.6);
  for (let i = 0; i < 60; i++) { const v = ((t * 2.4 + hash(i, 1) * 60) % 34) / 34, a = hash(i, 2) * 6.28, r = (1 - v) * (260 + hash(i, 3) * 300); g.fillStyle = ['#ff1a34', '#ffffff', '#ff6a5a'][i % 3]; const X = 240 + Math.cos(a) * r, Y = 330 + Math.sin(a) * r * .8; g.fillRect(Math.round(X / 4) * 4, Math.round(Y / 4) * 4, 4 + v * 8, 4); }
  zoomFit(u, 640 + Math.sin(t / 7) * 5, 150 + k * 8, 1.5); for (let i = 0; i < 6; i++) rock(i, 90 + i * 60 + Math.sin(t / 8 + i) * 4, 400 - k * (30 + hash(i, 1) * 90), 1.6 + hash(i, 2) * 1.6, t / 16 + i);
  tintMan(CROUCH2, 232 + rnd(-3, 3) * k, 330, 1, 2.6, q % 6 < 2 && q > 30 ? 'rgb(255,70,70)' : undefined); vapor(232, 400, 40 + k * 50 | 0, t, 190, 260); if (q > 34) speedLines(30, 200, t, ['#ff1a34', '#ffffff'], 1.1);
}
function flyScene(u, t) { // cú đá: mặt quỷ khí đỏ lao từ dưới lên
  const q = t - UT.wind, k = clamp(q / 22, 0, 1), e = k * k, x = lerp(120, 560, e), y = lerp(380, 170, e), A = -.45, z = 2.6 + e * 2.2; g.fillStyle = '#1c0208'; g.fillRect(-40, -40, W + 80, H + 80); g.save(); g.translate(x, y); g.rotate(A);
  for (let i = 0; i < 46; i++) { const Y = (hash(i, 1) - .5) * 900, X = 700 - ((t * 90 + hash(i, 2) * 1500) % 1500); g.fillStyle = ['#ff1a34', '#ffffff', '#7a0818', '#ff6a5a'][i % 4]; g.fillRect(X, Y, 200 + hash(i, 3) * 300, 3 + (i % 3) * 2); }
  g.save(); g.beginPath(); g.ellipse(-250 - e * 60, 0, 420 + e * 80, 150 + e * 90, 0, 0, 7); g.clip(); const F = flyScene.F || (flyScene.F = Object.assign(fireNew(70, 80), { taper: .8, pal: REDPAL })); g.save(); g.rotate(-Math.PI / 2); fireDraw(F, 0, 130, 9 + e * 4, t, i => 1.25 - Math.abs(i - 34.5) / 40, .5); g.restore(); g.restore(); g.save(); g.rotate(Math.PI / 2); g.globalAlpha = .95; const s = 2.6 + e * 3; quyDraw(0, 147 * s - 120 - e * 60, s, 1); eyesOpen(1, 0, 147 * s - 120 - e * 60, s); g.restore(); g.restore(); // mặt quỷ quay theo hướng lao
  zoomFit(u, 700 - e * 40, 124 + e * 14, 1.6 + e * .5); for (const [d, al] of [[120, .25], [60, .5]]) tintMan(KICK, x - Math.cos(A) * d, y - Math.sin(A) * d, 1, z, 'rgb(255,26,52)', al, A * .6); tintMan(KICK, x + rnd(-3, 3), y + rnd(-3, 3), 1, z, undefined, 1, A * .6); speedLines(30, 260, t, ['#ffffff', '#ff3a48'], 1.2);
}
function inkScene2(u, t) { // chạm: ba khung mực
  const q = (t - UT.fly) / 4 | 0, [bg, c, ln] = [['#ffffff', '#0a0204', '#0a0204'], ['#0a0204', '#ffffff', '#ff1a34'], ['#d8102a', '#0a0204', '#ffffff']][Math.min(2, q)]; g.fillStyle = bg; g.fillRect(-40, -40, W + 80, H + 80); speedLines(60, 110, t, [ln], 1.9);
  on(LA, () => { zoomFit(u, 560, 232, 3); g.setTransform(1, 0, 0, 1, 0, 0); tintMan(KICK, 318, 262, 1, 4.2, '#000', 1, -.3); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, W, H); }); g.drawImage(LA[0], 0, 0); const b = t - UT.fly; pix2(486, 206, 6, 1, () => { g.fillStyle = ln; g.beginPath(); for (let j = 0; j < 26; j++) { const an = j * .2417, r = (24 + b * 1.6) * (j % 2 ? .34 : .6 + hash(j, 4) * .6); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); g.fillStyle = bg; g.beginPath(); for (let j = 0; j < 26; j++) { const an = j * .2417, r = (15 + b) * (j % 2 ? .34 : .6 + hash(j, 4) * .6); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); });
}
function boomScene(t) { // nổ: màn hình rạn vỡ, cầu lửa đỏ nuốt hết
  const q = t - UT.ink, k = 1 - Math.exp(-q / 9), x = 470, y = 214; g.fillStyle = '#1a0208'; g.fillRect(-40, -40, W + 80, H + 80); redFire(t, .5); layers();
  on(LH, () => { for (const [m, c] of [[1.25, '#4a0410'], [1.08, '#b80c26'], [.9, '#ff2a3c'], [.7, '#ff8a70'], [.5, '#ffe0d0'], [.32, '#ffffff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .157, r = 104 * k * m * (.9 + hash(i, (t >> 1) + m * 9) * .2); g.lineTo(x / 4 + Math.cos(a) * r, y / 4 + Math.sin(a) * r); } g.fill(); } const d = LH[1].getImageData(0, 0, 200, 113), a = d.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0; LH[1].putImageData(d, 0, 0); }); g.imageSmoothingEnabled = false; g.drawImage(LH[0], 0, 0, 800, 452);
  for (let i = 0; i < 3; i++) if (q > i * 5) ring(x, y, (q - i * 5) * 34, Math.max(2, 18 - q * .6), ['#ffffff', '#ff6a5a', '#ff1a34'][i]); g.lineCap = 'square'; const S = boomScene.S || (boomScene.S = web(470, 214, 7, 620, 13, 1.3, 1)); if (q < 22) { on(LH, () => { g.scale(.25, .25); drawWeb(S, clamp(q / 7, 0, 1), 4.4, [['#14040a', 2.4], ['#ffffff', 1]]); g.setTransform(1, 0, 0, 1, 0, 0); const d = LH[1].getImageData(0, 0, 200, 113), a = d.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 90 ? 255 : 0; LH[1].putImageData(d, 0, 0); }); g.drawImage(LH[0], 0, 0, 800, 452); } // màn hình nứt như kính
  if (q > 3) for (let i = 0; i < 16; i++) { const a = hash(i, 1) * 6.28, r = q * (9 + hash(i, 2) * 14); rock(i, x + Math.cos(a) * r, y + Math.sin(a) * r + q * q * .12, 2 + hash(i, 3) * 4, q * .2 + i); } embers(80, t, 1); if (q < 5) { g.fillStyle = `rgba(255,255,255,${1 - q * .2})`; g.fillRect(-40, -40, W + 80, H + 80); } if (q > 24) { g.fillStyle = `rgba(255,236,230,${clamp((q - 24) / 9, 0, 1)})`; g.fillRect(-40, -40, W + 80, H + 80); }
}
function ashScene(u, t) { // tàn cuộc: tro đỏ rơi, Khang khuỵu xuống bốc khói
  const q = t - UT.boom; g.drawImage(bgc2, 0, 0); g.fillStyle = 'rgba(12,2,6,.66)'; g.fillRect(-40, -40, W + 80, H + 80); g.save(); g.globalAlpha = clamp(1 - q / 50, 0, .7); redFire(t, 1.25); g.restore(); g.fillStyle = '#180808'; g.fillRect(-40, GY - 6, W + 80, 80); for (const e of fx) if (e.under) e.draw(e.t); dm.draw(); me.draw();
  for (let i = 0; i < 3; i++) steamPuff(me.x + (i - 1) * 12, GY - 60 - i * 8, i % 2 ? 1 : -1, ((t + i * 13) % 40) / 40, 1); vapor(me.x, GY - 10, 16, t, 70, 120, clamp(1 - q / 56, 0, 1)); for (let i = 0; i < 40; i++) { const y = ((t * (1 + hash(i, 1)) + hash(i, 2) * 460) % 460), x = hash(i, 3) * W + Math.sin(t / 22 + i) * 16; g.globalAlpha = .7; g.fillStyle = i % 3 ? '#ff4a3a' : '#5a3a3a'; g.fillRect(Math.round(x), Math.round(y), 3, 3); } g.globalAlpha = 1; for (const e of fx) if (!e.under) e.draw(e.t); if (q < 12) { g.fillStyle = `rgba(255,236,230,${1 - q / 12})`; g.fillRect(-40, -40, W + 80, H + 80); }
}
function ultDraw() {
  const u = ult, t = u.t; layers(); g = main; g.setTransform(1, 0, 0, 1, 0, 0); if (t >= UT.burst && t < UT.ink) { const a = (t - UT.burst) % 10; u.v.draw(t < UT.rush && a >= 4 && a < 7 ? 'rgba(255,255,255,.95)' : undefined); } // chép hình địch sang khung nháp trước
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3); g.save(); if (u.f < 0 && t >= UT.burst && t < UT.boom) { g.translate(W, 0); g.scale(-1, 1); }
  if (t < UT.gates) gatesScene(t); else if (t < UT.hush) hushScene2(t); else if (t < UT.burst) burstScene(t); else if (t < UT.rush) rushScene(u, t); else if (t < UT.wind) windScene(u, t); else if (t < UT.fly) flyScene(u, t); else if (t < UT.ink) inkScene2(u, t); else if (t < UT.boom) boomScene(t); else ashScene(u, t);
  g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); bars(t < 8 ? t / 8 * .8 : clamp((UT.end - t) / 14, 0, 1) * .8);
}
