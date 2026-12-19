// Yumshoq fon musiqasi: WebAudio bilan "musiqa qutisi" + yumshoq akkordlar. Hech qanday fayl kerak emas.
let ctx = null, asosiy = null, taymer = null, yoniq = false, keyingi = 0, qadam = 0;

const akkordlar = [
  [60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67],
];
const kuy = [0, 2, 1, 3, 2, 1, 3, 2]; // akkord ichidagi tovushlar tartibi
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

function tayyorla() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  asosiy = ctx.createGain(); asosiy.gain.value = 0;
  const kech = ctx.createDelay(); kech.delayTime.value = 0.32;
  const fb = ctx.createGain(); fb.gain.value = 0.32;
  const filtr = ctx.createBiquadFilter(); filtr.type = 'lowpass'; filtr.frequency.value = 2600;
  asosiy.connect(filtr); filtr.connect(ctx.destination);
  filtr.connect(kech); kech.connect(fb); fb.connect(kech); kech.connect(ctx.destination);
}

function nota(m, t, uz, bal, tur = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tur; o.frequency.value = hz(m);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(bal, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + uz);
  o.connect(g); g.connect(asosiy); o.start(t); o.stop(t + uz + 0.05);
}

function pad(ak, t, uz) {
  ak.slice(0, 3).forEach((m) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hz(m - 12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.035, t + 0.8);
    g.gain.linearRampToValueAtTime(0, t + uz);
    o.connect(g); g.connect(asosiy); o.start(t); o.stop(t + uz + 0.1);
  });
}

function rejala() {
  const sur = 0.42;
  while (keyingi < ctx.currentTime + 0.6) {
    const ak = akkordlar[Math.floor(qadam / 8) % akkordlar.length];
    if (qadam % 8 === 0) pad(ak, keyingi, sur * 8.4);
    const m = ak[kuy[qadam % 8]] + 12;
    nota(m, keyingi, 1.6, 0.11);
    nota(m + 12, keyingi, 0.5, 0.025);
    keyingi += sur; qadam++;
  }
}

export function musiqaYoq(holat) {
  try {
    if (!ctx) tayyorla();
    if (ctx.state === 'suspended') ctx.resume();
    yoniq = holat;
    const t = ctx.currentTime;
    asosiy.gain.cancelScheduledValues(t);
    asosiy.gain.setValueAtTime(asosiy.gain.value, t);
    asosiy.gain.linearRampToValueAtTime(yoniq ? 0.9 : 0, t + 1.2);
    if (yoniq && !taymer) { keyingi = t + 0.1; taymer = setInterval(rejala, 120); }
    if (!yoniq && taymer) setTimeout(() => { if (!yoniq) { clearInterval(taymer); taymer = null; } }, 1300);
  } catch (e) { yoniq = false; }
  return yoniq;
}

export function musiqaYoniqmi() { return yoniq; }

// "Ha" bosilganda yaltiroq arpedjio
export function yaltiroq() {
  if (!ctx || !yoniq) return;
  const t = ctx.currentTime;
  [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => nota(m, t + i * 0.07, 1.2, 0.08));
}
