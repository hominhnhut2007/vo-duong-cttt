// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của Anh Khoa. Dạng 1 tay cầm đá, năng lực chèn sóng/nhiễu; dạng 2 Chúa Tể Lỗi Game (chua-te.js vẽ người, loi.js chiêu và cảnh).
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];
let DREAM = 'hero'; // giấc mơ đang nhập: 'hero' | 'adam'
const vform = a => a.form === 1 ? 1 : 2; // dạng vẽ trong rig
const ghostTint = a => a.form === 1 ? 'rgb(177,76,255)' : 'rgb(150,70,240)'; const _gt0 = a => 'rgb(110,170,255)';

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 2 ? GOD : IDLE; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    if (this.form === 2) { const to = /^(down|launch|lose)$/.test(this.an) ? .25 : this.an === 'hit' ? .55 : this.an === 'idle' ? 1 : .85; this.auraK = (this.auraK || 0) + (to - (this.auraK || 0)) * .1; } // độ mạnh hào quang đổi từ từ
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut) { this.pose = cutPose(cut.t); return; } // cảnh biến hình tự điều khiển dáng
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; this.pose = this.t < 8 ? mix(this.pose, q, .35) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; const ev = a.k[this.i][2]; this.blow = 0; HITDIR = null;
      if (ev) { if (this.form === 2 && (ev.claw || ev.claw0)) { this.blow = 1; clawArc(this, this.from, { ...this.base(), ...a.k[this.i][1] }); } fire(this, ev); HITDIR = null; }
    }
    const k = a.k[this.i]; this.ft++;
    this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (this.blow) { const q = { ...this.base(), ...k[1] }; this.pose = this.ft === 1 ? mix(this.from, q, .94) : q; } // khung trúng đòn: vuốt đã tới người địch, hình khựng ở đúng khung này
    if (a.air) this.pose.air = true;
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const two = vform(this) === 2, nr = two ? lordStill(this.pose) : still1(this.pose), still = this.an === 'idle' && alpha === undefined && !cut && (two ? IMG2 : IMG).naturalWidth && (window.MOTION ? MOTION.hold(this, nr) : nr), F = FORM1.tab.full;
    const P = two && still ? { ...GOD, nho: 1 } : this.pose, s = pixelBody(P, vform(this), tint); if (P !== this.pose) { this.pose.hand = P.hand; this.pose.hand2 = P.hand2; }
    if (still && !two) { // đứng yên: dán nguyên ảnh mẫu, đúng từng pixel
      const X = Math.round(this.x + jx), Y = Math.round(GY - this.alt);
      fcv.width = F[2]; fcv.height = F[3]; fcx.imageSmoothingEnabled = false; fcx.drawImage(IMG, F[0], F[1], F[2], F[3], 0, 0, F[2], F[3]);
      if (tint) { fcx.globalCompositeOperation = 'source-atop'; fcx.fillStyle = tint; fcx.fillRect(0, 0, F[2], F[3]); fcx.globalCompositeOperation = 'source-over'; }
      const ox = F[4] - FORM1.FX, oy = F[5] - FORM1.FY, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save(); g.globalAlpha = al; g.translate(X, Y); g.scale(this.face, 1); if (window.MOTION) MOTION.paste(g, fcv, ox, oy, this); else g.drawImage(fcv, ox, oy); g.restore(); g.globalAlpha = 1; g.imageSmoothingEnabled = sm; return;
    }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1);
    if (two && still && window.MOTION) { const q = LTAB.full; fcv.width = q[2]; fcv.height = q[3]; fcx.imageSmoothingEnabled = false; fcx.drawImage(s, SX - LFX, SY - LFY, q[2], q[3], 0, 0, q[2], q[3]); MOTION.paste(octx, fcv, -LFX, -LFY, this); } else octx.drawImage(s, -SX, -SY); octx.restore(); // dạng 2 đứng yên: nguyên ảnh mẫu, chỉ nhấp nhô theo nhịp thở
    if (two && alpha === undefined) { // hào quang mạnh yếu đổi từ từ theo động tác
      const px = Math.round(this.x + (this.pose.x || 0) * SPRK * this.face), py = Math.round(GY - this.alt); g.globalAlpha = al; glitchAura(this, off, px, py, this.auraK || 0); g.globalAlpha = 1;
      this.auraP = [px, py]; }
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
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
  for (const [o, c] of [[1, '#0a0b0e'], [0, me && me.form === 2 ? '#ffc8f2' : '#bfe8ff']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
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
  if (e.claw) { const hit = strike(a, e.claw, 'j'); if (e.crush) { const x = a.x + 74 * f; thud(1); shake = Math.max(shake, 18); crack(x, true, LC.mg); dust(x, GY, 12, 0, 9); if (hit) loiBlast(tg.x, GY - 50, 100, { air: 1 }); } }
  if (e.streak) streaks(a);
  // gió xung kích nhỏ ở nắm tay, cẳng chân
  if (e.gust) { const n = e.gust; add(12, t => { const [x, y] = handAt(a), k = t / 12; g.globalAlpha = 1 - k; for (let i = 0; i <= n; i++) windArc(x + f * (4 + t * 2.4), y, 8 + i * 7 + t * 2, fwd(f, -1.1), fwd(f, 1.1), Math.max(1, 3 - i * .5), i % 2 ? WHITE : WIND, .8); g.globalAlpha = 1; }); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 20 - i * 18, x - f * (54 - t * 5), GY - a.alt - 20 - i * 18, 2, i % 2 ? 'rgba(143,216,255,.85)' : 'rgba(234,248,255,.85)'); } });
  if (e.charge) { const n = e.charge, P = two ? FXP.lord : FXP.gl; add(n, t => { const [x, y] = a.pose.shout ? [a.x + 20 * f, GY - a.alt - 100] : handAt(a), k = t / n; lowres(q => { for (let i = 0; i < 16; i++) { const v = (k * 1.6 + hash(i)) % 1, r = 120 * (1 - v), n_ = i * .393 + v * 1.4, z = 3 + v * 7; q.fillStyle = P[i % 3 + 1]; q.fillRect(x + Math.cos(n_) * r - z / 2, y + Math.sin(n_) * r - z / 2, z, z); } for (const [c, m] of [[P[3], 1], [P[2], .7], [P[0], .4]]) poly(q, blob(x, y, (8 + k * 22) * m, .4, t >> 1, 14), c); }); }); whoosh(); }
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
    add(70, () => { if (done) return; at(x, y, rot, () => { g.scale(lv > 1 ? 1.1 : .75, lv > 1 ? 1.1 : .75); rock(); }); g.globalAlpha = .5; pxTrail(x - 14 * f, y, f, two); g.globalAlpha = 1; },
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
  add(16, t => { g.globalAlpha = 1 - t / 16; for (const [an, sp, s, i] of p) { g.fillStyle = PXC[i % PXC.length]; g.fillRect(x + Math.cos(an) * sp * t - s / 2 | 0, y + Math.sin(an) * sp * t - s / 2 | 0, s, s); } g.globalAlpha = 1; }); }
function pxTrail(x, y, f, god) { for (let i = 0; i < 4; i++) { g.fillStyle = PXC[(i + T) % 3]; g.fillRect(x - f * i * 9 | 0, y - 3 + (i % 2) * 5 | 0, 6, 4); } }
// nhiễu hình: lát màu lệch ngang quanh người
function glitchFx(a, life) { const x = a.x, y = GY - a.alt;
  add(life, t => { g.globalAlpha = .75 * (1 - t / life); for (let i = 0; i < 7; i++) { const yy = y - 10 - ((i * 23 + t * 7) % 130), w = 20 + ((i * 37 + t * 11) % 50), dx = Math.sin(i * 3 + t) * 22; g.fillStyle = PXC[(i + t) % 3]; g.fillRect(x + dx - w / 2 | 0, yy | 0, w, 3 + (i % 3) * 2); } g.globalAlpha = 1; }); }
// phân thân vàng đánh một nhát rồi tan
function cloneHit(a, x, face, pose, lift) { const P = { ...a.base(), ...pose }, al = 22;
  add(al, t => { const keep = [a.x, a.pose, a.face, a.alt]; a.x = x; a.pose = P; a.face = face; a.alt = Math.max(0, lift - 40); a.draw('rgba(150,70,240,.55)', .85 * (1 - t / al)); [a.x, a.pose, a.face, a.alt] = keep; }); }
/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đá phải → đá trái → móc vòng (xa: ném đá 2 tay)'], ['W+J', 'wj', 'Hất Đá Lên'], ['S+J', 'sj', 'Chèn Nhiễu'], ['K J', 'kj', 'Đập Đá Từ Trên'], ['U', 'u', 'Tát Gáy'], ['W+U', 'wu', 'Mưa Mảnh Pixel'], ['S+U', 'su', 'Quét Chân Nhiễu'],
  ['I', 'i', 'Hét Siêu Thanh (1 vạch)'], ['W+I', 'wi', 'Xe Lửa Ủi (1 vạch)'], ['I+U', 'qz', 'Khoá Màn Hình (3 vạch)'], ['S+I', 'tf', 'Biến Chúa Tể Lỗi (3 vạch)'], ['L', 'dash', 'Lướt Nhiễu'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M2 = [['J', 'j', 'Vuốt liên hoàn (xa: ném con trỏ)'], ['W+J', 'wj', 'Vuốt Thăng'], ['S+J', 'sj', 'Cửa Sổ Lỗi'], ['K J', 'kj', 'Sập Nguồn'], ['U', 'u', 'Kéo Thả'], ['W+U', 'wu', 'Xếp Hình'], ['S+U', 'su', 'Giật Lag'],
  ['I', 'i', 'Sao Chép Dán (1 vạch)'], ['W+I', 'wi', 'Màn Hình Xanh (1 vạch)'], ['S+I / I+U', 'si', 'Xoá Trò Chơi (3 vạch)'], ['L', 'dash', 'Giật Khung'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M3 = M2;
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100, qz: 300 }, 2: { i: 100, wi: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || n === 'wj' || SP.includes(n) || ['i', 'si', 'wi', 'qz'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') { // J+K (hoặc S+I): bấm cùng lúc nên cho phép khi vừa bật nhảy hoặc vừa ra cú đấm đầu
    const justJ = me.an === 'j1' && me.t < 9, justK = me.an === 'jump' && me.t < 12;
    return free || justJ || justK || canCancel('i') ? transform() : undefined;
  }
  if (n === 'qz' && me.form === 2) n = 'si'; // I+U ở dạng 2 là Xoá Trò Chơi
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Anh Khoa' : 'Dạng 2: Chúa Tể Lỗi Game';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => n === 'guard' ? 0 : k === 'K' ? (me.vy = 8.4, go('jump')) : act(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Thẳng dạng 2: Chúa Tể Lỗi Game', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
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
function stage() { // dạng 1: đêm tím thành phố nhiễu sóng; dạng 2: thành phố mất texture
  STYLE.stage(bgc, { sky: ['#140f26', '#1d1636', '#2a1d48', '#3a2458', '#4a2c64', '#5a3470'], sun: [610, 110, 36, '#c8a0ff'], far: '#241a3e', near: '#160f28', win: ['#38e8ff', '#ff4fd8'], lit: .3, ground: ['#2a2238', '#b14cff', '#3a2c4c'], star: '#e8d8ff' });
  STYLE.stage(bgc2, { sky: ['#0a0418', '#120726', '#1c0b3a', '#2a104e', '#3c1562', '#541c74'], sun: [610, 100, 44, '#ff4fd8'], far: '#1a0a34', near: '#0d0520', win: ['#38e8ff', '#ff4fd8'], lit: .34, ground: ['#170a2e', '#ff4fd8', '#241044'], star: '#c89aff' }); STYLE.stage && glitchStage();
}
function glitchStage() { const q = bgc2.getContext('2d'); for (let i = 0; i < 9; i++) { const x = (hash(i * 3) * 38 | 0) * 20, y = 60 + (hash(i * 5 + 2) * 12 | 0) * 20, w = 40 + (hash(i) * 5 | 0) * 20, h = 20 + (hash(i + 9) * 3 | 0) * 20; q.globalAlpha = .55; checker(q, x, y, w, h, 10, i % 2 ? '#a8208a' : '#5a22b0'); q.globalAlpha = 1; q.fillStyle = i % 2 ? '#38e8ff' : '#ff4fd8'; q.fillRect(x, y, w, 2); } } // vài mảng trời, nhà bị mất texture
function auraBack(a) { // dạng 1: gió xanh trắng quanh chân. Dạng 2: sao vàng bay lên (hero) hoặc lá rơi (Adam)
  if (['down', 'lose'].includes(a.an) || cut) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  if (a.form === 1) { g.globalAlpha = .55; for (let i = 0; i < 3; i++) windArc(x, y - 10 - i * 18, 40 - i * 6, T / 9 + i * 2, T / 9 + i * 2 + 2.4, 2, i % 2 ? WHITE : WIND, .35); g.globalAlpha = 1; return; }
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } gainAp(me);
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Đủ 3 vạch! S+I biến hình, I+U Khoá Màn Hình', 110); } if (!r) warned = '';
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
  if (me.form === 1) { g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#eaf8ff'; g.fillText(me.en >= 300 ? 'ĐỦ 3 VẠCH · S+I BIẾN HÌNH · I+U ULTI' : 'NĂNG LƯỢNG ' + Math.floor(me.en) + '/300', 20, 59); }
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

