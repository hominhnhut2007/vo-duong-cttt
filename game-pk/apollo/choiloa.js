/* Dạng 1 "Chói Lòa & Phản Tâm Lý": Cầu Mặt Trời đánh vào mắt và nhịp của đối thủ.
 *   U    Sun Toss      cầu bay xa, nửa sau bám nhẹ; tới đích hoá cầu gương đứng 0,8 giây quét tia rồi bay ngược về. Bấm U lần nữa lúc cầu đang về: bẻ góc 90 độ, vọt lên rồi giáng thêm một đường
 *   S+J  Bounce Ball   nảy ba lần, mỗi chỗ nảy để lại vệt làm chậm. S+J J (bấm J thêm lần nữa khi đang lấy đà): Vòng Cười, ba bóng nhỏ xoay quanh người chặn đòn nhẹ
 *   W+U  Flash Pop     2 lượt, nổ chói, lùi xa và bất tử ngắn, để lại Bóng Ma Ánh Sáng. Đang bị đánh mà còn đủ 2 lượt thì dùng cả hai để phá combo
 *   S+U  Eclipse Parry đỡ trúng đòn cận chiến thì mở Nhật Thực: địch trong vòng tối mắt, khoá chiêu; bấm lướt là vòng ra sau lưng; hồi 1 lượt Flash Pop
 *   I    Solar Flare   lúc niệm có hào quang đẩy lùi, chặn đạn; lúc loé trắng thì địch đứng gần bị đảo hướng
 * Trạng thái gửi sang đối thủ (nguocT: ngược hướng, khoaT: khoá chiêu) do dau/arena.js áp dụng. */
const NAC = ['#ff9a2a', '#ff9a2a', '#ffe04a', '#ffffff']; // màu nấc cười: cam, vàng, trắng
const POP = { luot: 2, hoi: 300 }, GAN1 = 160; // Flash Pop: số lượt, khung hồi một lượt. GAN1: trong tầm này coi là cận chiến
const songNguoi = v => v.hp > 0 && !['down', 'launch', 'lose'].includes(v.an), dangDanh = v => !['idle', 'run', 'guard', 'jump', 'dash', 'hit', 'launch', 'down', 'stun', 'lose', 'win'].includes(v.an);
const tamNguc = v => [v.x, GY - 76 - (v.alt || 0)];
const chuNho = (s, x, y, c = '#fff6c0') => add(40, t => { g.globalAlpha = clamp((40 - t) / 12, 0, 1); BOPHIM.chu(s, x, y - t * .5, c, 14); g.globalAlpha = 1; });
const cham = (a, n) => { a.chamT = Math.max(a.chamT || 0, T + n); }; // làm chậm: đối thủ mất một phần ba số nhịp, xem chill ở luc.js
/* chớp vào mắt địch: vệt sáng ngắn từ cầu tới mặt, địch quay ngược mặt n khung */
function choiMat(a, x, y, n) { const v = dm; v.nguocT = Math.max(v.nguocT || 0, n); const Y = GY - 112 - (v.alt || 0); add(13, t => { const k = 1 - t / 13; lowres(q => { for (const [w, c] of [[10, '#ffb52a'], [5, '#ffffff']]) { const dx = v.x - x, dy = Y - y, L = Math.hypot(dx, dy) || 1; poly(q, [[x, y], [x + dx * .5 - dy / L * w * k, y + dy * .5 + dx / L * w * k], [v.x, Y], [x + dx * .5 + dy / L * w * k, y + dy * .5 - dx / L * w * k]], c); } for (let i = 0; i < 8; i++) shard(q, v.x + Math.cos(i * .785 + .3) * (12 + t * 2), Y + Math.sin(i * .785 + .3) * (12 + t * 2), 13 * k, 3 * k + .5, i * .785 + .3, i % 2 ? '#ffffff' : '#ffe07a'); }); }); add(n, t => { const k = clamp((n - t) / 8, 0, 1), X = v.x, y1 = GY - 112 - (v.alt || 0); g.globalAlpha = k * .9; for (let i = 0; i < 3; i++) { const b = t * .22 + i * 2.09; box(X + Math.cos(b) * 24 - 2, y1 - 26 + Math.sin(b) * 6 - 2, 4, 4, i ? '#ffe04a' : '#ffffff', '#3a1608'); } g.globalAlpha = 1; }); }

/* ---------- Cười dội ngược: có nấc mà bị áp sát đánh trúng ---------- */
function cuoiDoi(a) {
  const v = dm, d = Math.abs(v.x - a.x); if (a.form !== 1 || !(a.lau > 0) || d > GAN1 || a.doiT > T || v.hp <= 0 || ult || cut) return; a.doiT = T + 200; a.lau--; a.lechT = T + 48; // mất 1 nấc, đòn kế tiếp của chuỗi bị lệch
  const [x, y] = orbAt(a), s = v.x >= a.x ? 1 : -1; v.slide = 11 * s; choiMat(a, x, y, 16); thud(.5); flash = Math.max(flash, 4); say('Ha!', 26); add(14, t => { const k = t / 14; lowres(q => { for (let i = 0; i < 9; i++) { const b = (i / 8 - .5) * 1.9 + (s > 0 ? 0 : Math.PI); shard(q, x + Math.cos(b) * (18 + 62 * k), y + Math.sin(b) * (18 + 62 * k), 20 * (1 - k), 4 * (1 - k) + .5, b, i % 2 ? '#ffffff' : NAC[2]); } }); });
}
/* mọi đòn tới Apollo dạng 1 đi qua đây trước: trả true là đòn bị vô hiệu */
function chanDon(a, by, spec, isUlt) {
  if (a.form !== 1 || isUlt || spec[3] === 'burn') return parrySun(a, by, spec, isUlt);
  const v = dm, can = Math.abs(v.x - a.x) < GAN1, nhe = !spec[3] || spec[3] === 'soft';
  if (a.an === 'su' && a.wardT > T) { const ok = parrySun(a, by, spec, isUlt); if (ok && can) nhatThuc(a); return ok; }
  if (a.an === 'i' && a.i === 0 && !can) { const [x, y] = orbAt(a); sparks(x, y, WHITE, 9); chuNho('CHẶN', a.x, GY - 150); return true; } // hào quang lúc niệm: đạn chạm vào là tan
  if (a.lechT > T && can && nhe) { a.lechT = 0; choiMat(a, ...orbAt(a), 12); chuNho('LỆCH!', v.x, GY - 150); whoosh(); return true; }
  const R = a.vongC; if (R && R.n > 0 && nhe && spec[0] < 60) { noBong(a, R, can); return true; }
  return false;
}

/* ---------- U: Sun Toss ---------- */
KIT.toss = a => {
  const f = a.face, [x0, y0] = orbAt(a), v = dm, lau = a.lau || 0, el = a.el || 0, V = 17 * (1 + lau * .14), S = a.cau = { tt: 'di', x: x0, y: y0, vx: V * f, vy: 0, t: 0, goc: 0 }, tr = []; a.used = 1; a.away = 1; whoosh(); let hit = 0;
  const gan = r => { const [cx, cy] = tamNguc(v); return Math.abs(cx - S.x) < r + 20 && Math.abs(cy - S.y) < r + 58 && v.hp > 0 && v.an !== 'dash'; }, danh = (d, k, kb, range = 130) => strike(ghostAt(a, S.x - 40 * Math.sign(v.x - S.x || f)), [d, range, kb, k, 1], 'shot');
  const guong = () => { S.tt = 'guong'; S.t = 0; S.vx = S.vy = 0; sparks(S.x, S.y, '#ffffff', 8); thud(.3); };
  add(200, t => { if (S.tt === 'xong') return; tr.forEach(([x, y], i) => { g.globalAlpha = i / tr.length * .5; disc(x, y, 3 + i * .8, lau ? NAC[lau] : RAMP[el][3]); }); g.globalAlpha = 1;
    if (S.tt === 'guong') { // cầu gương: mặt gương ô vuông, hai tia nắng quét vòng
      const k = S.t / 48, z = 13 + Math.min(1, S.t / 6) * 3 + Math.sin(S.t * .5); lowres(q => { for (let i = 0; i < 4; i++) { const b = S.t * .13 + i * 1.5708; poly(q, [[S.x, S.y], [S.x + Math.cos(b - .07) * 88, S.y + Math.sin(b - .07) * 88], [S.x + Math.cos(b + .07) * 88, S.y + Math.sin(b + .07) * 88]], i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(255,224,106,.55)'); } dot(q, S.x, S.y, z + 3, '#8a4a10'); dot(q, S.x, S.y, z, '#ffd86a'); });
      g.save(); g.beginPath(); g.arc(S.x, S.y, z, 0, 7); g.clip(); for (let j = -3; j < 3; j++) for (let i = -3; i < 3; i++) { const l = hash(i * 7 + j * 13 + ((S.t + i * 3) >> 3)); g.fillStyle = l > .72 ? '#ffffff' : l > .4 ? '#fff0a8' : l > .18 ? RAMP[el][4] : RAMP[el][2]; g.fillRect(Math.round(S.x + i * 6 + (S.t * .4) % 6), Math.round(S.y + j * 6), 5, 5); } g.restore(); if (k > .8 && S.t % 4 < 2) ring(S.x, S.y, z + 5, 2, '#ffffff'); return; }
    if (S.tt === 'be' && S.t < 5) { ring(S.x, S.y, 20 - S.t * 2, 4, '#ffffff'); } orb(S.x, S.y, 9 + lau, lau, el); if (S.tt === 've' && S.t > 2 && S.t % 6 < 3) ring(S.x, S.y, 15, 2, '#ffffff'); }, // đang về: nháy để nhắc bấm U
  () => { if (S.tt === 'xong') return; if (a.form !== 1 || !a.away && S.t > 2 || S.goi) { S.tt = 'xong'; a.away = 0; a.cau = null; if (S.goi) { sparks(S.x, S.y, GOLD, 6); sparks(...orbAt(a), GOLD, 6); } return; } a.awN = 0; S.t++; const [hx, hy] = orbAt(a), [cx, cy] = tamNguc(v);
    if (S.tt === 'di') { if (S.t > 12 && v.hp > 0 && (cx - S.x) * f > 0) S.vy = clamp(S.vy + clamp((cy - S.y) * .02, -.5, .5) * (1 + lau * .4), -4, 4); S.x += S.vx; S.y = Math.min(GY - 12, S.y + S.vy); S.vx *= .985; // nửa sau mới bám nhẹ
      if (gan(16)) { if (danh(44, 0, 6)) touch(a); hitMark(S.x, S.y, 50, f, PNOW()); guong(); } else if (S.t > 28 || S.x < 24 || S.x > W - 24) { S.x = clamp(S.x, 24, W - 24); guong(); } }
    else if (S.tt === 'guong') { if (S.t % 14 === 8 && Math.abs(cx - S.x) < 92 && Math.abs(cy - S.y) < 110) danh(7, 'soft', 0, 160); if (S.t >= 48) { S.tt = 've'; S.t = 0; whoosh(); S.x1 = S.x; S.y1 = S.y; } }
    else if (S.tt === 've') { const n = 30 - lau * 3, k = Math.min(1, S.t / n), u = k * k * (1.6 - .6 * k); S.x = lerp(S.x1, hx, u); S.y = lerp(S.y1, hy, u) - 4 * 26 * k * (1 - k); if (!hit && gan(14)) { hit = 1; if (danh(26, 0, -4)) hitMark(S.x, S.y, 44, -f, PNOW()); } if (k >= 1) { S.tt = 'xong'; a.away = 0; a.cau = null; sparks(hx, hy, GOLD, 5); } }
    else if (S.tt === 'be') { // bẻ góc 90 độ: vọt thẳng lên, ngoặt lại rồi giáng xuống, nảy về tay
      if (S.t < 12) { S.vy = -17 + S.t * 1.5; S.y += S.vy; } else { S.vy += 2.6; S.y += S.vy; if (Math.abs(cx - S.x) < 40) S.x = lerp(S.x, cx, .1); if (!S.h2 && gan(20)) { S.h2 = 1; if (danh(34, 'down', 3)) touch(a); hitMark(S.x, S.y, 56, f, PNOW()); } if (S.y >= GY - 12) { S.y = GY - 12; dust(S.x, GY, 7, 0, 7); thud(.4); S.tt = 've'; S.t = 0; S.x1 = S.x; S.y1 = S.y; S.het = 1; hit = 1; } } }
    tr.push([S.x, S.y]); if (tr.length > 9) tr.shift(); });
};
function beGoc(a) { const S = a.cau; if (!S || S.tt !== 've' || S.het || S.t < 3) return false; S.tt = 'be'; S.t = 0; whoosh(); zapSfx(); sparks(S.x, S.y, '#ffffff', 8); chuNho('BẺ GÓC!', S.x, S.y - 24); return true; }

/* ---------- S+J: Bounce Ball và Vòng Cười ---------- */
function vetCham(a, x) { const el = a.el || 0, C = RAMP[el]; add(110, t => { const k = clamp(t / 6, 0, 1) * clamp((110 - t) / 20, 0, 1); lowres(q => { q.globalAlpha = .55 * k; q.fillStyle = C[2]; q.beginPath(); q.ellipse(x, GY + 3, 54, 8, 0, 0, 7); q.fill(); q.globalAlpha = .9 * k; q.strokeStyle = C[4]; q.lineWidth = 3; q.beginPath(); q.ellipse(x, GY + 3, 46 + Math.sin(t / 6) * 4, 6, 0, 0, 7); q.stroke(); for (let i = 0; i < 5; i++) { const e = (t * .025 + i * .2) % 1; q.globalAlpha = k * (1 - e); q.fillStyle = i % 2 ? '#ffffff' : C[4]; q.fillRect(x + (hash(i * 3 + 1) - .5) * 88, GY - e * 34, 4, 4); } }); }, () => { if (Math.abs(dm.x - x) < 60 && !((dm.alt || 0) > 20)) cham(a, 24); }, 1); }
KIT.bounce = a => {
  const f = a.face, [x0, y0] = orbAt(a); whoosh(); if (a.vong) { a.vong = 0; return vongCuoi(a, x0, y0); }
  const lau = a.lau || 0, D = [44, 162, 266, 356], H = [0, 74, 56, 42], N = [6, 20, 18, 16]; let s = 0, k0 = 0, xa = x0, ya = y0, bn = 0; const pos = (i, u) => i === 0 ? [lerp(x0, x0 + D[0] * f, u), lerp(y0, GY - 9, u * u)] : [x0 + f * lerp(D[i - 1], D[i], u), GY - 9 - 4 * H[i] * u * (1 - u)]; // rơi, rồi các cung nảy thấp dần
  let p = [x0, y0], S = { t: 0 }; const tr = []; a.used = 1; a.away = 1; const el = a.el || 0;
  add(120, () => { if (S.x) return; tr.forEach(([x, y], i) => { g.globalAlpha = i / tr.length * .45; disc(x, y, 3 + i * .7, RAMP[el][3]); }); g.globalAlpha = 1; orb(p[0], p[1], 9, lau, el); }, () => { if (S.x) return; if (!a.away || a.form !== 1) { S.x = 1; return; } S.t++;
    if (s < 4) { const n = N[s] / (1 + lau * .08), u = Math.min(1, (S.t - k0) / n); p = pos(s, u); if (p[0] < 20 || p[0] > W - 20) p[0] = clamp(p[0], 20, W - 20);
      if (u >= 1) { thud(.3); dust(p[0], GY, 5, 0, 6); shake = Math.max(shake, 4); vetCham(a, p[0]); if (strike(ghostAt(a, p[0] - 50 * f), s < 3 ? [13, 108, 1, 0] : [24, 116, 6, 'down'], 'shot') && !bn) { bn = 1; touch(a); } k0 = S.t; s++; if (s === 4) { xa = p[0]; ya = p[1]; } } }
    else { const u = Math.min(1, (S.t - k0) / 20), [hx, hy] = orbAt(a); p = [lerp(xa, hx, u), lerp(ya, hy, u) - 4 * 70 * u * (1 - u)]; if (u >= 1) { S.x = 1; a.away = 0; sparks(...p, GOLD, 5); } }
    tr.push(p); if (tr.length > 8) tr.shift(); });
};
const bongO = (a, R, i) => { const b = R.t * .085 + i * 2.094; return [a.x + Math.cos(b) * 62, GY - a.alt - 70 + Math.sin(b) * 20 - Math.abs(Math.sin(R.t * .12 + i)) * 12, Math.sin(b) > 0]; };
function vongCuoi(a, x0, y0) { // cầu đập xuống chân, tách ba
  const el = a.el || 0, R = a.vongC = { t: 0, n: 3, song: [1, 1, 1] }; a.away = 1; a.used = 1; add(8, t => orb(lerp(x0, a.x + 10 * a.face, t / 8), lerp(y0, GY - 9, (t / 8) ** 2), 9, a.lau || 0, el), t => { if (t === 7) { a.away = 0; thud(.5); dust(a.x, GY, 9, 0, 7); sparks(a.x, GY - 14, GOLD, 10); say('Ha ha, vô đây!', 40); } });
  const ve = truoc => { if (a.vongC !== R || a.form !== 1) return; const k = R.t < 14 ? ease(R.t / 14) : 1, mo = R.t > 250 && R.t % 8 < 4 ? .4 : 1; for (let i = 0; i < 3; i++) if (R.song[i]) { const [x, y, sau] = bongO(a, R, i); if (sau !== truoc) continue; g.globalAlpha = mo; orb(lerp(a.x, x, k), lerp(GY - 9, y, k), 6, 0, el); g.globalAlpha = 1; } };
  add(302, () => ve(false), () => { if (a.vongC !== R) return; R.t++; if (a.form !== 1 || R.t > 300 || R.n <= 0) { a.vongC = null; return; } if (R.t > 14 && R.t % 8 === 0 && songNguoi(dm) && Math.abs(dm.x - a.x) < 78 && Math.abs((dm.alt || 0) - a.alt) < 80 && dm.an !== 'dash') noBong(a, R, 1, 12); }, 1); add(302, () => ve(true));
}
function noBong(a, R, day, dmg = 0) { // một bóng vỡ: chặn đòn, đẩy nhẹ kẻ đứng gần
  let b = 0, bd = 1e9; for (let i = 0; i < 3; i++) if (R.song[i]) { const d = Math.abs(bongO(a, R, i)[0] - dm.x); if (d < bd) { bd = d; b = i; } } const [x, y] = bongO(a, R, b), P = PNOW(); R.song[b] = 0; R.n--; thud(.35); add(12, t => lowres(q => { const k = t / 12; for (let i = 0; i < 9; i++) shard(q, x + Math.cos(i * .7) * 30 * ease(k), y + Math.sin(i * .7) * 30 * ease(k), 15 * (1 - k), 4 * (1 - k) + .5, i * .7, i % 2 ? '#ffffff' : P[2]); }));
  if (day) { const s = dm.x >= a.x ? 1 : -1; if (dmg) strike(ghostAt(a, a.x), [dmg, 110, 3, 0, 1], 'burst'); dm.slide = 9 * s; } else chuNho('CHẶN', a.x, GY - 150);
}

/* ---------- W+U: Flash Pop ---------- */
KIT.pop = a => {
  a.used = 1; const EP = PNOW(), f = a.face, [x, y] = orbAt(a), gx = a.x, dang = { ...a.pose }; a.away = 1; a.pop = Math.max(0, (a.pop ?? POP.luot) - (a.phaCb ? 2 : 1)); a.phaCb = 0; if (!(a.popT > T)) a.popT = T + POP.hoi; a.brk = Math.max(a.brk || 0, 24); // bất tử ngắn
  add(34, () => { }, t => { if (t >= 33) a.away = 0; }); flash = Math.max(flash, 11); zapSfx(); thud(.7); shake = Math.max(shake, 12);
  add(22, t => lowres(q => { const k = t / 22, u = ease(Math.min(1, (t + 1) / 6)); for (let i = 0; i < 18; i++) shard(q, x + Math.cos(i * .349) * 60 * u, y + Math.sin(i * .349) * 60 * u, (60 + hash(i) * 60) * (1 - k), 7 * (1 - k), i * .349, i % 2 ? '#ffffff' : EP[2]); if (k < .6) for (const [r, c] of [[1.15, EP[3]], [1, EP[2]], [.7, EP[1]], [.45, '#ffffff']]) poly(q, blob(x, y, 62 * u * r * (1 - k * 1.2), .25, t + r * 9, 20), c); }));
  if (strike(ghostAt(a, a.x), [40, 178, 7, 'stun'], 'burst')) { glare(foeOf(a)); touch(a); } a.slide = -25 * f; bongMa(a, gx, dang, f);
};
function bongMa(a, x, dang, face) { // Bóng Ma Ánh Sáng: đứng lại 1,5 giây, ai đánh vào thì bị chói ngược
  const B = a.ma = { x, t: 0 }; add(100, t => { if (B.no) return; const k = clamp(t / 6, 0, 1) * clamp((92 - t) / 12, 0, 1), z = [a.x, a.pose, a.face, a.alt]; if (k <= 0) return; a.x = x; a.pose = { ...dang, ball: 1 }; a.face = face; a.alt = 0; a.draw('rgba(255,240,170,.92)', (.5 + .16 * Math.sin(t / 4)) * k); [a.x, a.pose, a.face, a.alt] = z; g.globalAlpha = .35 * k; ring(x, GY - 66, 58 + Math.sin(t / 5) * 4, 2, '#ffe07a'); g.globalAlpha = 1; },
    t => { if (B.no || t > 90) return; const v = dm; if (t > 4 && dangDanh(v) && v.i >= 1 && Math.abs(v.x - x) < 135 && ((x - v.x) * v.face > -30)) { B.no = 1; cham(a, 110); choiMat(a, x, GY - 100, 20); chuNho('CHẬM!', v.x, GY - 150); flash = Math.max(flash, 8); thud(.6); const P = PNOW(); add(16, u => lowres(q => { const w = u / 16; for (let i = 0; i < 12; i++) shard(q, x + Math.cos(i * .524) * 70 * ease(w), GY - 70 + Math.sin(i * .524) * 70 * ease(w), 34 * (1 - w), 6 * (1 - w) + .5, i * .524, i % 2 ? '#ffffff' : P[2]); })); } });
}

/* ---------- S+U: Eclipse Parry trúng cận chiến ---------- */
function nhatThuc(a) {
  const x = a.x; a.nhatT = T + 60; a.pop = Math.min(POP.luot, (a.pop ?? POP.luot) + 1); if (Math.abs(dm.x - x) < 150) { dm.khoaT = Math.max(dm.khoaT || 0, 70); choiMat(a, ...orbAt(a), 18); } chuNho('NHẬT THỰC', x, GY - 168);
  const ve = under => t => { const k = ease(Math.min(1, t / 8)) * clamp((58 - t) / 12, 0, 1), r = 132 * k; if (r < 4) return; const y = GY - 64; lowres(q => { q.save(); q.beginPath(); q.rect(-60, -100, W + 120, GY + 104); q.clip(); if (under) { dot(q, x, y, r, 'rgba(10,4,20,.72)'); for (let i = 0; i < 18; i++) { const b = i * .349 + t * .03, L = r + 10 + 9 * Math.sin(t / 4 + i * 2); poly(q, [[x + Math.cos(b - .07) * r, y + Math.sin(b - .07) * r], [x + Math.cos(b) * L, y + Math.sin(b) * L], [x + Math.cos(b + .07) * r, y + Math.sin(b + .07) * r]], i % 2 ? '#ffd24a' : '#fff6c0'); } for (const [w, c] of [[7, '#ff9a2a'], [3, '#ffffff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); } } else if (Math.abs(dm.x - x) < 150) { const [cx, cy] = [dm.x, GY - 106 - (dm.alt || 0)]; for (let i = 0; i < 6; i++) dot(q, cx + Math.cos(i * 1.05 + t * .09) * 13, cy + Math.sin(i * 1.05 + t * .09) * 7, 13 * k, 'rgba(8,3,16,.6)'); } q.restore(); }); };
  add(58, ve(1), null, 1); add(58, ve(0));
}
function luotLung(a) { // trong Nhật Thực: lướt xuyên ra sau lưng địch
  a.nhatT = 0; const v = dm, d = v.x >= a.x ? 1 : -1, from = a.x; let to = v.x + 78 * d; if (to < 40 || to > W - 40) to = v.x - 78 * d; a.play('idle'); a.face = d; a.play('dash'); whoosh(); afterImage(a, 18); add(9, () => { }, t => { a.x = lerp(from, to, smooth(t / 8)); if (t === 4) afterImage(a, 14); if (t >= 8) { a.play('idle'); a.face = v.x >= a.x ? 1 : -1; } });
}

/* ---------- I: Solar Flare ---------- */
{ const goc = KIT.flare; KIT.flare = a => { goc(a); const x = a.x, v = dm; let da = 0; // hào quang 360 độ lúc niệm
    add(20, t => { const [, y] = orbAt(a), k = t / 20, r = 60 + 46 * ease(k); lowres(q => { for (let i = 0; i < 16; i++) { const b = i * .3927 + t * .05; shard(q, a.x + Math.cos(b) * r, GY - 72 + Math.sin(b) * r, 12, 3, b, i % 2 ? '#ffffff' : '#ffd24a'); } q.strokeStyle = 'rgba(255,230,130,.8)'; q.lineWidth = 4; q.beginPath(); q.arc(a.x, GY - 72, r, 0, 7); q.stroke(); }); }, () => { if (Math.abs(v.x - a.x) < 112 && (v.alt || 0) < 110 && v.hp > 0) { const s = v.x >= a.x ? 1 : -1; v.slide = Math.max(3, Math.abs(v.slide || 0)) * s; } });
    add(20, () => { }, t => { if (t !== 18 || da || a.form !== 1) return; da = 1; flash = Math.max(flash, 14); if (Math.abs(v.x - x) < 190 && v.hp > 0) { choiMat(a, ...orbAt(a), 44); if (songNguoi(v)) v.slide = 12 * (v.x >= x ? 1 : -1); chuNho('LẠC HƯỚNG!', v.x, GY - 152); } }); }; }

/* ---------- mỗi khung, phím, màu nấc ---------- */
{
  const pulse0 = pulse; pulse = a => { pulse0(a); if (a.form !== 1) { a.vongC = a.cau = a.ma = null; return; } a.pop = a.pop ?? POP.luot; if (a.pop < POP.luot) { if (!(a.popT > 0)) a.popT = T + POP.hoi; if (T >= a.popT) { a.pop++; a.popT = a.pop < POP.luot ? T + POP.hoi : 0; } } else a.popT = 0; };
  const act0 = act; act = n => { // luật ra chiêu thêm của dạng 1
    if (me.form !== 1 || cut || ult || over) return act0(n); const v = me.pop ?? POP.luot;
    if (n === 'dash' && me.nhatT > T && Math.abs(dm.x - me.x) < 190) return luotLung(me);
    if (n === 'wu') { if (me.an === 'hit' && v >= POP.luot && !(me.alt > 0)) { me.phaCb = 1; me.away = 0; me.cau && (me.cau.goi = 1); settle(); me.play('idle'); chuNho('PHÁ COMBO!', me.x, GY - 160); aim(); return go('wu'); } if (v < 1) return say('Flash Pop đang hồi', 26); }
    if ((n === 'wu' || n === 'su') && me.cau && me.away && FREE.includes(me.an)) { me.cau.goi = 1; me.away = 0; } // gọi cầu về ngay để nổ hoặc đỡ
    return act0(n);
  };
  const nut0 = BOPHIM.nut; BOPHIM.nut = (k, K, act_, jump) => { if (me.form === 1 && !cut && !ult && !over) { if (k === 'U' && !K.W && !K.S && me.cau && beGoc(me)) return; if (k === 'J' && me.an === 'sj' && me.i <= 0) { if (!me.vong) { me.vong = 1; sparks(...orbAt(me), '#ffffff', 5); } return; } } return nut0(k, K, act_, jump); };
  A1.sj.k[0][0] = 11; // lấy đà dài hơn một chút cho kịp bấm J lần hai
  A1.wu.k[2][0] = 20; A1.u.n = 'Sun Toss: Cầu Dội Vòng Cung'; A1.sj.n = 'Bounce Ball: Bóng Nảy Đốt Góc'; A1.wu.n = 'Flash Pop: Bóng Đèn Chớp'; A1.su.n = 'Eclipse Parry: Nhật Thực Đảo Chiều'; A1.i.n = 'Solar Flare: Cột Sáng Cười Vỡ Trời';
  for (const m of M1) { if (m[1] === 'sj') m[2] = 'Bounce Ball (J lần nữa: Vòng Cười)'; if (m[1] === 'u') m[2] = 'Sun Toss (U lần nữa khi cầu về: bẻ góc)'; if (m[1] === 'wu') m[2] = 'Flash Pop (2 lượt)'; }
}
