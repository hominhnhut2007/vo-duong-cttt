// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.flip = b.flip; o.air = b.air; return o;
};
const BAL = [1.53, 1.8]; // hệ số sát thương dạng 1, dạng 2 (giống sân đấu)
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.last = ''; this.trio = { trieu: 0, phong: 0, troi: 0 }; this.full = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.cd = 0; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : AGILE; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an]; this.t++;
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
    this.pose = STYLE.tween(mix, this.from, { ...this.base(), ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (a.air) this.pose.air = true;
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const dst = g; g = octx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
    const X0 = Math.round(this.x + jx), MX = X0 < 230 || X0 > W - 230 ? W / 2 : X0; // sát mép sân: lớp nháp vẽ to hơn sân nên sẽ bị cắt mất người, vẽ ở giữa rồi dời ra
    g.translate(MX, GY); g.scale(this.face, 1); // vẽ ở gốc mặt đất rồi nhấc lên khi thu nhỏ, nhảy cao không bị cắt đầu
    HAND = null; drawBody(this.pose, this.form); if (HAND) { this.hand = { x: X0 + (HAND.x - MX) * SPRK, y: GY - this.alt + (HAND.y - GY) * SPRK }; } g.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    g = dst; g.globalAlpha = al * (alpha ?? 1); if (MX === X0) blit(X0, GY, SPRK, Math.round(this.alt)); else { g.save(); g.translate(X0 - MX, 0); blit(MX, GY, SPRK, Math.round(this.alt)); g.restore(); octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'copy'; octx.drawImage(off, X0 - MX, 0); octx.restore(); /* cảnh tuyệt kỹ của đối thủ chép hình từ lớp này */ } g.globalAlpha = 1;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 190, 2: 320 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(200, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });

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
  if (a.trio.trieu && a.trio.phong && a.trio.troi && !a.full) { a.full = 600; a.trio = { trieu: 0, phong: 0, troi: 0 }; if (a === me) { say('Đủ Ba Hệ! Bấm S+I'); flash = 4; } }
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
  const heavy = dmg >= 40, huge = dmg >= 75, col = form === 2 ? '#6fd8ff' : '#ffb01f';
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
  const col = a.form === 2 ? '#6fd8ff' : '#ffb01f'; thud(.18);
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
const handOf = a => a.hand ? [a.hand.x, a.hand.y] : HAND_(a);
function dangle(a) { // hai sợi xích buông từ nắm tay, đung đưa theo quán tính
  if (a.pose.cast || a.pose.rot || ['down', 'launch', 'lose'].includes(a.an)) { a.ropes = null; return; }
  const [x, y] = handOf(a); if (!a.ropes || Math.hypot(a.ropes[0].p[0].x - x, a.ropes[0].p[0].y - y) > 120) a.ropes = [rope(6, x, y), rope(7, x, y)];
  a.ropes.forEach((r, i) => { ropeStep(r, x + i * 4 - 2, y, 26 + i * 8); links(pts(r), .62, i ? 'blade' : 'ring'); });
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
function linkDraw(a) { // sợi xích đang móc vào địch: võng theo trọng lực, căng khi kéo xa
  if (!(a.link > 0) || a.form !== 1 || ['hit', 'launch', 'down', 'lose'].includes(a.an)) { a.tie = null; return; }
  const tg = foeOf(a), [x, y] = handOf(a), x1 = tg.x, y1 = GY - 96 - tg.alt, d = Math.hypot(x1 - x, y1 - y);
  if (!a.tie) a.tie = rope(18, x, y);
  ropeStep(a.tie, x, y, d * 1.07 + 6, x1, y1); if (a.link < 60 && a.link % 8 < 4) return; links(pts(a.tie), .9, 'ring', true);
}

/* ---------- sự kiện của chiêu ---------- */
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
  if (e.arc) { const [x, y, r, a0, a1] = e.arc, px = X(x), py = Y(y), c = a.form === 2 ? '111,216,255' : '255,176,31'; add(9, t => { g.save(); g.translate(px, py); g.scale(f, 1); const k = .75 + t * .05, al = 1 - t / 9; arc(0, 0, r * k * 1.05, r * k * 1.35, a0 - 18, a1 + 14, `rgba(${c},${al * .8})`, 1); arc(0, 0, r * k * 1.1, r * k * 1.28, a0 - 8, a1 + 6, `rgba(255,255,255,${al})`, 1); g.restore(); }); thud(.08); }
  if (e.focus) add(11, t => { const x = a.x + 12 * a.face, y = GY - 120; line(x - 26 - t * 3, y, x + 26 + t * 3, y, Math.max(1, 4 - t / 4), '#ffb01f'); disc(x, y, Math.max(1, 6 - t / 3), '#fff1b0'); });

  /* ===== dạng 1: xích móc, quăng, tung hứng ===== */
  if (e.sweep) { add(14, t => { const u = ease(clamp(t / 6, 0, 1)), x0 = a.x + 36 * a.face, x1 = x0 + (60 + 190 * u) * a.face; chain(x0, GY - 50, x1, GY - 12, { sag: 36 * (1 - u), size: 1.2, tip: 'blade', glow: true }); }); for (let i = 1; i <= 4; i++) dust(X(40 + i * 50), GY, 4, f, 7); }
  if (e.whirl) { // xích quay: bán kính nở dần, tăng tốc rồi thu lại, dây cong theo quán tính, có vệt mờ phía sau
    const N = e.whirl, spin = (a.face || 1);
    add(N + 4, t => {
      const u = t / N, env = Math.sin(clamp(u, 0, 1) * Math.PI) ** .7, R0 = 40 + 150 * env, cx = a.x + a.pose.x * a.face, cy = Y(-104) + a.pose.y * .5, sp = (.22 + .5 * ease(clamp(u * 1.5, 0, 1))) * spin;
      const th = (n => { let s = 0; for (let k = 0; k <= n; k++) s += (.22 + .5 * ease(clamp(k / N * 1.5, 0, 1))) * spin; return s; })(t); // góc cộng dồn theo tốc độ
      g.save(); g.translate(cx, cy); g.scale(1, .52);
      for (let k = 5; k >= 1; k--) arc(0, 0, R0 * .78, R0 * 1.06, (th - k * .5 * Math.sign(spin)) / R - 40, (th - k * .5 * Math.sign(spin)) / R + 50, `rgba(255,214,120,${.13 * env})`, 1);
      g.restore();
      for (let arm = 0; arm < 2; arm++) {
        const P = []; for (let j = 0; j <= 16; j++) { const w = j / 16, ang = th + arm * Math.PI - w * 1.15 * sp * 5 * Math.sign(spin) * (.4 + env * .6), r = R0 * w ** .85; P.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * .54 - Math.sin(w * Math.PI) * 6 * env]); }
        links(P, 1.05, arm ? 'ring' : 'blade', env > .3);
      }
      disc(cx, cy, 6, 'rgba(255,220,130,.6)');
    });
  }
  if (e.lift) { // móc trời: hất địch lên và giữ lơ lửng cho đòn kế
    if (grab(a, [26, 205, 0, 0, 1])) { burstFx(tg.x, GY - 120, 70, '#fff1b0'); add(46, t => chain(...HAND_(a), tg.x, GY - 96 - tg.alt, { sag: 6, size: .9, tip: 'ring', glow: true }), t => { if (t <= 40) place(tg, lerp(tg.x, a.x + 96 * a.face, .2), Math.min(112, t * 13)); else if (a.an !== 'j5') tg.alt = Math.max(0, tg.alt - 16); }); }
  }
  if (e.slam) { // đập trời: xích kéo địch cắm xuống đất
    add(12, t => { const x = tg.x, y = GY - 96 - tg.alt; chain(...HAND_(a), x, y, { size: 1.3, tip: 'ball', glow: true }); line(x, y - 120, x, y, Math.max(1, 12 - t), 'rgba(255,240,200,.7)'); },
      t => { if (t === 3) { if (grab(a, [40, 260, 6, 'down', 1])) { tg.alt = 1; shake = 20; flash = 4; crack(tg.x, true); rubble(tg.x, GY - 8, 14); burstFx(tg.x, GY - 24, 120, '#fff1b0'); fling(tg, 3 * a.face, 9); } else tg.alt = 0; } });
  }
  if (e.hook) { // móc xích: trúng thì dính vào địch 4 giây, mở bộ chiêu nối dây
    const x0 = X(42), y = Y(-112); let len = 0, got = 0;
    add(24, t => { if (len > 0 && !got) chain(x0, y, x0 + len * f, y, { sag: t > 9 ? 12 : 0, size: 1.05, tip: 'ring', glow: true }); },
      t => { if (got) return; len = t <= 9 ? t * 52 : Math.max(0, len - 40); const d = (tg.x - x0) * f; if (t <= 11 && d > -40 && d <= len + 24 && grab(a, [34, 9999, 2], 'trieu')) { got = 1; a.link = 240; burstFx(tg.x, y, 56, '#fff1b0'); say('Dính rồi!', 40); } });
  }
  if (e.yank) { // giật dây: kéo địch bay tới rồi thúc cùi chỏ
    add(20, () => { }, t => { if (tg.hp <= 0) return; if (t <= 8) { place(tg, lerp(tg.x, a.x + 78 * a.face, .42), Math.sin(t / 8 * Math.PI) * 55); if (t % 2) dust(tg.x, GY, 3, -f, 6); } if (t === 10) { tg.alt = 0; if (grab(a, [52, 200, 6, 0, 1], 'trieu')) { shake = 12; burstFx(tg.x, GY - 110, 84); } } });
    a.link = 200;
  }
  if (e.swing) { // quăng vòng: nhấc địch qua đầu, đập xuống phía sau lưng
    const x0 = tg.x, x1 = clamp(a.x - 130 * f, 80, W - 80); a.link = 34;
    add(34, t => { const u = clamp(t / 22, 0, 1); if (u < 1) for (let i = 1; i < 6; i++) { const v = Math.max(0, u - i * .06); disc(lerp(x0, x1, v), GY - 96 - Math.sin(v * Math.PI) * 190, 13 - i * 2, 'rgba(255,220,120,.45)'); } },
      t => { if (t <= 22 && tg.hp > 0) { const u = ease(t / 22); place(tg, lerp(x0, x1, u), Math.sin(u * Math.PI) * 190); } if (t === 23) { tg.alt = 0; a.face = tg.x > a.x ? 1 : -1; if (grab(a, [90, 9999, 7, 'down', 1], 'phong')) { shake = 24; flash = 5; crack(tg.x, true); rubble(tg.x, GY - 8, 18); dust(tg.x, GY, 18, 0, 13); burstFx(tg.x, GY - 26, 150, '#ffb01f'); tg.alt = 1; fling(tg, -8 * a.face, 10); } a.link = 0; } });
  }
  if (e.shock) { // Sóng Dây: quất cổ tay, sóng chạy dọc xích tới địch rồi hất bổng
    a.link = 70;
    add(60, t => { const [x, y] = handOf(a), x1 = tg.x, y1 = GY - 96 - tg.alt, P = [];
        for (let i = 0; i <= 26; i++) { const u = i / 26; let off = 0; for (let k = 0; k < 3; k++) { const w = (t - k * 13) / 15; if (w > 0 && w < 1.05) off -= Math.exp(-((u - w) ** 2) / .006) * (44 + k * 14); } P.push([lerp(x, x1, u), lerp(y, y1, u) + off + Math.sin(u * Math.PI) * 14]); }
        links(P, 1, 'ring', true); },
      t => { for (let k = 0; k < 3; k++) if (t === 15 + k * 13) { shake = 9 + k * 3; if (grab(a, [27, 9999, 0, k === 2 ? 'launch' : 0, 1], 'troi')) { tg.alt = Math.max(1, tg.alt); fling(tg, k === 2 ? 4 * a.face : 0, 6 + k * 2.5, { bounces: k === 2 ? 2 : 0 }); } if (k === 2) a.link = 0; } });
  }
  if (e.zip) { // Đu Xích: quăng móc lên cao, đu người theo cung rồi đạp xuống
    const x0 = a.x, x1 = clamp(tg.x - 62 * f, 80, W - 80), ax = (x0 + x1) / 2 + 30 * f, ay = 26; let hit = 0; const hook = rope(12, x0, GY - 140);
    add(30, t => { const [x, y] = handOf(a), u = clamp(t / 5, 0, 1), ex = lerp(x, ax, u), ey = lerp(y, ay, u); ropeStep(hook, x, y, Math.hypot(ex - x, ey - y), ex, ey); if (t < 22) { links(pts(hook), .95, null, true); if (u === 1) { disc(ax, ay, 7, '#14121c'); ring(ax, ay, 9, 3, '#e6eaf2'); } } },
      t => { if (t <= 18) { const u = t / 18, s = .5 - Math.cos(u * Math.PI) / 2; a.x = lerp(x0, x1, s); a.alt = Math.sin(u * Math.PI) * 150; } if (!hit && t === 18) { hit = 1; a.alt = 0; if (grab(a, [60, 170, 5, 'down', 1], 'troi')) { shake = 14; rubble(tg.x, GY - 6, 10); tg.alt = 1; fling(tg, 7 * a.face, 6); } } });
  }
  if (e.carousel) { // Ly Tâm: xoay địch quanh người, càng lúc càng nhanh, rồi thả cho bay theo đà và dội tường
    let got = 0, th = 0, w = .07, rad = 120; const x0 = tg.x;
    add(96, t => { if (got && t < 76) { const P = [handOf(a), [(handOf(a)[0] + tg.x) / 2 - Math.sin(th) * 26 * a.face, (handOf(a)[1] + GY - 96 - tg.alt) / 2 + 14], [tg.x, GY - 96 - tg.alt]]; links(P, 1.2, 'ring', true); g.save(); g.translate(a.x, GY - 110); g.scale(1, .5); arc(0, 0, rad - 12, rad + 22, th / R - 90 - w * 500, th / R - 90, `rgba(255,220,120,${clamp(w * 2.4, .15, .7)})`); g.restore(); } },
      t => { if (t === 4) got = inBox(tg, x0, 110) && grab(a, [30, 9999, 0]) ? 1 : 0; if (!got || tg.hp === undefined) return;
        if (t > 8 && t < 76) { w = Math.min(.34, w + .0046); th += w; rad = Math.min(175, rad + 1.2); tg.x = clamp(a.x + Math.sin(th) * rad * a.face, 70, W - 70); tg.alt = Math.max(0, 80 - Math.cos(th) * 70); if (tg.hp > 0 && tg.an !== 'hit' && tg.an !== 'lose') tg.play('hit'); if (t === 30 || t === 48 || t === 66) { shake = 8; grab(a, [20, 9999, 0, 0, 1]); } }
        if (t === 76) { shake = 16; flash = 4; thud(.8); if (grab(a, [90, 9999, 4, 'launch', 1])) { tg.alt = Math.max(30, tg.alt); fling(tg, 19 * a.face, 6, { bounces: 3, onWall: () => { crack(tg.x, true); flash = 5; } }); } } });
  }
  if (e.jab) { // một cú trong loạt quyền sét, bóng sói đớp cùng nhịp
    const [dmg, last] = e.jab, y = GY - 90 - rnd(10, 80), gap = (tg.x - a.x) * a.face;
    if (gap > 130 && gap < 460) { streaks(a); a.x = clamp(tg.x - 110 * a.face, 70, W - 70); } // lao vào trước khi đấm
    add(8, t => { line(a.x + 40 * a.face, y, a.x + 120 * a.face, y, Math.max(1, 9 - t), 'rgba(255,240,190,.8)'); });
    if (grab(a, [dmg, 190, last ? 10 : 0, last ? 'launch' : 0, 1])) { if (!last) { tg.x = clamp(a.x + 100 * a.face, 70, W - 70); } else { shake = 24; flash = 7; burstFx(tg.x, GY - 110, 170); crack(tg.x, true); } }
  }

  /* ===== dạng 2: đầu lâu pháo ===== */
  const chest = () => [tg.x, GY - 100 - (tg.alt || 0)];
  // combo đánh thường dạng 2: điểm xạ → chéo hoả → đầu chùy hất lên → tia treo → phán xử đập xuống
  const juggle = (vx, vy, bounces = 1) => { tg.alt = Math.max(1, tg.alt || 0); fling(tg, vx * f, vy, { bounces }); };
  if (e.combo === 1) gunsat(a, clamp(a.x + 26 * f, 40, W - 40), GY - 196 - a.alt, chest, { charge: 5, fire: 6, width: 12, k: .9, onFire: () => grab(a, [14, 9999, 2, 0, 1]) });
  if (e.combo === 2) [[-10, -240, 0], [60, -34, 4]].forEach(([dx, dy, d], n) => gunsat(a, clamp(a.x + dx * f, 40, W - 40), GY + dy, chest, { charge: 5, fire: 6, width: 11, k: .85, delay: d, onFire: () => { grab(a, [10, 9999, 0, 0, 1]); if (n) sparks(tg.x, GY - 100 - tg.alt, '#bfefff', 14); } }));
  if (e.combo === 3) { // ném thẳng một đầu pháo vào địch như quả chùy
    const x0 = a.x + 20 * f, y0 = GY - 190 - a.alt, cx0 = tg.x; let hit = 0;
    add(22, t => { const u = clamp(t / 9, 0, 1), [cx, cy] = chest(), back = clamp((t - 9) / 13, 0, 1), x = lerp(x0, cx - 20 * f, u) - back * 90 * f, y = lerp(y0, cy, u * u) - back * 70;
        for (let i = 1; i < 5 && t < 11; i++) disc(x - f * i * 20, y - i * 6 * (1 - u), 13 - i * 2, 'rgba(111,216,255,.4)'); sat(x, y, 1.5, 1 - back, (t < 9 ? -t * .5 : t * .3) * f, t < 9); },
      t => { if (!hit && t === 9) { hit = 1; if (inBox(tg, cx0, 90, 220) && grab(a, [20, 9999, 0, 0, 1])) { shake = 14; burstFx(tg.x, GY - 100 - tg.alt, 80, '#bfefff'); juggle(1.6, 10, 0); } } });
  }
  if (e.combo === 4) { // đầu pháo dưới đất bắn thốc lên, giữ địch trên không
    const x = tg.x;
    gunsat(a, x, GY - 14, () => [tg.x, GY - 100 - (tg.alt || 0)], { charge: 5, fire: 9, width: 30, k: 1.1, onFire: () => { if (grab(a, [18, 9999, 0, 0, 1])) { shake = 12; juggle(.4, 8.5, 0); dust(tg.x, GY, 8, 0, 9); } } });
  }
  if (e.combo === 5) { const x = tg.x; // ba đầu pháo xếp vòng cung trên đầu địch
    [-90, 0, 90].forEach((dx, n) => gunsat(a, clamp(x + dx, 30, W - 30), 80 + Math.abs(dx) * .4, chest, { charge: 13, fire: 8, width: n === 1 ? 26 : 15, k: n === 1 ? 1.3 : .9 })); }
  if (e.combo === 6) { const x6 = tg.x; add(8, () => { }, t => { if (t !== 4 || !inBox(tg, x6, 90, 260)) return; if (grab(a, [34, 9999, 8, 'down', 1])) { const gx = tg.x; flash = 5; shake = 24; thud(1, true); crack(gx, true); rubble(gx, GY - 8, 16); burstFx(gx, GY - 40, 170, '#bfefff'); tg.alt = 1; fling(tg, 5 * f, 9, { bounces: 2 }); } }); }
  if (e.sweepbeam) { const x0 = X(40); let hit = 0;
    add(36, t => { const x = x0 + clamp((t - 8) * 26, 0, 520) * f, sx = x - 90 * f, sy = GY - 120; sat(sx, sy, 1, clamp((36 - t) / 8, 0, 1), -Math.atan2(x - sx, GY - sy), t > 6 && t < 32); if (t > 8 && t < 30) { laser(sx, sy + 6, x, GY - 4, 12); dust(x, GY, 1, -f, 7); disc(x, GY - 6, 8 + t % 3, '#bfefff'); } },
      t => { const x = x0 + clamp((t - 8) * 26, 0, 520) * f; if (!hit && t > 8 && t < 30 && inBox(tg, x, 34, 80)) { hit = 1; grab(a, [40, 9999, 3, 'down', 1]); } }); }
  if (e.rain) for (let i = 0; i < 3; i++) gunsat(a, a.x + (20 + i * 46) * f, GY - 250 + i * 10, chest, { charge: 7, fire: 5, width: 9, k: .65, delay: i * 4, onFire: () => grab(a, [14, 9999, 0, 0, 1]) });
  if (e.twin) { const y = GY - 100;
    for (const s of [-1, 1]) gunsat(a, clamp(tg.x + s * 210, 30, W - 30), y - (s > 0 ? 24 : -18), () => [tg.x, y - (tg.alt || 0)], { charge: 24, fire: 12, width: 34, k: 1.3, onFire: () => { if (s < 0) { shake = 16; flash = 3; grab(a, [80, 9999, 7, 'down', 1]); } } }); }
  if (e.zenith) { const x = tg.x; let hit = 0;
    add(60, t => { const al = clamp((60 - t) / 8, 0, 1); for (let i = -1; i < 2; i++) sat(x + i * 52, 66 - Math.abs(i) * 8 - (1 - ease(clamp(t / 10, 0, 1))) * 90, i ? .9 : 1.5, al, 0, t > 18 && t < 50);
        if (t < 30) { g.save(); g.translate(x, GY); g.scale(1, .28); reticle(0, 0, 70 - t, t); g.restore(); line(x, 70, x, GY, 1, 'rgba(111,216,255,.4)'); }
        else if (t < 48) { const w = 92 * clamp((48 - t) / 12, 0, 1); laser(x, 70, x, GY, w); disc(x, GY - 6, w * .6, '#ffffff'); } },
      t => { if (!hit && t === 30) { hit = 1; shake = 22; flash = 5; thud(1, true); crack(x, true); debris(x, GY - 8, 14); if (inBox(tg, x, 78, 400)) grab(a, [90, 9999, 0, 'down', 1]); } }); }
  if (e.gravity) { let got = 0; const x0 = tg.x;
    add(62, t => { const [cx, cy] = chest(); if (t < 12) reticle(cx, cy, 80 - t * 4, t); if (got && t < 48) for (let i = 0; i < 3; i++) { const q = t / 12 + i * 2.094, sx = cx + Math.cos(q) * 74, sy = cy + Math.sin(q) * 40; line(sx, sy, cx, cy, 2, 'rgba(111,216,255,.7)'); sat(sx, sy, .7, 1, 0, true); ring(cx, cy, 36 + (t * 2 + i * 14) % 40, 1, '#6fd8ff'); } },
      t => { if (t === 12) got = inBox(tg, x0, 90) && grab(a, [30, 9999, 0]) ? 1 : 0; if (!got) return; if (t > 14 && t < 46 && tg.hp > 0) place(tg, tg.x, lerp(tg.alt || 0, 150, .12)); if (t === 50) { tg.alt = 0; shake = 24; flash = 5; crack(tg.x, true); debris(tg.x, GY - 8, 16); dust(tg.x, GY, 16, 0, 13); grab(a, [60, 9999, 8, 'launch', 1]); } }); }
  if (e.constel) { const x0 = tg.x, P = [[-150, -80], [-90, -190], [30, -220], [140, -160], [160, -60], [-130, -170]];
    P.forEach(([px, py], i) => gunsat(a, clamp(tg.x + px, 30, W - 30), GY + py, chest, { charge: 16 + i * 8, fire: 8, width: 14, k: .85, delay: i, onFire: () => grab(a, [20, 9999, 0, 0, 1]) }));
    add(84, () => { }, t => { if (t !== 78) return; flash = 8; shake = 26; const [cx, cy] = chest(); add(16, q => { for (const [px, py] of P) laser(cx + px, cy + py + 100, cx, cy, 20 - q); disc(cx, cy, 50 - q * 3, '#ffffff'); }); if (inBox(tg, x0, 170, 300)) grab(a, [80, 9999, 10, 'launch', 1]); }); }
  if (e.jet) { const x = a.x; add(14, t => { for (let i = 0; i < 4; i++) ring(x, GY - 40 - i * 34, 10 + t * 3, 2, 'rgba(111,216,255,.8)'); }); }
  if (e.warp) { const x = a.x, d = warpDir(a, tg); a.x = clamp(x + d * 190, 70, W - 70); const to = a.x; a.face = tg.x > to ? 1 : -1; a.cd = 30; add(12, t => { for (let i = 0; i < 4; i++) line(x, GY - 60 - i * 30, to, GY - 60 - i * 30, Math.max(.5, 4 - t / 3), 'rgba(111,216,255,.7)'); }); }
  if (e.compact) startUlt(a);
}
// hướng dịch chuyển: theo phím đang giữ, không giữ thì lao về phía địch
function warpDir(a, tg) {
  let d = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (!d) d = Math.abs(tg.x - a.x) < 110 ? -a.face : (tg.x > a.x ? 1 : -1);
  if ((a.x <= 110 && d < 0) || (a.x >= W - 110 && d > 0)) d = -d;
  return d;
}

/* ---------- cảnh biến hình: khởi động hệ thống đầu pháo ---------- */
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? 160 : -STORY }; seenCut = true; fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Khởi Động Hệ Thống';
}
function goForm2() { me.form = 2; me.ap = 0; me.full = 0; me.pose = { ...AGILE }; me.play('idle'); }
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t === -158 || t === -18) thud(.5, true);
  if (t === 46) { say(''); flash = 8; shake = 8; }
  if (t === 130 && me.form === 1) { flash = 10; goForm2(); }
  if (t === 161) { if (me.form === 1) goForm2(); flash = 8; say(''); }
  if (t === 216) { flash = 16; shake = 14; me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); fire(me, { nova: 260 }); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Đầu pháo đã sẵn sàng.', 100); buttons(); $('name').textContent = ''; }
  if (t >= 270) cut = null;
}
function cutBack() { // vầng sáng vàng sau lưng lúc bước ra (trong suốt, không có mảng tối)
  if (!cut) return; const t = cut.t; if (t < 161 || me.form !== 2) return;
  const k = clamp((t - 161) / 30, 0, 1) * clamp((262 - t) / 20, 0, 1), x = me.x - 4 * me.face, y = GY - 100;
  g.save(); g.globalAlpha = k; for (const [r, a] of [[120, .07], [92, .09], [66, .12]]) disc(x, y, r, `rgba(111,216,255,${a})`);
  ring(x, y, 104 + Math.sin(t / 8) * 3, 2, '#2b8fd6'); ring(x, y, 116, 1, '#bfefff');
  for (let i = 0; i < 24; i++) { const q = i * .2618 + t / 90; line(x + Math.cos(q) * 108, y + Math.sin(q) * 108, x + Math.cos(q) * (i % 2 ? 118 : 132), y + Math.sin(q) * (i % 2 ? 118 : 132), 1.6, '#6fd8ff'); }
  g.restore();
}
function zoom(x, y, k) { stamp({ ...me.pose, x: 0, air: false, noPet: 1 }, me.form, x, y, me.face, k); }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px Georgia,"Times New Roman",serif`; g.textAlign = align; g.fillStyle = '#05050a'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function cracks(cx, cy, k) { // kính nứt lan ra
  for (let i = 0; i < 13; i++) { let x = cx, y = cy, a = i * .483 + .2; for (let j = 0; j < 6 * k; j++) { const nx = x + Math.cos(a) * (34 + j * 14), ny = y + Math.sin(a) * (34 + j * 14); line(x, y, nx, ny, Math.max(1, 4 - j * .6), '#ffffff'); if (j === 2) line(nx, ny, nx + Math.cos(a + 1.3) * 60, ny + Math.sin(a + 1.3) * 60, 1.4, '#c9ccd6'); x = nx; y = ny; a += ((i * 7 + j * 3) % 5 - 2) * .14; } }
}
// cận cảnh trong một khung cắt: phóng to một phần cơ thể
function panel_(y, h, cx, cy, k, slide, form) {
  g.save(); g.beginPath(); g.moveTo(slide, y); g.lineTo(slide + W, y - 26); g.lineTo(slide + W, y + h - 26); g.lineTo(slide, y + h); g.closePath(); g.fillStyle = '#12121c'; g.fill(); g.clip();
  for (let i = 0; i < 18; i++) line(slide, y - 30 + i * 13, slide + W, y - 56 + i * 13, 1, 'rgba(255,255,255,.08)');
  stamp({ ...AGILE, torso: 0, head: 0, aF: 40, fF: 150, aB: -20, fB: 40, x: 0, noBlade: 1 }, form, slide + 400 - cx * k, y + h / 2 - 13 - cy * k, 1, k);
  g.restore(); line(slide, y, slide + W, y - 26, 3, '#6fd8ff'); line(slide, y + h, slide + W, y + h - 26, 3, '#6fd8ff');
}
function hudText(s, x, y, size, col, al = 1, align = 'left') { g.globalAlpha = al; g.font = `700 ${size}px Consolas,"Courier New",monospace`; g.textAlign = align; g.fillStyle = '#04121f'; g.fillText(s, x + 1, y + 1); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function techBg(t, a = 1) { // nền lưới phối cảnh và dòng mã chạy
  g.fillStyle = `rgba(3,9,20,${a})`; g.fillRect(0, 0, W, H);
  for (let i = -10; i <= 10; i++) line(400 + i * 14, 250, 400 + i * 110, H, 1, 'rgba(111,216,255,.3)');
  for (let i = 0; i < 9; i++) { const y = 250 + ((i * 24 + t * 2) % 216) ** 1.25 * .25; line(0, y, W, y, 1, 'rgba(111,216,255,.26)'); }
  for (let c = 0; c < 8; c++) for (let r = 0; r < 9; r++) { const n = (c * 977 + r * 131 + (t >> 2) * (c % 3 + 1)) % 4096; hudText(n.toString(16).padStart(3, '0').toUpperCase(), c < 4 ? 14 + c * 42 : 626 + (c - 4) * 42, 92 + r * 30 + (c % 2) * 10, 12, '#6fd8ff', .25 + (n % 5) * .1); }
}
const STORY = 236; // số khung của đoạn truyện trước khi hệ thống khởi động
function typed(s, k, from, x, y, size, col, al = 1) { const n = Math.floor(clamp((k - from) * .8, 0, s.length)); if (n) hudText(s.slice(0, n), x, y, size, col, al, 'center'); }
function storyDraw(k) { // k: 0 → STORY. Thua sấp mặt → một cuộc gọi lạ → nhận lời → hệ thống mở
  g.fillStyle = '#02050c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = (i * 97 + k * 3) % (W + 60) - 30, y = (i * 61 + k * (11 + i % 5)) % H; line(x, y, x - 5, y + 18, 1, 'rgba(150,180,220,.28)'); }
  const buzz = k > 78 && k < 128 && k % 22 < 12 ? Math.sin(k * 2.6) * 3 : 0;
  if (k < 78) { // một mình trong mưa, gục đầu
    const sl = ease(clamp(k / 30, 0, 1));
    g.globalAlpha = sl; stamp({ ...IDLE, x: 0, y: 0, air: false, torso: 26, head: 26, aF: 16, fF: 24, aB: -6, fB: 8, tL: -58, kL: -8, tR: 66, kR: -4, cast: 1 }, 1, 400, 372, 1, 1.35); g.globalAlpha = 1;
    typed('Hết xích. Hết sức. Hết cả cách.', k, 16, 400, 108, 19, '#c9d4e8');
  } else if (k < 128) { // điện thoại rung
    g.save(); g.translate(400 + buzz, 222);
    g.fillStyle = '#0a1220'; g.strokeStyle = '#6fd8ff'; g.lineWidth = 3; g.beginPath(); g.roundRect(-105, -158, 210, 316, 22); g.fill(); g.stroke();
    for (let i = 0; i < 3; i++) { const q = (k * 2 + i * 30) % 90; ring(0, -52, 40 + q, 2, `rgba(111,216,255,${1 - q / 90})`); }
    disc(0, -52, 38, '#13294a'); hudText('?', 0, -34, 52, '#bfefff', 1, 'center');
    hudText('CUỘC GỌI ĐẾN', 0, 42, 16, '#ffffff', 1, 'center'); hudText('số không tồn tại', 0, 66, 13, '#6fd8ff', 1, 'center');
    disc(-48, 116, 22, '#e0484f'); disc(48, 116, 22, k > 116 && k % 8 < 4 ? '#bfffd9' : '#2fbf71');
    g.restore();
  } else if (k < 200) { // đối thoại, cận mặt
    { const em = eyeMid(); stamp(EYE_POSE, 1, 400 - em.x * 5.4, 214 - em.y * 5.4, 1, 5.4); }
    g.fillStyle = 'rgba(2,5,12,.45)'; g.fillRect(0, 0, W, H);
    for (let y = (k * 5) % 12; y < H; y += 12) line(0, y, W, y, 1, 'rgba(111,216,255,.08)');
    if (k < 166) { hudText('???', 400, 352, 13, '#6fd8ff', 1, 'center'); typed('"Cậu còn muốn thua thêm lần nữa không?"', k, 130, 400, 378, 18, '#bfefff'); }
    else { hudText('NHỰT', 400, 352, 13, '#ffb01f', 1, 'center'); typed('"...Không."', k, 168, 400, 378, 22, '#ffffff'); }
  } else { // cấp quyền
    const u = ease(clamp((k - 200) / 12, 0, 1)), hit = k > 218;
    techBg(k);
    hudText('"Vậy thì ngẩng đầu lên."', 400, 138, 18, '#bfefff', u, 'center');
    g.globalAlpha = u; g.fillStyle = hit ? '#6fd8ff' : 'rgba(111,216,255,.14)'; g.strokeStyle = '#6fd8ff'; g.lineWidth = 2; g.beginPath(); g.roundRect(250, 196, 300, 58, 12); g.fill(); g.stroke(); g.globalAlpha = 1;
    hudText(hit ? 'ĐÃ CẤP QUYỀN' : 'CẤP QUYỀN QUỸ ĐẠO', 400, 232, 19, hit ? '#04121f' : '#ffffff', u, 'center');
    if (hit) for (let i = 0; i < 3; i++) ring(400, 225, (k - 218) * (18 + i * 9), 3, '#bfefff');
  }
  bars(1);
  for (const cutAt_ of [0, 78, 128, 200]) { const d = Math.abs(k - cutAt_); if (d < 7) { g.fillStyle = `rgba(0,0,0,${1 - d / 7})`; g.fillRect(0, 0, W, H); } }
  if (k > STORY - 8) { g.fillStyle = `rgba(210,240,255,${(k - STORY + 8) / 8})`; g.fillRect(0, 0, W, H); }
}
function cutDraw() {
  const t = cut.t;
  if (t >= 216) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 0) { storyDraw(t + STORY); g.restore(); return; }
  if (t < 46) { // cận mặt: tai nghe bật, kính ngắm khoá vào mắt, chữ khởi động
    g.fillStyle = `rgba(3,9,20,${clamp(t / 10, 0, .96)})`; g.fillRect(0, 0, W, H);
    { const em = eyeMid(); zoom(400 - em.x * 6.4 * me.face, 214 + t * .5 - em.y * 6.4, 6.4); }
    for (let y = (t * 9) % 14; y < H; y += 14) line(0, y, W, y, 1, 'rgba(111,216,255,.14)');
    if (t > 16) reticle(400, 214 + t * .5, 120 - ease(clamp((t - 16) / 14, 0, 1)) * 70, t);
    ['> TAI NGHE ........ KẾT NỐI', '> QUỸ ĐẠO ........ ĐỒNG BỘ', '> ĐẦU PHÁO 04/04 ... SẴN SÀNG'].forEach((s, i) => { const n = Math.floor(clamp((t - 6 - i * 10) * 3, 0, s.length)); if (n) hudText(s.slice(0, n), 34, 328 + i * 22, 15, '#bfefff'); });
    bars(clamp(t / 12, 0, 1));
  } else if (t < 101) { // lao qua đường truyền dữ liệu
    techBg(t);
    for (let i = 0; i < 10; i++) { const u = ((i * 10 + (t - 46) * 2.4) % 100) / 100, r = 20 + u * u * 520; g.strokeStyle = `rgba(111,216,255,${u})`; g.lineWidth = 1 + u * 6; g.beginPath(); for (let k = 0; k <= 6; k++) { const q = k * 1.0472 + i * .3 + t / 70; g.lineTo(400 + Math.cos(q) * r, 215 + Math.sin(q) * r * .68); } g.stroke(); }
    for (let i = 0; i < 22; i++) { const q = i * 2.4, d = ((t - 46) * (7 + i % 4) + i * 41) % 440; line(400 + Math.cos(q) * d, 215 + Math.sin(q) * d * .68, 400 + Math.cos(q) * (d + 30), 215 + Math.sin(q) * (d + 30) * .68, 2, i % 3 ? '#bfefff' : '#ffffff'); }
    const k = 1.35 - (t - 46) / 150; stamp({ ...me.pose, x: 0, y: 0, tL: -5, kL: -12, tR: 9, kR: -4, aF: 26, fF: 60, aB: -20, fB: -6, air: true }, me.form, 400, 320 + Math.sin(t / 7) * 6, me.face, k);
    bars(1);
  } else if (t < 131) { // vòng quét từ chân lên đầu: đi tới đâu đổi sang đồ mới tới đó
    techBg(t);
    const u = ease(clamp((t - 101) / 26, 0, 1)), k = 1.7, feet = 420, y = feet - u * 340, pose = { ...me.pose, x: 0, y: 0, air: false, tL: -8, kL: -6, tR: 10, kR: 2, torso: 0, head: 0, aF: 26, fF: 60, aB: -16, fB: -4, noBlade: 1 };
    g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); stamp(pose, me.form === 2 ? 2 : 1, 400, feet, 1, k); g.restore();
    g.save(); g.beginPath(); g.rect(0, y, W, H - y); g.clip(); stamp(pose, 2, 400, feet, 1, k); g.restore();
    for (const [w, c] of [[190, 'rgba(111,216,255,.3)'], [150, '#6fd8ff'], [120, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w > 180 ? 12 : 3; g.beginPath(); g.ellipse(400, y, w, w * .16, 0, 0, 6.284); g.stroke(); }
    line(120, y, 680, y, 1, 'rgba(191,239,255,.6)');
    hudText(`TẢI TRANG PHỤC  ${String(Math.round(u * 100)).padStart(3, ' ')}%`, 560, y - 8, 14, '#bfefff');
    bars(1);
  } else if (t < 161) { // bốn đầu pháo lắp ráp, bật mắt rồi há hàm
    techBg(t);
    const spots = [[150, 130], [650, 130], [215, 300], [585, 300]];
    stamp({ ...me.pose, x: 0, y: -14, air: true, tL: -5, kL: -12, tR: 9, kR: -4, fL: 18, fR: 22, aF: 74, fF: 96, aB: -16, fB: -4 }, 2, 400, 400, 1, 1.6);
    spots.forEach(([x, y], i) => { const q = t - 131 - i * 4; if (q < 0) return; const u = ease(clamp(q / 9, 0, 1));
      if (u < 1) for (let n = 0; n < 9; n++) { const a = n * .7 + i, d = (1 - u) * 130; g.fillStyle = n % 2 ? '#f4f4f7' : '#6fd8ff'; g.fillRect(x + Math.cos(a) * d - 5, y + Math.sin(a) * d - 5, 10, 10); }
      sat(x, y, 2.2 * u, u, 0, q > 16); if (q > 9 && q < 16) ring(x, y, (q - 9) * 16, 3, '#bfefff'); if (q > 9) hudText(`PHÁO 0${i + 1} ONLINE`, x, y + 72, 13, '#bfefff', 1, 'center'); });
    bars(1);
  } else { // bước ra: thẻ tên
    const u = clamp((t - 161) / 14, 0, 1);
    g.fillStyle = `rgba(3,9,20,${.55 * clamp((216 - t) / 12, 0, 1)})`; g.fillRect(0, 0, W, H);
    bars(clamp((216 - t) / 10, 0, 1));
    const x = me.x < 400 ? 640 : 160;
    line(x - 130 * u, 205, x + 130 * u, 205, 2, '#6fd8ff'); hudText('MINH NHỰT', x, 192, 36, '#ffffff', u, 'center'); hudText('[ HỆ THỐNG ĐẦU PHÁO: TRỰC TUYẾN ]', x, 228, 13, '#6fd8ff', u, 'center');
    stamp({ ...me.pose, x: 0 }, 2, me.x, GY, me.face, 1);
  }
  g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Liên Hoàn Xích (5 nhịp)'], ['S+J', 'sj', 'Quét Xích'], ['K J', 'kj', 'Cước Không'], ['U', 'u', 'Móc Xích / Giật Lại'], ['W+U', 'wu', 'Lốc Trời / Quăng Vòng'], ['S+U', 'su', 'Đu Xích / Sóng Dây'], ['I', 'i', 'Ly Tâm'], ['W+I', 'wi', 'Loạn Quyền'], ['S+I', 'tf', 'Khởi Động Hệ Thống'], ['L', 'dash', 'Bộ Pháp'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Liên Hoàn Pháo (5 nhịp)'], ['S+J', 'sj', 'Quét Đất'], ['K J', 'kj', 'Mưa Tia'], ['U', 'u', 'Pháo Quỹ Đạo'], ['W+U', 'wu', 'Laser Thiên Đỉnh'], ['S+U', 'su', 'Khoá Trọng Lực'], ['I', 'i', 'Chòm Sao'], ['S+I', 'si', 'Khai Giới'], ['L', 'dash', 'Phản Trọng Lực'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const LINKED = { u: 'yank', wu: 'swing', su: 'shock' }, SP = ['u', 'wu', 'su', 'yank', 'swing', 'shock'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && (me.form === 1 || me.landed) && n !== now;
  return (jab || sp) && (n === 'dash' || SP.includes(n) || ['i', 'wi', 'si'].includes(n)) && !(jab && now === 'j5');
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') || (['hit', 'launch', 'down'].includes(me.an) && me.rescue && me.hp <= 350) ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < 5) buf = 'j' + (+m[1] + 1); return; }
    if (free) { me.ult = 1; aim(); go('j1'); } return;
  }
  if (me.form === 1 && me.link > 0) n = LINKED[n] || n; // đang móc dính thì ba chiêu U đổi thành chiêu nối dây
  if (!free && !canCancel(n)) return;
  if (n === 'dash' && me.form === 2 && me.cd > 0) return;
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= c;
  me.ult = !free && ['i', 'wi'].includes(n) ? .8 : 1;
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
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Xích thủ' : 'Dạng 2: Chủ đầu pháo';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => act(n)));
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
function stage() { STYLE.stage(bgc, 'nhut1'); STYLE.stage(bgc2, 'nhut2'); } // sân chung: shared/style.js
function auraBack(a) { // dạng 2: điện chạy quanh người (sói đã nhập vào thân, không còn bóng đi theo)
  if (a.form === 2) { orbit(a, false); return; } // dạng 2: vệ tinh bay sau lưng
  if (a.form !== 1 || !a.pose.red) return;
  for (let i = 0; i < 18; i++) { const u = (T * 4 + i * 31) % 180, x = a.x + a.pose.x * a.face + Math.sin(i * 2.3 + T / 9) * (44 - u * .16); line(x, GY - a.alt - u, x, GY - a.alt - u - 16 - i % 3 * 6, 1 + i % 3, i % 3 ? 'rgba(255,190,40,.6)' : 'rgba(255,241,176,.75)'); }
}
function world() { // năng lượng, đồng hồ Đủ Ba Hệ, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (me.cd) me.cd--; if (me.link) me.link--; if (me.full) me.full--; for (const k in me.trio) if (me.trio[k]) me.trio[k]--;
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  const r = route(); if (r && warned !== r.id) { warned = r.id; if (r.id !== 'full') say(r.id === 'low' ? 'Bài cuối! S+I để nhập thế giới anime' : 'Đồng bộ đầy! Bấm S+I', 110); } if (!r) warned = '';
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
  set('full', !!me.full && en, me.full ? (en ? `Bấm S+I, còn ${Math.ceil(me.full / 60)} giây` : lack) : `${n}/3 hệ đã trúng`);
  set('ap', me.ap >= 100 && en, me.ap >= 100 ? (en ? 'Bấm S+I' : lack) : `${Math.floor(me.ap)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm S+I, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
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
  const RELAX = { torso: 0, head: 0, aF: 10, fF: 24, aB: -12, fB: 4, tL: -16, kL: -4, tR: 18, kR: 6 }, CALL = { torso: -3, head: -6, aF: 76, fF: 122, aB: -30, fB: 10 };
  let motes = [];
  return {
    step(t) {
      if (t === 1) { me.ropes = null; motes = Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, r: rnd(36, 90), at: rnd(0, 18) })); }
      if (t < 40) me.pose = { ...IDLE, ...RELAX };
      else if (t < 66) me.pose = mix({ ...IDLE, ...RELAX }, { ...IDLE, ...CALL }, ease((t - 40) / 26));
      else if (t < 112) me.pose = { ...IDLE, ...CALL, fF: 122 + Math.sin(t / 3) * 2 };
      else me.pose = mix({ ...IDLE, ...CALL }, IDLE, ease(clamp((t - 112) / 30, 0, 1)));
      if (t === 44) say('Ra đây.', 50);
      if (t === 68) { const [x, y] = handOf(me); sparks(x, y, '#fff1b0', 14); shake = 8; }
      if (t === 108) { const [x, y] = handOf(me); sparks(x, Math.min(GY - 4, y + 34), '#eef1f7', 9); }
      if (t === 149) { me.pose = { ...IDLE }; me.ropes = null; }
    },
    draw(t) {
      me.draw(); const [x, y] = handOf(me);
      if (t >= 40 && t < 80) for (const m of motes) { const k = clamp((t - 40 - m.at) / 22, 0, 1); if (k <= 0 || k >= 1) continue; const a = m.a + k * 4, r = m.r * (1 - ease(k)); disc(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 3 - k * 1.5, k < .5 ? '#8f74e8' : '#fff1b0'); }
      if (t >= 66 && t < 84) { disc(x, y, 4 + Math.sin(t) * 2, 'rgba(255,241,176,.8)'); ring(x, y, (t - 66) * 3, 2, '#fff1b0'); }
      if (t >= 68 && t < 134) { // hai sợi xích mọc dần từng mắt từ nắm tay
        const k = ease(clamp((t - 68) / 40, 0, 1));
        for (let i = 0; i < 2; i++) { const bx = x + i * 4 - 2, len = (26 + i * 8) * k, sway = Math.sin(t / 7 + i * 2) * 3 * k; if (len > 3) links([[bx, y], [bx + sway, Math.min(GY - 3, y + len)]], .62, k > .95 ? (i ? 'blade' : 'ring') : null, t < 112); }
      } else if (t >= 134) orbit(me, true);
    }
  };
})();

IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
