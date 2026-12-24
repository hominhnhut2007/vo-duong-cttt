/* Cảnh biến hình của Lê Khôi: Lôi Thần Giáng Thế (Asgardian Overdrive).
 * 0 bão kéo tới · glass cận mặt, tròng kính loé · heave lấy đà quăng búa lên trời · sky mắt bão mở, sét rèn búa thành gậy vàng · strike sét đánh trúng người (khung âm bản)
 * forge đồ cũ cháy tan từ chân lên tóc · trong bảy trống sấm bay về, mỗi trống một tiếng gõ, càng lúc càng dồn · dong cả vòng cùng nổ · mat cận mắt nhắm, bừng sáng
 * grab bóng Lôi Thần khổng lồ dựng lên trong mây · catch chụp gậy · fall, land bổ xuống sân, đánh bật địch · end
 * Hiệu lực giữ nguyên: 40 sát thương gốc, hồi 100 máu, tối thiểu 1 vạch. */
const CUT = { glass: 34, heave: 74, sky: 106, turn: 129, strike: 146, forge: 160, trong: 197, dong: 258, mat: 268, grab: 304, catch: 328, fall: 350, land: 364, end: 416 };
const TANG = [[160, 170, 404, 320], [172, 182, 320, 240], [184, 196, 240, 60]]; // đồ cũ cháy từng tầng: khung bắt đầu, khung xong, mép dưới, mép trên
const NHIP = [207, 217, 226, 234, 241, 247, 252], THU = [3, 5, 2, 6, 4, 1, 0], NHIP_CUA = i => NHIP[THU.indexOf(i)], MO = CUT.mat + 15; // khung gõ, thứ tự trống bay về (chỗ dễ thấy trước); khung mắt bừng sáng
let seenCut = false; const q01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), em = k => k * k * (3 - 2 * k);
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đầy 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0, y: 0 }; me.play('idle'); me.axeOut = 0;
  cut = { t: seenCut ? CUT.sky : 0, sd: rnd(0, 99) }; seenCut = true; fx = []; buf = null; stop = 0; cam.t = 0; // lần sau trong trận vào thẳng đoạn mắt bão
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Asgardian Overdrive';
}
function goForm2() { me.form = 2; me.pose = { ...OVER }; me.play('idle'); }
/* đường dáng: K = [[khung, dáng], …]. Mỗi khớp đi theo đường cong trơn qua mọi mốc (không khựng ở mốc, không vọt quá mốc), khúc ngoài đi trễ hơn thân một chút */
const LAG = { head: 1.2, fF: 1.4, fB: 1.4, axA: .4, aF: .5, aB: .5 };
function track(K, t) {
  const o = { ...K[0][1] }; let c = 0; while (c + 1 < K.length && t >= K[c + 1][0]) c++; for (const k in K[c][1]) o[k] = K[c][1][k];
  for (const k in o) { if (typeof o[k] !== 'number' || /^(noAxe|shout|hot|flip|glint|sweep)$/.test(k)) continue; const u = Math.max(K[0][0], t - (LAG[k] || 0)), v = i => K[i][1][k] ?? o[k]; let i = 0; while (i + 2 < K.length && u >= K[i + 1][0]) i++; if (K.length < 2) break;
    const t0 = K[i][0], h = K[i + 1][0] - t0, x = clamp((u - t0) / h, 0, 1), p0 = v(i), p1 = v(i + 1), tan = j => { if (j <= 0 || j >= K.length - 1) return 0; const a = (v(j) - v(j - 1)) / (K[j][0] - K[j - 1][0]), b = (v(j + 1) - v(j)) / (K[j + 1][0] - K[j][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    o[k] = p0 * (1 + 2 * x) * (1 - x) ** 2 + h * tan(i) * x * (1 - x) ** 2 + p1 * x * x * (3 - 2 * x) + h * tan(i + 1) * x * x * (x - 1); }
  return o;
}
const I1 = { ...IDLE }, WIND = { ...IDLE, torso: 26, head: -6, aF: -28, fF: 4, axA: 44, aB: 24, fB: 62, tL: -46, kL: -22, tR: 56, kR: 6 }, HURL = { ...IDLE, torso: -12, head: -16, aF: 124, fF: 150, axA: 170, aB: -46, fB: -20, tL: -36, kL: 2, tR: 34, kR: 20 };
const RELEASE = CUT.heave + 22, K_THROW = [[74, I1], [80, { ...I1, torso: 1, aF: 40, fF: 100, axA: 150, aB: -34, fB: -30 }], [87, WIND], [89, { ...WIND, torso: 27 }], [97, HURL], [101, { ...HURL, torso: -18, head: -20, aF: 142, fF: 160, aB: -60, fB: -34 }], [106, { ...HURL, torso: -13, head: -22, aF: 130, fF: 146, aB: -50, fB: -30 }]];
const ST = (torso, head, aF, fF, aB, fB) => ({ torso, head, aF, fF, aB, fB, noAxe: 1, shout: 1 });
const K_FORGE = [[146, ST(-3, -6, 50, 88, -40, -30)], [151, ST(-15, -18, 84, 112, -80, -66)], [160, ST(-9, -12, 70, 98, -62, -48)], [166, ST(-5, -8, 60, 92, -50, -34)], [171, ST(-12, -14, 78, 106, -72, -58)], [178, ST(-6, -9, 60, 92, -52, -36)], [183, ST(-13, -15, 80, 108, -74, -60)], [190, ST(-5, -8, 56, 94, -48, -30)], [197, ST(-16, -20, 88, 112, -84, -70)]]; // mỗi tầng: co người chịu điện rồi bung ra lúc đồ mới hiện
const RQ = (torso, head, aF, fF, axA, aB, fB) => ({ ...OVER, torso, head, aF, fF, axA, aB, fB, hot: 1 }), U2 = { ...OVER, ...UP2 };
const K_GRAB = [[311, RQ(-6, -8, 50, 84, U2.axA, -50, -34)], [319, RQ(-10, -14, U2.aF - 14, U2.fF - 10, U2.axA, -40, -20)], [326, RQ(-13, -14, U2.aF + 8, U2.fF + 6, U2.axA, -46, -24)], [328, RQ(-10, -12, U2.aF + 4, U2.fF + 2, U2.axA, -46, -24)], [332, RQ(5, -4, U2.aF - 26, U2.fF - 14, U2.axA + 10, -24, 6)], [339, RQ(-11, -12, U2.aF + 4, U2.fF + 4, U2.axA - 4, -56, -36)], [347, RQ(-9, -10, U2.aF, U2.fF, U2.axA, -50, -30)]]; // với lên, chụp, tay chùng xuống vì nặng, rồi vươn hết
// lơ lửng nhận trống: cúi đầu, tay buông; tiếng cuối thì dang tay ngửa mặt
const TREO = { ...OVER, noAxe: 1, hot: 1, tL: -14, kL: -46, tR: 34, kR: -6, fL: 20, fR: 14 }, K_TRONG = [[197, { ...TREO, torso: -10, head: -14, aF: 70, fF: 96, aB: -70, fB: -52 }], [206, { ...TREO, torso: 7, head: 13, aF: 16, fF: 34, aB: -30, fB: -14 }], [246, { ...TREO, torso: 9, head: 15, aF: 14, fF: 30, aB: -26, fB: -8 }], [254, { ...TREO, torso: 14, head: 16, aF: 40, fF: 96, aB: 6, fB: 70 }], [259, { ...TREO, torso: -14, head: -18, aF: 96, fF: 112, aB: -96, fB: -86 }], [268, { ...TREO, torso: -12, head: -16, aF: 92, fF: 106, aB: -90, fB: -80 }]];
const SWING = k => ({ ...OVER, torso: lerp(-24, 34, k), head: -10, aF: lerp(126, 70, k), fF: lerp(150, 86, k), axA: lerp(200, 112, k), hot: 1, tL: -20, kL: -74, tR: 58, kR: lerp(-40, 0, k), air: true, shout: 1 });
let K_LAND = null;
function cutPose(t) { // dáng thật trong sân: chỉ thấy từ lúc rơi xuống
  if (t < CUT.fall) return me.form === 2 ? { ...OVER, hot: 1 } : { ...IDLE }; if (t < CUT.land) return SWING(q01(t, CUT.fall + 2, CUT.land) ** 1.6);
  const L = { ...OVER, ...fit2(LOW), ...CROUCH, torso: 32, head: -12, hot: 1 }, a = CUT.land; K_LAND = K_LAND || [[a, { ...L, torso: 34 }], [a + 4, { ...L, torso: 40, head: -4 }], [a + 12, { ...L, torso: 30, head: -14 }], [a + 20, L], [a + 40, { ...OVER, hot: 1, torso: OVER.torso - 3 }], [a + 50, { ...OVER, hot: 1 }]];
  return { ...track(K_LAND, t), air: false };
}
function cutStep() {
  const t = ++cut.t, C = CUT; dark = t < C.land ? 14 : 8; if (flash) flash--; if (shake) shake--; const quake = n => { shake = Math.max(shake, n); };
  if (t === 14 || t === 30) zapSfx(.12); if (t === 27) { thud(.25); quake(3); } if (t === C.glass + 20) zapSfx(.3);
  if (t === RELEASE) { whoosh(); thud(.4); quake(8); } if (t === C.sky) whoosh();
  if (t > C.sky && t < C.turn && t % 5 === 0) zapSfx(.2); if (t === C.turn) { quake(12); thud(.8); zapSfx(.8); }
  if (t === C.strike) { quake(34); thud(1); zapSfx(1); } if (t === C.strike + 6) { quake(24); zapSfx(.8); }
  const trong = (v, p) => { if (window.AM && !window.DBG_HOLD) AM.play('trong', { v, p, x: 400 }); thud(v); };
  if (t > C.forge && t < C.trong && t % 9 === 0) { zapSfx(.18); quake(3); }
  for (const [a, b] of TANG) { if (t === a) whoosh(); if (t === b) { thud(.5); zapSfx(.4); quake(8); } }
  NHIP.forEach((b, i) => { if (t === b - 8) whoosh(); if (t === b) { trong(.55 + i * .06, .8 + i * .07); zapSfx(.25 + i * .05); quake(8 + i * 1.5); } });
  if (t === C.dong) { trong(1, .6); zapSfx(1); quake(30); } if (t === MO) { trong(.9, .55); zapSfx(.9); quake(14); }
  if (t === C.grab + 4) { thud(1); quake(12); } if (t > C.grab && t < C.catch && t % 8 === 0) { trong(.4, .7); quake(4); }
  if (t === C.grab) goForm2(); if (t === C.catch) { quake(18); thud(.9); zapSfx(1); }
  if (t === C.fall) { fx = []; whoosh(); flash = 4; }
  if (t >= C.fall) { me.alt = t < C.land ? 270 * (1 - q01(t, C.fall, C.land) ** 2) : 0; me.vy = 0; }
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
  for (let n = 0; n < 3; n++) { const o = (t * (.5 + n * .7)) % 1200, y = -40 - n * 14 - (1 - em(k)) * (120 + n * 40); for (const x of [-o, 1200 - o]) g.drawImage(clouds(n), Math.round(x * 2) / 2, Math.round(y * 2) / 2, 1200, 280 - n * 26); }
  g.fillStyle = '#070a16'; g.fillRect(-40, floor, W + 80, 120); g.fillStyle = '#2a4270'; g.fillRect(-40, floor, W + 80, 2);
}
function rain(t, n, k = 1) { g.globalAlpha = .5 * k; g.fillStyle = '#9fc4ee'; for (let i = 0; i < n; i++) { const y = (t * 21 + hash(i) * 900) % 540 - 40, x = (hash(i + 40) * 900 - y * .22 + 900) % 900 - 50; g.fillRect(Math.round(x), Math.round(y), 2, 12); g.fillRect(Math.round(x) - 2, Math.round(y) + 10, 2, 8); } g.globalAlpha = 1; }

/* ---------- cây rìu rời tay ---------- */
function riu(form) { // ảnh rìu nằm ngang, lưỡi về bên phải, tâm xoay ở giữa
  const key = 'r' + form + (form === 1 ? (T / 3 | 0) % 4 : ''); if (BAO[key]) return BAO[key]; if (form === 2 && !IMG2.naturalWidth) return null;
  const A = FORM2.tab.axe; return BAO[key] = LR(200, 200, q => { q.imageSmoothingEnabled = false; q.translate(100, 100); if (form === 1) { const keep = g; g = q; g.translate(-20, 0); g.scale(1.05, 1.05); axeDraw(1, 3, 1); g = keep; q.setTransform(1, 0, 0, 1, 0, 0); snap(q.canvas, q, 0, 0, 200, 200); } else { const [px, py] = FORM2.J.palm, d = dir(FORM2.axA, FORM2.mid); q.rotate(74 * R); q.drawImage(IMG2, ...A.slice(0, 4), Math.round(A[4] - px - d[0]), Math.round(A[5] - py - d[1]), A[2], A[3]); } });
}
const trang = (c, col) => { const k = c._k || (c._k = {}); return k[col] || (k[col] = LR(c.width, c.height, q => { q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); })); }; // bóng một màu
function axeSolo(form, x, y, k, a, col) { const c = riu(form); if (!c) return; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.scale(k, k); if (col) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(trang(c, col), -100 + dx, -100 + dy); g.drawImage(c, -100, -100); g.restore(); }

function axeSpin(form, x, y, k, a, v, col) { for (const j of [3, 2, 1]) { g.globalAlpha = .1 + .07 * (3 - j); axeSolo(form, x, y, k, a - v * j * .5); } g.globalAlpha = 1; axeSolo(form, x, y, k, a, col); } // đang xoay: ba bóng mờ nối sau cho liền vòng
const axDir = p => { const d = dir(p.axA - p.torso, 1); return Math.atan2(d[1], d[0]); };

/* ---------- người trong cảnh: dáng sống từng khung, cắt theo tầng, có viền sáng ---------- */
const NK = 1.26, SCR = mk(600, 440), SCR2 = mk(600, 440); // hai dạng cùng cao; dạng 2 ra đúng 2 điểm ảnh mỗi ô
function nguoi(form, pose, x, y, { col, rim, y0 = -99, y1 = 999 } = {}) {
  SNAPBOX = pose.noAxe ? [170, 130, 270, 262] : null; if (y1 <= y0 || y1 < y - 330 || y0 > y + 4) return;
  const src = form === 1 ? pixelBody(pose, 1, null, true) : body2(pose, null, {}), ox = form === 1 ? SX : BODY2.SX, oy = form === 1 ? SY : BODY2.SY, k = form === 1 ? NK : Math.round(NK / SPRK), [sc, q] = SCR; SNAPBOX = null;
  g.save(); g.beginPath(); g.rect(-90, y0, W + 180, y1 - y0); g.clip(); g.imageSmoothingEnabled = false; g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); g.scale(k, k);
  if (col || rim) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col || rim; q.fillRect(0, 0, 600, 440); q.globalCompositeOperation = 'source-over'; for (const d of col ? [0] : [-3 / k, 3 / k]) g.drawImage(sc, d - ox, -oy); }
  if (!col) g.drawImage(src, -ox, -oy); g.restore();
}
const nz = (i, t, p = 6) => { const n = Math.floor(t / p), f = em(t / p - n); return lerp(hash(i * 3.7 + n * 11), hash(i * 3.7 + n * 11 + 11), f); }; // nhiễu trôi êm 0..1
/* máy quay: vẽ cảnh ở cỡ gấp đôi rồi mới phóng, nên lia và phóng chậm không bị nhấp nháy pixel */
const PHIM = mk(1600, 900);
function shot(cx, cy, z, draw) {
  const out = g, [c, q] = PHIM, G2 = STYLE.fast ? 1 : 2, qk = shake, dx = Math.sin(cut.t * 1.7) * qk * .5, dy = Math.cos(cut.t * 2.3) * qk * .34; g = q; g.setTransform(G2, 0, 0, G2, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; draw(); g = out;
  z = Math.max(z, 1 + (Math.abs(dx) + 2) / 400 * (shake ? 1 : 0)); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.translate(cx + dx, cy + dy); g.scale(z / G2, z / G2); g.drawImage(c, 0, 0, W * G2, H * G2, -cx * G2, -cy * G2, W * G2, H * G2); g.restore(); g.imageSmoothingEnabled = false;
}
function column(t, w, x = 400) { // cột sét sau lưng, mép gợn trôi êm
  for (const [m, c, al] of [[1.7, '#1d5fb0', .4], [1.2, '#4aa3e8', .55], [.8, '#a9defc', .6]]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(x - w * m * (1 + (nz(i + m * 9, t) - .5) * .5), i * 30 - 20); for (let i = 16; i >= 0; i--) g.lineTo(x + w * m * (1 + (nz(i + 50 + m * 9, t) - .5) * .5), i * 30 - 20); g.fill(); } g.globalAlpha = 1;
}
const toa = (t, x, y, r0, r1, n, gold = 1, sq = .62) => { for (let i = 0; i < n; i++) { const a = i * 6.283 / n + t * .012, life = (t + i * 5) % 16; if (life > 11) continue; const e = Math.min(1, (life + 2) / 4); sam(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * lerp(r0, r1, e), y + Math.sin(a) * lerp(r0, r1, e) * sq, { w: life < 8 ? 4 : 2, c: VOLT[gold && i % 2 ? 2 : 1], amp: 18, seed: i * 9 + ((t + i * 5) / 16 | 0) * 31 + (life / 4 | 0), fork: .3 }); } }; // tia sét toả ra: mỗi tia mọc dần, tắt dần, lệch nhịp nhau
function stones(t, n) { for (let i = 0; i < n; i++) { const q = (t * (1.6 + hash(i) * 2) + hash(i + 9) * 460) % 460, s = 3 + hash(i + 3) * 7 | 0, x = 60 + hash(i + 20) * 680; box(x, 420 - q, s, s, '#4a4f66', '#05070f'); } } // đá vụn bị hút lên

function cutDraw() {
  const t = cut.t, C = CUT;
  if (t >= C.fall) { // đã về sân: viền đen rút dần, thẻ tên
    const u = clamp((t - C.land - 4) / 14, 0, 1), o = clamp((C.end - t) / 12, 0, 1), x = me.x < 400 ? 600 : 200; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); bars(o * .8);
    if (t < C.fall + 6) { g.fillStyle = `rgba(230,246,255,${1 - (t - C.fall) / 6})`; g.fillRect(0, 0, W, H); }
    if (u > 0) { line(x - 150 * u, 165, x + 150 * u, 165, 2, '#ffe08a'); cineText('Asgardian Overdrive', x + (1 - u) * 40, 152, 32, '#ffffff', u * o); cineText('Lê Khôi · The Blackout', x - (1 - u) * 40, 190, 16, '#bfefff', u * o); } g.restore(); return;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const lap = c => { g.fillStyle = c; g.fillRect(-90, -90, W + 180, H + 180); };
  if (t < C.glass) { // bão kéo tới, một mình giữa sân
    const k = t / C.glass, b = Math.sin(t / 9);
    shot(400, 392, 1 + em(k) * .26, () => { storm(t, k); stamp({ ...IDLE, head: 7 - 4 * em(k) + b, torso: 5 + b * .8, aB: -28 + b * 1.6, aF: 27 + b * 1.4, fF: 90 + b * 2 }, 1, 400, 398, 1, .84); rain(t, 70, k); });
  } else if (t < C.heave) { // cận mặt: ngẩng lên, ánh chớp quét ngang tròng kính
    const u = t - C.glass, fl = u < 18 ? 0 : u < 21 ? (u - 17) / 3 : Math.max(0, 1 - (u - 20) / 9);
    shot(420, 215, 1 + u * .0035, () => { storm(t + 60, 1, 470); SNAPBOX = [230, 130, 160, 160]; lap('rgba(3,6,16,.55)'); stamp({ ...IDLE, x: 0, y: 0, torso: 0, head: lerp(8, 0, em(q01(u, 3, 20))) + Math.sin(u / 11), noAxe: 1, sweep: q01(u, 15, 31), glint: em(q01(u, 30, 36)) }, 1, 372, 1042, 1, 5); SNAPBOX = null; if (fl) lap(`rgba(190,225,255,${fl * .34})`); rain(t, 60, .8); });
  } else if (t < C.sky) { // lấy đà rồi quăng rìu lên trời, máy quay ngước theo
    const v = t - RELEASE, thrown = v >= 0, pan = 230 * em(q01(t, RELEASE - 1, C.sky + 4)), pose = { ...track(K_THROW, t), hot: 1, noAxe: thrown ? 1 : 0, shout: t > RELEASE - 4 ? 1 : 0 };
    shot(400, 330, 1 + .1 * em(q01(t, C.heave, 90)) - .06 * em(q01(t, 90, 98)), () => {
      storm(t + 60, 1, 398 + pan); if (thrown) { g.fillStyle = '#d6ecff'; for (let i = 0; i < 20; i++) { g.globalAlpha = .4 * q01(v, 0, 4); g.fillRect(Math.round(hash(i) * W), (hash(i * 3) * 700 + v * 46) % 700 - 140, 2, 90 + hash(i) * 70); } g.globalAlpha = 1; }
      nguoi(1, pose, 360, 398 + pan);
      if (!cut.nem || !thrown) { const h = pose.hand || [60, -150]; cut.nem = { x: 360 + h[0] * NK, y: 398 + h[1] * NK, a: axDir(pose) }; }
      if (thrown) { const n = cut.nem, a = n.a - .34 * v; axeSpin(1, n.x + Math.cos(n.a) * 48 * Math.max(0, 1 - v / 8) + v * 2.4 + 20 * q01(v, 0, 8), n.y + Math.sin(n.a) * 48 - v * 27 + pan, 2, a, -.34, '#7fd8ff'); } rain(t, 60); });
    const w = q01(t, C.sky - 6, C.sky); if (w) { g.fillStyle = `rgba(214,238,255,${w * w})`; g.fillRect(0, 0, W, H); }
  } else if (t < C.strike) { // trên mây: mắt bão mở, sét dồn vào rìu, rìu hoá hình
    const u = t - C.sky, open = em(q01(u, -2, 24)), won = t >= C.turn, ex = 400, ey = 214, w = t - C.turn;
    shot(ex, ey, 1.02 + .1 * em(q01(u, 0, C.turn - C.sky)) + (won ? .1 * Math.exp(-w / 4) + w * .002 : 0), () => { lap('#0a1226');
      for (let r = 9; r >= 1; r--) { const rr = r * 54 * (.35 + open * .65); g.fillStyle = ['#dff1ff', '#8fc4f2', '#3f6fae', '#2a4d86', '#1f3a69', '#182d54', '#122343', '#0d1a34', '#091226'][r - 1]; g.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283, s = t * .09 / Math.sqrt(r), bump = (.5 + .5 * Math.sin(a * (5 + r % 3) + r * 1.7 + s * 5)) * 17 + 7 * Math.sin(a * 3 - s * 3); g.lineTo(ex + Math.cos(a) * (rr + bump) * 1.35, ey + Math.sin(a) * (rr + bump) * .76); } g.fill(); } // mây xoáy quanh mắt bão
      const rise = 1 - (1 - q01(u, 0, 20)) ** 3, y = lerp(620, ey, rise) + (won ? Math.sin(w / 5) * 3 : 0), a = won ? -Math.PI / 2 + .5 * Math.exp(-w / 4) * Math.cos(w * .5) : -Math.PI / 2 - 6.283 * (1 - q01(u, 0, C.turn - C.sky)) ** 1.6;
      if (u > 7) toa(t, ex, y, 40, 430, won ? 10 : 7, won, .7); if (won) { const z = q01(w, 0, 16); for (const m of [1, .6]) { g.globalAlpha = 1 - z; g.strokeStyle = m > .8 ? '#ffd75e' : '#ffffff'; g.lineWidth = 9 * (1 - z) + 1; g.beginPath(); g.ellipse(ex, ey, 480 * ease(z) * m, 280 * ease(z) * m, 0, 0, 6.284); g.stroke(); } g.globalAlpha = 1; }
      if (won) axeSolo(2, ex, y, 2.1 + .6 * Math.exp(-w / 3), a, '#ffd75e'); else axeSpin(1, ex, y, 2, a, .3 * (1 - q01(u, 0, 23)), '#7fd8ff'); });
    const e = 1 - q01(u, 0, 5), f = Math.max(e * .9, won ? .85 * Math.exp(-w / 3) : q01(t, C.turn - 4, C.turn) * .85, q01(t, C.strike - 5, C.strike)); if (f > .02) { g.fillStyle = `rgba(236,247,255,${f})`; g.fillRect(0, 0, W, H); }
  } else if (t < C.forge) { // sét đánh trúng: khung âm bản đen trắng rồi hiện màu
    const u = t - C.strike, dk = u < 3, col = u >= 6, bg = dk ? '#ffffff' : col ? '#0b2146' : '#05070f', ink = dk ? '#05070f' : '#ffffff', P1 = { ...IDLE, ...track(K_FORGE, t) };
    shot(400, 280, 1.16 - .12 * ease(q01(u, 0, 13)), () => { lap(bg); g.fillStyle = ink; g.globalAlpha = col ? 1 - q01(u, 6, 14) : 1; for (let i = 0; i < 16; i++) { const a = i * .3927 + .2, r0 = 170 + hash(i) * 70 + u * 13; g.beginPath(); g.moveTo(400 + Math.cos(a) * r0, 250 + Math.sin(a) * r0); g.lineTo(400 + Math.cos(a - .03) * 720, 250 + Math.sin(a - .03) * 720); g.lineTo(400 + Math.cos(a + .03) * 720, 250 + Math.sin(a + .03) * 720); g.fill(); } g.globalAlpha = 1;
      if (col) { g.globalAlpha = q01(u, 6, 13); storm(t + 60, 1, 404); lap('rgba(8,24,60,.45)'); g.globalAlpha = 1; column(t, 130 - 56 * ease(q01(u, 6, 14))); } for (let i = 0; i < 3; i++) { const wd = (16 - i * 3) * (1 - q01(u, 6, 14)); if (wd < 2) continue; const Q = zig(330 + i * 80, -30, 400 + (i - 1) * 22, 404, 34, i * 5 + (u / 4 | 0) * 11); pxl(Q, wd, dk ? '#05070f' : '#7fd8ff'); pxl(Q, wd * .4, dk ? '#4aa3e8' : '#ffffff'); }
      if (col) nguoi(1, P1, 400, 404, { rim: '#dff6ff' }); else nguoi(1, P1, 400, 404, { col: ink }); if (!col) { g.fillStyle = ink; g.fillRect(-90, 404, W + 180, 3); } });
  } else if (t < C.trong) { // đồ cũ cháy tan từng tầng từ chân lên tóc, Lôi Thần hiện ra bên dưới; người từ từ nhấc khỏi đất
    const L = TANG.filter(q => t >= q[0]), now = L[L.length - 1], run = t <= now[1] + 2, up = 22 * em(q01(t, C.forge, C.trong)) + Math.sin(t / 9) * 2, seam = lerp(now[2], now[3], em(q01(t, now[0], now[1]))) - up, y = 404 - up, S = track(K_FORGE, t), z = 1.04 + .1 * em(q01(t, C.forge, C.trong)) + TANG.reduce((s, q) => s + (t >= q[1] ? .04 * Math.exp(-(t - q[1]) / 4) : 0), 0);
    MANE_NOW = { ...MANE0, t, up: .9, trong: [] };
    shot(400, 404 - 26, z, () => { storm(t + 60, 1, 404); lap('rgba(8,24,60,.45)'); column(t, 80 + 10 * Math.sin(t / 7)); stones(t, 18); toa(t, 400, 246 - up, 100, 390, 7);
      nguoi(1, { ...IDLE, ...S }, 400, y, { rim: '#dff6ff', y1: seam }); nguoi(2, { ...OVER, ...S, hot: 1 }, 400, y, { rim: '#9fe6ff', y0: seam }); g.globalAlpha = .35; g.fillStyle = '#050a18'; g.beginPath(); g.ellipse(400, 405, 84 - up, 7, 0, 0, 6.284); g.fill(); g.globalAlpha = 1;
      if (run) { const e = Math.sin(q01(t, now[0] - 1, now[1] + 3) * Math.PI); for (const [h, c, al] of [[26, '#1d5fb0', .35], [14, '#7fd8ff', .6], [5, '#ffffff', 1]]) { g.globalAlpha = al * e; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(310 + i * 7.5, seam - h * (.4 + nz(i * 3 + h, t, 3)) * Math.sin(i / 24 * Math.PI)); for (let i = 24; i >= 0; i--) g.lineTo(310 + i * 7.5, seam + h * .3 * Math.sin(i / 24 * Math.PI)); g.fill(); } g.globalAlpha = 1; } // mép cháy
      for (let i = 0; i < 46; i++) { const b = C.forge + hash(i) * 36, v = t - b; if (v < 0 || v > 24) continue; const l = TANG[Math.min(2, (b - C.forge) / 12 | 0)], y0 = lerp(l[2], l[3], hash(i + 5)) - up, a = (hash(i + 9) - .5) * 5, w = v / 24, s = Math.max(1, Math.round((4 + hash(i + 3) * 6) * (1 - w))); g.fillStyle = w < .25 ? '#ffffff' : w < .5 ? '#ffe08a' : i % 3 ? '#f2a33a' : '#7fd8ff'; g.fillRect(Math.round(400 + (hash(i + 7) - .5) * 110 + a * v * 1.5), Math.round(y0 - v * (2.4 + hash(i) * 3.4) - v * v * .06), s, s); } }); // vải cháy bay lên
  } else if (t < C.mat) { // bảy trống sấm bay về lưng, mỗi tiếng gõ một tia sét, dồn dần tới tiếng nổ cả vòng
    const V = NHIP.map((_, i) => NHIP_CUA(i)).map(b => t < b ? 0 : t < b + 5 || t >= C.dong ? 2 : 1), last = NHIP.filter(b => t >= b).pop() || -99, j = t - last, no = t - C.dong, hit = Math.exp(-Math.max(0, j) / 3.2), P = track(K_TRONG, t), y = 366 + Math.sin(t / 9) * 3 + hit * 5, k2 = Math.round(NK / SPRK), gan = q01(t, C.trong, C.dong);
    P.torso += hit * 4 * (no < 0 ? 1 : 0); P.head += hit * 5 * (no < 0 ? 1 : 0); if (no >= 0) P.shout = 1; const m = MANE_NOW = { ...MANE0, t, up: .35 + .35 * hit + (no >= 0 ? .5 : 0), vy: no >= 0 ? 4 : 0, trong: V }, D = choTrong(BODY2.skel(P, 2), P, m).map(d => [400 + (d[0] - 280) * k2, y + (d[1] - 400) * k2]), [cx, cy] = [D.reduce((s, d) => s + d[0], 0) / 7, D.reduce((s, d) => s + d[1], 0) / 7];
    shot(400, 230, 1.22 - .2 * em(gan) + hit * .035 + (no >= 0 ? .16 * Math.exp(-no / 4) : 0), () => { storm(t + 60, 1, 440); lap(no >= 0 ? 'rgba(20,60,140,.5)' : 'rgba(4,10,30,.62)');
      if (last > 0) { g.globalAlpha = hit * .5; g.fillStyle = NHIP.indexOf(last) % 2 ? '#c08f30' : '#2f7fd6'; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i * .2244 + last, r0 = 150; g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a - .05) * 760, cy + Math.sin(a - .05) * 760); g.lineTo(cx + Math.cos(a + .05) * 760, cy + Math.sin(a + .05) * 760); } g.fill(); g.globalAlpha = 1; } // tia nền chớp theo nhịp gõ
      column(t, 26 + 40 * gan + 30 * hit); stones(t, 10 + 14 * gan | 0); if (no >= 0) toa(t, cx, cy, 90, 470, 12, 1, .85);
      NHIP.forEach((b, i) => { const v = t - b; if (v < 0 || v > 15) return; const [x, y_] = D[THU[i]], w = v / 15; for (const [r, c] of [[190, i % 2 ? '#ffd75e' : '#7fd8ff'], [120, '#ffffff']]) { g.globalAlpha = (1 - w) ** 1.5; g.strokeStyle = c; g.lineWidth = 9 * (1 - w) + 1; g.beginPath(); g.arc(x, y_, 20 + r * ease(w), 0, 6.284); g.stroke(); } g.globalAlpha = 1; }); // vòng âm thanh
      nguoi(2, P, 400, y, { rim: no >= 0 ? '#ffffff' : hit > .4 ? '#bff0ff' : '#4aa3e8' });
      NHIP.forEach((b, i) => { const [x, y_] = D[THU[i]], v = t - b, q = FORM2.tab.trong; if (v < 0 && v >= -15 && IMG2.naturalWidth) { const a = Math.atan2(y_ - cy, x - cx); for (const lag of [3, 1.5, 0]) { const u = clamp((v + 15 - lag) / 15, 0, 1), e = u ** 1.5, far = 560 * (1 - e), sc = k2 * (1 + 2.4 * (1 - e)), fl = Math.cos((1 - e) * 9.42); g.globalAlpha = lag ? .28 : 1; g.save(); g.translate(Math.round(x + Math.cos(a) * far), Math.round(y_ + Math.sin(a) * far - 60 * Math.sin(u * Math.PI))); g.scale(sc * (Math.abs(fl) < .15 ? .15 : fl), sc); g.imageSmoothingEnabled = false; g.drawImage(IMG2, q[0], q[1], q[2], q[3], -q[2] / 2, -q[3] / 2, q[2], q[3]); g.restore(); } g.globalAlpha = 1; } // trống lật vòng bay về
        if (v >= 0 && v < 9) { sam(x + (i % 2 ? 60 : -60), -40, x, y_, { w: Math.max(2, 8 - v), c: VOLT[i % 2 + 1], amp: 20, seed: i * 13 + (v >> 1), fork: .4 }); star(x, y_, 46 * (1 - v / 9), '#ffffff'); } });
      if (no >= 0) for (const [d0, r, c] of [[0, 560, '#ffffff'], [2, 500, '#7fd8ff'], [4, 440, '#ffd75e']]) { const w = q01(no, d0, d0 + 11); if (!w || w >= 1) continue; g.globalAlpha = 1 - w; g.strokeStyle = c; g.lineWidth = 18 * (1 - w) + 2; g.beginPath(); g.arc(cx, cy, 70 + r * ease(w), 0, 6.284); g.stroke(); g.globalAlpha = 1; } });
    const f = no >= 0 ? Math.max(.85 * Math.exp(-no / 2), q01(t, C.mat - 3, C.mat)) : .22 * hit * (j < 3 ? 1 : 0); if (f > .02) { g.fillStyle = `rgba(232,246,255,${f})`; g.fillRect(0, 0, W, H); }
  } else if (t < C.grab) { // cận mắt: màn đen khép chỉ còn một khe, mắt nhắm, rồi bừng sáng, khe bật mở
    const u = t - C.mat, v = t - MO, mo = v >= 0, X = 352, Y = 1050, P = { ...OVER, noAxe: 1, torso: 0, head: lerp(3, 0, em(q01(u, 0, 14))) - (mo ? 3 * Math.exp(-v / 5) : 0), noEye: 1, blink: mo ? 0 : 1, glint: mo && v < 5 ? 1 : 0 }, m = MANE_NOW = { ...MANE0, t, up: mo ? .75 : .12, vy: 0 }, co = tuCo(BODY2.skel(P, 2), P, BODY2.skel(P, 2).dT * .5 + P.head), E = [[5, -12.5], [15.5, -12.5]].map(q => co(...q)).map(q => [X + (q[0] - 280) * 8, Y + (q[1] - 400) * 8]);
    shot(E[0][0] + 40, E[0][1], 1 + u * .002 + (mo ? .16 * Math.exp(-v / 4) + v * .003 : 0), () => { lap(mo ? '#0d2a66' : '#04070f'); if (mo) for (let i = 0; i < 26; i++) { const y = hash(i) * 470 - 10, l = 120 + hash(i + 4) * 260, x = 900 - ((t * (26 + hash(i + 2) * 30) + hash(i + 8) * 1300) % 1300); g.globalAlpha = .5; g.fillStyle = i % 4 ? '#4aa3e8' : '#ffffff'; g.fillRect(Math.round(x), Math.round(y), l, 2 + i % 3); } g.globalAlpha = 1; stamp(P, 2, X, Y, 1, 8 * SPRK);
      if (mo) { g.save(); g.globalCompositeOperation = 'lighter'; E.forEach(([x, y], i) => { const p = 1 + .8 * Math.exp(-v / 4) + .1 * Math.sin(t * .9), s = i ? 1 : -1; for (const [rx, ry, c, al] of [[96, 26, '#1f6fd0', .4], [50, 14, '#5fc4ff', .45], [26, 8, '#ffffff', .8]]) { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx * p, ry * p, 0, 0, 6.284); g.fill(); } g.globalAlpha = 1; }); g.restore(); E.forEach(([x, y], i) => { const s = i ? 1 : -1; for (let n = 0; n < 3; n++) if ((t + n * 3) % 8 < 6) sam(x, y, x + s * (240 + n * 60), y - 60 + n * 46, { w: 5 - n, c: VOLT[1], amp: 20, seed: n * 9 + i * 31 + (t >> 2), fork: .35 }); }); } });
    const khe = mo ? lerp(46, 230, ease(q01(v, 0, 7))) : lerp(120, 40, em(q01(u, 0, 10))); g.fillStyle = '#000000'; g.fillRect(0, 0, W, 225 - khe); g.fillRect(0, 225 + khe, W, 225); if (!mo && u > 9) { g.fillStyle = '#7fd8ff'; g.globalAlpha = q01(u, 9, 15); g.fillRect(400 - 400 * q01(u, 9, 15), 225 - khe - 1, 800 * q01(u, 9, 15), 2); g.fillRect(400 - 400 * q01(u, 9, 15), 225 + khe - 1, 800 * q01(u, 9, 15), 2); g.globalAlpha = 1; }
    const f = Math.max(mo ? .9 * Math.exp(-v / 2.2) : 0, q01(t, C.grab - 4, C.grab)); if (f > .02) { g.fillStyle = `rgba(232,246,255,${f})`; g.fillRect(0, 0, W, H); }
  } else { // bóng Lôi Thần khổng lồ dựng trong mây làm cùng động tác; gậy rơi thẳng xuống tay, chụp lấy
    const got = t >= C.catch, v = t - C.catch, u = t - C.grab, pose = { ...track(K_GRAB, t), noAxe: got ? 0 : 1, shout: got ? 1 : 0 }, end_ = track(K_GRAB, C.catch), k2 = Math.round(NK / SPRK), hx0 = 400, hy0 = 486, at_ = p => { const h = BODY2.skel(p, 2).hand; return [hx0 + h[0] * k2, hy0 + h[1] * k2]; }, [hx, hy] = at_(pose);
    MANE_NOW = { ...MANE0, t, up: got ? .7 : .45 };
    shot(400, 250, 1.12 - .1 * em(q01(u, 0, 22)) + (got ? .1 * Math.exp(-v / 5) + v * .003 : 0), () => { storm(t + 60, 1, 452); lap('rgba(6,18,50,.5)');
      const hien = em(q01(u, 2, 20)), G = 5, gx = 400, gy = 712 - 72 * hien + Math.sin(t / 14) * 4, src = body2(pose, null, {}), [sc, q] = SCR, eye = tuCo(BODY2.skel(pose, 2), pose, BODY2.skel(pose, 2).dT * .5 + (pose.head || 0)); // bóng lớn: cùng hình người, tô xanh đêm, viền chớp
      const loe = got ? Math.exp(-v / 6) : .25 + .25 * nz(3, t, 5), [s2, q2] = SCR2, to = c => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 600, 440); q.globalCompositeOperation = 'source-over'; };
      q2.setTransform(1, 0, 0, 1, 0, 0); q2.globalAlpha = 1; q2.clearRect(0, 0, 600, 440); to('#7fc8ff'); q2.globalAlpha = .6 + .4 * loe; q2.drawImage(sc, -1, -1); q2.drawImage(sc, 1, -1); to('#152a5e'); q2.globalAlpha = 1; q2.drawImage(sc, 0, 0); q2.globalAlpha = .26 + (got ? .4 * loe : 0); q2.drawImage(src, 0, 0); // ghép ở cỡ nhỏ rồi phóng một lần
      g.imageSmoothingEnabled = false; g.globalAlpha = hien * .97; g.drawImage(s2, -280 * G + gx, -400 * G + gy, 600 * G, 440 * G); g.globalAlpha = 1;
      g.save(); g.globalCompositeOperation = 'lighter'; for (const [ex, ey] of [[5, -12.5], [15.5, -12.5]]) { const [x, y] = eye(ex, ey), X = gx + (x - 280) * G, Y = gy + (y - 400) * G; for (const [rx, ry, c, al] of [[120, 26, '#1f6fd0', .5], [60, 13, '#8fe0ff', .7], [26, 8, '#ffffff', 1]]) { g.globalAlpha = al * hien * (got ? 1 : .75); g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 6.284); g.fill(); } } g.restore(); g.globalAlpha = 1;
      const S1 = ['#0b1226', '#111c3a']; for (const [i, c] of S1.entries()) { g.fillStyle = c; g.beginPath(); g.moveTo(-90, 470); for (let x = -90; x <= 890; x += 14) g.lineTo(x, 372 + i * 34 + Math.sin(x * .021 + i * 2 + t * .02) * 14 + Math.abs(Math.sin(x * .05 + i)) * -16); g.lineTo(890, 470); g.fill(); } // mây che chân bóng lớn
      if (got) { column(t, 34 + 60 * Math.exp(-v / 4), hx); toa(t, hx, hy - 60, 40, 380, 9, 1, .75); } stones(t, 14); nguoi(2, pose, hx0, hy0, { rim: got ? '#ffe9a8' : '#9fe6ff' });
      if (!got) { const [cx, cy] = at_(end_), q = q01(t, C.grab + 6, C.catch), a1 = axDir(end_), d = 470 * (1 - q), a = a1 - (1 - q) * 6.283; for (let i = 0; i < 3; i++) { g.globalAlpha = .7 * q01(q, .1, .4); g.fillStyle = '#ffe9a8'; g.fillRect(cx - 14 + i * 22, cy - 220 - d - i * 20, 3, 150); } g.globalAlpha = 1; axeSpin(2, cx + Math.cos(a1) * FORM2.mid * k2, cy + Math.sin(a1) * FORM2.mid * k2 - d, k2, a, 6.283 / 18, '#ffd75e'); }
      else if (v < 16) { const s = v / 16; star(hx, hy, 84 * (1 - s) ** 1.5, '#ffffff'); g.globalAlpha = (1 - s) ** 1.3; g.strokeStyle = '#ffd75e'; g.lineWidth = 10 * (1 - s) + 1; g.beginPath(); g.arc(hx, hy, 30 + 360 * ease(s), 0, 6.284); g.stroke(); g.globalAlpha = 1; } });
    const f = Math.max(1 - q01(u, 0, 7), .7 * (got ? Math.exp(-v / 2.5) : 0), q01(t, C.fall - 5, C.fall)); if (f > .02) { g.fillStyle = `rgba(230,246,255,${f})`; g.fillRect(0, 0, W, H); }
  }
  MANE_NOW = null;
  bars(.86 * em(q01(t, 0, 14)) || .01); if (t >= C.glass && t < C.heave) { const u = t - C.glass, a = u < 21 ? Math.min(q01(u, 1, 8), 1 - q01(u, 17, 21)) : Math.min(q01(u, 22, 27), 1 - q01(u, 37, 42)); cineText(u < 21 ? 'Dự báo hôm nay…' : 'có bão.', 400, 432, u < 21 ? 22 : 26, '#dff6ff', a); } else if (t >= C.turn && t < C.strike) cineText('ASGARD!', 400, 435, 30, '#ffe08a', q01(t, C.turn, C.turn + 5)); else if (t >= MO + 3 && t < C.grab) cineText('Ta là sấm.', 400, 432, 30, '#dff6ff', Math.min(q01(t, MO + 3, MO + 8), 1 - q01(t, C.grab - 5, C.grab)));
  g.restore();
}
