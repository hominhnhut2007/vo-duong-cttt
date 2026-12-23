// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của Lê Khôi "The Blackout". Sân đấu (dau/arena.js) gọi các hàm ở đây.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.oc = 0; this.axeOut = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : OVER; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut && cut.t < CUT.out && this.form === 1) { this.pose = cutPose(cut.t); return; }
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; this.pose = this.t < 8 ? mix(this.pose, q, .35) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0, y: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i]; this.ft++;
    this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (a.air || k[1].air) this.pose.air = true;
  }
  still() { // dạng 2 đã về dáng đứng: vẽ đúng ảnh mẫu từng điểm ảnh
    const own = (((window.CHINH || {}).khoi || {})[2] || {}).idle; return this.form === 2 && !own && this.an === 'idle' && !this.axeOut && !this.pose.noAxe && BODY2.near(this.pose, 2);
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    if (this.form === 2) {
      const st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0, q = { ...(st ? { ...OVER, x: this.pose.x } : this.pose), oc: this.oc || 0, noAxe: this.axeOut || this.pose.noAxe }; // nhịp thở: thân và đầu nhích 1 điểm ảnh, lệch pha nhau
      const s = body2(q, tint, { still: st, bob: w(ph), nod: w(ph - .7) }), sm = g.imageSmoothingEnabled; this.pose.hand = q.hand;
      octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -BODY2.SX, -BODY2.SY); octx.restore();
      g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); /* dán 1:1, không thu phóng */ g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return;
    }
    HLATE = true; const s = pixelBody({ ...this.pose, oc: this.oc || 0, noAxe: this.axeOut || this.pose.noAxe }, this.form, tint); HLATE = false; const hp = HPASTE;
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); STYLE.draw(g, off);
    if (hp) { g.imageSmoothingEnabled = false; g.save(); g.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); g.scale(this.face, 1); g.translate(hp.x - SX, hp.y - SY); if (hp.a) g.rotate(hp.a); g.drawImage(hcv, -hp.ax, -hp.ay); g.restore(); } // đầu ảnh mẫu dán sau cùng, đúng từng pixel
    g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 150, 2: 150 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });
const foeOf = a => a === dm ? me : dm;
const pop = (t, life) => clamp(Math.min(t / 6, (life - t) / 6), 0, 1);

function sparks(x, y, c = '#bfefff', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// trúng đòn ở trang xem (sân đấu thay bằng trọng tài chung)
function hurt(a, spec, tag) {
  let [dmg, range, kb, kind, all] = spec;
  const A = a === dm ? dm : me, v = A === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over || ult && tag !== 'ult') return;
  const soft = kind === 'soft'; if (soft) kind = 0;
  if (v.an === 'down' && !kind && !all) return;
  if (v.an === 'dash' || (v === me && cut) || (v.pose.al ?? 1) < .05) return;
  A.landed = 1;
  const block = v.an === 'guard' && v.face === -a.face;
  if (A === me && !ult) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; dmg *= me.ult; }
  if (block) { dmg *= .15; if (v === me) v.oc = Math.min(3, v.oc + 1); } dmg = Math.round(dmg);
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 6 + dmg * .4); v.en = Math.min(300, v.en + 3);
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 206 - t * .7, kind ? 3 : 2));
  if (block) { punch(.03, 8, v.x, GY - 110); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 120, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if (kind === 'stun') { v.play(v.set().stun ? 'stun' : 'hit'); kind = 0; } else if (!soft || FREE.includes(v.an)) v.play(kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}
// không có thanh biến hình riêng: đầy 3 vạch năng lượng là biến hình (sân đấu dùng luật chung)
function gainAp() { }
function route(a = me) { return a.form === 1 && a.en >= 300 ? { id: 'ap', cost: 300 } : null; }
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#1a1024'], [0, '#bfefff']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- âm thanh tạo bằng code: tiếng rìu nặng, tiếng sét rít ---------- */
let ac = null, noise = null, lastSfx = 0;
function audioCtx() { const AC = window.AudioContext; if (!AC || window.DBG_HOLD) return null; ac = ac || new AC(); if (ac.state !== 'running') { ac.resume(); return null; } if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; }
function env(node, t, v, l) { const g_ = ac.createGain(); g_.gain.setValueAtTime(v, t); g_.gain.exponentialRampToValueAtTime(.001, t + l); node.connect(g_); g_.connect(ac.destination); }
function thud(power) {
  if (performance.now() - lastSfx < 55 || !audioCtx()) return; lastSfx = performance.now();
  const t = ac.currentTime, len = .1 + power * .34, vol = .2 + power * .36;
  const n = ac.createBufferSource(); n.buffer = noise; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(140, t + len); n.connect(lp); env(lp, t, vol, len); n.start(t); n.stop(t + len);
  const o = ac.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(28, t + len); env(o, t, vol * 1.4, len); o.start(t); o.stop(t + len);
}
function zapSfx(power = .5) { // tiếng sét: răng cưa rít xuống kèm tiếng nổ lách tách
  if (!audioCtx()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(90, t + .25 + power * .2); env(o, t, .06 + power * .1, .3 + power * .2); o.start(t); o.stop(t + .5);
  const n = ac.createBufferSource(); n.buffer = noise; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; n.connect(hp); env(hp, t, .25 + power * .3, .12 + power * .2); n.start(t); n.stop(t + .4);
}
function whoosh() { if (!audioCtx()) return; const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noise; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(1800, t + .22); n.connect(bp); env(bp, t, .4, .24); n.start(t); n.stop(t + .25); }

/* ---------- hình hiệu ứng ---------- */
function burstFx(x, y, r, c = '#ffffff') { add(14, t => { const q = ease(t / 14); ring(x, y, r * q, Math.max(1, 9 - t * .7), c); for (let i = 0; i < 14; i++) { const a = i * .449; line(x + Math.cos(a) * r * q * .6, y + Math.sin(a) * r * q * .6, x + Math.cos(a) * r * (q * 1.25 + .1), y + Math.sin(a) * r * (q * 1.25 + .1), Math.max(1, 5 - t / 3), c); } }); }
// vệt chém hình lưỡi liềm có tia sét chạy dọc mép
function slashFx(a, kind) {
  const x = a.x + 40 * a.face, y = GY - a.alt - 110, f = a.face, gold = a.form === 2;
  const [a0, a1, r] = kind === -1 ? [60, -80, 110] : kind === 2 ? [-120, 40, 120] : [-80, 60, 110];
  add(10, t => { g.save(); g.translate(x, y); g.scale(f, 1); g.globalAlpha = 1 - t / 10;
    arc(0, 0, r - 26, r, a0, a1, gold ? 'rgba(255,224,138,.85)' : 'rgba(143,224,255,.85)'); arc(0, 0, r - 10, r, a0, a1, '#ffffff');
    if (t < 6) for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, q = (a0 + (a1 - a0) * u) * R; bolt(Math.cos(q) * (r - 6), Math.sin(q) * (r - 6), Math.cos(q) * (r + 22), Math.sin(q) * (r + 22), 2, gold ? '#ffe08a' : '#8fe0ff', 3, 6); }
    g.restore(); });
}
// cột lôi phạt bổ từ trời xuống, rộng w
function pillar(x, w, life, k = 1) {
  add(life, t => { const u = t / life, al = u < .15 ? u / .15 : 1 - (u - .15) / .85;
    g.save(); g.globalAlpha = al * .55; g.fillStyle = '#5fc8ff'; g.fillRect(x - w * .8, -20, w * 1.6, GY + 20); g.globalAlpha = al; g.fillStyle = '#d8f6ff'; g.fillRect(x - w / 2, -20, w, GY + 20); g.fillStyle = '#ffffff'; g.fillRect(x - w / 5, -20, w / 2.5, GY + 20);
    for (let i = 0; i < 3 * k; i++) bolt(x + rnd(-w, w), -10, x + rnd(-w * .4, w * .4), GY - 10, 2 + k, '#8fe0ff', 9, 22);
    g.restore(); ring(x, GY, w * (1 + u * 3), Math.max(1, 8 - t / 3), '#bfefff'); });
}
// ném rìu: bay ra, xuyên qua địch, rồi sét kéo về tay
function throwAxe(a, power) {
  const f = a.face, tg = foeOf(a), x0 = a.x + 40 * f, y = GY - a.alt - 112, far = power === 2 ? 470 : 420, out_ = power === 2 ? 14 : 18, back = power === 2 ? 12 : 16;
  let hitOut = 0, hitBack = 0, px = x0; a.axeOut = 1; whoosh();
  add(out_ + back + 6, t => {
    const spin = t * .7; g.save(); g.translate(px, y); g.rotate(spin * f); if (a.form === 2) { g.scale(f, 1); BODY2.prop(g, 2, 'axe', 'spin', 90); BODY2.prop(g, 2, 'rune', 'spin', 90); } else { g.scale(f * 1.3, 1.3); axeDraw(1, 3, 1); } g.restore();
    if (t > out_) bolt(a.x + 30 * f, GY - a.alt - 112, px, y, 3, a.form === 2 ? '#ffe08a' : '#8fe0ff', 8, 10); // sét kéo về
  }, t => {
    if (t <= out_) px = x0 + far * f * ease(t / out_); else px = lerp(x0 + far * f, a.x + 30 * f, ease(clamp((t - out_) / back, 0, 1)));
    const near = Math.abs(tg.x - px) < 56 && (tg.alt || 0) < 150;
    if (near && t <= out_ && hitOut < power) { hitOut++; strike(a, [power === 2 ? 26 : 30, 9999, 2, 0, 1], 'recall'); }
    if (near && t > out_ && hitBack < power) { hitBack++; zapSfx(.4); if (strike(a, [power === 2 ? 28 : 32, 9999, 0, 0, 1], 'recall')) tg.x = clamp(tg.x - 26 * f, 70, W - 70); } // lúc về kéo địch lại gần
    if (t === out_ + back) { a.axeOut = 0; sparks(a.x + 30 * f, y, '#bfefff', 8); zapSfx(.3); }
  });
}

/* ---------- Overcharge: đánh trúng hoặc đỡ đòn tích 3 nấc sét trên thân rìu, nấc thứ 3 làm đòn kế tiếp gây tê liệt ---------- */
function strike(a, spec, tag = 'j') {
  const tg = foeOf(a), hp = tg.hp; let s = spec, charged = false;
  if (a.oc >= 3 && tag !== 'after' && tag !== 'ult') { s = [spec[0] + 12, spec[1], spec[2], spec[3] && spec[3] !== 'soft' ? spec[3] : 'stun', spec[4]]; charged = true; }
  hurt(a, s, tag); if (tg.hp >= hp) return false;
  const hard = tg.an !== 'guard';
  if (charged) { a.oc = 0; const [x, y] = chest(tg); zapSfx(.8); add(40, t => { chip('TÊ LIỆT', x, y - 70 - t * .4, 13, '#1c3c6a', '#bfefff', pop(t, 40)); if (t % 4 < 2) for (let i = 0; i < 3; i++) bolt(x + rnd(-30, 30), y - 50 + rnd(-20, 20), x + rnd(-30, 30), y + 30, 2, '#8fe0ff', 4, 8); }); }
  else if (tag !== 'after' && tag !== 'ult') a.oc = Math.min(3, (a.oc || 0) + 1);
  if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 104 - (tg.alt || 0), hard ? s[0] : 10, a.form);
  if (a.form === 2 && tag !== 'after' && tag !== 'ult' && hard) aftershock(a, s[0]); // dạng 2: dư chấn sét
  return hard;
}
function aftershock(a, dmg) { // một tia sét nhỏ giáng xuống chỗ địch ngay sau nhát chém
  const tg = foeOf(a);
  add(16, t => { if (t >= 9 && t < 14) bolt(tg.x + rnd(-6, 6), GY - 280, tg.x, GY - 60 - (tg.alt || 0), 3, '#ffe08a', 7, 14); }, t => { if (t === 10) strike(a, [Math.max(6, Math.round(dmg * .3)), 9999, 0, 'soft', 1], 'after'); });
}
function power(x, y, dmg, form) {
  const heavy = dmg >= 40, col = form === 2 ? '#ffe08a' : '#8fe0ff', size = clamp(40 + dmg, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), '#ffffff'); });
  if (heavy && y > GY - 190) dust(x, GY, 10, 0, 9);
}
function fling(tg, vx, vy, { bounces = 2 } = {}) {
  let alt = tg.alt || 1, n = 0, walls = 0, done = false; const id = tg.flingId = (tg.flingId || 0) + 1;
  add(120, () => { }, () => {
    if (done || tg.flingId !== id || tg.hp === undefined) return; vy -= .62; alt += vy; let x = tg.x + vx;
    if ((x <= 72 && vx < 0) || (x >= W - 72 && vx > 0)) { x = clamp(x, 72, W - 72); if (Math.abs(vx) > 4 && !walls++) { shake = 14; thud(.7); burstFx(x, GY - 90 - alt, 90, '#bfefff'); crack(x, false); } vx *= -.4; }
    if (alt <= 0) { alt = 0; if (++n > bounces || Math.abs(vy) < 3) done = true; else { shake = Math.max(shake, 10 - n * 4); thud(.4 / n); dust(x, GY, 10, 0, 10); vy = -vy * .45; vx *= .6; } }
    tg.x = x; tg.alt = alt;
  });
}

/* ---------- sự kiện của chiêu ---------- */
const chest = tg => [tg.x, GY - 110 - (tg.alt || 0)];
function fire(a, e) {
  const tg = foeOf(a), f = a.face;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) { const ok = strike(a, e.hit, 'j'); if (ok && e.hit[3] === 'launch' && e.uplift) fling(tg, 3 * f, 10, { bounces: 1 }); }
  if (e.slash) slashFx(a, e.slash);
  if (e.chop) { dust(a.x + 90 * f, GY, 8, 0, 8); crack(a.x + 90 * f, false); add(8, t => bolt(a.x + 90 * f, GY - 120, a.x + 90 * f + rnd(-10, 10), GY, 3, '#8fe0ff', 5, 8)); }
  if (e.uplift) { const x = a.x + 70 * f; add(12, t => bolt(x, GY, x + rnd(-14, 14), GY - 200 - t * 6, 3, a.form === 2 ? '#ffe08a' : '#8fe0ff', 7, 12)); zapSfx(.4); }
  if (e.sweep) { for (let i = 1; i <= 4; i++) dust(a.x + (20 + i * 36) * f, GY, 4, f, 7); add(9, t => { for (let i = 0; i < 2; i++) bolt(a.x + 30 * f, GY - 12, a.x + (180 - t * 4) * f, GY - 8 - i * 10, 2, '#8fe0ff', 6, 5); }); }
  if (e.throwAxe) throwAxe(a, e.throwAxe);
  if (e.leap) { whoosh(); dust(a.x, GY, 10, 0, 9); add(18, t => { for (let i = 0; i < 4; i++) line(a.x - 20 + i * 14, GY - 20 - t * 8, a.x - 20 + i * 14, GY - 80 - t * 8, 2, 'rgba(191,239,255,.6)'); }); }
  if (e.cleave) { // sóng xung kích hai bên mặt đất
    const x = a.x + 30 * f, big = e.cleave === 2; thud(1); zapSfx(.8); shake = big ? 24 : 18; flash = Math.max(flash, 6); crack(x, true); dust(x, GY, 18, 0, 12); punch(.12, 16, x, GY - 60);
    add(28, t => { const r = t * (big ? 15 : 12); for (const s of [-1, 1]) { const px = x + s * r; g.fillStyle = big ? 'rgba(255,224,138,.8)' : 'rgba(143,224,255,.8)'; g.fillRect(px - 10, GY - 30 + t, 20, 30 - t); bolt(px, GY, px + s * 10, GY - 50 + t, 2, big ? '#ffe08a' : '#8fe0ff', 4, 8); } ring(x, GY, r, Math.max(1, 6 - t / 5), '#ffffff'); });
    if (strike(a, [big ? 64 : 52, big ? 300 : 260, 10, 'launch', 1], 'cleave')) fling(tg, 6 * (tg.x > x ? 1 : -1), 11, { bounces: 1 });
  }
  if (e.step) { // Flash Step: hoá tia sét lướt ra sau lưng địch
    const from = a.x, side = tg.x + e.step * f > W - 70 || tg.x + e.step * f < 70 ? -1 : 1; a.x = clamp(tg.x + e.step * f * side, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; const to = a.x; zapSfx(.5);
    add(12, t => { if (t < 8) bolt(from, GY - 100, to, GY - 100, 4 - t * .4, '#8fe0ff', 9, 18); for (let i = 0; i < 2; i++) line(from, GY - 40 - i * 60, to, GY - 40 - i * 60, Math.max(.5, 3 - t / 3), 'rgba(191,239,255,.5)'); }); dust(to, GY, 6, 0, 7);
  }
  if (e.glintOn) { const x0 = a.x - 6 * f, y0 = GY - a.alt - 160; add(14, t => star(x0, y0, 20 - t, '#ffffff')); }
  if (e.blackout) { // Ragnarok Blackout: màn tối đen, vòng ngắm dưới chân địch, cột lôi phạt bổ xuống
    const n = e.blackout === 2 ? 3 : 1, xs = [tg.x]; if (n === 3) xs.push(tg.x - 120, tg.x + 120); zapSfx(.2);
    add(70, t => { // màn tối
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(2,3,8,${t < 8 ? t / 8 * .9 : t > 56 ? (70 - t) / 14 * .9 : .9})`; g.fillRect(0, 0, W, H); g.restore();
      if (t < 28) for (const x of xs) { ring(x, GY, 70 - t * 1.5, 3, t % 4 < 2 ? '#8fe0ff' : '#ffffff'); line(x, GY - 6, x, GY - 260, 1, 'rgba(143,224,255,.4)'); }
    }, t => { if (t === 28) { thud(1); zapSfx(1); flash = 10; shake = 26;
      for (const x of xs) { pillar(x, n === 3 ? 46 : 64, 30, n === 3 ? 1 : 2); crack(x, true); if (Math.abs(tg.x - x) < (n === 3 ? 70 : 90) && strike(a, [n === 3 ? 70 : 96, 9999, 10, 'launch', 1], 'blackout')) fling(tg, 3 * (tg.x > x ? 1 : -1), 12, { bounces: 1 }); } } });
  }
  if (e.discharge) { // xả hết nấc sét: nổ tròn, càng nhiều nấc càng đau
    const k = a.oc || 0, x = a.x, y = GY - 100; a.oc = 0; zapSfx(.9); thud(.8); flash = 6; shake = 16;
    add(22, t => { ring(x, y, 30 + t * 9, Math.max(1, 10 - t / 2), '#bfefff'); for (let i = 0; i < 8; i++) { const q = i * .785 + t / 8; bolt(x, y, x + Math.cos(q) * (40 + t * 8), y + Math.sin(q) * (30 + t * 6), 2, '#8fe0ff', 5, 10); } });
    const ok = strike(a, [36 + k * 18, 210, 10, k >= 2 ? 'stun' : 'launch', 1], 'discharge'); if (ok && k < 2) fling(tg, 7 * (tg.x > x ? 1 : -1), 8);
    a.oc = 0;
  }
  if (e.zap) { const from = a.x; add(10, t => bolt(from, GY - 90, a.x, GY - 90, Math.max(1, 3 - t / 4), '#8fe0ff', 6, 10)); zapSfx(.25); }
  if (e.execute) startUlt(a);
}
function star(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785, k = i % 2 ? r * .25 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }

/* ---------- cảnh biến hình Asgardian Overdrive ---------- */
// 1. cận mặt đẩy kính, tròng loé  2. trời tối, sét giáng xuống người  3. sơ mi bung vạt hoá giáp, tóc dựng ngược  4. rìu hoá Gungnir-Mjolnir Arc, thẻ tên
const CUT = { glass: 50, strike: 100, armor: 170, out: 200, end: 262 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đầy 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0, y: 0 }; me.play('idle'); me.axeOut = 0;
  cut = { t: seenCut ? CUT.strike - 10 : 0 }; seenCut = true; fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Asgardian Overdrive';
}
function goForm2() { me.form = 2; me.pose = { ...OVER }; me.play('idle'); }
function cutPose(t) {
  if (t < CUT.glass) return { ...IDLE, head: t > 26 ? -3 : 4, glint: t > 30 ? 1 : 0 }; // cúi rồi ngẩng, kính loé; tay để xuôi cho thấy rõ mặt
  if (t < CUT.strike) return { ...IDLE, ...UP, head: -14, shout: t > CUT.strike - 30 ? 1 : 0 };
  if (t < CUT.armor) { const u = (t - CUT.strike) / (CUT.armor - CUT.strike); return { ...IDLE, ...UP, head: -10, shout: 1, hot: 1 }; }
  return { ...IDLE, ...UP, hot: 1 };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--;
  if (t === 32) zapSfx(.2); if (t === CUT.strike) { flash = 16; shake = 22; thud(1); zapSfx(1); }
  if (t > CUT.strike && t < CUT.armor && t % 9 === 0) zapSfx(.3);
  if (t === CUT.armor) { flash = 12; shake = 16; goForm2(); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Asgard, nghe lệnh.', 100); buttons(); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // sét bao quanh người khi bước ra
  if (!cut) return; const t = cut.t; if (t < CUT.armor || me.form !== 2) return;
  const k = clamp((CUT.end - t) / 20, 0, 1), x = me.x, y = GY - 110;
  g.save(); g.globalAlpha = k; for (const [r, a] of [[140, .08], [100, .12], [66, .16]]) disc(x, y, r, `rgba(120,200,255,${a})`);
  for (let i = 0; i < 6; i++) { const q = i * 1.047 + t / 9; bolt(x + Math.cos(q) * 30, y + Math.sin(q) * 40, x + Math.cos(q) * 120, y + Math.sin(q) * 100, 2, i % 2 ? '#ffe08a' : '#8fe0ff', 5, 14); }
  g.restore();
}
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = align; g.fillStyle = '#05050a'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cutDraw() {
  const t = cut.t;
  if (t >= CUT.out) { // bước ra: thẻ tên
    const u = clamp((t - CUT.out) / 14, 0, 1), out_ = clamp((CUT.end - t) / 12, 0, 1), x = me.x < 400 ? 600 : 200;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); bars(out_ * .8);
    line(x - 150 * u, 205, x + 150 * u, 205, 2, '#ffe08a'); cineText('Asgardian Overdrive', x, 192, 32, '#ffffff', u * out_); cineText('Lê Khôi · The Blackout', x, 230, 16, '#bfefff', u * out_);
    g.restore(); return;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = `rgba(4,6,14,${clamp(t / 10, 0, .96)})`; g.fillRect(0, 0, W, H);
  if (t < CUT.glass) { // cận mặt, tròng kính loé
    const k = 5.6; stamp({ ...me.pose, x: 0, y: 0, air: false }, 1, 400, 225 + 155 * k, 1, k);
    if (t > 30 && t < 44) { const q = (t - 30) / 14; g.globalAlpha = Math.sin(q * Math.PI); star(470, 215, 60, '#ffffff'); star(548, 215, 50, '#ffffff'); g.globalAlpha = 1; }
    cineText('…', 400, 420, 34, '#bfefff', clamp((t - 6) / 8, 0, 1));
  } else if (t < CUT.armor) { // sét giáng xuống người, áo bung hoá giáp
    const k = 2.6; stamp(t > CUT.armor - 34 ? { ...OVER, ...UP2, torso: -8, head: -4, shout: 1, hot: 1 } : { ...me.pose, x: 0, y: 0, air: false }, t > CUT.armor - 34 ? 2 : 1, 400, 120 + 210 * k, 1, k);
    if (t >= CUT.strike && t < CUT.strike + 22) for (let i = 0; i < 3; i++) bolt(400 + rnd(-40, 40), -10, 400 + rnd(-20, 20), 260, 6, '#bfefff', 10, 30);
    if (t > CUT.strike) for (let i = 0; i < 5; i++) { const q = i * 1.256 + t / 6; bolt(400, 230, 400 + Math.cos(q) * 260, 230 + Math.sin(q) * 180, 2, i % 2 ? '#ffe08a' : '#8fe0ff', 7, 18); }
    cineText(t < CUT.strike ? 'Trời tối dần…' : 'ASGARD!', 400, 420, t < CUT.strike ? 18 : 30, t < CUT.strike ? '#bfefff' : '#ffe08a', clamp((t - CUT.glass) / 8, 0, 1));
  } else { // rìu hoá Gungnir-Mjolnir Arc
    const k = 2.4; stamp({ ...me.pose, x: 0, y: 0, air: false }, 2, 400, 130 + 210 * k, 1, k);
    for (let i = 0; i < 4; i++) bolt(400 + rnd(-200, 200), -10, 470 + rnd(-30, 30), 80, 3, '#ffe08a', 8, 20);
  }
  if (t > CUT.out - 8) { g.fillStyle = `rgba(230,246,255,${(t - CUT.out + 8) / 8})`; g.fillRect(0, 0, W, H); }
  bars(1); g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Chém (bấm liên tục, 4 nhát)'], ['S+J', 'sj', 'Quét Rìu'], ['K J', 'kj', 'Bổ Từ Trên Không'], ['U', 'u', 'Thunder Recall'], ['W+U', 'wu', 'Skyfall Cleave'], ['S+U', 'su', 'Flash Step'], ['I', 'i', 'Ragnarok Blackout'], ['W+I', 'wi', 'Lôi Bộc (xả Overcharge)'], ['S+I', 'tf', 'Asgardian Overdrive'], ['L', 'dash', 'Lôi Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Tê liệt'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Lôi Trảm (bấm liên tục)'], ['S+J', 'sj', 'Quét Lôi'], ['K J', 'kj', 'Giáng Lôi'], ['U', 'u', 'Thunder Recall: Song Lôi'], ['W+U', 'wu', 'Skyfall Cleave: Thiên Phạt'], ['S+U', 'su', 'Flash Step: Song Ảnh'], ['I', 'i', 'Ragnarok Blackout'], ['S+I', 'si', 'Mjolnir Execution'], ['L', 'dash', 'Lôi Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) {
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp_ = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp_) && (n === 'dash' || SP.includes(n) || ['i', 'wi', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0, y: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') ? transform() : undefined;
  if (me.axeOut && n !== 'dash') return; // rìu đang bay thì chưa đánh được
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < 4) buf = 'j' + (+m[1] + 1); return; }
    if (free) { me.ult = 1; aim(); go('j1'); } return;
  }
  if (!free && !canCancel(n)) return;
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= c;
  me.ult = !free && ['i', 'wi'].includes(n) ? .8 : 1;
  if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; }
  if (n === 'kj') me.vy = 8.4;
  if (SP.includes(n) && !me.chain.includes(n)) me.chain.push(n);
  if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; }
  go(n);
}
function fill() { me.en = 300; me.oc = 3; }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: The Blackout' : 'Dạng 2: Asgardian Overdrive';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => k ? act(n) : me.set()[n] && go(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if (k === 'J') act(key.S ? 'sj' : 'j');
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W && me.form === 1 ? 'wi' : 'i');
  if (k === 'K' && FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); }
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
const STORM = { sky: ['#05070f', '#0a1020', '#101a32', '#172645', '#1f3358', '#2a4470'], sun: [610, 96, 30, '#bfefff'], far: '#141c30', near: '#0a0f1c', win: ['#8fe0ff', '#24344e'], lit: .4 };
function stage() { STYLE.stage(bgc, 'khuong1'); STYLE.stage(bgc2, { ...STYLE.THEMES.khuong1, ...STORM }); }
function auraBack(a) { // dạng 2: điện xẹt quanh người, tia sét chạy lên trời
  if (a.form !== 2 || ['down', 'lose'].includes(a.an)) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  for (let i = 0; i < 14; i++) { const u = (T * 1.8 + i * 31) % 150, px = x + Math.sin(i * 2.3 + T / 20) * (44 - u * .12); g.globalAlpha = .45 * (1 - u / 150); g.fillStyle = i % 3 ? '#8fe0ff' : '#ffe08a'; g.fillRect(Math.round(px), Math.round(y - u), 3, 7); }
  g.globalAlpha = 1;
  if (T % 7 < 2) { const q = rnd(0, 6.28); bolt(x + Math.cos(q) * 20, y - 100 + Math.sin(q) * 40, x + Math.cos(q) * 70, y - 100 + Math.sin(q) * 80, 1.5, '#8fe0ff', 4, 8); }
}
function world() {
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Đầy 3 vạch! Bấm S+I', 110); } if (!r) warned = '';
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 200;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; return; }
  stepPower();
  if (cut) cutStep(); else {
    const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 2 ? 4.6 : 3.6), 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * 22, 70, W - 70);
    world();
  }
  if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; }
  if (dm.alt > 0) dm.alt = Math.max(0, dm.alt - 11);
  me.step(); dm.step();
  if (!bot && !over && dm.an === 'idle' && me.an === 'idle' && me.t > 25 && !cut && !fx.length) {
    const gap = GAP[me.form], to = me.x < 400 ? me.x + gap : me.x - gap; if (Math.abs(to - dm.x) > 4) dm.x += Math.sign(to - dm.x) * 4; dm.face = dm.x > me.x ? -1 : 1; me.face = -dm.face;
  }
  for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hud() {
  const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#2b2734'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); };
  bar(20, 16, 330, 14, me.hp / 1000, me.hp <= 350 ? '#e8563f' : '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1);
  for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? '#ffe08a' : '#4fb4ff');
  for (let i = 0; i < 3; i++) { box(20 + i * 22, 52, 16, 8, i < me.oc ? (me.oc >= 3 && T % 10 < 5 ? '#ffffff' : '#8fe0ff') : '#1c2333'); }
  g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#e8eaf0'; g.fillText(me.oc >= 3 ? 'OVERCHARGE: đòn kế gây tê liệt' : 'OVERCHARGE', 90, 60);
  if (T % 6 === 0) panel();
}
function panel() { const p = $('paths'); if (p) p.hidden = true; const q = $('p2'); if (q) q.hidden = me.form !== 2; }
function render() {
  if (ult) return ultDraw();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(two ? bgc2 : bgc, 0, 0);
  if (dark) { g.fillStyle = `rgba(4,6,14,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 50) | 0, GY - 1, 100, 4); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) auraBack(me); if (!cut) ghosts(me); me.draw();
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(230,246,255,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
