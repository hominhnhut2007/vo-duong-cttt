// Hai cảnh đại tất sát của Idol, tổng sát thương như nhau (360):
const VG = ['#ffffff', '#ffd24a'];
// - 'pes' (dạng 1, W+I): bắt địch làm thủ môn trong game đá banh, thua ba quả luân lưu, quả cuối sút thẳng vào người.
// - 'ktx' (dạng 2, S+I): khí lan ra dựng cả ngã ba KTX khu B nhốt địch lại, đấm từ ba ngả đường tới, rồi chưởng kết liễu.
const PU = { intro: 70, luot: 58, cuoi: 244, sut: 282, trung: 300, end: 366, hit: [106, 164, 222], dmg: 40 };
const KU = { intro: 58, mo: 92, dam: 100, gap: 13, n: 10, tay: 238, trung: 278, end: 346, dmg: 16 };
const kq = (t, a, b) => clamp((t - a) / (b - a), 0, 1), smooth = k => k * k * (3 - 2 * k);
function cineText(s, x, y, size, col, al = 1, align = 'center') { g.save(); g.globalAlpha = al; g.font = `900 ${size}px "Segoe UI",sans-serif`; g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = Math.max(4, size / 5); g.strokeStyle = '#0a0a14'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
function bars(k) { g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + 46 * k); g.fillRect(-60, H - 46 * k, W + 120, 120); }
const trang = k => { if (k > 0) { g.fillStyle = `rgba(255,255,255,${Math.min(1, k)})`; g.fillRect(-60, -60, W + 120, H + 120); } };
const tia = (q, x, y, n, sp, w, c) => { for (let i = 0; i < n; i++) { const a = i / n * 6.284 + sp; poly(q, [[x, y], [x + Math.cos(a) * 950, y + Math.sin(a) * 950], [x + Math.cos(a + w) * 950, y + Math.sin(a + w) * 950]], c); } };
const anhTo = (f, x, y, k, face = 1, al = 1) => { const m = TO[f - 1], tren = f === 2 ? 33 : 0; g.save(); g.imageSmoothingEnabled = false; g.globalAlpha *= al; g.translate(Math.round(x), Math.round(y)); g.scale(face * k, k); if (tren) veHao(g, 0, 40, 58, T * .02); g.drawImage(m, -61, -tren); g.restore(); }; // hình lớn, x: giữa người, y: đỉnh đầu

function startUlt(a, kind) {
  const f = dm.x >= me.x ? 1 : -1; ult = { t: 0, a, f, kind }; fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = kind === 'pes' ? 'Luân Lưu PES' : 'Ngã Ba KTX Khu B';
  me.alt = me.vy = 0; me.x = clamp(400 - 190 * f, 100, W - 100); me.face = f; dm.face = -f; dm.x = clamp(400 + 120 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, pes = u.kind === 'pes', Q = pes ? PU : KU, song = dm.hp > 0 && !over; me.face = f; me.alt = 0;
  if (t > Q.intro && t < Q.trung && song && dm.an !== 'hit') dm.play('hit'); if (t < Q.trung) dm.alt = 0;
  const danh = (d, k) => { u.a.landed = 1; hurt(u.a, [d, 900, k ? 26 : 0, k || 'soft', 1], 'ult'); };
  if (pes) {
    me.pose = { ...IDLES[1], ...(t < Q.trung ? CHE : { aF: 60, fF: 150, aB: 20, fB: 100, torso: -4 }) };
    if (t === 4) keu('phim', 1); if (t > 14 && t < 58 && t % 9 === 0) keu('phim', .8, 1.1); if (t === Q.intro) keu('o', .8);
    for (const h of Q.hit) { if (t === h - 10) { thud(.7); shake = 8; } if (t === h) { danh(Q.dmg); keu('o', 1); shake = 10; flash = 5; } }
    if (t === Q.cuoi) hum(); if (t === Q.sut) { thud(1); shake = 26; flash = 8; whoosh(); }
  } else {
    me.pose = { ...IDLES[2], ...(t < Q.tay ? AP : t < Q.trung ? NANG2 : GAT), da: 0, x: 0 };
    if (t === 26) { flash = 8; keu('setto', 1); shake = 14; } if (t === Q.intro) { hum(); whoosh(); } if (t === Q.mo) { thud(1); shake = 24; keu('xehoi', .8); }
    for (let i = 0; i < Q.n; i++) if (t === Q.dam + i * Q.gap) { danh(Q.dmg); thud(.5); shake = Math.max(shake, 12); hitMark(dm.x + rnd(-14, 14), GY - rnd(54, 104), 74, i % 2 ? 1 : -1, PAL.vang); sparks(dm.x, GY - 80, '#ffd24a', 7); }
    if (t === Q.tay) { hum(); keu('gong', 1); } if (t > Q.tay && t < Q.trung) shake = Math.max(shake, 4 + (t - Q.tay) / 5 | 0);
  }
  if (t === Q.trung) { danh(360 - (pes ? Q.dmg * 3 : Q.dmg * Q.n), 'launch'); flash = 12; shake = 48; thud(1); stop = 0; BOPHIM.bung(dm.x, GY - 64, 220, PAL.vang, pes ? 'lua' : 'nang', { up: 1 }); crack(dm.x, true, GOLD); debris(dm.x, GY - 6, 14); fling(dm, 13 * f, 12, { bounces: 2 }); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= Q.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}

/* ================= PES: tên giải, tên đội, giao diện đều tự bịa ================= */
const banh = (q, x, y, r, a, lua) => { if (lua) for (let i = 5; i > 0; i--) dot(q, x - i * r * .55, y + Math.sin(i * 2 + a) * 5, r * (1.25 - i * .14), PAL.vang[i > 3 ? 4 : i > 1 ? 3 : 2]); dot(q, x, y, r + 2.5, V_); dot(q, x, y, r, '#ffffff'); poly(q, Array.from({ length: 5 }, (_, i) => [x + Math.cos(a + i * 1.257) * r * .42, y + Math.sin(a + i * 1.257) * r * .42]), '#22242e'); for (let i = 0; i < 5; i++) { const k = a + i * 1.257; poly(q, [[x + Math.cos(k - .3) * r * .95, y + Math.sin(k - .3) * r * .95], [x + Math.cos(k + .3) * r * .95, y + Math.sin(k + .3) * r * .95], [x + Math.cos(k) * r * .7, y + Math.sin(k) * r * .7]], '#22242e'); } };
const GON = { n: [672, 384], x: [612, 300], cao: 214, caox: 176 }; // cột gần, cột xa của khung thành nhìn chéo
function sanBong(q, t) {
  ['#0c1a3a', '#142a58', '#1c3a70'].forEach((c, i) => o_(q, -60, -60 + i * 70, W + 120, 80 + i * 10, c));
  for (let j = 0; j < 7; j++) for (let i = 0; i < 62; i++) { const h = hash(i * 7 + j * 131), nhay = hash(i + j * 9 + (t >> 3)) > .8 ? 5 : 0; o_(q, i * 13.4 - 12 + (j % 2) * 6, 74 + j * 19 - nhay, 10, 13, ['#c8483a', '#e8d8b0', '#3a78d8', '#e8a83a', '#4a5a80', '#d8d8e8'][h * 6 | 0]); o_(q, i * 13.4 - 10 + (j % 2) * 6, 68 + j * 19 - nhay, 6, 7, '#e8b088'); }
  for (const x of [90, 700]) { o_(q, x - 4, -20, 8, 90, V_); o_(q, x - 46, 4, 92, 30, V_); for (let i = 0; i < 5; i++) dot(q, x - 34 + i * 17, 19, 7, '#fffbe0'); }
  o_(q, -60, 206, W + 120, 34, V_); ['TRÀ ĐÁ VỈA HÈ', 'PHÔ TÔ GIÁ RẺ', 'CƠM TẤM 25K', 'TRÀ ĐÁ VỈA HÈ'].forEach((s, i) => { const x = i * 244 - (t * .5 % 244); o_(q, x, 209, 240, 28, ['#c8342b', '#2f6fb8', '#2f7a4a', '#c8342b'][i]); chuQ(q, s, x + 120, 224, 18, '#ffffff', V_, 3); });
  for (let i = 0; i < 9; i++) o_(q, -60 + i * 110, 240, 110, 280, i % 2 ? '#3a9a48' : '#328a40'); q.strokeStyle = '#e8ffe8'; q.lineWidth = 5; q.beginPath(); q.moveTo(560, 240); q.lineTo(732, 460); q.moveTo(470, 262); q.lineTo(330, 262); q.lineTo(400, 460); q.moveTo(576, 262); q.lineTo(470, 262); q.stroke();
}
function khungThanh(q, truoc, rung = 0) { const [nx, ny] = GON.n, [fx_, fy] = GON.x, h = GON.cao, hx = GON.caox, D = 78; if (!truoc) { q.strokeStyle = 'rgba(255,255,255,.75)'; q.lineWidth = 2; for (let i = 0; i <= 10; i++) { const u = i / 10, x = lerp(nx, fx_, u), y = lerp(ny, fy, u), H0 = lerp(h, hx, u), b = Math.sin(u * 9 + rung) * rung * 3; q.beginPath(); q.moveTo(x, y - H0); q.lineTo(x + D * .55 + b, y - H0 * .9); q.lineTo(x + D + b, y - 14); q.stroke(); const Y = u * .94; q.beginPath(); q.moveTo(nx + D * (.55 + Y * .45) + b, ny - h * (.9 - Y * .84)); q.lineTo(fx_ + D * (.55 + Y * .45) + b, fy - hx * (.9 - Y * .84)); q.stroke(); q.beginPath(); q.moveTo(nx, ny - h * u); q.lineTo(nx + D * (1 - u * .45), ny - h * u * .9 - 14 * (1 - u)); q.stroke(); } q.lineCap = 'round'; for (const [w, c] of [[13, V_], [8, '#ffffff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(fx_, fy); q.lineTo(fx_, fy - hx); q.lineTo(nx, ny - h); q.stroke(); } return; } q.lineCap = 'round'; for (const [w, c] of [[15, V_], [10, '#ffffff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(nx, ny); q.lineTo(nx, ny - h); q.stroke(); } }
// mỗi quả: bóng đi đâu, thủ môn bay đâu (ngược lại)
const QUA = [{ bx: 648, by: 206, r: 62, kx: 10, ky: 30, ten: 'VÀO!!' }, { bx: 662, by: 352, r: -58, kx: -16, ky: -78, ten: 'VÀO NỮA!' }, { bx: 636, by: 262, r: 0, kx: 26, ky: 44, ten: 'LỌT HÁNG!' }];
const SUT0 = { torso: -8, aF: 30, fF: 90, aB: -40, fB: 10, tL: 12, kL: -8, tR: -34, kR: -86 }, SUT1 = { torso: -18, aF: -30, fF: 20, aB: 60, fB: 100, tL: -10, kL: -16, tR: 78, kR: 70 };
function bangDiem(q, n) { o_(q, 24, 20, 330, 40, V_); o_(q, 27, 23, 190, 34, '#1c3a6a'); o_(q, 217, 23, 134, 34, '#3a78d8'); chuQ(q, 'IDOL  -  THỦ MÔN', 122, 41, 16, '#ffffff', '#0a1428', 3); chuQ(q, `${n} : 0`, 284, 41, 24, '#ffd24a', '#0a1428', 5); for (let i = 0; i < 4; i++) { dot(q, 384 + i * 26, 40, 10, V_); dot(q, 384 + i * 26, 40, 8, i < n ? '#5fce7a' : '#3a4468'); } }
function thanhLuc(q, x, y, k) { o_(q, x - 63, y - 8, 126, 16, V_); o_(q, x - 60, y - 5, 120, 10, '#2a3048'); o_(q, x - 60, y - 5, 120 * k, 10, k > .8 ? '#e8483a' : k > .5 ? '#ffd24a' : '#5fce7a'); }
function pesDraw(u, t) {
  const Q = PU;
  if (t < Q.intro) { // màn hình chọn đội
    const k = ease(kq(t, 0, 12)), chon = t < 40; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#0e1c40'); tia(q, 400, 230, 14, t * .008, .12, '#142a58'); o_(q, 0, 26, W, 54, '#0a1428'); o_(q, 0, 76, W, 4, '#ffd24a'); for (const s of [0, 1]) { const x = s ? lerp(W + 200, 430, k) : lerp(-540, 40, k); o_(q, x, 104, 330, 250, V_); o_(q, x + 4, 108, 322, 242, s ? '#6a1f2a' : '#1c4a8a'); o_(q, x + 4, 108, 322, 34, s ? '#a8303a' : '#2f6fb8'); for (let i = 0; i < 4; i++) { o_(q, x + 178, 178 + i * 38, 132, 12, '#0a1428'); o_(q, x + 180, 180 + i * 38, 128 * (s ? [.3, .2, .12, .05][i] : [.99, .97, .99, 1][i]) * kq(t, 10 + i * 4, 24 + i * 4), 8, s ? '#e8483a' : '#5fce7a'); } } });
    chuQ(g, 'BÓNG ĐÁ PHÒNG TRỌ 26 · LUÂN LƯU 11M', 400, 54, 25, '#ffffff', '#0a1428', 6); const x0 = lerp(-540, 40, k), x1 = lerp(W + 200, 430, k); chuQ(g, 'FC IDOL', x0 + 165, 126, 19); chuQ(g, 'FC ' + String(dm.label || 'ĐỐI THỦ').toUpperCase(), x1 + 165, 126, 19);
    ['SÚT', 'LỪA', 'TÍNH GÓC', 'MẶT DÀY'].forEach((s, i) => chuQ(g, s, x0 + 244, 168 + i * 38, 12, '#bfe0ff', '#0a1428', 3)); ['BẮT', 'NHẢY', 'ĐOÁN', 'HY VỌNG'].forEach((s, i) => chuQ(g, s, x1 + 244, 168 + i * 38, 12, '#ffd0c8', '#0a1428', 3));
    stamp({ ...IDLES[1], ...CHE }, 1, x0 + 88, 342, 1, .8); veDich(dm, {}, x1 + 92, 342, 1.5, { face: -1 }); if (!chon || t % 10 < 6) chuQ(g, chon ? '▶ BẠN BỊ ÉP LÀM THỦ MÔN ◀' : 'BẮT ĐẦU!', 400, 392, chon ? 22 : 32, '#ffd24a'); trang(kq(t, Q.intro - 5, Q.intro)); return;
  }
  if (t < Q.cuoi) { // ba quả luân lưu
    const i = clamp((t - Q.intro) / Q.luot | 0, 0, 2), w = (t - Q.intro) % Q.luot, C = QUA[i], sut = 26, vao = 36, b = kq(w, sut, vao), run = kq(w, 10, sut), rung = w > vao ? Math.max(0, 1 - (w - vao) / 12) : 0, X = lerp(190, 296, run), bx = lerp(338, C.bx, b), by = lerp(392, C.by, b) - Math.sin(b * 3.14) * 34, bay = smooth(kq(w, sut + 1, sut + 11)), xong = w >= vao;
    lowres(q => { sanBong(q, t); khungThanh(q, 0, rung); }); if (xong) lowres(q => banh(q, bx + 24 * Math.min(1, (w - vao) / 5), by + Math.min(6, w - vao) * 3, 13, t));
    const cho = w < sut, nhun = cho ? Math.abs(Math.sin(t / 5)) * 4 : 0; veDich(dm, cho ? { torso: 6, aF: 96, fF: 130, aB: 80, fB: 120, tL: -40, kL: -58, tR: 46, kR: 4 } : { torso: 0, aF: 164, fF: 172, aB: 156, fB: 168, tL: -24, kL: -46, tR: 20, kR: -20, air: true }, 640 + C.kx * bay, 350 - C.ky * bay - nhun, 1.36, { face: -1, rot: -C.r * R * bay, tint: w >= vao && w < vao + 5 ? 'rgba(255,90,70,.6)' : undefined });
    lowres(q => { khungThanh(q, 1); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(X - 34, 392, 70, 6); if (!xong) banh(q, bx, by, 14, b * 9 + t * .02); bangDiem(q, i + (xong ? 1 : 0)); if (w < sut) thanhLuc(q, X, 418, kq(w, 2, 20)); }); const p = w < 10 ? { ...IDLES[1] } : w < sut - 5 ? { ...IDLES[1], ...runPose(t * 1.4, 16) } : w < sut ? { ...IDLES[1], ...SUT0 } : w < sut + 9 ? { ...IDLES[1], ...SUT1 } : { ...IDLES[1], ...GIO2, torso: -6 }; stamp(p, 1, X, 396, 1, .75);
    if (xong) { const n = w - vao, z = n < 5 ? 1.7 - n * .14 : 1; chuQ(g, C.ten, 400, 136, 58 * z, '#ffd24a', '#7a1a12', 14); } trang(1 - kq(w, 0, 4)); return;
  }
  if (t < Q.trung) { // quả cuối: bóng bốc cháy, sút thẳng vào người
    const w = t - Q.cuoi; if (t < Q.sut) { const k = 3 + w * .02; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#2a0a10'); tia(q, 430, 240, 16, t * .02, .14, '#5a1410'); for (let i = 0; i < 26; i++) { const y = (hash(i) * 520 - t * (4 + hash(i + 5) * 5)) % 520; dot(q, hash(i + 40) * W, (y + 520) % 520 - 30, 3 + hash(i) * 5, i % 2 ? '#ffd24a' : '#e8483a'); } }); anhTo(1, 300, 60 - w * .6, k); lowres(q => banh(q, 610, 300 + Math.sin(t / 3) * 5, 62, t * .1)); lowres(q => { for (let i = 0; i < 12; i++) { const a = i * .5236 + t * .12; shard(q, 610 + Math.cos(a) * 84, 300 + Math.sin(a) * 84, 24, 8, a, i % 2 ? '#ffd24a' : '#e8483a'); } }); if (w > 6) cineText('Quả này… nhắm vào người.', 400, 424, 26, '#ffffff', kq(w, 6, 12)); trang(1 - kq(w, 0, 4)); return; }
    const b = kq(t, Q.sut, Q.trung) ** 1.8; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#3a1210'); for (let i = 0; i < 40; i++) { const a = hash(i + (t >> 1) * 3) * 6.284, d = 150 + hash(i + 7 + t) * 200; shard(q, 400 + Math.cos(a) * d, 230 + Math.sin(a) * d * .7, 80, 5, Math.atan2(Math.sin(a) * .7, Math.cos(a)), i % 2 ? '#ffe08a' : '#ff8a6a'); } }); veDich(dm, { torso: -12, head: -12, aF: 100, fF: 150, aB: 90, fB: 146, tL: -30, kL: -40, tR: 40, kR: 10 }, 430, 390, 2, { face: -1 }); lowres(q => banh(q, lerp(-60, 392, b), lerp(420, 236, b), lerp(120, 44, b), t * .5, 1)); trang(kq(t, Q.trung - 3, Q.trung)); return;
  }
  lowres(q => { sanBong(q, t); khungThanh(q, 0); khungThanh(q, 1); }); for (const q of fx) if (q.under) q.draw(q.t); me.draw(); dm.draw(); for (const q of fx) if (!q.under) q.draw(q.t);
}

/* ================= Ngã ba KTX khu B ================= vẽ một lần ở nửa cỡ rồi phóng to cho ra điểm ảnh */
const NGA3 = document.createElement('canvas'); NGA3.width = W / 2; NGA3.height = H / 2; let daVeNga3 = 0;
function veNga3() {
  if (daVeNga3) return; daVeNga3 = 1; const q = NGA3.getContext('2d'); q.scale(.5, .5);
  ['#0a1030', '#121a48', '#1c2660', '#2c3478', '#4a4488', '#7a5a90'].forEach((c, i) => o_(q, 0, i * 44, W, 48, c)); for (let i = 0; i < 60; i++) o_(q, hash(i) * W, hash(i + 70) * 150, 2, 2, '#dfe8ff'); dot(q, 418, 70, 24, '#fff6d8'); dot(q, 409, 64, 20, '#1c2660');
  const nha = (x, y, w, h, c, d, tang, cot, s, ten) => { // một toà ký túc xá: ban công, cửa sổ sáng tối, quần áo phơi
    o_(q, x - 3, y - 3, w + 6, h + 6, V_); o_(q, x, y, w, h, c); o_(q, x, y, w, 8, d); o_(q, x + w - 10, y, 10, h, d); const cw = (w - 16) / cot, ch = (h - 22) / tang;
    for (let j = 0; j < tang; j++) for (let i = 0; i < cot; i++) { const X = x + 7 + i * cw, Y = y + 14 + j * ch, z = hash(i * 13 + j * 57 + s); o_(q, X, Y, cw - 5, ch - 6, V_); o_(q, X + 2, Y + 2, cw - 9, ch - 14, z > .42 ? (z > .75 ? '#ffe9a0' : '#ffc860') : '#26305a'); o_(q, X + (cw - 5) / 2 - 1, Y + 2, 2, ch - 14, V_); o_(q, X, Y + ch - 13, cw - 5, 6, d); if (z > .3 && z < .62) for (let k = 0; k < 3; k++) o_(q, X + 3 + k * (cw - 9) / 3, Y + ch - 17, (cw - 14) / 3, 9, ['#e8483a', '#ffffff', '#3a78d8', '#ffd24a', '#3cae6a'][(i + j + k) % 5]); }
    if (ten) { o_(q, x + w / 2 - 32, y - 22, 64, 24, V_); o_(q, x + w / 2 - 30, y - 20, 60, 20, '#2f6fb8'); chuQ(q, ten, x + w / 2, y - 9, 15, '#ffffff', '#123a68', 3); } };
  nha(262, 172, 84, 140, '#8a7a9a', '#5a4a72', 6, 4, 3, 'B3'); nha(462, 166, 88, 146, '#8a7a9a', '#5a4a72', 6, 4, 8, 'B4'); nha(-10, 74, 196, 262, '#c8a878', '#8a6a4a', 7, 6, 21, 'B1'); nha(612, 66, 200, 270, '#c8a878', '#8a6a4a', 7, 6, 34, 'B2');
  for (const [x, y, r] of [[212, 296, 34], [240, 306, 24], [588, 294, 34], [566, 308, 22]]) { o_(q, x - 4, y, 8, 40, '#3a2418'); poly(q, blob(x, y - 12, r, .4, x, 16), '#123a28'); poly(q, blob(x - 5, y - 18, r * .74, .4, x + 3, 14), '#1f5a38'); }
  // đường: ngang trước mặt, một nhánh chạy sâu vào giữa thành ngã ba
  o_(q, 0, 334, W, 120, '#3a3c48'); poly(q, [[366, 300], [434, 300], [560, 340], [240, 340]], '#3a3c48'); poly(q, [[0, 326], [262, 326], [236, 342], [0, 342]], '#a8a4a0'); poly(q, [[W, 326], [538, 326], [564, 342], [W, 342]], '#a8a4a0'); for (let i = 0; i < 18; i++) { if (i < 6) o_(q, i * 42, 334, 22, 8, i % 2 ? '#c8342b' : '#f0f0f0'); if (i > 12) o_(q, i * 42 + 26, 334, 22, 8, i % 2 ? '#c8342b' : '#f0f0f0'); }
  for (let i = 0; i < 5; i++) { const y = 302 + i * 8; o_(q, 398 - i * .8, y, 4 + i * 1.6, 4, '#ffd24a'); } for (let i = 0; i < 9; i++) o_(q, 256 + i * 34, 348, 20, 22, '#e8e8f0'); for (let i = 0; i < 10; i++) o_(q, i * 90 - 10, 432, 50, 7, '#ffd24a');
  // cột đèn, dây điện chằng chịt
  for (const [x, s] of [[206, 1], [596, -1]]) { o_(q, x - 4, 146, 8, 192, V_); o_(q, x - 2, 146, 4, 190, '#8a94ac'); o_(q, Math.min(x, x + 40 * s), 146, 40, 6, V_); o_(q, x + 40 * s - 11, 148, 22, 9, V_); o_(q, x + 40 * s - 8, 154, 16, 5, '#fff2b0'); q.fillStyle = 'rgba(255,240,170,.16)'; q.beginPath(); q.moveTo(x + 40 * s - 8, 158); q.lineTo(x + 40 * s + 8, 158); q.lineTo(x + 40 * s + 66, 344); q.lineTo(x + 40 * s - 66, 344); q.fill(); } q.strokeStyle = '#0c0c18'; q.lineWidth = 3; for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(-10, 120 + i * 9); q.quadraticCurveTo(110, 178 + i * 8, 206, 158 + i * 6); q.quadraticCurveTo(400, 236 + i * 5, 596, 158 + i * 6); q.quadraticCurveTo(700, 176 + i * 8, 810, 118 + i * 9); q.stroke(); }
  // bảng tên khu, biển ngã ba
  o_(q, 312, 252, 176, 40, V_); o_(q, 315, 255, 170, 34, '#1f5a94'); chuQ(q, 'KTX KHU B', 400, 273, 24, '#ffffff', '#0e2a50', 5); for (const x of [322, 470]) { o_(q, x, 290, 8, 30, V_); o_(q, x + 2, 290, 4, 30, '#8a94ac'); } o_(q, 250, 262, 6, 76, V_); poly(q, [[253, 232], [276, 270], [230, 270]], V_); poly(q, [[253, 238], [271, 267], [235, 267]], '#ffd24a'); o_(q, 251, 248, 4, 16, V_); o_(q, 245, 254, 16, 4, V_);
  // quán nước vỉa hè bên phải
  poly(q, [[610, 236], [772, 236], [790, 262], [596, 262]], V_); for (let i = 0; i < 8; i++) poly(q, [[614 + i * 19.6, 239], [633 + i * 19.6, 239], [622 + i * 21.2 - 1, 259], [600 + i * 23, 259]], i % 2 ? '#ffffff' : '#e8483a'); for (const x of [612, 768]) o_(q, x, 260, 5, 76, V_); o_(q, 636, 294, 116, 42, V_); o_(q, 639, 297, 110, 36, '#3f8fd0'); chuQ(q, 'TRÀ ĐÁ · NƯỚC MÍA', 694, 316, 11, '#ffffff', '#123a68', 3); for (let i = 0; i < 6; i++) { o_(q, 644 + i * 17, 280, 11, 15, V_); o_(q, 646 + i * 17, 282, 7, 12, ['#ffb84a', '#5fce7a', '#e8483a', '#8fd0ff', '#ffb84a', '#c79aff'][i]); } for (const x of [580, 606]) { o_(q, x, 322, 20, 5, V_); o_(q, x + 1, 320, 18, 5, '#e8483a'); o_(q, x + 2, 326, 4, 12, '#a8241f'); o_(q, x + 14, 326, 4, 12, '#a8241f'); }
  // xe máy dựng dọc lề trái
  for (let i = 0; i < 5; i++) xeMay(q, 34 + i * 38, 338, ['#c8342b', '#2f6fb8', '#e8e8f0', '#2f7a4a', '#22242e'][i], .74);
}
function xeMay(q, x, y, c, s = 1, f = 1, den = 0) { q.save(); q.translate(x, y); q.scale(s * f, s); for (const X of [-24, 24]) { dot(q, X, -10, 12, V_); dot(q, X, -10, 6, '#8a94ac'); } poly(q, [[-32, -34], [-4, -34], [2, -22], [16, -22], [20, -46], [28, -46], [30, -16], [10, -8], [-20, -8], [-34, -22]], V_); poly(q, [[-28, -30], [-6, -30], [0, -18], [18, -18], [23, -40], [26, -18], [10, -12], [-18, -12], [-30, -22]], c); o_(q, -32, -39, 30, 8, V_); o_(q, 12, -53, 16, 6, V_); o_(q, 26, -46, 7, 8, '#fff2b0'); if (den) { q.fillStyle = 'rgba(255,242,176,.3)'; q.beginPath(); q.moveTo(32, -44); q.lineTo(210, -76); q.lineTo(210, 4); q.fill(); } q.restore(); }
function nenNga3(t) { veNga3(); g.imageSmoothingEnabled = false; g.drawImage(NGA3, 0, 0, W, H); const x = (t * 9) % 1500 - 200; if (x < W + 200) lowres(q => { xeMay(q, x, 352, '#ffd24a', .9, 1, 1); }); for (let i = 0; i < 7; i++) if (hash(i + (t >> 4)) > .6) { g.fillStyle = '#fff6c0'; g.fillRect(20 + i * 24 + (i > 3 ? 560 : 0), 120 + hash(i) * 150 | 0, 12, 12); } }
function ktxDraw(u, t) {
  const Q = KU, f = u.f;
  if (t < Q.intro) { // cận cảnh: người thần, đôi mắt sáng rực
    const k = 3 + t * .012, no = t >= 26; lowres(q => { o_(q, -60, -60, W + 120, H + 120, '#120a24'); tia(q, 400, 200, 18, t * .016, .12, no ? '#6a4a14' : '#2a1c4a'); }); anhTo(2, 400, no ? 8 : 26, k, f); if (no) lowres(q => { tiaDien(q, 400, 190, 40, 420, 7, T >> 1, VG); tiaDien(q, 400 - 8 * f, 26 + 40 * k, 6, 90, 5, (T >> 1) + 50, VG); }); bars(1); cineText(no ? 'Muốn đi đâu? Hết đường rồi.' : 'Tới ngã ba rồi…', 400, 434, 25, '#ffffff', kq(t, 2, 8)); trang(no ? 1 - kq(t, 26, 31) : 0); return;
  }
  const mo = kq(t, Q.intro, Q.mo - 6);
  if (mo < 1) { g.drawImage(bgc2, 0, 0); g.save(); g.beginPath(); g.arc(me.x, GY - 60, 30 + ease(mo) * 900, 0, 6.284); g.clip(); nenNga3(t); g.restore(); lowres(q => { q.strokeStyle = '#ffd24a'; q.lineWidth = 16 * (1 - mo) + 4; q.beginPath(); q.arc(me.x, GY - 60, 30 + ease(mo) * 900, 0, 6.284); q.stroke(); tiaDien(q, me.x, GY - 70, 40, 150 + 400 * mo, 8, T >> 1, VG); }); }
  else nenNga3(t);
  // bức tường khí chặn ba ngả
  if (t > Q.mo - 6 && t < Q.trung) lowres(q => { for (const x of [16, W - 16]) for (let i = 0; i < 14; i++) { const y = (i * 34 - t * 3 % 34); o_(q, x - 7 + Math.sin(i + t / 5) * 4, y, 14, 24, i % 2 ? '#ffd24a' : '#f0a02a'); } });
  for (const q of fx) if (q.under) q.draw(q.t);
  const dam = t >= Q.dam - 6 && t < Q.tay; if (!dam) me.draw(); const w = t - Q.dam, i = Math.floor((w + 6) / Q.gap), n = (w + 6) - i * Q.gap, trong = t >= Q.dam && w % Q.gap < 4;
  if (t > Q.tay && t < Q.trung) { const k = kq(t, Q.tay, Q.trung), X = dm.x, y = k < .6 ? lerp(-200, 40, smooth(k / .6)) : lerp(40, GY - 90, ((k - .6) / .4) ** 2.6); lowres(q => { for (let j = 0; j < 24; j++) { const z = (t * .05 + hash(j)) % 1, a = hash(j + 9) * 6.284; shard(q, X + Math.cos(a) * 340 * (1 - z), 90 + Math.sin(a) * 260 * (1 - z), 22, 4, a, j % 2 ? '#ffffff' : '#ffd24a'); } }); dm.draw(); banTay(g, X, y, 2.5, Math.PI, PAL.vang, Math.min(1, k * 3)); lowres(q => tiaDien(q, X, y, 120, 230, 6, T >> 1, VG)); }
  else dm.draw(trong ? 'rgba(255,240,190,.8)' : undefined);
  if (dam && i >= 0) { // mỗi nhát lao tới từ một ngả đường khác nhau
    const goc = [[-300, 0], [300, 0], [0, -120]][i % 3], s = i % 3 === 1 ? -1 : i % 3 === 0 ? 1 : i % 2 ? -1 : 1, u1 = ease(kq(n, 0, 6)), sau = kq(n, 9, Q.gap), D = [JAB, CROSS, HOOK1, UP1][i % 4], X = dm.x - s * 62 + goc[0] * (1 - u1), Y = GY + goc[1] * (1 - u1), z = i % 3 === 2 ? .5 * (.6 + .4 * u1) : .5;
    for (let j = 3; j > 0; j--) { g.globalAlpha = .22 * (1 - sau); stamp({ ...IDLES[2], ...D, ...BONG, da: 0, x: 0 }, 2, X + goc[0] * .07 * j, Y + goc[1] * .07 * j, s, z, 'rgb(255,210,90)'); } g.globalAlpha = 1 - sau * .6; stamp({ ...IDLES[2], ...(n < 4 ? { ...HOOK0, ...TAN } : D), ...BONG, da: 0, x: 0 }, 2, X, Y, s, z); g.globalAlpha = 1; if (n > 3 && n < 11) namDam(g, dm.x - s * (40 - n * 3), GY - 74 - (i * 17 % 44), .85, s, PAL.vang, 1 - (n - 3) / 9); }
  for (const q of fx) if (!q.under) q.draw(q.t);
  if (t > Q.intro + 6 && t < Q.dam + 8) { const k = kq(t, Q.intro + 6, Q.intro + 14) * (1 - kq(t, Q.dam, Q.dam + 8)); cineText('NGÃ BA KTX KHU B', 400, 150, 50, '#ffffff', k); cineText('kết giới mở rộng', 400, 184, 22, '#ffd24a', k); } if (dam) chuQ(g, `${Math.max(0, Math.min(Q.n, Math.floor(w / Q.gap) + 1))} HIT`, 700, 110, 30, '#ffd24a');
}
function ultDraw() {
  const u = ult, t = u.t; g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  if (shake) { const s = Math.min(24, shake); g.translate(400, 225); g.scale(1.035, 1.035); g.translate(-400 + ((hash(t * 1.3) - .5) * s | 0), -225 + ((hash(t * 1.3 + 7) - .5) * s * .6 | 0)); }
  u.kind === 'pes' ? pesDraw(u, t) : ktxDraw(u, t);
  g.setTransform(1, 0, 0, 1, 0, 0); if (flash) { g.fillStyle = `rgba(255,255,255,${Math.min(.8, flash / 12)})`; g.fillRect(0, 0, W, H); }
}
