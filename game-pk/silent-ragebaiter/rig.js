// Model của The Silent Ragebaiter: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với các nhân vật khác.
// Tóc đen rối, kính gọng xám trong suốt, hoodie xanh rêu khoá kéo, áo thun trắng, balo đen, quần đen, dép lê đen.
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
const IDLE = { x: 0, y: 0, rot: 0, torso: 3, head: -2, aB: -8, fB: 14, aF: 14, fF: 34, tL: -14, kL: 4, tR: 16, kR: 10, fL: 0, fR: 0, flip: 0, al: 1 };
const DEAD = { ...IDLE, zip: 1, lid: 1 }; // dạng 2: kéo khoá tới cằm, mắt lờ đờ
const LEG = 35, SHIN = 34;
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#15121f';
const C = {
  skin: '#f2cdb0', skinD: '#dcab8e', skinS: '#bf8b70', blush: '#ecb8a2', lip: '#cf8a80', lipD: '#a8625a',
  hair: '#17161c', hairL: '#2c2c36',
  rim: '#c4ccd6', rimL: '#eef2f6', lens: '#dfe8ee',
  oli: '#6b7a4a', oliD: '#4f5a35', oliS: '#3a4327', oliL: '#86965e',
  tee: '#f0f0ea', pack: '#1e1f24', packL: '#32343c',
  pant: '#23242b', pantD: '#17181d', pantL: '#383a43',
  sole: '#101014', strap: '#2b2c33', mouth: '#6a2a30'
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
    g.globalAlpha = .35; shape(P, C.lens, null); g.globalAlpha = 1; stroke(P, C.rim, 1.7); stroke(`M${lx + 2},-3.6 L${lx + 5},-3.6`, C.rimL, 1.2); };
  lens(-2, 10); lens(10, 8);
  stroke('M8,-2 Q9,-3.5 10,-2', C.rim, 1.5); line(-2, -2, -12, -1, 1.5, C.rim); // cầu kính, gọng
  if (glint) { g.globalAlpha = glint; g.fillStyle = '#ffffff'; g.fillRect(-1, -4, 8, 8); g.fillRect(11, -4, 6, 8); g.globalAlpha = 1; }
  g.restore();
}
// mặt theo ảnh chủ nhân: tóc đen dày phồng có xoáy trên đỉnh, mái lởm chởm phủ trán; mặt tròn, má đầy, môi dày, kính trong.
// p.shock: tròn mắt, nhướng mày, há miệng (ảnh 1); p.lid: mặt liệt, mí sụp nửa mắt (ảnh 2)
function headDraw(p, form) { // gốc: cổ. Mặt quay phải
  const dead = (form === 2 || p.lid) && !p.shock && !p.smug, shock = p.shock;
  shape('M-4,2 L-4,-8 L7,-8 L7,2 Z', C.skinD, null); // cổ
  shape('M-12,-26 Q-13,-42 4,-43 Q20,-42 21,-27 Q22,-13 14,-5 Q7,0 -1,-2 Q-11,-6 -12,-26 Z', C.skin, OUT, 2.4); // mặt tròn, má đầy
  shape('M-12,-26 Q-13,-12 -5,-4 Q-1,-2 3,-3 Q-6,-10 -8,-24 Z', C.skinD, null); // bóng má sau
  disc(13, -15, 3, C.blush); // má hồng nhạt
  shape('M-11,-25 Q-16,-26 -16,-19 Q-15,-13 -10,-15 Z', C.skin, OUT, 1.8); stroke('M-13,-22 Q-14,-19 -12,-17', C.skinS, 1.2); // tai
  // tóc: khối phồng ôm đầu, gáy dày, mái rủ lởm chởm xuống ngang lông mày
  shape('M-17,-13 Q-25,-31 -19,-47 Q-13,-58 -1,-59 L2,-63 L5,-59 L9,-63 L11,-58 L15,-61 L16,-56 Q24,-53 27,-43 Q29,-35 25,-29 L22,-32 L20,-26 L17,-31 L14,-27 L11,-33 L9,-30 L7,-34 L4,-29 L1,-33 Q-2,-34 -4,-30 L-7,-25 Q-10,-21 -11,-15 L-13,-19 Z', C.hair, OUT, 2);
  stroke('M8,-56 Q6,-46 9,-34 M8,-56 Q-4,-52 -13,-40 M9,-56 Q18,-52 22,-42', C.hairL, 1.6); // xoáy, ngôi rẽ giữa
  stroke('M2,-48 Q0,-41 2,-34 M15,-47 Q15,-40 17,-33 M-15,-34 Q-18,-25 -14,-18 M-7,-50 Q-11,-46 -13,-42', C.hairL, 1.2); // lọn rối, ánh tóc
  // lông mày đậm, thẳng
  const by = shock ? -36 : -31, tilt = p.smug ? -1 : 0;
  shape(`M3,${by + 1} L10,${by - .5 + tilt} L10,${by + 1.5 + tilt} L3,${by + 2.5} Z`, C.hair, null); shape(`M12,${by - .5} L19,${by + .5 + tilt * .6} L19,${by + 2.2} L12,${by + 1.5} Z`, C.hair, null);
  // mắt
  if (shock) { for (const [ex, r] of [[6, 3.2], [15.5, 2.8]]) { disc(ex, -24, r + .8, OUT); disc(ex, -24, r, '#ffffff'); disc(ex + .6, -24, r * .5, OUT); } }
  else if (p.blink) { line(4, -24, 9, -24, 1.4, OUT); line(13, -24, 18, -24, 1.4, OUT); }
  else {
    disc(6.5, -24, 1.8, OUT); disc(15.5, -24, 1.6, OUT); g.fillStyle = '#ffffff'; g.fillRect(6, -25.5, 1, 1);
    if (dead) { shape('M3,-28 L10,-28 L10,-24.5 L3,-25.5 Z', C.skin, null); shape('M12.5,-28 L18.5,-28 L18.5,-25 L12.5,-24.5 Z', C.skin, null); line(3, -25.2, 10, -24.6, 1.3, OUT); line(12.5, -24.6, 18.5, -25, 1.3, OUT); } // mí sụp nửa mắt
    else { line(3.5, -26.6, 9.5, -26.6, 1.2, OUT); line(13, -26.4, 18, -26.4, 1.2, OUT); }
  }
  stroke('M18,-22 L21,-15 Q19,-13 16,-14', C.skinS, 1.5); disc(17.5, -14.5, .9, C.skinS); // mũi to, cánh mũi
  // môi dày
  if (shock) { shape('M9,-12 Q12.5,-15 16,-12 Q15.5,-6 12.5,-6 Q9.5,-6 9,-12 Z', C.mouth, null); g.fillStyle = '#ffffff'; g.fillRect(10, -12.5, 5, 1.5); stroke('M9,-12 Q12.5,-15 16,-12 Q15.5,-6 12.5,-6 Q9.5,-6 9,-12 Z', C.lip, 1.6); }
  else if (p.mouth === 'o') { shape('M10,-12 Q13,-15 16,-12 Q13,-7 10,-12 Z', C.mouth, null); stroke('M10,-12 Q13,-15 16,-12 Q13,-7 10,-12 Z', C.lip, 1.3); }
  else if (p.smug) { shape('M9,-11 Q13,-12.5 17,-14 Q16,-10.5 12.5,-10 Q9.5,-10 9,-11 Z', C.lip, null); line(9.5, -11, 16.5, -13.4, 1, C.lipD); }
  else { shape('M9,-11.5 Q11,-13 12.8,-12.2 Q14.6,-13 16.6,-11.5 Q15.6,-8.6 12.8,-8.6 Q10,-8.6 9,-11.5 Z', C.lip, null); line(9.5, -11.3, 16.2, -11.3, 1, C.lipD); } // môi dày mím lại, mặt tỉnh bơ
  if (!p.noGlasses) glassesShape(3, -24, 1, p.glint || 0);
}
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất
  const reach = Math.max(depth(p.tL, p.kL), depth(p.tR, p.kR)), hip = p.air ? -78 : -(reach + 12);
  const zipped = form === 2 || p.zip;
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate((p.rot || 0) * R);
  const t = p.torso * R;
  const arm = (sx, a, f, back) => {
    const x0 = sx * Math.cos(t) + 47 * Math.sin(t), y0 = sx * Math.sin(t) - 47 * Math.cos(t);
    const E = dir(a + p.torso, 26), H_ = dir(f + p.torso, 24), ex = x0 + E[0], ey = y0 + E[1], hx = ex + H_[0], hy = ey + H_[1];
    const col = back ? C.oliD : C.oli, dk = back ? C.oliS : C.oliD;
    limb(x0, y0, ex, ey, 14, 13, col, dk); disc(ex, ey, 6, col);
    limb(ex, ey, hx - H_[0] * .1, hy - H_[1] * .1, 13, 11, col, dk);
    stroke(`M${hx - H_[0] * .22},${hy - H_[1] * .22} L${hx - H_[0] * .12},${hy - H_[1] * .12}`, back ? C.oliS : C.oliD, 11); // bo tay áo
    const fx_ = hx + H_[0] * .1, fy = hy + H_[1] * .1, sk = back ? C.skinD : C.skin;
    const pt = g.getTransform().transformPoint(new DOMPoint(fx_, fy)); if (!back) p.hand = [pt.x - SX, pt.y - SY];
    if (!back && p.palm) { // xoè bàn tay
      const ang = Math.atan2(H_[1], H_[0]);
      for (let i = -1.5; i <= 1.5; i++) { const q = ang + i * .28; line(fx_, fy, fx_ + Math.cos(q) * 10, fy + Math.sin(q) * 10, 3.6, OUT); line(fx_, fy, fx_ + Math.cos(q) * 9, fy + Math.sin(q) * 9, 2.2, sk); }
    }
    if (!back && p.point) { const ang = Math.atan2(H_[1], H_[0]) + (p.point === 2 ? -.6 : 0); line(fx_, fy, fx_ + Math.cos(ang) * 11, fy + Math.sin(ang) * 11, 3.6, OUT); line(fx_, fy, fx_ + Math.cos(ang) * 10, fy + Math.sin(ang) * 10, 2.2, sk); }
    disc(fx_, fy, 5.6, OUT); disc(fx_, fy, 4.4, sk);
    if (!back && p.slip) heldSlipper(fx_, fy, Math.atan2(H_[1], H_[0]));
    if (!back && p.glassesHand) glassesShape(fx_ - 6, fy - 4, .9, p.glint || 0);
  };
  const leg = (hx, th, k, f, back) => { // quần dài đen, dép lê
    const K = dir(th, LEG), A = dir(k, SHIN), kx = hx + K[0], ky = 2 + K[1], ax = kx + A[0], ay = ky + A[1], col = back ? C.pantD : C.pant;
    limb(hx, 0, kx, ky, back ? 16 : 18, 14, col, C.pantD); limb(kx, ky, ax, ay, 14, 13, col, C.pantD);
    if (!back) { stroke(`M${hx + 4},6 L${kx + 3},${ky - 4}`, C.pantL, 2.2); stroke(`M${kx - 5},${ky + 4} q5,4 10,-1`, C.pantD, 1.6); }
    slipper(ax, ay + 2, f, !back && p.barefoot);
  };
  const pack = () => { // balo sau lưng
    g.save(); g.rotate(t);
    shape('M-31,-56 Q-34,-58 -34,-52 L-35,-18 Q-35,-12 -29,-12 L-14,-12 L-14,-58 Z', C.pack, OUT, 2.4);
    shape('M-31,-50 L-31,-22 L-28,-22 L-28,-50 Z', C.packL, null); stroke('M-30,-60 Q-24,-66 -18,-60', C.pack, 3);
    g.restore();
  };
  if (p.aB <= 10) arm(-20, p.aB, p.fB, true);
  pack();
  leg(-9, p.tL, p.kL, p.fL, true);
  leg(9, p.tR, p.kR, p.fR, false);
  g.save(); g.rotate(t);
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
  g.save(); g.translate(1, -60); g.rotate(p.head * R); headDraw(p, form); g.restore();
  if (zipped) shape('M-10,-66 Q4,-70 16,-64 L17,-54 L-12,-54 Z', C.oli, OUT, 2.2); // cổ áo dựng che cằm
  if (form === 2) { // dây chuyền bạc đeo ngoài áo (như ảnh chủ nhân)
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(-8, 15, u), y = -55 + Math.sin(u * Math.PI) * 13; disc(x, y, 1.9, OUT); disc(x, y, 1.2, i % 2 ? '#9aa4b0' : '#eef2f6'); }
    shape('M4,-43 L7,-43 L7,-36 L4,-36 Z', '#d7dbe2', OUT, 1.2); // mặt dây thanh dài
  }
  g.restore();
  if (p.aB > 10) arm(-20, p.aB, p.fB, true);
  arm(20, p.aF, p.fF, false);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
const PAL = (Object.values(C).map(h => h.slice(1)).join(' ') + ' 15121f 1a1024 ffffff 44464f d7dbe2 000000').split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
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
