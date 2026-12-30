// node san.test.js: địa hình đi lại được và sàn nào cũng đủ ảnh, đúng cỡ, ghi đủ nguồn
const fs = require('fs'), assert = require('assert'), dir = __dirname + '/assets/san/';
global.window = global; (0, eval)(fs.readFileSync(__dirname + '/san.js', 'utf8'));
const size = n => { const b = fs.readFileSync(dir + n + '.png'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
for (const [id, M] of Object.entries(SAN.WIDE)) {
  assert(M.dat[0][0] === -1400 && M.dat.at(-1)[0] === 1400, id + ': đất phải phủ hết sàn');
  for (let x = -1400; x <= 1400; x += 5) {
    const h = SAN.dat(id, x); assert(h >= 0 && h <= 48, `${id} x=${x}: cao ${h}, ngoài tầm máy quay`);
    if (Math.abs(x) <= 330) assert.equal(h, SAN.dat(id, 0), id + ': giữa sàn phải phẳng cho cảnh vào sân');
    assert(Math.abs(SAN.dat(id, x + 10) - h) <= 2.01, `${id} x=${x}: dốc quá, chân sẽ hở đất`); assert(Math.abs(SAN.dat(id, x + 700) - h) <= 48, `${id} x=${x}: hai người đứng xa lệch nhau quá`);
  }
  for (const [x, w, h] of M.buc) { for (const d of [-w - 8, 0, w + 8]) assert.equal(SAN.dat(id, x + d), SAN.dat(id, x), `${id} bục ${x}: đất dưới bục phải phẳng`); assert(h >= 48 && h <= 310 && Math.abs(x) + w < 1390, `${id} bục ${x}: cao ${h}, ngoài tầm`); }
  assert(M.buc.some(b => b[2] < 60) && M.buc.some(b => b[2] >= 290), `${id}: phải có cả bục thấp và đỉnh tháp`);
  for (const [x, w, h] of M.buc) assert(h <= 160 || M.buc.some(([a, k, c]) => c >= 140 && h - c >= 50 && h - c <= 90 && Math.abs(a - x) - w - k < 60), `${id} bục ${x}: cao ${h}, không có tầng dưới để nhảy lên`);
  for (const [p, n] of M.layers) if (typeof n === 'string') { const [w, h] = size(n); assert(h === 255 && Math.abs(w - 402 - 1000 * p) <= 1, `${n}: cỡ ${w}x${h} không khớp hệ số trôi ${p}`); }
  if (!M.san) assert(size(id + '-san')[1] === 37 && size(id + '-bo')[1] === 24, id + ': vân đất sai cỡ');
}
const arena = fs.readFileSync(__dirname + '/arena.js', 'utf8'), at = arena.indexOf('const MAPS = ['); assert.deepEqual([...arena.slice(at, arena.indexOf('];', at)).matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]).sort(), Object.keys(SAN.WIDE).sort());
const credit = fs.readFileSync(dir + 'NGUON-ANH.txt', 'utf8'); for (const f of fs.readdirSync(__dirname + '/nen/goc')) assert(credit.includes(`| ${f.slice(0, -4)} |`), f + ': chưa ghi nguồn');
console.log('ok', Object.keys(SAN.WIDE).length, 'sàn');
