// Tahrirlash rejimi (#tahrir): ismlar, gaplar va rasmlarni sahifaning o'zidan o'zgartirish.
// Saqlash: rasmlar "assets" ga yuklanadi, sozlama yangi HTML ichiga yoziladi va "artifact.publish" bilan yangi versiya bo'ladi.
const $ = (i) => document.getElementById(i);
const MAYDON = ['kimdan', 'kimga', 'savol', 'ha', 'yoq', 'salom', 'iltimos', 'yakun', 'oxirgi'];
const ENG_KOP = 12;

function imkon(nom, ms = 8000) {
  try {
    const u = window.claude?.use?.(nom);
    if (!u) return Promise.resolve(null);
    return Promise.race([u, new Promise((r) => setTimeout(() => r(null), ms))]).catch(() => null);
  } catch (e) { return Promise.resolve(null); }
}

function kichrayt(fayl, maks = 1400, sifat = 0.86) {
  return new Promise((ok, yoq) => {
    const url = URL.createObjectURL(fayl);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, maks / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? ok(b) : yoq(new Error('rasm'))), 'image/jpeg', sifat);
    };
    img.onerror = () => { URL.revokeObjectURL(url); yoq(new Error("Rasmni o'qib bo'lmadi")); };
    img.src = url;
  });
}
const dataURL = (blob) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(blob); });

export function tahrirniUla(cfg, { namunaURL }) {
  const tug = $('tahrirTug');
  const tekshir = () => (tug.hidden = location.hash !== '#tahrir');
  tekshir(); addEventListener('hashchange', tekshir);
  let rasmlar = [];

  const holat = (m) => ($('thHolat').textContent = m);

  function chiz() {
    const box = $('thRasmlar'); box.textContent = '';
    $('thSoni').textContent = `${rasmlar.length} / ${ENG_KOP}`;
    rasmlar.forEach((r, i) => {
      const d = document.createElement('div'); d.className = 'th-rasm';
      const th = document.createElement('div'); th.className = 'rasmcha';
      const img = document.createElement('img'); img.alt = '';
      img.src = r._korinish || r.src || namunaURL(i, 152, 192);
      th.append(img);
      const o = document.createElement('div');
      const izoh = document.createElement('input'); izoh.placeholder = 'Rasm ostidagi yozuv'; izoh.value = r.izoh || ''; izoh.maxLength = 40;
      izoh.id = 'thIzoh' + i; izoh.oninput = () => (r.izoh = izoh.value);
      const gap = document.createElement('input'); gap.placeholder = 'Shu rasm yonida aytadigan gap (ixtiyoriy)'; gap.value = r.gap || ''; gap.maxLength = 60;
      gap.id = 'thGap' + i; gap.oninput = () => (r.gap = gap.value);
      const q = document.createElement('div'); q.className = 'th-qator';
      const lab = document.createElement('label'); lab.className = 'tanla'; lab.textContent = r.src || r._blob ? 'Almashtirish' : 'Rasm tanlash';
      const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
      f.onchange = async () => {
        const fayl = f.files && f.files[0]; if (!fayl) return;
        holat('Rasm tayyorlanmoqda…');
        try { r._blob = await kichrayt(fayl); r._korinish = URL.createObjectURL(r._blob); holat(''); chiz(); }
        catch (e) { holat(e.message); }
      };
      lab.append(f);
      const yuq = document.createElement('button'); yuq.type = 'button'; yuq.textContent = "O'chirish";
      yuq.onclick = () => { rasmlar.splice(i, 1); chiz(); };
      const tep = document.createElement('button'); tep.type = 'button'; tep.textContent = '↑'; tep.ariaLabel = 'Yuqoriga';
      tep.onclick = () => { if (i > 0) { [rasmlar[i - 1], rasmlar[i]] = [rasmlar[i], rasmlar[i - 1]]; chiz(); } };
      q.append(lab, tep, yuq);
      o.append(izoh, gap, q);
      d.append(th, o); box.append(d);
    });
    $('thQosh').hidden = rasmlar.length >= ENG_KOP;
  }

  tug.onclick = () => {
    MAYDON.forEach((k) => ($('f_' + k).value = cfg[k] || ''));
    $('f_hazillar').value = (cfg.hazillar || []).join('\n');
    rasmlar = (cfg.rasmlar || []).map((r) => ({ ...r }));
    $('thNusxa').hidden = true; holat('');
    chiz();
    $('tahrir').hidden = false;
  };
  $('thYop').onclick = () => ($('tahrir').hidden = true);
  $('thQosh').onclick = () => { rasmlar.push({ src: '', izoh: '', gap: '' }); chiz(); };
  $('thNusxaTug').onclick = async () => {
    try { await navigator.clipboard.writeText($('thJson').value); holat('Nusxalandi'); }
    catch (e) { $('thJson').select(); holat("Belgilab, o'zingiz nusxalang"); }
  };

  $('thSaqla').onclick = async () => {
    const btn = $('thSaqla'); btn.disabled = true;
    try {
      const yangi = {};
      MAYDON.forEach((k) => (yangi[k] = $('f_' + k).value.trim()));
      yangi.hazillar = $('f_hazillar').value.split('\n').map((s) => s.trim()).filter(Boolean);
      holat('Ulanmoqda…');
      const [art, assets] = await Promise.all([imkon('artifact'), imkon('assets')]);
      const tayyor = [];
      for (let i = 0; i < rasmlar.length; i++) {
        const r = rasmlar[i];
        let src = r.src || '';
        if (r._blob) {
          holat(`Rasm yuklanmoqda ${i + 1}/${rasmlar.length}…`);
          if (assets) { const res = await assets.upload(r._blob); src = res.url || ('/_blob/' + res.id); }
          else src = await dataURL(r._blob);
        }
        tayyor.push({ src, izoh: (r.izoh || '').trim(), gap: (r.gap || '').trim() });
      }
      yangi.rasmlar = tayyor;
      const json = JSON.stringify(yangi, null, 1);
      if (art) {
        holat('Saqlanmoqda…');
        let html = null;
        try { const r = await fetch('index.html', { cache: 'no-store' }); if (r.ok) html = await r.text(); } catch (e) {}
        if (!html || !html.includes('id="sozlama"')) html = window.__asl;
        const ichi = '\n' + json.replace(/</g, '\\u003c') + '\n';
        html = html.replace(/(<script id="sozlama" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + ichi + b);
        await art.publish(html);
        holat('Saqlandi ✓ Sahifa yangilanmoqda…');
        try { localStorage.removeItem('muzey-qoralama'); } catch (e) {}
        return;
      }
      // Claude tashqarisida: lokal ko'rib chiqish + nusxa
      try { localStorage.setItem('muzey-qoralama', json); } catch (e) {}
      $('thJson').value = json; $('thNusxa').hidden = false;
      holat("Lokal saqlandi. Ko'rish uchun sahifani yangilang.");
    } catch (e) {
      console.error(e);
      holat('Saqlanmadi: ' + (e && e.message ? e.message : 'xatolik'));
    } finally { btn.disabled = false; }
  };
}
