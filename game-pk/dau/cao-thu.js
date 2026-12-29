/* Máy cao thủ: não của máy khi người chơi đấu với máy. Hai máy đấu nhau (xem đấu, đấu thử cân bằng) vẫn dùng think() trong arena.js.
 * Nó biết từng chiêu của nhân vật mình cầm nhờ bang-chieu.js (đo bằng do-chieu.js): tới được bao xa, bao lâu thì trúng, mất bao nhiêu máu, thủ có đỡ nổi không, nối tiếp được chiêu nào.
 * Chơi đúng luật như người: cùng thời gian hồi, cùng năng lượng, cùng tầm; đòn địch vừa ra thì phải qua CT.thay khung mới thấy.
 * Thử riêng từng bên: window.CAOTHU = [1, 0] bật cho bên trái, tắt cho bên phải. Không đặt thì chỉ bật trong chế độ đấu với máy. */
const CT = {
  thay: 7, tre: 5, // phản xạ: thấy đòn địch sau 7 khung, có lúc chậm thêm tới 5 khung
  sai: .05, // đôi khi không kịp thủ, như người
  xa: 40, // mỗi chiêu nối thêm trong chuỗi được cộng chừng này điểm: ưa xả chiêu hơn là đấm suông
  phat: 0, // đòn trượt mà thu chậm thì bị phạt chừng này máu
  nhay: .4, // tin chiêu trên không tới đâu: nhảy lên là hở
  doiLuot: .9, // tin thói quen lướt né của địch tới đâu
  doi: 1.5, // đòn địch đã bắn ra thì chen ngang vẫn dính đạn: trừ chừng này lần sát thương của nó
  cuaMo: -40, // như cua, nhưng khi địch đang rảnh tay
  vao: .75, // địch bắn từ xa: phần lớn là lướt xuyên đạn áp vào, đứng thủ mãi thì bị ghim
  nhanh: [8, 14], vua: .5, cham: .38, // đòn trúng sau mấy khung thì địch khó kịp đỡ; đòn vừa, đòn chậm tin trúng tới đâu
  biDo: 60, // đòn mở bị đỡ thì mất chừng này máu vì bị phạt
  cua: -40, // đáng chừng này máu mới mở đòn
  thuSom: 30, // thấy đòn còn chừng này khung nữa mới tới là thủ sẵn, không tranh vung đòn đổi
  kien: .9, canh: 150, // hai bên cùng rảnh tay: mỗi khung chừng này phần là chờ địch lộ đòn (nhịp chờ trung bình 10 khung), đứng cách chừng này px
  phan: .6, theDo: { apollo1: [['su', 5, 33]], rage2: [['goi', 2, 14, 1], ['wi', 1, 32]], nhiem2: [['wi', 8, 200]] }, // thế phản đòn: [chiêu, đỡ được từ khung nào, tới khung nào, 1: chỉ trị được đòn thường], thấy đòn tới thì dùng với chừng này xác suất
  vat: { tam: 80, d: 180, t: 10, thu: .9, dung: .42 }, // đòn vật (J+L): đứng trong chừng này px thì với tới, mất chừng này máu, mấy khung thì bắt, tin trúng tới đâu khi địch đang thủ và khi địch đứng không
  hut: 9, // đòn thường đánh hụt thì đứng hở thêm mấy khung (BOPHIM.J_HUT)
  nap: { khuong1: [['u', 'wu', 'su'], .5] }, // DKDZ: chỉ ba chiêu AI này nạp thanh biến hình
  giu: { thac1: 175 }, // người đánh xa: giữ khoảng cách này
  than: { thac3: ['wi'] } // chiêu tự thân (ấn): bật lúc địch nằm hoặc ở xa
};
const CT_XA = [40, 70, 100, 130, 160, 190, 220, 250, 300, 420, 540], CT_XAJ = [60, 120, 180, 240], CT_THUONG = /^(j\d|jr|sj|dn|wj|kj|dash|vat)$/, CT_TEN = { yank: 'u', swing: 'wu', shock: 'su', u2: 'u', u3: 'u', khien: 'su' };
const dungCaoThu = s => typeof caoThu === 'function' && window.BANGCHIEU && !!(window.CAOTHU ? window.CAOTHU[s.slot] : mode === 'cpu');

/* ---------- biết chiêu ---------- */
function ctUoc(S) { // chiêu chưa đo (mới thêm): đoán theo khung hình của nó
  if (!S || !S.k) return null; if (S.ctUoc) return S.ctUoc; let e = 0, t = 99, tam = 0;
  for (const [n, , ev] of S.k) { if (t === 99 && ev && (ev.hit || ev.fn)) { t = e + 1; tam = ev.hit ? ev.hit[1] : 200; } e += n; }
  return S.ctUoc = { a: CT_XA.map(x => x <= tam ? 9 : 0).join(''), d: tam ? 45 : 0, t: [t, t], l: t + 6, e, g: 15, j: '0000', f: [0, 0], v: 0, p: -99, tam };
}
const ctBang = s => (window.BANGCHIEU || {})[s.id + s.me().form] || { m: {}, c1: [], c2: [] };
const ctSo = (s, n) => ctBang(s).m[n] || ctUoc(s.sets()[n]);
const ctPhan = (q, d) => { const i = CT_XA.findIndex(x => d <= x + 5); return (i < 0 ? q.a.slice(-1) : q.a[i]) / 9; }; // phần sát thương ở khoảng cách d
const ctT = (q, d) => q.t[0] + (q.t[1] - q.t[0]) * Math.max(0, (d - 40) / 210); // mấy khung thì trúng
const ctCon = (v, S) => { const q = S[v.an]; if (!q || !q.k) return 0; let t = Math.max(0, v.ft); for (let i = v.i + 1; i < q.k.length; i++) t += q.k[i][0]; if (v.khung > 0) t += v.khung; else if (!v.landed && v.hutId !== v.goId && /^(j\d|jr|sj|dn|wj)$/.test(v.an)) t += CT.hut; return t; }; // đòn đang ra còn mấy khung, kể cả phần khựng vì bị đỡ hoặc vì đánh hụt
const ctChuoi = B => B.tach || (B.tach = [B.c1, B.c2].map(C => C.map(([c, d, v]) => ({ q: c.split(' '), d, v }))));

function ctSan(s, n, noi) { // bấm n lúc này có ra không
  const m = s.me(), S = s.sets(), c = s.ai.ct; if (!S[n] || c.hong[n] > beat) return false;
  if (s.id === 'apollo' && (m.away && !/^(j\d|dash)$/.test(n) || n === 'sj' && m.form === 1 && !noi && ['u', 'wu', 'su'].some(k => !((m.hoi || {})[k] > 25)))) return false; // cầu, giáo chưa về tay thì không ra chiêu được: chỉ thả cầu lúc các chiêu khác còn hồi
  if (CT_THUONG.test(n) && n !== S.phu) return n !== 'dash' || !(m.cd > 0);
  if (m.khoaT > 0 || !noi && (m.inSk || m.skCd > 0) || m.hoi && m.hoi[n] > 0) return false;
  const v = (ctSo(s, n) || {}).v || 0; return m.en >= v;
}
function ctBam(s, n) { // bấm n; đúng nếu đòn thật sự ra
  const m = s.me(), g = m.goId;
  if (n === 'ku' || n === 'ki') { s.ai.ct.troi = n; s.jump(); return m.goId !== g; }
  if (n === 'wj') { s.key.W = 1; s.act('j'); s.key.W = 0; } else s.act(/^j\d$/.test(n) ? 'j' : n);
  return m.goId !== g || s.cut() || s.ult();
}

/* chiêu phá thủ chỉ xuyên người đã giữ thủ quá 1 giây (thuLi trong arena.js); cột g trong bảng đo lúc vừa giơ thủ */
const CT_PHATHU = { khoax1: ['sj', 'ku'], khoax2: ['sj'], nguyen1: ['sj', 'i', 'wi'], nguyen2: ['sj', 'su', 'i', 'wi'] };
const ctG = (s, n, q, v) => thuLi(v) && (CT_PHATHU[s.id + s.me().form] || []).includes(n) ? 100 : q.g; // chiêu n của s xuyên được bao nhiêu phần trăm qua thế thủ của v

/* ---------- nhìn trận ---------- */
function ctNhin(s, F, m, o, d) {
  const c = s.ai.ct = s.ai.ct || { chuoi: [], hong: {}, ot: 0, od: d, tre: 0, troi: '', bi: 0, land: 0, oid: o.goId, mid: m.goId };
  s.luot = s.luot || [0, 0]; // [số lần mình ra chiêu lúc địch còn lướt được, số lần bị lướt né]
  if (c.oid !== o.goId) { if (o.an === 'dash' && c.rinh) { s.luot[1]++; c.rinh = 0; } c.oid = o.goId; c.ot = 0; c.od = d; c.tre = Math.random() * CT.tre | 0; c.lo = Math.random() < CT.sai; } else c.ot++;
  c.gio = (c.gio || 0) + 1;
  /* mọi thứ địch làm đều phải qua chừng ấy khung mới thấy: đang ra đòn, hụt đòn, ngồi thủ */
  const cham = s.thay ?? CT.thay; c.gu = o.an === 'guard' ? (c.gu || 0) + 1 : 0; c.thayThu = c.gu >= cham; c.thayDanh = BUSY_FOE(o) && c.ot >= cham;
  const dinh = ['hit', 'launch', 'stun'].includes(o.an) || o.stun3 > 0;
  if (c.mid !== m.goId) { c.mid = m.goId; c.land = 0; c.chon = null; const n = CT_TEN[m.an] || m.an; if (c.het) { c.chuoi = []; c.het = 0; }
    if (n !== 'jump') { c.chuoi.push(n); if (!['dash', 'tf'].includes(n)) ctNho(s, c, n, o.hp); c.rinh = !CT_THUONG.test(n) && !dinh && !(o.cd > 0) && F.FREE.includes(o.an) ? 1 : 0; if (c.rinh) { s.luot[0]++; if (s.luot[0] > 14) { s.luot[0] *= .6; s.luot[1] *= .6; } } } }
  if (m.landed) c.rinh = 0;
  else if (s.FREE.includes(m.an) && !dinh) c.het = 1;
  if (m.landed) c.land++;
  c.dinh = dinh; if (c.thu && (c.thu.hp - o.hp > 4)) { s.kn[c.thu.n][1]++; c.thu = null; }
}
function ctNho(s, c, n, hp) { s.kn = s.kn || {}; const k = s.kn[n] = s.kn[n] || [0, 0]; if (!/^j[2-9]$/.test(n)) k[0]++; if (k[0] > 12) { k[0] *= .6; k[1] *= .6; } c.thu = { n, hp }; } // nhớ chiêu nào người này hay né được, để bớt dùng
const ctNe = s => { const [n, k] = s.luot || [0, 0]; return (k + .3) / (n + 3); }; // người này hay lướt né tới mức nào
const ctTin = (s, n) => { const k = (s.kn || {})[n]; return k ? (k[1] + 2.4) / (k[0] + 3) : .8; };

function ctNguy(s, F, m, o, d) { // đòn địch đang bay tới: con: mấy khung nữa trúng mình, het: mấy khung nữa hết nguy, thu: thủ đỡ được
  const c = s.ai.ct, an = o.an; const cham = c.cham && c.cham.den > c.gio ? { ...c.cham, con: c.cham.tu - c.gio, het: c.cham.den - c.gio } : null; // đạn, bẫy còn bay dù người ra đòn đã xong hoặc đã bị cắt
  if (['dash', 'tf', 'cap'].includes(an) || !BUSY_FOE(o)) return cham && F.fx().length ? cham : null;
  if (c.lo || c.ot < (s.thay ?? CT.thay) + c.tre) return cham;
  if (an === 'vat') return d < 105 && o.i < 1 ? { con: CT.vat.t - c.ot, het: CT.vat.t + 2 - c.ot, thu: false, vat: 1, q: { d: CT.vat.d } } : cham; // đang bị vật: thủ vô ích, phải lướt, nhảy hoặc đánh chặn
  const q = /^j\d$/.test(an) ? ctUoc(F.sets()[an]) : ctSo(F, an); if (!q || !q.d) return cham;
  if (!(q.tam ? d < q.tam + 25 : ctPhan(q, Math.min(d, c.od)) > 0)) return null;
  const con = ctT(q, d) - c.ot, het = q.l + Math.max(0, q.t[1] - q.t[0], ctT(q, d) - q.t[0]) + 6 - c.ot; if (het <= 0) return cham;
  const n = { con, het, thu: ctG(F, an, q, m) <= 45, bay: !+q.j[Math.min(3, d / 60 | 0)], q }; if (q.l > q.e - 8 || q.t[0] > 24) c.cham = { ...n, tu: c.gio + con, den: c.gio + het }; return n;
}

/* ---------- chọn đòn ---------- */
function ctNL(s) { // một điểm năng lượng đáng bao nhiêu máu: đang để dành biến hình thì quý, đầy ba vạch thì rẻ
  const m = s.me(), c = s.ai.ct; if (c.danh) return m.hp < 200 && m.en < 230 ? .7 : 9;
  if (s.id === 'khuong' && m.form === 1) return m.en >= 200 ? .3 : .6; // lên dạng 2 chỉ tốn một vạch, nên dư là xài: Reset Limit (S+I) là chiêu nặng nhất của dạng 1
  return m.en >= 285 ? .2 : .6;
}
function ctSau(s, F, n, da = [n]) { // chuỗi tốt nhất đi tiếp từ những đòn đã ra: [lãi, đòn kế]
  const m = s.me(), w = ctNL(s), B = ctBang(s), C = ctChuoi(B)[F.me().form >= 2 ? 1 : 0]; let hay = 0, ke = null;
  for (const { q, d, v } of C) { if (q.length <= da.length || !da.every((t, i) => t === q[i])) continue;
    const con = q.slice(da.length); let gia = 0; if (!con.every(t => { gia += (ctSo(s, t) || {}).v || 0; return /^j\d$/.test(t) || ctSan(s, t, true); }) || gia > m.en + 20) continue;
    const x = d - gia * w + CT.xa * con.filter(t => !CT_THUONG.test(t)).length + (F.me().hp <= d ? 400 : 0); if (x > hay) { hay = x; ke = con[0]; } }
  return [hay, ke];
}
function ctMo(s, F, d, cho) { // mở đòn: đáng giá nhất lúc này. cho: địch còn bất tử mấy khung, đòn phải trúng sau mốc đó
  const m = s.me(), o = F.me(), c = s.ai.ct, B = ctBang(s), w = ctNL(s), S = s.sets(), bay = o.alt > 30 && !c.dinh, thu = c.thayThu, ban = c.thayDanh, nap = CT.nap[s.id + m.form] && m.ctx < 100 ? CT.nap[s.id + m.form] : null, con = ban || o.an === 'hit' ? ctCon(o, F.sets()) + (o.stun3 || 0) : 0; let hay = 0, ten = null;
  for (const n in B.m) {
    if (n === 'kj' || n === 'vi' || !ctSan(s, n)) continue; const q = B.m[n]; if (!q.d) continue;
    const t = ctT(q, d), f = bay ? q.j[Math.min(3, Math.max(0, Math.round((d - 60) / 60)))] / 9 : ctPhan(q, d); if (!f || t < cho) continue;
    let p, x = q.d * f; if (n !== 'si' && f > .5) x = Math.max(x, x + .8 * (ctSau(s, F, n)[0] - x));
    if (nap && nap[0].includes(n)) x += q.d * f * nap[1]; if (nap && q.v && m.ctx > 55 && m.en - q.v < 100) x -= 80; // chiêu nạp thanh biến hình thì quý hơn, gần đầy thì chừa lại một vạch
    if (thu) { x = q.d * f * ctG(s, n, q, o) / 100; p = 1; } else if (c.dinh) p = t <= con + 1 ? 1 : .25; else if (ban) p = t <= con ? 1 : .5; else p = t <= CT.nhanh[0] ? .85 : t <= CT.nhanh[1] ? .7 : t <= 24 ? CT.vua : CT.cham;
    const mo = !c.dinh && !ban && !thu && !(cho > 0); // địch đang rảnh tay: đánh vào là có thể bị đỡ rồi bị phạt
    if (!c.dinh && !ban && !thu && !(o.cd > t) && !CT_THUONG.test(n)) p *= 1 - CT.doiLuot * ctNe(s); // hay lướt né thì đợi lướt xong hẵng ra chiêu to
    if (cho > 0) p = Math.max(p, .7); if (n !== 'si') p *= ctTin(s, n); if (o.hp <= x) x += 300; if (!CT_THUONG.test(n)) x += CT.xa;
    if (mo) x -= (1 - p) * CT.biDo * (q.g < 40 ? 1 : 0);
    if (n === 'ku' || n === 'ki') p *= CT.nhay; x = x * p - q.v * w - (1 - p) * Math.max(0, q.e - t) * (d < 170 ? .8 : .35) - (1 - p) * CT.phat * Math.max(0, Math.min(1, (q.e - t - (CT_THUONG.test(n) ? 18 : 6)) / 24)) * (d < 240 ? 1 : .5); x *= .82 + .36 * Math.random(); // không ra đòn y hệt nhau mỗi lần
    if (x > hay) { hay = x; ten = n; }
  }
  if (d <= CT.vat.tam && !(cho > 0) && !c.dinh && !ban && !(o.alt > 4) && (thu || o.an !== 'guard' && !['down', 'dash', 'jump'].includes(o.an)) && ctSan(s, 'vat')) { // vật: trả lời cho người ngồi thủ
    const p = (thu ? CT.vat.thu : CT.vat.dung) * ctTin(s, 'vat'), x = (CT.vat.d * p + (o.hp <= CT.vat.d ? 300 : 0) - (1 - p) * 30) * (.82 + .36 * Math.random()); if (x > hay) { hay = x; ten = 'vat'; }
  }
  return [hay, ten];
}
function ctTiep(s, F, d) { // đang ra đòn: nối gì tiếp theo
  const m = s.me(), o = F.me(), c = s.ai.ct, S = s.sets(), j = /^j(\d)$/.exec(m.an), kej = j && S['j' + (+j[1] + 1)] ? 'j' + (+j[1] + 1) : null;
  if (!m.landed) return false; const loai = c.dinh ? 1 : o.an === 'guard' ? 2 : batKha(F) ? 3 : 0;
  if (!c.chon || c.chon.loai !== loai) { let n = null;
    if (loai === 2) { let hay = 14; for (const t in ctBang(s).m) { if (['kj', 'ku', 'ki', 'vi', m.an].includes(t) || !ctSan(s, t, true)) continue; const q = ctSo(s, t), g = ctG(s, t, q, o), x = q.d * g / 100 * ctPhan(q, d) - q.v * ctNL(s); if (g >= 40 && x > hay) { hay = x; n = t; } } n = n || (Math.random() < .7 ? kej : null); }
    else if (loai !== 3) { n = ctSau(s, F, null, c.chuoi)[1];
      if (!n) { const cuoi = c.chuoi[c.chuoi.length - 1]; let hay = 0; for (const C of ctChuoi(ctBang(s))) for (const { q } of C) { const i = q.indexOf(cuoi), t = q[i + 1]; if (i < 0 || !t || c.chuoi.includes(t) || !/^j\d$/.test(t) && !ctSan(s, t, true)) continue; const r = ctSo(s, t) || { d: 30, v: 0 }, x = r.d - r.v * ctNL(s); if (x > hay) { hay = x; n = t; } } }
      n = n || kej; }
    c.chon = { loai, n, kej }; }
  if (!c.chon.n) return false; if (ctBam(s, c.chon.n)) return true;
  if (c.land > 9 && kej && c.chon.n !== kej && !/^j/.test(c.chon.n)) s.act('j'); // chiêu định nối chưa ra được: giữ nhịp bằng đòn thường
  return true;
}

/* ---------- não ---------- */
function caoThu(s) {
  const r = ctNghi(s), m = s.me(); if (m.nguocT > 0) r.dx = -r.dx; return r; // đang chói mắt, phím trái phải bị ngược: bấm ngược lại
}
function ctNghi(s) {
  const F = SIDES[1 - s.slot], m = s.me(), o = F.me(), d = Math.abs(o.x - m.x), dir = o.x > m.x ? 1 : -1, S = s.sets(), yen = { dx: 0, guard: false };
  ctNhin(s, F, m, o, d); const c = s.ai.ct, rnd = Math.random, cuoi = m.form >= (s.id === 'thac' ? 3 : 2);
  const luot = h => { s.key.A = h < 0 ? 1 : 0; s.key.D = h > 0 ? 1 : 0; s.act('dash'); };

  /* biến hình ngay khi đủ. KhoaX đổi nửa máu lấy dạng 2: máu cạn thì thôi */
  const keep = s.id === 'khoax' && m.form === 1 && m.en >= 300 && m.hp < 420 && o.hp > m.hp * .8;
  c.danh = !cuoi && !keep && s.id !== 'apollo' && s.id !== 'aa' && !(s.id === 'khuong' && m.en >= 200);
  const vi = m.form === 1 && m.en >= 300 && S.vi ? ctSo(s, 'vi') : null;
  if (vi && (keep || !s.route() && !c.danh || o.hp <= vi.d * .9) && d < 250 && s.FREE.includes(m.an) && !(m.alt > 0) && !batKha(F) && ctSan(s, 'vi')) { s.act('vi'); if (s.cut() || s.ult() || m.an === 'vi') return yen; }
  if (s.route() && !keep) s.act('tf'); else if (s.id === 'thac' && m.form === 2 && m.en >= 300) s.act('cap');
  if (s.cut() || s.ult()) return yen;

  /* đang bị đánh: thoát combo sớm, khi còn đáng */
  if (HURTING.includes(m.an) || m.stun3 > 0) {
    if (!c.bi++) c.doi = 5 + rnd() * 9 | 0; if (c.bi < c.doi) return yen;
    if (phaDuoc(s)) { breakCombo(s); return yen; }
    if (inCombo(s) && F.combo >= 2 && m.an !== 'down' && m.en >= BREAK.cost && (cuoi ? m.en >= 200 || m.hp < 600 : m.hp < 380 || s.id === 'apollo')) { if (s.id === 'tuan' && m.form === 2) s.act('su'); else breakCombo(s); }
    return yen;
  }
  c.bi = 0;

  const nguy = ctNguy(s, F, m, o, d), bk = batKha(F), W = SUPS[s.slot], Q = SUPS[1 - s.slot];
  if (W && !W.cd && d < 420 && o.hp > 0 && !supMiss(o) && o.an !== 'down' && (c.dinh || BUSY_FOE(o) && ctCon(o, F.sets()) > 26 || rnd() < .01)) callSup(s.slot);

  if (m.bkx) { if (m.bkx.n > 3 && s.FREE.includes(m.an)) s.act('j'); return { dx: d > 80 ? dir : 0, guard: false }; } // Nhiệm đang Bất Khả Xúc: đi thẳng vào cho địch đánh hụt rồi nổ

  /* trên không */
  if (!(m.alt > 0) && m.an !== 'jump') c.troi = c.nhay2 = '';
  if (m.alt > 0 && m.an === 'jump') {
    const dy = o.alt - m.alt; if (c.troi) { if (m.alt > 46) { const n = c.troi; c.troi = ''; s.act(n); } return yen; }
    if (!bk && d < 115 && dy < 40 && dy > -115 && (m.vy < 3 || c.dinh)) s.act('j'); else if (!bk && m.alt > 46 && d < 235 && dy < 60 && ctSan(s, 'ku')) s.act('ku');
    if (c.nhay2 && m.vy < 1) { c.nhay2 = ''; if (dy > -30 || d > 200) s.jump(); }
    return { dx: c.ne ? -dir : d > 60 ? dir : 0, guard: false };
  }
  c.ne = 0;

  /* đang ra đòn */
  if (!s.FREE.includes(m.an)) {
    if (ctTiep(s, F, d)) return yen;
    return { dx: 0, guard: true }; // hết đòn để nối: giữ thủ để thu đòn thường nhanh hơn
  }
  const lui = m.x <= WALL + 14 || m.x >= 786 - WALL;

  /* thủ, né, đáp trả */
  if (nguy && !c.dinh) {
    const { con, het } = nguy; let hay = 0, ten = null;
    if (!bk) for (const n in ctBang(s).m) { // chen ngang: đòn mình tới trước, hoặc giáp dạng 2 đổi đòn có lời
      if (['kj', 'vi', 'ku', 'ki'].includes(n) || !ctSan(s, n)) continue; const q = ctSo(s, n), gan = d < 110 && /^j\d$/.test(o.an); let x = 0;
      if (q.d && ctPhan(q, d) > .5 && ctT(q, d) + 1 < con && (o.form < 2 || q.f[1] > -20 && q.t[0] === q.l)) x = q.d - (nguy.q.b ? CT.doi * nguy.q.d : 0); else if (gan && !q.d && q.p > 10) x = 60;
      x -= q.v * ctNL(s); if (x > hay) { hay = x; ten = n; } }
    const D = (CT.theDo[s.id + m.form] || []).find(q => con >= q[1] && con < q[2] && !(q[3] && !/^(j\d|jr|sj|dn|wj|vat)$/.test(o.an)) && ctSan(s, q[0])); if (D && d < 200 && hay < 90 && !(m.cdX > 0) && c.phan !== o.goId) { c.phan = o.goId; if (rnd() < CT.phan) ten = D[0]; }
    if (ten && ctBam(s, ten)) return yen;
    if (s.hooks && s.hooks.pha && phaDuoc(s) && con < 10 && !nguy.thu && breakCombo(s)) return yen; // A À: phá luôn chiêu đang ra
    if (d > 145 && con < 8 && con > -3 && het - con < (S.dash && S.dash.k ? S.dash.k.reduce((a, k) => a + k[0], 0) : 0) + 4 && ctSan(s, 'dash') && c.vao !== o.goId) { if (rnd() < CT.vao) { luot(dir); return yen; } c.vao = o.goId; } // lướt thì bất tử: xuyên qua đạn mà áp vào
    if (!nguy.thu && con < 9 && con > -4 && ctSan(s, 'dash')) { luot(d < 150 ? dir : -dir); return yen; } // thủ không đỡ nổi: lướt xuyên qua
    if (!nguy.thu && nguy.bay && con > 9 && con < 26) { s.jump(); c.ne = d > 140; return yen; }
    if (nguy.vat) { if (con < 8 && ctSan(s, 'dash')) luot(rnd() < .5 ? dir : -dir); else s.jump(); return yen; }
    /* vừa đỡ xong nhát cuối: địch đang khựng, phản đòn nào tới trước khi họ thu xong thì đánh */
    if (m.doBoi && m.doBoi.a === F && beat - m.doBoi.b < 40 && (/^j/.test(o.an) || c.ot >= nguy.q.l - 1)) { const [, n] = ctMo(s, F, d, 0), q = n && ctSo(s, n); if (q && ctT(q, d) <= ctCon(o, F.sets()) + 1 && ctBam(s, n)) return yen; }
    if (con < (nguy.thu ? CT.thuSom : 16)) return { dx: 0, guard: true };
  }
  if (Q && (Q.st === 'go' && Math.abs(Q.me().x - m.x) < 190 || Q.st === 'act' && Q.n < 16) && rnd() < .3) { if (rnd() < .6) luot(dir); else s.jump(); return yen; } // hỗ trợ của địch lao tới

  /* địa hình */
  if (o.alt > 45 && d < 260 && !c.dinh && (o.san || 0) > (m.san || 0) && rnd() < .2) { c.nhay2 = o.alt > 90 ? 1 : ''; s.jump(); return { dx: d > 30 ? dir : 0, guard: false }; }
  if (m.san && o.alt < -45 && d < 170) return { dx: c.xuong || (c.xuong = dir), guard: false }; c.xuong = 0;

  /* việc cho bản thân lúc địch nằm hoặc ở xa */
  if (o.an === 'down' || d > 270) {
    if (s.id === 'khoax' && m.form === 2 && m.hp < 860 && ctSan(s, 'wi') && ctBam(s, 'wi')) return yen;
    for (const n of CT.than[s.id + m.form] || []) if (ctSan(s, n) && ctBam(s, n)) return yen;
  }

  /* đánh. Địch nằm hay còn bất tử: canh đòn trúng đúng lúc vừa hết */
  const giu = CT.giu[s.id + m.form] || 0, cho = o.an === 'down' ? ctCon(o, F.sets()) + DAY : o.an === 'dash' ? ctCon(o, F.sets()) : Math.max(0, o.brk || 0), kin = s.id !== 'x' && (o.bkx || F.id === 'long' && o.phase > 0 || (o.pose.al ?? 1) < .05 && !HURTING.includes(o.an));
  if (kin) return { dx: d < 200 && !lui ? -dir : 0, guard: d < 160 };
  const qo = BUSY_FOE(o) && !/^j\d$/.test(o.an) && ctBang(F).m[o.an], rinh = c.thayDanh && qo && !qo.d && qo.p > 10 && ctCon(o, F.sets()) > 4; // địch đang chờ mình đánh vào để phản đòn
  const ranh = !c.dinh && !c.thayDanh && !c.thayThu && !(cho > 0) && d < 260; if (ranh && CT.kien && rnd() < CT.kien) return { dx: d > (giu || CT.canh) ? dir : 0, guard: false }; // hai bên cùng rảnh tay: chờ địch lộ đòn, không tranh đánh trước
  if (!rinh) { const [x, n] = ctMo(s, F, d, cho); if (n && x > (c.dinh || c.thayDanh || c.thayThu ? CT.cua : CT.cuaMo)) { if (ctBam(s, n)) { if (n === 'sj' && s.id === 'apollo' && m.form === 1 && d < 130) m.vong = rnd() < .6 ? 1 : 0; return yen; } c.hong[n] = beat + 24; } } else if (d < 150) return { dx: 0, guard: true };
  if (o.an === 'dash' && d < 140) return { dx: 0, guard: true };

  if (c.thayThu && d < 160 && S.vat && !giu) return { dx: d > CT.vat.tam - 12 ? dir : 0, guard: false }; // địch ngồi thủ: bước hẳn vào tầm vật
  /* đi: áp vào tầm đòn thường, xa thì lướt vào */
  const j = ctSo(s, 'j1'), jr = giu || Math.max(70, ...CT_XA.filter((x, i) => j && +j.a[i] >= 8 && x < 170)) - 12;
  if (giu) { if (d < giu - 45 && !lui) return { dx: -dir, guard: false }; return { dx: d > giu + 40 ? dir : 0, guard: false }; }
  if (d > 185 && !cho && !nguy && ctSan(s, 'dash') && rnd() < .08) { luot(dir); return yen; }
  return { dx: d > (o.an === 'down' ? 84 : jr) ? dir : 0, guard: false };
}
