/* Hải Thần (Ocean Sovereign): hình thái thứ hai của dạng 2, chọn lúc biến hình (hai-chon.js). HINH: 0 Thái Dương, 1 Hải Thần. Vẫn là form 2, chung khung xương và chỗ nắm vũ khí.
 * File này lo phần hình: hào quang nước xoáy, đuôi tóc nước, áo choàng sóng, vệt kích. Mảnh thân nằm ở FORMS[3] trong rig.js. Chiêu ở haithan.js, tuyệt kỹ ở hai-ult.js. */
const HAI = { toc: ['#062230', '#0f7f8c', '#1fb8b4', '#5fe6d2', '#d8fff2'], ao: ['#050d28', '#0b1f55', '#143a84', '#1f5cb4', '#a4dcf8'] };
function datHinh(v) { // đổi hình thái: bảng màu, khiên thủ, sân của trang xem
  HINH = v; theme(me ? me.form : 1, me ? me.el || 0 : 0); if (typeof AURA !== 'undefined') { AURA[0] = v ? '#34a8dc' : '#ff9a2a'; AURA[1] = v ? '#c8f8ff' : '#fff0a0'; }
}
/* hào quang: ba dòng nước xoáy cuốn vào nhau thành vành, mép có bọt và ngọn sóng. Vẽ sẵn 12 khung, lặp khép kín */
const HAON = [];
function haoNuoc(i) {
  if (HAON[i]) return HAON[i]; const N = 134, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'), im = q.createImageData(N, N), d = im.data, P = 6.28318, xoay = i / 12 * P / 3, set = (o, h, al) => { d[o] = parseInt(h.slice(1, 3), 16); d[o + 1] = parseInt(h.slice(3, 5), 16); d[o + 2] = parseInt(h.slice(5, 7), 16); d[o + 3] = al; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x - 66.5, Y = y - 66.5, r = Math.hypot(X, Y), a = Math.atan2(Y, X), o = (y * N + x) * 4; if (r > 66) continue;
    const s = (((a - xoay) / (P / 3) % 1) + 1) % 1, tam = 37 + 13 * s, day = 7.5 * Math.sin(Math.min(1, s * 1.25) * 3.1416) ** .7 * (1 - s * .35) + .8, k = (r - tam) / day; // mỗi dòng: mở dần từ trong ra ngoài rồi vuốt nhọn
    const s2 = (((a - xoay * 1 + 1.05) / (P / 3) % 1) + 1) % 1, k2 = (r - 40 - 3 * Math.sin(s2 * P)) / 3.2;
    if (Math.abs(k) < 1) { const van = Math.sin(s * 26 - r * .55), b = k > .55 ? 4 : k > .15 ? (van > .5 ? 4 : 3) : k > -.45 ? (van > .2 ? 2 : 1) : 0; set(o, ['#0c2a6a', '#1b5fb8', '#34a8dc', '#8ee6f4', '#ffffff'][b], Math.abs(k) > .93 ? 200 : 245); }
    else if (Math.abs(k2) < 1) set(o, k2 > .3 ? '#8ee6f4' : k2 > -.4 ? '#2e94d8' : '#143f94', 235); // vành nền
    else if (r < 37) set(o, Math.sin(r * .55 - a * 3 + xoay * 3) > .82 ? '#c8f8ff' : '#4ab8f0', Math.max(0, (Math.sin(r * .55 - a * 3 + xoay * 3) > .82 ? 105 : 34) * (1 - r / 46)) + 6);
    else { const n = (((a - xoay) / (P / 9) % 1) + 1) % 1, e = Math.hypot((n - .5) * P / 9 * r, r - 61); if (e < 1.7) set(o, e < .8 ? '#ffffff' : '#8ee6f4', 230); } // giọt nước bay quanh
  }
  q.putImageData(im, 0, 0); return HAON[i] = c;
}
/* quán tính thân người, chỉ thêm lúc vẽ nên không đụng tới tầm và nhịp đòn: kích nặng nên vung về đâu thì vai, đầu bị kéo trễ rồi lố qua mới dừng; tiếp đất thì thân chùng xuống. Trả về dáng gốc để Actor.draw trả lại */
function quanTinh(a, p) {
  const m = a.qt || (a.qt = { w: 0, vw: 0, d: 0, vd: 0, T: -1 }); if (m.T !== T) {
    const goc = (p.axA ?? 90) + p.torso, w = m.goc === undefined ? 0 : ((goc - m.goc) % 360 + 540) % 360 - 180, X = a.x + (p.x || 0) * SPRK * a.face, vx = clamp((X - (m.X ?? X)) * a.face, -14, 14), roi = (m.alt || 0) > 4 && !(a.alt > 0); m.goc = goc; m.X = X; m.T = T;
    const ax = vx - (m.vx || 0); m.vx = vx; const dich = clamp(w * .16, -7, 7) - clamp(ax * .9, -7, 7); // vung kích kéo vai theo; tăng tốc thì ngả sau, hãm thì đổ trước
    m.vw = m.vw * .76 + (dich - m.w) * .16; m.w += m.vw; if (roi) m.vd += Math.min(5, 1.6 + (m.alt || 0) * .06); m.alt = a.alt; m.vd = m.vd * .74 - m.d * .13; m.d += m.vd; }
  if (Math.abs(m.w) < .5 && Math.abs(m.d) < .4 || Math.abs(p.rot || 0) > 40) return null; const k = { torso: p.torso, head: p.head, aF: p.aF, fF: p.fF };
  p.torso = p.torso + m.w + m.d * 1.2; p.head = (p.head || 0) - m.w * .7 - m.d * .5; if (!(p.hai > 0)) { p.aF = (p.aF || 0) - m.w * 1.5; p.fF = (p.fF || 0) - m.w * .8; } return k;
}
const CAPEN = []; let CAPET = -1; // độ ngả của áo mấy nhịp trước: gấu áo và đuôi tóc đi sau phần trên, tạo sóng quất
/* vẽ sau lưng người, trong khung vẽ của BODY: hào quang, áo choàng sóng, đuôi tóc. up: hướng lên đầu */
function nenHai(q, pose, cx, cy, up, h, cape) {
  if (CAPET !== T) { CAPET = T; CAPEN.unshift(cape || 0); if (CAPEN.length > 12) CAPEN.pop(); } const tre = u => CAPEN[Math.min(CAPEN.length - 1, u * 9 | 0)] || 0;
  if (h > .02) { q.globalAlpha = Math.min(1, h); q.drawImage(haoNuoc((T / 4 | 0) % 12), Math.round(cx - 4 + up[0] * 12 - 67), Math.round(cy + up[1] * 12 - 67)); q.globalAlpha = 1; }
  const nam = Math.abs(pose.rot || 0) > 40, to = pose.torso || 0, veAo = pose.ve ? pose.ve.ao : 1, veToc = pose.ve ? pose.ve.toc : 1; // ve: cảnh biến hình cho áo và tóc mọc dần
  if (!nam && veAo > .02) { // áo choàng: mười sáu hàng vải lượn theo sóng, càng xuống càng rộng, vạt có bọt trắng
    const n = 40, dai = Math.min(84, BODY.SY - cy - 5 + (pose.air ? 14 : 0)), L = []; for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(T * .085 - u * 5.2) * 6.5 * u + Math.sin(T * .05 - u * 2.6) * 3 * u, keo = (tre(u) * .8 + (tre(u) - (cape || 0)) * .5) * u * u, x = cx - 10 - 15 * u - to * .18 * (1 - u) + keo + s, y = cy + 3 + dai * u * (1 - Math.min(.3, Math.abs(keo) / 150)), w = 11 + 21 * u ** .8; L.push([x, y, w, u]); }
    const het = Math.max(1, Math.round(n * veAo)); for (let i = 0; i < het; i++) { const [x, y, w, u] = L[i], hh = Math.max(1, Math.ceil(L[i + 1][1] - y)) + 1, X = Math.round(x - w), W2 = Math.round(w * 2); q.fillStyle = HAI.ao[0]; q.fillRect(X - 1, Math.round(y), W2 + 2, hh); for (let j = 0; j < W2; j += 1) { const v = j / W2, z = Math.sin(v * 15 + u * 2.4 - T * .06) + .5 * Math.sin(v * 7 - u * 5 + T * .04); q.fillStyle = HAI.ao[z > .95 ? 3 : z > .05 ? 2 : z > -.9 ? 1 : 0]; q.fillRect(X + j, Math.round(y), 1, hh); } }
    { const [x, y, w] = L[het], X = Math.round(x - w), W2 = Math.round(w * 2); for (let j = -1; j <= W2; j++) { const v = Math.sin(j * .55 + T * .11) * 2 + Math.sin(j * .23 - T * .07) * 2, yy = Math.round(y + v); q.fillStyle = HAI.ao[2]; q.fillRect(X + j, Math.round(y) - 3, 1, Math.max(1, yy - Math.round(y) + 3)); q.fillStyle = '#4ab8f0'; q.fillRect(X + j, yy - 2, 1, 2); q.fillStyle = '#e2fbff'; q.fillRect(X + j, yy, 1, 2); } } // mép sóng bạc đầu
  }
  const goc = [cx + up[0] * 26 + up[1] * 9, cy + up[1] * 26 - up[0] * 9], v = clamp(tre(.35), -60, 40); // đuôi tóc: năm dòng nước chảy ngược ra sau gáy
  if (veToc > .03) for (let k = 0; k < 5; k++) { const P = [], dai = (27 - Math.abs(k - 1.6) * 3.4) * veToc, a0 = -2.72 - k * .3 + (nam ? .5 : 0) - (pose.dau || 0) * R * 0 + v * .008; let x = goc[0] + 3, y = goc[1] - 8 + k * 5; for (let i = 0; i <= 13; i++) { const u = i / 13, a = -a0 + Math.sin(T * .13 - u * 5 + k * 1.1) * .62 * u + .38 * u; P.push([x, y, (1 - u) ** .8 * 3.6 + .7]); x += Math.cos(a) * dai / 13; y -= Math.sin(a) * dai / 13; }
    for (const [dr, c] of [[1.1, HAI.toc[0]], [0, HAI.toc[k % 2 ? 1 : 2]], [-1.5, HAI.toc[3]], [-2.6, HAI.toc[4]]]) for (const [px, py, r] of P) { const z = r + dr; if (z < .5) continue; const s = Math.max(1, Math.round(z * 2)); q.fillStyle = c; q.fillRect(Math.round(px - s / 2), Math.round(py - s / 2 - (dr < -1 ? .6 : 0)), s, s); } }
  if (veToc > .5) for (let i = 0; i < 6; i++) { const u = (T * .03 + i * .173) % 1, a = i * 1.7; q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? '#d8fff2' : '#5fe6d2'; q.fillRect(Math.round(goc[0] - 20 - u * 16 + Math.sin(a + T / 9) * 3), Math.round(goc[1] - 6 + Math.cos(a) * 12 + u * 10), 2, 2); } q.globalAlpha = 1; // giọt nước rời đuôi tóc
}
