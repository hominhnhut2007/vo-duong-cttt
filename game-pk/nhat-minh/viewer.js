// Nhân vật, hiệu ứng và chuyển dạng của Nhật Minh. Sân đấu (dau/arena.js) gọi các hàm ở đây.
const FREE = ['idle', 'run', 'guard'];
const HOLE_NAME = { high: 'vai', mid: 'ngực', low: 'bụng', arm: 'bắp tay' };
const mix = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof a[k] === 'number' && k !== 'sw') o[k] = lerp(a[k], b[k], t); return o; };
const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const rimCv = document.createElement('canvas'); rimCv.width = LOW_W; rimCv.height = LOW_H;
function rim(s, px, py, face, col) { // viền ngoài cả người cho nét tách khỏi nền; đổi màu theo dạng và lúc ra đòn
  const c = rimCv.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, LOW_W, LOW_H); c.drawImage(s, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, LOW_W, LOW_H);
  octx.save(); octx.globalCompositeOperation = 'destination-over'; octx.imageSmoothingEnabled = false;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { octx.setTransform(face, 0, 0, 1, px + dx, py + dy); octx.drawImage(rimCv, -SX, -SY); }
  octx.restore();
}
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.full = 0; this.chain = []; this.landed = 0; this.ult = 1; this.cd = 0; this.phase = 0; this.rescue = 1; this.holes = {}; this.lost = {}; this.lostSum = 0; this.life = 0; this.m = IDLE.m; this.mv = 0; this.tips = []; this.pose = { ...IDLE }; this.play('idle'); }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.pose = { ...this.pose, n: wrap(this.pose.n) }; this.from = this.pose; } // gỡ vòng quay thừa
  // mỗi 150 máu mất đi mở một lỗ, theo loại đòn gây nhiều sát thương nhất
  took(height, dmg, blocked) {
    const k = blocked ? 'arm' : height; this.lost[k] = (this.lost[k] || 0) + dmg; this.lostSum += dmg;
    if (this.lostSum < 150) return;
    const top = Object.keys(this.lost).filter(q => !this.holes[q]).sort((a, b) => this.lost[b] - this.lost[a])[0];
    if (top) this.holes[top] = 1; this.lost = {}; this.lostSum -= 150;
  }
  step() {
    const before = this.pose; this.advance(); this.swing(before);
  }
  advance() {
    if (this.passT) this.passT--; if (this.phaseCd) this.phaseCd--; if (this.counter) this.counter--;
    if (this.riposte) { this.riposte = 0; if (this.hp > 0) this.play('phan'); }
    const a = this.set()[this.an]; this.t++; this.life++;
    if (a.f) { const q = { ...IDLE, ...a.f(this.t) }; q.n = this.pose.n + wrap(q.n - this.pose.n); this.pose = this.t < 14 ? mix(this.pose, q, .22) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.advance();
      }
      this.from = this.pose; if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i]; this.ft++;
    const e = k[2] || {}, strike = e.hit || e.claw || e.boomerang || e.whip; // đòn bung nhanh, lấy đà và thu về thì êm
    this.pose = STYLE.tween(mix, this.from, { ...IDLE, ...k[1] }, this.ft, k[0], strike ? { hit: 1 } : null); // đường đi giữa hai dáng: shared/style.js
  }
  // thanh côn sau văng theo: đứng yên thì rũ xuống, quay nhanh thì duỗi thẳng theo thanh trước
  swing(before) {
    let p = this.pose; if (p.sw) p = this.pose = { ...p, n: before.n + 24 };
    const speed = Math.abs(p.n - before.n), ext = clamp(Math.max((speed - 2) / 14, p.g), 0, 1);
    const target = mid360(4 + Math.sin(this.life / 16) * 7, p.n, ext);
    this.mv = (this.mv + wrap(target - this.m) * (.2 + ext * .25)) * (.68 - ext * .14); this.m += this.mv;
    this.pose = { ...p, m: this.m, ch: this.rope(p) };
    // vệt mực: lấy 4 mẫu giữa hai khung cho đường cong liền
    const fast = speed > 9 && !(this.pose.ua > .5) && !['hit', 'launch', 'down', 'lose'].includes(this.an);
    { const h_ = handPos(this.pose, this.form), c_ = this.pose.ch.pts[5], z = [this.x + (h_[0] + c_[0]) * SPRK * this.face, GY - this.alt + (h_[1] + c_[1]) * SPRK], N = this.nib = (this.nib || []).slice(-3); N.push(z);
      if (fast && N.length === 4) { const [a, b, c, d] = N; // đường cong Catmull-Rom qua mũi côn ở từng khung nên vệt mực liền, không gãy khúc
        for (let i = 1; i <= 5; i++) { const u = i / 5, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3); this.tips.push({ x: f(0), y: f(1), age: (5 - i) / 5 }); } } }
    for (const t of this.tips) t.age++;
    this.tips = this.tips.filter(t => t.age < 9);
  }
  countered() { this.counter = 0; this.riposte = 1; }
  // côn nhị khúc: 4 mắt xích mềm + thanh sau cứng, mô phỏng Verlet nên có trọng lực và quán tính
  rope(p) {
    const h = handPos(p, this.form), ox = this.x * this.face / SPRK, oy = -this.alt / SPRK, e = dir(p.n + HOLDA, HOLD), a = [h[0] + e[0] + ox, h[1] + e[1] + oy], L = ROPE; // xích và thanh treo dài đúng như ảnh mẫu
    let r = this.chainSim;
    if (!r || r.face !== this.face || Math.hypot(a[0] - r.p[0][0], a[1] - r.p[0][1]) > 140) { let y = a[1]; const pts = [a, ...L.map(l => [a[0], y += l])]; r = this.chainSim = { face: this.face, p: pts.map(q => [...q]), o: pts.map(q => [...q]) }; }
    const from = [...r.p[0]], N = 3;
    for (let s = 1; s <= N; s++) {
      for (let i = 1; i < 6; i++) { const q = r.p[i], o = r.o[i], vx = (q[0] - o[0]) * .965, vy = (q[1] - o[1]) * .965; r.o[i] = [q[0], q[1]]; q[0] += vx; q[1] += vy + .34; }
      r.p[0][0] = lerp(from[0], a[0], s / N); r.p[0][1] = lerp(from[1], a[1], s / N);
      if (p.g > .2) { const d = dir(p.n, 48), k = p.g * .07, q = r.p[5]; q[0] += (r.p[0][0] + d[0] - q[0]) * k; q[1] += (r.p[0][1] + d[1] - q[1]) * k; } // ra đòn: thanh sau quất theo hướng đánh
      for (let it = 0; it < 10; it++) for (let i = 0; i < 5; i++) {
        const u = r.p[i], v = r.p[i + 1], dx = v[0] - u[0], dy = v[1] - u[1], d = Math.hypot(dx, dy) || 1, k = (d - L[i]) / d, w = i ? .5 : 0;
        u[0] += dx * k * w; u[1] += dy * k * w; v[0] -= dx * k * (1 - w); v[1] -= dy * k * (1 - w);
      }
    }
    if (this.an === 'idle' && this.t > 4) { const k = Math.min(.3, (this.t - 4) * .02); for (let i = 0; i < 6; i++) { const q = r.p[i], z = CHAIN[i]; q[0] += (h[0] + ox + z[0] / SPRK - q[0]) * k; q[1] += (h[1] + oy + z[1] / SPRK - q[1]) * k; } } // đứng yên: côn về đúng chỗ như ảnh mẫu
    return { pts: r.p.map(([x, y]) => [x - ox - h[0], y - oy - h[1]]) };
  }
  warpHit(height) { this.passT = 16; this.passY = height === 'high' ? 150 : height === 'low' ? 50 : 105; }
  twist(x, y, k) { // vặn không gian: các vành tròn đồng tâm xoay lệch nhau như bị hút vào một điểm
    const R0 = 32, src = document.createElement('canvas'); src.width = src.height = R0 * 2; src.getContext('2d').drawImage(off, x - R0, y - R0, R0 * 2, R0 * 2, 0, 0, R0 * 2, R0 * 2);
    octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.imageSmoothingEnabled = false; octx.beginPath(); octx.arc(x, y, R0, 0, 6.284); octx.clip(); octx.clearRect(x - R0, y - R0, R0 * 2, R0 * 2);
    for (let i = 7; i >= 1; i--) { const r = R0 * i / 7; octx.save(); octx.beginPath(); octx.arc(x, y, r, 0, 6.284); octx.clip(); octx.translate(x, y); octx.rotate(k * (8 - i) * .55 * this.face); octx.scale(1 - k * (7 - i) * .06, 1 - k * (7 - i) * .06); octx.drawImage(src, -R0, -R0); octx.restore(); }
    octx.restore();
  }
  ink() {
    const T_ = this.tips, z = T_.length && T_[T_.length - 1].age <= 1.01 && this.nib && this.nib[3]; if (z) { T_.push({ x: z[0], y: z[1], age: .5 }); } // vệt chạm tới tận đầu côn
    for (let i = 1; i < this.tips.length; i++) {
      const a = this.tips[i - 1], b = this.tips[i]; if (Math.hypot(b.x - a.x, b.y - a.y) > 60) continue;
      const k = 1 - b.age / 9; if (k <= 0) continue;
      pline([[a.x, a.y], [b.x, b.y]], Math.max(2, Math.round(k * 6) * 2), this.form === 2 ? '#5a2ba6' : '#161020');
      if (k > .7) pline([[a.x, a.y], [b.x, b.y]], 2, this.form === 2 ? '#e4ccff' : '#f4f2ff');
    }
    if (z) T_.pop();
  }
  aura() { // khí quanh người: hắc khí đỏ ở dạng 1 khi ra đòn hoặc đủ Long Khí, khí tím thường trực ở dạng 2
    const busy = !FREE.includes(this.an) && !['hit', 'launch', 'down', 'lose'].includes(this.an), two = this.form === 2;
    if (!two && !busy && this.ap < 100 || ['down', 'launch', 'lose'].includes(this.an)) return;
    const C = two ? ['#06030a', '#5a2ba6', '#d2adff'] : ['#161020', '#8e1f1a', '#ff6a4d'], n = two || busy ? 16 : 9, t = this.life;
    for (let i = 0; i < n; i++) { const u = ((t * (1.6 + i % 3 * .5) + i * 29) % 110) / 110, x = this.x + this.pose.x * this.face + Math.sin(i * 2.4 + t / 17) * (42 - u * 26), y = GY - this.alt - 6 - u * 150, s = Math.round((1 - u) * (i % 3 ? 7 : 11) / 2) * 2;
      if (s < 2) continue; g.globalAlpha = (1 - u) * .75; g.fillStyle = C[i % 3]; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s * 2); }
    g.globalAlpha = 1;
  }
  still() { // đã về dáng đứng: vẽ đúng ảnh mẫu từng điểm ảnh
    const p = this.pose, own = (((window.CHINH || {}).long || {})[this.form] || {}).idle; if (own || this.an !== 'idle' || p.rot || p.ua > .5 || Math.abs(p.y) > 2) return false;
    for (const [k, m] of [['torso', 6], ['head', 7], ['aF', 9], ['fF', 11], ['aB', 9], ['fB', 11], ['tL', 9], ['kL', 13], ['tR', 9], ['kR', 9]]) if (Math.abs(p[k] - IDLE[k]) > m) return false;
    return Math.abs(wrap(p.n - IDLE.n)) < 10 && (!p.ch || p.ch.pts.every(([x, y], i) => Math.hypot(x * SPRK - CHAIN[i][0], y * SPRK - CHAIN[i][1]) < (i < 5 ? 3 : 5)));
  }
  draw(tint, alpha) {
    if (alpha !== undefined) return; // bỏ bóng mờ lặp sau lưng: côn đã có vệt mực riêng
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    if (alpha === undefined && !tint) { this.aura(); this.ink(); }
    const st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0; // nhịp thở: thân, đầu, côn nhích 1 điểm ảnh, lệch pha nhau
    const s = pixelBody(st ? { ...IDLE, x: this.pose.x } : this.pose, this.form, tint, this.holes, this.life, { unarmed: this.pose.ua > .5, still: st, bob: w(ph), nod: w(ph - .7), sway: Math.round(Math.sin(ph * .8 - 1) * .9) });
    const px = Math.round(this.x + jx), py = Math.round(GY - this.alt);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(px, py); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    if (!tint && (this.form === 2 || !FREE.includes(this.an))) rim(s, px, py, this.face, this.form === 2 ? '#7a3fe0' : '#a8231c');
    const cy = Math.round(GY - this.alt - (this.passT ? this.passY : 105) * SPRK);
    if (this.passT) this.twist(Math.round(this.x), cy, Math.sin(this.passT / 16 * Math.PI));
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1) * (this.phase ? (this.phase < 24 && this.phase % 6 < 3 ? .95 : .55) : 1); g.drawImage(off, 0, 0); // dán 1:1, không thu phóng
    g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
    if (this.phase || this.passT) { // xoắn ốc quanh tâm hư không
      const k = this.passT ? 1 : .45, x = this.x, y = this.passT ? cy : GY - this.alt - 132;
      for (let arm = 0; arm < 3; arm++) pline(Array.from({ length: 14 }, (_, i) => { const a = arm * 2.094 + i * .34 - this.life * .28, r = 4 + i * (this.passT ? 4.4 : 2.2); return [x + Math.cos(a) * r, y + Math.sin(a) * r * .8]; }), 2, `rgba(210,173,255,${k})`);
      disc(x, y, this.passT ? 7 : 3, '#06030a');
    }
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, sayT = 0, buf = null, over = 0;
const key = {};
function reset(form = 1) { ult = null; cam.t = 0; over = 0; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(200, 1, form); dm = new Actor(520, -1, 1); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });
function sparks(x, y, c = '#fff3c8', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); pline([[x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5], [x + Math.cos(a) * q, y + Math.sin(a) * q]], 4, c); } });
}
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#1a1024'], [0, '#ffe08a']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}
function hurt() { } // sân đấu thay bằng trọng tài chung

/* ---------- chuyển dạng ---------- */
function gainAp(a, tag) { a.ap = Math.min(100, a.ap + (tag ? 12 : 4)); }
function route(a = me) {
  if (a.form !== 1) return null;
  if (a.rescue && a.hp > 0 && a.hp <= 350) return { id: 'low', cost: 0 };
  if (a.ap >= 100 && a.en >= 100) return { id: 'ap', cost: 100 };
  return null;
}
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Chưa mở khoá Form Hư Không', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: 0 }; fx = []; buf = null; stop = 0;
}
const FIGHT = 150, cutTime = r => r <= 34 ? r : r < 34 + FIGHT ? -1 : r - FIGHT;
function cutStep() {
  const raw = ++cut.t, t = cutTime(raw), u = raw - 34; dark = 12;
  if (t < 0) {
    if (u === 66) { shake = 24; flash = 6; }
    if (u === 94) shake = 16;
    if (u === 106) say('Vào trong ta.', 40);
    if (u === 146) { flash = 10; shake = 22; }
    return;
  }
  if (t === 8) say('…', 30);
  if (t === 34) say('');
  if (t === 78) { flash = 10; shake = 22; }
  if (t === 104) { me.form = 2; me.ap = 0; Object.assign(me.holes, { mid: 1, high: 1, low: 1 }); me.pose = { ...IDLE }; me.play('idle'); }
  if (t > 104 && t <= 166 && (t - 108) % 9 === 0) { shake = 9; flash = 2; }
  if (t === 168) { flash = 14; shake = 26; }
  if (t >= 214) { cut = null; flash = 9; shake = 14; say('Hắc Long Nhập Thể!', 70); burstOut(); }
}
function cutBack() { }
function burstOut() { // sóng đen đẩy lùi đối thủ
  const x = me.x; add(22, t => { for (let i = 0; i < 3; i++) { const r = t * (16 - i * 3); pline(Array.from({ length: 25 }, (_, k) => [x + Math.cos(k / 24 * 6.283) * r, GY - 90 * SPRK + Math.sin(k / 24 * 6.283) * r * .6]), Math.max(2, 12 - t / 2 - i * 3), ['#06030a', '#8b4fe0', '#ffffff'][i]); } });
  hurt(me, [40, 420, 18, 'launch', 1]);
}
// màu rồng: 0 là rồng đỏ đen (dạng 1), 1 là hắc long (dạng 2); DRG khác null thì cảnh chuyển dạng tự điều khiển
let DRG = null;
const DRAGON_RED = {'#9a5cf0': '#e0342c', '#06030a': '#0a0203', '#2c1757': '#4d0a0d', '#4a2491': '#8e1518', '#7a3fe0': '#d6332a', '#b98cff': '#ff8a6a', '#1a0c38': '#1c0405', '#d2adff': '#ffb199', '#4c2b8f': '#8e1518', '#120b20': '#150506', '#35205e': '#5e0f12', '#0b0614': '#0d0203'};
const dk = () => DRG ?? (me && me.form === 2 ? 1 : 0);
function dc(c) {
  const k = dk(); if (k >= 1) return c; const r = DRAGON_RED[c]; if (k <= 0) return r;
  let o = '#'; for (let i = 1; i < 7; i += 2) o += Math.round(lerp(parseInt(r.substr(i, 2), 16), parseInt(c.substr(i, 2), 16), k)).toString(16).padStart(2, '0'); return o;
}
const dca = (r, p, al) => `rgba(${r.map((v, i) => Math.round(lerp(v, p[i], dk()))).join()},${al})`;
function serpent(P, w) { // thân rồng: viền tím, vảy bụng, gai lưng nhọn
  const K = i => .25 + .75 * i / P.length;
  for (const [add_, c] of [[10, dc('#9a5cf0')], [4, dc('#06030a')]]) for (let i = 0; i + 1 < P.length; i++) pline([P[i], P[i + 1]], Math.round(w * K(i) / 2) * 2 + add_, c);
  for (const [r, c] of [[.86, dc('#2c1757')], [.6, dc('#4a2491')], [.32, dc('#7a3fe0')]]) for (let i = 0; i + 1 < P.length; i++) pline([P[i], P[i + 1]], Math.max(2, Math.round(w * K(i) * r / 2) * 2), c);
  P.forEach(([x, y], i) => {
    if (i + 1 >= P.length) return; const k = K(i), [qx, qy] = P[i + 1], l = Math.hypot(qx - x, qy - y) || 1; let nx = (qy - y) / l, ny = -(qx - x) / l; if (ny > 0) { nx = -nx; ny = -ny; }
    if (i % 2 === 0) { const sz = Math.max(3, Math.round(w * k * .16)); g.fillStyle = dc('#b98cff'); g.fillRect(Math.round(x - nx * w * k * .2 - sz / 2), Math.round(y - ny * w * k * .2 - sz / 2), sz, sz); g.fillStyle = dc('#1a0c38'); g.fillRect(Math.round(x + nx * w * k * .22 - sz / 2), Math.round(y + ny * w * k * .22 - sz / 2), sz, sz); }
    if (i % 3 === 0) { g.fillStyle = dc('#06030a'); g.beginPath(); g.moveTo(x + nx * w * k * .4 - 5, y + ny * w * k * .4); g.lineTo(x + nx * w * k * 1.05 - (qx - x) * .6, y + ny * w * k * 1.05 - (qy - y) * .6); g.lineTo(x + nx * w * k * .4 + 5, y + ny * w * k * .4); g.fill(); g.fillStyle = dc('#d2adff'); g.fillRect(Math.round(x + nx * w * k * .52) - 1, Math.round(y + ny * w * k * .52) - 1, 3, 3); }
  });
}
function speed(cx, cy, col, t, r0) { for (let i = 0; i < 46; i++) { const a = i * .137 + (t % 5) * .02 * (i % 3), r = r0 + (i * 61 + t * 23) % 120; line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * 620, cy + Math.sin(a) * 620, 1 + i % 3, col); } }
function figure(k, footY, opt, holes, t, form) { // dựng nhân vật phóng to giữa màn hình
  const s = pixelBody({ ...IDLE, torso: -4, aF: -48, fF: -12, aB: 50, fB: 100, tL: -20, tR: 22 }, form, null, holes, t, { unarmed: 1, ...opt });
  k = Math.round(k / SPRK); g.drawImage(s, 400 - SX * k, footY - SY * k, LOW_W * k, LOW_H * k);
  return SPOTS.map(q => ({ type: q.type, r: q.r * k, x: 400 + (q.x - SX) * k, y: footY + (q.y - SY) * k }));
}
function fightDraw(u) { // né, quật côn, ghì đầu rồng, rồi hút nó vào ngực; rồng đỏ hoá hắc long
  const fill = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  const absorb = clamp((u - 104) / 46, 0, 1);
  DRG = absorb ** 1.6; // chậm lúc đầu để thấy rõ rồng đỏ hoá dần sang hắc long
  fill(dca([30, 5, 7], [20, 8, 40], 1)); speed(400, 240, dca([92, 16, 18], [74, 29, 143], 1), u, 250);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 404, W, 46);
  const path = q => { // vị trí đầu rồng theo thời gian
    const K = [[0, 940, 60], [34, 250, 340], [46, -260, 260], [47, 1000, 120], [65, 415, 275], [84, 650, 150], [96, 370, 290], [104, 360, 292]];
    for (let i = 1; i < K.length; i++) if (q <= K[i][0]) { const [t0, x0, y0] = K[i - 1], [t1, x1, y1] = K[i], e_ = ease(clamp((q - t0) / (t1 - t0), 0, 1)); return [lerp(x0, x1, e_), lerp(y0, y1, e_)]; }
    return [360, 292];
  };
  const jump = u > 12 && u < 46 ? Math.sin((u - 12) / 34 * Math.PI) * 170 : 0;
  const push = u > 92 ? Math.min(46, (u - 92) * 5) : 0, mx = 245 - push, foot = 405 - jump;
  let pose;
  if (u < 48) pose = { torso: 12, tL: -20, kL: -70, tR: 60, kR: -30, aF: 140, fF: 185, n: 220 };
  else if (u < 62) pose = { torso: -16, aF: -110, fF: -60, n: -130, ...STANCE };
  else if (u < 86) pose = { torso: 30, aF: 94, fF: 90, n: 92, g: 1, ...LOW };
  else if (u < 104) pose = { torso: 26, aF: 88, fF: 104, aB: 72, fB: 96, n: 150, tL: -36, kL: -60, tR: 66, kR: -4 };
  else pose = { torso: -20, head: -20, aF: 118, fF: 150, aB: -115, fB: -150, n: 190, tL: -26, kL: -44, tR: 40, kR: 4 };
  const k = 1.35, cx = mx + 14, cy = foot - 140;
  if (u < 104) {
    const P = Array.from({ length: 30 }, (_, i) => { const [x, y] = path(Math.max(u < 47 ? 0 : 47, u - (29 - i) * .75)); return [x, y + Math.sin(i * .6 - u / 4) * 22 * (1 - i / 29)]; });
    serpent(P, 46);
    const h = P[29], d = u < 47 ? -1 : u > 65 && u < 84 ? 1 : -1;
    dragonHead(h[0], h[1], d, 1.5);
  }
  const body = pixelBody({ ...IDLE, ...pose, m: pose.n }, 1, null, {}, u, {});
  g.drawImage(body, mx - SX * 2, foot - SY * 2, LOW_W * 2, LOW_H * 2);
  if (u >= 64 && u < 78) { const q = u - 64; for (let i = 0; i < 14; i++) { const an = i * .45, r0 = 20 + q * 14; line(415 + Math.cos(an) * r0, 275 + Math.sin(an) * r0, 415 + Math.cos(an) * (r0 + 90 - q * 5), 275 + Math.sin(an) * (r0 + 90 - q * 5), 6, i % 2 ? '#fff6e0' : '#ff5a3d'); } disc(415, 275, Math.max(1, 70 - q * 6), 'rgba(255,240,220,.7)'); }
  if (u >= 94 && u < 104) for (let i = 0; i < 10; i++) { const an = i * .628 + u, r = 30 + (u * 9 + i * 17) % 90; g.fillStyle = i % 2 ? '#ffb199' : '#fff6e0'; g.fillRect(mx + 90 + Math.cos(an) * r, 275 + Math.sin(an) * r, 7, 7); }
  if (u >= 104) { // hút vào ngực: thân rồng cuộn xoắn quanh người, ngắn và nhỏ dần
    const left = 1 - absorb ** 1.5;
    if (left > .02) {
      const P = Array.from({ length: 42 }, (_, i) => { const q = i / 41, an = q * 9 + u * .16, r = (26 + (1 - q) * 270) * (.25 + left * .75); return [cx + Math.cos(an) * r, cy + Math.sin(an) * r * .7]; });
      serpent(P.slice(Math.floor(absorb * 26)), 42 * (.35 + left * .65));
      const h = P[41]; dragonHead(h[0], h[1], h[0] < cx ? 1 : -1, 1.3 * left + .25);
    }
    const r = 16 + absorb * 34 + Math.sin(u / 2) * 4;
    for (let j = 3; j >= 1; j--) disc(cx, cy, r + j * 26, dca([214, 51, 42], [139, 79, 224], .15));
    disc(cx, cy, r, dca([255, 120, 90], [210, 173, 255], .55)); disc(cx, cy, r * .6, '#05020a');
  }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, 50); g.fillRect(0, 412, W, 38);
  const cap_ = u < 46 ? '' : u < 104 ? 'KHUẤT PHỤC' : DRG < .75 ? 'HẤP THỤ' : 'HẮC LONG';
  if (cap_) { g.textAlign = 'right'; g.font = '900 34px "Segoe UI",sans-serif'; g.fillStyle = '#000'; g.fillText(cap_, 772, 104); g.fillStyle = dca([255, 90, 70], [210, 173, 255], 1); g.fillText(cap_, 768, 100); g.textAlign = 'left'; }
}
function cutDraw() {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const t = cutTime(cut.t);
  if (t < 0) { fightDraw(cut.t - 34); DRG = null; g.restore(); return; }
  DRG = 1; // từ đây trở đi rồng đã là hắc long, kể cả khi người chưa đổi dạng
  const fill = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  if (t <= 34) { // 1. cận mặt, kính lóe
    fill('#06030a'); speed(400, 225, '#2a1d45', t, 260);
    const k = 7 + t * .035; g.drawImage(HEADS[1][0], 400 - 34 * k, 235 - 45 * k, HW * k, HH * k);
    if (t > 16) { const q = (t - 16) / 18, x = lerp(250, 640, q); g.globalAlpha = 1 - q * .6; line(x - 30, 300, x + 30, 160, 16, '#ffffff'); line(x - 90, 228, x + 90, 228, 3, '#ffffff'); g.globalAlpha = 1; }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, 66); g.fillRect(0, 384, W, 66);
  } else if (t <= 78) { // 2. áo nứt ra theo vết thương
    fill('#17070c'); speed(400, 240, '#4a1520', t, 250);
    const j = t > 58 ? (t % 2 ? 4 : -4) : 0; g.translate(j, 0);
    const P = figure(1.8, 456, {}, {}, t, 1);
    P.slice(0, 7).forEach((q, i) => { const u = clamp((t - 38 - i * 4) / 10, 0, 1); if (!u) return;
      for (let a = 0; a < 5; a++) { const an = a * 1.256 + i, l = 46 * u; pline([[q.x, q.y], [q.x + Math.cos(an) * l * .6, q.y + Math.sin(an + .5) * l * .6], [q.x + Math.cos(an) * l, q.y + Math.sin(an) * l]], 4, '#ff3b30'); }
      disc(q.x, q.y, 5 * u, '#ffd0c0'); });
  } else if (t <= 104) { // 3. áo bị xé toạc
    fill('#0a0512'); speed(400, 240, '#ffffff', t, 200 + (104 - t) * 3);
    figure(1.8, 456, { bare: 1 }, {}, t, 1);
    const u = (t - 78) / 26;
    for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 30 + ease(u) * (220 + i * 9 % 160), x = 400 + Math.cos(a) * r, y = 250 + Math.sin(a) * r * .7 + u * u * 90, s = 34 - i % 5 * 4, sp = a + t * .3 * (i % 2 ? 1 : -1);
      const P = [0, 2.2, 3.9].map((o, k) => [x + Math.cos(sp + o) * s * (k ? .8 : 1.3), y + Math.sin(sp + o) * s * (k ? .8 : 1.3)]); shapeP(g, P, i % 6 === 0 ? '#17101f' : i % 4 === 0 ? '#c6c4d4' : '#fbfaf7'); }
  } else if (t <= 168) { // 4. rồng chui ngược vào từng vết thương, mỗi vết mở thành lỗ xoáy
    fill('#2a1454'); for (let i = 0; i < 9; i++) { const r = ((i * 70 - t * 6) % 630 + 630) % 630; pline(Array.from({ length: 33 }, (_, k) => [400 + Math.cos(k / 32 * 6.283 + r / 90) * r, 240 + Math.sin(k / 32 * 6.283 + r / 90) * r * .62]), 4, '#241544'); }
    const n = Math.min(6, Math.floor((t - 108) / 9) + 1), open = {}; const order = ['mid', 'high', 'low'];
    for (let i = 0; i < Math.min(3, n); i++) open[order[i]] = 1;
    const P = figure(1.8, 456, { bare: 1 }, open, t, t > 140 ? 2 : 1);
    if (t < 166) { const target = P[Math.min(5, Math.max(0, Math.floor((t - 108) / 9)))], orbit = a => [400 + Math.cos(a) * 250, 220 + Math.sin(a) * 120 + Math.sin(a * 3) * 26], u = clamp(((t - 108) % 9) / 8, 0, 1);
      const body = Array.from({ length: 34 }, (_, i) => orbit(t * .2 - (33 - i) * .11)), head = body[33];
      for (let i = 1; i <= 10; i++) body.push([lerp(head[0], target.x, i / 10 * u), lerp(head[1], target.y, i / 10 * u) + Math.sin(i / 10 * 3.14) * 30 * u]);
      serpent(body.slice(Math.max(0, Math.floor((t - 140) * 1.3))), 30 * clamp((168 - t) / 30, .25, 1));
      const h = body[body.length - 1]; dragonHead(h[0], h[1], target.x > head[0] ? 1 : -1, 1.1 - u * .6);
      for (let i = 0; i < 3; i++) { const r = target.r * (1 + ((t * 3 + i * 12) % 36) / 9); pline(Array.from({ length: 17 }, (_, k) => [target.x + Math.cos(k / 16 * 6.283) * r, target.y + Math.sin(k / 16 * 6.283) * r]), 2, '#d2adff'); } }
  } else { // 5. long ảnh và tên dạng
    fill('#2a1150'); speed(400, 250, '#8b4fe0', t, 190);
    const q = ease(clamp((t - 168) / 16, 0, 1));
    const body = Array.from({ length: 40 }, (_, i) => { const a = i * .17 - 2.7 + Math.sin(t / 9) * .1; return [400 + Math.cos(a) * 290 * q, 270 + Math.sin(a) * 230 * q]; });
    serpent(body, 70); dragonHead(body[39][0], body[39][1], 1, 2.6 * q);
    figure(1.65, 444, {}, { mid: 1, high: 1, low: 1 }, t, 2);
    if (t > 178) { const x = lerp(-300, 26, ease(clamp((t - 178) / 10, 0, 1))); g.textAlign = 'left';
      g.fillStyle = '#c8342b'; g.fillRect(x - 26, 326, 390, 92); g.fillStyle = '#f4e6d8'; g.font = '900 38px "Segoe UI",sans-serif'; g.fillText('NHẬT MINH', x, 372, 350); g.font = '700 18px "Segoe UI",sans-serif'; g.fillText('NHẬP THỂ · FORM HƯ KHÔNG', x, 402); }
  }
  DRG = null; g.restore();
}

/* ---------- ultimate dạng 2: Vạn Long Quy Nhất ----------
   0 mở hư không · 70 mắt rồng mở · 120 rồng chui từ lỗ ra cắn · 290 hợp thể · 370 rồng chúa · 440 chốt hạ · 510 hư không vỡ */
const U_OPEN = 70, U_EYES = 120, U_SWARM = 290, U_MERGE = 370, U_ROAR = 440, U_BITE = 470, U_BOOM = 492, U_SHATTER = 530, U_END = 590;
function startVoid(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f;
  if (Math.abs(dm.x - a.x) < 330) { a.x = f > 0 ? 150 : W - 150; dm.x = a.x + 430 * f; }
  dm.face = -f; a.alt = dm.alt = 0; a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { t: 0, f, fx0: dm.x, spots: [], dragons: Array.from({ length: 28 }, (_, i) => ({ at: U_EYES + 2 + i * 5, hole: i % 6, bend: (i % 2 ? 1 : -1) * (i % 3 ? 70 + (i * 47) % 230 : 15 + (i * 13) % 55), s: .72 + (i % 3) * .24 })) };
  $('name').textContent = 'Vạn Long Quy Nhất';
}
function voidPose(t) {
  const s = Math.sin(t / 9);
  if (t < U_EYES) return { torso: -14, head: -16, aF: 100, fF: 150, aB: -100, fB: -140, n: 200, g: 1 };
  if (t < U_SWARM) return { torso: 14 + s * 3, head: -4, aF: 92, fF: 96, aB: -60, fB: -30, n: 92, g: 1 };
  if (t < U_ROAR) return { torso: -22, head: -22, aF: 140, fF: 175, aB: -130, fB: -165, n: 190, g: 1, y: -30 - s * 8 };
  if (t < U_SHATTER) return { torso: 32, head: -6, aF: 92, fF: 90, aB: -80, fB: -50, n: 90, g: 1 };
  return { torso: 7, n: 66, g: 0 };
}
function ultStep() {
  const u = ult, t = ++u.t, a = me, f = u.f;
  a.life++; a.pose = mix(a.pose, { ...IDLE, ...voidPose(t), al: 1 }, .16); a.pose.m = a.pose.n; a.tips = [];
  const hit = spec => { const hp = dm.hp; hurt(a, spec, 'ult'); return dm.hp < hp; };
  const chest = () => [dm.x, GY - 80 * SPRK - (dm.alt || 0)];
  if (t === 2) say('Mở.', 60);
  if (t === U_EYES - 16) { say('Ra đi.', 60); shake = 10; }
  if (t > U_EYES && t < U_SWARM) {
    const k = (t - U_EYES) / (U_SWARM - U_EYES);
    dm.alt = lerp(dm.alt, 40 + 130 * ease(k) + Math.sin(t / 4) * 22, .2); dm.x = clamp(lerp(dm.x, u.fx0 + Math.sin(t / 7) * 34, .2), 90, W - 90);
    if ((t - U_EYES - 30) % 20 === 0 && t > U_EYES + 28) { if (hit([8, 9999, 0, 0, 1])) { shake = 12; flash = Math.max(flash, 2); sparks(...chest(), '#d2adff', 14); } }
  }
  if (t >= U_SWARM && t < U_BOOM) { dm.alt = lerp(dm.alt, 150 + Math.sin(t / 11) * 14, .1); dm.x = clamp(lerp(dm.x, u.fx0, .08), 90, W - 90); }
  if (t === U_SWARM) say('Quy nhất.', 70);
  if (t === U_MERGE) { flash = 12; shake = 26; }
  if (t > U_MERGE && t < U_ROAR && t % 9 === 0) shake = 16;
  if (t === U_MERGE + 24) say('Nuốt trọn.', 70);
  if (t === U_BITE) { if (hit([45, 9999, 0, 0, 1])) shake = 30; flash = 8; }
  if (t === U_BOOM) { dm.alt = 0; flash = 22; shake = 46; hit([120, 9999, 14, 'launch', 1]); say(''); }
  if (dm.hurtT) dm.hurtT--;
  if (t % 3 === 0 && (t < U_BOOM || t > U_SHATTER)) dm.step();
  if (t > U_BOOM && t % 2) dm.step();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (flash) flash--; if (shake) shake--; if (dark) dark--; if (cam.t > 0) cam.t--; if (sayT && !--sayT) say('');
  if (t >= U_END) { ult = null; fx = []; a.pose = { ...a.pose, x: 0 }; a.play('idle'); $('name').textContent = ''; }
}
const bez = (p0, p1, p2, p3, q) => { const r = 1 - q; return [r * r * r * p0[0] + 3 * r * r * q * p1[0] + 3 * r * q * q * p2[0] + q * q * q * p3[0], r * r * r * p0[1] + 3 * r * r * q * p1[1] + 3 * r * q * q * p2[1] + q * q * q * p3[1]]; };
function holeSpots(a) { return SPOTS.slice(0, 6).map(s => [a.x + (s.x - SX) * a.face, GY - a.alt + s.y - SY]); }
function ultDraw() {
  const u = ult, t = u.t, a = me, f = u.f;
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  const cx = a.x + 8 * f, cy = GY - a.alt - 95 * SPRK;
  const fillAll = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  const ring_ = (x, y, r, w, c, sq = 1) => pline(Array.from({ length: 37 }, (_, k) => [x + Math.cos(k / 36 * 6.283) * r, y + Math.sin(k / 36 * 6.283) * r * sq]), w, c);
  g.drawImage(bgc2, 0, 0);
  // hư không nở ra từ lỗ trên ngực, rồi vỡ ở cuối
  const open = t < U_SHATTER ? ease(clamp((t - 8) / (U_OPEN - 8), 0, 1)) : 1, R0 = 12 + open * 1000;
  if (t < U_SHATTER) {
    disc(cx, cy, R0, '#000000');
    if (open < 1) for (const [w, c, d] of [[12, '#8b4fe0', 0], [4, '#d2adff', 10]]) ring_(cx, cy, R0 + d, w, c);
    for (let i = 0; i < 7; i++) { const r = ((i * 90 + t * 2.2) % 630); if (r < R0) { g.globalAlpha = .16 * (1 - r / 630); ring_(cx, cy, r, 4, '#8b4fe0', .7); g.globalAlpha = 1; } }
    for (let i = 0; i < 46; i++) { const an = i * 2.399, r = (i * 83 + t * (1 + i % 3)) % 560; if (r > R0) continue; g.fillStyle = i % 4 ? 'rgba(139,79,224,.55)' : 'rgba(210,173,255,.8)'; g.fillRect(cx + Math.cos(an) * r, cy + Math.sin(an) * r * .75, 3, 3); }
  }
  // mắt rồng mở trong bóng tối
  if (t > U_OPEN - 10 && t < U_SWARM + 30) for (let i = 0; i < 18; i++) {
    const born = U_OPEN - 10 + i * 4; if (t < born) continue;
    const x = 40 + (i * 193) % 730, y = 40 + (i * 127) % 300, o = Math.min(1, (t - born) / 8) * clamp((U_SWARM + 30 - t) / 30, 0, 1), s = 4 + i % 3 * 2;
    if ((t + i * 23) % 97 < 5) continue;
    disc(x + s * 1.6, y, s * 4, `rgba(255,43,61,${.1 * o})`);
    for (const dx of [0, s * 3.2]) { g.fillStyle = `rgba(255,43,61,${o})`; g.fillRect(Math.round(x + dx), Math.round(y), s * 2, Math.max(1, Math.round(s * o))); g.fillStyle = `rgba(255,241,168,${o})`; g.fillRect(Math.round(x + dx + s * .7), Math.round(y), Math.max(1, s / 2), Math.max(1, Math.round(s * o))); }
  }
  // rồng chúa sau lưng
  if (t >= U_MERGE && t < U_BITE - 6) {
    const k = ease(clamp((t - U_MERGE) / 34, 0, 1)), hx = a.x + 165 * f, hy = lerp(GY + 180, 210, k) + Math.sin(t / 10) * 9;
    const roar = ease(clamp((t - U_MERGE - 26) / 30, 0, 1));
    serpent(Array.from({ length: 46 }, (_, i) => { const q = i / 45, an = q * 7.5 + t / 26; return [lerp(a.x - 60 * f, hx - 40 * f, q) + Math.sin(an) * 230 * (1 - q) * k, lerp(GY + 80, hy, q) + Math.cos(an) * 80 * (1 - q)]; }), 96 * k);
    dragonClaw(a.x - 40 * f, lerp(GY + 260, GY - 75, k), f, .78 * k, t);
    dragonKing(hx, hy, f, 1.02 * k, t, .25 + roar * .75, -.1 - roar * .12);
    dragonClaw(hx + 120 * f, lerp(GY + 300, GY - 35, k), f, .95 * k, t + 20);
    if (t > U_MERGE + 30) for (let i = 0; i < 3; i++) { const r = ((t * 7 + i * 120) % 360); g.globalAlpha = 1 - r / 360; ring_(hx + 90 * f, hy + 30, r, 8, i % 2 ? '#d2adff' : '#8b4fe0', .75); g.globalAlpha = 1; }
  }
  // hai nhân vật
  dm.draw();
  const keep = a.holes; a.holes = { mid: 1, high: 1, low: 1, arm: keep.arm }; a.draw(); a.holes = keep;
  const spots = holeSpots(a);
  // lỗ trên người sáng rực khi mở cổng
  if (t > U_OPEN && t < U_MERGE) spots.forEach(([x, y], i) => { const p = 7 + Math.sin(t / 3 + i * 2) * 4; disc(x, y, p * 2.4, 'rgba(139,79,224,.25)'); disc(x, y, p * .7, 'rgba(210,173,255,.7)'); });
  const [vx, vy] = [dm.x, GY - 80 * SPRK - (dm.alt || 0)];
  // dòng hắc long đặc lấp khoảng giữa: phun từ lỗ ngực, dày dần lên trong lúc tấn công
  if (t > U_EYES + 6 && t < U_SWARM + 12) {
    const grow = ease(clamp((t - U_EYES - 6) / 40, 0, 1)), fade = clamp((U_SWARM + 12 - t) / 22, 0, 1), reach = ease(clamp((t - U_EYES - 6) / 30, 0, 1));
    const sx = cx, sy = cy, ex = lerp(sx, vx, reach), ey = lerp(sy, vy, reach), at_ = (q, off) => [lerp(sx, ex, q), lerp(sy, ey, q) - Math.sin(q * Math.PI) * 30 + off * (.25 + Math.sin(q * Math.PI))];
    g.globalAlpha = fade;
    for (const [w, c] of [[230, 'rgba(90,43,166,.20)'], [165, 'rgba(58,26,112,.55)'], [105, 'rgba(12,5,26,.85)']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20, [px, py] = at_(q, -w / 2 * grow); i ? g.lineTo(px, py) : g.moveTo(px, py); } for (let i = 20; i >= 0; i--) { const [px, py] = at_(i / 20, w / 2 * grow); g.lineTo(px, py); } g.fill(); }
    for (let j = 0; j < 7; j++) {
      const lane = (j - 3) * 27 * grow, P = Array.from({ length: 24 }, (_, i) => { const q = i / 23; return at_(q, lane + Math.sin(q * 9 - t / 3 + j * 1.9) * 30 * grow); });
      serpent(P, (j % 2 ? 26 : 36) * (.5 + grow * .5));
      if (j % 2 === 0) { const h = P[23], b = P[22]; dragonHead(h[0], h[1], h[0] >= b[0] ? 1 : -1, .85 + (j === 2 ? .25 : 0)); }
    }
    for (let i = 0; i < 34; i++) { const q = ((t * .03 + i * .031) % 1) * reach, [px, py] = at_(q, Math.sin(i * 2.7) * 120 * grow); g.fillStyle = i % 3 ? '#d2adff' : '#ffffff'; g.fillRect(px, py, 10 + i % 3 * 8, 3); }
    g.globalAlpha = 1;
  }
  // bầy rồng chui từ lỗ ra, lượn cong tới cắn
  for (const d of u.dragons) {
    const q = (t - d.at) / 58; if (q < 0 || q > 1.55 || t >= U_SWARM + 12) continue;
    const p0 = spots[d.hole] || [cx, cy], p3 = [vx + (vx - p0[0]) * .55, vy + d.bend * .25], p1 = [p0[0] + 120 * f, p0[1] + d.bend], p2 = [vx - 130 * f, vy + d.bend * .9];
    const P = []; for (let i = 0; i <= 22; i++) { const qq = q - (22 - i) * .024; if (qq >= 0 && qq <= 1) P.push(bez(p0, p1, p2, p3, qq)); }
    if (P.length < 2) continue;
    g.globalAlpha = q > 1.2 ? (1.55 - q) / .35 : 1; serpent(P, 30 * d.s);
    if (q <= 1) { const h = P[P.length - 1], b = P[P.length - 2]; dragonHead(h[0], h[1], h[0] >= b[0] ? 1 : -1, d.s); }
    g.globalAlpha = 1;
    if (q < .2) { disc(p0[0], p0[1], 26 * (1 - q * 5), 'rgba(210,173,255,.8)'); }
  }
  // hợp thể: rồng từ bốn phía xoáy về Nhật Minh, gom thành một khối
  if (t >= U_SWARM && t < U_MERGE + 8) {
    const k = clamp((t - U_SWARM) / (U_MERGE - U_SWARM), 0, 1);
    for (let i = 0; i < 10; i++) {
      const head = (an, r) => [cx + Math.cos(an) * r, cy + Math.sin(an) * r * .72], P = [];
      for (let j = 0; j <= 20; j++) { const kk = k - (20 - j) * .016; if (kk < 0) continue; P.push(head(i * .628 + kk * 6.5, 520 * (1 - kk) ** 1.4 + 14)); }
      if (P.length < 2) continue;
      serpent(P, 30); const h = P[P.length - 1]; if (k < .9) dragonHead(h[0], h[1], h[0] < cx ? 1 : -1, .8);
    }
    const r = 18 + k * 95 + Math.sin(t / 2) * 6 * k;
    for (let j = 4; j >= 1; j--) disc(cx, cy, r + j * 26, `rgba(139,79,224,${.13})`);
    disc(cx, cy, r, 'rgba(6,3,10,.82)');
    for (let arm = 0; arm < 5; arm++) pline(Array.from({ length: 16 }, (_, j) => { const b = arm * 1.257 + j * .3 - t / 3, rr = r * (.2 + j / 15); return [cx + Math.cos(b) * rr, cy + Math.sin(b) * rr * .8]; }), 4, arm % 2 ? '#d2adff' : '#8b4fe0');
  }
  // chốt hạ: rồng chúa lao xuyên qua đối thủ
  if (t >= U_BITE - 6 && t < U_SHATTER) {
    const k = clamp((t - (U_BITE - 6)) / (U_BOOM - U_BITE + 6), 0, 1), e_ = k * k * (3 - 2 * k);
    const p0 = [a.x + 120 * f, 110], p1 = [a.x + 330 * f, -40], p2 = [vx - 190 * f, GY - 260], p3 = [dm.x + 40 * f, GY - 30];
    if (t < U_BOOM + 6) {
      const P = []; for (let i = 0; i <= 40; i++) { const qq = e_ - (40 - i) * .022; P.push(bez(p0, p1, p2, p3, Math.max(0, qq))); }
      serpent(P, 140); const h = P[40], b_ = P[36];
      dragonKing(h[0], h[1], f, 1.2, t, 1, clamp(Math.atan2(h[1] - b_[1], (h[0] - b_[0]) * f || 1), -1.1, 1.1));
    }
    if (t >= U_BOOM) {
      const q = t - U_BOOM;
      for (const [w, c, s] of [[34, '#8b4fe0', 17], [18, '#d2adff', 24], [8, '#ffffff', 31]]) ring_(dm.x, GY - 40, q * s, Math.max(2, Math.round(w * (1 - q / 38))), c, .6);
      const w = 190 * clamp(1 - q / 34, 0, 1); if (w > 2) { for (const [kk, c] of [[1, 'rgba(90,43,166,.75)'], [.6, '#8b4fe0'], [.25, '#ffffff']]) { g.fillStyle = c; g.fillRect(dm.x - w * kk / 2, -60, w * kk, GY + 70); } }
      for (let i = 0; i < 26; i++) { const an = -3.05 + i * .118, r0 = q * 14 + i % 3 * 30; line(dm.x + Math.cos(an) * r0, GY - 20 + Math.sin(an) * r0, dm.x + Math.cos(an) * (r0 + 190), GY - 20 + Math.sin(an) * (r0 + 190), Math.max(1, 6 - q / 8), i % 3 ? '#d2adff' : '#ffffff'); }
    }
  }
  for (const q of fx) q.draw(q.t);
  // hư không vỡ như kính, lộ sân đấu
  if (t >= U_SHATTER) {
    const q = (t - U_SHATTER) / (U_END - U_SHATTER);
    for (let gy_ = 0; gy_ < 5; gy_++) for (let gx_ = 0; gx_ < 9; gx_++) for (let h = 0; h < 2; h++) {
      const id = (gy_ * 9 + gx_) * 2 + h, d = (id * 37 % 23) / 23 * .35, k = clamp((q - d) / .6, 0, 1); if (k >= 1) continue;
      const x = gx_ * 92 - 10, y = gy_ * 94 - 10, P = h ? [[92, 0], [92, 94], [0, 94]] : [[0, 0], [92, 0], [0, 94]], rot = k * k * (id % 2 ? 2.4 : -2.4), c_ = Math.cos(rot), s_ = Math.sin(rot);
      const Q = P.map(([px, py]) => { const ox = (px - 46) * (1 - k * .7), oy = (py - 47) * (1 - k * .7); return [x + 46 + ox * c_ - oy * s_, y + 47 + ox * s_ + oy * c_ + k * k * 520]; });
      g.beginPath(); Q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = `rgba(0,0,0,${.92 * (1 - k)})`; g.fill(); g.strokeStyle = `rgba(210,173,255,${.8 * (1 - k)})`; g.lineWidth = 2; g.stroke();
    }
  }
  // viền điện ảnh và tên chiêu
  const bar_ = 46 * ease(clamp(t / 30, 0, 1)) * clamp((U_END - t) / 30, 0, 1);
  g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar_); g.fillRect(-60, H - bar_, W + 120, bar_ + 60);
  if (t > U_MERGE + 20 && t < U_BITE - 6) {
    const x = lerp(-420, 30, ease(clamp((t - U_MERGE - 20) / 12, 0, 1)));
    g.textAlign = 'left'; g.fillStyle = 'rgba(139,79,224,.9)'; g.fillRect(x - 40, 326, 400, 62); g.fillStyle = '#ffffff'; g.font = '900 34px "Segoe UI",sans-serif'; g.fillText('VẠN LONG QUY NHẤT', x, 369, 350);
  }
  if (t === U_BOOM + 1 || t === U_BOOM + 2) { g.globalCompositeOperation = 'difference'; fillAll('#ffffff'); g.globalCompositeOperation = 'source-over'; }
  if (flash) fillAll(`rgba(245,235,255,${Math.min(.85, flash / 12)})`);
  g.restore();
}

/* ---------- sự kiện của chiêu ---------- */
function brush(a, a0, a1, r) { // nét mực giờ do Actor.ink() vẽ theo đúng đầu côn
  return;
  const x = a.x + a.pose.x * a.face, y = GY - 115 * SPRK - a.alt, f = a.face;
  add(14, t => { const n = 12, P = Array.from({ length: n + 1 }, (_, i) => { const q = lerp(a0, a1, i / n) * R, rr = r * (1 + t * .02); return [x + Math.cos(q) * rr * f, y + Math.sin(q) * rr]; });
    g.globalAlpha = 1 - t / 15; for (let i = 0; i < n; i++) pline([P[i], P[i + 1]], Math.max(2, Math.round(Math.sin((i + .5) / n * Math.PI) * 14 / 2) * 2), '#161020'); g.globalAlpha = 1; });
}
function sealMark(x, y) {
  add(34, t => { const s = t < 5 ? 46 - t * 4 : 28; g.globalAlpha = t > 24 ? (34 - t) / 10 : 1; box(x - s / 2, y - s / 2, s, s, '#c8342b', '#7d1d17'); g.fillStyle = '#f4e6d8'; const u = s / 14; for (const [a, b, c, d] of [[3, 3, 8, 2], [6, 3, 2, 8], [3, 6, 8, 2], [3, 10, 8, 2], [9, 8, 2, 2]]) g.fillRect(x - s / 2 + a * u, y - s / 2 + b * u, c * u, d * u); g.globalAlpha = 1; });
}
function dragonHead(x, y, f, s = 1) {
  if (s <= .05) return;
  const jaw = 7 + Math.sin(T / 3.5) * 5;
  const Q = ([px, py]) => [Math.round(x + px * f * s), Math.round(y + py * s)];
  const P = (pts, c, o) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...Q(q)) : g.moveTo(...Q(q))); g.closePath(); if (o) { g.strokeStyle = o; g.lineWidth = Math.max(2, 3.5 * s); g.lineJoin = 'miter'; g.stroke(); } g.fillStyle = c; g.fill(); };
  const L = (pts, w, c) => pline(pts.map(Q), Math.max(2, Math.round(w * s / 2) * 2), c);
  g.save(); g.globalAlpha *= .9;
  for (const [r, c] of [[72, dca([214, 51, 42], [139, 79, 224], .2)], [48, dca([255, 120, 90], [210, 173, 255], .24)]]) disc(...Q([8, -4]), r * s, c);
  g.restore();
  for (let i = 0; i < 5; i++) { const sway = Math.sin(T / 5 + i) * 7; P([[-22, -20 + i * 11], [-68 - i % 2 * 16, -34 + i * 17 + sway], [-24, -6 + i * 11]], i % 2 ? dc('#4c2b8f') : dc('#06030a'), dc('#9a5cf0')); } // bờm
  P([[-10, -24], [-48, -62], [-24, -54], [-30, -76], [2, -28]], '#d9d2e6', dc('#06030a'));                 // sừng
  P([[6, -27], [-12, -58], [20, -30]], '#a99cc0', dc('#06030a'));
  P([[-30, -20], [0, -32], [28, -26], [58, -12], [56, 0], [22, 2], [-6, 4], [-30, 14]], dc('#120b20'), dc('#9a5cf0')); // sọ và hàm trên
  P([[-28, -16], [0, -27], [26, -21], [8, -14], [-20, -6]], dc('#35205e'));
  P([[-4, 4], [24, 6], [52, 14 + jaw], [44, 26 + jaw], [6, 24 + jaw * .6], [-26, 20]], dc('#0b0614'), dc('#9a5cf0')); // hàm dưới
  P([[-2, 4], [44, 3], [42, 13 + jaw], [2, 14]], '#7d1326');
  for (const tx of [10, 23, 36, 48]) { P([[tx, 1], [tx + 7, 1], [tx + 3.5, tx > 40 ? 17 : 11]], '#fff8ec'); P([[tx - 2, 15 + jaw * .8], [tx + 5, 16 + jaw * .9], [tx + 1, 5 + jaw * .7]], '#e8dfd0'); }
  P([[0, -22], [20, -19], [14, -9], [2, -11]], '#ff2b3d'); P([[7, -19], [13, -18], [11, -12], [7, -13]], '#fff1a8');   // mắt
  L([[-4, -27], [24, -23]], 4, dc('#06030a')); L([[48, -10], [52, -8]], 4, dc('#9a5cf0'));
  const sw = Math.sin(T / 6) * 10;
  L([[50, -6], [78, -20 + sw], [96, -44 + sw], [88, -66]], 4, dc('#d2adff')); L([[46, 16 + jaw], [74, 36 - sw], [98, 34 - sw]], 4, dc('#9a5cf0')); // râu
}
// rồng chúa của ultimate: vương miện sừng, mắt cháy, lỗ hư không trên trán, hàm tụ năng lượng
function dragonKing(x, y, f, s, t, open = .5, tilt = 0) {
  if (s <= .05) return;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f * s, s); g.rotate(tilt);
  const P = (pts, c, o = '#05020a', lw = 3.5) => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); if (o) { g.strokeStyle = o; g.lineWidth = lw; g.lineJoin = 'miter'; g.stroke(); } g.fillStyle = c; g.fill(); };
  const C = (x_, y_, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x_, y_, Math.max(.5, r), 0, 6.284); g.fill(); };
  for (const [r, c] of [[230, 'rgba(90,43,166,.16)'], [170, 'rgba(139,79,224,.18)'], [120, 'rgba(210,173,255,.14)']]) C(30, 0, r + Math.sin(t / 6) * 10, c);
  // bờm lửa hai lớp
  for (const [k, c, o] of [[1.3, '#2c1757', '#9a5cf0'], [.9, '#5a2ba6', '#d2adff']]) for (let i = 0; i < 11; i++) {
    const an = 1.7 + i * .27, L = (130 + (i * 37) % 70 + Math.sin(t / 4 + i * 1.7) * 26) * k, bx = -35 + Math.cos(an) * 42, by = -5 + Math.sin(an) * 52, w = Math.sin(t / 5 + i) * 24;
    P([[bx + 26 * Math.sin(an), by - 26 * Math.cos(an)], [bx + Math.cos(an) * L * .55 + w * .4, by + Math.sin(an) * L * .55], [bx + Math.cos(an) * L + w, by + Math.sin(an) * L - 18], [bx - 26 * Math.sin(an), by + 26 * Math.cos(an)]], c, o, 2.5);
  }
  // cặp sừng lớn cong ngược, chóp vàng
  const horn = (dx, dy, k, c, hi) => {
    const Q = pts => pts.map(([px, py]) => [dx + px * k, dy + py * k]);
    P(Q([[-5, -55], [-55, -105], [-125, -150], [-210, -165], [-255, -140], [-200, -135], [-140, -110], [-90, -70], [-45, -30]]), c);
    P(Q([[-15, -58], [-65, -110], [-130, -148], [-195, -158], [-135, -132], [-80, -92]]), hi, null);
    P(Q([[-200, -164], [-255, -140], [-205, -137]]), '#ffc53d', '#7a4b00', 2.5);
    for (let i = 1; i < 5; i++) P(Q([[-40 - i * 36, -88 - i * 19], [-30 - i * 36, -84 - i * 19], [-58 - i * 33, -55 - i * 17]]), '#3a2a55', null);
  };
  horn(-10, -18, .82, '#8d7fa8', '#b9adcf');
  // hàm dưới xoay theo độ há
  g.save(); g.translate(-10, 22); g.rotate(open * .55);
  P([[-30, -8], [50, 0], [130, 6], [182, 12], [190, 34], [150, 56], [60, 62], [-10, 48], [-55, 24]], '#100820', '#9a5cf0');
  P([[-10, 20], [70, 30], [150, 34], [120, 48], [40, 48]], '#2c1757', null);
  P([[-6, -2], [176, 10], [160, 22], [10, 12]], '#6d0f22', null);
  for (const [tx, h] of [[170, 46], [140, 26], [110, 30], [80, 24], [50, 20]]) P([[tx - 13, 10], [tx + 11, 11], [tx, 10 - h]], '#fff8ec', '#3b2a33', 2);
  for (let i = 0; i < 4; i++) P([[20 + i * 38, 56], [46 + i * 38, 58], [6 + i * 38, 104 + Math.sin(t / 5 + i) * 10]], '#3a2066', '#9a5cf0', 2.5);
  g.restore();
  // trong miệng
  P([[-12, 6], [178, -6], [172, 26 + open * 55], [20, 40 + open * 30]], '#3d0713', null);
  // sọ và hàm trên
  P([[-80, -40], [-30, -82], [45, -78], [105, -52], [170, -38], [212, -12], [210, 10], [186, 22], [70, 12], [0, 20], [-70, 38]], '#130a24', '#9a5cf0', 4);
  P([[-68, -38], [-26, -72], [40, -68], [92, -46], [30, -40], [-30, -20]], '#35205e', null);
  P([[95, -40], [162, -30], [198, -10], [140, -12]], '#35205e', null);
  for (let i = 0; i < 5; i++) P([[-52 + i * 28, -4 + i % 2 * 8], [-32 + i * 28, -14 + i % 2 * 8], [-20 + i * 28, 2 + i % 2 * 6], [-40 + i * 28, 12 + i % 2 * 6]], '#4a2491', '#05020a', 2);
  for (const [tx, h] of [[194, 52], [160, 28], [128, 34], [96, 26], [64, 22]]) P([[tx - 14, 14], [tx + 12, 13], [tx, 14 + h]], '#fff8ec', '#3b2a33', 2);
  // sừng mũi và gai vương miện
  P([[158, -36], [205, -98], [188, -28]], '#d9d2e6');
  P([[196, -100], [205, -98], [199, -78], [188, -80]], '#ffc53d', null);
  for (const [bx, h, lean] of [[-18, 92, -40], [18, 118, -26], [55, 90, -10]]) { P([[bx - 17, -66], [bx + lean, -66 - h], [bx + 19, -70]], '#d9d2e6'); P([[bx + lean, -66 - h], [bx + lean * .7 - 8, -66 - h * .72], [bx + lean * .7 + 10, -66 - h * .72]], '#ffc53d', null); }
  horn(12, -6, 1, '#e4dcf0', '#ffffff');
  // cung mày và mắt cháy
  P([[6, -62], [110, -36], [96, -16], [16, -34]], '#05020a', null);
  for (let i = 3; i >= 1; i--) C(58, -28, 26 + i * 20, 'rgba(255,43,61,.14)');
  P([[22, -44], [96, -26], [84, -10], [34, -18]], '#ff2b3d', '#05020a', 3);
  P([[48, -34], [78, -26], [72, -16], [52, -20]], '#fff1a8', null);
  P([[61, -36], [67, -34], [64, -13], [58, -15]], '#3d0713', null);
  for (let i = 0; i < 3; i++) { const w = Math.sin(t / 3 + i * 2) * 16; P([[30, -38 + i * 8], [-50 - i * 34, -70 + w], [-120 - i * 46, -92 + w * 1.6], [-40 - i * 30, -42 + w], [28, -24 + i * 6]], `rgba(255,60,70,${.5 - i * .13})`, null); }
  // lỗ hư không trên trán
  C(-20, -52, 27, '#d2adff'); C(-20, -52, 23, '#000000');
  for (let i = 0; i < 16; i++) { const an = i * .5 - t / 4, r = 21 * (1 - i / 18); C(-20 + Math.cos(an) * r, -52 + Math.sin(an) * r, 3, i < 8 ? '#d2adff' : '#8b4fe0'); }
  // râu rồng
  for (const [sy, amp, c, lw] of [[-6, 34, '#d2adff', 6], [30 + open * 40, -30, '#9a5cf0', 5]]) {
    g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(190, sy);
    g.bezierCurveTo(275, sy - amp + Math.sin(t / 6) * 30, 300, sy + amp * 1.6, 385, sy + Math.sin(t / 5) * 55 - amp); g.stroke();
  }
  // khối năng lượng tụ trong miệng
  if (open > .45) {
    const k = (open - .45) / .55, ox = 225, oy = 34 + open * 22, r = 30 + 52 * k + Math.sin(t / 2) * 6;
    for (let i = 3; i >= 1; i--) C(ox, oy, r + i * 24, 'rgba(139,79,224,.2)');
    C(ox, oy, r, '#d2adff'); C(ox, oy, r * .78, '#05020a'); C(ox, oy, r * .3 + Math.sin(t / 3) * 5, '#ffffff');
    for (let i = 0; i < 12; i++) { const an = i * .524 + t / 9, r0 = r + 130 - (t * 6 + i * 29) % 130; g.strokeStyle = i % 2 ? '#d2adff' : '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(ox + Math.cos(an) * r0, oy + Math.sin(an) * r0); g.lineTo(ox + Math.cos(an) * (r0 + 38), oy + Math.sin(an) * (r0 + 38)); g.stroke(); }
  }
  g.restore();
}
function dragonClaw(x, y, f, s, t) { // chân trước của rồng chúa
  g.save(); g.translate(x, y); g.scale(f * s, s);
  const P = (pts, c, o) => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); if (o) { g.strokeStyle = o; g.lineWidth = 3.5; g.stroke(); } g.fillStyle = c; g.fill(); };
  P([[-150, -90], [-60, -60], [0, -34], [40, -10], [10, 30], [-50, 10], [-160, -30]], '#130a24', '#9a5cf0');
  P([[-130, -78], [-50, -50], [10, -20], [-40, -16], [-140, -52]], '#4a2491');
  const grip = Math.sin(t / 7) * 8;
  for (let i = 0; i < 4; i++) { const by = -30 + i * 24; P([[20, by], [92, by - 8 + grip], [128, by + 26 + grip], [84, by + 12 + grip], [24, by + 20]], '#1d1036', '#9a5cf0'); P([[110, by + 6 + grip], [178, by + 58 + grip], [112, by + 30 + grip]], '#ffc53d', '#7a4b00'); }
  g.restore();
}
function portalFx(x, y, r, life) {
  add(life, t => { const q = r * Math.min(1, t / 5, (life - t) / 5); if (q <= 1) return; disc(x, y, q + 3, '#43207e'); disc(x, y, q, '#050208'); for (let i = 0; i < 16; i++) { const a = i * .45 + t / 4, rr = q * (1 - i / 18); g.fillStyle = i < 8 ? '#c79bff' : '#8b4fe0'; g.fillRect(x + Math.cos(a) * rr - 2, y + Math.sin(a) * rr - 2, 4, 4); } });
}
// vùng trúng: người phải còn đứng trong khoảng w quanh x và thấp hơn h thì mới dính đòn
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
function fire(a, e) {
  const tg = dm, f = a.face, chest = () => [tg.x, GY - 110 * SPRK - (tg.alt || 0)];
  if (e.say) say(e.say); if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.lunge) a.x = clamp(a.x + e.lunge * f, 70, W - 70);
  if (e.brush) brush(a, ...e.brush);
  let got = 0;
  if (e.hit) { const hp = tg.hp; hurt(a, e.hit); got = tg.hp < hp; }
  if (e.seal && got) sealMark(...chest());
  if (e.streak) add(9, t => { for (let i = 0; i < 6; i++) pline([[a.x - f * (20 + i * 9 + t * 6), GY - 20 - i * 26], [a.x - f * (100 + i * 12), GY - 20 - i * 26]], 2, 'rgba(235,235,250,.75)'); });
  if (e.claw) { const x = a.x + 60 * f; add(20, t => { for (let i = 0; i < 3; i++) { const bx = x + i * 26 * f, h = 230 * ease(Math.min(1, (t + 3) / 9)); g.globalAlpha = t > 12 ? (20 - t) / 8 : 1; pline([[bx - 20 * f, GY], [bx + 14 * f, GY - h * .5], [bx - 8 * f, GY - h]], 12, '#161020'); pline([[bx - 12 * f, GY - 10], [bx + 14 * f, GY - h * .5]], 4, '#8b4fe0'); } g.globalAlpha = 1; }); }
  if (e.dragon) { // đầu rồng lao ra; dragon 2 = hai đợt của tuyệt kỹ
    const big = e.dragon === 2 ? 1.6 : 1, x0 = a.x + 30 * f, y = GY - 115 * SPRK; let done = 0;
    add(34, t => { const x = x0 + Math.min(t * 17, 420) * f; const P = Array.from({ length: 12 }, (_, i) => [lerp(x0, x, i / 11), y + Math.sin(i * .9 - t / 3) * 16]); g.globalAlpha = t > 26 ? (34 - t) / 8 : 1; pline(P, 16 * big, '#161020'); pline(P, 4, '#5b4a7a'); dragonHead(x, y, f, big); g.globalAlpha = 1; },
      t => { const x = x0 + Math.min(t * 17, 420) * f; if (!done && inBox(tg, x, 46 * big, 120)) { done = 1; hurt(a, e.dragon === 2 ? [90, 9999, 2, 0, 1] : [150, 9999, 8, 'down', 1]); shake = 14; sealMark(...chest()); } });
  }
  if (e.finale) { // tuyệt kỹ: cú nghiền cuối, thêm sát thương theo số lỗ
    const dmg = Math.min(250, 130 + 30 * Object.keys(a.holes).length), x0 = tg.x;
    add(34, t => { const [x, y] = chest(), o = t < 16 ? 110 - t * 6 : 12; dragonHead(x - o, y - o * .6, 1, 2); dragonHead(x + o, y + o * .6, -1, 2); },
      t => { if (t === 16) { flash = 10; shake = 28; if (inBox(tg, x0, 110, 260)) hurt(a, [dmg, 9999, 10, 'launch', 1]); crack(tg.x, true); debris(tg.x, GY - 8, 18); } });
  }
  if (e.portal) { // côn đâm vào lỗ, chui ra cạnh đối thủ
    let k = e.portal;
    if (!a.holes[k]) { say(`Chưa có lỗ ${HOLE_NAME[k]}, dùng lỗ ngực`, 50); k = 'mid'; }
    const x = clamp(tg.x + (k === 'mid' ? 70 * f : 0), 40, W - 40), y = k === 'high' ? GY - 215 * SPRK : k === 'low' ? GY - 8 : GY - 115 * SPRK;
    const to = () => [tg.x, GY - (k === 'high' ? 150 : k === 'low' ? 30 : 110) - (tg.alt || 0)];
    portalFx(x, y, 24, 24);
    const [tx, ty] = to(), x0 = tg.x;
    add(18, t => { const u = Math.sin(clamp(t / 14, 0, 1) * Math.PI), ex = lerp(x, tx, u), ey = lerp(y, ty, u); pline([[x, y], [ex, ey]], 8, '#3a262d'); pline([[ex, ey], [ex, ey]], 10, '#cfd3de'); },
      t => { if (t === 7) { if (inBox(tg, x0, 60, k === 'low' ? 40 : 200)) hurt(a, [90, 9999, 4, k === 'low' ? 'down' : 0, 1]); sparks(tx, ty, '#c79bff', 12); } });
  }
  if (e.tail) { // long vĩ từ lỗ bụng
    if (!a.holes.low) { say('Chưa có lỗ bụng', 50); return; }
    add(16, t => { const x = a.x + 10 * a.face, y = GY - 70 * SPRK, q = ease(Math.min(1, t / 6)); const P = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [x + u * 230 * q * a.face, y + Math.sin(u * 3 - t / 2) * 34 * u]; }); g.globalAlpha = t > 10 ? (16 - t) / 6 : 1; for (let i = 0; i < 11; i++) pline([P[i], P[i + 1]], 22 - i * 2 + 2, '#161020'); g.globalAlpha = 1; },
      t => { if (t === 5) { hurt(a, [130, 240, 8, 'down']); shake = 12; } });
  }
  if (e.charge) { // tụ khí: hạt bị hút về người trước khi ra chiêu lớn
    const c2 = a.form === 2 ? ['#8b4fe0', '#d2adff'] : ['#c8342b', '#161020'];
    add(e.charge + 6, t => { const x = a.x, y = GY - 95 * SPRK - a.alt, u = t / (e.charge + 6);
      for (let i = 0; i < 18; i++) { const an = i * 2.399, r = (150 - i % 4 * 18) * (1 - ease(u)); pline([[x + Math.cos(an) * r, y + Math.sin(an) * r * .8], [x + Math.cos(an) * (r + 22), y + Math.sin(an) * (r + 22) * .8]], i % 3 ? 2 : 4, c2[i % 2]); }
      disc(x, y, 4 + u * 12, 'rgba(255,255,255,.35)'); });
  }
  const land = spec => { const hp = tg.hp; hurt(a, spec); return tg.hp < hp; };
  const hold = (x, alt) => { if (tg.hp <= 0) return; tg.x = clamp(x, 70, W - 70); tg.alt = Math.max(0, alt); if (tg.an !== 'hit') tg.play('hit'); };
  const ringFx = (x, y, r, w, c, sq = 1) => pline(Array.from({ length: 29 }, (_, k) => [x + Math.cos(k / 28 * 6.283) * r, y + Math.sin(k / 28 * 6.283) * r * sq]), w, c);
  const chaku = (x, y, an, k = 1) => { // cây côn vẽ rời (khi ném hoặc khi hóa rồng)
    const u = [Math.cos(an) * 30 * k, Math.sin(an) * 30 * k], v = [Math.cos(an + 2.5) * 30 * k, Math.sin(an + 2.5) * 30 * k];
    for (const q of [u, v]) { pline([[x, y], [x + q[0], y + q[1]]], 8, '#140f1a'); pline([[x, y], [x + q[0], y + q[1]]], 4, '#4a2e3a'); pline([[x + q[0] * .86, y + q[1] * .86], [x + q[0], y + q[1]]], 6, '#d5d9e6'); }
    pline([[x, y], [x, y]], 6, '#d5d9e6');
  };

  if (e.boomerang) { // Phi Côn: bay ra cắt nhiều nhát, quay về kéo địch theo
    const x0 = a.x + 40 * f, y = GY - 88 * SPRK, D = clamp(Math.abs(tg.x - x0) + 70, 220, 430); let drag = 0;
    const at = t => { const u = t / 52; return [x0 + Math.sin(u * Math.PI) * D * f, y + Math.sin(u * 6.283) * 26]; };
    add(52, t => {
      const [x, yy] = at(t);
      for (let i = 8; i >= 1; i--) { const [px, py] = at(Math.max(0, t - i)); g.globalAlpha = .5 - i * .05; disc(px, py, 26 - i * 2, i % 2 ? '#161020' : '#8e1f1a'); }
      g.globalAlpha = 1; ringFx(x, yy, 40, 4, 'rgba(255,240,230,.55)'); chaku(x, yy, t * .9, 1.15);
      serpent(Array.from({ length: 12 }, (_, i) => at(Math.max(0, t - (11 - i) * 1.3))), 12);
    }, t => {
      const [x] = at(t);
      if (t % 7 === 3 && inBox(tg, x, 80)) { if (land([21, 9999, 0, 0, 1])) { sparks(tg.x, y, '#ff6a4d', 10); if (t > 26) drag = 1; } }
      if (drag && t > 26 && t < 50) hold(lerp(tg.x, x + 20 * f, .2), 18);
      if (drag && t === 50) { tg.alt = 0; land([34, 9999, 7, 'down', 1]); }
    });
  }
  if (e.ride) { // Thăng Long: cưỡi rồng xoắn lên trời, cuốn địch theo rồi ném xuống
    let got = 0; const x0 = a.x;
    add(72, t => {
      const top = 46, u = ease(clamp(t / top, 0, 1)), n = 30;
      const P = Array.from({ length: n }, (_, i) => { const q = u * i / (n - 1), an = q * 11 - t * .12; return [x0 + 60 * f + Math.sin(an) * (78 - q * 36), GY - q * 330]; });
      g.globalAlpha = t > 56 ? (72 - t) / 16 : 1; serpent(P, 34); const h = P[n - 1]; dragonHead(h[0], h[1], Math.cos(u * 11 - t * .12) >= 0 ? f : -f, 1.15); g.globalAlpha = 1;
    }, t => {
      if (!got && t >= 2 && t <= 18 && land([26, 190, 0, 0])) { got = t; shake = 12; }
      if (got && t > got && t < 48) hold(a.x + 60 * f + Math.sin(t * .42) * 58, Math.min(250, (t - got) * 7));
      if (got && t >= 48 && t < 56) hold(a.x + 120 * f, 250 - (t - 47) * 31);
      if (got && t === 56) { tg.alt = 0; land([82, 9999, 10, 'down', 1]); shake = 26; flash = 6; crack(tg.x, true); debris(tg.x, GY - 8, 20); }
    });
  }
  if (e.whip) { // Long Tiên: côn hóa roi rồng, quấn cổ chân, quật qua đầu hai lần
    let got = 0; const side = f;
    add(86, t => {
      const hx = a.x + 30 * a.face, hy = GY - 100 * SPRK;
      let ex, ey;
      if (got) { ex = tg.x; ey = GY - 50 * SPRK - tg.alt; } else { if (t > 18) return; const u = ease(clamp(t / 10, 0, 1)); ex = hx + 380 * u * side; ey = hy; }
      const sag = got ? 30 : 16, P = Array.from({ length: 20 }, (_, i) => { const q = i / 19; return [lerp(hx, ex, q), lerp(hy, ey, q) + Math.sin(q * Math.PI) * sag + Math.sin(i * .8 - t / 2) * 9]; });
      g.globalAlpha = t > 78 ? (86 - t) / 8 : 1; serpent(P, 15); dragonHead(ex, ey, ex >= hx ? 1 : -1, .6); chaku(hx, hy, t * .5, .8); g.globalAlpha = 1;
    }, t => {
      if (!got && t >= 2 && t <= 12 && land([18, 40 + t * 34, 0, 0])) { got = t; shake = 10; }
      if (!got) return;
      const s0 = 16, s1 = 42, s2 = 72, arc = (from, to, q, h) => hold(lerp(from, to, q), Math.sin(q * Math.PI) * h);
      const B = a.x - 190 * side, F = a.x + 190 * side;
      if (t < s0) hold(a.x + 190 * side, 0);
      else if (t < s1) arc(F, B, ease((t - s0) / (s1 - s0)), 260);
      else if (t === s1) { tg.alt = 0; land([52, 9999, 0, 0, 1]); shake = 22; flash = 4; crack(tg.x, true); debris(tg.x, GY - 8, 14); dust(tg.x, GY, 16, 0, 11); }
      else if (t < s2) arc(B, F, ease((t - s1) / (s2 - s1)), 290);
      else if (t === s2) { tg.alt = 0; land([76, 9999, 9, 'down', 1]); shake = 30; flash = 8; crack(tg.x, true); debris(tg.x, GY - 8, 24); dust(tg.x, GY, 22, 0, 13); sealMark(tg.x, GY - 70 * SPRK); }
    });
  }
  if (e.iai) add(e.iai, t => { // băng cận cảnh: mắt nheo, kính loé, rồng đỏ lướt qua
    const n = e.iai, x = t < 9 ? lerp(-W, 0, ease(t / 9)) : t > n - 9 ? lerp(0, W, ease((t - n + 9) / 9)) : 0, y0 = 72, h = 104;
    g.save(); g.translate(x, 0);
    g.beginPath(); g.moveTo(0, y0 + 16); g.lineTo(W, y0); g.lineTo(W, y0 + h); g.lineTo(0, y0 + h + 16); g.closePath();
    g.fillStyle = '#0a0203'; g.fill(); g.clip();
    for (let i = 0; i < 16; i++) { const yy = y0 + (i * 29) % (h + 16), xx = W - (t * (22 + i % 4 * 9) + i * 97) % (W + 260); g.fillStyle = i % 3 ? 'rgba(214,51,42,.45)' : 'rgba(255,246,230,.55)'; g.fillRect(xx, yy, 120 + i % 3 * 70, 3); }
    g.imageSmoothingEnabled = false; const k = 4.4; g.drawImage(HEADS[1][0], 90 + t * .5, y0 + h / 2 + 8 - 47 * k, HW * k, HH * k);
    const hx = lerp(470, 640, t / n);
    serpent(Array.from({ length: 22 }, (_, i) => [hx - (21 - i) * 24, y0 + h / 2 + 8 + Math.sin(i * .6 - t / 3) * 24]), 30); dragonHead(hx + 8, y0 + h / 2 + 4, 1, 1);
    if (t > 22 && t < 36) { const q = (t - 22) / 14, gx = lerp(140, 400, q); g.globalAlpha = Math.sin(q * Math.PI); line(gx - 24, y0 + h + 10, gx + 24, y0, 16, '#ffffff'); line(gx - 110, y0 + h / 2, gx + 110, y0 + h / 2, 3, '#ffffff'); g.globalAlpha = 1; }
    g.restore();
    if (t > 14 && t < n - 6) { g.textAlign = 'right'; g.font = '900 26px "Segoe UI",sans-serif'; g.fillStyle = '#000'; g.fillText('NHẤT THIỂM', 782 + x, 210); g.fillStyle = '#ff5a3d'; g.fillText('NHẤT THIỂM', 779 + x, 207); g.textAlign = 'left'; }
  });
  if (e.flicker) { // Nhất Thiểm Cửu Long: biến mất, chín đường chém xuyên qua địch, rồi tất cả nổ cùng lúc
    const cuts = [], cx = () => tg.x, cy = () => GY - 80 * SPRK - (tg.alt || 0);
    for (let i = 0; i < 9; i++) cuts.push({ at: 6 + i * 7, an: -1.35 + (i * 2.39) % 2.7, d: i % 2 ? 1 : -1 });
    add(122, t => {
      for (const c of cuts) {
        const q = t - c.at; if (q < 0 || t > 100) continue;
        if (c.x === undefined) { c.x = cx(); c.y = cy(); }
        const L = 330, dx = Math.cos(c.an) * c.d, dy = Math.sin(c.an) * .62, u = ease(Math.min(1, q / 5));
        const p0 = [c.x - dx * L, c.y - dy * L], p1 = [c.x - dx * L + 2 * L * dx * u, c.y - dy * L + 2 * L * dy * u];
        if (q < 9) { serpent(Array.from({ length: 14 }, (_, i) => [lerp(p0[0], p1[0], i / 13), lerp(p0[1], p1[1], i / 13)]), 22); dragonHead(p1[0], p1[1], c.d, .7); }
        pline([p0, p1], 2, q < 9 ? '#ffffff' : 'rgba(255,90,70,.75)');
      }
      if (t >= 100) { const q = t - 100; for (const c of cuts) if (c.x !== undefined) { const L = 380, dx = Math.cos(c.an) * c.d, dy = Math.sin(c.an) * .62, w = Math.max(2, 22 - q);
        pline([[c.x - dx * L, c.y - dy * L], [c.x + dx * L, c.y + dy * L]], w + 8, '#d6332a'); pline([[c.x - dx * L, c.y - dy * L], [c.x + dx * L, c.y + dy * L]], w, '#ffffff'); } }
    }, t => {
      for (const c of cuts) if (c.at === t) c.hx = tg.x;
      if (cuts.some(c => c.at + 3 === t && inBox(tg, c.hx, 110, 220)) && land([10, 9999, 0, 0, 1])) { shake = 7; }
      if (t > 8 && t < 96 && tg.hp > 0 && tg.an === 'hit') tg.alt = Math.min(70, tg.alt + 3);
      if (t === 76) { a.x = clamp(tg.x + 150 * f, 80, W - 80); a.face = tg.x > a.x ? 1 : -1; }
      if (t === 100) { tg.alt = 0; flash = 14; shake = 34; if (cuts.some(c => inBox(tg, c.hx, 140, 260))) land([98, 9999, 12, 'launch', 1]); crack(tg.x, true); debris(tg.x, GY - 8, 26); sealMark(tg.x, GY - 90 * SPRK); }
    });
  }
  if (e.paint) { // Điểm Nhãn: vẽ rồng bằng mực giữa không trung, điểm mắt thì rồng sống dậy tự săn địch
    const ox = a.x + 70 * f, oy = GY - 250, shape_ = Array.from({ length: 34 }, (_, i) => [ox + Math.sin(i * .42) * 92, oy + Math.cos(i * .31) * 58 + i * 1.2]);
    const body = []; let hx = 0, hy = 0, bites = 0, rest = 0;
    add(340, t => {
      if (t < 48) { const n = Math.max(2, Math.floor(shape_.length * t / 42)), P = shape_.slice(0, n);
        for (let i = 0; i + 1 < P.length; i++) pline([P[i], P[i + 1]], 6 + Math.round(Math.sin(i) * 2) * 2, '#0d0912');
        const tip = P[P.length - 1]; chaku(tip[0], tip[1], t * .7, .75);
        if (t > 42) { disc(tip[0], tip[1], (t - 40) * 5, 'rgba(255,43,61,.35)'); disc(tip[0], tip[1], 7, '#ff2b3d'); }
        return; }
      if (!body.length) return;
      g.globalAlpha = t > 312 ? (340 - t) / 28 : 1; serpent(body, 26); dragonHead(hx, hy, tg.x >= hx ? 1 : -1, .95); g.globalAlpha = 1;
    }, t => {
      if (t === 48) { const p = shape_[shape_.length - 1]; hx = p[0]; hy = p[1]; body.push(...shape_.slice(-24)); }
      if (t < 48) return;
      const ty = GY - 80 * SPRK - (tg.alt || 0);
      if (rest > 0) { rest--; const an = t / 13; hx = lerp(hx, tg.x + Math.cos(an) * 230, .06); hy = lerp(hy, 150 + Math.sin(an * 1.4) * 70, .06); }
      else { const d = Math.hypot(tg.x - hx, ty - hy) || 1, v = 9.5; hx += (tg.x - hx) / d * v; hy += (ty - hy) / d * v + Math.sin(t / 4) * 2;
        if (d < 34 && tg.hp > 0 && t < 310) { bites++; rest = 66; if (land([46, 9999, 7, bites >= 3 ? 'launch' : 0, 1])) { sparks(tg.x, ty, '#ff6a4d', 16); shake = 16; } } }
      body.push([hx, hy]); while (body.length > 26) body.shift();
    });
  }
  if (e.pincer) { // Song Long Giáp Kích: hai thanh côn hóa hai rồng, ập vào từ hai phía
    let n = 0, lx = tg.x;
    add(58, t => {
      for (const d of [-1, 1]) {
        const u = t < 14 ? ease(t / 14) : 1, v = ease(clamp((t - 22) / 14, 0, 1));
        const sx = lerp(a.x, tg.x + d * 300, u), sy = lerp(GY - 110 * SPRK, GY - 210, u), x = lerp(sx, tg.x + d * 34, v), y = lerp(sy, GY - 82 * SPRK - (tg.alt || 0), v);
        g.globalAlpha = t > 46 ? (58 - t) / 12 : 1;
        serpent(Array.from({ length: 18 }, (_, i) => { const q = i / 17; return [x + d * (1 - q) * 240, y + Math.sin(i * .7 - t / 3) * 20 * (1 - q)]; }), 24);
        dragonHead(x, y, -d, .95); if (t < 22) chaku(x, y - 70, t * .8 * d, .7); g.globalAlpha = 1;
      }
      if (t > 36 && t < 52) for (const [w, c] of [[14, '#06030a'], [6, '#8b4fe0'], [2, '#ffffff']]) ringFx(tg.x, GY - 82 * SPRK, (t - 35) * 16, w, c, .8);
    }, t => {
      if (t > 24 && t < 36 && tg.hp > 0 && n) hold(tg.x, 22);
      if (t === 22) lx = tg.x;
      if (t === 26) n = inBox(tg, lx, 80) && land([24, 9999, 0, 0, 1]) ? 1 : 0;
      if (t === 36) { tg.alt = 0; flash = 8; shake = 28; if (inBox(tg, lx, 110)) land([96, 9999, 11, 'launch', 1]); }
    });
  }
  if (e.swallow) { // Thôn Thiên: rồng trồi lên nuốt chửng địch, chở qua sân rồi nhổ vào tường
    let got = 0, x0 = tg.x; const wall = tg.x < 400 ? W - 110 : 110;
    add(104, t => {
      if (t < 18) { g.fillStyle = `rgba(139,79,224,${.3 + (t % 6 < 3 ? .25 : 0)})`; g.beginPath(); g.ellipse(x0, GY, 90, 15, 0, 0, 6.284); g.fill(); return; }
      if (!got) { if (t < 46) { const q = Math.sin((t - 18) / 28 * Math.PI), y = GY + 70 - q * 260; serpent(Array.from({ length: 16 }, (_, i) => [x0 + Math.sin(i * .6) * 16, y + (15 - i) * 22]), 46); dragonHead(x0, y, 1, 1.6); } return; }
      if (t > 96) return;
      const x = tg.x, y = GY - 80 * SPRK - tg.alt, d = wall > x0 ? 1 : -1;
      g.globalAlpha = t > 84 ? (96 - t) / 12 : 1;
      serpent(Array.from({ length: 26 }, (_, i) => [x - d * (25 - i) * 20, y + Math.sin(i * .6 - t / 3) * 26 + 20]), 48); dragonHead(x + d * 36, y, d, 1.75); g.globalAlpha = 1;
    }, t => {
      if (t < 18) { x0 = lerp(x0, tg.x, .08); return; }
      if (t === 28 && inBox(tg, x0, 105) && land([22, 9999, 0, 0, 1])) { got = 1; shake = 18; }
      if (got && t > 28 && t < 82) { const q = ease((t - 28) / 54); hold(lerp(x0, wall, q), 60 + Math.sin(q * Math.PI) * 150); }
      if (got && t === 82) { tg.alt = 0; flash = 9; shake = 32; land([98, 9999, 6, 'down', 1]); crack(tg.x, true); debris(tg.x, GY - 8, 28); dust(tg.x, GY, 22, 0, 13); }
    });
  }
  if (e.counter) { a.counter = e.counter; add(e.counter, t => { if (!a.counter) return; const x = a.x, y = GY - 85 * SPRK; serpent(Array.from({ length: 26 }, (_, i) => { const an = i * .28 + t / 7; return [x + Math.cos(an) * 74, y + Math.sin(an) * 30 + i * 2 - 26]; }), 14); const an = 25 * .28 + t / 7; dragonHead(x + Math.cos(an) * 74, y + Math.sin(an) * 30 + 24, Math.cos(an + 1.57) >= 0 ? 1 : -1, .55); }); }
  if (e.riposte) { const from = a.x, side = tg.x > a.x ? 1 : -1; a.x = clamp(tg.x + side * 120, 80, W - 80); if (Math.abs(a.x - tg.x) < 60) a.x = clamp(tg.x - side * 120, 80, W - 80); a.face = tg.x > a.x ? 1 : -1; portalFx(from, GY - 90 * SPRK, 44, 20); portalFx(a.x, GY - 90 * SPRK, 44, 20); say('Trả lại cho ngươi.', 70); dark = 40; }
  if (e.torrent) { // Vạn Long Triều, phần 1: bầy rồng phun ra từ các lỗ trên người, cuốn ngang sân
    const d = f, lanes = Array.from({ length: 14 }, (_, i) => ({ at: i * 5, y: 110 + (i * 67) % 270, s: .65 + (i % 3) * .28, p: i * 1.7 }));
    add(100, t => {
      for (const L of lanes) { const q = t - L.at; if (q < 0 || q > 44) continue;
        const x = a.x + q * 24 * d, y = lerp(GY - 90 * SPRK, L.y, ease(Math.min(1, q / 14))) + Math.sin(q / 3 + L.p) * 26;
        serpent(Array.from({ length: 16 }, (_, i) => { const qq = Math.max(0, q - (15 - i) * .9); return [a.x + qq * 24 * d, lerp(GY - 90 * SPRK, L.y, ease(Math.min(1, qq / 14))) + Math.sin(qq / 3 + L.p) * 26]; }), 24 * L.s); dragonHead(x, y, d, L.s); }
      portalFx.t = 0; disc(a.x + 16 * d, GY - 90 * SPRK, 26 + Math.sin(t / 3) * 6, 'rgba(139,79,224,.45)');
    }, t => {
      if (t > 14 && t < 88 && t % 12 === 0 && (tg.x - a.x) * d > -30 && land([15, 9999, 0, 0, 1])) { shake = 10; sparks(tg.x, GY - 80 * SPRK, '#d2adff', 10); }
      if (t > 14 && t < 92 && tg.hp > 0 && tg.an === 'hit') tg.x = clamp(tg.x + 1.6 * d, 90, W - 90);
    });
  }
  if (e.skyfall) { // Vạn Long Triều, phần 2: rồng chúa cuốn địch lên trời rồi cắm xuống
    let got = 0, x0 = tg.x;
    add(78, t => {
      if (!got) return;
      const x = tg.x, y = GY - 70 * SPRK - tg.alt, down = t > 42;
      if (t < 62) { serpent(Array.from({ length: 30 }, (_, i) => { const q = i / 29; return down ? [x + Math.sin(i * .5) * 30, y - 60 - (29 - i) * 24] : [x + Math.sin(i * .7 + t / 4) * 90 * (1 - q * .5), lerp(GY + 40, y, q)]; }), 58); dragonHead(x, y - (down ? -10 : 50), f, 2.2); }
      if (t >= 52) { const q = t - 52; for (const [w, c] of [[18, '#06030a'], [8, '#8b4fe0'], [3, '#ffffff']]) ringFx(tg.x, GY - 10, q * 19, w, c, .3); }
    }, t => {
      if (t === 6 && inBox(tg, x0, 110) && land([20, 9999, 0, 0, 1])) { got = 1; x0 = tg.x; shake = 16; }
      if (got && t > 6 && t <= 42) hold(lerp(x0, 400, ease((t - 6) / 36)), ease((t - 6) / 36) * 250);
      if (got && t > 42 && t < 52) hold(400, 250 * (1 - ((t - 42) / 10) ** 2));
      if (got && t === 52) { tg.alt = 0; flash = 16; shake = 40; land([Math.min(120, 80 + 10 * Object.keys(a.holes).length), 9999, 12, 'launch', 1]); crack(tg.x, true); debris(tg.x, GY - 8, 34); dust(tg.x, GY, 28, 0, 15); sealMark(tg.x, GY - 90 * SPRK); }
    });
  }
  if (e.voidult) startVoid(a);
  if (e.phase) { a.phase = e.phase; a.phaseCd = 260; portalFx(a.x, GY - 132 * SPRK, 16, 14); }
  if (e.suck) { // hút đối thủ vào xoáy rồi nhả ra sau lưng
    const x0 = tg.x, y0 = GY - 110 * SPRK; let got = 0;
    add(30, t => { const u = clamp(t / 14, 0, 1), hx = a.x + 20 * a.face, hy = GY - 130 * SPRK; if (t > 15 && !got) return;
      for (let arm = 0; arm < 4; arm++) pline(Array.from({ length: 16 }, (_, i) => { const q = i / 15, ang = arm * 1.571 + q * 5 - t * .5, r = (1 - q) * 80 * (1 - u * .5); return [lerp(x0, hx, q * u) + Math.cos(ang) * r, lerp(y0, hy, q * u) + Math.sin(ang) * r]; }), arm % 2 ? 4 : 2, arm % 2 ? '#8b4fe0' : '#06030a'); },
      t => { if (t === 14) { const hp = tg.hp; hurt(a, [35, 270, 0, 'launch', 1]); got = tg.hp < hp; if (got) { tg.x = clamp(a.x - 100 * a.face, 80, W - 80); portalFx(tg.x, GY - 120 * SPRK, 40, 18); shake = 12; flash = 3; } } });
  }
  if (e.warp) { // bước hư không: ra sau lưng đối thủ, hoặc lùi nếu đang giữ phím lùi
    const from = a.x, held = (key.D ? 1 : 0) - (key.A ? 1 : 0), side = tg.x > a.x ? 1 : -1;
    a.x = clamp(held && held !== side ? a.x + held * 200 : tg.x + side * 90, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; a.cd = 40;
    portalFx(from, GY - 110 * SPRK, 34, 18); portalFx(a.x, GY - 110 * SPRK, 34, 18);
  }
}

/* ---------- ra đòn ---------- */
const SP = ['u', 'wu', 'su'];
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || me.hp <= 350 ? transform() : undefined;
  // Đảo Cổng: bấm lại trong lúc lấy đà để huỷ đòn (cần lỗ bắp tay)
  if (me.form === 2 && SP.includes(n) && me.an === n && me.i === 0 && me.holes.arm) { portalFx(dm.x, GY - 115 * SPRK, 18, 14); me.play('idle'); return; }
  if (n === 'j') {
    me.phase = 0;
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < 3) buf = 'j' + (+m[1] + 1); return; }
    if (free) { aim(); go('j1'); } return;
  }
  const cancel = /^j\d$|^sj$/.test(me.an) && me.landed && (SP.includes(n) || n === 'i' || n === 'dash');
  if (!free && !cancel) return;
  if (n === 'dash' && me.form === 2 && me.cd > 0) return;
  if (me.form === 2 && n === 'i') {
    if (me.phase > 0) { me.phase = 0; aim(); return go('hut'); }
    if (me.phaseCd > 0) return say('Hư Hóa đang hồi', 40);
  }
  const cost = me.form === 1 ? (n === 'i' || n === 'wi' ? 100 : 0) : (n === 'si' ? 300 : n === 'i' ? 100 : 0);
  if (me.en < cost) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= cost;
  if (n !== 'dash') me.phase = 0; // muốn đánh trúng thì phải hiện hình
  if (free) { if (n !== 'dash') aim(); else { const d = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (d && me.form === 1) me.face = d; } } else { settle(); aim(); }
  go(n);
}

/* ---------- sân ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, 'long1'); STYLE.stage(bgc2, 'long2'); } // sân chung: shared/style.js
function buttons() { }
function panel() { }
function hud() { }
IMG.decode().then(() => { });
