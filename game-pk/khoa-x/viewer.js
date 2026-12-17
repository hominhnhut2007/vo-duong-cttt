// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm của KhoaX.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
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
const GAP = { 1: 140, 2: 150 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });
const foeOf = a => a === dm ? me : dm;
const pop = (t, life) => clamp(Math.min(t / 6, (life - t) / 6), 0, 1);

function sparks(x, y, c = '#c8ffb0', n = 9) {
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
  if (v.form === 2) dmg *= .85;
  if (block) dmg *= .15; dmg = Math.round(dmg);
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  if (A.form === 1 && A === me) gainAp(A, tag); if (v.form === 1 && v === me) v.ap = Math.min(100, v.ap + (block ? 2 : 6));
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 136 - t * .7, kind ? 3 : 2));
  if (block) { punch(.03, 8, v.x, GY - 80); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 80, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if (kind === 'stun') { v.play('stun'); kind = 0; } else if (!soft || FREE.includes(v.an)) v.play(kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}

/* ---------- thanh HẮC KHÍ: tích khi đánh trúng. Đầy thì mở dạng 2 ---------- */
const GAINS = { j: 4, shot: 8, seal: 14, flurry: 3, burst: 10, shadow: 8 };
function gainAp(a, tag) { a.ap = Math.min(100, a.ap + (GAINS[tag] ?? 4)); }
function route(a = me) { // đường đang mở
  if (a.form !== 1) return null;
  if (a.rescue && a.hp > 0 && a.hp <= 350) return { id: 'low', cost: 0 };
  if (a.ap >= 100 && a.en >= 100) return { id: 'ap', cost: 100 };
  return null;
}
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#050507'], [0, '#c8ff8a']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- hình hiệu ứng ---------- */
function burstFx(x, y, r, c = TOXIC) { add(14, t => { const q = ease(t / 14); ring(x, y, r * q, Math.max(1, 9 - t * .7), c); for (let i = 0; i < 14; i++) { const a = i * .449; line(x + Math.cos(a) * r * q * .6, y + Math.sin(a) * r * q * .6, x + Math.cos(a) * r * (q * 1.25 + .1), y + Math.sin(a) * r * (q * 1.25 + .1), Math.max(1, 5 - t / 3), c); } kirby(x, y, r * q * .8, 8, x | 0, 1 - t / 14); }); }
function streaks(a) { const x = a.x, f = a.face; add(9, t => { for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 14 - i * 16, x - f * (110 + i * 13), GY - a.alt - 14 - i * 16, Math.max(.6, 3 - t / 3), i % 2 ? 'rgba(58,211,79,.7)' : 'rgba(220,255,210,.7)'); }); }
function smoke(x, y, n = 10) { const p = Array.from({ length: n }, () => [rnd(-1.4, 1.4), rnd(-1.6, -.3), rnd(6, 14)]); add(22, t => { for (const [vx, vy, r] of p) { const q = r * (1 - t / 26); disc(x + vx * t * 2, y + vy * t * 2, q + 2, 'rgba(58,211,79,.5)'); disc(x + vx * t * 2, y + vy * t * 2, q, '#0b0b0f'); } }); }
function bubble(a, text) { const x = a.x + 30 * a.face, y = GY - 140; add(60, t => { const al = pop(t, 60); g.globalAlpha = al; g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(text).width + 20; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - 22, w + 4, 30); g.fillStyle = '#e8ffe0'; g.fillRect(x - w / 2, y - 20, w, 26); g.fillStyle = OUT; g.textAlign = 'center'; g.fillText(text, x, y - 1); g.textAlign = 'left'; g.globalAlpha = 1; }); }
const handAt = a => { const h = a.pose.hand || [30, -110]; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };

// tiếng tạo bằng code: thụp trầm cho đòn, xèo xèo cho sét, ù ù cho tia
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
  const heavy = dmg >= 40, col = form === 2 ? TOXIC : GREEN, size = clamp(40 + dmg * .8, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, '#f2ffe8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), '#f2ffe8'); });
  if (heavy && y > GY - 130) dust(x, GY, 10, 0, 9);
}
// địch bị quăng: trọng lực, nảy đất, dội tường
function fling(tg, vx, vy, { bounces = 2 } = {}) {
  let alt = tg.alt || 1, n = 0, walls = 0, done = false; const id = tg.flingId = (tg.flingId || 0) + 1;
  add(120, () => { }, () => {
    if (done || tg.flingId !== id || tg.hp === undefined) return; vy -= .62; alt += vy; let x = tg.x + vx;
    if ((x <= 72 && vx < 0) || (x >= W - 72 && vx > 0)) { x = clamp(x, 72, W - 72); if (Math.abs(vx) > 4 && !walls++) { shake = 14; thud(.7); burstFx(x, GY - 60 - alt, 90); crack(x, false); } vx *= -.4; }
    if (alt <= 0) { alt = 0; if (++n > bounces || Math.abs(vy) < 3) done = true; else { shake = Math.max(shake, 10 - n * 4); thud(.4 / n); dust(x, GY, 10, 0, 10); vy = -vy * .45; vx *= .6; } }
    tg.x = x; tg.alt = alt;
  });
}

/* ---------- sự kiện của chiêu ---------- */
function strike(a, spec, tag = 'j') { const tg = foeOf(a), hp = tg.hp; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 74 - (tg.alt || 0), hard ? spec[0] : 10, a.form); return hard; }
const chest = tg => [tg.x, GY - 76 - (tg.alt || 0)];
const ghostAt = (a, x) => ({ x, face: a.face, form: a.form, alt: 0 }); // "người đánh" thay mặt cho đạn, ấn, cột sáng
function fire(a, e) {
  const tg = foeOf(a), f = a.face;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) strike(a, e.hit, 'j');
  if (e.streak) streaks(a);
  if (e.leak) { const n = e.leak; add(16, t => { const [x, y] = handAt(a); kirby(x, y, 6 + n * 4 + t, 3 + n * 2, (x | 0) + t, 1 - t / 16); for (let i = 0; i < n + 1; i++) wisp(x - f * i * 4, y + 6, 12 + n * 6, 4, i * 3 + a.x, .8 - t / 20); }); }
  if (e.sweep) { for (let i = 1; i <= 4; i++) dust(a.x + (20 + i * 34) * f, GY, 4, f, 7); if (a.form === 2) for (let i = 1; i <= 3; i++) smoke(a.x + (30 + i * 40) * f, GY - 6, 4); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 20 - i * 18, x - f * (54 - t * 5), GY - a.alt - 20 - i * 18, 2, i % 2 ? 'rgba(58,211,79,.8)' : 'rgba(10,10,14,.8)'); } });
  if (e.smoke) smoke(a.x, GY - 50, 12);
  if (e.focus) add(11, t => { const [x, y] = handAt(a); ring(x, y, 30 - t * 2, 2, TOXIC); });
  if (e.dashIn) { const to = tg.x - 70 * f, d = (to - a.x) * f; if (d > 0) { const from = a.x; a.x = clamp(a.x + Math.min(d, e.dashIn) * f, 70, W - 70); streaks(a); dust(from, GY, 5, -f, 6); } }
  // Ám Quyền: nắm tay nổ hắc khí
  if (e.fistBurst) { const [dmg] = e.fistBurst; { const [x, y] = handAt(a); burstFx(x + 30 * f, y, 60); smoke(x + 20 * f, y, 8); }
    if (strike(a, [dmg, 175, 10, 'launch'], 'burst')) fling(tg, 9 * f, 6); }
  // đạn: Hắc Tiễn (dạng 1) và Hắc Cầu (dạng 2)
  if (e.shot) { const s = e.shot, [x0, y0] = handAt(a); let x = x0 + 14 * f, done = false, life = 0; const y = y0, seed = rnd(0, 99);
    if (s.big) { whoosh(); thud(.4); } else zapSfx();
    add(140, t => { if (done) return; const r = s.r;
      for (let i = 1; i < 6; i++) disc(x - f * i * r * .7, y + Math.sin(t / 2 + i) * 2, Math.max(1, r * (1 - i / 6)), i % 2 ? 'rgba(58,211,79,.45)' : 'rgba(10,10,14,.6)');
      disc(x, y, r + 5, 'rgba(58,211,79,.4)'); disc(x, y, r + 2, TOXIC); disc(x, y, r, VOID); kirby(x, y, r * .9, s.big ? 10 : 3, seed + (t >> 2), 1);
      if (s.big) for (let i = 0; i < 3; i++) bolt(x, y, x + Math.cos(t / 3 + i * 2.1) * r * 1.8, y + Math.sin(t / 3 + i * 2.1) * r * 1.8, t + i, 1.5);
    }, t => { if (done) return; x += s.sp * f; life = t;
      const v = tg; if (Math.abs(v.x - x) < 30 + s.r * .6 && (v.alt || 0) < 110 && v.an !== 'dash' && v.hp > 0) { done = true; const by = ghostAt(a, x - 40 * f);
        if (strike(by, [s.dmg, 120, s.kb, s.kind], 'shot') && s.kind === 'launch') fling(tg, 10 * f, 8); burstFx(x, y, s.big ? 110 : 50); if (s.big) { crack(v.x, true); debris(v.x, GY - 6, 8); } }
      if (x < -40 || x > W + 40) done = true; }); }
  if (e.behind) { const from = a.x, side = tg.x + e.behind * f > W - 70 || tg.x + e.behind * f < 70 ? -1 : 1; a.x = clamp(tg.x + e.behind * f * side, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; const to = a.x;
    add(14, t => { for (let i = 0; i < 3; i++) line(from, GY - 20 - i * 24, to, GY - 20 - i * 24, Math.max(.5, 4 - t / 3), 'rgba(58,211,79,.55)'); }); smoke(to, GY - 50, 10); whoosh(); }
  if (e.jab) { const [dmg, last] = e.jab, y = GY - 70 - rnd(0, 40), gap = (tg.x - a.x) * a.face;
    if (gap > 120 && gap < 400) { streaks(a); a.x = clamp(tg.x - 100 * a.face, 70, W - 70); }
    add(7, t => { line(a.x + 30 * a.face, y, a.x + 100 * a.face, y, Math.max(1, 7 - t), 'rgba(168,255,112,.8)'); kirby(a.x + 90 * a.face, y, 10, 3, t + y, 1 - t / 7); });
    if (strike(a, [dmg, 180, last ? 10 : 0, last ? 'launch' : 0, 1], 'flurry') && !last) tg.x = clamp(a.x + 96 * a.face, 70, W - 70); }
  // Hắc Ấn: ấn chú dưới chân địch, chậm một nhịp rồi trói choáng
  if (e.seal) { const sx = clamp(tg.x, 80, W - 80); let fired = false;
    add(60, t => { const k = ease(clamp(t / 14, 0, 1)); sigil(sx, GY + 2, 60 * k, t / 8, fired ? 1 - (t - 26) / 34 : .9); if (fired && t < 46) for (let i = 0; i < 4; i++) bolt(sx + (i - 1.5) * 26, GY, sx + (i - 1.5) * 10, GY - 120, t + i, 2); },
      t => { if (t === 26) { fired = true; zapSfx(); if (Math.abs(tg.x - sx) < 80 && (tg.alt || 0) < 50) { strike(ghostAt(a, sx - 30 * f), [24, 9999, 0, 'stun', 1], 'seal'); add(50, q => kirby(tg.x, GY - 60, 40, 12, q >> 2, pop(q, 50))); } } }, 1); }
  // Lướt Bóng Tối: xuyên qua người địch, để lại vệt chém hắc khí
  if (e.shadowDash) { const from = a.x, d = (tg.x - a.x) * f, through = d > -20 && d < 340, to = clamp(through ? tg.x + 100 * f : a.x + 260 * f, 70, W - 70); a.x = to; whoosh(); smoke(from, GY - 50, 12); smoke(to, GY - 50, 10);
    add(20, t => { const al = 1 - t / 20; g.globalAlpha = al; for (let i = 0; i < 4; i++) { const y = GY - 30 - i * 22; line(from, y, to, y + (i - 1.5) * 3, 10 - i * 2, i % 2 ? '#0b0b0f' : GREEN); } g.globalAlpha = 1; kirby((from + to) / 2, GY - 60, Math.abs(to - from) * .4, 16, 9, al); });
    if (through) { a.face = -f; add(6, () => { }, q => { if (q === 5) { if (strike(a, [78, 9999, 8, 'down', 1], 'shadow')) { burstFx(tg.x, GY - 70, 80); } } }); } }
  if (e.charge) { const n = e.charge; add(n, t => { const [x, y] = handAt(a), k = t / n; for (let i = 0; i < 10; i++) { const q = i * .628 + t / 4, r = 70 * (1 - k) + 8; disc(x + Math.cos(q) * r, y + Math.sin(q) * r, 3, i % 2 ? VOID : TOXIC); } disc(x, y, 6 + k * 14, 'rgba(58,211,79,.45)'); disc(x, y, 3 + k * 10, VOID); }); }
  // Cột Sáng Hủy Diệt
  if (e.pillar) { const sx = clamp(tg.x, 80, W - 80); let up = 0;
    add(70, t => { if (t < 24) { sigil(sx, GY + 2, 70 * ease(t / 14), t / 6, .9); return; } const q = t - 24, w = 46 * (q < 6 ? q / 6 : q > 34 ? (46 - q) / 12 : 1); if (w <= 0) return;
      g.globalAlpha = .35; g.fillStyle = GREEN; g.fillRect(sx - w * 1.6, -20, w * 3.2, GY + 20); g.globalAlpha = .9; g.fillStyle = TOXIC; g.fillRect(sx - w, -20, w * 2, GY + 20); g.globalAlpha = 1; g.fillStyle = '#f2ffe8'; g.fillRect(sx - w * .35, -20, w * .7, GY + 20);
      for (let i = 0; i < 16; i++) { const y = GY - ((q * 12 + i * 37) % (GY + 40)), px = sx + (hash(i) - .5) * w * 1.4, s = 3 + hash(i + 9) * 8; disc(px, y, s + 2.2, TOXIC); disc(px, y, s, VOID); }
      sigil(sx, GY + 2, 90, t / 4, .8); },
      t => { if (t === 24) { up = 1; flash = 6; shake = 18; thud(.9); hum(); crack(sx, true); debris(sx, GY - 6, 10); if (Math.abs(tg.x - sx) < 74 && strike(ghostAt(a, sx - 30 * f), [92, 9999, 4, 'launch', 1], 'burst')) fling(tg, 2 * f, 13); } if (up && t % 6 === 0) hum(); }, 1); }
  if (e.zap) { const [x, y] = handAt(a), [cx, cy] = chest(tg); zapSfx(); add(10, t => { bolt(x, y, cx, cy, t * 7, 3); bolt(x, y, cx, cy - 10, t * 5 + 3, 2, GREEN); }); }
  // Hắc Lôi Bạo: sét xanh toả ra mọi hướng quanh người, nhát cuối nổ hất văng
  if (e.storm !== undefined) { const k = e.storm, last = k === 2, x = a.x, y = GY - 70; zapSfx(); shake = Math.max(shake, last ? 16 : 8);
    add(16, t => { for (let i = 0; i < 9; i++) { const q = i * .698 + k, r = 90 + k * 60 + t * 6; bolt(x, y, x + Math.cos(q) * r, y + Math.sin(q) * r * .7, t * 3 + i + k * 20, last ? 3 : 2); } kirby(x, y, 60 + k * 40, 10 + k * 6, t >> 1, 1 - t / 16); });
    if (strike(a, [last ? 70 : 34, 260 + k * 30, last ? 14 : 0, last ? 'launch' : 0, 1], 'storm') && last) fling(tg, 12 * (tg.x > a.x ? 1 : -1), 8); }
  if (e.ultStart) startUlt(a);
}
function star(x, y, r, c) { if (r <= 0) return; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * .785, k = i % 2 ? r * .25 : r; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); }

/* ---------- cảnh biến hình: dõi theo một bóng hình bay đi New Zealand mà không đi theo được ---------- */
// 1. sân bay đêm: sau tấm kính, bóng hình kéo vali đi về cổng "AUCKLAND · NEW ZEALAND"  2. vé của KhoaX bị đóng dấu TỪ CHỐI
// 3. máy bay cất cánh, mất hút  4. cận mặt, tròng kính hắt ánh xanh  5. áo choàng đen bùng ra, sàn nứt, Kirby dots phủ kín  6. thẻ tên
const CUT = { gate: 110, ticket: 170, plane: 228, face: 290, wear: 330, end: 392 };
const REACH = { ...IDLE, sad: 1, fist: 0, palm: 1, aF: 82, fF: 92, aB: -4, fB: 12, head: -2, torso: 2 };
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Hắc khí chưa đầy', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? CUT.plane : 0 }; seenCut = true; fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Hắc Vương Giáng Thế';
}
function goForm2() { me.form = 2; me.ap = 0; me.pose = { ...LORD }; me.play('idle'); }
function cutPose(t) {
  if (t < CUT.gate) return { ...REACH, aF: 82 + Math.sin(t / 20) * 3 };
  if (t < CUT.plane) return { ...IDLE, sad: 1, fist: 0, head: -22, aF: 6, fF: 10, aB: -4, fB: 8, torso: -2 };
  if (t < CUT.face) { const u = (t - CUT.plane) / (CUT.face - CUT.plane); return { ...IDLE, sad: u < .55, angry: u >= .55, head: lerp(12, 2, u), fist: 1, lensGreen: u > .4, glint: u > .8 ? 1 : 0 }; }
  return { ...IDLE, angry: 1, lensGreen: 1, palm: 1, aF: 120, fF: 130, aB: 110, fB: 120, head: -10, torso: -4, tL: -26, kL: 2, tR: 28, kR: 12 };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t === 2) thud(.2); if (t === CUT.gate + 24) { shake = 12; thud(.8); } if (t === CUT.ticket + 4) whoosh();
  if (t === CUT.face) { shake = 22; thud(1); hum(); crack(me.x, true); debris(me.x, GY - 6, 12); }
  if (t > CUT.face && t < CUT.wear && t % 5 === 0) { hum(); shake = Math.max(shake, 8); }
  if (t === CUT.wear) { flash = 16; shake = 16; goForm2(); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Bóng tối… đi cùng ta.', 100); buttons(); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; }
}
function cutBack() { // luồng hắc khí bùng ra sau lưng khi biến hình và khi vừa bước ra
  if (!cut) return; const t = cut.t; if (t < CUT.face) return;
  const k = clamp((t - CUT.face) / 10, 0, 1) * clamp((CUT.end - t) / 20, 0, 1), x = me.x, y = GY;
  for (let i = -6; i <= 6; i++) wisp(x + i * 14, y, 140 + Math.abs(Math.sin(i + t / 9)) * 120 - Math.abs(i) * 12, 12, i * 7, k * .9);
  kirby(x, y - 90, 150, 30, (t >> 2) + 1, k, t / 30);
}
function zoomed(k, cy) { stamp({ ...me.pose, x: 0, air: false }, me.form, 290, cy, me.face, k); }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
let SUBT = null; const sub = (s, size, col, al = 1) => { SUBT = [s, size, col, al]; }; // phụ đề vẽ sau viền đen, không bị che
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function mono(s, x, y, size, col, al = 1, align = 'left') { g.globalAlpha = al; g.font = `800 ${size}px Consolas,"Courier New",monospace`; g.textAlign = align; g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
// bóng hình kéo vali, đi xa dần
function figure(x, y, s, t, al = 1) {
  g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(s, s); const w = Math.sin(t / 6) * 9, c = '#05070b';
  line(-4, -40, -4 + w, 0, 8, c); line(4, -40, 4 - w, 0, 8, c); // chân
  shape('M-12,-92 Q-14,-60 -10,-38 L10,-38 Q14,-60 11,-92 Q0,-98 -12,-92 Z', c, '#1c2a36', 2); // thân
  disc(0, -106, 12, c); g.strokeStyle = '#1c2a36'; g.lineWidth = 2; g.beginPath(); g.arc(0, -106, 12, 0, 6.284); g.stroke();
  shape('M-6,-118 Q8,-124 14,-108 Q16,-96 10,-90 Q12,-104 4,-112 Z', c, null); // tóc
  line(10, -86, 26, -60, 6, c); // tay kéo vali
  shape('M22,-58 L46,-58 L46,-10 L22,-10 Z', '#0b1016', '#1c2a36', 2); line(26, -58, 26, -66, 3, '#1c2a36'); line(26, -66, 34, -66, 3, '#1c2a36'); disc(26, -6, 3, c); disc(42, -6, 3, c);
  g.restore();
}
function plane(x, y, s, t, al = 1) {
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(-.2); g.scale(s, s); const c = '#03050a';
  shape('M-60,0 Q-50,-8 40,-6 Q62,-4 66,0 Q62,4 40,6 L-50,6 Q-60,4 -60,0 Z', c, '#1a2636', 2);
  shape('M-6,-2 L-30,-40 L-18,-40 L18,-3 Z', c, '#1a2636', 2); shape('M-6,3 L-24,30 L-14,30 L16,4 Z', c, '#1a2636', 2); shape('M-52,-2 L-62,-24 L-54,-24 L-40,-4 Z', c, '#1a2636', 2);
  if (t % 30 < 6) { disc(-26, -38, 3, '#ff5252'); disc(66, 0, 2.4, '#ffffff'); } if ((t + 15) % 30 < 6) disc(-20, 28, 3, '#52ff7a');
  g.restore();
}
function airport(t) { // sân bay đêm, nhìn qua vách kính ra đường băng
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04070d'); gr.addColorStop(.7, '#0b1620'); gr.addColorStop(1, '#060a0e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = (i * 23 + 7) % W; disc(x, 292 + (i % 3), 1.6, i % 4 ? '#e8c060' : '#6fa8ff'); if ((t + i * 7) % 40 < 4) disc(x, 292, 3, 'rgba(255,230,160,.4)'); } // đèn đường băng
  plane(660, 268, .9, t, .9); // máy bay đậu ở cổng
  g.fillStyle = '#081018'; g.fillRect(0, 300, W, 64); g.fillStyle = '#0c141c'; g.fillRect(0, 364, W, H - 364); // sàn nhà ga bóng loáng
  // cổng ra máy bay sáng đèn
  g.fillStyle = 'rgba(255,236,190,.16)'; g.fillRect(700, 210, 90, 154); g.fillStyle = '#ffe9b8'; g.fillRect(712, 222, 66, 4); mono('CỔNG 12', 745, 204, 13, '#ffd98a', 1, 'center');
  const k = clamp(t / (CUT.gate - 10), 0, 1); figure(lerp(520, 742, k), 364, lerp(.85, .5, k), t, clamp((CUT.gate - 4 - t) / 14, 0, 1)); // bóng hình đi xa dần
  // vách kính: khung đứng, vệt phản chiếu
  g.fillStyle = '#101820'; for (let x = 60; x < W; x += 180) g.fillRect(x, 0, 8, 364); g.fillRect(0, 86, W, 6);
  g.globalAlpha = .06; g.fillStyle = '#cfe8ff'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(120 + i * 200, 0); g.lineTo(170 + i * 200, 0); g.lineTo(70 + i * 200, 364); g.lineTo(20 + i * 200, 364); g.fill(); } g.globalAlpha = 1;
  // bảng giờ bay
  box(30, 110, 330, 92, '#07090c', '#1c2430'); mono('CHUYẾN   ĐIỂM ĐẾN              GIỜ', 42, 132, 12, '#8a96a6');
  mono('KX 088   AUCKLAND · NEW ZEALAND  23:40', 42, 156, 12, '#ffd36a'); mono(t % 40 < 26 ? 'ĐANG LÊN MÁY BAY · CỔNG 12' : '', 42, 180, 12, '#7dff8a');
}
function ticket(t) { // thẻ lên máy bay của KhoaX, dấu đỏ dập xuống
  g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) disc(400, 225, 300 - i * 50, `rgba(255,210,140,${.02 + i * .01})`);
  g.save(); g.translate(400, 222); g.rotate(-.05);
  box(-230, -92, 460, 184, '#f1ece0', '#0a0b0e'); g.fillStyle = '#1c3a2a'; g.fillRect(-230, -92, 460, 30); mono('THẺ LÊN MÁY BAY · BOARDING PASS', -214, -71, 13, '#e8f4ea');
  mono('HÀNH KHÁCH', -214, -40, 11, '#6a6a6a'); mono('KHOA X', -214, -20, 20, '#1a1a1a');
  mono('SGN  ✈  AKL', -214, 22, 30, '#1a1a1a'); mono('TP.HCM → AUCKLAND, NEW ZEALAND', -214, 46, 12, '#444');
  mono('CHUYẾN KX 088 · CỔNG 12 · 23:40', -214, 74, 12, '#444');
  g.fillStyle = '#1a1a1a'; for (let i = 0; i < 26; i++) g.fillRect(118 + i * 4, -40, i % 3 ? 2 : 3, 90); // mã vạch
  const q = t - CUT.gate - 18; if (q > 0) { const s = q < 6 ? lerp(2.4, 1, q / 6) : 1; g.save(); g.translate(30, 6); g.rotate(-.22); g.scale(s, s); g.globalAlpha = clamp(q / 3, 0, .92);
    g.strokeStyle = '#c8202a'; g.lineWidth = 6; g.strokeRect(-120, -36, 240, 72); g.lineWidth = 2; g.strokeRect(-110, -27, 220, 54); g.font = '900 40px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#c8202a'; g.fillText('TỪ CHỐI', 0, 14); g.textAlign = 'left'; g.restore(); }
  g.restore();
  if (q > 10) sub('Không đi được.', 24, '#e8e2d6', clamp((q - 10) / 8, 0, 1));
}
function night(t) { // máy bay cất cánh vào trời đêm, nhỏ dần rồi mất hút
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#02040a'); gr.addColorStop(.75, '#0a1424'); gr.addColorStop(1, '#16202e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i + 50) * 300; g.fillStyle = (t + i * 13) % 50 < 40 ? '#cfd8e8' : '#56607a'; g.fillRect(x | 0, y | 0, 2, 2); }
  g.fillStyle = '#05070c'; for (let i = 0; i < 20; i++) { const h = 20 + hash(i + 3) * 60; g.fillRect(i * 42, H - 40 - h, 38, h + 40); } // dãy nhà
  g.fillStyle = '#e8c060'; for (let i = 0; i < 60; i++) if (hash(i + 9) > .5) g.fillRect((hash(i + 1) * W) | 0, (H - 30 - hash(i + 2) * 60) | 0, 3, 3);
  const u = (t - CUT.ticket) / (CUT.plane - CUT.ticket), px = lerp(260, 760, u), py = lerp(300, 70, u);
  g.globalAlpha = .25; line(px - 30, py + 6, lerp(260, 760, Math.max(0, u - .35)) - 30, lerp(300, 70, Math.max(0, u - .35)) + 6, 3, '#cfd8e8'); g.globalAlpha = 1;
  plane(px, py, lerp(1, .25, u), t, clamp((1 - u) * 4, 0, 1));
  stamp({ ...me.pose, x: 0, air: false }, 1, 150, H + 70, 1, 1.9, 'rgba(3,5,9,.92)'); // bóng KhoaX ngước nhìn
  sub(u < .5 ? 'Bay mất rồi…' : 'New Zealand… xa quá.', 22, '#d8e0ee', clamp(u * 6, 0, 1));
}
function cutDraw() {
  const t = cut.t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (t >= CUT.wear) { // bước ra: thẻ tên
    const u = clamp((t - CUT.wear) / 14, 0, 1), out_ = clamp((CUT.end - t) / 12, 0, 1), x = me.x < 400 ? 590 : 210;
    bars(out_ * .8); line(x - 150 * u, 205, x + 150 * u, 205, 2, GREEN); cineText('Hắc Vương Mặt Nạ', x, 192, 34, '#e8ffe0', u * out_); cineText('KhoaX · dạng 2', x, 230, 16, '#8fd99a', u * out_);
    g.restore(); return;
  }
  if (t >= CUT.face) { // trên sân: áo choàng đen bùng ra bao phủ cơ thể, Kirby dots dày đặc
    const q = (t - CUT.face) / (CUT.wear - CUT.face), x = me.x, y = GY - 70;
    g.fillStyle = `rgba(2,6,3,${.55 * clamp(q * 4, 0, 1)})`; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 22; i++) { const a = i * .2856 + Math.sin(t / 10 + i) * .1, r0 = 20, r1 = 30 + q * 120 * (.7 + hash(i) * .6); // vạt vải đen quấn lấy người
      g.fillStyle = '#0b0b0f'; g.beginPath(); g.moveTo(x + Math.cos(a - .12) * r0, y + Math.sin(a - .12) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * .9); g.lineTo(x + Math.cos(a + .12) * r0, y + Math.sin(a + .12) * r0); g.fill(); }
    g.globalAlpha = clamp(q * 1.6, 0, 1); disc(x, y, 40 + q * 30, '#0b0b0f'); g.globalAlpha = 1;
    ring(x, y, 50 + q * 200, 3, TOXIC); kirby(400, 225, 480, 60, (t >> 2) + 77, .9, t / 20); for (let i = 0; i < 5; i++) bolt(x, y, x + Math.cos(i * 1.25 + t / 7) * 220, y + Math.sin(i * 1.25 + t / 7) * 120, t + i, 2);
    sub(t < CUT.face + 20 ? 'Vậy thì…' : 'bóng tối, đến đây.', 26, '#c8ffb0');
    if (t > CUT.wear - 8) { g.fillStyle = `rgba(232,255,224,${(t - CUT.wear + 8) / 8})`; g.fillRect(0, 0, W, H); }
    bars(1); subDraw(); g.restore(); return;
  }
  if (t < CUT.gate) { airport(t); stamp({ ...me.pose, x: 0, air: false }, 1, 220, H + 46, 1, 1.5); sub(t < 56 ? '…' : 'Đợi đã…', 26, '#e8eef6', clamp((t - 6) / 8, 0, 1)); }
  else if (t < CUT.ticket) ticket(t);
  else if (t < CUT.plane) night(t);
  else { // cận mặt: tròng kính hắt ánh xanh, hắc khí bốc lên
    const u = (t - CUT.plane) / (CUT.face - CUT.plane), k = 5.6 + u * 1.2; g.fillStyle = '#030504'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) disc(400, 210, 280 - i * 40, `rgba(58,211,79,${(.015 + i * .01) * u})`);
    for (let i = 0; i < 9; i++) wisp(60 + i * 85, H, 200 * u + 40, 16, i * 5, u * .8);
    kirby(400, 225, 380, 26, 33, u * .7, t / 30); zoomed(k, 214 + 166 * k);
    if (u < .5) sub('Không theo được nữa…', 24, '#d8e0ee', clamp(u * 8, 0, 1) * clamp((.5 - u) * 10, 0, 1));
    if (t > CUT.face - 8) { g.fillStyle = `rgba(168,255,112,${(t - CUT.face + 8) / 10})`; g.fillRect(0, 0, W, H); }
  }
  bars(1); subDraw(); g.restore();
}
function subDraw() { if (SUBT) cineText(SUBT[0], 400, 382, SUBT[1], SUBT[2], SUBT[3]); SUBT = null; }

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Liên Quyền (bấm liên tục)'], ['S+J', 'sj', 'Quét Chân'], ['K J', 'kj', 'Gối Từ Trên Không'], ['U', 'u', 'Ám Quyền'], ['W+U', 'wu', 'Hắc Tiễn'], ['S+U', 'su', 'Bóng Lùi'], ['I', 'i', 'Liên Quyền Hắc Khí'], ['W+I', 'wi', 'Hắc Ấn'], ['S+I', 'tf', 'Hắc Vương Giáng Thế'], ['L', 'dash', 'Thuấn Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'stun', 'Choáng'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Thiết Quyền (bấm liên tục)'], ['S+J', 'sj', 'Hắc Ảnh Quét'], ['K J', 'kj', 'Thiên Giáng'], ['U', 'u', 'Lướt Bóng Tối'], ['W+U', 'wu', 'Hắc Cầu'], ['S+U', 'su', 'Cột Sáng Hủy Diệt'], ['I', 'i', 'Hắc Lôi Bạo'], ['S+I', 'si', 'Hắc Quang Diệt Thế'], ['L', 'dash', 'Hắc Ảnh Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Cậu Học Sinh Trầm Lặng' : 'Dạng 2: Hắc Vương Mặt Nạ';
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
function stage() { // sân chung: shared/style.js. Dạng 2 phủ thêm màn đêm xanh độc, trăng xanh, vết nứt hắc khí
  STYLE.stage(bgc, 'nhut1'); STYLE.stage(bgc2, 'thac2');
  const q = bgc2.getContext('2d'); q.fillStyle = 'rgba(2,10,4,.62)'; q.fillRect(0, 0, W, H);
  q.fillStyle = 'rgba(58,211,79,.12)'; q.beginPath(); q.arc(610, 120, 70, 0, 6.284); q.fill(); q.fillStyle = '#8fdc7a'; q.beginPath(); q.arc(610, 120, 36, 0, 6.284); q.fill(); q.fillStyle = '#5fb04f'; q.beginPath(); q.arc(622, 112, 30, 0, 6.284); q.fill();
  const keep = g; g = q; for (let i = 0; i < 26; i++) { const x = hash(i) * W, y = GY + 4 + hash(i + 4) * 30, s = 1.5 + hash(i + 8) * 4; disc(x, y, s + 1.5, 'rgba(58,211,79,.6)'); disc(x, y, s, VOID); } g = keep;
}
function auraBack(a) { // dạng 2: khói đen viền xanh bốc lên từ chân, cầu đen nhỏ trôi quanh người
  if (a.form !== 2 || ['down', 'lose'].includes(a.an)) return;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt;
  for (let i = 0; i < 5; i++) wisp(x + (i - 2) * 14, y, 40 + ((T + i * 17) % 50), 6, i * 4, .5);
  for (let i = 0; i < 5; i++) { const q = (T * .8 + i * 30) % 130, px = x + Math.sin(T / 30 + i * 2.1) * 50, al = Math.sin(q / 130 * Math.PI); g.globalAlpha = al; disc(px, y - 20 - q, 4.5, GREEN); disc(px, y - 20 - q, 3, VOID); }
  g.globalAlpha = 1;
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say(r.id === 'low' ? 'Chưa xong đâu. S+I' : 'Hắc khí đầy! Bấm S+I', 110); } if (!r) warned = '';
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
  const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#1c2420'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); };
  bar(20, 16, 330, 14, me.hp / 1000, me.hp <= 350 ? '#e8563f' : '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1);
  for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? TOXIC : '#4fb4ff');
  if (me.form === 1) { bar(20, 51, 198, 7, me.ap / 100, me.ap >= 100 && T % 20 < 10 ? TOXIC : GREEN); g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#e8ffe0'; g.fillText('HẮC KHÍ ' + Math.floor(me.ap) + '%', 226, 59); }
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
  if (dark) { g.fillStyle = `rgba(4,10,6,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 40) | 0, GY - 1, 80, 4); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) auraBack(me); if (!cut) ghosts(me); me.draw(); if (!cut) handWisps(me);
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 80 - q, 14 + q, 2, i % 2 ? GREEN : '#0b0b0f'); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(232,255,224,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
