// Nhân vật, hiệu ứng, chuyển dạng và cảnh phim của Nhiệm. Sân đấu (dau/arena.js) gọi các hàm ở đây.
const FREE = ['idle', 'run', 'guard'];
const mix = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t); return o; };
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const rimCv = document.createElement('canvas'); rimCv.width = BW; rimCv.height = BH; const rimCx = rimCv.getContext('2d');
function rim(s, x, y, face, col) { // dạng 2: quầng điện 1 pixel bao ngoài nét viền
  rimCx.globalCompositeOperation = 'source-over'; rimCx.clearRect(0, 0, BW, BH); rimCx.drawImage(s, 0, 0); rimCx.globalCompositeOperation = 'source-in'; rimCx.fillStyle = col; rimCx.fillRect(0, 0, BW, BH);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.save(); g.translate(x + dx, y + dy); g.scale(face, 1); g.drawImage(rimCv, -SX, -SY); g.restore(); }
}
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.cd = 0; this.rescue = 1; this.life = 0; this.hist = []; this.pose = { ...IDLE }; this.play('idle'); }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; this.blow = 0; }
  step() {
    // chiêu ẩn thân (Nhím Cuộn, Bão Gai) gắn với một hiệu ứng: hiệu ứng bị xoá giữa chừng (địch phá combo) thì hiện lại ngay
    if (this.busy && !fx.includes(this.busy)) { this.busy = null; const k = (this.set()[this.an].k || [])[this.i]; if (k && k[2] && (k[2].roll || k[2].storm || k[2].clones || k[2].zigzag)) { this.pose = { ...this.pose, al: 1 }; this.play('idle'); } }
    const a = this.set()[this.an]; this.t++; this.life++;
    if (a.f) { const q = { ...IDLE, ...a.f(this.t) }; this.pose = this.t < 14 ? mix(this.pose, q, .22) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; const ev = a.k[this.i][2]; this.blow = 0; HITDIR = null;
      if (ev) { if (ev.hit) { const to = { ...IDLE, ...a.k[this.i][1] }; this.blow = 1; kickArc(this, this.from, to); } fire(this, ev); HITDIR = null; }
    }
    const k = a.k[this.i]; this.ft++;
    this.pose = STYLE.tween(mix, this.from, { ...IDLE, ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (this.blow) this.pose = this.ft === 1 ? mix(this.from, { ...IDLE, ...k[1] }, .94) : { ...IDLE, ...k[1], torso: (k[1].torso ?? IDLE.torso) - Math.max(0, 4 - this.ft) * 2 }; // khung trúng đòn: chân đã duỗi hết, mũi giày nằm trên người địch (hình khựng ở đúng khung này)
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const s = pixelBody(this.pose, this.form, tint), X0 = Math.round(this.x + jx), Y0 = GY - Math.round(this.alt) - s.lift, k = 1 / SPRK;
    // lớp nháp chung giữ bản phóng to như mọi nhân vật khác: cảnh tuyệt kỹ của đối thủ chép hình từ đây
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(X0, GY); octx.scale(this.face, 1); octx.drawImage(s, -SX * k, -SY * k, BW * k, BH * k); octx.restore();
    // trên sân dán 1:1, không qua bước thu nhỏ và gom màu, nên từng pixel là pixel của ảnh mẫu
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1);
    if (!tint && this.form === 2) rim(s, X0, Y0, this.face, '#4ca1e0');
    g.save(); g.translate(X0, Y0); g.scale(this.face, 1); g.drawImage(s, -SX, -SY); g.restore();
    g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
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
function gainAp(a, tag) { a.ap = Math.min(100, a.ap + (tag ? 12 : 5)); }
function route(a = me) {
  if (a.form !== 1) return null;
  if (a.rescue && a.hp > 0 && a.hp <= 350) return { id: 'low', cost: 0 };
  if (a.ap >= 100 && a.en >= 100) return { id: 'ap', cost: 100 };
  return null;
}
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Chưa đủ năng lượng', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: 0 }; fx = []; buf = null; stop = 0;
}
/* ---------- tuyệt kỹ (cảnh phim) ----------
   Phá Rào Âm Thanh: 0 ngưng thời gian · 60 chớp quanh 8 chỗ, đá treo lơ lửng · 300 quay về · 330 sóng âm, mọi cú cùng trúng · 360 chốt · 420 hết */
const S_BLINK = 60, S_BACK = 300, S_WAVE = 330, S_BOOM = 360, S_END = 420;
const SPOTS = Array.from({ length: 8 }, (_, i) => ({ side: i % 2 ? 1 : -1, d: 66 + (i * 37) % 60, alt: [0, 70, 130, 20, 100, 0, 150, 40][i], kick: i % 4 }));
const SOUND_KICKS = [
  { ...KICK }, { ...KICK, torso: -30, tR: 146, kR: 142 },
  { ...KICK, torso: -22, tR: 118, kR: 104, tL: 20, kL: -60, air: 1 }, { ...KICK, torso: -8, tR: 100, kR: 92, tL: -12, kL: -50, air: 1 }];
function startSound(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; dm.face = -f;
  a.alt = dm.alt = a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { kind: 'sound', t: 0, f, x0: a.x, cx: clamp(dm.x, 160, W - 160), marks: [], prints: [] };
  $('name').textContent = 'Phá Rào Âm Thanh';
}
function soundStep() {
  const u = ult, t = ++u.t, a = me; a.life++;
  if (t === 2) say('Phá rào âm thanh.', 70);
  if (t < S_BLINK) { a.pose = mix(a.pose, { ...IDLE, torso: 20, head: -8, ...LOW, aB: 30, fB: 100, aF: -70, fF: -40, eye: 1 }, .2); if (t === 40) { shake = 14; flash = 6; } }
  if (t >= S_BLINK && t < S_BACK) { // mỗi 30 khung chớp tới một chỗ quanh địch, đá một cú rồi để vệt đá treo lại
    const i = (t - S_BLINK) / 30 | 0, k = (t - S_BLINK) % 30, s = SPOTS[i];
    if (k === 0) {
      a.x = clamp(u.cx + s.side * s.d, 70, W - 70); a.alt = s.alt; a.face = s.side > 0 ? -1 : 1;
      a.pose = { ...IDLE, ...SOUND_KICKS[s.kick], eye: 1 }; shake = 4;
      u.prints.push([a.x, a.face, t]);
      u.marks.push({ x: u.cx - a.face * 14, y: GY - 76 - s.alt * .55, f: a.face, r: 34 + s.kick * 6, born: t, hit: 0 });
    }
  }
  if (t === S_BACK) { a.x = u.x0; a.alt = 0; a.face = u.f; a.pose = { ...IDLE, ...STANCE, eye: 1 }; say('Giờ mới nghe thấy.', 70); }
  if (t > S_BACK) a.pose = mix(a.pose, { ...IDLE, ...STANCE, eye: 1 }, .1);
  if (t >= S_WAVE && t < S_WAVE + 24 && (t - S_WAVE) % 2 === 0) { // 12 nhát trong 24 khung: mỗi vệt đá treo nổ một lần
    const m = u.marks[((t - S_WAVE) / 2 | 0) % u.marks.length]; m.hit = t;
    hurt(a, [12, 9999, 0, 0, 1]); sparks(m.x, m.y, '#e9f8ff', 10); shake = 10; dm.x = clamp(u.cx + Math.sin(t) * 6, 70, W - 70);
  }
  if (t === S_BOOM) { flash = 20; shake = 40; hurt(a, [70, 9999, 14, 'launch', 1]); say(''); }
  if (dm.hurtT) dm.hurtT--;
  if (t >= S_WAVE) dm.step(); // trước đó thời gian của địch đứng yên
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (flash) flash--; if (shake) shake--; if (dark) dark--; if (cam.t > 0) cam.t--; if (sayT && !--sayT) say('');
  if (t >= S_END) { ult = null; fx = []; a.alt = 0; a.pose = { ...a.pose, x: 0 }; a.play('idle'); $('name').textContent = ''; }
}
function soundDraw() {
  const u = ult, t = u.t, a = me, cold = t < S_WAVE ? Math.min(1, t / 20) : clamp((S_BOOM - t) / 30, 0, 1);
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  const fillAll = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  g.drawImage(bgc, 0, 0);
  if (cold) { fillAll(`rgba(30,80,150,${.45 * cold})`); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(220,240,255,${.5 * cold})`; g.fillRect((i * 137) % W, 40 + (i * 89) % 340, 2, 2); } } // bụi đứng yên giữa không trung
  // dấu chân phát sáng ở chỗ vừa chớp tới
  for (const [x, f, b] of u.prints) { const o = clamp(1 - (t - b) / 200, .25, 1) * (t < S_BOOM ? 1 : clamp((S_END - t) / 40, 0, 1)); g.globalAlpha = o; box(x - 10 * f - 4, GY - 3, 9, 3, '#7fd8ff'); box(x + 6 * f - 4, GY - 3, 9, 3, '#7fd8ff'); g.globalAlpha = 1; }
  dm.draw();
  // tàn ảnh ở các chỗ đã chớp qua
  if (t >= S_BLINK && t < S_BACK) u.prints.forEach(([x, f, b], i) => { if (i === u.prints.length - 1) return; const k = SPOTS[i]; const keep = [a.x, a.face, a.alt, a.pose]; a.x = x; a.face = f; a.alt = k.alt; a.pose = { ...IDLE, ...SOUND_KICKS[k.kick] }; a.draw('rgb(150,225,255)', .22); [a.x, a.face, a.alt, a.pose] = keep; });
  a.draw();
  // vệt đá treo lơ lửng: trăng khuyết trắng xanh, nổ khi sóng âm tới
  for (const m of u.marks) {
    if (m.hit && t - m.hit > 8) continue; const pop = m.hit ? (t - m.hit) / 8 : 0, wob = m.hit ? 0 : Math.sin(t / 5 + m.r) * 1.5;
    const P = Array.from({ length: 9 }, (_, j) => { const q = -1.1 + j / 8 * 2.2; return [m.x + m.f * Math.cos(q) * m.r * (1 + pop), m.y + Math.sin(q) * m.r * .7 * (1 + pop) + wob]; });
    g.globalAlpha = 1 - pop; pline(P, 8, '#1a3a5c'); pline(P, 5, '#7fd8ff'); pline(P, 2, '#ffffff'); g.globalAlpha = 1;
  }
  // sóng âm: những vòng tròn nở ra từ chỗ Nhiệm đứng
  if (t >= S_WAVE - 4 && t < S_BOOM + 30) for (let i = 0; i < 4; i++) { const r = (t - S_WAVE + 4 - i * 6) * 22; if (r > 0 && r < 900) { g.globalAlpha = clamp(1 - r / 900, 0, 1); ring(a.x, GY - 70, r, 6 - i, i % 2 ? '#ffffff' : '#7fd8ff'); g.globalAlpha = 1; } }
  if (t === 40) ring(a.x, GY - 70, 60, 8, '#ffffff');
  for (const q of fx) q.draw(q.t);
  // viền điện ảnh và tên chiêu
  const bar_ = 46 * ease(clamp(t / 30, 0, 1)) * clamp((S_END - t) / 30, 0, 1);
  g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar_); g.fillRect(-60, H - bar_, W + 120, bar_ + 60);
  if (t > S_BACK && t < S_BOOM) {
    const x = lerp(-420, 30, ease(clamp((t - S_BACK) / 12, 0, 1)));
    g.textAlign = 'left'; g.fillStyle = 'rgba(37,82,184,.9)'; g.fillRect(x - 40, 326, 420, 62); g.fillStyle = '#ffffff'; g.font = '900 34px "Segoe UI",sans-serif'; g.fillText('PHÁ RÀO ÂM THANH', x, 369, 370);
  }
  if (t === S_BOOM + 1 || t === S_BOOM + 2) { g.globalCompositeOperation = 'difference'; fillAll('#ffffff'); g.globalCompositeOperation = 'source-over'; }
  if (flash) fillAll(`rgba(235,248,255,${Math.min(.85, flash / 12)})`);
  g.restore();
}
function ultStep() { if (ult.kind === 'sound') return soundStep(); if (ult.kind === 'mach') return machStep(); ult = null; }
function ultDraw() { if (ult.kind === 'sound') soundDraw(); else if (ult.kind === 'mach') machDraw(); }

/* ---------- sự kiện của chiêu ---------- */
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
const last = () => fx[fx.length - 1];
const kept = (a, n) => a.an === n && a.hp > 0; // hiệu ứng chỉ chạy khi người ra chiêu còn đang ở đúng chiêu đó
// quả cầu gai bạc của Nhím Cuộn
function spikeBall(x, y, r, spin) {
  x = Math.round(x); y = Math.round(y);
  const sp = (w, c, r0, r1) => { for (let i = 0; i < 14; i++) { const n = spin + i / 14 * 6.283, cx = Math.cos(n), cy = Math.sin(n); line(x + cx * r0, y + cy * r0, x + cx * r1, y + cy * r1, w, typeof c === 'function' ? c(i) : c); } };
  sp(7, OUT, r - 4, r + 12); disc(x, y, r + 2, OUT); disc(x, y, r, HAIR[3]); disc(x - 3, y - 3, r - 5, HAIR[2]); disc(x - 7, y - 7, r - 13, HAIR[1]);
  sp(3, i => i % 2 ? HAIR[0] : HAIR[1], r - 2, r + 10);
  disc(x - 9, y - 10, 3, '#ffffff');
}
// vệt bạc thẳng đứng: người chạy nhanh tới mức chỉ còn một vệt
function blur(x, h, c) { for (let i = 0; i < 5; i++) pline([[x - i * 3, GY - 8 - i * 4], [x - i * 3, GY - h + i * 6]], i ? 2 : 6, i ? 'rgba(233,248,255,.5)' : c); }
function fire(a, e) {
  const f = a.face, tg = dm, col = HUE(a.form);
  if (e.say) say(e.say); if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.sound) return startSound(a);
  if (e.mach) return startMach(a);
  if (e.lunge) a.x = clamp(a.x + e.lunge * f, 70, W - 70);
  if (e.slip) a.slide = e.slip * f;
  let got = 0; if (e.hit) { const hp = tg.hp; hurt(a, e.hit); got = tg.hp < hp; }
  if (e.streak) add(9, t => { for (let i = 0; i < 6; i++) pline([[a.x - f * (20 + i * 9 + t * 6), GY - 20 - i * 26], [a.x - f * (100 + i * 12), GY - 20 - i * 26]], 2, 'rgba(235,245,255,.75)'); });
  if (e.flurry) { // Liên Hoàn Cước: quạt chân tàn ảnh trước mặt
    const x0 = a.x;
    add(22, t => { g.globalAlpha = t > 14 ? (22 - t) / 8 : 1; for (let i = 0; i < 5; i++) { const y = GY - 70 - i * 16 + Math.sin(t / 2 + i) * 6, r = 60 + i * 6, k = clamp((t - i * 3) / 5, 0, 1); if (!k) continue;
      const P = Array.from({ length: 7 }, (_, j) => { const n = (-.9 + j / 6 * 1.2) * k; return [x0 + f * (30 + Math.cos(n) * r), y + Math.sin(n) * r * .45]; }); pline(P, 6, col[0]); pline(P, 2, '#ffffff'); } g.globalAlpha = 1; });
  }
  if (e.twister) { // Cước Lốc Xoáy: lốc gió cuốn quanh người, bốc lên
    add(28, t => { const x = a.x, u = t / 28; g.globalAlpha = 1 - u * .8;
      for (let k = 0; k < 6; k++) { const y = GY - 16 - k * 30 - u * 40, rx = 26 + k * 9, ry = 6 + k * 1.5;
        for (let i = 0; i < 10; i++) { const n = i / 10 * 6.283 + t * .5 + k; if (Math.sin(n) < 0) continue; pline([[x + Math.cos(n) * rx, y + Math.sin(n) * ry], [x + Math.cos(n + .4) * rx, y + Math.sin(n + .4) * ry]], k % 2 ? 2 : 4, k % 2 ? '#ffffff' : col[0]); } }
      g.globalAlpha = 1; });
  }
  if (e.pass) { // Lướt Ảnh: xuyên qua người địch, ra sau lưng, để lại năm tàn ảnh
    const x0 = a.x, x1 = clamp(tg.x + 90 * f, 70, W - 70), shots = []; let hit = 0;
    add(26, t => { shots.forEach((q, i) => { const keep = [a.x, a.pose, a.alt]; a.x = q[0]; a.pose = q[1]; a.alt = 0; a.draw('rgb(150,225,255)', (.1 + i * .07) * (1 - t / 26)); [a.x, a.pose, a.alt] = keep; }); },
      t => { if (t > 6 || !kept(a, 'u')) return;
        const px = a.x; a.x = lerp(x0, x1, ease(t / 6)); if (shots.length < 5) shots.push([px, a.pose]);
        if (!hit && ((px - tg.x) * (a.x - tg.x) <= 0 || t === 6 && inBox(tg, a.x, 80))) { hit = 1; hurt(a, [60, 9999, 4, 0, 1]); }
        if (t === 6) { a.face = tg.x >= a.x ? 1 : -1; dust(a.x, GY, 6, f, 6); } });
  }
  if (e.roll) { // Nhím Cuộn: cuộn thành quả cầu gai bạc lăn tới, đâm nhiều nhát
    let gone = 0, n = 0, cd = 0, spin = 0; const R = 24;
    add(44, t => { if (kept(a, 'su')) { for (let i = 1; i <= 3; i++) pline([[a.x - f * (R + i * 10), GY - R - 12 + i * 8], [a.x - f * (R + 40 + i * 14), GY - R - 12 + i * 8]], 2, 'rgba(233,248,255,.6)'); spikeBall(a.x, GY - R - 2, R, spin); } },
      t => { if (!kept(a, 'su')) return; const sp = n > 0 && n < 6 ? 3 : 13;
        if (gone < 320) { const nx = clamp(a.x + sp * f, 70, W - 70); gone += nx === a.x ? 320 : Math.abs(nx - a.x); a.x = nx; spin += sp * f / R; }
        if (cd > 0) cd--; else if (n < 6 && inBox(tg, a.x, 54, 120)) { n++; cd = 5; hurt(a, n < 6 ? [16, 9999, 1, 0, 1] : [40, 9999, 6, 'down', 1]); sparks(tg.x, GY - 60, '#e9f8ff', 7); }
        if (t % 4 === 0) dust(a.x, GY, 2, -f, 5); });
    a.busy = last();
  }
  fire2(a, e);
  if (e.storm) { // Bão Gai: chạy vòng quanh địch thành lốc, gai bắn vào trong
    const cx = clamp(tg.x, 150, W - 150), f0 = f; let n = 0;
    add(74, t => { if (!kept(a, 'wi')) return; const u = Math.min(1, t / 10);
      for (let k = 0; k < 7; k++) { const y = GY - 14 - k * 30, rx = (90 + k * 8) * u, ry = 10 + k * 2;
        for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283 + t * .45 + k * .7; pline([[cx + Math.cos(q) * rx, y + Math.sin(q) * ry], [cx + Math.cos(q + .25) * rx, y + Math.sin(q + .25) * ry]], k % 2 ? 2 : 4, k % 2 ? 'rgba(255,255,255,.7)' : col[0]); } }
      blur(a.x, 170, HAIR[1]); },
      t => { if (!kept(a, 'wi')) return; a.x = clamp(cx + Math.cos(t * .42) * 110 * -f0, 70, W - 70);
        if (t % 7 === 3 && n < 8) { n++; const q = n * 2.2, sx = cx + Math.cos(q) * 110, sy = GY - 40 - n * 14;
          add(8, k => { const v = k / 8; pline([[lerp(sx, tg.x, v), lerp(sy, GY - 80, v)], [lerp(sx, tg.x, v) + (sx - tg.x) * .12, lerp(sy, GY - 80, v) + (sy - GY + 80) * .12]], 4, HAIR[0]); });
          if (inBox(tg, cx, 160, 220)) hurt(a, [12, 9999, 0, 0, 1]); }
        if (t === 64) { if (inBox(tg, cx, 160, 260)) hurt(a, [50, 9999, 6, 'launch', 1]); flash = 6; shake = 18; ring(cx, GY - 90, 120, 8, col[1]); }
        if (t === 72) { a.x = clamp(cx - 100 * f0, 70, W - 70); a.face = tg.x >= a.x ? 1 : -1; } });
    a.busy = last();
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
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an), last = 4;
    if (me.an === 'jump') return me.set().kj && go('kj');
    if (m) { if (+m[1] < last && me.set()['j' + (+m[1] + 1)]) buf = 'j' + (+m[1] + 1); return; }
    if (free) { aim(); go('j1'); } return;
  }
  const cancel = /^j\d$|^sj$/.test(me.an) && me.landed && (SP.includes(n) || n === 'i' || n === 'wi' || n === 'dash');
  if (!free && !cancel) return;
  const cost = me.form === 1 ? (n === 'i' || n === 'wi' ? 100 : 0) : (n === 'si' ? 300 : n === 'i' ? 100 : 0);
  if (!me.set()[n]) return;
  if (me.en < cost) return say('Chưa đủ năng lượng', 50);
  me.en -= cost;
  if (free) { if (n !== 'dash') aim(); else { const d = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (d) me.face = d; } } else { settle(); aim(); }
  go(n);
}

/* ---------- sân ---------- */
const NHIEM1 = { sky: ['#2b2f4a', '#3a3a5c', '#54476b', '#7a5873', '#a86f72', '#cf8d72'], sun: [610, 212, 46, '#f3c58e'], far: '#4a3f5f', near: '#2c2a42', win: ['#e9b872', '#5e5a7c'], lit: .36, ground: ['#3a3642', '#57505c', '#48424f'] };
const NHIEM2 = { sky: ['#060a16', '#0a1224', '#0f1b34', '#152645', '#1c3256', '#243f66'], sun: [610, 96, 30, '#bfeaff'], far: '#0f1c33', near: '#08101f', win: ['#7fd8ff', '#3f7fd6'], lit: .42, ground: ['#0b1426', '#7fd8ff', '#1c3256'], star: '#bfeaff' };
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, NHIEM1); STYLE.stage(bgc2, NHIEM2); } // sân chung: shared/style.js, chỉ đổi bảng màu
function buttons() { }
function panel() { }
function hud() { }
IMG.decode().then(() => { stage(); reset(1); boot(); });

/* ---------- trang thử riêng: sân đấu cắt bỏ từ dòng IMG.decode().then ở trên trở xuống ---------- */
const M1 = [['J', 'j', 'Đá liên hoàn'], ['S+J', 'sj', 'Xoạc'], ['U', 'u', 'Lướt Ảnh'], ['W+U', 'wu', 'Cước Lốc Xoáy'], ['S+U', 'su', 'Nhím Cuộn'], ['I', 'i', 'Phá Rào Âm Thanh'], ['W+I', 'wi', 'Bão Gai'], ['L', 'dash', 'Lướt'], ['S+I', 'tf', 'Biến hình Nhím Bạc']];
const M2 = [['J', 'j', 'Siêu Thanh Cước'], ['S+J', 'sj', 'Xoạc Điện'], ['K J', 'kj', 'Cước Trên Không'], ['U', 'u', 'Âm Bạo Bộ'], ['W+U', 'wu', 'Gai Thăng Thiên'], ['S+U', 'su', 'Vạn Gai'], ['I', 'i', 'Thất Ảnh'], ['S+I', 'si', 'Tuyệt Đối Vận Tốc'], ['L', 'dash', 'Thuấn Bộ']];
let slow = 0, acc = 0, lastT = 0, shownForm = 0;
const reset0 = reset;
reset = form => { reset0(form); dm.label = 'Bao cát'; dm.hp = 1000; shownForm = 0; }; // bao cát: không có AI
buttons = function () {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Nhiệm · Dạng 1: Tốc độ' : 'Nhiệm · Dạng 2: Nhím Bạc Siêu Thanh';
  const mk = (k, l, f) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); e.onclick = () => { f(); e.blur(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => { if (n === 'tf') { me.ap = 100; me.en = Math.max(me.en, 100); } if (n === 'si') me.en = 300; act(n); }));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', () => { me.en = 300; me.ap = 100; }); mk('T', 'Xem chậm', () => { slow = !slow; });
};
// trọng tài đơn giản cho trang thử; trong sân đấu, trọng tài chung thay hàm này
hurt = function (a, [dmg, range, kb, kind, all]) {
  const v = a === me ? dm : me, d = (v.x - a.x) * a.face;
  if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || (v.pose.al ?? 1) < .05 || v.an === 'dash') return;
  if (kind === 'stun' || kind === 'soft') kind = 0; dmg = Math.round(dmg);
  v.hp = Math.max(60, v.hp - dmg); a.en = Math.min(300, a.en + 4 + dmg * .12); if (a === me) gainAp(me); a.landed = 1;
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face; v.x = clamp(v.x - kb * 1.6 * v.face, 70, W - 70);
  if (!(v.an === 'down' && !kind)) v.play(kind && v.set()[kind] ? kind : 'hit');
  const X = v.x; add(34, t => num(dmg, X, 276 - t * .7, kind ? 3 : 2));
  stop = impact(v, a, dmg, kind); combo++; comboT = 90;
};
function tickLocal() { for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life); }
function jump() { if (!FREE.includes(me.an) || me.alt > 0) return; me.vy = 8.4; me.play('jump'); }
function step() {
  T++;
  if (ult) return ultStep();
  if (cut) { cutStep(); me.step(); tickLocal(); return; }
  if (stop > 0) { stop--; return; }
  const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), look = dm.x > me.x ? 1 : -1;
  if (FREE.includes(me.an)) {
    if (key.S && !dx) { me.face = look; if (me.an !== 'guard') me.play('guard'); }
    else if (dx) { me.face = dx; me.x = clamp(me.x + dx * [4.6, 5.8][me.form - 1], 70, W - 70); if (me.an !== 'run') me.play('run'); }
    else { me.face = look; if (me.an !== 'idle') me.play('idle'); }
  } else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
  if (buf && me.i === 2 && me.ft > 1) go(buf);
  if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * [30, 34][me.form - 1], 70, W - 70);
  for (const a of [me, dm]) if (a.vy || a.alt > 0) { a.alt += a.vy; a.vy -= .42; if (a.alt <= 0) a.alt = a.vy = 0; }
  if (FREE.includes(dm.an)) dm.face = me.x > dm.x ? 1 : -1;
  stepPower(); me.step(); dm.step(); tickLocal();
  if (FREE.includes(dm.an) && dm.hp < 1000) dm.hp = Math.min(1000, dm.hp + 6);
  me.en = Math.min(300, me.en + .1);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say('');
  if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hpBar(x, y, w, v, max, c) { g.fillStyle = '#140f1a'; g.fillRect(x - 2, y - 2, w + 4, 14); g.fillStyle = c; g.fillRect(x, y, Math.round(w * clamp(v / max, 0, 1)), 10); }
function hudLocal() {
  hpBar(20, 16, 300, me.hp, 1000, '#7fd8ff'); hpBar(480, 16, 300, dm.hp, 1000, '#ff8a6a'); hpBar(20, 34, 200, me.en, 300, '#ffd34a'); hpBar(20, 52, 120, me.ap, 100, '#e8323a');
  g.fillStyle = '#ffffff'; g.font = '700 12px "Segoe UI",sans-serif'; g.textAlign = 'left';
  g.fillText(`Năng lượng ${Math.floor(me.en)}`, 230, 44); g.fillText(`Biến hình ${Math.floor(me.ap)}%`, 150, 62);
  if (combo > 1) num(combo, 740, 110, 5);
}
function paint() {
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (ult) { ultDraw(); return; }
  g.save(); if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  g.drawImage(me.form === 2 ? bgc2 : bgc, 0, 0);
  if (dark) { g.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(60,64,92,.55)');
  if (!cut) ghosts(me); me.draw();
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  g.restore(); hudLocal();
  if (flash > 8) { g.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
function loop(t) {
  acc += Math.min(100, t - lastT); lastT = t; const dt = 1000 / (slow ? 15 : 60);
  while (acc >= dt) { acc -= dt; step(); }
  if (me.form !== shownForm) { shownForm = me.form; buttons(); }
  paint(); requestAnimationFrame(loop);
}
function boot() { buttons(); requestAnimationFrame(t => { lastT = t; loop(t); }); }
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === '3') { me.en = 300; me.ap = 100; } if (k === 'T') slow = !slow;
  if (cut || ult) return;
  if (k === 'L') act('dash'); if (k === 'K') jump();
  if (k === 'J') act(key.S ? 'sj' : 'j');
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W && me.form === 1 ? 'wi' : 'i');
});
addEventListener('keyup', e => { key[code(e)] = 0; });
