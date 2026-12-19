// Namuna rasmlar (haqiqiy rasm yuklanmaguncha) va mushuk chizmasi.

export function yurak(c, x, y, s, rang) {
  c.save(); c.translate(x, y); c.scale(s / 30, s / 30);
  c.beginPath();
  c.moveTo(0, 10);
  c.bezierCurveTo(-2, 7, -15, 0, -15, -8);
  c.bezierCurveTo(-15, -15, -8, -19, -3, -16);
  c.bezierCurveTo(-1, -15, 0, -13, 0, -11);
  c.bezierCurveTo(0, -13, 1, -15, 3, -16);
  c.bezierCurveTo(8, -19, 15, -15, 15, -8);
  c.bezierCurveTo(15, 0, 2, 7, 0, 10);
  c.closePath();
  if (rang) c.fillStyle = rang;
  c.fill(); c.restore();
}

function grad(c, w, h, ranglar) {
  const g = c.createLinearGradient(0, 0, 0, h);
  ranglar.forEach((r, i) => g.addColorStop(i / (ranglar.length - 1), r));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

// Odamcha silueti: x markaz, y oyoq, h bo'yi
function odam(c, x, y, h, rang, qiz, qadam = 0) {
  const k = h / 100;
  c.fillStyle = rang;
  c.beginPath(); c.arc(x, y - 88 * k, 10 * k, 0, Math.PI * 2); c.fill();
  if (qiz) { c.beginPath(); c.ellipse(x, y - 78 * k, 11 * k, 16 * k, 0, 0, Math.PI * 2); c.fill(); }
  c.beginPath();
  c.moveTo(x - 12 * k, y - 74 * k); c.quadraticCurveTo(x, y - 80 * k, x + 12 * k, y - 74 * k);
  c.lineTo(x + (qiz ? 13 : 10) * k, y - 40 * k); c.lineTo(x - (qiz ? 13 : 10) * k, y - 40 * k); c.closePath(); c.fill();
  c.lineCap = 'round'; c.strokeStyle = rang; c.lineWidth = 8 * k;
  c.beginPath(); c.moveTo(x - 5 * k, y - 42 * k); c.lineTo(x - 6 * k - qadam * k, y - 2 * k);
  c.moveTo(x + 5 * k, y - 42 * k); c.lineTo(x + 6 * k + qadam * k, y - 2 * k); c.stroke();
}

function yulduzlar(c, w, h, n, seed) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.4 + r() * 0.6; c.fillStyle = '#fff';
    c.beginPath(); c.arc(r() * w, r() * h * 0.7, r() * 1.8 + 0.4, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

const sahnalar = [
  // 0 Quyosh botishi
  (c, w, h) => {
    grad(c, w, h, ['#f6b98f', '#ee8f9b', '#8a5d8f']);
    c.fillStyle = 'rgba(255,236,200,.95)'; c.beginPath(); c.arc(w * .5, h * .58, w * .2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#6a4772'; c.fillRect(0, h * .66, w, h);
    c.fillStyle = 'rgba(255,220,190,.35)'; for (let i = 0; i < 6; i++) c.fillRect(w * (.32 + i * .02), h * (.68 + i * .03), w * (.36 - i * .04), 3);
    odam(c, w * .43, h * .8, h * .32, '#3a2639', false);
    odam(c, w * .56, h * .8, h * .29, '#3a2639', true);
    yurak(c, w * .5, h * .3, w * .14, '#fff3f0');
  },
  // 1 Qo'lma-qo'l
  (c, w, h) => {
    grad(c, w, h, ['#fde3e3', '#f2b2bf', '#e2899f']);
    c.globalAlpha = .35; yurak(c, w * .5, h * .5, w * .95, '#fff'); c.globalAlpha = 1;
    odam(c, w * .36, h * .86, h * .5, '#7c2f4a', false, 3);
    odam(c, w * .64, h * .86, h * .46, '#7c2f4a', true, 3);
    c.strokeStyle = '#7c2f4a'; c.lineWidth = w * .03; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w * .4, h * .55); c.quadraticCurveTo(w * .5, h * .66, w * .6, h * .56); c.stroke();
    yurak(c, w * .5, h * .7, w * .08, '#fff');
  },
  // 2 Kechki sayr
  (c, w, h) => {
    grad(c, w, h, ['#1f2547', '#4a3f74', '#8d5f8a']);
    yulduzlar(c, w, h, 60, 7);
    c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(w * .74, h * .2, w * .09, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2b2447';
    [[.0, .52, .14], [.13, .44, .12], [.24, .56, .1], [.33, .4, .13], [.5, .5, .12], [.6, .36, .1], [.7, .48, .15], [.86, .42, .14]]
      .forEach(([x, y, bw]) => c.fillRect(w * x, h * y, w * bw, h));
    c.fillStyle = 'rgba(255,214,140,.7)';
    for (let i = 0; i < 26; i++) c.fillRect(w * ((i * 37) % 100) / 100, h * (.46 + ((i * 13) % 30) / 100), 4, 6);
    c.fillStyle = '#1a1530'; c.fillRect(0, h * .82, w, h);
    const g = c.createRadialGradient(w * .2, h * .6, 2, w * .2, h * .6, w * .3);
    g.addColorStop(0, 'rgba(255,220,150,.55)'); g.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#120f22'; c.fillRect(w * .195, h * .6, 4, h * .22);
    odam(c, w * .52, h * .84, h * .26, '#120f22', false, 4);
    odam(c, w * .62, h * .84, h * .24, '#120f22', true, 4);
  },
  // 3 Sovg'a
  (c, w, h) => {
    grad(c, w, h, ['#fff0e2', '#f8cdb9', '#ef9fa0']);
    c.fillStyle = '#d4475f'; c.fillRect(w * .26, h * .5, w * .48, h * .3);
    c.fillStyle = '#e45a72'; c.fillRect(w * .22, h * .42, w * .56, h * .1);
    c.fillStyle = '#f4c45c'; c.fillRect(w * .47, h * .42, w * .06, h * .38);
    c.beginPath(); c.ellipse(w * .42, h * .39, w * .09, h * .045, -.5, 0, Math.PI * 2);
    c.ellipse(w * .58, h * .39, w * .09, h * .045, .5, 0, Math.PI * 2); c.fill();
    [[.2, .22, .07], [.78, .18, .09], [.68, .3, .05], [.3, .3, .05]].forEach(([x, y, s]) => yurak(c, w * x, h * y, w * s, '#fff'));
  },
  // 4 Qahva
  (c, w, h) => {
    grad(c, w, h, ['#f4e7d6', '#e3cbb0', '#c8a283']);
    c.fillStyle = '#8b5e44'; c.fillRect(0, h * .72, w, h);
    const piyola = (x, r) => {
      c.fillStyle = '#fffaf3'; c.beginPath(); c.moveTo(x - w * .13, h * .52); c.lineTo(x + w * .13, h * .52);
      c.quadraticCurveTo(x + w * .12, h * .74, x, h * .74); c.quadraticCurveTo(x - w * .12, h * .74, x - w * .13, h * .52); c.fill();
      c.strokeStyle = '#fffaf3'; c.lineWidth = w * .025; c.beginPath(); c.arc(x + r * w * .14, h * .6, w * .045, -1.4, 1.4, r < 0); c.stroke();
      c.fillStyle = '#6b3f2a'; c.beginPath(); c.ellipse(x, h * .52, w * .13, h * .02, 0, 0, Math.PI * 2); c.fill();
    };
    piyola(w * .32, -1); piyola(w * .68, 1);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w * .34, h * .48); c.bezierCurveTo(w * .3, h * .4, w * .44, h * .36, w * .5, h * .3);
    c.moveTo(w * .66, h * .48); c.bezierCurveTo(w * .7, h * .4, w * .56, h * .36, w * .5, h * .3); c.stroke();
    yurak(c, w * .5, h * .24, w * .12, '#d9466d');
  },
  // 5 Uzoq masofa
  (c, w, h) => {
    grad(c, w, h, ['#cfe4f2', '#e8dcec', '#f6cfdc']);
    const uy = (x, rang) => {
      c.fillStyle = rang; c.fillRect(x - w * .1, h * .62, w * .2, h * .16);
      c.beginPath(); c.moveTo(x - w * .13, h * .63); c.lineTo(x, h * .52); c.lineTo(x + w * .13, h * .63); c.fill();
      c.fillStyle = '#ffe7a8'; c.fillRect(x - w * .03, h * .66, w * .06, h * .05);
    };
    c.fillStyle = '#9cc4a8'; c.fillRect(0, h * .78, w, h);
    uy(w * .2, '#6d7fb0'); uy(w * .8, '#b06d8a');
    c.setLineDash([6, 8]); c.strokeStyle = '#d9466d'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(w * .2, h * .5); c.quadraticCurveTo(w * .5, h * .05, w * .8, h * .5); c.stroke(); c.setLineDash([]);
    yurak(c, w * .5, h * .3, w * .14, '#d9466d');
  },
  // 6 Yulduzlar ostida
  (c, w, h) => {
    grad(c, w, h, ['#0d1433', '#2a2458', '#5a3d6e']);
    yulduzlar(c, w, h, 120, 3);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(w * .72, h * .12); c.lineTo(w * .52, h * .24); c.stroke();
    c.fillStyle = '#17122b'; c.beginPath(); c.moveTo(0, h * .8); c.quadraticCurveTo(w * .5, h * .58, w, h * .8); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    odam(c, w * .46, h * .7, h * .2, '#17122b', false);
    odam(c, w * .55, h * .7, h * .18, '#17122b', true);
    c.globalAlpha = .9; yurak(c, w * .5, h * .46, w * .06, '#ff9fb8'); c.globalAlpha = 1;
  },
  // 7 Uzuklar
  (c, w, h) => {
    grad(c, w, h, ['#fbf3ea', '#f0dccd', '#e2c0b0']);
    c.lineWidth = w * .045;
    const g1 = c.createLinearGradient(0, h * .4, w, h * .6);
    g1.addColorStop(0, '#c99a3e'); g1.addColorStop(.5, '#f7dc8a'); g1.addColorStop(1, '#b8862e');
    c.strokeStyle = g1;
    c.beginPath(); c.arc(w * .41, h * .55, w * .16, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(w * .59, h * .55, w * .16, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#eaf6ff'; c.beginPath(); c.moveTo(w * .59, h * .29); c.lineTo(w * .64, h * .34); c.lineTo(w * .59, h * .4); c.lineTo(w * .54, h * .34); c.fill();
    c.fillStyle = '#fff'; [[.25, .25], [.8, .3], [.72, .8], [.22, .78]].forEach(([x, y]) => { c.beginPath(); c.arc(w * x, h * y, 3, 0, 7); c.fill(); });
  },
];

export function namunaChiz(c, w, h, i) {
  sahnalar[i % sahnalar.length](c, w, h);
  // Yumshoq "foto" donadorligi
  const g = c.createRadialGradient(w / 2, h / 2, w * .3, w / 2, h / 2, w * .8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,30,.22)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

export function namunaURL(i, w = 300, h = 380) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  namunaChiz(cv.getContext('2d'), w, h, i);
  return cv.toDataURL('image/jpeg', 0.85);
}

export function mushukSVG(xursand) {
  const kozlar = xursand
    ? `<path d="M70 86 q8 -10 16 0" /><path d="M114 86 q8 -10 16 0" />`
    : `<ellipse cx="78" cy="86" rx="6.5" ry="8" fill="#3a2c2e" stroke="none"/><ellipse cx="122" cy="86" rx="6.5" ry="8" fill="#3a2c2e" stroke="none"/>
       <circle cx="80.5" cy="82.5" r="2.4" fill="#fff" stroke="none"/><circle cx="124.5" cy="82.5" r="2.4" fill="#fff" stroke="none"/>`;
  const ogiz = xursand
    ? `<path d="M90 100 q10 16 20 0 z" fill="#e86a86"/>`
    : `<path d="M92 100 q4 5 8 0 q4 5 8 0" fill="none"/>`;
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <g stroke="#4a3b3d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="#fff">
    <path d="M140 168 q38 -6 30 -40 q-4 -14 -14 -8" fill="none" stroke-width="9" stroke="#4a3b3d"/>
    <path d="M140 168 q38 -6 30 -40 q-4 -14 -14 -8" fill="none" stroke-width="3.5" stroke="#fff"/>
    <ellipse cx="100" cy="150" rx="44" ry="36"/>
    <path d="M52 70 L50 30 L84 50 Z"/><path d="M148 70 L150 30 L116 50 Z"/>
    <path d="M57 58 L56 40 L72 50 Z" fill="#f7b3c2" stroke="none"/><path d="M143 58 L144 40 L128 50 Z" fill="#f7b3c2" stroke="none"/>
    <ellipse cx="100" cy="88" rx="58" ry="47"/>
    ${kozlar}
    <ellipse cx="66" cy="102" rx="10" ry="6" fill="#f7a8b8" stroke="none" opacity=".75"/>
    <ellipse cx="134" cy="102" rx="10" ry="6" fill="#f7a8b8" stroke="none" opacity=".75"/>
    <path d="M97 95 l3 3 l3 -3 z" fill="#f08aa0" stroke-width="2"/>
    ${ogiz}
    <path d="M100 168 c-2 -4 -24 -14 -24 -28 c0 -10 12 -14 24 -4 c12 -10 24 -6 24 4 c0 14 -22 24 -24 28 z" fill="#e2446a"/>
    <ellipse cx="76" cy="146" rx="11" ry="9"/><ellipse cx="124" cy="146" rx="11" ry="9"/>
  </g></svg>`;
}

export function svgRasm(svg) {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => ok(img); img.onerror = () => ok(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
