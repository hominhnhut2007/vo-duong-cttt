// Nhân vật, hiệu ứng, chuyển dạng và cảnh phim của Nhiệm. Sân đấu (dau/arena.js) gọi các hàm ở đây.
const FREE = ['idle', 'run', 'guard'];
const mix = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t); return o; };
const inOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const headCv = document.createElement('canvas'); headCv.width = headCv.height = 80; const headCx = headCv.getContext('2d'); headCx.imageSmoothingEnabled = false;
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
    this.pose = STYLE.tween(mix, this.from, { ...IDLE, ...k[1] }, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
  }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return;
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const s = pixelBody(this.pose, this.form, tint, this.life), hp = HPASTE;
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), GY); octx.scale(this.face, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    if (!tint) rim(s, Math.round(this.x + jx), GY, this.face, this.form === 2 ? '#b8222a' : FREE.includes(this.an) ? '#0b0710' : '#3aa8d8');
    const sm = g.imageSmoothingEnabled; g.globalAlpha = al * (alpha ?? 1); const X0 = Math.round(this.x + jx), Y0 = GY - Math.round(this.alt); blit(X0, GY, SPRK, Math.round(this.alt));
    if (hp) { // đầu ảnh mẫu dán 1:1 sau bước chốt pixel nên giữ đúng từng pixel, từng màu
      g.imageSmoothingEnabled = false; g.save(); g.translate(X0, Y0); g.scale(this.face, 1); g.translate(Math.round((hp.x - SX) * SPRK), Math.round((hp.y - SY) * SPRK));
      headCx.setTransform(1, 0, 0, 1, 0, 0); headCx.globalCompositeOperation = 'source-over'; headCx.clearRect(0, 0, 80, 80); headCx.translate(40, 60); headCx.save(); headCx.rotate(hp.ca); headCx.drawImage(CPX, -CAX, -CAY); headCx.restore(); headCx.rotate(hp.a); headCx.drawImage(hp.cv, -HAX, -HAY);
      if (hp.tint) { headCx.setTransform(1, 0, 0, 1, 0, 0); headCx.globalCompositeOperation = 'source-atop'; headCx.fillStyle = hp.tint; headCx.fillRect(0, 0, 80, 80); }
      g.drawImage(headCv, -40, -60); g.restore();
      if (hp.arm) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.save(); octx.translate(X0, GY); octx.scale(this.face, 1); octx.drawImage(armCv, -SX, -SY); octx.restore(); blit(X0, GY, SPRK, Math.round(this.alt)); }
    }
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
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Chưa đủ điều kiện thanh tra', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: 0 }; fx = []; buf = null; stop = 0;
}
// lịch sử vị trí địch 60 khung (1 giây) cho Tua Lại; sân gọi mỗi khung qua HELPER
function track() { const h = me.hist; h.push([dm.x, dm.alt || 0]); if (h.length > 60) h.shift(); }
/* cảnh biến hình: 0 cận mặt, kính loé · 40 quét AI · 100 kẹp thẻ (120 đổi dạng) · 150 báo đối tượng có AI · 222 bung sóng · 240 hết */
const CUT_END = 240, C_SCAN = 40, C_CARD = 100, C_FORM = 120, C_SUBJ = 150, C_WAVE = 222;
function cutStep() {
  const t = ++cut.t; dark = 12;
  if (t === 2) say('Kiểm tra.', 50);
  if (t === C_FORM) { me.form = 2; me.ap = 0; me.pose = { ...IDLE }; me.play('idle'); flash = 6; shake = 6; }
  if (t === C_SUBJ && dm.aiUser) say('Phát hiện AI.', 60);
  if (t === C_WAVE) { hurt(me, [40, 420, 18, 'launch', 1]); flash = 10; shake = 20; const x = me.x; add(26, k => { const u = ease(k / 26); ring(x, GY - 70, 30 + 380 * u, Math.max(1, 10 - k / 3), '#7fd8ff'); ring(x, GY - 70, 20 + 260 * u, Math.max(1, 6 - k / 4), '#e8323a'); }); }
  if (t > C_WAVE) dm.step();
  if (t >= CUT_END) { cut = null; say('Thanh tra AI!', 70); }
}
function cutBack() { }
function cutDraw() {
  const t = cut.t, open = ease(clamp(t / 14, 0, 1)) * clamp((CUT_END - 12 - t) / 12, 0, 1); if (open <= 0) return;
  const y0 = 96, h = 220 * open, top = y0 + (220 - h) / 2;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.beginPath(); g.rect(0, top, W, h); g.clip();
  g.fillStyle = 'rgba(6,11,24,.94)'; g.fillRect(0, top, W, h);
  for (let y = top; y < top + h; y += 4) { g.fillStyle = 'rgba(127,216,255,.05)'; g.fillRect(0, y, W, 1); }
  // cận mặt: dạng 1 trước khi kẹp thẻ, dạng 2 sau đó
  const f = t < C_FORM ? 1 : 2, hx = 60, hy = y0 + 6, k = 2.6;
  g.drawImage(HEADS[f][1], hx, hy, HW * k, HH * k);
  if (t > 20 && t < 40) { const u = (t - 20) / 20; g.globalAlpha = 1 - u; pline([[hx + 40 + u * 140, hy + 70], [hx + 70 + u * 140, hy + 140]], 10, '#ffffff'); g.globalAlpha = 1; } // kính loé
  if (t >= C_SCAN && t < C_CARD + 20) { // vạch quét chạy trên mặt, chữ gõ dần
    const u = clamp((t - C_SCAN) / 60, 0, 1), sy = hy + u * HH * k;
    g.fillStyle = 'rgba(127,216,255,.25)'; g.fillRect(hx - 10, sy - 6, HW * k + 20, 12); g.fillStyle = '#7fd8ff'; g.fillRect(hx - 10, sy, HW * k + 20, 2);
    const msg = 'ĐANG QUÉT AI…', n = Math.min(msg.length, (t - C_SCAN) / 3 | 0);
    g.textAlign = 'left'; g.font = '900 26px "Segoe UI",sans-serif'; g.fillStyle = '#7fd8ff'; g.fillText(msg.slice(0, n), 300, y0 + 56);
    g.font = '700 16px "Segoe UI",sans-serif'; g.fillStyle = '#bfeaff'; g.fillText(`${Math.round(u * 100)}%`, 300, y0 + 82);
  }
  if (t >= C_CARD) { // thẻ thanh tra trượt vào, kẹp lên
    const u = ease(clamp((t - C_CARD) / 16, 0, 1)), cx = lerp(W + 40, 470, u), cy = y0 + 34;
    g.fillStyle = TAG.strap; g.fillRect(cx + 86, top - 4, 14, cy - top + 10);
    g.fillStyle = OUT; g.fillRect(cx - 4, cy - 4, 248, 148); g.fillStyle = TAG.card; g.fillRect(cx, cy, 240, 140);
    g.fillStyle = TAG.red; g.fillRect(cx, cy, 240, 26); g.fillStyle = '#ffffff'; g.font = '900 15px "Segoe UI",sans-serif'; g.textAlign = 'left'; g.fillText('THẺ NGHIỆP VỤ', cx + 10, cy + 19);
    g.drawImage(HEADS[2][0], cx + 8, cy + 36, HW, HH);
    g.fillStyle = '#1b1a22'; g.font = '900 24px "Segoe UI",sans-serif'; g.fillText('THANH TRA', cx + 96, cy + 66, 134); g.fillText('AI', cx + 96, cy + 94);
    g.font = '700 13px "Segoe UI",sans-serif'; g.fillStyle = '#2a6fd6'; g.fillText('Nhiệm · TT-AI-01', cx + 96, cy + 120);
    if (t >= C_FORM && t < C_FORM + 6) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(cx, cy, 240, 140); }
  }
  if (t >= C_SUBJ && dm.aiUser) { // đối tượng có AI: dòng cảnh báo đỏ
    const u = ease(clamp((t - C_SUBJ) / 10, 0, 1)), blink = (t >> 3) % 2;
    g.globalAlpha = u; g.fillStyle = 'rgba(232,50,58,.92)'; g.fillRect(250, y0 + 182, 540, 30);
    g.fillStyle = '#ffffff'; g.font = '900 17px "Segoe UI",sans-serif'; g.textAlign = 'left'; g.fillText(`Đối tượng: ${dm.label} · phát hiện AI`, 262, y0 + 203);
    if (blink) { g.fillStyle = '#ffffff'; g.fillRect(740, y0 + 186, 42, 22); g.fillStyle = TAG.red; g.font = '900 14px "Segoe UI",sans-serif'; g.fillText('[AI]', 746, y0 + 202); }
    g.globalAlpha = 1;
  }
  g.fillStyle = '#7fd8ff'; g.fillRect(0, top, W, 2); g.fillRect(0, top + h - 2, W, 2);
  g.restore();
}

/* ---------- tuyệt kỹ (cảnh phim) ----------
   Phá Rào Âm Thanh: 0 ngưng thời gian · 60 chớp quanh 8 chỗ, đá treo lơ lửng · 300 quay về · 330 sóng âm, mọi cú cùng trúng · 360 chốt · 420 hết */
const S_BLINK = 60, S_BACK = 300, S_WAVE = 330, S_BOOM = 360, S_END = 420;
const SPOTS = Array.from({ length: 8 }, (_, i) => ({ side: i % 2 ? 1 : -1, d: 66 + (i * 37) % 60, alt: [0, 70, 130, 20, 100, 0, 150, 40][i], kick: i % 4 }));
const SOUND_KICKS = [
  { ...KICK, tR: 94, kR: 96 }, { ...KICK, torso: -32, head: 16, tR: 132, kR: 152 },
  { ...KICK, rot: -16, torso: -20, tR: 104, kR: 112, tL: -70, kL: -100 }, { ...KICK, torso: -8, tR: 70, kR: 40, tL: -40, kL: -80 }];
function startSound(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; dm.face = -f;
  a.alt = dm.alt = a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { kind: 'sound', t: 0, f, x0: a.x, cx: clamp(dm.x, 160, W - 160), marks: [], prints: [] };
  $('name').textContent = 'Phá Rào Âm Thanh';
}
function soundStep() {
  const u = ult, t = ++u.t, a = me; a.life++;
  if (t === 2) say('Phá rào âm thanh.', 70);
  if (t < S_BLINK) { a.pose = mix(a.pose, { ...IDLE, torso: 36, head: -18, ...LOW, aB: -70, aF: -70, fF: -40, eye: 1 }, .2); if (t === 40) { shake = 14; flash = 6; } }
  if (t >= S_BLINK && t < S_BACK) { // mỗi 30 khung chớp tới một chỗ quanh địch, đá một cú rồi để vệt đá treo lại
    const i = (t - S_BLINK) / 30 | 0, k = (t - S_BLINK) % 30, s = SPOTS[i];
    if (k === 0) {
      a.x = clamp(u.cx + s.side * s.d, 70, W - 70); a.alt = s.alt; a.face = s.side > 0 ? -1 : 1;
      a.pose = { ...IDLE, ...SOUND_KICKS[s.kick], eye: 1 }; shake = 4;
      u.prints.push([a.x, a.face, t]);
      u.marks.push({ x: u.cx - a.face * 14, y: GY - 76 - s.alt * .55, f: a.face, r: 34 + s.kick * 6, born: t, hit: 0 });
    }
  }
  if (t === S_BACK) { a.x = u.x0; a.alt = 0; a.face = u.f; a.pose = { ...IDLE, torso: -6, head: 10, aF: 20, fF: 60, aB: -10, fB: 40, eye: 1 }; say('Giờ mới nghe thấy.', 70); }
  if (t > S_BACK) a.pose = mix(a.pose, { ...IDLE, torso: -6, head: 10, aF: 20, fF: 60, aB: -10, fB: 40, eye: 1 }, .1);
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
/* Thu Hồi Quyền Truy Cập: 0 hộp thoại, con trỏ bấm Đồng ý · 90 năm cú đá · 190 lôi Claude ra (nếu có) · 300 chốt, khoá chiêu · 360 hết */
const R_CLICK = 74, R_KICKS = 90, R_PULL = 190, R_BOOM = 300, R_END = 360;
function startRevoke(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; dm.face = -f;
  a.alt = dm.alt = a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { kind: 'revoke', t: 0, f, x0: a.x, cx: clamp(dm.x, 170, W - 170), claude: !!(dm.aiUser && dm.form === 2), out: 0 };
  $('name').textContent = 'Thu Hồi Quyền Truy Cập';
}
function revokeStep() {
  const u = ult, t = ++u.t, a = me, f = u.f; a.life++;
  if (t === 2) say('Thu hồi quyền truy cập.', 70);
  if (t < R_KICKS) a.pose = mix(a.pose, { ...IDLE, ...DESK, aF: 150, fF: 200, eye: 1 }, .15);
  if (t === R_CLICK) { flash = 4; shake = 6; }
  if (t >= R_KICKS && t < R_PULL) { // năm cú đá chớp hai bên địch
    const k = t - R_KICKS - 6;
    if (k >= 0 && k % 20 === 0 && k / 20 < 5) { const i = k / 20, side = i % 2 ? 1 : -1;
      a.x = clamp(u.cx + side * 74, 70, W - 70); a.face = side > 0 ? -1 : 1; a.pose = { ...IDLE, ...SOUND_KICKS[i % 4], eye: 1 };
      hurt(a, [20, 9999, 0, 0, 1]); sparks(dm.x, GY - 80, '#e8323a', 9); shake = 10; }
  }
  if (t === R_PULL) { a.x = clamp(u.cx - 120 * f, 70, W - 70); a.face = f; a.pose = { ...IDLE, ...DESK, aF: 100, fF: 100, eye: 1 }; if (!u.claude) say(dm.aiUser ? 'Không còn AI nào chiếm quyền.' : 'Đối tượng không dùng AI. Vẫn khoá.', 70); }
  if (t > R_PULL) a.pose = mix(a.pose, { ...IDLE, ...DESK, aF: 96, fF: 90, eye: 1 }, .12);
  if (u.claude && t === R_PULL + 70) { u.out = t; dm.form = 1; dm.play('idle'); flash = 8; shake = 16; say('Đã thu hồi Claude.', 70); }
  if (t === R_BOOM) { flash = 18; shake = 34; hurt(a, [110, 9999, 12, 'launch', 1]); dm.lock = { ...(dm.lock || {}), u: 180, wu: 180, su: 180 }; stampMark(dm, 'ĐÃ KHOÁ', 60); }
  if (dm.hurtT) dm.hurtT--;
  if (t >= R_KICKS) dm.step();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (flash) flash--; if (shake) shake--; if (dark) dark--; if (cam.t > 0) cam.t--; if (sayT && !--sayT) say('');
  if (t >= R_END) { ult = null; fx = []; a.alt = 0; a.pose = { ...a.pose, x: 0 }; a.play('idle'); $('name').textContent = ''; }
}
// đốm cam có tia (Claude trong người Khương), vẽ theo kiểu pixel
function claudeBlob(x, y, r, rot) { for (const [w, c] of [[8, OUT], [5, '#d97757']]) for (let i = 0; i < 10; i++) { const n = rot + i / 10 * 6.283, k = i % 2 ? .62 : 1; line(x, y, x + Math.cos(n) * r * k, y + Math.sin(n) * r * k, w, c); } disc(x, y, r * .3, '#fff6e0'); }
function revokeDraw() {
  const u = ult, t = u.t, a = me, f = u.f;
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  const fillAll = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  g.drawImage(bgc2, 0, 0);
  if (t < R_KICKS + 10) fillAll(`rgba(4,8,18,${.6 * clamp((R_KICKS + 10 - t) / 10, 0, 1)})`);
  dm.draw();
  if (u.claude && t > R_PULL && t <= R_PULL + 70) { // Claude bị lôi ra khỏi lưng, dây đỏ nối về tay Nhiệm
    const k = ease(clamp((t - R_PULL - 10) / 50, 0, 1)), bx = dm.x + 30 * f, by = GY - 100, hx = a.x + 40 * f, hy = GY - 92;
    const x = lerp(bx, (bx + hx) / 2, k), y = lerp(by, GY - 210, k) + Math.sin(t / 3) * 4 * (1 - k);
    pline([[hx, hy], [lerp(hx, x, .5), lerp(hy, y, .5) - 20], [x, y]], 4, TAG.red); claudeBlob(x, y, 20 + 6 * k, t / 9);
    if (t > R_PULL + 50) { const s = clamp(1.8 - (t - R_PULL - 50) * .16, 1, 1.8); g.save(); g.translate(x, y + 40); g.rotate(-.15); g.scale(s, s); g.strokeStyle = TAG.red; g.lineWidth = 4; g.strokeRect(-70, -18, 140, 36); g.fillStyle = TAG.red; g.font = '900 19px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText('ĐÃ THU HỒI', 0, 7); g.restore(); }
  }
  if (u.out && t > u.out && t < u.out + 40) { const k = (t - u.out) / 40; g.globalAlpha = 1 - k; claudeBlob(lerp((dm.x + a.x) / 2, a.x, k), GY - 210 + k * 90, 26 * (1 - k * .7), t / 6); g.globalAlpha = 1; } // Claude bị thu vào thẻ
  a.draw();
  for (const q of fx) q.draw(q.t);
  if (t < R_KICKS + 6) { // hộp thoại xin quyền, con trỏ bấm Đồng ý
    const o = ease(clamp(t / 10, 0, 1)) * clamp((R_KICKS + 6 - t) / 8, 0, 1), w = 520 * o, h = 200 * o, x = 400 - w / 2, y = 200 - h / 2, hit = t >= R_CLICK;
    g.fillStyle = OUT; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = '#f4f6fb'; g.fillRect(x, y, w, h);
    if (o > .98) {
      g.fillStyle = TAG.strap; g.fillRect(x, y, w, 28); g.fillStyle = '#ffffff'; g.font = '900 14px "Segoe UI",sans-serif'; g.textAlign = 'left'; g.fillText('THANH TRA AI · YÊU CẦU', x + 12, y + 19);
      g.fillStyle = '#1b1a22'; g.font = '800 24px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText('Thu hồi quyền truy cập?', 400, y + 76);
      g.font = '400 14px "Segoe UI",sans-serif'; g.fillText(`Đối tượng: ${dm.label}${dm.aiUser ? ' · có dùng AI' : ''}`, 400, y + 102);
      for (const [bx, lbl, on] of [[x + 70, 'Từ chối', 0], [x + 290, 'Đồng ý', 1]]) { g.fillStyle = OUT; g.fillRect(bx - 2, y + 128, 164, 46); g.fillStyle = on ? (hit ? '#ff8a90' : TAG.red) : '#d9dbe4'; g.fillRect(bx, y + 130, 160, 42); g.fillStyle = on ? '#ffffff' : '#1b1a22'; g.font = '800 17px "Segoe UI",sans-serif'; g.fillText(lbl, bx + 80, y + 157); }
      const k = ease(clamp((t - 30) / 36, 0, 1)), cx = lerp(700, x + 370, k), cy = lerp(400, y + 156, k);
      for (const [w2, c] of [[9, OUT], [5, '#ffffff']]) { line(cx, cy, cx, cy + 24, w2, c); line(cx, cy, cx + 17, cy + 17, w2, c); line(cx, cy + 24, cx + 17, cy + 17, w2, c); line(cx + 7, cy + 19, cx + 14, cy + 32, w2, c); }
      if (hit) for (let i = 0; i < 2; i++) { const rr = (t - R_CLICK) * 9 - i * 24; if (rr > 0) ring(x + 370, y + 151, rr, 3, '#ffffff'); }
      g.textAlign = 'left';
    }
  }
  const bar_ = 46 * ease(clamp(t / 30, 0, 1)) * clamp((R_END - t) / 30, 0, 1);
  g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar_); g.fillRect(-60, H - bar_, W + 120, bar_ + 60);
  if (t > R_BOOM - 30 && t < R_BOOM + 20) {
    const x = lerp(-470, 30, ease(clamp((t - R_BOOM + 30) / 12, 0, 1)));
    g.textAlign = 'left'; g.fillStyle = 'rgba(232,50,58,.92)'; g.fillRect(x - 40, 326, 520, 62); g.fillStyle = '#ffffff'; g.font = '900 32px "Segoe UI",sans-serif'; g.fillText('THU HỒI QUYỀN TRUY CẬP', x, 368, 470);
  }
  if (flash) fillAll(`rgba(255,236,236,${Math.min(.85, flash / 12)})`);
  g.restore();
}
// nhãn [AI] đỏ trên đầu đối thủ có AI khi Nhiệm là Thanh tra, cùng các chiêu đang bị khoá
function aiTag() {
  if (cut || over) return; const x = Math.round(dm.x), y = Math.round(GY - (dm.alt || 0) - 158), l = dm.lock || {}, mv = dm.aiMoves || {};
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '900 12px "Segoe UI",sans-serif'; g.textAlign = 'center';
  if (me.form === 2 && dm.aiUser) { g.fillStyle = OUT; g.fillRect(x - 20, y - 12, 40, 21); g.fillStyle = TAG.red; g.fillRect(x - 18, y - 10, 36, 17); g.fillStyle = '#ffffff'; g.fillText('[AI]', x, y + 3); }
  let row = 0; for (const k of ['u', 'wu', 'su']) if (l[k] > 0) { const s = `${mv[k] || k.toUpperCase()} khoá ${Math.ceil(l[k] / 60)}s`, yy = y - 22 - row++ * 15; g.fillStyle = 'rgba(20,15,26,.8)'; g.fillRect(x - 52, yy - 10, 104, 14); g.fillStyle = '#ff8a90'; g.fillText(s, x, yy + 1); }
  g.restore();
}
function ultStep() { if (ult.kind === 'sound') return soundStep(); if (ult.kind === 'revoke') return revokeStep(); ult = null; }
function ultDraw() { if (ult.kind === 'sound') soundDraw(); else if (ult.kind === 'revoke') revokeDraw(); }

/* ---------- sự kiện của chiêu ---------- */
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
const last = () => fx[fx.length - 1];
// dấu đỏ đóng lên người địch, đi theo địch
function stampMark(v, text, life) {
  add(life, t => { const s = t < 5 ? 1.8 - t * .16 : 1, x = v.x, y = GY - 92 - (v.alt || 0); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-.18); g.scale(s, s); g.globalAlpha = t > life - 15 ? (life - t) / 15 : 1;
    g.strokeStyle = TAG.red; g.lineWidth = 4; g.strokeRect(-62, -18, 124, 36); g.lineWidth = 2; g.strokeRect(-56, -13, 112, 26);
    g.fillStyle = TAG.red; g.font = '900 20px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText(text, 0, 7); g.restore(); });
}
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
  if (e.revoke) return startRevoke(a);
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
  if (e.dash2) { // lao tới trước khi đóng dấu, dừng trước mặt địch
    const go = clamp(Math.abs(tg.x - a.x) - 80, 0, e.dash2), x0 = a.x;
    add(6, () => { }, t => { if (kept(a, 'u')) a.x = clamp(x0 + go * f * ease(t / 6), 70, W - 70); });
  }
  if (e.stamp && got) { // đối thủ có AI: mỗi dấu đình chỉ một chiêu AI 4 giây, lần lượt chiêu đang khoá ít nhất
    stampMark(tg, 'VI PHẠM', 80); const mv = tg.aiMoves;
    if (mv) { const l = tg.lock || (tg.lock = {}), k = Object.keys(mv).sort((p, q) => (l[p] || 0) - (l[q] || 0))[0]; l[k] = 240; say(`Đình chỉ ${mv[k]}`, 60); }
  }
  if (e.rewind) { // Tua Lại: vạch nhiễu băng video, kéo địch về chỗ của 1 giây trước
    const [hx, ha] = a.hist[0] || [tg.x, tg.alt || 0];
    add(22, t => { g.globalAlpha = t < 16 ? .8 : (22 - t) / 6; for (let i = 0; i < 9; i++) { const y = (i * 53 + t * 31) % H; g.fillStyle = i % 3 ? 'rgba(127,216,255,.35)' : 'rgba(232,50,58,.35)'; g.fillRect(0, y, W, 3 + i % 4); }
      g.fillStyle = '#ffffff'; g.font = '900 18px "Segoe UI",sans-serif'; g.textAlign = 'left'; if ((t >> 2) % 2) g.fillText('◀◀ TUA LẠI', 20, 140); g.globalAlpha = 1; },
      t => { if (t !== 8 || !kept(a, 'wu')) return; tg.x = clamp(hx, 70, W - 70); tg.alt = Math.max(0, ha); tg.vy = 0; tg.play('hit'); const hp = tg.hp; hurt(a, [30, 9999, 0, 0, 1]); tg.slide = 0; if (tg.hp < hp) sparks(tg.x, GY - 70 - tg.alt, '#7fd8ff', 12); });
  }
  if (e.scan) { // Quét AI: tia quét chạy ngang cả sân trong 30 khung
    const x0 = a.x; let done = 0;
    add(32, t => { const x = x0 + f * t * 26; g.fillStyle = 'rgba(127,216,255,.18)'; g.fillRect(x - 18, 40, 36, GY - 40); g.fillStyle = '#7fd8ff'; g.fillRect(x - 2, 40, 4, GY - 40);
      for (let y = 50; y < GY; y += 22) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 10, y, 20, 2); } },
      t => { const x = x0 + f * t * 26, px = x0 + f * (t - 1) * 26; if (!done && (px - tg.x) * (x - tg.x) <= 0) { done = 1; if (tg.aiUser) { tg.clearFx(); say('Đã xoá hiệu ứng AI', 50); } hurt(a, [45, 9999, 4, 'stun', 1]); } });
  }
  if (e.report) { // Lập Biên Bản: 6 tờ giấy bay ghim quanh địch, rồi đập dấu
    const pins = [];
    add(70, t => { if (!kept(a, 'i')) return;
      for (let i = 0; i < 6; i++) { const b = 4 + i * 7, u = clamp((t - b) / 8, 0, 1); if (t < b) continue; const q = pins[i] || [0, 0];
        const x = lerp(a.x + 20 * f, tg.x + q[0], ease(u)), y = lerp(GY - 110, GY - 40 - tg.alt + q[1], ease(u)), r = u < 1 ? t * .6 + i : q[2] || 0;
        g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(r); g.fillStyle = OUT; g.fillRect(-13, -17, 26, 34); g.fillStyle = '#f4f6fb'; g.fillRect(-11, -15, 22, 30);
        g.fillStyle = '#8d8fa0'; for (let j = 0; j < 4; j++) g.fillRect(-7, -9 + j * 6, 14, 2); g.fillStyle = TAG.red; g.fillRect(-11, -15, 22, 4); g.restore(); } },
      t => { if (!kept(a, 'i')) return; for (let i = 0; i < 6; i++) if (t === 12 + i * 7) { pins[i] = [rnd(-34, 34), -rnd(0, 90), rnd(-.5, .5)]; hurt(a, [14, 9999, 0, 0, 1]); }
        if (t === 58) { const hp = tg.hp; hurt(a, [90, 9999, 10, 'down', 1]); flash = 8; shake = 22; if (tg.hp < hp) stampMark(tg, 'BIÊN BẢN', 90); } });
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
IMG.decode().then(() => { stage(); reset(1); boot(); });

/* ---------- trang thử riêng: sân đấu cắt bỏ từ dòng IMG.decode().then ở trên trở xuống ---------- */
const M1 = [['J', 'j', 'Đá liên hoàn'], ['S+J', 'sj', 'Xoạc'], ['U', 'u', 'Lướt Ảnh'], ['W+U', 'wu', 'Cước Lốc Xoáy'], ['S+U', 'su', 'Nhím Cuộn'], ['I', 'i', 'Phá Rào Âm Thanh'], ['W+I', 'wi', 'Bão Gai'], ['L', 'dash', 'Lướt'], ['S+I', 'tf', 'Biến Thanh tra AI']];
const M2 = [['J', 'j', 'Ba cú đá'], ['S+J', 'sj', 'Xoạc'], ['U', 'u', 'Đóng Dấu Vi Phạm'], ['W+U', 'wu', 'Tua Lại'], ['S+U', 'su', 'Quét AI'], ['I', 'i', 'Lập Biên Bản'], ['S+I', 'si', 'Thu Hồi Quyền Truy Cập'], ['L', 'dash', 'Lướt']];
let slow = 0, acc = 0, lastT = 0, shownForm = 0;
const reset0 = reset;
reset = form => { reset0(form); dm.label = 'Bao cát'; dm.hp = 1000; shownForm = 0; }; // bao cát: không có AI
buttons = function () {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Nhiệm · Dạng 1: Tốc độ' : 'Nhiệm · Dạng 2: Thanh tra AI';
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
  stepPower(); me.step(); dm.step(); track(); tickLocal();
  if (FREE.includes(dm.an) && dm.hp < 1000) dm.hp = Math.min(1000, dm.hp + 6);
  me.en = Math.min(300, me.en + .1);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say('');
  if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hpBar(x, y, w, v, max, c) { g.fillStyle = '#140f1a'; g.fillRect(x - 2, y - 2, w + 4, 14); g.fillStyle = c; g.fillRect(x, y, Math.round(w * clamp(v / max, 0, 1)), 10); }
function hudLocal() {
  hpBar(20, 16, 300, me.hp, 1000, '#7fd8ff'); hpBar(480, 16, 300, dm.hp, 1000, '#ff8a6a'); hpBar(20, 34, 200, me.en, 300, '#ffd34a'); hpBar(20, 52, 120, me.ap, 100, '#e8323a');
  g.fillStyle = '#ffffff'; g.font = '700 12px "Segoe UI",sans-serif'; g.textAlign = 'left';
  g.fillText(`Năng lượng ${Math.floor(me.en)}`, 230, 44); g.fillText(`Thanh tra ${Math.floor(me.ap)}%`, 150, 62);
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
  if (!cut) ghosts(me); me.draw(); aiTag();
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
