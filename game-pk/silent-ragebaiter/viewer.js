// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của The Silent Ragebaiter.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.dodgeT = 0; this.counterT = 0; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : IDLE2; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut && cut.t < CUT.wear && this.form === 1) { this.pose = cutPose(cut.t); return; } // cảnh biến hình tự điều khiển dáng
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; const n = this.an === 'idle' ? 13 : 8; // vào dáng mới: trộn êm từ dáng cũ, không giật rồi lết
      if (this.t < n) { const u = this.t / n, to = { ...q }; if (this.form === 2 && typeof this.from.fB === 'number' && to.fB > 200 && this.from.fB < 130) to.fB -= 360; this.pose = mix(this.from, to, u * u * (3 - 2 * u)); } else this.pose = q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; const ev = a.k[this.i][2]; if (ev && !ev.at) fire(this, ev); else if (ev && ev.tr) swipe(this, ev);
    }
    const k = a.k[this.i], at = k[2] && k[2].at; this.ft++; if (this.form === 2) stepIn(this, a.k); // at: vung tới nơi ở khung thứ mấy thì đòn mới chạm
    this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, at || k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (a.air) this.pose.air = true;
    if (at) { this.pose.quick = 1; if (this.ft === at) fire(this, k[2]); }
    if (this.form === 2 && T % 2 === 0 && (at && this.ft <= at || this.an === 'dash' && this.i === 1)) ghostOf(this, 'rgb(206,50,26)', 10, 0, .4);
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const X = Math.round(this.x + jx), Y = Math.round(GY - this.alt), m = this._mo, still = this.an === 'idle' && alpha === undefined && !(this === me && cut && cut.t < CUT.wear) && !gesturing(m) && !(window.MOTION && MOTION.busy(this)) && (this.form === 1 || (window.MOTION ? MOTION.hold(this, BODY2.near(this.pose, 2)) : BODY2.near(this.pose, 2)));
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(X, Y); octx.scale(this.face, 1);
    let hd = null;
    if (still) { // đứng yên: dán nguyên ảnh mẫu, đúng từng pixel; thở và nhún rất nhẹ
      const two = this.form === 2, P = two ? FULL2 : PARTS.full1, kind = two ? face2(this.pose) : faceOf(this.pose, 1), SRC = two ? IMG2 : IMG, h2 = two && FORMS2[2].tab['head' + kind], NK = two ? NECK2 : JOINT.neck, Q = two ? [h2[0], h2[1], h2[2], h2[3], Math.round(FORMS2[2].J.neck[0]) - h2[4], Math.round(FORMS2[2].J.neck[1]) - h2[5]] : PARTS['h_' + kind]; let drop = 0;
      fcx.clearRect(0, 0, 130, 130); fcx.drawImage(SRC, P[0], P[1], P[2], P[3], 0, 0, P[2], P[3]);
      if (window.MOTION && MOTION.on && m) { const e = clamp(m.idle / 24, 0, 1); drop = Math.round((1 + Math.sin(m.ph)) * 1.25 * e * e * (3 - 2 * e)); MOTION.paste(octx, fcv, -P[4], -P[5], this, .5, P[2], P[3]); }
      else octx.drawImage(fcv, 0, 0, P[2], P[3], -P[4], -P[5], P[2], P[3]);
      const hx = NK[0], hy = NK[1] + drop; octx.drawImage(SRC, Q[0], Q[1], Q[2], Q[3], hx - Q[4], hy - Q[5], Q[2], Q[3]);
      hd = { m: [1, 0, 0, 1, hx, hy], k: kind, two, glint: 0, cover: false };
      if (tint) { octx.globalCompositeOperation = 'source-atop'; octx.fillStyle = tint; octx.fillRect(-90, -200, 180, 230); octx.globalCompositeOperation = 'source-over'; }
    } else { octx.drawImage(pixelBody(this.pose, this.form, tint), -SX, -SY); const h = this.pose.headAt; hd = h && { ...h, m: [h.m[0], h.m[1], h.m[2], h.m[3], h.m[4] - SX, h.m[5] - SY] }; }
    octx.restore();
    this.hd = hd && !hd.cover && !tint && al === 1 && alpha === undefined ? { ...hd, x: X, y: Y, face: this.face } : null; // đầu nét cao: lớp phủ của sân đấu vẽ (arena.js)
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm; if (alpha === undefined) vien(this, X, Y);
  }
}

const fcv = document.createElement('canvas'), fcx = fcv.getContext('2d'); fcv.width = 130; fcv.height = 130; fcx.imageSmoothingEnabled = false;
const gesturing = m => !!(m && window.MOTION && MOTION.on && (m.idle < 3 || m.idle >= 168 && (m.idle - 168) % 330 < 94)); // đang gãi đầu, lắc đầu thì vẽ bằng khung xương
let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 140, 2: 150 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push(BOPHIM.goi({ t: 0, life, draw, tick, under }));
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
    v.counterT = 0; v.play('pc'); add(26, t => quyDraw(v.x, GY + 70 + t, 2.2 + t * .03, clamp((26 - t) / 14, 0, 1)), null, 1); fireBurst(v.x + 20 * v.face, GY - 120, 26, 5); roarSfx(.6);
    add(3, () => { }, t => { if (t === 2) { const f = foeOf(v), keep = v.face; v.face = f.x > v.x ? 1 : -1; strike(v, [Math.round(dmg * 1.2) + 10, 9999, 16, 'launch', 1], 'counter'); fling(f, 16 * v.face, 6); v.face = keep; } });
    return true;
  }
  if (/^(j\d|sj|kj)$/.test(a.an || '') && FREE.includes(v.an) && !(v.dodgeT > T)) {
    v.dodgeT = T + DODGE_CD / (v.gate >= 8 ? 2 : 1); v.face = a.x > v.x ? 1 : -1; v.play('dodge'); a.en = Math.max(0, (a.en || 0) - 12);
    whoosh();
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
  const heavy = dmg >= 40, col = form === 2 ? '#ff7a2a' : '#b8c97a', size = clamp(40 + dmg, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  if (form !== 2) add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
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
function strike(a, spec, tag = 'j') { if (a.form === 2 && !ult && tag !== 'counter') spec = [spec[0] * gateK(a), ...spec.slice(1)]; const tg = foeOf(a), hp = tg.hp; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 104 - (tg.alt || 0), hard ? spec[0] : 10, a.form); if (a.form === 2 && hard && !ult && spec[3] !== 'soft') { rageHit(a, tg, spec[0], spec[3]); if ((spec[3] || !/^j\d$/.test(a.an)) && T - (a.gateT || -99) > 26) openGate(a); } return hard; }
const chest = tg => [tg.x, GY - 110 - (tg.alt || 0)];
const BUSY = an => !['idle', 'run', 'hit', 'launch', 'down', 'lose', 'win', 'stun'].includes(an);
function fire(a, e) {
  const tg = foeOf(a), f = a.face;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) { if (a.form === 2) add(e.dark - 14, () => { }, t => { dark = Math.min(10.5, t * 1.3) | 0; }); else dark = e.dark; } // dạng 2: tối dần rồi sáng dần if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (a.form === 2) { rageFire(a, e, tg, f); }
  if (e.hit) strike(a, e.hit, 'j');
  if (e.streak) streaks(a);
  if (e.slap) { const [x, y] = chest(tg); slapSfx(); add(18, t => chip('BẠCH', x + rnd(-2, 2), y - 30 - t, 14, '#d84a3a', '#ffffff', pop(t, 18))); }
  if (e.sweep) { for (let i = 1; i <= 4; i++) dust(a.x + (20 + i * 34) * f, GY, 4, f, 7); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 30 - i * 26, x - f * (54 - t * 5), GY - a.alt - 30 - i * 26, 2, a.form === 2 ? 'rgba(255,150,70,.8)' : 'rgba(220,226,236,.8)'); } });
  if (e.focus) add(11, t => { const x = a.x + 12 * f, y = GY - 120; line(x - 26 - t * 3, y, x + 26 + t * 3, y, Math.max(1, 4 - t / 4), '#e8eaf0'); });
  if (e.dashIn) { const to = tg.x - 78 * f, d = (to - a.x) * f; if (d > 0) { const from = a.x, go_ = Math.min(d, e.dashIn) * f; if (a.form === 2) add(6, () => { }, t => { a.x = clamp(a.x + go_ * (ease(t / 6) - ease((t - 1) / 6)), 70, W - 70); }); else a.x = clamp(a.x + go_, 70, W - 70); streaks(a); dust(from, GY, 5, -f, 6); } }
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
  if (e.smug) { if (Math.abs(tg.x - a.x) < 420) { tg.en = Math.max(0, (tg.en || 0) - 30); a.ap = Math.min(100, (a.ap || 0) + 25); }
    const x = tg.x; add(50, t => { for (let i = 0; i < 5; i++) { const q = i * 1.256 + t / 14; smirk(x + Math.cos(q) * 56, GY - 120 + Math.sin(q) * 40, 9, pop(t, 50)); } }); bubble(a, 'Hửm?'); }
  // Cầm Dép Vỗ Má
  if (e.whack) { const [dmg, last] = e.whack, [x, y] = chest(tg); slapSfx(); if (a.form === 2) sparks(x, y, '#ff8a2a', last ? 14 : 7); shake = Math.max(shake, last ? 16 : 6);
    add(20, t => chip(last ? 'BẠCH!!!' : 'BẠCH', x + rnd(-3, 3), y - 34 - t * 1.4, last ? 20 : 15, '#d84a3a', '#ffffff', pop(t, 20)));
    if (strike(a, [dmg, 170, last ? 8 : 0, last ? 'down' : 0, 1]) && last) { crack(tg.x, true); dust(tg.x, GY, 14, 0, 11); } }
  if (e.counter) { a.counterT = T + e.counter; }
  if (e.sigh) { const x = a.x + 14 * f, y = GY - 116; whoosh(); thud(.8); shake = Math.max(shake, 12); // Phì Khói: gầm một tiếng, khói trắng phì ra hai bên, vòng nhiệt đỏ lan rộng
    add(26, t => { for (let i = 0; i < 4; i++) { const r = (t + i * 4) * 14; g.globalAlpha = clamp(1 - r / 340, 0, 1); ring(x, y, r, Math.max(1, 8 - t / 4), i % 2 ? '#ffe08a' : '#ff5a2a'); } g.globalAlpha = 1; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) steamPuff(a.x + d * 9, y + 2 - i * 5, d, clamp(t / 26 - i * .1, 0, 1), 1.7); });
    const gx = a.x; add(26, () => { }, t => { if (t % 6 === 1 && t < 20) { const d = 62 + (t / 6 | 0) * 74; for (const s of [-1, 1]) if (gx + s * d > 40 && gx + s * d < W - 40) firePillar(gx + s * d); } }); lavaCrack(clamp(gx, 90, W - 90), 1); roarSfx(.8); // cột lửa phụt dần ra hai bên
    if (strike(a, [50, 290, 12, 'launch', 1])) fling(tg, 10 * f, 7); }
  if (e.compact) startUlt(a);
}
function star(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785, k = i % 2 ? r * .25 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Cấu Rỉa (bấm liên tục)'], ['S+J', 'sj', 'Lướt Dép Quét'], ['K J', 'kj', 'Dép Từ Trên Trời'], ['U', 'u', 'Nhấp Nhả Cửa Cái'], ['W+U', 'wu', 'Đẩy Kính Lóe Sáng'], ['S+U', 'su', 'Chạy Vòng Tròn & Phủi Bụi'], ['I', 'i', 'Cấu Rỉa Liên Hoàn'], ['S+I', 'wi', 'Cười Mỉm'], ['J+K', 'tf', 'Full Tilt Overdrive'], ['L', 'dash', 'Lẹt Xẹt'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Ngơ Ngác'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Quyền, Móc, Gối, Cước (bấm liên tục)'], ['S+J', 'sj', 'Tảo Địa'], ['K J', 'kj', 'Giáng Gót'], ['U', 'u', 'Mưa Đấm'], ['W+U', 'wu', 'Địa Chấn'], ['S+U', 'su', 'Quỷ Ảnh Song Cước'], ['I', 'i', 'Quỷ Quyền'], ['W+I', 'wi', 'Gồng: đỡ rồi nổ trả, mở cổng'], ['S+I', 'si', 'Bát Môn'], ['L', 'dash', 'Lướt Lửa'], ['', 'dodge', 'Ảnh Tàn'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || SP.includes(n) || ['i', 'wi', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Bình Thường Nhưng Khó Chịu' : 'Dạng 2: Cay Thật Rồi';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => k ? act(n) : me.set()[n] && go(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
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
function stage() { STYLE.stage(bgc, 'nhut1'); STYLE.stage(bgc2, { sky: ['#1a0608', '#2e090c', '#4c1010', '#741a16', '#a02c1a', '#cc4e28'], sun: [400, 262, 78, '#ff8a3a'], far: '#3a0e10', near: '#1a070a', win: ['#ffb04a', '#5a1614'], lit: .22, ground: ['#28100f', '#5c2a20', '#3a1614'] }); } // sân chung: shared/style.js
/* aura ôm sát người: lấy đúng bóng dáng vừa vẽ (off), loang ra ngoài vài hạt pixel theo từng đường cong tay chân, dày mỏng chạy dọc theo viền; bên trong người phủ một lớp màu mỏng.
 * AUR: [viền trong sáng, giữa, ngoài sẫm, độ dày tính bằng hạt 2 px, độ đậm] cho từng dạng */
const AUR = { 1: [[214, 255, 176], [98, 222, 92], [30, 138, 58], 4.6, .8], 2: [[255, 232, 140], [255, 128, 40], [206, 40, 22], 5, .85, [255, 196, 140], 11.5] }; // dạng 2 thêm quầng ngoài: màu nhạt, độ rộng
const AW = 96, AH = 100, VC = document.createElement('canvas'), VQ = (VC.width = AW, VC.height = AH, VC.getContext('2d', { willReadFrequently: true })), VD = new Float32Array(AW * AH), VI = VQ.createImageData(AW, AH);
function vien(a, X, Y) { // (X, Y): chỗ chân đứng
  const k = a.xanh || 0; if (a !== me || cut || ult || k <= 0) return; const [c0, c1, c2, day, dam, c3, rong] = AUR[a.form], L = X - AW, U = Y - AH * 2 + 30;
  VQ.clearRect(0, 0, AW, AH); VQ.imageSmoothingEnabled = false; VQ.drawImage(off, L, U, AW * 2, AH * 2, 0, 0, AW, AH); const S = VQ.getImageData(0, 0, AW, AH).data, O = VI.data;
  for (let i = 0; i < AW * AH; i++) VD[i] = S[i * 4 + 3] > 110 ? 0 : 99;
  for (let y = 1; y < AH - 1; y++) for (let x = 1; x < AW - 1; x++) { const p = y * AW + x; VD[p] = Math.min(VD[p], VD[p - 1] + 1, VD[p - AW] + 1, VD[p - AW - 1] + 1.41, VD[p - AW + 1] + 1.41); } // khoảng cách tới viền người
  for (let y = AH - 2; y > 0; y--) for (let x = AW - 2; x > 0; x--) { const p = y * AW + x; VD[p] = Math.min(VD[p], VD[p + 1] + 1, VD[p + AW] + 1, VD[p + AW + 1] + 1.41, VD[p + AW - 1] + 1.41); }
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const p = y * AW + x, d = VD[p], o = p * 4; let c = c1, al = 0;
    if (d === 0) { const mep = x && y && x < AW - 1 && y < AH - 1 && (VD[p - 1] || VD[p + 1] || VD[p - AW] || VD[p + AW]); c = mep ? c0 : c1; al = mep ? .34 : .13; }
    else if (d < day + 2) { const w = day + Math.sin(y * .34 + T * .13 + x * .11) * .9 + Math.sin(y * .17 + T * .21 - x * .27) * .8; if (d < w) { const u = d / w; c = u < .3 ? c0 : u < .66 ? c1 : c2; al = u < .3 ? .8 : u < .66 ? .58 : .34; } }
    if (rong && !al && d < rong + 2) { const w = rong + Math.sin(y * .16 + T * .08 + x * .06) * 1.1 + Math.sin(x * .13 - T * .06) * .7; if (d < w) { c = c3; al = d > w - 1.2 ? .46 : .27; } } // vòng ngoài cùng, mép hơi rõ hơn trong lòng
    O[o] = c[0]; O[o + 1] = c[1]; O[o + 2] = c[2]; O[o + 3] = al * 255;
  }
  VQ.putImageData(VI, 0, 0); const sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = k * dam * (.9 + .1 * Math.sin(T / 10)); g.drawImage(VC, L, U, AW * 2, AH * 2); g.restore(); g.imageSmoothingEnabled = sm;
}
function auraNhip(a) { a.xanh = clamp((a.xanh ?? 0) + ((a.pose.al ?? 1) < .5 ? -.12 : .05), 0, 1); }
function auraXanh(a) { // dạng 1: quầng sáng xanh rất nhẹ sau lưng, vài đốm sáng bay lên; phần chính là vien()
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt, k = a.xanh, low = ['down', 'launch', 'lose'].includes(a.an); if (k <= 0 || low) return;
  g.save(); for (let i = 0; i < 4; i++) { g.globalAlpha = k * .04; disc(x, y - 58, 60 - i * 12 + Math.sin(T / 12) * 3, i > 1 ? '#b8ff9a' : '#3fd06a'); }
  for (let i = 0; i < 6; i++) { const u = (T * 1.1 + i * 37) % 130; g.globalAlpha = k * .8 * (1 - u / 130); g.fillStyle = i % 3 ? '#7be86a' : '#e6ffd0'; g.fillRect(Math.round(x + Math.sin(i * 2.3 + T / 26) * (38 - u * .1)), Math.round(y - u), 2, i % 2 ? 4 : 2); }
  g.restore();
}
/* khói toả từ người dạng 2 (máu đang cháy): thưa, mỏng, chỉ vài cụm một lúc */
const KHOI = [['#7c7078', '#b9aeb4'], ['#988c94', '#ddd4d8'], ['#aaa0a6', '#f0eaec']].map(([d, l], j) => { const c = document.createElement('canvas'); c.width = c.height = 16; const q = c.getContext('2d'); for (const [px, py, r, m] of [[8, 9, 5.6, d], [5, 7, 3.4, d], [11.5, 6.5, 3.6, d], [8, 7, 4, l], [5, 6, 2, l], [11, 5.5, 2.2, l]]) { q.fillStyle = m; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x + .5 - px, y + .5 - py) < r - (j === 2 && (x + y) % 5 === 0 ? 1 : 0)) q.fillRect(x, y, 1, 1); } return c; });
function khoiNguoi(a) { // mỗi cụm là một hạt thật trên sân: rời người rồi thì đứng lại phía sau, không chạy theo
  const x0 = a._kx ?? a.x, v = clamp(a.x - x0, -8, 8); if (a._kt === T) return; a._kt = T; a._kx = a.x;
  if (a.form !== 2 || cut || ult || (a.pose.al ?? 1) < .5 || ['down', 'lose'].includes(a.an) || (a._kn = (a._kn ?? 6) - 1) > 0) return; a._kn = rnd(11, 19);
  const cho = [[-20, 88], [18, 90], [-6, 112], [6, 100]][Math.random() * 4 | 0], ph = rnd(0, 6), to = rnd(.55, .8), day = Math.random() < .7 ? 1 : 0; // bốc từ hai vai, đỉnh đầu, gáy
  let x = a.x + (a.pose.x || 0) * SPRK * a.face + cho[0] * a.face, y = GY - a.alt - cho[1], vx = v * .3, vy = -.35;
  add(80, t => { const u = t / 80, z = to + 1.15 * Math.sqrt(u), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.globalAlpha *= .9 * Math.min(1, t / 7) * (1 - u) / (.7 + z * .3); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round((ph + u * 1.2) / .4) * .4); g.drawImage(KHOI[Math.min(2, u * 3.2 | 0)], Math.round(-8 * z), Math.round(-8 * z), Math.round(16 * z), Math.round(16 * z)); g.restore(); g.imageSmoothingEnabled = sm; },
    t => { vy += t < 24 ? -.032 : .013; vy = Math.min(vy, -.3); vx = vx * .95 + Math.sin(y * .045 + ph * .4 + T * .02) * .02 * Math.min(1, t / 20); x += vx; y += vy; }, day); // khí nóng: bốc nhanh dần, nguội thì chậm lại, càng lên cao càng nở, loãng và đung đưa theo luồng gió chung
}
function auraBack(a) { // dạng 2: mặt quỷ đỏ sau lưng, đá vụn bay lên, khói phì hai bên má
  auraNhip(a); if (a.form !== 2) return auraXanh(a); const low = ['down', 'launch', 'lose'].includes(a.an), x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  a.rage = clamp((a.rage ?? 0) + (low ? -.06 : .04), 0, 1); const k = a.rage; if (k <= 0) return; const big = /^(i|si|win)$/.test(a.an) ? 1 : 0; a.roar = lerp(a.roar || 0, big, .12);
  g.save(); g.globalAlpha = k; quyDraw(x, y + 18 + a.roar * 50, 1.25 + a.roar * .6, .72 + .14 * Math.sin(T / 11) + a.roar * .2);
  for (let i = 0; i < 5; i++) { g.globalAlpha = k * .045; disc(x, y - 60, 74 - i * 12 + Math.sin(T / 9) * 3, i > 2 ? '#ffb04a' : '#ff5a2a'); }
  if (T % 28 < 7) { const n = T / 28 | 0, r = q => { const v = Math.sin(n * 12.9898 + q * 78.233) * 43758.5; return v - Math.floor(v); }, d = r(1) > .5 ? 1 : -1, top = 128 - r(2) * 52; g.globalAlpha = k; bolt(x + d * (30 + r(3) * 14), y - top, x + d * (50 + r(4) * 16), y - Math.max(4, top - 74 - r(5) * 16), n + (T % 7 > 3 ? .5 : 0), 2, undefined, 2); } // tia sét nhỏ, nhá liên tục, mỗi lần một chỗ khác quanh người
  for (let i = 0; i < 6; i++) { const u = ((T * .9 + i * 41) % 150) / 150, s = 3 + i % 3 * 2, px = x + (i % 2 ? 1 : -1) * (34 + i * 7) + Math.sin(T / 30 + i) * 4, py = y - u * 128; g.globalAlpha = k * clamp((1 - u) * 3, 0, 1) * clamp(u * 8, 0, 1); rock(i, px, py, i % 3 ? .75 : 1, i + T / 40); }
  for (let i = 0; i < 12; i++) { const u = (T * 1.7 + i * 31) % 120; g.globalAlpha = k * (1 - u / 120); g.fillStyle = i % 3 ? '#ffb04a' : '#fff0a0'; g.fillRect(Math.round(x + Math.sin(i * 2.3 + T / 24) * (46 - u * .12)), Math.round(y - u), 2, i % 2 ? 4 : 2); }
  g.restore();
}
function steamFace(a) { // khói phì ra hai bên má lúc đứng gầm; vẽ trước mặt
  khoiNguoi(a); rageFront(a); gatePips(a); if (a.form !== 2 || a.an !== 'idle' || cut || (a.pose.al ?? 1) < 1) return; const u = (T % 96) / 44; if (u >= 1) return; const x = a.x + (NECK2[0] + 1) * a.face, y = GY - a.alt + NECK2[1] - 4;
  steamPuff(x - 4, y, -1, u, .62); steamPuff(x + 8, y, 1, u, .62);
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say(r.id === 'low' ? 'Cay rồi đó. J+K' : 'TILT đầy! Bấm J+K', 110); } if (!r) warned = '';
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 200;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; for (const f of fx) if (!f.tick || f.vis) f.t++; fx = fx.filter(f => f.t < f.life); return; } // khựng hình: người đứng lại nhưng lửa, tia vẫn cháy tiếp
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
  else { const r = clamp(1 - (me.dodgeT - T) / DODGE_CD, 0, 1); bar(20, 51, 120, 5, r, r >= 1 ? '#e8eaf0' : '#6a6e7a'); g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#e8eaf0'; if (me.form === 1) g.fillText(r >= 1 ? 'NÉ: SẴN SÀNG' : 'NÉ', 148, 57); }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return; const r = route(), en = me.en >= 100;
  const set = (id, ok, txt) => { const e = $('p-' + id); e.classList.toggle('on', ok); const s = e.lastElementChild; if (s.textContent !== txt) s.textContent = txt; };
  set('ap', me.ap >= 100 && en, me.ap >= 100 ? (en ? 'Bấm J+K' : 'Đủ rồi, thiếu 1 vạch năng lượng') : `${Math.floor(me.ap)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm J+K, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
}
function render() {
  if (ult) return ultDraw();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(two ? bgc2 : bgc, 0, 0);
  if (dark) { g.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 50) | 0, GY - 1, 100, 4); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) auraBack(me); if (!cut) ghosts(me); me.draw(); steamFace(me);
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 120 - q, 14 + q, 2, i % 2 ? '#9aa86a' : '#e8eaf0'); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
