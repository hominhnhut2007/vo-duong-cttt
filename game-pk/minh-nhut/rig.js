// Model của Minh Nhựt: vẽ bằng hình khối rồi chốt về bảng màu cố định, ra pixel art cùng kiểu với hai nhân vật kia.
const IMG = new Image();
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const NP = {"head1":[2,2,90,99,43,73],"torso1":[96,2,57,74,25,69],"sleeve1":[157,2,22,36,17,8],"fore1":[183,2,28,34,19,7],"foot1":[215,2,41,26,11,4],"head2":[2,105,90,99,43,73],"torso2":[96,105,57,74,25,69],"sleeve2":[157,105,22,36,17,8],"fore2":[183,105,28,34,19,7],"foot2":[215,105,41,26,11,4],"thighL":[260,105,47,40,34,9],"thighR":[2,208,49,41,12,9],"shinL":[55,208,24,39,10,7],"shinR":[83,208,35,44,10,7],"thighL2":[122,208,47,40,34,9],"thighR2":[173,208,49,41,12,9],"shinL2":[226,208,24,39,10,7],"shinR2":[254,208,35,44,10,7]};
const NP_COLORS = "000000 000005 010302 050304 070807 0d0809 0d0c12 0d0e14 100e0d 15121f 151717 161614 171212 171315 171821 171a19 191919 19191a 191c1a 1a1024 1a1919 1a191a 1a191c 1a1a1a 1a1a1c 1a1c1a 1a1c1c 1a1d1c 1b1b1a 1c151a 1c191a 1c1a1c 1c202e 1d1315 1d1515 1d191f 1d1a17 1d1a1a 1d1a1d 1d1a1f 1d1d1d 1d1d1f 1d1f1f 1e1f1d 1f1517 1f1a17 1f1a19 1f1a1a 1f1c1a 1f1c1c 1f1c1d 1f1c1f 1f1d1a 1f1d1d 1f1d20 1f1f1a 1f1f1d 1f1f1f 1f1f20 1f201d 201122 201a1f 201c19 201c1f 201d1f 201d20 201f1a 201f1c 201f1f 201f20 201f22 202020 211c1c 211d22 211f1a 211f20 211f22 212020 221c20 221d1a 221f1c 221f1f 221f20 221f22 222021 222022 222124 232532 232637 24131a 241a19 241f21 241f22 241f24 242122 242124 242221 242422 251f1c 252026 252224 252527 262424 27201a 272125 272129 272226 272527 272529 28131f 282529 282627 292429 292627 292728 29272a 29292b 292f42 2a2229 2a2427 2a2529 2a2629 2b2529 2b252a 2b252b 2b252c 2b2627 2b2628 2b2629 2b262a 2b262b 2b2829 2c2429 2c2729 2c272b 2d2429 2d242b 2d2527 2d2528 2d252a 2d252c 2d262a 2d262b 2d282a 2d282c 2e313e 2f252a 2f252b 2f252c 2f252d 2f2626 2f2629 2f262a 2f262b 2f272a 2f272b 2f272c 2f2a2c 30242a 302524 302528 30252a 30252b 30262a 30262c 30272c 30282d 303449 31252b 31252c 312629 312a2c 312b27 31344a 32252c 32252d 32262a 32292c 34262c 34292f 342b2f 342d31 343435 35262b 35272b 372626 372a31 372b30 372f2e 38262e 38322e 38373a 383f58 3a2f32 3a2f34 3c2f34 3c3334 3c3435 3e2a30 3e2e34 3e3028 3e3132 3e3c3f 3f3138 40455f 412424 412f37 413a41 433a3e 433a3f 443228 443435 44343a 444857 45353a 454a63 473237 474548 483438 48383c 493538 493e3e 493e3f 4a373c 4a5373 4b343a 4b373c 4b3a3c 4b3c3c 4b3c3f 4c3e3e 4d373c 4e343c 4e373c 4e383e 4e3f45 4e463b 502c28 503137 50373a 50373e 503c3e 51383c 52373c 53383c 535979 553e35 564845 5a2f34 5b5f72 5c2f30 5c3f3c 60372b 613a31 625863 62757c 636777 636c7b 646279 646f96 65372e 653832 67686f 685545 68697f 69453a 6a697d 6a6f88 6a7192 6b6a7e 6c5241 6d453e 70453c 747990 76483e 773f30 774532 774e3e 775744 78797d 7a848f 7b4d3a 7b7f94 7c4b43 7c4c3f 7d4d44 7e4849 7e493e 7e4a3c 7e4d38 7e8084 7f828f 804c37 808696 81849a 818598 819394 828397 828493 834c3f 83849a 838589 83889c 8388a0 838d9d 83969f 844a3e 845644 84859b 848c9f 848e9e 848fa0 855141 85969f 86483a 874b3f 878a9e 885a44 898a9e 8c5141 8c5745 8c5c43 8c8e92 8c92a4 8d4a2b 8d8e99 8e5a48 8f5137 8f909a 8f94ab 91583f 919397 93523c 936754 945841 946049 9495aa 955344 9597a8 9599a7 9694aa 97999d 985d48 995744 995b44 995e45 99979d 99b2b7 9b5949 9b6b50 9c5d3f 9c5f48 9c9eb0 9d6544 9e6654 9e7257 9e785c 9fa2ac a06a4b a15f44 a1614b a1694b a1a2ab a1a8b1 a2674c a27556 a2aead a36047 a3a4a8 a3a7ad a4604c a46648 a46a50 a47253 a4a5a9 a4a8ae a5694e a67050 a6a2a3 a6a5ab a76b50 a77157 a7a6ab a8604e a86e50 a86f52 a8a7ac a8a9b6 a96e50 a9a8ad a9aeb6 aa634f aa6c4f aa6f56 aa704c aa704f aaacbe ab6950 ab6a50 ab6c4d ab6c4f ab6e4e ab6f51 ab7a5e ac704f ac724e ac7251 acb6bf ad7252 ad7350 adbdc4 adc5c8 ae7250 ae7252 ae7451 af6945 af755b af7757 afb3b4 b07451 b07454 b07857 b17454 b17656 b17856 b1795a b1795c b17c5a b27351 b27553 b27859 b2785c b27955 b28b65 b36c46 b37c57 b47959 b4795c b47a57 b47c5b b47c5d b47d59 b48964 b4bac9 b57e5c b58157 b58967 b5b8bf b67c59 b67c5b b67e5c b6805b b68b67 b77a56 b77d57 b77d5a b78269 b87b59 b87e5b b87e5c b88265 b8835e b88665 b88968 b98262 b9835e b98361 b9a9a3 b9bac0 b9bfc4 ba805c ba8260 ba835f ba845d ba845e ba855e ba8560 ba8a63 bb805c bb815e bb8360 bb845c bb8460 bb8561 bb875f bb8863 bb8867 bb8a60 bc8460 bc8761 bc8762 bc8764 bc8863 bc8963 bc8965 bc8e6c bcbec2 bd8662 bd8760 bd8761 bd8765 bd8863 bd8864 bd8961 bd8965 bd8a65 bd8a69 bd8b66 bd8c66 bdbbc3 bdbfc3 be8763 be8863 be8b66 be8b68 be8b6b be8c65 be8d66 bec2c5 bf8466 bf8661 bf8765 bf8865 bf8963 bf8965 bf8a63 bf8a65 bf8c69 bf8e6a bf8e6c c08865 c08a66 c08c63 c08f6b c18e6b c1946e c2926c c2926e c38e69 c3946e c39979 c3c6d6 c4906a c4916a c59470 c7c8cd c7cdcf d18859 d48f5e d58c5e d5d9e3 eef0f5 f4f4f7 ffffff";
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
function arc(x, y, r0, r1, a0, a1, c, k = 1) { // vệt chém hình lưỡi liềm
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = (a0 + (a1 - a0) * i / 24) * R; g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }
  for (let i = 24; i >= 0; i--) { const u = i / 24, a = (a0 + (a1 - a0) * u) * R, r = r1 - (r1 - r0) * Math.sin(Math.PI * u) * k; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.fill();
}
// cổng dịch chuyển: khe elip gọn, viền trắng tím
function gate(x, y, rx, ry, t, col = '#8f7ad0', k = 1) {
  if (k <= .05) return; rx *= k; ry *= k;
  const oval = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.5, a), Math.max(.5, b), 0, 0, 6.284); g.fill(); };
  oval(rx + 3, ry + 3, col); oval(rx, ry, '#f2eeff'); oval(rx - 2.5, ry - 2.5, '#0d0a1c');
  for (let i = 0; i < 10; i++) { const a = i * .63 + t / 9, q = 1 - (i / 10 + t / 40) % 1; line(x + Math.cos(a) * rx * q * .8, y + Math.sin(a) * ry * q * .8, x + Math.cos(a + .5) * rx * q * .65, y + Math.sin(a + .5) * ry * q * .65, 1.4, col); }
}
// sợi xích: các mắt xích xen kẽ mặt trước, mặt cạnh
function chain(x0, y0, x1, y1, { sag = 0, size = 1, tip = null, glow = false } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag, at_ = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1];
  if (glow) { g.strokeStyle = 'rgba(255,190,40,.35)'; g.lineWidth = 12 * size; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke(); }
  const n = Math.max(2, Math.ceil((L + Math.abs(sag)) / (6.4 * size)));
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at_(i / n), [bx, by] = at_((i + 1) / n), a = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate((ax + bx) / 2, (ay + by) / 2); g.rotate(a); g.lineCap = 'round';
    for (const [w, c] of [[4.2, '#14121c'], [2, i % 2 ? '#aeb6c6' : '#eef1f7']]) { g.strokeStyle = c; g.lineWidth = w * size; g.beginPath(); if (i % 2) { g.moveTo(-4 * size, 0); g.lineTo(4 * size, 0); } else g.ellipse(0, 0, 4.6 * size, 2.8 * size, 0, 0, 6.284); g.stroke(); }
    g.restore();
  }
  if (tip) { const [px, py] = at_(.96); chainTip(x1, y1, Math.atan2(y1 - py, x1 - px), tip, size); }
}
function chainTip(x, y, a, kind, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
  const shape = (P, c) => { g.beginPath(); P.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.strokeStyle = '#14121c'; g.lineWidth = 3; g.stroke(); g.fillStyle = c; g.fill(); };
  if (kind === 'blade') { shape([[-4, -7], [22, 0], [-4, 7], [2, 0]], '#dfe5ef'); shape([[2, 0], [22, 0], [-4, 7]], '#8f99ad'); }
  else if (kind === 'ball') { for (let i = 0; i < 10; i++) { const b = i * .628; shape([[Math.cos(b - .22) * 19 + 16, Math.sin(b - .22) * 19], [Math.cos(b) * 34 + 16, Math.sin(b) * 34], [Math.cos(b + .22) * 19 + 16, Math.sin(b + .22) * 19]], '#c5ccda'); } disc(16, 0, 22, '#14121c'); disc(16, 0, 20, '#5a6274'); disc(10, -7, 8, '#aab3c6'); }
  else { g.strokeStyle = '#14121c'; g.lineWidth = 6; g.beginPath(); g.arc(6, 0, 7, -2.4, 2.4); g.stroke(); g.strokeStyle = '#e6eaf2'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}

/* ---------- khung xương: 0 độ = chỉ thẳng xuống, dương = về phía trước mặt ---------- */
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const IDLE = { x: 0, y: 0, rot: 0, torso: 5, head: -3, aB: 30, fB: 132, aF: 46, fF: 142, tL: -38, kL: 6, tR: 40, kR: 24, fL: 0, fR: 0, flip: 1, al: 1, tail: 0 };
const AGILE = { ...IDLE, torso: 9, head: -7, aB: -34, fB: 30, aF: 30, fF: 118, tL: -34, kL: -10, tR: 40, kR: 6 };
const OUT = '#15121f';

function shape(d, fill, stroke = OUT, w = 2.2) { const p = new Path2D(d); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(p); } if (fill) { g.fillStyle = fill; g.fill(p); } }
/* ---------- sprite pixel: tô theo tâm điểm ảnh nên không nhòe, cùng cách với atlas của hai nhân vật kia ---------- */
function pix(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d', { willReadFrequently: true });
  const dot = (x, y, col) => { x2.fillStyle = col; x2.fillRect(x, y, 1, 1); };
  const fill = (test, col) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (test(x + .5, y + .5)) dot(x, y, col); };
  const api = {
    c,
    poly(P, col) { fill((x, y) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) q = !q; } return q; }, col); },
    ell(cx, cy, rx, ry, col) { fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, col); },
    rect(x, y, rw, rh, col) { x2.fillStyle = col; x2.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh)); },
    line(P, lw, col) { for (let k = 0; k < P.length - 1; k++) { const [a, b] = P[k], [e, f] = P[k + 1], n = (Math.max(Math.abs(e - a), Math.abs(f - b)) * 2 | 0) + 1; for (let i = 0; i <= n; i++) api.ell(a + (e - a) * i / n, b + (f - b) * i / n, Math.max(.6, lw / 2), Math.max(.6, lw / 2), col); } },
    edge() { // viền tối 1px quanh hình
      const d = x2.getImageData(0, 0, w, h).data, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 127;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!solid(x, y) && (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1))) dot(x, y, OUT);
      return api;
    }
  };
  return api;
}
function phone(x, y, a) { // điện thoại điều khiển vệ tinh
  g.save(); g.translate(x, y); g.rotate(a * .25 - .35); shape('M-4,-11 L8,-11 L8,9 L-4,9 Z', '#0d0c12', OUT, 2.4); shape('M-2,-9 L6,-9 L6,6 L-2,6 Z', '#6fd8ff', null); shape('M-1,-7 L3,-7 L3,-5 L-1,-5 Z', '#ffffff', null); g.restore();
}
function bit(n, rot = 0, fx = 1) { const p = NP[n]; g.save(); g.rotate(rot * R); g.scale(fx, 1); g.drawImage(IMG, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]); g.restore(); }
function at(x, y, rot, f) { g.save(); g.translate(x, y); g.rotate(rot * R); f(); g.restore(); }
// khớp nối liền: lót ống vải và ống da dưới các mảnh tay, gập mạnh cũng không hở (cùng cách với Duy Khương)
function bridge(x0, y0, x1, y1, r, c) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (const [rr, cc] of [[r + 1, '#1a1024'], [r, c]]) for (let i = 0; i <= n; i++) disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, rr, cc);
}
function footDepth(p) { const a = dir(p.tL, 30), b = dir(p.kL, 35), c = dir(p.tR, 38), d = dir(p.kR, 37); return Math.max(a[1] + b[1], c[1] + d[1] + 1) + tiltSink(p, [-13, a, b], [13, c, d]); }
// thân nghiêng nhẹ khi vẫn đứng trên đất: bàn chân phía thấp hơn quyết định độ cao hông, không lún sàn
function tiltSink(p, ...L) { const n = p.rot || 0; if (!n || p.air || Math.abs(n) > 45) return 0; const s = Math.sin(n * R), c = Math.cos(n * R), y0 = Math.max(...L.map(([, u, v]) => u[1] + v[1])); return Math.max(0, Math.max(...L.map(([h, u, v]) => (h + u[0] + v[0]) * s + (u[1] + v[1] + 20) * c)) - 20 - y0) + (Math.abs(s) * 34); }
// HAND (khai báo ở power.js): cổ tay trước trong toạ độ lớp nháp, để xích buông từ đúng nắm tay
function drawBody(p, form) { // gốc toạ độ: điểm chạm đất. Cùng khung ghép mảnh với Duy Khương (draw1)
  p = { ...p }; for (const [a, f] of [['aF', 'fF'], ['aB', 'fB']]) if (p[f] < p[a]) p[a] = p[f] = (p[a] + p[f]) / 2; // khuỷu không gập ngược: duỗi thẳng theo đúng hướng bàn tay đang chỉ
  const hip = p.air ? -88 : -(footDepth(p) + 20), C = form === 1 ? '#343746' : '#2a2c3a';
  g.save(); g.translate(Math.round(p.x), Math.round(p.y + hip)); g.rotate(p.rot * R);
  const leg = (hx, t, k, f, th, sh, lt, lk, bt, bk, flip) => {
    const K = dir(t, lt), A = dir(k, lk);
    at(hx + K[0] + A[0], 2 + K[1] + A[1], f, () => { if (flip) g.scale(-1, 1); bit('foot' + form); }); // chân sau: mũi dép quay ngược ra sau như Duy Khương
    at(hx + K[0], 2 + K[1], 0, () => bit(sh + (form === 2 ? '2' : ''), bk - k));
    at(hx, 2, 0, () => bit(th + (form === 2 ? '2' : ''), bt - t));
  };
  leg(13, p.tR, p.kR, p.fR, 'thighR', 'shinR', 38, 37, 43, 31);
  leg(-13, p.tL, p.kL, p.fL, 'thighL', 'shinL', 30, 35, -42, 8, p.flip);
  g.rotate(p.torso * R);
  const arm = (sx, sy, a, f, l, front) => {
    const E = dir(a, l), W_ = dir(f, 22), ex = sx + E[0], ey = sy + E[1], skin = front ? '#d2905f' : '#b06f47';
    bridge(sx, sy, ex, ey, 6, C); bridge(ex, ey, ex + W_[0], ey + W_[1], 4, skin);
    at(ex, ey, 0, () => bit('fore' + form, -34 - f)); at(sx, sy, 0, () => bit('sleeve' + form, -28 - a));
    if (front) { const H2 = dir(f, 24), q = g.getTransform().transformPoint(new DOMPoint(ex + H2[0], ey + H2[1])); HAND = { x: q.x, y: q.y }; if (form === 2) phone(ex + H2[0] * .9, ey + H2[1] * .9, Math.atan2(H2[1], H2[0])); }
  };
  if (p.aB <= 10) arm(-23, -47, p.aB, p.fB, 26, false); // tay sau xuôi ra sau thì nằm sau thân, gập ra trước thì vẽ đè lên thân để còn thấy
  bit('torso' + form);
  if (p.aB > 10) arm(-23, -47, p.aB, p.fB, 26, false); // tay sau đè lên thân nhưng nằm dưới đầu, không che mặt
  g.save(); g.translate(1, -68); g.rotate(p.head * R); g.scale(HS, HS); bit('head' + form);
  { const m = g.getTransform(); EYES = EYE_PTS.map(([x, y]) => { const q = m.transformPoint(new DOMPoint(x, y)); return { x: q.x, y: q.y }; }); } g.restore();
  arm(23, -47, p.aF, p.fF, 28, true);
  g.restore();
}

/* ---------- chốt về bảng màu: mỗi điểm ảnh chỉ nhận một màu trong danh sách, không nhòe viền ---------- */
const PAL = ('15121f 22e6ff 1a1a23 2a2b37 393b49 4b4e5d 63677a cfc6b0 575d73 3d4256 7a8097 14141c 6fd8ff bfefff 22407a 4f7fd6 2b4a9a 8c92a4 d8dbe6 212129 17171e 30303a 222c47 161d31 3a4a70 40424f eef0f5 4a4e5d 5a5f6f 383c4a 484d5c c3c6d6 e8c876 c9a45a 9a2f3c 101118 c9ccd6 f4eee6 1f2029 2b2d38 393c49 d8dbe6 eef0f5 0d0c12 cf9466 a86f48 8c5838 8a3f38 fdf8f2 ffffff 120a08 4a2b1c 2f7d86 ffb01f fff1b0 ' +
  '17161d 1d1c25 4b4d63 d99a1e f0b52c ffdf7a a8690f e8eaf0 b9bfcb 23242b 1f8a86 145e62 f2c53d f4f4f7 8a5a2c ffd94a b0785a ff6a3d ' +
  '3d3f4d 2a2b36 b88a20 2f313b 1d1e26 5a5d6b 3b2b52 8b8e9e 3a3c46 7f8698 0c0c10 17181d dfe4ee aeb6c6 8f99ad ' +
  'd9a174 c58a5e 9f6844 0b0b10 2a2c37 444759 3b3438 3c404b 5a5d6b 2fd0ff 2b4a9a 4f7fd6 9fd0ff fff27a f2b51d 7a6a58 a8957c 5a4c40 c9b89c 6fae5c d8452f 8f2318 ff9a3d ffc75a 5c1a2c' + ' ' + NP_COLORS).split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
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
const [spr, sctx] = mk(560, 380), SX = 280, SY = 330;
const SPRK = .63, HS = .529; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px (cùng số với Duy Khương)
function blit(px, py, k = SPRK, dy = 0) { STYLE.blit(g, off, px, py, k, dy); } // chốt pixel chung: shared/style.js
let EYES = null; // hai mắt của đầu chép từ ảnh, tính theo toạ độ lớp nháp của lần vẽ gần nhất
const EYE_PTS = [[21, -11.4], [5, -14.4]]; // tâm mắt trước và mắt sau, tính từ điểm neo cổ của phần đầu (toạ độ phần đầu, chưa thu nhỏ)
let EYE_MID = null;
function eyeMid() { // điểm giữa hai mắt khi đứng dáng EYE_POSE, tính từ chân: [x, y] ở cỡ đầy đủ
  if (!EYE_MID) { pixelBody(EYE_POSE, 2); const [a, b] = EYES; EYE_MID = { x: (a.x + b.x) / 2 - SX, y: (a.y + b.y) / 2 - SY, w: Math.hypot(a.x - b.x, a.y - b.y) }; }
  return EYE_MID;
}
function pixelBody(pose, form, tint) { // bản đầy đủ cho cảnh cận mặt: gốc chân ở (SX, SY), mặt quay phải
  const keep = g; g = sctx; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.imageSmoothingEnabled = false; sctx.clearRect(0, 0, 560, 380);
  sctx.save(); sctx.translate(SX, SY); drawBody(pose, form); sctx.restore();
  snap(spr, sctx, 0, 0, 560, 380);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, 560, 380); sctx.globalCompositeOperation = 'source-over'; }
  g = keep; return spr;
}
function stamp(pose, form, x, y, face, k = 1, tint) { // dán khung pixel lên sân
  const s = pixelBody(pose, form, tint), sm = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); g.drawImage(s, -SX, -SY); g.restore(); g.imageSmoothingEnabled = sm;
}

/* ---------- đầu lâu pháo (thiết kế riêng): mặt nạ máy, hai lưỡi ăng-ten, mắt khe xanh, há hàm để bắn ---------- */
const skullImg = {};
function skullSprite(open) { // 48×58, quay mặt xuống dưới
  if (skullImg[open]) return skullImg[open];
  const a = pix(48, 58), W0 = '#ffffff', W1 = '#f4f4f7', G1 = '#d8dbe6', G2 = '#8c92a4', D = '#0d0c12', C = '#22e6ff', C2 = '#bfefff', j = open ? 10 : 0;
  // hai lưỡi ăng-ten vuốt ra sau, đầu phát sáng
  a.poly([[12, 14], [2, 1], [7, 0], [19, 9]], G1); a.poly([[2, 1], [7, 0], [8, 4], [5, 5]], C);
  a.poly([[36, 14], [46, 1], [41, 0], [29, 9]], G1); a.poly([[46, 1], [41, 0], [40, 4], [43, 5]], C);
  // tấm má góc cạnh
  a.poly([[10, 16], [1, 24], [5, 26], [2, 33], [12, 30]], G2); a.poly([[38, 16], [47, 24], [43, 26], [46, 33], [36, 30]], G2);
  // hàm dưới rời, hạ xuống khi há
  a.poly([[11, 34 + j], [15, 46 + j], [21, 50 + j], [27, 50 + j], [33, 46 + j], [37, 34 + j], [31, 40 + j], [17, 40 + j]], G1);
  a.poly([[17, 46 + j], [21, 50 + j], [27, 50 + j], [31, 46 + j]], G2);
  for (const x of [15, 31]) a.poly([[x, 40 + j], [x + 3, 40 + j], [x + 1, 33 + j]], W0);
  if (open) { a.poly([[13, 34], [35, 34], [31, 46], [17, 46]], D); a.ell(24, 42, 7, 6, '#2b4a9a'); a.ell(24, 42, 5, 4.4, C); a.ell(24, 42, 2.4, 2, W0); }
  // hộp sọ lục giác
  a.poly([[17, 6], [31, 6], [39, 13], [40, 27], [34, 34], [31, 39], [17, 39], [14, 34], [8, 27], [9, 13]], W1);
  a.poly([[8, 27], [14, 34], [17, 39], [21, 39], [17, 31], [13, 25], [12, 14], [9, 13]], G1);
  a.poly([[18, 8], [30, 8], [35, 12], [24, 14], [13, 12]], W0);
  // cảm biến trán hình thoi và đường ráp
  a.poly([[24, 9], [28, 14], [24, 19], [20, 14]], D); a.poly([[24, 11], [26, 14], [24, 17], [22, 14]], C);
  a.line([[24, 20], [24, 25]], 1.4, G2); a.line([[13, 30], [18, 33]], 1.2, G2); a.line([[35, 30], [30, 33]], 1.2, G2);
  // mắt khe xếch
  for (const [P, Q] of [[[[11, 19], [21, 24], [19, 29], [12, 26]], [[14, 22], [19, 25], [18, 27], [14, 25]]], [[[37, 19], [27, 24], [29, 29], [36, 26]], [[34, 22], [29, 25], [30, 27], [34, 25]]]]) { a.poly(P, D); a.poly(Q, C); }
  a.rect(15, 23, 2, 2, C2); a.rect(32, 23, 2, 2, C2);
  // khe thoát nhiệt và răng trên
  a.poly([[21, 29], [27, 29], [25, 33], [23, 33]], D);
  for (let x = 17; x < 31; x += 4) a.poly([[x, 38], [x + 3, 38], [x + 1, 43]], W0);
  return (skullImg[open] = a.edge().c);
}
function sat(x, y, k = 1, al = 1, tilt = 0, open = false) {
  const s = skullSprite(open ? 1 : 0), sm = g.imageSmoothingEnabled, q = k * .9;
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = al; g.translate(Math.round(x), Math.round(y)); g.rotate(tilt); g.scale(q, q);
  if (open) disc(0, 16, 16, 'rgba(34,230,255,.28)');
  g.drawImage(s, -24, -27); g.restore(); g.imageSmoothingEnabled = sm;
}
function laser(x0, y0, x1, y1, w) { for (const [k, c] of [[1, 'rgba(47,120,220,.55)'], [.62, '#6fd8ff'], [.26, '#ffffff']]) line(x0, y0, x1, y1, Math.max(1, w * k), c); }
function reticle(x, y, r, t) { ring(x, y, r, 2, '#6fd8ff'); ring(x, y, r * .45, 1, '#ffffff'); for (let i = 0; i < 4; i++) { const q = i * 1.5708 + t / 9; line(x + Math.cos(q) * r * .7, y + Math.sin(q) * r * .7, x + Math.cos(q) * r * 1.4, y + Math.sin(q) * r * 1.4, 2, '#6fd8ff'); } }
// một vệ tinh bay từ sau lưng tới vị trí, ngắm, bắn, rồi rút đi
function gunsat(a, px, py, aimFn, { delay = 0, charge = 10, fire: hold = 8, width = 14, onFire, k = 1 } = {}) {
  const sx = a.x - 30 * a.face, sy = GY - 170; let tx = 0, ty = 0;
  add(delay + charge + hold + 10, t => { const q = t - delay; if (q < 0) return; const u = ease(clamp(q / 7, 0, 1)), x = lerp(sx, px, u), y = lerp(sy, py, u) - Math.sin(u * Math.PI) * 30, ang = Math.atan2(ty - py, tx - px);
      if (q < charge) { if (q > 3) { line(x, y, tx, ty, 1, 'rgba(111,216,255,.45)'); disc(x + Math.cos(ang) * 22 * k, y + Math.sin(ang) * 22 * k, 1 + (q / charge) * 6, '#bfefff'); } }
      else if (q < charge + hold) { const w = width * clamp((charge + hold - q) / hold + .25, 0, 1); laser(x + Math.cos(ang) * 16 * k, y + Math.sin(ang) * 16 * k, x + Math.cos(ang) * 900, y + Math.sin(ang) * 900, w); disc(x + Math.cos(ang) * 18, y + Math.sin(ang) * 18, w * .55, '#ffffff'); }
      sat(x, y, k * 1.15, clamp((delay + charge + hold + 10 - t) / 8, 0, 1), q > 3 ? ang - Math.PI / 2 : 0, q > charge * .5 && q < charge + hold + 2); },
    t => { const q = t - delay; if (q >= 0 && q <= Math.max(1, charge - 4)) [tx, ty] = aimFn(); if (q === charge) { thud(clamp(width / 40, .1, .8), true); const tg = foeOf(a), L = Math.hypot(tx - px, ty - py) || 1, off = Math.abs((tg.x - px) * (ty - py) - (GY - 60 - (tg.alt || 0) - py) * (tx - px)) / L; if (onFire && off < width / 2 + 55) onFire(tx, ty); } });
}
function orbit(a, front) { // bốn vệ tinh quay quanh người, nửa sau vẽ trước, nửa trước vẽ sau thân
  if (a.form === 1) { if (front && (a.pose.al ?? 1) > .5) dangle(a); return; }
  if (a.form !== 2 || (a.pose.al ?? 1) < .5 || ['down', 'lose'].includes(a.an)) return;
  for (let i = 0; i < 4; i++) { const q = T / 38 + i * 1.5708, s = Math.sin(q); if ((s > 0) !== front) continue; sat(a.x + a.pose.x * a.face + Math.cos(q) * 74, GY - a.alt - 112 + s * 22 + Math.sin(T / 14 + i) * 4, .72 + s * .1, 1, Math.cos(q) * .12); }
}
