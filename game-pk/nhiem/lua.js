/* Nhiệm dạng 1 "Hỏa Cước": thong thả, hai tay đút túi, chân nóng đỏ, gió bạc. Kèm hai nội tại dùng chung:
 *   Đà Tốc         chạy và đá trúng thì tích đà, đứng yên thì nguội. Nửa thanh: chân đỏ, chạy nhanh hơn. Đầy: cú đá nặng kế tiếp mạnh gấp rưỡi rồi về 0
 *                  (dạng 2 đầy thanh thì thành Phút Bù Giờ: địch và đạn chậm lại 3 giây, sau đó Nhiệm đuối 1,5 giây)
 *   Giác Quan Gai  bấm thủ đúng lúc địch sắp chạm: ngả người né rồi móc gót trả đòn */
const BU = 180, MET = 90;
const tieng = (n, x, v = .9, p = 1) => { if (window.AM && AM.play) AM.play(n, { x, v, p }); }; // tiếng riêng trong shared/am.js, trang thử không có thì thôi
const HURT_ = ['hit', 'launch', 'down', 'lose', 'stun'];
function pulse(a) { // chạy mỗi nhịp trận
  a.clk = (a.clk | 0) + 1; a.da = a.da || 0; const k = a.form === 2 && a.hp < 300 ? 1.5 : 1;
  if (a.an === 'run' && !a.bkx && !a.met && !a.bu) a.da += .78 * k; else if (!a.bu && (a.an === 'idle' || a.an === 'guard') && !(a.lit > 1)) a.da -= .3;
  a.da = clamp(a.da, 0, 100); if (a.decoy > 0) a.decoy--; if (a.cdX > 0) a.cdX--;
  if (a.form === 1 && a.da >= 100) { // đầy thanh: giữ chừng 1,7 giây sau khi dừng chạy, quá thì nguội dần
    if (!a.lit) { shock(a.x, GY - 40 - a.alt, 7, 54, 12, 1); word('ĐÀ TỐC!', a.x, GY - 130, 17, '#ffb04a', 34); tieng('set', a.x, .5); a.lit = 100; } else if (a.an === 'run') a.lit = 100; else if (a.lit > 1) a.lit--; } else a.lit = 0;
  if (a.form === 2) {
    if (a.da >= 100 && !a.bu && !a.met && !a.bkx && a.hp > 0) { a.bu = BU; word('PHÚT BÙ GIỜ', a.x, GY - 136, 20, '#fff2b8', 46); tieng('set', a.x, .9, .7); mach(a.x, GY - 50, 1.57, 210, 2, 4); }
    if (a.bu) { a.bu--; a.da = a.bu / BU * 100; if (!a.bu) { a.da = 0; a.met = MET; smoke(a.x, GY - 60, 8); } } else if (a.met) { a.met--; if (a.met % 12 === 0) smoke(a.x, GY - 90 - a.alt, 2); }
    if (a.bkx) untouch(a);
  }
}
const RUNS = { get 0() { return me.da >= 50 ? 5.4 : 4.6; }, get 1() { return me.bkx ? 2.5 : me.met ? 4.3 : 5.8; } }; // tốc độ chạy từng dạng, sân đấu đọc
const SLIPS = { 0: 30, get 1() { return me.warped ? 0 : 34; } };                                                     // tốc độ lướt
function strike(a, spec, tag) { // mọi cú đá đi qua đây
  const heavy = spec[0] >= 20 && spec[3] !== 'soft', full = a.form === 1 && a.da >= 100 && heavy && !ult, hp = dm.hp; a.ult = full ? 1.5 : 1; hurt(a, spec, tag); a.ult = 1; const got = dm.hp < hp;
  if (got && full) { a.da = 0; const [x, y] = HITDIR ? [HITDIR.x ?? dm.x, HITDIR.y] : uBody(); negate(); flare(x, y); word('ĐÀ TỐC x1,5', x, y - 60, 19, '#ff8a2a', 34); }
  else if (got && !ult && !a.bu && !a.met) a.da = Math.min(100, (a.da || 0) + (heavy ? 9 : 3) * (a.form === 2 && a.hp < 300 ? 1.5 : 1));
  return got;
}
function flare(x, y) { const sd = rnd(0, 99); add(13, t => { g.globalAlpha = 1 - t / 14; for (let i = 0; i < 9; i++) { const a = i * .698 + hash(sd + i) * .5, l = 40 + hash(sd + i * 3) * 80; zap(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 3, sd + i + (t >> 1), 13, ['#ff3a1a', '#1a0a10', '#1a0a10']); } g.globalAlpha = 1; }); } // sét đen viền đỏ

/* ---------- Giác Quan Gai ---------- */
function threat() { // địch sắp ra đòn trong chừng 14 khung nữa?
  if (!dm.set || ['idle', 'run', 'guard', 'jump', 'dash', 'win', ...HURT_].includes(dm.an) || Math.abs(dm.x - me.x) > 250) return 0; const m = dm.set()[dm.an], k = m && m.k; if (!k) return 0;
  let t = (k[dm.i] ? k[dm.i][0] : 0) - dm.ft; for (let j = dm.i + 1; j < k.length && t < 15; j++) { if (k[j][2] && k[j][2].hit) return 1 - t / 18; t += k[j][0]; } return 0;
}
function sense(a) { // vạch sóng trắng quanh đầu, tóc (dạng 1) hay gai chân (dạng 2) dựng đứng
  const k = threat(); a.sns = lerp(a.sns || 0, k > 0 ? 1 : 0, .4); if (a.sns < .15 || HURT_.includes(a.an)) return; const x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt - 92;
  g.globalAlpha = a.sns; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = -1.57 + s * (.45 + i * .42), P = Array.from({ length: 6 }, (_, j) => { const r = 27 + j * 4, o = Math.sin(j * 1.9 + T * .7) * 2.4; return [x + Math.cos(q) * r - Math.sin(q) * o, y + Math.sin(q) * r + Math.cos(q) * o]; }); pxl(P, 4, OUT); pxl(P, 2, '#ffffff'); }
  if (a.form === 1) for (let i = 0; i < 5; i++) needle(x - a.face * (12 - i * 5), y - 14 - (i === 2 ? 3 : 0), -1.57 - a.face * (.7 - i * .3), 10, 2.4, { m: HAIR[1], d: HAIR[3] });
  else for (let i = 0; i < 5; i++) needle(x - a.face * 15, GY - a.alt - 14 - i * 8, a.face > 0 ? 3.4 : -.26, 10, 2, NGA);
  g.globalAlpha = 1;
}
const HOOKS = { // sân đấu gọi: parry trước khi tính sát thương, skip để làm chậm một bên
  parry(a, spec, cine) {
    const m = me; if (m.hp <= 0 || over) return false; if (m.bkx) return slipAway(m, cine); if (cine) return false;
    if (m.an === 'gq' && m.i < 2) return true;
    if (m.decoy > 0 && !HURT_.includes(m.an)) { m.decoy = 0; const x = m.cX; shatter(x, GY - 56); word('HỤT', x, GY - 116, 20, '#ffffff', 30); return true; } // đòn chém trúng tàn ảnh của Đạp Gió
    if (m.an === 'guard' && m.sharp && m.t <= 9) { m.face = dm.x >= m.x ? 1 : -1; m.play('gq'); return true; }
    return false;
  },
  shield: (d, k) => [d, k], atk: () => 1,
  skip: foe => foe ? me.bu > 0 && me.clk % 5 < 2 : me.met > 0 && me.clk % 5 === 0
};
function shatter(x, y) { const p = Array.from({ length: 13 }, () => [rnd(0, 6.28), rnd(2, 8), rnd(6, 16), rnd(-.3, .3)]); add(22, t => { g.globalAlpha = 1 - t / 23; for (const [a, v, s, w] of p) { const px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + t * t * .12, q = a + w * t; tri([0, 2.2, 4.1].map(o => [px + Math.cos(q + o) * s, py + Math.sin(q + o) * s]), 'rgba(207,226,240,.55)'); pxl([[px + Math.cos(q) * s, py + Math.sin(q) * s], [px + Math.cos(q + 2.2) * s, py + Math.sin(q + 2.2) * s]], 1, '#ffffff'); } g.globalAlpha = 1; }); } // không khí vỡ như kính

/* ---------- thanh Đà Tốc dưới chân, vẽ sau người ---------- */
function extras(a) {
  if (cut || ult) return; sense(a); const x = a.x, y = GY + 9, v = a.da || 0;
  if (v > 1) { const w = 44; g.fillStyle = OUT; g.fillRect(x - w / 2 - 2 | 0, y - 1, w + 4, 6); g.fillStyle = v >= 100 || a.bu ? T % 6 < 3 ? '#ffffff' : '#ffe07a' : v >= 50 ? '#f0561a' : '#cfe2f0'; g.fillRect(x - w / 2 | 0, y + 1, w * v / 100 | 0, 2); }
  if (a.form === 1 && v >= 100 && T % 5 === 0) shock(x + rnd(-10, 10), GY - 26 - a.alt, 1, 30, 4, 1);
  if (a.form === 2) extras2(a);
}

/* ---------- sự kiện chiêu dạng 1 ---------- */
const kick2 = (x, face, pose, al = 1, alt = 0) => ghostAt(me, x, alt, face, pose, al, null);
function fire1(a, e) {
  const f = a.face, tg = dm, x = a.x, hd = HITDIR;
  if (e.rain) { // Mưa Cước: chùm tàn ảnh chân, rồi gom lại thành một chân
    const L = [[112, 106], [134, 128], [92, 84], [124, 118], [74, 68], [116, 108], [100, 94]]; add(24, t => { if (!kept(a, 'j4') || t < 4) return; const k = 1 - uq(t, 19, 24); for (let i = 0; i < 5; i++) { const [tR, kR] = L[(i * 2 + (t >> 1)) % 7]; legGhost(a, { ...a.pose, tR: lerp(100, tR, k), kR: lerp(96, kR, k), air: 0, y: 0 }, .32 + .1 * (i % 3)); } });
  }
  if (e.snap) { const X = x + 62 * f; crack(X, false); tiles(X, 5, 34); } // Đá Gối: nứt sàn dưới chân địch
  if (e.thrust) { const c = hd || { x: x + 60 * f, y: GY - 52 }, col = a.form; mach(c.x + 14 * f, c.y, f > 0 ? 0 : 3.14, 66, 1, 3); lane(x - 30 * f, c.y, c.x + 120 * f, c.y, 13, 15, col); add(26, () => { }, t => { if (t === 12) { dust(x - 20 * f, GY, 14, -f, 11); dust(x + 60 * f, GY, 14, f, 11); } }); embers(c.x, c.y, 14, f > 0 ? 0 : 3.14, .6, 12, col); } // đạp thẳng: vòng khí phụt ra sau lưng địch, bụi tới trễ
  if (e.coil) { const s = x; add(8, t => { for (let i = 0; i < 6; i++) { const q = i * 1.05 + t * .5, r = 70 - t * 7; slab(s + Math.cos(q) * r, GY - 12 + Math.sin(q) * r * .3, 4, BAC.m); } }); }
  if (e.sweep) behind(() => { // Quét Trụ: vòng lửa sát đất, gạch lật tung
    add(15, t => { const k = ease(Math.min(1, t / 8)), al = 1 - uq(t, 7, 15); g.globalAlpha = al; for (const [r, w, c] of [[92, 13, LUA[4]], [88, 9, LUA[3]], [84, 6, LUA[2]], [80, 3, LUA[0]]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, GY - 6, r * (.5 + .5 * k), r * .2 * (.5 + .5 * k), 0, f > 0 ? -.6 - 5 * k : 3.74, f > 0 ? -.6 : 3.74 + 5 * k); g.stroke(); } g.globalAlpha = 1; });
    burn(x - 84, x + 84, 30, 15); tiles(x + 40 * f, 8, 60); quake(x, 130); });
  if (e.ball) { const y0 = a.alt; add(e.ball, t => { if (kept(a, 'kj')) spikeBall(a.x + 2, GY - a.alt - 48, 14 + Math.min(12, t * 4), t * .9 * f, 1, a.da >= 50); }); a.vy = Math.max(a.vy, y0 > 150 ? 0 : 1.5); }
  if (e.axe) { // Búa Gót: giáng xuống, địch đang trên không thì bị nện thẳng xuống sàn
    if (e.got && tg.alt > 16) tg.vy = -15; a.vy = -10; const sd = rnd(0, 99); behind(() => add(12, t => { const X = a.x + 30 * f, Y = GY - a.alt - 34; g.globalAlpha = 1 - t / 13; for (const [w, c] of [[17, LUA[4]], [11, LUA[2]], [5, LUA[0]]]) tri([[X - w, Y], [X + w, Y], [X - 10 * f + (hash(sd) - .5) * 8, Y - 130 + t * 6]], c); g.globalAlpha = 1; }));
    let hit = 0; add(40, () => { }, t => { if (hit || a.alt > 0) return; hit = 1; if (!['kj', 'idle', 'run', 'jump'].includes(a.an)) return; const X = a.x + 34 * f; crack(X, true); quake(X, 150); dust(X, GY, 14, 0, 10); debris(X, GY - 6, 9); embers(X, GY - 6, 12); shake = Math.max(shake, 12); }); }
  if (e.step) { const s = e.step; add(7, t => { g.globalAlpha = 1 - t / 8; for (let i = 0; i < 3; i++) { g.strokeStyle = i ? BAC.m : '#ffffff'; g.lineWidth = 3 - i; g.beginPath(); g.ellipse(x + 10 * f, GY - 8 - i * 4, 26 + i * 7, 8 + i * 2, 0, s > 0 ? 0 : 3.14, s > 0 ? 3.14 * ease(t / 7) : 3.14 + 3.14 * ease(t / 7)); g.stroke(); } g.globalAlpha = 1; }); spikeRoll(a, 6); }
  if (e.nut) { // Xỏ Háng: bóng gai lọt giữa hai chân địch, người xoạc theo ra sau lưng
    const x0 = x, x1 = clamp(Math.abs(tg.x - x) < 270 && (tg.x - x) * f > 0 ? tg.x + 84 * f : x + 210 * f, 70, W - 70); let done = 0; trailOf(a, 6, 18, 'rgba(255,140,60,.5)'); burn(x0, x1, 28, 11, 1.2);
    add(9, t => { spikeBall(lerp(x0, x1, ease(t / 9)) + 34 * f, GY - 11, 10, t * f, 1, 0); }, t => { if (!kept(a, 'u')) return; const p = a.x; a.x = lerp(x0, x1, ease(t / 9)); if (T % 2) embers(a.x + 20 * f, GY - 4, 2, f > 0 ? 3.6 : -.5, .4, 7); if (!done && (p - tg.x) * (a.x - tg.x) <= 0 && tg.alt < 60 && tg.an !== 'down') { done = 1; HITDIR = { a: -1.57, y: GY - 30, x: tg.x }; strike(a, [16, 9999, 0, 0, 1]); HITDIR = null; word('XỎ HÁNG!', tg.x, GY - 128, 19, '#ffe07a', 34); } }); }
  if (e.back) { // giật gót: cầu gai dội ngược vào lưng địch
    const x0 = x - 26 * f, y0 = GY - 26, tx = tg.x, ty = GY - 56 - (tg.alt || 0), far = Math.abs(tx - x0) < 230; let done = 0; mach(x0, y0, f > 0 ? 3.14 : 0, 40); add(9, t => { const k = Math.min(1, t / 5); if (k < 1) { const X = lerp(x0, far ? tx : x0 - 230 * f, k), Y = lerp(y0, ty, k); spikeBall(X, Y, 11, t * 1.4, 1, 1); } }, t => { { const q = Math.min(1, t / 5), X = lerp(x0, far ? tx : x0 - 230 * f, q), Y = lerp(y0, ty, q); if (t < 5) behind(() => lane(lerp(x0, X, .4), lerp(y0, Y, .4), X, Y, 3, 8, 1, { m: LUA[2], d: LUA[4] })); } if (t === 5 && !done && far && a.hp > 0) { done = 1; HITDIR = { a: Math.atan2(ty - y0, tx - x0), y: ty, x: tx }; if (Math.abs(tg.x - tx) < 80) strike(a, [38, 9999, 7, 'down', 1]); HITDIR = null; embers(tx, ty, 14); } }); }
  if (e.turn) { a.face = -f; dust(x, GY, 5, 0, 6); }
  if (e.pillar) behind(() => { // Nghịch Thiên Cước: cột gió bốc thẳng lên theo hai gót chân
    const X = x - 26 * a.face, big = e.pillar === 2, sd = rnd(0, 99); quake(x, 100); if (big) { mach(X, GY - 120, -1.57, 74); embers(X, GY - 90, 16, -1.57, .5, 13); }
    add(big ? 26 : 14, t => { const u = t / (big ? 26 : 14), h = (big ? 300 : 130) * ease(Math.min(1, t / 6)); g.globalAlpha = (1 - u) * .9; for (let i = 0; i < 9; i++) { const o = (hash(sd + i) - .5) * (big ? 74 : 46), y1 = GY - 20 - h * (.6 + hash(sd + i * 3) * .4); pxl([[X + o, GY - 20 - h * u * .7], [X + o * .7, y1]], i % 3 ? 2 : 4, i % 3 ? BAC.m : '#ffffff'); }
      for (let k = 0; k < (big ? 6 : 3); k++) { const y = GY - 40 - k * 42 - t * 5; if (y < GY - 20 - h) continue; oval(X, y, (22 + k * 5) * (1 + u * .6), 6 + k, 0, 3, k % 2 ? LUA[2] : '#ffffff'); } g.globalAlpha = 1; }); });
  if (e.land) { dust(x, GY, 9, 0, 8); quake(x, 80); }
  if (e.mill !== undefined) { // Cối Xay Cước: hai chân làm cánh quạt, lốc lửa cuốn quanh
    if (e.mill) a.face = -a.face; a.x = clamp(a.x + 7 * (tg.x > a.x ? 1 : -1), 70, W - 70); const n = e.mill; add(9, t => { const al = 1 - t / 10; g.globalAlpha = al; for (const [r, w, c] of [[88, 12, LUA[4]], [84, 8, LUA[3]], [79, 5, LUA[1]], [96, 2, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * (1 - t / 14); g.beginPath(); const s = n * 1.3 + t * .55; g.ellipse(a.x, GY - 74, r, 19, 0, s, s + 3.6); g.stroke(); } g.globalAlpha = 1; }); if (n % 2 === 0) burn(a.x - 70, a.x + 70, 16, 12); if (n === 0) dust(a.x, GY, 10, 0, 8); }
  if (e.millEnd) { flash = 3; add(20, t => { const u = t / 20; g.globalAlpha = 1 - u; for (let k = 0; k < 6; k++) { const y = GY - 10 - k * 24, r = (40 + k * 12) * (.5 + u); for (let i = 0; i < 9; i++) { const q = i * .698 + t * .45 + k; if (Math.sin(q) > -.2) tongue(a.x + Math.cos(q) * r, y + Math.sin(q) * 7, 17 * (1 - u), 5, t + i); } } g.globalAlpha = 1; }); quake(x, 170); }
  if (e.hook) { trailOf(a, 4, 12, 'rgba(255,255,255,.55)'); mach(x + 60 * f, GY - 64, f > 0 ? 0 : 3.14, 50); }
  if (e.dodge) { shake = 4; dots(x, GY - 70, 78, a.form === 2 ? 'rgba(230,60,50,.75)' : 'rgba(255,255,255,.7)', 16); word('GIÁC QUAN GAI', x, GY - 132, 17, '#ffffff', 36, a.form === 2 ? '#b3261c' : '#33303c'); const P = a.pose; for (let i = 1; i < 4; i++) { const d = i; add(12, t => ghostAt(a, x - f * d * 9, 0, f, P, .3 * (1 - t / 12) / d, a.form === 2 ? 'rgba(80,120,255,.6)' : 'rgba(200,225,245,.6)')); } }
  if (e.gust) { // Đạp Gió: đạp vỡ không khí, để lại tàn ảnh hứng đòn thay
    const P = { ...a.pose }, alt = a.alt; a.decoy = 24; a.cX = x; shatter(x - 8 * f, GY - 40 - alt); mach(x, GY - 50 - alt, f > 0 ? 0 : 3.14, 56); add(24, t => { if (a.decoy > 0 || t < 8) ghostAt(a, x, alt, f, P, .5 * (1 - t / 25), 'rgba(207,226,240,.7)'); });
    add(9, t => { for (let i = 0; i < 6; i++) pxl([[a.x - f * (20 + i * 9 + t * 6), GY - 20 - i * 17 - a.alt], [a.x - f * (110 + i * 12), GY - 20 - i * 17 - a.alt]], 2, i % 2 ? '#ffffff' : BAC.m); }); }
  if (e.siu) { mach(x, GY - 20, -1.57, 50, a.form); let n = 0; add(17, () => { }, t => { if (a.an === 'win' && t % 4 === 0 && n < 4) { n++; a.face = -a.face; } }); }
  if (e.siuLand) { shake = 10; crack(x, false); quake(x, 160, a.form); dust(x, GY, 16, 0, 10); embers(x, GY - 10, 16, -1.57, 1.3, 9, a.form); word('SIUUU!', x, GY - 140, 34, '#ffe07a', 80); }
  if (e.breath) { // tạo dáng CR7, hít sâu: gió bị hút về chân
    say('Đồng đội? Khỏi cần.', 50); add(20, t => { for (let i = 0; i < 16; i++) { const q = i * 2.4, r = (1 - (t + i) % 14 / 14) * 120; pxl([[x + Math.cos(q) * r, GY - 40 + Math.sin(q) * r * .6], [x + Math.cos(q) * (r + 16), GY - 40 + Math.sin(q) * (r + 16) * .6]], 2, i % 3 ? BAC.m : '#ffffff'); } spikeBall(x + 26 * f, GY - 11, 10, t * .1); }); }
  if (e.solo) solo(a, f);
}
function spikeRoll(a, n) { const f = a.face; add(n, t => spikeBall(a.x + (22 + Math.sin(t * 1.2) * 8) * f, GY - 10, 9, t * .5 * f)); }

/* Một Mình Một Đội: sút cầu gai, chạy nhanh hơn bóng, đón đầu và sút tiếp bốn lần quanh địch. Cú chót hoá con nhím lửa */
const SHOTS = [ // chỗ đón bóng (bên nào, độ cao) và dáng chân: mu, má ngoài, gót, vô lê
  { p: { ...KICK, ...POCK, torso: -20, tR: 98, kR: 92, eye: 1 } }, { s: 1, h: 26, p: { ...KICK, ...BAL, air: 1, torso: -26, tR: 118, kR: 110, tL: 30, kL: -50, eye: 1 } }, { s: -1, h: 88, p: { ...KICK, ...BAL, air: 1, torso: -38, tR: 128, kR: 122, tL: 44, kL: -48, eye: 1 } },
  { s: 1, h: 4, p: { ...HEEL, ...{ torso: 30 }, eye: 1 }, back: 1 }, { s: -1, h: 118, p: { ...KICK, ...BAL, air: 1, torso: -44, tR: 96, kR: 90, tL: 50, kL: -40, eye: 1 } }];
function solo(a, f) {
  const Q = [[a.x + 30 * f, GY - 30]], links = [], N = 12, D = [23, 25, 25, 27, 46]; let i = 0, t0 = 0, from = Q[0], aim_ = uBody(), hit = 0, sp = [a.x, f, 0], end = 0; const x0 = a.x;
  mach(a.x, GY - 40, f > 0 ? 0 : 3.14, 60);
  add(66, t => { if (!kept(a, 'wi')) return;
    links.forEach(([p, q, b], n) => { g.globalAlpha = clamp(1 - (t - b) / 34, .15, 1); zap(p[0], p[1], q[0], q[1], 2, n * 7 + (t >> 2), 6, [LUA[4], n % 2 ? BAC.m : LUA[2], '#ffffff']); g.globalAlpha = 1; });
    for (let n = 1; n < 4; n++) if (t - t0 < 9) ghostAt(a, lerp(sp[0], x0, n * .13), sp[2], sp[1], SHOTS[Math.min(i, 4)].p, .2 / n, 'rgba(207,226,240,.7)'); if (!end) kick2(sp[0], sp[1], SHOTS[Math.min(i, 4)].p, 1, sp[2]);
    if (!end) { const k = Math.min(1, (t - t0) / N), m = lerp(0, 1.55, k), X = from[0] + (aim_[0] - from[0]) * m, Y = from[1] + (aim_[1] - from[1]) * Math.min(1, m), last = i === 4; spikeBall(X, Y, last ? 21 : 11, t * .9, 1, i > 1 || last); if (last) { disc(X - 7, Y - 3, 3, '#ffffff'); disc(X + 6, Y - 3, 3, '#ffffff'); slab(X - 7, Y - 3, 3, OUT); slab(X + 6, Y - 3, 3, OUT); } } },
    t => { if (!kept(a, 'wi') || end) return; const k = (t - t0) / N, m = k * 1.55, X = from[0] + (aim_[0] - from[0]) * m, Y = from[1] + (aim_[1] - from[1]) * Math.min(1, m);
      behind(() => lane(from[0], from[1], X, Y, 3, i === 4 ? 24 : 9, 1, i === 4 ? { m: LUA[2], d: LUA[4] } : BAC)); if (i === 4) embers(X, Y, 3, -1.57, 1.2, 7);
      if (!hit && m >= .95) { hit = 1; const [vx, vy] = uBody(); if (Math.abs(vx - X) < 64 && Math.abs(vy - Y) < 90) { HITDIR = { a: Math.atan2(aim_[1] - from[1], aim_[0] - from[0]), y: vy, x: vx }; strike(a, [D[i], 9999, 0, i === 4 ? 'launch' : 0, 1]); HITDIR = null; if (i < 4) dm.x = clamp(vx + (aim_[0] > from[0] ? 5 : -5), 80, W - 80); } shake = 7;
        if (i === 4) { end = 1; flash = 5; shake = 20; embers(vx, vy, 26, -1.57, 2.6, 14); quake(dm.x, 190); crack(dm.x, true); a.x = clamp(vx - 96 * f, 70, W - 70); a.face = dm.x >= a.x ? 1 : -1; return; } }
      if (k >= 1) { links.push([from, [X, Y], t]); i++; t0 = t; hit = 0; const s = SHOTS[i], side = X >= dm.x ? 1 : -1; from = [clamp(X, 50, W - 50), GY - 46 - s.h]; sp = [clamp(from[0] + side * 30, 60, W - 60), s.back ? side : -side, s.h]; aim_ = uBody(); shock(from[0], from[1], 4, 26, 6, 1); mach(from[0], from[1], side > 0 ? 3.14 : 0, 34, 1, 2); } });
  a.busy = last();
}

/* ---------- Phá Rào Âm Thanh (cảnh phim) ----------
   0 dậm gót, chân đỏ rực · 40 thời gian đứng · 54 đi dạo tay đút túi, đá nhẹ 4 cú · 122 vòng ra sau lưng · 152 đá 4 cú nữa · 220 đẩy kính · 246 chạy ra khỏi màn hình
   276 lao về, cú đá lửa · 292 im phăng phắc · 306 tám dấu giày nổ lần lượt rồi sóng âm · 400 hết */
const S = { stop: 40, a: 54, walk: 122, b: 152, glass: 220, run: 246, rush: 276, hit: 292, boom: 306, last: 334, end: 404 };
const TAPS = [leg(134, 128, -20), leg(104, 98, -28), leg(60, 56, -16), leg(118, 110, -24)], TAPY = [78, 54, 28, 64];
function startSound(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; dm.face = -f; a.alt = dm.alt = a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { kind: 'sound', t: 0, f, x0: a.x, cx: clamp(dm.x, 200, W - 200), marks: [], z: 1, C: [400, 225], quiet: 0 }; dm.x = ult.cx; $('name').textContent = 'Phá Rào Âm Thanh';
}
function soundStep() {
  const u = ult, t = ++u.t, a = me, f = u.f, near = 66; a.life++; T++;
  if (t === 1) say('Đứng yên chút nha.', 40);
  if (t < S.stop) { a.pose = mix(a.pose, { ...IDLE, ...(t < 14 ? leg(100, 10, -8) : t % 8 < 4 ? leg(30, 6, 6) : leg(48, -10, 4)), eye: 1 }, .35); if (t > 12 && t % 5 === 0) { embers(a.x + 14 * f, GY - 6, 6); shake = 5; } a.x = lerp(a.x, u.cx - f * 150, .06); }
  if (t === S.stop) { shake = 12; }
  const stroll = (x, dirF) => { const d = x - a.x; if (Math.abs(d) > 2) { a.x += clamp(d, -5.2, 5.2); a.face = dirF; a.pose = mix(a.pose, { ...IDLE, ...strollPose(t * 1.3) }, .4); return 0; } return 1; };
  const tap = (t0, side) => { const n = (t - t0) / 17 | 0, k = (t - t0) % 17, m = n + (t0 === S.b ? 4 : 0); a.face = side; if (k < 7) a.pose = mix(a.pose, { ...IDLE, ...leg(100, 14, -8) }, .3); else a.pose = mix(a.pose, { ...IDLE, ...TAPS[n] }, .7); if (k === 10) { tieng('da', u.cx, .8, 1 + m * .05); u.marks.push({ x: u.cx - side * (4 + n * 3), y: GY - TAPY[n], f: side, t, pop: 0, m }); shake = 3; } };
  if (t >= S.stop && t < S.a) stroll(u.cx - f * near, f); else if (t >= S.a && t < S.walk) { a.x = lerp(a.x, u.cx - f * near, .3); tap(S.a, f); }
  else if (t < S.b && t >= S.walk) stroll(u.cx + f * near, f); else if (t >= S.b && t < S.glass) { a.x = lerp(a.x, u.cx + f * near, .4); tap(S.b, -f); }
  else if (t >= S.glass && t < S.run) { a.face = -f; a.pose = mix(a.pose, { ...IDLE, ...STANCE, torso: -6, aB: 128, fB: 184, eye: 1 }, .22); if (t === S.glass + 8) say('Lấy đà chút.', 30); }
  else if (t >= S.run && t < S.rush) { a.face = f; a.pose = { ...IDLE, ...runPose(t * 1.6), torso: 24, eye: 1 }; a.x += f * (2 + (t - S.run) * 3.2); if (t % 2) embers(a.x, GY - 6, 3, f > 0 ? 3.6 : -.5, .5, 9); }
  if (t === S.rush) { a.x = u.cx - f * 560; a.face = f; }
  if (t >= S.rush && t < S.hit) { const k = uq(t, S.rush, S.hit) ** 1.15; a.x = lerp(u.cx - f * 560, u.cx - f * 62, k); a.pose = { ...IDLE, ...KICK, ...BAL, air: 1, torso: -34, tR: 102, kR: 98, tL: 48, kL: -56, y: -10, eye: 1 }; shake = 4 + k * 12 | 0; }
  if (t === S.hit) { a.pose = { ...IDLE, ...leg(102, 98, -40), eye: 1 }; a.x = u.cx - f * 60; u.quiet = 14; shake = 0; }
  if (t >= S.boom && t < S.last && (t - S.boom) % 3 === 0) { const m = u.marks[(t - S.boom) / 3 | 0]; if (m) { m.pop = t; HITDIR = { a: m.f > 0 ? 0 : 3.14, y: m.y, x: m.x }; hurt(a, [18, 9999, 0, 0, 1]); HITDIR = null; embers(m.x, m.y, 8, -1.57, 2.4, 9); shake = 12; dm.x = clamp(u.cx + (m.m % 2 ? 6 : -6), 80, W - 80); } }
  if (t === S.last) { tieng('sieu', u.cx, 1); flash = 12; shake = 38; HITDIR = { a: f > 0 ? -.2 : 3.34, y: GY - 56, x: dm.x }; hurt(a, [236, 9999, 18, 'launch', 1]); HITDIR = null; crack(u.cx, true); debris(u.cx, GY - 6, 24); tiles(u.cx, 14, 170); quake(u.cx, 460, 1, 40); burn(u.cx - 190, u.cx + 190, 50, 24); for (const d of [-1, 1]) dust(u.cx, GY, 20, d, 15); say(''); }
  if (t === S.last + 26) a.pose = { ...IDLE }; if (t > S.last + 14) a.pose = mix(a.pose, { ...IDLE, ...POCK }, .14); if (t === S.last + 30) say('Giờ mới nghe thấy tiếng hả?', 50);
  if (dm.hurtT) dm.hurtT--; if (t < S.stop && t % 2 || t >= S.boom) dm.step();
  if (!(t >= S.hit && t < S.boom)) { for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life); }
  if (flash) flash--; if (shake) shake--; if (cam.t > 0) cam.t--; if (sayT && !--sayT) say('');
  const Z = t < S.stop ? [lerp(a.x, u.cx, .4), 288, 1.35] : t < S.glass ? [u.cx, 314, 1.7] : t < S.run ? [a.x, 324, 2.5] : t < S.rush ? [u.cx + f * 60, 268, 1.15] : t < S.boom ? [u.cx - f * 30, 304, 1.55] : [400, 225, 1]; u.C[0] = lerp(u.C[0], Z[0], .12); u.C[1] = lerp(u.C[1], Z[1], .12); u.z = lerp(u.z, Z[2], .12);
  if (t >= S.end) { ult = null; fx = []; a.alt = 0; a.pose = { ...a.pose, x: 0, al: 1 }; a.x = clamp(a.x, 70, W - 70); a.da = 0; a.play('idle'); $('name').textContent = ''; }
}
function soundDraw() {
  const u = ult, t = u.t, a = me, f = u.f, cold = t < S.boom ? uq(t, S.stop - 8, S.stop + 4) : 0, z = Math.max(1, u.z), hw = 400 / z, hh = 225 / z, cx = clamp(u.C[0], hw, W - hw), cy = clamp(u.C[1], hh, H - hh), full = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; full('#000'); g.save(); g.translate(400 + (shake ? rnd(-shake, shake) / 2 | 0 : 0), 225 + (shake ? rnd(-shake, shake) / 3 | 0 : 0)); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(bgc, 0, 0);
  const walkBehind = t >= S.walk && t < S.b, foe = () => { (dm.drawHere || dm.draw).call(dm); g = main; g.imageSmoothingEnabled = false; };
  for (const q of fx) if (q.under) q.draw(q.t); a.hotNow = 1; if (walkBehind) a.draw(); foe(); // đang vòng ra sau lưng thì địch che trước
  if (cold) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(120,130,150,${cold})`; g.fillRect(-40, -40, W + 80, H + 80); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(30,60,110,${.38 * cold})`; g.fillRect(-40, -40, W + 80, H + 80); g.restore(); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(230,242,255,${.6 * cold})`; g.fillRect((i * 137) % W, 90 + (i * 89) % 320, 2, 2); } } // thế giới lạnh ngắt, bụi treo lơ lửng
  for (const m of u.marks) { const age = m.pop ? t - m.pop : -1; if (age > 7) continue; const p = m.pop ? age / 7 : 0, w = 1 + Math.sin(t / 4 + m.m) * .12; for (const [r, c] of [[12, LUA[4]], [9, LUA[2]], [5, LUA[0]]]) { g.globalAlpha = 1 - p; g.fillStyle = c; g.beginPath(); g.ellipse(m.x, m.y, r * .62 * w * (1 + p * 3), r * w * (1 + p * 3), .3 * m.f, 0, 6.284); g.fill(); } g.globalAlpha = 1; } // dấu giày cháy đỏ treo trên người địch
  if (!walkBehind) a.draw(); a.hotNow = 0;
  if (t >= S.rush && t < S.hit) { for (const [w, c] of [[50, LUA[4]], [34, LUA[2]], [16, LUA[0]]]) tri([[a.x + 44 * f, GY - 56], [a.x - 10 * f, GY - 56 - w * .8], [a.x - 420 * f, GY - 60], [a.x - 10 * f, GY - 56 + w * .8]], c); a.hotNow = 1; a.draw(); a.hotNow = 0; for (let i = 0; i < 3; i++) oval(a.x + (34 - i * 44) * f, GY - 56, 12, 62 - i * 9, 0, 4 - i, i ? BAC.m : '#ffffff'); }
  if (!(t >= S.hit && t < S.boom)) for (const q of fx) if (!q.under) q.draw(q.t);
  if (t >= S.last) for (let i = 0; i < 4; i++) { const r = (t - S.last - i * 5) * 24; if (r > 0 && r < 900) { g.globalAlpha = 1 - r / 900; oval(u.cx, GY - 56, r, r * .8, 0, 9 - i * 2, i % 2 ? LUA[1] : '#ffffff'); g.globalAlpha = 1; } }
  g.restore();
  if (t >= S.hit && t < S.boom) { g.globalCompositeOperation = 'saturation'; full('#808080'); g.globalCompositeOperation = 'difference'; full('#ffffff'); g.globalCompositeOperation = 'source-over'; uFocus(400 + (u.cx - cx) * z, 225 + (GY - 56 - cy) * z, 150, 40, t >> 2, '#000000'); } // im phăng phắc, âm bản
  const bar = 44 * ease(uq(t, 0, 24)) * uq(S.end - t, 0, 24); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar); g.fillRect(-60, H - bar, W + 120, bar + 60);
  if (t > S.last && t < S.last + 48) slamText('PHÁ RÀO ÂM THANH', t - S.last, uq(S.last + 48 - t, 0, 10), 372, 48);
  if (flash) full(`rgba(255,240,210,${Math.min(.7, flash / 14)})`); g.restore();
}
