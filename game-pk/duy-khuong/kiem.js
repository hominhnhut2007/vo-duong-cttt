// Bộ chiêu kiếm dạng 1 của DKDZ: katana gắn AI. ChatGPT chém xa, Gemini gọi song long, Claude rút kiếm một nhát.
// Mỗi chiêu là một KIT.xxx(a), gọi từ moves.js bằng { kit: 'xxx' }.
const STEEL = ['#ffffff', '#cfeaff', '#7fb4ff'], GPT = ['#ffffff', '#8ff5d2', '#10a37f'], GEM = ['#ffffff', '#b9c7ff', '#6f6cf0'], CLA = ['#fffaf0', '#ffc59a', '#d97757'], VOID = ['#ffffff', '#ff9aa6', '#e0203a'];

/* ---------- vẽ nửa độ phân giải cho hạt pixel to, mép cứng ---------- */
const LOC = document.createElement('canvas'); LOC.width = W / 2; LOC.height = H / 2; const LOX = LOC.getContext('2d');
function lowres(paint, al = 1) { LOX.setTransform(1, 0, 0, 1, 0, 0); LOX.globalAlpha = 1; LOX.clearRect(0, 0, W / 2, H / 2); LOX.setTransform(.5, 0, 0, .5, 0, 0); paint(LOX); g.save(); g.globalAlpha *= al; g.imageSmoothingEnabled = false; g.drawImage(LOC, 0, 0, W / 2, H / 2, 0, 0, W, H); g.restore(); }
const poly = (q, P, c) => { q.fillStyle = c; q.beginPath(); P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); };
// trăng khuyết: tâm (x, y), bán kính r, dày w, quay ang, mở nửa góc sp
function moon(q, x, y, r, w, ang, sp, c) {
  const P = [], n = 16; for (let i = 0; i <= n; i++) { const a = ang - sp + 2 * sp * i / n; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = ang - sp + 2 * sp * u, k = r - w * Math.sin(Math.PI * u); P.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } poly(q, P, c);
}
// một nhát chém thẳng: hình thoi dài, nhọn hai đầu
function cutLine(q, x, y, len, w, ang, c) { const cx = Math.cos(ang), sy = Math.sin(ang), n = [-sy * w, cx * w]; poly(q, [[x - cx * len, y - sy * len], [x + n[0], y + n[1]], [x + cx * len, y + sy * len], [x - n[0], y - n[1]]], c); }

/* ---------- vệt kiếm: bám đúng đường lưỡi kiếm vừa đi ---------- */
const TRAILC = { u: GPT, wu: GEM };
function swingTrail(a, [t0, t1]) { if (a.sw.b) return vetLiem(a, [t0, t1], STEEL); // vệt chém của đòn vung (vung.js): lấy mẫu ngay trên đường cong, chỗ lưỡi đi càng nhanh vệt càng dày, hãm lại thì vệt tắt; chừa phần sát lưỡi để còn thấy thanh kiếm
  const S = [], sw = a.sw, col = a.form === 2 ? NGUYEN : TRAILC[a.an] || STEEL, N = 7; let last = t0, px = a.x;
  const put = (t, x) => { const p = swingAt(a, t, { ...a.pose }), s = swordAt(a, p, x), v = Math.abs(sw.f.sa(t) - sw.f.sa(t - .5)) * 2; S.push({ t, h: s.hand, e: s.tip, w: clamp((v - 4) / 20, 0, 1) }); };
  add(t1 - t0 + 11, () => { const now = last; lowres(q => { for (const [c, r0, r1] of [[col[2], .3, 1.05], [col[1], .52, 1.02], [col[0], .8, 1]]) for (let i = 1; i < S.length; i++) { const A = S[i - 1], B = S[i], k = 1 - (now - B.t) / 8; if (k <= 0 || now - B.t < .25 || !B.w) continue; const at = (z, r) => { const m = r1 - (r1 - r) * k * z.w; return [z.h.x + (z.e.x - z.h.x) * m, z.h.y + (z.e.y - z.h.y) * m]; }, e = r1; poly(q, [at(A, r0), at(A, e), at(B, e), at(B, r0)], c); } }, .92); },
    () => { if (a.sw === sw && a.an === sw.an && a.t > last && last < t1) { const to = Math.min(a.t, t1); for (let i = 1; i <= N; i++) { const u = i / N; put(lerp(last, to, u), lerp(px, a.x, u)); } last = a.t; } else if (a.sw !== sw || last >= t1) last++; px = a.x; });
}
function bladeTrail(a, col = STEEL, dur = 12) {
  if (a.sw && a.sw.d.tr) return; // đòn vung đã có vệt riêng
  const S = [], an = a.an; let prev = null, stopAt = 0;
  add(dur + 9, t => { if (S.length < 2) return; lowres(q => {
    for (const [c, r0, r1] of [[col[2], .28, 1.05], [col[1], .5, 1.02], [col[0], .8, 1]]) for (let i = 1; i < S.length; i++) { const A = S[i - 1], B = S[i], k = 1 - (t - B.t) / 9; if (k <= 0) continue; const w = r => [A.h.x + (A.e.x - A.h.x) * (r1 - (r1 - r) * k), A.h.y + (A.e.y - A.h.y) * (r1 - (r1 - r) * k)], z = r => [B.h.x + (B.e.x - B.h.x) * (r1 - (r1 - r) * k), B.h.y + (B.e.y - B.h.y) * (r1 - (r1 - r) * k)]; poly(q, [w(r0), w(r1), z(r1), z(r0)], c); } }, .92); },
    t => { if (a.an !== an) stopAt = 1; if (stopAt || t > dur) return; const now = { p: a.pose, x: a.x }; if (prev) for (let i = 1; i <= 6; i++) { const u = i / 6, s = swordAt(a, mix(prev.p, now.p, u), lerp(prev.x, now.x, u)); S.push({ t, h: s.hand, e: s.tip }); } prev = now; });
}

/* ---------- thanh kiếm rời (kiếm bay, kiếm hồn) ---------- */
let SWC = null; const swordCv = () => { if (SWC) return SWC; const s = PIX.sword, mk = f => { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d'), im = x.createImageData(s.w, s.h), u = new Uint32Array(im.data.buffer); s.d.forEach((v, i) => { if (v >>> 24) u[i] = f ? f(v) : v; }); x.putImageData(im, 0, 0); return c; };
  const tint = (R0, G0, B0) => v => { const l = ((v & 255) + (v >>> 8 & 255) + (v >>> 16 & 255)) / 765, m = c => Math.min(255, Math.round(c * (.35 + l * .75) + 255 * Math.max(0, l - .62))); return (0xff000000 | m(B0) << 16 | m(G0) << 8 | m(R0)) >>> 0; };
  return SWC = { real: mk(), blue: mk(tint(96, 190, 255)), red: mk(tint(235, 40, 66)) }; };
function drawSword(x, y, deg, kind = 'real', k = 1) { // (x, y): giữa thanh kiếm; deg: hướng mũi, 0 chỉ xuống, 90 chỉ sang phải
  const s = PIX.sword; g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate((BIND.sa - deg) * R); g.scale(k, k); g.drawImage(swordCv()[kind], -s.px - 14, -s.py + 22); g.restore();
}
function slashStar(x, y, ang, col, len = 90) { add(11, t => { const k = t < 3 ? t / 3 : 1, w = Math.max(0, 9 * (1 - t / 11)); lowres(q => { cutLine(q, x, y, len * k, w + 4, ang, col[2]); cutLine(q, x, y, len * k * 1.05, w, ang, col[1]); cutLine(q, x, y, len * k * .95, w * .45, ang, col[0]); }); }); }
function carry(a, v, x, alt) { a.hold = 3; v.x = clamp(x, 40, W - 40); v.alt = Math.max(0, alt); v.vy = 0; if (v.an !== 'hit') v.play('hit'); }

KIT.trail = (a, e) => bladeTrail(a, STEEL, e.dur || 10);
KIT.moonCut = a => { // J lần 4: vòng chém toả ra thành nửa vầng trăng sát đất
  const f = a.face, x = a.x + f * ((a.pose.x || 0) * SPRK + 26), y = GY - 52; bladeTrail(a, STEEL, 12); shake = Math.max(shake, 10);
  add(16, t => { const r = 60 + t * 9, k = 1 - t / 16; lowres(q => { for (const [c, w] of [[STEEL[2], 30], [STEEL[1], 20], [STEEL[0], 9]]) moon(q, x, y, r, w * k, f > 0 ? 0 : Math.PI, 1.15, c); }); });
};

/* ---------- U: ChatGPT · Tam Liên Kiếm Khí ---------- */
KIT.wave = (a, e) => { // ba lưỡi trăng khuyết bay hết sân, lưỡi cuối to và xuyên qua
  const f = a.face, v = foe(a), n = e.n, big = n === 2, s0 = swordAt(a), R0 = big ? 82 : 46, y0 = big ? GY - 74 : GY - a.alt - 62 + (n ? 8 : -8), sp = big ? 17 : 15, tilt = big ? 0 : n ? .35 : -.35;
  let x = a.x + f * 34, hit = 0, dead = 0, cd = 0; bladeTrail(a, GPT, 10); a.busy.u = 150; shake = Math.max(shake, big ? 12 : 5); if (big) { flash = 4; dust(a.x, GY, 12, -f, 9); }
  const bits = [];
  add(80, t => { if (dead) return; const dirA = f > 0 ? 0 : Math.PI, w = 1 + Math.sin(t / 2) * .06;
    lowres(q => { for (let i = 3; i >= 1; i--) moon(q, x - f * i * 15, y0, R0 * w, R0 * .34, dirA + tilt * f, 1.2, ['#0b5a48', '#0e7a60', '#10a37f'][3 - i]); moon(q, x, y0, R0 * w, R0 * .62, dirA + tilt * f, 1.25, GPT[2]); moon(q, x + f * 2, y0, R0 * w, R0 * .42, dirA + tilt * f, 1.2, GPT[1]); moon(q, x + f * 3, y0, R0 * w, R0 * .2, dirA + tilt * f, 1.1, GPT[0]); }, .95);
    for (const b of bits) if (t - b.t < 14) codeTok(b.x, b.y - (t - b.t), b.s, SYN.fn, .75); },
    t => { if (dead) return; x += sp * f; if (cd) cd--; if (x < -120 || x > W + 120) { dead = 1; return; }
      if (big && t % 3 === 0) { debris(x, GY - 4, 2, '#8f8474'); bits.push({ t, x: x - f * 20, y: y0 + rnd(-60, 60), s: ['slash()', 'cut', '=>', '{ }', 'gpt'][t % 5] }); }
      if (cd || Math.abs(v.x - x) > (big ? 46 : 34) || v.alt > (big ? 175 : 120) || v.an === 'down') return;
      if (big) { if (hit < 4) { hit++; cd = 3; hitFrom(a, hit < 4 ? [22, 900, 3] : [60, 900, 14, 'launch'], 'gpt', x - 40 * f); slashStar(v.x, GY - v.alt - 66, rnd(-1, 1), GPT, 80); if (hit < 4) x -= sp * f * .8; else { flash = 5; shake = 18; blast(v.x, GY - v.alt - 66, 125, PAL.gpt, { air: 1 }); } } }
      else { dead = 1; hitFrom(a, [34, 900, 2], 'gpt', x - 40 * f); slashStar(v.x, GY - v.alt - 66, n ? -.8 : .8, GPT, 76); } });
};

/* ---------- W+U: Gemini · Song Long Thăng Thiên ---------- */
KIT.dragons = a => { // chém vọt lên, hai rồng cuốn xoắn quanh địch lên trời rồi cùng cắm xuống
  const f = a.face, v = foe(a), cx0 = clamp(a.x + f * 58, 60, W - 60); let cx = cx0, D = [wyrm(cx - 40, GY + 30, 0, -10, 0, 1), wyrm(cx + 40, GY + 60, 0, -10, 0, 1)], held = 0, slam = 0, n = 0, off0 = 0; const st = [];
  a.busy.wu = 170; a.vy = 8.6; bladeTrail(a, GEM, 16); shake = 12; flash = 3; crack(cx, 1); dust(cx, GY, 14, 0, 9);
  if (Math.abs(v.x - a.x) < 150 && (v.x - a.x) * f > -40 && v.alt < 150 && v.an !== 'down') { held = 1; hitFrom(a, [40, 900, 0], 'gem', a.x); slashStar(v.x, GY - v.alt - 60, -1.35, GEM, 100); }
  add(100, t => { if (off0 && t - off0 > 26) return; wyrmDraw(D[0], DR.body, t); wyrmDraw(D[1], DR2, t); for (const p of st) { const k = t - p.t; if (k < 20) star4(p.x, p.y + k, Math.max(1, 6 - k / 4), p.c); }
    if (slam && t - slam < 18) { const q = t - slam; ring(cx, GY - 4, 24 + q * 17, Math.max(1, 9 - q / 2), '#b9c7ff'); ring(cx, GY - 4, 12 + q * 11, 3, '#ffffff'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const h = Math.max(0, 110 - q * 6 - i * 16); if (h > 0) box(cx + s * (18 + i * 20 + q * 5) - 5, GY - h, 10, h, i % 2 ? '#6f6cf0' : '#d86cb4', '#160f3a'); } } },
    t => { if (off0) { for (const d of D) { d.fade = Math.max(0, d.fade - .05); if (d.fade <= 0) d.on = 0; } return; }
      if (t < 34) { const u = t / 34, y = GY + 30 - ease(u) * 330; if (held) cx += (clamp(v.x, 60, W - 60) - cx) * .2; D.forEach((d, i) => { const th = t * .42 + i * Math.PI, r = 52 - u * 14, ox = d.x, oy = d.y; d.x = cx + Math.cos(th) * r; d.y = y + i * 14 + Math.sin(th) * 12; d.vx = d.x - ox; d.vy = d.y - oy - 2; d.Hs.unshift([d.x, d.y]); d.open = .5 + .5 * Math.sin(t / 2 + i); });
        if (held) { carry(a, v, cx, Math.max(0, GY - y - 70)); if (t % 5 === 3 && n < 6) { n++; hitFrom(a, [15, 900, 0], 'gem', cx - 30 * f); sparks(v.x, GY - v.alt - 66, n % 2 ? '#b9c7ff' : '#e46aa6', 8); } }
        if (t % 2) st.push({ t, x: D[t % 4 > 1 ? 1 : 0].x, y: D[t % 4 > 1 ? 1 : 0].y, c: t % 3 ? '#8fb1ff' : '#e46aa6' }); }
      else { const q = t - 34; D.forEach((d, i) => { const tx = cx + (i ? 26 : -26), ox = d.x, oy = d.y; if (q < 8) { d.x += ((i ? 70 : -70) + cx - d.x) * .2; d.y -= 5; } else { d.x += (tx - d.x) * .3; d.y += 30; } d.vx = d.x - ox; d.vy = d.y - oy; d.open = 1; d.Hs.unshift([d.x, d.y]); });
        if (held) carry(a, v, cx, q < 8 ? v.alt + 1 : Math.min(v.alt, Math.max(0, GY - D[0].y - 30)));
        if (q >= 8 && D[0].y >= GY - 30) { slam = off0 = t; blast(cx, GY - 50, 165, PAL.gem, { up: 1 }); shake = 28; flash = 8; punch(.12, 18, cx, GY - 40); crack(cx, 1); dust(cx, GY, 22, 0, 12); debris(cx, GY - 6, 16, '#8f8474'); if (held) { v.alt = 0; hitFrom(a, [95, 900, 12, 'down'], 'gem', cx - 40 * f); } else if (Math.abs(v.x - cx) < 80 && v.alt < 90) hitFrom(a, [70, 900, 12, 'launch'], 'gem', cx - 40 * f); } } });
};

/* ---------- S+U: Claude · Cư Hợp Nhất Thiểm ---------- */
KIT.iaiCharge = a => { a.busy.su = 200; const x = a.x, f = a.face; add(16, t => { if (a.an !== 'su') return; const s = swordAt(a), k = 1 - t / 16; for (let i = 0; i < 9; i++) { const n = i * .7 + t / 5, r = 12 + 74 * k; line(s.hand.x + Math.cos(n) * r, s.hand.y + Math.sin(n) * r * .7, s.hand.x + Math.cos(n) * (r + 16), s.hand.y + Math.sin(n) * (r + 16) * .7, 2, i % 2 ? '#d97757' : '#ffe2c4'); } burst(s.hand.x, s.hand.y, 7 + t * .7, t / 6, '#d97757', 10, 2); }); };
KIT.iai = a => { // biến mất, xuất hiện sau lưng địch; tra kiếm vào vỏ thì các nhát chém mới nở ra
  const f = a.face, v = foe(a), x0 = a.x, front = (v.x - x0) * f, hitIt = front > -30 && front < 460 && v.alt < 150 && v.an !== 'down', x1 = clamp(hitIt ? v.x + 105 * f : x0 + 330 * f, 70, W - 70), y = GY - 62; let n = 0; const L = [];
  flash = 3; shake = 6; dust(x0, GY, 10, -f, 8); a.x = x1;
  add(18, t => { const k = 1 - t / 18; lowres(q => { cutLine(q, (x0 + x1) / 2, y, Math.abs(x1 - x0) / 2 + 60, 9 * k + 1, 0, CLA[2]); cutLine(q, (x0 + x1) / 2, y, Math.abs(x1 - x0) / 2 + 60, 4 * k + .6, 0, CLA[0]); }); });
  if (hitIt) hitFrom(a, [30, 900, 0], 'cla', x0);
  add(76, t => { if (!hitIt) return; for (const l of L) { const q = t - l.t; if (q > 12) continue; const k = Math.min(1, q / 3), w = 8 * (1 - q / 12); lowres(z => { cutLine(z, v.x + l.x, GY - v.alt - 64 + l.y, 118 * k, w + 3, l.a, CLA[2]); cutLine(z, v.x + l.x, GY - v.alt - 64 + l.y, 118 * k, w * .5 + .5, l.a, CLA[0]); }); }
    if (t < 22) { const s = 1 + Math.sin(t / 2) * .1; burst(v.x, GY - v.alt - 66, 10 * s, t / 9, '#d97757', 12, 2); } },
    t => { if (!hitIt || over) return; if (t < 21) { if (v.an !== 'hit' && v.an !== 'launch' && v.an !== 'down') v.play('hit'); v.t = Math.min(v.t, 4); }
      if (t === 21) { say('…tách.', 40); dark = 14; sparks(swordAt(a).hand.x, swordAt(a).hand.y, '#fff6e0', 8); }
      if (t >= 23 && t < 39 && t % 2) { L.push({ t, x: rnd(-14, 14), y: rnd(-26, 26), a: n * 1.1 + rnd(-.2, .2) }); n++; QUIET = 1; hitFrom(a, [15, 900, 0], 'cla', v.x - 40 * f); QUIET = 0; shake = Math.max(shake, 6); }
      if (t === 41) { flash = 8; shake = 24; punch(.11, 18, v.x, y); hitFrom(a, [85, 900, 14, 'launch'], 'cla', v.x + 40 * f); impactStar(v.x, GY - v.alt - 66, 86, f, '#d97757'); burst(v.x, GY - 70, 40, 0, '#d97757', 14, 5); } });
};

/* ---------- K rồi J: Thiên Giáng Trảm ---------- */
KIT.plunge = a => { a.vy = -17; const f = a.face, v = foe(a); let land = 0; bladeTrail(a, STEEL, 14);
  add(50, t => { if (land && t - land < 26) { const q = t - land, x = a.lx; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const h = Math.max(0, 96 - q * 5 - Math.abs(i * 4 - q) * 7); if (h > 4) lowres(z => { const X0 = x + s * (16 + i * 26); poly(z, [[X0 - 9, GY], [X0 + s * 10, GY - h], [X0 + 9, GY]], STEEL[2]); poly(z, [[X0 - 4, GY], [X0 + s * 10, GY - h * .9], [X0 + 4, GY]], '#ffffff'); }); } } else if (!land && t < 20) for (let i = 0; i < 4; i++) line(a.x - f * i * 8, GY - a.alt - 90 - i * 16, a.x - f * i * 8, GY - a.alt - 140 - i * 16, 2, '#cfeaff'); },
    t => { if (land || a.an !== 'kj' && a.an !== 'kjl') return; if (a.alt <= 0) { land = t; const x = a.lx = clamp(a.x + f * 46, 40, W - 40); shake = 20; flash = 4; crack(x, 1); dust(x, GY, 16, 0, 10); debris(x, GY - 6, 10); punch(.09, 16, x, GY - 60); if (Math.abs(v.x - x) < 175 && v.alt < 100 && v.an !== 'down') hitFrom(a, [80, 900, 14, 'launch'], 0, x - 20 * f); } });
};

/* ---------- I: Vạn Kiếm Quy Tông ---------- */
KIT.swords = a => { // mười hai thanh kiếm hồn xoè sau lưng, lần lượt ghim vào địch rồi cùng nổ
  const f = a.face, v = foe(a), N = 12, S = Array.from({ length: N }, (_, i) => ({ i, st: 0, x: 0, y: 0, d: 0 })); let stuck = 0, boom = 0; dark = 60;
  const home = (i, t) => { const u = ease(clamp((t - 4 - i) / 12, 0, 1)), n = (-80 + 160 * i / (N - 1)) * R, r = 96 * u + Math.sin(t / 7 + i) * 3; return [a.x - f * 14 + Math.sin(n) * r * 1.15, GY - a.alt - 66 - Math.cos(n) * r, 180 - n / R, u]; };
  const draw = (s, t) => { if (s.st === 0) { const [x, y, d, u] = home(s.i, t); if (u > .05) { g.globalAlpha = Math.min(1, u) * .92; drawSword(x, y, f > 0 ? d : d, 'blue', .9 * u); g.globalAlpha = 1; } } else if (s.st === 1) { for (let k = 3; k >= 1; k--) { g.globalAlpha = .16 * (4 - k); drawSword(s.x - s.vx * k * .7, s.y - s.vy * k * .7, s.d, 'blue', .9); } g.globalAlpha = 1; drawSword(s.x, s.y, s.d, 'blue', .9); } else if (s.st === 2 && !boom) drawSword(v.x + s.ox, GY - v.alt - 64 + s.oy, s.d, 'blue', .9); };
  add(130, t => { for (const s of S) if (s.st === 0) draw(s, t); if (t < 40) for (let i = 0; i < 2; i++) ring(a.x, GY - a.alt - 66, 20 + ((t * 3 + i * 30) % 90), 2, '#7fb4ff'); }, null, 1);
  add(130, t => { for (const s of S) if (s.st) draw(s, t); if (boom && t - boom < 16) { const q = t - boom, y = GY - v.alt - 66; lowres(z => { for (let i = 0; i < 12; i++) cutLine(z, boom.x || v.x, y, 60 + q * 22, Math.max(0, 9 - q * .6), i * .5236 + .2, i % 2 ? '#7fb4ff' : '#ffffff'); }); } },
    t => { if (over && !stuck) return; dark = Math.max(dark, boom ? 0 : 8);
      if (t >= 26 && (t - 26) % 3 === 0) { const s = S[(t - 26) / 3]; if (s && a.hp > 0) { const [x, y] = home(s.i, t); Object.assign(s, { st: 1, x, y }); } }
      for (const s of S) if (s.st === 1) { const tx = v.x, ty = GY - v.alt - 62 + (s.i % 4 - 1.5) * 16, dx = tx - s.x, dy = ty - s.y, L = Math.hypot(dx, dy), sp = 34; s.vx = dx / L * sp; s.vy = dy / L * sp; s.d = Math.atan2(dx, dy) / R; if (L <= sp + 6) { s.st = 2; s.ox = -s.vx * .7 + rnd(-6, 6); s.oy = (s.i % 4 - 1.5) * 16 - s.vy * .5; stuck++; const down = v.an === 'down'; QUIET = 1; hurtAt(a, [15, 900, 0], v.x - 40 * Math.sign(s.vx || 1), down); QUIET = 0; sparks(tx, ty, '#cfeaff', 7); shake = Math.max(shake, 5); } else { s.x += s.vx; s.y += s.vy; } }
      if (!boom && t > 40 && S.every(s => s.st === 2) && t >= 78) { boom = t; flash = 14; shake = 32; punch(.14, 22, v.x, GY - 70); hurt(a, [120, 9999, 16, 'launch', 1], 0, 1); crack(v.x, 1); blast(v.x, GY - 70, 185, PAL.kiem, { up: 1 }); } });
};
function hurtAt(a, spec, x, otg) { const kx = a.x, kf = a.face, v = foe(a); a.x = x; a.that = kx; a.face = v.x >= x ? 1 : -1; hurt(a, spec, 0, otg); a.that = undefined; a.x = kx; a.face = kf; }

/* ---------- đỡ đúng lúc: gạt kiếm rồi chém trả ---------- */
const PARRY = 10; // số khung đầu của thế thủ tính là đỡ hoàn hảo
function parryK(m, a, spec) {
  if (m.form !== 1 || m.an !== 'guard' || m.t > PARRY || cut || ult) return 0; // chiêu bắn xa, nổ rộng cũng gạt được: đã bấm đúng lúc thì đòn nào cũng như nhau
  const f = a.x >= m.x ? 1 : -1; m.face = f; const s = swordAt(m); flash = 5; stop = 7; m.en = Math.min(300, m.en + 9); m.brk = Math.max(m.brk || 0, 16);
  sparks(s.mid.x, s.mid.y, '#fff3c8', 18); add(18, t => { ring(s.mid.x, s.mid.y, 10 + t * 7, Math.max(1, 7 - t / 3), '#ffe68a'); cineText('ĐỠ HOÀN HẢO!', m.x, GY - 150 - t, 16, '#ffe68a'); }); m.play('cs'); return 1;
}

/* ---------- W+I: Lĩnh Vực · Trảm Không (cảnh phim) ----------
 * 0 thời gian dừng, cận mắt · 44 biến mất · 56 chém khắp sân · 150 im lặng, tra kiếm · 186 cả thế giới bị cắt đôi · 226 nổ · 280 hết */
const VT = { eye: 44, cut: 56, hush: 150, split: 186, boom: 226, end: 280 };
function startVoid(a) {
  const f = dm.x >= a.x ? 1 : -1; a.face = f; a.alt = a.vy = dm.alt = dm.vy = 0; fx = []; dark = flash = shake = stop = 0; buf = null;
  const scene = mkbg(), q = scene.getContext('2d'); q.drawImage(main.canvas, 0, 0);
  ult = { kind: 'void', t: 0, a, f, x0: a.x, scene, cuts: [], poses: [], snap: null, hits: 0 }; dm.x = clamp(dm.x, 150, W - 150); $('name').textContent = 'Không'; say('');
}
const V_POSE = [{ aF: 70, fF: 70, sa: 62, torso: 20, tR: 60, kR: 20 }, { aF: 110, fF: 140, sa: 172, torso: -8 }, { aF: 20, fF: 40, sa: 18, torso: 26 }, { aF: 88, fF: 92, sa: 92, torso: 16, tR: 62, kR: 24 }];
function voidStep() {
  const u = ult, t = ++u.t, a = me;
  if (t < VT.eye) a.pose = mix(a.pose, { ...IDLE, torso: 14, aF: -8, fF: 62, sa: -112, tL: -50, kL: 0, tR: 58, kR: 14, aB: -20, fB: 70, sh: 0, hb: 1 }, .2);
  if (t === VT.eye) { flash = 5; shake = 5; }
  if (t >= VT.cut && t < VT.hush && t % 4 === 0) { // mỗi 4 khung một nhát, bóng Khương hiện ở cuối nhát
    const i = u.cuts.length, n = i * 2.399 + .4, r = 90 + (i * 47) % 130, side = i % 2 ? 1 : -1; u.cuts.push({ t, a: n, x: dm.x + rnd(-30, 30), y: GY - 90 + rnd(-60, 40) });
    u.poses.push({ t, x: clamp(dm.x + side * r, 50, W - 50), y: (i * 37) % 120, f: -side, p: { ...IDLE, ...V_POSE[i % 4] } }); shake = 5; if (i % 3 === 0) hurt(a, [12, 9999, 0, 0, 1]);
  }
  if (t === VT.hush) { a.x = clamp(dm.x + 120 * u.f, 70, W - 70); a.face = u.f; a.pose = { ...IDLE, torso: 10, aF: 60, fF: 80, sa: 70, tL: -50, kL: 0, tR: 56, kR: 14 }; a.nc = { aF: 60, fF: 80, sa: 70, roll: 1 }; }
  if (t > VT.hush) a.pose = mix(a.pose, { ...IDLE, torso: 2, aF: -6, fF: 66, sa: -108, tL: -30, kL: -4, tR: 34, kR: 14, aB: -16, fB: 60 }, t > VT.hush + 16 ? .16 : .02);
  if (t > VT.hush + 6) { if (notoPose(a.pose, a.nc, t - VT.hush - 6, 12, 15)) { a.pose.sh = 0; a.sh = 0; a.nt = 9999; if (t === VT.hush + 33) { clickBao(a); } } }
  if (t === VT.split - 6) say('…', 20);
  if (t === VT.split) { flash = 16; shake = 20; const c = u.snap = mkbg(), q = c.getContext('2d'); u.grab = 1; }
  if (t > VT.split && t < VT.boom && t % 5 === 0) hurt(a, [14, 9999, 0, 0, 1]);
  if (t === VT.end - 5) flash = 16;
  if (t === VT.boom) { flash = 18; shake = 40; hurt(a, [190, 9999, 16, 'launch', 1]); }
  if (dm.hurtT) dm.hurtT--; if (t >= VT.boom) dm.step();
  for (const q of [...fx]) { q.t++; if (q.tick) q.tick(q.t); } fx = fx.filter(q => q.t < q.life);
  if (flash) flash--; if (shake) shake--; if (dark) dark--; if (sayT && !--sayT) say('');
  if (t >= VT.end) { ult = null; fx = []; flash = 14; a.pose = { ...a.pose, x: 0 }; a.play('idle'); $('name').textContent = ''; }
}
function voidWorld(t) { // lĩnh vực: nền đen, trăng đỏ, mặt nước phản chiếu
  g.fillStyle = '#08060c'; g.fillRect(-60, -60, W + 120, H + 120); const mx = 400, my = 170; disc(mx, my, 118, '#3a0610'); disc(mx, my, 110, '#8d1022'); disc(mx, my, 102, '#d01c34'); disc(mx - 22, my - 20, 74, '#e8364c'); for (const [x, y, r] of [[30, 26, 15], [-46, 40, 11], [52, -30, 9], [-10, -56, 12]]) disc(mx + x, my + y, r, '#b3162c');
  g.fillStyle = '#0d0912'; g.fillRect(-60, 330, W + 120, 200); for (let i = 0; i < 22; i++) { const y = 334 + i * 5, w = 210 - i * 4 + Math.sin(t / 6 + i) * 22; g.fillStyle = i % 2 ? '#5c0b1a' : '#8d1022'; g.fillRect(mx - w / 2 + Math.sin(t / 9 + i * 1.7) * 10, y, w, 2); }
  for (let i = 0; i < 26; i++) { const y = (i * 71 + t * (1 + i % 3 * .5)) % H, x = (i * 137 + Math.sin(t / 30 + i) * 20) % W; g.fillStyle = i % 3 ? '#e0203a' : '#ff9aa6'; g.fillRect(x | 0, y | 0, 3, 2); }
}
function voidCuts(t, wide = 1) { const u = ult; lowres(q => { for (const c of u.cuts) { const k = t - c.t, len = 700 * Math.min(1, k / 3), w = t >= VT.hush ? .9 : Math.max(.9, 7 * (1 - k / 10)); cutLine(q, c.x, c.y, len, (w + 1.4) * wide, c.a, VOID[2]); cutLine(q, c.x, c.y, len, w * wide, c.a, '#ffffff'); } }); }
function voidDraw() {
  const u = ult, t = u.t, a = me; g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (shake) g.translate(rnd(-shake, shake) / 2 | 0, rnd(-shake, shake) / 3 | 0);
  if (t < VT.eye) { // sân đứng hình mất màu, dải cận mắt
    g.drawImage(u.scene, 0, 0); g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.globalAlpha = Math.min(1, t / 10); g.fillRect(-60, -60, W + 120, H + 120); g.restore(); g.fillStyle = `rgba(6,4,10,${Math.min(.62, t / 24)})`; g.fillRect(-60, -60, W + 120, H + 120);
    a.draw(); const o = ease(clamp((t - 8) / 8, 0, 1)) * clamp((VT.eye - t) / 5, 0, 1), h = 118 * o; if (h > 2) { g.save(); g.beginPath(); g.rect(-60, 190 - h / 2, W + 120, h); g.clip(); g.fillStyle = '#12060a'; g.fillRect(-60, 100, W + 120, 200); for (let i = 0; i < 18; i++) { const y = 134 + (i * 29) % 116, x = ((i * 173 - t * 34 * u.f) % 1000 + 1000) % 1000 - 100; g.fillStyle = i % 3 ? '#5c0b1a' : '#e0203a'; g.fillRect(x, y, 130, 2); }
      const s = PIX.head, c = headCvK(), k = 9; g.translate(400 - 40 * u.f + (t - 8) * u.f * .8, 190); g.scale(u.f, 1); g.drawImage(c, -(50 - 43 + s.px) * k, -(34 - 46 + s.py) * k, s.w * k, s.h * k); g.restore(); g.fillStyle = '#e0203a'; g.fillRect(-60, 190 - h / 2 - 3, W + 120, 3); g.fillRect(-60, 190 + h / 2, W + 120, 3); }
  } else if (t < VT.split) {
    voidWorld(t); dm.draw(t < VT.hush && t % 4 < 2 ? 'rgba(255,255,255,.55)' : undefined);
    for (const p of u.poses) { const k = t - p.t; if (k > 9) continue; const keep = [a.x, a.face, a.alt, a.pose]; a.x = p.x; a.face = p.f; a.alt = p.y; a.pose = p.p; a.draw(k < 3 ? undefined : 'rgb(224,32,58)', k < 3 ? undefined : .7 * (1 - k / 9)); [a.x, a.face, a.alt, a.pose] = keep; }
    if (t >= VT.hush) { a.draw(); } voidCuts(t);
    if (t >= VT.hush + 4) { const k = clamp((t - VT.hush - 4) / 10, 0, 1); han(g, '空', 400, 112, lerp(5, 2.6, k), k); cineText('KHÔNG', 400, 206, 24, '#ff9aa6', k); }
  } else if (t < VT.boom) { // thế giới trượt đôi theo đường chém
    if (u.grab) { u.grab = 0; g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; voidWorld(t); dm.draw(); a.draw(); voidCuts(t); u.snap.getContext('2d').drawImage(main.canvas, 0, 0); }
    const q = t - VT.split, k = ease(clamp(q / 34, 0, 1)), s = k * 62, o = k * 9, sl = -.34, yl = 225 - sl * 860, yr = 225 + sl * 860; g.fillStyle = '#ffd7dc'; g.fillRect(-60, -60, W + 120, H + 120);
    for (const side of [-1, 1]) { g.save(); g.translate(Math.round(side * s), Math.round(side * s * sl + side * o)); g.beginPath(); g.moveTo(-460, yl); g.lineTo(1260, yr); g.lineTo(1260, side < 0 ? -900 : 1300); g.lineTo(-460, side < 0 ? -900 : 1300); g.closePath(); g.clip(); for (const dx of [-W, 0, W]) g.drawImage(u.snap, dx, 0); g.restore(); }
    lowres(z => cutLine(z, 400, 225, 620, 6 + Math.sin(q) * 2, Math.atan(sl), '#e0203a')); lowres(z => cutLine(z, 400, 225, 620, 2.5, Math.atan(sl), '#ffffff'));
  } else { const q = t - VT.boom; voidWorld(t);
    if (q < 26) lowres(z => { for (let i = 0; i < 16; i++) cutLine(z, dm.x, GY - 80, 90 + q * 34, Math.max(0, 14 - q * .6), i * .3927 + .1, i % 2 ? '#e0203a' : '#ffffff'); });
    dm.draw(); a.draw(); if (q < 40) for (let i = 0; i < 20; i++) { const n = i * .31 + 1, r = q * (7 + i % 5 * 2); poly(g, [[dm.x + Math.cos(n * 3) * r, GY - 90 + Math.sin(n * 3) * r * .7 + q * q * .08], [dm.x + Math.cos(n * 3) * r + 12, GY - 84 + Math.sin(n * 3) * r * .7 + q * q * .08], [dm.x + Math.cos(n * 3) * r + 3, GY - 76 + Math.sin(n * 3) * r * .7 + q * q * .08]], i % 2 ? '#1a0a10' : '#d01c34'); } }
  for (const q of fx) q.draw(q.t); const b = 40 * ease(clamp(t / 16, 0, 1)) * clamp((VT.end - t) / 20, 0, 1); g.fillStyle = '#000'; g.fillRect(-60, -60, W + 120, 60 + b); g.fillRect(-60, H - b * .7, W + 120, b + 60);
  if (flash) { g.fillStyle = `rgba(255,240,242,${Math.min(.92, flash / 12)})`; g.fillRect(-60, -60, W + 120, H + 120); } g.restore(); if (t >= VT.boom) hud();
}
let HCK = null; function headCvK() { if (HCK) return HCK; const s = PIX.head; HCK = document.createElement('canvas'); HCK.width = s.w; HCK.height = s.h; const x = HCK.getContext('2d'), im = x.createImageData(s.w, s.h); new Uint32Array(im.data.buffer).set(s.d); x.putImageData(im, 0, 0); return HCK; }
KIT.domain = a => startVoid(a);
// hạt sáng bốc dọc lưỡi kiếm khi đang gồng
function bladeGlow(a) { const s = swordAt(a); for (let i = 0; i < 9; i++) { const u = ((T * 1.7 + i * 23) % 100) / 100, x = lerp(s.hand.x, s.tip.x, (i + .5) / 9), y = lerp(s.hand.y, s.tip.y, (i + .5) / 9); disc(x + Math.sin(i * 2.1 + T / 6) * 7, y - u * 26, u < .5 ? 2 : 1, a.pose.glow); } }
KIT.rise = a => { a.vy = Math.max(a.vy, 4.4); };
KIT.stab = a => { const f = a.face; add(8, t => { const s = swordAt(a), k = 1 - t / 8; lowres(q => { cutLine(q, s.tip.x + f * (10 + t * 9), s.tip.y, 46, 5 * k + .8, 0, STEEL[2]); cutLine(q, s.tip.x + f * (10 + t * 9), s.tip.y, 40, 2.4 * k + .5, 0, STEEL[0]); }); }); };
