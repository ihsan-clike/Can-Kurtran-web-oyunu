// Bütün modeller kodla. Aynı malzemeli parçalar tek ağda birleşir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U } from './ortak.js';
import { DAIRELER, CUBUKLAR, GEMI } from './dalga.js';

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export const yer = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

// Kir, pas ve ıslaklık: düz renk plastik durmasın diye gürültüyle bozulur
function kirlet(m, guc = 0.5, olcek = 0.35) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uGur = U.uGur;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer; uniform sampler2D uGur; float kir;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 yq=vYer*${olcek.toFixed(3)}; kir=texture2D(uGur,vec2(yq.x+yq.z*.7,yq.y*.35)).a*.6+texture2D(uGur,vec2(yq.z*2.7-yq.x*2.1,yq.y*2.3)).a*.4;
        diffuseColor.rgb*=mix(1.,smoothstep(.2,.75,kir)*1.15,${guc.toFixed(2)});`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(kir-.5)*.5,.12,1.);');
  };
  m.customProgramCacheKey = () => `kir${guc}_${olcek}`; return m;
}
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
export const MAL = {
  boya: kirlet(std({ roughness: 0.42, metalness: 0.05 }), 0.45, 0.35),
  mat: kirlet(std({ roughness: 0.8 }), 0.55, 0.3),
  metal: kirlet(std({ roughness: 0.38, metalness: 0.65 }), 0.4, 0.5),
  kaya: kirlet(std({ roughness: 0.5, metalness: 0 }), 0.8, 0.16),
  pas: kirlet(std({ roughness: 0.62, metalness: 0.25 }), 0.8, 0.09),
  cam: std({ roughness: 0.08, metalness: 0.4, color: 0x9fb6c0 }),
  isik: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
};
const c3 = new THREE.Color();
export class Yigin {
  constructor() { this.k = {}; }
  ekle(geo, renk, mal = 'boya', m = null, carpan = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'color') g.deleteAttribute(a);
    if (m) g.applyMatrix4(m);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (renk !== null) { c3.set(renk).multiplyScalar(carpan); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c3.r; a[i * 3 + 1] = c3.g; a[i * 3 + 2] = c3.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    (this.k[mal] ||= []).push(g); return this;
  }
  boru(noktalar, r, renk, mal = 'metal', dilim = 5) { const e = new THREE.CatmullRomCurve3(noktalar.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.05); return this.ekle(new THREE.TubeGeometry(e, noktalar.length * 5, r, dilim), renk, mal); }
  bitir() { const g = new THREE.Group(); for (const [k, l] of Object.entries(this.k)) g.add(new THREE.Mesh(mergeGeometries(l), MAL[k])); return g; }
}
const kutu = (x, y, z) => new THREE.BoxGeometry(x, y, z), sil = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
const tup = THREE.MathUtils;

// kesitlerden gövde: her bant ayrı ağ, bantlar arası keskin hat
export function govde(y, kesit, n, renkler, mal, uc = 1) {
  const nb = kesit(0).length - 1;
  for (const yan of [1, -1]) for (let b = 0; b < nb; b++) {
    const p = [], ix = [];
    for (let i = 0; i <= n; i++) { const k = kesit((i / n) * 2 - 1); for (const q of [k[b], k[b + 1]]) p.push(q[0] * yan, q[1], q[2]); }
    for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); y.ekle(g, renkler[b], mal);
  }
  const k = kesit(-1), s = new THREE.Shape(); // kıç aynası
  s.moveTo(0, k[0][1]); for (const q of k) s.lineTo(q[0], q[1]); for (const q of [...k].reverse()) s.lineTo(-q[0], q[1]);
  y.ekle(new THREE.ShapeGeometry(s), renkler[nb - 5] ?? renkler[nb - 1], mal, yer(0, 0, k[0][2]));
}
export function guverte(y, kenar, n, renk, mal) {
  const p = [], ix = []; for (let i = 0; i <= n; i++) { const [w, h, z] = kenar((i / n) * 2 - 1); p.push(w, h, z, 0, h + 0.05, z, -w, h, z); }
  for (let i = 0; i < n; i++) for (const o of [0, 1]) { const a = i * 3 + o; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); y.ekle(g, renk, mal);
}
export function yazi(metin, w, h, { zemin = null, renk = '#fff', font = 'bold 90px Bahnschrift, Arial' } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round((512 * h) / w); const x = c.getContext('2d');
  if (zemin) { x.fillStyle = zemin; x.fillRect(0, 0, 512, c.height); }
  x.fillStyle = renk; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(metin, 256, c.height / 2 + 4, 490);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
}

export function insanYap(renk = 0xff5a14, { yarim = false } = {}) {
  const y = new Yigin();
  y.ekle(new THREE.CapsuleGeometry(0.25, 0.42, 4, 10), renk, 'mat', yer(0, 0.35, 0, 0, 0, 0, 1.05, 1, 0.82));
  y.ekle(new THREE.TorusGeometry(0.23, 0.1, 6, 12), renk, 'mat', yer(0, 0.68, 0.02, Math.PI / 2, 0, 0, 1.05, 0.95, 1));
  for (const h of [0.22, 0.45]) y.ekle(sil(0.272, 0.272, 0.06, 14), 0xf2f4e8, 'mat', yer(0, h, 0, 0, 0, 0, 1.05, 1, 0.84));
  y.ekle(new THREE.SphereGeometry(0.155, 12, 10), 0xc98d6c, 'mat', yer(0, 0.93, 0.02, 0, 0, 0, 0.92, 1.12, 1));
  y.ekle(new THREE.SphereGeometry(0.175, 12, 10, 0, 6.3, 0, 1.75), 0x1b2026, 'mat', yer(0, 0.96, -0.02, -0.35));
  if (!yarim) for (const s of [1, -1]) { y.ekle(new THREE.CapsuleGeometry(0.1, 0.5, 3, 8), 0x14202b, 'mat', yer(0.13 * s, -0.25, 0)); y.ekle(kutu(0.15, 0.1, 0.3), 0x0c0f12, 'mat', yer(0.13 * s, -0.58, 0.06)); }
  const g = y.bitir(); g.kollar = [];
  for (const s of [1, -1]) {
    const k = new Yigin(); k.ekle(new THREE.CapsuleGeometry(0.075, 0.24, 3, 8), renk, 'mat', yer(0, 0.16, 0)); k.ekle(new THREE.CapsuleGeometry(0.065, 0.22, 3, 8), renk, 'mat', yer(0, 0.42, 0.05, 0.3));
    k.ekle(new THREE.SphereGeometry(0.075, 8, 6), 0xc98d6c, 'mat', yer(0, 0.6, 0.11)); k.ekle(sil(0.08, 0.08, 0.04, 10), 0xf2f4e8, 'mat', yer(0, 0.5, 0.08, 0.3));
    const m = k.bitir(); m.position.set(0.29 * s, 0.62, 0); m.rotation.z = -s * 2.6; g.add(m); g.kollar.push(m);
  }
  return g;
}

function kayaGeo(r, h, tohum, det = 4) {
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, v = new THREE.Vector3();
  const n = (x, y, z) => Math.sin(x * 2.1 + tohum) * Math.cos(z * 2.4 + tohum * 1.7) * 0.5 + Math.sin(x * 4.7 - z * 3.9 + y * 3 + tohum * 3.1) * 0.26 + Math.sin(x * 9.3 + y * 8.1 + tohum) * Math.sin(z * 8.7 - y * 4) * 0.13;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const q = 1 - Math.abs(n(v.x * 1.4, v.y * 1.4, v.z * 1.4)) * 0.62;
    const kat = Math.sin(v.y * 9 + v.x * 2 + tohum) * 0.03; const daral = v.y > 0 ? 1 - v.y * 0.34 : 1;
    p.setXYZ(i, v.x * r * 1.12 * (q + kat) * daral, v.y > 0 ? v.y * h * (0.35 + 0.9 * q * q) : v.y * 8, v.z * r * 1.12 * (q + kat) * daral);
  }
  g.computeVertexNormals(); const nn = g.attributes.normal, c = new Float32Array(p.count * 3), a = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y0 = p.getY(i); a.setHex(0x4a4a46); if (nn.getY(i) > 0.62 && y0 > 3.5) a.lerp(new THREE.Color(0x56603f), 0.6); a.lerp(new THREE.Color(0x14191a), Math.max(0, Math.min(0.85, 1 - y0 / 4))); c.set([a.r, a.g, a.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
export function dunyaModel() {
  const y = new Yigin(), PI = Math.PI;
  DAIRELER.forEach((d, i) => { if (d.tur) return; y.ekle(kayaGeo(d.r, d.h, i * 2.3), null, 'kaya', yer(d.x, -0.5, d.z, 0, i, 0)); y.ekle(kayaGeo(d.r * 0.5, d.h * 0.45, i * 5.1, 3), null, 'kaya', yer(d.x + Math.sin(i * 2) * d.r * 0.75, -0.5, d.z + Math.cos(i * 2) * d.r * 0.75)); });
  // ada
  y.ekle(kayaGeo(37, 11, 4.4, 6), null, 'kaya', yer(0, -1, 0)); y.ekle(kayaGeo(17, 13, 9.2, 5), null, 'kaya', yer(-7, 0, -7)); y.ekle(kayaGeo(12, 7, 1.2, 4), null, 'kaya', yer(20, -1, -14)); y.ekle(kayaGeo(11, 6, 7.7, 4), null, 'kaya', yer(-24, -1, 12));
  const d = CUBUKLAR[1]; for (let i = 0; i < 22; i++) { const t = i / 21, s = Math.sin(i * 7.7) * 2; y.ekle(kayaGeo(3.6 + Math.sin(i * 3.1), 3 + Math.sin(i * 5.3) * 0.9, i * 1.9, 2), null, 'kaya', yer(d.ax + (d.bx - d.ax) * t + s, -0.4, d.az + (d.bz - d.az) * t)); }
  y.ekle(sil(0.5, 0.7, 5, 10), 0x1f9c4a, 'boya', yer(-40, 5, 68)); y.ekle(new THREE.SphereGeometry(0.4, 10, 8), 0x20ff70, 'isik', yer(-40, 7.8, 68), 5);
  // fener kulesi
  const FX = -4, FZ = -4, T = 13;
  const bant = 7, H = 27; for (let i = 0; i < bant; i++) { const a = i / bant, b = (i + 1) / bant, r = (q) => 3.9 - 1.5 * Math.pow(q, 0.75); y.ekle(new THREE.CylinderGeometry(r(b), r(a), H / bant, 36, 1, true), i % 2 ? 0xa81d17 : 0xdcdcd2, 'mat', yer(FX, T + (i + 0.5) * (H / bant), FZ)); }
  y.ekle(sil(4.6, 5.2, 2.4, 28), 0x8d8f8a, 'mat', yer(FX, T - 0.4, FZ));
  y.ekle(sil(3.6, 2.6, 0.8, 28), 0xdcdcd2, 'mat', yer(FX, T + H + 0.2, FZ)); y.ekle(sil(3.6, 3.6, 0.2, 28), 0x2b3033, 'metal', yer(FX, T + H + 0.7, FZ));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; y.ekle(sil(0.05, 0.05, 1.2, 5), 0x20262a, 'metal', yer(FX + Math.sin(a) * 3.45, T + H + 1.35, FZ + Math.cos(a) * 3.45)); if (i % 2) y.ekle(kutu(0.12, 3.3, 0.12), 0x20262a, 'metal', yer(FX + Math.sin(a) * 1.75, T + H + 2.4, FZ + Math.cos(a) * 1.75)); }
  for (const h of [1.95, 1.4]) y.ekle(new THREE.TorusGeometry(3.45, 0.05, 5, 32), 0x20262a, 'metal', yer(FX, T + H + h, FZ, PI / 2));
  y.ekle(new THREE.SphereGeometry(1.0, 14, 10), 0xffd9a0, 'isik', yer(FX, T + H + 2.4, FZ, 0, 0, 0, 1, 1.3, 1), 9);
  y.ekle(sil(2.1, 2.1, 0.25, 24), 0x20262a, 'metal', yer(FX, T + H + 4.1, FZ)); y.ekle(new THREE.SphereGeometry(2, 20, 8, 0, 6.3, 0, 1.5), 0x8f1a14, 'boya', yer(FX, T + H + 4.2, FZ)); y.ekle(sil(0.08, 0.08, 2, 6), 0x20262a, 'metal', yer(FX, T + H + 7, FZ));
  for (let i = 0; i < 4; i++) y.ekle(kutu(0.7, 1.1, 0.2), 0xffb35c, 'isik', yer(FX + Math.sin(i * 0.5) * (3.7 - i * 0.33), T + 4 + i * 6, FZ + Math.cos(i * 0.5) * (3.7 - i * 0.33), 0, i * 0.5), 1.3);
  // evler
  const ev = (x, h, z, r, en, boy, renk) => {
    const m = yer(x, h, z, 0, r), e = (g, c, mal, q, k) => y.ekle(g, c, mal, m.clone().multiply(q), k);
    e(kutu(en, 3.2, boy), renk, 'mat', yer(0, 1.6, 0)); const s = new THREE.Shape(); s.moveTo(-en / 2 - 0.35, 0); s.lineTo(en / 2 + 0.35, 0); s.lineTo(0, 2.3); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: boy + 0.6, bevelEnabled: false }); e(g, 0x4a231b, 'mat', yer(0, 3.15, -boy / 2 - 0.3)); e(kutu(0.7, 1.8, 0.7), 0x5a4a42, 'mat', yer(en * 0.25, 5, 0));
    e(kutu(0.9, 1.9, 0.1), 0x27404a, 'boya', yer(0, 0.95, boy / 2 + 0.03));
    for (const q of [-1, 1]) { e(kutu(0.85, 1.0, 0.08), 0xffb35c, 'isik', yer(q * en * 0.31, 1.85, boy / 2 + 0.03), 1.6); e(kutu(1.05, 0.12, 0.2), 0xe8e2d2, 'mat', yer(q * en * 0.31, 1.28, boy / 2 + 0.08)); e(kutu(0.08, 1.0, 0.85), 0xffb35c, 'isik', yer((en / 2 + 0.03) * q, 1.85, 0), 1.2); }
  };
  ev(9, 5.2, 21, 0.15, 6, 5, 0xc9bfa8); ev(19, 3.6, 17, 0.7, 5, 4.4, 0x8fa3a8); ev(1, 6.6, 15, -0.2, 5, 4.4, 0xb98c6e); ev(-10, 5.6, 20, -0.4, 5.4, 4.6, 0xd2c8b4);
  // iskele
  y.ekle(kutu(4.2, 0.28, 46), 0x5d4a37, 'mat', yer(13, 2.1, 44)); for (let i = 0; i < 76; i++) y.ekle(kutu(4.5, 0.07, 0.5), i % 3 ? 0x6e5943 : 0x574534, 'mat', yer(13 + Math.sin(i * 5) * 0.06, 2.28, 21.4 + i * 0.605));
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { y.ekle(sil(0.22, 0.26, 7, 8), 0x2e251d, 'mat', yer(13 + s * 1.95, 0, 23 + i * 5.4)); if (i % 2 === 0) { y.ekle(new THREE.TorusGeometry(0.42, 0.17, 7, 12), 0x0d0f10, 'mat', yer(13 + s * 2.3, 1.25, 23 + i * 5.4, 0, PI / 2)); } }
  for (const z of [30, 44, 58, 66]) { y.ekle(sil(0.07, 0.1, 4.4, 8), 0x20262a, 'metal', yer(14.8, 4.4, z)); y.boru([[14.8, 6.5, z], [14.2, 6.8, z], [13.6, 6.6, z]], 0.05, 0x20262a); y.ekle(new THREE.SphereGeometry(0.2, 10, 8), 0xffc070, 'isik', yer(13.6, 6.45, z), 7); }
  const g = y.bitir();
  g.bekleyen = Array.from({ length: 12 }, (_, i) => { const p = insanYap([0x9c6b3f, 0x5c7d94, 0xa8a08f, 0x7a4550, 0x5f7a58][i % 5]); p.position.set(12 + (i % 3) * 0.95, 3, 62 - Math.floor(i / 3) * 1.4); p.rotation.y = -0.9 + (i % 4) * 0.3; p.kollar.forEach((q, j) => { q.rotation.z = j ? 0.6 : -0.6; q.rotation.x = 2.1; }); p.visible = false; g.add(p); return p; });
  for (const [x, z, r] of [[11.6, 65, 0.1], [14.2, 64.4, -0.3]]) { const p = insanYap(0xd8e024); p.position.set(x, 3, z); p.rotation.y = r; p.kollar[0].userData.salla = true; g.add(p); (g.gorevli ||= []).push(p); }
  return g;
}
export const KONT_RENK = [0xa3341f, 0x1f4f7a, 0xb8862b, 0x2f6b4a, 0x8a8f90];
function konteyner(y, m, renk) {
  y.ekle(kutu(2.4, 2.5, 6), renk, 'pas', m);
  for (let i = 0; i < 13; i++) for (const s of [1, -1]) y.ekle(kutu(0.08, 2.2, 0.2), renk, 'pas', m.clone().multiply(yer(1.22 * s, 0, -2.7 + i * 0.45)), 0.75);
  for (const a of [-1, 1]) for (const b of [-1, 1]) y.ekle(kutu(0.16, 2.6, 0.16), 0x30302e, 'pas', m.clone().multiply(yer(1.18 * a, 0, 2.95 * b)));
}
export function sandikModel(r) { const y = new Yigin(); konteyner(y, yer(0, 0, 0), KONT_RENK[r]); return y.bitir(); }
export function gemiModel() {
  const y = new Yigin(), L = 41;
  const kesit = (t) => { const w = 7.6 * (1 - Math.pow(Math.max(0, (t - 0.45) / 0.55), 2.2)) * (1 - 0.25 * Math.pow(Math.max(0, (-t - 0.7) / 0.3), 2)) + 0.1, u = Math.max(0, t), s = 7.5 + 2.6 * Math.pow(u, 3); return [[w * 0.8, -7, t * L], [w, -1, t * L], [w, 1.2, t * L + 1.2 * u * u], [w, 1.7, t * L + 1.4 * u * u], [w * 1.02, s, t * L + 4 * u * u]]; };
  govde(y, kesit, 34, [0x6b1d16, 0x7a2219, 0xcfcfc6, 0x16222b], 'pas');
  guverte(y, (t) => { const k = kesit(t)[4]; return [k[0] * 0.99, k[1] - 0.9, k[2]]; }, 30, 0x4d3a30, 'pas');
  // kıç üst yapı
  const kat = (w, h, d, yy, z) => { y.ekle(kutu(w, h, d), 0xc9cbc2, 'pas', yer(0, yy, z)); y.ekle(kutu(w + 0.8, 0.18, d + 0.8), 0x9a9c94, 'pas', yer(0, yy + h / 2, z)); for (let i = 0; i < 6; i++) { const a = Math.sin(i * 9.7 + yy) > 0.1; y.ekle(kutu(0.85, 0.75, 0.1), a ? 0xffb35c : 0x0c1114, a ? 'isik' : 'cam', yer(-w / 2 + ((i + 0.5) * w) / 6, yy + 0.3, z + d / 2 + 0.03), a ? 1.7 : 1); } for (const s of [1, -1]) for (let i = 0; i < 4; i++) y.ekle(kutu(0.1, 0.7, 0.8), 0x0c1114, 'cam', yer((w / 2 + 0.03) * s, yy + 0.3, z - d / 2 + ((i + 0.5) * d) / 4)); };
  kat(13, 3, 10, 8, -31); kat(12, 3, 9, 11, -31); kat(11, 3, 8, 14, -31); kat(13.6, 2.6, 5, 16.8, -30);
  y.ekle(sil(1.7, 2.1, 5.4, 18), 0x16222b, 'pas', yer(0, 18, -35.4)); y.ekle(sil(1.78, 1.85, 1.2, 18), 0xc8a02c, 'pas', yer(0, 19, -35.4));
  for (const z of [-16, 6, 24]) { y.ekle(kutu(0.8, 13, 0.8), 0xc8a02c, 'pas', yer(0, 13, z)); y.boru([[0, 18.6, z], [0, 14, z + 12]], 0.24, 0xc8a02c, 'pas'); y.boru([[0, 19, z], [0, 14.2, z + 12]], 0.05, 0x222222, 'pas'); }
  let q = 3; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  for (let z = -20; z < 27; z += 6.5) { if (Math.abs(z - 6) < 1) continue; for (let x = -2; x <= 2; x++) for (let k = 0; k < 3; k++) { if (r() < 0.3 + k * 0.22) break; const e = r() < 0.2 ? 0.2 : 0; konteyner(y, yer(x * 2.5, 7.9 + k * 2.55, z, 0, e, e * 0.6), KONT_RENK[(r() * 5) | 0]); } }
  const g = y.bitir(); for (const s of [1, -1]) { const t = yazi('KARADAYI', 13, 2.4, { renk: '#d9d9cf' }); t.position.set(7.72 * s, 4.7, 16); t.rotation.y = (s * Math.PI) / 2; g.add(t); }
  g.position.set(GEMI.x, 0, GEMI.z); g.rotation.order = 'YXZ'; g.rotation.y = GEMI.yaw; g.ates = [[2, 11, -14], [-2, 13.5, -7], [1, 17.5, -31]]; return g;
}
