/* DOLL: vẽ võ sinh bằng mảnh cắt thẳng từ ảnh mẫu, 1 điểm ảnh mẫu = 1 điểm ảnh trong sân (người cao khoảng 120 px).
 * Dáng đứng đặt mọi mảnh về chỗ cũ, không xoay, nên trùng ảnh mẫu từng điểm ảnh. Dáng khác xoay từng mảnh quanh khớp.
 * DOLL.make({ img, forms: { 1: { tab, J, FX, FY, torso, rel, cape, leaf, dark } }, sprk, airDrop }):
 *   tab: tên mảnh -> [x, y, rộng, cao trong tờ mảnh, chỗ trong ảnh mẫu x, y]; đuôi E là lớp viền, vẽ trước lớp ruột; đuôi m là bộ tay chân cho lúc cử động.
 *   J: khớp trong ảnh mẫu. FX, FY: điểm chạm đất. torso: độ nghiêng thân ứng với ảnh mẫu. rel: góc tay trong dáng tính theo thân: 1 cộng thêm torso khi vẽ, -1 trừ đi torso, bỏ trống thì góc tuyệt đối.
 *   axeB: vũ khí 'axe' nằm ở tay sau (tay trước vẫn cầm được 'cube', ví dụ cây cung). freeB: khuỷu tay sau được gập ngược (tay giơ ngang người ra sau). wrap: cộng thêm vào góc mẫu cho liền mạch. drape: khăn vắt ở khuỷu tay trước, luôn rủ xuống. train: vạt dài sau lưng, gốc ở hông.
 *   grow: { fB, fF }: cẳng tay trong ảnh mẫu vẽ co ngắn (chĩa về phía người xem) thì ghi chiều dài thật, tay càng rời dáng mẫu càng dài ra. opt.swap: { tên mảnh: tên mảnh khác } đổi nắm đấm thành bàn tay xoè... cubeFree: đồ cầm xoay hẳn theo cẳng tay.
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
    c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.buffer), w, h), 0, 0); return c;
  }
  function make(cfg) {
    const [W, H, SX, SY] = cfg.size || [340, 340, 170, 300], K0 = cfg.sprk, img = cfg.img, F = cfg.forms;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, spr = mk(), lay = mk(), sc = spr.getContext('2d', { willReadFrequently: true }), lc = lay.getContext('2d', { willReadFrequently: true });
    for (const k in F) {
      const f = F[k], J = f.J, A = (a, b) => Math.atan2(J[b][0] - J[a][0], J[b][1] - J[a][1]) / R, L = (a, b) => Math.hypot(J[b][0] - J[a][0], J[b][1] - J[a][1]); f.big = {};
      const S = { tL: ['hipB', 'kneeB'], kL: ['kneeB', 'ankB'], tR: ['hipF', 'kneeF'], kR: ['kneeF', 'ankF'], aB: ['shB', 'elB'], fB: ['elB', 'wrB'], aF: ['shF', 'elF'], fF: ['elF', 'wrF'] }; f.ref = {}; f.len = {};
      for (const n in S) { f.ref[n] = A(...S[n]) + ((f.wrap || {})[n] || 0); f.len[n] = L(...S[n]); }
      f.footB = f.FY - J.ankB[1] + J.hipB[1] - J.pel[1]; f.footF = f.FY - J.ankF[1] + J.hipF[1] - J.pel[1]; f.air = f.FY - J.pel[1]; f.base = { torso: f.torso, head: 0 }; for (const n in S) f.base[n] = Math.round((f.ref[n] - (/^[af]/.test(n) ? (f.rel || 0) * f.torso : 0)) * 10) / 10;
     if (f.axA != null) f.base.axA = Math.round((f.axA - (f.rel || 0) * f.torso) * 10) / 10;
    }
    img.addEventListener('load', () => { for (const k in F) for (const n in F[k].tab) F[k].big[n] = enlarge(img, F[k].tab[n]); });
    // dán mảnh n sao cho khớp j nằm ở (x, y); da: xoay thêm bao nhiêu độ so với ảnh mẫu (dương: chi đưa ra trước)
    function piece(c, f, n, j, x, y, da = 0) {
      const q = f.tab[n]; if (!q || !img.naturalWidth) return; const [px, py] = f.J[j]; da = Math.abs(da) < 1.2 ? 0 : Math.round(da / 2) * 2;
      if (!da) { c.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x - px) + q[4], Math.round(y - py) + q[5], q[2], q[3]); return; }
      const b = f.big[n] || (f.big[n] = enlarge(img, q)); c.save(); c.translate(x + .5, y + .5); c.rotate(-da * R); c.drawImage(b, q[4] - 1 - px - .5, q[5] - 1 - py - .5, q[2] + 2, q[3] + 2); c.restore();
    }
    function skel(p, form) { // mọi khớp, gốc ở điểm chạm đất, đơn vị điểm ảnh trong sân
      const f = F[form], J = f.J, n = f.len, t = (f.rel || 0) * p.torso, dT = p.torso - f.torso, turned = !!f.out && p.kL > p.tL + 3, kL = turned ? Math.min(p.tL + 80, p.kL) : Math.min(p.tL + 3, p.kL), kR = Math.min(p.tR + 3, p.kR), aB = p.aB + t, aF = p.aF + t, grow = (k, a) => { if (!f.grow || !f.grow[k]) return n[k]; let d = Math.abs(a - f.ref[k]) % 360; d = Math.min(1, Math.min(d, 360 - d) / 40); return n[k] + (f.grow[k] - n[k]) * d * d * (3 - 2 * d); }, fB = (f.freeB ? p.fB : Math.max(p.aB, p.fB)) + t, fF = Math.max(p.aF, p.fF) + t; // khuỷu chỉ gập ra trước, gối chỉ gập ra sau
      const dB = Math.cos(p.tL * R) * n.tL + Math.cos(kL * R) * n.kL + f.footB, dF = Math.cos(p.tR * R) * n.tR + Math.cos(kR * R) * n.kR + f.footF, drop = p.air ? f.air + 2 : Math.max(dB, dF);
      const pel = [p.x * K0, p.y * K0 - drop], at = (k, a = dT) => plus(pel, rotBy(J[k][0] - J.pel[0], J[k][1] - J.pel[1], a)), o = { pel, turned, kL, kR, aB, aF, fB, fF, dT, dB, dF, drop };
      o.hipB = at('hipB', 0); o.hipF = at('hipF', 0); o.shB = at('shB'); o.shF = at('shF'); o.neck = at('neck'); o.kneeB = plus(o.hipB, dir(p.tL, n.tL)); o.ankB = plus(o.kneeB, dir(kL, n.kL)); o.kneeF = plus(o.hipF, dir(p.tR, n.tR)); o.ankF = plus(o.kneeF, dir(kR, n.kR));
      o.elB = plus(o.shB, dir(aB, n.aB)); o.wrB = plus(o.elB, dir(fB, grow('fB', fB))); o.elF = plus(o.shF, dir(aF, n.aF)); o.wrF = plus(o.elF, dir(fF, grow('fF', fF)));
      const turn = q => plus(pel, rotBy(q[0] - pel[0], q[1] - pel[1], p.rot || 0)); o.hand = turn(plus(o.wrF, dir(fF, 5))); o.hand2 = turn(plus(o.wrB, dir(fB, 5))); return o;
    }
    // kẻ viền 1 điểm ảnh cho chỗ ruột sáng kề nền trống; viền rơi lên thân người thì chỉ là nếp bóng
    function edge(cx, cy) {
      const x0 = clamp(Math.round(cx) - 100, 0, W - 1), y0 = clamp(Math.round(cy) - 105, 0, H - 1), w = Math.min(200, W - x0), h = Math.min(190, H - y0), im = lc.getImageData(x0, y0, w, h), d = im.data, A = [];
      const lit = i => d[i + 3] > 127 && d[i] * 3 + d[i + 1] * 6 + d[i + 2] > 520;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (d[i + 3] <= 127 && (lit(i - 4) || lit(i + 4) || lit(i - w * 4) || lit(i + w * 4))) A.push(i); }
      const u = sc.getImageData(x0, y0, w, h).data; for (const i of A) { const on = u[i + 3] > 127 && u[i] + u[i + 1] + u[i + 2] > 130; for (let k = 0; k < 3; k++) d[i + k] = on ? u[i + k] * .5 : INK[k]; d[i + 3] = 255; } lc.putImageData(im, x0, y0);
    }
    /* opt: still (dáng đứng, đúng ảnh mẫu), bob, nod (nhịp thở 0/1 điểm ảnh), cape (độ xoay thêm của áo choàng), hide: { tên mảnh: 1 }, head: 'B' nhắm mắt | 'S' há miệng, tint */
    function body(p, form, opt = {}) {
      const f = F[form], ref = f.ref; sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, W, H); sc.imageSmoothingEnabled = lc.imageSmoothingEnabled = false;
      const still = !!opt.still, bob = still ? opt.bob || 0 : 0, hide = opt.hide || {}, swap = opt.swap || {}, K = skel(p, form), at = q => [SX + q[0], SY + q[1]], up = q => [SX + q[0], SY + q[1] + bob], hip = at(K.pel), pc = (c, n, j, q, da) => hide[n] || piece(c, f, swap[n] || n, j, q[0], q[1], da);
      const turn = c => { if (p.rot) { c.translate(...hip); c.rotate(p.rot * R); c.translate(-hip[0], -hip[1]); } }, bx = clamp(Math.round(hip[0]) - 110, 0, W - 1), by = clamp(Math.round(hip[1]) - 115, 0, H - 1), bw = Math.min(220, W - bx), bh = Math.min(210, H - by);
      const layer = (fn, rim) => { if (!rim) { sc.save(); turn(sc); fn(sc); sc.restore(); return; } // không cần kẻ viền thì vẽ thẳng
        lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(bx, by, bw, bh); lc.save(); turn(lc); fn(lc); lc.restore(); edge(...hip); sc.drawImage(lay, bx, by, bw, bh, bx, by, bw, bh); };
      const air = Math.max(0, -p.y * K0 - 2) / 8 + (p.air ? 1 : 0);
      // chi đang cử động thì vẽ bằng bộ mảnh đuôi m (hai khúc chung hình tròn ở khớp, không hở, không lòi góc); sát dáng mẫu thì dùng mảnh cắt từ ảnh
      const leg = s => { const B = s === 'B', T = B ? p.tL : p.tR, k_ = B ? K.kL : K.kR, dT = T - ref[B ? 'tL' : 'tR'], dK = k_ - ref[B ? 'kL' : 'kR'], h = at(K['hip' + s]), k = at(K['knee' + s]), a = at(K['ank' + s]), mv = !still, free = p.rot ? 1 : clamp((K.drop - (B ? K.dB : K.dF)) / 7 + air, 0, 1); // chân nhấc khỏi đất thì bàn chân theo ống chân, chân trụ thì bàn chân nằm bằng
        layer(c => {
          if (mv) { pc(c, 'thigh' + s + 'm', 'hip' + s, h, dT); pc(c, 'shin' + s + 'm', 'knee' + s, k, dK); const fr = f.out && B && !K.turned; pc(c, fr ? 'footBrm' : 'foot' + s + 'm', 'ank' + s, a, fr ? clamp((k_ - ref.kR + 14) * free * .85, -70, 60) : clamp(dK * free * .85, -60, 80)); return; }
          pc(c, 'foot' + s, 'ank' + s, a, 0); for (const e of ['E', '']) { pc(c, 'thigh' + s + e, 'hip' + s, h, dT); pc(c, 'shin' + s + e, 'knee' + s, k, dK); } }, mv); };
      const arm = s => { const B = s === 'B', dA = K['a' + s] - ref['a' + s], fo = K['f' + s], dF = fo - ref['f' + s], sh = up(K['sh' + s]), el = up(K['el' + s]), wr = up(K['wr' + s]), mv = !still, home = still || Math.abs(dF) < 20 && Math.abs(dA) < 26;
        layer(c => {
          if (mv) { pc(c, 'up' + s + 'm', 'sh' + s, sh, dA); pc(c, 'fore' + s + 'm', 'el' + s, el, dF); }
          else for (const e of ['E', '']) { pc(c, 'up' + s + e, 'sh' + s, sh, dA); pc(c, 'fore' + s + e, 'el' + s, el, dF); }
          if (B && f.axeB) return;
          if (B) { if (home) pc(c, 'handB', 'wrB', wr, dF); else pc(c, 'fistB', 'wrF', wr, fo - ref.fF); return; } // tay sau: lúc chống hông thì như ảnh mẫu, vung ra thì nắm đấm
          if (f.tab.cube) { const pk = f.axeB ? 'palm2' : 'palm', q = plus(wr, rotBy(f.J[pk][0] - f.J.wrF[0], f.J[pk][1] - f.J.wrF[1], -dF)); pc(c, 'cube', pk, [q[0], q[1] + (Math.abs(dF) > 14 ? 2 : 0)], f.cubeFree ? dF : clamp(dF, -75, 0)); } // đồ cầm luôn nằm trên nắm tay, chỉ ngả ra trước khi tay buông xuống
          if (!f.tab.axe || f.axeB) pc(c, 'hand', 'wrF', wr, dF); if (f.tab.drape) pc(c, 'drape', 'elF', el, clamp(-(p.rot || 0) * .8 + (opt.cape || 0) * .4, -90, 90)); }, mv);
        if (f.tab.axe && B === !!f.axeB) { // vũ khí cán dài: xoay quanh chỗ nắm theo p.axA, các ngón tay quay theo cán và đè lên cán
          const g0 = [f.J.palm[0] - f.J['wr' + s][0], f.J.palm[1] - f.J['wr' + s][1]], q = plus(wr, rotBy(...g0, -dF)), bare = hide.axe, da = still ? 0 : bare ? dF : p.axA + (f.rel || 0) * p.torso - f.axA; K.grip = q;
          if (!bare) { sc.save(); if (!p.air && !p.rot) { sc.beginPath(); sc.rect(0, 0, W, SY + 5); sc.clip(); } /* bổ xuống thì lưỡi cắm vào đất */ layer(c => { pc(c, 'axe', 'palm', q, da); if (opt.hot && !still) pc(c, 'rune', 'palm', q, da); }, false); sc.restore(); }
          layer(c => pc(c, B ? 'handB' : 'hand', 'palm', q, B ? clamp(da, dF - 60, dF + 60) : da), false);
        } };
      const front = p.aB > 0 || p.aB > -20 && p.fB > 60; // tay sau gập ra trước ngực thì vẽ đè lên thân để luôn thấy đủ hai tay
      if (f.tab.train) layer(c => pc(c, 'train', 'pel', hip, clamp((opt.cape || 0) * .5, -26, 26)), !still);
      { const q = up(K.shB); if (f.tab.cape) layer(c => pc(c, 'cape', 'shB', q, -K.dT + (still ? 0 : opt.cape || 0)), !still); }
      if (!front) arm('B'); leg('B'); layer(c => pc(c, still ? 'pelvis' : 'pelvism', 'pel', hip, 0), false); leg('F');
      { const q = up(K.pel); layer(c => pc(c, 'torso', 'pel', q, -K.dT), !still); if (f.tab.leaf) layer(c => pc(c, 'leaf', 'pel', hip, -K.dT * .4), !still); }
      if (front) arm('B'); // tay xa giơ cao thì khuất sau đầu
      { const q = at(K.neck), n = 'head' + (f.tab['head' + opt.head] ? opt.head : ''); layer(c => pc(c, n, 'neck', [q[0], q[1] + (still ? opt.nod || 0 : 0)], -(K.dT * .5 + p.head)), false); }
      arm('F');
      if (opt.tint) { sc.globalCompositeOperation = 'source-atop'; sc.fillStyle = opt.tint; sc.fillRect(0, 0, W, H); sc.globalCompositeOperation = 'source-over'; }
      return spr;
    }
    // đang đứng yên, mọi khớp đã sát dáng mẫu: được phép dán đúng ảnh mẫu
    const near = (p, form) => { const b = F[form].base; if (p.rot || p.air || Math.abs(p.y) > 3) return false; for (const [k, m] of [['torso', 6], ['head', 7], ['aF', 11], ['fF', 14], ['aB', 11], ['fB', 14], ['tL', 9], ['kL', 13], ['tR', 9], ['kR', 9], ['axA', 12]]) if (b[k] != null && Math.abs((p[k] || 0) - b[k]) > m) return false; return true; };
    // vẽ rời một mảnh (vũ khí ném ra), tâm đặt ở (0, 0) của c, trục cán theo p.axA = 90 độ khi da = 0
    const prop = (c, form, n, j, axA) => { const f = F[form]; c.save(); c.imageSmoothingEnabled = false; c.translate(-.5, -.5); piece(c, f, n, j, 0, 0, axA - f.axA); c.restore(); };
    return { body, skel, near, prop, base: form => F[form].base, W, H, SX, SY, F };
  }
  window.DOLL = { make, enlarge };
})();
