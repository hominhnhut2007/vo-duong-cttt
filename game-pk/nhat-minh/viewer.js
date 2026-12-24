// Nhân vật, hiệu ứng và chuyển dạng của Nhật Minh. Sân đấu (dau/arena.js) gọi các hàm ở đây.
const FREE = ['idle', 'run', 'guard'];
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
    const before = this.pose, seen = this.show; this.advance(); this.swing(before); this.show = this.form === 2 ? noi(this.pose, this.life) : null; bongStep(this, seen || this.show); // show: dáng đem đi vẽ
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
        else { this.x = clamp(this.x + this.pose.x * (this.form === 2 ? SPRK : 1) * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.advance();
      }
      this.from = this.pose; const ev = a.k[this.i][2]; if (ev && !ev.at) fire(this, ev);
    }
    const k = a.k[this.i], at = k[2] && k[2].at; this.ft++; // at: vung tới nơi ở khung thứ mấy thì đòn mới chạm
    const e = k[2] || {}, strike = e.hit || e.rake || e.claw || e.boomerang || e.whip; // đòn bung nhanh, lấy đà và thu về thì êm
    this.pose = STYLE.tween(mix, this.from, { ...(this.form === 2 ? IDLE2 : IDLE), ...k[1] }, this.ft, at || k[0], strike ? { hit: 1 } : null); if (at && this.ft === at) fire(this, k[2]); // đường đi giữa hai dáng: shared/style.js
  }
  // thanh côn sau văng theo: đứng yên thì rũ xuống, quay nhanh thì duỗi thẳng theo thanh trước
  swing(before) {
    let p = this.pose; if (p.sw) p = this.pose = { ...p, n: before.n + 24 };
    const speed = Math.abs(p.n - before.n), ext = clamp(Math.max((speed - 2) / 14, p.g), 0, 1);
    const target = mid360(4 + Math.sin(this.life / 16) * 7, p.n, ext);
    this.mv = (this.mv + wrap(target - this.m) * (.2 + ext * .25)) * (.68 - ext * .14); this.m += this.mv;
    this.pose = { ...p, m: this.m, ch: this.rope(p) };
    // vệt mực: lấy 4 mẫu giữa hai khung cho đường cong liền
    const fast = this.form === 1 && speed > 9 && !(this.pose.ua > .5) && !['hit', 'launch', 'down', 'lose'].includes(this.an);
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
    const busy = !FREE.includes(this.an) && !['hit', 'launch', 'down', 'lose'].includes(this.an), two = this.form === 2; if (two) { this.vong = lerp(this.vong || 0, ['down', 'launch', 'lose'].includes(this.an) || this.pose.al < .5 ? 0 : clamp(1 - this.alt / 60, 0, 1), .12); vongDat(this, this.vong, GY - 1); if (!['down', 'launch', 'lose'].includes(this.an) && this.pose.al > .5) manhVo(this.x, GY - this.alt - 4, this.life); return; }
    if (!two && !busy && this.ap < 100 || ['down', 'launch', 'lose'].includes(this.an)) return;
    const C = two ? ['#06030a', '#5a2ba6', '#d2adff'] : ['#161020', '#8e1f1a', '#ff6a4d'], n = two || busy ? 16 : 9, t = this.life;
    for (let i = 0; i < n; i++) { const u = ((t * (1.6 + i % 3 * .5) + i * 29) % 110) / 110, x = this.x + this.pose.x * this.face + Math.sin(i * 2.4 + t / 17) * (42 - u * 26), y = GY - this.alt - 6 - u * 150, s = Math.round((1 - u) * (two ? (i % 3 ? 3 : 4) : i % 3 ? 7 : 11) / 2) * 2;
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
    if (alpha === undefined && !tint) { this.aura(); this.ink(); if (this.form === 2) rakeDraw(this); }
    const st = this.still(), ph = st && this._mo ? this._mo.ph : 0, w = v => Math.sin(v) > .25 ? 1 : 0; // nhịp thở: thân, đầu, côn nhích 1 điểm ảnh, lệch pha nhau
    const two = this.form === 2, pz = two ? this.show || noi(this.pose, this.life) : this.pose, L_ = this.bong && this.bong.B; if (two) this.lag = [lerp((this.lag || [0])[0], L_ ? clamp(this.vX || 0, -9, 9) : 0, .2), lerp((this.lag || [0, 0])[1], clamp(this.vY || 0, -8, 8), .2)];
    const s = two ? vuaBody(pz, tint, this.life, { lag: this.lag, cao: this.alt, tay: this.bong }) : pixelBody(st ? { ...IDLE, x: this.pose.x } : this.pose, this.form, tint, this.holes, this.life, { eat: this.form === 2 && this.bong ? { F: this.bong.F.eat, B: this.bong.B.eat } : null, unarmed: this.form === 2 || this.pose.ua > .5, still: st, bob: w(ph), nod: w(ph - .7), sway: Math.round(Math.sin(ph * .8 - 1) * .9) });
    const px = Math.round(this.x + jx), py = Math.round(GY - this.alt);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(px, py); octx.scale(this.face, 1); const cl = this.form === 2 && this.bong, bc = cl && drawClaw(1, pz, 'B', cl.B, this.life);
    octx.drawImage(s, -SX, -SY); if (!tint && this.form === 2) { octx.restore(); rim(s, px, py, this.face, '#7a3fe0'); octx.save(); octx.translate(px, py); octx.scale(this.face, 1); } if (bc) octx.drawImage(bc, -SX, -SY); // bóng trùm lên cả cẳng tay nên vẽ sau người
    if (cl) { const fc = drawClaw(0, pz, 'F', cl.F, this.life); if (fc) octx.drawImage(fc, -SX, -SY); } octx.restore();
    if (!tint && this.form === 1 && !FREE.includes(this.an)) rim(s, px, py, this.face, '#a8231c');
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
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; startCut();
}
function cutBack() { }
function burstOut() { // sóng đen đẩy lùi đối thủ
  const x = me.x; add(22, t => { for (let i = 0; i < 3; i++) { const r = 46 + t * (15 - i * 3); if (t > 14) g.globalAlpha = (22 - t) / 8; pline(Array.from({ length: 25 }, (_, k) => [x + Math.cos(k / 24 * 6.283) * r, GY - 90 * SPRK + Math.sin(k / 24 * 6.283) * r * .6]), Math.max(2, 12 - t / 2 - i * 3), ['#2c1757', '#8b4fe0', '#ffffff'][i]); } g.globalAlpha = 1; });
  for (const d of [-1, 1]) add(13, t => { const y0 = GY - 74 * SPRK; g.globalAlpha = 1 - t / 13; for (let i = 0; i < 4; i++) { const P = Array.from({ length: 9 }, (_, k) => { const a = -1.15 + k / 8 * 2.3 * Math.min(1, t / 4), R = 40 + i * 11 + t * 9; return [x + d * Math.cos(a) * R, y0 + Math.sin(a) * R * .8]; }); pline(P, 5, 'rgba(122,63,224,.55)'); pline(P, 2, '#f3e8ff'); } g.globalAlpha = 1; }); // hai tay cào bung ra hai phía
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
const KCC = {}; // màu rồng chúa khi còn là rồng đỏ: xoay các sắc tím sang đỏ theo DRG, giữ nguyên trắng, vàng, đỏ
function kc(c) {
  const k = Math.round(dk() * 12); if (k >= 12) return c; const id = c + k; if (KCC[id]) return KCC[id];
  const m = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)) : c.match(/[\d.]+/g).map(Number), [R_, G_, B_] = m.map(v => v / 255), hi = Math.max(R_, G_, B_), lo = Math.min(R_, G_, B_), d = hi - lo, l = (hi + lo) / 2, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let h = !d ? 0 : hi === R_ ? ((G_ - B_) / d + 6) % 6 : hi === G_ ? (B_ - R_) / d + 2 : (R_ - G_) / d + 4; h *= 60; if (h < 220 || h > 320) return KCC[id] = c;
  h = lerp(367, h, k / 12) % 360; return KCC[id] = `hsla(${h.toFixed(0)},${Math.min(100, sat * 100 + (1 - k / 12) * 22 * Math.min(1, sat * 4)).toFixed(0)}%,${(l * 100).toFixed(0)}%,${m[3] ?? 1})`;
}
function dragonKing(x, y, f, s, t, open = .5, tilt = 0, orb = true) {
  if (s <= .05) return;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f * s, s); g.rotate(tilt);
  const P = (pts, c, o = '#05020a', lw = 3.5) => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); if (o) { g.strokeStyle = kc(o); g.lineWidth = lw; g.lineJoin = 'miter'; g.stroke(); } g.fillStyle = kc(c); g.fill(); };
  const C = (x_, y_, r, c) => { g.fillStyle = kc(c); g.beginPath(); g.arc(x_, y_, Math.max(.5, r), 0, 6.284); g.fill(); };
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
    g.strokeStyle = kc(c); g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(190, sy);
    g.bezierCurveTo(275, sy - amp + Math.sin(t / 6) * 30, 300, sy + amp * 1.6, 385, sy + Math.sin(t / 5) * 55 - amp); g.stroke();
  }
  // khối năng lượng tụ trong miệng
  if (orb && open > .45) {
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
    if (!a.holes[k]) { k = 'mid'; }
    const x = clamp(tg.x + (k === 'mid' ? 70 * f : 0), 40, W - 40), y = k === 'high' ? GY - 215 * SPRK : k === 'low' ? GY - 8 : GY - 115 * SPRK;
    const to = () => [tg.x, GY - (k === 'high' ? 150 : k === 'low' ? 30 : 110) - (tg.alt || 0)];
    portalFx(x, y, 24, 24);
    const [tx, ty] = to(), x0 = tg.x;
    add(18, t => { const u = Math.sin(clamp(t / 14, 0, 1) * Math.PI), ex = lerp(x, tx, u), ey = lerp(y, ty, u); pline([[x, y], [ex, ey]], 8, '#3a262d'); pline([[ex, ey], [ex, ey]], 10, '#cfd3de'); },
      t => { if (t === 7) { if (inBox(tg, x0, 60, k === 'low' ? 40 : 200)) hurt(a, [90, 9999, 4, k === 'low' ? 'down' : 0, 1]); sparks(tx, ty, '#c79bff', 12); } });
  }
  if (e.tail) { // long vĩ từ lỗ bụng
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
      if (t > 14 && t < 92 && tg.hp > 0 && tg.an === 'hit') tg.x = clamp(tg.x + 1.6 * d, 70, W - 70);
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
const settle = () => { me.x = clamp(me.x + me.pose.x * (me.form === 2 ? SPRK : 1) * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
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
