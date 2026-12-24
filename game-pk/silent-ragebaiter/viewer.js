// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của The Silent Ragebaiter.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.dodgeT = 0; this.counterT = 0; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : DEAD; }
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
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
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
    const X = Math.round(this.x + jx), Y = Math.round(GY - this.alt), m = this._mo, still = this.an === 'idle' && alpha === undefined && !(this === me && cut && cut.t < CUT.wear) && !gesturing(m) && !(window.MOTION && MOTION.busy(this));
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(X, Y); octx.scale(this.face, 1);
    let hd = null;
    if (still) { // đứng yên: dán nguyên ảnh mẫu, đúng từng pixel; thở và nhún rất nhẹ
      const P = PARTS['full' + this.form], kind = faceOf(this.pose, this.form), Q = PARTS['h_' + kind]; let drop = 0;
      fcx.clearRect(0, 0, 80, 130); fcx.drawImage(IMG, P[0], P[1], P[2], P[3], 0, 0, P[2], P[3]);
      if (window.MOTION && MOTION.on && m) { const e = clamp(m.idle / 24, 0, 1); drop = Math.round((1 + Math.sin(m.ph)) * 1.25 * e * e * (3 - 2 * e)); MOTION.paste(octx, fcv, -P[4], -P[5], this, .5, P[2], P[3]); }
      else octx.drawImage(fcv, 0, 0, P[2], P[3], -P[4], -P[5], P[2], P[3]);
      const hx = JOINT.neck[0], hy = JOINT.neck[1] + drop; octx.drawImage(IMG, Q[0], Q[1], Q[2], Q[3], hx - Q[4], hy - Q[5], Q[2], Q[3]);
      hd = { m: [1, 0, 0, 1, hx, hy], k: kind, glint: 0, cover: false };
      if (tint) { octx.globalCompositeOperation = 'source-atop'; octx.fillStyle = tint; octx.fillRect(-90, -200, 180, 230); octx.globalCompositeOperation = 'source-over'; }
    } else { octx.drawImage(pixelBody(this.pose, this.form, tint), -SX, -SY); const h = this.pose.headAt; hd = h && { ...h, m: [h.m[0], h.m[1], h.m[2], h.m[3], h.m[4] - SX, h.m[5] - SY] }; }
    octx.restore();
    this.hd = hd && !hd.cover && !tint && al === 1 && alpha === undefined ? { ...hd, x: X, y: Y, face: this.face } : null; // đầu nét cao: lớp phủ của sân đấu vẽ (arena.js)
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

const fcv = document.createElement('canvas'), fcx = fcv.getContext('2d'); fcv.width = 80; fcv.height = 130; fcx.imageSmoothingEnabled = false;
const gesturing = m => !!(m && window.MOTION && MOTION.on && (m.idle < 3 || m.idle >= 168 && (m.idle - 168) % 330 < 94)); // đang gãi đầu, lắc đầu thì vẽ bằng khung xương
let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 140, 2: 150 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });
const foeOf = a => a === dm ? me : dm;
const pop = (t, life) => clamp(Math.min(t / 6, (life - t) / 6), 0, 1);

function sparks(x, y, c = '#fff3c8', n = 9) {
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
  if (v === me && parry2(me, a, spec)) return; // dạng 2: né đòn thường, Đổi Vai Trò
  A.landed = 1;
  const block = v.an === 'guard' && v.face === -a.face;
  if (A === me && !ult) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; dmg *= me.ult; }
  if (block) dmg *= .15; dmg = Math.round(dmg);
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  if (A.form === 1 && A === me) gainAp(A, tag); if (v.form === 1 && v === me) v.ap = Math.min(100, v.ap + (block ? 2 : 6));
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 206 - t * .7, kind ? 3 : 2));
  if (block) { punch(.03, 8, v.x, GY - 110); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 120, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if (kind === 'stun') { v.play('stun'); kind = 0; } else if (!soft || FREE.includes(v.an)) v.play(kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}

/* ---------- thanh TILT: mức ức chế của đối thủ. Đầy thì mở dạng 2 ---------- */
const TILT = { j: 3, feint: 18, glint: 14, dust: 10, flurry: 2 };
function gainAp(a, tag) { a.ap = Math.min(100, a.ap + (TILT[tag] ?? 4)); }
function route(a = me) { // đường đang mở
  if (a.form !== 1) return null;
  if (a.rescue && a.hp > 0 && a.hp <= 350) return { id: 'low', cost: 0 };
  if (a.ap >= 100 && a.en >= 100) return { id: 'ap', cost: 100 };
  return null;
}
// dạng 2: đang rảnh tay thì lách khỏi đòn đánh thường mỗi 4,5 giây (địch mất năng lượng); Đổi Vai Trò phản 120% trong cửa sổ 0,55s, không phản ultimate
const DODGE_CD = 270;
function parry2(v, a, spec) {
  if (v.form !== 2 || ['hit', 'launch', 'down', 'lose', 'stun'].includes(v.an) || cut || ult) return false;
  const dmg = spec ? spec[0] : 30;
  if (v.counterT > T && a.an !== 'si') {
    v.counterT = 0; v.play('pc'); say('Có vậy thôi à?', 70); bubble(v, 'Có vậy thôi à?');
    add(3, () => { }, t => { if (t === 2) { const f = foeOf(v), keep = v.face; v.face = f.x > v.x ? 1 : -1; strike(v, [Math.round(dmg * 1.2) + 10, 9999, 16, 'launch', 1], 'counter'); fling(f, 16 * v.face, 6); v.face = keep; } });
    return true;
  }
  if (/^(j\d|sj|kj)$/.test(a.an || '') && FREE.includes(v.an) && !(v.dodgeT > T)) {
    v.dodgeT = T + DODGE_CD; v.face = a.x > v.x ? 1 : -1; v.play('dodge'); a.en = Math.max(0, (a.en || 0) - 25);
    const x = v.x, y = GY - 120; add(30, t => { chip('hụt rồi', x, y - t * 1.2, 15, '#3a3d48', '#e8eaf0', pop(t, 30)); }); whoosh();
    return true;
  }
  return false;
}
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#1a1024'], [0, '#ffe08a']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- hình hiệu ứng ---------- */
function burstFx(x, y, r, c = '#ffffff') { add(14, t => { const q = ease(t / 14); ring(x, y, r * q, Math.max(1, 9 - t * .7), c); for (let i = 0; i < 14; i++) { const a = i * .449; line(x + Math.cos(a) * r * q * .6, y + Math.sin(a) * r * q * .6, x + Math.cos(a) * r * (q * 1.25 + .1), y + Math.sin(a) * r * (q * 1.25 + .1), Math.max(1, 5 - t / 3), c); } }); }
function streaks(a) { const x = a.x, f = a.face; add(9, t => { for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 20 - i * 24, x - f * (110 + i * 13), GY - a.alt - 20 - i * 24, Math.max(.6, 3 - t / 3), 'rgba(235,235,250,.75)'); }); }
function bubble(a, text) { const x = a.x + 30 * a.face, y = GY - 190; add(60, t => { const al = pop(t, 60); g.globalAlpha = al; g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(text).width + 20; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - 22, w + 4, 30); g.fillStyle = '#ffffff'; g.fillRect(x - w / 2, y - 20, w, 26); g.beginPath(); g.moveTo(x - 8, y + 6); g.lineTo(x - 20 * a.face, y + 18); g.lineTo(x + 4, y + 6); g.fill(); g.fillStyle = OUT; g.textAlign = 'center'; g.fillText(text, x, y - 1); g.textAlign = 'left'; g.globalAlpha = 1; }); }

// tiếng tạo bằng code: thụp trầm cho đòn, tiếng bạch khô cho dép, tiếng gió cho né
let ac = null, noise = null, lastSfx = 0;
function audioCtx() { const AC = window.AudioContext; if (!AC || window.DBG_HOLD) return null; ac = ac || new AC(); if (ac.state !== 'running') { ac.resume(); return null; } if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; }
function env(node, t, v, l) { const g_ = ac.createGain(); g_.gain.setValueAtTime(v, t); g_.gain.exponentialRampToValueAtTime(.001, t + l); node.connect(g_); g_.connect(ac.destination); }
function thud(power) {
  if (performance.now() - lastSfx < 55 || !audioCtx()) return; lastSfx = performance.now();
  const t = ac.currentTime, len = .09 + power * .3, vol = .18 + power * .34;
  const n = ac.createBufferSource(); n.buffer = noise; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(180, t + len); n.connect(lp); env(lp, t, vol, len); n.start(t); n.stop(t + len);
  const o = ac.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(32, t + len); env(o, t, vol * 1.3, len); o.start(t); o.stop(t + len);
}
function slapSfx() { if (!audioCtx()) return; const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noise; const hp = ac.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1800; hp.Q.value = .8; n.connect(hp); env(hp, t, .9, .07); n.start(t); n.stop(t + .08); }
function whoosh() { if (!audioCtx()) return; const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noise; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(2400, t + .18); n.connect(bp); env(bp, t, .35, .2); n.start(t); n.stop(t + .2); }
function keySfx() { if (!audioCtx()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'square'; o.frequency.value = 900 + Math.random() * 900; env(o, t, .05, .03); o.start(t); o.stop(t + .04); }
// cú va chạm: đường chém chữ thập, vòng sóng, mảnh sáng
function power(x, y, dmg, form) {
  const heavy = dmg >= 40, col = form === 2 ? '#dfe3ea' : '#b8c97a', size = clamp(40 + dmg, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), '#ffffff'); });
  if (heavy && y > GY - 190) dust(x, GY, 10, 0, 9);
}
// địch bị quăng: trọng lực, nảy đất, dội tường
function fling(tg, vx, vy, { bounces = 2 } = {}) {
  let alt = tg.alt || 1, n = 0, walls = 0, done = false; const id = tg.flingId = (tg.flingId || 0) + 1;
  add(120, () => { }, () => {
    if (done || tg.flingId !== id || tg.hp === undefined) return; vy -= .62; alt += vy; let x = tg.x + vx;
    if ((x <= 72 && vx < 0) || (x >= W - 72 && vx > 0)) { x = clamp(x, 72, W - 72); if (Math.abs(vx) > 4 && !walls++) { shake = 14; thud(.7); burstFx(x, GY - 90 - alt, 90, '#ffffff'); crack(x, false); } vx *= -.4; }
    if (alt <= 0) { alt = 0; if (++n > bounces || Math.abs(vy) < 3) done = true; else { shake = Math.max(shake, 10 - n * 4); thud(.4 / n); dust(x, GY, 10, 0, 10); vy = -vy * .45; vx *= .6; } }
    tg.x = x; tg.alt = alt;
  });
}

/* ---------- sự kiện của chiêu ---------- */
function strike(a, spec, tag = 'j') { const tg = foeOf(a), hp = tg.hp; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 104 - (tg.alt || 0), hard ? spec[0] : 10, a.form); return hard; }
const chest = tg => [tg.x, GY - 110 - (tg.alt || 0)];
const BUSY = an => !['idle', 'run', 'hit', 'launch', 'down', 'lose', 'win', 'stun'].includes(an);
function fire(a, e) {
  const tg = foeOf(a), f = a.face;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) strike(a, e.hit, 'j');
  if (e.streak) streaks(a);
  if (e.slap) { const [x, y] = chest(tg); slapSfx(); add(18, t => chip('BẠCH', x + rnd(-2, 2), y - 30 - t, 14, '#d84a3a', '#ffffff', pop(t, 18))); }
  if (e.sweep) { for (let i = 1; i <= 4; i++) dust(a.x + (20 + i * 34) * f, GY, 4, f, 7); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 30 - i * 26, x - f * (54 - t * 5), GY - a.alt - 30 - i * 26, 2, 'rgba(220,226,236,.8)'); } });
  if (e.focus) add(11, t => { const x = a.x + 12 * f, y = GY - 120; line(x - 26 - t * 3, y, x + 26 + t * 3, y, Math.max(1, 4 - t / 4), '#e8eaf0'); });
  if (e.dashIn) { const to = tg.x - 78 * f, d = (to - a.x) * f; if (d > 0) { const from = a.x; a.x = clamp(a.x + Math.min(d, e.dashIn) * f, 70, W - 70); streaks(a); dust(from, GY, 5, -f, 6); } }
  // Nhấp Nhả Cửa Cái: trong lúc nhún vai, địch lỡ tay ra đòn, né hay đỡ thì dính Ngơ Ngác
  if (e.feint) { let caught = BUSY(tg.an) || tg.an === 'guard', done = false; const t0 = tg.an;
    add(54, t => { if (!done && t < 36) qmark(tg.x, GY - 196 - Math.sin(t / 4) * 4, 26, '#e8eaf0', .5 + .5 * Math.sin(t / 3)); },
      t => { if (done) return; if (t < 36 && (BUSY(tg.an) || tg.an === 'guard') && tg.an !== t0) caught = true;
        if (caught && tg.an !== 'dash') { done = true; if (strike(a, [6, 9999, 0, 'stun', 1], 'feint')) { const x = tg.x; add(50, q => { qmark(x - 18, GY - 200 - q * .5, 30, '#ffe08a', pop(q, 50)); qmark(x + 16, GY - 214 - q * .4, 24, '#ffffff', pop(q, 50)); chip('NGƠ NGÁC', x, GY - 236 - q * .3, 13, '#3a3d48', '#ffe08a', pop(q, 50)); }); say('Ngơ ngác chưa?', 60); } }
        else if (t === 40) { done = true; a.ap = Math.min(100, (a.ap || 0) + 6); say('Đùa thôi.', 50); } }); }
  // Đẩy Kính Lóe Sáng: chùm sáng loé từ tròng kính
  if (e.glint) { const x0 = a.x + 14 * f, y0 = GY - a.alt - 158; flash = Math.max(flash, 3); whoosh();
    add(16, t => { const al = 1 - t / 16; g.save(); g.globalAlpha = al * .75; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 340 * f, y0 - 70 - t * 3); g.lineTo(x0 + 340 * f, y0 + 70 + t * 3); g.closePath(); g.fill(); g.restore(); star(x0, y0, 22 - t, '#ffffff'); });
    strike(a, [3, 340, 0, 'stun'], 'glint'); }
  if (e.behind) { const from = a.x, side = tg.x + e.behind * f > W - 70 || tg.x + e.behind * f < 70 ? -1 : 1; a.x = clamp(tg.x + e.behind * f * side, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; const to = a.x;
    add(14, t => { for (let i = 0; i < 3; i++) line(from, GY - 40 - i * 34, to, GY - 40 - i * 34, Math.max(.5, 4 - t / 3), 'rgba(220,226,236,.6)'); }); dust(to, GY, 6, 0, 7); }
  if (e.pat) { const [dmg, m] = e.pat, [x, y] = chest(tg);
    add(16, t => { for (let i = 0; i < 6; i++) disc(x + Math.cos(i * 1.1) * t * 2, y - 40 - t * 1.4 + Math.sin(i * 1.1) * t, Math.max(1, 4 - t / 5), 'rgba(200,192,180,.8)'); });
    if (m === 2) { if (strike(a, [dmg, 150, 12, 'launch', 1], 'dust')) fling(tg, 9 * a.face, 6); } else strike(a, [dmg, 140, 0, 'soft', 1], 'dust'); }
  if (e.flee) { const d = (a.x < tg.x ? -1 : 1), from = a.x; add(10, () => { }, t => { a.x = clamp(from + d * e.flee * ease(t / 10), 70, W - 70); if (t % 3 === 0) dust(a.x, GY, 2, -d, 5); }); a.face = -d; }
  if (e.jab) { const [dmg, last] = e.jab, y = GY - 100 - rnd(0, 60), gap = (tg.x - a.x) * a.face;
    if (gap > 120 && gap < 400) { streaks(a); a.x = clamp(tg.x - 100 * a.face, 70, W - 70); }
    add(7, t => line(a.x + 40 * a.face, y, a.x + 110 * a.face, y, Math.max(1, 7 - t), 'rgba(232,234,240,.8)'));
    if (strike(a, [dmg, 180, last ? 10 : 0, last ? 'launch' : 0, 1], 'flurry') && !last) tg.x = clamp(a.x + 96 * a.face, 70, W - 70); }
  // Cười Mỉm: địch đứng gần thì tụt năng lượng, thanh TILT tăng mạnh
  if (e.smug) { if (Math.abs(tg.x - a.x) < 420) { tg.en = Math.max(0, (tg.en || 0) - 60); a.ap = Math.min(100, (a.ap || 0) + 25); }
    const x = tg.x; add(50, t => { for (let i = 0; i < 5; i++) { const q = i * 1.256 + t / 14; smirk(x + Math.cos(q) * 56, GY - 120 + Math.sin(q) * 40, 9, pop(t, 50)); } }); bubble(a, 'Hửm?'); }
  // Cầm Dép Vỗ Má
  if (e.whack) { const [dmg, last] = e.whack, [x, y] = chest(tg); slapSfx(); shake = Math.max(shake, last ? 16 : 6);
    add(20, t => chip(last ? 'BẠCH!!!' : 'BẠCH', x + rnd(-3, 3), y - 34 - t * 1.4, last ? 20 : 15, '#d84a3a', '#ffffff', pop(t, 20)));
    if (strike(a, [dmg, 170, last ? 8 : 0, last ? 'down' : 0, 1]) && last) { crack(tg.x, true); dust(tg.x, GY, 14, 0, 11); } }
  if (e.counter) { a.counterT = T + e.counter; }
  if (e.sigh) { const x = a.x + 20 * f, y = GY - 120; whoosh(); add(22, t => { for (let i = 0; i < 3; i++) { const r = (t + i * 4) * 14; ring(x, y, r, Math.max(1, 5 - t / 5), `rgba(220,226,236,${clamp(1 - r / 320, 0, 1)})`); } }); if (strike(a, [50, 290, 12, 'launch', 1])) fling(tg, 10 * f, 7); }
  if (e.compact) startUlt(a);
}
function star(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785, k = i % 2 ? r * .25 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }

/* ---------- cảnh biến hình: kéo khoá, lau kính, thở dài, đeo lại ---------- */
// 1. cận mặt tròn mắt, tay ôm đầu (đối thủ cay thật rồi kìa)  2. cởi hoodie quăng đi  3. tháo kính lau  4. thở dài lắc đầu
// 5. đeo kính lại  6. cận mặt liệt, tròng kính loé sáng  7. bước ra, thẻ tên
const CUT = { shock: 52, zip: 110, wipe: 190, sigh: 228, glass: 244, wear: 292, end: 350 };
const SHOCKP = { ...IDLE, shock: 1, aB: 188, fB: 137, aF: 34, fF: 128, palm: 1, head: -8, torso: -4 }; // ôm đầu như ảnh chủ nhân
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'TILT của đối thủ chưa đầy', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CUT.sigh : 0 }; seenCut = true; fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Full Tilt Overdrive';
}
function goForm2() { me.form = 2; me.ap = 0; me.pose = { ...DEAD }; me.play('idle'); }
function cutPose(t) { // dáng theo thời gian trong cảnh
  if (t < CUT.shock) return { ...SHOCKP, fB: SHOCKP.fB + Math.sin(t / 3) * 3 };
  const zip = clamp((t - CUT.shock) / (CUT.zip - CUT.shock), 0, 1);
  if (t < CUT.zip) { // cởi áo: hai tay kéo hoodie qua đầu rồi quăng đi, lộ thân trần đeo dây chuyền
    if (zip < .5) { const u = ease(zip / .5); return { ...IDLE, aF: lerp(30, 176, u), fF: lerp(110, 188, u), aB: lerp(-8, 168, u), fB: lerp(14, 186, u), head: lerp(-4, 12, u) }; }
    const u = ease((zip - .5) / .5); return { ...IDLE, bare: 1, aF: lerp(176, 14, u), fF: lerp(188, 34, u), aB: lerp(168, -8, u), fB: lerp(186, 14, u), head: lerp(12, -2, u) };
  }
  if (t < CUT.wipe) { const w = Math.sin(t / 5); return { ...IDLE, bare: 1, lid: 1, noGlasses: 1, glassesHand: 1, aF: 40 + w * 6, fF: 120 + w * 10, aB: 30, fB: 110, head: 8 }; }
  if (t < CUT.sigh) return { ...IDLE, bare: 1, lid: 1, noGlasses: 1, glassesHand: 1, aF: 30, fF: 100, head: Math.sin((t - CUT.wipe) / 4) * 12 };
  if (t < CUT.glass) return { ...IDLE, bare: 1, lid: 1, ...GLASS, glint: t > CUT.glass - 6 ? 1 : 0 };
  if (t < CUT.wear) return { ...DEAD, ...GLASS, point: 0, aF: 14, fF: 34, glint: t > CUT.glass + 18 && t < CUT.glass + 30 ? 1 : 0 };
  return { ...DEAD };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t === 2) { thud(.3); shake = 6; } if (t === CUT.shock + 8 || t === CUT.shock + 30 || t === CUT.glass + 18) whoosh();
  if (t === CUT.wipe + 6) say('Haizz…', 50);
  if (t === CUT.wear) { flash = 14; shake = 14; goForm2(); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Chán không buồn đánh.', 100); buttons(); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // luồng khí trắng xám bùng ra sau lưng khi bước ra
  if (!cut) return; const t = cut.t; if (t < CUT.wear || me.form !== 2) return;
  const k = clamp((t - CUT.wear) / 10, 0, 1) * clamp((CUT.end - t) / 16, 0, 1), x = me.x, y = GY - 100;
  g.save(); g.globalAlpha = k; for (const [r, a] of [[130, .08], [98, .1], [70, .14]]) disc(x, y, r, `rgba(225,228,236,${a})`);
  for (let i = 0; i < 10; i++) { const q = i * .628 + t / 30, d = 60 + (t - CUT.wear) * 3 + i * 6; if (i % 2) qmark(x + Math.cos(q) * d, y + Math.sin(q) * d * .7, 22, '#e8eaf0', k); else smirk(x + Math.cos(q) * d, y + Math.sin(q) * d * .7, 9, k); }
  g.restore();
}
function hoodieFly(u) { // chiếc hoodie xanh rêu bay vèo ra khỏi khung hình
  const x = lerp(420, -160, u), y = lerp(110, -140, u) + Math.sin(u * 3) * 30, r = -u * 5;
  g.save(); g.translate(x, y); g.rotate(r); g.scale(3, 3);
  shape('M-20,-26 L20,-26 L34,-6 L26,0 L18,-10 L18,24 L-18,24 L-18,-10 L-26,0 L-34,-6 Z', C.oli, OUT, 1.6);
  shape('M-18,-10 L-18,24 L-8,24 L-8,-20 Z', C.oliD, null); shape('M-8,-26 Q0,-34 8,-26 Z', C.oliD, OUT, 1.2); stroke('M0,-26 L0,24', C.rimL, 1);
  g.restore();
}
function zoomed(t, k, cy) { stamp({ ...me.pose, x: 0, air: false }, me.form, 400, cy, me.face, k); }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = align; g.fillStyle = '#05050a'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cutDraw() {
  const t = cut.t; if (t >= CUT.wear) { // bước ra: thẻ tên
    const u = clamp((t - CUT.wear) / 14, 0, 1), out_ = clamp((CUT.end - t) / 12, 0, 1), x = me.x < 400 ? 600 : 200;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); bars(out_ * .8);
    line(x - 140 * u, 205, x + 140 * u, 205, 2, '#e8eaf0'); cineText('Cực Phẩm Mặt Liệt', x, 192, 34, '#ffffff', u * out_); cineText('Full Tilt Overdrive', x, 230, 16, '#c3c9d2', u * out_);
    g.restore(); return;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = `rgba(6,6,10,${clamp(t / 10, 0, .96)})`; g.fillRect(0, 0, W, H);
  if (t < CUT.shock) { // cận mặt: tròn mắt há miệng, tay ôm đầu, vạch tốc độ kiểu truyện tranh
    for (let i = 0; i < 40; i++) { const a = i * .157 + (t % 4) * .02, r0 = 150 + (i * 37 % 60); line(400 + Math.cos(a) * r0, 210 + Math.sin(a) * r0, 400 + Math.cos(a) * 520, 210 + Math.sin(a) * 520, 2 + i % 3, i % 2 ? '#2a2c38' : '#e8eaf0'); }
    const k = 5.4 + Math.min(t, 10) * .04, j = t < 14 ? rnd(-4, 4) : 0; stamp({ ...me.pose, x: 0, air: false }, 1, 400 + j, 226 + 148 * k, 1, k);
    cineText(t < 26 ? 'Hả…?' : 'Cay thật luôn á?', 400, 420, 26, '#ffe08a', clamp((t - 4) / 6, 0, 1));
  } else if (t < CUT.zip) { zoomed(t, 3.2, 238 + 126 * 3.2); // cởi áo hoodie, quăng cả balo đi
    const u = (t - CUT.shock) / (CUT.zip - CUT.shock); if (u > .5) hoodieFly((u - .5) / .5);
    cineText('*cởi áo*', 400, 392, 16, '#c3c9d2', clamp((t - CUT.shock - 4) / 8, 0, 1) * clamp((CUT.zip - t) / 8, 0, 1)); }
  else if (t < CUT.sigh) zoomed(t, 4.6, 214 + 146 * 4.6); // tháo kính lau chậm rãi, lắc đầu
  else if (t < CUT.glass) zoomed(t, 4.6, 214 + 146 * 4.6); // đeo kính lại
  else { // cận mặt liệt: máy dí sát dần, tròng kính loé một vệt sáng
    const u = (t - CUT.glass) / (CUT.wear - CUT.glass), k = 6 + u * 1.6; g.fillStyle = '#0c0d12'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) disc(400, 200, 260 - i * 34, `rgba(200,206,220,${.03 + i * .012})`);
    stamp({ ...me.pose, x: 0, air: false }, 2, 400, 222 + 152 * k, 1, k);
    if (t > CUT.glass + 18 && t < CUT.glass + 30) { const q = (t - CUT.glass - 18) / 12; g.save(); g.globalAlpha = .85 * Math.sin(q * Math.PI); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(160 + q * 420, 120); g.lineTo(220 + q * 420, 120); g.lineTo(120 + q * 420, 300); g.lineTo(60 + q * 420, 300); g.fill(); g.restore(); }
    cineText('…', 400, 420, 34, '#e8eaf0', clamp((t - CUT.glass - 8) / 8, 0, 1));
  }
  if (t > CUT.zip + 6 && t < CUT.wipe) cineText('*lau kính*', 400, 392, 16, '#c3c9d2', clamp((t - CUT.zip - 6) / 10, 0, 1));
  if (t > CUT.wear - 8) { g.fillStyle = `rgba(240,242,248,${(t - CUT.wear + 8) / 8})`; g.fillRect(0, 0, W, H); }
  bars(1); g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Cấu Rỉa (bấm liên tục)'], ['S+J', 'sj', 'Lướt Dép Quét'], ['K J', 'kj', 'Dép Từ Trên Trời'], ['U', 'u', 'Nhấp Nhả Cửa Cái'], ['W+U', 'wu', 'Đẩy Kính Lóe Sáng'], ['S+U', 'su', 'Chạy Vòng Tròn & Phủi Bụi'], ['I', 'i', 'Cấu Rỉa Liên Hoàn'], ['W+I', 'wi', 'Cười Mỉm'], ['S+I', 'tf', 'Full Tilt Overdrive'], ['L', 'dash', 'Lẹt Xẹt'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Ngơ Ngác'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Tát Nhẹ (bấm liên tục)'], ['S+J', 'sj', 'Quét Chân'], ['K J', 'kj', 'Dẫm Mặt'], ['U', 'u', 'Cầm Dép Vỗ Má'], ['W+U', 'wu', 'Đổi Vai Trò'], ['S+U', 'su', 'Phủi Bụi'], ['I', 'i', 'Thở Dài'], ['S+I', 'si', 'Phá Phá Phá (Keyboard Smash)'], ['L', 'dash', 'Lẹt Xẹt'], ['', 'dodge', 'Đánh Vào Không Khí'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || SP.includes(n) || ['i', 'wi', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') || (['hit', 'launch', 'down', 'stun'].includes(me.an) && me.rescue && me.hp <= 350) ? transform() : undefined;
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
function fill() { me.en = 300; if (me.form === 1) me.ap = 100; }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Bình Thường Nhưng Khó Chịu' : 'Dạng 2: Cực Phẩm Mặt Liệt';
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
function stage() { STYLE.stage(bgc, 'nhut1'); STYLE.stage(bgc2, 'long1'); } // sân chung: shared/style.js
function auraBack(a) { // dạng 2: khí trắng xám nhạt, dấu ? và mặt cười nhếch mép mờ ảo bay quanh người
  if (a.form !== 2 || ['down', 'lose'].includes(a.an)) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  for (let i = 0; i < 16; i++) { const u = (T * 1.4 + i * 29) % 150, px = x + Math.sin(i * 2.3 + T / 30) * (40 - u * .1); g.globalAlpha = .35 * (1 - u / 150); g.fillStyle = i % 3 ? '#e6e9ef' : '#c3c9d2'; g.fillRect(Math.round(px), Math.round(y - u), 3, 8); }
  g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const q = (T * .7 + i * 50) % 150, px = x + Math.sin(T / 40 + i * 2.1) * 58, al = .45 * Math.sin(q / 150 * Math.PI); if (i === 1) smirk(px, y - 40 - q, 7, al); else qmark(px, y - 40 - q, 18, '#e8eaf0', al); }
  if (a.counterT > T) { g.globalAlpha = .5 + .3 * Math.sin(T / 3); ring(x, y - 90, 70, 2, '#ffffff'); g.globalAlpha = 1; }
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say(r.id === 'low' ? 'Chán rồi. S+I' : 'TILT đầy! Bấm S+I', 110); } if (!r) warned = '';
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
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * 4, 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * 22, 70, W - 70);
    world();
  }
  if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; }
  if (dm.alt > 0) dm.alt = Math.max(0, dm.alt - 11);
  me.step(); dm.step();
  if (!bot && !over && dm.an === 'idle' && me.an === 'idle' && me.t > 25 && !cut && !fx.length) { // bóng tập tự về đúng khoảng cách
    const gap = GAP[me.form], to = me.x < 400 ? me.x + gap : me.x - gap; if (Math.abs(to - dm.x) > 4) dm.x += Math.sign(to - dm.x) * 4; dm.face = dm.x > me.x ? -1 : 1; me.face = -dm.face;
  }
  for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hud() {
  const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#2b2734'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); };
  bar(20, 16, 330, 14, me.hp / 1000, me.hp <= 350 ? '#e8563f' : '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1);
  for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? '#c9cbe0' : '#4fb4ff');
  if (me.form === 1) { bar(20, 51, 198, 7, me.ap / 100, me.ap >= 100 && T % 20 < 10 ? '#ff6a4d' : '#9aa86a'); g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#e8eaf0'; g.fillText('TILT ' + Math.floor(me.ap) + '%', 226, 59); }
  else { const r = clamp(1 - (me.dodgeT - T) / DODGE_CD, 0, 1); bar(20, 51, 120, 5, r, r >= 1 ? '#e8eaf0' : '#6a6e7a'); g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#e8eaf0'; g.fillText(r >= 1 ? 'NÉ: SẴN SÀNG' : 'NÉ', 148, 57); }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return; const r = route(), en = me.en >= 100;
  const set = (id, ok, txt) => { const e = $('p-' + id); e.classList.toggle('on', ok); const s = e.lastElementChild; if (s.textContent !== txt) s.textContent = txt; };
  set('ap', me.ap >= 100 && en, me.ap >= 100 ? (en ? 'Bấm S+I' : 'Đủ rồi, thiếu 1 vạch năng lượng') : `${Math.floor(me.ap)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm S+I, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
}
function render() {
  if (ult) return ultDraw();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(two ? bgc2 : bgc, 0, 0);
  if (dark) { g.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 50) | 0, GY - 1, 100, 4); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) auraBack(me); if (!cut) ghosts(me); me.draw();
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 120 - q, 14 + q, 2, i % 2 ? '#9aa86a' : '#e8eaf0'); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
