/* Tuyệt kỹ dạng 2 của Nhật Minh: Vạn Long Quy Nhất.
   18 vuốt phải xé một đường · 34 vuốt trái xé chéo lại, thành chữ X · 44 chữ X toác ra, hư không tràn khắp sân, nền rách thêm nhiều khe nhỏ · 84 vạn long xuất từ khe X
   104-222 bảy cú đớp, nhịp dồn dần · 232 bầy rồng cuộn về khe, khe sập lại một điểm · 296 khe X nổ toác, rồng chúa chui ra, gầm
   384 vung côn chốt · 400 ngoạm, lôi lên trời · 430 nện xuống đất, nổ · 472 hư không vỡ
   Lực đến từ: lấy đà trước mỗi cú, khựng hình lúc trúng (u.stop), người trúng bị hất theo hướng đòn (u.v, u.rot), và máy quay (u.cam). */
const U_X1 = 18, U_X2 = 34, U_RIP = 44, U_EYES = 56, U_OUT = 84, U_BITES = [104, 128, 150, 170, 188, 204, 222], U_SWARM = 232, U_MERGE = 296, U_ROAR = 326, U_WIND = 372, U_SWING = 384, U_BITE = 400, U_BOOM = 430, U_SHATTER = 472, U_END = 532;
// hướng lao của bảy con: [góc bay tới, độ cong]
const U_DIR = [[8, -40], [158, 50], [-62, 30], [28, -60], [205, 40], [118, -30], [-86, 0]];
const bez = (p0, p1, p2, p3, q) => { const r = 1 - q; return [r * r * r * p0[0] + 3 * r * r * q * p1[0] + 3 * r * q * q * p2[0] + q * q * q * p3[0], r * r * r * p0[1] + 3 * r * r * q * p1[1] + 3 * r * q * q * p2[1] + q * q * q * p3[1]]; };
const uq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), smooth = k => k * k * (3 - 2 * k);
const uBody = () => [dm.x, GY - 80 * SPRK - (dm.alt || 0) - (dm.an === 'launch' && ult && ult.t < U_BOOM ? 34 : 0)]; // giữa thân người trúng đòn; dáng bị hất bổng nằm cao hơn dáng đứng
const uHeart = a => [a.x + 2 * a.face, GY - a.alt - 91 + (a.pose.y || 0) * SPRK]; // lõi sao trên ngực
/* khe X: hai nhát vuốt xé chéo nhau ngay trước mặt. Mọi con rồng của chiêu này đều chui ra từ đây */
const X_G = .86, uX = u => [u.xx, 256]; // góc nghiêng của mỗi nhát; tâm khe
const uGates = u => { const [x, y] = uX(u); return Array.from({ length: 6 }, (_, i) => { const n = (i % 2 ? -1 : 1) * X_G + (i % 4 > 1 ? Math.PI : 0), l = 12 + i * 9; return [x + Math.cos(n) * l, y + Math.sin(n) * l]; }); };
function uXSize(t) { // [nửa chiều dài mỗi cánh, nửa bề rộng ở tâm]
  const run = Math.sin(t * .9) * 1.6 + Math.sin(t * .37) * 1.4;
  if (t < U_OUT) { const k = smooth(uq(t, U_RIP, U_EYES + 6)); return [122 + 34 * k, 9 + 25 * k + run * k + 8 * uq(t, U_OUT - 12, U_OUT)]; }
  if (t < U_SWARM) { const q = t - U_OUT, b = Math.exp(-q / 9); return [168 + 34 * b, 42 + 26 * b + run]; }
  if (t < U_MERGE) { const k = 1 - smooth(uq(t, U_MERGE - 34, U_MERGE - 6)); return [168 * k, 42 * k + run * k]; }
  const q = ease(uq(t, U_MERGE, U_MERGE + 12)), b = Math.exp(-(t - U_MERGE) / 10) * q, dong = 1 - smooth(uq(t, U_BOOM, U_BOOM + 16)); return [(236 + 50 * b) * q * dong, (74 + 40 * b + run * 1.6) * q * dong];
}
function uXPath(x, y, L, w, seed) { // viền chữ X liền một khối, mép răng cưa
  const P = [], N = 7, C = [-X_G, X_G, Math.PI - X_G, Math.PI + X_G];
  C.forEach((n, i) => { const c = Math.cos(n), s = Math.sin(n), l = L * (.92 + .16 * h2(i + 3, seed)), m = (v, d) => { const j = .72 + .5 * h2(i * 20 + v * 2 + (d > 0 ? 1 : 0), seed + 5), e = v / N, h = w * .78 * (1 - e) ** .8 * j; return [x + c * l * e - s * h * d, y + s * l * e + c * h * d]; }; for (let v = 1; v < N; v++) P.push(m(v, -1)); P.push([x + c * l, y + s * l]); for (let v = N - 1; v > 0; v--) P.push(m(v, 1)); });
  return P;
}
function uRift(u) { // khe X chính
  const t = u.t, [x, y] = uX(u), { ve, vuot, troiSao, khe, xet } = VHK; if (t < U_X1 || t > U_BOOM + 16) return;
  if (t < U_RIP) { ve(q => { [[U_X1, 1], [U_X2, -1]].forEach(([t0, d], i) => { const z = t - t0; if (z < 0) return; const n = d * X_G * u.f, k = ease(Math.min(1, (z + 1) / 4)); khe(q, x, y, n, 122 * k, 10 + Math.sin(t * 1.3 + i) * 2, t); if (z < 13) vuot(q, x, y, n, 138, 24, z / 13); if (t % 4 < 2) xet(q, [x - Math.cos(n) * 96, y - Math.sin(n) * 96], [x + Math.cos(n) * 80, y + Math.sin(n) * 80 + 14], (t >> 2) + i * 9, 2, 11); }); }); return; }
  const [L, w] = uXSize(t); if (L < 5 || w < .8) return; const nong = t >= U_OUT && t < U_OUT + 7 || t >= U_MERGE && t < U_MERGE + 6;
  ve(q => {
    const P = m => uXPath(x, y, L + m * 1.5, w + m, 11); q.lineJoin = 'round'; for (const [m, c] of [[30, 'rgba(90,43,166,.2)'], [18, 'rgba(139,79,224,.3)'], [9, 'rgba(201,155,255,.42)']]) { q.fillStyle = c; q.beginPath(); P(m).forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.closePath(); q.fill(); }
    troiSao(q, P(0), t, '#f3e8ff', 5); if (nong) { q.fillStyle = '#ffffff'; q.beginPath(); P(-2).forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.closePath(); q.fill(); }
    else for (const [m, c] of [[-.72, 'rgba(110,60,210,.42)'], [-.5, 'rgba(160,105,245,.42)'], [-.26, 'rgba(233,215,255,.6)']]) { q.fillStyle = c; q.beginPath(); uXPath(x, y, L * (1 + m * .5), w * -m, 11).forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.closePath(); q.fill(); } // ánh sáng dồn vào lõi khe
    if (L > 60) for (let i = 0; i < 4; i++) { if ((t + i * 5) % 12 > 6) continue; const n = [-X_G, X_G, Math.PI - X_G, Math.PI + X_G][i], c = Math.cos(n), s = Math.sin(n), a = L * .3, b = L * 1.12; xet(q, [x + c * a - s * w * .7, y + s * a + c * w * .7], [x + c * b + s * 26, y + s * b - c * 26], (t >> 2) + i * 7, 2, 14); } // sét chạy dọc mép
    for (let i = 0; i < 16; i++) { const z = (t * 1.4 + i * 23) % 70, n = i * 2.399 + z * .012, l = L * .35 + z * 2.6, r = (4 + i % 3 * 3) * (1 - z / 76), b = t * .09 + i; q.fillStyle = i % 3 ? '#2f2468' : '#c99bff'; q.beginPath(); for (let j = 0; j < 3; j++) q.lineTo(x + Math.cos(n) * l + Math.cos(b + j * 2.1) * r * (j ? 1 : 1.7), y + Math.sin(n) * l * .8 + Math.sin(b + j * 2.1) * r * (j ? 1 : 1.7)); q.fill(); } // mảnh không gian vỡ trôi ra
  });
}
/* nền: nhiều khe rách nhỏ ở xa, mờ hơn khe chính. [x, y, góc, nửa dài, nửa rộng, có phải chữ X, lúc mở] */
const U_FAR = Array.from({ length: 30 }, (_, i) => { const c = i % 10, r = i / 10 | 0; return [-20 + c * 92 + (r % 2 ? 40 : 0) + (h2(i, 61) - .5) * 58, 48 + r * 112 + (h2(i, 62) - .5) * 70, (h2(i, 63) - .5) * 2.6 + 1.3, 19 + 27 * h2(i, 64), 5 + 6 * h2(i, 65), i % 4 === 1, 46 + h2(i, 66) * 34]; });
function uFar(u) {
  const t = u.t; if (t < 46 || t >= U_SHATTER) return; const { ve, troiSao, kheP } = VHK, bung = t >= U_MERGE ? 1.25 : 1;
  for (const lop of [0, 1]) ve(q => U_FAR.forEach(([x, y, n, l, w, ch, t0], i) => { if (i % 2 !== lop) return; const k = ease(uq(t, t0, t0 + 9)); if (k <= 0) return; const s = (lop ? 1.15 : .8) * bung, W_ = w * k * s * (1 + .22 * Math.sin(t * .11 + i * 1.9)), y1 = y + Math.sin(t * .025 + i) * 4; for (const d of ch ? [0, 1.5] : [0]) { const P = kheP(x, y1, n + d, l * k * s, W_ * (d ? .8 : 1)); q.fillStyle = 'rgba(139,79,224,.34)'; q.beginPath(); kheP(x, y1, n + d, l * k * s * 1.25, W_ + 7).forEach((p, j) => q[j ? 'lineTo' : 'moveTo'](...p)); q.closePath(); q.fill(); troiSao(q, P, t, lop ? '#b48cf0' : '#8a62d4', 2.6); } }), lop ? .85 : .62);
}
function startVoid(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f;
  if (Math.abs(dm.x - a.x) < 330) { a.x = f > 0 ? 150 : W - 150; dm.x = a.x + 430 * f; }
  dm.face = -f; a.alt = dm.alt = 0; a.vy = dm.vy = 0; fx = []; dark = flash = shake = 0; buf = null;
  ult = { t: 0, rt: 0, f, fx0: clamp(dm.x, 150, W - 150), xx: clamp(a.x + 112 * f, 130, W - 130), stop: 0, neg: 0, v: [0, 0], rot: 0, vr: 0, cam: { x: 400, y: 225, z: 1 }, rocks: [], bx: dm.x,
    // mảnh hư không vỡ toả ra từ chỗ rồng nện xuống
    shards: Array.from({ length: 6 * 14 }, (_, i) => ({ r: i / 14 | 0, a: i % 14, j: rnd(-.5, .5), s: rnd(-1, 1), d: rnd(0, .16) })) };
  $('name').textContent = 'Vạn Long Quy Nhất';
}
function voidPose(t) {
  const s = Math.sin(t / 9), n = U_BITES.findIndex(b => t < b + 6);
  if (t < 6) return { torso: 14, head: 8, aF: 30, fF: 96, aB: 12, fB: 80, n: 205, g: 1, ...STANCE };
  if (t < U_X1 - 1) return { torso: -20, head: 8, aF: 158, fF: 196, aB: -40, fB: 10, n: 205, g: 1, ...STANCE }; // vung vuốt trước lên lấy đà
  if (t < U_X1 + 6) return { torso: 34, head: -14, aF: 34, fF: 30, aB: -70, fB: -40, n: 205, g: 1, ...LOW }; // xé chéo xuống
  if (t < U_X2 - 1) return { torso: -16, head: 8, aF: -20, fF: 20, aB: 160, fB: 198, n: 205, g: 1, ...STANCE }; // tới vuốt sau
  if (t < U_RIP) return { torso: 36, head: -14, aF: -50, fF: -20, aB: 40, fB: 34, n: 205, g: 1, ...LOW };
  if (t < U_EYES + 8) return { torso: -8 + s * 2, head: 0, aF: 112, fF: 132, aB: 76, fB: 92, n: 205, g: 1, ...STANCE }; // hai vuốt móc vào mép khe, banh ra
  if (t < U_OUT - 3) return { torso: -20, head: -20, aF: 118, fF: 158, aB: -110, fB: -150, n: 210, g: 1, ...STANCE }; // ngửa ra sau lấy đà
  if (t < U_SWARM) return n % 2 ? { torso: 10, head: -4, aF: 128, fF: 150, aB: -70, fB: -30, n: 150, g: 1, ...STANCE } : { torso: 24, head: -6, aF: 88, fF: 90, aB: -80, fB: -40, n: 88, g: 1, ...LOW }; // mỗi cú đớp là một nhịp phất côn
  if (t < U_MERGE) return { torso: 12, head: 10, aF: 60, fF: 140, aB: 40, fB: 120, n: 190, g: 1, y: -14, ...LOW };
  if (t < U_WIND) return { torso: -20, head: -20, aF: 132, fF: 168, aB: -124, fB: -160, n: 190, g: 1, y: -34 - s * 8 };
  if (t < U_SWING) return { torso: -30, head: -14, aF: 168, fF: 214, aB: -60, fB: -20, n: 250, g: 1, y: -46, ...STANCE };
  if (t < U_SHATTER) return { torso: 40, head: -8, aF: 74, fF: 62, aB: -96, fB: -70, n: 66, g: 1, ...LOW };
  return { torso: 7, n: 66, g: 0 };
}
// máy quay: [x, y, phóng] và độ bám
function uAim(u, a) {
  const t = u.t, f = u.f, [vx, vy] = uBody(), [cx, cy] = uHeart(a), mid = (a.x + dm.x) / 2;
  const [xx, xy] = uX(u);
  if (t < U_RIP) return [lerp(a.x, xx, .6), 272, 1.4 + .3 * smooth(uq(t, 0, U_X2)), .12];
  if (t < U_OUT - 4) return [lerp(xx, 400, .45), 225, 1.08, .12];
  if (t < U_OUT + 10) return [mid, 270, 1.12, .2];
  if (t < U_SWARM - 4) return [lerp(mid, vx, .62), lerp(270, vy, .85), 1.22 + .05 * U_BITES.filter(b => t >= b).length, .14];
  if (t < U_MERGE) return [xx, xy - 6, 1.3 + .75 * smooth(uq(t, U_SWARM, U_MERGE - 8)), .09];
  if (t < U_WIND) return [400, 218, .93 + .05 * uq(t, U_ROAR, U_WIND), .16];
  if (t < U_SWING) return [lerp(a.x, 400, .3), 268, 1.4, .2];
  if (t < U_BITE) return [lerp(mid, vx, .55), 235, 1.12, .3];
  if (t < U_BOOM) return [vx, lerp(vy, 225, .35), 1.3, .3];
  if (t < U_BOOM + 14) return [u.bx, 300, 1.25, .3];
  return [400, 225, 1, .07];
}
function ultStep() {
  const u = ult, a = me, f = u.f; u.rt++; if (shake) shake--; if (u.neg) u.neg--;
  if (u.stop) { u.stop--; return; } // khựng hình: chỉ còn màn hình rung
  const t = ++u.t, C = u.cam;
  a.life++; a.pose = mix(a.pose, { ...IDLE, ...voidPose(t), al: 1 }, t >= U_SWING && t < U_BOOM ? .42 : t >= U_OUT - 3 && t < U_SWARM ? .28 : .15); a.pose.m = a.pose.n; a.tips = [];
  const hit = spec => { const hp = dm.hp; hurt(a, spec, 'ult'); return dm.hp < hp; };
  const reel = n => { // giữ dáng bị hất bổng, không đứng thủ giữa miệng rồng
    if (dm.hp <= 0 || !n && dm.an === 'launch') return; const alt = dm.alt, x = dm.x; dm.play('launch'); dm.alt = 60; dm.vy = 0;
    for (let i = 0; i < (n || 8); i++) { dm.step(); dm.alt = 60; dm.vy = 0; } dm.alt = alt; dm.x = x;
  };
  const quake = n => { shake = Math.max(shake, n); };
  if (t === U_X1 || t === U_X2) { const [x, y] = uX(u); u.stop = t === U_X2 ? 7 : 4; quake(t === U_X2 ? 20 : 12); flash = t === U_X2 ? 5 : 3; C.z *= 1.07; sparks(x, y, '#d2adff', t === U_X2 ? 20 : 12); }
  if (t === U_RIP) { say('Mở.', 40); quake(24); debris(uX(u)[0], uX(u)[1], 16, '#5a2ba6'); }
  if (t > U_RIP && t < U_OUT && t % 7 === 0) quake(3 + t / 12 | 0);
  if (t === U_OUT - 20) say('Ra đi.', 50);
  if (t === U_OUT) { flash = 7; quake(22); C.z *= .9; }
  if (t > U_OUT && t < U_SWARM) {
    const n = U_BITES.indexOf(t), k = uq(t, U_OUT, U_SWARM);
    if (n >= 0) { // một con đớp xuyên qua: hất người theo hướng bay, khựng một nhịp, máy quay giật vào
      const an = U_DIR[n][0] * R, dx = Math.cos(an) * f, dy = Math.sin(an), last = n === 6;
      if (hit([8, 9999, 0, 0, 1])) { reel(5 + n % 3 * 3); u.stop = last ? 9 : 3 + (n >> 1); quake(last ? 26 : 12 + n); u.v = [dx * (last ? 6 : 17), dy * (last ? 26 : 15)]; u.vr = (n % 2 ? 1 : -1) * (last ? 9 : 6); C.z *= last ? 1.22 : 1.09; sparks(...uBody(), n % 2 ? '#ffffff' : '#d2adff', last ? 22 : 12); }
    }
    // người trúng đòn: lò xo kéo về giữa bầy rồng
    u.v[0] = (u.v[0] + (u.fx0 - dm.x) * .035) * .86; u.v[1] = (u.v[1] + (GY - 80 * SPRK - lerp(20, 128, k) - uBody()[1]) * .04) * .86;
    dm.x = clamp(dm.x + u.v[0], 90, W - 90); dm.alt = clamp((dm.alt || 0) - u.v[1], 0, 230);
    u.vr = (u.vr - u.rot * .05) * .86; u.rot = clamp(u.rot + u.vr, -70, 70);
  }
  if (t >= U_SWARM && t < U_BITE) { reel(); dm.alt = lerp(dm.alt, 128 + Math.sin(t / 11) * 8 + (t > U_ROAR ? rnd(-3, 3) : 0), .1); dm.x = lerp(dm.x, u.fx0, .08); u.rot = lerp(u.rot, -14 * f + Math.sin(t / 9) * 6, .08); }
  if (window.AM) { // tiếng của cảnh: khe nứt, bầy rồng, hợp nhất, gầm, cắn, nổ
    const keu = (n, v, p = 1) => AM.play(n, { v, p, x: 400 }), n = U_BITES.indexOf(t);
    if (t === U_X1 || t === U_X2) keu('kiemkhi', .7, t === U_X1 ? .8 : .65); if (t === U_RIP) keu('rac', 1, .7); if (t === U_EYES) keu('tim', 1); if (t === U_OUT) { keu('rong', .8, 1.2); keu('no', .7); }
    if (n >= 0) { keu('vungto', .7, .9 + n * .05); keu('chem', .8, .7 + n * .05); if (n === 3 || n === 6) keu('rong', .6, 1.3); } if (t > U_SWARM + 4 && t < U_MERGE - 8 && t % 14 === 0) keu('hut', .3 + (t - U_SWARM) / 130, .7 + (t - U_SWARM) / 130);
    if (t === U_MERGE) { keu('gong', .9); keu('bum', .8, .9); } if (t === U_ROAR) { keu('rong', 1, .7); keu('gam', .8); } if (t === U_SWING) keu('vungto', 1, .7); if (t === U_BITE) { keu('dap', 1, .6); keu('chem', 1, .6); } if (t === U_BOOM) { keu('bum', 1, .85); keu('n_hu', 1); } if (t === U_SHATTER) keu('rac', 1, .8);
  }
  if (t === U_SWARM + 6) say('Quy nhất.', 56);
  if (t > U_SWARM + 20 && t < U_MERGE - 8 && t % 6 === 0) quake(4 + (t - U_SWARM) / 8 | 0);
  if (t === U_MERGE) { flash = 9; quake(40); C.z = 1.5; for (let i = 0; i < 26; i++) u.rocks.push([rnd(-40, W + 40), GY + rnd(0, 40), rnd(.6, 2.6), rnd(5, 15) | 0, rnd(-.09, .09)]); }
  if (t > U_ROAR && t < U_WIND) quake(t < U_ROAR + 24 ? 15 : 8);
  if (t === U_ROAR + 8) say('Nuốt trọn.', 60);
  for (const r of u.rocks) { r[1] -= r[2] * (t > U_WIND ? .25 : 1); if (t >= U_BOOM) { r[0] += Math.sign(r[0] - u.bx) * 16; r[1] -= 9; } } // đất đá bị hút bay lên, tới lúc nổ thì văng hết
  if (t === U_SWING + 2) quake(10);
  if (t === U_BITE) { hit([45, 9999, 0, 0, 1]); reel(10); u.stop = 15; u.neg = 5; quake(34); C.z *= 1.2; }
  if (t > U_BITE && t < U_BOOM) { // bị ngậm: lôi lên cao rồi quật thẳng xuống
    const k = t < U_BITE + 17 ? ease(uq(t, U_BITE, U_BITE + 17)) : 1 - uq(t, U_BITE + 19, U_BOOM) ** 3;
    dm.alt = t < U_BITE + 17 ? lerp(128, 236, k) : 236 * k; dm.x = clamp(u.fx0 + 34 * f * uq(t, U_BITE, U_BOOM), 90, W - 90); u.rot = lerp(u.rot, -95 * f, .16); quake(6);
  }
  if (t === U_BOOM) {
    dm.alt = 0; u.rot = 0; u.bx = dm.x; hit([120, 9999, 14, 'launch', 1]); say(''); u.stop = 17; u.neg = 6; shake = 52; C.z = 1.55; C.x = clamp(u.bx, 260, W - 260); C.y = 300;
    crack(u.bx, true); crack(u.bx, true); debris(u.bx, GY - 6, 34); debris(u.bx, GY - 6, 22, '#5a2ba6'); for (const d of [-1, 1]) dust(u.bx + 30 * d, GY, 20, d, 17);
  }
  if (t === U_BOOM + 1) flash = 8;
  if (t > U_BOOM && t < U_BOOM + 34 && t % 5 === 0) quake(26 - (t - U_BOOM) * .6 | 0);
  if (t === U_SHATTER) { quake(16); flash = 4; }
  if (dm.hurtT) dm.hurtT--; if (t < U_BOOM) dm.vy = 0;
  if (t < U_OUT ? t % 3 === 0 : t > U_BOOM && (t % 2 || t > U_SHATTER)) dm.step();
  const [x, y, z, s] = uAim(u, a); C.x = lerp(C.x, x, s); C.y = lerp(C.y, y, s); C.z = lerp(C.z, z, s);
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (flash) flash--; if (dark) dark--; if (cam.t > 0) cam.t--; if (sayT && !--sayT) say('');
  if (t >= U_END) { ult = null; fx = []; shake = 0; a.pose = { ...a.pose, x: 0 }; a.play('idle'); $('name').textContent = ''; }
}

/* ---------- vẽ ---------- */
const uRing = (x, y, r, w, c, sq = 1) => pline(Array.from({ length: 37 }, (_, k) => [x + Math.cos(k / 36 * 6.283) * r, y + Math.sin(k / 36 * 6.283) * r * sq]), w, c);
function uFocus(x, y, r0, n, seed, col) { // nét tụ lực hình nêm, chụm về (x, y)
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < n; i++) { const an = i / n * 6.283 + ((i * 37 + seed * 17) % 13) * .02, w = .008 + (i * 53 + seed * 29) % 11 * .0025, r = r0 + (i * 71 + seed * 43) % 110; g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.lineTo(x + Math.cos(an - w) * 1000, y + Math.sin(an - w) * 1000); g.lineTo(x + Math.cos(an + w) * 1000, y + Math.sin(an + w) * 1000); }
  g.fill();
}
function uSwarm(u, a, spots) { // vạn long quây quanh người trúng đòn; vẽ phía sau để không che ai
  const t = u.t, f = u.f, [vx, vy] = [lerp(dm.x, u.fx0, .7), lerp(uBody()[1], 235, .5)], fade = 1 - uq(t, U_SWARM - 4, U_SWARM + 14); if (fade <= 0) return;
  for (let i = 0; i < 6; i++) {
    const at = q => { // q < 0 còn trong lỗ, 0..1 bay ra, sau đó lượn vòng
      const an0 = Math.PI * (f > 0 ? 1 : 0) + (i - 2.5) * .55, rx = 205 + i % 3 * 46, ry = 118 + i % 2 * 44, on = an => [vx + Math.cos(an) * rx, vy + Math.sin(an) * ry + Math.sin(an * 3 + i) * 12];
      if (q <= 0) return spots[i]; if (q >= 1) return on(an0 + (q - 1) * (i % 2 ? 1.5 : -1.5)); const e = on(an0), p = spots[i];
      return bez(p, [p[0] + 90 * f, p[1] + (i - 2.5) * 70], [e[0] - 60 * f, e[1] + (i - 2.5) * 26], e, q);
    };
    const q = (t - U_OUT - i * 2) / 20; if (q <= 0) continue;
    const P = Array.from({ length: 24 }, (_, j) => at(q - (23 - j) * .085)), h = P[23], b = P[21];
    g.globalAlpha = fade; serpent(P, 24 + i % 3 * 8); dragonHead(h[0], h[1], h[0] >= b[0] ? 1 : -1, .72 + i % 3 * .16);
  }
  g.globalAlpha = 1;
}
function uLunge(u) { // con đang lao tới đớp: lấy đà chậm, xuyên qua thật nhanh, thân kéo dài theo sau
  const t = u.t, f = u.f, [vx, vy] = uBody();
  U_BITES.forEach((b, n) => {
    const q = t - b; if (q < -16 || q > 17) return; const [deg, bend] = U_DIR[n], an = deg * R, dx = Math.cos(an) * f, dy = Math.sin(an), big = n === 6 ? 1.5 : 1;
    if (q <= 0) u.at = [vx, vy]; const [ox, oy] = u.at || [vx, vy];
    const at = s => { const k = s < 0 ? -(((-s) / 16) ** 1.7) * 400 : s * 46; return [ox + dx * k - dy * bend * Math.sin(k / 130), oy + dy * k + dx * bend * Math.sin(k / 130)]; };
    const P = Array.from({ length: 20 }, (_, j) => at(Math.max(-16, q - (19 - j) * .62))), h = P[19], v = P[17];
    g.globalAlpha = q > 11 ? (17 - q) / 6 : q < -12 ? (q + 16) / 4 : 1; serpent(P, 44 * big);
    // đầu xoay theo hướng bay
    const hd = Math.atan2(h[1] - v[1], h[0] - v[0]), s = Math.cos(hd) >= 0 ? 1 : -1; g.save(); g.translate(h[0], h[1]); g.rotate(s > 0 ? hd : hd - Math.PI); dragonHead(0, 0, s, 1.45 * big); g.restore();
    if (q >= 0 && q < 9) { const L = (9 - q) / 9; const A = [ox - dx * 230 * L, oy - dy * 230 * L], B = [ox + dx * (120 + q * 40), oy + dy * (120 + q * 40)], M_ = [(A[0] + B[0]) / 2 - dy * bend * .6, (A[1] + B[1]) / 2 + dx * bend * .6]; for (const [w, c] of [[30, '#07050f'], [22, '#8b4fe0'], [12, '#e4ccff'], [6, '#ffffff']]) { const h = w * L * big; g.fillStyle = c; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(M_[0] - dy * h, M_[1] + dx * h, ...B); g.quadraticCurveTo(M_[0] + dy * h, M_[1] - dx * h, ...A); g.fill(); } } // vệt đớp: nhát cong hai đầu nhọn
    g.globalAlpha = 1;
  });
}
function uKing(u, a) { // rồng chúa: trồi lên, gầm, rụt cổ lấy đà, lao tới ngoạm, lôi lên rồi quật xuống
  const t = u.t, f = u.f, [vx, vy] = uBody(); if (t < U_MERGE || t > U_BOOM) return;
  const home = [a.x + 120 * f, 214];
  if (t < U_SWING) {
    const up = uq(t, U_MERGE, U_MERGE + 24), k = up < 1 ? 1 + 2.2 * (up - 1) ** 3 + 1.2 * (up - 1) ** 2 : 1, roar = ease(uq(t, U_ROAR, U_ROAR + 9)), back = ease(uq(t, U_WIND, U_SWING));
    const [xx, xy] = uX(u), ra = clamp(k, .05, 1.2), hx = lerp(xx, home[0], ra) - 105 * f * back - 26 * f * (1 - roar), hy = lerp(xy, home[1], ra) - 46 * back + Math.sin(t / 10) * 6; // chui ra từ tâm khe X, to dần
    serpent(Array.from({ length: 46 }, (_, i) => { const q = i / 45, an = q * 7.5 + t / 26, r = Math.sin(Math.PI * q) ** .8 * ra; return [lerp(xx, hx - 40 * f, q) + Math.sin(an) * 215 * r, lerp(xy, hy, q) + Math.cos(an) * 104 * r]; }), 92 * clamp(k, .15, 1));
    dragonClaw(lerp(xx, a.x - 60 * f, ra), lerp(xy + 60, GY - 70, ra), f, .95 * clamp(ra, .2, 1), t); u.jaw = [hx, hy];
    dragonKing(hx, hy, f, clamp(.2 + .8 * ra, .2, 1.1), t, back ? 1 - back * .8 : .15 + roar * .85, (up < 1 ? .3 * (1 - up) : 0) - roar * .16 + back * .1);
    dragonClaw(lerp(xx, hx + 90 * f, ra), lerp(xy + 80, GY - 25, ra), f, 1.1 * clamp(ra, .2, 1), t + 20); return;
  }
  // lao tới: ba phần tư quãng đường nằm trong mấy khung cuối
  const k = uq(t, U_SWING, U_BITE) ** 2.6, p0 = u.jaw || home, at = q => bez(p0, [p0[0] - 60 * f, p0[1] - 130], [vx - 330 * f, vy - 190], [vx - 134 * f, vy - 30], q);
  if (t <= U_BITE) {
    const P = Array.from({ length: 36 }, (_, i) => { const q = k - (35 - i) * .03; return q > 0 ? at(q) : (([x, y], z) => [lerp(p0[0], x, z), lerp(p0[1], y, z) + Math.sin(z * 9) * 40 * z])(uX(u), Math.min(1, -q * 1.6)); }), h = P[35], b = at(Math.max(0, k - .04));
    serpent(P, 104); dragonKing(h[0], h[1], f, 1, t, t >= U_BITE ? .35 : 1, clamp(Math.atan2(h[1] - b[1], (h[0] - b[0]) * f || 1), -.7, .7) * (t >= U_BITE ? .3 : 1)); return;
  }
  const down = uq(t, U_BITE + 17, U_BITE + 23), tilt = lerp(-.75 * ease(uq(t, U_BITE, U_BITE + 12)), 1.35, smooth(down)), hx = vx - (Math.cos(tilt) * 134 - Math.sin(tilt) * 34) * f, hy = vy - Math.sin(tilt) * 134 - Math.cos(tilt) * 34; // hàm luôn ngậm đúng người
  const P = Array.from({ length: 30 }, (_, i) => bez(uX(u), [a.x + 60 * f, 30], [hx - 260 * f * Math.cos(tilt), hy - 230 * Math.sin(tilt) - 40], [hx - 30 * f, hy], i / 29));
  serpent(P, 104); dragonKing(hx, hy, f, 1, t, .42, tilt);
}
function uBlast(u) { // nổ: vòm sáng, cột hư không, sóng đất chạy hai bên
  const q = u.t - U_BOOM, x = u.bx; if (q < 0 || u.t >= U_SHATTER + 20) return;
  const w = 250 * (q < 5 ? ease((q + 1) / 6) : 1 - uq(q, 8, 40)), r = 240 * ease(uq(q, -1, 16)), al = 1 - uq(q, 14, 40);
  if (al > 0) { g.globalAlpha = al; for (const [k, c] of [[1.16, 'rgba(90,43,166,.45)'], [1, '#8b4fe0'], [.8, '#d2adff'], [.58, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, GY + 6, r * k, r * k * .82, 0, Math.PI, 0); g.fill(); } const core = r * uq(q, 7, 24) * 1.02; if (core > 2) { g.fillStyle = '#05020a'; g.beginPath(); g.ellipse(x, GY + 6, core, core * .82, 0, Math.PI, 0); g.fill(); } g.globalAlpha = 1; }
  if (w > 2) for (const [k, c] of [[1.25, 'rgba(90,43,166,.6)'], [.8, '#8b4fe0'], [.52, '#d2adff'], [.3, '#ffffff']]) { const j = Math.sin(u.rt * 2 + k * 9) * 5; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k * .34 + j, -160); g.lineTo(x + w * k * .34 + j, -160); g.lineTo(x + w * k * .5, GY - 60); g.lineTo(x + w * k * .85, GY + 6); g.lineTo(x - w * k * .85, GY + 6); g.lineTo(x - w * k * .5, GY - 60); g.fill(); }
  for (let i = 0; i < 40; i++) { // tàn lửa tím bốc lên từ hố
    const k = (q * 2 + i * 17) % 90, y = GY - k * 2.4, s = Math.round((1 - k / 90) * (3 + i % 4)) * 2; if (q > 6 && s > 0) { g.fillStyle = i % 3 ? '#8b4fe0' : '#efe2ff'; g.fillRect(Math.round(x + (i * 53 % 260 - 130) * (1 - k / 220) + Math.sin(k / 9 + i) * 8), Math.round(y), s, s); }
  }
  for (const [d, c, s, l] of [[0, '#ffffff', 27, 9], [3, '#d2adff', 22, 16], [7, '#8b4fe0', 17, 24]]) { const k = q - d, W_ = Math.round(l * (1 - k / 34)); if (k > 0 && W_ > 1) uRing(x, GY - 10, k * s, W_, c, .34); }
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { // gai đất dựng lên lan ra ngoài
    const k = q - 2 - i * 1.7; if (k < 0 || k > 34) continue; const h = (118 - i * 10) * ease(Math.min(1, k / 4)) * (1 - uq(k, 14, 34)), px = x + d * (52 + i * 42), b = 15 - i * .7;
    for (const [m, c] of [[1.2, '#8b4fe0'], [1, '#0d0718']]) shapeP(g, [[px - b * m, GY + 8], [px + d * h * .42 * m, GY + 4 - h * m], [px + b * m, GY + 8]], c); shapeP(g, [[px - b * .2, GY + 4], [px + d * h * .36, GY - h * .86], [px + b * .3, GY + 4]], '#5a2ba6');
  }
}
function ultDraw() {
  const u = ult, t = u.t, a = me, f = u.f, C = u.cam;
  g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const full = c => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  const inVoid = t > U_EYES && t < U_SHATTER, z = inVoid ? C.z : Math.max(1, C.z), hw = 400 / z, hh = 225 / z; // còn thấy sân thì không quay lố ra ngoài mép
  const camX = inVoid ? C.x : clamp(C.x, hw, W - hw), camY = inVoid ? Math.min(C.y, H + 14 - hh) : clamp(C.y, hh, H - hh), qk = shake * (inVoid ? 1 : .6);
  const see = () => { g.translate(400 + Math.round(Math.sin(u.rt * 2.7) * qk * .42), 225 + Math.round(Math.cos(u.rt * 3.9) * qk * .5)); g.scale(z, z); g.translate(-camX, -camY); };
  const spot = ([x, y]) => [400 + (x - camX) * z, 225 + (y - camY) * z];
  full('#000'); if (inVoid) troiHu(t, .5); g.save(); see();
  const [cx, cy] = uX(u), spots = uGates(u);
  if (!inVoid) g.drawImage(bgc2, 0, 0);
  // hư không tràn ra từ khe X
  const open = t < U_SHATTER ? smooth(uq(t, U_RIP, U_EYES)) : 1, R0 = open * 1010;
  if (t < U_SHATTER) {
    if (!inVoid && t < U_RIP) { g.fillStyle = `rgba(6,3,14,${.5 * uq(t, 0, U_X1)})`; g.fillRect(-60, -60, W + 120, H + 120); }
    if (!inVoid && R0 > 1) { disc(cx, cy, R0, '#000000'); for (const [w, c, d] of [[14, '#8b4fe0', 0], [5, '#ffffff', 10]]) uRing(cx, cy, R0 + d, w, c); }
    for (let i = 0; i < 6; i++) { const r = ((i * 105 - t * 3) % 630 + 630) % 630; if (r < R0) { g.globalAlpha = .2 * (1 - r / 630); uRing(cx, cy, r, 4, '#8b4fe0', .7); g.globalAlpha = 1; } }
    if (inVoid) { g.fillStyle = '#0c0716'; g.fillRect(-300, GY, W + 600, 200); g.fillStyle = '#4a2491'; g.fillRect(-300, GY, W + 600, 2); } // mặt đất trong hư không, để thấy sức nặng
  }
  if (inVoid) uFar(u); // khe rách nhỏ ở xa
  uRift(u);
  for (const q of fx) if (q.under) q.draw(q.t);
  if (t > U_OUT) uSwarm(u, a, spots);
  if (t < U_SWING) uKing(u, a);
  for (const [x, y, , s, r] of u.rocks) if (y > -60 && x > -80 && x < W + 80) { g.save(); g.translate(x, y); g.rotate(r * t); VHK.da(g, 0, 0, 0, s / 20, s, .8); g.restore(); }
  // không gian bị hút vào khe X trước khi bầy rồng phóng ra
  const suck = t < U_OUT ? uq(t, U_RIP, U_OUT - 4) : 0;
  if (suck > 0 && suck < 1) for (let i = 0; i < 30; i++) { const an = i * 2.399, r = 210 - (t * (4 + suck * 8) + i * 31) % 200; line(cx + Math.cos(an) * r, cy + Math.sin(an) * r, cx + Math.cos(an) * (r + 14 + suck * 34), cy + Math.sin(an) * (r + 14 + suck * 34), i % 4 ? 2 : 4, i % 3 ? '#8b4fe0' : '#efe2ff'); }
  // hai nhân vật; người trúng đòn xoay theo lực
  const victim = () => { const [vx, vy] = uBody(); g.save(); if (u.rot && t > U_OUT && t < U_BOOM) { g.translate(vx, vy); g.rotate(u.rot * R); g.translate(-vx, -vy); } (dm.drawHere || dm.draw).call(dm, u.stop > 2 && t < U_BOOM ? 'rgba(255,255,255,.92)' : undefined); g.restore(); g = main; g.imageSmoothingEnabled = false; }; // lúc khựng thì loé trắng
  const front = t > U_OUT + 8 && t < U_SWARM || t >= U_BITE && t < U_BOOM; if (!front) victim(); // đang bị đớp: vẽ đè lên rồng cho khỏi bị che
  const keep = a.holes; a.holes = { mid: 1, high: 1, low: 1, arm: keep.arm }; a.draw(); a.holes = keep;
  if (t >= U_OUT && t < U_OUT + 16) { const q = t - U_OUT; for (const [d, w, c] of [[0, 16, '#ffffff'], [3, 22, '#8b4fe0']]) if (q > d) uRing(cx, cy, (q - d) * 30, Math.max(2, w - q), c, .8); }
  if (t > U_OUT) uLunge(u);
  if (front && t < U_SWARM) victim();
  // hợp thể: bầy rồng cuộn hết về khe X, khối đen phình ra rồi co lại một điểm
  if (t >= U_SWARM && t < U_MERGE) {
    const k = uq(t, U_SWARM, U_MERGE - 14), sh = uq(t, U_MERGE - 14, U_MERGE - 4);
    for (let i = 0; i < 9; i++) { const P = []; for (let j = 0; j <= 20; j++) { const kk = k ** 1.5 - (20 - j) * .018; if (kk < 0) continue; P.push([cx + Math.cos(i * .698 + kk * 7.5) * (480 * (1 - kk) ** 1.4 + 10), cy + Math.sin(i * .698 + kk * 7.5) * (480 * (1 - kk) ** 1.4 + 10) * .72]); } if (P.length < 2 || k >= 1) continue; serpent(P, 28); const h = P[P.length - 1]; if (k < .85) dragonHead(h[0], h[1], h[0] < cx ? 1 : -1, .8); }
    const r = (16 + k * 74 + Math.sin(t * 1.3) * 5 * k) * (1 - sh ** 2); // co sập lại: lặng một nhịp trước khi bung
    if (r > 2) { for (let j = 3; j >= 1; j--) disc(cx, cy, r + j * 22 * (1 - sh), 'rgba(139,79,224,.14)'); disc(cx, cy, r + 4, '#d2adff'); disc(cx, cy, r, '#05020a'); for (let arm = 0; arm < 5; arm++) pline(Array.from({ length: 14 }, (_, j) => { const b = arm * 1.257 + j * .3 - t / 2.4, rr = r * (.2 + j / 15); return [cx + Math.cos(b) * rr, cy + Math.sin(b) * rr]; }), 4, arm % 2 ? '#d2adff' : '#8b4fe0'); }
    else { const q = t - (U_MERGE - 4); line(cx - 150 / (q + 1), cy, cx + 150 / (q + 1), cy, 3, '#ffffff'); disc(cx, cy, 5, '#ffffff'); }
  }
  // tiếng gầm: sóng âm dội từ miệng rồng
  if (t > U_ROAR && t < U_WIND + 6 && u.jaw) for (let i = 0; i < 4; i++) { const r = (t - U_ROAR) * 15 - i * 95; if (r < 10 || r > 620) continue; g.globalAlpha = 1 - r / 620; uRing(u.jaw[0] + 190 * f, u.jaw[1] + 60, r, i % 2 ? 6 : 12, i % 2 ? '#ffffff' : '#8b4fe0', .85); g.globalAlpha = 1; }
  if (t >= U_SWING) uKing(u, a);
  if (front && t >= U_BITE) victim();
  if (t >= U_SWING && t < U_SWING + 9) { const q = t - U_SWING, an0 = -2.2 + q * .34; for (const [w, c] of [[22 - q * 2, '#8b4fe0'], [9 - q * .8, '#ffffff']]) pline(Array.from({ length: 12 }, (_, i) => { const an = an0 + i * .11; return [cx + Math.cos(an) * 92 * f, cy + Math.sin(an) * 92]; }), Math.max(2, w), c); } // vệt côn quật xuống
  uBlast(u);
  for (const q of fx) if (!q.under) q.draw(q.t);
  g.restore();
  // nét tụ lực theo màn hình: lúc phóng, lúc trúng, lúc lao
  const on = spot(uBody());
  if (u.stop && !u.neg && t < U_BITE) uFocus(...on, 150, 34, u.rt, 'rgba(255,255,255,.85)');
  if (t > U_SWING + 3 && t < U_BITE) uFocus(...on, 190, 46, u.rt, 'rgba(210,173,255,.7)');
  if (t > U_BITE + 18 && t < U_BOOM) for (let i = 0; i < 26; i++) { const x = (i * 97 + u.rt * 13) % 820, y = (i * 61 - u.rt * 70) % 620; line(x, y, x, y - 150, 1 + i % 3 * 2, i % 3 ? 'rgba(210,173,255,.6)' : '#ffffff'); }
  // khung đảo màu kiểu truyện tranh, chỉ ở hai cú nặng nhất
  if (u.neg) { g.globalCompositeOperation = 'saturation'; full('#808080'); g.globalCompositeOperation = 'difference'; full('#ffffff'); g.globalCompositeOperation = 'source-over'; uFocus(...on, 170, 40, u.rt >> 1, '#000000'); }
  // hư không vỡ như kính, nứt toả từ chỗ nện
  if (t >= U_SHATTER) {
    const k0 = (t - U_SHATTER) / (U_END - U_SHATTER), RR = [0, 80, 175, 300, 470, 700, 1050], ox = u.bx, oy = GY - 40, at = (r, i) => { const s = u.shards[(r % 6) * 14 + (i + 14) % 14]; return [ox + Math.cos((i + (r ? s.j * .7 : 0)) / 14 * 6.283) * RR[r] * (1 + s.j * .16), oy + Math.sin((i + (r ? s.j * .7 : 0)) / 14 * 6.283) * RR[r] * (1 + s.j * .16)]; };
    for (const s of u.shards) {
      const k = clamp((k0 - .1 - s.d - s.r * .05) / .55, 0, 1); if (k >= 1) continue;
      const Q = [at(s.r, s.a), at(s.r + 1, s.a), at(s.r + 1, s.a + 1), at(s.r, s.a + 1)], mx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, my = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4, c_ = Math.cos(s.s * 3 * k * k), s_ = Math.sin(s.s * 3 * k * k), z_ = 1 - k * .5, px = (mx - ox) * k * .5, py = k * k * 460 - k * 70;
      g.beginPath(); Q.forEach(([x, y], i) => { const dx = (x - mx) * z_, dy = (y - my) * z_, X = mx + dx * c_ - dy * s_ + px, Y = my + dx * s_ + dy * c_ + py; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath();
      g.fillStyle = `rgba(${s.a % 3 ? '4,2,9' : '26,14,52'},${(1 - k) * .97})`; g.fill(); g.strokeStyle = `rgba(226,204,255,${.9 * (1 - k)})`; g.lineWidth = k0 < .1 ? 3 : 1.5; g.stroke();
    }
  }
  // viền điện ảnh và tên chiêu nện vào
  const bar_ = 46 * ease(uq(t, 0, 30)) * uq(U_END - t, 0, 30); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + bar_); g.fillRect(-60, H - bar_, W + 120, bar_ + 60);
  if (t > U_ROAR + 4 && t < U_SWING) {
    const q = t - U_ROAR - 4, s = q < 7 ? 1 + (1 - q / 7) ** 2 * 2.2 : 1, out = uq(t, U_WIND, U_SWING), jx = q >= 7 && q < 16 ? (q % 2 ? 3 : -3) : 0;
    g.save(); g.globalAlpha = Math.min(1, q / 4) * (1 - out); g.translate(400 + jx, 372); g.transform(s, 0, -.14 * s, s, 0, 0); g.textAlign = 'center'; g.font = '900 52px "Segoe UI",sans-serif'; g.lineJoin = 'round';
    g.lineWidth = 16; g.strokeStyle = '#05020a'; g.strokeText('VẠN LONG QUY NHẤT', 0, 0, 700); g.lineWidth = 7; g.strokeStyle = '#8b4fe0'; g.strokeText('VẠN LONG QUY NHẤT', 0, 0, 700); g.fillStyle = '#ffffff'; g.fillText('VẠN LONG QUY NHẤT', 0, 0, 700); g.restore(); g.textAlign = 'left';
  }
  if (flash && !u.stop) full(`rgba(245,235,255,${Math.min(.8, flash / 13)})`);
  g.restore();
}
