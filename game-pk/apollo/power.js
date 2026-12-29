// Lực va chạm: giật camera, chớp gai, bụi, nứt sàn, trượt người và dư ảnh (cùng kiểu với các nhân vật khác).
// Màu hiệu ứng theo bảng THEME của rig (dạng 1 nắng cam, dạng 2 lửa vàng).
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
    for (const [w, c, m] of [[11, two ? BLK : '#0d2a40', 1.12], [7, col, 1], [3, two ? '#fff0c0' : WHITE, .72]]) for (const [a, len] of spikes) {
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
  if (!ult && (soft || !BIG.includes(a.an))) { // đòn thường và nhịp nhỏ: gọn
    hitMark(v.x - 14 * d, y, soft ? 34 : clamp(40 + dmg * .12, 44, 66), d, PNOW()); if (soft) return 0; v.slide = kind ? d * clamp(3 + dmg * .07, 3, 11) : 0; dust(v.x, GY, big ? 8 : 4, d, big ? 8 : 6); punch(clamp(dmg / 1400, .02, .07), 9, v.x, y); shake = Math.max(shake, clamp(dmg / 9, 3, 12) | 0); if (kind === 'down' || kind === 'launch') crack(v.x, false, two ? RED : WIND); return clamp(4 + dmg / 16, 4, 11) | 0;
  }
  hitMark(v.x - 14 * d, y, soft ? 60 : 96, d, PNOW()); if (soft) return 0;
  embers(v.x - 10 * d, y, big ? 10 : 5, d, two ? EMBER : GOLD);
  v.slide = kind ? d * clamp(3 + dmg * .07, 3, 11) : 0;
  dust(v.x, GY, big ? 12 : 5, d, big ? 9 : 6);
  punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y);
  shake = Math.max(shake, clamp(dmg / 6, 4, 22) | 0);
  if (dmg >= 80) { debris(v.x, GY - 6, 7); add(5, t => { g.fillStyle = two && !HINH ? `rgba(30,14,2,${.5 - t * .09})` : `rgba(4,10,20,${.5 - t * .09})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, two ? (i % 2 ? RED : HINH ? '#e2fbff' : '#fff0c0') : (i % 2 ? WIND : WHITE)); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 60, two ? RED : WIND);
  return clamp(4 + dmg / 14, 4, 13) | 0;
}
function stepPower() {
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// dư ảnh khi ra đòn và khi lướt: dạng 1 xanh mờ, dạng 2 đỏ
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['hit', 'launch', 'down', 'lose', 'win'].includes(a.an), dash = a.an === 'dash';
  if (attacking && (a.ft < 9 || dash) && !stop) for (const [i, p] of dash ? [[0, h[h.length - 6]], [1, h[h.length - 4]], [2, h[h.length - 2]]] : [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(ghostTint(a), .2 + i * .14); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}
const toStage = (a, h) => [a.x + h[0] * SPRK * a.face, GY - a.alt + h[1] * SPRK];
/* Vệt múa giáo: dải sáng vàng theo đường mũi giáo đi, như quỹ đạo mặt trời. Nội suy theo góc nên xoay nhanh vẫn tròn. Càng nhiều nấc vệt càng dài, đủ 5 nấc thì trắng vàng */
function ghiVet(a) { // mỗi nhịp ghi một điểm, gọi từ Actor.step
  const L = a.tips || (a.tips = []), p = a.pose; if (!p.tip) joints(p, 2); const on = MUA.test(a.an) && !a.away && (p.sp ?? 1) > .5 && p.goc !== undefined; L.push(on ? { x: a.x + p.hand2[0] * SPRK * a.face, y: GY - a.alt + p.hand2[1] * SPRK, a: p.goc, f: a.face } : { x: 0, y: 0, f: 0 }); while (L.length > 9 + (a.heat || 0)) L.shift();
}
function vetGiao(a) {
  let L = a.tips; if (!L || !L.length) return; const p = a.pose; if (L[L.length - 1].f && p.tip) L = [...L, { x: a.x + p.hand2[0] * SPRK * a.face, y: GY - a.alt + p.hand2[1] * SPRK, a: p.goc, f: a.face }]; // nối tới đúng chỗ mũi giáo đang vẽ
  const dau = L.findIndex(v => v.f); if (dau < 0) return; L = L.slice(dau); const n = L.length; if (n < 2) return; if (HINH) return vetNuoc(L, (a.heat || 0) >= 5); const hot = (a.heat || 0) >= 5, C = HINH ? hot ? ['#34a8dc', '#8ee6f4', '#e2fbff', '#ffffff'] : ['#1b5fb8', '#2e94d8', '#8ee6f4', '#ffffff'] : hot ? ['#ffb020', '#ffe07a', '#fff8d8', '#ffffff'] : ['#f79412', '#ffc02a', '#ffe48a', '#fffbe0'];
  lowres(q => { for (let i = 1; i < n; i++) { const A = L[i - 1], B = L[i]; if (!A.f || A.f !== B.f) continue; let d = ((B.a - A.a) % 360 + 540) % 360 - 180; const go = Math.hypot(B.x - A.x, B.y - A.y); if (Math.abs(d) < 3 && go < 5) continue; const m = Math.max(1, Math.ceil(Math.abs(d) / 14));
    for (let j = 0; j < m; j++) { const at = (u, r) => { const an = (A.a + d * u) * R; return [lerp(A.x, B.x, u) + Math.sin(an) * r * A.f, lerp(A.y, B.y, u) + Math.cos(an) * r]; }, u0 = j / m, u1 = (j + 1) / m, ue = u1 + .07 / m, k0 = (i - 1 + u0) / (n - 1), k1 = (i - 1 + u1) / (n - 1), w = z => (hot ? 40 : 30) * z; q.globalAlpha = Math.min(1, k1 * 1.15);
      for (const [c, s, o] of [[C[k1 > .75 ? 1 : 0], 1, 0], [C[k1 > .6 ? 2 : 1], .6, 0], [C[3], .22, 0]]) poly(q, [at(u0, REACH + 1), at(ue, REACH + 1), at(ue, REACH - w(k1) * s), at(u0, REACH - w(k0) * s)], c); } } q.globalAlpha = 1; });
}
// hiệu ứng luôn đi theo người: vệt quét của mũi giáo, nấc Tiếng Cười / Nhiệt trên đầu, thanh Giận còn lại ở dạng 2
function handWisps(a) {
  if ((a.pose.al ?? 1) < .3) return; const x = a.x + (a.pose.x || 0) * SPRK * a.face, top = GY - a.alt - (a.form === 2 ? 160 : 142);
  if (a.form === 2) vetGiao(a);
  if (['down', 'lose', 'launch', 'win'].includes(a.an)) return;
  if (a.form === 1) { for (let i = 0; i < POP.luot; i++) { const on = i < (a.pop ?? POP.luot), px = x + (i - .5) * 13, py = top - 13; g.fillStyle = '#2a1408'; g.fillRect(px - 5, py - 4, 10, 8); g.fillStyle = on ? '#fff6c0' : 'rgba(150,120,80,.55)'; g.fillRect(px - 3, py - 2, 6, 4); } // số lượt Flash Pop
    if (a.lau) for (let i = 0; i < 3; i++) { const on = i < a.lau, px = x + (i - 1) * 15, py = top - (a.lau === 3 ? Math.abs(Math.sin(T / 6 + i)) * 4 : 0); if (on) { disc(px, py, 6, '#3a1410'); disc(px, py, 4.6, NAC[a.lau]); disc(px - 1, py - 1, 2, '#ffffff'); } else { disc(px, py, 5, 'rgba(20,10,16,.55)'); disc(px, py, 3, 'rgba(120,90,70,.6)'); } } }
  else { const w = 54, k = clamp((a.ctx ?? 100) / 100, 0, 1), px = Math.round(x - w / 2), low = k < .25 && T % 20 < 10; g.fillStyle = '#1a0a0c'; g.fillRect(px - 2, top - 2, w + 4, 8); g.fillStyle = low ? '#ffffff' : HINH ? '#1f7fd0' : '#f79412'; g.fillRect(px, top, Math.round(w * k), 4); g.fillStyle = low ? '#ffffff' : HINH ? '#8ee6f4' : '#ffe07a'; g.fillRect(px, top, Math.round(w * k), 2); for (let i = 0; i < 5; i++) { const X = px + 5 + i * 11, Y = top - 9, on = i < (a.heat || 0), full = a.heat >= 5; g.fillStyle = HINH ? '#081a34' : '#2a1408'; g.fillRect(X - 4, Y - 4, 9, 9); g.fillStyle = on ? full ? HINH ? '#ffffff' : '#fffbe0' : HINH ? '#5fd8f0' : '#ffd24a' : HINH ? 'rgba(60,110,150,.55)' : 'rgba(150,110,60,.55)'; g.fillRect(X - 2, Y - 2, 5, 5); if (on) { g.fillRect(X, Y - 5 - (full && T % 12 < 6 ? 1 : 0), 1, 11); g.fillRect(X - 5, Y, 11, 1); } } // nấc Thái Dương
 }
}
