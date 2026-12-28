/* Bài đo cân bằng: cho máy đấu máy thật nhanh, không vẽ, rồi đếm. Không nạp trong game.
 * Mở sân đấu (/dau/) rồi dán vào console:  await import('./do-can-bang.js');  console.table(await DO.bang({ may: 'cao', tran: 4 }))  Đo xong tải lại trang.
 *   DO.dau(a, b, { may, tran, thay })   đấu một cặp, đổi bên giữa chừng, trả về từng trận. w: 1 là a thắng; truoc: 1 là a lên dạng 2 trước, 0 là b, null là không ai
 *   DO.bang({ may, tran })              đủ 78 cặp, tỉ lệ thắng từng người
 *   DO.thoat({ a, b, xa })              trúng cú J đầu rồi giữ thủ (tính như bấm trễ, không ra parry) thì có thoát được không, và thế xấu nhất bị khoá bao nhiêu khung, mất bao nhiêu máu: mọi người đánh, mọi dạng, mọi người đỡ
 * may: 'cao' máy cao thủ, 'cu' máy cũ, 'hoc' bot tự học, hoặc hai kiểu chơi khác nhau [của a, của b]:
 *   'jj' chỉ bấm J, 'uu' chỉ spam chiêu U, 'thu' chỉ ngồi thủ, 'li' giữ S lì chờ địch đánh xong rồi phản, 'do' cũng đỡ rồi phản nhưng biết buông S trước khi thế thủ cũ đi (cả hai thấy đối thủ trễ 12 khung như người)
 *   'lap:su' chỉ lặp một chiêu chọn trước (ở đây là S+U), 'khac:su' đánh như cao thủ nhưng biết chờ đỡ chiêu đó rồi phản. Một chiêu mà 'lap' thắng nổi 'cao' thì mới là khó chịu, thắng cả 'khac' thì là hỏng
 * giay: theo đồng hồ trận; that: thời gian thật người xem phải ngồi, tính cả lúc khựng, vào trận và cảnh phim
 * thay: [phản xạ của a, của b], số khung máy cao thủ cần để thấy đòn địch (bình thường 7). Đo hai chiều một lượt: [[7, 17], [17, 7]]
 *
 * SỐ GỐC đo ở bản ce922e1, trước khi có luật đỡ, vật, phạt. Tỉ lệ thắng (%), 78 cặp, 16 trận mỗi cặp (bot tự học 8 trận):
 *             Nha Trang  Gia Tuấn  Anh Khoa  Apollo  Hồ Bố  A À  Lê Khôi  Nhiệm  Nguyên  KhoaX  Côn  DKDZ  Thác
 *   cao thủ          86        71        67      66     63   57       47     45      42     42   35    25     4   lên dạng 2 trước thắng 83, lệch từ 80-20: 37/78 cặp
 *   máy cũ           42        59        51      39     76   57       57     68      39     24   53    71    16   lên dạng 2 trước thắng 71, lệch từ 80-20: 25/78 cặp
 *   tự học           55        45        74      73     38   85       10     64      50     65   32    58     1   lên dạng 2 trước thắng 86, lệch từ 80-20: 42/78 cặp
 *   Hai cao thủ gặp nhau, phản xạ 7 khung chỉ thắng phản xạ 17 khung 51,8 (1248 trận). Dính J đầu rồi giữ thủ: 672 thế, thế nào cũng thoát được.
 *
 * SỐ MỚI sau 7 bước cân bằng, đo trên main 42a46d9 (cao thủ 28 trận mỗi cặp, máy cũ 12):
 *             Nha Trang  Gia Tuấn  Anh Khoa  Apollo  Hồ Bố  A À  Lê Khôi  Nhiệm  Nguyên  KhoaX  Côn  DKDZ  Thác
 *   cao thủ          50        53        47      48     48   53       47     51      54     57   48    49    45   lên dạng 2 trước thắng 59, lệch từ 80-20: 3/78 cặp
 *   máy cũ           37        57        40      58     54   54       35     58      51     36   56    55    59   lên dạng 2 trước thắng 61, lệch từ 80-20: 8/78 cặp
 * Đo trước khi áp lên main, luật và hệ số gần như y hệt:
 *   tự học           42        35        40      54     41   91       15     75      65     45   65    84     0   lên dạng 2 trước thắng 63, lệch từ 80-20: 48/78 cặp (BANG của bot này học theo luật cũ, chưa học lại)
 *   Phản xạ nhanh thắng 66,7 (1872 trận). Đỡ rồi phản thắng bot chỉ bấm J 95, bot spam U 86. Chỉ ngồi thủ: thắng 1 trước máy cũ, 0 trước cao thủ. Dính J đầu: 672 thế vẫn thoát được hết.
 *
 * SAU KHI SỬA 4 LỖI (một chuỗi J, S+U dạng 2 của Nha Trang, phím R, trễ online), nhánh sua-4-loi, cao thủ 160 trận mỗi cặp, máy cũ 32:
 *             Nha Trang  Gia Tuấn  Anh Khoa  Apollo  Hồ Bố  A À  Lê Khôi  Nhiệm  Nguyên  KhoaX  Côn  DKDZ  Thác
 *   cao thủ          50        52        52      47     46   46       51     51      52     53   52    52    47   lên dạng 2 trước thắng 58, lệch từ 80-20: 0/78 cặp
 *   máy cũ           50        52        37      61     50   48       31     56      50     39   60    52    64   lên dạng 2 trước thắng 62, lệch từ 80-20: 4/78 cặp
 *   Dính J đầu rồi giữ thủ: 1344 thế vẫn thoát được hết. Lâu nhất 190 khung, 259 máu (Nhiệm dạng 1, một chuỗi dài). A À lâu nhất 101 khung, 174 máu (trước 241 khung, 303 máu).
 *   Nha Trang, phản xạ 12 khung: 'lap:su' thắng 'cao' 30 (trước 80), thắng 'khac:su' 13 (trước 55), cao thủ gặp cao thủ 52.
 *   Cùng một bộ số mà hai lượt 40 trận mỗi cặp có thể lệch nhau tới 9 điểm một người, nên chỉnh CAN thì đo từ 80 trận mỗi cặp trở lên.
 *
 * THANH THỦ KIỂU MỚI (giữ S càng lâu càng yếu, xem KHIEN trong arena.js), cao thủ 80 trận mỗi cặp:
 *             Nha Trang  Gia Tuấn  Anh Khoa  Apollo  Hồ Bố  A À  Lê Khôi  Nhiệm  Nguyên  KhoaX  Côn  DKDZ  Thác
 *   trước            51        50        52      53     49   49       48     52      48     52   49    50    46   lên dạng 2 trước thắng 59, lệch từ 80-20: 1/78 cặp
 *   sau              50        51        50      52     51   52       51     50      49     53   50    51    46   lên dạng 2 trước thắng 58, lệch từ 80-20: 0/78 cặp (Nha Trang đo lại riêng 960 trận sau khi tăng 1,5%, trước khi tăng là 44,5)
 *   Gặp người chỉ spam U: 'li' (giữ S lì rồi phản) thắng 19 (trước 69), 'do' (đỡ khéo, biết buông S) thắng 54 (trước 68). 'do' thắng 'jj' 81, thắng máy cũ 73. Chỉ ngồi thủ thì vẫn 0 trước cao thủ.
 * Đo ít trận dễ bị lừa: 16 trận mỗi cặp thì một người lệch 4 điểm, một cặp 60-40 nhìn ra 80-20 là thường. Đổi sát thương 1% thì tỉ lệ thắng đổi chừng 1,8 điểm. */
window.DO = (() => {
  const nghi = () => new Promise(r => setTimeout(r)), SK = /^(u|wu|su|i|wi|si|vi|ku|ki|yank|swing|shock|u2|u3|khien|goi)$/, YEN = { dx: 0, guard: false }, THU = { dx: 0, guard: true };
  const nhin = s => { const F = SIDES[1 - s.slot], m = s.me(), o = F.me(); return { F, m, o, d: Math.abs(o.x - m.x), dir: o.x > m.x ? 1 : -1, free: s.FREE.includes(m.an) && !(m.alt > 0) }; };
  const con = (s, an, i, ft) => { const q = s.sets()[an]; if (!q || !q.k) return 0; let t = Math.max(0, (q.k[i] || [0])[0] - ft); for (let k = i + 1; k < q.k.length; k++) t += q.k[k][0]; return t; };
  const bien = s => { const m = s.me(); if (s.route()) s.act('tf'); else if (s.id === 'thac' && m.form === 2 && m.en >= 300) s.act('cap'); };
  const ten = (s, c) => c === 'su' ? s.sets().phu || 'su' : c, san = (s, c) => { const m = s.me(), n = ten(s, c); return !!m.set()[n] && !(m.hoi && m.hoi[n] > 0) && !(m.skCd > 0) && !m.inSk; }; // chiêu c đang sẵn sàng
  const NAO = {
    cao: s => caoThu(s), cu: s => cu(s), hoc: s => BOTHOC.nghi(s),
    jj(s) { const q = nhin(s); bien(s); if (q.d < 170 || !q.free) s.act('j'); return { dx: q.d > 70 ? q.dir : 0, guard: false }; },
    uu(s) { const q = nhin(s); bien(s); if (q.free && q.d < 240) for (const n of ['u', 'wu', s.sets().phu || 'su']) { const g = q.m.goId; s.act(n); if (q.m.goId !== g) break; } return { dx: q.d > 110 ? q.dir : 0, guard: false }; },
    thu: () => THU,
    do: s => NAO.li(s, 1), // đỡ khéo rồi phản: như 'li' nhưng không bao giờ giữ quá 50 khung, chưa thấy địch đánh thì buông S lùi lại nửa giây cho thế thủ mới lại
    li(s, kheo) { // giữ lì rồi phản: giữ thủ khi địch ở gần hay đang đánh; nhát cuối của địch qua rồi (đỡ được hoặc hụt) thì bước tới phản một chuỗi, rồi lại thủ. Chỉ tự mở đòn khi địch đứng yên hơn một giây rưỡi. Mọi thứ của địch chỉ thấy sau 12 khung
      const q = nhin(s), { m, o, F } = q, c = s.doc && s.doc.me === m ? s.doc : s.doc = { me: m, h: [], n: 0, im: 0 }; bien(s);
      const b = ((window.BANGCHIEU || {})[F.id + o.form] || { m: {} }).m[/^j\d$/.test(o.an) ? '' : o.an], cuoi = b ? b.l : Math.max(0, ...((F.sets()[o.an] || {}).k || []).reduce((L, k) => { if (k[2]) L.r.push(L.t); L.t += k[0]; return L; }, { t: 1, r: [] }).r); // khung có nhát cuối của đòn này
      c.h.push({ con: BUSY_FOE(o) ? con(F, o.an, o.i, o.ft) + (o.khung || 0) : 0, danh: BUSY_FOE(o) && o.an !== 'dash', het: o.t > cuoi + 2, id: o.goId }); if (c.h.length > 12) c.h.shift(); const n = c.h[0];
      if (!q.free) { if (m.landed && ['hit', 'launch', 'stun'].includes(o.an)) { if (/^j\d$/.test(m.an) && !s.sets()['j' + (+m.an[1] + 1)] || m.an === 'j2') for (const k of ['u', s.sets().phu || 'su', 'wu']) s.act(k); s.act('j'); } return kheo && !n.danh ? YEN : THU; }
      const ho = m.doT > 0 && o.t > cuoi + 2 && BUSY_FOE(o) || n.danh && n.het && n.id === o.goId && n.con - 12 > 9; c.im = n.danh ? 0 : c.im + 1; // khiên vừa loé là chính tay mình đỡ được, biết ngay
      if (ho && o.an !== 'down') { if (q.d >= 125) return { dx: q.dir, guard: false }; if (c.n !== o.goId) { c.n = o.goId; s.act('j'); return YEN; } }
      if (n.danh || q.d < 150) { if (c.im > 90 && q.d < 110) { c.im = 60; if (s.sets().vat && Math.random() < .5) s.act('vat'); else s.act('j'); return YEN; }
        if (kheo && !n.danh) { if (m.giuT > 50) c.tha = 32; if (c.tha > 0) { c.tha--; return { dx: -q.dir, guard: false }; } } return THU; }
      return { dx: q.dir, guard: false };
    },
    lap(s, c = 'su') { // chỉ lặp một chiêu: trong 210 px thì ra, xa hơn thì chạy tới, đang hồi thì giữ thủ. Chỉ thêm đúng việc biến hình khi đủ
      const q = nhin(s); bien(s); if (!san(s, c)) return THU; if (q.d > 210) return { dx: q.dir, guard: false };
      if (q.o.an === 'down') return THU; if (q.free) s.act(ten(s, c)); return YEN;
    },
    khac(s, c = 'su') { // biết trước chiêu tủ của địch: chiêu đó sẵn sàng hoặc đang ra trong 260 px thì giữ thủ, đỡ được thì chờ 10 khung rồi phản. Lúc khác đánh như cao thủ
      const q = nhin(s), { m, o, F } = q, k = s.kh && s.kh.me === m ? s.kh : s.kh = { me: m, cho: -1, doT: 0 }, dang = o.an === ten(F, c);
      if ((m.doT || 0) > k.doT && dang) k.cho = 10; k.doT = m.doT || 0; // khiên loé là chính tay mình đỡ được
      if (k.cho > 0) { k.cho--; return THU; }
      if (!k.cho) { k.cho = -1; for (const n of ['u', 'wu', s.sets().phu || 'su', 'j']) { const g = m.goId; s.act(n); if (m.goId !== g) break; } return YEN; }
      return q.free && q.d < 260 && o.an !== 'down' && (dang || san(F, c)) ? THU : caoThu(s);
    }
  };
  const cu = think; let ghi = null;
  async function vao(a, b) { ready = false; window.requestAnimationFrame = () => 1; p1 = a; p2 = b; mode = 'watch'; sps = [null, null]; await start(); ready = false; mode = 'watch'; }
  async function dau(a, b, o = {}) {
    const { may = 'cao', tran = 4, thay = null, hat = 1 } = o, out = [], haiKieu = Array.isArray(may), TH = thay && Array.isArray(thay[0]) ? thay : [thay]; // nhiều cặp phản xạ thì đo chung một lần nạp
    for (let ben = 0; ben < 2; ben++) {
      await vao(ben ? b : a, ben ? a : b);
      if (haiKieu) { const K = ben ? [may[1], may[0]] : may; window.CAOTHU = [0, 0]; RULES.may = 0; window.think = s => { const [k, c] = K[s.slot].split(':'); return NAO[k](s, c); }; }
      else { window.think = cu; RULES.may = may === 'hoc' ? 1 : 0; window.CAOTHU = may === 'cao' ? [1, 1] : [0, 0]; }
      for (const thay of TH) for (let i = 0; i < tran / 2; i++) {
        let q = 1000 + hat * 90173 + i * 7717 + ben * 1301 + IDS.indexOf(a) * 577 + IDS.indexOf(b) * 101; Math.random = () => ((q = (q * 16807 + 11) % 2147483647) / 2147483647); for (let k = 0; k < 8; k++) Math.random();
        spawn(); introT = INTRO_LEN; stats = { dmg: [0, 0], by: [{}, {}] };
        const A = SIDES[ben], B = SIDES[1 - ben]; if (thay) { A.thay = thay[0]; B.thay = thay[1]; }
        let truoc = null, t = 0; const id = [0, 0], dem = [{}, {}], g2 = [0, 0], doT = [0, 0], dod = [0, 0];
        for (; t < 40000 && !over; t++) { tick(); [A, B].forEach((s, k) => { const m = s.me(), n = m.an === m.set().phu ? 'su' : m.an; if (m.goId !== id[k]) { id[k] = m.goId; const z = m.form + n; dem[k][z] = (dem[k][z] || 0) + 1; } if ((m.doT || 0) > doT[k]) dod[k]++; doT[k] = m.doT || 0;
          if (m.form > 1 && !g2[k]) { g2[k] = Math.round((99 * 60 - clock) / 6) / 10 || .1; if (truoc === null) truoc = k ? 0 : 1; } }); }
        const x = A.me().hp, y = B.me().hp; out.push({ thay, w: x > y ? 1 : x < y ? 0 : .5, giay: (99 * 60 - clock) / 60, that: t / 60, truoc, g2, hp: [Math.round(x), Math.round(y)], by: [stats.by[ben], stats.by[1 - ben]], dem, dod }); stats = null;
      }
      await nghi();
    }
    return out;
  }
  const cap = () => IDS.flatMap((a, i) => IDS.slice(i + 1).map(b => [a, b]));
  async function bang(o = {}) { const W = {}, N = {}; for (const [a, b] of cap()) for (const r of await dau(a, b, o)) { W[a] = (W[a] || 0) + r.w; W[b] = (W[b] || 0) + 1 - r.w; N[a] = (N[a] || 0) + 1; N[b] = (N[b] || 0) + 1; } return IDS.map(i => ({ ai: CHARS[i].name, thang: Math.round(100 * W[i] / N[i]) + '%' })).sort((a, b) => parseInt(b.thang) - parseInt(a.thang)); }
  /* trúng cú J đầu rồi bấm tiếp (J liên tục, hoặc nối ngay một chiêu); người kia giữ S từ lúc dính. xa: lúc đầu đứng cách bao nhiêu px. the: từng thế, so là dính bao nhiêu đòn rồi mới vào được thế thủ (99 là không bao giờ), khung là bị khoá bao lâu kể từ cú đầu, mat là mất bao nhiêu máu.
   * Đừng chỉ nhìn khongThoat: thoát được sau 4 giây, mất 1/3 thanh máu thì vẫn là hỏng. Xem xauKhung (thế bị khoá lâu nhất) và xauMau (thế mất máu nhiều nhất) */
  async function thoat(o = {}) {
    const R = [];
    for (const a of o.a || IDS) for (const b of o.b || IDS) {
      if (a === b && IDS.length > 1 && !o.ca) continue; await vao(a, b); mode = '2p';
      for (const da of a === 'thac' ? [1, 2, 3] : [1, 2]) for (const db of b === 'thac' ? [1, 2, 3] : [1, 2]) for (const noi of o.noi || ['j']) for (const xa of o.xa || [74]) {
        spawn(); introT = INTRO_LEN; const s = SIDES[0], v = SIDES[1], m = s.me(), n = v.me(); m.form = da; n.form = db; m.en = n.en = 0; n.x = m.x + xa; let dinh = 0, don = n.dinh, so = 99, luc = 0, t = 0; for (const k in held) held[k] = 0;
        for (; t < 480 && !over; t++) { if (!dinh || noi === 'j') s.act('j'); else { s.act(noi); if (m.an === 'j1') s.act('j'); } if (dinh) held.ArrowDown = 1; n.sOk = 0; n.sB = nhipS; tick(); if (n.dinh !== don) { don = n.dinh; dinh++; if (!luc) luc = t; } if (dinh && n.an === 'guard') { so = dinh; break; } if (!dinh && t > 90) break; } // đếm theo đòn trúng, không theo máu: Nha Trang dạng 2 tự đốt máu mình
        held.ArrowDown = 0; R.push({ a: a + da, b: b + db, noi, xa, so: dinh ? so : 0, khung: dinh ? t - luc : 0, mat: Math.round(1000 - n.hp) }); // so 0: đứng xa quá, J không tới
      }
      await nghi();
    }
    return tomThoat(R);
  }
  const nhat = (R, k) => R.reduce((x, y) => y[k] > (x ? x[k] : -1) ? y : x, null);
  const tomThoat = R => ({ soThe: R.length, khongThoat: R.filter(r => r.so === 99).length, xauKhung: nhat(R, 'khung'), xauMau: nhat(R, 'mat'), the: R });
  return { dau, bang, thoat, tomThoat, cap, NAO, SK };
})();
