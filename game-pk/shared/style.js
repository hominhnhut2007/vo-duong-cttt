/* Phong cách chung cho cả bốn nhân vật: BvN pixel.
 * Ba thứ dùng chung, nhân vật nào cũng gọi vào đây, không tự vẽ riêng:
 *   1. STYLE.blit / STYLE.draw  : lớp "chốt pixel" cho sprite nhân vật (cạnh sắc, bảng màu rời, viền tối 1 px, sáng mép trên).
 *   2. STYLE.stage              : sân đấu chung (cùng đường chân trời, cùng mặt đất), mỗi nhân vật chỉ đổi bảng màu (THEMES).
 *   3. shared/style.css         : khung trang và nút bấm chung, mỗi nhân vật chỉ đổi màu nhấn --ac.
 * Muốn đổi nét chung (độ dày viền, độ rời của màu, hướng sáng) thì sửa ở đây, cả bốn nhân vật đổi theo. */
(function () {
  const W = 800, H = 450, GY = 412;
  const OUT = [26, 16, 36];   // màu viền chung #1a1024
  const STEP = 24;            // mỗi kênh màu chỉ còn khoảng 11 mức: đủ rời để ra cảm giác pixel, đủ mịn để giữ da mặt
  const RIM_UP = 1.16, RIM_DN = .8; // sáng mép trên, tối mép dưới (ánh sáng từ trên xuống, không lật theo hướng mặt)
  const LUT = new Uint8Array(256); for (let i = 0; i < 256; i++) LUT[i] = Math.min(255, Math.round(i / STEP) * STEP);

  let sc = null, sx = null, pc = null, px_ = null, A = new Uint8Array(W * H);
  const PK = 4, PW = W / PK, PH = Math.ceil(H / PK);
  function scratch() {
    if (!sc) {
      sc = document.createElement('canvas'); sc.width = W; sc.height = H; sx = sc.getContext('2d', { willReadFrequently: true });
      pc = document.createElement('canvas'); pc.width = PW; pc.height = PH; px_ = pc.getContext('2d', { willReadFrequently: true });
    }
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over';
    return sx;
  }

  /* tìm khung chữ nhật chứa sprite bằng một bản thu nhỏ 1/4, để khỏi đọc và quét cả 360.000 điểm ảnh cho một nhân vật */
  function bounds(src) {
    px_.clearRect(0, 0, PW, PH); px_.imageSmoothingEnabled = true; px_.imageSmoothingQuality = 'medium'; px_.drawImage(src, 0, 0, W / PK, H / PK);
    const u = new Uint32Array(px_.getImageData(0, 0, PW, PH).data.buffer);
    let x0 = PW, x1 = -1, y0 = PH, y1 = -1;
    for (let y = 0, i = 0; y < PH; y++) for (let x = 0; x < PW; x++, i++) if (u[i] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : [(x0 - 2) * PK, (y0 - 2) * PK, (x1 + 3) * PK, (y1 + 3) * PK];
  }

  /* chốt pixel trong vùng (X, Y, w, h): cạnh sắc, bảng màu rời, viền tối bao quanh, mép trên sáng, mép dưới tối */
  function finish(ctx, X, Y, w, h) {
    const im = ctx.getImageData(X, Y, w, h), d = im.data, u = new Uint32Array(d.buffer), n = w * h;
    for (let i = 0; i < n; i++) A[i] = (u[i] >>> 24) >= 110 ? 1 : 0;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const j = i * 4;
      if (A[i]) {
        const up = y > 0 ? !A[i - w] : Y > 0, dn = y < h - 1 ? !A[i + w] : Y + h < H;
        const f = up ? RIM_UP : dn ? RIM_DN : 1;
        d[j] = LUT[Math.min(255, d[j] * f | 0)]; d[j + 1] = LUT[Math.min(255, d[j + 1] * f | 0)]; d[j + 2] = LUT[Math.min(255, d[j + 2] * f | 0)]; d[j + 3] = 255;
      } else if ((x > 0 && A[i - 1]) || (x < w - 1 && A[i + 1]) || (y > 0 && A[i - w]) || (y < h - 1 && A[i + w])) {
        d[j] = OUT[0]; d[j + 1] = OUT[1]; d[j + 2] = OUT[2]; d[j + 3] = 255;
      } else d[j + 3] = 0;
    }
    ctx.putImageData(im, X, Y);
  }

  /* paint(q): vẽ sprite cỡ trong sân lên q. box: khung [x0, y0, x1, y1] trên sân.
     Nếu trình duyệt chặn đọc điểm ảnh (ảnh tainted) thì vẽ nguyên bản, tuyệt đối không để mất nhân vật. */
  function run(g, box, paint) {
    const X = Math.max(0, Math.floor(box[0])), Y = Math.max(0, Math.floor(box[1])), w = Math.min(W, Math.ceil(box[2])) - X, h = Math.min(H, Math.ceil(box[3])) - Y;
    if (w <= 0 || h <= 0) return;
    const q = scratch();
    q.save(); q.beginPath(); q.rect(X, Y, w, h); q.clip(); q.clearRect(X, Y, w, h); paint(q); q.restore();
    try { finish(q, X, Y, w, h); } catch (e) { if (!run.warned) { run.warned = 1; console.warn('STYLE: bỏ qua bước chốt pixel,', e.message); } }
    g.drawImage(sc, X, Y, w, h, X, Y, w, h);
  }

  /* đường vẽ nhanh cho máy yếu (STYLE.fast): cạnh sắc + viền tối làm hẳn trên card đồ hoạ, không đọc điểm ảnh về */
  let fc = null, fx_ = null, ec = null, ex = null;
  function quick(g, paint) {
    if (!fc) { fc = document.createElement('canvas'); ec = document.createElement('canvas'); fc.width = ec.width = W; fc.height = ec.height = H; fx_ = fc.getContext('2d'); ex = ec.getContext('2d'); }
    fx_.clearRect(0, 0, W, H); fx_.save(); paint(fx_); fx_.restore();
    ex.clearRect(0, 0, W, H); ex.drawImage(fc, 0, 0); ex.globalCompositeOperation = 'source-in'; ex.fillStyle = 'rgb(' + OUT + ')'; ex.fillRect(0, 0, W, H); ex.globalCompositeOperation = 'source-over';
    g.drawImage(ec, -1, 0); g.drawImage(ec, 1, 0); g.drawImage(ec, 0, -1); g.drawImage(ec, 0, 1); g.drawImage(fc, 0, 0);
  }

  /* cùng phép chốt pixel như finish() nhưng chạy bằng shader: getImageData bắt trình duyệt chờ card đồ hoạ, là chỗ gây lag chính.
     Trả về false nếu không có WebGL thì dùng đường cũ. */
  let gl = null, gc = null, tc = null, tx = null;
  function gpu(g, paint) {
    if (gl === null) {
      gc = document.createElement('canvas'); tc = document.createElement('canvas'); gc.width = tc.width = W; gc.height = tc.height = H; tx = tc.getContext('2d');
      gl = gc.getContext('webgl', { failIfMajorPerformanceCaveat: true, antialias: false, depth: false, stencil: false }) || false;
      if (gl) {
        const p = gl.createProgram(), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); };
        sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }');
        sh(gl.FRAGMENT_SHADER, `precision highp float; uniform sampler2D s; const vec2 S = vec2(${W}., ${H}.);
          float A(vec2 q) { if (q.x < 0. || q.y < 0. || q.x > S.x || q.y > S.y) return -1.; return step(109.5 / 255., texture2D(s, q / S).a); }
          void main() {
            vec2 q = vec2(gl_FragCoord.x, S.y - gl_FragCoord.y), X = vec2(1, 0), Y = vec2(0, 1);
            if (A(q) > .5) {
              float f = A(q - Y) == 0. ? ${RIM_UP} : A(q + Y) == 0. ? ${RIM_DN} : 1.;
              vec3 c = min(floor(texture2D(s, q / S).rgb * 255. * f), 255.);
              gl_FragColor = vec4(min(floor(c / ${STEP}. + .5) * ${STEP}., 255.) / 255., 1);
            } else if (A(q - X) > .5 || A(q + X) > .5 || A(q - Y) > .5 || A(q + Y) > .5) gl_FragColor = vec4(vec3(${OUT}) / 255., 1);
            else gl_FragColor = vec4(0);
          }`);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = false; return false; }
        gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const [k, v] of [['MIN_FILTER', 'NEAREST'], ['MAG_FILTER', 'NEAREST'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
      }
    }
    if (!gl || gl.isContextLost()) return false;
    tx.clearRect(0, 0, W, H); tx.save(); paint(tx); tx.restore();
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc); } catch (e) { gl = false; tc = document.createElement('canvas'); return false; } // ảnh tainted
    gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(gc, 0, 0); return true;
  }

  /* off: lớp vẽ nhân vật cỡ đầy đủ. Thu về cỡ trong sân (k) rồi chốt pixel, vẽ lên g tại (px, py) là chân nhân vật */
  function blit(g, off, px, py, k, dy = 0) { /* dy: nhấc cả hình lên sau khi thu nhỏ, để nhảy cao không bị mép lớp nháp cắt đầu */
    const paint = q => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = k < .5 ? 'high' : 'low'; /* từ nửa cỡ trở lên thì 'low' ra hình như nhau mà nhanh gấp đôi */ q.translate(px, py - dy); q.scale(k, k); q.translate(-px, -py); q.drawImage(off, 0, 0); };
    if (g.globalAlpha < .7) { g.save(); paint(g); g.restore(); return; } // bóng mờ khi ra đòn: không cần chốt pixel
    if (gpu(g, paint)) return;
    if (window.STYLE.fast) return quick(g, q => { q.imageSmoothingEnabled = false; q.translate(px, py - dy); q.scale(k, k); q.translate(-px, -py); q.drawImage(off, 0, 0); });
    scratch(); let b;
    try { b = bounds(off); } catch (e) { b = [0, 0, W, H]; }
    if (b) run(g, [px + (b[0] - px) * k - 3, py - dy + (b[1] - py) * k - 3, px + (b[2] - px) * k + 3, py - dy + (b[3] - py) * k + 3], paint);
  }
  /* off đã ở cỡ trong sân (Minh Nhựt dựng sẵn bản thu nhỏ): chỉ chốt pixel */
  function draw(g, off) {
    if (g.globalAlpha < .7) { g.drawImage(off, 0, 0); return; }
    if (gpu(g, q => { q.imageSmoothingEnabled = false; q.drawImage(off, 0, 0); })) return;
    if (window.STYLE.fast) return quick(g, q => { q.imageSmoothingEnabled = false; q.drawImage(off, 0, 0); });
    scratch(); let b;
    try { b = bounds(off); } catch (e) { b = [0, 0, W, H]; }
    if (b) run(g, b, q => { q.imageSmoothingEnabled = false; q.drawImage(off, 0, 0); });
  }

  /* ---------- sân chung ---------- */
  /* sky: 6 dải màu từ trên xuống; sun: [x, y, bán kính, màu] hoặc null; far / near: màu hai lớp nhà;
     win: 2 màu cửa sổ; lit: tỉ lệ cửa sổ sáng; ground: [mặt đường, mép vỉa hè, vạch]; star: màu sao hoặc null */
  const SKY_NIGHT = ['#2b2f4a', '#3a3a5c', '#54476b', '#7a5873', '#a86f72', '#cf8d72'];
  const GROUND_CITY = ['#3a3642', '#57505c', '#48424f'];
  const THEMES = {
    // Duy Khương: thành phố hoàng hôn, dạng 2 cháy cam (màu của Claude)
    khuong1: { sky: SKY_NIGHT, sun: [610, 212, 46, '#f3c58e'], far: '#4a3f5f', near: '#2c2a42', win: ['#e9b872', '#5e5a7c'], lit: .36, ground: GROUND_CITY },
    khuong2: { sky: ['#0f0a1e', '#1a1033', '#2a1850', '#3f2372', '#5a3296', '#7d4bbd'], sun: [610, 96, 34, '#e6d2ff'], far: '#271846', near: '#0f0a1c', win: ['#a87bf0', '#39235f'], lit: .5, ground: ['#140d24', '#8a4be8', '#3f2372'] },
    // Diệp Thác: cùng hoàng hôn ở dạng 1, dạng 2 chìm xuống nước xanh sâu
    thac1: { sky: SKY_NIGHT, sun: [610, 212, 46, '#f3c58e'], far: '#4a3f5f', near: '#2c2a42', win: ['#e9b872', '#5e5a7c'], lit: .36, ground: GROUND_CITY },
    thac2: { sky: ['#040d12', '#07181f', '#0b252e', '#11363f', '#1a4c54', '#276368'], sun: [610, 96, 34, '#cfeee8'], far: '#0e2c36', near: '#061319', win: ['#3f8f96', '#14333c'], lit: .5, ground: ['#0c252d', '#3f7685', '#1b424c'], star: '#9fd6d8' },
    // Minh Nhựt: hoàng hôn, dạng 2 đêm tím với trăng vàng
    nhut1: { sky: SKY_NIGHT, sun: [610, 212, 46, '#f3c58e'], far: '#4a3f5f', near: '#2c2a42', win: ['#e9b872', '#5e5a7c'], lit: .36, ground: GROUND_CITY },
    nhut2: { sky: ['#0b0620', '#150a35', '#22104a', '#33185c', '#4b2568', '#6b3570'], sun: [610, 96, 34, '#ffd94a'], far: '#1e1042', near: '#0d0826', win: ['#ffd94a', '#7b5cd6'], lit: .3, ground: ['#1a1038', '#7b5cd6', '#2b1f52'], star: '#d9c9ff' },
    // Nhật Minh: bình minh giấy dó với mặt trời đỏ (dấu triện), nhà cửa như mực nhạt; dạng 2 đêm tím hư không
    long1: { sky: ['#cfc9bc', '#d8d2c4', '#e0d9ca', '#e4ddcf', '#e6dfd1', '#e6dfd1'], sun: [610, 96, 38, '#c8342b'], far: '#b3ada0', near: '#8d887f', win: ['#a8a296', '#b3ada0'], lit: .2, ground: ['#4a454d', '#6b6570', '#5a545f'] },
    long2: { sky: ['#0b0620', '#150a35', '#22104a', '#2b1650', '#3a1f5c', '#3a1f5c'], sun: [610, 96, 34, '#8b4fe0'], far: '#1b1232', near: '#120c22', win: ['#8b4fe0', '#2b1f52'], lit: .22, ground: ['#1a1038', '#7b5cd6', '#2b1f52'], star: '#cbb6ff' }
  };

  function stage(cv, th) {
    if (typeof th === 'string') th = THEMES[th];
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
    const disc = (x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j + r * .6))); g.fillRect(x - w, y + j, 2 * w + 1, 1); } };
    // trời: sáu dải, giữa hai dải có một dải rây ô cờ cho mềm mà vẫn là pixel
    th.sky.forEach((c, i) => rect(c, 0, i * 52, W, 450));
    for (let i = 1; i < th.sky.length; i++) for (let y = 0; y < 8; y++) for (let x = (y % 2) * 4; x < W; x += 8) rect(th.sky[i], x, i * 52 - 8 + y, 4, 1);
    if (th.star) { let s = 31; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * 150, b = r() < .3; rect(th.star, x, y, b ? 3 : 2, b ? 3 : 2); } }
    if (th.sun) { const [x, y, r, c] = th.sun; g.globalAlpha = .14; disc(x, y, r + 14, c); g.globalAlpha = .22; disc(x, y, r + 6, c); g.globalAlpha = 1; disc(x, y, r, c); }
    // hai lớp nhà, cùng hạt giống nên mọi nhân vật đứng trước cùng một đường chân trời
    let r = 7; const q = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (const [c, w0, y0, l] of [[th.far, 46, 200, 0], [th.near, 74, 250, 1]]) for (let x = -10; x < W; x += w0 * .9) {
      const h = q() * 80; rect(c, x, y0 - h, w0, 300);
      if (l) for (let y = y0 - h + 10; y < 380; y += 16) for (let i = 8; i < w0 - 10; i += 14) if (q() < th.lit) rect(q() < .5 ? th.win[0] : th.win[1], x + i, y, 6, 8);
    }
    // mặt đường: vỉa hè sáng, đường kẻ phối cảnh chung
    const gd = th.ground;
    rect(gd[0], 0, GY - 22, W, 90); rect(gd[1], 0, GY - 22, W, 4);
    for (let i = 0; i < 6; i++) rect(gd[2], 0, GY - 10 + i * i * 1.8, W, 1);
    for (let i = -9; i < 10; i++) for (let y = GY - 18; y < H; y++) rect(gd[2], 400 + i * 44 + (y - GY + 18) / (H - GY + 18) * i * 48, y, 1, 1); // đường phối cảnh, từng pixel một
  }

  /* ---------- tay chân liền một dải ----------
   * limb(g, P, w, col, dark, o): một chi qua các điểm P (vai, khuỷu, cổ tay...), bề rộng w ở từng điểm.
   * Kẻ viền cho cả dải trước rồi mới tô, nên khuỷu, gối không còn vạch viền cắt ngang như khớp búp bê.
   * o: out (màu viền), lw (nét viền), light (vệt sáng), folds (nếp vải ở khớp giữa), open (gốc chi hoà vào thân, không kẻ viền quanh vai),
   *    cuff: [từ đâu (0..1) trên đoạn cuối, màu, màu tối] cho bo tay, lai quần. */
  function limb(g, P, w, col, dark, o = {}) {
    const n = P.length, N = [];
    for (let i = 0; i + 1 < n; i++) { const a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); N.push([-Math.sin(a), Math.cos(a), a]); }
    const body = () => { g.beginPath(); for (let i = 0; i + 1 < n; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], [nx, ny, a] = N[i], r0 = w[i] / 2, r1 = w[i + 1] / 2;
      g.moveTo(x0 + nx * r0, y0 + ny * r0); g.lineTo(x1 + nx * r1, y1 + ny * r1); g.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(x0 - nx * r0, y0 - ny * r0); g.arc(x0, y0, r0, a - Math.PI / 2, a - Math.PI * 1.5, true); g.closePath(); } };
    // pháp tuyến trung bình ở mỗi khớp: dải bóng chạy liền qua khuỷu, gối
    const M = P.map((p, i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(n - 2, i)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
    const s = N[0][0] > 0 ? -1 : 1, at = (i, k) => [P[i][0] + M[i][0] * w[i] * k * s, P[i][1] + M[i][1] * w[i] * k * s];
    g.save(); g.lineJoin = g.lineCap = 'round';
    g.save(); if (o.open) { g.beginPath(); g.rect(-4000, -4000, 8000, 8000); g.arc(P[0][0], P[0][1], w[0] * .62, 0, 6.284, true); g.clip('evenodd'); }
    body(); g.strokeStyle = o.out || 'rgb(' + OUT + ')'; g.lineWidth = o.lw || 2.6; g.stroke(); g.restore();
    body(); g.fillStyle = col; g.fill(); g.clip();
    g.fillStyle = dark; g.beginPath(); P.forEach((p, i) => g.lineTo(...at(i, .12))); for (let i = n - 1; i >= 0; i--) g.lineTo(...at(i, 1.2)); g.fill();
    if (o.light) { g.strokeStyle = o.light; g.lineWidth = Math.max(1.6, w[0] * .1); g.beginPath(); P.forEach((p, i) => g.lineTo(...at(i, -.27))); g.stroke(); }
    if (o.folds) { const j = n >> 1, [x, y] = P[j], r = w[j] / 2, u = N[j], v = N[j - 1]; g.strokeStyle = o.folds; g.lineWidth = 1.8; for (const [d, k] of [[u, .35], [v, -.45]]) { g.beginPath(); g.moveTo(x + d[0] * r * s + Math.cos(d[2]) * r * k, y + d[1] * r * s + Math.sin(d[2]) * r * k); g.lineTo(x - d[0] * r * .15 * s + Math.cos(d[2]) * r * k * 1.7, y - d[1] * r * .15 * s + Math.sin(d[2]) * r * k * 1.7); g.stroke(); } }
    if (o.cuff) { const [t, c, cd] = o.cuff, a = P[n - 2], b = P[n - 1], q = N[n - 2]; g.beginPath(); for (const [p, k] of [[a, 1], [b, 1], [b, -1], [a, -1]]) g.lineTo(p[0] + q[0] * w[n - 1] * .56 * k + (p === b ? Math.cos(q[2]) * w[n - 1] : 0), p[1] + q[1] * w[n - 1] * .56 * k + (p === b ? Math.sin(q[2]) * w[n - 1] : 0)); g.clip(); // bo tay chỉ nằm trên cẳng tay, không lem sang bắp tay khi gập khuỷu
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, W = w[n - 1] * 1.3, ex = b[0] + Math.cos(q[2]) * W, ey = b[1] + Math.sin(q[2]) * W;
      const band = (k0, k1, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x + q[0] * W * k0, y + q[1] * W * k0); g.lineTo(ex + q[0] * W * k0, ey + q[1] * W * k0); g.lineTo(ex + q[0] * W * k1, ey + q[1] * W * k1); g.lineTo(x + q[0] * W * k1, y + q[1] * W * k1); g.fill(); };
      band(-1, 1, c); band(.1 * s, s, cd); g.strokeStyle = dark; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + q[0] * W, y + q[1] * W); g.lineTo(x - q[0] * W, y - q[1] * W); g.stroke(); }
    g.restore();
  }

  /* ---------- nội suy dáng dùng chung ----------
   * tween(mix, từ, tới, khung thứ mấy, dài mấy khung, sự kiện): lấy đà và thu đòn đi êm hết cả đoạn (không chạy vội rồi đứng khựng),
   * ra đòn bung nhanh; lực truyền từ hông, thân ra vai rồi mới tới khuỷu, gối, nên cú đấm, cú đá quất ra thành một đường liền.
   * Chỉ đổi đường đi giữa hai dáng: cuối đoạn vẫn đúng dáng cũ, khung trúng đòn và sát thương giữ nguyên. */
  const LATE = { aF: .45, aB: .45, tL: .15, tR: .15, fF: 1, fB: 1, kL: 1, kR: 1, axA: 1, sa: 1 }, num = v => typeof v === 'number';
  function tween(mix, from, to, ft, dur, ev) {
    const strike = !!ev && Object.keys(ev).some(k => k !== 'say' && k !== 'charge'), span = Math.min(dur, strike ? 6 : 16), u = Math.max(0, Math.min(1, ft / span));
    const f = strike ? v => 1 - (1 - v) ** 1.9 : v => v * v * (3 - 2 * v), old = v => 1 - (1 - v) ** 3, L = strike ? .22 : .28;
    const q = mix(from, to, f(u));
    for (const k in LATE) if (num(from[k]) && num(to[k])) q[k] = from[k] + (to[k] - from[k]) * f(Math.max(0, Math.min(1, u * (1 + L) - L * LATE[k])));
    if (num(from.al) && num(to.al)) q.al = from.al + (to.al - from.al) * old(Math.min(1, ft / Math.min(dur, 7))); // độ hiện hình quyết định có đánh trúng được không: giữ nhịp cũ
    // khúc ngoài đi trễ không được bẻ khuỷu, gối sang chiều ngược
    for (const s of ['F', 'B']) { const a = 'a' + s, b = 'f' + s; if (num(q[a]) && num(q[b]) && from[b] >= from[a] - 2 && to[b] >= to[a] - 2) q[b] = Math.max(q[b], q[a]); }
    for (const s of ['L', 'R']) { const a = 't' + s, b = 'k' + s; if (num(q[a]) && num(q[b]) && from[b] <= from[a] + 2 && to[b] <= to[a] + 2) q[b] = Math.min(q[b], q[a]); }
    return q;
  }

  /* mặt vẽ trong bộ nhớ cho việc ghép người từ mảnh (doll.js, Côn): kẻ viền phải đọc điểm ảnh, mà getImageData mỗi chi một lần là chỗ rớt khung.
     Gọi như ngữ cảnh canvas (drawImage lấy điểm gần nhất, fillRect, translate, rotate, save, clip); điểm nằm ở px, flush() đưa lên canvas một lần.
     shortcut: không trộn điểm nửa trong, chỉ nhận màu #rrggbb; mảnh có điểm nửa trong thì phải thêm bước trộn */
  const pixels = img => { if (img.px) return img.px; const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return img.px = new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer); };
  function soft(w, h) {
    const px = new Uint32Array(w * h), rgba = new Uint8ClampedArray(px.buffer), im = new ImageData(rgba, w, h), canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const cx = canvas.getContext('2d');
    let m = [1, 0, 0, 1, 0, 0], clip = [0, 0, w, h], rect = clip, ink = 0; const st = [], none = () => [w, h, 0, 0];
    // chạy qua các điểm có tâm nằm trong hình chữ nhật (x, y, rw, rh) của hệ toạ độ hiện tại; put(điểm, u, v): u, v là chỗ tương ứng trong hình
    const each = (x, y, rw, rh, put) => {
      const [a, b, c, d, e, f] = m, X = [x, x + rw, x, x + rw].map((q, i) => a * q + c * (i < 2 ? y : y + rh) + e), Y = [x, x + rw, x, x + rw].map((q, i) => b * q + d * (i < 2 ? y : y + rh) + f), D = a * d - b * c;
      const x0 = Math.max(clip[0], Math.floor(Math.min(...X))), x1 = Math.min(clip[2], Math.ceil(Math.max(...X))), y0 = Math.max(clip[1], Math.floor(Math.min(...Y))), y1 = Math.min(clip[3], Math.ceil(Math.max(...Y))); if (x0 >= x1 || y0 >= y1) return;
      const o = S.box; o[0] = Math.min(o[0], x0); o[1] = Math.min(o[1], y0); o[2] = Math.max(o[2], x1); o[3] = Math.max(o[3], y1);
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const p = i + .5 - e, q = j + .5 - f, u = (d * p - c * q) / D - x, v = (a * q - b * p) / D - y; if (u >= 0 && v >= 0 && u < rw && v < rh) put(j * w + i, u, v); }
    };
    const S = {
      px, rgba, canvas, cx, box: none(), shown: none(),
      set fillStyle(c) { const n = parseInt(c.slice(1), 16); ink = (0xff000000 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0; },
      save() { st.push([m, clip]); }, restore() { [m, clip] = st.pop(); },
      translate(x, y) { const [a, b, c, d, e, f] = m; m = [a, b, c, d, a * x + c * y + e, b * x + d * y + f]; },
      rotate(r) { const [a, b, c, d, e, f] = m, k = Math.cos(r), s = Math.sin(r); m = [a * k + c * s, b * k + d * s, c * k - a * s, d * k - b * s, e, f]; },
      scale(kx, ky) { const [a, b, c, d, e, f] = m; m = [a * kx, b * kx, c * ky, d * ky, e, f]; },
      beginPath() { }, rect(x, y, rw, rh) { rect = [x, y, x + rw, y + rh]; }, clip() { clip = [Math.max(clip[0], rect[0]), Math.max(clip[1], rect[1]), Math.min(clip[2], rect[2]), Math.min(clip[3], rect[3])]; },
      clear() { for (let y = S.box[1]; y < S.box[3]; y++) px.fill(0, y * w + S.box[0], y * w + S.box[2]); S.box = none(); },
      fillRect(x, y, rw, rh) { each(x, y, rw, rh, i => { px[i] = ink; }); },
      drawImage(img, ...q) { const s = pixels(img), W = img.naturalWidth || img.width; if (q.length < 8) q.unshift(0, 0, W, img.naturalHeight || img.height); const [sx, sy, sw, sh, x, y, rw = sw, rh = sh] = q, kx = sw / rw, ky = sh / rh; each(x, y, rw, rh, (i, u, v) => { const c = s[(sy + v * ky | 0) * W + (sx + u * kx | 0)]; if (c >>> 24) px[i] = c; }); },
      over(L) { const [x0, y0, x1, y1] = L.box, o = S.box; for (let y = y0; y < y1; y++) for (let i = y * w + x0, z = y * w + x1; i < z; i++) if (L.px[i]) px[i] = L.px[i]; S.box = [Math.min(o[0], x0), Math.min(o[1], y0), Math.max(o[2], x1), Math.max(o[3], y1)]; }, // chồng lớp cùng cỡ lên
      /* kẻ viền 1 điểm ảnh quanh ruột sáng (hơn lit) kề nền trống, trong khung (x0, y0, rw, rh); viền rơi lên thân người (under, sáng hơn fold) thì chỉ là nếp bóng dim */
      edge(under, x0, y0, rw, rh, lit, fold, dim, ink) {
        const A = [], bare = (i, x, y) => { if (x > x0 && y > y0 && x < x0 + rw - 1 && y < y0 + rh - 1 && !px[i]) A.push(i); }, [bx, by, ex, ey] = S.box, u = under.rgba;
        for (let y = Math.max(y0, by); y < Math.min(y0 + rh, ey); y++) for (let x = Math.max(x0, bx); x < Math.min(x0 + rw, ex); x++) { const i = y * w + x, j = i * 4; if (px[i] && rgba[j] * 3 + rgba[j + 1] * 6 + rgba[j + 2] > lit) { bare(i - 1, x - 1, y); bare(i + 1, x + 1, y); bare(i - w, x, y - 1); bare(i + w, x, y + 1); } }
        for (const i of A) { const j = i * 4, on = u[j] + u[j + 1] + u[j + 2] > fold; for (let k = 0; k < 3; k++) rgba[j + k] = on ? u[j + k] * dim : ink[k]; rgba[j + 3] = 255; }
        if (bx < ex) S.box = [Math.max(0, bx - 1), Math.max(0, by - 1), Math.min(w, ex + 1), Math.min(h, ey + 1)];
      },
      shade(k) { for (let y = S.box[1]; y < S.box[3]; y++) for (let i = (y * w + S.box[0]) * 4, z = (y * w + S.box[2]) * 4; i < z; i += 4) { rgba[i] *= k; rgba[i + 1] *= k; rgba[i + 2] *= k; } }, // làm tối cả lớp
      dan(z) { for (let j = 0; j < z.h; j++) { const y = z.y + j; if (y < 0 || y >= h) continue; for (let i = 0; i < z.w; i++) { const x = z.x + i, v = z.d[j * z.w + i]; if (v && x >= 0 && x < w) px[y * w + x] = v; } } const o = S.box; S.box = [Math.max(0, Math.min(o[0], z.x)), Math.max(0, Math.min(o[1], z.y)), Math.min(w, Math.max(o[2], z.x + z.w)), Math.min(h, Math.max(o[3], z.y + z.h))]; }, // dán một mảng điểm ảnh
      flush(tint) { // chỉ cập nhật phần có hình (kể cả chỗ hình cũ vừa xoá)
        const [a, b, c, d] = S.shown, [x0, y0, x1, y1] = S.box; if (a < c) cx.clearRect(a, b, c - a, d - b); if (x0 < x1) cx.putImageData(im, 0, 0, x0, y0, x1 - x0, y1 - y0); S.shown = [...S.box];
        if (tint) { cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = tint; cx.fillRect(0, 0, w, h); cx.globalCompositeOperation = 'source-over'; } return canvas;
      }
    };
    return S;
  }

  window.STYLE = { soft, W, H, GY, OUT, THEMES, blit, draw, stage, limb, tween };
})();
