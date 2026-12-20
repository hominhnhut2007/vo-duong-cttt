// Đại tất sát của Anh Khoa (3 vạch).
// - Dạng 1, I+U "Khoá Màn Hình": màn hình bị khoá bằng một câu hỏi 2 giây, địch đứng im; rồi Anh Khoa nhấc bổng địch lên, "sát thương não" liên hoàn, quật xuống.
// - Dạng 2, S+I hoặc I+U "Ngụy Quân Tử": hiện câu hỏi bất động 2 giây đánh lừa (đáp án nào cũng sai), rồi đứng từ xa lải nhải, chữ bay vào đầu, cuối cùng não nổ tung.
const UT = { intro: 50, q: 170, end: 330 }; // intro: cận mặt; q: hết 2 giây câu hỏi
const HITS = 8, HIT = 25, FINAL = 360 - HIT * HITS; // tổng 360 như các tuyệt kỹ khác
const H0 = 186, HG = 14, SLAM = H0 + HITS * HG + 8;
const QUIZ = { qz: ['KHOÁ MÀN HÌNH · TRẢ LỜI TRONG 2 GIÂY', 'Tích phân của 2x dx bằng?', ['A. x²', 'B. 2', 'C. x²/2', 'D. 2x²']],
  si: ['CÂU HỎI CỦA NGỤY QUÂN TỬ', 'Bạn có thật sự hiểu bài không?', ['A. Có', 'B. Không', 'C. Hiểu một nửa', 'D. Tất cả đều sai']] };
const NAG = ['sai rồi', 'học lại đi', 'dễ mà', 'sao chậm vậy', 'tập trung!', 'hỏi lại nè', 'ghi chép chưa?', 'vậy mà cũng sai'];
function startUlt(a, kind = 'qz') {
  const f = dm.x >= me.x ? 1 : -1;
  ult = { t: 0, a, f, kind, x0: 0, pick: -1 };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = kind === 'si' ? 'Ngụy Quân Tử' : 'Khoá Màn Hình';
  me.alt = me.vy = 0; me.x = clamp(400 - (kind === 'si' ? 260 : 150) * f, 90, W - 90); me.face = f; dm.face = -f; dm.x = clamp(400 + 120 * f, 110, W - 110); if (dm.hp > 0) dm.play('hit');
  ult.x0 = me.x;
}
function ultStep() {
  const u = ult, t = ++u.t, f = u.f, alive = dm.hp > 0 && !over, god = u.kind === 'si';
  if (t === 2) thud(.3); if (t === UT.intro) { shake = 10; thud(.7); zapSfx(); }
  me.face = f; me.alt = 0;
  if (t > UT.intro && alive && !['hit', 'launch', 'down'].includes(dm.an)) dm.play('hit');
  if (t < UT.q) { me.pose = { ...me.base(), aF: 120, fF: 140, aB: 110, fB: 140, torso: -6, rock: 0, glow: god ? 1 : 0 }; if (t > UT.intro) { dm.alt = 0; if (t % 30 === 0) hum(); if (t === UT.intro + 40) u.pick = 0; if (t === UT.intro + 80) u.pick = 2; } }
  else if (!god) { // Khoá Màn Hình: nhấc bổng, sát thương não
    me.pose = { ...me.base(), aF: 150, fF: 170, aB: 140, fB: 165, torso: -10, head: -10, rock: 0, shout: t > H0 };
    if (alive) dm.alt = t < SLAM ? lerp(0, 120, ease(clamp((t - UT.q) / 20, 0, 1))) + Math.sin(t / 5) * 3 : Math.max(0, dm.alt - 18);
    if (t === UT.q) { flash = 8; shake = 12; thud(.8); whoosh(); }
  } else { // Ngụy Quân Tử: đứng từ xa lải nhải
    me.pose = { ...me.base(), aF: 70, fF: 120 + Math.sin(t / 3) * 20, aB: -20, fB: 30, torso: 4, head: -4 + Math.sin(t / 4) * 3, shout: t % 8 < 4, glow: 1 };
    if (alive) dm.alt = 0;
    if (t > UT.q && t < SLAM && t % 7 === 0) { u.bubbles = u.bubbles || []; u.bubbles.push({ s: NAG[(t / 7 | 0) % NAG.length], x: me.x + 40 * f, y: GY - 150 - rnd(0, 40), born: t }); }
  }
  for (let i = 0; i < HITS; i++) if (t === H0 + i * HG) { u.a.landed = 1; hurt(u.a, [HIT, 900, 0, 'soft', 1], 'ult'); thud(.3); shake = Math.max(shake, 10); zapSfx(); }
  if (t === SLAM) { flash = 22; shake = 30; thud(1); whoosh(); dm.alt = 0; crack(dm.x, true, god ? '#ffd24a' : '#b14cff'); debris(dm.x, GY - 6, 14, '#8a8478'); hurt(u.a, [FINAL, 900, 26, 'launch', 1], 'ult'); stop = 0; fling(dm, 12 * f, 10); }
  if (shake) shake--; if (flash) flash--; if (sayT && !--sayT) say(''); dm.step(); stepPower();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (t >= UT.end) { ult = null; me.alt = 0; dm.alt = 0; me.face = f; punch(0, 1, 400, 225); me.play('idle'); }
}
function quizPanel(kind, t, pick) { // khung câu hỏi khoá màn hình
  const [title, q, ans] = QUIZ[kind], k = ease(clamp((t - UT.intro) / 10, 0, 1)) * clamp((UT.q + 6 - t) / 6, 0, 1); if (k <= 0) return;
  const x = 400 - 300, y = 70, w = 600, h = 190; g.save(); g.globalAlpha = k;
  g.fillStyle = 'rgba(4,6,16,.86)'; g.fillRect(x, y, w, h); g.strokeStyle = kind === 'si' ? '#ffd24a' : '#38e8ff'; g.lineWidth = 3; g.strokeRect(x + .5, y + .5, w, h);
  g.font = '800 15px "Segoe UI",sans-serif'; g.fillStyle = kind === 'si' ? '#ffd24a' : '#ff4fd8'; g.fillText('⚠ ' + title, x + 18, y + 28);
  g.font = '800 22px "Segoe UI",sans-serif'; g.fillStyle = '#ffffff'; g.fillText(q, x + 18, y + 64);
  ans.forEach((s, i) => { const bx = x + 18 + (i % 2) * 290, by = y + 86 + (i >> 1) * 44, sel = pick === i; g.fillStyle = sel ? (kind === 'si' ? '#5a4010' : '#2a1d48') : '#15182a'; g.fillRect(bx, by, 270, 34); g.strokeStyle = sel ? '#ffffff' : '#4a4e66'; g.lineWidth = 2; g.strokeRect(bx, by, 270, 34);
    g.font = '700 17px "Segoe UI",sans-serif'; g.fillStyle = '#eaeaf6'; g.fillText(s, bx + 12, by + 23); if (sel && t > UT.intro + 50 + (i ? 40 : 0) && t % 10 < 6) { g.fillStyle = '#ff5a5a'; g.fillText('✗ SAI', bx + 200, by + 23); } });
  const left = Math.max(0, (UT.q - t) / 60); g.fillStyle = '#ff5a5a'; g.fillRect(x, y + h - 6, w * clamp((UT.q - t) / (UT.q - UT.intro), 0, 1), 6);
  g.font = '800 13px "Segoe UI",sans-serif'; g.fillStyle = '#ffffff'; g.fillText('còn ' + left.toFixed(1) + ' giây · đối thủ không cử động được', x + 18, y + h - 12);
  g.restore();
}
function brainFx(x, y, t, god) { // đầu địch: sóng não loạn, chữ "!" và "?" bay
  for (let i = 0; i < 6; i++) { const an = t / 6 + i * 1.05, r = 26 + Math.sin(t / 3 + i) * 6; g.fillStyle = god ? (i % 2 ? '#ffd24a' : '#ffffff') : PXC[i % PXC.length]; g.fillRect(x + Math.cos(an) * r | 0, y + Math.sin(an) * r * .5 | 0, 6, 6); }
  g.font = '900 20px "Segoe UI",sans-serif'; g.fillStyle = '#ff5a5a'; g.fillText(t % 20 < 10 ? '?!' : '!?', x - 10, y - 30 - (t % 20));
}
function ultDraw() {
  const u = ult, t = u.t, god = u.kind === 'si', f = u.f;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2, rnd(-shake, shake) / 3);
  if (t < UT.intro) { // cận mặt Anh Khoa, kính loé
    const k = 3.4 + t * .01; g.fillStyle = god ? '#1a1206' : '#0c0818'; g.fillRect(-40, -40, W + 80, H + 80);
    for (let i = 0; i < 6; i++) disc(400, 210, 300 - i * 40, god ? `rgba(255,214,90,${.03 + i * .016})` : `rgba(177,76,255,${.03 + i * .016})`);
    stamp({ ...me.base(), head: 4, rock: 0, glow: god ? 1 : 0, shout: t > 30 }, god ? 2 : 1, 400, 330 + 180 * k, f, k);
    cineText(t < 26 ? 'Câu hỏi nè…' : (god ? 'Ngụy Quân Tử!' : 'Khoá màn hình!'), 400, 416, t < 26 ? 28 : 36, '#ffffff', clamp(t / 6, 0, 1) * clamp((UT.intro - t) / 6, 0, 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); if (t > UT.intro - 4) { g.fillStyle = `rgba(255,255,255,${(t - UT.intro + 4) / 4})`; g.fillRect(0, 0, W, H); } return;
  }
  g.drawImage(god ? bgc2 : bgc, 0, 0); g.fillStyle = `rgba(4,4,12,${t < UT.q ? .62 : .4})`; g.fillRect(-40, -40, W + 80, H + 80);
  if (t < UT.q) for (let i = 0; i < 18; i++) { g.globalAlpha = .25; g.fillStyle = god ? '#ffd24a' : PXC[i % 3]; g.fillRect((i * 97 + t * 3) % W, (i * 53) % H, 40, 2); g.globalAlpha = 1; } // màn hình rung nhiễu
  me.draw(); dm.draw(t >= H0 && t < SLAM && (t - H0) % HG < 4 ? (god ? 'rgba(255,240,180,.9)' : 'rgba(220,180,255,.9)') : t < UT.q ? 'rgba(90,110,160,.45)' : undefined);
  const hx = dm.x, hy = GY - (dm.alt || 0) - 150;
  if (t >= UT.q && t < SLAM) brainFx(hx, hy, t, god);
  if (!god && t >= UT.q && t < SLAM) { const [ax, ay] = [me.x + 30 * f, GY - 160]; for (let i = 0; i < 3; i++) { g.globalAlpha = .6; line(ax, ay - i * 8, hx, hy + 20 - i * 8, 3, i % 2 ? '#38e8ff' : '#b14cff'); } g.globalAlpha = 1; } // tay nhấc, dây nhiễu nối não
  if (god && u.bubbles) for (const b of u.bubbles) { const q = clamp((t - b.born) / 16, 0, 1); if (q >= 1) continue; const x = lerp(b.x, hx, q), y = lerp(b.y, hy, q) - Math.sin(q * Math.PI) * 30;
    g.font = '800 15px "Segoe UI",sans-serif'; const w = g.measureText(b.s).width + 14; g.fillStyle = '#fff6d0'; g.fillRect(x - w / 2, y - 14, w, 22); g.strokeStyle = '#2a1a08'; g.lineWidth = 2; g.strokeRect(x - w / 2, y - 14, w, 22); g.fillStyle = '#2a1a08'; g.fillText(b.s, x - w / 2 + 7, y + 2); }
  quizPanel(u.kind, t, u.pick);
  if (t >= SLAM) { const q = t - SLAM, k = ease(clamp(q / 20, 0, 1)), fade = clamp((UT.end - t) / 30, 0, 1); // não nổ tung
    g.globalAlpha = fade; for (let i = 0; i < 22; i++) { const an = i * .285, r = 160 * k * (.6 + (i % 4) * .15); g.fillStyle = god ? (i % 2 ? '#ffd24a' : '#ffffff') : PXC[i % PXC.length]; g.fillRect(hx + Math.cos(an) * r - 5 | 0, hy + 40 + Math.sin(an) * r * .7 - 5 | 0, 10, 10); }
    if (q < 12) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(hx, hy + 40, 60 + q * 14, 40 + q * 8, 0, 0, 6.3); g.fill(); } ring(hx, hy + 40, 220 * k, Math.max(1, 8 - q / 5), god ? '#ffd24a' : '#ff4fd8'); g.globalAlpha = 1;
    if (q > 30) cineText(god ? '…não nổ tung vì lải nhải.' : 'SÁT THƯƠNG NÃO.', 400, 200, 28, '#ffffff', clamp((q - 30) / 10, 0, 1) * fade); }
  for (const q of fx) q.draw(q.t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
  if (flash) { g.fillStyle = `rgba(255,255,255,${Math.min(.9, flash / 8)})`; g.fillRect(0, 0, W, H); }
}
