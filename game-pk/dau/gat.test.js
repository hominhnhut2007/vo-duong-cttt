/* Luật qua hiệp, thanh thủ, bể thủ, parry, đỡ ulti và chiêu phản đòn (HUONG-DAN-COLLAB.md, mục "Đỡ, parry, vật, phạt"). Mở sân đấu rồi dán vào console: await import('./gat.test.js')
 * 1 qua hiệp làm lại từ dạng 1 · 2 thanh thủ tụt, bể thủ choáng 0,5 giây, thả ra thì hồi · 3 parry: bấm S ngay trước hoặc ngay sau lúc trúng thì không mất máu nào của cả đòn, bấm liên tục thì không được
 * 4 ulti: giữ S giảm khoảng nửa, bấm đúng lúc thì huỷ, đang dính đòn thì không đỡ được · 5 chiêu phản đòn: bật trúng rồi thì không mất máu tới khi trả xong, đòn trả với tới người đang nhảy. Chạy xong tải lại trang. */
const veKhung = requestAnimationFrame, nghi = () => new Promise(r => setTimeout(r)), loi = []; let dem = 0;
const BO = /^(idle|run|guard|jump|dash|hit|launch|down|stun|win|lose|tf|cap|phu|si|qz|vi|vat.*|pc|phan|cs|gq|dodge|sr|boom|j[2-9])$/; // động tác nền, đòn vật, đòn nối của chiêu khác
const PHAN = { khuong: [[1, 'S', 'cs']], nhiem: [[1, 'S', 'gq']], thac: [[3, 'sj', 'pc']], long: [[2, 'su', 'phan']], rage: [[2, 'wi', 'pc']], nhut: [[2, 'su', 'phan']], apollo: [[1, 'su', 'sr']], nguyen: [[1, 'su', 'pc']] }; // chiêu phản đòn: [dạng, phím, đòn trả]
window.requestAnimationFrame = () => 1; ready = false; mode = '2p'; sps = [null, null]; const HAO0 = window.HAO; window.HAO = { giay: 0, day: 100 }; // Nha Trang dạng 2 tự đốt máu: tắt để khỏi lẫn với máu mất vì đòn
const kt = (dung, ten) => { dem++; if (!dung) loi.push(ten); }, S = g => { held.ArrowDown = g ? 1 : 0; }, dangOf = id => id === 'thac' ? [1, 2, 3] : [1, 2], dau = v => HURTING.includes(v.an) || v.stun3 > 0;
const vao = async (a, b) => { p1 = a; p2 = b; await start(); ready = false; mode = '2p'; };
const rnd0 = Math.random, gieo = () => { let q = 7; Math.random = () => ((q = (q * 16807 + 11) % 2147483647) / 2147483647); }; // chiêu rơi ngẫu nhiên (mưa mảnh của Anh Khoa): lần đo giờ trúng và lần thử phải rơi y như nhau
const san = (fa, fv, xa) => { gieo(); spawn(); introT = INTRO_LEN; for (const k in held) held[k] = 0; const [A, D] = SIDES, m = A.me(), v = D.me(); m.form = fa; v.form = fv; m.play('idle'); v.play('idle'); m.en = v.en = 300; m.face = 1; v.face = -1; m.x = 400 - xa / 2; v.x = 400 + xa / 2; for (let i = 0; i < 3; i++) tick(); return [A, m, D, v]; };
const danh = (A, m, n) => { if (/^k/.test(n)) { m.alt = 90; m.vy = 3; } A.cast(n); }, chieu = A => Object.keys(A.me().set()).filter(k => !BO.test(k));
const khungTrung = (fa, fv, xa, n) => { const [A, m, , v] = san(fa, fv, xa), h = v.hp; danh(A, m, n); for (let t = 1; t < 130; t++) { tick(); if (over || A.ult() || A.cut()) return 0; if (v.hp < h || dau(v) || v.alt > 0) return t; } return 0; }; // đòn n chạm người (trúng, nhấc hoặc giữ) ở khung thứ mấy khi địch đứng yên
for (const id of window.CHI || Object.keys(CHARS)) {
  const dich = id === 'tuan' ? 'khoi' : 'tuan'; await vao(id, dich);
  /* 1. qua hiệp */
  { spawn(); const chup = m => Object.fromEntries(Object.entries(m).filter(([k, v]) => ['number', 'string', 'boolean'].includes(typeof v) && !['goId'].includes(k))), moi = SIDES.map(s => chup(s.me()));
    introT = INTRO_LEN; for (const s of SIDES) Object.assign(s.me(), { form: 2, en: 240, ctx: 60, ap: 50, hp: 400 }); SIDES[1].me().hp = 0; endRound(0, 'K.O.'); let t = 0; while (t++ < 3000 && !(round === 2 && !over)) tick(); introT = INTRO_LEN;
    kt(round === 2 && wins[0] === 1, `${id}: qua hiệp mà tỉ số thành ${wins}, hiệp ${round}`);
    SIDES.forEach((s, i) => { const c = chup(s.me()), khac = Object.keys(moi[i]).filter(k => !['t', 'i', 'ft', 'an'].includes(k) && c[k] !== moi[i][k]); kt(!khac.length, `${s.id}: hiệp sau không làm lại từ đầu (${khac.slice(0, 6).map(k => k + ' ' + moi[i][k] + ' thành ' + c[k]).join(', ')})`); }); }
  /* 2. thanh thủ của chính mình (bên 2 là người thủ nên đổi chỗ) */
  await vao(dich, id);
  for (const fv of dangOf(id)) {
    const T = `${id} dạng ${fv}`; let [A, m, D, v] = san(1, fv, 300); S(1); tick(); const k0 = v.khien; for (let i = 0; i < 60; i++) tick(); kt(v.khien < k0, `${T}: thủ 1 giây mà thanh thủ không tụt`);
    let n = 0; while (n++ < 1500 && v.an === 'guard') tick(); kt(n >= 300 && n <= 700, `${T}: giữ S không bị đánh, bể thủ sau ${n} khung, phải khoảng 5 tới 11 giây`); let ch = 0; while (ch < 120 && dau(v)) { tick(); ch++; } kt(ch >= 28 && ch <= 32, `${T}: bể thủ choáng ${ch} khung, phải khoảng 30`); kt(v.hp === 1000, `${T}: bể thủ mà mất máu`);
    S(0); for (let i = 0; i < 300; i++) tick(); kt(v.khien === 100, `${T}: thả S 5 giây mà thanh thủ mới tới ${v.khien}`);
    [A, m, D, v] = san(1, fv, 74); S(1); for (let i = 0; i < 15; i++) tick(); const k1 = v.khien; A.act('j'); for (let i = 0; i < 40; i++) tick(); kt(k1 - v.khien > 40 * .2 + 2, `${T}: đỡ một cú J thanh thủ chỉ tụt ${(k1 - v.khien).toFixed(1)}`);
  }
  /* 3. parry: mình đỡ đòn của người khác, ở mọi dạng */
  for (const fv of dangOf(id)) for (const n of ['j1', 'u', 'wu', 'i']) { const T = `${id} dạng ${fv} parry ${dich} ${n}`, t1 = khungTrung(1, fv, 80, n); if (!t1) continue;
    for (const lech of [-7, 5]) { const [A, m, D, v] = san(1, fv, 80); danh(A, m, n); let khung = 0; for (let t = 1; t < 170; t++) { if (t === Math.max(1, t1 + lech)) S(1); if (t === Math.max(1, t1 + lech) + 3) S(0); tick(); if (t > t1 + 8 && dau(v)) khung = 1; } kt(v.hp >= 1000 && !khung, `${T}, bấm S ${lech < 0 ? 'trước' : 'sau'} lúc trúng ${Math.abs(lech)} khung: mất ${Math.round(1000 - v.hp)} máu${khung ? ', vẫn khựng' : ''}`); }
    { const [A, m, D, v] = san(1, fv, 80); let g = 0; const mo = t => { S(t % 8 < 4); tick(); if (v.gatDon) g = 1; }; for (let t = 0; t < 40; t++) mo(t); danh(A, m, n); for (let t = 40; t <= 40 + t1 + 14; t++) mo(t); kt(!g, `${T}: bấm S liên tục mà vẫn ra parry`); } }
  await vao(id, dich);
  /* 3b. mọi đòn của mình đều bị parry được, kể cả đòn phá thủ (trừ đòn vật) */
  for (const fa of dangOf(id)) { san(fa, 1, 90); for (const n of chieu(SIDES[0])) { let xa = n === 'jr' || n === 'j1' ? 74 : 110, t1 = khungTrung(fa, 1, xa, n); if (!t1) { xa = 180; t1 = khungTrung(fa, 1, xa, n); } if (!t1) continue;
      for (const lech of [-4, 6]) { const [A, m, D, v] = san(fa, 1, xa); danh(A, m, n); let khung = 0, gat = 0; for (let t = 1; t < 200; t++) { if (t === Math.max(1, t1 + lech)) S(1); if (t === Math.max(1, t1 + lech) + 3) S(0); tick(); if (over || A.ult() || A.cut()) break; if (v.gatDon) gat = 1; if (gat && dau(v)) khung = 1; } kt(gat && v.hp >= 1000 && !khung, `${id} dạng ${fa} ${n}: địch bấm S ${lech < 0 ? 'trước' : 'sau'} lúc trúng ${Math.abs(lech)} khung mà ${gat ? '' : 'không ra parry, '}mất ${Math.round(1000 - v.hp)} máu${khung ? ', vẫn khựng' : ''}`); } } }
  /* 4. ulti */
  for (const fa of dangOf(id)) { san(fa, 1, 110); for (const n of Object.keys(SIDES[0].me().set()).filter(k => /^(si|vi|wi|i|qz)$/.test(k))) {
      const canh = (kieu, luc) => { const [A, m, D, v] = san(fa, 1, 110); if (kieu === 'dau') { v.play('hit'); v.stun3 = 60; } if (kieu === 'thu' || kieu === 'dau') S(1); for (let i = 0; i < 2; i++) tick(); m.en = 300; A.act(n); let co = 0, t = 0, u = 0, trung = 0, hp = v.hp, het = 0; for (; t < 1800; t++) { if (kieu === 'gat' && u + 1 === luc) S(1); if (kieu === 'gat' && u === luc + 3) S(0); tick(); if (A.ult()) { co = 1; u++; if (!trung && v.hp < hp) trung = u; } else if (co && !het) het = u; if (over || co && !A.ult() || !co && t > 60) break; } const mat = hp - v.hp; for (let i = 0; i < 50 && !over; i++) tick(); return { co, trung, mat: over ? 1000 : Math.max(mat, hp - v.hp), het, m, v, A }; };
      const yen = canh('yen'); if (!yen.co || !yen.trung) continue; const T = `${id} dạng ${fa} ulti ${n}`, thu = canh('thu'), dinh = canh('dau');
      kt(thu.mat < yen.mat * .75 && thu.mat > yen.mat * .2, `${T}: đứng yên mất ${Math.round(yen.mat)}, giữ S mất ${Math.round(thu.mat)}`); kt(dinh.mat > yen.mat * .9, `${T}: đang choáng mà giữ S vẫn đỡ được (${Math.round(dinh.mat)} thay vì ${Math.round(yen.mat)})`);
      for (const lech of [-6, 5]) { const g = canh('gat', yen.trung + lech); kt(g.mat <= 0 && g.het <= yen.trung + Math.max(0, lech) + 2, `${T}: bấm S ${lech < 0 ? 'trước' : 'sau'} lúc trúng ${Math.abs(lech)} khung, mất ${Math.round(g.mat)} máu, cảnh chạy tới khung ${g.het} (trúng ở ${yen.trung})`); kt(!g.v.alt && g.A.FREE.includes(g.v.an) && !g.m.alt, `${T}: huỷ ulti xong mà ${g.v.an} cao ${Math.round(g.v.alt)}, người ra ulti ${g.m.an} cao ${Math.round(g.m.alt)}`); }
    } }
  /* 5. chiêu phản đòn của mình trước mọi đòn của ba người đánh khác nhau */
  if (PHAN[id]) for (const kia of ['tuan', 'khoi', 'apollo', 'nguyen'].filter(q => q !== id).slice(0, 3)) { await vao(kia, id);
    for (const [fv, cm, tra] of PHAN[id]) for (const fa of [1, 2]) { san(fa, fv, 90); for (const n of chieu(SIDES[0])) { const xa = n === 'jr' || n === 'j1' ? 74 : 100, t1 = khungTrung(fa, fv, xa, n); if (!t1) continue; const som = cm === 'S' ? 4 : 12, [A, m, D, v] = san(fa, fv, xa); v.sharp = 1; let bat = 0, tr = 0, mat = 0, trung = 0, gan = 1, ne = 0; const go = () => { bat = 1; if (cm === 'S') S(1); else D.cast(cm); };
          for (let t = t1 - som; t < 1; t++) { if (!bat) go(); tick(); } danh(A, m, n);
          for (let t = 1; t < 260; t++) { if (!bat && t > t1 - som) go(); if (over || A.ult() || A.cut()) break; const h = v.hp, hm = m.hp; tick(); if (!tr && v.an === tra) { tr = t; if (cm === 'S') S(0); gan = Math.abs(m.x - v.x) < 150; } if (tr && t - tr < 40 && (batKha(A) || m.btu > 0)) ne = 1; /* người đánh đang bất tử theo chiêu của họ thì đòn trả không trúng là đúng */ if (tr && h > v.hp) mat += h - v.hp; if (tr && m.hp < hm && m.dinh && m.dinh.n) trung = 1; if (tr && t - tr > 90) break; }
          if (!tr) continue; kt(!mat, `${id} dạng ${fv} phản ${kia} dạng ${fa} ${n}: đã bật ${tra} mà còn mất ${Math.round(mat)} máu`); if (gan && !ne) kt(trung, `${id} dạng ${fv} phản ${kia} dạng ${fa} ${n}: ${tra} không trúng ai (địch cao ${Math.round(m.alt)}, cách ${Math.round(Math.abs(m.x - v.x))})`); } } await nghi(); }
  /* 6. parry đúng cú kết liễu: hiệp đấu chạy tiếp, tỉ số không đổi */
  { await vao(dich, id); const [A, m, D, v] = san(1, 1, 76); v.hp = 5; A.cast('j1'); let t = 0; while (!over && t++ < 60) tick(); if (over) { for (let i = 0; i < 3; i++) tick(); S(1); tick(); S(0); kt(!over && v.hp === 5 && wins.join() === '0,0', `${id}: parry cú kết liễu mà hiệp vẫn hết (máu ${v.hp}, tỉ số ${wins})`); } }
  /* 7. parry chiêu của mình lúc làm người hỗ trợ */
  { sps = [id, null]; await vao(dich, 'aa'); sps = [null, null]; const goi = khi => { spawn(); introT = INTRO_LEN; for (const k in held) held[k] = 0; SIDES[0].me().x = 200; SIDES[1].me().x = 420; const v = SIDES[1].me(); for (let i = 0; i < 20; i++) tick(); callSup(0); let tr = 0; for (let t = 1; t < 260; t++) { if (t === khi) S(1); if (t === khi + 3) S(0); const h = v.hp; tick(); if (!tr && (v.hp < h || dau(v) || v.alt > 0)) tr = t; } return [tr, 1000 - v.hp]; };
    const [t1, d1] = goi(-9); kt(t1 && d1 > 0, `${id} hỗ trợ: gọi ra mà không trúng ai`); if (t1) for (const lech of [-4, 5]) { const [, mat] = goi(t1 + lech); kt(mat <= 0, `${id} hỗ trợ: bấm S ${lech < 0 ? 'trước' : 'sau'} lúc trúng ${Math.abs(lech)} khung mà mất ${Math.round(mat)} máu`); } }
  await nghi();
}
for (const k in held) held[k] = 0; window.HAO = HAO0; window.requestAnimationFrame = veKhung; Math.random = rnd0;
export const viPham = loi, soLan = dem; console.log(`${dem} lần thử, ${loi.length} vi phạm`, loi); if (loi.length) throw new Error(loi.length + ' vi phạm\n' + loi.join('\n'));
