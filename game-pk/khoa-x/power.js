// Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và dư ảnh (cùng kiểu với các nhân vật khác).
// Màu hiệu ứng theo bảng THEME của rig (dark magic xanh lá–đen, chấm Kirby).
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 };

function punch(k, t, x, y) { if (k * t >= cam.k * cam.t) cam = { k, t, max: t, x: clamp(x, 200, 600), y: clamp(y, 180, 340) }; }
function dust(x, y, n = 10, dirX = 0, size = 7) {
  const p = Array.from({ length: n }, () => [rnd(-1, 1) + dirX * 1.6, rnd(.2, 1), rnd(3, size)]);
  add(24, t => { for (const [vx, vy, r] of p) { const q = Math.round(r * (1 - t / 24) + 1); disc(x + vx * t * 3.4, y - vy * t * 1.5, q, '#6a6470'); disc(x + vx * t * 3.4 - 1, y - vy * t * 1.5 - 1, Math.max(1, q - 2), '#a9a3ae'); } });
}
function crack(x, big, glow = RED) {
  const L = Array.from({ length: big ? 11 : 7 }, (_, i) => { const s = i % 2 ? 1 : -1; let px = 0, py = 0; return Array.from({ length: 4 }, () => [px += s * rnd(8, big ? 34 : 20), py = clamp(py + rnd(-4, 9), 0, 30)]); });
  add(70, t => { g.globalAlpha = t > 45 ? (70 - t) / 25 : 1; for (const pts of L) { let q = [0, 0]; pts.forEach((n, i) => { line(x + q[0], GY + q[1], x + n[0], GY + n[1], 6 - i, '#0d0a0c'); if (big) line(x + q[0], GY + q[1], x + n[0], GY + n[1], Math.max(1, 2 - i * .4), glow); q = n; }); } g.globalAlpha = 1; }, null, 1);
}
function debris(x, y, n, c = '#4a4048') {
  const p = Array.from({ length: n }, () => [rnd(-6, 6), rnd(5, 12), rnd(4, 9) | 0]);
  add(36, t => { for (const [vx, vy, s] of p) { const py = y - vy * t + .42 * t * t; if (py < GY + 8) box(x + vx * t, py, s, s, c); } });
}
function ring(x, y, r, w, c) {
  const n = Math.ceil(r * 1.6);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, Math.round(w), c); }
}
// tia lửa vàng bắn ra từ điểm va chạm
function embers(x, y, n, dirX, c = GOLD) {
  const p = Array.from({ length: n }, () => [rnd(-.6, .6) + dirX * rnd(.6, 1.6), rnd(-1.4, .4), rnd(5, 11)]);
  add(18, t => { for (const [vx, vy, sp] of p) { const px = x + vx * sp * t, py = y + vy * sp * t + .25 * t * t; line(px, py, px - vx * 6, py - vy * 6, Math.max(1, 3 - t / 7), t < 9 ? '#fff3b0' : c); } });
}
// chớp hình gai nhọn, to theo sát thương
function impactStar(x, y, r, dirX, col, two) {
  const spikes = Array.from({ length: 11 }, (_, i) => [i / 11 * 6.283 + rnd(-.2, .2), rnd(.55, 1.35)]);
  add(13, t => {
    const k = ease(Math.min(1, (t + 2) / 4)), fade = t > 5 ? 1 - (t - 5) / 8 : 1;
    for (const [w, c, m] of [[11, two ? BLK : '#0d2a40', 1.12], [7, col, 1], [3, two ? '#ffd0c0' : WHITE, .72]]) for (const [a, len] of spikes) {
      const R1 = r * len * k * m * (Math.cos(a) * dirX > .4 ? 1.7 : 1), i0 = t > 4 ? R1 * (t - 4) / 9 : 0;
      line(x + Math.cos(a) * i0, y + Math.sin(a) * i0, x + Math.cos(a) * R1, y + Math.sin(a) * R1, Math.max(1, Math.round(w * fade)), c);
    }
    if (t < 5 && r >= 66) disc(x, y, Math.round(r * .2 * (1 - t / 6)), '#ffffff');
    ring(x, y, r * .6 + t * r * .14, Math.max(1, 6 - t / 2), two ? VIOLET : WHITE);
  });
}
// gọi mỗi khi có đòn trúng
function impact(v, a, dmg, kind, soft) {
  const d = v.x >= a.x ? 1 : -1, y = GY - (v.alt || 0) - rnd(56, 84), big = !!kind || dmg >= 40, two = a.form === 2;
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 8;
  if (two || a.form === 2) return impact2(v, a, d, y, dmg, kind, soft, big);
  if (soft) { impactStar(v.x - 14 * d, y, 18, d, two ? RED : WIND, two); return 0; }
  impactStar(v.x - 14 * d, y, clamp(22 + dmg * .45, 26, 92), d, two ? RED : WIND, two);
  embers(v.x - 10 * d, y, big ? 10 : 5, d, two ? EMBER : GOLD);
  v.slide = kind ? d * clamp(3 + dmg * .07, 3, 11) : 0;
  dust(v.x, GY, big ? 12 : 5, d, big ? 9 : 6);
  punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y);
  shake = Math.max(shake, clamp(dmg / 6, 4, 22) | 0);
  if (dmg >= 80) { debris(v.x, GY - 6, 7); add(5, t => { g.fillStyle = two ? `rgba(20,2,6,${.5 - t * .09})` : `rgba(4,10,20,${.5 - t * .09})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, two ? (i % 2 ? RED : '#ffe0d8') : (i % 2 ? WIND : WHITE)); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 60, two ? RED : WIND);
  return clamp(4 + dmg / 14, 4, 13) | 0;
}
function stepPower() {
  if (me.form === 2) cloth(me);
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// dư ảnh khi ra đòn và khi lướt: xanh lá mờ
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['hit', 'launch', 'down', 'lose', 'win'].includes(a.an), dash = a.an === 'dash';
  if (attacking && (a.ft < 9 || dash) && !stop) for (const [i, p] of dash ? [[0, h[h.length - 6]], [1, h[h.length - 4]], [2, h[h.length - 2]]] : [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(ghostTint(a), .2 + i * .14); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}
const toStage = (a, h) => [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK];
// dark magic rò rỉ quanh tay/chân khi tung chiêu (dạng 1) hoặc luôn bốc quanh găng thép (dạng 2), kèm chấm Kirby li ti
function handWisps(a) {
  if (a.form === 2) return handGlow(a);
  if (!a.pose.hand || ['down', 'lose'].includes(a.an)) return; const busy = !FREE.includes(a.an), two = a.form === 2;
  if (!busy && !two) return;
  for (const [h, s] of [[a.pose.hand, 0], [a.pose.hand2, 9]]) { if (!h) continue; const [x, y] = toStage(a, h);
    for (let i = 0; i < 3; i++) { const q = (T * 1.4 + i * 13 + s) % 26; g.globalAlpha = (two ? 1 : .85) * (1 - q / 26); const px = x + Math.sin(T / 5 + i * 2 + s) * 4, py = y - q; disc(px, py, 3.2 - q * .08, WIND); disc(px, py, 2 - q * .05, BLK); }
    g.globalAlpha = .9; disc(x + Math.sin(T / 3 + s) * 9, y - 6 + Math.cos(T / 4 + s) * 7, 1.6, KDC[(T >> 2) % 5]); disc(x + Math.cos(T / 3 + s) * 11, y + Math.sin(T / 5 + s) * 6, 1.4, KDC[((T >> 2) + 2) % 5]);
  }
  g.globalAlpha = 1;
}
// dạng 2: tàn lửa ngọc mảnh bốc từ vuốt, dày hơn khi ra chiêu; hai mắt để vệt sáng khi lướt
function handGlow(a) {
  if (!a.pose.hand || ['down', 'lose'].includes(a.an) || (a.pose.al ?? 1) < .5) return; const busy = !FREE.includes(a.an), n = busy ? 5 : 3;
  for (const [h, s] of [[a.pose.hand, 0], [a.pose.hand2, 9]]) { if (!h) continue; const [x, y] = toStage(a, h); for (let i = 0; i < n; i++) { const q = (T * 1.1 + i * 22 / n + s) % 22; g.globalAlpha = .9 * (1 - q / 22); hcell(x + Math.sin(T / 6 + i * 2.3 + s) * (3 + q * .2) - (a.sw || 0) * q * .5 * a.face, y - q * .9, q < 9 ? 4 : 2, q < 6 ? HC.l : i % 3 === 2 ? HC.p : HC.g); } }
  g.globalAlpha = 1;
}
// dạng 2 trúng đòn: đòn thường chỉ toé vài mảnh đá và một vết cào nhỏ; chưởng (người đánh là bóng thay mặt, không có tên động tác) mới có vạch tốc độ
function impact2(v, a, d, y, dmg, kind, soft, big) {
  if (soft) { sparks(v.x - 14 * d, y, HC.l, 5); return 0; } const spell = !a.an && dmg >= 80;
  v.slide = kind ? d * clamp(3 + dmg * .07, 3, 11) : 0; dust(v.x, GY, big ? 8 : 4, d, big ? 8 : 5); punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y); shake = Math.max(shake, clamp(dmg / 6, 4, spell ? 22 : 12) | 0);
  if (spell) add(6, t => { g.fillStyle = `rgba(1,8,5,${.45 - t * .07})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 16; i++) { const n = i * .3927 + .1, r0 = 170 + (i * 37 % 110) + t * 10; line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 1.5 : 3, i % 2 ? HC.g : HC.w); } }, null, 1);
  if (kind === 'down' || kind === 'launch') crack(v.x, spell, HC.l); return clamp(4 + dmg / 14, 4, 13) | 0;
}
// vết cào ở chỗ trúng: ba đường xé chéo, mảnh đá văng
function rend(x, y, dmg) {
  const k0 = clamp(dmg / 60, .7, 1.7), n = 3 + clamp(dmg / 22, 0, 4) | 0, rot = rnd(-.95, -.6), p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(.5, 1), rnd(6, 11), rnd(0, 6)]); thud(clamp(dmg / 110, .1, 1)); punch(clamp(dmg / 600, .03, .12), 9, x, y);
  add(13, t => { const k = ease(Math.min(1, (t + 1) / 3)), w = Math.max(0, 1 - t / 12), c = Math.cos(rot), s = Math.sin(rot);
    for (const j of [-1, 0, 1]) { const ox = x - s * j * 11 * k0, oy = y + c * j * 11 * k0, L = (j ? 26 : 38) * k0 * k; for (const [q, h] of [[HC.k, 7], [HC.l, 4.6], [HC.w, 2]]) poly([[ox - c * L, oy - s * L], [ox - s * h * w, oy + c * h * w], [ox + c * L, oy + s * L], [ox + s * h * w, oy - c * h * w]], q); }
    g.globalAlpha = Math.min(1, w * 1.8); for (const [a, v, L, r] of p) crystal(x + Math.cos(a) * 46 * k0 * v * ease(t / 13), y + Math.sin(a) * 40 * k0 * v * ease(t / 13) + t * t * .12, L, L * .32, r + t * .25, t < 4); g.globalAlpha = 1; });
}
// khí nền dạng 2: sương đen là là dưới chân, tàn ngọc bay lên
function mist(a, x, y) {
  if (!(a.alt > 6)) for (let i = 0; i < 5; i++) { const px = x + Math.sin(T / 38 + i * 1.9) * 24, w = 20 + 7 * Math.sin(T / 21 + i * 2.2); g.globalAlpha = .28; g.fillStyle = i % 2 ? HC.d : HC.k; g.beginPath(); g.ellipse(px, y - 1, w, 4 + i % 3, 0, 0, 6.283); g.fill(); }
  for (let i = 0; i < 7; i++) { const q = (T * .9 + i * 17) % 90; g.globalAlpha = .9 * (1 - q / 90); hcell(x + Math.sin(i * 2.6 + T / 26) * 42 - (a.sw || 0) * q * .4 * a.face, y - 8 - q * 1.2, q < 40 && i % 3 ? 4 : 2, i % 4 === 3 ? HC.p : i % 2 ? HC.l : HC.g); } g.globalAlpha = 1;
}
