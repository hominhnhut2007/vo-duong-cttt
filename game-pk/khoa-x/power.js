// Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và tàn ảnh (cùng kiểu với các nhân vật khác).
// Màu chủ đạo: xanh lá đậm + đen. Đòn nặng nổ thêm Kirby dots.
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 };

function punch(k, t, x, y) { if (k * t >= cam.k * cam.t) cam = { k, t, max: t, x: clamp(x, 200, 600), y: clamp(y, 180, 340) }; }
function dust(x, y, n = 10, dirX = 0, size = 7) {
  const p = Array.from({ length: n }, () => [rnd(-1, 1) + dirX * 1.6, rnd(.2, 1), rnd(3, size)]);
  add(24, t => { for (const [vx, vy, r] of p) { const q = Math.round(r * (1 - t / 24) + 1); disc(x + vx * t * 3.4, y - vy * t * 1.5, q, '#5d6a5f'); disc(x + vx * t * 3.4 - 1, y - vy * t * 1.5 - 1, Math.max(1, q - 2), '#9aa79c'); } });
}
function crack(x, big) {
  const L = Array.from({ length: big ? 11 : 7 }, (_, i) => { const s = i % 2 ? 1 : -1; let px = 0, py = 0; return Array.from({ length: 4 }, () => [px += s * rnd(8, big ? 34 : 20), py = clamp(py + rnd(-4, 9), 0, 30)]); });
  add(70, t => { g.globalAlpha = t > 45 ? (70 - t) / 25 : 1; for (const pts of L) { let q = [0, 0]; pts.forEach((n, i) => { line(x + q[0], GY + q[1], x + n[0], GY + n[1], 6 - i, '#0a0d0a'); if (big) line(x + q[0], GY + q[1], x + n[0], GY + n[1], Math.max(1, 2 - i * .4), GREEN); q = n; }); } g.globalAlpha = 1; }, null, 1);
}
function debris(x, y, n, c = '#3a4038') {
  const p = Array.from({ length: n }, () => [rnd(-6, 6), rnd(5, 12), rnd(4, 9) | 0]);
  add(36, t => { for (const [vx, vy, s] of p) { const py = y - vy * t + .42 * t * t; if (py < GY + 8) box(x + vx * t, py, s, s, c); } });
}
function ring(x, y, r, w, c) {
  const n = Math.ceil(r * 1.6);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, Math.round(w), c); }
}
// chớp hình gai nhọn, to theo sát thương
function impactStar(x, y, r, dirX, col) {
  const spikes = Array.from({ length: 11 }, (_, i) => [i / 11 * 6.283 + rnd(-.2, .2), rnd(.55, 1.35)]);
  add(13, t => {
    const k = ease(Math.min(1, (t + 2) / 4)), fade = t > 5 ? 1 - (t - 5) / 8 : 1;
    for (const [w, c, m] of [[11, '#050507', 1.12], [7, col, 1], [3, r < 66 ? TOXIC : '#ffffff', .72]]) for (const [a, len] of spikes) {
      const R1 = r * len * k * m * (Math.cos(a) * dirX > .4 ? 1.7 : 1), i0 = t > 4 ? R1 * (t - 4) / 9 : 0;
      line(x + Math.cos(a) * i0, y + Math.sin(a) * i0, x + Math.cos(a) * R1, y + Math.sin(a) * R1, Math.max(1, Math.round(w * fade)), c);
    }
    if (t < 5 && r >= 66) disc(x, y, Math.round(r * .2 * (1 - t / 6)), '#ffffff');
    ring(x, y, r * .6 + t * r * .14, Math.max(1, 6 - t / 2), r < 66 ? col : TOXIC);
    if (r >= 50) kirby(x, y, r * .5 * k, 6, (x | 0) + 3, fade);
  });
}
// gọi mỗi khi có đòn trúng
function impact(v, a, dmg, kind, soft) {
  const d = v.x >= a.x ? 1 : -1, y = GY - (v.alt || 0) - rnd(56, 84), big = !!kind || dmg >= 40;
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 8;
  if (soft) { impactStar(v.x - 14 * d, y, 18, d, GREEN); return 0; }
  impactStar(v.x - 14 * d, y, clamp(22 + dmg * .45, 26, 92), d, a.form === 2 ? TOXIC : GREEN);
  v.slide = kind ? d * clamp(3 + dmg * .07, 3, 11) : 0;
  dust(v.x, GY, big ? 12 : 5, d, big ? 9 : 6);
  punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y);
  shake = Math.max(shake, clamp(dmg / 6, 4, 22) | 0);
  if (dmg >= 80) { debris(v.x, GY - 6, 7); add(5, t => { g.fillStyle = `rgba(4,10,6,${.5 - t * .09})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, i % 2 ? TOXIC : '#e8ffe0'); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 60);
  return clamp(4 + dmg / 14, 4, 13) | 0;
}
function stepPower() {
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// tàn ảnh khi ra đòn: dạng 1 xanh lá, dạng 2 đen viền xanh
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['hit', 'launch', 'down', 'lose', 'win'].includes(a.an);
  if (attacking && a.ft < 9 && !stop) for (const [i, p] of [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(a.form === 2 ? 'rgb(12,20,14)' : 'rgb(58,211,79)', .22 + i * .18); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}
// hắc khí rò rỉ quanh tay chân khi tung chiêu (dạng 1 lác đác, dạng 2 dày đặc)
function handWisps(a) {
  if (!a.pose.hand || ['down', 'lose'].includes(a.an)) return; const busy = !FREE.includes(a.an), two = a.form === 2;
  if (!busy && !two) return;
  const pt = (h, k) => [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK];
  for (const [h, s] of [[a.pose.hand, 0], [a.pose.hand2, 9]]) { if (!h) continue; const [x, y] = pt(h);
    for (let i = 0; i < (two ? 4 : 2); i++) { const q = (T * 1.3 + i * 13 + s) % 26; g.globalAlpha = 1 - q / 26; disc(x + Math.sin(T / 5 + i * 2 + s) * 5, y - q, two ? 3.4 - q * .1 : 2.4 - q * .08, i % 2 ? '#0b0b0f' : GREEN); }
    if (busy && T % 3 === 0) kirby(x, y, 10, 3, T + s, .9); }
  g.globalAlpha = 1;
}
