// Lực va chạm và ultimate "nhét cả sân vào code".
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 };

function punch(k, t, x, y) { if (k * t >= cam.k * cam.t) cam = { k, t, max: t, x: clamp(x, 200, 600), y: clamp(y, 180, 340) }; }
function dust(x, y, n = 10, dirX = 0, size = 7) {
  const p = Array.from({ length: n }, () => [rnd(-1, 1) + dirX * 1.6, rnd(.2, 1), rnd(3, size)]);
  add(24, t => { for (const [vx, vy, r] of p) { const q = Math.round(r * (1 - t / 24) + 1); disc(x + vx * t * 3.4, y - vy * t * 1.5, q, '#8f8494'); disc(x + vx * t * 3.4 - 1, y - vy * t * 1.5 - 1, Math.max(1, q - 2), '#c9bfc9'); } });
}
function crack(x, big) {
  const L = Array.from({ length: big ? 11 : 7 }, (_, i) => { const s = i % 2 ? 1 : -1; let px = 0, py = 0; return Array.from({ length: 4 }, () => [px += s * rnd(8, big ? 34 : 20), py = clamp(py + rnd(-4, 9), 0, 30)]); });
  add(70, t => { g.globalAlpha = t > 45 ? (70 - t) / 25 : 1; for (const pts of L) { let q = [0, 0]; pts.forEach((n, i) => { line(x + q[0], GY + q[1], x + n[0], GY + n[1], 5 - i, '#120d14'); q = n; }); } g.globalAlpha = 1; }, null, 1);
}
function debris(x, y, n, c = '#57505c') {
  const p = Array.from({ length: n }, () => [rnd(-6, 6), rnd(5, 12), rnd(4, 9) | 0]);
  add(36, t => { for (const [vx, vy, s] of p) { const py = y - vy * t + .42 * t * t; if (py < GY + 8) box(x + vx * t, py, s, s, c); } });
}
function ring(x, y, r, w, c) {
  const n = Math.ceil(r * 1.6);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, Math.round(w), c); }
}
// chớp hình gai nhọn, to theo sát thương
function impactStar(x, y, r, dirX, col) {
  if (me.form === 2) return curseHit(x, y, r, dirX);
  const spikes = Array.from({ length: 11 }, (_, i) => [i / 11 * 6.283 + rnd(-.2, .2), rnd(.55, 1.35)]);
  add(13, t => {
    const k = ease(Math.min(1, (t + 2) / 4)), fade = t > 5 ? 1 - (t - 5) / 8 : 1;
    for (const [w, c, m] of [[11, '#1a1024', 1.12], [7, col, 1], [3, r < 66 ? col : '#ffffff', .72]]) for (const [a, len] of spikes) {
      const R1 = r * len * k * m * (Math.cos(a) * dirX > .4 ? 1.7 : 1), i0 = t > 4 ? R1 * (t - 4) / 9 : 0;
      line(x + Math.cos(a) * i0, y + Math.sin(a) * i0, x + Math.cos(a) * R1, y + Math.sin(a) * R1, Math.max(1, Math.round(w * fade)), c);
    }
    if (t < 5 && r >= 66) disc(x, y, Math.round(r * .2 * (1 - t / 6)), '#ffffff');
    ring(x, y, r * .6 + t * r * .14, Math.max(1, 6 - t / 2), r < 66 ? col : '#fff6e0');
  });
}
// gọi mỗi khi có đòn trúng
let QUIET = 0; // bật khi chiêu tự vẽ hiệu ứng trúng đòn riêng (Code Review)
function impact(v, a, dmg, kind, soft) {
  if (QUIET) { v.hurtT = 4; return QUIET; }
  const d = v.x >= a.x ? 1 : -1, y = GY - (v.alt || 0) - rnd(96, 128), big = !!kind || dmg >= 40;
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 8;
  if (soft) { impactStar(v.x - 14 * d, y, 18, d, a.form === 2 ? '#b98cff' : '#f0a37f'); return 0; }
  impactStar(v.x - 14 * d, y, clamp(22 + dmg * .55, 26, 92), d, a.form === 2 ? '#a566ff' : '#ffd45e');
  v.slide = kind ? d * clamp(3 + dmg * .09, 3, 11) : 0;
  dust(v.x, GY, big ? 12 : 5, d, big ? 9 : 6);
  punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y);
  shake = Math.max(shake, clamp(dmg / 6, 4, 22) | 0);
  if (dmg >= 80) { debris(v.x, GY - 6, 7); add(5, t => { g.fillStyle = `rgba(10,6,16,${.45 - t * .08})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, '#fff6e0'); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 60);
  return dmg < 16 ? 1 : dmg < 30 ? 3 : clamp(4 + dmg / 14, 4, 13) | 0; // đòn nhỏ chỉ khựng 1 khung, chiêu nhiều hit không bị giật cục
}
function stepPower() {
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// tàn ảnh khi ra đòn
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['dash', 'hit', 'launch', 'down', 'lose', 'win'].includes(a.an);
  if (attacking && a.ft < 9 && !stop) for (const [i, p] of [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(a.form === 2 ? 'rgb(150,92,240)' : 'rgb(120,215,255)', .2 + i * .18); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}

/* ---------- dùng chung cho các chiêu ---------- */
const foe = a => a === me ? dm : me;
function hitFrom(a, spec, tag, fx0) { // đòn xuất phát từ điểm fx0 (đạn, bản sao), quay mặt về phía địch
  const v = foe(a), kx = a.x, kf = a.face; a.x = fx0; a.face = v.x >= fx0 ? 1 : -1; hurt(a, spec, tag); a.x = kx; a.face = kf;
}
const SYN = { kw: '#ff7ab6', fn: '#a9dc76', str: '#ffd866', num: '#ab9df2', op: '#9fd0ff' };
function codeTok(x, y, s, col = SYN.op, k = 1) { // một mẩu code bay: nền editor tối, chữ tô màu cú pháp
  g.save(); g.font = `bold ${Math.round(12 * k)}px Consolas,monospace`; const w = Math.ceil(g.measureText(s).width) + Math.round(10 * k), h = Math.round(18 * k), X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  box(X, Y, w, h, '#0d1117', col); g.fillStyle = col; g.fillRect(X, Y + h - 2, w, 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, X + w / 2, Y + h / 2); g.restore();
}
function term(x, y, s, col = '#39ff9a', size = 11) { // khung lệnh kiểu terminal, (x, y) là giữa đáy
  g.save(); g.font = `bold ${size}px Consolas,monospace`; g.textBaseline = 'middle';
  const w = Math.ceil(g.measureText(s).width) + 14, h = size + 9, X = Math.round(clamp(x - w / 2, 4, W - w - 4)), Y = Math.round(y - h);
  box(X, Y, w, h, '#0d1117', col); g.fillStyle = col; g.fillText(s, X + 7, Y + h / 2 + 1); g.restore();
}
const KIT = {}; // KIT.xxx(a, e): gọi từ moves.js bằng { kit: 'xxx' }. Bộ chiêu kiếm dạng 1 nằm ở kiem.js

/* ---------- rồng pixel: dùng cho Song Long (W+U dạng 1) ---------- */
const DR = { N: 30, SP: 13, body: ['#3b6ff0', '#4f78ee', '#6676e8', '#7d74df', '#9372d4', '#a46fc8'], belly: '#dfe8ff', dark: '#160f3a', gold: '#ffd866' };
function trailPts(Hs, n, sp) { // đặt các khúc thân dọc đường đầu rồng đã bay qua, cách đều nhau
  const out = [Hs[0]]; let need = sp, i = 0, px = Hs[0][0], py = Hs[0][1];
  while (out.length < n && i < Hs.length - 1) { const [qx, qy] = Hs[i + 1], d = Math.hypot(qx - px, qy - py);
    if (d >= need) { const u = need / d; px += (qx - px) * u; py += (qy - py) * u; out.push([px, py]); need = sp; } else { need -= d; px = qx; py = qy; i++; } }
  while (out.length < n) out.push(out[out.length - 1]); return out;
}
function dragonHead(x, y, ang, open, col, al) { // vẽ trong toạ độ của đầu, mặt hướng +x
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(ang); if (Math.cos(ang) < 0) g.scale(1, -1); g.scale(1.5, 1.5);
  const C = col ? DR.body[0] : '#ffffff', D = col ? DR.dark : 'rgba(255,255,255,.4)';
  for (let i = 0; i < 5; i++) { const n = -2.2 - i * .28; line(-8, -6, -8 + Math.cos(n) * (26 - i * 2), -6 + Math.sin(n) * (26 - i * 2) * .8, 4, col ? (i % 2 ? '#7d74df' : '#a46fc8') : '#fff'); } // bờm
  line(-2, -12, -18, -30, 4, col ? DR.gold : '#fff'); line(6, -12, -4, -32, 4, col ? DR.gold : '#fff'); // sừng
  g.save(); g.translate(10, 2); g.rotate(open * .55); box(0, 0, 30, 8, col ? '#2f5bd6' : '#fff', D); if (col) { g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(6 + i * 6, -3, 3, 3); } g.restore(); // hàm dưới
  box(-14, -14, 30, 18, C, D); box(12, -10, 22, 12, C, D); // sọ, mõm
  if (col) { g.fillStyle = '#8fb1ff'; g.fillRect(-12, -12, 26, 3); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(16 + i * 5, 2, 3, 4);
    disc(2, -6, 5, DR.gold); disc(3, -6, 2, '#1a1024'); g.fillStyle = 'rgba(255,216,102,.35)'; g.fillRect(6, -8, 14, 3); disc(31, -7, 2, DR.dark);
    if (open > .5) { disc(30, 4, 5, 'rgba(214,228,253,.9)'); star4(34, 4, 9, '#ffffff'); } }
  g.restore();
}
function dragonBody(P, sk, col, al, t) {
  g.save(); g.globalAlpha = al; const n = P.length;
  if (col > .99) for (let i = 1; i < n; i += 2) disc(P[i][0], P[i][1], 24 - i * .5, 'rgba(155,114,203,.18)'); // hào quang
  for (let i = n - 1; i >= 1; i--) { const u = i / n; if (u > sk) continue; const [x, y] = P[i], [x0, y0] = P[i - 1], r = Math.max(6, 18 - i * .42), nx = -(y0 - y), ny = x0 - x, nl = Math.hypot(nx, ny) || 1;
    if (u > col) { ring(x, y, r, 2, '#ffffff'); continue; }
    disc(x, y, r + 2, DR.dark); disc(x, y, r, DR.body[Math.min(5, i / 5 | 0)]); disc(x - r * .25, y - r * .3, r * .5, 'rgba(255,255,255,.22)'); disc(x + nx / nl * r * .35, y + ny / nl * r * .35, r * .42, DR.belly);
    if (i % 2 === 0) { const sx = x - nx / nl * (r + 1), sy = y - ny / nl * (r + 1); line(sx, sy, sx - nx / nl * 9 - (x0 - x) * .3, sy - ny / nl * 9 - (y0 - y) * .3, 3, DR.gold); } // gai lưng
    if (i === 6 || i === 15) for (let k = -1; k <= 1; k++) { const lx = x + nx / nl * (r + 8), ly = y + ny / nl * (r + 8); line(x + nx / nl * r, y + ny / nl * r, lx + k * 4, ly + 4, 3, DR.dark); disc(lx + k * 4, ly + 4, 2, DR.gold); } // móng vuốt
  }
  if (col > .99 && sk >= 1) { const [x, y] = P[n - 1], [x0, y0] = P[n - 3]; const a0 = Math.atan2(y - y0, x - x0); for (const s0 of [-1, 1]) line(x, y, x + Math.cos(a0 + s0 * .6) * 22, y + Math.sin(a0 + s0 * .6) * 22, 5, s0 > 0 ? '#a46fc8' : '#7d74df'); star4(x, y, 6, '#ffffff'); } // vây đuôi
  g.restore();
}
/* W+U dạng 1: Gemini. Rồng xanh trồi từ dưới đất hất địch lên trời, rồng tím từ trên trời lao xuống đập địch cắm đất */
const DR2 = ['#7a6cf0', '#9b72cb', '#b06fcf', '#c66dc4', '#d86cb4', '#e46aa6'];
function wyrm(x, y, vx, vy, tailDx, tailDy) { // một con rồng: đầu và đường thân đã bay qua
  const Hs = []; for (let k = 0; k <= 200; k++) Hs.push([x + tailDx * k * 2.2, y + tailDy * k * 2.2]);
  return { x, y, vx, vy, Hs, fade: 1, on: 1, open: .3 };
}
function wyrmDraw(d, pal, t) {
  if (!d.on || d.fade <= 0) return; const keep = DR.body; DR.body = pal;
  g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 202); g.clip(); // phần dưới mặt đất bị che: rồng như chui ra / cắm xuống đất
  dragonBody(trailPts(d.Hs, DR.N, DR.SP), 1, 1, d.fade, t); dragonHead(d.x, d.y, Math.atan2(d.vy, d.vx), d.open, 1, d.fade);
  g.restore(); DR.body = keep;
}
/* ================= DẠNG 2 ================= */
/* Quỷ Thủ Trồi Đất. Đất nhô lên chạy về phía địch, bàn tay DEEKAY khổng lồ trồi lên tóm địch đập qua đập lại rồi quăng */
KIT.gcGrab = a => {
  const v = foe(a), f = a.face, bx = clamp(v.x, 60, W - 60), x0 = a.x + f * 80, LEN = 150, SW = [0, -1.3, 0, 1.3, 0, -1.3, 0, 1.45];
  let rise = 0, held = 0, out = 0, th = 0, step = 0, st = 0, fling = 0, bump = 0;
  const tip = () => [bx + Math.sin(th) * LEN * Math.min(1, rise), GY - Math.cos(th) * LEN * Math.min(1, rise)];
  add(110, t => {
    if (out && !fling) return;
    if (t < 12) { const x = lerp(x0, bx, t / 12); for (let i = 0; i < 3; i++) disc(x - f * i * 14, GY - 4 - Math.sin(t / 2 + i) * 3, 8 - i * 2, i % 2 ? '#8f8474' : '#b59ecf'); return; } // ụ đất chạy dưới mặt đất
    if (rise <= 0) return; const [tx, ty] = tip(), k = Math.min(1, rise);
    g.save(); g.translate(Math.round(bx), GY); g.scale(SPRK * 1.6, SPRK * 1.6); tentacle(0, 16, (tx - bx) / (SPRK * 1.6), (ty - GY) / (SPRK * 1.6), 1, th < 0 ? -1 : 1, held ? 0 : .8 * (1 - k * .5), 1, -Math.PI / 2 + th); g.restore();
    disc(bx, GY + 2, 22, '#2d203c'); for (let i = 0; i < 5; i++) disc(bx - 24 + i * 12, GY - 2, 6, i % 2 ? '#8f8474' : '#b59ecf'); // miệng hố
  }, t => {
    if (out) return;
    if (t === 12) { shake = 12; crack(bx, 1); dust(bx, GY, 14, 0, 10); debris(bx, GY - 6, 10, '#8f8474');
      if (Math.abs(v.x - bx) < 70 && v.alt < 90 && v.an !== 'down') { held = 1; hitFrom(a, [10, 900, 0], 0, bx - 30 * f); } }
    if (t < 12) return; rise = Math.min(1.2, rise + .2);
    if (!held) { if (t > 30) { out = 1; if (a.an === 'sj') { a.i = 2; a.ft = 1e9; } } return; }
    if (a.an !== 'sj' || over) { out = 1; return; } // bị ngắt thì tay buông
    if (t < 20) { const [tx, ty] = tip(); v.x = clamp(tx, 60, W - 60); v.alt = Math.max(0, GY - ty - 40); return; }
    st++; const from = SW[step], to = SW[Math.min(SW.length - 1, step + 1)], u = ease(Math.min(1, st / 6)); th = lerp(from, to, u);
    const [tx, ty] = tip(); v.x = clamp(tx, 60, W - 60); v.alt = Math.max(0, GY - ty - 40); if (v.an !== 'hit') v.play('hit');
    if (st >= 6) { st = 0; step++;
      if (Math.abs(to) > 1) { bump++; const last = step >= SW.length - 1; shake = last ? 22 : 12; crack(v.x, last ? 1 : 0); dust(v.x, GY, 12, 0, 9); debris(v.x, GY - 6, 8, '#8f8474');
        if (last) { fling = 1; out = 1; v.alt = 0; flash = 5; hitFrom(a, [48, 900, 16, 'launch'], 0, bx); impactStar(v.x, GY - 40, 70, f, '#9455db'); if (a.an === 'sj') { a.i = 2; a.ft = 1e9; } }
        else { hitFrom(a, [18, 900, 0], 0, bx); sparks(v.x, GY - 30, '#b47ff0', 10); } } }
  });
};
/* K+J: Deploy. Xúc tu cuộn thành mũi khoan, lao xuống như tên lửa, nổ hố và cột lửa */
KIT.cocoon = a => { // khói nguyền cuộn kín quanh người, xoay tròn như mũi khoan rồi lao xuống
  const f = a.face; let ang = 0, spd = 0;
  add(60, t => { if (a.an !== 'kj' || a.i > 6) return;
    const cx = a.x + f * (a.pose.x || 0) * SPRK, cy = GY + ((a.pose.y || 0) - 150) * SPRK, k = Math.min(1, t / 10), R0 = 58;
    if (a.i >= 1) for (let j = 0; j < 4; j++) { g.save(); g.globalAlpha = .35 - j * .07; arc(cx, cy, R0 + 10 + j * 8, 4, (ang * 57 + j * 50) % 360, (ang * 57 + j * 50 + 120) % 360, '#b47ff0'); g.restore(); } // vệt xoay
    for (const pass of [0, 1, 2]) for (let band = 0; band < 3; band++) for (let i = 0; i < 44; i++) { // ba dải khói nguyền quấn xoắn ốc quanh thân
      const u = i / 44, n = ang + u * 6.6 + band * 2.09, r = R0 * Math.sqrt(1 - Math.pow(2 * u - 1, 2)) * k + 10, x = cx + Math.cos(n) * r * (a.i >= 1 ? 1 : .8), y = cy - R0 * .9 + u * R0 * 1.8 * k + Math.sin(n) * 5, front = Math.sin(n) > 0, w = 5 + Math.sin(u * 9 + band * 2 - ang) * 3; if (!front && a.i < 1) continue;
      if (pass === 0) disc(x, y, w + 3, '#150a2a'); else if (pass === 1) disc(x, y, w, front ? '#6438b0' : '#2a1553'); else if (front && w > 5) disc(x - 1, y - 2, w * .45, i % 5 ? '#8c5de0' : '#d9b8ff'); }
    if (a.i === 6) for (let i = 0; i < 12; i++) { const b = Math.PI * (f > 0 ? 1.2 : 1.8) + rnd(-.4, .4), r = rnd(30, 120); disc(cx - f * r * .6, cy - r, 10 - r / 14, ['#e7c9fe', '#a960fd', '#983ffd', '#9455db'][i % 4]); } // lửa khi lao xuống
  }, () => { spd = a.i >= 1 ? Math.min(.9, spd + .08) : .15; ang += spd; });
};
KIT.deploy = a => {
  if (a.from) a.from = { ...a.from, rot: 0 }; a.pose = { ...a.pose, rot: 0 }; // hết xoay, đứng thẳng lại không quay ngược
  const v = foe(a), f = a.face, cx = clamp(a.x + f * (a.pose.x + 180) * SPRK, 30, W - 30); let col = 0, hitC = 0, wave = [0, 0];
  shake = 28; flash = 4; punch(.14, 22, cx, GY - 60); crack(cx, 1); debris(cx, GY - 6, 18, '#9455db'); dust(cx, GY, 20, 0, 12); impactStar(cx, GY - 24, 90, f, '#983ffd');
  if (Math.abs(v.x - cx) < 130 && v.alt < 100 && v.an !== 'down') { hitC = 1; hitFrom(a, [70, 900, 10, 'launch'], 0, cx - 30 * f); }
  const rocks = Array.from({ length: 12 }, () => ({ x: cx + rnd(-30, 30), y: GY - 10, vx: rnd(-6, 6), vy: rnd(-14, -7) }));
  add(70, t => { g.fillStyle = `rgba(15,9,21,${.6 * (1 - t / 70)})`; g.fillRect(Math.round(cx - 90), GY - 2, 180, 8); }, null, 1); // hố
  add(56, t => {
    const k = t < 40 ? 1 : 1 - (t - 40) / 16;
    for (let i = 0; i < 22; i++) { const h = ((t * 10 + i * 23) % 260), w = (1 - h / 260) * 34 * k; if (w > 1) disc(cx + Math.sin(i * 2.1 + t / 3) * 18, GY - h, w, ['#e7c9fe', '#a960fd', '#983ffd', '#9455db', '#481b7b'][Math.min(4, h / 56 | 0)]); } // cột lửa
    for (const s0 of [-1, 1]) { const r = t * 16; if (r < 420) { g.save(); g.globalAlpha = Math.max(0, 1 - r / 420); arc(cx + s0 * r, GY, 26, 34, s0 > 0 ? -90 : 90, s0 > 0 ? 0 : 180, '#983ffd'); g.restore(); } } // sóng xung kích
    for (const p of rocks) { const q = Math.min(t, 40); disc(p.x + p.vx * q, Math.min(GY - 4, p.y + p.vy * q + .5 * .7 * q * q), 5, '#47325e'); }
  }, t => {
    for (const [i, s0] of [[0, -1], [1, 1]]) { const r = t * 16; if (!hitC && !wave[i] && Math.abs(v.x - (cx + s0 * r)) < 26 && v.alt < 60 && v.an !== 'down') { wave[i] = 1; hitC = 1; hitFrom(a, [45, 900, 8, 'launch'], 0, cx); } }
    if (col < 2 && t % 8 === 4 && Math.abs(v.x - cx) < 60 && v.alt > 0) { col++; hitFrom(a, [10, 900, 0], 0, cx - 30 * f); }
  });
};
/* U: Computer Use. Con trỏ cam kéo thả địch như kéo cửa sổ, quăng qua lại rồi thả rơi */
function bigCursor(x, y, s, c = '#9455db') {
  const R0 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 6, 6, 3, 3]; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(s, s);
  R0.forEach((w, i) => { g.fillStyle = '#1a1024'; g.fillRect(-1, i * 2 - 1, w * 2 + 2, 4); }); R0.forEach((w, i) => { g.fillStyle = i < 10 ? c : '#d8b0f6'; g.fillRect(i > 11 ? 6 : 0, i * 2, Math.max(2, (w - (i > 11 ? 3 : 0)) * 2 - 2), 2); });
  g.fillStyle = '#f2e0ff'; g.fillRect(2, 2, 2, 8); g.restore();
}
KIT.cu = a => {
  const v = foe(a), f = a.face, far = f > 0 ? W - 90 : 90; let caught = 0, cx = 0, cy = 0, n = 0, out = 0, from = null;
  const tip = () => ({ x: a.x + f * 120 * SPRK, y: GY - (220 - (a.pose.y || 0)) * SPRK });
  const KEY = [[10, null], [20, [far, 90]], [32, [lerp(a.x, far, .5), 180]], [44, [far - f * 40, 0]]];
  add(80, t => {
    if (out) return;
    if (!caught) { const T0 = tip(), u = ease(clamp((t - 6) / 8, 0, 1)); cx = lerp(T0.x, v.x, u); cy = lerp(T0.y, GY - v.alt - 150, u); if (t >= 6) { line(T0.x, T0.y, cx, cy, 2, 'rgba(148,85,219,.6)'); bigCursor(cx, cy, 2); } return; }
    const y0 = GY - v.alt - 140; g.strokeStyle = '#9455db'; g.lineWidth = 2; g.strokeRect(Math.round(v.x - 52), Math.round(y0), 104, 140); g.fillStyle = '#9455db'; g.fillRect(Math.round(v.x - 52), Math.round(y0 - 16), 104, 16);
    g.save(); g.font = 'bold 10px Consolas,monospace'; g.textBaseline = 'middle'; g.fillStyle = '#1a1024'; g.fillText('doi_thu.exe', Math.round(v.x - 46), Math.round(y0 - 8)); g.restore();
    const T0 = tip(); line(T0.x, T0.y, v.x, y0 - 10, 2, 'rgba(148,85,219,.5)'); bigCursor(v.x + 10, y0 - 12, 1.7, '#b47ff0');
  }, t => {
    if (out) return;
    if (t === 14) { if (a.an === 'u' && Math.abs(v.x - a.x) < 620 && v.an !== 'down') { caught = t; hitFrom(a, [8, 900, 0], 0, a.x); from = [v.x, v.alt]; } else { out = 1; if (a.an === 'u') { a.i = 2; a.ft = 1e9; } return; } }
    if (!caught) return; if (a.an !== 'u' || over) { out = 1; return; }
    const tt = t - caught; let seg = 0; while (seg < KEY.length - 1 && tt >= KEY[seg][0]) seg++;
    if (tt >= KEY[KEY.length - 1][0] + 2) { out = 1; a.i = 2; a.ft = 1e9; return; }
    const prevEnd = seg ? KEY[seg - 1][0] : 0, [end, P] = KEY[seg], start = seg ? KEY[seg - 1] : null;
    if (seg === 0) { v.alt = lerp(from[1], 110, ease(tt / 10)); }
    else { const s0 = seg === 1 ? [from[0], 110] : KEY[seg - 1][1], u = ease(clamp((tt - prevEnd) / (end - prevEnd), 0, 1)); v.x = clamp(lerp(s0[0], P[0], u), 70, W - 70); v.alt = lerp(s0[1], P[1], u);
      if (tt === end - 1) { n++; const last = seg === KEY.length - 1; hitFrom(a, last ? [60, 900, 0, 'down'] : [24, 900, 0], 0, v.x - 40 * f); shake = last ? 20 : 10; if (last) { v.alt = 0; crack(v.x, 1); dust(v.x, GY, 14, 0, 10); flash = 4; } else sparks(v.x, GY - v.alt - 70, '#b47ff0', 10); } }
    if (v.an !== 'hit' && v.an !== 'down') v.play('hit');
  });
};
/* I: Sub-agents. Claude tách ra bốn phân thân, đánh địch từ bốn hướng rồi hợp lại */
KIT.subs = a => {
  const v = foe(a), O = [[-120, -110], [120, -110], [-150, 0], [150, 0]], P = O.map(() => [a.x, GY - 80]), dash = [];
  let merged = 0, k = 0;
  const home = i => [clamp(v.x + O[i][0], 30, W - 30), GY - v.alt - 70 + O[i][1]], opp = i => [1, 0, 3, 2][i];
  add(110, t => {
    for (const d of dash) { const q = t - d.t; if (q > 6) continue; line(d.x0, d.y0, d.x1, d.y1, Math.max(1, 8 - q), '#9455db'); line(d.x0, d.y0, d.x1, d.y1, Math.max(1, 3 - q / 2), '#f2e0ff'); }
    if (merged && t - merged < 16) { const q = t - merged; ring(v.x, GY - v.alt - 70, 16 + q * 14, Math.max(1, 8 - q / 2), '#9455db'); ring(v.x, GY - v.alt - 70, 8 + q * 10, 2, '#f2e0ff'); }
    if (merged) return;
    P.forEach(([x, y], i) => { miniTentacle(x - 6, y + 8, x - 22 + Math.sin(t / 4 + i) * 8, y + 42, .5); miniTentacle(x + 6, y + 8, x + 22 + Math.cos(t / 4 + i) * 8, y + 42, -.5);
      burst(x, y, 26, t / 6 + i, '#9455db', 12, 4); disc(x, y, 17, '#1c0f2b'); disc(x, y, 15, '#9455db'); disc(x - 4, y - 4, 7, '#ce9af6'); disc(x - 5, y - 5, 2, '#f2e0ff'); });
  }, t => {
    if (over) return; const vy = GY - v.alt - 70;
    if (t <= 12) { P.forEach((p, i) => { const h = home(i), u = ease(t / 12); p[0] = lerp(a.x, h[0], u); p[1] = lerp(GY - 80, h[1], u); }); return; }
    if (t < 60 && !merged) { P.forEach((p, i) => { const h = home(i); if (!dash.some(d => d.i === i && t - d.t < 4)) { p[0] += (h[0] - p[0]) * .4; p[1] += (h[1] - p[1]) * .4; } });
      if (t % 4 === 1) { const i = k % 4, h = home(opp(i)); dash.push({ i, t, x0: P[i][0], y0: P[i][1], x1: h[0], y1: h[1] }); P[i][0] = h[0]; P[i][1] = h[1]; O[i] = [-O[i][0], O[i][1]]; k++; QUIET = 1; hurt(a, [8, 900, 0], 0, 1); QUIET = 0; sparks(v.x, vy, '#b47ff0', 6); } }
    if (t >= 60 && t < 70) P.forEach(p => { p[0] += (v.x - p[0]) * .35; p[1] += (vy - p[1]) * .35; });
    if (t === 70) { merged = t; flash = 10; shake = 22; punch(.1, 18, v.x, vy); hurt(a, [80, 900, 14, 'launch'], 0, 1); impactStar(v.x, vy, 90, a.face, '#9455db'); sparks(v.x, vy, '#f2e0ff', 16); }
  });
};


/* I dạng 2: DEEKAY: Cầu Nguyền. DEEKAY khổng lồ trồi lên sau lưng, xoáy năng lượng hút vào miệng thành quả cầu, nén lại, bắn thẳng vào địch, nổ thành vòm lửa và cột khói */
function bolt(x0, y0, x1, y1, c, w) { let px = x0, py = y0; const n = 6; for (let i = 1; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u) + (i < n ? rnd(-12, 12) : 0), y = lerp(y0, y1, u) + (i < n ? rnd(-12, 12) : 0); line(px, py, x, y, w, c); px = x; py = y; } }
KIT.kbomb = a => {
  const v = foe(a), f = a.face, kx = clamp(a.x - f * 150, 80, W - 80); let rise = 0, sink = 0, out = 0, R0 = 0, ball = null, boom = 0, bxp = 0, byp = 0, fizz = 0, spin = 0, fired = 0;
  const motes = [], rocks = [], smoke = [], chunks = [], mouth = () => [kx + f * 26, GY + 40 - 200 * rise + 34 + sink * 9 + (fired && !boom ? -6 : 0)];
  add(200, t => { // thân DEEKAY, dưới hai võ sĩ
    if (out || rise <= 0) { if (t >= 4 && t < 12) for (let i = 0; i < 4; i++) disc(kx + rnd(-60, 60), GY - 2, rnd(3, 7), '#8f8474'); return; }
    const by = GY + 40 - 200 * rise + sink * 9 - (fired && t - fired < 8 ? (8 - (t - fired)) * 2 : 0), charging = t >= 28 && !ball && !fizz;
    giantDeekay(kx, by, f * 4, charging || (ball && !boom), charging ? .9 + Math.sin(t / 2) * .1 : fired && t - fired < 10 ? 1 : .2);
  }, t => {
    if (t === 4) { shake = 10; crack(kx, 1); dust(kx, GY, 14, 0, 9); }
    if (t >= 6 && !sink) rise = Math.min(1, rise + .07);
    if (!ball && !fizz && t >= 28 && a.an !== 'i') { fizz = t; sink = 1; sparks(...mouth(), '#b47ff0', 16); }
    if (!sink && boom && t - boom > 30) sink = 1;
    if (sink) { sink++; rise = Math.max(0, rise - .05); if (rise <= 0) out = 1; }
  }, 1);
  add(130, t => { if (!boom) return; const q = t - boom; g.fillStyle = `rgba(18,8,30,${Math.max(0, .7 - q / 180)})`; g.fillRect(Math.round(bxp - 150), GY - 3, 300, 9); if (q < 60) { g.fillStyle = `rgba(151,62,253,${.5 * (1 - q / 60)})`; g.fillRect(Math.round(bxp - 90), GY - 2, 180, 4); } }, null, 1); // hố cháy
  add(200, t => {
    const [mx, my] = mouth();
    for (const r of rocks) disc(r.x, r.y, r.s, '#6b5a4a');
    if (!ball && !fizz && t >= 28) {
      for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 22; i++) { const u = i / 22, an = spin + arm * 2.094 + u * 4.2, rr = R0 + 18 + u * 150; disc(mx + Math.cos(an) * rr, my + Math.sin(an) * rr * .7, Math.max(1, 9 - u * 8), i % 3 ? (arm === 1 ? '#7b3fb8' : '#9455db') : '#f2e0ff'); } // ba nhánh xoáy
      for (const m of motes) { const x = mx + Math.cos(m.a) * m.r, y = my + Math.sin(m.a) * m.r * .8, x2 = mx + Math.cos(m.a) * (m.r + 22), y2 = my + Math.sin(m.a) * (m.r + 22) * .8; line(x, y, x2, y2, m.w, m.c); }
      if (R0 > 6 && t % 2 === 0) for (let i = 0; i < 2; i++) { const an = rnd(0, 6.283), L = R0 + rnd(30, 70); bolt(mx, my, mx + Math.cos(an) * L, my + Math.sin(an) * L, i ? '#f2e0ff' : '#b47ff0', 2); }
      if (R0 > 1) { const hot = t > 76;
        burst(mx, my, R0 + 14, t / 3, '#1c0f2b', 16, 6); burst(mx, my, R0 + 8, -t / 4, hot ? '#f2e0ff' : '#9455db', 12, 3);
        disc(mx, my, R0 + 3, '#1c0f2b'); disc(mx, my, R0, hot ? '#b47ff0' : '#44137b'); disc(mx, my, R0 * .78, hot ? '#f2e0ff' : '#9455db'); disc(mx - R0 * .15, my - R0 * .15, R0 * .45, hot ? '#ffffff' : '#ce9af6'); disc(mx - R0 * .2, my - R0 * .2, R0 * .2, '#ffffff');
        if (t > 68) { const q = (t - 68) / 14; for (let k = 0; k < 3; k++) ring(mx, my, R0 + (90 - k * 26) * (1 - q), 3 - k, k % 2 ? '#9455db' : '#f2e0ff'); } }
    }
    if (fired && t - fired < 10) { const q = t - fired; ring(mx, my, 30 + q * 14, Math.max(1, 8 - q), '#f2e0ff'); ring(mx, my, 18 + q * 9, 3, '#9455db'); }
    if (ball && !boom) {
      for (let i = 1; i <= 8; i++) disc(ball.x - ball.vx * i * .8, ball.y - ball.vy * i * .8, 30 - i * 3, i % 2 ? 'rgba(148,85,219,.5)' : 'rgba(28,15,43,.45)');
      for (let k = 0; k < 2; k++) { g.save(); g.translate(ball.x, ball.y); g.rotate(t / 3 + k * 1.57); g.scale(1, .35); ring(0, 0, 44 + k * 8, 3, k ? '#f2e0ff' : '#b47ff0'); g.restore(); }
      burst(ball.x, ball.y, 42, t / 2, '#1c0f2b', 14, 5); disc(ball.x, ball.y, 31, '#1c0f2b'); disc(ball.x, ball.y, 28, '#b47ff0'); disc(ball.x, ball.y, 21, '#f2e0ff'); disc(ball.x - 5, ball.y - 5, 10, '#ffffff');
    }
    if (boom) { const q = t - boom;
      if (q < 4) { disc(bxp, byp, 20 + q * 40, '#ffffff'); } // lóe trắng trước khi nở
      else { const Rr = 250 * ease(Math.min(1, (q - 4) / 12)), al = q < 22 ? 1 : Math.max(0, 1 - (q - 22) / 20);
        g.save(); g.globalAlpha = al; g.beginPath(); g.rect(-60, -200, W + 120, GY + 204); g.clip();
        for (const [k, c] of [[1, '#1c0f2b'], [.95, '#44137b'], [.82, '#9455db'], [.64, '#b47ff0'], [.42, '#f2e0ff'], [.22, '#ffffff']]) disc(bxp, byp, Rr * k * (1 + Math.sin(q / 2 + k * 9) * .02), c);
        g.restore(); g.globalAlpha = 1; }
      for (const p of smoke) { const k = q - p.t0; if (k < 0 || k > p.life) continue; const u = k / p.life, r = p.r * (1 + u * 1.6); g.save(); g.globalAlpha = (1 - u) * .85; disc(p.x + p.vx * k, p.y + p.vy * k, r, u < .25 ? '#b47ff0' : u < .5 ? '#58367e' : '#3a2e34'); g.restore(); } // cột khói nấm
      for (const c of chunks) disc(c.x, c.y, c.s, '#4a3a30');
      if (q < 24) for (const s0 of [-1, 1]) { const r = q * 22; g.save(); g.globalAlpha = Math.max(0, 1 - r / 520); arc(bxp + s0 * r, GY, 22, 32, s0 > 0 ? -90 : 90, s0 > 0 ? 0 : 180, '#f2e0ff'); g.restore(); } // sóng xung kích dọc mặt đất
    }
  }, t => {
    const [mx, my] = mouth();
    for (const r of rocks) { if (ball || fizz) { r.vy += .6; r.y += r.vy; r.x += r.vx; } else { r.x += (mx - r.x) * .03; r.y += (my - r.y) * .03 - .4; } }
    for (let i = rocks.length - 1; i >= 0; i--) if (rocks[i].y > GY + 10 || Math.hypot(rocks[i].x - mx, rocks[i].y - my) < R0) rocks.splice(i, 1);
    for (const c of chunks) { c.vy += .55; c.x += c.vx; c.y = Math.min(GY - 3, c.y + c.vy); }
    if (fizz) return;
    if (t >= 28 && !ball) {
      dark = Math.max(dark, 20); spin += .14;
      if (t < 78) for (let i = 0; i < 3; i++) motes.push({ a: rnd(0, 6.283), r: rnd(170, 280), sp: rnd(8, 13), w: rnd(2, 5) | 0, c: ['#9455db', '#f2e0ff', '#7b3fb8', '#b47ff0', '#1c0f2b'][(i + t) % 5] });
      if (t % 5 === 0 && t < 74) rocks.push({ x: mx + rnd(-260, 260), y: GY - 4, s: rnd(3, 7), vx: 0, vy: 0 });
      for (const m of motes) { m.r -= m.sp; m.a += .04; } for (let i = motes.length - 1; i >= 0; i--) if (motes[i].r < R0) motes.splice(i, 1);
      R0 = t < 68 ? lerp(0, 58, (t - 28) / 40) : lerp(58, 18, ease(Math.min(1, (t - 68) / 14))); if (t % 4 === 0) shake = Math.max(shake, t > 60 ? 6 : 3);
      if (t === 70) punch(.07, 18, mx, my);
      if (t === 84) { fired = t; const tx = clamp(v.x, 40, W - 40), ty = Math.min(GY - 30, GY - v.alt - 60), d = Math.hypot(tx - mx, ty - my), n = Math.max(5, Math.round(d / 26)); ball = { x: mx, y: my, vx: (tx - mx) / n, vy: (ty - my) / n, n, tx, ty }; flash = 5; shake = 16; motes.length = 0; }
      return;
    }
    if (ball && !boom) { ball.x += ball.vx; ball.y += ball.vy; if (--ball.n <= 0) {
      boom = t; bxp = ball.tx; byp = Math.max(ball.ty, GY - 70); flash = 14; shake = 34; punch(.14, 24, bxp, byp); crack(bxp, 1); dust(bxp, GY, 26, 0, 14);
      for (let i = 0; i < 26; i++) smoke.push({ t0: 6 + (i / 26) * 18, life: 40 + rnd(0, 30), x: bxp + rnd(-40, 40), y: byp - 40 - i * 6, vx: rnd(-.6, .6), vy: -rnd(1.5, 3.5) - i * .05, r: 22 + (i > 18 ? 18 : 0) + rnd(0, 10) });
      for (let i = 0; i < 18; i++) chunks.push({ x: bxp + rnd(-30, 30), y: GY - 10, vx: rnd(-9, 9), vy: rnd(-16, -6), s: rnd(3, 7) });
      if (Math.abs(v.x - bxp) < 170 && v.alt < 260) hitFrom(a, [100, 900, 18, 'launch'], 0, bxp - f * 40); } }
  });
};

/* U dạng 2: DEEKAY: Mũi Khoan Nguyền. Khói DEEKAY quấn quanh Khương thành mũi khoan nằm ngang, lao cày qua sân, ghim địch vào mũi khoan, cú thúc cuối nổ văng địch */
const DRL = {};
function drillDraw(cx, cy, dx, dy, k, spin, al) { // dx, dy: hướng mũi khoan; k: độ dài 0..1; vẽ nửa độ phân giải cho hạt pixel to, mép cứng
  if (!DRL.c) { DRL.c = document.createElement('canvas'); DRL.c.width = W / 2; DRL.c.height = H / 2; DRL.q = DRL.c.getContext('2d'); }
  const q = DRL.q; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W / 2, H / 2); q.setTransform(.5, 0, 0, .5, 0, 0);
  const L = 230 * k, R0 = 74, X0 = -60; q.save(); q.translate(cx, cy); q.rotate(Math.atan2(dy, dx));
  q.fillStyle = '#1c0f2b'; q.beginPath(); q.moveTo(X0 - 8, -R0 - 6); q.lineTo(L + 14, 0); q.lineTo(X0 - 8, R0 + 6); q.quadraticCurveTo(X0 - 40, 0, X0 - 8, -R0 - 6); q.fill(); // viền
  const gr = q.createLinearGradient(0, -R0, 0, R0); gr.addColorStop(0, '#b47bf5'); gr.addColorStop(.35, '#9455db'); gr.addColorStop(1, '#3a106a');
  q.fillStyle = gr; q.beginPath(); q.moveTo(X0, -R0); q.lineTo(L, 0); q.lineTo(X0, R0); q.quadraticCurveTo(X0 - 30, 0, X0, -R0); q.fill();
  q.save(); q.beginPath(); q.moveTo(X0, -R0); q.lineTo(L, 0); q.lineTo(X0, R0); q.quadraticCurveTo(X0 - 30, 0, X0, -R0); q.clip();
  for (let i = -2; i < 12; i++) { const x = X0 + ((i * 34 + spin * 34) % 34 + 34) % 34 + i * 34 - 34; q.fillStyle = '#44137b'; q.beginPath(); q.moveTo(x, -R0 - 4); q.lineTo(x + 14, -R0 - 4); q.lineTo(x + 44, R0 + 4); q.lineTo(x + 30, R0 + 4); q.fill(); // rãnh xoắn
  }
  q.fillStyle = 'rgba(234,207,255,.3)'; q.fillRect(X0, -R0 * .62, L - X0, 8); q.restore();
  q.fillStyle = '#f2e0ff'; q.beginPath(); q.moveTo(L - 34, -10); q.lineTo(L + 12, 0); q.lineTo(L - 34, 10); q.fill(); // mỏ nhọn ở mũi
  q.restore();
  g.save(); g.globalAlpha = al; g.imageSmoothingEnabled = false; g.drawImage(DRL.c, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore();
}
KIT.kdrill = a => {
  const v = foe(a), f = a.face; let ang = 0, spin = 0, pin = 0, n = 0, out = 0, launched = 0, th = 0, endT = 0;
  const ghosts = [], trail = [], ink = [];
  const C = () => [a.x + f * (a.pose.x || 0) * SPRK, GY + ((a.pose.y || 0) - 118) * SPRK];
  const dirv = () => [f * Math.cos(th), -Math.sin(th)];
  const len = () => a.an !== 'u' || out ? 0 : a.i === 0 ? 0 : a.i === 1 ? ease(Math.min(1, a.ft / 12)) : a.i === 4 ? Math.max(0, 1 - a.ft / 8) : 1;
  const tip = () => { const [cx, cy] = C(), [dx, dy] = dirv(), k = len(); return [cx + dx * 230 * k, cy + dy * 230 * k]; };
  add(120, t => { // dưới hai võ sĩ: rãnh cày trên sàn
    for (const p of trail) { const q = t - p.t; if (q > 60) continue; g.fillStyle = `rgba(18,8,30,${.7 * (1 - q / 60)})`; g.fillRect(Math.round(p.x - 12), GY - 3, 24, 7); if (q < 14) { g.fillStyle = `rgba(156,72,253,${1 - q / 14})`; g.fillRect(Math.round(p.x - 12), GY - 1, 24, 3); } }
  }, t => {
    if (out) return;
    if (a.an !== 'u') { out = 1; pin = 0; return; }
    spin += a.i === 0 ? 0 : a.i === 2 ? 1.1 : .6;
    const [tx, ty] = tip();
    if (a.i === 2) { // lao cày
      a.x = clamp(a.x + f * (pin ? 13 : 20), 70, W - 70); trail.push({ x: a.x + f * 40, t }); if (t % 2 === 0) debris(a.x + f * 60, GY - 6, 2, '#8f8474');
      if (t % 3 === 0) ghosts.push({ x: C()[0], y: C()[1], t });
      const d = (v.x - a.x) * f; // địch nằm đâu đó trên thân mũi khoan (từ người tới mũi) là dính
      if (!pin && d > -10 && d < 230 * len() + 50 && v.alt < 150 && v.an !== 'down') { pin = 1; shake = 14; flash = 3; punch(.06, 10, tx, ty); }
      if (pin) { a.hold = 3; v.x = clamp(v.x + (tx - f * 6 - v.x) * .45 + f * 4, 40, W - 40); v.alt = Math.max(0, GY - ty - 64); if (v.an !== 'hit') v.play('hit'); // bị mũi khoan đẩy lùi theo hướng lao
        if (t % 2 === 0) dust(v.x, GY, 3, f, 8);
        if (a.ft % 4 === 2 && n < 6) { n++; hitFrom(a, [8, 900, 0], 0, a.x); sparks(tx, ty, n % 2 ? '#f2e0ff' : '#a960fd', 9); shake = Math.max(shake, 7); punch(.03, 6, tx, ty); } }
    }
    if (a.i === 3) { // cú thúc cuối: mũi khoan nổ, địch văng ra
      if (pin) { a.hold = 3; v.x = clamp(v.x + (tx - v.x) * .5 + f * 6, 40, W - 40); v.alt = Math.max(0, GY - ty - 64); if (v.an !== 'hit') v.play('hit'); }
      ink.push({ x: tx + rnd(-16, 16), y: ty + rnd(-16, 16), t, s: rnd(6, 13) });
      if (a.ft >= 2 && !launched) { launched = 1; shake = 26; flash = 7; punch(.12, 22, tx, ty);
        if (pin || (Math.hypot(v.x - tx, GY - v.alt - 64 - ty) < 110 && v.an !== 'down')) { hitFrom(a, [50, 900, 14, 'launch'], 0, a.x - f * 20); impactStar(tx, ty, 96, f, '#983ffd'); }
        pin = 0; endT = t; for (let i = 0; i < 18; i++) ink.push({ x: tx, y: ty, t, s: rnd(8, 16), vx: rnd(-6, 6), vy: rnd(-10, -2) }); }
    }
  }, 1);
  add(120, t => { // trên hai võ sĩ: bóng mờ, mũi khoan, mực
    for (const p of ink) { const q = t - p.t; if (q > 30) continue; disc(p.x + (p.vx || 0) * q, p.y + (p.vy || 0) * q + (p.vx ? .3 * q * q : -q * .6), Math.max(1, p.s * (1 - q / 30)), q < 8 ? '#b47ff0' : '#29183c'); }
    const k = len(); if (k > 0) { const [cx, cy] = C(), [dx, dy] = dirv();
      for (const gh of ghosts) { const q = t - gh.t; if (q < 9) drillDraw(gh.x, gh.y, dx, dy, k, spin, .22 * (1 - q / 9)); }
      drillDraw(cx, cy, dx, dy, k, spin, 1);
      if (a.i === 2) for (let i = 0; i < 7; i++) { const y = cy - 70 + i * 23, L = 50 + (i * 37 % 60), o = (t * 13 + i * 29) % 60; line(cx - f * (90 + o), y, cx - f * (90 + o + L), y, 3, i % 2 ? '#f2e0ff' : '#9455db'); }
      if (a.i >= 2 && a.i <= 3) { const [tx, ty] = tip(); for (let i = 0; i < 4; i++) { const an = rnd(0, 6.283); line(tx, ty, tx + Math.cos(an) * rnd(10, 30), ty + Math.sin(an) * rnd(10, 30), 2, '#a960fd'); } } }
  });
};

/* DEEKAY khổng lồ hiện sau lưng, hai tay ôm lấy quả cầu ở miệng hố khói. by: càng nhỏ thì trồi càng cao */
function giantDeekay(kx, by, look, rage, maw) {
  const up = clamp((GY + 40 - by) / 200, 0, 1), S = 1.9, f = Math.sign(look) || 1; if (up <= .03) return;
  g.save(); g.beginPath(); g.rect(-60, -300, W + 120, GY + 304); g.clip(); g.translate(Math.round(kx), GY + Math.round((1 - up) * 210)); g.scale(f * S, S);
  spiritPaint(g, { ...HOV, t: [[-20 - maw * 4, -132 - maw * 8, 1, -.5], [64 + maw * 4, -132 - maw * 8, 1, Math.PI + .5]], open: [.75, .75], rage: rage ? 1 : 0, glow: 1 }, 0, 0, 1); g.restore();
}
