/* DOLL: vẽ võ sinh bằng mảnh cắt thẳng từ ảnh mẫu, 1 điểm ảnh mẫu = 1 điểm ảnh trong sân (người cao khoảng 120 px).
 * Dáng đứng đặt mọi mảnh về chỗ cũ, không xoay, nên trùng ảnh mẫu từng điểm ảnh. Dáng khác xoay từng mảnh quanh khớp.
 * DOLL.make({ img, forms: { 1: { tab, J, FX, FY, torso, rel, cape, leaf, dark } }, sprk, airDrop }):
 *   tab: tên mảnh -> [x, y, rộng, cao trong tờ mảnh, chỗ trong ảnh mẫu x, y]; đuôi E là lớp viền, vẽ trước lớp ruột; đuôi m là bộ tay chân cho lúc cử động.
 *   J: khớp trong ảnh mẫu. FX, FY: điểm chạm đất. torso: độ nghiêng thân ứng với ảnh mẫu. rel: góc tay trong dáng tính theo thân: 1 cộng thêm torso khi vẽ, -1 trừ đi torso, bỏ trống thì góc tuyệt đối.
 *   axeB: vũ khí 'axe' nằm ở tay sau (tay trước vẫn cầm được 'cube', ví dụ cây cung). freeB: khuỷu tay sau được gập ngược (tay giơ ngang người ra sau). wrap: cộng thêm vào góc mẫu cho liền mạch. drape: khăn vắt ở khuỷu tay trước, luôn rủ xuống. train: vạt dài sau lưng, gốc ở hông.
 *   grow: { fB, fF }: cẳng tay trong ảnh mẫu vẽ co ngắn (chĩa về phía người xem) thì ghi chiều dài thật, tay càng rời dáng mẫu càng dài ra. opt.swap: { tên mảnh: tên mảnh khác } đổi nắm đấm thành bàn tay xoè... cubeFree: đồ cầm xoay hẳn theo cẳng tay.
 *   mat: { dạng: toạ độ mắt, miệng } để vẽ ra các mặt trúng đòn, xem shared/khung-don.js.
 *   out: chân sau xoè ra sau (mũi giày quay về sau), gối được gập ra trước. axA: hướng của vũ khí 'axe' trong ảnh mẫu, dáng xoay nó bằng p.axA. size: [W, H, SX, SY] khung vẽ, vũ khí dài thì cần rộng hơn.
 * Trả về { body(p, form, opt), skel(p, form), base(form), W, H, SX, SY }. Dáng p dùng đơn vị khung cũ: x, y nhân sprk. */
(() => {
  const R = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l], plus = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const rotBy = (dx, dy, a) => { const c = Math.cos(a * R), s = Math.sin(a * R); return [dx * c - dy * s, dx * s + dy * c]; };
  const INK = [31, 19, 34], NEAR = 40;
  // phóng mảnh 8 lần kiểu Scale2x (giữ mép gọn) rồi mới xoay, nên xoay xong mép vẫn sạch
  function enlarge(img, q) {
    let w = q[2] + 2, h = q[3] + 2, c = document.createElement('canvas'); c.width = w; c.height = h; let x = c.getContext('2d'); x.drawImage(img, q[0], q[1], q[2], q[3], 1, 1, q[2], q[3]);
    let s = new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0));
    const like = (a, b) => a === b || (a >>> 24) === (b >>> 24) && (a >>> 24 === 0 || Math.abs((a & 255) - (b & 255)) + Math.abs((a >> 8 & 255) - (b >> 8 & 255)) + Math.abs((a >> 16 & 255) - (b >> 16 & 255)) < NEAR);
    for (let k = 0; k < 3; k++) {
      const o = new Uint32Array(w * h * 4), W2 = w * 2;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const e = s[j * w + i], b = j ? s[(j - 1) * w + i] : e, d = i ? s[j * w + i - 1] : e, f = i < w - 1 ? s[j * w + i + 1] : e, v = j < h - 1 ? s[(j + 1) * w + i] : e, p = (j * 2) * W2 + i * 2, go = !like(b, v) && !like(d, f);
        o[p] = go && like(d, b) ? d : e; o[p + 1] = go && like(b, f) ? f : e; o[p + W2] = go && like(d, v) ? d : e; o[p + W2 + 1] = go && like(v, f) ? f : e;
      }
      s = o; w *= 2; h *= 2;
    }
    c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.buffer), w, h), 0, 0); c.px = s; return c;
  }
  function make(cfg) {
    const [W, H, SX, SY] = cfg.size || [340, 340, 170, 300], K0 = cfg.sprk, img = cfg.img, F = cfg.forms;
    const sc = STYLE.soft(W, H), lc = STYLE.soft(W, H); // người và lớp nháp cho từng chi, ghép trong bộ nhớ
    for (const k in F) {
      const f = F[k], J = f.J, A = (a, b) => Math.atan2(J[b][0] - J[a][0], J[b][1] - J[a][1]) / R, L = (a, b) => Math.hypot(J[b][0] - J[a][0], J[b][1] - J[a][1]); f.big = {};
      const S = { tL: ['hipB', 'kneeB'], kL: ['kneeB', 'ankB'], tR: ['hipF', 'kneeF'], kR: ['kneeF', 'ankF'], aB: ['shB', 'elB'], fB: ['elB', 'wrB'], aF: ['shF', 'elF'], fF: ['elF', 'wrF'] }; f.ref = {}; f.len = {};
      for (const n in S) { f.ref[n] = A(...S[n]) + ((f.wrap || {})[n] || 0); f.len[n] = L(...S[n]); }
      f.footB = f.FY - J.ankB[1] + J.hipB[1] - J.pel[1]; f.footF = f.FY - J.ankF[1] + J.hipF[1] - J.pel[1]; f.air = f.FY - J.pel[1]; f.base = { torso: f.torso, head: 0 }; for (const n in S) f.base[n] = Math.round((f.ref[n] - (/^[af]/.test(n) ? (f.rel || 0) * f.torso : 0)) * 10) / 10;
     if (f.axA != null) f.base.axA = Math.round((f.axA - (f.rel || 0) * f.torso) * 10) / 10;
    }
    img.addEventListener('load', () => { if (cfg.them) cfg.them(F, img); if (window.KHUNGDON) for (const k in F) { const t = F[k].tab; if (!t.torsoN5 && t.torso && t.pelvism) for (let i = 1; i <= 5; i++) { t['pelvisN' + i] = KHUNGDON.thanNam(img, t.pelvism, Math.round(t.pelvism[2] * .38), i / 5, 0); t['torsoN' + i] = KHUNGDON.thanNam(img, t.torso, Math.round(t.torso[2] * .45), i / 5, 0); } } /* thân nhìn từ bên, lúc nằm ngửa */ if (cfg.mat && window.KHUNGDON) for (const k in F) if (cfg.mat[k]) Object.assign(F[k].tab, KHUNGDON.matVe(img, F[k].tab.head, cfg.mat[k])); for (const k in F) for (const n in F[k].tab) F[k].big[n] = enlarge(F[k].tab[n][6] || img, F[k].tab[n]); });
    // dán mảnh n sao cho khớp j nằm ở (x, y); da: xoay thêm bao nhiêu độ so với ảnh mẫu (dương: chi đưa ra trước)
    function piece(c, f, n, j, x, y, da = 0) {
      const q = f.tab[n]; if (!q || !img.naturalWidth) return; const [px, py] = f.J[j]; da = Math.abs(da) < 1.2 ? 0 : Math.round(da / 2) * 2;
      if (!da) { c.drawImage(q[6] || img, q[0], q[1], q[2], q[3], Math.round(x - px) + q[4], Math.round(y - py) + q[5], q[2], q[3]); return; }
      const b = f.big[n] || (f.big[n] = enlarge(q[6] || img, q)); c.save(); c.translate(x + .5, y + .5); c.rotate(-da * R); c.drawImage(b, q[4] - 1 - px - .5, q[5] - 1 - py - .5, q[2] + 2, q[3] + 2); c.restore();
    }
    function skel(p, form) { // mọi khớp, gốc ở điểm chạm đất, đơn vị điểm ảnh trong sân
      const f = F[form], J = f.J, n = f.len, t = (f.rel || 0) * p.torso, dT = p.torso - f.torso, turned = !!f.out && p.kL > p.tL + 3, kL = turned ? Math.min(p.tL + 80, p.kL) : Math.min(p.tL + 3, p.kL), kR = Math.min(p.tR + 3, p.kR), aB = p.aB + t, aF = p.aF + t, grow = (k, a) => { if (!f.grow || !f.grow[k]) return n[k]; let d = Math.abs(a - f.ref[k]) % 360; d = Math.min(1, Math.min(d, 360 - d) / 40); return n[k] + (f.grow[k] - n[k]) * d * d * (3 - 2 * d); }, fB = (f.freeB ? p.fB : Math.max(p.aB, p.fB)) + t, fF = Math.max(p.aF, p.fF) + t; // khuỷu chỉ gập ra trước, gối chỉ gập ra sau
      const dB = Math.cos(p.tL * R) * n.tL + Math.cos(kL * R) * n.kL + f.footB, dF = Math.cos(p.tR * R) * n.tR + Math.cos(kR * R) * n.kR + f.footF, drop = p.air ? f.air + 2 : Math.max(dB, dF);
      const pel = [p.x * K0, p.y * K0 - drop], at = (k, a = dT) => plus(pel, rotBy(J[k][0] - J.pel[0], J[k][1] - J.pel[1], a)), o = { pel, turned, kL, kR, aB, aF, fB, fF, dT, dB, dF, drop };
      { const w = 1 - .78 * (p.hn || 0); for (const k of ['hipB', 'hipF']) { const q = at(k, 0); o[k] = [pel[0] + (q[0] - pel[0]) * w, q[1]]; } } /* chạy: hai hông khép lại */ o.shB = at('shB'); o.shF = at('shF'); o.neck = at('neck'); o.kneeB = plus(o.hipB, dir(p.tL, n.tL)); o.ankB = plus(o.kneeB, dir(kL, n.kL)); o.kneeF = plus(o.hipF, dir(p.tR, n.tR)); o.ankF = plus(o.kneeF, dir(kR, n.kR));
      if (p.nam) { const lui = 5 * p.nam, q = rotBy(-lui, 0, -dT); o.neck = plus(o.neck, q); } if (p.nam) for (const [a, b] of [['shF', 'shB'], ['hipF', 'hipB']]) { const A = o[a], B = o[b], L = (u, v) => [u[0] + (v[0] - u[0]) * p.nam, u[1] + (v[1] - u[1]) * p.nam]; o[a] = L(A, B); o[b] = L(B, [B[0] + (A[0] - B[0]) * (a === 'shF' ? .3 : .45), A[1]]); o.kneeB = plus(o.hipB, dir(p.tL, n.tL)); o.ankB = plus(o.kneeB, dir(kL, n.kL)); o.kneeF = plus(o.hipF, dir(p.tR, n.tR)); o.ankF = plus(o.kneeF, dir(kR, n.kR)); } // nằm ngửa: tay chân phía gần nằm mép dưới
      o.elB = plus(o.shB, dir(aB, n.aB)); o.wrB = plus(o.elB, dir(fB, grow('fB', fB))); o.elF = plus(o.shF, dir(aF, n.aF)); o.wrF = plus(o.elF, dir(fF, grow('fF', fF)));
      const turn = q => plus(pel, rotBy(q[0] - pel[0], q[1] - pel[1], p.rot || 0)); o.hand = turn(plus(o.wrF, dir(fF, 5))); o.hand2 = turn(plus(o.wrB, dir(fB, 5))); return o;
    }
    /* opt: still (dáng đứng, đúng ảnh mẫu), bob, nod (nhịp thở 0/1 điểm ảnh), cape (độ xoay thêm của áo choàng), hide: { tên mảnh: 1 }, head: 'B' nhắm mắt | 'S' há miệng, tint */
    function body(p, form, opt = {}) {
      const f = F[form], ref = f.ref; sc.clear();
      const still = !!opt.still, bob = still ? opt.bob || 0 : 0, hide = opt.hide || {}, swap = opt.swap || {}, K = skel(p, form), at = q => [SX + q[0], SY + q[1]], up = q => [SX + q[0], SY + q[1] + bob], hip = at(K.pel), pc = (c, n, j, q, da) => hide[n] || piece(c, f, swap[n] || n, j, q[0], q[1], da);
      const turn = c => { if (p.rot) { c.translate(...hip); c.rotate(p.rot * R); c.translate(-hip[0], -hip[1]); } }, ex = clamp(Math.round(hip[0]) - 100, 0, W - 1), ey = clamp(Math.round(hip[1]) - 105, 0, H - 1);
      const xa = 1 - .2 * (p.hn || 0); /* chạy: chân phía trong tối hơn cho hai chân tách nhau */ const layer = (fn, rim, dark = 1) => { if (!rim) { sc.save(); turn(sc); fn(sc); sc.restore(); return; } // không cần kẻ viền thì vẽ thẳng
        lc.clear(); lc.save(); turn(lc); fn(lc); lc.restore(); lc.edge(sc, ex, ey, Math.min(200, W - ex), Math.min(190, H - ey), 520, 130, .5, INK); if (dark < 1) lc.shade(dark); sc.over(lc); };
      const air = Math.max(0, -p.y * K0 - 2) / 8 + (p.air ? 1 : 0);
      // chi đang cử động thì vẽ bằng bộ mảnh đuôi m (hai khúc chung hình tròn ở khớp, không hở, không lòi góc); sát dáng mẫu thì dùng mảnh cắt từ ảnh
      const run = CHAN.on(p) && CHAN.ref(img.src.length + '|' + img.src.slice(-60) + form, () => img.naturalWidth && f.tab.thighFm && { leg: ['shinFm', 'thighFm'].map(n => { const q = f.tab[n]; return [img, q[0], q[1], q[2], q[3], q[4], q[5]]; }), foot: [[img, ...(f.tab.footF || f.tab.footFm)]], hip: f.J.hipF, knee: f.J.kneeF, ank: f.J.ankF });
      const leg = s => { if (run) { const b = s === 'B', q = b ? 'L' : 'R', h = at(K['hip' + s]); sc.dan(CHAN.ve(run, h, p['t' + q], p['k' + q], f.len['t' + q], f.len['k' + q], CHAN.rot(p, q), b ? xa : 1)); return; } const B = s === 'B', T = B ? p.tL : p.tR, k_ = B ? K.kL : K.kR, dT = T - ref[B ? 'tL' : 'tR'], dK = k_ - ref[B ? 'kL' : 'kR'], h = at(K['hip' + s]), k = at(K['knee' + s]), a = at(K['ank' + s]), mv = !still, free = p.rot ? 1 : clamp((K.drop - (B ? K.dB : K.dF)) / 7 + air, 0, 1); // chân nhấc khỏi đất thì bàn chân theo ống chân, chân trụ thì bàn chân nằm bằng
        layer(c => {
          if (mv) { pc(c, 'thigh' + s + 'm', 'hip' + s, h, dT); pc(c, 'shin' + s + 'm', 'knee' + s, k, dK); const fr = f.out && B && !K.turned; pc(c, fr ? 'footBrm' : 'foot' + s + 'm', 'ank' + s, a, fr ? clamp((k_ - ref.kR + 14) * free * .85, -70, 60) : clamp(dK * free * .85, -60, 80) + (B ? 0 : p.gF || 0)); return; }
          pc(c, 'foot' + s, 'ank' + s, a, 0); for (const e of ['E', '']) { pc(c, 'thigh' + s + e, 'hip' + s, h, dT); pc(c, 'shin' + s + e, 'knee' + s, k, dK); } }, mv, B ? xa : 1); };
      const arm = s => { const B = s === 'B', dA = K['a' + s] - ref['a' + s], fo = K['f' + s], dF = fo - ref['f' + s], sh = up(K['sh' + s]), el = up(K['el' + s]), wr = up(K['wr' + s]), mv = !still, gay = !B && p.nam ? 1 - .32 * p.nam : 1, home = still || Math.abs(dF) < 20 && Math.abs(dA) < 26;
        layer(c => {
          if (mv) { const khuc = (n, j, q, da, huong) => { if (gay < 1) { c.save(); c.translate(q[0], q[1]); c.rotate(-huong * R); c.scale(gay, 1); c.rotate(huong * R); c.translate(-q[0], -q[1]); } pc(c, n, j, q, da); if (gay < 1) c.restore(); }; khuc('up' + s + 'm', 'sh' + s, sh, dA, K['a' + s]); khuc('fore' + s + 'm', 'el' + s, el, dF, fo); } // nằm: tay áo xẹp xuống sàn
          else for (const e of ['E', '']) { pc(c, 'up' + s + e, 'sh' + s, sh, dA); pc(c, 'fore' + s + e, 'el' + s, el, dF); }
          if (B && f.axeB) return;
          if (B) { if (p.xoeB && f.tab.voiB) pc(c, p.xoeB > 1 ? 'thaB' : 'voiB', 'wrF', wr, fo - ref.fF + (p.wB || 0)); else if (home) pc(c, 'handB', 'wrB', wr, dF); else pc(c, 'fistB', 'wrF', wr, fo - ref.fF); return; } // tay sau: lúc chống hông thì như ảnh mẫu, vung ra thì nắm đấm
          if (f.tab.cube) { const pk = f.axeB ? 'palm2' : 'palm', q = plus(wr, rotBy(f.J[pk][0] - f.J.wrF[0], f.J[pk][1] - f.J.wrF[1], -dF)); pc(c, 'cube', pk, [q[0], q[1] + (Math.abs(dF) > 14 ? 2 : 0)], f.cubeFree ? dF : clamp(dF, -75, 0)); } // đồ cầm luôn nằm trên nắm tay, chỉ ngả ra trước khi tay buông xuống
          if (!f.tab.axe || f.axeB) { if (p.xoe && f.tab.voi) pc(c, p.xoe > 1 ? 'tha' : 'voi', 'wrF', wr, dF + (p.wF || 0)); else pc(c, 'hand', 'wrF', wr, dF); } if (f.tab.drape) pc(c, 'drape', 'elF', el, clamp(-(p.rot || 0) * .8 + (opt.cape || 0) * .4, -90, 90)); }, mv);
        if (f.tab.axe && B === !!f.axeB) { // vũ khí cán dài: xoay quanh chỗ nắm theo p.axA, các ngón tay quay theo cán và đè lên cán
          const g0 = [f.J.palm[0] - f.J['wr' + s][0], f.J.palm[1] - f.J['wr' + s][1]], q = plus(wr, rotBy(...g0, -dF)), bare = hide.axe, da = still ? 0 : bare ? dF : p.axA + (f.rel || 0) * p.torso - f.axA; K.grip = q;
          if (!bare) { sc.save(); if (!p.air && !p.rot) { sc.beginPath(); sc.rect(0, 0, W, SY + 5); sc.clip(); } /* bổ xuống thì lưỡi cắm vào đất */ layer(c => { pc(c, 'axe', 'palm', q, da); if (opt.hot && !still) pc(c, 'rune', 'palm', q, da); }, false); sc.restore(); }
          layer(c => pc(c, B ? 'handB' : 'hand', 'palm', q, B ? clamp(da, dF - 60, dF + 60) : da), false);
        } };
      const front = !(p.nam > .4) && (opt.truoc || p.aB > 0 || p.aB > -20 && p.fB > 60 || f.frontB && p.fB > 60); // frontB: ảnh mẫu vốn thu quyền trước ngực // tay sau gập ra trước ngực thì vẽ đè lên thân để luôn thấy đủ hai tay
      if (f.tab.train) layer(c => pc(c, 'train', 'pel', hip, clamp((opt.cape || 0) * .5, -26, 26)), !still);
      { const q = up(K.shB); if (f.tab.cape) layer(c => pc(c, 'cape', 'shB', q, -K.dT + (still ? 0 : opt.cape || 0)), !still); }
      if (!front && !(p.nam > .75 && f.tab.torsoN5 && !f.axeB)) arm('B'); leg('B'); if (!run) layer(c => { if (p.hn) { c.translate(hip[0], 0); c.rotate(0); (c.scale || (() => { }))(1 - .3 * p.hn, 1); c.translate(-hip[0], 0); } pc(c, still ? 'pelvis' : p.nam > .1 && f.tab.pelvisN5 ? 'pelvisN' + Math.ceil(p.nam * 5 - .01) : 'pelvism', 'pel', hip, 0); }, false); leg('F');
      { const q = up(K.pel); layer(c => pc(c, p.nam > .1 && f.tab.torsoN5 ? 'torsoN' + Math.ceil(p.nam * 5 - .01) : 'torso', 'pel', q, -K.dT), !still); if (f.tab.leaf) layer(c => pc(c, 'leaf', 'pel', hip, -K.dT * .4), !still); }
      if (front) arm('B'); // tay xa giơ cao thì khuất sau đầu
      { const q = at(K.neck), n = p.nam > .6 && f.tab.headNam ? 'headNam' + (opt.head === 'Dau' || opt.head === 'Keu' ? 'Dau' : '') : 'head' + (f.tab['head' + opt.head] ? opt.head : ''); layer(c => pc(c, n, 'neck', [q[0], q[1] + (still ? opt.nod || 0 : 0)], -(K.dT * .5 + p.head)), false); }
      arm('F');
      return sc.flush(opt.tint);
    }
    // đang đứng yên, mọi khớp đã sát dáng mẫu: được phép dán đúng ảnh mẫu
    const near = (p, form) => { const b = F[form].base; if (p.bieu || p.rot || p.air || Math.abs(p.y) > 3) return false; for (const [k, m] of [['torso', 6], ['head', 7], ['aF', 11], ['fF', 14], ['aB', 11], ['fB', 14], ['tL', 9], ['kL', 13], ['tR', 9], ['kR', 9], ['axA', 12]]) if (b[k] != null && Math.abs((p[k] || 0) - b[k]) > m) return false; return true; };
    // vẽ rời một mảnh (vũ khí ném ra), tâm đặt ở (0, 0) của c, trục cán theo p.axA = 90 độ khi da = 0
    const prop = (c, form, n, j, axA) => { const f = F[form]; c.save(); c.imageSmoothingEnabled = false; c.translate(-.5, -.5); piece(c, f, n, j, 0, 0, axA - f.axA); c.restore(); };
    const manh = (c, form, n, da) => { const f = F[form], q = f.tab[n], b = f.big[n] || (f.big[n] = enlarge(q[6] || img, q)); c.save(); c.rotate(-Math.round(da / 6) * 6 * R); c.imageSmoothingEnabled = false; c.drawImage(b, -(q[2] + 2) / 2, -(q[3] + 2) / 2, q[2] + 2, q[3] + 2); c.restore(); }; // một mảnh rời, tâm ở (0, 0)
    return { body, skel, near, prop, manh, base: form => F[form].base, W, H, SX, SY, F };
  }
  window.DOLL = { make, enlarge };
})();

/* CHAN: chân lúc chạy. Cả ống chân (đùi, gối, ống chân, bàn chân) là MỘT hình cắt từ chân trước của ảnh mẫu, uốn mềm quanh gối, không ghép hai khúc cứng nên gối không phồng cục, không hở, bề ngang giữ nguyên. Hai chân dùng chung một hình nên cùng dáng.
 * ref(khoá, () => { leg: [mảnh...], foot: [mảnh...], hip, knee, ank }): mảnh là [ảnh, sx, sy, w, h, dx, dy] hoặc [{ d, w, h }, dx, dy] (mảng điểm ảnh), chân đang ở dáng ảnh mẫu.
 * ve(ref, hông, góc đùi, góc ống chân, dài đùi, dài ống, góc bàn chân (dương: chúc mũi), độ sáng) -> { d, w, h, x, y } các điểm ảnh, góc trên trái ở (x, y). */
window.CHAN = (() => {
  const R = Math.PI / 180, REF = new Map(), N = 150, BUF = new Uint32Array(N * N), OUT = new Uint32Array(N * N), M = 30, cv = document.createElement('canvas'), cx = cv.getContext('2d'); cv.width = cv.height = N; const INK = 0xff22131f;
  function ghep(L) { // ghép các mảnh vào một tờ rồi phóng 8 lần giữ nét
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const Q = L.map(q => q[0].d ? { x: q[1], y: q[2], w: q[0].w, h: q[0].h, p: q[0], f: q[3] } : { x: q[5], y: q[6], w: q[3], h: q[4], q }); for (const z of Q) { x0 = Math.min(x0, z.x); y0 = Math.min(y0, z.y); x1 = Math.max(x1, z.x + z.w); y1 = Math.max(y1, z.y + z.h); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); const c = document.createElement('canvas'); c.width = Math.ceil(x1 - x0) + 1; c.height = Math.ceil(y1 - y0) + 1; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (const z of Q) { if (!z.p) { g.drawImage(z.q[0], z.q[1], z.q[2], z.w, z.h, Math.round(z.x - x0), Math.round(z.y - y0), z.w, z.h); continue; }
      const t = document.createElement('canvas'); t.width = z.w; t.height = z.h; t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(z.p.d.slice().buffer), z.w, z.h), 0, 0); g.save(); g.translate(Math.round(z.x - x0) + (z.f ? z.w : 0), Math.round(z.y - y0)); if (z.f) g.scale(-1, 1); g.drawImage(t, 0, 0); g.restore(); }
    const b = DOLL.enlarge(c, [0, 0, c.width, c.height]); return { px: b.px, W: b.width, H: b.height, x0, y0 };
  }
  const lay = (T, x, y) => { const a = (x - T.x0 + 1) * 8 | 0, b = (y - T.y0 + 1) * 8 | 0; return a < 0 || b < 0 || a >= T.W || b >= T.H ? 0 : T.px[b * T.W + a]; };
  function ref(key, make) {
    let r = REF.get(key); if (r) return r; const z = make(); if (!z) return null; const d = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [x / l, y / l, l]; };
    const a = d(z.hip, z.knee), b = d(z.knee, z.ank); r = { leg: ghep(z.leg), foot: z.foot && ghep(z.foot), hip: z.hip, knee: z.knee, ank: z.ank, e1: a, e2: b, n1: [a[1], -a[0]], n2: [b[1], -b[0]] };
    r.back = r.front = 0; for (const f of [.6, .7]) for (let q = 0; q < 24; q += .25) for (const s of [-1, 1]) if (lay(r.leg, r.hip[0] + a[0] * a[2] * f + r.n1[0] * q * s, r.hip[1] + a[1] * a[2] * f + r.n1[1] * q * s) >>> 25) { if (s < 0) r.back = Math.max(r.back, q); else r.front = Math.max(r.front, q); } // bề ngang giữa đùi: phần trên không được rộng hơn, để mông không lòi ra sau
    REF.set(key, r); return r;
  }
  function ve(r, hip, t, k, l1, l2, rot, sang = 1) {
    k = Math.min(k, t + 2); const e1 = [Math.sin(t * R), Math.cos(t * R)], e2 = [Math.sin(k * R), Math.cos(k * R)], n1 = [e1[1], -e1[0]], n2 = [e2[1], -e2[0]], K = [hip[0] + e1[0] * l1, hip[1] + e1[1] * l1], A = [K[0] + e2[0] * l2, K[1] + e2[1] * l2], m = [e1[0] + e2[0], e1[1] + e2[1]];
    const X = Math.floor(Math.min(hip[0], K[0], A[0])) - M, Y = Math.floor(Math.min(hip[1], K[1], A[1])) - M, w = Math.min(N, Math.ceil(Math.max(hip[0], K[0], A[0])) + M - X), h = Math.min(N, Math.ceil(Math.max(hip[1], K[1], A[1])) + M - Y), s1 = r.e1[2] / l1, s2 = r.e2[2] / l2, c = Math.cos(rot * R), s = Math.sin(rot * R); BUF.fill(0, 0, w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = X + i + .5, y = Y + j + .5, kx = x - K[0], ky = y - K[1]; let v = 0, sx, sy;
      const u1 = (x - hip[0]) * e1[0] + (y - hip[1]) * e1[1], u2 = kx * e2[0] + ky * e2[1];
      if (kx * m[0] + ky * m[1] < 0) { if (u1 > -9) { const q = (x - hip[0]) * n1[0] + (y - hip[1]) * n1[1]; if (Math.abs(q) < 24 && (u1 > l1 * .6 || q > -r.back - .6 && q < r.front + 2.5) && (u1 > 0 || Math.hypot(u1, q) < Math.max(r.back, r.front) + 1)) { if (u1 <= l1) { sx = r.hip[0] + r.e1[0] * u1 * s1 + r.n1[0] * q; sy = r.hip[1] + r.e1[1] * u1 * s1 + r.n1[1] * q; } else { const a = u1 - l1, b = Math.max(0, -u2), f = a / (a + b || 1), d = Math.hypot(kx, ky), nx = r.n1[0] * (1 - f) + r.n2[0] * f, ny = r.n1[1] * (1 - f) + r.n2[1] * f, g = d / Math.hypot(nx, ny); sx = r.knee[0] + nx * g; sy = r.knee[1] + ny * g; } v = lay(r.leg, sx, sy); } } }
      else if (u2 < l2 + 7) { const q = kx * n2[0] + ky * n2[1]; if (Math.abs(q) < 24) { if (u2 >= 0) { const u = u2 > l2 ? r.e2[2] + u2 - l2 : u2 * s2; sx = r.knee[0] + r.e2[0] * u + r.n2[0] * q; sy = r.knee[1] + r.e2[1] * u + r.n2[1] * q; } else { const b = -u2, a = Math.max(0, u1 - l1), f = a / (a + b || 1), d = Math.hypot(kx, ky), nx = r.n1[0] * (1 - f) + r.n2[0] * f, ny = r.n1[1] * (1 - f) + r.n2[1] * f, g = d / Math.hypot(nx, ny); sx = r.knee[0] + nx * g; sy = r.knee[1] + ny * g; } v = lay(r.leg, sx, sy); } }
      if (!(v >>> 25) && r.foot) { const fx = x - A[0], fy = y - A[1]; v = lay(r.foot, r.ank[0] + fx * c + fy * s, r.ank[1] - fx * s + fy * c); }
      if (v >>> 25) BUF[j * w + i] = v;
    }
    const to = v => (0xff000000 | ((v >>> 16 & 255) * sang) << 16 | ((v >>> 8 & 255) * sang) << 8 | (v & 255) * sang) >>> 0, lit = v => v && (v & 255) * 3 + (v >>> 8 & 255) * 6 + (v >>> 16 & 255) > 620;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, v = BUF[o]; OUT[o] = v ? to(v) : (i && lit(BUF[o - 1]) || i < w - 1 && lit(BUF[o + 1]) || j && lit(BUF[o - w]) || j < h - 1 && lit(BUF[o + w])) ? INK : 0; } // mép vải sáng chưa có viền thì kẻ viền
    return { d: OUT, w, h, x: X, y: Y };
  }
  function dan(g, z) { cx.clearRect(0, 0, N, N); const im = cx.createImageData(z.w, z.h); new Uint32Array(im.data.buffer).set(z.d.subarray(0, z.w * z.h)); cx.putImageData(im, 0, 0); g.drawImage(cv, 0, 0, z.w, z.h, z.x, z.y, z.w, z.h); } // dán lên một canvas thường
  const nghi = (p, s) => p['r' + s] ?? (p.air ? Math.max(0, Math.min(45, -p['k' + s] * .6)) : 0); // góc bàn chân: lúc chạy do motion.js tính
  return { REF, ref, ve, dan, rot: nghi, on: p => p.chan > 0 && (p.hn || 0) > .5 && !p.rot };
})();
