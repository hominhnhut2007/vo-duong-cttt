// Model của KhoaX: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với các nhân vật khác.
// Dạng 1 (theo ảnh chủ nhân): tóc đen dày cắt nấm, mái phủ trán; kính vuông gọng xám trong; sơ mi dệt kim xanh đen ngắn tay mặc mở
// ngoài áo thun trắng; quần đen; đồng hồ bạc tay trái, nhẫn bạc.
// Dạng 2: áo choàng đen xì trùm đầu, rách tả tơi ở gấu; giáp thép màu xám súng; mặt nạ kim loại, mắt xanh lục phát sáng.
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
const IDLE = { x: 0, y: 0, rot: 0, torso: 4, head: -2, aB: -6, fB: 40, aF: 30, fF: 96, tL: -16, kL: 4, tR: 18, kR: 12, fL: 0, fR: 0, flip: 0, al: 1, fist: 1 }; // thế thủ gọn, hai tay nắm
const LORD = { ...IDLE, torso: 0, head: 2, aB: 4, fB: 10, aF: 10, fF: 24, tL: -12, kL: 2, tR: 14, kR: 8, fist: 1 }; // dạng 2: đứng thẳng, tay buông, uy nghi
const LEG = 35, SHIN = 34;
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#0a0b0e';
const C = {
  skin: '#efc9a8', skinD: '#d9a585', skinS: '#b98366', lip: '#c98478', lipD: '#9e5c55', mouth: '#5e2a2e',
  hair: '#121218', hairL: '#272a35', hairM: '#3b3e4c',
  rim: '#6c7179', rimL: '#a9aeb6', lens: '#cdd4da',
  navy: '#232a3c', navyD: '#181d2b', navyS: '#10131d', navyL: '#36435e',
  tee: '#f1f0ea', teeD: '#d4d2ca', pant: '#1d1e24', pantD: '#131418', pantL: '#30323b',
  shoe: '#1b1b20', shoeL: '#e6e6e2', watch: '#c9ced6', watchD: '#8a909a',
  cloak: '#15161b', cloakD: '#0c0c10', cloakL: '#262830', lining: '#1c4a25', liningL: '#2c7434',
  metal: '#4b525b', metalD: '#30353c', metalS: '#1f2328', metalL: '#7a838e', metalH: '#b3bbc5',
  eye: '#a8ff70', eyeG: '#3ad34f', gem: '#55e64e'
};

// đoạn chi thuôn dần, có viền và mảng tối phía sau
function limb(x0, y0, x1, y1, w0, w1, col, dark) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.arc(x0, y0, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath();
  g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); const s = nx > 0 ? -1 : 1; g.fillStyle = dark; g.beginPath(); g.moveTo(x0 + nx * w0 * .1 * s, y0 + ny * w0 * .1 * s); g.lineTo(x1 + nx * w1 * .1 * s, y1 + ny * w1 * .1 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.fill(); g.restore();
}
function lock(x0, y0, x1, y1, w, bend, col = C.hair, hi = C.hairL) { // một lọn tóc thon dần, có vệt sáng
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
  shape(`M${x0 + nx * w / 2},${y0 + ny * w / 2} Q${mx + nx * w / 3},${my + ny * w / 3} ${x1},${y1} Q${mx - nx * w / 3},${my - ny * w / 3} ${x0 - nx * w / 2},${y0 - ny * w / 2} Z`, col, OUT, 1.1);
  stroke(`M${x0 + nx * w * .12},${y0 + ny * w * .12} Q${mx + nx * w * .08},${my + ny * w * .08} ${lerp(x0, x1, .72) + nx * bend * .4},${lerp(y0, y1, .72) + ny * bend * .4}`, hi, 1.1);
}
function shoe(x, y, rot, armored) {
  at(x, y, rot, () => {
    if (armored) { shape('M-9,-8 L14,-8 Q24,-6 24,1 L24,6 L-10,6 Q-12,-2 -9,-8 Z', C.metalD, OUT, 2); shape('M-6,-8 L12,-8 Q19,-6 20,-2 L-6,-2 Z', C.metal, null); stroke('M2,-7 L2,4', C.metalS, 1.4); return; }
    shape('M-8,-7 L12,-7 Q22,-5 22,1 L22,4 L-9,4 Q-11,-2 -8,-7 Z', C.shoe, OUT, 2); // giày đen
    shape('M-10,3 L23,3 L23,7 L-10,7 Z', C.shoeL, OUT, 1.6); // đế trắng
    stroke('M3,-6 L9,-6', '#3a3a42', 1.4);
  });
}
// kính vuông gọng xám trong như ảnh chủ nhân
function glassesShape(x, y, s = 1, glint = 0, tint) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const lens = (lx, w) => { const P = `M${lx + 1},-5 L${lx + w - 1},-5 L${lx + w},-4 L${lx + w},3 Q${lx + w},5 ${lx + w - 2},5 L${lx + 2},5 Q${lx},5 ${lx},3 L${lx},-4 Z`;
    g.globalAlpha = .4; shape(P, tint || C.lens, null); g.globalAlpha = 1; stroke(P, C.rim, 1.9); stroke(`M${lx + 1.5},-3.4 L${lx + 4},-3.4`, C.rimL, 1.1); };
  lens(-2, 10); lens(10.5, 8);
  stroke('M8,-2.5 Q9.2,-3.6 10.5,-2.5', C.rim, 1.5); line(-2, -2.5, -12, -1.5, 1.6, C.rim);
  if (glint) { g.globalAlpha = glint; g.fillStyle = tint ? C.eye : '#ffffff'; g.fillRect(-1, -4, 8, 8); g.fillRect(11.5, -4, 6, 8); g.globalAlpha = 1; }
  g.restore();
}
// mặt dạng 1. p.sad: mắt cụp buồn; p.angry: cau mày; p.shock: tròn mắt; p.blink: nhắm mắt; p.lensGreen: tròng kính hắt ánh xanh
function headDraw(p) { // gốc: cổ. Mặt quay phải
  shape('M-4,2 L-4,-8 L7,-8 L7,2 Z', C.skinD, null); // cổ
  shape('M-12,-27 Q-13,-43 4,-44 Q20,-43 21,-28 Q21.6,-18 18.5,-11 Q15,-4 9,-2.5 Q3,-1.6 -1,-3.5 Q-7,-6.5 -9.5,-12.5 Q-12,-18 -12,-27 Z', C.skin, OUT, 2.4); // mặt hơi tròn
  shape('M-12,-27 Q-12,-18 -9.5,-12.5 Q-7,-6.5 -1,-3.5 Q-5,-9.5 -7.5,-14.5 Q-9,-20 -8,-26 Z', C.skinD, null); // bóng quai hàm
  disc(15, -15, 2.4, '#e7b39e');
  shape('M-11,-25 Q-16,-26 -16,-19 Q-15,-13 -10,-15 Z', C.skin, OUT, 1.8); stroke('M-13,-22 Q-14,-19 -12,-17', C.skinS, 1.2); // tai
  // tóc nấm dày: chỏm phồng, mái bằng phủ kín trán chạm gọng kính, hai bên ôm xuống quá tai
  shape('M-15,-13 Q-22,-22 -21,-37 Q-19,-56 0,-61 Q18,-62 26,-50 Q29,-42 27,-33 L23,-30.5 L20.5,-33.5 L17.5,-30 L14.5,-33 L11.5,-30 L8.5,-33 L5.5,-30 L2.5,-32.5 Q-2,-30 -4,-27 L-6,-24 L-7,-18 Q-9,-16 -11,-14 Z', C.hair, OUT, 2.2);
  lock(-14, -50, -20, -26, 8, -2); lock(-8, -55, -17, -36, 8, -2, C.hair, C.hairM); lock(-3, -59, -12, -50, 8, -2);
  lock(12, -60, -8, -58, 10, -4); lock(6, -61, -12, -52, 9, -3, C.hair, C.hairM); lock(18, -59, 2, -62, 8, -3);
  lock(10, -57, 6, -32, 9, -1); lock(15, -57, 13, -31, 8, 1, C.hair, C.hairM); lock(20, -55, 20.5, -32, 8, 2); lock(24, -50, 25, -33, 6, 1, C.hair, C.hairM); lock(5, -56, 0, -33, 7, -2);
  stroke('M-2,-56 Q8,-60 18,-57', C.hairM, 1.4); // bóng tóc trên đỉnh
  // lông mày: mái che gần hết, chỉ lộ khi cau hoặc buồn
  if (p.angry) { shape('M3,-30 L10,-27.6 L10,-26 L3,-28.4 Z', C.hair, null); shape('M12.5,-26.5 L19,-29.4 L19,-27.8 L12.5,-25 Z', C.hair, null); }
  else if (p.sad) { shape('M3,-27 L10,-29 L10,-27.6 L3,-25.6 Z', C.hair, null); shape('M12.5,-29 L19,-27 L19,-25.6 L12.5,-27.6 Z', C.hair, null); }
  // mắt
  if (p.shock) { for (const [ex, r] of [[6.5, 3], [15.5, 2.6]]) { disc(ex, -24, r + .8, OUT); disc(ex, -24, r, '#ffffff'); disc(ex + .6, -24, r * .5, OUT); } }
  else if (p.blink) { line(4, -24, 9, -24, 1.4, OUT); line(13, -24, 18, -24, 1.4, OUT); }
  else {
    disc(6.5, -24, 1.8, OUT); disc(15.5, -24, 1.6, OUT); g.fillStyle = '#ffffff'; g.fillRect(6, -25.5, 1, 1);
    if (p.sad) { line(3.5, -26.5, 9.8, -25.6, 1.2, OUT); line(12.8, -25.6, 18.5, -26.5, 1.2, OUT); }
    else stroke('M3.5,-26.4 Q6.5,-27.6 10,-26.6', OUT, 1.3);
  }
  stroke('M19.5,-22 L21,-16.4 Q19.8,-15 17.4,-15.4', C.skinS, 1.3); // mũi
  // môi: chu môi như ảnh; buồn thì mím xuống
  if (p.shock) shape('M10,-12 Q13,-15 16,-12 Q13,-7 10,-12 Z', C.mouth, OUT, 1.2);
  else if (p.sad) { stroke('M10,-10.6 Q13,-12.4 16.2,-10.4', C.lipD, 1.4); }
  else if (p.angry) { shape('M9.6,-11.6 L16.4,-12 L16.4,-10 L9.6,-9.8 Z', C.lipD, null); line(10, -10.9, 16, -11.1, 1, '#ffffff'); }
  else { shape('M10,-11.8 Q12,-13.6 14,-12.6 Q16.8,-13.2 17.6,-11.2 Q16.6,-8.4 13.4,-8.4 Q10.6,-8.6 10,-11.8 Z', C.lip, null); line(10.6, -11.2, 17, -11, 1, C.lipD); } // chu môi
  glassesShape(3, -24, 1, p.glint || 0, p.lensGreen ? C.eyeG : null);
}
// mặt dạng 2: mũ trùm của áo choàng ôm lấy mặt nạ thép, hai khe mắt xanh lục rực sáng
function maskDraw(p) {
  const gl = p.glow ?? 1;
  shape('M-26,-6 Q-34,-32 -24,-56 Q-12,-74 8,-72 Q26,-70 32,-52 Q36,-38 31,-22 L27,-6 Z', C.cloak, OUT, 2.6); // mũ trùm
  shape('M-26,-6 Q-34,-32 -24,-56 Q-16,-66 -6,-69 Q-20,-50 -18,-20 L-14,-6 Z', C.cloakD, null);
  stroke('M-6,-69 Q14,-72 28,-58', C.cloakL, 2);
  shape('M-10,-14 Q-14,-36 -2,-50 Q10,-58 22,-50 Q28,-42 27,-26 Q26,-14 20,-6 L-8,-6 Z', '#050507', null); // khoảng tối trong mũ
  // mặt nạ thép
  shape('M-4,-8 Q-8,-24 -4,-40 Q4,-50 14,-49 Q24,-47 25,-36 Q26,-24 23,-14 Q20,-6 13,-4 L1,-4 Z', C.metal, OUT, 2.2);
  shape('M-4,-8 Q-8,-24 -4,-40 Q0,-45 4,-46 Q-2,-30 2,-6 Z', C.metalD, null);
  shape('M14,-49 Q24,-47 25,-36 L21,-36 Q20,-44 13,-46 Z', C.metalL, null);
  stroke('M17,-44 L17,-14', C.metalS, 1.6); stroke('M21,-31 L25,-25', C.metalS, 1.2); // sống mũi, gờ má
  stroke('M3,-40 Q12,-44 23,-40', C.metalH, 1.2); // vệt sáng trán
  for (const [x, y] of [[0, -38], [0, -12], [10, -45]]) { disc(x, y, 1.7, C.metalS); disc(x - .4, y - .4, .8, C.metalH); } // đinh tán
  shape('M10,-14 L22,-14 L21,-7 L11,-7 Z', C.metalD, OUT, 1.2); for (let x = 12.5; x < 21; x += 2.6) line(x, -13, x, -8, 1.1, OUT); // lưới miệng
  // khe mắt
  const eye = (x0, x1, y) => { shape(`M${x0},${y - 1.6} L${x1},${y - 2.6} L${x1 - .5},${y + 1.4} L${x0 + .4},${y + 1.6} Z`, gl > .2 ? C.eyeG : '#0c0c10', OUT, 1.4); if (gl > .2) line(x0 + 1, y - .5, x1 - 1, y - 1, 1.2, C.eye); };
  eye(6, 13, -29); eye(16, 22.5, -29.5);
}
// áo choàng sau lưng: bay theo gió, gấu rách tả tơi
function capeBack(p, t) {
  const s = Math.sin(T / 13) * 4, v = p.wind || 0, lift = clamp(v, 0, 1);
  let d = 'M-20,-60 Q-34,-40 -40,-10 ';
  const n = 9, x0 = -44 - s - lift * 30, x1 = 30;
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = 70 - lift * 40 + Math.sin(u * 9 + T / 9) * 3 + (i % 2 ? -14 - hash(i + 3) * 8 : 0); d += `L${x},${y} `; }
  d += 'L26,-20 Q24,-50 14,-60 Z';
  at(0, 0, t / R, () => { shape(d, C.cloak, OUT, 2.6); shape('M-20,-60 Q-34,-40 -40,-10 L-30,40 Q-24,-10 -12,-58 Z', C.cloakD, null); stroke(`M-10,-50 Q-18,0 ${-22 - s},56`, C.cloakL, 1.6); stroke(`M6,-50 Q4,0 ${2 - s},58`, C.cloakD, 2); });
}
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất
  const reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -78 : -(reach + 12), two = form === 2;
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate((p.rot || 0) * R);
  const t = p.torso * R;
  const arm = (sx, a, f, back) => {
    const x0 = sx * Math.cos(t) + 47 * Math.sin(t), y0 = sx * Math.sin(t) - 47 * Math.cos(t);
    const E = dir(a + p.torso, 26), H_ = dir(f + p.torso, 24), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1];
    const fx_ = hx + H_[0] * .1, fy = hy + H_[1] * .1, ang = Math.atan2(H_[1], H_[0]);
    if (two) { // giáp tay thép
      const col = back ? C.metalD : C.metal, dk = back ? C.metalS : C.metalD;
      limb(x0, y0, ex, ey, 15, 14, col, dk); disc(ex, ey, 7, col); limb(ex, ey, hx, hy, 15, 13, col, dk);
      stroke(`M${lerp(ex, hx, .25)},${lerp(ey, hy, .25)} L${lerp(ex, hx, .7)},${lerp(ey, hy, .7)}`, back ? C.metal : C.metalL, 2);
      stroke(`M${ex - E[0] * .05},${ey - E[1] * .05} L${ex + H_[0] * .08},${ey + H_[1] * .08}`, C.metalS, 3);
      at(x0, y0, p.torso, () => { shape('M-13,6 Q-15,-11 0,-13 Q15,-12 16,4 Q7,-1 -13,6 Z', back ? C.metalD : C.metal, OUT, 2.2); stroke('M-8,-6 Q1,-10 11,-6', back ? C.metal : C.metalH, 1.3); shape('M-14,8 Q-16,-2 -10,-8 L-6,4 Z', C.cloak, OUT, 1.4); }); // giáp vai, mép áo choàng vắt qua
    } else { // tay áo ngắn xanh đen, cẳng tay trần
      const sk = back ? C.skinD : C.skin, dk = back ? C.skinS : C.skinD;
      limb(ex, ey, hx, hy, 12, 10, sk, dk);
      limb(x0, y0, ex - E[0] * .1, ey - E[1] * .1, 12, 11, sk, dk);
      limb(x0, y0, lerp(x0, ex, .74), lerp(y0, ey, .74), 17, 16, back ? C.navyD : C.navy, back ? C.navyS : C.navyD); // tay áo
      if (back) { const wx = lerp(ex, hx, .86), wy = lerp(ey, hy, .86); limb(lerp(ex, hx, .8), lerp(ey, hy, .8), wx, wy, 12, 12, C.watch, C.watchD); } // đồng hồ bạc tay trái
    }
    const pt = g.getTransform().transformPoint(new DOMPoint(fx_, fy)); if (!back) p.hand = [pt.x - SX, pt.y - SY]; else p.hand2 = [pt.x - SX, pt.y - SY];
    const sk = two ? (back ? C.metalD : C.metal) : (back ? C.skinD : C.skin);
    if (!back && p.palm) { for (let i = -1.5; i <= 1.5; i++) { const q = ang + i * .3; line(fx_, fy, fx_ + Math.cos(q) * 10, fy + Math.sin(q) * 10, 3.8, OUT); line(fx_, fy, fx_ + Math.cos(q) * 9, fy + Math.sin(q) * 9, 2.3, sk); } }
    disc(fx_, fy, p.fist && !p.palm ? 6.4 : 5.6, OUT); disc(fx_, fy, p.fist && !p.palm ? 5.2 : 4.4, sk);
    if (p.fist && !p.palm) line(fx_ - Math.sin(ang) * 3, fy + Math.cos(ang) * 3, fx_ + Math.sin(ang) * 3, fy - Math.cos(ang) * 3, 1, two ? C.metalS : C.skinS); // khớp ngón
    if (two && !back) disc(fx_, fy, 1.6, C.gem);
    if (!two && !back) disc(fx_ + Math.cos(ang) * 2, fy + Math.sin(ang) * 2, 1.2, C.watch); // nhẫn bạc
  };
  const leg = (hx, th, k, f, back) => {
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], col = back ? C.pantD : C.pant;
    limb(hx, 0, kx, ky, back ? 16 : 18, 14, col, C.pantD); limb(kx, ky, ax, ay, 14, 13, col, C.pantD);
    if (two) { limb(kx, ky, lerp(kx, ax, .85), lerp(ky, ay, .85), 15, 14, back ? C.metalD : C.metal, C.metalS); disc(kx, ky, 5, back ? C.metalD : C.metalL); disc(kx, ky, 2, C.metalS); } // ống đồng, bọc gối
    else if (!back) stroke(`M${hx + 4},6 L${kx + 3},${ky - 4}`, C.pantL, 2.2);
    shoe(ax, ay + 2, f, two);
  };
  if (two) capeBack(p, t);
  if (p.aB <= 10) arm(-20, p.aB, p.fB, true);
  leg(-9, p.tL, p.kL, p.fL, true);
  leg(9, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t);
  if (two) { // giáp ngực thép, đai lưng ngọc xanh, vạt áo choàng phủ vai
    shape('M-19,-56 Q-23,-28 -19,2 L19,2 Q22,-28 18,-56 Q0,-62 -19,-56 Z', C.metal, OUT, 2.4);
    shape('M-19,-56 Q-23,-28 -19,2 L-9,2 Q-12,-28 -10,-58 Z', C.metalD, null);
    shape('M8,-56 Q16,-56 18,-50 Q20,-30 19,-8 L14,-8 Q15,-30 12,-50 Z', C.metalL, null);
    stroke('M-6,-40 Q4,-36 16,-40', C.metalS, 1.6); stroke('M-8,-24 Q4,-20 17,-24', C.metalS, 1.6);
    shape('M-20,-6 L20,-6 L20,3 L-20,3 Z', C.metalS, OUT, 2); shape('M1,-8 L9,-8 L10,-1 L5,5 L0,-1 Z', C.gem, OUT, 1.4); disc(4, -4, 1.4, C.eye);
    // vạt áo choàng trước ngực, mép trong lót xanh rêu đậm, gấu rách
    shape('M-22,-58 Q-30,-20 -26,22 L-21,14 L-17,26 L-12,16 L-9,-50 Z', C.cloak, OUT, 2.2);
    shape('M14,-58 Q24,-54 25,-40 Q27,-10 24,20 L20,12 L17,22 L13,14 Q16,-20 10,-56 Z', C.cloak, OUT, 2.2);
    stroke('M13,-54 Q17,-20 14,12', C.lining, 2.4); stroke('M-10,-50 L-12,16', C.lining, 2);
  } else { // sơ mi dệt kim mặc mở ngoài áo thun trắng
    shape('M-20,-55 Q-24,-28 -20,1 L20,1 Q23,-28 19,-55 Q2,-60 -20,-55 Z', C.navy, OUT, 2.4);
    shape('M-20,-55 Q-24,-28 -20,1 L-10,1 Q-13,-28 -11,-57 Z', C.navyD, null);
    shape('M2,-57 L14,-56 Q16,-30 15,1 L4,1 Q5,-30 2,-57 Z', C.tee, OUT, 1.6); shape('M2,-57 L5,-56 Q7,-30 6,1 L4,1 Q5,-30 2,-57 Z', C.teeD, null); // áo thun lộ giữa vạt
    stroke('M15,-54 Q17,-30 16,0', C.navyL, 1.6); stroke('M-6,-50 Q-8,-25 -7,-2', C.navyS, 1.1); stroke('M-14,-44 Q-16,-22 -14,-4', C.navyS, 1.1); // vân dệt
    shape('M-2,-60 L4,-56 L8,-47 L1,-50 Z', C.navyL, OUT, 1.4); shape('M12,-58 L17,-56 L15,-48 L11,-52 Z', C.navyL, OUT, 1.4); // cổ áo bẻ
  }
  g.save(); g.translate(1, -60); g.rotate(p.head * R); if (two) maskDraw(p); else headDraw(p); g.restore();
  g.restore();
  if (p.aB > 10) arm(-20, p.aB, p.fB, true);
  arm(20, p.aF, p.fF, false);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
const PAL = (Object.values(C).map(h => h.slice(1)).join(' ') + ' 0a0b0e 050507 ffffff 3a3a42 e7b39e 0c0c10 000000').split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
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

/* ---------- hắc thuật: Kirby dots, khói đen, ấn chú, sét xanh ---------- */
const GREEN = '#3ad34f', TOXIC = '#a8ff70', VOID = '#050507';
// Kirby Krackle: cụm cầu đen lơ lửng trong quầng năng lượng xanh, mỗi chấm có viền xanh sáng
function kirby(x, y, r, n, seed, al = 1, spin = 0) {
  g.save(); g.globalAlpha = al;
  for (let i = 0; i < n; i++) {
    const a = hash(seed + i) * 6.283 + spin * (hash(i + 7) - .5), d = Math.sqrt(hash(seed + i * 3.1)) * r, s = 1.5 + hash(seed + i * 5.7) ** 2 * Math.min(r * .22, 8);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8;
    disc(px, py, s + 2.2, i % 3 ? GREEN : TOXIC); disc(px, py, s, VOID);
  }
  g.restore();
}
// làn khói hắc khí đen viền xanh bốc lên
function wisp(x, y, h, w, seed, al = 1) {
  g.save(); g.globalAlpha = al;
  for (let j = 0; j < h; j += 3) { const u = j / h, px = x + Math.sin(seed + j / 7 + T / 6) * w * (1 - u * .5), r = Math.max(1, (1 - u) * w * .6);
    disc(px, y - j, r + 1.4, GREEN); disc(px, y - j, r, '#0b0b0f'); }
  g.restore();
}
// vòng ấn chú: hai vòng tròn, chữ rune xoay, ngôi sao năm cánh
function sigil(x, y, r, rot, al = 1, flat = .35, col = GREEN) {
  g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(1, flat);
  g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 6.284); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * .8, 0, 6.284); g.stroke();
  g.beginPath(); for (let i = 0; i <= 5; i++) { const a = rot + i * 2.513; g.lineTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); } g.stroke();
  for (let i = 0; i < 12; i++) { const a = -rot * .7 + i * .5236, cx = Math.cos(a) * r * .9, cy = Math.sin(a) * r * .9; g.fillStyle = i % 2 ? TOXIC : col; g.fillRect(cx - 2, cy - 3, 4, 6); }
  g.restore();
}
// tia sét xanh gấp khúc
function bolt(x0, y0, x1, y1, seed, w = 3, col = TOXIC) {
  const n = 7; let px = x0, py = y0; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : (hash(seed + i) - .5) * L * .28, x = x0 + dx * u + nx * j, y = y0 + dy * u + ny * j; line(px, py, x, y, w + 3, '#0b0b0f'); line(px, py, x, y, w, col); px = x; py = y; }
}
