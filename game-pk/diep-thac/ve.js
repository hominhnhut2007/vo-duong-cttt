// Thác dạng 2 (người cá) và dạng 3 (Thống Soái giáp Terminator): vẽ bằng mảnh cắt từ ảnh mẫu (mau.js), đơn vị là pixel sân.
// Góc trong dữ liệu giữ nguyên nghĩa cũ: góc tay thật = góc ghi - độ nghiêng thân. Đứng yên thì dán nguyên ảnh mẫu.
// HK: 1 = bản đúng cỡ sân, 2 = bản nét cao (cảnh cận và lớp phủ nét cao của sân đấu, xem hdHead ở cuối).
let HK = 1; const REST = { 2: 13, 3: 2 }, U = SPRK;
const sharp = im => { // phóng 3 lần không nội suy rồi mới thu về cỡ màn hình: cạnh pixel đều và sắc
  if (im.big) return im.big; if (!im.complete || !im.naturalWidth) return null; const c = document.createElement('canvas'); c.width = im.naturalWidth * 3; c.height = im.naturalHeight * 3; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, c.width, c.height); return im.big = c; };
const FX3 = {}; // bản giáp thức tỉnh (xanh sáng) và bản tối cho tay phía sau
function sheet(M, kind) {
  const im = HK === 2 ? M.hd : M.lo; if (!kind) return HK === 2 ? sharp(im) : im;
  const k = kind + HK; if (FX3[k]) return FX3[k]; if (!im.complete || !im.naturalWidth) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const b = a[i + 2] > a[i] + 10; if (kind.includes('s') && b) { a[i] = Math.min(255, a[i] * 1.05 + 6); a[i + 1] = Math.min(255, a[i + 1] * 1.22 + 10); a[i + 2] = Math.min(255, a[i + 2] * 1.2 + 16); } if (kind.includes('d')) for (let j = 0; j < 3; j++) a[i + j] *= .74; }
  q.putImageData(d, 0, 0); c.complete = true; c.naturalWidth = c.width; c.naturalHeight = c.height; return FX3[k] = HK === 2 ? sharp(c) : c;
}
function mp(M, n, x, y, a, kind) { // đặt mảnh n: gốc mảnh ở (x, y), xoay tới góc a
  const P = M.P[n], im = sheet(M, kind), k = HK === 2 ? 6 : 1; if (!im) return; const r = a === undefined ? 0 : -(a - P[6]) * R, sn = v => HK === 2 ? Math.round(v * 2) / 2 : Math.round(v);
  if (Math.abs(r) < .035) return g.drawImage(im, P[0] * k, P[1] * k, P[2] * k, P[3] * k, sn(x - P[4]), sn(y - P[5]), P[2], P[3]);
  g.save(); g.translate(sn(x), sn(y)); g.rotate(r); g.drawImage(im, P[0] * k, P[1] * k, P[2] * k, P[3] * k, -P[4], -P[5], P[2], P[3]); g.restore();
}
const LEN = (J, a, b) => Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]);
const turn = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
const SOLE = { 2: [15.5, 11.5], 3: [18, 18] }; // cổ chân tới mặt đất, chân sau và chân trước (ảnh vẽ có phối cảnh nên lệch nhau)
function legs(M, form, p) { // toạ độ gối, cổ chân (gốc ở hông) và độ cao hông
  const J = M.J, o = {}; for (const [s, t, k] of [['L', p.tL, p.kL], ['R', p.tR, p.kR]]) { const h = J['h' + s], a = dir(t, LEN(J, 'h' + s, 'k' + s)), b = dir(k, LEN(J, 'k' + s, 'a' + s)), K = [h[0] + a[0], h[1] + a[1]]; o[s] = { h, K, A: [K[0] + b[0], K[1] + b[1]] }; }
  o.dL = o.L.A[1] + SOLE[form][0]; o.dR = o.R.A[1] + SOLE[form][1]; o.d = Math.max(o.dL, o.dR); return o;
}
// hai chân đều trụ mà một bàn chân còn cách đất một chút: duỗi chân đó ra cho chạm đất (góc nhỏ lại, đoạn chân không dài thêm)
function plant(M, form, p) {
  let G = legs(M, form, p); if (p.air || p.ride || p.rot) return [G, p]; const s = G.dL < G.dR ? 'L' : 'R', gap = G.d - G['d' + s], t = p['t' + s], k = p['k' + s];
  if (gap < .8 || gap > 24 || Math.abs(k) > 42 || Math.abs(t) > 74 || p['f' + s]) return [G, p];
  const want = G.d - gap * clamp((gap - 15) / 9, 0, 1); let a = 0, b = 1; for (let i = 0; i < 9; i++) { const m = (a + b) / 2, q = legs(M, form, { ...p, ['t' + s]: t * m, ['k' + s]: k * m }); if (q['d' + s] < want) b = m; else a = m; }
  p = { ...p, ['t' + s]: t * a, ['k' + s]: k * a }; G = legs(M, form, p); return [G, p];
}
function place(M, form, p, G, top) { // dời gốc toạ độ về hông; ngã, nằm thì nhấc lên cho không chỗ nào lún đất
  let y = p.y * U + (p.ride ? -46 : p.air ? (form === 3 ? -70 : -54.6) : -G.d);
  if (p.rot && !p.air) { const t = p.rot * R, low = (v, r) => v[0] * Math.sin(t) + v[1] * Math.cos(t) + r, u = (p.torso - REST[form]) * R, sag = y + Math.max(low(G.L.A, 14), low(G.R.A, 14), low([0, 0], form === 3 ? 20 : 15), low(turn(form === 3 ? [-29, -45] : [-14, -top * .6], u), form === 3 ? 25 : 11), low(turn([4, -top], u), form === 3 ? 26 : 16)); if (sag > 0) y -= sag; }
  if ((!p.air || p.prone) && !p.ride && p.rot <= 0 && !cut) { g.beginPath(); g.rect(-900, -900, 1800, 908); g.clip(); } // đuôi, áo choàng không chọc xuống dưới mặt đất
  g.translate(Math.round(p.x * U), Math.round(y)); if (p.rot) g.rotate(p.rot * R);
}
const rest = { 2: { L: -4.4, R: 16.6 }, 3: { L: -13, R: 5 } };
function footRot(form, s, p, G) { // bàn chân: theo góc ghi trong động tác; không ghi mà chân đang nhấc thì tự xoay theo ống chân
  const f = p['f' + s] || 0; if (form === 3 && !p.air && !p.rot) { // ủng to: chỉ được xoay tới khi mũi hoặc gót vừa chạm đất
    const free = Math.max(0, G.d - G['d' + s]), left = s === 'L' && p.flip, lim = r => Math.asin(clamp(free / r, 0, 1)) / R, r = f ? -f : (p['k' + s] - rest[3][s]) * .8 * clamp((free - 2) / 9, 0, 1); return clamp(r, -lim(left ? 20 : 34), lim(left ? 34 : 20)); }
  if (f) return -f; const w = p.air ? 1 : clamp((G.d - G['d' + s] - 2) / 9, 0, 1); return clamp((p['k' + s] - rest[form][s]) * .8 * w, -70, 70);
}
function fig2(p) {
  const M = MAU[2], J = M.J; let G; [G, p] = plant(M, 2, p); const u = p.torso - 13, t = u * R; g.save(); if (p.turn) g.scale(-1, 1);
  if (p.ride) { g.save(); g.translate(31 * U + p.x * U, p.y * U); g.scale(U, U); part('moto'); g.restore(); }
  place(M, 2, p, G, 34); const T = j => turn(J[j], t);
  { const [x, y] = turn(J.tail, t * .5); mp(M, 'tail', x, y, lie(p, 78) - (u * .5 + (p.tail || 0) - 6)); }
  const leg = s => { const q = G[s]; mp(M, s === 'L' && p.flip ? 'ftL' : 'ftR', q.A[0], q.A[1], footRot(2, s, p, G)); mp(M, 'sh' + s, q.K[0], q.K[1], p['k' + s]); mp(M, 'th' + s, q.h[0], q.h[1], p['t' + s]); };
  leg('R'); mp(M, 'pelv', 0, 0, -u * .4); leg('L');
  mp(M, 'torso', 0, 0, -u);
  const arm = (s, a, f) => { if (f < a) a = f = (a + f) / 2; const [x, y] = T('s' + s), e = dir(a, LEN(J, 's' + s, 'e' + s)); mp(M, 'fa' + s, x + e[0], y + e[1], f); mp(M, 'ua' + s, x, y, a); }; // khuỷu không gập ngược
  arm('B', p.aB - p.torso, p.fB - p.torso);
  { const [x, y] = T('neck'), h = u + p.head + 10; mp(M, 'head', x, y, Math.abs(h) < 3.5 ? 0 : -h); } // đầu nằm trên tay sau, không bị che mặt
  arm('F', p.aF - p.torso, p.fF - p.torso);
  g.restore();
}
function fig3(p) { // giáp Terminator: chân ngắn to, thân thùng phuy, tay ngoài (tay F) cầm gươm, tay gần người xem (tay B) là Power Fist gắn súng đôi
  const M = MAU[3], J = M.J; let G; [G, p] = plant(M, 3, p); const u = p.torso - REST[3], t = u * R, B = p.build ?? 1, on = v => B >= v, tm = performance.now() / 16.7, wake = typeof me !== 'undefined' && me && me.silver3 && me.form === 3 && !cut, K = wake ? 's' : undefined, D = wake ? 'sd' : 'd';
  const rod = (a, b) => { line(a[0], a[1], b[0], b[1], 5, P3.o); line(a[0], a[1], b[0], b[1], 3, P3.steel); }, T = j => turn(J[j], t), l1 = LEN(J, 'sN', 'eN'), l2 = LEN(J, 'eN', 'hN');
  g.save(); if (p.turn) g.scale(-1, 1); place(M, 3, p, G, 58);
  const leg = s => { const q = G[s]; if (!on(.15)) { rod(q.h, q.K); rod(q.K, q.A); return; }
    mp(M, s === 'L' && p.flip ? 'btL' : 'btR', q.A[0], q.A[1], footRot(3, s, p, G), K); mp(M, 'th' + s, q.h[0], q.h[1], p['t' + s], K); mp(M, 'sh' + s, q.K[0], q.K[1], p['k' + s], K); };
  const dip = p.dip || 0; if (dip) g.translate(0, dip); // nhịp thở: thân hạ 0-2 px, hai chân đứng im
  if (wake && on(.8)) { g.save(); g.rotate(t); g.scale(.78, .78); SILVER3 = 1; cape(tm, p); SILVER3 = 0; g.restore(); } // thức tỉnh: áo choàng đỏ
  // khuỷu chỉ gập ra trước
  const bend = (a, f) => f < a ? [(a + f) / 2, (a + f) / 2] : [a, f];
  const S = T('sF'), [a1, f1] = bend(p.aF - p.torso, p.fF - p.torso), e1 = dir(a1, l1), E = [S[0] + e1[0], S[1] + e1[1]], h1 = dir(f1, l2), N = [E[0] + h1[0], E[1] + h1[1]], bl = (p.bl ?? p.fF + 56) - p.torso;
  const lay = p.rot < -40 && p.rot > -140 ? clamp((-40 - p.rot) / 40, 0, 1) : 0, S2 = turn([J.sN[0] + 20 * lay, J.sN[1]], t) /* nằm ngửa: vai trước xoay vào, không cấn sàn */, e2 = dir(bend(p.aB - p.torso, p.fB - p.torso)[0], l1), E2 = [S2[0] + e2[0], S2[1] + e2[1]]; let [a2, f2] = bend(p.aB - p.torso, p.fB - p.torso);
  if (!p.air && !p.rot) for (let i = 0; i < 20 && E2[1] + Math.cos(f2 * R) * 54 + Math.abs(Math.sin(f2 * R)) * 20 > G.d - 1; i++) f2 += 5; // nắm đấm to không lún xuống sàn
  const hold = () => { // tay cầm gươm nằm sau thân và vai, giơ cao cũng không che mặt
    if (on(.5)) mp(M, 'ua', S[0], S[1], a1, D); else rod(S, E);
    if (on(.92)) { const wp = p.wp || 'sword'; if (wake) flames(N[0], N[1], bl, p.glow3, tm); mp(M, wp, N[0], N[1], bl); if (p.glow3 && wp === 'sword') { g.save(); g.translate(N[0], N[1]); g.rotate(-bl * R); g.globalAlpha = .22 + .12 * Math.sin(tm / 3); g.fillStyle = '#ffe68a'; g.fillRect(-9, 32, 18, 74); g.restore(); } }
    if (on(.5)) mp(M, 'fa', E[0], E[1], f1, K); else rod(E, N);
  };
  if (p.wing && on(.65)) { g.save(); g.rotate(t); g.scale(p.wing * 1.35, 1.35); mp(M, 'wings', 0, 10, 0); g.restore(); } // cánh vàng của Thiên Thần Máu, mọc từ ba lô
  if (on(.65)) mp(M, 'spk', 0, 0, -u, K);
  { const [x, y] = turn(J.tail, t * .5); mp(M, 'tail', x, y, lie(p, 52) - (u * .5 + (p.tail || 0))); }
  hold();
  if (on(.15)) mp(M, 'pelv', 0, 0, -u * .4); if (dip) g.translate(0, -dip); leg('R'); leg('L'); if (dip) g.translate(0, dip); if (on(.35)) mp(M, 'loin', J.loin[0], J.loin[1], clamp(-u * .3 + (p.tL + p.tR - 3) * .12 - (p.flow || 0) * 14, -30, 30), K);
  if (on(.35)) mp(M, 'torso', 0, 0, -u, K); else { rod(turn([0, 4], t), turn([0, -56], t)); for (let i = 0; i < 4; i++) rod(turn([-14, -48 + i * 10], t), turn([14, -48 + i * 10], t)); }
  if (wake) { g.save(); g.rotate(t); g.scale(.62, .62); const n = me.seals3 ?? 3; [[-40, -34, 2], [52, -36, 2], [30, -28, 2]].slice(0, n).forEach(q => seal3(...q)); g.restore(); }
  const fist = () => {
    if (on(.5)) { mp(M, 'uaB', S2[0], S2[1], a2, K); mp(M, 'faB', E2[0], E2[1], f2, K); if (p.gear) gear3(M, p, E2, f2); if (p.muzzle && p.gear === 'plas') muzzle3(E2, f2); } else { const h2 = dir(f2, l2); rod(S2, E2); rod(E2, [E2[0] + h2[0], E2[1] + h2[1]]); }
    if (on(.65)) mp(M, 'pauN', S2[0], S2[1], -u + clamp((a2 + 4) * .2, -20, 24), K);
  };
  { const [x, y] = T('neck'), h = u + p.head + 3, hh = Math.abs(h) < 3.5 ? 0 : h; g.save(); g.translate(Math.round(x), Math.round(y)); if (hh) g.rotate(hh * R); const V = p.visor ?? 1, eye = V < 1 ? [[-2.7, -15.6], [7.4, -15.2]] : [[-3.6, -8.6], [15.6, -8.6]]; if (V < 1) mp(M, 'head', 0, 0, 0); if (V > 0) mp(M, 'helm', 0, -(1 - V) * 46, 0); /* visor: 0 còn để mặt trần, 1 mũ đã khoá kín */ if (p.eyes && (V === 1 || !V)) for (const [ex, ey] of eye) { g.globalAlpha = p.eyes * .5; g.fillStyle = '#7dc4ff'; g.beginPath(); g.ellipse(ex, ey, V ? 5 : 3.3, V ? 2.6 : 1.9, 0, 0, 6.284); g.fill(); g.globalAlpha = p.eyes; g.fillStyle = '#eaf4ff'; g.beginPath(); g.ellipse(ex, ey, 1.5, 1, .2, 0, 6.284); g.fill(); g.globalAlpha = 1; } g.restore(); }
  if (on(.35)) mp(M, 'collar', 0, 0, -u, K);
  if (on(.65)) mp(M, 'pauF', S[0], S[1], -u + clamp((a1 - 20) * .2, -20, 26), K);
  fist(); g.restore();
}
function gear3(M, p, E, f) { // trang bị quân đoàn lắp lên Power Fist: vuốt sét, súng plasma, hàm kẹp, khiên bão
  if (p.gear === 'grip') { const q = dir(f, 56); mp(M, 'grip', E[0] + q[0], E[1] + q[1], f); return; }
  if (p.gear === 'shd') { const q = dir(f, 58); mp(M, 'shd', E[0] + q[0], E[1] + q[1] + 22, -(p.torso - REST[3]) * .5); return; }
  mp(M, p.gear, E[0], E[1], f);
}
function muzzle3(E, f) { // lửa điện ở hai nòng súng gắn trên Power Fist
  if (!((performance.now() / 45 | 0) % 2)) return; g.save(); g.translate(E[0], E[1]); g.rotate(-f * R); disc(23, 56, 10, '#22b07a'); disc(23, 54, 6, '#e6fff2'); for (const a of [-.6, 0, .6]) bolt(23, 50, 23 + Math.sin(a) * 30, 50 + Math.cos(a) * 30, '#5ff0b4'); g.restore();
}
function flames(x, y, a, hot, t) { // gươm bốc lửa khi đã thức tỉnh
  g.save(); g.translate(x, y); g.rotate(-a * R); const k = hot ? 1 : .55;
  for (let i = 0; i < 12; i++) { const yy = 34 + i * 7, fl = (Math.sin(t / 2.6 + i * 1.9) + 1) / 2; for (const s of [-1, 1]) for (const [q, c] of [[1, '#c84a2a'], [.6, '#ffb04a'], [.3, '#fff0a0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(s * (9 + fl * 2), yy, (2.5 + fl * 4) * k * q, (5 + fl * 6) * k * q, 0, 0, 6.284); g.fill(); } }
  g.restore();
}
const lie = (p, a) => p.rot < -4 && p.rot > -130 && (!p.air || p.prone) ? Math.max(a, 118 + p.rot) * clamp((-4 - p.rot) / 16, 0, 1) : 0; // nằm ngửa thì đuôi duỗi theo chân, không chọc xuống đất
const fig = (p, form) => form === 3 ? fig3(p) : fig2(p);
// đứng yên: ảnh mẫu nguyên vẹn; hông nhún 0-2 px (gối chùng, bàn chân đứng im), hai tay ở mép trễ theo nhịp thở, đuôi đung đưa
function still(a, form) {
  if (form === 3) { const m = a._mo, live = window.MOTION && MOTION.on && m, e = live ? clamp(m.idle / 24, 0, 1) : 0; return fig3({ ...a.pose, dip: live ? Math.round((1 + Math.sin(m.ph)) * e) : 0 }); } // giáp cứng: chỉ nhún nhẹ theo nhịp thở
  const M = MAU[form], P = M.P.full, k = HK === 2 ? 6 : 1, im = sheet(M), J = M.J, m = a._mo; if (!im) return; const live = window.MOTION && MOTION.on && m, e0 = live ? clamp(m.idle / 24, 0, 1) : 0, e = e0 * e0 * (3 - 2 * e0), ph = live ? m.ph : 0, drop = Math.round((1 + Math.sin(ph)) * 1.2 * e);
  const X = Math.round(-P[4]), Y = Math.round(-P[5]), w = P[2], h = P[3], cutY = Math.round(P[5] - M.O[1] * -1), foot = Math.round(h * .9), D = (sx, sy, sw, sh, dx, dy) => sh > 0 && g.drawImage(im, (P[0] + sx) * k, (P[1] + sy) * k, sw * k, sh * k, dx, dy, sw, sh);
  mp(M, 'tail', M.O[0] + J.tail[0], M.O[1] + J.tail[1] + drop, live ? -clamp(Math.sin(ph * .8) * 3 * e, -4, 4) : 0);
  const L = foot - cutY; let sy = cutY, dy = Y + cutY + drop; for (let i = 0; i <= drop; i++) { const hh = Math.round(L * (i + 1) / (drop + 1)) - Math.round(L * i / (drop + 1)), keep = i < drop ? hh - 1 : hh; D(0, sy, w, keep, X, dy); sy += hh; dy += keep; }
  D(0, foot, w, h - foot, X, Y + foot);
  const mid = w / 2; for (let c = 0; c < w; c += 3) { const cw = Math.min(3, w - c), far = clamp((Math.abs(c + 1 - mid) / mid - .5) / .4, 0, 1), up = Math.round(far * Math.sin(ph - .9 - far * .8 + (c > mid ? .5 : 0)) * 1.6 * e); D(c, 0, cw, cutY + 1, X + c, Y + drop + up); }
}
const gesturing = (m, form) => !!(m && form === 2 && window.MOTION && MOTION.on && (m.idle < 3 || m.idle >= 168 && (m.idle - 168) % 330 < 84));
const calm = a => a.an === 'idle' && !gesturing(a._mo, a.form) && !(a._mo && a._mo.idle < 3) && !a.silver3; // thức tỉnh rồi thì có áo choàng, lửa: vẽ bằng khung xương
function paint(a) { calm(a) ? still(a, a.form) : fig(a.pose, a.form); }
function hdHead(c, z, a) { // lớp phủ nét cao của sân đấu (arena.js): vẽ lại cả người ở độ phân giải màn hình, rồi hào quang phía trước
  const h = a.hd, keep = g, real = a.pose; a.pose = h.pose || real; g = c; HK = 2; c.save(); c.setTransform(z, 0, 0, z, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  try { c.save(); c.translate(h.x, h.y); c.scale(h.face, 1); if (h.clip) { c.beginPath(); c.rect(-400, -500, 800, 501 + a.alt); c.clip(); } paint(a); c.restore(); auraDraw(a, true); } finally { c.restore(); g = keep; HK = 1; a.pose = real; }
}
