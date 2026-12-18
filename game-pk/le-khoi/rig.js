// Model của Lê Khôi "The Blackout": vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với các nhân vật khác.
// Dáng bruiser vai rộng. Sơ mi ngắn tay vàng họa tiết chuối, quần short cùng họa tiết, tóc side-part bồng, kính nửa gọng,
// tay cầm Đại Rìu Sấm Đen (thép đen, cổ ngữ Bắc Âu sáng xanh). Dạng 2: giáp lôi đen-vàng, tóc dựng, kính trắng, rìu lưỡi đôi.
const IMG = new Image();
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const NP = {"head1":[2,2,54,50,20,42],"torso1":[60,2,57,74,25,69],"sleeveF1":[121,2,23,42,5,8],"sleeveB1":[148,2,22,36,17,8],"fore1":[174,2,28,34,19,7],"thighL1":[206,2,47,40,34,9],"thighR1":[257,2,49,41,12,9],"shinL1":[2,80,24,39,10,7],"shinR1":[30,80,35,44,10,7],"foot1":[69,80,41,26,11,4],"head2":[114,80,54,66,20,58],"torso2":[172,80,57,74,25,69],"sleeveF2":[233,80,23,42,5,8],"sleeveB2":[260,80,22,36,17,8],"fore2":[286,80,28,34,19,7],"thighL2":[2,158,47,40,34,9],"thighR2":[53,158,49,41,12,9],"shinL2":[106,158,24,39,10,7],"shinR2":[134,158,35,44,10,7],"foot2":[173,158,41,26,11,4]};
const NP_COLORS = "000000 000005 010302 050304 070807 0d0809 100e0d 111210 120c08 121014 141210 141214 15151b 161614 171212 1a1024 1b1b1a 1e1f1d 24170f 25252f 261a18 272524 2c2a29 2e2f2d 312b27 38322e 3a2416 3c3d4c 4e463b 4f6b22 5a5c70 5c3d25 666661 7a4e12 7a828e 7fd8ff 83603f 8a8e9c 918e8a 9c6a0c a8623c ba7b57 c9cbd4 cf9617 d08a60 d58e61 d6c8b6 dbb08c e8b93a ece2fa f2c22e f4f4f7 f8e8cc f9b37b fbf0d6 fcbc83 feb882 ffdebe ffe27a fff4b0 ffffff";
IMG.src = "data:image/png;base64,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";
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
// tia sét gấp khúc từ (x0, y0) tới (x1, y1)
function bolt(x0, y0, x1, y1, w = 3, c = '#8fe0ff', seg = 7, amp = 12) {
  const pts = [[x0, y0]]; for (let i = 1; i < seg; i++) { const u = i / seg, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, k = rnd(-amp, amp); pts.push([lerp(x0, x1, u) + nx / L * k, lerp(y0, y1, u) + ny / L * k]); } pts.push([x1, y1]);
  for (const [ww, cc] of [[w + 4, 'rgba(60,150,255,.35)'], [w, c], [Math.max(1, w * .4), '#ffffff']]) { g.strokeStyle = cc; g.lineWidth = ww; g.lineJoin = 'miter'; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
}

/* ---------- khung xương: 0 độ = chỉ thẳng xuống, dương = về phía trước mặt ---------- */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
// axA: hướng cán rìu (cùng quy ước góc), tính từ bàn tay trước ra phía lưỡi
const IDLE = { x: 0, y: 0, rot: 0, torso: 4, head: 0, aB: -28, fB: -34, aF: 27, fF: 90, axA: 168, tL: -42, kL: 8, tR: 43, kR: 31, fL: 0, fR: 0, flip: 0, al: 1 }; // dáng đứng như Duy Khương
const OVER = { ...IDLE }; // dạng 2 dùng cùng khung, khác phần vẽ
const LEG = 36, SHIN = 35;
const depth = (t, k) => Math.cos(t * R) * LEG + Math.cos(k * R) * SHIN;
const OUT = '#14121c';
const C = {
  skin: '#efc6a2', skinD: '#d4a27e', skinS: '#b07a5a', blush: '#e8ad94', lip: '#c47a6c', lipD: '#9a5446', mouth: '#5a2228',
  hair: '#24170f', hairL: '#45301f', hairM: '#5f4430',
  rim: '#121217', rimL: '#5c6270', lens: '#dfe8ee',
  shirt: '#f2c22e', shirtD: '#cf9617', shirtS: '#9c6a0c', shirtL: '#ffe066',
  ban: '#fff1a6', banD: '#6e4410', stem: '#4f6b22',
  shoe: '#ecebf0', shoeD: '#a6a8b4', sole: '#26262e',
  steel: '#18191f', steelM: '#2a2c36', steelL: '#454a5a', edge: '#8a93a8',
  rune: '#3fb8ff', runeL: '#bfefff', wood: '#2c1e17', woodL: '#4d3627', wrap: '#3a3e4c',
  gold: '#e8b93a', goldD: '#9a7015', goldL: '#ffe08a',
  arm: '#15151b', armM: '#25252f', armL: '#3c3d4c', volt: '#7fd8ff'
};

// đoạn chi thuôn dần, có viền và mảng tối phía sau
function limb(x0, y0, x1, y1, w0, w1, col, dark) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.arc(x0, y0, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath();
  g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); const s = nx > 0 ? -1 : 1; g.fillStyle = dark; g.beginPath(); g.moveTo(x0 + nx * w0 * .1 * s, y0 + ny * w0 * .1 * s); g.lineTo(x1 + nx * w1 * .1 * s, y1 + ny * w1 * .1 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.fill(); g.restore();
}
// một trái chuối nhỏ: cong lưỡi liềm, cuống xanh
function banana(x, y, s, rot) {
  at(x, y, rot, () => { g.scale(s, s);
    shape('M-6,-1 Q0,6 7,-2 Q2,2 -6,-1 Z', C.ban, C.banD, 1.1); line(-6, -1, -8, -3, 1.4, C.stem); });
}
// họa tiết chuối rải đều trong vùng đang clip (toạ độ cục bộ)
function bananaPrint(x0, y0, x1, y1, seed = 0) {
  for (let y = y0, r = 0; y < y1; y += 11, r++) for (let x = x0 + (r % 2) * 7; x < x1; x += 14) banana(x, y, 1, ((x * 7 + y * 13 + seed) % 60) - 30);
}
// kính nửa gọng (browline): gọng trên dày đen, viền dưới mảnh
function glassesShape(x, y, s = 1, glint = 0, white = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const lens = (lx, w) => {
    if (white) { g.fillStyle = '#ffffff'; g.fillRect(lx, -4, w, 8); }
    else { g.globalAlpha = .3; shape(`M${lx},-4 L${lx + w},-4 L${lx + w - 1},3 Q${lx + w / 2},5 ${lx + 1},3 Z`, C.lens, null); g.globalAlpha = 1; }
    stroke(`M${lx + w},-3 L${lx + w - 1},3 Q${lx + w / 2},5 ${lx + 1},3 L${lx},-3`, C.rimL, .9); // viền dưới mảnh
    shape(`M${lx - 1},-6 L${lx + w + 1},-6 L${lx + w + 1},-3 L${lx - 1},-2.5 Z`, C.rim, null); // gọng trên dày
  };
  lens(-2, 10); lens(11, 8);
  line(8, -4, 11, -4, 1.6, C.rim); line(-2, -4, -12, -3, 1.6, C.rim);
  if (glint || white) { g.globalAlpha = white ? 1 : glint; g.fillStyle = '#ffffff'; g.fillRect(-1, -3, 8, 6); g.fillRect(12, -3, 6, 6); for (const [a, b] of [[3, 0], [15, 0]]) { line(a - 7, b, a + 7, b, 1, '#ffffff'); line(a, b - 6, a, b + 6, 1, '#ffffff'); } g.globalAlpha = 1; }
  g.restore();
}
function lock(x0, y0, x1, y1, w, bend, col = C.hair, hi = C.hairL) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
  shape(`M${x0 + nx * w / 2},${y0 + ny * w / 2} Q${mx + nx * w / 3},${my + ny * w / 3} ${x1},${y1} Q${mx - nx * w / 3},${my - ny * w / 3} ${x0 - nx * w / 2},${y0 - ny * w / 2} Z`, col, OUT, 1.1);
  stroke(`M${x0 + nx * w * .12},${y0 + ny * w * .12} Q${mx + nx * w * .08},${my + ny * w * .08} ${lerp(x0, x1, .72) + nx * bend * .4},${lerp(y0, y1, .72) + ny * bend * .4}`, hi, 1.1);
}
// đầu: mặt vuông vức của bruiser, tóc side-part bồng (dạng 2 dựng ngược theo từ trường)
function headDraw(p, form) { // gốc: cổ. Mặt quay phải
  const up = form === 2 || p.hairUp;
  shape('M-5,3 L-5,-8 L8,-8 L8,3 Z', C.skinD, null); // cổ dày
  shape('M-13,-28 Q-14,-45 4,-46 Q21,-45 22,-29 Q22.5,-18 19,-11 Q15,-4 9,-2 Q3,-1 -2,-3 Q-9,-6 -11,-13 Q-13,-19 -13,-28 Z', C.skin, OUT, 2.4); // hàm vuông
  shape('M-13,-28 Q-13,-19 -11,-13 Q-9,-6 -2,-3 Q-6,-9 -8,-15 Q-10,-21 -9,-27 Z', C.skinD, null);
  stroke('M-8,-14 Q-2,-6 6,-4', C.skinD, 1.2); disc(15, -15, 2.2, C.blush);
  if (up) { // tóc dựng ngược như bị hút lên, từng mũi nhọn
    shape('M-13,-14 L-16,-20 Q-19,-31 -16,-42 Q-10,-52 3,-54 Q16,-55 23,-46 Q25,-40 23,-35 L14,-36 Q6,-37 -2,-35 Q-7,-32 -9,-26 Z', C.hair, OUT, 2);
    const spikes = [[-14, -40, -24, -64], [-8, -48, -12, -78], [0, -52, 2, -86], [8, -53, 14, -84], [15, -50, 26, -76], [21, -44, 34, -62]];
    for (const [a, b, c, d] of spikes) lock(a, b, c, d, 9, (c - a) * .15, C.hair, C.hairM);
    if (form === 2) for (const [a, b, c, d] of spikes.slice(1, 5)) { g.globalAlpha = .7; line(lerp(a, c, .5), lerp(b, d, .5), c, d, 1.2, C.volt); g.globalAlpha = 1; }
  } else { // side-part: ngôi rẽ phía sau đỉnh đầu, phần lớn tóc chải bồng hất về trước, hai bên tỉa ngắn gọn, mái cong rủ một lọn trước trán
    // khối nền: gáy và hai bên tỉa sát, đỉnh bồng cao, phía trước phồng tròn rồi hạ xuống trán
    shape('M-12,-14 L-15,-20 Q-18,-30 -17,-40 Q-15,-49 -8,-53 Q-2,-58 9,-58 Q21,-58 27,-52 Q30,-47 28,-41 Q26,-37 23,-35 L16,-36 Q8,-37 1,-36 Q-4,-35 -6,-31 L-8,-22 Z', C.hair, OUT, 2);
    // hai bên tỉa ngắn: vệt tóc ngắn chải chéo xuống sau, màu sẫm hơn
    for (let i = 0; i < 5; i++) stroke(`M${-14 + i * .6},${-44 + i * 5} L${-17 + i * .4},${-40 + i * 5}`, C.hairL, 1);
    stroke('M-8,-55 Q-14,-48 -16,-38', C.hairL, 1.2);
    // đường ngôi: khe da mảnh chạy từ đỉnh xuống thái dương phía sau
    stroke('M-7,-54 Q-8.5,-49 -11,-44', OUT, 1.6); stroke('M-6,-54 Q-7.5,-49 -10,-44', C.hairM, .9); // khe ngôi: vệt tối, mép sáng
    // các lọn chải từ ngôi hất ra trước, cong vồng lên tạo độ bồng, xếp 3 tầng
    lock(-6, -54, 14, -59, 8, -2, C.hair, C.hairM); lock(-5, -51, 22, -56, 8, -2); lock(-4, -48, 27, -51, 8, -2, C.hair, C.hairM);
    lock(-3, -45, 29, -46, 7, -2); lock(-2, -42, 28, -40, 6, -1, C.hair, C.hairM);
    // vệt bóng: các đường chải song song chạy theo hướng hất
    for (const [x0, y0, x1, y1, c] of [[0, -53, 17, -57, C.hairM], [4, -49, 24, -52, C.hairM], [8, -44, 26, -44, C.hairL]]) stroke(`M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 - 3} ${x1},${y1}`, c, 1.1);
    stroke('M12,-56 Q18,-58 22,-55', C.hairM, 1.8); // mảng bắt sáng trên đỉnh bồng
    // mái: một lọn cong rủ xuống trước trán, ngọn hất vào trong
    lock(23, -46, 21, -33, 7, 3, C.hair, C.hairM); lock(19, -45, 15, -34, 6, 2); stroke('M21,-34 Q19,-31 21,-29', C.hair, 2);
    // tóc mai ngắn trước tai
    shape('M-9,-32 L-6,-32 L-7,-22 L-9,-23 Z', C.hair, OUT, 1);
  }
  shape('M-12,-26 Q-17,-27 -17,-20 Q-16,-13 -11,-15 Z', C.skin, OUT, 1.8); stroke('M-14,-23 Q-15,-20 -13,-18', C.skinS, 1.2); // tai
  // lông mày dày, nghiêm
  const by = -31; shape(`M3,${by + 1} L10,${by - .8} L10,${by + 1.6} L3,${by + 3} Z`, C.hair, null); shape(`M12,${by - .8} L20,${by + .2} L20,${by + 2.4} L12,${by + 1.6} Z`, C.hair, null);
  if (p.blink) { line(4, -24, 9, -24, 1.4, OUT); line(13, -24, 18, -24, 1.4, OUT); }
  else { disc(6.5, -24, 1.9, OUT); disc(15.5, -24, 1.7, OUT); g.fillStyle = '#ffffff'; g.fillRect(6, -25.5, 1, 1); stroke('M3.5,-26.4 Q6.5,-27.6 10,-26.6', OUT, 1.3); stroke('M13,-26.4 Q15.5,-27.4 18.4,-26.4', OUT, 1.2); }
  stroke('M19.2,-23 L21.6,-16.2 L18.4,-15.4', C.skinS, 1.4); disc(19.4, -15.8, .7, C.skinS); // mũi: sống thẳng, chóp nhọn, nằm trong mặt
  if (p.shout) { shape('M9,-12 Q13,-15 17,-12 Q16,-5 13,-5 Q10,-5 9,-12 Z', C.mouth, null); g.fillStyle = '#ffffff'; g.fillRect(10, -12.5, 6, 1.5); stroke('M9,-12 Q13,-15 17,-12 Q16,-5 13,-5 Q10,-5 9,-12 Z', C.lip, 1.5); }
  else if (p.grin) { shape('M9,-11 Q13,-9 18,-13 Q16,-8 13,-8 Q10,-8 9,-11 Z', C.mouth, null); g.fillStyle = '#ffffff'; g.fillRect(10.5, -11, 6, 1.4); }
  else { shape('M9.5,-11 Q13,-12.2 16.6,-11.4 Q15.4,-9 13,-9 Q10.4,-9 9.5,-11 Z', C.lip, null); line(9.8, -10.9, 16.2, -11.2, 1, C.lipD); }
  if (!p.noGlasses) glassesShape(3, -24, 1, p.glint || 0, form === 2 ? 1 : 0);
}
// Đại Rìu Sấm Đen: cán dài, đầu rìu thép đen một lưỡi, cổ ngữ sáng xanh. Dạng 2: Gungnir-Mjolnir Arc, to hơn, lưỡi sét tách đôi
function axeDraw(form, oc = 0, hot = 0) { // gốc: bàn tay, cán chĩa theo trục +x
  const big = form === 2, L = big ? 92 : 80, hx = L - 8;
  shape(`M-16,-3 L${L},-3 L${L},3 L-16,3 Z`, C.wood, OUT, 2); stroke(`M-14,-1 L${L - 4},-1`, C.woodL, 1.2);
  for (let x = -12; x < 14; x += 5) stroke(`M${x},-3.5 L${x + 3},3.5`, C.wrap, 2); // quấn tay cầm
  shape('M-20,-4 L-15,-4 L-15,4 L-20,4 Z', big ? C.gold : C.steelL, OUT, 1.6); // chuôi
  const runeA = .35 + oc * .2 + hot * .4, runeC = oc >= 3 || hot ? C.runeL : C.rune;
  if (!big) {
    shape(`M${hx - 12},-5 L${hx + 12},-5 L${hx + 14},-14 Q${hx + 22},-36 ${hx + 6},-48 Q${hx + 2},-32 ${hx - 8},-24 Q${hx - 14},-14 ${hx - 12},-5 Z`, C.steel, OUT, 2.4); // lưỡi chính (về phía trước = -y)
    shape(`M${hx + 6},-48 Q${hx + 22},-36 ${hx + 14},-14 L${hx + 10},-15 Q${hx + 16},-34 ${hx + 4},-44 Z`, C.edge, null); // mép lưỡi sáng
    shape(`M${hx - 10},5 L${hx + 10},5 L${hx + 6},16 Q${hx},22 ${hx - 6},16 Z`, C.steelM, OUT, 2); // gáy rìu
    shape(`M${hx - 13},-6 L${hx + 13},-6 L${hx + 13},6 L${hx - 13},6 Z`, C.steelM, OUT, 2); // ống lắp cán
    g.globalAlpha = clamp(runeA, 0, 1); // cổ ngữ: vạch gãy kiểu rune
    stroke(`M${hx - 4},-12 L${hx - 4},-24 L${hx},-19 M${hx + 3},-14 L${hx + 7},-28 M${hx + 7},-20 L${hx + 2},-24 M${hx - 8},2 L${hx - 4},-2 L${hx},2 L${hx + 4},-2 L${hx + 8},2`, runeC, 1.6);
    g.globalAlpha = 1;
  } else {
    shape(`M${hx - 14},-6 L${hx + 14},-6 L${hx + 16},-16 Q${hx + 26},-42 ${hx + 6},-56 Q${hx + 2},-38 ${hx - 10},-28 Q${hx - 16},-16 ${hx - 14},-6 Z`, C.steel, OUT, 2.4);
    shape(`M${hx - 14},6 L${hx + 14},6 L${hx + 16},16 Q${hx + 26},42 ${hx + 6},56 Q${hx + 2},38 ${hx - 10},28 Q${hx - 16},16 ${hx - 14},6 Z`, C.steel, OUT, 2.4); // lưỡi đôi
    for (const s of [-1, 1]) shape(`M${hx + 6},${56 * s} Q${hx + 26},${42 * s} ${hx + 16},${16 * s} L${hx + 11},${17 * s} Q${hx + 19},${38 * s} ${hx + 4},${51 * s} Z`, C.gold, null);
    shape(`M${hx - 15},-7 L${hx + 15},-7 L${hx + 15},7 L${hx - 15},7 Z`, C.armM, OUT, 2); stroke(`M${hx - 15},0 L${hx + 15},0`, C.gold, 2);
    shape(`M${L},-4 L${L + 16},0 L${L},4 Z`, C.gold, OUT, 1.6); // mũi giáo Gungnir
    // khe sét tách đôi giữa hai lưỡi
    g.globalAlpha = .9; for (const s of [-1, 1]) stroke(`M${hx + 2},${10 * s} L${hx + 8},${20 * s} L${hx + 3},${30 * s} L${hx + 10},${42 * s}`, C.volt, 2); g.globalAlpha = 1;
    g.globalAlpha = clamp(.6 + oc * .14 + hot * .3, 0, 1); stroke(`M${hx - 6},-14 L${hx - 6},-30 L${hx - 1},-24 M${hx - 6},14 L${hx - 6},30 L${hx - 1},24`, C.runeL, 1.6); g.globalAlpha = 1;
  }
}
function shoe(x, y, rot) { at(x, y, rot, () => { shape('M-9,-6 Q-10,2 -7,4 L19,4 Q24,2 22,-2 Q16,-8 4,-8 Z', C.shoe, OUT, 2); shape('M-9,2 L22,2 L22,5 L-8,5 Z', C.sole, null); stroke('M4,-6 L12,-6', C.shoeD, 1.4); }); }
function bit(n) { const q = NP[n]; g.drawImage(IMG, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); }
// khớp nối liền: lót ống vải / da dưới các mảnh tay, gập mạnh cũng không hở (cùng cách với Duy Khương)
function bridge(x0, y0, x1, y1, r, c) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (const [rr, cc] of [[r + 1, '#1a1024'], [r, c]]) for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, rr, cc);
}
function footDepth(p) { const a = dir(p.tL, 30), b = dir(p.kL, 35), c = dir(p.tR, 38), d = dir(p.kR, 37); return Math.max(a[1] + b[1], c[1] + d[1] + 1); }
// khung ghép mảnh giống hệt Duy Khương: mảnh lấy từ atlas của Khương (build_parts.py), cùng độ dài xương, cùng góc gốc của từng mảnh
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất
  const F = form === 2 ? 2 : p.armor ? 2 : 1, hip = p.air ? -88 : -(footDepth(p) + 20), skin = '#f0b48a', cloth = F === 2 ? '#25252f' : '#f2c22e';
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate((p.rot || 0) * R);
  const leg = (hx, t, k, f, th, sh, lt, lk, bt, bk) => {
    const K = dir(t, lt), A = dir(k, lk);
    at(hx + K[0] + A[0], 2 + K[1] + A[1], f, () => bit('foot' + F));
    at(hx + K[0], 2 + K[1], bk - k, () => bit(sh + F));
    at(hx, 2, bt - t, () => bit(th + F));
  };
  leg(13, p.tR, p.kR, p.fR, 'thighR', 'shinR', 38, 37, 43, 31);
  leg(-13, p.tL, p.kL, p.fL, 'thighL', 'shinL', 30, 35, -42, 8);
  g.rotate(p.torso * R);
  const arm = (sx, sy, a, f, sl, l, ba, front) => {
    const E = dir(a, l), Wv = dir(f, 22), ex = sx + E[0], ey = sy + E[1];
    bridge(sx, sy, ex, ey, 6, cloth); bridge(ex, ey, ex + Wv[0], ey + Wv[1], 4, F === 2 ? '#25252f' : skin);
    at(ex, ey, -34 - f, () => bit('fore' + F)); at(sx, sy, ba - a, () => bit(sl + F));
    if (front) { const H2 = dir(f, 23), hx = ex + H2[0], hy = ey + H2[1], pt = g.getTransform().transformPoint(new DOMPoint(hx, hy)); p.hand = [pt.x - SX, pt.y - SY];
      if (!p.noAxe) { g.save(); g.translate(hx, hy); const [ax_, ay_] = dir(p.axA, 1); g.rotate(Math.atan2(ay_, ax_)); const k = F === 2 ? 1.75 : 1.65; g.scale(k, -k); axeDraw(F, p.oc || 0, p.hot || 0); g.restore(); disc(hx, hy, 6, '#1a1024'); disc(hx, hy, 5, F === 2 ? '#3c3d4c' : skin); } }
  };
  if (p.aB <= 10) arm(-23, -47, p.aB, p.fB, 'sleeveB', 26, -28, false); // tay sau buông thì nằm sau thân
  bit('torso' + F); at(1, -62, p.head, () => { g.scale(HS, HS); g.translate(HX, HY); g.scale(HK, HK); headDraw(p, F); }); // đầu vẽ tay: tóc side-part vuốt bồng, kính gọng trên
  if (p.aB > 10) arm(-23, -47, p.aB, p.fB, 'sleeveB', 26, -28, false); // tay sau gập ra trước thì vẽ đè lên thân để luôn thấy đủ hai tay
  arm(23, -47, p.aF, p.fF, 'sleeveF', 28, 27, true);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách ---------- */
const PAL = (Object.values(C).map(h => h.slice(1)).join(' ') + ' 14121c 1a1024 ffffff 000000 f0b48a ' + NP_COLORS).split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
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
const [spr, sctx] = mk(600, 420), [spr2, sctx2] = mk(600, 420), SX = 300, SY = 370;
const SPRK = .63, HS = 1.05, HX = -3, HY = 9, HK = .92; // cùng Duy Khương: vẽ đủ cỡ (cao ~190 px, đầu 54×50) rồi thu về sân
function pixelBody(pose, form, tint, full) { // trả về khung pixel của một tư thế, gốc chân ở (SX, SY), mặt quay phải
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 600, 420);
  sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore();
  if (!(window.STYLE && STYLE.fast)) snap(spr, sctx, 0, 0, 600, 420);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 600, 420); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; if (full) return spr;
  sctx2.setTransform(1, 0, 0, 1, 0, 0); sctx2.clearRect(0, 0, 600, 420); sctx2.imageSmoothingEnabled = true; sctx2.imageSmoothingQuality = 'high';
  sctx2.translate(SX, SY); sctx2.scale(SPRK, SPRK); sctx2.drawImage(spr, -SX, -SY); sctx2.setTransform(1, 0, 0, 1, 0, 0); return spr2;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel lên sân
  const s = pixelBody(pose, form, tint, true), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}
function chip(text, x, y, s, bg, fg = '#ffffff', al = 1) { // nhãn chữ có nền
  g.globalAlpha = al; g.font = `900 ${s}px "Segoe UI",sans-serif`; const w = g.measureText(text).width + s * .7;
  g.fillStyle = OUT; g.fillRect(x - w / 2 - 2, y - s * .9 - 2, w + 4, s * 1.25 + 4); g.fillStyle = bg; g.fillRect(x - w / 2, y - s * .9, w, s * 1.25);
  g.textAlign = 'center'; g.fillStyle = fg; g.fillText(text, x, y); g.textAlign = 'left'; g.globalAlpha = 1;
}
