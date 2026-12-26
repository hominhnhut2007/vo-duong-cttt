/* Cảnh biến hình J+K (đủ 50 nộ, không tốn năng lượng, giữ tới hết trận): chỉnh cổ áo, mắt kính loé · trời tối, sét vàng đánh trúng người · quân phục xanh cháy tan thành tro
 * · mở mắt xanh, tóc hoá bạch kim · áo choàng bung ra trước hố đen và vành kiếm vàng · đáp xuống sân, chấn văng địch. */
const CUT = { mat: 26, toi: 58, set: 74, tro: 104, mo: 134, ao: 184, dap: 200, end: 232 }, HOI = 300;
let seenCut = false;
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Cần 50 nộ', 60);
  me.ctx = 0; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0; cut = { t: 0, from: { ...IDLES[1], ...me.pose } }; seenCut = true; $('name').textContent = 'Thống Soái Tối Cao';
}
const CHINHAO = { torso: -4, head: 6, aF: 26, fF: 146, aB: 10, fB: 128 };
function cutPose(t) { // dáng thật trên sân, gọi từ Actor.step
  const C = CUT; if (me.form === 1) return mix(cut.from, { ...IDLES[1], ...CHINHAO }, smooth(clamp(t / 14, 0, 1)));
  const I = IDLES[2]; if (t < C.dap) return { ...I, torso: 6, aB: -40, fB: -10, aF: 40, fF: 60, tL: -26, kL: -60, tR: 50, kR: -20, air: true };
  const K = { ...I, torso: 18, head: -10, ...CROUCH, aB: -40, fB: 0, aF: 40, fF: 50 }; return t < C.dap + 10 ? K : mix(K, I, smooth(kq(t, C.dap + 10, C.dap + 28)));
}
function goForm2() { me.form = 2; theme(2); me.cape = 30; me.pose = { ...IDLES[2] }; me.play('idle'); }
function cutStep() {
  const t = ++cut.t, C = CUT; dark = t < C.dap ? 14 : 4; if (flash) flash--; if (shake) shake--;
  if (t === 4 || t === C.mat + 10) whoosh(); if (t === C.toi) thud(.8); if (t > C.toi && t < C.tro && t % 6 === 0) { zapSfx(); shake = Math.max(shake, 7); } if (t === C.set) { flash = 12; shake = 26; thud(1); zapSfx(); } if (t === C.tro) whoosh(); if (t === C.mo - 16) { flash = 7; thud(.7); hum(); } if (t === C.mo) { flash = 10; shake = 20; thud(1); whoosh(); } if (t > C.mo && t < C.ao && t % 9 === 0) hum();
  if (t === C.dap - 12) { fx = []; goForm2(); const h = Math.min(HOI, 1000 - me.hp); me.hp += h; me.hut = h; buttons(); }
  if (t >= C.dap - 12) { const k = kq(t, C.dap - 12, C.dap); me.alt = t < C.dap ? 330 * (1 - k * k) : 0; me.vy = 0; }
  if (t === C.dap) { flash = 7; shake = 24; blast(me.x, GY - 40, 150, PAL.vang); hurt(me, [30, 800, 20, 'launch', 1]); stop = 0; say('Quỳ xuống.', 90); }
  if (t > C.dap) dm.step(); if (t >= C.end) { cut = null; me.alt = 0; me.play('idle'); $('name').textContent = ''; }
}
function cutBack() { }
/* kiếm vàng chỉ ra ngoài, xoay thành vành */
function kiemVang(q, x, y, a, l) { const c = Math.cos(a), s = Math.sin(a), P = L => L.map(([u, w]) => [x + c * u - s * w, y + s * u + c * w]); poly(q, P([[-6, -8], [l - 14, -7], [l + 8, 0], [l - 14, 7], [-6, 8]]), '#2a1404'); poly(q, P([[-2, -4.5], [l - 15, -4], [l, 0], [-2, 0]]), '#fff6c8'); poly(q, P([[-2, 0], [l, 0], [l - 15, 4], [-2, 4.5]]), '#ffb52e'); poly(q, P([[-10, -14], [-3, -14], [-3, 14], [-10, 14]]), '#ffd84a'); poly(q, P([[-28, -3.5], [-10, -3.5], [-10, 3.5], [-28, 3.5]]), '#8e1522'); }
/* hố đen có đĩa bồi tụ, dùng cho cảnh biến hình, chiêu I và cảnh thắng */
function hoDen(q, x, y, r, t, C = ['#4a1c9a', '#ffb52e', '#fff6c8'], sau = 1, truoc = 1) {
  if (r < 3) return; const dia = (tren) => { for (let i = 0; i < 90; i++) { const n = hash(i * 3.1) * 6.283 + t * (.05 + .05 * hash(i)), d = r * (1.35 + 1.25 * hash(i + 9)), px = Math.cos(n) * d, py = Math.sin(n) * d * .26; if ((Math.sin(n) < 0) !== tren) continue; const n1 = n - .5, w = r * .022 + 1 * (1 + hash(i + 5)); poly(q, [[x + px, y + py - w - px * .12], [x + Math.cos(n1) * d, y + Math.sin(n1) * d * .26 - Math.cos(n1) * d * .12], [x + px, y + py + w - px * .12]], C[(i * 7) % 3]); } };
  if (sau) { for (const [k, c] of [[1.62, 'rgba(74,28,154,.28)'], [1.36, 'rgba(255,140,40,.35)']]) poly(q, blob(x, y, r * k, .12, t >> 2, 26), c); dia(true); }
  for (const [k, c] of [[1.2, C[1]], [1.12, C[2]], [1.03, C[1]], [1, '#050208']]) dot(q, x, y, r * k, c); if (truoc) dia(false);
}
function cutDraw() {
  const t = cut.t, C = CUT, f = me.face; if (t >= C.dap - 12) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (shake) g.translate(((hash(t) - .5) * shake) | 0, ((hash(t + 5) - .5) * shake * .6) | 0); g.imageSmoothingEnabled = false;
  if (t < C.mat) { const k = kq(t, 0, 10); g.fillStyle = `rgba(8,4,10,${.6 * k})`; g.fillRect(-40, -40, W + 80, H + 80); stamp({ ...IDLES[1], ...CHINHAO }, 1, me.x, GY, f, .5); for (let i = 0; i < 16; i++) { const q = (t * 2 + i * 23) % 90; g.globalAlpha = k * (1 - q / 90); g.fillStyle = i % 2 ? '#ffd84a' : '#ff4a2a'; g.fillRect(me.x + Math.sin(i * 2.4 + t / 9) * 44 | 0, GY - q * 1.5 | 0, 4, 6); } g.globalAlpha = 1; }
  else if (t < C.toi) { // cận mặt: kính loé
    lowres(q => { q.fillStyle = '#5a1418'; q.fillRect(-60, -60, W + 120, H + 120); rays(q, 400, 225, 16, t * .006, .14, '#7a2018'); }); const z = 4.5; stamp({ ...IDLES[1], head: 4, aF: 20, fF: 30, laugh: t > C.mat + 16 }, 1, 400 - 27 * f, 652, f, z / 2); const u = kq(t, C.mat + 8, C.mat + 18); if (u > 0 && u < 1) lowres(q => { const X = 400 + f * (-130 + 300 * u); poly(q, [[X - 14, 120], [X + 22, 120], [X - 6, 330], [X - 42, 330]], 'rgba(255,255,255,.75)'); }); g.fillStyle = `rgba(0,0,0,${kq(t, C.toi - 8, C.toi)})`; g.fillRect(-40, -40, W + 80, H + 80);
  } else if (t < C.mo) { // sét đánh, quân phục cháy thành tro
    const danh = t >= C.set, u = kq(t, C.set, C.mo); lowres(q => { q.fillStyle = danh && t < C.set + 5 ? '#fff6c8' : '#0a0610'; q.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 9; i++) { q.fillStyle = i % 2 ? '#150a20' : '#1e0e2c'; q.beginPath(); q.ellipse((i * 113 + t * (1 + i % 3)) % 980 - 90, 28 + (i % 3) * 20, 130, 34, 0, 0, 6.284); q.fill(); } if (!danh) { if (t % 8 < 4) zig(q, 90 + (t % 5) * 150, -20, 60 + (t % 4) * 190, 330, t >> 2, 5, PAL.vang, 34); } else { const w = 60 * (1 - u) + 10; for (const [k, c] of [[1.5, '#4a1c9a'], [1, '#ffb52e'], [.55, '#ffffff']]) poly(q, [[400 - w * k * 1.2, -40], [400 + w * k * 1.2, -40], [400 + w * k * .8, 420], [400 - w * k * .8, 420]], c); for (let i = 0; i < 4; i++) zig(q, 400 + (i - 1.5) * 60, -30, 400 + (i - 1.5) * 90, 420, i * 7 + (t >> 1), 5, i % 2 ? PAL.set : PAL.vang, 40); } });
    const p = { ...IDLES[1], torso: -10, head: -16, aF: 60, fF: 70, aB: -56, fB: -30, shout: 1, ...WIDE }; if (danh && t < C.set + 5) stamp(p, 1, 400, 420, f, 1, '#0a0610'); else if (!danh) stamp({ ...IDLES[1], ...CHINHAO }, 1, 400, 420, f, 1, '#1a1024'); else { const s = u > .5 ? 2 : 1; stamp({ ...p, khongAo: 1, ...(s === 2 ? { blink: 1 } : {}) }, s, 400, 420, f, 1, u < .5 && t % 6 < 3 ? 'rgba(255,236,160,.8)' : undefined); for (let i = 0; i < 60; i++) { const v = (u * 1.6 + hash(i) * .8) % 1.2; if (u < .12 || v > 1) continue; g.fillStyle = i % 3 ? '#4a6a3d' : i % 2 ? '#ffb52e' : '#1a1216'; const z = 9 * (1 - v) + 2; g.fillRect(400 + (hash(i + 40) - .5) * 130 + Math.sin(i + v * 6) * 40 * v | 0, 410 - hash(i + 80) * 170 - v * 190 | 0, z, z); } }
    if (t > C.mo - 16) { // cận mắt mở ra
      const v = kq(t, C.mo - 16, C.mo - 10); g.fillStyle = '#05030a'; g.fillRect(-40, 225 - 130 * v, W + 80, 260 * v); if (v >= 1) { g.save(); g.beginPath(); g.rect(-40, 97, W + 80, 256); g.clip(); lowres(q => { q.fillStyle = '#160824'; q.fillRect(-60, 90, W + 120, 270); rush(q, 400, 225, 22, t, 160, 60, ['#8a4af0', '#ffb52e', '#38e8ff']); }); stamp({ ...IDLES[2], khongAo: 1, head: 0, blink: t < C.mo - 7 }, 2, 400 - 60 * f, 1420, f, 6); g.restore(); if (t >= C.mo - 7) lowres(q => { for (const s of [-1, 1]) shard(q, 400 + s * 60 * 1 + 6 * f, 226, 210 * kq(t, C.mo - 7, C.mo - 2), 5, 0, '#a8f4ff'); }); } }
  } else { // áo choàng bung trước hố đen và vành kiếm
    const u = ease(kq(t, C.mo, C.mo + 16)); lowres(q => { q.fillStyle = '#0a0414'; q.fillRect(-60, -60, W + 120, H + 120); rays(q, 400, 190, 14, t * .008, .12, '#1e0c34'); rays(q, 400, 190, 14, -t * .006, .05, '#3a1a08'); hoDen(q, 400, 178, 128 * u, t); for (let i = 0; i < 12; i++) kiemVang(q, 400 + Math.cos(i * .5236 + t * .012) * 190 * u, 178 + Math.sin(i * .5236 + t * .012) * 190 * u, i * .5236 + t * .012, 64); for (let i = 0; i < 5; i++) zig(q, 400 + Math.cos(i * 1.26 + t * .1) * 150, 178 + Math.sin(i * 1.26 + t * .1) * 150, 400 + Math.cos(i * 1.26 + 1 + t * .1) * 270, 178 + Math.sin(i * 1.26 + 1 + t * .1) * 230, i + (t >> 1), 4, i % 2 ? PAL.vang : PAL.set, 26); q.fillStyle = '#12060e'; q.fillRect(-60, 404, W + 120, 90); for (let i = 0; i < 9; i++) vachNut(q, 400, 408, i, t); });
    const cape = 30 + 46 * Math.sin(kq(t, C.mo, C.mo + 20) * 3.14) + Math.sin(t / 6) * 6; stamp({ ...IDLES[2], torso: -3, head: -5 }, 2, 400, 418, f, 1, t < C.mo + 5 ? 'rgba(255,246,200,.85)' : undefined, { cape }); for (let i = 0; i < 26; i++) { const v = (t * .016 + hash(i)) % 1; g.globalAlpha = 1 - v; g.fillStyle = i % 3 ? '#ffb52e' : '#d0a8ff'; g.fillRect(200 + hash(i + 7) * 400 | 0, 420 - v * 330 | 0, 5, 5); } g.globalAlpha = 1;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); bars(kq(t, 0, 10)); if (t >= C.mo + 12) cineText('THỐNG SOÁI TỐI CAO', 400, 436, 27, '#ffe9a0', kq(t, C.mo + 12, C.mo + 20)); if (flash > 2) { g.fillStyle = `rgba(255,250,232,${Math.min(.85, flash / 11)})`; g.fillRect(0, 0, W, H); } g.restore();
}
function vachNut(q, x, y, i, t) { const n = -2.9 + i * .33, l = 300; let a = x, b = y; for (let j = 1; j < 6; j++) { const c = x + Math.cos(n) * l * j / 5 + (hash(i * 7 + j) - .5) * 40, d = y + Math.abs(Math.sin(n)) * 34 * j / 5; q.strokeStyle = j % 2 ? '#ff7a2a' : '#ffb52e'; q.lineWidth = 6 - j; q.beginPath(); q.moveTo(a, b); q.lineTo(c, d); q.stroke(); a = c; b = d; } }
