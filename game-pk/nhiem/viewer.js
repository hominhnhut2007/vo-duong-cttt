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
function fire(a, e) {
  const f = a.face;
  if (e.say) say(e.say); if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.hit) hurt(a, e.hit);
  if (e.streak) add(9, t => { for (let i = 0; i < 6; i++) pline([[a.x - f * (20 + i * 9 + t * 6), GY - 20 - i * 26], [a.x - f * (100 + i * 12), GY - 20 - i * 26]], 2, 'rgba(235,245,255,.75)'); });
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
