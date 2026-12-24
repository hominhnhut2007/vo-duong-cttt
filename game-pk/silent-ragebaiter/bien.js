// Cảnh biến hình "Cay Thật Rồi": 1. zoom vào ngực  2. trái tim đập nhanh dần, nóng lên, bốc hơi  3. áo cháy, da nứt lộ dung nham
// 4. kính nứt rồi gãy đôi, rớt xuống sàn  5. tóc bén lửa từ chân tóc, gầm một tiếng, mặt quỷ mở mắt  6. nổ tung, bước ra dạng 2
const CUT = { push: 36, heart: 156, crack: 226, glass: 296, floor: 326, ignite: 378, wear: 392, end: 456 };
const BEATS = (() => { const a = []; let t = 44, d = 27; while (t < CUT.heart - 2) { a.push(t); t += Math.round(d); d = Math.max(5, d * .845); } return a; })(); // nhịp tim ngắn dần
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'TILT của đối thủ chưa đầy', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? BEATS[Math.max(0, BEATS.length - 4)] - 1 : 0 }; seenCut = true; fx = []; buf = null; stop = 0; // từ lần thứ hai vào thẳng đoạn tim đập nhanh
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Full Tilt Overdrive';
}
function goForm2() { me.form = 2; me.ap = 0; me.rage = me.roar = 1; me.pose = { ...IDLE2 }; me.play('idle'); }
const cutPose = t => t < CUT.wear ? { ...IDLE, head: 6, torso: 6 } : { ...IDLE2 };
function lub(p) { // tiếng tim: hai nhịp trầm liền nhau, càng nóng càng vang
  if (!audioCtx()) return; for (const [d, f, v] of [[0, 62, .5], [.11, 48, .34]]) { const t = ac.currentTime + d, o = ac.createOscillator(); o.frequency.setValueAtTime(f * (1 + p * .4), t); o.frequency.exponentialRampToValueAtTime(30, t + .13); env(o, t, v * (.6 + p * .6), .15); o.start(t); o.stop(t + .16); }
}
function crackSfx(v = .5) { if (!audioCtx()) return; const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noise; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3400; n.connect(hp); env(hp, t, v, .06); n.start(t); n.stop(t + .07); const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(900, t + .09); env(o, t, v * .4, .1); o.start(t); o.stop(t + .11); }
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (BEATS.includes(t)) { const p = (t - CUT.push) / (CUT.heart - CUT.push); lub(p); shake = Math.max(shake, 2 + p * 9 | 0); }
  if (t === CUT.heart) { thud(1); shake = 16; } if (t > CUT.heart && t > CUT.heart + 20 && t < CUT.crack - 2 && (t - CUT.heart - 21) % 7 === 0) { crackSfx(.35); shake = Math.max(shake, 5); }
  if (t === CUT.crack + 10 || t === CUT.crack + 22 || t === CUT.crack + 32) crackSfx(.4); if (t === SNAP) { crackSfx(1); thud(.5); shake = 14; }
  if (t === CUT.glass + 9 || t === CUT.glass + 13) crackSfx(.8);
  if (t === CUT.floor + 4) whoosh(); if (t === CUT.floor + 24) { thud(1); shake = 26; }
  if (t === CUT.wear) { flash = 14; shake = 22; thud(1); goForm2(); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; crack(me.x, true); debris(me.x, GY - 6, 12, '#7a4a38'); say('CAY THẬT RỒI!!!', 100); buttons(); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // bước ra: cột lửa bùng lên, mặt quỷ to phủ sau lưng rồi thu lại
  if (!cut) return; const t = cut.t - CUT.wear; if (t < 0 || me.form !== 2) return; const out = clamp((CUT.end - cut.t) / 18, 0, 1), k = clamp(t / 6, 0, 1), x = me.x;
  g.save(); quyDraw(x, GY + (.5 + .7 * out) * 80, 1.5 + .7 * out, .95 * k); g.globalAlpha = k; for (let i = 0; i < 6; i++) disc(x, GY - 60, (84 + 30 * out) * (1 - i * .15), 'rgba(255,90,42,.06)'); fireTongues(x, GY + 3, 56 + 34 * out, 90 + 130 * out * Math.min(1, 14 / (t + 1) + .5), 9, t); g.restore();
  if (t < 26) { ring(x, GY - 60, 20 + t * 17, Math.max(1, 14 - t / 2), '#ffe08a'); ring(x, GY - 60, 8 + t * 12, Math.max(1, 10 - t / 3), '#ff5a2a'); }
}
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = align; g.fillStyle = '#05050a'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }

/* ---------- đồ nghề dựng cảnh ---------- */
const lay = (w, h, read) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', read ? { willReadFrequently: true } : undefined); q.imageSmoothingEnabled = false; return [c, q]; };
let LA = null, LB, LH, LT, LF; const layers = () => { if (!LA) { LA = lay(W, H); LB = lay(W, H); LH = lay(200, 113, 1); LT = lay(THANO[0], THANO[1]); LF = lay(HDW, HDH); } };
const on = (L, f) => { const keep = g; g = L[1]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, L[0].width, L[0].height); f(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g = keep; };
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function heatBlit(c, amp, t, z = 1) { // dán ảnh với lớp hơi nóng rung ngang từng dải
  if (amp < .3) return g.drawImage(c, 0, 0, c.width * z, c.height * z); const st = z > 1 ? 1 : 5;
  for (let y = 0; y < c.height; y += st) g.drawImage(c, 0, y, c.width, st, Math.round(Math.sin(y * (z > 1 ? .33 : .07) + t * .35) * amp), y * z, c.width * z, st * z);
}
function embers(n, t, k, y0 = H) { g.save(); for (let i = 0; i < n; i++) { const u = ((t * (1.6 + hash(i, 1) * 2.4) + hash(i, 2) * 500) % 420) / 420, s = 2 + (i % 3) * 2; g.globalAlpha = k * (1 - u); g.fillStyle = ['#ffb04a', '#ff6a2a', '#fff0a0'][i % 3]; g.fillRect(Math.round(hash(i, 3) * W + Math.sin(t / 16 + i) * 14), Math.round(y0 - u * 430), s, s); } g.restore(); }
// mạng nứt: từ (x, y) toả ra n nhánh, mỗi nhánh rẽ đôi; trả về các đoạn [x0, y0, x1, y1, lúc bắt đầu 0..1]
function web(x, y, n, len, seed, sx = 1, sy = 1) {
  const O = []; const go = (px, py, a, l, s, d) => { let u = s; for (let i = 0; i < 5; i++) { a += (hash(seed + i, d * 7 + a * 3) - .5) * 1.1; const q = l / 5 * (.7 + hash(i, a + seed) * .6), nx = px + Math.cos(a) * q * sx, ny = py + Math.sin(a) * q * sy, e = Math.min(1, u + .8 / 5 * (l / len)); O.push([px, py, nx, ny, u]); px = nx; py = ny; u = e; if (d < 2 && (i === 1 || i === 3)) go(px, py, a + (i === 1 ? .9 : -.9), l * .5, u, d + 1); } };
  for (let i = 0; i < n; i++) go(x, y, i / n * 6.283 + hash(seed, i) * .7, len * (.75 + hash(i, seed) * .5), 0, 0); return O;
}
function drawWeb(S, k, w, cols) { // k: đã lan tới đâu 0..1
  for (const [c, m] of cols) { g.strokeStyle = c; g.lineCap = 'square'; for (const [x0, y0, x1, y1, u] of S) { const q = clamp((k - u) / .14, 0, 1); if (q <= 0) continue; g.lineWidth = Math.max(1, w * m * (1 - u * .55)); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); g.stroke(); } }
}
const LAVA = [['#5a1408', 1.7], ['#ff5a1a', 1], ['#ffe08a', .42]];

/* ---------- 2. trái tim ---------- */
function heartArt(cx, cy, s, h, sq) { // vẽ ở khung 200x113; h: độ nóng 0..1; sq: độ bóp 0..1
  const mixc = (a, b, u) => { const p = i => parseInt(a.slice(1 + i * 2, 3 + i * 2), 16), q = i => parseInt(b.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map(i => Math.round(lerp(p(i), q(i), u))).join(',')})`; };
  const C = k => { const A = ['#2a0a12', '#7a1626', '#a8263a', '#d8505a', '#f09a90'], B = ['#5a1408', '#d8341c', '#ff7a2a', '#ffc04a', '#fff6c8']; return mixc(A[k], B[k], h); };
  g.save(); g.translate(cx, cy); g.scale(s * (1 - sq * .10), s * (1 + sq * .05)); g.rotate(-.16);
  const tube = (d, w, a, b) => { g.lineCap = 'butt'; const p = new Path2D(d); for (const [c, q] of [[C(0), w + 3], [a, w], [b, w * .4]]) { g.strokeStyle = c; g.lineWidth = q; g.stroke(p); } };
  tube('M-13,-16 C-15,-26 -15,-32 -14,-42', 8, C(1), C(2)); // tĩnh mạch chủ
  tube('M2,-14 C0,-34 6,-40 13,-36 C20,-32 19,-24 19,-18', 10, C(2), C(3)); tube('M5,-34 L4,-43', 4, C(2), C(3)); tube('M11,-36 L12,-45', 4, C(2), C(3)); // cung động mạch chủ
  tube('M9,-14 C10,-24 2,-26 -8,-25', 8, mixc('#3a3a6a', '#ffb04a', h), mixc('#6a6aa0', '#ffe08a', h)); // động mạch phổi
  const body = new Path2D('M-20,-12 C-24,-22 -8,-24 0,-17 C6,-24 22,-24 25,-10 C28,6 18,24 5,34 C-6,30 -24,10 -20,-12 Z'); g.fillStyle = C(0); g.lineWidth = 3; g.strokeStyle = C(0); g.stroke(body); g.fillStyle = C(1); g.fill(body);
  g.save(); g.clip(body); g.fillStyle = C(2); g.beginPath(); g.ellipse(2, -2, 20, 26, -.4, 0, 7); g.fill(); g.fillStyle = C(3); g.beginPath(); g.ellipse(-4, -8, 10, 12, -.5, 0, 7); g.fill(); g.fillStyle = C(4); g.beginPath(); g.ellipse(-9, -13, 4, 3, -.6, 0, 7); g.fill();
  g.strokeStyle = C(0); g.lineWidth = 1.6; for (const d of ['M2,-17 C4,-4 10,8 6,30', 'M5,-2 C12,0 16,4 19,10', 'M7,10 C2,12 -4,16 -8,20', 'M-18,-6 C-10,-2 -8,6 -11,12']) g.stroke(new Path2D(d));
  if (h > .3) { g.globalAlpha = clamp((h - .3) * 2, 0, 1); drawWeb(HWEB, clamp((h - .3) * 1.5, 0, 1), 2.6, LAVA); g.globalAlpha = 1; } g.restore();
  g.restore();
}
const HWEB = web(3, 2, 4, 32, 11, 1, 1), SNAP = CUT.crack + 40;
function heartScene(t) {
  const p = clamp((t - CUT.push) / (CUT.heart - CUT.push), 0, 1), h = p * p, last = BEATS.filter(b => b <= t).pop() ?? -99, a = t - last, sq = a < 4 ? a / 4 : Math.max(0, 1 - (a - 4) / 6), pulse = Math.max(0, 1 - a / 9);
  on(LH, () => {
    g.fillStyle = `rgb(${14 + h * 60 | 0},${4 + h * 14 | 0},${8 + h * 4 | 0})`; g.fillRect(0, 0, 200, 113);
    for (let i = 5; i > 0; i--) disc(100, 56, i * 17 + pulse * 8, `rgba(${200 + h * 55 | 0},${30 + h * 110 | 0},30,${.05 + h * .07 + pulse * .04})`);
    g.lineCap = 'round'; for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { const y = 8 + i * 24; g.strokeStyle = `rgba(${60 + h * 120 | 0},${20 + h * 30 | 0},24,.75)`; g.lineWidth = 6; g.beginPath(); g.moveTo(100 + d * 104, y - 6); g.quadraticCurveTo(100 + d * 62, y - 10, 100 + d * 50, y + 13); g.stroke(); } // xương sườn
    for (let i = 0; i < 3; i++) { const r = (a + i * 3) * 6; if (a < 16) ring(100, 58, 24 + r, 1.5, `rgba(255,${120 + h * 110 | 0},70,${clamp(.7 - r / 110, 0, 1)})`); }
    heartArt(97, 63, .84 + p * .3 + pulse * (.08 + p * .12), h, sq);
    for (let i = 0; i < 8 + p * 26; i++) { const u = ((t * (.8 + hash(i, 7)) + hash(i, 8) * 90) % 60) / 60, x = 70 + hash(i, 9) * 62 + Math.sin(t / 9 + i) * 3, y = 66 - u * 74 - hash(i, 4) * 14; g.globalAlpha = p * .62 * (1 - u); disc(x, y, 1.5 + u * 6, h > .5 && i % 2 ? '#ffd9a8' : '#e8dcdc'); } g.globalAlpha = 1;
  });
  heatBlit(LH[0], h * 9, t, 4); embers(34, t, h, H);
  // nhịp tim chạy ngang phía dưới
  g.save(); g.lineJoin = 'round'; for (const [c, w] of [['rgba(20,2,4,.8)', 7], [h > .55 ? '#ffe08a' : '#ff5a4a', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= W; x += 4) { const tt = t - (W - x) / 7; let y = 0; for (const b of BEATS) { const d = tt - b; if (d >= -2 && d < 8) y += d < 0 ? -(d + 2) * 5 : d < 1.5 ? 10 - d * 44 : d < 3.5 ? -56 + (d - 1.5) * 44 : d < 5 ? 32 - (d - 3.5) * 22 : 0; } g.lineTo(x, 366 + y * (.6 + p * .5)); } g.stroke(); } g.restore();
  if (a < 9 && t > CUT.push + 6) cineText('THỊCH', 400 + (BEATS.indexOf(last) % 2 ? 214 : -214), 150 + (BEATS.indexOf(last) % 3) * 34, 22 + p * 26, h > .5 ? '#ffe08a' : '#ff8a7a', clamp(1 - a / 9, 0, 1));
  if (t > CUT.heart - 7) { g.fillStyle = `rgba(255,240,200,${(t - CUT.heart + 7) / 7})`; g.fillRect(0, 0, W, H); }
}

/* ---------- 3. áo cháy, da nứt ----------
 * Vết nứt vẽ ngay trên khung da (cùng độ hạt pixel), theo danh sách điểm: da rạn thành khe tối trước, dung nham sáng lên sau, da quanh khe ửng đỏ.
 * net: đã nứt tới đâu 0..1. beat: độ sáng theo nhịp tim, chạy từ tim ra ngoài. */
function crackPix(L, net, t, soft = 3) {
  g.globalCompositeOperation = 'source-atop';
  for (const [u, x, y] of L) if (u < net - .05) { g.globalAlpha = .06 * clamp((net - u) * 5, 0, 1); g.fillStyle = '#e2381a'; g.fillRect(x - soft, y - soft + 1, soft * 2 + 1, soft * 2 - 1); g.fillRect(x - 1, y - 1, 3, 3); } // da ửng nóng quanh khe
  g.globalAlpha = .5; g.fillStyle = '#4a1a10'; for (const [u, x, y] of L) if (u < net) g.fillRect(x, y + 1, 1, 1); // mép khe đổ bóng xuống dưới, vẽ trước để không đè lên dung nham
  for (const [u, x, y, c] of L) { const d = net - u; if (d <= 0) continue; const lit = d > .07, beat = .5 + .5 * Math.sin(t * .42 - u * 7);
    g.globalAlpha = 1; g.fillStyle = lit ? c : '#4e1a0e'; g.fillRect(x, y, 1, 1); if (lit) { const fresh = d < .15; g.globalAlpha = fresh ? .85 : .25 + beat * .45; g.fillStyle = fresh ? '#ffe9a0' : beat > .6 ? '#ffb428' : '#ff7a1e'; g.fillRect(x, y, 1, 1); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const than2 = (net, t, red = 0) => on(LT, () => { g.imageSmoothingEnabled = false; g.drawImage(THAN, 0, 0); if (red > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(230,60,24,${red})`; g.fillRect(0, 0, THANO[0], THANO[1]); } crackPix(GAN, net, t); });
function bust2(x, y, z, kind, t, net = 9) { // thân trên và đầu nét cao, (x, y) là khớp cổ trên màn hình, z: điểm màn hình trên một pixel sân
  layers(); than2(net, t); const q = HD2.k * z; g.save(); g.imageSmoothingEnabled = false; g.drawImage(LT[0], Math.round(x + THANO[2] * z), Math.round(y + THANO[3] * z), THANO[0] * q, THANO[1] * q); g.translate(x, y); g.scale(z, z); if (kind !== null) head2(g, kind); g.restore();
}
function skinScene(t) {
  const u = (t - CUT.heart) / (CUT.crack - CUT.heart), a = t - CUT.heart, burn = clamp((u - .02) / .36, 0, 1), z = 8.3 + u * .9; // vết nứt đi từng đợt, mỗi đợt một tiếng rắc
  const n0 = clamp((u - .3) / .66, 0, 1) * 7, net = (Math.floor(n0) + ease(Math.min(1, (n0 % 1) * 2.2))) / 7 * 1.04, br = Math.sin(a * .36) * .5 + .5, tr = u > .35 ? rnd(-1, 1) * u * 2.5 : 0;
  const nx = 400 - 6 * z + tr, ny = 58 - u * 14; g.fillStyle = '#160507'; g.fillRect(0, 0, W, H);
  for (let i = 6; i > 0; i--) disc(400, 220, i * 62, `rgba(255,80,30,${.03 + u * .05})`); g.globalAlpha = u; fireTongues(400, H + 20, 430, 200 + u * 130, 13, t); g.globalAlpha = 1;
  than2(net, t, u * .12); const q = HD2.k * z, hx = nx + 10.2 * z, hy = ny + 11.7 * z, R0 = burn * 640; // chỗ trái tim trên màn hình
  on(LA, () => { g.imageSmoothingEnabled = false; const sy = 1 + br * .012, sx = 1 + br * .008; g.translate(hx, hy); g.scale(sx, sy); g.translate(-hx, -hy); g.drawImage(LT[0], Math.round(nx + THANO[2] * z), Math.round(ny + THANO[3] * z), THANO[0] * q, THANO[1] * q); g.setTransform(1, 0, 0, 1, 0, 0);
    if (burn < 1) { const s = 8; g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; const M = new Path2D(); for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) if (Math.hypot(x - hx, y - hy) + hash(x, y) * 70 < R0) M.rect(x, y, s, s); g.fill(M);
      g.globalCompositeOperation = 'source-atop'; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const d = R0 - Math.hypot(x - hx, y - hy) - hash(x, y) * 70; if (d > 0 && d < 30) { g.fillStyle = d < 12 ? '#ffe08a' : 'rgba(255,106,42,.7)'; g.fillRect(x, y, s, s); } } } }); // thân lộ ra đúng chỗ áo đã cháy
  if (burn < 1) on(LB, () => { const k = z * SPRK; stamp({ ...IDLE, torso: 0, head: 8, aF: 6, fF: 40, aB: -14, fB: 24 }, 1, nx + 2 * z, ny + 84 * z, 1, k); const s = 8, edge = [];
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const d = R0 - Math.hypot(x - hx, y - hy) - hash(x, y) * 70; if (d > 0) g.clearRect(x, y, s, s); else if (d > -34) edge.push([x, y, d]); }
    g.globalCompositeOperation = 'source-atop'; for (const [x, y, d] of edge) { g.fillStyle = d > -11 ? '#ffe08a' : d > -22 ? '#ff6a2a' : '#2a0e0a'; g.fillRect(x, y, s, s); } });
  if (burn < 1) g.drawImage(LB[0], 0, 0); g.drawImage(LA[0], 0, 0);
  for (let i = 0; i < 14; i++) { const c = GAN[(i * 37) % GAN.length]; if (c[0] > net - .1) continue; const v = ((t * 1.4 + i * 23) % 60) / 60; g.globalAlpha = .34 * (1 - v); disc(nx + (THANO[2] + c[1] * HD2.k) * z + Math.sin(t / 10 + i) * 6 * v, ny + (THANO[3] + c[2] * HD2.k) * z - v * 90, 3 + v * 15, i % 2 ? '#f4e8e4' : '#ffd8b0'); } g.globalAlpha = 1; // hơi nóng xì ra từ đúng các khe nứt
  embers(44, t, .3 + u * .6); cineText('*rắc… rắc…*', 400, 424, 20, '#ffb04a', clamp((a - 24) / 8, 0, 1) * clamp((CUT.crack - t) / 6, 0, 1));
}

/* ---------- 4. kính nứt đôi ---------- */
const GW = [[[49, 73], [72, 73], [76, 78], [74, 90], [70, 94], [53, 94], [49, 88]], [[88, 73], [108, 73], [110, 78], [106, 91], [102, 94], [90, 94], [85, 87], [85, 78]]]; // hai tròng, toạ độ trên khung đầu nét cao của dạng 1
function glassHalf(i, z, crackK) { // vẽ một nửa kính quanh gốc (0, 0) = tâm tròng đó; mảnh cầu kính gãy lởm chởm
  const c = i ? [97, 83] : [62, 83], P = GW[i].map(([x, y]) => [(x - c[0]) * z, (y - c[1]) * z]), poly = () => { g.beginPath(); P.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  poly(); g.fillStyle = 'rgba(255,220,190,.22)'; g.fill(); g.save(); poly(); g.clip(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(-9 * z, -12 * z); g.lineTo(-3 * z, -12 * z); g.lineTo(-11 * z, 12 * z); g.lineTo(-17 * z, 12 * z); g.fill(); drawWeb(GWEB[i].map(([a, b, d, e, u]) => [a * z, b * z, d * z, e * z, u]), crackK, z * .8, [['#ffffff', 1]]); g.restore();
  for (const [col, w] of [['#5a4a48', 4.4], ['#f4eee8', 2.6]]) { g.strokeStyle = col; g.lineWidth = w * z; g.lineJoin = 'round'; g.lineCap = 'butt'; poly(); g.stroke(); g.beginPath(); if (i) { g.moveTo(-12 * z, -5 * z); g.lineTo(-15 * z, -6 * z); g.lineTo(-16.5 * z, -4 * z); g.lineTo(-18 * z, -5.4 * z); } else { g.moveTo(14 * z, -5 * z); g.lineTo(16 * z, -4 * z); g.lineTo(17 * z, -6 * z); g.lineTo(19 * z, -4.6 * z); g.moveTo(-13 * z, -7 * z); g.lineTo(-31 * z, -8 * z); } g.stroke(); }
}
function glassPix(i, x, y, rot, z, crackK, sy = 1) { // vẽ nhỏ đúng cỡ khung mặt rồi phóng lên, nên cùng độ hạt pixel với da
  const GX = 90; if (!glassPix.L) glassPix.L = lay(GX, GX, 1); on(glassPix.L, () => { g.imageSmoothingEnabled = false; g.translate(GX / 2, GX / 2); g.scale(1, sy); g.rotate(rot); glassHalf(i, 1, crackK); }); const d = glassPix.L[1].getImageData(0, 0, GX, GX), a = d.data; for (let k = 3; k < a.length; k += 4) a[k] = a[k] > 150 ? 255 : a[k] > 95 ? 0 : a[k]; glassPix.L[1].putImageData(d, 0, 0);
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(glassPix.L[0], Math.round(x - GX / 2 * z), Math.round(y - GX / 2 * z), GX * z, GX * z); g.imageSmoothingEnabled = sm;
}
const GWEB = [web(12, -3, 6, 26, 41), web(-11, -3, 6, 26, 47)];
const FACEPIX = (() => { // vài vết nứt trên mặt, đi theo nếp thái dương, gò má và quai hàm; toạ độ trên khung đầu nét cao dạng 1
  const O = [], seen = {}, put = (x, y, u, w) => { const k = x + '_' + y; if (seen[k]) return; seen[k] = 1; O.push([u, x, y, ['#ff8a2a', '#ffc04a', '#f0641e', '#ffb03a'][Math.floor(hash(x, y) * 4)]]); if (w && hash(y, x) > .82) put(x + 1, y, u + .01, 0); };
  for (const [s, P] of [[0, [[37, 96], [41, 95], [44, 99], [48, 100], [51, 105], [56, 107], [58, 111]]], [.22, [[44, 99], [43, 105], [46, 110], [45, 115]]], [.3, [[51, 105], [54, 102], [57, 103]]], [.2, [[86, 56], [84, 60], [87, 63], [84, 67], [85, 71]]], [.34, [[87, 63], [91, 62], [94, 64]]], [.42, [[100, 97], [97, 100], [98, 105], [95, 108], [96, 113]]], [.6, [[70, 132], [68, 128], [71, 125], [70, 122]]]])
    { let u = s; for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { put(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), u, i < 2); u += .012; } } } return O;
})();
function glassScene(t) { // cận mặt
  const u = (t - CUT.crack) / (CUT.glass - CUT.crack), z = 4.7 + u * .5, x0 = 400 - 74 * z, y0 = 214 - 84 * z, snapped = t >= SNAP, q = t - SNAP, k = clamp((t - CUT.crack - 8) / 30, 0, 1), jit = (snapped ? 2 : u * 3) * 1;
  g.fillStyle = '#1c0608'; g.fillRect(0, 0, W, H); quyDraw(400, 1200, 7.4, .12 + u * .3); g.globalAlpha = .75; fireTongues(400, H + 10, 430, 260 + u * 90, 13, t); g.globalAlpha = 1;
  on(LF, () => { g.imageSmoothingEnabled = false; g.drawImage(HIMG, FACES.noglass * HDW, 0, HDW, HDH, 0, 0, HDW, HDH);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(240,70,24,${.06 + u * .12})`; g.fillRect(0, 0, HDW, HDH); crackPix(FACEPIX, clamp(u * 1.35, 0, 1.05), t, 2); g.globalCompositeOperation = 'source-atop';
    const e = clamp((u - .15) * 1.6, 0, 1); for (const [ex, ey] of [[62, 79], [93, 79]]) { g.globalAlpha = e; for (const [rx, ry, c] of [[11, 5.4, '#a82a14'], [9, 4, '#ff7a2a'], [6.4, 2.6, '#ffe08a'], [3.4, 1.5, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, 7); g.fill(); } g.globalAlpha = 1; } // mắt rực lên
    g.globalAlpha = clamp((u - .3) * 2, 0, 1); g.strokeStyle = '#120608'; g.lineWidth = 4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(50, 65); g.lineTo(73, 73); g.moveTo(107, 66); g.lineTo(84, 73); g.stroke(); g.globalAlpha = 1; }); // chau mày
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(LF[0], x0 + rnd(-jit, jit), y0 + rnd(-jit, jit), HDW * z, HDH * z);
  for (const i of [0, 1]) { const d = i ? 1 : -1, bx = x0 + (i ? 97 : 62) * z, by = y0 + 83 * z; if (!snapped) glassPix(i, bx + rnd(-jit, jit), by + rnd(-jit, jit), 0, z, k); else glassPix(i, bx + d * (q * 3.4 + 6), by - q * 3 + .52 * q * q, d * (.06 + q * .045), z, 1); }
  if (snapped && q < 16) { const mx = x0 + 80 * z, my = y0 + 78 * z; for (let i = 0; i < 16; i++) { const a = i * .393 + hash(i, 3), r = q * (9 + hash(i, 5) * 13); g.fillStyle = i % 2 ? '#ffffff' : '#ffe0c0'; g.save(); g.translate(mx + Math.cos(a) * r, my + Math.sin(a) * r + q * q * .35); g.rotate(a + q * .3); g.fillRect(-5, -2, 10 - q * .4, 4); g.restore(); } if (q < 4) { star(mx, my, 90 - q * 18, '#ffffff'); } }
  g.restore(); embers(50, t, .8); if (snapped) cineText('RẮC!', 400, 424, 34, '#ffffff', clamp(1 - (q - 6) / 14, 0, 1));
}
function floorScene(t) { // hai nửa kính rớt xuống sàn, nảy rồi nằm yên cạnh đôi dép
  const q = t - CUT.glass; const Gd = 288; g.fillStyle = '#1c0608'; g.fillRect(0, 0, W, H); for (let i = 5; i > 0; i--) disc(400, Gd, i * 90, 'rgba(255,90,30,.07)');
  g.fillStyle = '#3a1410'; g.fillRect(0, Gd - 30, W, H); g.fillStyle = '#5c2218'; g.fillRect(0, Gd - 30, W, 5); on(LH, () => { g.save(); g.beginPath(); g.rect(0, 67, 200, 60); g.clip(); drawWeb(FLOORWEB, clamp(q / 18, 0, 1), 1.7, [['#1c0806', 2.1], ['#c8481c', 1]]); g.restore(); const d = LH[1].getImageData(0, 0, 200, 113), a = d.data; for (let k = 3; k < a.length; k += 4) a[k] = a[k] > 110 ? 255 : 0; LH[1].putImageData(d, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .5 + .3 * Math.sin(t / 5); drawWeb(FLOORWEB, clamp(q / 18, 0, 1), .8, [['#ffb84a', 1]]); g.globalAlpha = 1; }); g.imageSmoothingEnabled = false; g.drawImage(LH[0], 0, 0, 800, 452); // sàn nứt, vẽ nhỏ rồi phóng 4 lần
  const P = IDLE2, s = pixelBody({ ...P }, 2), z = 9; g.save(); g.imageSmoothingEnabled = false; g.translate(430, Gd - 6); g.scale(z, z); g.drawImage(s, SX - 60, SY - 34, 120, 36, -60, -34, 120, 36); g.restore(); // chỉ thấy hai bàn chân
  [[0, 330, 7, -.35, 9], [1, 500, 9, .5, 13]].forEach(([i, x, v, rot, t0]) => { let y, r; const a = q - t0; if (a < 0) { y = Gd + 26 + a * 34; r = rot * 5 - a * .1; } else { const b = a < 9 ? -Math.sin(a / 9 * Math.PI) * 44 : a < 15 ? -Math.sin((a - 9) / 6 * Math.PI) * 14 : 0; y = Gd + 26 + b; r = rot + (a < 15 ? (15 - a) * .09 * (i ? 1 : -1) : 0); } g.save(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, Gd + 62, 58, 8, 0, 0, 7); g.fill(); glassPix(i, x, y, r, 4.4, 1, .86); g.restore(); if (a >= 0 && a < 6) for (let j = 0; j < 7; j++) { g.fillStyle = '#ffffff'; g.fillRect(x + (j - 3) * a * 9, Gd + 40 - a * (10 - Math.abs(j - 3) * 2) + a * a, 5, 5); } });
  embers(44, t, .9);
}
const FLOORWEB = web(107, 84, 4, 92, 95, 1.2, .26);

/* ---------- 5. tóc bén lửa, gầm ---------- */
function igniteScene(t) {
  const u = (t - CUT.floor) / (CUT.ignite - CUT.floor), roar = t >= CUT.floor + 24, burn = clamp(u / .46, 0, 1), k = 7.9 + (roar ? .7 + (t - CUT.floor - 24) * .02 : u * .5), j = roar ? 5 : 1.5, x = 400 + rnd(-j, j), y = 382 - 11.4 * k + rnd(-j, j);
  g.fillStyle = '#1c0406'; g.fillRect(0, 0, W, H); for (let i = 6; i > 0; i--) disc(400, 200, i * 74, `rgba(255,70,24,${.05 + (roar ? .05 : 0)})`);
  quyDraw(400, roar ? 1500 : 1420, roar ? 9.4 : 8.8, roar ? 1 : clamp(u * 1.4, 0, .5)); fireTongues(400, H + 20, 440, roar ? 420 : 200 + u * 160, 13, t, .85);
  than2(9, t); on(LA, () => { g.imageSmoothingEnabled = false; g.setTransform(k, 0, 0, k, x, y + 8 * k); g.drawImage(LT[0], THANO[2], THANO[3], THANO[0] * HD2.k, THANO[1] * HD2.k); head2(g, roar ? '' : 'N');
    if (burn < 1) { g.globalCompositeOperation = 'source-atop'; const top = HD2.y, root = HD2.y + HD2.h * HD2.k * .5; for (let i = 0; i < 30; i++) { const w = HD2.w * HD2.k / 30, bx = HD2.x + i * w, a = Math.abs(i - 14.5) / 14.5, rt = root - (1 - a * a) * 3.4 + a * 10, line_ = lerp(rt, top - 3, clamp(burn * 1.15 - hash(i, 2) * .15, 0, 1)); g.fillStyle = 'rgba(18,10,14,.9)'; g.fillRect(bx, top - 1, w + .05, Math.max(0, line_ - top + 1)); if (burn > .02) { g.fillStyle = '#ffe08a'; g.fillRect(bx, line_ - .7, w + .05, 1.2); g.fillStyle = '#ff7a2a'; g.fillRect(bx, line_ + .5, w + .05, 1.6); } } } }); // tóc đen cháy đỏ dần từ chân tóc lên ngọn
  heatBlit(LA[0], roar ? 3 : 1.5, t); if (roar) for (const d of [-1, 1]) steamPuff(x + d * 40, y + 5 * k, d, ((t - CUT.floor - 24) % 28) / 28, 4.6);
  if (roar) { for (let i = 0; i < 30; i++) { const a = i * .2094 + (t % 3) * .03, r0 = 250 + (i * 37 % 70); line(400 + Math.cos(a) * r0, 200 + Math.sin(a) * r0 * .8, 400 + Math.cos(a) * 620, 200 + Math.sin(a) * 560, 2 + i % 4, i % 2 ? '#ffe08a' : '#ffffff'); } cineText('GRAAAAAA!!!', 400 + rnd(-4, 4), 432, 42, '#ffe08a', 1); }
  embers(70, t, 1);
}
function cutDraw() {
  const t = cut.t; if (t >= CUT.wear) { // bước ra: thẻ tên
    const u = clamp((t - CUT.wear) / 14, 0, 1), out_ = clamp((CUT.end - t) / 12, 0, 1), x = me.x < 400 ? 610 : 190;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); bars(out_ * .8); line(x - 140 * u, 205, x + 140 * u, 205, 3, '#ff5a2a'); cineText('Cay Thật Rồi', x, 192, 38, '#ffe08a', u * out_); cineText('Full Tilt Overdrive', x, 230, 16, '#ffb08a', u * out_); g.restore(); return;
  }
  layers(); g.save(); const sh = shake ? [rnd(-shake, shake) / 2, rnd(-shake, shake) / 3] : [0, 0]; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0406'; g.fillRect(0, 0, W, H); g.setTransform(1.03, 0, 0, 1.03, -12 + sh[0], -7 + sh[1]); g.imageSmoothingEnabled = false;
  if (t < CUT.push) { // zoom vào ngực trái
    const u = t / CUT.push, e = u * u * u, k = 3.1 + e * 15; g.fillStyle = `rgba(10,4,6,${clamp(t / 8, 0, 1)})`; g.fillRect(0, 0, W, H); for (let i = 5; i > 0; i--) disc(400, 210, i * 60, 'rgba(120,20,24,.10)');
    const hx = 3, hy = 104; stamp({ ...IDLE, head: 10, torso: 5, aF: 8, fF: 26, aB: -10, fB: 10, lid: 1 }, 1, 400 - hx * k * e, lerp(236 + 128 * 3.1, 212 + hy * k, Math.min(1, u * 1.6)), 1, k); const r = Math.max(0, Math.sin(t / 4)); g.globalAlpha = .25 + u * .5; disc(400, 212, (10 + r * 8) * (1 + e * 6), 'rgba(255,60,40,.5)'); g.globalAlpha = 1;
    cineText('…', 400, 420, 34, '#e8eaf0', clamp((t - 6) / 8, 0, 1) * clamp((CUT.push - t) / 8, 0, 1)); if (t > CUT.push - 6) { g.fillStyle = `rgba(60,6,10,${(t - CUT.push + 6) / 6})`; g.fillRect(0, 0, W, H); }
  } else if (t < CUT.heart) heartScene(t); else if (t < CUT.crack) skinScene(t); else if (t < CUT.glass) glassScene(t); else if (t < CUT.floor) floorScene(t); else igniteScene(Math.min(t, CUT.ignite));
  if (t > CUT.ignite) { g.fillStyle = `rgba(255,246,220,${clamp((t - CUT.ignite) / (CUT.wear - CUT.ignite - 2), 0, 1)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  g.setTransform(1, 0, 0, 1, 0, 0); bars(1); g.restore();
}
