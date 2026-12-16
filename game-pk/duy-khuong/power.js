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
function impact(v, a, dmg, kind, soft) {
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
  return clamp(4 + dmg / 14, 4, 13) | 0;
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
