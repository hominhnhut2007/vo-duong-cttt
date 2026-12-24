/* Đại kiếm và lực đánh của dạng 2. Vệt chém đi theo đúng đường lưỡi kiếm đã quét (a.tips), không vẽ cung rời.
 * Khung va chạm (impactFrame) và rung theo hướng chém (jolt) vẽ sau cùng, đè cả khung hình: xem POST, sân đấu gọi sau mỗi lần vẽ. */
const rage = a => a.form === 2 ? 1 - clamp(a.hp / 1000, 0, 1) : 0; // càng ít máu càng nhanh, vệt chém càng lớn
function bladeStep(a) { // nhớ đường kiếm 8 khung gần nhất
  if (a.form !== 2) return; const L = a.tips || (a.tips = []); if (a.sw2 == null) { L.length = 0; return; } const [x, y] = handAt(a); L.push({ x, y, s: a.sw2, f: a.face, t: T }); while (L.length > 9) L.shift();
}
function bladeTrail(a) {
  if (a.form !== 2 || !a.tips || a.sw2 == null || (a.pose.al ?? 1) < .3 || FREE.includes(a.an) && !ult) return; const [hx, hy] = handAt(a), L = [...a.tips, { x: hx, y: hy, s: a.sw2, f: a.face }]; let P = [], heat = clamp((a.heat || 0) / 100, 0, 1), big = 1 + rage(a) * .28;
  for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (p.f !== q.f) { P.length = 0; continue; } const d = q.s - p.s, v = Math.abs(d) > 200 ? 0 : Math.abs(d); if (v < 5) { P.length = 0; continue; } const n = Math.max(2, Math.ceil(v / 6)); for (let j = 0; j < n; j++) { const u = j / n; P.push([lerp(p.x, q.x, u), lerp(p.y, q.y, u), lerp(p.s, q.s, u), q.f]); } }
  if (P.length < 3) return; { const q = L[L.length - 1]; P.push([q.x, q.y, q.s, q.f]); let i = P.length - 1, sum = 0; while (i > 0 && sum < 175) { sum += Math.abs(P[i][2] - P[i - 1][2]); i--; } P = P.slice(i); } // nhiều nhất nửa vòng, không thành cái khiên che người
  const N = P.length, B = BLADE * SHRINK * big, at = ([x, y, s, f], r) => { const v = dir(s, B * r); return [x + v[0] * f, Math.min(y + v[1], GY)]; }, crescent = (r0, r1, c, al) => { const O = [], I = []; for (let i = 0; i < N; i++) { const u = i / (N - 1); O.push(at(P[i], r1)); I.push(at(P[i], lerp(r1, r0, u ** .7))); } g.globalAlpha = al; poly([...O, ...I.reverse()], c); };
  crescent(.42, 1.07, CRIM, .4); crescent(.52, 1.03, RED, .75); crescent(.58, .97, BK, .84); if (heat > .15) crescent(.8, .99, EMBER, .5 + heat * .4); crescent(.9, 1.01, heat > .4 ? HOT : EMBER, .9); g.globalAlpha = 1;
}
function darkSmoke(x, y, n, up = 1, r = 6) { const p = Array.from({ length: n }, () => [rnd(-7, 7), rnd(.5, 1.5) * up, rnd(.5, 1) * r, rnd(-.6, .6)]); add(26, t => { const k = t / 26; for (const [i, [o, v, s, u]] of p.entries()) { g.globalAlpha = .55 * (1 - k); disc(x + o + u * t, y - v * t, s * (.7 + k), i % 3 ? BK : '#2a0a0e'); } g.globalAlpha = 1; }); }
function embers(x, y, n, dx = 0, dy = -.6, sp = 6) { const p = Array.from({ length: n }, () => [rnd(-.7, .7) + dx, rnd(-1, .3) + dy, rnd(.4, 1) * sp]); add(20, t => { for (const [i, [u, v, s]] of p.entries()) { const px = x + u * s * t * .8, py = y + v * s * t * .8 + .16 * t * t; line(px, py, px - u * 5, py - v * 5, Math.max(1, 2.6 - t / 9), t < 6 ? HOT : i % 2 ? EMBER : RED); } }); }
function scorch(x0, x1, C = [CRIM, EMBER, HOT], life = 46) { add(life, t => { const k = clamp((life - t) / 26, 0, 1); g.globalAlpha = k; line(x0, GY + 1, x1, GY + 1, 6, '#120508'); line(x0, GY + 1, x1, GY + 1, 3.5, C[0]); line(x0, GY, x1, GY, 1.8, t < 14 ? C[2] : C[1]); const n = Math.abs(x1 - x0) / 13 | 0; for (let i = 0; i < n; i++) { const q = (t * 1.3 + i * 7) % 20; g.globalAlpha = k * (1 - q / 20); cell(lerp(x0, x1, (i + .5) / n) + Math.sin(i * 3 + t / 5) * 3, GY - q, 3, i % 2 ? C[1] : C[0]); } g.globalAlpha = 1; }, null, 1); }
function dragFx(a) { // mũi kiếm cày đất: tia lửa đỏ, khói đen, vệt đất cháy. Chỉ khi đang chạy, lướt
  const h = a.tipR; if (!h || a.pose.drag < .6 || a.alt > 4) return; const x = a.x + h[0] * SPRK * a.face, px = a._dx; a._dx = x; if (px === undefined || Math.abs(x - px) < 1.6 || Math.abs(x - px) > 90) return; const f = Math.sign(x - px);
  if (T % 2 === 0) embers(x, GY - 1, 2, -f * .5, -.7, 5); if (T % 3 === 0) darkSmoke(x, GY - 4, 1, .7, 6); scorch(px, x, undefined, 24);
}
// đập đất: nứt, sóng xung kích đỏ, đá văng
function quake(x, r, big) {
  crack(x, true, EMBER); dust(x, GY, big ? 18 : 10, 0, big ? 12 : 9); debris(x, GY - 6, big ? 16 : 8, '#1c1a22'); embers(x, GY - 8, big ? 22 : 12, 0, -1, big ? 9 : 7);
  add(24, t => { const k = ease(t / 24); for (const [q, w, c] of [[1, 12, BK], [1, 7, RED], [.94, 2.5, HOT]]) { g.globalAlpha = 1 - k; g.strokeStyle = c; g.lineWidth = Math.max(.5, w * (1 - k)); g.beginPath(); g.ellipse(x, GY - 2, r * k * q, r * k * q * .2, 0, 0, 6.283); g.stroke(); } if (big && t < 14) for (let i = -3; i <= 3; i++) { const h = (92 - Math.abs(i) * 20) * Math.sin(Math.min(1, t / 7) * 1.57) * (1 - t / 14); g.globalAlpha = 1; poly([[x + i * 21 - 7, GY], [x + i * 25, GY - h - 6], [x + i * 21 + 7, GY]], CRIM); poly([[x + i * 21 - 4, GY], [x + i * 24, GY - h], [x + i * 21 + 4, GY]], i % 2 ? RED : EMBER); } g.globalAlpha = 1; });
}
function rageWave(x, y, r) { // sóng aura đỏ đen
  add(26, t => { const k = ease(t / 26); g.globalAlpha = 1 - k; for (const [q, w, c] of [[1, 24, BK], [.96, 13, CRIM], [.92, 7, RED], [.9, 2, HOT]]) { g.strokeStyle = c; g.lineWidth = Math.max(.5, w * (1 - k * .8)); g.beginPath(); g.arc(x, y, r * k * q, 0, 6.283); g.stroke(); } for (let i = 0; i < 18; i++) { const an = i * .349, a0 = r * k * .5, a1 = r * k * (1.05 + .2 * hash(i)); line(x + Math.cos(an) * a0, y + Math.sin(an) * a0, x + Math.cos(an) * a1, y + Math.sin(an) * a1, 4 * (1 - k), i % 2 ? RED : BK); } g.globalAlpha = 1; });
}

/* ---------- lực đánh: khung va chạm, rung theo hướng, zoom ---------- */
let KICK = null, IMP = null; const clock_ = () => performance.now(), CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); // máy đặt giảm chuyển động: bỏ chớp và rung
function jolt(z, ang, amp, ms = 260) { if (CALM || KICK && clock_() - KICK.t0 < 120 && KICK.amp > amp) return; KICK = { t0: clock_(), z, ang: ang * R, amp, ms }; }
function impactFrame(x, y, ang = -40, n = 3) { if (!CALM) IMP = { t0: clock_(), x, y, ang: ang * R, n }; }
function impDraw() {
  const q = IMP, i = (clock_() - q.t0) / 17 | 0; if (i >= q.n) { IMP = null; return; } const c = main, k = i % 3; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const op = (m, s) => { c.globalCompositeOperation = m; c.fillStyle = s; c.fillRect(0, 0, W, H); }; op('saturation', '#000'); op('color-dodge', '#8c8c8c'); op('color-burn', '#8c8c8c'); if (k === 1) op('difference', '#fff'); if (k === 2) op('multiply', '#ff1c22'); c.globalCompositeOperation = 'source-over';
  const col = k === 1 ? '#000' : k === 2 ? '#000' : '#fff', g0 = g; g = c; for (let j = 0; j < 26; j++) { const a = j * .2417 + hash(j + i) * .2, r0 = 120 + hash(j * 3 + i) * 130, w = .012 + .02 * hash(j + 9); poly([[q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0], [q.x + Math.cos(a - w) * 950, q.y + Math.sin(a - w) * 950], [q.x + Math.cos(a + w) * 950, q.y + Math.sin(a + w) * 950]], col); }
  const u = Math.cos(q.ang), v = Math.sin(q.ang), s = 9 - i * 2; poly([[q.x - u * 260, q.y - v * 260], [q.x - v * s, q.y + u * s], [q.x + u * 260, q.y + v * 260], [q.x + v * s, q.y - u * s]], k === 1 ? '#e3222a' : '#fff'); g = g0; c.restore();
}
function POST() {
  if (IMP) impDraw(); if (!KICK) return; const k = (clock_() - KICK.t0) / KICK.ms; if (k >= 1) { KICK = null; return; } const c = main, cv = c.canvas, s = cv.width / W, e = (1 - k) ** 1.6, z = 1 + KICK.z * e, d = KICK.amp * e * Math.cos(k * 21), w = W / z, h = H / z;
  const x = clamp((W - w) / 2 - Math.cos(KICK.ang) * d, 0, W - w), y = clamp((H - h) / 2 - Math.sin(KICK.ang) * d, 0, H - h); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false; c.drawImage(cv, x * s, y * s, w * s, h * s, 0, 0, W, H); c.restore();
}

/* ---------- tiếng: tạo bằng code. Đòn nặng ba lớp: gió rít, kim loại vỡ, trầm dưới đáy ---------- */
let ac = null, noise = null; const lastS = {};
function audioCtx(n, gap = 50) { const AC = window.AudioContext, t = performance.now(); if (!AC || window.DBG_HOLD || t - (lastS[n] || -1e9) < gap) return null; ac = ac || new AC(); if (ac.state !== 'running') { ac.resume(); return null; } lastS[n] = t; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; }
function env(node, t, v, at, l) { const q = ac.createGain(); q.gain.setValueAtTime(.0001, t); q.gain.linearRampToValueAtTime(v, t + at); q.gain.exponentialRampToValueAtTime(.0001, t + at + l); node.connect(q); q.connect(ac.destination); }
function nz(type, f0, f1, Q, v, at, l, d = 0) { const t = ac.currentTime + d, n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = noise; n.loop = true; b.type = type; b.Q.value = Q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + at + l); n.connect(b); env(b, t, v, at, l); n.start(t, Math.random() * .5); n.stop(t + at + l + .02); }
function tone(type, f0, f1, v, at, l, d = 0) { const t = ac.currentTime + d, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + at + l); env(o, t, v, at, l); o.start(t); o.stop(t + at + l + .02); }
function thud(p) { if (!audioCtx('thud', 55)) return; nz('lowpass', 3200, 180, .7, .16 + p * .3, .002, .09 + p * .28); tone('sine', 150, 32, .22 + p * .4, .002, .1 + p * .3); }
function whoosh() { if (!audioCtx('gio', 60)) return; nz('bandpass', 420, 2300, 1.2, .3, .03, .16); }
function waterSfx(p = 1, hot) { if (!audioCtx('nuoc', 70)) return; nz('bandpass', 700 * p, 2500 * p, 1.4, .26, .03, .2); for (let i = 0; i < 3; i++) tone('sine', rnd(380, 700) * p, rnd(900, 1500) * p, .05, .008, .05, .03 + i * .045); if (hot) nz('highpass', 4200, 6000, .7, .07, .02, .22); }
function burstSfx(hot) { if (!audioCtx('vo', 90)) return; nz('lowpass', 5200, 200, .8, .5, .004, .42); nz('bandpass', 1800, 500, 1, .3, .03, .4, .05); tone('sine', 120, 38, .55, .004, .3); if (hot) nz('highpass', 3800, 7000, .6, .16, .02, .5, .05); }
function swingSfx(p = 1) { if (!audioCtx('vung', 80)) return; nz('bandpass', 170 * p, 760 * p, 1.1, .6, .07, .2); nz('bandpass', 1500 * p, 3600 * p, 2, .12, .06, .12); }
function heavySfx(p = 1) { if (!audioCtx('nang', 90)) return; nz('bandpass', 900 * p, 160, .8, .45, .004, .4); for (const [f, v] of [[196, .13], [418, .1], [733, .08], [1210, .06]]) tone('square', f * p, f * p * .93, v * .7, .002, .22); nz('highpass', 2600, 1400, .7, .34, .002, .12); nz('lowpass', 1500, 90, .7, .5, .01, .5, .03); tone('sine', 74, 25, .95, .006, .6); }
function roarSfx() { if (!audioCtx('gam', 400)) return; const t = ac.currentTime, b = ac.createBiquadFilter(), o = ac.createOscillator(), l = ac.createOscillator(), q = ac.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(420, t); b.frequency.linearRampToValueAtTime(760, t + .3); b.frequency.linearRampToValueAtTime(300, t + 1); b.Q.value = 1.3; o.type = 'sawtooth'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(48, t + 1); l.frequency.value = 27; q.gain.value = 14; l.connect(q); q.connect(o.frequency); o.connect(b); env(b, t, .7, .1, .95); o.start(t); l.start(t); o.stop(t + 1.1); l.stop(t + 1.1); nz('bandpass', 700, 260, .7, .2, .1, .8); tone('sine', 46, 28, .6, .08, .9); }
