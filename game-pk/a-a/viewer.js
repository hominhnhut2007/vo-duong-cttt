// Nhân vật, trọng tài của trang xem, sự kiện đòn đánh và phím bấm của A À. Chiêu ở chieu.js, biến hình ở mo.js.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'], NO = 50; // NO: đủ chừng này nộ thì biến hình được (thanh nộ đầy 100)
const ghostTint = a => a.form === 1 ? 'rgb(120,190,110)' : 'rgb(180,130,255)';
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.ctx = 0; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return IDLES[this.form]; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut) { this.pose = cutPose(cut.t); return; } // cảnh biến hình tự điều khiển dáng
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; this.pose = this.t < 8 ? mix(this.pose, q, .35) : q; return; }
    if (this.i < 0 || !a.k[this.i] || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next); else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i]; if (!k) return; this.ft++; this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, k[0], k[2]); if (a.air) this.pose.air = true;
  }
  still() { const own = (((window.CHINH || {}).aa || {})[this.form] || {}).idle, p = this.pose; return !own && this.an === 'idle' && !p.cam && (window.MOTION ? MOTION.hold(this, BODY.near(p, this.form)) : BODY.near(p, this.form)); } // đã về dáng đứng: dán đúng ảnh mẫu
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const f = this.form, p = this.pose;
    if (f === 2 && this.cT !== T) { const X = this.x + (p.x || 0) * SPRK * this.face, Y = this.alt || 0, v = clamp((X - (this.cX ?? X)) * this.face, -9, 9), u = clamp(Y - (this.cY ?? Y), -9, 9); this.cX = X; this.cY = Y; this.cT = T; const dich = v * 6 - u * 3 + (this.an === 'run' ? 16 + Math.sin(T / 4) * 6 : 0) + 9 + Math.sin(T / 22) * 5; this.capeV = (this.capeV || 0) * .74 + (dich - (this.cape || 0)) * .09; this.cape = clamp((this.cape || 0) + this.capeV, -30, 78); } // áo choàng như con lắc có hãm: trễ, vung quá đà rồi mới lặng, bay ngược hướng đi
    const st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0, s = pixelBody(st ? Object.assign(p, IDLES[f], { x: p.x }) : p, f, tint, { still: st, bob: w(ph), nod: w(ph - .7), cape: this.cape || 0 });
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); if (this.chon) { octx.beginPath(); octx.rect(0, 0, W, GY + 3 - (this.alt || 0)); octx.clip(); } octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -BODY.SX, -BODY.SY); if (p.cam) doCam(octx, p, f, tint); octx.restore();
    if (p.rot && Math.abs(p.rot) > 60 && Math.abs(p.rot) < 120 && !(this.alt > 0)) octx.clearRect(0, GY + 4, W, H); // nằm: áo choàng trải trên mặt đất
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}
/* đồ cầm ở tay xa: gốc toạ độ ở điểm chạm đất, đã lật theo hướng mặt. 1 súng lục, 2 đại pháo, 3 lôi đao, 4 súng máy */
function doCam(q, p, f, tint) {
  const x = p.hand[0] * SPRK, y = p.hand[1] * SPRK, a = (90 - (p.goc ?? 90)) * R, o = (X, Y, w, h, c) => { q.fillStyle = tint || c; q.fillRect(X, Y, w, h); }; q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(a);
  if (p.cam === 1) { o(-3, -6, 17, 7, '#0c0e12'); o(-2, -5, 15, 4, '#5a6472'); o(-2, -5, 15, 1.5, '#a4b0c0'); o(-2, 0, 6, 8, '#0c0e12'); o(-1, 0, 4, 7, '#6a4426'); }
  if (p.cam === 4) { o(-20, -6, 48, 10, '#0c0e12'); o(-19, -5, 13, 8, '#7a4c28'); o(-6, -5, 18, 7, '#3c4452'); o(-6, -5, 18, 2, '#8a96a8'); o(12, -3, 15, 3, '#6a7686'); o(-1, 3, 6, 11, '#0c0e12'); o(0, 3, 4, 10, '#3c4452'); }
  if (p.cam === 2) { o(-34, -17, 78, 18, '#0c0e12'); o(-33, -16, 76, 16, '#3f5e34'); o(-33, -16, 76, 4, '#7ea05c'); o(-33, -4, 76, 4, '#273d22'); o(36, -20, 10, 24, '#0c0e12'); o(37, -19, 8, 22, '#5e7e44'); o(-38, -19, 7, 22, '#0c0e12'); o(-10, -18, 5, 19, '#ffd03e'); o(4, -25, 10, 8, '#0c0e12'); o(5, -24, 8, 5, '#ff5a3a'); }
  if (p.cam === 3) { o(-12, -3, 16, 6, '#0c0e12'); o(-11, -2, 14, 4, '#8e1522'); o(3, -7, 4, 14, '#ffd03e'); for (const [w, c] of [[7, '#12081e'], [5, '#8a4af0'], [2.4, '#ffffff']]) { q.fillStyle = tint || c; q.beginPath(); q.moveTo(7, -w); q.lineTo(62, -w * .8 - 3); q.lineTo(76, -5); q.lineTo(60, w); q.lineTo(7, w); q.fill(); } }
  q.restore();
}
const nongSung = (a, L = 14) => { if (!a.pose.hand) joints(a.pose, a.form); const h = a.pose.hand, k = (90 - (a.pose.goc ?? 90)) * R; return [a.x + (h[0] * SPRK + Math.cos(k) * L) * a.face, GY - a.alt + h[1] * SPRK + Math.sin(k) * L]; };

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 170, 2: 190 };
function reset(form = 1) { theme(form); ult = null; cam.t = 0; over = 0; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push(BOPHIM.goi({ t: 0, life, draw, tick, under }));
const foeOf = a => a === dm ? me : dm;
const pop = (t, life) => clamp(Math.min(t / 6, (life - t) / 6), 0, 1);

function sparks(x, y, c = '#dff6ff', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// trúng đòn ở trang xem (sân đấu thay bằng trọng tài chung)
function hurt(a, spec, tag) {
  let [dmg, range, kb, kind, all] = spec; const A = a === dm ? dm : me, v = A === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over) return;
  const soft = kind === 'soft'; if (soft) kind = 0; if (v.an === 'down' && !kind && !all) return; if (v.an === 'dash' || v === me && cut || (v.pose.al ?? 1) < .05 || v.brk > 0) return;
  A.landed = 1; const block = v.an === 'guard' && v.face === -a.face; if (A === me && combo >= 9) dmg *= .8; if (v.form === 2) dmg *= .85; if (block) dmg *= .15; dmg = Math.round(dmg); if (!block) trungNo(A, dmg);
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 4 + dmg * .12); const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 136 - t * .7, kind ? 3 : 2));
  if (block) { shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 80, '#9fd0ff', 7); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose'; v.face = all ? (v.x > a.x ? -1 : 1) : -a.face; v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70); if (kind === 'stun') kind = 0; if (!soft || FREE.includes(v.an)) v.play(kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; } if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}
/* ---------- nộ: mỗi đòn trúng tích nộ theo sát thương; dạng 2 hút 30% sát thương thành máu ---------- */
function trungNo(a, d) { // d: số máu địch vừa mất
  if (a.form === 1) { const c = a.ctx || 0; a.ctx = Math.min(100, c + 1.8 + d * .1); if (c < NO && a.ctx >= NO) say('Đủ nộ! Bấm J+K', 90); }
  else if (a.hp > 0) { const h = Math.min(1000 - a.hp, d * .3); if (h > 0) { a.hp += h; a.hut = (a.hut || 0) + h; } }
}
function gainAp(a) { a.ap = a.ctx || 0; }
function route(a = me) { return a.form === 1 && a.ctx >= NO ? { id: 'ctx', cost: 0 } : null; }
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#0a0b0e'], [0, me && me.form === 2 ? '#fff0b0' : '#ffe6a0']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- hình hiệu ứng ---------- */
const fwd = (f, a) => f > 0 ? a : Math.PI - a; // lật góc theo hướng mặt
function burstFx(x, y, r) { hitMark(x, y, clamp(r * .8, 34, 90), 1, PNOW()); sparks(x, y, WIND, 6); }
function streaks(a) { const x = a.x, f = a.face; add(9, t => { g.globalAlpha = .7; for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 14 - i * 16, x - f * (110 + i * 13), GY - a.alt - 14 - i * 16, Math.max(.6, 3 - t / 3), i % 2 ? WIND : WHITE); g.globalAlpha = 1; }); }
const handAt = a => { if (!a.pose.hand) joints(a.pose, a.form); const h = a.pose.hand; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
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
function power(x, y, dmg, form) {
  if (!BIG.includes(me.an) && !ult) { thud(clamp(dmg / 110, .1, .7)); shake = Math.max(shake, clamp(dmg / 7, 3, 9) | 0); punch(clamp(dmg / 900, .02, .07), 9, x, y); return; } // đòn thường: vệt chém nhỏ do impact() vẽ là đủ
  const heavy = dmg >= 40, two = form === 2, col = two ? RED : WIND, size = clamp(40 + dmg * .8, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, two ? '#fff0c0' : WHITE]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), two ? '#fff0c0' : WHITE); });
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

/* ---------- sự kiện của đòn đánh ---------- */
function strike(a, spec, tag = 'j') { const tg = foeOf(a), hp = tg.hp; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 74 - (tg.alt || 0), hard ? spec[0] : 10, a.form); return hard; }
function fire(a, e) {
  const tg = foeOf(a), f = a.face;
  if (e.say) { say(e.say); thud(.15); }
  if (e.hit) { if (e.choang) a.stunPlus = 27; const ok = strike(a, e.hit, 'j'); a.stunPlus = 0; // đòn J cuối: choáng 0,75 giây
    if (ok && e.choang) { const X = tg.x; add(40, t => { for (let i = 0; i < 4; i++) { const n = t * .16 + i * 1.571, x = tg.x + Math.cos(n) * 22, y = GY - (tg.alt || 0) - 138 + Math.sin(n) * 6; g.fillStyle = '#1a1216'; g.fillRect(x - 4 | 0, y - 4 | 0, 9, 9); g.fillStyle = i % 2 ? '#ffd84a' : '#ffffff'; g.fillRect(x - 2 | 0, y - 2 | 0, 5, 5); } }); } }
  if (e.loi) { const [x, y] = handAt(a), n = e.loi, sd = rnd(0, 99); zapSfx(); add(9, t => lowres(q => { for (let i = 0; i < n + 1; i++) zig(q, x - f * 10, y, x + f * (50 + n * 14) + (hash(i + sd) - .5) * 20, y + (i - n / 2) * 26, i * 3 + (t >> 1) + sd, 4 * (1 - t / 9) + 1, PAL.set, 14); }, 1 - t / 10)); }
  if (e.ban) banSung(a, e.ban);
  if (e.quet) add(16, t => lowres(q => { const u = ease(Math.min(1, (t + 1) / 5)), m = 1 - t / 16, L = []; for (let i = 0; i < 20; i++) { const n = -1.5 + 3 * i / 19, z = hash(i); L.push([a.x + f * (22 + Math.cos(n) * 104 * u + t * z * 1.6), GY - 8 + Math.sin(n) * 15 * u - t * (.4 + z), (7 + 11 * z) * m + 3, a.form === 2 ? 1.1 - t * .12 : 0, .8]); } KHI.ve(q, L, { m: a.form === 1 ? 'bui' : 'tim', t, dat: 1, al: .9 * m + .1 }); })); // bụi hất lên theo vòng quét
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 20 - i * 18, x - f * (54 - t * 5), GY - a.alt - 20 - i * 18, 2, i % 2 ? WIND : WHITE); } });
  if (e.upper) { const [x, y] = handAt(a); add(12, t => { g.globalAlpha = 1 - t / 12; for (let i = 0; i < 3; i++) line(x + f * (10 - i * 8), y + 30 + t * 2, x + f * (10 - i * 8), y - 40 - t * 4, 3 - i * .6, i % 2 ? WHITE : WIND); g.globalAlpha = 1; }); if (strike(a, [e.upper[0], 160, 2, 'launch'], 'j')) fling(tg, 2.5 * f, 12.5, { bounces: 1 }); }
  for (const k in KIT) if (e[k]) KIT[k](a, e);
}
/* J ở xa: bắn. Dạng 1 đạn súng lục, dạng 2 viên lôi đạn */
function banSung(a, d) {
  const f = a.face, two = a.form === 2, [x0, y0] = two ? handAt(a) : nongSung(a), tg = foeOf(a), y1 = GY - 74 - (tg.alt || 0), v = 30, n = Math.max(3, Math.abs(tg.x - x0) / v), vy = clamp((y1 - y0) / n, -14, 14); let x = x0, y = y0, het = 0; thud(.35); if (two) zapSfx();
  add(9, t => { const m = 1 - t / 9; KHI.sang(x0 + 14 * f, y0, 74 * m, two ? '#a070ff' : '#ff9a3c', .8 * m); lowres(q => { const L = []; KHI.loe(L, x0 + 2 * f, y0, f > 0 ? 0 : Math.PI, two ? 34 : 46, t, 9); KHI.ve(q, L, { m: two ? 'tim' : 'lua', t: t + x0, ro: .7 }); if (!two && t > 2) { const K = []; KHI.khoi(K, x0 + 12 * f, y0 - 4, 16, 6, t, 12, 3, f); KHI.ve(q, K, { m: 'bui', t, al: .5 }); } }); });
  if (!two) { let sx = x0 - 12 * f, sy = y0 - 4, vx = -2.4 * f, w = -5; add(26, () => { g.fillStyle = '#1a1216'; g.fillRect(sx - 3, sy - 2, 7, 5); g.fillStyle = '#ffd03e'; g.fillRect(sx - 2, sy - 1, 5, 3); }, () => { sx += vx; w += .5; sy = Math.min(GY - 2, sy + w); }); } // vỏ đạn
  add(40, t => { if (het) return; KHI.sang(x, y, two ? 52 : 34, two ? '#a070ff' : '#ffb050', .75); lowres(q => { const L = []; for (let i = 0; i < 8; i++) L.push([x - f * i * (two ? 7 : 8), y - vy * i * .25, (two ? 15 : 6) * (1 - i / 9), 1.3 - i * .12, 1]); KHI.ve(q, L, { m: two ? 'tim' : 'lua', t: t * 3, ro: two ? .8 : .3 }); if (two) zig(q, x - 58 * f, y - vy * 2, x, y, t, 2.4, PAL.set, 14); }); },
    () => { if (het) return; const o = x; x += v * f; y += vy; if ((tg.x - o) * f > -16 && (tg.x - x) * f < 16 && Math.abs(y - (GY - 74 - (tg.alt || 0))) < 78 && tg.hp > 0 && tg.an !== 'dash') { het = 1; const l = a.landed; hurt({ x: x - 50 * f, face: f, form: a.form, alt: a.alt }, [d, 140, 1, 0], 'shot'); a.landed = a.landed || l; sparks(x, y, two ? '#d0a8ff' : '#ffd84a', 7); } if (x < -90 || x > W + 90) het = 1; });
}
// cú va chạm: đường chém chữ thập, vòng sóng
function power(x, y, dmg, form) {
  if (!BIG.includes(me.an) && !ult) { thud(clamp(dmg / 110, .1, .7)); shake = Math.max(shake, clamp(dmg / 7, 3, 9) | 0); punch(clamp(dmg / 900, .02, .07), 9, x, y); return; } // đòn thường: vệt chém nhỏ do impact() vẽ là đủ
  const heavy = dmg >= 40, two = form === 2, col = two ? RED : WIND, size = clamp(40 + dmg * .8, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, two ? '#fff0c0' : WHITE]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), two ? '#fff0c0' : WHITE); });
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

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đánh thường (xa thì bắn)'], ['W+J', 'wj', 'Thượng Cước'], ['S+J', 'sj', 'Quét Trụ'], ['K J', 'kj', 'Đạp Xuống'], ['J+K', 'tf', 'Biến hình'], ['L', 'dash', 'Lướt Né'], ['', 'hit', 'Trúng đòn'], ['', 'launch', 'Văng, ngã, dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Đánh thường (xa thì bắn)'], ['W+J', 'wj', 'Lôi Cước Thăng Thiên'], ['S+J', 'sj', 'Lôi Quét'], ['K J', 'kj', 'Lôi Đạp'], ['L', 'dash', 'Lôi Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'launch', 'Văng, ngã, dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], TAM_BAN = 190; // J khi địch xa hơn TAM_BAN thì bắn
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { if (me.chain.includes(n)) return false; return /^j[\dr]$|^sj$/.test(me.an) && me.landed && (n === 'dash' || n === 'wj' || BIG.includes(n)); }
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an), xa = Math.abs(dm.x - me.x) > TAM_BAN; if (me.an === 'jump') return go('kj');
    if (key.W && (free || canCancel('wj'))) n = 'wj'; else { if (m) { if (+m[1] < 4) buf = 'j' + (+m[1] + 1); return; } if (me.an === 'jr') { buf = xa ? 'jr' : 'j1'; return; } if (free) { me.ult = 1; aim(); go(xa ? 'jr' : 'j1'); } return; }
  }
  if (!free && !canCancel(n) || !me.set()[n]) return; me.ult = 1; if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; }
  if (n === 'wj') me.vy = 7.8; if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; } go(n);
}
function fill() { me.en = 300; me.ctx = 100; gainAp(me); }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Chiến Sĩ' : 'Dạng 2: Thống Soái Tối Cao';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => k ? act(n) : me.set()[n] && go(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if ('JUIK'.includes(k)) BOPHIM.nut(k, key, act, () => { if (FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); } });
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { // sân riêng của trang xem
  STYLE.stage(bgc, { sky: ['#2a0c14', '#4a1418', '#7a2018', '#a8381c', '#d86a2a', '#ffb04a'], sun: [610, 96, 40, '#ffd84a'], far: '#5a1c1c', near: '#2c0e14', win: ['#ffd24a', '#7a2a24'], lit: .12, ground: ['#4a2c1a', '#ff9a4a', '#6a3a20'] });
  STYLE.stage(bgc2, { sky: ['#0a0414', '#160824', '#2a0e3c', '#441a5a', '#6a2a6a', '#b0502a'], sun: [400, 200, 70, '#12081e'], far: '#1c0a28', near: '#0c0414', win: ['#ffd24a', '#4a1c9a'], lit: .1, ground: ['#241018', '#ffb52e', '#3a1a20'], star: '#e6d4ff' });
}
function auraBack(a) { // dạng 1: bụi lửa bốc nhẹ; dạng 2: hào quang vàng sau lưng, sét vàng tím giật quanh người
  if (['down', 'lose'].includes(a.an) || cut || (a.pose.al ?? 1) < .3) return; const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  if (a.form === 1) { if ((a.ctx || 0) >= NO) { KHI.sang(x, y - 30, 88, '#ff7a28', .34 + .08 * Math.sin(T / 5)); lowres(q => { const L = []; for (const i of [-1, 0, 1]) KHI.ngon(L, x + i * 17, 62 + 14 * hash(i + 2), 22, T, i + 3, 1, y); KHI.ve(q, L, { m: 'lua', t: T, al: .8 }); for (let i = 0; i < 8; i++) { const u = (T * .016 + hash(i)) % 1; q.fillStyle = u < .5 ? '#ffe08a' : '#ff7a28'; q.fillRect(x + Math.sin(i * 2.1 + T / 18) * 32, y - u * 130, 3.5 * (1 - u) + 1, 3.5 * (1 - u) + 1); } }); } return; }
  /* dạng 2: lửa tím viền vàng liếm lên sau lưng, sét mảnh chạy trên người, đất dưới chân ánh lên */
  KHI.sang(x, y - 66, 128, '#7a3ce6', .42 + .06 * Math.sin(T / 9)); KHI.sang(x, y, 96, '#ffb040', .42, .22);
  lowres(q => { const L = [], G_ = []; for (let i = -2; i <= 2; i++) KHI.ngon(L, x + i * 15 - a.face * 5, 128 - Math.abs(i) * 24 + 12 * Math.sin(T / 11 + i), 34, T, i + 5, 1, y - 4); for (const i of [-1, 0, 1]) KHI.ngon(G_, x + i * 20 - a.face * 3, 46, 20, T * 1.2, i + 12, 1, y); KHI.ve(q, L, { m: 'tim', t: T, al: .62, ka: .25 }); KHI.ve(q, G_, { m: 'vang', t: T, al: .8, ka: .2 });
    for (let i = 0; i < 10; i++) { const u = (T * .012 + hash(i + 3)) % 1; q.fillStyle = i % 3 ? '#ffc858' : '#d0a8ff'; const z = 4 * (1 - u) + 1; q.fillRect(x + Math.sin(i * 2.4 + T / 21) * (26 + 20 * u), y - u * 170, z, z); }
    for (let i = 0; i < 2; i++) { const s = Math.floor(T / 4) + i * 31; if (hash(s) < .6) continue; const n = hash(s + 1) * 6.28, m = n + 1 + hash(s + 2); zig(q, x + Math.cos(n) * 26, y - 70 + Math.sin(n) * 56, x + Math.cos(m) * 38, y - 70 + Math.sin(m) * 66, s, 1.6, i % 2 ? PAL.vang : PAL.set, 12); } });
}
function handWisps() { }
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } gainAp(me);
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Đủ nộ! Bấm J+K', 110); } if (!r) warned = '';
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 200;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (stop > 0) { stop--; return; } stepPower(); if (me.brk > 0) me.brk--;
  if (cut) cutStep(); else {
    const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 2 ? 5.6 : 4.2), 70, W - 70); want('run'); } else want('idle'); } else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf); if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * (me.form === 2 ? 31 : 23), 70, W - 70); world();
  }
  if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; } if (dm.alt > 0) dm.alt = Math.max(0, dm.alt - 11);
  me.step(); dm.step(); for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hud() {
  const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#1c2028'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); };
  bar(20, 16, 330, 14, me.hp / 1000, '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1); for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, SKY); if (me.form === 1) bar(20, 51, 130, 5, me.ctx / 100, me.ctx >= NO ? '#ffd84a' : '#e8382a');
}
function panel() { }
function render() {
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(me.form === 2 ? bgc2 : bgc, 0, 0); if (dark) { g.fillStyle = `rgba(6,4,12,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const f of fx) if (f.under) f.draw(f.t); dm.draw('rgba(52,70,110,.5)'); auraBack(me); if (!cut) ghosts(me); me.draw(); if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (combo > 1) num(combo, W - 60, 92, 7); g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,248,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });

