/* Khung xương từng nhân vật (chiều dài khúc xương, chỗ gắn vai, hông), đo theo drawBody của người đó.
 * Trang chỉnh dáng (dau/chinh-dang.js) dùng để kéo khớp, lớp trúng đòn (shared/trung-don.js) dùng để biết chỗ nào chạm đất. Đổi rig thì sửa ở đây. */
window.KHUNG = (() => {
const D2R = Math.PI / 180, vec = (a, l) => [Math.sin(a * D2R) * l, Math.cos(a * D2R) * l];
const turn = ([x, y], a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; };
/* ---------- khung xương từng nhân vật (đơn vị vẽ), để biết khớp nằm đâu mà kéo ----------
 * tw: góc tay vẽ ra = góc trong dữ liệu + tw * độ nghiêng thân */
const cut4 = (p, a, b, c, d) => Math.max(vec(p.tL, a)[1] + vec(p.kL, b)[1], vec(p.tR, c)[1] + vec(p.kR, d)[1]);
const patch = (o = {}) => ({ k: .63, tw: -1, hx: 13, hy: 2, R: [38, 37], L: [30, 35], sF: [23, -47, 28, 23], sB: [-23, -47, 26, 23], hd: [1, -62, 26], hip: p => p.air ? -88 : -(cut4(p, 30, 35, 38, 37) + 20), ...o });
const tube = o => ({ k: .5, tw: 1, hy: 2, hd: [8, -66, 34], ...o, hip: o.hip || (p => p.air ? o.air : -(cut4(p, ...o.L, ...o.R) + o.up)) });
const RIG = {
  khuong: f => f === 1 ? { k: .63, tw: 0, hx: 12.7, hy: 0, R: [37.1, 34.3], L: [31.4, 32.1], sF: [25.4, -46, 27, 24.2], sB: [-27, -52.4, 25.6, 21.3], hd: [0, -54, 26], hip: p => { const h = Math.max(vec(p.tL, 31.4)[1] + vec(p.kL, 32.1)[1] + 19, vec(p.tR, 37.1)[1] + vec(p.kR, 34.3)[1] + 20.6), u = Math.min(1, Math.abs(p.rot || 0) / 45); return -h - (63.5 - h) * u; } } : null, // đo theo rig cắt từ ảnh mẫu
  thac: f => f === 1 ? patch({ k: .62, hx: 12.9, hxB: -14.5, hy: 1.6, R: [34.3, 42.3], L: [33.3, 37.2], sF: [29, -54.8, 28.2, 21.2], sB: [-37, -54.8, 22.5, 24.4], hd: [0, -61.3, 36], hip: p => { if (p.air) return -88; if (p.ride) return -74; const l = vec(p.tL, 33.3)[1] + vec(p.kL, 37.2)[1] + (p.flip === 0 ? 17.7 : 22.6), r = vec(p.tR, 34.3)[1] + vec(p.kR, 42.3)[1] + 17.7; return -(!p.rot && Math.abs(l - r) < 19 ? Math.min(l, r) + .3 : Math.max(l, r)); } }) // dạng 2, 3 đo theo rig cắt từ ảnh mẫu (diep-thac/ve.js)
    : f === 2 ? patch({ k: .62, hx: 14.1, hy: 0, R: [37.7, 39.5], L: [33.9, 31.6], sF: [28.3, -52.9, 30.8, 26.8], sB: [-28, -49.8, 26.3, 22.6], hd: [4.2, -57.2, 26], hip: p => p.air ? -88 : -(cut4(p, 33.9, 31.6, 37.7, 39.5) + 21.8) })
      : patch({ k: .62, hx: 29.8, hy: 11, R: [43.3, 52], L: [48.5, 53.4], sF: [-33.9, -69.4, 49.2, 62.1], sB: [32.3, -75.8, 49.2, 62.1], hd: [-1.6, -90, 35], hip: p => p.air ? -129 : -(cut4(p, 48.5, 53.4, 43.3, 52) + 34.7) }), nhut: () => patch(), khoi: f => f === 1 ? patch() : { k: .63, tw: -1, hx: 14.3, hxB: -15.9, hy: 1.6, R: [35.0, 32.7], L: [26.0, 28.6], sF: [26.7, -51.2, 24.4, 15.2], sB: [-21.0, -49.5, 23.4, 13.3], hd: [3.4, -65.5, 36], hip: p => p.air ? -84 : -Math.max(vec(p.tL, 26.0)[1] + vec(p.kL, 28.6)[1] + 31.7, vec(p.tR, 35.0)[1] + vec(p.kR, 32.7)[1] + 28.6) },
  apollo: f => f === 1 ? { k: .5, tw: 1, hx: 16.8, hxB: -14.4, hy: 2.2, R: [40.4, 41.1], L: [40.4, 45.8], sF: [28.3, -59.9, 30.1, 27.8], sB: [-35.0, -55.5, 30.5, 29.0], hd: [-0.8, -76.9, 44], hip: p => p.air ? -104.6 : -Math.max(vec(p.tL, 40.4)[1] + vec(p.kL, 45.8)[1] + 21.8, vec(p.tR, 40.4)[1] + vec(p.kR, 41.1)[1] + 21.8) } : { k: .5, tw: 1, hx: 21.4, hxB: -19.0, hy: 3.4, R: [38.8, 40.0], L: [42.3, 39.6], sF: [36.5, -51.5, 25.2, 35.8], sB: [-36.3, -80.9, 42.4, 48.3], hd: [4.2, -83.7, 46], hip: p => p.air ? -104.2 : -Math.max(vec(p.tL, 42.3)[1] + vec(p.kL, 39.6)[1] + 23.6, vec(p.tR, 38.8)[1] + vec(p.kR, 40.0)[1] + 23.6) }, // đo theo khớp trong ảnh mẫu
  tuan: f => f === 1 ? { k: .5, tw: 1, hx: 12, hxB: -16, hy: 0, R: [45.2, 42.6], L: [44.3, 42.0], sF: [32.1, -57.7, 33.9, 28.4], sB: [-31.9, -55.0, 29.1, 21.9], hd: [2.6, -70.7, 40], hip: p => p.air ? -110 : -Math.max(vec(p.tL, 44.3)[1] + vec(p.kL, 42.0)[1] + 26, vec(p.tR, 45.2)[1] + vec(p.kR, 42.6)[1] + 24) } : { k: .5, tw: 1, hx: 12, hxB: -13.0, hy: 0, R: [46.5, 38.1], L: [46.8, 38.6], sF: [30.2, -57.5, 31.2, 24.1], sB: [-34.5, -50.7, 29.1, 18.4], hd: [-0.6, -72.3, 40], hip: p => p.air ? -110 : -Math.max(vec(p.tL, 46.8)[1] + vec(p.kL, 38.6)[1] + 26, vec(p.tR, 46.5)[1] + vec(p.kR, 38.1)[1] + 25.0) },
  khoa: f => f === 1 ? tube({ hx: 16, R: [54, 40], L: [54, 40], up: 14, air: -108, sF: [30, -56, 38, 38], sB: [-36, -56, 38, 38] }) : { k: .5, tw: 1, hx: 16.2, hxB: -18.0, hy: 3.6, R: [44.7, 44.5], L: [42.5, 42.8], sF: [36.0, -63.0, 33.0, 33.5], sB: [-34.2, -66.6, 38.3, 22.8], hd: [3.6, -72.0, 44], hip: p => p.air ? -90 : -Math.max(vec(p.tL, 42.5)[1] + vec(p.kL, 42.8)[1], vec(p.tR, 44.7)[1] + vec(p.kR, 44.5)[1]) - 34.8 }, khoax: () => tube({ k: .44, hx: 18, hxB: -18, R: [49.4, 43.2], L: [49.4, 42.8], sF: [40, -62, 36.8, 28], sB: [-36, -66, 34.4, 26], hd: [6, -82, 44], hip: p => { if (p.air) return -108; const l = vec(p.tL, 49.4)[1] + vec(p.kL, 42.8)[1], r = vec(p.tR, 49.4)[1] + vec(p.kR, 43.2)[1]; return -24 - (!p.rot && Math.abs(l - r) < 24 ? Math.min(l, r) + .4 : Math.max(l, r)); } }),
  rage: f => f === 2 ? { k: .66, tw: 1, hx: 12.0, hxB: -11.8, hy: 6.4, R: [30.9, 34.8], L: [32.3, 32.6], sF: [30.2, -49.1, 32.2, 29.1], sB: [-26.7, -49.1, 31.8, 29.1], hd: [2.9, -59.5, 32], hip: p => p.air ? -85.0 : -Math.max(vec(p.tL, 32.3)[1] + vec(p.kL, 32.6)[1] + 24.3, vec(p.tR, 30.9)[1] + vec(p.kR, 34.8)[1] + 26.8) }
    : tube({ k: .66, hx: 9.8, R: [27.9, 24.7], L: [27.9, 24.7], up: 17.4, air: -67, hd: [1.5, -60.6, 29], sF: [19.7, -50, 22.7, 23.5], sB: [-19.7, -50, 22.7, 23.5] }), // đo theo rig cắt từ ảnh mẫu
  nhiem: () => ({ k: .63, tw: 0, hx: 7.9, hy: 0, R: [31, 36.5], L: [31, 36.5], sF: [-19.6, -38, 20.1, 23.8], sB: [20.1, -36.7, 20.1, 23.8], hd: [-1.8, -43.1, 32], hip: p => p.rot ? -76 : -9.5 - cut4(p, 31, 36.5, 31, 36.5) }), // đo theo rig cắt từ ảnh dáng đứng
  long: () => ({ k: .7, tw: 0, hx: 7.1, hy: 0, R: [33, 29.4], L: [32.3, 32], sF: [18.3, -45.0, 19.2, 19.2], sB: [-20.3, -42.4, 19.9, 17], hd: [1.0, -59.0, 30], hip: p => p.rot ? -71.4 : -Math.max(vec(p.tL, 32.3)[1] + vec(p.kL, 32)[1] + 12.9, vec(p.tR, 33)[1] + vec(p.kR, 29.4)[1] + 12.1) })
};
const LIMIT = { khuong: 1, thac: 1, tuan: 3, apollo: 3, khoa: 0, khoax: 3, rage: 3, nhiem: 3, long: 3 }; // 1: rig tự chặn khuỷu gập ngược, 2: tự chặn gối gập ngược (cùng luật với drawBody của nhân vật đó)
/* điểm thấp nhất của cơ thể (đơn vị dáng, dương = dưới mặt đất) khi vẽ dáng p; foot: từ cổ chân tới đế giày */
function lowest(c, p, foot) {
  const L = p.rot || 0, T = p.torso || 0, u = Math.hypot(c.hd[0], c.hd[1]) / 62, hy = (p.y || 0) + c.hip(p), at = v => turn(v, L)[1] + hy; let m = at([0, 0]) + 13 * u;
  for (const [s, a, f] of [[c.sF, p.aF, p.fF], [c.sB, p.aB, p.fB]]) { const S = turn([s[0], s[1]], T), e = vec(a + c.tw * T, s[2]), h = vec(f + c.tw * T, s[3]); m = Math.max(m, at(S) + 9 * u, at([S[0] + e[0], S[1] + e[1]]) + 7 * u, at([S[0] + e[0] + h[0], S[1] + e[1] + h[1]]) + 8 * u); }
  for (const [l, x, a, f] of [[c.R, c.hx, p.tR, p.kR], [c.L, c.hxB ?? -c.hx, p.tL, p.kL]]) { const e = vec(a, l[0]), h = vec(f, l[1]); m = Math.max(m, at([x + e[0], c.hy + e[1]]) + 8 * u, at([x + e[0] + h[0], c.hy + e[1] + h[1]]) + foot); }
  const N = turn([c.hd[0], c.hd[1]], T), H = turn([0, -c.hd[2] * .55], T + (p.head || 0)); return Math.max(m, at(N) + 9 * u, at([N[0] + H[0], N[1] + H[1]]) + c.hd[2] * .52);
}
/* mép trái, mép phải của cơ thể (đơn vị dáng, tính từ chỗ đứng, dương = phía trước mặt) khi vẽ dáng p; không tính vũ khí */
function span(c, p) {
  const L = p.rot || 0, T = p.torso || 0, u = Math.hypot(c.hd[0], c.hd[1]) / 62, at = v => turn(v, L)[0] + (p.x || 0); let a = Infinity, b = -Infinity; const put = (x, r) => { a = Math.min(a, x - r); b = Math.max(b, x + r); }; put(at([0, 0]), 14 * u);
  for (const [s, q, f] of [[c.sF, p.aF, p.fF], [c.sB, p.aB, p.fB]]) { const S = turn([s[0], s[1]], T), e = vec(q + c.tw * T, s[2]), h = vec(f + c.tw * T, s[3]); put(at(S), 10 * u); put(at([S[0] + e[0], S[1] + e[1]]), 8 * u); put(at([S[0] + e[0] + h[0], S[1] + e[1] + h[1]]), 11 * u); }
  for (const [l, x, q, f] of [[c.R, c.hx, p.tR, p.kR], [c.L, c.hxB ?? -c.hx, p.tL, p.kL]]) { const e = vec(q, l[0]), h = vec(f, l[1]); put(at([x + e[0], c.hy + e[1]]), 9 * u); put(at([x + e[0] + h[0], c.hy + e[1] + h[1]]), 22 * u); }
  const N = turn([c.hd[0], c.hd[1]], T), H = turn([0, -c.hd[2] * .55], T + (p.head || 0)); put(at([N[0] + H[0], N[1] + H[1]]), c.hd[2] * .75); return [a, b];
}
/* hai chân cùng trụ mà một bàn chân lơ lửng: xoay gối và đùi chân đó cho chạm đất, chiều dài khúc xương giữ nguyên */
function plant(c, p) {
  const at = (l, t, k) => vec(t, l[0])[1] + vec(k, l[1])[1], dL = at(c.L, p.tL, p.kL), dR = at(c.R, p.tR, p.kR), s = dL < dR ? 'L' : 'R', l = c[s], want = Math.max(dL, dR) - 3, t0 = p['t' + s], k0 = p['k' + s]; if (Math.abs(dL - dR) < 3) return p;
  let a = 0, b = 1; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (at(l, t0 * m, k0 * m) < want) b = m; else a = m; } const q = { ...p }; q['t' + s] = t0 * a; q['k' + s] = k0 * a; return q;
}
return { RIG, LIMIT, cut4, patch, tube, lowest, span, plant };
})();
