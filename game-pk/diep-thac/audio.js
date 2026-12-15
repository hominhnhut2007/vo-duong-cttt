// Âm thanh: giọng quát thu sẵn (voice.js) và tiếng động tạo bằng code.
let AC = null, OUT_ = null, muted = false, talking = null;
const CLIPS = {};
function audioOn() { // trình duyệt chỉ cho phát tiếng sau khi người chơi bấm phím hoặc chuột
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  AC = new (window.AudioContext || window.webkitAudioContext)();
  OUT_ = AC.createGain(); OUT_.gain.value = muted ? 0 : .8; OUT_.connect(AC.destination);
  for (const k in VOICE) AC.decodeAudioData(Uint8Array.from(atob(VOICE[k]), c => c.charCodeAt(0)).buffer).then(b => { CLIPS[k] = b; });
}
addEventListener('pointerdown', audioOn, true); addEventListener('keydown', audioOn, true);
const soundReady = () => AC && AC.state === 'running' && !muted;
function setMute(m) { muted = m; if (OUT_) OUT_.gain.value = m ? 0 : .8; if (m && window.speechSynthesis) speechSynthesis.cancel(); }

// Quát một câu. overlap: để các câu chồng lên nhau; mặc định câu mới ngắt câu cũ.
function voice(s, overlap) {
  if (!soundReady()) return;
  const rate = (slow ? .7 : 1) * rnd(.97, 1.05);
  if (!CLIPS[s]) { // câu mới thêm, chưa thu: nhờ giọng tiếng Việt của máy đọc tạm
    const v = !VOICE[s] && window.speechSynthesis && speechSynthesis.getVoices().find(q => q.lang.startsWith('vi')); if (!v) return;
    const u = new SpeechSynthesisUtterance(s.toLowerCase()); u.voice = v; u.lang = v.lang; u.rate = 1.5; u.pitch = .7; speechSynthesis.cancel(); speechSynthesis.speak(u); return;
  }
  const t = AC.currentTime, n = AC.createBufferSource(), k = AC.createGain(); n.buffer = CLIPS[s]; n.playbackRate.value = rate;
  if (!overlap && talking) { talking.k.gain.setTargetAtTime(0, t, .015); talking.n.stop(t + .09); }
  k.gain.value = overlap ? .8 : 1; n.connect(k).connect(OUT_); n.start(t); const me_ = { n, k }; n.onended = () => { if (talking === me_) talking = null; }; talking = me_;
}

function noise(dur, f0, f1, vol, q = 1) {
  const t = AC.currentTime, b = AC.createBuffer(1, AC.sampleRate * dur | 0, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = AC.createBufferSource(), f = AC.createBiquadFilter(), k = AC.createGain(); n.buffer = b; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); k.gain.setValueAtTime(vol, t); k.gain.exponentialRampToValueAtTime(.001, t + dur);
  n.connect(f).connect(k).connect(OUT_); n.start(t);
}
function tone(type, f0, f1, dur, vol) {
  const t = AC.currentTime, o = AC.createOscillator(), k = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  k.gain.setValueAtTime(vol, t); k.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(k).connect(OUT_); o.start(t); o.stop(t + dur);
}
function sfx(n) {
  if (!soundReady()) return;
  if (n === 'yell') noise(.16, 700, 2600, .16); // bong bóng bật ra
  if (n === 'yellBig') { noise(.28, 400, 2200, .26); tone('sawtooth', 170, 60, .24, .12); }
  if (n === 'rev') tone('sawtooth', 70, 210, .3, .07); // xe quay đầu
  if (n === 'phut') { tone('sine', 420, 110, .13, .4); noise(.12, 900, 250, .4); }
  if (n === 'pop') { tone('sine', 180, 640, .07, .35); noise(.14, 2600, 700, .3); }
  if (n === 'bonk') { tone('square', 340, 90, .11, .16); noise(.08, 1800, 500, .3); } // câu chửi đập trúng mặt
  if (n === 'bonkBig') { tone('square', 240, 45, .26, .26); noise(.2, 1400, 200, .45); }
}
