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
const HP = new Image(); HP.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAjCAYAAAATx8MeAAAJ5UlEQVR4Xq2Ya2wc1RmGn3NmZzder/c2u47tJN61SWKHBFJCSQIlotwpVIJUlUhUVFREo1alSK1EoQ0VlaiQqlYF9UeL2lJaBD+KQKUIaOgVpSSBAGkoUJLQxI4THHvvF9vrtWfmVGd27Tg4iSPo6x+e2Z055z3v937f+c4KPiHSHSmlvDEkR0cGxCcc7pNjibVM9XT1Njj9HyE/7ljL2pepxQkD26l/3CHOCN9CI1otMWW7Cv0XjcYYGh0UPcmUikUhV1F0R9JUyxPKVS5CNKKnlKJSLy8Yyu6OtBoaGZz33IIvzoW1yFKhaASlHAIBg2K5CgrsaZtIJDL7aKlUQiiF03RbTC8mc/S0c/V29qojJ46c8t2CSqU7e1Qhn0cgaI2GKBRyRKNRsrk8ribkOFjR+Cnk9fcz0KppBa1ATGmSpanSKQRcnHnBOqtSvcmUypaLWJblvahD5LgO5XIZKaU3oRcuR3n3sViscY/yFjELAUJKRrNZhJKYhqFHY5Hfz2glc+bw9SxOqYHRkxKn21MqXykSC0eR3iBglHLkXYEj8AiUCiXi8XhDDY8MXuii2nD6ulhq8JKQSkRQAgJIcnWFI12ODQ+dVpRTPuxZ3KsGRo+IHiutXLMxnhLNjNcrVDZThg9DNcw8E5pKpeJ5akY5j1gzhDp0hUIBhYsViyOF9pqkWGhYojxVObNSGlotVwo9I8mYiYHDaEliRQwELrmKDTMZ5jRIeQoaxizJGRSLRY+QVtRbgFCUi+WT9813J8dqZMZPhjC9uFcLeipa/UGViLd7c+uVxKNhpFsjUx5HyoD3cFfCZDg3hatLhVAsiQqGdaSaMVRuw9zae1qxGVJyTllUrqAzGaRQrTM8PIwwBMlYHBt5avalE93KNRo8hZC42rDKIVOpgfCRiLbQHg0xWiyTiITIlcdIxIKEWkxUqYQUksVhrRqMltyPEBIs74zzwXAehaS3K8KxTIWuRAhTLKFcm6RQqlKqFZuxaCIajKpI+GQ6e+S8LHNob/F5k2mihUmwIi1Y4SCGcnh3aJREJEwiGvT8pVUaKU2TjLUxWqzQEQvTHg1zcHAIKxEhbAYYKVdYlrB4e+BDpNSqVihPFD1FZG9H2jNGS6BNuaqR2jPQoXGVo91OblLhCJfcpNOsLYrB4QIHRyokYmGUkhwYzBBra8NxJYlICyMFHVNFtlhFuTZ9S5McHykyksmQjLby/tAIhjQ8rzmOPbeCQGRRVEWiES+nNSmdPTMVeu7WoSPrNDPPIy/A8gtcoSiOO0T8Bj7hknfACkXJVEqecnGtvoB4qJVctYoVEEjDBdekOOngNDNUizI2VWmEr7szrcrlAo6jPSQahVAb1POWmM0yfa2zShP2yDaTwYdDJKDD6zKYydEWSeATEhuX/rifvYczhGervEIZDp0+P6N1ByV0OjV87LouFe1NfTN0YlDEI9YsAW/SpmIamohGPp/3Uno2xE3VdMaUJl1KY5Mo4adaHcMVUK1U+NL6FXxuVbpZWqFQKmKoRWSm9Pbi86Kjs1PXMq2q26i1DQycGBCGkJ6PZgqeRqlY9F7ShGZCqf/rAfRAM5nqGJLKeB1lK762aQ3lQoEf3ryRvhVdbOhJUC2V+crFy7yaVizpYipxld0Yo8lCZ57uLmZJ9SZ7laNcDGE0KnCzuM2YfyaM+jutnJZaK5bNZ8nlclRzVR7cvIEfbb2MX/3jTS5f2cMlFyz1PNbfm0RiePXn+zes94qzXmRjQU176KLdxOxVsjWhanbde0gXuRlSjTebm+wcf2nyG3o6uPWSfoRyeeBPb+CTYEiTJW3wwC2fwUqHED4f33hkB1vWnc+GS5ewY8dBntk3wAe5AvFY3CuwtmOTiCc42uytZklZrTGVHy+K8KKImjGe3u2v70vR1xHj5fcGOFSo4rqOlwzXnd/Dd+/YyMDbw/xq9wcYponpU5QnbI7nx+nviLD91rW0JgI4RgBhT3DbgzsI+Pw4jsOR/NisHcoTJZFenFKDzYZg3jYTCrYpw9VdgWLz2m62fnYVphFEmnDbIy9Sqdn0Lovwy21X4jNdpNmCLWGyXsdnmvikYGLM4Z39H7KyM4TVF0EKkwP7jvLC68e4aeNyfvfKf9hzdNQjVRpvFMy5mPdBd7JblasVlHB5eOuV9HX4eWnPADdduYp9h7Lc/8wbmG4dx530MrTNZzJtBumKBTB9Pj4cqVBH0mpIfnLHNaT6whx6J8f2p3diT9mM1SYwzQA1DCrjhdO2LvM6z6HskAgF2pRUfnBtHExuvGIVf911mOuv6ufi1y3uumEd3WmLY8ezbHtsJ89v38yWh54FVccxDK67sJd7tqznhu3PEpAO+Qmbbbdcwac6Q+w/miE3Ps1UW4IXXtyhKrX5vfxpTzNWzAKhePntw/iDbQweztCVCCMNm21Xr2HFhTHMUJ10X5j77r6dlmgLf/75N3nu5edZYkX5zu3XYEuXb9+1hece2swlq9Pc9b17ue+Jv7Mm2sJr/x7mi5/fwukIaZyWlM4C3Tv/7f3j7Nk/QO/qLgZGy9SyU5x/kYWrppGG9N52sTE7V1Abz8O+x/nFPVcwNTXKKycCXN1dQ6k6m9ZfQGnP79n55A/IlatIBOFk6KNWmsUZz33t4QTKZ/Dgi2/x6B/e4rrL+hB+XVwb21BjScKb+K2DwxgtbcjWMD6zlVDvp7kqJb3SI6RgU3SKA5MJDJ9k92COJ559jLvv/NYZSZ314HBe+3KVrWZBGGxa2s61a5ay/qJuWrv0zixQWi19GhEBpK03CN2G+rxTjpyYopSZJBj28c+9R7h0bYq99RilKT9PPv48h7IHzjj3WUlpxIJxr7V5eOvlhE3IjtW5cHUHi+ImPk1KSVxDIZvdpobXaTouyvFx+N1RUitjSBe+/shLlKcs3h9576zzLnhsL04URDIeQdrTRKMhbCXZu/9D7Jw+CjSSVxOyvaOBy/D+HEqY6PbIdaY574JODMPkyMEcuVpgQUIaCx5GPbXibaxa3aWP56zoCPPOUJ6d/xpkw7oU4YTptSza+LrjX3pxJ689updYW4vXQrt+SF3dw71P70fIRWf00VwsqJRGXyzodZ/hSBAXwaplSRwHfvzULna9esyr/vq8ozdJW9lc9IV+fKk4qRuXs3RjB1/96V8wjCDOnE33bFjQUxq/ufMWtWZ5Er/lo16YpJirMTY+xZuHs/xx33sYPsXP7ryJZE8U5UzrEofrE6y949FzGv+jOKfwrVoZAcdlMjdNSzyAhYHpr9G/NESp3s+rh49z/1O7sZXrnQtvXpfGEPN/IzhXnFP4tFHL2THvlxTXcHEbdZOlnXHCQUlXz2K+vPla9g4MCt1z/3bXf/n17iPnymEe/geX74508cDTAgAAAABJRU5ErkJggg==';
const HP_AX = 15, HP_AY = 26; // điểm cổ trong ảnh đầu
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
