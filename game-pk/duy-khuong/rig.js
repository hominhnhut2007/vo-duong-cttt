// Khung xương + xúc tu của Duy Khương. Mọi thứ vẽ ở 800x450 rồi phóng to để giữ nét pixel.
const IMG = new Image(); IMG.src = 'atlas.png'; if (window.ATLAS_DATA) IMG.src = window.ATLAS_DATA; // bản nhúng, để mở bằng file:// vẫn chốt pixel được (shared/embed_atlas.py)
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
/* cỡ người trong sân: vẽ đầy đủ rồi thu mềm về còn khoảng 2/3, cùng kiểu với Minh Nhựt */
const SPRK = .63, HS = 1.05; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px (SPRK: cỡ cả người, HS: cỡ đầu)
/* đầu chép từng pixel theo ảnh mẫu (src/head_ref.png -> src/head_px1.png, đúng cỡ trong sân) */
const HP = new Image(); HP.src = 'data:image/png;base64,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';
const HP_AX = 13, HP_AY = 28; // điểm cổ trong ảnh đầu
let HLATE = false, HPASTE = null; const hcv = document.createElement('canvas'); hcv.width = 40; hcv.height = 40; const hcx = hcv.getContext('2d');
function headPx() { // trong sân: ghi lại chỗ đặt đầu để dán sau bước chốt pixel; ngoài sân: vẽ phóng ngược để thu về đúng cỡ
  if (HLATE) { const m = g.getTransform(); HPASTE = { x: m.e, y: m.f, a: Math.atan2(m.b, m.d) }; return; }
  if (!HP.complete || !HP.naturalWidth) { g.save(); g.scale(HS, HS); part('head'); g.restore(); return; }
  g.save(); g.imageSmoothingEnabled = false; g.scale(1 / SPRK, 1 / SPRK); g.drawImage(HP, -HP_AX, -HP_AY); g.restore();
}
function blit(px, py, k = SPRK, dy = 0) { STYLE.blit(g, off, px, py, k, dy); } // chốt pixel chung: shared/style.js
const R = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;

/* ---------- hình cơ bản, không khử răng cưa ---------- */
const DISCS = new Map();
function disc(x, y, r, c) { // mỗi cỡ/màu chỉ vẽ một lần rồi dùng lại cho nhanh
  r = Math.max(0, Math.round(r)); const k = r + c; let s = DISCS.get(k);
  if (!s) {
    s = document.createElement('canvas'); s.width = s.height = 2 * r + 3; const q = s.getContext('2d'); q.fillStyle = c;
    for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j + r * .6))); q.fillRect(r + 1 - w, r + 1 + j, 2 * w + 1, 1); }
    DISCS.set(k, s);
  }
  g.drawImage(s, Math.round(x) - r - 1, Math.round(y) - r - 1);
}
function line(x0, y0, x1, y1, w, c) {
  g.fillStyle = c; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w);
}
function box(x, y, w, h, c, o = '#1a1024') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h);
}
function arc(x, y, r0, r1, a0, a1, c, k = 1) {
  g.fillStyle = c;
  for (let j = -r1; j <= r1; j += 2) for (let i = -r1; i <= r1; i += 2) {
    const d = Math.hypot(i, j); if (d > r1) continue;
    let a = Math.atan2(j, i) / R; while (a < a0) a += 360; while (a >= a0 + 360) a -= 360; if (a > a1) continue;
    const u = (a - a0) / (a1 - a0);
    if (d > r1 - (r1 - r0) * Math.sin(Math.PI * u) * k) g.fillRect(Math.round(x + i), Math.round(y + j), 2, 2);
  }
}
function burst(x, y, r, rot, c = '#d97757', n = 12, w = 3) {
  for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n, q = r * (i % 2 ? .78 : 1); line(x, y, x + Math.cos(a) * q, y + Math.sin(a) * q, w, c); }
}
function star4(x, y, r, c) {
  g.fillStyle = c;
  for (let j = -r; j <= r; j++) { const w = Math.round(r * Math.pow(1 - Math.abs(j) / r, 2.2)); g.fillRect(Math.round(x) - w, Math.round(y) + j, 2 * w + 1, 1); }
}

/* ---------- khung xương: 0 độ = chỉ thẳng xuống, dương = về phía trước mặt ---------- */
function part(n, rot = 0, fx = 1) {
  const p = ATLAS[n]; g.save(); g.rotate(rot * R); g.scale(fx, 1);
  g.drawImage(IMG, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]); g.restore();
}
// khớp nối liền: lót ống vải và ống da dưới các mảnh tay, gập mạnh cũng không hở
function bridge(x0, y0, x1, y1, r, c) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (const [rr, cc] of [[r + 1, '#1a1024'], [r, c]]) for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, rr, cc);
}
function at(x, y, rot, f) { g.save(); g.translate(x, y); g.rotate(rot * R); f(); g.restore(); }
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];

const IDLE = { x: 0, y: 0, rot: 0, torso: 0, head: 0, aB: -28, fB: -34, aF: 27, fF: 112, tL: -42, kL: 8, tR: 43, kR: 31, fL: 0, fR: 0, flip: 1 };
function footDepth(p) {
  const a = dir(p.tL, 30), b = dir(p.kL, 35), c = dir(p.tR, 38), d = dir(p.kR, 37);
  return Math.max(a[1] + b[1], c[1] + d[1] + 1);
}
function draw1(p) { // gốc toạ độ: điểm chạm đất
  const hip = p.air ? -88 : -(footDepth(p) + 20);
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate(p.rot * R);
  const leg = (hx, t, k, f, th, sh, lt, lk, bt, bk, flip) => {
    const K = dir(t, lt), A = dir(k, lk);
    at(hx + K[0] + A[0], 2 + K[1] + A[1], f, () => part('foot', 0, flip ? -1 : 1));
    at(hx + K[0], 2 + K[1], 0, () => part(sh, bk - k));
    at(hx, 2, 0, () => part(th, bt - t));
  };
  leg(13, p.tR, p.kR, p.fR, 'thighR', 'shinR', 38, 37, 43, 31, 0);
  leg(-13, p.tL, p.kL, p.fL, 'thighL', 'shinL', 30, 35, -42, 8, p.flip);
  g.rotate(p.torso * R);
  const arm = (sx, sy, a, f, sl, fo, l, ba, bf) => {
    const E = dir(a, l), W = dir(f, 22);
    bridge(sx, sy, sx + E[0], sy + E[1], 6, '#d8cfb9'); bridge(sx + E[0], sy + E[1], sx + E[0] + W[0], sy + E[1] + W[1], 4, '#f0b48a');
    if (p.noLap && fo === 'foreF') { const H2 = dir(f, 22); disc(sx + E[0] + H2[0], sy + E[1] + H2[1], 7, '#1a1024'); disc(sx + E[0] + H2[0], sy + E[1] + H2[1], 6, '#f0b48a'); } else at(sx + E[0], sy + E[1], 0, () => part(fo, bf - f)); at(sx, sy, 0, () => part(sl, ba - a)); // noLap: laptop đang bay đi (Overclock)
    if (sl === 'sleeveB') { const H2 = dir(f, 24), q = g.getTransform().transformPoint(new DOMPoint(sx + E[0] + H2[0], sy + E[1] + H2[1])); HAND = { x: q.x, y: q.y }; }
  };
  part('torso'); at(1, -62, p.head, headPx);
  arm(23, -47, p.aF, p.fF, 'sleeveF', 'foreF', 28, 27, 112);
  arm(-23, -47, p.aB, p.fB, 'sleeveB', 'foreB', 26, -28, -34);
  g.restore();
}

/* ---------- dạng 2: t = [x, y, cong lên?, hướng đâm], y tính từ mặt đất ---------- */
const T_BACK = [-92, -178, 1], T_FRONT = [88, -172, 1], T_LB = [-82, -4, 0], T_LF = [78, -4, 0];
const HOV = { x: 0, y: -8, rot: 0, torso: 0, head: 0, aL: -14, aR: 3, kL: -37, kR: -33, f: 62, t: [T_BACK, T_FRONT, T_LB, T_LF], open: [1, 1, .8, .8], grow: 1, glow: 0 };
function claw(x, y, a, open) {
  const n = 11, sp = lerp(.5, Math.PI, open), r = lerp(38, 31, open);
  for (const [w, c] of [[7, '#2a1210'], [4, '#d97757']]) for (let i = 0; i < n; i++) {
    const b = a + (i / (n - 1) * 2 - 1) * sp * (open > .9 ? (n - 1) / n : 1), q = r * (i % 2 ? .76 : 1);
    line(x, y, x + Math.cos(b) * q, y + Math.sin(b) * q, w, c);
  }
  disc(x, y, 8, '#2a1210'); disc(x, y, 7, '#d97757'); disc(x, y, 3, '#fff0cf');
}
function tentacle(x0, y0, x3, y3, up, side, open, grow, ang) {
  const L = Math.hypot(x3 - x0, y3 - y0); let x1, y1, x2, y2;
  if (up) { x1 = x0 + side * -18; y1 = y0 - Math.max(46, L * .42); x2 = x3 - side * 30; y2 = y3 - Math.max(30, L * .22); }
  else { x1 = x0 + side * 52; y1 = y0 - 8; x2 = x3 + side * 4; y2 = y3 - 70; }
  if (ang !== undefined) { x2 = x3 - Math.cos(ang) * 60; y2 = y3 - Math.sin(ang) * 60; }
  const n = Math.max(10, Math.ceil(L / 3)), pts = [];
  for (let i = 0; i <= n * grow; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3, t]);
  }
  if (pts.length < 2) return;
  const rad = t => Math.round(10 - 3 * t);
  for (const [a, b, t] of pts) disc(a, b, rad(t) + 1, '#2a1210');
  let acc = 0, pv = pts[0];
  pts.forEach((q, i) => {
    acc += Math.hypot(q[0] - pv[0], q[1] - pv[1]); pv = q;
    const joint = acc % 30 < 8, r = rad(q[2]);
    disc(q[0], q[1], r, joint ? '#c99a55' : '#a8431f');
    disc(q[0] - 1, q[1] - 1, r - 2, joint ? '#f6dfb0' : '#d97757');
    if (!joint && i % 2) disc(q[0] - 2, q[1] - 2, 1, '#f0a37f');
  });
  const e = pts[pts.length - 1], f = pts[Math.max(0, pts.length - 4)];
  claw(e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), open);
}
function draw2(p) {
  g.save(); g.translate(Math.round(p.x), Math.round(p.y - 118));
  const a = (p.rot + p.torso) * R, rt = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const root = [rt(-20, -34), rt(-14, -40), rt(-18, -18), rt(-10, -14)];
  p.t.forEach((q, i) => tentacle(root[i][0], root[i][1], q[0], q[1] + 118 - p.y, q[2], i % 2 ? 1 : -1, p.open[i], p.grow, q[3]));
  g.rotate((p.rot + p.torso) * R);
  const leg = (hx, hy, k, sh, bk) => {
    const A = dir(k, 33); at(hx + A[0], hy + A[1], p.f, () => part('foot2')); at(hx, hy, 0, () => part(sh, bk - k));
  };
  leg(10, 40, p.kR, 'shinR2', -33); leg(-5, 32, p.kL, 'shinL2', -37);
  // MacBook gập, khoá sau lưng
  at(-25, -27, -13, () => { box(-5, -26, 9, 52, '#b9bdc3'); g.fillStyle = '#e8eaed'; g.fillRect(-5, -26, 3, 52); burst(-3, -2, 7 + p.glow * 4, performance.now() / (p.glow ? 120 : 900), '#d97757', 8, 2); });
  part('body2');
  at(20, -37, 0, () => part('armR2', 3 - p.aR));
  at(10, -52, p.head, headPx);
  at(-10, -41, 0, () => part('armL2', -14 - p.aL));
  g.restore();
}
