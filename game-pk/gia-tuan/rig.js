// Model của Gia Tuấn, chép từng pixel theo ảnh mẫu (src/ref_full.png): đầu, thân áo khoác đỏ và nắm tay là mảnh pixel cắt từ ảnh (build_parts.py),
// ghép xoay quanh khớp; tay áo và ống quần là ống vải nối vai–khuỷu–cổ tay và hông–gối–mắt cá, lấy màu từ ảnh. Mỗi pixel gốc = 2 đơn vị vẽ, thu về sân với SPRK = .5.
// Dạng 1: áo khoác đỏ, quần xám, dép, cầm khối rubik. Dạng 2 là hai giấc mơ (DREAM): "hero" = Anh Hùng Trái Đất (dạng vẽ 2), "adam" = Adam khỏa thân chỉ có một chiếc lá (dạng vẽ 3).
// Cả ba dạng dùng chung một cái đầu và nắm tay của Gia Tuấn.
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const PARTS = {"head": [0, 0, 33, 32, 16, 31], "torso": [34, 0, 31, 38, 15, 38], "fist": [66, 0, 11, 14, 0, 7]};
const IMG = new Image(); IMG.src = 'data:image/png;base64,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';
/* </parts> */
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
const IDLE = { x: 0, y: 0, rot: 0, torso: 6, head: -2, aB: -8, fB: 50, aF: 34, fF: 104, tL: -18, kL: 4, tR: 20, kR: 14, fL: 0, fR: 0, flip: 0, al: 1, fist: 1 }; // thế đấm bốc: hai nắm tay thủ trước ngực
const LORD = { ...IDLE, torso: 2, head: 0, aB: 6, fB: 16, aF: 24, fF: 70, tL: -16, kL: 2, tR: 18, kR: 10, fist: 1, sword: 1, sa: 40 }; // dạng 2: đứng thẳng, kiếm cầm xuôi chĩa chéo xuống trước
const LEG = 52, SHIN = 50, SH = 56; // đùi, ống chân, chiều cao vai so với hông (đơn vị vẽ)
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#1c1520';
const C = { skin: '#edb586', skinD: '#d49a72', skinS: '#9a5e44' };
// bảng màu quần áo theo dạng vẽ: 1 = Gia Tuấn thường, 2 = Anh Hùng Trái Đất, 3 = Adam
const PL = {
  1: { jk: '#cd3234', jkD: '#9d1f2c', jkS: '#6e1620', jkL: '#e0494b', sl: '#cd3234', slD: '#9d1f2c', cuff: '#8a1c28', tee: '#22223a', zip: '#a4a4ae', collar: '#22223a',
       pant: '#bcc0d0', pantD: '#9a9eb2', pantS: '#7f8399', pcuff: '#d6d9e2', sole: '#2f2b36', strap: '#5b5860', cape: '#0a0b0e', capeD: '#0a0b0e', gold: '#a4a4ae', leaf: '#0a0b0e', leafD: '#0a0b0e', leafL: '#0a0b0e' },
  2: { jk: '#2a5ad8', jkD: '#1d3fa6', jkS: '#12286e', jkL: '#5a8af0', sl: '#2a5ad8', slD: '#1d3fa6', cuff: '#e8c040', tee: '#f6f7fb', zip: '#e8c040', collar: '#e8c040',
       pant: '#2a5ad8', pantD: '#1d3fa6', pantS: '#16307e', pcuff: '#e8c040', sole: '#7a1019', strap: '#c8222c', cape: '#d8222c', capeD: '#8e1420', gold: '#e8c040', leaf: '#0a0b0e', leafD: '#0a0b0e', leafL: '#0a0b0e' },
  3: { jk: '#edb586', jkD: '#d49a72', jkS: '#9a5e44', jkL: '#f6c8a0', sl: '#edb586', slD: '#d49a72', cuff: '#edb586', tee: '#edb586', zip: '#edb586', collar: '#edb586',
       pant: '#edb586', pantD: '#d49a72', pantS: '#b97f5a', pcuff: '#edb586', sole: '#9a5e44', strap: '#9a5e44', cape: '#0a0b0e', capeD: '#0a0b0e', gold: '#edb586', leaf: '#3cae4a', leafD: '#2a7a30', leafL: '#7ad86a' }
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
function headDraw(p) {
  part('head', 0, 0);
  if (p.blink || p.shout) { g.save(); g.scale(2, 2); g.translate(-16, -31);
    if (p.blink) { g.fillStyle = C.skin; g.fillRect(13, 19, 7, 3); g.fillRect(22, 18, 6, 3); g.fillStyle = OUT; g.fillRect(14, 21, 5, 1); g.fillRect(23, 20, 4, 1); }
    if (p.shout) { g.fillStyle = OUT; g.fillRect(17, 28, 8, 4); g.fillStyle = '#8a1c28'; g.fillRect(18, 29, 6, 2); }
    g.restore(); }
}
function shoe(x, y, rot, form) { // 1: dép đen quai ngang, chân trần; 2: ủng đỏ viền vàng; 3: chân trần
  const Q = PL[form];
  at(x, y, rot, () => {
    g.scale(1.25, 1.25);
    if (form === 2) {
      shape('M-9,-12 L4,-12 L6,-7 L13,-6 Q23,-4 23,1 L23,4 L-10,4 Q-12,-4 -9,-12 Z', Q.strap, OUT, 1.6);
      shape('M-9,-12 L4,-12 L4,-8 L-10,-8 Z', Q.cuff, null); shape('M-10,3 L24,3 L24,7 L-10,7 Z', Q.sole, OUT, 1.4); return;
    }
    shape('M-8,-8 L4,-8 L6,-4 L13,-3 Q22,-2 22,2 L22,4 L-9,4 Q-11,-2 -8,-8 Z', C.skin, OUT, 1.6);
    stroke('M15,-1 L19,1', C.skinS, 1); stroke('M12,0 L16,2.4', C.skinS, 1);
    if (form === 1) { shape('M-10,3 L25,3 L24,7 L-10,7 Z', Q.sole, OUT, 1.4); shape('M2,-7 L13,-6 L16,3 L1,3 Z', Q.strap, OUT, 1.2); }
  });
}
function drawBody(p0, form) {
  const p = { ...p0 }; p.kL = Math.min(p.kL, p.tL); p.kR = Math.min(p.kR, p.tR); p.fB = Math.max(p.fB, p.aB); p.fF = Math.max(p.fF, p.aF); // gối chỉ gập ra sau, khuỷu chỉ gập vào trước
  // gốc toạ độ: điểm chạm đất. form 1 thường, 2 Anh Hùng Trái Đất, 3 Adam
  const Q = PL[form], reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -108 : -(reach + 14);
  g.save(); g.translate(Math.round(p.x / 2) * 2, Math.round((p.y + hip) / 2) * 2); g.rotate((p.rot || 0) * R);
  const t = p.torso * R;
  if (form === 2) { g.save(); g.rotate(t); g.scale(1.38, 1); shape('M-16,-58 Q-46,-34 -42,8 Q-30,2 -22,-2 L-14,-8 Z', Q.cape, OUT, 1.8); shape('M-16,-58 Q-38,-34 -34,2 L-22,-2 Z', Q.capeD, null); g.restore(); } // áo choàng bám vai
  const arm = (sx, a, f, back) => {
    const x0 = sx * Math.cos(t) + SH * Math.sin(t), y0 = sx * Math.sin(t) - SH * Math.cos(t);
    const E = dir(a + p.torso, 38), H_ = dir(f + p.torso, 32), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1], ang = Math.atan2(H_[1], H_[0]);
    const col = back ? Q.slD : Q.sl, dk = back ? Q.jkS : Q.slD;
    if (form === 3) STYLE.limb(g, [[x0, y0], [lerp(x0, ex, .5), lerp(y0, ey, .5)], [ex, ey], [lerp(ex, hx, .35), lerp(ey, hy, .35)], [hx, hy]], [19, 18, 15, 16.5, 12], col, dk, { out: OUT, open: !back });
    else STYLE.limb(g, [[x0, y0], [ex, ey], [hx, hy]], [21, 18, 15], col, dk, { out: OUT, open: !back, folds: dk, light: back ? null : Q.jkL, cuff: [.72, Q.cuff, form === 1 ? Q.jkS : Q.cuff] }); // ống tay liền một dải vai–khuỷu–cổ tay
    const pt = g.getTransform().transformPoint(new DOMPoint(hx, hy)); if (!back) p0.hand = [pt.x - SX, pt.y - SY]; else p0.hand2 = [pt.x - SX, pt.y - SY];
    if (back) g.filter = 'brightness(.82)'; part('fist', hx, hy, ang); g.filter = 'none'; // nắm tay chép từng pixel
    if (!back && form === 1 && (p.cube ?? 1) > .5) rubik(hx + Math.cos(ang) * 8, hy + Math.sin(ang) * 8 - 16, 18, { seed: 3 }); // khối rubik trên tay
  };
  const leg = (hx, th, k, f, back) => {
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], col = back ? Q.pantD : Q.pant;
    const dk = back ? Q.pantS : Q.pantD;
    if (form === 3) STYLE.limb(g, [[hx, 0], [kx, ky], [lerp(kx, ax, .35), lerp(ky, ay, .35)], [ax, ay]], [back ? 23 : 25, 18, 18.5, 12], col, dk, { out: OUT });
    else STYLE.limb(g, [[hx, 0], [kx, ky], [ax, ay]], [back ? 23 : 25, 20, 16], col, dk, { out: OUT, folds: dk, cuff: [.82, back ? Q.pantD : Q.pcuff, dk] }); // ống quần liền một dải hông–gối–cổ chân
    shoe(ax, ay + 2, f, form);
  };
  if (!(p.aB > 10 || p.fB > 35)) arm(-31, p.aB, p.fB, true);
  leg(-10, p.tL, p.kL, p.fL, true);
  leg(10, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t);
  if (form === 1) part('torso', 0, 0); // áo khoác đỏ chép từng pixel
  else {
    g.save(); g.scale(1.38, 1); // thân ngắn hơn dạng 1 để chừa chỗ cho cổ
    const BODY = form === 3 ? 'M-20,-56 Q-22,-34 -14,2 L14,2 Q22,-34 19,-56 Q2,-61 -20,-56 Z' : 'M-20,-56 Q-24,-28 -20,2 L20,2 Q23,-28 19,-56 Q2,-61 -20,-56 Z';
    shape(BODY, Q.jk, OUT, 1.8); shape('M-20,-56 Q-24,-28 -20,2 L-10,2 Q-13,-28 -11,-58 Z', Q.jkD, null);
    if (form === 2) { // đồ xanh, sao trắng trước ngực, thắt lưng vàng
      const star = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9; star.push(`${i ? 'L' : 'M'}${(9 + Math.cos(a) * r).toFixed(1)},${(-36 + Math.sin(a) * r).toFixed(1)}`); }
      shape(star.join(' ') + ' Z', Q.tee, OUT, 1); stroke('M15,-55 Q17,-30 16,1', Q.jkL, 1.2);
      shape('M-20,-8 L20,-8 L20,-1 L-20,-1 Z', Q.gold, OUT, 1.2); shape('M3,-9 L10,-9 L10,0 L3,0 Z', Q.tee, OUT, .9);
      shape('M-3,-62 Q4,-67 16,-62 L14,-54 L1,-54 Z', Q.collar, OUT, 1.4);
    } else { // Adam: ngực trần, chiếc lá che hông
      stroke('M2,-45 Q9,-39 17,-45', Q.jkS, 1.2); stroke('M9,-36 L9,-10', Q.jkS, 1); stroke('M3,-26 L16,-26', Q.jkS, .9); stroke('M3,-17 L16,-17', Q.jkS, .9);
      shape('M-7,-2 Q3,-6 13,-2 Q18,10 9,24 Q4,27 0,24 Q-9,10 -7,-2 Z', Q.leaf, OUT, 1.5); shape('M-7,-2 Q-9,10 0,24 Q-4,12 -3,-3 Z', Q.leafD, null);
      stroke('M3,-3 L5,22', Q.leafD, 1.1); stroke('M4,6 L-3,2', Q.leafL, .9); stroke('M4,6 L11,2', Q.leafL, .9); stroke('M4,13 L-2,9', Q.leafL, .9); stroke('M4,13 L10,9', Q.leafL, .9);
    }
    g.restore();
  }
  g.save(); g.translate(8, -66); g.rotate(p.head * R);
  if (form !== 1) shape('M-7,-4 L7,-4 L8,10 L-8,10 Z', C.skinD, OUT, 1.4); // cổ ngắn, cằm chồng lên
  headDraw(p); g.restore();
  g.restore();
  if (p.aB > 10 || p.fB > 35) arm(-31, p.aB, p.fB, true); // tay sau gập ra trước ngực thì vẽ đè lên thân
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
const THEME = { 1: ['#5ab4ff', '#ffffff', '#2f6fe0', '#f4d03a', '#ff8a2a', '#d8342b', '#8e1a1a', '#3cae4a', '#f4d03a', '#101018'],
  2: ['#8fd8ff', '#f0f6ff', '#3a8cff', '#ffd24a', '#ffe08a', '#3a8cff', '#1b3ea8', '#ffd24a', '#bfe0ff', '#081230'],
  3: ['#9be07a', '#f6ffe8', '#3cae4a', '#ffd24a', '#ffe08a', '#4cc24a', '#2a7a30', '#f08ab0', '#c8f0a0', '#0e2a10'] };
const theme = (form, dream) => { [WIND, WHITE, SKY, GOLD, EMBER, RED, CRIM, PURP, VIOLET, BLK] = THEME[form === 1 ? 1 : dream === 'adam' ? 3 : 2]; };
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

