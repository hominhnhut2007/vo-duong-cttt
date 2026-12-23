// Lê Khôi: lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và tàn ảnh (cùng kiểu với các nhân vật khác).
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 }, HAND = null;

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
// gọi mỗi khi có đòn trúng
function impact(v, a, dmg, kind, soft) {
  const d = v.x >= a.x ? 1 : -1, H_ = HITDIR, alt = v.alt || 0, y = clamp(H_ ? H_.y : GY - alt - 66, GY - alt - 92, GY - alt - 26), x = v.x - 13 * d, big = !!kind || dmg >= 40, form = a.form === 2 ? 2 : 1;
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 8;
  if (soft) { hitSam(x, GY - alt - 66, d > 0 ? -.4 : 3.5, 20, form); return 0; }
  hitSam(x, y, H_ ? H_.a : d > 0 ? -.2 : 3.34, dmg, form, kind);
  v.slide = kind ? d * clamp(3 + dmg * .09, 3, 11) : 0;
  dust(v.x, GY, big ? 12 : 5, d, big ? 9 : 6);
  punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y);
  shake = Math.max(shake, clamp(dmg / 6, 4, 22) | 0);
  if (dmg >= 80) debris(v.x, GY - 6, 7);
  if (dmg >= 140) { add(5, t => { g.fillStyle = `rgba(10,6,16,${.45 - t * .08})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, '#fff6e0'); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') { crack(v.x, dmg >= 60); crackle(v.x, dmg >= 140 ? 130 : 80, form); }
  return clamp(4 + dmg / 14, 4, 13) | 0;
}
function stepPower() {
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// tàn ảnh khi ra đòn
function ghosts(a) { // vệt chém đã theo lưỡi rìu, nên tàn ảnh chỉ còn ở lúc lao người
  const h = a.trail || (a.trail = []), attacking = a.an === 'su';
  if (attacking && a.ft < 9 && !stop) for (const [i, p] of [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(a.form === 2 ? 'rgb(255,214,90)' : 'rgb(120,200,255)', .2 + i * .18); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}

