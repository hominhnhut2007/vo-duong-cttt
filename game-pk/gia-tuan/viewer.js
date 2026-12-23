// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của Gia Tuấn. Dạng 1 khối rubik; dạng 2 là giấc mơ ngẫu nhiên: Anh Hùng Trái Đất hoặc Adam.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];
let DREAM = 'hero'; // giấc mơ đang nhập: 'hero' | 'adam'
const vform = a => a.form === 1 ? 1 : DREAM === 'adam' ? 3 : 2; // dạng vẽ trong rig
const ghostTint = a => a.form === 1 ? 'rgb(90,150,255)' : DREAM === 'adam' ? 'rgb(90,200,90)' : 'rgb(110,170,255)';

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return IDLES[vform(this)]; }
  set() { return this.form === 1 ? A1 : DREAM === 'adam' ? A3 : A2; }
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
  still() { // đã về dáng đứng: vẽ đúng ảnh mẫu từng điểm ảnh
    const own = (((window.CHINH || {}).tuan || {})[this.form] || {}).idle; return !own && this.an === 'idle' && (this.pose.cube ?? 1) > .5 && BODY.near(this.pose, vform(this));
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const f = vform(this), st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0; // nhịp thở: thân và đầu nhích 1 điểm ảnh, lệch pha nhau
    if (f === 2 && this.cT !== T) { const X = this.x + (this.pose.x || 0) * SPRK * this.face, Y = this.alt || 0, v = clamp((X - (this.cX ?? X)) * this.face, -9, 9), u = clamp(Y - (this.cY ?? Y), -9, 9); this.cX = X; this.cY = Y; this.cT = T; this.cape = lerp(this.cape || 0, -v * 5 + u * 3 - (this.an === 'run' ? 8 + Math.sin(T / 4) * 7 : 0), .22); } // áo choàng bay ngược hướng đi
    const s = pixelBody(st ? { ...IDLES[f], x: this.pose.x } : this.pose, f, tint, { still: st, bob: w(ph), nod: w(ph - .7), cape: this.cape || 0 }); if (st) { const K = BODY.skel(IDLES[f], f); this.pose.hand = K.hand.map(q => q / SPRK); this.pose.hand2 = K.hand2.map(q => q / SPRK); }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -BODY.SX, -BODY.SY); octx.restore(); if (this.pose.prone && !(this.alt > 0)) octx.clearRect(0, GY + 3, W, H); /* nằm, lộn: áo choàng trải trên mặt đất, không chọc xuống dưới */
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); /* dán 1:1, không thu phóng */ g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 140, 2: 160 };
function reset(form = 1, dream) { if (dream) DREAM = dream; theme(form, DREAM); if (form === 2) dreamStage(); ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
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
  if (e.sp) { const [x, y] = handAt(a); sparks(x + 18 * f, y, DREAM === 'adam' ? '#3cae4a' : GOLD, 10); }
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
  if (e.ultStart) startUlt(a);
}

/* ---------- cảnh biến hình: nằm ngủ, bong bóng giấc mơ phóng to, luân phiên hai giấc mơ, rồi Gia Tuấn trong giấc mơ trúng nhảy ra đánh tiếp ---------- */
const CUT = { bubble: 50, zoom: 96, roll: 136, back: 296, out: 324, wear: 352, end: 410 };
const DREAM_NAME = { hero: 'Anh Hùng Trái Đất', adam: 'Adam' };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CUT.bubble - 30 : 0, dream: Math.random() < .5 ? 'hero' : 'adam', scene: '' }; seenCut = true; fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Ngủ Mơ';
}
function goForm2() { me.form = 2; me.ap = 0; theme(2, DREAM); dreamStage(); me.pose = { ...IDLES[vform(me)] }; me.play('idle'); }
const LIE = { ...IDLE, rot: -90, x: -88, y: 81, torso: 0, head: 0, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104, fist: 0, blink: 1, cube: 0 };
function cutPose(t) { return t >= CUT.out ? { ...LIE, al: 0 } : { ...LIE, y: 62 + Math.sin(t / 14) }; }
const bub = () => [clamp(me.x - 105 * me.face, 100, 700), GY - 110];
function bubbleAt(t) { // [tâm x, tâm y, bán kính] của bong bóng giấc mơ
  const [bx, by] = bub(), BR = 62, py = by - 20;
  if (t < CUT.bubble || t >= CUT.out) return null;
  if (t < CUT.zoom) return [bx, py, BR * ease((t - CUT.bubble) / (CUT.zoom - CUT.bubble))];
  if (t < CUT.roll) { const u = ease((t - CUT.zoom) / (CUT.roll - CUT.zoom)); return [lerp(bx, 400, u), lerp(py, 225, u), lerp(BR, 600, u)]; }
  if (t < CUT.back) return [400, 225, 600];
  const u = ease((t - CUT.back) / (CUT.out - CUT.back)); return [lerp(400, bx, u), lerp(225, py, u), lerp(600, BR, u)];
}
function sceneAt(t) { // hai giấc mơ đổi qua lại, đổi càng lúc càng thưa rồi dừng ở giấc mơ đã chọn
  const r = t - CUT.roll, S = [0, 10, 22, 36, 52, 72, 96, 124]; let i = 0; while (i + 1 < S.length && r >= S[i + 1]) i++;
  return Math.min(i, cut.dream === 'hero' ? 6 : 7) % 2 ? 'adam' : 'hero';
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t % 44 === 20 && t < CUT.zoom) hum();
  if (t === CUT.bubble) thud(.2); if (t === CUT.zoom || t === CUT.back) whoosh();
  if (t >= CUT.roll && t < CUT.back) { const sc = sceneAt(t); if (sc !== cut.scene) { cut.scene = sc; flash = 3; shake = 6; thud(.25); } }
  if (t === CUT.out) { flash = 8; shake = 10; thud(.6); const [bx, by] = bub(); burstFx(bx, by - 20, 80, cut.dream === 'adam'); }
  if (t === CUT.wear) { flash = 14; shake = 16; DREAM = cut.dream; goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say(DREAM === 'hero' ? 'Vì Trái Đất!' : 'Giấc mơ này… hơi lạnh nhỉ.', 100); buttons(); dust(me.x, GY, 14, 0, 9); crack(me.x, false, WIND); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // chữ Z bay lên khi đang ngủ
  if (!cut || cut.t >= CUT.zoom && cut.t < CUT.back || cut.t >= CUT.out) return; const [bx, by] = bub();
  for (let i = 0; i < 3; i++) { const q = (cut.t * 1.2 + i * 24) % 72; g.globalAlpha = Math.min(1, q / 10) * (1 - q / 72); g.font = `800 ${12 + i * 3}px "Segoe UI",sans-serif`; g.fillStyle = '#eaf2ff'; g.fillText('Z', bx + 24 + Math.sin(q / 9 + i) * 8, by + 70 - q); } g.globalAlpha = 1;
}
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }

/* ---- hai giấc mơ, vẽ trong khung vuông 560×560 tâm ở gốc (bong bóng bán kính 280) ---- */
const bands = (cols, y0, y1) => cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(-300, y0 + (y1 - y0) * i / cols.length, 600, (y1 - y0) / cols.length + 1); });
function apple(x, y, r) { disc(x, y + 1, r + 2, OUT); disc(x, y + 1, r, '#d8342b'); disc(x - r * .35, y - r * .1, r * .26, '#ff9a8a'); line(x, y - r + 2, x + 2, y - r - 5, 2, '#5a3a20'); disc(x + 5, y - r - 3, 3, '#3cae4a'); }
function earth(x, y, r) { disc(x, y, r + 2, OUT); disc(x, y, r, '#2f6fe0'); disc(x - r * .3, y - r * .2, r * .45, '#3cae4a'); disc(x + r * .4, y + r * .35, r * .3, '#3cae4a'); disc(x + r * .1, y - r * .62, r * .22, '#f4f4f0'); }
function sat(x, y, f) { box(x - 7, y - 4, 14, 8, '#cfd6e2'); box(x - 17, y - 3, 8, 6, '#2f6fe0'); box(x + 9, y - 3, 8, 6, '#2f6fe0'); disc(x + f * 9, y, 2.5, '#ffd24a'); }
function ufoDraw(x, y) { g.fillStyle = OUT; g.beginPath(); g.ellipse(x, y, 44, 14, 0, 0, 6.3); g.fill(); g.fillStyle = '#9aa3b8'; g.beginPath(); g.ellipse(x, y, 41, 11, 0, 0, 6.3); g.fill(); g.fillStyle = '#7ad8ff'; g.beginPath(); g.ellipse(x, y - 8, 18, 12, 0, Math.PI, 0); g.fill(); disc(x - 24, y + 2, 3, '#ffd24a'); disc(x, y + 5, 3, '#ffd24a'); disc(x + 24, y + 2, 3, '#ffd24a'); }
function martian(x, y, s, t, hit) { // người Sao Hỏa: da đỏ cam, đầu to, hai râu
  g.save(); g.translate(x + (hit ? 14 : 0), y + Math.sin(t / 5) * 2); g.scale(s, s);
  box(-14, -28, 9, 28, '#9a3a24'); box(5, -28, 9, 28, '#9a3a24'); box(-20, -66, 40, 42, '#c85a34'); box(-34, -62, 14, 8, '#b84a2a'); box(20, -64, 20, 8, '#b84a2a');
  box(30, -72, 14, 14, '#333a48'); // súng tia
  disc(0, -96, 34, OUT); disc(0, -96, 32, '#d86a3c'); disc(-12, -98, 9, '#06060a'); disc(12, -98, 9, '#06060a'); disc(-10, -101, 2.5, '#fff'); disc(14, -101, 2.5, '#fff'); box(-8, -82, 16, 3, '#6a2414');
  line(-16, -124, -26, -146, 3, OUT); disc(-26, -148, 5, '#ffd24a'); line(16, -124, 26, -146, 3, OUT); disc(26, -148, 5, '#ffd24a');
  g.restore();
}
function sceneDraw(kind, t) {
  const GRY = 70; let r = 11; const q = () => (r = r * 16807 % 2147483647) / 2147483647;
  if (kind === 'hero') {
    bands(['#0c0e2a', '#14173c', '#241a4a', '#3a1c48', '#5a2040', '#7a2a3a'], -300, GRY); for (let i = 0; i < 40; i++) { const x = q() * 560 - 280, y = q() * 220 - 280; g.fillStyle = '#ffe9c0'; g.fillRect(x | 0, y | 0, 2, 2); }
    earth(-170, -150, 46); ring(-170, -150, 56, 2, 'rgba(143,216,255,.5)');
    g.fillStyle = '#8a3a24'; g.fillRect(-300, GRY, 600, 160); for (let i = 0; i < 7; i++) { g.fillStyle = '#5a2216'; g.beginPath(); g.ellipse(-250 + i * 85, GRY + 18 + (i % 3) * 22, 30, 7, 0, 0, 6.3); g.fill(); }
    const c = t % 80, punch = c > 34 && c < 46, rec = c > 38 && c < 54;
    const pose = punch ? { ...IDLES[2], ...CROSS, x: 20, torso: 24, cube: 0 } : c > 24 && c <= 34 ? { ...IDLES[2], torso: -8, aF: -10, fF: 80, aB: 60, fB: 110, cube: 0 } : { ...IDLES[2], y: -Math.round(Math.abs(Math.sin(t / 10)) * 1.4) * 2, cube: 0 };
    stamp(pose, 2, -60 + (punch ? 10 : 0), GRY, 1, .55); martian(100, GRY, .65, t, rec);
    if (c > 56 && c < 76) line(100, GRY - 80, 100 - (c - 56) * 14, GRY - 80 + Math.sin(c) * 4, 4, '#ff5a5a'); // tia súng bị chặn
    if (rec) { ring(60, GRY - 80, (c - 38) * 2.4, 3, '#fff'); line(40, GRY - 100, 80, GRY - 60, 4, '#ffd24a'); line(80, GRY - 100, 40, GRY - 60, 4, '#ffd24a'); }
  } else {
    bands(['#6fb8f0', '#8cc8f4', '#a6d6f6', '#c0e2f8', '#d4ecf8', '#e4f4fa'], -300, GRY); disc(150, -160, 36, '#fff2a8'); disc(150, -160, 26, '#fffbd0');
    for (const [cx, cy, rr] of [[-150, -170, 24], [-60, -190, 18], [50, -140, 20]]) { disc(cx, cy, rr, '#fff'); disc(cx + rr * .8, cy + 4, rr * .8, '#fff'); disc(cx - rr * .8, cy + 5, rr * .7, '#fff'); }
    g.fillStyle = '#5ab04a'; g.fillRect(-300, GRY, 600, 160); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#4a9a3c' : '#6ac05a'; g.fillRect(-300, GRY + 4 + i * 16, 600, 6); }
    box(-210, GRY - 150, 26, 150, '#6a4a2a'); for (const [cx, cy, rr] of [[-198, GRY - 190, 62], [-150, GRY - 160, 46], [-246, GRY - 160, 46], [-198, GRY - 230, 40]]) { disc(cx, cy, rr + 2, OUT); disc(cx, cy, rr, '#3cae4a'); disc(cx - 10, cy - 10, rr * .5, '#5acc5a'); }
    disc(-120, GRY - 100, 6, '#d8342b'); disc(-248, GRY - 120, 6, '#d8342b');
    const bx = 40, seat = GRY - 35; box(bx - 74, seat, 148, 10, '#8a5a30'); box(bx - 64, seat + 10, 10, 31, '#5a3a20'); box(bx + 54, seat + 10, 10, 31, '#5a3a20'); box(bx - 74, seat - 44, 148, 8, '#8a5a30'); box(bx - 64, seat - 36, 8, 36, '#5a3a20'); box(bx + 56, seat - 36, 8, 36, '#5a3a20');
    stamp({ ...IDLES[3], torso: 0, head: Math.sin(t / 30) * 3, tL: 90, kL: 0, tR: 90, kR: 0, aF: 14, fF: 30, aB: 8, fB: 24, fist: 0, cube: 0 }, 3, bx, GRY, 1, .55);
    const lf = (t * .8) % 120; g.fillStyle = '#3cae4a'; g.fillRect(-200 + lf * 1.4 + Math.sin(lf / 8) * 14, -10 + lf * 1.1, 6, 4); // lá rơi
    const bd = (t * 1.5) % 360; g.fillStyle = '#222'; g.fillRect(-300 + bd, -80 + Math.sin(bd / 12) * 10, 6, 2); g.fillRect(-296 + bd, -83 + Math.sin(bd / 12 + 1) * 10, 4, 2); // chim bay
  }
}
function drawBubble(cx, cy, r, kind, t) {
  if (r < 2) return; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 6.284); g.clip(); g.translate(cx, cy); g.scale(r / 280, r / 280); sceneDraw(kind, t); g.restore();
  g.strokeStyle = '#ffffff'; g.lineWidth = Math.min(6, 2 + r / 60); g.beginPath(); g.arc(cx, cy, r, 0, 6.284); g.stroke(); g.globalAlpha = .6; g.strokeStyle = '#bfe0ff'; g.beginPath(); g.arc(cx, cy, r + 3, -2.6, -1.4); g.stroke(); g.globalAlpha = 1;
}
function cutDraw() {
  const t = cut.t, B = bubbleAt(t), face = me.face; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (B) {
    const kind = t < CUT.roll ? 'hero' : t < CUT.back ? sceneAt(t) : cut.dream;
    if (t < CUT.zoom) { const [bx, by] = bub(); for (let i = 0; i < 3; i++) { const u = clamp((t - CUT.bubble) / 10 - i * .25, 0, 1); disc(lerp(bx + 22, bx + 4, i / 3) + 2, lerp(by + 58, by + 20, i / 3) + 2, 3 + i * 2, '#0a0b0e'); disc(lerp(bx + 22, bx + 4, i / 3), lerp(by + 58, by + 20, i / 3), (3 + i * 2) * u, '#ffffff'); } }
    drawBubble(B[0], B[1], B[2], kind, t);
    if (t >= CUT.roll && t < CUT.back) cineText('Giấc mơ: ' + DREAM_NAME[kind], 400, 382, 26, '#ffffff', clamp((t - CUT.roll) / 8, 0, 1) * clamp((CUT.back - t) / 10, 0, 1));
  }
  if (t >= CUT.out) { // nhảy ra khỏi bong bóng, đáp xuống chỗ đang nằm
    const [bx, by] = bub(), u = clamp((t - CUT.out) / (CUT.wear - CUT.out), 0, 1), x = lerp(bx, me.x, u), y = lerp(by - 20, GY, u) - Math.sin(u * Math.PI) * 70;
    if (u < 1) stamp(u < .85 ? { ...IDLES[cut.dream === 'adam' ? 3 : 2], ...JUMP.k[1][1], air: true, cube: 0 } : { ...IDLES[cut.dream === 'adam' ? 3 : 2], cube: 0 }, cut.dream === 'adam' ? 3 : 2, x, y + (u < .85 ? 100 : 0) * lerp(.2, SPRK, u), face, lerp(.2, SPRK, u));
    if (t < CUT.out + 16) ring(bx, by - 20, (t - CUT.out) * 6, Math.max(1, 6 - (t - CUT.out) / 3), '#ffffff');
  }
  if (t >= CUT.wear) { const u = clamp((t - CUT.wear) / 14, 0, 1), out_ = clamp((CUT.end - t) / 12, 0, 1), x = me.x < 400 ? 590 : 210; bars(out_ * .8); line(x - 150 * u, 205, x + 150 * u, 205, 2, RED); cineText(DREAM_NAME[DREAM], x, 192, 32, '#ffffff', u * out_); cineText('Gia Tuấn · dạng 2', x, 230, 16, GOLD, u * out_); }
  else bars(clamp(t / 20, 0, 1));
  if (t < CUT.bubble) cineText('Zzz…', 400, 400, 24, '#d8e8f6', clamp((t - 10) / 10, 0, 1));
  g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đánh thường (bấm liên tục)'], ['W+J', 'wj', 'Thượng Quyền Khối'], ['S+J', 'sj', 'Cột Rubik'], ['K J', 'kj', 'Liên Cước Trên Không'], ['U', 'u', 'Tách Khối'], ['W+U', 'wu', 'Xoay Tầng'], ['S+U', 'su', 'Lồng Rubik'], ['I', 'i', 'Giải Rubik'], ['J+K', 'tf', 'Biến hình: ngủ mơ'], ['L', 'dash', 'Trượt Dép'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Choáng'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Đánh thường (bấm liên tục)'], ['W+J', 'wj', 'Vút Lên Bầu Trời'], ['S+J', 'sj', 'Rung Chấn Địa Cầu'], ['K J', 'kj', 'Cước Siêu Âm'], ['U', 'u', 'Vệ Tinh Hộ Thể'], ['W+U', 'wu', 'Sao Băng Giáng'], ['S+U', 'su', 'Khiên Trái Đất'], ['I', 'i', 'Đĩa Bay Sập Xuống'], ['S+I', 'si', 'Pháo Quỹ Đạo'], ['L', 'dash', 'Bay Lướt'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M3 = [['J', 'j', 'Đánh thường (bấm liên tục)'], ['W+J', 'wj', 'Đu Dây Leo'], ['S+J', 'sj', 'Cỏ Mọc'], ['K J', 'kj', 'Đá Chim Én'], ['U', 'u', 'Ném Táo'], ['W+U', 'wu', 'Trườn Như Rắn'], ['S+U', 'su', 'Cám Dỗ'], ['I', 'i', 'Bão Lá Cấm'], ['S+I', 'si', 'Vườn Địa Đàng'], ['L', 'dash', 'Chạy Tung Tăng'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || n === 'wj' || SP.includes(n) || ['i', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') { // J+K (hoặc S+I): bấm cùng lúc nên cho phép khi vừa bật nhảy hoặc vừa ra cú đấm đầu
    const justJ = me.an === 'j1' && me.t < 9, justK = me.an === 'jump' && me.t < 12;
    return free || justJ || justK || canCancel('i') ? transform() : undefined;
  }
  if (n === 'wi') n = me.form === 1 ? 'i' : 'si'; // dạng 1 chỉ có I; dạng 2 W+I cũng ra đại tất sát
  if (n === 'i' && me.form === 2 && key.W) n = 'si';
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (me.an === 'wj' && me.form === 1 && me.landed && me.i >= 2 && me.alt > 20) return go('kj'); // nối combo trên không
    if (key.W && (free || canCancel('wj'))) n = 'wj';
    else { if (m) { if (+m[1] < 4) buf = 'j' + (+m[1] + 1); return; }
      if (free) { me.ult = 1; aim(); go('j1'); } return; }
  }
  // Bộc Phá Hào Quang: dùng được cả khi đang bị đánh để thoát combo, tốn 1 vạch
  if (n === 'su' && me.form === 2 && ['hit', 'launch', 'stun'].includes(me.an) && me.hp > 0) {
    if (me.en < 100) return say('Thoát combo cần 1 vạch', 50);
    me.en -= 100; me.brk = 30; me.alt = me.vy = 0; me.slide = 0; me.pose = { ...me.pose, x: 0, y: 0, rot: 0 }; aim(); go('su'); return;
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Khối Rubik' : 'Dạng 2: Giấc mơ ' + DREAM_NAME[DREAM];
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : DREAM === 'adam' ? M3 : M2).forEach(([k, n, l]) => mk(k, l, () => k ? act(n) : me.set()[n] && go(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Thẳng dạng 2: Anh Hùng', () => reset(2, 'hero')); mk('4', 'Thẳng dạng 2: Adam', () => reset(2, 'adam')); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2, 'hero'); if (k === '4') reset(2, 'adam'); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if (k === 'J') { if (key.K && me.form === 1) act('tf'); else act(key.S ? 'sj' : 'j'); }
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W ? 'wi' : 'i');
  if (k === 'K') { if (key.J && me.form === 1) act('tf'); else if (FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); } }
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
const DREAM_STAGE = {
  hero: { sky: ['#0c0e2a', '#14173c', '#241a4a', '#3a1c48', '#5a2040', '#7a2a3a'], sun: [610, 96, 34, '#8fd8ff'], far: '#3a1420', near: '#241018', win: ['#ffd24a', '#5a2040'], lit: .1, ground: ['#4a2216', '#c8603a', '#6a3020'], star: '#ffe9c0' },
  adam: { sky: ['#6fb8f0', '#8cc8f4', '#a6d6f6', '#c0e2f8', '#d4ecf8', '#e4f4fa'], sun: [610, 96, 38, '#fff2a8'], far: '#7fb87a', near: '#4f9a58', win: ['#7fb87a', '#4f9a58'], lit: 0, ground: ['#4a8a40', '#a8e080', '#5a9a4c'] }
};
function dreamStage() { STYLE.stage(bgc2, DREAM_STAGE[DREAM]); }
function stage() { // sân chung: shared/style.js. Dạng 1 đêm xanh sáng trăng; dạng 2 đổi theo giấc mơ (Sao Hỏa hoặc công viên)
  STYLE.stage(bgc, { sky: ['#16294a', '#1f3a63', '#2b4f7d', '#3f6a96', '#5c87ad', '#7fa3c0'], sun: [610, 120, 40, '#eaf6ff'], far: '#1d3050', near: '#121d33', win: ['#bfe6ff', '#3a5a80'], lit: .32, ground: ['#2a3340', '#8fd8ff', '#3c4655'], star: '#dff2ff' });
  dreamStage();
}
function auraBack(a) { // dạng 1: gió xanh trắng quanh chân. Dạng 2: sao vàng bay lên (hero) hoặc lá rơi (Adam)
  if (['down', 'lose'].includes(a.an) || cut) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  if (a.form === 1) { g.globalAlpha = .55; for (let i = 0; i < 3; i++) windArc(x, y - 10 - i * 18, 40 - i * 6, T / 9 + i * 2, T / 9 + i * 2 + 2.4, 2, i % 2 ? WHITE : WIND, .35); g.globalAlpha = 1; return; }
  for (let i = 0; i < 6; i++) { const q = (T * 1.2 + i * 17) % 90, px = x + Math.sin(i * 2.1 + T / 18) * 36, py = y - 10 - q; g.globalAlpha = .85 * (1 - q / 90); if (DREAM === 'adam') { g.fillStyle = i % 2 ? '#3cae4a' : '#7ad86a'; g.fillRect(px | 0, py | 0, 5, 3); } else disc(px, py, 2.4, i % 2 ? GOLD : WHITE); } g.globalAlpha = 1;
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } gainAp(me);
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Đủ 3 vạch! Bấm J+K', 110); } if (!r) warned = '';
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
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 2 ? 4.6 : 4.4), 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * (me.form === 2 ? 30 : 24), 70, W - 70);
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
  if (me.form === 1) { g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#eaf8ff'; g.fillText(me.en >= 300 ? 'ĐỦ 3 VẠCH · J+K BIẾN HÌNH' : 'NĂNG LƯỢNG ' + Math.floor(me.en) + '/300', 20, 59); }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return;
  const e = $('p-en'), ok = me.en >= 300; e.classList.toggle('on', ok); const s = e.lastElementChild, txt = ok ? 'Bấm J+K' : `${Math.floor(me.en)}/300`; if (s.textContent !== txt) s.textContent = txt;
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

