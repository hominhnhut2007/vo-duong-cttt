// node menu.test.js: tượng nào cũng dựng được ở mọi góc xoay và không bị cắt ở mép khung
const fs = require('fs'), assert = require('assert'), shots = [];
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({}), set: (t, k, v) => (t[k] = v, true) });
global.window = global; global.matchMedia = () => ({ matches: false }); global.document = { createElement: () => ({ getContext: ctx }) };
global.OffscreenCanvas = class { getContext() { return ctx(); } transferToImageBitmap() { return {}; } };
global.ImageData = class { constructor(w, h) { this.w = w; this.h = h; this.data = new Uint8ClampedArray(w * h * 4); shots.push(this); } };
(0, eval)(fs.readFileSync(__dirname + '/menu.js', 'utf8'));
for (const map of [0, 1]) DIEN[map ? 'MAPS' : 'IDS'].forEach((id, i) => { for (let q = -6; q <= 6; q++) {
  DIEN.sprite(i, q, map); const { w, h, data } = shots.pop(), on = (x, y) => data[(y * w + x) * 4 + 3] > 0; let n = 0, edge = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { n++; if (!x || !y || x === w - 1 || y === h - 1) edge++; }
  assert(n > 1500, `${id} góc ${q}: tượng trống`); assert.equal(edge, 0, `${id} góc ${q}: bị cắt ở mép`);
} });
const arena = fs.readFileSync(__dirname + '/arena.js', 'utf8'), ids = [...arena.slice(arena.indexOf('const MAPS = ['), arena.indexOf('];', arena.indexOf('const MAPS = ['))).matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]);
assert.deepEqual(DIEN.MAPS, ids, 'mô hình sàn phải khớp thứ tự MAPS trong arena.js');
console.log('ok', DIEN.IDS.length, 'tượng,', DIEN.MAPS.length, 'mô hình sàn');
