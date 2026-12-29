/* Bài kiểm tra bảng hướng dẫn (huong-dan.js, ten-chieu.js) có đúng với game không. Mở sân đấu (index.html), dán vào console: await import('./huong-dan.test.js')
 * Bấm thử từng tổ hợp phím của mọi tướng, mọi dạng rồi so tên chiêu, số vạch, combo, điều kiện biến hình với bảng. Thêm hay sửa chiêu, thêm tướng thì chạy lại:
 * lệch chỗ nào in ra chỗ đó, và window.TEN_MOI là nội dung mới của ten-chieu.js, chép đè vào là khớp. Chỉ thử vài người: đặt window.CHI = ['nhiem'] trước. Xong tải lại trang. */
const loi = []; let dem = 0; const kt = (dung, ten) => { dem++; if (!dung) loi.push(ten); };
/* ---------- mở, đóng, dừng trận ---------- */
{ const go = code => { const e = new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }); dispatchEvent(e); dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); }, H = HUONGDAN, sc0 = scene, ov0 = overlay, ro0 = NET.role;
  scene = 'menu'; overlay = null; menuSel = MENU.indexOf('keys'); for (let i = 0; i < 12 && !H.dangMo(); i++) { go('KeyJ'); await new Promise(r => setTimeout(r, 60)); } /* mấy lần đầu có thể chỉ bỏ qua cảnh mở màn */ kt(H.dangMo(), 'menu: chọn tượng hướng dẫn không mở bảng'); go('KeyK'); kt(!H.dangMo() && !overlay, 'menu: K không đóng bảng');
  scene = 'fight'; held.KeyD = tay.KeyD = 1; go('KeyH'); kt(H.dangMo() && H.dung(), 'trong trận: H không mở bảng hoặc trận không dừng'); kt(!held.KeyD, 'mở bảng mà phím đang giữ không nhả'); go('KeyJ'); kt(!held.KeyJ && H.dangMo(), 'bảng đang mở mà phím J lọt vào trận');
  go('Escape'); kt(!H.dangMo() && scene === 'fight', 'Esc phải đóng bảng, không được thoát trận');
  NET.role = 'host'; H.mo(); kt(!H.dung(), 'online: mở bảng không được dừng trận của người kia'); H.dong(); { const c0 = NET.conn, gui = []; NET.role = 'guest'; NET.conn = { open: true, send: d => gui.push(d.c + d.d) }; tay.KeyD = 1; go('KeyH'); kt(H.dangMo() && !H.dung(), 'khách online: H không mở bảng'); go('KeyJ'); H.dong(); kt(gui.includes('KeyD0') && !gui.some(x => x.endsWith('1')), 'khách online: phím bấm trong bảng lọt sang chủ phòng: ' + gui); NET.conn = c0; } NET.role = ro0;
  scene = 'menu'; overlay = 'join'; go('KeyH'); kt(!H.dangMo(), 'đang gõ mã phòng thì H là chữ, không được mở bảng'); overlay = 'host'; go('KeyH'); kt(!H.dangMo(), 'đang chờ khách vào phòng thì H không mở bảng');
  overlay = null; go('KeyH'); kt(H.dangMo(), 'menu: H không mở bảng'); for (let i = 0; i < H.TRANG.length; i++) { H.mo(i); const o = document.querySelector('#hd .noi'); kt(o && o.textContent.trim().length > 60, 'trang trống: ' + H.TRANG[i]); }
  for (const id of Object.keys(CHARS)) { const T = H.TUONG[id]; kt(T && T.manh && T.yeu && window.TENCHIEU[id], 'thiếu tướng trong bảng: ' + id); } H.dong(); scene = sc0; overlay = ov0; menuSel = 0; }
/* ---------- tên chiêu, số vạch, combo ---------- */
window.requestAnimationFrame = () => 1; ready = false; mode = '2p'; sps = [null, null];
const DAU = ['hit', 'launch', 'down', 'stun'], gon = s => (s || '').replace(/\s*\(.*\)$/, '').replace(/\s+1(?=:|$)/, ''), YEN = ['idle', 'run', 'jump'];
let id0 = ''; const san = (f, xa) => { spawn(); introT = INTRO_LEN; for (const k in held) held[k] = 0; const [A, D] = SIDES, m = A.me(), v = D.me(); m.form = id0 === 'apollo' ? Math.min(f, 2) : f; A.hinh(id0 === 'apollo' && f === 3 ? 1 : 0); /* Apollo dòng 3: dạng 2 hình thái Hải Thần */ m.play('idle'); m.en = 300; v.en = 0; if ('ctx' in m) m.ctx = 0; m.face = 1; v.face = -1; m.x = 360 - xa / 2; v.x = 360 + xa / 2; for (let i = 0; i < 6; i++) tick(); return [A, m, D, v]; };
const nut = (A, phim) => { const [, mod, k] = /^(?:([WS])\+)?([JUI])$/.exec(phim), mo = { W: mod === 'W', S: mod === 'S', J: k === 'J', K: false }; A.key.W = mo.W; A.key.S = mo.S; A.nut(k, mo); A.key.W = A.key.S = 0; };
function bam(f, phim) { // [mã chiêu, tên, số vạch]
  const [A, m] = san(f, 110), kh = /^K (.*)$/.exec(phim); if (kh) { m.alt = 90; m.vy = 4; m.play('jump'); } const g = m.goId, e = m.en; nut(A, kh ? kh[1] : phim); let an = '';
  for (let t = 0; t < 14 && !an; t++) { tick(); if (!YEN.includes(m.an) && (m.goId !== g || m.an !== 'jump')) an = m.an; } const q = [an, an ? gon((m.set()[an] || {}).n) : '', Math.round((e - m.en) / 100)]; if (A.ult()) A.huyCanh(); return q;
}
function combo(f, L, N) { // L phím, N mã chiêu của từng phím: cả chuỗi ra đủ, trúng và địch không kịp hồi giữa chừng
  const [A, m, , v] = san(f, 80); let k = 0, cu = 0, trong = 0, trung = 0, cuoi = 0;
  for (let t = 0; t < 420; t++) {
    if (k < L.length && (!k || m.landed || A.FREE.includes(m.an) || L[k] === 'J')) nut(A, L[k]);
    held.KeyD = k && k < L.length && A.FREE.includes(m.an) && v.x - m.x > 85 ? 1 : 0; tick(); if (k < L.length && m.an === N[k]) { k++; cuoi = t; } if (v.hp < 1000 - cu - .01) { cu = 1000 - v.hp; if (trong) return 0; if (k >= L.length) trung = 1; }
    if (cu && !DAU.includes(v.an) && !(v.stun3 > 0)) trong = 1; if (k < L.length && t > cuoi + 110 || trung && trong) break;
  } held.KeyD = 0; return k >= L.length && trung ? cu : 0;
}
const moi = {}, PHIM = HUONGDAN.PHIM;
for (const id of window.CHI || Object.keys(CHARS)) {
  id0 = p1 = id; p2 = id === 'khoi' ? 'tuan' : 'khoi'; await start(); ready = false; mode = '2p'; const R = moi[id] = [];
  for (const f of id === 'thac' || id === 'apollo' ? [1, 2, 3] : [1, 2]) {
    const ra = PHIM.map(p => bam(f, p)), J = ra[0][0], ma = {}; PHIM.forEach((p, i) => { const n = ra[i][0]; if (n && !ma[n] && !p.startsWith('K ')) ma[n] = p; });
    const C = [], B = (window.BANGCHIEU[id + (id === 'apollo' ? Math.min(f, 2) : f)] || {}).c1 || []; for (const v of [0, 100]) for (const c of B.filter(q => q[2] === v)) { const N = c[0].split(' '), L = N.map(n => /^j[2-9]$/.test(n) ? 'J' : ma[n]); if (L.length > 5 || L.includes(undefined)) continue; if (combo(f, L, N)) { C.push(L.join(' ')); break; } }
    R.push({ t: ra.map((q, i) => PHIM[i] === 'W+J' && q[0] === J ? '' : q[1] + (q[2] ? '|' + q[2] : '')), c: C });
  }
  const cu = window.TENCHIEU[id] || []; R.forEach((r, i) => { r.t.forEach((s, j) => kt(cu[i] && cu[i].t[j] === s, `${id} dạng ${i + 1}, ${PHIM[j]}: bảng ghi "${cu[i] && cu[i].t[j]}", game ra "${s}"`)); kt(cu[i] && cu[i].c.join() === r.c.join(), `${id} dạng ${i + 1}, combo: bảng ghi "${cu[i] && cu[i].c.join(', ')}", đo được "${r.c.join(', ')}"`); });
  /* biến hình đúng như bảng ghi. Đứng xa, J trước K sau: người bắn súng bằng J cũng phải lên dạng được */
  { const { thanh = 0, vach = 3 } = HUONGDAN.TUONG[id].len || {}, thu = (en, ctx) => { const [A, m] = san(1, 200); m.en = en; if (thanh) m.ctx = ctx; const q = { W: 0, S: 0, J: true, K: false }; A.nut('J', q); q.K = true; A.nut('K', q); for (let t = 0; t < 900 && m.form === 1 && (A.cut() || t < 260); t++) tick(); return m.form === 2; };
    kt(thu(vach * 100, thanh), `${id}: đủ điều kiện ghi trong bảng mà không lên dạng 2`); if (vach) kt(!thu(vach * 100 - 5, thanh), `${id}: chưa đủ ${vach} vạch vẫn lên dạng 2`); if (thanh) kt(!thu(300, thanh - 3), `${id}: thanh riêng chưa đủ vẫn lên dạng 2`); }
  await new Promise(r => setTimeout(r));
}
const cuoi = { ...window.TENCHIEU, ...moi }; window.TEN_MOI = '/* Tên chiêu, số vạch và combo dễ của từng tướng, mỗi dạng một dòng: t theo thứ tự HUONGDAN.PHIM ("tên|số vạch", trống: phím đó không có chiêu riêng), c: combo đã bấm thử.\n * Sinh tự động, đừng sửa tay: chạy huong-dan.test.js rồi chép window.TEN_MOI vào đây. */\nwindow.TENCHIEU = {\n' + Object.entries(cuoi).map(([k, L]) => `  ${k}: [\n${L.map(r => '    ' + JSON.stringify(r)).join(',\n')}]`).join(',\n') + '\n};\n';
export const viPham = loi, soLan = dem; console.log(`${dem} lần thử, ${loi.length} vi phạm`, loi); if (loi.length) throw new Error(loi.length + ' vi phạm\n' + loi.join('\n'));
