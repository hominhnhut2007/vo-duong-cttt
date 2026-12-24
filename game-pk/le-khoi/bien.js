/* Cảnh biến hình của Lê Khôi: Gọi Bão (Asgardian Overdrive).
 * 0 bão kéo tới · glass cận mặt, tròng kính loé · heave lấy đà quăng rìu lên trời · sky mắt bão mở, sét rèn rìu thành rìu đôi · strike sét đánh trúng người (khung âm bản)
 * forge giáp ghép từng tầng: chân, đai, ngực, tóc · grab chụp cây rìu rơi xuống · fall, land bổ xuống sân, đánh bật địch · end
 * Hiệu lực giữ nguyên: 40 sát thương gốc, hồi 100 máu, tối thiểu 1 vạch. */
const CUT = { glass: 40, heave: 82, sky: 114, turn: 137, strike: 154, forge: 168, grab: 238, catch: 255, fall: 272, land: 286, end: 338 };
const TANG = [[168, 181, 404, 326], [184, 197, 326, 262], [200, 213, 262, 190], [216, 231, 190, 70]]; // từng tầng giáp: khung bắt đầu, khung khoá, mép dưới, mép trên
let seenCut = false; const q01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), em = k => k * k * (3 - 2 * k);
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đầy 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0, y: 0 }; me.play('idle'); me.axeOut = 0;
  cut = { t: seenCut ? CUT.glass : 0, sd: rnd(0, 99) }; seenCut = true; fx = []; buf = null; stop = 0; cam.t = 0; // lần sau trong trận bỏ đoạn mây kéo tới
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
const RELEASE = CUT.heave + 22, K_THROW = [[82, I1], [88, { ...I1, torso: 1, aF: 40, fF: 100, axA: 150, aB: -34, fB: -30 }], [95, WIND], [97, { ...WIND, torso: 27 }], [105, HURL], [109, { ...HURL, torso: -18, head: -20, aF: 142, fF: 160, aB: -60, fB: -34 }], [114, { ...HURL, torso: -13, head: -22, aF: 130, fF: 146, aB: -50, fB: -30 }]];
const ST = (torso, head, aF, fF, aB, fB) => ({ torso, head, aF, fF, aB, fB, noAxe: 1, shout: 1 });
const K_FORGE = [[154, ST(-3, -6, 50, 88, -40, -30)], [159, ST(-15, -18, 84, 112, -80, -66)], [168, ST(-9, -12, 70, 98, -62, -48)], [178, ST(-6, -9, 62, 94, -54, -38)], [183, ST(-12, -14, 78, 106, -72, -58)], [193, ST(-6, -9, 60, 92, -52, -36)], [199, ST(-13, -15, 80, 108, -74, -60)], [209, ST(-5, -8, 56, 96, -48, -28)], [215, ST(-13, -15, 80, 106, -76, -62)], [226, ST(-6, -8, 58, 94, -50, -32)], [233, ST(-15, -17, 86, 112, -82, -68)], [240, ST(-12, -14, 78, 104, -74, -60)]]; // mỗi tầng: co người chịu điện rồi bung ra lúc giáp khoá
const RQ = (torso, head, aF, fF, axA, aB, fB) => ({ ...OVER, torso, head, aF, fF, axA, aB, fB, hot: 1 }), U2 = { ...OVER, ...UP2 };
const K_GRAB = [[238, RQ(-6, -8, 50, 84, U2.axA, -50, -34)], [246, RQ(-10, -14, U2.aF - 14, U2.fF - 10, U2.axA, -40, -20)], [253, RQ(-13, -14, U2.aF + 8, U2.fF + 6, U2.axA, -46, -24)], [255, RQ(-10, -12, U2.aF + 4, U2.fF + 2, U2.axA, -46, -24)], [259, RQ(5, -4, U2.aF - 26, U2.fF - 14, U2.axA + 10, -24, 6)], [266, RQ(-11, -12, U2.aF + 4, U2.fF + 4, U2.axA - 4, -56, -36)], [274, RQ(-9, -10, U2.aF, U2.fF, U2.axA, -50, -30)]]; // với lên, chụp, tay chùng xuống vì nặng, rồi vươn hết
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
  if (t > C.forge && t < C.grab && t % 11 === 0) { zapSfx(.18); quake(3); }
  for (const [a, b] of TANG) { if (t === a) whoosh(); if (t === b) { thud(.6); zapSfx(.4); quake(9); } }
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
const NK = 1.26, SCR = mk(600, 440); // hai dạng cùng cao; dạng 2 ra đúng 2 điểm ảnh mỗi ô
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
function plate(x, y, s, a, gold) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = '#05050a'; g.fillRect(-s - 2, -s * .6 - 2, s * 2 + 4, s * 1.2 + 4); g.fillStyle = '#34353f'; g.fillRect(-s, -s * .6, s * 2, s * 1.2); g.fillStyle = gold ? '#e8b93a' : '#6d7288'; g.fillRect(-s, -s * .6, s * 2, 3); g.restore(); }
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
    const v = t - RELEASE, thrown = v >= 0, pan = 230 * em(q01(t, RELEASE - 1, C.sky + 4)), pose = { ...track(K_THROW, t), hot: 1, noAxe: thrown ? 1 : 0, shout: t > 100 ? 1 : 0 };
    shot(400, 330, 1 + .1 * em(q01(t, C.heave, 98)) - .06 * em(q01(t, 98, 106)), () => {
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
  } else if (t < C.grab) { // giáp ghép từng tầng, từ giày lên tới tóc; người từ từ nhấc khỏi đất
    const L = TANG.filter(q => t >= q[0]), now = L[L.length - 1], run = t <= now[1], up = 20 * em(q01(t, C.forge, 226)) + Math.sin(t / 9) * 2, seam = lerp(now[2], now[3], em(q01(t, now[0], now[1]))) - up, my = (now[2] + now[3]) / 2 - up, y = 404 - up, S = track(K_FORGE, t), z = 1.04 + .08 * em(q01(t, C.forge, C.grab)) + TANG.reduce((s, q) => s + (t >= q[1] ? .035 * Math.exp(-(t - q[1]) / 4) : 0), 0);
    shot(400, 404 - 26, z, () => { storm(t + 60, 1, 404); lap('rgba(8,24,60,.45)'); column(t, 76 + 8 * Math.sin(t / 7)); stones(t, 18); toa(t, 400, 246 - up, 100, 390, 7);
      nguoi(1, { ...IDLE, ...S }, 400, y, { rim: '#dff6ff', y1: seam }); nguoi(2, { ...OVER, ...S, hot: 1 }, 400, y, { rim: '#ffe9a8', y0: seam }); g.globalAlpha = .35; g.fillStyle = '#050a18'; g.beginPath(); g.ellipse(400, 405, 84 - up, 7, 0, 0, 6.284); g.fill(); g.globalAlpha = 1;
      if (run) { for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, d = (1 - em(q01(t, now[0] - 4 + i * .35, now[1]))), a = hash(i + now[0]) * 1.6 - .8; if (d > .01 && d < .99) plate(400 + s * (34 + 340 * d * Math.cos(a)), my + Math.sin(a) * 210 * d + (hash(i * 3) - .5) * 44, 6 + hash(i * 7) * 7, d * 4 * s, i % 3 === 0); } // mảnh giáp bay vào
        const e = Math.sin(q01(t, now[0] - 1, now[1] + 1) * Math.PI); g.globalAlpha = .5 * e; g.fillStyle = '#ffd75e'; g.fillRect(318, seam - 7, 164, 14); g.globalAlpha = e; for (let i = 0; i < 2; i++) sam(300, seam + i * 3, 500, seam - i * 3, { w: 4 - i, c: VOLT[2], amp: 9, seed: (t / 3 | 0) * 3 + i }); g.globalAlpha = 1; }
      for (const q of TANG) { const v = (t - q[1]) / 14; if (v < 0 || v >= 1) continue; const m = (q[2] + q[3]) / 2 - up; g.globalAlpha = (1 - v) ** 1.4; g.strokeStyle = '#fff6cf'; g.lineWidth = 8 * (1 - v) + 1; g.beginPath(); g.ellipse(400, m, 70 + 240 * ease(v), 14 + 46 * ease(v), 0, 0, 6.284); g.stroke(); g.fillStyle = '#ffd75e'; for (let i = 0; i < 16; i++) { const a = i * .3927, r = 60 + 200 * ease(v) * (.5 + hash(i) * .6); g.fillRect(400 + Math.cos(a) * r, m + Math.sin(a) * r * .5 + v * v * 44, 5, 5); } g.globalAlpha = 1; } }); // khoá giáp: vòng sáng, tia lửa
  } else { // rìu rơi thẳng xuống tay, chụp lấy
    const got = t >= C.catch, v = t - C.catch, pose = { ...track(K_GRAB, t), noAxe: got ? 0 : 1, shout: got ? 1 : 0 }, end_ = track(K_GRAB, C.catch), k2 = Math.round(NK / SPRK), at_ = p => { const h = BODY2.skel(p, 2).hand; return [400 + h[0] * k2, 440 + h[1] * k2]; }, [hx, hy] = at_(pose);
    shot(400, 260, 1.04 + .05 * em(q01(t, C.grab, C.catch)) + (got ? .1 * Math.exp(-v / 5) + v * .003 : 0), () => { storm(t + 60, 1, 440); lap('rgba(8,24,60,.42)'); if (got) { column(t, 60 + 60 * Math.exp(-v / 4), hx); toa(t, hx, hy - 60, 40, 380, 9, 1, .75); } stones(t, 14); nguoi(2, pose, 400, 440, { rim: got ? '#ffe9a8' : null });
      if (!got) { const [cx, cy] = at_(end_), q = q01(t, C.grab, C.catch), a1 = axDir(end_), d = 430 * (1 - q), a = a1 - (1 - q) * 6.283; for (let i = 0; i < 3; i++) { g.globalAlpha = .7 * q01(q, .1, .4); g.fillStyle = '#bfe6ff'; g.fillRect(cx - 14 + i * 22, cy - 220 - d - i * 20, 3, 150); } g.globalAlpha = 1; axeSpin(2, cx + Math.cos(a1) * FORM2.mid * k2, cy + Math.sin(a1) * FORM2.mid * k2 - d, k2, a, 6.283 / 17, '#ffd75e'); }
      else if (v < 16) { const s = v / 16; star(hx, hy, 84 * (1 - s) ** 1.5, '#ffffff'); g.globalAlpha = (1 - s) ** 1.3; g.strokeStyle = '#ffd75e'; g.lineWidth = 10 * (1 - s) + 1; g.beginPath(); g.arc(hx, hy, 30 + 360 * ease(s), 0, 6.284); g.stroke(); g.globalAlpha = 1; } });
    const f = Math.max(.7 * (got ? Math.exp(-v / 2.5) : 0), q01(t, C.fall - 5, C.fall)); if (f > .02) { g.fillStyle = `rgba(230,246,255,${f})`; g.fillRect(0, 0, W, H); }
  }
  bars(.86 * em(q01(t, 0, 14)) || .01); if (t >= C.glass && t < C.heave) { const u = t - C.glass, a = u < 21 ? Math.min(q01(u, 1, 8), 1 - q01(u, 17, 21)) : Math.min(q01(u, 22, 27), 1 - q01(u, 37, 42)); cineText(u < 21 ? 'Dự báo hôm nay…' : 'có bão.', 400, 432, u < 21 ? 22 : 26, '#dff6ff', a); } else if (t >= C.turn && t < C.strike) cineText('ASGARD!', 400, 435, 30, '#ffe08a', q01(t, C.turn, C.turn + 5));
  g.restore();
}
