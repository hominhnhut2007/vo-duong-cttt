// Thác dạng 2 (người cá) và dạng 3 (Thống Soái giáp Terminator): vẽ bằng mảnh cắt từ ảnh mẫu (mau.js), đơn vị là pixel sân.
// Góc trong dữ liệu giữ nguyên nghĩa cũ: góc tay thật = góc ghi - độ nghiêng thân. Đứng yên thì dán nguyên ảnh mẫu.
// HK: 1 = bản đúng cỡ sân, 2 = bản nét cao (cảnh cận và lớp phủ nét cao của sân đấu, xem hdHead ở cuối).
let HK = 1; const REST = { 2: 13, 3: 2 }, U = SPRK;
const sharp = im => { // phóng 3 lần không nội suy rồi mới thu về cỡ màn hình: cạnh pixel đều và sắc
  if (im.big) return im.big; if (!im.complete || !im.naturalWidth) return null; const c = document.createElement('canvas'); c.width = im.naturalWidth * 3; c.height = im.naturalHeight * 3; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, c.width, c.height); return im.big = c; };
const FX3 = {}; // bản giáp thức tỉnh (thép xám Grey Knight) và bản tối cho tay phía sau
const GREY3 = [[8, 10, 16], [30, 36, 46], [66, 76, 92], [112, 126, 144], [172, 186, 202], [238, 246, 252]]; // xám bạc ánh xanh thép; viền vàng, chữ nổi, sáp đỏ giữ nguyên
const steel3 = (r, gg, b) => { const v = clamp((r * .3 + gg * .59 + b * .11) / 146, 0, 1) ** .86 * 4.99, i = v | 0, f = v - i; return [0, 1, 2].map(j => GREY3[i][j] + (GREY3[i + 1][j] - GREY3[i][j]) * f); };
const sheet = (M, kind) => { const im = raw(M, kind); return im && HK === 2 ? sharp(im) : im; };
function raw(M, kind) { // cả tấm ở cỡ gốc, đã đổi màu theo kind
  const im = HK === 2 ? M.hd : M.lo; if (!kind) return im;
  const k = kind + HK; if (FX3[k]) return FX3[k]; if (!im.complete || !im.naturalWidth) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const b = a[i + 2] > a[i] + 10 && !(a[i + 1] - a[i] > 62 && a[i + 2] > 180) /* đèn điện giữ màu xanh */; if (kind.includes('s') && b) { const q = steel3(a[i], a[i + 1], a[i + 2]); a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } if (kind.includes('d')) for (let j = 0; j < 3; j++) a[i + j] *= .74; }
  q.putImageData(d, 0, 0); c.complete = true; c.naturalWidth = c.width; c.naturalHeight = c.height; return FX3[k] = c;
}
// mỗi mảnh cắt sẵn ra một tấm nhỏ rồi dùng lại: vẽ từ tấm lớn 2000 x 3300 thì mỗi khung hình mất gấp nhiều lần
function cell(M, n, kind) {
  const k = n + '|' + (kind || '') + HK, C = M.cell || (M.cell = {}); if (C[k]) return C[k]; const im = raw(M, kind); if (!im || !im.complete || !im.naturalWidth) return null;
  const P = M.P[n], z = HK === 2 ? 6 : 1, q0 = HK === 2 ? 2 : 1, c = document.createElement('canvas'); c.width = P[2] * z; c.height = P[3] * z; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(im, P[0] * q0, P[1] * q0, P[2] * q0, P[3] * q0, 0, 0, c.width, c.height); return C[k] = c;
}
function mp(M, n, x, y, a, kind) { // đặt mảnh n: gốc mảnh ở (x, y), xoay tới góc a
  const P = M.P[n], im = cell(M, n, kind); if (!im) return; const r = a === undefined ? 0 : -(a - P[6]) * R, sn = v => HK === 2 ? Math.round(v * 2) / 2 : Math.round(v);
  if (Math.abs(r) < .035) return g.drawImage(im, sn(x - P[4]), sn(y - P[5]), P[2], P[3]);
  g.save(); g.translate(sn(x), sn(y)); g.rotate(r); g.drawImage(im, -P[4], -P[5], P[2], P[3]); g.restore();
}
const LEN = (J, a, b) => Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]);
const turn = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
const SOLE = { 2: [15.5, 11.5], 3: [18, 18] }; // cổ chân tới mặt đất, chân sau và chân trước (ảnh vẽ có phối cảnh nên lệch nhau)
function legs(M, form, p) { // toạ độ gối, cổ chân (gốc ở hông) và độ cao hông
  const J = M.J, o = {}; for (const [s, t, k] of [['L', p.tL, p.kL], ['R', p.tR, p.kR]]) { const h = [J['h' + s][0] * (1 - (form === 3 ? .4 /* ủng to: khép vừa, không chồng lên nhau */ : .78) * (p.hn || 0)), J['h' + s][1]], a = dir(t, LEN(J, 'h' + s, 'k' + s)), b = dir(k, LEN(J, 'k' + s, 'a' + s)), K = [h[0] + a[0], h[1] + a[1]]; o[s] = { h, K, A: [K[0] + b[0], K[1] + b[1]] }; }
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
  if ((!p.air || p.prone || p.land) && !p.ride && p.rot <= 0 && !cut) { g.beginPath(); g.rect(-900, -900, 1800, 908); g.clip(); } // đuôi, áo choàng không chọc xuống dưới mặt đất
  g.translate(Math.round(p.x * U), Math.round(y)); if (p.rot) g.rotate(p.rot * R);
}
const rest = { 2: { L: -4.4, R: 16.6 }, 3: { L: -13, R: 5 } };
function footRot(form, s, p, G) { // bàn chân: theo góc ghi trong động tác; không ghi mà chân đang nhấc thì tự xoay theo ống chân
  const chay = CHAN.on(p) && p['r' + s] !== undefined; if (chay && form !== 3) return -p['r' + s];
  const f = chay ? p['r' + s] || .01 : p['f' + s] || 0; if (form === 3 && !p.air && !p.rot) { // ủng to: chỉ được xoay tới khi mũi hoặc gót vừa chạm đất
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
  if (p.nam) { g.save(); g.translate(-15, 0); g.scale(1 - .28 * p.nam, 1); g.translate(15, 0); } mp(M, 'torso', 0, 0, -u); if (p.nam) g.restore();
  const arm = (s, a, f) => { if (s === 'B' && p.nam > .75) return; if (f < a) a = f = (a + f) / 2; const D = p.nam && window.KHUNGDON ? KHUNGDON.doi(p.nam, T('sF'), T('sB')) : null, [x, y] = D ? D[s === 'F' ? 0 : 1] : T('s' + s), e = dir(a, LEN(J, 's' + s, 'e' + s)); mp(M, 'fa' + s, x + e[0], y + e[1], f); mp(M, 'ua' + s, x, y, a); }; // khuỷu không gập ngược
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
    mp(M, s === 'L' && p.flip ? 'btL' : 'btR', q.A[0], q.A[1], footRot(3, s, p, G), K); const m = CHAN.on(p) ? 'L' : s; /* chạy: hai chân dùng chung bộ giáp nhìn nghiêng */ mp(M, 'th' + m, q.h[0], q.h[1], p['t' + s], K); mp(M, 'sh' + m, q.K[0], q.K[1], p['k' + s], K); };
  const dip = p.dip || 0; if (dip) g.translate(0, dip); // nhịp thở: thân hạ 0-2 px, hai chân đứng im
  if (wake && on(.8)) { g.save(); g.rotate(t); g.scale(.78, .78); SILVER3 = 1; cape(tm, p); SILVER3 = 0; g.restore(); } // thức tỉnh: áo choàng đỏ
  // khuỷu chỉ gập ra trước
  const bend = (a, f) => f < a ? [(a + f) / 2, (a + f) / 2] : [a, f];
  const S = T('sF'), [a1, f1] = bend(p.aF - p.torso, p.fF - p.torso), e1 = dir(a1, l1), E = [S[0] + e1[0], S[1] + e1[1]], h1 = dir(f1, l2), N = [E[0] + h1[0], E[1] + h1[1]], bl = (p.bl ?? p.fF + 56) - p.torso;
  const lay = p.rot < -40 && p.rot > -140 ? clamp((-40 - p.rot) / 40, 0, 1) : 0, S2 = turn([J.sN[0] + 20 * lay, J.sN[1]], t) /* nằm ngửa: vai trước xoay vào, không cấn sàn */, e2 = dir(bend(p.aB - p.torso, p.fB - p.torso)[0], l1), E2 = [S2[0] + e2[0], S2[1] + e2[1]]; let [a2, f2] = bend(p.aB - p.torso, p.fB - p.torso);
  if (!p.air && !p.rot) for (let i = 0; i < 20 && E2[1] + Math.cos(f2 * R) * 54 + Math.abs(Math.sin(f2 * R)) * 20 > G.d - 1; i++) f2 += 5; // nắm đấm to không lún xuống sàn
  const hold = () => { // tay cầm gươm nằm sau thân và vai, giơ cao cũng không che mặt
    if (on(.5)) mp(M, 'ua', S[0], S[1], a1, D); else rod(S, E);
    if (on(.92)) { // vũ khí: thép trơn, vài giây mới có một nhịp sét tâm linh giật lên
      const wp = p.wp || 'sword', live = !p.cold, up = !p.air && !p.rot; let [wx, wy] = N; const c = Math.cos(bl * R);
      if (wp === 'sword' && up) { // cán dài: tay trượt trên cán cho lưỡi và đốc không lún sâu xuống sàn
        const tip = wy + 148 * c - G.d - 8, butt = wy - 92 * c - G.d; const sl = c > .2 && tip > 0 ? Math.min(46, tip / c) : c < -.2 && butt > 0 ? -Math.min(46, butt / -c) : 0; const q = dir(bl, -sl); wx += q[0]; wy += q[1]; }
      g.save(); if (up) { g.beginPath(); g.rect(-400, -600, 800, 604 + G.d); g.clip(); } // cắm xuống sàn thì phần dưới đất bị che
      if (live) { const [jx, jy] = twitch(tm, 1, wake); wx += jx; wy += jy; }
      mp(M, wp, wx, wy, bl); if (live) psy3(wx, wy, bl, wp, tm, wake); g.restore();
    }
    if (on(.5)) mp(M, 'fa', E[0], E[1], f1, K); else rod(E, N);
  };
  if (p.wing && on(.65)) { g.save(); g.rotate(t); g.scale(p.wing * 1.35, 1.35); mp(M, 'wings', 0, 10, 0); g.restore(); } // cánh vàng của Thiên Thần Máu, mọc từ ba lô
  if (on(.9) && !p.cold) psyRing(tm, wake);
  if (on(.65)) mp(M, 'spk', 0, 0, -u, K);
  { const [x, y] = turn(J.tail, t * .5); mp(M, 'tail', x, y, lie(p, 52) - (u * .5 + (p.tail || 0))); }
  hold();
  if (on(.15)) mp(M, 'pelv', 0, 0, -u * .4); if (dip) g.translate(0, -dip); if (p.hn > .3) g.filter = 'brightness(.82)'; leg('R'); if (p.hn > .3) g.filter = 'none'; leg('L'); if (dip) g.translate(0, dip); if (on(.35)) mp(M, 'loin', J.loin[0], J.loin[1], clamp(-u * .3 + (p.tL + p.tR - 3) * .12 - (p.flow || 0) * 14, -30, 30), K);
  if (on(.35)) mp(M, 'torso', 0, 0, -u, K); else { rod(turn([0, 4], t), turn([0, -56], t)); for (let i = 0; i < 4; i++) rod(turn([-14, -48 + i * 10], t), turn([14, -48 + i * 10], t)); }
  const fist = () => {
    if (on(.5)) { mp(M, 'uaB', S2[0], S2[1], a2, K); mp(M, 'faB', E2[0], E2[1], f2, K); if (p.gear) gear3(M, p, E2, f2); if (p.muzzle && p.gear === 'plas') muzzle3(E2, f2); } else { const h2 = dir(f2, l2); rod(S2, E2); rod(E2, [E2[0] + h2[0], E2[1] + h2[1]]); }
    if (on(.65)) mp(M, 'pauN', S2[0], S2[1], -u + clamp((a2 + 4) * .2, -20, 24), K);
  };
  if (wake && me.halo3) { // vòng halo sau đầu: có từ lần tuyệt kỹ thứ hai trong hiệp, sáng lên theo nhịp sét
    const [x, y] = T('neck'), k = p.halo ?? 1, b = beat3(tm, wake); if (k > .05) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate((u + p.head + 3) * R); g.translate(3, -20); g.scale(k, k); g.beginPath(); g.rect(-60, -60, 120, 70); g.clip(); /* nửa dưới khuất sau thân */ for (const [r, al] of [[52, .1], [42, .16]]) { g.globalAlpha = al + b * .2; g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, 0, r, 0, 6.284); g.fill(); } g.globalAlpha = 1; mp(M, 'halo', 0, 0, 0); g.restore(); } }
  { const [x, y] = T('neck'), h = u + p.head + 3, hh = Math.abs(h) < 3.5 ? 0 : h; g.save(); g.translate(Math.round(x), Math.round(y)); if (hh) g.rotate(hh * R); const V = p.visor ?? (wake ? 1 : 0), eyes = Math.max(p.eyes || 0, wake ? .75 : 0); // mặt là mặt dạng 1 (từng pixel của ảnh mẫu), đội nguyệt quế; visor 1: đội mũ Grey Knight (tự đội khi đã thức tỉnh)
    if (V < 1) mp(M, p.mat || (cut ? 'mat' : MAT3), 1, 2, 0); if (V > 0) mp(M, 'helm', 0, -6 - (1 - V) * 46, 0);
    if (eyes && (V === 1 || !V)) for (const [ex, ey] of V ? [[-3.4, -13.2], [15.2, -13.4]] : [[1.9, -13.6], [12.6, -13.6]]) { g.globalAlpha = eyes * .5; g.fillStyle = '#7dc4ff'; g.beginPath(); g.ellipse(ex, ey, V ? 5 : 3.6, V ? 2.6 : 2, 0, 0, 6.284); g.fill(); g.globalAlpha = eyes; g.fillStyle = '#eaf8ff'; g.beginPath(); g.ellipse(ex, ey, 1.8, 1.1, 0, 0, 6.284); g.fill(); g.globalAlpha = 1; } g.restore(); }
  if (on(.35)) mp(M, 'collar', 0, 0, -u, K);
  if (on(.65)) mp(M, 'pauF', S[0], S[1], -u + clamp((a1 - 20) * .2, -20, 26), K);
  if (wake) { g.save(); g.translate(S[0], S[1]); g.rotate((u - clamp((a1 - 20) * .2, -20, 26)) * R); g.scale(.62, .62); [[-22, 22, 1], [0, 24, 2], [22, 22, 1]].slice(0, me.seals3 ?? 3).forEach(q => seal3(...q)); g.restore(); } // ba dấu ấn treo dưới mép vai phải: mỗi dấu chặn một đòn nặng
  fist(); if (on(.9) && !p.cold) { g.save(); g.rotate(t); psyBody(tm, wake); g.restore(); } g.restore();
}
function gear3(M, p, E, f) { // trang bị quân đoàn lắp lên Power Fist: vuốt sét, súng plasma, hàm kẹp, khiên của Lion
  const tm = performance.now() / 16.7, q = p.gear === 'grip' ? dir(f, 56) : p.gear === 'shd' ? dir(f, 58) : [0, 0], x = E[0] + q[0], y = E[1] + q[1] + (p.gear === 'shd' ? 22 : p.gear === 'plas' ? 8 : 0), a = p.gear === 'shd' ? -(p.torso - REST[3]) * .5 : f;
  mp(M, p.gear, x, y, a); psy3(x, y, a, p.gear, tm);
}
/* ---------- sét tâm linh (psychic force): vài giây giật một nhịp dọc vũ khí và quanh giáp, giữa hai nhịp thì tắt hẳn ---------- */
// Mọi thứ tính từ đồng hồ, không dùng số ngẫu nhiên: lớp thường và lớp nét cao vẽ ra cùng một tia.
let MAT3 = 'mat'; // nét mặt đang dùng: mat bình thường, matS há miệng hét, matH nhăn mặt vì đau
const BEAT3 = 180, h01 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // 180 nhịp = 3 giây
let ACT3 = 0; // đang ra đòn: vũ khí của các quân đoàn khác chỉ toé sét lúc này
const beat3 = (tm, wake) => { const q = tm % (wake ? BEAT3 * 2 / 3 : BEAT3); return q < 24 ? (1 - q / 30) * (q > 5 && q < 8 || q > 14 && q < 17 ? 0 : 1) : 0; }; // giật ba cái liền rồi tắt; thức tỉnh rồi thì 2 giây một nhịp
const twitch = (tm, s, wake) => { const k = beat3(tm, wake), n = (tm / 2 | 0) + s * 91; return k ? [(h01(n) - .5) * 5 * k, (h01(n + 7) - .5) * 5 * k] : [0, 0]; };
// vùng phát sét trên từng món [đầu, cuối, bề ngang, màu]
const WFX3 = { sword: [64, 146, 9, '#5fc4ff'], axe: [44, 98, 24, '#98d2ea'], lance: [84, 145, 9, '#ffe9a0'], hammer: [62, 102, 28, '#ff8a2c'], saw: [18, 106, 12, '#ff4a3a'], claw: [28, 84, 15, '#6ccbff'], plas: [0, 52, 12, '#5ff0b4', 23], shd: [-50, 48, 18, '#ffd24a'], grip: [0, 32, 15, '#c8b4ff'] };
function zap(x0, y0, x1, y1, c, n, amp, w, al) { // một tia sét gãy khúc: quầng, thân, lõi trắng
  const L = Math.hypot(x1 - x0, y1 - y0), k = Math.max(3, Math.round(L / 9)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
  g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= k; i++) { const u = i / k, o = i < k ? (h01(n + i * 3.7) - .5) * 2 * amp : 0; g.lineTo(x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o); }
  g.lineJoin = 'miter'; for (const [d, q, a] of [[w + 4, c, .28], [w + 1.2, c, .95], [w * .55, '#ffffff', 1]]) { g.lineWidth = d; g.strokeStyle = q; g.globalAlpha = al * a; g.stroke(); } g.globalAlpha = 1;
}
function psy3(x, y, a, wp, tm, wake) {
  const F = WFX3[wp]; if (!F) return; const [y0, y1, w, c, cx = 0] = F, n = tm / 3 | 0, L = y1 - y0, k = wp === 'sword' ? beat3(tm, wake) : ACT3 && !cut && n % 4 < 3 ? .85 : 0; if (k < .05) return;
  g.save(); g.translate(x, y); g.rotate(-a * R); g.translate(cx, 0); // tia lớn chạy suốt lưỡi, nhánh bắn ra hai bên, hạt sáng bay
  for (let i = 0; i < 2; i++) zap((h01(n + i) - .5) * w, y0 - (wp === 'plas' ? 0 : 6), (h01(n + i + 9) - .5) * w * .6, y1 + 6, c, n * 1.3 + i * 47, wp === 'plas' ? 6 : w * .75 + 5, 1.8, k);
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, v = y0 + L * (i + h01(n + i * 13)) / 5, r = (18 + h01(n + i * 23) * 26) * (wp === 'plas' ? .3 : 1) /* súng sát mặt: tia ngắn */; zap(s * w * .6, v, s * (w * .6 + r), v + (h01(n + i * 41) - .4) * 30, c, n + i * 61, 6, 1.2, k); }
  g.fillStyle = '#ffffff'; g.globalAlpha = k; for (let i = 0; i < 7; i++) { const q = (1 - k) * 34 + 6, an = i * .9 + h01(i) * 3; g.fillRect(Math.cos(an) * (w + q) - 1, y0 + L * h01(i + 3) + Math.sin(an) * q - 1, 2, 2); }
  g.globalAlpha = 1; g.restore();
}
function psyRing(tm, wake) { // sau lưng: vòng lực tâm linh bung ra theo nhịp
  const q = tm % (wake ? BEAT3 * 2 / 3 : BEAT3); if (q > 26) return; const u = q / 26, c = wake ? '#cfeaff' : '#5fc4ff'; for (const [d, w] of [[0, 5], [14, 2]]) { g.globalAlpha = (1 - u) * (wake ? .75 : .5); g.strokeStyle = c; g.lineWidth = w * (1 - u) + 1; g.beginPath(); g.ellipse(0, -34, 44 + u * 52 + d, 58 + u * 42 + d, 0, 0, 6.284); g.stroke(); } g.globalAlpha = 1;
}
const SPOT3 = [[-62, -56], [-34, -72], [-20, -94], [22, -94], [56, -62], [50, -34], [30, -14], [4, -30], [-28, -26], [-52, -34], [-24, 4], [26, 4], [-28, 34], [28, 34]];
function psyBody(tm, wake) { // sét bò trên mặt giáp, cùng nhịp với vũ khí, thức tỉnh rồi thì dày hơn
  const k = beat3(tm, wake), n = tm / 4 | 0; if (k < .05) return; const c = wake ? '#9fdcff' : '#5fc4ff';
  for (let i = 0; i < (wake ? 4 : 3); i++) { const a = h01(n + i * 19) * SPOT3.length | 0, A = SPOT3[a], B = SPOT3[(a + 1) % SPOT3.length]; zap(A[0], A[1], B[0], B[1], c, n + i * 71, 7, 1.2, k * .9); }
}
function muzzle3(E, f) { // lửa điện ở hai nòng súng gắn trên Power Fist
  if (!((performance.now() / 45 | 0) % 2)) return; g.save(); g.translate(E[0], E[1]); g.rotate(-f * R); disc(23, 56, 10, '#22b07a'); disc(23, 54, 6, '#e6fff2'); for (const a of [-.6, 0, .6]) bolt(23, 50, 23 + Math.sin(a) * 30, 50 + Math.cos(a) * 30, '#5ff0b4'); g.restore();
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
const satDang = a => { const b = a.base(), p = a.pose; return !p.rot && !p.air && ['torso', 'tL', 'kL', 'tR', 'kR', 'aF', 'fF', 'aB', 'fB'].every(k => typeof b[k] !== 'number' || Math.abs((p[k] ?? b[k]) - b[k]) < (/^[tk]/.test(k) ? 9 : 14)); }; // đã về sát dáng đứng thì mới dán ảnh, không giật từ dáng chạy sang
const calm = a => a.an === 'idle' && !gesturing(a._mo, a.form) && !(a._mo && a._mo.idle < 3) && !a.silver3 && (window.MOTION ? MOTION.hold(a, satDang(a)) : true); // thức tỉnh rồi thì có áo choàng, lửa: vẽ bằng khung xương
function paint(a) {
  if (a.form === 3) MAT3 = ['hit', 'stun', 'launch', 'down', 'lose'].includes(a.an) ? 'matH' : /^(j[1-4]|kj|pc|wu|i|ku|ki)$/.test(a.an) && a.i >= 1 && a.i <= (a.an === 'wu' ? 3 : 1) || a.pose.glow3 && a.pose.eyes ? 'matS' : 'mat';
  ACT3 = a.form === 3 && a.i >= 1 && a.i <= (a.an === 'wu' ? 3 : 1) && /^(j[2-4]|kj|pc|wu|u|su|ku|ki)$/.test(a.an);
  calm(a) ? still(a, a.form) : fig(a.pose, a.form);
}
function hdHead(c, z, a) { // lớp phủ nét cao của sân đấu (arena.js): vẽ lại cả người ở độ phân giải màn hình, rồi hào quang phía trước
  const h = a.hd, keep = g, real = a.pose; a.pose = h.pose || real; g = c; HK = 2; c.save(); c.setTransform(z, 0, 0, z, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  try { c.save(); c.translate(h.x, h.y); c.scale(h.face, 1); if (h.clip) { c.beginPath(); c.rect(-400, -500, 800, 501 + a.alt); c.clip(); } paint(a); c.restore(); auraDraw(a, true); } finally { c.restore(); g = keep; HK = 1; a.pose = real; }
}
