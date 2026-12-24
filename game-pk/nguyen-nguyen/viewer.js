// Nhân vật, phím bấm, trang xem thử của Nguyên Nguyễn. Dạng 1 Thanh Lưu Quyền; dạng 2 Berserk; dạng 3 Xích Lưu (form 1 kèm xich = 1).
const mix = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number' && k !== 'mir') o[k] = lerp(a[k], b[k], t); o.air = b.air; return o; };
const SPRING = ['torso', 'head', 'aB', 'fB', 'aF', 'fF', 'tL', 'kL', 'tR', 'kR', 'fL', 'fR', 'y', 'sa', 'rest', 'drag', 'two', 'fist', 'palm'];
const HIT_EV = ['hit', 'flurry', 'push', 'counter', 'wave'], cham = e => e && HIT_EV.some(n => e[n]);
class Actor {
  constructor(x, face, form) { Object.assign(this, { x, face, form: form === 3 ? 1 : form, xich: form === 3 ? 1 : 0, vy: 0, alt: 0, hp: 1000, en: 100, ap: 0, chain: [], landed: 0, ult: 1, tich: 0, tichT: 0, heat: 0, chip: .15, enK: form === 3 ? 1.25 : 1, acc: 0 }); this.pose = { ...this.base() }; this.play('idle'); }
  base() { return BASE[vform(this)]; }
  set() { return this.form === 2 ? A2 : A1; }
  play(n) { this.an = n; this.landed = 0; if (FREE.includes(n)) this.chain = []; this.t = 0; this.i = -1; this.ft = 0; this.from = this.pose; this.low = this.cutshot = this.grab = 0; if (n !== 'su2') this.haul = 0; if (n !== 'chase') this.chase = 0; if (n !== 'pc') this.drv = null; }
  step() {
    if (this === me && cut) { this.pose = cutPose(cut.t); this.sp = null; bladeStep(this); return; }
    pulse(this); this.step1(); this.acc += tempo(this) - 1; if (this.acc >= 1) { this.acc -= 1; this.step1(); } plant(this); // tích tầng, Xích Lưu, máu thấp: thỉnh thoảng chạy thêm một nhịp
  }
  step1() {
    const S = this.set(), a = S[this.an] || S.hit; this.t++; const P0 = this.pose;
    if (a.f) { const q = { ...this.base(), ...a.f(this.t, this) }; this.wrap(q); const old = this.pose; this.pose = q; this.flow(old, q, this.an === 'guard' ? .5 : this.an === 'run' ? Math.min(.95, .35 + this.t * .04) : .3, .9); return; }
    if (this.i < 0 || this.ft >= a.k[this.i][0]) {
      if (this.i >= 0 && a.k[this.i][3] === 'land' && this.alt > 5) { if (this.vy > -8) this.vy = -8; return; }
      this.i++; this.ft = 0;
      if (this.i >= a.k.length) { if (a.next) this.play(a.next); else { this.x = clamp(this.x + (this.pose.x || 0) * SPRK * this.face, 70, W - 70); this.pose = { ...this.pose, x: 0 }; this.play('idle'); } return this.step1(); }
      if (this.pose.rot) { this.pose = { ...this.pose, rot: ((this.pose.rot + 180) % 360 + 360) % 360 - 180 }; if (a.k[this.i][1].rot === 360 && this.i && a.k[this.i - 1][1].rot === 360) this.pose.rot += 360; }
      this.from = this.pose; if (a.k[this.i][2]) { const n = this.an; fire(this, a.k[this.i][2]); if (this.an !== n) return; }
    }
    const k = a.k[this.i]; this.ft++; const raw = typeof k[1] === 'function' ? k[1](this.ft, k[0], this) : k[1], to = { ...this.base(), ...raw }, old = this.pose; if (this.i === 0) this.wrap(to);
    this.pose = STYLE.tween(mix, this.from, to, Math.min(this.ft, k[0]), k[0], k[2] && cham(k[2]) ? k[2] : undefined);
    if (!HURT[this.an]) { // khớp đi bằng lò xo: tốc độ liền mạch qua mọi đoạn, hai khung trước khi chạm đã bắt đầu vung
      const nx = a.k[this.i + 1], con = k[0] - this.ft; if (cham(k[2])) this.flow(old, to, this.ft === 1 ? 1.2 : 1, .95); else if (nx && cham(nx[2]) && con < (this.form === 2 ? 3 : 2) && typeof nx[1] === 'object') this.flow(old, { ...this.base(), ...nx[1] }, this.form === 2 ? [1.5, 1.05, .6][con] : con ? .42 : .8, 1); else this.flow(old, to, typeof k[1] === 'function' ? .7 : nx && cham(nx[2]) ? clamp(4.2 / k[0], .4, 1) : .34, .85);
    } else this.sp = null;
    if (a.air) this.pose.air = true;
  }
  wrap(q) { if (this.form !== 2 || typeof q.sa !== 'number' || typeof this.pose.sa !== 'number') return; const d = Math.round((this.pose.sa - q.sa) / 360) * 360; if (d) this.pose = { ...this.pose, sa: this.pose.sa - d }; } // góc kiếm: bỏ vòng thừa trước khi vào động tác mới
  flow(old, to, w, z) { const V = this.sp || (this.sp = {}), n = 4, h = 1 / n; for (const k of SPRING) { if (typeof to[k] !== 'number') continue; let x = typeof old[k] === 'number' ? old[k] : to[k], v = V[k] || 0; for (let i = 0; i < n; i++) { v += (w * w * (to[k] - x) - 2 * z * w * v) * h; if (k !== 'sa' && k !== 'y') v = clamp(v, -46, 46); x += v * h; } V[k] = v; this.pose[k] = x; } }
  draw(tint, alpha) {
    const al = clamp(this.pose.al ?? 1, 0, 1); if (al < .02) return; let jx = 0; const live = alpha === undefined;
    if (this.hurtT && live) { if (this.hurtT > 4 || stop) tint = this.heavy && this.hurtT % 3 ? 'rgba(255,255,255,.8)' : 'rgba(255,80,60,.35)'; if (stop) jx = stop % 2 ? 5 : -5; }
    const p = ['hit', 'stun', 'launch', 'down', 'lose'].includes(this.an) ? Object.assign(this.pose, { eye: 2 }) : this.pose, rv = live && this === me && cut && cut.t >= CUT.burst && cut.t < CUT.wear;
    if (rv) { const y = revealY(cut.t); g.save(); g.beginPath(); g.rect(0, -100, W, y + 100); g.clip(); this.paint({ ...p, fist: 1, palm: 0, sv: 0 }, cut.from, tint, al, jx); g.restore(); g.save(); g.beginPath(); g.rect(0, y, W, H); g.clip(); this.paint(p, 2, tint, al, jx); g.restore(); return; }
    this.paint(p, vform(this), tint, al * (alpha ?? 1), jx, live);
  }
  note(p) { this.hnd = p.hand; this.hnd2 = p.hand2; this.tipR = p.tip; this.sw2 = p.sw; this.eyeR = p.eyeAt; this.hs = p.mir >= .5 ? -1 : 1; } // chỗ hai tay, mũi kiếm, mắt vừa vẽ: hiệu ứng đọc lại
  paint(p, form, tint, al, jx, live) {
    const s = pixelBody(p, form, tint); if (live) { this.note(p); if (this.form === 2 && !HURT[this.an]) bladeTrail(this); } const f = this.face * (p.mir >= .5 ? -1 : 1); octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.imageSmoothingEnabled = false; octx.save(); octx.translate(Math.round(this.x + jx), Math.round(GY - this.alt)); octx.scale(f, 1); octx.drawImage(s, -SX, -SY); octx.restore();
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; const A = g.globalAlpha; g.globalAlpha = A * al; g.drawImage(off, 0, 0); g.globalAlpha = A; g.imageSmoothingEnabled = sm;
  }
}

let T = 0, me, dm, fx = [], dark = 0, flash = 0, shake = 0, combo = 0, comboT = 0, cut = null, stop = 0, slow = false, acc = 0, sayT = 0, buf = null, bot = false, botCd = 60, over = 0;
/* ---------- chân chạm đất ----------
 * Bàn chân đang trụ thì đứng yên tại chỗ dù người nghiêng, lao hay bị đẩy; lệch quá tầm thì nhấc lên bước một bước. Hông có quán tính: chùng xuống khi đáp đất, khi đổi thế.
 * Chỗ đặt chân cất trong a.ropes (sân đấu tự dời theo khi camera trôi): [chân sau, chân trước, chỗ xuất phát của bước chân sau, chân trước]. */
const STEPN = d => clamp(Math.round(4 + d / 8), 5, 9);
function plant(a) {
  const p = a.pose, k = vform(a), F = FORMS[k], vx = clamp(a.x - (a.px ?? a.x), -40, 40), f = a.face * (p.mir >= .5 ? -1 : 1); a.px = a.x; // quay lưng: hai bàn chân đổi vai trước sau, vẫn đứng nguyên chỗ
  if (p.gait && a.an !== 'run' && !(a.haul > 0 || a.drv)) p.gait = 0; p.fix = HURT[a.an] ? 0 : 1; // đã có quán tính riêng, không cộng thêm lớp chuyển động chung
  { const to = clamp(-vx * f * 5 - (a.alt > 0 ? a.vy * 5 : 0), -75, 75) + Math.sin(T / 22) * 3; a.sv = ((a.sv || 0) + (to - (a.sash || 0)) * .1) * .84; a.sash = (a.sash || 0) + a.sv; p.sash = a.sash; } // đuôi đai lưng
  if (!/^(launch|down)$/.test(a.an)) p.air = a.alt > 0; p.alt = a.alt || 0; // lấy đà và đáp đất thì chân đã ở trên đất
  if (p.air || p.rot || a.alt > 0 || p.y < -20 || /^(launch|down)$/.test(a.an) || (p.al ?? 1) < .3) { a.drop = a.alt > 0 ? Math.max(0, -a.vy) : 0; a.ropes = null; a.hu = a.hl = null; delete p.hu; delete p.fxL; delete p.fxR; return; }
  const G = p.gait, up = G ? G.hu : NGUOI.hipUp(p, k), w = G ? .5 : FREE.includes(a.an) ? .3 : .55, K = NGUOI.feet(p, k, up), px = (p.x || 0) * SPRK;
  if (a.hu == null) { a.hu = up - 1; a.hv = -Math.min(5.5, .6 * (a.drop || 0)); a.drop = 0; } for (let i = 0; i < 2; i++) { a.hv += (w * w * (up - a.hu) - 1.5 * w * a.hv) * .5; a.hu += a.hv * .5; } a.hu = Math.max(a.hu, up * .62);
  const want = s => a.x + f * (G ? G[s][0] : K[s][0] + px); let P = a.ropes && a.ropes[0].p;
  if (!P) { P = ['L', 'R', 'L', 'R'].map(s => ({ x: want(s), y: 0, r: 0, t: 0, n: 0 })); a.ropes = [{ p: P }]; } else if (a.pf !== f) { [P[0], P[1]] = [P[1], P[0]];[P[2], P[3]] = [P[3], P[2]]; } a.pf = f;
  const slide = Math.abs(vx) > 8 && !HURT[a.an], calm = a.an === 'idle' && a.t > 8;
  ['L', 'R'].forEach((s, i) => { const q = P[i], z = P[2 + i], o = P[1 - i], tx = want(s), d = tx - q.x;
    if (G) { const u = Math.min(1, a.t / 7); q.x = lerp(q.x, tx, u); q.y = lerp(q.y, G[s][1], u); q.r = lerp(q.r, G[s][2], u); q.t = 0; q.fly = G[s][1] > 1; return; }
    if (K[s][1] > 9) { q.x = lerp(q.x, tx, .65); q.y = lerp(q.y, K[s][1], .65); q.r = lerp(q.r, clamp(p['f' + s] || (p['k' + s] - F.ref.kR) * .6, -40, 60), .5); q.t = 0; q.fly = 1; return; } // chân đang đá
    if (slide) { q.x = tx; q.y = lerp(q.y, s === 'L' ? 3 : 1, .4); q.r = lerp(q.r, s === 'L' ? -14 : 0, .4); q.t = 0; q.fly = 1; return; } // lướt: hai chân là là mặt đất
    if (q.t) { q.t++; const u = Math.min(1, q.t / q.n), e = u * u * (3 - 2 * u); q.x = lerp(z.x, tx, e); q.y = Math.sin(Math.PI * u) * q.h; q.r = Math.sin(Math.PI * 2 * u) * -16 * q.h / 8; if (u >= 1) { q.t = 0; q.y = q.r = 0; q.fly = 0; } return; }
    if (q.fly) { q.y *= .45; q.r *= .5; q.x = lerp(q.x, tx, .5); if (q.y < .6) { q.y = q.r = 0; q.fly = 0; } return; }
    const far = Math.abs(d), hip = a.x + f * (F.px + NGUOI.hipX(F, s, p) + px), l = F.len['t' + s] + F.len['k' + s] - 2; if (far > (calm ? .8 : 9) && !o.t && !o.fly || far > 26 || Math.abs(q.x - hip) > l) { z.x = q.x; q.t = 1; q.n = STEPN(far); q.h = Math.min(8, 1.5 + far * .22); } });
  let hu = a.hu; ['L', 'R'].forEach((s, i) => { if (P[i].fly || P[i].t) return; const dx = P[i].x - (a.x + f * (F.px + NGUOI.hipX(F, s, p) + px)), l = F.len['t' + s] + F.len['k' + s] - .3; hu = Math.min(hu, Math.sqrt(Math.max(9, l * l - dx * dx)) + F.hy + F.sole); }); // hông không cao quá tầm chân đang trụ
  if (a.hl != null) hu = clamp(hu, a.hl - 4, a.hl + 4); a.hl = p.hu = hu; for (const [s, q] of [['L', P[0]], ['R', P[1]]]) { p['fx' + s] = (q.x - a.x) * f; p['fy' + s] = q.y; p['fr' + s] = q.r; }
}

const GAP = { 1: 130, 2: 170 };
function reset(form = 1) { ult = null; cam.t = 0; over = 0; fx = []; dark = flash = shake = stop = combo = 0; buf = null; cut = null; KICK = IMP = null; me = new Actor(260, 1, form); dm = new Actor(me.x + GAP[me.form], -1, 1); say(''); $('name').textContent = ''; buttons(); }
function say(s, t = 90) { $('say').textContent = s; sayT = s ? t : 0; }
const add = (life, draw, tick, under) => fx.push({ t: 0, life, draw, tick, under });
const foeOf = a => a === dm ? me : dm;
function hurt(a, spec, tag) { // trúng đòn ở trang xem (sân đấu thay bằng trọng tài chung)
  let [dmg, range, kb, kind, all] = spec; const v = foeOf(a), d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over || ult && tag !== 'ult') return;
  const soft = kind === 'soft'; if (soft) kind = 0; if (v.an === 'down' && !kind && !all || v.an === 'dash' || v === me && cut || (v.pose.al ?? 1) < .05) return;
  if (v === me && HOOKS.parry(a, spec, !!ult)) return; a.landed = 1; const block = v.an === 'guard' && v.face === -a.face; if (v.form === 2) dmg *= .85; if (block) dmg *= a.chip || .15; dmg = Math.round(dmg); if (v === me && !block) [dmg, kind] = HOOKS.shield(dmg, kind);
  v.hp = Math.max(0, v.hp - dmg); a.en = Math.min(300, a.en + (4 + dmg * .12) * (a.enK || 1)); v.en = Math.min(300, v.en + 5); const X = v.x + rnd(-14, 14); add(34, t => num(dmg, X, GY - 136 - t * .7, kind ? 3 : 2));
  if (block) { sparks(v.x + 34 * v.face, GY - 80, '#9fd0ff', 7); v.x = clamp(v.x + 6 * a.face, 70, W - 70); stop = 3; return; } if (v.hp <= 0) kind = 'launch'; if (v === me && armored(v) && !kind) return;
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face; v.x = clamp(v.x - kb * 1.6 * v.face, 80, W - 70); if (!soft || FREE.includes(v.an)) v.play(kind || 'hit'); const h = impact(v, a, dmg, kind, soft); stop = soft ? 0 : h; if (a === me) { combo++; comboT = 90; } if (v.hp <= 0) { over = 150; buf = null; }
}
function gainAp(a) { a.ap = clamp(a.en / 3, 0, 100); }
function route(a = me) { return a.form === 1 && a.en >= 300 ? { id: 'en', cost: 300 } : null; }
const FONT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
function num(n, x, y, s) { const st = String(n); x -= st.length * 2 * s; for (const [o, c] of [[1, '#0a0b0e'], [0, me && me.form === 2 ? '#ffb6a6' : me && me.xich ? '#ffd9b0' : '#eafaff']]) [...st].forEach((ch, i) => FONT[ch].forEach((row, j) => { for (let b = 0; b < 3; b++) if (row >> (2 - b) & 1) { g.fillStyle = c; g.fillRect(Math.round(x + (i * 4 + b) * s) - o, Math.round(y + j * s) - o, s + 2 * o, s + 2 * o); } })); }

/* ---------- phím bấm ---------- */
const key = {};
const M1 = [['J', 'j', 'Vân Thủy Liên Chưởng (5 nhịp)'], ['U', 'u', 'Nghịch Lưu Chuyển: gạt đòn 0,35 giây'], ['W+U', 'wu', 'Liên Hoàn Thủy Vũ'], ['S+U', 'su', 'Xung Ba Chưởng'], ['I', 'i', 'Thủy Vũ Xung Ba (1 vạch)'], ['W+J', 'wj', 'Thăng Chưởng'], ['S+J', 'sj', 'Trầm Lãng (phá đỡ)'], ['K J', 'kj', 'Giáng Thủy'], ['S+I', 'tf', 'Berserk (đầy thanh Nộ)'], ['L', 'dash', 'Lướt Sóng'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const M2 = [['J', 'j', 'Ravage: quét, húc vai hất, bổ sập'], ['U', 'u', 'Raze'], ['W+U', 'wu', 'Guillotine (dùng được trên không)'], ['S+U', 'su', 'Drag to Hell (chụp, xuyên đỡ)'], ['I', 'i', 'Raze Guillotine (1 vạch)'], ['W+J', 'wj', 'Hất Trời'], ['S+J', 'sj', 'Cắm Đất'], ['K J', 'kj', 'Bổ Không'], ['S+I', 'si', 'ECLIPSE (3 vạch)'], ['L', 'dash', 'Lao Vồ, đang trúng đòn thì Truy Kích'], ['K', '', 'Nhảy'], ['S', 'guard', 'Thủ (giữ)']];
const SP = ['u', 'wu', 'su'], COST = { 1: { i: 100 }, 2: { i: 100, si: 300 } };
function go(n) { buf = null; me.play(n); $('name').textContent = me.set()[n].n || ''; }
function canCancel(n) { // nối đòn. Dạng 1, 3: chuỗi J ngắt được sang Skill ở mọi nhịp, kể cả chưa trúng
  if (me.chain.includes(n)) return false; const now = me.an, jab = /^j\d$/.test(now), sp = [...SP, 'pc', 'su2', 'i', 'wj', 'sj', 'kj'].includes(now) && me.landed && n !== now;
  if (me.form === 1 && jab && SP.includes(n)) return true;
  return (jab && me.landed || sp) && (['dash', 'wj', 'i', 'si', ...SP].includes(n));
}
const aim = () => { if (Math.abs(dm.x - me.x) > 20) me.face = dm.x > me.x ? 1 : -1; };
const settle = () => { me.x = clamp(me.x + (me.pose.x || 0) * SPRK * me.face, 70, W - 70); me.pose = { ...me.pose, x: 0 }; };
function act(n) {
  if (cut || over || ult) return; if (n === 'wi') n = 'i'; const free = FREE.includes(me.an);
  if (n === 'tf') { const early = me.an === 'j1' && me.t < 9 || me.an === 'jump' && me.t < 12; return free || early || canCancel('i') || (me.landed && /^(su|i|j\d|pc)$/.test(me.an)) ? transform() : undefined; }
  if (n === 'j') { const m = /^j(\d)$/.exec(me.an), last = me.form === 1 ? 5 : 3; if (me.an === 'jump' || me.an === 'chase' && me.alt > 30 || me.an === 'wj' && me.landed && me.i >= 2 && me.alt > 20) return go('kj');
    if (key.W && (free || canCancel('wj'))) n = 'wj'; else { if (m) { if (+m[1] < last) buf = 'j' + (+m[1] + 1); return; } if (free || me.an === 'chase') { me.ult = 1; aim(); go('j1'); } return; } }
  const sky = me.form === 2 && n === 'wu' && (me.an === 'jump' || me.an === 'chase' || me.an === 'kj' && me.landed); // Guillotine tung ngay trên không
  if (!free && !sky && !canCancel(n)) return; const c = (COST[me.form] || {})[n] || 0; if (me.en < c) return say('Chưa đủ năng lượng', 50); if (!me.set()[n]) return;
  if (n === 'dash' && !free && me.form === 2 && me.landed && dm.hp > 0 && ['hit', 'stun', 'launch', 'down'].includes(dm.an)) { settle(); me.chain = [...me.chain, n]; return go('chase'); } // Chase Cancel
  me.en -= c; me.ult = !free && n === 'i' ? .8 : 1; if (free) { if (n !== 'dash') aim(); } else { settle(); me.chain = [...me.chain, n]; if (n !== 'dash') aim(); }
  if (n === 'wj') me.vy = me.form === 1 ? 7.6 : 6.4; if (n === 'dash') { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (dx) me.face = dx; } go(n);
}
function fill() { me.en = 300; gainAp(me); } function toggleBot() { bot = !bot; botCd = 40; buttons(); } function toggleSlow() { slow = !slow; buttons(); }
function buttons() {
  const b = $('btns'); b.innerHTML = ''; $('ttl').textContent = me.form === 2 ? 'Dạng 2: Berserk' : me.xich ? 'Dạng 3: Xích Lưu' : 'Dạng 1: Thanh Lưu Quyền';
  const mk = (k, l, f, p) => { const e = document.createElement('button'); if (k) { const q = document.createElement('kbd'); q.textContent = k; e.append(q); } e.append(l); if (p !== undefined) e.setAttribute('aria-pressed', p); e.onclick = () => { e.blur?.(); f(); }; b.append(e); };
  (me.form === 1 ? M1 : M2).forEach(([k, n, l]) => mk(k, l, () => n === 'guard' ? 0 : k === 'K' ? (me.vy = 8.4, go('jump')) : act(n))); mk('1', 'Dạng 1', () => reset(1)); mk('2', 'Dạng 2: Berserk', () => reset(2)); mk('4', 'Dạng 3: Xích Lưu', () => reset(3)); mk('3', 'Nạp đầy', fill); mk('B', 'Bot đánh trả', toggleBot, bot); mk('T', 'Xem chậm', toggleSlow, slow);
}
const code = e => e.code.replace('Key', '').replace('Digit', '');
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = code(e), first = !key[k]; key[k] = 1; if (!first) return; if (k === '1') reset(1); if (k === '2') reset(2); if (k === '4') reset(3); if (k === 'T') toggleSlow(); if (k === '3') fill(); if (k === 'B') toggleBot(); if (cut || over || ult) return;
  if (k === 'L') act('dash'); if (k === 'J') act(key.S ? 'sj' : 'j'); if (k === 'U') act(key.W ? 'wu' : key.S ? 'su' : 'u'); if (k === 'I') act(key.S ? (me.form === 1 ? 'tf' : 'si') : 'i'); if (k === 'K' && FREE.includes(me.an)) { me.vy = 8.4; go('jump'); } });
addEventListener('keyup', e => { key[code(e)] = 0; }); addEventListener('blur', () => { for (const k in key) key[k] = 0; });

/* ---------- sân + vòng lặp của trang xem ---------- */
const mkbg = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, bgc = mkbg(), bgc2 = mkbg();
function stage() { STYLE.stage(bgc, { sky: ['#10202e', '#17303f', '#214557', '#2f5e70', '#457a89', '#6a9ba5'], sun: [610, 110, 36, '#e8f8fb'], far: '#1d3c4b', near: '#0f2430', win: ['#bfe8f0', '#8fd0de'], lit: .2, ground: ['#142a36', '#8fd0de', '#1f3e4d'], star: '#e8f8fb' });
  STYLE.stage(bgc2, { sky: ['#1c070d', '#360d16', '#561520', '#7a202a', '#9c3034', '#bb4a42'], sun: [610, 100, 46, '#ff4a3c'], far: '#5a1a24', near: '#3c1019', win: ['#ff7a5a', '#6d1c26'], lit: .1, ground: ['#2a0c13', '#ff5a4a', '#451620'], star: '#ff9a86' }); }
function world() { if (!over) { me.en = Math.min(300, me.en + .1); dm.en = Math.min(300, dm.en + .1); } if (over) { if (--over === 0) { if (me.hp <= 0) reset(1); else dm.hp = 1000; } return; }
  if (!bot) { if (dm.an === 'run') dm.play('idle'); return; } const d = me.x - dm.x, far = Math.abs(d) > 170; if (FREE.includes(dm.an)) { dm.face = d > 0 ? 1 : -1; botCd--; if (far) { if (dm.an !== 'run') dm.play('run'); dm.x += dm.face * 2.4; } else { if (dm.an === 'run') dm.play('idle'); if (botCd <= 0) { dm.play('j1'); dm.combo = rnd(1, 4) | 0; botCd = rnd(45, 100) | 0; } } } else { const m = /^j(\d)$/.exec(dm.an); if (m && +m[1] < dm.combo && dm.i === 2 && dm.ft > 4) dm.play('j' + (+m[1] + 1)); } }
function tick() {
  T++; if (ult) return ultStep(); if (stop > 0) { stop--; return; } stepPower();
  if (cut) cutStep(); else { const dx = (key.D ? 1 : 0) - (key.A ? 1 : 0), want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (key.S) want('guard'); else if (dx) { me.face = dx; me.x = clamp(me.x + dx * (me.form === 2 ? 5 : me.xich ? 4.5 : 4), 70, W - 70); want('run'); } else want('idle'); } else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === (me.set()[me.an].c || 2) && me.ft > 1) go(buf); if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * 24, 70, W - 70); world(); }
  if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; } if (dm.alt > 0) dm.alt = Math.max(0, dm.alt - 11); if (me.alt > 0 && FREE.includes(me.an)) { me.play('jump'); me.i = 0; me.ft = 1e3; }
  me.step(); dm.step(); if (!bot && !over && dm.an === 'idle' && me.an === 'idle' && me.t > 25 && !cut && !fx.length) { const gap = GAP[me.form], to = me.x < 400 ? me.x + gap : me.x - gap; if (Math.abs(to - dm.x) > 4) dm.x += Math.sign(to - dm.x) * 4; dm.face = dm.x > me.x ? -1 : 1; me.face = -dm.face; }
  for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life); if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = '';
}
function hud() { const bar = (x, y, w, h, k, c, rev) => { box(x, y, w, h, '#1c2028'); const n = Math.round(w * clamp(k, 0, 1)); g.fillStyle = c; g.fillRect(rev ? x + w - n : x, y, n, h); }; bar(20, 16, 330, 14, me.hp / 1000, '#5fce7a'); bar(W - 350, 16, 330, 14, dm.hp / 1000, '#5fce7a', 1); for (let i = 0; i < 3; i++) bar(20 + i * 68, 37, 62, 7, me.en / 100 - i, me.form === 2 ? RED : wat(me).a); if (T % 6 === 0) panel(); }
function panel() { }
function render() {
  if (ult) return ultDraw(); g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(me.form === 2 ? bgc2 : bgc, 0, 0); if (dark) { g.fillStyle = `rgba(6,5,10,${Math.min(.72, dark / 14)})`; g.fillRect(-20, -20, W + 40, H + 40); }
  for (const a of [dm, me]) { g.fillStyle = `rgba(0,0,0,${.35 * clamp(a.pose.al ?? 1, 0, 1)})`; g.fillRect((a.x - 40) | 0, GY - 1, 80, 4); } for (const f of fx) if (f.under) f.draw(f.t); dm.draw('rgba(52,70,110,.5)'); cutBack(); if (!cut) auraBack(me); me.draw(); if (!cut) auraFront(me); if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t);
  if (combo > 1) num(combo, W - 60, 92, 7); g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash > 8) { g.fillStyle = `rgba(255,240,232,${Math.min(.75, (flash - 8) / 8)})`; g.fillRect(0, 0, W, H); } POST();
}
let last = 0;
function loop(ts) { if (!window.DBG_HOLD) { acc += Math.min(60, ts - last) * (slow ? .25 : 1); while (acc >= 16.66) { acc -= 16.66; tick(); } render(); } last = ts; requestAnimationFrame(loop); }
IMG.decode().then(() => { stage(); reset(1); requestAnimationFrame(t => { last = t; loop(t); }); });
