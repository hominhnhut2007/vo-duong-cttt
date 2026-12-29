// Khung xương của Nguyên Nguyễn. Hai dạng cắt đúng từng pixel từ ảnh mẫu (manh.js), 1 pixel mẫu = 1 pixel trong sân.
// Dạng 1 Thanh Lưu (áo thun đen cổ cao, quần võ trắng, đai trắng), dạng 2 Berserk (giáp đen, đại kiếm).
const IMG = { decode: () => IMG0.decode().then(() => NGUOI.buildParts()) };
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
const R = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- hình cơ bản cho hiệu ứng ---------- */
function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#0a0b0e') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function poly(p, c) { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
const cell = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };

/* ---------- dáng: 0 độ = chỉ thẳng xuống, 90 = ra trước mặt, 180 = lên trời; góc tay chưa cộng độ nghiêng thân ----------
 * fist 1 nắm, 0 xoè ngón (tay chém); palm 1: gan bàn tay đẩy tới (chưởng); mir 1: quay lưng lại (nhịp xoay người).
 * kL lớn hơn tL: chân sau xoè ra sau, mũi giày quay về sau (thế tấn trong ảnh mẫu); nhỏ hơn: gối hướng tới trước như lúc chạy.
 * Đại kiếm (dạng 2): sa hướng lưỡi kiếm; rest 1 tựa sống kiếm lên vai; drag 1 kéo lê, mũi luôn chạm đất; two 1 tay sau cùng nắm chuôi; sv 0 giấu kiếm.
 * Actor.plant (viewer.js) ghi thêm: hu chiều cao hông, fxL fyL frL, fxR fyR frR chỗ đặt hai bàn chân (pixel sân, tính từ điểm đứng, theo hướng mặt). */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const SHRINK = 1, SPRK = .44, SX = 320, SY = 350; // SPRK: một đơn vị dáng x, y bằng mấy pixel sân
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const BLADE = 124.8, NGUOI = (() => {
const [spr, sc] = mk(640, 420), [sil, lc] = mk(640, 420), SEG = { tL: ['hipB', 'kneeB'], kL: ['kneeB', 'ankB'], tR: ['hipF', 'kneeF'], kR: ['kneeF', 'ankF'], aB: ['shB', 'elB'], fB: ['elB', 'wrB'], aF: ['shF', 'elF'], fF: ['elF', 'wrF'] };
const ang = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / R, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], turnV = ([x, y], a) => { const c = Math.cos(a * R), s = Math.sin(a * R); return [x * c - y * s, x * s + y * c]; };
for (const k in FORMS) { const f = FORMS[k], J = f.J; f.ref = {}; f.len = {}; f.big = {}; for (const n in SEG) { f.ref[n] = ang(J[SEG[n][0]], J[SEG[n][1]]); f.len[n] = len(J[SEG[n][0]], J[SEG[n][1]]); }
  f.lenB = f.len.fB; f.len.fB = len(J.foB0, J.foB1); f.sole = f.FY - J.ankF[1]; f.hx = { L: J.hipB[0] - J.pel[0], R: J.hipF[0] - J.pel[0] }; f.hy = J.hipF[1] - J.pel[1]; f.pelUp = f.FY - J.pel[1]; f.px = J.pel[0] - f.FX; f.fist = +k === 2 ? 0 : 7; f.fistB = +k === 2 ? 6 : 7;
  f.draw = { upF: ['shF', 'elF'], foF: ['elF', 'wrF'], upB: ['shB', 'elB'], foB: ['foB0', 'foB1'], thB: ['hipB', 'kneeB'], shB_: ['kneeB', 'ankB'], thF: ['hipF', 'kneeF'], shF_: ['kneeF', 'ankF'] }; if (+k === 2) { f.draw.upF = ['uF0', 'uF1']; f.draw.foF = ['fF0', 'fF1']; f.refSa = ang(J.grip, J.tip); } }
let F = FORMS[1];
function buildParts() { if (window.KHUNGDON) Object.assign(FORMS[1].tab, KHUNGDON.matVe(IMG0, FORMS[1].tab.head, { kinh: 1, gan: [13, 22, 6, 3], xa: [21, 22, 5, 3], mieng: [19, 32] })); /* mặt lúc trúng đòn */ for (const k in FORMS) for (const n in FORMS[k].tab) FORMS[k].big[n] = DOLL.enlarge(FORMS[k].tab[n][6] || IMG0, FORMS[k].tab[n]); }
// dán mảnh n sao cho điểm P của ảnh mẫu nằm ở q, xoay da độ (dương: chi đưa ra trước); kx, ky: co theo bề ngang, theo chiều dọc của khúc (trục ax)
function piece(c, n, P, q, da = 0, kx = 1, ky = 1, ax = 0) {
  const t = F.tab[n]; if (!t) return; if (Math.abs(da) < .8 && kx === 1 && ky === 1) { c.drawImage(t[6] || IMG0, t[0], t[1], t[2], t[3], Math.round(q[0] - P[0]) + t[4], Math.round(q[1] - P[1]) + t[5], t[2], t[3]); return; }
  c.save(); c.translate(q[0] + .5, q[1] + .5); c.rotate(-da * R); if (kx !== 1) c.scale(kx, 1); if (ky !== 1) { c.rotate(-ax * R); c.scale(1, ky); c.rotate(ax * R); } c.drawImage(F.big[n] || (F.big[n] = DOLL.enlarge(t[6] || IMG0, t)), t[4] - 1 - P[0] - .5, t[5] - 1 - P[1] - .5, t[2] + 2, t[3] + 2); c.restore();
}
const near = (a, b) => a + ((b - a) % 360 + 540) % 360 - 180; // góc b, viết lại cho sát góc a
function two(h, foot, l1, l2, s = 1) { // hai đoạn nối tới một điểm, khớp giữa gập về một phía (s 1: gập ra trước)
  const dx = foot[0] - h[0], dy = foot[1] - h[1], d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + .1, l1 + l2 - .02), base = Math.atan2(dx, dy), t = base + s * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = add2(h, dir(t / R, l1)); return [t / R, Math.atan2(foot[0] - k[0], foot[1] - k[1]) / R, k];
}
const outOf = (t, k) => clamp((k - t + 5) / 7, 0, 1), hipX = (f, s, p) => { const q = lerp(.34, 1, outOf(p.tL, p.kL)), a = f.hx[s] * q; return p.nam ? lerp(a, f.hx[s === 'L' ? 'R' : 'L'] * q, p.nam * (s === 'R' ? 1 : .45)) : a; }; /* nằm ngửa: khung-don.js */ // hipX: chạy thì xoay người nghiêng, hai hông thu lại gần nhau. outOf: // chân sau: 0 gối hướng trước, 1 xoè ra sau
const reach = (p, f, s) => f.hy + Math.cos(p['t' + s] * R) * f.len['t' + s] + Math.cos(p['k' + s] * R) * f.len['k' + s] + f.sole;
function hipUp(p, form) { const f = FORMS[form]; if (p.air) return f.pelUp + 2; const l = reach(p, f, 'L'), r = reach(p, f, 'R'); if (p.rot && Math.abs(p.rot) < 45) { const s = Math.sin(p.rot * R), c = Math.cos(p.rot * R); return Math.max(...['L', 'R'].map(k => { const a = dir(p['t' + k], f.len['t' + k]), b = dir(p['k' + k], f.len['k' + k]); return (hipX(f, k, p) + a[0] + b[0]) * s + (f.hy + a[1] + b[1] + f.sole) * c + Math.abs(s) * 9; })); } return Math.max(l, r); }
// hai bàn chân ở đâu nếu cứ theo góc: [x, cao khỏi đất], gốc là điểm đứng, chưa cộng p.x
function feet(p, form, up) { const f = FORMS[form], o = {}; for (const s of ['L', 'R']) { const a = dir(p['t' + s], f.len['t' + s]), b = dir(p['k' + s], f.len['k' + s]); o[s] = [f.px + hipX(f, s, p) + a[0] + b[0], up - (f.hy + a[1] + b[1] + f.sole)]; } return o; }
function build(p0, form = 1) {
  const f = F = FORMS[form], J = f.J, L = f.len, p = { ...BASE[form], ...p0 }, K = SPRK, T = p.torso; for (const k of ['aB', 'fB', 'aF', 'fF']) p[k] += T;
  p.kR = Math.min(p.kR, p.tR + 2); p.fB = clamp(p.fB, p.aB, p.aB + 182); p.fF = clamp(p.fF, p.aF, p.aF + 165); // gối trước chỉ gập ra sau, khuỷu chỉ gập ra trước
  const ground = SY, sword = form === 2 && p.sv > .5, grounded = !p.air && !p.rot, up = grounded && typeof p.hu === 'number' ? p.hu : hipUp(p, form), pel = [SX + f.px + (p.x || 0) * K, SY + (p.y || 0) * K - up], O = [SX + (p.x || 0) * K, SY + (p.y || 0) * K];
  const bob = p.bob || 0, on = (k, b = bob) => { const v = turnV([J[k][0] - J.pel[0], J[k][1] - J.pel[1]], T); return [pel[0] + v[0], pel[1] + v[1] + b]; }, rel = (x, y) => { const v = turnV([x, y], T); return [pel[0] + v[0], pel[1] + v[1] + bob]; };
  const [shF, shB] = p.nam && window.KHUNGDON ? KHUNGDON.doi(p.nam, on('shF'), on('shB')) : [on('shF'), on('shB')], neck = on('neck', p.nod ?? bob); if (p.nam) neck[0] -= 5 * p.nam; const elF = add2(shF, dir(p.aF, L.aF)), wrF = add2(elF, dir(p.fF, L.fF)), hF = add2(wrF, dir(p.fF, f.fist));
  let sa = p.sa; if (sword) { // đại kiếm: tựa vai, kéo lê, hay theo góc sa
    if (p.rest > .01) { const v = rel(15, -37); sa = lerp(sa, near(sa, ang(hF, v)), clamp(p.rest, 0, 1)); }
    if (p.drag > .01) { const gap = ground - 3 - hF[1]; sa = lerp(sa, near(sa, -Math.acos(clamp(gap / BLADE, -.2, .96)) / R), clamp(p.drag, 0, 1)); }
    if (grounded && !(p.y < -20)) { const gap = ground - 2 - hF[1], m = Math.acos(clamp(gap / BLADE, 0, 1)) / R, q = near(0, sa); if (Math.abs(q) < m) sa += (q < 0 ? -m : m) - q; } } // mũi kiếm không chọc xuống dưới mặt đất
  let aB = p.aB, fB = p.fB; if (sword && p.two > .05) { const grip = add2(hF, dir(sa, -12)), [a, b] = two(shB, grip, L.aB, L.fB + f.fistB, -1), k = clamp(p.two, 0, 1); aB = lerp(aB, near(aB, a), k); fB = clamp(lerp(fB, near(fB, b), k), aB, aB + 180); }
  const elB = add2(shB, dir(aB, L.aB)), wrB = add2(elB, dir(fB, L.fB));
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, 640, 420); sc.imageSmoothingEnabled = false; sc.save(); if (p.rot) { sc.translate(...pel); sc.rotate(p.rot * R); sc.translate(-pel[0], -pel[1]); }
  const c = sc, seg = (n, q, a, ky = 1) => { const [j0, j1] = f.draw[n], r = ang(J[j0], J[j1]); piece(c, n, J[j0], q, near(0, a - r), 1, ky, r); }, limb = (...S) => { for (const s of S) { const [n, q, a, ky] = s; const t = f.draw[n]; f.draw[n + 'E'] = t; seg(n + 'E', q, a, ky); } for (const [n, q, a, ky] of S) seg(n, q, a, ky); };
  const leg = s => { const B = s === 'L', h = [pel[0] + hipX(f, s, p), pel[1] + f.hy], l1 = L['t' + s], l2 = L['k' + s], ik = grounded && typeof p['fx' + s] === 'number', o = B ? outOf(p.tL, p.kL) : 0; let t = p['t' + s], k = p['k' + s], knee, ank, lift = 0;
    if (ik) { const rr = p['fr' + s] || 0, toe = Math.max(0, Math.sin(-rr * R) * 13, Math.sin(rr * R) * 7); ank = [SX + p['fx' + s], ground - f.sole - Math.max(p['fy' + s] || 0, toe)]; // kiễng gót thì cổ chân nhấc lên, mũi giày vẫn chạm đất
      const a = two(h, ank, l1, l2, 1), b = o > 0 ? two(h, ank, l1, l2, -1) : a; knee = [lerp(a[2][0], b[2][0], o), lerp(a[2][1], b[2][1], o)]; t = ang(h, knee); k = ang(knee, ank); lift = p['fy' + s] || 0; const far = Math.hypot(ank[0] - h[0], ank[1] - h[1]); if (far > l1 + l2) { ank = add2(h, dir(ang(h, ank), l1 + l2)); knee = add2(h, dir(ang(h, ank), l1)); } }
    else { knee = add2(h, dir(t, l1)); ank = add2(knee, dir(k, l2)); }
    const X = B ? 'B' : 'F', free = ik ? 0 : p.air || p.rot ? 1 : clamp((ground - f.sole - ank[1]) / 8, 0, 1), pitch = ik ? p['fr' + s] || 0 : free * clamp(p['f' + s] || (k - f.ref.kR) * .6, -45, 55), w = B ? 1 - 2 * o : 1, fk = Math.abs(w) < .45 ? .45 : 1; // bàn chân xoay từ trước ra sau: hẹp lại rồi đổi chiều
    if (w >= 0) piece(c, 'ftF', J.ankF, ank, pitch, fk); else piece(c, 'ftB', J.ankB, ank, pitch, fk);
    limb(['th' + X, h, t, clamp(len(h, knee) / l1, .5, 1.1)], ['sh' + X + '_', knee, k, clamp(len(knee, ank) / l2, .5, 1.1)]); };
  const close = (v, r, m) => Math.abs(near(0, v - r)) < m, feetHome = !grounded || typeof p.fxL !== 'number' || Math.abs(p.fxL - (J.ankB[0] - f.FX) - (p.x || 0) * K) < 1.2 && Math.abs(p.fxR - (J.ankF[0] - f.FX) - (p.x || 0) * K) < 1.2 && !(p.fyL > .6) && !(p.fyR > .6);
  const lowOK = grounded && feetHome && Math.abs(up - f.pelUp) < 1.2 && close(p.tL, f.ref.tL, 4) && close(p.kL, f.ref.kL, 6) && close(p.tR, f.ref.tR, 4) && close(p.kR, f.ref.kR, 6);
  const armBOK = form !== 2 && close(p.aB, f.ref.aB, 14) && close(p.fB - p.aB, f.ref.fB - f.ref.aB, 11), hard = p.palm >= .5 || p.palm === undefined, armFOK = form !== 2 && hard && close(p.fF - p.aF, f.ref.fF - f.ref.aF, 9) && close(p.aF, f.ref.aF, 14);
  const swOK = sword && Math.abs(T) < 3 && close(sa, f.refSa, 4) && close(p.aF, f.ref.aF, 7) && close(p.fF, f.ref.fF, 8); // dáng vác kiếm đúng ảnh mẫu
  const hand = (q, a) => { if (form === 2) return; const n = p.fist >= .5 && !hard ? 'fiF' : p.palm >= .5 ? 'haP' : p.fist >= .5 ? 'fiF' : 'haO'; piece(c, n, J.wrF, q, near(0, a - f.ref.fF)); };
  const armB = () => { if (armBOK) return piece(c, 'stArmB', J.shB, shB, near(0, p.aB - f.ref.aB)); limb(['upB', shB, aB], ['foB', elB, fB]); if (form === 2) piece(c, 'fiB', J.wrB, wrB, near(0, fB - f.ref.fB)); else hand(wrB, fB); };
  const blade = () => { c.save(); { const M = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, 0, 640, ground + (p.alt || 0) + 3); c.clip(); c.setTransform(M); } if (swOK) piece(c, 'stSword', J.pel, [pel[0], pel[1] + bob], 0); else piece(c, 'sword', J.grip, hF, near(0, sa - f.refSa)); c.restore(); };
  const q = ((sa % 360) + 360) % 360, back = Math.sin(q * R) < -.15, layer = back ? (Math.cos(q * R) < .05 ? 1 : 2) : 0; // lưỡi hướng ra sau: phía trên thì gác vai (sau đầu), phía dưới thì khuất sau người
  const front = aB > 0 || fB > 50 && aB > -30 || sword && p.two > .5;
  if (swOK) blade(); if (!front && !(p.nam > .75)) armB(); if (sword && layer === 2 && !swOK) blade();
  if (lowOK) piece(c, 'low', J.pel, pel, 0); else { leg('L'); leg('R'); piece(c, 'pelvis', J.pel, pel, 0); }
  const lung = p.mir >= .5 && F.tab.lung; /* quay lưng: thấy lưng áo, không thấy nút đai */ if (F.tab.tail && !lung) piece(c, 'tail', J.tail, add2(pel, turnV([J.tail[0] - J.pel[0], J.tail[1] - J.pel[1]], T)), (p.sash || 0) - T);
  piece(c, swOK ? 'stTorso' : lung ? 'lung' : p.nam ? KHUNGDON.bangNam(IMG0, F.tab, 'torso', p.nam) : 'torso', J.pel, [pel[0], pel[1] + bob], -T); if (form === 2 && front && !(p.two > .5)) armB();
  if (form === 2 && !swOK) limb(['upF', shF, p.aF]); if (sword && layer === 1 && !swOK) blade();
  const ngoai = p.ngoai >= .5, ha = clamp(T * (ngoai ? -.4 : .4) + p.head, -38, 46), hn = p.bieu ? (F.tab['head' + p.bieu] ? 'head' + p.bieu : p.bieu === 'Soc' ? 'head' : 'headB') : p.cuoi >= .5 && F.tab.headC ? 'headC' : p.blink || p.eye === 2 ? 'headB' : p.shout && F.tab.headS ? 'headS' : p.glow && F.tab.headG ? 'headG' : 'head'; 
  if (front && form !== 2 && !(p.nam > .4)) armB(); if (ngoai) { c.save(); c.translate(2 * Math.round(neck[0]) + 1, 0); c.scale(-1, 1); } piece(c, hn, J.neck, neck, Math.abs(ha) < 2.5 ? 0 : -ha); if (ngoai) c.restore(); // ngoai: thân quay đi, đầu ngoái nhìn lại
  if (sword && !layer && !swOK) blade(); if (front && sword && p.two > .5) armB();
  if (form === 2) { if (!swOK) { limb(['foF', elF, p.fF]); piece(c, 'fiF', J.wrF, wrF, sword ? near(0, sa - f.refSa) : near(0, p.fF - f.ref.fF)); } } else if (armFOK) piece(c, 'stArmF', J.shF, shF, near(0, (p.aF + p.fF - f.ref.aF - f.ref.fF) / 2)); else { limb(['upF', shF, p.aF], ['foF', elF, p.fF]); hand(wrF, p.fF); }
  sc.restore();
  if (form === 2 && !p.lite) { lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, 640, 420); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) lc.drawImage(spr, x, y); lc.globalCompositeOperation = 'source-in'; lc.fillStyle = '#5e1118'; lc.fillRect(0, 0, 640, 420); sc.globalCompositeOperation = 'destination-over'; sc.drawImage(sil, 0, 0); sc.globalCompositeOperation = 'source-over'; } // giáp đen: viền đỏ mảnh cho tách khỏi nền tối
  const turn = v => { if (!p.rot) return v; const w = turnV([v[0] - pel[0], v[1] - pel[1]], p.rot); return [pel[0] + w[0], pel[1] + w[1]]; }, out = v => { const [x, y] = turn(v); return [(x - SX) / K, (y - SY) / K]; }, eye = turnV(form === 2 ? [4, -13] : [8, -12], ha);
  p0.hand = out(hF); p0.hand2 = out(add2(wrB, dir(fB, f.fistB))); if (ngoai) eye[0] *= -1; p0.eyeAt = out(add2(neck, eye)); p0.sw = sword ? sa - (p.rot || 0) : null; p0.tip = sword ? out(add2(hF, dir(sa, BLADE))) : null; return up;
}
return { build, buildParts, hipUp, hipX, feet, sheet: spr, FORMS };
})();
const deg = v => Math.round(v * 10) / 10, FORM0 = (k, o) => { const r = FORMS[k].ref; return { x: 0, y: 0, rot: 0, torso: 0, head: 0, aB: deg(r.aB), fB: deg(r.fB), aF: deg(r.aF), fF: deg(r.fF), tL: deg(r.tL), kL: deg(r.kL), tR: deg(r.tR), kR: deg(r.kR), fL: 0, fR: 0, al: 1, fist: 0, palm: 1, mir: 0, sa: 244, rest: 0, drag: 0, two: 0, sv: 0, ...o }; };
const BASE = { 1: FORM0(1), 2: FORM0(2, { fist: 1, palm: 0, rest: 1, sv: 1, sa: deg(FORMS[2].refSa + 360) }) }, IDLE = BASE[1], ARMOR = BASE[2]; // dáng đứng đúng ảnh mẫu
const BODY_GPU = mk(640, 420);
function pixelBody(pose, form, tint) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  NGUOI.build(pose, form); if (!tint) return NGUOI.sheet; const [cv, c] = BODY_GPU; c.globalCompositeOperation = 'copy'; c.drawImage(NGUOI.sheet, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = tint; c.fillRect(0, 0, 640, 420); c.globalCompositeOperation = 'source-over'; return cv;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel phóng to, dùng cho cảnh cận
  const s = pixelBody(pose, form, tint), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}

/* ---------- màu ---------- */
const AQUA = { deep: '#8fcbd9', a: '#96dbee', b: '#c6ecf6', w: '#fbffff', spark: '#ffffff', name: '#a9dbe8' }; // nước nhạt, bán trong suốt: a, b thân nước; w vệt sáng và bọt
const BK = '#07070b', RED = '#e3222a', CRIM = '#8c0f16', EMBER = '#ff6a48', HOT = '#ffe2cc', WHITE = '#ffffff';
const wat = () => AQUA;
