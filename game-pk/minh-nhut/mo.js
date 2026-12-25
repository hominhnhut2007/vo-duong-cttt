/* Cảnh biến hình của Minh Nhựt: đang cầm xích thì xích tuột rơi hết, từng mắt bay lên xoay quanh người, kết thành mười nhẫn rồi thu vào tay.
 * 0 cầm xích · roi buông tay, xích rơi nảy trên sàn · bay từng mắt nhấc lên, xoay quanh · ket gom thành nhẫn trắng rực · the thế võ giữa giông sét và dung nham
 * thu từng nhẫn về tay, thay áo · nam siết quyền · back về sân · nova sóng đẩy địch. Lần sau trong trận bắt đầu từ ket. Hiệu lực (hồi 100 máu, tối thiểu 1 vạch, sóng 40 sát thương gốc) giữ như cũ. */
const CUT = { roi: 40, bay: 88, ket: 146, the: 206, thu: 276, nam: 352, back: 380, nova: 402, end: 430 };
A1.cut0 = { n: '', k: [[CUT.end, { al: 0 }]] }; A2.cut1 = { n: '', k: [[CUT.end, { al: 0 }]] };
let seenCut = false;
const cq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, all = c => { g.fillStyle = c; g.fillRect(-90, -90, W + 180, H + 180); };
const STAND = { ...IDLE, flip: 0, air: false, torso: 0, head: 0, tL: -30, kL: -14, tR: 36, kR: 2, fL: 0, fR: 0 };
// các dáng trong cảnh
const D_CAM = { ...STAND, head: 14, torso: 4, aF: 46, fF: 70, aB: 14, fB: 54 }, D_BUONG = { ...STAND, head: 16, torso: 4, aF: 28, fF: 40, aB: -12, fB: 0 }, D_GOI = { ...STAND, head: -6, torso: -4, aF: 62, fF: 92, aB: -44, fB: -22 };
const D_THE = { ...STAND, tL: -62, kL: -20, tR: 68, kR: -14, torso: 10, head: -4, aF: 94, fF: 98, aB: -92, fB: -72 }, D_THU = { ...STAND, tL: -44, kL: -20, tR: 50, kR: 0, torso: -2, head: -4, aF: 92, fF: 110, aB: 66, fB: 110 }, D_NAM = { ...STAND, tL: -58, kL: -20, tR: 64, kR: -12, torso: 6, head: -4, aF: 60, fF: 138, aB: -44, fB: 70 };
const dangCut = t => { const o = CUT, M = [[0, D_CAM, 1], [o.roi, D_BUONG, 8], [o.bay + 6, D_GOI, 30], [o.the - 14, D_THE, 16], [o.thu, D_THU, 18], [o.nam, D_NAM, 7]]; let p = D_CAM; for (const [t0, d, n] of M) if (t >= t0) p = mix(p, d, ease(cq(t, t0, t0 + n))); return p; };
// mười nhẫn trong thế võ: tâm, hai bán kính, độ nghiêng; truoc: nằm trước người
const NHAN = [[196, 112, 15, 15, 0], [112, 172, 28, 9, .05], [82, 252, 17, 36, -.5], [104, 350, 17, 50, .28], [246, 352, 58, 66, -.35, 1], [574, 334, 27, 78, .2, 1], [706, 246, 24, 54, -.7], [712, 142, 48, 13, .06], [604, 84, 21, 24, .2], [486, 52, 15, 18, .1]];

function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; fx = []; buf = null; stop = 0; cut = { t: seenCut ? CUT.ket - 8 : 0 }; seenCut = true; me.play('cut0');
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Phá Xích: Thập Luân';
}
function cutStep() {
  const t = ++cut.t, on = CUT, q = n => { shake = Math.max(shake, n); }; dark = t < on.back ? 12 : 4; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t === on.roi) thud(.25); for (let i = 0; i < 5; i++) if (t === on.roi + 14 + i * 5) { q(4); thud(.3 - i * .04); } // xích đập xuống sàn
  if (t === on.bay) { q(8); thud(.4); }
  for (let j = 0; j < 10; j++) if (t === on.ket + 22 + j * 3) { q(6); thud(.3 + j * .04, j > 7); }
  if (t === on.the) { q(26); flash = 9; thud(1, true); }
  for (let j = 0; j < 10; j++) if (t === on.thu + 16 + j * 4) { q(6); thud(.25, true); }
  if (t >= on.thu + 60 && me.form === 1) { goForm2(); me.pose.al = 0; me.play('cut1'); }
  if (t === on.nam + 6) { q(18); flash = 6; thud(.8, true); }
  if (t === on.back) { me.pose = { ...me.pose, al: 1 }; me.play('idle'); flash = 12; }
  if (t === on.nova) { flash = 12; q(18); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); fire(me, { nova: 260 }); crack(me.x, true); dust(me.x, GY, 20, 0, 13); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Thập Luân đã nhận chủ.', 100); buttons(); $('name').textContent = ''; }
  if (t > on.nova) dm.step();
  if (t >= on.end) { cut = null; me.alt = 0; me.pose = { ...me.pose, al: 1 }; me.play('idle'); }
}
function cutBack() { // cột sáng vàng sau lưng lúc trở lại sân
  if (!cut || cut.t < CUT.back) return; const t = cut.t, x = me.x, k = cq(t, CUT.back, CUT.back + 5) * cq(CUT.nova + 10 - t, 0, 14), y = GY - 70; g.save(); g.globalAlpha = k;
  for (const [w, c] of [[96, 'rgba(255,140,20,.28)'], [58, 'rgba(255,194,74,.35)'], [26, 'rgba(255,246,216,.6)']]) { g.fillStyle = c; g.fillRect(x - w / 2, -40, w, GY + 44); }
  for (let i = 0; i < 10; i++) { const a = i * .628 + t / 8; sat(x + Math.cos(a) * 80, y + Math.sin(a) * 26, .8, k, 0, true); } g.restore();
}
function fig(p, form, x, y, k, o = {}) { // người phóng to; khung vẽ đã ở cỡ sân nên chia lại
  const s = than(p, form, o.tint, { min: 1 }), E_ = EYES; const K = k / SPRK; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(K, K); g.drawImage(s, -BODY1.SX, -BODY1.SY); g.restore(); return E_;
}
function outfit(p, x, y, k, u, an, t) { // thay áo: vành lửa quét từ chân lên đầu, dưới vành là áo mới, trên vành còn áo cũ
  const top = y - 215 * k, cut_ = lerp(y + 8, top, u), half = (form, y0, y1) => { if (y1 - y0 < 1) return; g.save(); g.beginPath(); g.rect(-90, y0, W + 180, y1 - y0); g.clip(); const q = { ...p }; fig(q, form, x, y, k); if (form === 1) deoLuan(q.luan, x, y, 1, k / SPRK, an); g.restore(); p.luan = q.luan; };
  half(1, -90, cut_); half(2, cut_, H + 90);
  if (u <= 0 || u >= 1) return; const R_ = 62 * k * (1 + .15 * Math.sin(t)); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, cut_); g.scale(1, .24);
  disc(0, 0, R_, 'rgba(255,140,20,.35)'); for (const [r, w, c] of [[R_, 14, '#ff9a1f'], [R_ * .86, 8, '#ffc24a'], [R_ * 1.12, 5, '#fff6d8']]) ring(0, 0, r, w, c); g.restore();
  for (let i = 0; i < 18; i++) { const a = i * .35 + t / 4; disc(x + Math.cos(a) * R_ * (.7 + h1(i) * .5), cut_ + Math.sin(a) * R_ * .24 + h1(i * 3) * 46 * (1 - ((t / 9 + h1(i)) % 1)), 2 + h1(i * 7) * 3, '#ffe9a8'); }
}
function mat(x, y, r, a, k = 1, lit = 0) { // một mắt xích
  g.save(); g.translate(x, y); g.rotate(a); for (const [lw, c] of [[7, '#14121c'], [3.4, lit ? '#ffc24a' : '#c9ced9']]) { g.lineWidth = lw * k; g.strokeStyle = c; g.beginPath(); g.ellipse(0, 0, r * k, r * .6 * k, 0, 0, 6.284); g.stroke(); } g.restore();
}
const N_ = 40; // số mắt xích: mỗi tay hai mươi
const tayCut = p => (p.luan || [[[30, -90]], [[0, -90]]]).map(L => [400 + L[0][0] * 1.6 / SPRK, 404 + L[0][1] * 1.6 / SPRK]);
function matO(i, t, H) { // mắt xích thứ i lúc t: [x, y, góc, cỡ, nằm trước người, độ rực]
  const o = CUT, h = i % 2, j = i >> 1, [hx, hy] = H[h], len = Math.max(1, Math.floor((400 - hy) / 13)), ra = h ? -1 : 1, san = 398 + h1(i) * 16;
  let x = hx + Math.sin(t / 16 + j * .25) * j * .5, y = hy + 6 + j * 13, a = 1.57 + (j % 2 ? .25 : -.25); if (j >= len) { x = hx + (j - len + 1) * 12 * ra; y = 402; a = .1; }
  if (t > o.roi) { const e = t - o.roi - (len - Math.min(j, len)) * .3, tf = Math.sqrt(Math.max(0, san - y) / .42), u = clamp(e / Math.max(1, tf), 0, 1), n = Math.max(0, e - tf), x1 = hx + ra * (h1(i * 5) * 120 - 14); // rơi, nảy hai nhịp rồi nằm im
    const nay = n < 12 ? Math.sin(n / 12 * Math.PI) * 20 * h1(i * 3) : n < 20 ? Math.sin((n - 12) / 8 * Math.PI) * 6 : 0; x = lerp(x, x1, u * .55 + .45 * cq(n, 0, 20)); if (e > 0) y = y + (san - y) * u * u - nay; a = lerp(a, h1(i * 7) * 3, u); }
  const k = ease(cq(t, o.bay + j * 1.3, o.bay + 30 + j * 1.3)); if (k <= 0) return [x, y, a, 1, san > 406, 0];
  const w = (i >> 2) * .628 + i % 4 * .9 + (t - o.bay) ** 1.35 * .02, tang = i % 4, R_ = 138 + tang * 22, z = Math.sin(w), qx = 400 + Math.cos(w) * R_, qy = 352 - tang * 72 + z * R_ * .22; // bốn tầng xoắn quanh người
  return [lerp(x, qx, k), lerp(y, qy, k) - Math.sin(k * Math.PI) * 26, a + k * w, lerp(1, .95 + z * .35, k), z > 0, cq(t, o.bay + 20, o.ket)];
}
function nhanO(j, t) { // nhẫn thứ j: đang xoay quanh rồi về chỗ trong thế võ
  const o = CUT, w = j * .628 + (t - o.bay) * .055, z = Math.sin(w), k = ease(cq(t, o.the - 22, o.the + 4)), [x, y, rx, ry, ti, tr] = NHAN[j], bob = Math.sin(t / 14 + j * 1.7) * 4 * k;
  return [lerp(400 + Math.cos(w) * 205, x, k), lerp(232 + z * 62, y, k) + bob, lerp(20 + z * 6, rx, k), lerp(24 + z * 8, ry, k), ti * k + Math.sin(t / 20 + j) * .05, k < .5 ? z > 0 : !!tr];
}
function nhanSang(x, y, rx, ry, ti, al = 1) { // nhẫn trắng rực viền cam
  const w = 3 + Math.min(16, Math.max(rx, ry) * .2); g.save(); g.globalAlpha *= al; g.translate(Math.round(x), Math.round(y)); g.rotate(ti);
  for (const [d, c] of [[w + 16, 'rgba(255,120,20,.2)'], [w + 8, 'rgba(255,150,40,.4)'], [w + 3, '#c8401a'], [w, '#ffd98a'], [Math.max(1.5, w - 3), '#fffdf2']]) { g.lineWidth = d; g.strokeStyle = c; g.beginPath(); g.ellipse(0, 0, Math.max(1, rx), Math.max(1, ry), 0, 0, 6.284); g.stroke(); } g.restore();
}
function setNoi(x0, y0, x1, y1, n, t, al) { // tia sét vàng cam ngoằn ngoèo nối hai nhẫn
  const P = [[x0, y0]], m = 9, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, cong = (h1(n * 9) - .5) * L * .5; for (let i = 1; i <= m; i++) { const u = i / m, w = i < m ? cong * Math.sin(u * Math.PI) + (h1(n * 31 + i * 7 + (t >> 2) * 13) - .5) * 30 : 0; P.push([lerp(x0, x1, u) + nx * w, lerp(y0, y1, u) + ny * w]); }
  g.save(); g.globalAlpha *= al * (.65 + .35 * h1(n + (t >> 1))); for (const [w, c] of [[9, 'rgba(255,130,20,.3)'], [4, '#ff9a1f'], [2, '#ffe9a8']]) for (let i = 0; i < m; i++) line(...P[i], ...P[i + 1], w, c); g.restore();
}
let nenImg = null;
function nenLua() { // nền thế võ 200×113: trời giông xám lục, chân trời cháy, đất dung nham, đá đen viền lửa
  if (nenImg) return nenImg; const c = document.createElement('canvas'); c.width = 200; c.height = 113; const x = c.getContext('2d'), n2 = (u, v) => { const i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j), q = (p, r) => h1(p * 13 + r * 57); return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
  const TROI = ['#1c2622', '#2c3a33', '#435248', '#5f6e60', '#86907f', '#b0b2b0'], CHAY = ['#5a3a24', '#96512a', '#d8782e', '#ffb04a', '#ffe09a'], DAT = ['#2a0806', '#5c120a', '#a3240e', '#e8541a', '#ffae3a', '#fff3c0'];
  for (let y = 0; y < 113; y++) for (let u = 0; u < 200; u++) { const m = n2(u / 26, y / 15) * .6 + n2(u / 9 + 40, y / 6) * .4, d = (u + y) % 2 * .06; let col;
    if (y < 74) { const ch = (y - 46) / 30 + (m - .5) * .9; col = ch > .35 ? CHAY[clamp((ch - .35) * 5.5 + d * 4 | 0, 0, 4)] : TROI[clamp((m + d) * 7.4 - 1 | 0, 0, 5)]; }
    else { const l = n2(u / 16 + 9, y / 2.2) * .65 + n2(u / 5, y / 1.4 + 70) * .35, sang = 1 - Math.abs(u - 88) / 150; col = DAT[clamp((l * sang + d) * 7.6 - .6 | 0, 0, 5)]; }
    x.fillStyle = col; x.fillRect(u, y, 1, 1); }
  const da = (P, vien) => { for (const [dx, dy, c2] of [[0, -1, vien], [1, 0, vien], [-1, 0, vien], [0, 0, '#120d10']]) { x.fillStyle = c2; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a + dx, b + dy) : x.moveTo(a + dx, b + dy)); x.fill(); } x.fillStyle = '#2a2226'; x.beginPath(); P.slice(0, 3).forEach(([a, b], i) => i ? x.lineTo(a + 1, b + 3) : x.moveTo(a + 1, b + 3)); x.fill(); };
  da([[-2, 70], [10, 78], [22, 96], [30, 114], [-2, 114]], '#ff8a2a'); da([[202, 74], [184, 80], [172, 92], [166, 114], [202, 114]], '#ff8a2a'); da([[34, 104], [46, 100], [58, 106], [62, 114], [30, 114]], '#ffb04a'); da([[132, 103], [146, 99], [158, 106], [160, 114], [126, 114]], '#ffb04a'); da([[84, 109], [98, 106], [112, 109], [118, 114], [80, 114]], '#ffb04a');
  return nenImg = c;
}
setTimeout(nenLua, 400); // vẽ sẵn lúc nạp để cảnh không khựng
function cutDraw() {
  const t = cut.t, on = CUT; if (t >= on.back) return backCard(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(Math.round(Math.sin(t * 2.7) * shake * .4), Math.round(Math.cos(t * 3.9) * shake * .45));
  const am = cq(t, on.bay, on.ket + 30), lua = ease(cq(t, on.the - 24, on.the + 2)), sky = g.createRadialGradient(400, 240, 20, 400, 240, 470); sky.addColorStop(0, `rgb(${26 + am * 60},${24 + am * 22},${38 - am * 16})`); sky.addColorStop(1, '#05030a'); g.fillStyle = sky; g.fillRect(-90, -90, W + 180, H + 180);
  g.translate(56, 27); g.scale(.86, .86); // thu cảnh vào giữa hai thanh đen
  g.save(); g.translate(400, 404); g.scale(1, .2); disc(0, 0, 190, 'rgba(0,0,0,.35)'); if (am) ring(0, 0, 210, 5, `rgba(255,170,60,${am * .5})`); g.restore();
  const tab = cq(t, on.the, on.thu); g.translate(400, 250); g.scale(1 + tab * .05 * (1 - cq(t, on.thu, on.thu + 20)), 1 + tab * .05 * (1 - cq(t, on.thu, on.thu + 20))); g.translate(-400, -250); // máy quay lia gần dần trong thế võ
  if (lua > 0) { g.globalAlpha = lua; g.drawImage(nenLua(), -90, -50, 980, 560); g.globalAlpha = 1; for (let i = 0; i < 16; i++) { const x = 90 + h1(i) * 620, h = (30 + h1(i * 3) * 80) * (.6 + .4 * Math.sin(t / 5 + i * 2)) * lua; line(x, 408, x, 408 - h, 4 + h1(i * 7) * 8, 'rgba(255,190,70,.22)'); } } // cột lửa hắt lên
  const R_ = NHAN.map((_, j) => { const v = nhanO(j, t), k = cq(t, on.ket + 18 + j * 3, on.ket + 30 + j * 3), h = ease(cq(t, on.thu + 2 + j * 4, on.thu + 18 + j * 4)); return { v, k, h }; });
  const set = cq(t, on.the - 6, on.the + 6) * cq(on.thu + 6 - t, 0, 10); if (set > 0) { for (let j = 0; j < 9; j++) if (j !== 4) setNoi(R_[j].v[0], R_[j].v[1], R_[j + 1].v[0], R_[j + 1].v[1], j, t, set); setNoi(-20, 40, R_[0].v[0], R_[0].v[1], 20, t, set); setNoi(820, 60, R_[7].v[0], R_[7].v[1], 21, t, set); setNoi(-20, 300, R_[2].v[0], R_[2].v[1], 22, t, set); setNoi(R_[6].v[0], R_[6].v[1], 742, 420, 23, t, set); }
  const p = dangCut(t), TAY = cut.tay || [[450, 260], [400, 280]], mats = []; if (t < on.ket + 56) for (let i = 0; i < N_; i++) { const m = matO(i, t, cut.xich || TAY), j = i % 10, u = ease(cq(t, on.ket + j * 3, on.ket + 24 + j * 3)); if (u >= .97) continue; const [vx, vy] = R_[j].v, sw = Math.sin(u * Math.PI) * 26; mats.push([lerp(m[0], vx, u) + Math.cos(u * 9 + i) * sw, lerp(m[1], vy, u) + Math.sin(u * 9 + i) * sw, m[2] + u * 6, m[3] * (1 - u * .4), m[4], Math.max(m[5], u)]); }
  const veMat = tr => { for (const [x, y, a, k, f, r] of mats) if (f === tr) { if (r > 0) disc(x, y, 15 * k, `rgba(255,150,40,${r * .3})`); mat(x, y, 9, a, k, r > .25); } };
  const veNhan = tr => R_.forEach(({ v, k, h }, j) => { if (k <= 0 || h >= 1 || v[5] !== tr && !(h > 0 && tr)) return; if (h > 0 && !tr) return; let [x, y, rx, ry, ti] = v; const T_ = TAY[j < 5 ? 0 : 1]; x = lerp(x, T_[0], h) + Math.sin(h * Math.PI) * 40 * (j % 2 ? 1 : -1); y = lerp(y, T_[1], h) - Math.sin(h * Math.PI) * 50; const n = (.3 + .7 * k) * (1 - h); if (h > 0) for (let q = 1; q < 4; q++) disc(lerp(x, v[0], q * .09), lerp(y, v[1], q * .09), 7 - q, 'rgba(255,170,60,.35)'); nhanSang(x, y, lerp(5, rx, n), lerp(11, ry, n), ti * (1 - h), k); if (k < 1) ring(x, y, (1 - k) * 60 + 8, 3, '#ffe9a8'); });
  const daBay = tr => { if (!lua) return; for (let i = +tr; i < 34; i += 2) { const q = (t * (.5 + h1(i) * .9) + h1(i * 5) * 420) % 420, s = 3 + h1(i * 3) * 8; g.save(); g.globalAlpha = lua; g.translate(40 + h1(i * 11) * 720 + Math.sin(t / 20 + i) * 6, 440 - q); g.rotate(t / 26 * (i % 3 - 1) + i); g.fillStyle = '#ff7a2a'; g.fillRect(-s / 2 - 1, -s / 2 - 1, s + 2, s * .7 + 2); g.fillStyle = i % 5 ? '#1c1418' : '#8a2412'; g.fillRect(-s / 2, -s / 2, s, s * .7); g.restore(); } };
  daBay(false); veMat(false); veNhan(false);
  const got = R_.filter(q => q.h >= 1).length, thay = ease(cq(t, on.thu + 58, on.nam - 2)); if (t >= on.thu) outfit(p, 400, 404, 1.6, thay, 10 - got, t); else fig(p, 1, 400, 404, 1.6);
  if (p.luan && (t < on.roi || t >= on.bay)) cut.tay = tayCut(p); if (t < on.roi) cut.xich = cut.tay; // lúc xích đang rơi giữ nguyên chỗ buông
  veMat(true); veNhan(true); daBay(true);
  if (lua > 0) for (let i = 0; i < 40; i++) { const q = (t * (1.2 + h1(i) * 2) + h1(i * 9) * 460) % 460; g.fillStyle = i % 3 ? '#ffb04a' : '#fff3c0'; g.globalAlpha = lua * (1 - q / 460); g.fillRect(Math.round(h1(i * 17) * 800 + Math.sin(t / 12 + i) * 14), Math.round(450 - q), 3, 3); } g.globalAlpha = 1;
  if (t >= on.nam + 6) { const v = t - on.nam - 6, [hx, hy] = (cut.tay || TAY)[0]; for (let i = 0; i < 3; i++) ring(hx, hy, v * (14 + i * 7), Math.max(1, 10 - v * .5), i % 2 ? '#ffc24a' : '#fffdf2'); for (let i = 0; i < 12; i++) { const a = i * .524; line(hx + Math.cos(a) * v * 10, hy + Math.sin(a) * v * 10, hx + Math.cos(a) * (v * 10 + 34), hy + Math.sin(a) * (v * 10 + 34), 4, '#ffe9a8'); } }
  if (t > 6 && t < on.roi) cineText('“Xích này... tới đây thôi.”', 400, 76, 26, '#ffffff', cq(t, 6, 14) * cq(on.roi - t, 0, 6));
  if (t > on.bay + 8 && t < on.ket) cineText('“Dậy đi.”', 400, 76, 28, '#ffe9a8', cq(t, on.bay + 8, on.bay + 18) * cq(on.ket - t, 0, 8));
  if (flash > 2 && t < on.back) all(`rgba(255,247,225,${Math.min(.8, flash / 11)})`); if (t > on.back - 4) all(`rgba(255,247,225,${1 - (on.back - t) / 4})`);
  g.restore(); bars(1);
}
function backCard(t) { // trở lại sân: hiện tên
  const on = CUT, n = t - on.back, out = cq(on.nova + 14 - t, 0, 12), x = me.x < 400 ? 590 : 210; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (n < 8) all(`rgba(255,247,225,${1 - n / 8})`);
  if (t < on.nova && t > on.nova - 12) { const k = cq(t, on.nova - 12, on.nova); for (let i = 0; i < 3; i++) ring(me.x, GY - 62, (1 - k) * (170 + i * 50) + 10, 2 + k * 3, i % 2 ? '#ffc24a' : '#ffffff'); }
  if (out > 0) { g.globalAlpha = cq(n, 0, 5) * out; g.fillStyle = 'rgba(30,14,3,.88)'; g.fillRect(x - 160, 128, 320, 88); g.fillStyle = '#ffc24a'; g.fillRect(x - 160, 126, 320, 3); g.fillRect(x - 160, 215, 320, 3); cineText('THẬP LUÂN', x, 180, 40, '#ffffff', out); cineText('Chủ nhân mười vòng', x, 204, 16, '#ffc24a', out); g.globalAlpha = 1; }
  bars(cq(on.nova - t, -10, 2)); if (flash > 5 && t >= on.nova) all(`rgba(255,247,225,${(flash - 5) / 11})`); g.restore();
}
/* Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và tàn ảnh (cùng kiểu với hai nhân vật kia). */
