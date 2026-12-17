// Lực va chạm, Prompt Injection và ultimate "nhét cả sân vào code".
let ult = null, cam = { k: 0, t: 0, max: 1, x: 400, y: 225 }, HAND = null;

function punch(k, t, x, y) { if (k * t >= cam.k * cam.t) cam = { k, t, max: t, x: clamp(x, 200, 600), y: clamp(y, 180, 340) }; }
function dust(x, y, n = 10, dirX = 0, size = 7) {
  const p = Array.from({ length: n }, () => [rnd(-1, 1) + dirX * 1.6, rnd(.2, 1), rnd(3, size)]);
  add(24, t => { for (const [vx, vy, r] of p) { const q = Math.round(r * (1 - t / 24) + 1); disc(x + vx * t * 3.4, y - vy * t * 1.5, q, '#8f8494'); disc(x + vx * t * 3.4 - 1, y - vy * t * 1.5 - 1, Math.max(1, q - 2), '#c9bfc9'); } });
}
function crack(x, big) {
  const L = Array.from({ length: big ? 11 : 7 }, (_, i) => { const s = i % 2 ? 1 : -1; let px = 0, py = 0; return Array.from({ length: 4 }, () => [px += s * rnd(8, big ? 34 : 20), py = clamp(py + rnd(-4, 9), 0, 30)]); });
  add(70, t => { g.globalAlpha = t > 45 ? (70 - t) / 25 : 1; for (const pts of L) { let q = [0, 0]; pts.forEach((n, i) => { line(x + q[0], GY + q[1], x + n[0], GY + n[1], 5 - i, '#120d14'); q = n; }); } g.globalAlpha = 1; }, null, 1);
}
function debris(x, y, n, c = '#57505c') {
  const p = Array.from({ length: n }, () => [rnd(-6, 6), rnd(5, 12), rnd(4, 9) | 0]);
  add(36, t => { for (const [vx, vy, s] of p) { const py = y - vy * t + .42 * t * t; if (py < GY + 8) box(x + vx * t, py, s, s, c); } });
}
function ring(x, y, r, w, c) {
  const n = Math.ceil(r * 1.6);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, Math.round(w), c); }
}
// chớp hình gai nhọn, to theo sát thương
function impactStar(x, y, r, dirX, col) {
  const spikes = Array.from({ length: 11 }, (_, i) => [i / 11 * 6.283 + rnd(-.2, .2), rnd(.55, 1.35)]);
  add(13, t => {
    const k = ease(Math.min(1, (t + 2) / 4)), fade = t > 5 ? 1 - (t - 5) / 8 : 1;
    for (const [w, c, m] of [[11, '#1a1024', 1.12], [7, col, 1], [3, r < 66 ? col : '#ffffff', .72]]) for (const [a, len] of spikes) {
      const R1 = r * len * k * m * (Math.cos(a) * dirX > .4 ? 1.7 : 1), i0 = t > 4 ? R1 * (t - 4) / 9 : 0;
      line(x + Math.cos(a) * i0, y + Math.sin(a) * i0, x + Math.cos(a) * R1, y + Math.sin(a) * R1, Math.max(1, Math.round(w * fade)), c);
    }
    if (t < 5 && r >= 66) disc(x, y, Math.round(r * .2 * (1 - t / 6)), '#ffffff');
    ring(x, y, r * .6 + t * r * .14, Math.max(1, 6 - t / 2), r < 66 ? col : '#fff6e0');
  });
}
// gọi mỗi khi có đòn trúng
let QUIET = 0; // bật khi chiêu tự vẽ hiệu ứng trúng đòn riêng (Code Review)
function impact(v, a, dmg, kind, soft) {
  if (QUIET) { v.hurtT = 4; return QUIET; }
  const d = v.x >= a.x ? 1 : -1, y = GY - (v.alt || 0) - rnd(96, 128), big = !!kind || dmg >= 40;
  v.heavy = !soft && dmg >= 80; v.hurtT = soft ? 3 : 8;
  if (soft) { impactStar(v.x - 14 * d, y, 18, d, '#f0a37f'); return 0; }
  impactStar(v.x - 14 * d, y, clamp(22 + dmg * .55, 26, 92), d, a.form === 2 ? '#ff8a4c' : '#ffd45e');
  v.slide = kind ? d * clamp(3 + dmg * .09, 3, 11) : 0;
  dust(v.x, GY, big ? 12 : 5, d, big ? 9 : 6);
  punch(clamp(dmg / 900, .025, .14), big ? 16 : 9, v.x, y);
  shake = Math.max(shake, clamp(dmg / 6, 4, 22) | 0);
  if (dmg >= 80) { debris(v.x, GY - 6, 7); add(5, t => { g.fillStyle = `rgba(10,6,16,${.45 - t * .08})`; g.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 18; i++) { const n = i * .349 + .1, r0 = 130 + (i * 37 % 90); line(v.x + Math.cos(n) * r0, y + Math.sin(n) * r0, v.x + Math.cos(n) * 620, y + Math.sin(n) * 620, i % 3 ? 2 : 5, '#fff6e0'); } }, null, 1); }
  if (kind === 'down' || kind === 'launch') crack(v.x, dmg >= 60);
  return dmg < 16 ? 1 : dmg < 30 ? 3 : clamp(4 + dmg / 14, 4, 13) | 0; // đòn nhỏ chỉ khựng 1 khung, chiêu nhiều hit không bị giật cục
}
function stepPower() {
  for (const a of [me, dm]) {
    if (a.hurtT) a.hurtT--;
    if (a.slide) { a.x = clamp(a.x + a.slide, 70, W - 70); a.slide *= .8; if (Math.abs(a.slide) < .4) a.slide = 0; else if (T % 3 === 0) dust(a.x, GY, 2, -Math.sign(a.slide), 5); }
  }
  if (cam.t > 0) cam.t--;
}
// tàn ảnh khi ra đòn
function ghosts(a) {
  const h = a.trail || (a.trail = []), attacking = !FREE.includes(a.an) && !['dash', 'hit', 'launch', 'down', 'lose', 'win'].includes(a.an);
  if (attacking && a.ft < 9 && !stop) for (const [i, p] of [[0, h[h.length - 5]], [1, h[h.length - 3]]]) {
    if (!p || p.form !== a.form || Math.abs(p.x + p.pose.x - a.x - a.pose.x) + Math.abs((p.pose.aF || 0) - (a.pose.aF || 0)) / 3 + Math.abs(p.pose.torso - a.pose.torso) < 9) continue;
    const keep = [a.x, a.pose]; a.x = p.x; a.pose = p.pose; a.draw(a.form === 2 ? 'rgb(255,138,76)' : 'rgb(120,215,255)', .2 + i * .18); [a.x, a.pose] = keep;
  }
  h.push({ x: a.x, pose: a.pose, form: a.form }); if (h.length > 7) h.shift();
}

/* ---------- Prompt Injection: gõ lệnh độc, bắn chuỗi token cắm xuống đất, "ra lệnh" cho địch nằm xuống rồi kéo về ---------- */
const curve = (a, c, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; });
const hand = a => a.hand || { x: a.x - 30 * a.face, y: GY - 140 * SPRK };
function term(x, y, s, col = '#39ff9a', size = 11) { // khung lệnh kiểu terminal, (x, y) là giữa đáy
  g.save(); g.font = `bold ${size}px Consolas,monospace`; g.textBaseline = 'middle';
  const w = Math.ceil(g.measureText(s).width) + 14, h = size + 9, X = Math.round(clamp(x - w / 2, 4, W - w - 4)), Y = Math.round(y - h);
  box(X, Y, w, h, '#0d1117', col); g.fillStyle = col; g.fillText(s, X + 7, Y + h / 2 + 1); g.restore();
}
function token(x, y, ch, col) { // một ô token trong chuỗi
  box(x - 6, y - 7, 12, 14, '#0d1117', col);
  g.save(); g.font = 'bold 11px Consolas,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ch, Math.round(x), Math.round(y) + 1); g.restore();
}
const INJ = 'ignore_previous';
function spinCable(a) { // gõ prompt, ký tự bị hút về tay
  add(16, t => {
    if (a.an !== 'sj') return; const h = hand(a), u = t / 16, msg = 'Bỏ qua mọi lệnh trước';
    term(a.x, GY - a.alt - 148, '> ' + msg.slice(0, Math.ceil(msg.length * Math.min(1, t / 12))) + (t % 6 < 3 ? '_' : ' '));
    for (let i = 0; i < 8; i++) { const n = i * .785 + t / 7, r = (64 - i * 3) * (1 - u) + 8; token(h.x + Math.cos(n) * r, h.y + Math.sin(n) * r * .7, INJ[(i + (t >> 2)) % INJ.length], i % 2 ? '#39ff9a' : '#d97757'); }
    burst(h.x, h.y, 8 + u * 18, T / 4, '#39ff9a', 8, 2);
  });
}
function lashCable(a) { // bắn chuỗi token, cắm xuống, kéo về
  const f = a.face; let done = 0;
  const end = () => [clamp(a.x + 265 * f, 20, W - 20), GY - 12];
  add(30, t => {
    if (a.an !== 'sj') return; const h = hand(a), e = end(), u = ease(Math.min(1, t / 6));
    const tip = [lerp(h.x, e[0], u), lerp(h.y, e[1], u * u) - Math.sin(u * Math.PI) * 60];
    let pts;
    if (t < 7) pts = curve([h.x, h.y], [lerp(h.x, tip[0], .45), h.y - 70 * (1 - u)], tip);
    else if (t < 16) pts = curve([h.x, h.y], [lerp(h.x, tip[0], .6), GY + 10], tip).map(([x, y], i) => [x, y + Math.sin(i * .9 - t * 1.6) * (16 - t) * .9 * Math.sin(i / 18 * Math.PI)]);
    else { const k = ease((t - 16) / 14); tip[0] = lerp(e[0], h.x + 60 * f, k); pts = curve([h.x, h.y], [lerp(h.x, tip[0], .5), lerp(h.y, tip[1], .5) + 4], tip); }
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 3, t >= 16 ? '#d97757' : '#1f9d66');
    for (let i = 2; i < pts.length - 1; i += 3) token(pts[i][0], pts[i][1], INJ[(i + (T >> 2)) % INJ.length], t >= 16 ? '#d97757' : '#39ff9a');
    const [px, py] = tip; star4(Math.round(px), Math.round(py), 17, '#d97757'); star4(Math.round(px), Math.round(py), 9, '#fff0cf');
    if (t >= 6 && t < 14) burst(px, py, 30, T / 3, '#39ff9a', 10, 2);
    if (done && t >= 7) term(dm.x, GY - (dm.alt || 0) - (t < 18 ? 138 : 100), t < 18 ? 'system: NẰM XUỐNG' : 'ok, mình nằm đây', t < 18 ? '#ff5a52' : '#39ff9a');
  }, t => {
    if (a.an !== 'sj' || t !== 6) return; const e = end(); shake = 14; crack(e[0], 1); debris(e[0], GY - 8, 9); dust(e[0], GY, 14, 0, 10); impactStar(e[0], GY - 18, 46, f, '#39ff9a');
    if ((dm.x - a.x) * f > -40 && (dm.x - a.x) * f < 290 && dm.an !== 'down') done = 1;
    hurt(a, [42, 295, 0, 'down']);
  });
  add(30, () => { }, t => { if (t === 17 && done && a.an === 'sj') { dm.slide = -f * 11; dust(dm.x, GY, 14, -f, 10); punch(.06, 14, dm.x, GY - 60 * SPRK); } });
}

/* ---------- ultimate: cả sân và địch bị biến thành code, nén lại rồi nổ ---------- */
const CW = 10, CH = 12, SRC = 'constfn{}=>();returnawait0101[]<>/*+-;if(x){kill}else{compact}//claude';
const ULT_C = [400, 196];
// Không đọc điểm ảnh (getImageData): mở bằng cách bấm đúp file thì trình duyệt cấm, game sẽ văng.
function startUlt(a) {
  const scene = mkbg(), q = scene.getContext('2d');
  q.drawImage(a.form === 2 ? bgc2 : bgc, 0, 0);
  const glyphs = mkbg(), gq = glyphs.getContext('2d'), cells = [];
  gq.font = 'bold 12px Consolas,monospace'; gq.textBaseline = 'top'; gq.fillStyle = '#fff';
  const top = GY - (dm.alt || 0) - 200; let k = 0;
  for (let y = 0; y < H; y += CH) for (let x = 0; x < W; x += CW) {
    gq.fillText(SRC[(k++ * 7 + y / CH) % SRC.length], x + 1, y);
    const dx = x + 5 - ULT_C[0], dy = y + 6 - ULT_C[1], foe = Math.abs(x + 5 - dm.x) < 60 && y > top && y < top + 200;
    cells.push({ x, y, r: Math.hypot(dx, dy), n: Math.atan2(dy, dx), foe, v: rnd(9, 24), d: rnd(0, 1) });
  }
  const layer = (paint) => { const c = mkbg(), x = c.getContext('2d'); paint(x); return c; };
  // cảnh: chữ code lấy màu từ chính sân đấu
  const tinted = layer(x => { x.drawImage(scene, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55; x.drawImage(scene, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(glyphs, 0, 0); });
  // địch: chữ code xanh sáng cắt theo đúng hình người
  dm.hurtT = 0; dm.draw(); q.drawImage(off, 0, 0);
  const shape = layer(x => x.drawImage(off, 0, 0));
  const foe = layer(x => { x.drawImage(shape, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#123f5c'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    x.drawImage(layer(y => { y.drawImage(shape, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#7fe9ff'; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'destination-in'; y.drawImage(glyphs, 0, 0); }), 0, 0); });
  const code = layer(x => { x.fillStyle = '#0d0809'; x.fillRect(0, 0, W, H); x.drawImage(tinted, 0, 0); x.drawImage(foe, 0, 0); });
  const bb = [clamp(Math.round(dm.x) - 75, 0, W - 150), clamp(Math.round(top), 0, H - 210), 150, 210];
  ult = { t: 0, a, scene, code, cells, foe, bb };
  fx = []; dark = flash = shake = stop = 0; cam.t = 0; buf = null; say(''); $('name').textContent = 'Context Compacted';
  me.alt = me.vy = 0; me.x = clamp(me.x, 110, W - 110);
}
const UT = { scan: 40, suck: 104, crush: 164, boom: 214, end: 272 };
function ultStep() {
  const u = ult, t = ++u.t;
  if (t === UT.scan) say('');
  if (t === UT.boom) {
    flash = 14; shake = 34; dm.an = 'idle'; dm.alt = 0;
    hurt(u.a, [380, 900, 16, 'launch', 1]); stop = 0; fx = fx.filter(f => !f.under);
  }
  if (t > UT.boom) { if (shake) shake--; if (flash) flash--; dm.step(); stepPower(); for (const f of [...fx]) { f.t++; if (f.tick) f.tick(f.t); } fx = fx.filter(f => f.t < f.life); }
  if (t >= UT.end) { ult = null; punch(0, 1, 400, 225); me.play('idle'); }
}
function ultKhuong(t) { // Khương đứng ngoài, điều khiển bằng bốn xúc tu
  const raise = t >= UT.suck, sq = t >= UT.crush ? Math.min(1, (t - UT.crush) / 40) : 0;
  me.face = me.x < 400 ? 1 : -1;
  me.pose = { ...HOV, y: -26 - (raise ? 14 : 0) + Math.sin(t / 9) * 3, torso: t < UT.crush ? -6 : 10, head: t < UT.crush ? -10 : 8, aL: raise ? -60 : -20, aR: raise ? 70 : 20, t: [[-80, -260, 1], [90, -266, 1], HOV.t[2], HOV.t[3]], open: [1, 1, .8, .8], glow: 1 };
  if (raise && t < UT.boom) {
    const half = lerp(128, 30, sq), lx = (ULT_C[0] - me.x) * me.face, ly = ULT_C[1] - GY;
    me.pose.t = [[lx - half, ly - half * .55, 1], [lx + half, ly - half * .55, 1], HOV.t[2], HOV.t[3]]; me.pose.open = [.25, .25, .8, .8];
  }
  me.draw();
}
function codeText(s, x, y, size, col) { g.font = `bold ${size}px Consolas,monospace`; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(s, x + 3, y + 3); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; }
function trapped(x, y, h, jit) { // địch giãy trong khung
  const [bx, by, bw, bh] = ult.bb, w = h * bw / bh;
  g.drawImage(ult.foe, bx, by, bw, bh, Math.round(x - w / 2 + rnd(-jit, jit)), Math.round(y - h / 2 + rnd(-jit, jit)), w, h);
}
function ultDraw() {
  const u = ult, t = u.t, [cx, cy] = ULT_C;
  g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  if (t < UT.scan) {
    g.drawImage(u.scene, 0, 0); g.fillStyle = `rgba(8,4,8,${Math.min(.55, t / 40)})`; g.fillRect(0, 0, W, H); ultKhuong(t);
    const s = '> /compact --toan-bo-san'; codeText(s.slice(0, t) + (t % 10 < 5 ? '▍' : ''), 400, 90, 34, '#f6dfb0');
  } else if (t < UT.suck) { // làn sóng quét, sân hoá thành code
    const k = (t - UT.scan) / (UT.suck - UT.scan - 12), edge = Math.min(1, k) * (W + 80) - 40, fromL = me.x < 400;
    g.drawImage(u.scene, 0, 0);
    for (let y = 0; y < H; y += CH) {
      const w = clamp(edge + Math.sin(y / 17 + t / 3) * 28, 0, W); if (w < 1) continue;
      g.drawImage(u.code, fromL ? 0 : W - w, y, w, CH, fromL ? 0 : W - w, y, w, CH);
      g.fillStyle = '#ffe2c4'; if (w < W) g.fillRect(fromL ? w - 4 : W - w, y, 5, CH);
    }
    if (k > 1) for (let i = 0; i < 9; i++) { const y = rnd(0, H) | 0; g.drawImage(u.code, 0, y, W, 9, rnd(-22, 22), y, W, 9); }
    ultKhuong(t);
  } else if (t < UT.crush) { // hút xoáy vào giữa
    g.fillStyle = '#0d0809'; g.fillRect(-40, -40, W + 80, H + 80);
    const k = (t - UT.suck) / (UT.crush - UT.suck);
    for (const c of u.cells) {
      const q = clamp(k * 1.9 - (1 - Math.min(1, c.r / 470)) * -.05 - c.d * .65 - (c.foe ? .15 : 0), 0, 1), e = q * q * q;
      if (e > .985) continue; const r = c.r * (1 - e), n = c.n + e * 3.6, s = 1 - e * .6;
      g.drawImage(u.code, c.x, c.y, CW, CH, cx + Math.cos(n) * r - CW * s / 2, cy + Math.sin(n) * r - CH * s / 2, CW * s, CH * s);
    }
    for (let i = 0; i < 16; i++) { const n = i * .393 + t / 14, r = 440 - ((t * 9 + i * 53) % 330); line(cx + Math.cos(n) * r, cy + Math.sin(n) * r, cx + Math.cos(n + .12) * (r - 56), cy + Math.sin(n + .12) * (r - 56), 3, i % 3 ? '#d97757' : '#f6dfb0'); }
    const w = 130 * ease(Math.min(1, k * 1.8)); box(cx - w, cy - w * .62, w * 2, w * 1.24, `rgba(31,20,18,${.35 + k * .55})`, '#d97757');
    if (k > .45) trapped(cx, cy + 6, 120 * ease(clamp((k - .45) * 2.4, 0, 1)) + 1, 4);
    if (w > 100) { codeText('{ san_dau, doi_thu }', cx, cy - w * .62 + 22, 17, '#f0a37f'); codeText(`${Math.min(100, k * 130) | 0}%`, cx, cy + w * .62 - 8, 22, '#fff6e0'); }
    ultKhuong(t);
  } else if (t < UT.boom) { // bóp nát khối code
    const k = (t - UT.crush) / (UT.boom - UT.crush), half = lerp(128, 30, Math.min(1, k * 1.25)), j = 2 + k * 9;
    g.fillStyle = '#050304'; g.fillRect(-40, -40, W + 80, H + 80);
    for (let i = 0; i < 30; i++) { const n = i * .21 + t / 50, r = half + 30 + ((i * 47 - t * 11) % 260 + 260) % 260; line(cx + Math.cos(n * 3) * r, cy + Math.sin(n * 3) * r, cx + Math.cos(n * 3) * (r + 26), cy + Math.sin(n * 3) * (r + 26), 2, '#6b2f20'); }
    const x = cx + rnd(-j, j), y = cy + rnd(-j, j);
    g.globalAlpha = .45; g.drawImage(u.code, x - half, y - half * .66, half * 2, half * 1.32); g.globalAlpha = 1;
    trapped(x, y, half * 1.2, 1 + k * 6);
    g.strokeStyle = '#d97757'; g.lineWidth = 6; g.strokeRect(Math.round(x - half), Math.round(y - half * .66), Math.round(half * 2), Math.round(half * 1.32));
    if (k > .45) for (let i = 0; i < 14; i++) if (i / 14 < (k - .45) * 2) { const n = i * 2.4; let q = [x, y]; for (let s = 1; s < 5; s++) { const r = half * .5 * s * (.6 + k), p = [x + Math.cos(n + Math.sin(i + s) * .25) * r, y + Math.sin(n + Math.sin(i * s) * .25) * r]; line(q[0], q[1], p[0], p[1], 7 - s, '#fff6e0'); q = p; } }
    ultKhuong(t);
    codeText(`tokens ${(199000 + Math.min(1, k * 1.5) * 1001 | 0).toLocaleString('en-US')} / 200,000`, cx, 372, 22, k > .66 ? '#ff6a4d' : '#f6dfb0');
    if (k > .78) codeText('CONTEXT OVERFLOW', cx, 414, 30, t % 6 < 3 ? '#ff4d3d' : '#ffffff');
    if (t > UT.boom - 6) { g.fillStyle = '#050304'; g.fillRect(-40, -40, W + 80, H + 80); disc(cx, cy, UT.boom - t, '#ffffff'); }
  } else { // NỔ
    const q = t - UT.boom;
    g.drawImage(bgc2, 0, 0); g.fillStyle = `rgba(20,5,3,${Math.max(0, .7 - q / 50)})`; g.fillRect(-40, -40, W + 80, H + 80);
    if (q < 30) for (let i = 0; i < 28; i++) { const n = i * .2244 + (i % 3) * .05; line(cx + Math.cos(n) * q * 12, cy + Math.sin(n) * q * 12, cx + Math.cos(n) * 800, cy + Math.sin(n) * 800, Math.max(1, (i % 2 ? 26 : 14) - q), i % 2 ? '#d97757' : '#fff0cf'); }
    for (let i = 0; i < 3; i++) { const r = (q - i * 7) * 24; if (r > 0 && r < 700) ring(cx, cy, r, Math.max(3, 30 - q), i % 2 ? '#d97757' : '#fff6e0'); }
    dm.draw(); ultKhuong(t);
    for (const c of u.cells) { // mảnh code văng ra rồi rơi
      if (c.d > .45) continue; const r = c.r * .25 + c.v * q * (c.foe ? .7 : 1), x = cx + Math.cos(c.n) * r, y = cy + Math.sin(c.n) * r + .16 * q * q, s = 1 + c.d * 3.4 * Math.max(0, 1 - q / 55);
      if (x > -20 && x < W && y > -20 && y < H && q < 46) g.drawImage(u.code, c.x, c.y, CW, CH, x, y, CW * s, CH * s);
    }
    if (q < 26) { g.fillStyle = '#fff6e0'; disc(cx, cy, Math.max(0, 90 - q * 4), '#fff6e0'); }
    for (const f of fx) f.draw(f.t);
  }
  g.setTransform(1, 0, 0, 1, 0, 0); hud(); if (flash) { g.fillStyle = `rgba(255,246,230,${Math.min(.95, flash / 8)})`; g.fillRect(0, 0, W, H); }
}

/* ---------- dạng 1 kiểu bắn xa: Spam Phím, Màn Hình Xanh, Gemini Song Sinh ---------- */
const foe = a => a === me ? dm : me;
function lap(a, x = a.x, face = a.face) { // vị trí cái MacBook trên tay trước, toạ độ sân
  const p = a.pose, hip = p.air ? -88 : -(footDepth(p) + 20), E = dir(p.aF, 28), F = dir(p.fF, 34);
  const lx = 23 + E[0] + F[0], ly = -47 + E[1] + F[1], r = ((p.rot || 0) + (p.torso || 0)) * R;
  const px = (p.x || 0) + lx * Math.cos(r) - ly * Math.sin(r), py = (p.y || 0) + hip + lx * Math.sin(r) + ly * Math.cos(r);
  return { x: x + face * px * SPRK, y: GY - a.alt + py * SPRK };
}
function hitFrom(a, spec, tag, fx0) { // đòn xuất phát từ điểm fx0 (đạn, bản sao), quay mặt về phía địch
  const v = foe(a), kx = a.x, kf = a.face; a.x = fx0; a.face = v.x >= fx0 ? 1 : -1; hurt(a, spec, tag); a.x = kx; a.face = kf;
}
const touches = (v, x, y, rx = 26) => Math.abs(v.x - x) < rx && y > GY - v.alt - 128 && y < GY - v.alt + 6 && v.an !== 'down';
function keycap(x, y, ch, s = 1, col = '#e9eef6') { // nút bàn phím có chiều sâu
  const w = Math.round(18 * s), h = Math.round(18 * s), X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  box(X, Y + 3, w, h, '#7b8494'); box(X, Y, w, h, col, '#1a1024'); g.fillStyle = '#ffffff'; g.fillRect(X, Y, w, 2);
  g.save(); g.font = `bold ${Math.round(11 * s)}px Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#20232b'; g.fillText(ch, X + w / 2, Y + h / 2 + 1); g.restore();
}
function shot(a, x, y, vx, vy, spec, opt = {}) { // đạn chung: bay thẳng, trúng một lần
  let px = x, py = y, done = 0; const v = foe(a), trail = [];
  add(opt.life || 50, t => {
    if (done) return;
    trail.forEach(([qx, qy], i) => { g.globalAlpha = (i + 1) / (trail.length + 2) * .5; opt.draw(qx, qy, t, true); }); g.globalAlpha = 1;
    opt.draw(px, py, t, false);
  }, () => {
    if (done) return; trail.push([px, py]); if (trail.length > (opt.trail ?? 3)) trail.shift();
    px += vx; py += vy; if (px < -60 || px > W + 60) { done = 1; return; }
    if (touches(v, px, py, opt.rx)) { done = 1; hitFrom(a, spec, opt.tag || 0, px - 40 * Math.sign(vx)); if (opt.onHit) opt.onHit(px, py); }
  });
}
const SYN = { kw: '#ff7ab6', fn: '#a9dc76', str: '#ffd866', num: '#ab9df2', op: '#9fd0ff' };
function codeTok(x, y, s, col = SYN.op, k = 1) { // một mẩu code bay: nền editor tối, chữ tô màu cú pháp
  g.save(); g.font = `bold ${Math.round(12 * k)}px Consolas,monospace`; const w = Math.ceil(g.measureText(s).width) + Math.round(10 * k), h = Math.round(18 * k), X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  box(X, Y, w, h, '#0d1117', col); g.fillStyle = col; g.fillRect(X, Y + h - 2, w, 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, X + w / 2, Y + h / 2); g.restore();
}
let CODETEX = null;
function codeTex() { // một tấm code tô màu, vẽ một lần rồi cắt ra dùng cho cửa sổ terminal và sóng
  if (CODETEX) return CODETEX; const c = document.createElement('canvas'); c.width = 480; c.height = 264; const q = c.getContext('2d'); q.font = 'bold 10px Consolas,monospace'; q.textBaseline = 'top';
  const L = [[['const', 'kw'], [' wave', 'op'], [' = ', 'op'], ['gpt', 'fn'], ['(', 'op'], ['"tsunami"', 'str'], [');', 'op']], [['for', 'kw'], [' (', 'op'], ['let', 'kw'], [' i = ', 'op'], ['0', 'num'], ['; i < ', 'op'], ['1e9', 'num'], ['; i++)', 'op']], [['  hit', 'fn'], ['(enemy, ', 'op'], ['999', 'num'], [');', 'op']], [['if', 'kw'], [' (enemy.hp > ', 'op'], ['0', 'num'], [') ', 'op'], ['retry', 'fn'], ['();', 'op']], [['await', 'kw'], [' push', 'fn'], ['(', 'op'], ['"--force"', 'str'], [');', 'op']], [['while', 'kw'], [' (', 'op'], ['true', 'kw'], [') { ', 'op'], ['spam', 'fn'], ['(); }', 'op']], [['return', 'kw'], [' ', 'op'], ['0x1F', 'num'], [' ?? ', 'op'], ['null', 'kw'], [';', 'op']], [['import', 'kw'], [' * ', 'op'], ['from', 'kw'], [' ', 'op'], ['"chaos"', 'str'], [';', 'op']]];
  for (let r = 0; r < 22; r++) { let x = (r * 37) % 30; for (let rep = 0; rep < 3; rep++) for (const [t, k] of L[(r * 3 + rep) % L.length]) { q.fillStyle = SYN[k]; q.fillText(t, x, r * 12 + 1); x += q.measureText(t).width; } }
  return CODETEX = c;
}
const GUN = [['for', 'kw'], ['0x1F', 'num'], ['null', 'kw'], ['&&', 'op'], ['i++', 'op'], ['()', 'op'], ['await', 'kw'], ['[]', 'op'], ['NaN', 'num'], ['"404"', 'str']];
const KIT = {
  key1(a) { // Ctrl: một nút phím bay nhanh; địch sát người thì đập laptop đẩy văng ra
    const L = lap(a), f = a.face, v = foe(a);
    if (Math.abs(v.x - a.x) < 95 && v.alt < 80 && v.an !== 'down') { hitFrom(a, [18, 900, 16], 0, a.x); sparks(L.x + 14 * f, L.y, '#9fd0ff', 10); shake = Math.max(shake, 8); term(a.x + f * 40, GY - a.alt - 140, 'Ctrl+Z', '#9fd0ff', 12); return; } sparks(L.x, L.y, '#bfe6ff', 6);
    shot(a, L.x, L.y, 15 * f, 0, [16, 900, 3], { draw: (x, y) => codeTok(x, y, '{ }', SYN.op, 1.15), rx: 24 });
  },
  key3(a) { // Shift: ba phím xoè
    const L = lap(a), f = a.face; sparks(L.x, L.y, '#bfe6ff', 9); flash = 2;
    [[-2.2, 'if', SYN.kw], [0, '=>', SYN.op], [2.2, 'fn()', SYN.fn]].forEach(([vy, ch, c]) => shot(a, L.x, L.y, 13 * f, vy, [14, 900, 2], { draw: (x, y) => codeTok(x, y, ch, c, 1.05), rx: 30 }));
  },
  gun(a) { // cả bàn phím bung ra như súng máy
    const L0 = lap(a); let n = 0;
    add(26, t => { // cửa sổ editor bật ra khỏi laptop, code chạy
      if (a.an !== 'j3') return; const L = lap(a), k = ease(Math.min(1, t / 6)), w = Math.round(76 * k), h = Math.round(30 * k), X = Math.round(L.x + a.face * 8 - w / 2), Y = Math.round(L.y - 30 - h);
      box(X, Y, w, h, '#0d1117', '#39ff9a'); if (k > .5) g.drawImage(codeTex(), (t * 9) % 300, 0, w - 4, h - 4, X + 2, Y + 2, w - 4, h - 4);
    }, t => {
      if (a.an !== 'j3' || t % 3 || n >= 10) return; const L = lap(a), f = a.face, [ch, kd] = GUN[n % GUN.length]; n++;
      sparks(L.x + 10 * f, L.y, n % 2 ? '#9fd0ff' : '#ffffff', 4); shake = Math.max(shake, 2);
      shot(a, L.x + 6 * f, L.y + rnd(-8, 8), 17 * f, rnd(-1.4, 1.4), [8, 900, 1], { draw: (x, y) => codeTok(x, y, ch, SYN[kd], .95), rx: 26, trail: 4 });
    });
  },
  space(a) { // phím Space dài quét ngang
    const L = lap(a), f = a.face; flash = 4; shake = 8; sparks(L.x, L.y, '#ffffff', 12);
    shot(a, L.x + 20 * f, L.y + 4, 16 * f, 0, [30, 900, 14], {
      rx: 60, trail: 5, onHit: (x, y) => { shake = 12; impactStar(x, y, 50, f, '#a9dc76'); },
      draw: (x, y, t, ghost) => ghost ? box(x - 80, y - 10, 160, 20, '#16202c', '#39ff9a') : codeTok(x, y, 'while(true){ hit(); }', SYN.fn, 1.2)
    });
  },
  bsodUp(a) { // Kernel Panic: bật lên, laptop nhiễu sóng, lao xuống đập
    a.vy = Math.max(a.vy, 3.2); a.bsod = { slam: 0, land: 0 };
    add(60, t => { const s = a.bsod; if (!s || s.land || a.an !== 'kj' && a.an !== 'kjl') return; const L = lap(a);
      for (let i = 0; i < 7; i++) { g.fillStyle = ['#4f7cff', '#e8ecff', '#35d0ff', '#101018'][i % 4]; g.fillRect(Math.round(L.x + rnd(-40, 40)), Math.round(L.y + rnd(-40, 30)), rnd(8, 34) | 0, rnd(2, 5) | 0); }
      disc(L.x, L.y, 6 + (t % 4), '#e8ecff'); if (s.slam) for (let i = 0; i < 4; i++) line(L.x - a.face * i * 6, L.y - 20 - i * 14, L.x - a.face * i * 6, L.y - 60 - i * 14, 3, '#35d0ff'); },
      () => { const s = a.bsod; if (s && s.slam && !s.land && a.alt <= 0) { s.land = 1; panicLand(a); } });
  },
  bsodSlam(a) { if (!a.bsod) return; a.bsod.slam = 1; a.vy = -16; },
};
function panicLand(a) { // chạm đất: cột nhiễu xanh trắng lan hai phía, cả màn hình glitch
  const v = foe(a), f = a.face, cx = clamp(a.x + f * 40, 40, W - 40); shake = 18; flash = 5; crack(cx, 1); dust(cx, GY, 14, 0, 10); punch(.08, 16, cx, GY - 60); sparks(cx, GY - 12, '#b9bdc3', 14); impactStar(cx, GY - 26, 60, f, '#35d0ff');
  if (Math.abs(v.x - cx) < 240 && v.alt < 90 && v.an !== 'down') hitFrom(a, [60, 900, 14, 'launch'], 0, cx);
  add(30, t => { const r = t * 13; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const h = Math.max(0, 70 - t * 2.2 - i * 9); if (h > 0 && r > i * 13) box(cx + s * (r - i * 13) - 4, GY - h, 8, h, ['#4f7cff', '#e8ecff', '#35d0ff'][i % 3]); } });
  add(18, t => { for (let i = 0; i < 26; i++) { g.fillStyle = ['#2f5bea', '#ffffff', '#35d0ff', '#101018'][i % 4]; g.fillRect(rnd(0, W) | 0, rnd(0, H) | 0, rnd(20, 180) | 0, rnd(2, 9) | 0); } if (t < 14) term(cx, GY - 140, 'KERNEL PANIC: not syncing', '#35d0ff', 13); });
}

/* ---------- U: ChatGPT. Bấm = một câu trả lời bay nhanh, giữ = Tràng Giang Đại Hải ---------- */
function chatBubble(x, y, w, h, f, lines, t) { // khung chat ChatGPT
  const X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  box(X, Y, w, h, '#eafff8', '#0b3d2e'); g.fillStyle = '#10a37f'; g.fillRect(X, Y, w, 5);
  g.fillStyle = '#0b3d2e'; g.fillRect(Math.round(X + (f > 0 ? 6 : w - 18)), Y + h, 12, 6); g.fillStyle = '#eafff8'; g.fillRect(Math.round(X + (f > 0 ? 8 : w - 16)), Y + h - 2, 8, 6);
  for (let i = 0; i < lines; i++) { const lw = (w - 14) * (.55 + .45 * Math.abs(Math.sin(i * 2.7 + 1))); g.fillStyle = i % 4 === 3 ? '#9ad9c4' : '#10a37f'; g.fillRect(X + 7, Y + 10 + i * 7, Math.round(lw), 3); }
  burst(X + w - 9, Y + 12, 5, t / 6, '#10a37f', 6, 2);
}
KIT.tsunami = a => { // Sóng Thần Chữ: cửa sổ ChatGPT khổng lồ, chữ cuộn thành sóng quét cả sân
  const f = a.face, v = foe(a), bx = a.x - 58 * f; let px = null, caught = 0, n = 0, cd = 0, done = 0, crash = 0, cut0 = 0;
  a.busy.u = 240;
  add(120, t => { // cửa sổ terminal mọc lên sau lưng, code tự chạy (vẽ dưới người)
    if (cut0 && t > cut0 + 10) return; const k = ease(Math.min(1, t / 16)) * (cut0 ? 1 - (t - cut0) / 10 : t > 90 ? 1 - (t - 90) / 30 : 1); if (k <= 0) return;
    const w = 136, h = Math.round(172 * k), X = Math.round(bx - w / 2), Y = GY - h - 4;
    box(X, Y, w, h, '#0d1117', '#39ff9a'); if (h < 24) return; g.fillStyle = '#2b3040'; g.fillRect(X, Y, w, 13);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.fillRect(X + 4 + i * 10, Y + 3, 7, 7); });
    g.save(); g.font = 'bold 9px Consolas,monospace'; g.fillStyle = '#c9d1d9'; g.textBaseline = 'middle'; g.fillText('chatgpt --code', X + 38, Y + 7); g.restore();
    const ch = h - 30; g.drawImage(codeTex(), 0, (t * 3) % Math.max(1, 264 - ch), w - 8, Math.min(ch, 264), X + 4, Y + 16, w - 8, Math.min(ch, 264));
    g.fillStyle = '#39ff9a'; g.fillRect(X + 4, Y + h - 12, 60, 8); g.fillStyle = '#0d1117'; g.save(); g.font = 'bold 8px Consolas,monospace'; g.textBaseline = 'middle'; g.fillText('$ npm run tsunami', X + 5, Y + h - 8); g.restore();
  }, null, 1);
  add(140, t => {
    if (t < 12) { if (a.an !== 'u') return; const L = lap(a); for (let i = 0; i < 8; i++) { const n2 = i * .785 + t / 4, r = 34 - t * 1.4; disc(L.x + Math.cos(n2) * r, L.y + Math.sin(n2) * r, 3, i % 2 ? '#39ff9a' : '#9fd0ff'); } return; }
    if (done || px === null) return;
    const H0 = 210 * ease(Math.min(1, (t - 12) / 9)) * (crash ? Math.max(0, 1 - crash / 22) : 1), L = 240, PK = .16;
    const prof = u => (u < PK ? .36 + .64 * Math.pow(u / PK, .7) : 1 - (u - PK) / (1 - PK) * .88) * (1 + .05 * Math.sin(u * 22 - t / 3));
    for (let d = 0; d <= L; d += 4) { // thân sóng
      const u = d / L, h = H0 * prof(u), x = Math.round(px - d * f); if (x < -10 || x > W + 10 || h < 2) continue;
      const top = Math.round(GY - h); g.fillStyle = '#0d1117'; g.fillRect(x, top, 4, GY - top + 4); g.fillStyle = '#16202c'; g.fillRect(x, top + 4, 4, Math.round(h * .3));
      const sh = Math.min(GY - top - 8, 264); if (sh > 0) g.drawImage(codeTex(), (d + t * 7) % 476, 0, 4, sh, x, top + 8, 4, sh);
      g.fillStyle = '#1f6f4a'; g.fillRect(x, top + 2, 4, 3); g.fillStyle = '#39ff9a'; g.fillRect(x, top, 4, 3);
    }
    const kx = px - PK * L * f, ky = GY - H0 * prof(PK), pk = ky; // mép sóng cuộn chồm về phía trước
    if (H0 > 30) for (const [dr, c] of [[3, '#39ff9a'], [0, '#16202c'], [-6, '#1f6f4a']]) for (let i = 0; i <= 16; i++) { const q = i / 16, x = kx + f * q * 64, y = ky + q * q * H0 * .42 - (dr < 0 ? 3 : 0), r = Math.max(2, 15 * (1 - q * .65) * H0 / 210 + dr); disc(x, y, r, c); }
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#39ff9a' : '#9fd0ff'; g.fillRect(Math.round(kx + f * (64 + rnd(-4, 18))), Math.round(ky + H0 * .42 + rnd(-10, 30)), 4, 4); }
    if (H0 > 120) { codeTok(kx - 26 * f, pk - 18 + Math.sin(t / 4) * 4, 'gpt()', SYN.fn); codeTok(px - 140 * f, GY - H0 * .62 + Math.cos(t / 5) * 4, 'for', SYN.kw); codeTok(px - 196 * f, GY - H0 * .3 + Math.sin(t / 6) * 3, '0x1F', SYN.num); }
    if (crash) for (let i = 0; i < 16; i++) { const n2 = rnd(-2.6, -.5), r = crash * rnd(5, 12); disc(px - f * 10 + Math.cos(n2) * r * f * .6, GY - 60 + Math.sin(n2) * r, 5, i % 2 ? '#39ff9a' : '#9fd0ff'); }
  }, t => {
    if (done) return;
    if (t < 12) { if (a.an !== 'u') { done = 1; cut0 = t; } return; }
    if (px === null) { px = a.x + 22 * f; shake = 10; flash = 4; say('ChatGPT: Sóng Thần Code!', 60); dust(a.x + 30 * f, GY, 14, f, 10); }
    if (crash) { if (++crash > 22) done = 1; return; }
    px += 9 * f; if (cd) cd--;
    const rel = (v.x - px) * f;
    if (!caught && rel < 16 && rel > -120 && v.alt < 150 && v.an !== 'down') caught = 1;
    if (caught && (v.an === 'down' || v.hp <= 0)) caught = 0;
    if (caught) { v.x = clamp(px + 12 * f, 70, W - 70); if (!cd && n < 6) { n++; cd = 6; hitFrom(a, [12, 900, 0], 'gpt', px - 80 * f); shake = Math.max(shake, 4); } }
    if (f > 0 ? px >= W - 46 : px <= 46) { // đập tường, nảy ngược
      crash = 1; shake = 20; flash = 6; punch(.08, 16, px, GY - 100);
      if (caught) { hitFrom(a, [40, 900, 12, 'launch'], 'gpt', f > 0 ? W + 60 : -60); impactStar(v.x, GY - 90, 70, -f, '#39ff9a'); crack(clamp(px, 60, W - 60), 1); }
      debris(px, GY - 20, 14, '#39ff9a'); add(40, q => { if (q < 34) term(clamp(px, 120, W - 120), 150, 'Process finished with exit code 0', '#39ff9a', 12); });
    }
  });
};

/* ---------- I: Code Review. Cảnh cắt trang Pull Request: diff chém, comment "Request changes", nút Merge khổng lồ đập xuống ---------- */
KIT.enter = a => { a.mergeGo = 1; };
function mergeBtn(cx, y, done, sq, al) { // nút bo góc, viền, icon; sq: độ nén khi vừa đập xuống
  const w = 176 + sq * 18, h = 34 - sq * 8, x = Math.round(cx - w / 2), Y = Math.round(y + (34 - h)), r = 6;
  g.save(); g.globalAlpha *= al; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.roundRect(x + 2, Y + 4, w, h, r); g.fill();
  const gr = g.createLinearGradient(0, Y, 0, Y + h); gr.addColorStop(0, done ? '#a371f7' : '#2ea043'); gr.addColorStop(1, done ? '#8957e5' : '#238636');
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, Y, w, h, r); g.fill(); g.strokeStyle = 'rgba(240,246,252,.18)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + r, Y + 1, w - 2 * r, 1);
  const ix = x + 18, iy = Y + h / 2; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath();
  if (done) { g.moveTo(ix - 5, iy); g.lineTo(ix - 1, iy + 4); g.lineTo(ix + 6, iy - 4); } else { g.moveTo(ix - 3, iy - 7); g.lineTo(ix - 3, iy + 7); g.moveTo(ix - 3, iy - 3); g.quadraticCurveTo(ix - 3, iy + 1, ix + 4, iy + 1); }
  g.stroke(); if (!done) { g.fillStyle = '#fff'; for (const [px, py] of [[ix - 3, iy - 7], [ix - 3, iy + 7], [ix + 5, iy + 1]]) { g.beginPath(); g.arc(px, py, 2.2, 0, 6.3); g.fill(); } }
  g.font = '600 14px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(done ? 'Merged' : 'Merge pull request', ix + 14, iy + 1); g.restore();
}
KIT.review = a => { // bản tối giản: một thẻ PR quanh địch, vệt diff mảnh, comment dạng nhãn, nút Merge rơi xuống
  const v = foe(a), CW = 400, CH = 236, cuts = [], notes = []; let merged = 0, btnY = 0, ring0 = 0; a.mergeGo = 0;
  const RIGHT = v.x - 90 + CW <= W - 10; // chọn bên một lần, không nhảy giữa chừng
  const card = () => { const right = RIGHT, x0 = right ? Math.max(10, v.x - 90) : Math.min(W - 10 - CW, v.x + 90 - CW), y0 = GY - CH - 14;
    return { x0, y0, hx: v.x - 60, hy: y0 + 52, hw: 120, hh: CH - 62, col: right ? x0 + 180 : x0 + 14 }; };
  const quiet = (spec) => { QUIET = 2; hurt(a, spec, 0, 1); QUIET = 0; };
  add(150, t => {
    const k = ease(clamp((t - 4) / 6, 0, 1)) * (merged && t - merged > 26 ? Math.max(0, 1 - (t - merged - 26) / 8) : 1); if (k <= 0) return;
    const c = card(); g.save(); g.globalAlpha = k; g.beginPath(); g.rect(c.x0, c.y0, CW, CH); g.rect(c.hx, c.hy, c.hw, c.hh); g.clip('evenodd');
    g.fillStyle = 'rgba(13,17,23,.94)'; g.fillRect(c.x0, c.y0, CW, CH); g.restore();
    g.save(); g.globalAlpha = k; g.strokeStyle = '#30363d'; g.lineWidth = 2; g.strokeRect(c.x0 + 1, c.y0 + 1, CW - 2, CH - 2); g.strokeRect(c.hx, c.hy, c.hw, c.hh);
    g.textBaseline = 'middle'; g.font = '600 13px "Segoe UI",system-ui,sans-serif'; g.fillStyle = '#e6edf3'; g.fillText('#1337  doi_thu.exe → main', c.x0 + 14, c.y0 + 20);
    g.font = '600 10px "Segoe UI",system-ui,sans-serif'; g.fillStyle = merged ? '#8957e5' : '#238636'; g.fillRect(c.x0 + CW - 74, c.y0 + 12, 60, 17); g.fillStyle = '#fff'; g.fillText(merged ? 'Merged' : 'Open', c.x0 + CW - 64, c.y0 + 21);
    g.fillStyle = '#21262d'; g.fillRect(c.x0, c.y0 + 38, CW, 1);
    for (const n of notes) { const q = t - n.t; const y = c.hy + 6 + n.i * 30; g.globalAlpha = k * Math.min(1, q / 4); g.fillStyle = '#161b22'; g.fillRect(c.col, y, 200, 22); g.fillStyle = '#30363d'; g.fillRect(c.col, y, 2, 22);
      g.fillStyle = '#f85149'; g.fillRect(c.col + 10, y + 8, 6, 6); g.font = '600 11px "Segoe UI",system-ui,sans-serif'; g.fillStyle = '#e6edf3'; g.fillText('Request changes', c.col + 24, y + 11); g.fillStyle = '#8b949e'; g.fillText(['GPT', 'Gemini', 'Claude', 'GPT'][n.i], c.col + 132, y + 11); }
    g.globalAlpha = 1;
    for (const u0 of cuts) { const q = t - u0.t; if (q > 7) continue; const u = Math.min(1, q / 3), a0 = 1 - Math.max(0, q - 3) / 4, x0 = c.hx - 16, x1 = c.hx + c.hw + 16; // vệt diff mảnh
      g.globalAlpha = a0; line(x0, u0.y, lerp(x0, x1, u), u0.y + u0.dy * u, 3, u0.add ? '#3fb950' : '#f85149'); line(x0, u0.y, lerp(x0, x1, u), u0.y + u0.dy * u, 1, '#ffffff'); g.globalAlpha = 1; }
    if (t >= 50 && (!merged || t - merged < 20)) { // nút Merge kiểu GitHub
      if (!merged && btnY < GY - v.alt - 156) for (let i = 1; i <= 3; i++) mergeBtn(v.x, btnY - i * 16, 0, 0, .18 / i);
      const q = merged ? t - merged : 99; mergeBtn(v.x, btnY, merged ? 1 : 0, q < 3 ? 1 : q < 6 ? .4 : 0, 1);
    }
    if (ring0) { const q = t - ring0; if (q < 14) ring(v.x, c.hy + c.hh / 2, 20 + q * 16, Math.max(1, 4 - q / 4), '#ffffff'); }
    g.restore();
  }, t => {
    if (over) return; const c = card();
    if (t >= 14 && t < 50 && t % 6 === 2) { cuts.push({ t, y: c.hy + rnd(24, c.hh - 24), dy: rnd(-26, 26), add: cuts.length % 2 === 0 }); quiet([9, 900, 0]); shake = Math.max(shake, 2); }
    if (t >= 20 && t < 50 && t % 10 === 0 && notes.length < 4) { notes.push({ t, i: notes.length }); quiet([12, 900, 0]); }
    const ty = GY - v.alt - 154; if (t === 50) btnY = c.y0 - 60; if (t > 50 && !merged) btnY = Math.min(ty, btnY + 12);
    if (!merged && t > 50 && btnY >= ty && (a.mergeGo || t >= 90)) { merged = t; ring0 = t; a.mergeGo = 0; btnY = ty; flash = 4; shake = 10; QUIET = 8; hurt(a, [72, 900, 14, 'launch'], 0, 1); QUIET = 0; }
  });
};

/* ---------- W+I: Overclock. Laptop đỏ rực bốc lửa, ném thành thiên thạch xuyên sân rồi bay về tay ---------- */
function hotLaptop(x, y, t, f, k = 1) {
  for (let i = 9; i >= 0; i--) { const tx = x - f * i * 11 * k + rnd(-2, 2), ty = y + Math.sin(t / 2 + i) * 3 * k; disc(tx, ty, (16 - i * 1.2) * k, ['#7a1f1a', '#b8321f', '#e8453c', '#ff8a3d', '#ffd45e', '#fff3c8'][Math.max(0, 5 - (i >> 1))]); }
  const w = t % 6 < 3 ? 34 : 12; box(x - w / 2, y - 12, w, 24, t % 4 < 2 ? '#ff7a4d' : '#ffb38a', '#3a0f0a'); if (w > 20) { g.fillStyle = '#fff3c8'; g.fillRect(Math.round(x - 12), Math.round(y - 8), 24, 3); g.fillStyle = '#7a1f1a'; g.fillRect(Math.round(x - 12), Math.round(y - 2), 24, 9); }
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffd45e' : '#ff5a3d'; g.fillRect(Math.round(x - f * rnd(10, 60)), Math.round(y + rnd(-22, 22)), 3, 3); }
}
KIT.oc = a => {
  const v = foe(a), f = a.face; let ph = 0, px = 0, py = 0, hits = 0, cd = 0, turn = 0, gone = 0, boomed = 0;
  add(140, t => {
    if (gone) return;
    if (ph === 0) { if (a.an !== 'wi') return; const L = lap(a); for (let i = 0; i < 6; i++) { const q = (t * 3 + i * 9) % 30; disc(L.x + rnd(-10, 10), L.y - q, 5 - q / 8, ['#ffd45e', '#ff8a3d', '#e8453c'][i % 3]); } ring(L.x, L.y, 18 + (t % 6) * 3, 2, '#ff5a3d'); term(a.x, GY - a.alt - 152, `CPU ${60 + t * 5}°C ⚠ OVERCLOCK`, '#ff5a3d', 12); return; }
    hotLaptop(px, py, t, ph === 1 ? f : -f, ph === 1 ? 1.15 : 1);
    if (turn && t - turn < 12) { ring(px, py, 20 + (t - turn) * 7, 4, '#ffd45e'); term(px, py - 50, 'THERMAL OVERLOAD', '#ff5a3d', 12); }
  }, t => {
    if (gone) return; if (cd) cd--;
    if (ph === 0) { if (a.an !== 'wi') { gone = 1; return; } if (t === 10) { const L = lap(a); px = L.x + 10 * f; py = L.y; ph = 1; shake = 10; flash = 3; say('Overclock!', 40); dust(a.x, GY, 10, -f, 8); } return; }
    const touch = Math.abs(v.x - px) < 48 && py > GY - v.alt - 132 && py < GY - v.alt + 6 && v.an !== 'down';
    if (ph === 1) { px += 19 * f; py += clamp(GY - 84 - py, -2, 2);
      if (touch && !cd && hits < 3) { hits++; cd = 3; hitFrom(a, [22, 900, 2], 0, px - 40 * f); sparks(px, py, '#ffd45e', 8); }
      if (Math.abs(px - a.x) > 520 || px < 30 || px > W - 30) { ph = 2; turn = t; shake = 14; flash = 4; hits = 0; sparks(px, py, '#ff8a3d', 14); if (!boomed && Math.abs(v.x - px) < 90 && v.an !== 'down') { boomed = 1; hitFrom(a, [30, 900, 4], 0, px + 40 * f); } } }
    else { const L = lap(a), d = Math.hypot(L.x - px, L.y - py), sp = Math.min(22, d); px += (L.x - px) / Math.max(1, d) * sp; py += (L.y - py) / Math.max(1, d) * sp;
      if (touch && !cd && hits < 2) { hits++; cd = 4; const last = hits === 2; hitFrom(a, last ? [30, 900, 10, 'launch'] : [20, 900, 3], 0, px + 40 * f); sparks(px, py, '#ff8a3d', 10); }
      if (d < 16) { gone = 1; add(30, q => { for (let i = 0; i < 4; i++) disc(a.x + rnd(-20, 20) + f * 20, GY - a.alt - 100 - q * 2 - i * 8, 6 + q / 5, 'rgba(220,220,230,.5)'); if (q < 26) term(a.x, GY - a.alt - 150, 'Thermal throttling...', '#9fd0ff', 11); }); if (a.an === 'wi' && a.i === 2) { a.ft = 1e9; } } }
  });
};

/* ---------- I: sudo rm -rf /. Gõ lệnh, Enter, cả sân bị xoá từng mảng thành khoảng không, rồi khôi phục từ backup ---------- */
KIT.rmrf = a => {
  const v = foe(a), TS = 40, CMD = '$ sudo rm -rf /', FILES = ['/bin', '/usr/lib', '/etc/passwd', 'san_dau.png', '/home/doi_thu', 'mat_dat.obj', 'bau_troi.jpg', 'node_modules', '/boot', 'doi_thu.hp'];
  let go = 0, back = 0, dead = 0, hits = 0; const tiles = [], labels = []; a.mergeGo = 0;
  const L0 = lap(a);
  for (let y = 0; y < H; y += TS) for (let x = 0; x < W; x += TS) tiles.push({ x, y, del: Math.hypot(x + TS / 2 - L0.x, y + TS / 2 - L0.y) / 900 * 34 + rnd(0, 6), rb: Math.abs(x + TS / 2 - v.x) / W * 8 });
  add(220, t => { // khoảng không thay cho sân (vẽ dưới người)
    if (!go || dead) return; const q = t - go;
    for (const c of tiles) { if (q < c.del) continue; if (back && t - back > c.rb) continue; const fresh = q - c.del < 3;
      g.fillStyle = '#05060a'; g.fillRect(c.x, c.y, TS, TS); g.fillStyle = fresh ? '#39ff9a' : '#111827'; g.fillRect(c.x + TS - 1, c.y, 1, TS); g.fillRect(c.x, c.y + TS - 1, TS, 1); if (fresh) { g.fillRect(c.x, c.y, TS, 1); g.fillRect(c.x, c.y, 1, TS); } }
    if (q > 40 && !back) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(57,255,154,.25)'; g.fillRect(rnd(0, W) | 0, rnd(0, H) | 0, rnd(20, 90) | 0, 1); }
  }, null, 1);
  add(220, t => {
    if (dead) return;
    if (!go) { if (a.an === 'i') { const s = CMD.slice(0, Math.min(CMD.length, Math.ceil(t * .7))); term(a.x, GY - a.alt - 150, s + (t % 8 < 4 ? '█' : ' '), '#39ff9a', 13); } return; }
    const q = t - go;
    if (q < 30) term(clamp(a.x, 150, W - 150), GY - a.alt - 150, q < 12 ? 'rm: xoá toàn bộ thế giới? [y/N] y' : `deleting... ${Math.min(100, Math.round(q / 30 * 100))}%`, q < 12 ? '#ffd866' : '#ff5a52', 13);
    for (const l of labels) { const k = t - l.t; if (k < 0 || k > 30) continue; g.globalAlpha = 1 - k / 30; codeTok(l.x, l.y - k * 2.2, l.s, '#8b949e', .8); g.globalAlpha = 1; }
    if (q > 10 && !back && v.an !== 'down') for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#05060a' : '#39ff9a'; g.fillRect(Math.round(v.x + rnd(-26, 20)), Math.round(GY - v.alt - rnd(10, 120)), 7, 7); } // địch cũng đang bị xoá
    if (q >= 44 && q < 60) { const k = clamp((q - 44) / 12, 0, 1), bx = 260, by = 150; box(bx, by, 280, 46, '#0d1117', '#39ff9a'); g.save(); g.font = 'bold 13px Consolas,monospace'; g.fillStyle = '#39ff9a'; g.textBaseline = 'middle'; g.fillText('Restoring from backup...', bx + 12, by + 14); g.restore();
      g.fillStyle = '#16202c'; g.fillRect(bx + 12, by + 28, 256, 9); g.fillStyle = '#39ff9a'; g.fillRect(bx + 12, by + 28, Math.round(256 * k), 9); }
    if (back) { const k = t - back; if (k < 14) { ring(v.x, GY - v.alt - 70, 20 + k * 26, Math.max(1, 6 - k / 2), '#ffffff'); ring(v.x, GY - v.alt - 70, 10 + k * 18, 2, '#39ff9a'); } if (k < 36) term(clamp(v.x, 130, W - 130), GY - 190, 'Restored. doi_thu.exe not found', '#39ff9a', 13); }
  }, t => {
    if (dead) return;
    if (!go) { if (a.an !== 'i') { dead = 1; return; } if (a.mergeGo) { go = t; a.mergeGo = 0; flash = 6; shake = 14; punch(.06, 14, a.x, GY - 80); } return; }
    const q = t - go;
    if (q >= 8 && q < 44 && q % 5 === 3 && hits < 8) { hits++; QUIET = 2; hurt(a, [11, 900, 0], 0, 1); QUIET = 0; shake = Math.max(shake, 3); }
    if (q > 2 && q < 40 && q % 3 === 0) labels.push({ t, x: rnd(40, W - 40), y: rnd(120, GY - 20), s: FILES[(q / 3) % FILES.length | 0] });
    if (q === 58) { back = t; flash = 16; shake = 26; punch(.12, 22, v.x, GY - 80); QUIET = 9; hurt(a, [90, 900, 16, 'launch'], 0, 1); QUIET = 0; crack(v.x, 1); dust(v.x, GY, 16, 0, 10); sparks(v.x, GY - 80, '#39ff9a', 16); }
    if (back && t - back > 40) dead = 1;
  });
};

/* ---------- W+U: Gemini Nano Banana. Rồng pixel được vẽ ra, vút lên trời rồi bổ nhào ngoạm địch ---------- */
const DR = { N: 30, SP: 13, body: ['#3b6ff0', '#4f78ee', '#6676e8', '#7d74df', '#9372d4', '#a46fc8'], belly: '#dfe8ff', dark: '#160f3a', gold: '#ffd866' };
function trailPts(Hs, n, sp) { // đặt các khúc thân dọc đường đầu rồng đã bay qua, cách đều nhau
  const out = [Hs[0]]; let need = sp, i = 0, px = Hs[0][0], py = Hs[0][1];
  while (out.length < n && i < Hs.length - 1) { const [qx, qy] = Hs[i + 1], d = Math.hypot(qx - px, qy - py);
    if (d >= need) { const u = need / d; px += (qx - px) * u; py += (qy - py) * u; out.push([px, py]); need = sp; } else { need -= d; px = qx; py = qy; i++; } }
  while (out.length < n) out.push(out[out.length - 1]); return out;
}
function dragonHead(x, y, ang, open, col, al) { // vẽ trong toạ độ của đầu, mặt hướng +x
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(ang); if (Math.cos(ang) < 0) g.scale(1, -1); g.scale(1.5, 1.5);
  const C = col ? DR.body[0] : '#ffffff', D = col ? DR.dark : 'rgba(255,255,255,.4)';
  for (let i = 0; i < 5; i++) { const n = -2.2 - i * .28; line(-8, -6, -8 + Math.cos(n) * (26 - i * 2), -6 + Math.sin(n) * (26 - i * 2) * .8, 4, col ? (i % 2 ? '#7d74df' : '#a46fc8') : '#fff'); } // bờm
  line(-2, -12, -18, -30, 4, col ? DR.gold : '#fff'); line(6, -12, -4, -32, 4, col ? DR.gold : '#fff'); // sừng
  g.save(); g.translate(10, 2); g.rotate(open * .55); box(0, 0, 30, 8, col ? '#2f5bd6' : '#fff', D); if (col) { g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(6 + i * 6, -3, 3, 3); } g.restore(); // hàm dưới
  box(-14, -14, 30, 18, C, D); box(12, -10, 22, 12, C, D); // sọ, mõm
  if (col) { g.fillStyle = '#8fb1ff'; g.fillRect(-12, -12, 26, 3); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(16 + i * 5, 2, 3, 4);
    disc(2, -6, 5, DR.gold); disc(3, -6, 2, '#1a1024'); g.fillStyle = 'rgba(255,216,102,.35)'; g.fillRect(6, -8, 14, 3); disc(31, -7, 2, DR.dark);
    if (open > .5) { disc(30, 4, 5, 'rgba(214,228,253,.9)'); star4(34, 4, 9, '#ffffff'); } }
  g.restore();
}
function dragonBody(P, sk, col, al, t) {
  g.save(); g.globalAlpha = al; const n = P.length;
  if (col > .99) for (let i = 1; i < n; i += 2) disc(P[i][0], P[i][1], 24 - i * .5, 'rgba(155,114,203,.18)'); // hào quang
  for (let i = n - 1; i >= 1; i--) { const u = i / n; if (u > sk) continue; const [x, y] = P[i], [x0, y0] = P[i - 1], r = Math.max(6, 18 - i * .42), nx = -(y0 - y), ny = x0 - x, nl = Math.hypot(nx, ny) || 1;
    if (u > col) { ring(x, y, r, 2, '#ffffff'); continue; }
    disc(x, y, r + 2, DR.dark); disc(x, y, r, DR.body[Math.min(5, i / 5 | 0)]); disc(x - r * .25, y - r * .3, r * .5, 'rgba(255,255,255,.22)'); disc(x + nx / nl * r * .35, y + ny / nl * r * .35, r * .42, DR.belly);
    if (i % 2 === 0) { const sx = x - nx / nl * (r + 1), sy = y - ny / nl * (r + 1); line(sx, sy, sx - nx / nl * 9 - (x0 - x) * .3, sy - ny / nl * 9 - (y0 - y) * .3, 3, DR.gold); } // gai lưng
    if (i === 6 || i === 15) for (let k = -1; k <= 1; k++) { const lx = x + nx / nl * (r + 8), ly = y + ny / nl * (r + 8); line(x + nx / nl * r, y + ny / nl * r, lx + k * 4, ly + 4, 3, DR.dark); disc(lx + k * 4, ly + 4, 2, DR.gold); } // móng vuốt
  }
  if (col > .99 && sk >= 1) { const [x, y] = P[n - 1], [x0, y0] = P[n - 3]; const a0 = Math.atan2(y - y0, x - x0); for (const s0 of [-1, 1]) line(x, y, x + Math.cos(a0 + s0 * .6) * 22, y + Math.sin(a0 + s0 * .6) * 22, 5, s0 > 0 ? '#a46fc8' : '#7d74df'); star4(x, y, 6, '#ffffff'); } // vây đuôi
  g.restore();
}
/* W+U dạng 1: Gemini. Rồng xanh trồi từ dưới đất hất địch lên trời, rồng tím từ trên trời lao xuống đập địch cắm đất */
const DR2 = ['#7a6cf0', '#9b72cb', '#b06fcf', '#c66dc4', '#d86cb4', '#e46aa6'];
function wyrm(x, y, vx, vy, tailDx, tailDy) { // một con rồng: đầu và đường thân đã bay qua
  const Hs = []; for (let k = 0; k <= 200; k++) Hs.push([x + tailDx * k * 2.2, y + tailDy * k * 2.2]);
  return { x, y, vx, vy, Hs, fade: 1, on: 1, open: .3 };
}
function wyrmSteer(d, tx, ty, sp, turn) {
  const want = Math.atan2(ty - d.y, tx - d.x), cur = Math.atan2(d.vy, d.vx); let q = want - cur; while (q > Math.PI) q -= 6.283; while (q < -Math.PI) q += 6.283;
  const n = cur + clamp(q, -turn, turn); d.vx = Math.cos(n) * sp; d.vy = Math.sin(n) * sp;
}
function wyrmMove(d) { d.x += d.vx; d.y += d.vy; d.Hs.unshift([d.x, d.y]); if (d.Hs.length > 300) d.Hs.pop(); }
function wyrmDraw(d, pal, t) {
  if (!d.on || d.fade <= 0) return; const keep = DR.body; DR.body = pal;
  g.save(); g.beginPath(); g.rect(-60, -200, W + 120, GY + 202); g.clip(); // phần dưới mặt đất bị che: rồng như chui ra / cắm xuống đất
  dragonBody(trailPts(d.Hs, DR.N, DR.SP), 1, 1, d.fade, t); dragonHead(d.x, d.y, Math.atan2(d.vy, d.vx), d.open, 1, d.fade);
  g.restore(); DR.body = keep;
}
KIT.banana = a => {
  const v = foe(a), f = a.face; let bx = v.x, D1 = null, D2 = null, held = 0, slam = 0, done = 0, gone = 0, glow = 0;
  a.busy.wu = 220; const sparkles = [];
  const vy0 = () => GY - v.alt - 66;
  const grab = (x, alt) => { a.hold = 3; v.x = clamp(x, 40, W - 40); v.alt = Math.max(0, alt); if (v.an !== 'hit' && v.an !== 'down') v.play('hit'); };
  add(150, t => {
    if (gone) return;
    if (glow && !D1) { const q = t - glow; for (let i = 0; i < 3; i++) ring(bx, GY - 2, 18 + ((q * 3 + i * 14) % 44), 2, i % 2 ? '#4285f4' : '#c9a7ff'); g.fillStyle = 'rgba(66,133,244,.35)'; g.fillRect(bx - 34, GY - 3, 68, 5); }
    for (const p of sparkles) { const k = t - p.t; if (k < 24) star4(p.x + p.vx * k, p.y + p.vy * k, Math.max(1, 6 - k / 4), p.c); }
    if (D1) wyrmDraw(D1, DR.body, t);
    if (D2) wyrmDraw(D2, DR2, t);
    if (slam && t - slam < 16) { const q = t - slam; ring(bx, GY - 4, 20 + q * 16, Math.max(1, 8 - q / 2), '#c9a7ff'); ring(bx, GY - 4, 10 + q * 11, 2, '#ffffff'); }
  }, t => {
    if (gone || done) return;
    if (t < 12 && a.an !== 'wu') { gone = 1; return; } // bị ngắt trước khi rồng ra thì thôi
    if (t === 6) { bx = clamp(v.x, 60, W - 60); glow = t; shake = 4; }
    if (t === 12) { // rồng 1 trồi lên ngay dưới chân địch
      D1 = wyrm(bx, GY + 40, 0, -26, 0, 1); D1.open = 1; shake = 16; flash = 3; crack(bx, 1); dust(bx, GY, 16, 0, 10); debris(bx, GY - 6, 14, '#8f8474');
      if (Math.abs(v.x - bx) < 70 && v.alt < 120 && v.an !== 'down') { held = 1; hitFrom(a, [30, 900, 0], 'gem', bx); impactStar(bx, vy0(), 56, f, '#4285f4'); }
    }
    if (D1 && D1.on) {
      if (t < 24) { D1.vx = Math.sin(t / 3) * 3; wyrmMove(D1); if (held === 1) grab(bx, GY - D1.y - 50); }
      else { if (held === 1) { held = 2; D1.open = .3; } wyrmSteer(D1, D1.x - f * 300, -400, 20, .14); wyrmMove(D1); D1.fade -= .03; if (D1.fade <= 0) D1.on = 0; }
    }
    if (held === 2 && !D2?.hit) grab(bx, 230 + Math.sin(t / 4) * 6); // địch lơ lửng chờ rồng thứ hai
    if (t === 26) { D2 = wyrm(bx - f * 300, -70, f * 8, 18, -f * .4, -1); D2.open = 1; flash = 2; }
    if (D2 && D2.on && !D2.hit) {
      wyrmSteer(D2, v.x, vy0(), 27, .3); wyrmMove(D2);
      if (Math.hypot(D2.x - v.x, D2.y - vy0()) < 54 && v.an !== 'down') { D2.hit = t; shake = 14; flash = 4; hitFrom(a, [15, 900, 0], 'gem', D2.x - 30 * f); impactStar(v.x, vy0(), 70, f, '#c66dc4'); held = 3; }
      else if (D2.y > GY + 20) { D2.hit = t; held = 0; slam = t; shake = 14; crack(D2.x, 1); dust(D2.x, GY, 14, 0, 9); } // trượt: cắm đất
    } else if (D2 && D2.hit) {
      if (held === 3) { D2.vx = 0; D2.vy = 24; wyrmMove(D2); grab(D2.x, GY - D2.y - 40);
        if (v.alt <= 0) { held = 0; slam = t; bx = v.x; v.alt = 0; shake = 26; flash = 6; punch(.1, 16, v.x, GY - 40); crack(v.x, 1); dust(v.x, GY, 20, 0, 12); debris(v.x, GY - 6, 14, '#8f8474'); hitFrom(a, [55, 900, 12, 'down'], 'gem', v.x - 40 * f); } }
      else { D2.vy = 24; wyrmMove(D2); D2.fade -= .05; if (D2.fade <= 0) { D2.on = 0; if (!D1 || !D1.on) done = 1; } }
    }
    for (const d of [D1, D2]) if (d && d.on && t % 2 === 0) { const P = trailPts(d.Hs, DR.N, DR.SP), q = P[DR.N - 1]; sparkles.push({ t, x: q[0], y: q[1], vx: rnd(-1, 1), vy: rnd(-1, 1), c: rnd(0, 1) < .5 ? '#4285f4' : '#e46aa6' }); }
  });
};

/* ================= DẠNG 2 ================= */
/* S+J: Garbage Collector. Đất nhô lên chạy về phía địch, xúc tu khổng lồ trồi lên tóm địch đập qua đập lại rồi quăng */
KIT.gcGrab = a => {
  const v = foe(a), f = a.face, bx = clamp(v.x, 60, W - 60), x0 = a.x + f * 80, LEN = 150, SW = [0, -1.3, 0, 1.3, 0, -1.3, 0, 1.45];
  let rise = 0, held = 0, out = 0, th = 0, step = 0, st = 0, fling = 0, bump = 0;
  const tip = () => [bx + Math.sin(th) * LEN * Math.min(1, rise), GY - Math.cos(th) * LEN * Math.min(1, rise)];
  add(110, t => {
    if (out && !fling) return;
    if (t < 12) { const x = lerp(x0, bx, t / 12); for (let i = 0; i < 3; i++) disc(x - f * i * 14, GY - 4 - Math.sin(t / 2 + i) * 3, 8 - i * 2, i % 2 ? '#8f8474' : '#cbb9a2'); return; } // ụ đất chạy dưới mặt đất
    if (rise <= 0) return; const [tx, ty] = tip(), k = Math.min(1, rise);
    g.save(); g.translate(Math.round(bx), GY); g.scale(SPRK * 1.6, SPRK * 1.6); tentacle(0, 16, (tx - bx) / (SPRK * 1.6), (ty - GY) / (SPRK * 1.6), 1, th < 0 ? -1 : 1, held ? 0 : .8 * (1 - k * .5), 1, -Math.PI / 2 + th); g.restore();
    disc(bx, GY + 2, 22, '#3a2a22'); for (let i = 0; i < 5; i++) disc(bx - 24 + i * 12, GY - 2, 6, i % 2 ? '#8f8474' : '#cbb9a2'); // miệng hố
  }, t => {
    if (out) return;
    if (t === 12) { shake = 12; crack(bx, 1); dust(bx, GY, 14, 0, 10); debris(bx, GY - 6, 10, '#8f8474');
      if (Math.abs(v.x - bx) < 70 && v.alt < 90 && v.an !== 'down') { held = 1; hitFrom(a, [10, 900, 0], 0, bx - 30 * f); } }
    if (t < 12) return; rise = Math.min(1.2, rise + .2);
    if (!held) { if (t > 30) { out = 1; if (a.an === 'sj') { a.i = 2; a.ft = 1e9; } } return; }
    if (a.an !== 'sj' || over) { out = 1; return; } // Claude bị ngắt thì xúc tu buông
    if (t < 20) { const [tx, ty] = tip(); v.x = clamp(tx, 60, W - 60); v.alt = Math.max(0, GY - ty - 40); return; }
    st++; const from = SW[step], to = SW[Math.min(SW.length - 1, step + 1)], u = ease(Math.min(1, st / 6)); th = lerp(from, to, u);
    const [tx, ty] = tip(); v.x = clamp(tx, 60, W - 60); v.alt = Math.max(0, GY - ty - 40); if (v.an !== 'hit') v.play('hit');
    if (st >= 6) { st = 0; step++;
      if (Math.abs(to) > 1) { bump++; const last = step >= SW.length - 1; shake = last ? 22 : 12; crack(v.x, last ? 1 : 0); dust(v.x, GY, 12, 0, 9); debris(v.x, GY - 6, 8, '#8f8474');
        if (last) { fling = 1; out = 1; v.alt = 0; flash = 5; hitFrom(a, [48, 900, 16, 'launch'], 0, bx); impactStar(v.x, GY - 40, 70, f, '#d97757'); if (a.an === 'sj') { a.i = 2; a.ft = 1e9; } }
        else { hitFrom(a, [18, 900, 0], 0, bx); sparks(v.x, GY - 30, '#f0a37f', 10); } } }
  });
};
/* K+J: Deploy. Xúc tu cuộn thành mũi khoan, lao xuống như tên lửa, nổ hố và cột lửa */
KIT.cocoon = a => { // xúc tu cuộn kín quanh người, xoay tròn như mũi khoan rồi lao xuống
  const f = a.face; let ang = 0, spd = 0;
  add(60, t => { if (a.an !== 'kj' || a.i > 6) return;
    const cx = a.x + f * (a.pose.x || 0) * SPRK, cy = GY + ((a.pose.y || 0) - 150) * SPRK, k = Math.min(1, t / 10), R0 = 58;
    if (a.i >= 1) for (let j = 0; j < 4; j++) { g.save(); g.globalAlpha = .35 - j * .07; arc(cx, cy, R0 + 10 + j * 8, 4, (ang * 57 + j * 50) % 360, (ang * 57 + j * 50 + 120) % 360, '#f0a37f'); g.restore(); } // vệt xoay
    for (let band = 0; band < 3; band++) for (let i = 0; i < 26; i++) { // ba dải xúc tu quấn xoắn ốc quanh thân
      const u = i / 26, n = ang + u * 6.283 + band * 2.09, y = cy - R0 * .9 + u * R0 * 1.8 * k + Math.sin(n) * 4, r = R0 * Math.sqrt(1 - Math.pow(2 * u - 1, 2)) * k + 10;
      const x = cx + Math.cos(n) * r * (a.i >= 1 ? 1 : .8), front = Math.sin(n) > 0; if (!front && a.i < 1) continue;
      disc(x, y, 10, '#2a1210'); disc(x, y, 8, front ? '#d97757' : '#a8431f'); if (front && i % 4 === 0) disc(x - 2, y - 2, 2, '#f6dfb0'); }
    if (a.i === 6) for (let i = 0; i < 12; i++) { const b = Math.PI * (f > 0 ? 1.2 : 1.8) + rnd(-.4, .4), r = rnd(30, 120); disc(cx - f * r * .6, cy - r, 10 - r / 14, ['#fff3c8', '#ffd45e', '#ff8a3d', '#d97757'][i % 4]); } // lửa khi lao xuống
  }, () => { spd = a.i >= 1 ? Math.min(.9, spd + .08) : .15; ang += spd; });
};
KIT.deploy = a => {
  if (a.from) a.from = { ...a.from, rot: 0 }; a.pose = { ...a.pose, rot: 0 }; // hết xoay, đứng thẳng lại không quay ngược
  const v = foe(a), f = a.face, cx = clamp(a.x + f * (a.pose.x + 180) * SPRK, 30, W - 30); let col = 0, hitC = 0, wave = [0, 0];
  shake = 28; flash = 4; punch(.14, 22, cx, GY - 60); crack(cx, 1); debris(cx, GY - 6, 18, '#d97757'); dust(cx, GY, 20, 0, 12); impactStar(cx, GY - 24, 90, f, '#ff8a3d');
  if (Math.abs(v.x - cx) < 130 && v.alt < 100 && v.an !== 'down') { hitC = 1; hitFrom(a, [70, 900, 10, 'launch'], 0, cx - 30 * f); }
  const rocks = Array.from({ length: 12 }, () => ({ x: cx + rnd(-30, 30), y: GY - 10, vx: rnd(-6, 6), vy: rnd(-14, -7) }));
  add(70, t => { g.fillStyle = `rgba(20,10,10,${.6 * (1 - t / 70)})`; g.fillRect(Math.round(cx - 90), GY - 2, 180, 8); }, null, 1); // hố
  add(56, t => {
    const k = t < 40 ? 1 : 1 - (t - 40) / 16;
    for (let i = 0; i < 22; i++) { const h = ((t * 10 + i * 23) % 260), w = (1 - h / 260) * 34 * k; if (w > 1) disc(cx + Math.sin(i * 2.1 + t / 3) * 18, GY - h, w, ['#fff3c8', '#ffd45e', '#ff8a3d', '#d97757', '#7a2b1c'][Math.min(4, h / 56 | 0)]); } // cột lửa
    for (const s0 of [-1, 1]) { const r = t * 16; if (r < 420) { g.save(); g.globalAlpha = Math.max(0, 1 - r / 420); arc(cx + s0 * r, GY, 26, 34, s0 > 0 ? -90 : 90, s0 > 0 ? 0 : 180, '#ff8a3d'); g.restore(); } } // sóng xung kích
    for (const p of rocks) { const q = Math.min(t, 40); disc(p.x + p.vx * q, Math.min(GY - 4, p.y + p.vy * q + .5 * .7 * q * q), 5, '#5a4636'); }
    if (t < 44) term(cx, GY - 236, 'Deployed to production', '#ff8a3d', 13);
  }, t => {
    for (const [i, s0] of [[0, -1], [1, 1]]) { const r = t * 16; if (!hitC && !wave[i] && Math.abs(v.x - (cx + s0 * r)) < 26 && v.alt < 60 && v.an !== 'down') { wave[i] = 1; hitC = 1; hitFrom(a, [45, 900, 8, 'launch'], 0, cx); } }
    if (col < 2 && t % 8 === 4 && Math.abs(v.x - cx) < 60 && v.alt > 0) { col++; hitFrom(a, [10, 900, 0], 0, cx - 30 * f); }
  });
};
/* U: Computer Use. Con trỏ cam kéo thả địch như kéo cửa sổ, quăng qua lại rồi thả rơi */
function bigCursor(x, y, s, c = '#d97757') {
  const R0 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 6, 6, 3, 3]; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(s, s);
  R0.forEach((w, i) => { g.fillStyle = '#1a1024'; g.fillRect(-1, i * 2 - 1, w * 2 + 2, 4); }); R0.forEach((w, i) => { g.fillStyle = i < 10 ? c : '#f6dfb0'; g.fillRect(i > 11 ? 6 : 0, i * 2, Math.max(2, (w - (i > 11 ? 3 : 0)) * 2 - 2), 2); });
  g.fillStyle = '#fff6e0'; g.fillRect(2, 2, 2, 8); g.restore();
}
KIT.cu = a => {
  const v = foe(a), f = a.face, far = f > 0 ? W - 90 : 90; let caught = 0, cx = 0, cy = 0, n = 0, out = 0, from = null;
  const tip = () => ({ x: a.x + f * 120 * SPRK, y: GY - (220 - (a.pose.y || 0)) * SPRK });
  const KEY = [[10, null], [20, [far, 90]], [32, [lerp(a.x, far, .5), 180]], [44, [far - f * 40, 0]]];
  add(80, t => {
    if (out) return;
    if (!caught) { const T0 = tip(), u = ease(clamp((t - 6) / 8, 0, 1)); cx = lerp(T0.x, v.x, u); cy = lerp(T0.y, GY - v.alt - 150, u); if (t >= 6) { line(T0.x, T0.y, cx, cy, 2, 'rgba(217,119,87,.6)'); bigCursor(cx, cy, 2); } return; }
    const y0 = GY - v.alt - 140; g.strokeStyle = '#d97757'; g.lineWidth = 2; g.strokeRect(Math.round(v.x - 52), Math.round(y0), 104, 140); g.fillStyle = '#d97757'; g.fillRect(Math.round(v.x - 52), Math.round(y0 - 16), 104, 16);
    g.save(); g.font = 'bold 10px Consolas,monospace'; g.textBaseline = 'middle'; g.fillStyle = '#1a1024'; g.fillText('doi_thu.exe', Math.round(v.x - 46), Math.round(y0 - 8)); g.restore();
    const T0 = tip(); line(T0.x, T0.y, v.x, y0 - 10, 2, 'rgba(217,119,87,.5)'); bigCursor(v.x + 10, y0 - 12, 1.7, '#f0a37f');
  }, t => {
    if (out) return;
    if (t === 14) { if (a.an === 'u' && Math.abs(v.x - a.x) < 620 && v.an !== 'down') { caught = t; hitFrom(a, [8, 900, 0], 0, a.x); from = [v.x, v.alt]; } else { out = 1; if (a.an === 'u') { a.i = 2; a.ft = 1e9; } return; } }
    if (!caught) return; if (a.an !== 'u' || over) { out = 1; return; }
    const tt = t - caught; let seg = 0; while (seg < KEY.length - 1 && tt >= KEY[seg][0]) seg++;
    if (tt >= KEY[KEY.length - 1][0] + 2) { out = 1; a.i = 2; a.ft = 1e9; return; }
    const prevEnd = seg ? KEY[seg - 1][0] : 0, [end, P] = KEY[seg], start = seg ? KEY[seg - 1] : null;
    if (seg === 0) { v.alt = lerp(from[1], 110, ease(tt / 10)); }
    else { const s0 = seg === 1 ? [from[0], 110] : KEY[seg - 1][1], u = ease(clamp((tt - prevEnd) / (end - prevEnd), 0, 1)); v.x = clamp(lerp(s0[0], P[0], u), 70, W - 70); v.alt = lerp(s0[1], P[1], u);
      if (tt === end - 1) { n++; const last = seg === KEY.length - 1; hitFrom(a, last ? [60, 900, 0, 'down'] : [24, 900, 0], 0, v.x - 40 * f); shake = last ? 20 : 10; if (last) { v.alt = 0; crack(v.x, 1); dust(v.x, GY, 14, 0, 10); flash = 4; } else sparks(v.x, GY - v.alt - 70, '#f0a37f', 10); } }
    if (v.an !== 'hit' && v.an !== 'down') v.play('hit');
  });
};
/* I: Sub-agents. Claude tách ra bốn phân thân, đánh địch từ bốn hướng rồi hợp lại */
KIT.subs = a => {
  const v = foe(a), O = [[-120, -110], [120, -110], [-150, 0], [150, 0]], P = O.map(() => [a.x, GY - 80]), dash = [];
  let merged = 0, k = 0;
  const home = i => [clamp(v.x + O[i][0], 30, W - 30), GY - v.alt - 70 + O[i][1]], opp = i => [1, 0, 3, 2][i];
  add(110, t => {
    for (const d of dash) { const q = t - d.t; if (q > 6) continue; line(d.x0, d.y0, d.x1, d.y1, Math.max(1, 8 - q), '#d97757'); line(d.x0, d.y0, d.x1, d.y1, Math.max(1, 3 - q / 2), '#fff6e0'); }
    if (merged && t - merged < 16) { const q = t - merged; ring(v.x, GY - v.alt - 70, 16 + q * 14, Math.max(1, 8 - q / 2), '#d97757'); ring(v.x, GY - v.alt - 70, 8 + q * 10, 2, '#fff6e0'); }
    if (merged) return;
    P.forEach(([x, y], i) => { miniTentacle(x - 6, y + 8, x - 22 + Math.sin(t / 4 + i) * 8, y + 42, .5); miniTentacle(x + 6, y + 8, x + 22 + Math.cos(t / 4 + i) * 8, y + 42, -.5);
      burst(x, y, 26, t / 6 + i, '#d97757', 12, 4); disc(x, y, 17, '#2a1210'); disc(x, y, 15, '#d97757'); disc(x - 4, y - 4, 7, '#f6c79a'); disc(x - 5, y - 5, 2, '#fff6e0'); });
  }, t => {
    if (over) return; const vy = GY - v.alt - 70;
    if (t <= 12) { P.forEach((p, i) => { const h = home(i), u = ease(t / 12); p[0] = lerp(a.x, h[0], u); p[1] = lerp(GY - 80, h[1], u); }); return; }
    if (t < 60 && !merged) { P.forEach((p, i) => { const h = home(i); if (!dash.some(d => d.i === i && t - d.t < 4)) { p[0] += (h[0] - p[0]) * .4; p[1] += (h[1] - p[1]) * .4; } });
      if (t % 4 === 1) { const i = k % 4, h = home(opp(i)); dash.push({ i, t, x0: P[i][0], y0: P[i][1], x1: h[0], y1: h[1] }); P[i][0] = h[0]; P[i][1] = h[1]; O[i] = [-O[i][0], O[i][1]]; k++; QUIET = 1; hurt(a, [8, 900, 0], 0, 1); QUIET = 0; sparks(v.x, vy, '#f0a37f', 6); } }
    if (t >= 60 && t < 70) P.forEach(p => { p[0] += (v.x - p[0]) * .35; p[1] += (vy - p[1]) * .35; });
    if (t === 70) { merged = t; flash = 10; shake = 22; punch(.1, 18, v.x, vy); hurt(a, [80, 900, 14, 'launch'], 0, 1); impactStar(v.x, vy, 90, a.face, '#d97757'); sparks(v.x, vy, '#fff6e0', 16); }
  });
};


/* I dạng 2: Kraken: Bom Tensor. Kraken trồi lên sau lưng, xoáy năng lượng hút vào miệng thành quả cầu, nén lại, bắn thẳng vào địch, nổ thành vòm lửa và cột khói */
function bolt(x0, y0, x1, y1, c, w) { let px = x0, py = y0; const n = 6; for (let i = 1; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u) + (i < n ? rnd(-12, 12) : 0), y = lerp(y0, y1, u) + (i < n ? rnd(-12, 12) : 0); line(px, py, x, y, w, c); px = x; py = y; } }
KIT.kbomb = a => {
  const v = foe(a), f = a.face, kx = clamp(a.x - f * 150, 80, W - 80); let rise = 0, sink = 0, out = 0, R0 = 0, ball = null, boom = 0, bxp = 0, byp = 0, fizz = 0, spin = 0, fired = 0;
  const motes = [], rocks = [], smoke = [], chunks = [], mouth = () => [kx + f * 26, GY + 40 - 200 * rise + 34 + sink * 9 + (fired && !boom ? -6 : 0)];
  add(200, t => { // thân kraken, dưới hai võ sĩ
    if (out || rise <= 0) { if (t >= 4 && t < 12) for (let i = 0; i < 4; i++) disc(kx + rnd(-60, 60), GY - 2, rnd(3, 7), '#8f8474'); return; }
    const by = GY + 40 - 200 * rise + sink * 9 - (fired && t - fired < 8 ? (8 - (t - fired)) * 2 : 0), charging = t >= 28 && !ball && !fizz;
    krakenBody(kx, by, f * 4, charging || (ball && !boom), charging ? .9 + Math.sin(t / 2) * .1 : fired && t - fired < 10 ? 1 : .2);
  }, t => {
    if (t === 4) { shake = 10; crack(kx, 1); dust(kx, GY, 14, 0, 9); }
    if (t >= 6 && !sink) rise = Math.min(1, rise + .07);
    if (!ball && !fizz && t >= 28 && a.an !== 'i') { fizz = t; sink = 1; sparks(...mouth(), '#f0a37f', 16); }
    if (!sink && boom && t - boom > 30) sink = 1;
    if (sink) { sink++; rise = Math.max(0, rise - .05); if (rise <= 0) out = 1; }
  }, 1);
  add(130, t => { if (!boom) return; const q = t - boom; g.fillStyle = `rgba(30,12,8,${Math.max(0, .7 - q / 180)})`; g.fillRect(Math.round(bxp - 150), GY - 3, 300, 9); if (q < 60) { g.fillStyle = `rgba(255,140,60,${.5 * (1 - q / 60)})`; g.fillRect(Math.round(bxp - 90), GY - 2, 180, 4); } }, null, 1); // hố cháy
  add(200, t => {
    const [mx, my] = mouth();
    for (const r of rocks) disc(r.x, r.y, r.s, '#6b5a4a');
    if (!ball && !fizz && t >= 28) {
      for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 22; i++) { const u = i / 22, an = spin + arm * 2.094 + u * 4.2, rr = R0 + 18 + u * 150; disc(mx + Math.cos(an) * rr, my + Math.sin(an) * rr * .7, Math.max(1, 9 - u * 8), i % 3 ? (arm === 1 ? '#7b3fb8' : '#d97757') : '#fff6e0'); } // ba nhánh xoáy
      for (const m of motes) { const x = mx + Math.cos(m.a) * m.r, y = my + Math.sin(m.a) * m.r * .8, x2 = mx + Math.cos(m.a) * (m.r + 22), y2 = my + Math.sin(m.a) * (m.r + 22) * .8; line(x, y, x2, y2, m.w, m.c); }
      if (R0 > 6 && t % 2 === 0) for (let i = 0; i < 2; i++) { const an = rnd(0, 6.283), L = R0 + rnd(30, 70); bolt(mx, my, mx + Math.cos(an) * L, my + Math.sin(an) * L, i ? '#fff6e0' : '#f0a37f', 2); }
      if (R0 > 1) { const hot = t > 76;
        burst(mx, my, R0 + 14, t / 3, '#2a1210', 16, 6); burst(mx, my, R0 + 8, -t / 4, hot ? '#fff6e0' : '#d97757', 12, 3);
        disc(mx, my, R0 + 3, '#2a1210'); disc(mx, my, R0, hot ? '#f0a37f' : '#7a2b14'); disc(mx, my, R0 * .78, hot ? '#fff6e0' : '#d97757'); disc(mx - R0 * .15, my - R0 * .15, R0 * .45, hot ? '#ffffff' : '#f6c79a'); disc(mx - R0 * .2, my - R0 * .2, R0 * .2, '#ffffff');
        if (t > 68) { const q = (t - 68) / 14; for (let k = 0; k < 3; k++) ring(mx, my, R0 + (90 - k * 26) * (1 - q), 3 - k, k % 2 ? '#d97757' : '#fff6e0'); } }
    }
    if (fired && t - fired < 10) { const q = t - fired; ring(mx, my, 30 + q * 14, Math.max(1, 8 - q), '#fff6e0'); ring(mx, my, 18 + q * 9, 3, '#d97757'); }
    if (ball && !boom) {
      for (let i = 1; i <= 8; i++) disc(ball.x - ball.vx * i * .8, ball.y - ball.vy * i * .8, 30 - i * 3, i % 2 ? 'rgba(217,119,87,.5)' : 'rgba(42,18,16,.45)');
      for (let k = 0; k < 2; k++) { g.save(); g.translate(ball.x, ball.y); g.rotate(t / 3 + k * 1.57); g.scale(1, .35); ring(0, 0, 44 + k * 8, 3, k ? '#fff6e0' : '#f0a37f'); g.restore(); }
      burst(ball.x, ball.y, 42, t / 2, '#2a1210', 14, 5); disc(ball.x, ball.y, 31, '#2a1210'); disc(ball.x, ball.y, 28, '#f0a37f'); disc(ball.x, ball.y, 21, '#fff6e0'); disc(ball.x - 5, ball.y - 5, 10, '#ffffff');
    }
    if (boom) { const q = t - boom;
      if (q < 4) { disc(bxp, byp, 20 + q * 40, '#ffffff'); } // lóe trắng trước khi nở
      else { const Rr = 250 * ease(Math.min(1, (q - 4) / 12)), al = q < 22 ? 1 : Math.max(0, 1 - (q - 22) / 20);
        g.save(); g.globalAlpha = al; g.beginPath(); g.rect(-60, -200, W + 120, GY + 204); g.clip();
        for (const [k, c] of [[1, '#2a1210'], [.95, '#7a2b14'], [.82, '#d97757'], [.64, '#f0a37f'], [.42, '#fff6e0'], [.22, '#ffffff']]) disc(bxp, byp, Rr * k * (1 + Math.sin(q / 2 + k * 9) * .02), c);
        g.restore(); g.globalAlpha = 1; }
      for (const p of smoke) { const k = q - p.t0; if (k < 0 || k > p.life) continue; const u = k / p.life, r = p.r * (1 + u * 1.6); g.save(); g.globalAlpha = (1 - u) * .85; disc(p.x + p.vx * k, p.y + p.vy * k, r, u < .25 ? '#f0a37f' : u < .5 ? '#7a4a3a' : '#3a2e34'); g.restore(); } // cột khói nấm
      for (const c of chunks) disc(c.x, c.y, c.s, '#4a3a30');
      if (q < 24) for (const s0 of [-1, 1]) { const r = q * 22; g.save(); g.globalAlpha = Math.max(0, 1 - r / 520); arc(bxp + s0 * r, GY, 22, 32, s0 > 0 ? -90 : 90, s0 > 0 ? 0 : 180, '#fff6e0'); g.restore(); } // sóng xung kích dọc mặt đất
    }
  }, t => {
    const [mx, my] = mouth();
    for (const r of rocks) { if (ball || fizz) { r.vy += .6; r.y += r.vy; r.x += r.vx; } else { r.x += (mx - r.x) * .03; r.y += (my - r.y) * .03 - .4; } }
    for (let i = rocks.length - 1; i >= 0; i--) if (rocks[i].y > GY + 10 || Math.hypot(rocks[i].x - mx, rocks[i].y - my) < R0) rocks.splice(i, 1);
    for (const c of chunks) { c.vy += .55; c.x += c.vx; c.y = Math.min(GY - 3, c.y + c.vy); }
    if (fizz) return;
    if (t >= 28 && !ball) {
      dark = Math.max(dark, 20); spin += .14;
      if (t < 78) for (let i = 0; i < 3; i++) motes.push({ a: rnd(0, 6.283), r: rnd(170, 280), sp: rnd(8, 13), w: rnd(2, 5) | 0, c: ['#d97757', '#fff6e0', '#7b3fb8', '#f0a37f', '#2a1210'][(i + t) % 5] });
      if (t % 5 === 0 && t < 74) rocks.push({ x: mx + rnd(-260, 260), y: GY - 4, s: rnd(3, 7), vx: 0, vy: 0 });
      for (const m of motes) { m.r -= m.sp; m.a += .04; } for (let i = motes.length - 1; i >= 0; i--) if (motes[i].r < R0) motes.splice(i, 1);
      R0 = t < 68 ? lerp(0, 58, (t - 28) / 40) : lerp(58, 18, ease(Math.min(1, (t - 68) / 14))); if (t % 4 === 0) shake = Math.max(shake, t > 60 ? 6 : 3);
      if (t === 70) punch(.07, 18, mx, my);
      if (t === 84) { fired = t; const tx = clamp(v.x, 40, W - 40), ty = Math.min(GY - 30, GY - v.alt - 60), d = Math.hypot(tx - mx, ty - my), n = Math.max(5, Math.round(d / 26)); ball = { x: mx, y: my, vx: (tx - mx) / n, vy: (ty - my) / n, n, tx, ty }; flash = 5; shake = 16; motes.length = 0; }
      return;
    }
    if (ball && !boom) { ball.x += ball.vx; ball.y += ball.vy; if (--ball.n <= 0) {
      boom = t; bxp = ball.tx; byp = Math.max(ball.ty, GY - 70); flash = 14; shake = 34; punch(.14, 24, bxp, byp); crack(bxp, 1); dust(bxp, GY, 26, 0, 14);
      for (let i = 0; i < 26; i++) smoke.push({ t0: 6 + (i / 26) * 18, life: 40 + rnd(0, 30), x: bxp + rnd(-40, 40), y: byp - 40 - i * 6, vx: rnd(-.6, .6), vy: -rnd(1.5, 3.5) - i * .05, r: 22 + (i > 18 ? 18 : 0) + rnd(0, 10) });
      for (let i = 0; i < 18; i++) chunks.push({ x: bxp + rnd(-30, 30), y: GY - 10, vx: rnd(-9, 9), vy: rnd(-16, -6), s: rnd(3, 7) });
      if (Math.abs(v.x - bxp) < 170 && v.alt < 260) hitFrom(a, [100, 900, 18, 'launch'], 0, bxp - f * 40); } }
  });
};

/* U dạng 2: Kraken: Mũi Khoan. Cảnh chèn mắt kraken, kraken quấn quanh Khương thành mũi khoan nằm ngang, lao cày qua sân, ghim địch vào mũi khoan, rồi bẻ ngoặt lên trời hất văng */
const DRL = {};
function drillDraw(cx, cy, dx, dy, k, spin, al) { // dx, dy: hướng mũi khoan; k: độ dài 0..1; vẽ nửa độ phân giải cho hạt pixel khớp kraken
  if (!DRL.c) { DRL.c = document.createElement('canvas'); DRL.c.width = W / 2; DRL.c.height = H / 2; DRL.q = DRL.c.getContext('2d'); }
  const q = DRL.q; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W / 2, H / 2); q.setTransform(.5, 0, 0, .5, 0, 0);
  const L = 230 * k, R0 = 74, X0 = -60; q.save(); q.translate(cx, cy); q.rotate(Math.atan2(dy, dx));
  q.fillStyle = '#2a1210'; q.beginPath(); q.moveTo(X0 - 8, -R0 - 6); q.lineTo(L + 14, 0); q.lineTo(X0 - 8, R0 + 6); q.quadraticCurveTo(X0 - 40, 0, X0 - 8, -R0 - 6); q.fill(); // viền
  const gr = q.createLinearGradient(0, -R0, 0, R0); gr.addColorStop(0, '#f6a07a'); gr.addColorStop(.35, '#d97757'); gr.addColorStop(1, '#6a2410');
  q.fillStyle = gr; q.beginPath(); q.moveTo(X0, -R0); q.lineTo(L, 0); q.lineTo(X0, R0); q.quadraticCurveTo(X0 - 30, 0, X0, -R0); q.fill();
  q.save(); q.beginPath(); q.moveTo(X0, -R0); q.lineTo(L, 0); q.lineTo(X0, R0); q.quadraticCurveTo(X0 - 30, 0, X0, -R0); q.clip();
  for (let i = -2; i < 12; i++) { const x = X0 + ((i * 34 + spin * 34) % 34 + 34) % 34 + i * 34 - 34; q.fillStyle = '#7a2b14'; q.beginPath(); q.moveTo(x, -R0 - 4); q.lineTo(x + 14, -R0 - 4); q.lineTo(x + 44, R0 + 4); q.lineTo(x + 30, R0 + 4); q.fill(); // rãnh xoắn
    q.fillStyle = '#f6dfb0'; for (let j = 0; j < 4; j++) { const u = (j + .5) / 4, yy = -R0 + u * 2 * R0, xx = x + 22 + u * 30; if (Math.abs(yy) < R0 * Math.max(0, 1 - (xx - X0) / (L - X0)) - 4) { q.beginPath(); q.arc(xx, yy, 4, 0, 6.283); q.fill(); q.fillStyle = '#c99a55'; q.beginPath(); q.arc(xx, yy, 2, 0, 6.283); q.fill(); q.fillStyle = '#f6dfb0'; } } } // giác hút
  q.fillStyle = 'rgba(255,240,207,.3)'; q.fillRect(X0, -R0 * .62, L - X0, 8); q.restore();
  for (const s0 of [-1, 1]) { const ex = X0 + 26, ey = s0 * 30; q.fillStyle = '#2a1210'; q.beginPath(); q.ellipse(ex, ey, 17, 12, 0, 0, 6.283); q.fill(); q.fillStyle = '#ffd45e'; q.beginPath(); q.ellipse(ex, ey, 13, 9, 0, 0, 6.283); q.fill(); q.fillStyle = '#140808'; q.fillRect(ex - 2, ey - 8, 4, 16); } // mắt kraken ở gốc
  q.fillStyle = '#fff3e0'; q.beginPath(); q.moveTo(L - 34, -10); q.lineTo(L + 12, 0); q.lineTo(L - 34, 10); q.fill(); // mỏ nhọn ở mũi
  q.restore();
  g.save(); g.globalAlpha = al; g.imageSmoothingEnabled = false; g.drawImage(DRL.c, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore();
}
function cutIn(t, life, title, col) { // dải ngang chèn giữa trận: cận cảnh mắt kraken mở ra, tên chiêu
  const inn = ease(Math.min(1, t / 6)), outk = t > life - 6 ? ease((t - (life - 6)) / 6) : 0, y0 = 70, h = 96, sx = (1 - inn) * -W + outk * W;
  g.save(); g.translate(Math.round(sx), 0);
  g.fillStyle = '#0d0708'; g.fillRect(-20, y0, W + 40, h); g.fillStyle = col; g.fillRect(-20, y0 - 4, W + 40, 4); g.fillRect(-20, y0 + h, W + 40, 4);
  g.save(); g.beginPath(); g.rect(-20, y0, W + 40, h); g.clip();
  const ex = 250, ey = y0 + h / 2, open = Math.min(1, Math.max(0, (t - 6) / 8));
  g.fillStyle = '#7a2b14'; g.fillRect(ex - 200, y0, 400, h); g.fillStyle = '#d97757'; for (let i = 0; i < 12; i++) g.fillRect(ex - 200 + i * 34, y0, 16, h); // da kraken có vằn
  g.fillStyle = '#2a1210'; g.beginPath(); g.ellipse(ex, ey, 150, 40, 0, 0, 6.283); g.fill();
  g.fillStyle = '#ffd45e'; g.beginPath(); g.ellipse(ex, ey, 140, 34 * open, 0, 0, 6.283); g.fill();
  if (open > .2) { g.fillStyle = '#140808'; g.fillRect(ex - 7, ey - 32 * open, 14, 64 * open); g.fillStyle = '#fff6e0'; g.fillRect(ex - 60, ey - 12 * open, 10, 6); }
  g.restore();
  g.font = 'bold 30px "Be Vietnam Pro", Arial, sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#2a1210'; g.fillText(title, 452, ey + 3); g.fillStyle = '#fff6e0'; g.fillText(title, 450, ey);
  g.restore();
}
KIT.kdrill = a => {
  const v = foe(a), f = a.face, kx = clamp(a.x - f * 120, 80, W - 80); let rise = 0, ang = 0, spin = 0, pin = 0, n = 0, out = 0, launched = 0, th = 0, endT = 0;
  const ghosts = [], trail = [], ink = [];
  const C = () => [a.x + f * (a.pose.x || 0) * SPRK, GY + ((a.pose.y || 0) - 118) * SPRK];
  const dirv = () => [f * Math.cos(th), -Math.sin(th)];
  const len = () => a.an !== 'u' || out ? 0 : a.i === 0 ? 0 : a.i === 1 ? ease(Math.min(1, a.ft / 12)) : a.i === 4 ? Math.max(0, 1 - a.ft / 8) : 1;
  const tip = () => { const [cx, cy] = C(), [dx, dy] = dirv(), k = len(); return [cx + dx * 230 * k, cy + dy * 230 * k]; };
  add(120, t => { // dưới hai võ sĩ: kraken trồi lên, rãnh cày trên sàn
    for (const p of trail) { const q = t - p.t; if (q > 60) continue; g.fillStyle = `rgba(30,12,8,${.7 * (1 - q / 60)})`; g.fillRect(Math.round(p.x - 12), GY - 3, 24, 7); if (q < 14) { g.fillStyle = `rgba(255,150,70,${1 - q / 14})`; g.fillRect(Math.round(p.x - 12), GY - 1, 24, 3); } }
    if (rise > 0) krakenBody(kx, GY + 40 - 170 * rise, f * 4, 1, .9);
  }, t => {
    if (out) return;
    if (a.an !== 'u') { out = 1; pin = 0; return; }
    if (t === 4) { shake = 10; crack(kx, 1); dust(kx, GY, 14, 0, 9); }
    if (a.i === 0) rise = Math.min(.8, rise + .07); else rise = Math.max(0, rise - .14);
    spin += a.i === 0 ? 0 : a.i === 2 ? 1.1 : .6;
    const [tx, ty] = tip();
    if (a.i === 2) { // lao cày
      a.x = clamp(a.x + f * (pin ? 10 : 20), 70, W - 70); trail.push({ x: a.x + f * 40, t }); if (t % 2 === 0) debris(a.x + f * 60, GY - 6, 2, '#8f8474');
      if (t % 3 === 0) ghosts.push({ x: C()[0], y: C()[1], t });
      if (!pin && Math.abs(v.x - tx) < 56 && v.alt < 150 && v.an !== 'down') { pin = 1; shake = 14; flash = 3; punch(.06, 10, tx, ty); }
      if (pin) { a.hold = 3; v.x = clamp(tx - f * 6, 40, W - 40); v.alt = Math.max(0, GY - ty - 64); if (v.an !== 'hit') v.play('hit');
        if (a.ft % 4 === 2 && n < 6) { n++; hitFrom(a, [8, 900, 0], 0, a.x); sparks(tx, ty, n % 2 ? '#fff6e0' : '#ffd45e', 9); shake = Math.max(shake, 7); punch(.03, 6, tx, ty); } }
    }
    if (a.i === 3) { th = Math.min(1.25, th + .16); // bẻ ngoặt lên trời
      if (pin) { a.hold = 3; v.x = clamp(tx, 40, W - 40); v.alt = Math.max(0, GY - ty - 64); if (v.an !== 'hit') v.play('hit'); }
      ink.push({ x: tx + rnd(-16, 16), y: ty + rnd(-16, 16), t, s: rnd(6, 13) });
      if (a.ft >= 10 && !launched) { launched = 1; shake = 26; flash = 7; punch(.12, 22, tx, ty);
        if (pin || (Math.hypot(v.x - tx, GY - v.alt - 64 - ty) < 110 && v.an !== 'down')) { hitFrom(a, [50, 900, 14, 'launch'], 0, a.x - f * 20); impactStar(tx, ty, 96, f, '#ff8a3d'); }
        pin = 0; endT = t; for (let i = 0; i < 18; i++) ink.push({ x: tx, y: ty, t, s: rnd(8, 16), vx: rnd(-6, 6), vy: rnd(-10, -2) }); }
    }
    if (a.i === 4) th = Math.max(0, th - .1);
  }, 1);
  add(120, t => { // trên hai võ sĩ: bóng mờ, mũi khoan, mực, cảnh chèn
    for (const p of ink) { const q = t - p.t; if (q > 30) continue; disc(p.x + (p.vx || 0) * q, p.y + (p.vy || 0) * q + (p.vx ? .3 * q * q : -q * .6), Math.max(1, p.s * (1 - q / 30)), q < 8 ? '#f0a37f' : '#3a1a20'); }
    const k = len(); if (k > 0) { const [cx, cy] = C(), [dx, dy] = dirv();
      for (const gh of ghosts) { const q = t - gh.t; if (q < 9) drillDraw(gh.x, gh.y, dx, dy, k, spin, .22 * (1 - q / 9)); }
      drillDraw(cx, cy, dx, dy, k, spin, 1);
      if (a.i === 2) for (let i = 0; i < 7; i++) { const y = cy - 70 + i * 23, L = 50 + (i * 37 % 60), o = (t * 13 + i * 29) % 60; line(cx - f * (90 + o), y, cx - f * (90 + o + L), y, 3, i % 2 ? '#fff6e0' : '#d97757'); }
      if (a.i >= 2 && a.i <= 3) { const [tx, ty] = tip(); for (let i = 0; i < 4; i++) { const an = rnd(0, 6.283); line(tx, ty, tx + Math.cos(an) * rnd(10, 30), ty + Math.sin(an) * rnd(10, 30), 2, '#ffd45e'); } } }
    if (t < 26) cutIn(t, 26, 'KRAKEN: MŨI KHOAN', '#d97757');
  });
};

const KR = {};
/* thân kraken: vẽ ở nửa độ phân giải rồi phóng lên, cho ra hạt pixel khớp với nhân vật. Dùng chung cho U và I dạng 2 */
function krakenBody(kx, by, look, rage, maw) {
  // thân vẽ ở nửa độ phân giải rồi phóng lên, cho ra hạt pixel khớp với nhân vật
  if (!KR.c) { KR.c = document.createElement('canvas'); KR.c.width = W / 2; KR.c.height = H / 2; KR.q = KR.c.getContext('2d'); }
  const q = KR.q, keep = g; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W / 2, H / 2); q.setTransform(.5, 0, 0, .5, 0, 0); g = q;
  try {
    g.save(); g.beginPath(); g.rect(-40, -40, W + 80, GY + 2); g.clip();
    const body = () => { g.beginPath(); g.ellipse(kx, by + 40, 76, 70, 0, 0, 6.283); g.ellipse(kx, by - 66, 104, 112, 0, 0, 6.283); };
    g.fillStyle = '#2a1210'; g.beginPath(); g.ellipse(kx, by + 40, 82, 76, 0, 0, 6.283); g.ellipse(kx, by - 66, 110, 118, 0, 0, 6.283); g.fill(); // viền tối
    for (let i = 0; i < 5; i++) { const sx = kx - 64 + i * 32, h = 46 + (i === 2 ? 22 : i % 2 ? 8 : 0); g.fillStyle = '#2a1210'; g.beginPath(); g.moveTo(sx - 16, by - 150); g.lineTo(sx + 2, by - 150 - h); g.lineTo(sx + 16, by - 150); g.fill(); g.fillStyle = i % 2 ? '#a8431f' : '#c2552c'; g.beginPath(); g.moveTo(sx - 10, by - 150); g.lineTo(sx + 2, by - 146 - h); g.lineTo(sx + 10, by - 150); g.fill(); } // vây gai
    const gr = g.createLinearGradient(kx - 100, by - 170, kx + 80, by + 100); gr.addColorStop(0, '#f6a07a'); gr.addColorStop(.45, '#d97757'); gr.addColorStop(1, '#7a2b14');
    g.fillStyle = gr; body(); g.fill();
    g.save(); body(); g.clip(); g.fillStyle = 'rgba(80,20,8,.35)'; for (let y = by - 180; y < by + 120; y += 4) for (let x = kx - 120 + ((y >> 2) % 2) * 2; x < kx + 120; x += 4) if ((x - kx) * .6 + (y - by) > 40) g.fillRect(x, y, 2, 2); // chấm đổ bóng
    g.strokeStyle = 'rgba(110,30,12,.55)'; g.lineWidth = 7; for (const [oy, w] of [[-140, 60], [-118, 84], [-94, 98]]) { g.beginPath(); g.ellipse(kx, by + oy + 40, w, 26, 0, 3.6, 5.8); g.stroke(); } // sọc vằn
    g.strokeStyle = '#5a1a0a'; g.lineWidth = 3; g.beginPath(); g.moveTo(kx + 50, by - 130); g.lineTo(kx + 70, by - 96); g.moveTo(kx + 56, by - 118); g.lineTo(kx + 74, by - 112); g.stroke(); // sẹo
    g.fillStyle = 'rgba(255,240,207,.28)'; for (const [ox, oy, r] of [[-56, -140, 14], [-74, -96, 9], [-30, -160, 8]]) { g.beginPath(); g.arc(kx + ox, by + oy, r, 0, 6.283); g.fill(); } g.restore();
    for (const s0 of [-1, 1]) { const ex = kx + s0 * 38, ey = by - 24; // mắt thú: tròng vàng, con ngươi dọc, phát sáng khi nổi điên
      if (rage) { g.fillStyle = 'rgba(255,170,60,.35)'; g.beginPath(); g.arc(ex, ey, 30, 0, 6.283); g.fill(); }
      g.fillStyle = '#2a1210'; g.beginPath(); g.ellipse(ex, ey, 24, 18, 0, 0, 6.283); g.fill(); g.fillStyle = rage ? '#ffd45e' : '#f0c05a'; g.beginPath(); g.ellipse(ex, ey, 20, 14, 0, 0, 6.283); g.fill();
      g.fillStyle = '#140808'; g.fillRect(Math.round(ex + look - 3), ey - 12, 6, 24); g.fillStyle = '#fff6e0'; g.fillRect(ex - 12, ey - 8, 4, 4);
      g.fillStyle = '#2a1210'; g.beginPath(); g.moveTo(kx + s0 * 8, ey - 14); g.lineTo(kx + s0 * 66, ey - 42); g.lineTo(kx + s0 * 70, ey - 26); g.lineTo(kx + s0 * 14, ey - 4); g.fill(); } // mày gồ
    const my = by + 30, mw = 54, mh = 8 + maw * 34; g.fillStyle = '#2a1210'; g.beginPath(); g.ellipse(kx, my, mw, mh, 0, 0, 6.283); g.fill(); g.fillStyle = '#5a0f12'; g.beginPath(); g.ellipse(kx, my + 2, mw - 8, Math.max(2, mh - 8), 0, 0, 6.283); g.fill(); // mồm
    g.fillStyle = '#fff3e0'; for (let i = -4; i <= 4; i++) { const tx = kx + i * 11; g.beginPath(); g.moveTo(tx - 5, my - mh + 2); g.lineTo(tx, my - mh + 12 + maw * 6); g.lineTo(tx + 5, my - mh + 2); g.fill(); g.beginPath(); g.moveTo(tx - 5, my + mh - 2); g.lineTo(tx, my + mh - 12 - maw * 6); g.lineTo(tx + 5, my + mh - 2); g.fill(); } // răng
    g.restore();
  } finally { g = keep; }
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(KR.c, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore();
}
/* U dạng 2: Kraken. Bạch tuộc cam khổng lồ trồi lên sau lưng địch, vỗ úp, nhấc lên, đập xuống, rồi lặn */
KIT.kraken = a => {
  const v = foe(a), f = a.face, kx = clamp(v.x + f * 110, 90, W - 90); let rise = 0, cx = v.x, held = 0, hx = 0, out = 0, sink = 0;
  a.busy.u = 240; const S = 2.1, wig = [];
  const arm = (side, t) => { // vị trí đầu xúc tu to theo từng giai đoạn
    const vy = GY - v.alt - 70;
    if (t < 30) return [kx + side * 190, GY - 250 * Math.min(1, rise)];
    if (t < 38) { const u = ease((t - 30) / 8); return [lerp(kx + side * 190, cx + side * 26, u), lerp(GY - 230, held ? vy : GY - 80, u)]; }
    if (held && !sink) return [hx + side * 26, vy];
    return [cx + side * 60, GY - 90 + (sink ? sink * 8 : 0)];
  };
  add(100, t => {
    if (t < 14 || rise <= 0) { if (t >= 8 && t < 14) for (let i = 0; i < 4; i++) disc(kx + rnd(-60, 60), GY - 2, rnd(3, 7), '#8f8474'); return; }
    const by = GY + 40 - 200 * Math.min(1, rise) + sink * 9, look = clamp((v.x - kx) / 60, -1, 1) * 4, rage = t >= 28 && t < 62, maw = held && t < 60 ? .5 + .5 * Math.sin(t / 2) : t >= 34 && t < 40 ? 1 : .15;
    g.save(); g.beginPath(); g.rect(-40, -40, W + 80, GY + 42); g.clip();
    for (let i = 0; i < 6; i++) { const bx = kx - 100 + i * 40, sw = Math.sin(t / 5 + i) * 30; g.save(); g.translate(bx, GY + 10); g.scale(SPRK * 1.3, SPRK * 1.3); tentacle(0, 30, sw / (SPRK * 1.3), -90 / (SPRK * 1.3) + Math.cos(t / 4 + i) * 10, 1, i % 2 ? 1 : -1, .7, 1); g.restore(); } // xúc tu nhỏ quanh gốc
    g.restore();
    krakenBody(kx, by, look, rage, maw);
    g.save(); g.beginPath(); g.rect(-40, -40, W + 80, GY + 42); g.clip();
    for (let i = 0; i < 9; i++) { const n = i * .7 + t / 14, r = 70 + (i % 3) * 22; disc(kx + Math.cos(n) * r, GY - 8 - Math.abs(Math.sin(n)) * 16, 16 - (i % 3) * 3, i % 2 ? 'rgba(42,18,40,.55)' : 'rgba(70,28,56,.45)'); } // mực khói quanh gốc
    for (const s0 of [-1, 1]) { const [tx, ty] = arm(s0, t), bx = kx + s0 * 70, b0 = GY + 6; g.save(); g.translate(bx, b0); g.scale(SPRK * 2.4, SPRK * 2.4); tentacle(0, 0, (tx - bx) / (SPRK * 2.4), (ty - b0) / (SPRK * 2.4), 1, s0, held && !sink ? 0 : .6, 1, s0 > 0 ? Math.PI : 0); g.restore(); } // hai xúc tu to
    g.restore();
    if (t >= 38 && t < 48 && held) { const q = t - 38; ring(hx, GY - v.alt - 70, 20 + q * 12, Math.max(1, 6 - q / 2), '#fff6e0'); }
  }, t => {
    if (out) return;
    if (t === 14) { shake = 14; crack(kx, 1); dust(kx, GY, 16, 0, 10); debris(kx, GY - 6, 12, '#8f8474'); }
    if (t >= 14 && !sink) rise = Math.min(1, rise + .08);
    if (t === 30) cx = v.x;
    if (t === 38) { if (Math.abs(v.x - cx) < 54 && v.alt < 130 && v.an !== 'down') { held = 1; hx = v.x; flash = 4; shake = 16; hitFrom(a, [40, 900, 0], 0, kx); } else { shake = 8; dust(cx, GY, 8, 0, 6); } }
    if (held && !sink) { v.x = hx; if (v.an !== 'hit' && v.an !== 'down') v.play('hit');
      if (t > 38 && t <= 52) v.alt = lerp(0, 170, ease((t - 38) / 14));
      if (t > 52 && t <= 58) v.alt = lerp(170, 0, ease((t - 52) / 6));
      if (t === 58) { v.alt = 0; shake = 24; flash = 5; punch(.1, 18, hx, GY - 60); crack(hx, 1); dust(hx, GY, 18, 0, 12); debris(hx, GY - 6, 12, '#8f8474'); hitFrom(a, [60, 900, 10, 'down'], 0, kx); sink = 1; } }
    if (!held && t >= 48) sink = sink || 1;
    if (sink) { sink++; rise = Math.max(0, rise - .06); if (rise <= 0) { out = 1; if (a.an === 'u') { a.i = 2; a.ft = 1e9; } } }
    if (a.an !== 'u' && !held && t < 38) { out = 1; } // Claude bị ngắt trước khi vỗ thì kraken không lên
  });
};
