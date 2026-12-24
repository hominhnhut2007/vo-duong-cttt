/* Cảnh biến hình của Lê Khôi: Gọi Bão (Asgardian Overdrive).
 * 0 bão kéo tới · glass cận mặt, tròng kính loé · heave lấy đà quăng rìu lên trời · sky mắt bão mở, sét rèn rìu thành rìu đôi · strike sét đánh trúng người (khung âm bản)
 * forge giáp ghép từng tầng: chân, đai, ngực, tóc · grab chụp cây rìu rơi xuống · fall, land bổ xuống sân, đánh bật địch · end
 * Hiệu lực giữ nguyên: 40 sát thương gốc, hồi 100 máu, tối thiểu 1 vạch. */
const CUT = { glass: 40, heave: 82, sky: 106, turn: 126, strike: 144, forge: 158, grab: 228, catch: 239, fall: 252, land: 264, end: 314 };
const TANG = [[158, 168, 404, 326], [177, 187, 326, 262], [195, 205, 262, 190], [212, 222, 190, 84]]; // từng tầng giáp: khung bắt đầu, khung khoá, mép dưới, mép trên
let seenCut = false; const q01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), em = k => k * k * (3 - 2 * k);
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đầy 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0, y: 0 }; me.play('idle'); me.axeOut = 0;
  cut = { t: seenCut ? CUT.glass : 0, sd: rnd(0, 99) }; seenCut = true; fx = []; buf = null; stop = 0; cam.t = 0; // lần sau trong trận bỏ đoạn mây kéo tới
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Asgardian Overdrive';
}
function goForm2() { me.form = 2; me.pose = { ...OVER }; me.play('idle'); }
const WIND = { ...IDLE, torso: 24, head: -4, aF: -26, fF: 6, axA: 44, aB: 20, fB: 60, tL: -46, kL: -22, tR: 56, kR: 6 }, HURL = { ...IDLE, torso: -14, head: -16, aF: 128, fF: 152, axA: 170, aB: -46, fB: -20, tL: -36, kL: 2, tR: 34, kR: 20, shout: 1 };
const STRUCK = { torso: -8, head: -12, aF: 74, fF: 104, aB: -66, fB: -52, shout: 1, noAxe: 1 }, REACH = { ...OVER, ...UP2, torso: -8, head: -10, hot: 1 };
const SWING = k => ({ ...OVER, torso: lerp(-24, 34, k), head: -10, aF: lerp(126, 70, k), fF: lerp(150, 86, k), axA: lerp(200, 112, k), hot: 1, tL: -20, kL: -74, tR: 58, kR: lerp(-40, 0, k), air: true, shout: 1 });
function cutPose(t) { // dáng thật trong sân: chỉ thấy từ lúc rơi xuống
  if (t < CUT.fall) return me.form === 2 ? { ...OVER, hot: 1 } : { ...IDLE };
  const LAND = { ...OVER, ...fit2(LOW), ...CROUCH, torso: 32, head: -12, hot: 1 }; if (t < CUT.land) return SWING(q01(t, CUT.fall + 3, CUT.land) ** 1.7);
  return t < CUT.land + 18 ? LAND : mix(LAND, { ...OVER, hot: 1 }, em(q01(t, CUT.land + 18, CUT.land + 38)));
}
function cutStep() {
  const t = ++cut.t, C = CUT; dark = t < C.land ? 14 : 8; if (flash) flash--; if (shake) shake--; const quake = n => { shake = Math.max(shake, n); };
  if (t === 14 || t === 30) zapSfx(.12); if (t === 27) { thud(.25); quake(3); } if (t === C.glass + 20) zapSfx(.3);
  if (t === C.heave + 13) { whoosh(); thud(.4); quake(8); } if (t === C.sky) whoosh();
  if (t > C.sky && t < C.turn && t % 5 === 0) zapSfx(.2); if (t === C.turn) { flash = 7; quake(14); thud(.8); zapSfx(.8); }
  if (t === C.strike) { quake(34); thud(1); zapSfx(1); } if (t === C.strike + 6) { quake(24); zapSfx(.8); }
  if (t > C.forge && t < C.grab && t % 11 === 0) { zapSfx(.18); quake(3); }
  for (const [a, b] of TANG) { if (t === a) whoosh(); if (t === b) { thud(.6); zapSfx(.4); quake(12); flash = 3; } }
  if (t === C.grab) goForm2(); if (t === C.catch) { flash = 5; quake(22); thud(.9); zapSfx(1); }
  if (t === C.fall) { fx = []; whoosh(); flash = 4; }
  if (t >= C.fall) { me.alt = t < C.land ? 250 * (1 - q01(t, C.fall, C.land) ** 2) : 0; me.vy = 0; }
  if (t === C.land) {
    const f = me.face, x = clamp(me.x + 104 * f, 40, W - 40); flash = 5; quake(34); thud(1); zapSfx(1); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100);
    crack(x, true); crackle(x, 200, 2, 48); dust(x, GY, 20, 0, 12); debris(x, GY - 6, 16); spikes(x, [-1, 1], 7, 34, 92, 2); beam(x, 20, 18, 2);
    HITDIR = { a: f > 0 ? -.5 : 3.64, y: GY - 60 }; hurt(me, [40, 800, 20, 'launch', 1]); HITDIR = null; stop = 0; say('Asgard, nghe lệnh.', 80); buttons();
  }
  if (t > C.land) dm.step();
  if (t >= C.end) { cut = null; me.alt = 0; me.play('idle'); $('name').textContent = ''; }
}
function cutBack() { // còn điện chạy quanh người sau khi chạm đất
  if (!cut || cut.t < CUT.land) return; const t = cut.t, k = clamp((CUT.end - t) / 24, 0, 1), x = me.x, y = GY - 62; g.globalAlpha = k;
  for (let i = 0; i < 5; i++) { if ((t + i * 5) % 14 > 7) continue; const a = i * 1.256 + (t >> 3), r = 40 + hash(i + (t >> 3)) * 12; sam(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 1.1) * (r + 16), y + Math.sin(a + 1.1) * (r + 16), { w: 2, c: VOLT[i % 2 + 1], amp: 8, seed: i * 7 + (t >> 1) }); } g.globalAlpha = 1;
}

/* ---------- hình nền bão, vẽ một lần ở cỡ nhỏ rồi phóng 4 lần cho ra ô pixel ---------- */
const BAO = {}; const LR = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
function clouds(n) { // n: 0 lớp xa, 2 lớp gần
  return BAO['m' + n] || (BAO['m' + n] = LR(300, 70, q => { const C = [['#0e1730', '#17264a', '#223766'], ['#0b1226', '#141f3e', '#1d2d56'], ['#060a18', '#0c142a', '#14203f']][n], P = Array.from({ length: 46 }, (_, i) => [i / 46 * 300, 14 + hash(i * 3 + n * 50) * (22 - n * 3), 9 + hash(i * 7 + n) * 13]);
    for (const [j, c] of C.entries()) { q.fillStyle = c; for (const [x, y, r0] of P) for (const dx of [-300, 0, 300]) { const r = r0 * (1 - j * .24), cy = y - 6 + r0 * .5 - j * 2.4 + 6; for (let v = -r | 0; v <= r; v++) { const w = Math.sqrt(Math.max(0, r * r - v * v)) | 0; q.fillRect(Math.round(x + dx - w - j), Math.round(cy + v), w * 2, 1); } } if (!j) q.fillRect(0, 0, 300, 18); } }));
}
function phoXa() { return BAO.pho || (BAO.pho = LR(200, 40, q => { for (let i = 0; i < 26; i++) { const h = 8 + hash(i * 5) * 26, x = i * 8; q.fillStyle = '#080d1c'; q.fillRect(x, 40 - h, 8, h); q.fillStyle = '#2b3f66'; for (let k = 0; k < 5; k++) if (hash(i * 9 + k) < .28) q.fillRect(x + 1 + (k % 3) * 2, 42 - h + k * 4, 1, 2); } })); }
function storm(t, k, floor = 398) { // k: bão kéo tới bao nhiêu (0..1)
  const S = ['#060a18', '#0a1226', '#101b38', '#182748', '#21345a']; S.forEach((c, i) => { g.fillStyle = c; g.fillRect(-40, -40 + i * 92, W + 80, 100); });
  const fl = hash((t / 9 | 0) + cut.sd) < .24 && t % 9 < 4; if (fl) { g.fillStyle = 'rgba(120,180,255,.2)'; g.fillRect(-40, -40, W + 80, H + 80); const x = 80 + hash((t / 9 | 0) * 3 + cut.sd) * 640; sam(x, 60, x + 40, floor - 60, { w: 3, c: VOLT[1], amp: 22, seed: (t / 9 | 0) * 5, fork: .4 }); }
  g.drawImage(phoXa(), 0, floor - 150, 800, 160);
  for (let n = 0; n < 3; n++) { const o = (t * (.5 + n * .7)) % 1200, y = -40 - n * 14 - (1 - em(k)) * (120 + n * 40); for (const x of [-o, 1200 - o]) g.drawImage(clouds(n), Math.round(x), Math.round(y), 1200, 280 - n * 26); }
  g.fillStyle = '#070a16'; g.fillRect(-40, floor, W + 80, 120); g.fillStyle = '#2a4270'; g.fillRect(-40, floor, W + 80, 2);
}
function rain(t, n, k = 1) { g.globalAlpha = .5 * k; g.fillStyle = '#9fc4ee'; for (let i = 0; i < n; i++) { const y = (t * 21 + hash(i) * 900) % 540 - 40, x = (hash(i + 40) * 900 - y * .22 + 900) % 900 - 50; g.fillRect(Math.round(x), Math.round(y), 2, 12); g.fillRect(Math.round(x) - 2, Math.round(y) + 10, 2, 8); } g.globalAlpha = 1; }

/* ---------- cây rìu rời tay ---------- */
function riu(form) { // ảnh rìu nằm ngang, lưỡi về bên phải, tâm xoay ở giữa
  if (BAO['r' + form]) return BAO['r' + form]; if (form === 2 && !IMG2.naturalWidth) return null;
  return BAO['r' + form] = LR(170, 170, q => { q.imageSmoothingEnabled = false; q.translate(85, 85); if (form === 1) { const keep = g; g = q; g.translate(-46, 0); g.scale(1.05, 1.05); axeDraw(1, 3, 1); g = keep; q.setTransform(1, 0, 0, 1, 0, 0); snap(q.canvas, q, 0, 0, 170, 170); } else { q.rotate(75 * R); q.drawImage(IMG2, 1, 1, 123, 147, -48, -74, 123, 147); } });
}
const trang = (c, col) => { const k = c._k || (c._k = {}); return k[col] || (k[col] = LR(c.width, c.height, q => { q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); })); }; // bóng một màu
function axeSolo(form, x, y, k, a, col) { const c = riu(form); if (!c) return; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.scale(k, k); if (col) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(trang(c, col), -85 + dx, -85 + dy); g.drawImage(c, -85, -85); g.restore(); }

/* ---------- người đứng trong tâm sét: hai dạng cùng một dáng, vẽ sẵn để cắt theo tầng ---------- */
const NK = 1.26; // hai dạng cùng cao; dạng 2 ra đúng 2 điểm ảnh mỗi ô
function than(form) {
  const id = 'n' + form; if (BAO[id]) return BAO[id]; const src = form === 1 ? pixelBody({ ...IDLE, ...STRUCK }, 1, null, true) : body2({ ...OVER, ...STRUCK, hot: 1 }, null, {}), c = LR(src.width, src.height, q => q.drawImage(src, 0, 0));
  c.ox = form === 1 ? SX : BODY2.SX; c.oy = form === 1 ? SY : BODY2.SY; c.k = form === 1 ? NK : Math.round(NK / SPRK); return BAO[id] = c;
}
function dungThan(form, x, y, col, y0 = -99, y1 = 999) { // vẽ phần nằm giữa hai độ cao y0..y1 trên màn hình
  const c = than(form); g.save(); g.beginPath(); g.rect(-60, y0, W + 120, y1 - y0); g.clip(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(c.k, c.k); g.drawImage(col ? trang(c, col) : c, -c.ox, -c.oy); g.restore();
}
function plate(x, y, s, a, gold) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = '#05050a'; g.fillRect(-s - 2, -s * .6 - 2, s * 2 + 4, s * 1.2 + 4); g.fillStyle = '#34353f'; g.fillRect(-s, -s * .6, s * 2, s * 1.2); g.fillStyle = gold ? '#e8b93a' : '#6d7288'; g.fillRect(-s, -s * .6, s * 2, 3); g.restore(); }
function column(t, w, x = 400) { // cột sét sau lưng, mép răng cưa đổi mỗi 2 khung
  const s0 = t >> 1; for (const [m, c, al] of [[1.7, '#1d5fb0', .4], [1.2, '#4aa3e8', .55], [.8, '#a9defc', .6]]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(x - w * m * (1 + (hash(s0 * 7 + i + m) - .5) * .5), i * 26 - 10); for (let i = 16; i >= 0; i--) g.lineTo(x + w * m * (1 + (hash(s0 * 7 + i + 50 + m) - .5) * .5), i * 26 - 10); g.fill(); } g.globalAlpha = 1;
}
function stones(t, n) { for (let i = 0; i < n; i++) { const q = (t * (1.6 + hash(i) * 2) + hash(i + 9) * 460) % 460, s = 3 + hash(i + 3) * 7 | 0, x = 60 + hash(i + 20) * 680; box(x, 420 - q, s, s, '#4a4f66', '#05070f'); } } // đá vụn bị hút lên

function cutDraw() {
  const t = cut.t, C = CUT, sd = t >> 1;
  if (t >= C.fall) { // đã về sân: viền đen rút dần, thẻ tên
    const u = clamp((t - C.land - 4) / 14, 0, 1), o = clamp((C.end - t) / 12, 0, 1), x = me.x < 400 ? 600 : 200; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); bars(o * .8);
    if (t < C.fall + 6) { g.fillStyle = `rgba(230,246,255,${1 - (t - C.fall) / 6})`; g.fillRect(0, 0, W, H); }
    if (u > 0) { line(x - 150 * u, 165, x + 150 * u, 165, 2, '#ffe08a'); cineText('Asgardian Overdrive', x + (1 - u) * 40, 152, 32, '#ffffff', u * o); cineText('Lê Khôi · The Blackout', x - (1 - u) * 40, 190, 16, '#bfefff', u * o); } g.restore(); return;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  if (t < C.glass) { // bão kéo tới, một mình giữa sân
    const k = em(t / C.glass), z = 1 + k * .22; g.translate(400, 330); g.scale(z, z); g.translate(-400, -330); storm(t, k); const b = Math.sin(t / 8) * 1.5;
    stamp({ ...IDLE, head: 6 - 4 * k, torso: 4 + b * .4, aB: -28 + b, aF: 27 + b }, 1, 400, 398, 1, .84); rain(t, 70, k);
  } else if (t < C.heave) { // cận mặt: ngẩng lên, ánh chớp quét ngang tròng kính
    const u = t - C.glass, k = 5 + u * .018, up = em(q01(u, 4, 18)), hd = lerp(6, 0, up); storm(t + 60, 1, 470); g.fillStyle = 'rgba(3,6,16,.55)'; g.fillRect(-40, -40, W + 80, H + 80);
    stamp({ ...IDLE, x: 0, y: 0, torso: 0, head: hd, noAxe: 1, sweep: q01(u, 16, 30), glint: u > 30 ? clamp((u - 30) / 3, 0, 1) : 0 }, 1, 372, 232 + 162 * k, 1, k);
    if (u >= 20 && u < 23) { g.fillStyle = 'rgba(190,225,255,.35)'; g.fillRect(-40, -40, W + 80, H + 80); } rain(t, 60, .8);
  } else if (t < C.sky) { // lấy đà rồi quăng rìu lên trời
    const u = t - C.heave, thrown = u >= 13, p = u < 9 ? mix({ ...IDLE }, WIND, em(u / 9)) : mix(WIND, HURL, 1 - (1 - q01(u, 9, 14)) ** 2), pan = em(q01(u, 14, 24)) * 210; storm(t + 60, 1, 398 + pan);
    if (thrown) for (let i = 0; i < 22; i++) { g.globalAlpha = .55; g.fillStyle = i % 3 ? '#bfe6ff' : '#ffffff'; g.fillRect(Math.round(hash(i + sd) * W), Math.round(hash(i * 3 + sd) * 420), 3, 60 + hash(i) * 90); } g.globalAlpha = 1;
    stamp({ ...p, noAxe: thrown ? 1 : 0, hot: 1 }, 1, 360, 398 + pan, 1, 1.26); if (thrown) { const v = u - 13; axeSolo(1, 478 + v * 3, 150 - v * 24 + pan * .9, 1.7, v * .75 - 1.4, '#7fd8ff'); } rain(t, 60);
    if (u > 20) { g.fillStyle = `rgba(214,238,255,${(u - 20) / 4})`; g.fillRect(-40, -40, W + 80, H + 80); }
  } else if (t < C.strike) { // trên mây: mắt bão mở, sét dồn vào rìu, rìu hoá hình
    const u = t - C.sky, open = em(q01(u, 0, 18)), won = t >= C.turn, ex = 400, ey = 196; g.fillStyle = '#0a1226'; g.fillRect(-40, -40, W + 80, H + 80);
    for (let r = 9; r >= 1; r--) { const rr = r * 52 * (.5 + open * .5), c = ['#dff1ff', '#8fc4f2', '#3f6fae', '#2a4d86', '#1f3a69', '#182d54', '#122343', '#0d1a34', '#091226'][r - 1]; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * 6.283, bump = Math.abs(Math.sin(a * (5 + r % 3) + r * 1.7 + t * .11 / Math.sqrt(r))) * 15 + 6 * Math.sin(a * 3 - t * .05); g.lineTo(Math.round((ex + Math.cos(a) * (rr + bump) * 1.35) / 4) * 4, Math.round((ey + Math.sin(a) * (rr + bump) * .74) / 4) * 4); } g.fill(); } // mây xoáy quanh mắt bão
    const rise = 1 - (1 - q01(u, 0, 14)) ** 3, y = lerp(560, ey, rise) + (won ? Math.sin(t / 4) * 3 : 0), a = won ? -Math.PI / 2 + (1 - q01(t, C.turn, C.turn + 9)) ** 2 * 5 : u * .8;
    if (u > 6) for (let i = 0; i < 8; i++) { const q = i * .785 + (t >> 2) * .4, r0 = 420; sam(ex + Math.cos(q) * r0, ey + Math.sin(q) * r0 * .7, ex + Math.cos(q) * 34, y + Math.sin(q) * 30, { w: won ? 4 : 3, c: VOLT[won && i % 2 ? 2 : 1], amp: 24, seed: i * 9 + sd, fork: .3 }); }
    if (won) { const z = q01(t, C.turn, C.turn + 14); g.globalAlpha = 1 - z; for (const m of [1, .6]) { g.strokeStyle = m > .8 ? '#ffd75e' : '#ffffff'; g.lineWidth = 9 * (1 - z) + 1; g.beginPath(); g.ellipse(ex, ey, 460 * z * m, 260 * z * m, 0, 0, 6.284); g.stroke(); } g.globalAlpha = 1; }
    axeSolo(won ? 2 : 1, ex, y, won ? 2.1 + .7 * (1 - q01(t, C.turn, C.turn + 8)) : 1.9, a, won ? '#ffd75e' : '#7fd8ff');
    if (t > C.strike - 3) { g.fillStyle = '#ffffff'; g.fillRect(-40, -40, W + 80, H + 80); }
  } else if (t < C.forge) { // sét đánh trúng: khung âm bản đen trắng thay nhau
    const u = t - C.strike, dk = u < 3 || u >= 6 && u < 8, bg = dk ? '#ffffff' : u < 6 ? '#05070f' : '#0b2146', ink = dk ? '#05070f' : '#ffffff'; g.fillStyle = bg; g.fillRect(-60, -60, W + 120, H + 120);
    for (let i = 0; i < 16; i++) { const a = i * .3927 + .2, r0 = 190 + hash(i + sd) * 90; g.fillStyle = ink; g.beginPath(); g.moveTo(400 + Math.cos(a) * r0, 250 + Math.sin(a) * r0); g.lineTo(400 + Math.cos(a - .03) * 620, 250 + Math.sin(a - .03) * 620); g.lineTo(400 + Math.cos(a + .03) * 620, 250 + Math.sin(a + .03) * 620); g.fill(); }
    if (u >= 8) column(t, 86); for (let i = 0; i < 3; i++) { const P = zig(330 + i * 80, -20, 400 + (i - 1) * 22, 404, 34, i * 5 + (u / 3 | 0) * 11); pxl(P, 16 - i * 3, dk ? '#05070f' : '#7fd8ff'); pxl(P, 6, dk ? '#4aa3e8' : '#ffffff'); }
    if (u < 8) dungThan(1, 400, 404, ink); else { dungThan(1, 397, 404, '#dff6ff'); dungThan(1, 403, 404, '#dff6ff'); dungThan(1, 400, 404); } g.fillStyle = ink; g.fillRect(-60, 404, W + 120, 3);
  } else if (t < C.grab) { // giáp ghép từng tầng, từ giày lên tới tóc
    const hum_ = Math.round(Math.sin(t * 1.3)), L = TANG.filter(q => t >= q[0]), now = L[L.length - 1] || TANG[0], k = em(q01(t, now[0], now[1])), seam = lerp(now[2], now[3], k), run = t <= now[1], z = 1 + .025 * L.reduce((s, q) => s + em(q01(t, q[0], q[0] + 8)), 0); g.translate(400, 404); g.scale(z, z); g.translate(-400, -404);
    storm(t + 60, 1, 404); g.fillStyle = 'rgba(8,24,60,.45)'; g.fillRect(-60, -60, W + 120, 464); column(t, 74 + 8 * Math.sin(t / 3)); stones(t, 18);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + (t >> 2) * .5; sam(400 + Math.cos(a) * 96, 250 + Math.sin(a) * 90, 400 + Math.cos(a) * 360, 250 + Math.sin(a) * 210, { w: 3, c: VOLT[i % 2 + 1], amp: 20, seed: i * 9 + sd, fork: .3 }); }
    for (const dx of [-3, 3]) { dungThan(1, 400 + dx, 404 + hum_, '#dff6ff', -99, seam); dungThan(2, 400 + dx, 404 + hum_, '#ffe9a8', seam, 999); } dungThan(1, 400, 404 + hum_, null, -99, seam); dungThan(2, 400, 404 + hum_, null, seam, 999);
    const my = (now[2] + now[3]) / 2; if (run) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, d = (1 - q01(t, now[0] - 3 + i * .3, now[1])) ** 1.4, a = hash(i + now[0]) * 1.6 - .8; if (d > .02) plate(400 + s * (34 + 330 * d * Math.cos(a)), my + Math.sin(a) * 210 * d + (hash(i * 3) - .5) * 44, 6 + hash(i * 7) * 7, d * 9 * s, i % 3 === 0); } // mảnh giáp bay vào
    if (run) { g.globalAlpha = .5; g.fillStyle = '#ffd75e'; g.fillRect(318, seam - 7, 164, 14); g.globalAlpha = 1; for (let i = 0; i < 2; i++) sam(300, seam + i * 3, 500, seam - i * 3, { w: 4 - i, c: VOLT[2], amp: 9, seed: sd * 3 + i }); }
    else if (t - now[1] < 9) { const v = (t - now[1]) / 9; g.globalAlpha = 1 - v; g.strokeStyle = '#fff6cf'; g.lineWidth = 8 * (1 - v) + 1; g.beginPath(); g.ellipse(400, my, 70 + 230 * v, 14 + 44 * v, 0, 0, 6.284); g.stroke(); g.fillStyle = '#ffd75e'; for (let i = 0; i < 16; i++) { const a = i * .3927, r = 60 + 190 * ease(v) * (.5 + hash(i) * .6); g.fillRect(Math.round(400 + Math.cos(a) * r), Math.round(my + Math.sin(a) * r * .5 + v * v * 40), 5, 5); } g.globalAlpha = 1; } // khoá giáp: vòng sáng, tia lửa
  } else { // rìu rơi thẳng xuống tay, chụp lấy
    const u = t - C.grab, got = t >= C.catch, v = t - C.catch, pose = { ...REACH, noAxe: got ? 0 : 1, shout: got ? 1 : 0 }, z = got ? 1.12 + .14 * (1 - q01(v, 0, 6)) : 1.02; g.translate(400, 230); g.scale(z, z); g.translate(-400, -230); storm(t + 60, 1, 440); g.fillStyle = 'rgba(8,24,60,.4)'; g.fillRect(-60, -60, W + 120, 500);
    const h = BODY2.skel(pose, 2).hand, k2 = Math.round(NK / SPRK), hx = 400 + h[0] * k2, hy = 440 + h[1] * k2; if (got) { column(t, 60 + 40 * (1 - q01(v, 0, 8)), hx); for (let i = 0; i < 8; i++) { const a = i * .785 + (t >> 1); sam(hx, hy - 60, hx + Math.cos(a) * 330, hy - 60 + Math.sin(a) * 240, { w: 4, c: VOLT[i % 2 + 1], amp: 22, seed: i * 9 + sd, fork: .35 }); } }
    stones(t, 14); stamp(pose, 2, 400, 440, 1, NK);
    if (!got) { const d = 1 - q01(u, 0, C.catch - C.grab); axeSolo(2, hx + 22, hy - 60 - 420 * d, 2, -1.25 + d * 9, '#ffd75e'); for (let i = 0; i < 3; i++) line(hx - 14 + i * 22, hy - 170 - 420 * d, hx - 14 + i * 22, hy - 330 - 420 * d, 3, '#bfe6ff'); }
    else if (v < 12) { const s = v / 12; star(hx, hy, 90 * (1 - s), '#ffffff'); g.globalAlpha = 1 - s; g.strokeStyle = '#ffd75e'; g.lineWidth = 10 * (1 - s) + 1; g.beginPath(); g.arc(hx, hy, 40 + 320 * ease(s), 0, 6.284); g.stroke(); g.globalAlpha = 1; }
    if (t > C.fall - 3) { g.fillStyle = `rgba(230,246,255,${(t - C.fall + 3) / 3})`; g.fillRect(-60, -60, W + 120, H + 120); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); if (flash && t < C.fall) { g.fillStyle = `rgba(230,246,255,${Math.min(.85, flash / 8)})`; g.fillRect(0, 0, W, H); }
  if (t < C.glass || t >= C.heave && (t < C.sky || t >= C.strike)) bars(t < 12 ? t / 12 * .7 : .7); else { bars(1); if (t < C.heave) { const u = t - C.glass; cineText(u < 22 ? 'Dự báo hôm nay…' : 'có bão.', 400, 430, u < 22 ? 22 : 28, '#dff6ff', u < 22 ? clamp((u - 2) / 6, 0, 1) : clamp((u - 21) / 4, 0, 1)); } else cineText('ASGARD!', 400, 434, 34, '#ffe08a', clamp((t - C.turn - 2) / 4, 0, 1)); }
  g.restore();
}
