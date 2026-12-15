// Nhân vật, hiệu ứng và chuyển dạng của Hắc Long. Sân đấu (dau/arena.js) gọi các hàm ở đây.
const FREE = ['idle', 'run', 'guard'];
const HOLE_NAME = { high: 'vai', mid: 'ngực', low: 'bụng', arm: 'bắp tay' };
const mix = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof a[k] === 'number' && k !== 'sw') o[k] = lerp(a[k], b[k], t); return o; };
const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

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
    if (this.passT) this.passT--; if (this.phaseCd) this.phaseCd--;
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
    const e = k[2] || {}, strike = e.hit || e.portal || e.claw || e.dragon; // đòn bung nhanh, lấy đà và thu về thì êm
    const u = clamp(this.ft / Math.min(k[0], strike ? 6 : 16), 0, 1);
    this.pose = mix(this.from, { ...IDLE, ...k[1] }, strike ? ease(u) : inOut(u));
  }
  // thanh côn sau văng theo: đứng yên thì rũ xuống, quay nhanh thì duỗi thẳng theo thanh trước
  swing(before) {
    let p = this.pose; if (p.sw) p = this.pose = { ...p, n: before.n + 24 };
    const speed = Math.abs(p.n - before.n), ext = clamp(Math.max((speed - 2) / 14, p.g), 0, 1);
    const target = mid360(4 + Math.sin(this.life / 16) * 7, p.n, ext);
    this.mv = (this.mv + wrap(target - this.m) * (.2 + ext * .25)) * (.68 - ext * .14); this.m += this.mv;
    this.pose = { ...p, m: this.m };
    // vệt mực: lấy 4 mẫu giữa hai khung cho đường cong liền
    const fast = speed > 9 && !['hit', 'launch', 'down', 'lose'].includes(this.an);
    if (fast) for (let i = 1; i <= 4; i++) { const q = mix(before, this.pose, i / 4); q.m = before.m + wrap(this.m - before.m) * i / 4; const tip = nunPoints(handPos(q, this.form), q).tip; this.tips.push({ x: this.x + tip[0] * this.face, y: GY - this.alt + tip[1], age: (4 - i) / 4 }); }
    for (const t of this.tips) t.age++;
    this.tips = this.tips.filter(t => t.age < 9);
  }
  warpHit(height) { this.passT = 16; this.passY = height === 'high' ? 150 : height === 'low' ? 50 : 105; }
  twist(x, y, k) { // vặn không gian: các vành tròn đồng tâm xoay lệch nhau như bị hút vào một điểm
    const R0 = 46, src = document.createElement('canvas'); src.width = src.height = R0 * 2; src.getContext('2d').drawImage(off, x - R0, y - R0, R0 * 2, R0 * 2, 0, 0, R0 * 2, R0 * 2);
    octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0); octx.imageSmoothingEnabled = false; octx.beginPath(); octx.arc(x, y, R0, 0, 6.284); octx.clip(); octx.clearRect(x - R0, y - R0, R0 * 2, R0 * 2);
    for (let i = 7; i >= 1; i--) { const r = R0 * i / 7; octx.save(); octx.beginPath(); octx.arc(x, y, r, 0, 6.284); octx.clip(); octx.translate(x, y); octx.rotate(k * (8 - i) * .55 * this.face); octx.scale(1 - k * (7 - i) * .06, 1 - k * (7 - i) * .06); octx.drawImage(src, -R0, -R0); octx.restore(); }
    octx.restore();
  }
  ink() {
    for (let i = 1; i < this.tips.length; i++) {
      const a = this.tips[i - 1], b = this.tips[i]; if (Math.hypot(b.x - a.x, b.y - a.y) > 60) continue;
      const k = 1 - b.age / 9; if (k <= 0) continue;
      pline([[a.x, a.y], [b.x, b.y]], Math.max(2, Math.round(k * 6) * 2), this.form === 2 ? '#5a2ba6' : '#161020');
      if (k > .7) pline([[a.x, a.y], [b.x, b.y]], 2, this.form === 2 ? '#e4ccff' : '#f4f2ff');
    }
  }
  draw(tint, alpha) {
    if (alpha !== undefined) return; // bỏ bóng mờ lặp sau lưng: côn đã có vệt mực riêng
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.75)'; if (stop) jx = stop % 2 ? 5 : -5; }
    if (alpha === undefined && !tint) this.ink();
    const s = pixelBody(this.pose, this.form, tint, this.holes, this.life);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    const cy = Math.round(GY - this.alt - (this.passT ? this.passY : 105));
    if (this.passT) this.twist(Math.round(this.x), cy, Math.sin(this.passT / 16 * Math.PI));
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1) * (this.phase ? (this.phase < 24 && this.phase % 6 < 3 ? .95 : .55) : 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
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
function cutStep() {
  const t = ++cut.t; dark = 12;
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
  const x = me.x; add(22, t => { for (let i = 0; i < 3; i++) { const r = t * (16 - i * 3); pline(Array.from({ length: 25 }, (_, k) => [x + Math.cos(k / 24 * 6.283) * r, GY - 90 + Math.sin(k / 24 * 6.283) * r * .6]), Math.max(2, 12 - t / 2 - i * 3), ['#06030a', '#8b4fe0', '#ffffff'][i]); } });
  hurt(me, [40, 420, 18, 'launch', 1]);
}
function serpent(P, w) { // thân rồng: đen viền tím sáng, gai sống lưng
  for (let i = 0; i + 1 < P.length; i++) { const k = .25 + .75 * i / P.length; pline([P[i], P[i + 1]], Math.round(w * k / 2) * 2 + 10, '#9a5cf0'); }
  for (let i = 0; i + 1 < P.length; i++) { const k = .25 + .75 * i / P.length; pline([P[i], P[i + 1]], Math.round(w * k / 2) * 2 + 2, '#06030a'); }
  P.forEach(([x, y], i) => { if (i % 3) return; const k = .25 + .75 * i / P.length; pline([[x, y - w * k * .5], [x - 7, y - w * k]], 4, '#06030a'); g.fillStyle = '#8b4fe0'; g.fillRect(x - 2, y - 2, 4, 4); });
}
function speed(cx, cy, col, t, r0) { for (let i = 0; i < 46; i++) { const a = i * .137 + (t % 5) * .02 * (i % 3), r = r0 + (i * 61 + t * 23) % 120; line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * 620, cy + Math.sin(a) * 620, 1 + i % 3, col); } }
function figure(k, footY, opt, holes, t, form) { // dựng nhân vật phóng to giữa màn hình
  const s = pixelBody({ ...IDLE, torso: -4, aF: -48, fF: -12, aB: 50, fB: 100, tL: -20, tR: 22 }, form, null, holes, t, { unarmed: 1, ...opt });
  g.drawImage(s, 400 - SX * k, footY - SY * k, LOW_W * k, LOW_H * k);
  return SPOTS.map(q => ({ type: q.type, r: q.r * k, x: 400 + (q.x - SX) * k, y: footY + (q.y - SY) * k }));
}
function cutDraw() {
  const t = cut.t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const fill = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  if (t <= 34) { // 1. cận mặt, kính lóe
    fill('#06030a'); speed(400, 225, '#2a1d45', t, 260);
    const k = 7 + t * .035; g.drawImage(HEADS[1][0], 400 - 34 * k, 235 - 34 * k, HW * k, HH * k);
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
      g.fillStyle = '#c8342b'; g.fillRect(x - 26, 326, 390, 92); g.fillStyle = '#f4e6d8'; g.font = '900 38px "Segoe UI",sans-serif'; g.fillText('HẮC LONG HƯ KHÔNG', x, 372, 350); g.font = '700 18px "Segoe UI",sans-serif'; g.fillText('NHẬP THỂ · FORM HƯ KHÔNG', x, 402); }
  }
  g.restore();
}
function ultStep() { }
function ultDraw() { }

/* ---------- sự kiện của chiêu ---------- */
function brush(a, a0, a1, r) { // nét mực giờ do Actor.ink() vẽ theo đúng đầu côn
  return;
  const x = a.x + a.pose.x * a.face, y = GY - 115 - a.alt, f = a.face;
  add(14, t => { const n = 12, P = Array.from({ length: n + 1 }, (_, i) => { const q = lerp(a0, a1, i / n) * R, rr = r * (1 + t * .02); return [x + Math.cos(q) * rr * f, y + Math.sin(q) * rr]; });
    g.globalAlpha = 1 - t / 15; for (let i = 0; i < n; i++) pline([P[i], P[i + 1]], Math.max(2, Math.round(Math.sin((i + .5) / n * Math.PI) * 14 / 2) * 2), '#161020'); g.globalAlpha = 1; });
}
function sealMark(x, y) {
  add(34, t => { const s = t < 5 ? 46 - t * 4 : 28; g.globalAlpha = t > 24 ? (34 - t) / 10 : 1; box(x - s / 2, y - s / 2, s, s, '#c8342b', '#7d1d17'); g.fillStyle = '#f4e6d8'; const u = s / 14; for (const [a, b, c, d] of [[3, 3, 8, 2], [6, 3, 2, 8], [3, 6, 8, 2], [3, 10, 8, 2], [9, 8, 2, 2]]) g.fillRect(x - s / 2 + a * u, y - s / 2 + b * u, c * u, d * u); g.globalAlpha = 1; });
}
function dragonHead(x, y, f, s = 1) {
  const R0 = Math.max(8, 56 * s); g.save(); g.globalAlpha *= .9; // hào quang tím để đầu rồng nổi trên nền tối
  for (const [r, c] of [[R0, 'rgba(139,79,224,.28)'], [R0 * .7, 'rgba(210,173,255,.3)']]) disc(x + 8 * f * s, y - 4 * s, r * .9, c);
  g.restore();
  const P = pts => { g.beginPath(); pts.forEach(([px, py], i) => { const q = [Math.round(x + px * f * s), Math.round(y + py * s)]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.fill(); };
  g.fillStyle = '#161020'; P([[-30, -22], [10, -28], [50, -10], [20, -4], [-4, 0], [22, 10], [46, 22], [8, 30], [-30, 18]]);
  pline([[x - 14 * f * s, y - 22 * s], [x - 36 * f * s, y - 46 * s]], 8, '#161020'); pline([[x + 2 * f * s, y - 26 * s], [x - 8 * f * s, y - 52 * s]], 6, '#161020');
  g.fillStyle = '#ffffff'; for (const tx of [10, 24, 38]) P([[tx, -5], [tx + 6, -5], [tx + 3, 4]]);
  g.fillStyle = '#c79bff'; g.fillRect(Math.round(x + 4 * f * s) - 3, Math.round(y - 16 * s) - 3, 7, 6);
}
function portalFx(x, y, r, life) {
  add(life, t => { const q = r * Math.min(1, t / 5, (life - t) / 5); if (q <= 1) return; disc(x, y, q + 3, '#43207e'); disc(x, y, q, '#050208'); for (let i = 0; i < 16; i++) { const a = i * .45 + t / 4, rr = q * (1 - i / 18); g.fillStyle = i < 8 ? '#c79bff' : '#8b4fe0'; g.fillRect(x + Math.cos(a) * rr - 2, y + Math.sin(a) * rr - 2, 4, 4); } });
}
function fire(a, e) {
  const tg = dm, f = a.face, chest = () => [tg.x, GY - 110 - (tg.alt || 0)];
  if (e.say) say(e.say); if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.lunge) a.x = clamp(a.x + e.lunge * f, 70, W - 70);
  if (e.brush) brush(a, ...e.brush);
  let got = 0;
  if (e.hit) { const hp = tg.hp; hurt(a, e.hit); got = tg.hp < hp; }
  if (e.seal && got) sealMark(...chest());
  if (e.streak) add(9, t => { for (let i = 0; i < 6; i++) pline([[a.x - f * (20 + i * 9 + t * 6), GY - 20 - i * 26], [a.x - f * (100 + i * 12), GY - 20 - i * 26]], 2, 'rgba(235,235,250,.75)'); });
  if (e.claw) { const x = a.x + 60 * f; add(20, t => { for (let i = 0; i < 3; i++) { const bx = x + i * 26 * f, h = 230 * ease(Math.min(1, (t + 3) / 9)); g.globalAlpha = t > 12 ? (20 - t) / 8 : 1; pline([[bx - 20 * f, GY], [bx + 14 * f, GY - h * .5], [bx - 8 * f, GY - h]], 12, '#161020'); pline([[bx - 12 * f, GY - 10], [bx + 14 * f, GY - h * .5]], 4, '#8b4fe0'); } g.globalAlpha = 1; }); }
  if (e.dragon) { // đầu rồng lao ra; dragon 2 = hai đợt của tuyệt kỹ
    const big = e.dragon === 2 ? 1.6 : 1, x0 = a.x + 30 * f, y = GY - 115; let done = 0;
    add(34, t => { const x = x0 + Math.min(t * 17, 420) * f; const P = Array.from({ length: 12 }, (_, i) => [lerp(x0, x, i / 11), y + Math.sin(i * .9 - t / 3) * 16]); g.globalAlpha = t > 26 ? (34 - t) / 8 : 1; pline(P, 16 * big, '#161020'); pline(P, 4, '#5b4a7a'); dragonHead(x, y, f, big); g.globalAlpha = 1; },
      t => { const x = x0 + Math.min(t * 17, 420) * f; if (!done && Math.abs(tg.x - x) < 46 * big) { done = 1; hurt(a, e.dragon === 2 ? [90, 9999, 2, 0, 1] : [150, 9999, 8, 'down', 1]); shake = 14; sealMark(...chest()); } });
  }
  if (e.finale) { // tuyệt kỹ: cú nghiền cuối, thêm sát thương theo số lỗ
    const dmg = Math.min(250, 130 + 30 * Object.keys(a.holes).length);
    add(34, t => { const [x, y] = chest(), o = t < 16 ? 110 - t * 6 : 12; dragonHead(x - o, y - o * .6, 1, 2); dragonHead(x + o, y + o * .6, -1, 2); },
      t => { if (t === 16) { flash = 10; shake = 28; hurt(a, [dmg, 9999, 10, 'launch', 1]); crack(tg.x, true); debris(tg.x, GY - 8, 18); } });
  }
  if (e.portal) { // côn đâm vào lỗ, chui ra cạnh đối thủ
    let k = e.portal;
    if (!a.holes[k]) { say(`Chưa có lỗ ${HOLE_NAME[k]}, dùng lỗ ngực`, 50); k = 'mid'; }
    const x = clamp(tg.x + (k === 'mid' ? 70 * f : 0), 40, W - 40), y = k === 'high' ? GY - 215 : k === 'low' ? GY - 8 : GY - 115;
    const to = () => [tg.x, GY - (k === 'high' ? 150 : k === 'low' ? 30 : 110) - (tg.alt || 0)];
    portalFx(x, y, 24, 24);
    add(18, t => { const u = Math.sin(clamp(t / 14, 0, 1) * Math.PI), [tx, ty] = to(), ex = lerp(x, tx, u), ey = lerp(y, ty, u); pline([[x, y], [ex, ey]], 8, '#3a262d'); pline([[ex, ey], [ex, ey]], 10, '#cfd3de'); },
      t => { if (t === 7) { hurt(a, [90, 9999, 4, k === 'low' ? 'down' : 0, 1]); sparks(...to(), '#c79bff', 12); } });
  }
  if (e.tail) { // long vĩ từ lỗ bụng
    if (!a.holes.low) { say('Chưa có lỗ bụng', 50); return; }
    add(16, t => { const x = a.x + 10 * a.face, y = GY - 70, q = ease(Math.min(1, t / 6)); const P = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [x + u * 230 * q * a.face, y + Math.sin(u * 3 - t / 2) * 34 * u]; }); g.globalAlpha = t > 10 ? (16 - t) / 6 : 1; for (let i = 0; i < 11; i++) pline([P[i], P[i + 1]], 22 - i * 2 + 2, '#161020'); g.globalAlpha = 1; },
      t => { if (t === 5) { hurt(a, [130, 240, 8, 'down']); shake = 12; } });
  }
  if (e.phase) { a.phase = e.phase; a.phaseCd = 260; portalFx(a.x, GY - 132, 16, 14); }
  if (e.suck) { // hút đối thủ vào xoáy rồi nhả ra sau lưng
    const x0 = tg.x, y0 = GY - 110; let got = 0;
    add(30, t => { const u = clamp(t / 14, 0, 1), hx = a.x + 20 * a.face, hy = GY - 130; if (t > 15 && !got) return;
      for (let arm = 0; arm < 4; arm++) pline(Array.from({ length: 16 }, (_, i) => { const q = i / 15, ang = arm * 1.571 + q * 5 - t * .5, r = (1 - q) * 80 * (1 - u * .5); return [lerp(x0, hx, q * u) + Math.cos(ang) * r, lerp(y0, hy, q * u) + Math.sin(ang) * r]; }), arm % 2 ? 4 : 2, arm % 2 ? '#8b4fe0' : '#06030a'); },
      t => { if (t === 14) { const hp = tg.hp; hurt(a, [35, 270, 0, 'launch', 1]); got = tg.hp < hp; if (got) { tg.x = clamp(a.x - 100 * a.face, 80, W - 80); portalFx(tg.x, GY - 120, 40, 18); shake = 12; flash = 3; } } });
  }
  if (e.warp) { // bước hư không: ra sau lưng đối thủ, hoặc lùi nếu đang giữ phím lùi
    const from = a.x, held = (key.D ? 1 : 0) - (key.A ? 1 : 0), side = tg.x > a.x ? 1 : -1;
    a.x = clamp(held && held !== side ? a.x + held * 200 : tg.x + side * 90, 70, W - 70); a.face = tg.x > a.x ? 1 : -1; a.cd = 40;
    portalFx(from, GY - 110, 34, 18); portalFx(a.x, GY - 110, 34, 18);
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
  if (me.form === 2 && SP.includes(n) && me.an === n && me.i === 0 && me.holes.arm) { portalFx(dm.x, GY - 115, 18, 14); me.play('idle'); return; }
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
function paintStage(cv, sky, sun, far, ground) {
  const q = cv.getContext('2d'); sky.forEach((c, i) => { q.fillStyle = c; q.fillRect(0, i * 70, W, 450); });
  q.fillStyle = sun; q.beginPath(); q.arc(620, 110, 40, 0, 6.284); q.fill();
  for (let i = 0; i < 9; i++) { const x = i * 100 - 30, h = 90 + (i * 53) % 90; q.fillStyle = far[i % 2]; for (let y = 0; y < h; y += 6) q.fillRect(x + y * .7, GY - 22 - h + y, 6 + (h - y) * .1 + y * .9, 6); }
  q.fillStyle = ground[0]; q.fillRect(0, GY - 22, W, 90); q.fillStyle = ground[1]; q.fillRect(0, GY - 22, W, 4);
}
function stage() {
  paintStage(bgc, ['#cfc9bc', '#d8d2c4', '#e0d9ca', '#e4ddcf', '#e6dfd1', '#e6dfd1'], '#c8342b', ['#8d887f', '#a8a296'], ['#4a454d', '#6b6570']);
  paintStage(bgc2, ['#0b0620', '#150a35', '#22104a', '#2b1650', '#3a1f5c', '#3a1f5c'], '#8b4fe0', ['#120c22', '#1b1232'], ['#1a1038', '#7b5cd6']);
}
function buttons() { }
function panel() { }
function hud() { }
IMG.decode().then(() => { });
