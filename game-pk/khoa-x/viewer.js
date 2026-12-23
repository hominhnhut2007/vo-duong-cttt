// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của KhoaX. Dạng 1 học sinh đánh tay gọn kèm dark magic xanh lá–đen và chấm Kirby; dạng 2 Doctor Doom hắc ám.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];
const vform = a => a.form === 1 ? 1 : 2; // dạng vẽ trong rig
const ghostTint = a => a.form === 1 ? 'rgb(57,224,138)' : 'rgb(77,255,154)';

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 2 ? GOD : IDLE; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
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
    const one = vform(this) === 1, s = pixelBody(one && ['hit', 'stun', 'launch', 'down', 'lose'].includes(this.an) ? Object.assign(this.pose, { eye: 2 }) : this.pose, vform(this), tint), F = FULL[vform(this)];
    if (this.an === 'idle' && alpha === undefined && !cut && !(vform(this) === 1 && window.MOTION && MOTION.busy(this)) && F && F[0].complete && F[0].naturalWidth) { // đứng yên: dán nguyên ảnh mẫu, đúng từng pixel
      const im = F[0], fl = vform(this) === 2 ? Math.round(Math.sin(T / 14) * 2) : 0; fcv.width = im.width; fcv.height = im.height; fcx.imageSmoothingEnabled = false; fcx.drawImage(im, 0, 0);
      if (tint) { fcx.globalCompositeOperation = 'source-atop'; fcx.fillStyle = tint; fcx.fillRect(0, 0, im.width, im.height); fcx.globalCompositeOperation = 'source-over'; }
      const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save(); g.globalAlpha = al; g.translate(Math.round(this.x + jx), Math.round(GY - this.alt) + fl); g.scale(this.face, 1); if (window.MOTION) MOTION.paste(g, fcv, -F[1], -F[2], this); else g.drawImage(fcv, -F[1], -F[2]); g.restore(); g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return;
    }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore(); if (this.pose.prone && !(this.alt > 0)) octx.clearRect(0, GY + 3, W, H); /* nằm, lộn: áo choàng trải trên mặt đất, không chọc xuống dưới */
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); if (one) g.drawImage(off, 0, 0); /* dạng 1 dán 1:1, từng pixel là pixel của ảnh mẫu */ else STYLE.draw(g, off); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

const fcv = document.createElement('canvas'), fcx = fcv.getContext('2d');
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
  for (const [o, c] of [[1, '#0a0b0e'], [0, me && me.form === 2 ? '#b6ffd8' : '#e6fff0']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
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
    add(60, t => { if (done) return; const al = clamp(1 - Math.abs(x - x0) / s.reach, .2, 1); g.globalAlpha = al; if (a.form === 2) darkOrb(x, y, 13); else for (let i = 0; i < 3; i++) crescent(x - f * i * 10, y, 22 - i * 4, fwd(f, 0), 7, i ? WIND : WHITE, 'rgba(58,168,240,.45)'); for (let i = 1; i < 5; i++) line(x - f * (i * 14), y - 12 + i * 6, x - f * (i * 14 + 26), y - 12 + i * 6, 2, 'rgba(234,248,255,.6)'); g.globalAlpha = 1; },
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
  // chấm Kirby li ti và khói dark magic xanh lá toé ra ở nắm tay
  if (e.dots) { const [x, y] = handAt(a); kdots(x + 14 * f, y, 8 * e.dots, 30 + e.dots * 7); smoke(x + 6 * f, y, 3); }
  // Bão Chấm Kirby: vòng chấm nổ quanh người, hất địch áp sát
  if (e.dotburst) { const [dmg, r] = e.dotburst, cx = a.x, cy = GY - a.alt - 70; thud(.6); shake = Math.max(shake, 8); kdots(cx, cy, 70, r, 26);
    add(22, t => { const k = ease(t / 22); g.globalAlpha = 1 - k; ring(cx, cy, r * k, Math.max(1, 7 - t / 4), WIND); ring(cx, cy, r * k * .7, 3, GOLD); g.globalAlpha = 1; });
    if (strike(a, [dmg, r, 8, 'launch', 1], 'burst')) fling(tg, 3 * f, 10, { bounces: 1 }); }
  // Cầu năng lượng (dạng 2): cầu đen viền xanh lá bay thẳng, trúng thì nổ; n > 1 toả quạt
  if (e.ball) { const [dmg, sp, n] = e.ball, [x0, y0] = handAt(a); whoosh();
    for (let i = 0; i < n; i++) { let x = x0 + 14 * f, y = y0 - 4, done = false; const aim = clamp((chest(tg)[1] - y) / 260, -.5, .5), vy = n > 1 ? (i - (n - 1) / 2) * .22 + aim * .6 : aim * .4, r = n > 1 ? 10 : 15;
      add(70, () => { if (!done) darkOrb(x, y, r); }, () => { if (done) return; x += sp * f; y += vy * sp * .6; const v = tg, cy = chest(v)[1];
        if (Math.abs(v.x - x) < 38 && Math.abs(cy - y) < 70 && v.an !== 'dash' && v.hp > 0) { done = true; strike(ghostAt(a, x - 40 * f), [dmg, 120, n > 1 ? 3 : 9, n > 1 ? 0 : 'launch'], 'shot'); burstFx(x, y, n > 1 ? 40 : 70, true); kdots(x, y, 14, 40, 16); if (n === 1) fling(tg, 2 * f, 9, { bounces: 1 }); }
        if (x < -40 || x > W + 40 || y < 0 || y > GY + 10) done = true; }); } }
  // Cột Sáng Hủy Diệt: vòng báo dưới chân địch, rồi cột sáng xanh lá giáng từ trời
  if (e.pillar) { const near = Math.abs(tg.x - a.x) < 520 && tg.hp > 0, cx = near ? tg.x : clamp(a.x + 260 * f, 80, W - 80);
    add(46, t => { if (t < 24) { g.globalAlpha = .4 + .4 * Math.sin(t); ring(cx, GY - 2, 60 - t, 3, WIND); windArc(cx, GY - 2, 50 - t, 0, 6.28, 2, GOLD, .25); g.globalAlpha = 1; return; }
        const q = t - 24, w = (q < 4 ? q * 22 : 88) * (q > 16 ? clamp((22 - q) / 6, 0, 1) : 1); g.fillStyle = BLK; g.fillRect(cx - w / 2 - 6, 0, w + 12, GY); g.fillStyle = WIND; g.fillRect(cx - w / 2, 0, w, GY); g.fillStyle = WHITE; g.fillRect(cx - w / 4, 0, w / 2, GY);
        for (let i = 0; i < 8; i++) { const yy = (q * 30 + i * 61) % GY; g.fillStyle = i % 2 ? GOLD : EMBER; g.fillRect(cx + Math.sin(i * 2.7) * w * .6 | 0, GY - yy, 4, 4); } },
      t => { if (t === 24) { thud(1); shake = Math.max(shake, 22); flash = 5; crack(cx, true, WIND); debris(cx, GY - 6, 12); dust(cx, GY, 12, 0, 10); if (strike(ghostAt(a, cx), [e.pillar[0], 80, 8, 'launch', 1], 'burst')) fling(tg, 2 * f, 13, { bounces: 1 }); } }); }
  // Lướt Bóng Tối: hoá bóng xuyên qua địch, đứng lại phía sau
  if (e.shade) { const [dist, dmg] = e.shade, from = a.x, d = (tg.x - a.x) * f, to = clamp(d > 0 && d < dist ? tg.x + 100 * f : a.x + dist * f, 70, W - 70);
    for (let i = 1; i <= 4; i++) { const keep = a.x; a.x = lerp(from, to, i / 5); afterImage(a, 16 + i * 3, 'rgb(4,20,12)'); a.x = keep; }
    a.x = to; whoosh(); streaks(a); kdots(from, GY - 70, 16, 40, 18);
    add(14, t => { g.globalAlpha = 1 - t / 14; for (let i = 0; i < 5; i++) line(from, GY - 30 - i * 20, to, GY - 30 - i * 20, Math.max(1, 6 - t / 2), i % 2 ? WIND : BLK); g.globalAlpha = 1; });
    if (strike(ghostAt(a, from), [dmg, Math.abs(to - from) + 40, 6, 'launch'], 'burst')) fling(tg, 2.5 * f, 9, { bounces: 1 }); }
  if (e.ultStart) startUlt(a, e.ultStart);
}

/* ---------- hình hiệu ứng riêng của KhoaX ---------- */
const KDC = ['#ff9ad5', '#9dffc8', '#ffffff', '#39e08a', '#b8f0ff']; // màu chấm Kirby: hồng, bạc hà, trắng, xanh lá, xanh nhạt
function kdots(x, y, n, r = 30, life = 18) { // chấm tròn li ti toé ra rồi bay lên
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(.4, 1), rnd(1.4, 3), KDC[Math.random() * KDC.length | 0]]);
  add(life, t => { const k = ease(t / life); g.globalAlpha = 1 - k * .8; for (const [an, sp, s, c] of p) { const d = r * sp * k; disc(Math.round(x + Math.cos(an) * d), Math.round(y + Math.sin(an) * d - k * 10), s, c); } g.globalAlpha = 1; });
}
function smoke(x, y, n = 4) { // khói dark magic rò rỉ: đen viền xanh lá
  const p = Array.from({ length: n }, () => [rnd(-10, 10), rnd(-6, 6), rnd(3, 6), rnd(.8, 1.6)]);
  add(22, t => { for (const [dx, dy, r, v] of p) { g.globalAlpha = .85 * (1 - t / 22); disc(x + dx + Math.sin(t / 3 + dx) * 3, y + dy - t * v, r * (1 - t / 40) + 1.5, WIND); disc(x + dx + Math.sin(t / 3 + dx) * 3, y + dy - t * v, r * (1 - t / 40), BLK); } g.globalAlpha = 1; });
}
function darkOrb(x, y, r) { // quả cầu năng lượng: lõi đen, viền xanh lá, chấm Kirby quay quanh
  disc(x, y, r + 6, 'rgba(57,224,138,.3)'); disc(x, y, r + 2, WIND); disc(x, y, r, BLK); disc(x - r * .3, y - r * .3, Math.max(1.5, r * .25), VIOLET);
  for (let i = 0; i < 5; i++) { const an = T / 4 + i * 1.26; disc(x + Math.cos(an) * (r + 7), y + Math.sin(an) * (r + 7), 2, KDC[i % 5]); }
}

/* ---------- cảnh biến hình: tụ lực, mặt đất nứt, áo choàng đen có mũ trùm bùng ra bao phủ, thành Doom hắc ám ---------- */
const CUT = { gather: 70, burst: 150, wear: 162, end: 240 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? 24 : 0, cracks: [] }; seenCut = true; fx = []; buf = null;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Biến Doom Hắc Ám';
}
function goForm2() { me.form = 2; me.ap = 0; theme(2); me.pose = { ...GOD }; me.play('idle'); }
const KNEEL = { ...IDLE, torso: 28, head: 14, aF: 40, fF: 80, aB: 30, fB: 70, tL: -50, kL: -80, tR: 70, kR: -10, y: 6 };
function cutPose(t) {
  if (t < CUT.gather) return { ...KNEEL, y: 6 + Math.sin(t / 3) * 1.5, glow: t > 40 };
  if (t < CUT.burst) { const u = ease(clamp((t - CUT.gather) / 40, 0, 1)); return { ...IDLE, torso: lerp(28, -8, u), head: lerp(14, -14, u), aF: lerp(40, 110, u), fF: lerp(80, 120, u), aB: lerp(30, 110, u), fB: lerp(70, 120, u), tL: -30, kL: -4, tR: 34, kR: 22, glow: 1, shout: t > CUT.gather + 20, y: -Math.min(14, (t - CUT.gather) * .25) }; }
  return { ...GOD, glow: 1 };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--;
  if (t < CUT.burst && t % 8 === 0) { hum(); shake = 3; kdots(me.x + rnd(-40, 40), GY - rnd(10, 120), 10, 30, 22); smoke(me.x + rnd(-24, 24), GY - 6, 3); }
  if (t > 10 && t < CUT.burst && t % 14 === 0) { let px = me.x, py = 0; const s = cut.cracks.length % 2 ? 1 : -1; cut.cracks.push(Array.from({ length: 5 }, () => [px += s * rnd(10, 28), py = clamp(py + rnd(-3, 8), 0, 26)])); } // mặt đất nứt dần ra hai phía
  if (t === CUT.gather) { thud(.6); flash = 6; shake = 8; zapSfx(); }
  if (t === CUT.burst) { flash = 16; shake = 22; thud(1); whoosh(); burstFx(me.x, GY - 90, 150, true); crack(me.x, true, WIND); debris(me.x, GY - 6, 14); }
  if (t === CUT.wear) { goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Quyền lực thuộc về ta.', 90); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // cột aura đen xanh lá sau lưng lúc tụ lực
  if (!cut) return; const t = cut.t, k = clamp((t - 8) / 30, 0, 1) * clamp((CUT.end - t) / 24, 0, 1), x = me.x;
  g.globalAlpha = .5 * k; g.fillStyle = BLK; g.fillRect(x - 56 - Math.sin(t / 4) * 6, 0, 112 + Math.sin(t / 4) * 12, GY); g.globalAlpha = .45 * k; g.fillStyle = WIND; g.fillRect(x - 22, 0, 44, GY); g.globalAlpha = 1;
  for (let i = 0; i < 14; i++) { const q = (t * 3 + i * 23) % 170; g.globalAlpha = k * (1 - q / 170); g.fillStyle = KDC[i % 5]; g.fillRect(x + Math.sin(i * 2.3) * 64 | 0, GY - q | 0, 4, 4); } g.globalAlpha = 1;
}
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cloakDraw(x, y, k, al) { // áo choàng đen có mũ trùm: bùng ra từ lưng rồi bao phủ cả người
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k * .82, k * .82); g.globalAlpha = al;
  shape('M0,-196 Q-34,-186 -44,-150 Q-72,-120 -86,-40 Q-104,-4 -124,2 L-62,14 L-30,2 L0,14 L30,2 L62,14 L124,2 Q104,-4 86,-40 Q72,-120 44,-150 Q34,-186 0,-196 Z', '#05080a', WIND, 3);
  shape('M-24,-170 Q0,-188 24,-170 Q30,-138 0,-124 Q-30,-138 -24,-170 Z', '#010202', null);
  if (k > .7) for (const ex of [-10, 10]) { disc(ex, -150, 5, WIND); disc(ex, -150, 2.4, '#e8fff0'); }
  stroke('M-60,-60 Q-70,-20 -96,0', VIOLET, 2); stroke('M60,-60 Q70,-20 96,0', VIOLET, 2);
  g.restore();
}
function cutDraw() {
  const t = cut.t, x = me.x; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (const pts of cut.cracks) { let q = [x, 0]; pts.forEach((n, i) => { line(q[0], GY + q[1], n[0], GY + n[1], 6 - i, '#04100a'); line(q[0], GY + q[1], n[0], GY + n[1], Math.max(1, 2 - i * .3), WIND); q = n; }); }
  const open = clamp((t - CUT.gather) / (CUT.burst - CUT.gather), 0, 1), close = t >= CUT.wear ? clamp((CUT.end - 20 - t) / 40, 0, 1) : 1;
  if (t >= CUT.gather) cloakDraw(x, GY, (t < CUT.burst ? ease(open) : 1) * (t >= CUT.wear ? 1 + (1 - close) * .3 : 1), t >= CUT.wear ? close * .9 : 1);
  for (let i = 0; i < 46; i++) { const an = i * .71 + t * .11, r = t < CUT.burst ? 150 - (t % 70) * 1.5 + i % 5 * 8 : 40 + (t - CUT.burst) * 3 + i % 7 * 6, a = t < CUT.burst ? 1 : clamp(1 - (t - CUT.burst) / 70, 0, 1); g.globalAlpha = a * .9; g.fillStyle = KDC[i % 5]; g.fillRect(x + Math.cos(an) * r | 0, GY - 80 + Math.sin(an) * r * .6 | 0, 3, 3); } g.globalAlpha = 1; // chấm Kirby xoáy dày đặc
  bars(clamp(t / 16, 0, 1) * clamp((CUT.end - t) / 12, 0, 1));
  if (t > 20 && t < CUT.burst) cineText(t < CUT.gather ? 'Cái bóng… đang trỗi dậy.' : 'Áo choàng bung ra.', 400, 412, 22, '#d8fff0', clamp((t - 20) / 8, 0, 1));
  if (t >= CUT.wear) { const u = clamp((t - CUT.wear) / 12, 0, 1), o = clamp((CUT.end - t) / 12, 0, 1); cineText('DOOM HẮC ÁM', 400, 200, 56, '#54ff9a', u * o); cineText('KhoaX · dạng 2', 400, 232, 16, '#ffffff', u * o); }
  g.restore();
}
/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đấm thẳng → móc phải → đá quét → trực quyền (xa: tia nhỏ)'], ['W+J', 'wj', 'Thượng Quyền'], ['S+J', 'sj', 'Đạp Chấn Hắc Khí'], ['K J', 'kj', 'Cước Trên Không'], ['U', 'u', 'Tia Dark Magic'], ['W+U', 'wu', 'Ảnh Bộ Liên Kích'], ['S+U', 'su', 'Hút Hắc Khí'],
  ['I', 'i', 'Liên Hoàn Hắc Quyền (1 vạch)'], ['W+I', 'wi', 'Bão Chấm Kirby (1 vạch)'], ['S+I', 'tf', 'Biến Doom Hắc Ám (3 vạch)'], ['L', 'dash', 'Lướt Bóng'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M2 = [['J', 'j', 'Chưởng Tối → Vuốt Tối → Cước Bóng Tối → Chưởng Xung Kích (xa: cầu tối)'], ['W+J', 'wj', 'Thăng Thiên Chưởng'], ['S+J', 'sj', 'Đất Nứt Giáng'], ['K J', 'kj', 'Giáng Bóng Tối'], ['U', 'u', 'Chưởng Cầu Năng Lượng'], ['W+U', 'wu', 'Cột Sáng Hủy Diệt'], ['S+U', 'su', 'Lướt Bóng Tối'],
  ['I', 'i', 'Mưa Cầu Hắc Ám (1 vạch)'], ['S+I', 'si', 'Tia Beam Quét Màn (3 vạch)'], ['L', 'dash', 'Bóng Tối Bước'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M3 = M2;
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || n === 'wj' || SP.includes(n) || ['i', 'si', 'wi'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') { // J+K (hoặc S+I): bấm cùng lúc nên cho phép khi vừa bật nhảy hoặc vừa ra cú đấm đầu
    const justJ = me.an === 'j1' && me.t < 9, justK = me.an === 'jump' && me.t < 12;
    return free || justJ || justK || canCancel('i') ? transform() : undefined;
  }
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: KhoaX học sinh' : 'Dạng 2: Doom Hắc Ám';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => n === 'guard' ? 0 : k === 'K' ? (me.vy = 8.4, go('jump')) : act(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Thẳng dạng 2: Doom', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if (k === 'J') act(key.S ? 'sj' : 'j');
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W ? 'wi' : 'i');
  if (k === 'K') { if (FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); } }
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { // dạng 1: hành lang tối ánh xanh ngọc; dạng 2: đêm đen xanh lá, trời bão
  STYLE.stage(bgc, { sky: ['#0b1514', '#10201d', '#162b27', '#1d3832', '#26463e', '#305a50'], sun: [610, 110, 36, '#b8ffd8'], far: '#15302a', near: '#0b1c19', win: ['#39e08a', '#ff9ad5'], lit: .3, ground: ['#16231f', '#39e08a', '#24382f'], star: '#d8fff0' });
  STYLE.stage(bgc2, { sky: ['#010403', '#03100a', '#061a10', '#0a2416', '#0e301e', '#143c28'], sun: [610, 100, 46, '#54ff9a'], far: '#06180f', near: '#020a06', win: ['#54ff9a', '#0a2416'], lit: .12, ground: ['#07140d', '#54ff9a', '#0c2418'], star: '#b6ffd8' });
}
function auraBack(a) { // khói dark magic rò rỉ quanh chân kèm chấm Kirby; dạng 2 thêm tàn sáng xanh bay lên
  if (['down', 'lose'].includes(a.an) || cut) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  for (let i = 0; i < 5; i++) { const q = (T * 1.1 + i * 19) % 80, px = x + Math.sin(i * 2.1 + T / 18) * 30, py = y - 6 - q; g.globalAlpha = .7 * (1 - q / 80); disc(px, py, 5 * (1 - q / 100) + 1.5, WIND); disc(px, py, 3.6 * (1 - q / 100) + .6, BLK); }
  for (let i = 0; i < 4; i++) { const q = (T * 1.5 + i * 23) % 70; g.globalAlpha = 1 - q / 70; disc(x + Math.sin(i * 3.3 + T / 14) * 38, y - 10 - q, 1.8, KDC[(i + (T >> 3)) % 5]); }
  g.globalAlpha = 1;
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } gainAp(me);
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Đủ 3 vạch! S+I biến Doom Hắc Ám', 110); } if (!r) warned = '';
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
  if (me.form === 1) { g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#eaf8ff'; g.fillText(me.en >= 300 ? 'ĐỦ 3 VẠCH · S+I BIẾN DOOM' : 'NĂNG LƯỢNG ' + Math.floor(me.en) + '/300', 20, 59); }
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

