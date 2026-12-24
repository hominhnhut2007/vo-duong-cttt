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
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.chain = []; this.landed = 0; this.ult = 1; this.cd = 0; this.rescue = 1; this.life = 0; this.hist = []; this.pose = { ...IDLE }; this.da = 0; this.calm = 1; this.hot = 0; this.play('idle'); }
  set() { return this.form === 1 ? A1 : this.bkx ? A2X : A2; }
  play(n) { if (n === 'guard') { this.sharp = T - (this.guardT ?? -99) > 40; this.guardT = T; } /* thủ liên tục thì Giác Quan Gai không nhạy */ this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; this.blow = 0; }
  step() {
    // chiêu ẩn thân (Một Mình Một Đội, Trói Điện, Thất Ảnh) gắn với một hiệu ứng: hiệu ứng bị xoá giữa chừng (địch phá combo) thì hiện lại ngay
    if (this.busy && !fx.includes(this.busy)) { this.busy = null; const k = (this.set()[this.an].k || [])[this.i]; if (k && k[2] && (k[2].solo || k[2].wrap || k[2].seven7 || k[2].meteor)) { this.pose = { ...this.pose, al: 1 }; this.play('idle'); } }
    const a = this.set()[this.an]; this.t++; this.life++; const q0 = this === me ? dm : me, gap = q0 ? Math.abs(q0.x - this.x) : 0; this.near = gap < (this.near ? 270 : 220); this.calm += clamp((this.near ? 0 : 1) - this.calm, -.09, .09);
    { const busy = !FREE.includes(this.an) && !['jump', 'win', 'dash', ...HURT_].includes(this.an), want = busy ? 1 : this.form === 1 ? this.da >= 100 ? .8 : this.da >= 50 ? .5 : 0 : this.bu ? .7 : 0; this.hot += clamp(want - this.hot, -.06, .25); }
    if (a.f) { const q = { ...IDLE, ...a.f(this.t, this) }; this.pose = this.t < 14 ? mix(this.pose, q, .22) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0; if (Math.abs(this.pose.rot || 0) >= 359) this.pose = { ...this.pose, rot: 0 }; // lộn đủ một vòng thì về 0, không quay ngược lại
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; const ev = a.k[this.i][2]; this.blow = 0; HITDIR = null;
      if (ev) { if (ev.hit || ev.show) { const next = ev.unseen && a.k[this.i + 1], to = { ...IDLE, ...(next || a.k[this.i])[1] }; this.blow = ev.unseen ? 0 : 1; kickArc(this, this.from, to, ev.thrust || ev.axe || ev.stomp || ev.seven, ev.unseen); } fire(this, ev); HITDIR = null; }
    }
    const k = a.k[this.i]; this.ft++;
    this.pose = STYLE.tween(mix, this.from, { ...IDLE, ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (this.blow) this.pose = this.ft === 1 ? mix(this.from, { ...IDLE, ...k[1] }, .94) : { ...IDLE, ...k[1], torso: (k[1].torso ?? IDLE.torso) - Math.max(0, 4 - this.ft) * 2 }; // khung trúng đòn: chân đã duỗi hết, mũi giày nằm trên người địch (hình khựng ở đúng khung này)
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const s = pixelBody(this.face < 0 ? { ...this.pose, mir: 1 } : this.pose, this.form, tint, tint ? 0 : this.hotNow || (this.bare ? 1 : this.hot)), X0 = Math.round(this.x + jx), Y0 = GY - Math.round(this.alt) - s.lift, k = 1 / SPRK;
    // lớp nháp chung giữ bản phóng to như mọi nhân vật khác: cảnh tuyệt kỹ của đối thủ chép hình từ đây
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(X0, GY); octx.scale(this.face, 1); octx.drawImage(s, -SX * k, -SY * k, BW * k, BH * k); octx.restore();
    // trên sân dán 1:1, không qua bước thu nhỏ và gom màu, nên từng pixel là pixel của ảnh mẫu
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1);
    if (!tint && this.form === 2 && !this.bare) rim(s, X0, Y0, this.face, this.bu ? '#fff2b8' : this.bkx ? '#7f9bff' : '#ff9a2a');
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
/* ---------- tuyệt kỹ (cảnh phim): lua.js, phut90.js ---------- */
function ultStep() { if (ult.kind === 'sound') return soundStep(); if (ult.kind === 'goal') return goalStep(); ult = null; }
function ultDraw() { if (ult.kind === 'sound') soundDraw(); else if (ult.kind === 'goal') goalDraw(); }

/* ---------- sự kiện của chiêu ---------- */
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
const last = () => fx[fx.length - 1];
const kept = (a, n) => a.an === n && a.hp > 0; // hiệu ứng chỉ chạy khi người ra chiêu còn đang ở đúng chiêu đó
function fire(a, e) {
  const f = a.face;
  if (e.say) say(e.say); if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = Math.max(shake, e.shake);
  if (e.sound) return startSound(a);
  if (e.goal) return startGoal(a);
  if (e.lunge) a.x = clamp(a.x + e.lunge * f, 70, W - 70);
  if (e.hit) { let h = e.hit; if (e.hook) h = [a.form === 1 ? 43 : 57, ...h.slice(1)]; if (e.axe && dm.alt > 16) h = [h[0], h[1], h[2], 'down']; e = { ...e, got: strike(a, h) }; }
  fire1(a, e); if (a.form === 2) fire2(a, e);
}

/* ---------- ra đòn ---------- */
const SP = ['u', 'wu', 'su'];
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over) return; const free = FREE.includes(me.an);
  if (me.bkx) { if (free && n !== 'dash' && n !== 'tf') burst7(me); return; } // đang Bất Khả Xúc: bấm chiêu nào cũng là Nổ Dấu
  if (n === 'tf') return free || me.hp <= 350 ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an), last = 4;
    if (me.an === 'jump') return me.set().kj && go('kj');
    if (m) { if (+m[1] < last && me.set()['j' + (+m[1] + 1)]) buf = 'j' + (+m[1] + 1); return; }
    if (free) { aim(); go('j1'); } return;
  }
  const cancel = /^j\d$|^sj$/.test(me.an) && me.landed && (SP.includes(n) || n === 'i' || n === 'wi' || n === 'dash');
  if (!free && !cancel) return;
  const cost = me.form === 1 ? (n === 'i' || n === 'wi' ? 100 : 0) : (n === 'si' ? 300 : n === 'i' || n === 'wi' ? 100 : 0);
  if (!me.set()[n]) return;
  if (me.en < cost) return say('Chưa đủ năng lượng', 50);
  if (n === 'wi' && me.form === 2 && me.cdX > 0) return say('Bất Khả Xúc hồi sau ' + Math.ceil(me.cdX / 60) + ' giây', 50);
  me.en -= cost;
  if (free) { if (n !== 'dash') aim(); else { const d = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (d) me.face = d; } } else { settle(); aim(); }
  go(n);
}

/* ---------- sân ---------- */
const NHIEM1 = { sky: ['#2b2f4a', '#3a3a5c', '#54476b', '#7a5873', '#a86f72', '#cf8d72'], sun: [610, 212, 46, '#f3c58e'], far: '#4a3f5f', near: '#2c2a42', win: ['#e9b872', '#5e5a7c'], lit: .36, ground: ['#3a3642', '#57505c', '#48424f'] };
const NHIEM2 = { sky: ['#0a0916', '#130e26', '#211536', '#371e46', '#552c4c', '#7d454a'], sun: [610, 96, 30, '#ffe2a0'], far: '#1d1530', near: '#0f0b1c', win: ['#ffb52e', '#c2410c'], lit: .42, ground: ['#17121f', '#ffb52e', '#3b293a'], star: '#ffe6b0' };
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, NHIEM1); STYLE.stage(bgc2, NHIEM2); } // sân chung: shared/style.js, chỉ đổi bảng màu
function buttons() { }
function panel() { }
function hud() { }
IMG.decode().then(() => { stage(); reset(1); boot(); });

/* ---------- trang thử riêng: sân đấu cắt bỏ từ dòng IMG.decode().then ở trên trở xuống ---------- */
const M1 = [['J', 'j', 'Đá Cổ, Đá Sườn, Đá Gối, Mưa Cước'], ['S+J', 'sj', 'Quét Trụ'], ['K J', 'kj', 'Búa Gót'], ['U', 'u', 'Xỏ Háng'], ['W+U', 'wu', 'Nghịch Thiên Cước'], ['S+U', 'su', 'Cối Xay Cước'], ['W+I', 'wi', 'Một Mình Một Đội'], ['I', 'i', 'Phá Rào Âm Thanh'], ['L', 'dash', 'Đạp Gió'], ['S+I', 'tf', 'Biến hình Nhím Sét']];
const M2 = [['J', 'j', 'Vô Ảnh Cước, Ấn Số 7'], ['S+J', 'sj', 'Lằn Chớp'], ['K J', 'kj', 'Sao Băng Cước'], ['U', 'u', 'Trói Điện'], ['W+U', 'wu', 'Gai Thăng Thiên'], ['S+U', 'su', 'Vạn Gai'], ['W+I', 'wi', 'Bất Khả Xúc'], ['I', 'i', 'Thất Ảnh'], ['S+I', 'si', 'Siêu Phẩm Phút 90'], ['L', 'dash', 'Thuấn Bộ']];
let slow = 0, acc = 0, lastT = 0, shownForm = 0;
const reset0 = reset;
reset = form => { reset0(form); dm.label = 'Bao cát'; dm.hp = 1000; shownForm = 0; }; // bao cát: không có AI
buttons = function () {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Nhiệm · Dạng 1: Hỏa Cước' : 'Nhiệm · Dạng 2: Nhím Sét Số 7';
  const mk = (k, l, f) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); e.onclick = () => { f(); e.blur(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => { if (n === 'tf') { me.ap = 100; me.en = Math.max(me.en, 100); } if (n === 'si') me.en = 300; if (n === 'kj') { jump(); setTimeout(() => act('j'), 260); return; } act(n); }));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', () => { me.en = 300; me.ap = 100; }); mk('4', 'Bao cát đá', bagKick); mk('T', 'Xem chậm', () => { slow = !slow; });
};
// trọng tài đơn giản cho trang thử; trong sân đấu, trọng tài chung thay hàm này
hurt = function (a, [dmg, range, kb, kind, all]) {
  const v = a === me ? dm : me, d = (v.x - a.x) * a.face; if (v === me && HOOKS.parry(a, [dmg, range, kb, kind, all])) return;
  if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || (v.pose.al ?? 1) < .05 || v.an === 'dash') return;
  if (kind === 'stun' || kind === 'soft') kind = 0; dmg = Math.round(dmg);
  v.hp = Math.max(60, v.hp - dmg); a.en = Math.min(300, a.en + 4 + dmg * .12); if (a === me) gainAp(me); a.landed = 1;
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face; v.x = clamp(v.x - kb * 1.6 * v.face, 70, W - 70);
  if (!(v.an === 'down' && !kind)) v.play(kind && v.set()[kind] ? kind : 'hit');
  const X = v.x; add(34, t => num(dmg, X, 276 - t * .7, kind ? 3 : 2));
  stop = impact(v, a, dmg, kind); combo++; comboT = 90;
};
function tickLocal() { for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life); }
function bagKick() { if (!FREE.includes(dm.an)) return; dm.face = me.x > dm.x ? 1 : -1; dm.play('j2'); } // bao cát đá trả một cú
function jump() { if (!FREE.includes(me.an) || me.alt > 0) return; me.vy = 8.4; me.play('jump'); }
function step() {
  T++;
  if (ult) return ultStep();
  if (cut) { cutStep(); me.step(); tickLocal(); return; }
  if (stop > 0) { stop--; return; }
  const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), look = dm.x > me.x ? 1 : -1;
  if (FREE.includes(me.an)) {
    if (key.S && !dx) { me.face = look; if (me.an !== 'guard') me.play('guard'); }
    else if (dx) { me.face = dx; me.x = clamp(me.x + dx * RUNS[me.form - 1], 70, W - 70); if (me.an !== 'run') me.play('run'); }
    else { me.face = look; if (me.an !== 'idle') me.play('idle'); }
  } else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
  if (buf && me.i === 2 && me.ft > 1) go(buf);
  if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * SLIPS[me.form - 1], 70, W - 70);
  for (const a of [me, dm]) if (a.vy || a.alt > 0) { a.alt += a.vy; a.vy -= .42; if (a.alt <= 0) a.alt = a.vy = 0; }
  if (FREE.includes(dm.an)) dm.face = me.x > dm.x ? 1 : -1;
  stepPower(); me.step(); if (!HOOKS.skip(1)) dm.step(); tickLocal(); pulse(me);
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
  auraBack(me); if (!cut) ghosts(me); me.draw(); extras(me);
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
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === '3') { me.en = 300; me.ap = 100; } if (k === 'T') slow = !slow; if (k === '4') bagKick();
  if (cut || ult) return;
  if (k === 'L') act('dash'); if (k === 'K') jump();
  if (k === 'J') act(key.S ? 'sj' : 'j');
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W ? 'wi' : 'i');
});
addEventListener('keyup', e => { key[code(e)] = 0; });
