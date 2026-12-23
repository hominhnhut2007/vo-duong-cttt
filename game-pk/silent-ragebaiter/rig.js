// Model của The Silent Ragebaiter: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với các nhân vật khác.
// Tóc đen rối, kính gọng xám trong suốt, hoodie xanh rêu khoá kéo, áo thun trắng, balo đen, quần đen, dép lê đen.
const IMG = new Image(); IMG.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='; // không dùng atlas, ảnh 1 điểm để sân đấu chờ được
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
/* <headimg> đầu Nha Trang chép đúng từng pixel từ ảnh mẫu (cỡ trong sân), vẽ phóng 1/SPRK rồi để sân thu về */
const HIMG = new Image(); HIMG.src = 'data:image/png;base64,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';
const HIMG_COLORS = '040309 0d0d10 12091a 141724 160f1e 16171b 161829 171717 1a1221 232525 2e2d33 464444 6e5952 956f65 ac8378 afa8a5 c0bfbc c28e7d cc9c89 d1d4cd daae96 dce3e2 e4bea3 e6c7aa edcaab edd9ae eed2ae f0dab9', HAX = 12, HAY = 35;
/* </headimg> */

const R = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;

/* ---------- hình cơ bản cho hiệu ứng ---------- */
function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#1a1024') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function arc(x, y, r0, r1, a0, a1, c, k = 1) { // vệt quét hình lưỡi liềm
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = (a0 + (a1 - a0) * i / 24) * R; g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }
  for (let i = 24; i >= 0; i--) { const u = i / 24, a = (a0 + (a1 - a0) * u) * R, r = r1 - (r1 - r0) * Math.sin(Math.PI * u) * k; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.fill();
}
function shape(d, fill, stroke = OUT, w = 2.2) { const p = new Path2D(d); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(p); } if (fill) { g.fillStyle = fill; g.fill(p); } }
function stroke(d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); }
function at(x, y, rot, f) { g.save(); g.translate(x, y); g.rotate(rot * R); f(); g.restore(); }

/* ---------- khung xương: 0 độ = chỉ thẳng xuống, dương = về phía trước mặt ---------- */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const IDLE = { x: 0, y: 0, rot: 0, torso: 3, head: -2, aB: -8, fB: 14, aF: 14, fF: 34, tL: -9, kL: -8, tR: 9, kR: 10, fL: 0, fR: 0, flip: 0, al: 1 };
const DEAD = { ...IDLE, zip: 1, lid: 1 }; // dạng 2: kéo khoá tới cằm, mắt lờ đờ
const LEG = 35, SHIN = 34;
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#15121f';
const C = {
  skin: '#f2cdb0', skinD: '#dcab8e', skinS: '#bf8b70', blush: '#ecb8a2', lip: '#cf8a80', lipD: '#a8625a',
  hair: '#17161c', hairL: '#2e2e3a', hairM: '#454556',
  rim: '#c4ccd6', rimL: '#eef2f6', lens: '#dfe8ee',
  oli: '#6b7a4a', oliD: '#4f5a35', oliS: '#3a4327', oliL: '#86965e',
  tee: '#f0f0ea', pack: '#1e1f24', packL: '#32343c',
  pant: '#23242b', pantD: '#17181d', pantL: '#383a43',
  sole: '#101014', iris: '#6a4a3a', irisD: '#2a1d1b', strap: '#2b2c33', mouth: '#6a2a30'
};

// đoạn chi thuôn dần, có viền và mảng tối phía sau
function limb(x0, y0, x1, y1, w0, w1, col, dark) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  const path = (p, q) => { g.beginPath(); g.moveTo(x0 + nx * p, y0 + ny * p); g.lineTo(x1 + nx * q, y1 + ny * q); g.arc(x1, y1, q, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * p, y0 - ny * p); g.arc(x0, y0, p, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath(); };
  path(w0 / 2, w1 / 2); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); const s = nx > 0 ? -1 : 1; g.fillStyle = dark; g.beginPath(); g.moveTo(x0 + nx * w0 * .1 * s, y0 + ny * w0 * .1 * s); g.lineTo(x1 + nx * w1 * .1 * s, y1 + ny * w1 * .1 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.fill(); g.restore();
}
function slipper(x, y, rot, bare) { // dép lê đen: đế dày, quai ngang; chân trần khi đã cởi dép ra cầm
  at(x, y, rot, () => {
    shape('M-6,-6 Q-8,0 -5,3 L16,3 Q21,1 19,-3 Q14,-7 4,-7 Z', C.skin, OUT, 2); // bàn chân
    for (const tx of [12, 15, 18]) disc(tx, -3.5, 1.6, C.skinD); // ngón chân
    if (bare) return;
    shape('M-9,3 L21,3 Q23,5 21,8 L-8,8 Q-11,6 -9,3 Z', C.sole, OUT, 2); // đế
    shape('M2,-7 L13,-7 Q15,-2 13,2 L1,2 Z', C.strap, OUT, 1.6); // quai
    stroke('M4,-5 L11,-5', '#44464f', 1.2);
  });
}
function heldSlipper(x, y, a) { // chiếc dép cầm trên tay để vỗ
  at(x, y, a / R + 90, () => { shape('M-4,-2 L26,-2 Q30,1 26,5 L-3,5 Q-6,2 -4,-2 Z', C.sole, OUT, 2); shape('M6,-6 L15,-6 L15,-1 L6,-1 Z', C.strap, OUT, 1.4); });
}
function glassesShape(x, y, s = 1, glint = 0) { // kính gọng nhựa trong, tròng to bo góc (như ảnh chủ nhân)
  g.save(); g.translate(x, y); g.scale(s, s);
  const lens = (lx, w) => { const P = `M${lx + 2},-5 L${lx + w - 2},-5 Q${lx + w},-5 ${lx + w},-3 L${lx + w},2 Q${lx + w},5 ${lx + w - 3},5 L${lx + 3},5 Q${lx},5 ${lx},2 L${lx},-3 Q${lx},-5 ${lx + 2},-5 Z`;
    g.globalAlpha = .16; shape(P, C.lens, null); g.globalAlpha = 1; stroke(P, C.rim, 2); stroke(`M${lx + 2},-3.6 L${lx + 5},-3.6`, C.rimL, 1.2); };
  lens(-3, 12); lens(10, 10);
  stroke('M8,-2 Q9,-3.5 10,-2', C.rim, 1.5); line(-2, -2, -12, -1, 1.5, C.rim); // cầu kính, gọng
  if (glint) { g.globalAlpha = glint; g.fillStyle = '#ffffff'; g.fillRect(-1, -4, 8, 8); g.fillRect(11, -4, 6, 8); g.globalAlpha = 1; }
  g.restore();
}
// mặt theo ảnh chủ nhân: tóc đen dày phồng có xoáy trên đỉnh, mái lởm chởm phủ trán; mặt tròn, má đầy, môi dày, kính trong.
// p.shock: tròn mắt, nhướng mày, há miệng (ảnh 1); p.lid: mặt liệt, mí sụp nửa mắt (ảnh 2)
// một lọn tóc: lưỡi cong thon dần từ chân tóc tới ngọn, có viền mảnh và một vệt sáng (tạo texture từng layer)
function lock(x0, y0, x1, y1, w, bend, col = C.hair, hi = C.hairL) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
  shape(`M${x0 + nx * w / 2},${y0 + ny * w / 2} Q${mx + nx * w / 3},${my + ny * w / 3} ${x1},${y1} Q${mx - nx * w / 3},${my - ny * w / 3} ${x0 - nx * w / 2},${y0 - ny * w / 2} Z`, col, OUT, 1.1);
  stroke(`M${x0 + nx * w * .12},${y0 + ny * w * .12} Q${mx + nx * w * .08},${my + ny * w * .08} ${lerp(x0, x1, .72) + nx * bend * .4},${lerp(y0, y1, .72) + ny * bend * .4}`, hi, 1.1);
}
// mặt theo ảnh chủ nhân, chỉnh cho sáng sủa: cằm V gọn, mắt dài, mũi thanh; tóc layer texture: đỉnh phồng nhiều tầng, mái rẽ nhẹ rủ từng lọn, hai bên tỉa gọn lộ tai.
// p.shock: tròn mắt, nhướng mày, há miệng (ảnh 1); p.lid: mặt liệt, mí sụp nửa mắt (ảnh 2)
function headDraw(p, form) { // gốc: cổ. Mặt quay phải
  const dead = (form === 2 || p.lid) && !p.shock && !p.smug, shock = p.shock;
  shape('M-5,2 L-5,-8 L9,-8 L9,2 Z', C.skinD, null); // cổ ngắn, dày
  shape('M-11,-28 Q-12,-41 4,-43 Q16,-42 19,-33 L19.5,-27 Q19.5,-24 20,-22 L23,-16.5 Q22,-14.5 19.5,-14.5 L19,-12.5 Q20,-11 19,-9.5 Q18.5,-8 18,-6.5 Q18,-4 15,-1 Q11,1 7,.5 L-3,-4 Q-9,-8 -11,-16 Q-12,-22 -11,-28 Z', C.skin, OUT, 2.4); // nghiêng 3/4: trán dốc, sống mũi, môi, cằm lẹm, hàm góc cạnh như Khương
  shape('M-11,-28 Q-12,-22 -11,-16 Q-9,-8 -3,-4 L7,.5 Q-1,-6 -5,-12 Q-8,-19 -7,-27 Z', C.skinD, null); // bóng quai hàm phía sau
  disc(12, -14, 1.8, C.blush); stroke('M19.4,-14.6 Q21,-15 22,-16.4', C.skinS, 1); disc(20.6, -15.6, .8, C.skinS); // má, cánh mũi
  // tóc nền: bát úp thấp, ôm sát, gáy dày
  shape('M-10,-24 L-14,-26 Q-18,-31 -17,-38 Q-14,-46 -2,-48 Q4,-49 6,-47 Q11,-50 18,-46 Q25,-42 25,-38 Q25,-36 22,-35 L17,-36 Q9,-37 3,-36 Q-2,-34 -5,-30 Q-7,-28 -8,-26 Z', C.hair, OUT, 2); // hai bên và sau gáy cắt ngắn, tỉa cao lộ tai
  // tầng sau gáy và hai bên: tối nhất
  lock(-10, -38, -17, -28, 6, -2); lock(-5, -40, -13, -31, 5, -1);
  g.save(); g.translate(0, 3.5); // hạ đỉnh tóc xuống
  // tầng giữa: sáng hơn một bậc, mỗi lọn có vệt sáng riêng
  lock(8, -50, -10, -48, 7, -3, C.hairL, C.hairM); lock(3, -51, -14, -42, 6, -3, C.hairL, C.hairM); lock(12, -51, -2, -53, 6, -3, C.hair, C.hairM);
  // tầng đỉnh: chỉ nhô nhẹ, không dựng
  lock(11, -50, 15, -53, 5, 1, C.hairL, C.hairM); lock(1, -51, -3, -53, 5, -1, C.hair, C.hairM); lock(16, -49, 21, -51, 5, 1, C.hairL, C.hairM);
  stroke('M4,-51 Q6,-54 10,-52', C.hairM, 1.2); stroke('M5,-49 Q7,-52 11,-50', C.hairM, 1); stroke('M6,-51 L8,-42', C.hairL, 1.2); // xoáy và đường rẽ giữa đỉnh
  g.restore();
  // mái layer: rẽ giữa, lọn xen tông sáng tối, ngọn so le
  lock(7, -46, 1, -37, 6, -2, C.hairL, C.hairM); lock(10, -46, 7, -36, 6, -1); lock(12, -45, 12, -35, 6, 1, C.hairL, C.hairM);
  lock(16, -44, 18, -36, 6, 2); lock(20, -43, 24, -37, 5, 2, C.hairL, C.hairM); lock(22, -40, 26, -38, 4, 1);
  lock(5, -45, -3, -38, 5, -2, C.hair, C.hairM); // lọn mái sau
  shape('M-8,-29 L-5,-29 L-6,-21 L-8,-22 Z', C.hair, OUT, 1); // tóc mai ngắn
  shape('M-10,-25 Q-15,-26 -15,-19 Q-14,-13 -9,-15 Z', C.skin, OUT, 1.8); stroke('M-12,-22 Q-13,-19 -11,-17', C.skinS, 1.2); // tai lộ ra
  // lông mày đậm, hơi xếch
  const by = shock ? -36 : -31, tilt = p.smug ? -1 : 0;
  shape(`M3,${by + 2} L7,${by - .3} L10,${by - 1.8 + tilt} L10,${by + 1.6 + tilt} L3,${by + 3.4} Z`, C.hair, null); shape(`M12,${by - 1.4} L19,${by + .3 + tilt * .6} L19,${by + 2.6} L12,${by + 1.8} Z`, C.hair, null);
  // mắt
  if (shock) { for (const [ex, r] of [[6, 3.2], [15.5, 2.8]]) { disc(ex, -24, r + .8, OUT); disc(ex, -24, r, '#ffffff'); disc(ex + .6, -24, r * .5, OUT); } }
  else if (p.blink) { line(4, -24, 9, -24, 1.4, OUT); line(13, -24, 18, -24, 1.4, OUT); }
  else {
    const eye = (ex, rx) => { // mắt anime: hình hạnh nhân, mống mắt to hai tầng màu, hai điểm sáng
      g.beginPath(); g.moveTo(ex - rx, -24.2); g.quadraticCurveTo(ex, -29, ex + rx, -24.6); g.quadraticCurveTo(ex + rx * .2, -20.4, ex - rx, -24.2); g.fillStyle = '#ffffff'; g.fill();
      g.save(); g.clip();
      g.beginPath(); g.ellipse(ex + .5, -24, rx * .6, 3.4, 0, 0, 6.284); g.fillStyle = C.iris; g.fill();
      g.beginPath(); g.ellipse(ex + .5, -25.2, rx * .6, 2.1, 0, 0, 6.284); g.fillStyle = C.irisD; g.fill();
      g.restore(); g.fillStyle = '#ffffff'; g.fillRect(ex - .8, -26, 1.7, 1.7); g.fillRect(ex + 1.6, -23, 1, 1); };
    eye(6.8, 3.6); eye(15.2, 3.2);
    if (dead) { shape('M3,-28 L10,-28 L10,-24.5 L3,-25.5 Z', C.skin, null); shape('M12.5,-28 L18.5,-28 L18.5,-25 L12.5,-24.5 Z', C.skin, null); line(3, -25.2, 10, -24.6, 1.3, OUT); line(12.5, -24.6, 18.5, -25, 1.3, OUT); } // mí sụp nửa mắt
    else { stroke('M2.6,-24.2 Q6.8,-30.2 10.8,-24.8', OUT, 2); stroke('M11.6,-24.6 Q15.2,-30 19,-25.4 L20.2,-26.6', OUT, 1.9); stroke('M4.5,-21.4 Q7,-20.4 9.8,-21.8', C.skinS, .9); } // mắt dài, đuôi mi nhếch
  }
  g.save(); g.translate(1.5, 1.5); // môi dịch ra trước, sát đường viền môi
  if (shock) { shape('M9,-12 Q12.5,-15 16,-12 Q15.5,-6 12.5,-6 Q9.5,-6 9,-12 Z', C.mouth, null); g.fillStyle = '#ffffff'; g.fillRect(10, -12.5, 5, 1.5); stroke('M9,-12 Q12.5,-15 16,-12 Q15.5,-6 12.5,-6 Q9.5,-6 9,-12 Z', C.lip, 1.6); }
  else if (p.mouth === 'o') { shape('M10,-12 Q13,-15 16,-12 Q13,-7 10,-12 Z', C.mouth, null); stroke('M10,-12 Q13,-15 16,-12 Q13,-7 10,-12 Z', C.lip, 1.3); }
  else if (p.smug) { shape('M9,-11 Q13,-12.5 17,-14 Q16,-10.5 12.5,-10 Q9.5,-10 9,-11 Z', C.lip, null); line(9.5, -11, 16.5, -13.4, 1, C.lipD); }
  else { shape('M10.4,-11.8 Q13.6,-13.4 17.4,-12.2 Q14.2,-10.4 10.4,-11.8 Z', C.lip, null); shape('M11.6,-10.6 Q14.2,-7.8 16.6,-10.8 Q14,-10 11.6,-10.6 Z', C.lipD, null); stroke('M10,-11.6 Q13.8,-10.2 17.8,-12.4', C.mouth, 1.3); } // miệng nhỏ gọn, nhếch nhẹ một bên // môi mím, mặt tỉnh bơ
  g.restore();
  if (!p.noGlasses) glassesShape(3, -24, 1, p.glint || 0);
}
let HDEFER = false, HPOS = null, HLATE = false, HPASTE = null;
const [hcv, hctx] = [document.createElement('canvas'), null]; hcv.width = 64; hcv.height = 64; const hcx = hcv.getContext('2d');
function headImg(p) { // đầu ảnh mẫu: gốc ở cổ như headDraw
  if (HDEFER) { const m = g.getTransform(); HPOS = { x: m.e, y: m.f, a: Math.atan2(m.b, m.a), glint: p.glint || 0 }; return; } // trong sân: dán 1:1 sau khi thu nhỏ để giữ đúng từng pixel
  const k = 1 / SPRK, sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.scale(k, k);
  if (HIMG.complete && HIMG.naturalWidth) g.drawImage(HIMG, -HAX, -HAY);
  if (p.glint) { g.globalAlpha = Math.min(1, p.glint); g.fillStyle = '#ffffff'; g.fillRect(4, -22, 18, 4); g.globalAlpha = 1; }
  g.restore(); g.imageSmoothingEnabled = sm;
}
function drawBody(p0, form) { // gốc toạ độ: điểm chạm đất
  const p = { ...p0 }; p.kL = Math.min(p.kL, p.tL); p.kR = Math.min(p.kR, p.tR); p.fB = Math.max(p.fB, p.aB); p.fF = Math.max(p.fF, p.aF); // gối chỉ gập ra sau, khuỷu chỉ gập vào trước
  const reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -78 : -(reach + 12);
  const bare = form === 2 || p.bare, sho = bare ? 17 : 20, zipped = !bare && p.zip; // dạng 2: cởi trần, đeo dây chuyền bạc (như ảnh chủ nhân)
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate((p.rot || 0) * R);
  const t = p.torso * R;
  const arm = (sx, a, f, back) => {
    const x0 = sx * Math.cos(t) + 47 * Math.sin(t), y0 = sx * Math.sin(t) - 47 * Math.cos(t);
    const E = dir(a + p.torso, 26), H_ = dir(f + p.torso, 24), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1];
    const col = bare ? (back ? C.skinD : C.skin) : back ? C.oliD : C.oli, dk = bare ? (back ? C.skinS : C.skinD) : back ? C.oliS : C.oliD;
    const wx = hx - H_[0] * .04, wy = hy - H_[1] * .04; // cổ tay
    if (bare) STYLE.limb(g, [[x0, y0], [lerp(x0, ex, .5), lerp(y0, ey, .5)], [ex, ey], [lerp(ex, wx, .35), lerp(ey, wy, .35)], [wx, wy]], [14, 13, 10.5, 11.5, 8], col, dk, { out: OUT, open: !back }); // bắp tay, khuỷu, cẳng tay liền một dải
    else STYLE.limb(g, [[x0, y0], [ex, ey], [wx, wy]], [16, 14, 11], col, dk, { out: OUT, open: !back, folds: dk, light: back ? null : C.oliL, cuff: [.78, dk, back ? C.oliS : C.oliS] }); // ống tay áo liền, bo tay
    const fx_ = hx + H_[0] * .1, fy = hy + H_[1] * .1, sk = back ? C.skinD : C.skin;
    const pt = g.getTransform().transformPoint(new DOMPoint(fx_, fy)); if (!back) p0.hand = [pt.x - SX, pt.y - SY];
    if (!back && p.palm) { // xoè bàn tay
      const ang = Math.atan2(H_[1], H_[0]);
      for (let i = -1.5; i <= 1.5; i++) { const q = ang + i * .28; line(fx_, fy, fx_ + Math.cos(q) * 10, fy + Math.sin(q) * 10, 3.6, OUT); line(fx_, fy, fx_ + Math.cos(q) * 9, fy + Math.sin(q) * 9, 2.2, sk); }
    }
    if (!back && p.point) { const ang = Math.atan2(H_[1], H_[0]) + (p.point === 2 ? -.6 : 0); line(fx_, fy, fx_ + Math.cos(ang) * 11, fy + Math.sin(ang) * 11, 3.6, OUT); line(fx_, fy, fx_ + Math.cos(ang) * 10, fy + Math.sin(ang) * 10, 2.2, sk); }
    if (!p.palm || back) at(fx_, fy, Math.atan2(H_[1], H_[0]) / R, () => { // nắm tay: mu bàn tay, bốn đốt ngón, ngón cái (thay cho viên bi tròn)
      shape('M-4,-4.5 L3,-5.6 Q7.4,-5.4 7.6,-2 L7.4,2.6 Q7,5.4 3,5.4 L-3,4.4 Q-5.4,0 -4,-4.5 Z', sk, OUT, 2.2);
      shape('M-3,4.2 L3,5 Q7,5 7.2,2.4 L1,1.4 Z', back ? C.skinS : C.skinD, null); stroke('M4.4,-3.4 L4.6,2 M1.6,1.6 L6.6,1', C.skinS, 1);
    });
    else { disc(fx_, fy, 5.6, OUT); disc(fx_, fy, 4.4, sk); }
    if (!back && p.slip) heldSlipper(fx_, fy, Math.atan2(H_[1], H_[0]));
    if (!back && p.glassesHand) glassesShape(fx_ - 6, fy - 4, .9, p.glint || 0);
  };
  const leg = (hx, th, k, f, back) => { // quần dài đen, dép lê
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], col = back ? C.pantD : C.pant;
    STYLE.limb(g, [[hx, 0], [kx, ky], [ax, ay]], [back ? 17 : 19, 15, 13], col, C.pantD, { out: OUT }); // ống quần liền một dải
    if (!back) { stroke(`M${hx + 4},6 L${kx + 3},${ky - 4}`, C.pantL, 2.2); stroke(`M${kx - 5},${ky + 4} q5,4 10,-1`, C.pantD, 1.6); }
    slipper(ax, ay + 2, f, !back && p.barefoot);
  };
  const pack = () => { // balo sau lưng
    g.save(); g.rotate(t);
    shape('M-31,-56 Q-34,-58 -34,-52 L-35,-18 Q-35,-12 -29,-12 L-14,-12 L-14,-58 Z', C.pack, OUT, 2.4);
    shape('M-31,-50 L-31,-22 L-28,-22 L-28,-50 Z', C.packL, null); stroke('M-30,-60 Q-24,-66 -18,-60', C.pack, 3);
    g.restore();
  };
  if (p.aB <= 10) arm(-sho, p.aB, p.fB, true);
  if (!bare) pack();
  leg(-9, p.tL, p.kL, p.fL, true);
  leg(9, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t);
  if (bare) { // thân trần: vai, ngực, bụng thon, cạp quần đen
    shape('M-7,-59 Q-13,-55 -19,-53 Q-24,-48 -20,-38 Q-17,-20 -15,0 L16,0 Q18,-20 21,-38 Q25,-48 20,-53 Q14,-55 9,-59 Z', C.skin, OUT, 2.4); // cơ thang xuôi xuống vai, ngực nở, eo thon
    shape('M-7,-58 Q-13,-55 -18,-52 Q-22,-48 -19,-38 Q-16,-20 -14,0 L-7,0 Q-10,-24 -10,-40 Z', C.skinD, null); // mảng tối phía sau
    stroke('M-3,-40 Q4,-35 13,-38', C.skinD, 1.4); stroke('M4,-35 L4,-12', C.skinD, 1.1); stroke('M-1,-24 Q4,-22 9,-24 M-1,-15 Q4,-13 9,-15', C.skinD, 1); // ngực, bụng
    disc(4.5, -7, 1, C.skinS); disc(13, -40, 1, C.skinS); // rốn, núm
    shape('M-17,-3 L17,-3 L18,6 L-17,6 Z', C.pant, OUT, 2); stroke('M-15,-1 L16,-1', C.pantL, 1.2); // cạp quần
  } else {
    // mũ hoodie gấp sau gáy
    shape('M-20,-52 Q-24,-62 -12,-64 Q-4,-64 -2,-56 Z', C.oliD, OUT, 2);
    // thân hoodie
    shape('M-21,-54 Q-25,-28 -21,0 L21,0 Q24,-28 20,-54 Q2,-60 -21,-54 Z', C.oli, OUT, 2.4);
    shape('M-21,-54 Q-25,-28 -21,0 L-11,0 Q-14,-28 -12,-56 Z', C.oliD, null); // mảng tối phía sau
    shape('M10,-54 Q18,-54 20,-50 Q22,-30 21,-6 L16,-6 Q17,-30 14,-50 Z', C.oliL, null); // mảng sáng phía trước
    shape('M-21,0 L21,0 L21,7 L-21,7 Z', C.oliD, OUT, 2); // bo gấu
    stroke('M-4,-30 Q4,-28 12,-30', C.oliS, 1.4); stroke('M12,-30 L12,-16', C.oliS, 1.4); // túi
    // cổ áo: dạng 1 hở cổ thấy áo thun trắng; dạng 2 kéo khoá tới cằm
    if (!zipped) { shape('M-2,-56 L12,-56 L5,-46 Z', C.tee, OUT, 1.6); stroke('M5,-46 L5,4', C.rimL, 1.6); }
    else stroke('M6,-58 L6,4', C.rimL, 1.6);
    stroke('M6,-30 L6,-26', '#d7dbe2', 2.6); // đầu khoá kéo
    // quai balo vắt qua vai
    shape('M-10,-56 L-4,-56 L-8,-14 L-13,-14 Z', C.pack, OUT, 1.6); shape('M12,-55 L17,-54 L15,-20 L11,-20 Z', C.pack, OUT, 1.6);
    stroke('M12,-34 L16,-34', C.packL, 2);
  }
  g.save(); g.translate(1, -60); g.rotate(p.head * R); headImg(p); g.restore();
  if (zipped) shape('M-10,-66 Q4,-70 16,-64 L17,-54 L-12,-54 Z', C.oli, OUT, 2.2); // cổ áo dựng che cằm
  if (bare) { // dây chuyền bạc dài trên ngực trần (như ảnh chủ nhân)
    for (let i = 0; i <= 14; i++) { const u = i / 14, x = lerp(-7, 14, u), y = -56 + Math.sin(u * Math.PI) * 17; disc(x, y, 1.9, OUT); disc(x, y, 1.2, i % 2 ? '#9aa4b0' : '#eef2f6'); }
    shape('M3.5,-40 L6.5,-40 L6.5,-31 L3.5,-31 Z', '#d7dbe2', OUT, 1.2); // mặt dây thanh dài
  }
  g.restore();
  if (p.aB > 10) arm(-sho, p.aB, p.fB, true);
  arm(sho, p.aF, p.fF, false);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
const PAL = (Object.values(C).map(h => h.slice(1)).join(' ') + ' 15121f 1a1024 ffffff 44464f d7dbe2 000000 ' + HIMG_COLORS).split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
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
const mk = (w, h, cpu) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: !!cpu })]; };
const BODY_CPU = [...mk(560, 380, 1), ...mk(560, 380, 1)], BODY_GPU = [...mk(560, 380), ...mk(560, 380)]; // cảnh cận (full) cần đọc điểm ảnh để chốt bảng màu; trong sân vẽ thẳng trên card đồ hoạ, STYLE chốt pixel sau, nhanh hơn nhiều
const SX = 280, SY = 330;
const SPRK = .66; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px
function pixelBody(pose, form, tint, full) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const [spr, sctx, spr2, sctx2] = full ? BODY_CPU : BODY_GPU;
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 560, 380);
  HDEFER = !full; HPOS = null; HPASTE = null; sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore(); HDEFER = false;
  if (full && !(window.STYLE && STYLE.fast)) snap(spr, sctx, 0, 0, 560, 380);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 560, 380); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; if (full) return spr;
  sctx2.setTransform(1, 0, 0, 1, 0, 0); sctx2.clearRect(0, 0, 560, 380); sctx2.imageSmoothingEnabled = true; sctx2.imageSmoothingQuality = 'low';
  sctx2.translate(SX, SY); sctx2.scale(SPRK, SPRK); sctx2.drawImage(spr, -SX, -SY); sctx2.setTransform(1, 0, 0, 1, 0, 0);
  if (HPOS && HIMG.complete && HIMG.naturalWidth) { // đầu ảnh mẫu dán đúng cỡ sân, không qua thu nhỏ
    hcx.setTransform(1, 0, 0, 1, 0, 0); hcx.clearRect(0, 0, 64, 64); hcx.imageSmoothingEnabled = false; hcx.drawImage(HIMG, 0, 0);
    if (HPOS.glint) { hcx.globalAlpha = Math.min(1, HPOS.glint); hcx.fillStyle = '#ffffff'; hcx.fillRect(HAX - 8, HAY - 24, 18, 3); hcx.globalAlpha = 1; }
    if (tint) { hcx.globalCompositeOperation = 'source-atop'; hcx.fillStyle = tint; hcx.fillRect(0, 0, 64, 64); hcx.globalCompositeOperation = 'source-over'; }
    const x = SX + (HPOS.x - SX) * SPRK, y = SY + (HPOS.y - SY) * SPRK;
    if (HLATE) HPASTE = { x: Math.round(x), y: Math.round(y), a: Math.abs(HPOS.a) > .2 ? HPOS.a : 0 }; // sân dán sau bước chốt pixel chung để giữ đúng màu
    else { sctx2.imageSmoothingEnabled = false; sctx2.save(); sctx2.translate(Math.round(x), Math.round(y)); if (Math.abs(HPOS.a) > .2) sctx2.rotate(HPOS.a); sctx2.drawImage(hcv, -HAX, -HAY); sctx2.restore(); }
  }
  return spr2;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel lên sân
  const s = pixelBody(pose, form, tint, true), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}

/* ---------- biểu tượng troll: dấu ?, mặt cười nhếch mép, chữ EZ, nút Report ---------- */
function qmark(x, y, s, col = '#e8eaf0', al = 1) { g.globalAlpha = al; g.font = `900 ${s}px "Segoe UI",sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = OUT; g.strokeText('?', x, y); g.fillStyle = col; g.fillText('?', x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function smirk(x, y, r, al = 1) { // mặt cười nhếch mép
  g.globalAlpha = al; disc(x, y, r + 2, OUT); disc(x, y, r, '#f2e6b8'); disc(x - r * .35, y - r * .2, r * .13, OUT); line(x + r * .15, y - r * .28, x + r * .5, y - r * .22, Math.max(1, r * .12), OUT);
  line(x - r * .4, y + r * .35, x + r * .5, y + r * .1, Math.max(1, r * .14), OUT); g.globalAlpha = 1;
}
function chip(text, x, y, s, bg, fg = '#ffffff', al = 1) { // nhãn chữ có nền, như EZ, REPORT
  g.globalAlpha = al; g.font = `900 ${s}px "Segoe UI",sans-serif`; const w = g.measureText(text).width + s * .7;
  g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - s * .9 - 2, w + 4, s * 1.25 + 4); g.fillStyle = bg; g.fillRect(x - w / 2, y - s * .9, w, s * 1.25);
  g.textAlign = 'center'; g.fillStyle = fg; g.fillText(text, x, y); g.textAlign = 'left'; g.globalAlpha = 1;
}
