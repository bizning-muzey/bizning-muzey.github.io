// Bizning Muzeyimiz — 3D galereya, ikki personaj, oxirida taklif.
import * as THREE from './three.module.min.js';
import { namunaChiz, namunaURL, mushukSVG, svgRasm, yurak } from './rasmlar.js';
import { musiqaYoq, musiqaYoniqmi, yaltiroq } from './musiqa.js';
import { tahrirniUla } from './tahrir.js';

const $ = (i) => document.getElementById(i);
const W = 5, Z0 = 8, ZEND = -38, P1 = -10, P2 = -24, ESHIK = 1.2, BAL = 4;
const lerp = (a, b, t) => a + (b - a) * t;
const burchakFarq = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const kut = (ms) => new Promise((r) => setTimeout(r, ms));

// Rasm joylari: [x, z, normal yo'nalishi (ry)]
const JOYLAR = [
  [-W, -1, Math.PI / 2], [W, -1, -Math.PI / 2], [-W, -6, Math.PI / 2], [W, -6, -Math.PI / 2],
  [-W, -17, Math.PI / 2], [W, -17, -Math.PI / 2], [-W, -21, Math.PI / 2], [W, -21, -Math.PI / 2],
  [-3.1, P1 + 0.16, 0], [3.1, P1 + 0.16, 0], [-3.1, P2 + 0.16, 0], [3.1, P2 + 0.16, 0],
];

// 6 tagacha rasm bo'lsa 2-xonadagi juftlik xona o'rtasida; ko'p bo'lsa teng taqsimlanadi
function joy(i) { const j = JOYLAR[i]; if (cfg.rasmlar.length > 6 && i >= 4 && i <= 7) return [j[0], i < 6 ? -14 : -20, j[2]]; return j; }

let cfg, renderer, scene, camera, quyosh, clock;
let qiz, yigit;
const devorlar = [], rasmMeshlar = [];
let ekranCanvas, ekranTex, mushukOddiy, mushukXursand;
const holat = { bosqich: 'yuklash', boshqar: false };
const kam = { yaw: 0, pitch: 0.3, dist: 4.2, kino: null, pos: new THREE.Vector3(0, 2.5, 9), look: new THREE.Vector3(0, 1.2, 0) };
const kirish = { x: 0, y: 0, tugma: new Set() };
const izlar = [];
const aytildi = new Set();
const yuraklar3d = [];
let yurakTex;

export async function boshla(c) {
  cfg = c;
  cfg.rasmlar = (cfg.rasmlar || []).slice(0, JOYLAR.length);
  const foiz = window.__foiz;
  $('hudKim').textContent = `${cfg.kimdan || ''} → ${cfg.kimga || ''}`;

  renderer = new THREE.WebGLRenderer({ canvas: $('sahna'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]test/.test(location.search) });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd8d5d0);
  scene.fog = new THREE.Fog(0xd8d5d0, 18, 40);
  camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 80);
  fovniMosla();
  clock = new THREE.Clock();

  try { await Promise.race([document.fonts.load('600 54px "Cormorant Garamond"'), kut(2500)]); } catch (e) {}
  foiz(68);
  [mushukOddiy, mushukXursand] = await Promise.all([svgRasm(mushukSVG(false)), svgRasm(mushukSVG(true))]);
  $('mushuk').innerHTML = mushukSVG(false);

  chiroqlar();
  binoQur();
  foiz(78);
  await rasmlarniQoy((p) => foiz(78 + p * 14));
  taklifZali();
  qiz = odamYasa({ teri: 0xf1cfb6, soch: 0x1d1a1c, ust: 0x5e4a3e, jilet: null, shim: 0x4a3a31, oyoq: 0x3a2e28, qiz: true, hijob: 0x6b5547, koylak: true, ximor: true, niqob: true });
  yigit = odamYasa({ teri: 0xe9c2a4, soch: 0x1a1718, ust: 0xf7f5f0, jilet: 0x4a5733, shim: 0xc8b48e, oyoq: 0x6b3b26, qiz: false });
  qiz.g.scale.setScalar(0.95);
  scene.add(qiz.g, yigit.g);
  joylashtir();
  yurakTex = yurakTexYasa();
  yorliqlarYasa();
  foiz(95);

  renderer.compile(scene, camera);
  foiz(100);
  $('ykMatn').textContent = 'Kolleksiya tayyor';
  $('kirish').hidden = false; $('ykMaslahat').hidden = false;
  $('kirish').onclick = () => {
    musiqaYoq(true); musiqaTugma();
    $('yuklash').classList.add('ket');
    setTimeout(() => ($('yuklash').hidden = true), 1000);
    $('hud').hidden = false;
    $('maslahat').hidden = false;
    if (sensor) $('joystik').hidden = false;
    holat.bosqich = 'sayr'; holat.boshqar = true;
    setTimeout(() => gapir(cfg.salom, 3400), 1500);
    setTimeout(() => ($('maslahat').style.opacity = 0), 9000);
  };

  boshqaruv();
  tugmalar();
  tahrirniUla(cfg, { namunaURL });
  addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight; fovniMosla(); camera.updateProjectionMatrix();
    yuraklarCanvasMosla();
  });
  yuraklarCanvasMosla();
  renderer.setAnimationLoop(kadr);
  // Yashirin sinov brauzerida requestAnimationFrame ishlamaydi: ?test bo'lsa taymer bilan ham aylantiramiz
  if (/[?&]test/.test(location.search)) {
    let oldin = performance.now();
    setInterval(() => {
      const hozir = performance.now(), real = Math.min(3, (hozir - oldin) / 1000); oldin = hozir;
      const n = Math.max(1, Math.ceil(real / 0.033));
      for (let i = 0; i < n; i++) adim(real / n, i === n - 1);
    }, 33);
  }
}

function fovniMosla() {
  const a = innerWidth / innerHeight;
  camera.fov = a < 0.8 ? 68 : a < 1.2 ? 60 : 52;
  camera.updateProjectionMatrix();
}
const portret = () => innerWidth / innerHeight < 0.9;

/* ---------------- Yorug'lik ---------------- */
function chiroqlar() {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d0c4, 1.7));
  const amb = new THREE.AmbientLight(0xfff6ee, 0.35); scene.add(amb);
  quyosh = new THREE.DirectionalLight(0xfff3e6, 1.6);
  quyosh.castShadow = true;
  quyosh.shadow.mapSize.set(1024, 1024);
  const s = quyosh.shadow.camera; s.left = -6; s.right = 6; s.top = 6; s.bottom = -6; s.near = 1; s.far = 20;
  quyosh.shadow.bias = -0.0004; quyosh.shadow.normalBias = 0.03; quyosh.shadow.radius = 5;
  scene.add(quyosh, quyosh.target);
}

/* ---------------- Bino ---------------- */
function kanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function polTex() {
  const c = kanvas(512, 512), x = c.getContext('2d');
  x.fillStyle = '#ebe6de'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    x.fillStyle = (i + j) % 2 ? '#e8e2d9' : '#ece7e0'; x.fillRect(i * 256, j * 256, 256, 256);
  }
  x.strokeStyle = 'rgba(160,150,138,.35)'; x.lineWidth = 2;
  x.strokeRect(1, 1, 255, 255); x.strokeRect(257, 1, 254, 255); x.strokeRect(1, 257, 255, 254); x.strokeRect(257, 257, 254, 254);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W, (Z0 - ZEND) / 2);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function shiftTex() {
  const c = kanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#a3a2a3'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(70,70,74,.5)'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W * 2 / 1.5, (Z0 - ZEND) / 1.5);
  t.colorSpace = THREE.SRGBColorSpace; return t;
}

function yozuvTex(matn, w, h, shrift, rang, fon) {
  const c = kanvas(w, h), x = c.getContext('2d');
  if (fon) { x.fillStyle = fon; x.fillRect(0, 0, w, h); }
  x.fillStyle = rang; x.font = shrift; x.textAlign = 'center'; x.textBaseline = 'middle';
  let s = parseInt(shrift.match(/(\d+)px/)[1], 10);
  while (x.measureText(matn).width > w * 0.9 && s > 10) { s -= 2; x.font = shrift.replace(/\d+px/, s + 'px'); }
  x.fillText(matn, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function quti(w, h, d, mat, x, y, z, devor = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.receiveShadow = true; scene.add(m);
  if (devor) devorlar.push(m);
  return m;
}

function binoQur() {
  const oq = new THREE.MeshStandardMaterial({ color: 0xf3f1ed, roughness: 0.92 });
  const qora = new THREE.MeshStandardMaterial({ color: 0x2c2b2e, roughness: 0.85 });
  const plintus = new THREE.MeshStandardMaterial({ color: 0xe2ded7, roughness: 0.7 });
  const L = Z0 - ZEND, zc = (Z0 + ZEND) / 2;

  const pol = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, L), new THREE.MeshStandardMaterial({ map: polTex(), roughness: 0.42, metalness: 0.0 }));
  pol.rotation.x = -Math.PI / 2; pol.position.z = zc; pol.receiveShadow = true; scene.add(pol);

  const shift = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, L), new THREE.MeshStandardMaterial({ map: shiftTex(), roughness: 1 }));
  shift.rotation.x = Math.PI / 2; shift.position.set(0, BAL, zc); scene.add(shift);
  const panel = new THREE.MeshBasicMaterial({ color: 0xfffdf8 });
  for (let z = Z0 - 3; z > ZEND; z -= 4.5) for (const x of [-2.6, 2.6]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), panel);
    p.rotation.x = Math.PI / 2; p.position.set(x, BAL - 0.01, z); scene.add(p);
  }

  quti(0.3, BAL, L, oq, -W - 0.15, BAL / 2, zc);
  quti(0.3, BAL, L, oq, W + 0.15, BAL / 2, zc);
  quti(W * 2, BAL, 0.3, oq, 0, BAL / 2, Z0 + 0.15);
  quti(W * 2, BAL, 0.3, oq, 0, BAL / 2, ZEND - 0.15);
  quti(0.05, 0.12, L, plintus, -W + 0.02, 0.06, zc, false);
  quti(0.05, 0.12, L, plintus, W - 0.02, 0.06, zc, false);

  const sarlavhalar = [[P1, 'Bizning Muzeyimiz'], [P2, 'Eng muhim savol']];
  for (const [pz, nom] of sarlavhalar) {
    const sw = W - ESHIK;
    quti(sw, BAL, 0.3, oq, -(ESHIK + sw / 2), BAL / 2, pz);
    quti(sw, BAL, 0.3, oq, ESHIK + sw / 2, BAL / 2, pz);
    quti(ESHIK * 2, BAL - 3, 0.3, oq, 0, 3 + (BAL - 3) / 2, pz);
    // To'q rangli old yuz (videodagidek kontrast devor)
    for (const sx of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(sw, BAL), qora);
      f.position.set(sx * (ESHIK + sw / 2), BAL / 2, pz + 0.152); f.receiveShadow = true; scene.add(f);
    }
    const ust = new THREE.Mesh(new THREE.PlaneGeometry(ESHIK * 2, BAL - 3), qora);
    ust.position.set(0, 3 + (BAL - 3) / 2, pz + 0.152); scene.add(ust);
    const y = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.62),
      new THREE.MeshBasicMaterial({ map: yozuvTex(nom, 1024, 144, '500 92px "Cormorant Garamond"', '#f4efe8'), transparent: true }));
    y.position.set(0, 3.45, pz + 0.16); scene.add(y);
  }

  // "Jonim uchun" stendi
  const stend = new THREE.Group();
  const asos = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.82, 0.62), oq);
  asos.position.y = 0.41; asos.castShadow = true; asos.receiveShadow = true;
  const qopqoq = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.5),
    [qora, qora, new THREE.MeshBasicMaterial({ map: yozuvTex(`${cfg.kimga} uchun`, 512, 180, 'italic 600 74px "Cormorant Garamond"', '#f4efe8', '#2c2b2e') }), qora, qora, qora]);
  qopqoq.position.set(0, 0.88, 0.02); qopqoq.rotation.x = 0.32;
  stend.add(asos, qopqoq); stend.position.set(0, 0, -4.2); scene.add(stend);
  devorlar.push(asos);
  holat.stend = { x: 0, z: -4.2, w: 0.75 + 0.3, d: 0.31 + 0.3 };
}

function devorYorugTex() {
  const c = kanvas(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 40, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,240,215,.9)'); g.addColorStop(.6, 'rgba(255,236,210,.25)'); g.addColorStop(1, 'rgba(255,236,210,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

async function rasmlarniQoy(progress) {
  const ramkaMat = new THREE.MeshStandardMaterial({ color: 0x1b1a1b, roughness: 0.5 });
  const passMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.9 });
  const yorug = new THREE.MeshBasicMaterial({ map: devorYorugTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3 });
  const chiroqMat = new THREE.MeshStandardMaterial({ color: 0x1b1a1b, roughness: 0.4, metalness: 0.4 });
  const n = cfg.rasmlar.length;
  let tayyor = 0;
  await Promise.all(cfg.rasmlar.map(async (r, i) => {
    const [x, z, ry] = joy(i);
    const g = new THREE.Group();
    g.position.set(x + Math.sin(ry) * 0.01, 1.85, z + Math.cos(ry) * 0.01); g.rotation.y = ry;
    const asp = r.src ? await rasmNisbat(r.src) : 0.78;
    const yotiq = asp > 1.05;
    const fw = yotiq ? 1.5 : 0.86, fh = yotiq ? Math.max(0.62, 1.5 / asp) : 1.1;
    const ramka = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.34, fh + 0.4, 0.05), ramkaMat); ramka.position.z = 0.025; ramka.castShadow = true;
    const pass = new THREE.Mesh(new THREE.PlaneGeometry(fw + 0.24, fh + 0.3), passMat); pass.position.z = 0.052;
    const c = yotiq ? kanvas(768, Math.round(768 * fh / fw)) : kanvas(512, 656);
    await rasmChiz(c, r.src, i);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const foto = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshBasicMaterial({ map: tex, color: 0xeeeeee }));
    foto.position.z = 0.054; foto.userData.i = i;
    rasmMeshlar.push(foto);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.9), yorug); w.position.set(0, 0.35, 0.003);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.16), chiroqMat); ch.position.set(0, 1.08, 0.12); ch.rotation.x = 0.4;
    g.add(w, ramka, pass, foto, ch);
    if (r.izoh) {
      const y = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.16),
        new THREE.MeshBasicMaterial({ map: yozuvTex(r.izoh, 384, 110, 'italic 600 46px "Cormorant Garamond"', '#2a2326', '#fbfaf7') }));
      y.position.set(0, -fh / 2 - 0.35, 0.01); g.add(y);
    }
    scene.add(g);
    tayyor++; progress(tayyor / n);
  }));
}

function rasmNisbat(src) {
  return new Promise((ok) => { const im = new Image(); im.onload = () => ok(im.width / im.height); im.onerror = () => ok(0.78); im.src = src; });
}

export function rasmChiz(c, src, i) {
  const x = c.getContext('2d'), w = c.width, h = c.height;
  return new Promise((ok) => {
    if (!src) { namunaChiz(x, w, h, i); return ok(); }
    const img = new Image();
    img.onload = () => {
      const s = Math.max(w / img.width, h / img.height);
      x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); ok();
    };
    img.onerror = () => { namunaChiz(x, w, h, i); ok(); };
    img.src = src;
  });
}

function taklifZali() {
  // Qizil yo'lak, shamlar, gullar, katta ekran
  const gilam = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 12.5), new THREE.MeshStandardMaterial({ color: 0xb23a55, roughness: 0.95 }));
  gilam.rotation.x = -Math.PI / 2; gilam.position.set(0, 0.006, P2 - 6.6); gilam.receiveShadow = true; scene.add(gilam);

  const sham = new THREE.MeshStandardMaterial({ color: 0xfaf1e0, roughness: 0.6 });
  const alangaTex = (() => {
    const c = kanvas(64, 64), x = c.getContext('2d');
    const g = x.createRadialGradient(32, 36, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.3, 'rgba(255,190,90,.8)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  holat.alangalar = [];
  for (let z = P2 - 1.5; z > ZEND + 2.5; z -= 1.6) for (const sx of [-1.15, 1.15]) {
    const h = 0.1 + Math.random() * 0.12;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, h, 12), sham);
    s.position.set(sx, h / 2, z); s.castShadow = true; scene.add(s);
    const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: alangaTex, color: 0xffc070, depthWrite: false, transparent: true, toneMapped: false }));
    a.position.set(sx, h + 0.05, z); a.scale.set(0.12, 0.18, 1); scene.add(a);
    holat.alangalar.push(a);
  }
  const issiq = new THREE.PointLight(0xffb27a, 6, 9, 1.6); issiq.position.set(0, 1.0, ZEND + 6); scene.add(issiq);

  const tuvak = new THREE.MeshStandardMaterial({ color: 0xe9e4dc, roughness: 0.6 });
  const barg = new THREE.MeshStandardMaterial({ color: 0x5f8a5c, roughness: 0.8 });
  for (const [x, z] of [[-4.3, ZEND + 0.8], [4.3, ZEND + 0.8], [-4.3, P2 - 0.8], [4.3, P2 - 0.8]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.6, 20), tuvak); t.position.set(x, 0.3, z); t.castShadow = true;
    scene.add(t);
    for (let k = 0; k < 6; k++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + Math.random() * 0.12, 1), barg);
      b.position.set(x + (Math.random() - .5) * 0.45, 0.85 + k * 0.17 + Math.random() * 0.1, z + (Math.random() - .5) * 0.45);
      b.castShadow = true; scene.add(b);
    }
  }

  const ramka = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.65, 0.14), new THREE.MeshStandardMaterial({ color: 0x161617, roughness: 0.4 }));
  ramka.position.set(0, 2.25, ZEND + 0.07); scene.add(ramka);
  ekranCanvas = kanvas(1024, 576);
  ekranTex = new THREE.CanvasTexture(ekranCanvas); ekranTex.colorSpace = THREE.SRGBColorSpace; ekranTex.anisotropy = 8;
  const ekran = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.36), new THREE.MeshBasicMaterial({ map: ekranTex, toneMapped: false }));
  ekran.position.set(0, 2.25, ZEND + 0.145); scene.add(ekran);
  ekranChiz(false);
}

function ekranChiz(xursand) {
  const c = ekranCanvas, x = c.getContext('2d'), w = c.width, h = c.height;
  const g = x.createRadialGradient(w / 2, h * 0.4, 50, w / 2, h / 2, w * 0.7);
  g.addColorStop(0, '#fffcf6'); g.addColorStop(1, '#f3ece1');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2a2326';
  if (!xursand) {
    if (mushukOddiy) x.drawImage(mushukOddiy, w / 2 - 70, 40, 140, 140);
    x.font = '600 58px "Cormorant Garamond", Georgia, serif';
    x.fillText(cfg.savol || '', w / 2, 240);
    x.fillStyle = '#d9466d'; rr(x, w / 2 - 190, 320, 230, 82, 41); x.fill();
    x.fillStyle = '#fff'; x.font = '800 38px Nunito, sans-serif'; x.fillText(cfg.ha || 'Ha', w / 2 - 75, 362);
    x.fillStyle = '#ece7e1'; rr(x, w / 2 + 70, 334, 120, 56, 28); x.fill();
    x.fillStyle = '#3a3236'; x.font = '700 24px Nunito, sans-serif'; x.fillText(cfg.yoq || "Yo'q", w / 2 + 130, 363);
  } else {
    if (mushukXursand) x.drawImage(mushukXursand, w / 2 - 110, 30, 220, 220);
    x.font = '600 62px "Cormorant Garamond", Georgia, serif';
    x.fillText(cfg.yakun || '', w / 2, 320);
    x.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif'; x.fillStyle = '#b8325a';
    x.fillText(`${cfg.kimdan} & ${cfg.kimga}`, w / 2, 395);
    for (let i = 0; i < 14; i++) yurak(x, 60 + Math.random() * (w - 120), 40 + Math.random() * (h - 80), 18 + Math.random() * 22, `rgba(226,68,106,${0.25 + Math.random() * 0.4})`);
  }
  ekranTex.needsUpdate = true;
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }

/* ---------------- Personajlar ---------------- */
function odamYasa(o) {
  const M = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const teri = M(o.teri, 0.6), soch = M(o.soch, 0.5), ust = M(o.ust, 0.85), shim = M(o.shim, 0.85), oyoq = M(o.oyoq, 0.5);
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const g = new THREE.Group(), b = new THREE.Group(), u = new THREE.Group();
  g.add(b); b.add(u); u.position.y = 0.92;
  // Videodagidek: ingichka, uzun oyoqli, boshi kichikroq (≈7 bosh bo'yi)
  const yR = o.qiz ? 0.155 : 0.185, kR = o.qiz ? 0.15 : 0.17, bR = o.qiz ? 0.112 : 0.145;
  const lathe = (pts, mat, sz = 0.7) => { const m = mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28), mat); m.scale.z = sz; return m; };

  const oyoqYasa = (sx) => {
    const son = new THREE.Group(); son.position.set(sx * (o.qiz ? 0.072 : 0.085), 0.92, 0);
    son.add(mesh(new THREE.CylinderGeometry(o.qiz ? 0.066 : 0.072, o.qiz ? 0.054 : 0.06, 0.47, 14), shim, 0, -0.225, 0));
    const tiz = new THREE.Group(); tiz.position.y = -0.45; son.add(tiz);
    tiz.add(mesh(new THREE.SphereGeometry(o.qiz ? 0.054 : 0.06, 12, 10), shim));
    tiz.add(mesh(new THREE.CylinderGeometry(o.qiz ? 0.052 : 0.058, o.qiz ? 0.044 : 0.05, 0.4, 14), shim, 0, -0.2, 0));
    // poyabzal: qizda oq krossovka, yigitda jigarrang tufli
    const t = mesh(new THREE.CapsuleGeometry(o.qiz ? 0.056 : 0.05, 0.13, 6, 12), oyoq, 0, -0.43, 0.045);
    t.rotation.x = Math.PI / 2; t.scale.set(o.qiz ? 1.15 : 1.1, 1, o.qiz ? 0.85 : 0.7); tiz.add(t);
    if (o.qiz) { const tag = mesh(new THREE.BoxGeometry(0.12, 0.025, 0.26), M(0xe6e4df, 0.6), 0, -0.47, 0.045); tiz.add(tag); }
    b.add(son); return { son, tiz };
  };
  const chap = oyoqYasa(1), ong = oyoqYasa(-1);

  const tos = mesh(new THREE.SphereGeometry(bR + 0.012, 20, 14), shim, 0, -0.01, 0); tos.scale.set(1, 0.55, 0.72); if (!o.koylak) u.add(tos);
  const tanaPts = [[0.001, -0.03], [bR, -0.03], [bR, 0.06], [bR * 1.03, 0.16], [kR, 0.31], [yR, 0.42], [yR * 0.82, 0.49], [0.075, 0.535], [0.001, 0.545]];
  u.add(lathe(tanaPts, ust));
  if (o.jilet) {
    const jm = M(o.jilet, 0.8);
    const jPts = [[bR * 1.13, -0.03], [bR * 1.1, 0.06], [bR * 1.09, 0.16], [kR * 1.05, 0.31], [yR * 0.98, 0.42], [yR * 0.8, 0.47]];
    const j = lathe(jPts, jm, 0.72); j.material.side = THREE.DoubleSide; u.add(j);
    const v = new THREE.Shape(); v.moveTo(-0.07, 0.14); v.lineTo(0.07, 0.14); v.lineTo(0, -0.05); v.closePath();
    const vm = new THREE.Mesh(new THREE.ShapeGeometry(v), ust); vm.position.set(0, 0.34, kR * 0.756 + 0.004); u.add(vm);
    for (let k = 0; k < 3; k++) u.add(mesh(new THREE.SphereGeometry(0.01, 8, 6), M(0x2b2b20), 0, 0.26 - k * 0.075, bR * 0.76 + 0.012 + (0.26 - k * 0.075) * 0.04));
    // yoqa
    for (const sx of [-1, 1]) { const y = mesh(new THREE.BoxGeometry(0.06, 0.03, 0.05), ust, sx * 0.045, 0.53, 0.05); y.rotation.z = sx * 0.5; u.add(y); }
  } else {
    // ko'ylak shimga tiqilgan + kamar
    if (!o.koylak) {
      u.add(mesh(new THREE.TorusGeometry(bR + 0.002, 0.012, 6, 28), M(0x2a2622, 0.5), 0, -0.005, 0)).rotation.x = Math.PI / 2;
      u.children[u.children.length - 1].scale.set(1, 0.72, 1);
    }
  }
  if (o.koylak) {
    // Uzun, keng ko'ylak: beldan to'piqqacha, yumshoq burmali
    const pts = [[bR + 0.006, 0.04], [bR + 0.03, -0.08], [0.18, -0.32], [0.22, -0.6], [0.26, -0.88], [0.255, -0.905]].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(pts, 48), pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x);
      const k = 1 + Math.cos(a * 9) * 0.045 * Math.min(1, Math.max(0, -y / 0.6));
      pa.setX(i, x * k); pa.setZ(i, z * k * 0.88);
    }
    geo.computeVertexNormals();
    const etak = mesh(geo, M(o.ust, 0.85)); etak.material.side = THREE.DoubleSide; u.add(etak);
  }
  u.add(mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.14, 12), teri, 0, 0.6, 0));

  const bosh = new THREE.Group(); bosh.position.y = 0.745; bosh.scale.setScalar(0.8); u.add(bosh);
  const kalla = mesh(new THREE.SphereGeometry(0.16, 28, 20), teri); kalla.scale.set(0.94, 1.08, 0.98); bosh.add(kalla);
  const iyak = mesh(new THREE.SphereGeometry(0.1, 16, 12), teri, 0, -0.09, 0.04); iyak.scale.set(1, 0.8, 0.9); bosh.add(iyak);
  const koz = M(0x1d1718, 0.3);
  for (const sx of [-1, 1]) {
    const k = mesh(new THREE.SphereGeometry(0.017, 10, 8), koz, sx * 0.052, 0.0, 0.147); k.scale.set(1, 1.2, 0.6); bosh.add(k);
    const qosh = mesh(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8), soch, sx * 0.055, 0.045, 0.146); qosh.rotation.z = Math.PI / 2 + sx * (o.qiz ? -0.1 : 0.12); bosh.add(qosh);
    const q = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf3a3a8, roughness: 0.9, transparent: true, opacity: o.niqob ? 0 : 0.4 }));
    q.position.set(sx * 0.08, -0.045, 0.128); q.scale.set(1, 0.6, 0.4); bosh.add(q);
    if (!o.hijob) bosh.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), teri, sx * 0.152, -0.005, 0));
  }
  const burun = mesh(new THREE.SphereGeometry(0.014, 8, 6), teri, 0, -0.03, 0.156); if (!o.niqob) bosh.add(burun);
  const lab = mesh(new THREE.CapsuleGeometry(0.006, 0.02, 4, 8), M(0x9a4c58, 0.5), 0, -0.078, 0.142); lab.rotation.z = Math.PI / 2; if (!o.niqob) bosh.add(lab);
  if (o.hijob) {
    // Hijob: boshni to'liq o'rab, faqat yuz ochiq; bo'yin va yelkalarga tushadi
    const hm = M(o.hijob, 0.7); hm.side = THREE.DoubleSide;
    const och = 0.5; // yuz ochig'i (radian)
    const tepa = mesh(new THREE.SphereGeometry(0.172, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.31), hm, 0, 0.01, -0.006);
    tepa.scale.set(0.99, 1.1, 1.02); bosh.add(tepa);
    const yon = mesh(new THREE.SphereGeometry(0.172, 32, 20, Math.PI / 2 + och, Math.PI * 2 - och * 2, Math.PI * 0.31, Math.PI * 0.69), hm, 0, 0.01, -0.006);
    yon.scale.set(0.99, 1.1, 1.02); bosh.add(yon);
    // yuz atrofidagi yumshoq qirra
    const qirra = mesh(new THREE.TorusGeometry(0.092, 0.012, 8, 32), hm, 0, -0.01, 0.142); qirra.scale.set(0.95, 1.3, 0.5); bosh.add(qirra);
    // bo'yin va yelkaga yopilgan qismi (u koordinatalarida)
    if (o.ximor) {
      // Ximor: boshdan tizzagacha tushadigan keng, burmali ro'mol (qo'llarni ham yopadi)
      const xp = [[0.058, 0.67], [0.068, 0.6], [0.1, 0.555], [yR + 0.035, 0.48], [yR + 0.07, 0.37], [yR + 0.095, 0.2], [0.265, 0.0], [0.285, -0.22], [0.295, -0.4], [0.29, -0.42]].map(([x, y]) => new THREE.Vector2(x, y));
      const xg = new THREE.LatheGeometry(xp, 56), xa = xg.attributes.position;
      for (let i = 0; i < xa.count; i++) {
        const x = xa.getX(i), y = xa.getY(i), z = xa.getZ(i), a = Math.atan2(z, x);
        const d = Math.min(1, Math.max(0, (0.4 - y) / 0.8));
        const k = 1 + (Math.cos(a * 7) * 0.03 + Math.cos(a * 13 + 1) * 0.015) * d;
        // oldi orqasidan biroz qisqa (rasmda ham shunday)
        const yy = y - (z < 0 ? 0.05 * d * (-z / 0.4) : 0);
        xa.setXYZ(i, x * k, yy, z * k * 0.78);
      }
      xg.computeVertexNormals();
      u.add(mesh(xg, hm));
    } else {
      const tush = lathe([[0.058, 0.66], [0.066, 0.6], [0.085, 0.55], [yR * 0.86, 0.5], [yR + 0.014, 0.43], [yR + 0.022, 0.37], [kR + 0.022, 0.3], [kR + 0.012, 0.27]], hm, 0.74);
      u.add(tush);
    }
    if (o.niqob) {
      // Niqob: ko'zdan pastini yopadi, faqat ko'zlar ochiq
      const nq = mesh(new THREE.SphereGeometry(0.168, 28, 12, Math.PI / 2 - 0.75, 1.5, Math.PI * 0.545, Math.PI * 0.42), hm, 0, 0.0, 0.006);
      nq.scale.set(0.97, 1.1, 1.0); bosh.add(nq);
      // peshona bandi (ko'z ustidan)
      const pb = mesh(new THREE.SphereGeometry(0.168, 28, 6, Math.PI / 2 - 0.75, 1.5, Math.PI * 0.2, Math.PI * 0.22), hm, 0, 0.0, 0.006);
      pb.scale.set(0.97, 1.1, 1.0); bosh.add(pb);
    }
  } else {
  const qalpoq = mesh(new THREE.SphereGeometry(0.17, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), soch, 0, 0.014, -0.012);
  qalpoq.rotation.x = -0.32; bosh.add(qalpoq);
  }
  if (o.hijob) {
    // soch hijob ostida
  } else {
    // jingalak, hajmli soch
    const top = [[0, 0.15, 0.02], [0.07, 0.14, 0.07], [-0.07, 0.15, 0.06], [0.1, 0.11, -0.03], [-0.1, 0.12, -0.02], [0.02, 0.13, -0.09], [-0.05, 0.08, -0.13], [0.06, 0.07, -0.13], [0.0, 0.11, 0.1], [0.12, 0.06, 0.04], [-0.12, 0.07, 0.05], [0.04, 0.16, -0.03], [-0.03, 0.17, 0.0]];
    for (const [x, y, z] of top) { const s = mesh(new THREE.IcosahedronGeometry(0.058, 1), soch, x * 0.95, y * 0.95, z * 0.95); s.scale.set(1, 0.75, 1); bosh.add(s); }
    const pesh = mesh(new THREE.SphereGeometry(0.13, 18, 10), soch, -0.02, 0.1, 0.07); pesh.scale.set(1.1, 0.4, 0.7); pesh.rotation.z = -0.3; bosh.add(pesh);
    for (const sx of [-1, 1]) { const y = mesh(new THREE.SphereGeometry(0.06, 10, 8), soch, sx * 0.14, 0.03, -0.02); y.scale.set(0.5, 1, 1); bosh.add(y); }
  }

  const qolYasa = (sx) => {
    const yelka = new THREE.Group(); yelka.position.set(sx * (yR - 0.005), 0.44, 0); u.add(yelka);
    yelka.add(mesh(new THREE.SphereGeometry(0.05, 12, 10), ust, 0, 0, 0));
    yelka.add(mesh(new THREE.CylinderGeometry(0.047, 0.041, 0.29, 12), ust, 0, -0.145, 0));
    const tirsak = new THREE.Group(); tirsak.position.y = -0.29; yelka.add(tirsak);
    tirsak.add(mesh(new THREE.SphereGeometry(0.041, 10, 8), ust));
    tirsak.add(mesh(o.koylak ? new THREE.CylinderGeometry(0.044, 0.065, 0.25, 14, 1, true) : new THREE.CylinderGeometry(0.04, 0.033, 0.24, 12), o.koylak ? Object.assign(ust.clone(), { side: THREE.DoubleSide }) : ust, 0, -0.12, 0));
    const qol = mesh(new THREE.SphereGeometry(0.04, 12, 10), teri, 0, -0.27, 0); qol.scale.set(0.75, 1.25, 0.55); tirsak.add(qol);
    return { yelka, tirsak };
  };
  const qc = qolYasa(1), qo = qolYasa(-1);

  // soya (yumshoq doira)
  const sc = kanvas(64, 64), sx2 = sc.getContext('2d');
  const sg = sx2.createRadialGradient(32, 32, 2, 32, 32, 32); sg.addColorStop(0, 'rgba(0,0,0,.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  sx2.fillStyle = sg; sx2.fillRect(0, 0, 64, 64);
  const soya = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  soya.rotation.x = -Math.PI / 2; soya.position.y = 0.012; g.add(soya);

  return { g, b, u, bosh, chap, ong, qc, qo, w: 0, p: 0, tiz: 0, quch: 0, egish: o.qiz ? -0.22 : 0.22, koylak: !!o.koylak, oldingi: new THREE.Vector3(), maqsad: null, burilish: 0, qiz: o.qiz };
}

// Kechirim gullari: qizil atirgul guldastasi (o'ram qog'ozi, lenta, barglar)
function uzukQuti() {
  const q = new THREE.Group(), gul = new THREE.Group(); q.add(gul);
  const M = (c, r = 0.7, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
  const poya = M(0x3f7a3a, 0.8), barg = M(0x4f8f45, 0.7, { side: THREE.DoubleSide });
  const qizil = M(0xc8173a, 0.55), toq = M(0x8e0f28, 0.6), oq = M(0xfff3f5, 0.8);
  // o'ram qog'oz (konus)
  const oram = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.03, 0.26, 20, 1, true), M(0xf4c6d2, 0.85, { side: THREE.DoubleSide }));
  oram.position.y = 0.11; gul.add(oram);
  const ichki = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.028, 0.24, 20, 1, true), M(0xfffaf6, 0.9, { side: THREE.BackSide }));
  ichki.position.y = 0.115; gul.add(ichki);
  const lenta = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 6, 20), M(0xd8264f, 0.4)); lenta.rotation.x = Math.PI / 2; lenta.position.y = 0.025; gul.add(lenta);
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M(0xd8264f, 0.4)); b.scale.set(1.4, 0.7, 0.5); b.position.set(sx * 0.03, 0.025, 0.04); gul.add(b); }
  // poyalar
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.12, 5), poya); p.position.set((i - 2) * 0.007, -0.03, 0); p.rotation.z = (i - 2) * 0.06; gul.add(p); }
  // atirgullar
  const joylar = [[0, 0.27, 0], [0.065, 0.25, 0.035], [-0.065, 0.25, 0.03], [0.04, 0.245, -0.06], [-0.045, 0.245, -0.055], [0.0, 0.25, 0.075], [0.09, 0.225, -0.01], [-0.09, 0.225, -0.005]];
  joylar.forEach(([x, y, z], i) => {
    const r = new THREE.Group(); r.position.set(x, y, z); r.rotation.set(z * 3, i, -x * 3);
    const m = i % 3 === 2 ? toq : qizil;
    const ich = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), m); ich.scale.set(1, 0.9, 1); r.add(ich);
    for (let k = 0; k < 5; k++) {
      const yp = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8, 0, Math.PI), m);
      const a = k / 5 * Math.PI * 2; yp.position.set(Math.cos(a) * 0.018, -0.006, Math.sin(a) * 0.018);
      yp.rotation.y = -a; yp.rotation.z = 0.5; yp.scale.set(1, 1.1, 0.5); r.add(yp);
    }
    const bur = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.004, 5, 10), toq); bur.position.y = 0.022; bur.rotation.x = Math.PI / 2; r.add(bur);
    gul.add(r);
  });
  // gipsofila (mayda oq gullar) va barglar
  for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 0.1 + (i % 3) * 0.012; const d = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), oq); d.position.set(Math.cos(a) * rr, 0.215 + (i % 4) * 0.012, Math.sin(a) * rr); gul.add(d); }
  for (let i = 0; i < 6; i++) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.03, 0.05, 0, 0.1); sh.quadraticCurveTo(-0.03, 0.05, 0, 0);
    const l = new THREE.Mesh(new THREE.ShapeGeometry(sh), barg); const a = i / 6 * Math.PI * 2;
    l.position.set(Math.cos(a) * 0.1, 0.19, Math.sin(a) * 0.1); l.rotation.set(0, -a + Math.PI / 2, 0); l.rotateX(-0.6); gul.add(l);
  }
  gul.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  q.userData.gul = gul; q.visible = false;
  return q;
}
// Gulni qo'lda paydo qilish/yo'qotish (0..1)
function gulOch(t) { const e = 1 - Math.pow(1 - t, 3); yigit.quti.userData.gul.scale.setScalar(Math.max(0.001, e)); }

function joylashtir() {
  qiz.g.position.set(0.5, 0, 3.0); qiz.g.rotation.y = Math.PI;
  yigit.g.position.set(-0.75, 0, 3.4); yigit.g.rotation.y = Math.PI;
  qiz.oldingi.copy(qiz.g.position); yigit.oldingi.copy(yigit.g.position);
  qiz.tiz = qiz.quch = yigit.tiz = yigit.quch = 0;
  if (!yigit.quti) { yigit.quti = uzukQuti(); yigit.qo.tirsak.add(yigit.quti); yigit.quti.position.set(0, -0.26, 0.02); yigit.quti.rotation.x = Math.PI / 2 - 0.35; }
  yigit.quti.visible = false; gulOch(0);
  kam.yaw = 0; kam.pitch = 0.3; kam.kino = null;
  izlar.length = 0;
}

function pozaQoy(o, t, dt) {
  const prev = o.oldingi, cur = o.g.position;
  const tez = dt > 0 ? Math.hypot(cur.x - prev.x, cur.z - prev.z) / dt : 0;
  prev.copy(cur);
  o.w = lerp(o.w, Math.min(1, tez / 1.8), Math.min(1, dt * 10));
  o.p += tez * dt * 4.6;
  const w = o.w, s = Math.sin(o.p), c = Math.cos(o.p);
  const nafas = Math.sin(t * 1.7 + (o.qiz ? 1 : 0)) * 0.025;

  const qd = o.koylak ? 0.3 : 0.55, tb = o.koylak ? 0.4 : 0.8; // ko'ylakda qadam kichikroq
  let thL = -s * qd * w, thR = s * qd * w;
  let knL = (0.06 + tb * Math.max(0, c)) * w, knR = (0.06 + tb * Math.max(0, -c)) * w;
  let shLx = s * 0.42 * w, shRx = -s * 0.42 * w, shLz = 0.09 + nafas * 0.3, shRz = -0.09 - nafas * 0.3;
  let elL = -0.18 - 0.2 * w, elR = -0.18 - 0.2 * w;
  let by = (Math.abs(c) * 0.035 - 0.02) * w, ux = 0.02 * w + nafas * 0.3, bz = 0, bx = 0;

  const k = o.tiz;
  if (k > 0) {
    thL = lerp(thL, -1.5, k); knL = lerp(knL, 1.5, k); thR = lerp(thR, 0.08, k); knR = lerp(knR, 1.5, k);
    by = lerp(by, -0.43, k); ux = lerp(ux, 0.08, k);
    shRx = lerp(shRx, -1.25, k); elR = lerp(elR, -0.35, k); shRz = lerp(shRz, -0.05, k);
    shLx = lerp(shLx, -0.25, k); elL = lerp(elL, -0.9, k); shLz = lerp(shLz, -0.15, k);
    bx = lerp(bx, -0.12, k);
  }
  const h = o.quch;
  if (h > 0) {
    const yuqori = o.qiz ? -1.75 : -1.2;
    shLx = lerp(shLx, yuqori, h); shRx = lerp(shRx, yuqori, h);
    shLz = lerp(shLz, -0.55, h); shRz = lerp(shRz, 0.55, h);
    elL = lerp(elL, -0.95, h); elR = lerp(elR, -0.95, h);
    ux = lerp(ux, 0.13, h); bz = lerp(bz, o.egish, h); bx = lerp(bx, 0.12, h);
  }
  o.chap.son.rotation.x = thL; o.chap.tiz.rotation.x = knL;
  o.ong.son.rotation.x = thR; o.ong.tiz.rotation.x = knR;
  o.qc.yelka.rotation.set(shLx, 0, shLz); o.qo.yelka.rotation.set(shRx, 0, shRz);
  o.qc.tirsak.rotation.x = elL; o.qo.tirsak.rotation.x = elR;
  o.b.position.y = by; o.u.rotation.x = ux; o.bosh.rotation.z = bz; o.bosh.rotation.x = bx;
}

/* ---------------- Harakat ---------------- */
function tosiqmi(x, z, r = 0.3) {
  if (x < -W + r || x > W - r || z > Z0 - r || z < ZEND + r) return true;
  for (const pz of [P1, P2]) if (Math.abs(z - pz) < 0.15 + r && Math.abs(x) > ESHIK - r) return true;
  const s = holat.stend;
  if (Math.abs(x - s.x) < s.w && Math.abs(z - s.z) < s.d) return true;
  return false;
}

function harakat(o, dx, dz, r = 0.3) {
  const p = o.g.position;
  if (!tosiqmi(p.x + dx, p.z, r)) p.x += dx;
  if (!tosiqmi(p.x, p.z + dz, r)) p.z += dz;
}

function burilsin(o, nishon, dt, tezlik = 10) {
  o.g.rotation.y += burchakFarq(o.g.rotation.y, nishon) * Math.min(1, dt * tezlik);
}

function maqsadgaBor(o, dt, tez) {
  const m = o.maqsad; if (!m) return;
  const p = o.g.position, dx = m[0][0] - p.x, dz = m[0][1] - p.z, d = Math.hypot(dx, dz);
  if (d < 0.06) {
    m.shift();
    if (!m.length) { o.maqsad = null; o.yetdi?.(); }
    return;
  }
  const q = Math.min(d, tez * dt);
  p.x += dx / d * q; p.z += dz / d * q;
  burilsin(o, Math.atan2(dx, dz), dt, 8);
}
function bor(o, nuqtalar) { return new Promise((r) => { o.maqsad = nuqtalar.slice(); o.yetdi = r; }); }

function qizniYurgiz(dt) {
  let ix = kirish.x, iy = kirish.y;
  const t = kirish.tugma;
  if (t.has('KeyW') || t.has('ArrowUp')) iy += 1;
  if (t.has('KeyS') || t.has('ArrowDown')) iy -= 1;
  if (t.has('KeyA') || t.has('ArrowLeft')) ix -= 1;
  if (t.has('KeyD') || t.has('ArrowRight')) ix += 1;
  const m = Math.hypot(ix, iy);
  if (m < 0.08) return;
  if (m > 1) { ix /= m; iy /= m; }
  const sy = Math.sin(kam.yaw), cy = Math.cos(kam.yaw);
  const vx = (-sy * iy + cy * ix), vz = (-cy * iy - sy * ix);
  const tez = 2.5;
  harakat(qiz, vx * tez * dt, vz * tez * dt);
  burilsin(qiz, Math.atan2(vx, vz), dt, 10);
  if (!kam.surish && iy > 0.3) kam.yaw += burchakFarq(kam.yaw, Math.atan2(-vx, -vz)) * dt * 0.9 * iy;
  $('maslahat').style.opacity = 0;
  const p = qiz.g.position, oxirgi = izlar[izlar.length - 1];
  if (!oxirgi || Math.hypot(p.x - oxirgi[0], p.z - oxirgi[1]) > 0.25) izlar.push([p.x, p.z]);
}

function yigitErgashsin(dt) {
  const y = yigit.g.position, q = qiz.g.position;
  const d = Math.hypot(q.x - y.x, q.z - y.z);
  if (d < 1.35) { izlar.length = 0; burilsin(yigit, Math.atan2(q.x - y.x, q.z - y.z), dt, 4); return; }
  while (izlar.length && Math.hypot(izlar[0][0] - y.x, izlar[0][1] - y.z) < 0.35) izlar.shift();
  const n = izlar[0] || [q.x, q.z];
  const dx = n[0] - y.x, dz = n[1] - y.z, dn = Math.hypot(dx, dz) || 1;
  const tez = d > 3.2 ? 3.3 : 2.4;
  harakat(yigit, dx / dn * tez * dt, dz / dn * tez * dt, 0.28);
  burilsin(yigit, Math.atan2(dx, dz), dt, 8);
}

/* ---------------- Kamera ---------------- */
const nur = new THREE.Raycaster();
const _v = new THREE.Vector3(), _t = new THREE.Vector3(), _d = new THREE.Vector3();
function kameraYangila(dt) {
  if (kam.kino) {
    kam.pos.lerp(kam.kino.pos, Math.min(1, dt * 1.6));
    kam.look.lerp(kam.kino.look, Math.min(1, dt * 1.8));
  } else {
    const q = qiz.g.position;
    _t.set(q.x, 1.25, q.z);
    const cp = Math.cos(kam.pitch);
    _d.set(Math.sin(kam.yaw) * cp, Math.sin(kam.pitch), Math.cos(kam.yaw) * cp);
    let dist = kam.dist;
    nur.set(_t, _d); nur.far = dist + 0.3;
    const h = nur.intersectObjects(devorlar, false)[0];
    if (h) dist = Math.max(0.9, h.distance - 0.3);
    _v.copy(_t).addScaledVector(_d, dist);
    _v.x = Math.max(-W + 0.2, Math.min(W - 0.2, _v.x)); _v.y = Math.min(BAL - 0.3, _v.y);
    _v.z = Math.max(ZEND + 0.2, Math.min(Z0 - 0.2, _v.z));
    kam.pos.lerp(_v, Math.min(1, dt * 8));
    kam.look.lerp(_t, Math.min(1, dt * 10));
  }
  camera.position.copy(kam.pos); camera.lookAt(kam.look);
  quyosh.position.set(kam.look.x + 2.5, 8, kam.look.z + 3);
  quyosh.target.position.set(kam.look.x, 0, kam.look.z);
}

/* ---------------- Yorliq va gaplar ---------------- */
let yorliq, pufak, pufakTaymer;
function yorliqlarYasa() {
  yorliq = document.createElement('div'); yorliq.className = 'yorliq'; yorliq.textContent = cfg.kimdan || '';
  pufak = document.createElement('div'); pufak.className = 'pufak';
  $('yorliqlar').append(yorliq, pufak);
}
function gapir(matn, ms = 3200) {
  if (!matn) return;
  pufak.textContent = matn; pufak.classList.add('bor');
  clearTimeout(pufakTaymer); pufakTaymer = setTimeout(() => pufak.classList.remove('bor'), ms);
}
function yorliqlarJoyla() {
  const p = yigit.g.position;
  const bal = 1.95 - yigit.tiz * 0.42;
  const ol = yigit.tiz * 0.12, ry = yigit.g.rotation.y;
  _v.set(p.x + Math.sin(ry) * ol, bal, p.z + Math.cos(ry) * ol).project(camera);
  const ko = _v.z < 1 && Math.abs(_v.x) < 1.2 && Math.abs(_v.y) < 1.2;
  const x = (_v.x + 1) / 2 * innerWidth, y = (1 - _v.y) / 2 * innerHeight;
  yorliq.style.display = ko && holat.bosqich !== 'yuklash' && yigit.quch < 0.3 ? '' : 'none';
  yorliq.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  pufak.style.left = x + 'px'; pufak.style.top = (y - 24) + 'px';
}

function rasmGaplari() {
  const q = qiz.g.position;
  cfg.rasmlar.forEach((r, i) => {
    if (!r.gap || aytildi.has(i)) return;
    const [x, z, ry] = joy(i);
    const ox = x + Math.sin(ry) * 1.6, oz = z + Math.cos(ry) * 1.6;
    if (Math.hypot(q.x - ox, q.z - oz) < 2.1) { aytildi.add(i); gapir(r.gap, 3600); }
  });
}

/* ---------------- Yuraklar ---------------- */
let yc, yx, yzarra = [], yogish = 0;
const yRanglar = ['#e2446a', '#f27a95', '#ff9fb4', '#d1305a', '#f7c1cf'];
function yuraklarCanvasMosla() {
  yc = $('yuraklar'); yx = yc.getContext('2d');
  const r = Math.min(devicePixelRatio || 1, 2);
  yc.width = innerWidth * r; yc.height = innerHeight * r; yx.setTransform(r, 0, 0, r, 0, 0);
}
function yuraklarChiz(dt) {
  if (yogish > 0 && Math.random() < yogish * dt) {
    yzarra.push({ x: Math.random() * innerWidth, y: -30, vy: 60 + Math.random() * 90, vx: (Math.random() - .5) * 40, r: Math.random() * 6, vr: (Math.random() - .5) * 2, s: 12 + Math.random() * 26, c: yRanglar[(Math.random() * yRanglar.length) | 0] });
  }
  if (!yzarra.length) { if (yx) yx.clearRect(0, 0, innerWidth, innerHeight); return; }
  yx.clearRect(0, 0, innerWidth, innerHeight);
  yzarra = yzarra.filter((z) => z.y < innerHeight + 40);
  for (const z of yzarra) {
    z.y += z.vy * dt; z.x += z.vx * dt + Math.sin(z.y / 40) * 0.6; z.r += z.vr * dt;
    yx.save(); yx.translate(z.x, z.y); yx.rotate(z.r * 0.3); yurak(yx, 0, 0, z.s, z.c); yx.restore();
  }
}
function yurakTexYasa() {
  const c = kanvas(64, 64), x = c.getContext('2d'); yurak(x, 32, 34, 56, '#ec4f78');
  return new THREE.CanvasTexture(c);
}
function yurak3d(markaz) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: yurakTex, transparent: true, depthWrite: false }));
  s.position.set(markaz.x + (Math.random() - .5) * 1.4, 0.6 + Math.random() * 1.4, markaz.z + (Math.random() - .5) * 1.4);
  const k = 0.08 + Math.random() * 0.14; s.scale.set(k, k, 1);
  s.userData = { v: 0.3 + Math.random() * 0.5, h: 0, k };
  scene.add(s); yuraklar3d.push(s);
}
function yuraklar3dYangila(dt) {
  for (let i = yuraklar3d.length - 1; i >= 0; i--) {
    const s = yuraklar3d[i], u = s.userData;
    u.h += dt; s.position.y += u.v * dt; s.position.x += Math.sin(u.h * 3 + i) * 0.003;
    s.material.opacity = Math.max(0, 1 - u.h / 3);
    if (u.h > 3) { scene.remove(s); s.material.dispose(); yuraklar3d.splice(i, 1); }
  }
}

/* ---------------- Ssenariy ---------------- */
async function taklif() {
  holat.bosqich = 'taklif'; holat.boshqar = false;
  kirish.x = kirish.y = 0; kirish.tugma.clear();
  $('joystik').hidden = true; $('maslahat').hidden = true;
  const qx = 0.58, yx2 = -0.6, z = ZEND + 4.4;
  const yp = yigit.g.position, yol = [];
  if (yp.z > P1 - 0.3) yol.push([0, P1 + 1], [0, P1 - 1]);
  if (yp.z > P2 - 0.3) yol.push([0, P2 + 1], [0, P2 - 1.2]);
  yol.push([yx2, z]);
  kam.kino = portret()
    ? { pos: new THREE.Vector3(0.9, 1.75, ZEND + 10.2), look: new THREE.Vector3(0, 1.35, ZEND + 3) }
    : { pos: new THREE.Vector3(3.4, 1.9, ZEND + 9.8), look: new THREE.Vector3(0, 1.45, ZEND + 2.6) };
  await Promise.all([bor(qiz, [[qx, z]]), bor(yigit, yol)]);
  holat.yuzlash = true;
  await kut(500);
  gapir(cfg.iltimos, 4200);
  await animatsiya(1000, (t) => (yigit.tiz = t));
  yigit.quti.visible = true;
  await animatsiya(700, gulOch);
  await kut(2200);
  savolniKorsat();
}

function animatsiya(ms, f) {
  return new Promise((ok) => {
    const t0 = performance.now();
    const q = () => {
      let t = Math.min(1, (performance.now() - t0) / ms);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      f(e); if (t < 1) setTimeout(q, 16); else ok();
    };
    q();
  });
}

let yoqSoni = 0;
function savolniKorsat() {
  holat.bosqich = 'savol';
  yoqSoni = 0;
  const ekran = $('savol').querySelector('.ekran'); ekran.classList.remove('xursand');
  $('mushuk').innerHTML = mushukSVG(false);
  $('savolMatn').textContent = cfg.savol;
  $('hazil').innerHTML = '&nbsp;';
  const ha = $('haTug'), yoq = $('yoqTug');
  ha.textContent = cfg.ha || 'Ha'; yoq.textContent = cfg.yoq || "Yo'q";
  ha.style.fontSize = ha.style.padding = ha.style.width = ''; yoq.style.transform = '';
  yoq.style.opacity = yoq.style.display = yoq.style.pointerEvents = yoq.style.transition = '';
  $('savol').querySelector('.tugmalar').hidden = false;
  $('savol').hidden = false;
}

let xotiraOvoz = null, xotiraMusiqa = false;
function xotiraYop() {
  $('xotira').hidden = true;
  if (xotiraOvoz) { xotiraOvoz.pause(); }
  if (xotiraMusiqa) { musiqaYoq(true); musiqaTugma(); }
}
function xotiraKorsat() {
  const r = cfg.rasmlar[cfg.yoqRasm || 0] || cfg.rasmlar[0];
  $('xotiraImg').src = (r && r.src) || namunaURL(0, 600, 768);
  $('xotira').hidden = false;
  xotiraMusiqa = musiqaYoniqmi();
  if (xotiraMusiqa) { musiqaYoq(false); musiqaTugma(); }
  if (cfg.yoqOvoz) {
    try {
      xotiraOvoz = xotiraOvoz || new Audio(cfg.yoqOvoz);
      xotiraOvoz.currentTime = 0; xotiraOvoz.onended = xotiraYop;
      const pr = xotiraOvoz.play(); if (pr && pr.catch) pr.catch(() => {});
    } catch (_) {}
  }
}

function yoqBosildi() {
  yoqSoni++;
  if (yoqSoni === 1 && cfg.yoqOvoz !== undefined) xotiraKorsat();
  const h = cfg.hazillar && cfg.hazillar.length ? cfg.hazillar : ['🥺'];
  $('hazil').textContent = h[(yoqSoni - 1) % h.length];
  const n = Math.min(yoqSoni, 7);
  const ha = $('haTug');
  ha.style.fontSize = (20 + n * 8) + 'px';
  ha.style.padding = `${12 + n * 5}px ${44 + n * 18}px`;
  $('yoqTug').style.transform = `translate(${(Math.random() - .5) * 30}px, ${(Math.random() - .5) * 16}px) scale(${Math.max(0.7, 1 - n * 0.04)})`;
  if (yoqSoni === 2) gapir('🥺🥺', 1800);
  if (yoqSoni >= 6) {
    // 6 martadan keyin "Yo'q" butunlay yo'qoladi, faqat katta "Ha" qoladi
    $('hazil').textContent = h[h.length - 1];
    const y = $('yoqTug'); y.style.transition = 'opacity .5s, transform .5s';
    y.style.opacity = '0'; y.style.transform = 'scale(0.2)'; y.style.pointerEvents = 'none';
    setTimeout(() => { y.style.display = 'none'; }, 500);
    ha.style.fontSize = 'clamp(44px, 14vw, 72px)'; ha.style.padding = '26px 0'; ha.style.width = 'min(100%, 440px)';
  }
}

async function haBosildi() {
  if (holat.bosqich !== 'savol') return;
  holat.bosqich = 'ha';
  yaltiroq();
  const ekran = $('savol').querySelector('.ekran'); ekran.classList.add('xursand');
  $('mushuk').innerHTML = mushukSVG(true);
  $('savolMatn').textContent = cfg.yakun;
  $('hazil').textContent = `${cfg.kimdan} ❤️ ${cfg.kimga}`;
  $('savol').querySelector('.tugmalar').hidden = true;
  ekranChiz(true);
  yogish = 26;
  for (let i = 0; i < 24; i++) yurak3d(qiz.g.position);
  await kut(900);
  await animatsiya(500, (t) => gulOch(1 - t));
  yigit.quti.visible = false;
  animatsiya(900, (t) => (yigit.tiz = 1 - t));
  await kut(2800);
  $('savol').hidden = true;
  yogish = 5;
  await kut(1100);
  opishSorovi();
}

function opishSorovi() {
  holat.bosqich = 'opish';
  $('opishMatn').textContent = `${cfg.kimdan} seni o'pmoqchi`;
  $('opish').hidden = false;
}

async function opish() {
  $('opish').hidden = true;
  holat.bosqich = 'opishyapti';
  yaltiroq();
  const q = qiz.g.position;
  holat.yuzlash = false;
  await bor(yigit, [[q.x - 0.44, q.z]]);
  holat.yuzlash = true;
  kam.kino = portret()
    ? { pos: new THREE.Vector3(0.35, 1.6, q.z + 3.1), look: new THREE.Vector3(q.x - 0.22, 1.42, q.z) }
    : { pos: new THREE.Vector3(1.9, 1.7, q.z + 3.4), look: new THREE.Vector3(q.x - 0.22, 1.45, q.z) };
  await animatsiya(1300, (t) => { qiz.quch = t; yigit.quch = t; });
  yogish = 30;
  const taymer = setInterval(() => { for (let i = 0; i < 4; i++) yurak3d({ x: q.x - 0.22, z: q.z }); }, 220);
  setTimeout(() => clearInterval(taymer), 6000);
  await kut(2600);
  yogish = 10;
  $('finalMatn').textContent = cfg.oxirgi;
  $('final').hidden = false;
  holat.bosqich = 'final';
}

async function yanaSayr() {
  $('final').hidden = true;
  yogish = 0;
  await animatsiya(700, (t) => { qiz.quch = 1 - t; yigit.quch = 1 - t; });
  holat.yuzlash = false;
  holat.bosqich = 'erkin'; holat.boshqar = true; kam.kino = null;
  kam.yaw = Math.atan2(-Math.sin(qiz.g.rotation.y), -Math.cos(qiz.g.rotation.y));
  if (sensor) $('joystik').hidden = false;
}

function qaytadan() {
  $('final').hidden = true; $('opish').hidden = true; $('savol').hidden = true;
  yogish = 0; yzarra = []; aytildi.clear(); holat.yuzlash = false;
  ekranChiz(false); joylashtir();
  holat.bosqich = 'sayr'; holat.boshqar = true;
  if (sensor) $('joystik').hidden = false;
  setTimeout(() => gapir(cfg.salom, 3400), 1200);
}

/* ---------------- Boshqaruv ---------------- */
const sensor = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
function boshqaruv() {
  if (sensor) document.body.classList.add('sensor');
  addEventListener('keydown', (e) => { if (e.target.closest('input,textarea')) return; kirish.tugma.add(e.code); });
  addEventListener('keyup', (e) => kirish.tugma.delete(e.code));
  addEventListener('blur', () => kirish.tugma.clear());

  const js = $('joystik'), tut = $('jsTutqich');
  let jsId = null, jx = 0, jy = 0;
  const jsHar = (e) => {
    const r = js.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy), R = 46;
    if (m > R) { dx = dx / m * R; dy = dy / m * R; }
    tut.style.transform = `translate(${dx}px, ${dy}px)`;
    kirish.x = dx / R; kirish.y = -dy / R;
  };
  js.addEventListener('pointerdown', (e) => { jsId = e.pointerId; js.setPointerCapture(e.pointerId); jsHar(e); e.preventDefault(); });
  js.addEventListener('pointermove', (e) => { if (e.pointerId === jsId) jsHar(e); });
  const jsTug = (e) => { if (e.pointerId !== jsId) return; jsId = null; kirish.x = kirish.y = 0; tut.style.transform = ''; };
  js.addEventListener('pointerup', jsTug); js.addEventListener('pointercancel', jsTug);

  const cv = $('sahna');
  let sId = null, sx = 0, sy = 0, bosX = 0, bosY = 0;
  cv.addEventListener('pointerdown', (e) => {
    if (sId !== null) return;
    sId = e.pointerId; sx = bosX = e.clientX; sy = bosY = e.clientY; cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sId || !holat.boshqar) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY;
    kam.yaw -= dx * 0.006; kam.pitch = Math.max(0.05, Math.min(0.9, kam.pitch + dy * 0.004));
    if (Math.hypot(e.clientX - bosX, e.clientY - bosY) > 8) kam.surish = true;
  });
  const sTug = (e) => {
    if (e.pointerId !== sId) return;
    sId = null;
    if (!kam.surish && holat.boshqar) rasmgaBosildi(e);
    kam.surish = false;
  };
  cv.addEventListener('pointerup', sTug); cv.addEventListener('pointercancel', sTug);
  cv.addEventListener('wheel', (e) => { kam.dist = Math.max(2.4, Math.min(6.5, kam.dist + e.deltaY * 0.003)); e.preventDefault(); }, { passive: false });
}

const _ndc = new THREE.Vector2();
function rasmgaBosildi(e) {
  _ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  nur.setFromCamera(_ndc, camera); nur.far = 12;
  const h = nur.intersectObjects(rasmMeshlar, false)[0];
  if (!h) return;
  const i = h.object.userData.i, r = cfg.rasmlar[i];
  $('korishImg').src = r.src || namunaURL(i, 600, 768);
  $('korishIzoh').textContent = r.izoh || '';
  $('korish').hidden = false;
}

function musiqaTugma() { $('musiqa').classList.toggle('ochiq', musiqaYoniqmi()); }
function tugmalar() {
  $('musiqa').onclick = () => { musiqaYoq(!musiqaYoniqmi()); musiqaTugma(); };
  $('yoqTug').onclick = yoqBosildi;
  $('xotiraYop').onclick = xotiraYop;
  $('yoqTug').addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') $('yoqTug').style.transform = `translate(${(Math.random() - .5) * 60}px, ${(Math.random() - .5) * 24}px)`; });
  $('haTug').onclick = haBosildi;
  $('opishHa').onclick = opish;
  $('hozirEmas').onclick = () => {
    $('opish').hidden = true; gapir("mayli... keyinroq 🥺", 2600);
    setTimeout(() => { if (holat.bosqich === 'opish') $('opish').hidden = false; }, 5000);
  };
  $('sayr').onclick = yanaSayr;
  $('qayta').onclick = qaytadan;
  $('korish').onclick = () => ($('korish').hidden = true);
}

/* ---------------- Kadr ---------------- */
let vaqt = 0;
function kadr() { adim(Math.min(0.05, clock.getDelta()), true); }
function adim(dt, chiz) {
  vaqt += dt; const t = vaqt;
  if (holat.boshqar) {
    qizniYurgiz(dt);
    yigitErgashsin(dt);
    rasmGaplari();
    if (holat.bosqich === 'sayr' && qiz.g.position.z < P2 - 3.6) taklif();
  } else {
    maqsadgaBor(qiz, dt, 1.9);
    maqsadgaBor(yigit, dt, 2.2);
    if (holat.yuzlash) {
      const q = qiz.g.position, y = yigit.g.position;
      if (!qiz.maqsad) burilsin(qiz, Math.atan2(y.x - q.x, y.z - q.z), dt, 5);
      if (!yigit.maqsad) burilsin(yigit, Math.atan2(q.x - y.x, q.z - y.z), dt, 5);
    }
  }
  pozaQoy(qiz, t, dt); pozaQoy(yigit, t, dt);
  if (holat.alangalar) holat.alangalar.forEach((a, i) => { const f = 1 + Math.sin(t * 13 + i * 1.7) * 0.08 + Math.sin(t * 7.3 + i) * 0.05; a.scale.set(0.12 * f, 0.18 * f, 1); });
  kameraYangila(dt);
  yuraklar3dYangila(dt);
  if (!chiz) return;
  renderer.render(scene, camera);
  yorliqlarJoyla();
  yuraklarChiz(dt);
}

// Sinov uchun (brauzerda tekshirish): window.__muzey
window.__muzey = { holat, qiz: () => qiz, yigit: () => yigit, kam, taklif, haBosildi, yoqBosildi, opish, qaytadan };

/* ---------------- Telefonda surganda saytdan chiqib ketmaslik ---------------- */
(() => {
  // 1) Sahifa umuman siljimasin, brauzer imo-ishoralariga tegmasin
  const ichida = (t) => t && t.closest && t.closest('#tahrir, input, textarea, select, .th-tana');
  const tm = (e) => { if (!ichida(e.target)) e.preventDefault(); };
  document.addEventListener('touchmove', tm, { passive: false });
  // Chap/o'ng chetdan boshlangan surish (iOS "orqaga" imo-ishorasi) ni ushlaymiz
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; if (!t || ichida(e.target)) return;
    if (t.clientX < 28 || t.clientX > innerWidth - 28) e.preventDefault();
  }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  // 2) "Orqaga" bosilsa yoki surilsa ham sahifa yopilmasin: tarixga qo'shimcha qadam qo'yamiz
  try {
    if (!/[?&]test/.test(location.search)) {
      history.pushState({ muzey: 1 }, '', location.href);
      addEventListener('popstate', () => { history.pushState({ muzey: 1 }, '', location.href); });
    }
  } catch (_) {}
})();
