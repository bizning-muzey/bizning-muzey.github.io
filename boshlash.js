// Yuklanish: sozlamani o'qiydi, three.js ni haqiqiy foiz bilan yuklaydi, keyin muzeyni ishga tushiradi.
{
  const $ = (i) => document.getElementById(i);
  const bar = $('ykBar'), foiz = $('ykFoiz'), matn = $('ykMatn');
  let cfg;
  try { cfg = JSON.parse($('sozlama').textContent); } catch (e) { cfg = {}; }
  // Lokal qoralama (faqat #tahrir rejimida, Claude tashqarisida sinash uchun)
  try {
    const q = localStorage.getItem('muzey-qoralama');
    if (q && location.hash === '#tahrir') cfg = JSON.parse(q);
  } catch (e) {}
  window.__cfg = cfg;
  $('ykKimdan').textContent = cfg.kimdan || '';
  $('ykKimga').textContent = cfg.kimga || '';

  const qoy = (p) => { p = Math.max(0, Math.min(100, Math.round(p))); bar.style.width = p + '%'; foiz.textContent = p + '%'; };
  window.__foiz = qoy;

  async function yukla() {
    const url = './three.module.min.js';
    try {
      const r = await fetch(url);
      const jami = +r.headers.get('content-length') || 700000;
      const o = r.body.getReader();
      let olindi = 0;
      for (;;) {
        const { done, value } = await o.read();
        if (done) break;
        olindi += value.length;
        qoy(Math.min(1, olindi / jami) * 60);
      }
    } catch (e) { /* foiz ko'rsatilmasa ham davom etamiz */ }
    qoy(62);
    matn.textContent = 'Zallar qurilmoqda';
    const m = await import('./app.js?v=13');
    await m.boshla(cfg);
  }
  yukla().catch((e) => { console.error(e); matn.textContent = 'Xatolik: sahifani yangilang'; });
}
