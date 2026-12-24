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
// dạng 2: hai mắt cháy lửa xanh, vòng lửa trước chân; tay chỉ rắc bụi sao khi đang ra chiêu
function handGlow(a) {
  if (['down', 'lose'].includes(a.an) || (a.pose.al ?? 1) < .5) return; const busy = !FREE.includes(a.an);
  if (a.pose.eyes && a.an !== 'hit') a.pose.eyes.forEach((h, i) => { const [x, y] = toStage(a, h); lick(x - (i ? -2 : 3) * a.face, y - 2, 9 + 3 * Math.sin(T * .3 + i * 2) + (a.pose.glow ? 5 : 0), 5, T, i * 3, (i ? .35 : -.5) * a.face - (a.sw || 0) * .5 * a.face); });
  if (a.form === 2 && !(a.alt > 6) && !a.pose.rot && (a.pose.hov ?? 1) > .5 && !(ult && ult.nova)) fireRing(a.x + (a.pose.x || 0) * SPRK * a.face, GY + 1, 34, T, true, a.pose.lit ? 1.5 : 1);
  if (busy && a.pose.hand) for (const [h, s] of [[a.pose.hand, 0], [a.pose.hand2, 9]]) { if (!h) continue; const [x, y] = toStage(a, h); for (let i = 0; i < 4; i++) { const q = (T * 1.1 + i * 5.5 + s) % 22; g.globalAlpha = .9 * (1 - q / 22); hcell(x + Math.sin(T / 6 + i * 2.3 + s) * (4 + q * .3) - (a.sw || 0) * q * .5 * a.face, y - q * .8, q < 9 ? 3 : 2, q < 6 ? HC.w : i % 3 === 2 ? HC.p : HC.l); } }
  g.globalAlpha = 1;
}
// dạng 2 trúng đòn: đòn thường chỉ toé vài mảnh đá và một vết cào nhỏ; chưởng (người đánh là bóng thay mặt, không có tên động tác) mới có vạch tốc độ
function impact2(v, a, d, y, dmg, kind, soft, big) {
  if (soft) { sparks(v.x - 14 * d, y, HC.l, 5); return 0; } const spell = !a.an && dmg >= 80;
  v.slide = kind ? d * clamp(3 + dmg * .07, 3, 11) : 0; dust(v.x, GY, big ? 8 : 4, d, big ? 8 : 5); punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y); shake = Math.max(shake, clamp(dmg / 6, 4, spell ? 22 : 12) | 0);
  if (spell) add(6, t => { g.fillStyle = `rgba(1,8,5,${.45 - t * .07})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 16; i++) { const n = i * .3927 + .1, r0 = 170 + (i * 37 % 110) + t * 10; line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 1.5 : 3, i % 2 ? HC.g : HC.w); } }, null, 1);
  if (kind === 'down' || kind === 'launch') crack(v.x, spell, HC.l); return clamp(4 + dmg / 14, 4, 13) | 0;
}
// chỗ trúng đòn: chùm sao nhỏ, một nhát trăng chéo. Đòn càng nặng càng to
function rend(x, y, dmg) {
  const k0 = clamp(dmg / 60, .6, 1.5), an = rnd(-.95, -.6), f = me.face; thud(clamp(dmg / 110, .1, 1)); punch(clamp(dmg / 600, .03, .12), 9, x, y); starburst(x, y, 34 * k0, 8 + dmg / 14 | 0); if (dmg >= 40) stardust(x, y, 6 + dmg / 12 | 0, 46 * k0, f * .4);
  add(11, t => { const k = ease(Math.min(1, (t + 1) / 3)), w = Math.max(0, 1 - t / 10), c = Math.cos(an) * f, s = Math.sin(an), L = 34 * k0 * k; for (const [q, h] of [[HC.m, 6], [HC.l, 3.6], [HC.w, 1.6]]) poly([[x - c * L, y - s * L], [x - s * h * w, y + c * h * w], [x + c * L, y + s * L], [x + s * h * w, y - c * h * w]], q); });
}
// khí nền dạng 2: vòng lửa xanh dưới chân, lửa mảnh và tàn xanh bay lên
function mist(a, x, y) {
  const lit = a.pose.lit ? 1 : 0; if (!(a.alt > 6) && !a.pose.rot && (a.pose.hov ?? 1) > .5) fireRing(x, GY + 1, 34, T, false, lit ? 1.5 : 1);
  g.globalAlpha = .3; for (let i = 0; i < 3; i++) lick(x + (i - 1) * 20 - (a.sw || 0) * 14 * a.face, y - 16 - i % 2 * 20, 34 + 10 * Math.sin(T * .1 + i * 2) + lit * 24, 15, T, i * 2.4, -(a.sw || 0) * .5 * a.face); g.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { const q = (T * .9 + i * 17) % 90; g.globalAlpha = .9 * (1 - q / 90); hcell(x + Math.sin(i * 2.6 + T / 26) * 40 - (a.sw || 0) * q * .4 * a.face, y - 8 - q * 1.2, q < 40 && i % 3 ? 3 : 2, i % 4 === 3 ? HC.w : i % 2 ? FG.y : FG.l); } g.globalAlpha = 1;
}
