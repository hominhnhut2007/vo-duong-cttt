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
      const px = Math.round(this.x + jx + (this.pose.x || 0) * SPRK * this.face), py = Math.round(GY - this.alt); g.globalAlpha = al; flameAura(off, px, py, this.auraK || 0); g.globalAlpha = 1;
      this.auraP = [px, py]; }
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); STYLE.draw(g, off); if (two && alpha === undefined) auraSparks(this, ...this.auraP, (this.auraK || 0) * al); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

const fcv = document.createElement('canvas'), fcx = fcv.getContext('2d');

// hào quang dạng 2: dựng từ chính bóng người của khung đang vẽ, nên đứng, chạy, đánh, nhảy đều liền một ngọn lửa, không tắt bật theo động tác.
// Bốn lớp màu của ảnh mẫu (nâu tím, cam, vàng, trắng vàng), mép lửa nhấp nhô, luồng khí bốc lên, tia sét chạy dọc người.
const AW = 280, AH = 260, acv = document.createElement('canvas'); acv.width = AW; acv.height = AH; const acx = acv.getContext('2d');
const AURA_L = [['#6e4650', 11, .5], ['#b07a38', 8, .7], ['#f0c04a', 5, .9], ['#fff0a8', 2, 1]];
function flameAura(src, X, Y, k) { // k: độ mạnh 0..1
  if (k < .03) return;
  const ox = Math.round(X - AW / 2), oy = Math.round(Y - AH + 22), sm = g.imageSmoothingEnabled, A0 = g.globalAlpha; g.imageSmoothingEnabled = false;
  const paint = c => { acx.globalCompositeOperation = 'source-over'; acx.clearRect(0, 0, AW, AH); acx.drawImage(src, -ox, -oy); acx.globalCompositeOperation = 'source-in'; acx.fillStyle = c; acx.fillRect(0, 0, AW, AH); };
  const f = Math.floor(T / 3), beat = .86 + .1 * Math.sin(T / 9) + .04 * Math.sin(T / 3.7);
  for (const [c, r, a] of AURA_L) { paint(c); g.globalAlpha = A0 * a * k * beat;
    for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283, up = Math.max(0, -Math.sin(q)), w = r * (.72 + .28 * Math.sin(i * 2.3 + T / 7) + .18 * hash(i * 7 + f)) * (.55 + .45 * k); g.drawImage(acv, ox + Math.round(Math.cos(q) * w), oy + Math.round(Math.sin(q) * w * (1 + up * 1.1))); } }
  paint('#f0c04a'); for (let i = 0; i < 3; i++) { const q = (T / 34 + i / 3) % 1; g.globalAlpha = A0 * .3 * k * (1 - q); g.drawImage(acv, ox + Math.round(Math.sin(T / 11 + i * 2) * 2), oy - Math.round(6 + q * 20)); } // luồng khí bốc lên
  g.globalAlpha = A0; g.imageSmoothingEnabled = sm;
}
function auraSparks(a, X, Y, k) { // tia sét ngắn trước người và tàn lửa bay lên
  if (k < .3) return; const A0 = g.globalAlpha, f = Math.floor(T / 4);
  for (let i = 0; i < 3; i++) { if (hash(f * 3.1 + i) < .45) continue; let x = X + (hash(f + i * 9) - .5) * 62, y = Y - 14 - hash(f * 1.7 + i * 5) * 96; g.globalAlpha = A0 * k * .9; g.fillStyle = '#fff6c0';
    for (let j = 0; j < 7; j++) { g.fillRect(Math.round(x), Math.round(y), 1, 2); x += (hash(f + i * 13 + j) - .5) * 5; y += 2; } }
  for (let i = 0; i < 9; i++) { const q = (T / 46 + hash(i * 3.3)) % 1; g.globalAlpha = A0 * k * (1 - q); g.fillStyle = i % 3 ? '#ffd95a' : '#fff6c0'; g.fillRect(Math.round(X + (hash(i * 5.1) - .5) * 74 + Math.sin(T / 9 + i) * 3), Math.round(Y - 6 - q * 128), i % 2 ? 1 : 2, 2); }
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
function burstFx(x, y, r, two) { add(14, t => { const q = ease(t / 14); ring(x, y, r * q, Math.max(1, 9 - t * .7), two ? RED : WIND); ring(x, y, r * q * .7, Math.max(1, 5 - t * .4), two ? VIOLET : WHITE); for (let i = 0; i < 14; i++) { const a = i * .449; line(x + Math.cos(a) * r * q * .6, y + Math.sin(a) * r * q * .6, x + Math.cos(a) * r * (q * 1.25 + .1), y + Math.sin(a) * r * (q * 1.25 + .1), Math.max(1, 5 - t / 3), i % 2 ? (two ? RED : WIND) : (two ? EMBER : GOLD)); } }); }
function streaks(a) { const x = a.x, f = a.face; add(9, t => { g.globalAlpha = .7; for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 14 - i * 16, x - f * (110 + i * 13), GY - a.alt - 14 - i * 16, Math.max(.6, 3 - t / 3), i % 2 ? WIND : WHITE); g.globalAlpha = 1; }); }
function bubble(a, text, col = '#eaf8ff') { const x = a.x + 30 * a.face, y = GY - 140; add(60, t => { const al = pop(t, 60); g.globalAlpha = al; g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(text).width + 20; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - 22, w + 4, 30); g.fillStyle = col; g.fillRect(x - w / 2, y - 20, w, 26); g.fillStyle = OUT; g.textAlign = 'center'; g.fillText(text, x, y - 1); g.textAlign = 'left'; g.globalAlpha = 1; }); }
const handAt = a => { const h = a.pose.hand || [30, -110]; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
// dư ảnh đứng lại tại chỗ rồi mờ dần
function afterImage(a, life = 24, tint) { const x = a.x, pose = { ...a.pose }, face = a.face, form = a.form; tint = tint || ghostTint({ form });
  add(life, t => { const keep = [a.x, a.pose, a.face, a.form]; a.x = x; a.pose = pose; a.face = face; a.form = form; a.draw(tint, .55 * (1 - t / life)); [a.x, a.pose, a.face, a.form] = keep; }); }
// vệt kiếm khí theo cung quanh vai: a0, a1 là góc (độ), 0 là thẳng trước mặt, âm là hướng lên
function slashFx(a, a0, a1, r = 82) { const f = a.face, cx = a.x + 8 * f, cy = GY - a.alt - 84, n = 14;
  add(10, t => { const fade = 1 - t / 10; for (const [w, c, al] of [[18, PURP, .4], [11, RED, 1], [4, '#ffd0c0', 1]]) { g.globalAlpha = fade * al; for (let i = 0; i < n; i++) { const q0 = lerp(a0, a1, i / n) * R, q1 = lerp(a0, a1, (i + 1) / n) * R; line(cx + f * Math.cos(q0) * r, cy + Math.sin(q0) * r, cx + f * Math.cos(q1) * r, cy + Math.sin(q1) * r, Math.max(1, w * (i + 1) / n * fade), c); } } g.globalAlpha = 1; }); }
// cột lửa đỏ tím phụt lên từ lòng đất
function pillarFx(x, h = 200, life = 30) { add(life, t => { const k = t < 5 ? t / 5 : 1, fade = clamp((life - t) / 10, 0, 1); for (let i = -2; i <= 2; i++) flame(x + i * 9, GY + 4, h * k * (1 - Math.abs(i) * .15), 30, i * 3 + t / 2, fade); if (t < 8) { g.globalAlpha = 1 - t / 8; disc(x, GY - 10, 30, '#ffe9a0'); g.globalAlpha = 1; } }); }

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
function power(x, y, dmg, form) {
  const heavy = dmg >= 40, two = form === 2, col = two ? RED : WIND, size = clamp(40 + dmg * .8, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, two ? '#ffe0d8' : WHITE]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), two ? '#ffe0d8' : WHITE); });
  if (heavy && y > GY - 130) dust(x, GY, 10, 0, 9);
}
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
  if (e.slash) slashFx(a, e.slash[0], e.slash[1]);
  // gió xung kích nhỏ ở nắm tay, cẳng chân
  if (e.gust) { const n = e.gust; add(12, t => { const [x, y] = handAt(a), k = t / 12; g.globalAlpha = 1 - k; for (let i = 0; i <= n; i++) windArc(x + f * (4 + t * 2.4), y, 8 + i * 7 + t * 2, fwd(f, -1.1), fwd(f, 1.1), Math.max(1, 3 - i * .5), i % 2 ? WHITE : WIND, .8); g.globalAlpha = 1; }); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 20 - i * 18, x - f * (54 - t * 5), GY - a.alt - 20 - i * 18, 2, i % 2 ? 'rgba(143,216,255,.85)' : 'rgba(234,248,255,.85)'); } });
  if (e.charge) { const n = e.charge; add(n, t => { const [x, y] = handAt(a), k = t / n; for (let i = 0; i < 10; i++) { const q = i * .628 + t / 4, r = 70 * (1 - k) + 8; disc(x + Math.cos(q) * r, y + Math.sin(q) * r, 3, i % 2 ? (two ? RED : WIND) : (two ? PURP : WHITE)); } disc(x, y, 6 + k * 12, two ? 'rgba(255,58,74,.5)' : 'rgba(143,216,255,.5)'); disc(x, y, 3 + k * 7, two ? BLK : WHITE); }); whoosh(); }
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
  // tia lửa theo giấc mơ ở nắm tay: sao vàng (Anh Hùng) hoặc lá xanh (Adam)
  if (e.sp) { const [x, y] = handAt(a); sparks(x + 18 * f, y, GOLD, 10); }
  // lướt bay / chạy tung tăng: vệt theo màu giấc mơ, Adam rải lá
  if (e.flyby) { whoosh(); streaks(a); afterImage(a, 16); }
  if (e.skip) { whoosh(); const x = a.x, f0 = f; add(26, t => { for (let i = 0; i < 6; i++) { const q = (t * 3 + i * 9) % 30; g.globalAlpha = 1 - t / 26; g.fillStyle = i % 2 ? '#3cae4a' : '#7ad86a'; g.fillRect((x - f0 * (10 + i * 12 + q)) | 0, (GY - 20 - i * 14 - q) | 0, 6, 3); } g.globalAlpha = 1; }); }
  // Rung Chấn Địa Cầu (Anh Hùng, S+J): nắm đấm nện đất, sóng xung kích chạy ra hai phía
  if (e.quake) { const sx = a.x + 40 * f; thud(.9); shake = Math.max(shake, 14); crack(sx, true, GOLD); dust(sx, GY, 12, 0, 9);
    add(26, t => { const k = ease(t / 26); g.globalAlpha = 1 - k; for (const d of [-1, 1]) { line(sx + d * (20 + 170 * k), GY - 2, sx + d * (20 + 170 * k), GY - 46 * (1 - k) - 8, 7, GOLD); line(sx + d * (20 + 170 * k), GY - 2, sx + d * (20 + 170 * k), GY - 30 * (1 - k) - 6, 3, WHITE); } g.globalAlpha = 1; }, null, 1);
    strike(a, [46, 200, 8, 'down', 1], 'burst'); }
  // Cột Rubik (dạng 1, S+J): ba khối rubik trồi lên từ đất trước mặt, húc địch văng
  if (e.cubes) { const cx = a.x + 92 * f; thud(.7); shake = Math.max(shake, 10); dust(cx, GY, 8, 0, 7);
    add(30, t => { const u = ease(Math.min(1, t / 10)), fade = clamp((30 - t) / 8, 0, 1); g.globalAlpha = fade; for (let i = 0; i < 3; i++) rubik(cx + (i - 1) * 4, GY - 24 - u * (22 + i * 34), 34, { seed: i + 5 }); g.globalAlpha = 1; }, null, 1);
    if (strike(a, [44, 220, 6, 'launch'], 'burst')) fling(tg, 3 * f, 11, { bounces: 1 }); }
  // Cỏ Mọc (Adam, S+J): giậm chân, cỏ sắc mọc cắt ba lần rồi để lại một bãi cỏ gai 5 giây, địch đứng trong bãi bị cắt liên tục
  if (e.grass) { const x0 = a.x + 20 * f; thud(.5);
    add(34, t => { const len = Math.min(240, t * 16); g.globalAlpha = clamp((34 - t) / 8, 0, 1); for (let i = 0; i < len; i += 12) { const h = 14 + 16 * Math.abs(Math.sin(i * .7 + t / 4)); g.fillStyle = i % 24 ? '#2a7a30' : '#7ad86a'; g.beginPath(); g.moveTo(x0 + f * i, GY); g.lineTo(x0 + f * (i + 4), GY - h); g.lineTo(x0 + f * (i + 8), GY); g.fill(); } g.globalAlpha = 1; }, t => { if (t === 6 || t === 14) strike(a, [12, 240, 0, 'soft'], 'burst'); if (t === 22) { thud(.6); strike(a, [28, 240, 5, 0], 'burst'); } }, 1);
    const pc = x0 + f * 130; add(300, t => { const k = clamp(t / 12, 0, 1), fade = clamp((300 - t) / 30, 0, 1); g.globalAlpha = fade; for (let i = -100; i <= 100; i += 10) { const h = 10 * k + 6 * Math.abs(Math.sin(i * .5 + t / 9)); g.fillStyle = i % 20 ? '#2a7a30' : '#3cae4a'; g.beginPath(); g.moveTo(pc + i, GY + 2); g.lineTo(pc + i + 3, GY + 2 - h); g.lineTo(pc + i + 6, GY + 2); g.fill(); } g.globalAlpha = 1; },
      t => { if (t > 12 && t % 24 === 0 && tg.hp > 0 && Math.abs(tg.x - pc) < 100 && (tg.alt || 0) < 40 && tg.an !== 'dash') strike(ghostAt(a, pc - 40 * f), [9, 9999, 0, 'soft', 1], 'burst'); }, 1); }
  // Đu Dây Leo (Adam, W+J): bám dây leo từ trên cao đu tới đạp địch
  if (e.swing) { const from = a.x, d = Math.abs(tg.x - a.x), to = clamp(d < 420 && tg.hp > 0 ? tg.x - 70 * Math.sign(tg.x - a.x || f) : a.x + 240 * f, 70, W - 70);
    a.face = to >= from ? 1 : -1; a.x = to; whoosh(); afterImage(a, 14);
    add(18, t => { g.globalAlpha = 1 - t / 18; g.strokeStyle = '#2a7a30'; g.lineWidth = 5; g.beginPath(); g.moveTo(lerp(from, to, .5), -10); g.quadraticCurveTo(lerp(from, to, .5), GY - 220, to, GY - 90); g.stroke(); g.globalAlpha = 1; });
    if (strike(a, [44, 170, 8, 'launch'], 'burst')) fling(tg, 8 * a.face, 8, { bounces: 1 }); }
  /* ----- giấc mơ Anh Hùng Trái Đất ----- */
  // Vệ Tinh Hộ Thể: dựng hai vệ tinh trực chiến 5,5 giây, cứ nửa giây một vệ tinh tự bắn tia vào địch (dựng lại thì thay bộ cũ)
  if (e.sats) { const id = a.satId = (a.satId || 0) + 1, bolts = []; let shots = 0; whoosh();
    add(340, () => { for (let i = 0; i < 2; i++) { const an = T / 14 + i * Math.PI; sat(a.x + Math.cos(an) * 50, GY - a.alt - 122 + Math.sin(an) * 18, f); } for (const q of bolts) { line(q.x - 12 * q.d, q.y, q.x, q.y, 4, GOLD); line(q.x - 8 * q.d, q.y, q.x, q.y, 2, WHITE); } },
      t => { if (a.satId !== id || a.hp <= 0) { bolts.length = 0; return; }
        if (t % 50 === 30 && shots < 6 && tg.hp > 0 && Math.abs(tg.x - a.x) < 520) { const an = T / 14 + (shots % 2) * Math.PI; bolts.push({ x: a.x + Math.cos(an) * 50, y: GY - a.alt - 122, d: tg.x > a.x ? 1 : -1, hit: false }); shots++; zapSfx(); }
        for (const q of bolts) { if (q.hit) continue; q.x += q.d * 14; q.y = lerp(q.y, GY - 76 - (tg.alt || 0), .1);
          if (Math.abs(tg.x - q.x) < 30 && (tg.alt || 0) < 130 && tg.an !== 'dash' && tg.hp > 0) { q.hit = true; strike(ghostAt(a, q.x - 40 * q.d), [shots >= 6 ? 30 : 14, 120, 1, shots >= 6 ? 0 : 'soft'], 'shot'); burstFx(q.x, q.y, 28); } else if (q.x < -30 || q.x > W + 30) q.hit = true; }
        for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].hit) bolts.splice(i, 1); }); }
  // Sao Băng Giáng: lao chéo từ trên xuống như sao băng, đáp cú đá vào địch
  if (e.meteor) { const from = a.x, d = Math.abs(tg.x - a.x), to = clamp(d < 460 && tg.hp > 0 ? tg.x - 78 * Math.sign(tg.x - a.x || f) : a.x + 280 * f, 70, W - 70);
    a.face = to >= from ? 1 : -1; a.x = to; whoosh(); afterImage(a, 18);
    add(16, t => { g.globalAlpha = 1 - t / 16; line(from - f * 60, GY - 320, to, GY - 60, 16, GOLD); line(from - f * 60, GY - 320, to, GY - 60, 7, WHITE); disc(to, GY - 60, 24 - t, EMBER); g.globalAlpha = 1; });
    crack(to, true, GOLD); dust(to, GY, 10, 0, 9); shake = Math.max(shake, 12);
    if (strike(a, [70, 170, 10, 'launch'], 'burst')) fling(tg, 9 * a.face, 8, { bounces: 1 }); }
  // Khiên Trái Đất: vòm miễn đòn 0,9 giây; mỗi đòn của địch đánh vào vòm được tích lại, hết vòm thì phản một cú nổ mạnh theo số đòn đã đỡ
  if (e.dome) { a.brk = 55; thud(.8); shake = Math.max(shake, 10); let absorbed = 0, prev = '';
    add(60, t => { const x = a.x, y = GY - a.alt, k = ease(Math.min(1, t / 8)), fade = clamp((60 - t) / 8, 0, 1); g.globalAlpha = .28 * fade; g.fillStyle = WIND; g.beginPath(); g.ellipse(x, y, 82 * k, 112 * k, 0, Math.PI, 0); g.fill(); g.globalAlpha = fade; g.strokeStyle = WHITE; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 82 * k, 112 * k, 0, Math.PI, 0); g.stroke(); for (let i = 0; i < 5; i++) { const an = Math.PI + (i + .5) * Math.PI / 5 + t / 30; disc(x + Math.cos(an) * 82 * k, y + Math.sin(an) * 112 * k, 2, GOLD); } for (let i = 0; i < absorbed; i++) disc(x - 30 + i * 15, y - 128, 5, GOLD); g.globalAlpha = 1; },
      t => { if (t < 54 && tg.hp > 0) { const atk = !FREE.includes(tg.an) && !['hit', 'launch', 'down', 'stun', 'lose', 'win', 'dash'].includes(tg.an) && Math.abs(tg.x - a.x) < 190; if (atk && tg.an !== prev) { absorbed++; sparks(a.x + 40 * (tg.x > a.x ? 1 : -1), GY - 80, GOLD, 8); thud(.4); } prev = atk ? tg.an : ''; }
        if (t === 56) { thud(1); shake = Math.max(shake, 12 + absorbed * 4); flash = 4; burstFx(a.x, GY - 60, 80 + absorbed * 20); if (absorbed) bubble(a, 'PHẢN x' + absorbed, GOLD);
          if (strike(a, [24 + 36 * absorbed, 200, 14, 'launch', 1], 'burst')) fling(tg, 8 * (tg.x > a.x ? 1 : -1), 6 + absorbed, { bounces: 1 }); } }); }
  // Đĩa Bay Sập Xuống: đĩa bay Sao Hỏa bị đập xuống đầu địch, quét tia rồi rơi nổ
  if (e.ufo) { const cx = tg.x, id = 0; thud(.4);
    add(76, t => { const y = t < 56 ? GY - 300 + Math.sin(t / 5) * 4 : lerp(GY - 300, GY - 50, ease((t - 56) / 12));
      if (t < 56 && t > 14) { g.globalAlpha = .35 + .15 * Math.sin(t); g.fillStyle = '#9bff9b'; g.beginPath(); g.moveTo(cx - 14, y + 8); g.lineTo(cx + 14, y + 8); g.lineTo(cx + 56, GY); g.lineTo(cx - 56, GY); g.fill(); g.globalAlpha = 1; }
      if (t < 70) ufoDraw(cx, y); },
      t => { if (t > 14 && t < 56 && t % 14 === 0 && Math.abs(tg.x - cx) < 70 && tg.hp > 0) { strike(ghostAt(a, cx - 40 * f), [14, 9999, 0, 'soft', 1], 'burst'); zapSfx(); }
        if (t === 68) { thud(1); shake = Math.max(shake, 24); flash = 6; burstFx(cx, GY - 40, 110); crack(cx, true, GOLD); debris(cx, GY - 6, 12);
          if (Math.abs(tg.x - cx) < 100 && (tg.alt || 0) < 100 && strike(ghostAt(a, cx - 40 * f), [96, 9999, 14, 'launch', 1], 'burst')) fling(tg, 10 * (tg.x > cx ? 1 : -1), 9); } }); }
  /* ----- giấc mơ Adam ----- */
  // Ném Táo: táo ném vòng cung; trúng thì nổ ngay, rơi hụt thì nằm lại làm mìn 7 giây, địch bước vào là nổ
  if (e.apple) { const [x0, y0] = handAt(a); let x = x0 + 12 * f, y = y0, vy = -8.5, done = false; whoosh();
    const boom = (bx, by) => { thud(.6); burstFx(bx, Math.min(by, GY - 20), 60); sparks(bx, by, '#d8342b', 10); dust(bx, GY, 6, 0, 6); if (Math.abs(tg.x - bx) < 70 && (tg.alt || 0) < 100) strike(ghostAt(a, bx - 40 * f), [54, 120, 7, 0], 'shot'); };
    add(90, () => { if (!done) apple(x, y, 11); }, () => { if (done) return; x += 7 * f; vy += .42; y += vy; const hitT = Math.abs(tg.x - x) < 36 && Math.abs(GY - 76 - (tg.alt || 0) - y) < 60 && tg.hp > 0 && tg.an !== 'dash';
      if (hitT) { done = true; boom(x, y); } else if (y > GY - 14 || x < -30 || x > W + 30) { done = true; if (x < 20 || x > W - 20) return; const mx = x; let armed = true;
        add(420, t => { if (!armed) return; const blink = t % 30 < 15; apple(mx, GY - 8, 9); if (blink) disc(mx, GY - 24, 3, '#ffd24a'); }, () => { if (armed && tg.hp > 0 && Math.abs(tg.x - mx) < 42 && (tg.alt || 0) < 50 && tg.an !== 'dash') { armed = false; boom(mx, GY - 8); } }, 1); } }); }
  // Trườn Như Rắn: con rắn lướt sát đất tới địch, quấn ba vòng rồi hất tung
  if (e.snake) { let x = a.x + 30 * f, n = 0, hold = 0; const sx = x; whoosh();
    add(90, t => { for (let i = 0; i < 12; i++) { const px = x - f * i * 9, py = GY - 8 + Math.sin(t / 3 + i * .8) * 5; disc(px, py, 6.5 - i * .25, OUT); disc(px, py, 5 - i * .25, i % 2 ? '#2a7a30' : '#3cae4a'); }
        disc(x + f * 4, GY - 12, 7, OUT); disc(x + f * 4, GY - 12, 5.5, '#3cae4a'); disc(x + f * 6, GY - 14, 1.5, '#fff'); line(x + f * 11, GY - 10, x + f * 17, GY - 10, 1.5, '#d8342b');
        if (hold) for (let i = 0; i < 3; i++) { g.strokeStyle = '#3cae4a'; g.lineWidth = 4; g.beginPath(); g.ellipse(tg.x, GY - 30 - i * 22 - (tg.alt || 0), 24, 7, 0, 0, 6.3); g.stroke(); } },
      t => { if (hold) { hold++; tg.x = clamp(tg.x, x - 30, x + 30); if (hold === 10 || hold === 22) strike(a, [14, 9999, 0, 'soft', 1], 'burst'); if (hold === 34) { hold = 0; x = 9999; shake = Math.max(shake, 14); thud(.8); if (strike(a, [44, 9999, 10, 'launch', 1], 'burst')) fling(tg, 10 * f, 9); } return; }
        if (x > 9000) return; x += 10 * f; if (Math.abs(tg.x - x) < 44 && (tg.alt || 0) < 70 && tg.hp > 0 && tg.an !== 'dash') { hold = 1; x = tg.x; } else if (Math.abs(x - sx) > 520 || x < -40 || x > W + 40) x = 9999; }); }
  // Cám Dỗ: dây leo mọc lên quanh địch kéo về phía Adam
  if (e.vines) { const near = Math.abs(tg.x - a.x) < 420 && tg.hp > 0 && tg.an !== 'dash' && (tg.alt || 0) < 100; const vx = near ? tg.x : a.x + 200 * f;
    add(50, t => { const k = ease(Math.min(1, t / 14)), fade = clamp((50 - t) / 8, 0, 1); g.globalAlpha = fade; for (let i = -2; i <= 2; i++) { g.strokeStyle = i % 2 ? '#2a7a30' : '#3cae4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(vx + i * 18, GY); for (let j = 1; j <= 8; j++) g.lineTo(vx + i * 18 + Math.sin(j * .9 + t / 6 + i) * 12 * j / 4, GY - j * 14 * k); g.stroke(); disc(vx + i * 18, GY - 8 * 14 * k, 4, '#7ad86a'); } g.globalAlpha = 1; },
      t => { if (!near) return; if (t < 30 && tg.hp > 0) tg.x = clamp(lerp(tg.x, a.x + 80 * f, .06), 70, W - 70);
        if (t === 12 || t === 22) strike(a, [12, 9999, 0, 'soft', 1], 'burst');
        if (t === 32) { thud(.6); shake = Math.max(shake, 10); strike(a, [34, 9999, 4, 'stun', 1], 'burst'); } }); }
  // Bão Lá Cấm: cột lá xoáy tiến lên, cuốn và cắt địch rồi hất tung
  if (e.leaves) { let x = a.x + 40 * f, hits = 0; whoosh();
    add(80, t => { for (let i = 0; i < 40; i++) { const u = i / 40, an = u * 12 + t / 3, yy = GY - 8 - u * 130, r = 14 + u * 40; g.fillStyle = i % 3 ? '#3cae4a' : i % 3 === 1 ? '#7ad86a' : '#2a7a30'; g.fillRect((x + Math.cos(an) * r) | 0, yy | 0, 6, 3); } },
      t => { if (t > 64) return; x += 3.4 * f; if (t % 9 === 0 && Math.abs(tg.x - x) < 64 && tg.hp > 0 && (tg.alt || 0) < 130) { hits++; strike(ghostAt(a, x - 40 * f), [12, 9999, 0, 'soft', 1], 'burst'); }
        if (t === 64) { thud(.8); shake = Math.max(shake, 14); if (hits && Math.abs(tg.x - x) < 90 && strike(ghostAt(a, x - 40 * f), [40, 9999, 10, 'launch', 1], 'burst')) fling(tg, 9 * f, 10); } }); }
  /* ----- rubik (dạng 1) ----- */
  // Tách Khối: khối vỡ thành mảnh bay ra hình quạt rồi dồn về ngực địch, mỗi mảnh trúng một lần
  if (e.split) { const n = e.split, [x0, y0] = handAt(a); whoosh();
    const ps = Array.from({ length: n }, (_, i) => ({ x: x0 + 14 * f, y: y0 + (i - (n - 1) / 2) * 9, sp: 9 + (i % 2) * 2, done: false, seed: i + 1, i }));
    add(80, t => { for (const q of ps) if (!q.done) { line(q.x - f * 8, q.y, q.x - f * 34, q.y, 2, 'rgba(190,215,255,.5)'); rubik(q.x, q.y, 15, { seed: q.seed }); } },
      () => { for (const q of ps) { if (q.done) continue; q.x += q.sp * f; q.y = lerp(q.y, GY - 76 - (tg.alt || 0), .07);
        if (Math.abs(tg.x - q.x) < 30 && (tg.alt || 0) < 110 && tg.an !== 'dash' && tg.hp > 0) { q.done = true; if (strike(ghostAt(a, q.x - 40 * f), [11, 120, q.i === n - 1 ? 3 : 1, q.i === n - 1 ? 0 : 'soft'], 'shot')) { a.marks = Math.min(6, marksOf(a) + 1); a.markAt = T; } sparks(q.x, q.y, RC[q.i % 6], 6); }
        else if (Math.abs(q.x - x0) > 560 || q.x < -40 || q.x > W + 40) q.done = true; } }); }
  // Xoay Tầng: vòng mảnh rubik xoay quanh người, hất văng kẻ áp sát
  if (e.spin) { const cx = a.x, cy = GY - 70 - a.alt; thud(.6); shake = Math.max(shake, 8); whoosh();
    add(26, t => { const k = ease(Math.min(1, t / 14)); g.globalAlpha = clamp((26 - t) / 8, 0, 1); for (let i = 0; i < 8; i++) { const an = i * .785 + t * .35, r = 30 + 100 * k; rubik(cx + Math.cos(an) * r, cy + Math.sin(an) * r * .5, 17, { seed: i + 3, tw: (t / 7) % 1 }); } ring(cx, cy, 30 + 100 * k, 2, WIND); g.globalAlpha = 1; });
    const mk = marksOf(a); a.marks = 0; // Xoay Tầng kích nổ mọi dấu rubik trên địch: mỗi dấu +10 sát thương
    if (mk) { const [cx2, cy2] = chest(tg); burstFx(cx2, cy2, 40 + mk * 12); bubble(a, 'NỔ x' + mk, '#ffd24a'); }
    if (strike(a, [44 + mk * 10, 150, 12, 'launch', 1], 'burst')) fling(tg, 9 * (tg.x > a.x ? 1 : -1), 8, { bounces: 1 }); }
  // Lồng Rubik / Giải Rubik: tám mảnh bay tới ráp thành khối bự quanh địch (địch không ra khỏi lồng được), xoay tầng, rồi hai tấm kẹp lại
  if (e.cage) { const lv = e.cage, near = Math.abs(tg.x - a.x) < (lv > 1 ? 440 : 360) && tg.hp > 0 && tg.an !== 'dash' && (tg.alt || 0) < 120;
    const T0 = 22, TW = 14, NT = lv > 1 ? 3 : 0, sq0 = T0 + 12 + NT * TW, sq1 = sq0 + 16, S = lv > 1 ? 150 : 124, from = [a.x + 20 * f, GY - 110], cx = near ? tg.x : a.x + 230 * f, cy = GY - 74; whoosh();
    const half = t => (S * (1 - .42 * ease(clamp((t - sq0) / 16, 0, 1)))) / 2;
    add(sq1 + 28, t => {
      if (t < T0) { const u = ease(t / T0); for (let i = 0; i < 8; i++) rubik(lerp(from[0], cx + (i & 1 ? 1 : -1) * S / 2, u), lerp(from[1], cy + (i & 2 ? 1 : -1) * S / 2, u), 18, { seed: i }); return; }
      if (t < sq1) { const h = half(t), k = (t - T0 - 12) / TW, td = k < 0 ? 0 : Math.min(NT, Math.floor(k)), tw = k < 0 || k >= NT ? 0 : ease(k - Math.floor(k));
        rubik(cx, cy, h * 2, { al: .5, seed: 11 + td, tw }); g.strokeStyle = RK; g.lineWidth = 3; g.strokeRect(cx - h, cy - h, h * 2, h * 2);
        if (t > sq0) { const o = lerp(26, 0, ease((t - sq0) / 16)); for (const sd of [-1, 1]) box(cx + sd * (h + 6 + o) - 8, cy - h - 8, 16, h * 2 + 16, '#cfd6e2'); } return; }
      const q = t - sq1; g.globalAlpha = clamp(1 - q / 26, 0, 1); for (let i = 0; i < 14; i++) { const an = i * .449; rubik(cx + Math.cos(an) * q * 6, cy + Math.sin(an) * q * 5 + q * q * .12, 14, { seed: i }); } g.globalAlpha = 1; },
      t => { if (near && t < sq1 && tg.hp > 0) { const h = half(t); tg.x = clamp(tg.x, cx - h + 26, cx + h - 26); }
        for (let i = 0; i < NT; i++) if (t === T0 + 12 + (i + 1) * TW) { thud(.4); shake = Math.max(shake, 6); if (near) strike(a, [16, 9999, 0, 'soft', 1], 'burst'); }
        if (t === sq1) { thud(1); shake = Math.max(shake, 22); flash = 6; burstFx(cx, cy, 100); crack(cx, true, WIND);
          const mk = marksOf(a), dm_ = Math.round((lv > 1 ? 120 : 76) * (1 + .25 * mk)); if (near) a.marks = 0; // mỗi dấu rubik làm cú kẹp mạnh thêm 25%
          if (near && strike(ghostAt(a, cx - 40 * f), [dm_, 9999, 14, 'launch', 1], 'burst')) fling(tg, 12 * (tg.x > a.x ? 1 : -1), 9); } }); }
  if (e.charge2) 0;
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
    add(20, t => { const k = ease(t / 20); g.globalAlpha = 1 - k; ring(sx, GY - 4, 20 + (110 + lv * 40) * k, Math.max(1, 8 - t / 3), two ? GOLD : WIND); g.globalAlpha = 1; }, null, 1);
    strike(a, [40 + lv * 14, 160 + lv * 30, 8, 'down', 1], 'burst'); }
  // Tát Gáy: tiếng "BỐP" và sao xoay trên đầu
  if (e.slap) { const [cx, cy] = chest(tg); add(30, t => { g.globalAlpha = pop(t, 30); g.font = '900 26px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillStyle = OUT; g.fillText('BỐP!', cx + 2, cy - 72 - t * .6 + 2); g.fillStyle = '#ffd34d'; g.fillText('BỐP!', cx, cy - 72 - t * .6); g.textAlign = 'left';
      for (let i = 0; i < 3; i++) { const an = T / 6 + i * 2.1; disc(cx + Math.cos(an) * 22, cy - 60 + Math.sin(an) * 6, 3, '#ffe14d'); } g.globalAlpha = 1; }); sparks(cx, cy - 40, '#ffe14d', 10); }
  // Mưa Mảnh Pixel / Mưa Đá Trời: mảnh nhiễu (dạng 2: đá) rơi trên đầu địch
  if (e.pxrain) { const lv = e.pxrain, near = Math.abs(tg.x - a.x) < 480 && tg.hp > 0, cx = near ? tg.x : a.x + 220 * f, drops = []; let n = 0; zapSfx();
    add(64, () => { for (const d of drops) if (!d.done) { if (lv > 1) at(d.x, d.y, d.r, () => { g.scale(.9, .9); part('rock', 0, 0); }); else { g.fillStyle = PXC[d.c % PXC.length]; g.fillRect(d.x - 5 | 0, d.y - 5 | 0, 10, 10); g.globalAlpha = .4; g.fillRect(d.x - 2 | 0, d.y - 26 | 0, 4, 20); g.globalAlpha = 1; } }
      g.globalAlpha = .25; g.fillStyle = two ? GOLD : SKY; g.fillRect(cx - 70, 0, 140, 10); g.globalAlpha = 1; },
      t => { if (t < 44 && t % 5 === 0) drops.push({ x: cx + rnd(-46, 46), y: -20, vy: rnd(9, 12), c: n++, r: rnd(0, 6), last: t >= 40 });
        for (const d of drops) { if (d.done) continue; d.y += d.vy; d.r += .2;
          if (Math.abs(tg.x - d.x) < 34 && Math.abs(GY - 90 - (tg.alt || 0) - d.y) < 60 && tg.hp > 0 && tg.an !== 'dash') { d.done = true; pxBurst(d.x, d.y, 5, two); strike(ghostAt(a, d.x - 40 * f), d.last ? [lv > 1 ? 34 : 24, 9999, 3, 'down', 1] : [lv > 1 ? 12 : 9, 9999, 0, 'soft', 1], 'burst'); }
          else if (d.y > GY - 6) { d.done = true; dust(d.x, GY, 3, 0, 4); if (lv > 1) debris(d.x, GY - 6, 3, '#8a8478'); } } }); }
  // Hét Siêu Thanh: bốn vòng sóng xung kích lan ra, vòng cuối hất văng
  if (e.scream) { const [hx, hy] = handAt(a), mx = a.x + 30 * f, my = GY - a.alt - 112, rings = []; thud(.7); shake = Math.max(shake, 10);
    add(56, () => { for (const r of rings) { g.globalAlpha = clamp(1 - Math.abs(r.x - mx) / 520, 0, 1); g.save(); g.translate(r.x, my + 30); g.scale(.45, 1); ring(0, 0, r.r, 6, WIND); ring(0, 0, r.r - 8, 3, PURP); g.restore(); g.globalAlpha = 1; }
      for (let i = 0; i < 6; i++) { const q = (T * 3 + i * 14) % 60; g.globalAlpha = .7 * (1 - q / 60); line(mx + f * q, my - 8 + i * 4 - 10, mx + f * (q + 14), my - 8 + i * 4 - 10, 2, i % 2 ? WHITE : WIND); } g.globalAlpha = 1; },
      t => { if (t < 32 && t % 8 === 0) { rings.push({ x: mx, r: 16, hit: false, last: t === 24 }); thud(.25); shake = Math.max(shake, 6); }
        for (const r of rings) { r.x += 9 * f; r.r = Math.min(r.r + 4, 90);
          if (!r.hit && Math.abs(tg.x - r.x) < 40 && tg.hp > 0 && (tg.alt || 0) < 160 && tg.an !== 'dash') { r.hit = true; if (r.last) { if (strike(ghostAt(a, r.x - 40 * f), [44, 120, 12, 'launch'], 'burst')) fling(tg, 9 * f, 9, { bounces: 1 }); burstFx(tg.x, GY - 90, 70); } else strike(ghostAt(a, r.x - 40 * f), [16, 120, 3, 'soft'], 'burst'); } } }); }
  // miễn choáng lúc gọi chiêu
  if (e.armor) { a.brk = e.armor; add(e.armor, t => { g.globalAlpha = .5 * pop(t, e.armor); g.strokeStyle = two ? GOLD : WIND; g.lineWidth = 3; g.strokeRect(a.x - 36, GY - a.alt - 150, 72, 150); g.globalAlpha = 1; }); }
  // Xe Lửa Ủi: đoàn tàu lao từ sau lưng qua hết sân, ủi văng địch
  if (e.train) { const lv = e.train, d = f, x0 = d > 0 ? -560 : W + 560; let x = x0, hitDone = false; thud(.6); shake = Math.max(shake, 8);
    add(80, t => { trainDraw(x, d, lv, t); if (t < 20) { g.globalAlpha = 1 - t / 20; g.fillStyle = '#fff6c0'; g.fillRect(d > 0 ? 0 : W - 60, GY - 150, 60, 140); g.globalAlpha = 1; } },
      t => { x += (lv > 1 ? 30 : 26) * d; if (t % 4 === 0) { shake = Math.max(shake, 6); if (t % 8 === 0) thud(.2); }
        const nose = x + 330 * d; if (!hitDone && (nose - tg.x) * d > -20 && tg.hp > 0 && (tg.alt || 0) < 140 && tg.an !== 'dash') { hitDone = true; thud(1); flash = 5; burstFx(tg.x, GY - 70, 90);
          if (strike(ghostAt(a, tg.x - 40 * d), [lv > 1 ? 86 : 68, 9999, 18, 'launch', 1], 'burst')) fling(tg, 16 * d, 10); } }); }
  // Xe Siêu To Ném Đá (dạng 2, U): chiếc xe tải khổng lồ hiện sau lưng, đổ ào đá xuống địch
  if (e.truck) { const tx = a.x - 150 * f, rocks = []; let tilt = 0; thud(.8); shake = Math.max(shake, 12); dust(tx, GY, 14, 0, 10);
    add(56, t => { truckDraw(tx, f, tilt, t); for (const r of rocks) if (!r.done) at(r.x, r.y, r.rot, () => { g.scale(r.s, r.s); part('rock', 0, 0); }); },
      t => { tilt = clamp((t - 6) / 12, 0, 1);
        if (t >= 10 && t < 34 && t % 4 === 0) { const tgx = tg.x + rnd(-24, 24); rocks.push({ x: tx + 130 * f, y: GY - 190, vx: (tgx - tx - 130 * f) / 22, vy: -1, rot: 0, s: rnd(.9, 1.5), last: t >= 30 }); whoosh(); }
        for (const r of rocks) { if (r.done) continue; r.x += r.vx; r.vy += .62; r.y += r.vy; r.rot += .3;
          if (Math.abs(tg.x - r.x) < 38 && Math.abs(GY - 80 - (tg.alt || 0) - r.y) < 64 && tg.hp > 0 && tg.an !== 'dash') { r.done = true; thud(.4); debris(r.x, r.y, 5, '#8a8478'); strike(ghostAt(a, r.x - 40 * f), r.last ? [44, 9999, 8, 'down', 1] : [15, 9999, 1, 'soft', 1], 'burst'); }
          else if (r.y > GY - 8) { r.done = true; dust(r.x, GY, 5, 0, 6); debris(r.x, GY - 6, 4, '#8a8478'); } } }); }
  // Ấn Thần (dạng 2, I): ấn vàng dưới chân địch -> choáng, nhấc bổng, phân thân đấm đá liên hoàn rồi sút cắm xuống đất
  if (e.seal) { const near = Math.abs(tg.x - a.x) < 470 && tg.hp > 0 && tg.an !== 'dash' && (tg.alt || 0) < 120, cx = near ? tg.x : a.x + 230 * f; let lift = 0; zapSfx();
    const CL = [[-1, KICK_R], [1, HOOK], [-1, HOOK], [1, KICK_L], [-1, KICK_R]];
    add(70, t => { const k = ease(clamp(t / 10, 0, 1)), fade = clamp((70 - t) / 10, 0, 1); g.globalAlpha = fade; g.save(); g.translate(cx, GY - 2); g.scale(1, .32); ring(0, 0, 70 * k, 4, GOLD); ring(0, 0, 50 * k, 2, WHITE); for (let i = 0; i < 8; i++) { const an = i * .785 + t / 10; g.fillStyle = GOLD; g.fillRect(Math.cos(an) * 60 * k - 4 | 0, Math.sin(an) * 60 * k - 4 | 0, 8, 8); } g.restore();
      if (t < 24) { g.globalAlpha = .35 * fade; g.fillStyle = GOLD; g.fillRect(cx - 40, 0, 80, GY); } g.globalAlpha = 1; },
      t => { if (!near) return;
        if (t === 12) { thud(.6); strike(ghostAt(a, cx - 40 * f), [22, 9999, 0, 'stun', 1], 'burst'); }
        if (t >= 18 && t < 62 && tg.hp > 0) { lift = Math.min(110, lift + 10); tg.alt = lift; tg.vy = 0; tg.x = clamp(lerp(tg.x, cx, .3), 70, W - 70); if (t % 10 === 0 && FREE.concat(['stun']).includes(tg.an)) tg.play('hit'); }
        CL.forEach(([sd, pose], i) => { const at_ = 26 + i * 7; if (t === at_) { const x = clamp(cx + sd * 64, 70, W - 70); cloneHit(a, x, -sd, pose, lift); thud(.35); shake = Math.max(shake, 6); pxBurst(cx, GY - 80 - lift, 8, true); strike(ghostAt(a, x), [15, 9999, 0, 'soft', 1], 'burst'); } });
        if (t === 62) { cloneHit(a, cx - 30 * f, f, { ...KICK_R, rot: 30, torso: 20 }, lift + 70); thud(1); shake = Math.max(shake, 22); flash = 6; crack(cx, true, GOLD); debris(cx, GY - 6, 12, '#8a8478'); burstFx(cx, GY - 30, 110);
          tg.alt = 0; strike(ghostAt(a, cx - 40 * f), [74, 9999, 4, 'down', 1], 'burst'); } }); }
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
// đoàn tàu: đầu máy xanh, đèn vàng, khói trắng, ba toa
function trainDraw(x, d, lv, t) { g.save(); g.translate(x, GY); g.scale(d, 1); const god = lv > 1, B = god ? '#f2ead6' : '#2d4a8a', BD = god ? '#c8a848' : '#1b2f5c', BL = god ? '#ffe08a' : '#3b64b8';
  for (let c = 0; c < 3; c++) { const cx = -c * 190 - 190; box(cx, -150, 180, 100, BD); box(cx + 4, -146, 172, 92, B); for (let w = 0; w < 4; w++) box(cx + 14 + w * 42, -130, 28, 26, god ? '#fff6d0' : '#9fd8ff'); }
  box(0, -170, 320, 120, BD); box(4, -166, 312, 112, B); box(210, -170, 110, 46, BL); box(250, -232, 40, 62, '#222'); box(300, -140, 26, 60, '#ffd34d');
  box(0, -60, 340, 22, '#111'); for (let i = 0; i < 6; i++) { const wx = 24 + i * 54 - (i > 2 ? 0 : 0); disc(wx, -40, 20, '#333'); disc(wx, -40, 12, '#bbb'); line(wx, -40, wx + Math.cos(t / 2 + i) * 12, -40 + Math.sin(t / 2 + i) * 12, 3, '#555'); }
  for (let i = 0; i < 4; i++) { const q = (t * 2 + i * 12) % 48; g.globalAlpha = .8 * (1 - q / 48); disc(270 - q * 3, -240 - q * 1.6, 14 + q * .6, '#e8e8e8'); } g.globalAlpha = 1;
  g.globalAlpha = .35; g.fillStyle = '#fff3a0'; g.beginPath(); g.moveTo(326, -126); g.lineTo(520, -170); g.lineTo(520, -60); g.fill(); g.globalAlpha = 1; g.restore(); }
// xe tải siêu to (dạng 2, U): thùng đá nghiêng đổ về phía địch
function truckDraw(x, f, tilt, t) { const k = ease(clamp(t / 8, 0, 1)), fade = clamp((56 - t) / 10, 0, 1); g.save(); g.globalAlpha = fade; g.translate(x, GY); g.scale(-f * k, k); // đuôi thùng quay về phía địch
  box(-150, -84, 300, 24, '#2a2a30'); for (const wx of [-110, -40, 90]) { disc(wx, -28, 30, '#1c1c22'); disc(wx, -28, 15, '#9a9aa6'); }
  box(90, -190, 90, 108, '#e8c048'); box(104, -176, 60, 40, '#bfe6ff'); box(176, -110, 10, 26, '#ffd34d');
  g.save(); g.translate(-140, -86); g.rotate(-tilt * .55); box(0, -110, 230, 110, '#c8a848'); box(8, -102, 214, 94, '#a88830'); for (let i = 0; i < 9; i++) { g.save(); g.translate(30 + (i % 5) * 40, -112 - (i > 4 ? 18 : 0)); g.scale(1.2, 1.2); part('rock', 0, 0); g.restore(); } g.restore();
  g.restore(); g.globalAlpha = 1; }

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
  if (t === CUT.burst) { flash = 14; shake = 18; thud(1); burstFx(me.x, GY - 90, 140, true); }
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
  if (t >= CUT.glow && t < CUT.burst) { const [hx, hy] = [me.x + 6 * me.face, GY - me.alt - 140], k = clamp((t - CUT.glow) / 10, 0, 1); for (const dx of [-5, 6]) { g.globalAlpha = .8 * k; line(hx + dx * me.face, hy, hx + dx * me.face + me.face * 160 * k, hy - 20 * k, 3, '#9ff4ff'); } g.globalAlpha = 1; }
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
  for (let i = 0; i < 6; i++) { const q = (T * 1.2 + i * 17) % 90, px = x + Math.sin(i * 2.1 + T / 18) * 36, py = y - 10 - q; g.globalAlpha = .85 * (1 - q / 90); if (false) { g.fillStyle = i % 2 ? '#3cae4a' : '#7ad86a'; g.fillRect(px | 0, py | 0, 5, 3); } else disc(px, py, 2.4, i % 2 ? GOLD : WHITE); } g.globalAlpha = 1;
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

