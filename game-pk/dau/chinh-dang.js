/* Trang chỉnh dáng: kéo khớp trực tiếp trên nhân vật thật của game, chỉnh nhịp, sát thương, ghim ghi chú, xem thử, đấu thử.
 * Bản chỉnh nằm ở window.CHINH (xem tune() trong arena.js). "Tải chinh.js" cho file để thay vào game-pk/shared/chinh.js. */
(() => {
const $ = id => document.getElementById(id), D2R = Math.PI / 180, clone = o => JSON.parse(JSON.stringify(o)), deg = (x, y) => Math.atan2(x, y) / D2R, vec = (a, l) => [Math.sin(a * D2R) * l, Math.cos(a * D2R) * l];
const rot = ([x, y], a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; };
const NAME = { idle: 'Đứng yên', run: 'Chạy', guard: 'Thủ', jump: 'Nhảy', hit: 'Trúng đòn', stun: 'Choáng', launch: 'Bị hất', down: 'Ngã', lose: 'Thua', win: 'Thắng', dash: 'Lướt', j1: 'J lần 1', j2: 'J lần 2', j3: 'J lần 3', j4: 'J lần 4', j5: 'J lần 5', sj: 'S+J', wj: 'W+J', kj: 'Nhảy + J', u: 'U', wu: 'W+U', su: 'S+U', i: 'I', wi: 'W+I', si: 'S+I' };
const JOINTS = [['torso', 'Nghiêng thân', -90, 90], ['head', 'Nghiêng đầu', -45, 45], ['aF', 'Bắp tay trước', -180, 240], ['fF', 'Cẳng tay trước', -180, 300], ['aB', 'Bắp tay sau', -180, 240], ['fB', 'Cẳng tay sau', -180, 300], ['tR', 'Đùi trước', -100, 180], ['kR', 'Ống chân trước', -130, 190], ['tL', 'Đùi sau', -100, 180], ['kL', 'Ống chân sau', -130, 190], ['fR', 'Bàn chân trước', -90, 90], ['fL', 'Bàn chân sau', -90, 90], ['aL', 'Tay trái', -180, 180], ['aR', 'Tay phải', -180, 180], ['x', 'Tới / lui', -120, 160], ['y', 'Lên / xuống', -140, 100], ['rot', 'Xoay cả người', -180, 180]];
const MORE = { sa: 'Góc kiếm', axA: 'Góc rìu', n: 'Góc côn', g: 'Độ căng xích', tail: 'Đuôi', al: 'Độ hiện hình' }, PART = { aFh: 'bàn tay trước', aFe: 'khuỷu trước', aBh: 'bàn tay sau', aBe: 'khuỷu sau', tRh: 'bàn chân trước', tRe: 'gối trước', tLh: 'bàn chân sau', tLe: 'gối sau', torso: 'cổ, vai', head: 'đầu', hip: 'hông, bụng' };

/* ---------- khung xương từng nhân vật (đơn vị vẽ), để biết khớp nằm đâu mà kéo ----------
 * tw: góc tay vẽ ra = góc trong dữ liệu + tw * độ nghiêng thân */
const cut4 = (p, a, b, c, d) => Math.max(vec(p.tL, a)[1] + vec(p.kL, b)[1], vec(p.tR, c)[1] + vec(p.kR, d)[1]);
const patch = (o = {}) => ({ k: .63, tw: -1, hx: 13, hy: 2, R: [38, 37], L: [30, 35], sF: [23, -47, 28, 23], sB: [-23, -47, 26, 23], hd: [1, -62, 26], hip: p => p.air ? -88 : -(cut4(p, 30, 35, 38, 37) + 20), ...o });
const tube = o => ({ k: .5, tw: 1, hy: 2, hd: [8, -66, 34], ...o, hip: p => p.air ? o.air : -(cut4(p, ...o.L, ...o.R) + o.up) });
const RIG = {
  khuong: f => f === 1 ? { k: .63, tw: 0, hx: 12.7, hy: 0, R: [37.1, 34.3], L: [31.4, 32.1], sF: [25.4, -46, 27, 24.2], sB: [-27, -52.4, 25.6, 21.3], hd: [0, -54, 26], hip: p => p.rot ? -63.5 : -Math.max(vec(p.tL, 31.4)[1] + vec(p.kL, 32.1)[1] + 19, vec(p.tR, 37.1)[1] + vec(p.kR, 34.3)[1] + 20.6) } : null, // đo theo rig cắt từ ảnh mẫu
  thac: f => f === 1 ? patch({ k: .62, hx: 14, R: [39, 38], L: [31, 35], sF: [30, -47, 30, 24], sB: [-30, -47, 28, 24] }) // dạng 2, 3 đo theo rig cắt từ ảnh mẫu (diep-thac/ve.js)
    : f === 2 ? patch({ k: .62, hx: 14.1, hy: 0, R: [37.7, 39.5], L: [33.9, 31.6], sF: [28.3, -52.9, 30.8, 26.8], sB: [-28, -49.8, 26.3, 22.6], hd: [4.2, -57.2, 26], hip: p => p.air ? -88 : -(cut4(p, 33.9, 31.6, 37.7, 39.5) + 21.8) })
      : patch({ k: .62, hx: 29.8, hy: 11, R: [43.3, 52], L: [48.5, 53.4], sF: [-33.9, -69.4, 49.2, 62.1], sB: [32.3, -75.8, 49.2, 62.1], hd: [-1.6, -90, 35], hip: p => p.air ? -129 : -(cut4(p, 48.5, 53.4, 43.3, 52) + 34.7) }), nhut: () => patch(), khoi: f => f === 1 ? patch() : { k: .63, tw: -1, hx: 14.3, hxB: -15.9, hy: 1.6, R: [35.0, 32.7], L: [26.0, 28.6], sF: [26.7, -51.2, 24.4, 15.2], sB: [-21.0, -49.5, 23.4, 13.3], hd: [3.4, -65.5, 36], hip: p => p.air ? -84 : -Math.max(vec(p.tL, 26.0)[1] + vec(p.kL, 28.6)[1] + 31.7, vec(p.tR, 35.0)[1] + vec(p.kR, 32.7)[1] + 28.6) },
  tuan: f => f === 1 ? { k: .5, tw: 1, hx: 12, hxB: -16, hy: 0, R: [45.2, 42.6], L: [44.3, 42.0], sF: [32.1, -57.7, 33.9, 28.4], sB: [-31.9, -55.0, 29.1, 21.9], hd: [2.6, -70.7, 40], hip: p => p.air ? -110 : -Math.max(vec(p.tL, 44.3)[1] + vec(p.kL, 42.0)[1] + 26, vec(p.tR, 45.2)[1] + vec(p.kR, 42.6)[1] + 24) } : { k: .5, tw: 1, hx: 12, hxB: -13.0, hy: 0, R: [46.5, 38.1], L: [46.8, 38.6], sF: [30.2, -57.5, 31.2, 24.1], sB: [-34.5, -50.7, 29.1, 18.4], hd: [-0.6, -72.3, 40], hip: p => p.air ? -110 : -Math.max(vec(p.tL, 46.8)[1] + vec(p.kL, 38.6)[1] + 26, vec(p.tR, 46.5)[1] + vec(p.kR, 38.1)[1] + 25.0) },
  khoa: () => tube({ hx: 16, R: [54, 40], L: [54, 40], up: 14, air: -108, sF: [30, -56, 38, 38], sB: [-36, -56, 38, 38] }), khoax: () => tube({ hx: 16, R: [54, 40], L: [54, 40], up: 14, air: -108, sF: [30, -56, 38, 38], sB: [-36, -56, 38, 38] }),
  rage: () => tube({ k: .66, hx: 9.8, R: [27.9, 24.7], L: [27.9, 24.7], up: 17.4, air: -67, hd: [1.5, -60.6, 29], sF: [19.7, -50, 22.7, 23.5], sB: [-19.7, -50, 22.7, 23.5] }), // đo theo rig cắt từ ảnh mẫu
  nhiem: () => ({ k: .63, tw: 0, hx: 7.9, hy: 0, R: [31, 36.5], L: [31, 36.5], sF: [-19.6, -38, 20.1, 23.8], sB: [20.1, -36.7, 20.1, 23.8], hd: [-1.8, -43.1, 32], hip: p => p.rot ? -76 : -9.5 - cut4(p, 31, 36.5, 31, 36.5) }), // đo theo rig cắt từ ảnh dáng đứng
  long: () => ({ k: .7, tw: 0, hx: 7.1, hy: 0, R: [33, 29.4], L: [32.3, 32], sF: [18.3, -45.0, 19.2, 19.2], sB: [-20.3, -42.4, 19.9, 17], hd: [1.0, -59.0, 30], hip: p => p.rot ? -71.4 : -Math.max(vec(p.tL, 32.3)[1] + vec(p.kL, 32)[1] + 12.9, vec(p.tR, 33)[1] + vec(p.kR, 29.4)[1] + 12.1) })
};
const LIMIT = { khuong: 1, tuan: 3, khoa: 0, khoax: 3, rage: 3, nhiem: 3, long: 3 }; // 1: rig tự chặn khuỷu gập ngược, 2: tự chặn gối gập ngược (cùng luật với drawBody của nhân vật đó)
const seen = p => { const L = LIMIT[id] || 0, q = { ...p }; if (L & 1) { q.fF = Math.max(q.fF, q.aF); q.fB = Math.max(q.fB, q.aB); } if (L & 2) { q.kL = Math.min(q.kL, q.tL); q.kR = Math.min(q.kR, q.tR); } return q; };
const CX = 400, CY = 412, VX = 262, VY = 252, Z = 3;
function points(c, p) { // toạ độ các khớp trên sân
  p = seen(p);
  const hip = [p.x || 0, (p.y || 0) + c.hip(p)], T = p.torso || 0, at = v => { const q = rot(v, p.rot || 0); return [CX + (hip[0] + q[0]) * c.k, CY + (hip[1] + q[1]) * c.k]; }, o = { hip: at([0, 0]) };
  for (const [n, s, a, f] of [['aF', c.sF, p.aF, p.fF], ['aB', c.sB, p.aB, p.fB]]) { const S = rot([s[0], s[1]], T), e = vec(a + c.tw * T, s[2]), h = vec(f + c.tw * T, s[3]), E = [S[0] + e[0], S[1] + e[1]]; o[n + 's'] = at(S); o[n + 'e'] = at(E); o[n + 'h'] = at([E[0] + h[0], E[1] + h[1]]); }
  for (const [n, l, x, a, f] of [['tR', c.R, c.hx, p.tR, p.kR], ['tL', c.L, c.hxB ?? -c.hx, p.tL, p.kL]]) { const e = vec(a, l[0]), h = vec(f, l[1]), E = [x + e[0], c.hy + e[1]]; o[n + 's'] = at([x, c.hy]); o[n + 'e'] = at(E); o[n + 'h'] = at([E[0] + h[0], E[1] + h[1]]); }
  const N = rot([c.hd[0], c.hd[1]], T), H = rot([0, -c.hd[2]], T + (p.head || 0)); o.torso = at(N); o.head = at([N[0] + H[0], N[1] + H[1]]); return o;
}

/* ---------- trạng thái ---------- */
let S = null, id = 'nhiem', form = 1, an = 'j1', ki = 0, sel = null, onion = false, playing = false, speed = 1, showFoe = false, pin = false, clip = null, ref = null, refMove = false, drag = null, orbT = 0;
let OV = clone(window.CHINH || {}), notes = [], hist = [], fut = [];
try { const s = JSON.parse(localStorage.getItem('ctttChinh')); if (s && s.ov) { OV = s.ov; notes = s.notes || []; } } catch (e) { }
window.CHINH = OV;
const store = () => { try { localStorage.setItem('ctttChinh', JSON.stringify({ ov: OV, notes })); } catch (e) { } };
const toast = t => { $('toast').textContent = t; $('toast').style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => $('toast').style.opacity = 0, 2200); };
const me = () => S.me(), orig = () => S.orig[form][an], live = () => me().set()[an], base = () => { const m = me(); return m.base ? m.base() : S.pose0; };
const ov = make => { let a = OV[id] = OV[id] || {}, b = a[form] = a[form] || {}; if (!b[an] && make) b[an] = orig().f ? { d: {} } : { k: clone(orig().k) }; const r = b[an]; if (!Object.keys(b).length) delete a[form]; if (OV[id] && !Object.keys(OV[id]).length) delete OV[id]; return r; };
function apply() { const m = me(); m.form = form; for (const n in S.orig[form]) { const o = ((OV[id] || {})[form] || {})[n]; m.set()[n] = o ? tunedMove(S.orig[form][n], o, base()) : S.orig[form][n]; } }
const snap = () => { hist.push(JSON.stringify([OV, notes])); if (hist.length > 80) hist.shift(); fut = []; };
const restore = s => { [OV, notes] = JSON.parse(s); window.CHINH = OV; apply(); store(); ui(); };
const loop = () => !!orig().f, frames = () => live().k || [];
const pose = (i = ki) => { const m = live(), q = m.f ? { ...base(), ...m.f(orbT) } : { ...base(), ...(m.k[i] || m.k[0])[1] }; if (m.air) q.air = true; return q; };
function setP(k, v) { v = Math.round(v * 10) / 10; const o = ov(true); if (o.d) { const q = { ...base(), ...orig().f(orbT) }; const d = Math.round((v - (q[k] || 0)) * 10) / 10; if (d) o.d[k] = d; else delete o.d[k]; } else o.k[ki][1][k] = v; apply(); }

/* ---------- nạp nhân vật ---------- */
let token = 0;
async function load(n, f = 1, a) {
  const t = ++token; stopPlay(); $('hint').textContent = 'Đang nạp ' + CHARS[n].name + '…';
  const A = await loadChar(n, 0), B = await loadChar(n === 'khuong' ? 'tuan' : 'khuong', 1); if (t !== token) return;
  SIDES.length = 0; SIDES.push(A, B); S = A; id = n; p1 = n; window.CHINH = {}; spawn(); window.CHINH = OV; S.pose0 = { ...A.me().pose };
  form = f; $('sF').innerHTML = (n === 'thac' ? [1, 2, 3] : [1, 2]).map(x => `<option value="${x}">Dạng ${x}</option>`).join(''); $('sF').value = form; moves(a);
}
const special = m => (m.k || []).some(f => f[2] && f[2].ultStart);
function moves(a) {
  const m = me(); m.form = form; const L = Object.keys(m.set()).filter(n => S.orig[form][n] && (S.orig[form][n].k || S.orig[form][n].f) && !special(S.orig[form][n]));
  $('sA').innerHTML = L.map(n => `<option value="${n}">${NAME[n] || n}${S.orig[form][n].n ? ' · ' + S.orig[form][n].n : ''}</option>`).join(''); an = L.includes(a) ? a : L.includes(an) ? an : L[0]; $('sA').value = an; apply(); const h = frames().findIndex(f => f[2] && f[2].hit); ki = Math.max(0, h); ui();
}

/* ---------- vẽ ---------- */
const v = $('v'), vc = v.getContext('2d'), arena = $('c').getContext('2d');
const toV = ([x, y]) => [(x - VX) * Z, (y - VY) * Z];
function backdrop() { arena.setTransform(1, 0, 0, 1, 0, 0); arena.globalAlpha = 1; arena.fillStyle = '#7f899b'; arena.fillRect(0, 0, 800, 450); arena.fillStyle = '#626a7a'; arena.fillRect(0, 412, 800, 38); }
function toView() { vc.imageSmoothingEnabled = false; vc.globalAlpha = 1; vc.drawImage($('c'), VX, VY, 300, 187, 0, 0, 900, 561); if (ref) { vc.save(); vc.globalAlpha = ref.al; vc.imageSmoothingEnabled = true; vc.drawImage(ref.im, ref.x, ref.y, ref.im.width * ref.s, ref.im.height * ref.s); vc.restore(); } }
function still() {
  if (!S) return; const m = me(); MOTION.on = false; S.clearFx(); m.form = form; m.x = CX; m.face = 1; m.alt = 0; m.hurtT = 0; m.an = an; m.t = 1; m.i = ki; m.ft = 1; if (m.auraK !== undefined || id === 'khoa') m.auraK = .8; backdrop();
  if (onion && !loop() && ki > 0) { m.pose = pose(ki - 1); m.draw(undefined, .35); }
  m.pose = pose(); m.draw();
  const f = frames()[ki], h = f && f[2] && f[2].hit; if (h) { arena.fillStyle = 'rgba(255,110,90,.22)'; arena.fillRect(CX + (h[4] ? -h[1] : 0), 412 - 96, h[1] * (h[4] ? 2 : 1), 96); arena.fillStyle = '#ff6e5a'; arena.fillRect(CX + h[1], 412 - 96, 1, 96); }
  toView(); const c = RIG[id](form);
  if (c && !pin) { const P = points(c, m.pose); handles = P; const ln = (a, b, col) => { vc.strokeStyle = 'rgba(0,0,0,.55)'; vc.lineWidth = 5; vc.beginPath(); vc.moveTo(...toV(P[a])); vc.lineTo(...toV(P[b])); vc.stroke(); vc.strokeStyle = col; vc.lineWidth = 2; vc.stroke(); };
    for (const [n, col] of [['aB', '#8fb7ff'], ['tL', '#8fb7ff'], ['tR', '#ffd27a'], ['aF', '#ffd27a']]) { ln(n + 's', n + 'e', col); ln(n + 'e', n + 'h', col); } ln('hip', 'torso', '#ffffff'); ln('torso', 'head', '#ffffff');
    for (const k of KEYS) { const [x, y] = toV(P[k]), big = /h$|hip|head/.test(k); vc.beginPath(); vc.arc(x, y, big ? 9 : 7, 0, 7); vc.fillStyle = k === sel ? '#ff6e5a' : /^(aB|tL)/.test(k) ? '#8fb7ff' : /^(aF|tR)/.test(k) ? '#ffd27a' : '#ffffff'; vc.fill(); vc.lineWidth = 2; vc.strokeStyle = '#14121c'; vc.stroke(); } } else handles = c ? points(c, m.pose) : null;
  notes.forEach((n, i) => { if (n.nv !== id || n.dang !== form || n.don !== an || (!loop() && n.khung !== ki + 1)) return; const [x, y] = toV([CX + n.x, CY + n.y]); vc.beginPath(); vc.arc(x, y, 12, 0, 7); vc.fillStyle = '#ff6e5a'; vc.fill(); vc.strokeStyle = '#fff'; vc.lineWidth = 2; vc.stroke(); vc.fillStyle = '#fff'; vc.font = '700 13px "Segoe UI",sans-serif'; vc.textAlign = 'center'; vc.fillText(i + 1, x, y + 5); vc.textAlign = 'left'; });
}
const KEYS = ['aBe', 'aBh', 'tLe', 'tLh', 'hip', 'tRe', 'tRh', 'torso', 'head', 'aFe', 'aFh']; let handles = null;

/* ---------- kéo khớp ---------- */
const near = (a, to) => { while (a - to > 180) a -= 360; while (a - to < -180) a += 360; return a; };
function dragTo(k, wx, wy) {
  const c = RIG[id](form), p = seen(pose()), hip = [p.x || 0, (p.y || 0) + c.hip(p)], loc = rot([(wx - CX) / c.k - hip[0], (wy - CY) / c.k - hip[1]], -(p.rot || 0)), T = p.torso || 0;
  if (k === 'hip') { const h0 = c.hip(p); setP('x', clampN((wx - CX) / c.k, -120, 160)); setP('y', clampN((wy - CY) / c.k - h0, -140, 100)); return; }
  if (k === 'torso') { const b = deg(c.hd[0], -c.hd[1]); return setP('torso', clampN(deg(loc[0], -loc[1]) - b, -110, 110)); }
  if (k === 'head') { const N = rot([c.hd[0], c.hd[1]], T); return setP('head', clampN(near(deg(loc[0] - N[0], -(loc[1] - N[1])) - T, 0), -45, 45)); }
  const n = k.slice(0, 2), isArm = n[0] === 'a', lo = isArm ? 'f' + n[1] : 'k' + n[1], s = isArm ? (n === 'aF' ? c.sF : c.sB) : null, l1 = isArm ? s[2] : (n === 'tR' ? c.R : c.L)[0], l2 = isArm ? s[3] : (n === 'tR' ? c.R : c.L)[1];
  const O = isArm ? rot([s[0], s[1]], T) : [n === 'tR' ? c.hx : c.hxB ?? -c.hx, c.hy], dx = loc[0] - O[0], dy = loc[1] - O[1], w = isArm ? c.tw * T : 0, d = Math.hypot(dx, dy) || 1;
  if (k[2] === 'e') { const was = p[n], a = near(deg(dx, dy) - w, was); setP(n, a); setP(lo, p[lo] + a - was); return; } // kéo khuỷu, gối: khúc ngoài đi theo
  const L = clampN(d, Math.abs(l1 - l2) + 1, l1 + l2 - .3), A = Math.acos(clampN((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)) / D2R, B = Math.acos(clampN((l2 * l2 + L * L - l1 * l1) / (2 * l2 * L), -1, 1)) / D2R, phi = deg(dx, dy);
  const lim = LIMIT[id] || 0, fwd = isArm ? lim & 1 || p[lo] >= p[n] - 2 : !(lim & 2) && p[lo] > p[n] + 2, a = near((fwd ? phi - A : phi + A) - w, p[n]), f = near((fwd ? phi + B : phi - B) - w, a); setP(n, a); setP(lo, f); // khuỷu, gối giữ đúng chiều gập đang có
}
const clampN = (x, a, b) => Math.max(a, Math.min(b, x));
const mouse = e => { const r = v.getBoundingClientRect(), k = Math.min(r.width / 900, r.height / 561), ox = r.left + (r.width - 900 * k) / 2, oy = r.top + (r.height - 561 * k) / 2; return [(e.clientX - ox) / k, (e.clientY - oy) / k]; };
v.addEventListener('pointerdown', e => {
  if (!S) return; if (playing) return stopPlay(); const [mx, my] = mouse(e), w = [mx / Z + VX, my / Z + VY]; v.setPointerCapture(e.pointerId);
  if (refMove && ref) { drag = { ref: [mx - ref.x, my - ref.y] }; return; }
  let best = null, bd = 1e9; if (handles) for (const k of KEYS) { const [x, y] = toV(handles[k]), d = Math.hypot(x - mx, y - my) - (/h$|head/.test(k) ? 4 : 0); if (d < bd) { bd = d; best = k; } }
  if (pin) { snap(); notes.push({ nv: id, dang: form, don: an, khung: ki + 1, x: Math.round(w[0] - CX), y: Math.round(w[1] - CY), phan: PART[best] || '', text: '' }); setPin(false); store(); ui(); const t = document.querySelectorAll('.note textarea'); if (t.length) t[t.length - 1].focus(); return; }
  if (best && bd < 22) { snap(); sel = best; drag = { k: best }; still(); }
});
v.addEventListener('pointermove', e => { if (!drag) return; const [mx, my] = mouse(e); if (drag.ref) { ref.x = mx - drag.ref[0]; ref.y = my - drag.ref[1]; return still(); } dragTo(drag.k, mx / Z + VX, my / Z + VY); still(); sliders(); });
addEventListener('pointerup', () => { if (drag) { const r = drag.ref; drag = null; if (!r) { store(); ui(); } } });

/* ---------- xem thử ---------- */
let raf = 0, tick0 = 0, accu = 0, rest = 0;
function startPlay() { if (!S) return; playing = true; $('play').textContent = 'Dừng (Space)'; MOTION.on = true; rewind(); tick0 = performance.now(); accu = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(run); }
function stopPlay() { playing = false; $('play').textContent = 'Xem thử (Space)'; cancelAnimationFrame(raf); if (S) { reuse(); still(); } }
function reuse() { if (S.cut() || S.ult()) spawn(); const m = me(); m.form = form; m.x = CX; m.face = 1; m.alt = m.vy = 0; m.hp = 1000; m.en = 300; m.hurtT = 0; S.clearFx(); apply(); }
function rewind() { reuse(); const m = me(), f = SIDES[1].me(); m._mo = null; m.pose = { ...base() }; m.play('idle'); for (let i = 0; i < 14; i++) S.settleStep(); if (!loop()) m.x = CX - 30; f.hp = 1000; f.x = 500; f.alt = f.vy = 0; f.face = -1; f.play('idle'); SIDES[1].clearFx(); m.play(an); rest = 0; }
function run(t) {
  if (!playing) return; accu += Math.min(60, t - tick0) * speed; tick0 = t; let n = 0;
  while (accu > 16.66 && n++ < 6) { accu -= 16.66; const m = me(); S.settleStep(); if (showFoe) SIDES[1].settleStep(); else SIDES[1].me().x = 790; if (S.cut() || S.ult()) { toast('Chiêu này có cảnh phim, xem bằng Đấu thử'); return stopPlay(); } if (!loop() && m.an !== an && (m.an === 'idle' || rest)) { if (++rest > 26) rewind(); } }
  backdrop(); S.under(); if (showFoe) SIDES[1].me().draw(); S.body(); S.over(); toView(); raf = requestAnimationFrame(run);
}

/* ---------- bảng bên phải và thanh khung ---------- */
const h = (t, a = {}, ...c) => { const e = document.createElement(t); for (const k in a) k in e ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...c); return e; };
function row(label, val, lo, hi, step, fn, changed) {
  const r = h('input', { type: 'range', min: Math.min(lo, val), max: Math.max(hi, val), step }), n = h('input', { type: 'number', step }), lb = h('label', { textContent: label }); r.value = n.value = val; r.setAttribute('aria-label', label); n.setAttribute('aria-label', label + ' (số)'); let on = false;
  const go = (x, end) => { if (!isFinite(x)) return; if (!on) { snap(); on = true; } r.value = n.value = x; fn(x); still(); if (end) { on = false; store(); timeline(); } };
  r.oninput = () => go(+r.value); r.onchange = () => go(+r.value, 1); n.onchange = () => go(+n.value, 1); return h('div', { className: 'row' + (changed ? ' ch' : '') }, lb, r, n);
}
let jointBox = null;
function sliders() {
  if (!jointBox) return; const p = pose(), o = loop() ? { ...base(), ...orig().f(orbT) } : { ...base(), ...((orig().k[ki] || orig().k[0])[1]) }; jointBox.innerHTML = '';
  for (const [k, l, a, b] of JOINTS) if (typeof p[k] === 'number' || ['x', 'y', 'rot'].includes(k)) jointBox.append(row(l, Math.round((p[k] || 0) * 10) / 10, a, b, 1, x => setP(k, x), Math.abs((p[k] || 0) - (o[k] || 0)) > .2));
  for (const k in MORE) if (typeof p[k] === 'number') jointBox.append(row(MORE[k], p[k], k === 'al' || k === 'g' ? 0 : -180, k === 'al' || k === 'g' ? 1 : 300, k === 'al' || k === 'g' ? .05 : 1, x => setP(k, x), p[k] !== o[k]));
}
const EVN = { lunge: 'Lao tới', shake: 'Rung màn hình', gust: 'Gió đòn', dash2: 'Lướt tới' };
function side() {
  const b = $('side'); b.innerHTML = ''; const f = frames()[ki];
  if (!loop()) { b.append(h('h3', { textContent: `Khung ${ki + 1} / ${frames().length}` }), row('Số nhịp (1/60 s)', f[0], 1, 60, 1, x => { ov(true).k[ki][0] = Math.max(1, Math.round(x)); apply(); }, orig().k[ki] && f[0] !== orig().k[ki][0]));
    const ev = f[2]; if (ev && ev.hit) { const set = (i, x) => { ov(true).k[ki][2].hit[i] = x; apply(); }, s = h('select', {}, ...[['', 'Khựng nhẹ'], ['stun', 'Choáng'], ['down', 'Ngã'], ['launch', 'Hất văng'], ['soft', 'Chạm nhẹ']].map(([v, t]) => h('option', { value: v, textContent: t }))); s.value = ev.hit[3] || ''; s.onchange = () => { snap(); set(3, s.value || 0); store(); still(); };
      b.append(h('h3', { textContent: 'Đòn trúng' }), row('Sát thương gốc', ev.hit[0], 0, 150, 1, x => set(0, x)), row('Tầm đánh', ev.hit[1], 20, 400, 5, x => set(1, x)), row('Đẩy lùi', ev.hit[2], 0, 40, 1, x => set(2, x)), h('div', { className: 'row' }, h('label', { textContent: 'Địch bị' }), s, '')); }
    if (ev) for (const k in ev) if (EVN[k] && typeof ev[k] === 'number') b.append(row(EVN[k], ev[k], 0, k === 'dash2' ? 400 : 60, 1, x => { ov(true).k[ki][2][k] = x; apply(); }));
    const other = ev ? Object.keys(ev).filter(k => k !== 'hit' && !EVN[k]) : []; if (other.length) b.append(h('p', { className: 'mu', textContent: 'Khung này còn gọi hiệu ứng riêng (' + other.join(', ') + '). Muốn đổi hiệu ứng thì ghim ghi chú cho Claude.' })); }
  else b.append(h('h3', { textContent: 'Động tác lặp' }), h('p', { className: 'mu', textContent: 'Kéo dáng là cộng thêm góc vào cả chu kỳ, nhịp chuyển động giữ nguyên.' }), row('Xem ở nhịp', orbT, 0, 60, 1, x => { orbT = x; sliders(); }));
  if (ref) b.append(h('h3', { textContent: 'Ảnh mẫu' }), row('Độ mờ', ref.al, 0, 1, .05, x => { ref.al = x; }), row('Cỡ', ref.s, .05, 6, .05, x => { ref.s = x; }), h('button', { textContent: 'Bỏ ảnh mẫu', onclick: () => { ref = null; refMove = false; $('tRefMove').hidden = true; ui(); } }));
  b.append(h('h3', { textContent: 'Khớp' })); if (!RIG[id](form)) b.append(h('p', { className: 'mu', textContent: 'Dạng này có thân đặc biệt nên chỉ chỉnh bằng thanh trượt, không kéo trên hình được.' })); jointBox = h('div'); b.append(jointBox); sliders();
  const mine = notes.filter(n => n.nv === id && n.dang === form && n.don === an); b.append(h('h3', { textContent: 'Ghi chú cho Claude' + (notes.length ? ` (${notes.length} tất cả)` : '') }));
  if (!mine.length) b.append(h('p', { className: 'mu', textContent: 'Chỗ nào kéo không ra ý, như tóc, áo, màu, hiệu ứng, thì bấm "Ghim ghi chú" rồi chấm vào đó.' }));
  for (const n of mine) { const t = h('textarea', { value: n.text, placeholder: 'Ví dụ: tay áo ngắn lại, thêm lửa xanh ở nắm đấm' }); t.oninput = () => { n.text = t.value; store(); }; b.append(h('div', { className: 'note' }, h('small', { textContent: `${notes.indexOf(n) + 1}. Khung ${n.khung}${n.phan ? ', gần ' + n.phan : ''} ` }), h('button', { textContent: 'Xoá', onclick: () => { snap(); notes.splice(notes.indexOf(n), 1); store(); ui(); } }), t)); }
}
function timeline() {
  const b = $('tl'); b.innerHTML = ''; if (loop()) { b.append(h('p', { className: 'mu', textContent: 'Động tác này lặp liên tục, không chia khung.' })); return; }
  frames().forEach((f, i) => { const e = f[2]; b.append(h('button', { className: 'kf' + (i === ki ? ' on' : '') + (e && e.hit ? ' hit' : ''), title: 'Khung ' + (i + 1), style: `width:${clampN(f[0] * 7, e ? 84 : 58, 220)}px`, onclick: () => { if (playing) stopPlay(); ki = i; ui(); } }, i + 1 + (e && e.hit ? ' · trúng' : e ? ' · chiêu' : ''), h('small', { textContent: (f[0] > 999 ? 'giữ' : f[0] + ' nhịp') }))); });
}
function ui() {
  ki = clampN(ki, 0, Math.max(0, frames().length - 1)); timeline(); side(); if (!playing) still();
  const ch = !!((OV[id] || {})[form] || {})[an]; $('reset').disabled = !ch; $('undo').disabled = !hist.length; $('redo').disabled = !fut.length; for (const k of ['kAdd', 'kDel']) $(k).disabled = loop() || k === 'kDel' && frames().length < 2;
  $('hint').textContent = pin ? 'Bấm vào chỗ muốn ghi chú.' : RIG[id](form) ? 'Kéo các chấm tròn: vàng là tay chân trước, xanh là tay chân sau, trắng là hông, cổ, đầu.' : 'Dạng này chỉnh bằng thanh trượt bên phải.'; for (const o of $('sA').options) o.style.color = ((OV[id] || {})[form] || {})[o.value] ? '#7fdca4' : '';
}

/* ---------- xuất ---------- */
const tidy = () => { const o = {}; for (const a in OV) for (const b in OV[a]) for (const c in OV[a][b]) { const x = OV[a][b][c]; if (x.d && !Object.keys(x.d).length) continue; ((o[a] = o[a] || {})[b] = o[a][b] || {})[c] = x; } return o; };
function report() {
  const o = tidy(), L = ['Đây là bản chỉnh từ trang chỉnh dáng của Võ đường CTTT. Áp phần JSON vào game đúng như vậy, rồi làm theo các ghi chú.', '', '## Động tác đã chỉnh']; let n = 0;
  for (const a in o) for (const b in o[a]) for (const c in o[a][b]) { n++; L.push(`- ${CHARS[a].name}, dạng ${b}, ${NAME[c] || c}${o[a][b][c].d ? ' (lệch: ' + JSON.stringify(o[a][b][c].d) + ')' : `: ${o[a][b][c].k.length} khung`}`); } if (!n) L.push('- Không có');
  L.push('', '## Ghi chú'); notes.forEach((q, i) => L.push(`${i + 1}. ${CHARS[q.nv].name}, dạng ${q.dang}, ${NAME[q.don] || q.don}, khung ${q.khung}, tại (${q.x}, ${q.y}) so với chân${q.phan ? ', gần ' + q.phan : ''}: ${q.text || '(chưa viết)'}`)); if (!notes.length) L.push('Không có');
  return L.join('\n') + '\n\n```json\n' + JSON.stringify({ CHINH: o, ghichu: notes }) + '\n```\n';
}
const down = (name, text) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
$('copy').onclick = async () => { const t = report(); try { await navigator.clipboard.writeText(t); toast('Đã chép. Dán vào khung chat với Claude.'); } catch (e) { down('chinh-dang.txt', t); toast('Trình duyệt không cho chép nên đã tải file chinh-dang.txt'); } };
$('save').onclick = () => { down('chinh.js', '// Bản chỉnh tay từ trang dau/chinh-dang.html. Đặt vào game-pk/shared/chinh.js\nwindow.CHINH = ' + JSON.stringify(tidy()) + ';\n'); toast('Chép đè file này vào game-pk/shared/chinh.js là game nhận'); };
$('imp').onclick = () => $('fJs').click();
$('fJs').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const t = await f.text(); try { const i = t.indexOf('{"'), j = t.lastIndexOf('}'); const o = JSON.parse(t.slice(i, j + 1)); snap(); OV = o.CHINH || o; notes = o.ghichu || notes; window.CHINH = OV; apply(); store(); ui(); toast('Đã mở ' + f.name); } catch (x) { toast('File này không đọc được'); } };
$('fight').onclick = async () => { stopPlay(); if (document.activeElement) document.activeElement.blur(); $('stage').classList.add('on'); window.CHINH_EDIT = 0; MOTION.on = true; mode = 'cpu'; const o = id, f0 = form, a0 = an; window.CHINH = OV; $('back').onclick = async () => { window.DBG_HOLD = 1; window.CHINH_EDIT = 1; $('stage').classList.remove('on'); hushDom(); await load(o, f0, a0); }; p1 = id; p2 = id === 'khuong' ? 'tuan' : 'khuong'; ready = false; await start(); SIDES[0].me().form = f0; scene = 'fight'; ready = true; window.DBG_HOLD = 0; };

/* ---------- nút ---------- */
$('sC').innerHTML = IDS.map(i => `<option value="${i}">${CHARS[i].name}</option>`).join(''); $('sC').value = id;
$('sC').onchange = e => { load(e.target.value, 1); e.target.blur(); }; $('sF').onchange = e => { stopPlay(); form = +e.target.value; moves(); e.target.blur(); }; $('sA').onchange = e => { stopPlay(); an = e.target.value; ki = Math.max(0, (S.orig[form][an].k || []).findIndex(f => f[2] && f[2].hit)); ui(); e.target.blur(); };
const undo = () => { if (hist.length) { fut.push(JSON.stringify([OV, notes])); restore(hist.pop()); } }, redo = () => { if (fut.length) { hist.push(JSON.stringify([OV, notes])); restore(fut.pop()); } };
$('undo').onclick = undo; $('redo').onclick = redo; $('reset').onclick = () => { snap(); delete OV[id][form][an]; apply(); store(); ui(); };
const setPin = x => { pin = x; $('tPin').classList.toggle('on', x); }; $('tPin').onclick = () => { stopPlay(); setPin(!pin); ui(); }; $('tOn').onclick = () => { onion = !onion; $('tOn').classList.toggle('on', onion); still(); };
const useImg = f => { const im = new Image(); im.onload = () => { ref = { im, al: .5, s: Math.min(1, 400 / im.height), x: 60, y: 90 }; $('tRefMove').hidden = false; ui(); }; im.src = URL.createObjectURL(f); }; $('tRef').onclick = () => $('fImg').click(); $('fImg').onchange = e => { if (e.target.files[0]) useImg(e.target.files[0]); e.target.value = ''; };
addEventListener('paste', e => { const i = [...(e.clipboardData || {}).items || []].find(x => x.type.startsWith('image/')); if (i) useImg(i.getAsFile()); }); $('tRefMove').onclick = () => { refMove = !refMove; $('tRefMove').classList.toggle('on', refMove); };
$('play').onclick = () => playing ? stopPlay() : startPlay(); $('foe').onclick = () => { showFoe = !showFoe; $('foe').classList.toggle('on', showFoe); if (playing) rewind(); };
document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { speed = +b.dataset.sp; document.querySelectorAll('[data-sp]').forEach(x => x.classList.toggle('on', x === b)); });
$('kAdd').onclick = () => { snap(); const k = ov(true).k, f = clone(k[ki]); k.splice(ki + 1, 0, [Math.min(f[0], 6), f[1]]); ki++; apply(); store(); ui(); }; $('kDel').onclick = () => { if (frames().length < 2) return; snap(); ov(true).k.splice(ki, 1); ki = Math.max(0, ki - 1); apply(); store(); ui(); };
$('kCopy').onclick = () => { clip = {}; const p = pose(); for (const [k] of JOINTS) if (typeof p[k] === 'number') clip[k] = p[k]; toast('Đã chép dáng, sang khung hay nhân vật khác rồi dán'); }; $('kPaste').onclick = () => { if (!clip) return toast('Chưa chép dáng nào'); snap(); const p = pose(); for (const k in clip) if (typeof p[k] === 'number') setP(k, clip[k]); store(); ui(); };
$('kMir').onclick = () => { const p = pose(); snap(); for (const [a, b] of [['aF', 'aB'], ['fF', 'fB'], ['tR', 'tL'], ['kR', 'kL'], ['fR', 'fL']]) if (typeof p[a] === 'number' && typeof p[b] === 'number') { setP(a, p[b]); setP(b, p[a]); } store(); ui(); };
window.onEditKey = e => {
  if (!window.DBG_HOLD) { if (e.code === 'Escape') { $('back').onclick(); return true; } return false; }
  const typing = /TEXTAREA|SELECT/.test(e.target.tagName) || e.target.type === 'number'; if (typing) return true;
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') { e.preventDefault(); redo(); }
  else if (e.code === 'Space') { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); playing ? stopPlay() : startPlay(); } else if (e.code === 'ArrowLeft' && !loop()) { ki--; ui(); } else if (e.code === 'ArrowRight' && !loop()) { ki++; ui(); }
  return true;
};
window.CHINHDANG = { load, points, RIG, state: () => ({ id, form, an, ki, OV, notes }), report };
load(id, 1, 'j1').catch(e => { $('hint').textContent = 'Không mở được: ' + e.message; console.error(e); });
})();
