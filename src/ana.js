import * as THREE from 'three';
import { deniz, su, DAIRELER, kiyiUzakligi, LIMAN, RUZGAR, ruzgarX, ruzgarZ, GEMI } from './dalga.js';
import { U, havaGuncelle } from './ortak.js';
import { izYap, denizYap, gokYap } from './denizgor.js';
import { islemeYap } from './isleme.js';
import { severnModel } from './severn.js';
import { radarYap } from './radar.js';
import { dunyaModel, gemiModel, insanYap, sandikModel } from './modeller.js';
import { ruzgarYap, yagmurYap, serpintiYap, tepeSerpinti, huzmeYap, parilti, atesYap } from './efekt.js';
import { oyunYap, basla, tekrar, adim, duduk, seferBasla, SEFERLER, TOPLAM } from './kural.js';
import { POZ } from './tekne.js';
import { ses, sesAc, sesGuncelle, sesKis, sessizMi, safakMuzik } from './ses.js';
import { botGirdi } from './bot.js';

const $ = (s) => document.querySelector(s), par = new URLSearchParams(location.search), BOT = par.has('bot');
const DT = 1 / 120, kis = (a, b, x) => Math.max(a, Math.min(b, x)), ara = (a, b, t) => a + (b - a) * t;
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.info.autoReset = false;
const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(58, 1, 0.3, 1400);
sahne.fog = new THREE.FogExp2(0x0a1216, 0.0052);
const isleme = islemeYap(renderer), iz = izYap(renderer), denizG = denizYap(iz);
sahne.add(gokYap(), denizG.mesh);

const o = oyunYap();
const tekneG = severnModel(), NK = tekneG.nokta; tekneG.rotation.order = 'YXZ'; sahne.add(tekneG);
const dunya = dunyaModel(); sahne.add(dunya); const gemi = gemiModel(); sahne.add(gemi);
const kisiG = Array.from({ length: 5 }, () => { const g = insanYap(); g.visible = false; sahne.add(g); return g; });
const sandikG = Array.from({ length: 9 }, (_, i) => { const g = sandikModel(i % 5); g.visible = false; sahne.add(g); return g; });
const halat = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)), new THREE.LineBasicMaterial({ color: 0xffe0a8 })); halat.frustumCulled = false; halat.visible = false; sahne.add(halat);
const yagmur = yagmurYap(), serp = serpintiYap(); const ruzg = ruzgarYap(); sahne.add(yagmur.mesh, serp.mesh, ruzg.mesh);
const huzme = huzmeYap(78, 11, 0xfff0cf, 0.55); sahne.add(huzme);
const fenerH = [0, Math.PI].map((a) => { const h = huzmeYap(330, 15, 0xffdf9e, 0.95); h.position.copy(U.uFP.value); h.position.y = 42.4; h.kay = a; sahne.add(h); return h; }); U.uFP.value.y = 42.4;
const hale = parilti(26); sahne.add(hale.mesh);
const ates = atesYap(); const atesler = gemi.ates.flatMap(([x, y, z], i) => [0, 1, 2].map((j) => { const k = ates.yap(0, 0, 0, 7 - j * 1.3, 12 - j * 2.4); k.yer = new THREE.Vector3(x + (j - 1) * 2.6, y - 1, z + Math.sin(j * 4 + i) * 2.4); sahne.add(k); return k; }));
// ışıklar
const gokI = new THREE.HemisphereLight(0x6f93a8, 0x0a1518, 0.42), yonI = new THREE.DirectionalLight(0x9fc4ff, 0.2);
const proI = new THREE.SpotLight(0xffeecb, 5, 170, 0.24, 0.55, 0), gemiI = new THREE.PointLight(0xff7a28, 0, 90, 1.6), limI = new THREE.PointLight(0xffb868, 260, 70, 1.7), guvI = new THREE.PointLight(0xffe0bd, 5, 13, 1.2);
limI.position.set(13, 8, 56); sahne.add(gokI, yonI, yonI.target, proI, proI.target, gemiI, limI, guvI);

// --- girdi ---
const bas = new Set(), fare = { x: 0, y: -0.15 }, cub = { x: 0, y: 0 }; let duraklat = false;
addEventListener('keydown', (e) => { if (e.repeat) return; bas.add(e.code); if (e.code === 'Space') { e.preventDefault(); if (o.durum === 'oyun') duduk(o); } if (e.code === 'KeyP' && o.durum === 'oyun') { duraklat = !duraklat; $('#ip span').textContent = duraklat ? 'DURAKLATILDI (P)' : ''; } if (e.code === 'KeyM') $('#ssz').click(); if (e.code === 'KeyH') { buyukHarita = !buyukHarita; $('#hrt').classList.toggle('b', buyukHarita); } });
addEventListener('keyup', (e) => bas.delete(e.code)); addEventListener('blur', () => { bas.clear(); cub.x = cub.y = 0; });
const nisan = (e) => { fare.x = (e.clientX / innerWidth) * 2 - 1; fare.y = 1 - (e.clientY / innerHeight) * 2; };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.target === $('#c')) nisan(e); });
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') $('#dok').classList.add('a'); if (e.target === $('#c')) nisan(e); });
{ const c = $('#cu'), i = c.firstElementChild; const h = (e) => { const r = c.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2; const l = Math.max(1, Math.hypot(x, y)); cub.x = x / l; cub.y = y / l; i.style.transform = `translate(${cub.x * 40}px,${-cub.y * 40}px)`; }; c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); h(e); }; c.onpointermove = (e) => { if (e.buttons) h(e); }; c.onpointerup = c.onpointercancel = () => { cub.x = cub.y = 0; i.style.transform = ''; }; }
$('#du').onclick = () => duduk(o);
$('#ssz').onclick = () => { sesKis(!sessizMi()); $('#ssz').textContent = sessizMi() ? 'Sesi aç' : 'Sesi kapat'; $('#ssz').blur(); };
if (par.has('sessiz')) $('#ssz').click();
const girdi = () => { if (BOT) return botGirdi(o); const v = (a, b) => (bas.has(a) || bas.has(b) ? 1 : 0); return { gaz: kis(-1, 1, v('KeyW', 'ArrowUp') - v('KeyS', 'ArrowDown') + cub.y), dumen: kis(-1, 1, v('KeyD', 'ArrowRight') - v('KeyA', 'ArrowLeft') + cub.x) }; };

// --- arayüz ---
const goster = (s, v) => $(s).classList.toggle('gizli', !v);
let telBit = 0, basBit = 0; const best = () => { try { return +localStorage.getItem('firtina-en') || 0; } catch { return 0; } };
const telsizGuncelle = (dt) => { telBit -= dt; if (telBit <= 0) { const m = o.telsiz.shift(); const t = $('#tel'); if (m) { const [a, ...b] = m.split(': '); t.replaceChildren(Object.assign(document.createElement('b'), { textContent: a + '  ' }), b.join(': ')); t.style.opacity = 1; telBit = 2.2 + m.length * 0.045; ses.telsiz(); } else if (t.style.opacity !== '0') t.style.opacity = 0; } };
const baslik = (a, b) => { $('#bas b').textContent = a; $('#bas span').textContent = b; goster('#bas', true); basBit = 3.4; };
const isaret = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.append(document.createElement('span')); $('#isa').append(d); return d; });
const pusE = Array.from({ length: 14 }, () => { const i = document.createElement('i'); $('#pus').append(i); return i; });
const YON = [['K', 0], ['KB', 45], ['B', 90], ['GB', 135], ['G', 180], ['GD', 225], ['D', 270], ['KD', 315]];
const gv = new THREE.Vector3(), radar = radarYap($('#rad'), $('#rzg')); let buyukHarita = false, hudZ = 0;
function hud() {
  const t = goruntu, W = innerWidth, H = innerHeight; $('#gv').textContent = Math.ceil(o.tekne.govde); $('#gc').style.transform = `scaleX(${o.tekne.govde / 100})`; $('#gc').style.background = o.tekne.govde < 35 ? 'var(--t)' : 'var(--k)'; $('#dc').style.transform = `scaleX(${1 - o.dudukBekle / 6})`; $('#ku').textContent = o.kurtulan; $('#hz b').textContent = Math.round(Math.abs(o.tekne.hiz) * 1.94); $('#rg b').textContent = Math.round(18 + deniz.siddet * 34 + Math.sin(deniz.t * 0.8) * 4); { const z = performance.now(); if (z - hudZ > 60) { radar(o, t, Math.atan2(kam.getWorldDirection(gv).x, gv.z), Math.min(0.2, (z - hudZ) / 1000), buyukHarita); hudZ = z; } }
  const ks = $('#ks'); while (ks.children.length < o.kisiler.length) ks.append(document.createElement('i')); while (ks.children.length > o.kisiler.length) ks.lastChild.remove();
  o.kisiler.forEach((k, i) => { const e = ks.children[i]; e.className = { suda: '', teknede: 't', kurtuldu: 'k', kayip: 'x' }[k.durum]; e.style.setProperty('--g', (k.guc / k.tamGuc).toFixed(3)); });
  const kyaw = Math.atan2(kam.getWorldDirection(gv).x, gv.z), pw = $('#pus').clientWidth; let n = 0;
  const koy = (yaw, y, c) => { let f = yaw - kyaw; f = Math.atan2(Math.sin(f), Math.cos(f)); const e = pusE[n++]; if (Math.abs(f) > 1.25) { e.style.opacity = 0; return; } e.style.opacity = 1; e.style.left = pw / 2 - (f / 1.25) * (pw / 2) + 'px'; if (e.textContent !== y) e.textContent = y; e.className = c; };
  const fy = Math.atan2(LIMAN.x - t.x, LIMAN.z - t.z); for (const [a, d] of YON) { const y = (d * Math.PI) / 180; if (Math.cos(y - fy) < 0.93) koy(y, a, ''); }
  koy(Math.atan2(LIMAN.x - t.x, LIMAN.z - t.z), `FENER ${Math.round(Math.hypot(LIMAN.x - t.x, LIMAN.z - t.z))} m`, 'f');
  let m = 0; for (const k of o.kisiler) { const d = isaret[m++]; if (k.durum !== 'suda' || k.gorun <= 0 || o.durum !== 'oyun') { d.style.opacity = 0; continue; } if (n < 14) koy(Math.atan2(k.x - t.x, k.z - t.z), '●', 'k'); gv.set(k.x, k.y + 1, k.z).project(kam); const on = gv.z < 1 && Math.abs(gv.x) < 1.02; d.style.opacity = on ? Math.min(1, k.gorun) : 0; d.style.transform = `translate(${(gv.x * 0.5 + 0.5) * W}px,${(0.5 - gv.y * 0.5) * H}px)`; d.firstChild.textContent = Math.round(Math.hypot(k.x - t.x, k.z - t.z)) + ' m'; }
  while (n < 14) pusE[n++].style.opacity = 0;
  if (!duraklat) { const al = o.kisiler.reduce((a, k) => (k.durum === 'suda' ? Math.max(a, k.al) : a), 0); $('#ip span').textContent = o.durum === 'oyun' ? o.ipucu : ''; $('#ip .cub').style.opacity = al > 0 && o.durum === 'oyun' ? 1 : 0; $('#ip .cub i').style.transform = `scaleX(${al})`; }
  const v = deniz.dev, gel = v.acik && o.durum === 'oyun' && v.dx * t.x + v.dz * t.z - v.c > 8 && Math.hypot(t.x - LIMAN.x, t.z - LIMAN.z) > 60; goster('#dev', gel); if (gel) { let f = Math.atan2(-v.dx, -v.dz) - kyaw; $('#dev svg').style.transform = `rotate(${-f}rad)`; }
}
function sonEkran() {
  const n = o.kurtulan, b = Math.max(n, best()); try { localStorage.setItem('firtina-en', b); } catch { /* özel pencere */ }
  $('#son h2').textContent = n === TOPLAM ? 'Hepsi evde.' : n >= 9 ? 'Gün doğdu.' : 'Deniz sustu.';
  $('#son p').textContent = `${n} kişi kurtuldu${o.kayip ? `, ${o.kayip} kişi denizde kaldı` : ''}. Süre ${Math.floor(o.sure / 60)} dakika ${Math.round(o.sure % 60)} saniye. En iyin ${b}.`; $('#tb').textContent = 'Yeniden denize açıl'; goster('#son', true); goster('#hud', false);
}
$('#bs').onclick = () => { sesAc(); safakMuzik(false); goster('#menu', false); goster('#hud', true); basla(o); telBit = 0; sifirla(); };
$('#tb').onclick = () => { sesAc(); safakMuzik(false); goster('#son', false); goster('#hud', true); if (o.durum === 'batti') tekrar(o); else basla(o); telBit = 0; sifirla(); };

// --- mürettebat ---
function murettebat(dt, t) {
  const { kaptan: k, isikci: q, halatci: h, kolKoy } = tekneG, z = deniz.t, den = o.tekne.dumen; let ip = o.kisiler.find((a) => a.durum === 'suda' && a.al > 0);
  for (const a of [k, q, h]) { a.rotation.z += (-t.roll * 0.55 - a.rotation.z) * Math.min(1, dt * 5); a.rotation.x += (t.pitch * 0.5 - a.rotation.x) * Math.min(1, dt * 5); }
  kolKoy(k.kollar[0], -0.95 + den * 0.34, 0.12, -0.75 - den * 0.2); kolKoy(k.kollar[1], -0.95 - den * 0.34, -0.12, -0.75 + den * 0.2); k.bas.rotation.y = -den * 0.6 + Math.sin(z * 0.5) * 0.15; k.rotation.y = -den * 0.12;
  const f = Math.atan2(U.uPY.value.x, U.uPY.value.z) - t.yaw, g = Math.atan2(Math.sin(f), Math.cos(f)); q.rotation.y += (g - q.rotation.y) * Math.min(1, dt * 6);
  if (ip) { const a = Math.atan2(ip.x - t.x, ip.z - t.z) - t.yaw, yan = Math.sin(a) > 0 ? 1 : -1; h.position.x += (1.8 * yan - h.position.x) * Math.min(1, dt * 3); h.rotation.y += (a - h.rotation.y) * Math.min(1, dt * 5); const c = Math.sin(z * 7); kolKoy(h.kollar[0], -1.35 + c * 0.35, 0.05, -0.5 - c * 0.35); kolKoy(h.kollar[1], -1.35 - c * 0.35, -0.05, -0.5 + c * 0.35); }
  else { h.rotation.y += ((h.position.x > 0 ? 1.9 : -1.9) - h.rotation.y) * Math.min(1, dt * 3); kolKoy(h.kollar[0], -0.9, 0.35, -0.35); kolKoy(h.kollar[1], -0.9, -0.35, -0.35); h.bas.rotation.y = Math.sin(z * 0.7) * 0.6; }
}

// --- olaylar ---
let sarsinti = 0, flas = 0, flasZ = 0, hasarK = 0, karart = 1, kisaKal = 0; const damga = [];
const yerPan = (x, z) => { const t = goruntu, a = Math.atan2(x - t.x, z - t.z) - kamYaw; return kis(-1, 1, -Math.sin(a)); };
function sicrat(guc, on = 1) { const t = o.tekne, s = Math.sin(t.yaw), c = Math.cos(t.yaw); const n = Math.round(60 + guc * 170); for (let i = 0; i < n; i++) { const y = Math.random() < 0.5 ? 1 : -1, l = (2.5 + Math.random() * 3.4) * on, w = 1.4 * y, h = 2 + Math.random() * 6.5 * guc + 1.5, yn = (3 + Math.random() * 6 * guc) * y; serp.at(t.x + s * l + c * w, t.y + 0.4, t.z + c * l - s * w, t.vx * 0.55 + c * yn + s * 2, h, t.vz * 0.55 - s * yn + c * 2, 1.2 + Math.random() * 2.6 * (0.6 + guc), 0.9 + Math.random() * 1.0); } }
function olayla() {
  for (const e of o.olaylar) {
    if (e.tip === 'cakil') { sicrat(e.guc); ses.cakil(e.guc); sarsinti = Math.max(sarsinti, 0.25 + e.guc * 0.55); }
    else if (e.tip === 'carpma') { ses.carpma(e.guc); sarsinti = Math.max(sarsinti, 0.5 + e.guc); hasarK = Math.min(1, 0.4 + e.guc); }
    else if (e.tip === 'devVurdu') { ses.dev(e.guc); sicrat(1.4); sicrat(1.3, -1); sarsinti = 1.7; hasarK = 1; }
    else if (e.tip === 'devAsildi') { ses.dev(0.45); sarsinti = 0.8; }
    else if (e.tip === 'devGeliyor') ses.alarm();
    else if (e.tip === 'simsek') { flasZ = 0; flas = 1; U.uSimsekYon.value.set(Math.sin(e.yon), 0.3, Math.cos(e.yon)).normalize(); cakmaYap(e.yon); ses.gok(e.uzak, kis(-1, 1, -Math.sin(e.yon - kamYaw))); }
    else if (e.tip === 'duduk') ses.duduk(); else if (e.tip === 'islik') ses.islik(e.gecik, yerPan(e.x, e.z), Math.hypot(e.x - o.tekne.x, e.z - o.tekne.z));
    else if (e.tip === 'halat') ses.halat(); else if (e.tip === 'alindi') { ses.alindi(); telBit = Math.min(telBit, 0.3); } else if (e.tip === 'indi') ses.indi(e.n); else if (e.tip === 'kayip') ses.kayip();
    else if (e.tip === 'sefer') { baslik(SEFERLER[e.n].ad, `${e.n + 1}. sefer, ${SEFERLER[e.n].yer.length} kişi`); telBit = 1.2; }
    else if (e.tip === 'batti') { ses.dev(0.8); setTimeout(() => { if (o.durum !== 'batti') return; $('#son h2').textContent = 'Poyraz battı.'; $('#son p').textContent = 'Fener hâlâ yanıyor. Bu seferin başından devam edersin.'; $('#tb').textContent = 'Yeniden denize açıl'; goster('#son', true); goster('#hud', false); }, 2600); }
    else if (e.tip === 'safak') { safakMuzik(true); goster('#hud', false); telBit = 0; } else if (e.tip === 'sonuc') sonEkran();
  }
  o.olaylar.length = 0;
}
// şimşek dalı
const dal = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 11, 16), side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); dal.frustumCulled = false; dal.renderOrder = 1.5; dal.visible = false; sahne.add(dal);
function cakmaYap(yon) {
  const p = [], R = 620, yn = [Math.cos(yon), -Math.sin(yon)], ser = (a, b, w) => { const [x, y] = a, [q, r] = b; p.push(x - w, y, 0, x + w, y, 0, q - w * 0.8, r, 0, x + w, y, 0, q + w * 0.8, r, 0, q - w * 0.8, r, 0); };
  const kol = (x, y, w, dx, son) => { while (y > son && w > 0.12) { const nx = x + dx + (Math.random() - 0.5) * 30, ny = y - 12 - Math.random() * 16; ser([x, y], [nx, ny], w); if (Math.random() < 0.2 && w > 0.6) kol(nx, ny, w * 0.45, (Math.random() - 0.5) * 26, y - 60 - Math.random() * 90); x = nx; y = ny; w *= 0.985; } };
  kol(0, 330, 1.5, (Math.random() - 0.5) * 6, -5); for (let i = 0; i < p.length; i += 3) { const x = p[i]; p[i] = kam.position.x + Math.sin(yon) * R + yn[0] * x; p[i + 2] = kam.position.z + Math.cos(yon) * R + yn[1] * x; }
  dal.geometry.dispose(); dal.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
}

// --- kamera ve çizim ---
const eski = {}, goruntu = {}; let kamYaw = 0, kamY = 6, biriken = 0, bakX = 0, bakY = 0, fenerAci = 0;
const nis = new THREE.Vector3(), isin = new THREE.Vector3(), hedef = new THREE.Vector3(), kp = new THREE.Vector3(), lp = new THREE.Vector3();
function sifirla() { for (const a of POZ) eski[a] = goruntu[a] = o.tekne[a]; kamYaw = o.tekne.yaw; kamY = o.tekne.y + 6; biriken = 0; karart = 1; }
// tekneden kameraya giden yol kayaya girmeden ne kadar açık (0-1)
let kamAc = 1, safAci = null;
function acikYol(x0, z0, x1, z1) { for (let i = 1; i <= 16; i++) { const a = i / 16, x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * a; for (const c of DAIRELER) if (Math.hypot(x - c.x, z - c.z) < c.r + 2.5) return Math.max(0.35, (i - 1) / 16); } return 1; }

function kamera(dt, t) {
  bakX += (fare.x - bakX) * Math.min(1, dt * 4); bakY += (fare.y - bakY) * Math.min(1, dt * 4);
  const hiz = o.tekne.hiz; sarsinti = Math.max(0, sarsinti - dt * 1.5); const s2 = sarsinti * sarsinti, z = performance.now() / 1000;
  let fov = 60;
  if (o.durum === 'oyun' || o.durum === 'batti') {
    safAci = null; let f = t.yaw - kamYaw; f = Math.atan2(Math.sin(f), Math.cos(f)); kamYaw += f * Math.min(1, dt * 2.6);
    const a = kamYaw - bakX * 0.55, uz = 17 + kis(0, 3, hiz * 0.15), dev = deniz.dev.acik ? kis(0, 1, deniz.dev.H / 10) : 0;
    kamY += (t.y + 6.2 + dev * 1.0 - kamY) * Math.min(1, dt * 3.4);
    kp.set(t.x - Math.sin(a) * uz, kamY, t.z - Math.cos(a) * uz); hedef.set(t.x + Math.sin(a) * 9, ara(t.y, kamY - 4.9, 0.45) + 3.2 + bakY * 1.4, t.z + Math.cos(a) * 9); fov = 60 + kis(0, 13, hiz * 0.75);
  } else { // menü, şafak: sinema kamerası
    const sf = o.durum === 'safak' || o.durum === 'sonuc', a = sf ? -2.55 + Math.min(1, (o.safakSure || 0) / 20) * 0.35 + t.yaw * 0 : t.yaw + 2.45 + Math.sin(z * 0.07) * 0.35, r = sf ? 21 : 19;
    if (sf) { kp.set(t.x + Math.sin(a + 5.0) * r, t.y + 3.4, t.z + Math.cos(a + 5.0) * r); hedef.set(t.x + U.uGunes.value.x * 6, t.y + 3.4, t.z + U.uGunes.value.z * 6); const g0 = Math.atan2(-U.uGunes.value.x, -U.uGunes.value.z); if (safAci === null) { safAci = 0.22; let en = -1; for (const q of [0.22, -0.22, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1, 1.4, -1.4]) { const m = acikYol(t.x, t.z, t.x + Math.sin(g0 + q) * r, t.z + Math.cos(g0 + q) * r); if (m > en + 0.01) { en = m; safAci = q; } } } const k = g0 + safAci + Math.sin(z * 0.05) * 0.06; kp.set(t.x + Math.sin(k) * r, t.y + 3.6, t.z + Math.cos(k) * r); if (Math.min(kiyiUzakligi(kp.x, kp.z), kiyiUzakligi((kp.x + t.x) / 2, (kp.z + t.z) / 2)) < 3) kp.y += 5; }
    if (!sf) { kp.set(t.x + Math.sin(a) * r, t.y * 0.5 + 3.4, t.z + Math.cos(a) * r); const yan = innerWidth > 760 ? 5.5 : 0; hedef.set(t.x + Math.cos(a) * -yan, t.y * 0.7 + 2.6, t.z + Math.sin(a) * yan); }
    kamY = kp.y; kamYaw = Math.atan2(hedef.x - kp.x, hedef.z - kp.z); fov = 46;
  }
  { const m = o.durum === 'menu' ? 1 : acikYol(t.x, t.z, kp.x, kp.z); kamAc = m < kamAc ? m : kamAc + (m - kamAc) * Math.min(1, dt * 1.5); kp.x = t.x + (kp.x - t.x) * kamAc; kp.z = t.z + (kp.z - t.z) * kamAc; kp.y += (1 - kamAc) * 5; }
  const sh = su(kp.x, kp.z).y + 1.5; if (kp.y < sh) { kp.y = sh; kamY = Math.max(kamY, sh); }
  kam.position.copy(kp); kam.position.x += Math.sin(z * 41) * s2 * 0.28; kam.position.y += Math.sin(z * 53 + 1) * s2 * 0.34; kam.up.set(0, 1, 0); kam.lookAt(hedef); kam.rotateZ(-t.roll * 0.16 * (Math.cos(t.yaw - kamYaw)) + Math.sin(z * 37) * s2 * 0.02);
  kam.fov += (fov - kam.fov) * Math.min(1, dt * 2.5); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
}
function ciz(dt, alfa) {
  const t = goruntu; for (const a of POZ) t[a] = ara(eski[a], o.tekne[a], alfa);
  havaGuncelle(o); kamera(dt, t);
  // şimşek: iki vuruşlu
  flasZ += dt; const fl = flas ? Math.max(0, Math.exp(-flasZ * 16) + 0.85 * Math.exp(-Math.pow((flasZ - 0.17) * 22, 2)) + 0.4 * Math.exp(-Math.max(0, flasZ - 0.2) * 5) * (flasZ > 0.17 ? 1 : 0)) : 0; U.uSimsek.value = fl * 1.25; dal.visible = fl > 0.12; dal.material.opacity = fl;
  sahne.fog.color.copy(U.uUfuk.value).addScalar(U.uSimsek.value * 0.13); sahne.fog.density = U.uSis.value * 1.05;
  const sf = U.uSafak.value; gokI.intensity = 0.5 + 1.5 * sf + fl * 1.6; if (sf > 0.02) { yonI.color.setRGB(1, 0.62, 0.34); yonI.intensity = 3.4 * sf; yonI.position.copy(U.uGunes.value).multiplyScalar(100); } else { yonI.color.setRGB(0.68, 0.82, 1); yonI.intensity = 0.25 + fl * 3.2; yonI.position.copy(U.uSimsekYon.value).multiplyScalar(100); }
  yonI.position.add(tekneG.position); yonI.target.position.copy(tekneG.position);

  tekneG.position.set(t.x, t.y, t.z); tekneG.rotation.set(-t.pitch, t.yaw, t.roll); tekneG.radar.rotation.y += dt * 3; { const q = tekneG.bayrak.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setZ(i, Math.sin(x * 7 - deniz.t * 11) * 0.09 * x); } q.needsUpdate = true; tekneG.bayrak.rotation.y = RUZGAR - Math.PI / 2 - t.yaw; } murettebat(dt, t); const dolu = o.kisiler.filter((k) => k.durum === 'teknede').length; tekneG.oturan.forEach((p, i) => { p.visible = i < dolu; }); tekneG.updateMatrixWorld(true);
  // projektör: fare ışını ile su yüzeyi
  lp.copy(NK.lamba).applyMatrix4(tekneG.matrixWorld);
  if (BOT || o.durum === 'menu') { const k = o.kisiler.filter((q) => q.durum === 'suda' && BOT).sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z))[0]; const a = t.yaw + (o.durum === 'menu' ? Math.sin(deniz.t * 0.3) * 0.5 : 0); if (k && Math.hypot(k.x - t.x, k.z - t.z) < 90) nis.set(k.x, k.y, k.z); else nis.set(t.x + Math.sin(a) * 42, 0, t.z + Math.cos(a) * 42); }
  else { isin.set(fare.x, fare.y, 0.5).unproject(kam).sub(kam.position).normalize(); const ty = t.y * 0.4; const m = isin.y < -0.02 ? Math.min(120, (ty - kam.position.y) / isin.y) : 120; nis.copy(kam.position).addScaledVector(isin, m); if (nis.y > lp.y) nis.y = lp.y; }
  U.uPP.value.copy(lp); gv.copy(nis).sub(lp).normalize(); if (!U.hazir) { U.uPY.value.copy(gv); U.hazir = true; } U.uPY.value.lerp(gv, Math.min(1, dt * 9)).normalize(); hedef.copy(lp).add(U.uPY.value);
  const pg = U.uPG.value; proI.position.copy(lp); proI.target.position.copy(hedef); proI.intensity = 5.5 * pg; huzme.position.copy(lp); huzme.lookAt(hedef); huzme.guc.value = 0.6 * pg; huzme.visible = pg > 0.02;
  tekneG.lamba.lookAt(hedef); guvI.position.copy(NK.kic).applyMatrix4(tekneG.matrixWorld);
  fenerAci += dt * 0.5; U.uFY.value.set(Math.sin(fenerAci), Math.cos(fenerAci)); fenerH.forEach((h) => { h.rotation.set(0.05, fenerAci + h.kay, 0, 'YXZ'); h.guc.value = 1.0 * U.uFG.value; h.visible = U.uFG.value > 0.02; });

  // insanlar
  let hi = 0; const hal = (x, y, z, r, g, b, s) => { if (hi < 26) hale.koy(hi++, x, y, z, r, g, b, s); }; let hk = null;
  kisiG.forEach((g, i) => { const k = o.kisiler[i]; g.visible = !!k && k.durum === 'suda'; if (!g.visible) return; const h = su(k.x, k.z).y; g.position.set(k.x, h - 0.32 + Math.sin(deniz.t * 2 + k.faz) * 0.08, k.z); g.rotation.set(-0.22, Math.atan2(t.x - k.x, t.z - k.z), Math.sin(deniz.t * 1.4 + k.faz) * 0.16); const yk = Math.hypot(k.x - t.x, k.z - t.z), sl = yk < 95 ? 1 : 0.35, guc = k.guc / k.tamGuc;
    g.kollar.forEach((q, j) => { q.rotation.z = (j ? 1 : -1) * (0.45 + 0.42 * sl * Math.sin(deniz.t * (5 + guc * 3) + j * 1.4 + k.faz)); }); const yan = (deniz.t * 1.1 + k.faz) % 1 < 0.2 ? 1 : 0.12; g.updateMatrixWorld(); const pk = projBak(k.x, h + 0.6, k.z); hal(k.x, h + 0.95, k.z, 1.5 * yan * (0.35 + 0.65 * guc) + pk, 0.34 * yan + pk * 0.8, 0.10 * yan + pk * 0.5, 0.9 + pk * 0.6); if (k.al > 0) hk = k; });
  halat.visible = !!hk; if (hk) { const p = halat.geometry.attributes.position, h = su(hk.x, hk.z).y + 0.4; lp.set(1.6 * Math.sign(Math.cos(t.yaw) * (hk.x - t.x) - Math.sin(t.yaw) * (hk.z - t.z)), 1.9, -4.9).applyMatrix4(tekneG.matrixWorld); for (let i = 0; i < 12; i++) { const a = i / 11; p.setXYZ(i, ara(lp.x, hk.x, a), ara(lp.y, h, a) + Math.sin(a * Math.PI) * 0.7, ara(lp.z, hk.z, a)); } p.needsUpdate = true; }
  dunya.bekleyen.forEach((p, i) => { p.visible = i < o.kurtulan; }); dunya.gorevli.forEach((p, i) => { p.kollar[0].rotation.z = -0.4 + Math.sin(deniz.t * 5 + i) * 0.4; p.kollar[1].rotation.z = 2.4; });
  sandikG.forEach((g, i) => { const s = o.sandiklar[i]; g.visible = !!s; if (s) { g.position.set(s.x, s.y - 0.35, s.z); g.rotation.set(Math.sin(deniz.t * 0.9 + i) * 0.25, s.yaw + deniz.t * 0.03, Math.sin(deniz.t * 0.7 + i * 2) * 0.3); } });
  // gemi
  const sonS = o.sefer === 2 && o.durum !== 'menu', b = o.gemiBat; gemi.visible = Math.hypot(t.x - GEMI.x, t.z - GEMI.z) < 520; gemi.position.y = 1.2 - b * 9 + Math.sin(deniz.t * 0.5) * 0.4; gemi.rotation.x = -0.13 - b * 0.2 + Math.sin(deniz.t * 0.43) * 0.012; gemi.rotation.z = 0.2 + b * 0.32 + Math.sin(deniz.t * 0.37) * 0.02; gemi.updateMatrixWorld(true);
  const ag = (0.8 + 0.2 * Math.sin(deniz.t * 13) * Math.sin(deniz.t * 7.3)) * (1 - sf); ates.mal.uniforms.uG.value = ag; atesler.forEach((k) => { k.position.copy(k.yer).applyMatrix4(gemi.matrixWorld); k.visible = gemi.visible && k.position.y > -1; });
  gemiI.position.set(0, 17, -8).applyMatrix4(gemi.matrixWorld); gemiI.intensity = 2400 * ag;
  // sudaki lamba yansımaları ve haleler
  const L = (i, x, y, z, w, r, g, bb) => { U.uLK.value[i].set(x, y, z, w); U.uLR.value[i].setRGB(r, g, bb); };
  lp.copy(NK.kirmizi).applyMatrix4(tekneG.matrixWorld); L(0, lp.x, lp.y, lp.z, 1.5, 0.8, 0.05, 0.03); hal(lp.x, lp.y, lp.z, 0.9, 0.08, 0.04, 0.8);
  lp.copy(NK.yesil).applyMatrix4(tekneG.matrixWorld); L(1, lp.x, lp.y, lp.z, 1.5, 0.03, 0.6, 0.15); hal(lp.x, lp.y, lp.z, 0.05, 0.8, 0.2, 0.8);
  { const c = deniz.t * 1.6 % 1, m = (c < 0.09 || (c > 0.18 && c < 0.27)) ? 1 - sf : 0; lp.copy(NK.cakar).applyMatrix4(tekneG.matrixWorld); L(2, lp.x, lp.y, lp.z, 5, 0.03 * m, 0.16 * m, 0.6 * m); hal(lp.x, lp.y, lp.z, 0.08 * m, 0.3 * m, 1.5 * m, 1.9); } lp.copy(NK.direk).applyMatrix4(tekneG.matrixWorld); hal(lp.x, lp.y, lp.z, 0.7, 0.7, 0.75, 0.9);
  L(3, 13, 7, 60, 16, 2.4, 1.5, 0.75); L(4, gemiI.position.x, gemiI.position.y, gemiI.position.z, 26, 3.4 * ag, 1.25 * ag, 0.32 * ag); L(5, -40, 7.8, 68, 7, 0.1, 1.5, 0.5);
  const gn = 1 - sf * 0.85; for (const z of [30, 44, 58, 66]) hal(13.6, 6.45, z, 1.1 * gn, 0.7 * gn, 0.35 * gn, 2.4); hal(-40, 7.8, 68, 0.1, 1.2 * gn, 0.45 * gn, 3);
  { const d = Math.atan2(kam.position.x - U.uFP.value.x, kam.position.z - U.uFP.value.z), c = Math.abs(Math.cos(d - fenerAci)), p = Math.pow(c, 90) * 6 + 0.9; hal(U.uFP.value.x, 42.4, U.uFP.value.z, 1.1 * p * gn, 0.85 * p * gn, 0.5 * p * gn, 9 + p * 4); }
  if (gemi.visible) for (let i = 0; i < 9; i += 3) { const k = atesler[i]; hal(k.position.x, k.position.y + 5, k.position.z, 0.8 * ag, 0.26 * ag, 0.06 * ag, 26); }
  while (hi < 26) hale.koy(hi++, 0, -999, 0, 0, 0, 0, 0); hale.bitir();

  // iz, serpinti
  damga.length = 0; const tk = o.tekne, sy = Math.sin(t.yaw), cy = Math.cos(t.yaw), ka = Math.min(1, Math.abs(tk.hiz) / 9) * tk.islak; if (ka > 0.03) { const dx = tk.rx - tk.x, dz = tk.rz - tk.z; damga.push([t.x + dx - sy * 6.4, t.z + dz - cy * 6.4, 2.3, 0.95 * ka]); for (const y of [1, -1]) damga.push([t.x + dx + sy * 2.2 + cy * 1.9 * y, t.z + dz + cy * 2.2 - sy * 1.9 * y, 1.4, 0.7 * ka]); } else damga.push([tk.rx, tk.rz, 4.5, 0.2]);
  iz.guncelle(t.x, t.z, damga, dt); denizG.guncelle(kam.position.x, kam.position.z);
  const sug = tk.hiz > 5 && tk.islak > 0.35 ? dt * (tk.hiz - 4) * 17 * (0.35 + kis(0, 1.6, Math.abs(tk.vpitch) * 2.2 + deniz.siddet * 0.4)) : 0; for (let i = Math.floor(sug + Math.random()); i > 0; i--) { const y = Math.random() < 0.5 ? 1 : -1, yk = Math.random(); serp.at(t.x + sy * 4 + cy * 1.6 * y, t.y + 0.3, t.z + cy * 4 - sy * 1.6 * y, cy * (3.5 + yk * 5) * y + tk.vx * 0.62, 2 + yk * 6.2, -sy * (3.5 + yk * 5) * y + tk.vz * 0.62, 1.1 + Math.random() * 1.7, 0.7 + Math.random() * 0.5); }
  tepeSerpinti(serp, t.x, t.z, dt);
  if (deniz.dev.acik && deniz.dev.H > 4) { const v = deniz.dev; for (let i = 0; i < 5; i++) { const y = (Math.random() - 0.5) * 130, m = v.c - (v.dx * t.x + v.dz * t.z), x = t.x + v.dx * m + v.dz * y, z = t.z + v.dz * m - v.dx * y; serp.at(x, su(x, z).y + 0.3, z, v.dx * 21, 2 + Math.random() * 3, v.dz * 21, 1.4 + Math.random() * 2.4, 0.9 + Math.random() * 0.7); } }
  serp.guncelle(dt); yagmur.guncelle(dt, (1 - sf) * kis(0.35, 1.2, deniz.siddet)); ruzg.guncelle(dt, (1 - sf) * kis(0, 1.3, deniz.siddet - 0.1));
  hasarK = Math.max(0, hasarK - dt * 0.8); karart = o.durum === 'batti' ? Math.min(0.85, karart + dt * 0.25) : Math.max(0, karart - dt * 0.9);
  const S = isleme.son; S.z.value = deniz.t % 600; S.isl.value = (o.durum === 'menu' ? 0.10 : 0.16) * (1 - sf); S.has.value = Math.max(hasarK, o.durum === 'oyun' && tk.govde < 30 ? 0.35 : 0); S.saf.value = sf; S.kar.value = karart; S.poz.value = 1.12 - 0.34 * sf;
  isleme.ciz(sahne, kam);
}
const projBak = (x, y, z) => { gv.set(x, y, z).sub(U.uPP.value); const d = gv.length(); return kis(0, 1, (gv.dot(U.uPY.value) / d - 0.962) / 0.025) * U.uPG.value * kis(0, 1, 1.4 - d / 110) * 0.9; };

// --- çözünürlük kendini ayarlar ---
let olcek = 1, kare = [], tavan = 1, iyi = 0; const ORNEK = par.has('ornek') ? +par.get('ornek') : 0;
function boyut() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 1.5); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); kam.aspect = w / h; if (!boyut.once) { boyut.once = true; olcek = Math.min(1, Math.sqrt(1.0e6 / (w * h * pr * pr))); } isleme.boyut(w * pr, h * pr, olcek, ORNEK); for (const m of [serp.mal, hale.mal]) m.uniforms.uB.value = h * pr * olcek * 0.9; }
addEventListener('resize', boyut);
// Karar ekran kartının gerçek süresine göre: pil tasarrufu 30 kareye kilitlerse çözünürlük boşuna düşmez
const gl = renderer.getContext(), sayacE = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let sorgu = null, bekler = false, gpu = [], gpuOrt = 0;
const olcBasla = () => { if (sayacE && !bekler) { sorgu ||= gl.createQuery(); gl.beginQuery(sayacE.TIME_ELAPSED_EXT, sorgu); return true; } return false; };
function olcBitir(acik) { if (acik) { gl.endQuery(sayacE.TIME_ELAPSED_EXT); bekler = true; } else if (bekler && gl.getQueryParameter(sorgu, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(sayacE.GPU_DISJOINT_EXT)) gpu.push(gl.getQueryParameter(sorgu, gl.QUERY_RESULT) / 1e6); bekler = false; } }
const orta = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
function ayarla(ms) {
  if (ms > 200) return; kare.push(ms); if (kare.length < 70) return; const m = orta(kare), g = gpu.length > 5 ? orta(gpu) : 0; kare = []; gpu = []; gpuOrt = g; if (par.has('sabit')) return;
  if (m > 18.6 && (!g || g > 13.5 || (m < 30 && g > 8 && olcek > 0.7)) && olcek > 0.5) { tavan = Math.min(tavan, olcek * 0.97); olcek = Math.max(0.5, olcek * kis(0.82, 0.95, 15 / Math.max(g, m))); iyi = 0; boyut(); }
  else if ((m < 17.4 || (g && g < 10)) && olcek < tavan * 0.96 && ++iyi > 4) { iyi = 0; olcek = Math.min(tavan, olcek * 1.06); boyut(); }
}

let son = 0;
function dongu(z) {
  requestAnimationFrame(dongu); const ms = z - son; son = z; if (document.hidden) return; ayarla(ms); const dt = Math.min(0.1, ms / 1000);
  if (!duraklat) { biriken += dt; let n = 0; const g = girdi(); while (biriken >= DT) { for (const a of POZ) eski[a] = o.tekne[a]; adim(o, g, DT); biriken -= DT; if (++n > 14) { biriken = 0; break; } } olayla(); telsizGuncelle(dt); if (basBit > 0 && (basBit -= dt) <= 0) goster('#bas', false); if (BOT && o.durum === 'oyun' && Math.random() < dt * 0.15) duduk(o); }
  renderer.info.reset(); const ac = olcBasla(); ciz(duraklat ? 0 : dt, biriken / DT); olcBitir(ac); if (o.durum !== 'menu') hud();
  const t = o.tekne, v = deniz.dev; sesGuncelle(dt, { siddet: deniz.siddet, gaz: t.gaz, hiz: t.hiz, islak: t.islak, pervane: t.pervane, motor: o.durum === 'oyun', dev: v.acik && o.durum === 'oyun' ? kis(0, 1, 1 - Math.abs(v.dx * t.x + v.dz * t.z - v.c) / 200) : 0, menu: o.durum === 'menu', safak: o.safak, yagmur: 1 - o.safak });
}
window.__oyun = { sahne, parca: { ruzg, yagmur, serp }, olc(n = 20) { const px = new Uint8Array(4), a = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); ciz(1 / 60, 1); const t1 = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push([performance.now() - t0, t1 - t0]); } return { kare: +orta(a.map((q) => q[0])).toFixed(1), islemci: +orta(a.map((q) => q[1])).toFixed(1) }; }, o, deniz, U, renderer, isleme, seferBasla: (n) => { seferBasla(o, n); }, git: (x, z, yaw) => { Object.assign(o.tekne, { x, z, yaw, vx: 0, vz: 0, y: su(x, z).y }); sifirla(); karart = 0; }, get gpu() { return gpuOrt; }, get olcek() { return olcek; }, set olcek(v) { olcek = v; boyut(); } };
// menü: açık denizde
Object.assign(o.tekne, { x: 60, z: 210, yaw: RUZGAR + 2.6 }); o.hedefSiddet = deniz.siddet = 0.92; sifirla(); boyut(); deniz.t = 40;
requestAnimationFrame(() => { renderer.compile(sahne, kam); requestAnimationFrame((z) => { son = z; dongu(z); goster('#yuk', false); goster('#menu', true); }); });
