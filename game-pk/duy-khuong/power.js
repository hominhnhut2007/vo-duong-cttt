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
  if (me.form === 2 || !ult && !BIG[1].includes(me.an)) return curseHit(x, y, r, dirX);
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
  if (dmg >= 80 && BIG[a.form].includes(a.an)) { debris(v.x, GY - 6, 7); add(5, t => { g.fillStyle = `rgba(10,6,16,${.45 - t * .08})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, '#fff6e0'); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 60);
  return dmg < 16 ? 1 : dmg < 30 ? 3 : clamp(4 + dmg / 12, 4, 16) | 0; // đòn nhỏ chỉ khựng 1 khung, chiêu nhiều hit không bị giật cục
}
function stepPower() {
  for (const a of [me, dm]) {
    buocBong(a); if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// tàn ảnh khi ra đòn
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['dash', 'hit', 'launch', 'down', 'lose', 'win'].includes(a.an);
  if (attacking && a.ft < 9 && !stop) for (const [i, p] of [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(a.form === 2 ? 'rgb(150,92,240)' : 'rgb(120,215,255)', .1 + i * .1); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}

/* ---------- dùng chung cho các chiêu ---------- */
const foe = a => a === me ? dm : me;
function hitFrom(a, spec, tag, fx0) { // đòn xuất phát từ điểm fx0 (đạn, bản sao), quay mặt về phía địch
  const v = foe(a), kx = a.x, kf = a.face; a.x = fx0; a.that = kx; a.face = v.x >= fx0 ? 1 : -1; hurt(a, spec, tag); a.that = undefined; a.x = kx; a.face = kf;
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


function bolt(x0, y0, x1, y1, c, w) { let px = x0, py = y0; const n = 6; for (let i = 1; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u) + (i < n ? rnd(-12, 12) : 0), y = lerp(y0, y1, u) + (i < n ? rnd(-12, 12) : 0); line(px, py, x, y, w, c); px = x; py = y; } }
