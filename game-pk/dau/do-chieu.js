/* Đo mọi chiêu của mọi nhân vật cho máy cao thủ (cao-thu.js đọc kết quả trong bang-chieu.js).
 * Sửa hay thêm chiêu xong thì đo lại: mở sân đấu, dán vào console: await import('./do-chieu.js')
 * Mỗi nhân vật chừng 20 giây, xong tự chép nội dung mới của bang-chieu.js vào window.BANG_MOI. Chỉ đo vài người: đặt window.CHI = ['nhiem'] trước, người khác giữ số cũ. Chỉ đo chiêu, giữ combo cũ: window.GIU_COMBO = 1. Đo xong tải lại trang.
 * Mỗi chiêu: a sát thương ở từng khoảng cách XAS (0-9, 9 là đủ; j1 tính cả chuỗi J, nhưng chỉ ở chỗ nhát đầu với tới), d sát thương trên thanh 1000 máu, t khung trúng lúc sát và lúc cách 250, l khung trúng cuối, e chiêu dài bao nhiêu khung,
 *   g phần sát thương còn lại khi địch thủ (%), j như a khi địch đang nhảy (4 khoảng XAJ), f [f1, f2] còn bao nhiêu khung ưu thế sau đòn khi địch ở dạng 1 và dạng 2 (có giáp), v năng lượng tốn, p lãi khi dùng để đáp trả một chuỗi J, b: 1 là đòn đã ra vẫn bay tới dù người đánh bị cắt ngang (đạn, bẫy)
 * combo: [chuỗi phím, sát thương, năng lượng]: chuỗi địch không kịp hồi giữa chừng. c1: địch dạng 1, c2: địch dạng 2 */
const XAS = [40, 70, 100, 130, 160, 190, 220, 250, 300, 420, 540], XAJ = [60, 120, 180, 240], DAU = ['hit', 'launch', 'down', 'stun', 'lose'], veKhung = requestAnimationFrame, rnd0 = Math.random, nghi = () => new Promise(r => setTimeout(r));
window.requestAnimationFrame = () => 1;
const dem = s => { let q = s; Math.random = () => ((q = (q * 16807 + 11) % 2147483647) / 2147483647); };
function bay(dang, xa, o) { // dựng thế: hai người cách nhau xa px. spawn() luôn đưa về dạng 1 nên phải đặt dạng sau đó
  dem(7); for (const k in held) held[k] = 0; spawn(); introT = INTRO_LEN; const [a, b] = SIDES;
  const m = a.me(), v = b.me(); m.form = dang; v.form = o.dich || 1; m.play('idle'); v.play('idle'); m.en = 300; v.en = 0; m.x = 240; v.x = 240 + xa; m.face = 1; v.face = -1;
  if (o.nhay) { v.play('jump'); v.alt = 70; v.vy = 7; } if (o.thu) { held.ArrowDown = 1; for (let i = 0; i < 3; i++) tick(); }
  return [a, b, m, v];
}
function chay(dang, chuoi, xa, o = {}) { // bấm lần lượt cả chuỗi, đòn trước trúng mới bấm đòn sau
  const [a, b, m, v] = bay(dang, xa, o), ranh = () => a.FREE.includes(m.an) && !(m.alt > 0), R = { d: 0, lien: 0, t: -1, l: 0, e: -1, hoi: -1, ho: 0, v: 0, xong: 0, mat: 0 };
  let k = 0, t = 0, hp = v.hp, trong = false, cuoi = 0, khung = o.dich !== 2; const mau0 = m.hp;
  const ra = () => { k++; cuoi = t; };
  const bam = () => {
    const n = chuoi[k], g = m.goId || 0, en = m.en;
    if (/^j\d$/.test(n)) { if (n === 'j1' ? ranh() || o.noiJ : 1) a.act('j'); if (m.an === n) ra(); return; }
    if (n[0] === 'k' && n !== 'khien') { if (!(m.alt > 0)) { if (ranh()) a.jump(); return; } if (m.alt < (n === 'kj' ? 30 : 50)) return; }
    if (n === 'wj') { a.key.W = 1; a.act('j'); a.key.W = 0; if (m.an === 'wj') ra(); return; }
    a.act(n === 'kj' ? 'j' : n); if ((m.goId || 0) !== g) { ra(); R.v += Math.max(0, en - m.en); }
  };
  for (let q = 0; q < 1500 && t < 330; q++) {
    const dung = stopT > 0 || SIDES.some(s => s.cut() || s.ult());
    if (!dung) { if (o.danh && t < 50) cua(b, () => b.act('j')); if (k < chuoi.length && (t > 2 || !o.danh) && (!k || m.landed || ranh() || /^j[2-9]$/.test(chuoi[k]))) cua(a, bam); held.KeyD = k > 0 && k < chuoi.length && ranh() && Math.abs(v.x - m.x) > 85 ? 1 : 0; }
    tick(); if (!dung) t++; if (o.cat && t === o.cat) m.play('hit'); // thử cắt ngang người đánh
    if (v.hp < hp - .01) { if (R.t < 0) R.t = t; if (trong) R.ho++; trong = false; R.d += hp - v.hp; R.l = t; hp = v.hp; if (!R.ho) { R.lien = R.d; R.du = k >= chuoi.length; } }
    if (R.t >= 0 && !dung) { if (!DAU.includes(v.an) && !(v.stun3 > 0)) { if (R.hoi < 0) R.hoi = t; trong = khung; /* địch có giáp: đòn nhẹ mở màn không làm khựng, chỉ tính hở từ lúc đã khựng */ } else { khung = true; if (!trong) R.hoi = -1; } }
    if (k >= chuoi.length && ranh() && R.e < 0 && !dung) R.e = t;
    if (over) break; if (R.e >= 0 && (R.t < 0 ? t > R.e + 45 : b.FREE.includes(v.an) && !(v.brk > 0))) break; if (k < chuoi.length && t > 110 + cuoi) break;
  }
  R.xong = k >= chuoi.length; R.mat = mau0 - m.hp; held.KeyD = held.ArrowDown = 0; return R;
}
const phim = (S, f) => ['j1', 'sj', 'dn', 'wj', 'u', 'wu', S.phu || 'su', 'i', 'wi', 'ku', 'ki', 'goi', 'dash'].filter((n, i, L) => S[n] && L.indexOf(n) === i && !(n === 'sj' && S.dn && S.phu !== 'sj'));
const RONG = window.RONG || 8; // mỗi bước dò giữ mấy chuỗi
function doCombo(dang, dich, dau) { // từ mỗi đòn mở đầu thử nối mọi đòn, mỗi bước giữ vài chuỗi hay nhất
  const ra = [], O = { dich };
  for (const mo of dau) { let giu = [[mo]];
    for (let sau = 0; sau < 7 && giu.length; sau++) { const co = [];
      for (const nen of giu) for (const c of sau ? dau.concat('tiep').map(t => { const j = /^j(\d)$/.exec(nen[nen.length - 1]); return t === 'tiep' ? j && [...nen, 'j' + (+j[1] + 1)] : nen.includes(t) || t === 'j1' && j ? null : [...nen, t]; }).filter(Boolean) : [nen]) {
        const r = chay(dang, c, 80, O); if (r.xong && (sau ? r.du && r.lien > nen.d + 3 : r.d > 0)) co.push(Object.assign(c, { d: r.lien, v: r.v })); }
      co.sort((x, y) => y.d - x.d); giu = co.slice(0, RONG); for (const c of co.filter(c => !c.v && !giu.includes(c)).slice(0, RONG / 2)) giu.push(c); // giữ ít quá thì sát thương xê dịch chút là rớt mất chuỗi hay, máy đánh lúc giỏi lúc dở
      if (sau) for (const c of giu) ra.push([c.join(' '), Math.round(c.d), Math.round(c.v)]); } }
  ra.sort((x, y) => y[1] - x[1]); const G = [], dem1 = {}; // giữ gọn: mỗi đòn mở đầu, mỗi mức năng lượng vài chuỗi
  for (const c of ra) { const k = c[0].split(' ')[0] + c[2]; if ((dem1[k] = (dem1[k] || 0) + 1) <= RONG) G.push(c); } return G;
}
const so = (L, d) => L.map(x => Math.min(9, Math.round(9 * x / d))).join('');
const cu = window.BANGCHIEU || {}; export const bang = { ...cu };
for (const id of window.CHI || Object.keys(CHARS)) {
  p1 = id; p2 = id === 'khoi' ? 'khoa' : 'khoi'; sps = [null, null]; await start(); ready = false; mode = '2p'; const t0 = Date.now();
  for (const dang of id === 'thac' ? [1, 2, 3] : [1, 2]) {
    SIDES[0].me().form = dang; const S = SIDES[0].me().set(), dau = phim(S, dang), D = bang[id + dang] = { m: {} };
    const L = [...dau.filter(n => n !== 'dash'), 'si', 'vi', 'kj'].filter((n, i, A) => S[n] && A.indexOf(n) === i && !(n === 'si' && dang === 1) && !(n === 'vi' && dang > 1));
    for (const n of L) {
      const c = n === 'j1' ? ['j1', 'j2', 'j3', 'j4', 'j5'].filter(q => S[q]) : [n], K = n === 'j1' ? ['j1'] : c, X = XAS.map(x => { const r = chay(dang, c, x); if (n !== 'j1') return r; const m = chay(dang, K, x); return m.t < 0 ? { ...r, d: 0, t: -1 } : { ...r, t: m.t }; }), d = Math.max(...X.map(r => r.d)), hit = X.filter(r => r.t >= 0), r2 = chay(dang, c, 70, { dich: 2 }), dap = chay(dang, K, 70, { danh: 1 });
      const G = chay(dang, c, 80, { thu: 1 }), J = XAJ.map(x => chay(dang, K, x, { nhay: 1 }).d), h = hit[0] || X[1], xh = XAS[Math.max(X.indexOf(h), X.findIndex((r, i) => XAS[i] >= 130 && r.t >= 0))], th = X[XAS.indexOf(xh)].t, cat = th > 4 ? chay(dang, K, xh, { cat: th - 2 }).d : 0;
      D.m[n] = { a: d ? so(X.map(r => r.d), d) : '0'.repeat(XAS.length), d: Math.round(d), t: hit.length ? [h.t, (X.slice(0, XAS.indexOf(250) + 1).filter(r => r.t >= 0).pop() || h).t] : [99, 99], l: h.l, e: h.e, g: d ? Math.round(100 * G.d / d) : 0, j: d ? so(J, d) : '0000', f: [h.hoi - h.e, r2.t < 0 ? -99 : r2.hoi - r2.e], v: Math.round(h.v), p: Math.round(dap.d - dap.mat), b: d && cat > d * .1 ? 1 : 0 };
      await nghi();
    }
    if (window.GIU_COMBO && cu[id + dang]) { D.c1 = cu[id + dang].c1; D.c2 = cu[id + dang].c2; continue; }
    D.c1 = doCombo(dang, 1, dau); await nghi(); D.c2 = doCombo(dang, 2, dau); await nghi();
  }
  console.log(id, ((Date.now() - t0) / 1e3).toFixed(0) + ' giây');
}
Math.random = rnd0; window.requestAnimationFrame = veKhung;
window.BANG_MOI = '/* Số đo chiêu của mọi nhân vật cho máy cao thủ. Máy viết, đừng sửa tay: đo lại bằng do-chieu.js (giải thích các cột ở đó). */\nwindow.BANGCHIEU = {\n' + Object.entries(bang).map(([k, D]) => `${k}: { m: {\n${Object.entries(D.m).map(([n, q]) => `  ${n}: ${JSON.stringify(q)}`).join(',\n')} },\n c1: ${JSON.stringify(D.c1)},\n c2: ${JSON.stringify(D.c2)} }`).join(',\n') + '\n};\n';
