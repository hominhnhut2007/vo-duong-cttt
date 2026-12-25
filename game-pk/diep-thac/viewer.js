// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
  o.flip = b.flip; o.ride = b.ride; if (a.turn !== b.turn) o.tilt = b.tilt; return o;
};
const FREE = ['idle', 'run', 'guard'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ap = 0; this.last = ''; this.trio = { oto: 0, roi: 0, sac: 0 }; this.full = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.ult = 1; this.auto = 60; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : this.form === 3 ? IDLE3 : LURK; }
  set() { return this.form === 1 ? A1 : this.form === 3 ? A3 : A2; }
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
    this.pose.air = !!a.air;
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    if (alpha === undefined) auraDraw(this, false);
    this.hd = null;
    if (this.form >= 2) { // dạng 2, 3: mảnh ảnh mẫu, vẽ thẳng đúng cỡ sân (ve.js)
      const X = Math.round(this.x + jx), Y = Math.round(GY - this.alt), clip = this.pose.y > 20 && !this.pose.rot, dst = g, sm = g.imageSmoothingEnabled; g = octx; HK = 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
      g.save(); g.beginPath(); g.rect(0, 0, W, clip ? GY + 1 : H); g.clip(); g.translate(X, Y); g.scale(this.face, 1); paint(this); g.restore(); // lặn xuống đất thì cắt ở mặt đất
      if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      g = dst; g.imageSmoothingEnabled = false; g.globalAlpha = al * (alpha ?? 1); g.drawImage(off, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = sm;
      if (alpha === undefined) { auraDraw(this, true); if (!tint && al === 1) this.hd = { x: X, y: Y, face: this.face, clip, pose: this.pose }; } return;
    }
    // dạng 1: xe, cục áp xê, hào quang đi qua bước chốt pixel chung; người dán 1:1 nên từng pixel là pixel của ảnh mẫu
    const dst = g, X0 = Math.round(this.x + jx), A0 = Math.round(this.alt), hurting = ['hit', 'stun', 'launch', 'down', 'lose'].includes(this.an); g = octx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
    g.save(); g.translate(X0, GY); g.scale(this.face, 1); KREC = {}; const rec = KREC, boil1 = Math.max(this.pose.boil || 0, this.ap > 8 ? this.ap / 100 * .55 : 0);
    try { drawBody({ ...this.pose, boil: boil1, eye: hurting ? 2 : 0 }, 1); } finally { KREC = null; g.restore(); }
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    g = dst; g.globalAlpha = al * (alpha ?? 1); if (!rec.on || boil1 > 0) blit(X0, GY, SPRK, A0);
    if (rec.on) {
      let s = NGUOI.spr; if (tint) { s = tcv; tcx.globalCompositeOperation = 'copy'; tcx.drawImage(NGUOI.spr, 0, 0); tcx.globalCompositeOperation = 'source-atop'; tcx.fillStyle = tint; tcx.fillRect(0, 0, s.width, s.height); }
      const px = X0 + this.face * Math.round(rec.x * SPRK), py = GY - A0 + Math.round(rec.y * SPRK), k = 1 / SPRK, sm = g.imageSmoothingEnabled, fc = this.face * rec.turn;
      g.imageSmoothingEnabled = false; g.save(); g.translate(px, py); g.scale(fc, 1); g.drawImage(s, -NGUOI.CX, -NGUOI.CY); g.restore(); g.imageSmoothingEnabled = sm;
      octx.save(); octx.imageSmoothingEnabled = false; octx.translate(X0 + this.face * rec.x, GY + rec.y); octx.scale(fc * k, k); octx.drawImage(s, -NGUOI.CX, -NGUOI.CY); octx.restore(); // lớp nháp: cảnh tuyệt kỹ của đối thủ chép hình từ đây
    }
    g.globalAlpha = 1;
    if (alpha === undefined) auraDraw(this, true);
  }
}

const tcv = document.createElement('canvas'); tcv.width = NGUOI.BW; tcv.height = NGUOI.BH; const tcx = tcv.getContext('2d');

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
const GAP = { 1: 320, 2: 150, 3: 240 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(form === 1 ? 200 : 290, 1, form); dm = new Actor(me.x + GAP[form], -1, 1); $('dlg').style.display = 'none'; say(''); $('name').textContent = ''; buttons(); }
// ánh sáng màn hình điện thoại khi gọi xe
function phoneGlow(a) { const [hx, hy] = NGUOI.phoneAt(a.pose), x = a.x + hx * a.face * (a.pose.turn ? -1 : 1), y = GY - a.alt + hy - 5; for (let i = 0; i < 6; i++) { const n = i * 1.05 + T / 9, r = 7 + ((T + i * 5) % 16); disc(x + Math.cos(n) * r, y + Math.sin(n) * r, i % 2 ? 1 : 2, a.pose.glow); } }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });

function sparks(x, y, c = '#fff3c8', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// tag: loại xe gây đòn (oto, roi, sac). Người bị đánh là phe còn lại.
function hurt(a, [dmg, range, kb, kind, all], tag) {
  const A = a === dm ? dm : me, v = A === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over || ult && tag !== 'ult') return;
  const soft = kind === 'soft'; if (soft) kind = 0;
  if (kind === 'stun') { if ((v.stunT || 0) > T || !v.set().stun) kind = 0; else v.stunT = T + 260; } // miễn choáng 4 giây sau mỗi lần choáng
  if (v.an === 'down' && !kind && !all) return;
  if (v.an === 'dash' || (v === me && cut) || (v.pose.al ?? 1) < .05) return; // đang lướt, biến hình hoặc đã lặn hẳn
  if (typeof parry3 === 'function' && v.parryT > T && parry3(v, A)) return; // dạng 3: Thế Thủ
  A.landed = 1;
  const block = v.an === 'guard' && v.face === -a.face;
  if (A === me && !ult) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; dmg *= me.ult; }
  if (A === me && !ult) dmg *= A.form === 2 ? 1.6 : A.form === 3 ? 1.25 : .9;
  if (A.holyT > T) dmg *= 1.2; if (A.doc3 > T) dmg *= 1.15; // dạng 3: Thánh Chiến, Học Thuyết // cân bằng theo đấu thử với Duy Khương
  if (v.form === 2) dmg *= .85; if (v.form === 3) dmg *= .75; if (block) dmg *= .15; dmg = Math.round(dmg);
  if (typeof shield3 === 'function') [dmg, kind] = shield3(v, dmg, kind); // dạng 3: Khiên Hoàng Kim, Ấn Niêm Phong, Cuồng Nộ
  if (typeof judge3 === 'function' && A === me && A.form === 3 && !ult && !block && dmg > 0) { const b = judge3(A, v, dmg); if (b) { dmg += b; if (!((v.stunT || 0) > T) && v.set().stun) { kind = 'stun'; v.stunT = T + 260; } } } // dạng 3: Ấn Phán Xét
  v.hp = Math.max(0, v.hp - dmg); A.en = Math.min(300, A.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  if (A.form === 1) gainAp(A, tag); if (v.form === 1) v.ap = Math.min(100, v.ap + (block ? 2 : 6));
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 206 * SPRK - t * .7, kind ? 3 : 2));
  if (block) { punch(.03, 8, v.x, GY - 110 * SPRK); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 120 * SPRK, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  if (v.form >= 2 && !kind) { sparks(v.x + 30 * v.face, GY - 130 * SPRK, '#bfe6ee', 9); stop = 3; return; } // giáp: đòn nhẹ không làm khựng
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if ((!soft || FREE.includes(v.an)) && !(v.an === 'stun' && !kind)) v.play(kind || 'hit'); // đang choáng thì đòn thường không làm tỉnh
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (A === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}

/* ---------- ba con đường sang dạng 2 ---------- */
function gainAp(a, tag) {
  if (!tag) { a.ap = Math.min(100, a.ap + 4); return; }
  a.ap = Math.min(100, a.ap + (tag === a.last ? 4 : 20)); a.last = tag; a.trio[tag] = 480;
  if (a.trio.oto && a.trio.roi && a.trio.sac && !a.full) { a.full = 600; a.trio = { oto: 0, roi: 0, sac: 0 }; if (a === me) { say('Đủ Đội Xe! Bấm S+I'); flash = 4; } }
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
function vehicle(n, x, y, f, tilt = 0, k = 1) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f * k, k); part(n, tilt); g.restore(); }
function speed(x, f, len, c) { for (let i = 0; i < 5; i++) line(x - f * rnd(0, 30), GY - 12 - i * 14, x - f * (len + rnd(0, 50)), GY - 12 - i * 14, 2, c); }
function bolt(x0, y0, x1, y1, c = '#7dffbf') {
  let a = [x0, y0]; const n = 6, P = [a]; for (let i = 1; i <= n; i++) P.push([lerp(x0, x1, i / n) + (i < n ? rnd(-9, 9) : 0), lerp(y0, y1, i / n) + (i < n ? rnd(-9, 9) : 0)]);
  for (const [w, q] of [[5, c], [2, '#ffffff']]) for (let i = 0; i < n; i++) line(...P[i], ...P[i + 1], w, q);
}
function splash(x, n = 16, pow = 1) {
  const p = Array.from({ length: n }, () => [rnd(-4, 4) * pow, rnd(-9, -3) * pow, Math.round(rnd(2, 6))]);
  add(34, t => p.forEach(([vx, vy, r], i) => { const y = GY + vy * t + .28 * t * t; if (y < GY + 6) disc(x + vx * t, y, Math.max(1, r - (t / 12 | 0)), ['#5d8f9b', '#9ccbd3', '#e4f7f8'][i % 3]); }));
}
const pool = (x, w) => { for (const [k, c] of [[1, '#24434d'], [.8, '#3f7685'], [.45, '#8fc3cc']]) { g.fillStyle = c; g.fillRect(Math.round(x - w * k), GY - 1 + (1 - k) * 3 | 0, Math.round(w * 2 * k), 5 * k + 1 | 0); } };

const bags = {}; // rút hết các câu rồi mới lặp lại
function pick(k) { if (!bags[k]?.length) bags[k] = [...LINES[k]].sort(() => Math.random() - .5); return bags[k].pop(); }
const shoutFont = big => `800 ${big ? 21 : 17}px "Segoe UI",system-ui,sans-serif`;
function shoutW(s, big) { main.save(); main.font = shoutFont(big); const w = main.measureText(s).width; main.restore(); return Math.ceil(w) + (big ? 30 : 22); }
function shoutBox(s, x, y, big, f, t) { // bong bóng thoại viền gai, chữ không bị lật khi quay mặt
  const w = shoutW(s, big), h = big ? 38 : 30, n = Math.round(w / 9), jag = (o, c) => {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < n * 2; i++) { const b = i / (n * 2) * Math.PI * 2, q = (i % 2 ? 1.02 : 1.2) + Math.sin(t / 2 + i * 2) * .03, cx = Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** .45, cy = Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** .45; g.lineTo(x + cx * (w / 2 * (q * .5 + .5) + o), y + cy * (h / 2 * q + o)); }
    g.closePath(); g.fill();
  };
  for (let i = -1; i < 2; i++) line(x - f * (w / 2 + 10), y + i * 9, x - f * (w / 2 + 34), y + i * 9, 2, '#fff3c8');
  jag(3, '#1a1024'); jag(0, big ? '#ffd23f' : '#fffaf0');
  g.font = shoutFont(big); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = big ? '#a3161f' : '#1a1024'; g.fillText(s, Math.round(x), Math.round(y)); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
function soundWave(x, y, f) { add(12, t => { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); for (let i = 0; i < 3; i++) { const r = 10 + i * 10 + t * 2; arc(0, 0, r - 3, r, -38, 38, '#fff3c8', 1); } g.restore(); }); }

/* ---------- sự kiện của chiêu ---------- */
// Xe chạy qua sân, tông một lần khi tới địch.
function drive(a, n, v, dmg, kind, from = -220, wet = 0, tag) {
  const f = a.face, foe = () => a === dm ? me : dm; let x = a.x + from * f, hit = 0;
  add(Math.ceil((W + 500) / v), t => { speed(x - 50 * f, f, 60, wet ? '#8fc3cc' : '#d9fff0'); vehicle(n, x, GY + 3 + (t % 6 < 3 ? 0 : 1), f, 0, n === 'motoM' ? 1.2 : wet ? 1.5 : 1); }, t => {
    x += v * f; if (wet && t % 4 === 0 && x > 0 && x < W) splash(x - 60 * f, 5, .6);
    if (!hit && (foe().alt || 0) < 70 && (foe().x - x) * f < 60 && (foe().x - x) * f > -40) { hit = 1; shake = 8; hurt(a, [dmg, 9999, 8, kind], tag); sparks(foe().x, GY - 50, '#7dffbf', 12); pus(foe().x, GY - 70 * SPRK, .8); }
  });
}
// vùng trúng: người phải còn đứng trong khoảng w quanh x và thấp hơn h thì mới dính đòn
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
function fire(a, e) {
  const tg = a === dm ? me : dm, f = a.face, X = o => a.x + (a.pose.x + o) * f, Y = o => GY + o - a.alt;
  if (e.say) { say(e.say); if (a.form === 1 && e.say.includes('!')) voice(e.say); } if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake;
  if (e.behind) { // hiện ra sau lưng địch
    const side = tg.x + e.behind * f > W - 70 || tg.x + e.behind * f < 70 ? -1 : 1;
    a.x = clamp(tg.x + e.behind * f * side, 70, W - 70); a.face = tg.x > a.x ? 1 : -1;
  }
  juice(a, e, tg, f, X, Y);
  if (typeof fire3 === 'function') fire3(a, e, tg, f, X, Y); // dạng 3 và sao choáng
  if (e.hit) hurt(a, e.hit);
  if (e.blink) { // lướt: chỉ vài vệt gió, không dựng lại tàn ảnh nhân vật (rất nặng)
    const col = a.form === 2 ? '#7fe3f0' : '#8ceb96'; add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - a.face * (24 + i * 8 + t * 5); line(x, GY - a.alt - 34 - i * 30, x - a.face * (58 - t * 5), GY - a.alt - 34 - i * 30, 2, col); } });
  }
  if (e.nova) { const px = a.x, y = GY - 120 * SPRK; add(20, t => { const q = ease(t / 20) * e.nova; ring(px, y, q, Math.max(2, 14 - t), '#7fe3f0'); ring(px, y, q * .7, Math.max(1, 9 - t / 2), '#eafff8'); }); }
  if (e.arc) { const [x, y, r, a0, a1] = e.arc, px = X(x), py = Y(y), q = a.face; add(9, t => { g.save(); g.translate(Math.round(px), Math.round(py)); g.scale(q, 1); arc(0, 0, r * (.55 + t * .03), r, a0, a1, a.form === 2 ? '#bfe6ee' : '#d8ffb0', 1 - t / 9); g.restore(); }); }
  if (e.yell) e.yell.forEach(([pool, ang, dmg, wait]) => { // câu quát bay tới địch
    const s = pick(pool), big = pool === 'to', vx = Math.cos(ang) * (big ? 10 : 12) * f, vy = Math.sin(ang) * 12; let x, y, done = 0;
    // bong bóng sinh ra ngang miệng (Y(-104)): đầu cao khoảng 103 px, trước đây 146 nên bay quá đầu địch
    add(90, t => { if (!done && t > wait) shoutBox(s, x, y, big, f, t - wait); }, t => {
      if (done || t <= wait) return; if (t === wait + 1) { x = X(64) + shoutW(s, big) / 2 * f; y = Y(-104); soundWave(X(44), Y(-104), f); voice(s, pool === 'troi'); sfx(big ? 'yellBig' : 'yell'); }
      x += vx; y += vy; if (y > GY - 14) { done = 1; sparks(x, GY - 14, '#fff3c8', 6); }
      if (!done && (tg.x - x) * f < shoutW(s, big) / 2 + 12 && (tg.x - x) * f > -60 && y > GY - (tg.alt || 0) - 190 * SPRK) { done = 1; sfx(big ? 'bonkBig' : 'bonk'); hurt(a, [dmg, 9999, big ? 8 : 4]); }
    });
  });
  if (e.drive) drive(a, ...e.drive, -220, 0, a.an === 'u' ? 'oto' : undefined);
  if (e.apxe) for (let i = 0; i < e.apxe; i++) { // viên áp xê phụt ra từ đít
    const wait = i * 8; let x, y, vy, done = 0;
    add(wait + 80, t => { if (!done && t > wait) { bubble(x, y, 17 + Math.sin(t / 2) * 1.5, t); if (t - wait < 6) for (let j = -1; j < 2; j++) line(X(48), Y(-80), X(74 + (t - wait) * 4), Y(-80 + j * 14), 2, '#e8e2b8'); } }, t => {
      if (done || t <= wait) return; if (t === wait + 1) { x = X(48); y = Y(-80); vy = rnd(-1.6, -.4); shake = 4; sfx('phut'); }
      x += 10.5 * f; y += vy; vy += .07;
      const hit = Math.abs(tg.x - x) < 28 && y > GY - 190 * SPRK; if (!hit && y < GY - 8) return;
      done = 1; sfx('pop'); pus(x, y, i === e.apxe - 1 ? 1.5 : .9); if (hit) hurt(a, [24, 9999, 3, i === e.apxe - 1 ? 'launch' : 0]);
    });
  }
  if (e.crawl) {
    let x = X(60), hit = 0; const x0 = x;
    add(34, t => { bolt(Math.abs(x - x0) > 120 ? x - 120 * f : x0, GY - 5, x, GY - 8); disc(x, GY - 9, 6 + t % 3, '#eafff4'); }, () => { x += 12 * f; if (!hit && inBox(tg, x, 24, 40)) { hit = 1; hurt(a, [32, 9999, 3, 'down']); } });
  }
  if (e.park) {
    const x = tg.x; let hit = 0;
    add(64, t => { const y = Math.min(0, -470 + t * t * 1.15); if (y < 0) { g.fillStyle = 'rgba(0,0,0,.45)'; const w = 30 + t * 3; g.fillRect(x - w | 0, GY, w * 2 | 0, 5); } if (t < 56 || t % 4 < 2) vehicle('car', x, GY + 3 + y, f, y < 0 ? 6 : 0); },
      t => { if (!hit && t * t * 1.15 > 440) { hit = 1; shake = 13; flash = 3; if (inBox(tg, x, 85)) hurt(a, [88, 9999, 0, 'down'], 'roi'); for (const s of [-1, 1]) sparks(x + s * 70, GY - 8, '#d9d2c5', 9); } });
  }
  if (e.charger) {
    const x = clamp(a.x + clamp((tg.x - a.x) * f - 50, 90, 460) * f, 60, W - 60); let trig = 0; // cắm gần địch, tối đa 460 px
    add(260, t => { const k = ease(Math.min(1, t / 10)); vehicle('charger', x, GY + 3 + (1 - k) * 92, 1); if (trig && t - trig < 46) { bolt(x, GY - 70 * SPRK, tg.x, GY - 110 * SPRK); bolt(x, GY - 66 * SPRK, tg.x, GY - 70 * SPRK, '#37e39a'); } else if (t % 40 < 6) bolt(x - 18, GY - 80 * SPRK, x + 18, GY - 62 * SPRK); },
      function (t) { if (!trig && t > 24 && Math.abs(tg.x - x) < 110) { trig = t; this.life = t + 50; hurt(a, [48, 9999, 0], 'sac'); } if (trig && t < this.life - 6 && tg.an === 'idle') tg.play('hit'); });
  }
  if (e.fleet) {
    const L = ['moto', 'car', 'moto', 'car', 'car'];
    add(96, () => { }, t => { const i = t / 16 - .0625; if (Number.isInteger(i) && L[i]) drive(a, L[i], 19, i === 4 ? 64 : 28, i === 4 ? 'launch' : 0); });
  }
  if (e.sfx) sfx(e.sfx);
  if (e.water !== undefined) splash(X(e.water), 18);
  if (e.puddle) { const x = a.x; splash(x, 12, .7); add(46, t => { pool(x, 64 * Math.sin(Math.min(1, t / 46) * Math.PI)); }); }
  if (e.geyser) { const x = X(60); splash(x, 22, 1.2); add(24, t => { const h = 230 * Math.sin(Math.min(1, t / 24) * Math.PI); for (const [w, c] of [[30, '#3f7685'], [20, '#8fc3cc'], [8, '#f0fcfc']]) for (let y = 0; y < h; y += 4) { const q = w * (1 + .2 * Math.sin(y / 14 + t)); g.fillStyle = c; g.fillRect(Math.round(x - q / 2 + Math.sin(y / 20 - t / 2) * 5), GY - y, Math.round(q), 4); } }); }
  if (e.dash) { // phóng xuyên qua địch rồi quay đầu
    const x0 = a.x, x1 = clamp(tg.x + 170 * f, 80, W - 80), [at, dmg, kind] = e.hitAt;
    add(e.dash[1], t => { for (let i = 0; i < 3; i++) line(a.x - f * (60 + i * 20), GY - 20 - i * 30, a.x - f * (130 + i * 30), GY - 20 - i * 30, 1, 'rgba(200,235,240,.5)'); }, t => { a.x = lerp(x0, x1, ease(t / e.dash[1])); if (t === at) { const X0 = tg.x, d = a.face; a.face = Math.sign(tg.x - x0) || d; if (inBox(tg, (x0 + x1) / 2, Math.abs(x1 - x0) / 2 + 40)) hurt({ x: x0, face: a.face, form: 2 }, [dmg, 9999, 0, kind]); add(8, q => line(X0 - 100, GY - 60 * SPRK, X0 + 100, GY - 130 * SPRK, 8 - q, '#f0fcfc')); } });
  }
  if (e.cuts) {
    const x = tg.x;
    add(66, t => { for (let i = 0; i < 6; i++) { const q = t - 6 - i * 10; if (q < 0 || q > 8) continue; const b = -1.2 + i * 1.1, c = Math.cos(b) * 130, s = Math.sin(b) * 90, u = Math.min(1, q / 4); for (const [w, k] of [[8 - q, '#4f8d9b'], [3, '#ffffff']]) line(x - c, GY - 105 * SPRK - s, x - c + 2 * c * u, GY - 105 * SPRK - s + 2 * s * u, Math.max(1, w), k); } },
      t => { if (t >= 8 && (t - 8) % 10 === 0 && inBox(tg, x, 120, 200)) hurt({ x: tg.x - 10, face: f }, [20, 9999, 0]); });
  }
  if (e.compact) startUlt(a);
}

/* ---------- cảnh biến hình: cục áp xê trên đít phát tác ---------- */
let seenCut = false; // từ lần thứ hai chỉ chiếu đoạn cuối
function transform() {
  if (cut || me.form !== 1 || over) return; const r = route();
  if (!r) return say(me.full || me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? 168 : 0 }; seenCut = true; say(''); fx = []; buf = null; stop = 0;
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Nổ Áp Xê';
}
// Mốc khung hình: cận mặt 0, đặt xe và ngồi xuống 50, bay lên 112, bọc xê 170, ra mắt 196, trả về trận 238.
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; // sân đấu dừng trong cảnh, phải tự tắt chớp
  if (t === 8) sfx('rev');
  if (t === 92) { flash = 10; shake = 18; sfx('bonkBig'); voice('Ui da! Đít tui!'); }
  if (t > 112 && t < 170 && (t - 112) % 12 === 0) { shake = 7; sfx('phut'); }
  if (t === 170) sfx('rev');
  if (t >= 196 && me.form === 1) { flash = 16; shake = 16; sfx('pop'); me.form = 2; me.ap = 0; me.full = 0; me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); me.pose = { ...LURK }; me.play('idle'); buttons(); }
  if (t === 238) { flash = 12; shake = 14; fire(me, { nova: 320 }); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; splash(me.x, 40, 1.5); pus(me.x, GY - 110, 1.8); { const x = me.x; add(60, q => waterfall(x, 150, q, Math.min(q / 8, 1) * (q > 42 ? (60 - q) / 18 : 1)), null, 1); } say('Giờ thì đi êm thôi.', 100); $('name').textContent = ''; }
  if (t >= 270) cut = null;
}
function bubble(x, y, r, t) {
  if (r < 3) return; r = Math.round(r);
  g.globalAlpha = .8; disc(x, y, r, '#5a1f2a'); g.globalAlpha = .7; disc(x, y, r - 2, '#c4586a'); disc(x + r * .1, y + r * .12, Math.round(r * .8), '#e08a82'); g.globalAlpha = 1;
  disc(x - r * .4, y - r * .45, Math.max(1, Math.round(r * .14)), '#f4efd6'); disc(x - r * .58, y - r * .2, Math.max(1, Math.round(r * .07)), '#f4efd6');
  if (r > 18) { // bóng cá thác lác bơi bên trong
    const s = r / 60, k = Math.sin(t / 7) * 8 * s; g.fillStyle = '#2a2318';
    for (let i = -30; i <= 34; i++) { const u = (i + 30) / 64, h = 15 * s * Math.sin(Math.PI * Math.pow(u, .62)) + 1; g.fillRect(Math.round(x + i * s + k), Math.round(y - h + Math.sin(i / 9 + t / 5) * 2 * s), Math.ceil(s) + 1, Math.round(h * 1.8)); }
  }
}
function cutBack() { }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = align; g.fillStyle = '#04121a'; g.fillText(s, x + 3, y + 3); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function stamp(pose, form, x, y, face, k) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); drawBody({ ...pose, x: 0, y: 0 }, form); g.restore(); }
function rays(x, y, col, t, r0) { g.strokeStyle = col; g.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const a = i * .2417 + t / 90, r = r0 + (i * 53 + t * 9) % 150; g.lineWidth = i % 3 ? 2 : 5; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * 640, y + Math.sin(a) * 640); g.stroke(); } }
function sweat(x, y, t) { for (let i = 0; i < 5; i++) { const q = (t * 3 + i * 23) % 70, sx = x + (i % 2 ? 1 : -1) * (80 + i * 17), sy = y - 60 + i * 22 + q; disc(sx, sy, 7, '#8fd0e8'); disc(sx, sy - 7, 4, '#8fd0e8'); disc(sx - 2, sy - 1, 2, '#ffffff'); } }
function cutDraw() {
  const t = cut.t; if (t >= 238) return;
  const f = me.face, fill = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (t < 50) { // 1. cận mặt: đang tỉnh bơ thì toát mồ hôi
    fill('#061a16'); rays(400, 215, '#10342b', t, 250);
    const hurting = t > 24, k = 5.6 + t * .02, j = hurting ? (t % 2 ? 4 : -4) : 0;
    stamp({ ...IDLE, head: hurting ? -5 : Math.sin(t / 9), shout: t > 38 }, 1, 400 - 2 * k * f + j, 215 + 160 * k, f, k);
    if (hurting) { sweat(400, 215, t); g.fillStyle = `rgba(216,70,70,${.12 + .1 * Math.sin(t)})`; g.fillRect(0, 0, W, H); }
    bars(clamp(t / 12, 0, 1)); cineText(hurting ? 'Sao đít tui nhói nhói vậy…?' : 'Xe tới rồi. Đi thôi.', 400, 422, 20, '#eafff8', clamp((t - 6) / 10, 0, 1));
  } else if (t < 112) { // 2. app đặt xe báo đã đến, Thác đặt đít ngồi xuống
    fill('#0b252e'); rays(400, 230, '#11363f', t, 200);
    const q = t - 50, sit = ease(clamp((q - 14) / 28, 0, 1)), hit = t >= 92;
    g.fillStyle = '#04121a'; g.fillRect(0, 372, W, 78); g.fillStyle = '#3f7685'; g.fillRect(0, 372, W, 4);
    const bx = 372;
    vehicle('moto', bx, 376, 1, 0, 2);
    const up = hit ? ease(clamp((t - 92) / 16, 0, 1)) : 0;
    if (!hit) stamp({ ...IDLE, torso: 6 + sit * 8, head: -6, tL: -20 + sit * 110, kL: 2 - sit * 14, tR: 24 + sit * 76, kR: 12 - sit * 24, aF: 30, fF: 90, aB: -30 }, 1, bx - 62, 376 - (1 - sit) * 46 - sit * 18, 1, 1.7);
    else {
      stamp({ ...IDLE, air: true, torso: -10, head: -14, tL: -34, kL: -70, tR: 52, kR: -10, aB: -46, fB: -20, aF: 120, fF: 170, shout: true, boil: .7 + up * .4 }, 1, bx - 62, 372 - up * 190, 1, 1.7);
      for (let i = 0; i < 14; i++) { const a = i * .449, r = 20 + (t - 92) * 11; line(bx - 80 + Math.cos(a) * r, 290 + Math.sin(a) * r, bx - 80 + Math.cos(a) * (r + 46), 290 + Math.sin(a) * (r + 46), i % 2 ? 9 : 5, i % 2 ? '#ffd23f' : '#ffffff'); }
      cineText('UI DA!!!', 590, 190 + rnd(-4, 4), 62, '#ffd23f'); cineText('ĐÍT TUI!', 590, 244 + rnd(-4, 4), 44, '#ff8a6a');
    }
    const px = lerp(820, 556, ease(clamp(q / 10, 0, 1)));
    if (!hit) { box(px, 84, 214, 96, '#eafff8', '#1c5a50'); g.fillStyle = '#2f8f7c'; g.fillRect(px, 84, 214, 24); cineText('V', px + 16, 102, 17, '#ffffff'); cineText('Đặt xe', px + 56, 102, 14, '#ffffff'); g.fillStyle = '#12303a'; g.font = '800 17px "Segoe UI",sans-serif'; g.fillText('Tài xế đã đến!', px + 16, 136); g.font = '400 13px "Segoe UI",sans-serif'; g.fillText('Mời quý khách lên xe.', px + 16, 160); }
    bars(1); if (!hit) cineText('Ngồi xuống cái nào…', 400, 422, 20, '#eafff8');
  } else if (t < 170) { // 3. bay lên trời, cục xê phát tác, bóng thác lác khổng lồ lượn sau lưng
    fill('#2a0d16'); const u = (t - 112) / 58;
    for (let i = 0; i < 24; i++) { const x = (i * 97) % W, y = (i * 61 + t * (18 + i % 5 * 4)) % 560 - 80; line(x, y, x, y + 70, i % 3 ? 2 : 5, '#8f3040'); }
    lac(lerp(-520, 1320, u), 260 + Math.sin(t / 9) * 26, 5.4, 1, Math.sin(t / 14) * .1, t, .5, '#0d0307');
    if (t % 19 < 3) { g.fillStyle = 'rgba(255,200,200,.22)'; g.fillRect(0, 0, W, H); let x = 120 + t * 29 % 560, y = 56; for (let i = 0; i < 6; i++) { const nx = x + rnd(-70, 70), ny = y + rnd(40, 80); line(x, y, nx, ny, 5, '#ff9aa2'); line(x, y, nx, ny, 2, '#ffffff'); x = nx; y = ny; } }
    const j = 1 + u * 7, x = 400 + rnd(-j, j), y = 410 + Math.sin(t / 5) * 5;
    for (let i = 0; i < 3; i++) { const r = ((t * 6 + i * 90) % 270) + 40; g.strokeStyle = `rgba(255,154,162,${(1 - r / 320) * (.3 + u)})`; g.lineWidth = 4; g.beginPath(); g.arc(x - 70 * f, 300, r, 0, 6.284); g.stroke(); }
    stamp({ ...IDLE, air: true, rot: 18 + Math.sin(t / 8) * 8, torso: 26, head: -22, tL: -30, kL: -72, tR: 60, kR: -20, aB: -40, fB: -20, aF: 130, fF: 180, shout: true, boil: 1 + u * 1.6 }, 1, x, y, f, 1.65);
    for (let i = 0; i < W; i += 40) { const s = (i + t * 3) % (W + 40) - 40; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(s, 56); g.lineTo(s + 20, 56); g.lineTo(s + 8, 74); g.lineTo(s - 12, 74); g.fill(); }
    const pct = Math.round(100 + u * 260);
    box(216, 92, 368, 22, '#1c0a10', '#f6dfb0'); g.fillStyle = pct > 250 ? '#ff4d3d' : '#e06a72'; g.fillRect(216, 92, 368 * clamp(u * 1.15, 0, 1) | 0, 22);
    cineText(`CỤC ÁP XÊ: ${pct}%`, 400, 144, 28, t % 8 < 4 ? '#ff8a6a' : '#ffffff');
    bars(1); if (t > 142) cineText('Căng quá… sắp… sắp bể…!', 400, 422, 22, '#ffffff');
  } else if (t < 196) { // 4. bọc xê đập như tim, mắt thác lác mở ra bên trong, rồi nổ
    fill('#14060a'); const u = (t - 170) / 26, beat = Math.abs(Math.sin(t / 2.6)) ** 6 * 22, r = lerp(90, 172, ease(clamp(u * 1.4, 0, 1))) + beat, j = 2 + u * 10, cx = 400 + rnd(-j, j) / 2, cy = 225 + rnd(-j, j) / 2;
    rays(400, 225, '#5a1f2a', t * 3, r + 30);
    bubble(cx, cy, r, t);
    const open = ease(clamp((u - .18) / .3, 0, 1));
    if (open > 0) {
      const ew = r * .72, eh = r * .46 * open;
      for (const [o, c] of [[9, '#140d0a'], [0, '#ffd23f']]) { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, ew + o, eh + o, 0, 0, 6.284); g.fill(); }
      g.fillStyle = '#ff9d1f'; g.beginPath(); g.ellipse(cx, cy, ew * .62, eh * .9, 0, 0, 6.284); g.fill();
      g.fillStyle = '#140d0a'; g.beginPath(); g.ellipse(cx, cy, ew * .13, eh * .92, 0, 0, 6.284); g.fill();
      disc(cx - ew * .3, cy - eh * .4, Math.round(12 * open), '#fff6e0');
    }
    for (let i = 0; i < 12; i++) if (i / 12 < (u - .4) * 2) { const a = i * 2.4; let p0 = [cx + Math.cos(a) * r * .75, cy + Math.sin(a) * r * .5]; for (let s2 = 1; s2 < 5; s2++) { const rr = r * (.75 + s2 * .2), p1 = [cx + Math.cos(a + Math.sin(i + s2) * .3) * rr, cy + Math.sin(a + Math.sin(i * s2) * .3) * rr]; line(p0[0], p0[1], p1[0], p1[1], 9 - s2, '#fff6e0'); p0 = p1; } }
    disc(cx, cy, Math.max(0, u - .72) * 1500 | 0, '#fff6e0'); bars(1);
  } else { // 5. ra mắt: thác nước đổ sau lưng, thác lác chúa lượn qua, mủ và nước văng tứ tung
    const q = t - 196; g.drawImage(bgc2, 0, 0); rays(400, 200, 'rgba(160,225,232,.3)', t, 230);
    const k = lerp(2.5, 1.65, ease(clamp(q / 14, 0, 1))), x = me.x < 400 ? 250 : 550;
    waterfall(x, 290, t, ease(clamp(q / 10, 0, 1)));
    const orb = q / 13 + 2.2, fishAt = front => { if ((Math.sin(orb) > 0) === front) lac(x + Math.cos(orb) * 250, 215 + Math.sin(orb) * 60, 2 + Math.sin(orb) * .4, Math.sin(orb) > 0 ? -1 : 1, Math.cos(orb) * .15, t, front ? 1 : .7); };
    fishAt(false);
    for (let i = 0; i < 3; i++) { const r = ((q * 5 + i * 46) % 140) + 40; g.strokeStyle = `rgba(191,230,238,${1 - r / 180})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 404, r, r * .18, 0, 0, 6.284); g.stroke(); }
    g.globalAlpha = .55; vehicle('moto', x - f * lerp(520, 120, ease(clamp((q - 6) / 24, 0, 1))), 396, f, 0, 1.7); g.globalAlpha = 1;
    stamp({ ...LURK, torso: 4, head: -6, aF: 74, fF: 150, aB: -70, fB: -30, tail: Math.sin(t / 5) * 22 }, 2, x, 410, f, k);
    fishAt(true);
    for (let i = 0; i < 40; i++) { const a = i * 1.7, r = 30 + q * (7 + i % 5); const y = 300 - Math.abs(Math.sin(a)) * r + q * q * .16; if (y < 410) disc(x + Math.cos(a) * r, y, Math.max(1, Math.round(8 - q / 5)), ['#ff9aa2', '#9ccbd3', '#ffe08a', '#e4f7f8'][i % 4]); }
    const u = ease(clamp((q - 8) / 10, 0, 1)), px = lerp(x < 400 ? 900 : -420, x < 400 ? 424 : 22, u);
    box(px, 292, 354, 92, '#0c252d', '#3fbf8c'); g.fillStyle = '#3fbf8c'; g.fillRect(px, 292, 8, 92);
    cineText('DIỆP THÁC', px + 28, 320, 17, '#bfe6ee', 1, 'left'); cineText('NGƯỜI CÁ THÁC LÁC', px + 28, 354, 28, '#ffffff', 1, 'left'); cineText('[ ÁP XÊ: ĐÃ VỠ · THÁC: ĐÃ ĐỔ ]', px + 28, 375, 13, '#7fe3bd', 1, 'left');
    bars(clamp((238 - t) / 8, 0, 1));
  }
  g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Quát (bấm liên tục)'], ['S+J', 'sj', 'Rò Điện'], ['K J', 'kj', 'Quát Từ Trên Trời'], ['U', 'u', 'Gọi Xe Chữ V'], ['W+U', 'wu', 'Đỗ Xe Từ Trên Trời'], ['S+U', 'su', 'Trạm Sạc'], ['I', 'i', 'Đoàn Xe Chữ V'], ['W+I', 'wi', 'Bắn Áp Xê'], ['S+I', 'tf', 'Nổ Áp Xê: biến hình'], ['L', 'dash', 'Lướt Dép'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Vây Cắt (bấm liên tục)'], ['S+J', 'sj', 'Quét Đáy'], ['K J', 'kj', 'Lao Đáy'], ['U', 'u', 'Xe Im Lặng'], ['W+U', 'wu', 'Vọt Nước'], ['S+U', 'su', 'Lặn'], ['I', 'i', 'Nhát Cắt Không Tiếng'], ['S+I', 'si', 'Thủy Quái Xuất Bến'], ['L', 'dash', 'Quẫy Đuôi (lướt)'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 }, 3: { i: 100, si: 300, wi: 100 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, sp = SP.includes(now) && me.i >= 1 && (me.form === 1 || me.landed) && n !== now;
  return (jab || sp) && (n === 'dash' || SP.includes(n) || ['i', 'wi', 'si'].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'cap') return (free || ['j1', 'jump', 'kj'].includes(me.an) && me.t <= 12) && typeof transform3 === 'function' ? transform3(false) : undefined;
  if (n === 'tf') return free || canCancel('i') || (['hit', 'launch', 'down'].includes(me.an) && me.rescue && me.hp <= 350) ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < 4) buf = 'j' + (+m[1] + 1); return; }
    if (free) { me.ult = 1; aim(); go('j1'); } return;
  }
  if (!free && !canCancel(n)) return;
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= c;
  me.ult = !free && ['i', 'wi'].includes(n) ? .8 : 1;
  if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; }
  if (n === 'kj') me.vy = 8.4;
  if (SP.includes(n) && !me.chain.includes(n)) me.chain.push(n);
  if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; }
  go(n);
}
function fill() { me.en = 300; if (me.form === 1) me.ap = 100; }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleMute() { setMute(!muted); buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: Sát thủ gọi xe' : me.form === 2 ? 'Dạng 2: Người cá thác lác' : 'Dạng 3: Thống Soái Chữ V';
  const has3 = typeof A3 !== 'undefined';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = f; b.append(e); };
  (me.form === 1 ? M1 : me.form === 3 ? M3 : has3 ? [...M2, ['J+K', 'cap', 'Bị bắt đi cải tạo: dạng 3']] : M2).forEach(([k, n, l]) => mk(k, l, () => act(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); if (has3) { mk('4', 'Xem cảnh cải tạo', () => transform3(true)); mk('5', 'Sang thẳng dạng 3', () => reset(3)); } mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow); mk('M', 'Tắt tiếng', toggleMute, muted);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === 'T') toggleSlow(); if (k === 'M') toggleMute(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (typeof A3 !== 'undefined') { if (k === '4') transform3(true); if (k === '5') reset(3); } if (cut || over || ult) return;
  if (me.form === 2 && (k === 'J' && key.K || k === 'K' && key.J)) return act('cap'); // J+K cùng lúc: lên dạng 3
  if (k === 'L') act('dash');
  if (k === 'J') act(key.S ? 'sj' : 'j');
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W && me.form !== 2 ? 'wi' : 'i');
  if (k === 'K' && FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); }
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, 'thac1'); STYLE.stage(bgc2, 'thac2'); } // sân chung: shared/style.js
// Card đồ hoạ bị reset (CONTEXT_LOST) thì các canvas nền vẽ sẵn bị xoá trắng: mỗi 2 giây kiểm tra 1 điểm ảnh, mất thì vẽ lại.
function healBg() { try { if (bgc.getContext('2d').getImageData(5, 5, 1, 1).data[3] === 0) { stage(); if (typeof BG3 !== 'undefined') BG3 = null; } } catch (e) { } }
function fishHit() { // cá thác lác con nhảy lên đớp địch, không cần bấm
  const x0 = me.x, x1 = dm.x, f = Math.sign(x1 - x0) || 1; splash(x0, 6, .6);
  add(26, t => {
    const u = t / 26, x = lerp(x0, x1 + 50 * f, u), y = GY - Math.sin(u * Math.PI) * 140;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); g.rotate((u - .5) * 1.8);
    for (const [o, c] of [[2, '#1a1024'], [0, '#8f7850']]) { g.fillStyle = c; for (let i = -20; i <= 18; i++) { const w = Math.round(9 * Math.sin((i + 20) / 38 * Math.PI) ** .7) + o; g.fillRect(i, -w, 1, w * 2 + 1); } g.fillRect(-28 - o, -7 - o, 9 + o, 14 + o * 2); }
    g.fillStyle = '#fff6c8'; g.fillRect(9, -4, 4, 4); g.fillStyle = '#1a1024'; g.fillRect(11, -4, 2, 3); g.fillStyle = '#d3cdb0'; g.fillRect(-12, 3, 24, 3); g.restore();
  }, t => { if (t === 18 && !over && dm.an !== 'down' && inBox(dm, x1, 70)) { const l = me.landed, keep = me.ult; me.ult = 1; hurt({ x: x0, face: f }, [10, 360, 0, 'soft']); me.landed = l; me.ult = keep; splash(x1, 6, .6); } });
}
function world() { // năng lượng, đồng hồ Đủ Đội Xe, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (me.full) me.full--; for (const k in me.trio) if (me.trio[k]) me.trio[k]--;
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  if (me.form === 2) {
    if (me.auto > 0) me.auto--;
    if (me.auto <= 0 && Math.abs(dm.x - me.x) < 300 && dm.an !== 'down' && !['hit', 'lose', 'win', 'i', 'si'].includes(me.an)) { me.auto = 110; fishHit(); }
  }
  const r = route(); if (r && warned !== r.id) { warned = r.id; if (r.id !== 'full') say(r.id === 'low' ? 'Nhức quá! S+I cho xê vỡ' : 'Áp xê chín rồi! Bấm S+I', 110); } if (!r) warned = '';
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 330;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return (ult.k3 ? ult3Step : ultStep)(); if (stop > 0) { stop--; return; }
  stepPower();
  if (cut) (cut.k3 ? cut3Step : cutStep)(); else {
    const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * ({ 1: 3.6, 2: 5.4, 3: 3 }[me.form]) * (me.form === 3 && me.inq3 > T ? 1.4 : me.holyT > T ? 1.35 : 1), 70, W - 70); want('run'); if (me.form === 2 && T % 5 === 0) splash(me.x - 60 * me.face, 4, .55); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * ({ 1: 18, 2: 26, 3: 22 }[me.form]), 70, W - 70);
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
  for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? '#7fe3f0' : me.form === 3 ? '#ffd24a' : '#4fb4ff');
  if (me.form === 3 && typeof codexHud3 === 'function') codexHud3(g, 20, 50, 0, me); // thanh Codex Astartes
  if (me.form === 1) {
    bar(20, 51, 198, 7, me.ap / 100, me.ap >= 100 && T % 20 < 10 ? '#ff6a4d' : '#c4b487');
    [['oto', '#2f8f7c'], ['roi', '#8e4fa8'], ['sac', '#b98a1c']].forEach(([k, c], i) => {
      const x = 232 + i * 26, on = me.full || me.trio[k]; box(x, 37, 20, 21, on ? c : '#2b2734'); if (!on) return; g.fillStyle = '#fff';
      if (i === 0) { g.fillRect(x + 6, 42, 8, 4); g.fillRect(x + 3, 46, 14, 5); g.fillRect(x + 5, 51, 3, 3); g.fillRect(x + 12, 51, 3, 3); } else if (i === 1) { g.fillRect(x + 8, 40, 4, 9); for (let j = 0; j < 5; j++) g.fillRect(x + 5 + j, 49 + j, 10 - j * 2, 1); } else { g.fillRect(x + 10, 40, 4, 8); g.fillRect(x + 6, 46, 8, 3); g.fillRect(x + 6, 47, 4, 8); }
    });
  }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if ($('p3')) $('p3').hidden = me.form !== 3; if (p.hidden) return; const r = route(), en = me.en >= 100, n = Object.values(me.trio).filter(Boolean).length;
  const set = (id, ok, txt) => { const e = $('p-' + id); e.classList.toggle('on', ok); const s = e.lastElementChild; if (s.textContent !== txt) s.textContent = txt; };
  const lack = 'Đủ rồi, thiếu 1 vạch năng lượng';
  set('full', !!me.full && en, me.full ? (en ? `Bấm S+I, còn ${Math.ceil(me.full / 60)} giây` : lack) : `${n}/3 loại xe đã trúng`);
  set('ap', me.ap >= 100 && en, me.ap >= 100 ? (en ? 'Bấm S+I' : lack) : `${Math.floor(me.ap)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm S+I, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
}
function render() {
  if (ult) return (ult.k3 ? ult3Draw : ultDraw)();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  if (T % 120 === 0) healBg(); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, H + 120); // xoá khung cũ, kể cả khi nền bị mất
  g.drawImage(me.form === 3 && typeof bg3 === 'function' ? bg3() : two ? bgc2 : bgc, 0, 0);
  if (two) for (let i = 0; i < 30; i++) { const y = H - ((T * (.6 + i % 3 * .35) + i * 71) % H), x = (i * 137 + Math.sin(T / 34 + i) * 14) % W; disc(x, y, 1 + i % 3, i % 4 ? 'rgba(160,220,225,.45)' : 'rgba(234,255,248,.7)'); }
  if (dark) { g.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const al = a.pose.al ?? 1; g.fillStyle = `rgba(0,0,0,${.35 * clamp(al, 0, 1)})`; g.fillRect((a.x - 54) | 0, GY - 1, 108, 4); g.fillRect((a.x - 44) | 0, GY + 3, 88, 2); }
  for (const f of fx) if (f.under) f.draw(f.t);
  dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) ghosts(me); me.draw();
  if (two && me.an === 'run') for (let i = -108; i < 92; i += 4) { // mặt nước cuộn theo khi bơi
    const u = (i + 108) / 200, h = Math.sin(Math.PI * Math.pow(u, 1.7)) * 24 + Math.sin(i / 11 + T / 2.5) * 3 * Math.sin(Math.PI * u); if (h < 1) continue;
    g.fillStyle = 'rgba(63,118,133,.8)'; g.fillRect(Math.round(me.x + i * me.face), Math.round(GY + 5 - h), 4, Math.ceil(h)); g.fillStyle = '#d6f1f4'; g.fillRect(Math.round(me.x + i * me.face), Math.round(GY + 5 - h), 4, 2);
  }
  if (me.form === 1 && me.pose.glow) phoneGlow(me);
  if (cut) (cut.k3 ? cut3Draw : cutDraw)(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (me.form === 1 && route() && !cut) for (let i = 0; i < 3; i++) { const q = (T + i * 11) % 34; ring(me.x, GY - 120 * SPRK - q, 14 + q, 2, i % 2 ? '#ff8a6a' : '#c4b487'); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
/* ---------- cảnh vào sân: lái xe chữ V tới, xe nổ, nhảy xuống đánh (sân đấu gọi, 150 khung) ---------- */
const INTRO = (() => {
  const BOOM = 74, LAND = 112, LEAP = { air: true, torso: -8, head: -10, tL: -30, kL: -66, tR: 52, kR: -12, aB: -60, fB: -30, aF: 112, fF: 160 }, CROUCH = { torso: 22, head: -12, tL: -58, kL: 14, tR: 66, kR: 4, aF: 46, fF: 74, aB: -44, fB: 0 };
  let home = 0, bits = [];
  const carX = t => home - me.face * 540 * (1 - ease(clamp(t / 54, 0, 1)));
  function car(x, y, t) {
    const f = me.face; vehicle('car', x, y, f);
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); // Thác ngồi lái, nhìn qua cửa sổ trước
    g.beginPath(); g.moveTo(-1, -71); g.lineTo(29, -71); g.lineTo(45, -51); g.lineTo(-1, -51); g.clip();
    g.fillStyle = '#92c298'; g.fillRect(4, -55, 26, 6);
    NGUOI.head(g, 17, -52);
    g.restore();
    if (t > 56 && t % 10 < 5) { disc(x + 82 * f, y - 30, 4, '#ff5a4f'); disc(x - 84 * f, y - 30, 4, '#ff5a4f'); }
  }
  return {
    step(t) {
      if (t === 1) { home = me.x; bits = []; sfx('rev'); say('Xe chữ V, bao êm.', 48); }
      if (t < 54 && t % 4 === 0) dust(carX(t) - 80 * me.face, GY, 3, -me.face, 6);
      if (t >= 54 && t < BOOM && t % 4 === 0) { dust(home + 62 * me.face, GY - 46, 3, 0, 8); if (t > 62) sparks(home + rnd(-60, 60), GY - rnd(20, 60), '#ffd23f', 5); }
      if (t === 56) say('Ủa… sao khói?', 30);
      if (t === BOOM) {
        flash = 14; shake = 24; sfx('bonkBig'); debris(home, GY - 30, 22, '#70b8a8'); dust(home, GY, 22, 0, 13); say('XE NỔ!!!', 40);
        const [sx, sy, w, h] = ATLAS.car; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) bits.push({ sx: sx + i * w / 4, sy: sy + j * h / 2, w: w / 4, h: h / 2, x: home + (i - 1.5) * w / 4 * me.face, y: GY + 3 - (j ? h / 4 : h * 3 / 4), vx: (i - 1.5) * 5 * me.face + rnd(-2, 2), vy: rnd(-13, -6) - (j ? 0 : 3), a: 0, va: rnd(-.3, .3) });
      }
      for (const b of bits) { b.vy += .62; b.x += b.vx; b.y += b.vy; b.a += b.va; if (b.y > GY - 6) { b.y = GY - 6; b.vy *= -.35; b.vx *= .7; b.va *= .6; } }
      if (t === LAND) { shake = 10; dust(home, GY, 14, 0, 9); crack(home, 0); say('Thôi đánh luôn.', 36); }
      me.pose = t < LAND ? { ...IDLE, ...LEAP } : t < 126 ? mix({ ...IDLE, ...LEAP }, { ...IDLE, ...CROUCH }, ease((t - LAND) / 8)) : mix({ ...IDLE, ...CROUCH }, IDLE, ease(clamp((t - 126) / 20, 0, 1)));
      me.pose.air = t < LAND;
      if (t === 149) me.pose = { ...IDLE };
    },
    draw(t) {
      if (t < BOOM) return car(carX(t), GY + 3 + (t % 6 < 3 && t < 54 ? 1 : 0), t);
      if (t < BOOM + 14) { const k = (t - BOOM) / 14, r = 26 + 90 * ease(k); disc(home, GY - 46, Math.round(r * .8), 'rgba(255,140,50,' + (.85 * (1 - k)) + ')'); disc(home, GY - 46, Math.round(r * .5), 'rgba(255,230,130,' + (1 - k) + ')'); ring(home, GY - 46, r * 1.3, 4, '#fff6e0'); }
      g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = clamp((140 - t) / 18, 0, 1);
      for (const b of bits) { g.save(); g.translate(Math.round(b.x), Math.round(b.y)); g.rotate(b.a); g.scale(me.face, 1); g.filter = 'brightness(.6)'; g.drawImage(IMG, b.sx, b.sy, b.w, b.h, -b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
      g.restore();
      const u = clamp((t - BOOM) / (LAND - BOOM), 0, 1), x0 = me.x, a0 = me.alt;
      me.x = home + 20 * me.face * (1 - u); me.alt = u < 1 ? 26 * (1 - u) + Math.sin(u * Math.PI) * 140 : 0;
      me.draw(); me.x = x0; me.alt = a0;
    }
  };
})();

IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
