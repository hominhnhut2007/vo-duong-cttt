// Ultimate "Khai Giới: Thập Luân": mở mắt, lãnh địa lan ra, bay lên giữa trời, mười vòng xoay sau lưng thả bốn rồng nguyên tố như vòi rồng,
// rồi gom hết vào nắm tay thành cú đấm rồng. Đòn trong lãnh địa chắc chắn trúng.
const UT = { snap: 24, open: 52, first: 128, turn: 284, dive: 326, boom: 338, end: 390 };
const HITS = 4, HIT = 60, FINAL = 370 - HIT * HITS; // bốn rồng rồi cú đấm, tổng 370
const GAP_ = 42; // khung giữa hai con rồng
const PRO = 74; // số khung của cảnh mở mắt trước khi vào lãnh địa
const CAO = 126; // độ cao lúc bay

function startUlt(a) {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: -PRO, a, f, x0: clamp(400 - 200 * f, 110, W - 110) };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Khai Giới: Thập Luân';
  me.alt = me.vy = 0; me.x = ult.x0; me.face = f; dm.face = -f; dm.x = ult.dx = clamp(400 + 215 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
}
const BAY = { flip: 0, air: false, rot: 0, x: 0, y: 0, torso: -4, head: 2, tL: -12, kL: -44, tR: 24, kR: -22, fL: 24, fR: 16 }; // chân thả lỏng khi lơ lửng
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over; me.face = f;
  const P0 = { ...IDLE, flip: 0, air: false, torso: 0, tL: -34, kL: -16, tR: 40, kR: 4, fL: 0, fR: 0 }, len = ease(clamp((t - UT.open - 12) / 36, 0, 1));
  const q = (t - UT.first) % GAP_, goi = t > UT.first - 24 && t < UT.turn && (q < 4 && q >= 0 || q > GAP_ - 22 || t < UT.first); // đang phóng rồng
  let P;
  if (t < UT.open) P = { ...P0, head: t < UT.snap ? 6 : -3, aF: 62, fF: 172, aB: 40, fB: 140 };
  else if (t < UT.turn) P = goi ? { ...IDLE, ...BAY, torso: 8, aF: 78, fF: 88, aB: -70, fB: -30 } : { ...IDLE, ...BAY, aF: 112, fF: 138, aB: -104, fB: -78 }; // dang tay giữ vòng, đẩy chưởng thả rồng
  else if (t < UT.dive) P = { ...IDLE, ...BAY, torso: -6, head: -10, aF: 40, fF: 96, aB: 160, fB: 172, tL: -4, kL: -50, tR: 40, kR: -30 }; // giơ nắm tay lên trời gom lực
  else if (t < UT.boom) P = { ...IDLE, ...BAY, torso: 40, head: -14, aF: -30, fF: 40, aB: 92, fB: 94, tL: -52, kL: -84, tR: -14, kR: -58 }; // lao xuống, quyền đi trước
  else P = { ...P0, torso: 24, head: -6, aF: -30, fF: 40, aB: 104, fB: 106, tL: -52, kL: -44, tR: 58, kR: 8 };
  const o = me.pose; me.pose = { ...P }; if (t > 1 && t !== UT.boom) for (const k in P) if (typeof P[k] === 'number' && typeof o[k] === 'number') me.pose[k] = lerp(o[k], P[k], t >= UT.dive && t < UT.boom ? .5 : .28); // chuyển dáng mượt
  if (t < UT.dive) { me.x = lerp(u.x0, 400, len); me.alt = CAO * len + (len === 1 ? Math.sin(t / 13) * 5 : 0); if (t >= UT.turn) me.alt += 14 * ease(clamp((t - UT.turn) / 30, 0, 1)); u.y0 = me.alt; }
  else { const k = clamp((t - UT.dive) / (UT.boom - UT.dive), 0, 1), e = k * k; me.x = lerp(400, u.dx - 74 * f, e); me.alt = u.y0 * (1 - e); }
  if (t === UT.open + 12) { dust(me.x, GY, 16, 0, 11); shake = 8; }
  if (t <= UT.boom) dm.x = u.dx; // bị ghim trong lãnh địa, không trôi
  if (t > UT.open && t < UT.boom) { dm.alt = 22 + Math.sin(t / 8) * 5 + (t > UT.first && t < UT.turn ? 30 * Math.sin(clamp(q / 30, 0, 1) * Math.PI) : 0); if (alive && dm.an !== 'hit') dm.play('hit'); } // vòi rồng nhấc địch lên
  for (let i = 0; i < HITS; i++) if (t === UT.first + i * GAP_) { shake = 18; flash = 4; u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.7, true); }
  if (t > UT.turn && t < UT.dive && t % 7 === 0) { shake = 4 + (t - UT.turn) / 5; thud(.2 + (t - UT.turn) / 90, true); }
  if (t === UT.boom) { flash = 16; shake = 34; dm.alt = 0; dm.an = 'idle'; crack(dm.x, true); debris(dm.x, GY - 6, 22); thud(1); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; dm.alt = me.alt = 0; me.pose = { ...me.pose, x: 0, y: 0 }; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}

/* ---------- cảnh mở mắt: cận mặt, nhịp tim, mắt hé rồi bừng sáng, khí xanh dâng lên ---------- */
const EYE_POSE = { ...IDLE, air: false, torso: 0, head: 0, aF: 26, fF: 60, aB: -16, fB: -4, tL: -5, kL: -12, tR: 9, kR: -4, noBlade: 1 };
function auraParticles(k, n, x0, x1, speed, col) { // hạt khí pixel dâng lên từ đáy màn hình
  for (let i = 0; i < n; i++) { const x = x0 + (i * 53 % 997) / 997 * (x1 - x0) + Math.sin(k / 14 + i) * 10, y = H + 20 - ((k * (speed + i % 5) + i * 37) % (H + 60)), s = 2 + i % 4 * 2, al = clamp(1 - Math.abs(y - 200) / 260, .1, 1); g.globalAlpha = al * .85; g.fillStyle = i % 4 ? col : '#ffffff'; g.fillRect(Math.round(x), Math.round(y), s, s * 2); }
  g.globalAlpha = 1;
}
function prologue(k) { // k: 0 → PRO
  const S = lerp(7, 8.6, k / PRO) * (1 + .02 * Math.max(0, Math.sin(k / 5.5)) ** 10), em = eyeMid(), x0 = 400 - em.x * S, y0 = 210 - em.y * S;
  const open = ease(clamp((k - 34) / 18, 0, 1)), glow = clamp((k - 38) / 10, 0, 1);
  g.fillStyle = '#02040b'; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(400, 215, 20, 400, 215, 380); rg.addColorStop(0, `rgba(255,176,31,${.1 + glow * .28})`); rg.addColorStop(1, 'rgba(2,4,11,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  auraParticles(k, 70, 0, W, 2.2, '#ffb01f');
  stamp({ ...EYE_POSE, blink: open < .5 ? 1 : 0 }, 2, x0, y0, 1, S); // mắt nhắm rồi mở bằng mảnh đầu riêng
  const eyes = EYES.map(e => [x0 + (e.x - SX) * S, y0 + (e.y - SY) * S]), mid = [(eyes[0][0] + eyes[1][0]) / 2, (eyes[0][1] + eyes[1][1]) / 2];
  if (glow > 0) { // mắt bừng xanh
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [cx, cy] of eyes) { const gr = g.createRadialGradient(cx, cy, 2, cx, cy, S * 9); gr.addColorStop(0, `rgba(120,245,255,${.85 * glow})`); gr.addColorStop(1, 'rgba(255,176,31,0)'); g.fillStyle = gr; g.fillRect(cx - S * 10, cy - S * 10, S * 20, S * 20); disc(cx, cy, S * 1.7 * glow, `rgba(255,176,31,${.9 * glow})`); disc(cx, cy, S * .8 * glow, '#ffffff'); }
    const [mx, my] = mid; line(mx - 380 * glow, my, mx + 380 * glow, my, 3 + glow * 3, 'rgba(160,250,255,.9)'); line(mx - 520 * glow, my, mx + 520 * glow, my, 1, 'rgba(255,255,255,.8)'); line(mx, my - 90 * glow, mx, my + 90 * glow, 2, 'rgba(160,250,255,.5)');
    g.restore();
    for (let i = 0; i < 3; i++) { const q = (k - 38) * 12 - i * 40; if (q > 0) ring(mid[0], mid[1], q, Math.max(1, 6 - q / 80), `rgba(255,194,74,${clamp(1 - q / 560, 0, 1)})`); }
  }
  if (k > 40) for (let i = 0; i < 12; i++) { const a = i * .5236 + k / 40, d = 140 + (k * 6 + i * 31) % 220; line(400 + Math.cos(a) * d, 210 + Math.sin(a) * d * .5, 400 + Math.cos(a) * (d + 50), 210 + Math.sin(a) * (d + 50) * .5, 2, 'rgba(255,194,74,.55)'); }
  bars(1);
  if (k < 8) { g.fillStyle = `rgba(0,0,0,${1 - k / 8})`; g.fillRect(0, 0, W, H); }
  if (k > PRO - 8) { g.fillStyle = `rgba(210,250,255,${(k - PRO + 8) / 8})`; g.fillRect(0, 0, W, H); }
  if (k > 46 && k < PRO - 10) hudText('THẬP LUÂN ĐÃ THỨC', 400, 428, 15, '#ffe9a8', clamp((k - 46) / 8, 0, 1), 'center');
}
function auraColumn(a, t, power = 1) { // cột khí cao vút sau lưng, hạt khí xoáy quanh
  const cx = a.x + a.pose.x * a.face, top = -20;
  for (const [w, c] of [[130, .2], [90, .3], [54, .46]]) { const gr = g.createLinearGradient(0, top, 0, GY); gr.addColorStop(0, 'rgba(255,176,31,0)'); gr.addColorStop(.55, `rgba(255,176,31,${c * power})`); gr.addColorStop(1, `rgba(255,236,190,${c * 1.6 * power})`); g.fillStyle = gr; g.fillRect(cx - w * .5, top, w, GY - top); }
  auraParticles(t, 36, cx - 70, cx + 70, 3, '#ffb01f');
  g.save(); g.translate(cx, GY); g.scale(1, .24); for (let i = 0; i < 3; i++) ring(0, 0, 40 + (t * 3 + i * 26) % 80, 4, `rgba(255,194,74,${.6 - ((t * 3 + i * 26) % 80) / 160})`); g.restore();
}
/* ---------- rồng nguyên tố: đầu rồng pixel quay mặt sang phải, thân là vòi rồng xoắn quanh đường bay ---------- */
const HE = [
  { ten: 'HỎA LONG', d: '#8a1c0c', m: '#e8481c', l: '#ffb02e', w: '#fff1b0' },
  { ten: 'THỦY LONG', d: '#0c3a7a', m: '#2a86e0', l: '#7fd6ff', w: '#eefbff' },
  { ten: 'PHONG LONG', d: '#1d5a44', m: '#3cb488', l: '#a8f0cc', w: '#f2fff8' },
  { ten: 'LÔI LONG', d: '#3a1a7a', m: '#8a4af0', l: '#ffe24a', w: '#fffbe0' }];
const VANG = { d: '#a8480a', m: '#ff9a1f', l: '#ffd24a', w: '#fffbe6' }, longImg = new Map();
function dauRong(c, ha) { // 150×122, cổ ở (52,58); ha: há miệng
  const key = c.m + ha; if (longImg.has(key)) return longImg.get(key);
  const a = pix(150, 122), j = ha ? 8 : 0, set = c.ten === 'LÔI LONG', D = '#1a0a14';
  [[14, 20, 34], [1, 36, 42], [8, 52, 50], [0, 70, 58], [12, 88, 64], [28, 102, 68]].forEach(([x, y, g0], n) => { a.poly([[60, g0 - 8], [x, y], [62, g0 + 10]], n % 2 ? c.m : c.d); a.poly([[60, g0 - 6], [x + 5, y], [62, g0 + 1]], n % 2 ? c.l : c.m); }); // bờm nhọn
  if (set) { a.poly([[60, 32], [44, 24], [48, 16], [26, 14], [32, 6], [6, 2], [36, 1], [34, 9], [56, 10], [52, 19], [74, 28]], c.w); a.poly([[60, 32], [44, 24], [48, 21], [72, 30]], c.l); } // sừng tia sét
  else { a.poly([[60, 32], [44, 20], [24, 13], [4, 15], [24, 7], [48, 10], [74, 27]], c.w); a.poly([[44, 14], [34, 1], [54, 12]], c.w); a.poly([[60, 32], [44, 20], [24, 13], [4, 15], [26, 11], [48, 16], [68, 29]], c.l); } // sừng cong có nhánh
  a.ell(54, 58, 20, 24, c.d); for (const [x, y] of [[74, 104], [90, 112], [106, 104]]) { a.poly([[x + 4, 82 + j / 2], [x, y + j], [x + 18, 84 + j / 2]], c.l); a.poly([[x + 4, 82 + j / 2], [x, y + j], [x + 9, 86 + j / 2]], c.m); } // râu cằm
  a.poly([[56, 64], [74, 72 + j], [100, 76 + j], [120, 74 + j], [131, 67 + j], [134, 75 + j], [125, 85 + j], [100, 90 + j], [72, 86 + j], [50, 78]], c.m); a.poly([[52, 76], [72, 82 + j], [100, 86 + j], [128, 80 + j], [125, 85 + j], [100, 90 + j], [72, 86 + j]], c.d); // hàm dưới
  a.poly([[66, 60], [134, 58], [128, 71 + j], [100, 77 + j], [72, 73 + j]], '#2a0614'); a.poly([[74, 72 + j], [100, 67 + j], [122, 60 + j], [112, 72 + j], [88, 77 + j]], '#e0405a'); a.poly([[78, 72 + j], [102, 68 + j], [118, 63 + j], [102, 70 + j]], '#ff8a9a');
  for (const [x, h] of [[82, 6], [92, 6], [103, 7], [119, 13]]) a.poly([[x, 77 + j - (x > 110 ? 3 : 0)], [x + 4, 76 + j - h], [x + 8, 77 + j - (x > 110 ? 4 : 0)]], '#fffdf0'); // răng dưới
  for (const [x, h] of [[76, 7], [86, 6], [96, 7], [106, 6], [113, 7], [125, 15], [135, 8]]) a.poly([[x, 58], [x + 3, 60 + h], [x + 8, 58]], '#fffdf0'); // răng trên, nanh dài
  a.poly([[48, 42], [62, 29], [80, 26], [92, 35], [108, 39], [122, 35], [134, 37], [143, 47], [142, 58], [134, 62], [120, 58], [104, 61], [88, 59], [74, 66], [60, 76], [46, 70]], c.m); // sọ, mõm
  a.poly([[74, 66], [88, 59], [104, 61], [120, 58], [134, 62], [142, 58], [143, 53], [122, 53], [104, 56], [88, 54], [72, 60]], c.d);
  a.poly([[90, 34], [108, 39], [122, 35], [134, 37], [140, 43], [124, 40], [108, 45], [94, 41]], c.l); a.line([[98, 44], [102, 51]], 1.4, c.d); a.line([[106, 46], [110, 52]], 1.4, c.d); a.line([[114, 44], [118, 51]], 1.4, c.d); // sống mũi, nếp nhăn gầm gừ
  a.poly([[130, 44], [138, 45], [134, 50], [130, 48]], D); a.poly([[128, 41], [138, 42], [130, 44]], c.w);
  for (const [x, y] of [[52, 46], [60, 50], [52, 56], [62, 60], [54, 66], [66, 39]]) { a.line([[x, y], [x + 3, y + 3], [x + 7, y]], 1.2, c.d); a.rect(x + 3, y, 2, 1, c.l); } // vảy má
  a.poly([[72, 58], [36, 60], [66, 68]], c.l); a.poly([[70, 66], [40, 80], [72, 76]], c.l); a.poly([[72, 62], [36, 60], [66, 68]], c.m); a.poly([[71, 72], [40, 80], [72, 76]], c.m); // vây má
  a.poly([[74, 40], [99, 47], [92, 55], [78, 52]], D); a.poly([[78, 44], [96, 48], [90, 52], [80, 50]], '#fff27a'); a.rect(87, 45, 2, 7, '#c01020'); a.rect(81, 45, 3, 2, '#ffffff'); // mắt xếch
  a.poly([[46, 24], [66, 30], [80, 30], [102, 45], [98, 48], [80, 40], [64, 40]], c.l); a.poly([[64, 40], [80, 40], [98, 48], [80, 36], [62, 36]], c.d); a.poly([[46, 24], [66, 30], [80, 30], [92, 38], [78, 33], [64, 33]], c.w); // chân mày gai
  const im = a.edge().c; longImg.set(key, im); return im;
}
function khucRong(c, vay) { // một khúc thân 20×64, tâm (10,40), lặp mỗi 16 điểm: gai lưng, vảy so le, bụng có đốt
  const key = 'than' + c.m + vay; if (longImg.has(key)) return longImg.get(key);
  const a = pix(20, 64); a.poly([[19, 21], [0, 2], [3, 21]], vay); a.poly([[10, 21], [0, 2], [3, 21]], c.d);
  for (let y = 19; y < 62; y++) for (let x = 0; x < 20; x++) {
    const v = (y - 40) / 21.5, h = y / 6 | 0, px = (x + h % 2 * 4) % 8 - 4, py = y % 6; let m = v < -.78 ? c.l : v < .12 ? c.m : c.d;
    if (v > .46) m = x % 8 === 0 ? c.d : v > .86 ? c.m : x % 8 < 4 ? c.w : c.l; else if (v > .38) m = '#1a0a14'; else if (py === 5 - (px * px / 5 | 0)) m = v < .12 ? c.d : '#1a0a14'; else if (v < 0 && py === 1 && (px === 0 || px === -1)) m = c.l;
    a.rect(x, y, 1, 1, m);
  }
  const im = a.edge().c; longImg.set(key, im); return im;
}
function chanRong(c) { // chân trước 56×46 co ra sau, vuốt chĩa tới; khớp vai ở (40,8)
  const key = 'chan' + c.m; if (longImg.has(key)) return longImg.get(key); const a = pix(56, 46);
  a.poly([[8, 20], [0, 8], [18, 16]], c.l); a.poly([[30, 2], [50, 6], [46, 18], [20, 26], [8, 20], [16, 12]], c.m); a.poly([[46, 18], [20, 26], [8, 20], [24, 18]], c.d); a.poly([[8, 20], [20, 20], [32, 30], [28, 36], [18, 32]], c.m); a.poly([[8, 20], [14, 21], [26, 33], [28, 36], [18, 32]], c.d);
  for (const [x, y, e, f] of [[32, 27, 50, 26], [32, 31, 52, 35], [29, 34, 44, 44]]) { a.line([[27, 32], [x + 5, y + 2]], 5, c.m); a.poly([[x + 4, y - 1], [e, f], [x + 5, y + 5]], '#fffdf0'); }
  const im = a.edge().c; longImg.set(key, im); return im;
}
function duoiRong(c) { // chùm lông đuôi 56×48, gốc ở (54,24)
  const key = 'duoi' + c.m; if (longImg.has(key)) return longImg.get(key); const a = pix(56, 48);
  [[8, 4], [0, 18], [4, 34], [18, 46]].forEach(([x, y], n) => { a.poly([[54, 17], [x, y], [54, 31]], n % 2 ? c.l : c.m); a.poly([[54, 24], [x, y], [54, 31]], n % 2 ? c.m : c.d); }); a.poly([[54, 20], [14, 25], [54, 28]], c.w);
  const im = a.edge().c; longImg.set(key, im); return im;
}
[VANG, ...HE].forEach((c, i) => { for (const [n, ve] of [() => dauRong(c, 0), () => dauRong(c, 1), () => { khucRong(c, c.l); khucRong(VANG, c.l); chanRong(c); duoiRong(c); }].entries()) setTimeout(ve, 200 + (i * 3 + n) * 60); }); // vẽ sẵn lúc nạp để lần tung chiêu đầu không khựng
const bz = (P, u) => { const v = 1 - u, k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map(n => P[0][n] * k[0] + P[1][n] * k[1] + P[2][n] * k[2] + P[3][n] * k[3]); };
const huongRong = P => P[3][0] < P[0][0] ? -1 : 1; // rồng bay về phía nào thì lưng luôn ở trên
function voiRong(P, u0, u1, r0, r1, c, t, mau) { // thân rồng từ u0 tới u1 trên đường cong P, uốn lượn; mau: gai lưng đổi màu theo bốn hệ
  if (u1 - u0 < .01) return; const N = 48, S = [], K = [], dir = huongRong(P), sm = g.imageSmoothingEnabled;
  for (let i = 0; i <= N; i++) { const u = lerp(u0, u1, i / N), [x, y] = bz(P, u), [x2, y2] = bz(P, u + .02), l = Math.hypot(x2 - x, y2 - y) || 1, w = Math.sin(u * 15 - t * .35) * r1 * .5 * Math.min(1, (u1 - u) * 5, u * 5); S.push([x - (y2 - y) / l * w, y + (x2 - x) / l * w]); }
  let con = 0; for (let i = N; i > 0; i--) { const [ax, ay] = S[i], [bx, by] = S[i - 1], L = Math.hypot(bx - ax, by - ay), an = Math.atan2(ay - by, ax - bx); while (con <= L && L > 0) { const q = con / L, r = lerp(r0, r1, ((i - q) / N) ** .55); K.push([lerp(ax, bx, q), lerp(ay, by, q), an, r]); con += 16 * r / 22; } con -= L; } // cách đều theo độ dài, đếm từ đầu về đuôi
  const dan = (im, [x, y, an], k, ox, oy) => { g.save(); g.translate(x, y); g.rotate(an); g.scale(k, k * dir); g.drawImage(im, -ox, -oy); g.restore(); };
  for (let i = 0; i < K.length; i += 2) disc(K[i][0], K[i][1], K[i][3] + 9, c.m + '30'); for (const [x, y, , r] of K) disc(x, y, r, c.d);
  g.imageSmoothingEnabled = false; const n = K.length - 1; if (n < 0) { g.imageSmoothingEnabled = sm; return; }
  if (u0 > 0) dan(duoiRong(c), K[n], 1.1 * r1 / 22, 50, 24);
  for (let i = n; i >= 0; i--) { dan(khucRong(c, mau ? mau[i % 4].l : c.l), K[i], K[i][3] / 22, 10, 40); if (n > 14 && (i === 8 || i === Math.round(n * .68))) dan(chanRong(c), K[i], K[i][3] / 20, 40, -4); }
  g.imageSmoothingEnabled = sm;
}
function veDau(c, x, y, dx, dy, k, t, dir = dx < 0 ? -1 : 1) { // đầu rồng hướng theo (dx, dy)
  const im = dauRong(c, (t >> 3) & 1), sm = g.imageSmoothingEnabled; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1); g.rotate(Math.atan2(dy, dx * dir)); g.scale(k * .5, k * .5); g.imageSmoothingEnabled = false;
  const rau = (x0, y0, w) => { const Q = [[x0, y0]]; for (let i = 1; i <= 14; i++) Q.push([x0 + 14 * Math.sin(i / 3) - i * 9, y0 - w * Math.sin(i / 14 * 2.6) * 34 + Math.sin(t / 3 - i * .5) * i * .5]); for (const [d, c2] of [[4, '#120a18'], [0, c.w]]) for (let i = 0; i < 14; i++) { disc(Q[i][0], Q[i][1], (6 - i * .36 + d) / 2, c2); line(Q[i][0], Q[i][1], Q[i + 1][0], Q[i + 1][1], 6 - i * .36 + d, c2); } };
  rau(56, -12, 1.5); rau(50, -14, 1); g.drawImage(im, -75, -58); g.restore(); g.imageSmoothingEnabled = sm; // hai sợi râu mép bay ngược ra sau
}
function locXoay(x, c, t, k, truoc) { // cột vòi rồng quanh địch; truoc: nửa trước mặt
  for (let j = 0; j < 13; j++) { const y = GY - 4 - j * 15 * k, r = (16 + j * 6.5) * k; for (let n = 0; n < 9; n++) { const a = n * .698 + t * .42 - j * .5, z = Math.sin(a); if (z > 0 !== truoc) continue; disc(x + Math.cos(a) * r + Math.sin(t / 5 + j * .4) * 5, y + z * r * .24, (truoc ? 4.5 : 3) * k, n % 3 ? c.m : n % 2 ? c.l : c.w); } }
}
function heTia(c, i, x, y, q) { // dấu ấn từng hệ lúc trúng
  const al = clamp(1 - q / 20, 0, 1); g.save(); g.globalAlpha = al;
  if (i === 0) for (let n = 0; n < 16; n++) disc(x + (h1(n) - .5) * 150, y + 70 - q * (3 + h1(n * 3) * 7), 9 * al * h1(n * 7) + 2, n % 2 ? c.l : c.m);
  else if (i === 1) for (let n = 0; n < 18; n++) { const v = (n - 9) * 1.1; disc(x + v * q, y - q * (9 - Math.abs(v) * .5) + q * q * .55 + 20, 5, n % 3 ? c.l : c.w); }
  else if (i === 2) for (let n = 0; n < 9; n++) { const a = n * .7 + q * .12, r = 24 + q * 7; line(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, x + Math.cos(a + .5) * (r + 26), y + Math.sin(a + .5) * (r + 26) * .8, 4, n % 2 ? c.l : c.w); }
  else for (let n = 0; n < 4; n++) { let px = x + (h1(n + (q >> 2)) - .5) * 160, py = 0; for (let m = 1; m <= 7; m++) { const nx = lerp(px, x, m / 7) + (h1(n * 9 + m + (q >> 2) * 5) - .5) * 44, ny = (y + 60) * m / 7; line(px, py, nx, ny, 7, c.m); line(px, py, nx, ny, 3, c.w); px = nx; py = ny; } }
  g.restore();
}
const tam = () => [me.x, GY - me.alt - 72]; // giữa ngực Nhựt, tâm của vành mười vòng
function nam_() { const h = BODY[2].skel({ ...BASE[2], ...me.pose }, 2).hand2; return [me.x + h[0] * me.face, GY - me.alt + h[1] - (ult.t < UT.dive ? 30 : 0)]; } // nắm tay sau, tay ra cú đấm rồng; lúc gom thì quả cầu lực nằm trên nắm tay cho khỏi che mặt
function ringAt(j, t) { // vòng thứ j trong vành xoay sau lưng; lúc gom thì hút vào nắm tay
  const [cx, cy] = tam(), k = ease(clamp((t - UT.open - 30 - j * 2) / 22, 0, 1)), a = j * .6283 + t / 24, h = ease(clamp((t - UT.turn - 4 - j * 2) / 18, 0, 1)), r = 132 * k; let x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .92;
  if (h > 0) { const [fx_, fy_] = nam_(), w = a + h * 5; x = lerp(x, fx_, h) + Math.cos(w) * 30 * h * (1 - h); y = lerp(y, fy_, h) + Math.sin(w) * 30 * h * (1 - h); } return [x, y, a, k, h];
}
const CONG = i => (i * 3 + 8) % 10; // vòng nào thả con rồng thứ i
function vanh(t) { // vành mười vòng sau lưng
  const [cx, cy] = tam(), k = ease(clamp((t - UT.open - 30) / 30, 0, 1)) * (1 - ease(clamp((t - UT.turn - 6) / 26, 0, 1))); if (k > 0) {
    disc(cx, cy, 150 * k, 'rgba(255,160,40,.10)'); disc(cx, cy, 96 * k, 'rgba(255,200,90,.14)'); for (const [r, w, al] of [[158, 3, .55], [104, 4, .7], [66, 2, .5]]) ring(cx, cy, r * k, w, `rgba(255,194,74,${al})`);
    for (let i = 0; i < 20; i++) { const a = i * .314 - t / 30; line(cx + Math.cos(a) * 108 * k, cy + Math.sin(a) * 108 * k, cx + Math.cos(a) * (i % 2 ? 118 : 150) * k, cy + Math.sin(a) * (i % 2 ? 118 : 150) * k, 2, 'rgba(255,233,168,.45)'); } }
  for (let j = 0; j < 10; j++) { const [x, y, a, e, h] = ringAt(j, t); if (e <= 0 || h >= 1) continue; const i = [0, 1, 2, 3].find(n => CONG(n) === j && t > UT.first - 30 + n * GAP_ && t < UT.first + 14 + n * GAP_); if (i !== undefined) disc(x, y, 44, HE[i].m + '66'); sat(x, y, (1.6 + (i !== undefined ? 1.1 : 0)) * e * (1 - h * .6), 1, a + 1.57, true); }
}
function rong(t, f) { // bốn rồng lần lượt chui khỏi vòng, quật xuống địch
  HE.forEach((c, i) => {
    const q = t - (UT.first + i * GAP_); if (q < -24 || q > 24) return; const [rx, ry] = ringAt(CONG(i), t), [cx, cy] = tam(), tx = dm.x, ty = GY - 66 - dm.alt, len = i % 2 ? 1 : -1;
    const P = [[rx, ry], [cx + (rx - cx) * 2.1 + 40 * f, cy + (ry - cy) * 1.5 + len * 40], [tx + 70 * f * (i % 3 ? 1 : -1), ty - 190 + i * 26], [tx, ty]], u1 = q < 0 ? ease((q + 24) / 24) : 1, u0 = q > 2 ? Math.min(1, (q - 2) / 18) : 0;
    voiRong(P, u0, u1, 8, 21, c, t); if (q < 6) { const [x, y] = bz(P, u1), [x2, y2] = bz(P, Math.max(0, u1 - .04)); veDau(c, x, y, x - x2 || f, y - y2, .8 + 1.2 * u1, t, huongRong(P)); }
    if (q >= 0) { heTia(c, i, tx, ty, q); ring(tx, ty, 20 + q * 12, Math.max(1, 9 - q * .5), c.w); ring(tx, ty, 8 + q * 8, 4, c.l); }
    cineText(c.ten, 400, 428, 26, c.l, clamp((q + 20) / 6, 0, 1) * clamp((24 - q) / 6, 0, 1));
  });
}
function gom(t) { // bốn hệ xoắn về nắm tay
  const [x, y] = nam_(), k = clamp((t - UT.turn) / (UT.dive - UT.turn), 0, 1); HE.forEach((c, i) => { for (let n = 0; n < 16; n++) { const w = (n / 16 + t / 26) % 1, r = (1 - w) * (230 - 60 * k), a = i * 1.571 + w * 5 + t / 20; disc(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, 2 + w * 7, n % 3 ? c.m : c.l); } });
  const r = 5 + 17 * ease(k) + Math.sin(t * 1.3) * 3; g.save(); g.globalCompositeOperation = 'lighter'; disc(x, y, r * 1.9, 'rgba(255,130,20,.28)'); disc(x, y, r * 1.2, 'rgba(255,190,70,.5)'); g.restore(); disc(x, y, r * .6, '#fffbe6');
  HE.forEach((c, i) => { const a = i * 1.571 + t / 4; ring(x, y, r * (1 + i * .22), 2, c.l); disc(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, 4, c.w); });
}
function camRong(t, f) { // rồng lớn bốn màu trùm nắm đấm, xuyên qua địch rồi bay khuất
  const q = t - UT.boom, [x, y] = q < 0 ? nam_() : [u_x(f), GY - 78]; if (q > 20) return; const go = Math.max(0, q) * 30, hx = x + (go + 52) * f, hy = y + (q < 0 ? 22 : 0) - Math.max(0, q) * 5;
  const P = [[400 - 230 * f, -70], [400 - 60 * f, 30], [q < 0 ? lerp(400, x, .5) : x - 150 * f, q < 0 ? y - 70 : GY - 150], [hx, hy]]; g.save(); g.globalAlpha = clamp((20 - q) / 8, 0, 1);
  voiRong(P, clamp((q - 1) / 18, 0, .95), 1, 14, 34, VANG, t, HE); const [x2, y2] = bz(P, .95); veDau(VANG, hx + 20 * f, hy, hx - x2, (hy - y2) * .8, 3.1, t); g.restore();
}
const u_x = f => ult.dx - 10 * f; // chỗ địch đứng lúc trúng đấm
function hall(t) { // lãnh địa: trời đêm, mười vòng khổng lồ lồng nhau, sàn khắc trận đồ
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070306'); sky.addColorStop(.7, '#2a1206'); sky.addColorStop(1, '#4a2008'); g.fillStyle = sky; g.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 70; i++) disc((i * 137 + t * (i % 3) * .3) % W, (i * 71) % 300, 1 + (i % 7 === 0), i % 5 ? 'rgba(255,220,160,.6)' : '#ffffff');
  for (let i = 0; i < 4; i++) { g.save(); g.translate(400, 170); g.rotate((i % 2 ? 1 : -1) * t / (220 + i * 60)); g.scale(1, .55 + .1 * i); ring(0, 0, 120 + i * 74, 3, `rgba(255,194,74,${.34 - i * .06})`); for (let j = 0; j < 10; j++) { const a = j * .628; disc(Math.cos(a) * (120 + i * 74), Math.sin(a) * (120 + i * 74), 4, 'rgba(255,233,168,.5)'); } g.restore(); }
  g.save(); g.translate(400, 392); g.scale(1, .2); disc(0, 0, 430, 'rgba(20,8,4,.85)'); for (const r of [430, 330, 210]) ring(0, 0, r, 6, '#ffc24a'); for (let j = 0; j < 10; j++) { const a = j * .628 + t / 90; ring(Math.cos(a) * 330, Math.sin(a) * 330, 48, 5, 'rgba(255,233,168,.7)'); line(0, 0, Math.cos(a) * 210, Math.sin(a) * 210, 3, 'rgba(255,194,74,.4)'); } g.restore();
  auraParticles(t, 26, 0, W, 1.6, '#ffb01f');
}
function ultDraw() {
  const u = ult, t = u.t, f = u.f;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0);
  if (t < 0) { prologue(t + PRO); for (const q of fx) q.draw(q.t); return; }
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  const inside = t >= UT.open && t < UT.boom + 22, grow = ease(clamp((t - UT.open) / 30, 0, 1)), R_ = 960 * grow, i = Math.floor((t - UT.first) / GAP_), q = (t - UT.first) - i * GAP_, loc = t >= UT.first && t < UT.turn && i < HITS && q < 30 ? HE[i] : null, lk = loc ? Math.sin(clamp(q / 30, 0, 1) * Math.PI) ** .5 : 0;
  if (!inside || grow < 1) { g.drawImage(bgc2, 0, 0); if (t < UT.open + 30) { g.fillStyle = `rgba(3,3,8,${clamp(t / 20, 0, .8)})`; g.fillRect(-40, -40, W + 80, H + 80); } }
  if (inside) { g.save(); if (grow < 1) { g.beginPath(); g.arc(u.x0, GY - 110, Math.max(1, R_), 0, 6.284); g.clip(); } hall(t); g.restore(); if (grow < 1) { ring(u.x0, GY - 110, R_, 9, '#fff6d8'); ring(u.x0, GY - 110, R_ * .96, 4, '#ffc24a'); } } // lãnh địa lan ra từ tay
  if (inside) { if (loc) { g.fillStyle = loc.d + '55'; g.fillRect(-40, -40, W + 80, H + 80); } for (const a of [me, dm]) { const k = 1 - a.alt / 260; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(a.x, GY + 2, 50 * k, 7 * k, 0, 0, 6.284); g.fill(); } vanh(t); }
  if (t < UT.open) auraColumn(me, t, clamp(t / 20, 0, 1));
  if (loc) locXoay(dm.x, loc, t, lk, false);
  dm.draw(loc && q < 5 ? 'rgba(255,255,255,.95)' : undefined);
  if (loc) locXoay(dm.x, loc, t, lk, true);
  if (inside && t < UT.turn + 4) rong(t, f); if (t >= UT.dive) camRong(t, f);
  me.draw(); // rồng chui từ sau lưng ra nên người vẽ sau cùng
  if (t >= UT.turn && t < UT.dive) gom(t);
  if (t < UT.open) { if (t >= UT.snap) { const x = me.x + 40 * f, y = GY - 126; if (t < UT.snap + 8) { ring(x, y, (t - UT.snap) * 22, 4, '#ffffff'); disc(x, y, 12 - (t - UT.snap), '#fff1c0'); } cracks(x, y, (t - UT.snap) / 24); } } // búng tay, không gian nứt
  if (t > UT.open + 8 && t < UT.first - 24) { const k = clamp((t - UT.open - 8) / 10, 0, 1) * clamp((UT.first - 24 - t) / 6, 0, 1); cineText('KHAI GIỚI', 400, 372, 20, '#ffc24a', k); cineText('Thập Luân', 400, 418, 44, '#ffffff', k); }
  if (t >= UT.turn + 6 && t < UT.dive) cineText('“Vạn lực quy nhất... LONG QUYỀN!”', 400, 424, 28, '#ffffff', clamp((t - UT.turn - 6) / 8, 0, 1));
  if (t >= UT.dive && t < UT.boom) for (let n = 0; n < 16; n++) { const y = h1(n + t) * H, x = h1(n * 3 + t) * W; line(x, y, x + 90 * f, y + 74, 3, 'rgba(255,240,200,.6)'); }
  if (t >= UT.boom) { const q = t - UT.boom, x = u_x(f); for (let i = 0; i < 5; i++) ring(x, GY - 80, q * (20 + i * 8), Math.max(1, 15 - q / 2), i < 4 ? HE[i].l : '#ffffff'); if (q < 26) for (let i = 0; i < 14; i++) { const a = -i * .2417; line(x + Math.cos(a) * q * 8, GY - 60 + Math.sin(a) * q * 8, x + Math.cos(a) * (60 + q * 20), GY - 60 + Math.sin(a) * (60 + q * 20), Math.max(1, 12 - q / 2), HE[i % 4].l); }
    for (let i = 0; i < 10; i++) { const a = i * .628 + q / 10, r = q < 30 ? 30 + q * 6 : 0; if (r) sat(x + Math.cos(a) * r, GY - 80 + Math.sin(a) * r * .6, 1.1, clamp(1 - q / 30, 0, 1), a, true); } }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); if (inside) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); } else hud(); if (flash) { g.fillStyle = `rgba(255,247,225,${Math.min(.92, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
