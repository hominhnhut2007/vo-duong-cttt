// Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và tàn ảnh (cùng kiểu với hai nhân vật kia).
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
// chớp hình gai nhọn, to theo sát thương
function impactStar(x, y, r, dirX, col) {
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
// mực văng theo hướng đòn: giọt đen và giọt màu, rơi theo trọng lực
function inkSplash(x, y, d, n, col) {
  const p = Array.from({ length: n }, () => [rnd(2, 11) * d, rnd(-9, 3), rnd(4, 10) | 0, Math.random() < .35]);
  add(26, t => { for (const [vx, vy, s, c] of p) { const k = Math.max(2, Math.round(s * (1 - t / 26) / 2) * 2); pline([[x + vx * (t - 2), y + vy * (t - 2) + .35 * (t - 2) ** 2], [x + vx * t, y + vy * t + .35 * t * t]], k, c ? col : '#0d0912'); } });
}
function cutLine(x, y, d, len, col) { // vệt chém xé ngang qua người trúng đòn
  const a = rnd(-.7, .1), dx = Math.cos(a) * d, dy = Math.sin(a);
  add(12, t => { const u = ease(Math.min(1, t / 3)), w = Math.max(2, Math.round((12 - t) / 2) * 2), s = -len + 2 * len * Math.max(0, (t - 5) / 7);
    pline([[x + dx * s, y + dy * s], [x + dx * len * u, y + dy * len * u]], w + 6, col); pline([[x + dx * s, y + dy * s], [x + dx * len * u, y + dy * len * u]], w, '#ffffff'); });
}
// gọi mỗi khi có đòn trúng
function impact(v, a, dmg, kind, soft) {
  const d = v.x >= a.x ? 1 : -1, y = GY - (v.alt || 0) - rnd(62, 88), big = !!kind || dmg >= 70, col = a.form === 2 ? '#8b4fe0' : '#d6332a';
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 9;
  if (soft) { impactStar(v.x - 14 * d, y, 18, d, col); return 0; }
  if (a.form === 2 && !ult) { { const r0 = big ? 17 : 11, X = v.x - 8 * d; add(6, t => disc(X, y, r0 * (1 - t / 6), t < 3 ? '#ffffff' : '#d2adff')); } clawMark(v.x - 4 * d, y, d, big); inkSplash(v.x, y, d, big ? 14 : 6, col); }
  else { impactStar(v.x - 14 * d, y, clamp(30 + dmg * .7, 34, 120), d, col); inkSplash(v.x, y, d, big ? 22 : 9, col); cutLine(v.x, y, d, big ? 190 : 105, col); }
  v.slide = kind ? d * clamp(4 + dmg * .1, 4, 14) : d * 2.5;
  dust(v.x, GY, big ? 16 : 6, d, big ? 11 : 7);
  punch(clamp(dmg / 620, .035, .17), big ? 18 : 10, v.x, y);
  shake = Math.max(shake, clamp(dmg / 4, 6, 28) | 0);
  if (dmg >= 80 && (a.form === 1 || kind || ult)) { flash = Math.max(flash, 3); debris(v.x, GY - 6, 10); add(7, t => { g.fillStyle = `rgba(10,6,16,${.55 - t * .075})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 24; i++) { const n = i * .262 + .1, r0 = 110 + (i * 37 % 100); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 660, y + Math.sin(n) * 660, i % 3 ? 2 : 6, i % 4 ? '#fff6e0' : col); } }, null, 1); }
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
// tàn ảnh khi ra đòn
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['dash', 'hit', 'launch', 'down', 'lose', 'win'].includes(a.an);
  if (attacking && a.ft < 9 && !stop) for (const [i, p] of [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(a.form === 2 ? 'rgb(185,162,255)' : 'rgb(150,190,255)', .2 + i * .18); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}

