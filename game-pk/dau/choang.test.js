/* Luật "không gây được sát thương thì không gây được choáng" (CLAUDE.md). Mở sân đấu rồi dán vào console: await import('./choang.test.js')
 * Cho từng chiêu của mọi nhân vật đánh vào một người bất tử, rồi vào một người đang nằm sân, suốt 150 khung: không được khựng, ngã, bị nhấc hay mất máu. Chạy xong tải lại trang. */
const veKhung = requestAnimationFrame, nghi = () => new Promise(r => setTimeout(r)), BO = ['idle', 'run', 'guard', 'jump', 'dash', 'hit', 'launch', 'down', 'stun', 'win', 'lose'], loi = []; let dem = 0;
window.requestAnimationFrame = () => 1; ready = false; mode = '2p'; sps = [null, null];
for (const id of window.CHI || Object.keys(CHARS)) { // CHI: chỉ thử vài người cho nhanh, ví dụ CHI = ["aa"]
  p1 = id; p2 = id === 'tuan' ? 'khuong' : 'tuan'; await start(); ready = false; mode = '2p';
  for (const dang of id === 'thac' ? [1, 2, 3] : [1, 2]) {
    SIDES[0].me().form = dang;
    for (const chieu of Object.keys(SIDES[0].me().set()).filter(k => !BO.includes(k))) for (const nam of [0, 1]) {
      spawn(); introT = INTRO_LEN; const a = SIDES[0], m = a.me(), v = SIDES[1].me(), hp = v.hp; m.form = dang; m.en = 300; m.face = 1; v.x = 430; if (/^k/.test(chieu)) { m.alt = 90; m.vy = 3; }
      a.cast(chieu); m.x = 330; dem++;
      for (let t = 0; t < 150 && !over; t++) { if (nam) { if (!t) v.play('down'); v.i = v.ft = 1; } else v.brk = 9; tick(); if (a.ult() || a.cut()) break; if ((nam ? v.an !== 'down' : HURTING.includes(v.an)) || v.alt > 3 || v.hp < hp) { loi.push(`${id} dạng ${dang} ${chieu}${nam ? ' (nằm sân)' : ''}: ${v.an}, cao ${Math.round(v.alt)}, máu ${v.hp - hp}`); break; } }
    }
    await nghi();
  }
}
window.requestAnimationFrame = veKhung;
export const viPham = loi, soLan = dem; console.log(`${dem} chiêu, ${loi.length} vi phạm`, loi); if (loi.length) throw new Error(loi.join('\n'));
