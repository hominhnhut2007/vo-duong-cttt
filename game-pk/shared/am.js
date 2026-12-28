/* Âm thanh chung của sân đấu, không ảnh hưởng gì tới luật và sát thương. Tiếng thu thật nằm ở shared/tieng.bin, mục lục ở tieng-muc.js (phát trước); bảng S bên dưới là tiếng tạo bằng code, chỉ dùng khi tiếng thật chưa nạp xong hoặc không có.
 *   AM.nhac('menu' | 'danh1' | 'danh2' | null)   đổi nhạc nền (file ở shared/nhac/)
 *   AM.dam(lực 0..1, x), AM.play('n_lua')...   tiếng dùng chung cho code của từng nhân vật, nối ở bo-phim.js
 *   AM.play('tên', { v: to nhỏ, x: chỗ phát 0..800, p: cao độ })   phát một tiếng, xem bảng S
 *   AM.watch(SIDES, tình hình trận)   arena.js gọi sau mỗi nhịp: tự so với nhịp trước rồi phát tiếng nhảy, lướt, ngã, ra đòn, biến hình, tim đập, khán giả
 *   AM.hit(...)                       trọng tài gọi khi một đòn chạm người
 * Tiếng có sẵn trong viewer.js của từng nhân vật vẫn giữ: các AudioContext của họ được gộp vào đây nên cùng nghe theo một nút âm lượng.
 * Thêm tiếng riêng cho nhân vật: thêm một dòng vào VOICE_OF (ra đòn) và BODY (trúng đòn). */
window.NHAC = { menu: 48, danh1: 57.313437, danh2: 50.526313, danh3: 54.857146, thang: 6 }; // độ dài vòng lặp, giây
window.AM = (() => {
  const Real = window.AudioContext || window.webkitAudioContext, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const cfg = { vol: 80, crowd: 1, mute: 0, nhac: 60, giong: 1 }; try { const q = JSON.parse(localStorage.getItem('ctttAm')) || {}; if (q.vol >= 0 && q.vol <= 100) cfg.vol = q.vol; if ('crowd' in q) cfg.crowd = q.crowd ? 1 : 0; if (q.mute) cfg.mute = 1; if (q.nhac >= 0 && q.nhac <= 100) cfg.nhac = q.nhac; if (q.giong === 0) cfg.giong = 0; } catch (e) { }
  const save = () => { try { localStorage.setItem('ctttAm', JSON.stringify(cfg)); } catch (e) { } };
  let ac = null, bus = null, busT = null /* đường thẳng, không qua lọc ù tai */,  out = null, net = null, crowdG = null, quiet = false;

  /* ---------- đường ra: mọi tiếng -> bus -> nén (nhiều tiếng chồng nhau không bị rè) -> âm lượng -> loa ---------- */
  const level = () => cfg.mute ? 0 : (cfg.vol / 100) ** 1.6;
  function wire(c, to) { const b = c.createGain(), k = c.createDynamicsCompressor(); b.gain.value = .62; k.threshold.value = -11; k.knee.value = 10; k.ratio.value = 3.5; k.attack.value = .004; k.release.value = .14; // nén nhẹ cho cú đấm còn đầu, rồi chặn đỉnh
    const h = c.createDynamicsCompressor(); h.threshold.value = -2.5; h.knee.value = 0; h.ratio.value = 20; h.attack.value = .001; h.release.value = .08; b.connect(k); k.connect(h); h.connect(to); return b; }
  if (Real) window.AudioContext = window.webkitAudioContext = class extends Real { // cả trang dùng chung đúng một AudioContext
    constructor() {
      if (ac) return ac;
      super(); ac = this; out = this.createGain(); out.gain.value = level(); out.connect(super.destination); busT = wire(this, out); bus = this.createBiquadFilter(); bus.type = 'lowpass'; bus.frequency.value = 20000; bus.connect(busT); setTimeout(co); if (muonNhac) setTimeout(phatNhac);
      Object.defineProperty(this, 'destination', { get: () => bus });
    }
    resume() { return cfg.mute && !net ? Promise.resolve() : super.resume(); } // đang tắt tiếng thì ngủ hẳn, kể cả giọng đọc của Thác
  };
  function ctx() { if (!ac && Real) try { new window.AudioContext(); if (cfg.mute) ac.suspend(); } catch (e) { } return ac; }
  function wake() { if (!ctx()) return; if (ac.state !== 'running') ac.resume().catch(() => { }); }
  function apply() { if (!ac) return; if (dangNhac && dangNhac.a) dangNhac.a.volume = Math.min(1, toNhac() * level()); out.gain.setTargetAtTime(level(), ac.currentTime, .03); if (cfg.mute && !net) ac.suspend(); else wake(); }
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true); // trình duyệt chỉ cho phát tiếng sau khi người chơi bấm
  document.addEventListener('visibilitychange', () => { if (!ac || net) return; if (document.hidden) ac.suspend(); else wake(); if (dangNhac && dangNhac.a) document.hidden ? dangNhac.a.pause() : dangNhac.a.play().catch(() => { }); });
  const ready = () => !quiet && ac && ac.state === 'running';

  /* ---------- tiếng thu thật ---------- */
  const goc = (document.currentScript && document.currentScript.src || '').split('?')[0].replace(/[^/]*$/, '');
  const KHO = {}, truoc = {}; let dangKeu = 0;
  let daNap = 0; const co = () => { if (ac && window.MUC && !daNap) { daNap = 1; napTieng(ac); } };
  async function napTieng(c) { // tải một tệp chung rồi giải nén dần, mười tiếng một lượt
    let D; try { if (window.TIENG) { const t = atob(window.TIENG); D = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) D[i] = t.charCodeAt(i); window.TIENG = null; } else D = new Uint8Array(await (await fetch(goc + 'tieng.bin?v=' + (window.VER || ''))).arrayBuffer()); } catch (e) { daNap = 0; return; }
    const M = Object.entries(window.MUC); while (M.length) await Promise.all(M.splice(0, 10).map(async ([n, L]) => { const B = await Promise.all(L.map(([a, k]) => c.decodeAudioData(D.slice(a, a + k).buffer).catch(() => null))); KHO[n] = B.filter(Boolean).map(b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && i < 3000 && Math.abs(d[i]) < .004) i++; return [b, i / b.sampleRate]; }); }));
  }
  /* tiếng vang của sân: phòng máy và hẻm dội gần, ngoài trời tản nhẹ */
  const PHONG = { server: [.9, .34], hem: [.7, .3], may: [1.8, .3], vutru: [2.2, .3], vo: [.8, .2] }; let vangC = null, vangG = null, vangId = '';
  function vang(c, id) { const [d, g] = PHONG[id] || [.7, .17], n = c.sampleRate * d | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const q = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += ((Math.random() * 2 - 1) - l) * (.55 - .4 * u); q[i] = l * (1 - u) ** 3.2 * (i < c.sampleRate * .008 ? 0 : 1); } } const v = c.createConvolver(), k = c.createGain(); v.buffer = b; k.gain.value = g * 2.4; v.connect(k); return [v, k]; }
  function datSan(id) { if (!ac || vangId === id) return; vangId = id; if (vangG) vangG.disconnect(); [vangC, vangG] = vang(ac, id); vangG.connect(bus); }
  const KHO_VANG = { chon: 0, chot: .1, lui: 0, phim: 0, um: 0, buoc: .05, gio: .06, vut: .08, dap: .08, tim: 0, vach: .1, ko: .5, bum: .4, no: .35, nang: .28, day3: .28, cong: .4, trong: .35, gat: .4, gamquy: .4, rong: .4, setto: .35, gam: .3, trakiem: .1, x_round: .3, x_1: .3, x_2: .3, x_3: .3, x_final: .3, x_go: .4, x_win: .35, x_lose: .35, x_time: .35, x_hoa: .3 };
  const CO = new Set(['reo', 'vo', 'o']); // ở mấy tiếng này p là độ dài chứ không phải cao độ
  /* phát một tiếng thật vào nơi nối to, tiếng vang ra v2; trả về false nếu không có */
  function that(c, to, v2, t, n, v, x, p, B = KHO[n]) {
    if (!B || !B.length) return false; if (dangKeu > 30 && v < .5) return true; let i = Math.random() * B.length | 0; if (B.length > 1 && i === truoc[n]) i = (i + 1) % B.length; truoc[n] = i;
    const [b, dau] = B[i], s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = (CO.has(n) ? 1 : clamp(p, .4, 2.2)) * (n[1] === '_' && n[0] === 'x' ? 1 : rnd(.965, 1.045)); g.gain.value = v * rnd(.92, 1.05);
    let e = s.connect(g); if (c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = clamp((x - 400) / 400, -1, 1) * .5; e = g.connect(q); } e.connect(to);
    const k = KHO_VANG[n] ?? (n[0] === 'n' && n[1] === '_' ? .32 : n.startsWith('buoc') ? .06 : .15); if (v2 && k) { const q = c.createGain(); q.gain.value = k; e.connect(q).connect(v2); } dangKeu++; s.onended = () => { dangKeu--; }; s.start(t, dau); return true;
  }

  /* ---------- nhạc nền: lặp liền mạch, tự nhỏ lại khi có cú nặng và cảnh tuyệt kỹ ---------- */
  const NHAC = window.NHAC || {}, dia = {}; let muonNhac = null, dangNhac = null,  nhacG = null, nhacD = null, ne = 1;
  const toNhac = () => cfg.nhac ? (cfg.nhac / 100) ** 1.5 * .78 : 0;
  const taiDia = n => dia[n] = dia[n] || (location.protocol === 'file:' ? Promise.reject() : fetch(goc + 'nhac/' + n + '.mp3?v=' + (window.VER || '')).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)));
  function duongNhac() { if (nhacG) return; nhacG = ac.createGain(); nhacD = ac.createGain(); const e = ac.createBiquadFilter(); e.type = 'peaking'; e.frequency.value = 2600; e.Q.value = .7; e.gain.value = -3; /* chừa chỗ cho tiếng đấm */ nhacG.gain.value = toNhac(); nhacD.connect(e).connect(nhacG); nhacG.connect(out); if (net) nhacG.connect(net); }
  function phatNhac() {
    if (!ac || quiet) return; duongNhac();
    const n = muonNhac; if (dangNhac && dangNhac.n === n) return; const cu = dangNhac; if (cu) { dangNhac = null; if (cu.k) { cu.k.gain.setTargetAtTime(0, ac.currentTime, .35); setTimeout(() => { for (const q of cu.s) try { q.stop(); } catch (e) { } }, 1800); } if (cu.a) cu.a.pause(); }
    if (!n || !NHAC[n] || !cfg.nhac) return; const d = dangNhac = { n, s: [] };
    Promise.all([taiDia(n), /^danh/.test(n) ? taiDia(n + 'b').catch(() => null) : null]).then(([b, b2]) => {
      if (dangNhac !== d) return; const k = d.k = ac.createGain(), t = ac.currentTime + .06; k.gain.value = 0; k.gain.setTargetAtTime(1, t, .2); k.connect(nhacD); // hai lớp chạy khớp nhau từng mẫu: lớp b (kèn, trống dồn) mở dần theo độ căng
      [b, b2].forEach((q, i) => { if (!q) return; const s = ac.createBufferSource(); s.buffer = q; s.loop = true; s.loopStart = .3; s.loopEnd = .3 + NHAC[n]; let e = k; if (i) { e = d.kb = ac.createGain(); e.gain.value = cang; e.connect(k); } s.connect(e); s.start(t, .3); d.s.push(s); });
    }).catch(() => { delete dia[n]; if (dangNhac !== d || location.protocol !== 'file:') return; const a = d.a = new Audio(goc + 'nhac/' + n + '.mp3'); a.loop = true; a.volume = cfg.mute ? 0 : Math.min(1, toNhac() * level()); a.play().catch(() => { }); }); // mở trực tiếp từ file: trình duyệt không cho đọc, phát thẳng bằng thẻ audio
  }
  let cang = 0; function doCang(k) { if (Math.abs(k - cang) < .04) return; cang = k; if (dangNhac && dangNhac.kb) dangNhac.kb.gain.setTargetAtTime(k, ac.currentTime, .9); }
  function khuc(n) { if (AM.ghi) return AM.ghi('khuc_' + n, 1, 400, 1); if (!ready() || !cfg.nhac) return; duongNhac(); taiDia(n).then(b => { const s = ac.createBufferSource(); s.buffer = b; s.connect(nhacG); s.start(0, .3); }).catch(() => { }); } // khúc ngắn phát một lần
  /* tiếng nền của sân: chim, xe cộ, gió, sóng */
  let canhId = '', canhG = null, canhS = null; const COCANH = new Set(['vo', 'pho', 'ktx', 'server', 'truong', 'hem', 'may', 'rong', 'halong', 'vutru']);
  function canh(id) { if (!ac || AM.ghi || canhId === id) return; canhId = id; if (canhG) { const g = canhG, s = canhS; g.gain.setTargetAtTime(0, ac.currentTime, .3); setTimeout(() => { try { s.stop(); } catch (e) { } g.disconnect(); }, 1500); canhG = canhS = null; } if (!id || !COCANH.has(id)) return; taiDia('canh_' + id).then(b => { if (canhId !== id) return; const s = canhS = ac.createBufferSource(), g = canhG = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .3; s.loopEnd = 20.3; g.gain.value = 0; g.gain.setTargetAtTime(cfg.crowd ? .55 : 0, ac.currentTime, .6); s.connect(g).connect(bus); s.start(0, .3); }).catch(() => { }); }
  function nhac(n) { if (n === muonNhac) return; muonNhac = n; phatNhac(); }
  const NEP = { ko: .15, vua: .85, bum: .5, no: .62, nang: .6, gong: .5, setto: .5, sieu: .55, gamquy: .5, rong: .6, pha: .55, chemto: .7 };
  function nep(k, d = .22) { if (!nhacD || !ac) return; const t = ac.currentTime, q = nhacD.gain; q.cancelScheduledValues(t); q.setTargetAtTime(k, t, .015); q.setTargetAtTime(ne, t + d, .3); }

  function uTai(f = 420, giu = .55, mo = .9) { if (!ac || !bus.frequency) return; const t = ac.currentTime, q = bus.frequency; q.cancelScheduledValues(t); q.setValueAtTime(20000, t); q.exponentialRampToValueAtTime(f, t + .07); q.setValueAtTime(f, t + giu); q.exponentialRampToValueAtTime(20000, t + giu + mo); } // mọi tiếng khác ù đi, chỉ còn cú kết liễu

  /* ---------- giọng người ---------- */
  /* bộ giọng (a, b, c) và độ trầm của từng võ sinh. Loại: 1 ra đòn, 2 ra chiêu lớn, 3 trúng đòn, 4 gục */
  const GIONG = { khuong: ['a', .9], nguyen: ['b', .84], nhut: ['c', 1.08], long: ['a', .82], khoi: ['b', .95], tuan: ['a', 1.05], khoa: ['c', 1.15], khoax: ['c', .95], nhiem: ['b', .89], apollo: ['a', .78], aa: ['b', 1.03], rage: ['c', 1.02], thac: ['a', .98] }, noiLuc = {};
  function keuLen(s, loai, x, v = 1) { const G = GIONG[s.id]; if (!G || !cfg.giong) return; const now = AM.ghi ? AM.gio() : performance.now(), g = s.slot % 2; if (loai < 4 && now - (noiLuc[g] || -1e9) < (loai === 2 ? 350 : 620)) return; noiLuc[g] = now + (loai > 1 ? 350 : 0); play('v_' + G[0] + loai, { x, v, p: G[1] * (s.me().form === 2 ? .95 : 1) }); }
  function xuong(n, v = .9) { if (cfg.giong) play(n, { v }); }

  /* ---------- viên gạch ---------- */
  const NB = new WeakMap();
  const noiseOf = c => { let b = NB.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NB.set(c, b); } return b; };
  const env = (c, t, v, at, len) => { const k = c.createGain(); k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(v, t + at); k.gain.exponentialRampToValueAtTime(.0001, t + at + len); return k; };
  /* N: tiếng xì, tiếng gió, tiếng nổ. O: tiếng có cao độ. d: trễ, at: lên tiếng trong bao lâu, len: tắt trong bao lâu (giây) */
  function N(c, to, t, { type = 'bandpass', f = 1000, f1 = f, q = 1, v = .3, at = .002, len = .15, d = 0 }) {
    t += d; if (type === 'bandpass') v *= 1.7 * Math.sqrt(q + .4); /* lọc dải hẹp ăn mất nhiều âm lượng, bù lại */ const n = c.createBufferSource(), k = env(c, t, v, at, len), b = c.createBiquadFilter(); n.buffer = noiseOf(c); n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + at + len);
    n.connect(b).connect(k).connect(to); n.start(t, Math.random()); n.stop(t + at + len + .02);
  }
  function O(c, to, t, { type = 'sine', f = 200, f1 = f, v = .3, at = .002, len = .15, d = 0, lp = 0, wob = 0, wr = 20 }) {
    t += d; const o = c.createOscillator(), k = env(c, t, v, at, len); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(16, f1), t + at + len);
    if (wob) { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = wr; g.gain.value = wob; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + at + len + .02); }
    let e = o; if (lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; b.Q.value = 1.2; e = o.connect(b); }
    e.connect(k).connect(to); o.start(t); o.stop(t + at + len + .02);
  }
  const metal = (c, to, t, f, v, len, R = [1, 1.53, 2.31, 3.17, 4.4]) => R.forEach((r, i) => O(c, to, t, { f: f * r, v: v / (1 + i * .8), len: len / (1 + i * .45) }));
  const throat = (c, to, t, { f, f1, v, at, len, F = [420, 900, 2300], wob = 9, wr = 31 }) => { // tiếng gầm: dây thanh rung thô qua ba hốc cộng hưởng
    const m = c.createGain(); m.gain.value = 1; F.forEach((h, i) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.setValueAtTime(h * .8, t); b.frequency.linearRampToValueAtTime(h * 1.15, t + at + len * .3); b.frequency.linearRampToValueAtTime(h * .7, t + at + len); b.Q.value = 3.5; const k = c.createGain(); k.gain.value = [1.6, 1.1, .5][i]; m.connect(b).connect(k).connect(to); });
    for (const r of [1, 1.013, .502]) O(c, m, t, { type: 'sawtooth', f: f * r, f1: f1 * r, v, at, len, wob, wr }); N(c, m, t, { f: 700, f1: 380, q: .5, v: v * 1.1, at, len: len * .8 });
  };

  /* ---------- bảng tiếng: (c: context, o: nơi nối ra, t: lúc phát, p: cao độ, 1 là thường) ---------- */
  const S = {
    // trúng đòn, ba mức
    nhe: (c, o, t, p) => { N(c, o, t, { type: 'lowpass', f: 2600 * p, f1: 300, v: .5, len: .07 }); O(c, o, t, { f: 190 * p, f1: 70, v: .5, len: .09 }); },
    vua: (c, o, t, p) => { N(c, o, t, { type: 'lowpass', f: 3400 * p, f1: 200, v: .6, len: .13 }); N(c, o, t, { f: 1500 * p, q: 1.5, v: .35, len: .04 }); O(c, o, t, { f: 170 * p, f1: 46, v: .8, len: .17 }); },
    nang: (c, o, t, p) => { N(c, o, t, { type: 'lowpass', f: 5200 * p, f1: 110, v: .75, len: .34 }); N(c, o, t, { f: 1900 * p, q: 1, v: .5, len: .05 }); O(c, o, t, { f: 150 * p, f1: 30, v: 1, len: .42 }); O(c, o, t, { type: 'triangle', f: 82 * p, f1: 28, v: .5, len: .3, d: .03 }); },
    ko: (c, o, t) => { N(c, o, t, { type: 'highpass', f: 2500, v: .5, len: .05 }); N(c, o, t, { type: 'lowpass', f: 6500, f1: 70, v: .9, len: 1.1 }); O(c, o, t, { f: 130, f1: 24, v: 1.1, len: 1.2 }); O(c, o, t, { f: 61, f1: 22, v: .8, len: 1.4, d: .06 }); N(c, o, t, { f: 500, f1: 160, q: .7, v: .35, at: .1, len: 1.3, d: .1 }); },
    no: (c, o, t, p) => { N(c, o, t, { type: 'lowpass', f: 3800 * p, f1: 70, v: .7, len: .7 }); O(c, o, t, { f: 105 * p, f1: 25, v: .9, len: .75 }); N(c, o, t, { f: 900, f1: 220, q: .8, v: .25, at: .06, len: .6 }); },
    bum: (c, o, t, p) => { N(c, o, t, { type: 'highpass', f: 2600, v: .55, len: .04 }); N(c, o, t, { type: 'lowpass', f: 5200 * p, f1: 60, v: .8, len: .85, d: .008 }); O(c, o, t, { f: 125 * p, f1: 24, v: 1, len: .95 }); O(c, o, t, { type: 'triangle', f: 58 * p, f1: 22, v: .5, len: .7, d: .05 }); N(c, o, t, { type: 'lowpass', f: 900, f1: 90, v: .4, at: .08, len: 1, d: .12 }); for (let i = 0; i < 6; i++) N(c, o, t, { f: 1400 + i * 420, q: 4, v: .16, len: .03, d: .24 + i * .075 + (i % 2) * .03 }); }, // vụ nổ của chiêu: nứt, ầm, dội, rồi mảnh rơi lách tách
    do: (c, o, t, p) => { N(c, o, t, { f: 2100 * p, q: 5, v: .7, len: .035 }); O(c, o, t, { type: 'triangle', f: 620 * p, f1: 380, v: .4, len: .07 }); O(c, o, t, { f: 130, f1: 80, v: .4, len: .08 }); },
    giap: (c, o, t, p) => { metal(c, o, t, 520 * p, .16, .16); N(c, o, t, { type: 'highpass', f: 3500, v: .2, len: .03 }); },
    gat: (c, o, t) => { metal(c, o, t, 1450, .2, .7); N(c, o, t, { type: 'highpass', f: 5000, v: .4, len: .05 }); }, // gạt đòn đúng lúc: hai lưỡi thép chạm nhau
    pha: (c, o, t) => { N(c, o, t, { f: 260, f1: 5200, q: 1.2, v: .6, at: .1, len: .1 }); O(c, o, t, { f: 90, f1: 620, v: .35, at: .1, len: .08, type: 'triangle' }); for (let i = 0; i < 9; i++) metal(c, o, t, rnd(1800, 4200), .05, rnd(.1, .4), [1, 1.7]), t += .012; N(c, o, t, { type: 'lowpass', f: 4000, f1: 90, v: .6, len: .5 }); O(c, o, t, { f: 120, f1: 30, v: .7, len: .4 }); }, // phá combo: gồng lên rồi vỡ kính
    // người
    gio: (c, o, t, p) => N(c, o, t, { f: 520 * p, f1: 1500 * p, q: 1.4, v: .5, at: .05, len: .13 }),
    nhay: (c, o, t) => { N(c, o, t, { f: 400, f1: 1300, q: 1, v: .34, at: .04, len: .14 }); O(c, o, t, { f: 120, f1: 210, v: .2, len: .09 }); },
    dap: (c, o, t, p) => { O(c, o, t, { f: 118 * p, f1: 52, v: .55, len: .1 }); N(c, o, t, { type: 'lowpass', f: 900, f1: 200, v: .4, len: .08 }); }, // chân đáp xuống sàn gỗ
    luot: (c, o, t, p) => { N(c, o, t, { f: 900 * p, f1: 3200 * p, q: 1.1, v: .4, at: .05, len: .16 }); N(c, o, t, { type: 'lowpass', f: 500, f1: 180, v: .25, len: .18 }); },
    nga: (c, o, t) => { O(c, o, t, { f: 92, f1: 36, v: 1, len: .22 }); N(c, o, t, { type: 'lowpass', f: 1300, f1: 120, v: .7, len: .2 }); for (const [d, v] of [[.012, .3], [.05, .2]]) N(c, o, t, { f: 330, q: 7, v, len: .09, d }); O(c, o, t, { f: 80, f1: 42, v: .35, len: .12, d: .17 }); },
    tim: (c, o, t) => { O(c, o, t, { f: 62, f1: 38, v: .9, at: .01, len: .13 }); O(c, o, t, { f: 54, f1: 34, v: .65, at: .01, len: .15, d: .19 }); },
    vach: (c, o, t, p) => { O(c, o, t, { f: 880 * p, v: .16, len: .25 }); O(c, o, t, { f: 1320 * p, v: .12, len: .35, d: .05 }); }, // đầy thêm một vạch năng lượng
    san: (c, o, t) => { [587, 784, 880, 1175].forEach((f, i) => { O(c, o, t, { f, v: .15, len: .45, d: i * .06 }); O(c, o, t, { f: f * 2, v: .05, len: .3, d: i * .06 }); }); N(c, o, t, { f: 3000, f1: 7000, q: 2, v: .08, at: .15, len: .4 }); }, // đủ điều kiện biến hình
    khoi: (c, o, t, p) => { N(c, o, t, { type: 'lowpass', f: 1500 * p, f1: 240, v: .75, at: .006, len: .2 }); O(c, o, t, { f: 210 * p, f1: 60, v: .5, len: .1 }); N(c, o, t, { f: 2600 * p, f1: 900, q: .7, v: .16, at: .03, len: .34 }); }, // bụp: khói triệu hồi
    gong: (c, o, t) => { N(c, o, t, { f: 160, f1: 2600, q: 1.1, v: .22, at: .75, len: .15 }); O(c, o, t, { type: 'sawtooth', f: 48, f1: 190, v: .2, at: .75, len: .12, lp: 700 }); }, // gồng: mở đầu cảnh biến hình, tuyệt kỹ
    // võ đường
    trong: (c, o, t, p) => { O(c, o, t, { f: 104 * p, f1: 55 * p, v: 1.1, len: .42 }); O(c, o, t, { f: 166 * p, f1: 92 * p, v: .35, len: .16 }); N(c, o, t, { type: 'lowpass', f: 1500 * p, f1: 160, v: .45, len: .07 }); },
    vanh: (c, o, t, p) => { N(c, o, t, { f: 1700 * p, q: 9, v: .8, len: .05 }); O(c, o, t, { type: 'triangle', f: 840 * p, v: .2, len: .04 }); }, // gõ vành trống
    cong: (c, o, t, p) => { [1, 1.48, 1.97, 2.44, 2.92, 3.61, 4.3].forEach((r, i) => { const f = 118 * p * r; O(c, o, t, { f, f1: f * .985, v: .42 / (1 + i * .55), at: .004 + i * .012, len: 3.6 / (1 + i * .35) }); O(c, o, t, { f: f * 1.006, v: .2 / (1 + i * .55), at: .004 + i * .012, len: 3 / (1 + i * .35) }); }); N(c, o, t, { type: 'lowpass', f: 2600, f1: 300, v: .4, len: .2 }); },
    reo: (c, o, t, p) => crowd(c, o, t, { n: 16, f0: 250, f1: 330, len: 1.7 * p, v: .085, F: [760, 1250, 2700] }), // hò reo
    o: (c, o, t) => crowd(c, o, t, { n: 12, f0: 175, f1: 265, len: .85, v: .1, F: [430, 780, 2500], bend: 1.25 }), // "ồ"
    vo: (c, o, t, p) => { for (let i = 0; i < 46 * p; i++) N(c, o, t, { f: rnd(1000, 2300), q: 2.2, v: rnd(.12, .36), len: .03, d: rnd(0, 1.5 * p) ** 1 }); }, // vỗ tay
    // giao diện
    chon: (c, o, t) => N(c, o, t, { f: 1500, q: 8, v: .55, len: .05 }),
    chot: (c, o, t) => { S.vanh(c, o, t, .8); O(c, o, t, { f: 98, f1: 58, v: .5, len: .16 }); },
    lui: (c, o, t) => { N(c, o, t, { f: 800, q: 6, v: .4, len: .04 }); O(c, o, t, { f: 210, f1: 130, v: .2, len: .08 }); },
    // DKDZ: kiếm
    trakiem: (c, o, t) => { N(c, o, t, { f: 3800, q: 3, v: .22, len: .03 }); O(c, o, t, { type: 'triangle', f: 940, f1: 520, v: .2, len: .05 }); metal(c, o, t + .01, 3100, .03, .25, [1, 1.6]); }, // kiếm chạm miệng vỏ: 'cạch'
    rutkiem: (c, o, t) => { N(c, o, t, { type: 'highpass', f: 2600, f1: 6500, v: .3, at: .16, len: .07 }); metal(c, o, t + .17, 2350, .1, 1.1, [1, 1.41, 2.09, 2.83]); },
    kiem: (c, o, t, p) => { N(c, o, t, { f: 1500 * p, f1: 5200 * p, q: 1.8, v: .6, at: .035, len: .14 }); O(c, o, t, { f: 2900 * p, f1: 2300 * p, v: .035, at: .03, len: .22 }); },
    kiemkhi: (c, o, t, p) => { S.kiem(c, o, t, p * .9); O(c, o, t, { type: 'sawtooth', f: 720 * p, f1: 130 * p, v: .16, at: .02, len: .32, lp: 2400 }); N(c, o, t, { f: 2600, f1: 500, q: 1, v: .28, at: .03, len: .36 }); },
    chem: (c, o, t, p) => { N(c, o, t, { type: 'highpass', f: 3200, f1: 1800, v: .42, len: .07 }); N(c, o, t, { f: 900 * p, f1: 260, q: 1, v: .5, len: .12 }); O(c, o, t, { f: 140, f1: 45, v: .6, len: .13 }); },
    oan: (c, o, t, p) => { O(c, o, t, { type: 'sawtooth', f: 88 * p, f1: 52 * p, v: .22, at: .03, len: .26, lp: 620, wob: 11, wr: 27 }); N(c, o, t, { f: 320, f1: 900, q: 1, v: .28, at: .06, len: .2 }); }, // DEEKAY vung tay
    gamquy: (c, o, t, p) => { throat(c, o, t, { f: 76 * p, f1: 44 * p, v: .3, at: .12, len: 1.15 }); O(c, o, t, { f: 41, f1: 28, v: .5, at: .1, len: 1.1 }); },
    // Nhật Minh: côn nhị khúc, rồng, hư không
    con: (c, o, t, p) => { for (let i = 0; i < 4; i++) N(c, o, t, { f: (700 + i * 190) * p, f1: (1200 + i * 190) * p, q: 2, v: .55, at: .016, len: .045, d: i * .036 }); for (const d of [.02, .07, .1]) O(c, o, t, { type: 'square', f: rnd(2600, 3600), v: .014, len: .025, d }); }, // côn quay phần phật, xích lách cách
    go: (c, o, t, p) => { N(c, o, t, { f: 1150 * p, q: 8, v: .95, len: .05 }); O(c, o, t, { type: 'triangle', f: 560 * p, f1: 430, v: .45, len: .06 }); O(c, o, t, { f: 160, f1: 52, v: .65, len: .14 }); }, // gỗ đập
    hut: (c, o, t, p) => { N(c, o, t, { f: 2600 * p, f1: 180 * p, q: 2.5, v: .35, at: .3, len: .1 }); O(c, o, t, { f: 420 * p, f1: 44, v: .32, at: .28, len: .12 }); }, // không gian bị hút vào
    rong: (c, o, t, p) => { throat(c, o, t, { f: 118 * p, f1: 58 * p, v: .62, at: .16, len: 1.05, F: [560, 1180, 2650], wob: 15, wr: 23 }); N(c, o, t, { f: 1400, f1: 420, q: .7, v: .12, at: .2, len: 1 }); },
    // Nhiệm: gió xé, nổ siêu thanh, gai, tia sét, phóng tơ, sút bóng
    set: (c, o, t, p) => { for (let i = 0; i < 6; i++) N(c, o, t, { type: 'highpass', f: rnd(3000, 5800) * p, v: .4, len: rnd(.015, .04), d: i * .028 + rnd(0, .014) }); O(c, o, t, { type: 'sawtooth', f: 122 * p, f1: 52 * p, v: .2, len: .2, lp: 1800, wob: 30, wr: 70 }); },
    to: (c, o, t, p) => { N(c, o, t, { f: 1700 * p, f1: 6400 * p, q: 3, v: .55, at: .01, len: .08 }); N(c, o, t, { type: 'highpass', f: 6000, v: .3, len: .04, d: .055 }); },
    sut: (c, o, t, p) => { O(c, o, t, { f: 215 * p, f1: 56, v: .9, len: .13 }); N(c, o, t, { type: 'lowpass', f: 2600 * p, f1: 280, v: .55, len: .06 }); N(c, o, t, { f: 900 * p, f1: 2600 * p, q: 1.6, v: .25, at: .05, len: .16, d: .03 }); },
    da: (c, o, t, p) => N(c, o, t, { f: 760 * p, f1: 2500 * p, q: 1.9, v: .55, at: .03, len: .1 }),
    sieu: (c, o, t) => { N(c, o, t, { type: 'highpass', f: 1800, v: .8, len: .035 }); O(c, o, t, { f: 230, f1: 26, v: 1, len: .5 }); N(c, o, t, { type: 'lowpass', f: 7000, f1: 90, v: .7, len: .6, d: .012 }); N(c, o, t, { type: 'lowpass', f: 2600, f1: 90, v: .4, len: .5, d: .11 }); }, // hai tiếng nổ liền nhau
    xe: (c, o, t, p) => { N(c, o, t, { f: 5200 * p, f1: 700 * p, q: 1.6, v: .42, at: .015, len: .2 }); O(c, o, t, { type: 'triangle', f: 1500 * p, f1: 240 * p, v: .1, at: .01, len: .18 }); }, // vụt qua
    gai: (c, o, t, p) => { for (let i = 0; i < 5; i++) { N(c, o, t, { f: 2300 * p + i * 210, q: 5, v: .4, len: .03, d: i * .037 }); O(c, o, t, { f: 260 + i * 22, f1: 110, v: .25, len: .05, d: i * .037 }); } } // phập phập
  };
  function crowd(c, o, t, { n, f0, f1, len, v, F, bend = 1 }) { // đám đông: nhiều giọng lệch nhau một chút qua khoang miệng
    const m = c.createGain(); F.forEach((h, i) => { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.frequency.value = h; b.Q.value = 3; k.gain.value = [2.2, 1.5, .5][i]; m.connect(b).connect(k).connect(o); });
    for (let i = 0; i < n; i++) { const f = rnd(f0, f1) * (i % 3 ? 1 : .55), d = rnd(0, .16); O(c, m, t, { type: 'sawtooth', f, f1: f * bend * rnd(.9, 1.06), v: v * rnd(.6, 1.2), at: rnd(.08, .22), len: len * rnd(.7, 1.1), d, wob: 3, wr: rnd(4, 7) }); }
    N(c, m, t, { f: 1300, q: .4, v: v * 5, at: .15, len });
  }

  /* ---------- phát ---------- */
  const lastAt = {}, GAP = { v_a1: 60, v_b1: 60, v_c1: 60, day1: 60, day2: 70, day3: 110, vut: 70, um: 90, zap: 70, phim: 45, buoc: 60, setto: 300, chemto: 80, vungto: 70, keng: 90, gam: 500, set: 120, to: 80, nhe: 45, vua: 55, nang: 90, do: 60, giap: 60, no: 110, bum: 90, gio: 60, dap: 90, reo: 1500, o: 1400, vo: 900, nga: 160, chem: 45, go: 45, gong: 700, ko: 900, gamquy: 900, rong: 900 }, log = [];
  function play(n, { v = 1, x = 400, p = 1 } = {}) {
    if (AM.log) { log.push(n); if (log.length > 4000) log.shift(); } if (AM.ghi) return AM.ghi(n, v, x, p); // chỉ dùng khi kiểm tra
    if (!ready() || !(v > .01) || !KHO[n] && !S[n]) return; const now = performance.now(); if (now - (lastAt[n] || -1e9) < (GAP[n] || 30)) return; lastAt[n] = now; if (n === 'bum') boomAt = now;
    if (NEP[n] && v > .4) nep(NEP[n], n === 'ko' ? 1.4 : .22); if (!vangC) datSan(vangId || 'vo'); if (n === 'ko') uTai(); else if (n === 'pha') uTai(900, .1, .35); if (that(ac, n === 'ko' || n[0] === 'x' && n[1] === '_' ? busT : bus, vangC, ac.currentTime + .001, n, v, x, p)) return; if (!S[n]) return;
    const g = ac.createGain(); g.gain.value = v; let e = g; if (ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = clamp((x - 400) / 400, -1, 1) * .45; e = g.connect(s); } e.connect(bus);
    S[n](ac, g, ac.currentTime + .001, p * rnd(.96, 1.05));
  }
  /* tiếng nặng nhẹ theo lực, cho thud() của từng nhân vật; vừa có đòn trúng thì nhường */
  function dam(k, x) { const gan = performance.now() - (AM.trungLuc || -1e9) < 45; play(k > .75 ? 'day3' : k > .4 ? 'day2' : 'day1', { x, v: clamp(.45 + k * .5, .3, 1) * (gan ? .45 : 1) }); }

  /* ---------- trúng đòn: trọng tài gọi. dmg là sát thương thật, tức đã nhân cân bằng ---------- */
  /* lớp phát chồng theo chất đòn của người đánh, tính theo dạng: [tiếng, độ to]. lv: 0 nhẹ, 1 vừa, 2 nặng */
  const CHAT = {
    khuong: [['chem', .75], ['chem', .7, 'chemto']], thac: [['bop', .4], ['h_nuoc', .6], ['chem', .6, 'chemto']], nhut: [['h_xich', .7], ['h_xich', .8, 'keng']], long: [['go', .8], ['chem', .6]], rage: [['h_tat', .75], ['h_lua', .8]],
    khoi: [['chem', .5, 'set'], ['chem', .45, 'set']], tuan: [['h_khoi', .8], ['h_sao', .5], ['phut', .6]], khoa: [['h_loi', .75], ['h_loi', .8]], khoax: [['h_dat', .6], ['h_sao', .7]], nhiem: [['h_lua', .6], ['set', .5]],
    apollo: [['h_lua', .75], ['h_lua', .75]], aa: [['h_dat', .5], ['set', .5]], nguyen: [['h_nuoc', .75], ['chem', .7, 'chemto']]
  };
  /* tiếng vung tay theo vũ khí của người chưa khai trong VOICE_OF */
  const VUNG = { nguyen: ['gio', 'vungto'], khoi: ['vungto', 'vungto'], thac: ['gio', 'gio', 'vungto'], nhut: ['con', 'con'], rage: ['gio', 'da'], tuan: ['gio', 'da', 'gio'], khoax: ['gio', 'da'], apollo: ['gio', 'da'] };
  let boomAt = 0; const MAT = { server: 'kim', vutru: 'kim', halong: 'go' }; // mặt sàn: đá, gỗ, kim loại
  function hit(A, D, { dmg, kind, block, armor, parry, dead, x }) {
    if (parry) return play(D.id === 'nhiem' ? 'xe' : 'gat', { x }); if (block) return play('do', { x, v: .8 }); if (armor) { play('nhe', { x, v: .5, p: .75 }); return play('giap', { x, v: .4 }); }
    const lv = dead ? 3 : kind === 'launch' || kind === 'lose' || dmg > 90 ? 2 : dmg > 38 ? 1 : 0, m = A.me(), C = (CHAT[A.id] || [])[(A.dang ? A.dang() : m.form) - 1]; AM.trungLuc = performance.now();
    if (dead) { play('ko', { x }); keuLen(D, 4, x, 1); boomAt = performance.now(); return; }
    if (lv === 2) boomAt = performance.now();
    play(['nhe', 'vua', 'nang'][lv], { x, v: [.62, .82, 1][lv] * (.94 + Math.min(.14, dmg / 900)), p: 1 + Math.min(.22, A.combo * .011) }); // combo dài thì tiếng cao dần
    if (Math.random() < [.16, .4, .9][lv]) keuLen(D, 3, x, [.7, .85, 1][lv]);
    if (C) play(lv === 2 && C[2] || C[0], { x, v: C[1] * (lv === 2 ? 1.15 : 1) });
    if (A.combo === 8 || A.combo > 8 && A.combo % 12 === 0) { play('o', { v: cheer(.9) }); }
  }

  /* ---------- tiếng ra đòn riêng của ba người chưa có tiếng ---------- */
  const VOICE_OF = {
    khuong: (m, an, k, e) => { if (m.form === 2 && /^(j\d|sj|su|u)$/.test(an)) play('oan', { x: m.x, v: .8, p: an === 'su' ? .8 : 1 }); return /^(u|i|wu|wi|si|su|cs)$/.test(an) ? ['kiemkhi', .85, an === 'i' || an === 'si' ? .75 : an === 'u' ? 1.1 : .9] : ['kiem', an === 'j3' ? .6 : .85, an === 'j3' ? 1.3 : an === 'j4' || an === 'kj' ? .8 : 1]; },
    long: (m, an) => m.form === 2 && an !== 'si' ? (an === 'wu' || an === 'ki' ? ['no', .5, 1.2] : /^(u|su|phan|i|wi|ku)$/.test(an) ? ['hut', .7, an === 'u' || an === 'ku' ? 1.35 : 1] : ['chem', .8, .85]) : an === 'wu' || an === 'u' && m.form === 2 || an === 'i' && m.form === 1 || an === 'phan' ? ['rong', an === 'wu' ? .55 : .42, an === 'u' ? 1.25 : 1] : an === 'hut' || an === 'i' || an === 'wi' || an === 'su' && m.form === 2 ? ['hut', .7, 1] : ['con', .9, an === 'j3' || an === 'kj' ? .8 : an === 'su' ? .7 : 1],
    nhiem: (m, an) => {
      const two = m.form === 2; if (two && !/^(j[123]|wi)$/.test(an)) play('set', { x: m.x, v: .55 });
      if (an === 'wi') return two ? ['set', .9, .7] : ['sut', .9, 1]; if (two && an === 'u') return ['to', .9, 1]; if (two && /^(wu|su|boom)$/.test(an)) return ['gai', .75, 1];
      return /^(u|gq)$/.test(an) ? ['xe', .7, 1.1] : an === 'su' ? ['da', .9, .7] : an === 'wu' || an === 'kj' ? ['xe', .8, .8] : ['da', .85, (two ? 1.25 : 1) * (an === 'sj' ? .8 : 1)];
    }
  };
  const ACTS = e => !!e && (e.hit || Object.keys(e).some(k => !['shake', 'flash', 'say', 'spark', 'cam', 'sound'].includes(k)) || e.sound);

  /* ---------- theo dõi trận đấu ---------- */
  let P = null, nhip = 0, beat = 0, heat = 0, roll = [], clapT = 0;
  const cheer = v => (cfg.crowd ? v : 0) * (P ? P.fans : 0);
  const after = (n, name, o) => roll.push([n, name, o]);
  function watch(SIDES, w) { // w: { intro, introLen, over, round, fans, stats }
    if (!SIDES[1]) return; const snap = s => { const m = s.me(), c = s.cut(), u = s.ult(); return { id: s.id, form: m.form, an: m.an, i: m.i, t: m.t, alt: m.alt, hp: m.hp, en: Math.floor(m.en / 100), go: !!s.route(), cut: !!c, ult: !!u, shake: s.shake, flash: s.flash, x: m.x, brk: m.brk > 0 }; };
    const now = SIDES.map(snap), fresh = !P || P.round !== w.round || P.a[0].id !== now[0].id || P.a[1].id !== now[1].id || w.intro < P.intro;
    if (fresh) { roll = []; const R = w.round === 1 ? [[1, 1, 1], [16, .94, .8], [31, .94, .8], [46, 1.06, .9], [53, 1.06, .7], [60, 1, 1]] : [[1, 1, 1], [12, 1.06, .8], [22, 1, 1]]; for (const [n, p, v] of R) after(n, 'trong', { p, v }); if (w.intro >= w.introLen) { after(R[R.length - 1][0] + 14, 'cong', { v: .4, p: 1.25 }); if (cfg.giong && !w.train) { if (w.cuoi) after(4, 'x_final', { v: .9 }); else { after(4, 'x_round', { v: .9 }); after(36, 'x_' + Math.min(3, w.round), { v: .9 }); } after(76, 'x_go', { v: 1 }); } } }
    const O_ = fresh ? null : P.a, was = P; P = { a: now, round: w.round, intro: w.intro, over: w.over, fans: w.fans };
    roll = roll.filter(q => --q[0] > 0 || (q[1].startsWith('khuc_') ? khuc(q[1].slice(5)) : play(q[1], q[2]), false));
    if (!O_) return; const cine = now.some(q => q.cut || q.ult);
    if (was.intro < w.introLen && w.intro >= w.introLen) { play('cong', { v: .5, p: 1.25 }); xuong('x_go', 1); play('reo', { v: cheer(.6), p: .7 }); } datSan(w.san); if (w.over && now.some(q => q.hp <= 0)) nhac(null); else nhac(w.nhac); { const k = cine ? .45 : 1; if (k !== ne) { ne = k; if (nhacD) nhacD.gain.setTargetAtTime(k, ac.currentTime, .2); } } // bắt đầu đánh
    if (was.intro < w.introLen - 78 && w.intro >= w.introLen - 78 && w.intro < w.introLen) xuong('x_round'); if (was.intro < w.introLen - 44 && w.intro >= w.introLen - 44 && w.intro < w.introLen) xuong('x_1');
    canh(w.san); if (++nhip % 15 === 0) { const thap = Math.min(...now.map(q => q.hp)); doCang(w.over ? 0 : clamp(Math.max((heat - .18) * 1.7, thap < 320 ? 1 : 0, w.cuoi ? .75 : 0, now.some(q => q.form > 1) ? .35 : 0), 0, 1)); }
    if (w.intro < w.introLen) { SIDES.forEach((s, k) => { if (w.intro === k * w.seg + 6 && s.id === 'khuong') after(66, 'rutkiem', { v: .9, x: 400 }); }); }
    if (w.over && !was.over) { const ko = now.some(q => q.hp <= 0); after(ko ? 26 : 1, 'cong', { v: .8, p: .85 }); after(ko ? 34 : 8, 'reo', { v: cheer(1.2) }); after(50, 'vo', { v: cheer(.9) }); heat = 1; if (cfg.giong) { if (!ko) after(4, 'x_time', { v: .9 }); if (w.ketqua) after(ko ? 74 : 80, w.ketqua, { v: 1 }); } if (w.ketqua && w.ketqua !== 'x_hoa' && w.ketqua !== 'x_lose') after(40, 'khuc_thang', {}); }
    now.forEach((n, k) => {
      const o = O_[k], s = SIDES[k], at = { x: n.x }, st = s.me().set()[n.an];
      if (n.cut && !o.cut) play('gong', { v: .8, ...at }); if (n.ult && !o.ult) { keuLen(s, 2, n.x, 1); play('gong', { v: .9, ...at }); play('trong', { v: .9, p: .8 }); play('o', { v: cheer(.8) }); }
      if (n.cut || n.ult) { // cảnh phim: màn hình rung tới đâu thì nổ tới đó
        const up = n.shake - o.shake; if (up > 5 && performance.now() - boomAt > 90) { boomAt = performance.now(); play('no', { v: clamp(.35 + n.shake / 34, .4, 1), p: n.shake > 18 ? .8 : 1.1, ...at }); }
        else if (n.flash - o.flash > 7 && performance.now() - boomAt > 160) play('xe', { v: .4, ...at });
      }
      if (n.form > o.form) { play('no', { v: .9, p: .8, ...at }); if (n.id === 'khuong') play('gamquy', { v: 1, ...at }); if (n.id === 'long') play('rong', { v: .9, ...at }); if (n.id === 'nhiem') play('sieu', at); play('reo', { v: cheer(1) }); heat = 1; }
      if (cine) return;
      if (n.en > o.en && n.en < 4 && !w.over) play('vach', { v: .55, p: [1, 1, 1.12, 1.335][n.en] || 1, ...at }); if (n.go && !o.go && !w.over) play('san', { v: .8, ...at });
      if (n.brk && !o.brk) play('pha', at);
      if (n.an !== o.an || n.i !== o.i || n.t < o.t) {
        const start = n.an !== o.an || n.t < o.t; if (start && !/^(hit|launch|down|idle|run|win|lose|guard|stun|dash|cut\d|tf)$/.test(n.an)) { const nho = /^(j|sj|kj|wj|dn)/.test(n.an); if (Math.random() < (n.an === 'jump' ? .12 : nho ? .28 : .75)) keuLen(s, nho ? 1 : 2, n.x, nho ? .7 : .9); }
        if (start && n.an === 'jump') play('nhay', { v: .7, ...at }); if (start && n.an === 'dash') play(n.id === 'long' && n.form === 2 ? 'hut' : n.id === 'nhiem' ? 'xe' : 'luot', { v: .7, ...at });
        const e = st && st.k && st.k[n.i] && st.k[n.i][2];
        if (!/^(hit|launch|down|idle|run|win|lose|guard|jump|stun|dash)$/.test(n.an) && ACTS(e)) { const f = VOICE_OF[n.id], r = f && f(s.me(), n.an, n.i, e); if (r) play(r[0], { v: r[1], p: r[2], ...at }); else if (/^(j[\dr]|sj|kj|wj|dn)/.test(n.an)) { const V = VUNG[n.id]; play(V && V[Math.min(V.length, s.dang ? s.dang() : n.form) - 1] || 'gio', { v: .85, ...at }); } else play('gio', { v: .5, p: .9, ...at }); }
      }
      if (n.an === 'down' && o.an !== 'down') play('nga', { v: .8, ...at }); // lưng chạm sàn
      if (o.alt > 26 && n.alt <= 0 && n.an !== 'down') play('dap', { v: .8, ...at }); if (n.alt > 0) s.amUp = 1; else if (s.amUp) { s.amUp = 0; if (o.alt <= 26 && n.an !== 'down') play('dap', { v: .6, ...at }); }
      if (n.an === 'run' && !n.alt && n.t > 3 && n.t % 14 === 7) play('buoc_' + (MAT[w.san] || 'da'), { v: .6, ...at });
    });
    // máu sắp cạn: tim đập, càng thấp càng dồn
    const low = Math.min(...now.map(q => q.hp)); if (!cine && !w.over && low > 0 && low < 220 && w.intro >= w.introLen && !w.train) { if (++beat >= 34 + low * .14) { beat = 0; play('tim', { v: .7 }); } } else beat = 0;
    // khán giả: rì rầm nền to theo độ nóng của trận
    const lost = now.reduce((q, n, k) => q + Math.max(0, O_[k].hp - n.hp), 0); heat = clamp(heat * .9965 + lost / 900, 0, 1); hum(cine ? .25 : .3 + heat * .7);
    if (heat > .55 && ++clapT > 420) { clapT = 0; play('vo', { v: cheer(.5), p: .7 }); }
  }
  function sup(q) { // người hỗ trợ: chỉ ba người chưa có tiếng riêng mới cần phát tiếng ra đòn ở đây
    const m = q.me(), f = VOICE_OF[q.id], key = m.an + m.i; if (!f || q.amKey === key) return; q.amKey = key; const st = m.set()[m.an], e = st && st.k && st.k[m.i] && st.k[m.i][2]; if (!ACTS(e)) return; const r = f(m, m.an, m.i, e); play(r[0], { v: r[1], p: r[2], x: m.x });
  }
  function hum(k) { // tiếng rì rầm liên tục
    const want = ready() ? cheer(.16) * k : 0; if (!crowdG) {
      if (!want) return; const n = ac.createBufferSource(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), l = ac.createOscillator(), lg = ac.createGain(); crowdG = ac.createGain(); crowdG.gain.value = 0; n.buffer = KHO.ram && KHO.ram[0] ? KHO.ram[0][0] : noiseOf(ac); n.loop = true; if (KHO.ram && KHO.ram[0]) { n.loopStart = .5; n.loopEnd = 3; crowdG.that = 5; } n.playbackRate.value = .9; a.type = 'bandpass'; a.frequency.value = 520; a.Q.value = .7; b.type = 'peaking'; b.frequency.value = 1100; b.gain.value = 6; l.frequency.value = .37; lg.gain.value = 130; l.connect(lg).connect(a.frequency); n.connect(a).connect(b).connect(crowdG).connect(bus); n.start(); l.start();
    }
    crowdG.gain.setTargetAtTime(want, ac.currentTime, .25);
  }
  function leave() { canh(''); cang = 0; P = null; roll = []; heat = 0; ne = 1; if (nhacD) nhacD.gain.setTargetAtTime(1, ac.currentTime, .1); if (crowdG) crowdG.gain.setTargetAtTime(0, ac.currentTime, .1); } // rời sân đấu

  const AM = {
    dam, nhac, datSan, that, vang, KHO, co, NHAC, GAP, NEP, wire, ghi: null, gio: () => 0, get cang() { return cang; }, play, hit, watch, sup, leave, wake, S, cfg, wire, got: log, log: 0, get ctx() { return ac; }, set quiet(v) { quiet = v; },
    step(d) { cfg.vol = clamp(cfg.vol + d * 10, 0, 100); cfg.mute = 0; save(); apply(); play('chot', { v: .8 }); }, get volume() { return cfg.mute ? 'TẮT' : cfg.vol + '%'; },
    stepNhac(d) { cfg.nhac = clamp(cfg.nhac + d * 10, 0, 100); save(); if (nhacG) nhacG.gain.setTargetAtTime(toNhac(), ac.currentTime, .05); if (dangNhac && dangNhac.a) dangNhac.a.volume = Math.min(1, toNhac() * level()); if (!cfg.nhac && dangNhac) { const m = muonNhac; muonNhac = null; phatNhac(); muonNhac = m; } else phatNhac(); }, get nhacTo() { return cfg.nhac ? cfg.nhac + '%' : 'TẮT'; },
    noi() { cfg.giong = cfg.giong ? 0 : 1; save(); if (cfg.giong) play('v_a2', { v: 1 }); }, fans() { cfg.crowd = cfg.crowd ? 0 : 1; save(); if (canhG) canhG.gain.setTargetAtTime(cfg.crowd ? .55 : 0, ac.currentTime, .1); if (cfg.crowd) play('vo', { v: .8, p: .5 }); }, mute() { cfg.mute = cfg.mute ? 0 : 1; save(); apply(); return cfg.mute; },
    /* đấu online: tiếng của chủ phòng đi kèm hình sang máy khách. Lấy trước nút âm lượng, nên chủ phòng tắt tiếng thì khách vẫn nghe */
    track() { if (!ctx() || !ac.createMediaStreamDestination) return null; if (!net) { net = ac.createMediaStreamDestination(); if (nhacG) nhacG.connect(net); const c = wire(ac, net), k = ac.createGain(); k.gain.value = 1 / .62; busT.connect(k).connect(c); } apply(); return net.stream.getAudioTracks()[0]; },
    untrack() { net = null; apply(); }
  };
  return AM;
})();
