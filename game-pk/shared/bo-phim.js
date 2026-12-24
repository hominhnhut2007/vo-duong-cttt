/* Bộ phím chung cho mọi nhân vật, và khung để thêm chiêu (nạp ngay sau viewer.js, chạy trong khung riêng của từng nhân vật).
 *   J+K cùng lúc: biến hình        W+I: dạng 1 là tuyệt chiêu 3 vạch (vi), dạng 2 và 3 là chiêu 1 vạch (wi)
 *   S+I: dạng 1 là chiêu 1 vạch (wi), dạng 2 và 3 là đại tuyệt chiêu (si)
 *   K rồi U (ku): chiêu trên không, miễn phí     K rồi I (ki): bổ nhào, 1 vạch
 * Chiêu mới của từng người nằm ở <nhân vật>/chieu.js, đăng ký bằng BOPHIM.them(bảng chiêu, {...}).
 * Sát thương trong chieu.js ghi thẳng bằng số máu mất (thanh 1000), BOPHIM.trung tự chia hệ số cân bằng của nhân vật. */
const BOPHIM = (() => {
  const KHONG = ['ku', 'ki'], last = { J: -99, K: -99, U: -99, I: -99 };
  const B = {
    hs: [1, 1, 1], // hệ số cân bằng của nhân vật theo dạng, xem power() ở dau/arena.js
    GAN: 7, // J và K cách nhau tối đa chừng này khung thì tính là bấm cùng lúc
    P(set, n, i = 0, o = {}) { const k = set[n].k[Math.min(i, set[n].k.length - 1)]; return { ...k[1], ...o }; }, // mượn dáng đã đúng khớp của chiêu có sẵn
    /* them(dang, {...}): dang 1, 2, 3 ứng với A1, A2, A3 (Gia Tuấn: 3 là giấc mơ Adam). gia: giá năng lượng, bỏ trống thì ku 0, vi 300, còn lại 100 */
    them(dang, moves) {
      const set = dang === 1 ? A1 : dang === 2 ? A2 : A3, ds = dang === 1 ? typeof M1 !== 'undefined' && M1 : dang === 2 ? typeof M2 !== 'undefined' && M2 : typeof M3 !== 'undefined' && M3;
      for (const n in moves) {
        const m = moves[n]; m.moi = 1; m.gia = m.gia ?? (n === 'ku' ? 0 : n === 'vi' ? 300 : 100); set[n] = m;
        if (ds) ds.push([{ ku: 'K+U', ki: 'K+I', vi: 'W+I' }[n] || (dang === 1 ? 'S+I' : 'W+I'), n, m.n + (m.gia ? ` (${m.gia / 100} vạch)` : '')]);
      }
    },
    nguc: (v = foe()) => [v.x, GY - 104 - (v.alt || 0)],
    foe: () => foe(),
    on: (a, n) => a.an === n && !over,

    /* đòn trúng: d là số máu mất. Trả về 1 nếu trúng thật (địch không né, không đỡ hụt) */
    trung(a, d, o = {}) {
      const l = a.landed, f = a.face, v = foe(a); a.landed = 0; if (o.tu !== undefined && v.x !== o.tu) a.face = v.x > o.tu ? 1 : -1; // o.tu: đòn nổ từ điểm này, hất ra hai phía
      hurt(a, [d / (B.hs[a.form - 1] || 1), o.range || 9999, o.kb || 0, o.kind || 0, 1], o.tag || 0, 1);
      a.face = f; const ok = a.landed; a.landed = l || ok; return ok;
    },
    gan: (x, w, h = 170, v = foe()) => Math.abs(v.x - x) < w && (v.alt || 0) < h && v.hp > 0,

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
        if ((!da || o.xuyen) && Math.abs(cx - x) < r + 26 && Math.abs(cy - y) < r + 74 && v.hp > 0) { if (!da) { da = 1; o.trung && o.trung(x, y); if (!o.xuyen) { het = 1; return; } } }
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

    /* giữ địch trong dáng trúng đòn khi đang bị trói, bị cuốn */
    giu(v) { if (v.hp > 0 && !['hit', 'lose', 'win'].includes(v.an)) v.play('hit'); v.vy = 0; },
    /* tên tuyệt chiêu đóng xuống giữa màn */
    ten(s, c1, c2) { add(54, t => { const k = t < 7 ? 1 + (1 - t / 7) ** 2 * 1.8 : 1, A = g.globalAlpha; g.save(); g.globalAlpha = A * Math.min(1, t / 4, (54 - t) / 9); g.translate(400 + (t > 6 && t < 14 ? (t % 2 ? 3 : -3) : 0), 118); g.transform(k, 0, -.12 * k, k, 0, 0); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 46px "Arial Black","Segoe UI",sans-serif'; for (const [w, c] of [[15, '#0c0714'], [7, c2]]) { g.lineWidth = w; g.strokeStyle = c; g.strokeText(s, 0, 0); } g.fillStyle = c1; g.fillText(s, 0, 0); g.restore(); }); },

    /* nhấn phím chiêu. K: phím nào đang giữ {W, S, J, K}; act, jump: hàm ra chiêu và nhảy của nơi gọi */
    nut(k, K, act, jump) {
      const f = me.form, S = me.set(), sw = !!(f === 2 && B.doiSU), t0 = { ...last }, up = K.W, dn = K.S; last[k] = T;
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
      if (k === 'J') return act(dn ? (sw ? 'su' : 'sj') : 'j');
      if (k === 'U') act(troi && S.ku && !(B.wuTroi && f === 2 && up) ? 'ku' : up ? 'wu' : dn ? (sw ? 'sj' : 'su') : 'u');
      if (k === 'I') act(troi && S.ki ? 'ki' : dn ? (f === 1 ? 'wi' : 'si') : up ? (f === 1 ? 'vi' : 'wi') : 'i');
      last.gia = Math.max(0, e0 - me.en);
    },
    act(n, goc) {
      if (cut || over || ult) return; const S = me.set();
      if (n === 'tf' || n === 'cap') { if (me.an === 'j1' && me.t < 9 || me.an === 'jump' && me.t < 12) { me.alt = me.vy = 0; me.play('idle'); } return goc(n); }
      if (n === 'vi' && !S.vi) n = S.qz ? 'qz' : 'wi'; if (n === 'wi' && !S.wi) n = 'i';
      const m = S[n]; if (!m || !m.moi || me.bkx) return goc(n);
      if (me.axeOut || me.away) return; // rìu, cầu, giáo còn đang bay
      const free = FREE.includes(me.an), khong = KHONG.includes(n);
      if (khong && free) { me.nku = me.nki = 0; me.vy = 8.4; go('jump'); } // nút bấm ở trang xem: tự nhảy rồi ra chiêu
      if (khong) { if (me.an !== 'jump' || (n === 'ku' ? me.nku >= 2 : me.nki >= 1)) return; } // một lần rời đất: hai K+U, một K+I
      else if (!free && !(me.landed && (/^(j\d|sj|u|wu|su)$/.test(me.an)) && !(me.chain || []).includes(n))) return;
      if (me.en < m.gia) return say(m.gia > 100 ? 'Cần đủ ' + m.gia / 100 + ' vạch' : 'Chưa đủ năng lượng', 50);
      if (m.chan && m.chan(me)) return;
      me.en -= m.gia; me.ult = free || khong ? 1 : .85; if (me.phase) me.phase = 0;
      if (!free && !khong) { settle(); me.chain = [...(me.chain || []), n]; } aim();
      if (khong) { me[n === 'ku' ? 'nku' : 'nki'] = (me[n === 'ku' ? 'nku' : 'nki'] || 0) + 1; me.vy = me.alt < 70 ? 7.2 : 3.2; me.fly = 0; }
      go(n);
    }
  };
  const foe = a => a === dm ? me : dm;
  { const f0 = fire; fire = function (a, e) { f0(a, e); if (e && e.fn) e.fn(a); }; } // khung nào có { fn } thì chạy hàm đó, sau các sự kiện cũ
  { const a0 = act; act = function (n) { return B.act(n, a0); }; }
  for (const L of [typeof M1 !== 'undefined' && M1, typeof M2 !== 'undefined' && M2]) if (L) for (const m of L) { // bảng nút ở trang xem ghi theo phím mới
    if (m[1] === 'tf') m[0] = 'J+K'; if (m[1] === 'qz') m[0] = 'W+I'; if (m[1] === 'wi' && L === M1) m[0] = 'S+I';
  }
  return B;
})();
