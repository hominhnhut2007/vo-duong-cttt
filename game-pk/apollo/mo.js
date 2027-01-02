/* Lên dạng 2. Hình thái nào thì có cảnh biến hình riêng: Thần Giáo ở nhat-canh.js, Hải Thần ở hai-canh.js. */
function transform() {
  if (cut || me.form === 2 || over) return; const r = route(); if (!r) return say('Thanh Giận chưa đầy', 60);
  me.ctx = 0; me.alt = me.vy = 0; me.pose = { ...me.pose, x: 0 }; me.play('idle'); fx = []; buf = null; stop = 0; cam.t = 0; me.away = 0;
  cut = { t: 0, from: { ...IDLES[1], ...me.pose } };
  if (Math.abs(dm.x - me.x) < 170) { dm.x = clamp(me.x + 190 * me.face, 70, W - 70); if (Math.abs(dm.x - me.x) < 130) me.x = clamp(dm.x - 190 * me.face, 70, W - 70); }
  dinhHinh(); // ít máu hơn địch thì ra Hải Thần (hai-canh.js)
}
const LAUGHP = { torso: -14, head: -12, aF: 40, fF: 126, aB: 30, fB: 116, laugh: 1 }, KNEEL = { torso: 26, head: -12, ...CROUCH, aB: 32, fB: 44, axA: -2, hai: 22 };
const cutPose = t => cut.hai ? haiPose(t) : nhatPose(t), cutStep = () => cut.hai ? haiStep() : nhatStep(), cutDraw = () => cut.hai ? haiDraw() : nhatDraw(); // dáng thật trên sân, nhịp và hình của cảnh
function goForm2() { me.form = 2; me.ctx = 100; me.heat = 0; me.lau = 0; me.laughT = 0; me.hitAt = T; theme(2); me.pose = { ...IDLES[2] }; me.play('idle'); }
function cutBack() { }
