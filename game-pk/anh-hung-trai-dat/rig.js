// Model của Anh Hùng Trái Đất (Shadow Break): vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với các nhân vật khác.
// Theo char sheet: tóc đen dựng nhọn; áo khoác hoodie đen tay trắng có sọc đen, mũ lót trắng, dây rút trắng; áo thun trắng;
// dây chuyền bạc có thẻ; quần jogger túi hộp đen; giày cổ cao đen trắng.
// Dạng 1 khí xanh trắng. Dạng 2: tóc dựng ngược nhuộm đỏ, mắt rực đỏ, cầm Huyết Ảnh Kiếm đỏ đen.
const IMG = new Image(); IMG.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='; // không dùng atlas, ảnh 1 điểm để sân đấu chờ được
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
const LEG = 35, SHIN = 34;
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#0a0b0e';
const C = {
  skin: '#efc7a4', skinD: '#d8a282', skinS: '#b67f62', lip: '#c08070', mouth: '#5e2a2e',
  hair: '#121218', hairL: '#2b2e3a', hairM: '#3d4152',
  hair2: '#8e1424', hair2L: '#e0303e', hair2M: '#5a0c18',
  jk: '#1b1c23', jkD: '#111217', jkS: '#0b0c10', jkL: '#30323d',
  sl: '#eceef2', slD: '#c3c7cf', slS: '#9aa0aa',
  tee: '#f3f2ec', teeD: '#d5d3cb', chain: '#c9ced6', chainD: '#8a909a',
  pant: '#1d1e24', pantD: '#131418', pantL: '#34363f',
  shoe: '#1b1b20', shoeL: '#eeeeea', shoeD: '#b9b9b4',
  blade: '#1a0508', bladeM: '#8e1424', bladeE: '#ff3a4a', bladeH: '#ffb08a', hilt: '#2a2a30',
  eyeR: '#ff3a4a', eyeW: '#ffe0d0'
};

// đoạn chi thuôn dần, có viền và mảng tối phía sau
function limb(x0, y0, x1, y1, w0, w1, col, dark) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.arc(x0, y0, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath();
  g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); const s = nx > 0 ? -1 : 1; g.fillStyle = dark; g.beginPath(); g.moveTo(x0 + nx * w0 * .1 * s, y0 + ny * w0 * .1 * s); g.lineTo(x1 + nx * w1 * .1 * s, y1 + ny * w1 * .1 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.fill(); g.restore();
}
function lock(x0, y0, x1, y1, w, bend, col = C.hair, hi = C.hairL) { // một chỏm tóc nhọn thon dần, có vệt sáng
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
  shape(`M${x0 + nx * w / 2},${y0 + ny * w / 2} Q${mx + nx * w / 3},${my + ny * w / 3} ${x1},${y1} Q${mx - nx * w / 3},${my - ny * w / 3} ${x0 - nx * w / 2},${y0 - ny * w / 2} Z`, col, OUT, 1.1);
  stroke(`M${x0 + nx * w * .12},${y0 + ny * w * .12} Q${mx + nx * w * .08},${my + ny * w * .08} ${lerp(x0, x1, .72) + nx * bend * .4},${lerp(y0, y1, .72) + ny * bend * .4}`, hi, 1.1);
}
function shoe(x, y, rot) { // giày cổ cao đen, mũi và đế trắng, vệt trắng bên hông
  at(x, y, rot, () => {
    shape('M-9,-12 L4,-12 L6,-7 L13,-6 Q23,-4 23,1 L23,4 L-10,4 Q-12,-4 -9,-12 Z', C.shoe, OUT, 2);
    shape('M12,-6 Q22,-4 23,1 L23,3 L12,3 Z', C.shoeL, null); // mũi giày trắng
    stroke('M-6,-3 Q4,-8 14,-3', C.shoeL, 2); // vệt trắng hông giày
    shape('M-10,3 L24,3 L24,7 L-10,7 Z', C.shoeL, OUT, 1.6); line(-8, 5, 22, 5, 1, C.shoeD); // đế trắng
    stroke('M-8,-11 L3,-11', '#3a3a42', 1.4); // viền cổ giày
  });
}
// tóc đen dựng nhọn (dạng 2 dựng ngược hẳn lên và nhuộm đỏ)
function hairDraw(two) {
  const c = two ? C.hair2 : C.hair, l = two ? C.hair2L : C.hairL, m = two ? C.hair2M : C.hairM;
  if (two) { // dựng ngược: các chỏm chĩa thẳng lên trời
    lock(-14, -38, -30, -60, 10, -3, c, l); lock(-8, -46, -18, -80, 10, -3, m, l); lock(0, -50, -2, -88, 10, -2, c, l);
    lock(8, -50, 12, -84, 9, 2, m, l); lock(14, -48, 26, -74, 9, 3, c, l); lock(20, -44, 34, -58, 7, 2, c, l); lock(-16, -28, -32, -40, 8, 0, m, l);
  } else { // chải ngược ra sau, chỏm nhọn tua tủa
    lock(-14, -36, -34, -46, 10, -2, c, l); lock(-10, -44, -28, -62, 10, -3, m, l); lock(-2, -50, -12, -72, 10, -2, c, l);
    lock(7, -51, 6, -74, 9, 2, m, l); lock(14, -49, 24, -66, 9, 3, c, l); lock(20, -44, 33, -50, 7, 2, c, l); lock(-16, -26, -32, -30, 8, 0, m, l);
  }
  shape('M-14,-13 Q-20,-24 -19,-36 Q-17,-50 -2,-54 Q14,-56 22,-46 Q26,-40 24,-32 L20,-34 L17,-28 L13,-33 L9,-27 L5,-32 Q0,-30 -3,-26 L-6,-20 Q-9,-16 -11,-13 Z', c, OUT, 2.2); // khối tóc, mái lởm chởm che trán
  lock(18, -46, 23, -28, 6, 1, c, l); lock(12, -48, 13, -26, 7, 0, m, l); lock(5, -48, 2, -28, 6, -1, c, l); // mái nhọn rủ trước trán
  stroke('M-12,-46 Q2,-54 16,-50', m, 1.4);
}
// mặt. p.angry: cau mày; p.shout: há miệng hét; p.blink: nhắm mắt; p.glow: mắt rực đỏ (dạng 2, cảnh biến hình)
function headDraw(p, form) { // gốc: cổ. Mặt quay phải
  const two = form === 2, gl = p.glow ?? (two ? 1 : 0);
  shape('M-4,2 L-4,-8 L7,-8 L7,2 Z', C.skinD, null); // cổ
  shape('M-12,-27 Q-13,-43 4,-44 Q20,-43 21,-28 Q21.6,-19 19,-12 Q15.5,-4 9,-2 Q3,-1.2 -1,-3.5 Q-7,-6.5 -9.5,-12.5 Q-12,-18 -12,-27 Z', C.skin, OUT, 2.4); // mặt thon, cằm gọn
  shape('M-12,-27 Q-12,-18 -9.5,-12.5 Q-7,-6.5 -1,-3.5 Q-5,-9.5 -7.5,-14.5 Q-9,-20 -8,-26 Z', C.skinD, null); // bóng quai hàm
  shape('M-11,-25 Q-16,-26 -16,-19 Q-15,-13 -10,-15 Z', C.skin, OUT, 1.8); stroke('M-13,-22 Q-14,-19 -12,-17', C.skinS, 1.2); // tai
  hairDraw(two);
  // lông mày xếch, quyết đoán
  const ang = p.angry || two || p.shout;
  shape(ang ? 'M3,-31 L11,-28 L11,-26.4 L3,-29.2 Z' : 'M3,-30 L11,-29.4 L11,-27.8 L3,-28.2 Z', two ? C.hair2M : C.hair, null);
  shape(ang ? 'M13,-27 L20,-30.6 L20.4,-29 L13,-25.4 Z' : 'M13,-29.2 L20,-30 L20.2,-28.4 L13,-27.6 Z', two ? C.hair2M : C.hair, null);
  // mắt sắc, đuôi xếch
  if (p.blink) { line(4, -24, 10, -23.5, 1.4, OUT); line(13, -23.5, 19, -24, 1.4, OUT); }
  else if (gl > .2) { // mắt rực đỏ
    for (const [x0, x1] of [[4, 10.5], [13, 19]]) { shape(`M${x0},-25 L${x1},-26.4 L${x1 - .6},-22.4 L${x0 + .4},-22.6 Z`, C.eyeR, OUT, 1.3); line(x0 + 1.2, -24.2, x1 - 1.2, -25, 1, C.eyeW); }
  } else {
    shape('M4,-25.4 L10.4,-26.2 L10,-22.6 L4.6,-22.8 Z', '#ffffff', OUT, 1.2); disc(8, -24.2, 1.6, OUT);
    shape('M13,-26 L19,-25.4 L18.4,-22.8 L13.4,-22.6 Z', '#ffffff', OUT, 1.2); disc(16.2, -24.2, 1.5, OUT);
    stroke('M3.4,-26 L10.8,-27', OUT, 1.6); stroke('M12.6,-26.8 L19.6,-26', OUT, 1.6); // mí trên đậm
  }
  stroke('M19.5,-22 L21,-16.6 Q19.8,-15.2 17.6,-15.6', C.skinS, 1.3); // mũi
  if (p.shout) shape('M10,-12.5 Q13.5,-15 17.5,-12.5 Q16,-6.5 13.5,-6.5 Q11,-6.5 10,-12.5 Z', C.mouth, OUT, 1.2); // hét
  else if (ang) { line(10.5, -10.6, 16.6, -11.4, 1.6, C.lip); line(10.8, -10.4, 16.2, -11, 1, OUT); }
  else { line(11, -10.6, 16.4, -10.8, 1.5, C.lip); stroke('M11,-10.4 Q13.6,-9.6 16.2,-10.6', OUT, 1); }
}
// Huyết Ảnh Kiếm: lưỡi năng lượng đỏ đen, lõi tối, mép đỏ rực
function swordDraw(x, y, a, len = 78) {
  g.save(); g.translate(x, y); g.rotate(a);
  shape(`M2,-5.5 L${len * .82},-4 L${len},0 L${len * .82},4 L2,5.5 Z`, C.bladeE, OUT, 2.2); // mép đỏ
  shape(`M4,-3 L${len * .8},-2 L${len - 6},0 L${len * .8},2 L4,3 Z`, C.blade, null); // lõi đỏ đen
  line(8, -.5, len * .74, -.5, 1.4, C.bladeM); line(10, -3.4, len * .6, -3, 1, C.bladeH);
  shape('M-2,-10 L3,-10 L3,10 L-2,10 Z', C.hilt, OUT, 1.6); disc(0.5, 0, 2, C.bladeE); // chắn tay
  shape('M-14,-2.6 L-2,-2.6 L-2,2.6 L-14,2.6 Z', C.hilt, OUT, 1.4); // chuôi
  g.restore();
}
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất
  const reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -78 : -(reach + 12), two = form === 2;
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate((p.rot || 0) * R);
  const t = p.torso * R;
  const arm = (sx, a, f, back) => {
    const x0 = sx * Math.cos(t) + 47 * Math.sin(t), y0 = sx * Math.sin(t) - 47 * Math.cos(t);
    const E = dir(a + p.torso, 26), H_ = dir(f + p.torso, 24), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1];
    const fx_ = hx + H_[0] * .1, fy = hy + H_[1] * .1, ang = Math.atan2(H_[1], H_[0]);
    // tay áo trắng dài tới cổ tay, sọc đen dọc tay, bo tay đen
    const col = back ? C.slD : C.sl, dk = back ? C.slS : C.slD;
    limb(ex, ey, lerp(ex, hx, .86), lerp(ey, hy, .86), 15, 13, col, dk);
    limb(x0, y0, ex, ey, 17, 15, col, dk); disc(ex, ey, 7, col);
    stroke(`M${lerp(x0, ex, .12)},${lerp(y0, ey, .12)} L${ex},${ey} L${lerp(ex, hx, .8)},${lerp(ey, hy, .8)}`, C.jk, 2.6); // sọc đen
    limb(lerp(ex, hx, .8), lerp(ey, hy, .8), lerp(ex, hx, .92), lerp(ey, hy, .92), 13, 12, C.jk, C.jkS); // bo tay
    const pt = g.getTransform().transformPoint(new DOMPoint(fx_, fy)); if (!back) p.hand = [pt.x - SX, pt.y - SY]; else p.hand2 = [pt.x - SX, pt.y - SY];
    const sk = back ? C.skinD : C.skin;
    if (!back && p.palm) { for (let i = -1.5; i <= 1.5; i++) { const q = ang + i * .3; line(fx_, fy, fx_ + Math.cos(q) * 10, fy + Math.sin(q) * 10, 3.8, OUT); line(fx_, fy, fx_ + Math.cos(q) * 9, fy + Math.sin(q) * 9, 2.3, sk); } }
    if (!back && two && p.sword && !p.palm) { const sa = ang + (p.sa ?? -90) * R; swordDraw(fx_, fy, sa, p.big || 78); const tp = g.getTransform().transformPoint(new DOMPoint(fx_ + Math.cos(sa) * (p.big || 78), fy + Math.sin(sa) * (p.big || 78))); p.tip = [tp.x - SX, tp.y - SY]; }
    disc(fx_, fy, p.fist && !p.palm ? 6.4 : 5.6, OUT); disc(fx_, fy, p.fist && !p.palm ? 5.2 : 4.4, sk);
    if (p.fist && !p.palm) line(fx_ - Math.sin(ang) * 3, fy + Math.cos(ang) * 3, fx_ + Math.sin(ang) * 3, fy - Math.cos(ang) * 3, 1, C.skinS); // khớp ngón
  };
  const leg = (hx, th, k, f, back) => {
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], col = back ? C.pantD : C.pant;
    limb(hx, 0, kx, ky, back ? 17 : 19, 15, col, C.pantD); limb(kx, ky, lerp(kx, ax, .84), lerp(ky, ay, .84), 15, 12, col, C.pantD);
    limb(lerp(kx, ax, .82), lerp(ky, ay, .82), ax, ay, 12, 12, back ? C.pantD : C.pantL, C.pantD); // bo ống jogger
    if (!back) { // túi hộp bên đùi
      const mx = lerp(hx, kx, .55), my = lerp(0, ky, .55), q = Math.atan2(ky, kx - hx) - Math.PI / 2;
      at(mx, my, q / R, () => { shape('M-6,-8 L5,-8 L5,8 L-6,8 Z', C.pantL, OUT, 1.4); line(-6, -5, 5, -5, 1.2, OUT); });
    }
    shoe(ax, ay + 2, f);
  };
  if (p.aB <= 10) arm(-20, p.aB, p.fB, true);
  leg(-9, p.tL, p.kL, p.fL, true);
  leg(9, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t);
  // mũ hoodie lót trắng gấp sau gáy
  shape('M-21,-52 Q-30,-64 -16,-72 Q-4,-74 4,-64 L2,-56 Z', C.jk, OUT, 2.2); shape('M-17,-56 Q-24,-64 -14,-69 Q-6,-70 0,-62 Z', C.slD, null);
  // áo khoác đen mở vạt, lộ áo thun trắng
  shape('M-20,-56 Q-24,-28 -20,2 L20,2 Q23,-28 19,-56 Q2,-61 -20,-56 Z', C.jk, OUT, 2.4);
  shape('M-20,-56 Q-24,-28 -20,2 L-10,2 Q-13,-28 -11,-58 Z', C.jkD, null);
  shape('M2,-58 L14,-57 Q16,-30 15,2 L4,2 Q5,-30 2,-58 Z', C.tee, OUT, 1.6); shape('M2,-58 L5,-57 Q7,-30 6,2 L4,2 Q5,-30 2,-58 Z', C.teeD, null);
  stroke('M15,-55 Q17,-30 16,1', C.jkL, 1.6); stroke('M-8,-48 Q-10,-24 -8,-2', C.jkS, 1.2); // mép vạt, nếp áo
  shape('M-20,-6 L20,-6 L20,3 L-20,3 Z', C.jkS, OUT, 1.6); // bo gấu áo
  line(3, -55, 4, -34, 1.6, C.sl); line(14, -55, 13.4, -36, 1.6, C.sl); disc(4, -33, 1.6, C.sl); disc(13.4, -35, 1.6, C.sl); // dây rút trắng
  stroke('M2,-58 Q7,-46 11,-44 Q14,-48 15,-57', C.chain, 1.4); shape('M9,-46 L13,-46 L13,-39 L9,-39 Z', C.chain, OUT, 1.1); line(10, -44, 12, -44, 1, C.chainD); // dây chuyền thẻ bạc
  g.save(); g.translate(1, -60); g.rotate(p.head * R); headDraw(p, form); g.restore();
  g.restore();
  if (p.aB > 10) arm(-20, p.aB, p.fB, true);
  arm(20, p.aF, p.fF, false);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
const PAL = (Object.values(C).map(h => h.slice(1)).join(' ') + ' 0a0b0e ffffff 3a3a42 000000').split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
const LUT = new Map();
function snap(cv, ctx2, x, y, w, h) {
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
const SPRK = .66; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px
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
const WIND = '#8fd8ff', WHITE = '#eaf8ff', SKY = '#3aa8f0', GOLD = '#ffd24a', EMBER = '#ffb040';
const RED = '#ff3a4a', CRIM = '#b0102a', PURP = '#9a3cff', VIOLET = '#d690ff', BLK = '#14060a';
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
