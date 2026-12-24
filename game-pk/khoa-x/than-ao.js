/* Thân KhoaX dạng 2 (Vũ Trụ), ráp từ mảnh cắt trong clip mẫu (than-ao.parts.js).
 * Vẽ ở cỡ gấp đôi rồi thu lại một nửa nên khớp xoay mịn, không răng cưa, không nhảy điểm. Mỗi đoạn xoay quanh khớp của nó, chiều dài giữ nguyên; khuỷu chỉ gập ra trước, gối chỉ gập ra sau.
 * Đơn vị ở đây: 1 = 1 điểm ảnh trên sân; gốc là điểm chạm đất dưới chân, y hướng xuống.
 * Áo choàng: 9 sợi tấm sau, 3 sợi mỗi vạt trước, mỗi sợi 6 đốt, chạy theo quán tính của người (VT.cloth gọi mỗi nhịp). */
const VT = (() => {
  const Q = .305, W2 = 300, H2 = 300, OX = 150, OY = 240, SP2 = 2; // Q: 1 điểm clip = Q điểm sân; khung ảnh 300x300, gốc chân ở (150, 240)
  const [big, B] = mk(W2 * SP2, H2 * SP2), [out, O1] = mk(W2, H2), [rimC, RC] = mk(W2, H2);
  const J = { neck: [2 * Q, -150 * Q], shB: [-65 * Q, -115 * Q], shF: [51 * Q, -112 * Q], hipL: [-31 * Q, 4 * Q], hipR: [28 * Q, 2 * Q] }; // so với giữa hông
  const LEN2 = { aB: 51 * Q, fB: 62 * Q, aF: 48 * Q, fF: 62 * Q, tL: 68 * Q, kL: 75 * Q, tR: 59 * Q, kR: 82 * Q }, TOE = 34 * Q, HEEL = 13 * Q, HOVUP = 47;
  const put = (n, x, y, deg, al = 1) => { const [sx, sy, w, h, px, py, a0] = VTP[n]; B.save(); if (al < 1) B.globalAlpha *= al; B.translate(x, y); B.rotate((a0 - deg) * R); B.scale(.5, .5); B.drawImage(IMGV, sx, sy, w, h, -px, -py, w, h); B.restore(); }; // deg: hướng của đoạn, 0 chỉ xuống, dương ra trước
  const go = (a, deg, l) => [a[0] + Math.sin(deg * R) * l, a[1] + Math.cos(deg * R) * l];

  /* ---- khớp ---- */
  function joints(p0) {
    const p = { ...GOD, ...p0 }; for (const k of ['aB', 'fB', 'aF', 'fF']) p[k] += p.torso; p.fB = Math.max(p.fB, p.aB); p.fF = Math.max(p.fF, p.aF); p.kL = Math.min(p.kL, p.tL + 2); p.kR = Math.min(p.kR, p.tR + 2);
    const rot = p.rot || 0, c0 = Math.cos(rot * R), s0 = Math.sin(rot * R), tc = Math.cos(p.torso * R), ts = Math.sin(p.torso * R), turn = ([x, y]) => [x * c0 - y * s0, x * s0 + y * c0], on = ([x, y]) => turn([x * tc - y * ts, x * ts + y * tc]);
    const L = {}; for (const s of ['L', 'R']) { const h = J['hip' + s], k = go(h, p['t' + s], LEN2['t' + s]), a = go(k, p['k' + s], LEN2['k' + s]); L[s] = [h, k, a]; }
    // hông cao bao nhiêu: lơ lửng thì cố định; chạm đất thì điểm thấp nhất của người nằm đúng mặt đất
    const hov = clamp(p.hov ?? 1, 0, 1), lie = clamp((Math.abs(rot) - 30) / 30, 0, 1); let low = -99; for (const s of ['L', 'R']) { const [, k, a] = L[s]; low = Math.max(low, turn(a)[1] + HEEL * (1 - lie) + 4 * lie, turn(k)[1] + 6); } for (const q of [[-15, -30], [14, -30], [0, 2]]) low = Math.max(low, on(q)[1] + 6); low = Math.max(low, on([J.neck[0], J.neck[1] - 14])[1] + 12);
    const air = p.air && !lie, up = air ? 52 : lerp(low, HOVUP, lie ? 0 : hov), y = (p.y || 0) * SPRK, base = [(p.x || 0) * SPRK, (lie || hov < .5 ? Math.min(0, y) : y) - up], at = q => [q[0] + base[0], q[1] + base[1]];
    const shB = on(J.shB), shF = on(J.shF), elB = go(shB, p.aB - rot, LEN2.aB), elF = go(shF, p.aF - rot, LEN2.aF);
    const r = { p, rot, base, turn: q => at(turn(q)), on: q => at(on(q)), shB: at(shB), shF: at(shF), elB: at(elB), elF: at(elF), haB: at(go(elB, p.fB - rot, LEN2.fB)), haF: at(go(elF, p.fF - rot, LEN2.fF)), L: L.L.map(q => at(turn(q))), R: L.R.map(q => at(turn(q))), hov, lie };
    r.neck = at(on([J.neck[0], J.neck[1] + (p.hd || 0) * .5])); r.ha = clamp(p.torso * .3 + p.head, -36, 44); return r;
  }

  /* ---- áo choàng ---- */
  // dáng nghỉ của từng sợi, đo trên khung hình đầu của clip, so với chân cổ (650, 330)
  const REST = {
    B: [[[-88, 8], [-104, 60], [-128, 105], [-160, 140], [-187, 180], [-164, 230]], [[-74, 4], [-88, 60], [-106, 110], [-126, 150], [-140, 180], [-138, 200]], [[-54, 0], [-64, 60], [-78, 115], [-94, 160], [-106, 190], [-108, 206]], [[-30, -4], [-36, 60], [-44, 115], [-54, 160], [-60, 195], [-62, 212]], [[0, -4], [0, 60], [0, 115], [0, 160], [0, 198], [0, 217]], [[26, -2], [32, 60], [38, 115], [44, 160], [48, 193], [50, 211]], [[42, 2], [54, 60], [68, 115], [84, 155], [92, 185], [94, 203]], [[52, 6], [66, 60], [86, 108], [108, 142], [126, 168], [130, 186]], [[60, 10], [74, 64], [98, 108], [130, 142], [156, 182], [146, 226]]],
    L: [[[-27, 12], [-22, 70], [-36, 115], [-70, 175], [-90, 212], [-94, 238]], [[-44, 14], [-42, 72], [-60, 122], [-92, 172], [-112, 202], [-116, 216]], [[-60, 18], [-58, 74], [-78, 126], [-108, 168], [-124, 188], [-126, 194]]],
    R: [[[27, 12], [26, 70], [40, 115], [66, 165], [82, 202], [83, 228]], [[36, 14], [38, 72], [58, 120], [82, 160], [94, 188], [90, 212]], [[46, 18], [52, 74], [74, 122], [94, 156], [100, 178], [96, 192]]]
  }, ALL = [...REST.B.map((s, i) => ['B', i, s]), ...REST.L.map((s, i) => ['L', i, s]), ...REST.R.map((s, i) => ['R', i, s])], N = 6;
  const SEG = ALL.map(([, , s]) => s.slice(1).map((q, i) => { const dx = (q[0] - s[i][0]) * Q, dy = (q[1] - s[i][1]) * Q; return [Math.hypot(dx, dy), Math.atan2(dx, dy) / R]; }));
  const anchor = (j, k) => { const [, , s] = ALL[k]; return j.on([J.neck[0] + s[0][0] * Q, J.neck[1] + 18 * Q + s[0][1] * Q]); };
  // hướng nghỉ của một đốt: xoè theo cp, ngả ra sau khi thân đổ tới, thả rơi khi người lộn
  function aim(j, k, i, t) { const [g0, n] = ALL[k], p = j.p, a = SEG[k][i][1], v = (i + 1) / 5, cp = clamp(p.cp || 0, 0, 1.2), back = clamp(p.torso, -20, 40) * (g0 === 'B' ? 1.25 : g0 === 'L' ? 1.05 : .75) * v; const w = Math.sin(t * .085 + n * .55 + (g0 === 'B' ? 0 : 2) - i * .75) * (2.2 + 5 * v) + Math.sin(t * .15 + n * 1.3 - i * 1.1) * 2 * v; return a * (1 + cp * .75 * v) - back * (1 - j.lie) + w - j.rot * (1 - .25 * v * j.lie); }
  function fresh(j, t) { return ALL.map((_, k) => { const P = [anchor(j, k)]; for (let i = 0; i < N - 1; i++) P.push(go(P[i], aim(j, k, i, t), SEG[k][i][0])); return P.map(q => [q[0], q[1], 0, 0]); }); }
  function cloth(a) { // một nhịp vật lý, toạ độ theo người (gốc là chân), mặt luôn quay phải
    const j = joints(/^(hit|stun|launch|down|lose)$/.test(a.an) && a._q ? a._q : a.pose), wx = a.x * a.face, wy = -(a.alt || 0), jump = a._cl && (Math.abs(wx - a._wx) > 60 || a._wf !== a.face); if (!a._cl || jump) { if (!a._cl) a._cl = fresh(j, T); a._wx = wx; a._wy = wy; a._wf = a.face; }
    const dx = clamp(wx - a._wx, -30, 30), dy = clamp(wy - a._wy, -24, 24); a._wx = wx; a._wy = wy; const floor = (a.alt || 0) - 1, day = k => floor - (k % 5) * .9 * j.lie; // nằm: các lớp vải chồng lên nhau, không dẹp thành một vạch
    a._cl.forEach((P, k) => { const floor = day(k), A = anchor(j, k), g0 = ALL[k][0]; P[0][0] = A[0]; P[0][1] = A[1]; P[0][2] = P[0][3] = 0;
      for (let i = 1; i < N; i++) { const q = P[i], pr = P[i - 1], [L] = SEG[k][i - 1], to = go(pr, aim(j, k, i - 1, T), L), v = i / 5, stiff = lerp(.2, .075, v) * (g0 === 'B' ? 1 : 1.15) * (1 - j.lie * .25); let x = q[0] - dx * .62, y = q[1] - dy * .62;
        q[2] = (q[2] + (to[0] - x) * stiff) * .74; q[3] = (q[3] + (to[1] - y) * stiff + .12 + j.lie * .25) * .74; x += q[2]; y += q[3]; if (y > floor) { y = floor; q[3] = 0; q[2] *= .6; }
        const ex = x - pr[0], ey = y - pr[1], d = Math.hypot(ex, ey) || 1, m = clamp(d, L * .82, L * 1.04); q[0] = pr[0] + ex / d * m; q[1] = Math.min(floor + .5, pr[1] + ey / d * m); } });
  }
  const MOSS = { hi: '#354f36', lt: '#2d4530', md: '#263c29', dk: '#1d3021', in0: '#101a13', in1: '#16231a', in2: '#1b2b1f', ink: '#070c08' };
  const mid = (a, b, u) => a.map((q, i) => [lerp(q[0], b[i][0], u), lerp(q[1], b[i][1], u)]);
  function curve(P, first) { if (first) B.moveTo(P[0][0], P[0][1]); else B.lineTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const n = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; B.quadraticCurveTo(P[i][0], P[i][1], n[0], n[1]); } }
  function panel(a, b, col, v0 = 0) { const p = v0 ? a.slice(v0) : a, q = (v0 ? b.slice(v0) : b).slice().reverse(); B.beginPath(); curve(p, true); curve(q); B.closePath(); B.fillStyle = col; B.fill(); B.strokeStyle = col; B.lineWidth = .5; B.stroke(); }
  function streak(a, b, u0, u1, col, top = .06) { // nếp vải: dải thon hai đầu nằm giữa hai sợi
    const n = 9, s = (P, v) => { const f = v * (P.length - 1), i = Math.min(P.length - 2, f | 0), k = f - i; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; }, X = [], Y = []; for (let i = 0; i <= n; i++) { const v = lerp(top, .985, i / n), w = Math.sin(Math.min(1, i / n * 1.25 + .06) * Math.PI * .56), c = (u0 + u1) / 2, h = (u1 - u0) / 2 * w, m = s(a, v), q = s(b, v); X.push([lerp(m[0], q[0], c - h), lerp(m[1], q[1], c - h)]); Y.unshift([lerp(m[0], q[0], c + h), lerp(m[1], q[1], c + h)]); }
    B.beginPath(); [...X, ...Y].forEach((q, i) => i ? B.lineTo(q[0], q[1]) : B.moveTo(q[0], q[1])); B.closePath(); B.fillStyle = col; B.fill(); }
  function outline(a, b, hem) { B.beginPath(); curve(a, true); if (hem) hem.forEach(q => B.lineTo(q[0], q[1])); curve(b.slice().reverse()); B.strokeStyle = MOSS.ink; B.lineWidth = 1.1; B.lineJoin = 'round'; B.stroke(); }
  function capeBack(C) { // tấm sau: mặt trong tối, hai mép lật ra mặt ngoài sáng
    const b = C.slice(0, 9); for (let i = 0; i < 8; i++) panel(b[i], b[i + 1], MOSS.in1); for (const [i, u0, u1, c] of [[0, .5, 1, MOSS.in0], [1, .1, .55, MOSS.in2], [2, .2, .8, MOSS.in0], [3, .1, .5, MOSS.in2], [4, .4, .9, MOSS.in0], [5, .1, .6, MOSS.in2], [6, .3, .9, MOSS.in0], [7, .1, .45, MOSS.in0]]) streak(b[i], b[i + 1], u0, u1, c, .2);
    for (const [e, n] of [[b[0], b[1]], [b[8], b[7]]]) { const w = mid(e, n, .62); w[0] = e[0]; w[5] = e[5]; panel(e, w, MOSS.md); streak(e, w, .05, .55, MOSS.lt); streak(e, w, .7, .95, MOSS.dk); } outline(b[0], b[8], b.slice(1, 8).map(s => s[5]));
  }
  function flap(C, s) { const [a, m, z] = C.slice(s, s + 3); panel(a, m, MOSS.md); panel(m, z, MOSS.dk); streak(a, m, .0, .42, MOSS.lt); streak(a, m, .12, .26, MOSS.hi, .1); streak(a, m, .62, .8, MOSS.dk); streak(m, z, .1, .5, MOSS.md); outline(a, z, [m[5]]); }

  /* ---- vẽ ---- */
  function foot(s, leg, p, j) { // bàn chân: chúi mũi khi lơ lửng, bẹt khi chạm đất
    const [, k, a] = leg, f = p['f' + s] || 0, fly = clamp((f - 8) / 14, 0, 1) * (j.hov > .5 || p.air ? 1 : 0), sh = p['k' + s] - j.rot; if (fly > .5 || j.lie) { put('ft' + s, a[0], a[1], j.lie ? sh * .9 : sh * .55); return; }
    B.save(); B.translate(a[0], a[1]); B.rotate((j.rot || 0) * R + f * R * .7); B.beginPath(); B.moveTo(-3.6, -2.6); B.lineTo(3.4, -2.6); B.quadraticCurveTo(5, .4, 9.4, 1.6); B.quadraticCurveTo(11.4, 2.4, 11, 4); B.lineTo(-3.6, 4); B.quadraticCurveTo(-5.4, 2, -3.6, -2.6); B.fillStyle = '#0c0e17'; B.fill(); B.strokeStyle = '#2a2f42'; B.lineWidth = .6; B.stroke(); B.fillStyle = '#e6eeff'; B.fillRect(1, .2, .7, .7); B.fillRect(6, 2.2, .6, .6); B.restore();
  }
  function build(p0, C) { // vẽ xong trả về ảnh 300x300, ghi vị trí tay, chân, mắt vào p0
    const j = joints(p0), p = j.p, lite = p0.lite, r = j.rot; C = C || p0._cl || fresh(j, T); B.setTransform(1, 0, 0, 1, 0, 0); B.clearRect(0, 0, big.width, big.height); B.setTransform(SP2, 0, 0, SP2, OX * SP2, OY * SP2); B.imageSmoothingEnabled = true; B.imageSmoothingQuality = 'high';
    capeBack(C);
    for (const s of ['R', 'L']) { const g0 = j[s]; foot(s, g0, p, j); put('sh' + s, ...g0[1], p['k' + s] - r); put('th' + s, ...g0[0], p['t' + s] - r); }
    const [hx, hy] = j.on([0, 0]), td = -(p.torso + r); put('torso', hx, hy, td); flap(C, 9); flap(C, 12);
    const openB = p.fist < .5, foreB = () => { put(openB ? 'foreBo' : 'foreB', ...j.elB, p.fB - r); }, foreF = () => { put(openB ? 'foreFo' : 'foreF', ...j.elF, p.fF - r); };
    const highB = p.fB > 70, highF = p.fF > 60; if (!highB) foreB(); put('upB', ...j.shB, p.aB - r); if (!highF) foreF(); put('upF', ...j.shF, p.aF - r); put('padF', ...j.shF, (p.aF - r) * .35 + td * .65); put('padB', ...j.shB, (p.aB - r) * .35 + td * .65);
    put('hood', hx, hy, td); const hn = p0.eye === 2 || p0.blink ? 'headH' : 'head' + [0, 4, 5, 6, 7, 8, 9, 10, 11, 10, 9, 8, 7, 6, 5, 4][(T >> 2) % 16]; put(hn, ...j.neck, -(j.ha + r)); if (highB) foreB(); if (highF) foreF();
    if (!lite) { const q = [[-6, -20], [5, -9], [3, -30], [-3, -4]]; q.forEach((s, i) => { const v = Math.sin(T * .07 + i * 1.9); if (v > .55) { const [x, y] = j.on(s), z = (v - .55) * 5; B.fillStyle = i % 2 ? '#bcd0ff' : '#ffffff'; B.fillRect(x - z, y - .3, z * 2, .6); B.fillRect(x - .3, y - z, .6, z * 2); } }); }
    O1.globalCompositeOperation = 'copy'; O1.imageSmoothingEnabled = true; O1.imageSmoothingQuality = 'high'; O1.drawImage(big, 0, 0, W2, H2); O1.globalCompositeOperation = 'source-over';
    if (!lite) { RC.globalCompositeOperation = 'copy'; RC.drawImage(out, 0, 0); RC.globalCompositeOperation = 'source-in'; RC.fillStyle = p0.lit ? '#2f9a4a' : '#22343a'; RC.fillRect(0, 0, W2, H2); O1.globalCompositeOperation = 'destination-over'; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) O1.drawImage(rimC, u, v); O1.globalCompositeOperation = 'source-over'; }
    const E = q => [q[0] / SPRK - 0, q[1] / SPRK]; p0.hand = E(j.haF); p0.hand2 = E(j.haB); p0.feet = [E(j.L[2]), E(j.R[2])]; p0.core = E(j.on([1, -26])); p0.crown = E(j.on([0, -84])); p0.eyes = null; return out;
  }
  return { build, cloth, joints, OX, OY, out };
})();
