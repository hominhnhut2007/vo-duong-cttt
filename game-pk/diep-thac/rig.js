// Khung xương của Diệp Thác. Phần hình cơ bản giống hệt bên Duy Khương.
const IMG = new Image(); IMG.src = 'atlas.png'; if (window.ATLAS_DATA) IMG.src = window.ATLAS_DATA; // bản nhúng, để mở bằng file:// vẫn chốt pixel được (shared/embed_atlas.py)
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
/* cỡ người trong sân: vẽ đầy đủ rồi thu mềm về còn khoảng 2/3, cùng kiểu với Minh Nhựt */
const SPRK = .62; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px (Thác là mốc)
function blit(px, py, k = SPRK, dy = 0) { STYLE.blit(g, off, px, py, k, dy); } // chốt pixel chung: shared/style.js
const R = Math.PI / 180;
/* đầu dạng 1 chép từng pixel theo ảnh mẫu (src/head_ref.png -> src/head_px1.png, đúng cỡ trong sân) */
const HP = new Image(); HP.src = 'data:image/png;base64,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';
const HP_AX = 12, HP_AY = 23; // điểm cổ trong ảnh đầu
let HLATE = false, HPASTE = null; const hcv = document.createElement('canvas'); hcv.width = 40; hcv.height = 40; const hcx = hcv.getContext('2d');
function headPx() { // trong sân: ghi lại chỗ đặt đầu để dán sau bước chốt pixel; ngoài sân: vẽ phóng ngược để thu về đúng cỡ
  if (HLATE) { const m = g.getTransform(); HPASTE = { x: m.e, y: m.f, a: Math.atan2(m.b, m.d) }; return; }
  if (!HP.complete || !HP.naturalWidth) return part('head');
  g.save(); g.imageSmoothingEnabled = false; g.scale(1 / SPRK, 1 / SPRK); g.drawImage(HP, -HP_AX, -HP_AY); g.restore();
}
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;

/* ---------- hình cơ bản, không khử răng cưa ---------- */
function disc(x, y, r, c) {
  g.fillStyle = c; x = Math.round(x); y = Math.round(y);
  for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j + r * .6))); g.fillRect(x - w, y + j, 2 * w + 1, 1); }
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

const IDLE = { x: 0, y: 0, rot: 0, torso: 0, head: 0, aB: -26, fB: 12, aF: 30, fF: 98, tL: -34, kL: 2, tR: 36, kR: 22, fL: 0, fR: 0, flip: 1, al: 1, tail: 0 };
const LURK = { ...IDLE, torso: 13, head: -10, aB: -48, fB: 18, aF: 34, fF: 74, tL: -50, kL: -4, tR: 54, kR: 12, tail: 6 };
const RIDE = { ride: 1, flip: 0, torso: 10, head: -6, tR: 104, kR: -12, tL: 98, kL: -14, aF: 8, fF: 82, aB: 64, fB: 70 };
function footDepth(p) {
  const a = dir(p.tL, 31), b = dir(p.kL, 35), c = dir(p.tR, 39), d = dir(p.kR, 38);
  return Math.max(a[1] + b[1], c[1] + d[1] + 1);
}
function boil(x, y, k) { // cục áp xê trên đít (vẫn mặc quần), k: 0 → 1.6
  const r = Math.round(6 + 15 * k), pulse = Math.round(Math.sin(performance.now() / 110) * k * 1.5);
  disc(x, y, r + pulse + 2, '#16101e'); disc(x, y, r + pulse, '#343a4d'); disc(x - r * .2, y - r * .1, Math.round(r * .68), '#a8434f'); disc(x - r * .3, y - r * .2, Math.round(r * .42), '#e06a72');
  disc(x - r * .45, y - r * .4, Math.max(2, Math.round(r * .14)), '#ffe1a8');
  if (r > 11) { line(x - r * .45, y + r * .25, x + r * .2, y - r * .2, 5, '#f1d8b0'); line(x - r * .3, y - r * .22, x + r * .12, y + r * .3, 5, '#f1d8b0'); } // băng cá nhân
  if (k > .7) for (let i = 0; i < 3; i++) { const a = 2.3 + i * .75; line(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6), x + Math.cos(a) * (r + 15), y + Math.sin(a) * (r + 15), 2, '#ff8a6a'); } // nhức
}
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất
  if (form === 3 && typeof drawArmor === 'function') return drawArmor(p); // dạng 3: cuối ult.js
  const X = form === 2 ? 'X' : '', hip = p.ride ? -74 : p.air ? -88 : -(footDepth(p) + 20);
  g.save(); g.translate(Math.round(p.x), Math.round(p.y));
  if (p.turn) g.scale(-1, 1); // quay đít xe về phía địch
  if (p.tilt) { g.translate(80, -16); g.rotate(p.tilt * R); g.translate(-80, 16); } // chổng đuôi, trụ ở bánh trước
  if (p.ride) at(31, 0, 0, () => part('moto'));
  g.translate(0, Math.round(hip)); g.rotate(p.rot * R);
  if (X) at(-8, -4, p.torso * .5 + p.tail, () => part('tail'));
  const leg = (hx, t, k, f, th, sh, lt, lk, bt, bk, flip) => {
    const K = dir(t, lt), A = dir(k, lk);
    at(hx + K[0] + A[0], 2 + K[1] + A[1], f, () => part('foot' + X, 0, flip ? -1 : 1));
    at(hx + K[0], 2 + K[1], 0, () => part(sh, bk - k));
    at(hx, 2, 0, () => part(th, bt - t));
  };
  leg(14, p.tR, p.kR, p.fR, 'thighR', 'shinR', 39, 38, 45, 33, 0);
  leg(-14, p.tL, p.kL, p.fL, 'thighL', 'shinL', 31, 35, -44, 9, p.flip);
  if (!X && p.boil > 0) boil(-29 - p.boil * 8, -3, p.boil);
  g.rotate(p.torso * R);
  const arm = (sx, sy, a, f, sl, fo, l, ba, bf) => {
    const E = dir(a, l), W = dir(f, 22);
    bridge(sx, sy, sx + E[0], sy + E[1], 6, X ? '#5f8f6c' : '#78b584'); bridge(sx + E[0], sy + E[1], sx + E[0] + W[0], sy + E[1] + W[1], 4, X ? '#8f7850' : '#f1b384');
    at(sx + E[0], sy + E[1], 0, () => {
      if (sl === 'sleeveF' && !X && !p.ride) { const h = dir(f, 27); at(h[0], h[1], -f, () => { box(-3, 0, 7, 12, '#262a39'); g.fillStyle = p.glow ? '#eafff4' : '#37e39a'; g.fillRect(-1, 6, 3, 3); }); } // chìa khoá xe
      part(fo + X, bf - f);
    });
    at(sx, sy, 0, () => part(sl + X, ba - a));
  };
  part('torso' + X); at(1, -61, p.head, () => X ? part('head' + X) : headPx());
  arm(30, -47, p.aF, p.fF, 'sleeveF', 'foreF', 30, 33, 39);
  arm(-30, -47, p.aB, p.fB, 'sleeveB', 'foreB', 28, -35, -39);
  g.restore();
}
