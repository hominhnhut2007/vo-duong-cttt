/* Luật tầm ngắm (CLAUDE.md). Mở sân đấu rồi dán vào console: await import('./tam.test.js')
 * Chiêu nào không khai bay thẳng (THANG ở dau/arena.js) mà đối thủ đứng ngoài tầm NGAM thì không được mất máu, khựng hay bị kéo. Chạy xong tải lại trang. */
const veKhung = requestAnimationFrame, nghi = () => new Promise(r => setTimeout(r)), loi = []; let dem = 0;
window.requestAnimationFrame = () => 1; ready = false; mode = '2p'; sps = [null, null];
for (const id of window.CHI || Object.keys(CHARS)) {
  p1 = id; p2 = id === 'tuan' ? 'khuong' : 'tuan'; await start(); ready = false; mode = '2p';
  for (const dang of id === 'thac' ? [1, 2, 3] : [1, 2]) {
    SIDES[0].me().form = dang;
    for (const chieu of ['u', 'wu', 'su', 'sj', 'i', 'wi', 'vi', 'ku', 'ki', 'qz'].filter(k => SIDES[0].me().set()[k] && coNgam(SIDES[0], k))) for (const xa of [NGAM + 70, 420, 640]) {
      spawn(); introT = INTRO_LEN; const a = SIDES[0], m = a.me(), v = SIDES[1].me(), hp = v.hp; m.form = dang; m.en = 300; m.face = 1; m.x = 30; v.x = 30 + xa; if (chieu[0] === 'k') { m.alt = 100; m.vy = 3; }
      a.cast(chieu); const cho = datX(v); dem++;
      for (let t = 0; t < 170 && !over; t++) { m.auto = 99; /* đòn tự động không tính */ tick(); if (a.ult() || a.cut()) break; if (HURTING.includes(v.an) || v.hp < hp || Math.abs(datX(v) - cho) > 40) { /* dưới 40: chỉ là hai người va nhau */ loi.push(`${id} dạng ${dang} ${chieu} cách ${xa}: ${v.an}, máu ${v.hp - hp}, bị dời ${Math.round(datX(v) - cho)}, khung ${t}`); break; } }
    }
    await nghi();
  }
}
window.requestAnimationFrame = veKhung;
export const viPham = loi; console.log(`${dem} lần thử, ${loi.length} vi phạm`, loi); export const soLan = dem; if (loi.length) throw new Error(loi.length + ' vi phạm\n' + loi.join('\n'));
