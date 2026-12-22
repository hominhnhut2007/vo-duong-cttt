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
    khuong2: { sky: ['#1c0d0c', '#2c1411', '#471f17', '#6b2f20', '#96452c', '#bf6040'], sun: [610, 96, 34, '#f6dfb0'], far: '#3a1a14', near: '#170b0c', win: ['#d97757', '#54261b'], lit: .7, ground: ['#1d0f10', '#d97757', '#6b2f20'] },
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

  window.STYLE = { W, H, GY, OUT, THEMES, blit, draw, stage };
})();
