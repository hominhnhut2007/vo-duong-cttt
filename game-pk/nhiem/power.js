// Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và tàn ảnh tốc độ (cùng kiểu với các nhân vật khác).
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 };
const HUE = f => f === 2 ? ['#ff8a1c', '#ffe6b0', '#ffffff'] : ['#7fd8ff', '#e9f8ff', '#ffffff']; // màu gió theo dạng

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
  const d = v.x >= a.x ? 1 : -1, H_ = HITDIR, alt = v.alt || 0, y = clamp(H_ ? H_.y : GY - alt - 60, GY - alt - 88, GY - alt - 22), x = v.x - 11 * d, big = !!kind || dmg >= 70, form = a.form === 2 ? 2 : 1, an = H_ ? H_.a : d > 0 ? -.1 : 3.24;
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 9;
  if (soft) { hitGio(x, y, an, 16, form); return 0; }
  hitGio(x, y, an, dmg, form, kind);
  if (a.an === 'i' && form === 2 && !kind) return 2; // Thất Ảnh: các cú dồn dập, chỉ khựng rất ngắn
  v.slide = kind ? d * clamp(4 + dmg * .1, 4, 14) : d * 2.5;
  dust(v.x, GY, big ? 16 : 6, d, big ? 11 : 7);
  punch(clamp(dmg / 620, .035, .17), big ? 18 : 10, v.x, y);
  shake = Math.max(shake, clamp(dmg / 4, 6, 28) | 0);
  if (dmg >= 80) debris(v.x, GY - 6, 10);
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 90);
  return clamp(5 + dmg / 11, 5, 17) | 0; // khựng hình: đòn càng nặng khựng càng lâu
}
function stepPower() {
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// tàn ảnh tốc độ: khi ra đòn hay chạy nhanh, để lại hai bóng mờ phía sau
function ghosts(a) {
  const h = a.trail || (a.trail = []), fast = a.an === 'run' || a.an === 'dash' || !FREE.includes(a.an) && !['hit', 'launch', 'down', 'lose', 'win'].includes(a.an);
  if (fast && !stop) for (const [i, p] of [[0, h[h.length - 6]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) < 10) continue;
    const keep = [a.x, a.pose, a.alt]; a.x = p.x; a.pose = p.pose; a.alt = p.alt; a.draw(a.form === 2 ? 'rgba(255,150,50,.6)' : 'rgb(150,225,255)', a.form === 2 ? .1 + i * .14 : .18 + i * .16); [a.x, a.pose, a.alt] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form, alt: a.alt }); if (h.length > 7) h.shift();
}
