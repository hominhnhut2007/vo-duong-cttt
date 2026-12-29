/* Vụ nổ chung cho mọi nhân vật. arena.js và trang xem riêng nạp file này trước; bo-phim.js nối blast(), no(), dome() của từng người vào đây.
 *   NO.gan(API) -> { blast(x, y, R, P, o), dat(x, k, c1, c2) }   API: các hàm vẽ và rung của nhân vật
 * Thân vụ nổ là một trường nhiệt thật: vài chục cuộn khí bung ra, nguội dần, bốc lên; mỗi ô 2 px tô theo nhiệt độ (trắng, vàng, cam, khói) có khối sáng tối và tan lỗ chỗ.
 * kieu quyết định chất nổ, xem KIEU: lua (lửa, khói), hu (hút vào rồi bung), set (điện), bang (băng), nuoc, loi (khối lỗi), khoi (khối rubik), hoa, sao, nang (mặt trời), dat (đất cát), muc (mực), kim (kim loại), nam (nấm hạt nhân).
 * Chỉ để nhìn: không đụng sát thương, không gọi Math.random (lệch số ngẫu nhiên là lệch trận online), và chỉ tính khi được vẽ. Cỡ vẽ không vượt vùng trúng 160 px, trừ cảnh ultimate. */
window.NO = (() => {
  const W = 800, H = 450, GY = 412, HW = W / 2, HH = H / 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => 1 - (1 - k) ** 3;
  const LC = document.createElement('canvas'); LC.width = HW; LC.height = HH; const L = LC.getContext('2d'); // lớp nửa độ phân giải, cùng cỡ điểm ảnh với hiệu ứng cũ
  const FC = document.createElement('canvas'), F = FC.getContext('2d'); let IM = null, DEN = null, NHI = null; // trường nhiệt: mật độ và nhiệt
  const N = 128, NZ = new Float32Array(N * N); // mây nhiễu lặp kín mép
  { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (const [c, a] of [[8, .5], [16, .28], [32, .15], [64, .07]]) { const G = Float32Array.from({ length: c * c }, r), b = N / c; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / b, v = y / b, i = u | 0, j = v | 0, p = u - i, q = v - j, sp = p * p * (3 - 2 * p), sq = q * q * (3 - 2 * q), g = (m, n) => G[(n % c) * c + m % c]; NZ[y * N + x] += a * ((g(i, j) * (1 - sp) + g(i + 1, j) * sp) * (1 - sq) + (g(i, j + 1) * (1 - sp) + g(i + 1, j + 1) * sp) * sq); } } }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, u32 = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, tron = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), hex = a => '#' + a.map(v => v.toString(16).padStart(2, '0')).join('');

  /* khoi: phần khói còn lại sau lửa (0 là tan sạch, để lại vỏ rỗng). boc: bốc lên. tan: số tàn. manh: kiểu mảnh. hut: khung hút vào trước khi bung. ro: độ xé mép. bong: nấm */
  const KIEU = {
    lua: { khoi: 1, boc: 1, tan: 26, manh: 'da', ro: .55 }, nam: { khoi: 1, boc: 1.3, tan: 30, manh: 'da', ro: .5, bong: 1 }, dat: { khoi: 1, boc: .35, tan: 8, manh: 'da', ro: .6, xam: .75 },
    hu: { khoi: .25, boc: .3, tan: 22, manh: 'gai', ro: .85, hut: 4 }, set: { khoi: .12, boc: .2, tan: 24, manh: 'gai', ro: .9, dien: 1 }, bang: { khoi: .3, boc: .15, tan: 14, manh: 'bang', ro: .75, bang: 1, be: .72 },
    nuoc: { khoi: .2, boc: -.3, tan: 20, manh: 'giot', ro: 1.15, cot: 1, be: .7 }, loi: { khoi: 0, boc: 0, tan: 12, manh: 'o', ro: .3, o: 1 }, khoi: { khoi: .5, boc: .5, tan: 14, manh: 'khoi', ro: .5 },
    hoa: { khoi: .35, boc: .4, tan: 14, manh: 'canh', ro: .5 }, sao: { khoi: .3, boc: .3, tan: 26, manh: 'sao', ro: .8, hut: 3 }, nang: { khoi: .35, boc: .8, tan: 30, manh: 'gai', ro: .5, ngon: 1 },
    hung: { khoi: .35, boc: .3, tan: 30, manh: 'sao', ro: .7, ngon: 1 }, tao: { khoi: .15, boc: -.15, tan: 18, manh: 'tao', ro: 1, be: .85 },
    muc: { khoi: 1, boc: .4, tan: 10, manh: 'giot', ro: .95, xam: .1 }, kim: { khoi: .8, boc: .6, tan: 34, manh: 'kim', ro: .55 }
  };
  /* chất nổ theo nhân vật và dạng; blast() của người có nhiều bảng màu thì chọn theo bảng màu, xem kieuCua */
  const CUA = { khuong: ['hu', 'hu'], thac: ['nuoc', 'nuoc', 'nang'], nhut: ['kim', 'kim'], long: ['muc', 'hu'], rage: ['dat', 'lua'], khoi: ['set', 'set'], tuan: ['khoi', 'hung', 'hoa'], khoa: ['loi', 'loi'], khoax: ['sao', 'hu'], nhiem: ['lua', 'set'], apollo: ['lua', 'nang', 'nuoc'], aa: ['lua', 'set'], nguyen: ['nuoc', 'hu'] };
  const THUMUC = { 'duy-khuong': 'khuong', 'diep-thac': 'thac', 'minh-nhut': 'nhut', 'nhat-minh': 'long', 'silent-ragebaiter': 'rage', 'le-khoi': 'khoi', 'gia-tuan': 'tuan', 'anh-khoa': 'khoa', 'khoa-x': 'khoax', 'nhiem': 'nhiem', 'apollo': 'apollo', 'a-a': 'aa', 'nguyen-nguyen': 'nguyen' };
  const TRANG = location.pathname.split('/').slice(-2)[0];
  function kieuCua(id, form, P, PAL) {
    if (PAL && P) { if (id === 'tuan') return P === PAL.rub ? 'khoi' : P === PAL.fire ? 'lua' : P === PAL.hero ? 'hung' : P === PAL.apple ? 'tao' : 'hoa'; if (id === 'apollo') return P === PAL.volt ? 'set' : P === PAL.ice ? 'bang' : P === PAL.sun ? 'nang' : P === PAL.bien ? 'nuoc' : 'lua'; if (id === 'aa') return P === PAL.nguyen ? 'nam' : P === PAL.set ? 'set' : P === PAL.vang ? 'nang' : P === PAL.lua ? 'lua' : 'set'; }
    const c = CUA[id || THUMUC[TRANG]] || ['lua']; return c[Math.min(form || 1, c.length) - 1];
  }
  const bang2 = (c1, c2) => { const a = rgb(c1), b = rgb(c2), s = v => v[0] * .3 + v[1] * .59 + v[2] * .11, [l, d] = s(a) >= s(b) ? [a, b] : [b, a], T = [255, 255, 255]; return [hex(tron(l, T, .85)), hex(tron(l, T, .5)), hex(l), hex(tron(l, d, .55)), hex(d), hex(tron(d, [8, 5, 14], .72))]; }; // hai màu của no() thành bảng sáu bậc

  /* ---------- dựng một vụ nổ ---------- */
  let dem = 1;
  function tao(x, y, R, P, k, o) {
    let s = (dem = dem * 48271 % 2147483647) || 1; const r = (a = 0, b = 1) => a + (s = s * 16807 % 2147483647) / 2147483647 * (b - a), K = KIEU[k], air = o.air, B = [], to = clamp(R / 110, .55, 1.7), h0 = K.hut && R > 70 ? K.hut : 0;
    const them = (ox, oy, dx, dy, z, w, nong, song) => B.push({ ox, oy, dx, dy, z, w: w + h0, nong, song, l: r(-.5, .5), b: r(.6, 1.2) });
    const chum = (cx, cy, q, n, w0, nong) => { for (let i = 0; i < n; i++) { const a = r(0, 6.283), d = Math.sqrt(r()); them(cx, cy, Math.cos(a) * d * q * .74, Math.sin(a) * d * q * (air ? .74 : .62) - (air ? 0 : q * .16), q * r(.2, .36) * Math.min(1, (170 / R) ** .5) * (1.2 - d * .45), w0 + d * 2.5 + r(0, 1.5), nong - d * .5 + r(-.1, .1), r(.62, 1)); } };
    chum(0, 0, R * (K.be || 1), 20 + 16 * to + Math.max(0, R - 170) * .5 | 0, 0, 1.3); if (R > 95) for (let i = 0; i < 3 + (R > 140) * 2; i++) { const a = air ? r(0, 6.28) : r(-2.9, -.25), d = R * r(.45, .66); chum(Math.cos(a) * d, Math.sin(a) * d * .8, R * r(.26, .4), 7, 5 + i * 3.5 + r(0, 2), 1.45); } // nổ phụ nối theo
    const nam = K.bong || o.up && K.khoi === 1, dinh = Math.min(y - 40, R * 1.55);
    if (nam) { for (let i = 0; i < 14; i++) { const u = i / 13; them(r(-1, 1) * R * .1, 0, r(-1, 1) * R * .1, -dinh * u, R * r(.13, .2), 3 + u * 9, 1.1 - u * .25, r(.8, 1)); } for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, c = Math.cos(a); them(0, -dinh * .55, c * R * .52, -dinh * .45 + Math.sin(a) * R * .17 + Math.abs(c) * R * .12, R * r(.17, .27), 9 + r(0, 4), 1.15 - Math.abs(c) * .4, r(.85, 1)); } }
    const goc = () => air ? r(0, 6.283) : r(-3.02, -.12);
    return {
      x, y, R, P, k, K, air, h0, B, to, o, sd: r(0, 999), nam, L: Math.round((K.khoi > .7 ? 46 : 36) + 10 * to) + h0 + (nam || o.up ? 12 : 0) + (o.lau || 0),
      MANH: Array.from({ length: Math.round((R > 60 ? 7 : 4) + 7 * to) }, () => { const a = goc(), v = r(.045, .1) * R + 2.5; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.15 - 1.5, z: r(3.5, 8) * Math.sqrt(to), q: r(-.4, .4), a: r(0, 6), c: r() * 6 | 0, w: r(0, 2) }; }),
      TAN: Array.from({ length: Math.round(K.tan * to) }, () => { const a = goc(), v = r(.05, .16) * R + 3; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: r(1.2, 3), m: r(.45, 1), b: r() }; }),
      TIA: Array.from({ length: 13 }, (_, i) => [i / 13 * 6.283 + r(-.2, .2), r(.75, 1.25), r(.035, .09)]), GAY: Array.from({ length: 7 }, (_, i) => [i / 7 * 6.283 + r(-.3, .3), r(.45, 1.05), r(.86, 1.12)]),
      BUI: air ? [] : Array.from({ length: 16 + 14 * to | 0 }, (_, i) => [i % 2 ? 1 : -1, r(.3, 1.12), r(5, 12) * to, r(0, 4), r(.4, 1.5)]), NUT: Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + r(-.25, .25), D = [[0, 0]]; let d = 0; for (let j = 0; j < 4; j++) { d += R * r(.13, .25); const n = a + r(-.4, .4); D.push([Math.cos(n) * d, Math.sin(n) * d * .13]); } return D; })
    };
  }

  /* ---------- trường nhiệt ---------- */
  let cham = 0; // máy yếu: đo giờ vẽ, chậm quá thì tự tăng cỡ ô
  function than(e, t) {
    const { x, y, R, K, P } = e, c = cham > 7 ? 3 : 2, mx = R * 1.42 + 8, my1 = e.nam ? Math.min(y - 40, R * 1.55) + R * .5 : R * 1.5, x0 = Math.floor((x - mx) / c), y0 = Math.floor(Math.max(-8, y - my1) / c), x1 = Math.ceil((x + mx) / c), y1 = Math.ceil((e.air ? Math.min(y + R * 1.25, H) : GY + 3) / c), w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
    if (!DEN || DEN.length < w * h) { DEN = new Float32Array(w * h); NHI = new Float32Array(w * h); } const n = w * h; DEN.fill(0, 0, n); NHI.fill(0, 0, n);
    const Lf = e.L - e.h0; let co = 0;
    for (const b of e.B) {
      const q = t - b.w; if (q < 0) continue; const gia = q / ((Lf - b.w + e.h0) * b.song); if (gia >= 1) continue; const u = 1 - Math.exp(-q * .3), ep = !e.bien ? 1 : b.ox + b.dx < 0 ? clamp((x - e.bien[0] - 8) / (R * 1.08), .3, 1) : clamp((e.bien[1] - x - 8) / (R * 1.08), .3, 1), z = b.z * (.5 + .5 * ep) * (.3 + .7 * Math.min(1, u * 1.3) + gia * .3) * (1 - Math.max(0, (gia - .5) / .5) ** 2); if (z < 2) continue;
      const nh = Math.max(0, b.nong - (q * .036 + (K.khoi > .7 ? Math.max(0, q - 9) * .03 : 0))); if (nh < .32 && K.khoi < .5 && gia > .45 + K.khoi) continue;
      const cx = (x + (b.ox + b.dx * u + b.l * q * .4) * ep) / c - x0, cy = (y + b.oy + b.dy * u - K.boc * b.b * Math.max(0, q - 4) * R * .011) / c - y0, rr = z / c, r2 = rr * rr, a0 = Math.max(0, Math.ceil(cx - rr)), a1 = Math.min(w - 1, cx + rr | 0), b0 = Math.max(0, Math.ceil(cy - rr)), b1 = Math.min(h - 1, cy + rr | 0);
      for (let j = b0; j <= b1; j++) { const dy = j - cy, m = j * w; for (let i = a0; i <= a1; i++) { const dx = i - cx, d = 1 - (dx * dx + dy * dy) / r2; if (d > 0) { const v = d * d; DEN[m + i] += v; NHI[m + i] += v * nh; } } } co = 1;
    }
    if (!co) return;
    if (FC.width < w || FC.height < h) { FC.width = Math.max(FC.width, w); FC.height = Math.max(FC.height, h); IM = null; } if (!IM || IM.width !== w || IM.height !== h) IM = F.createImageData(w, h); const D = new Uint32Array(IM.data.buffer); D.fill(0);
    const xam = K.xam ?? .55, k5 = rgb(P[5]), kh = [tron(k5, [150, 140, 150], .5 * xam + .12), tron(k5, [96, 88, 100], .5 * xam + .05), tron(k5, [44, 38, 50], .4 * xam), k5], M = [...P.slice(0, 5).map(c => u32(rgb(c))), ...kh.map(u32), u32(tron(rgb(P[4]), k5, .48))], gi = t / e.L, o1 = Math.floor(e.sd) % N, len = t * (1.2 + K.boc) | 0, ng = .16 + Math.max(0, gi - .4) * .75, ro = K.ro, bk = K.o ? 5 : 1, MEP = e.bien && Float32Array.from({ length: w }, (_, i) => { const X = (i + x0) * c, d = Math.min(X - e.bien[0], e.bien[1] - X); return d > 46 ? 0 : (1 - Math.max(0, d) / 46) ** 2 * 1.9; }); // sát mép tầm thì khối lửa rách dần, không bị cắt thẳng
    for (let j = 0; j < h; j++) { const m = j * w; for (let i = 0; i < w; i++) {
      const d0 = DEN[m + i]; if (d0 <= 0) continue; const I = i / bk | 0, J = j / bk | 0, a = NZ[((J * bk * 2 + len + o1) & 127) * N + ((I * bk * 2 + o1) & 127)] - .5, b = NZ[((j * 4 + len * 2) & 127) * N + ((i * 4 + o1 * 3) & 127)] - .5, d = d0 + (a * 1.5 + b * .5) * ro; const n1 = MEP ? ng + MEP[i] : ng; if (d < n1) continue;
      const T0 = NHI[m + i] / d0, day = BAY[(j & 3) * 4 + (i & 3)]; let v = (1.12 - T0) * 5.2 - (Math.min(d, 1.6) - .55) * 1.5 * (1 - Math.min(1, gi * 1.7)) - a * 3.4 * ro + day * .75; // bậc màu: 0 nóng nhất
      if (v > 4.6) { // khói: khối tròn sáng phía trên bên trái
        if (gi > .42 && (gi - .42) * 1.9 + day * .9 > .6 + a) continue; const e2 = d0 - (j > 2 && i > 1 ? DEN[m - 3 * w + i - 2] || 0 : 0); v = 6 - e2 * 3.6 + day * .9 - a * 1.6; v = v < 5 ? 5 : v > 7.4 ? 7 : v;
      } else if (v > 2.7 && d0 > ng + .2) { const e2 = d0 - (j > 3 && i > 2 ? DEN[m - 4 * w + i - 3] || 0 : 0); v += -e2 * 2.6 + .1; v = v < 2.6 ? 2.6 : v > 4.5 ? 9 : v; } else if (v > 4.4) v = 4;
      if (d < n1 + .1) v = v < 4.4 ? Math.min(4, v + 1.5) : v > 8.5 ? 9 : 8; D[m + i] = M[v < 0 ? 0 : v + .5 | 0];
    } }
    F.putImageData(IM, 0, 0); L.drawImage(FC, 0, 0, w, h, x0 * c / 2, y0 * c / 2, w * c / 2, h * c / 2);
  }

  /* ---------- từng loại mảnh, vẽ trong lớp nửa độ phân giải (toạ độ sân) ---------- */
  const da = (q, p, c) => { q.fillStyle = c; q.beginPath(); p.forEach(([a, b], i) => i ? q.lineTo(a, b) : q.moveTo(a, b)); q.closePath(); q.fill(); };
  const MANH = {
    da(q, z, P, h) { const p = [[-1, -.3], [-.2, -1], [.9, -.5], [1, .5], [0, 1], [-.8, .6]].map(([a, b]) => [a * z, b * z]); da(q, p, h < .3 ? P[2] : P[5]); da(q, p.map(([a, b]) => [a * .72 - z * .1, b * .72 - z * .12]), h < .15 ? P[0] : h < .4 ? P[3] : '#5a5058'); },
    gai(q, z, P) { da(q, [[-z * 1.9, 0], [0, -z * .55], [z * 1.9, 0], [0, z * .55]], P[3]); da(q, [[-z, 0], [0, -z * .3], [z, 0], [0, z * .3]], P[0]); },
    bang(q, z, P) { da(q, [[-z, z * .2], [-z * .1, -z * 1.4], [z, -z * .1], [z * .3, z]], P[3]); da(q, [[-z * .5, z * .1], [-z * .05, -z], [z * .3, 0]], P[0]); },
    giot(q, z, P) { q.fillStyle = P[4]; q.beginPath(); q.arc(0, 0, z * .8, 0, 7); q.fill(); q.fillStyle = P[2]; q.beginPath(); q.arc(-z * .15, -z * .2, z * .5, 0, 7); q.fill(); },
    o(q, z, P, h, c) { q.rotate(-q._a); q.fillStyle = P[1 + c % 3]; q.fillRect(-z, -z * .7, z * 2, z * 1.4); q.fillStyle = P[0]; q.fillRect(-z, -z * .7, z * .6, z * .5); },
    khoi(q, z, P, h, c, bit) { q.fillStyle = '#140a12'; q.fillRect(-z - 1.5, -z - 1.5, z * 2 + 3, z * 2 + 3); q.fillStyle = bit ? bit[c % bit.length] : P[1 + c % 4]; q.fillRect(-z, -z, z * 2, z * 2); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(-z, -z, z * 2, z * .5); },
    tao(q, z, P, h, c) { if (c % 3) { q.fillStyle = P[4]; q.beginPath(); q.arc(0, 0, z, 0, 3.6); q.fill(); q.fillStyle = '#fff4e0'; q.beginPath(); q.arc(0, 0, z * .74, 0, 3.6); q.fill(); q.fillStyle = '#5a2a10'; q.fillRect(-z * .15, z * .1, z * .35, z * .4); } else { q.fillStyle = '#2a8a38'; q.beginPath(); q.ellipse(0, 0, z * 1.1, z * .5, 0, 0, 7); q.fill(); q.fillStyle = '#9be07a'; q.fillRect(-z * .8, -1, z * 1.6, 1.6); } }, // miếng táo và lá
    canh(q, z, P, h, c, bit) { q.fillStyle = bit ? bit[c % bit.length] : P[1 + c % 3]; q.beginPath(); q.ellipse(0, 0, z * 1.2, z * .55, 0, 0, 7); q.fill(); },
    sao(q, z, P, h, c) { const p = []; for (let i = 0; i < 8; i++) { const a = i * .7854, r = i % 2 ? z * .35 : z * 1.4; p.push([Math.cos(a) * r, Math.sin(a) * r]); } da(q, p, P[c % 3]); },
    kim(q, z, P, h, c) { q.strokeStyle = P[4]; q.lineWidth = z * .7; q.beginPath(); q.ellipse(0, 0, z, z * (c % 2 ? .4 : .9), 0, 0, 7); q.stroke(); q.strokeStyle = P[1]; q.lineWidth = z * .28; q.stroke(); }
  };
  const net = (q, D, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); D.forEach(([a, b], i) => i ? q.lineTo(a, b) : q.moveTo(a, b)); q.stroke(); };
  const h1 = v => { const s = Math.sin(v * 127.1) * 43758.55; return s - Math.floor(s); };

  /* ---------- vẽ một khung ---------- */
  function ve(g, e, t) {
    const { x, y, R, P, K, air, h0, to } = e, t1 = t - h0, sm = g.imageSmoothingEnabled, luc = performance.now();
    if (t1 >= 0 && t1 < 11) { const k = 1 - t1 / 11, q = R * 2.1, z = g.createRadialGradient(x, y, 0, x, y, q); z.addColorStop(0, P[2]); z.addColorStop(.45, P[3] + '66'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalAlpha *= .5 * k; g.globalCompositeOperation = 'lighter'; g.fillStyle = z; g.fillRect(x - q, y - q, q * 2, q * 2); g.restore(); } // sáng hắt lên người và nền
    if (t1 >= 1 && t1 < 9 && R >= 95 && !K.o) { const C = g.canvas, T = g.getTransform(), k = t1 / 9, r = R * (.45 + ease(k) * .75), d = R * .16 * (1 - k); g.save(); g.beginPath(); g.arc(x, y, r + d, 0, 7); g.arc(x, y, Math.max(1, r - d), 0, 7, true); if (!air) { g.clip(); g.beginPath(); g.rect(x - 400, -100, 800, GY + 100); } g.clip(); const X = T.a * x + T.c * y + T.e, Y = T.b * x + T.d * y + T.f, z = 1 + .07 * (1 - k); g.setTransform(z, 0, 0, z, X * (1 - z), Y * (1 - z)); g.drawImage(C, 0, 0); g.restore(); } // sóng nén bẻ cong cảnh phía sau
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.clearRect(0, 0, HW, HH); L.imageSmoothingEnabled = false; L.lineCap = 'butt'; L.lineJoin = 'miter';
    const S = () => L.setTransform(.5, 0, 0, .5, 0, 0), v = (r, a, sq = 1) => [x + Math.cos(a) * r, y + Math.sin(a) * r * sq]; S(); L.save(); if (!air) { L.beginPath(); L.rect(-100, -200, W + 200, GY + 206); L.clip(); }
    if (t < h0) { // hút: vệt sáng dồn về một điểm, lõi đen phình
      const k = t / h0; for (let i = 0; i < 26; i++) { const a = h1(i + e.sd) * 6.283, d = R * (1.05 - k * .7) * (.5 + h1(i * 3 + e.sd) * .6), l = R * .28 * (1 - k * .5); net(L, [v(d, a), v(d + l, a + .12)], 4 - k * 2, i % 3 ? P[2] : P[0]); }
      for (const [z, c] of [[1.35, P[3]], [1.15, P[0]], [.92, '#07040c']]) { L.fillStyle = c; L.beginPath(); L.arc(x, y, R * (.3 - k * .16) * z, 0, 7); L.fill(); }
    } else {
      if (e.o.up && !e.nam) { const w = Math.min(R * .4, e.bien ? Math.max(14, Math.min(x - e.bien[0], e.bien[1] - x) / 1.5) : 999) * Math.min(1, (t1 + 2) / 5) * (1 - clamp((t1 - 14) / 24, 0, 1)); if (w > 1) for (const [z, c] of [[1.3, P[4]], [1, P[3]], [.7, P[2]], [.36, P[0]]]) { const p = []; for (const s of [-1, 1]) for (let j = 0; j <= 14; j++) { const i = s < 0 ? j : 14 - j, u = i / 14; p.push([x + s * w * z * (.55 + u * .45) * (.75 + h1(i + (s > 0 ? 40 : 0) + (t >> 1) * 5 + z) * .5), -20 + u * (GY + 20)]); } da(L, p, c); } } // cột sáng
      if (K.ngon) for (let i = 0; i < 12; i++) { const a = i * .5236 + e.sd, u = ease(Math.min(1, (t1 + 1) / 7)), z = 1 - clamp((t1 - 8) / 14, 0, 1); if (z <= 0) break; const r = R * (.95 + (i % 2) * .22) * u, b = .13 * z; da(L, [v(R * .3, a - b * 2), v(r, a + Math.sin(t1 * .2 + i) * .06), v(R * .3, a + b * 2)], i % 2 ? P[2] : P[3]); }
      for (const [a, len, w] of e.TIA) { if (t1 > 8) break; const k = 1 - t1 / 9, r1 = R * len * (.7 + ease(Math.min(1, (t1 + 1) / 4)) * .55), r0 = R * t1 * .09, b = w * k; if (r1 > r0) { da(L, [v(r0, a - b * 1.7), v(r1, a), v(r0, a + b * 1.7)], P[3]); da(L, [v(r0, a - b * .7), v(r1 * .92, a), v(r0, a + b * .7)], P[0]); } } // tia loé
      if (K.bang) { const u = ease(Math.min(1, (t1 + 1) / 5)), z = 1 - clamp((t1 - 20) / 16, 0, 1); if (z > 0) for (let i = 0; i < 15; i++) { const a = air ? i / 15 * 6.283 : -3.02 + i / 14 * 2.9, r = R * (.62 + h1(i + e.sd) * .5) * u * (.5 + z * .5), b = .085 * z; da(L, [v(4, a - 1), v(r * .8, a - b), v(r, a), v(r * .8, a + b), v(4, a + 1)], i % 2 ? P[3] : P[4]); da(L, [v(R * .1, a), v(r * .8, a - b * .5), v(r * .96, a)], P[1]); } }
      if (K.cot) { const z = 1 - clamp((t1 - 12) / 18, 0, 1), u = ease(Math.min(1, (t1 + 1) / 6)); if (z > 0 && !air) for (let i = 0; i < 9; i++) { const s = (i - 4) / 4, hh = R * (1.25 - Math.abs(s) * .75) * u * z * (.8 + h1(i + e.sd) * .4), X = x + s * R * .62 * (.5 + u * .5), w = R * .11 * (1.2 - Math.abs(s) * .4); for (const [m, c] of [[1.3, P[4]], [1, P[3]], [.62, P[2]], [.28, P[0]]]) da(L, [[X - w * m, GY + 2], [X - w * m * .7 + s * hh * .16, GY - hh * .6], [X + s * hh * .42, GY - hh * (.86 + m * .12)], [X + w * m * .7 + s * hh * .2, GY - hh * .55], [X + w * m, GY + 2]], c); } }
      L.restore(); L.save(); L.setTransform(1, 0, 0, 1, 0, 0); than(e, t); S(); if (!air) { L.beginPath(); L.rect(-100, -200, W + 200, GY + 206); L.clip(); }
      if (t1 < 4) { const r = R * (.42 + t1 * .08), p = []; for (let i = 0; i < 18; i++) p.push(v(r * (i % 2 ? .62 : 1 + h1(i + t1 * 7 + e.sd) * .3), i * .349, .92)); da(L, p.map(([a, b]) => [x + (a - x) * 1.16, y + (b - y) * 1.16]), P[1]); da(L, p, '#ffffff'); } // lõi trắng gai góc của mấy khung đầu
      if (K.dien) for (let i = 0; i < 7; i++) { const z = 1 - t1 / 30; if (z <= 0 || h1(i + (t1 >> 1) * 3.1 + e.sd) > .72) continue; const a0 = h1(i * 5 + (t1 >> 2) + e.sd) * 6.283, D = []; for (let j = 0; j <= 6; j++) { const u = j / 6, r = R * (.25 + u * .85), q = a0 + (h1(j * 9 + i + (t1 >> 1)) - .5) * .5; const V = v(r, q); if (!air) V[1] = Math.min(V[1], GY); D.push(V); } net(L, D, 7 * z + 1, P[3]); net(L, D, 2.6 * z + .8, '#ffffff'); }
      if (K.o && t1 < 24) for (let i = 0; i < 16; i++) { const j = i + (t1 >> 2) * 17 + e.sd, w = R * (.06 + h1(j) * .3) * (1 - t1 / 26), hh = 4 + h1(j + 1) * 10; L.fillStyle = [P[2], P[3], '#ffffff', P[1]][i & 3]; L.fillRect(Math.round((x + (h1(j + 2) - .5) * 2 * R * .95 - w / 2) / 6) * 6, Math.round((y + (h1(j + 3) - .5) * 1.7 * R * .9) / 6) * 6, w, hh); }
      for (const [s, d, z, w, b] of e.BUI) { const k = (t1 - w) / 30; if (k < 0 || k > 1) continue; const u = 1 - Math.exp(-k * 4), X = x + s * R * (.2 + d * u * .92), r = z * (.5 + u * .9) * (1 - k * k), Y = GY + 1 - r * .5 - b * u * 9; for (const [m, q, c] of [[1, 0, P[5]], [.74, -.16, t1 < 8 ? P[3] : hex(tron(rgb(P[5]), [128, 118, 128], .42))], [.4, -.34, t1 < 8 ? P[1] : hex(tron(rgb(P[5]), [160, 150, 158], .6))]]) { L.fillStyle = c; L.beginPath(); L.ellipse(X - r * .1 * s, Y + r * q, r * 1.7 * m, r * .75 * m, 0, 0, 7); L.fill(); } } // bụi tạt sát đất
      for (const [a, len, z] of e.GAY) { const k = (t1 - 1) / 13; if (k <= 0 || k >= 1) break; const q = R * (.5 + ease(k) * .72) * z, w = (1 - k) ** 1.4 * 11 * to, b = len * (1 - k * .4); for (const [m, c] of [[1, P[2]], [.45, P[0]]]) { const p = []; for (let i = 0; i <= 10; i++) p.push(v(q, a + b * i / 10, .94)); for (let i = 10; i >= 0; i--) p.push(v(q - w * m * Math.sin(i / 10 * 3.1416), a + b * i / 10, .94)); da(L, p, c); } } // vòng xung kích: mấy lưỡi liềm thuôn hai đầu
      const bong = (V, vx, vy, w) => { const q = Math.max(0, t1 - w); let X = x + vx * (1 - Math.exp(-q * .05)) / .05, Y = y + vy * q + .24 * q * q, dap = 0; if (!air || Y > GY) { const T = (-vy + Math.sqrt(Math.max(0, vy * vy + .96 * (GY - 3 - y)))) / .48; if (q > T) { const n = q - T, b = Math.max(0, Math.abs(vy + .48 * T) * .38), T2 = b / .24; Y = n < T2 ? GY - 3 - b * n + .24 * n * n : GY - 3; dap = 1; } } V.X = X; V.Y = Y; return dap; };
      const V = {}; for (const m of e.MANH) { const mk = t1 / (e.L - h0 - 2); if (mk >= 1) break; if (K.khoi > .5 && t1 < 30) for (let j = 3; j > 0; j--) { if (t1 - j * 2.4 < m.w) continue; const g1 = t1; const q = t1 - j * 2.4, vx = m.vx, X = x + vx * (1 - Math.exp(-q * .05)) / .05, Y = y + m.vy * q + .24 * q * q; if (Y > GY - 4 && !air) continue; L.globalAlpha = 1; L.fillStyle = t1 < 9 ? P[Math.min(4, 1 + j)] : hex(tron(rgb(P[5]), [120, 110, 120], .22)); const z = m.z * (1.05 - j * .2) * (1 - t1 / 34); if (z > .6) { L.beginPath(); L.arc(X, Y, z, 0, 7); L.fill(); } } // vệt khói kéo sau mảnh
        const dap = bong(V, m.vx, m.vy, m.w), z = m.z * (mk > .75 ? (1 - mk) * 4 : 1); L.save(); L.translate(V.X, V.Y); L._a = dap ? m.a : m.a + m.q * t1; L.rotate(L._a); MANH[K.manh](L, z, P, mk, m.c, e.o.bits); L.restore(); }
      for (const m of e.TAN) { const k = t1 / ((e.L - h0) * m.m); if (k >= 1) continue; const f = (1 - Math.exp(-t1 * .11)) / .11, X = x + m.vx * f + Math.sin(t1 * .15 + m.b * 9) * 5 * k, Y = y + m.vy * f + (K.boc > .3 ? -.012 : .05) * t1 * t1 * (m.b + .3), sp = Math.exp(-t1 * .11); if (!air && Y > GY) continue; const z = m.z * (1 - k * .7), lx = m.vx * sp * 1.5, ly = m.vy * sp * 1.5; if (Math.abs(lx) + Math.abs(ly) > 4) { net(L, [[X - lx, Y - ly], [X, Y]], z + 1.6, P[3]); net(L, [[X - lx * .6, Y - ly * .6], [X, Y]], z, P[0]); } else { L.fillStyle = k < .5 ? P[1] : k < .78 ? P[2] : P[3]; L.fillRect(X - z, Y - z, z * 2, z * 2); } } // tàn
      L.restore(); L.save(); if (!air && t1 < 17) { const k = t1 / 17, r = R * (.35 + ease(k) * .85); for (const [c, w] of [[P[3], 10], [P[0], 4]]) { L.strokeStyle = c; L.lineWidth = w * (1 - k) + .5; L.beginPath(); L.ellipse(x, GY + 2, r, r * .11, 0, 0, 7); L.stroke(); } }
    }
    L.restore(); g.save(); g.imageSmoothingEnabled = false; g.drawImage(LC, 0, 0, W, H); g.restore(); g.imageSmoothingEnabled = sm; cham += (performance.now() - luc - cham) * .06;
  }
  /* dưới chân người: đất cháy, vết nứt còn nóng rồi nguội */
  function nen(g, e, t) {
    const { x, R, P, K, h0 } = e, q = t - h0; if (q < 0) return; const k = ease(Math.min(1, (q + 1) / 7)), v = 1 - clamp((q - 70) / 40, 0, 1), A = g.globalAlpha; g.save(); g.globalAlpha = A * .62 * v; g.fillStyle = K.bang || K.cot ? P[3] : P[5]; g.beginPath(); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, r = R * .74 * k * (.84 + h1(i + e.sd) * .3); g.lineTo(x + Math.cos(a) * r, GY + 4 + Math.sin(a) * r * .115); } g.fill();
    if (!K.cot) { const n = clamp(q / 62, 0, 1); g.globalAlpha = A * v * (1 - n * .55); for (const D of e.NUT) for (const [w, c] of [[4.4, P[5]], [2, P[n < .25 ? 1 : n < .5 ? 2 : n < .8 ? 3 : 4]]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); D.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * k, GY + 4 + b * k)); g.stroke(); } } g.restore();
  }

  function gan(A) { // A: { g(), add, id(), form(), pal, canh(), rung(R, x, y, o) }
    let gan0 = [];
    const no = (x, y, R, P, k, o = {}) => {
      if (!A.canh()) R = Math.min(R, 160); P = Array.from({ length: 6 }, (_, i) => P[i]); const dy = o.dy || 0, now = A.T(); gan0 = gan0.filter(q => now - q.T < 3 && now >= q.T); // hai lời gọi cho cùng một cú nổ (no rồi blast) thì chỉ giữ cái lớn
      for (const q of gan0) if (Math.abs(q.x - x) < 50 && !q.bo && !q.o.air === !o.air) { if (q.R >= R) return; q.bo = 1; } const G = { x, y, R, o, T: now, bo: 0, e: null }; gan0.push(G);
      const L0 = Math.round((KIEU[k].khoi > .7 ? 46 : 36) + 10 * clamp(R / 110, .55, 1.7)) + (KIEU[k].hut || 0) + 12 + (o.lau || 0), dich = f => { const g = A.g(); if (!dy) return f(g); g.save(); g.translate(0, dy); f(g); g.restore(); };
      let bien = null; const lay = () => G.e || (G.e = Object.assign(tao(x, y, R, P, k, o), { bien }));
      if (!o.air) A.add(110, t => { if (!G.bo) dich(g => nen(g, lay(), t)); }, null, 1);
      A.add(L0, t => { if (!G.bo && t < lay().L) dich(g => ve(g, lay(), t)); }); { const q = A.cuoi(), w = q && q.mep && q.mep(); if (w && w[1] - w[0] > 160) { bien = w; const m = Math.min(54, R * .45); if (x > w[0] - 60 && x < w[1] + 60) x = clamp(x, w[0] + m, w[1] - m); } } // nổ sát mép tầm: khối lửa dồn vào trong, không bị cắt ngang
      if (window.AM && AM.play && !(typeof stats !== 'undefined' && stats)) { AM.play(R < 88 ? 'no' : 'bum', { x, v: clamp(R / 170, .4, 1), p: clamp(1.28 - R / 520, .85, 1.2) }); AM.play('n_' + k, { x, v: clamp(R / 150, .4, 1), p: clamp(1.2 - R / 700, .85, 1.15) }); } // tiếng nổ chung, cộng chất riêng
    };
    return { no, vua: x => gan0.some(q => A.T() - q.T < 3 && A.T() >= q.T && Math.abs(q.x - x) < 80), blast(x, y, R, P, o = {}) { A.rung(R, x, y, o, P); no(x, y, R, P, o.kieu || kieuCua(A.id(), A.form(), P, A.pal), o); }, dat(x, k, c1, c2, o = {}) { no(x, GY - 26 - 12 * k, 62 + 62 * k, bang2(c1, c2), o.kieu || kieuCua(A.id(), A.form()), o); } };
  }
  return { gan, tao, ve, nen, KIEU, bang2, kieuCua, do: () => cham };
})();
