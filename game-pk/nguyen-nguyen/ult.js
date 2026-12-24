/* ---------- Cornered Burst: biến Berserk ----------
 * 0 gục xuống lấy đà · 34 gồng, hơi đỏ dồn vào · 54 nổ aura, hất văng · 54-104 giáp đen bọc từ chân lên · 104 cận mắt đỏ · 134 rút đại kiếm giơ thẳng · 156 vác lên vai · 204 hết */
const CUT = { bow: 34, burst: 54, wear: 104, eye: 134, draw: 158, end: 206 };
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Chưa đầy thanh Nộ', 60); me.en -= r.cost;
  const syn = (me.tich || 0) >= (me.xich ? 2 : 4); me.alt = me.vy = 0; me.drv = null; me.pose = { ...me.pose, x: 0 }; me.play('idle'); cut = { t: 0, syn, from: me.xich ? 3 : 1 }; fx = []; buf = null; roarSfx();
  if (Math.abs(dm.x - me.x) < 96) { dm.x = clamp(me.x + 96 * me.face, 70, W - 70); if (Math.abs(dm.x - me.x) < 90) me.x = clamp(dm.x - 96 * me.face, 70, W - 70); } $('name').textContent = 'Berserk';
}
function goForm2() { Object.assign(me, { form: 2, xich: 0, tich: 0, heat: 0, tips: [], trail: null, ap: 0, enK: 1 }); me.sp = null; me.pose = { ...ARMOR, sv: 0, rest: 0, sa: 150 }; me.play('idle'); }
const BOW = { torso: 40, head: 26, aF: 6, fF: 30, aB: -6, fB: 20, palm: 0, ...DEEP };
function cutPose(t) {
  if (t < CUT.bow) return { ...IDLE, ...BOW, torso: 40 + Math.sin(t / 5) * 2, blink: 1 };
  if (t < CUT.burst) return { ...IDLE, ...BOW, torso: 44 + rnd(-1, 1), aF: 34, fF: 124, aB: 26, fB: 112, fist: 1, glow: t > CUT.bow + 8, x: rnd(-3, 3) };
  const base = { ...ARMOR, rest: 0, sv: 0 };
  if (t < CUT.wear) return { ...base, torso: -14, head: -16, aF: 26, fF: 62, aB: -62, fB: -30, shout: 1, glow: 1, ...STEP };
  if (t < CUT.eye) return { ...base, torso: 16, head: 4, aF: 10, fF: 40, aB: -20, fB: 16, glow: 1, ...CROUCH };
  if (t < CUT.draw) { const u = ease(clamp((t - CUT.eye) / 10, 0, 1)); return { ...base, sv: t > CUT.eye + 4 ? 1 : 0, torso: lerp(16, -8, u), aF: lerp(10, 150, u), fF: lerp(40, 172, u), aB: -36, fB: -4, sa: 180, glow: 1, ...STEP }; }
  const u = ease(clamp((t - CUT.draw) / 12, 0, 1)); return { ...ARMOR, sa: lerp(180, 244, u), rest: u, aF: lerp(150, 20, u), fF: lerp(172, 118, u), torso: lerp(-8, 10, u), glow: 1 };
}
function cutStep() {
  const t = ++cut.t; dark = 14; if (flash) flash--; if (shake) shake--; const x = me.x;
  if (t < CUT.burst && t % 5 === 0) { embers(x + rnd(-30, 30), GY - 4, 2, 0, -1.2, 6); darkSmoke(x + rnd(-24, 24), GY - 8, 1, 1.4, 8); }
  if (t === CUT.bow) { thud(.6); crack(x, false, RED); }
  if (t === CUT.burst) { flash = 14; rageWave(x, GY - 84, 330); rageWave(x, GY - 84, 190); quake(x, 230, true); heavySfx(.7); roarSfx(); jolt(.1, 90, 16, 420); impactFrame(x, GY - 84, 90);
    const syn = cut.syn, tg = dm, near = Math.abs(tg.x - x) < 330; if (near && tg.hp > 0) { if (syn) { phaLang(me, tg); if (tg.an === 'guard') tg.play('hit'); } if (tg.an !== 'down' || !syn) hurt(me, [syn ? 70 : 44, 340, syn ? 0 : 12, syn ? 'stun' : 'launch', 1], 'burst'); if (!syn && tg.an !== 'guard') fling(tg, (tg.x >= x ? 1 : -1) * 11, 10); } stop = 0; goForm2(); }
  if (t > CUT.burst && t < CUT.wear) { const y = revealY(t); if (t % 2 === 0) embers(x + rnd(-34, 34), y, 2, 0, -.4, 5); if (t % 11 === 0) { thud(.3); tick2(1.2); } }
  if (t === CUT.wear) { tick2(.8); thud(.6); } if (t === CUT.eye + 5) { swingSfx(.7); tick2(.6); flash = 6; darkSmoke(x + 20 * me.face, GY - 190, 14, .5, 16); rageWave(x + 20 * me.face, GY - 210, 110); }
  if (t === CUT.draw + 10) { heavySfx(.85); jolt(.05, 90, 9, 260); crack(x, true, RED); dust(x, GY, 14, 0, 9); say('BERSERK', 60); }
  if (t >= CUT.end) { cut = null; $('name').textContent = ''; me.pose = { ...ARMOR }; }
}
function tick2(p) { if (!audioCtx('khop', 60)) return; for (const f of [520, 830, 1370]) tone('square', f * p, f * p * .9, .05, .002, .12); nz('highpass', 2800, 1800, .8, .2, .002, .06); }
const revealY = t => GY - 178 * clamp((t - CUT.burst - 4) / (CUT.wear - CUT.burst - 8), 0, 1); // vạch giáp bọc từ chân lên
function cutBack() {
  if (!cut) return; const t = cut.t, x = me.x, k = clamp((t - 14) / 40, 0, 1) * clamp((CUT.end - t) / 20, 0, 1); if (k <= 0) return; const w = (t < CUT.burst ? 40 : 86) * k + Math.sin(t / 3) * 7;
  for (const [q, c, al] of [[1.5, BK, .5], [1, CRIM, .5], [.5, RED, .4]]) { g.globalAlpha = al * k; poly([[x - w * q, GY], [x - w * q * .55, GY - 260], [x - w * q * .2, -20], [x + w * q * .2, -20], [x + w * q * .55, GY - 260], [x + w * q, GY]], c); }
  for (let i = 0; i < 22; i++) { const q = (t * (3 + i % 3) + i * 31) % 260; g.globalAlpha = k * (1 - q / 260); cell(x + Math.sin(i * 2.3 + t / 16) * (w + 10), GY - q, i % 3 ? 4 : 6, i % 3 === 0 ? BK : i % 2 ? RED : EMBER); } g.globalAlpha = 1;
}
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 50 * k); g.fillRect(0, H - 50 * k, W, 50 * k); }
function cutDraw() {
  const t = cut.t, x = me.x; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (t > CUT.burst && t < CUT.wear) { const y = revealY(t); for (let i = 0; i < 14; i++) { const q = 1 - ((t * .06 + i * .13) % 1), an = i * 2.4; g.globalAlpha = 1 - q; const px = x + Math.cos(an) * q * 130, py = y + Math.sin(an) * q * 60, r = 5 + i % 3 * 3; poly([[px - r, py], [px, py - r * .7], [px + r, py + 1], [px, py + r * .7]], i % 3 ? '#20232d' : '#4d5566'); } g.globalAlpha = 1; line(x - 46, y, x + 46, y, 5, RED); line(x - 40, y, x + 40, y, 2, HOT); } // mảnh giáp bay vào ghép dần
  if (t >= CUT.wear && t < CUT.eye) { const q = t - CUT.wear, k = clamp(q / 5, 0, 1) * clamp((CUT.eye - t) / 4, 0, 1); g.fillStyle = `rgba(3,2,4,${.94 * k})`; g.fillRect(0, 0, W, H); const z = 5 + q * .03, lit = clamp((q - 8) / 5, 0, 1); g.globalAlpha = k; stamp({ ...ARMOR, sv: 0, rest: 0, torso: 0, head: 0, aF: 0, fF: 20, aB: 0, fB: 20, glow: lit > .5 ? 1 : 0, blink: lit <= .1 ? 1 : 0 }, 2, 400 - 20 * z * me.face, 225 + 100.5 * z, me.face, z); g.globalAlpha = 1;
    if (lit > 0) { const e = ease(lit); g.globalAlpha = k * (1 - clamp((q - 20) / 10, 0, 1)); for (const s of [-1, 1]) { poly([[400, 218], [400 + s * 430 * e, 223], [400, 229]], RED); poly([[400, 221], [400 + s * 330 * e, 223], [400, 226]], HOT); } g.globalAlpha = 1; } }
  if (t > CUT.eye + 4 && t < CUT.eye + 16) { const k = 1 - (t - CUT.eye - 4) / 12, X = x + 24 * me.face; g.globalAlpha = k; poly([[X - 16 * k, GY - 120], [X, -10], [X + 16 * k, GY - 120]], RED); poly([[X - 6 * k, GY - 120], [X, -10], [X + 6 * k, GY - 120]], HOT); g.globalAlpha = 1; }
  bars(clamp(t / 14, 0, 1) * clamp((CUT.end - t) / 12, 0, 1)); if (t > 6 && t < CUT.burst) cineText('Đủ rồi…', 400, 432, 20, '#ffd9cf', clamp((t - 6) / 8, 0, 1));
  if (t >= CUT.draw + 8) { const u = clamp((t - CUT.draw - 8) / 5, 0, 1), o = clamp((CUT.end - t) / 10, 0, 1); cineText('BERSERK', 400, 150, 66 + 40 * (1 - u), '#ff3a3f', u * o); if (cut.syn) cineText('PHÁ LÃNG KÍCH NỔ', 400, 178, 15, '#ffe2cc', u * o); } g.restore();
}

/* ---------- ECLIPSE (3 vạch, S+I) ----------
 * 0 chỉ còn đôi mắt đỏ, gầm · 58 lao tới chém hất lên trời · 112, 140, 168 ba nhát chéo · 206 hiện ra trên đầu địch, giơ kiếm · 236 bổ xuống · 250 cắm đất nổ đỏ cả sân · 300 giáp vỡ, sang Xích Lưu · 350 hết */
const UT = { eyes: 48, up: 60, cuts: [112, 140, 168], over: 200, fall: 234, slam: 242, shed: 300, end: 352 }, UD = [60, 50, 50, 50, 150]; // tổng 360 như các tuyệt kỹ khác
const SKY = 178;
function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1; ult = { t: 0, a, f, px: 0 }; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; KICK = IMP = null; say(''); $('name').textContent = 'ECLIPSE'; me.alt = me.vy = 0; me.drv = null; me.grab = me.haul = me.chase = 0;
  me.x = clamp(400 - 220 * f, 90, W - 90); me.face = f; dm.face = -f; dm.x = clamp(400 + 130 * f, 110, W - 110); dm.alt = 0; ult.fx = dm.x; if (dm.hp > 0) dm.play('hit'); roarSfx();
}
function ultHit(i, kind = 0) { const u = ult; u.a.hs = 1; hurt(u.a, [UD[i], 2000, 0, kind, 1], 'ult'); u.a.hs = 0; stop = 0; }
const CUTS = [[-1, 1, 38], [1, 1, -38], [-1, -1, -16]]; // [từ phía nào, hướng, góc nghiêng]
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over;
  if (t < UT.slam) { dm.x = u.fx; if (alive && !['hit', 'launch', 'down'].includes(dm.an)) dm.play('hit'); } // địch bị khoá tại chỗ suốt cảnh
  if (t === 26) heavySfx(.6);
  if (t < UT.eyes) me.pose = { ...ARMOR, torso: 14, head: t > 24 ? -14 : 8, shout: t > 24 ? 1 : 0, glow: 1 };
  else if (t < UT.up) { const k = clamp((t - UT.eyes) / 10, 0, 1); me.x = lerp(400 - 220 * f, dm.x - 84 * f, ease(k)); me.pose = { ...ARMOR, ...LUNGE, ...DRAG }; if (t % 2 === 0) afterImage(me, 14, ghostTint(me)); dragFx(me); if (t === UT.eyes) { swingSfx(1.2); streaks(me); } }
  else if (t < UT.cuts[0] - 6) me.pose = mix(me.pose, { ...ARMOR, torso: -18, head: -10, aF: 142, fF: 166, sa: 188, ...HOLD, ...STEP }, t < UT.up + 3 ? .75 : .3);
  if (t === UT.up && alive) { ultHit(0); jolt(.07, -90, 12); impactFrame(dm.x, GY - 90, -80); heavySfx(1); crack(dm.x, true, RED); }
  if (t > UT.up && alive) { if (t < UT.slam) { if (!['hit', 'launch'].includes(dm.an)) dm.play('hit'); dm.alt = t < UT.fall ? lerp(dm.alt, SKY, .12) + Math.sin(t / 6) * .6 : lerp(SKY, 0, ease(clamp((t - UT.fall) / 8, 0, 1)) ** 1.4); } }
  const i = UT.cuts.indexOf(t); if (i >= 0) { if (alive) ultHit(1 + i); jolt(.06, CUTS[i][2], 11, 240); impactFrame(dm.x, GY - 80 - dm.alt, CUTS[i][2] * f); swingSfx(1.25); heavySfx(1.25); embers(dm.x, GY - 80 - dm.alt, 16, 0, -.2, 9); }
  if (t >= UT.cuts[0] - 6 && t < UT.over) { me.pose = { ...ARMOR, al: 0 }; me.alt = SKY + 40; me.x = dm.x; }
  if (t >= UT.over && t < UT.slam) { me.x = dm.x - 46 * f; me.face = f; const k = clamp((t - UT.over) / 16, 0, 1), d = clamp((t - UT.fall) / 6, 0, 1); me.alt = lerp(SKY + 88, 0, ease(clamp((t - UT.fall) / 8, 0, 1)) ** 1.4); me.pose = mix({ ...ARMOR, air: true, torso: -20, head: 10, aF: 140, fF: 170, sa: lerp(300, 226, ease(k)), ...HOLD, tL: -10, kL: -78, tR: 54, kR: -40, fL: 30, fR: 30, al: k, glow: 1, shout: 1 }, { ...ARMOR, ...SLAM1, air: d < .9 }, ease(d)); if (t === UT.over + 4) roarSfx(); if (t === UT.fall) swingSfx(.55); }
  if (t === UT.slam) { me.alt = 0; me.pose = { ...ARMOR, ...SLAM1 }; dm.alt = 0; if (alive) { ultHit(4, 'launch'); } dm.alt = 0; if (dm.hp > 0) dm.play('down'); flash = 20; jolt(.14, 90, 24, 700); impactFrame(dm.x, GY - 40, 90); heavySfx(.55); quake(dm.x, 420, true); rageWave(dm.x, GY - 30, 460); embers(dm.x, GY - 10, 40, 0, -1.2, 14); }
  if (t > UT.slam && t < UT.slam + 40 && t % 4 === 0) { const x = dm.x + rnd(-330, 330); quakeSpike(x); }
  if (t > UT.slam && t < UT.shed) me.pose = { ...ARMOR, ...SLAM1, torso: 40 + Math.sin(t / 5) * 2, head: 4 };
  if (t === UT.shed) { shedArmor(me); }
  if (t > UT.shed) me.pose = mix({ ...IDLE, ...BOW }, me.base(), ease(clamp((t - UT.shed - 12) / 34, 0, 1)));
  if (flash) flash--; if (shake) shake--; if (sayT && !--sayT) say(''); dm.step(); stepPower(); ribbonStep(me); bladeStep(me);
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; me.x = clamp(me.x, 70, W - 70); me.play('idle'); say('Xích Lưu', 60); $('name').textContent = ''; }
}
function quakeSpike(x) { add(20, t => { const h = 90 * Math.sin(Math.min(1, t / 6) * 1.57) * (1 - t / 20); poly([[x - 11, GY + 2], [x + 3, GY - h - 8], [x + 11, GY + 2]], BK); poly([[x - 7, GY + 2], [x + 2, GY - h], [x + 7, GY + 2]], RED); poly([[x - 3, GY + 2], [x + 1, GY - h * .7], [x + 3, GY + 2]], HOT); }); }
function shedArmor(a) { // giáp vỡ tan, lộ áo rách, sang Xích Lưu
  const x = a.x, y = GY - 76; flash = 7; tick2(.7); heavySfx(1.4); steam(x, y, 16, FIRE, 15, 50); const p = Array.from({ length: 34 }, () => [rnd(-24, 24), rnd(-66, 60), rnd(-5, 5), rnd(-8, -1), rnd(4, 11), rnd(0, 6), rnd(-.3, .3)]);
  add(54, t => { g.globalAlpha = clamp((54 - t) / 16, 0, 1); for (const [i, [ox, oy, u, v, r, a0, w]] of p.entries()) { const px = x + ox + u * t, py = Math.min(GY - 2, y + oy + v * t + .3 * t * t), an = a0 + w * t, c = Math.cos(an) * r, s = Math.sin(an) * r; poly([[px - c, py - s], [px + s * .6, py - c * .6], [px + c, py + s], [px - s * .5, py + c * .5]], i % 4 ? '#15171e' : '#3a4152'); } g.globalAlpha = 1; });
  Object.assign(a, { form: 1, xich: 1, tich: 0, heat: 0, tips: [], trail: null, enK: 1.25, sp: null }); a.pose = { ...IDLE, ...BOW };
}
function eclipseSky(t) { // nhật thực: mặt trời đen viền lửa đỏ
  const k = clamp((t - UT.up) / 30, 0, 1) * clamp((UT.shed + 20 - t) / 30, 0, 1), gr = g.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, '#0a0206'); gr.addColorStop(.6, '#2c060c'); gr.addColorStop(1, '#5c0d14'); g.fillStyle = gr; g.fillRect(-60, -60, W + 120, H + 120); if (k <= 0) return;
  const x = 400, y = 118, r = 64; for (let i = 0; i < 30; i++) { const an = i * .2094 + t * .004, l = r + 14 + 46 * hash(i) + Math.sin(t / 7 + i) * 7; g.globalAlpha = .34 * k; poly([[x + Math.cos(an - .07) * r, y + Math.sin(an - .07) * r], [x + Math.cos(an) * l, y + Math.sin(an) * l], [x + Math.cos(an + .07) * r, y + Math.sin(an + .07) * r]], i % 2 ? RED : EMBER); } g.globalAlpha = k; disc(x, y, r + 5, RED); disc(x, y, r + 2, HOT); disc(x, y, r, '#050205'); g.globalAlpha = 1;
}
function giantCleave(t) { // bóng kiếm khổng lồ bổ dọc
  const q = t - UT.fall; if (q < 0 || q > 26) return; const x = dm.x, k = ease(clamp(q / 8, 0, 1)), w = 74 * clamp((26 - q) / 18, 0, 1), y1 = lerp(-20, GY, k); for (const [m, c] of [[1.3, CRIM], [1, BK], [.42, RED], [.16, HOT]]) poly([[x - w * m * .3, -40], [x + w * m * .3, -40], [x + w * m * .5, y1 - 60], [x, y1 + 6], [x - w * m * .5, y1 - 60]], c);
}
function slashLine(t) { UT.cuts.forEach((c, i) => { const q = t - c + 5; if (q < 0 || q > 20) return; const [s, , deg] = CUTS[i], an = deg * R * ult.f, x = dm.x, y = GY - 80 - dm.alt, u = Math.cos(an), v = Math.sin(an), k = ease(clamp(q / 5, 0, 1)), w = 26 * clamp((20 - q) / 14, 0, 1), L = 620, a = -L * s, b = lerp(-L, L, k) * s; for (const [m, col] of [[1.35, CRIM], [1, BK], [.45, RED], [.16, HOT]]) poly([[x + u * a, y + v * a], [x + u * (a + b) / 2 - v * w * m, y + v * (a + b) / 2 + u * w * m], [x + u * b, y + v * b], [x + u * (a + b) / 2 + v * w * m, y + v * (a + b) / 2 - u * w * m]], col);
  if (q < 6) { const hx = x + u * b, hy = y + v * b; for (let j = 0; j < 3; j++) { g.globalAlpha = .8 - j * .25; stamp({ ...ARMOR, ...LUNGE, aF: 60, fF: 80, sa: 90, ...HOLD, lite: 1 }, 2, hx - u * j * 46 * s, hy + 70 - v * j * 46 * s, s * 1, .9, 'rgb(30,6,10)'); } g.globalAlpha = 1; } }); }
function ultDraw() {
  const u = ult, t = u.t, f = u.f; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (t < UT.eyes) { // tối sầm, chỉ còn đôi mắt đỏ
    g.fillStyle = '#030204'; g.fillRect(0, 0, W, H); const k = 3.4 + t * .012, sh = t > 26 ? rnd(-3, 3) : 0; if (t > 26) for (let i = 0; i < 26; i++) { const an = i * .2417 + t * .01, r0 = 150 + 60 * hash(i + (t >> 2)); g.globalAlpha = .75; poly([[400 + Math.cos(an) * r0, 215 + Math.sin(an) * r0], [400 + Math.cos(an - .03) * 700, 215 + Math.sin(an - .03) * 700], [400 + Math.cos(an + .03) * 700, 215 + Math.sin(an + .03) * 700]], i % 2 ? CRIM : RED); } g.globalAlpha = 1;
    stamp({ ...ARMOR, sv: 0, rest: 0, torso: 0, head: 0, aF: 0, fF: 20, aB: 0, fB: 20, glow: 1, shout: t > 26 ? 1 : 0, lite: t < 27 ? 1 : 0 }, 2, 400 - 14 * k * f + sh, 225 + 97.5 * k, f, k); if (t < 27) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${190},8,14)`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    if (t > 8) { const e = ease(clamp((t - 8) / 10, 0, 1)), al = clamp((UT.eyes - t) / 10, 0, 1) * .85; g.globalAlpha = al; for (const s of [-1, 1]) poly([[400, 210], [400 + s * 420 * e, 214], [400, 218]], RED); g.globalAlpha = 1; } bars(1); if (t > 26) cineText('ECLIPSE', 400, 434, 34, '#ff3a3f', clamp((t - 26) / 5, 0, 1)); POST(); return; }
  g.save(); eclipseSky(t); g.fillStyle = '#0b0407'; g.fillRect(-60, GY, W + 120, 80); line(-20, GY, W + 20, GY, 2.5, CRIM); for (let i = 0; i < 18; i++) { const q = (t * 1.6 + i * 41) % 420; g.globalAlpha = .8 * (1 - q / 420); cell((i * 137) % 800, GY - q, i % 3 ? 3 : 5, i % 2 ? RED : EMBER); } g.globalAlpha = 1;
  for (const q of fx) if (q.under) q.draw(q.t); giantCleave(t); dm.draw(UT.cuts.some(c => t >= c && t < c + 4) ? 'rgba(255,60,60,.7)' : undefined); if (me.form !== 2) auraBack(me); me.draw(); if (me.form === 1) ribbonDraw(me, 0); else auraFront(me); slashLine(t);
  for (const q of fx) if (!q.under) q.draw(q.t); if (t > UT.slam && t < UT.slam + 34) { const q = t - UT.slam; g.globalAlpha = .55 * (1 - q / 34); g.fillStyle = RED; g.fillRect(-20, -20, W + 40, H + 40); g.globalAlpha = 1; } if (t > UT.shed + 14) cineText('XÍCH LƯU', 400, 150, 42, FIRE.a, clamp((t - UT.shed - 14) / 8, 0, 1) * clamp((UT.end - t) / 8, 0, 1));
  g.restore(); g.fillStyle = '#000'; g.fillRect(0, 0, W, 16); g.fillRect(0, H - 16, W, 16); if (flash) { g.fillStyle = `rgba(255,214,200,${Math.min(.85, flash / 14)})`; g.fillRect(0, 0, W, H); } POST();
}
