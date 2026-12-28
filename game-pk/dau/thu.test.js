/* Luật thủ, vật và đòn J (HUONG-DAN-COLLAB.md, mục "Đỡ, vật, phạt"). Mở sân đấu rồi dán vào console: await import('./thu.test.js')
 * Mỗi nhân vật, mỗi dạng: đỡ được thì không mất máu và không bị khựng, người đánh bị khựng thêm; J hụt thì hở lâu, giữ S không bỏ được phần thu; vật bắt được người đang thủ. Chạy xong tải lại trang. */
const veKhung = requestAnimationFrame, nghi = () => new Promise(r => setTimeout(r)), loi = []; let dem = 0;
const BO = /^(idle|run|guard|jump|dash|hit|launch|down|stun|win|lose|tf|cap|phu|si|qz|vi)$/, PHA = { // chiêu vốn phá được thủ từ trước: đánh từ sau lưng, hoặc phá thủ, mài thủ riêng của nhân vật. Chiêu mới không nằm trong đây mà xuyên thủ thì là lỗi
  apollo1: 'i', aa2: 'wi', khuong1: 'su', khuong2: 'u', thac2: 'u', nhut1: 'yank swing', long2: 'phan ki', tuan2: 'i', khoa2: 'u su', khoax1: 'sj ku', khoax2: 'sj', nhiem1: 'u wu su', nhiem2: 'sj', nguyen1: 'sj pc i wi', nguyen2: 'sj su su2 i i2 wi' };
window.requestAnimationFrame = () => 1; ready = false; mode = '2p'; sps = [null, null];
const kt = (dung, ten) => { dem++; if (!dung) loi.push(ten); }, thu = g => { held.ArrowDown = g ? 1 : 0; }, thuSan = () => { thu(1); for (let i = 0; i < GAT.truoc + 2; i++) tick(); }; // thuSan: giơ thủ sẵn từ trước, quá giờ parry (parry có bài riêng: gat.test.js)
for (const id of window.CHI || Object.keys(CHARS)) {
  p1 = id; p2 = id === 'tuan' ? 'khoi' : 'tuan'; await start(); ready = false; mode = '2p';
  const san = (dang, xa = 74) => { spawn(); introT = INTRO_LEN; for (const k in held) held[k] = 0; const a = SIDES[0], m = a.me(), v = SIDES[1].me(); m.form = dang; m.en = v.en = 0; m.face = 1; v.face = -1; m.x = 330; v.x = 330 + xa; return [a, m, v]; };
  for (const dang of id === 'thac' ? [1, 2, 3] : [1, 2]) {
    const T = `${id} dạng ${dang}`; { const [a, m] = san(dang); if (!m.set().j1) continue; }
    /* 1. đỡ mọi chiêu trừ đại tuyệt chiêu: không mất máu, không khựng */
    for (const chieu of Object.keys(SIDES[0].me().set()).filter(k => !BO.test(k) && !/^vat/.test(k) && !(PHA[id + dang] || '').split(' ').includes(k))) {
      const [a, m, v] = san(dang, 100); m.en = 300; thuSan(); if (/^k/.test(chieu)) { m.alt = 90; m.vy = 3; } const hp = v.hp; a.cast(chieu);
      for (let t = 0; t < 150 && !over; t++) { tick(); if (a.ult() || a.cut()) break; if (v.hp < hp || HURTING.includes(v.an)) { loi.push(`${T} ${chieu}: đang thủ mà ${v.an}, máu ${v.hp - hp}`); break; } } dem++;
    }
    /* 2. J bị đỡ: người đỡ được khoảng 8 năng lượng, một lần cho mỗi đòn; người đánh khựng thêm khoảng 22 khung; chuỗi J không nối tiếp */
    const do1 = (g, xa, bam = 0, giuS = 0) => { const [a, m, v] = san(dang, 74); if (g) thuSan(); else { thu(0); tick(); } const e = v.en, id0 = m.goId; a.act('j'); v.x += xa - 74; /* đứng sát lúc bấm để ra J gần, rồi mới dời địch ra xa cho đòn hụt */ let n = 0, noi = 0, hp = v.hp; for (; n < 160; n++) { if (bam) a.act('j'); held.KeyS = giuS && m.i >= (m.set()[m.an].k || []).length - 1 && /^j\d$/.test(m.an) ? 1 : 0; tick(); if (m.an === 'j2') noi = 1; if (!/^j\d$/.test(m.an)) break; } return { n, noi, en: v.en - e, mat: hp - v.hp, an: m.an }; };
    const hut = do1(0, 330), trung = do1(0, 74), bi = do1(1, 74), biBam = do1(1, 74, 1);
    kt(trung.mat > 0, `${T}: J đứng sát mà không trúng`); kt(bi.mat === 0, `${T}: đỡ J vẫn mất ${bi.mat} máu`);
    kt(bi.en >= 7 && bi.en <= 10, `${T}: đỡ J được ${bi.en.toFixed(1)} năng lượng, phải khoảng 8`);
    kt(!biBam.noi, `${T}: J bị đỡ mà vẫn nối sang J2`);
    kt(bi.n - trung.n >= 14, `${T}: J bị đỡ xong sau ${bi.n} khung, trúng thì ${trung.n}: chưa khựng thêm`); // stopT lúc trúng tới 4, lúc bị đỡ 3
    {
      kt(hut.n - trung.n >= 4, `${T}: J hụt thu ${hut.n} khung, trúng thì ${trung.n}: hụt chưa hở lâu hơn`);
      const hutS = do1(0, 330, 0, 1), trungS = do1(0, 74, 0, 1), biS = do1(1, 74, 0, 1);
      kt(hutS.n >= hut.n - 1, `${T}: J hụt giữ S bỏ được phần thu (${hutS.n} thay vì ${hut.n})`); kt(biS.n >= bi.n - 1, `${T}: J bị đỡ giữ S bỏ được phần thu (${biS.n} thay vì ${bi.n})`); kt(trungS.n <= trung.n, `${T}: J trúng giữ S phải thủ được ngay`);
      const [a, m, v] = san(dang, 74); a.act('j'); let n = 0; while (n < 40 && v.hp === 1000) { tick(); n++; } kt(n >= 9 && n <= 16, `${T}: J đầu ra đòn sau ${n} khung, phải từ 9 tới 16`);
    }
    /* 2b. giáp dạng 2 không che người đang khựng hay đang thu đòn hụt: ăn J là khựng thật */
    { const [a, m, v] = san(dang, 330), b = SIDES[1]; v.form = 2; b.act('j'); let n = 0; while (n++ < 60 && !(v.khung > 0)) tick(); v.khung = 90; v.x = m.x + 74; a.act('j'); let khung = 0; for (n = 0; n < 40; n++) { tick(); if (v.an === 'hit' || v.an === 'stun') khung = 1; } kt(khung, `${T}: phạt người dạng 2 đang hở mà không làm khựng được`); }
    /* 2c. mỗi lần dính đòn chỉ ăn được đúng một chuỗi J: chỉ bấm J, địch giữ thủ sau cú trúng đầu (đã quá giờ parry) thì không bị nối vòng sang chuỗi thứ hai. Riêng A À (súng J bắn xa, tự đuổi theo): khoá tối đa 120 khung, mất tối đa 180 máu */
    for (const xa of [74, 180]) for (const dich of [1, 2]) {
      const [a, m, v] = san(dang, xa); v.form = dich; const dai = ['j1', 'j2', 'j3', 'j4', 'j5'].filter(n => m.set()[n]).length, J = new Set(), CU = new Set(); let don = v.dinh, luc = 0, t = 0, du = 0;
      for (; t < 480 && !over; t++) { a.act('j'); if (luc && t - luc > GAT.sau + 1) thu(1); tick(); if (/^(j\d|jr)$/.test(m.an)) CU.add(m.goId); if (v.jDon > CU.size) du = 1; if (v.dinh !== don) { don = v.dinh; luc = luc || t; const la = don.n + '.' + (m.goN && m.goN[don.n] || don.id); if (/^(j\d|jr)$/.test(don.n)) { if (HURTING.includes(v.an) && v.i === 0 && v.ft <= 1) J.add(la); } } if (luc && v.an === 'guard' || !luc && t > 90) break; }
      const khung = luc ? t - luc : 0, mat = 1000 - v.hp, TT = `${T}, đứng cách ${xa}, địch dạng ${dich}`; kt(J.size <= dai, `${TT}: ăn ${J.size} cú J làm khựng liền một lúc, chuỗi chỉ có ${dai}`); kt(!du, `${TT}: một cú J bị đếm nhiều lần, cú cuối chuỗi sẽ mất khựng`);
      if (id === 'aa') { kt(khung <= 120, `${TT}: chỉ bấm J mà khoá ${khung} khung`); kt(mat <= 180, `${TT}: chỉ bấm J mà mất ${mat} máu`); }
    }
    /* 3. vật */
    {
      const vat = (xa, lam = () => { }) => { const [a, m, v] = san(dang, xa); lam(-1, m, v); tick(); const hp = v.hp, h0 = m.hp; a.act('vat'); let nga = 0, n = 0, ra = 0; for (; n < 140; n++) { lam(n, m, v); tick(); if (v.hp < hp && !ra) ra = n + 1; if (v.an === 'down') nga = 1; if (n > 2 && !/^vat/.test(m.an)) break; } for (let i = 0; i < 40 && !nga; i++) { tick(); if (v.an === 'down') nga = 1; } return { mat: hp - v.hp, nga, n, ra, minh: h0 - m.hp }; };
      const t1 = vat(74, n => thu(1)); kt(t1.mat >= 60 && t1.mat <= 180 && t1.nga, `${T}: vật người đang thủ mất ${t1.mat} máu, ngã: ${t1.nga}`); kt(t1.ra >= 8 && t1.ra <= 14, `${T}: vật bắt sau ${t1.ra} khung, phải khoảng 8 tới 10`);
      const t2 = vat(150, n => thu(1)); kt(t2.mat === 0, `${T}: vật với tới 150 px`); kt(t2.n >= 30, `${T}: vật hụt chỉ hở ${t2.n} khung`);
      const t3 = vat(74, (n, m, v) => { if (n === -1) SIDES[1].jump(); }); kt(t3.mat === 0, `${T}: nhảy mà vẫn bị vật`);
      const t4 = vat(74, (n, m, v) => { if (n === 3) SIDES[1].act('dash'); }); kt(t4.mat === 0, `${T}: lướt mà vẫn bị vật`);
      const t5 = vat(74, (n, m, v) => { if (n === -1) SIDES[1].act('j'); }); kt(t5.mat === 0 && t5.minh > 0, `${T}: vật không thua đòn đánh thường (địch mất ${t5.mat}, mình mất ${t5.minh})`);
      /* phím thật: J và L cách nhau tới 5 khung, thứ tự nào cũng ra vật, đứng lại đúng chỗ; cách xa hơn thì vẫn là đấm rồi lướt như cũ */
      for (const slot of [0, 1]) for (const [k1, k2] of [['J', 'Lk'], ['Lk', 'J']]) for (const cach of [0, 2, 5]) {
        const [a, m, v] = san(dang, 200); if (slot) { v.form = 1; } const q = SIDES[slot], w = q.me(); tick();
        const bam = k => { const c = MAP[slot][k][0]; held[c] = 1; press(slot, c); }; let lui = 0; const d0 = datX(w); bam(k1); for (let t = 0; t < cach; t++) tick(); bam(k2); tick(); lui = Math.abs(datX(w) - d0);
        for (const M of MAP) for (const k of ['J', 'Lk']) held[M[k][0]] = 0; kt(w.an === 'vat', `${T}: bên ${slot + 1} bấm ${k1} rồi ${k2} cách ${cach} khung ra ${w.an}, không ra vật`); kt(lui <= 12, `${T}: bên ${slot + 1} ${k1}+${k2} cách ${cach}: vật mà trôi ${Math.round(lui)} px`);
      }
    }
  }
  await nghi();
}
for (const k in held) held[k] = 0; window.requestAnimationFrame = veKhung;
export const viPham = loi, soLan = dem; console.log(`${dem} lần thử, ${loi.length} vi phạm`, loi); if (loi.length) throw new Error(loi.length + ' vi phạm\n' + loi.join('\n'));
