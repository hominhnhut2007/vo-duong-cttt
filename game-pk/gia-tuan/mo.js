/* Cảnh biến hình của Gia Tuấn: ngủ gục, mơ, rồi phá vỡ giấc mơ bước ra.
 * 0 ngáp, gục ngủ · cube rubik tuột tay bay lên tự giải · dive khối vỡ ra, lao vào đường hầm giấc mơ · roll hai giấc mơ quay như máy xèng rồi chốt
 * act cảnh riêng (Anh Hùng: xuyên thủng tàu mẹ; Adam: vườn mọc lên, mãng xà, ném táo) · hit đấm/táo đập vào ống kính, màn hình nứt · wear giấc mơ vỡ vụn, dạng 2 rơi xuống · land tiếp đất, đánh bật địch · end
 * Vẽ bằng lớp lowres và các hình trong luc.js, ult.js. Hiệu lực (40 sát thương gốc, hồi 80 máu, tối thiểu 1 vạch) giữ như cũ. */
const CUT = { cube: 34, dive: 84, roll: 112, lock: 182, act: 206, hit: 270, wear: 282, land: 296, end: 350 };
const DREAM_NAME = { hero: 'Anh Hùng Trái Đất', adam: 'Adam' }, ROLL = [0, 7, 15, 24, 35, 50, 70]; // mốc đổi giấc mơ, thưa dần; mốc cuối là chốt
let seenCut = false;
const SNAPC = document.createElement('canvas'); SNAPC.width = W; SNAPC.height = H; const SNX = SNAPC.getContext('2d');
const snapNow = () => { SNX.setTransform(1, 0, 0, 1, 0, 0); SNX.clearRect(0, 0, W, H); SNX.drawImage(main.canvas, 0, 0, W, H); };
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.globalAlpha = al; g.font = `italic 800 ${size}px "Segoe UI",Georgia,serif`; g.textAlign = align; g.fillStyle = '#020302'; g.fillText(s, x + 2, y + 2); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.globalAlpha = 1; }
function bars(k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 46 * k); g.fillRect(0, H - 46 * k, W, 46 * k); }
const kq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), smooth = k => k * k * (3 - 2 * k);
function transform() {
  if (cut || me.form === 2 || over) return; const r = route();
  if (!r) return say('Cần đủ 3 vạch năng lượng', 60);
  me.en -= r.cost; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0;
  cut = { t: 0, dream: Math.random() < .5 ? 'hero' : 'adam', n: -1, from: { ...IDLE, ...me.pose }, C: scramble(9), sd: rnd(0, 99), S: null }; if (seenCut) { cut.t = 19; cut.quick = 1; } seenCut = true; // lần sau trong trận bỏ bớt đoạn ngáp
  if (Math.abs(dm.x - me.x) < 190) dm.x = clamp(me.x + 210 * me.face, 70, W - 70); if (Math.abs(dm.x - me.x) < 150) me.x = clamp(dm.x - 210 * me.face, 70, W - 70); $('name').textContent = 'Ngủ Mơ';
}
function goForm2() { me.form = 2; me.ap = 0; theme(2, DREAM); dreamStage(); me.pose = { ...IDLES[vform(me)] }; me.play('idle'); }
const LIE = { ...IDLE, rot: -90, x: -88, y: 81, torso: 0, head: 0, tL: 4, kL: -4, tR: 16, kR: 8, aB: 78, fB: 104, aF: 66, fF: 104, fist: 0, blink: 1, cube: 0 };
const YAWN = { ...IDLE, torso: -10, head: -16, aF: 128, fF: 168, aB: -36, fB: -6, shout: 1, fist: 0, cube: 0 }, SWAY = { ...IDLE, torso: 14, head: 26, aF: 6, fF: 14, aB: -4, fB: 8, blink: 1, fist: 0, cube: 0 };
const KNEEL = { torso: 34, head: -16, ...CROUCH, tL: -74, kL: -24, tR: 74, kR: -10, aF: 14, fF: 4, aB: -76, fB: -40, cube: 0, fist: 1 }; // một gối chạm đất, nắm đấm chống sàn
function cutPose(t) { // dáng thật trên sân, gọi từ Actor.step
  if (me.form === 1) {
    if (t < 12) return mix(cut.from, YAWN, ease(t / 10)); if (t < 20) return mix(YAWN, SWAY, smooth(kq(t, 12, 19))); if (t < 29) return mix(cut.quick ? cut.from : SWAY, LIE, kq(t, 20, 28) ** 2);
    const b = Math.max(0, Math.sin(kq(t, 29, 37) * 3.14)) * 9; return { ...LIE, y: 62 + Math.sin(t / 12) - b };
  }
  const I = IDLES[vform(me)], air = { ...I, ...JUMP.k[1][1], air: true, cube: 0, torso: 16, aB: -120, fB: -100 };
  if (t < CUT.land) return air; if (t < CUT.land + 14) return { ...I, ...KNEEL }; return mix({ ...I, ...KNEEL }, { ...I, cube: 0 }, smooth(kq(t, CUT.land + 14, CUT.land + 32)));
}
function sceneAt(t) { let i = 0; while (i + 1 < ROLL.length && t - CUT.roll >= ROLL[i + 1]) i++; return i; }
const kindOf = i => (ROLL.length - 1 - i) % 2 ? (cut.dream === 'hero' ? 'adam' : 'hero') : cut.dream;
function cutStep() {
  const t = ++cut.t, C = CUT, D = cut.dream, hero = D === 'hero'; dark = t < C.wear ? 14 : 6; if (flash) flash--; if (shake) shake--; // sân đấu dừng đồng hồ trong cảnh, phải tự tắt chớp
  if (t < CUT.cube) me.x += (clamp(me.x, 140, W - 140) - me.x) * .2; // sát tường thì nhích vào cho nằm trọn trong khung
  if (t === 28) { thud(.5); shake = 7; dust(me.x - 20 * me.face, GY, 8, -me.face, 6); } if (t === C.cube) hum();
  if (t > C.cube + 6 && t < C.dive - 4 && t % 5 === 0) thud(.12); if (t === C.dive) { flash = 7; shake = 18; thud(.8); whoosh(); }
  if (t >= C.roll && t < C.act) { const i = sceneAt(t); if (i !== cut.n) { cut.n = i; thud(i === ROLL.length - 1 ? 1 : .3); shake = i === ROLL.length - 1 ? 24 : 6; if (i === ROLL.length - 1) flash = 7; } }
  if (t === C.act) { flash = 6; whoosh(); }
  const u = t - C.act; if (hero) { if (u === 22) { shake = 34; thud(1); } if (u === 36) whoosh(); } else { if (u > 0 && u < 24 && u % 6 === 0) { shake = 8; thud(.25); } if (u === 26) { shake = 12; thud(.7); } if (u === 48) whoosh(); }
  if (t === C.hit) { shake = 30; thud(1); } if (t === C.hit + 5) { shake = 16; thud(.7); }
  if (t === C.wear) { flash = 6; shake = 22; thud(1); whoosh(); DREAM = D; fx = []; goForm2(); me.hp = Math.min(1000, me.hp + 80); me.en = Math.max(me.en, 100); buttons(); }
  if (t >= C.wear) { const k = kq(t, C.wear, C.land); me.alt = t < C.land ? 330 * (1 - k * k) : 0; me.vy = 0; }
  if (t === C.land) { flash = 4; shake = 34; thud(1); hurt(me, [40, 800, 20, 'launch', 1]); stop = 0; crack(me.x, true, hero ? GOLD : '#3cae4a'); debris(me.x, GY - 6, 10, hero ? '#8fb4ff' : '#7ac05a'); dust(me.x, GY, 20, 0, 12); say(hero ? 'Vì Trái Đất!' : 'Giấc mơ này… hơi lạnh nhỉ.', 100); landFx(me.x, hero); }
  if (t > C.land) dm.step();
  if (t >= C.end) { cut = null; me.alt = 0; me.play('idle'); $('name').textContent = ''; }
}
function landFx(x, hero) { // sóng đáp đất chạy ra hai phía: anh hùng là cột sáng và sóng xung kích, Adam là vườn hoa mọc lan
  const P = hero ? PAL.hero : PAL.adam;
  add(44, t => lowres(q => { q.beginPath(); q.rect(-60, -60, W + 120, GY + 66); q.clip();
    if (hero) { const w = 60 * (1 - kq(t, 4, 24)); if (w > 1) pillar(q, x, w, t); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, d = 40 + (i >> 1) * 34, k = kq(t - d / 26, 0, 14); if (k <= 0 || k >= 1) continue; const h = (90 - i * 2) * Math.sin(k * 3.14); poly(q, [[x + s * d - 12, GY + 6], [x + s * (d + 26), GY - h], [x + s * d + 12, GY + 6]], P[i % 3 + 1]); } }
    else for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, d = 14 + (i >> 1) * 19, z = t - d / 22, k = z < 0 ? 0 : Math.min(ease(clamp(z / 7, 0, 1)), 1 - kq(t, 32, 44)), h = (26 + hash(i) * 50) * k, X = x + s * d; if (k <= 0) continue; poly(q, [[X - 7, GY + 6], [X + s * 9 + Math.sin(t / 6 + i) * 4, GY - h], [X + 7, GY + 6]], P[2 + i % 3]); if (i % 3 === 0) { for (let j = 0; j < 5; j++) dot(q, X + s * 9 + Math.cos(j * 1.257 + i) * 8 * k, GY - h + Math.sin(j * 1.257 + i) * 8 * k, 5.5 * k, i % 2 ? '#f8a8c8' : '#ffd24a'); dot(q, X + s * 9, GY - h, 4 * k, '#ffffff'); } }
    for (let i = 0; i < 2; i++) { const k = (t - i * 4) / 22; if (k <= 0 || k >= 1) continue; q.strokeStyle = i ? '#ffffff' : P[2]; q.lineWidth = 13 * (1 - k) + 1; q.beginPath(); q.ellipse(x, GY + 1, 40 + k * 430, 7 + k * 34, 0, 0, 6.284); q.stroke(); } }), null, 1);
}
/* sau lưng nhân vật: chữ Z bay lên khi ngủ */
function cutBack() { }
const rays = (q, x, y, n, sp, w, c) => { for (let i = 0; i < n; i++) { const a = i / n * 6.284 + sp; poly(q, [[x, y], [x + Math.cos(a) * 950, y + Math.sin(a) * 950], [x + Math.cos(a + w) * 950, y + Math.sin(a + w) * 950]], c); } };
const rush = (q, x, y, n, t, r, L, c) => { for (let i = 0; i < n; i++) { const a = hash(i + (t >> 1) * 3) * 6.284, d = r + hash(i + 7 + (t >> 1)) * 160; shard(q, x + Math.cos(a) * d, y + Math.sin(a) * d * .7, L, 4.5, Math.atan2(Math.sin(a) * .7, Math.cos(a)), c[i % c.length]); } };

/* ---- ngủ và khối rubik ---- */
function sleepDraw(t) {
  const u = cut, f = me.face, hx = me.x - 62 * f, k = smooth(kq(t, cut.quick ? 20 : 2, cut.quick ? 40 : 34)), fly = smooth(kq(t, CUT.cube, CUT.dive - 8)), z = 1 + .75 * k + .5 * fly, bx = lerp(me.x + 30 * f, me.x - 20 * f, fly), by = lerp(GY - 12, GY - 138, fly);
  const aim = [lerp(me.x, bx, .6 * k), lerp(GY - 70, by + 26, fly)], hw = 400 / z, hh = 225 / z, cx = clamp(lerp(400, aim[0], k), hw, W - hw), cy = clamp(lerp(225, aim[1], k), hh, H - hh);
  snapNow(); g.save(); g.imageSmoothingEnabled = false; g.drawImage(SNAPC, cx - hw, cy - hh, hw * 2, hh * 2, 0, 0, W, H); g.translate(400, 225); g.scale(z, z); g.translate(-cx, -cy);
  if (t > 30) for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i * 24) % 72; g.globalAlpha = Math.min(1, q / 10) * (1 - q / 72); g.font = `900 ${11 + i * 4}px "Segoe UI",sans-serif`; const X = hx + Math.sin(q / 9 + i) * 8, Y = GY - 24 - q * .9; g.fillStyle = '#0c1430'; g.fillText('Z', X + 2, Y + 2); g.fillStyle = '#d8ecff'; g.fillText('Z', X, Y); } g.globalAlpha = 1;
  if (t > 16) { // khối rubik tuột khỏi tay, lăn ra rồi bay lên, càng lúc càng xoay nhanh
    const roll = kq(t, 16, 30), X = t < CUT.cube ? me.x + (26 + roll * 34) * f * (1 - 0) : lerp(me.x + 60 * f, bx, fly), Y = t < CUT.cube ? GY - 10 - Math.abs(Math.sin(roll * 6.28)) * 22 * (1 - roll) - (t < 22 ? (1 - kq(t, 16, 22)) * 40 : 0) : by, M = u.C.M, n = M.length, p = kq(t, CUT.cube + 8, CUT.dive - 6) * n, i = Math.min(n - 1, p | 0);
    if (u.done === undefined) u.done = 0; while (u.done < Math.min(n, p | 0)) turnCube(u.C.C, ...M[u.done++]); const S = lerp(17, 54, fly), gl = kq(t, CUT.cube + 14, CUT.dive);
    if (gl > 0) { for (let j = 0; j < 12; j++) { const a = j * .5236 + t * .03, r = (40 + 90 * gl) * (j % 2 ? .7 : 1); g.fillStyle = j % 2 ? 'rgba(255,242,176,.35)' : 'rgba(143,216,255,.3)'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); g.lineTo(X + Math.cos(a + .2) * r, Y + Math.sin(a + .2) * r); g.fill(); } for (let j = 0; j < 20; j++) { const q = (t * .045 + hash(j)) % 1, a = hash(j + 9) * 6.284, d = (1 - q) * 130 + 26; g.fillStyle = RC[j % 6]; g.fillRect(X + Math.cos(a + q * 2) * d - 2, Y + Math.sin(a + q * 2) * d - 2, 2 + q * 3, 2 + q * 3); } }
    cube3(g, X, Y, S, u.C.C, .55 + fly * .25 + (t < CUT.cube ? roll * 6.28 : 0), .6 + t * (.03 + fly * .05), p < n && p > 0 ? { turn: [M[i][0], M[i][1], (p - i) * 1.571 * M[i][2]] } : {});
  }
  g.restore(); const v = kq(t, CUT.dive - 7, CUT.dive); if (v) { g.fillStyle = `rgba(255,255,255,${v * v})`; g.fillRect(0, 0, W, H); }
  bars(kq(t, cut.quick ? 19 : 0, cut.quick ? 26 : 12)); if (t > 6 && t < 60) cineText(t < 22 ? 'Oáp…' : 'Zzz…', 400, 430, 22, '#d8e8f6', Math.min(kq(t, 6, 10), 1 - kq(t, 52, 60)));
}
/* ---- đường hầm: khối con bay tạt qua ống kính, hai màu giấc mơ xoắn vào nhau ---- */
function tunnelDraw(t) {
  const u = t - CUT.dive, L = CUT.roll - CUT.dive, k = u / L; lowres(q => { q.fillStyle = '#0a0820'; q.fillRect(-60, -60, W + 120, H + 120);
    for (let i = 11; i >= 0; i--) { const d = ((i - u * .42) % 12 + 12) % 12, r = 900 / (d + .55), a = d * .32 + u * .05; for (let j = 0; j < 8; j++) { const a0 = a + j * .785, a1 = a0 + .785, c = j % 2 ? ['#1b3ea8', '#3a8cff'] : ['#1f6a2c', '#3cae4a'], r2 = r * .8; if (r > 1400) continue; poly(q, [[400 + Math.cos(a0) * r, 225 + Math.sin(a0) * r * .8], [400 + Math.cos(a1) * r, 225 + Math.sin(a1) * r * .8], [400 + Math.cos(a1) * r2, 225 + Math.sin(a1) * r2 * .8], [400 + Math.cos(a0) * r2, 225 + Math.sin(a0) * r2 * .8]], c[(i + j) % 2]); } }
    dot(q, 400, 225, 26 + k * k * 190, '#8fd8ff'); dot(q, 400, 225, 18 + k * k * 170, '#ffffff'); rush(q, 400, 225, 22, t, 120, 90, ['#ffffff', '#ffd24a', '#8fd8ff', '#f8a8c8']);
    for (let i = 0; i < 26; i++) { const z = ((hash(i + 3) * 10 - u * .36) % 10 + 10) % 10 + .25, a = hash(i) * 6.284 + u * .02, r = (70 + hash(i + 11) * 90) / z * 4, s = Math.min(200, 74 / z); miniCube(q, 400 + Math.cos(a) * r, 225 + Math.sin(a) * r * .75, s, t, i); } });
  if (u < 7) { g.fillStyle = `rgba(255,255,255,${1 - u / 7})`; g.fillRect(0, 0, W, H); } const v = kq(u, L - 5, L); if (v) { g.fillStyle = `rgba(255,255,255,${v})`; g.fillRect(0, 0, W, H); }
}
/* ---- máy xèng: mỗi lần đổi, tấm mới chém chéo vào che tấm cũ ---- */
const POSES = {
  hero: [{ rot: 62, torso: 0, head: -40, aF: 176, fF: 178, aB: -16, fB: -8, tL: -4, kL: -14, tR: 6, kR: -4, air: true }, { ...CROSS, torso: 26 }, { torso: -8, head: -6, aF: 118, fF: 150, aB: -44, fB: 20 }],
  adam: [{ torso: -8, head: -8, aF: 150, fF: 172, aB: -30, fB: 10, fist: 0 }, { ...KICK, torso: -34 }, { torso: -4, head: 6, aF: 40, fF: 120, aB: -24, fB: 6 }]
};
function dreamCard(kind, i, n, t) { // n: khung từ lúc tấm hiện ra
  const hero = kind === 'hero', fin = i === ROLL.length - 1, fm = hero ? 2 : 3, v = (i >> 1) % 3, e = ease(kq(n, 0, 7)), k = fin ? 2.6 + n * .012 : 1.9 + n * .02;
  lowres(q => { if (hero) space(q, t * 3, 420, 700, 400); else eden(q, t * 2, 1); rays(q, 400, 240, 14, t * .02, .1, hero ? 'rgba(143,216,255,.13)' : 'rgba(255,240,180,.16)'); if (n < 7 || fin) rush(q, 400, 225, fin ? 26 : 16, t, 260, 100, hero ? ['#ffffff', '#8fd8ff', '#ffd24a'] : ['#ffffff', '#f8a8c8', '#9be07a']); });
  const p = { ...IDLES[fm], ...POSES[kind][fin ? 2 : v], cube: 0, shout: fin && n > 4 }, fly = hero && !fin && v === 0, x = 400 + (1 - e) * 340 * (i % 2 ? 1 : -1) + (fly ? -30 : 0), y = fin ? 250 + 92 * k : fly ? 330 : 236 + 88 * k;
  if (n < 8) for (let j = 2; j > 0; j--) { g.globalAlpha = .3; stamp(p, fm, x + j * 46 * (i % 2 ? 1 : -1) * (1 - n / 8), y, i % 2 && !fin ? -1 : 1, k * .5, hero ? 'rgb(90,150,255)' : 'rgb(90,200,90)'); } g.globalAlpha = 1; stamp(p, fm, x, y, i % 2 && !fin ? -1 : 1, k * .5);
}
function rollDraw(t) {
  const i = sceneAt(t), n = t - CUT.roll - ROLL[i], fin = i === ROLL.length - 1, kind = kindOf(i), w = kq(n, 0, 5); if (n < 5 && i) { dreamCard(kindOf(i - 1), i - 1, 20, t); g.save(); const s = i % 2 ? 1 : -1, X = s > 0 ? lerp(W + 160, -160, w) : lerp(-160, W + 160, w); g.beginPath(); if (s > 0) { g.moveTo(X + 110, -40); g.lineTo(W + 400, -40); g.lineTo(W + 400, H + 40); g.lineTo(X - 110, H + 40); } else { g.moveTo(X + 110, -40); g.lineTo(-400, -40); g.lineTo(-400, H + 40); g.lineTo(X - 110, H + 40); } g.clip(); dreamCard(kind, i, n, t); g.restore(); line(X + 110, -40, X - 110, H + 40, 16, kind === 'hero' ? '#3a8cff' : '#3cae4a'); line(X + 110, -40, X - 110, H + 40, 7, '#ffffff'); } else dreamCard(kind, i, n, t);
  const col = kind === 'hero' ? '#1b3ea8' : '#1f6a2c', y = 378, s = n < 6 ? 1 + (1 - n / 6) ** 2 * (fin ? .9 : .5) : 1; g.save(); g.translate(400 + (fin && n > 5 && n < 13 ? (n % 2 ? 4 : -4) : 0), y); g.transform(1, 0, -.25, 1, 0, 0); g.fillStyle = 'rgba(4,6,18,.82)'; g.fillRect(-460, -36, 920, 64); g.fillStyle = fin ? '#ffd24a' : col; g.fillRect(-460, -40, 920, 5); g.fillRect(-460, 27, 920, 5); g.scale(s, s); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `900 ${fin ? 44 : 34}px "Segoe UI",sans-serif`; g.lineWidth = 10; g.strokeStyle = col; const T_ = DREAM_NAME[kind].toUpperCase(); g.strokeText(T_, 0, 12); g.fillStyle = '#ffffff'; g.fillText(T_, 0, 12); g.restore(); g.textAlign = 'left';
}
/* ---- cảnh riêng: Anh Hùng xuyên thủng tàu mẹ rồi đấm vào ống kính ---- */
function rushAt(fm, pose, k, tip) { // phóng to dần, giữ đầu nắm tay ở giữa khung; trả về [x, y, tỉ lệ]
  const s = lerp(.4, 5.6, k ** 2.4); let q = s / SPRK; if (Math.abs(q - Math.round(q)) < .16 && q > .8) q = Math.round(q); const [hx, hy] = tip(BODY.skel({ ...pose }, fm)), u = Math.min(1, k * 1.5); return [lerp(400, CRX - hx * q, u), lerp(270 - hy * q * .5, CRY - hy * q, u), s]; }
function heroAct(u, t) {
  const F = { ...IDLES[2], ...POSES.hero[0], cube: 0 };
  if (u < 36) { const hit = u >= 22, v = kq(u, 22, 36), x = lerp(-120, 520, kq(u, 0, 22) ** 1.5) + (hit ? ease(v) * 330 : 0), y = lerp(430, 170, kq(u, 0, 22) ** 1.2) - (hit ? ease(v) * 110 : 0), an = -.42;
    lowres(q => { space(q, t * 3, 360, 700, 400); if (!hit) { mothership(q, 540, 150 + Math.sin(u / 3) * 4, 1.5, t); for (let i = 0; i < 3; i++) { const z = (u * 1.7 + i * 9) % 26; shard(q, 480 - z * 16, 190 + z * 9 + i * 14, 26, 4, 2.6, i % 2 ? '#ffffff' : '#ff5a4a'); } }
      else { for (const s of [-1, 1]) { q.save(); q.translate(540 + s * v * 90, 150 + v * v * 120); q.rotate(s * v * .7); q.beginPath(); q.rect(s < 0 ? -260 : 6, -120, 254, 240); q.clip(); mothership(q, 0, 0, 1.5, t, 1); q.restore(); } for (const [z, c] of [[1.35, PAL.fire[4]], [1.1, PAL.fire[3]], [.8, PAL.fire[2]], [.45, '#ffffff']]) poly(q, blob(540, 150, 150 * z * Math.sin(Math.min(1, v * 1.4 + .25) * 2.6), .5, (t >> 1) + z * 5, 24), c); for (let i = 0; i < 22; i++) { const a = hash(i) * 6.284, d = 40 + v * 420 * (.4 + hash(i + 5)); poly(q, blob(540 + Math.cos(a) * d, 150 + Math.sin(a) * d * .7, 14 * (1 - v) + 4, .7, i, 6), i % 3 ? '#8a7ab0' : '#ffd24a'); } }
      const bx = x - Math.cos(an) * 60, by = y - 30 - Math.sin(an) * 60; for (const [w, c] of [[30, '#1b3ea8'], [20, '#3a8cff'], [11, '#8fd8ff'], [5, '#ffffff']]) poly(q, [[bx - Math.cos(an) * 620, by - Math.sin(an) * 620], [bx + Math.sin(an) * w, by - Math.cos(an) * w], [bx + 40, by - 16], [bx - Math.sin(an) * w, by + Math.cos(an) * w]], c); });
    stamp(F, 2, x - 34, y + 74, 1, .72); if (hit && u < 25) invert(); return; }
  const k = kq(u, 36, 64); lowres(q => { space(q, t * 3, 400, 760 + k * 60, 400); rays(q, 400, 225, 18, t * .03, .1, 'rgba(58,140,255,.25)'); dot(q, 540, 120, 70 * (1 - k), 'rgba(255,150,70,.6)'); rush(q, 400, 225, 30, t, 150 + k * 60, 130, ['#ffffff', '#8fd8ff', '#ffd24a']); });
  const P = { ...IDLES[2], ...CROSS, x: 0, torso: 30, aF: 88, fF: 90, cube: 0, shout: 1 }, [X, Y, s] = rushAt(2, P, k, K => K.hand); stamp(P, 2, X, Y, 1, s);
  if (k > .55) lowres(q => { const r = 40 + (k - .55) * 330; for (let i = 0; i < 3; i++) { q.strokeStyle = i % 2 ? '#ffffff' : '#8fd8ff'; q.lineWidth = 9 - i * 2; q.beginPath(); q.ellipse(400, 236, r + i * 34, r + i * 34, 0, 0, 6.284); q.stroke(); } });
}
/* ---- cảnh riêng: vườn mọc lên, mãng xà trườn sau lưng, Adam ném táo vào ống kính ---- */
function adamAct(u, t) {
  if (u < 26) { const k = ease(kq(u, 0, 22)), z = 1.25 - .25 * k; g.save(); g.translate(400, 300); g.scale(z, z); g.translate(-400, -300); lowres(q => { eden(q, t * 2, k); for (let i = 0; i < 40; i++) { const v = (u * .02 + hash(i)) % 1; shard(q, hash(i + 9) * W, H - v * 460, 9, 4, t * .1 + i, i % 3 ? '#f8a8c8' : '#9be07a'); } });
    const drop = kq(u, 8, 20) ** 2; stamp({ ...IDLES[3], torso: -4, head: -12, aF: 128, fF: 158, aB: -24, fB: 8, fist: 0, cube: 0 }, 3, 400, GY + 2, 1, .78); lowres(q => bigApple(q, 445, lerp(120, 262, drop), 15, u * .1)); g.restore(); return; }
  if (u < 42) { const v = u - 26, o = kq(v, 5, 11); lowres(q => { q.fillStyle = '#12041a'; q.fillRect(-60, -60, W + 120, H + 120); rays(q, 420, 210, 16, t * .02, .13, '#2a1030'); const P = []; for (let i = 0; i < 12; i++) P.push([250 - i * 40 + v * 2, 210 + Math.sin(i * .8 + v / 6) * 34 + i * 14]); serpBody(q, P, 74, 60, t); serpHead(q, 330 + v * 3, 190, .06, 3.5, o * .9, t); dot(q, 372 + v * 3, 158, 8 + Math.sin(v) * 3, 'rgba(255,226,120,.6)'); for (let i = 0; i < 14; i++) shard(q, hash(i + (t >> 1)) * W, hash(i + 5 + (t >> 1)) * H, 60, 3, 0, i % 2 ? '#ffffff' : '#9be07a'); });
    stamp({ ...IDLES[3], head: v < 9 ? 2 : -8, aF: 104, fF: 172, aB: -20, fB: 8, cube: 0, shout: v < 6 }, 3, 560 - v * 2, 330 + 190 * 2, -1, 2); if (v < 7) lowres(q => bigApple(q, 474 - v * 2, 266, 26, -.3)); else lowres(q => { for (let i = 0; i < 14; i++) q.fillStyle = i % 2 ? '#fff4e0' : '#d8342b', q.fillRect(480 - (v - 7) * hash(i) * 26, 260 + (hash(i + 4) - .6) * (v - 7) * 26, 7, 7); }); return; } // cắn táo ngay trước miệng rắn
  const k = kq(u, 42, 64); lowres(q => { eden(q, t * 2, 1); rays(q, 400, 225, 18, t * .03, .1, 'rgba(255,240,180,.22)'); rush(q, 400, 225, 28, t, 170, 120, ['#ffffff', '#f8a8c8', '#9be07a']); });
  const th = v0 => ({ ...IDLES[3], cube: 0, fist: 1, ...(v0 < 0 ? { torso: -22, head: -4, aF: 178, fF: 214, aB: 56, fB: 80, tL: -38, kL: -16, tR: 50, kR: 26 } : { ...CROSS, torso: 34, x: 0, aF: 82, fF: 84, shout: 1 }) }), v = u - 48, p = v < 0 ? th(-1) : mix(th(-1), th(1), ease(kq(v, 0, 4))), [hx, hy] = BODY.skel({ ...p }, 3).hand, q0 = 2, X = 290, Y = 408; // vung tay lấy đà rồi ném
  stamp(p, 3, X, Y, 1, 1); const a = kq(v, 1, 16), z = a ** 2.3, r = lerp(17, 190, z), x = lerp(X + hx * q0, CRX, Math.min(1, a * 1.25)), y = lerp(Y + hy * q0, CRY, Math.min(1, a * 1.25)) - Math.sin(a * 3.14) * 46;
  lowres(q => { if (a > 0) for (let n = 4; n > 0; n--) { const b = Math.max(0, a - n * .06), rr = lerp(17, 190, b ** 2.3) * (1 - n * .12), bx = lerp(X + hx * q0, CRX, Math.min(1, b * 1.25)), by = lerp(Y + hy * q0, CRY, Math.min(1, b * 1.25)) - Math.sin(b * 3.14) * 46; dot(q, bx, by, rr, n % 2 ? '#8e1a1a' : '#ff8a7a'); } bigApple(q, x, y, r, v * .22); if (a > .45) for (let i = 0; i < 2; i++) { q.strokeStyle = i ? '#ffffff' : '#ff8a7a'; q.lineWidth = 9 - i * 4; q.beginPath(); q.arc(x, y, r * (1.35 + i * .25), 0, 6.284); q.stroke(); } });
}
/* ---- màn hình nứt rồi vỡ ---- */
const CRX = 400, CRY = 236, CRR = [0, 70, 170, 320, 620], CRN = 12;
const crP = (r, j) => { const n = (j % CRN + CRN) % CRN, a = (n + (hash(n * 3 + r * 17) - .5) * .7) / CRN * 6.284, d = CRR[r] * (.8 + hash(n + r * 31) * .4); return r ? [CRX + Math.cos(a) * d, CRY + Math.sin(a) * d] : [CRX, CRY]; };
function crackDraw(u) { // u: khung kể từ cú đấm; vết nứt lan ra hai nhịp
  g.drawImage(SNAPC, 0, 0); const R_ = u < 5 ? 2 : 4; for (const [w, c] of [[7, 'rgba(8,16,48,.75)'], [3, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); for (let j = 0; j < CRN; j++) { g.moveTo(CRX, CRY); for (let r = 1; r <= R_; r++) g.lineTo(...crP(r, j)); for (let r = 1; r < R_; r++) if (hash(j * 5 + r) > .25) { g.moveTo(...crP(r, j)); g.lineTo(...crP(r, j + 1)); } } g.stroke(); }
  if (cut.dream === 'adam') for (let i = 0; i < 34; i++) { const a = hash(i) * 6.284, d = (60 + hash(i + 40) * 330) * Math.min(1, (u + 1) / 4), z = 7 + hash(i + 80) * 22; poly(g, blob(CRX + Math.cos(a) * d, CRY + Math.sin(a) * d * .8 + u * u * .12, z, .5, i, 9), i % 4 ? i % 3 ? '#d8342b' : '#ff8a7a' : '#fff4e0'); }
  if (u < 3 || u >= 5 && u < 7) { const s = u < 3 ? 1 : 1.7; for (let i = 0; i < 12; i++) shard(g, CRX, CRY, (i % 2 ? 90 : 190) * s, 12, i * .5236, '#ffffff'); }
}
function shatterDraw(u) { // các mảnh giấc mơ bắn ra khỏi khung hình, lộ sân đấu thật phía sau
  const L = 26; if (u >= L) return; for (let r = 0; r < 4; r++) for (let j = 0; j < CRN; j++) { const A = crP(r, j), B = crP(r, j + 1), C = crP(r + 1, j + 1), D = crP(r + 1, j), P = r ? [A, B, C, D] : [A, C, D], mx = P.reduce((s, p) => s + p[0], 0) / P.length, my = P.reduce((s, p) => s + p[1], 0) / P.length, sd = hash(r * 13 + j), dx = mx - CRX, dy = my - CRY, d = Math.hypot(dx, dy) || 1, v = 7 + sd * 13 + (3 - r) * 4;
    g.save(); g.globalAlpha = 1 - kq(u, L - 9, L); g.translate(mx + dx / d * v * u, my + dy / d * v * u + .5 * u * u); g.rotate((sd - .5) * u * .22); g.scale(Math.max(.05, Math.abs(Math.cos(u * (.06 + sd * .12)))) * (1 + u * .02), 1 + u * .02); g.translate(-mx, -my); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.save(); g.clip(); g.drawImage(SNAPC, 0, 0); if ((j + r + (u >> 2)) % 4 === 0) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 0, W, H); } g.restore(); g.strokeStyle = '#e8f6ff'; g.lineWidth = 2; g.stroke(); g.restore(); }
}
function cutDraw() {
  const t = cut.t, C = CUT, hero = cut.dream === 'hero', sx = shake && t >= C.dive ? (hash(t * 1.3) - .5) * Math.min(22, shake) | 0 : 0, sy = shake && t >= C.dive ? (hash(t * 1.3 + 7) - .5) * Math.min(22, shake) * .7 | 0 : 0; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (t < C.dive) sleepDraw(t);
  else if (t < C.wear) {
    if (t < C.hit || cut.S === null) { g.save(); g.translate(400 + sx, 225 + sy); g.scale(1.04, 1.04); g.translate(-400, -225); if (t < C.roll) tunnelDraw(t); else if (t < C.act) rollDraw(t); else if (hero) heroAct(Math.min(t, C.hit - 1) - C.act, t); else adamAct(Math.min(t, C.hit - 1) - C.act, t); g.restore(); if (t >= C.hit) { snapNow(); cut.S = 1; } }
    if (t >= C.hit) { g.save(); g.translate(400 + sx, 225 + sy); g.scale(1.04, 1.04); g.translate(-400, -225); crackDraw(t - C.hit); g.restore(); }
    if (t < C.hit) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 26); g.fillRect(0, H - 26, W, 26); }
  } else {
    if (t < C.land) { const k = kq(t, C.wear, C.land), y = GY - 330 * (1 - k * k) - 60, P = hero ? PAL.hero : PAL.adam; lowres(q => { for (const [w, c] of [[30, P[4]], [19, P[3]], [9, P[1]]]) poly(q, [[me.x - w, y], [me.x + w, y], [me.x + w * .2, y - 330], [me.x - w * .2, y - 330]], c); }, .8); me.draw(); }
    if (cut.S) shatterDraw(t - C.wear);
    const n = t - C.land - 8, out = kq(C.end - t, 0, 10); if (n > 0) { const x = me.x < 400 ? 580 : 220, e = ease(kq(n, 0, 8)); g.save(); g.globalAlpha = out; g.translate(x + (1 - e) * (me.x < 400 ? 460 : -460), 150); g.transform(1, 0, -.22, 1, 0, 0); g.fillStyle = hero ? '#1b3ea8' : '#1f6a2c'; g.fillRect(-196, -36, 392, 78); g.fillStyle = hero ? '#ffd24a' : '#f8a8c8'; g.fillRect(-196, 38, 392, 5); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = `900 ${hero ? 32 : 40}px "Segoe UI",sans-serif`; g.fillText(DREAM_NAME[cut.dream].toUpperCase(), 0, hero ? 2 : 5, 370); g.font = '800 16px "Segoe UI",sans-serif'; g.fillStyle = hero ? '#ffe9a0' : '#ffd6e6'; g.fillText('Gia Tuấn · bước ra từ giấc mơ', 0, 27, 360); g.restore(); g.textAlign = 'left'; } bars(out * .7);
  }
  if (flash && t > C.dive + 6) { g.fillStyle = `rgba(255,255,255,${Math.min(.8, flash / 9)})`; g.fillRect(0, 0, W, H); } g.restore();
}
