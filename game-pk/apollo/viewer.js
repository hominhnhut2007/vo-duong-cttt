// Nhân vật, trọng tài của trang xem, sự kiện chiêu và phím bấm của Apollo. Chiêu lớn ở luc.js, biến hình ở mo.js, tuyệt kỹ ở ult.js.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.air = b.air; return o;
};
const FREE = ['idle', 'run', 'guard'];
const ghostTint = a => a.form === 1 ? 'rgb(255,190,80)' : HINH ? 'rgb(120,220,255)' : 'rgb(255,232,156)';

// góc giáo đi đường ngắn nhất tới dáng kế; quay âm: luôn đi theo chiều chém từ trên xuống, từ 60 tới 420 độ, -720 thì thêm một vòng
const gocGiao = (a, p, toi, quay = 0) => a.form !== 2 || p.axA === undefined ? p : { ...p, axA: quay < 0 ? toi + ((((p.axA - toi - 60) % 360) + 360) % 360 + 60) - quay - 360 : toi - ((((toi - p.axA) % 360) + 540) % 360 - 180) };
const MUA = /^(j\d|sj|wj|kj|u|su|wu|ku|ki|i|wi)$/; // các đòn múa giáo: Nhịp Điệu Thái Dương làm nhanh dần
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.ctx = form === 2 ? 100 : 0; this.lau = this.heat = this.laughT = this.away = this.el = this.used = 0; this.hitAt = -1e9; this.chain = []; this.landed = 0; this.ult = 1; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return IDLES[this.form]; }
  set() { return this.form === 1 ? A1 : HINH ? HT : A2; } // HT: bộ chiêu Hải Thần (haithan.js)
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose = gocGiao(this, this.pose, IDLES[2].axA); }
  step() { this.buoc(); if (this.form === 2) ghiVet(this); }
  buoc() {
    const a = this.set()[this.an] || this.set().hit; this.t++;
    if (this === me && cut) { this.pose = cutPose(cut.t); return; } // cảnh biến hình tự điều khiển dáng
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; this.pose = this.t < 8 ? mix(this.pose, q, .35) : q; return; }
    const nhanh = this.form === 2 && this.heat && MUA.test(this.an) && !cut && !ult ? 1 + this.heat * .07 : 1; // Nhịp Điệu Thái Dương: thời gian trôi nhanh hơn đều từng khung, không nhảy cóc
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      const du = this.i < 0 || a.k[this.i][1].quay ? 0 : clamp(this.ft - a.k[this.i][0], 0, .9); this.i++; this.ft = du;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.buoc();
      }
      const x3 = a.k[this.i][3]; if (x3 && x3.truoc) x3.truoc(this); this.quaN = 0;
      this.from = gocGiao(this, this.pose, a.k[this.i][1].axA ?? IDLES[2].axA, a.k[this.i][1].quay); if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i], w0 = this.form === 2 ? (this.pose.axA ?? 90) + this.pose.torso : 0; this.ft += nhanh;
    this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (k[1].quay && this.form === 2) { // xoay giáo có quán tính: vào nhanh dần, giữa đều, ra chậm dần; nắm tay lượn vòng ngược phía mũi giáo cho trọng tâm giáo đứng yên
      const n = (k[3] || {}).nhip, u = n === 'deu' ? this.ft / k[0] : Math.min(1, this.ft / k[0]), p = this.pose; p.axA = lerp(this.from.axA, k[1].axA ?? IDLES[2].axA, n === 'vao' ? u * u : n === 'deu' ? u : n === 'ra' ? u * (2 - u) : u * u * (3 - 2 * u));
      const w = (p.axA + p.torso) * R; p.torso -= Math.sin(w) * 3; p.axA += Math.sin(w) * 3; doiTay(p, -Math.sin(w) * 7, -Math.cos(w) * 7);
    }
    if (k[3] && k[3].qua && this.form === 2) { // giáo quét ngang qua góc này (độ, 90 = thẳng trước mặt) thì mới ra đòn, đúng lúc lưỡi tới
      const w1 = this.pose.axA + this.pose.torso, m = v => Math.floor((v - (k[3].goc ?? 90)) / 360); if (m(w0 - (w1 - w0 > 180 ? -360 : w1 - w0 < -180 ? 360 : 0)) !== m(w1) && Math.abs(w1 - w0) < 150 && this.quaN < (k[3].lan || 9)) k[3].qua(this, this.quaN++);
    }
    if (a.air) this.pose.air = true;
  }
  still() { const own = (((window.CHINH || {}).apollo || {})[this.form] || {}).idle, p = this.pose; return !own && this.an === 'idle' && !this.away && (p.ball ?? 1) > .5 && (p.sp ?? 1) > .5 && (window.MOTION ? MOTION.hold(this, BODY.near(p, this.form) && Math.abs(this.cape || 0) < 7) : BODY.near(p, this.form) && Math.abs(this.cape || 0) < 7); } // đã về dáng đứng: dán đúng ảnh mẫu
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const f = this.form, p = this.pose, hot = (this.heat || 0) >= 5, keepL = p.laugh, keepS = p.sp;
    if (f === 2 && this.cT !== T) { const X = this.x + (p.x || 0) * SPRK * this.face, Y = this.alt || 0, v = clamp((X - (this.cX ?? X)) * this.face, -9, 9), u = clamp(Y - (this.cY ?? Y), -9, 9); this.cX = X; this.cY = Y; this.cT = T; const dich = -v * 5 + u * 3 - (this.an === 'run' ? 12 + Math.sin(T / 4) * 7 : 0) - 2 + Math.sin(T / 22) * 3; this.capeV = (this.capeV || 0) * .72 + (dich - (this.cape || 0)) * .1; this.cape = clamp((this.cape || 0) + this.capeV, -62, 40); } // áo choàng như con lắc có hãm: trễ, vung quá đà rồi mới lặng, bay ngược hướng đi, đứng yên thì phất nhẹ
    if (this.laughT > 0) p.laugh = 1; if (this.away && f === 2) p.sp = 0;
    const giat = f === 2 && HINH && alpha === undefined && !cut && !ult ? quanTinh(this, p) : null;
    const st = this.still() && !hot, ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0; const s = pixelBody(st ? Object.assign(p, IDLES[f], { x: p.x }) : p, f, tint, { still: st, bob: w(ph), nod: w(ph - .7), cape: this.cape || 0, hot }); p.laugh = keepL; p.sp = keepS; if (giat) Object.assign(p, giat);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face * clamp(p.hep ?? 1, .3, 1), 1); octx.drawImage(s, -BODY.SX, -BODY.SY); octx.restore();
    if (alpha === undefined && !this.away) { const k = g; g = octx; octx.globalAlpha = 1; // quả cầu trong tay, lửa ở mũi giáo
      if (f === 1 && (p.ball ?? 1) > .5) { const [x, y] = orbAt(this); orb(x + jx, y, 9 + (this.lau === 3 ? Math.round(Math.sin(T / 4) + .5) : 0), this.lau || 0, this.el || 0); if (tint && this.hurtT > 4) { g.globalCompositeOperation = 'source-atop'; } g.globalCompositeOperation = 'source-over'; }
      if (f === 2 && (p.sp ?? 1) > .5 && (this.heat || 0) > 0) { const [x, y] = tipAt(this), n = this.heat; for (let i = 0; i < n + 1; i++) { const q = (T * 1.6 + i * 9) % 26; octx.globalAlpha = 1 - q / 26; disc(x - this.face * 6 + Math.sin(T / 5 + i * 2) * 5, y + 4 - q, 3.4 - q * .11, i % 2 ? HINH ? '#4ab8f0' : '#ffc83a' : HINH ? '#e2fbff' : '#fff0a0'); } octx.globalAlpha = 1; }
      g = k; }
    if ((p.rot && Math.abs(p.rot) > 60 && Math.abs(p.rot) < 120) && !(this.alt > 0)) octx.clearRect(0, GY + 4, W, H); // nằm: áo choàng trải trên mặt đất
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 150, 2: 180 };
function reset(form = 1) { if (form === 1 && HINH) datHinh(0); theme(form, 0); ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(220, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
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
  let [dmg, range, kb, kind, all] = spec;
  if (kind === 'burn') { const v = a === dm ? me : dm; if (over || v.hp <= 0) return; v.hp = Math.max(1, v.hp - dmg); const X = v.x; return add(30, t => num(dmg, X + 16, GY - 120 - t * .6, 2)); }
  const A = a === dm ? dm : me, v = A === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over || ult && tag !== 'ult') return;
  const soft = kind === 'soft'; if (soft) kind = 0;
  if (v.an === 'down' && !kind && !all) return;
  if (v.an === 'dash' || (v === me && cut) || (v.pose.al ?? 1) < .05 || v.brk > 0) return;
  if (chanDon(v, a, spec, !!ult)) return;
  A.landed = 1;
  const block = v.an === 'guard' && v.face === -a.face;
  if (A === me && !ult) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; dmg *= me.ult; }
  if (v.form === 2) dmg *= .85;
  if (block) dmg *= .15; dmg = Math.round(dmg);
  if (block) gotHit(v); else { soak(v, dmg); if (!ult) gotHit(A); }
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

/* ---------- biến hình: đầy thanh Giận (ctx), không tốn năng lượng ---------- */
function gainAp(a) { a.ap = a.ctx || 0; }
function route(a = me) { return a.form === 1 && a.ctx >= 100 ? { id: 'ctx', cost: 0 } : null; }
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
function bubble(a, text, col = '#eaf8ff') { const x = a.x + 30 * a.face, y = GY - 140; add(60, t => { const al = pop(t, 60); g.globalAlpha = al; g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(text).width + 20; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - 22, w + 4, 30); g.fillStyle = col; g.fillRect(x - w / 2, y - 20, w, 26); g.fillStyle = OUT; g.textAlign = 'center'; g.fillText(text, x, y - 1); g.textAlign = 'left'; g.globalAlpha = 1; }); }
const handAt = a => { if (!a.pose.hand) joints(a.pose, a.form); const h = a.form === 2 ? a.pose.hand2 : a.pose.hand; return [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK]; };
// dư ảnh đứng lại tại chỗ rồi mờ dần
function afterImage(a, life = 24, tint) { const x = a.x, pose = { ...a.pose }, face = a.face, form = a.form; tint = tint || ghostTint({ form });
  add(life, t => { const keep = [a.x, a.pose, a.face, a.form]; a.x = x; a.pose = pose; a.face = face; a.form = form; a.draw(tint, .55 * (1 - t / life)); [a.x, a.pose, a.face, a.form] = keep; }); }
// vệt kiếm khí theo cung quanh vai: a0, a1 là góc (độ), 0 là thẳng trước mặt, âm là hướng lên
function slashFx(a, a0, a1, r = 82) { const f = a.face, cx = a.x + 8 * f, cy = GY - a.alt - 84, n = 14;
  add(10, t => { const fade = 1 - t / 10; for (const [w, c, al] of [[18, PURP, .4], [11, RED, 1], [4, '#fff0c0', 1]]) { g.globalAlpha = fade * al; for (let i = 0; i < n; i++) { const q0 = lerp(a0, a1, i / n) * R, q1 = lerp(a0, a1, (i + 1) / n) * R; line(cx + f * Math.cos(q0) * r, cy + Math.sin(q0) * r, cx + f * Math.cos(q1) * r, cy + Math.sin(q1) * r, Math.max(1, w * (i + 1) / n * fade), c); } } g.globalAlpha = 1; }); }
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
  if (!BIG.includes(me.an) && !ult) { thud(clamp(dmg / 110, .1, .7)); shake = Math.max(shake, clamp(dmg / 7, 3, 9) | 0); punch(clamp(dmg / 900, .02, .07), 9, x, y); return; } // đòn thường: vệt chém nhỏ do impact() vẽ là đủ
  const heavy = dmg >= 40, two = form === 2, col = two ? RED : WIND, size = clamp(40 + dmg * .8, 52, 150), rot = rnd(-.5, .5);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 4, 22) | 0); punch(clamp(dmg / 600, .03, .14), heavy ? 16 : 9, x, y);
  add(12, t => { const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 12);
    for (const [a, len] of [[rot - .75, 1.5], [rot + .75, 1.1]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[9, col], [4, two ? HINH ? '#e2fbff' : '#fff0c0' : WHITE]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), two ? HINH ? '#e2fbff' : '#fff0c0' : WHITE); });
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
function strike(a, spec, tag = 'j') { const tg = foeOf(a), hp = tg.hp; spec = [spec[0] * hotk(a.form ? (a === dm ? dm : me) : me), ...spec.slice(1)]; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; if (spec[3] !== 'soft') power(tg.x - 12 * a.face, GY - 74 - (tg.alt || 0), hard ? spec[0] : 10, a.form); return hard; }
const chest = tg => [tg.x, GY - 76 - (tg.alt || 0)];
function fire(a, e) {
  const tg = foeOf(a), f = a.face, two = a.form === 2;
  if (e.say) { say(e.say); thud(.15); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) strike(a, e.hit, 'j');
  if (e.streak) streaks(a);
  if (e.slash) slashFx(a, e.slash[0], e.slash[1]);
  // gió xung kích nhỏ ở nắm tay, cẳng chân
  if (e.gust) { const n = e.gust; add(12, t => { const [x, y] = handAt(a), k = t / 12; g.globalAlpha = 1 - k; for (let i = 0; i <= n; i++) windArc(x + f * (4 + t * 2.4), y, 8 + i * 7 + t * 2, fwd(f, -1.1), fwd(f, 1.1), Math.max(1, 3 - i * .5), i % 2 ? WHITE : WIND, .8); g.globalAlpha = 1; }); }
  if (e.blink) add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - f * (24 + i * 8 + t * 5); line(x, GY - a.alt - 20 - i * 18, x - f * (54 - t * 5), GY - a.alt - 20 - i * 18, 2, i % 2 ? 'rgba(143,216,255,.85)' : 'rgba(234,248,255,.85)'); } });
  if (e.charge) { const n = e.charge; add(n, t => { const [x, y] = handAt(a), k = t / n; for (let i = 0; i < 10; i++) { const q = i * .628 + t / 4, r = 70 * (1 - k) + 8; disc(x + Math.cos(q) * r, y + Math.sin(q) * r, 3, i % 2 ? WIND : WHITE); } disc(x, y, 6 + k * 12, two ? HINH ? 'rgba(74,184,240,.5)' : 'rgba(255,192,42,.5)' : 'rgba(143,216,255,.5)'); disc(x, y, 3 + k * 7, WHITE); }); whoosh(); }
  // Thượng Quyền: móc lên, hất tung địch
  if (e.upper) { const [x, y] = handAt(a); add(12, t => { g.globalAlpha = 1 - t / 12; for (let i = 0; i < 3; i++) line(x - f * i * 8, y + 30 + t * 2, x - f * i * 8, y - 40 - t * 4, 3 - i * .6, i % 2 ? WHITE : WIND); g.globalAlpha = 1; });
    if (strike(a, [e.upper[0], 160, 2, 'launch'], 'j')) fling(tg, 2.5 * f, 12.5, { bounces: 1 }); }
  // tia nắng ở đầu cầu, mũi giáo lúc chạm
  if (e.sp) { const [x, y] = a.form === 1 ? orbAt(a) : tipAt(a); sparks(x, y, a.form === 1 ? RAMP[a.el || 0][4] : GOLD, 8); whoosh(); }
  if (e.arc) { const cx = a.x + 10 * f, cy = GY - a.alt - 78, [a0, a1] = e.arc; add(9, t => { g.globalAlpha = .8 * (1 - t / 9); for (let i = 0; i < 12; i++) { const q0 = lerp(a0, a1, i / 12) * R, q1 = lerp(a0, a1, (i + 1) / 12) * R; line(cx + f * Math.cos(q0) * 66, cy + Math.sin(q0) * 66, cx + f * Math.cos(q1) * 66, cy + Math.sin(q1) * 66, 2 + i, i % 2 ? EMBER : GOLD); } g.globalAlpha = 1; }); }
  for (const k in KIT) if (e[k]) KIT[k](a, e); // chiêu lớn: luc.js
  if (e.ultStart) startUlt(a);
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Đánh thường (bấm liên tục)'], ['W+J', 'wj', 'Tung Cầu'], ['S+J', 'sj', 'Bounce Ball'], ['K J', 'kj', 'Đập Cầu'], ['U', 'u', 'Sun Toss'], ['W+U', 'wu', 'Flash Pop'], ['S+U', 'su', 'Eclipse Parry'], ['I', 'i', 'Solar Flare'], ['J+K', 'tf', 'Cơn Giận Mặt Trời'], ['L', 'dash', 'Lướt Nắng'], ['', 'hit', 'Trúng đòn'], ['', 'launch', 'Văng, ngã, dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Đánh thường (bấm liên tục)'], ['W+J', 'wj', 'Bình Minh Thăng'], ['S+J', 'sj', 'Quét Trụ'], ['K J', 'kj', 'Bổ Giáo'], ['U', 'u', 'Solar Dance'], ['W+U', 'wu', 'Helios Waltz'], ['S+U', 'su', 'Piercing Dawn'], ['I', 'i', 'Sunspear Throw'], ['S+I', 'si', 'Nine Suns – Genesis Blast'], ['L', 'dash', 'Lướt Rạng Đông'], ['', 'hit', 'Trúng đòn'], ['', 'launch', 'Văng, ngã, dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && me.landed && n !== now;
  return (jab || sp) && (n === 'dash' || n === 'wj' || SP.includes(n) || ['i', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') ? transform() : undefined;
  if (n === 'wi') n = me.form === 1 ? 'i' : 'si';
  if (n === 'i' && me.form === 2 && key.W) n = 'si';
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (me.an === 'wj' && me.form === 1 && me.landed && me.i >= 2 && me.alt > 20) return go('kj'); // nối combo trên không
    if (key.W && (free || canCancel('wj'))) n = 'wj';
    else { if (m) { if (+m[1] < 4) buf = 'j' + (+m[1] + 1); return; }
      if (free) { me.ult = 1; aim(); go('j1'); } return; }
  }
  if (!free && !canCancel(n)) return;
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; if (me.away && n !== 'dash') return say(me.form === 1 ? 'Cầu chưa về tay' : 'Giáo chưa về tay', 24); me.en -= c;
  me.ult = !free && n === 'i' ? .8 : 1;
  if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; }
  if (n === 'kj') me.vy = 8.4;
  if (n === 'wj') me.vy = me.form === 1 ? 7.4 : 9.4;
  if (SP.includes(n) && !me.chain.includes(n)) me.chain.push(n);
  if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; }
  go(n);
}
function fill() { me.en = 300; me.ctx = 100; gainAp(me); }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Cầu Mặt Trời' : 'Dạng 2: Giáo Thần Mặt Trời';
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
function stage() { // sân riêng của trang xem: dạng 1 trưa nắng, dạng 2 bình minh đỏ
  STYLE.stage(bgc, { sky: ['#3a7ac0', '#5a98d4', '#7ab4e2', '#9acbec', '#bfe0f2', '#f4e8c4'], sun: [610, 96, 40, '#fff2a8'], far: '#7a9ac0', near: '#4a6a94', win: ['#ffe9a0', '#6a88b0'], lit: .1, ground: ['#8a6a44', '#ffd890', '#a4825a'] });
  STYLE.stage(bgc2, { sky: ['#1c0a20', '#3a1026', '#6a1c28', '#a83a28', '#e06a2c', '#ffb04a'], sun: [400, 300, 90, '#ffe07a'], far: '#4a1420', near: '#240a14', win: ['#ffd24a', '#7a2a24'], lit: .12, ground: ['#4a1c1a', '#ff9a4a', '#6a2a20'], star: '#ffe9c0' });
}
function auraBack(a) { // dạng 1: bụi nắng quanh chân; dạng 2: lửa vàng bốc lên, càng nóng càng đỏ
  if (['down', 'lose'].includes(a.an) || cut || (a.pose.al ?? 1) < .3) return; if (a.form === 2 && HINH) return auraNuoc(a); const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt, n = a.form === 1 ? 3 + (a.lau || 0) * 2 : 8 + (a.heat || 0) * 2;
  for (let i = 0; i < n; i++) { const q = (T * 1.1 + i * 17) % 90, px = x + Math.sin(i * 2.1 + T / 18) * (a.form === 1 ? 30 : 40), py = y - 6 - q * (a.form === 1 ? .8 : 1.3); g.globalAlpha = .8 * (1 - q / 90); g.fillStyle = a.form === 1 ? RAMP[a.el || 0][3 + i % 2] : i % 3 === 0 && a.heat >= 3 ? '#ff4a1a' : i % 2 ? GOLD : EMBER; const z = a.form === 1 ? 3 : 4; g.fillRect(px | 0, py | 0, z, z + (a.form === 1 ? 0 : 2)); }
  if (a.form === 2) { g.globalAlpha = .22; g.fillStyle = '#ff9a2a'; g.beginPath(); g.ellipse(x, y + 1, 50, 7, 0, 0, 6.284); g.fill(); } g.globalAlpha = 1;
}
function world() { // năng lượng, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } gainAp(me);
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; say('Thanh Giận đầy! Bấm J+K', 110); } if (!r) warned = '';
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 200;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; return; }
  stepPower(); if (me.brk > 0) me.brk--; if (me.hold > 0) me.hold--; pulse(me); if (me.away) { me.awN = (me.awN || 0) + 1; if (me.awN > 110) me.away = 0; } else me.awN = 0;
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
  if (me.form === 1) { g.font = '800 11px "Segoe UI",sans-serif'; g.fillStyle = '#eaf8ff'; g.fillText(me.ctx >= 100 ? 'GIẬN RỒI · J+K BIẾN HÌNH' : 'THANH GIẬN ' + Math.floor(me.ctx) + '/100', 20, 59); }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return;
  const e = $('p-en'), ok = me.ctx >= 100; e.classList.toggle('on', ok); const s = e.lastElementChild, txt = ok ? 'Bấm J+K' : `${Math.floor(me.ctx)}/100`; if (s.textContent !== txt) s.textContent = txt;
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

