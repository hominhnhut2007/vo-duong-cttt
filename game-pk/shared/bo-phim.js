/* Bộ phím chung cho mọi nhân vật, và khung để thêm chiêu (nạp ngay sau viewer.js, chạy trong khung riêng của từng nhân vật).
 *   J+K cùng lúc: biến hình        W+I: dạng 1 là tuyệt chiêu 3 vạch (vi), dạng 2 và 3 là chiêu 1 vạch (wi)
 *   Nhóm J là đòn đánh thường (tay chân, vũ khí), nhóm U là chiêu. Ai có S+J vốn là chiêu phép thì B.thuong(...) đặt đòn thường (dn) vào S+J. Mỗi phím bấm một lần ra đúng một chiêu.
 *   S (giữ): thủ. Đang thu đòn đánh thường mà giữ S thì chuyển sang thủ luôn.
 *   S+I: dạng 1 là chiêu 1 vạch (wi), dạng 2 và 3 là đại tuyệt chiêu (si)
 *   K rồi U (ku): chiêu trên không, miễn phí     K rồi I (ki): bổ nhào, 1 vạch
 *   W+J (goi): chiêu miễn phí riêng của vài dạng 2 (DKDZ gọi tay quỷ, Thác gọi cá con, Nha Trang lách đòn), hồi 2 giây như mọi chiêu
 *   J+L cùng lúc (vat): đòn vật, bắt được người đang thủ. Cả 13 người dùng chung một đòn, mượn dáng của chuỗi J, xem coVat
 * Chiêu mới của từng người nằm ở <nhân vật>/chieu.js, đăng ký bằng BOPHIM.them(bảng chiêu, {...}).
 * Sát thương trong chieu.js ghi thẳng bằng số máu mất (thanh 1000), BOPHIM.trung tự chia hệ số cân bằng của nhân vật. */
const BOPHIM = (() => {
  const KHONG = ['ku', 'ki'], last = { J: -99, K: -99, U: -99, I: -99, L: -99 };
  const B = {
    hs: [1, 1, 1], // hệ số cân bằng của nhân vật theo dạng, xem power() ở dau/arena.js
    GAN: 7, // J và K cách nhau tối đa chừng này khung thì tính là bấm cùng lúc
    P(set, n, i = 0, o = {}) { const k = set[n].k[Math.min(i, set[n].k.length - 1)]; return { ...(typeof k[1] === 'function' ? k[1](k[0], k[0], me) : k[1]), ...o }; }, // mượn dáng đã đúng khớp của chiêu có sẵn
    /* them(dang, {...}): dang 1, 2, 3 ứng với A1, A2, A3 (Gia Tuấn: 3 là giấc mơ Adam). gia: giá năng lượng, bỏ trống thì ku 0, vi 300, còn lại 100 */
    them(dang, moves) {
      const set = dang === 1 ? A1 : dang === 2 ? A2 : A3, ds = dang === 1 ? typeof M1 !== 'undefined' && M1 : dang === 2 ? typeof M2 !== 'undefined' && M2 : typeof M3 !== 'undefined' && M3;
      for (const n in moves) {
        const m = moves[n]; m.moi = 1; m.gia = m.gia ?? (n === 'ku' || n === 'goi' ? 0 : n === 'vi' ? 300 : 100); set[n] = m;
        if (ds) ds.push([{ dn: 'S+J', goi: 'W+J', ku: 'K+U', ki: 'K+I', vi: 'W+I' }[n] || (dang === 1 ? 'S+I' : 'W+I'), n, m.n + (m.gia ? ` (${m.gia / 100} vạch)` : '')]);
      }
    },
    /* thuong(dang, đòn thường mới cho S+J, chiêu ở S+U): chiêu phép từng nằm ở S+J không còn phím bấm, số liệu vẫn để trong bảng chiêu */
    thuong(dang, m, phu = 'su') {
      const set = dang === 1 ? A1 : dang === 2 ? A2 : A3, ds = dang === 1 ? M1 : dang === 2 ? M2 : typeof M3 !== 'undefined' && M3; Object.defineProperty(set, 'phu', { value: phu, configurable: true });
      if (ds) for (let i = ds.length - 1; i >= 0; i--) if (ds[i][0] === 'S+J') ds.splice(i, 1); B.them(dang, { dn: { gia: 0, ...m } });
    },
    /* vệt quét sát đất của đòn thường: lưỡi liềm nằm ngang trước mặt */
    quet(a, c1, c2, r = 96) { const f = a.face, x = a.x + 34 * f, y = GY - 13; add(9, t => { const u = Math.min(1, (t + 1) / 4), h = 1 - t / 9; for (const [c, w, z] of [[c2, 15, 1], [c1, 8, .96]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * z * u, 19 * z, 0, f > 0 ? -1.35 : 1.8, f > 0 ? 1.35 : 4.5); g.ellipse(x - w * f * h, y, Math.max(1, (r * z - w * h * 1.6) * u), Math.max(1, 19 * z - w * h * .7), 0, f > 0 ? 1.35 : 4.5, f > 0 ? -1.35 : 1.8, true); g.fill(); } }); },
    /* chạy mỗi khung: khiên thủ hiện dần, tan dần */
    nhip() {
      B.thuT = me.an === 'guard' ? Math.min(6, (B.thuT || 0) + 1) : Math.max(0, (B.thuT || 0) - 2); if (me.doT > 0) me.doT--;
    },
    /* giữ S lúc đang thu đòn đánh thường: bỏ phần thu, vào thế thủ */
    ngatThu() { const m = me.set()[me.an]; return /^(j\d|jr|sj|dn|wj)$/.test(me.an) && !(me.alt > 0) && !buf && m && m.k && me.i >= m.k.length - 1 && me.ft > 2 && !!me.landed && !(me.set().phu === 'sj' && me.an === 'sj'); }, // chỉ khi đòn đã trúng: hụt hay bị đỡ thì phải thu hết đòn (landed = 0)
    /* khiên thủ: hai vệt cong trước mặt, đỡ trúng đòn thì loé lên */
    veThu(mau) {
      if (!B.thuT || cut || ult) return; if ((me.khien ?? 100) < 30 && T % 12 < 6) mau = '#ff4a3a'; // sắp bể thủ
      const f = me.face, u = B.thuT / 6, d = (me.doT || 0) / 14, x = me.x + (22 + 8 * u - 7 * d) * f, y = GY - (me.alt || 0) - 72, r = 66 + 4 * d, cung = (w, c, al, q) => { g.globalAlpha = al * u; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, 26 + q, r + q, 0, f > 0 ? -1.12 : 2.02, f > 0 ? 1.12 : 4.26); g.stroke(); };
      g.save(); g.lineCap = 'butt'; cung(9 + 5 * d, '#0f1626', .5, 0); cung(6 + 4 * d, mau, .75 + .25 * d, 0); cung(2 + 2 * d, '#ffffff', .55 + .45 * d, 1); if (d) cung(3, '#ffffff', d * .8, 12 * (1 - d) + 5); g.restore();
    },
    nguc: (v = foe()) => [v.x, GY - 74 - (v.alt || 0)],
    foe: () => foe(),
    on: (a, n) => a.an === n && !over,

    /* đòn trúng: d là số máu mất. Trả về 1 nếu trúng thật (địch không né, không đỡ hụt) */
    trung(a, d, o = {}) {
      const l = a.landed, f = a.face, v = foe(a); a.landed = 0; if (o.tu !== undefined && v.x !== o.tu) a.face = v.x > o.tu ? 1 : -1; // o.tu: đòn nổ từ điểm này, hất ra hai phía
      hurt(a, [d / (B.hs[a.form - 1] || 1), o.range || 9999, o.kb || 0, o.kind || 0, 1], o.tag || 0, 1);
      a.face = f; const ok = a.landed; a.landed = l || ok; return ok;
    },
    AOE: 1e4, // bán kính trúng lớn nhất, dau/arena.js đặt lại theo luật
    gan: (x, w, h = 170, v = foe()) => Math.abs(v.x - x) < Math.min(w, B.AOE) && (v.alt || 0) < h && v.hp > 0,

    /* giữ người lơ lửng trong n khung khi còn đang ra chiêu */
    treo(a, n, vy = .42) { const an = a.an; add(n, () => { }, () => { if (a.an === an && a.alt > 0) a.vy = vy; }); },
    /* bổ nhào: từ độ cao hiện tại lao xuống đất, đổ dần về phía địch, chạm đất mới sang khung kế. xong(a) chạy lúc chạm đất */
    lao(a, o) {
      const an = a.an, i0 = a.i, v = o.v || 13, tg = foe(a), n = Math.max(3, a.alt / v), tam = clamp((tg.x - a.x) * a.face - (o.lech ?? 20), o.min || 0, o.max || 250); let het = 0;
      add(60, t => { if (!het && o.ve && a.an === an) o.ve(t, a.x, GY - a.alt); }, t => {
        if (het) return; if (a.an !== an || a.i !== i0 || over) { het = 1; return; }
        a.ft = 1; if (a.alt > 0) { a.vy = -v; a.x = clamp(a.x + tam / n * a.face, 70, W - 70); } else { het = 1; a.alt = a.vy = 0; a.ft = 999; o.xong(a, a.x); }
      }, o.under);
    },
    /* đạn bay: {x, y, vx, vy, g, r, life, ve(x, y, t, goc), trung(x, y), dat(x), xuyen, duoi (độ bám địch)} */
    dan(a, o) {
      let x = o.x, y = o.y, vx = o.vx, vy = o.vy || 0, het = 0, da = 0; const r = o.r || 16, duoi = [];
      add(o.life || 70, t => { if (!het && t >= (o.cho || 0)) o.ve(x, y, t, Math.atan2(vy, vx), duoi); }, t => {
        if (het || t < (o.cho || 0)) return; const v = foe(a), [cx, cy] = B.nguc(v);
        if (o.duoi) { const k = Math.atan2(cy - y, cx - x), s = Math.hypot(vx, vy); vx += (Math.cos(k) * s - vx) * o.duoi; vy += (Math.sin(k) * s - vy) * o.duoi; }
        duoi.unshift([x, y]); if (duoi.length > (o.dai || 6)) duoi.pop();
        x += vx; y += vy; vy += o.g || 0;
        if ((!da || o.xuyen) && Math.abs(cx - x) < r + 26 && Math.abs(cy - y) < r + 62 && v.hp > 0) { if (!da) { da = 1; o.trung && o.trung(x, y); if (!o.xuyen) { het = 1; return; } } }
        if (y > GY - 6 && vy > 0) { if (o.dat) o.dat(x); het = 1; }
        if (x < -90 || x > W + 90) het = 1;
      }, o.under);
    },
    /* nổ mặt đất: một sóng, bụi, vết nứt; cỡ theo k */
    no(x, k, c1, c2) {
      shake = Math.max(shake, 8 + 12 * k); punch(.03 + .04 * k, 10, x, GY - 40); crack(x, k > .7); dust(x, GY, 6 + 10 * k | 0, 0, 7); debris(x, GY - 6, 5 + 9 * k | 0);
      const M = Array.from({ length: 9 + 5 * k | 0 }, (_, i) => [i, rnd(-6, 6), rnd(.55, 1), rnd(5, 9)]);
      add(20, t => { const u = 1 - (1 - t / 20) ** 2.4, R = (62 + 120 * k) * u, n = M.length; // mảnh lửa đất: gai nhọn toé ra hai bên, thấp dần ra mép
        for (const [i, j, z, w] of M) { const q = (i / (n - 1) - .5) * 2, X = x + q * R + j, h = (64 + 46 * k) * z * (1 - Math.abs(q) * .6) * (1 - t / 20), l = q * h * .75; if (h < 3) continue;
          for (const [e, c] of [[0, c2], [3, c1]]) if (w > e) { g.fillStyle = c; g.beginPath(); g.moveTo(X - w + e, GY + 2); g.lineTo(X + l, GY - h * (e ? .72 : 1)); g.lineTo(X + w - e, GY + 2); g.fill(); } } });
    },
    vet(D, r, c, k = .5) { for (let i = D.length - 1; i > 0; i--) { g.globalAlpha = k * (1 - i / D.length); disc(D[i][0], D[i][1], Math.max(1, r * (1 - i / (D.length + 1))), c); } g.globalAlpha = 1; },
    chu(s, x, y, c = '#fff', cx = 14) { g.save(); g.font = `900 ${cx}px Consolas,"Arial Black",sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1a1024'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); g.restore(); },

    /* ĐÒN VẬT (J+L), để phá thủ. Bắt ở khung 10, tầm VAT.tam; bắt được người đang thủ, đứng hoặc chạy. Người đang ra đòn, đang nhảy, đang lướt, đang ngã thì không bắt được.
     * Bắt trúng: ghì lại một nhịp rồi quật ngã. Hụt: hở hơn 30 khung. Dáng mượn của J đầu và cú kết chuỗi J nên khớp đã đúng sẵn. */
    VAT: { tam: 88, bat: 50, quat: 130 }, // sát thương như nhau cho mọi người, không nhân hệ số cân bằng của ai (power() ở dau/arena.js bỏ qua tag 'vat')
    thuLi: () => true, // địch đã giữ thủ quá lâu chưa; sân đấu thay bằng luật thật (KHIEN.li)
    phaThu(v) { if (v.an !== 'guard' || !B.thuLi(v)) return false; v.play('hit'); return true; }, // chiêu phá thủ: chỉ xuyên được người thủ lì, vừa giơ thủ thì vẫn đỡ được
    vatDon(a, d, o) { return B.trung(a, d * (B.hs[a.form - 1] || 1), { ...o, tag: 'vat' }); },
    /* ĐÒN J: đòn mở đầu phải đủ chậm để người ta kịp thấy mà đỡ. J đầu chuỗi lấy đà thêm J_DA khung, các đòn thường khác ít nhất J_IT khung. J hụt thì đứng hở thêm J_HUT khung rồi mới thu xong, và chưa nối được cú sau. */
    J_DA: 6, J_IT: 6, J_HUT: 9,
    daJ: new Set(), // hai dạng có thể dùng chung một dãy khung: mỗi dãy chỉ sửa một lần
    lamJ(S) {
      if (!S) return; for (const n of ['j1', 'jr', 'sj', 'wj', 'dn']) { const q = S[n]; if (!q || !q.k || S.phu === n || q.k.length < 2 || !q.k[1][2] || B.daJ.has(q.k)) continue; B.daJ.add(q.k); q.k[0] = [n === 'j1' ? Math.max(B.J_IT, q.k[0][0] + (window.J_DA ?? B.J_DA)) : Math.max(B.J_IT, q.k[0][0]), ...q.k[0].slice(1)]; }
    },
    thuongJ: n => /^(j\d|jr|sj|dn|wj)$/.test(n) && !(me.set().phu === n),
    choDung: () => me.x, // dau/arena.js thay bằng chỗ đứng trên sân dài (máy quay có thể trôi)
    coVat(S) {
      if (!S || S.vat || !S.j1 || !S.j1.k) return; const don = n => Math.max(1, S[n].k.findIndex((k, i) => i && k[2])), c = ['j5', 'j4', 'j3', 'j2', 'j1'].find(n => S[n] && S[n].k && S[n].k.length > 1 && (n === 'j1' || !((B.P(S, n, don(n)).y || 0) < -16))), im = { al: undefined, rot: undefined, quay: undefined, air: undefined }, D = (n, i, x) => { const q = B.P(S, n, i, { x }); for (const k in im) if (k in q) delete q[k]; return q; };
      const vuon = D('j1', don('j1'), 14);
      S.vat = { n: 'Vật', k: [[9, D('j1', 0, 0)], [2, vuon, { fn: a => { a.vatOk = B.bat(a); if (!a.vatOk) a.i = 5; } }], // hụt thì nhảy thẳng tới phần thu
        [9, D('j1', don('j1'), 6)], [6, D(c, 0, 4)], [6, D(c, don(c), 16), { fn: a => { if (B.vatDon(a, B.VAT.quat, { range: 130, kind: 'down', kb: 5 })) { shake = Math.max(shake, 6); dust(foe(a).x, GY, 6); } } }],
        [6, vuon, { fn: a => { if (a.vatOk) a.i = 6; } }], [24, {}]] };
    },
    bat(a) { // tay chạm người: chỉ bắt người đang đứng đất và không ra đòn, rồi mới ghì
      const v = foe(a), f = a.face, d = (v.x - a.x) * f; if (d < -10 || d > B.VAT.tam || (v.alt || 0) > 4 || v.hp <= 0 || !(['guard', 'idle', 'run'].includes(v.an) || v.id === 'khuong' && v.form === 2 && v.an === 'su')) return 0;
      if (!B.vatDon(a, B.VAT.bat, { range: B.VAT.tam + 6, kind: 'soft' })) return 0;
      let het = 0; add(24, () => { }, () => { if (het || a.an !== 'vat' || a.i > 3 || v.hp <= 0) { het = 1; return; } B.giu(v); v.x += (clamp(a.x + 62 * f, 20, W - 20) - v.x) * .35; }); return 1;
    },
    /* giữ địch trong dáng trúng đòn khi đang bị trói, bị cuốn */
    giu(v) { if (v.hp > 0 && !['hit', 'lose', 'win'].includes(v.an)) v.play('hit'); v.vy = 0; },
    /* tên tuyệt chiêu đóng xuống giữa màn */
    ten(s, c1, c2) { add(54, t => { const k = t < 7 ? 1 + (1 - t / 7) ** 2 * 1.8 : 1, A = g.globalAlpha; g.save(); g.globalAlpha = A * Math.min(1, t / 4, (54 - t) / 9); g.translate(400 + (t > 6 && t < 14 ? (t % 2 ? 3 : -3) : 0), 118); g.transform(k, 0, -.12 * k, k, 0, 0); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 46px "Arial Black","Segoe UI",sans-serif'; for (const [w, c] of [[15, '#0c0714'], [7, c2]]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText(s, 0, 0); } g.fillStyle = c1; g.fillText(s, 0, 0); g.restore(); }); fx[fx.length - 1].rong = 1; },

    /* nhấn phím chiêu. K: phím nào đang giữ {W, S, J, K}; act, jump: hàm ra chiêu và nhảy của nơi gọi */
    nut(k, K, act, jump) {
      const f = me.form, S = me.set(), sw = !!(f === 2 && B.doiSU), t0 = { ...last }, up = K.W, dn = K.S; last[k] = T;
      if (k === 'J' && T - t0.L <= B.GAN && me.an === 'dash' && me.t < 9 && !(me.alt > 0)) return B.vat(); // L trước J một chút: vẫn là J+L
      if (k === 'J' || k === 'K') { // J+K cùng lúc: biến hình
        const o = k === 'J' ? 'K' : 'J';
        if (K[o] && T - t0[o] <= B.GAN) { if (B.cap && f === 2) return act('cap'); if (f === 1 && (route() || me.rescue && me.hp <= 350 && ['hit', 'launch', 'down', 'stun'].includes(me.an))) return act('tf'); }
      }
      if (k === 'K') {
        if (!(me.alt > 0)) me.nku = me.nki = 0;
        for (const [p, n] of [['U', 'u'], ['I', 'i']]) if (T - t0[p] <= 4 && me.an === n && me.i <= 0 && S['k' + n] && S['k' + n].moi && !me.bkx) { // U hoặc I bấm sớm hơn K một chút: vẫn hiểu là K+U, K+I
          me.en = Math.min(300, me.en + (last.gia || 0)); fx = fx.filter(q => q.t > 5); me.play('idle'); me.inSk = 0; jump(); return act('k' + n);
        }
        return jump();
      }
      const e0 = me.en, troi = me.an === 'jump' && !me.bkx;
      if (k === 'J' && up && S.goi && !(me.alt > 0)) return act('goi');
      if (k === 'J') return act(dn ? S.dn ? 'dn' : sw ? 'su' : 'sj' : 'j');
      if (k === 'U') act(troi && S.ku && !(B.wuTroi && f === 2 && up) ? 'ku' : up ? 'wu' : dn ? S.phu || (sw ? 'sj' : 'su') : 'u');
      if (k === 'I') act(troi && S.ki ? 'ki' : dn ? (f === 1 ? 'wi' : 'si') : up ? (f === 1 ? 'vi' : 'wi') : 'i');
      last.gia = Math.max(0, e0 - me.en);
    },
    /* J và L cách nhau vài khung: bỏ cú đấm hoặc cú lướt vừa chớm, đứng lại chỗ cũ rồi vật */
    vatL() { if (cut || over || ult || T - last.J > B.GAN || !/^j[1r]$/.test(me.an) || me.t > 8 || me.landed || me.alt > 0) return false; B.choL = undefined; B.vat(); return true; }, // J trước, L sau; dau/arena.js hỏi trước khi cho lướt
    vat() { const x = B.choDung(); me.x = clamp(me.x + (B.choL ?? x) - x, 12, W - 12); me.play('idle'); buf = null; B.act('vat', () => { }); },
    act(n, goc) {
      if (cut || over || ult) return; const S = me.set();
      if (n === 'vat') { if (!S.vat || !FREE.includes(me.an) || me.alt > 0 || me.bkx || me.axeOut || me.away) return; if (me.phase) me.phase = 0; aim(); return go('vat'); }
      if (n === 'dash') { last.L = T; B.choL = B.choDung(); }
      if (n === 'tf' || n === 'cap') { if (/^j[1r]$/.test(me.an) && me.t < 9 || me.an === 'jump' && me.t < 12) { me.alt = me.vy = 0; me.play('idle'); } return goc(n); }
      if (n === 'vi' && !S.vi) n = S.qz ? 'qz' : 'wi'; if (n === 'wi' && !S.wi) n = 'i';
      if (S.phu === 'sj' && n === 'sj' && !FREE.includes(me.an)) { if (!me.landed || !/^(j\d|dn|u|wu)$/.test(me.an) || (me.chain || []).includes(n)) return; settle(); me.chain = [...(me.chain || []), n]; aim(); return go(n); } // nối từ đòn thường sang
      if (me.an === 'dn' && me.landed && !(S[n] && S[n].moi)) { me.an = 'sj'; try { return goc(n); } finally { if (me.an === 'sj') me.an = 'dn'; } } // sau đòn S+J mới nối chiêu như S+J cũ
      const m = S[n]; if (!m || !m.moi || me.bkx) return goc(n); if (n === 'dn' && !FREE.includes(me.an)) return;
      if (me.axeOut || me.away) return; // rìu, cầu, giáo còn đang bay
      const free = FREE.includes(me.an), khong = KHONG.includes(n);
      if (khong && free) { me.nku = me.nki = 0; me.vy = 8.4; go('jump'); } // nút bấm ở trang xem: tự nhảy rồi ra chiêu
      if (khong) { if (me.an !== 'jump' || (n === 'ku' ? me.nku >= 2 : me.nki >= 1)) return; } // một lần rời đất: hai K+U, một K+I
      else if (!free && !(me.landed && (/^(j\d|sj|dn|u|wu|su|u2|u3|yank|swing|shock|khien|phan)$/.test(me.an)) && !(me.chain || []).includes(n))) return;
      if (me.en < m.gia) return say(m.gia > 100 ? 'Cần đủ ' + m.gia / 100 + ' vạch' : 'Chưa đủ năng lượng', 50);
      if (m.chan && m.chan(me)) return;
      me.en -= m.gia; me.ult = free || khong ? 1 : .85; if (me.phase) me.phase = 0;
      if (!free && !khong) { settle(); me.chain = [...(me.chain || []), n]; } aim();
      if (khong) { me[n === 'ku' ? 'nku' : 'nki'] = (me[n === 'ku' ? 'nku' : 'nki'] || 0) + 1; me.vy = me.alt < 70 ? 7.2 : 3.2; }
      go(n);
    }
  };
  const foe = a => a === dm ? me : dm;
  { const f0 = fire; fire = function (a, e) { B.trong(a.an, () => { f0(a, e); if (e && e.fn) e.fn(a); }); }; } // khung nào có { fn } thì chạy hàm đó, sau các sự kiện cũ

  /* ---------- GỌN: chỉ chiêu có phím I (i, wi, si, vi, ki, qz) và biến hình được bày hiệu ứng lớn ----------
   * Mỗi hiệu ứng nhớ nó sinh ra từ chiêu nào (f.goc). Chiêu còn lại (J, U, W+U, S+U, K+J, K+U, lướt...) thì:
   *   không vòng sóng, tia nổ, nền tối, chớp trắng, âm bản, nứt đất, đá văng; rung và zoom rất nhẹ; bụi, tàn lửa ít lại; dấu trúng đòn là một chớp nhỏ.
   * Chỉ đổi phần nhìn: sát thương, khung khựng, chỗ đứng vẫn như cũ. Trong chieu.js, moves.js muốn biết đang gọn hay không thì hỏi BOPHIM.gon(). */
  const GON = /^(j\d|jr|sj|dn|vat|wj|kj|kjl|pc|u|u2|u3|uht|khien|yank|wu|swing|su|su2|shock|sr|phan|ku|dash|gq|cs|dodge|chase|goi)$/, BO = { t: 0, life: 0, draw() { } };
  let goc = null, trongVa = 0, duocVong = 0; // goc: chiêu đang sinh hiệu ứng; trongVa: đang ở trong impact()
  B.gon = () => { const n = goc ?? (typeof me !== 'undefined' && me ? me.an : ''); return GON.test(n) && !cut && !ult; };
  B.chieu = () => goc ?? me.an; // chiêu đang chạy: sân đấu hỏi để tính tầm ngắm
  B.goi = f => { // add() ở viewer.js gọi vào đây
    const n = f.goc = goc ?? (me ? me.an : ''); if (trongVa && f.under && B.gon()) return { ...BO };
    { const v = f.draw; f.draw = t => { const k = goc; goc = n; try { v(t); } finally { goc = k; } }; } // lúc vẽ cũng biết đang là chiêu nào: gọn hay không, ngắm tới đâu
    if (f.tick) { const k = f.tick; f.tick = t => B.trong(n, () => k(t)); } return f;
  };
  B.trong = (n, chay) => { // chạy một đoạn của chiêu n; chiêu cần gọn thì chặn rung, chớp, nền tối, zoom
    const k = goc; goc = n; if (!B.gon()) { try { return chay(); } finally { goc = k; } }
    const s = shake, l = flash, d = dark, tran = /^(j[1-3]|dash|ku)$/.test(n) ? 3 : 5;
    try { return chay(); } finally { shake = Math.max(s, Math.min(shake, tran)); flash = Math.min(flash, l); dark = Math.min(dark, d); goc = k; }
  };
  B.vong = f => { duocVong++; try { f(); } finally { duocVong--; } }; // vòng tròn báo tầm, không phải sóng nổ: cho vẽ
  B.cham = (x, y, r, d, c) => { const M = Array.from({ length: 5 }, (_, i) => [i / 5 * 6.283 + rnd(-.3, .3), rnd(.65, 1.1)]); // dấu trúng đòn gọn: năm gai ngắn quanh một đốm sáng, 8 khung là tắt
    add(8, t => { const k = Math.min(1, (t + 1) / 3), m = 1 - t / 9; for (const [w, q, z] of [[5, '#1a1024', 1.15], [3.4, c, 1], [1.6, '#ffffff', .6]]) { g.fillStyle = q; for (const [a, l] of M) { const L = r * l * k * z * (Math.cos(a) * d > .3 ? 1.5 : 1), u = Math.cos(a), v = Math.sin(a), h = w * m; g.beginPath(); g.moveTo(x - v * h, y + u * h); g.lineTo(x + u * L, y + v * L); g.lineTo(x + v * h, y - u * h); g.fill(); } } }); };
  B.noGon = (x, y, R, P) => { // vụ nổ gọn: một chùm khói lửa nhỏ, 16 khung là tan, không cột sáng, không tia dài
    const r0 = clamp(R * .42, 24, 58), sd = rnd(0, 99), C = Array.from({ length: 6 }, () => [rnd(-4, 4), -rnd(2, 7), rnd(3, 6)]), h = i => { const v = Math.sin(i * 127.1 + sd) * 43758.5; return v - Math.floor(v); };
    const khoi = (r, k) => { g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, z = r * (i % 2 ? .98 + h(i + k) * .3 : .66 + h(i + k) * .22); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * z, y + Math.sin(a) * z); } g.closePath(); };
    add(16, t => { const u = Math.min(1, (t + 1) / 5), v = clamp((t - 5) / 10, 0, 1), k = t >> 2; if (v < 1) { g.save(); if (v > 0) { khoi(r0 * v * 1.02, k + 9); g.rect(x + r0 * 2, y - r0 * 2, -r0 * 4, r0 * 4); g.clip('evenodd'); } for (const [z, c] of [[1.06, P[5]], [1, P[3]], [.72, P[2]], [.42, P[0]]]) { g.fillStyle = c; khoi(r0 * z * (.4 + .6 * u), k); g.fill(); } g.restore(); }
      for (const [vx, vy, z] of C) { const q = Math.max(1, z * (1 - t / 16)); g.fillStyle = P[2]; g.fillRect(Math.round(x + vx * t), Math.round(y + vy * t + .3 * t * t), q, q); } });
  };
  /* vụ nổ mới (shared/no.js): thay phần vẽ của blast(), no(), dome() cho mọi nhân vật; đòn nhóm J vẫn gọn như cũ vì các lớp thay() bên dưới bọc ngoài */
  if (window.NO) {
    const dangNo = () => me.form === 2 && (typeof isAdam === 'function' && isAdam() || typeof HINH !== 'undefined' && HINH) ? 3 : me.form; // Gia Tuấn dạng 2 có hai giấc mơ: siêu nhân (2) và Adam (3)
    const cuNo = B.no, M = B.vuNo = window.NO.gan({ g: () => g, add: (...a) => add(...a), T: () => T, cuoi: () => fx[fx.length - 1], id: () => B.id, form: () => dangNo(), canh: () => !!(ult || cut), pal: typeof PAL !== 'undefined' ? PAL : null,
      rung(R, x, y, o, P) { shake = Math.max(shake, clamp(R / 5, 12, 42) | 0); punch(clamp(R / 1300, .05, .18), 20, x, y); if (R >= 140 && !o.im && typeof inv === 'function') inv(3); if (typeof burstFx === 'function') thud(clamp(R / 140, .5, 1)); if (!o.air && !o.dy) { crack(x, true, typeof burstFx === 'function' ? P[2] : undefined) } } });
    if (typeof debris === 'function') { const cu = debris; debris = (x, ...a) => { if (!M.vua(x)) cu(x, ...a); }; } // vụ nổ đã có mảnh văng riêng
    B.no = (x, k, c1 = '#dff2ff', c2 = '#3a78c0', o) => { shake = Math.max(shake, 8 + 12 * k); punch(.03 + .04 * k, 10, x, GY - 40); crack(x, k > .7); M.dat(x, k, c1, c2, o); };
    if (typeof blast === 'function' && typeof FXM === 'undefined') { const cu = blast; blast = (x, y, R, P, o = {}) => o.lite ? cu(x, y, R, P, o) : M.blast(x, y, R, P || PAL.chu, o); } // KhoaX: blast là thiên thạch cắt từ clip, để nguyên
    /* bung(x, y, cỡ, màu, chất nổ, o): gọi thẳng một vụ nổ. Màu: bảng sáu bậc hoặc [sáng, đậm]; chất nổ xem KIEU trong no.js. Chỉ có hình và tiếng, rung với sát thương chiêu tự lo */
    B.bung = (x, y, R, P, k, o = {}) => M.no(x, y, R, P.length > 3 ? P : window.NO.bang2(P[0], P[1]), k || window.NO.kieuCua(B.id, dangNo()), o);
    if (typeof burstFx === 'function' && typeof bui !== 'undefined' && typeof sat === 'function') { const cu = burstFx; burstFx = (x, y, r, c = '#ffffff') => { if (r < 110) return cu(x, y, r, c); M.no(x, y, r * .85, window.NO.bang2(c, c === '#ff3b4a' ? '#7a0c1a' : '#b07a20'), 'kim', { air: y < GY - 60 }); }; } // Hồ Bố
    if (typeof dome === 'function' && typeof VOLT !== 'undefined') { const cu = dome; dome = (x, r, life, form) => { cu(x, r, life, form); M.no(x, GY - 40, r * .8, window.NO.bang2(VOLT[form].m, VOLT[form].d), 'set'); }; }
  }
  if (!B.bung) B.bung = () => { };
  /* tiếng: code của từng nhân vật tự tạo tiếng bằng sóng điện tử, ở đây đổi hết sang tiếng thu thật của shared/am.js */
  if (window.AM && AM.dam) {
    const keu = (n, v = 1, p = 1) => { if (!window.DBG_HOLD && !(typeof stats !== 'undefined' && stats)) AM.play(n, { v, p, x: me ? me.x : 400 }); };
    if (typeof thud === 'function' && thud.length < 3) thud = (k = .5, zap) => { if (window.DBG_HOLD || typeof stats !== 'undefined' && stats) return; AM.dam(k, me ? me.x : 400); if (zap) keu('set', .6); };
    if (typeof whoosh === 'function') whoosh = () => keu('vut', .8);
    if (typeof zapSfx === 'function') zapSfx = (k = .5) => B.id === 'khoa' ? keu('h_loi', .8) : B.id === 'khoax' ? keu('h_sao', .8) : k > .75 && B.id === 'khoi' ? keu('setto', .75) : keu(B.id === 'khoi' ? 'set' : 'zap', .5 + k * .5);
    if (typeof hum === 'function') hum = () => keu('um', .9);
    if (typeof slapSfx === 'function') slapSfx = () => keu('h_tat', .9);
    if (typeof keySfx === 'function') keySfx = () => keu('phim', .8);
    if (typeof crackSfx === 'function') crackSfx = (v = .5) => keu('rac', .5 + v * .6);
    if (typeof lub === 'function') lub = (k = .5) => keu('tim', .7 + k * .4, 1 + k * .15);
    if (typeof roarSfx === 'function') roarSfx = (v = .8) => keu('gam', Math.min(1, .5 + v * .6));
    if (typeof waterSfx === 'function') waterSfx = (p = 1) => keu('nuocnhe', .9, p);
    if (typeof burstSfx === 'function') burstSfx = () => keu(me && me.form === 1 ? 'nuocto' : 'keng', .9);
    if (typeof swingSfx === 'function') swingSfx = (p = 1) => keu('vungto', .9, p);
    if (typeof heavySfx === 'function') heavySfx = (p = 1) => keu('chemto', 1, p);
    if (typeof sfx === 'function') { const T_ = { yell: 'bup', yellBig: 'vut', rev: 'xehoi', phut: 'phut', pop: 'bup', bonk: 'bop', bonkBig: 'bopto' }; sfx = n => { if (typeof muted === 'undefined' || !muted) keu(T_[n] || 'bup', n === 'bonkBig' ? 1 : .85); }; }
  }
  const thay = (cu, moi) => (...a) => B.gon() ? moi(cu, ...a) : cu(...a), KO = () => { }, it = (n, k, min = 2) => Math.max(min, Math.round(n * k));
  if (typeof impact === 'function') impact = (f => (...a) => { trongVa++; try { return f(...a); } finally { trongVa--; } })(impact);
  if (typeof impactStar === 'function') impactStar = thay(impactStar, (f, x, y, r, d, c) => B.cham(x, y, clamp(r * .45, 13, 30), d, c));
  if (typeof burstFx === 'function') power = thay(power, (f, x, y, dmg, form) => { thud(clamp(dmg / 110, .1, .7)); if (B.mau && B.mau[form]) B.cham(x, y, clamp(14 + dmg * .12, 16, 30), me.face, B.mau[form]); });
  if (typeof punch === 'function') punch = thay(punch, (f, k, ...a) => f(Math.min(k * .4, .02), ...a));
  if (typeof dust === 'function') dust = thay(dust, (f, x, y, n = 10, d = 0, s = 7) => f(x, y, Math.min(4, it(n, .35)), d, Math.min(s, 6)));
  if (typeof ring === 'function') ring = (f => (x, y, r, ...a) => { if (r <= 22 || duocVong || !B.gon()) f(x, y, r, ...a); })(ring);
  if (typeof crack === 'function') crack = thay(crack, KO);
  if (typeof debris === 'function') debris = thay(debris, KO);
  if (typeof burstFx === 'function') burstFx = thay(burstFx, KO);
  if (typeof streaks === 'function') streaks = thay(streaks, KO);
  if (typeof invert === 'function') invert = thay(invert, KO);
  if (typeof negate === 'function') negate = thay(negate, KO);
  if (typeof kickArc === 'function') focus = thay(focus, KO);
  if (typeof impactFrame === 'function') impactFrame = thay(impactFrame, KO);
  if (typeof rushLines === 'function') rushLines = thay(rushLines, KO);
  if (typeof lavaCrack === 'function') lavaCrack = thay(lavaCrack, KO);
  if (typeof crackle === 'function') crackle = thay(crackle, KO);
  if (typeof scorch === 'function') scorch = thay(scorch, KO);
  if (typeof rageWave === 'function') rageWave = thay(rageWave, KO);
  if (typeof stamp1 === 'function') stamp1 = thay(stamp1, KO);
  if (typeof jolt === 'function') jolt = thay(jolt, (f, z, an, amp, ms) => f(z * .25, an, amp * .3, ms));
  if (typeof hitMark === 'function') hitMark = thay(hitMark, (f, x, y, r, ...a) => f(x, y, Math.min(r, 40), ...a));
  if (typeof hitSam === 'function') hitSam = thay(hitSam, (f, x, y, a, dmg, form) => f(x, y, a, Math.min(dmg, 38), form));
  if (typeof hitGio === 'function') hitGio = thay(hitGio, (f, x, y, a, dmg, form) => f(x, y, a, Math.min(dmg, 38), form));
  if (typeof hitLoi === 'function') hitLoi = thay(hitLoi, (f, x, y, a, dmg) => f(x, y, a, Math.min(dmg, 38), 0));
  if (typeof hotStar === 'function') hotStar = thay(hotStar, (f, x, y, lv, d) => f(x, y, Math.min(lv, 1), d));
  if (typeof sparks === 'function') sparks = thay(sparks, (f, x, y, c, n = 9) => f(x, y, c, it(n, .5, 3)));
  if (typeof embers === 'function') embers = thay(embers, (f, x, y, n = 8, ...a) => f(x, y, it(n, .4), ...a));
  if (typeof smoke === 'function') smoke = thay(smoke, (f, x, y, n = 4, ...a) => f(x, y, it(n, .4), ...a));
  if (typeof darkSmoke === 'function') darkSmoke = thay(darkSmoke, (f, x, y, n, ...a) => f(x, y, it(n, .4), ...a));
  if (typeof drops === 'function') drops = thay(drops, (f, x, y, n, ...a) => f(x, y, it(n, .5), ...a));
  if (typeof stardust === 'function') stardust = thay(stardust, (f, x, y, n, ...a) => f(x, y, it(n, .4), ...a));
  if (typeof blast === 'function') blast = thay(blast, (f, x, y, R, P, o = {}) => { if (typeof burstFx === 'function') thud(clamp(R / 140, .4, .8)); B.noGon(x, y, R * (o.lite ? .75 : 1), P || PAL.chu); });
  if (typeof xichDat === 'function') { xichDat = thay(xichDat, KO); rubble = thay(rubble, KO); }
  if (typeof sealMark === 'function') sealMark = thay(sealMark, KO);
  { const no0 = B.no; B.no = (x, k, ...a) => B.gon() ? dust(x, GY, 8) : no0(x, k, ...a); } // nổ mặt đất: chiêu gọn chỉ còn chút bụi
  if (typeof tear === 'function') tear = thay(tear, KO);
  if (typeof callout3 === 'function') callout3 = thay(callout3, KO);
  if (typeof beam === 'function') { beam = thay(beam, (f, x, w, l, ...a) => f(x, Math.min(w * .3, 9), Math.round(l * .6), ...a)); dome = thay(dome, KO); spikes = thay(spikes, (f, x, d, n, st, h, k) => f(x, d, Math.ceil(n * .5), st, h * .5, k)); }
  if (typeof starburst === 'function') starburst = thay(starburst, (f, x, y, r, n = 18, ...a) => f(x, y, r * .55, it(n, .6), ...a));
  if (typeof portalFx === 'function') portalFx = thay(portalFx, (f, x, y, r, l) => f(x, y, r * .7, l));
  if (typeof inkSplash === 'function') { inkSplash = thay(inkSplash, (f, x, y, d, n, c) => f(x, y, d, it(n, .3), c)); cutLine = thay(cutLine, (f, x, y, d, l, c) => f(x, y, d, l * .38, c)); }
  { const a0 = act; act = function (n) { return B.act(n, a0); }; }
  for (const L of [typeof M1 !== 'undefined' && M1, typeof M2 !== 'undefined' && M2]) if (L) for (const m of L) { // bảng nút ở trang xem ghi theo phím mới
    if (m[1] === 'tf') m[0] = 'J+K'; if (m[1] === 'qz') m[0] = 'W+I'; if (m[1] === 'wi' && L === M1) m[0] = 'S+I';
  }
  for (const S of [typeof A1 !== 'undefined' && A1, typeof A2 !== 'undefined' && A2, typeof A3 !== 'undefined' && A3]) { B.lamJ(S); B.coVat(S); }
  for (const L of [typeof M1 !== 'undefined' && M1, typeof M2 !== 'undefined' && M2, typeof M3 !== 'undefined' && M3]) if (L) L.push(['J+L', 'vat', 'Vật (phá thủ)']);
  return B;
})();
