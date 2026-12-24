// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của Lê Khôi "The Blackout". Sân đấu (dau/arena.js) gọi các hàm ở đây.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];

const KHOP = ['torso', 'head', 'aB', 'fB', 'aF', 'fF', 'tL', 'kL', 'tR', 'kR', 'fL', 'fR', 'axA'];
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.oc = 0; this.axeOut = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : OVER; }
  set() { return this.form === 1 ? A1 : A2; }
  flow(old, to, w, z) { // lò xo từng khớp: tốc độ liền mạch qua mọi đoạn dáng. w: độ gắt, z: độ hãm. Chỗ đứng x, độ cao y và độ hiện al giữ đường cũ vì ảnh hưởng luật chơi
    const V = this.sp || (this.sp = {}); for (const k of KHOP) { if (typeof to[k] !== 'number') continue; let x = typeof old[k] === 'number' ? old[k] : to[k], v = V[k] || 0; for (let i = 0; i < 4; i++) { v += (w * w * (to[k] - x) - 2 * z * w * v) / 4; x += v / 4; } V[k] = v; this.pose[k] = x; }
  }
  da(old) { const V = this.sp || (this.sp = {}); for (const k of KHOP) if (typeof old[k] === 'number' && typeof this.pose[k] === 'number') V[k] = (this.pose[k] - old[k]) * .45; } // giữ đà sau khung trúng đòn
  gioToc() { // đà của bờm tóc: tốc độ người đã làm êm, tính một lần mỗi nhịp
    const m = this.mane || (this.mane = { t: 0, vx: 0, vy: 0, up: 0, at: -1 }); if (m.at === T) return m; const x = this.x + (this.pose.x || 0) * SPRK * this.face, y = (this.alt || 0) - (this.pose.y || 0) * SPRK, tt = (this.pose.torso || 0) * .5;
    if (m.at >= 0 && T - m.at < 4) { const lim = v => clamp(v, -11, 11); m.vx += (lim((x - m.x) * this.face + (tt - m.tt) * .8) - m.vx) * .16; m.vy += (lim(-(y - m.y)) - m.vy) * .16; } else m.vx = m.vy = 0;
    m.up += (((this.pose.hot || this.pose.shout || (this.oc || 0) >= 3) ? .4 : 0) - m.up) * .1; m.x = x; m.y = y; m.tt = tt; m.at = T; m.t++; return m;
  }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut) { this.pose = cutPose(cut.t); return; }
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; const old = this.pose; this.pose = q; if (this.an === 'guard') this.pose = mix(old, q, .35); else this.flow(old, q, this.an === 'run' ? .5 : .32, .9); return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0, y: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; const ev = a.k[this.i][2]; this.blow = 0; HITDIR = null;
      if (ev) { if (ev.hit || ev.cleave) { const to = { ...this.base(), ...a.k[this.i][1] }; this.blow = contact(this.from, to); trailFx(this, this.from, to); } fire(this, ev); HITDIR = null; }
    }
    const k = a.k[this.i], to = { ...this.base(), ...k[1] }, old = this.pose; this.ft++;
    this.pose = STYLE.tween(mix, this.from, to, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (this.blow && this.ft < 3) { this.pose = mix(this.from, to, this.ft === 1 ? this.blow : (this.blow + 2) / 3); this.da(old); } // khung trúng đòn: lưỡi rìu đang nằm trên người địch (hình khựng ở đúng khung này), rồi mới vung nốt
    else if (HURT[this.an]) this.sp = null;
    else { const nx = a.k[this.i + 1], danh = nx && nx[2] && (nx[2].hit || nx[2].cleave || nx[2].throwAxe); this.flow(old, to, this.blow ? .8 : danh ? clamp(4.4 / k[0], .45, 1.1) : clamp(3.4 / k[0], .3, .95), this.blow ? .8 : .86); }
    if (a.air || k[1].air) this.pose.air = true;
  }
  still() { // dạng 2 đã về dáng đứng: vẽ đúng ảnh mẫu từng điểm ảnh
    const own = (((window.CHINH || {}).khoi || {})[2] || {}).idle; return this.form === 2 && !own && this.an === 'idle' && !this.axeOut && !this.pose.noAxe && (window.MOTION ? MOTION.hold(this, BODY2.near(this.pose, 2)) : BODY2.near(this.pose, 2));
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    if (this.form === 2) {
      const st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0, q = { ...(st ? { ...OVER, x: this.pose.x } : this.pose), oc: this.oc || 0, hot: this.pose.hot || (this.blow && this.ft < 9 ? 1 : 0), noAxe: this.axeOut || this.pose.noAxe, noEye: ['down', 'lose', 'stun'].includes(this.an) }; // nhịp thở: thân và đầu nhích 1 điểm ảnh, lệch pha nhau
      const s = body2(q, tint, { still: st, bob: w(ph), nod: w(ph - .7), mane: alpha === undefined ? this.gioToc() : this.mane }), sm = g.imageSmoothingEnabled; this.pose.hand = q.hand;
      octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -BODY2.SX, -BODY2.SY); octx.restore(); if (alpha === undefined && !tint && !STYLE.fast) { vien(this, al); if (!q.noAxe && !cut && !q.rot) tiaThuong(this, al); }
      g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); /* dán 1:1, không thu phóng */ g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return;
    }
    HLATE = true; const s = pixelBody({ ...this.pose, oc: this.oc || 0, hot: this.pose.hot || (this.blow && this.ft < 9 ? 1 : 0), noAxe: this.axeOut || this.pose.noAxe }, this.form, tint); HLATE = false; const hp = HPASTE;
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); STYLE.draw(g, off);
    if (hp) { g.imageSmoothingEnabled = false; g.save(); g.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); g.scale(this.face, 1); g.translate(hp.x - SX, hp.y - SY); if (hp.a) g.rotate(hp.a); g.drawImage(hcv, -hp.ax, -hp.ay); g.restore();
      octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.translate(hp.x - SX, hp.y - SY); if (hp.a) octx.rotate(hp.a); octx.drawImage(hcv, -hp.ax, -hp.ay); octx.restore(); } // đầu ảnh mẫu dán sau cùng, đúng từng pixel; dán cả vào khung nháp để cảnh ultimate của đối thủ chép được đủ đầu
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
function burstFx(x, y) { hitSam(x, y, x < W / 2 ? 0 : 3.14, 130, me.form, 'launch'); } // đập vào tường sân
// ném rìu: bay ra, xuyên qua địch, rồi sét kéo về tay
function throwAxe(a, power) {
  const f = a.face, tg = foeOf(a), y = GY - a.alt - 70, x0 = a.x + 36 * f, far = power === 2 ? 470 : 420, out_ = power === 2 ? 14 : 18, back = power === 2 ? 12 : 16, c = VOLT[a.form], seed = rnd(0, 99), old = [];
  let hitOut = 0, hitBack = 0, px = x0; a.axeOut = 1; whoosh(); dust(a.x, GY, 7, -f, 8);
  const axe = (x, spin, al) => { g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(spin * f); if (a.form === 2) { g.scale(f, 1); BODY2.prop(g, 2, 'axe', 'spin', 90); BODY2.prop(g, 2, 'rune', 'spin', 90); } else { g.scale(f * 1.04, 1.04); g.translate(-20, 0); axeDraw(1, 3, 1); } g.restore(); };
  add(out_ + back + 6, t => {
    if (!a.axeOut) return; const rr = a.form === 2 ? 74 : 56, sp_ = t * .95, home = [a.x + 28 * f, y], ret = t > out_;
    if (ret) for (let i = 0; i < 3; i++) sam(home[0], home[1] + (i - 1) * 3, px, y + (i - 1) * 9, { w: i === 1 ? 4 : 2, c: i === 1 ? c : VOLT[1], amp: i === 1 ? 13 : 24, seed: seed + i * 31 + (t >> 1), fork: i === 1 ? .22 : 0 }); // dây sét ghì rìu về
    g.save(); g.translate(px, y); for (const [w, col, al] of [[11, c.d, .55], [6, c.m, .9], [2, '#ffffff', 1]]) for (const s of [0, Math.PI]) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, rr - 4, (sp_ + s) * f - (f > 0 ? 1.7 : 0), (sp_ + s) * f + (f > 0 ? 0 : 1.7)); g.stroke(); } g.restore(); // vành quay
    old.slice(-3).forEach((q, i) => axe(q, (t - (3 - i)) * .95, .14 + i * .1)); axe(px, sp_, 1); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const q = px - (ret ? -1 : 1) * f * (18 + i * 26); sam(q, y + rr * .7, q - (ret ? -1 : 1) * f * 14, GY, { w: 2, c, amp: 9, seed: seed + i * 7 + (t >> 1) }); } // điện quất xuống sàn, cày rãnh theo sau
  }, t => {
    old.push(px); if (t % 3 === 0) dust(px, GY, 2, t > out_ ? f : -f, 6);
    if (t <= out_) px = x0 + far * f * ease(t / out_); else px = lerp(x0 + far * f, a.x + 30 * f, clamp((t - out_) / back, 0, 1) ** 1.7);
    const near = Math.abs(tg.x - px) < 56 && (tg.alt || 0) < 150;
    if (near && t <= out_ && hitOut < power) { hitOut++; HITDIR = { a: f > 0 ? -.15 : 3.29, y }; strike(a, [power === 2 ? 26 : 30, 9999, 2, 0, 1], 'recall'); }
    if (near && t > out_ && hitBack < power) { hitBack++; zapSfx(.4); HITDIR = { a: f > 0 ? 3.29 : -.15, y }; if (strike(a, [power === 2 ? 28 : 32, 9999, 0, 0, 1], 'recall')) tg.x = clamp(tg.x - 26 * f, 70, W - 70); } // lúc về kéo địch lại gần
    HITDIR = null;
    if (t === out_ + 1) { sparks(px, y, c.l, 14); zapSfx(.5); }
    if (t === out_ + back) { a.axeOut = 0; const [hx, hy] = [a.x + 30 * f, y]; hitSam(hx, hy, f > 0 ? 3.14 : 0, 60, a.form); dust(a.x, GY, 9, -f, 8); zapSfx(.3); thud(.3); }
  });
}

/* ---------- Overcharge: đánh trúng hoặc đỡ đòn tích 3 nấc sét trên thân rìu, nấc thứ 3 làm đòn kế tiếp gây tê liệt ---------- */
function strike(a, spec, tag = 'j') {
  const tg = foeOf(a), hp = tg.hp; let s = spec, charged = false;
  if (a.oc >= 3 && tag !== 'after' && tag !== 'ult') { s = [spec[0] + 12, spec[1], spec[2], spec[3] && spec[3] !== 'soft' ? spec[3] : 'stun', spec[4]]; charged = true; }
  hurt(a, s, tag); if (tg.hp >= hp) return false;
  const hard = tg.an !== 'guard';
  if (charged) { a.oc = 0; const [x, y] = chest(tg); zapSfx(.8); add(40, t => { chip('TÊ LIỆT', x, y - 70 - t * .4, 13, '#1c3c6a', '#bfefff', pop(t, 40)); if (t % 4 < 2) for (let i = 0; i < 3; i++) bolt(x + rnd(-26, 26), y - 34 + rnd(-10, 10), x + rnd(-26, 26), y + 40, 2, '#8fe0ff', 4, 8); }); }
  else if (tag !== 'after' && tag !== 'ult') a.oc = Math.min(3, (a.oc || 0) + 1);
  if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 66 - (tg.alt || 0), hard ? s[0] : 10, a.form);
  if (a.form === 2 && tag !== 'after' && tag !== 'ult' && hard) aftershock(a, s[0]); // dạng 2: dư chấn sét
  return hard;
}
function aftershock(a, dmg) { // một tia sét nhỏ giáng xuống chỗ địch ngay sau nhát chém
  const tg = foeOf(a);
  add(16, t => { if (t >= 9 && t < 15) sam(tg.x + 26 * a.face, -10, tg.x, GY - 60 - (tg.alt || 0), { w: t < 12 ? 4 : 2, c: VOLT[2], amp: 20, seed: tg.x + (t >> 1), fork: .3 }); }, t => { if (t === 10) strike(a, [Math.max(6, Math.round(dmg * .3)), 9999, 0, 'soft', 1], 'after'); });
}
function power(x, y, dmg) { thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); if (dmg >= 40 && y > GY - 190) dust(x, GY, 10, 0, 9); } // hình chớp: hitSam trong power.js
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
const chest = tg => [tg.x, GY - 66 - (tg.alt || 0)];
function fire(a, e) {
  const tg = foeOf(a), f = a.face;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) { const ok = strike(a, e.hit, 'j'); if (ok && e.hit[3] === 'launch' && e.uplift) fling(tg, 3 * f, 10, { bounces: 1 }); }
  if (e.slash === 2) cutX(tg.x, chest(tg)[1], a.form, a.form === 2 ? 3 : 2);
  const F_ = a.form, C_ = VOLT[F_];
  if (e.chop) { const x = clamp(HITDIR ? HITDIR.x : a.x + 70 * f, 40, W - 40); dust(x, GY, 9, f, 9); crack(x, false); crackle(x, F_ === 2 ? 95 : 70, F_); spikes(x, [f], F_ === 2 ? 4 : 3, 26, F_ === 2 ? 62 : 46, F_); zapSfx(.3); }
  if (e.uplift) { const x = a.x + 62 * f, sd = rnd(0, 99); zapSfx(.4); debris(x, GY - 4, 9); crackle(x, 70, F_); // sét dựng ngược từ đất lên, hất người theo
    add(15, t => { const k = ease(Math.min(1, (t + 1) / 6)), al = t < 8 ? 1 : 1 - (t - 8) / 7; g.globalAlpha = al; for (let i = 0; i < 4; i++) sam(x + (i - 1.5) * 17, GY - Math.max(0, t - 6) * 18, x + (i - 1.5) * 27 + 16 * f, GY - 235 * k, { w: i % 3 ? 4 : 2, c: i % 2 ? C_ : VOLT[1], amp: 13, seed: sd + i * 9 + (t >> 1), fork: .25 }); g.globalAlpha = 1; }); }
  if (e.sweep) { for (let i = 1; i <= 5; i++) dust(a.x + (20 + i * 26) * f, GY, 4, f, 7); const x = a.x, sd = rnd(0, 99); // quét sát sàn: nửa vành elip điện
    add(13, t => { const k = ease(Math.min(1, (t + 2) / 6)), al = t < 6 ? 1 : 1 - (t - 6) / 7; g.globalAlpha = al; const P = (r, h) => Array.from({ length: 19 }, (_, i) => { const q = -1.5 + 3 * i / 18; return [x + Math.cos(q) * r * k * f, GY - 7 + Math.sin(q) * h + (hash(sd + i + (t >> 1) * 5) - .5) * 5]; }); pxl(P(140, 15), 7, C_.d); pxl(P(140, 15), 4, C_.m); pxl(P(138, 14), 2, '#ffffff'); pxl(P(98, 10), 2, C_.m); g.globalAlpha = 1; }); }
  if (e.throwAxe) throwAxe(a, e.throwAxe);
  if (e.leap) { whoosh(); dust(a.x, GY, 14, 0, 10); crackle(a.x, 60, F_, 30); const x0 = a.x, sd = rnd(0, 99); // bật lên, trời giáng sét vào lưỡi rìu: rìu hút sấm trước khi bổ
    add(18, t => { for (let i = 0; i < 6; i++) { const y = GY - 14 - t * 9 - i * 9; g.globalAlpha = 1 - t / 18; g.fillStyle = i % 2 ? C_.l : C_.m; g.fillRect(Math.round(x0 - 26 + i * 10), Math.round(y), 2, 34); } g.globalAlpha = 1; });
    add(F_ === 2 ? 13 : 17, t => { if (t < 5 || a.an !== 'wu') return; const [x, y] = axeNow(a).mid, r = 10 + t * 1.6; sam(x + 40 * Math.sin(sd), -14, x, y, { w: t % 4 < 2 ? 6 : 4, c: VOLT[1], amp: 20, seed: sd + (t >> 1), fork: .4 }); disc(x, y, r + 5, 'rgba(127,216,255,.35)'); disc(x, y, r * .55, '#ffffff'); for (let i = 0; i < 5; i++) { const q = i * 1.256 + t * .7; sam(x, y, x + Math.cos(q) * (r + 26), y + Math.sin(q) * (r + 26), { w: 2, c: C_, amp: 7, seed: sd + i * 3 + t }); } }); }
  if (e.cleave) { // bổ xuống: sàn nứt, gai sét chạy hai bên, vòng sóng dẹt trên đất
    const x = a.x + 30 * f, big = e.cleave === 2, bx = HITDIR ? clamp(HITDIR.x, 30, W - 30) : x; thud(1); zapSfx(.8); shake = big ? 24 : 18; flash = Math.max(flash, 4); crack(bx, true); crackle(bx, big ? 190 : 150, F_, 64); dust(bx, GY, 20, 0, 13); debris(bx, GY - 6, big ? 20 : 13); punch(.12, 16, x, GY - 60);
    spikes(bx, [-1, 1], big ? 9 : 7, big ? 31 : 32, big ? 128 : 96, F_); if (big) beam(bx, 24, 20, 2); else { const sd = rnd(0, 99); add(9, t => sam(bx + 20, -10, bx, GY, { w: 7 - (t >> 1), c: VOLT[1], amp: 24, seed: sd + (t >> 1), fork: .4 })); }
    add(20, t => { const k = ease((t + 1) / 20), al = 1 - t / 20; for (const [m, w, c] of [[1, 9, C_.d], [1, 5, C_.m], [.98, 2, '#ffffff'], [.66, 3, C_.m]]) { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = Math.max(1, w * al); g.beginPath(); g.ellipse(bx, GY, (big ? 300 : 250) * k * m, 44 * k * m, 0, 0, 6.284); g.stroke(); } g.globalAlpha = 1; });
    if (strike(a, [big ? 64 : 52, big ? 300 : 260, 10, 'launch', 1], 'cleave')) fling(tg, 6 * (tg.x > x ? 1 : -1), 11, { bounces: 1 });
  }
  if (e.step) { // Flash Step: hoá tia sét lướt ra sau lưng địch
    const from = a.x, side = tg.x + e.step * f > W - 70 || tg.x + e.step * f < 70 ? -1 : 1; a.x = clamp(tg.x + e.step * f * side, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; const to = a.x, sd = rnd(0, 99), y = GY - 62; zapSfx(.5);
    add(15, t => { const z = ease(Math.min(1, t / 13)), x0 = lerp(from, to, z * .9), al = 1 - t / 15; g.globalAlpha = al; for (let i = 0; i < 4; i++) sam(x0, y + (i - 1.5) * 24, to, y + (i - 1.5) * 13, { w: i === 1 ? 6 : 3, c: i % 2 ? VOLT[1] : C_, amp: 17, seed: sd + i * 13 + (t >> 1), fork: i === 1 ? .35 : 0 }); g.globalAlpha = 1; pxl(zig(from, GY - 1, to, GY - 1, 2, sd), 2, C_.m); }); // cả người thành luồng sét, đuôi rút dần về chỗ hiện ra
    dust(from, GY, 7, f, 8); dust(to, GY, 8, -a.face, 8); hitSam(to, y, a.x > from ? 0 : 3.14, 30, F_);
  }
  if (e.glintOn) { const x0 = a.x + 8 * f, y0 = GY - a.alt - (F_ === 2 ? 102 : 96); add(18, t => { const r = Math.sin(Math.min(1, t / 17) * Math.PI) * 26; star(x0, y0, r, '#ffffff'); g.fillStyle = '#ffffff'; g.fillRect(x0 - r * 2.4, y0 - 1, r * 4.8, 2); }); }
  if (e.blackout) { // Ragnarok Blackout: tắt đèn cả sân, chỉ còn tròng kính và vòng ngắm; rồi trời bổ xuống
    const n = e.blackout === 2 ? 3 : 1, xs = [tg.x]; if (n === 3) xs.push(tg.x - 120, tg.x + 120); zapSfx(.2); const sd = rnd(0, 99);
    add(74, t => {
      const al = t < 6 ? t / 6 * .93 : t > 58 ? (74 - t) / 16 * .8 : t > 28 ? .8 : .93; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(2,3,9,${al})`; g.fillRect(0, 0, W, H); g.restore();
      if (t < 28) {
        const gx = a.x + (a.pose.x || 0) * SPRK * a.face + 9 * a.face, gy_ = GY - (F_ === 2 ? 103 : 97), b = .7 + .3 * Math.sin(t); g.globalAlpha = b * Math.min(1, t / 5); for (const q of [-7, 4]) { g.fillStyle = '#7fd8ff'; g.fillRect(Math.round(gx + q * a.face) - 4, Math.round(gy_) - 3, 8, 6); g.fillStyle = '#ffffff'; g.fillRect(Math.round(gx + q * a.face) - 3, Math.round(gy_) - 2, 6, 4); } g.globalAlpha = 1; // tròng kính sáng trong bóng tối
        const [ax, ay] = axeNow(a).mid; if (t > 6) for (let i = 0; i < 4; i++) sam(ax, ay, ax + Math.cos(i * 1.57 + t * .5) * (14 + t), ay + Math.sin(i * 1.57 + t * .5) * (14 + t), { w: 2, c: C_, amp: 6, seed: sd + i + t });
        for (const x of xs) { const k = 1 - ease(t / 28), r = 46 + k * 90; for (const [m, w] of [[1, 3], [.7, 1]]) { g.strokeStyle = t > 22 && t % 2 ? '#ffffff' : C_.m; g.lineWidth = w; g.setLineDash([14, 8]); g.lineDashOffset = t * 3 * (m > .8 ? 1 : -1); g.beginPath(); g.ellipse(x, GY, r * m, r * m * .24, 0, 0, 6.284); g.stroke(); } g.setLineDash([]); g.globalAlpha = .25 + t / 40; g.fillStyle = C_.m; g.fillRect(x - 1, 0, 2, GY); g.globalAlpha = 1; } // vòng ngắm khép dần
        if (t % 11 < 3 && t > 4) { const x = 90 + hash(sd + (t / 11 | 0)) * 620; sam(x, -10, x + 50, 70 + hash(sd + t) * 40, { w: 2, c: VOLT[1], amp: 18, seed: sd + (t >> 1), fork: .5 }); } // chớp xa trong mây
      }
    }, t => { if (t === 28) { thud(1); zapSfx(1); flash = 8; shake = 26;
      for (const x of xs) { beam(x, n === 3 ? 34 : 52, 32, F_); crack(x, true); crackle(x, n === 3 ? 90 : 150, F_, 60); debris(x, GY - 6, n === 3 ? 9 : 18); HITDIR = { a: -1.57, y: GY - 60 }; if (Math.abs(tg.x - x) < (n === 3 ? 70 : 90) && strike(a, [n === 3 ? 70 : 96, 9999, 10, 'launch', 1], 'blackout')) fling(tg, 3 * (tg.x > x ? 1 : -1), 12, { bounces: 1 }); HITDIR = null; } if (n === 1) spikes(xs[0], [-1, 1], 5, 30, 84, 1); } });
  }
  if (e.discharge) { // xả hết nấc sét: vòm sét nổ quanh người, càng nhiều nấc càng to
    const k = a.oc || 0, x = a.x; a.oc = 0; zapSfx(.9); thud(.8); flash = 5; shake = 16; dome(x, 130 + k * 26, 24, F_); crackle(x, 120 + k * 25, F_, 54); crack(x, k > 1); debris(x, GY - 6, 8 + k * 4); dust(x, GY, 16, 0, 11);
    HITDIR = { a: tg.x > x ? -.5 : 3.64, y: GY - 66 }; const ok = strike(a, [36 + k * 18, 210, 10, k >= 2 ? 'stun' : 'launch', 1], 'discharge'); if (ok && k < 2) fling(tg, 7 * (tg.x > x ? 1 : -1), 8);
    a.oc = 0;
  }
  if (e.zap) { const from = a.x, sd = rnd(0, 99); dust(from, GY, 8, -f, 8); add(13, t => { const x0 = lerp(from, a.x, ease(t / 13) * .9); g.globalAlpha = 1 - t / 13; for (let i = 0; i < 3; i++) sam(x0, GY - 34 - i * 30, a.x, GY - 40 - i * 22, { w: i === 1 ? 4 : 2, c: i === 1 ? C_ : VOLT[1], amp: 11, seed: sd + i * 9 + (t >> 1) }); g.globalAlpha = 1; }); zapSfx(.25); }
  if (e.execute) startUlt(a);
}
function star(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785, k = i % 2 ? r * .25 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }

/* ---------- cảnh biến hình: xem bien.js ---------- */
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = align; g.fillStyle = '#05050a'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Chém (bấm liên tục, 4 nhát)'], ['S+J', 'sj', 'Quét Sấm'], ['K J', 'kj', 'Bổ Từ Trên Không'], ['U', 'u', 'Thunder Recall'], ['W+U', 'wu', 'Skyfall Cleave'], ['S+U', 'su', 'Flash Step'], ['I', 'i', 'Ragnarok Blackout'], ['W+I', 'wi', 'Lôi Bộc (xả Overcharge)'], ['S+I', 'tf', 'Asgardian Overdrive'], ['L', 'dash', 'Lôi Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Tê liệt'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Lôi Trảm (bấm liên tục)'], ['S+J', 'sj', 'Quét Lôi'], ['K J', 'kj', 'Giáng Lôi'], ['U', 'u', 'Thunder Recall: Song Lôi'], ['W+U', 'wu', 'Skyfall Cleave: Thiên Phạt'], ['S+U', 'su', 'Flash Step: Song Ảnh'], ['I', 'i', 'Ragnarok Blackout'], ['S+I', 'si', 'Mjolnir Execution'], ['L', 'dash', 'Lôi Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) {
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp_ = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp_) && (n === 'dash' || SP.includes(n) || ['i', 'wi', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0, y: 0 }; };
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
const [VIEN, vctx] = mk(330, 330);
function vien(a, al) { // quầng sáng ôm sát người: bóng xanh của chính dáng đang vẽ, nhích ra bốn phía
  const X = Math.round(a.x) - 165, Y = Math.round(GY - a.alt) - 280 + Math.round(Math.min(0, a.pose.y || 0) * SPRK * .5);
  vctx.globalCompositeOperation = 'copy'; vctx.drawImage(off, -X, -Y); vctx.globalCompositeOperation = 'source-in'; vctx.fillStyle = '#7fd8ff'; vctx.fillRect(0, 0, 330, 330); vctx.globalCompositeOperation = 'source-over';
  const p = .5 + .5 * Math.sin(T / 9); for (const [r, k] of [[4, .1 + .05 * p], [2, .24 + .08 * p]]) { g.globalAlpha = al * k; for (const [x, y] of [[-r, 0], [r, 0], [0, -r], [0, r]]) g.drawImage(VIEN, X + x, Y + y); } g.globalAlpha = 1;
}
function tiaThuong(a, al) { // điện rẽ nhánh quanh cây thương: mỗi tia sống 6 khung, mọc dần rồi tắt, lệch nhịp nhau
  const A = axeNow(a); for (let i = 0; i < 3; i++) { const u = T + i * 4, n = (u / 12 | 0) * 7 + i * 31, v = u % 12; if (v > 7) continue; const r = [-38, 18, 56][i] + hash(n) * 22, s = hash(n + 2) < .5 ? -1 : 1, [x, y] = A.at(r), an = Math.atan2(y - A.hand[1], x - A.hand[0]) + s * 1.1, l = (12 + hash(n + 4) * 14) * Math.min(1, (v + 2) / 4); g.globalAlpha = al * (v < 5 ? 1 : (8 - v) / 3); pxl(zig(x, y, x + Math.cos(an) * l, y + Math.sin(an) * l, 6, n), 2, '#8fe0ff'); } g.globalAlpha = 1;
}
function auraBack(a) { // dạng 2: ngọn lửa điện ba lớp bốc quanh người, tia sét chạy trong lửa
  if (a.form !== 2 || ['down', 'lose', 'launch'].includes(a.an)) return;
  const bay = a.alt > 2 || (a.pose.y || 0) < -6, x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt + Math.min(0, a.pose.y || 0) * SPRK, m = a.mane || MANE0, day = -m.vx * a.face * 3.2, p = .5 + .5 * Math.sin(T / 11), n = 44;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [hw, hh, c, al, sp_] of [[64, 168, '#123f8c', .42, 15], [48, 146, '#1f6fd0', .36, 12], [30, 120, '#4fb4f4', .3, 9]]) { // mỗi lớp là một ngọn lửa: hai mép có lưỡi lửa bò lên, đỉnh nhọn lắc theo gió
    g.globalAlpha = al * (.85 + .15 * p); g.fillStyle = c; g.beginPath();
    for (let i = 0; i <= n * 2; i++) { const s = i <= n ? -1 : 1, u = i <= n ? i / n : 2 - i / n, w = hw * (1 - (2 * Math.max(0, u - .3) / 1.4) ** 2) * (bay ? Math.sin(Math.min(1, u * 3.4) * 1.571) : .72 + .28 * Math.min(1, u * 5)) * (1 - u ** 5), f = ((u * 3.4 - T / (sp_ * 2.4) + (s > 0 ? .45 : 0)) % 1 + 1) % 1, k = 1 + .34 * (f < .86 ? (f / .86) ** 1.8 : (1 - f) / .14) * Math.min(1, u * 4) * (1 - u * .4); g.lineTo(Math.round(x + s * w * k + (day + Math.sin(T / sp_) * 9) * u * u), Math.round(y + 5 - hh * u)); }
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 16; i++) { const u = ((T * 1.7 + i * 31) % 160) / 160; g.globalAlpha = .75 * (1 - u); g.fillStyle = i % 4 ? '#a9e4ff' : '#ffe08a'; g.fillRect(Math.round(x + Math.sin(i * 2.3 + T / 20) * (56 - u * 20) + day * u * u), Math.round(y - u * 165), 2, 6); }
  g.globalAlpha = 1; for (let i = 0; i < 2; i++) { const c = (T + i * 9) / 5 | 0; if (hash(c + i * 40) < .45) { const s = hash(c * 3 + i) < .5 ? -1 : 1, h = 20 + hash(c * 7 + i) * 90; sam(x + s * 38, y - h, x + s * (54 + hash(c) * 12), y - h - 34, { w: 2, c: VOLT[1], amp: 7, seed: c + i * 50 }); } }
  g.restore();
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
