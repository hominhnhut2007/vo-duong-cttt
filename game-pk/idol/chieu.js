/* Chiêu của Idol: đồ học tập bay (dạng 1), khí công (dạng 2), Xem Tarot, Nhà Vệ Sinh và các chiêu trên không. Khung chung: shared/bo-phim.js.
 * Sát thương ghi thẳng bằng số máu mất. Chiêu giữ người đều hỏi nhát mở đầu có trúng thật không rồi mới giữ. */
const { trung, nguc, gan, treo, lao, dan, giu, ten } = BOPHIM; BOPHIM.hs = [1, 1];
const HOOKS = { // S+U dạng 2: đang lách mà địch đánh tới thì né và đấm trả (tên đòn trả khai ở DONTRA, dau/arena.js)
  parry(a, spec, isUlt) { if (isUlt || cut || ult || me.form !== 2 || me.an !== 'su' || me.i !== 0 || !(me.neT > T)) return 0; me.neT = 0; me.play('pc'); return 1; },
  shield: (d, k) => [d, k], atk: () => 1
};

/* ---------- đồ bay ---------- */
// ném thẳng về phía ngực địch, chỉ chếch lên xuống chừng nửa góc vuông
const nem = (a, o) => { const f = a.face, x = a.x + 36 * f, y = GY - (a.alt || 0) - 84 + (o.dy || 0), [tx, ty] = nguc(foeOf(a)), k = clamp(Math.atan2(ty - y, Math.max(90, (tx - x) * f)), -.45, .45) + (o.lech || 0), v = o.v || 17; whoosh(); dan(a, { life: 30, ...o, x, y, vx: Math.cos(k) * v * f, vy: Math.sin(k) * v }); };
const cheo = (a, o) => { const f = a.face, [tx, ty] = nguc(foeOf(a)), x = a.x + 40 * f, y = GY - a.alt - 96 + (o.dy || 0), k = Math.atan2(Math.max(40, ty + (o.lech || 0) - y), Math.max(80, (tx - x) * f)), v = o.v || 15; whoosh(); dan(a, { ...o, x, y, vx: Math.cos(k) * v * f, vy: Math.sin(k) * v }); };
// đồ cầm trên tay trước, xoay theo cẳng tay
const camTay = (a, n, ve) => { const an = a.an; add(n, () => { if (a.an !== an) return; const [x, y] = handAt(a), th = ((a.pose.torso || 0) + (a.pose.fF || 0)) * R; ve(x, y, Math.atan2(Math.cos(th), Math.sin(th) * a.face)); }); };
const vetMuc = (D, c) => { for (let i = 1; i < D.length; i++) { const z = 7 - i; g.fillStyle = c; g.fillRect(Math.round(D[i][0] - z / 2), Math.round(D[i][1] - z / 2), z, z); } };

const phongBut = a => nem(a, { v: 19, r: 12, life: 22, ve(x, y, t, k, D) { vetMuc(D, SKY); but(g, x, y, k); }, trung() { trung(a, 28, { kb: 1 }); } });
const nemSach = a => { const n = [['#c8342b', 'TOÁN'], ['#2f7a4a', 'LÝ'], ['#7a4ac8', 'HÓA']][T % 3]; nem(a, { v: 16, r: 18, life: 26, ve: (x, y, t) => sach(g, x, y, t * .34 * a.face, 1, n[0], n[1]), trung(x, y) { if (trung(a, 32, { kb: 1 })) giay(x, y, 6); }, dat(x) { giay(x, GY - 6, 4); } }); };
const nemPhan = a => { for (const i of [0, 1, 2]) nem(a, { cho: i * 2, v: 18, r: 10, life: 26, lech: (i - 1) * .07, ve: (x, y, t) => phan(g, x, y, t * .5 + i, ['#ffffff', '#ffd24a', '#ff9ab0'][i]), trung(x, y) { if (trung(a, 13)) dust(x, y, 3, 0, 5); } }); };
const dinhLy = a => { const s = CT[T % 3]; nem(a, { v: 15, r: 28, life: 30, ve(x, y, t) { for (let i = 1; i < 4; i++) { g.globalAlpha = .32 - i * .08; chuQ(g, s, x - i * 17 * a.face, y, 27, SKY, SKY, 1); } g.globalAlpha = 1; chuQ(g, s, x, y + Math.sin(t / 2) * 2, 27, '#ffffff', '#1c3a6a', 8); }, trung(x, y) { if (trung(a, 54, { kind: 'launch', kb: 4 })) BOPHIM.bung(x, y, 60, PAL.muc, 'muc', { air: 1 }); } }); };
const quayCompa = a => { const f = a.face, x = a.x; keu('keng', .5, 1.3); BOPHIM.quet(a, '#ffffff', SKY, 116); add(14, t => { const u = ease(t / 14); compa(g, x + (34 + u * 84) * f, GY - 62, .84, .22 + Math.sin(u * 3.14) * .42, -.2 * f); }); };
const nenTuDien = a => { const f = a.face; whoosh(); dan(a, { x: a.x + 34 * f, y: GY - a.alt - 96, vx: 8 * f, vy: 9, g: .6, r: 30, ve: (x, y, t) => tuDien(g, x, y, .9, t * .05 * f), trung(x, y) { if (trung(a, 52, { kind: 'down', kb: 4 })) giay(x, y, 8); }, dat(x) { thud(.5); dust(x, GY, 8, 0, 8); giay(x, GY - 10, 8); if (gan(x, 58, 60)) trung(a, 38, { kind: 'down', kb: 3, tu: x }); } }); };
const congThuc = (a, i) => { const s = CT[(T >> 3) % 8 + i & 7], c = ['#ffffff', '#ffe08a', '#bfe0ff'][i]; nem(a, { v: 13, r: 22, life: 46, duoi: .07, dy: (i - 1) * 22, ve(x, y, t, k, D) { D.forEach(([X, Y], j) => { if (j % 2) { g.globalAlpha = .4 - j * .06; chuQ(g, s, X, Y, 17, SKY, SKY, 1); } }); g.globalAlpha = 1; chuQ(g, s, x, y, 19, c, '#1c3a6a', 7); }, trung(x, y) { if (trung(a, 35, { kind: i === 2 ? 'down' : 0, kb: 2 })) bat(s, x, y - 40, c, 16); } }); };
const muaDe = a => { // sáu tờ đề rơi chéo xuống chỗ địch đang đứng
  const v = foeOf(a), f = a.face, x0 = v.x; keu('vach', .8); for (let i = 0; i < 6; i++) { const X = x0 + (i % 2 ? 1 : -1) * (i * 9) - 74 * f, d = ['0', '1', '2', '0', '3', '0'][i]; dan(a, { cho: 2 + i * 5, life: 90, x: X, y: -20, vx: 3 * f, vy: 14, r: 20, ve: (x, y, t) => deThi(g, x, y, Math.sin(t / 3 + i) * .35 + .2 * f, i === 5 ? 1.5 : 1, d), trung(x, y) { if (trung(a, i === 5 ? 34 : 15, i === 5 ? { kind: 'launch', kb: 3 } : {})) { giay(x, y, 5); if (i === 5) bat('0 ĐIỂM', x, y - 50, '#ff6a5a', 24); } }, dat(x) { giay(x, GY - 6, 3); } }); }
};
const vongTron = a => { // đường tròn khép kín đúng chỗ địch thì giữ chân, tam giác nội tiếp khép lại thì hất tung
  const v = foeOf(a); let X = v.x, got = 0; const Y = GY - 74, r = 82; keu('phim', .8);
  const ve = t => { const u = Math.min(1, t / 14), z = t > 40 ? 1 + (t - 40) * .06 : 1; g.globalAlpha = t > 40 ? 1 - (t - 40) / 8 : 1; for (const [w, c] of [[8, '#1c3a6a'], [4, got ? '#ffd24a' : '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(X, Y, r * z, -1.57, -1.57 + u * 6.284); g.stroke(); if (t > 18) { const k = clamp((t - 18) / 20, 0, 1), q = t * .06 * (got ? 1 : 0); g.beginPath(); for (let i = 0; i < 3; i++) { const b = q + i * 2.094 - 1.57, e = b + 2.094, x1 = X + Math.cos(b) * r, y1 = Y + Math.sin(b) * r; g.moveTo(x1, y1); g.lineTo(lerp(x1, X + Math.cos(e) * r, k), lerp(y1, Y + Math.sin(e) * r, k)); } g.stroke(); } } if (u < 1) { const k = -1.57 + u * 6.284; compa(g, X + Math.cos(k) * r - 14, Y + Math.sin(k) * r - 50, .6, .3); } else { line(X, Y, X + r, Y, 2, '#ffffff'); chuQ(g, 'O', X - 9, Y + 8, 13); chuQ(g, 'R', X + r / 2, Y - 9, 13, '#ffd24a'); } g.globalAlpha = 1; };
  add(48, ve, t => { if (t < 9) X = lerp(X, v.x, .4); if (t === 14 && gan(X, r, 150)) got = trung(a, 24); if (!got || v.hp <= 0) return;
    if (t < 40) { giu(v); v.x = lerp(v.x, X, .25); if (t === 23 || t === 31) trung(a, 14); } if (t === 40) { if (trung(a, 50, { kind: 'launch', kb: 3 })) bat('S = πr²', X, Y - 60, '#ffd24a', 20); } });
};

/* ---------- I dạng 1: Xem Tarot ---------- mỗi lá lật ra là một điềm giáng xuống */
const DIEM = [
  x => { const s = rnd(0, 99); add(18, t => { for (let i = 0; i < 3; i++) bolt(x - 60 + i * 60 + Math.sin(i + s) * 20, -20, x, GY, s + i * 9 + (t >> 1), 8 - t * .35, i % 2 ? '#fff2b0' : '#ffe95a'); }); keu('setto', .9); BOPHIM.bung(x, GY - 20, 92, PAL.vang, 'set', { up: 1 }); },
  x => { const f = me.face; add(16, t => lowres(q => { const u = ease(Math.min(1, t / 7)), w = 1 - t / 16; q.strokeStyle = PAL.tim[4]; for (const [z, c] of [[44, PAL.tim[4]], [28, PAL.tim[3]], [12, '#ffffff']]) { q.strokeStyle = c; q.lineWidth = z * w; q.beginPath(); q.arc(x - 30 * f, GY - 96, 118, f > 0 ? -2.2 : 5.34, f > 0 ? -2.2 + 3.4 * u : 5.34 - 3.4 * u, f < 0); q.stroke(); } })); keu('chemto', 1); BOPHIM.bung(x, GY - 76, 84, PAL.tim, 'hu', { air: 1 }); },
  x => { add(20, t => lowres(q => { const w = 74 * Math.min(1, t / 4) * (1 - clamp((t - 10) / 10, 0, 1)); for (const [z, c] of [[1.3, PAL.vang[3]], [1, PAL.vang[2]], [.62, PAL.vang[1]], [.3, '#ffffff']]) o_(q, x - w * z / 2, -60, w * z, GY + 60, c); })); BOPHIM.bung(x, GY - 14, 96, PAL.vang, 'nang'); },
  x => { const f = me.face; add(30, t => { const k = t - 6, X = x + k * 9 * f, Y = t < 6 ? lerp(-40, GY - 40, t / 6) : GY - 40; g.globalAlpha = t > 22 ? (30 - t) / 8 : 1; banhXe(g, X, Y, 42, t * .35 * f); g.globalAlpha = 1; }); keu('keng', .9, .7); BOPHIM.bung(x, GY - 30, 86, PAL.vang, 'kim'); },
  x => { add(12, t => { for (let i = 5; i >= 0; i--) { g.globalAlpha = i ? .3 - i * .04 : 1; const k = Math.min(1, t / 5) - i * .07; sao5(g, x - 120 * (1 - k) * me.face, lerp(-30, GY - 70, k), 34 - i * 4, t * .4, i % 2 ? '#8fd0ff' : '#ffe95a'); } g.globalAlpha = 1; }); BOPHIM.bung(x, GY - 60, 88, PAL.muc, 'sao', { air: 1 }); }
];
const xemTarot = a => {
  const v = foeOf(a), K = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 3), D = [55, 55, 104], MO = [18, 42, 66]; let X = clamp(v.x, 130, W - 130), got = 0, tx = v.x; keu('vach', .9); hum();
  add(104, t => { for (let i = 0; i < 3; i++) { const u = ease(clamp((t - i * 4) / 12, 0, 1)), mo = clamp((t - MO[i]) / 9, 0, 1), tan = clamp((t - 88) / 14, 0, 1), sang = t > MO[i] + 8 && t < MO[i] + 22 ? 1 - (t - MO[i] - 8) / 14 : 0; if (u <= 0 || tan >= 1) continue; g.globalAlpha = 1 - tan; laBai(g, lerp(a.x + 30 * a.face, X + (i - 1) * 82, u), lerp(GY - 90, 134 + Math.sin(t / 9 + i) * 3 - tan * 40, u), .82 + sang * .16, mo, K[i], sang); g.globalAlpha = 1; } },
    t => { if (t < MO[0]) X = lerp(X, clamp(v.x, 130, W - 130), .3); if (got && t < MO[2] + 10 && v.hp > 0) giu(v);
      for (let i = 0; i < 3; i++) { if (t === MO[i]) { keu('vach', .9, 1.2); say(TAROT[K[i]].ten + '!', 34); tx = v.x; } if (t === MO[i] + 10) { DIEM[K[i]](tx); shake = 12 + i * 5; flash = Math.max(flash, 4); if (gan(tx, 86, 190)) got = trung(a, D[i], i === 2 ? { kind: 'launch', kb: 5 } : {}) || got; } } });
};

/* ---------- S+I dạng 1: Nhà Vệ Sinh ---------- */
// vẽ địch bằng dáng tự đặt (nhảy, bắt bóng): đổi tạm rồi trả lại ngay, không đụng tới luật
function veDich(v, pose, x, y, k = 1, o = {}) {
  const cu = [v.an, v.pose, v.hurtT, v.face], X = v.x, Y = GY - (v.alt || 0); v.an = 'win'; v.pose = { ...v.pose, rot: 0, x: 0, y: 0, al: 1, blink: 0, ...pose }; v.hurtT = 0; if (o.face) v.face = o.face;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(k, k); g.translate(-X, -Y); try { (v.drawHere || v.draw).call(v, o.tint); } finally { g = main; g.restore(); g.imageSmoothingEnabled = false; [v.an, v.pose, v.hurtT, v.face] = cu; }
}
const NHAY = [{ torso: -10, head: 10, aF: 150, fF: 172, aB: 20, fB: 100, tL: -30, kL: -50, tR: 44, kR: 6 }, { torso: 12, head: -8, aF: 40, fF: 130, aB: 140, fB: 168, tL: 14, kL: -40, tR: 20, kR: -20 }, { torso: -6, head: -10, aF: 100, fF: 150, aB: 96, fB: 150, tL: -44, kL: -64, tR: 58, kR: 6 }, { torso: 8, head: 12, aF: 160, fF: 176, aB: 150, fB: 170, tL: -18, kL: -30, tR: 60, kR: -30 }];
const DEN = ['#ff4a8a', '#ffd24a', '#4ad8ff', '#8aff6a'];
function buongVS(x, y, t, mo, nhac) { // mặt sau của buồng: tường gạch, bồn cầu, cuộn giấy, đèn nhạc
  const w = 148, h = 178, X = x - w / 2, Y = y - h; o_(g, X - 5, Y - 5, w + 10, h + 8, V_); o_(g, X, Y, w, h, '#bfe0e8'); for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) o_(g, X + i * 18.5, Y + j * 20, 17, 18, '#a4ccd8');
  if (nhac) { const c = DEN[(t / 14 | 0) % 4]; g.globalAlpha = .42; o_(g, X, Y, w, h, c); for (const s of [-1, 1]) poly(g, [[x + s * 20, Y], [x + s * (20 + Math.sin(t / 7) * 70), y], [x + s * (54 + Math.sin(t / 7) * 70), y]], DEN[((t / 14 | 0) + 1 + s) % 4]); g.globalAlpha = 1; dot(g, x, Y + 20, 13, V_); dot(g, x, Y + 20, 11, '#d8e4f0'); for (let i = 0; i < 7; i++) o_(g, x - 9 + (i * 5 + (t >> 2)) % 18, Y + 12 + i * 5 % 16, 4, 4, DEN[(i + (t >> 3)) % 4]); }
  o_(g, X + 14, y - 74, 44, 32, V_); o_(g, X + 16, y - 72, 40, 28, '#ffffff'); o_(g, X + 16, y - 48, 40, 4, '#c0d0e0'); o_(g, X + 44, y - 68, 7, 4, '#8a94ac'); o_(g, X + 10, y - 44, 56, 16, V_); o_(g, X + 12, y - 42, 52, 12, '#f4f8ff'); o_(g, X + 20, y - 30, 34, 30, V_); o_(g, X + 22, y - 30, 30, 28, '#dfe8f2'); // bồn cầu
  o_(g, X + w - 26, y - 104, 18, 18, V_); dot(g, X + w - 17, y - 95, 7, '#ffffff'); dot(g, X + w - 17, y - 95, 2, '#8a6a4a'); o_(g, X + w - 24, y - 94, 6, 20, '#ffffff');
}
function cuaVS(x, y, k) { // khung và cánh cửa; k: 1 đóng kín, 0 mở toang
  const w = 148, h = 178, X = x - w / 2, Y = y - h, d = Math.max(9, w * k); o_(g, X - 9, Y - 34, w + 18, 32, V_); o_(g, X - 6, Y - 31, w + 12, 26, '#2f6fb8'); chuQ(g, 'WC · CÓ NGƯỜI', x, Y - 18, 15, '#ffffff', '#123a68', 4);
  o_(g, X, Y, d, h, V_); o_(g, X + 2, Y + 2, d - 4, h - 4, '#3f8fd0'); if (k > .3) { o_(g, X + 2, Y + 2, d - 4, 6, '#8fd0ff'); o_(g, X + d * .14, Y + 24, d * .72, 52, '#2f6fb8'); o_(g, X + d * .14, Y + 92, d * .72, 62, '#2f6fb8'); dot(g, X + d * .87, Y + 92, 6, V_); dot(g, X + d * .87, Y + 92, 4, '#ffd24a'); for (const s of [-1, 1]) { dot(g, X + d * .5 + s * 12 * k, Y + 48, 6, '#ffffff'); o_(g, X + d * .5 + s * 12 * k - 5, Y + 55, 10, 16, '#ffffff'); } } for (const [a, b] of [[X - 9, Y - 4], [X + w, Y - 4]]) { o_(g, a, b, 9, h + 6, V_); o_(g, a + 2, b, 5, h + 4, '#1f5a94'); }
}
const nhaVeSinh = a => {
  const v = foeOf(a); let X = clamp(v.x, 90, W - 90), got = 0; const NO = 126, het = () => got ? 128 : 40;
  add(150, t => { if (t >= het()) return; const y = GY + 3 - (t < 11 ? (1 - (t / 11) ** 2) * 420 : 0), rung = got && t > 112 ? (t % 2 ? 4 : -4) : 0, tan = !got && t > 28 ? (t - 28) / 12 : 0, nhac = got && t > 26 && t < 112, k = t < 12 ? 0 : !got ? 0 : t < 18 ? (t - 12) / 6 : t < 24 ? 1 : t < 32 ? 1 - (t - 24) / 8 : t < 106 ? 0 : t < 112 ? (t - 106) / 6 : 1;
    g.globalAlpha = 1 - tan; if (!got) { buongVS(X, y, t, 0, 0); cuaVS(X, y, 0); g.globalAlpha = 1; return; }
    buongVS(X + rung, y, t, k, nhac); const n = (t / 14 | 0) % 4, b = Math.abs(Math.sin(t / 14 * 3.1416)); if (k < 1) veDich(v, nhac ? NHAY[n] : {}, X + 16 + rung + (nhac ? Math.sin(t / 9) * 12 : 0), GY - (nhac ? b * 12 : 0), 1, { face: (t / 28 | 0) % 2 ? 1 : -1 }); cuaVS(X + rung, y, k);
    if (nhac) for (let i = 0; i < 6; i++) { const q = (t * 1.5 + i * 15) % 90; g.globalAlpha = Math.min(1, q / 10) * (1 - q / 90); chuQ(g, i % 2 ? '♪' : '♫', X - 100 + i * 40 + Math.sin(q / 9 + i) * 10, GY - 160 - q * .8, 22, DEN[(i + (t >> 4)) % 4]); } g.globalAlpha = 1; if (k >= 1 && t > 112) chuQ(g, ['RẦM', 'RẦM RẦM'][t >> 2 & 1], X, GY - 236, 22, '#ffd24a'); },
    t => { if (t < 8) X = lerp(X, clamp(v.x, 90, W - 90), .3); if (t === 11) { thud(.9); shake = 16; dust(X, GY, 14, 0, 9); if (gan(X, 88, 190)) got = trung(a, 30); if (!got) say('Hụt! Trống trơn.', 50); }
      if (!got || v.hp <= 0) return; if (t < NO) { giu(v); v.x = lerp(v.x, X, .3); }
      if (t === 18) { keu('dap', 1); say('Nhạc lên!', 60); } if (t > 26 && t < 112 && t % 14 === 0) { keu('trong', .9); keu('bup', .5, 1 + (t / 14 % 4) * .12); trung(a, 13, { kind: 'soft' }); } if (t === 108) keu('dap', .9); if (t === 114) keu('nuocto', 1);
      if (t === NO) { flash = 9; shake = 30; stop = 5; BOPHIM.bung(X, GY - 70, 150, PAL.khi, 'nuoc', { up: 1 }); const f = a.face, r0 = rnd(0, 6); add(34, q => xoay(g, X + q * 13 * f, GY - 90 - q * 11 + q * q * .36, r0 + q * .3 * f, 1, () => { o_(g, -34, -52, 68, 104, V_); o_(g, -31, -49, 62, 98, '#3f8fd0'); o_(g, -22, -38, 44, 32, '#2f6fb8'); o_(g, -22, 4, 44, 34, '#2f6fb8'); })); giay(X, GY - 90, 16, ['#ffffff', '#bfe0e8', '#3f8fd0']); if (trung(a, 172, { kind: 'launch', kb: 5 })) fling(v, 7 * f, 13); } });
};

/* ---------- khí công dạng 2 ---------- */
const voKhi = (x, y, R, o) => { BOPHIM.bung(x, y, R, PAL.khi, 'set', o); };
const chuongKhi = a => { const f = a.face; whoosh(); keu('oan', .7, 1.1); dan(a, { x: a.x + 46 * f, y: GY - (a.alt || 0) - 78, vx: 14 * f, vy: 0, r: 30, life: 34, dai: 7, ve(x, y, t, k, D) { D.forEach(([X], i) => { if (i % 2) banTay(g, X, y, .5, .16 * f, PAL.khi, .3 - i * .035, f); }); banTay(g, x, y, Math.min(.62, .3 + t * .06), .16 * f, PAL.khi, 1, f); }, trung(x, y) { if (trung(a, 98, { kind: 'down', kb: 6 })) voKhi(x, y, 66, { air: 1 }); } }); };
const luotToi = a => { const an = a.an, f = a.face; whoosh(); add(7, () => { }, () => { if (a.an !== an) return; const d = (foeOf(a).x - a.x) * f; if (d > 84) a.x = clamp(a.x + Math.min(20, d - 84) * f, 70, W - 70); }); };
const lienHoan = (a, i) => { const f = a.face, cuoi = i === 9, y = GY - (cuoi ? 100 : [92, 64, 80, 104, 58, 84][i]); add(8, t => namDam(g, a.x + (54 + ease(t / 8) * 62) * f, y - (cuoi ? t * 7 : 0), cuoi ? .95 : .62, f, PAL.khi, 1 - t / 9)); whoosh(); if (strike(a, cuoi ? [46, 190, 3, 'launch'] : [11, 184, 0, 0]) && cuoi) fling(foeOf(a), 4 * f, 11, { bounces: 1 }); };
const damTra = a => { const v = foeOf(a), f = v.x >= a.x ? 1 : -1; a.face = f; a.x = clamp(v.x - 84 * f, 70, W - 70); afterImage(a, 16); add(12, t => namDam(g, a.x + (50 + t * 9) * f, GY - 80, 1, f, PAL.khi, 1 - t / 12)); if (trung(a, 112, { kind: 'launch', kb: 6 })) { voKhi(v.x, GY - 78, 62, { air: 1 }); bat('PHẢN!', v.x, GY - 150, '#7fe0ff', 22); } };
const banTayKhi = a => { // bàn tay khổng lồ thành hình sau lưng, quét tới, túm địch đẩy đi rồi nổ
  const v = foeOf(a), f = a.face; let x = a.x - 40 * f, got = 0, het = 0, tc = 0; const y = GY - 104; keu('gong', .9); hum();
  add(60, t => { if (het && t > het + 6) return; const s = t < 8 ? ease(t / 8) * 1.62 : 1.62, al = het ? 1 - (t - het) / 7 : 1; for (let i = 3; i > 0; i--) banTay(g, x - i * 26 * f * Math.min(1, t / 14), y, s, .1 * f, PAL.khi, al * (.26 - i * .06), f); g.globalAlpha = al; tiaDien(g, x, y, 60, 128, 4, T >> 1); g.globalAlpha = 1; banTay(g, x, y, s, .1 * f, PAL.khi, al * .94, f); },
    t => { if (het) return; if (t === 8) { whoosh(); keu('vungto', 1, .7); } if (t < 8) return; if (t % 3 === 0) dust(x, GY, 4, -f, 8); if (!got) { x += 19 * f; if (Math.abs(v.x - x) < 78 && (v.alt || 0) < 190 && v.hp > 0 && !tc) { tc = t; got = trung(a, 62); shake = 14; stop = 4; } if (!got && (x < -60 || x > W + 60 || t > 40)) het = t; return; }
      giu(v); x = clamp(x + 12 * f, 30, W - 30); v.x = clamp(x + 34 * f, 40, W - 40); shake = Math.max(shake, 8); if (t >= tc + 14) { het = t; flash = 7; shake = 26; stop = 5; voKhi(v.x, GY - 80, 140); if (trung(a, 148, { kind: 'launch', kb: 6 })) fling(v, 9 * f, 10); } });
};
const nguChi = a => { // bàn tay giáng từ trên trời, in dấu năm ngón xuống sân
  const v = foeOf(a); let X = v.x, got = 0; const Y = t => t < 14 ? -170 + t * 4 : t < 25 ? lerp(-114, GY - 58, ((t - 14) / 11) ** 2.4) : GY - 58; keu('gong', 1, .8);
  const tay = (t, al) => { g.save(); g.translate(X, Y(t)); g.scale(1, t > 24 ? .8 : 1); banTay(g, 0, 0, 1.9, Math.PI, PAL.khi, al); g.restore(); };
  add(50, t => { const w = 100 * Math.min(1, t / 20); g.fillStyle = 'rgba(6,20,40,.5)'; g.fillRect(X - w | 0, GY, w * 2 | 0, 6); if (t < 25) for (let i = -3; i < 4; i++) line(X + i * 28, Y(t) - 90, X + i * 28, Y(t) - 190, 4, i % 2 ? '#7fe0ff' : '#dcfaff'); tay(t, t > 40 ? 1 - (t - 40) / 10 : .95); },
    t => { if (t < 14) X = lerp(X, clamp(v.x, 60, W - 60), .22); if (t === 25) { thud(1); shake = 28; flash = 6; stop = 5; crack(X, true, '#7fe0ff'); debris(X, GY - 6, 12); if (gan(X, 104, 200)) got = trung(a, 92); } if (got && t > 25 && t < 40 && v.hp > 0) giu(v); if (t === 40) { voKhi(X, GY - 30, 135, { up: 1 }); shake = 22; if (got ? v.hp > 0 : gan(X, 104, 90)) { if (trung(a, got ? 136 : 70, { kind: 'launch', kb: 4, tu: X })) fling(v, 5 * a.face, 13); } } });
};

/* ---------- chiêu trên không và hai chiêu lớn ---------- */
{
  const { P, them } = BOPHIM, NK = { torso: 22, aF: 56, fF: 66, aB: -50, fB: -10, x: 0, tL: -16, kL: -66, tR: 48, kR: -34 }, DUNG = { torso: 8, aF: 40, fF: 60, aB: 34, fB: 56, tL: 20, kL: -46, tR: 54, kR: -22, x: 0 }, KHUYU = { torso: 28, ...CROUCH, aF: 30, fF: 44, aB: 26, fB: 46, x: 0 };
  const mayBay = (x, y, k) => xoay(g, x, y, k, 1, () => { poly(g, [[24, 0], [-20, -15], [-10, 0], [-20, 15]], V_); poly(g, [[20, 0], [-16, -11], [-8, 0]], '#ffffff'); poly(g, [[20, 0], [-16, 11], [-8, 0]], '#bfd0e8'); line(-8, 0, 18, 0, 2, '#8a9ab8'); });
  them(1, {
    ku: { n: 'Phi Đội Máy Bay Giấy', k: [[7, P(A1, 'kj', 0, { x: 0 }), { fn: a => treo(a, 28) }],
      ...[0, 1, 2].map(i => [6, P(A1, 'kj', 0, { ...NK, torso: 12 + i * 6, aF: 76 - i * 10, fF: 86 - i * 10 }), { fn: a => cheo(a, { v: 15, r: 15, dy: i * 14 - 14, lech: i * 12 - 12, ve(x, y, t, k, D) { D.forEach(([X, Y], j) => { if (j) { g.globalAlpha = .5 - j * .08; o_(g, X - 2, Y - 2, 4, 4, '#ffffff'); } }); g.globalAlpha = 1; mayBay(x, y, k); }, trung(x, y) { if (trung(a, 44, { kind: i === 2 ? 'down' : 0, kb: 3 })) giay(x, y, 4); }, dat(x) { giay(x, GY - 6, 3); } }) }]),
      [10, P(A1, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Bách Khoa Toàn Thư', k: [[10, P(A1, 'kj', 0, { x: 0 }), { say: 'Kiến thức nặng lắm nha!', fn(a) { treo(a, 10, .9); hum(); } }],
      [60, P(A1, 'kj', 0, DUNG), { fn: a => lao(a, { v: 14, under: 1, ve: (t, x, y) => { for (let i = 0; i < 4; i++) line(x - 48 + i * 32, y - 100, x - 48 + i * 32, y - 190, 4, i % 2 ? '#ffffff' : '#8fd0ff'); tuDien(g, x, y + 30, 1.75, Math.sin(t / 3) * .05); }, xong(a, x) { thud(1); flash = 5; BOPHIM.no(x, 1, '#ffd24a', '#7a1f2a', { kieu: 'muc' }); giay(x, GY - 30, 22); shake = 24; if (gan(x, 128, 180)) { trung(a, 250, { kind: 'launch', kb: 6, tu: x }); if (dm.hp > 0) fling(dm, 6 * Math.sign(dm.x - x || 1), 10); } } }) }],
      [22, P(A1, 'kj', 0, KHUYU)]] },
    wi: { n: 'Nhà Vệ Sinh', gia: 200, k: [[14, GIO, { say: 'Vô đây suy nghĩ lại đi!', dark: 190, fn() { ten('NHÀ VỆ SINH', '#ffffff', '#2f6fb8'); hum(); } }],
      [122, k => { const b = Math.sin(k / 14 * 3.1416); return k < 24 ? GIO : { torso: b * 8, head: -b * 8, aF: 110 + b * 34, fF: 160 + b * 10, aB: 34 - b * 24, fB: 126, tL: -26 + b * 8, kL: -40, tR: 34 - b * 8, kR: -4 }; }, { fn: a => nhaVeSinh(a) }], [16, {}]] },
    vi: { n: 'Luân Lưu PES', k: [[2, {}, { ultStart: 'pes' }], [10, {}]] }
  });
  them(2, {
    ku: { n: 'Tam Chưởng Lăng Không', k: [[7, P(A2, 'kj', 0, { x: 0 }), { fn: a => treo(a, 28) }],
      ...[0, 1, 2].map(i => [6, P(A2, 'kj', 0, { ...NK, torso: 12 + i * 6, aF: 76 - i * 10, fF: 86 - i * 10 }), { fn: a => cheo(a, { v: 15, r: 20, dy: i * 12 - 12, lech: i * 12 - 12, ve(x, y, t, k, D) { D.forEach(([X, Y], j) => { if (j % 2) banTay(g, X, Y, .3, k + 1.57, PAL.khi, .3); }); banTay(g, x, y, .4, k + 1.57, PAL.khi); }, trung(x, y) { if (trung(a, 44, { kind: i === 2 ? 'down' : 0, kb: 3 })) sparks(x, y, '#7fe0ff', 8); }, dat(x) { dust(x, GY, 4, 0, 6); } }) }]),
      [10, P(A2, 'kj', 2, { x: 0 })]] },
    ki: { n: 'Thiên Cân Trụy', k: [[10, P(A2, 'kj', 0, { x: 0 }), { say: 'Xuống đây!', fn(a) { treo(a, 10, .9); hum(); } }],
      [60, P(A2, 'kj', 0, { torso: 38, aF: 20, fF: 26, aB: -40, fB: 10, tL: -30, kL: -78, tR: 20, kR: -56, x: 0 }), { fn: a => lao(a, { v: 20, ve(t, x, y) { xoay(g, x + 16 * a.face, y + 4, Math.PI / 2, 1, () => namDam(g, 0, 0, 1.5, 1, PAL.khi, .92)); tiaDien(g, x, y, 30, 90, 3, t); }, xong(a, x) { const X = x + 24 * a.face; thud(1); flash = 7; BOPHIM.no(X, 1.1, '#7fe0ff', '#0e3a78', { up: 1, kieu: 'set' }); shake = 26; if (gan(X, 150, 200)) { trung(a, 262, { kind: 'launch', kb: 8, tu: x }); if (dm.hp > 0) fling(dm, 9 * Math.sign(dm.x - x || 1), 10); } } }) }],
      [22, P(A2, 'kj', 0, KHUYU)]] },
    wi: { n: 'Ngũ Chỉ Ấn', k: [[14, GIO, { say: 'Đè!', dark: 90, fn: () => hum() }], [26, { ...GIO, torso: -10 }, { fn: a => nguChi(a) }], [30, { torso: 26, ...CROUCH, aF: 50, fF: 56, aB: 20, fB: 60 }], [12, {}]] }
  });
}
