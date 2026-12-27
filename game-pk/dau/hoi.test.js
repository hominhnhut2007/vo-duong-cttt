/* Luật "mọi chiêu đều hồi 2 giây" (CLAUDE.md). Mở sân đấu rồi dán vào console: await import('./hoi.test.js')
 * Mỗi chiêu của mọi nhân vật được bấm liên tục từng khung trong 12 giây, năng lượng luôn đầy: từ lúc chiêu xong tới lần ra kế phải đủ LAP khung. Chạy xong tải lại trang. */
const veKhung = requestAnimationFrame, nghi = () => new Promise(r => setTimeout(r)), loi = []; let dem = 0, lap = 0;
window.requestAnimationFrame = () => 1; ready = false; mode = '2p'; sps = [null, null];
for (const id of window.CHI || Object.keys(CHARS)) { // CHI: chỉ thử vài người cho nhanh, ví dụ CHI = ["aa"]
  p1 = id; p2 = id === 'tuan' ? 'khuong' : 'tuan'; await start(); ready = false; mode = '2p';
  for (const dang of id === 'thac' ? [1, 2, 3] : [1, 2]) for (const chieu of ['u', 'wu', 'su', 'i', 'wi', 'vi', 'ku', 'ki', 'goi']) {
    spawn(); introT = INTRO_LEN; const s = SIDES[0], m = s.me(), xong = {}; m.form = dang; let ten = null; dem++;
    for (let t = 0; t < 720 && !over; t++) {
      m.en = 300; m.x = 200; const v = SIDES[1].me(); v.x = 420; v.hp = m.hp = 1000;
      if (s.ult() || s.cut()) { tick(); continue; }
      if (chieu[0] === 'k' && s.FREE.includes(m.an) && !m.alt) s.jump();
      if (!m.bkx && !(m.phase > 0) && !(m.link > 0)) s.act(s.me().set().phu && chieu === 'su' ? s.me().set().phu : chieu);
      if (ten && m.inSk && m.vua[0] !== ten) { xong[ten] = t; ten = null; } // nối sang chiêu khác: chiêu trước coi như xong
      if (m.inSk && m.vua && !ten) { ten = m.vua[0]; if (xong[ten] !== undefined) { lap++; if (t - xong[ten] < LAP - 1) loi.push(`${id} dạng ${dang} ${chieu} (${ten}): ra lại sau ${t - xong[ten]} khung`); } }
      tick(); if (ten && !m.inSk) { xong[ten] = t; ten = null; }
    }
    if (chieu === 'goi') await nghi();
  }
}
window.requestAnimationFrame = veKhung;
export const viPham = loi; console.log(`${dem} chiêu, ${lap} lần ra lại, ${loi.length} vi phạm`, loi); export const soLan = lap; if (loi.length) throw new Error(loi.length + ' vi phạm\n' + loi.join('\n'));
