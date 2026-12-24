/* KhoaX dạng 2: Vũ Trụ, theo clip mẫu của Khương. Bảng màu hiệu ứng và quán tính áo choàng. Thân: than-ao.js; hiệu ứng cắt từ clip: vu-fx.js, dùng trong vu-phep.js; ulti: than-the.js, ult.js.
 * Dáng có thêm: hov 1 lơ lửng, fist 0 xoè tay / 1 nắm, cp 0..1 áo choàng bung rộng, sw và lf: đà kéo ra sau, hất lên (tự tính ở cloth). */
// HC: năng lượng vũ trụ (tím, trắng) dùng cho đòn đánh; FG: lửa xanh của khí nền, mắt, đại tất sát
const HC = { k: '#07050f', d: '#1d1048', m: '#4a24b4', g: '#7f45f4', l: '#b79cff', w: '#f7f3ff', p: '#7fefff' }, FG = { k: '#06280f', d: '#0d5a26', g: '#1fae3c', l: '#58e84a', y: '#c4ff6e', w: '#f7ffe0' };
function cloth(a) { // gọi mỗi nhịp: áo choàng trễ theo người, như lò xo
  if (a._ct === T) return; a._ct = T;
  const x = a.x + (a.pose.x || 0) * SPRK * a.face, vx = clamp((x - (a._cx ?? x)) * a.face, -14, 14), vy = clamp((a.alt || 0) - (a._cy ?? (a.alt || 0)), -12, 12); a._cx = x; a._cy = a.alt || 0;
  a._vs = ((a._vs || 0) + (clamp(vx * .15, -.6, 1.3) - (a.sw || 0)) * .075) * .8; a.sw = (a.sw || 0) + a._vs; a._vl = ((a._vl || 0) + (clamp(-vy * .09, -.25, .8) - (a.lf || 0)) * .085) * .79; a.lf = (a.lf || 0) + a._vl; if (a.form === 2) VT.cloth(a);
}
