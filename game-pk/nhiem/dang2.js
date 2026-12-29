/* Nhiệm dạng 2 "Người Nhím": ghép thân, gai ở chân và hào quang điện cam.
 *   than2     cùng bộ xương, cùng chiều dài tay chân, cùng chiều cao với dạng 1. Mỗi khúc thân có sẵn 36 góc (bảng KHUC ở rig.js)
 *             nên chỉ phải xoay thêm tối đa 5 độ: dáng nào cũng còn nguyên nét pixel. Khúc hình dựng bằng src/mau-dang2/manh9.py, goi9.py.
 *   haoQuang  quầng chấm bi, tia gãy khúc, tia lửa; chạy nhanh thì kéo thêm sét và vệt tốc độ ra sau. Chừa mặt và số 7. */
const SKIN2 = { // vết rách: e mép vải, s S da, c đường cắt, b d máu, r da trầy
  dui: ['.eeee.', 'ecbbce', '.sSss.', '..b...', '..b...', '..d...'], goi: ['..eee', '.esrs', 'esbrS', '.ssb.', '..s..'],
  vai: ['..ee', '.ecb', 'ecbs', '.ss.'], tay: ['.ee', 'ecb', '.ss']
};
const M2C = { e: '#2a1015', s: '#ab7c62', S: '#c49a78', r: '#96534a', c: '#5a171b', b: '#74191e', d: '#4d181c' };
for (const k in M2C) M2C[k] = u32(M2C[k]);
const GAI2 = ['#7d766d', '#b3aa9b', '#e2dac9'].map(u32);
const SO = { lat: false }; // quay mặt sang trái thì cả hình bị lật, nên dán số 7 soi gương (khung son) để chữ vẫn đọc xuôi
const J2 = { arms: [], legs: [], seven: [0, 0], head: [0, 0] }; // vị trí khớp của lần ghép cuối, cho hào quang bám theo
const dim = (v, k) => (v & 0xff000000 | (v >>> 16 & 255) * k << 16 | (v >>> 8 & 255) * k << 8 | (v & 255) * k) >>> 0;
function khuc(kind, q, deg, gid) { // deg: góc tuyệt đối trên hình. Thân áo tính xuôi kim đồng hồ, tay chân tính như dir()
  const s = kind === 'than' || kind === 'so' || kind === 'son' ? 1 : -1, i = Math.round(deg / 10), rest = (deg - i * 10) * s;
  stick(kind + (i % 36 + 36) % 36, q[0], q[1], Math.abs(rest) < 1.4 ? 0 : rest, gid);
}
function vien2(gid, k, skip = 0) { // chỗ mảnh này đè lên mảnh khác: tối lại một hàng, như bóng tiếp xúc trong mẫu
  const E = []; for (let y = BX[1]; y <= BX[3]; y++) for (let x = BX[0]; x <= BX[2]; x++) { const i = y * BW + x, q = GID[i]; if (!q || q === gid || q === skip) continue; if (GID[i - 1] === gid || GID[i + 1] === gid || GID[i - BW] === gid || GID[i + BW] === gid) E.push(i); }
  for (const i of E) if (!SO7.has(BUF[i])) BUF[i] = dim(BUF[i], k); // không tối lên số 7: lúc nào cũng phải đọc ra
}
const SO7 = new Set(['#cfc7b4', '#b5ad9c', '#17151b'].map(u32)), OB = new Uint32Array(BW * BH), OG = new Uint8Array(BW * BH);
function lienHong() { // áo liền quần: bỏ hàng viền tối ở lai áo chỗ nằm trên đùi cho hông liền một mảng
  for (let n = 0; n < 2; n++) { const E = []; for (let y = BX[1]; y <= BX[3]; y++) for (let x = BX[0]; x <= BX[2]; x++) { const i = y * BW + x, v = BUF[i]; if (GID[i] !== T_ID || (OG[i] !== 3 && OG[i] !== 4) || (v & 255) + (v >>> 8 & 255) + (v >>> 16 & 255) > 190) continue; if ([1, -1, BW, -BW].some(o => GID[i + o] === 3 || GID[i + o] === 4)) E.push(i); } for (const i of E) { BUF[i] = OB[i]; GID[i] = OG[i]; } }
}
function rach2(name, c, deg, gid) { // vết rách nằm trên khúc xương, xoay theo xương
  const S = SKIN2[name], h = S.length, w = S[0].length, cs = Math.cos(deg * R), sn = Math.sin(deg * R), X = Math.round(c[0]), Y = Math.round(c[1]), r = 5;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const i = (Y + y) * BW + X + x; if (GID[i] !== gid) continue; const a = Math.floor(x * cs - y * sn + w / 2), b = Math.floor(x * sn + y * cs + h / 2), ch = S[b] && S[b][a]; if (ch && ch !== '.') BUF[i] = M2C[ch]; }
}
function gai2(l, knee, gid, side) { // gai nhỏ, chỉ ở chân: mọc thẳng góc với xương, từ mép ngoài đùi và bắp chân
  for (const [a, deg, ts] of [[l.h, l.t0, [.36, .52, .68, .84]], [knee, l.k0, [.12, .27, .42, .57, .72]]]) {
    const d = [Math.sin(deg * R), Math.cos(deg * R)], n = [Math.cos(deg * R) * side, -Math.sin(deg * R) * side], L = a === knee ? LEN.k : LEN.t;
    ts.forEach((t, j) => {
      let s = 1, x, y, q; const at = s => { x = Math.round(a[0] + d[0] * L * t + n[0] * s); y = Math.round(a[1] + d[1] * L * t + n[1] * s); return q = y * BW + x; };
      while (s < 13 && x !== -1) { if (GID[at(s)] !== gid) break; s += .5; }
      if (s >= 13 || s < 2 || GID[q]) return; // mép này đang bị thân hay chân kia che
      const len = j % 3 === 1 ? 3 : 2; for (let e = 0; e < len; e++) { const i = at(s + e); if (GID[i] && GID[i] !== gid) return; if (x < 2 || y < 2 || x > BW - 3 || y > SY - 1) return; BUF[i] = GAI2[e + 3 - len]; GID[i] = gid; }
    });
  }
}
const yaw2 = A => (15 + 19 * Math.min(1, Math.abs(A) / 20)) * R; // thân nghiêng thì vai xoay ngang dần, khớp với cách dựng khúc thân
function than2(p0, tint, hot = 0, only = 0) { // hip: chống hông, no7: ngực chưa có số, mir: hình sắp bị lật (quay trái), hon: linh hồn trong cảnh biến hình (hon.js), cùng khung xương nhưng khác màu và khác đầu
  const p = { ...p0 }, S = SPRK; for (const k of ['by', 'hy', 'hd']) p[k] = Math.round(p[k] || 0);
  SO.lat = !!p.mir; if (!(p.hip > .5)) p.fB = clamp(p.fB, p.aB, p.aB + 152); p.fF = clamp(p.fF, p.aF, p.aF + 152); p.kL = clamp(p.kL, p.tL - 150, p.tL); p.kR = clamp(p.kR, p.tR - 150, p.tR); // khuỷu, gối không gập ngược và không gập quá mức
  BUF.fill(0); GID.fill(0); BX = [BW, BH, 0, 0];
  p.torso = snap(p.torso, STAND.torso, 5); for (const k of ['aF', 'fF', 'aB', 'fB']) p[k] = snap(p[k], STAND[k]); if (Math.max(p.tL, p.tR) < 75) for (const k of ['tL', 'kL', 'tR', 'kR']) p[k] = snap(p[k], STAND[k], 5);
  const rot = p.rot || 0, td = p.torso - STAND.torso, top = Math.max(p.tL, p.tR), kick = clamp((top - 60) / 40, 0, 1), sideOn = Math.max(kick, clamp((Math.abs(td) - 6) / 14, 0, 1) * (p.air ? .7 : .4)); // sideOn: hông xoay ngang, hai khớp háng nhìn sát nhau
  const gap = Math.round(lerp(lerp(10, 5, sideOn), 2, p.hn || 0)), down = (t, k) => Math.cos(t * R) * LEN.t + Math.cos(k * R) * LEN.k, gy = SY - 6, eL = down(p.tL, p.kL), eR = down(p.tR, p.kR), lift = (p.y || 0) * S;
  const cx = SX + Math.round((p.x || 0) * S) + Math.round(3 * kick), hx = cx - (gap >> 1), both = !p.air && Math.abs(eL - eR) < 9 && top < 75, ref = both ? Math.min(eL, eR) : Math.max(eL, eR), hy = rot ? gy - 42 + lift : gy - ref + Math.min(0, lift), sink = rot ? 0 : Math.max(0, lift) + (p.dip || 0);
  const H = [hx, Math.round(hy + sink)], still = !rot && !p.air && lift > -1 && td === 0 && !(sink > .5) && ['tL', 'kL', 'tR', 'kR'].every(k => p[k] === STAND[k]); if (still) H[1] = gy - 40;
  const c0 = Math.cos(rot * R), s0 = Math.sin(rot * R), turn = ([x, y]) => rot ? [H[0] + (x - H[0]) * c0 - (y - H[1]) * s0, H[1] + (x - H[0]) * s0 + (y - H[1]) * c0] : [x, y], go = (a, deg, l) => { const v = dir(deg, l); return [a[0] + v[0], a[1] + v[1]]; };
  const limb = (kind, q, deg, gid) => khuc(kind, turn(q), deg - rot, gid);
  const legs = [['L', H, p.tL, p.kL, eL, 3], ['R', [H[0] + gap, H[1]], p.tR, p.kR, eR, 4]].map(([id, h, t, k, e, gid]) => {
    const foot = go(go([h[0], hy], t, LEN.t), k, LEN.k), onGround = !rot && lift > -1 && !p.air && ref - e < 9 && t < 75;
    if (onGround && !still && Math.abs(go(go(h, t, LEN.t), k, LEN.k)[1] - gy) > .6) [t, k] = plant(h, [foot[0], gy]);
    return { id, h, t, k, onGround, up: t > 75, gid };
  });
  spr.legs = legs; J2.legs = []; J2.arms = []; J2.by = {}; spr.hipAt = turn((p.hk || legs[1].k >= legs[0].k ? legs[1] : legs[0]).h);
  const leg = l => {
    const { t, k, gid } = l, knee = go(l.h, t, LEN.t), ank = go(knee, k, LEN.k), room = p.alt ? 90 : Math.asin(clamp((gy - ank[1] + Math.max(0, -lift)) / 11, 0, 1)) / R; J2.legs.push(J2.by[gid] = [l.h, knee, ank].map(turn));
    const h = turn(l.h), kn = turn(knee), f = p.chan > 0 && p.hn > .5 && p['r' + l.id] !== undefined ? -p['r' + l.id] : l.onGround ? 0 : k > 0 ? k - clamp(k * .45, 0, 48) : -clamp(-k * .8 - 6, 0, rot ? 90 : room); // mũi giày: gần vuông góc với ống chân, lúc đá thì duỗi cổ chân
    if (still) stick(l.id === 'L' ? 'Nl' : 'Nr', cx, H[1], 0, gid);
    else {
      if (l.id === 'L' && l.onGround && t < 0 && sideOn < .3) stick('Ng', ...ank, 0, gid); else limb('giay', ank, f, gid);
      limb('ong', knee, k, gid); limb('dui', l.h, t, gid);
      if (p.hon) { } else if (l.id === 'L') rach2('dui', turn(go(go(l.h, t, 10.5), t + 90, .5)), t - rot + 18, gid); else rach2('goi', turn(go(l.h, t, LEN.t - .5)), t - rot - 24, gid);
    }
    const out = l.id === 'R' && (l.onGround || still) && t < 62 && sideOn < .5 ? 1 : -1; if (!p.hon) gai2({ h, t0: t - rot, k0: k - rot }, kn, gid, out);
    if (l.id === 'R' && sideOn > .3 && !(l.up && k > 40)) for (let y = BX[1]; y <= BX[3]; y++) for (let x = BX[0]; x <= BX[2]; x++) { const i = y * BW + x; if (GID[i] === gid) BUF[i] = dim(BUF[i], 1 - .22 * sideOn); } // chân xa nằm trong bóng
  };
  const tc = Math.cos(td * R), ts = Math.sin(td * R), O = [cx, H[1] + p.by], on = (x, y) => [O[0] + x * tc - y * ts, O[1] + x * ts + y * tc], half = 12.4 * Math.cos(yaw2(td + rot)) / .966, hand = p.hy || 0;
  const shF = on(-1.5 - half, -23), shB = on(-1.5 + half, -24), neck = on(-3, -27); shF[1] += hand; shB[1] += hand;
  const arm = (s, a, f, gid, front) => {
    const e = go(s, a, LEN.aF), w = go(e, f, 15); J2.arms.push(J2.by[gid] = [s, e, w].map(turn));
    if (!rot && td === 0 && (front ? a === STAND.aF && f === STAND.fF : a === STAND.aB && f === STAND.fB)) return stick(front ? 'Nf' : 'Nb', Math.round(s[0]), Math.round(s[1]), 0, gid);
    limb('bap', s, a, gid); if (front && !p.hon) rach2('vai', turn(go(s, a, 6)), a - rot + 22, gid);
    limb('cang', e, f, gid); if (!front && !p.hon) rach2('tay', turn(go(e, f, 4)), f - rot - 180, gid);
  };
  arm(shB, p.aB, p.fB, 2, 0);
  const [L, Q] = legs, high = l => l.t > 78; // đùi nhấc ngang hông trở lên thì nằm trước áo
  if (!high(Q)) { leg(Q); vien2(4, .5); } if (!high(L)) { leg(L); vien2(3, .45); }
  OB.set(BUF); OG.set(GID); khuc('than', turn(O), td + rot, T_ID); if (!p.no7 && (!p.hon || p.hon === 'cau')) khuc(SO.lat ? 'son' : 'so', turn(O), td + rot, T_ID); lienHong(); vien2(T_ID, .8, 0);
  if (high(L)) { leg(L); vien2(3, .4); } if (high(Q)) { leg(Q); vien2(4, .4); }
  const hf = go(go(shF, p.aF, LEN.aF), p.fF, 15), under = (rot || p.eye === 2 || p.air) && hf[1] < neck[1] + 2 && hf[0] > neck[0] - 14, front = () => { arm(shF, p.aF, p.fF, 6, 1); vien2(6, .34); }; // bị hất, ngã mà nắm tay giơ ngang mặt: tay nằm dưới đầu
  if (under) front();
  const ha = clamp(td * .35 + (Math.abs(p.head || 0) < 4 ? 0 : p.head), -34, 40), nq = turn([neck[0], neck[1] + p.hd]); stick(p.hon ? 'hon_' + p.hon : p.bieu && PIX['N' + p.bieu + 'c'] ? 'N' + p.bieu + 'c' : Math.round(p.eye || 0) === 2 ? 'Nuc' : 'Nhc', nq[0], nq[1], (Math.abs(ha) < 10 ? 0 : ha) + rot, 5); vien2(5, .45);
  if (!under) front();
  J2.seven = turn(on(3, -16.5)); { const a = (ha + rot) * R; J2.head = [nq[0] + 18 * Math.sin(a), nq[1] - 18 * Math.cos(a)]; } J2.c = turn(on(0, -8));
  if (p.hon) honMau(p); glowLeg(p, legs, hot, only, 1);
  return flush(tint);
}

/* ---------- hào quang điện cam ---------- */
const HQ = { back: null, front: null }, HQI = sctx.createImageData(BW, BH), HQB = new Uint32Array(HQI.data.buffer), HQF = sctx.createImageData(BW, BH), HQG = new Uint32Array(HQF.data.buffer), HQD = new Uint8Array(BW * BH), LAY = [new Uint8Array(BW * BH), new Uint8Array(BW * BH)];
for (const k in HQ) HQ[k] = Object.assign(document.createElement('canvas'), { width: BW, height: BH });
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 + 1 / 32), rgba = (r, g, b, a) => (a << 24 | b << 16 | g << 8 | r) >>> 0;
const QUANG = [0, rgba(244, 82, 4, 52), rgba(255, 108, 10, 96), rgba(255, 138, 24, 150), rgba(255, 138, 24, 190)], TIA = [0, rgba(196, 62, 10, 158), rgba(255, 132, 22, 255), rgba(255, 196, 84, 255), rgba(255, 244, 200, 255)];
const xucxac = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function gayKhuc(P, amp, rd, step = 4.5) { // chia đoạn rồi lệch ngang so le: gãy nhọn, không lượn
  const out = [P[0]]; let sg = rd() < .5 ? -1 : 1;
  for (let i = 0; i + 1 < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay) || 1, n = Math.max(1, Math.round(L / step)), nx = -(by - ay) / L, ny = (bx - ax) / L; for (let j = 1; j <= n; j++) { const t = j < n ? (j + (rd() - .5) * .56) / n : 1; if (rd() < .8) sg = -sg; const o = j < n ? sg * amp * (.35 + .65 * rd()) : 0; out.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]); } }
  return out;
}
let SAN2 = SY; // hàng thấp nhất được vẽ tia: mặt sân
function tia(M, P, pw, fade) { // pw 3: tia chính dày 2 pixel có lõi sáng, 2: tia vừa, 1: tia mảnh sắp tắt
  const Q = []; for (let i = 0; i + 1 < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) + 1; for (let j = 0; j <= n; j++) { const x = Math.floor(ax + (bx - ax) * j / n), y = Math.floor(ay + (by - ay) * j / n), z = Q[Q.length - 1]; if (!z || z[0] !== x || z[1] !== y) Q.push([x, y]); } }
  const dot = (x, y, k) => { if (x < 1 || y < 1 || x > BW - 2 || y >= SAN2) return; const i = y * BW + x; if (M[i] < k) M[i] = k; }, n = Q.length;
  Q.forEach(([x, y], i) => { const e = fade ? 1 - i / n : Math.min(i, n - 1 - i) / Math.max(1, n / 2); dot(x, y, pw >= 3 ? e > .22 ? 4 : 3 : pw === 2 ? e > .35 ? 3 : 2 : 2);
    if (pw >= 3 && e > .18) { dot(x + 1, y, 2); dot(x, y + 1, 2); if (i % 5 === 0) dot(x - 1, y, 2); } if (pw >= 2) { dot(x + 1, y, 1); dot(x - 1, y, 1); dot(x, y + 1, 1); dot(x, y - 1, 1); } });
}
function haoQuang(clock, sp, amp) { // gọi ngay sau than2. sp 0..1: đang lao nhanh cỡ nào. amp 0..1: mạnh yếu
  HQB.fill(0); HQG.fill(0); LAY[0].fill(0); LAY[1].fill(0); HQD.fill(0);
  const [x0, y0, x1, y1] = BX, f = Math.floor(clock / 5), ph = f * .785, floor = SAN2 = SY + spr.lift;
  /* quầng: đi từng vòng ra xa thân, mép như lưỡi lửa, chấm bi nên vẫn là pixel */
  let ring = []; for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * BW + x; if (BUF[i] >>> 24) { HQD[i] = 1; if (!(BUF[i - 1] >>> 24) || !(BUF[i + 1] >>> 24) || !(BUF[i - BW] >>> 24) || !(BUF[i + BW] >>> 24)) ring.push(i); } }
  const glow = (i, x, y, I) => { I *= clamp((floor + 4 - y) / 5, 0, 1); const lv = Math.min(4, Math.floor(I * 4 + BAY[(y & 3) * 4 + (x & 3)] * .95)); if (lv > 0 && HQB[i] >>> 24 < QUANG[lv] >>> 24) HQB[i] = QUANG[lv]; }, RR = 3.2 + 3.4 * amp;
  for (let d = 1; d <= 10 && ring.length; d++) { const nx = []; for (const i of ring) for (const o of d & 1 ? [-1, 1, -BW, BW] : [-1, 1, -BW, BW, -BW - 1, -BW + 1, BW - 1, BW + 1]) { const j = i + o; if (j < 0 || j >= BW * BH || HQD[j]) continue; HQD[j] = d + 1; const x = j % BW, y = j / BW | 0; if (x < 2 || y < 2 || x > BW - 3 || y > BH - 3) continue; nx.push(j); const w = 1.5 * Math.sin(y * .33 + ph * 2) + 1.2 * Math.sin(y * .17 - x * .21 + ph) + Math.sin(x * .4 - ph * 2); glow(j, x, y, clamp(1 - (d - 1) / Math.max(2.5, RR + w), 0, 1)); } ring = nx; }
  if (sp > .15) { // vệt tốc độ: từng dải mảnh kéo ra sau, dài ngắn khác nhau
    const rd = xucxac(4000 + (f >> 1)); for (let y = y0 + 4; y < y1 - 4;) { const th = 1 + (rd() * 3 | 0), L = rd() < .68 ? (18 + rd() * 64) * sp : 0; let b = x0; while (b <= x1 && !(BUF[y * BW + b] >>> 24)) b++;
      if (L && b <= x1) for (let v = y; v < y + th; v++) for (let x = Math.max(2, Math.floor(b - L)); x < b + 3; x++) { const i = v * BW + x; if (!(BUF[i] >>> 24)) glow(i, x, v, (v === y + (th >> 1) ? .8 : .5) * (1 - Math.max(0, (b - x) / L)) ** .8); } y += th + 1 + (rd() * 4 | 0); }
  }
  /* điểm bám quanh người: bắn tia từ giữa thân ra 20 hướng, lấy mép ngoài cùng */
  const [mx, my] = J2.c, A = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, c = Math.cos(a), s = Math.sin(a); let r = 78, x, y; for (; r > 4; r--) { x = Math.round(mx + c * r); y = Math.round(my + s * r); if (x > 0 && y > 0 && x < BW && y < BH && HQD[y * BW + x] === 1) break; } A.push([mx + c * (r + 4), Math.min(floor - 1, my + s * (r + 4))]); }
  const [back, front] = LAY, bones = [...J2.legs, ...J2.arms];
  for (const age of [1, 0]) {
    const rd = xucxac(1000 + (f - age) * 17), pw = age ? 1 : 3, j = age ? 1.5 : 1, n = Math.round((age ? 4 : 5) * amp) + 1, s0 = rd() * 20 | 0;
    for (let q = 0; q < n; q++) { const i = (s0 + q * (20 / n | 0)) % 20, a = A[i], b = A[(i + 2 + (rd() * 2 | 0)) % 20]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 60) continue; const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, l = Math.hypot(cx - mx, cy - my) || 1, bu = 7 + rd() * 6, C = [cx + (cx - mx) / l * bu, cy + (cy - my) / l * bu], P = [0, .25, .5, .75, 1].map(t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * C[0] + t * t * b[0], Math.min(floor - 1, (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * C[1] + t * t * b[1])]), Z = gayKhuc(P, 2.1 * j, rd);
      tia(back, Z, rd() < .72 ? pw : Math.max(1, pw - 1)); if (!age || rd() < .5) { const z = Z[Z.length >> 1], th = Math.atan2(z[1] - my, z[0] - mx) + (rd() - .5) * 1.4, r = 6 + rd() * 5; tia(back, gayKhuc([z, [z[0] + Math.cos(th) * r, z[1] + Math.sin(th) * r]], 1.6, rd, 3.2), age ? 1 : 2, 1); } }
    if (amp > .5) for (let q = 0; q < 2 - age; q++) { const [a, b, c] = bones[rd() * bones.length | 0], z = rd() * .5, w = (o, n) => [o[0] + (rd() - .5) * n, o[1] + (rd() - .5) * n], m = (o, n, t) => [lerp(o[0], n[0], t), lerp(o[1], n[1], t)]; tia(front, gayKhuc(rd() < .5 ? [w(m(a, b, z), 5), w(m(a, b, z + .5), 7), w(m(b, c, z), 5)] : [w(m(a, b, .6), 6), w(b, 4), w(m(b, c, .4 + z), 7)], 2.3 * j, rd, 3.4), age ? 1 : 2); }
    if (sp > .3) for (let i = 0; i < (age ? 3 : 5); i++) { const y = lerp(y0 + 6, Math.min(floor - 4, y1 - 4), rd()), ax = mx - 4 - rd() * 10, L = (46 + rd() * 38) * sp, P = gayKhuc([[ax, y], [ax - L * .5, y + rd() * 9 - 5], [ax - L, y + rd() * 15 - 8]], 2.6, rd, 7.5); tia(back, P, age ? 1 : i < 3 ? 3 : 2, 1); if (i < 3) { const z = P[P.length >> 1]; tia(back, gayKhuc([z, [z[0] - 9 - rd() * 9, z[1] + (rd() < .5 ? -1 : 1) * (5 + rd() * 5)]], 1.6, rd, 4), age ? 1 : 2, 1); } }
  }
  /* gộp lớp: sau lưng thì mọi tia, trước người thì chừa mặt và số 7 */
  const [hx, hy] = J2.head, [sx, sy] = J2.seven;
  for (let i = 0; i < BW * BH; i++) { if (back[i]) HQB[i] = TIA[back[i]]; const v = front[i]; if (v) { const x = i % BW, y = i / BW | 0; if (GID[i] !== 5 && Math.hypot(x - sx, y - sy) > 9 && Math.hypot(x - hx, y - hy) > 19) HQG[i] = TIA[v]; } }
  const rd = xucxac(7700 + f); for (let q = 0; q < 6 + 10 * amp; q++) { const a = rd() * 6.283, r = 30 + rd() * 30, x = Math.round(mx + Math.cos(a) * r * (rd() < sp ? 1.9 : .8) - sp * 24), y = Math.round(my + Math.sin(a) * r * 1.05), i = y * BW + x; if (x < 3 || y < 3 || x > BW - 4 || y > floor - 1 || HQD[i] === 1) continue; const z = rd(); HQB[i] = z < .5 ? TIA[3] : TIA[2]; if (z < .3) { HQB[i + 1] = TIA[2]; HQB[i + BW] = TIA[1]; } }
  HQ.back.getContext('2d').putImageData(HQI, 0, 0); HQ.front.getContext('2d').putImageData(HQF, 0, 0);
  return HQ;
}
function anhCam() { // ánh cam hắt lên mép người, một hàng sát nét viền; chừa mặt và số 7
  const [x0, y0, x1, y1] = BX, [hx, hy] = J2.head, [sx, sy] = J2.seven, E = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * BW + x; if (!GID[i] || GID[i] === 5 || Math.hypot(x - sx, y - sy) < 9) continue; if (!GID[i - 1] || !GID[i + 1] || !GID[i - BW] || !GID[i + BW]) E.push(i); }
  for (const i of E) { const v = BUF[i], m = (c, t) => c + (t - c) * .13 | 0; BUF[i] = rgba(m(v & 255, 255), m(v >>> 8 & 255, 140), m(v >>> 16 & 255, 40), 255); }
  if (E.length) sctx.putImageData(BIM, 0, 0);
}
