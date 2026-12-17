// Sân đấu chung. Mỗi nhân vật chạy nguyên bộ code của mình trong một "hộp" riêng (không sửa file gốc).
// Đối thủ trong hộp này là bản đại diện (proxy) trỏ sang nhân vật thật ở hộp kia, còn trúng đòn do trọng tài ở đây xử.
const CHARS = {
  khuong: { name: 'Duy Khương', dir: '../duy-khuong/', files: ['atlas', 'rig', 'moves', 'power', 'viewer'] },
  thac: { name: 'Diệp Thác', dir: '../diep-thac/', files: ['atlas', 'rig', 'moves', 'power', 'ult', 'voice', 'audio', 'viewer'] },
  thac3: { name: 'Diệp Thác (dạng 3)', dir: '../diep-thac/', files: ['atlas', 'rig', 'moves', 'power', 'ult', 'form3', 'voice', 'audio', 'viewer'] },
  nhut: { name: 'Minh Nhựt', dir: '../minh-nhut/', files: ['rig', 'moves', 'power', 'ult', 'viewer'] },
  long: { name: 'Nhật Minh', dir: '../nhat-minh/', files: ['rig', 'moves', 'power', 'viewer'] }
};
const IDS = Object.keys(CHARS), COLORS = { khuong: '#d97757', thac: '#3fbf8c', thac3: '#ffd24a', nhut: '#8f74e8', long: '#c8342b' };
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const SIDES = [];
let over = 0, stopT = 0, clock = 99 * 60, wins = [0, 0], ended = '', mode = 'cpu', p1 = 'khuong', p2 = 'nhut', slowMo = false, lastForm2 = null, stats = null;

/* ---------- phần gắn thêm vào cuối code của mỗi nhân vật ---------- */
const GLUE = `
;hurt = (a, spec, tag, otg) => REF(SIDE, a, spec, tag, otg);
buttons = () => {}; panel = () => {};
hud = () => HUD();
stepPower = () => { if (me.hurtT) me.hurtT--; if (me.slide) { me.x = clamp(me.x + me.slide, 70, W - 70); me.slide *= .8; if (Math.abs(me.slide) < .4) me.slide = 0; else if (T % 3 === 0) dust(me.x, GY, 2, -Math.sign(me.slide), 5); } if (cam.t > 0) cam.t--; };
return {
  ready: () => IMG.decode().then(() => stage()),
  me: () => me, cut: () => cut, ult: () => ult, fx: () => fx, clearFx: () => { fx = []; },
  get dark() { return dark; }, get flash() { return flash; }, get shake() { return shake; }, set shake(v) { shake = v; }, cam: () => cam, bg: two => me.form === 3 && typeof bg3 === 'function' ? bg3() : two ? bgc2 : bgc,
  hooks: typeof HOOKS !== 'undefined' ? HOOKS : null,
  codexHud: (c, x, y, r) => { if (me.form === 3 && typeof codexHud3 === 'function') codexHud3(c, x, y, r, me); }, // thanh Codex của Thác dạng 3
  get combo() { return combo; }, set combo(v) { combo = v; comboT = 90; },
  off, octx, key, FREE, audioOn: typeof audioOn === 'function' ? audioOn : null, jump() { const air = me.alt > 0; if (cut || over || ult || !(FREE.includes(me.an) || air && me.an === 'jump') || air && me.dj) return; me.dj = air; me.vy = 8.4; if (!air) return go('jump'); me.play('jump'); const px = me.x, py = GY - me.alt;
    add(30, t => { const k = 1 - (1 - t / 30) ** 2, r = 9 * (1 - t / 30) + 1;
      for (let i = -3; i <= 3; i++) { const x = px + i * (10 + 26 * k), y = py + (58 - Math.abs(i) * 14) * k; disc(x, y, Math.round(r + 2), '#7fb8e8'); disc(x, y - 2, Math.round(r), '#f2fbff'); }
      ring(px, py, 16 + 84 * k, Math.max(1, 7 - t / 4), '#eaf7ff'); ring(px, py, 8 + 52 * k, Math.max(1, 5 - t / 6), '#7fb8e8'); }); }, route, say, impact, punch, sparks, num, add, ring,
  act(n) { // hồi 0,75s sau mỗi chiêu; đánh thường, lướt, biến hình không tính
    const sk = ['u', 'wu', 'su', 'i', 'wi', 'si'].includes(n), was = me.an;
    if (sk && (me.inSk || me.skCd > 0)) return;
    act(n); if (sk && me.an !== was && !FREE.includes(me.an)) me.inSk = 1;
  },
  skillTimer() {
    if (me.inSk && (FREE.includes(me.an) || /^(j\d|sj|kj|jump|dash|hit|launch|down|win|lose)$/.test(me.an))) { me.inSk = 0; me.skCd = 45; }
    else if (me.skCd > 0) me.skCd--;
  },
  sets: () => me.set(), setOver: v => { over = v; }, setStop: v => { stop = v; },
  spawn(x, face, foe) { reset(typeof START_FORM !== 'undefined' ? START_FORM : 1); me.x = x; me.face = face; me.pose = { ...me.pose, x: 0 }; dm = foe; fx = []; },
  gain(tag) { if (me.form === 1) GAIN(me, tag); },
  freeze() { if (ult) return (ult.k3 ? ult3Step : ultStep)(); if (cut) { T++; cutStep(); me.step(); tickFx(); } },
  idleTimers() { if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = ''; },
  frame(dx, guard, look) {
    T++; stepPower();
    const want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (guard) { me.face = look; want('guard'); } else if (dx) { me.face = dx; me.x = clamp(me.x + dx * SPEED[me.form - 1], 70, W - 70); want('run'); } else { me.face = look; want('idle'); } }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * 3, 70, W - 70);
    if (buf && me.i === 2 && me.ft > 1) go(buf);
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * DASH[me.form - 1], 70, W - 70);
    if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; }
    me.step(); this.skillTimer(); tickFx(); this.idleTimers();
  },
  settleStep() { T++; stepPower(); if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; } me.step(); tickFx(); this.idleTimers(); },
  helper() { HELPER(); },
  under() { for (const f of fx) if (f.under) f.draw(f.t); },
  body() { g = main; if (CUTBACK) CUTBACK(); if (!cut && me.form === 1 && route()) readyAura(); if (!cut) ghosts(me); me.draw(); EXTRA(); },
  over() { g = main; if (cut) cutDraw(); for (const f of fx) if (!f.under) f.draw(f.t); },
  ultDraw() { (ult.k3 ? ult3Draw : ultDraw)(); }
};
function readyAura() { // đủ điều kiện biến hình: lửa khí bốc lên từ chân, vẽ sau lưng nhân vật
  const x = me.x + me.pose.x * SPRK * me.face, y = GY - me.alt, A = g.globalAlpha;
  for (let k = 0; k < 2; k++) for (let i = -48; i <= 48; i += 4) {
    const u = 1 - (i / 52) ** 2, h = (k ? 95 : 150) * u * (.6 + .4 * Math.sin(T / (5 + k) + i * (k ? .31 : .19)));
    if (k && Math.abs(i) > 36) continue;
    for (let j = 0; j < h; j += 4) { g.globalAlpha = (k ? .9 : .75) * (1 - j / h) ** .7; g.fillStyle = AURA[k]; g.fillRect(Math.round(x + i + Math.sin(T / 7 + j / 16) * 3), Math.round(y - j), 4, 4); }
  }
  for (let j = 0; j < 4; j++) { const w = 58 - j * 11; g.globalAlpha = .2 + j * .1; g.fillStyle = AURA[j > 1 ? 1 : 0]; g.fillRect(Math.round(x - w), Math.round(y - 3), w * 2, 6); }
  for (let i = 0; i < 7; i++) { const q = (T * 1.6 + i * 19) % 120; g.globalAlpha = 1 - q / 120; g.fillStyle = AURA[i % 2]; g.fillRect(Math.round(x + Math.sin(i * 2.4 + T / 20) * 44), Math.round(y - q), 3, 6); }
  g.globalAlpha = A;
}
function tickFx() { for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life); }`;

const TRAITS = {
  khuong: `const AURA = ['#d97757', '#f6dfb0']; const SPEED = [4, 5.4], DASH = [24, 30], GAIN = gainContext, CUTBACK = null;
    const HELPER = () => { if (me.form !== 2) return; if (me.auto > 0) me.auto--; if (me.auto <= 0 && Math.abs(dm.x - me.x) < 340 && dm.an !== 'down' && !['hit', 'lose', 'win', 'i', 'si', 'down', 'launch'].includes(me.an)) { me.auto = 80; autoHit(Math.sign(dm.x - me.x) || 1); } };
    const EXTRA = () => {
      if (me.form === 2) { if (me.an !== 'lose') for (let i = 0; i < 12; i++) { const u = (T * 2 + i * 23) % 130; disc(me.x + me.pose.x * me.face + Math.sin(i * 2.3 + T / 16) * (58 - u * .25), GY + me.pose.y - 12 - u * 1.7, u < 60 ? 4 : u < 100 ? 3 : 1, i % 3 ? '#d97757' : '#f6dfb0'); } return; }
      const gl = me.pose.glow; if (gl) for (let i = 0; i < 7; i++) { const E = dir(me.pose.aF, 28), a = i * .9 + T / 9, r = 22 + ((T * 2 + i * 7) % 24); disc(me.x + (me.pose.x + 23 + E[0] + 30) * me.face + Math.cos(a) * r, GY - me.alt - 155 + E[1] + Math.sin(a) * r, 2, gl); }
    };`,
  thac: `const AURA = ['#3fbf8c', '#c8ff8a']; const SPEED = [3.6, 5.4], DASH = [18, 26], GAIN = gainAp, CUTBACK = () => cutBack();
    const HELPER = () => { if (me.form !== 2) return; if (me.auto > 0) me.auto--; if (me.auto <= 0 && Math.abs(dm.x - me.x) < 300 && dm.an !== 'down' && !['hit', 'lose', 'win', 'i', 'si', 'down', 'launch'].includes(me.an)) { me.auto = 110; fishHit(); } };
    const EXTRA = () => {
      if (me.form === 2 && me.an === 'run') for (let i = -108; i < 92; i += 4) { const u = (i + 108) / 200, h = Math.sin(Math.PI * Math.pow(u, 1.7)) * 24; if (h < 1) continue; g.fillStyle = 'rgba(63,118,133,.8)'; g.fillRect(Math.round(me.x + i * me.face), Math.round(GY + 5 - h), 4, Math.ceil(h)); g.fillStyle = '#d6f1f4'; g.fillRect(Math.round(me.x + i * me.face), Math.round(GY + 5 - h), 4, 2); }
    };`,
  nhut: `const AURA = ['#8f74e8', '#ffd94a']; const SPEED = [3.8, 4.4], DASH = [18, 0], GAIN = gainAp, CUTBACK = () => { cutBack(); if (!cut) { linkDraw(me); auraBack(me); } };\n    const FRONT = () => { if (!cut) orbit(me, true); };
    const HELPER = () => { if (me.cd) me.cd--; if (me.link) me.link--; };
    const EXTRA = () => { FRONT(); };`
};

TRAITS.thac3 = `const START_FORM = 3; const AURA = ['#ffd24a', '#fff6c8']; const SPEED = [3.6, 5.4, 3], DASH = [18, 26, 22], GAIN = gainAp, CUTBACK = () => cutBack();
  const HELPER = () => { }; const EXTRA = () => { };
  const HOOKS = { // nối Thế Thủ, Khiên, Cờ, Thánh Chiến của form3.js vào trọng tài
    parry: a => me.parryT > T && parry3(me, a),
    shield: (dmg, kind) => shield3(me, dmg, kind),
    atk: () => (me.buff3 > T ? 1.2 : 1) * (me.holyT > T ? 1.2 : 1) * (me.doc3 > T ? 1.15 : 1),
    judge: v => judge3(me, v) // Ấn Phán Xét, hồi năng lượng của Cuồng Nộ
  };`;
TRAITS.long = `const AURA = ['#c8342b', '#161020']; const SPEED = [3.6, 5.2], DASH = [18, 0], GAIN = gainAp, CUTBACK = null;
  const HELPER = () => { if (me.cd) me.cd--; if (me.phase) me.phase--; };
  const EXTRA = () => { };`;

const FROM_FILE = location.protocol === 'file:'; // mở trực tiếp: đọc từ bundle.js (tạo bằng build.py)
async function readSource(path) {
  if (FROM_FILE) { if (!window.BUNDLE) throw new Error('Thiếu bundle.js, chạy: python build.py'); return window.BUNDLE[path]; }
  const r = await fetch(path, { cache: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'no-cache' : 'default' }); if (!r.ok) throw new Error('Không đọc được ' + path); return r.text();
}
async function loadChar(id, slot) {
  const c = CHARS[id];
  let src = '';
  for (const f of c.files) {
    let t = await readSource(c.dir + f + '.js'); if (f === 'viewer') t = t.slice(0, t.indexOf('IMG.decode().then'));
    src += t + '\n;';
  }
  src = src.replace("IMG.src = 'atlas.png'", `IMG.src = '${FROM_FILE ? window.BUNDLE[c.dir + 'atlas.png'] : c.dir + 'atlas.png'}'`);
  const els = { c: cv, say: el('say' + slot), name: el('name' + slot), dlg: el('dlg' + slot), psi: el('psi' + slot), btns: document.createElement('div'), ttl: document.createElement('div'), paths: document.createElement('div'), p2: document.createElement('div') };
  const fakeDoc = { getElementById: k => els[k] || document.createElement('div'), createElement: k => document.createElement(k) };
  els.dlg.innerHTML = id === 'thac' ? `<b>Cục áp xê: <i id="psi${slot}">100</i>%</b><span>Vui lòng không ngồi</span>` : id === 'khuong' ? '<b>Claude muốn truy cập toàn bộ cơ thể</b><span>Cho phép</span>' : '';
  els.psi = el('psi' + slot) || document.createElement('i'); els.dlg.style.display = 'none';
  const make = new Function('document', 'addEventListener', 'requestAnimationFrame', 'REF', 'HUD', 'SIDE', src + '\n' + TRAITS[id] + GLUE);
  const api = make(fakeDoc, () => { }, () => { }, referee, hud, slot);
  api.id = id; api.label = c.name; api.slot = slot; api.ai = { cool: 30, guard: 0, dx: 0 };
  await api.ready();
  return api;
}
function el(id) { return document.getElementById(id); }

/* ---------- đối thủ đại diện ---------- */
function proxy(B) {
  const p = {};
  for (const k of ['x', 'face', 'form', 'alt', 'vy', 'an', 't', 'i', 'ft', 'pose', 'hp', 'en', 'hurtT', 'heavy', 'slide', 'trail', 'landed', 'parry', 'hand'])
    Object.defineProperty(p, k, { get: () => B().me()[k], set: v => { B().me()[k] = v; } });
  p.play = n => { const m = B().me(); if (B().cut() || over && n !== 'lose' && m.hp <= 0) return; m.play(m.set()[n] ? n : 'hit'); };
  p.set = () => B().me().set();
  p.step = () => B().settleStep();
  p.draw = function (tint) { // vẽ đối thủ, đồng thời chép sang lớp nháp của hộp đang gọi (cảnh ultimate cần)
    const other = B(), mine = SIDES[1 - other.slot]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); other.me().draw(tint); ctx.restore();
    mine.octx.setTransform(1, 0, 0, 1, 0, 0); mine.octx.clearRect(0, 0, 800, 450); mine.octx.drawImage(other.off, 0, 0);
  };
  return p;
}

/* ---------- trọng tài ---------- */
const NHUT_BAL = [1.7, 2];
function referee(slot, a, [dmg, range, kb, kind, all], tag, otg) {
  const A = SIDES[slot], D = SIDES[1 - slot], me = A.me(), v = D.me();
  const d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over) return;
  if (A.ult() && A.id === 'khuong' && A.ult().t < 214) return; // ultimate của Khương chỉ tính đòn nổ
  otg = otg || all; const soft = kind === 'soft'; if (soft) kind = 0;
  const lying = v.an === 'down' || v.an === 'launch' && !kind;
  if (v.an === 'down' && !otg && !(A.id === 'thac' && kind)) return;
  if (v.an === 'dash' || D.cut() || (v.pose.al ?? 1) < .05) return;
  if (v.brk > 0 && !A.ult()) return; // vừa phá combo
  if (v.alt > 120 && !all && !kind && !otg) return; // nhảy cao thì né được đòn nhẹ
  if (v.alt - me.alt > 55 && !all && !otg && range < 600 && me.an !== 'wu' && !['hit', 'launch'].includes(v.an)) return; // nhảy qua đầu đòn đánh tầm gần; wu là chiêu chống nhảy
  // độ cao của đòn, dùng cho Nhật Minh
  const height = me.alt > 30 || ['kj', 'j4', 'j5', 'wu'].includes(me.an) ? 'high' : me.an === 'sj' ? 'low' : 'mid';
  if (D.id === 'long' && v.phase > 0 && !A.ult()) { v.warpHit(height); D.say('Xuyên qua!', 30); return; } // Hư Hóa: xuyên mọi đòn, trừ cảnh ultimate
  if (D.id === 'long' && v.counter > 0 && !A.ult()) { v.countered(); D.sparks(v.x, 340, '#d2adff', 16); stopT = 8; return; } // Phản Long: đỡ đòn rồi trả
  if (D.hooks && D.hooks.parry(a)) return; // Thác dạng 3: Thế Thủ gạt đòn
  me.landed = 1;
  const block = (v.an === 'guard' || D.id === 'khuong' && v.form === 2 && v.an === 'su') && v.face === -a.face;
  if (A.id === 'khuong') { if (otg) dmg *= me.ult || 1; else if (me.form === 1) { if (A.combo >= 16) dmg *= .6; else if (A.combo >= 9) dmg *= .8; } }
  else if (!A.ult()) { if (A.combo >= 16) dmg *= .6; else if (A.combo >= 9) dmg *= .8; dmg *= me.ult || 1; }
  if (A.id === 'thac' && !A.ult()) dmg *= me.form === 1 ? .9 : 1.6; // cân bằng theo đấu thử, ultimate giữ nguyên
  if (A.id === 'thac3' && !A.ult()) dmg *= (window.THAC3_BAL || 1.1) * A.hooks.atk(); // Thác dạng 3: cân bằng theo đấu thử
  if (A.id === 'nhut' && !A.ult()) dmg *= NHUT_BAL[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'long') dmg = Math.min(dmg * (window.LONG_BAL || [1.6, 1.7])[me.form - 1], window.LONG_CAP || 190); // cân bằng theo đấu thử, có trần cho một đòn
  if (D.id === 'long') dmg *= window.LONG_DEF || .88; // hắc long hộ thể: Nhật Minh chịu đòn lì hơn
  if (A.id === 'khuong') dmg *= 1.1; // Duy Khương: sát thương 110%
  if (v.form === 2) dmg *= .85;
  if (v.form === 3) dmg *= .75; // giáp Thống Soái
  if (block) dmg *= .15; dmg = Math.round(dmg);
  if (D.hooks && !block) [dmg, kind] = D.hooks.shield(dmg, kind); // Khiên Hoàng Kim, Ấn Niêm Phong, Cuồng Nộ
  if (A.hooks && A.hooks.judge && !A.ult() && !block && dmg > 0) { const b = A.hooks.judge(v); if (b) { dmg += b; if (!(v.stunImm > 0)) { kind = 'stun'; if (v.set().stun) v.stunImm = 330; } } } // Thác dạng 3: Ấn Phán Xét
  // choáng: nhân vật không có dáng choáng thì bị khoá ở dáng trúng đòn khoảng 1,2 giây, sau đó miễn choáng khoảng 5,5 giây
  let stun = 0; if (kind === 'stun' && !v.set().stun) { kind = 0; stun = !(v.stunImm > 0); }
  v.hp = Math.max(0, v.hp - dmg); me.en = Math.min(300, me.en + 4 + dmg * .12); v.en = Math.min(300, v.en + 5);
  A.gain(tag);
  if (v.form === 1) { const k = D.id === 'khuong' ? 'ctx' : 'ap'; v[k] = Math.min(100, v[k] + (block ? 2 : 6)); }
  if (D.id === 'long') v.took(height, dmg, block);
  if (stats) { stats.dmg[slot] += dmg; const key = me.an; stats.by[slot][key] = (stats.by[slot][key] || 0) + dmg; }
  const X = v.x + (Math.random() * 28 - 14); A.add(34, t => A.num(dmg, X, 412 - 136 - t * .7, kind ? 3 : 2));
  if (block && D.id === 'khuong' && v.form === 2 && v.an === 'su') v.parry = 1;
  if (block && v.hp > 0) { A.punch(.03, 8, v.x, 340); A.shake = Math.max(A.shake, 5); A.sparks(v.x + 34 * v.face, 333, '#9fd0ff', 7); v.x = Math.max(70, Math.min(730, v.x + 6 * a.face)); stopT = 3; return; }
  const dead = v.hp <= 0;
  if (dead) kind = v.form === 1 ? 'launch' : 'lose';
  const armor = !stun && (v.form >= 2 || D.id === 'long' && ['u', 'wu', 'su', 'i', 'wi'].includes(v.an)) && !kind; // Nhật Minh không bị đòn nhẹ cắt ngang khi đang ra chiêu; // cả ba dạng 2 đều có giáp
  if (armor) { A.sparks(v.x + 30 * v.face, 326, '#f6dfb0', 9); stopT = 3; return; }
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = Math.max(80, Math.min(730, v.x - kb * 1.6 * v.face));
  const name = dead ? kind : (D.id === 'khuong' && v.form === 2 ? 'hit' : kind || 'hit');
  if ((!soft || D.FREE.includes(v.an)) && !(lying && !kind)) v.play(v.set()[name] ? name : 'hit');
  if (stun) { v.stun3 = 70; v.stunImm = 330; }
  const heavy = A.impact(v, a, dmg, kind, soft); stopT = soft ? 0 : heavy; A.combo = A.combo + 1;
  if (dead) endRound(slot, 'K.O.');
}

/* ---------- hiệp đấu ---------- */
function spawn() {
  SIDES[0].spawn(220, 1, proxy(() => SIDES[1])); SIDES[1].spawn(580, -1, proxy(() => SIDES[0]));
  for (const s of SIDES) { s.setOver(0); s.ai = { cool: 20 + Math.random() * 30 | 0, guard: 0, dx: 0 }; }
  over = 0; stopT = 0; ended = ''; clock = 99 * 60; lastForm2 = null;
}
function endRound(winner, why) {
  if (over) return; over = 180; if (winner >= 0) { wins[winner]++; ended = `${why} ${SIDES[winner].label} thắng`; } else ended = 'Hòa';
  for (const s of SIDES) s.setOver(1);
}

/* ---------- phá combo: đang bị combo thì bấm O (người 2: /), tốn 1 vạch ---------- */
const BREAK = { cost: 100, safe: 50, cool: 240, push: 150 };
function inCombo(s) { // đang bị địch đánh trúng liên tiếp
  const m = s.me(), A = SIDES[1 - s.slot];
  return !over && m.hp > 0 && A.combo > 0 && ['hit', 'launch', 'down'].includes(m.an) && !SIDES.some(q => q.cut() || q.ult());
}
function breakCombo(s) {
  if (!inCombo(s)) return false;
  const m = s.me(), A = SIDES[1 - s.slot], o = A.me();
  if (m.brkCd > 0 || m.en < BREAK.cost) return false;
  m.en -= BREAK.cost; m.brk = BREAK.safe; m.brkCd = BREAK.cool;
  m.alt = m.vy = 0; m.slide = 0; m.hurtT = 0; m.pose = { ...m.pose, x: 0, y: 0, rot: 0 }; m.play('idle');
  A.clearFx(); // cắt mọi đòn, dây xích, đạn địch đang ra
  const d = o.x >= m.x ? 1 : -1;
  o.alt = o.vy = 0; o.link = 0; o.landed = 0; o.pose = { ...o.pose, x: 0, y: 0, rot: 0 };
  o.x = Math.max(80, Math.min(720, m.x + d * Math.max(Math.abs(o.x - m.x), BREAK.push)));
  if (Math.abs(o.x - m.x) < BREAK.push - 10) m.x = Math.max(80, Math.min(720, o.x - d * BREAK.push)); // địch kẹt tường thì mình bật ra
  o.play('hit'); A.combo = 0; stopT = 6;
  const x = m.x;
  s.add(28, t => { const k = 1 - (1 - t / 28) ** 3; s.ring(x, 330, 30 + 190 * k, Math.max(1, 10 - t / 3), '#9fe8ff'); s.ring(x, 330, 20 + 130 * k, Math.max(1, 6 - t / 5), '#ffffff'); });
  s.sparks(x, 330, '#dff6ff', 18); s.shake = 16; s.punch(.08, 16, x, 330); s.say('PHÁ COMBO!', 50);
  return true;
}

/* ---------- máy điều khiển: cả hai bên dùng cùng một cách nghĩ ---------- */
const BUSY_FOE = o => !['idle', 'run', 'guard', 'hit', 'launch', 'down', 'jump', 'win', 'lose'].includes(o.an);
function think(s) {
  const F = SIDES[1 - s.slot], m = s.me(), o = F.me(), ai = s.ai, d = Math.abs(o.x - m.x), dir = o.x > m.x ? 1 : -1;
  ai.dx = 0; let guard = false;
  if (inCombo(s) && F.combo >= 3 && Math.random() < .03 && breakCombo(s)) return { dx: 0, guard };
  if (s.route() && Math.random() < .08) s.act('tf');
  const free = s.FREE.includes(m.an), zoner = (s.id === 'thac' && m.form === 1) || (s.id === 'nhut' && m.form === 2) || (s.id === 'khuong' && m.form === 1);
  const jr = s.id === 'thac3' ? 175 : s.id === 'thac' ? (m.form === 1 ? 420 : 135) : s.id === 'nhut' ? (m.form === 1 ? 115 : 430) : s.id === 'long' ? 135 : (m.form === 1 ? 420 : 230);
  if (!free) { // đang ra đòn: bấm tiếp combo, trúng thì thử nối chiêu
    if (/^j\d$/.test(m.an) && Math.random() < .3 && (d < jr + 40 || m.landed)) s.act('j');
    if (m.landed && Math.random() < .07) s.act(pickW([['u', 3], ['wu', 3], ['su', 2], ['i', 2], ['dash', 1]]));
    return { dx: 0, guard };
  }
  if (ai.guard > 0) { ai.guard--; return { dx: 0, guard: true }; }
  if (BUSY_FOE(o) && d < 300 && Math.random() < .035) { const r = Math.random(); if (r < .55) { ai.guard = 14 + Math.random() * 16 | 0; return { dx: 0, guard: true }; } if (r < .75) s.act('dash'); else s.jump(); }
  if (zoner && d < (s.id === 'khuong' ? 260 : 190)) ai.dx = -dir; else if (!zoner && d > jr - 30) ai.dx = dir; else if (zoner && d > 420) ai.dx = dir;
  if ((m.x <= 80 && ai.dx < 0) || (m.x >= 720 && ai.dx > 0)) ai.dx = 0;
  if (--ai.cool <= 0) {
    ai.cool = 12 + Math.random() * 26 | 0;
    const L = [['j', d < jr ? 6 : 0], ['sj', d < jr + 30 ? 1.2 : 0], ['u', 2], ['wu', 1.6], ['su', 1.4], ['i', m.en >= 100 ? 2.5 : 0], ['wi', (m.form === 1 || m.form === 3) && m.en >= 100 && d < 260 ? 2 : 0], ['si', m.form >= 2 && m.en >= 300 ? 8 : 0], ['dash', s.id === 'nhut' && m.form === 2 ? (d < 190 ? 4 : 0) : d > jr + 120 ? 1 : 0]];
    if (s.id === 'thac' && m.form === 1 && d > 430) L[2][1] = 3;
    const n = pickW(L); if (n) s.act(n);
  }
  return { dx: ai.dx, guard };
}
function pickW(L) { let sum = 0; for (const [, w] of L) sum += w; let r = Math.random() * sum; for (const [n, w] of L) if ((r -= w) <= 0 && w) return n; return L[0][0]; }

/* ---------- phím ---------- */
const held = {};
const MAP = [
  { L: 'KeyA', R: 'KeyD', U: 'KeyW', D: 'KeyS', J: ['KeyJ'], K: ['KeyK'], Lk: ['KeyL'], Br: ['KeyO'], Uk: ['KeyU'], I: ['KeyI'] },
  { L: 'ArrowLeft', R: 'ArrowRight', U: 'ArrowUp', D: 'ArrowDown', J: ['Numpad1', 'Comma'], K: ['Numpad2', 'Period'], Lk: ['Numpad3', 'Slash'], Br: ['Numpad3', 'Slash'], Uk: ['Numpad4', 'Semicolon'], I: ['Numpad5', 'Quote'] }
];
const isHuman = slot => mode === '2p' || (mode === 'cpu' && slot === 0);
function press(slot, code) {
  const s = SIDES[slot], M = MAP[slot], up = held[M.U], down = held[M.D];
  s.key.A = held[M.L]; s.key.D = held[M.R]; s.key.W = up; s.key.S = down;
  if (M.J.includes(code)) s.act(down ? 'sj' : 'j');
  if (M.K.includes(code)) s.jump();
  if (M.Br.includes(code) && breakCombo(s)) return;
  if (M.Lk.includes(code)) s.act('dash');
  if (M.Uk.includes(code)) s.act(up ? 'wu' : down ? 'su' : 'u');
  if (M.I.includes(code)) s.act(down ? (s.me().form === 1 ? 'tf' : 'si') : up && s.me().form !== 2 ? 'wi' : 'i');
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !SIDES[1]) return; audio();
  if (MAP.some(M => Object.values(M).flat().includes(e.code))) e.preventDefault();
  const first = !held[e.code]; held[e.code] = 1; if (!first) return;
  if (e.code === 'KeyR') spawn(); if (e.code === 'KeyT') slowMo = !slowMo;
  if (e.code === 'Digit3') for (const s of SIDES) { const m = s.me(); m.en = 300; if (m.form === 1) m[s.id === 'khuong' ? 'ctx' : 'ap'] = 100; }
  if (over || SIDES.some(s => s.cut() || s.ult())) return;
  for (const slot of [0, 1]) if (isHuman(slot)) press(slot, e.code);
});
addEventListener('keyup', e => { held[e.code] = 0; });
addEventListener('blur', () => { for (const k in held) held[k] = 0; });
addEventListener('pointerdown', () => audio());
let thacAudio = null;
function audio() { if (thacAudio) thacAudio(); }

/* ---------- vòng lặp ---------- */
function tick() {
  const cine = SIDES.find(s => s.ult()) || SIDES.find(s => s.cut());
  if (cine) { // trận dừng, chỉ cảnh đang chiếu chạy
    cine.freeze();
    for (const s of SIDES) if (s !== cine) s.me().hurtT = 0;
    if (cine.cut() && cine.me().form === 2) lastForm2 = cine.slot;
    return;
  }
  if (over) {
    for (const s of SIDES) s.settleStep();
    const w = SIDES.find(s => s.me().hp > 0 && s.FREE.includes(s.me().an) && !s.me().alt); if (w && over === 120 && SIDES.some(s => s.me().hp <= 0)) w.me().play('win');
    if (!--over) spawn(); return;
  }
  if (stopT > 0) { stopT--; return; }
  if (--clock <= 0) { const [a, b] = SIDES.map(s => s.me().hp); return endRound(a === b ? -1 : a > b ? 0 : 1, 'Hết giờ.'); }
  for (const s of SIDES) {
    const M = MAP[s.slot], o = SIDES[1 - s.slot].me(), m = s.me(), look = Math.abs(o.x - m.x) > 20 ? (o.x > m.x ? 1 : -1) : m.face;
    let dx = 0, guard = false;
    if (isHuman(s.slot)) { dx = (held[M.R] ? 1 : 0) - (held[M.L] ? 1 : 0); guard = !!held[M.D]; s.key.A = held[M.L]; s.key.D = held[M.R]; }
    else { s.key.A = s.key.D = 0; ({ dx, guard } = think(s)); }
    s.frame(dx, guard, look);
    if (s.me().form === 2 && lastForm2 === null) lastForm2 = s.slot;
    if (over || SIDES.some(q => q.cut() || q.ult())) return;
  }
  for (const s of SIDES) { // năng lượng, đồng hồ mở khoá, đòn tự đánh, rơi sau khi bị nhấc
    const m = s.me(), o = SIDES[1 - s.slot].me(); m.en = Math.min(300, m.en + (m.form === 2 && s.id === 'khuong' ? .2 : .1));
    if (m.brk > 0) m.brk--; if (m.brkCd > 0) m.brkCd--;
    if (m.stunImm > 0) m.stunImm--; if (m.stun3 > 0) { m.stun3--; if (m.hp > 0 && s.FREE.includes(m.an)) m.play('hit'); }
    if (m.full) m.full--; for (const k in m.trio) if (m.trio[k]) m.trio[k]--;
    if (m.alt > 0 && !m.vy && !(o.form === 2 && (o.an === 'u' || o.an === 'sj'))) m.alt = Math.max(0, m.alt - 11);
    s.helper();
  }
  const [a, b] = SIDES.map(s => s.me()), solid = o => !['dash', 'launch', 'down'].includes(o.an) && !o.alt && (o.pose.al ?? 1) > .5;
  if (solid(a) && solid(b) && Math.abs(b.x - a.x) < 64) { const k = b.x < a.x ? -1 : 1; b.x = Math.max(70, Math.min(730, b.x + 3 * k)); a.x = Math.max(70, Math.min(730, a.x - 3 * k)); }
}

/* ---------- vẽ ---------- */
function box2(x, y, w, h, c) { ctx.fillStyle = '#12101a'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function text(s, x, y, size, col, align = 'left') { ctx.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; ctx.textAlign = align; ctx.fillStyle = '#0a0810'; ctx.fillText(s, x + 2, y + 2); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }
function hud() {
  if (!SIDES[1]) return;
  for (const s of SIDES) {
    const m = s.me(), r = s.slot === 1, col = COLORS[s.id];
    const bar = (x, y, w, h, k, c) => { if (r) x = 800 - x - w; box2(x, y, w, h, '#2b2734'); const n = Math.round(w * Math.max(0, Math.min(1, k))); ctx.fillStyle = c; ctx.fillRect(r ? x + w - n : x, y, n, h); };
    bar(16, 14, 330, 14, m.hp / 1000, m.hp <= 350 ? '#e8563f' : '#5fce7a');
    for (let i = 0; i < 3; i++) bar(16 + i * 68, 34, 62, 7, m.en / 100 - i, '#4fb4ff');
    if (m.form === 1) bar(16, 47, 198, 6, (s.id === 'khuong' ? m.ctx : m.ap) / 100, col);
    if (m.form === 3) s.codexHud(ctx, 16, 45, r);
    text(`${s.label}${m.form === 2 ? ' · dạng 2' : ''}${s.route() ? ' · S+I!' : ''}`, r ? 784 : 16, 70, 13, col, r ? 'right' : 'left');
    const key_ = r ? '/' : 'O';
    if (isHuman(s.slot) && inCombo(s)) { if (m.brkCd > 0) text(`Phá combo: hồi ${Math.ceil(m.brkCd / 60)}s`, r ? 784 : 16, 100, 13, '#8b93a6', r ? 'right' : 'left'); else if (m.en < BREAK.cost) text('Phá combo: thiếu 1 vạch', r ? 784 : 16, 100, 13, '#8b93a6', r ? 'right' : 'left'); else text(`[${key_}] PHÁ COMBO`, r ? 784 : 16, 100, 17, Date.now() % 500 < 250 ? '#ffffff' : '#9fe8ff', r ? 'right' : 'left'); }
    for (let i = 0; i < wins[s.slot] && i < 12; i++) { ctx.fillStyle = col; ctx.fillRect(r ? 776 - i * 11 : 16 + i * 11, 76, 8, 8); }
  }
  text(String(Math.ceil(clock / 60)), 400, 30, 24, '#fff6e0', 'center');
}
/* cả hai cùng dạng 2: nền người 1 bên trái, nền người 2 bên phải, hoà vào nhau ở giữa */
let mixBg = null, mixKey = '';
function bothBg() {
  const key = SIDES[0].id + SIDES[1].id;
  if (key === mixKey) return mixBg;
  const mk = () => { const c = document.createElement('canvas'); c.width = 800; c.height = 450; return c; };
  mixBg = mk(); mixKey = key;
  const top = mk(), q = top.getContext('2d'), m = mixBg.getContext('2d');
  q.drawImage(SIDES[1].bg(true), 0, 0);
  const gr = q.createLinearGradient(260, 0, 540, 0); gr.addColorStop(0, 'transparent'); gr.addColorStop(1, '#000');
  q.globalCompositeOperation = 'destination-in'; q.fillStyle = gr; q.fillRect(0, 0, 800, 450);
  m.drawImage(SIDES[0].bg(true), 0, 0); m.drawImage(top, 0, 0);
  return mixBg;
}
let T0 = 0;
function render() {
  T0++;
  const cine = SIDES.find(s => s.ult());
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (cine) { cine.ultDraw(); return; }
  // không rung hay zoom màn hình khi đánh thường; ultimate tự rung trong ultDraw ở trên
  const twos = SIDES.filter(s => s.me().form >= 2), bgs = twos.find(s => s.slot === lastForm2) || twos[0];
  ctx.drawImage(twos.length === 2 ? bothBg() : bgs ? bgs.bg(true) : SIDES[0].bg(false), 0, 0);
  const dark = Math.max(SIDES[0].dark, SIDES[1].dark);
  if (dark) { ctx.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; ctx.fillRect(-20, -20, 840, 490); }
  for (const s of SIDES) { const m = s.me(), al = Math.max(0, Math.min(1, m.pose.al ?? 1)); ctx.fillStyle = `rgba(0,0,0,${.35 * al})`; ctx.fillRect(m.x - 54 | 0, 411, 108, 4); ctx.fillStyle = s.slot ? `rgba(255,120,90,${.8 * al})` : `rgba(90,180,255,${.8 * al})`; ctx.fillRect(m.x - 22 | 0, 418, 44, 3); }
  hud(); // vẽ trước nhân vật, để nhảy cao không bị thanh máu che đầu
  for (const s of SIDES) s.under();
  for (const s of [...SIDES].sort((a, b) => (a.FREE.includes(a.me().an) ? 0 : 1) - (b.FREE.includes(b.me().an) ? 0 : 1))) s.body();
  const shot = SIDES.find(s => s.cut()); for (const s of shot ? [shot] : SIDES) s.over(); // đang chiếu cảnh biến hình thì hiệu ứng bên kia không đè lên
  for (const s of SIDES) { const m = s.me(); if (m.stun3 > 0) { const y = 412 - m.alt - 150; text('CHOÁNG!', m.x, y - 22, 13, '#ffe68a', 'center'); for (let i = 0; i < 3; i++) { const q = T0 / 6 + i * 2.09, x = m.x + Math.cos(q) * 24, yy = y + Math.sin(q) * 7; ctx.fillStyle = i % 2 ? '#ffe68a' : '#ffffff'; ctx.fillRect(x - 1 | 0, yy - 5 | 0, 3, 11); ctx.fillRect(x - 5 | 0, yy - 1 | 0, 11, 3); } } }
  for (const s of SIDES) if (s.combo > 1) s.num(s.combo, s.slot ? 60 : 740, 96, 6);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const flash = Math.max(SIDES[0].flash, SIDES[1].flash);
  if (flash > 8) { ctx.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; ctx.fillRect(0, 0, 800, 450); }
  if (ended) text(ended, 400, 160, 36, '#ffe08a', 'center');
}

/* ---------- mở trận ---------- */
async function start() {
  SIDES.length = 0; held.length = 0; wins = [0, 0];
  const list = [await loadChar(p1, 0), await loadChar(p2, 1)];
  SIDES.push(...list); spawn(); render(); buttons();
  const th = SIDES.find(s => s.id === 'thac'); thacAudio = th && th.audioOn || null;
}
function buttons() {
  const b = el('btns'); b.innerHTML = '';
  const mk = (l, f, on) => { const e = document.createElement('button'); e.textContent = l; if (on !== undefined) e.setAttribute('aria-pressed', on); e.onclick = () => { e.blur(); f(); }; b.append(e); };
  for (const [m, l] of [['cpu', '1 người đấu máy'], ['2p', '2 người'], ['watch', 'Xem máy đấu máy']]) mk(l, () => { mode = m; spawn(); buttons(); }, mode === m);
  const next = (id, other) => { let i = IDS.indexOf(id); do i = (i + 1) % IDS.length; while (IDS[i] === other); return IDS[i]; };
  const reload = () => { ready = false; start().then(() => { ready = true; }); };
  mk(`P1: ${CHARS[p1].name} ⟳`, () => { p1 = next(p1, p2); reload(); });
  mk(`P2: ${CHARS[p2].name} ⟳`, () => { p2 = next(p2, p1); reload(); });
  mk('Đấu lại (R)', spawn); mk('Nạp đầy cả hai (3)', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit3' })) && (held.Digit3 = 0)); mk('Xem chậm (T)', () => { slowMo = !slowMo; buttons(); }, slowMo);
}
/* đấu nhanh không vẽ, dùng để cân bằng: simulate(100) trong console */
function simulate(n) {
  const keep = mode; mode = 'watch'; const zero = () => ({ [p1]: 0, [p2]: 0 }), out = { win: { ...zero(), hoa: 0 }, sec: 0, dmg: zero(), form2: zero(), ult: zero(), top: { [p1]: {}, [p2]: {} } };
  for (let k = 0; k < n; k++) {
    spawn(); stats = { dmg: [0, 0], by: [{}, {}] }; const seen = [0, 0], ul = [0, 0]; let f = 0;
    while (!over && f++ < 12000) { tick(); for (const s of SIDES) { if (s.me().form === 2) seen[s.slot] = 1; if (s.ult() && !ul[s.slot]) { ul[s.slot] = 1; out.ult[s.id]++; } } }
    const [a, b] = SIDES.map(s => s.me().hp); out.win[a === b ? 'hoa' : SIDES[a > b ? 0 : 1].id]++; out.sec += (99 * 60 - clock) / 60 / n;
    for (const s of SIDES) { out.dmg[s.id] += stats.dmg[s.slot] / n; out.form2[s.id] += seen[s.slot]; for (const [mv, v] of Object.entries(stats.by[s.slot])) { const key = mv; out.top[s.id][key] = (out.top[s.id][key] || 0) + v / n; } }
  }
  stats = null; mode = keep; wins = [0, 0]; spawn(); return out;
}
let ready = false, last = 0, acc = 0;
/* máy yếu: nếu cứ vẽ chậm hoặc rớt khung thì tự chuyển nhân vật sang đường vẽ nhanh (xem STYLE.fast) */
let slowFrames = 0;
function perf(ms, gap) {
  if (STYLE.fast || document.hidden) return;
  slowFrames = Math.max(0, slowFrames + (ms > 12 || (gap > 28 && gap < 500) ? 1 : -1));
  if (slowFrames > 45) STYLE.fast = true;
}
function loop(ts) {
  if (ready && !window.DBG_HOLD) { const dt = Math.min(34, ts - last); acc += dt * (slowMo ? .25 : 1); if (!slowMo && dt > 14.5 && acc > 13.5 && acc < 16.66) acc = 16.66; /* màn hình 60Hz: mỗi khung đúng một nhịp */ let n = 0; while (acc >= 16.66) { acc -= 16.66; tick(); n++; } if (n) { const t0 = performance.now(); render(); perf(performance.now() - t0, ts - last); } /* màn 120/144 Hz: chưa sang khung mới thì khỏi vẽ lại */ }
  last = ts; requestAnimationFrame(loop);
}
start().then(() => { ready = true; }).catch(e => { el('err').textContent = 'Không mở được sân đấu: ' + e.message; console.error(e); });
requestAnimationFrame(t => { last = t; loop(t); });
