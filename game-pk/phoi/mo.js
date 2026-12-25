/* Biến hình "Xưởng Đúc" (78 khung, 1,3 giây): nện hai nắm tay vào nhau · vết nứt sáng chạy từ nắm tay lên vai · vỏ đất vỡ tung, lộ thân đồng nung
 * · hai nửa khuôn khổng lồ khép sập lại quanh sân. Xong là đang ở trong lòng khuôn, địch bị đúc cứng 8 giây. */
const CUT = { nen: 12, vo: 34, khep: 48, sap: 58, end: 78 };
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Lò chưa đủ nóng', 60);
  me.ctx = 0; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0; if (dm.clearFx) dm.clearFx();
  cut = { t: 0, from: { ...IDLES[1], ...me.pose } }; $('name').textContent = 'Xưởng Đúc';
  if (Math.abs(dm.x - me.x) < 120) dm.x = clamp(me.x + 150 * me.face, 40, W - 40);
}
const HAI0 = { torso: -6, head: 2, aF: 60, fF: 92, aB: -44, fB: 40, calm: 1, ...STEP }, HAI1 = { torso: 6, head: 8, aF: -24, fF: 106, aB: 56, fB: 88, calm: 1, ...STEP }, BUNG = { torso: -10, head: -14, aF: 60, fF: 96, aB: -58, fB: -20, shout: 1, ...WIDE };
function cutPose(t) { const C = CUT; if (me.form === 1) return t < C.nen - 3 ? mix(cut.from, { ...IDLES[1], ...HAI0 }, ease(clamp(t / 6, 0, 1))) : { ...IDLES[1], ...HAI1 }; return mix({ ...IDLES[2], ...BUNG }, IDLES[2], smooth(kq(t, C.sap + 4, C.end - 2))); }
function goForm2() { me.form = 2; me.ctx = 100; me.duc = XUONG; theme(2); me.pose = { ...IDLES[2] }; me.play('idle'); }
function cutStep() {
  const t = ++cut.t, C = CUT; dark = 0; if (flash) flash--; if (shake) shake--;
  if (t === 2) whoosh(); if (t === C.nen) { thud(1); flash = 6; shake = 22; } if (t > C.nen && t < C.vo && t % 5 === 0) { thud(.2); hum(); }
  if (t === C.vo) { thud(1); zapSfx(); flash = 9; shake = 28; goForm2(); me.en = Math.max(me.en, 100); buttons(); } if (t === C.khep) whoosh();
  if (t === C.sap) { thud(1); shake = 34; flash = 5; if (dm.hp > 0) { dm.alt = dm.vy = 0; dm.slide = 0; dm.pose = { ...dm.pose, x: 0, y: 0, rot: 0 }; dm.play('idle'); dm.ducT = XUONG; } }
  if (t >= C.end) { cut = null; me.play('idle'); $('name').textContent = ''; say('Đứng yên cho nguội.', 70); add(XUONG + 40, () => ducVe()); }
}
function cutBack() { }
/* vết nứt sáng lan trên vỏ đất: vẽ lên đúng phần thân (source-atop), tầm lan k 0..1 tính từ hai nắm tay */
const NUTC = document.createElement('canvas');
function thanNut(p, k) {
  const s = pixelBody(p, 1), q = NUTC.getContext('2d'); if (NUTC.width !== s.width) { NUTC.width = s.width; NUTC.height = s.height; } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, NUTC.width, NUTC.height); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-atop';
  const X = BODY.SX + p.hand[0] * SPRK, Y = BODY.SY + p.hand[1] * SPRK; for (const [w, c] of [[2.4, '#d8501c'], [1.1, '#ffb43c'], [.5, '#fff6d8']]) { q.strokeStyle = c; q.lineWidth = w; for (let i = 0; i < 13; i++) { let x = X, y = Y, a = i * .483; q.beginPath(); q.moveTo(x, y); for (let j = 0; j < 7; j++) { const L = 11 * k; a += (hash(i * 7 + j) - .5) * 1.3; x += Math.cos(a) * L; y += Math.sin(a) * L; q.lineTo(x, y); } q.stroke(); } }
  q.globalCompositeOperation = 'source-over'; return NUTC;
}
function cutDraw() {
  const t = cut.t, C = CUT, f = me.face; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const lac = () => { if (shake) g.translate(((hash(t) - .5) * shake) | 0, ((hash(t + 5) - .5) * shake * .6) | 0); };
  if (t < C.khep) { // cận: thân trên, hai nắm tay
    lac(); const sau = t >= C.vo, z = 4, k = kq(t, C.nen, C.vo); lowres(q => { q.fillStyle = sau ? '#7a2a12' : '#17110f'; q.fillRect(-60, -60, W + 120, H + 120); if (sau) { rays(q, 400, 250, 14, t * .03, .13, '#c85a1e'); rays(q, 400, 250, 14, -t * .02, .06, '#ffb43c'); } else for (let i = 0; i < 6; i++) { q.fillStyle = i % 2 ? '#201714' : '#2a1d18'; q.fillRect(-60, 60 + i * 66, W + 120, 30); } if (!sau && t >= C.nen) { dot(q, 400 + 22 * f, 262, 70 + k * 120 + 6 * Math.sin(t), 'rgba(232,100,28,.22)'); dot(q, 400 + 22 * f, 262, 40 + k * 60, 'rgba(255,180,60,.25)'); } });
    const p = sau ? { ...IDLES[2], ...BUNG } : { ...IDLES[1], ...(t < C.nen - 3 ? HAI0 : mix({ ...IDLES[1], ...HAI0 }, { ...IDLES[1], ...HAI1 }, ease(kq(t, C.nen - 4, C.nen)))) }; const s = sau ? pixelBody(p, 2) : thanNut(p, k); g.save(); g.translate(400 - 20 * f, 560); g.scale(z * f, z); g.drawImage(s, -BODY.SX, -BODY.SY); g.restore();
    if (t >= C.nen && t < C.nen + 7) lowres(q => { const n = t - C.nen; for (let i = 0; i < 14; i++) shard(q, 400 + 24 * f + Math.cos(i * .449) * (30 + n * 34), 262 + Math.sin(i * .449) * (20 + n * 24), 30 - n * 3, 4, i * .449, i % 2 ? '#ffffff' : '#ffb43c'); });
    if (sau) lowres(q => { const n = t - C.vo; for (let i = 0; i < 26; i++) { const b = i * .2417 + hash(i), d = 40 + n * (16 + hash(i + 3) * 26), x = 400 + Math.cos(b) * d * 1.3, y = 270 + Math.sin(b) * d + n * n * .7, r = (12 + hash(i + 8) * 18), w = b + n * .14 * (i % 2 ? 1 : -1); poly(q, [0, 1.7, 2.9, 4.4].map((e, j) => [x + Math.cos(w + e) * r * (.7 + hash(i * 4 + j) * .5), y + Math.sin(w + e) * r * (.7 + hash(i * 4 + j + 2) * .5)]), i % 3 ? '#8a7e74' : '#c4b8aa'); if (i % 2) shard(q, x, y, r * .7, 2.4, w, '#ffb43c'); } });
  } else { // hai nửa khuôn khép sập rồi mờ đi, lộ lòng khuôn (veNen đang vẽ phía sau)
    lac(); const u = kq(t, C.khep, C.sap) ** 2, al = 1 - smooth(kq(t, C.sap + 6, C.end)); g.globalAlpha = al; for (const s of [-1, 1]) nuaKhuon(s, 400 + s * (1 - u) * 470, t >= C.sap ? 1 : 0, t); g.globalAlpha = 1;
    if (t >= C.sap && t < C.sap + 10) lowres(q => { const n = t - C.sap; for (let i = 0; i < 18; i++) shard(q, 400 + (i % 2 ? 1 : -1) * (10 + n * (8 + hash(i) * 20)), i * 26 - 10, 26 - n * 2, 3, i % 2 ? 0 : 3.14, i % 3 ? '#ffb43c' : '#ffffff'); });
  }
  g.setTransform(1, 0, 0, 1, 0, 0); bars(t < C.sap ? 1 : 1 - kq(t, C.sap + 8, C.end)); if (t >= C.sap) cineText('XƯỞNG ĐÚC', 400, 240, 54, '#ffe9b0', kq(t, C.sap, C.sap + 4) * (1 - kq(t, C.end - 7, C.end))); if (flash > 2) { g.fillStyle = `rgba(255,240,210,${Math.min(.8, flash / 11)})`; g.fillRect(0, 0, W, H); } g.restore();
}
/* nửa khuôn: tấm đất nung dày có gân, chốt định vị, mép ghép răng cưa. s: -1 trái, 1 phải; x: mép ghép */
function nuaKhuon(s, x, nong, t) {
  lowres(q => { const X = d => x + s * d; poly(q, [[X(0), -60], [X(900), -60], [X(900), H + 60], [X(0), H + 60]], '#1a100c'); poly(q, [[X(7), -60], [X(900), -60], [X(900), H + 60], [X(7), H + 60]], '#5c4436'); poly(q, [[X(7), -60], [X(26), -60], [X(26), H + 60], [X(7), H + 60]], '#927460');
    for (let i = 0; i < 4; i++) { const y = 30 + i * 118; poly(q, [[X(26), y], [X(900), y - 8], [X(900), y + 34], [X(26), y + 26]], '#3e2c22'); poly(q, [[X(26), y], [X(900), y - 8], [X(900), y - 1], [X(26), y + 6]], '#7a5c48'); poly(q, [[X(60), y + 44], [X(108), y + 44], [X(108), y + 88], [X(60), y + 88]], '#2a1c15'); poly(q, [[X(66), y + 50], [X(102), y + 50], [X(102), y + 82], [X(66), y + 82]], '#a88a70'); dot(q, X(84), y + 66, 7, '#3e2c22'); poly(q, [[X(0), y + 50], [X(-15 * s * (i % 2 ? 1 : -1)), y + 56], [X(-15 * s * (i % 2 ? 1 : -1)), y + 76], [X(0), y + 82]], '#5c4436'); }
    if (nong) for (const [w, c] of [[13, 'rgba(232,100,28,.5)'], [7, '#ffb43c'], [3, '#fffbe6']]) { q.fillStyle = c; q.fillRect(x - w / 2, -60, w, H + 120); } });
}
/* ---------- lòng khuôn: nền của sân suốt 8 giây. Vẽ sẵn phần tĩnh, chỉ dòng kim loại và ánh lửa là động ---------- */
let NENC = null, nenVo = null;
function taoNen() {
  NENC = document.createElement('canvas'); NENC.width = 400; NENC.height = 260; const q = NENC.getContext('2d'), P = (L, c) => poly(q, L, c);
  q.fillStyle = '#1c100c'; q.fillRect(0, 0, 400, 260); const M = ['#241510', '#2f1b14', '#3b231a', '#4a2d21', '#5b3a2a'];
  for (let i = 0; i < 5; i++) { const w = 200 - i * 22, h = 8 + i * 17, L = []; for (let j = 0; j <= 16; j++) { const a = Math.PI * (1 + j / 16); L.push([200 + Math.cos(a) * w * 1.02, 108 + Math.sin(a) * (118 - i * 15)]); } P([...L, [200 + w, 260], [200 - w, 260]], M[i]); } // vòm khuôn nhiều lớp, sâu dần vào trong
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.06 + i * .11), c = Math.cos(a), s = Math.sin(a); P([[200 + c * 206 - s * 5, 108 + s * 120 + c * 5], [200 + c * 206 + s * 5, 108 + s * 120 - c * 5], [200 + c * 128 + s * 3, 108 + s * 66 - c * 3], [200 + c * 128 - s * 3, 108 + s * 66 + c * 3]], '#160b08'); } // gân vòm
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 200 + s * 176, y = 104 + i * 30; q.fillStyle = '#160b08'; q.fillRect(x - 13, y - 9, 26, 19); q.fillStyle = '#6a4633'; q.fillRect(x - 11, y - 8, 22, 15); q.fillStyle = '#8c6148'; q.fillRect(x - 11, y - 8, 22, 3); } // chốt khuôn
  q.fillStyle = '#160b08'; q.fillRect(172, 0, 56, 30); q.fillStyle = '#7a5440'; q.fillRect(176, 0, 48, 25); q.fillStyle = '#1c100c'; q.fillRect(186, 0, 28, 25); // miệng rót
  q.fillStyle = '#170c08'; q.fillRect(0, 206, 400, 54); q.fillStyle = '#5b3a2a'; q.fillRect(0, 206, 400, 3); for (let i = 0; i < 14; i++) { q.fillStyle = '#2a1811'; q.fillRect(i * 30 - 6, 213 + i % 2 * 9, 24, 4); }
}
function veNen() { // gọi từ render ngay sau nền sân, trước thanh máu và người. Vẽ theo màn hình, không trôi theo máy quay
  const on = me && me.form === 2 && !ult && (!cut || cut.t >= CUT.sap); if (!on) return; if (!NENC) taoNen(); const c = main, sm = c.imageSmoothingEnabled; c.save(); c.imageSmoothingEnabled = false; c.drawImage(NENC, 0, 0, 400, 226, 0, 0, W, 452);
  const con = me.duc / XUONG, k = .75 + .25 * Math.sin(T / 9), b = (x, y, w, h, m) => { c.fillStyle = m; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.round(w / 2) * 2, Math.round(h / 2) * 2); };
  for (const [w, m] of [[34, '#8a2c14'], [26, '#e8641c'], [16, '#ffb43c'], [7, '#fff2b8']]) for (let y = 40; y < 408; y += 8) b(400 - w / 2 + Math.sin(y / 23 - T / 3) * 2, y, w * (.86 + .14 * Math.sin(y / 11 - T / 2)), 8, m); // dòng kim loại chảy từ miệng rót
  for (const [h, m] of [[8, '#8a2c14'], [6, '#e8641c'], [3, '#ffc850']]) b(0, 404 - h / 2, W, h, m); for (let i = 0; i < 9; i++) { const u = (T * .012 + hash(i)) % 1; c.globalAlpha = 1 - u; b(hash(i + 20) * W, 400 - u * 300, 4, 4, i % 3 ? '#ffb43c' : '#fff2b8'); }
  c.globalAlpha = .12 * k; c.fillStyle = '#ff8a24'; c.fillRect(0, 0, W, 450); c.globalAlpha = 1; if (con < .25) { c.strokeStyle = '#d8f0ff'; c.globalAlpha = .5; c.lineWidth = 3; for (let i = 0; i < 12 * (1 - con * 4); i++) { let x = hash(i) * W, y = 0; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (hash(i * 6 + j) - .5) * 70; y += 40; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; } // sắp nguội: khuôn nứt dần
  c.imageSmoothingEnabled = sm; c.restore();
}
/* khuôn vỡ: mảnh lòng khuôn rơi xuống, lộ lại sân */
function voNen() { if (!NENC) taoNen(); thud(1); const L = Array.from({ length: 32 }, (_, i) => [i % 8 * 100, (i / 8 | 0) * 114, rnd(-2, 2), rnd(-3, 1), rnd(-.05, .05), rnd(0, 6)]); add(34, t => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; for (const [x, y, vx, vy, w, d] of L) { const n = Math.max(0, t - d), k = 1 - n / 30; if (k <= 0) continue; g.save(); g.globalAlpha = Math.min(1, k * 1.6); g.translate(x + 50 + vx * n * 2, y + 57 + vy * n + .5 * n * n); g.rotate(w * n); g.scale(k * .4 + .6, k * .4 + .6); g.drawImage(NENC, x / 2, y / 2, 50, 57, -50, -57, 100, 114); g.strokeStyle = '#ffb43c'; g.lineWidth = 2; g.strokeRect(-50, -57, 100, 114); g.restore(); } g.restore(); }, null, 1); }
/* địch đang bị đúc: đế kim loại dưới chân, vệt nhiễu nhiệt quanh đầu */
function ducVe() {
  if (!(dm.ducT > 0)) return; const x = dm.x, y = GY - (dm.alt || 0), n = T % 34; lowres(q => { if (!(dm.alt > 0)) { poly(q, [[x - 38, GY + 4], [x - 32, GY - 10], [x + 32, GY - 10], [x + 38, GY + 4]], '#2c100a'); poly(q, [[x - 34, GY + 2], [x - 29, GY - 7], [x + 29, GY - 7], [x + 34, GY + 2]], '#c8641e'); q.fillStyle = '#ffd060'; q.fillRect(x - 28, GY - 7, 56, 3); }
    for (let i = 0; i < 5; i++) if (hash(i * 3 + (T >> 2)) > .45) { const w = 8 + hash(i + (T >> 2)) * 20; q.globalAlpha = .75; q.fillStyle = i % 2 ? '#ffd060' : '#9fe0d0'; q.fillRect(x - w / 2 + (hash(i + 7 + (T >> 2)) - .5) * 34, y - 128 - i * 8, w, 2); } q.globalAlpha = 1; if (n < 8) { q.fillStyle = '#ffffff'; q.fillRect(x - 24 + n * 6, y - 134, 4, 26); } });
}
