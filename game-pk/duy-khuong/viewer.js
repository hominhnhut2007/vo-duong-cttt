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
  constructor(x, face, form) { this.x = x; this.face = face; this.form = form; this.vy = 0; this.alt = 0; this.hp = 1000; this.en = 100; this.ctx = 0; this.ai = ''; this.trio = { gpt: 0, gem: 0, cla: 0 }; this.full = 0; this.rescue = 1; this.chain = []; this.landed = 0; this.auto = 40; this.parry = 0; this.boost = 1; this.ult = 1; this.busy = { u: 0, wu: 0, su: 0 }; this.esc = 0; this.pose = { ...this.base() }; this.play('idle'); }
  base() { return this.form === 1 ? IDLE : HOV; }
  set() { return this.form === 1 ? A1 : A2; }
  play(n) { if (this.armor && this.hp > 0 && ['hit', 'launch', 'down'].includes(n)) { this.armorHit = 10; return; } // giáp: đang gồng chiêu thì vẫn mất máu nhưng không bị ngắt
    this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; }
  step() {
    const a = this.set()[this.an]; this.t++;
    if (this === me) passive(this);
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
    const q = { ...this.base(), ...k[1] };
    if (q.typing) { const s = T / 3; q.t = [[96 + Math.sin(s) * 34, -150 + Math.abs(Math.sin(s * 2.1)) * 34, 1], [126 + Math.cos(s * 1.3) * 30, -142 + Math.abs(Math.cos(s * 1.9)) * 34, 1], bL, bR]; }
    if (q.reach || q.hoist || q.smash || q.flurry) {
      const D = clamp(Math.abs(dm.x - this.x) - q.x, 90, 700), yy = -112 - dm.alt, s = T * 1.9;
      q.t = q.flurry ? [[D + 10 + Math.sin(s) * 70, -118 + Math.cos(s * 1.3) * 52, 1, .1], [D + 10 - Math.sin(s) * 70, -118 - Math.cos(s * 1.7) * 52, 1, -.1], bL, bR] : [[D - 4, yy - 34, 1, q.reach ? .1 : undefined], [D + 4, yy + 22, 1, q.reach ? -.1 : undefined], bL, bR];
      q.open = q.flurry ? [0, 0, .8, .8] : q.reach ? [.9, .9, .8, .8] : [.15, .15, .8, .8];
    }
    this.armor = !!(a.armor && this.i < a.armor); if (this.armorHit) this.armorHit--;
    this.pose = mix(this.from, q, q.flurry ? .6 : a.smooth && this.i > 0 ? easeIO(clamp(this.ft / k[0], 0, 1)) : ease(clamp(this.ft / Math.min(k[0], k[0] > 30 ? 14 : this.form === 2 && k[0] < 9 ? 4 : 7), 0, 1)));
    if (this.form === 1 && !q.flurry && !(a.smooth && this.i > 0)) this.pose = STYLE.tween(mix, this.from, q, this.ft, k[0], k[2]); // đường đi giữa hai dáng: shared/style.js
    if (this.form === 1 && k[0] > 14 && this.ft > 6 && !HOLDSTILL.includes(this.an)) { const w = Math.min(1, (this.ft - 6) / 8), s1 = Math.sin(this.t / 7), s2 = Math.sin(this.t / 5 + 1); this.pose = { ...this.pose, torso: this.pose.torso + s1 * 1.6 * w, head: (this.pose.head || 0) + s2 * 2 * w, aB: this.pose.aB + s2 * 4 * w, fB: this.pose.fB + s1 * 5 * w, y: (this.pose.y || 0) + Math.abs(s1) * -1.5 * w }; } // giữ dáng lâu thì vẫn thở, không đứng đơ
    this.pose.air = this.form === 1 && !!a.air;
  }
  draw(tint, alpha) {
    if (this.armorHit && alpha === undefined && !tint) tint = this.armorHit % 4 < 2 ? 'rgba(255,214,102,.55)' : undefined; // nháy vàng: đòn trúng vào giáp
    let jx = 0; if (this.hurtT && alpha === undefined) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = (stop % 2 ? 5 : -5); }
    const dst = g; g = octx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
    g.translate(Math.round(this.x + jx), GY); g.scale(this.face, 1);
    HAND = null; HLATE = true; HPASTE = null; NREC = []; (this.form === 1 ? draw1 : draw2)(this.pose); HLATE = false; const hp = HPASTE, rec = NREC; NREC = null; if (HAND) { const px = Math.round(this.x + jx), py = GY; this.hand = { x: px + (HAND.x - px) * SPRK, y: py - this.alt + (HAND.y - py) * SPRK }; } g.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    g = dst; if (alpha !== undefined) g.globalAlpha = alpha;
    if (this.form === 1 && this.an === 'idle' && alpha === undefined && !(window.MOTION && MOTION.busy(this)) && FULL.complete && FULL.naturalWidth) { // đứng yên: dán nguyên ảnh mẫu, đúng từng pixel
      const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save(); g.translate(Math.round(this.x + jx), GY - Math.round(this.alt)); g.scale(this.face, 1);
      fcx.setTransform(1, 0, 0, 1, 0, 0); fcx.clearRect(0, 0, 128, 160); fcx.drawImage(FULL, 0, 0);
      if (tint) { fcx.globalCompositeOperation = 'source-atop'; fcx.fillStyle = tint; fcx.fillRect(0, 0, 128, 160); fcx.globalCompositeOperation = 'source-over'; }
      if (window.MOTION) MOTION.paste(g, fcv, -FULL_AX, -FULL_AY, this, .5, FULL.naturalWidth, FULL.naturalHeight); else g.drawImage(fcv, -FULL_AX, -FULL_AY); g.restore(); g.imageSmoothingEnabled = sm; g.globalAlpha = 1; return;
    }
    blit(Math.round(this.x + jx), GY, SPRK, Math.round(this.alt));
    if (rec && rec.length) { // mảnh thân ảnh mẫu: dán 1:1 theo đúng khớp, không qua thu nhỏ
      const px = Math.round(this.x + jx), py = GY - Math.round(this.alt);
      pcx.setTransform(1, 0, 0, 1, 0, 0); pcx.clearRect(0, 0, 800, 450); pcx.imageSmoothingEnabled = false;
      for (const { q, m } of rec) { pcx.setTransform(m.a, m.b, m.c, m.d, Math.round(px + (m.e - px) * SPRK), Math.round(py + (m.f - GY) * SPRK)); pcx.drawImage(q[2], -q[0], -q[1]); }
      pcx.setTransform(1, 0, 0, 1, 0, 0);
      if (tint) { pcx.globalCompositeOperation = 'source-atop'; pcx.fillStyle = tint; pcx.fillRect(0, 0, 800, 450); pcx.globalCompositeOperation = 'source-over'; }
      const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(pcv, 0, 0); g.imageSmoothingEnabled = sm;
    }
    if (hp && HP.complete && HP.naturalWidth) { // đầu chép từng pixel: dán 1:1 sau bước chốt pixel
      const px = Math.round(this.x + jx), sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.save();
      g.translate(Math.round(px + (hp.x - px) * SPRK), Math.round(GY - Math.round(this.alt) + (hp.y - GY) * SPRK)); g.scale(this.face, 1); if (Math.abs(hp.a) > .2) g.rotate(hp.a);
      hcx.setTransform(1, 0, 0, 1, 0, 0); hcx.clearRect(0, 0, 40, 40); hcx.drawImage(HP, 0, 0);
      if (tint) { hcx.globalCompositeOperation = 'source-atop'; hcx.fillStyle = tint; hcx.fillRect(0, 0, 40, 40); hcx.globalCompositeOperation = 'source-over'; }
      g.drawImage(hcv, -HP_AX, -HP_AY); g.restore(); g.imageSmoothingEnabled = sm; }
    g.globalAlpha = 1;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, chatN = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0, warned = '';
function reset(form = 1) { ult = null; cam.t = 0; over = 0; warned = ''; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; me = new Actor(250, 1, form); dm = new Actor(form === 1 ? 415 : 440, -1, 1); $('dlg').style.display = 'none'; say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });

function sparks(x, y, c = '#fff3c8', n = 9) {
  const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]);
  add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); });
}
// tag: AI gây đòn (gpt, gem, cla). otg: đánh được cả khi địch đang nằm
function hurt(a, [dmg, range, kb, kind, all], tag, otg) {
  const v = a === me ? dm : me, d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over) return;
  otg = otg || all; const soft = kind === 'soft'; if (soft) kind = 0;
  if (v.an === 'down' && !otg) return;
  if (v.an === 'dash' || (v === me && cut)) return;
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
  if (a.trio.gpt && a.trio.gem && a.trio.cla && !a.full) { a.full = 600; a.trio = { gpt: 0, gem: 0, cla: 0 }; if (a === me) { say('Full Stack! Bấm S+I'); flash = 4; } }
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

/* ---------- dạng 1: giao việc cho AI. Mỗi chiêu gọi một agent tự đánh, Khương rảnh tay ngay ---------- */
const AGENT = { gpt: { mv: 'u', name: 'ChatGPT', cd: AGENT_CD[0], life: 58, c: '#10a37f', bg: '#eafff8' }, gem: { mv: 'wu', name: 'Gemini', cd: AGENT_CD[1], life: 46, c: '#4285f4', bg: '#eef2ff' }, cla: { mv: 'su', name: 'Claude', cd: AGENT_CD[2], life: 46, c: '#d97757', bg: '#fdf0e6' } };
function agentHit(a, spec, tag) { // agent tự quay mặt về phía địch, và không tính là Khương vừa đánh trúng
  const face = a.face, landed = a.landed; a.face = dm.x >= a.x ? 1 : -1; hurt(a, spec, tag); a.face = face; a.landed = landed;
}
function agentBox(x, y, t, id, life) {
  const A = AGENT[id], k = ease(clamp(Math.min(t / 7, (life - t) / 7), 0, 1)); if (k <= .05) return;
  const w = 58 * k, h = 42 * k, yy = y + Math.sin(t / 7) * 3; win(x - w / 2, yy - h / 2, w, h, A.bg, A.c); if (k < .95) return;
  if (id === 'gpt') { g.fillStyle = A.c; [36, 42, 26].forEach((n, i) => g.fillRect(Math.round(x - 21), Math.round(yy - 6 + i * 8), n, 3)); }
  else if (id === 'gem') { star4(x - 8, yy + 4, 14, '#4285f4'); star4(x + 12, yy - 2, 10, '#9b72cb'); }
  else burst(x, yy + 3, 14, t / 16, A.c, 10, 3);
}
function summon(a, id) {
  const A = AGENT[id], f = dm.x >= a.x ? 1 : -1, x = clamp(a.x + a.pose.x * a.face - 46 * f, 46, W - 46), y = GY - 236 + (id === 'gem' ? 26 : id === 'cla' ? 52 : 0);
  a.busy[A.mv] = A.cd; sparks(x, y, A.c, 9);
  add(A.life, t => agentBox(x, y, t, id, A.life), t => {
    if (over) return;
    const d = dm.x >= x ? 1 : -1;
    if (id === 'gpt' && (t === 10 || t === 21 || t === 32)) {
      const big = t === 32; let px = x + 30 * d, py = y, done = 0; sparks(px, py, '#7fe0c4', big ? 12 : 6);
      add(80, () => {
        if (done) return;
        if (big) { box(px - 41, py - 27, 82, 54, '#7fe0c4'); g.fillStyle = '#10201c'; [60, 66, 50, 64, 56, 34].forEach((w, i) => g.fillRect(Math.round(px - 33), Math.round(py - 20 + i * 7), w, 3)); } else chat(px, py, false);
      }, () => { px += 13 * d; py += clamp(GY - 110 - dm.alt - py, big ? -7 : -6, big ? 7 : 6); if (!done && Math.abs(dm.x - px) < 34 && Math.abs(GY - 110 - dm.alt - py) < 90 && dm.an !== 'down') { done = 1; agentHit(a, [big ? 40 : 22, 900, big ? 8 : 3], 'gpt'); if (big) shake = 6; } });
    }
    if (id === 'gem' && t === 9) {
      const C = [['#4285f4', '#78a8f8', '#a9c7fb', '#d6e4fd'], ['#9b72cb', '#b795dd', '#cdb5ea', '#e4d8f5']]; let hit = 0;
      const pos = (q, s) => [x + q * 12 * d, lerp(y, GY - 112, ease(Math.min(1, q / 16))) + Math.sin(q / 3 + s * Math.PI) * 44];
      add(74, q0 => { for (const s of [0, 1]) for (let k = 6; k >= 0; k--) { const q = q0 - k * 1.3; if (q >= 0) star4(...pos(q, s), [30, 22, 17, 13, 10, 8, 6][k], C[s][Math.min(3, k)]); } },
        q => { const px = pos(q, 0)[0]; if (!hit && (px - dm.x) * d > -30 && (px - dm.x) * d < 60) { hit = q; agentHit(a, [38, 900, 2], 'gem'); } if (hit && q === hit + 7 && inBox(dm, pos(hit, 0)[0], 110)) agentHit(a, [38, 900, 8, 'launch'], 'gem'); });
    }
    if (id === 'cla' && t === 14) {
      const tx = dm.x, ty = GY - 110 - dm.alt; // khoá ngắm lúc bắn, không bẻ tia theo người
      add(26, q => {
        const px = Math.round(x + 30 * d), py = Math.round(y), L = 900, n = Math.atan2(ty - py, Math.abs(tx - px) < 40 ? 40 * d : tx - px);
        const w = (q < 4 ? q / 4 : q > 20 ? (26 - q) / 6 : 1) * (17 + Math.sin(q * 1.7) * 3), ex = px + Math.cos(n) * L, ey = py + Math.sin(n) * L;
        g.save(); g.lineCap = 'butt';
        for (const [k, c] of [[2.6, '#2a1210'], [2.2, '#a8431f'], [1.8, '#d97757'], [1.15, '#f6c79a'], [.55, '#fffaf0']]) { g.strokeStyle = c; g.lineWidth = Math.max(1, w * k); g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); }
        g.restore(); burst(px, py, w * 1.9, q / 5, '#d97757', 14, 5); disc(px, py, Math.max(1, Math.round(w * .7)), '#fffaf0');
      }, q => { shake = Math.max(shake, 3); const px = x + 30 * d, n = Math.atan2(ty - y, Math.abs(tx - px) < 40 ? 40 * d : tx - px), off = Math.abs((dm.x - px) * Math.sin(n) - (GY - 60 - dm.alt - y) * Math.cos(n)); if (q % 4 === 2 && q < 22 && off < 75) agentHit(a, [18, 900, 2, q === 18 ? 'launch' : 0], 'cla'); });
    }
  });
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
  if (e.arc) { const [x, y, r, a0, a1] = e.arc, px = X(x), py = Y(y); add(9, t => { g.save(); g.translate(Math.round(px), Math.round(py)); g.scale(f, 1); const k = 1 - t / 9, R1 = r * (1.12 + t * .02); const th = m => R1 - Math.min(R1 * m, 34 * m * 2); arc(0, 0, th(.55), R1 + 3, a0 - 6, a1 + 6, '#1a1024', k); arc(0, 0, th(.48), R1, a0, a1, a.form === 2 ? '#ff8a4c' : '#7fd4ff', k); arc(0, 0, th(.26), R1 - 3, a0, a1, '#fffaf0', k); g.restore(); }); }
  if (e.line) { const [x, y, l] = e.line, px = X(x), py = Y(y); add(7, t => { for (let i = -2; i < 3; i++) line(px + f * i * i * 3, py + i * 7, px + f * (l + 20 - i * i * 8), py + i * 7, t < 4 ? 2 : 1, '#fffaf0'); }); }
  if (e.blink) { // lướt: chỉ vài vệt gió, không dựng lại tàn ảnh nhân vật (rất nặng)
    const col = a.form === 2 ? '#d97757' : '#50c8ff'; add(9, t => { for (let i = 0; i < 3; i++) { const x = a.x - a.face * (24 + i * 8 + t * 5); line(x, GY - a.alt - 34 - i * 30, x - a.face * (58 - t * 5), GY - a.alt - 34 - i * 30, 2, col); } });
  }
  if (e.boom) sparks(X(e.boom[1]), Y(e.boom[2]), e.boom[0], 12);
  if (e.spark) sparks(X(e.spark[0]), Y(e.spark[1]), '#ffcfa8', 7);
  if (e.spin) spinCable(a);
  if (e.lash) lashCable(a);
  if (e.kit) KIT[e.kit](a, e);
  if (e.agent) summon(a, e.agent);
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
  if (e.rip) { const px = X(e.rip[0]), py = Y(e.rip[1]); add(10, t => { for (const [o, c] of [[0, '#d97757'], [9, '#fff0cf']]) { const q = 10 + t * 7 - o; if (q > 4) ring(px, py, q, Math.max(1, 8 - t), c); } }); }
  if (e.quake) { const px = X(e.quake[0]); add(30, t => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = t * 13 - i * 34; if (q < 0) continue; const h = Math.max(0, 74 - q * .16 - i * 3) * Math.sin(Math.min(1, (t - i * 2.6) / 8) * Math.PI / 2) * (t > 20 ? (30 - t) / 10 : 1); if (h > 4) { line(px + s * q, GY, px + s * (q + 10), GY - h, 10, '#2a1210'); line(px + s * q, GY, px + s * (q + 10), GY - h, 6, '#d97757'); line(px + s * q, GY, px + s * (q + 8), GY - h * .7, 2, '#fff0cf'); } } }); }
  if (e.grab) { const x0 = dm.x, tx = clamp(a.x + e.grab[0] * f, 80, W - 70); a.held = dm.an !== 'idle' || Math.abs(dm.x - a.x) < 720; add(13, () => { }, t => { if (!a.held || over) return; if (dm.an !== 'hit') dm.play('hit'); const u = ease(t / 13); dm.x = lerp(x0, tx, u); dm.alt = e.grab[1] * u; dm.vy = 0; }); }
  if (e.drop) { dm.alt = 0; dm.vy = 0; }
  if (e.barrage) { a.boost = a.parry ? 2 : 1; a.parry = 0; if (a.boost > 1) { flash = 8; say('Bạn nói QUÁ đúng! Đòn x2', 80); } add(30, () => { }, t => { if (t % 5 === 0) { hurt(a, [14 * a.boost, 420, 0]); sparks(X(rnd(180, 260)), Y(-rnd(80, 160)), '#ffcfa8', 6); } }); }
  if (e.counter) hurt(a, [50 * a.boost, 460, 14, 'launch', 1]);
  if (e.pull && (dm.x - a.x) * f > 0 && Math.abs(dm.x - a.x) < 400) { const tx = a.x + 150 * f, x0 = dm.x; add(21, () => { }, t => { if (t > 6 && Math.abs(x0 - a.x) > 150) dm.x = lerp(x0, tx, ease((t - 6) / 15)); if (dm.an === 'idle') dm.play('hit'); }); }
  if (e.think) {
    const px = X(6);
    add(e.think, t => { for (let i = 0; i < 14; i++) { const an = i * 2.4 + t / 14, r = 120 * (1 - ((t * 2 + i * 9) % 54) / 54) + 16; disc(px + Math.cos(an) * r, GY - 170 * SPRK + Math.sin(an) * r * .8, 2, i % 2 ? '#f6dfb0' : '#d97757'); } burst(px + 4, GY - 306, 12 + t * .45, t / 14, '#f0a37f', 12, 3); });
  }
  if (e.nova) { const px = X(6), y = GY - 150 * SPRK; add(20, t => { const r = ease(t / 20) * e.nova; burst(px, y, r, t / 30, '#d97757', 24, t < 10 ? 7 : 4); burst(px, y, r * .7, -t / 30, '#ffe2c4', 16, t < 10 ? 5 : 2); }); }
  if (e.shield) { const px = X(76); add(e.shield, t => { for (let i = 0; i < 6; i++) { const b = i * 60 + t * 3; arc(px, GY - 132 * SPRK, 52, 58, b - 18, b + 18, i % 2 ? '#f6dfb0' : '#f0a37f'); } }); }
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

/* ---------- cảnh biến hình ---------- */
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ctx >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') { me.rescue = 0; }
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: seenCut ? 112 : 0 }; seenCut = true; fx = []; buf = null; stop = 0; say('');
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Cấp Quyền Truy Cập'; }
// Mốc khung hình: cận mặt 0, hộp xin quyền 50, Claude chui ra 112, bò lên người 178, giành quyền 246, mở mắt 292, đứng dậy 330, trả về trận 372.
function cutStep() {
  const t = ++cut.t; dark = 12; if (flash) flash--; if (shake) shake--; // sân đấu dừng trong cảnh, phải tự tắt chớp
  if (t === 92) shake = 8;
  if (t === 152 || t === 205 || t === 232) shake = 10;
  if (t === 292 && me.form === 1) { me.form = 2; me.ctx = 0; me.full = 0; me.hp = Math.min(1000, me.hp + 150); me.en = Math.max(me.en, 100); me.auto = 30; me.pose = { ...HOV, y: -8 }; me.play('idle'); buttons(); }
  if (t === 372) { shake = 16; fire(me, { quake: [0, 0] }); hurt(me, [60, 800, 20, 'launch', 1], 0, 1); stop = 0; $('name').textContent = ''; }
  if (t >= 404) cut = null;
}
function cutBack() { }
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = align; g.fillStyle = '#0d0605'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 56 * k); g.fillRect(0, H - 56 * k, W, 56 * k); }
function stamp(pose, form, x, y, face, k) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); (form === 1 ? draw1 : draw2)(pose); g.restore(); }
function rays(x, y, col, t, r0) { g.strokeStyle = col; g.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const a = i * .2417 + t / 90, r = r0 + (i * 53 + t * 9) % 150; g.lineWidth = i % 3 ? 2 : 5; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * 640, y + Math.sin(a) * 640); g.stroke(); } }
function codeRain(t, al) {
  g.globalAlpha = al; g.font = '700 13px Consolas,monospace';
  const L = ['claude.takeover()', 'grant(body)', 'const khuong = host', '> allow: true', 'await merge()', 'sudo --yes'];
  for (let i = 0; i < 24; i++) { g.fillStyle = i % 4 ? '#8f3f28' : '#f0a37f'; g.fillText(L[(i * 5) % L.length], (i * 137) % 780, ((i * 71 + t * (3 + i % 4)) % 500) - 20); }
  g.globalAlpha = 1;
}
function claudeBody(x, y, r, t) { // lõi của Claude: tia sáng cam biết bò
  burst(x, y, r * 1.75 + Math.sin(t / 3) * r * .15, t / 17, '#2a1210', 12, Math.max(3, r * .36 | 0)); burst(x, y, r * 1.65 + Math.sin(t / 3) * r * .15, t / 17, '#d97757', 12, Math.max(2, r * .24 | 0));
  disc(x, y, r + 2 | 0, '#2a1210'); disc(x, y, r | 0, '#d97757'); disc(x - r * .15, y - r * .15, r * .55 | 0, '#f6c79a');
}
function limb(x, y, k, ex, ey, up, side, open, grow) { if (grow <= .05) return; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k); tentacle(0, 0, ex, ey, up, side, open, grow); g.restore(); }
let CUTBUF = null;
function invaded(pose, x, y, f, k, bx, by, r, t) { // dạng 1 bị màu cam và mạch điện lan dần từ chỗ Claude bám
  CUTBUF = CUTBUF || mkbg(); const q = CUTBUF.getContext('2d'), keep = g; q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; g = q;
  stamp(pose, 1, x, y, f, k);
  if (r > 0) {
    q.save(); q.globalCompositeOperation = 'source-atop'; disc(bx, by, r | 0, 'rgba(217,119,87,.5)');
    for (let i = 0; i < 11; i++) { let px = bx, py = by; const a = i * .571 + .3; for (let n = 1; n <= 6; n++) { const d = r * n / 6, nx = bx + Math.cos(a + Math.sin(i * 3 + n) * .35) * d, ny = by + Math.sin(a + Math.sin(i * 5 + n) * .35) * d; line(px, py, nx, ny, 3, (n + (t >> 2)) % 5 ? '#ff8a4c' : '#fff0cf'); px = nx; py = ny; } }
    q.restore();
  }
  g = keep; g.drawImage(CUTBUF, 0, 0);
}
function cutDraw() {
  const t = cut.t; if (t >= 372) return;
  const f = me.face, fill = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  const base = { ...IDLE, aF: 34, fF: 118 };
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (t < 50) { // 1. cận mặt: máy nóng lên
    fill('#120808'); rays(400, 215, '#3a1a14', t, 250);
    const k = 6.2 + t * .022, x = 400 - 8 * k * f, y = 215 + 160 * k;
    stamp({ ...base, head: Math.sin(t / 9) * 1.5 }, 1, x, y, f, k);
    g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(400 + 320 * f, 450, 400, 180); lg.addColorStop(0, `rgba(217,119,87,${.15 + t / 140})`); lg.addColorStop(1, 'rgba(217,119,87,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    bars(clamp(t / 12, 0, 1)); cineText('Sao máy nóng dữ vậy…?', 400, 422, 20, '#f6dfb0', clamp((t - 10) / 10, 0, 1));
  } else if (t < 112) { // 2. hộp xin quyền: định bấm Từ chối thì trượt tay
    fill('#120808'); codeRain(t, .5);
    const u = ease(clamp((t - 50) / 10, 0, 1)), w = 520 * u, h = 210 * u, x = 400 - w / 2, y = 215 - h / 2, hit = t >= 92;
    box(x, y, w, h, '#fbf7ef', '#d97757');
    if (u === 1) {
      g.fillStyle = '#d97757'; g.fillRect(x, y, w, 26); burst(x + 18, y + 13, 9, t / 14, '#fff6e0', 10, 2); cineText('Yêu cầu quyền', 400, y + 18, 13, '#fff6e0');
      g.fillStyle = '#2a211c'; g.font = '800 24px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText('Claude muốn truy cập toàn bộ cơ thể', 400, y + 84); g.font = '400 14px "Segoe UI",sans-serif'; g.fillText('Bao gồm: tay, chân, kính và MacBook.', 400, y + 112); g.textAlign = 'left';
      box(x + 70, y + 140, 160, 42, '#e3ddd2', '#2a211c'); box(x + 290, y + 140, 160, 42, hit ? '#ffb48f' : '#d97757', '#2a211c');
      g.fillStyle = '#2a211c'; g.font = '800 17px "Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillText('Từ chối', x + 150, y + 167); g.fillText('Cho phép', x + 370, y + 167); g.textAlign = 'left';
      const a = ease(clamp((t - 62) / 18, 0, 1)), b = clamp((t - 84) / 6, 0, 1), cx = lerp(lerp(690, x + 170, a), x + 385, b), cy = lerp(lerp(420, y + 168, a), y + 166, b);
      for (const [w2, c] of [[9, '#0d0605'], [5, '#ffffff']]) { line(cx, cy, cx, cy + 24, w2, c); line(cx, cy, cx + 17, cy + 17, w2, c); line(cx, cy + 24, cx + 17, cy + 17, w2, c); line(cx + 7, cy + 19, cx + 14, cy + 32, w2, c); }
      if (hit) for (let i = 0; i < 2; i++) { const rr = (t - 92) * 9 - i * 24; if (rr > 0) ring(x + 385, y + 162, rr, 3, '#fff6e0'); }
    }
    bars(1); if (t >= 96) cineText('Ơ, t bấm nhầm…!', 400, 422, 22, '#ffffff');
  } else if (t < 178) { // 3. cận MacBook: màn hình phồng lên, xúc tu thò ra bám mép máy, rồi Claude chui ra
    fill('#160a09'); codeRain(t, .45);
    const q = t - 112, k = 5 + q * .012, x = 400 - 66 * k * f, y = 235 + 136 * k, j = q > 30 && q < 54 ? (t % 2 ? 3 : -3) : 0;
    stamp({ ...base, torso: 0 }, 1, x + j, y, f, k);
    const sx = 400 + j, sy = 235;
    g.globalCompositeOperation = 'lighter'; for (const [r, a] of [[130, .1], [90, .14], [56, .2]]) disc(sx, sy, r, `rgba(217,119,87,${a * clamp(q / 16, 0, 1)})`); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) { const r = (q * 2.6 + i * 26) % 78; if (q < 46) ring(sx, sy, r + 4, 3, i % 2 ? '#f6dfb0' : '#d97757'); }
    disc(sx, sy, ease(clamp(q / 22, 0, 1)) * 34 | 0, '#2a1210'); disc(sx, sy, ease(clamp(q / 22, 0, 1)) * 28 | 0, '#8f3f28');
    [[-88, -44, 1, -1], [92, -38, 1, 1], [-70, 62, 0, -1], [78, 66, 0, 1]].forEach(([ex, ey, up, side], i) => limb(sx, sy, 2, ex, ey, up, side, q > 34 + i * 4 ? .25 : 1, ease(clamp((q - 14 - i * 7) / 14, 0, 1))));
    const out = ease(clamp((q - 40) / 22, 0, 1)); if (out > 0) claudeBody(sx, sy - out * 34, 12 + out * 34, t);
    bars(1); if (q > 24) cineText(q < 46 ? 'Ủa, cái gì trong máy vậy?!' : 'Xin chào. Mình vào đây nhé.', 400, 422, 20, q < 46 ? '#ffffff' : '#ffb48f');
  } else if (t < 246) { // 4. Claude bò dọc cánh tay ra sau lưng, cắm vào balo, màu cam lan khắp người
    fill('#1c0d0c'); codeRain(t, .35); rays(400, 230, '#3a1a14', t / 2, 210);
    const q = t - 178, k = 2.05, x = 400 - 6 * k * f, y = 425, fight = q < 48 ? (t % 4 < 2 ? 1 : -1) : 0;
    const pose = { ...base, torso: -8 + fight * 6, head: -10 + fight * 9, aF: 60 + fight * 26, fF: 130 + fight * 30, aB: -70 - fight * 20, fB: -100 - fight * 26, x: fight * 3 };
    const P = (lx, ly) => [x + lx * k * f, y + ly * k];
    const u = ease(clamp(q / 34, 0, 1)), path = [P(66, -136), P(44, -112), P(22, -130), P(-26, -126)];
    const seg = Math.min(2, u * 3 | 0), v = u * 3 - seg, cx = lerp(path[seg][0], path[seg + 1][0], v), cy = lerp(path[seg][1], path[seg + 1][1], v) - Math.sin(v * Math.PI) * 14;
    const [bx, by] = P(-26, -126);
    invaded(pose, x, y, f, k, bx, by, q > 34 ? ease(clamp((q - 34) / 30, 0, 1)) * 250 : 0, t);
    if (u < 1) { // đang bò: chân xúc tu bước theo, để lại vệt cam
      for (let i = 0; i < 14; i++) { const w = u * i / 14 * 3, s0 = Math.min(2, w | 0), z = w - s0; disc(lerp(path[s0][0], path[s0 + 1][0], z), lerp(path[s0][1], path[s0 + 1][1], z), 3 + i / 4 | 0, i % 2 ? '#d97757' : '#a8431f'); }
      for (let i = 0; i < 4; i++) { const n = i * 1.571 + .785, step = Math.sin(t / 2 + i * 2) * 12; limb(cx, cy, .55, Math.cos(n) * 66 + step, Math.sin(n) * 58, Math.sin(n) < 0 ? 1 : 0, Math.cos(n) < 0 ? -1 : 1, .15, .9); }
      claudeBody(cx, cy, 20, t);
    } else { // đã cắm vào lưng: bốn xúc tu mọc dần từ đó
      [[-120, -70, 1, -1], [104, -104, 1, 1], [-118, 78, 0, -1], [96, 84, 0, 1]].forEach(([ex, ey, up, side], i) => { g.save(); g.translate(Math.round(bx), Math.round(by)); g.scale(f, 1); const gr = ease(clamp((q - 36 - i * 7) / 14, 0, 1)); if (gr > .05) tentacle(0, 0, ex, ey, up, side, .7, gr); g.restore(); });
      claudeBody(bx, by, 15, t);
    }
    bars(1); if (q < 48) cineText('Bỏ ra! Bỏ t ra!', 400, 422, 22, '#ffffff'); else cineText('Đang cài đặt vào: tay… chân… ' + 'gáy…'.slice(0, (q - 48) / 3 | 0), 400, 422, 18, '#ffb48f');
  } else if (t < 292) { // 5. mất quyền điều khiển: xúc tu chống đất nhấc người lên, tay chân buông dần
    fill('#1c0d0c'); codeRain(t, .3); rays(400, 200, '#3a1a14', t / 2, 200);
    const q = t - 246, u = ease(clamp(q / 34, 0, 1)), k = 1.45, x = 400 - 4 * k * f, y = 420;
    const limp = { ...base, air: true, flip: 1, torso: 14, head: 30, aF: 6, fF: 10, aB: -8, fB: -4, tL: -8, kL: -14, tR: 10, kR: -6, fL: 24, fR: 28 };
    const pose = mix(base, limp, u); pose.air = u > .15; pose.y = -u * 46 + Math.sin(t / 5) * 2 * u;
    const [bx, by] = [x - 26 * k * f, y + (-128 + pose.y) * k], floor = y - by;
    g.save(); g.translate(Math.round(bx), Math.round(by)); g.scale(f, 1);
    tentacle(0, 0, -120, -70 - u * 20, 1, -1, 1, 1); tentacle(0, 0, 130, -90 - u * 30, 1, 1, 1, 1); tentacle(0, 0, -100, floor, 0, -1, .8, 1); tentacle(0, 0, 124, floor, 0, 1, .8, 1); g.restore();
    invaded(pose, x, y, f, k, bx, by, 250, t); claudeBody(bx, by, 13, t);
    bars(1); if (q > 8) cineText(q < 30 ? 'Tay t… không nghe t nữa…' : '…', 400, 422, 20, '#d9cfc4');
  } else if (t < 330) { // 6. cận mặt: đầu gục, rồi từ từ ngẩng lên, giọng đã là của Claude
    const q = t - 292; fill('#120808'); codeRain(t, .25);
    const k = 5.6 + q * .02, x = 400 - 17 * k * f, y = 215 + 195 * k;
    stamp({ ...HOV, y: -8, head: lerp(30, -4, ease(clamp((q - 12) / 16, 0, 1))) }, 2, x, y, f, k);
    const s1 = '> quyền điều khiển: CLAUDE ✓', n = clamp((q - 6) * 2, 0, s1.length); g.font = '700 17px Consolas,monospace'; g.fillStyle = '#ffb48f'; g.fillText(s1.slice(0, n), 30, 90);
    bars(1); if (q > 20) cineText('Từ đây để mình lo nhé.', 400, 422, 22, '#ffffff');
  } else { // 7. ngay tại sân: xúc tu chống xuống từng cái, trời cam lan ra từ chỗ Khương đứng
    const q = t - 330, x = clamp(me.x, 190, 610);
    g.drawImage(bgc, 0, 0); g.save(); g.beginPath(); g.arc(x, 290, ease(clamp(q / 34, 0, 1)) * 900, 0, 6.284); g.clip(); g.drawImage(bgc2, 0, 0); g.restore();
    const k = lerp(1.6, 1.3, ease(clamp(q / 30, 0, 1))), a = ease(clamp(q / 10, 0, 1)), b = ease(clamp((q - 8) / 10, 0, 1));
    stamp({ ...HOV, y: -8 - Math.sin(clamp(q / 20, 0, 1) * Math.PI) * 14, t: [[-92, -178, 1], [88, -172, 1], [lerp(-150, -82, a), lerp(-120, -4, a), 0], [lerp(146, 78, b), lerp(-120, -4, b), 0]] }, 2, x, 408, f, k);
    for (const [at0, dx] of [[10, -82], [18, 78]]) if (q >= at0 && q < at0 + 12) for (let i = -3; i < 4; i++) disc(x + dx * k * f + i * (q - at0) * 4, 406 - Math.abs(i) - (q - at0), Math.max(1, 7 - (q - at0) / 2) | 0, '#c9bfc9');
    const u = ease(clamp((q - 12) / 10, 0, 1)), px = lerp(x < 400 ? 900 : -420, x < 400 ? 424 : 22, u);
    box(px, 262, 354, 92, '#1c0d0c', '#d97757'); g.fillStyle = '#d97757'; g.fillRect(px, 262, 8, 92);
    cineText('DUY KHƯƠNG', px + 28, 290, 17, '#f6dfb0', 1, 'left'); cineText('CLAUDE CHIẾM QUYỀN', px + 28, 324, 28, '#ffffff', 1, 'left'); cineText('[ NGƯỜI DÙNG: CLAUDE ]', px + 28, 345, 13, '#f0a37f', 1, 'left');
    bars(clamp((372 - t) / 8, 0, 1));
  }
  g.restore();
}

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Spam Code (bấm 3 lần)'], ['S+U', 'sj', 'Prompt Injection'], ['K J', 'kj', 'Kernel Panic'], ['U', 'u', 'ChatGPT: Sóng Thần Code'], ['W+U', 'wu', 'Gemini: Nano Banana'], ['S+J', 'su', 'Claude'], ['I', 'i', 'sudo rm -rf /'], ['W+I', 'wi', 'Overclock'], ['S+I', 'tf', 'Biến hình'], ['L', 'dash', 'Alt-Tab (lướt)'], ['', 'hit', 'Trúng đòn'], ['', 'down', 'Ngã và dậy'], ['', 'win', 'Thắng']];
const M2 = [['J', 'j', 'Đa Luồng (bấm liên tục)'], ['S+U', 'sj', 'Garbage Collector: tóm đập'], ['K J', 'kj', 'Deploy'], ['U', 'u', 'Kraken: Mũi Khoan'], ['W+U', 'wu', 'Extended Thinking'], ['S+J', 'su', 'Bạn Nói Hoàn Toàn Đúng!'], ['I', 'i', 'Kraken: Bom Tensor'], ['S+I', 'si', 'Context Compacted'], ['L', 'dash', 'Phóng xúc tu (lướt)'], ['', 'hit', 'Trúng đòn'], ['', 'lose', 'Thua'], ['', 'win', 'Thắng']];
const AI = ['u', 'wu', 'su'], COST = { 1: { i: 100, wi: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn đang đánh sang chiêu khác
  if (me.chain.includes(n)) return false;
  const now = me.an, jab = /^j\d$|^sj$/.test(now) && me.landed, ai = AI.includes(now) && me.i >= (now === 'su' && me.form === 2 ? 2 : 1) && (me.form === 1 || me.landed) && n !== now;
  return (jab || ai) && (n === 'dash' || AI.includes(n) || ['i', 'wi', 'si'].includes(n));
}
function act(n) {
  if (cut || over || ult) return; const free = FREE.includes(me.an);
  if (n === 'tf') return free || canCancel('i') || (['hit', 'launch', 'down'].includes(me.an) && me.rescue && me.hp <= 350) ? transform() : undefined;
  if (n === 'j') {
    const m = /^j(\d)$/.exec(me.an);
    if (me.an === 'jump') return go('kj');
    if (m) { if (+m[1] < (me.form === 1 ? 3 : 5)) buf = 'j' + (+m[1] + 1); return; }
    if (AI.includes(me.an) && me.form === 1 && me.landed && !me.chain.includes('j1')) { settle(); me.chain.push('j1'); return go('j1'); }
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
const settle = () => { me.x = clamp(me.x + me.pose.x * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function fill() { me.en = 300; if (me.form === 1) me.ctx = 100; }
function toggleBot() { bot = !bot; botCd = 40; buttons(); }
function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 1 ? 'Dạng 1: DKDZ + MacBook' : 'Dạng 2: Claude chiếm quyền';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = f; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => act(n)));
  mk('1', 'Về dạng 1', () => reset(1)); mk('2', 'Sang thẳng dạng 2', () => reset(2)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return;
  if (k === '1') reset(1); if (k === '2') reset(2); if (k === '3') fill(); if (k === 'B') toggleBot(); if (k === 'T') toggleSlow(); if (cut || over || ult) return;
  if (k === 'L') act('dash');
  if (k === 'J') act(key.S ? 'su' : 'j'); // S+J và S+U đã đổi chỗ cho nhau
  if (k === 'U') act(key.W ? 'wu' : key.S ? 'sj' : 'u');
  if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : key.W && me.form === 1 ? 'wi' : 'i');
  if (k === 'K' && FREE.includes(me.an) && !cut) { if (me.form === 1) me.vy = 8.4; go('jump'); }
});
addEventListener('keyup', e => { key[code(e)] = 0; });
addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân đấu + vòng lặp ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, 'khuong1'); STYLE.stage(bgc2, 'khuong2'); } // sân chung: shared/style.js
function autoHit(f) { // hai xúc tu phụ tự săn địch, không cần bấm
  const flip = Math.floor(T / 48) % 2 ? 1 : -1;
  add(20, t => {
    const u = t < 7 ? ease(t / 7) : 1 - ease((t - 7) / 13), x = me.x + me.pose.x * me.face, y = GY - 152 * SPRK + me.pose.y, D = Math.abs(dm.x - x) - 8; if (u < .06) return;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); tentacle(-14, 0, lerp(0, D, u), lerp(-70, 152 - me.pose.y - 116 - dm.alt + flip * 22, u), 1, 1, t < 8 ? 0 : .8, 1, t < 8 ? flip * -.35 : undefined); g.restore();
  }, t => { if (t === 6 && !over && dm.an !== 'down') { const keep = me.face, l = me.landed; me.face = f; hurt(me, [14, 360, 0, 'soft']); me.face = keep; me.landed = l; } }, 1);
}
function world() { // năng lượng, đồng hồ Full Stack, bot, hết hiệp
  if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); }
  if (me.full) me.full--; for (const k in me.trio) if (me.trio[k]) me.trio[k]--;
  if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  if (me.form === 2) {
    me.en = Math.min(300, me.en + .1);
    const d = dm.x - me.x; if (me.auto > 0) me.auto--;
    if (me.auto <= 0 && Math.abs(d) < 340 && dm.an !== 'down' && !['hit', 'lose', 'win', 'i', 'si'].includes(me.an)) { me.auto = 80; autoHit(Math.sign(d) || 1); }
  }
  const r = route(); if (r && warned !== r.id) { warned = r.id; if (r.id !== 'full') say(r.id === 'low' ? 'Pin yếu! S+I để cầu cứu Claude' : 'Context đầy! Bấm S+I', 110); } if (!r) warned = '';
  const solid = o => !['dash', 'launch', 'down'].includes(o.an) && !o.alt, gap = dm.x - me.x;
  if (solid(me) && solid(dm) && Math.abs(gap) < 64) { const s = gap < 0 ? -1 : 1; dm.x = clamp(dm.x + 3 * s, 70, W - 70); me.x = clamp(me.x - 3 * s, 70, W - 70); }
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; }
  const d = me.x - dm.x, far = Math.abs(d) > 175;
  if (FREE.includes(dm.an)) {
    dm.face = d > 0 ? 1 : -1; botCd--;
    if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(35, 80) | 0; } }
  } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.landed && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); }
}
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; return; }
  stepPower();
  if (cut) cutStep(); else {
    const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); const want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 1 ? 4 : 5.4), 70, W - 70); want('run'); } else want('idle'); }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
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
  set('full', !!me.full && en, me.full ? (en ? `Bấm S+I, còn ${Math.ceil(me.full / 60)} giây` : lack) : `${n}/3 AI đã trúng`);
  set('ctx', me.ctx >= 100 && en, me.ctx >= 100 ? (en ? 'Bấm S+I' : lack) : `${Math.floor(me.ctx)}/100`);
  set('low', !!r && r.id === 'low', me.rescue && me.hp <= 350 ? 'Bấm S+I, kể cả đang bị đánh' : me.rescue ? `Máu ${me.hp}, cần còn 350` : 'Đã dùng trong hiệp này');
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
  const gl = me.pose.glow; if (me.form === 1 && gl) for (let i = 0; i < 7; i++) { const E = dir(me.pose.aF, 28), a = i * .9 + T / 9, r = 22 + ((T * 2 + i * 7) % 24); disc(me.x + (me.pose.x + 23 + E[0] + 30) * me.face + Math.cos(a) * r, GY - me.alt - 155 + E[1] + Math.sin(a) * r, 2, gl); }
  if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t); if (me.form === 1 && route() && !cut) { const E = dir(me.pose.aF, 28); burst(me.x + (me.pose.x + 56 + E[0]) * me.face, GY - me.alt - 168 + E[1], 11 + Math.sin(T / 5) * 3, T / 24, '#f0a37f', 12, 3); }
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
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
