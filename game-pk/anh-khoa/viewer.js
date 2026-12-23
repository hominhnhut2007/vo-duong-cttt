// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của Anh Khoa. Dạng 1 tay cầm đá, năng lực chèn sóng/nhiễu; dạng 2 God (tóc dựng, mắt sáng xanh, cầm gạch, nhanh gấp 1,5).
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];
let DREAM = 'hero'; // giấc mơ đang nhập: 'hero' | 'adam'
const vform = a => a.form === 1 ? 1 : 2; // dạng vẽ trong rig
const ghostTint = a => a.form === 1 ? 'rgb(177,76,255)' : 'rgb(255,214,90)'; const _gt0 = a => 'rgb(110,170,255)';

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 2 ? GOD : IDLE; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    if (this.form === 2) { const to = /^(down|launch|lose)$/.test(this.an) ? .25 : this.an === 'hit' ? .55 : this.an === 'idle' ? 1 : .85; this.auraK = (this.auraK || 0) + (to - (this.auraK || 0)) * .1; } // độ mạnh hào quang đổi từ từ
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut && cut.t < CUT.wear && this.form === 1) { this.pose = cutPose(cut.t); return; } // cảnh biến hình tự điều khiển dáng
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; this.pose = this.t < 8 ? mix(this.pose, q, .35) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i]; this.ft++;
    this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (a.air) this.pose.air = true;
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const s = pixelBody(this.pose, vform(this), tint), F = FULL[vform(this)];
    const two = vform(this) === 2, still = !two && this.an === 'idle' && alpha === undefined && !cut && !(window.MOTION && MOTION.busy(this)); // dạng 2 vẽ bằng khung xương ở mọi động tác, không đổi qua lại với ảnh dán
    if (still && F && F[0].complete && F[0].naturalWidth) { // đứng yên: dán nguyên ảnh mẫu, đúng từng pixel; dạng 2 hào quang tách riêng, chập chờn bốc lên
      const im = fullImg(vform(this)), X = Math.round(this.x + jx), Y = Math.round(GY - this.alt);
      fcv.width = im.width; fcv.height = im.height; fcx.imageSmoothingEnabled = false; fcx.drawImage(im, 0, 0);
      if (tint) { fcx.globalCompositeOperation = 'source-atop'; fcx.fillStyle = tint; fcx.fillRect(0, 0, im.width, im.height); fcx.globalCompositeOperation = 'source-over'; }
      const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save(); g.globalAlpha = al; g.translate(X, Y); g.scale(this.face, 1); if (window.MOTION) MOTION.paste(g, fcv, -F[1], -F[2], this); else g.drawImage(fcv, -F[1], -F[2]); g.restore(); g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return;
    }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    if (two && alpha === undefined) { // hào quang mạnh yếu đổi từ từ theo động tác
      const px = Math.round(this.x + (this.pose.x || 0) * SPRK * this.face), py = Math.round(GY - this.alt); g.globalAlpha = al; flameAura(this, off, px, py, this.auraK || 0); g.globalAlpha = 1;
      this.auraP = [px, py]; }
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); STYLE.draw(g, off); if (two && alpha === undefined) auraSparks(this, ...this.auraP, (this.auraK || 0) * al); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

const fcv = document.createElement('canvas'), fcx = fcv.getContext('2d');

// hào quang dạng 2: mô phỏng lửa thật trên lưới ô 2 px. Mỗi nhịp: mép bóng người (đúng khung đang vẽ) nhả nhiệt, nhiệt bốc lên, lượn theo gió, nguội dần rồi tắt.
// Nhờ có trớn nên đứng, chạy, đánh, nhảy đều liền một ngọn lửa; người lướt đi thì lửa trễ lại phía sau, không giật theo khung.
const FW = 150, FH = 150, FC = 2, FYB = 14, scv = document.createElement('canvas'); scv.width = FW; scv.height = FH; // FYB: số ô dưới gót chân
const scx = scv.getContext('2d', { willReadFrequently: true }), FIM = scx.createImageData(FW, FH), FPX = new Uint32Array(FIM.data.buffer);
const FCOL = [[.84, 255, 246, 190, 250], [.68, 255, 222, 104, 240], [.5, 255, 186, 48, 222], [.33, 238, 126, 34, 184], [.18, 186, 74, 40, 128], [.07, 112, 52, 78, 70]]; // từ lõi ra ngọn
const FLUT = new Uint32Array(256).map((_, i) => { const h = i / 255, k = FCOL.findIndex(c => h >= c[0]); if (k < 0) return 0; const a = FCOL[k], b = FCOL[k - 1], u = b ? (h - a[0]) / (b[0] - a[0]) : 0, m = n => b ? lerp(a[n], b[n], Math.round(u * 2) / 2) : a[n]; return (m(4) | 0) << 24 | (m(3) | 0) << 16 | (m(2) | 0) << 8 | (m(1) | 0); });
const FSN = new Float32Array(1024).map((_, i) => Math.sin(i / 1024 * 6.28318)), fsin = v => FSN[(v * 162.975 | 0) & 1023]; // bảng sin tra sẵn, cộng lệch dương trước khi gọi
function flameStep(F, S, dx, dy, k) { // một nhịp lửa: lấy nhiệt từ ô bên dưới (trớn + gió), nguội dần
  const { h, n } = F, t = T % 100000, rise = 1.5 + .6 * k, cool = .021 + (1 - k) * .03 + Math.min(.03, Math.abs(dx) * .007), // chạy nhanh thì đuôi lửa ngắn lại
    keep = .957;
  for (let y = 1; y < FH - 3; y++) { const wind = fsin(y * .105 + t * .16) * .62 + fsin(y * .043 + t * .09 + 40) * .5, bend = fsin(y * .07 + t * .05) * 2.4 + 20;
    for (let x = 1; x < FW - 2; x++) { const i = y * FW + x, tg_ = fsin(x * .31 + bend + t * .06); let v = 0, sx = x + dx + wind - (FW / 2 - x) * .009, sy = y + dy + rise * (1 + tg_ * .34);
      if (sx >= 0 && sy >= 0 && sx < FW - 1 && sy < FH - 1) { const x0 = sx | 0, y0 = sy | 0, j = y0 * FW + x0, a = h[j], b = h[j + 1], c = h[j + FW], d = h[j + FW + 1]; if (a + b + c + d > .02) { const u = sx - x0, w = sy - y0; v = ((a + (b - a) * u) * (1 - w) + (c + (d - c) * u) * w) * keep - cool * (1.1 - tg_ * .85); } }
      if (S[i * 4 + 3] > 100) { const m = (.72 + .2 * fsin(x * .29 + y * .11 + t * .13)) * (.6 + .4 * k); if (m > v) v = m; } n[i] = v > 0 ? v : 0; } }
  F.h = n; F.n = h;
}
function flameAura(a, src, X, Y, k) { // k: độ mạnh 0..1
  if (k < .02) return; const F = a.fire || (a.fire = { h: new Float32Array(FW * FH), n: new Float32Array(FW * FH), X, Y, T: -99, cv: null }), ox = X - FW, oy = Y - (FH - FYB) * FC; // góc trái trên của lưới trong sân
  if (F.T !== T) { const gap = T - F.T; if (gap > 40 || gap < 0 || Math.abs(X - F.X) > 160) F.h.fill(0);
    if (!F.S || gap !== 1 || T % 2) { scx.globalCompositeOperation = 'copy'; scx.imageSmoothingEnabled = false; scx.drawImage(src, ox, oy, FW * FC, FH * FC, 0, 0, FW, FH); F.S = scx.getImageData(0, 0, FW, FH).data; } // đọc bóng người cách nhịp cho nhẹ máy
    flameStep(F, F.S, (X - F.X) / FC, (Y - F.Y) / FC, k); F.X = X; F.Y = Y; F.T = T;
    if (!F.cv) { F.cv = document.createElement('canvas'); F.cv.width = FW; F.cv.height = FH; F.cx = F.cv.getContext('2d'); } const h = F.h; for (let i = 0; i < h.length; i++) FPX[i] = FLUT[Math.min(255, h[i] * 255 | 0)]; F.cx.putImageData(FIM, 0, 0); }
  const sm = g.imageSmoothingEnabled, A0 = g.globalAlpha; g.imageSmoothingEnabled = false; g.globalAlpha = A0 * Math.min(1, .3 + k * .62); g.drawImage(F.cv, ox, oy, FW * FC, FH * FC);
  acx.globalCompositeOperation = 'copy'; acx.drawImage(src, X - AW / 2, Y - AH + 30, AW, AH, 0, 0, AW, AH); acx.globalCompositeOperation = 'source-in'; acx.fillStyle = '#fff4b8'; acx.fillRect(0, 0, AW, AH); g.globalAlpha = A0 * (.3 + .6 * k); for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [2, 0], [-2, 0], [0, -2]]) g.drawImage(acv, X - AW / 2 + dx, Y - AH + 30 + dy); // viền sáng ôm sát người, không nhấp nháy
  g.globalAlpha = A0; g.imageSmoothingEnabled = sm;
}
const AW = 300, AH = 280, acv = document.createElement('canvas'); acv.width = AW; acv.height = AH; const acx = acv.getContext('2d');
function auraSparks(a, X, Y, k) { // tàn lửa bay lên theo đường lượn và tia sét chạy quanh người: mỗi tia sống 12 nhịp, vẽ dần rồi tắt dần
  if (k < .3) return; const A0 = g.globalAlpha;
  for (let i = 0; i < 14; i++) { const life = 58 + hash(i) * 34, n = (T + hash(i * 3.3) * life) / life, q = n % 1, s = Math.floor(n) * 7.1 + i, x = X + (hash(s) - .5) * 70 + Math.sin(q * 7 + i) * 9 * q, y = Y - 8 - hash(s + 1) * 60 - (q * (2 - q)) * 118, z = q < .5 ? 3 : 2; g.globalAlpha = A0 * k * Math.min(1, q * 8) * (1 - q); g.fillStyle = q < .3 ? '#fffbe0' : q < .65 ? '#ffd95a' : '#f0963a'; g.fillRect(Math.round(x), Math.round(y), z, z); }
  for (let j = 0; j < 2; j++) { const P = 46 + j * 19, n = Math.floor((T + j * 23) / P), u = ((T + j * 23) % P) / 12; if (u >= 1) continue; const s = n * 3.7 + j * 11, side = hash(s) < .5 ? -1 : 1, pts = []; for (let i = 0; i <= 9; i++) { const v = i / 9, an = side * (.75 + v * 1.7); pts.push([X + Math.sin(an) * (40 + hash(s + i) * 14), Y - 118 + v * 104 + (hash(s + i * 5) - .5) * 9]); } const e = Math.min(1, u * 2.2) * 9, al = u < .5 ? 1 : 2 - u * 2; g.globalAlpha = A0 * k * al; for (const [w, c] of [[4, '#f0a030'], [2, '#fffbe0']]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i <= e; i++) g.lineTo(...pts[i]); g.stroke(); } }
  g.globalAlpha = A0;
}
let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 140, 2: 160 };
function reset(form = 1) { theme(form); ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });
const foeOf = a => a === dm ? me : dm;
const pop = (t, life) => clamp(Math.min(t / 6, (life - t) / 6), 0, 1);

function sparks(x, y, c = '#dff6ff', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// trúng đòn ở trang xem (sân đấu thay bằng trọng tài chung)
function hurt(a, spec, tag) {
  let [dmg, range, kb, kind, all] = spec;
  const A = a === dm ? dm : me, v = A === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over || ult && tag !== 'ult') return;
  const soft = kind === 'soft'; if (soft) kind = 0;
  if (v.an === 'down' && !kind && !all) return;
  if (v.an === 'dash' || (v === me && cut) || (v.pose.al ?? 1) < .05 || v.brk > 0) return;
  A.landed = 1;
  const block = v.an === 'guard' && v.face === -a.face;
  if (A === me && !ult) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; dmg *= me.ult; }
  if (v.form === 2) dmg *= .85;
  if (block) dmg *= .15; dmg = Math.round(dmg);
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 136 - t * .7, kind ? 3 : 2));
  if (block) { punch(.03, 8, v.x, GY - 80); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 80, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if (kind === 'stun') { v.play('stun'); kind = 0; } else if (!soft || FREE.includes(v.an)) v.play(kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}

/* ---------- biến hình: chỉ cần đủ 3 vạch năng lượng ---------- */
function gainAp(a) { a.ap = clamp(a.en / 3, 0, 100); } // thanh phụ dạng 1 chỉ báo tiến độ tới 3 vạch
function route(a = me) { // đường đang mở
  if (a.form !== 1) return null;
  if (a.en >= 300) return { id: 'en', cost: 300 };
  return null;
}
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#0a0b0e'], [0, me && me.form === 2 ? '#fff0b0' : '#bfe8ff']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- hình hiệu ứng ---------- */
const fwd = (f, a) => f > 0 ? a : Math.PI - a; // lật góc theo hướng mặt
function burstFx(x, y, r) { blast(x, y, r, PNOW(), { air: y < GY - 60 }); }
function streaks(a) { const x = a.x, f = a.face; add(9, t => { g.globalAlpha = .7; for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 14 - i * 16, x - f * (110 + i * 13), GY - a.alt - 14 - i * 16, Math.max(.6, 3 - t / 3), i % 2 ? WIND : WHITE); g.globalAlpha = 1; }); }
function bubble(a, text, col = '#eaf8ff') { const x = a.x + 30 * a.face, y = GY - 140; add(60, t => { const al = pop(t, 60); g.globalAlpha = al; g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(text).width + 20; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - 22, w + 4, 30); g.fillStyle = col; g.fillRect(x - w / 2, y - 20, w, 26); g.fillStyle = OUT; g.textAlign = 'center'; g.fillText(text, x, y - 1); g.textAlign = 'left'; g.globalAlpha = 1; }); }
const handAt = a => { const h = a.pose.hand || [30, -110]; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
// dư ảnh đứng lại tại chỗ rồi mờ dần
function afterImage(a, life = 24, tint) { const x = a.x, pose = { ...a.pose }, face = a.face, form = a.form; tint = tint || ghostTint({ form });
  add(life, t => { const keep = [a.x, a.pose, a.face, a.form]; a.x = x; a.pose = pose; a.face = face; a.form = form; a.draw(tint, .55 * (1 - t / life)); [a.x, a.pose, a.face, a.form] = keep; }); }


// tiếng tạo bằng code: thụp trầm cho đòn, xèo xèo cho sét, ù ù cho lửa
let ac = null, noise = null, lastSfx = 0;
function audioCtx() { const AC = window.AudioContext; if (!AC || window.DBG_HOLD) return null; ac = ac || new AC(); if (ac.state !== 'running') { ac.resume(); return null; } if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; }
function env(node, t, v, l) { const g_ = ac.createGain(); g_.gain.setValueAtTime(v, t); g_.gain.exponentialRampToValueAtTime(.001, t + l); node.connect(g_); g_.connect(ac.destination); }
function thud(power) {
  if (performance.now() - lastSfx < 55 || !audioCtx()) return; lastSfx = performance.now();
  const t = ac.currentTime, len = .09 + power * .3, vol = .18 + power * .34;
  const n = ac.createBufferSource(); n.buffer = noise; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(180, t + len); n.connect(lp); env(lp, t, vol, len); n.start(t); n.stop(t + len);
  const o = ac.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(32, t + len); env(o, t, vol * 1.3, len); o.start(t); o.stop(t + len);
}
function whoosh() { if (!audioCtx()) return; const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noise; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(2400, t + .18); n.connect(bp); env(bp, t, .35, .2); n.start(t); n.stop(t + .2); }
function zapSfx() { if (!audioCtx()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(220, t + .12); env(o, t, .08, .14); o.start(t); o.stop(t + .15); }
function hum() { if (!audioCtx()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70 + Math.random() * 10, t); env(o, t, .09, .1); o.start(t); o.stop(t + .11); }
// cú va chạm: đường chém chữ thập, vòng sóng
function power(x, y, dmg) { const big = BIG.includes(me.an) || ult; thud(clamp(dmg / 110, .1, big ? 1 : .7)); shake = Math.max(shake, clamp(dmg / (big ? 4 : 7), 3, big ? 22 : 9) | 0); punch(clamp(dmg / 900, .02, big ? .14 : .07), big ? 16 : 9, x, y); } // hình va chạm do impact() và luc.js vẽ
// địch bị quăng: trọng lực, nảy đất, dội tường
function fling(tg, vx, vy, { bounces = 2 } = {}) {
  let alt = tg.alt || 1, n = 0, walls = 0, done = false; const id = tg.flingId = (tg.flingId || 0) + 1;
  add(120, () => { }, () => {
    if (done || tg.flingId !== id || tg.hp === undefined) return; vy -= .62; alt += vy; let x = tg.x + vx;
    if ((x <= 72 && vx < 0) || (x >= W - 72 && vx > 0)) { x = clamp(x, 72, W - 72); if (Math.abs(vx) > 4 && !walls++) { shake = 14; thud(.7); burstFx(x, GY - 60 - alt, 90, me.form === 2); crack(x, false); } vx *= -.4; }
    if (alt <= 0) { alt = 0; if (++n > bounces || Math.abs(vy) < 3) done = true; else { shake = Math.max(shake, 10 - n * 4); thud(.4 / n); dust(x, GY, 10, 0, 10); vy = -vy * .45; vx *= .6; } }
    tg.x = x; tg.alt = alt;
  });
}

/* ---------- sự kiện của chiêu ---------- */
function strike(a, spec, tag = 'j') { const tg = foeOf(a), hp = tg.hp; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 74 - (tg.alt || 0), hard ? spec[0] : 10, a.form); return hard; }
const marksOf = a => (T - (a.markAt || -1e9) < 480 ? a.marks || 0 : 0); // dấu rubik bám trên địch, hết hạn sau 8 giây
const chest = tg => [tg.x, GY - 76 - (tg.alt || 0)];
const ghostAt = (a, x) => ({ x, face: a.face, form: a.form, alt: 0 }); // "người đánh" thay mặt cho sóng, cột lửa
function fire(a, e) {
  const tg = foeOf(a), f = a.face, two = a.form === 2;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) strike(a, e.hit, 'j');
  if (e.streak) streaks(a);
  // gió xung kích nhỏ ở nắm tay, cẳng chân
  if (e.gust) { const n = e.gust; add(12, t => { const [x, y] = handAt(a), k = t / 12; g.globalAlpha = 1 - k; for (let i = 0; i <= n; i++) windArc(x + f * (4 + t * 2.4), y, 8 + i * 7 + t * 2, fwd(f, -1.1), fwd(f, 1.1), Math.max(1, 3 - i * .5), i % 2 ? WHITE : WIND, .8); g.globalAlpha = 1; }); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 20 - i * 18, x - f * (54 - t * 5), GY - a.alt - 20 - i * 18, 2, i % 2 ? 'rgba(143,216,255,.85)' : 'rgba(234,248,255,.85)'); } });
  if (e.charge) { const n = e.charge, P = two ? FXP.god : FXP.gl; add(n, t => { const [x, y] = a.pose.shout ? [a.x + 20 * f, GY - a.alt - 100] : handAt(a), k = t / n; lowres(q => { for (let i = 0; i < 16; i++) { const v = (k * 1.6 + hash(i)) % 1, r = 120 * (1 - v), n_ = i * .393 + v * 1.4, z = 3 + v * 7; q.fillStyle = P[i % 3 + 1]; q.fillRect(x + Math.cos(n_) * r - z / 2, y + Math.sin(n_) * r - z / 2, z, z); } for (const [c, m] of [[P[3], 1], [P[2], .7], [P[0], .4]]) poly(q, blob(x, y, (8 + k * 22) * m, .4, t >> 1, 14), c); }); }); whoosh(); }
  // Trực Quyền Xung Kích: luồng xung kích xanh trắng kèm tia lửa vàng, đẩy lùi
  if (e.shock) { const [x, y] = handAt(a); whoosh();
    add(16, t => { const k = ease(t / 16); g.globalAlpha = 1 - k; for (let i = 0; i < 3; i++) crescent(x + f * (20 + t * 7 + i * 16), y, 18 + i * 8 + t * 1.5, fwd(f, 0), 7, i % 2 ? WHITE : WIND, 'rgba(58,168,240,.5)'); g.globalAlpha = 1; });
    embers(x + 20 * f, y, 12, f);
    if (strike(a, [e.shock[0], 200, 16, 0], 'burst')) { tg.slide = 9 * f; burstFx(x + 40 * f, y, 60); } }
  // Đạp Chấn: vòng sóng xung kích dưới đất, phá thế đỡ
  if (e.stomp) { const sx = a.x + 34 * f; thud(.8); shake = Math.max(shake, 12); crack(sx, false, WIND); dust(sx, GY, 12, 0, 9);
    add(20, t => { const k = ease(t / 20); g.globalAlpha = 1 - k; ring(sx, GY - 4, 20 + 120 * k, Math.max(1, 8 - t / 3), WIND); windArc(sx, GY - 4, 14 + 90 * k, Math.PI, 0, 3, WHITE, .4); g.globalAlpha = 1; }, null, 1);
    const broke = tg.an === 'guard' && Math.abs(tg.x - a.x) < 175;
    if (broke) { tg.play('hit'); bubble(a, 'PHÁ THỦ!'); sparks(tg.x, GY - 80, WHITE, 14); }
    strike(a, [44, 175, 6, broke ? 'stun' : 'down', 1], 'burst'); }
  // Thượng Quyền: móc lên, hất tung địch
  if (e.upper) { const [x, y] = handAt(a); add(12, t => { g.globalAlpha = 1 - t / 12; for (let i = 0; i < 3; i++) line(x - f * i * 8, y + 30 + t * 2, x - f * i * 8, y - 40 - t * 4, 3 - i * .6, i % 2 ? WHITE : WIND); g.globalAlpha = 1; });
    if (strike(a, [e.upper[0], 160, 2, 'launch'], 'j')) fling(tg, 2.5 * f, 12.5, { bounces: 1 }); }
  // Phá Không Kích: sóng xung kích ngắn bay thẳng
  if (e.wave) { const s = e.wave, [x0, y0] = handAt(a); let x = x0 + 14 * f, done = false; const y = y0; whoosh();
    add(60, t => { if (done) return; const al = clamp(1 - Math.abs(x - x0) / s.reach, .2, 1); g.globalAlpha = al; if (a.form === 2) (DREAM === 'adam' ? apple : earth)(x, y, 12); else for (let i = 0; i < 3; i++) crescent(x - f * i * 10, y, 22 - i * 4, fwd(f, 0), 7, i ? WIND : WHITE, 'rgba(58,168,240,.45)'); for (let i = 1; i < 5; i++) line(x - f * (i * 14), y - 12 + i * 6, x - f * (i * 14 + 26), y - 12 + i * 6, 2, 'rgba(234,248,255,.6)'); g.globalAlpha = 1; },
      t => { if (done) return; x += s.sp * f; const v = tg;
        if (Math.abs(v.x - x) < 34 && (v.alt || 0) < 100 && v.an !== 'dash' && v.hp > 0) { done = true; strike(ghostAt(a, x - 40 * f), [s.dmg, 120, s.kb, 0], 'shot'); burstFx(x, y, 46); }
        if (Math.abs(x - x0) > s.reach || x < -40 || x > W + 40) done = true; }); }
  // Ảnh Bộ Liên Kích: dư ảnh ở lại, chớp ra sau lưng
  if (e.behind) { afterImage(a, 30); const from = a.x, side = tg.x + e.behind * f > W - 70 || tg.x + e.behind * f < 70 ? -1 : 1; a.x = clamp(tg.x + e.behind * f * side, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; const to = a.x;
    add(12, t => { for (let i = 0; i < 3; i++) line(from, GY - 30 - i * 24, to, GY - 30 - i * 24, Math.max(.5, 4 - t / 3), 'rgba(143,216,255,.55)'); }); whoosh(); }
  // Hấp Dẫn Xung Kích: dậm chân tạo lực hút kéo địch lại gần
  if (e.pull) { const px = a.x; thud(.5); dust(px, GY, 8, 0, 7);
    add(16, t => { const k = t / 16; g.globalAlpha = 1 - k * .6; for (let i = 0; i < 3; i++) ring(px + 40 * f, GY - 60, (1 - k) * (130 - i * 30) + 10, 2, i % 2 ? WHITE : WIND); g.globalAlpha = 1; },
      t => { if (t > 12) return; const d = (tg.x - a.x) * f, to = a.x + 74 * f; if (d > 60 && d < 300 && (tg.alt || 0) < 80 && !['down', 'dash'].includes(tg.an) && tg.hp > 0) tg.x = clamp(lerp(tg.x, to, .3), 70, W - 70); }); }
  // Break Impact / Crimson Shatter: lướt tốc độ dư ảnh tới sát địch
  if (e.rush || e.rush2) { const reach = e.rush || e.rush2, from = a.x, d = (tg.x - a.x) * f, to = d > 0 && d < reach + 60 ? tg.x - 78 * f : a.x + reach * f;
    for (let i = 1; i <= 3; i++) { const keep = a.x; a.x = lerp(from, to, i / 4); afterImage(a, 14 + i * 3); a.x = keep; }
    a.x = clamp(to, 70, W - 70); whoosh(); streaks(a); dust(from, GY, 6, -f, 6);
    if (e.rush2) { const x = from; add(16, t => { const k = t / 16; g.globalAlpha = 1 - k; for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? RED : '#ffe0d8'; g.lineWidth = 3; g.beginPath(); g.ellipse(lerp(x, a.x, .3 + i * .3), GY - 60, 10 + k * 20, 50 + k * 30, 0, 0, 6.283); g.stroke(); } bolt(x, GY - 60, a.x, GY - 70, t, 2, RED); g.globalAlpha = 1; }); } }
  // liên hoàn đấm; nhát cuối nổ xung kích lớn hất văng
  if (e.jab) { const [dmg, last] = e.jab, y = GY - 70 - rnd(0, 40), gap = (tg.x - a.x) * a.face;
    if (gap > 120 && gap < 300) a.x = clamp(tg.x - 96 * a.face, 70, W - 70);
    add(7, t => { line(a.x + 30 * a.face, y, a.x + 100 * a.face, y, Math.max(1, 7 - t), 'rgba(143,216,255,.85)'); windArc(a.x + 96 * a.face, y, 6 + t * 2, fwd(a.face, -1), fwd(a.face, 1), 2, WHITE); });
    if (last) { const [x, yy] = handAt(a); burstFx(x + 30 * f, yy, 120); embers(x + 30 * f, yy, 16, f); flash = 6; crack(tg.x, true, WIND); }
    if (strike(a, [dmg, 180, last ? 12 : 0, last ? 'launch' : 0, 1], 'flurry')) { if (last) fling(tg, 14 * f, 9); else tg.x = clamp(a.x + 96 * a.face, 70, W - 70); } }
  /* ----- Anh Khoa: nhiễu sóng pixel, đá, xe lửa, God ----- */
  // mảnh pixel tím xanh hồng toé ra ở nắm tay / bàn chân
  if (e.px) { const [x, y] = handAt(a); pxBurst(x + 12 * f, y, 6 * e.px, two); }
  // nhiễu hình: người giật lệch thành từng lát màu
  if (e.glitch) glitchFx(a, e.glitch * 3);
  // Ném Đá Hai Tay: đá bay thẳng, viên thứ hai làm ngã (dạng 2 đá to hơn, nặng hơn)
  if (e.rocks) { const [lv, last] = e.rocks, [x0, y0] = handAt(a); let x = x0 + 10 * f, y = y0 - 6, vy = -2.2, done = false, rot = 0; whoosh();
    add(70, () => { if (done) return; at(x, y, rot, () => { g.scale(lv > 1 ? 1.1 : .75, lv > 1 ? 1.1 : .75); part('rock', 0, 0); }); g.globalAlpha = .5; pxTrail(x - 14 * f, y, f, two); g.globalAlpha = 1; },
      () => { if (done) return; x += (lv > 1 ? 15 : 13) * f; vy += .16; y += vy; rot += .4 * f;
        if (Math.abs(tg.x - x) < 36 && Math.abs(GY - 80 - (tg.alt || 0) - y) < 70 && tg.hp > 0 && tg.an !== 'dash') { done = true; thud(.5); debris(x, y, 6, '#8a8478'); pxBurst(x, y, 10, two);
          if (strike(ghostAt(a, x - 40 * f), [last ? (lv > 1 ? 46 : 38) : (lv > 1 ? 34 : 28), 120, last ? 8 : 3, last ? 'down' : 0], 'shot') && last) fling(tg, 6 * f, 6, { bounces: 1 }); }
        else if (Math.abs(x - x0) > 620 || y > GY) { done = true; if (y > GY - 4) { dust(x, GY, 5, 0, 5); debris(x, GY - 6, 4, '#8a8478'); } } }); }
  // Chèn Nhiễu: hòn đá vỡ thành mảnh pixel bắn hình quạt; mảnh thứ 4 trúng thì choáng
  if (e.shards) { const [n, lv] = e.shards, [x0, y0] = handAt(a); let hits = 0; whoosh(); zapSfx();
    const ps = Array.from({ length: n }, (_, i) => ({ x: x0 + 10 * f, y: y0, vx: (10 + (i % 3) * 1.5) * f, vy: (i - (n - 1) / 2) * .55, s: 5 + (i % 3) * 2, c: i, done: false }));
    add(60, () => { for (const q of ps) if (!q.done) { g.fillStyle = PXC[(q.c + T) % PXC.length]; g.fillRect(q.x - q.s / 2 | 0, q.y - q.s / 2 | 0, q.s, q.s); g.globalAlpha = .45; g.fillRect(q.x - f * q.s * 2 | 0, q.y - 1 | 0, q.s, 2); g.globalAlpha = 1; } },
      () => { for (const q of ps) { if (q.done) continue; q.x += q.vx; q.y += q.vy;
        if (Math.abs(tg.x - q.x) < 30 && Math.abs(GY - 76 - (tg.alt || 0) - q.y) < 60 && tg.hp > 0 && tg.an !== 'dash') { q.done = true; hits++; pxBurst(q.x, q.y, 4, two); strike(ghostAt(a, q.x - 40 * f), hits === 4 ? [14 + lv * 6, 120, 2, 'stun'] : [7 + lv * 3, 120, 0, 'soft'], 'shot'); }
        else if (Math.abs(q.x - x0) > 520) q.done = true; } }); }
  // Đập Đá Từ Trên / Thần Giáng: nện xuống đất, vòng xung kích và nứt sàn
  if (e.slam) { const lv = e.slam, sx = a.x + 30 * f; thud(.9); shake = Math.max(shake, 12 + lv * 4); crack(sx, lv > 1, lv > 1 ? GOLD : SKY); dust(sx, GY, 12, 0, 9); debris(sx, GY - 6, 8, '#8a8478'); pxBurst(sx, GY - 10, 14, two);
    add(18, t => { const k = ease(t / 18); lowres(q => { q.strokeStyle = two ? GOLD : WIND; q.lineWidth = 9 * (1 - k) + 1; q.beginPath(); q.ellipse(sx, GY + 1, 20 + (90 + lv * 34) * k, 4 + 12 * k, 0, 0, 6.284); q.stroke(); }); }, null, 1);
    strike(a, [40 + lv * 14, 160 + lv * 30, 8, 'down', 1], 'burst'); }
  // miễn choáng lúc gọi chiêu
  if (e.armor) a.brk = e.armor;
  for (const k in KIT) if (e[k]) KIT[k](a, e); // chiêu lớn: luc.js
  if (e.ultStart) startUlt(a, e.ultStart);
}

/* ---------- hình hiệu ứng riêng của Anh Khoa ---------- */
const PXC = ['#b14cff', '#38e8ff', '#ff4fd8', '#ffffff', '#ffd34d'];
function pxBurst(x, y, n, god) { const p = Array.from({ length: n }, (_, i) => [rnd(0, 6.28), rnd(2, 6), rnd(3, 7) | 0, i]);
  add(16, t => { g.globalAlpha = 1 - t / 16; for (const [an, sp, s, i] of p) { g.fillStyle = god ? (i % 2 ? '#ffd24a' : '#fff6c0') : PXC[i % PXC.length]; g.fillRect(x + Math.cos(an) * sp * t - s / 2 | 0, y + Math.sin(an) * sp * t - s / 2 | 0, s, s); } g.globalAlpha = 1; }); }
function pxTrail(x, y, f, god) { for (let i = 0; i < 4; i++) { g.fillStyle = god ? GOLD : PXC[(i + T) % 3]; g.fillRect(x - f * i * 9 | 0, y - 3 + (i % 2) * 5 | 0, 6, 4); } }
// nhiễu hình: lát màu lệch ngang quanh người
function glitchFx(a, life) { const x = a.x, y = GY - a.alt;
  add(life, t => { g.globalAlpha = .75 * (1 - t / life); for (let i = 0; i < 7; i++) { const yy = y - 10 - ((i * 23 + t * 7) % 130), w = 20 + ((i * 37 + t * 11) % 50), dx = Math.sin(i * 3 + t) * 22; g.fillStyle = a.form === 2 ? (i % 2 ? GOLD : '#ffffff') : PXC[(i + t) % 3]; g.fillRect(x + dx - w / 2 | 0, yy | 0, w, 3 + (i % 3) * 2); } g.globalAlpha = 1; }); }
// phân thân vàng đánh một nhát rồi tan
function cloneHit(a, x, face, pose, lift) { const P = { ...a.base(), ...pose }, al = 22;
  add(al, t => { const keep = [a.x, a.pose, a.face, a.alt]; a.x = x; a.pose = P; a.face = face; a.alt = Math.max(0, lift - 40); a.draw('rgba(255,214,90,.55)', .85 * (1 - t / al)); [a.x, a.pose, a.face, a.alt] = keep; }); }
/* ---------- cảnh biến hình: tụ lực, kính vỡ, tóc dựng ngược, mắt sáng xanh, cột sáng vàng, thành God ---------- */
const CUT = { hair: 44, glow: 96, burst: 140, wear: 150, end: 210 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? 20 : 0, hair: [] }; seenCut = true; fx = []; buf = null;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Thành God';
}
function goForm2() { me.form = 2; me.ap = 0; theme(2); me.pose = { ...GOD }; me.play('idle'); }
const KNEEL = { ...IDLE, torso: 26, head: 12, aF: 40, fF: 80, aB: 30, fB: 70, tL: -50, kL: -80, tR: 70, kR: -10, rock: 0, y: 6 };
function cutPose(t) {
  if (t < CUT.hair) return { ...KNEEL, y: 6 + Math.sin(t / 3) * 1.5 };
  if (t < CUT.burst) { const u = ease(clamp((t - CUT.hair) / 30, 0, 1)); return { ...IDLE, torso: lerp(26, -8, u), head: lerp(12, -14, u), aF: lerp(40, 120, u), fF: lerp(80, 130, u), aB: lerp(30, 120, u), fB: lerp(70, 130, u), tL: -30, kL: -4, tR: 34, kR: 22, rock: 0, spiky: t >= CUT.hair + 20 ? 1 : 0, glow: t >= CUT.glow && t < CUT.hair + 20 ? 1 : 0, shout: t >= CUT.glow, y: -Math.min(12, (t - CUT.hair) * .2) }; }
  return { ...GOD, glow: 1 };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--;
  if (t < CUT.hair && t % 10 === 0) { hum(); shake = 3; }
  if (t >= CUT.hair && t < CUT.hair + 40 && t % 2 === 0) cut.hair.push({ x: me.x + rnd(-12, 16) * me.face, y: GY - me.alt - 140 + rnd(-4, 4), vx: rnd(-2.5, 2.5), vy: rnd(-4, -1), r: rnd(0, 6) });
  for (const h of cut.hair) { h.vy += .25; h.x += h.vx; h.y = Math.min(GY - 2, h.y + h.vy); h.r += .2; }
  if (t === CUT.hair + 20) { thud(.4); flash = 4; }
  if (t === CUT.glow) { thud(.6); flash = 6; shake = 8; zapSfx(); }
  if (t === CUT.burst) { flash = 14; shake = 18; thud(1); blast(me.x, GY - 70, 165, FXP.god, { up: 1 }); }
  if (t === CUT.wear) { goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Ta là God.', 90); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // cột sáng vàng sau lưng lúc tụ lực
  if (!cut) return; const t = cut.t, k = clamp((t - 10) / 30, 0, 1) * clamp((CUT.end - t) / 20, 0, 1), x = me.x;
  g.globalAlpha = .35 * k; g.fillStyle = '#ffd24a'; g.fillRect(x - 50 - Math.sin(t / 4) * 6, 0, 100 + Math.sin(t / 4) * 12, GY); g.globalAlpha = .55 * k; g.fillStyle = '#fff6c0'; g.fillRect(x - 18, 0, 36, GY); g.globalAlpha = 1;
  for (let i = 0; i < 10; i++) { const q = (t * 3 + i * 23) % 160; g.globalAlpha = k * (1 - q / 160); g.fillStyle = i % 2 ? '#ffd24a' : '#ffffff'; g.fillRect(x + Math.sin(i * 2.3) * 60 | 0, GY - q | 0, 4, 10); } g.globalAlpha = 1;
}
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cutDraw() {
  const t = cut.t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (const h of cut.hair) { at(h.x, h.y, h.r, () => { g.fillStyle = '#2a2a30'; g.fillRect(-3, -1, 6, 2); g.fillStyle = '#cfeeff'; g.fillRect(-2, -2, 3, 2); }); } // kính vỡ văng ra
  if (t >= CUT.glow && t < CUT.burst) { const [hx, hy] = [me.x + 6 * me.face, GY - me.alt - 98], k = clamp((t - CUT.glow) / 10, 0, 1); for (const dx of [-5, 6]) { g.globalAlpha = .8 * k; line(hx + dx * me.face, hy, hx + dx * me.face + me.face * 160 * k, hy - 20 * k, 3, '#9ff4ff'); } g.globalAlpha = 1; }
  bars(clamp(t / 16, 0, 1) * clamp((CUT.end - t) / 12, 0, 1));
  if (t > CUT.hair && t < CUT.burst) cineText(t < CUT.glow ? 'Kính… vỡ rồi.' : 'Tóc dựng, mắt sáng lên.', 400, 412, 22, '#fff6d0', clamp((t - CUT.hair) / 8, 0, 1));
  if (t >= CUT.wear) { const u = clamp((t - CUT.wear) / 12, 0, 1), o = clamp((CUT.end - t) / 12, 0, 1); cineText('GOD', 400, 200, 64, '#ffd24a', u * o); cineText('Anh Khoa · dạng 2', 400, 232, 16, '#ffffff', u * o); }
  g.restore();
}
/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đá phải → đá trái → móc vòng (xa: ném đá 2 tay)'], ['W+J', 'wj', 'Hất Đá Lên'], ['S+J', 'sj', 'Chèn Nhiễu'], ['K J', 'kj', 'Đập Đá Từ Trên'], ['U', 'u', 'Tát Gáy'], ['W+U', 'wu', 'Mưa Mảnh Pixel'], ['S+U', 'su', 'Quét Chân Nhiễu'],
  ['I', 'i', 'Hét Siêu Thanh (1 vạch)'], ['W+I', 'wi', 'Xe Lửa Ủi (1 vạch)'], ['I+U', 'qz', 'Khoá Màn Hình (3 vạch)'], ['S+I', 'tf', 'Biến God (3 vạch)'], ['L', 'dash', 'Lướt Nhiễu'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M2 = [['J', 'j', 'Thần cước liên hoàn (xa: thần ném đá)'], ['W+J', 'wj', 'Thần Thượng Cước'], ['S+J', 'sj', 'Nhiễu Thần'], ['K J', 'kj', 'Thần Giáng'], ['U', 'u', 'Xe Siêu To Ném Đá'], ['W+U', 'wu', 'Mưa Đá Trời'], ['S+U', 'su', 'Thần Bộ Xuyên Ảnh'],
  ['I', 'i', 'Ấn Thần (1 vạch)'], ['W+I', 'wi', 'Xe Lửa Ủi (1 vạch)'], ['S+I / I+U', 'si', 'Ngụy Quân Tử (3 vạch)'], ['L', 'dash', 'Thần Bộ'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M3 = M2;
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100, qz: 300 }, 2: { i: 100, wi: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || n === 'wj' || SP.includes(n) || ['i', 'si', 'wi', 'qz'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') { // J+K (hoặc S+I): bấm cùng lúc nên cho phép khi vừa bật nhảy hoặc vừa ra cú đấm đầu
    const justJ = me.an === 'j1' && me.t < 9, justK = me.an === 'jump' && me.t < 12;
    return free || justJ || justK || canCancel('i') ? transform() : undefined;
  }
  if (n === 'qz' && me.form === 2) n = 'si'; // I+U ở dạng 2 là Ngụy Quân Tử
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (me.an === 'wj' && me.form === 1 && me.landed && me.i >= 2 && me.alt > 20) return go('kj'); // nối combo trên không
    if (key.W && (free || canCancel('wj'))) n = 'wj';
    else { if (m) { if (+m[1] < 4) buf = 'j' + (+m[1] + 1); return; }
      if (free) { me.ult = 1; aim(); go(Math.abs(dm.x - me.x) > 250 ? 'jr' : 'j1'); } return; } // xa thì ném đá hai tay
  }
  if (!free && !canCancel(n)) return;
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= c;
  me.ult = !free && n === 'i' ? .8 : 1;
  if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; }
  if (n === 'kj') me.vy = 8.4;
  if (n === 'wj') me.vy = me.form === 1 ? 7.4 : 9.4;
  if (SP.includes(n) && !me.chain.includes(n)) me.chain.push(n);
  if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; }
  go(n);
}
function fill() { me.en = 300; gainAp(me); }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Anh Khoa' : 'Dạng 2: God';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => n === 'guard' ? 0 : k === 'K' ? (me.vy = 8.4, go('jump')) : act(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Thẳng dạng 2: God', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if (k === 'J') act(key.S ? 'sj' : 'j');
  if (k === 'U') act(key.I ? 'qz' : key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.U ? 'qz' : key.S ? (me.form === 1 ? 'tf' : 'si') : key.W ? 'wi' : 'i');
  if (k === 'K') { if (FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); } }
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { // dạng 1: đêm tím thành phố nhiễu sóng; dạng 2: trời vàng thần thánh
  STYLE.stage(bgc, { sky: ['#140f26', '#1d1636', '#2a1d48', '#3a2458', '#4a2c64', '#5a3470'], sun: [610, 110, 36, '#c8a0ff'], far: '#241a3e', near: '#160f28', win: ['#38e8ff', '#ff4fd8'], lit: .3, ground: ['#2a2238', '#b14cff', '#3a2c4c'], star: '#e8d8ff' });
  STYLE.stage(bgc2, { sky: ['#3a2408', '#5a3a10', '#8a5a18', '#b8842a', '#e0b048', '#f6d88a'], sun: [610, 100, 46, '#fff6d0'], far: '#5a3a14', near: '#3a240c', win: ['#fff0b0', '#c8902a'], lit: .2, ground: ['#4a3418', '#ffd24a', '#5a4020'], star: '#fff6d0' });
}
function auraBack(a) { // dạng 1: gió xanh trắng quanh chân. Dạng 2: sao vàng bay lên (hero) hoặc lá rơi (Adam)
  if (['down', 'lose'].includes(a.an) || cut) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  if (a.form === 1) { g.globalAlpha = .55; for (let i = 0; i < 3; i++) windArc(x, y - 10 - i * 18, 40 - i * 6, T / 9 + i * 2, T / 9 + i * 2 + 2.4, 2, i % 2 ? WHITE : WIND, .35); g.globalAlpha = 1; return; }
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } gainAp(me);
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Đủ 3 vạch! S+I biến God, I+U Khoá Màn Hình', 110); } if (!r) warned = '';
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 200;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; return; }
  stepPower(); if (me.brk > 0) me.brk--; if (me.hold > 0) me.hold--;
  if (cut) cutStep(); else {
    const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 2 ? 5.4 : 3.6), 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * (me.form === 2 ? 33 : 22), 70, W - 70);
    world();
  }
  if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; }
  if (dm.alt > 0 && !(me.hold > 0)) dm.alt = Math.max(0, dm.alt - 11);
  me.step(); dm.step();
  if (!bot && !over && dm.an === 'idle' && me.an === 'idle' && me.t > 25 && !cut && !fx.length) { // bóng tập tự về đúng khoảng cách
    const gap = GAP[me.form], to = me.x < 400 ? me.x + gap : me.x - gap; if (Math.abs(to - dm.x) > 4) dm.x += Math.sign(to - dm.x) * 4; dm.face = dm.x > me.x ? -1 : 1; me.face = -dm.face;
  }
  for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hud() {
  const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#1c2028'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); };
  bar(20, 16, 330, 14, me.hp / 1000, me.hp <= 350 ? '#e8563f' : '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1);
  for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? RED : (me.en >= 300 && T % 20 < 10 ? WHITE : SKY));
  if (me.form === 1) { g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#eaf8ff'; g.fillText(me.en >= 300 ? 'ĐỦ 3 VẠCH · S+I BIẾN GOD · I+U ULTI' : 'NĂNG LƯỢNG ' + Math.floor(me.en) + '/300', 20, 59); }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return;
  const e = $('p-en'), ok = me.en >= 300; e.classList.toggle('on', ok); const s = e.lastElementChild, txt = ok ? 'Bấm S+I' : `${Math.floor(me.en)}/300`; if (s.textContent !== txt) s.textContent = txt;
}
function render() {
  if (ult) return ultDraw();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(two ? bgc2 : bgc, 0, 0);
  if (dark) { g.fillStyle = two ? `rgba(6,8,18,${Math.min(.72, dark / 14)})` : `rgba(4,8,16,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 40) | 0, GY - 1, 80, 4); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); auraBack(me); if (!cut) ghosts(me); me.draw(); if (!cut) handWisps(me);
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 80 - q, 14 + q, 2, i % 2 ? RED : WIND); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = two ? `rgba(255,224,216,${Math.min(.75, (flash - 8) / 8)})` : `rgba(234,248,255,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });

