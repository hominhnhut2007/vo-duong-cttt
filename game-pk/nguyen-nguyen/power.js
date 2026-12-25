// Luật riêng: Thủy Tích / Xích Tích, Phá Lãng, gạt đòn, Super Armor tích lửa, truy kích; và sự kiện của từng chiêu (fire).
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 };
const TMAX = a => a.xich ? 3 : 5, vform = a => a.form === 2 ? 2 : a.xich ? 3 : 1, armored = a => a.form === 2 && /^(u|wu|su|su2|i|chase)$/.test(a.an);
const tempo = a => FREE.includes(a.an) || a.an === 'win' || HURT[a.an] || a.an === 'u' && a.form === 1 ? 1 : a.form === 1 ? (a.xich ? 1.13 : 1) + .035 * (a.tich || 0) : 1 + rage(a) * .1; // khung gạt đòn giữ đúng 0,35 giây

function punch(k, t, x, y) { if (k * t >= cam.k * cam.t) cam = { k, t, max: t, x: clamp(x, 200, 600), y: clamp(y, 180, 340) }; }
function dust(x, y, n = 10, dirX = 0, size = 7) { const p = Array.from({ length: n }, () => [rnd(-1, 1) + dirX * 1.6, rnd(.2, 1), rnd(3, size)]); add(24, t => { for (const [vx, vy, r] of p) { const q = Math.round(r * (1 - t / 24) + 1); disc(x + vx * t * 3.4, y - vy * t * 1.5, q, '#6a6470'); disc(x + vx * t * 3.4 - 1, y - vy * t * 1.5 - 1, Math.max(1, q - 2), '#a9a3ae'); } }); }
function crack(x, big, glow = EMBER) {
  const L = Array.from({ length: big ? 11 : 7 }, (_, i) => { const s = i % 2 ? 1 : -1; let px = 0, py = 0; return Array.from({ length: 4 }, () => [px += s * rnd(8, big ? 34 : 20), py = clamp(py + rnd(-4, 9), 0, 30)]); });
  add(70, t => { g.globalAlpha = t > 45 ? (70 - t) / 25 : 1; for (const pts of L) { let q = [0, 0]; pts.forEach((n, i) => { line(x + q[0], GY + q[1], x + n[0], GY + n[1], 6 - i, '#0d0a0c'); if (big) line(x + q[0], GY + q[1], x + n[0], GY + n[1], Math.max(1, 2 - i * .4), glow); q = n; }); } g.globalAlpha = 1; }, null, 1);
}
function debris(x, y, n, c = '#4a4048') { const p = Array.from({ length: n }, () => [rnd(-6, 6), rnd(5, 12), rnd(4, 9) | 0]); add(36, t => { for (const [vx, vy, s] of p) { const py = y - vy * t + .42 * t * t; if (py < GY + 8) box(x + vx * t, py, s, s, c); } }); }
function ring(x, y, r, w, c) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(1, r), 0, 6.283); g.stroke(); }
function sparks(x, y, c = '#dff6ff', n = 9) { const p = Array.from({ length: n }, () => [rnd(0, 6.28), rnd(14, 46)]); add(12, t => { for (const [a, r] of p) { const q = r * ease(t / 12); line(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q, y + Math.sin(a) * q, t < 7 ? 3 : 2, c); } disc(x, y, Math.max(1, 9 - t), c); }); }
function bubble(x, y, text, col) { add(46, t => cineText(text, x, y - t * .4, 15, col, Math.min(1, (46 - t) / 12))); }

/* ---------- trúng đòn: trọng tài gọi impact(), trả về số khung khựng ---------- */
function impact(v, a, dmg, kind, soft) {
  const d = v.x >= a.x ? 1 : -1, y = GY - (v.alt || 0) - rnd(60, 86), o = me, big = !!kind || dmg >= 90; v.heavy = !soft && dmg >= 110; v.hurtT = soft ? 3 : 8;
  if (o.form === 2) { cutMark(v.x - 6 * d, y, big ? 74 : 46, o.sw2); embers(v.x, y, big ? 12 : 5, d * .7, -.3, big ? 8 : 5); if (big) darkSmoke(v.x, y + 20, 5, 1, 9); heavySfx(big ? .9 : 1.25); }
  else { drops(v.x - 10 * d, y, soft ? 4 : big ? 14 : 7, wat(o), d * .8, -.5, big ? 5 : 3.4, 20); if (!soft) splash(v.x - 10 * d, y, big ? 46 : 24, wat(o), 0); thud(soft ? .08 : clamp(dmg / 150, .15, .7)); waterSfx(soft ? 1.3 : 1, o.xich); }
  if (soft) return 0; v.slide = kind ? d * clamp(3 + dmg * .05, 3, 10) : 0; dust(v.x, GY, big ? 9 : 4, d, big ? 8 : 5); if (kind === 'down') crack(v.x, false);
  return o.hs || clamp(3 + dmg / 22, 4, 9) | 0;
}
function cutMark(x, y, r, s = 90) { const an = ((s ?? 90) - 90) * -R * me.face; add(11, t => { const k = ease(Math.min(1, (t + 1) / 3)), w = 1 - t / 11, c = Math.cos(an + 1.2), q = Math.sin(an + 1.2); for (const [h, l, col] of [[9, 1.1, BK], [6, 1, RED], [2.4, .85, HOT]]) poly([[x - c * r * k * l, y - q * r * k * l], [x - q * h * w, y + c * h * w], [x + c * r * k * l, y + q * r * k * l], [x + q * h * w, y - c * h * w]], col); }); }
function hitAt(a, tg, range, all) { const d = (tg.x - a.x) * a.face; return tg.hp > 0 && tg.an !== 'dash' && Math.abs(d) <= range && (all || d > -40) && (tg.alt || 0) - (a.alt || 0) < 150; }
/* o: chip phần sát thương khi địch đỡ; gb phá đỡ; gs đỡ cũng tích tầng; hs khung khựng; toss [vx, vy] hất đi; long choáng dài thêm (dạng 3) */
function strike(a, spec, tag = 'j', o = {}) {
  const tg = foeOf(a), hp0 = tg.hp, gd = tg.an === 'guard', near = hitAt(a, tg, spec[1], spec[4]); let [dmg, range, kb, kind, all] = spec, boom = false, fire = 0;
  if (a.form === 1) { boom = near && (a.tich || 0) >= (a.xich ? 2 : 5); /* dạng 1: đủ 5 tầng, đòn kế nổ; Xích Lưu: đòn thứ ba nổ luôn */ if (a.xich) dmg *= 1.1; } else if (a.heat > 0) { fire = a.heat; dmg *= 1 + fire * .005; }
  a.chip = o.chip || (a.xich ? .28 : .15); a.stunPlus = a.xich && o.long ? 9 : 0; a.hs = boom ? 9 : o.hs || 0;
  if (near && gd && (boom || o.gb)) { tg.play('hit'); if (o.gb) bubble(tg.x, GY - 150, 'PHÁ THỦ!', HOT); }
  if (boom) { dmg += 24; if (!kind || kind === 'soft') kind = 'stun'; }
  hurt(a, [Math.round(dmg), range, kb, kind, all], tag); a.hs = 0; a.stunPlus = 0; if (tg.hp >= hp0) return false;
  const clean = tg.an !== 'guard'; a.tichT = 420;
  if (a.form === 1) { if (boom) { a.tich = 0; a.en = Math.min(300, a.en + (a.xich ? 20 : 16)); phaLang(a, tg); } else if (clean || o.gs) a.tich = Math.min(TMAX(a), (a.tich || 0) + 1); }
  else if (fire) { a.heat = 0; embers(tg.x, GY - 80 - (tg.alt || 0), 20, a.face, -.5, 10); }
  if (clean && o.toss && !/^(guard|dash)$/.test(tg.an)) fling(tg, o.toss[0] * a.face * (1 + fire * .004), o.toss[1] * (1 + fire * .002), { bounces: 1, wall: o.wall });
  return clean;
}
function fling(tg, vx, vy, { bounces = 1, wall = 0 } = {}) { // địch bị quăng: trọng lực, nảy đất, dội tường
  let alt = tg.alt || 1, n = 0, walls = 0, done = false; const id = tg.flingId = (tg.flingId || 0) + 1, mine = me;
  add(120, () => { }, () => { if (done || tg.flingId !== id || /^(idle|run|guard|jump|dash)$/.test(tg.an)) { done = true; return; } vy -= .62; alt += vy; let x = tg.x + vx;
    if ((x <= 72 && vx < 0) || (x >= W - 72 && vx > 0)) { x = clamp(x, 72, W - 72); if (Math.abs(vx) > 4 && !walls++) { wallHit(x, GY - 60 - alt, vx > 0 ? 1 : -1, wall, mine); vy = Math.max(vy, wall ? 6.5 : 4.5); } vx *= -.36; }
    if (alt <= 0) { alt = 0; if (++n > bounces || Math.abs(vy) < 3) done = true; else { thud(.4 / n); dust(x, GY, 10, 0, 10); if (mine.form === 2) crack(x, false); vy = -vy * .5; vx *= .6; } } tg.x = x; tg.alt = alt; });
}
function wallHit(x, y, s, big, a) { // dội tường; đòn nặng thì nứt cả khung hình
  const two = a.form === 2, C = wat(a), ex = x + s * 34; thud(.9); jolt(big ? .05 : .02, s > 0 ? 0 : 180, big ? 12 : 5, big ? 300 : 180); if (two) { heavySfx(.8); embers(ex, y, 18, -s, -.4, 9); } else splash(ex, y, 70, C, 16);
  const L = Array.from({ length: big ? 13 : 6 }, (_, i) => { let an = (s > 0 ? Math.PI : 0) + rnd(-1.35, 1.35), px = ex, py = y, r = big ? rnd(30, 62) : rnd(12, 26); return [[px, py], ...Array.from({ length: big ? 4 : 3 }, () => { an += rnd(-.5, .5); return [px += Math.cos(an) * r, py += Math.sin(an) * r]; })]; });
  add(big ? 40 : 24, t => { const al = clamp(((big ? 40 : 24) - t) / 12, 0, 1); g.globalAlpha = al; for (const P of L) for (let i = 1; i < P.length; i++) if (t * 1.6 > i) { line(...P[i - 1], ...P[i], 4.5 - i * .7, '#0b0a10'); line(...P[i - 1], ...P[i], 2 - i * .3, two ? '#ffd9cf' : '#f4fdff'); } g.globalAlpha = 1; });
}
/* gạt đòn, né đạn, giáp: trọng tài gọi trước khi tính trúng */
const HOOKS = {
  parry(a, spec, isUlt) {
    const m = me, tg = foeOf(m); if (isUlt || cut || ult) return 0; const shot = a.an === undefined;
    if (m.form === 1 && m.an === 'u' && m.i === 1) { // Nghịch Lưu Chuyển: lái trượt đòn, luồn vào phản chưởng
      m.face = tg.x >= m.x ? 1 : -1; m.tich = Math.min(TMAX(m), (m.tich || 0) + 1); m.tichT = 420; m.en = Math.min(300, m.en + 7); const C = wat(m), x = m.x + 40 * m.face, y = GY - 78; splash(x, y, 62, C, 16); stroke(m, [30, -80, 70, 46, 0, 40, -200, 13]); waterSfx(1.4, m.xich); bubble(m.x, GY - 156, 'GẠT ĐÒN', C.w); m.play('pc'); return 1; }
    if (shot && m.form === 1 && m.low > 0) { stroke(m, [0, -60, 70, 14, 0, 0, 180, 8]); return 1; }
    if (shot && m.form === 2 && m.cutshot > 0) { sparks(m.x + 50 * m.face, GY - 60, EMBER, 12); darkSmoke(m.x + 50 * m.face, GY - 60, 4); heavySfx(1.5); return 1; } // Raze chém phăng đòn tầm xa
    return 0;
  },
  shield(dmg, kind) { if (!armored(me)) return [dmg, kind]; me.heat = Math.min(100, (me.heat || 0) + dmg * .7); embers(me.x, GY - 80 - me.alt, 8, 0, -.8, 6); return [dmg, 0]; }, // Super Armor: đòn ăn vào thành lửa trên lưỡi kiếm
  atk: () => 1
};

/* ---------- sự kiện của chiêu ---------- */
function streaks(a) { const x = a.x, f = a.face, y = GY - a.alt, C = wat(a), two = a.form === 2; add(10, t => { g.globalAlpha = .75 * (1 - t / 10); for (let i = 0; i < 6; i++) line(x - f * (16 + i * 8 + t * 6), y - 16 - i * 17, x - f * (96 + i * 14), y - 16 - i * 17, Math.max(.6, 3 - t / 4), two ? (i % 2 ? RED : BK) : i % 2 ? C.a : C.w); g.globalAlpha = 1; }); }
function afterImage(a, life, tint, al = .5) { const x = a.x, pose = { ...a.pose, lite: 1 }, face = a.face, alt = a.alt; add(life, t => { const k = [a.x, a.pose, a.face, a.alt]; a.x = x; a.pose = pose; a.face = face; a.alt = alt; a.draw(tint, al * (1 - t / life)); [a.x, a.pose, a.face, a.alt] = k; }, null, 1); }
const ghostTint = a => a.form === 2 ? 'rgb(74,8,14)' : a.xich ? 'rgb(238,110,50)' : 'rgb(150,214,226)';
function fire(a, e) {
  if (!e) return; const tg = foeOf(a), f = a.face, C = wat(a), d = (tg.x - a.x) * f;
  if (e.say) say(e.say); if (e.roar) { roarSfx(); rageWave(a.x, GY - 90, 120); }
  if (e.drv) a.drv = { v: e.drv[0], n: e.drv[1], n0: e.drv[1] }; if (e.close && d > 0 && d < e.close) a.drv = { v: Math.max(0, d - 78) / 6, n: 6, flat: 1 };
  if (e.rush) { a.drv = { v: e.rush[0] * (1 + rage(a) * .3), n: e.rush[1], flat: 1, stop: 1 }; streaks(a); swingSfx(1.3); dust(a.x, GY, 8, -f, 8); }
  if (e.streak) { streaks(a); afterImage(a, 14, ghostTint(a)); if (a.form === 2) { darkSmoke(a.x, GY - 50 - a.alt, 7, .6, 12); swingSfx(1.4); } else waterSfx(1.2, a.xich); }
  if (e.br) { for (const b of e.br) stroke(a, b, a.xich ? 1.12 : 1); waterSfx(rnd(.85, 1.2), a.xich); }
  if (e.vortex) { vortex(a, e.vortex + 6); waterSfx(.7, a.xich); }
  if (e.whirl) whirl(a, tg, e.whirl); if (e.coil) coil(a, e.coil); if (e.low) a.low = e.low; if (e.cutshot) a.cutshot = e.cutshot;
  if (e.swing) swingSfx(1 / e.swing);
  if (e.hop) { a.vy = Math.max(e.hop[0], a.alt > 0 ? 6.5 : 0); a.drv = { v: e.hop[1], n: e.hop[2], n0: e.hop[2], flat: 1 }; swingSfx(1.1); dust(a.x, GY, 9, 0, 9); }
  if (e.fall) a.vy = -e.fall;
  if (e.rip) { const x = a.x + 70 * f; add(11, t => { const k = ease(t / 11); g.globalAlpha = 1 - (t / 11) ** 2; for (const [w, c] of [[13, BK], [7, RED], [2, HOT]]) poly([[x + f * k * 26, GY], [x + f * (16 + k * 34) + w * (1 - k) * f, GY - 95], [x + f * k * 20, GY - 60 - 170 * k], [x + f * (8 + k * 30) - w * (1 - k) * f, GY - 95]], c); g.globalAlpha = 1; }); }
  if (e.hit) { const hit = strike(a, e.hit, 'j', e); if (hit && e.tackle) sparks(tg.x - 22 * f, GY - 78, HOT, 8); if (hit && e.jolt) jolt(e.jolt[0], f > 0 ? e.jolt[1] : 180 - e.jolt[1], e.jolt[2], e.big ? 380 : 260); if (hit && e.imp !== undefined) impactFrame(tg.x, GY - 70 - (tg.alt || 0), f > 0 ? e.imp : 180 - e.imp); if (!hit && e.big) jolt(.05, 90, 9); }
  if (e.slam) { quake(a.x + 84 * f, e.slam * (1 + rage(a) * .2), e.big); heavySfx(e.big ? .75 : 1); }
  if (e.flurry) { if (hitAt(a, tg, 200, 1) && Math.abs(d) < 200 && !/^(dash|jump)$/.test(tg.an) && (tg.alt || 0) < 70) tg.x = clamp(lerp(tg.x, a.x + 82 * f, .5), 70, W - 70); strike(a, [e.flurry, 170, 0, 'soft', 1], 'flurry', { chip: a.xich ? .62 : .42, gs: 1 }); }
  if (e.push) { const x = a.x + 78 * f, y = GY - 66 - a.alt; splash(x, y, 104, C, 22); splash(x, y, 60, C, 0); burstSfx(a.xich); const hit = strike(a, [e.push[0], e.push[1], 14, 'launch'], 'burst', { toss: a.xich ? [20, 5.5] : [15, 5], hs: 11, wall: a.xich }); if (hit) jolt(a.xich ? .05 : .025, f > 0 ? 0 : 180, a.xich ? 9 : 4, 240);
    if (a.xich) { scorch(a.x - 20 * f, clamp(a.x + 230 * f, 0, W), [FIRE.deep, FIRE.a, FIRE.w], 90); steam(x, GY - 10, 8, C, 12, 40); } }
  if (e.slip) { a.drv = { v: clamp(d - 74, 0, 260) / 4, n: 4, flat: 1 }; streaks(a); afterImage(a, 16, ghostTint(a)); }
  if (e.counter) { const hit = strike(a, [e.counter[0] * (a.xich ? 1.25 : 1), e.counter[1], 3, 'stun'], 'counter', { hs: e.hs, long: 1 }); if (hit) { const x = tg.x, y = GY - 80 - (tg.alt || 0); splash(x, y, 70, C, 16); jolt(.05, f > 0 ? 0 : 180, 6, 220); if (a.xich) { splash(x, y, 128, C, 26); steam(x, y, 16, C, 17, 42); burstSfx(1); flash = 5; } } }
  if (e.wave) { const x = a.x + 40 * f; splash(x, GY - 6, 150, C, 18, .16); splash(x, GY - 6, 90, C, 0, .2); thud(.7); waterSfx(.6, a.xich); strike(a, [44, 180, 6, 'down', 1], 'burst', { gb: 1, hs: 7 }); }
  if (e.grab) a.grab = e.grab;
  if (e.haul) { a.drv = { v: 9.5 * (1 + rage(a) * .3), n: e.haul, flat: 1, pass: 1 }; a.haul = e.haul; heavySfx(1.1); jolt(.05, 90, 8, 220); }
  if (e.chase) { a.chase = 14; darkSmoke(a.x, GY - 70 - a.alt, 12, .5, 14); whoosh(); }
  if (e.ultStart) startUlt(a);
}
/* chạy mỗi nhịp của nhân vật: đà lao, chụp cổ, kéo lê, truy kích, đồng hồ tích tầng */
function pulse(a) {
  const tg = foeOf(a), k = a.set()[a.an] && a.set()[a.an].k; for (const n of ['low', 'cutshot']) if (a[n] > 0) a[n]--; if (a.tich && --a.tichT <= 0) a.tich = 0;
  if (HURT[a.an]) { a.drv = null; a.grab = a.haul = a.chase = 0; }
  if (a.drv) { const q = a.drv, gap = (tg.x - a.x) * a.face; let v = q.v * (q.flat ? 1 : q.n / q.n0); if (!q.pass && gap > 0 && gap - 66 < v && (tg.alt || 0) - a.alt < 100) { v = Math.max(0, gap - 66); if (q.stop && k) { a.ft = k[a.i][0]; q.n = 0; } } a.x = clamp(a.x + v * a.face, 70, W - 70); if (--q.n <= 0) a.drv = null; if (a.form === 2 && v > 8 && T % 3 === 0) afterImage(a, 10, ghostTint(a), .4); }
  if (a.grab > 0) { a.grab--; const gap = (tg.x - a.x) * a.face; if (a.an === 'su' && gap > -30 && gap < 96 && (tg.alt || 0) < 70 && !/^(dash|down|launch)$/.test(tg.an) && tg.hp > 0 && (tg.pose.al ?? 1) > .3) { if (tg.an === 'guard') tg.play('hit'); const hp = tg.hp; hurt(a, [24, 140, 0, 0, 1], 'grab'); if (tg.hp < hp) { a.grab = 0; a.drv = null; tg.play('down'); sparks(tg.x, GY - 100, HOT, 10); a.play('su2'); } } }
  if (a.haul > 0) { a.haul--; if (a.an !== 'su2' || tg.an !== 'down') a.haul = 0; else { tg.face = a.face; tg.alt = 0; if (tg.t > 24) tg.t = 24; tg.x = clamp(a.x + 116 * a.face, 70, W - 70); const x = a.x + 62 * a.face; if (T % 2 === 0) embers(x, GY - 4, 4, -a.face * .6, -.9, 8); if (T % 4 === 0) { dust(x, GY, 3, -a.face, 7); jolt(.02, 90, 4, 90); } scorch(x - 12 * a.face, x, undefined, 40); if (a.x <= 72 + (a.face < 0 ? 104 : 0) || a.x >= W - 72 - (a.face > 0 ? 104 : 0)) { a.haul = 0; if (k) a.ft = k[a.i][0]; } } }
  if (a.chase > 0) { a.chase--; const s = tg.x >= a.x ? 1 : -1; a.face = s; const dx = tg.x - 70 * s - a.x, dy = Math.max(0, (tg.alt || 0) - 4) - a.alt, l = Math.hypot(dx, dy), v = 30 * (1 + rage(a) * .3); a.vy = .42; if (l <= v) { a.x = clamp(a.x + dx, 70, W - 70); a.alt = Math.max(0, a.alt + dy); a.chase = 0; if (k) a.ft = k[a.i][0]; } else { a.x = clamp(a.x + dx / l * v, 70, W - 70); a.alt = Math.max(0, a.alt + dy / l * v); } if (T % 2 === 0) { afterImage(a, 12, ghostTint(a), .5); darkSmoke(a.x, GY - 70 - a.alt, 2, .4, 10); } }
  ribbonStep(a); bladeStep(a); if (a.form === 2) dragFx(a);
}
function stepPower() { for (const a of [me, dm]) { if (a.hurtT) a.hurtT--; if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; } } if (cam.t > 0) cam.t--; }
function ghosts() { }

/* ---------- khí quanh người ---------- */
function auraBack(a) {
  if (a.form === 1) { if (a.xich && !['down', 'lose'].includes(a.an)) for (let i = 0; i < 7; i++) { const q = (T * (.7 + .3 * hash(i)) + i * 23) % 96, x = a.x + Math.sin(i * 2.6 + T / 26) * (30 - q * .12); g.globalAlpha = Math.sin(q / 96 * 3.14) * .9; cell(x, GY - a.alt - 16 - q * 1.15, i % 3 ? 2 : 3, i % 2 ? '#fb923c' : '#dc2626'); } g.globalAlpha = 1; return; }
  if (!['down', 'lose'].includes(a.an) && (a.pose.al ?? 1) > .4) { const n = 6 + rage(a) * 6 | 0, x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt; for (let i = 0; i < n; i++) { const q = (T * (1 + rage(a)) + i * 97 / n) % 97, px = x + Math.sin(i * 2.4 + T / 22) * (26 - q * .1); g.globalAlpha = .5 * (1 - q / 97); disc(px, y - 12 - q * 1.35, 7 * (1 - q / 130), i % 3 ? BK : CRIM); } for (let i = 0; i < 4; i++) { const q = (T * 1.7 + i * 27) % 106; g.globalAlpha = 1 - q / 106; cell(x + Math.sin(i * 3.1 + T / 15) * 34, y - 8 - q * 1.2, 2, i % 2 ? EMBER : RED); } g.globalAlpha = 1; }
}
function auraFront(a) {
  const al = a.pose.al ?? 1;
  if (a.form === 1) { ribbonDraw(a); const tg = foeOf(a), n = a.tich || 0, C = wat(a), m = TMAX(a), full = n >= (a.xich ? 2 : 5); if (n && tg.hp > 0 && !cut && !ult) for (let i = 0; i < m; i++) { const x = tg.x + (i - (m - 1) / 2) * 13, y = GY - (tg.alt || 0) - 152 + (full ? Math.sin(T / 4 + i) * 2 : 0); g.globalAlpha = i < n ? 1 : .3; poly([[x, y - 7], [x + 4.6, y + 1], [x + 2.6, y + 5], [x - 2.6, y + 5], [x - 4.6, y + 1]], '#0b1620'); poly([[x, y - 4.6], [x + 2.9, y + 1], [x + 1.6, y + 3.4], [x - 1.6, y + 3.4], [x - 2.9, y + 1]], i < n ? full && T % 10 < 5 ? C.w : C.a : '#3a4652'); } g.globalAlpha = 1; return; } // giọt tích tầng trên đầu địch
  if (al < .4 || ['down', 'lose'].includes(a.an)) return; if (a.eyeR) { const x = a.x + a.eyeR[0] * SPRK * a.face, y = GY - a.alt + a.eyeR[1] * SPRK, px = a._ex ?? x, py = a._ey ?? y, v = Math.hypot(x - px, y - py); if (Math.hypot(x - px, y - py) > 90) { a._ex = x; a._ey = y; } else { a._ex = lerp(px, x, .5); a._ey = lerp(py, y, .5); } if (v > 9 && v < 90) { g.globalAlpha = .8; line(px, py, x, y, 2.6, RED); line(lerp(px, x, .5), lerp(py, y, .5), x, y, 1.2, HOT); } g.globalAlpha = .1 + .05 * Math.sin(T / 9); disc(x, y, 7, RED); g.globalAlpha = 1; } // hai mắt kéo vệt đỏ
  const h = a.heat || 0; if (h > 8 && a.tipR) { const [x0, y0] = handAt(a), x1 = a.x + a.tipR[0] * SPRK * a.face, y1 = GY - a.alt + a.tipR[1] * SPRK, n = 8 + h / 6 | 0; for (let i = 0; i < n; i++) { const u = .2 + .8 * hash(i + 3), q = (T * 1.8 + i * 13) % 26; g.globalAlpha = (1 - q / 26) * Math.min(1, h / 40); cell(lerp(x0, x1, u) + Math.sin(i + T / 5) * 4, lerp(y0, y1, u) - q * 1.1, q < 9 ? 5 : 3, q < 7 ? HOT : q < 15 ? EMBER : RED); } g.globalAlpha = 1; } // lửa trên lưỡi kiếm
}
