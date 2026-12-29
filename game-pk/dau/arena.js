// Sân đấu chung. Mỗi nhân vật chạy nguyên bộ code của mình trong một "hộp" riêng (không sửa file gốc).
// Đối thủ trong hộp này là bản đại diện (proxy) trỏ sang nhân vật thật ở hộp kia, còn trúng đòn do trọng tài ở đây xử.
// vao: câu nói lúc vào sân của người chưa có cảnh INTRO riêng
const CHARS = {
  khuong: { name: 'DKDZ', dir: '../duy-khuong/', files: ['rig', 'moves', 'power', 'kiem', 'linh', 'canmat', 'canh', 'luc', 'giong-loa', 'loa-am', 'ulti2', 'vung', 'combo', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'quy'] },
  thac: { name: 'Thác Lác', dir: '../diep-thac/', files: ['atlas', 'rig', 'mau', 've', 'moves', 'power', 'ult', 'voice', 'audio', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  nhut: { name: 'Hồ Bố', dir: '../minh-nhut/', files: ['rig', 'moves', 'power', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  long: { name: 'Côn', vao: 'Tới rồi đây.', dir: '../nhat-minh/', files: ['rig', 'bong', 'vua', 'rong', 'moves', 'power', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'hukhong'] },
  rage: { name: 'Nha Trang', vao: 'Ủa, đánh thiệt hả?', dir: '../silent-ragebaiter/', files: ['rig', 'dang2', 'moves', 'power', 'lua', 'ult', 'bien', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  khoi: { name: 'Lê Khôi', vao: 'Sấm tới rồi.', dir: '../le-khoi/', files: ['rig', 'moves', 'power', 'sam', 'ult', 'bien', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  tuan: { name: 'Gia Tuấn', vao: 'Để ta lo.', dir: '../gia-tuan/', files: ['rig', 'moves', 'power', 'luc', 'ran', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  khoa: { name: 'Anh Khoa', vao: 'Bắt đầu được chưa?', dir: '../anh-khoa/', files: ['rig', 'chua-te', 'moves', 'luc', 'loi', 'power', 'ult', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  khoax: { name: 'KhoaX', vao: 'Khởi động chút nào.', dir: '../khoa-x/', files: ['rig', 'vu-tru', 'than-ao.parts', 'than-ao', 'than-the', 'vu-fx', 'vu-phep', 'moves', 'power', 'ult', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'quy-anh'] },
  nhiem: { name: 'Nhiệm', vao: 'Chớp mắt là trễ.', dir: '../nhiem/', files: ['rig', 'dang2', 'moves', 'power', 'gio', 'lua', 'set', 'hon', 'phut90', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  apollo: { name: 'Apollo', vao: 'Ha ha! Trời sáng rồi!', dir: '../apollo/', files: ['rig', 'hai-rig', 'moves', 'power', 'luc', 'ult', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu', 'thaiduong', 'choiloa', 'chat-nuoc', 'haithan', 'hai-ult', 'hai-canh'] },
  aa: { name: 'A À', vao: 'Nghiêm!', dir: '../a-a/', files: ['rig', 'moves', 'luc', 'power', 'mo', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] },
  nguyen: { name: 'Nguyên Nguyễn', vao: 'Mời.', dir: '../nguyen-nguyen/', files: ['manh', 'rig', 'nuoc', 'kiem', 'moves', 'power', 'ult', 'thang', 'viewer', '../shared/bo-phim', 'chieu'] }
};
const IDS = Object.keys(CHARS), COLORS = { khuong: '#d97757', thac: '#3fbf8c', nhut: '#8f74e8', long: '#c8342b', rage: '#7a8a58', khoi: '#3fb8ff', tuan: '#d8342b', khoa: '#b14cff', khoax: '#39e08a', nhiem: '#ffb52e', apollo: '#ff9a2a', aa: '#e8382a', nguyen: '#9fdcf0' };
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const SIDES = [];
/* luật trận: % máu từng bên và thời gian mỗi hiệp, chỉnh trong Cài đặt, nhớ trên máy này.
 * Thanh máu luôn là 1000 điểm (mọi chiêu hồi máu, mốc máu thấp viết theo số đó); % máu đổi bằng cách chia sát thương nhận vào. */
const HP_STEPS = [25, 50, 75, 100, 125, 150, 200, 250, 300, 400, 500], SEC_STEPS = [20, 30, 45, 60, 99, 120, 150, 180, 240, 300, 0]; // 0: không giới hạn
const RULES = { hp: [100, 100], sec: 99, may: 0 }; // may: 0 máy như thường lệ, 1 super master (bot-hoc.js)
const MAU = 2; // độ trâu chung: 100% máu chịu được 1000 × MAU sát thương. Tăng số này thì hiệp đấu dài ra, thanh máu và mọi mốc hồi máu giữ nguyên
const matMau = (dmg, slot) => dmg * 100 / (RULES.hp[slot] * (window.MAU || MAU));
try { const r = JSON.parse(localStorage.getItem('ctttLuat')) || {}; [0, 1].forEach(i => { if (r.hp && HP_STEPS.includes(r.hp[i])) RULES.hp[i] = r.hp[i]; }); if (SEC_STEPS.includes(r.sec)) RULES.sec = r.sec; if (r.may) RULES.may = 1; } catch (e) { }
const saveRules = () => { try { localStorage.setItem('ctttLuat', JSON.stringify(RULES)); } catch (e) { } };
const nextStep = (list, v, d) => list[Math.max(0, Math.min(list.length - 1, list.indexOf(v) + d))];
const RULE_ROWS = [
  ['Máu P1', d => { RULES.hp[0] = nextStep(HP_STEPS, RULES.hp[0], d); }, () => RULES.hp[0] + '%'],
  ['Máu P2', d => { RULES.hp[1] = nextStep(HP_STEPS, RULES.hp[1], d); }, () => RULES.hp[1] + '%'],
  ['Thời gian', d => { RULES.sec = nextStep(SEC_STEPS, RULES.sec, d); }, () => RULES.sec ? RULES.sec + ' giây' : 'Không giới hạn']
];
const fullClock = () => (RULES.sec || 1e6) * 60;
/* khựng hình khi trúng đòn, một luật cho mọi người: đòn thường tối đa 4 khung (đấm dồn dập thì 2), đòn hất hay quật ngã 7, đòn hạ gục 10. Trước đây tính theo sát thương nên chuỗi J đứng hình tới 40% thời gian */
let beat = 0, lastStop = -99, over = 0, stopT = 0, clock = fullClock(), wins = [0, 0], ended = '', mode = 'cpu', p1 = 'khuong', p2 = 'nhut', slowMo = false, stats = null;

const WALL = 12; // hai võ sinh đi được tới cách mép màn hình bấy nhiêu px, tức xa nhau tối đa 800 - 2 × WALL

/* ---------- phần gắn thêm vào cuối code của mỗi nhân vật ---------- */
const LAP = 120; // mọi chiêu đều hồi chừng này khung (2 giây) kể từ lúc chiêu đó xong, không nhân vật nào được miễn; đổi sang chiêu khác thì chờ 0,75 giây
const DAY = 19; // đứng dậy sau khi ngã: bất tử đủ 18 khung (0,3 giây), khung đầu trừ ngay lúc đứng dậy, dùng chung đồng hồ brk với phá combo
const GLUE = `
;const IDNV = '$ID';
;hurt = (a, spec, tag, otg) => REF(SIDE, a, spec, tag, otg);
buttons = () => {}; panel = () => {};
hud = () => HUD();
stepPower = () => { if (me.hurtT) me.hurtT--; if (me.slide) { me.x = clamp(me.x + me.slide, ${WALL}, W - ${WALL}); me.slide *= .8; if (Math.abs(me.slide) < .4) me.slide = 0; else if (T % 3 === 0) dust(me.x, GY, 2, -Math.sign(me.slide), 5); } if (cam.t > 0) cam.t--; };
{ const go0 = go; go = n => { const G = me.goX = me.goX || {}; G[n] = G.cuoi = datX(me); me.goId = (me.goId || 0) + 1; (me.goN = me.goN || {})[n] = me.goId; go0(n); }; BOPHIM.AOE = AOE; BOPHIM.id = IDNV; BOPHIM.choDung = () => datX(me); BOPHIM.thuLi = thuLi; } // nhớ chỗ đứng lúc ra chiêu, xem tamNgam()
{ const goi0 = BOPHIM.goi; BOPHIM.goi = f => { const n = BOPHIM.chieu(), q = goi0(f), o = me ? tamXa(me, n, ult || cut) : null, r = XA + (coNgam({ id: '$ID', me: () => me }, n) ? 60 : 0) /* chiêu tự ngắm: đủ chỗ cho cột sét, vụ nổ đứng ngay mép tầm */; if (o !== null) q.mep = () => ult || cut ? null : [Math.min(o - CAM - r, me.x - FRAME - AOE), Math.max(o - CAM + r, me.x - FRAME + AOE)]; return q; }; } // hiệu ứng của mọi đòn tan ở mép tầm, xem VIEW.draw
const LOADED = IMG.addEventListener ? new Promise(ok => IMG.addEventListener('load', ok)) : 0; // chạy sau trình nghe của rig, nên lúc này các mảnh ảnh đã cắt xong
return {
  ready: () => Promise.all([IMG.decode(), LOADED]).then(() => stage()),
  me: () => me, seHai: () => typeof seHai === 'function' && seHai(), nuoc: () => me.form === 2 && typeof HINH !== 'undefined' && !!HINH, dang: () => me.form === 2 && (typeof isAdam === 'function' && isAdam() || typeof HINH !== 'undefined' && HINH) ? 3 : me.form, hinh: v => { if (typeof datHinh === 'function') datHinh(v); }, cut: () => cut, ult: () => ult, fx: () => fx, clearFx: () => { fx = []; },
  get dark() { return dark; }, get flash() { return flash; }, get shake() { return shake; }, set shake(v) { shake = v; }, cam: () => cam,
  hooks: typeof HOOKS !== 'undefined' ? HOOKS : null,
  hdHead: typeof hdHead === 'function' ? hdHead : null, // đầu nét cao, xem hdHeads()
  codexHud: (c, x, y, r) => { if (me.form === 3 && typeof codexHud3 === 'function') codexHud3(c, x, y, r, me); }, // thanh Codex của Thác dạng 3
  get combo() { return combo; }, set combo(v) { combo = v; comboT = 90; },
  off, octx, key, FREE, audioOn: typeof audioOn === 'function' ? audioOn : null, jump() { const air = me.alt > 0; if (cut || over || ult || me.khung > 0 && !air || !(FREE.includes(me.an) || air && me.an === 'jump') || air && me.dj) return; me.dj = air; me.vy = Math.min(FLIGHT.jump, Math.sqrt(.84 * Math.max(1, FLIGHT.top + 6 - me.alt - (me.san || 0)))); if (!air) { me.ad = 0; return go('jump'); } me.play('jump'); const px = me.x, py = GY - me.alt;
    add(30, t => { const k = 1 - (1 - t / 30) ** 2, r = 9 * (1 - t / 30) + 1;
      for (let i = -3; i <= 3; i++) { const x = px + i * (10 + 26 * k), y = py + (58 - Math.abs(i) * 14) * k; disc(x, y, Math.round(r + 2), '#7fb8e8'); disc(x, y - 2, Math.round(r), '#f2fbff'); }
      ring(px, py, 16 + 84 * k, Math.max(1, 7 - t / 4), '#eaf7ff'); ring(px, py, 8 + 52 * k, Math.max(1, 5 - t / 6), '#7fb8e8'); }); }, route, say, impact, punch, sparks, num, add, ring,
  summon(x, face, foe) { reset(2); me.x = x; me.face = face; me.en = 300; dm = foe; fx = []; }, cast(n) { me.landed = 0; me.pose = { ...me.pose, x: 0 }; go(n); }, tickFx, // người hỗ trợ: luôn ở dạng 2
  chieu: () => BOPHIM.chieu(),
  act(n) { // hồi 0,75s sau mỗi chiêu; đánh thường, lướt, biến hình không tính
    if (n !== 'tf' && n !== 'cap' && (me.khung > 0 || biDo())) return; // đòn vừa rồi bị đỡ: đứng khựng tới hết đòn, không nối J, không nối chiêu, không lướt
    if (n === 'dash' && BOPHIM.vatL()) return; // J rồi L sát nhau: đòn vật
    if (n !== 'vat' && BOPHIM.som && BOPHIM.som(n)) return; // bấm sớm: nhớ lại, tới nhịp thì tự ra
    const sk = ['u', 'wu', 'su', 'i', 'wi', 'si', 'vi', 'ku', 'ki', 'goi'].includes(n) || n === me.set().phu, was = me.an;
    if (n === 'dash' && me.alt > 0 && me.an === 'jump' && !me.ad && !cut && !over && !ult && DASH[me.form - 1]) { me.ad = 1; const d = (key.D ? 1 : 0) - (key.A ? 1 : 0); if (d) me.face = d; return go('dash'); } // lướt trên không, mỗi lần rời đất một lần
    if (sk && ((me.inSk || me.skCd > 0) && !(BOPHIM.noi && BOPHIM.noi(n)) || me.khoaT > 0)) return; // noi: nối sang chiêu KHÁC trong combo thì khỏi chờ 0,75 giây, còn 2 giây của từng chiêu (LAP) vẫn tính; // khoaT: đang trong Nhật Thực của Apollo, khoá chiêu
    const r = typeof doiChieu === 'function' ? doiChieu(n) : n; me.hoi = me.hoi || {}; // doiChieu: Hồ Bố đổi chiêu khi xích đang móc
    if (sk && me.hoi[r] > 0 && !(me.bkx || n === 'i' && me.phase > 0)) { me.hoiBao = 30; me.hoiN = me.hoi[r]; return; } // bkx, phase: bấm tiếp để kết thúc chiêu đang mở, không phải ra chiêu mới
    const ti = me.t; act(n); if (me.nguocT > 0 && (me.an !== was || me.t < ti) && !FREE.includes(me.an)) me.face = -me.face; // nguocT: đang chói mắt, ra đòn lệch hướng
    if (sk && me.an !== was && !FREE.includes(me.an)) { for (const k of me.vua || []) me.hoi[k] = ${LAP}; me.inSk = 1; me.vua = [r, me.an]; }
  },
  nut(k, K) { BOPHIM.nut(k, K, n => this.act(n), () => this.jump()); }, // phím J U I K, xem shared/bo-phim.js
  skillTimer() {
    if (me.an === 'down') me.nga = 1; else if (me.nga) { me.nga = 0; if (me.hp > 0 && !['hit', 'launch', 'stun', 'lose'].includes(me.an)) me.brk = Math.max(me.brk || 0, ${DAY}); } // ngã xong đứng dậy: bất tử một lát, không bị đè đánh tiếp
    for (const k in me.hoi) if (me.hoi[k] > 0) me.hoi[k]--; if (me.hoiBao > 0) me.hoiBao--;
    if (me.inSk && (FREE.includes(me.an) || /^(j\d|sj|dn|kj|jump|dash|hit|launch|down|win|lose)$/.test(me.an))) { me.inSk = 0; me.skCd = 45; for (const k of me.vua || []) me.hoi[k] = ${LAP}; me.vua = null; }
    else if (me.skCd > 0) me.skCd--;
  },
  sets: () => me.set(), setOver: v => { over = v; }, setStop: v => { stop = v; },
  spawn(x, face, foe) { // hiệp nào cũng làm lại từ đầu: dạng 1, máu, năng lượng, mọi thanh riêng như lúc mới vào trận
    reset(1); this.unwin(); me.x = x; me.face = face; me.pose = { ...me.pose, x: 0 }; dm = foe; fx = []; },
  gain(tag) { if (me.form === 1) GAIN(me, tag); },
  freeze() { if (ult) return (ult.k3 ? ult3Step : ultStep)(); if (cut) { T++; (cut.k3 ? cut3Step : cutStep)(); me.step(); tickFx(); } },
  huyCanh() { // ulti bị parry: tắt cảnh phim, trả sân đấu về như cũ. Dọn đúng những gì ultStep của từng người dọn ở khung cuối
    ult = null; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = ''; punch(0, 1, 400, 225);
    if (IDNV === 'khoi') me.oc = 0; if (IDNV === 'khoax') me.sp = null; if (IDNV === 'nhiem') me.da = 0; if (IDNV === 'nguyen') me.drv = KICK = IMP = null;
    me.alt = me.vy = me.slide = 0; me.pose = { ...me.pose, x: 0, y: 0, rot: 0, al: 1 }; me.x = clamp(me.x, 70, W - 70); me.play('idle');
  },
  idleTimers() { if (dark) dark--; if (flash) flash--; if (shake) shake--; if (comboT && !--comboT) combo = 0; if (sayT && !--sayT) say(''); if (me.an === 'idle' && !cut) $('name').textContent = ''; },
  frame(dx, guard, look) {
    T++; stepPower(); const air = me.alt > 0; if (me.khung > 0 && FREE.includes(me.an)) { dx = 0; guard = false; } // chiêu đã hết mà còn phần khựng vì bị đỡ
    if (!air) { me.dj = me.ad = 0; if (me.an !== 'ku' && me.an !== 'ki') me.nku = me.nki = 0; }
    else if (me.vy && FREE.includes(me.an)) { me.play('jump'); me.i = 0; me.ft = 1e3; } // còn trên cao mà hết đòn thì về dáng bay, không chạy bộ giữa trời
    BOPHIM.nhip(); { const n = BOPHIM.lay && BOPHIM.lay(); if (n) this.act(n); } if (guard && !air && BOPHIM.ngatThu()) { me.x = clamp(me.x + (me.pose.x || 0) * SPRK * me.face, ${WALL}, W - ${WALL}); me.pose = { ...me.pose, x: 0 }; me.play('idle'); } // đang thu đòn thường mà giữ S: thủ luôn
    const want = n => { if (me.an !== n) me.play(n); };
    if (FREE.includes(me.an)) { if (guard) { me.face = look; want('guard'); } else if (dx) { me.face = dx; me.x = clamp(me.x + dx * SPEED[me.form - 1], ${WALL}, W - ${WALL}); want('run'); } else { me.face = look; want('idle'); } }
    else if ((me.an === 'jump' || me.an === 'kj') && dx) me.x = clamp(me.x + dx * (me.an === 'jump' ? FLIGHT.speed : 3), ${WALL}, W - ${WALL});
    if (air && me.an === 'jump') {
      me.face = look; const top = (me.form === 3 ? FLIGHT.top - 55 : FLIGHT.top) - (me.san || 0);
      if (me.alt > top && me.vy > 0) me.vy *= .5; // trần nhảy: luôn còn thấy đầu
      if (me.i === 1 && me.ft > 12 && (me.alt > 46 || me.vy > 0)) me.ft = 12; // giữ dáng bay tới khi sắp chạm đất
    }
    hutJ(); if (me.khung > 0) khungThem(); if (buf && biDo()) buf = null; // chuỗi J dừng ở cú bị đỡ
    if (buf && !(me.khung > 0) && (me.landed || !BOPHIM.thuongJ(me.an) ? me.i === (me.set()[me.an].c || 2) : me.hutId === me.goId) && me.ft > 1) { if (me.set()[buf]) go(buf); else buf = null; } // bị đổi dạng từ ngoài (Thu Hồi) thì đòn đặt trước có thể không còn
    if (me.an === 'dash' && me.i === 1) me.x = clamp(me.x + me.face * DASH[me.form - 1], ${WALL}, W - ${WALL});
    if (me.an === 'dash' && air) me.vy = .5;
    if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; }
    me.step(); this.skillTimer(); tickFx(); this.idleTimers();
  },
  stillFx() { for (const f of fx) if (!f.tick || f.vis) f.t++; fx = fx.filter(f => f.t < f.life); }, // khựng hình lúc trúng đòn: người đứng lại, hiệu ứng chỉ để nhìn vẫn chạy tiếp cho mượt
  settleStep() { T++; stepPower(); if (me.vy || me.alt > 0) { me.alt += me.vy; me.vy -= .42; if (me.alt <= 0) me.alt = me.vy = 0; } me.step(); tickFx(); this.idleTimers(); },
  helper() { HELPER(); },
  intro: typeof INTRO !== 'undefined' ? INTRO : null, // cảnh vào sân riêng: { step(t), draw(t) } ở cuối viewer.js
  introStep(t, line) {
    if (!this.intro) { // cảnh vào sân chung: nhảy từ trên cao xuống, chạm đất, tạo dáng rồi về thế thủ
      if (t === 1) { me.alt = 300; me.vy = -2; me.play('jump'); }
      const air = me.alt > 0; this.settleStep();
      if (air && !me.alt) { me.play('idle'); shake = 10; dust(me.x, GY, 16, 0, 9); crack(me.x, 0); }
      if (t === 46) me.play('win');
      if (t === 64) say(line, 70);
      if (t === 140) me.play('idle');
      return;
    }
    T++; stepPower(); this.intro.step(t); tickFx(); this.idleTimers();
  },
  introDraw(t) { if (!this.intro) return this.body(); g = main; me.hd = null; this.intro.draw(t); },
  /* cảnh chiến thắng của từng người, từng dạng: VICTORY trong thang.js của nhân vật. Người thắng luôn đứng giữa sân, quay sang phải.
   * k: [[khung, dáng], ...] thay cho dáng thắng gốc; step(t), back(t) vẽ sau lưng, draw(t) vẽ trước mặt; zoom: độ phóng của máy quay */
  winStep(t) {
    const V = VICTORY[me.form];
    if (t === 1) {
      this.unwin(); fx = []; dark = flash = shake = combo = 0; say(''); me.x = 400; me.face = 1; me.alt = me.vy = me.slide = me.hurtT = me.stun3 = 0; me.en = 0; me.pose = { ...me.pose, x: 0, y: 0, rot: 0, al: 1 };
      if (V.k) { const set = me.set(); winOld = [set, set.win]; set.win = { n: 'Thắng', f: q => vkey(V.k, q) }; }
      me.play('win');
    }
    T++; stepPower(); me.step(); if (V.k) me.pose = { ...vbase(), ...vkey(V.k, t) }; if (V.step) V.step(t); tickFx(); this.idleTimers();
  },
  winZoom: () => VICTORY[me.form].zoom || 1.6,
  winDraw(t) { const V = VICTORY[me.form], part = fn => { g = main; if (!fn) return; g.save(); fn.call(V, t); g.restore(); }; part(V.back); this.under(); this.body(); part(V.draw); this.over(); },
  unwin() { if (winOld) { winOld[0].win = winOld[1]; winOld = null; } }, // trả lại dáng thắng gốc: thắng hiệp và cảnh vào sân còn dùng
  under() { for (const f of fx) if (f.under) VIEW.draw(f, () => f.draw(f.t)); },
  body() { g = main; if (CUTBACK) CUTBACK(); if (!cut && me.form === 1 && route()) readyAura(); if (!cut) ghosts(me); me.draw(me.nhuomT > 0 ? me.nhuom : undefined); EXTRA(); BOPHIM.veThu(AURA[0]); },
  over() { g = main; if (cut) (cut.k3 ? cut3Draw : cutDraw)(); for (const f of fx) if (!f.under) VIEW.draw(f, () => f.draw(f.t)); },
  ultDraw() { (ult.k3 ? ult3Draw : ultDraw)(); },
  post() { if (typeof POST === 'function') POST(); } // vẽ sau cùng, đè cả khung hình: khung va chạm, rung theo hướng chém (Nguyên Nguyễn)
};
function biDo() { return me.biDo === me.goId && !FREE.includes(me.an) && me.an !== 'jump' && !me.bkx; }
function hutJ() { // đòn thường đánh vào khoảng không: tới khung cuối mà vẫn chưa trúng ai thì đứng hở thêm BOPHIM.J_HUT khung; đạn của đòn đó tới nơi trong lúc ấy thì thôi
  const q = me.set()[me.an]; if (me.hutJ && me.landed) { me.khung = 0; me.hutJ = 0; }
  if (!q || !q.k || me.landed || !BOPHIM.thuongJ(me.an) || biDo() || me.hutId === me.goId || me.i !== q.k.length - 1 || me.ft < 2 || me.alt > 0) return;
  me.hutId = me.goId; me.hutJ = 1; me.khung = Math.max(me.khung || 0, BOPHIM.J_HUT);
}
function khungThem() { // đòn bị đỡ: đứng lại ở khung cuối thêm me.khung khung (đặt trong referee) rồi mới thu xong
  const q = me.set()[me.an]; if (FREE.includes(me.an)) me.khung--; else if (/^(hit|launch|down|stun|lose|win)$/.test(me.an)) me.khung = 0;
  else if (q && q.k && !q.next && me.i === q.k.length - 1 && me.ft > 1 && !(me.alt > 0)) { me.khung--; me.ft--; }
}
var winOld; // var: hàm return ở trên đã chạy trước dòng này
function vbase() { return me.base ? me.base() : { ...IDLE }; }
function vq(t, a, b) { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); } // 0 tới 1 từ khung a tới khung b, vào ra êm
function vkey(K, t) { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1], B = vbase(); return mix({ ...B, ...p }, { ...B, ...q }, vq(t, a, b)); }
function readyAura() { // đủ điều kiện biến hình: lửa khí bốc lên từ chân, vẽ sau lưng nhân vật
  if ((me.pose.al ?? 1) < .3) return; // người đang ẩn (dịch chuyển, hoá tàn ảnh) thì lửa cũng ẩn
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
function tickFx() { for (const f of [...fx]) VIEW.at(f, () => { f.t++; if (f.tick) f.tick(f.t); }); fx = fx.filter(f => f.t < f.life); }`;

/* ---------- sân rộng ----------
 * Mỗi nhân vật vẫn tính và vẽ trong khung 800 px quen thuộc (tầm chiêu, tường WALL..800 - WALL). Khung đó trôi trên một sân dài:
 *   CAM   khung đang lệch bao nhiêu px so với giữa sân (-ROOM..ROOM). Camera trôi d thì mọi vị trí trong khung lùi d.
 *   f.ox  CAM lúc hiệu ứng ra đời. Đạn, vết nứt, khói tính theo khung lúc đó, nên khi chạy và khi vẽ thì tạm dời hai võ sinh sang khung của nó. */
const FLIGHT = { jump: 9.3, speed: 5, top: 268 }; // nhảy hai lần: giống nhau cho mọi nhân vật
let CAM = 0, CAMY = 0, FRAME = 0; const ROOM = SAN.ROOM;
/* địa hình: mặt đất cao thấp theo SAN.dat. Chỉ đổi chỗ vẽ, me.alt và tầm đòn vẫn tính từ mặt đất nên cân bằng không đổi. CAMH: máy quay nâng theo độ cao giữa hai người, nên hai bên chỉ lệch nhau phần chênh. */
let CAMH = 0, flat = false; const datAt = x => SAN.dat(MAPS[mapIdx].id, CAM + x - 400), lift = x => flat ? 0 : Math.round(CAMH) - Math.round(datAt(x)), datMid = () => (datAt(SIDES[0].me().x) + datAt(SIDES[1].me().x)) / 2;
/* ---------- bục đứng được ----------
 * m.san: độ cao mặt bục dưới chân (0 là mặt đất). m.alt luôn đo từ mặt đó, nên với mọi chiêu thì đứng trên bục vẫn là đứng đất.
 * Hai người ở hai mặt khác nhau: lúc một bên chạy, tam() tạm đổi độ cao của mọi người sang mặt của bên đó. f.oh: mặt sàn lúc hiệu ứng ra đời, như f.ox theo chiều ngang. */
let NEN = 0, CHUNHAN = null; const chan = m => lift(m.x) - (flat ? 0 : m.san || 0), cao = m => m.alt + (m.goc ?? m.san ?? 0);
function tam(h, run) {
  const M = ALL().map(q => q.me()), goc = M.map(m => m.goc), cu = M.map(m => m.goc ?? m.san ?? 0), nen = NEN; NEN = h;
  if (cu.every(c => c === h)) try { return run(); } finally { NEN = nen; }
  const own = M.map(m => m.alt || 0), at = M.map((m, i) => { m.goc = h; return m.alt = own[i] + cu[i] - h; });
  try { return run(); } finally { NEN = nen; M.forEach((m, i) => { m.goc = goc[i]; const a = m.alt; m.alt = a === at[i] || a === 0 && at[i] < 0 ? own[i] : a === 0 ? 0 : cu[i] === h ? a : Math.max(0, a + h - cu[i]); }); } // chiêu đặt địch về 0 là đặt xuống mặt sàn của địch, trừ khi chỉ là chặn số âm vì địch ở thấp hơn
}
const cua = (s, run) => { const c = CHUNHAN; CHUNHAN = s; try { return tam(s.me().san || 0, run); } finally { CHUNHAN = c; } };
function dapSan(s) { // bước hụt mép bục thì rơi; đang rơi qua mặt bục thì từ đó tính độ cao theo mặt bục
  const m = s.me(), h = m.san || 0, y = h + m.alt, X = CAM + m.x - 400, yc = Math.max(y, m.yCu ?? y), roi = m.vy < 0 || HURTING.includes(m.an) && y < yc; let n = 0; m.yCu = y;
  for (const [x, w, H] of SAN.WIDE[MAPS[mapIdx].id].buc) if (Math.abs(X - x) <= w + 8 && (H === h || roi && yc >= H)) n = Math.max(n, H);
  if (n === h) return; const dung = !(m.alt > 0); m.san = n; m.alt = Math.max(0, y - n);
  if (!m.alt) m.vy = 0; else if (dung && !m.vy) m.vy = -1;
}
const onSan = (s, f) => { const m = s.me(); if (flat || !m.san) return onDat(m.x, () => cua(s, f)); ctx.save(); ctx.translate(0, chan(m)); ctx.fillRect = wideFill; try { cua(s, f); } finally { delete ctx.fillRect; ctx.restore(); } };
const onDat = (x, f) => { const y = lift(x); if (!y) return f(); ctx.save(); ctx.translate(0, y); ctx.fillRect = wideFill; try { f(); } finally { delete ctx.fillRect; ctx.restore(); } };
const EDGE = [WALL, 800 - WALL], inWall = x => Math.max(WALL, Math.min(800 - WALL, x));
const wideFill = function (x, y, w, h) { // hiệu ứng phủ kín màn: nới ra để không hở mép khi khung lệch
  if (x <= 0 && x + w >= 800) { if (h >= 450 && VIEW.dang) VIEW.dang.rong = 1; x -= 1200; w += 2400; if (y <= 0 && y + h >= 450) { y -= 200; h += 400; } } CanvasRenderingContext2D.prototype.fillRect.call(this, x, y, w, h); };
const VIEW = {
  at(f, chay) {
    if (f.oh === undefined) f.oh = NEN; const run = () => tam(f.oh, chay);
    if (f.ox === undefined) f.ox = CAM - FRAME; const s = CAM - FRAME - f.ox;
    if (!s) { run(); if (FRAME) VIEW.tag(f.ox); return; }
    VIEW.tag(CAM - FRAME); // hiệu ứng vừa sinh ở khung hiện tại phải nhận đúng khung này, đừng để hiệu ứng cũ gán khung cũ cho nó
    const M = ALL().map(q => q.me()), at = M.map(m => m.x += s); FRAME += s;
    try { run(); } finally {
      VIEW.tag(f.ox); FRAME -= s;
      M.forEach((m, i) => { const x = m.x; m.x = x === at[i] || (at[i] < WALL || at[i] > 800 - WALL) && EDGE.includes(x) ? at[i] - s : inWall(x - s); }); // kẹp vào mép khung cũ không phải là bị đẩy
    }
  },
  draw(f, chay) {
    const w = f.mep && !f.rong && f.mep(); if (!w) return VIEW.ve(f, chay); // rong: nền tối phủ kín màn, tên chiêu
    ctx.save(); ctx.beginPath(); ctx.rect(w[0], -400, w[1] - w[0], 1300); ctx.clip(); VIEW.dang = f; try { VIEW.ve(f, chay); } finally { VIEW.dang = null; ctx.restore(); }
    if (f.rong) { ctx.save(); ctx.beginPath(); ctx.rect(-1200, -400, 3200, 1300); ctx.rect(w[0], -400, w[1] - w[0], 1300); ctx.clip('evenodd'); try { VIEW.ve(f, chay); } finally { ctx.restore(); } } // vừa biết là nền phủ kín: vẽ nốt phần ngoài
  },
  ve(f, chay) {
    const dy = flat ? 0 : NEN - (f.oh ?? NEN), run = () => { if (!dy) return chay(); ctx.save(); ctx.translate(0, dy); try { tam(f.oh, chay); } finally { ctx.restore(); } };
    const s = CAM - (f.ox ?? CAM), own = ctx.fillRect === wideFill, off = () => { if (!own) delete ctx.fillRect; }; ctx.fillRect = wideFill;
    if (!s) { run(); off(); return; }
    const M = ALL().map(q => q.me()), keep = M.map(m => m.x); M.forEach(m => { m.x += s; });
    ctx.save(); ctx.translate(-s, 0); try { run(); } finally { ctx.restore(); off(); M.forEach((m, i) => { m.x = keep[i]; }); }
  },
  tag(ox) { for (const q of ALL()) for (const f of q.fx()) { if (f.ox === undefined) f.ox = ox; if (f.oh === undefined) f.oh = q === CHUNHAN ? NEN : q.me().san || 0; } }
};
function slideView(d) { // camera trôi d px: đổi mọi vị trí đang nhớ trên hai võ sinh sang khung mới
  if (!d) return; VIEW.tag(CAM); CAM += d;
  for (const s of ALL()) {
    const m = s.me(); m.x -= d;
    for (const k of ['cX', 'lx']) if (typeof m[k] === 'number') m[k] -= d;
    for (const L of [m.trail, m.tips]) if (Array.isArray(L)) for (const q of L) q.x -= d;
    if (Array.isArray(m.hist)) for (const q of m.hist) q[0] -= d;
    for (const r of [...(m.ropes || []), m.tie]) if (r && r.p) for (const q of r.p) { q.x -= d; if (q.px !== undefined) q.px -= d; }
    for (const k of ['hand', 'hand2', 'tip']) if (m.pose && m.pose[k] && m.pose[k].x !== undefined) m.pose[k].x -= d;
  }
}
function follow() { // camera theo điểm giữa hai người, có khoảng nghỉ để đứng đánh thì hình không trôi
  const [a, b] = SIDES.map(s => s.me()), off = (a.x + b.x) / 2 - 400, rest = Math.min(a.x, b.x) < 130 || Math.max(a.x, b.x) > 670 ? 0 : 26, go = Math.abs(off) <= rest ? 0 : off - Math.sign(off) * rest, R = ROOM, v = go * .13;
  slideView(Math.max(-R, Math.min(R, CAM + Math.sign(v) * Math.min(15, Math.abs(go) < 1 ? 0 : Math.ceil(Math.abs(v))))) - CAM);
  const hi = Math.max(cao(a), cao(b)), lo = Math.min(cao(a), cao(b)), want = Math.max(0, Math.min(34 + Math.min(20, lo * .3), (hi - 110) * .32)); CAMY += (want - CAMY) * .09; if (CAMY < .3 && !want) CAMY = 0; CAMH += (datMid() - CAMH) * .15;
}

const TRAITS = {
  khuong: `const AURA = ['#8a4be8', '#d9b8ff']; const SPEED = [4, 5.4], DASH = [24, 30], GAIN = gainContext, CUTBACK = null;
    const HELPER = () => { };
    const EXTRA = () => {
      if (me.form === 2) { if (me.an !== 'lose') for (let i = 0; i < 12; i++) { const u = (T * 2 + i * 23) % 130; disc(me.x + me.pose.x * me.face + Math.sin(i * 2.3 + T / 16) * (58 - u * .25), GY + me.pose.y - 12 - u * 1.7, u < 60 ? 4 : u < 100 ? 3 : 1, i % 3 ? '#8a4be8' : '#d9b8ff'); } return; }
      if (me.pose.glow && !cut) bladeGlow(me);
    };
    const HOOKS = { parry: (a, spec) => parryK(me, a, spec), shield: (d, k) => [d, k], atk: () => 1 }; // dạng 1: thủ đúng lúc thì gạt kiếm, chém trả`,
  thac: `const AURA = ['#3fbf8c', '#c8ff8a']; const SPEED = { 0: 3.6, 1: 5.4, get 2() { return me.inq3 > T ? 4.2 : 3; } }, DASH = [18, 26, 22], GAIN = gainAp, CUTBACK = () => cutBack();
    const HELPER = () => { };
    const EXTRA = () => {
      if (me.form === 2 && me.an === 'run') for (let i = -108; i < 92; i += 4) { const u = (i + 108) / 200, h = Math.sin(Math.PI * Math.pow(u, 1.7)) * 24; if (h < 1) continue; g.fillStyle = 'rgba(63,118,133,.8)'; g.fillRect(Math.round(me.x + i * me.face), Math.round(GY + 5 - h), 4, Math.ceil(h)); g.fillStyle = '#d6f1f4'; g.fillRect(Math.round(me.x + i * me.face), Math.round(GY + 5 - h), 4, 2); }
    };
  const HOOKS = { // dạng 3: nối Thế Thủ, Khiên, Cờ, Thánh Chiến của dạng 3 (ult.js) vào trọng tài
    parry: a => me.form === 3 && me.parryT > T && parry3(me, a),
    shield: (dmg, kind) => me.form === 3 ? shield3(me, dmg, kind) : [dmg, kind],
    atk: () => (me.holyT > T ? 1.2 : 1) * (me.doc3 > T ? 1.15 : 1),
    judge: (v, dmg) => me.form === 3 ? judge3(me, v, dmg) : 0 // Ấn Phán Xét, hồi năng lượng của Cuồng Nộ
  };`,
  nhut: `const AURA = ['#8f74e8', '#ffd94a']; const SPEED = [4.2, 5], DASH = [23, 0], GAIN = gainAp, CUTBACK = () => { cutBack(); if (!cut) { linkDraw(me); auraBack(me); } };\n    const FRONT = () => { if (!cut) orbit(me, true); };
    const HELPER = () => { if (me.cd) me.cd--; if (me.link) { doatKhi(me); me.link--; } };
    const EXTRA = () => { FRONT(); };`
};

TRAITS.long = `const AURA = ['#c8342b', '#161020']; const SPEED = [3.6, 5.2], DASH = [18, 0], GAIN = gainAp, CUTBACK = null;
  const HELPER = () => { if (me.cd) me.cd--; if (me.phase) me.phase--; };
  const EXTRA = () => { };`;

TRAITS.rage = `const AURA = ['#7be86a', '#ff5a2a']; const SPEED = { 0: 4.1, get 1() { return 3.9 + .1 * (me.gate || 0); } }, DASH = [20, 24], GAIN = gainAp, CUTBACK = () => { cutBack(); if (!cut) auraBack(me); };
  const HELPER = () => { };
  const EXTRA = () => steamFace(me);
  const HOOKS = { parry: (a, spec) => parry2(me, a, spec), shield: (d, k) => [d, k], atk: () => 1 }; // dạng 2: bấm W+J đúng lúc thì lách đòn thường, Đổi Vai Trò phản 120%`;

TRAITS.tuan = `const AURA = ['#5ab4ff', '#ffffff']; const SPEED = [4.2, 4.4], DASH = [22, 28], GAIN = gainAp, CUTBACK = () => { cutBack(); auraBack(me); };
  const HELPER = () => { if (me.form === 1) gainAp(me); }; // thanh phụ dạng 1 báo tiến độ tới 3 vạch biến hình
  const EXTRA = () => { if (!cut) handWisps(me); };`;

TRAITS.apollo = `const AURA = ['#ff9a2a', '#fff0a0']; const SPEED = [4.2, 4.8], DASH = [23, 29], GAIN = gainAp, CUTBACK = () => { cutBack(); if (!cut) auraBack(me); };
  const HELPER = () => { pulse(me); gainAp(me); if (me.away) { me.awN = (me.awN || 0) + 1; if (me.awN > 110) me.away = 0; } else me.awN = 0; }; // cầu, giáo lỡ mất hiệu ứng thì tự về tay
  const EXTRA = () => { if (!cut) handWisps(me); };
  const HOOKS = { parry: (a, spec, u) => chanDon(me, a, spec, u), shield: (d, k) => { soak(me, d); cuoiDoi(me); return [d, k]; }, atk: () => 1, judge: () => { gotHit(me); return 0; }, blocked: () => gotHit(me), skip: chill }; // nhật thực đỡ đòn; bị đánh đầy thanh Giận; trúng hay đỡ đều tích nấc`;

TRAITS.aa = `const AURA = ['#ffb52e', '#b98cff']; const SPEED = [4.2, 5.6], DASH = [23, 31], GAIN = () => { }, CUTBACK = () => { cutBack(); if (!cut) auraBack(me); };
  const HELPER = () => { gainAp(me); if (me.hut > 0 && T % 24 === 0) { const h = Math.round(me.hut), X = me.x; me.hut = 0; if (h > 0) add(34, t => { g.globalAlpha = 1 - t / 40; for (const [o, c] of [[1, '#0a0b0e'], [0, '#7dff8a']]) { g.fillStyle = c; g.fillRect(X - 26 - o, GY - me.alt - 146 - t * .6 - o + 3, 8 + 2 * o, 2 + 2 * o); g.fillRect(X - 23 - o, GY - me.alt - 146 - t * .6 - o, 2 + 2 * o, 8 + 2 * o); } num(h, X, GY - me.alt - 148 - t * .6, 2); g.globalAlpha = 1; }); } }; // máu hút được ở dạng 2
  const EXTRA = () => { };
  const HOOKS = { parry: () => false, shield: (d, k) => [d, k], atk: () => 1, judge: (v, d) => { trungNo(me, d); return 0; }, pha: () => me.form === 1 }; // trúng đòn: tích nộ, hút máu. pha: phím O phá chiêu bất cứ lúc nào`;
TRAITS.khoa = `const AURA = ['#b14cff', '#38e8ff']; const SPEED = [3.6, 5.4], DASH = [22, 33], GAIN = gainAp, CUTBACK = () => { cutBack(); auraBack(me); };
  const HELPER = () => { if (me.form === 1) gainAp(me); }; // thanh phụ dạng 1 báo tiến độ tới 3 vạch biến hình
  const EXTRA = () => { if (!cut) handWisps(me); };`;
TRAITS.khoax = `const AURA = ['#39e08a', '#ff9ad5']; const SPEED = [3.7, 4.8], DASH = [22, 30], GAIN = gainAp, CUTBACK = () => { cutBack(); auraBack(me); };
  const HELPER = () => { if (me.form === 1) gainAp(me); }; // thanh phụ dạng 1 báo tiến độ tới 3 vạch biến hình
  const EXTRA = () => { if (!cut) handWisps(me); };`;
TRAITS.khoi = `const AURA = ['#3fb8ff', '#ffe08a']; const SPEED = [3.6, 4.6], DASH = [22, 26], GAIN = gainAp, CUTBACK = () => { cutBack(); if (!cut) auraBack(me); };
  const HELPER = () => { };
  const EXTRA = () => { if (cut || !me.oc) return; const x = me.x + (me.pose.x || 0) * SPRK * me.face, y = GY - me.alt - 168; // nấc Overcharge: 3 tia sét nhỏ trên đầu
    for (let i = 0; i < me.oc; i++) { const px = x + (i - 1) * 14; if (me.oc >= 3 && T % 8 < 4) bolt(px, y - 8, px + 2, y + 6, 2, '#ffffff', 3, 3); else bolt(px - 2, y - 7, px + 2, y + 6, 2, '#8fe0ff', 3, 3); } };`;

TRAITS.nhiem = `const AURA = ['#d8481e', '#ffb04a']; const SPEED = RUNS, DASH = SLIPS, GAIN = gainAp, CUTBACK = () => auraBack(me); // tốc độ theo Đà Tốc, HOOKS (né, tàn ảnh, làm chậm): nhiem/lua.js
  const HELPER = () => pulse(me);
  const EXTRA = () => extras(me);`;

TRAITS.nguyen = `const AURA = { get 0() { return wat(me).a; }, get 1() { return wat(me).w; } }; const SPEED = { 0: 4, get 1() { return 4.7 * (1 + rage(me) * .4); } }, DASH = { 0: 24, get 1() { return 28 * (1 + rage(me) * .35); } }, GAIN = gainAp, CUTBACK = () => { cutBack(); if (!cut) auraBack(me); };
  const HELPER = () => { if (me.form === 1) gainAp(me); }; // luật bất tử, chém đạn, giáp: HOOKS ở power.js
  const EXTRA = () => { if (!cut) auraFront(me); };`;

// lớp chuyển động chung (shared/motion.js): quán tính, nhún gối, cử chỉ; chỉ đổi lúc vẽ
const MOTION_GLUE = "\n;if (window.MOTION) MOTION.install(Actor, '$ID', { crouch: typeof CROUCH !== 'undefined' ? CROUCH : typeof LOW !== 'undefined' ? LOW : null, busy: () => !!(cut || ult), base: a => a.base ? a.base() : { ...IDLE }, speed: a => SPEED[a.form - 1] });";
const FROM_FILE = location.protocol === 'file:'; // mở trực tiếp: đọc từ bundle.js (tạo bằng build.py)
async function readSource(path) {
  if (FROM_FILE) { if (!window.BUNDLE) throw new Error('Thiếu bundle.js, chạy: python build.py'); return window.BUNDLE[path]; }
  const r = await fetch(path + (window.VER ? '?v=' + window.VER : ''), { cache: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'no-cache' : 'default' }); if (!r.ok) throw new Error('Không đọc được ' + path); return r.text();
}
/* chờ một hình giải mã xong. Trình duyệt thỉnh thoảng báo hỏng giả khi máy đang bận, nên thử lại vài lần */
async function giaiMa(i) { for (let n = 0; ; n++) try { return await HTMLImageElement.prototype.decode.call(i); } catch (e) { if (i.complete && i.naturalWidth) return; if (n > 4) throw new Error('Hình nhân vật không nạp được'); await new Promise(r => setTimeout(r, 120 * (n + 1))); } }
/* Safari thỉnh thoảng báo hình đã xong mà vẽ ra vẫn rỗng. Nhân vật nào cắt mảnh đúng lúc đó thì tàng hình cả trận (DKDZ, Nhiệm, Thác Lác, KhoaX).
 * Nên hình của nhân vật chỉ được coi là xong khi vẽ thử thấy có điểm ảnh thật; trước lúc đó complete là false và việc chờ 'load' bị giữ lại. */
const THU = document.createElement('canvas'), thuCx = (THU.width = THU.height = 64, THU.getContext('2d', { willReadFrequently: true }));
function coHinh(i, w, h) { thuCx.clearRect(0, 0, 64, 64); thuCx.drawImage(i, 0, 0, w, h, 0, 0, 64, 64); const d = thuCx.getImageData(0, 0, 64, 64).data; for (let k = 3; k < d.length; k += 4) if (d[k] > 8) return true; return false; }
function hinhChac(hinh) {
  return function (...a) {
    const i = new Image(...a), nghe = i.addEventListener.bind(i), cho = []; let san = false, dang = null; hinh.push(i);
    i.nap = () => dang ||= (async () => { await giaiMa(i); for (let n = 0; n < 160 && !coHinh(i, i.naturalWidth, i.naturalHeight); n++) await new Promise(r => setTimeout(r, 50)); san = true; for (const f of cho) f.call(i, { type: 'load', target: i }); })(); // chờ tối đa 8 giây
    i.decode = i.nap; Object.defineProperty(i, 'complete', { get: () => san }); i.addEventListener = (k, f, ...o) => k !== 'load' ? nghe(k, f, ...o) : san ? f.call(i, { type: 'load', target: i }) : cho.push(f); return i;
  };
}
async function loadChar(id, slot) {
  const c = CHARS[id];
  let src = '';
  for (const f of c.files) {
    let t = await readSource(c.dir + f + '.js'); if (f === 'viewer') t = t.slice(0, t.indexOf('IMG.decode().then'));
    src += t + '\n;';
  }
  src = src.replace(/([\w.]*\bx) < -(\d+) \|\| \1 > W \+ \2\b/g, (_, x, n) => `${x} < -${+n + 400} || ${x} > W + ${+n + 400}`); // sân rộng: đạn bay khuất màn một đoạn mới tắt
  src = src.replace(/\b(?:[4-8]0|72), W - (?:[4-8]0|72)\b/g, `${WALL}, W - ${WALL}`) // tường của từng nhân vật (70, 80...) dời ra sát mép màn
    .replace(/([<>]=? W - )7[02]\b/g, `$1${WALL}`).replace(/(\bx <= )72\b/g, `$1${WALL}`).replace(/< 70 \? -1 : 1/g, `< ${WALL} ? -1 : 1`); // chỗ xét đã chạm tường chưa: dội tường, dịch chuyển ra sau lưng
  src = src.replace("IMG.src = 'atlas.png'", `IMG.src = '${FROM_FILE ? window.BUNDLE[c.dir + 'atlas.png'] : c.dir + 'atlas.png'}'`);
  const els = { c: cv, say: el('say' + slot), name: el('name' + slot), dlg: el('dlg' + slot) || document.createElement('div'), psi: el('psi' + slot), btns: document.createElement('div'), ttl: document.createElement('div'), paths: document.createElement('div'), p2: document.createElement('div') };
  const fakeDoc = { getElementById: k => els[k] || document.createElement('div'), createElement: k => document.createElement(k) };
  els.dlg.innerHTML = id === 'thac' ? `<b>Cục áp xê: <i id="psi${slot}">100</i>%</b><span>Vui lòng không ngồi</span>` : '';
  els.psi = el('psi' + slot) || document.createElement('i'); els.dlg.style.display = 'none';
  const ROUTE = id === 'khuong' ? "\n;route = (a = me) => a.form === 1 && a.ctx >= 100 && a.en >= 100 ? { id: 'ctx', cost: 100 } : null;" // Khương: đủ thanh biến hình của 3 AI và 1 vạch
    : id === 'aa' ? "\n;route = (a = me) => a.form === 1 && a.ctx >= NO ? { id: 'ctx', cost: 0 } : null;" // A À: đủ 50 nộ là biến hình, không tốn năng lượng
    : id === 'apollo' ? "\n;route = (a = me) => a.form === 1 && a.ctx >= 100 ? { id: 'ctx', cost: 0 } : null;" // Apollo: thanh Giận đầy vì bị đánh, không tốn năng lượng
    : "\n;route = (a = me) => a.form === 1 && a.en >= 300 ? { id: 'ap', cost: 300 } : null;"; // người khác: đầy 3 vạch năng lượng mới biến hình, tốn cả 3
  const hinh = [], ANH = hinhChac(hinh); // mọi hình nhân vật tạo ra đều được ghi lại, để chờ đủ rồi mới vào trận
  const make = new Function('document', 'addEventListener', 'requestAnimationFrame', 'REF', 'HUD', 'SIDE', 'VIEW', 'Image', src + '\n' + TRAITS[id] + ROUTE + MOTION_GLUE.replace('$ID', id) + GLUE.replaceAll('$ID', id));
  const api = make(fakeDoc, () => { }, () => { }, referee, hud, slot, VIEW, ANH);
  api.id = id; api.label = c.name; api.slot = slot; api.ai = { cool: 30, guard: 0, dx: 0 };
  await Promise.all(hinh.filter(i => i.src).map(i => i.nap())); // không chỉ IMG: thiếu hình phụ thì dạng 2 tàng hình, Lê Khôi mất đầu
  await api.ready();
  return api;
}
function el(id) { return document.getElementById(id); }

/* ---------- đối thủ đại diện ---------- */
/* Không gây được sát thương thì không gây được choáng (quy tắc trong CLAUDE.md).
 * batKha: đang lướt, đang nằm sân, vừa phá combo, vừa đứng dậy, biến hình, tàng hình, Hư Hóa, Bất Khả Xúc. truot: đòn vừa bị né, gạt hoặc khiên nuốt trọn, trong TRUOT khung sau đó
 * chiêu của địch không ép được dáng trúng đòn, tới khi có đòn ăn máu thật. Cảnh ultimate thì vẫn theo kịch bản. */
const TRUOT = 60;
const batKha = s => { const v = s.me(); return dangTra(s) || v.an === 'dash' || v.an === 'down' || v.brk > 0 || !!s.cut() || s.id === 'long' && v.phase > 0 || !!v.bkx || (v.pose.al ?? 1) < .05 && !HURTING.includes(v.an); };
const theoCanh = s => { const A = SIDES[1 - s.slot]; return !A || A.ult() || A.cut() || A.me().an === 'si' && !A.me().set().si.moi; };
/* Tầm ngắm (quy tắc trong CLAUDE.md). Chiêu tự ngắm, xích, kéo, dịch chuyển tới địch chỉ với tới NGAM quanh chỗ mình đứng lúc ra chiêu; địch ở xa hơn thì chiêu nhắm vào mép tầm và trượt.
 * Chiêu diện rộng chỉ trúng trong AOE quanh tâm nổ. Chiêu mới mặc nhiên bị giới hạn; đạn và cú lao bay thẳng (xa thì tới trễ, né được), chiêu tự thân (hồi máu, thủ, gồng) thì khai vào THANG. Đại tuyệt chiêu (si) và cảnh ultimate không tính. */
const NGAM = 2 * 120, AOE = 2 * 80, XA = NGAM + 30 /* 30: nửa thân người */, SATNGUOI = 120; // hai lần chiều cao, hai lần bề ngang một người trên sân
const THANG = { khuong1: 'u ku', khuong2: 'ku', thac1: 'u i wi sj', thac2: 'ku', thac3: 'u ku wi sj', nhut2: 'wu i', long1: 'ku vi', long2: 'u ku', rage1: 'ku u wi', rage2: 'wu i ku wi goi', khoi1: 'u ku', khoi2: 'u ku', tuan1: 'ku',
  khoa1: 'sj i wi ku', khoa2: 'sj wi', khoax1: 'u i wi ku', khoax2: 'u i wi', nhiem1: 'u su ku ki', nhiem2: 'sj ki wi', apollo1: 'u sj ku su', apollo2: 'u wu su i', nguyen1: 'wu i ku su', nguyen2: 'wu ku', aa1: 'wu' };
for (const k in THANG) THANG[k] = new Set(THANG[k].split(' '));
const DON_GAN = /^(j\d|jr|sj|dn|vat|wj|kj|kjl|pc|dash|idle|run|guard|jump|hit|launch|down|stun|win|lose|gq|phan|sr|cs|dodge|chase|yank|swing|shock|si)$/; // đòn thường, đỡ rồi trả đòn, nối dây khi xích đã móc
const coNgam = (A, n) => { const m = A.me(); return !!n && (!DON_GAN.test(n) || n === 'sj' && m.set().phu === 'sj') && !(THANG[A.id + m.form] || new Set).has(n); };
const datX = m => m.x - FRAME + CAM; // chỗ đứng trên sân dài, không đổi khi máy quay trôi
function tamNgam(A, D) { // tâm tầm ngắm của chiêu đang chạy, null là không giới hạn
  if (!A || !A.chieu || A.ult() || A.cut()) return null; const m = A.me(), n = A.chieu(); if (!m || !coNgam(A, n)) return null;
  const q = D.me().dinh; if (q && q.a === A && beat - q.b < 90 && (q.n === n || q.id === m.goId)) return null; // đã dính chiêu này rồi thì kéo, giữ, đánh nốt được
  const o = m.goX && (m.goX[n] ?? m.goX.cuoi); return o === undefined || o === null ? null : o - CAM + FRAME;
}
/* Đòn đánh xa (quy tắc trong CLAUDE.md): đạn, tia, sóng, đồ ném chỉ tồn tại trong XA quanh chỗ đứng lúc ra đòn, kể cả đòn thường. Địch ở ngoài đó thì không trúng, trừ khi chính mình đã lao tới sát người (SATNGUOI). */
function tamXa(m, n, canh) { // tâm của đòn n tính theo sân dài; null là không xét: cảnh ultimate
  return canh || !n || n === 'si' && !m.set().si.moi ? null : m.goX && m.goX[n] !== undefined ? m.goX[n] : datX(m);
}
function quaXa(A, D) { if (!A || !A.chieu) return false; const m = A.me(), n = A.chieu(); if (!m || coNgam(A, n)) return false; const o = tamXa(m, n, A.ult() || A.cut()); return o !== null && Math.abs(datX(D.me()) - o) > XA && Math.abs(D.me().x - (m.that ?? m.x)) > SATNGUOI; } // that: chỗ đứng thật, khi đòn tạm mượn a.x làm điểm nổ
const daDinh = (A, D) => { const q = D.me().dinh; return !!q && q.a === A && beat - q.b < 90; };
const ngoaiTam = (A, D) => { const o = tamNgam(A, D); return o !== null && Math.abs(D.me().x - o) > XA || quaXa(A, D) && !daDinh(A, D); };
function proxy(B, who = () => SIDES[1 - B().slot]) {
  const p = {}, ne = () => !theoCanh(B()) && batKha(B()) || ngoaiTam(who(), B()) || !theoCanh(B()) && biDoBoi(who(), B()), hut = () => ne() || B().me().mienT > 0 || B().me().truot > 0 && !theoCanh(B());
  const NHAC = ['alt', 'vy', 'khoaT', 'nguocT']; // nhấc lên, khoá chiêu, làm chói: đòn hụt thì không tăng được
  for (const k of ['x', 'face', 'form', 'alt', 'vy', 'an', 't', 'i', 'ft', 'pose', 'hp', 'en', 'hurtT', 'heavy', 'slide', 'trail', 'landed', 'parry', 'hand', 'nhuom', 'nhuomT', 'nguocT', 'khoaT', 'giuT'])
    Object.defineProperty(p, k, { get: k !== 'x' ? () => B().me()[k] : () => { const x = B().me().x, o = tamNgam(who(), B()); return o === null ? x : Math.max(o - NGAM, Math.min(o + NGAM, x)); }, set: v => { const m = B().me(); if (k !== 'pose' && (ne() || NHAC.includes(k) && v > (m[k] || 0) && hut()) || (k === 'alt' || k === 'vy') && (doUlti(B()) || v > (m[k] || 0) && cham(who(), B()))) return; m[k] = v; } });
  p.play = n => { const m = B().me(); if (doUlti(B())) { if (m.an !== 'guard') m.play('guard'); return; } if (ne() || HURTING.includes(n) && n !== 'lose' && (hut() || cham(who(), B()))) return; if (B().cut() || over && n !== 'lose' && m.hp <= 0) return; m.play(m.set()[n] ? n : 'hit'); };
  p.set = () => B().me().set();
  Object.defineProperty(p, 'id', { get: () => B().id }); // đối thủ là ai (Nhiệm dạng 2 cần biết để khắc chế)
  Object.defineProperty(p, 'label', { get: () => B().label }); // tên hiển thị, cho cảnh biến hình của Nhiệm
  p.clearFx = () => B().clearFx(); // Quét AI xoá hiệu ứng của đối thủ
  p.step = () => B().settleStep();
  p.draw = function (tint) { // vẽ đối thủ, đồng thời chép sang lớp nháp của hộp đang gọi (cảnh ultimate cần)
    const other = B(), mine = SIDES[1 - other.slot]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); other.me().draw(tint); ctx.restore();
    mine.octx.setTransform(1, 0, 0, 1, 0, 0); mine.octx.clearRect(0, 0, 800, 450); mine.octx.drawImage(other.off, 0, 0);
  };
  p.drawHere = tint => { ctx.save(); B().me().draw(tint); ctx.restore(); }; // vẽ đối thủ theo đúng phép biến đổi đang đặt (máy quay của cảnh ultimate)
  return p;
}

/* ---------- trọng tài ---------- */
const THAC_BAL = [1.05, 1.35, 1], KHUONG_BAL = [1.22, 1.1]; // Thác Lác ba dạng, DKDZ hai dạng: nhân sát thương ngoài ultimate
const APOLLO_BAL = [1.42, 2];
const AA_BAL = [.7, 1.05]; // A À: dạng 2 đánh đau gấp rưỡi dạng 1
const NHUT_BAL = [1.6, 4];
const NHIEM_BAL = [2.25, 1.7]; // Nhiệm: nhân sát thương theo dạng, ngoài cảnh ultimate
const STUN_MAX = 18; // luật: không ai bị choáng quá 0,3 giây (18 khung ở 60 fps), kể cả nhân vật có dáng choáng riêng. Ngoại lệ: bể thủ và ulti bị parry choáng 0,5 giây (KHIEN.be), đòn dính táo của Gia Tuấn (Adam) choáng 2 giây, xem choangTao trong gia-tuan/luc.js
const HAO = { giay: 12, day: 100 }; // Nha Trang dạng 2 đốt máu mình: mất bấy nhiêu máu mỗi giây (thanh đầy là 1000), dừng ở mức day, không tự chết. Đổi lại đòn dạng 2 nặng hơn (RAGE_BAL)
const EN_GAIN = [2.5, .15], EN_TAKE = 1.5, EN_MAT = .12, CTX_GAIN = .11, RAGE_DRAIN = { feint: 12, glint: 10, dust: 4 }, THAC_FULL = 35, THAC_XE = 25, NO3 = { thac: 1.45 }, KHOI_BAL = [2.8, 2.6]; // NO3: người có dạng 3 đánh trúng được nhiều năng lượng hơn người khác bấy nhiêu lần, vì phải nạp thêm mới tới dạng cuối // RAGE_DRAIN: năng lượng Khang hút mỗi đòn chọc tức trúng // năng lượng mỗi đòn trúng: k0 + sát thương × k1. Khương: thanh biến hình += sát thương AI × CTX_GAIN
/* Đỡ đòn phải có lời: đỡ được thì không mất máu, người đỡ thêm DO.en năng lượng, người đánh khựng thêm DO.khung khung. Mỗi đòn ra chỉ tính một lần, dù đòn có nhiều nhát.
 * Cảnh ultimate đỡ được vẫn mất KHIEN.canh phần sát thương. */
const DO_DON = { en: 8, khung: 22 };
const donCua = A => { const m = A.me(), n = A.chieu(); return n + '.' + (m.goN && m.goN[n] || m.goId); }; // tên và số thứ tự của đòn đang gây sát thương, kể cả đạn bay tới sau khi đã sang đòn khác
/* dính đòn mà không bị khựng (có giáp, đang ra chiêu, chiêu nhiều nhát): chỉ để vẽ, người vẫn đỏ lên, giật và nhăn mặt (shared/khung-don.js). Không đổi luật */
const nhoi = (v, h) => { v.hurtT = Math.max(v.hurtT || 0, 7); v.giat = h; };
const dangHo = D => { const v = D.me(), q = D.sets()[v.an]; return v.khung > 0 || !!q && !!q.k && !v.landed && !D.FREE.includes(v.an) && !HURTING.includes(v.an) && q.k.length > 1 && v.i === q.k.length - 1; }; // đang khựng vì bị đỡ, hoặc đang thu một đòn không trúng ai: giáp dạng 2 không che, bị phạt là khựng thật
const biDoBoi = (A, D) => { const q = D.me().doBoi; return daGat(A, D) || !!q && !!A && !!A.chieu && q.a === A && beat - q.b < 60 && q.don === donCua(A); }; // D vừa đỡ được chính đòn này của A
/* ---------- thanh thủ, bể thủ, parry, đỡ ulti ----------
 * KHIEN: thanh thủ đầy là `day`. Giữ càng lâu càng yếu: giuT là số khung đã giơ thủ liền mạch, nửa giây đầu mỗi khung tụt `giu`, sau đó mỗi khung tụt nhanh thêm `them` (giữ suông chừng 3,5 giây là bể, xem tocTut()).
 *   Đỡ một đòn thì tụt thêm `don` cộng `sat` lần sát thương đáng lẽ ăn, nhân theo `bac`: [đã giữ tới khung này, một chiêu hao tối đa bấy nhiêu]. Vừa giơ thủ thì gần như không tốn, giữ lì thì tốn gấp ba. Ulti: tối đa `tranUlti`, không theo bậc.
 *   Còn giữ S thì không hồi, kể cả đang dính đòn hay nằm sân (đang ra chiêu thì S chỉ là phím chiêu nên không tính). Buông `cho` khung thì hồi `hoi` mỗi khung. Hạ thủ đủ `quen` khung thì giuT tính lại từ đầu, nên nhấp nhả S không được lợi.
 *   Giữ quá `li` khung là thủ lì (thuLi): chiêu phá thủ của KhoaX, Nguyên Nguyễn xuyên được, đòn mài thủ mới ăn máu. Chiêu phá thủ mới thì hỏi BOPHIM.phaThu(địch) chứ đừng tự play('hit').
 *   Tụt hết mà còn thủ là BỂ THỦ: choáng `be` khung (0,5 giây, ngoại lệ của luật 0,3 giây), thanh thủ quay lại mức `sau`. canh: đỡ ulti vẫn ăn bấy nhiêu phần.
 * GAT (parry): đang bình thường mà vừa bấm thủ trong `truoc` khung trước, hoặc `sau` khung sau lúc trúng, thì cả đòn đó vô hiệu: không mất máu, không khựng, mọi nhát còn lại xuyên qua. Bấm hai lần cách nhau dưới `nghi` khung thì lần sau không tính, để không bấm bừa.
 *   Người đánh đứng hở thêm `khung` khung. Ulti: parry đúng nhát trúng đầu tiên thì huỷ luôn cảnh, người ra ulti choáng KHIEN.be khung. Đòn vật thắng cả thủ lẫn parry. */
const KHIEN = { day: 100, giu: .083, them: .0053, li: 60, bac: [[60, 10], [120, 20], [Infinity, 35]], don: 3, sat: .14, tranUlti: 70, hoi: .25, cho: 60, quen: 30, be: 30, sau: 30, canh: .5 };
const tocTut = t => KHIEN.giu + Math.max(0, t - 30) * KHIEN.them, thuLi = v => (v.giuT || 0) > KHIEN.li;
const GAT = { truoc: 10, sau: 8, nghi: 30, khung: 34, en: 15, khien: 20, may: .3, mayCu: .1, mayUlti: .25, thuUlti: .6 }; // may, mayCu: máy cao thủ và máy thường bấm thủ thì có bấy nhiêu phần là đúng nhịp parry
const DONTRA = { khuong: 'cs', thac: 'pc', nhut: 'phan', long: 'phan', rage: 'pc', nhiem: 'gq', apollo: 'sr', nguyen: 'pc' }; // chiêu phản đòn: tên đòn trả của từng người
let nhipS = 0, CANH = null; // nhipS: đồng hồ của phím thủ, chạy cả lúc khựng hình và trong cảnh ultimate. CANH: cảnh ultimate đang chiếu
const bamS = [0, 0]; // vừa nhấn thủ từ nhịp trước, để nhấn nhả thật nhanh cũng không mất
const nhanThu = code => { for (const i of [0, 1]) if (isHuman(i) && mapOf(i).D === code) bamS[i] = 1; };
const trongGat = () => GAT.sau + (NET.role === 'host' ? TRE.n : 0); // online: phím tới trễ TRE.n khung thì cửa sổ sau lúc trúng dài thêm chừng đó
/* bật chiêu phản đúng lúc (hoặc parry của DKDZ, Nhiệm) thì bất tử tới khi trả đòn xong */
function dangTra(s) { const v = s && s.me && s.me(), q = v && v.tra; if (!q) return false; if (v.an === DONTRA[s.id]) { q.da = 1; return true; } if (!q.da && beat - q.b < 30) return true; v.tra = null; return false; }
const daGat = (A, D) => { const q = D.me().gatDon; return !!q && !!A && !!A.chieu && q.a === A && beat - q.b < 240 && (q.dons.includes(donCua(A)) || q.go === A.me().goId && A.chieu() === A.me().an); }; // đòn này đã bị D parry, kể cả các nhát sau và phần nối tiếp của nó
const ranhTay = D => { const v = D.me(); return D.FREE.includes(v.an) && !(v.khung > 0) && !(v.stun3 > 0) && !(v.alt > 0) && v.hp > 0; };
const gatDuoc = D => { const v = D.me(); return !!v.sOk && nhipS - v.sB <= GAT.truoc && ranhTay(D); };
const donNay = m => m.an + '.' + (m.goN && m.goN[m.an] || m.goId); // động tác người đó đang làm lúc này
function ghiGat(A, D, don) { const v = D.me(), m = A.me(); v.gatDon = { a: A, dons: [don], b: beat, go: -1 }; v.doBoi = null; v.truot = TRUOT; const nay = donNay(m), cung = +don.split('.')[1] === m.goId || /^j/.test(don) && /^j\d$/.test(m.an); if (cung) { v.gatDon.dons.push(nay); v.gatDon.go = m.goId; } return cung; } // trả về: người đánh còn đang ở trong chính đòn đó
function bamThu(s, may) { // vừa nhấn thủ. may: phần trăm máy đấu bấm đúng nhịp
  const m = s.me(), lap = nhipS - (m.sB ?? -999) < GAT.nghi; m.sB = nhipS; m.sOk = !lap && (may === undefined || Math.random() < may) ? 1 : 0; if (m.sOk) gatMuon(s);
}
function nhinThu() { // gọi đầu mỗi nhịp
  nhipS++; for (const s of SIDES) { const m = s.me(); if (!isHuman(s.slot)) { bamS[s.slot] = 0; continue; } const giu = !!held[mapOf(s.slot).D], moi = bamS[s.slot] || giu && !m.sGiu; bamS[s.slot] = 0; m.sGiu = giu; if (moi) bamThu(s); }
}
function gatMuon(D) { // bấm thủ ngay sau khi trúng: trả lại mọi thứ như trước lúc trúng
  const v = D.me(), q = v.chop; if (!q || nhipS - q.b > trongGat() || D.cut() || winT) return false; v.chop = null; if (q.ult && q.A.ult() !== q.ult) return false;
  const giu = ['x', 'sB', 'sOk', 'sGiu', 'khien', 'khienB', 'hoi', 'goX', 'goN', 'goId']; for (const k in v) if (!giu.includes(k)) { if (k in q.cu) v[k] = q.cu[k]; else delete v[k]; } v.chop = null;
  if (over && q.ko) { over = 0; ended = ''; wins[q.A.slot % 2]--; for (const s of SIDES) s.setOver(0); } else if (over) return false;
  if (q.ult) return huyUlti(q.A, D); q.A.combo = 0; gat(q.A, D, q.don); return true;
}
function gat(A, D, don, sup = !SIDES.includes(A)) { // D parry trọn đòn `don` của A
  const v = D.me(), m = A.me(), cung = ghiGat(A, D, don); if (cung && !sup && !A.FREE.includes(m.an) && !HURTING.includes(m.an)) { m.landed = 0; m.khung = GAT.khung; m.biDo = m.goId; }
  xongGat(D); if (Math.abs(m.x - v.x) > 20) v.face = m.x > v.x ? 1 : -1; v.play('guard');
  if (!sup && ['khuong', 'nhiem'].includes(D.id) && Math.abs(m.x - v.x) < NGAM && D.hooks.parry(m, [0, 0, 0, 0, 0], false)) v.tra = { b: beat, da: 0 }; // hai người này parry xong tự chém trả
  veGat(D); heard(A, D, { parry: 1, x: v.x });
}
function cham(A, D) { // chiêu nhấc, giữ người trước cả khi gây sát thương (UFO của Gia Tuấn): lúc bị ép từ thế đang rảnh cũng là lúc chạm, parry được như nhát trúng đầu tiên
  if (!A || !A.chieu || theoCanh(D) || over || !ranhTay(D)) return false; const v = D.me(), q = v.chop; if (gatDuoc(D)) { gat(A, D, donCua(A)); return true; }
  if (!(q && nhipS - q.b <= trongGat())) v.chop = { A, don: donCua(A), b: nhipS, cu: { ...v } }; return false;
}
function xongGat(D) { const v = D.me(); v.sB = -999; v.sOk = 0; v.en = Math.min(300, v.en + GAT.en); v.khien = Math.min(KHIEN.day, (v.khien ?? KHIEN.day) + GAT.khien); v.alt = v.vy = v.slide = 0; v.hurtT = 0; v.stun3 = 0; v.pose = { ...v.pose, x: 0, y: 0, rot: 0 }; stopT = Math.max(stopT, 7); }
function veGat(D) { const v = D.me(), x = v.x + 30 * v.face, y = 412 - v.alt - 78; D.add(24, t => { const k = 1 - (1 - t / 24) ** 3; D.ring(x, y, 10 + 86 * k, Math.max(1, 8 - t / 3), '#ffe68a'); D.ring(x, y, 6 + 54 * k, Math.max(1, 5 - t / 5), '#ffffff'); outlined('PARRY!', v.x, 412 - v.alt - 172 - t * .5, 17, t % 6 < 3 ? '#ffe68a' : '#ffffff', 'center'); }); D.sparks(x, y, '#fff3c8', 16); }
function huyUlti(A, D) { // parry trúng nhát đầu của ulti: tắt cảnh, người ra ulti choáng
  const v = D.me(), m = A.me(); ghiGat(A, D, donCua(A)); A.huyCanh(); CANH = null; if (Math.abs(m.x - v.x) < 64) m.x = inWall(v.x + (m.x >= v.x ? 90 : -90)); A.combo = 0; xongGat(D);
  if (Math.abs(m.x - v.x) > 20) { v.face = m.x > v.x ? 1 : -1; m.face = -v.face; } v.play('guard'); m.play('hit'); m.stun3 = KHIEN.be; veGat(D); D.say('HUỶ ULTI!', 60); heard(A, D, { parry: 1, x: v.x }); return true;
}
function batTra(A, D, a) { // chiêu phản vừa bật: phần còn lại của đòn đó vô hiệu, bất tử tới khi trả xong, quay mặt về người đánh
  const v = D.me(), m = A.me(); ghiGat(A, D, donCua(A)); v.tra = { b: beat, da: 0 }; v.chop = null; if (SIDES.includes(A) && Math.abs(m.x - v.x) > 20) v.face = m.x > v.x ? 1 : -1;
}
function beThu(s) { // thanh thủ cạn mà còn giữ thủ
  const m = s.me(); m.khien = KHIEN.sau; m.khienB = beat; m.giuT = 0; m.khung = 0; m.sOk = 0; m.play('hit'); m.stun3 = KHIEN.be; m.stunImm = Math.max(m.stunImm || 0, 330); m.beT = 40; // bể thủ rồi thì khoảng 5,5 giây không bị choáng chồng; không khựng hình thêm để đúng 0,5 giây
  const x = m.x + 26 * m.face, y = 412 - m.alt - 74, f = m.face; s.add(26, t => { const k = 1 - t / 27; ctx.save(); ctx.globalAlpha = k; for (let i = 0; i < 11; i++) { const a = -1.5 + i * .3, d = 10 + t * (3 + i % 3); ctx.fillStyle = i % 3 ? '#9fd8ff' : '#ffffff'; ctx.save(); ctx.translate(x + Math.cos(a) * d * f, y + Math.sin(a) * d * 1.3 + t * t * .09); ctx.rotate(a + t * .2 * (i % 2 ? 1 : -1)); ctx.fillRect(-6, -3, 12 - i % 4 * 2, 6); ctx.restore(); } ctx.restore(); outlined('BỂ THỦ!', m.x, 412 - m.alt - 196 - t * .4, 17, t % 6 < 3 ? '#ff6a5a' : '#ffffff', 'center'); });
  if (!stats && window.AM) AM.play('pha', { x: m.x });
}
function chayThu(s) { // mỗi khung: tụt khi đang giơ thủ, hồi khi đã buông hẳn phím thủ
  const m = s.me(), giuS = isHuman(s.slot) ? m.sGiu : m.sMay, raChieu = !s.FREE.includes(m.an) && !HURTING.includes(m.an) && !/^(jump|dash)$/.test(m.an);
  if (m.an === 'guard') { m.giuT = (m.giuT || 0) + 1; m.haT = 0; m.khien = Math.max(0, (m.khien ?? KHIEN.day) - tocTut(m.giuT)); m.khienB = beat; if (!m.khien) beThu(s); return; }
  m.haT = (m.haT || 0) + 1; if (m.haT >= KHIEN.quen) m.giuT = 0;
  if (giuS && !raChieu) m.khienB = beat; else if ((m.khien ?? KHIEN.day) < KHIEN.day && beat - (m.khienB || 0) > KHIEN.cho) m.khien = Math.min(KHIEN.day, m.khien + KHIEN.hoi);
}
function motThu(v, cu, goc, ulti) { const da = cu ? cu.hao || 0 : 0, lon = KHIEN.bac[KHIEN.bac.length - 1][1], tran = ulti ? KHIEN.tranUlti : cu && cu.tran || KHIEN.bac.find(q => (v.giuT || 0) <= q[0])[1], h = Math.min(((cu ? 0 : KHIEN.don) + goc * KHIEN.sat) * (ulti ? 1 : tran / lon), tran - da); v.doBoi.hao = da + Math.max(0, h); v.doBoi.tran = tran; /* bậc chốt từ nhát đầu của chiêu */ v.khienB = beat; v.khien = Math.max(0, (v.khien ?? KHIEN.day) - Math.max(0, h)); } // đỡ một nhát; cu: nhát trước của cùng đòn
/* đỡ ulti: chỉ khi lúc cảnh bắt đầu mình không dính đòn, không choáng, không hở. Máy đấu quyết một lần cho cả cảnh */
const doUlti = D => !!CANH && CANH.D === D && CANH.ok && (D.me().khien ?? KHIEN.day) > 0 && (isHuman(D.slot) ? !!held[mapOf(D.slot).D] : CANH.may !== '');
function vaoCanh(A) { // khung đầu của cảnh ultimate
  const D = SIDES[1 - A.slot], v = D.me(), nguoi = isHuman(D.slot), bao = mode === 'train' && !nguoi, gioi = RULES.may && window.BOTHOC || dungCaoThu(D), n = Math.random(); CANH = { A, D, u: A.ult(), ok: !!v.ranh && !A.ult().khongDo, da: 0, may: '' };
  if (!nguoi && !bao) CANH.may = n < (gioi ? GAT.mayUlti : GAT.mayUlti / 4) ? 'gat' : n < (gioi ? GAT.mayUlti + GAT.thuUlti : .45) ? 'thu' : '';
}
const heard = (A, D, o) => { if (!stats && window.AM) AM.hit(A, D, o); }; // tiếng va chạm (shared/am.js); đấu nhanh để cân bằng thì im
/* sát thương người A tung ra: giảm theo combo, hệ số cân bằng của từng người, hệ số hỗ trợ. Chưa tính giáp hay đỡ của người nhận.
 * Đòn phản của Khang (tag 'counter') là 120% đòn vừa ăn, đã có hệ số của người đánh nên không nhân thêm hệ số của Khang. */
/* CÂN TỪNG TƯỚNG: hệ số nhân ở cuối power(), sau mọi hệ số *_BAL. J: đòn thường (J, S+J, W+J), K: đòn trên không (K+J, K+U, K+I, người mới hay dùng), U: mọi chiêu còn lại; ghi thêm tên chiêu (wj, su...) hoặc kèm dạng (J2, U1, u2) để chỉnh riêng.
 * Không áp cho cảnh ultimate, đòn vật và người hỗ trợ. Mỗi tướng một dòng, chỉnh xong thì đo lại bằng do-can-bang.js và do-chieu.js. Đừng sửa các *_BAL: sát thương trong chieu.js còn phụ thuộc BOPHIM.hs. */
const CAN = {
  khuong: { J: 1.6, K: 0.81, U: 1.215 }, // DKDZ: J dạng 2 trước chỉ 14 máu một cú, người khác khoảng 30
  thac: { K: 0.769, U: 2.327 }, // Thác Lác: tăng vào chiêu, J giữ nguyên
  nhut: { J: 0.811, K: 0.988, U: 0.869 }, // Hồ Bố: tăng 15% theo ý chủ nhân vật 28/12, cố ý mạnh hơn mặt bằng (khoảng 63%)
  long: { J: 1.3, K: 0.49, U: 1.09, su: 0.98, wi: 0.98 }, // Côn: đòn trên không quá nặng nên giảm nửa; S+U và W+I giảm thêm vì máy cũ (gần với người mới) thắng nhờ hai chiêu này
  rage: { J: 0.731, K: 1.299, U: 1.015, su2: 0.6 }, // Nha Trang: J dạng 2 quá đau; S+U dạng 2 lặp một mình đã thắng nên giảm riêng, J, K, U tăng nhẹ để bù, tăng thêm 1,5% từ khi vừa giơ thủ thì đỡ gần như không tốn
  khoi: { J: 0.389, K: 1.466, U: 0.784 }, // Lê Khôi: J mạnh nhất game (cả chuỗi 246), nên giảm J là chính
  tuan: { J: 0.64, K: 1.29, U: 1.09 }, // Gia Tuấn: giảm J, tăng nhẹ đòn trên không
  khoa: { J: 0.407, K: 1.236, U: 0.988, wj: 0.211 }, // Anh Khoa: W+J hất tung chiếm gần 1/3 sát thương của cao thủ nên giảm riêng
  khoax: { J: 0.847, K: 1.635, U: 1.113 }, // KhoaX: J giảm nhẹ, đòn trên không và chiêu tăng cho người mới dễ dùng
  nhiem: { J: 1.036, K: 0.997, U: 0.997, su: 0.95 }, // Nhiệm: gần như giữ nguyên; giảm 5% từ khi ai cũng parry được, vì Nhiệm parry xong tự đánh trả nên lời nhất
  apollo: { J: 0.731, K: 1.679, U: 1.334 }, // Apollo: J giảm, đòn trên không và chiêu tăng
  aa: { J: 1.36, K: 0.964, U: 0.964 }, // A À: J súng rất nhẹ (cả chuỗi 51)
  nguyen: { J: 0.735, K: 1.95, U: 0.99 }, // Nguyên Nguyễn: J giảm, đòn trên không tăng cho người mới dễ dùng
};
const heSo = (id, n, f) => { const q = (window.CAN_THU || CAN)[id]; if (!q) return 1; const k = /^(j\d|jr|sj|dn|wj)$/.test(n) ? 'J' : /^(kj|ku|ki)$/.test(n) ? 'K' : 'U'; return q[n + f] ?? q[n] ?? q[k + f] ?? q[k] ?? 1; };
function power(A, O, me, dmg, otg, sup, tag) {
  if (tag === 'vat') return dmg; // đòn vật: ai cũng như ai
  if (A.id === 'khuong') { if (otg) dmg *= me.ult || 1; else if (me.form === 1) { if (O.combo >= 16) dmg *= .6; else if (O.combo >= 9) dmg *= .8; } }
  else if (!A.ult()) { if (O.combo >= 16) dmg *= .6; else if (O.combo >= 9) dmg *= .8; dmg *= me.ult || 1; }
  if (A.id === 'thac' && !A.ult()) dmg *= (window.THAC_BAL || THAC_BAL)[me.form - 1] * (me.form === 3 ? A.hooks.atk() : 1); // cân bằng theo đấu thử, ultimate giữ nguyên
  if (A.id === 'nhut' && !A.ult()) dmg *= NHUT_BAL[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'rage' && !A.ult() && tag !== 'counter') dmg *= (window.RAGE_BAL || [4.1, 6.2])[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'nhiem' && !A.ult()) dmg *= (window.NHIEM_BAL || NHIEM_BAL)[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'long') dmg = Math.min(dmg * (window.LONG_BAL || [1.6, 1.7])[me.form - 1], window.LONG_CAP || 190); // cân bằng theo đấu thử, có trần cho một đòn
  if (A.id === 'khuong') dmg *= A.ult() ? 1.1 : (window.KHUONG_BAL || KHUONG_BAL)[me.form - 1]; // Duy Khương: ultimate giữ 110%, đòn thường theo đấu thử
  if (A.id === 'tuan' && !A.ult()) dmg *= (window.TUAN_BAL || [2.5, 2.4])[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'khoa' && !A.ult()) dmg *= (window.KHOA_BAL || [2.3, 1.8])[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'khoax' && !A.ult()) dmg *= (window.KHOAX_BAL || [1.95, 2.6])[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'khoax') dmg *= window.KHOAX_GIAM || .9; // KhoaX quá mạnh: bớt 10% mọi đòn, kể cả tuyệt chiêu
  if (A.id === 'apollo' && !A.ult()) dmg *= (window.APOLLO_BAL || APOLLO_BAL)[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'aa' && !A.ult()) dmg *= (window.AA_BAL || AA_BAL)[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'khoi' && !A.ult()) dmg *= (window.KHOI_BAL || KHOI_BAL)[me.form - 1]; // cân bằng theo đấu thử
  if (A.id === 'nguyen' && !A.ult()) dmg *= (window.NGUYEN_BAL || [1.9, 1.55])[me.form - 1]; // cân bằng theo đấu thử
  if (sup) dmg *= SUP[A.id].k; else if (!A.ult()) dmg *= heSo(A.id, A.chieu(), me.form);
  return dmg;
}
function referee(slot, a, [dmg, range, kb, kind, all], tag, otg) {
  const sup = slot > 1; slot %= 2; const O = SIDES[slot], A = sup ? SUPS[slot] : O, D = SIDES[1 - slot], me = A.me(), v = D.me(); // slot 2, 3: đòn của người hỗ trợ bên 0, 1. O: người được tính combo
  if (kind === 'burn') { // Hao Máu của Apollo: trừ dần, không cắt đòn, không kết liễu
    if (over || v.hp <= 0 || v.an === 'down' || D.cut() || dangTra(D) || v.gatDon && v.gatDon.a === A && beat - v.gatDon.b < 240) return; const b = Math.min(v.hp - 1, Math.round(dmg * matMau(window.APOLLO_BURN || 1.2, 1 - slot))); if (b <= 0) return; v.hp -= b; if (stats) { stats.dmg[slot] += b; stats.by[slot].burn = (stats.by[slot].burn || 0) + b; } const X = v.x + 18; A.add(30, t => A.num(b, X, 412 - 118 - t * .6, 2)); return;
  }
  if (!sup) supTarget(slot, a, range, all); else if (supMiss(v)) return; // hỗ trợ đứng trong tầm đòn thì bị đánh bật; đòn của hỗ trợ né được bằng cách nhảy hoặc lướt
  const tam = tamNgam(A, D); if (quaXa(A, D)) { v.truot = TRUOT; return; } if (tam !== null) { if (Math.abs(v.x - tam) > XA) { v.truot = TRUOT; return; } if (all && range < 9999) range = Math.min(range, AOE); }
  const d = (v.x - a.x) * a.face; if ((all ? Math.abs(d) : d) < (all ? 0 : -40) || Math.abs(d) > range || over) return;
  if (A.ult() && A.id === 'khuong' && !A.ult().kind && A.ult().t < A.ult().boom) return; // ultimate của Khương chỉ tính đòn nổ
  if (!A.ult() && (daGat(A, D) || dangTra(D))) { v.truot = TRUOT; return; } // đòn đã bị parry, hoặc địch đang trả đòn
  const tra = !sup && dangTra(O); if (tra && d < 0) { a = { x: a.x, face: -a.face, form: a.form, alt: a.alt }; } // đòn trả: địch đã vòng ra sau lưng thì quay lại đánh
  otg = otg || all; const soft = kind === 'soft'; if (soft) kind = 0;
  const lying = v.an === 'down' || v.an === 'launch' && !kind, truot = () => { v.truot = TRUOT; }, qua = () => { if (!(beat - v.anDon < 30)) truot(); }; // qua: đòn bay qua người chưa dính gì; đang bị giữ dở thì không tính
  if (v.an === 'down' && !theoCanh(D)) return truot(); // đang nằm sân: không nhận sát thương, trừ cảnh ultimate
  if (v.an === 'down' && !otg && !(A.id === 'thac' && kind)) return qua();
  if (v.an === 'dash' || D.cut() || (v.pose.al ?? 1) < .05) return truot();
  if (v.brk > 0 && !A.ult()) return truot(); // vừa phá combo, vừa đứng dậy
  if (v.alt > 120 && !all && !kind && !otg && !tra) return qua(); // nhảy cao thì né được đòn nhẹ
  if (v.alt - me.alt > 55 && !all && !otg && range < 600 && me.an !== 'wu' && !tra && !['hit', 'launch'].includes(v.an)) return qua(); // nhảy qua đầu đòn đánh tầm gần; wu là chiêu chống nhảy, đòn trả của chiêu phản thì với tới người đang nhảy
  if (cao(me) - cao(v) > 55 && cao(me) - (me.san || 0) < 30 && !all && !otg && !tra && range < 600) return qua(); // đứng trên bục cao, đòn tầm gần không với xuống tới
  // độ cao của đòn, dùng cho Nhật Minh
  const height = me.alt > 30 || ['kj', 'j4', 'j5', 'wu'].includes(me.an) ? 'high' : ['sj', 'dn'].includes(me.an) ? 'low' : 'mid';
  if (D.id === 'long' && v.phase > 0 && !A.ult()) { truot(); v.warpHit(height); D.say('Xuyên qua!', 30); return; } // Hư Hóa: xuyên mọi đòn, trừ cảnh ultimate
  if (D.id === 'long' && v.counter > 0 && !A.ult()) { truot(); v.countered(); batTra(A, D, a); D.sparks(v.x, 340, '#d2adff', 16); stopT = 8; return heard(A, D, { parry: 1, x: v.x }); } // Phản Long: đỡ đòn rồi trả
  const vat = tag === 'vat', gatThu = vat && v.an === 'guard' && ['khuong', 'nhiem'].includes(D.id) && !v.bkx && !(v.decoy > 0); // đòn vật thắng cả cú đỡ đúng lúc của thế thủ (Khương, Nhiệm); các chiêu phản đòn khác vẫn phản được
  const sGat = !vat && !A.ult() && gatDuoc(D), sThu = v.an === 'guard' && ['khuong', 'nhiem'].includes(D.id) && !v.bkx && !(v.decoy > 0), an0 = v.an; // sThu: parry riêng của DKDZ, Nhiệm theo đúng luật bấm S của mọi người
  if (D.hooks && !gatThu && (!sThu || sGat) && D.hooks.parry(a, [D.id === 'rage' ? power(A, O, me, dmg, otg, sup, tag) : dmg, range, kb, kind, all], !!A.ult())) { truot(); if (v.an === DONTRA[D.id] && an0 !== v.an) { batTra(A, D, a); if (sThu) { v.sB = -999; veGat(D); } } return heard(A, D, { parry: 1, x: v.x }); } // Thác dạng 3: Thế Thủ gạt đòn; Ragebaiter dạng 2: né, phản đòn; Nhiệm: Giác Quan Gai, Bất Khả Xúc
  if (sGat) return gat(A, D, donCua(A), sup);
  const canh = !!A.ult() && !!CANH && CANH.D === D; if (canh && CANH.huy) return; if (canh && !CANH.da) { CANH.da = 1; if (CANH.ok && (isHuman(D.slot) ? v.sOk && nhipS - v.sB <= GAT.truoc : CANH.may === 'gat')) CANH.huy = 1; if (CANH.huy) return; } // huy: đợi khung này của cảnh chạy xong rồi mới tắt, xem tick() // parry ulti: chỉ ở nhát trúng đầu tiên
  const giuS = !vat && !A.ult() && v.an === 'guard' && v.face === -a.face, block = giuS || (A.ult() ? doUlti(D) : !vat && D.id === 'khuong' && v.form === 2 && v.an === 'su' && v.face === -a.face), nhatDau = canh && CANH.da === 1; if (canh) CANH.da++;
  if (!block || A.ult()) me.landed = 1; // bị đỡ thì không tính là trúng: chiêu giữ, kéo, nhấc và nối đòn đều dừng
  dmg = power(A, O, me, dmg, otg, sup, tag);
  if (D.id === 'long') dmg *= window.LONG_DEF || .88; // hắc long hộ thể: Nhật Minh chịu đòn lì hơn
  const pierce = A.id === 'khoi' && me.form === 2 || A.id === 'apollo' && me.form === 2 && me.an === 'su'; // Lê Khôi dạng 2: xuyên giáp
  if (v.form === 2 && !pierce) dmg *= .85;
  if (v.form === 3 && !pierce) dmg *= .75; // giáp Thống Soái
  const goc = dmg; if (block) dmg *= A.ult() ? KHIEN.canh : thuLi(v) && me.chip || 0; dmg = Math.round(dmg); // chip: chiêu mài thế đỡ của Nguyên Nguyễn, chỉ mài được người thủ lì
  if (D.hooks && !block) [dmg, kind] = D.hooks.shield(dmg, kind); // Khiên Hoàng Kim, Ấn Niêm Phong, Cuồng Nộ
  if (A.hooks && A.hooks.judge && !A.ult() && !block && dmg > 0) { const b = A.hooks.judge(v, matMau(dmg, 1 - slot)); if (b) { dmg += b; if (!(v.stunImm > 0)) { kind = 'stun'; if (v.set().stun) v.stunImm = 330; } } } // Thác dạng 3: Ấn Phán Xét
  // choáng: nhân vật không có dáng choáng thì bị khoá ở dáng trúng đòn STUN_MAX khung, sau đó miễn choáng khoảng 5,5 giây
  let stun = 0; const lau = me.stunPlus > 60; if (kind === 'stun' && (lau || !v.set().stun)) { kind = 0; stun = !(v.stunImm > 0); }
  if (v.mienT > 0) kind = stun = 0; // đang miễn choáng (bị A À choáng dồn quá lâu): vẫn mất máu nhưng không khựng
  if (sup) { dmg = Math.min(dmg, A.left); A.left -= dmg; }
  if (dmg <= 0 && !block && !A.ult()) { truot(); A.sparks(v.x + 30 * v.face, 326, '#f6dfb0', 9); return heard(A, D, { armor: 1, x: v.x }); } // khiên nuốt trọn đòn: không mất máu thì cũng không khựng
  if (block) { // đỡ có lời, nhưng hao thanh thủ
    const don = donCua(A), q = v.doBoi, moi = !q || q.a !== A || q.don !== don; v.doBoi = { a: A, don, b: beat }; if (giuS || A.ult()) motThu(v, moi ? null : q, goc, !!A.ult());
    if (moi && !A.ult()) { v.en = Math.min(300, v.en + (window.DO_EN ?? DO_DON.en)); if (!sup && A.chieu() === me.an) { me.khung = window.DO_KHUNG ?? DO_DON.khung; me.biDo = me.goId; } } // đạn tới nơi khi mình đã thu tay xong thì không khựng
  } else v.doBoi = null;
  if (!block && dmg > 0 && !vat && !(D.id === 'rage' && v.an === 'goi')) { const q = v.chop, don = donCua(A), con = q && nhipS - q.b <= trongGat(); // chụp lại lúc chưa trúng, để parry muộn còn trả về được
    if (!con) v.chop = canh ? nhatDau && CANH.ok ? { A, don, b: nhipS, cu: { ...v, stun3: 0, alt: 0, vy: 0 }, ult: A.ult() } : null : ranhTay(D) ? { A, don, b: nhipS, cu: { ...v } } : null; }
  v.truot = 0; v.anDon = beat; v.dinh = { a: A, n: A.chieu(), id: me.goId, b: beat };
  v.hp = Math.max(0, v.hp - matMau(dmg, 1 - slot));
  // năng lượng tăng khi đánh trúng (đỡ thì được ít), bị đánh được chút ít (EN_TAKE), không tự hồi. Mất máu càng nhiều thì được thêm càng nhiều (EN_MAT), để ai đang thua còn đường lên dạng 2
  if (!block && dmg > 0) { v.en = Math.min(300, v.en + dmg * (window.EN_MAT ?? EN_MAT)); if (D.id === 'khuong' && v.form === 1) v.ctx = Math.min(100, v.ctx + dmg * (window.EN_MAT ?? EN_MAT) / 2); } // DKDZ lên dạng 2 bằng thanh riêng: thanh 100 cho phần 200 năng lượng người khác phải nạp thêm, nên được một nửa
  if (sup) { if (!block) v.en = Math.min(300, v.en + (window.EN_TAKE ?? EN_TAKE)); } else if (!A.ult()) { const [k0, k1] = window.EN_GAIN || EN_GAIN; me.en = Math.min(300, me.en + (k0 + dmg * k1) * (block ? .3 : 1) * Math.max((window.NO3 || NO3)[A.id] || 1, me.enK || 1)); if (!block) v.en = Math.min(300, v.en + (window.EN_TAKE ?? EN_TAKE) * (D.id === 'rage' ? 2 : 1)); } // Khang tỉnh bơ chịu đòn: bị đánh được gấp đôi năng lượng
  if (sup) { } else if (A.id === 'rage' && !block && RAGE_DRAIN[tag]) { // Khang chọc tức trúng: hút năng lượng của đối thủ sang mình
    const take = Math.min(v.en, RAGE_DRAIN[tag]); if (take > 0) { v.en -= take; me.en = Math.min(300, me.en + take); const X0 = v.x; A.add(40, t => outlined('-' + Math.round(take) + ' NĂNG LƯỢNG', X0, 412 - 190 - t * .6, 11, t % 6 < 3 ? '#9fe8ff' : '#ffffff', 'center')); } }
  // thanh biến hình riêng chỉ còn ở Khương: chỉ ChatGPT, Gemini, Claude đánh trúng mới làm đầy
  if (sup) { } else if (A.id === 'khuong') { if (tag && me.form === 1) me.ctx = Math.min(100, me.ctx + (window.CTX_GAIN || CTX_GAIN) * dmg); } else { const f0 = me.full; A.gain(tag); if (A.id === 'thac' && !f0 && me.full) { me.en = Math.min(300, me.en + THAC_FULL); const X0 = me.x; A.add(50, t => outlined('ĐỦ ĐỘI XE! +' + THAC_FULL + ' NĂNG LƯỢNG', X0, 412 - 200 - t * .5, 12, t % 6 < 3 ? '#ffe04a' : '#ffffff', 'center')); }
    if (A.id === 'thac' && me.form === 1 && me.ap >= 100) { me.ap = 0; me.en = Math.min(300, me.en + THAC_XE); const X0 = me.x; A.add(50, t => outlined('VỠ XÊ! +' + THAC_XE + ' NĂNG LƯỢNG', X0, 412 - 220 - t * .5, 12, t % 6 < 3 ? '#ff8a6a' : '#ffffff', 'center')); } } // Thác: cục áp xê đầy thì vỡ ra năng lượng // Thác: trúng đủ Ô tô, Roi, Sạc trong ~8 giây được thưởng năng lượng
  if (D.id === 'long') v.took(height, dmg, block);
  if (stats) { stats.dmg[slot] += dmg; const key = sup ? 'SP' : me.an; stats.by[slot][key] = (stats.by[slot][key] || 0) + dmg; }
  const X = v.x + (Math.random() * 28 - 14); if (dmg > 0 || !block) A.add(34, t => A.num(dmg, X, 412 - 136 - t * .7, kind ? 3 : 2));
  if (block && D.id === 'khuong' && v.form === 2 && v.an === 'su') v.parry = 1;
  if (block && D.hooks && D.hooks.blocked) D.hooks.blocked(dmg); // Apollo: đỡ được cũng tích nấc
  if (block && D.id === 'khoi') v.oc = Math.min(3, (v.oc || 0) + 1); // Lê Khôi đỡ đòn cũng tích Overcharge
  if (block) v.doT = 14; // khiên thủ loé lên
  if (block && v.hp > 0 && A.ult()) { D.sparks(v.x + 34 * v.face, 333, '#9fd0ff', 9); if (v.khien <= 0) { v.beT = 40; D.say('BỂ THỦ!', 50); } return heard(A, D, { block: 1, x: v.x }); }
  if (block && v.hp > 0) { A.punch(.03, 8, v.x, 340); A.shake = Math.max(A.shake, 5); A.sparks(v.x + 34 * v.face, 333, '#9fd0ff', 7); v.x = inWall(v.x + 6 * a.face - FRAME) + FRAME; stopT = 3; heard(A, D, { block: 1, x: v.x }); if (giuS && v.khien <= 0) beThu(D); return; }
  const dead = v.hp <= 0;
  if (dead) kind = v.form === 1 ? 'launch' : 'lose';
  // mỗi lần dính đòn chỉ ăn đúng một chuỗi J: từ cú J thứ (độ dài chuỗi + 1) thì vẫn mất máu nhưng không khựng nữa, để người giữ thủ còn thoát ra được
  const laJ = /^(j\d|jr)$/.test(A.chieu());
  if (laJ) { const don = donCua(A), da = v.jDa || (v.jDa = []); if (!da.includes(don)) { da.push(don); if (da.length > 8) da.shift(); v.jDon = (v.jDon || 0) + 1; } } // đòn nhiều nhát, và tiếng vọng của Lê Khôi dạng 2 xen giữa hai cú, đều chỉ tính một cú
  const hetJ = !dead && laJ && v.jDon > ['j1', 'j2', 'j3', 'j4', 'j5'].filter(n => me.set()[n]).length;
  const armor = hetJ || v.mienT > 0 && !dead || !stun && !pierce && !dangHo(D) && (v.form >= 2 || D.id === 'long' && ['u', 'wu', 'su', 'i', 'wi'].includes(v.an)) && !kind && v.an !== 'vat'; // đang vật thì không có giáp: vật thua đòn đánh thường; Nhật Minh không bị đòn nhẹ cắt ngang khi đang ra chiêu; // cả ba dạng 2 đều có giáp
  if (armor) { A.sparks(v.x + 30 * v.face, 326, '#f6dfb0', 9); stopT = 3; nhoi(v, height); return heard(A, D, { armor: 1, x: v.x }); }
  v.face = all ? (v.x > a.x ? -1 : 1) : -a.face;
  v.x = inWall(v.x - kb * 1.6 * v.face - FRAME) + FRAME;
  D.me().hurtBy = { h: height, tag: me.an, heavy: !!kind || dmg > 90 }; // trúng cao, giữa hay thấp: shared/trung-don.js chọn dáng (chỉ để vẽ)
  const name = dead ? kind : (D.id === 'khuong' && v.form === 2 ? 'hit' : kind || 'hit');
  if ((!soft || D.FREE.includes(v.an)) && !(lying && !kind)) v.play(v.set()[name] ? name : 'hit');
  else nhoi(v, height);
  v.stunMore = me.stunPlus || 0; if (stun) { v.stun3 = STUN_MAX + v.stunMore; v.stunImm = 330; } // stunPlus: Xích Lưu phản đòn choáng thêm 9 khung; táo của Adam thêm 102 (đủ 2 giây)
  const heavy = A.impact(v, a, dmg, kind, soft); if (v.giat) v.hurtT = Math.max(v.hurtT || 0, 7); stopT = soft ? 0 : dead ? Math.min(heavy, 10) : kind ? Math.min(heavy, 7) : Math.min(heavy, beat - lastStop < 12 ? 2 : 4); if (stopT) lastStop = beat; O.combo = O.combo + 1; heard(A, D, { dmg, kind, dead: dead && mode !== 'train', x: v.x });
  if (dead) { const con = !over; endRound(slot, 'K.O.'); if (con && over && v.chop) v.chop.ko = 1; }
}

/* ---------- người hỗ trợ ----------
 * Mỗi bên chọn thêm một võ sinh (sps). Bấm Sp thì người đó hiện ra trong làn khói, luôn ở dạng 2, lao tới (nếu là chiêu áp sát), ra đúng một chiêu rồi tan thành khói.
 * Chạy trong hộp riêng như người chơi chính (slot 2, 3) nhưng không có máu, không vào camera, không tính thắng thua.
 *   an     chiêu dạng 2 được dùng        run   lao tới cho tới khi cách địch chừng này px rồi mới ra chiêu (phải dưới NGAM thì chiêu bắn xa mới tới; đứng gần sẵn thì khỏi chạy)
 *   k      nhân sát thương, chỉnh theo đấu thử để cả 10 người ngang nhau        note  dòng mô tả ở màn chọn */
const SUP = {
  khuong: { an: 'u', run: 220, k: 1, note: 'Quỷ Trảo: thả bóng cào xuyên người rồi bổ văng' },
  thac: { an: 'wu', run: 120, k: 1, note: 'Vọt Nước: áp sát, cột nước hất tung' },
  nhut: { an: 'uht', run: 200, k: 0.68, note: 'Luân Tiên: roi vòng lôi địch về rồi hất văng' },
  long: { an: 'wu', run: 220, k: 0.45, note: 'Hư Trụ Khai Thiên: cột hư không trồi ngay dưới chân địch, hất tung' },
  rage: { an: 'u', run: 150, k: 0.5, note: 'Mưa Đấm: áp sát đấm liên hồi rồi hất văng' },
  khoi: { an: 'wu', run: 120, k: 0.6, note: 'Thiên Phạt: áp sát bổ sét, hất tung' },
  apollo: { an: 'su', run: 300, k: 0.9, note: 'Piercing Dawn: lao xuyên qua địch rồi rút giáo vẽ nửa vầng dương' },
  tuan: { an: 'wu', run: 220, k: 0.8, note: 'Sao Băng Giáng: rơi thẳng xuống đầu địch' },
  khoa: { an: 'u', run: 220, k: 1.2, note: 'Kéo Thả: chuột kéo địch về phía mình' },
  aa: { an: 'wi', run: 220, k: 0.8, note: 'Pháo Binh: dàn pháo nã dồn dập trước mặt' },
  khoax: { an: 'wu', run: 220, k: 0.78, note: 'Hố Đen Giáng: báo trước một nhịp rồi nổ dưới chân' },
  nhiem: { an: 'wu', run: 110, k: 0.9, note: 'Gai Thăng Thiên: áp sát, gai mọc hất tung rồi giẫm xuống' },
  nguyen: { an: 'wu', run: 220, k: 0.9, note: 'Chém Xé Trời: lưỡi kiếm đỏ đen bay tới trước' }
};
const SUP_CAP = 135; // một lần gọi không gây quá chừng này sát thương (trên 1000 máu)
const SUP_CD = 720, SUP_CD_HIT = 1080, SUP_RUN = 11, HURTING = ['hit', 'launch', 'down', 'stun', 'lose']; // hồi 12 giây; bị đánh bật thì 18 giây
let sps = [null, null], puffs = []; const SUPS = [null, null]; const ALL = () => SUPS[0] || SUPS[1] ? [...SIDES, ...SUPS.filter(q => q && q.me())] : SIDES;
const supMiss = v => v.an === 'dash' || v.brk > 0 || v.alt > 46 && !HURTING.includes(v.an); // địch đang lướt, đang nhảy: chiêu hỗ trợ trượt
function supProxy(q, B) { // đối thủ nhìn từ phía người hỗ trợ: đang né thì coi như nằm sàn, không kéo, không nhấc, không bắt được
  const p = proxy(B, () => q), out = Object.create(null), miss = () => supMiss(B().me());
  for (const k of Object.keys(Object.getOwnPropertyDescriptors(p))) { const d = Object.getOwnPropertyDescriptor(p, k);
    if (typeof d.value === 'function') out[k] = d.value;
    else Object.defineProperty(out, k, { get: () => k === 'an' && miss() ? 'down' : p[k], set: v => { if (!d.set || miss()) return; if (k === 'alt' && v > 0) B().me().grip = 3; p[k] = v; } }); }
  out.play = n => { if (!miss()) p.play(n); }; out.set = () => p.set(); return out;
}
function supReset() { puffs = []; SUPS.forEach(q => { if (!q) return; q.st = ''; q.n = 0; q.cd = 0; q.clearFx(); }); }
function supReady(slot) { const q = SUPS[slot], s = SIDES[slot], m = s.me(); return !!q && !q.st && !q.cd && !q.fx().length && !over && introT >= INTRO_LEN && m.hp > 0 && !HURTING.includes(m.an) && m.an !== 'win' && !(m.stun3 > 0) && !ALL().some(z => z.cut() || z.ult()); }
function callSup(slot) {
  if (!supReady(slot)) return false; const q = SUPS[slot], m = SIDES[slot].me(), o = SIDES[1 - slot].me(), f = Math.abs(o.x - m.x) > 20 ? (o.x > m.x ? 1 : -1) : m.face, c = SUP[q.id];
  q.summon(Math.max(80, Math.min(720, m.x - 92 * f)), f, supProxy(q, () => SIDES[1 - slot])); tune(q); q.me().ult = 1; q.st = 'in'; q.n = 0; q.cd = SUP_CD; q.c = c; q.left = SUP_CAP;
  puff(q.me().x); if (q.id === 'khuong') puff(q.me().x, 84); /* có DEEKAY đứng sau lưng, cao gấp đôi */ if (!stats && window.AM) AM.play('khoi', { x: q.me().x }); return true;
}
function supSmoke(q) { const m = q.me(), x = m.x + (m.pose.x || 0) * .6 * m.face; puff(x, m.alt); if (q.id === 'khuong') puff(x, m.alt + 84); if (!stats && window.AM) AM.play('khoi', { x, v: .6, p: 1.2 }); }
function supAway() { for (const q of SUPS) if (q && (q.st || q.fx().length)) { if (q.st) supSmoke(q); q.st = ''; q.clearFx(); } } // vào cảnh biến hình, chiêu cuối, hết hiệp: hỗ trợ rút
function supTarget(slot, a, range, all) { // đòn của người bên này quét trúng hỗ trợ bên kia
  const q = SUPS[1 - slot]; if (!q || q.st !== 'go' && q.st !== 'act' || SIDES[slot].ult() || SIDES[slot].FREE.includes(SIDES[slot].me().an)) return; /* đòn tự động lúc đang đứng, chạy thì không tính */ const m = q.me(), d = (m.x - a.x) * a.face;
  if ((m.pose.al ?? 1) < .3 || (all ? Math.abs(d) : d) < (all ? 0 : -30) || Math.abs(d) > Math.min(range, 240) || Math.abs(m.alt - SIDES[slot].me().alt) > 90) return;
  q.st = 'ko'; q.n = 0; q.clearFx(); q.cd = SUP_CD_HIT; m.alt = m.vy = 0; m.face = -a.face; m.play('hit'); m.hurtT = 8; q.sparks(m.x, 330, '#fff3c8', 10); if (!stats && window.AM) AM.play('vua', { x: m.x, v: .7 });
}
function supTick() {
  puffs = puffs.filter(p => ++p.t < p.life);
  SUPS.forEach((q, slot) => {
    if (!q) return; if (q.cd > 0) q.cd--; if (!q.st) { if (q.fx().length) q.tickFx(); return; }
    const m = q.me(), o = SIDES[1 - slot].me(), c = q.c, d = (o.x - m.x) * m.face; q.n++;
    const cast = () => { q.st = 'act'; q.n = 0; m.x = Math.max(70, Math.min(730, m.x)); q.cast(c.an); };
    if (q.st === 'in') { q.settleStep(); if (q.n >= 15) { if (c.run && d > c.run) { q.st = 'go'; q.n = 0; m.play('run'); } else cast(); } }
    else if (q.st === 'go') { // hướng chốt từ lúc gọi: địch lướt ra sau lưng là chạy lố, ra chiêu vào khoảng không
      m.x = Math.max(70, Math.min(730, m.x + Math.min(SUP_RUN, 3 + q.n * 1.4) * m.face)); q.settleStep(); if (q.n % 4 === 1) puff(m.x - 26 * m.face, 0, 1);
      const e = (o.x - m.x) * m.face; if (e <= c.run || q.n > 60 || m.x <= 70 || m.x >= 730) cast(); }
    else if (q.st === 'act') { q.settleStep(); if (!stats && window.AM) AM.sup(q); if (q.FREE.includes(m.an) && !m.alt || q.n > 260) { q.st = 'out'; q.n = 0; } }
    else if (q.st === 'out') { q.settleStep(); if (q.n === 6) supSmoke(q); if (q.n > 11) q.st = ''; } // khói bung kín người rồi mới biến mất
    else if (q.st === 'ko') { q.settleStep(); m.x = Math.max(70, Math.min(730, m.x - m.face * Math.max(0, 7 - q.n * .5))); if (q.n === 14) supSmoke(q); if (q.n > 19) q.st = ''; }
  });
}
/* làn khói nhẫn thuật: mấy cụm khói pixel bung ra, cuộn lên rồi tan. small: vệt bụi nhỏ dưới chân lúc lao tới */
function puff(x, alt = 0, small) {
  const n = small ? 3 : 13; puffs.push({ t: 0, life: small ? 14 : 32, ox: CAM, x, y: 412 - alt, small, L: Array.from({ length: n }, (_, i) => small ? { x: Math.random() * 12 - 6, y: -4 - i * 3, vx: Math.random() * 6 - 3, vy: -5 - Math.random() * 6, r: 5 + Math.random() * 4, d: i } : { x: (Math.random() - .5) * 26, y: -14 - i * 7.6, vx: (i % 2 ? 1 : -1) * (12 + Math.random() * 24), vy: -8 - Math.random() * 20, r: 13 + Math.random() * 9 + (i < 4 ? 4 : 0), d: Math.random() * 3 | 0 }) });
}
const SMOKE = ['#8f9bb0', '#c3ccd9', '#f4f7fb'];
function blob(x, y, r, c) { ctx.fillStyle = c; for (let j = -r; j < r; j += 3) { const w = Math.sqrt(Math.max(0, r * r - (j + 1.5) ** 2)); ctx.fillRect(Math.round((x - w) / 3) * 3, Math.round((y + j) / 3) * 3, Math.round(w * 2 / 3) * 3, 3); } } // ô vuông 3px cho hợp nét pixel
function puffDraw() {
  for (const p of puffs) { const s = CAM - p.ox, up = lift(p.x - s), Q = [];
    for (const b of p.L) { const u = Math.max(0, Math.min(1, (p.t - b.d) / (p.life - 4))); if (p.t <= b.d || u >= 1) continue; const e = 1 - (1 - u) ** 3, r = b.r * (u < .18 ? .55 + u / .18 * .45 : 1 - ((u - .18) / .82) ** 1.6); if (r > 2) Q.push([p.x - s + b.x + b.vx * e, p.y + up + b.y + b.vy * e, r]); }
    for (const [x, y, r] of Q) blob(x, y + 2, r + 2, SMOKE[0]); for (const [x, y, r] of Q) blob(x, y, r, SMOKE[1]); for (const [x, y, r] of Q) blob(x - r * .18, y - r * .22, r * .68, SMOKE[2]); }
}
/* vẽ mờ cả người lẫn đồ mang theo: nhân thêm k vào mọi độ trong suốt mà nhân vật tự đặt */
const ALPHA = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha');
function faded(k, run) {
  if (k >= 1) return run(); ctx.save(); const a0 = ctx.globalAlpha;
  Object.defineProperty(ctx, 'globalAlpha', { configurable: true, get: () => Math.min(1, ALPHA.get.call(ctx) / k), set: v => ALPHA.set.call(ctx, v * k) }); ctx.globalAlpha = a0;
  try { run(); } finally { delete ctx.globalAlpha; ctx.restore(); }
}
const supShow = q => q.st === 'in' ? Math.min(1, (q.n - 3) / 8) : q.st === 'out' ? Math.min(1, (12.5 - q.n) / 5) : q.st === 'ko' ? Math.min(1, (20.5 - q.n) / 5) : 1;
function supDraw() {
  SUPS.forEach((q, slot) => { if (!q || !q.st || supShow(q) <= 0) return; const m = q.me(), w = Math.round(46 * (1 - Math.min(.5, m.alt / 500))), al = Math.max(0, Math.min(1, m.pose.al ?? 1)) * supShow(q); onDat(m.x, () => {
    ctx.fillStyle = `rgba(0,0,0,${.3 * al})`; ctx.fillRect(m.x - w | 0, 411, w * 2, 4); ctx.fillStyle = slot ? 'rgba(255,160,130,.8)' : 'rgba(150,215,255,.8)'; for (let i = -1; i < 2; i++) ctx.fillRect((m.x + i * 14 - 4) | 0, 418, 8, 3); faded(supShow(q), q.body); }); });
  for (const q of SUPS) if (q && q.me()) onDat(q.me().x, q.over); puffDraw();
}
const SKEY = r => r ? '[' : 'O';
function supHud(s, r) { // ô nhỏ cạnh thanh năng lượng: chân dung hỗ trợ, tối dần khi đang hồi
  const q = SUPS[s.slot]; if (!q) return; const x = r ? 800 - 164 - 20 : 164, y = 424, id = q.id, ok = !q.cd && !q.st, k = Math.min(1, q.cd / SUP_CD);
  ctx.fillStyle = ok ? '#ffd23a' : '#5e1c20'; ctx.fillRect(x - 2, y - 2, 24, 24); ctx.fillStyle = '#f2e4c8'; ctx.fillRect(x, y, 20, 20);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, 20, 20); ctx.clip(); face(id, x, y, HEAD[id] - 10, (THUMBY[id] ?? HEADY[id] ?? 0) + 2, 20, 20, 20, 20, (FACE[id] > 0) === r); if (!ok) { ctx.fillStyle = 'rgba(8,10,28,.72)'; ctx.fillRect(x, y, 20, Math.ceil(20 * k)); } ctx.restore();
  if (q.cd && !q.st) outlined(String(Math.ceil(q.cd / 60)), x + 10, y + 14, 12, '#ffffff', 'center'); else if (ok) { ctx.fillStyle = '#1a0a10'; ctx.fillRect(r ? x - 6 : x + 14, y - 8, 12, 11); outlined(NET.role ? 'O' : SKEY(r), r ? x : x + 20, y + 1, 9, '#ffe04a', 'center'); }
}
function supCursor(i, x, y, T) { if (pick.cs[pick.step - 2] !== i) return; ctx.strokeStyle = uiT % 30 < 15 ? '#ffffff' : '#ffe04a'; ctx.lineWidth = 3; ctx.strokeRect(x - 1.5, y - 1.5, T + 3, T + 3); ctx.lineWidth = 1; ctx.fillStyle = '#ffe04a'; ctx.fillRect(x, y - 8, T, 8); ctx.fillStyle = '#241a08'; ctx.font = '800 7px "Segoe UI",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HỖ TRỢ', x + T / 2, y - 1); ctx.textAlign = 'left'; }
const sideName = r => NET.role === 'host' ? (r ? 'KHÁCH' : 'CHỦ PHÒNG') : r ? (mode === '2p' ? 'P2' : 'MÁY') : 'P1';
function supPanel(x, y, w) { // bước chọn hỗ trợ: bảng tả người đang chỉ vào
  const sl = pick.step - 2, c = pick.cs[sl], id = IDS[c], own = id && id === pick.chosen[sl]; panel(x, y, w, 88, true);
  outlined('HỖ TRỢ CHO ' + sideName(sl), x + 10, y + 20, 11, '#ffe04a'); outlined(CHARS[pick.chosen[sl]].name, x + w - 10, y + 20, 11, COLORS[pick.chosen[sl]], 'right');
  outlined(id ? CHARS[id].name : c === IDS.length ? 'Ngẫu nhiên' : 'Không cần', x + 10, y + 46, 17, id ? COLORS[id] : '#fff6e0');
  outlined(own ? 'Đang là võ sinh chính, chọn người khác' : id ? SUP[id].note : c === IDS.length ? 'Để máy chọn giúp một người' : 'Đấu không có người hỗ trợ', x + 10, y + 70, 11, own ? '#ff8a6a' : '#d8d2e4');
}

/* ---------- hiệp đấu ---------- */
/* cảnh vào sân đầu trận: máy quay zoom vào người bên trái diễn, lia sang người bên phải diễn, rồi lùi ra và bắt đầu đánh */
const INTRO_SEG = 150, INTRO_LEN = INTRO_SEG * 2 + 30; let introT = INTRO_LEN; // >= INTRO_LEN là đã vào trận
const introOf = s => introT - s.slot * INTRO_SEG; // khung trong cảnh riêng của từng người; < 1 là chưa tới lượt
function introCam() {
  const k = (a, n) => { const u = Math.max(0, Math.min(1, (introT - a) / n)); return u * u * (3 - 2 * u); };
  const w = 800 / (1 + k(0, 24) - k(INTRO_SEG * 2, 30)), h = w * 9 / 16, cx = 220 + 360 * k(INTRO_SEG, 26);
  ctx.drawImage(cv, Math.max(0, Math.min(800 - w, cx - w / 2)), 450 - h, w, h, 0, 0, 800, 450);
}
/* cảnh chiến thắng cuối trận: màn hình tối đi, sáng lại là máy quay đã ở sát người thắng; diễn xong tối đi rồi sang trận mới */
const WIN_FADE = 14, WIN_LEN = WIN_FADE + 250; let winT = 0; // 0: không chiếu
const champ = () => matchOver() ? SIDES[wins[0] >= WIN_AT ? 0 : 1] : null;
function winCam(s) {
  const t = winT - WIN_FADE, u = Math.max(0, Math.min(1, t / 40)), z = s.winZoom() * (1.12 - .12 * u * u * (3 - 2 * u)), w = 800 / z, h = 450 / z;
  ctx.drawImage(cv, 400 - w / 2, 450 - h, w, h, 0, 0, 800, 450);
}
let round = 1; const WIN_AT = 2; // thắng bấy nhiêu hiệp là thắng trận
const matchOver = () => Math.max(...wins) >= WIN_AT;
/* spawn(): trận mới. spawn(true): hiệp kế trong cùng trận, chỉ giữ tỉ số; hai võ sinh làm lại từ đầu, về dạng 1 */
function spawn(keep) {
  keep = keep === true; if (keep) round++; else { round = 1; wins = [0, 0]; }
  SIDES[0].spawn(220, 1, proxy(() => SIDES[1])); SIDES[1].spawn(580, -1, proxy(() => SIDES[0])); CANH = null;
  SIDES.forEach(tune);
  for (const s of SIDES) { s.setOver(0); s.ai = { cool: 20 + Math.random() * 30 | 0, guard: 0, dx: 0 }; }
  if (NET.role === 'host') { chotTre(); xoaHang(); }
  over = 0; winT = 0; stopT = 0; ended = ''; clock = fullClock(); CAM = CAMY = FRAME = 0; CAMH = datMid();
  introT = !keep && mode !== 'train' ? 0 : INTRO_LEN; supReset();
}
/* chỉnh tay từ trang dau/chinh-dang.html: shared/chinh.js đặt window.CHINH = { nhân vật: { dạng: { đòn: { k: [khung chính] } hoặc { d: { khớp: độ lệch } } } } }.
 * k thay cả bộ khung của một đòn; d cộng thêm góc vào động tác lặp (đứng, chạy). File trống thì game chạy y như code gốc. */
function tunedMove(mv, ov, base) {
  if (ov.k) return { ...mv, k: ov.k };
  if (ov.d && mv.f) { const f0 = mv.f; return { ...mv, f: t => { const q = { ...f0(t) }; for (const k in ov.d) q[k] = (q[k] ?? base[k] ?? 0) + ov.d[k]; return q; } }; }
  return mv;
}
function tune(s) {
  if (s.orig) return; const m = s.me(), f0 = m.form, all = (window.CHINH || {})[s.id] || {}, pose0 = { ...m.pose }; s.orig = {};
  for (const f of s.id === 'thac' ? [1, 2, 3] : [1, 2]) { m.form = f; const set = m.set(); s.orig[f] = { ...set }; for (const an in all[f] || {}) if (set[an]) set[an] = tunedMove(set[an], all[f][an], m.base ? m.base() : pose0); }
  m.form = f0;
}
const nextRound = () => spawn(!matchOver());
/* phím R và nút Đấu lại (R). Hai người đấu với nhau (cùng máy hoặc online) thì không ai được xoá trận đang đánh: hết hiệp thì sang hiệp sau, hết trận thì trận mới. Các chế độ khác: đánh lại từ đầu */
const CAMR = 'Đấu 2 người không đấu lại giữa trận';
function dauLai() { if (!SIDES[1]) return false; if (mode !== '2p') spawn(); else if (over) nextRound(); else { toast(CAMR, 1800); return false; } return true; }
function endRound(winner, why) {
  if (over) return;
  if (mode === 'train') { for (const s of SIDES) if (s.me().hp <= 0) s.me().hp = 1000; return; } // luyện tập: không ai thua
  over = 180; if (winner >= 0) { wins[winner]++; ended = `${why} ${SIDES[winner].label} thắng ${matchOver() ? 'trận' : 'hiệp ' + round}`; } else ended = `Hiệp ${round} hòa`;
  for (const s of SIDES) s.setOver(1);
}

/* ---------- phá combo: đang bị combo thì bấm O (người 2: /), tốn 1 vạch ---------- */
const BREAK = { cost: 100, safe: 50, cool: 240, push: 150 };
function inCombo(s) { // đang bị địch đánh trúng liên tiếp
  const m = s.me(), A = SIDES[1 - s.slot];
  return !over && m.hp > 0 && A.combo > 0 && ['hit', 'launch', 'down'].includes(m.an) && !SIDES.some(q => q.cut() || q.ult());
}
/* A À dạng 1: O phá chiêu địch đang ra và đứng dậy ngay, kể cả lúc đang ngã, đang choáng. Không tốn năng lượng, vẫn hồi như phá combo */
const phaDuoc = s => { const m = s.me(), o = SIDES[1 - s.slot].me(); return !!(s.hooks && s.hooks.pha && s.hooks.pha()) && !over && m.hp > 0 && !SIDES.some(q => q.cut() || q.ult()) && (HURTING.includes(m.an) || m.stun3 > 0 || BUSY_FOE(o) && o.an !== 'dash'); };
function breakCombo(s) {
  const pha = phaDuoc(s); if (!pha && !inCombo(s)) return false;
  const m = s.me(), A = SIDES[1 - s.slot], o = A.me();
  if (m.brkCd > 0 || !pha && m.en < BREAK.cost) return false;
  if (pha) { m.stun3 = 0; m.nga = 0; } else m.en -= BREAK.cost; m.brk = BREAK.safe; m.brkCd = BREAK.cool;
  m.alt = m.vy = 0; m.slide = 0; m.hurtT = 0; m.pose = { ...m.pose, x: 0, y: 0, rot: 0 }; m.play('idle');
  A.clearFx(); // cắt mọi đòn, dây xích, đạn địch đang ra
  const d = o.x >= m.x ? 1 : -1;
  o.alt = o.vy = 0; o.link = 0; o.landed = 0; o.pose = { ...o.pose, x: 0, y: 0, rot: 0 };
  o.x = inWall(m.x + d * Math.max(Math.abs(o.x - m.x), BREAK.push));
  if (Math.abs(o.x - m.x) < BREAK.push - 10) m.x = inWall(o.x - d * BREAK.push); // địch kẹt tường thì mình bật ra
  o.play('hit'); A.combo = 0; stopT = 6;
  const x = m.x;
  s.add(28, t => { const k = 1 - (1 - t / 28) ** 3; s.ring(x, 330, 30 + 190 * k, Math.max(1, 10 - t / 3), '#9fe8ff'); s.ring(x, 330, 20 + 130 * k, Math.max(1, 6 - t / 5), '#ffffff'); });
  s.sparks(x, 330, '#dff6ff', 18); s.shake = 16; s.punch(.08, 16, x, 330); s.say(pha ? 'PHÁ CHIÊU!' : 'PHÁ COMBO!', 50);
  return true;
}

/* ---------- máy điều khiển: cả hai bên dùng cùng một cách nghĩ ---------- */
const BUSY_FOE = o => !['idle', 'run', 'guard', 'hit', 'launch', 'down', 'jump', 'win', 'lose'].includes(o.an);
const LAOTOI = new Set(['nhiem2 sj', 'apollo2 su', 'nguyen1 i', 'khoax2 wi']); // lao tới sát địch từ xa, hoặc hồi máu: máy được dùng ở mọi khoảng cách
function think(s) {
  const F = SIDES[1 - s.slot], m = s.me(), o = F.me(), ai = s.ai, d = Math.abs(o.x - m.x), dir = o.x > m.x ? 1 : -1;
  ai.dx = 0; let guard = false; const chuaHoi = q => m.hoi && m.hoi[q[0]] > 0 || o.an === 'down' && !['dash', 'wi'].includes(q[0]) || d > NGAM && q[0] !== 'dash' && q[0] !== 'si' && !LAOTOI.has(s.id + m.form + ' ' + q[0]) ? [q[0], 0] : q; // đang hồi, địch đang nằm sân (wi: KhoaX hồi máu), hoặc địch ngoài tầm: mọi đòn đều hụt, trừ chiêu tự lao tới
  /* máy dồn lên dạng nhanh nhất có thể: đủ là biến ngay, chưa đủ thì áp sát ra đòn liên tục để gom năng lượng và không tiêu vào việc khác.
   * Thác còn nhắm tiếp dạng 3. */
  const keep = s.id === 'khoax' && m.form === 1 && m.en >= 300 && m.hp < 420 && o.hp > m.hp * .8; // KhoaX đổi nửa máu lấy dạng 2: máu cạn thì thôi, xài năng lượng cho chiêu
  const rush = !keep && (m.form === 1 || s.id === 'thac' && m.form === 2);
  /* đủ 3 vạch ở dạng 1: phần lớn là biến hình, thỉnh thoảng (hoặc khi biến hình không đáng) xài tuyệt chiêu dạng 1 */
  if (m.form === 1 && m.en >= 300 && ai.vi === undefined) ai.vi = keep || !s.route() || Math.random() < (s.id === 'nhut' ? .08 : .22); if (m.en < 300) ai.vi = undefined;
  if (ai.vi && m.form === 1) { if (d < 300 && s.FREE.includes(m.an) && !['down', 'launch'].includes(o.an)) s.act('vi'); } else if (s.route() && !keep) s.act('tf'); else if (s.id === 'thac' && m.form === 2 && m.en >= 300) s.act('cap');
  if (inCombo(s) && F.combo >= 3 && (!rush || m.hp < 250) && Math.random() < .03 && breakCombo(s)) return { dx: 0, guard }; // phá combo tốn 1 vạch: chỉ dùng khi sắp thua
  { const q = SUPS[1 - s.slot], w = SUPS[s.slot]; // gọi hỗ trợ khi vừa tầm; thấy hỗ trợ của địch lao tới thì có lúc nhảy, lướt né
    if (w && !w.cd && d < 460 && o.hp > 0 && !supMiss(o) && Math.random() < (m.landed ? .05 : .012)) callSup(s.slot);
    if (q && (q.st === 'go' || q.st === 'act' && q.n < 24) && s.FREE.includes(m.an) && Math.random() < .035) { if (Math.random() < .5) s.jump(); else s.act('dash'); return { dx: 0, guard: false }; } }
  if (m.bkx) { if (m.bkx.n > 4 && s.FREE.includes(m.an)) s.act('j'); return { dx: d > 90 ? dir : 0, guard }; } // Nhiệm đang Bất Khả Xúc: đi thẳng vào cho địch đánh hụt
  if (!(m.alt > 0) && m.an !== "jump") ai.troi = ai.nhay2 = 0;
  const free = s.FREE.includes(m.an), zoner = s.id === 'thac' && m.form === 1;
  const jr = s.id === 'thac' ? (m.form === 1 ? 240 : m.form === 2 ? 135 : 175) : s.id === 'nhut' ? (m.form === 1 ? 115 : 125) : s.id === 'long' ? 135 : s.id === 'rage' ? 150 : s.id === 'khoi' ? 170 : s.id === 'tuan' ? (m.form === 1 ? 150 : 170) : s.id === 'apollo' ? (m.form === 1 ? 145 : 185) : s.id === 'aa' ? 240 : s.id === 'khoa' ? (m.form === 1 ? 160 : 175) : s.id === 'khoax' ? (m.form === 1 ? 150 : 180) : s.id === 'nhiem' ? 150 : s.id === 'nguyen' ? (m.form === 1 ? 145 : 195) : (m.form === 1 ? 170 : 230);
  if (m.an === 'jump' && m.alt > 0) { // đang trên không: bay về phía địch, tới gần thì đá xuống
    const dy = o.alt - m.alt; if (ai.troi) { if (m.alt > 46) { const n = ai.troi; ai.troi = 0; s.act(n); } return { dx: 0, guard: false }; } if (d < 120 && dy < 40 && dy > -120 && Math.random() < .12) s.act('j'); else if (d < 330 && dy < 60 && m.alt > 40 && Math.random() < .035) s.act('ku'); else if (d < 260 && dy < 60 && m.alt > 50 && m.en >= (rush ? 200 : 100) && Math.random() < .03) s.act('ki'); else if (d > 260 && Math.random() < .03) s.act('dash');
    if (ai.nhay2 && m.vy < 1) { ai.nhay2 = 0; if (dy > -30 || d > 200) s.jump(); } // lên tới đỉnh thì nhảy lần hai
    return { dx: d > 70 ? dir : 0, guard };
  }
  if (free && !m.alt && (o.alt > 110 && d < 420 ? Math.random() < .05 : d > 300 && Math.random() < .006)) { ai.nhay2 = 1; s.jump(); return { dx: dir, guard }; } // địch ở trên cao thì đuổi theo, ở xa thì thỉnh thoảng nhảy vào
  if (free && !m.alt && o.alt > 45 && d < 260 && !HURTING.includes(o.an) && Math.random() < .08) { ai.nhay2 = o.alt > 90; s.jump(); return { dx: d > 30 ? dir : 0, guard }; } // địch đứng trên bục: nhảy lên theo
  if (free && m.san && o.alt < -45 && d < 170) return { dx: ai.xuong || (ai.xuong = dir), guard }; ai.xuong = 0; // địch ở dưới: đi tới mép rồi nhảy xuống
  if (!free) { // đang ra đòn: bấm tiếp combo, trúng thì thử nối chiêu
    if (/^j\d$/.test(m.an) && Math.random() < (rush ? .6 : .3) && (d < jr + 40 || m.landed)) s.act('j');
    if (m.landed && Math.random() < (rush ? .16 : .07)) s.act(pickW([['u', 3], ['wu', 3], [s.sets().phu || 'su', 2], ['i', rush ? 0 : 2], ['dash', rush ? 0 : 1], ['j', s.id === 'nhut' ? 2 : 0]].map(chuaHoi)));
    return { dx: 0, guard };
  }
  if (o.an === 'guard' && d < 82 && !(o.alt > 4) && Math.random() < .07) { s.act('vat'); return { dx: 0, guard: false }; } // địch ngồi thủ thì có lúc vật
  if (ai.guard > 0) { ai.guard--; return { dx: 0, guard: true }; }
  if (s.id === 'rage' && s.sets().goi && d < 170 && /^(j\d|jr|sj|dn|wj|vat)$/.test(o.an) && Math.random() < .05) { s.act('goi'); return { dx: 0, guard: false }; } // Nha Trang dạng 2: thấy địch vung đòn thường thì có lúc lách
  if (BUSY_FOE(o) && d < 300 && Math.random() < .035) { const r = Math.random(); if (r < .55) { ai.guard = 14 + Math.random() * 16 | 0; return { dx: 0, guard: true }; } if (r < .75) s.act('dash'); else s.jump(); }
  if (zoner && d < 150) ai.dx = -dir; else if (!zoner && d > jr - 30) ai.dx = dir; else if (zoner && d > 220) ai.dx = dir;
  if ((m.x <= WALL + 10 && ai.dx < 0) || (m.x >= 790 - WALL && ai.dx > 0)) ai.dx = 0;
  if (--ai.cool <= 0) {
    ai.cool = rush ? 4 + Math.random() * 10 | 0 : 12 + Math.random() * 26 | 0;
    const save = rush && s.id !== 'apollo' && s.id !== 'aa' && !(s.id === 'khuong' && m.en >= 200); // để dành năng lượng cho biến hình; DKDZ chỉ cần 1 vạch nên dư mới xài
    const L = [['j', d < jr ? 6 : 0], [s.sets().dn ? 'dn' : 'sj', d < jr + 30 ? 1.2 : 0], ['u', 2], ['wu', 1.6], [s.sets().phu || 'su', 1.4], ['i', m.en >= (save ? 999 : 100) ? 2.5 : 0], ['wi', s.sets().wi && (m.form !== 2 || s.id !== 'nhiem' || !(m.cdX > 0) && BUSY_FOE(o)) && m.en >= (save ? 999 : s.id === 'khuong' ? 200 : 100) && d < 260 ? 2 : 0], ['si', m.form >= 2 && !rush && m.en >= 300 ? 8 : 0], ['dash', d > jr + 120 ? (rush ? 3 : 1) : 0]];
    if (s.id === 'khoax' && m.form === 2) { L[6][1] = m.en >= 100 && m.hp < 850 ? (d > 230 || ['down', 'launch'].includes(o.an) ? 16 : .6) : 0; if (m.hp < 650) L[5][1] = .4; } // dạng 2 vào trận chỉ còn nửa máu: chờ lúc địch ngã hoặc ở xa thì hồi
    if (!m.alt) L.push(['ku', s.sets().ku && d > 70 && d < 330 ? 1.3 : 0], ['ki', s.sets().ki && d < 260 && m.en >= (save ? 999 : 100) ? 1.6 : 0]);
    if (s.sets().goi && s.id !== 'rage') L.push(['goi', d < NGAM ? 1.6 : 0]);
    if (s.id === 'nhut' && m.form === 2) for (const q of L) if (q[0] === 'wi' || q[0] === 'ki') q[1] *= .2; // Hồ Bố dạng 2: vạch năng lượng để dành cho Long Khí Đối Chưởng
    const C = L.map(chuaHoi), n = C.some(q => q[1]) ? pickW(C) : ''; if (n === 'ku' || n === 'ki') { ai.troi = n; s.jump(); } else if (n) { s.act(n); if (s.id === 'apollo' && m.form === 1 && m.an === 'sj' && d < 130) m.vong = Math.random() < .5 ? 1 : 0; } // chiêu trên không: nhảy lên rồi mới ra
  }
  return { dx: ai.dx, guard };
}
function pickW(L) { let sum = 0; for (const [, w] of L) sum += w; let r = Math.random() * sum; for (const [n, w] of L) if ((r -= w) <= 0 && w) return n; return L[0][0]; }

/* ---------- phím ---------- */
const held = {};
const MAP = [
  { L: 'KeyA', R: 'KeyD', U: 'KeyW', D: 'KeyS', J: ['KeyJ'], K: ['KeyK'], Lk: ['KeyL'], Br: ['KeyO'], Sp: ['KeyO'], Uk: ['KeyU'], I: ['KeyI'] },
  { L: 'ArrowLeft', R: 'ArrowRight', U: 'ArrowUp', D: 'ArrowDown', J: ['Numpad1', 'Comma'], K: ['Numpad2', 'Period'], Lk: ['Numpad3', 'Slash'], Br: ['Numpad3', 'Slash'], Sp: ['Numpad6', 'BracketLeft'], Uk: ['Numpad4', 'Semicolon'], I: ['Numpad5', 'Quote'] }
];
// đấu online: phím của khách đến qua mạng, lưu trong held với tiền tố R:, khách bấm bộ phím của người 1
const MAP_NET = { L: 'R:KeyA', R: 'R:KeyD', U: 'R:KeyW', D: 'R:KeyS', J: ['R:KeyJ'], K: ['R:KeyK'], Lk: ['R:KeyL'], Br: ['R:KeyO'], Sp: ['R:KeyO'], Uk: ['R:KeyU'], I: ['R:KeyI'] };
const mapOf = slot => NET.role === 'host' && slot === 1 ? MAP_NET : MAP[slot];
const isHuman = slot => mode === '2p' || ((mode === 'cpu' || mode === 'train') && slot === 0);
/* cảnh ultimate có chỗ cho người chơi chọn (tủ đồ của DEEKAY): chỉ người ra ulti bấm được, trái / phải để đổi, J để chốt */
function phimCanh(slot, code) { const s = SIDES[slot], u = s && s.ult(); if (!u || !u.phim || !isHuman(slot)) return; const M = mapOf(slot); if (M.L === code) u.phim('A'); else if (M.R === code) u.phim('D'); else if (M.J.includes(code)) u.phim('J'); }
function press(slot, code) {
  const s = SIDES[slot], M = mapOf(slot), up = held[M.U], down = held[M.D];
  s.key.A = held[M.L]; s.key.D = held[M.R]; s.key.W = up; s.key.S = down;
  const giu = c => c.some(q => held[q]), nut = k => s.nut(k, { W: up, S: down, J: giu(M.J), K: giu(M.K) });
  if (M.J.includes(code)) nut('J');
  if (M.K.includes(code)) nut('K');
  if (M.Br.includes(code) && breakCombo(s) || M.Sp.includes(code) && callSup(slot)) return;
  if (M.Lk.includes(code)) s.act('dash');
  if (M.Uk.includes(code)) nut('U');
  if (M.I.includes(code)) nut('I');
}
/* đấu online: hình của khách phải đi qua mạng nên khách thấy trễ, còn chủ phòng thì không. Cho công bằng, phím đánh của chủ phòng vào hàng đợi TRE.n khung rồi mới có tác dụng.
 * Chủ phòng hỏi thăm khách mỗi giây ({ t: 'p' }, khách trả { t: 'q' }) để biết một vòng đi về mất bao lâu. Số khung chỉ chốt ở đầu hiệp (chotTre). Các chế độ khác không đi qua đây */
const TRE = { n: 0, hang: [], nhip: 0, rtt: [], luc: {}, so: 0, hen: 0, HINH: 45, DAI: 8, CU: 3 }; // HINH: ms để nén, gửi và hiện hình; DAI: nhiều nhất mấy khung; CU: khách bản cũ không trả lời thì dùng số này
const tay = {}; // phím nào đang bị ngón tay đè thật, chưa tính trễ
const phimChu = code => NET.role === 'host' && Object.values(MAP[0]).flat().includes(code);
function tacDong(code, down) { // phím tới hạn: giờ mới tính là nhấn hoặc nhả
  if (down) nhanThu(code); held[code] = down ? 1 : 0; if (down) phimCanh(0, code); if (!down || !SIDES[1] || over || introT < INTRO_LEN || SIDES.some(s => s.cut() || s.ult())) return;
  press(0, code);
}
function treo(code, down) { tay[code] = down; if (TRE.n || TRE.hang.length) TRE.hang.push({ code, down, den: TRE.nhip + TRE.n }); else tacDong(code, down); }
function toiHan() { TRE.nhip++; while (TRE.hang.length && TRE.hang[0].den < TRE.nhip) { const q = TRE.hang.shift(); tacDong(q.code, q.down); } } // gọi ngay trước mỗi khung
function xoaHang() { TRE.hang.length = 0; for (const c of Object.values(MAP[0]).flat()) held[c] = tay[c] ? 1 : 0; } // bỏ phím đang đợi, phím còn đè thì vẫn tính là đè, phím đã nhả thì nhả luôn: không phím nào bị kẹt
function chotTre() { const L = [...TRE.rtt].sort((a, b) => a - b), n = L.length, tv = n ? (L[n - 1 >> 1] + L[n >> 1]) / 2 : 0; TRE.n = n ? Math.max(0, Math.min(TRE.DAI, Math.round((tv + TRE.HINH) / 16.7))) : TRE.CU; }
function hoiTham() { const n = ++TRE.so; TRE.luc[n] = performance.now(); delete TRE.luc[n - 30]; netSend({ t: 'p', n }); }
function traLoi(n) { if (typeof n !== 'number' || !TRE.luc[n]) return; TRE.rtt.push(performance.now() - TRE.luc[n]); delete TRE.luc[n]; if (TRE.rtt.length > 10) TRE.rtt.shift(); }
function dungTre() { clearInterval(TRE.hen); TRE.hen = TRE.n = 0; TRE.rtt = []; TRE.luc = {}; for (const k in tay) tay[k] = 0; xoaHang(); }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (HUONGDAN.phim(e)) return; // bảng hướng dẫn đang mở (hoặc vừa bấm H): phím là của bảng
  if (e.code === 'KeyM' && !e.repeat && window.AM && overlay !== 'join') { const off = AM.mute(), v = el('net'); if (v) v.muted = !!off; toast(off ? 'Đã tắt tiếng (M để mở)' : 'Đã mở tiếng'); return; }
  if (NET.role === 'guest') { e.preventDefault(); if (e.code === 'Escape') netFail('Bạn đã rời phòng'); else if (!e.repeat) { tay[e.code] = 1; netSend({ t: 'k', c: e.code, d: 1 }); } return; }
  if (scene !== 'fight') { if (uiKey(e.code)) e.preventDefault(); return; }
  if (e.code === 'Escape') { toMenu(); return; }
  if (!SIDES[1]) return; audio();
  if (MAP.some(M => Object.values(M).flat().includes(e.code))) e.preventDefault();
  if (phimChu(e.code)) { if (!tay[e.code]) treo(e.code, 1); return; }
  const first = !held[e.code]; held[e.code] = 1; if (!first) return; nhanThu(e.code);
  if (e.code === 'KeyR') dauLai(); if (e.code === 'KeyT' && mode === 'train') slowMo = !slowMo; // xem chậm, nạp đầy: chỉ để tập và thử chiêu
  if (e.code === 'Digit3' && mode === 'train') for (const s of SIDES) { const m = s.me(); m.en = 300; if (m.form === 1 && ['khuong', 'apollo', 'aa'].includes(s.id)) m.ctx = 100; }
  for (const slot of [0, 1]) phimCanh(slot, e.code);
  if (over || introT < INTRO_LEN || SIDES.some(s => s.cut() || s.ult())) return;
  for (const slot of [0, 1]) if (isHuman(slot)) press(slot, e.code);
});
addEventListener('keyup', e => {
  if (scene === 'fight' && phimChu(e.code)) { treo(e.code, 0); return; }
  held[e.code] = tay[e.code] = 0; if (NET.role === 'guest') netSend({ t: 'k', c: e.code, d: 0 });
});
addEventListener('blur', nhaPhim); // cửa sổ mất tiêu điểm thì không còn nhận được lần nhả phím
function nhaPhim() { // coi như nhả hết. Phím của khách (R:) thì giữ nguyên, họ có rời cửa sổ đâu
  if (NET.role === 'guest') for (const k in tay) if (tay[k]) netSend({ t: 'k', c: k, d: 0 });
  for (const k in tay) tay[k] = 0; xoaHang(); for (const k in held) if (!k.startsWith('R:')) held[k] = 0;
}
addEventListener('pointerdown', () => audio());
let toastT = 0; function toast(s, lau = 1100) { let b = el('tieng'); if (!b) { b = document.createElement('div'); b.id = 'tieng'; b.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:6px 16px;background:rgba(12,10,22,.85);color:#ffe04a;font:700 clamp(12px,1.7vw,20px) "Segoe UI",system-ui,sans-serif;pointer-events:none;z-index:4'; el('stage').appendChild(b); } b.textContent = s; b.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { b.hidden = true; }, lau); }
let thacAudio = null;
function audio() { if (thacAudio) thacAudio(); }

/* ---------- vòng lặp ---------- */
const slowed = s => { const a = SIDES[1 - s.slot].hooks, b = s.hooks; return a && a.skip && a.skip(1) || b && b.skip && b.skip(0); }; // Phút Bù Giờ của Nhiệm: bên bị làm chậm nghỉ một số nhịp
function tick() {
  nhinThu(); const cine = SIDES.find(s => s.ult()) || SIDES.find(s => s.cut());
  if (cine) { // trận dừng, chỉ cảnh đang chiếu chạy
    if (cine.ult()) { if (!CANH || CANH.A !== cine) vaoCanh(cine); const m = CANH.D.me(); if (doUlti(CANH.D)) { if (m.alt > 0) m.alt = Math.max(0, m.alt - 14); m.vy = 0; if (m.an !== 'guard' && m.hp > 0) m.play('guard'); m.face = cine.me().x >= m.x ? 1 : -1; } }
    supAway(); for (const s of SIDES) { s.me().san = 0; for (const f of s.fx()) f.oh = 0; } // cảnh phim quay trên mặt đất
    if (cine.cut() || cine.ult().t < 20) { const m = cine.me(); m.x += (Math.max(70, Math.min(730, m.x)) - m.x) * .2; } // đang sát mép thì nhích vào, cảnh phim không cắt nửa người
    cine.freeze(); if (CANH && CANH.huy && cine.ult()) huyUlti(cine, CANH.D);
    for (const s of SIDES) if (s !== cine) s.me().hurtT = 0;
    return;
  }
  CANH = null;
  if (introT < INTRO_LEN) { introT++; for (const s of SIDES) { const t = introOf(s); if (t > INTRO_SEG) s.settleStep(); else if (t > 0) s.introStep(t, CHARS[s.id].vao); } return; }
  if (winT) { if (++winT > WIN_FADE) champ().winStep(winT - WIN_FADE); else for (const s of SIDES) { cua(s, () => s.settleStep()); dapSan(s); } if (winT >= WIN_LEN) nextRound(); return; }
  if (over) {
    supAway(); tam(0, supTick); for (const s of SIDES) { cua(s, () => s.settleStep()); dapSan(s); }
    const w = SIDES.find(s => s.me().hp > 0 && s.FREE.includes(s.me().an) && !s.me().alt); if (w && over === 120 && !matchOver() && SIDES.some(s => s.me().hp <= 0)) w.me().play('win');
    const c = champ(); if (c && (over === 1 || over <= 120 && c.FREE.includes(c.me().an) && !c.me().alt)) { winT = 1; return; }
    follow(); if (!--over) nextRound(); return;
  }
  beat++; if (stopT > 0) { stopT--; for (const s of SIDES) s.stillFx(); return; }
  if (mode === 'train') { clock = fullClock(); const d = SIDES[1].me(), p = SIDES[0].me(); p.en = Math.max(p.en, 300); if (!SIDES[0].combo && d.hp < 1000 && !['hit', 'launch', 'down'].includes(d.an)) d.hp = Math.min(1000, d.hp + 8); if (d.hp < 60) d.hp = 60; }
  if (--clock <= 0) { const [a, b] = SIDES.map(s => s.me().hp); return endRound(a === b ? -1 : a > b ? 0 : 1, 'Hết giờ.'); }
  for (const s of SIDES) { const m = s.me(), o = SIDES[1 - s.slot].me(); m.ranh = !HURTING.includes(m.an) && !(m.stun3 > 0) && !dangHo(s); if (dangTra(s) && !m.landed && Math.abs(o.x - m.x) > 20) m.face = o.x > m.x ? 1 : -1; } // ranh: còn tay để đỡ ulti hay không, xét trước khi hai bên ra đòn. Đang trả đòn thì luôn quay về phía địch, địch lướt ra sau lưng cũng không thoát
  for (const s of SIDES) {
    if (slowed(s)) continue;
    const M = mapOf(s.slot), o = SIDES[1 - s.slot].me(), m = s.me(), look = Math.abs(o.x - m.x) > 20 ? (o.x > m.x ? 1 : -1) : m.face;
    if (s.id === 'rage' && m.form === 2 && mode !== 'train') { const h = window.HAO || HAO; if (m.hp > h.day) m.hp = Math.max(h.day, m.hp - h.giay / 60); }
    let dx = 0, guard = false;
    if (isHuman(s.slot)) { dx = (held[M.R] ? 1 : 0) - (held[M.L] ? 1 : 0); guard = !!held[M.D]; s.key.A = held[M.L]; s.key.D = held[M.R]; }
    else if (mode === 'train') { s.key.A = s.key.D = 0; } // bao cát: đứng yên chịu đòn
    else { s.key.A = s.key.D = 0; ({ dx, guard } = cua(s, () => RULES.may && window.BOTHOC ? BOTHOC.nghi(s) : dungCaoThu(s) ? caoThu(s) : think(s))); if (guard && (m.khien ?? KHIEN.day) < 12) guard = false; /* máy không ngồi thủ tới lúc bể */ if (guard && !m.sMay) bamThu(s, RULES.may && window.BOTHOC || dungCaoThu(s) ? GAT.may : GAT.mayCu); m.sMay = guard; }
    if (m.nguocT > 0) { m.nguocT--; dx = -dx; } if (m.khoaT > 0) m.khoaT--; // chói mắt: ngược hướng nhìn, ngược phím trái phải
    cua(s, () => s.frame(dx, guard, m.nguocT > 0 ? -look : look)); dapSan(s);
    if (over || SIDES.some(q => q.cut() || q.ult())) return;
  }
  for (const s of SIDES) { // năng lượng, đồng hồ mở khoá, đòn tự đánh, rơi sau khi bị nhấc
    const m = s.me(), o = SIDES[1 - s.slot].me();
    chayThu(s); if (m.beT > 0) m.beT--;
    if (m.truot > 0) m.truot--; if (m.brk > 0) m.brk--; if (m.brkCd > 0) m.brkCd--; if (m.hold > 0) m.hold--; // hold: đang nhấc giữ địch trên không bằng chiêu, địch không rơi
    if (m.nhuomT > 0) m.nhuomT--; // nhuom: màu phủ lên người trong nhuomT khung (trúng độc)
    if (SIDES[1 - s.slot].id === 'aa') { // bị A À choáng, tung dồn quá 4 giây thì miễn choáng 1,5 giây
      if (m.mienT > 0) m.mienT--; else if (m.hp > 0 && (HURTING.includes(m.an) || m.stun3 > 0)) { m.donN = 0; m.donT = (m.donT || 0) + Math.min(12, Math.max(1, beat - (m.donB || 0))); if (m.donT > 240) { m.donT = 0; m.mienT = 90; m.stun3 = 0; m.vy = Math.min(0, m.vy || 0); m.pose = { ...m.pose, x: 0, rot: 0 }; m.play('idle'); s.say('MIỄN CHOÁNG!', 60); } } else if ((m.donN = (m.donN || 0) + 1) > 24) m.donT = 0; m.donB = beat; // beat đếm cả lúc khựng hình
    } else m.mienT = 0;
    if (!HURTING.includes(m.an) && !(m.stun3 > 0)) m.jDon = 0; // hết khựng rồi thì lần dính sau tính lại từ đầu
    if (m.stunImm > 0) m.stunImm--; if (m.stun3 > 0) { m.stun3--; if (m.hp > 0 && (m.stun3 ? s.FREE.includes(m.an) : m.an === 'hit')) m.play(m.stun3 ? 'hit' : 'idle'); }
    if (m.an !== 'stun') m.stunLen = 0; else if ((m.stunLen = (m.stunLen || 0) + 1) >= STUN_MAX + (m.stunMore || 0)) m.play('idle');
    if (m.full) m.full--; for (const k in m.trio) if (m.trio[k]) m.trio[k]--;
    if (m.alt > 0 && !m.vy && !(o.form === 2 && (o.an === 'u' || o.an === 'sj')) && !(o.hold > 0) && !(m.grip > 0)) m.alt = Math.max(0, m.alt - 11);
    if (m.grip > 0) m.grip--; cua(s, () => s.helper()); // grip: đang bị người hỗ trợ của địch giữ trên không
  }
  tam(0, supTick);
  const [a, b] = SIDES.map(s => s.me()), solid = o => !['dash', 'launch', 'down'].includes(o.an) && !o.alt && (o.pose.al ?? 1) > .5;
  if (solid(a) && solid(b) && (a.san || 0) === (b.san || 0) && Math.abs(b.x - a.x) < 64) { const k = b.x < a.x ? -1 : 1; b.x = inWall(b.x + 3 * k); a.x = inWall(a.x - 3 * k); }
  follow();
}

/* ---------- vẽ ---------- */
function box2(x, y, w, h, c) { ctx.fillStyle = '#12101a'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function text(s, x, y, size, col, align = 'left') { ctx.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; ctx.textAlign = align; ctx.fillStyle = '#0a0810'; ctx.fillText(s, x + 2, y + 2); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }
/* HUD kiểu Bleach vs Naruto: chân dung tròn, thanh máu vàng cam bo tròn, đồng hồ số bạc, năng lượng ở góc dưới */
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function outlined(s, x, y, size, col, align = 'left') { ctx.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#1a0a10'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }
function face(id, dx, dy, sx, sy, sw, sh, dw, dh, flip) { // vẽ một phần ảnh võ sinh, lật khi cần cho mặt nhìn vào giữa
  const im = art(vsName(id)); if (!im.complete || !im.naturalWidth) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (flip) { ctx.translate(dx + dw, dy); ctx.scale(-1, 1); ctx.drawImage(im, sx, sy, sw, sh, 0, 0, dw, dh); }
  else ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}
/* mức 3: dòng điện chạy dọc thanh năng lượng, giật liên tục. Vẽ trong khung thanh (x, y, w, h) */
function electric(x, y, w, h, slot, tm, pulse, rev) {
  const fr = Math.floor(tm * 30); let q = fr * 7919 + slot * 104729; const rn = () => ((q = (q * 16807 + 11) % 2147483647) / 2147483647);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 1, y - 1, w + 2, h + 2); ctx.clip();
  ctx.fillStyle = `rgba(255,236,150,${.05 + .18 * pulse})`; ctx.fillRect(x, y, w, h); // cả thanh chớp nhẹ
  // xung điện chạy dọc thanh theo hướng nạp
  for (let k = 0; k < 2; k++) { const u = (tm * 1.6 + k * .5) % 1, px = rev ? x + w - u * w : x + u * w, gr = ctx.createRadialGradient(px, y + h / 2, 0, px, y + h / 2, 22);
    gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.35, 'rgba(255,235,140,.45)'); gr.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = gr; ctx.fillRect(px - 22, y, 44, h); }
  // hai luồng sét chạy suốt chiều dài thanh, đổi hình mỗi khung
  const bolt = (amp, seg) => { const pts = []; for (let i = 0; i <= seg; i++) pts.push([x + w * i / seg + (i && i < seg ? (rn() - .5) * 4 : 0), y + h / 2 + (i && i < seg ? (rn() - .5) * amp : (rn() - .5) * 3)]); return pts; };
  const stroke = (pts, wdt, col) => { ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.lineJoin = 'miter'; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); };
  for (let k = 0; k < 2; k++) { const pts = bolt(h * (k ? .7 : 1.1), 12 + (rn() * 6 | 0));
    if (k) { stroke(pts, 2.2, 'rgba(255,230,140,.35)'); stroke(pts, .9, 'rgba(255,250,220,.75)'); continue; } // luồng phụ mờ
    stroke(pts, 5, 'rgba(255,236,150,.35)'); stroke(pts, 2.6, 'rgba(255,244,190,.9)'); stroke(pts, 1.1, '#ffffff');
    for (let i = 2; i < pts.length - 2; i++) if (rn() < .15) { // nhánh rẽ ngắn
      let [bx, by] = pts[i]; const br = [[bx, by]], dir = rn() < .5 ? -1 : 1; for (let j = 0; j < 3; j++) { bx += (rn() - .3) * 6; by += dir * (1.5 + rn() * 2.5); br.push([bx, by]); }
      stroke(br, 1.8, 'rgba(255,236,150,.5)'); stroke(br, .8, '#fffbe8'); } }
  ctx.restore();
  // tia lửa điện văng khỏi mép thanh
  for (let i = 0; i < 3; i++) { if (rn() < .45) continue; const sx = x + rn() * w, up = rn() < .5, sy = up ? y - 1 : y + h + 1;
    ctx.strokeStyle = rn() < .5 ? '#fff6c0' : '#ffd23a'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (rn() - .5) * 6, sy + (up ? -1 : 1) * (2 + rn() * 4)); ctx.lineTo(sx + (rn() - .5) * 8, sy + (up ? -1 : 1) * (5 + rn() * 4)); ctx.stroke(); }
  ctx.lineWidth = 1;
}
function veKhien(s, x, y, w, h, r) { // thanh thủ: xanh khi còn nhiều, vàng dưới nửa, đỏ nháy khi sắp bể. Viền cam: đã thủ lì hơn 1 giây, viền đỏ nháy: hơn 2 giây, lúc này đỡ tốn gấp ba
  const m = s.me(), k = Math.max(0, Math.min(1, (m.khien ?? KHIEN.day) / KHIEN.day)), n = Math.round(w * k), be = m.beT > 0, nguy = k < .3, li = m.an === 'guard' && m.giuT > KHIEN.li ? m.giuT > KHIEN.bac[1][0] ? 2 : 1 : 0;
  ctx.fillStyle = be && T0 % 6 < 3 ? '#ffffff' : li === 2 ? T0 % 10 < 5 ? '#ff3a2a' : '#ffd0a0' : li ? '#ff9a2a' : '#14203a'; ctx.fillRect(x - (li ? 2 : 1), y - (li ? 2 : 1), w + (li ? 4 : 2), h + (li ? 4 : 2)); ctx.fillStyle = be ? '#7a1c1c' : '#0a1020'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = nguy ? T0 % 14 < 7 ? '#ff5a4a' : '#ffb0a0' : k < .5 ? '#ffd04a' : '#5ac8ff'; ctx.fillRect(r ? x : x + w - n, y, n, h); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(r ? x : x + w - n, y, n, 1);
}
function veCanh() { // đang chiếu ulti: thanh thủ của người bị đánh và lời nhắc phím, vẽ đè lên cảnh
  const q = CANH; if (!q || !SIDES[1]) return; const D = q.D, r = D.slot === 1, m = D.me(), giu = doUlti(D), X = r ? 800 - 24 - 130 : 24; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (q.ok) { veKhien(D, X, 26, 130, 5, r); if (giu) outlined('ĐANG ĐỠ', r ? 776 : 24, 46, 11, '#9fd8ff', r ? 'right' : 'left'); else if (isHuman(D.slot) && !q.da && T0 % 40 < 28) outlined('GIỮ THỦ ĐỂ ĐỠ · BẤM ĐÚNG LÚC TRÚNG ĐỂ HUỶ', r ? 776 : 24, 46, 10, '#ffe04a', r ? 'right' : 'left'); }
  ctx.restore();
}
function hud() {
  if (!SIDES[1]) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (NET.role === 'host') outlined(`Trễ: ${TRE.n} khung`, 400, 444, 9, '#cfd3dc', 'center'); // vẽ vào hình nên khách cũng thấy
  for (const s of SIDES) {
    const m = s.me(), r = s.slot === 1, col = s.nuoc() ? '#5fd8f0' : COLORS[s.id], X = x => r ? 800 - x : x, hp = Math.max(0, Math.min(1, m.hp / 1000));
    s.lag = s.lag == null || s.lag < hp ? hp : Math.max(hp, s.lag - .004); // máu vừa mất tụt chậm, hiện đỏ
    // thanh máu
    const bw = 220, bh = 10, bx = r ? 800 - 44 - bw : 44, by = 10;
    rrect(bx - 2, by - 2, bw + 4, bh + 4, 7); ctx.fillStyle = '#5e1c20'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#e0b048'; ctx.stroke();
    ctx.save(); rrect(bx, by, bw, bh, 5); ctx.clip(); ctx.fillStyle = '#3a1420'; ctx.fillRect(bx, by, bw, bh);
    const lw = Math.round(bw * s.lag), hw = Math.round(bw * hp);
    ctx.fillStyle = '#e8352b'; if (r) ctx.fillRect(bx, by, lw, bh); else ctx.fillRect(bx + bw - lw, by, lw, bh);
    const gr = ctx.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(.3, '#ffd04a'); gr.addColorStop(.62, '#ff9a2a'); gr.addColorStop(1, '#f2661c');
    ctx.fillStyle = gr; if (r) ctx.fillRect(bx, by, hw, bh); else ctx.fillRect(bx + bw - hw, by, hw, bh);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(bx + 4, by + 1, bw - 8, 2); ctx.restore();
    // chân dung tròn
    const cx = X(22), cy = 22;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 6.283); ctx.fillStyle = '#5e1c20'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#e0b048'; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 6.283); ctx.clip(); ctx.fillStyle = '#f2e4c8'; ctx.fillRect(cx - 18, cy - 18, 36, 36);
    const mid = matCua(s), hx = HEAD[mid]; face(mid, cx - 17, cy - 17, hx - 17, (HEADY[mid] || 0) + 2, 34, 34, 34, 34, (FACE[mid] > 0) === r); ctx.restore();
    veKhien(s, r ? 800 - 44 - 130 : 44, 24, 130, 4, r);
    // tên, dạng 2, sẵn sàng biến hình
    outlined(s.label + (s.nuoc() ? ' · HẢI THẦN' : m.form >= 2 ? ' · DẠNG ' + m.form : '') + (RULES.hp[s.slot] !== 100 ? ' · MÁU ' + RULES.hp[s.slot] + '%' : ''), r ? 800 - 46 : 46, 40, 10, col, r ? 'right' : 'left');
    if (s.route()) outlined('J+K BIẾN HÌNH', r ? 800 - 46 : 46, 52, 10, Date.now() % 600 < 300 ? '#ffe04a' : '#fff6e0', r ? 'right' : 'left');
    if (m.form === 3) s.codexHud(ctx, 46, 57, r);
    // góc dưới: chân dung nhỏ, cấp năng lượng, thanh năng lượng, thanh riêng dạng 1
    const px = r ? 800 - 8 - 20 : 8, py = 424;
    ctx.fillStyle = '#5e1c20'; ctx.fillRect(px - 2, py - 2, 24, 24); ctx.fillStyle = '#f2e4c8'; ctx.fillRect(px, py, 20, 20);
    ctx.save(); ctx.beginPath(); ctx.rect(px, py, 20, 20); ctx.clip(); face(mid, px, py, hx - 10, (THUMBY[mid] ?? HEADY[mid] ?? 0) + 2, 20, 20, 20, 20, (FACE[mid] > 0) === r); ctx.restore();
    const lv = Math.floor(m.en / 100), lx = r ? 800 - 34 - 14 : 34;
    ctx.fillStyle = '#5e1c20'; ctx.fillRect(lx - 2, py - 2, 18, 24); ctx.fillStyle = '#1a0a10'; ctx.fillRect(lx, py, 14, 20);
    outlined(String(lv), lx + 7, py + 15, 13, lv >= 3 ? '#fff6c0' : '#ffe04a', 'center');
    const ew = 100, eh = 6, ex = r ? 800 - 54 - ew : 54, ey = py + 12;
    ctx.fillStyle = '#5e1c20'; ctx.fillRect(ex - 2, ey - 2, ew + 4, eh + 4); ctx.fillStyle = '#1a0a10'; ctx.fillRect(ex, ey, ew, eh);
    const en = Math.round(ew * Math.max(0, Math.min(1, (m.en % 100) / 100 + (lv >= 3 ? 1 : 0))));
    const eg = ctx.createLinearGradient(0, ey, 0, ey + eh), full = lv >= 3, tm = performance.now() / 1000, pulse = .5 + .5 * Math.sin(tm * 6);
    if (full) { eg.addColorStop(0, '#ffd75a'); eg.addColorStop(.45, '#e0901a'); eg.addColorStop(1, '#7a3c04'); } else { eg.addColorStop(0, '#bff0ff'); eg.addColorStop(.5, '#38a8f0'); eg.addColorStop(1, '#1a62c8'); }
    ctx.fillStyle = eg; if (r) ctx.fillRect(ex + ew - en, ey, en, eh); else ctx.fillRect(ex, ey, en, eh);
    if (full) electric(ex, ey, ew, eh, s.slot, tm, pulse, r), ctx.strokeStyle = `rgba(255,226,106,${.45 + .5 * pulse})`, ctx.strokeRect(lx - 2.5, py - 2.5, 19, 25);
    if (m.form === 1 && (s.id === 'khuong' || s.id === 'aa') || s.id === 'apollo') { const k = Math.max(0, Math.min(1, m.ctx / 100)), mw = 60, mx = r ? 800 - 54 - mw : 54; // thanh biến hình riêng: Khương (3 AI đánh trúng), Apollo (thanh Giận; dạng 2 tụt dần)
      ctx.fillStyle = '#1a0a10'; ctx.fillRect(mx - 1, py + 2, mw + 2, 5); ctx.fillStyle = s.id === 'apollo' && m.form === 1 && s.seHai() ? '#4ab8f0' : col; const n = Math.round(mw * k); ctx.fillRect(r ? mx + mw - n : mx, py + 3, n, 3); if (s.id === 'aa') { ctx.fillStyle = '#ffffff'; ctx.fillRect(mx + mw / 2 - 1, py + 1, 2, 7); if (m.ctx >= 50) outlined('J+K BIẾN HÌNH', mx + mw / 2, py - 2, 9, Date.now() % 600 < 300 ? '#ffe04a' : '#ffffff', 'center'); } } // A À: vạch giữa là mốc 50 nộ
    supHud(s, r);
    // phá combo
    const key_ = r ? '/' : 'O';
    if (isHuman(s.slot) && inCombo(s)) { const tx = r ? 784 : 16, al = r ? 'right' : 'left'; if (m.brkCd > 0) outlined(`Phá combo: hồi ${Math.ceil(m.brkCd / 60)}s`, tx, 104, 13, '#b8c0d6', al); else if (m.en < BREAK.cost) outlined('Phá combo: thiếu 1 vạch', tx, 104, 13, '#b8c0d6', al); else outlined(`[${key_}] PHÁ COMBO`, tx, 104, 17, Date.now() % 500 < 250 ? '#ffffff' : '#9fe8ff', al); }
  }
  // đồng hồ số bạc + số hiệp thắng
  const sec = String(Math.max(0, Math.ceil(clock / 60))), so = art('so');
  if (!RULES.sec) outlined('∞', 400, 28, 28, '#ffffff', 'center');
  else if (so.complete && so.naturalWidth) { const x0 = 400 - sec.length * 8; ctx.imageSmoothingEnabled = true; for (let i = 0; i < sec.length; i++) ctx.drawImage(so, +sec[i] * 22, 0, 22, 40, x0 + i * 16, 3, 16, 29); ctx.imageSmoothingEnabled = false; }
  else outlined(sec, 400, 27, 22, '#ffffff', 'center');
  for (const s of SIDES) for (let i = 0; i < 2; i++) { const x = s.slot ? 412 + i * 12 : 388 - i * 12; ctx.beginPath(); ctx.arc(x, 40, 4, 0, 6.283); ctx.fillStyle = '#1a0a10'; ctx.fill(); ctx.beginPath(); ctx.arc(x, 40, 2.5, 0, 6.283); ctx.fillStyle = i < wins[s.slot] ? '#ffd23a' : '#3a4c5c'; ctx.fill(); }
  ctx.restore();
}
let T0 = 0;
/* lớp phủ nét cao: ảnh mẫu của vài võ sinh (Nha Trang) vẽ mặt mịn gấp đôi thân, sân 800x450 không đủ điểm để giữ mắt, kính.
 * Người nào ghi me().hd thì đầu được vẽ lại ở độ phân giải màn hình, đè đúng chỗ cái đầu trong sân.
 * Đang có hiệu ứng, chớp sáng, hai người dính nhau hay chiếu phim thì tắt lớp này để không đè lên thứ đang vẽ phía trước. */
let hdCv = null, hdCtx = null, hdOn = false;
function hdHeads(show) {
  const L = show ? SIDES.filter((s, i) => s.me().hd && s.hdHead) : [], far = SIDES.length < 2 || Math.abs(SIDES[0].me().x - SIDES[1].me().x) > (SIDES.some(s => s.id === 'thac' && s.me().form === 3) ? 105 : SIDES.some(s => s.id === 'thac' && s.me().form === 2) ? 80 : 62);
  const ok = L.length && far && !SIDES.some(s => s.cut() || s.ult() || s.flash > 8 || s.fx().some(f => !f.under)) && !SUPS.some(q => q && q.st);
  if (!ok) { if (hdOn) { hdCtx.setTransform(1, 0, 0, 1, 0, 0); hdCtx.clearRect(0, 0, hdCv.width, hdCv.height); hdOn = false; } return; }
  if (!hdCv) { hdCv = document.createElement('canvas'); hdCv.style.cssText = 'position:absolute;inset:0;pointer-events:none;image-rendering:auto'; cv.after(hdCv); hdCtx = hdCv.getContext('2d'); }
  const w = Math.max(800, Math.min(2400, Math.round((cv.clientWidth || 800) * (window.devicePixelRatio || 1)))), h = Math.round(w * 9 / 16);
  if (hdCv.width !== w || hdCv.height !== h) { hdCv.width = w; hdCv.height = h; }
  hdCtx.setTransform(1, 0, 0, 1, 0, 0); hdCtx.clearRect(0, 0, w, h); if (w > 1000) for (const s of L) { const h = s.me().hd, y = h.y; h.y = y + Math.round(CAMY) + chan(s.me()); s.hdHead(hdCtx, w / 800, s.me()); h.y = y; } hdOn = true;
}
const lopVe = s => { const n = s.me().an; return s.FREE.includes(n) ? 0 : HURTING.includes(n) ? 1 : 2; }; // người đang ra đòn vẽ sau cùng: tay và vũ khí không bị người trúng đòn che
function render() {
  T0++;
  const cine = SIDES.find(s => s.ult());
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (cine) { hdHeads(false); cine.ultDraw(); veCanh(); return; }
  // không rung hay zoom màn hình khi đánh thường; ultimate tự rung trong ultDraw ở trên
  const twos = SIDES.filter(s => s.me().form >= 2);
  const M0 = MAPS[mapIdx], star = winT > WIN_FADE ? champ() : null; flat = !!star || SIDES.some(s => s.cut()); const camY = flat ? 0 : Math.round(CAMY); if (star) CAMH = datAt(400);
  SIDES.forEach((q, i) => { const o = SIDES[1 - i].me(); for (const h of [q, SUPS[i]]) if (h && h.me()) h.me().lech = lift(o.x) - lift(h.me().x); }); // địch đứng cao thấp hơn mình bao nhiêu px, để chiêu trồi dưới chân địch vẽ đúng mặt đất
  SAN.wide(ctx, M0.id, CAM, camY + Math.round(CAMH), crowdHeat());
  // có người lên dạng: giữ nguyên cảnh, chỉ tối xuống và loang màu khí của người đó
  if (twos.length) { ctx.fillStyle = 'rgba(8,6,22,.3)'; ctx.fillRect(0, 0, 800, 450); for (const s of twos) { const x = s.me().x, y = 340 - s.me().alt + camY + chan(s.me()), k = ctx.createRadialGradient(x, y, 20, x, y, 380); const mau = s.nuoc() ? '#2e94d8' : COLORS[s.id]; k.addColorStop(0, mau + '70'); k.addColorStop(1, mau + '00'); ctx.fillStyle = k; ctx.fillRect(0, 0, 800, 450); } }
  const dark = Math.max(SIDES[0].dark, SIDES[1].dark);
  if (dark) { ctx.fillStyle = `rgba(10,8,18,${Math.min(.72, dark / 14)})`; ctx.fillRect(-20, -20, 840, 490); }
  ctx.save(); ctx.translate(0, camY);
  for (const s of star ? [star] : SIDES) { const m = s.me(), al = Math.max(0, Math.min(1, m.pose.al ?? 1)), w = Math.round(54 * (1 - Math.min(.5, m.alt / 500))), y = 411 + chan(m); ctx.fillStyle = `rgba(0,0,0,${.35 * al})`; ctx.fillRect(m.x - w | 0, y, w * 2, 4); ctx.fillStyle = s.slot ? `rgba(255,120,90,${.8 * al})` : `rgba(90,180,255,${.8 * al})`; ctx.fillRect(m.x - 22 | 0, y + 7, 44, 3); }
  ctx.restore(); if (star) star.winDraw(winT - WIN_FADE); else { if (introT > INTRO_SEG * 2) hud(); ctx.save(); ctx.translate(0, camY); // vẽ trước nhân vật, để nhảy cao không bị thanh máu che đầu
  for (const s of SIDES) onSan(s, s.under); const cutting = SIDES.some(s => s.cut()); if (!cutting) tam(0, () => { for (const q of SUPS) if (q && q.me()) onDat(q.me().x, q.under); });
  for (const s of [...SIDES].sort((a, b) => lopVe(a) - lopVe(b))) { const t = introT < INTRO_LEN ? introOf(s) : INTRO_LEN; onSan(s, () => { if (t > INTRO_SEG) s.body(); else if (t > 0) s.introDraw(t); }); }
  if (!cutting) tam(0, supDraw);
  const shot = SIDES.find(s => s.cut()); for (const s of shot ? [shot] : SIDES) onSan(s, s.over); // đang chiếu cảnh biến hình thì hiệu ứng bên kia không đè lên
  for (const s of SIDES) { const m = s.me(); if (m.hoiBao > 0 && isHuman(s.slot)) outlined('CHIÊU ĐANG HỒI ' + (m.hoiN / 60).toFixed(1) + 's', m.x, 412 - m.alt - 150 + chan(m), 11, '#9fe8ff', 'center'); if (m.stun3 > 0) { const y = 412 - m.alt - 150 + chan(m); text('CHOÁNG!', m.x, y - 22, 13, '#ffe68a', 'center'); for (let i = 0; i < 3; i++) { const q = T0 / 6 + i * 2.09, x = m.x + Math.cos(q) * 24, yy = y + Math.sin(q) * 7; ctx.fillStyle = i % 2 ? '#ffe68a' : '#ffffff'; ctx.fillRect(x - 1 | 0, yy - 5 | 0, 3, 11); ctx.fillRect(x - 5 | 0, yy - 1 | 0, 11, 3); } } }
  ctx.restore(); }
  if (!star) for (const s of SIDES) if (s.combo > 1) s.num(s.combo, s.slot ? 60 : 740, 120, 6);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const flash = Math.max(SIDES[0].flash, SIDES[1].flash);
  if (flash > 8) { ctx.fillStyle = `rgba(255,246,230,${Math.min(.75, (flash - 8) / 8)})`; ctx.fillRect(0, 0, 800, 450); }
  el('stage').classList.toggle('vao', introT < INTRO_LEN || !!star); if (introT < INTRO_LEN) introCam(); if (star) winCam(star);
  for (const s of SIDES) s.post();
  if (ended && !star) { const m = /^(K\.O\.|Hết giờ)/i.exec(ended), s = m ? m[1] : ended; CHU.viet(ctx, s, 400, 190, s.length > 8 ? 60 : s.length > 4 ? 84 : 124, { t: 180 - over, tre: 3, loe: 34 }); } // ai thắng thì xem chấm hiệp và cảnh chiến thắng
  if (winT) { const a = winT <= WIN_FADE ? winT / WIN_FADE : Math.max(1 - (winT - WIN_FADE) / 14, (winT - WIN_LEN + 14) / 14); if (a > 0) { ctx.fillStyle = `rgba(6,3,10,${Math.min(1, a)})`; ctx.fillRect(0, 0, 800, 450); } }
  hdHeads(introT >= INTRO_LEN && !winT);
}

/* ---------- giao diện: menu chính, chọn võ sinh, chọn sàn (ảnh trong assets/, vẽ pixel cỡ thật 800x450) ---------- */
const ART = {};
function art(n) { if (n === 'vs-thac3') n = 'vs-thac'; /* dạng 3 dùng chung chân dung với Thác */ if (!ART[n]) { const i = new Image(); i.src = 'assets/' + n + '.png' + (window.VER ? '?v=' + window.VER : ''); /* số phiên bản để trình duyệt không giữ ảnh cũ */ ART[n] = i; } return ART[n]; }
const okImg = i => i && i.complete && i.naturalWidth > 0;
const MAPS = [
  // nền, địa hình của từng sàn: WIDE ở cuối san.js
  { id: 'vo', name: 'Võ Đường CTTT', desc: 'Sân gạch giữa mái ngói, môn sinh cổ vũ theo trận' },
  { id: 'pho', name: 'Thành phố hoàng hôn', desc: 'Mái nhà cao thấp giữa phố vừa lên đèn' },
  { id: 'ktx', name: 'Sân thượng KTX', desc: 'Sân bóng rổ, bậc lên dàn bồn nước, dây phơi' },
  { id: 'server', name: 'Phòng Server', desc: 'Bục lõi AI ở giữa, dốc sắt xuống hai dãy tủ máy' },
  { id: 'truong', name: 'Sân trường UIT', desc: 'Đại học Công nghệ Thông tin, ĐHQG-HCM' },
  { id: 'hem', name: 'Hẻm Sài Gòn', desc: 'Hẻm nhỏ bậc cao bậc thấp, xe bánh mì, ghế nhựa' },
  { id: 'may', name: 'Đỉnh Linh Sơn', desc: 'Võ đài trên đỉnh, bậc đá đi xuống giữa biển mây' },
  { id: 'rong', name: 'Cầu Rồng Đà Nẵng', desc: 'Mặt cầu cong, rồng vàng phun lửa, pháo hoa' },
  { id: 'halong', name: 'Vịnh Hạ Long', desc: 'Mấy tấm bè cao thấp giữa vịnh lúc hoàng hôn' },
  { id: 'vutru', name: 'Trạm CTTT-01', desc: 'Bệ hạ cánh và hai dốc thép, Trái Đất ngay dưới chân' }
];
const COLS = 7; // số ô mỗi hàng ở lưới chọn võ sinh
let mapIdx = 0, scene = 'menu', menuSel = 0, menuGo = null /* chế độ vừa chốt, chờ máy quay tới tượng */, pick = null, overlay = null, uiT = 0;
/* sàn động (san.js): khán giả nóng dần khi có đòn trúng, nguội dần khi hai bên đứng nhìn nhau */
let heat = 0, heatHp = 0;
function crowdHeat() {
  const hp = SIDES[0].me().hp + SIDES[1].me().hp; if (hp < heatHp) heat = Math.min(1, heat + .12 + (heatHp - hp) / 400); heatHp = hp;
  return heat = over ? Math.max(heat, .9) : heat * .988;
}
// tâm đầu (theo trục ngang) trong ảnh assets/vs-*.png (tính trên ảnh gốc, chưa lật) và hướng mặt của ảnh đó; thêm võ sinh mới thì thêm một dòng
const HEAD = { khuong: 40, thac: 45, thac3: 45, nhut: 42, long: 46, rage: 27, khoi: 44, tuan: 42, khoa: 46, khoax: 47, nhiem: 30, apollo: 37, aa: 33, nguyen: 50, nguyen2: 77 }, HEADY = { nguyen: 2, nguyen2: 12, khuong: 4, nhut: 6, rage: 0, long: 6, khoi: 8 }, FACE = { khuong: 1, thac: 1, thac3: 1, nhut: -1, long: 1, rage: 1, khoi: 1, tuan: 1, khoa: 1, khoax: 1, nhiem: 1, apollo: 1, aa: 1, nguyen: 1, nguyen2: 1 };
const THUMBY = { aa: 17, apollo: 10, nguyen: 10, nguyen2: 20, khuong: 13, thac: 9, long: 10, rage: 9, nhiem: 14, khoax: 15, tuan: 9, khoa: 9 }; // ô chọn nhỏ: hạ khung xuống cho thấy mặt, không chỉ thấy tóc
const matCua = s => { if (s.id !== 'nguyen') return s.id; art('vs-nguyen2'); const m = s.me(); return m.form === 2 ? 'nguyen2' : 'nguyen'; }; // ô mặt trên thanh máu đổi theo dạng (Nguyên Nguyễn)
const VS_ALIAS = { thac3: 'thac' }, vsName = id => 'vs-' + (VS_ALIAS[id] || id); // dạng khác của cùng một người dùng chung ảnh
HEAD.thac3 = HEAD.thac; FACE.thac3 = FACE.thac;
const MENU = DIEN.IDS, MENU_DESC = { cpu: 'Một mình đấu với máy', '2p': 'Hai người chung một bàn phím', net: 'Tạo phòng, gửi mã cho bạn ở xa', watch: 'Ngồi xem hai máy đấu nhau', train: 'Đánh mộc nhân, tập combo thoải mái', keys: 'Phím, thủ, parry, chiêu của từng tướng, bài thử', opts: 'Máu, thời gian, âm thanh, hình ảnh' };
const MODE_NAME = { cpu: 'ĐẤU VỚI MÁY', '2p': 'HAI NGƯỜI', watch: 'MÁY ĐẤU MÁY', train: 'LUYỆN TẬP' };
function hushDom() { for (const k of ['say0', 'say1', 'name0', 'name1']) if (el(k)) el(k).textContent = ''; for (const k of ['dlg0', 'dlg1']) if (el(k)) el(k).style.display = 'none'; } // chữ nói/tên chiêu của trận trước không đè lên menu
function toMenu() { if (NET.role) netLeave(); hushDom(); if (window.AM) AM.leave(); scene = 'menu'; overlay = menuGo = null; pick = null; for (const k in held) held[k] = 0; }
// step: 0, 1 võ sinh của P1, P2 · 2, 3 hỗ trợ của P1, P2 · 4 sàn đấu
const newPick = () => ({ step: 0, cur: [IDS.indexOf(p1), Math.max(0, IDS.indexOf(p2))], cs: [IDS.length + 1, IDS.length + 1], sup: [null, null], chosen: [null, null], map: mapIdx });
/* Nhóm push bản mới trong lúc trang đang mở: file nhân vật tải lúc vào trận sẽ là bản mới, còn sân đấu vẫn là bản cũ, ghép vào nhau thì vỡ hình.
 * Nên trước mỗi trận so số phiên bản với version.txt (build.py ghi); có bản mới thì tải lại trang rồi vào thẳng trận vừa chọn. */
async function banMoi() {
  if (FROM_FILE || !window.VER || NET.role) return false; let v = '';
  try { const c = new AbortController(), h = setTimeout(() => c.abort(), 1500), r = await fetch('version.txt?t=' + Date.now(), { cache: 'no-store', signal: c.signal }); clearTimeout(h); if (r.ok) v = (await r.text()).trim(); } catch (e) { return false; }
  if (!/^\d{12,}$/.test(v) || v <= window.VER) return false;
  try { if (sessionStorage.getItem('ban') === v) return false; sessionStorage.setItem('ban', v); sessionStorage.setItem('vaotran', JSON.stringify({ luc: Date.now(), p1, p2, sps, mapIdx, mode })); } catch (e) { return false; } // mỗi phiên bản chỉ tải lại một lần
  const u = new URL(location.href); u.searchParams.set('ban', v); location.replace(u); return true;
}
let trip = null; // chuyến bay tới sàn đấu: done/of là số võ sinh và ảnh sàn đã nạp, ok là nạp xong hết
function launch() { // chốt chọn: nạp võ sinh trong lúc màn chờ bay tới hành tinh, drawLoad mở trận khi cả hai xong
  p1 = pick.chosen[0]; p2 = pick.chosen[1]; sps = [0, 1].map(i => pick.sup && pick.sup[i] || null); mapIdx = pick.map; scene = 'load'; ready = false;
  for (const k in stood) delete stood[k]; const L = trip = { done: 0, of: 3 + sps.filter(Boolean).length, bar: 0 };
  banMoi().then(moi => moi ? new Promise(() => { }) : start()).then(() => { L.ok = true; }).catch(e => { el('err').textContent = 'Không mở được sân đấu: ' + e.message; console.error(e); toMenu(); });
}
function uiKey(code, who = 'local') { // tiếng bấm: so trước và sau, có đổi gì mới kêu
  const look = () => [menuGo ? 'go' : scene, overlay, menuSel, optSel, pick && [pick.step, pick.map, pick.cur.join(), pick.chosen.join(), pick.cs].join('|'), RULES.hp.join() + RULES.sec + RULES.may, slowMo, !!STYLE.fast], a = look(), done = uiKey0(code, who), b = look(), diff = i => a[i] !== b[i];
  if (window.AM && done) { const step = q => q && +q.split('|')[0], back = ['KeyK', 'Escape', 'Backspace', 'Numpad2', 'Period'].includes(code); if (a.some((_, i) => diff(i))) AM.play(back && !diff(2) ? 'lui' : diff(0) || diff(1) || step(a[4]) !== step(b[4]) ? 'chot' : 'chon', { v: .7 }); if (b[0] === 'load' && diff(0)) AM.play('trong', { v: .9 }); }
  return done;
}
function uiKey0(code, who) {
  if (who === 'local' && overlay === 'join' && !NET.role) return joinKey(code);
  const up = ['KeyW', 'ArrowUp'].includes(code), dn = ['KeyS', 'ArrowDown'].includes(code), lf = ['KeyA', 'ArrowLeft'].includes(code), rt = ['KeyD', 'ArrowRight'].includes(code);
  const ok = ['KeyJ', 'Enter', 'Space', 'Numpad1', 'Comma'].includes(code), back = ['KeyK', 'Escape', 'Backspace', 'Numpad2', 'Period'].includes(code);
  if (!(up || dn || lf || rt || ok || back)) return false;
  if (scene === 'load') { if (ok) trip.skip = true; return true; }
  if (overlay === 'online') { if (up || dn) optSel = 1 - optSel; if (ok) { if (optSel === 0) { overlay = 'host'; netHost(); } else { overlay = 'join'; NET.input = ''; NET.msg = ''; } } if (back) overlay = null; return true; }
  if (overlay === 'host' || overlay === 'join') { if (back) { netLeave(); overlay = 'online'; } return true; }
  if (overlay === 'netmsg') { if (ok || back) overlay = null; return true; }
  if (overlay) {
    if (overlay === 'opts') { const o = OPTS; if (up) optSel = (optSel + o.length - 1) % o.length; if (dn) optSel = (optSel + 1) % o.length; if (ok || lf || rt) o[optSel][1](lf ? -1 : 1); }
    if (back) overlay = null; return true;
  }
  if (scene === 'menu') {
    if (menuGo || DIEN.skip()) return true;
    if (up || lf) menuSel = (menuSel + MENU.length - 1) % MENU.length; if (dn || rt) menuSel = (menuSel + 1) % MENU.length;
    if (ok) { const m = MENU[menuSel]; if (m === 'keys') { overlay = m; HUONGDAN.mo(); } else if (m === 'opts' || m === 'net') { overlay = m === 'net' ? 'online' : m; optSel = 0; } else menuGo = m; }
    return true;
  }
  if (scene === 'select') {
    const st = pick.step, n = IDS.length + 1;
    if (NET.role === 'host' && (st === 1 || st === 3) !== (who === 'net') && !(back && who === 'local')) return true; // online: khách chọn võ sinh và hỗ trợ của người 2, chủ phòng chọn phần người 1 và sàn
    if (back) { if (!st) toMenu(); else { pick.step--; if (st < 3) pick.chosen[st - 1] = null; else if (st < 5) pick.sup[st - 3] = null; } return true; } // lùi một bước, bỏ lựa chọn của bước đó
    if (st === 2 || st === 3) { // chọn người hỗ trợ: các võ sinh, ngẫu nhiên, hoặc không cần
      const k = IDS.length + 2, sl = st - 2; let c = pick.cs[sl];
      if (lf) c = (c + k - 1) % k; if (rt) c = (c + 1) % k; if (up && c - COLS >= 0) c -= COLS; if (dn && c + COLS < k) c += COLS; pick.cs[sl] = c;
      if (ok) { const free = IDS.filter(i => i !== pick.chosen[sl]), id = c === IDS.length ? free[Math.random() * free.length | 0] : c < IDS.length ? IDS[c] : null; if (id && id === pick.chosen[sl]) return true; pick.sup[sl] = id; pick.step++; }
      return true;
    }
    if (st < 2) {
      let c = pick.cur[st];
      if (lf) c = (c + n - 1) % n; if (rt) c = (c + 1) % n; if (up && c - COLS >= 0) c -= COLS; if (dn && c + COLS < n) c += COLS;
      pick.cur[st] = c;
      if (ok) { let id = c === IDS.length ? IDS.filter(i => i !== pick.chosen[0])[Math.random() * (IDS.length - (st ? 1 : 0)) | 0] : IDS[c];
        if (st === 1 && id === pick.chosen[0]) return true; // không chọn trùng người 1
        pick.chosen[st] = id; pick.step++; }
    } else {
      const k = MAPS.length; if (lf || up) pick.map = (pick.map + k - 1) % k; if (rt || dn) pick.map = (pick.map + 1) % k;
      if (ok) launch();
    }
    return true;
  }
  return false;
}
let optSel = 0;
const OPTS = [...RULE_ROWS.map(([n, f, get]) => [n + (n === 'Thời gian' ? ' mỗi hiệp' : ''), d => { f(d); saveRules(); }, get, 1]), ['Máy đấu', () => { RULES.may = RULES.may ? 0 : 1; saveRules(); }, () => RULES.may ? 'SUPER MASTER' : 'MẶC ĐỊNH', 1], ['Xem chậm (luyện tập)', () => { slowMo = !slowMo; }, () => slowMo], ['Âm lượng', d => window.AM && AM.step(d), () => window.AM ? AM.volume : '—', 1], ['Nhạc nền', d => window.AM && AM.stepNhac(d), () => window.AM ? AM.nhacTo : '—', 1], ['Khán giả, tiếng nền của sân', () => window.AM && AM.fans(), () => window.AM && !!AM.cfg.crowd], ['Vẽ nhanh cho máy yếu', () => { STYLE.fast = !STYLE.fast; }, () => !!STYLE.fast],
  ['Trả máu và thời gian về mặc định', () => { RULES.hp = [100, 100]; RULES.sec = 99; saveRules(); }, () => 'J', 2]];
function panel(x, y, w, h, on) { // khung gỗ sơn mài viền vàng, bốn góc đóng đinh
  ctx.fillStyle = '#14090e'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); ctx.fillStyle = on ? '#ffe04a' : '#c79a3a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = '#2c1118'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = '#421a20'; ctx.fillRect(x + 1, y + 1, w - 2, 2);
  for (const a of [x - 3, x + w - 3]) for (const b of [y - 3, y + h - 3]) { ctx.fillStyle = '#7a5418'; ctx.fillRect(a, b, 6, 6); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(a, b, 4, 4); }
}
let fadeOf = 'menu', fadeAt = -1e9;
function drawUI(ts) {
  uiT++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (window.AM && scene !== 'load') AM.nhac('menu');
  if (scene === 'load') return drawLoad(ts); if (scene === 'menu') drawMenu(ts); else drawSelect(ts);
  if (scene !== fadeOf) { fadeOf = scene; fadeAt = ts; }
  if (overlay) drawOverlay();
  if (ts - fadeAt < 350) { ctx.fillStyle = `rgba(6,4,12,${1 - (ts - fadeAt) / 350})`; ctx.fillRect(0, 0, 800, 450); }
}
function plate(y, now, tip = 'A/D xoay bệ') { // bảng tên dưới bệ xoay, hai mũi tên nhấp nhô
  const a = Math.round(Math.abs(Math.sin(now * 3)) * 4); ctx.globalAlpha = 1; panel(250, y, 300, 44);
  for (const d of [-1, 1]) { ctx.fillStyle = '#ffe04a'; for (let i = 0; i < 6; i++) ctx.fillRect(400 + d * (176 + a - i * 2) - 1, y + 21 - i * 2, 2, i * 4 + 2); }
  outlined(tip, 14, y + 38, 11, '#e8d8c0');
}
function drawMenu(ts) {
  if (overlay) DIEN.skip(); const q = DIEN.draw(ctx, ts, menuSel, menuGo ? 2 : overlay ? 1 : 0), m = MENU[q.i];
  const lg = art('logo'); if (q.logo > 0 && okImg(lg)) { ctx.globalAlpha = q.logo; ctx.drawImage(lg, 400 - lg.naturalWidth, 96, lg.naturalWidth * 2, lg.naturalHeight * 2); }
  if (q.bar > 0) {
    const y = 402 + Math.round((1 - q.bar) * 60); plate(y, q.now); outlined('J chọn', 786, y + 38, 11, '#e8d8c0', 'right');
    ctx.globalAlpha = q.text; const ch = art('menu-chu'); if (okImg(ch)) ctx.drawImage(ch, 180, q.i * 28, 180, 28, 310, y, 180, 28); outlined(MENU_DESC[m], 400, y + 37, 11, '#fff6e0', 'center');
  }
  ctx.globalAlpha = 1; if (menuGo && DIEN.near()) { mode = menuGo; menuGo = null; scene = 'select'; pick = newPick(); }
}
function drawTop(title, col) {
  ctx.fillStyle = '#2c1118'; ctx.fillRect(0, 0, 800, 36); ctx.fillStyle = '#c79a3a'; ctx.fillRect(0, 35, 800, 2); ctx.fillStyle = '#14090e'; ctx.fillRect(0, 37, 800, 2);
  outlined(title, 20, 25, 17, col); outlined(NET.role === 'host' ? 'ĐẤU ONLINE · PHÒNG ' + NET.code : MODE_NAME[mode] || '', 780, 24, 12, '#ffe04a', 'right');
}
const mini = document.createElement('canvas'); mini.width = 144; mini.height = 81;
function drawMaps(ts) { // chọn sàn: mỗi sàn một hành tinh trên quỹ đạo, khung nhỏ góc trên cho xem trước sàn
  const q = DIEN.spin(ts, pick.map), m = MAPS[q.i]; if (q.clear === 1) DIEN.warm();
  { const cam = Math.sin(uiT / 260) * 300; SAN.wide(ctx, m.id, cam, Math.round(SAN.dat(m.id, cam)), .3); }
  const g = mini.getContext('2d'); g.drawImage(cv, 0, 0, 144, 81); g.fillStyle = `rgba(14,8,20,${1 - q.clear})`; g.fillRect(0, 0, 144, 81);
  DIEN.space(ctx, q); panel(14, 50, 152, 89); ctx.drawImage(mini, 18, 54); drawTop('CHỌN SÀN', '#fff6e0');
  const team = sl => CHARS[pick.chosen[sl]].name + (pick.sup[sl] ? ' + ' + CHARS[pick.sup[sl]].name : ''); outlined(team(0), 384, 24, 12, COLORS[pick.chosen[0]], 'right'); outlined('VS', 400, 24, 11, '#fff6e0', 'center'); outlined(team(1), 416, 24, 12, COLORS[pick.chosen[1]]);
  plate(402, q.now, 'A/D đổi hành tinh'); outlined('J vào trận · K quay lại', 786, 440, 11, '#e8d8c0', 'right');
  ctx.globalAlpha = q.clear; outlined(m.name, 400, 421, 16, '#ffe04a', 'center'); outlined(m.desc, 400, 439, 10, '#fff6e0', 'center'); ctx.globalAlpha = 1;
}
function drawLoad(ts) { // màn chờ: bay tới hành tinh của sàn, thanh tải chạy theo số võ sinh nạp xong, ngắn nhất 2 giây (J bỏ qua)
  const L = trip, m = MAPS[mapIdx], t = (ts - (L.at ||= ts)) / 1000; L.bar = Math.min(L.ok ? 1 : L.done / L.of * .95, L.skip ? 1 : t / 2, L.bar + Math.min(50, ts - last) / 400); if (L.bar >= 1) L.end ||= ts;
  const go = L.end ? Math.min(1, (ts - L.end) / 420) : 0, u = 1 - (1 - Math.min(1, t / 2)) ** 3; DIEN.fly(ctx, mapIdx, ts / 1000, 142 + 4 * u + 250 * go ** 3, 47 + 11 * u + 270 * go ** 3, Math.min(1, t) + go * 2);
  drawTop('VÀO TRẬN', '#fff6e0'); outlined(m.name, 400, 66, 24, '#ffe04a', 'center');
  [p1, p2].forEach((id, sl) => { const r = sl === 1, al = r ? 'right' : 'left', tx = r ? 780 : 20, s = sps[sl]; if (s) stand(s, sl, true, true, ts); stand(id, sl, false, true, ts); panel(r ? 606 : 10, 388, 184, 34); outlined(CHARS[id].name, tx, s ? 403 : 410, 14, COLORS[id], al); if (s) outlined('Hỗ trợ: ' + CHARS[s].name, tx, 417, 10, COLORS[s], al); });
  panel(220, 396, 360, 18); ctx.fillStyle = '#14090e'; ctx.fillRect(224, 400, 352, 10); const w = Math.floor(L.bar * 44) * 8; ctx.fillStyle = '#d0942e'; ctx.fillRect(224, 400, w, 10); ctx.fillStyle = '#ffe07a'; ctx.fillRect(224, 400, w, 4);
  outlined(L.ok ? 'Sẵn sàng!' : `Đang gọi võ sinh ${Math.min(L.of, L.done + 1)}/${L.of}`, 400, 432, 12, '#fff6e0', 'center');
  if (go) { ctx.fillStyle = `rgba(${DIEN.air(mapIdx)},${go ** 2})`; ctx.fillRect(0, 0, 800, 450); } if (go === 1) { ready = true; scene = 'fight'; }
}
const stood = {}; // võ sinh vừa đổi ở từng chỗ đứng thì bước vào từ mép màn
function stand(id, sl, back, sure, ts) { // võ sinh cỡ thật ở góc dưới, mặt nhìn vào giữa. back: người hỗ trợ, đứng sau lưng, lùi vào trong và tối hơn
  const im = art(vsName(id)); if (!okImg(im)) return; const r = sl === 1, k = sl + (back ? 2 : 0); if (!stood[k] || stood[k].id !== id) stood[k] = { id, at: ts };
  const u = Math.min(1, (ts - stood[k].at) / 220), w = im.naturalWidth, h = im.naturalHeight, cx = (back ? 50 : 122) - Math.round((1 - u) ** 2 * 40), x = (r ? 800 - cx : cx) - (w >> 1), y = (back ? 378 : 386) - h;
  ctx.save(); ctx.globalAlpha = u * (sure ? 1 : .8); if (back) ctx.filter = 'brightness(.72)'; if ((FACE[id] > 0) === r) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); } else ctx.drawImage(im, x, y); ctx.restore();
}
function drawSelect(ts) {
  if (pick.step === 4) return drawMaps(ts); DIEN.warm(); if (uiT % 4 === 0) SAN.warm();
  SAN.draw(ctx, 0, undefined, true); ctx.fillStyle = 'rgba(24,9,14,.5)'; ctx.fillRect(0, 0, 800, 450);
  const sup = pick.step > 1; drawTop(sup ? 'CHỌN HỖ TRỢ' : 'CHỌN VÕ SINH', sup ? '#ffe04a' : '#fff6e0');
  // hai đội ở hai góc dưới: hỗ trợ đứng sau lưng võ sinh chính, bảng tên dưới chân
  for (const sl of [0, 1]) {
    const r = sl === 1, on = pick.step === sl, son = pick.step === sl + 2, id = pick.chosen[sl] || on && IDS[pick.cur[sl]], pointed = son ? IDS[pick.cs[sl]] : pick.sup[sl], sid = pointed === id ? null : pointed, any = pick.cs[sl] === IDS.length;
    const px = r ? 606 : 10, tx = r ? 780 : 20, al = r ? 'right' : 'left'; panel(px, 388, 184, 34, on || son);
    if (sid) stand(sid, sl, true, !son, ts); else delete stood[sl + 2]; if (id) stand(id, sl, false, !on, ts); else delete stood[sl];
    outlined(id ? CHARS[id].name : on ? 'Ngẫu nhiên' : '…', tx, 403, 14, id ? COLORS[id] : '#fff6e0', al); outlined(sideName(r), r ? 616 : 184, 403, 10, r ? '#9fb3d6' : '#ff6a5a', r ? 'left' : 'right');
    if (pick.step >= sl + 2) outlined('Hỗ trợ: ' + (sid ? CHARS[sid].name : son && any ? 'ngẫu nhiên' : pointed ? '…' : 'không'), tx, 417, 10, sid ? COLORS[sid] : '#d8d2e4', al);
  }
  // lưới võ sinh: thêm người mới vào CHARS là lưới tự dài thêm
  const T = 68, G = 6, gx = 400 - (COLS * T + (COLS - 1) * G) / 2, gy = 52, n = IDS.length + 1, rows = Math.ceil((sup ? n + 1 : n) / COLS); // bước hỗ trợ có thêm ô KHÔNG CẦN
  panel(gx - 8, gy - 8, COLS * (T + G) - G + 16, rows * (T + G) - G + 16, true);
  for (let i = 0; i < rows * COLS; i++) {
    const x = gx + (i % COLS) * (T + G), y = gy + Math.floor(i / COLS) * (T + G);
    if (i === n && sup) { ctx.fillStyle = '#2a1218'; ctx.fillRect(x, y, T, T); outlined('KHÔNG', x + T / 2, y + 32, 12, '#fff6e0', 'center'); outlined('CẦN', x + T / 2, y + 48, 12, '#fff6e0', 'center'); supCursor(i, x, y, T); continue; }
    if (i >= n) { ctx.strokeStyle = '#6b4030'; ctx.setLineDash([3, 3]); ctx.strokeRect(x + .5, y + .5, T - 1, T - 1); ctx.setLineDash([]); continue; }
    ctx.fillStyle = '#2a1218'; ctx.fillRect(x, y, T, T);
    if (i < IDS.length) { const id = IDS[i]; ctx.save(); ctx.beginPath(); ctx.rect(x, y, T, T); ctx.clip(); face(id, x + 1, y + 1, HEAD[id] - 11, 1 + (THUMBY[id] ?? HEADY[id] ?? 0), 22, 22, 66, 66, FACE[id] < 0); ctx.restore(); ctx.fillStyle = COLORS[id]; ctx.fillRect(x, y + T - 3, T, 3); }
    else outlined('?', x + T / 2, y + 46, 34, '#ffe04a', 'center');
    if (sup) { if (IDS[i] === pick.chosen[pick.step - 2]) { ctx.fillStyle = 'rgba(24,9,14,.7)'; ctx.fillRect(x, y, T, T); } supCursor(i, x, y, T); continue; }
    for (const sl of [0, 1]) if ((pick.step === sl && pick.cur[sl] === i) || (pick.chosen[sl] && IDS[i] === pick.chosen[sl])) {
      const c = sl ? '#9fb3d6' : '#ff4a3a', blink = pick.step === sl && uiT % 30 < 15; ctx.strokeStyle = blink ? '#ffffff' : c; ctx.lineWidth = 3; ctx.strokeRect(x - 1.5, y - 1.5, T + 3, T + 3); ctx.lineWidth = 1;
      ctx.fillStyle = c; ctx.fillRect(sl ? x + T - 16 : x, y - 8, 16, 8); outlined(sl ? (mode === '2p' ? 'P2' : 'CPU') : 'P1', sl ? x + T - 8 : x + 8, y - 1, 7, '#fff', 'center');
    }
  }
  if (sup) supPanel(230, gy + rows * (T + G) + 14, 340);
  const hint = NET.role === 'host' && (pick.step === 1 || pick.step === 3) ? `Khách đang chọn ${sup ? 'hỗ trợ' : 'võ sinh'} (A/D/W/S, J chốt)` : 'A/D/W/S chọn · J chốt · K quay lại';
  ctx.fillStyle = '#2c1118'; ctx.fillRect(0, 430, 800, 20); ctx.fillStyle = '#c79a3a'; ctx.fillRect(0, 429, 800, 1); outlined(hint, 400, 444, 11, '#d8d2e4', 'center');
}
function drawOverlay() {
  if (overlay === 'keys') return; // bảng hướng dẫn là HTML, nằm ở huong-dan.js
  ctx.fillStyle = 'rgba(8,4,12,.6)'; ctx.fillRect(0, 0, 800, 450);
  const w = 520, x = 140, y = 60, h = 330; panel(x, y, w, h);
  if (overlay === 'online') {
    outlined('ĐẤU ONLINE', 400, y + 34, 18, '#ffe04a', 'center');
    outlined('Mỗi người chơi trên máy mình, ai cũng dùng phím của người 1.', 400, y + 62, 12, '#d8d2e4', 'center');
    [['TẠO PHÒNG', 'Bạn chạy trận đấu, gửi mã phòng cho bạn mình'], ['VÀO PHÒNG', 'Nhập mã phòng bạn mình gửi']].forEach(([a, b], i) => { const yy = y + 120 + i * 70; if (i === optSel) { ctx.fillStyle = 'rgba(255,200,74,.15)'; ctx.fillRect(x + 40, yy - 26, w - 80, 52); }
      outlined(a, 400, yy, 18, i === optSel ? '#ffe04a' : '#fff6e0', 'center'); outlined(b, 400, yy + 18, 11, '#a3a3ad', 'center'); });
    outlined('W/S chọn · J chốt · K quay lại', 400, y + h - 16, 11, '#a3a3ad', 'center'); return;
  }
  if (overlay === 'host') {
    outlined('TẠO PHÒNG', 400, y + 34, 18, '#ffe04a', 'center'); outlined('Gửi mã này cho bạn mình:', 400, y + 80, 13, '#d8d2e4', 'center');
    outlined(NET.code || '····', 400, y + 150, 64, '#ffe04a', 'center');
    outlined(NET.copied ? 'Đã chép link mời, dán gửi cho bạn là vào thẳng' : 'Bấm C để chép link mời', 400, y + 190, 12, NET.copied ? '#7cff9a' : '#fff6e0', 'center');
    outlined(NET.msg, 400, y + 232, 13, '#9fe8ff', 'center');
    outlined('Để tab game mở trong lúc chơi, ẩn tab là trận dừng', 400, y + 262, 11, '#a3a3ad', 'center');
    outlined('K huỷ phòng', 400, y + h - 16, 11, '#a3a3ad', 'center'); return;
  }
  if (overlay === 'join') {
    outlined('VÀO PHÒNG', 400, y + 34, 18, '#ffe04a', 'center'); outlined('Gõ mã phòng 4 ký tự rồi bấm Enter:', 400, y + 80, 13, '#d8d2e4', 'center');
    for (let i = 0; i < 4; i++) { const bx = 400 - 118 + i * 60; ctx.fillStyle = '#1a0a10'; ctx.fillRect(bx, y + 104, 50, 60); ctx.strokeStyle = i === NET.input.length && !NET.role ? '#ffe04a' : '#8a6030'; ctx.lineWidth = 2; ctx.strokeRect(bx + 1, y + 105, 48, 58); ctx.lineWidth = 1; outlined(NET.input[i] || '', bx + 25, y + 152, 34, '#fff6e0', 'center'); }
    outlined(NET.msg, 400, y + 210, 13, NET.bad ? '#ff8a6a' : '#9fe8ff', 'center');
    outlined('Vào rồi: dùng phím người 1 (A/D, W/S, J K L U I O) · Esc rời phòng', 400, y + 240, 11, '#a3a3ad', 'center');
    outlined(NET.role ? 'K huỷ' : 'Enter vào · Esc quay lại', 400, y + h - 16, 11, '#a3a3ad', 'center'); return;
  }
  if (overlay === 'netmsg') { outlined('ĐẤU ONLINE', 400, y + 34, 18, '#ffe04a', 'center'); outlined(NET.msg, 400, y + 160, 15, '#fff6e0', 'center'); outlined('J hoặc K để đóng', 400, y + h - 16, 11, '#a3a3ad', 'center'); return; }
  outlined('CÀI ĐẶT', 400, y + 34, 18, '#ffe04a', 'center');
  OPTS.forEach(([n, , get, kind], i) => { const yy = y + 64 + i * 25.5, on = i === optSel; if (on) { ctx.fillStyle = 'rgba(255,200,74,.15)'; ctx.fillRect(x + 20, yy - 18, w - 40, 25); }
    outlined(n, x + 36, yy, 14, on ? '#ffe04a' : '#fff6e0'); const v = get();
    if (kind) outlined(kind === 1 && on ? '◀ ' + v + ' ▶' : v, x + w - 36, yy, 14, on ? '#ffe04a' : '#9fe8ff', 'right'); else outlined(v ? 'BẬT' : 'TẮT', x + w - 36, yy, 14, v ? '#7cff9a' : '#a3a3ad', 'right'); });
  outlined('W/S chọn · A/D hoặc J đổi · K quay lại · M tắt, mở tiếng', 400, y + h - 16, 11, '#a3a3ad', 'center');
}


/* ---------- đấu online (WebRTC qua PeerJS): chủ phòng chạy trận và gửi hình canvas sang khách, khách gửi phím về ---------- */
const NET = { role: null, peer: null, conn: null, code: '', input: '', msg: '', bad: 0, copied: 0, sent: '' };
const PFX = 'vo-duong-cttt-v1-', CODE_CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function peerLib() {
  return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'peerjs.min.js' + (window.VER ? '?v=' + window.VER : ''); s.onload = ok; s.onerror = () => no(new Error('Không tải được thư viện kết nối, kiểm tra mạng')); document.head.appendChild(s); });
}
// máy chủ STUN để hai máy tìm đường đến nhau; TURN (khai báo trong turn.js) để chuyển tiếp khi mạng chặn kết nối thẳng
let ICE = null;
async function iceServers() {
  if (ICE) return ICE;
  let turn = window.TURN_SERVERS || [];
  if (window.TURN_API) try { turn = turn.concat(await (await fetch(window.TURN_API)).json()); } catch (e) {}
  return ICE = [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }, ...turn];
}
async function peerOpts() { return Object.assign({ config: Object.assign({ iceServers: await iceServers() }, /[?&]relay\b/.test(location.search) ? { iceTransportPolicy: 'relay' } : {}) }, window.PEER_OPTS || {}); } // ?relay: ép đi qua TURN để thử
function netSend(d) { try { if (NET.conn && NET.conn.open) NET.conn.send(d); } catch (e) {} }
function netLeave() {
  netSend({ t: 'bye' }); const p = NET.peer; NET.role = null; NET.conn = null; NET.peer = null; NET.copied = 0;
  setTimeout(() => { try { p && p.destroy(); } catch (e) {} }, 200);
  const v = el('net'); if (v) { v.srcObject = null; v.remove(); } badge(-1); if (window.AM) AM.untrack();
  for (const k in held) if (k.startsWith('R:')) held[k] = 0; dungTre();
}
function netFail(msg) { const was = NET.role; netLeave(); hushDom(); if (window.AM) AM.leave(); scene = 'menu'; pick = menuGo = null; NET.msg = msg; NET.bad = 1; overlay = was === 'guest-wait' ? 'join' : 'netmsg'; }
function netHost() {
  NET.role = 'host-wait'; NET.code = Array.from({ length: 4 }, () => CODE_CH[Math.random() * CODE_CH.length | 0]).join(''); NET.msg = 'Đang mở phòng…'; NET.copied = 0;
  setTimeout(() => { if (NET.role === 'host-wait' && !(NET.peer && NET.peer.open)) NET.msg = 'Chưa kết nối được máy chủ ghép phòng, tải lại trang rồi tạo lại'; }, 12000);
  peerLib().then(peerOpts).then(o => {
    if (NET.role !== 'host-wait') return;
    const p = NET.peer = new Peer(PFX + NET.code, o);
    p.on('open', () => { NET.msg = 'Đang chờ bạn vào phòng…'; });
    p.on('error', e => { if (e.type === 'unavailable-id') { p.destroy(); NET.role = null; netHost(); } else if (NET.role) netFail('Lỗi kết nối (' + e.type + ')'); });
    p.on('connection', c => {
      if (NET.conn) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 400); }); return; }
      NET.conn = c;
      c.on('open', () => {
        NET.role = 'host'; NET.sent = ''; overlay = null; mode = '2p'; scene = 'select';
        pick = newPick(); dungTre(); hoiTham(); TRE.hen = setInterval(hoiTham, 1000);
        const st = el('c').captureStream(60); for (const t of st.getVideoTracks()) try { t.contentHint = 'detail'; } catch (e) {} // giữ đủ 800x450 cho nét pixel
        try { const am = window.AM && AM.track(); if (am) st.addTrack(am); } catch (e) {} // tiếng đi kèm hình
        const call = p.call(c.peer, st), tune = (n = 0) => {
          const pc = call && call.peerConnection; if (!pc || pc.connectionState !== 'connected') { if (n < 100) setTimeout(() => tune(n + 1), 200); return; }
          for (const sd of pc.getSenders()) if (sd.track && sd.track.kind === 'video') { const q = sd.getParameters(); q.degradationPreference = 'maintain-resolution'; if (!q.encodings || !q.encodings.length) q.encodings = [{}]; q.encodings[0].maxBitrate = 6e6; q.encodings[0].maxFramerate = 60; q.encodings[0].scaleResolutionDownBy = 1; sd.setParameters(q).catch(() => {}); }
        }; tune();
      });
      c.on('data', d => { if (d && d.t === 'k') netKey(String(d.c), !!d.d); if (d && d.t === 'q') traLoi(d.n); if (d && d.t === 'bye') netFail('Bạn kia đã rời phòng'); });
      c.on('close', () => { if (NET.role === 'host') netFail('Bạn kia đã rời phòng'); });
    });
  }).catch(e => netFail(e.message));
}
function netJoin(code) {
  NET.role = 'guest-wait'; NET.code = code; NET.msg = 'Đang vào phòng ' + code + '…'; NET.bad = 0; overlay = 'join'; NET.input = code;
  const myTry = NET.try = (NET.try || 0) + 1; setTimeout(() => { if (NET.role === 'guest-wait' && NET.try === myTry && !(NET.peer && NET.peer.open)) netFail('Không kết nối được máy chủ ghép phòng, tải lại trang rồi thử lại'); }, 12000);
  peerLib().then(peerOpts).then(o => {
    if (NET.role !== 'guest-wait') return;
    const p = NET.peer = new Peer(o);
    p.on('open', () => {
      const c = NET.conn = p.connect(PFX + code, { reliable: true });
      c.on('open', () => { NET.linked = 1; NET.msg = 'Đã kết nối, đang nhận hình…'; });
      c.on('data', d => { if (!d) return; if (d.t === 'p') return netSend({ t: 'q', n: d.n }); if (d.t === 'full') netFail('Phòng ' + code + ' đã đủ 2 người'); if (d.t === 'bye') netFail('Chủ phòng đã đóng phòng'); if (d.t === 's') badge(d.s === 'fight' ? 1 : -1); if (d.t === 'r') toast(CAMR, 1800); });
      c.on('close', () => { if (NET.role) netFail('Mất kết nối với chủ phòng'); });
      NET.msg = 'Đã thấy phòng ' + code + ', đang nối hai máy…'; NET.linked = 0;
      setTimeout(() => { if (NET.role === 'guest-wait') netFail(NET.linked ? 'Đã nối nhưng không nhận được hình từ chủ phòng' : (window.TURN_SERVERS || []).length || window.TURN_API ? 'Không nối được hai máy, thử đổi mạng (wifi khác, 4G)' : 'Mạng hai bên chặn kết nối thẳng, cần máy chủ chuyển tiếp (TURN)'); }, 25000);
    });
    p.on('call', call => { call.answer(); call.on('stream', st => showVideo(st)); });
    p.on('error', e => { if (NET.role) netFail(e.type === 'peer-unavailable' ? 'Không có phòng ' + code + ', kiểm tra lại mã' : 'Lỗi kết nối (' + e.type + ')'); });
  }).catch(e => netFail(e.message));
}
function showVideo(st) {
  let v = el('net');
  if (!v) { v = document.createElement('video'); v.id = 'net'; v.autoplay = v.playsInline = v.muted = true; v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;background:#000;z-index:3'; el('stage').appendChild(v); }
  v.srcObject = st; v.volume = window.AM ? Math.max(.05, AM.cfg.vol / 100) : 1; v.muted = !!(window.AM && AM.cfg.mute); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); addEventListener('keydown', () => { v.muted = !!(window.AM && AM.cfg.mute); }, { once: true }); }); // trình duyệt chưa cho phát tiếng thì phát câm trước, bấm phím là có tiếng
  if (window.AM) AM.nhac(null); // tiếng và nhạc đã đi kèm hình của chủ phòng
  NET.role = 'guest'; overlay = null; hushDom();
}
function joinKey(code) {
  const m = /^(Key|Digit|Numpad)([A-Z0-9])$/.exec(code);
  if (m && NET.input.length < 4) { const ch = m[2] === '0' ? 'O' : m[2] === '1' ? 'I' : m[2]; NET.input += ch; NET.bad = 0; NET.msg = ''; }
  else if (code === 'Backspace') NET.input = NET.input.slice(0, -1);
  else if (code === 'Enter' || code === 'NumpadEnter') { if (NET.input.length === 4) netJoin(NET.input); else { NET.msg = 'Mã phòng có 4 ký tự'; NET.bad = 1; } }
  else if (code === 'Escape') overlay = 'online';
  else return false;
  return true;
}
function netKey(code, down) { // phím của khách, chạy trên máy chủ phòng
  const c = 'R:' + code;
  if (!down) { held[c] = 0; return; }
  if (held[c]) return; held[c] = 1; nhanThu(c);
  if (scene === 'select') { if (pick && (pick.step === 1 || pick.step === 3)) uiKey(code, 'net'); return; }
  if (scene !== 'fight' || !ready || !SIDES[1]) return;
  if (code === 'KeyR') { if (over) nextRound(); else netSend({ t: 'r' }); return; } // giữa trận thì chỉ nhắc, dòng nhắc hiện trên máy khách
  phimCanh(1, c);
  if (over || introT < INTRO_LEN || SIDES.some(s => s.cut() || s.ult())) return;
  press(1, c);
}
function badge(slot) { // chữ "BẠN" dưới chân dung của mình, chỉ hiện trên máy mình (không nằm trong hình gửi đi)
  let b = el('ban');
  if (slot < 0) { if (b) b.style.display = 'none'; return; }
  if (!b) { b = document.createElement('div'); b.id = 'ban'; b.textContent = '▲ BẠN'; b.style.cssText = 'position:absolute;top:15.5%;padding:1px 7px;background:#ffe04a;color:#241a08;font:800 clamp(9px,1.3vw,14px) "Segoe UI",system-ui,sans-serif;border:2px solid #1a0a10;z-index:4;pointer-events:none'; el('stage').appendChild(b); }
  b.style.display = 'block'; b.style.left = slot ? 'auto' : '1%'; b.style.right = slot ? '1%' : 'auto';
}
addEventListener('keydown', e => { if (overlay === 'host' && e.code === 'KeyC' && NET.code) { const u = location.origin + location.pathname + '?phong=' + NET.code; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { NET.copied = 1; }).catch(() => { NET.msg = u; }); } });

/* ---------- mở trận ---------- */
/* chốt cuối trước khi vào trận: vẽ thử từng võ sinh lên khung trống, ai không hiện thì nạp lại (tối đa 3 lần) */
function thayNguoi(s) { if (FROM_FILE) return true; /* mở bằng file: ảnh nền lấy từ ổ đĩa làm trình duyệt cấm đọc điểm ảnh của cv, thử là làm hỏng luôn THU */ ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, 800, 450); let ok = true; try { const m = s.me(), al = m.pose.al; m.pose.al = 1; m.draw(); m.pose.al = al; ok = coHinh(cv, 800, 450); } catch (e) { ok = false; } ctx.restore(); return ok; }
async function start() {
  SIDES.length = 0; held.length = 0; wins = [0, 0];
  const L = trip, one = (id, slot) => loadChar(id, slot).then(s => { if (L) L.done++; return s; }), list = await Promise.all([one(p1, 0), one(p2, 1), ...sps.map((id, i) => id ? one(id, 2 + i) : null), SAN.load(MAPS[mapIdx].id).then(() => { if (L) L.done++; })]);
  SIDES.push(...list.slice(0, 2)); SUPS[0] = list[2]; SUPS[1] = list[3]; spawn();
  for (let n = 0; n < 3; n++) { const hong = SIDES.filter(s => !thayNguoi(s)); if (!hong.length) break; console.warn('Nạp lại hình:', hong.map(s => s.id).join()); await new Promise(r => setTimeout(r, 200 * (n + 1))); for (const s of hong) SIDES[s.slot] = await loadChar(s.id, s.slot); spawn(); }
  render(); buttons();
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
  [0, 1].forEach(i => mk(`HT${i + 1}: ${sps[i] ? CHARS[sps[i]].name : 'không'} ⟳`, () => { const L = [null, ...IDS.filter(q => q !== [p1, p2][i])]; sps[i] = L[(L.indexOf(sps[i]) + 1) % L.length]; reload(); }));
  mk('Về menu (Esc)', toMenu); mk('Đấu lại (R)', dauLai); if (mode !== 'train') return; mk('Nạp đầy cả hai (3)', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit3' })) && (held.Digit3 = 0)); mk('Xem chậm (T)', () => { slowMo = !slowMo; buttons(); }, slowMo);
}
/* đấu nhanh không vẽ, dùng để cân bằng: simulate(100) trong console */
function simulate(n) {
  const keep = mode; mode = 'watch'; const zero = () => ({ [p1]: 0, [p2]: 0 }), out = { win: { ...zero(), hoa: 0 }, sec: 0, dmg: zero(), form2: zero(), ult: zero(), top: { [p1]: {}, [p2]: {} } };
  for (let k = 0; k < n; k++) {
    spawn(); introT = INTRO_LEN; stats = { dmg: [0, 0], by: [{}, {}] }; const seen = [0, 0], ul = [0, 0]; let f = 0;
    while (!over && f++ < 12000) { tick(); for (const s of SIDES) { if (s.me().form === 2) seen[s.slot] = 1; if (s.ult() && !ul[s.slot]) { ul[s.slot] = 1; out.ult[s.id]++; } } }
    const [a, b] = SIDES.map(s => s.me().hp); out.win[a === b ? 'hoa' : SIDES[a > b ? 0 : 1].id]++; out.sec += (fullClock() - clock) / 60 / n;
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
/* khán giả theo sàn: võ đường, cổng trường đông; hẻm, cầu Rồng vừa; sân thượng ít; trên mây, giữa vịnh, ngoài vũ trụ thì không có ai */
const FANS = { vo: 1, truong: .8, hem: .6, rong: .7, ktx: .4, pho: .3 };
const hear = () => { if (window.AM && SIDES[1]) AM.watch(SIDES, { intro: introT, introLen: INTRO_LEN, seg: INTRO_SEG, over, round, train: mode === 'train', fans: FANS[MAPS[mapIdx].id] || 0, san: MAPS[mapIdx].id, cuoi: wins[0] > 0 && wins[0] === wins[1] && !matchOver(), thang: matchOver() && !(mode === 'cpu' && wins[1] > wins[0]), nhac: { pho: 'danh2', ktx: 'danh2', truong: 'danh2', hem: 'danh2', server: 'danh3', vutru: 'danh3' }[MAPS[mapIdx].id] || 'danh1' }); };
/* một lỗi lúc tính hay lúc vẽ không được làm đứng game: trả bút vẽ về ban đầu rồi chạy tiếp; lỗi lặp lại thì bỏ hết hiệu ứng đang có, vẫn lỗi thì nạp lại hai nhân vật */
let loiLien = 0, onLien = 0; // số lỗi gần đây, số khung liền không lỗi
function goLoi(e) {
  loiLien++; onLien = 0; if (loiLien < 4 || loiLien % 120 === 0) console.error(e);
  for (let i = 0; i < 60; i++) ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; delete ctx.fillRect;
  if (scene === 'fight' && loiLien === 3) for (const s of [...SIDES, ...SUPS]) if (s) s.clearFx();
  if (scene === 'fight' && loiLien === 20) napLai();
}
let dangNap = 0;
/* nạp lại hai nhân vật rồi đánh lại hiệp này, giữ tỉ số. Dùng khi trình duyệt xoá mất hình trong bộ nhớ đồ hoạ hoặc lỗi không tự hết */
async function napLai() {
  if (dangNap || scene !== 'fight' || !SIDES[1]) return; dangNap = 1; ready = false; const w = wins, r = round; outlined('Đang nạp lại hình…', 400, 225, 18, '#fff6e0', 'center');
  try { await start(); wins = w; if (r > 1) { round = r - 1; spawn(true); } ready = true; } catch (e) { console.error(e); toMenu(); } dangNap = 0;
}
cv.addEventListener('contextrestored', napLai); // máy ngủ dậy, trình điều khiển đồ hoạ khởi động lại: mọi hình đã cắt sẵn đều trắng, phải cắt lại
function loop(ts) { requestAnimationFrame(loop); try { khung(ts); if (++onLien > 90) loiLien = 0; } catch (e) { goLoi(e); } last = ts; }
function khung(ts) {
  HUONGDAN.nut(NET.role === 'guest' ? 'fight' : scene);
  if (NET.role === 'host' && NET.sent !== scene) { NET.sent = scene; netSend({ t: 's', s: scene }); badge(scene === 'fight' ? 0 : -1); }
  if (NET.role === 'guest') {} // khách chỉ xem hình từ chủ phòng
  else if (scene !== 'fight' && !window.DBG_HOLD) { hdHeads(false); drawUI(ts); }
  else if (ready && !window.DBG_HOLD && !HUONGDAN.dung()) { fadeOf = ''; const dt = Math.min(34, ts - last), slow = slowMo && mode === 'train'; acc += dt * (slow ? .25 : 1); if (!slow && dt > 14.5 && acc > 13.5 && acc < 16.66) acc = 16.66; /* màn hình 60Hz: mỗi khung đúng một nhịp */ let n = 0; while (acc >= 16.66) { acc -= 16.66; if (NET.role === 'host') toiHan(); tick(); hear(); n++; } if (n) { const t0 = performance.now(); render(); perf(performance.now() - t0, ts - last); } /* màn 120/144 Hz: chưa sang khung mới thì khỏi vẽ lại */ }
}
for (const n of ['logo', 'menu-chu', 'so', ...IDS.map(vsName)]) art(n); // tải trước ảnh giao diện
requestAnimationFrame(t => { last = t; loop(t); });
try { // vừa tải lại vì có bản mới: vào thẳng trận đã chọn
  const u = new URL(location.href); if (u.searchParams.has('ban')) { u.searchParams.delete('ban'); history.replaceState(null, '', u); }
  const q = JSON.parse(sessionStorage.getItem('vaotran') || 'null'); sessionStorage.removeItem('vaotran');
  if (q && Date.now() - q.luc < 60000 && CHARS[q.p1] && CHARS[q.p2] && MAPS[q.mapIdx]) { mode = q.mode; pick = { ...newPick(), chosen: [q.p1, q.p2], sup: q.sps.map(i => CHARS[i] ? i : null), map: q.mapIdx }; launch(); }
} catch (e) { }
{ const q = /[?&]phong=([A-Za-z0-9]{4})/.exec(location.search); if (q) netJoin(q[1].toUpperCase()); } // mở link mời là vào thẳng phòng
