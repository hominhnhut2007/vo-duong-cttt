// Tự kiểm STYLE.soft (ghép người trong bộ nhớ). Chạy: node game-pk/shared/style.test.mjs
import assert from 'node:assert'; import { readFileSync } from 'node:fs';
globalThis.window = {}; globalThis.ImageData = class { }; globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
(0, eval)(readFileSync(new URL('style.js', import.meta.url), 'utf8'));
const at = (s, x, y) => s.px[y * 10 + x] >>> 0, A = 0xff0000ff, B = 0xffffffff, img = { width: 2, height: 1, px: new Uint32Array([A, B]) };
let s = window.STYLE.soft(10, 10); s.drawImage(img, 3, 4); assert.deepEqual([at(s, 3, 4), at(s, 4, 4), at(s, 5, 4)], [A, B, 0]);
s.clear(); assert(s.px.every(v => !v)); s.save(); s.translate(5, 5); s.rotate(Math.PI / 2); s.drawImage(img, 0, 0); s.restore(); assert.deepEqual([at(s, 4, 5), at(s, 4, 6)], [A, B]); // xoay 90 độ: nằm dọc
s.clear(); s.save(); s.rect(0, 0, 10, 5); s.clip(); s.fillStyle = '#102030'; s.fillRect(2, 3, 1, 4); s.restore(); assert.deepEqual([at(s, 2, 4), at(s, 2, 5)], [0xff302010, 0]);
const body = window.STYLE.soft(10, 10); body.fillStyle = '#c8c8c8'; body.fillRect(0, 0, 5, 10); s.clear(); s.fillStyle = '#ffffff'; s.fillRect(5, 5, 1, 1); s.edge(body, 0, 0, 10, 10, 500, 100, .5, [1, 2, 3]);
assert.deepEqual([at(s, 4, 5), at(s, 6, 5), at(s, 5, 5)], [0xff646464, 0xff030201, B]); body.over(s); assert.equal(at(body, 4, 5), 0xff646464); // viền trên thân là nếp bóng, ra ngoài là mực
console.log('STYLE.soft ổn');
