// Nhân vật, hiệu ứng, chuyển dạng và cảnh phim của Nhiệm. Sân đấu (dau/arena.js) gọi các hàm ở đây.
const FREE = ['idle', 'run', 'guard'];
const mix = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t); return o; };
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const rimCv = document.createElement('canvas'); rimCv.width = LOW_W; rimCv.height = LOW_H;
function rim(s, px, py, face, col) { // viền ngoài cả người cho nét tách khỏi nền; đổi màu theo dạng và lúc ra đòn
  const c = rimCv.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, LOW_W, LOW_H); c.drawImage(s, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, LOW_W, LOW_H);
  octx.save(); octx.globalCompositeOperation = 'destination-over'; octx.imageSmoothingEnabled = false;
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) { octx.setTransform(face, 0, 0, 1, px + dx, py + dy); octx.drawImage(rimCv, -SX, -SY); }
  octx.restore();
}
class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.cd = 0; this.rescue = 1; this.life = 0; this.hist = []; this.pose = { ...IDLE }; this.play('idle'); }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    // chiêu ẩn thân (Nhím Cuộn, Bão Gai) gắn với một hiệu ứng: hiệu ứng bị xoá giữa chừng (địch phá combo) thì hiện lại ngay
    if (this.busy && !fx.includes(this.busy)) { this.busy = null; const k = (this.set()[this.an].k || [])[this.i]; if (k && k[2] && (k[2].roll || k[2].storm)) { this.pose = { ...this.pose, al: 1 }; this.play('idle'); } }
    const a = this.set()[this.an]; this.t++; this.life++;
    if (a.f) { const q = { ...IDLE, ...a.f(this.t) }; this.pose = this.t < 14 ? mix(this.pose, q, .22) : q; return; }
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
    const e = k[2] || {}, strike = e.hit || e.strike; // đòn bung nhanh, lấy đà và thu về thì êm
    const u = clamp(this.ft / Math.min(k[0], strike ? 5 : 14), 0, 1);
    this.pose = mix(this.from, { ...IDLE, ...k[1] }, strike ? ease(u) : inOut(u));
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const s = pixelBody(this.pose, this.form, tint, this.life);
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), GY); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    if (!tint) rim(s, Math.round(this.x + jx), GY, this.face, this.form === 2 ? '#b8222a' : FREE.includes(this.an) ? '#0b0710' : '#3aa8d8');
    const sm = g.imageSmoothingEnabled; g.globalAlpha = al * (alpha ?? 1); blit(Math.round(this.x + jx), GY, SPRK, Math.round(this.alt)); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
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
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Chưa đủ điều kiện thanh tra', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: 0 }; fx = []; buf = null; stop = 0;
}
const CUT_END = 60;
function cutStep() {
  const t = ++cut.t; dark = 12;
  if (t === CUT_END - 10) { me.form = 2; me.ap = 0; me.pose = { ...IDLE }; me.play('idle'); }
  if (t >= CUT_END) { cut = null; flash = 9; shake = 14; say('Thanh tra AI!', 70); }
}
function cutBack() { }
function cutDraw() { }

/* ---------- tuyệt kỹ (cảnh phim) ---------- */
function ultStep() { ult = null; }
function ultDraw() { }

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
  if (e.lunge) a.x = clamp(a.x + e.lunge * f, 70, W - 70);
  if (e.slip) a.slide = e.slip * f;
  if (e.hit) hurt(a, e.hit);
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
    const m = /^j(\d)$/.exec(me.an), last = me.form === 1 ? 4 : 3;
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
const NHIEM2 = { sky: ['#060a16', '#0a1224', '#0f1b34', '#152645', '#1c3256', '#243f66'], sun: [610, 96, 30, '#bfeaff'], far: '#0f1c33', near: '#08101f', win: ['#7fd8ff', '#e8323a'], lit: .42, ground: ['#0b1426', '#7fd8ff', '#1c3256'], star: '#bfeaff' };
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, NHIEM1); STYLE.stage(bgc2, NHIEM2); } // sân chung: shared/style.js, chỉ đổi bảng màu
function buttons() { }
function panel() { }
function hud() { }
IMG.decode().then(() => { });
