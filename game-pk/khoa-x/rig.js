// Model của KhoaX, dựng pixel theo ảnh mẫu của người dùng: đầu lấy từ ảnh (build_parts.py), thân sơ mi đen xanh dệt tổ ong + áo thun trắng, tay áo ngắn lộ da, đồng hồ bạc ở cổ tay.
// Mảnh pixel ghép xoay quanh khớp; tay áo, cẳng tay và ống quần là ống nối vai–khuỷu–cổ tay và hông–gối–mắt cá. Mỗi pixel gốc = 2 đơn vị vẽ, thu về sân với SPRK = .5.
// Dạng 1: học sinh bình thường. Dạng 2: Doctor Doom hắc ám (mũ trùm đen, mặt nạ thép mắt xanh lá, áo choàng bám vai, giáp xanh đen, lơ lửng).
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const PARTS = {"head": [0, 0, 41, 49, 20, 48], "torso": [42, 0, 36, 42, 18, 40], "fist": [79, 0, 12, 15, 0, 7], "fistW": [92, 0, 12, 15, 0, 7], "shoe": [105, 0, 26, 13, 8, 3], "head2": [132, 0, 40, 46, 20, 47], "torso2": [173, 0, 48, 50, 24, 48], "fist2": [222, 0, 13, 12, 0, 6]};
const IMG = new Image(); IMG.src = 'data:image/png;base64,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';
/* </parts> */
const FULL = {}; // KhoaX không dán ảnh đứng yên nguyên khối: mọi dáng đều ghép từ mảnh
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
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // số giả ngẫu nhiên cố định theo hạt

/* ---------- hình cơ bản cho hiệu ứng ---------- */
function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#0a0b0e') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function shape(d, fill, stroke = OUT, w = 2.2) { const p = new Path2D(d); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(p); } if (fill) { g.fillStyle = fill; g.fill(p); } }
function stroke(d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); }
function at(x, y, rot, f) { g.save(); g.translate(x, y); g.rotate(rot * R); f(); g.restore(); }

/* ---------- khung xương: 0 độ = chỉ thẳng xuống, dương = về phía trước mặt ---------- */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const IDLE = { x: 0, y: 0, rot: 0, torso: 6, head: -2, aB: -38, fB: -20, aF: 48, fF: 100, tL: -10, kL: -12, tR: 20, kR: 6, fL: 0, fR: 0, flip: 0, al: 1, fist: 1, rock: 0 }; // thế đứng quyền anh: hai chân mở rộng bằng vai, gối chân sau gập về trước, tay trước gập khuỷu đưa nắm tay ra trước, tay sau buông sau thân, hai bàn chân cùng chạm đất
const GOD = { ...IDLE, torso: 0, head: -2, aB: 10, fB: 40, aF: 24, fF: 70, tL: 8, kL: -14, tR: 16, kR: -10, rock: 0, y: -16 }; // dạng 2: lơ lửng thẳng người, hai tay buông hờ, gối chỉ gập nhẹ ra sau
const LEG = 54, SHIN = 40, SH = 56; // đùi, ống chân, chiều cao vai so với hông (đơn vị vẽ)
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#1c1520';
const C = { skin: '#cf8e60', skinD: '#a96f4a', skinS: '#6e4332' };
// bảng màu quần áo theo dạng vẽ: 1 = học sinh (da, tay áo ngắn đen xanh, quần đen), 2 = Doctor Doom hắc ám
const PL = {
  1: { sl: '#252a42', slD: '#14172a', jkS: '#0c0e1c', cuff: '#2d3354', skin: '#f5b27e', skinD: '#d49060', pant: '#0a0c18', pantD: '#05060e', pcuff: '#10122a', sole: '#e3dacb', shoe: '#23253a', shoeD: '#0c0c1c', lace: '#e3dacb' },
  2: { sl: '#0e1218', slD: '#05070a', jkS: '#05070a', cuff: '#3d444e', skin: '#69727e', skinD: '#3d444e', pant: '#0e1a14', pantD: '#060d09', pcuff: '#1f7a4a', sole: '#1f7a4a', shoe: '#1b2330', shoeD: '#0a0e14', lace: '#54ff9a', cape: '#080b10', capeD: '#030405', capeT: '#1f7a4a' }
};
// khối rubik 3x3 nhìn chéo: mặt trước s×s, mặt trên và mặt phải lùi chéo. o.al: độ mờ, o.tw: hàng giữa trượt ngang (0..1, cảnh xoay tầng), o.seed: đổi màu ô
const RC = ['#d8342b', '#ff8a2a', '#2f6fe0', '#3cae4a', '#f4d03a', '#f4f4f0'], RK = '#14141a';
function rubik(x, y, s, o = {}) {
  const d = s * .3, c = s / 3, k = o.seed || 0, p = .09; g.save(); g.globalAlpha *= o.al ?? 1;
  const quad = (a, b, cc, dd, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.lineTo(...dd); g.fill(); };
  const col = i => RC[Math.floor(hash(k * 7.13 + i) * 6)], X = x - s / 2, Y = y - s / 2;
  quad([X + s, Y], [X + s + d, Y - d], [X + s + d, Y + s - d], [X + s, Y + s], RK); quad([X, Y], [X + d, Y - d], [X + s + d, Y - d], [X + s, Y], RK); g.fillStyle = RK; g.fillRect(X, Y, s, s);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const sh = j === 1 ? (o.tw || 0) * c : 0, u = X + i * c + sh; g.fillStyle = col(j * 3 + i); if (j === 1 && sh) g.fillRect(Math.max(X, u) + 1, Y + j * c + 1, Math.min(c, X + s - Math.max(X, u)) - 2, c - 2); else g.fillRect(u + p * c, Y + j * c + p * c, c * (1 - 2 * p), c * (1 - 2 * p)); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { // mặt trên, mặt phải
    const u0 = i / 3 + .03, u1 = (i + 1) / 3 - .03, v0 = j / 3 + .06, v1 = (j + 1) / 3 - .06;
    quad([X + u0 * s + v0 * d, Y - v0 * d], [X + u0 * s + v1 * d, Y - v1 * d], [X + u1 * s + v1 * d, Y - v1 * d], [X + u1 * s + v0 * d, Y - v0 * d], col(10 + j * 3 + i));
    quad([X + s + v0 * d, Y + u0 * s - v0 * d], [X + s + v1 * d, Y + u0 * s - v1 * d], [X + s + v1 * d, Y + u1 * s - v1 * d], [X + s + v0 * d, Y + u1 * s - v0 * d], col(20 + j * 3 + i));
  }
  g.restore();
}
// đoạn chi thuôn dần, có viền và mảng tối phía sau
function limb(x0, y0, x1, y1, w0, w1, col, dark) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.arc(x0, y0, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath();
  g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); const s = nx > 0 ? -1 : 1; g.fillStyle = dark; g.beginPath(); g.moveTo(x0 + nx * w0 * .1 * s, y0 + ny * w0 * .1 * s); g.lineTo(x1 + nx * w1 * .1 * s, y1 + ny * w1 * .1 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.fill(); g.restore();
}
// vẽ một mảnh pixel từ sheet: điểm xoay đặt tại (x,y), mỗi pixel gốc = 2 đơn vị, lấy mẫu gần nhất để giữ nét pixel
function part(k, x, y, rot = 0) {
  const [px, py, w, h, ax, ay] = PARTS[k]; g.save(); g.translate(x, y); g.rotate(rot); g.scale(2, 2); g.imageSmoothingEnabled = false; g.drawImage(IMG, px, py, w, h, -ax, -ay, w, h); g.restore();
}
// đầu chép từng pixel; gốc ở cằm–cổ, mặt quay phải. p.blink nhắm mắt, p.shout há miệng (vẽ đè lên mảnh pixel bằng đúng màu da)
function headDraw(p, form) { // gốc ở cằm–cổ, mặt quay phải. Dạng 2: mũ trùm, mặt nạ thép, mắt xanh lá
  const two = form === 2; part(two ? 'head2' : 'head', 0, 0);
  if (p.shout) { const M = two ? [0, -10] : [4, -9]; g.save(); g.scale(2, 2); g.fillStyle = OUT; g.fillRect(M[0] - 4, M[1] - 2, 8, 5); g.fillStyle = two ? '#54ff9a' : '#6e1c28'; g.fillRect(M[0] - 3, M[1] - 1, 6, 3); g.restore(); }
  if (p.glow) { const a = .6 + .4 * Math.sin(performance.now() / 70); g.save(); g.globalAlpha = a; for (const ex of two ? [-9, 9] : [-8, 18]) { disc(ex, two ? -44 : -38, 5, '#54ff9a'); disc(ex, two ? -44 : -38, 2.4, '#e8fff0'); } g.restore(); } // mắt loé xanh lá
}
function shoe(x, y, rot, form) { // giày thể thao trắng, đế dày (dạng 2 viền vàng)
  const Q = PL[form];
  at(x, y, rot, () => { g.scale(1.25, 1.25);
    shape('M-9,-9 L3,-10 Q9,-8 13,-5 Q22,-3 23,1 L23,4 L-10,4 Q-12,-3 -9,-9 Z', Q.shoe, OUT, 1.6);
    shape('M-9,-9 L3,-10 L4,-5 L-10,-4 Z', Q.shoeD, null); stroke('M4,-7 L12,-4', Q.lace, 1.2); stroke('M6,-9 L13,-6', Q.lace, 1);
    shape('M-10,2 L24,2 L24,6 L-10,6 Z', Q.sole, OUT, 1.3); });
}
function drawBody(p0, form) {
  const p = { ...p0 }; p.kL = Math.min(p.kL, p.tL); p.kR = Math.min(p.kR, p.tR); p.fB = Math.max(p.fB, p.aB); p.fF = Math.max(p.fF, p.aF); // gối chỉ gập ra sau đùi, khuỷu chỉ gập vào trước: không ưỡn ngược  // gốc toạ độ: điểm chạm đất. form 1 thường, 2 Anh Hùng Trái Đất, 3 Adam
  const Q = PL[form], reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -108 : -(reach + 14);
  g.save(); g.translate(Math.round(p.x / 2) * 2, Math.round((p.y + hip) / 2) * 2); g.rotate((p.rot || 0) * R);
  const t = p.torso * R;
  if (form === 2) { g.save(); g.rotate(t + Math.sin(performance.now() / 260) * .03); g.scale(1.38, 1); shape('M-12,-60 Q-52,-40 -50,24 L-38,14 L-30,30 L-22,16 L-12,26 L-6,-4 Z', Q.cape, OUT, 1.8); shape('M-12,-60 Q-44,-40 -40,12 L-26,6 L-8,-6 Z', Q.capeD, null); stroke('M-14,-58 Q-48,-38 -48,22', Q.capeT, 1.6); g.restore(); } // áo choàng đen bám vai // áo choàng bám vai
  const arm = (sx, a, f, back) => {
    const x0 = sx * Math.cos(t) + SH * Math.sin(t), y0 = sx * Math.sin(t) - SH * Math.cos(t);
    const E = dir(a + p.torso, 38), H_ = dir(f + p.torso, 32), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1], ang = Math.atan2(H_[1], H_[0]);
    const col = back ? Q.slD : Q.sl, dk = back ? Q.jkS : Q.slD;
    if (false) {
    } else { limb(ex, ey, lerp(ex, hx, .9), lerp(ey, hy, .9), 21, 18, col, dk); limb(x0, y0, ex, ey, 24, 21, col, dk); disc(ex, ey, 10, col); limb(lerp(ex, hx, .82), lerp(ey, hy, .82), hx, hy, 18, 17, Q.cuff, Q.cuff); } // tay áo dài tới cổ tay (dạng 1 áo khoác, dạng 2 áo choàng), bo cổ tay
    const pt = g.getTransform().transformPoint(new DOMPoint(hx, hy)); if (!back) p0.hand = [pt.x - SX, pt.y - SY]; else p0.hand2 = [pt.x - SX, pt.y - SY];
    if (back) g.filter = 'brightness(.82)'; part(form === 2 ? 'fist2' : back ? 'fistW' : 'fist', hx, hy, ang); g.filter = 'none'; // nắm tay (tay sau đeo đồng hồ)
  };
  const leg = (hx, th, k, f, back) => {
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], col = back ? Q.pantD : Q.pant;
    limb(hx, 0, kx, ky, back ? 28 : 30, 25, col, Q.pantD); limb(kx, ky, lerp(kx, ax, .84), lerp(ky, ay, .84), 25, 22, col, Q.pantD); // đùi liền hông–gối–cổ chân
    limb(lerp(kx, ax, .8), lerp(ky, ay, .8), ax, ay, 22, 21, back ? Q.pantD : Q.pcuff, Q.pantD); // lai quần
    if (form === 1) part('shoe', ax, ay + 4, f * R); else shoe(ax, ay + 2, f, form); // giày chép từ ảnh model (dạng 2 vẽ vector)
  };
  if (!(p.aB > 10 || p.fB > 35)) arm(-36, p.aB, p.fB, true);
  leg(-16, p.tL, p.kL, p.fL, true);
  leg(16, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t);
  part(form === 2 ? 'torso2' : 'torso', 0, 0); // áo khoác chép từng pixel (dạng 2: áo trắng viền vàng)
  g.save(); g.translate(8, -66); g.rotate(p.head * R);
  headDraw(p, form); g.restore();
  g.restore();
  if (p.aB > 10 || p.fB > 35) arm(-36, p.aB, p.fB, true); // tay sau gập ra trước ngực thì vẽ đè lên thân
  arm(30, p.aF, p.fF, false);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
let PAL = null;
function palInit() { // màu quần áo vẽ tay cộng mọi màu có trong sheet pixel (để mảnh chép từ ảnh giữ nguyên màu)
  const set = new Set([...Object.values(C), ...Object.values(PL).flatMap(Object.values), ...RC, RK, OUT].map(h => h.slice(1)).concat(['0a0b0e', 'ffffff', '3a3a42', '000000']));
  const cv = document.createElement('canvas'); cv.width = IMG.naturalWidth; cv.height = IMG.naturalHeight; const x = cv.getContext('2d'); x.drawImage(IMG, 0, 0); const d = x.getImageData(0, 0, cv.width, cv.height).data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) set.add([d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''));
  PAL = [...set].map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
}
const LUT = new Map();
function snap(cv, ctx2, x, y, w, h) {
  if (!PAL) palInit();
  const im = ctx2.getImageData(x, y, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 120) { d[i + 3] = 0; continue; }
    const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3; let c = LUT.get(k);
    if (!c) { let best = 1e9; for (const p of PAL) { const q = (p[0] - d[i]) ** 2 * 3 + (p[1] - d[i + 1]) ** 2 * 4 + (p[2] - d[i + 2]) ** 2 * 2; if (q < best) { best = q; c = p; } } LUT.set(k, c); }
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  ctx2.putImageData(im, x, y);
}
const mk = (w, h, cpu) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: !!cpu })]; };
const BODY_CPU = [...mk(560, 380, 1), ...mk(560, 380, 1)], BODY_GPU = [...mk(560, 380), ...mk(560, 380)]; // cảnh cận (full) cần đọc điểm ảnh để chốt bảng màu; trong sân vẽ thẳng trên card đồ hoạ, STYLE chốt pixel sau, nhanh hơn nhiều
const SX = 280, SY = 330;
const SPRK = .5; // một pixel gốc của ảnh mẫu = 2 đơn vị vẽ = 1 pixel sân; người cao khoảng 120 px
function pixelBody(pose, form, tint, full) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const [spr, sctx, spr2, sctx2] = full ? BODY_CPU : BODY_GPU;
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 560, 380);
  sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore();
  if (full && !(window.STYLE && STYLE.fast)) snap(spr, sctx, 0, 0, 560, 380);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 560, 380); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; if (full) return spr;
  sctx2.setTransform(1, 0, 0, 1, 0, 0); sctx2.clearRect(0, 0, 560, 380); sctx2.imageSmoothingEnabled = true; sctx2.imageSmoothingQuality = 'low';
  sctx2.translate(SX, SY); sctx2.scale(SPRK, SPRK); sctx2.drawImage(spr, -SX, -SY); sctx2.setTransform(1, 0, 0, 1, 0, 0); return spr2;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel lên sân
  const s = pixelBody(pose, form, tint, true), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}

/* ---------- khí: gió xanh trắng (dạng 1), lửa đỏ tím và sét (dạng 2) ---------- */
// bảng màu hiệu ứng theo dạng: 1 rubik (xanh dương, cam, vàng), 2 Anh Hùng Trái Đất (xanh, vàng), 3 Adam (lá xanh, hồng)
let WIND, WHITE, SKY, GOLD, EMBER, RED, CRIM, PURP, VIOLET, BLK;
// bảng màu hiệu ứng: 1 nhiễu sóng pixel (tím, xanh lơ, hồng), 2 God (vàng, trắng)
// bảng màu hiệu ứng: 1 dark magic xanh lá–đen + chấm Kirby hồng (WIND, WHITE, SKY, GOLD, EMBER, RED, CRIM, PURP, VIOLET, BLK)
const THEME = { 1: ['#39e08a', '#e6fff0', '#2fb86a', '#ff9ad5', '#9dffc8', '#1fa35a', '#0f4a2a', '#1b6b44', '#6dffb0', '#04100a'],
  2: ['#4dff9a', '#e6fff0', '#25c46d', '#ffb8e6', '#b6ffd8', '#18d06a', '#0a3a20', '#0f7a46', '#8cffc0', '#020a06'] };
const theme = form => { [WIND, WHITE, SKY, GOLD, EMBER, RED, CRIM, PURP, VIOLET, BLK] = THEME[form === 2 ? 2 : 1]; };
theme(1);
// tia sét gấp khúc
function bolt(x0, y0, x1, y1, seed, w = 3, col = VIOLET) {
  const n = 7; let px = x0, py = y0; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : (hash(seed + i) - .5) * L * .28, x = x0 + dx * u + nx * j, y = y0 + dy * u + ny * j; line(px, py, x, y, w + 3, BLK); line(px, py, x, y, w, col); px = x; py = y; }
}
// lưỡi lửa đỏ tím bốc lên: chân đỏ, lõi vàng, ngọn tím
function flame(x, y, h, w, seed, al = 1) {
  g.save(); g.globalAlpha = al;
  for (let j = 0; j < h; j += 3) { const u = j / h, px = x + Math.sin(seed + j / 8 + T / 4) * w * .5 * u, r = Math.max(1, (1 - u) * w * .55);
    disc(px, y - j, r + 1.6, u < .45 ? RED : u < .75 ? CRIM : PURP); if (u < .5) disc(px, y - j, r * .55, u < .2 ? '#ffe9a0' : EMBER); }
  g.restore();
}
// cung gió xanh trắng (vệt xung kích, vòng xoáy quanh chân)
function windArc(x, y, r, a0, a1, w, col = WIND, flat = 1) {
  g.save(); g.translate(x, y); g.scale(1, flat); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, a0, a1, a1 < a0); g.stroke(); g.restore();
}
// lưỡi trăng khuyết (kiếm khí, sóng xung kích): hai cung lệch nhau
function crescent(x, y, r, ang, thick, outer = RED, inner = BLK, core) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = outer; g.beginPath(); g.arc(0, 0, r, -1.35, 1.35); g.arc(-thick, 0, r * .92, 1.25, -1.25, true); g.fill();
  g.fillStyle = inner; g.beginPath(); g.arc(-thick * .25, 0, r * .9, -1.15, 1.15); g.arc(-thick * .9, 0, r * .86, 1.1, -1.1, true); g.fill();
  if (core) { g.strokeStyle = core; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r - 1, -1.1, 1.1); g.stroke(); }
  g.restore();
}

