// Khung pixel của Nhật Minh, nét theo Duy Khương. Mọi hình được tô theo hàng điểm ảnh nên mép cứng, không khử răng cưa.
const $ = id => document.getElementById(id);
const W = 800, H = 450, GY = 412;
const main = $('c').getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
let g = main;
/* cỡ người trong sân: vẽ đầy đủ rồi thu mềm về còn khoảng 2/3, cùng kiểu với Minh Nhựt */
const SPRK = .70, HS = .81; // chuẩn chung: người cao khoảng 120 px, đầu cao khoảng 33 px
function blit(px, py, k = SPRK, dy = 0) { STYLE.blit(g, off, px, py, k, dy); } // chốt pixel chung: shared/style.js
const R = Math.PI / 180;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) ** 3;
const dir = (a, l) => [Math.sin(a * R) * l, Math.cos(a * R) * l]; // 0 độ là chỉ xuống, dương là ra trước
const plus = (p, v) => [p[0] + v[0], p[1] + v[1]];

function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(.5, r), 0, 6.284); g.fill(); }
function line(x0, y0, x1, y1, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function box(x, y, w, h, c, o = '#1a1024') { g.fillStyle = o; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
function pline(P, w, c) { // đường khối vuông cho hiệu ứng
  g.fillStyle = c;
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(3, w * .42)) || 1;
    for (let k = 0; k <= n; k++) g.fillRect(Math.round((lerp(x0, x1, k / n) - w / 2) / 2) * 2, Math.round((lerp(y0, y1, k / n) - w / 2) / 2) * 2, w, w);
  }
}

/* ---------- tô điểm ảnh ---------- */
const OUT = '#140f1a';
function scan(c, P, col, dx = 0, dy = 0) {
  c.fillStyle = col;
  const ys = P.map(p => p[1]), top = Math.floor(Math.min(...ys)), bot = Math.ceil(Math.max(...ys));
  for (let y = top; y <= bot; y++) {
    const q = y + .5, xs = [];
    for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; if ((y0 <= q) !== (y1 <= q)) xs.push(x0 + (q - y0) * (x1 - x0) / (y1 - y0)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) c.fillRect(a + dx, y + dy, b - a, 1); }
  }
}
const RING = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]];
function shapeP(c, P, col, edge = true) { if (edge) for (const [x, y] of RING) scan(c, P, OUT, x, y); scan(c, P, col); }
const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]);
function bar(a, b, wa, wb = wa) { // thanh thuôn, đầu tròn
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), P = [];
  for (let i = 0; i <= 6; i++) { const q = an + Math.PI / 2 + i / 6 * Math.PI; P.push([a[0] + Math.cos(q) * wa / 2, a[1] + Math.sin(q) * wa / 2]); }
  for (let i = 0; i <= 6; i++) { const q = an - Math.PI / 2 + i / 6 * Math.PI; P.push([b[0] + Math.cos(q) * wb / 2, b[1] + Math.sin(q) * wb / 2]); }
  return P;
}
function dots(c, pts, w, col) { c.fillStyle = col; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let k = 0; k <= n; k++) c.fillRect(Math.round(lerp(a[0], b[0], k / n) - w / 2), Math.round(lerp(a[1], b[1], k / n) - w / 2), w, w); } }

/* ---------- mảnh lấy từ khung của Duy Khương ---------- */
/* <parts> do build_parts.py sinh ra, đừng sửa tay */
const NP = {"head10":[2,2,62,58,24,48],"head11":[68,2,62,58,24,48],"head12":[134,2,62,58,24,48],"head20":[200,2,62,58,24,48],"head21":[266,2,62,58,24,48],"head22":[332,2,62,58,24,48],"torso":[2,64,44,74,20,69],"sleeve":[50,64,20,36,15,8],"fore":[74,64,28,34,19,7]};
const IMG = new Image();
IMG.src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZAAAACMCAYAAABS3P+YAAAOxklEQVR42u2dvatlVxmHJ5kMieDIeLzJQMbMNJFAIhLFQlCIjZa2ASsTIYX/gGA6BUEZTCPWlmkCQhoVhfwJIiSFWljZWVgKYY733bnv9Z0363Ov/b2eHyzOvefrnv3cvddz1sde+8YNQgghhBBCCCGEdJJnTw/OX773hbPcSlny7y759+AAB0LITBWGlrkPYq0olvp7cIADIWShCmOug9hXFFuvOOHQNwdCyMgKY6ouDH2P1N+AAxyQByEHE0jLQZ2qJPZWccKhTw7FG0UFAoeeOZQe2CVsSiuKPVaccOiLQ7YJ9eB0eyhjP/SeKxw4wKGmwig5wGveZ4uVBRzgUFxJ+GKfE6sI/OPfeeX+UPZSacABDrHP33Kgew57qzDgAIckFKkQ5APKwf3Db796XUnoAe9LrBKJPX8PlQYc4JDiUHKA13DYS4UBBzgUQ9HKIHXgt5StVhpwgEOOQ+iAbt3+vVWacOiQQ6yrwUKRb5m5jfv56699qqSeL++pZQuVBhzg0MIhVkm0cli7woADHLLmDPVf6885c6YghECFKgl/39Iw4ACHrXNYo8KAAxyqodiSanqV2LO2rFFpwAEOe+GwhUoTDn1yyDbL7ECoDvAsBWTtPnA49MMh1BVRM+NlbQ5TVRhwgMNkFYZaNGfTpSqJtVaxhMOxOdROr5xjIBQOcNhr/RD9lmkrCj/FbM5ZNn6qp5/aBgc4TM1hzDx9OMDh6BxG9efFpp3F+vhajGvf179faE40HOAwJ4cxlQYc4NBT/RDtnggN/sTA1IDMgYs9d41v3HCAQ+3ZvnCAQy/1Q/SbZmwef2pGQcisITil5o2B1PeZ81sGHOAQ41Db5w0HOByRQxKOnykQOyksB2zsoFLqNTrP2QKCAxzW4FBSScABDkflEO2uiJ2YIre2AolBCJ1lWWLlHCj7Gfz6SXCAwxoc9LPAAQ49cahqloXOhFQ4+nPOnilwoemg/h+g/xS9X3+eEg4c4AAHOMBhJJxYs8jazEKy30BTRd8397g1p/8HWFjaXJxjuhoc4AAHOMChYYpaaHDU2tN3Y9jiQXkLxxYKs+8bsrj/u6EpclNdTxgOcIADHOAwcq5/bpZBbOaAtZ7tG0ytLGnBxJ6v15MINfliC5jBAQ5wgAMcpucQBVMzb9lPF0sNFMWW4U4NAPnXxD5PaNXL1h0EDnCAAxzgUDmroPXEl5rpaB///qfJwSPf5xf6G9audjvGgIEDHOAABzg0zCoobZrVgvEbIlC0hAwbmrKWWn+p9aQZOMABDnCAw4Rg/B8OPZ6DGDtL2YIJwQmZtmQBv5ZvF3CAAxzgAIfGGQUhMDHz5qCEBnQ8lJxlcwYPfb5aOHCAAxzgAIcJBoRS9qyF4s/WlN8/evhmNZzaz1UDBg5wsH3csWud5L7RwQEOR64fiqek1ZZUE85aVYBoSYGJNdVyYMbOLoADHKZYphsOcDhy/ZCsMFoqjxQ8u2E1YEoBhU6Oaak44dAvh9pKAw5w6IFDtsIIXfNhqtICJQUo1Rwb078JBziEpmq2VBhwgMOR6ocooJIzLFugTAHGA5q6Pw8OcAhVHHNUGnCAw145NJ+i32rVOcBMdlIMHOBQufoqHODQI4fmNV7++Pbrjy0RXGpVKf65ORipmQqTNsfgAIcMh9w3UDjAoQcORRVGCszHf/rZ+d03vxWtZDyUEhOngITAz2FTOMABDnCAw8xgBMqHv3pjMGxqA3I2LQUTMuzc1zuGAxzgAAc4TAAmdCUthSPPPd25CDar7p6+WF1qXrf0Nww4wAEOcOidQ/WUtRAYsaqAkccuX379YR9dbpiWPYKBAxzgAAc4NACKXa7R/i5NLgHz3/ffPn/vu98cNsjD0I08/+OD8xC5TRR9Tcnr5gYDBzjsjsNl4ACHJTk0gRG7ykDRcGuM6s3qN8gXC8bfP9xGXreVHWQMh9wOEuITet3eObz87Gfh0HhcaLo/LjS9HxcLcmgCI1PUxK4C51EAzGOGtBt2BWiAZHaaqFkDr9nSDlLN4apcb0/JN4zIa+BwAA4cF837g6904fDBOgKphSODRLUHioKpOVD8a5YAMxuHq50j9HNqBwm9Zu8cYkyyB8qRODQeF/a26+PCVJ5dHxcLc2i2q/TvhcA86kggNRxC3yr8twbPIfaaPXPYUwtk68eF7cbq+ri4YtL9cbFWF1YKjgcjUGzzLFRSZq1qmi3c5w2HZTjk+npzLbHu9wfT3w2HM8fFShxGgbHT1MSuWjyY2ulppVPUtrKDwAEOa3BYY3IJHOAwKRydF+2BXJeGRcGk2CuD+QIHOMABDnDYBofRYPS5etZlrJmmRSCqje2tTneTn1/60ovrbjwc4AAHOMBhPJTSdfD1ebIxcrKMbaZFjXsFKPTcb3ztK5dAbm0CDBzgAAc4wKESSs2iYRaO2PXyLc5ffeWlpGUtsIevfX0oCkXeR+9bEw4c1uEgP//k1Zc/VdY+UNgf4MBxMcKs3rAh49ommtj17uk0/LMFlDS5pHgYFpQ8rjuF7hhb+4YBh+U4bPVAYX+AA8fFBP18qYEac9/51s2nhtvbz3zm/PffPYya9v6DF66fL2WrUOCwDIe9HCjsD3DguBgBp+RDe0CyE0iTTYz71ltvDNaVWzHxxenO+fOX5eJ0sXkgcFiew5ZZsD/AgeOiEk7NB9cNlY2/d+/583PPXZyfuPnkAEyK/Cz3yWN7AQIHOMABDnAYCWeq/sLNzFmGAxzgAAc4EEIIIYQQQgghhBBCCCGEEEIIIWTWlMwMWHu2wFY+z/N3Xjz7wh5ECOlWHn/55Q9GlaUqbfk7f/vwo/N//v2vZJn784gsQlccQyKEEASyQYGoPNYWSEweSIQQgkA2KBArj5RAJHNKJCcPJEIIQSAbEoiXR6lAppaIykMWQpOCRAghZMMCCckj14U1RyvkExncGtaqkcXPZDlmWfwMiRBCiBHI3TsPhoJAHheIrJKp6/nrJSflPikIhBDSjShCFasXiFaSexOIl8gU8rjzudvXVxTTy00qH7mNSQSBEEIOJQ8VROjCJ14gWrYmkJpWSKs8ZLzDy8NLRLu0vEgQCCHkkAKJScQ+XtoK2ZpArERaBSJS0EtOhm69ROQiMQiEENKdRPxjWjHmWiFHFIhU/nJhF3+9YtsS0d+9RKTL6/ItEAghpB+JyK1UgL4FsoZAUvKYWyBXFf+w7aGL3ue6shAIIaQ7iUiRyjAkkJRE1hBI6TjIOHncGkSQan2EBKK3Tz/zNPIghPQlEV98BSmVqpS1u6/mEoguiijXI7YD5yUCsYxk4B2BEEK6Fojt47cV5NYFMmYWlrY8ZBA8JQ5/n52tJicZynsgD0JI9wKR8s/f/jhY5l68cA2B6MmCodZFTBo6fVfEc/d0Qh6EEASSE4nGSmRKkSwlEO22euLmk9fjGFYe9x+8cD2VNzRgfuvmU9etDuRBCOlGHlIJh2Tx1/fOQ4kJxEcq6nd+8ZtJWyMts7BKBWK7rVQcoW4rEYiIwg+U61gH4iCEII+EQKxEUgKZqjWylEBEAqFuKysTu+6VFsRBCOlSHn94/89JgaS6sLSCtrHymGpsZG6B6LkeMuPKtzpEKKFZWHJi4Q3O7yCE9CyPWoFIVCD6uhKBtEhkCYH4RRK9ROy5INoykdYHM60IId3KQwVSIhF5rgpE4uWxNYGULucuArBTdv06VzIlV7u3bJeW/I5ACCEIpLAVogKRSjkkEH8lQHlOq0TmFEhoqRIvkGFJl9NpeJ5fUFFaLgiEENK9QGokomKIZSmBtFxQSgfORQq2+8qf72Gn6+r5IfqYTO1FIISQLuXhBVIikR99/9dZgfiWSItEWgUi2xgTiJ7z4Wdexda/EoFIl5Y+Jl1fCIQQgkBGSMS2SiT6nqHWx9ICUXmkBCItECsOP3hu5aJdWdoCkftogRBCEEimYq6Z5hvrvhorkTkFIicB6sC4nhzou650FpbKwwqFxRIJIQikomKu7eJaSyB2G3MCsetZ+UF0vV8EYlsrTOMlhCCQTMWc+z0mESlTSMSfs1IiEL+NMYHIsiQ6iG5bHPbaJ1JkrEPHPvR3FkwkhCCQSoGEip7/EerOmlIg/vOObX1YiUgrQiSiM61st5VdKFGkoffTdUUI6V4eKYHoYHhJsScQzi0QW1rk4SVy+eP1yYK2RSLikMc/WW33xjBzC3kQQhDIDALJSUTvm0Ig/jPWysNKRIp0U0nRhRLlZz1Z0Bb2JkIIAsl0YZVKRAQSa4XoNF8/M2sqgViRjBXI4y2R/xfpqpKWB9IghCCQhQTiJbKEQFrk4VsitDgIIaRRICqR3EB6bBHF0KC6Sql2Kq+WueRBCCFkgwLRKb1jBRKTiZcK8iCEkJ0JJDQTy7dARCK2S4zKnhBCDi6Q0vNB7Lkgue4rBEIIIQeQyBwCiV2QaqrL3BJCCNmJQErHQVKLK9L6IIQQBFK8yKJ/DwRCCCGdCcRKxIshdo2QlGwQCCGEdCiQ3Cq8cptrrSAQQgjptAWSu5hUaCowAiGEkA4FIs/LXUjKngeSEgjyIISQjgTixzdyYx1+PS27Gi8CIYSQg0ik9JroepXBkkFyKxEEQgghnQukVByhVggCIYSQDgVS0mWFQAghBIFMJhBbEAghhHQukDHyQCCEENKhQKaQBwIhhBAE0iwQ5EEIIQeSSE4g9mqCtcV3hyEQQgjpSCB2javUUu6hy9oiEEII6Vwgua6smEBYRJEQQjoVSI1EcuMk8jgCIYSQjgSSWoEXgRBCSKcCKVnGpKRLy6/GSxcWIYQgkKJL1+am+upjCIQQQg4skBKR+KsQxpZ71/dCIIQQcmCB6JiI7bqqEUnqErd0YRFCSActEH/52djAui05iejJiAiEEEIOLJDQNcy9NELngZSs4ItACCHk4AJRiYREEjuRsOR5CIQQQjoQiBVJiUCQCCGEdCSQqYoKpOS5CIQQQnYukNQU3poi4qh5PgIhhBAEgkAIIQSBIBBCCCEIhBBCyB4EUlsQCCGEHEAiaxTIE0IIIYQQQgghhBBCCCFkRP4HvnFk85HeFN4AAAAASUVORK5CYII=";
/* </parts> */
const HW = 62, HH = 58; // khung đầu, dùng cả cho cảnh cận mặt
const HEADS = { 1: [], 2: [] };
for (const f of [1, 2]) for (const e of [0, 1, 2]) HEADS[f][e] = Object.assign(document.createElement('canvas'), { width: HW, height: HH });
IMG.addEventListener('load', () => { for (const f of [1, 2]) for (const e of [0, 1, 2]) { const q = NP['head' + f + e]; HEADS[f][e].getContext('2d').drawImage(IMG, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); } });
const SKIN = '#eea872', SKIN_D = '#c98256', SKIN_DD = '#9c5a3c', SKIN_H = '#ffc996';
// dán mảnh tại (x, y), xoay rot độ quanh điểm gốc của mảnh
function bit(n, x, y, rot = 0) { const q = NP[n]; sctx.save(); sctx.translate(Math.round(x), Math.round(y)); sctx.rotate(rot * R); sctx.drawImage(IMG, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); sctx.restore(); }

/* ---------- thân ---------- */
const IDLE = { x: 0, y: 0, rot: 0, torso: 6, head: 0, aB: -72, fB: -30, aF: 46, fF: 80, tL: -24, kL: -34, tR: 33, kR: 5, al: 1, sw: 0, eye: 0, n: 52, m: 8, g: 0 };
const LOW_W = 360, LOW_H = 460, SX = 180, SY = 432; // gốc chân trong khung
const spr = document.createElement('canvas'); spr.width = LOW_W; spr.height = LOW_H;
const sctx = spr.getContext('2d');
const PANT = '#24202e', PANT_D = '#16131c', PANT_H = '#433d55', SHIRT = '#f6f2ea', SHIRT_D = '#cbc4c6', SHIRT_DD = '#a39caa', INK = '#17101f', VIO = '#8b4fe0', VIO_H = '#d2adff';
let SPOTS = [];

const fillP = (P, col, edge = true) => { if (edge) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) scan(sctx, P, OUT, x, y); scan(sctx, P, col); };
// chi tô ba sắc độ: nền, dải tối phía sau, vệt sáng phía trước
function limb(a, b, wa, wb, base, dark, light, edge = true) {
  fillP(bar(a, b, wa, wb), base, edge);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx > 0 || nx === 0 && ny < 0) { nx = -nx; ny = -ny; }
  const off = (p, w, k) => [p[0] + nx * w * k, p[1] + ny * w * k], mid = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  scan(sctx, [off(a, wa, .18), off(b, wb, .18), off(b, wb, .46), off(a, wa, .46)], dark);
  dots(sctx, [off(mid(.18), wa, -.24), off(mid(.75), wb, -.24)], 1, light);
}
const TROUSER = { 1: ['#100e15', '#1a1722', '#26222f', '#37324a', '#4b4562'], 2: ['#1c1927', '#2b2739', '#3e3855', '#575075', '#7a719e'] };
// quần ống suông: một ống liền từ hông tới giày, có nếp gối và lai
function trouser(hip, knee, foot, L, form) {
  const C = TROUSER[form === 2 ? 2 : 1], base = C[L ? 1 : 2], dark = C[L ? 0 : 1], lite = C[L ? 2 : 4];
  const A = bar(hip, knee, 19, 16), B = bar(knee, foot, 16, 18);
  for (const P of [A, B]) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]) scan(sctx, P, OUT, x, y);
  scan(sctx, A, base); scan(sctx, B, base);
  const shade = (a, b, wa, wb) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx > 0 || nx === 0 && ny < 0) { nx = -nx; ny = -ny; }
    const off = (p, w, q) => [p[0] + nx * w * q, p[1] + ny * w * q], mid = q => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
    scan(sctx, [off(a, wa, .12), off(b, wb, .12), off(b, wb, .5), off(a, wa, .5)], dark);
    scan(sctx, [off(a, wa, .36), off(b, wb, .36), off(b, wb, .5), off(a, wa, .5)], C[0]);
    dots(sctx, [off(mid(.12), wa, -.22), off(mid(.9), wb, -.22)], 1, lite); dots(sctx, [off(mid(.3), wa, -.04), off(mid(.8), wb, -.04)], 1, C[3]);
  };
  shade(hip, knee, 19, 16); shade(knee, foot, 16, 18);
  const ln = Math.hypot(foot[0] - knee[0], foot[1] - knee[1]) || 1, dk = [(foot[0] - knee[0]) / ln, (foot[1] - knee[1]) / ln], nrm = [dk[1], -dk[0]];
  for (const [o, len] of [[-5, 6], [-1, 8], [4, 5]]) { const s0 = plus(knee, [nrm[0] * o, nrm[1] * o - 1]); dots(sctx, [s0, plus(s0, [dk[0] * len, dk[1] * len])], 1, C[0]); } // nếp gối
  const hem = plus(foot, [-dk[0] * 6, -dk[1] * 6]);
  dots(sctx, [plus(hem, [nrm[0] * -8, nrm[1] * -8]), plus(hem, [nrm[0] * 8, nrm[1] * 8])], 2, C[0]); dots(sctx, [plus(hem, [nrm[0] * -7, nrm[1] * -7 + 2]), plus(hem, [nrm[0] * 7, nrm[1] * 7 + 2])], 1, lite); // lai quần
}
function leg(hip, t, k, side, form) {
  const knee = plus(hip, dir(t, 35)), foot = plus(knee, dir(k, 34)), L = side === 'L';
  trouser(hip, knee, foot, L, form);
  fillP([plus(foot, [-9, -4]), plus(foot, [5, -5]), plus(foot, [10, -1]), plus(foot, [17, 1]), plus(foot, [18, 7]), plus(foot, [-9, 7])], '#17131d');
  scan(sctx, [plus(foot, [-9, 4]), plus(foot, [18, 4]), plus(foot, [18, 6]), plus(foot, [-9, 6])], '#57505f'); dots(sctx, [plus(foot, [3, -3]), plus(foot, [12, 1])], 1, '#8a8398');
}
function arm(sh, a, f, form, w, held) {
  const el = plus(sh, dir(a, 23)), hand = plus(el, dir(f, 22));
  if (form !== 1) limb(sh, el, w, w - 2, SKIN, SKIN_D, SKIN_H);
  else { limb(sh, el, w + 1, w - 1, SHIRT_D, SHIRT_DD, SHIRT); limb(el, hand, w - 2, w - 5, SKIN, SKIN_D, SKIN_H); } // ống lót cho tay liền thân
  if (held) held(hand); // côn vẽ trước để bàn tay nắm đè lên
  bit('fore', el[0], el[1], -34 - f);
  if (form === 1) bit('sleeve', sh[0], sh[1], -28 - a);
  return hand;
}
function fist(h) {
  fillP(oval(h[0], h[1], 6, 5.5, 12), SKIN); scan(sctx, oval(h[0] - 1.5, h[1] + 2, 3.5, 2.5, 8), SKIN_D);
  for (const k of [-2, 1, 4]) dots(sctx, [[h[0] + k, h[1] - 1], [h[0] + k, h[1] + 2]], 1, SKIN_DD); dots(sctx, [[h[0] - 2, h[1] - 3], [h[0] + 3, h[1] - 3]], 1, SKIN_H);
}
// côn nhị khúc: thanh gỗ mun, bịt bạc, xích mắt
function stick(a, b) {
  fillP(bar(a, b, 6, 6), '#33212a');
  const at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], n = [(a[1] - b[1]) / 26, (b[0] - a[0]) / 26];
  dots(sctx, [plus(at(.14), n), plus(at(.86), n)], 1, '#8a626d');
  for (const t of [.34, .5, .66]) dots(sctx, [at(t), plus(at(t), [1, 1])], 2, '#160c12');
  for (const [p, q] of [[0, .1], [.9, 1]]) { scan(sctx, bar(at(p), at(q), 6), '#b9bfce'); dots(sctx, [at(p), at(q)], 1, '#ffffff'); }
}
function chainLinks(a, b, sag) {
  const n = 7;
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag; fillP(oval(x, y, i % 2 ? 2.4 : 1.5, i % 2 ? 1.5 : 2.4, 8), '#d5d9e6'); sctx.fillStyle = '#6f7486'; sctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
}
const mid360 = (a, b, k) => a + (((b - a) % 360 + 540) % 360 - 180) * k; // trộn góc theo đường ngắn
// n: góc thanh đang cầm, m: góc thanh văng theo (có quán tính), g: độ căng xích
function nunPoints(hand, p) {
  const tail = plus(hand, dir(p.n + 180, 9)), e = plus(hand, dir(p.n, 21)), b = plus(e, dir(mid360(p.n, p.m, .5), 9 + 4 * p.g)), tip = plus(b, dir(p.m, 29));
  return { tail, e, b, tip };
}
function handPos(p, form) { // vị trí nắm tay trước, gốc ở chân (dùng cho vệt mực)
  const drop = Math.max(Math.cos(p.tL * R) * 35 + Math.cos(p.kL * R) * 34, Math.cos(p.tR * R) * 35 + Math.cos(p.kR * R) * 34);
  const u = [Math.sin(p.torso * R), -Math.cos(p.torso * R)], n = [-u[1], u[0]], side = form === 2 ? -15 : -10;
  const sh = [p.x + u[0] * 46.2 + n[0] * side, -7 - drop + p.y + u[1] * 46.2 + n[1] * side];
  return plus(plus(sh, dir(p.aF, 23)), dir(p.fF, 22)); // khớp chiều dài tay trong arm()
}
function nunchaku(hand, p, form, t) {
  const { tail, e, b, tip } = nunPoints(hand, p), sag = (1 - p.g) * 3;
  stick(tail, e);
  if (p.ch) { // xích và thanh sau lấy từ mô phỏng trong Actor.rope()
    const P = p.ch.pts.map(([x, y]) => [hand[0] + x, hand[1] + y]);
    for (let i = 0; i < 4; i++) if (form !== 2) { const [a, c] = [P[i], P[i + 1]]; for (const u of [.25, .75]) { const x = lerp(a[0], c[0], u), y = lerp(a[1], c[1], u), tall = u < .5 === i % 2 > 0; fillP(oval(x, y, tall ? 1.5 : 2.4, tall ? 2.4 : 1.5, 8), '#d5d9e6'); } }
    if (form === 2) { dots(sctx, P.slice(0, 5), 4, '#050208'); dots(sctx, P.slice(0, 5), 1, t % 6 < 3 ? VIO_H : VIO); }
    return stick(P[4], P[5]);
  }
  if (form !== 2) chainLinks(e, b, sag); else { const m = [(e[0] + b[0]) / 2, (e[1] + b[1]) / 2 + sag]; dots(sctx, [e, m, b], 4, '#050208'); dots(sctx, [e, m, b], 1, t % 6 < 3 ? VIO_H : VIO); }
  stick(b, tip);
}
function hole(x, y, r, t, seed = 0) { // lỗ xoáy đen, viền vảy rồng sôi sục
  const rim = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283 + t / 26 + seed, k = i % 2 ? r + 1.5 + Math.sin(t / 4 + i * 2) * .7 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
  scan(sctx, rim, '#06030a'); scan(sctx, oval(x, y, r * .86), '#4a1d8f'); scan(sctx, oval(x, y, r * .66), '#000000');
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 9; i++) { const a = i * .55 - t / 5 + arm * 3.14 + seed, q = r * .8 * (1 - i / 11); sctx.fillStyle = i < 4 ? VIO_H : VIO; sctx.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q), 1, 1); }
  for (let i = 0; i < 3; i++) { const u = 1 - ((t * 2 + i * 13 + seed * 9) % 30) / 30, a = i * 2.1 + seed * 3; sctx.fillStyle = VIO_H; sctx.fillRect(Math.round(x + Math.cos(a) * r * (1 + u)), Math.round(y + Math.sin(a) * r * (1 + u)), 2, 2); }
}

// opt.bare: cởi trần dù đang ở số liệu dạng 1 (dùng cho cảnh chuyển dạng)
function pixelBody(p, form, tint, holes = {}, t = 0, opt = {}) {
  sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, LOW_W, LOW_H); sctx.imageSmoothingEnabled = false;
  const drop = Math.max(Math.cos(p.tL * R) * 35 + Math.cos(p.kL * R) * 34, Math.cos(p.tR * R) * 35 + Math.cos(p.kR * R) * 34);
  const hip = [SX + p.x, SY - 7 - (p.rot ? 66 : drop) + p.y];
  if (p.rot) { sctx.translate(...hip); sctx.rotate(p.rot * R); sctx.translate(-hip[0], -hip[1]); }
  const u = [Math.sin(p.torso * R), -Math.cos(p.torso * R)], n = [-u[1], u[0]];
  const at = (h, side) => [hip[0] + u[0] * h * 1.1 + n[0] * side, hip[1] + u[1] * h * 1.1 + n[1] * side];
  const neck = at(53, 2), shB = at(43, -4), shF = at(42, form === 2 ? -15 : -10);
  const clothed = form === 1 && !opt.bare, f = clothed ? 1 : 2;
  arm(shB, p.aB, p.fB, f, 11);
  leg(plus(hip, [-6, 0]), p.tL, p.kL, 'L', form);
  leg(plus(hip, [6, 0]), p.tR, p.kR, 'R', form);
  limb(at(46, 0), at(56, 2), 13, 12, SKIN_D, SKIN_DD, SKIN);                                      // cổ
  if (clothed) {
    const q = at(0, 0); bit('torso', q[0], q[1], p.torso);
  } else {
    fillP([at(0, -12), at(10, -10), at(24, -13), at(36, -20), at(46, -18), at(53, -5), at(53, 9), at(45, 18), at(36, 18), at(30, 13), at(16, 10), at(0, 12)], SKIN);
    scan(sctx, [at(0, -12), at(10, -10), at(24, -13), at(36, -20), at(44, -17), at(33, -13), at(22, -7), at(0, -6)], SKIN_D);
    scan(sctx, [at(35, -6), at(33, 4), at(36, 15), at(31, 11), at(32, -3)], SKIN_D); dots(sctx, [at(35, -8), at(33, 3), at(37, 16)], 1, SKIN_DD); // cơ ngực
    dots(sctx, [at(32, 4), at(2, 3)], 1, SKIN_DD); for (const h of [24, 16, 9]) { dots(sctx, [at(h, -3), at(h - 1, 2)], 1, SKIN_DD); dots(sctx, [at(h - 1, 6), at(h, 9)], 1, SKIN_DD); }
    dots(sctx, [at(44, -4), at(46, 3), at(44, 12)], 1, SKIN_H); dots(sctx, [at(50, -2), at(47, 4), at(50, 10)], 1, SKIN_DD); dots(sctx, [at(41, -13), at(44, -9)], 2, SKIN_H);
  }
  fillP([at(4, -10), at(4, 10), at(-3, 10), at(-3, -10)], PANT_D); dots(sctx, [at(3, -9), at(3, 9)], 1, PANT_H); dots(sctx, [at(0, 4), at(0, 6)], 3, '#cfd3de');
  SPOTS = [];
  const mark = (type, pos, r) => SPOTS.push({ type, x: pos[0], y: pos[1], r });
  mark('mid', at(36, 7), 5.5); mark('high', at(45, -13), 4.5); mark('low', at(15, -4), 4.5); mark('arm', plus(shF, dir(p.aF, 14)), 3);
  mark('mid', at(25, -7), 3.5); mark('low', at(7, 6), 3); mark('high', at(46, 14), 3); mark('arm', plus(plus(shF, dir(p.aF, 23)), dir(p.fF, 9)), 2.5);
  SPOTS.forEach((s, i) => { if (s.type !== 'arm' && holes[s.type]) hole(s.x, s.y, s.r, t, i); });
  sctx.save(); sctx.translate(Math.round(neck[0]), Math.round(neck[1])); sctx.rotate((p.torso * .35 + p.head) * R);
  const eye = opt.eye ?? Math.round(p.eye); const hq = NP.head10; sctx.scale(HS, HS); sctx.drawImage(HEADS[form === 2 ? 2 : 1][eye] || HEADS[1][0], 1 - hq[4], -6 - hq[5]); sctx.restore();
  arm(shF, p.aF, p.fF, f, 12, opt.unarmed ? null : h => nunchaku(h, p, form, t));
  SPOTS.forEach((s, i) => { if (s.type === 'arm' && holes.arm) hole(s.x, s.y, s.r, t, i); });
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tint) { sctx.globalCompositeOperation = 'source-atop'; sctx.fillStyle = tint; sctx.fillRect(0, 0, LOW_W, LOW_H); sctx.globalCompositeOperation = 'source-over'; }
  return spr;
}
