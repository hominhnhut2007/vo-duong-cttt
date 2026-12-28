// Luật riêng của Nguyên Nguyễn: bất tử (btu), chém tan đạn (chem, luoi), Tích Thủy, Super Armor tích lửa, truy kích; và sự kiện của từng chiêu (fire).
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 };
const vform = a => a.form === 2 ? 2 : 1, armored = a => a.form === 2 && /^(u|wu|su|su2|i|i2|wi|si|chase)$/.test(a.an);
const tempo = a => a.form === 1 || FREE.includes(a.an) || a.an === 'win' || HURT[a.an] ? 1 : 1 + rage(a) * .1;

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
  else { drops(v.x - 10 * d, y, soft ? 4 : big ? 14 : 7, wat(o), d * .8, -.5, big ? 5 : 3.4, 20); if (!soft) splash(v.x - 10 * d, y, big ? 46 : 24, wat(o), 0); thud(soft ? .08 : clamp(dmg / 150, .15, .7)); waterSfx(soft ? 1.3 : 1, 0); }
  if (soft) return 0; v.slide = kind ? d * clamp(3 + dmg * .05, 3, 10) : 0; dust(v.x, GY, big ? 9 : 4, d, big ? 8 : 5); if (kind === 'down') crack(v.x, false);
  return o.hs || clamp(3 + dmg / 22, 4, 9) | 0;
}
function cutMark(x, y, r, s = 90) { const an = ((s ?? 90) - 90) * -R * me.face; add(11, t => { const k = ease(Math.min(1, (t + 1) / 3)), w = 1 - t / 11, c = Math.cos(an + 1.2), q = Math.sin(an + 1.2); for (const [h, l, col] of [[9, 1.1, BK], [6, 1, RED], [2.4, .85, HOT]]) poly([[x - c * r * k * l, y - q * r * k * l], [x - q * h * w, y + c * h * w], [x + c * r * k * l, y + q * r * k * l], [x + q * h * w, y - c * h * w]], col); }); }
function hitAt(a, tg, range, all) { const d = (tg.x - a.x) * a.face; return tg.hp > 0 && tg.an !== 'dash' && Math.abs(d) <= range && (all || d > -40) && (tg.alt || 0) - (a.alt || 0) < 150; }
/* o: chip phần sát thương khi địch đỡ; gb phá đỡ; hs khung khựng; toss [vx, vy] hất đi; wall nứt tường khi dội; nay số lần nảy đất */
function strike(a, spec, tag = 'j', o = {}) {
  const tg = foeOf(a), hp0 = tg.hp, near = hitAt(a, tg, spec[1], spec[4]); let [dmg, range, kb, kind, all] = spec, fire = 0;
  if (a.form === 2 && a.heat > 0) { fire = a.heat; dmg *= 1 + fire * .005; }
  a.chip = o.chip || 0; a.hs = o.hs || 0; if (near && o.gb) phaDo(tg);
  hurt(a, [Math.round(dmg), range, kb, kind, all], tag); a.hs = a.chip = 0; if (tg.hp >= hp0) return false;
  const clean = tg.an !== 'guard'; if (fire) { a.heat = 0; embers(tg.x, GY - 80 - (tg.alt || 0), 20, a.face, -.5, 10); }
  if (clean && o.toss && !/^(guard|dash)$/.test(tg.an)) fling(tg, o.toss[0] * a.face * (1 + fire * .004), o.toss[1] * (1 + fire * .002), { bounces: o.nay || 1, wall: o.wall });
  return clean;
}
function phaDo(tg) { if (!BOPHIM.phaThu(tg)) return; bubble(tg.x, GY - 150, 'PHÁ THỦ!', me.form === 2 ? HOT : AQUA.w); }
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
/* btu: số khung bất tử còn lại, né được mọi thứ trừ cảnh tuyệt kỹ. chem: tay hoặc kiếm đang quét, chém tan đạn thường tới người.
 * luoi: lưỡi khí của mình còn đang bay giữa hai người, đạn thường bay ngược lại đều bị nó chém nát.
 * Đạn: đòn của người đánh ảo (không có an), hoặc trúng lúc địch đứng xa hơn 170 pixel. Đòn quá nặng hay hất văng thì không tính là đạn thường. */
const HOOKS = {
  parry(a, spec, isUlt) {
    const m = me, tg = foeOf(m); if (isUlt || cut || ult) return 0;
    if (m.form === 1 && m.an === 'su' && m.i === 0 && m.btu > 0) { nuot(m); m.play('pc'); return 1; } // Hư Ảnh: đòn đi xuyên bóng nước thì phản ngay
    if (m.btu > 0) { nuot(m); return 1; }
    if ((a.an === undefined || Math.abs(tg.x - m.x) > 170) && spec[0] <= 60 && spec[3] !== 'launch' && (m.chem > 0 || m.luoi > 0)) { nuot(m, 1); return 1; }
    return 0;
  },
  shield(dmg, kind) { if (!armored(me)) return [dmg, kind]; me.heat = Math.min(100, (me.heat || 0) + dmg * .7); embers(me.x, GY - 80 - me.alt, 8, 0, -.8, 6); return [dmg, 0]; }, // Super Armor: đòn ăn vào thành lửa trên lưỡi kiếm
  atk: () => 1
};

// Tích Thủy (dạng 1): né hay chém tan một đòn thì được năng lượng, chiêu hồi nhanh hơn. Đòn nhiều nhát chỉ tính một lần mỗi 0,2 giây
function nuot(m, chem) {
  if (m.nuotT > 0) return; m.nuotT = 12; const x = m.x + 34 * m.face, y = GY - 78 - (m.alt || 0); sfxChem(m);
  if (m.form === 2) { sparks(x, y, EMBER, 10); return; }
  m.en = Math.min(300, m.en + 10); if (m.skCd > 0) m.skCd = Math.max(0, m.skCd - 22);
  const p = Array.from({ length: 7 }, () => [rnd(-46, 46), rnd(-40, 40)]); add(14, t => { const k = 1 - ease(t / 14); g.globalAlpha = .8; for (const [u, v] of p) cell(m.x + u * k, GY - 76 - (m.alt || 0) + v * k, 3, AQUA.w); g.globalAlpha = 1; });
  if (chem) splash(x, y, 34, AQUA, 6); bubble(m.x, GY - 156, 'TÍCH THỦY', AQUA.w);
}
const sfxChem = m => m.form === 2 ? swingSfx(1.5) : waterSfx(1.4);
// tốc biến: đứng ngay sang chỗ mới, chân và vệt nước tính lại từ đầu
function dich(a, x, face) { a.x = clamp(x, 70, W - 70); if (face) a.face = face; a.px = a.x; a.ropes = null; a.trail = null; a.tayCu = null; a.drv = null; a.pose = { ...a.pose, x: 0 }; }

/* ---------- sự kiện của chiêu ---------- */
function streaks(a) { const x = a.x, f = a.face, y = GY - a.alt, two = a.form === 2; add(10, t => { g.globalAlpha = (two ? .75 : .5) * (1 - t / 10); for (let i = 0; i < 6; i++) line(x - f * (16 + i * 8 + t * 6), y - 16 - i * 17, x - f * (96 + i * 14), y - 16 - i * 17, Math.max(.6, 3 - t / 4), two ? (i % 2 ? RED : BK) : i % 2 ? AQUA.a : AQUA.w); g.globalAlpha = 1; }); }
function afterImage(a, life, tint, al = .5) { const x = a.x, pose = { ...a.pose, lite: 1 }, face = a.face, alt = a.alt; add(life, t => { const k = [a.x, a.pose, a.face, a.alt]; a.x = x; a.pose = pose; a.face = face; a.alt = alt; a.draw(tint, al * (1 - t / life)); [a.x, a.pose, a.face, a.alt] = k; }, null, 1); }
const ghostTint = a => a.form === 2 ? 'rgb(74,8,14)' : 'rgb(205,232,238)';
function fire(a, e) {
  if (!e) return; const tg = foeOf(a), f = a.face, C = wat(a), d = (tg.x - a.x) * f;
  if (e.say) say(e.say); if (e.roar) { roarSfx(); rageWave(a.x, GY - 90, 120); }
  if (e.drv) a.drv = { v: e.drv[0], n: e.drv[1], n0: e.drv[1] }; if (e.close && d > 0 && d < e.close) a.drv = { v: Math.max(0, d - 78) / 6, n: 6, flat: 1 };
  if (e.lock) { a.btu = Math.max(a.btu || 0, e.lock + 3); a.drv = { v: Math.max(20, (Math.abs(tg.x - a.x) - 60) / (e.lock - 3)), n: e.lock, flat: 1, stop: 1 }; streaks(a); afterImage(a, 14, ghostTint(a)); waterSfx(1.2); } // lao khoá tới chỗ địch, bất tử suốt đường lao
  if (e.rush) { a.drv = { v: e.rush[0] * (1 + rage(a) * .3), n: e.rush[1], flat: 1, stop: 1 }; streaks(a); swingSfx(1.3); dust(a.x, GY, 8, -f, 8); }
  if (e.streak) { streaks(a); afterImage(a, 14, ghostTint(a)); if (a.form === 2) { darkSmoke(a.x, GY - 50 - a.alt, 7, .6, 12); swingSfx(1.4); } else waterSfx(1.2); }
  if (e.br) { for (const b of e.br) stroke(a, b, 1); waterSfx(rnd(.85, 1.2)); }
  if (e.btu) a.btu = e.btu; if (e.chem) a.chem = e.chem;
  if (e.swing) swingSfx(1 / e.swing);
  if (e.hop) { a.vy = Math.max(e.hop[0], a.alt > 0 ? 6.5 : 0); a.drv = { v: e.hop[1], n: e.hop[2], n0: e.hop[2], flat: 1 }; swingSfx(1.1); dust(a.x, GY, 9, 0, 9); }
  if (e.fall) a.vy = -e.fall;
  if (e.rip) { const x = a.x + 70 * f; add(11, t => { const k = ease(t / 11); g.globalAlpha = 1 - (t / 11) ** 2; for (const [w, c] of [[13, BK], [7, RED], [2, HOT]]) poly([[x + f * k * 26, GY], [x + f * (16 + k * 34) + w * (1 - k) * f, GY - 95], [x + f * k * 20, GY - 60 - 170 * k], [x + f * (8 + k * 30) - w * (1 - k) * f, GY - 95]], c); g.globalAlpha = 1; }); }
  if (e.hit) { const hit = strike(a, e.hit, 'j', e); if (hit && e.tackle) sparks(tg.x - 22 * f, GY - 78, HOT, 8); if (hit && e.jolt) jolt(e.jolt[0], f > 0 ? e.jolt[1] : 180 - e.jolt[1], e.jolt[2], e.big ? 380 : 260); if (hit && e.imp !== undefined) impactFrame(tg.x, GY - 70 - (tg.alt || 0), f > 0 ? e.imp : 180 - e.imp); if (!hit && e.big) jolt(.05, 90, 9); }
  if (e.slam) { quake(a.x + 84 * f, e.slam * (1 + rage(a) * .2), e.big); heavySfx(e.big ? .75 : 1); }
  if (e.flurry) { if (hitAt(a, tg, 200, 1) && !/^(dash|jump)$/.test(tg.an) && (tg.alt || 0) < 70) tg.x = clamp(lerp(tg.x, a.x + 82 * f, .5), 70, W - 70); strike(a, [e.flurry, 170, 0, 'soft', 1], 'flurry', { chip: .42 }); }
  if (e.push) { const x = a.x + 78 * f, y = GY - 66 - a.alt; splash(x, y, 104, C, 18); burstSfx(); const hit = strike(a, [e.push[0], e.push[1], 14, 'launch'], 'burst', { toss: [20, 5.5], hs: 11, wall: 1 }); if (hit) jolt(.04, f > 0 ? 0 : 180, 8, 240); }
  if (e.wave) { const x = a.x + 40 * f; splash(x, GY - 6, 150, C, 14, .16); thud(.7); waterSfx(.6); strike(a, [44, 180, 6, 'down', 1], 'burst', { gb: 1, hs: 7 }); }
  if (e.grab) a.grab = e.grab;
  if (e.haul) { a.drv = { v: 9.5 * (1 + rage(a) * .3), n: e.haul, flat: 1, pass: 1 }; a.haul = e.haul; heavySfx(1.1); jolt(.05, 90, 8, 220); }
  if (e.chase) { a.chase = 14; darkSmoke(a.x, GY - 70 - a.alt, 12, .5, 14); whoosh(); }
  if (e.ultStart) startUlt(a);
}
/* chạy mỗi nhịp của nhân vật: đà lao, chụp cổ, kéo lê, truy kích, đồng hồ tích tầng */
function pulse(a) {
  const tg = foeOf(a), k = a.set()[a.an] && a.set()[a.an].k; for (const n of ['btu', 'chem', 'luoi', 'nuotT']) if (a[n] > 0) a[n]--;
  if (HURT[a.an]) { a.drv = null; a.grab = a.haul = a.chase = a.btu = a.chem = 0; }
  if (a.drv) { const q = a.drv, gap = (tg.x - a.x) * a.face; let v = q.v * (q.flat ? 1 : q.n / q.n0); if (!q.pass && gap > 0 && gap - 66 < v && (tg.alt || 0) - a.alt < 100) { v = Math.max(0, gap - 66); if (q.stop && k) { a.ft = k[a.i][0]; q.n = 0; } } a.x = clamp(a.x + v * a.face, 70, W - 70); if (--q.n <= 0) a.drv = null; if (a.form === 2 && v > 8 && T % 3 === 0) afterImage(a, 10, ghostTint(a), .4); }
  if (a.grab > 0) { a.grab--; const gap = (tg.x - a.x) * a.face; if ((a.an === 'su' || a.an === 'i') && gap > -30 && gap < 96 && (tg.alt || 0) < 70 && !/^(dash|down|launch)$/.test(tg.an) && tg.hp > 0 && (tg.pose.al ?? 1) > .3) { if (tg.an === 'guard' && !BOPHIM.phaThu(tg)) { hurt(a, [24, 140, 0, 0, 1], 'grab'); a.grab = 0; a.drv = null; return; } const hp = tg.hp; hurt(a, [24, 140, 0, 0, 1], 'grab'); if (tg.hp < hp) { a.grab = 0; a.drv = null; tg.play('down'); sparks(tg.x, GY - 100, HOT, 10); a.play(a.an + '2'); } } }
  if (a.haul > 0) { a.haul--; if (a.an !== 'i2' || tg.an !== 'down') a.haul = 0; else { tg.face = a.face; tg.alt = 0; if (tg.t > 24) tg.t = 24; tg.x = clamp(a.x + 116 * a.face, 70, W - 70); const x = a.x + 62 * a.face; if (T % 2 === 0) embers(x, GY - 4, 4, -a.face * .6, -.9, 8); if (T % 4 === 0) { dust(x, GY, 3, -a.face, 7); jolt(.02, 90, 4, 90); } scorch(x - 12 * a.face, x, undefined, 40); if (a.x <= 72 + (a.face < 0 ? 104 : 0) || a.x >= W - 72 - (a.face > 0 ? 104 : 0)) { a.haul = 0; if (k) a.ft = k[a.i][0]; } } }
  if (a.chase > 0) { a.chase--; const s = tg.x >= a.x ? 1 : -1; a.face = s; const dx = tg.x - 70 * s - a.x, dy = Math.max(0, (tg.alt || 0) - 4) - a.alt, l = Math.hypot(dx, dy), v = 30 * (1 + rage(a) * .3); a.vy = .42; if (l <= v) { a.x = clamp(a.x + dx, 70, W - 70); a.alt = Math.max(0, a.alt + dy); a.chase = 0; if (k) a.ft = k[a.i][0]; } else { a.x = clamp(a.x + dx / l * v, 70, W - 70); a.alt = Math.max(0, a.alt + dy / l * v); } if (T % 2 === 0) { afterImage(a, 12, ghostTint(a), .5); darkSmoke(a.x, GY - 70 - a.alt, 2, .4, 10); } }
  ribbonStep(a); bladeStep(a); if (a.form === 2) dragFx(a);
}
function stepPower() { for (const a of [me, dm]) { if (a.hurtT) a.hurtT--; if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; } } if (cam.t > 0) cam.t--; }
function ghosts() { }

/* ---------- khí quanh người ---------- */
function auraBack(a) {
  if (a.form === 1) return;
  if (!['down', 'lose'].includes(a.an) && (a.pose.al ?? 1) > .4) { const n = 6 + rage(a) * 6 | 0, x = a.x + (a.pose.x || 0) * SPRK * a.face, y = GY - a.alt; for (let i = 0; i < n; i++) { const q = (T * (1 + rage(a)) + i * 97 / n) % 97, px = x + Math.sin(i * 2.4 + T / 22) * (26 - q * .1); g.globalAlpha = .5 * (1 - q / 97); disc(px, y - 12 - q * 1.35, 7 * (1 - q / 130), i % 3 ? BK : CRIM); } for (let i = 0; i < 4; i++) { const q = (T * 1.7 + i * 27) % 106; g.globalAlpha = 1 - q / 106; cell(x + Math.sin(i * 3.1 + T / 15) * 34, y - 8 - q * 1.2, 2, i % 2 ? EMBER : RED); } g.globalAlpha = 1; }
}
function auraFront(a) {
  const al = a.pose.al ?? 1;
  if (a.form === 1) return ribbonDraw(a);
  if (al < .4 || ['down', 'lose'].includes(a.an)) return; if (a.eyeR) { const x = a.x + a.eyeR[0] * SPRK * a.face, y = GY - a.alt + a.eyeR[1] * SPRK, px = a._ex ?? x, py = a._ey ?? y, v = Math.hypot(x - px, y - py); if (Math.hypot(x - px, y - py) > 90) { a._ex = x; a._ey = y; } else { a._ex = lerp(px, x, .5); a._ey = lerp(py, y, .5); } if (v > 9 && v < 90) { g.globalAlpha = .8; line(px, py, x, y, 2.6, RED); line(lerp(px, x, .5), lerp(py, y, .5), x, y, 1.2, HOT); } g.globalAlpha = .1 + .05 * Math.sin(T / 9); disc(x, y, 7, RED); g.globalAlpha = 1; } // hai mắt kéo vệt đỏ
  const h = a.heat || 0; if (h > 8 && a.tipR) { const [x0, y0] = handAt(a), x1 = a.x + a.tipR[0] * SPRK * a.face, y1 = GY - a.alt + a.tipR[1] * SPRK, n = 8 + h / 6 | 0; for (let i = 0; i < n; i++) { const u = .2 + .8 * hash(i + 3), q = (T * 1.8 + i * 13) % 26; g.globalAlpha = (1 - q / 26) * Math.min(1, h / 40); cell(lerp(x0, x1, u) + Math.sin(i + T / 5) * 4, lerp(y0, y1, u) - q * 1.1, q < 9 ? 5 : 3, q < 7 ? HOT : q < 15 ? EMBER : RED); } g.globalAlpha = 1; } // lửa trên lưỡi kiếm
}
