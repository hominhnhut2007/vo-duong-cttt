// Nhân vật, hiệu ứng, cảnh biến hình và phím bấm.
const mix = (a, b, t) => {
  const o = { ...b };
  for (const k in b) {
    if (typeof b[k] === 'number' && typeof a[k] === 'number') o[k] = lerp(a[k], b[k], t);
    else if (k === 't' && a.t) o.t = b.t.map((q, i) => [lerp(a.t[i][0], q[0], t), lerp(a.t[i][1], q[1], t), q[2], q[3]]);
    else if (k === 'open' && a.open) o.open = b.open.map((q, i) => lerp(a.open[i], q, t));
  }
  o.flip = b.flip; return o;
};
const FREE = ['idle', 'run', 'guard'];
const easeIO = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); // vào chậm ra chậm, cho các động tác ngã/dậy
const HOLDSTILL = ['hit', 'launch', 'down', 'lose', 'win', 'guard', 'kj', 'kjl'];

class Actor {
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ctx = 0; this.ai = ''; this.trio = { gpt: 0, gem: 0, cla: 0 }; this.full = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.auto = 40; this.parry = 0; this.boost = 1; this.ult = 1; this.busy = { u: 0, wu: 0, su: 0 }; this.esc = 0; this.sh = 0; this.hb = this.gr = 1; this.pose = { ...this.base(), sh: form === 1 ? 0 : 1, hb: 1 }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : HOV; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { if (this.armor && this.hp > 0 && ['hit', 'launch', 'down'].includes(n)) { this.armorHit = 10; return; } // giáp: đang gồng chiêu thì vẫn mất máu nhưng không bị ngắt
    this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; if (!['idle', 'run', 'jump', 'dash', 'win'].includes(n)) this.nt = 0; swingStart(this);
    const h = this === me && HAN[this.form][n]; if (h && !ult && !cut) stamp1(this, h, this.set()[n].n); } // con dấu chữ Hán (luc.js)
  step() { // đo đà (độ mỗi khung) của từng khớp, đòn sau nối tiếp từ đà này
    const b = this.pose; this.step1(); bladeStep(this); const q = this.pose, v = {}; for (const k of SWK) { const d = (q[k] || 0) - (b[k] || 0); v[k] = Math.abs(d) < 90 ? d : 0; } this.vel = v;
  }
  step1() {
    const a = this.set()[this.an]; this.t++;
    if (this === me) passive(this);
    if (a.f) { const q = { ...this.base(), ...a.f(this.t) }; if (this.an === 'idle' && this.from.sa !== undefined && this.t < 13) { const u = this.t / 13; this.pose = mix(this.from, q, u * u * (3 - 2 * u)); } /* thu kiếm về thế thủ êm */ else this.pose = this.t < 8 ? mix(this.pose, q, .35) : q; return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) {
        if (a.next) this.play(a.next);
        else { this.x = clamp(this.x + this.pose.x * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); }
        return this.step();
      }
      this.from = this.pose; if (a.k[this.i][2]) fire(this, a.k[this.i][2]);
    }
    const k = a.k[this.i]; this.ft++;
    const q = { ...this.base(), ...k[1] };
    if (q.typing) { const s = T / 3; q.t = [[96 + Math.sin(s) * 34, -150 + Math.abs(Math.sin(s * 2.1)) * 34, 1], [126 + Math.cos(s * 1.3) * 30, -142 + Math.abs(Math.cos(s * 1.9)) * 34, 1], bL, bR]; }
    if (q.reach || q.hoist || q.smash || q.flurry) {
      const D = clamp(Math.abs(dm.x - this.x) - q.x, 90, 700), yy = -112 - dm.alt, s = T * 1.9;
      q.t = q.flurry ? [[D + 10 + Math.sin(s) * 70, -118 + Math.cos(s * 1.3) * 52, 1, .1], [D + 10 - Math.sin(s) * 70, -118 - Math.cos(s * 1.7) * 52, 1, -.1], bL, bR] : [[D - 4, yy - 34, 1, q.reach ? .1 : undefined], [D + 4, yy + 22, 1, q.reach ? -.1 : undefined], bL, bR];
      q.open = q.flurry ? [0, 0, .8, .8] : q.reach ? [.9, .9, .8, .8] : [.15, .15, .8, .8];
    }
    this.armor = !!(a.armor && this.i < a.armor); if (this.armorHit) this.armorHit--;
    this.pose = mix(this.from, q, q.flurry ? .6 : a.smooth && this.i > 0 ? easeIO(clamp(this.ft / k[0], 0, 1)) : ease(clamp(this.ft / Math.min(k[0], k[0] > 30 ? 14 : this.form === 2 && k[0] < 9 ? 4 : 7), 0, 1)));
    if (!q.flurry && !(a.smooth && this.i > 0)) this.pose = STYLE.tween(mix, this.from, q, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (this.form === 1 && k[0] > 14 && this.ft > 6 && !HOLDSTILL.includes(this.an)) { const w = Math.min(1, (this.ft - 6) / 8), s1 = Math.sin(this.t / 7), s2 = Math.sin(this.t / 5 + 1); this.pose = { ...this.pose, torso: this.pose.torso + s1 * 1.6 * w, head: (this.pose.head || 0) + s2 * 2 * w, aB: this.pose.aB + s2 * 4 * w, fB: this.pose.fB + s1 * 5 * w, y: (this.pose.y || 0) + Math.abs(s1) * -1.5 * w }; } // giữ dáng lâu thì vẫn thở, không đứng đơ
    if (this.sw && this.sw.an === this.an && !(this.an === 'su' && this.nt)) { // tay kiếm: đường cong liền (vung.js)
      swingAt(this, this.t, this.pose); if (this.spk) { this.spk = 0; const s = swordAt(this); sparks(lerp(s.mid.x, s.tip.x, .7), lerp(s.mid.y, s.tip.y, .7), this.form === 2 ? '#d9b8ff' : '#ffcfa8', this.form === 2 ? 4 : 5); } for (const r of this.sw.d.tr || []) if (this.t === Math.ceil(r[0] + .01)) swingTrail(this, r);
    }
    this.pose.air = !!a.air || this.alt > 2;
  }
  draw(tint, alpha) {
    if (this.armorHit && alpha === undefined && !tint) tint = this.armorHit % 4 < 2 ? 'rgba(255,214,102,.55)' : undefined; // nháy vàng: đòn trúng vào giáp
    if ((this.pose.al ?? 1) < .05 && alpha === undefined) return; // đang lặn trong bóng (Hoán Ảnh)
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = (stop % 2 ? 5 : -5); }
    const dst = g, X0 = Math.round(this.x + jx), A0 = Math.round(this.alt), pose = ['hit', 'launch', 'down', 'lose'].includes(this.an) ? { ...this.pose, eye: 2 } : this.pose;
    g = octx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.translate(X0, GY); g.scale(this.face, 1);
    KREC = {}; const rec = KREC; try { (this.form === 1 ? draw1 : draw2)(pose); } finally { KREC = null; } g.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    g = dst; if (alpha !== undefined) g.globalAlpha = alpha;
    if (this.form === 2) { const ghost = alpha !== undefined; if (!ghost) { if (this.an !== 'lose') floorCurse(this); g.save(); g.translate(X0, GY - A0); g.scale(this.face, 1); spiritPaint(g, { ...pose, ...theoSau(this) }, 0, 0, tint ? .5 : BONG[FREE.includes(this.an) || this.an === 'jump' || this.an === 'dash' ? 0 : 1], this); g.restore(); } } // DEEKAY sau lưng, vẽ đúng cỡ pixel sân
    // người: dán 1:1 nên từng pixel là pixel của ảnh mẫu
    let s = spr; if (tint) { s = tcv; tcx.globalCompositeOperation = 'copy'; tcx.drawImage(spr, 0, 0); tcx.globalCompositeOperation = 'source-atop'; tcx.fillStyle = tint; tcx.fillRect(0, 0, BW, BH); }
    const px = X0 + this.face * Math.round(rec.x * SPRK), py = GY - A0 + Math.round(rec.y * SPRK), k = 1 / SPRK, sm = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false; g.save(); g.translate(px, py); g.scale(this.face, 1); g.drawImage(s, -CX, -CY); g.restore(); g.imageSmoothingEnabled = sm; g.globalAlpha = 1;
    if (this.form === 2 && alpha === undefined && pose.cover > .5) { g.save(); g.translate(X0, GY - A0); g.scale(this.face, 1); spiritPaint(g, { ...pose, ...theoSau(this) }, 0, 0, .9, this, 'front'); g.restore(); }
    if (this.form === 2 && alpha === undefined && !pose.noSword && !pose.rot) bladeFire(this);
    // lớp nháp chung giữ bản phóng to như mọi nhân vật khác: cảnh tuyệt kỹ chép hình từ đây
    octx.save(); octx.imageSmoothingEnabled = false; octx.translate(X0 + this.face * rec.x, GY + rec.y); octx.scale(this.face * k, k); octx.drawImage(s, -CX, -CY); octx.restore();
  }
}
const tcv = document.createElement('canvas'); tcv.width = BW; tcv.height = BH; const tcx = tcv.getContext('2d');

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, chatN = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(250, 1, form); dm = new Actor(form === 1 ? 415 : 440, -1, 1); $('dlg').style.display = 'none'; say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push(BOPHIM.goi({ t: 0, life, draw, tick, under }));

function sparks(x, y, c = '#fff3c8', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// tag: AI gây đòn (gpt, gem, cla). otg: đánh được cả khi địch đang nằm
function hurt(a, [dmg, range, kb, kind, all], tag, otg) {
  const v = a === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over) return;
  otg = otg || all; const soft = kind === 'soft'; if (soft) kind = 0;
  if (v.an === 'down' && !otg) return;
  if (v.an === 'dash' || (v === me && cut) || v.brk > 0) return;
  if (parryK(v, a, [dmg, range, kb, kind, all])) return;
  a.landed = 1;
  const block = (v.an === 'guard' || (v.form === 2 && v.an === 'su')) && v.face === -a.face;
  if (a === me) dmg *= 1.1; // +10% sát thương gốc mọi chiêu, giống sân đấu chung
  if (otg) dmg *= a.ult || 1; else if (a === me && a.form === 1) { if (combo >= 16) dmg *= .6; else if (combo >= 9) dmg *= .8; }
  if (a === me) dmg *= 1.1; // sát thương 110%
  if (v.form === 2) dmg *= .85; if (block) dmg *= .15; dmg = Math.round(dmg);
  v.hp = Math.max(0, v.hp - dmg); a.en = Math.min(300, a.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  if (a.form === 1) gainContext(a, tag); if (v.form === 1) v.ctx = Math.min(100, v.ctx + (block ? 2 : 6));
  const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 206 * SPRK - t * .7, kind ? 3 : 2));
  if (block && v.form === 2 && v.an === 'su') v.parry = 1;
  if (block) { punch(.03, 8, v.x, GY - 110 * SPRK); shake = Math.max(shake, 5); sparks(v.x + 34 * v.face, GY - 120 * SPRK, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; }
  if (v.hp <= 0) kind = v.form === 1 ? 'launch' : 'lose';
  if (v.form === 2 && !kind && v.hp > 0) { sparks(v.x + 30 * v.face, GY - 130 * SPRK, '#f6dfb0', 9); stop = 3; return; } // giáp: đòn nhẹ không làm khựng
  if (all) v.face = v.x > a.x ? -1 : 1; else v.face = -a.face;
  v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70);
  if (!soft || FREE.includes(v.an)) v.play(v.form === 2 && kind !== 'lose' ? 'hit' : kind || 'hit');
  const heavy = impact(v, a, dmg, kind, soft); stop = soft ? 0 : heavy; if (a === me) { combo++; comboT = 90; }
  if (v.hp <= 0) { over = 150; buf = null; say(v === me ? 'Hết hiệp' : 'K.O.', 140); }
}

/* ---------- ba con đường sang dạng 2 ---------- */
function gainContext(a, tag) {
  if (!tag) { a.ctx = Math.min(100, a.ctx + 4); return; }
  a.ctx = Math.min(100, a.ctx + (tag === a.ai ? 4 : 20)); a.ai = tag; a.trio[tag] = 480;
  if (a.trio.gpt && a.trio.gem && a.trio.cla && !a.full) { a.full = 600; a.trio = { gpt: 0, gem: 0, cla: 0 }; if (a === me) { say('Full Stack! Bấm J+K'); flash = 4; } }
}
function route(a = me) { // đường đang mở, ưu tiên đường rẻ nhất
  if (a.form !== 1) return null;
  if (a.rescue && a.hp > 0 && a.hp <= 350) return { id: 'low', cost: 0 };
  if (a.full && a.en >= 100) return { id: 'full', cost: 100 };
  if (a.ctx >= 100 && a.en >= 100) return { id: 'ctx', cost: 100 };
  return null;
}
// Số cân bằng dạng 1. AGENT_CD: hồi ChatGPT, Gemini, Claude (frame). AUTO_REPLY: [hồi chiêu, số frame bị khựng trước khi né].
const AGENT_CD = [150, 140, 190], AUTO_REPLY = [390, 8];
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) {
  const st = String(n); x -= st.length * 2 * s;
  for (const [o, c] of [[1, '#1a1024'], [0, '#ffe08a']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); }
  }));
}
function win(x, y, w, h, c, bar) {
  x = Math.round(x); y = Math.round(y); box(x, y, w, h, c); g.fillStyle = bar; g.fillRect(x, y, Math.round(w), 6);
  g.fillStyle = '#fff'; g.fillRect(x + 3, y + 2, 2, 2); g.fillRect(x + 7, y + 2, 2, 2);
}
function chat(x, y, odd) {
  x = Math.round(x); y = Math.round(y); const c = odd ? '#7fe0c4' : '#10a37f';
  box(x - 27, y - 17, 54, 34, c); g.fillStyle = '#1a1024'; g.fillRect(x - 22, y + 17, 10, 7); g.fillStyle = c; g.fillRect(x - 20, y + 14, 6, 8);
  g.fillStyle = odd ? '#1a1024' : '#eafff8'; [40, 44, 36, 42, 24].forEach((w, i) => g.fillRect(x - 22, y - 12 + i * 5, w, 2));
}
function miniTentacle(x0, y0, x1, y1, s) {
  for (const [r, c] of [[5, '#2a1210'], [4, '#d97757']]) for (let i = 0; i <= 18; i++) { const u = i / 18; disc(lerp(x0, x1, u) + Math.sin(u * Math.PI) * s * 12, lerp(y0, y1, u), r, r === 4 && i % 5 === 0 ? '#f6dfb0' : c); }
}

/* ---------- ba con AI gắn trong katana ---------- */
const AGENT = { gpt: { mv: 'u', name: 'ChatGPT', cd: AGENT_CD[0], life: 58, c: '#10a37f', bg: '#eafff8' }, gem: { mv: 'wu', name: 'Gemini', cd: AGENT_CD[1], life: 46, c: '#4285f4', bg: '#eef2ff' }, cla: { mv: 'su', name: 'Claude', cd: AGENT_CD[2], life: 46, c: '#d97757', bg: '#fdf0e6' } };
function agentBox(x, y, t, id, life) {
  const A = AGENT[id], k = ease(clamp(Math.min(t / 7, (life - t) / 7), 0, 1)); if (k <= .05) return;
  const w = 58 * k, h = 42 * k, yy = y + Math.sin(t / 7) * 3; win(x - w / 2, yy - h / 2, w, h, A.bg, A.c); if (k < .95) return;
  if (id === 'gpt') { g.fillStyle = A.c; [36, 42, 26].forEach((n, i) => g.fillRect(Math.round(x - 21), Math.round(yy - 6 + i * 8), n, 3)); }
  else if (id === 'gem') { star4(x - 8, yy + 4, 14, '#4285f4'); star4(x + 12, yy - 2, 10, '#9b72cb'); }
  else burst(x, yy + 3, 14, t / 16, A.c, 10, 3);
}
function passive(a) { // Auto-Reply: dính combo thì Claude kéo Khương lướt ra, có hồi chiêu
  for (const k in a.busy) if (a.busy[k]) a.busy[k]--;
  if (a.esc) a.esc--;
  if (a.form !== 1 || a.esc || a.an !== 'hit' || a.t < AUTO_REPLY[1] || a.hp <= 0 || over || cut || ult || a.alt > 40) return;
  a.esc = AUTO_REPLY[0];
  const away = dm.x > a.x ? -1 : 1, room = away < 0 ? a.x - 70 : W - 70 - a.x;
  a.play('dash'); a.face = room > 150 ? away : -away; // kẹt góc thì lướt xuyên qua địch
  a.pose = { ...a.pose, x: 0 }; buf = null; say('Auto-Reply: để mình né hộ.', 50);
  const x = a.x; add(24, t => { agentBox(x, GY - 250, t, 'cla', 24); });
}

/* ---------- sự kiện của chiêu ---------- */
// vùng trúng: người phải còn đứng trong khoảng w quanh x và thấp hơn h thì mới dính đòn
const inBox = (v, x, w, h = 130) => Math.abs(v.x - x) < w && (v.alt || 0) < h;
function fire(a, e) {
  const f = a.face, X = o => a.x + (a.pose.x + o) * f, Y = o => GY + o - a.alt;
  if (e.say) say(e.say); if (e.dark) dark = e.dark; if (e.flash) flash = e.flash; if (e.shake) shake = e.shake; if (e.hit) hurt(a, e.hit, 0, e.hit[1] >= 700);
  if (e.arc) { const [x, y, r, a0, a1] = e.arc, px = X(x), py = Y(y); add(9, t => { g.save(); g.translate(Math.round(px), Math.round(py)); g.scale(f, 1); const k = 1 - t / 9, R1 = r * (1.12 + t * .02); const th = m => R1 - Math.min(R1 * m, 34 * m * 2); arc(0, 0, th(.55), R1 + 3, a0 - 6, a1 + 6, '#1a1024', k); arc(0, 0, th(.48), R1, a0, a1, a.form === 2 ? '#8a4be8' : '#7fd4ff', k); arc(0, 0, th(.26), R1 - 3, a0, a1, '#fffaf0', k); g.restore(); }); }
  if (e.line) { const [x, y, l] = e.line, px = X(x), py = Y(y); add(7, t => { for (let i = -2; i < 3; i++) line(px + f * i * i * 3, py + i * 7, px + f * (l + 20 - i * i * 8), py + i * 7, t < 4 ? 2 : 1, '#fffaf0'); }); }
  if (e.blink) { // lướt: chỉ vài vệt gió, không dựng lại tàn ảnh nhân vật (rất nặng)
    const col = a.form === 2 ? '#9d63f5' : '#50c8ff'; add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - a.face * (24 + i * 8 + t * 5); line(x, GY - a.alt - 34 - i * 30, x - a.face * (58 - t * 5), GY - a.alt - 34 - i * 30, 2, col); } });
  }
  if (e.boom) sparks(X(e.boom[1]), Y(e.boom[2]), e.boom[0], 12);
  if (e.spark && a.sw && a.sw.d.tr) a.spk = 1; /* tia lửa nổ ở lưỡi kiếm, sau khi có dáng của khung này */ else if (e.spark) sparks(X(e.spark[0]), Y(e.spark[1]), a.form === 2 ? '#d9b8ff' : '#ffcfa8', a.form === 2 ? 4 : 5);
  if (e.trail && !(a.sw && a.sw.d.tr)) bladeTrail(a, NGUYEN, 9);
  if (e.kit) KIT[e.kit](a, e);
  if (e.agents) {
    const C = [['#eafff8', '#10a37f'], ['#eef2ff', '#4285f4'], ['#fdf0e6', '#d97757']], cx = dm.x, P = [[-112, -256], [-30, -294], [52, -256]];
    add(96, t => P.forEach((p, i) => {
      const k = ease(clamp((t - i * 5) / 10, 0, 1)); if (k <= 0) return; const x = cx + p[0], y = GY + p[1]; win(x, y + 20 * (1 - k), 60 * k, 44 * k, ...C[i]); if (k < 1) return;
      if (i === 0) { g.fillStyle = '#10a37f';[38, 44, 30].forEach((w, j) => g.fillRect(Math.round(x) + 8, y + 14 + j * 8, w, 3)); } else if (i === 1) star4(x + 30, y + 25, 14, '#6f7fe8'); else burst(x + 30, y + 25, 13, t / 20);
      const b = (t + i * 9) % 27; if (t > 20 && b < 9) { line(x + 30, y + 46, cx, GY - 96 * SPRK, b < 3 ? 7 : 4, C[i][1]); line(x + 30, y + 46, cx, GY - 96 * SPRK, 2, '#fff'); }
    }), t => {
      if (t > 22 && t < 86 && t % 9 === 0 && inBox(dm, cx, 100)) hurt(a, [18, 900, 0], 0, 1);
      if (t === 92) { flash = 8; shake = 10; if (inBox(dm, cx, 100)) hurt(a, [60, 900, 10, 'launch'], 0, 1); C.forEach(c => sparks(cx, GY - 110 * SPRK, c[1], 10)); }
    });
  }
  if (e.panic) {
    const px = X(76); shake = 14; flash = 4; hurt(a, [150, 420, 26, 'launch', 1], 0, 1); sparks(px, GY - 12, '#b9bdc3', 14);
    add(26, t => { const r = t * 12; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const h = Math.max(0, 54 - t * 2 - i * 8); if (h > 0 && r > i * 13) box(px + s * (r - i * 13) - 4, GY - h, 8, h, ['#4f7cff', '#e8ecff', '#35d0ff'][i % 3]); } });
    add(16, () => { for (let i = 0; i < 26; i++) { g.fillStyle = ['#2f5bea', '#ffffff', '#35d0ff', '#101018'][i % 4]; g.fillRect(rnd(0, W) | 0, rnd(0, H) | 0, rnd(20, 180) | 0, rnd(2, 9) | 0); } });
  }
  if (e.slam) {
    const px = X(e.slam[0]);
    add(18, t => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 26 - t * 1.5 - i * 3; if (h > 3) disc(px + s * (t * 5 + i * 14), GY - h / 2, Math.round(h / 3), i % 2 ? '#cbb9a2' : '#8f8474'); } line(px - 60 - t * 3, GY + 2, px + 60 + t * 3, GY + 2, 3, '#ffd9bd'); });
  }
  if (e.cut) curseCut(a, ...e.cut);
  if (e.rip && a.form === 2) clawMark(X(e.rip[0]), Y(e.rip[1]), f, 1); else if (e.rip) { const px = X(e.rip[0]), py = Y(e.rip[1]); add(10, t => { for (const [o, c] of [[0, '#9455db'], [9, '#eacfff']]) { const q = 10 + t * 7 - o; if (q > 4) ring(px, py, q, Math.max(1, 8 - t), c); } }); }
  if (e.quake) { const px = X(e.quake[0]); add(30, t => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = t * 13 - i * 34; if (q < 0) continue; const h = Math.max(0, 74 - q * .16 - i * 3) * Math.sin(Math.min(1, (t - i * 2.6) / 8) * Math.PI / 2) * (t > 20 ? (30 - t) / 10 : 1); if (h > 4) { line(px + s * q, GY, px + s * (q + 10), GY - h, 10, '#1c0f2b'); line(px + s * q, GY, px + s * (q + 10), GY - h, 6, '#9455db'); line(px + s * q, GY, px + s * (q + 8), GY - h * .7, 2, '#eacfff'); } } }); }
  if (e.grab) { const x0 = dm.x, tx = clamp(a.x + e.grab[0] * f, 80, W - 70); a.held = dm.an !== 'idle' || Math.abs(dm.x - a.x) < 720; add(13, () => { }, t => { if (!a.held || over) return; if (dm.an !== 'hit') dm.play('hit'); const u = ease(t / 13); dm.x = lerp(x0, tx, u); dm.alt = e.grab[1] * u; dm.vy = 0; }); }
  if (e.drop) { dm.alt = 0; dm.vy = 0; }
  if (e.barrage) { a.boost = a.parry ? 2 : 1; a.parry = 0; if (a.boost > 1) { flash = 8; say('Bạn nói QUÁ đúng! Đòn x2', 80); } add(30, () => { }, t => { if (t % 5 === 0) { hurt(a, [14 * a.boost, 420, 0]); sparks(X(rnd(180, 260)), Y(-rnd(80, 160)), '#d9a9fe', 6); } }); }
  if (e.counter) hurt(a, [50 * a.boost, 460, 14, 'launch', 1]);
  if (e.pull && (dm.x - a.x) * f > 0 && Math.abs(dm.x - a.x) < 400) { const tx = a.x + 150 * f, x0 = dm.x; add(21, () => { }, t => { if (t > 6 && Math.abs(x0 - a.x) > 150) dm.x = lerp(x0, tx, ease((t - 6) / 15)); if (dm.an === 'idle') dm.play('hit'); }); }
  if (e.think) {
    const px = X(6);
    add(e.think, t => { for (let i = 0; i < 14; i++) { const an = i * 2.4 + t / 14, r = 120 * (1 - ((t * 2 + i * 9) % 54) / 54) + 16; disc(px + Math.cos(an) * r, GY - 170 * SPRK + Math.sin(an) * r * .8, 2, i % 2 ? '#d8b0f6' : '#9455db'); } lowres(q => { const y = GY - 206; for (let i = 0; i < 7; i++) stream(q, px + (noise(i + 3) - .5) * 560, i % 2 ? GY : 60, px + 4, y, 4 + t * .12, t * 1.6, i * 4.7); darkOrb(q, px + 4, y, 8 + t * .75, t, t > 24 ? 1 : 0); }); if (t % 4 === 0) shake = Math.max(shake, 4 + t / 5 | 0); });
  }
  if (e.nova) blast(X(6), GY - 90, 230, PAL.chu, { up: 1 });
  if (e.boom2) blast(X(e.boom2[0]), Y(e.boom2[1]), e.boom2[2], PAL.chu, { air: 1, lite: 1 });
  if (e.shield) { const px = X(76); add(e.shield, t => { for (let i = 0; i < 6; i++) { const b = i * 60 + t * 3; arc(px, GY - 132 * SPRK, 52, 58, b - 18, b + 18, i % 2 ? '#d8b0f6' : '#b47ff0'); } }); }
  if (e.term) {
    const cx = dm.x;
    const L = ['> claude "đánh bại đối thủ"', '  đọc chuyển động địch…  xong', '  sửa 4 file…            xong', '  chạy test…             đạt', '  triển khai!'];
    add(92, t => {
      const k = ease(Math.min(1, t / 10)), w = 400 * k, x = 400 - w / 2; win(x, 74, w, 126 * k, '#1f1b1a', '#d97757');
      if (k === 1) { g.font = '700 14px Consolas,monospace'; let n = (t - 10) * 1.9; L.forEach((s, i) => { if (n > 0) { g.fillStyle = i ? '#f0d9c4' : '#f0a37f'; g.fillText(s.slice(0, n | 0), x + 16, 102 + i * 22); } n -= s.length; }); }
      for (let i = 0; i < 5; i++) { const q = t - 18 - i * 14; if (q < 0 || q >= 9) continue; const s = i % 2 ? 1 : -1, u = Math.min(1, q / 4), x0 = cx - 90, y0 = GY - 110 * SPRK - s * 64; for (const [w2, c] of [[q < 5 ? 8 : 3, '#d97757'], [2, '#fff']]) line(x0, y0, x0 + 180 * u, y0 + s * 128 * u, w2, c); }
    }, t => { if (t > 18 && (t - 20) % 14 === 0 && t < 80 && inBox(dm, cx, 110)) hurt(a, [30, 900, 0], 0, 1); });
  }
  if (e.compact) startUlt(a);
}

/* ---------- dụng cụ dựng cảnh (cảnh biến hình và tuyệt kỹ: canh.js) ---------- */
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = align; g.fillStyle = '#0d0605'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + 56 * k); g.fillRect(-60, H - 56 * k, W + 120, 60 + 56 * k); }
function stamp(pose, form, x, y, face, k) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); (form === 1 ? draw1 : draw2)(pose); g.restore(); }
function rays(x, y, col, t, r0) { g.strokeStyle = col; g.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const a = i * .2417 + t / 90, r = r0 + (i * 53 + t * 9) % 150; g.lineWidth = i % 3 ? 2 : 5; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * 640, y + Math.sin(a) * 640); g.stroke(); } }
/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Trảm (bấm 4 lần)'], ['S+J', 'sj', 'Tảo: quét chân'], ['K J', 'kj', 'Giáng: chém từ trên không'], ['U', 'u', 'Khí: ba lưỡi kiếm khí'], ['W+U', 'wu', 'Long: hai rồng'], ['S+U', 'su', 'Thiểm: rút kiếm lướt chém'], ['I', 'i', 'Kiếm: mưa kiếm'], ['S+I', 'wi', 'Không: chém khắp sân'], ['', 'cs', 'Phản (thủ đúng lúc)'], ['J+K', 'tf', 'Nhập (biến hình)'], ['L', 'dash', 'Bộ (lướt)'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Trảm (bấm liên tục)'], ['S+U', 'sj', 'Nã: tóm đập'], ['K J', 'kj', 'Trụy: lao từ trời xuống'], ['U', 'u', 'Toản: mũi khoan'], ['W+U', 'wu', 'Bạo: gồng rồi nổ'], ['S+J', 'su', 'Phản: đỡ rồi đấm trăm quyền'], ['I', 'i', 'Diệt: quả cầu hố đen'], ['S+I', 'si', 'Vực: khai triển lãnh địa'], ['L', 'dash', 'Bộ (lướt)'], ['', 'hit', 'Trúng đòn'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const AI = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 200 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, ai = AI.includes(now) && me.i >= (me.form === 1 ? me.set()[now].cx || 1 : now === 'su' ? 2 : 1) && (me.form === 1 || me.landed) && n !== now;
  return (jab || ai) && (n === 'dash' || AI.includes(n) || ['i', 'wi', 'si'].includes(n));
}
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') || (['hit', 'launch', 'down'].includes(me.an) && me.rescue && me.hp <= 350) ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < (me.form === 1 ? 4 : 5)) buf = 'j' + (+m[1] + 1); return; }
    if (AI.includes(me.an) && me.form === 1 && me.landed && me.i >= (me.set()[me.an].cx || 1) && !me.chain.includes('j1')) { settle(); me.chain.push('j1'); return go('j1'); }
    if (free) { aim(); go('j1'); } return;
  }
  if (!free && !canCancel(n)) return;
  if (me.form === 1 && me.busy[n]) { if (me.busy[n] < 40) say(AGENT[{ u: 'gpt', wu: 'gem', su: 'cla' }[n]].name + ' đang bận', 24); return; }
  const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50);
  if (!me.set()[n]) return; me.en -= c;
  me.ult = free || me.form === 2 ? 1 : .8;
  if (free) { if (n !== 'dash') aim(); } else { settle(); const keep = [...me.chain, n]; me.chain = keep; }
  if (n === 'kj' && me.form === 1) me.vy = 8.4;
  if (AI.includes(n) && !me.chain.includes(n)) me.chain.push(n);
  if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; }
  go(n);
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + me.pose.x * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function fill() { me.en = 300; if (me.form === 1) me.ctx = 100; }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: DKDZ + katana AI' : 'Dạng 2: DKDZ + DEEKAY';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = f; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => act(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === '3') fill(); if (k === 'B') toggleBot(); if (k === 'T') toggleSlow(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if ('JUIK'.includes(k)) BOPHIM.nut(k, key, act, () => { if (FREE.includes(me.an) && !cut) { me.vy = 8.4; go('jump'); } });
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, 'khuong1'); STYLE.stage(bgc2, 'khuong2'); } // sân chung: shared/style.js
function autoHit(f) { // tay thứ ba của DEEKAY tự săn địch, không cần bấm
  const flip = Math.floor(T / 48) % 2 ? 1 : -1;
  const kx = -f * 104, ky = flip > 0 ? -150 : -46, kieu = flip > 0 ? 1 : 0; // khe bóng mở sát địch, một cánh tay quỷ thò ra cào
  add(22, t => { const x = dm.x, y = GY - 74 - dm.alt, m = Math.min(1, t / 4) * Math.min(1, (22 - t) / 6), u = t < 7 ? ease(clamp((t - 1) / 6, 0, 1)) : 1 - ease(clamp((t - 9) / 11, 0, 1)), s = clamp((t - 3) / 6, 0, 1); if (m <= 0) return; kheBong(x + kx, GY + ky - dm.alt, Math.atan2(y - (GY + ky - dm.alt), -kx), m * .8, t); tayKhe(x + kx, GY + ky - dm.alt, x + f * 8, y + lerp(-flip * 34, flip * 26, s), u, 1.05, .96, kieu);
  }, t => { if (t === 6 && !over && dm.an !== 'down') { const keep = me.face, l = me.landed; me.face = f; hurt(me, [14, 360, 0, 'soft']); me.face = keep; me.landed = l; } }, 1);
}
function world() { for (const a of [me, dm]) if (a.brk > 0) a.brk--;
  // năng lượng, đồng hồ Full Stack, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (me.full) me.full--; for (const k in me.trio) if (me.trio[k]) me.trio[k]--;
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  if (me.form === 2) {
    me.en = Math.min(300, me.en + .1);
    const d = dm.x - me.x; if (me.auto > 0) me.auto--;
    if (me.auto <= 0 && (me.pose.grow ?? 1) > .6 && !['u', 'wu', 'sj', 'kj', 'ku', 'ki', 'wi'].includes(me.an) && Math.abs(d) < 340 && dm.an !== 'down' && !['hit', 'lose', 'win', 'i', 'si'].includes(me.an)) { me.auto = 80; autoHit(Math.sign(d) || 1); }
  }
  const r = route(); if (r && warned !== r.id) { warned = r.id; if (r.id !== 'full') say(r.id === 'low' ? 'Kiệt sức! J+K để gọi DEEKAY' : 'Context đầy! Bấm J+K', 110); } if (!r) warned = '';
  const solid = o => !['dash', 'launch', 'down'].includes(o.an) && !o.alt, gap = dm.x - me.x;
  if (solid(me) && solid(dm) && Math.abs(gap) < 64) { const s = gap < 0 ? -1 : 1; dm.x = clamp(dm.x + 3 * s, 70, W - 70); me.x = clamp(me.x - 3 * s, 70, W - 70); }
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 175;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(35, 80) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.landed && dm.i === (dm.set()[dm.an].c || 2) && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; return; }
  stepPower();
  if (cut) cutStep(); else {
    const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); const want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 1 ? 4 : 5.4), 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === (me.set()[me.an].c || 2) && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * (me.form === 1 ? 24 : 30), 70, W - 70);
    world();
  }
  if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; }
  if (dm.alt > 0 && !(me.form === 2 && (me.an === 'sj' || me.an === 'u' && me.i === 2))) dm.alt = Math.max(0, dm.alt - 11);
  me.step(); dm.step();
  if (!bot && !over && dm.an === 'idle' && me.an === 'idle' && me.t > 25 && !cut && !fx.length) { const gap = me.form === 1 ? 165 : 190, to = me.x < 400 ? me.x + gap : me.x - gap; if (Math.abs(to - dm.x) > 4) dm.x += Math.sign(to - dm.x) * 4; dm.face = dm.x > me.x ? -1 : 1; me.face = -dm.face; }
  for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life);
  if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hud() {
  const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#2b2734'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); };
  bar(20, 16, 330, 14, me.hp / 1000, me.hp <= 350 ? '#e8563f' : '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1);
  for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? '#f0a37f' : '#4fb4ff');
  if (me.form === 1) {
    bar(20, 51, 198, 7, me.ctx / 100, me.ctx >= 100 && T % 20 < 10 ? '#ffd9bd' : '#d97757');
    [['gpt', '#10a37f'], ['gem', '#7a7df0'], ['cla', '#d97757']].forEach(([k, c], i) => { const x = 232 + i * 26, on = me.full || me.trio[k]; box(x, 37, 20, 21, on ? c : '#2b2734'); if (on) { if (i === 0) { g.fillStyle = '#eafff8'; [12, 12, 7].forEach((w, j) => g.fillRect(x + 4, 42 + j * 4, w, 2)); } else if (i === 1) star4(x + 10, 47, 7, '#fff'); else burst(x + 10, 47, 7, 0, '#fff0e2', 8, 2); } });
  }
  if (T % 6 === 0) panel();
}
function panel() {
  const p = $('paths'); p.hidden = me.form !== 1; $('p2').hidden = me.form !== 2; if (p.hidden) return; const r = route(), en = me.en >= 100, n = Object.values(me.trio).filter(Boolean).length;
  const set = (id, ok, txt) => { const e = $('p-' + id); e.classList.toggle('on', ok); const s = e.lastElementChild; if (s.textContent !== txt) s.textContent = txt; };
  const lack = 'Đủ rồi, thiếu 1 vạch năng lượng';
  set('full', !!me.full && en, me.full ? (en ? `Bấm J+K, còn ${Math.ceil(me.full / 60)} giây` : lack) : `${n}/3 AI đã trúng`);
  set('ctx', me.ctx >= 100 && en, me.ctx >= 100 ? (en ? 'Bấm J+K' : lack) : `${Math.floor(me.ctx)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm J+K, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
}
function render() {
  if (ult) return ultDraw();
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0); const two = me.form === 2;
  if (cam.t > 0) { const z = 1 + cam.k * cam.t / cam.max; g.translate(cam.x, cam.y); g.scale(z, z); g.translate(-cam.x, -cam.y); }
  g.drawImage(two ? bgc2 : bgc, 0, 0);
  if (two) { // mặt trời tia sáng quay chậm, sau đó vẽ lại nhà cửa bằng phần dưới của nền
    burst(400, 150, 128 + Math.sin(T / 30) * 6, T / 260, '#e08a66', 12, 15); disc(400, 150, 30, '#f6c79a');
    g.drawImage(bgc2, 0, 236, W, H - 236, 0, 236, W, H - 236);
    for (let i = 0; i < 26; i++) { const y = H - ((T * (1 + i % 3 * .5) + i * 71) % H), x = (i * 137 + Math.sin(T / 40 + i) * 18) % W; g.fillStyle = i % 3 ? '#d97757' : '#f6dfb0'; g.fillRect(x | 0, y | 0, 3, 3); }
  }
  if (dark) { g.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { const w = a.form === 2 ? 60 : 52; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect((a.x - w) | 0, GY - 1, w * 2, 4); g.fillRect((a.x - w + 10) | 0, GY + 3, w * 2 - 20, 2); }
  for (const f of fx) if (f.under) f.draw(f.t); // lớp dưới vẽ trước cả hai người, giống sân đấu
  dm.draw('rgba(52,70,110,.5)');
  if (two && me.an !== 'lose') for (let i = 0; i < 12; i++) { const u = (T * 2 + i * 23) % 130, x = me.x + me.pose.x * me.face + Math.sin(i * 2.3 + T / 16) * (58 - u * .25); disc(x, GY + me.pose.y - 12 - u * 1.7, u < 60 ? 4 : u < 100 ? 3 : 1, i % 3 ? '#d97757' : '#f6dfb0'); }
  if (!cut) ghosts(me);
  me.draw();
  if (me.form === 1 && me.pose.glow) bladeGlow(me);
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t); if (me.form === 1 && route() && !cut) { const h = swordAt(me).hand; burst(h.x, h.y, 11 + Math.sin(T / 5) * 3, T / 24, '#f0a37f', 12, 3); }
  if (combo > 1) num(combo, W - 60, 92, 7);
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); }
}
let last = 0;
function loop(ts) { // xin khung kế tiếp trước, để một lỗi vẽ không bao giờ làm game đứng hình
  requestAnimationFrame(loop);
  const dt = Math.min(60, ts - last); last = ts; if (window.DBG_HOLD) return;
  try { acc += dt * (slow ? .25 : 1); if (!slow && dt > 14.5 && acc > 13.5 && acc < 16.66) acc = 16.66; // màn hình 60Hz: mỗi khung đúng một nhịp, không lúc 0 lúc 2
    while (acc >= 16.66) { acc -= 16.66; tick(); } render(); }
  catch (e) { console.error(e); ult = null; cut = null; fx = []; stop = 0; }
}
/* ---------- cảnh vào sân: đang gõ MacBook, MacBook hoá thành katana (sân đấu gọi, 150 khung) ---------- */
const INTRO = (() => {
  const TYPE = { noSword: true, torso: 8, head: 12, aF: 22, fF: 96, aB: 8, fB: 90 }, DRAW = { torso: -4, head: -6, aF: 92, fF: 128, sa: 165 };
  function macbook(x, y, f, al = 1, hot = 0) { // bản lề ở phía xa người, màn hình ngửa về phía mặt
    g.globalAlpha = al;
    line(x - 9 * f, y, x + 16 * f, y, 7, '#1a1024'); line(x - 8 * f, y - 1, x + 15 * f, y - 1, 3, '#cfd3da');
    line(x + 16 * f, y - 2, x + 23 * f, y - 24, 9, '#1a1024'); line(x + 16 * f, y - 2, x + 23 * f, y - 24, 5, hot ? '#f0a37f' : '#aeb3bc');
    line(x + 14 * f, y - 5, x + 20 * f, y - 23, 2, hot ? '#fff6e0' : '#8fe9ff'); disc(x + 20 * f, y - 13, 2, hot ? '#ffffff' : '#d97757');
    g.globalAlpha = 1;
  }
  let bits = [];
  return {
    step(t) {
      if (t === 1) { bits = Array.from({ length: 34 }, (_, i) => ({ u: i / 33, dx: rnd(-26, 26), dy: rnd(-34, 14), c: ['#fff6e0', '#f0a37f', '#d97757', '#cfeaff'][i % 4] })); say('Sửa nốt cái bug này đã…', 60); }
      if (t < 70) me.pose = { ...IDLE, ...TYPE, fF: 96 + Math.sin(t * 1.3) * 5, fB: 90 + Math.sin(t * 1.3 + 2) * 5 };
      else if (t < 104) me.pose = mix({ ...IDLE, ...TYPE }, { ...IDLE, ...DRAW, noSword: true }, ease((t - 70) / 34));
      else { me.pose = mix({ ...IDLE, ...DRAW }, IDLE, ease(clamp((t - 114) / 20, 0, 1))); if (t >= 114) { notoPose(me.pose, { ...DRAW, roll: 1 }, t - 114, 15, 17); if (t === 146) { me.pose.sh = 0; clickBao(me); } } }
      me.pose.noSword = t < 104;
      if (t === 70) say('Compile thành kiếm.', 60);
      if (t === 104) { const s = swordAt(me); slashStar(s.mid.x, s.mid.y, -.9 * me.face, STEEL, 70); sparks(s.hand.x, s.hand.y, '#f6dfb0', 14); shake = 9; flash = 3; }
      if (t > 146) { me.pose = { ...IDLE, sh: 0, hb: 1 }; me.sh = 0; }
    },
    draw(t) {
      me.draw(); const s = swordAt(me), h = s.hand, f = me.face;
      if (t < 92) macbook(h.x, h.y + 2, f, t < 78 ? 1 : 1 - (t - 78) / 14, t > 68);
      if (t >= 76 && t < 112) { // mảnh sáng tách ra khỏi máy rồi xếp dọc theo lưỡi kiếm
        const k = clamp((t - 76) / 26, 0, 1), e = ease(k);
        for (const b of bits) { const x = lerp(h.x + 8 * f + b.dx * Math.sin(k * Math.PI), lerp(h.x, s.tip.x, b.u), e), y = lerp(h.y - 10 + b.dy * Math.sin(k * Math.PI), lerp(h.y, s.tip.y, b.u), e); g.fillStyle = b.c; g.globalAlpha = t < 104 ? 1 : 1 - (t - 104) / 8; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); }
        g.globalAlpha = 1;
        if (k > .6 && t < 110) line(h.x, h.y, lerp(h.x, s.tip.x, (k - .6) / .4), lerp(h.y, s.tip.y, (k - .6) / .4), 3, '#ffffff');
      }
    }
  };
})();

IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
