// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của Anh Hùng Trái Đất (Shadow Break).
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : LORD; }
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
    this.pose = mix(this.from, { ...this.base(), ...k[1] }, ease(clamp(this.ft / Math.min(k[0], k[0] > 30 ? 14 : 7), 0, 1)));
    if (a.air) this.pose.air = true;
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const s = pixelBody(this.pose, this.form, tint);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); STYLE.draw(g, off); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 140, 2: 160 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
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
  for (const [o, c] of [[1, '#0a0b0e'], [0, me && me.form === 2 ? '#ffb0b8' : '#bfe8ff']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- hình hiệu ứng ---------- */
const fwd = (f, a) => f > 0 ? a : Math.PI - a; // lật góc theo hướng mặt
function burstFx(x, y, r, two) { add(14, t => { const q = ease(t / 14); ring(x, y, r * q, Math.max(1, 9 - t * .7), two ? RED : WIND); ring(x, y, r * q * .7, Math.max(1, 5 - t * .4), two ? VIOLET : WHITE); for (let i = 0; i < 14; i++) { const a = i * .449; line(x + Math.cos(a) * r * q * .6, y + Math.sin(a) * r * q * .6, x + Math.cos(a) * r * (q * 1.25 + .1), y + Math.sin(a) * r * (q * 1.25 + .1), Math.max(1, 5 - t / 3), i % 2 ? (two ? RED : WIND) : (two ? EMBER : GOLD)); } }); }
function streaks(a) { const x = a.x, f = a.face, two = a.form === 2; add(9, t => { for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 14 - i * 16, x - f * (110 + i * 13), GY - a.alt - 14 - i * 16, Math.max(.6, 3 - t / 3), i % 2 ? (two ? 'rgba(255,58,74,.7)' : 'rgba(143,216,255,.7)') : 'rgba(234,248,255,.7)'); }); }
function bubble(a, text, col = '#eaf8ff') { const x = a.x + 30 * a.face, y = GY - 140; add(60, t => { const al = pop(t, 60); g.globalAlpha = al; g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(text).width + 20; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - 22, w + 4, 30); g.fillStyle = col; g.fillRect(x - w / 2, y - 20, w, 26); g.fillStyle = OUT; g.textAlign = 'center'; g.fillText(text, x, y - 1); g.textAlign = 'left'; g.globalAlpha = 1; }); }
const handAt = a => { const h = a.pose.hand || [30, -110]; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
// dư ảnh đứng lại tại chỗ rồi mờ dần
function afterImage(a, life = 24, tint) { const x = a.x, pose = { ...a.pose }, face = a.face, form = a.form; tint = tint || (form === 2 ? 'rgb(190,24,50)' : 'rgb(110,196,255)');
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
    add(60, t => { if (done) return; const al = clamp(1 - Math.abs(x - x0) / s.reach, .2, 1); g.globalAlpha = al; for (let i = 0; i < 3; i++) crescent(x - f * i * 10, y, 22 - i * 4, fwd(f, 0), 7, i ? WIND : WHITE, 'rgba(58,168,240,.45)'); for (let i = 1; i < 5; i++) line(x - f * (i * 14), y - 12 + i * 6, x - f * (i * 14 + 26), y - 12 + i * 6, 2, 'rgba(234,248,255,.6)'); g.globalAlpha = 1; },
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
  /* ----- dạng 2 ----- */
  // Bổ Địa: nứt đất, nổ lửa đỏ vàng
  if (e.slam) { const sx = a.x + 70 * f; crack(sx, true); debris(sx, GY - 6, 8); shake = Math.max(shake, 16); thud(.9); for (let i = 0; i < 4; i++) pillarFx(sx + i * 22 * f, 70 + i * 16, 22); embers(sx, GY - 20, 14, f, EMBER); }
  // Địa Liệt Trảm: đường nứt chạy tới, ba cột lửa liên tiếp
  if (e.rift) { const x0 = a.x + 40 * f; thud(.7); shake = Math.max(shake, 10); crack(x0, false);
    add(30, t => { const len = Math.min(300, t * 12); g.globalAlpha = clamp((30 - t) / 10, 0, 1); for (let i = 0; i < len; i += 10) { const y = GY + 2 + Math.sin(i * .3) * 3; line(x0 + i * f, y, x0 + (i + 10) * f, GY + 2 + Math.sin((i + 10) * .3) * 3, 4, i % 20 ? RED : EMBER); } g.globalAlpha = 1; }, null, 1);
    [110, 200, 290].forEach((o, k) => add(9 + k * 8, () => { }, t => { if (t !== 8 + k * 8) return; const px = clamp(a.x + o * f, 40, W - 40); pillarFx(px, 220, 30); thud(.6); shake = Math.max(shake, 10); debris(px, GY - 6, 5);
      if (Math.abs(tg.x - px) < 58 && (tg.alt || 0) < 90 && strike(ghostAt(a, px - 30 * f), [k === 2 ? 46 : 34, 9999, 4, k === 2 ? 'launch' : 0, 1], 'burst') && k === 2) fling(tg, 3 * f, 12); })); }
  // Lôi Hỏa Xung Thiên: cột lửa đỏ tím, kéo địch lên không
  if (e.rise) { const px = a.x; pillarFx(px + 20 * f, 260, 36); for (let i = 0; i < 3; i++) add(20, t => bolt(px, GY, px + (i - 1) * 30, GY - 200, t + i * 9, 2), null);
    if (strike(a, [e.rise[0], 160, 0, 'launch'], 'j')) { a.hold = 50; const id = a.grab = (a.grab || 0) + 1;
      add(50, () => { }, () => { if (a.grab !== id || !(a.hold > 0)) return; tg.alt = Math.max(0, a.alt - 6); tg.x = clamp(a.x + 62 * a.face, 70, W - 70); }); } }
  if (e.airSlash) { const [dmg, last] = e.airSlash; zapSfx();
    if (strike(a, [dmg, 175, last ? 8 : 0, last ? 'down' : 'soft', 1], 'j') && last) { a.hold = 0; a.grab = 0; fling(tg, 5 * f, -5, { bounces: 1 }); crack(tg.x, true); }
    if (last) { a.hold = 0; a.grab = 0; } }
  // Huyết Nguyệt Trảm: lưỡi bán nguyệt đỏ đen bay xa, xuyên qua mục tiêu
  if (e.moon) { const s = e.moon, [x0, y0] = handAt(a); let x = x0 + 20 * f, hitDone = false, done = false; const y = y0 - 6; whoosh();
    add(120, t => { if (done) return; crescent(x, y, 40, fwd(f, 0), 14, RED, BLK, '#ffd0c0'); g.globalAlpha = .5; crescent(x - f * 18, y, 36, fwd(f, 0), 10, PURP, 'rgba(20,6,10,.4)'); crescent(x - f * 34, y, 30, fwd(f, 0), 8, CRIM, 'rgba(20,6,10,.3)'); g.globalAlpha = 1; if (t % 3 === 0) bolt(x - 10 * f, y - 30, x - 10 * f, y + 30, t, 1.4, RED); },
      t => { if (done) return; x += s.sp * f;
        if (!hitDone && Math.abs(tg.x - x) < 40 && (tg.alt || 0) < 120 && tg.an !== 'dash' && tg.hp > 0) { hitDone = true; strike(ghostAt(a, x - 40 * f), [s.dmg, 120, 8, 0], 'shot'); burstFx(x, y, 60, true); }
        if (x < -60 || x > W + 60) done = true; }); }
  // Thuấn Sát Huyết Lôi: hoá tia sét đỏ, khóa mục tiêu ở tầm trung
  if (e.flashStep) { const from = a.x, d = Math.abs(tg.x - a.x), lock_ = d < e.flashStep && tg.hp > 0, side = tg.x > a.x ? 1 : -1;
    a.x = clamp(lock_ ? tg.x - 76 * side : a.x + 300 * f, 70, W - 70); if (lock_) a.face = side; const to = a.x; zapSfx(); whoosh();
    add(14, t => { for (let i = 0; i < 3; i++) bolt(from, GY - 60 - i * 14, to, GY - 66 + i * 10, t * 3 + i, 3 - i * .6, i ? RED : '#ffe0d8'); }); }
  if (e.crit) add(16, t => { if (!a.landed) return; const [cx, cy] = chest(tg); g.globalAlpha = 1 - t / 16; line(cx - 50, cy - 50, cx + 50, cy + 50, 8, RED); line(cx - 50, cy - 50, cx + 50, cy + 50, 3, '#ffe0d8'); g.globalAlpha = 1; if (t === 1) { bubble(a, 'CHÍ MẠNG!', '#ffd0c0'); flash = 5; fling(tg, 9 * a.face, 7); } });
  // Bộc Phá Hào Quang: vòng lửa đỏ tím quanh người, đẩy lùi mọi kẻ áp sát
  if (e.nova) { const x = a.x, y = GY - 60; thud(1); shake = Math.max(shake, 18); flash = 5; crack(x, true);
    add(24, t => { const k = ease(t / 24); g.globalAlpha = 1 - k * .8; ring(x, y, 20 + 170 * k, Math.max(1, 14 - t / 2), RED); ring(x, y, 10 + 130 * k, Math.max(1, 8 - t / 3), PURP); for (let i = 0; i < 12; i++) flame(x + Math.cos(i * .524) * (30 + 150 * k), GY + 4, 60 * (1 - k) + 20, 16, i * 4 + t / 2, 1 - k); for (let i = 0; i < 4; i++) bolt(x, y, x + Math.cos(i * 1.57 + t / 4) * 170 * k, y + Math.sin(i * 1.57 + t / 4) * 90 * k, t + i, 2); g.globalAlpha = 1; });
    if (strike(a, [52, 180, 20, 'launch', 1], 'burst')) fling(tg, 11 * (tg.x > a.x ? 1 : -1), 7); }
  // Crimson Shatter: chém chữ X, rồi nổ năng lượng đỏ đen diện rộng
  if (e.xslash) { const [dmg, last] = e.xslash, [cx, cy] = chest(tg); zapSfx();
    add(30, t => { if (!a.landed && !last) return; g.globalAlpha = clamp((30 - t) / 14, 0, 1); for (const [w, c] of [[10, RED], [3, '#ffe0d8']]) { line(cx - 60, cy - 60, cx + 60, cy + 60, w, c); if (last) line(cx + 60, cy - 60, cx - 60, cy + 60, w, c); } g.globalAlpha = 1; });
    strike(a, [dmg, 190, 0, 'soft', 1], 'j'); }
  if (e.blast) { const [cx] = chest(tg), y = GY - 70; thud(1); hum(); flash = 10; shake = Math.max(shake, 24); crack(cx, true); debris(cx, GY - 6, 12);
    add(30, t => { const k = ease(t / 30), fade = 1 - k; g.globalAlpha = fade; disc(cx, y, 30 + 120 * k, 'rgba(154,60,255,.35)'); disc(cx, y, 20 + 90 * k, RED); disc(cx, y, 10 + 60 * k, BLK); ring(cx, y, 40 + 160 * k, Math.max(1, 10 - t / 3), '#ffe0d8'); for (let i = 0; i < 6; i++) bolt(cx, y, cx + Math.cos(i * 1.05) * 170 * k, y + Math.sin(i * 1.05) * 110 * k, t + i, 2); g.globalAlpha = 1; });
    if (Math.abs(tg.x - cx) < 140 && strike(ghostAt(a, cx - 40 * f), [e.blast, 9999, 16, 'launch', 1], 'burst')) fling(tg, 13 * f, 10); }
  // Di chuyển siêu thanh: sét đỏ dọc thân, vòng sóng siêu thanh phía trước húc văng địch
  if (e.sonic) { let hit = false; whoosh(); zapSfx();
    add(12, t => { const x = a.x + 40 * a.face, y = GY - a.alt - 56; g.globalAlpha = 1 - t / 12; for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? RED : '#ffe0d8'; g.lineWidth = 3 - i * .6; g.beginPath(); g.ellipse(x + i * 10 * a.face, y, 10 + i * 6, 46 + i * 8, 0, 0, 6.283); g.stroke(); } for (let i = 0; i < 2; i++) bolt(a.x - 60 * a.face, y - 20 + i * 40, a.x + 20 * a.face, y - 10 + i * 20, t + i * 5, 2, RED); g.globalAlpha = 1; },
      () => { if (hit || a.an !== 'dash') return; const d = (tg.x - a.x) * a.face; if (d > -10 && d < 70 && (tg.alt || 0) < 60 && tg.an !== 'dash' && tg.hp > 0) { hit = true; if (strike(a, [30, 9999, 14, 'launch', 1], 'burst')) fling(tg, 10 * a.face, 6); } }); }
  if (e.ultStart) startUlt(a);
}

/* ---------- cảnh biến hình: đứng yên tụ khí, mặt đất nứt toác, lửa đỏ tím bùng lên, tóc dựng ngược nhuộm đỏ ---------- */
// 1. trên sân: gió xanh trắng xoáy vào người, đá vụn bay lơ lửng  2. đất nứt, ánh đỏ rỉ ra từ khe nứt  3. cận mặt: mắt hoá đỏ, tóc dựng ngược
// 4. trên sân: cột lửa đỏ tím bùng lên bao quanh người  5. thẻ tên
const CUT = { gather: 80, crack: 140, face: 196, wear: 222, end: 280 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CUT.crack - 20 : 0 }; seenCut = true; fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Thức Tỉnh';
}
function goForm2() { me.form = 2; me.ap = 0; me.pose = { ...LORD }; me.play('idle'); }
const GATHER = { ...IDLE, torso: 2, head: 10, aF: 8, fF: 30, aB: 2, fB: 24, tL: -24, kL: 2, tR: 26, kR: 14, fist: 1, angry: 1 }; // đứng tấn, hai nắm tay siết hai bên, cúi đầu
function cutPose(t) {
  if (t < CUT.crack) return { ...GATHER, y: Math.sin(t / 3) * .8 };
  if (t < CUT.face) return { ...GATHER, head: lerp(10, -6, clamp((t - CUT.crack) / 40, 0, 1)), glow: (t - CUT.crack) / (CUT.face - CUT.crack) };
  return { ...GATHER, head: -16, torso: -6, aF: 40, fF: 50, aB: 30, fB: 40, shout: 1, glow: 1 };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t === 2) thud(.2); if (t % 20 === 0 && t < CUT.crack) whoosh();
  if (t === CUT.gather || t === CUT.gather + 22 || t === CUT.gather + 44) { shake = 14; thud(.8); crack(me.x + (t === CUT.gather ? 0 : t === CUT.gather + 22 ? -60 : 60), true); debris(me.x, GY - 6, 6); }
  if (t > CUT.gather && t < CUT.crack && t % 6 === 0) { hum(); shake = Math.max(shake, 5); }
  if (t === CUT.face) { shake = 26; thud(1); flash = 8; crack(me.x, true); debris(me.x, GY - 6, 14); }
  if (t > CUT.face && t < CUT.wear && t % 4 === 0) { hum(); zapSfx(); shake = Math.max(shake, 10); }
  if (t === CUT.wear) { flash = 16; shake = 16; goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Đây mới là… Shadow Break.', 100); buttons(); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // gió xoáy vào người (tụ khí), ánh đỏ dưới khe nứt, lửa đỏ tím bùng lên sau lưng
  if (!cut) return; const t = cut.t, x = me.x;
  if (t < CUT.face) { const k = clamp(t / 30, 0, 1), red = clamp((t - CUT.gather) / 60, 0, 1);
    for (let i = 0; i < 5; i++) { const r = 110 - ((t * 2 + i * 22) % 100); g.globalAlpha = k * .8; windArc(x, GY - 60, r, T / 7 + i * 1.3, T / 7 + i * 1.3 + 1.6, 3, red > .5 ? (i % 2 ? RED : PURP) : (i % 2 ? WIND : WHITE), .9); }
    for (let i = 0; i < 8; i++) { const q = (t * 1.2 + i * 17) % 120; g.globalAlpha = k * (1 - q / 120); box(x + Math.sin(i * 2.3) * 80, GY - q, 4 + (i % 3) * 2, 4 + (i % 3) * 2, '#4a4048'); } // đá vụn bay lên
    if (red) { g.globalAlpha = red * .6; for (let i = -4; i <= 4; i++) flame(x + i * 26, GY + 6, 30 + red * 50 * (1 - Math.abs(i) / 5), 14, i * 5 + t / 3, red * .7); }
    g.globalAlpha = 1; return; }
  const k = clamp((t - CUT.face) / 10, 0, 1) * clamp((CUT.end - t) / 20, 0, 1);
  for (let i = -6; i <= 6; i++) flame(x + i * 13, GY + 6, 170 + Math.abs(Math.sin(i + t / 8)) * 110 - Math.abs(i) * 14, 26, i * 7 + t / 2, k * .9);
}
function zoomed(k, cy, form) { stamp({ ...me.pose, x: 0, air: false }, form, 400, cy, me.face, k); }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cutDraw() {
  const t = cut.t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (t >= CUT.wear) { // bước ra: thẻ tên
    const u = clamp((t - CUT.wear) / 14, 0, 1), out_ = clamp((CUT.end - t) / 12, 0, 1), x = me.x < 400 ? 590 : 210;
    bars(out_ * .8); line(x - 150 * u, 205, x + 150 * u, 205, 2, RED); cineText('Awakened Form', x, 192, 34, '#ffe0d8', u * out_); cineText('Anh Hùng Trái Đất · dạng 2', x, 230, 16, '#ff9aa4', u * out_);
    g.restore(); return;
  }
  if (t >= CUT.face) { // trên sân: cột lửa đỏ tím bùng lên, sét tím đánh tứ phía
    const q = (t - CUT.face) / (CUT.wear - CUT.face), x = me.x, y = GY - 70;
    g.fillStyle = `rgba(20,2,6,${.5 * clamp(q * 4, 0, 1)})`; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) bolt(x, y, x + Math.cos(i * 1.05 + t / 6) * 260, y + Math.sin(i * 1.05 + t / 6) * 130, t + i, 3, i % 2 ? VIOLET : RED);
    ring(x, y, 40 + q * 260, 4, RED);
    cineText('HAAAAAA!', 400, 400, 30, '#ffd0c0', 1);
    if (t > CUT.wear - 8) { g.fillStyle = `rgba(255,224,216,${(t - CUT.wear + 8) / 8})`; g.fillRect(0, 0, W, H); }
    bars(1); g.restore(); return;
  }
  if (t >= CUT.crack) { // cận mặt: mắt hoá đỏ, tóc dựng ngược nhuộm đỏ
    const u = (t - CUT.crack) / (CUT.face - CUT.crack), k = 5.6 + u * 1.2; g.fillStyle = '#060204'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) disc(400, 210, 280 - i * 40, `rgba(255,58,74,${(.015 + i * .012) * u})`);
    for (let i = 0; i < 9; i++) flame(50 + i * 88, H + 20, 160 * u + 40, 30, i * 5 + t / 3, u * .8);
    zoomed(k, 240 + 166 * k, u > .55 ? 2 : 1);
    if (u > .3) for (let i = 0; i < 2; i++) bolt(i ? 760 : 40, 0, 400 + (i ? 160 : -160), 260, t + i * 9, 3, VIOLET);
    cineText(u < .5 ? 'Đủ rồi…' : '', 400, 420, 26, '#e8eef6', clamp(u * 8, 0, 1) * clamp((.5 - u) * 10, 0, 1));
    if (t > CUT.face - 8) { g.fillStyle = `rgba(255,58,74,${(t - CUT.face + 8) / 10})`; g.fillRect(0, 0, W, H); }
    bars(1); g.restore(); return;
  }
  // trên sân: tụ khí, đất nứt dần
  const k = clamp(t / 20, 0, 1); bars(k);
  cineText(t < CUT.gather ? '…' : 'Mặt đất… đang rung.', 400, 400, 24, '#d8e8f6', clamp((t - 10) / 10, 0, 1));
  g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đánh thường (bấm liên tục)'], ['W+J', 'wj', 'Thượng Quyền'], ['S+J', 'sj', 'Đạp Chấn'], ['K J', 'kj', 'Liên Cước Trên Không'], ['U', 'u', 'Phá Không Kích'], ['W+U', 'wu', 'Ảnh Bộ Liên Kích'], ['S+U', 'su', 'Hấp Dẫn Xung Kích'], ['I', 'i', 'Break Impact'], ['J+K', 'tf', 'Biến hình'], ['L', 'dash', 'Lướt Dư Ảnh'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Choáng'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Huyết Kiếm (bấm liên tục)'], ['W+J', 'wj', 'Lôi Hỏa Xung Thiên'], ['S+J', 'sj', 'Địa Liệt Trảm'], ['K J', 'kj', 'Huyết Kiếm Giáng Không'], ['U', 'u', 'Huyết Nguyệt Trảm'], ['W+U', 'wu', 'Thuấn Sát Huyết Lôi'], ['S+U', 'su', 'Bộc Phá Hào Quang'], ['I', 'i', 'Crimson Shatter'], ['S+I', 'si', 'Cataclysm'], ['L', 'dash', 'Di Chuyển Siêu Thanh'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Trạng Thái Thường' : 'Dạng 2: Awakened Form';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => k ? act(n) : me.set()[n] && go(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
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
function stage() { // sân chung: shared/style.js. Dạng 1 đêm xanh sáng trăng, dạng 2 trời đỏ máu, trăng đỏ
  STYLE.stage(bgc, { sky: ['#16294a', '#1f3a63', '#2b4f7d', '#3f6a96', '#5c87ad', '#7fa3c0'], sun: [610, 120, 40, '#eaf6ff'], far: '#1d3050', near: '#121d33', win: ['#bfe6ff', '#3a5a80'], lit: .32, ground: ['#2a3340', '#8fd8ff', '#3c4655'], star: '#dff2ff' });
  STYLE.stage(bgc2, { sky: ['#0d0206', '#1a050c', '#2a0812', '#3d0c1a', '#541226', '#6e1a34'], sun: [610, 96, 34, '#ff3a4a'], far: '#2a0a14', near: '#14050a', win: ['#ff3a4a', '#5a1030'], lit: .35, ground: ['#1a0a10', '#ff3a4a', '#3a1020'], star: '#ffb0c0' });
}
function auraBack(a) { // dạng 1: gió xanh trắng xoáy quanh chân. Dạng 2: lửa đỏ tím bốc quanh người, sét tím lóe
  if (['down', 'lose'].includes(a.an)) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  if (a.form === 1) { g.globalAlpha = .55; for (let i = 0; i < 3; i++) windArc(x, y - 10 - i * 18, 40 - i * 6, T / 9 + i * 2, T / 9 + i * 2 + 2.4, 2, i % 2 ? WHITE : WIND, .35); g.globalAlpha = 1; return; }
  for (let i = -3; i <= 3; i++) flame(x + i * 12, y + 4, 70 + ((T * 2 + i * 23) % 40) - Math.abs(i) * 8, 16, i * 5 + T / 6, .55);
  if (T % 40 < 3) bolt(x - 30, y - 120, x + 30, y - 20, T, 2, VIOLET);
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
  if (dark) { g.fillStyle = two || (cut && cut.t > CUT.gather) ? `rgba(16,2,6,${Math.min(.72, dark / 14)})` : `rgba(4,8,16,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 40) | 0, GY - 1, 80, 4); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) auraBack(me); if (!cut) ghosts(me); me.draw(); if (!cut) handWisps(me);
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 80 - q, 14 + q, 2, i % 2 ? RED : WIND); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = two ? `rgba(255,224,216,${Math.min(.75, (flash - 8) / 8)})` : `rgba(234,248,255,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
