// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.flip = b.flip; o.air = b.air; return o;
};
const BAL = [1.6, 4]; // hệ số sát thương dạng 1, dạng 2 (giống sân đấu)
const FREE = ['idle', 'run', 'guard'];

const KHOP = ['torso', 'head', 'aB', 'fB', 'aF', 'fF', 'tL', 'kL', 'tR', 'kR', 'fL', 'fR'];
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.last = ''; this.trio = { trieu: 0, phong: 0, troi: 0 }; this.full = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.cd = 0; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return BASE[this.form]; }
  set() { return this.form === 1 ? A1 : A2; }
  flow(old, to, w, z) { // lò xo từng khớp: tốc độ liền mạch qua mọi đoạn dáng. w: độ gắt, z: độ hãm. Chỗ đứng x, độ cao y và độ hiện al giữ đường cũ vì ảnh hưởng luật chơi
    const V = this.sp || (this.sp = {}); for (const k of KHOP) { if (typeof to[k] !== 'number') continue; let x = typeof old[k] === 'number' ? old[k] : to[k], v = V[k] || 0; for (let i = 0; i < 4; i++) { v += (w * w * (to[k] - x) - 2 * z * w * v) / 4; x += v / 4; } V[k] = v; this.pose[k] = x; }
  }
  still() { return this.an === 'idle' && (window.MOTION ? MOTION.hold(this, BODY[this.form].near({ ...this.pose, y: 0, air: false }, this.form)) : BODY[this.form].near({ ...this.pose, y: 0, air: false }, this.form)); } // đã về dáng đứng: dán đúng ảnh mẫu từng điểm ảnh
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n) && !combo) this.chain = []; /* hết combo mới xoá: mỗi chiêu chỉ nối một lần trong một combo, không lặp vô tận */ this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an]; this.t++;
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; const old = this.pose; this.pose = this.an === 'guard' ? mix(old, q, .35) : q; if (this.an !== 'guard') { if (this.t < 14) this.pose.y = lerp(old.y, q.y, .3); this.flow(old, q, this.an === 'run' ? .55 : .32, .9); } return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i], to = { ...this.base(), ...k[1] }, old = this.pose; this.ft++;
    this.pose = STYLE.tween(mix, this.from, to, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (!HURT[this.an]) { // khớp đi bằng lò xo; khung ra đòn vung gắt, hai khung trước đó đã bắt đầu vung
      const danh = e => e && ['hit', 'arc', 'jab', 'slam', 'lift', 'hook', 'sweep', 'yank', 'zip', 'shock', 'combo', 'sweepbeam', 'rise', 'drop', 'phao', 'toss', 'khien'].some(n => e[n]), nx = a.k[this.i + 1], con = k[0] - this.ft;
      if (danh(k[2])) this.flow(old, to, this.ft === 1 ? 1.4 : 1, .92); else if (nx && danh(nx[2]) && con < 2 && k[0] > 3) this.flow(old, { ...this.base(), ...nx[1] }, con ? .42 : .8, 1); else this.flow(old, to, nx && danh(nx[2]) ? clamp(4.2 / k[0], .45, 1.1) : clamp(3.4 / k[0], .34, .95), .85);
    } else this.sp = null;
    if (a.air) this.pose.air = true;
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    // dán 1:1, từng pixel là pixel của ảnh mẫu. Nhịp thở (đứng yên): thân và đầu nhích 1 điểm ảnh, lệch pha nhau
    const st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0, q = { ...(st ? { ...(this.form === 1 ? DUTTUI : AGILE), x: this.pose.x, y: this.pose.y, air: this.pose.air } : this.pose), blink: HURT[this.an] || this.an === 'lose' || T % 190 < 6 ? 1 : 0, shout: this.pose.cast && !HURT[this.an] && this.an !== 'lose' ? 1 : 0 };
    const s = than(q, this.form, tint, { still: st, bob: w(ph), nod: w(ph - .7) }), sm = g.imageSmoothingEnabled, X = Math.round(this.x + jx), Y = Math.round(GY - this.alt); if (alpha === undefined) { this.hand = { alt: this.alt, dx: X + q.tay[0] * this.face - this.x, y: Y + q.tay[1] + (st ? w(ph) : 0) }; this.chan = q.chan; }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(X, Y); octx.scale(this.face, 1); octx.drawImage(s, -BODY1.SX, -BODY1.SY); octx.restore();
    g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
    if (this.form === 2 && !tint && q.luan) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [wr, el] of q.luan) { const x = X + (wr[0] + el[0]) / 2 * this.face, y = Y + (wr[1] + el[1]) / 2; disc(x, y, 9 + Math.sin(T / 6) * 2, 'rgba(255,150,20,.16)'); } g.restore(); } // vòng đã nằm trong mảnh cẳng tay, chỉ thêm quầng sáng
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 190, 2: 320 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(200, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push(BOPHIM.goi({ t: 0, life, draw, tick, under }));

function sparks(x, y, c = '#fff3c8', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// tag: hệ khí gây đòn (trieu, phong, troi). Người bị đánh là phe còn lại.
function hurt(a, [dmg, range, kb, kind, all], tag) {
  const A = a === dm ? dm : me, v = A === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over || ult && tag !== 'ult') return;
  const soft = kind === 'soft'; if (soft) kind = 0;
  if (v.an === 'down' && !kind && !all) return;
  if (v.an === 'dash' || (v === me && cut) || (v.pose.al ?? 1) < .05) return; // đang lướt, biến hình hoặc đã lặn hẳn
  if (v === me && v.form === 2 && !ult && parryLuan(a, false)) return;
  A.landed = 1;
  const block = v.an === 'guard' && v.face === -a.face;
  if (A === me && !ult) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; dmg *= me.ult; }
  if (A === me && !ult) dmg *= BAL[A.form - 1]; // chỉnh sau đấu thử
  if (block) dmg *= .15; dmg = Math.round(dmg);
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  if (A.form === 1) gainAp(A, tag); if (v.form === 1) v.ap = Math.min(100, v.ap + (block ? 2 : 6));
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 206 - t * .7, kind ? 3 : 2));
  if (block) { punch(.03, 8, v.x, GY - 110); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 120, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if (!soft || FREE.includes(v.an)) v.play(kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}

/* ---------- ba con đường sang dạng 2 ---------- */
function gainAp(a, tag) {
  if (!tag) { a.ap = Math.min(100, a.ap + 4); return; }
  a.ap = Math.min(100, a.ap + (tag === a.last ? 4 : 20)); a.last = tag; a.trio[tag] = 480;
  if (a.trio.trieu && a.trio.phong && a.trio.troi && !a.full) { a.full = 600; a.trio = { trieu: 0, phong: 0, troi: 0 }; if (a === me) { say('Đủ Ba Hệ! Bấm J+K'); flash = 4; } }
}
function route(a = me) { // đường đang mở, ưu tiên đường rẻ nhất
  if (a.form !== 1) return null;
  if (a.rescue && a.hp > 0 && a.hp <= 350) return { id: 'low', cost: 0 };
  if (a.full && a.en >= 100) return { id: 'full', cost: 100 };
  if (a.ap >= 100 && a.en >= 100) return { id: 'ap', cost: 100 };
  return null;
}
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#1a1024'], [0, '#ffe08a']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}

/* ---------- hình hiệu ứng ---------- */
const foeOf = a => a === dm ? me : dm;
const pop = (t, life) => clamp(Math.min(t / 6, (life - t) / 6), 0, 1);
function burstFx(x, y, r, c = '#ffffff') { // nổ lực: vòng sóng + tia
  add(14, t => { const q = ease(t / 14); ring(x, y, r * q, Math.max(1, 9 - t * .7), c); for (let i = 0; i < 14; i++) { const a = i * .449; line(x + Math.cos(a) * r * q * .6, y + Math.sin(a) * r * q * .6, x + Math.cos(a) * r * (q * 1.25 + .1), y + Math.sin(a) * r * (q * 1.25 + .1), Math.max(1, 5 - t / 3), c); } });
}
function streaks(a) { const x = a.x, f = a.face; add(9, t => { for (let i = 0; i < 6; i++) line(x - f * (20 + i * 9 + t * 6), GY - a.alt - 20 - i * 24, x - f * (110 + i * 13), GY - a.alt - 20 - i * 24, Math.max(.6, 3 - t / 3), 'rgba(235,235,250,.75)'); }); }
function bolt(x0, y0, x1, y1, c = '#ffd94a') {
  const P = [[x0, y0]]; for (let i = 1; i <= 5; i++) P.push([lerp(x0, x1, i / 5) + (i < 5 ? rnd(-12, 12) : 0), lerp(y0, y1, i / 5) + (i < 5 ? rnd(-12, 12) : 0)]);
  for (const [w, q] of [[6, c], [2, '#ffffff']]) for (let i = 0; i < 5; i++) line(...P[i], ...P[i + 1], w, q);
}

// tiếng đánh tạo bằng code: tiếng nổ xé (nhiễu) + tiếng thụp trầm, đòn sét thêm tiếng rít điện
let ac = null, noise = null, lastSfx = 0;
function thud(power, zap) {
  const AC = window.AudioContext; if (!AC || window.DBG_HOLD || performance.now() - lastSfx < 55) return; lastSfx = performance.now();
  ac = ac || new AC(); if (ac.state !== 'running') { ac.resume(); return; }
  if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, len = .09 + power * .3, vol = .18 + power * .34;
  const env = (node, v, l) => { const g_ = ac.createGain(); g_.gain.setValueAtTime(v, t); g_.gain.exponentialRampToValueAtTime(.001, t + l); node.connect(g_); g_.connect(ac.destination); };
  const n = ac.createBufferSource(); n.buffer = noise; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(180, t + len); n.connect(lp); env(lp, vol, len); n.start(t); n.stop(t + len);
  const o = ac.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(32, t + len); env(o, vol * 1.3, len); o.start(t); o.stop(t + len);
  if (zap) { const z = ac.createOscillator(); z.type = 'sawtooth'; z.frequency.setValueAtTime(1900, t); z.frequency.exponentialRampToValueAtTime(140, t + .16); env(z, .1, .16); z.start(t); z.stop(t + .16); }
}
// cú va chạm: đường chém mảnh chữ thập, vòng sóng, mảnh sáng; đòn nặng thêm một khung đen trắng
function power(x, y, dmg, form) {
  const heavy = dmg >= 40, huge = dmg >= 75, col = form === 2 ? '#ffc24a' : '#ffb01f';
  const size = clamp(40 + dmg, 52, 165), rot = rnd(-.5, .5), bits = Array.from({ length: huge ? 16 : heavy ? 10 : 5 }, () => [rnd(0, 6.28), rnd(5, 12)]);
  thud(clamp(dmg / 110, .1, 1)); shake = Math.max(shake, clamp(dmg / 4, 6, 26) | 0); punch(clamp(dmg / 600, .035, .16), heavy ? 18 : 10, x, y);
  if (huge) flash = Math.max(flash, 4);
  if (heavy) add(5, t => { g.fillStyle = `rgba(6,5,12,${t < 2 ? .78 : .42 - t * .08})`; g.fillRect(-80, -80, W + 160, H + 160); for (let i = 0; i < 14; i++) { const q = i * .449 + rot, r0 = 150 + (i * 53 % 120); line(x + Math.cos(q) * r0, y + Math.sin(q) * r0, x + Math.cos(q) * 700, y + Math.sin(q) * 700, i % 3 ? 1.2 : 3, '#ffffff'); } }, null, 1);
  add(13, t => {
    const k = ease(Math.min(1, (t + 2) / 4)), w = Math.max(.5, 1 - t / 13);
    for (const [a, len] of [[rot - .75, 1.7], [rot + .75, 1.25], [rot, .7]]) { const dx = Math.cos(a) * size * len * k, dy = Math.sin(a) * size * len * k; for (const [s, c] of [[11, col], [5, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x - Math.sin(a) * s * w, y + Math.cos(a) * s * w); g.lineTo(x + dx, y + dy); g.lineTo(x + Math.sin(a) * s * w, y - Math.cos(a) * s * w); g.fill(); } }
    if (t < 5) disc(x, y, size * .2 * (1 - t / 6), '#ffffff');
    ring(x, y, size * (.3 + t * .09), Math.max(.6, 4 - t * .35), '#ffffff');
    for (const [q, v] of bits) { const px = x + Math.cos(q) * v * t, py = y + Math.sin(q) * v * t + .3 * t * t; line(px, py, px - Math.cos(q) * 13 * w, py - Math.sin(q) * 13 * w, 2.4 * w, col); }
  });
  if (heavy && y > GY - 190) dust(x, GY, huge ? 18 : 10, 0, huge ? 13 : 9);
  if (huge) { crack(x, true); debris(x, GY - 8, 10); }
}
// khi ra chiêu lớn: một vòng ấn mảnh xoay dưới chân
function roar(a) {
  const col = a.form === 2 ? '#ffc24a' : '#ffb01f'; thud(.18);
  add(24, t => { const k = ease(Math.min(1, t / 8)), al = 1 - t / 24; g.save(); g.globalAlpha = al; g.translate(a.x, GY); g.scale(1, .24); ring(0, 0, 86 * k, 5, col); ring(0, 0, 66 * k, 2, '#ffffff'); for (let i = 0; i < 8; i++) { const q = i * .785 + t / 12; line(Math.cos(q) * 66 * k, Math.sin(q) * 66 * k, Math.cos(q + 2.356) * 66 * k, Math.sin(q + 2.356) * 66 * k, 2, col); } g.restore(); }, null, 1);
}

/* ---------- vật lý: dây xích (Verlet), vật rơi nảy đất, mảnh vỡ ---------- */
function rope(n, x, y) { return { p: Array.from({ length: n }, (_, i) => ({ x, y: y + i * 4, px: x, py: y + i * 4 })) }; }
function ropeStep(r, x0, y0, len, x1, y1) { // ghim đầu (và cuối nếu có), trọng lực + giữ độ dài từng đốt
  const P = r.p, n = P.length, seg = len / (n - 1);
  for (const q of P) { const vx = (q.x - q.px) * .965, vy = (q.y - q.py) * .965; q.px = q.x; q.py = q.y; q.x += vx; q.y = Math.min(GY - 3, q.y + vy + .7); if (q.y >= GY - 3) q.x -= vx * .5; }
  for (let k = 0; k < 14; k++) {
    P[0].x = x0; P[0].y = y0; if (x1 !== undefined) { P[n - 1].x = x1; P[n - 1].y = y1; }
    for (let i = 0; i < n - 1; i++) { const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - seg) / d * .5; a.x += dx * e; a.y += dy * e; b.x -= dx * e; b.y -= dy * e; }
  }
  P[0].x = x0; P[0].y = y0; if (x1 !== undefined) { P[n - 1].x = x1; P[n - 1].y = y1; }
}
function links(P, size = 1, tip = null, glow = false) { // vẽ mắt xích dọc theo đường gấp khúc
  if (glow) for (let i = 0; i < P.length - 1; i++) line(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 10 * size, 'rgba(255,190,40,.28)');
  let n = 0, rest = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, ay] = P[i], [bx, by] = P[i + 1], d = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    for (let s = rest; s < d; s += 6 * size, n++) {
      g.save(); g.translate(ax + Math.cos(a) * s, ay + Math.sin(a) * s); g.rotate(a);
      for (const [w, c] of [[4, '#14121c'], [1.9, n % 2 ? '#aeb6c6' : '#eef1f7']]) { g.strokeStyle = c; g.lineWidth = w * size; g.beginPath(); if (n % 2) { g.moveTo(-3.6 * size, 0); g.lineTo(3.6 * size, 0); } else g.ellipse(0, 0, 4.2 * size, 2.6 * size, 0, 0, 6.284); g.stroke(); }
      g.restore();
    }
    rest = (rest - d) % (6 * size); if (rest < 0) rest += 6 * size;
  }
  if (tip) { const [ex, ey] = P[P.length - 1], [fx0, fy0] = P[P.length - 2]; chainTip(ex, ey, Math.atan2(ey - fy0, ex - fx0), tip, size); }
}
const pts = r => r.p.map(q => [q.x, q.y]);
// tính theo a.x: hiệu ứng vẽ trong hệ toạ độ riêng khi máy quay sân rộng đã dịch
const handOf = a => a.hand ? [a.x + a.hand.dx, a.hand.y + a.hand.alt - a.alt] : HAND_(a); // sân đấu đổi mốc độ cao khi vẽ hiệu ứng trên bục
const KHONGXICH = /^(idle|run|guard|jump|dash|hit|stun|launch|down|win|lose|j1|j2|kj)$/; // không ra đòn thì không có xích trên tay; j1, j2, kj đã có sợi xích đang vung
function dangle(a) { // sợi xích gắn phi tiêu tuôn ra từ nắm tay lúc ra đòn, đung đưa theo quán tính
  if (a.pose.cast || a.pose.rot || KHONGXICH.test(a.an)) { a.ropes = null; return; }
  const [x, y] = handOf(a); if (!a.ropes || Math.hypot(a.ropes[0].p[0].x - x, a.ropes[0].p[0].y - y) > 120) a.ropes = [rope(6, x, y)];
  a.ropes.forEach(r => { for (const q of r.p) { const vx = clamp(q.x - q.px, -5, 5) * .84, vy = clamp(q.y - q.py, -5, 6) * .84; q.px = q.x - vx; q.py = q.y - vy - .5; } ropeStep(r, x + 2, y + 4, r.l = Math.min(21, (r.l || 0) + 5)); /* phi tiêu nặng: hãm bớt, không lật ngược qua tay */ links(pts(r), .74, 'blade'); });
}
// địch bị quăng: trọng lực, nảy đất, dội tường
function fling(tg, vx, vy, { bounces = 2, onWall, onGround } = {}) {
  let alt = tg.alt || 1, n = 0, walls = 0, done = false; const id = tg.flingId = (tg.flingId || 0) + 1;
  add(120, () => { }, () => {
    if (done || tg.flingId !== id || tg.hp === undefined) return; vy -= .62; alt += vy; let x = tg.x + vx;
    if ((x <= 72 && vx < 0) || (x >= W - 72 && vx > 0)) { x = clamp(x, 72, W - 72); if (Math.abs(vx) > 4 && !walls++) { shake = 14; thud(.7); burstFx(x, GY - 90 - alt, 90, '#fff1b0'); rubble(x, GY - 90 - alt, 8, -Math.sign(vx)); if (onWall) onWall(); } vx *= -.55; }
    if (alt <= 0) { alt = 0; if (++n > bounces || Math.abs(vy) < 3) done = true; else { shake = Math.max(shake, 12 - n * 4); thud(.5 / n); dust(x, GY, 12, 0, 11); rubble(x, GY - 6, 7 - n * 2, 0); vy = -vy * .48; vx *= .62; if (onGround) onGround(n); } }
    tg.x = x; tg.alt = alt;
  });
}
function rubble(x, y, n, side = 0) { // đá vụn rơi, nảy và lăn
  const P = Array.from({ length: n }, () => ({ x, y, vx: rnd(-5, 5) + side * 4, vy: rnd(-10, -3), s: rnd(3, 8), a: rnd(0, 6) }));
  add(70, t => { g.globalAlpha = clamp((70 - t) / 18, 0, 1); for (const q of P) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); box(-q.s / 2, -q.s / 2, q.s, q.s, '#6b6371'); g.restore(); } g.globalAlpha = 1; },
    () => { for (const q of P) { q.vy += .6; q.x += q.vx; q.y += q.vy; q.a += q.vx * .08; if (q.y > GY - q.s / 2) { q.y = GY - q.s / 2; q.vy *= -.45; q.vx *= .75; } if (q.x < 8 || q.x > W - 8) q.vx *= -.6; } });
}

/* ---------- đòn khống chế: trúng thì mới được di chuyển địch ---------- */
function grab(a, spec, tag) { const tg = foeOf(a), hp = tg.hp; hurt(a, spec, tag); if (tg.hp >= hp) return false; const hard = tg.an !== 'guard'; power(tg.x - 12 * a.face, GY - 104 - (tg.alt || 0), hard ? spec[0] : 10, a.form); return hard; }
const place = (tg, x, alt) => { tg.x = clamp(x, 70, W - 70); tg.alt = Math.max(0, alt); if (tg.hp > 0 && tg.an !== 'hit' && tg.an !== 'lose') tg.play('hit'); };
const HAND_ = a => [a.x + (a.pose.x + 42) * SPRK * a.face, GY - a.alt - 112 * SPRK + a.pose.y * SPRK];
const HUT = .3; // Đoạt Khí: năng lượng được thêm mỗi khung khi xích còn dính, địch không mất
const dinh = a => a.link > 0 && a.form === 1 && !['hit', 'launch', 'down', 'lose'].includes(a.an);
function doatKhi(a) { if (!dinh(a)) return; a.en = Math.min(300, a.en + HUT); }
function linkDraw(a) { // sợi xích đang móc vào địch: võng theo trọng lực, căng khi kéo xa
  if (!dinh(a)) { a.tie = null; return; }
  const tg = foeOf(a), [x, y] = handOf(a), x1 = tg.x, y1 = GY - 96 - tg.alt, d = Math.hypot(x1 - x, y1 - y);
  if (!a.tie) a.tie = rope(18, x, y);
  ropeStep(a.tie, x, y, d * 1.07 + 6, x1, y1); if (a.link < 60 && a.link % 8 < 4) return; const P = pts(a.tie); links(P, .9, 'ring', true);
  for (let i = 0; i < 4; i++) { const n = (a.link * .028 + i / 4) % 1 * (P.length - 1), j = Math.min(P.length - 2, n | 0), px = lerp(P[j][0], P[j + 1][0], n - j), py = lerp(P[j][1], P[j + 1][1], n - j); disc(px, py, 9, 'rgba(90,200,255,.35)'); disc(px, py, 5, '#5ac8ff'); disc(px, py, 2, '#ffffff'); } // khí bị hút chạy dọc xích về tay
}

/* ---------- sự kiện của chiêu ---------- */
const KHI_VANG = ['rgba(255,120,10,.28)', '#ff9a1f', '#ffd24a', '#fff6d8'];
function luongKhi(x0, y0, x1, y1, t, k, c) { // luồng khí: quầng mờ, nhiều sợi xoắn chập ở hai đầu, tia lửa trôi theo dòng
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 6) return; const nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.max(4, L / 16 | 0);
  line(x0, y0, x1, y1, 20 * k, c[0]); line(x0, y0, x1, y1, 10 * k, c[0]);
  for (let s = 0; s < 5; s++) { let o = null; for (let i = 0; i <= n; i++) { const u = i / n, w = (Math.sin(u * L / 26 - t * .55 + s * 1.26) * 6 + (h1(i * 3 + s * 17 + (t >> 1) * 5) - .5) * 6) * k * Math.min(1, u * 5, (1 - u) * 5), q = [lerp(x0, x1, u) + nx * w, lerp(y0, y1, u) + ny * w]; if (o) line(o[0], o[1], q[0], q[1], (s === 4 ? 3 : 2) * k, c[s === 4 ? 3 : 1 + s % 2]); o = q; } }
  for (let i = 0; i < L / 22; i++) { const u = (h1(i * 11) + t * .035) % 1, w = (h1(i * 5) - .5) * 34 * k; g.fillStyle = c[1 + i % 3]; g.fillRect(Math.round(lerp(x0, x1, u) + nx * w), Math.round(lerp(y0, y1, u) + ny * w), 3, 3); }
}
function vongKhi(x, y, k, c1, c2, t) { // một vòng Luân dựng đứng giữa luồng khí, nhìn nghiêng, rực sáng
  for (const [w, c] of [[9, '#1a0e0a'], [6, c1], [4, c2], [1.5, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.ellipse(x, y, 7 * k, 21 * k, Math.sin(t * .3) * .05, 0, 6.284); g.stroke(); }
}
let vayImg = null;
function vayRong() { // vảy rồng đỏ xếp vòng sau lưng, mờ dần ra mép
  if (vayImg) return vayImg; const c = document.createElement('canvas'); c.width = c.height = 190; const x = c.getContext('2d');
  for (let r = 92, k = 0; r > 0; r -= 5, k++) { const n = Math.max(8, r * .72 | 0); for (let i = 0; i < n; i++) { const w = (i + k % 2 / 2) / n * 6.284; x.save(); x.globalAlpha = Math.min(.72, 1.2 * (1 - r / 95)); x.translate(95 + Math.cos(w) * r, 95 + Math.sin(w) * r); x.rotate(w); for (const [d, c2] of [[0, '#24060a'], [1, (i * 7 + k * 3) % 5 ? '#7c1519' : '#a3241f'], [2.6, '#c4402f']]) { x.fillStyle = c2; x.beginPath(); x.ellipse(d * .9, 0, 6 - d, Math.max(.6, 4.6 - d * 1.3), 0, 0, 7); x.fill(); } x.restore(); } }
  return vayImg = c;
}
function xichDat(x, n, step, h) { // xích phi tiêu trồi từ dưới sàn lên
  for (let i = 0; i < n; i++) dust(x + i * step, GY, 3, 0, 7);
  add(24 + n * 2, t => { for (let i = 0; i < n; i++) { const q = t - i * 2; if (q < 0 || q > 24) continue; const u = q < 5 ? ease(q / 5) : q > 15 ? 1 - (q - 15) / 9 : 1, xi = x + i * step, hi = h * (.75 + (i * 37 % 10) / 20); g.fillStyle = '#0d0a14'; g.beginPath(); g.ellipse(xi, GY + 2, 13, 4, 0, 0, 6.284); g.fill(); if (u > .08) chain(xi, GY + 2, xi + step * .35 * u, GY - hi * u, { size: 1.1, tip: 'blade', glow: true }); } });
}
function quanXich(x, y, u, t) { // ba vòng xích siết quanh ngực
  for (let n = 0; n < 3; n++) { const P = []; for (let j = 0; j <= 10 * u; j++) { const w = Math.PI * j / 10; P.push([x - Math.cos(w) * 23, y - 16 + n * 15 + Math.sin(w) * 7 + Math.sin(t / 3 + n) * .8]); } if (P.length > 1) links(P, .8, null, true); }
}
let timImg = null;
function timXich(x, y, k, t, vo = 0) { // trái tim pixel bị xích; vo: độ siết khi phạm luật
  if (!timImg) { const a = pix(44, 40); a.ell(14, 14, 11, 10, '#c81e3c'); a.ell(30, 14, 11, 10, '#c81e3c'); a.poly([[3, 17], [41, 17], [22, 38]], '#c81e3c'); a.poly([[8, 22], [36, 22], [22, 37]], '#94122c'); a.ell(13, 11, 5, 4, '#ff5a6e'); a.ell(11, 10, 2, 2, '#ffd0d6'); a.poly([[20, 4], [25, 0], [27, 6], [23, 9]], '#e8889a'); timImg = a.edge().c; }
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k); g.imageSmoothingEnabled = false; g.save(); g.scale(1 - vo * .35, 1 + vo * .12); g.drawImage(timImg, -22, -20); g.restore();
  chain(-24, -8, 24, 10, { size: .62, glow: vo > 0 }); chain(24, -8, -24, 10, { size: .62, glow: vo > 0 }); g.restore();
}
function soiTim(x, y, q, t, z) { // khung soi trái tim: xích bò tới, phi tiêu kề tim; z: khung phạm luật
  const k = ease(clamp(q / 9, 0, 1)) * (z === undefined ? clamp((48 - q) / 5, .02, 1) : clamp((34 - z) / 6, 0, 1)), r = 66 * k; if (r < 3) return;
  disc(x, y, r + 5, '#14121c'); disc(x, y, r + 3, z === undefined ? '#ffc24a' : '#ff3b4a'); disc(x, y, r, '#1c0612'); g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.284); g.clip();
  for (let i = 0; i < 12; i++) { const a = i * .5236 + t / 50; line(x + Math.cos(a) * 34, y + Math.sin(a) * 34, x + Math.cos(a) * 80, y + Math.sin(a) * 80, 5, 'rgba(200,30,60,.22)'); }
  const dap = 1 + .14 * Math.max(0, Math.sin(t / 3.2)) ** 6, vo = z === undefined ? 0 : ease(clamp(z / 12, 0, 1)); timXich(x, y, 1.75 * dap, t, vo);
  const v = clamp((q - 10) / 10, 0, 1); chain(x - 80, y + 62, lerp(x - 80, x - 22 + vo * 26, v), lerp(y + 62, y + 20 - vo * 16, v), { size: 1, tip: 'blade', glow: true });
  if (z > 11) for (let i = 0; i < 16; i++) { const a = i * .393; line(x, y, x + Math.cos(a) * (z - 10) * 9, y + Math.sin(a) * (z - 10) * 9, 5, i % 2 ? '#ff3b4a' : '#ffffff'); } g.restore();
}
// vùng trúng: người phải còn đứng trong khoảng w quanh x và thấp hơn h thì mới dính đòn
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
function fire(a, e) {
  const tg = foeOf(a), f = a.face, X = o => a.x + (a.pose.x + o) * f, Y = o => GY + o - a.alt;
  if (e.say) { say(e.say); roar(a); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.behind) { const d = tg.x + e.behind * f > W - 70 || tg.x + e.behind * f < 70 ? -1 : 1, from = a.x; a.x = clamp(tg.x + e.behind * f * d, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; const x = a.x; add(16, t => { gate(x, GY - 100, 20, 80, t * 3, '#8f7ad0', pop(t + 4, 20)); if (t < 8) line(from, GY - 100, x, GY - 100, 8 - t, 'rgba(235,235,250,.7)'); }); }
  if (e.hit) grab(a, e.hit);
  if (e.streak) streaks(a);
  if (e.blink) { // lướt: chỉ vài vệt gió, không dựng lại tàn ảnh nhân vật (rất nặng)
    const col = '#96beff'; add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - a.face * (24 + i * 8 + t * 5); line(x, GY - a.alt - 34 - i * 30, x - a.face * (58 - t * 5), GY - a.alt - 34 - i * 30, 2, col); } });
  }
  if (e.nova) { const px = a.x, y = GY - 110; add(20, t => { const q = ease(t / 20) * e.nova; ring(px, y, q, Math.max(2, 12 - t), '#c9cbe0'); ring(px, y, q * .7, Math.max(1, 8 - t / 2), '#ffffff'); }); }
  if (e.arc) { const [x, y, r, a0, a1] = e.arc, px = X(x), py = Y(y), c = a.form === 2 ? '255,194,74' : '255,176,31'; add(9, t => { g.save(); g.translate(px, py); g.scale(f, 1); const k = .75 + t * .05, al = 1 - t / 9; arc(0, 0, r * k * 1.05, r * k * 1.35, a0 - 18, a1 + 14, `rgba(${c},${al * .8})`, 1); arc(0, 0, r * k * 1.1, r * k * 1.28, a0 - 8, a1 + 6, `rgba(255,255,255,${al})`, 1); g.restore(); }); thud(.08); }
  if (e.focus) add(11, t => { const x = a.x + 12 * a.face, y = GY - 120; line(x - 26 - t * 3, y, x + 26 + t * 3, y, Math.max(1, 4 - t / 4), '#ffb01f'); disc(x, y, Math.max(1, 6 - t / 3), '#fff1b0'); });

  /* ===== dạng 1: xích móc, quăng, tung hứng ===== */
  if (e.quat) { // vung xích một vòng cung: gốc xích đi trước, đầu xích đuổi theo rồi bật thẳng ra đúng lúc trúng, xong rút về tay
    const [a0, a1, L, N, tip, giu = 1] = e.quat, an = a.an, T0 = N + giu + 7;
    add(T0, t => { if (a.an !== an && !/^j\d$/.test(a.an)) return; const [x, y] = handOf(a), f = a.face, u = clamp(t / N, 0, 1), rut = 1 - clamp((t - N - giu) / 7, 0, 1), r = L * (.5 + .5 * u) * rut, P = []; if (r < 8) return;
      for (let j = 0; j <= 12; j++) { const w = j / 12, k = (a0 + (a1 - a0) * clamp(u * 1.4 - w * .4, 0, 1) + (1 - rut) * w * 40) * R; P.push([x + Math.cos(k) * r * w * f, Math.min(GY - 3, y + Math.sin(k) * r * w)]); }
      const dau = a0 + (a1 - a0) * clamp(u * 1.4 - .4, 0, 1), dai = clamp(dau - a0, -80, 80); // vệt sáng theo sau đầu xích
      if (rut > .5 && Math.abs(dai) > 4) { g.save(); g.translate(x, y); g.scale(f, 1); arc(0, 0, r * .74, r * 1.04, dau - dai, dau, `rgba(255,214,120,${.5 * rut})`, 1); arc(0, 0, r * .9, r * 1.02, dau - dai * .7, dau, `rgba(255,255,255,${.75 * rut})`, 1); g.restore(); }
      links(P, 1.05, tip, rut > .5); });
    thud(.08);
  }
  if (e.sweep) { add(14, t => { const u = ease(clamp(t / 6, 0, 1)), [x0, y0] = handOf(a), x1 = a.x + (96 + 190 * u) * a.face; chain(x0, y0, x1, GY - 12, { sag: 36 * (1 - u), size: 1.2, tip: 'blade', glow: true }); }); for (let i = 1; i <= 4; i++) dust(X(40 + i * 50), GY, 4, f, 7); }
  if (e.whirl) { // xích quay: bán kính nở dần, tăng tốc rồi thu lại, dây cong theo quán tính, có vệt mờ phía sau
    const N = e.whirl, spin = (a.face || 1);
    add(N + 4, t => {
      const u = t / N, env = Math.sin(clamp(u, 0, 1) * Math.PI) ** .7, R0 = 40 + 150 * env, [hx, hy] = handOf(a), cx = hx, cy = Math.min(hy, GY - (a.alt || 0) - 84) - 6, sp = (.22 + .5 * ease(clamp(u * 1.5, 0, 1))) * spin;
      const th = (n => { let s = 0; for (let k = 0; k <= n; k++) s += (.22 + .5 * ease(clamp(k / N * 1.5, 0, 1))) * spin; return s; })(t); // góc cộng dồn theo tốc độ
      g.save(); g.translate(cx, cy); g.scale(1, .52);
      for (let k = 5; k >= 1; k--) arc(0, 0, R0 * .78, R0 * 1.06, (th - k * .5 * Math.sign(spin)) / R - 40, (th - k * .5 * Math.sign(spin)) / R + 50, `rgba(255,214,120,${.13 * env})`, 1);
      g.restore();
      for (let arm = 0; arm < 2; arm++) {
        const P = []; for (let j = 0; j <= 16; j++) { const w = j / 16, ang = th + arm * Math.PI - w * 1.15 * sp * 5 * Math.sign(spin) * (.4 + env * .6), r = R0 * w ** .85; P.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * .54 - Math.sin(w * Math.PI) * 6 * env]); }
        links(P, 1.05, 'blade', env > .3);
      }
      disc(cx, cy, 6, 'rgba(255,220,130,.6)');
    });
  }
  if (e.lift) { // móc trời: hất địch lên và giữ lơ lửng cho đòn kế
    if (grab(a, [26, 205, 0, 0, 1])) { burstFx(tg.x, GY - 120, 70, '#fff1b0'); add(46, t => chain(...handOf(a), tg.x, GY - 96 - tg.alt, { sag: 6, size: .9, tip: 'ring', glow: true }), t => { if (t <= 40) place(tg, lerp(tg.x, a.x + 96 * a.face, .2), Math.min(112, t * 13)); else if (a.an !== 'j5') tg.alt = Math.max(0, tg.alt - 16); }); }
  }
  if (e.slam) { // đập trời: xích kéo địch cắm xuống đất
    add(12, t => { const x = tg.x, y = GY - 96 - tg.alt; chain(...handOf(a), x, y, { size: 1.3, tip: 'ball', glow: true }); },
      t => { if (t === 3) { if (grab(a, [40, 260, 6, 'down', 1])) { tg.alt = 1; shake = 20; flash = 4; crack(tg.x, true); rubble(tg.x, GY - 8, 14); burstFx(tg.x, GY - 24, 120, '#fff1b0'); fling(tg, 3 * a.face, 9); } else tg.alt = 0; } });
  }
  if (e.hook) { // móc xích: trúng thì dính vào địch 4 giây, mở bộ chiêu nối dây
    const x0 = X(42), y = Y(-112); let len = 0, got = 0;
    add(24, t => { if (len > 0 && !got) chain(...handOf(a), x0 + len * f, y + 10, { sag: t > 9 ? 12 : 0, size: 1.05, tip: 'blade', glow: true }); if (len > 0 && !got) for (const s of [-1, 1]) chain(...handOf(a), x0 + len * .94 * f, y + 10 + s * 7, { sag: s * 58 * (1 - len / 640), size: .8, tip: 'blade' }); if (got && t < got + 12) quanXich(tg.x, GY - 78 - (tg.alt || 0), clamp((t - got) / 6, 0, 1), t); }, // ba sợi xoè ra rồi chụm vào địch
      t => { if (got) return; len = t <= 9 ? t * 52 : Math.max(0, len - 40); const d = (tg.x - x0) * f; if (t <= 11 && d > -40 && d <= len + 24 && grab(a, [38, 9999, 2], 'trieu')) { got = t; a.link = 240; burstFx(tg.x, y, 56, '#fff1b0'); say('Dính rồi!', 40); } });
  }
  if (e.yank) { // giật dây: kéo địch bay tới rồi thúc cùi chỏ
    add(20, () => { }, t => { if (tg.hp <= 0) return; if (t <= 8) { place(tg, lerp(tg.x, a.x + 78 * a.face, .42), Math.sin(t / 8 * Math.PI) * 55); if (t % 2) dust(tg.x, GY, 3, -f, 6); } if (t === 10) { tg.alt = 0; if (grab(a, [56, 200, 6, 0, 1], 'trieu')) { shake = 16; xichDat(tg.x - 40 * f, 3, 40 * f, 90); burstFx(tg.x, GY - 110, 84); } } });
    a.link = 200;
  }
  if (e.swing) { // quăng vòng: nhấc địch qua đầu, đập xuống phía sau lưng
    const x0 = tg.x, x1 = clamp(a.x - 130 * f, 80, W - 80); a.link = 34;
    add(34, t => { const u = clamp(t / 22, 0, 1); if (u < 1) for (let i = 1; i < 6; i++) { const v = Math.max(0, u - i * .06); disc(lerp(x0, x1, v), GY - 96 - Math.sin(v * Math.PI) * 190, 13 - i * 2, 'rgba(255,220,120,.45)'); } },
      t => { if (t <= 22 && tg.hp > 0) { const u = ease(t / 22); place(tg, lerp(x0, x1, u), Math.sin(u * Math.PI) * 190); } if (t === 23) { tg.alt = 0; a.face = tg.x > a.x ? 1 : -1; if (grab(a, [96, 9999, 7, 'down', 1], 'phong')) { shake = 24; xichDat(tg.x - 70, 5, 35, 110); flash = 5; crack(tg.x, true); rubble(tg.x, GY - 8, 18); dust(tg.x, GY, 18, 0, 13); burstFx(tg.x, GY - 26, 150, '#ffb01f'); tg.alt = 1; fling(tg, -8 * a.face, 10); } a.link = 0; } });
  }
  if (e.shock) { // Sóng Dây: quất cổ tay, sóng chạy dọc xích tới địch rồi hất bổng
    a.link = 70;
    add(60, t => { const [x, y] = handOf(a), x1 = tg.x, y1 = GY - 96 - tg.alt, P = [];
        for (let i = 0; i <= 26; i++) { const u = i / 26; let off = 0; for (let k = 0; k < 3; k++) { const w = (t - k * 13) / 15; if (w > 0 && w < 1.05) off -= Math.exp(-((u - w) ** 2) / .006) * (44 + k * 14); } P.push([lerp(x, x1, u), lerp(y, y1, u) + off + Math.sin(u * Math.PI) * 14]); }
        links(P, 1, 'ring', true); },
      t => { for (let k = 0; k < 3; k++) if (t === 15 + k * 13) { shake = 9 + k * 3; if (grab(a, [36, 9999, 0, k === 2 ? 'launch' : 0, 1], 'troi')) { tg.alt = Math.max(1, tg.alt); fling(tg, k === 2 ? 4 * a.face : 0, 6 + k * 2.5, { bounces: k === 2 ? 2 : 0 }); burstFx(tg.x, GY - 90 - tg.alt, 50 + k * 22, '#ffe9a8'); if (k === 2) xichDat(tg.x - 40, 3, 40, 130); } if (k === 2) a.link = 0; } });
  }
  if (e.zip) { // Đu Xích: quăng móc lên cao, đu người theo cung rồi đạp xuống
    const x0 = a.x, x1 = clamp(tg.x - 62 * f, 80, W - 80), ax = (x0 + x1) / 2 + 30 * f, ay = 26; let hit = 0; const hook = rope(12, x0, GY - 140);
    add(30, t => { const [x, y] = handOf(a), u = clamp(t / 5, 0, 1), ex = lerp(x, ax, u), ey = lerp(y, ay, u); ropeStep(hook, x, y, Math.hypot(ex - x, ey - y), ex, ey); if (t < 22) { links(pts(hook), .95, null, true); if (u === 1) { disc(ax, ay, 7, '#14121c'); ring(ax, ay, 9, 3, '#e6eaf2'); } } },
      t => { if (t <= 18) { const u = t / 18, s = .5 - Math.cos(u * Math.PI) / 2; a.x = lerp(x0, x1, s); a.alt = Math.sin(u * Math.PI) * 150; } if (!hit && t === 18) { hit = 1; a.alt = 0; if (grab(a, [64, 170, 5, 'down', 1], 'troi')) { shake = 16; crack(tg.x, true); xichDat(tg.x - 50, 4, 34, 100); rubble(tg.x, GY - 6, 10); tg.alt = 1; fling(tg, 7 * a.face, 6); } } });
  }
  if (e.gai) { const [x, n, step] = e.gai; xichDat(X(x), n, step * f, 74); }
  if (e.giao) for (let i = 0; i < e.giao; i++) { // Loạn Xích: xích từ khoảng không sau lưng phóng vào địch
    const x0 = a.x - f * rnd(40, 190), y0 = GY - rnd(30, 300), ty = GY - rnd(50, 125) - (tg.alt || 0), tx = tg.x + f * rnd(10, 60);
    add(13, t => { gate(x0, y0, 9, 20, t * 3, '#ffc24a', Math.min(1, (13 - t) / 5)); const u = t < 4 ? ease((t + 1) / 4) : 1, r = t > 7 ? (t - 7) / 6 : 0; chain(lerp(x0, tx, r), lerp(y0, ty, r), lerp(x0, tx, u), lerp(y0, ty, u), { size: 1, tip: 'blade', glow: true }); }); }
  if (e.locXich) { // Lốc Trời: hai sợi xích dựng thành cột lốc, cuốn địch vào giữa
    const x = a.x + 66 * f, N = e.locXich;
    add(N, t => { const u = ease(clamp(t / 8, 0, 1)), k = clamp((N - t) / 7, 0, 1); g.save(); g.globalAlpha = k; for (let s = 0; s < 2; s++) { const P = []; for (let j = 0; j <= 22; j++) { const w = t * .42 + j * .5 + s * Math.PI, r = (22 + j * 4.4) * u; P.push([x + Math.cos(w) * r, GY - 6 - j * 11.5 * u + Math.sin(w) * r * .2]); } links(P, 1, 'blade', true); } g.restore(); if (t % 4 === 0) dust(x, GY, 4, 0, 8); },
      t => { if (t > 1 && t < 14 && tg.hp > 0 && (tg.an === 'hit' || tg.an === 'launch')) place(tg, lerp(tg.x, x, .22), tg.alt || 0); }); }
  if (e.xet) { // Xích Phán Xét: phi tiêu ngón út xuyên ngực, quấn tim và đặt điều luật; phạm luật thì tim bị siết
    const x0 = X(44), LUAT = 300, CHIEU = /^(u|wu|su|i|wi|wj)$/; let len = 0, got = 0, luat = 0, cu = '', xu = 0;
    const nguc = () => [tg.x, GY - 78 - (tg.alt || 0)];
    add(62 + LUAT + 40, t => {
      const [hx, hy] = handOf(a), [nx, ny] = nguc();
      if (!got) { if (len > 0) chain(hx, hy, x0 + len * f, hy, { size: 1.15, tip: 'blade', glow: true }); return; }
      if (tg.hp <= 0) return;
      const q = t - got;
      if (q < 48) { // còn nối tay: xích căng, quấn quanh ngực, soi tim
        chain(hx, hy, nx, ny, { sag: 5 * Math.sin(t), size: 1.1, glow: true }); quanXich(nx, ny, clamp(q / 14, 0, 1), t); soiTim(clamp(nx, 90, W - 90), 118, q, t);
        if (q > 14) cineText('Điều luật: CẤM DÙNG CHIÊU', (a.x + tg.x) / 2, 402, 24, '#ffd94a', clamp((q - 14) / 6, 0, 1) * clamp((48 - q) / 6, 0, 1));
      } else if (xu) { const z = t - xu; if (z < 34) { soiTim(clamp(nx, 90, W - 90), 118, 48, t, z); if (z < 24) cineText('PHẠM LUẬT!', (a.x + tg.x) / 2, 402, 38, '#ff3b4a', clamp((24 - z) / 6, 0, 1)); } }
      else if (luat > 0) { const y = ny - 82, b = 1 + .12 * Math.sin(t / 5) ** 6, w = luat / LUAT; timXich(tg.x, y, .62 * b, t); g.strokeStyle = '#1a1024'; g.lineWidth = 5; g.beginPath(); g.arc(tg.x, y, 21, 0, 6.284); g.stroke(); g.strokeStyle = luat < 70 && t % 10 < 5 ? '#ffffff' : '#ff3b4a'; g.lineWidth = 3; g.beginPath(); g.arc(tg.x, y, 21, -1.571, -1.571 + 6.283 * w); g.stroke(); }
    }, t => {
      if (!got) { if (t <= 9) len = t * 54; else len = Math.max(0, len - 46); const d = (tg.x - x0) * f; if (t <= 10 && d > -50 && d <= len + 20) { if (grab(a, [e.xet, 9999, 0, 0, 1])) { got = t; shake = 10; flash = 4; burstFx(...nguc(), 60, '#ff5a6a'); } else len = Math.min(len, Math.max(0, d)); } if (t === 24 && a.an === 'i') a.play('idle'); return; }
      const q = t - got; if (tg.hp <= 0 || tg.hp === undefined) return;
      if (q === 14 || q === 28 || q === 42) { shake = 6; thud(.35, true); grab(a, [q === 42 ? 26 : 14, 9999, 0, 0, 1]); }
      if (q === 48) { luat = LUAT; cu = tg.an; }
      if (luat > 0 && !xu) { luat--; if (tg.an !== cu && CHIEU.test(tg.an)) { luat = 0; xu = t; } cu = tg.an; }
      if (xu && t === xu + 12) { shake = 26; flash = 7; thud(1, true); burstFx(...nguc(), 150, '#ff3b4a'); xichDat(tg.x - 60, 4, 40, 150); grab(a, [110, 9999, 6, 'launch', 1]); }
    });
  }
  if (e.jab) { // một cú trong loạt quyền sét, bóng sói đớp cùng nhịp
    const [dmg, last] = e.jab, y = GY - 90 - rnd(10, 80), gap = (tg.x - a.x) * a.face;
    if (gap > 130 && gap < 460) { streaks(a); a.x = clamp(tg.x - 110 * a.face, 70, W - 70); } // lao vào trước khi đấm
    add(8, t => { line(a.x + 40 * a.face, y, a.x + 120 * a.face, y, Math.max(1, 9 - t), 'rgba(255,240,190,.8)'); });
    if (grab(a, [dmg, 190, last ? 10 : 0, last ? 'launch' : 0, 1])) { if (!last) { tg.x = clamp(a.x + 100 * a.face, 70, W - 70); } else { shake = 24; flash = 7; burstFx(tg.x, GY - 110, 170); crack(tg.x, true); } }
  }

  /* ===== dạng 2: võ Thập Luân (áp sát) ===== */
  const juggle = (vx, vy, bounces = 1) => { tg.alt = Math.max(1, tg.alt || 0); fling(tg, vx * f, vy, { bounces }); };
  const loe = (x, y, r) => { if (BOPHIM.gon()) return BOPHIM.cham(x, y, 26, f, '#ffcf5a'); burstFx(x, y, r, '#ffe9a8'); add(12, t => sat(x, y, .7 + t * .12, 1 - t / 12, 0, true)); };
  if (e.rise && grab(a, [24, 135, 0, 0, 1])) { shake = 8; loe(tg.x, GY - 120 - tg.alt, 70); juggle(.3, 8.5, 0); }
  if (e.drop) add(3, () => { }, t => { if (t !== 2) return; const x = a.x + 90 * a.face; loe(x, GY - 24, 90); crack(x, true); if (grab(a, [38, 175, 8, 'down', 1])) { shake = 22; flash = 5; thud(1, true); rubble(tg.x, GY - 8, 14); tg.alt = 1; fling(tg, 5 * f, 9, { bounces: 2 }); } });
  if (e.chan) { dust(a.x + 34 * f, GY, 3 + 4 * e.chan, f, 5 + 2 * e.chan); dust(a.x - 30 * f, GY, 2 + 2 * e.chan, -f, 5); if (e.chan > 1) { shake = Math.max(shake, 7); crack(a.x + 34 * f); } } // chấn cước: dậm chân lúc phát kình
  if (e.phong) { const x0 = a.x + 66 * f, y0 = GY - 92 - (a.alt || 0); add(11, t => { g.save(); g.translate(x0, y0); g.scale(f, 1); g.globalAlpha = 1 - t / 11; for (let i = 0; i < 3; i++) arc(t * (9 + i * 5), 0, 20 + i * 10 + t * 2, 27 + i * 12 + t * 2, -58, 58, i ? '#ffd98a' : '#ffffff', 1); g.restore(); }); } // chưởng phong
  if (e.song) { // Long Khí Đối Chưởng: khí từ hai tay chập lại thành một luồng vàng qua hàng vòng, ghim vào địch, đẩy lùi rồi nổ
    const [d0, d1] = e.song, BAN = 22, KET = BAN + 74, y1 = GY - 88, con = () => a.an === 'i' && !over; let cham = 0, giuDc = 0, nhip = 0, het = 0, X = 0;
    const tay = () => { const s = BODY[2].skel({ ...BASE[2], ...a.pose }, 2); return [s.hand, s.hand2].map(h => [a.x + h[0] * a.face, GY - a.alt + h[1]]); };
    const chap = () => a.x + a.face * (tg.hp > 0 && (tg.x - a.x) * a.face > 0 ? clamp((tg.x - a.x) * a.face * .45, 58, 130) : 130); // chỗ hai luồng chập lại
    const dau = t => a.face > 0 ? Math.min(W + 40, chap() + (t - BAN) * 44) : Math.max(-40, chap() - (t - BAN) * 44);
    add(KET + 14, t => { if (con() && !het) { g.globalAlpha = clamp(t / 14, 0, 1) * clamp((KET + 14 - t) / 14, 0, 1); g.imageSmoothingEnabled = false; g.drawImage(vayRong(), a.x - 190 - 20 * f, GY - 330, 380, 380); g.globalAlpha = 1; } }, () => { }, 1);
    add(KET + 14, t => {
      if (het) return; const H = tay(), cx = chap(), tan = clamp((KET + 12 - t) / 12, 0, 1), u = ease(clamp((t - 6) / 14, 0, 1));
      g.save(); g.globalAlpha = tan;
      H.forEach(([x, y], n) => { luongKhi(x, y, lerp(x, cx, u), lerp(y, y1, u), t + n * 7, 1, KHI_VANG); const r = 7 + 3 * Math.sin(t * .8 + n) + (t < BAN ? t * .2 : 3); disc(x, y, r * 1.8, 'rgba(255,150,20,.35)'); disc(x, y, r, '#ffe28a'); disc(x, y, r * .5, '#ffffff'); });
      if (t < BAN) { disc(cx, y1, u * (8 + t * .7), 'rgba(255,170,40,.4)'); disc(cx, y1, u * (3 + t * .35), '#fff6d8'); }
      const xe = t < BAN ? cx : cham ? X : dau(t), dai = Math.abs(xe - cx);
      if (t >= BAN) { luongKhi(cx, y1, xe, y1, t, 1.7, KHI_VANG); disc(cx, y1, 13 + Math.sin(t) * 2, 'rgba(255,220,130,.8)'); disc(cx, y1, 7, '#ffffff'); }
      for (let i = 0; i < 10; i++) { const q = (i * 34 + t * 2.4) % 340; if (t >= BAN && q < dai) vongKhi(cx + q * f, y1, 1.15 + .2 * Math.sin(t * .5 + i), '#b8500c', '#ffc24a', t + i); } // vòng xếp hàng trôi theo luồng khí
      if (t < BAN) for (let i = 0; i < 6; i++) { const [x, y] = H[i & 1], q = clamp((t - 6 - (i >> 1) * 3) / 10, 0, 1); if (q > 0) vongKhi(lerp(x, cx, q), lerp(y, y1, q), .55 + q * .5, '#b8500c', '#ffc24a', t + i); }
      if (cham && t < KET) { const r = 20 + 6 * Math.sin(t * 1.3); disc(X, y1, r * 1.9, 'rgba(255,200,90,.3)'); disc(X, y1, r, 'rgba(255,226,138,.8)'); disc(X, y1, r * .6, '#ffffff'); for (let i = 0; i < 7; i++) { const w = h1(i * 7 + (t >> 1) * 13) * 6.28, l = 26 + h1(i + t) * 46; line(X, y1, X + Math.cos(w) * l, y1 + Math.sin(w) * l, 3, i % 2 ? '#fff6d8' : '#ffd94a'); } }
      g.restore();
    }, t => {
      if (het) return; if (!con()) { het = 1; return; }
      if (t % 5 === 0 && t < BAN) dust(a.x + rnd(-40, 40), GY, 2, 0, 5);
      if (t === BAN) { shake = 14; flash = 4; thud(.9, true); streaks(a); dust(a.x, GY, 12, -f, 10); }
      if (t < BAN || t > KET) return; const d = (tg.x - a.x) * f;
      if (!cham && t < KET - 12 && d > 0 && (tg.alt || 0) < 130 && tg.hp > 0 && (dau(t) - tg.x) * f > -20) { cham = t; X = tg.x - 26 * f; shake = 10; }
      if (!cham) return; if (tg.hp <= 0) return;
      X = tg.x - 26 * f; // đầu tia ghim vào người địch
      if (giuDc && t < KET) { BOPHIM.giu(tg); tg.alt = Math.max(0, tg.alt - 8); }
      if ((t - cham) % 7 === 0 && nhip < 8 && t < KET) { nhip++; const mau = tg.hp; hurt(a, [d0, 9999, 0, 'soft', 0]); giuDc = tg.hp < mau && tg.an !== 'guard'; sparks(tg.x - 20 * f, y1, nhip % 2 ? '#fff6d8' : '#ffd24a', 8); shake = 5 + nhip; thud(.25 + nhip * .06, true); }
      if (t === KET) { shake = 26; flash = 8; thud(1, true); burstFx(tg.x, y1, 170, '#ffe9a8'); crack(tg.x, true); sparks(tg.x, y1, '#ffd24a', 18); if (grab(a, [d1, 9999, 10, 'launch', 0])) rubble(tg.x, GY - 8, 14, f); }
    });
  }
  if (e.phao) { // Long Luân Pháo: mười vòng xếp thành nòng trước hai chưởng, rồng vàng phóng xuyên qua, bay hết sân
    const [d0, d1, d2] = e.phao, BAN = 13; let goc = null, trung = 0, huy = 0;
    add(58, t => {
      if (huy) return; const [x0, y0] = goc || handOf(a), tan = clamp((56 - t) / 12, 0, 1);
      if (goc) { const D = (t - BAN + 1) * 44, x = q => x0 + q * f, P = [[x(0), y0], [x(D / 3), y0 - 30 * Math.sin(t / 3)], [x(D * 2 / 3), y0 + 30 * Math.sin(t / 3)], [x(D), y0]], u0 = t > 36 ? Math.min(1, (t - 36) * 60 / D) : 0; voiRong(P, u0, Math.min(1, 900 / D), 10, 20, VANG, t); if (D < 900) veDau(VANG, x(D), y0, f, Math.sin(t / 3) * .15, 1.95, t); }
      for (let j = 0; j < 10; j++) { const k = ease(clamp((t - j * .7) / 5, 0, 1)) * tan; if (k > 0) sat(x0 + f * (14 + j * 20 * k), y0, (.95 + .25 * Math.sin(t * .9 - j * .8)) * k * (goc ? 1.2 : 1), 1, 1.57, true); }
      if (!goc) { const r = 5 + t; disc(x0 + 12 * f, y0, r * 1.7, 'rgba(255,150,20,.3)'); disc(x0 + 12 * f, y0, r * .8, '#fff6d8'); }
      else if (t < BAN + 8) for (let i = 0; i < 3; i++) ring(x0 + 140 * f, y0, (t - BAN) * (9 + i * 5) + 8, Math.max(1, 7 - (t - BAN)), i % 2 ? '#ffc24a' : '#fff6d8');
    }, t => {
      if (huy) return; if (t < BAN) { if (a.an !== 'wu') huy = 1; return; } // bị đánh trước khi bắn thì tắt
      if (t === BAN) { goc = handOf(a); shake = 14; flash = 3; thud(.8, true); dust(a.x, GY, 12, -f, 10); streaks(a); }
      const d = (tg.x - goc[0]) * f; if (!trung && t < 36 && d > -50 && d <= (t - BAN + 1) * 44 + 20 && (tg.alt || 0) < 130 && grab(a, [d0, 9999, 1, 0, 0])) { trung = t; shake = 14; loe(tg.x, GY - 90 - (tg.alt || 0), 80); }
      if (trung && (t === trung + 6 || t === trung + 12)) { grab(a, [d1, 9999, 1, 0, 0]); shake = 7; }
      if (trung && t === trung + 18) { shake = 20; flash = 5; thud(1, true); burstFx(tg.x, GY - 90 - (tg.alt || 0), 140, '#ffe9a8'); crack(tg.x, true); grab(a, [d2, 9999, 8, 'launch', 0]); }
    });
  }
  if (e.toss) { // vòng rời tay bay ra đánh rồi quay về: 'thang' bắn thẳng, 'vong' lượn từ trên xuống, 'lan' lăn sát đất
    const [dmg, reach, kb, kind, kieu, n = 1] = e.toss, [x0, y0] = handOf(a), face = a.face, d = (tg.x - a.x) * face, x1 = d > 0 && d <= reach ? tg.x : a.x + reach * face, y1 = kieu === 'lan' ? GY - 16 : GY - 84 - (tg.alt || 0);
    add(18, t => { for (let j = 0; j < n; j++) { const q = t - j * 1.4, u = clamp(q <= 5 ? q / 5 : 1 - (q - 7) / 9, 0, 1); if (q < 0 || u <= 0) continue; const x = lerp(x0, x1, u), lech = Math.sin(u * Math.PI), y = lerp(y0, y1, u) + (kieu === 'vong' ? -lech * (54 + j * 30) : kieu === 'thang' ? (j - (n - 1) / 2) * 30 * lech : 0);
        line(lerp(x0, x, .45), lerp(y0, y, .45), x, y, 7, 'rgba(255,150,20,.35)'); line(lerp(x0, x, .7), lerp(y0, y, .7), x, y, 3, 'rgba(255,240,200,.8)'); disc(x, y, 17, 'rgba(255,160,30,.25)'); sat(x, y, kieu === 'lan' ? 1.25 : 1.45, 1, kieu === 'lan' ? 1.57 : Math.sin(q * 1.3 + j) * .7, true); if (kieu === 'lan' && t % 3 === 0) dust(x, GY, 2, -face, 5); } },
      t => { if (t === 5 && dmg && grab(a, [dmg, reach, kb, kind, 0])) { shake = Math.max(shake, 6); loe(tg.x, GY - 90 - (tg.alt || 0), 66); } }); }
  if (e.khien) { // không ai đánh vào khiên: ném cả khiên đi, chạm địch hoặc hết đà thì nổ
    const face = a.face, x0 = a.x + 36 * face, y = GY - 80 - a.alt; let x = x0, no = 0;
    const no_ = () => { no = 1; const bx = x; shake = 18; flash = 5; thud(.9, true); crack(bx, true); add(20, t => { for (let i = 0; i < 3; i++) ring(bx, y, 20 + t * (9 + i * 4), Math.max(1, 9 - t / 2), i % 2 ? '#ffc24a' : '#fff6d8'); for (let i = 0; i < 10; i++) { const q = i * .628; sat(bx + Math.cos(q) * t * 11, y + Math.sin(q) * t * 8, .9, 1 - t / 20, q, true); } }); };
    add(20, t => { if (no) return; disc(x, y, 52, 'rgba(255,150,20,.22)'); for (let i = 0; i < 6; i++) { const q = i * 1.047 + t / 2; sat(x + Math.cos(q) * 16, y + Math.sin(q) * 44, .95, 1, 1.57, true); } g.save(); g.translate(x, y); g.scale(.42, 1); ring(0, 0, 58, 5, '#fff6d8'); ring(0, 0, 44, 4, '#ffc24a'); g.restore(); for (let i = 1; i < 4; i++) line(x - face * 20, y - 40 + i * 22, x - face * (60 + i * 14), y - 40 + i * 22, 2, 'rgba(255,233,168,.7)'); },
      t => { if (no) return; x = clamp(x0 + face * t * 19, 40, W - 40); if (Math.abs(tg.x - x) < 46 && (tg.alt || 0) < 130) { grab(a, [e.khien, 420, 9, 'down', 0]); no_(); } else if (t >= 18) no_(); }); }
  if (e.no !== undefined && BOPHIM.gon()) { thud(.7); dust(a.x + e.no * a.face, GY, 9); } // đòn thường: không dựng cột sáng
  else if (e.no !== undefined) { const x = a.x + e.no * a.face; crack(x, true); thud(.8, true); add(20, t => { const k = 1 - t / 20; g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, c] of [[90, 'rgba(255,130,20,.3)'], [46, 'rgba(255,190,60,.45)'], [18, 'rgba(255,246,216,.8)']]) line(x, -20, x, GY, Math.max(1, w * k), c); g.restore(); for (let i = 0; i < 3; i++) { g.save(); g.translate(x, GY - 6); g.scale(1, .28); ring(0, 0, 20 + t * (11 + i * 5), Math.max(1, 12 - t / 2), i % 2 ? '#ff9a1f' : '#ffe9a8'); g.restore(); } for (let i = 0; i < 8; i++) sat(x + Math.cos(i * .785) * t * 9, GY - 40 - Math.abs(Math.sin(i * .785)) * t * 10, .8, k, i, true); }); }
  if (e.whip) { let got = 0; const reach = e.whip; // roi vòng: mười vòng nối đuôi quất ra, dính thì lôi địch về tầm chưởng
    add(16, t => { const [x, y] = handOf(a), len = got ? (tg.x - x) * a.face : reach * Math.min(1, (t + 1) / 6) * (t > 11 ? (16 - t) / 5 : 1); if (len <= 0) return; for (let i = 0; i < 10; i++) { const u = (i + 1) / 10; sat(x + len * u * a.face, y + Math.sin(u * 7 - t) * 9 * (1 - u), .8 + u * .35, 1, 1.57, true); } line(x, y, x + len * a.face, y, 2, '#fff6d8'); },
      t => { if (t === 5 && grab(a, [24, reach, 0, 0, 1])) got = 1; if (got && t > 6 && t <= 13 && tg.hp > 0) place(tg, lerp(tg.x, a.x + 84 * a.face, .4), 0); }); }
  if (e.ward) { a.parryT = T + e.ward; add(e.ward, t => { if (a.an !== 'su') return; const x = a.x + 34 * a.face, y = GY - a.alt - 74, k = Math.min(1, t / 5); for (let i = 0; i < 6; i++) { const q = i * 1.047 + t / 7; sat(x + Math.cos(q) * 14 * k, y + Math.sin(q) * 46 * k, .75, .95, 1.57, true); } g.save(); g.translate(x, y); g.scale(.42, 1); ring(0, 0, 58 * k, 3, '#fff6d8'); ring(0, 0, 46 * k, 2, '#ffc24a'); g.restore(); }); }
  if (e.jet) { const x = a.x; add(14, t => { for (let i = 0; i < 3; i++) sat(x, GY - 40 - i * 38, .6 + t * .09, 1 - t / 14, 0, true); }); }
  if (e.warp) { const x = a.x, d = warpDir(a, tg); a.x = clamp(x + d * 160, 70, W - 70); const to = a.x; a.face = tg.x > to ? 1 : -1; a.cd = 30; add(12, t => { for (let i = 0; i < 4; i++) line(x, GY - 40 - i * 28, to, GY - 40 - i * 28, Math.max(.5, 4 - t / 3), 'rgba(255,194,74,.7)'); }); }
  if (e.compact) startUlt(a);
}
// Luân Thuẫn: đang dựng khiên vòng mà trúng đòn thường thì gạt đi, áp tới trả đòn
function parryLuan(a, ult_) {
  if (ult_ || me.an !== 'su' || !(me.parryT > T)) return false;
  me.parryT = 0; const d = a.x >= me.x ? 1 : -1, x = me.x + 34 * d, y = GY - me.alt - 80;
  me.x = clamp(a.x - 92 * d, 70, W - 70); me.face = d; me.play('phan'); me.en = Math.min(300, me.en + 50); // đỡ trúng thì được nửa vạch
  sparks(x, y, '#fff6d8', 16); burstFx(x, y, 80, '#ffe9a8'); flash = 5; shake = 10; thud(.6, true); say('Phản!', 36);
  return true;
}
const HOOKS = { parry: (a, spec, u) => parryLuan(a, u), shield: (d, k) => [d, k], atk: () => 1 };
// hướng dịch chuyển: theo phím đang giữ, không giữ thì lao về phía địch
function warpDir(a, tg) {
  let d = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (!d) d = Math.abs(tg.x - a.x) < 110 ? -a.face : (tg.x > a.x ? 1 : -1);
  if ((a.x <= 110 && d < 0) || (a.x >= W - 110 && d > 0)) d = -d;
  return d;
}

function goForm2() { me.form = 2; me.ap = 0; me.full = 0; me.pose = { ...AGILE }; me.play('idle'); }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Times New Roman",Georgia,serif`; g.textAlign = align; g.fillStyle = '#05050a'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cracks(cx, cy, k) { // kính nứt lan ra
  for (let i = 0; i < 13; i++) { let x = cx, y = cy, a = i * .483 + .2; for (let j = 0; j < 6 * k; j++) { const nx = x + Math.cos(a) * (34 + j * 14), ny = y + Math.sin(a) * (34 + j * 14); line(x, y, nx, ny, Math.max(1, 4 - j * .6), '#ffffff'); if (j === 2) line(nx, ny, nx + Math.cos(a + 1.3) * 60, ny + Math.sin(a + 1.3) * 60, 1.4, '#c9ccd6'); x = nx; y = ny; a += ((i * 7 + j * 3) % 5 - 2) * .14; } }
}
function hudText(s, x, y, size, col, al = 1, align = 'left') { g.globalAlpha = al; g.font = `700 ${size}px Consolas,"Courier New",monospace`; g.textAlign = align; g.fillStyle = '#04121f'; g.fillText(s, x + 1, y + 1); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function techBg(t, a = 1) { // nền lưới phối cảnh và dòng mã chạy
  g.fillStyle = `rgba(3,9,20,${a})`; g.fillRect(0, 0, W, H);
  for (let i = -10; i <= 10; i++) line(400 + i * 14, 250, 400 + i * 110, H, 1, 'rgba(111,216,255,.3)');
  for (let i = 0; i < 9; i++) { const y = 250 + ((i * 24 + t * 2) % 216) ** 1.25 * .25; line(0, y, W, y, 1, 'rgba(111,216,255,.26)'); }
  for (let c = 0; c < 8; c++) for (let r = 0; r < 9; r++) { const n = (c * 977 + r * 131 + (t >> 2) * (c % 3 + 1)) % 4096; hudText(n.toString(16).padStart(3, '0').toUpperCase(), c < 4 ? 14 + c * 42 : 626 + (c - 4) * 42, 92 + r * 30 + (c % 2) * 10, 12, '#6fd8ff', .25 + (n % 5) * .1); }
}
/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Liên Hoàn Xích (5 nhịp)'], ['S+J', 'sj', 'Quét Xích'], ['K J', 'kj', 'Xích Giáng'], ['U', 'u', 'Móc Xích / Giật Lại'], ['W+U', 'wu', 'Lốc Trời / Quăng Vòng'], ['S+U', 'su', 'Đu Xích / Sóng Dây'], ['I', 'i', 'Xích Phán Xét'], ['S+I', 'wi', 'Loạn Xích'], ['J+K', 'tf', 'Khởi Động Hệ Thống'], ['L', 'dash', 'Bộ Pháp'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Liên Hoàn Luân (5 nhịp)'], ['S+J', 'sj', 'Tảo Đường Thoái'], ['K J', 'kj', 'Phi Cước'], ['U', 'u', 'Luân Tiên, bấm tiếp U: Thúc Chỏ, Song Chưởng'], ['W+U', 'wu', 'Long Luân Pháo (bắn xa)'], ['S+U', 'su', 'Luân Thuẫn (đỡ phản; giữa combo thì ném khiên)'], ['I', 'i', 'Long Khí Đối Chưởng'], ['S+I', 'si', 'Khai Giới'], ['L', 'dash', 'Luân Bộ'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const NHAT = .82; // mỗi lần nối, sát thương còn chừng này
const LINKED = { u: 'yank', wu: 'swing', su: 'shock' }, SP = ['u', 'wu', 'su', 'yank', 'swing', 'shock', 'u2', 'u3', 'khien', 'phan'], CHO_NOI = { 1: { wu: 2, shock: 2 }, 2: { wu: 4 } } /* chiêu nhiều nhịp: tới khung này mới nối tiếp được, để đánh đủ nhịp */, COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (!me.landed || me.chain.includes(n)) return false; // đánh trúng mới nối được
  const now = me.an, jab = /^j[1-4]$|^sj$/.test(now), sp = SP.includes(now) && me.i >= (CHO_NOI[me.form][now] ?? 1) && n !== now;
  return jab && n !== 'j' && n !== now || sp ? ['j', 'sj', 'dash', 'i', 'wi', 'si'].includes(n) || SP.includes(n) : false;
}
function doiChieu(n) { // phím U đổi thành đòn kế tiếp tuỳ tình huống
  if (me.form === 1) return me.link > 0 && LINKED[n] || n; // đang móc dính thì ba chiêu U đổi thành chiêu nối dây
  if (FREE.includes(me.an)) return n;
  if (n === 'u') return ['u', 'u2', 'u3'].find(k => !me.chain.includes(k)) || n; // U, U, U: roi vòng, thúc chỏ, song chưởng
  return n === 'su' && me.an !== 'su' && !me.chain.includes('su') ? 'khien' : n; // giữa combo không dựng khiên nữa mà ném luôn
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') || (['hit', 'launch', 'down'].includes(me.an) && me.rescue && me.hp <= 350) ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < 5) buf = 'j' + (+m[1] + 1); return; }
    if (free) { me.ult = 1; aim(); go('j1'); } else if (canCancel('j')) { settle(); me.ult = NHAT ** me.chain.length; me.chain.push('j'); aim(); go('j1'); } return; // sau chiêu quay lại đánh thường, một lần mỗi combo
  }
  n = doiChieu(n);
  if (!free && !canCancel(n)) return;
  if (n === 'dash' && me.form === 2 && me.cd > 0) return;
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= c;
  me.ult = (['i', 'wi'].includes(n) ? free ? 1 : .8 : SP.includes(n) ? free ? .72 : 1.1 : 1) * (free ? 1 : NHAT ** me.chain.length); // chiêu tung lẻ yếu hơn chiêu nối; nối càng dài càng nhạt
  if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; }
  if (n === 'kj') me.vy = 8.4;
  if (SP.includes(n) && !me.chain.includes(n)) me.chain.push(n);
  if (n === 'dash' && me.form === 1) { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; }
  go(n);
}
function fill() { me.en = 300; if (me.form === 1) me.ap = 100; }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Xích thủ' : 'Dạng 2: Chủ Thập Luân';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => act(n)));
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
function stage() { STYLE.stage(bgc, 'nhut1'); STYLE.stage(bgc2, 'nhut2'); } // sân chung: shared/style.js
function auraBack(a) { // dạng 2: điện chạy quanh người (sói đã nhập vào thân, không còn bóng đi theo)
  if (a.form === 2) return;
  if (a.form !== 1 || !a.pose.red) return;
  for (let i = 0; i < 18; i++) { const u = (T * 4 + i * 31) % 180, x = a.x + a.pose.x * a.face + Math.sin(i * 2.3 + T / 9) * (44 - u * .16); line(x, GY - a.alt - u, x, GY - a.alt - u - 16 - i % 3 * 6, 1 + i % 3, i % 3 ? 'rgba(255,190,40,.6)' : 'rgba(255,241,176,.75)'); }
}
function world() { // năng lượng, đồng hồ Đủ Ba Hệ, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (me.cd) me.cd--; if (me.link) { doatKhi(me); me.link--; } if (me.full) me.full--; for (const k in me.trio) if (me.trio[k]) me.trio[k]--;
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; if (r.id !== 'full') say(r.id === 'low' ? 'Bài cuối! J+K để nhập thế giới anime' : 'Đồng bộ đầy! Bấm J+K', 110); } if (!r) warned = '';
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
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 1 ? 3.8 : 4.4), 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1 && me.form === 1) me.x = clamp(me.x + me.face * 18, 70, W - 70);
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
  if (me.form === 1) {
    bar(20, 51, 198, 7, me.ap / 100, me.ap >= 100 && T % 20 < 10 ? '#ff6a4d' : '#8f74e8');
    [['trieu', '#2b4a9a', 'L'], ['phong', '#7a6a58', 'N'], ['troi', '#1f8a86', 'X']].forEach(([k, c, ch], i) => {
      const x = 232 + i * 26, on = me.full || me.trio[k]; box(x, 37, 20, 21, on ? c : '#2b2734'); if (!on) return; g.fillStyle = '#fff'; g.font = '800 14px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText(ch, x + 10, 53); g.textAlign = 'left';
    });
  }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return; const r = route(), en = me.en >= 100, n = Object.values(me.trio).filter(Boolean).length;
  const set = (id, ok, txt) => { const e = $('p-' + id); e.classList.toggle('on', ok); const s = e.lastElementChild; if (s.textContent !== txt) s.textContent = txt; };
  const lack = 'Đủ rồi, thiếu 1 vạch năng lượng';
  set('full', !!me.full && en, me.full ? (en ? `Bấm J+K, còn ${Math.ceil(me.full / 60)} giây` : lack) : `${n}/3 hệ đã trúng`);
  set('ap', me.ap >= 100 && en, me.ap >= 100 ? (en ? 'Bấm J+K' : lack) : `${Math.floor(me.ap)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm J+K, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
}
function render() {
  if (ult) return ultDraw();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(two ? bgc2 : bgc, 0, 0);
  if (two) for (let i = 0; i < 30; i++) { const y = H - ((T * (.6 + i % 3 * .35) + i * 71) % H), x = (i * 137 + Math.sin(T / 34 + i) * 14) % W; disc(x, y, 1 + i % 2, i % 4 ? 'rgba(185,162,255,.6)' : 'rgba(255,246,184,.8)'); }
  if (dark) { g.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 54) | 0, GY - 1, 108, 4); g.fillRect((a.x - 44) | 0, GY + 3, 88, 2); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) linkDraw(me); if (!cut) auraBack(me); if (!cut) ghosts(me); me.draw(); if (!cut) orbit(me, true);
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 120 - q, 14 + q, 2, i % 2 ? '#8f74e8' : '#ffd94a'); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
/* ---------- cảnh vào sân: tay không bước ra, rồi cụ thể hoá sợi xích (sân đấu gọi, 150 khung) ---------- */
const INTRO = (() => {
  const RELAX = DUTTUI, CALL = { torso: -3, head: -6, aF: 76, fF: 122, aB: -30, fB: 10 };
  let motes = [];
  return {
    step(t) {
      if (t === 1) { me.ropes = null; motes = Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, r: rnd(36, 90), at: rnd(0, 18) })); }
      if (t < 40) me.pose = { ...BASE1, ...RELAX };
      else if (t < 66) me.pose = mix({ ...BASE1, ...RELAX }, { ...BASE1, ...CALL }, ease((t - 40) / 26));
      else if (t < 112) me.pose = { ...BASE1, ...CALL, fF: 122 + Math.sin(t / 3) * 2 };
      else me.pose = mix({ ...BASE1, ...CALL }, { ...BASE1, ...RELAX }, ease(clamp((t - 112) / 30, 0, 1)));
      if (t === 44) say('Ra đây.', 50);
      if (t === 68) { const [x, y] = handOf(me); sparks(x, y, '#fff1b0', 14); shake = 8; }
      if (t === 108) { const [x, y] = handOf(me); sparks(x, Math.min(GY - 4, y + 34), '#eef1f7', 9); }
      if (t === 149) { me.pose = { ...BASE1, ...RELAX }; me.ropes = null; }
    },
    draw(t) {
      me.draw(); const [x, y] = handOf(me);
      if (t >= 40 && t < 80) for (const m of motes) { const k = clamp((t - 40 - m.at) / 22, 0, 1); if (k <= 0 || k >= 1) continue; const a = m.a + k * 4, r = m.r * (1 - ease(k)); disc(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 3 - k * 1.5, k < .5 ? '#8f74e8' : '#fff1b0'); }
      if (t >= 66 && t < 84) { disc(x, y, 4 + Math.sin(t) * 2, 'rgba(255,241,176,.8)'); ring(x, y, (t - 66) * 3, 2, '#fff1b0'); }
      if (t >= 68 && t < 134) { // sợi xích mọc dần từng mắt từ nắm tay, xong thu lại rồi đút tay vào túi
        const k = ease(clamp((t - 68) / 40, 0, 1)) * (1 - clamp((t - 112) / 18, 0, 1));
        { const bx = x + 2, len = 21 * k, sway = Math.sin(t / 7 + 2) * 3 * k; if (len > 3) links([[bx, y + 4], [bx + sway, Math.min(GY - 3, y + 4 + len)]], .74, k > .95 ? 'blade' : null, t < 112); }
      }
    }
  };
})();

IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
