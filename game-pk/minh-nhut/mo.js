/* Cảnh biến hình của Minh Nhựt: xích quấn quanh người, tự vỡ tung, mảnh gộp thành Thập Luân rồi về tay.
 * 0 xích xoáy quanh · snap vỡ · hang mảnh treo lơ lửng · merge mảnh xoáy vào mười điểm, thành mười vòng · wear vòng bay vào hai tay, đổi sang dạng 2
 * kata múa quyền · back về sân · nova sóng đẩy địch. Lần sau trong trận bắt đầu từ merge. Hiệu lực (hồi 100 máu, tối thiểu 1 vạch, sóng 40 sát thương gốc) giữ như cũ. */
const CUT = { snap: 62, hang: 66, merge: 102, wear: 160, kata: 236, back: 288, nova: 310, end: 338 };
A1.cut0 = { n: '', k: [[CUT.end, { al: 0 }]] }; A2.cut1 = { n: '', k: [[CUT.end, { al: 0 }]] };
let seenCut = false;
const cq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, all = c => { g.fillStyle = c; g.fillRect(-90, -90, W + 180, H + 180); };
const STAND = { ...IDLE, flip: 0, air: false, torso: 0, head: 0, tL: -30, kL: -14, tR: 36, kR: 2, fL: 0, fR: 0 };
const KATA = [{ torso: 16, aF: 92, fF: 92, aB: -50, fB: 60 }, { torso: -8, aF: 150, fF: 176, aB: 60, fB: 120, tR: 70, kR: -10 }, { torso: 6, aF: 62, fF: 138, aB: 8, fB: 118, tL: -56, kL: -20, tR: 64, kR: -12 }];
const RINGS = i => [400 + Math.cos(i * .628 - 1.57) * 190, 232 + Math.sin(i * .628 - 1.57) * 150]; // mười chỗ vòng kết lại

function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say(me.full || me.ap >= 100 ? 'Cần thêm 1 vạch năng lượng' : 'Chưa mở khoá dạng 2', 60);
  me.en -= r.cost; if (r.id === 'low') me.rescue = 0;
  me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; fx = []; buf = null; stop = 0; cut = { t: seenCut ? CUT.hang + 9 : 0 }; seenCut = true; me.play('cut0');
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); $('name').textContent = 'Phá Xích: Thập Luân';
}
function cutStep() {
  const t = ++cut.t, on = CUT, q = n => { shake = Math.max(shake, n); }; dark = t < on.back ? 12 : 4; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t === on.snap) { q(30); flash = 12; thud(1, true); } if (t > 30 && t < on.snap && t % 6 === 0) { q(5); thud(.15); }
  if (t === on.wear - 8) { q(20); flash = 9; thud(.6, true); }
  for (let i = 0; i < 10; i++) if (t === on.wear + 12 + i * 3) { q(7); thud(.2, true); }
  if (t >= on.wear + 8 && me.form === 1) { goForm2(); me.pose.al = 0; me.play('cut1'); flash = 8; }
  for (let i = 0; i < 3; i++) if (t === on.kata + 2 + i * 16) { q(12); thud(.5); }
  if (t === on.back) { me.pose = { ...me.pose, al: 1 }; me.play('idle'); flash = 12; }
  if (t === on.nova) { flash = 12; q(18); me.hp = Math.min(1000, me.hp + 100); me.en = Math.max(me.en, 100); fire(me, { nova: 260 }); crack(me.x, true); dust(me.x, GY, 20, 0, 13); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; say('Thập Luân đã nhận chủ.', 100); buttons(); $('name').textContent = ''; }
  if (t > on.nova) dm.step();
  if (t >= on.end) { cut = null; me.alt = 0; me.pose = { ...me.pose, al: 1 }; me.play('idle'); }
}
function cutBack() { // cột sáng vàng sau lưng lúc trở lại sân
  if (!cut || cut.t < CUT.back) return; const t = cut.t, x = me.x, k = cq(t, CUT.back, CUT.back + 5) * cq(CUT.nova + 10 - t, 0, 14), y = GY - 70; g.save(); g.globalAlpha = k;
  for (const [w, c] of [[96, 'rgba(255,140,20,.28)'], [58, 'rgba(255,194,74,.35)'], [26, 'rgba(255,246,216,.6)']]) { g.fillStyle = c; g.fillRect(x - w / 2, -40, w, GY + 44); }
  for (let i = 0; i < 10; i++) { const a = i * .628 + t / 8; sat(x + Math.cos(a) * 80, y + Math.sin(a) * 26, .8, k, 0, true); } g.restore();
}
function fig(p, form, x, y, k, o = {}) { // người phóng to; khung vẽ đã ở cỡ sân nên chia lại
  const s = than(p, form, o.tint, { min: 1 }), E_ = EYES; const K = k / SPRK; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(K, K); g.drawImage(s, -BODY1.SX, -BODY1.SY); g.restore(); return E_;
}
function outfit(p, x, y, k, u, an, t) { // thay áo: vành lửa quét từ chân lên đầu, dưới vành là áo mới, trên vành còn áo cũ
  const top = y - 215 * k, cut_ = lerp(y + 8, top, u), half = (form, y0, y1) => { if (y1 - y0 < 1) return; g.save(); g.beginPath(); g.rect(-90, y0, W + 180, y1 - y0); g.clip(); const q = { ...p }; fig(q, form, x, y, k); if (form === 1) deoLuan(q.luan, x, y, 1, k / SPRK, an); g.restore(); p.luan = q.luan; };
  half(1, -90, cut_); half(2, cut_, H + 90);
  if (u <= 0 || u >= 1) return; const R_ = 62 * k * (1 + .15 * Math.sin(t)); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, cut_); g.scale(1, .24);
  disc(0, 0, R_, 'rgba(255,140,20,.35)'); for (const [r, w, c] of [[R_, 14, '#ff9a1f'], [R_ * .86, 8, '#ffc24a'], [R_ * 1.12, 5, '#fff6d8']]) ring(0, 0, r, w, c); g.restore();
  for (let i = 0; i < 18; i++) { const a = i * .35 + t / 4; disc(x + Math.cos(a) * R_ * (.7 + h1(i) * .5), cut_ + Math.sin(a) * R_ * .24 + h1(i * 3) * 46 * (1 - ((t / 9 + h1(i)) % 1)), 2 + h1(i * 7) * 3, '#ffe9a8'); }
}
function mat(x, y, r, a, k = 1, lit = 0) { // một mắt xích
  g.save(); g.translate(x, y); g.rotate(a); for (const [lw, c] of [[7, '#14121c'], [3.4, lit ? '#ffc24a' : '#c9ced9']]) { g.lineWidth = lw * k; g.strokeStyle = c; g.beginPath(); g.ellipse(0, 0, r * k, r * .6 * k, 0, 0, 6.284); g.stroke(); } g.restore();
}
function mat_(i, t) { // chỗ mắt xích thứ i khi còn đang xoáy quanh người
  const band = i % 3, q = i * .41 + t * (.04 + .1 * cq(t, 0, CUT.snap)) * (band % 2 ? -1 : 1) + band, r = 110 + band * 26 - 34 * cq(t, 34, CUT.snap);
  return [400 + Math.cos(q) * r, 200 + band * 70 + Math.sin(q) * r * .26, q + 1.57];
}
function cutDraw() {
  const t = cut.t, on = CUT; if (t >= on.back) return backCard(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(Math.round(Math.sin(t * 2.7) * shake * .4), Math.round(Math.cos(t * 3.9) * shake * .45));
  const gold = cq(t, on.merge, on.wear), sky = g.createRadialGradient(400, 240, 20, 400, 240, 470); sky.addColorStop(0, `rgb(${30 + gold * 66},${24 + gold * 30},${40 - gold * 24})`); sky.addColorStop(1, '#05030a'); g.fillStyle = sky; g.fillRect(-90, -90, W + 180, H + 180);
  g.save(); g.translate(400, 404); g.scale(1, .2); ring(0, 0, 150 + gold * 80, 6, `rgba(255,194,74,${.2 + gold * .7})`); ring(0, 0, 96 + gold * 50, 4, 'rgba(255,233,168,.4)'); g.restore();
  const N = 36, front = i => i < N && Math.sin(mat_(i, t)[2] - 1.57) > 0;
  if (t < on.snap) { // xích xoáy quanh, siết dần, đỏ rực trước khi vỡ
    for (let i = 0; i < N; i++) if (!front(i)) { const [x, y, a] = mat_(i, t); mat(x, y, 11, a, .8); }
    fig({ ...STAND, head: 14 - 14 * cq(t, 30, 56), torso: 8 - 8 * cq(t, 30, 56) }, 1, 400, 404, 1.6);
    for (let i = 0; i < N; i++) if (front(i)) { const [x, y, a] = mat_(i, t); mat(x, y, 11, a, 1.1, t > 46 && t % 4 < 2); }
    if (t > 6 && t < 44) cineText('“Xích không trói nổi ta nữa.”', 400, 100, 26, '#ffffff', cq(t, 6, 16));
  } else if (t < on.wear) { // vỡ tung, mảnh treo rồi xoáy vào mười điểm
    const e = t - on.snap, u = ease(cq(t, on.merge, on.wear - 8));
    fig({ ...STAND, aF: 150, fF: 172, aB: -140, fB: -168, head: -6 }, 1, 400, 404, 1.6, { tint: e < 5 ? 'rgba(255,246,216,.9)' : undefined });
    for (let i = 0; i < N * 3; i++) { const [sx, sy] = mat_(i % N, on.snap), a = h1(i) * 6.283, v = 60 + h1(i * 3) * 190, k = 1 - Math.exp(-Math.min(e, 40) / 9) + Math.max(0, e - 9) * .002, bx = sx + Math.cos(a) * v * k, by = sy + Math.sin(a) * v * k * .7, [tx, ty] = RINGS(i % 10), sw = (1 - u) * u * 160;
      if (u >= .97) continue; const x = lerp(bx, tx, u) + Math.cos(u * 7 + i) * sw, y = lerp(by, ty, u) + Math.sin(u * 7 + i) * sw; g.save(); g.translate(x, y); g.rotate(h1(i * 5) * 6 + t * .06 * (i % 2 ? 1 : -1) * (.3 + u * 3)); const s = 5 + h1(i * 7) * 7; g.lineWidth = 5; g.strokeStyle = '#14121c'; g.beginPath(); g.arc(0, 0, s, 0, 2.6); g.stroke(); g.lineWidth = 2.4; g.strokeStyle = u > .3 ? '#ffc24a' : '#c9ced9'; g.stroke(); g.restore(); }
    for (let i = 0; i < 10; i++) { const k = cq(t, on.merge + 16 + i * 2, on.wear - 8); if (k <= 0) continue; const [x, y] = RINGS(i); sat(x, y, .4 + k * 1.3, k, Math.sin(t / 9 + i) * .2, k > .9); if (k < 1) ring(x, y, (1 - k) * 60 + 8, 2, '#ffe9a8'); }
    if (e < 26) { for (let i = 0; i < 3; i++) ring(400, 250, e * (24 + i * 10), Math.max(1, 10 - e / 3), i % 2 ? '#ffc24a' : '#ffffff'); }
    if (e > 8 && t < on.merge) cineText('“Vỡ ra... rồi theo ta.”', 400, 72, 26, '#ffffff', cq(e, 8, 16));
    if (t > on.wear - 8) { cineText('THẬP LUÂN', 400, 236, 62, '#ffc24a', 1); }
  } else if (t < on.kata) { // từng vòng bay vào tay
    const e = t - on.wear, got = Math.floor(clamp((e - 6) / 3, 0, 10)), p = { ...STAND, aF: 96, fF: 112, aB: 70, fB: 112, head: -4 };
    outfit(p, 400, 404, 1.5, ease(cq(e, 40, 66)), 10 - got, t);
    for (let i = got; i < 10; i++) { const k = ease(cq(e, i * 3 - 6, 9 + i * 3)), [x, y] = RINGS(i), L = p.luan && p.luan[i < 5 ? 0 : 1], hx = L ? 400 + L[0][0] * 1.5 / SPRK : 430, hy = L ? 404 + L[0][1] * 1.5 / SPRK : 250; sat(lerp(x, hx, k), lerp(y, hy, k), 1.7 - k * 1.3, 1, k * 1.57, true); }
  } else { // múa quyền, vòng vạch vệt sáng theo tay
    const e = t - on.kata, i = Math.min(2, e / 16 | 0), v = e - i * 16, p = { ...STAND, ...KATA[i] }, z = 1.5 + (i === 2 ? .12 : 0);
    fig(p, 2, 400 + (i - 1) * 40, 420, z);
    if (v < 12) { const c = [[520, 210, -1.2, 1.2], [440, 130, -2.8, -.2], [400, 250, 0, 6.28]][i]; g.lineCap = 'round'; for (const [lw, col] of [[18 - v, 'rgba(255,140,20,.6)'], [9 - v * .6, '#fff6d8']]) { g.lineWidth = Math.max(1, lw); g.strokeStyle = col; g.beginPath(); g.ellipse(c[0], c[1], 70 + v * 9, 60 + v * 6, 0, c[2], c[2] + (c[3] - c[2]) * cq(v, 0, 5)); g.stroke(); } for (let n = 0; n < 5; n++) sat(c[0] + Math.cos(n * 1.26 + v / 5) * (90 + v * 8), c[1] + Math.sin(n * 1.26 + v / 5) * (60 + v * 5), .8, 1 - v / 12, n, true); }
    if (t > on.back - 4) all(`rgba(255,247,225,${1 - (on.back - t) / 4})`);
  }
  g.restore(); bars(1);
}
function backCard(t) { // trở lại sân: hiện tên
  const on = CUT, n = t - on.back, out = cq(on.nova + 14 - t, 0, 12), x = me.x < 400 ? 590 : 210; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (n < 8) all(`rgba(255,247,225,${1 - n / 8})`);
  if (t < on.nova && t > on.nova - 12) { const k = cq(t, on.nova - 12, on.nova); for (let i = 0; i < 3; i++) ring(me.x, GY - 62, (1 - k) * (170 + i * 50) + 10, 2 + k * 3, i % 2 ? '#ffc24a' : '#ffffff'); }
  if (out > 0) { g.globalAlpha = cq(n, 0, 5) * out; g.fillStyle = 'rgba(30,14,3,.88)'; g.fillRect(x - 160, 128, 320, 88); g.fillStyle = '#ffc24a'; g.fillRect(x - 160, 126, 320, 3); g.fillRect(x - 160, 215, 320, 3); cineText('THẬP LUÂN', x, 180, 40, '#ffffff', out); cineText('Chủ nhân mười vòng', x, 204, 16, '#ffc24a', out); g.globalAlpha = 1; }
  bars(cq(on.nova - t, -10, 2)); if (flash > 5 && t >= on.nova) all(`rgba(255,247,225,${(flash - 5) / 11})`); g.restore();
}
/* Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và tàn ảnh (cùng kiểu với hai nhân vật kia). */
