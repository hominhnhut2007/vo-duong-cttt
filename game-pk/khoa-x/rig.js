// Model của KhoaX, dựng pixel theo ảnh mẫu của người dùng: đầu lấy từ ảnh (build_parts.py), thân sơ mi đen xanh dệt tổ ong + áo thun trắng, tay áo ngắn lộ da, đồng hồ bạc ở cổ tay.
// Mảnh pixel ghép xoay quanh khớp; tay áo, cẳng tay và ống quần là ống nối vai–khuỷu–cổ tay và hông–gối–mắt cá. Mỗi pixel gốc = 2 đơn vị vẽ, thu về sân với SPRK = .5.
// Dạng 1: học sinh bình thường. Dạng 2: Doctor Doom hắc ám (mũ trùm đen, mặt nạ thép mắt xanh lá, áo choàng bám vai, giáp xanh đen, lơ lửng).
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const PARTS = {"head": [0, 0, 41, 50, 21, 49], "torso": [42, 0, 41, 42, 19, 40], "fist": [84, 0, 17, 18, 0, 9], "fistW": [102, 0, 17, 18, 0, 9], "shoe": [120, 0, 27, 11, 8, 2], "head2": [148, 0, 40, 46, 20, 47], "torso2": [189, 0, 48, 50, 24, 48], "fist2": [238, 0, 13, 12, 0, 6]};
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
const IDLE = { x: 0, y: 0, rot: 0, torso: 6, head: -2, aB: -14, fB: 12, aF: 48, fF: 100, tL: -10, kL: -12, tR: 20, kR: 6, fL: 0, fR: 0, flip: 0, al: 1, fist: 1, rock: 0 }; // thế đứng quyền anh: hai chân mở rộng bằng vai, gối chân sau gập về trước, tay trước gập khuỷu đưa nắm tay ra trước, tay sau buông sau thân, hai bàn chân cùng chạm đất
const GOD = { ...IDLE, torso: 0, head: -2, aB: 10, fB: 40, aF: 24, fF: 70, tL: 8, kL: -14, tR: 16, kR: -10, rock: 0, y: -16 }; // dạng 2: lơ lửng thẳng người, hai tay buông hờ, gối chỉ gập nhẹ ra sau
const LEG = 54, SHIN = 40, SH = 56; // đùi, ống chân, chiều cao vai so với hông (đơn vị vẽ)
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#1c1520';
const C = { skin: '#cf8e60', skinD: '#a96f4a', skinS: '#6e4332' };
// bảng màu quần áo theo dạng vẽ: 1 = học sinh (da, tay áo ngắn đen xanh, quần đen), 2 = Doctor Doom hắc ám
const PL = {
  1: { sl: '#2f2f48', slD: '#14172f', jkS: '#0c0e20', cuff: '#3a3a5c', skin: '#c8895a', skinD: '#a8703f', pant: '#0a0c18', pantD: '#05060e', pcuff: '#10122a', sole: '#e3dacb', shoe: '#1a1a33', shoeD: '#0c0c1c', lace: '#e3dacb' },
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
  if (p.shout) { const M = two ? [0, -10] : [3, -9]; g.save(); g.scale(2, 2); g.fillStyle = OUT; g.fillRect(M[0] - 4, M[1] - 2, 8, 5); g.fillStyle = two ? '#54ff9a' : '#6e1c28'; g.fillRect(M[0] - 3, M[1] - 1, 6, 3); g.restore(); }
  if (p.glow) { const a = .6 + .4 * Math.sin(performance.now() / 70); g.save(); g.globalAlpha = a; for (const ex of two ? [-9, 9] : [-12, 16]) { disc(ex, two ? -44 : -38, 5, '#54ff9a'); disc(ex, two ? -44 : -38, 2.4, '#e8fff0'); } g.restore(); } // mắt loé xanh lá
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
    if (form === 1) { const sk = back ? Q.skinD : Q.skin; // tay áo ngắn tới khuỷu, cẳng tay lộ da
      limb(ex, ey, lerp(ex, hx, .93), lerp(ey, hy, .93), 15, 12, sk, Q.skinD); disc(ex, ey, 7.5, sk); limb(x0, y0, ex, ey, 25, 22, col, dk); limb(lerp(x0, ex, .8), lerp(y0, ey, .8), ex, ey, 22, 21, Q.cuff, dk); // vai–khuỷu là tay áo có gấu, khuỷu–cổ tay là da
    } else { limb(ex, ey, lerp(ex, hx, .9), lerp(ey, hy, .9), 21, 18, col, dk); limb(x0, y0, ex, ey, 24, 21, col, dk); disc(ex, ey, 10, col); limb(lerp(ex, hx, .82), lerp(ey, hy, .82), hx, hy, 18, 17, Q.cuff, Q.cuff); } // dạng 2: ống tay áo choàng dài, bo găng thép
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
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const [spr, sctx] = mk(560, 380), [spr2, sctx2] = mk(560, 380), SX = 280, SY = 330;
const SPRK = .5; // một pixel gốc của ảnh mẫu = 2 đơn vị vẽ = 1 pixel sân; người cao khoảng 120 px
function pixelBody(pose, form, tint, full) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 560, 380);
  sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore();
  if (!(window.STYLE && STYLE.fast)) snap(spr, sctx, 0, 0, 560, 380);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 560, 380); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; if (full) return spr;
  sctx2.setTransform(1, 0, 0, 1, 0, 0); sctx2.clearRect(0, 0, 560, 380); sctx2.imageSmoothingEnabled = true; sctx2.imageSmoothingQuality = 'high';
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

