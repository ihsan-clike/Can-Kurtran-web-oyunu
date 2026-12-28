// Poyraz: RNLI Severn sınıfının yan çizimindeki ölçülerden (17 m boy, 5,5 m en). y=0 su hattı, z=+ burun.
import * as THREE from 'three';
import { Yigin, yer, govde, guverte, yazi, insanYap } from './modeller.js';
const PI = Math.PI, TUR = 0xf0641a, LAC = 0x12264f, GRI = 0x8b9297, SIY = 0x1a1e21, SARI = 0xf5e11a, KOYU = 0x1c2023, BANT = 0xdfe6e4;
const yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kutu = (x, y, z) => new THREE.BoxGeometry(x, y, z), sil = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
const kapsul = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10);
const oval = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return new THREE.ShapeGeometry(s, 5); };

// Sarı fırtına takımı: ceket, koyu dizlik, yansıtıcı bant, çizme, kask, can yeleği
export function denizciYap({ kask = 0xf2f3ee, yelek = 0xc7261c } = {}) {
  const g = new THREE.Group(), y = new Yigin(), m = 'mat';
  y.ekle(kapsul(0.225, 0.4), SARI, m, yer(0, 1.18, 0, 0, 0, 0, 1.08, 1, 0.78)); y.ekle(sil(0.255, 0.285, 0.26, 14), SARI, m, yer(0, 0.86, 0, 0, 0, 0, 1, 1, 0.78)); y.ekle(sil(0.29, 0.29, 0.035, 14), KOYU, m, yer(0, 0.74, 0, 0, 0, 0, 1, 1, 0.78));
  y.ekle(sil(0.262, 0.268, 0.06, 14), BANT, m, yer(0, 0.95, 0, 0, 0, 0, 1.02, 1, 0.8)); y.ekle(sil(0.13, 0.17, 0.16, 12), KOYU, m, yer(0, 1.52, -0.01, 0.1));
  for (const s of [1, -1]) { y.boru([[0.13 * s, 1.0, 0.2], [0.14 * s, 1.35, 0.2], [0.1 * s, 1.55, 0.03], [0.12 * s, 1.3, -0.19], [0.05 * s, 1.0, -0.21]], 0.05, yelek, m, 6); y.boru([[0.13 * s, 1.2, 0.235], [0.135 * s, 1.32, 0.24]], 0.03, BANT, m, 5); }
  y.ekle(sil(0.275, 0.275, 0.05, 14), KOYU, m, yer(0, 1.04, 0, 0, 0, 0, 1, 1, 0.82));
  for (const s of [1, -1]) {
    y.ekle(kapsul(0.115, 0.28), SARI, m, yer(0.125 * s, 0.6, 0, 0, 0, 0.04 * s)); y.ekle(kapsul(0.1, 0.26), SARI, m, yer(0.14 * s, 0.27, 0));
    y.ekle(kutu(0.15, 0.24, 0.07), KOYU, m, yer(0.135 * s, 0.45, 0.085)); y.ekle(sil(0.112, 0.112, 0.055, 12), BANT, m, yer(0.14 * s, 0.24, 0)); y.ekle(sil(0.085, 0.1, 0.2, 10), 0xe8b81c, m, yer(0.14 * s, 0.1, 0)); y.ekle(kapsul(0.07, 0.13), 0xe8b81c, m, yer(0.14 * s, 0.06, 0.06, PI / 2));
  }
  g.add(y.bitir());
  const b = new Yigin(); b.ekle(new THREE.SphereGeometry(0.115, 12, 10), 0xc48a68, m, yer(0, 0.13, 0.015, 0, 0, 0, 0.92, 1.12, 1)); b.ekle(kutu(0.035, 0.045, 0.04), 0xb87c5a, m, yer(0, 0.13, 0.13)); b.ekle(new THREE.SphereGeometry(0.15, 14, 10, 0, 6.3, 0, 1.72), kask, 'boya', yer(0, 0.17, -0.01, -0.12)); b.ekle(kutu(0.22, 0.02, 0.07), KOYU, m, yer(0, 0.2, 0.14, 0.2)); b.ekle(sil(0.152, 0.152, 0.025, 16), 0xc7261c, 'boya', yer(0, 0.2, -0.01, -0.12));
  b.ekle(new THREE.TorusGeometry(0.105, 0.012, 5, 14), KOYU, m, yer(0, 0.09, 0.02, 0.1, PI / 2)); const bas = b.bitir(); bas.position.y = 1.58; g.add(bas); g.bas = bas;
  g.kollar = [1, -1].map((s) => { // omuz, dirsek
    const u = new Yigin(); u.ekle(kapsul(0.085, 0.22), SARI, m, yer(0, -0.14, 0)); const ust = u.bitir();
    const a = new Yigin(); a.ekle(kapsul(0.072, 0.2), SARI, m, yer(0, -0.12, 0)); a.ekle(sil(0.079, 0.079, 0.05, 10), BANT, m, yer(0, -0.1, 0)); a.ekle(new THREE.SphereGeometry(0.066, 8, 7), KOYU, m, yer(0, -0.3, 0)); const alt = a.bitir(); alt.position.y = -0.29; ust.add(alt); ust.alt = alt; ust.position.set(0.27 * s, 1.42, 0); ust.rotation.z = 0.15 * s; g.add(ust); return ust;
  });
  return g;
}
const kolKoy = (k, x, z, dirsek) => { k.rotation.x = x; k.rotation.z = z; k.alt.rotation.x = dirsek; };

export function severnModel() {
  const y = new Yigin();
  const sheer = (t) => 1.22 + 0.72 * yum(-0.42, -0.72, t) + 1.15 * Math.pow(Math.max(0, (t + 0.12) / 1.12), 1.7);
  const en = (t) => 2.72 * (1 - Math.pow(Math.max(0, (t - 0.0) / 1.0), 2.5)) * (1 - 0.07 * Math.pow(Math.max(0, -t), 2)) + 0.04;
  const kesit = (t) => {
    const w = en(t), b = Math.max(0, t), zz = (h) => t * 7.55 + Math.max(0, h + 0.6) * 0.36 * b * b, sy = sheer(t), ky = -1.35 + 1.3 * Math.pow(Math.max(0, (t - 0.5) / 0.5), 2), cy = 0.02 + 0.95 * Math.pow(b, 2);
    const p = (k, h) => [w * k, h, zz(h)], L = (a, c, q) => a + (c - a) * q, f = 1 - 0.42 * b;
    return [p(0, ky), p(0.86 * f, L(ky, cy, 0.8)), p(0.93 * L(1, 0.64, b), cy), p(0.94 * L(1, 0.67, b), cy + 0.12), p(0.985 * L(1, 0.92, b), sy - 0.42), p(0.99 * L(1, 0.94, b), sy - 0.34), p(0.99 * L(1, 0.955, b), sy - 0.28), p(0.995 * L(1, 0.97, b), sy - 0.2), p(1, sy)];
  };
  govde(y, kesit, 38, [0x8a1612, 0x8a1612, 0xe8ecec, LAC, 0xb5221c, LAC, 0xf2c21c, GRI], 'boya');
  const sinir = (t) => { const k = kesit(t); return k[k.length - 1]; };
  guverte(y, (t) => { const k = sinir(t); return [k[0] * 0.97, k[1] - 0.16, k[2]]; }, 40, 0x565e63, 'mat');
  const ken = Array.from({ length: 33 }, (_, i) => sinir(-1 + i / 16)); for (const s of [1, -1]) y.boru(ken.map((p) => [p[0] * s, p[1], p[2]]), 0.085, 0x6f777c, 'mat', 7);
  y.boru([[-en(-1), sheer(-1), -7.55], [0, sheer(-1), -7.57], [en(-1), sheer(-1), -7.55]], 0.085, 0x6f777c, 'mat', 7);
  // üst yapı: yan profil, yukarı doğru daralır
  const profil = (n, gen, dar, y0, renk = TUR, pah = 0.09) => {
    const s = new THREE.Shape(); n.forEach(([z, h], i) => (i ? s.lineTo(z, h) : s.moveTo(z, h))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: gen - pah * 2, bevelSize: pah, bevelThickness: pah, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -(gen - pah * 2) / 2); g.rotateY(-PI / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - dar * (p.getY(i) - y0))); g.deleteAttribute('normal'); g.computeVertexNormals(); y.ekle(g, renk, 'boya');
  };
  profil([[-5.0, 1.0], [4.0, 1.25], [3.5, 2.55], [2.2, 2.95], [-4.2, 3.0], [-4.9, 2.5]], 3.95, 0.035, 1.2);
  profil([[-4.0, 2.9], [2.15, 2.9], [2.35, 3.45], [2.8, 4.25], [2.3, 4.62], [-1.2, 4.62], [-3.3, 4.2]], 3.75, 0.085, 2.9);
  profil([[2.2, 4.32], [3.02, 4.2], [3.0, 4.3], [2.2, 4.66], [-1.3, 4.68], [-1.3, 4.6]], 3.55, 0.03, 4.3, 0xe05510, 0.04);
  const wx = (h) => (3.75 / 2) * (1 - 0.085 * (h - 2.9)), eg = Math.atan(0.16);
  const cam = (z, h, w, b, yol = 1) => { for (const s of [1, -1]) { const x = wx(h) * s, q = (o) => yer(x + o * s, h, z, 0, (s * PI) / 2, 0).multiply(yer(0, 0, 0, -eg * yol)); y.ekle(oval(w + 0.12, b + 0.12, 0.13), GRI, 'metal', q(0.02)); y.ekle(oval(w, b, 0.1), 0x0a0f12, 'cam', q(0.035)); y.ekle(oval(w * 0.86, b * 0.3, 0.05), 0xffa24a, 'isik', q(0.04).multiply(yer(0, -b * 0.24, 0)), 0.5); } };
  for (const z of [1.5, 0.6, -0.3, -2.0, -2.85]) cam(z, 3.72 - (z < -1.5 ? 0.12 : 0), 0.68, 0.62);
  { const a = Math.atan2(0.45, 0.8); for (const x of [-1.22, -0.61, 0, 0.61, 1.22]) { const q = (o) => yer(x, 3.82, 2.59 + o, a); y.ekle(oval(0.58, 0.72, 0.09), GRI, 'metal', q(0.06)); y.ekle(oval(0.5, 0.64, 0.08), 0x0a0f12, 'cam', q(0.075)); y.ekle(oval(0.44, 0.2, 0.05), 0xffa24a, 'isik', q(0.08).multiply(yer(0, -0.17, 0)), 0.4); y.boru([[x + 0.05, 4.08, 2.86], [x - 0.08, 3.62, 2.64]], 0.012, SIY); } }
  for (const s of [1, -1]) for (const z of [-3.6, -2.9, -2.2, 0.2, 0.9, 1.6]) y.ekle(oval(0.32, 0.42, 0.05), 0x9c3608, 'mat', yer(1.985 * s, 1.95, z, 0, (s * PI) / 2)); // yan panjurlar
  // arka duvar: su geçirmez kapı, basamak, tutamak, ışık
  y.ekle(oval(0.86, 1.5, 0.16), GRI, 'metal', yer(-0.75, 1.85, -5.04, 0.08, PI)); y.ekle(oval(0.76, 1.4, 0.14), 0xd85612, 'boya', yer(-0.75, 1.85, -5.07, 0.08, PI)); y.ekle(oval(0.3, 0.34, 0.08), 0xffb060, 'isik', yer(-0.75, 2.2, -5.1, 0.08, PI), 1.0); for (const h of [1.45, 2.1]) y.ekle(kutu(0.2, 0.05, 0.06), KOYU, 'metal', yer(-1.02, h, -5.1));
  for (let i = 0; i < 7; i++) y.ekle(kutu(0.46, 0.04, 0.07), BANT, 'metal', yer(1.1, 1.4 + i * 0.28, -5.12 + Math.max(0, i - 4) * 0.26)); for (const x of [0.86, 1.34]) y.boru([[x, 1.2, -5.16], [x, 2.75, -5.14], [x, 3.3, -4.5], [x, 4.4, -3.6]], 0.025, BANT);
  // üst köprü: kaptanın yeri
  const kop = [[-1.35, 4.6], [1.0, 4.6], [1.12, 5.75], [0.9, 5.95], [0.45, 5.6], [-0.9, 5.25], [-1.35, 5.1]];
  for (const s of [1, -1]) { const sh = new THREE.Shape(); kop.forEach(([z, h], i) => (i ? sh.lineTo(z, h) : sh.moveTo(z, h))); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }); g.rotateY(-PI / 2); y.ekle(g, TUR, 'boya', yer(1.32 * s + 0.035, 0, 0)); }
  y.ekle(kutu(2.64, 1.2, 0.08), TUR, 'boya', yer(0, 5.18, 1.05, 0.1)); for (const x of [-0.85, 0, 0.85]) y.ekle(kutu(0.78, 0.4, 0.03), 0x15242b, 'cam', yer(x, 6.0, 1.05, -0.25)); y.boru([[-1.3, 5.8, 1.1], [-1.28, 6.22, 1.0], [1.28, 6.22, 1.0], [1.3, 5.8, 1.1]], 0.03, SIY);
  y.ekle(kutu(2.3, 0.75, 0.5), KOYU, 'mat', yer(0, 5.1, 0.72, -0.25)); for (const [x, r] of [[-0.62, 0x37d7a0], [-0.05, 0x3aa0ff]]) y.ekle(kutu(0.42, 0.26, 0.02), r, 'isik', yer(x, 5.46, 0.5, 0.42 + PI), 0.75);
  y.ekle(new THREE.TorusGeometry(0.24, 0.022, 6, 20), SIY, 'metal', yer(0.5, 5.42, 0.4, 0.42)); y.ekle(kutu(0.46, 0.025, 0.025), SIY, 'metal', yer(0.5, 5.42, 0.4, 0.42)); y.ekle(kutu(0.05, 0.18, 0.05), 0xc7261c, 'boya', yer(0.93, 5.52, 0.52, 0.4));
  // tavanda şişme bot, cankurtaran salları
  y.ekle(kutu(1.9, 0.1, 2.0), 0xd85612, 'boya', yer(0, 4.5, -2.45, -0.18)); for (const s of [1, -1]) y.ekle(kapsul(0.24, 1.75), 0x22282b, 'mat', yer(0.66 * s, 4.72, -2.5, PI / 2 - 0.18)); y.ekle(kutu(1.1, 0.14, 1.9), 0x3b4448, 'mat', yer(0, 4.66, -2.5, -0.18)); y.ekle(kutu(1.2, 0.32, 0.12), KOYU, 'mat', yer(0, 4.72, -3.38, -0.18));
  for (const s of [1, -1]) { y.ekle(sil(0.27, 0.27, 0.95, 16), 0xf0f1ec, 'boya', yer(1.35 * s, 3.4, -4.35, PI / 2)); for (const z of [-4.62, -4.08]) y.ekle(sil(0.28, 0.28, 0.05, 16), KOYU, 'mat', yer(1.35 * s, 3.4, z, PI / 2)); }
  // vinç
  { const v = (a, b, w0, w1) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), L = d.length(); const g = new THREE.CylinderGeometry(w1, w0, L, 4, 1); g.rotateY(PI / 4); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); y.ekle(g, 0xe05510, 'boya', new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1))); };
    v([1.75, 2.6, -4.55], [1.75, 5.0, -4.65], 0.22, 0.19); v([1.75, 5.0, -4.65], [1.5, 5.35, -5.3], 0.19, 0.17); v([1.5, 5.35, -5.3], [1.05, 5.1, -6.5], 0.17, 0.13); v([1.05, 5.1, -6.5], [1.0, 4.2, -6.95], 0.13, 0.1); y.ekle(kutu(0.24, 0.34, 0.24), KOYU, 'metal', yer(1.0, 4.1, -6.98)); y.boru([[1.0, 4.0, -6.98], [1.0, 2.9, -6.98]], 0.014, SIY); y.ekle(new THREE.TorusGeometry(0.08, 0.02, 5, 10), 0xc9ced0, 'metal', yer(1.0, 2.84, -6.98)); }
  // direk
  for (const s of [1, -1]) y.boru([[0.55 * s, 4.7, -0.75], [0.28 * s, 6.9, -1.05]], 0.05, SIY); y.boru([[0, 4.6, -1.7], [0, 6.9, -1.15]], 0.045, SIY); for (const h of [5.3, 5.9, 6.5]) y.boru([[-0.45, h, -0.85], [0.45, h, -0.85]], 0.028, SIY);
  y.ekle(kutu(1.1, 0.07, 0.8), SIY, 'metal', yer(0, 6.92, -1.05)); y.boru([[0, 6.9, -1.35], [0, 8.4, -1.5]], 0.05, SIY); y.boru([[-0.6, 7.7, -1.42], [0.6, 7.7, -1.42]], 0.03, SIY);
  for (const [x, z, h, e] of [[0.95, -0.9, 9.8, 0.5], [-0.95, -0.9, 9.2, 0.5], [0.6, -1.42, 9.0, 0.1], [-0.6, -1.42, 8.8, 0.1]]) y.boru([[x, 4.7 + (Math.abs(x) < 0.9 ? 3 : 0), z], [x * 1.05, h, z - e]], 0.016, 0xe5e8e6);
  y.ekle(sil(0.11, 0.13, 0.24, 12), 0x2c6cff, 'isik', yer(-0.42, 7.1, -1.05), 1.0); y.ekle(new THREE.SphereGeometry(0.07, 8, 6), 0xffffff, 'isik', yer(0, 8.45, -1.5), 5);
  for (const [s, r] of [[1, 0xff1408], [-1, 0x10ff50]]) { y.ekle(kutu(0.1, 0.24, 0.36), KOYU, 'mat', yer(1.42 * s, 5.0, 0.7)); y.ekle(new THREE.SphereGeometry(0.075, 8, 6), r, 'isik', yer(1.5 * s, 5.0, 0.76), 5); }
  // korkuluklar: beyaz
  const kr = (a, b, n, h = 0.95) => { for (const s of [1, -1]) { const u = [], o = []; for (let i = 0; i <= n; i++) { const k = sinir(a + ((b - a) * i) / n), x = k[0] * 0.95 * s; u.push([x, k[1] + h, k[2]]); o.push([x, k[1] + h * 0.5, k[2]]); y.boru([[x, k[1] - 0.15, k[2]], [x, k[1] + h, k[2]]], 0.026, BANT); } y.boru(u, 0.032, BANT); y.boru(o, 0.02, BANT); } };
  kr(0.08, 0.985, 9); kr(-0.98, -0.56, 4); { const h = sheer(-1); for (const q of [0.95, 0.48]) y.boru([[-2.4, h + q, -7.4], [-0.8, h + q, -7.42]], q > 0.6 ? 0.032 : 0.02, BANT); y.boru([[2.4, h + 0.95, -7.4], [0.9, h + 0.95, -7.42], [0.9, h - 0.1, -7.42]], 0.032, BANT); y.boru([[-0.8, h + 0.95, -7.42], [-0.8, h - 0.1, -7.42]], 0.026, BANT); }
  for (const s of [1, -1]) y.boru([[1.98 * s, 2.7, 3.2], [2.02 * s, 2.75, 0], [2.02 * s, 2.7, -4.4]], 0.028, BANT);
  // güverte işi
  y.ekle(sil(0.2, 0.26, 0.5), GRI, 'metal', yer(0, 2.35, 5.3)); y.ekle(kutu(0.95, 0.16, 0.18), GRI, 'metal', yer(0, 2.6, 5.3)); y.boru([[0, 2.25, 6.6], [0, 2.75, 7.3], [0, 2.5, 7.9]], 0.06, GRI); y.ekle(oval(0.8, 0.8, 0.2), 0x6b7378, 'mat', yer(0, 2.63, 3.1, -PI / 2 + 0.3));
  { const h = sheer(-1) - 0.14; for (const s of [1, -1]) { y.ekle(oval(1.3, 1.2, 0.1), 0x6b7378, 'mat', yer(0.85 * s, h + 0.05, -6.2, -PI / 2)); y.ekle(sil(0.08, 0.08, 0.32, 8), GRI, 'metal', yer(2.2 * s, h + 0.15, -7.1)); y.ekle(new THREE.TorusGeometry(0.33, 0.085, 8, 18), 0xf0641a, 'mat', yer(2.44 * s, h + 0.75, -5.9, 0, PI / 2)); for (let a = 0; a < 4; a++) y.ekle(kutu(0.19, 0.2, 0.1), 0xf4f4ee, 'mat', yer(2.44 * s, h + 0.75 + Math.sin(a * PI / 2) * 0.33, -5.9 + Math.cos(a * PI / 2) * 0.33, -a * PI / 2)); }
    for (let i = 0; i < 3; i++) y.ekle(new THREE.TorusGeometry(0.3 - i * 0.03, 0.045, 6, 18), 0xd9c27a, 'mat', yer(-1.9, h + 0.07 + i * 0.08, -6.9, PI / 2)); }
  for (const s of [1, -1]) { y.ekle(kutu(0.3, 0.2, 0.18), KOYU, 'mat', yer(1.3 * s, 3.25, -4.95, 0.6)); y.ekle(kutu(0.24, 0.14, 0.02), 0xffe2b0, 'isik', yer(1.3 * s, 3.19, -5.05, 0.6 + PI), 3); }
  { const h = sheer(-1); y.ekle(kutu(4.9, 0.09, 0.05), 0xf2c21c, 'boya', yer(0, h - 0.3, -7.6)); y.ekle(kutu(4.86, 0.09, 0.05), 0xd8281f, 'boya', yer(0, h - 0.41, -7.6)); y.ekle(kutu(4.5, 0.1, 0.05), 0xe8ecec, 'boya', yer(0, 0.16, -7.6));
    for (const s of [1, -1]) { y.ekle(kutu(0.2, 1.25, 0.16), KOYU, 'mat', yer(2.1 * s, 1.0, -7.63)); y.ekle(kutu(0.26, 0.14, 0.04), 0xffffff, 'boya', yer(1.72 * s, 1.35, -7.62)); }
    for (let i = 0; i < 3; i++) y.ekle(oval(0.5, 0.055, 0.02), KOYU, 'mat', yer(0.25, 1.75 + i * 0.12, -5.1, 0, PI)); y.ekle(kutu(0.62, 0.8, 0.26), 0xc9ced0, 'metal', yer(1.72, 1.65, -5.16)); y.ekle(kutu(0.5, 0.06, 0.02), 0xc7261c, 'boya', yer(1.72, 1.8, -5.3));
    y.boru([[-1.75, 2.62, -5.1], [-0.95, 2.7, -5.16], [0.95, 2.95, -5.0]], 0.024, BANT); y.ekle(kutu(3.7, 0.05, 0.04), 0xf2f3ee, 'boya', yer(0, 1.3, -5.09)); }
  const ic = y.bitir(), g = new THREE.Group(); g.add(ic); const E = 0.86; ic.scale.setScalar(E); ic.position.y = 0.42;
  const nokta = (x, a, z) => new THREE.Vector3(x * E, a * E + 0.42, z * E);
  g.nokta = { lamba: nokta(-0.85, 6.55, 1.0), kirmizi: nokta(1.55, 5, 0.76), yesil: nokta(-1.55, 5, 0.76), kic: nokta(0, 4.3, -8.2), direk: nokta(0, 8.45, -1.5), cakar: nokta(-0.42, 7.1, -1.05), kenar: nokta(2.4, 1.5, -2.5) };
  const radar = new Yigin().ekle(kutu(1.5, 0.13, 0.2), 0xf4f6f6).ekle(sil(0.16, 0.2, 0.24), 0xf4f6f6).bitir(); radar.position.set(0.2, 7.14, -1.0); ic.add(radar); g.radar = radar;
  const lamba = new Yigin().ekle(sil(0.25, 0.18, 0.42, 14), 0x2a3135, 'metal', yer(0, 0, 0, PI / 2)).ekle(new THREE.CircleGeometry(0.22, 16), 0xfff0cc, 'isik', yer(0, 0, 0.215), 9).bitir(); lamba.position.copy(g.nokta.lamba); g.add(lamba); g.lamba = lamba;
  for (const s of [1, -1]) { const a = yazi('KIYI KURTARMA', 2.5, 0.42, { renk: '#ffffff' }); a.position.set(1.93 * s, 2.55, 0.1); a.rotation.y = (s * PI) / 2; ic.add(a); const b = yazi('POYRAZ 07', 1.7, 0.36, { renk: '#ffffff' }); const k = kesit(0.5); b.position.set((k[4][0] * 0.93 + 0.05) * s, 1.3, 3.95); b.rotation.set(0, (s * PI) / 2 - s * 0.24, 0); b.rotateX(-0.2); ic.add(b); }
  // kıç ayna: bordür, usturmaça, dalış merdiveni; arka duvar: yazı, menfez, kutu
  const k = yazi('POYRAZ 07', 2.9, 0.62); k.position.set(0, 1.12, -7.66); { const a = yazi('KIYI KURTARMA', 2.5, 0.46); a.position.set(0.55, 2.68, -5.14); a.rotation.set(0, PI, 0); a.rotateX(-0.12); ic.add(a); } k.rotation.y = PI; ic.add(k);
  { const c = document.createElement('canvas'); c.width = 192; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#d4101c'; q.fillRect(0, 0, 192, 128); q.fillStyle = '#fff'; q.beginPath(); q.arc(64, 64, 32, 0, 7); q.fill(); q.fillStyle = '#d4101c'; q.beginPath(); q.arc(72, 64, 25.6, 0, 7); q.fill();
    q.fillStyle = '#fff'; q.beginPath(); for (let i = 0; i < 10; i++) { const a = PI + (i * PI) / 5, r = i % 2 ? 6.1 : 16; q.lineTo(106 + Math.cos(a) * r, 64 + Math.sin(a) * r); } q.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.PlaneGeometry(1.0, 0.66, 10, 1); f.translate(0.5, 0, 0); g.bayrak = new THREE.Mesh(f, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 })); g.bayrak.position.copy(nokta(0, 8.0, -1.5)); g.add(g.bayrak); }
  // mürettebat: kaptan, ışıkçı, halatçı
  const kap = denizciYap({ kask: 0xf2f3ee }); kap.position.set(0.5, 4.32, -0.12); ic.add(kap); g.kaptan = kap; kolKoy(kap.kollar[0], -0.95, 0.12, -0.75); kolKoy(kap.kollar[1], -0.95, -0.12, -0.75);
  const isk = denizciYap({ kask: 0xf0641a }); isk.position.set(-0.85, 4.32, 0.1); ic.add(isk); g.isikci = isk; kolKoy(isk.kollar[0], -1.5, 0.05, -0.55); kolKoy(isk.kollar[1], -1.5, -0.05, -0.55);
  const hal = denizciYap({ kask: 0xf0641a }); hal.position.set(1.75, sheer(-0.85) - 0.12, -6.35); hal.rotation.y = 1.9; ic.add(hal); g.halatci = hal;
  g.kolKoy = kolKoy; g.oturan = []; g.oturanYer = [[-0.1, -5.6, 0.1], [0.55, -5.6, -0.2], [-1.75, -5.55, 0.5], [-1.95, -6.2, 1.4], [0.2, -6.85, 3.0]].map(([x, z, r]) => [x, sheer(-0.85) - 0.14, z, r]); g.ic = ic;
  g.oturan = g.oturanYer.map(([a, b, z, r], i) => { const p = insanYap([0x9c6b3f, 0x5c7d94, 0xa8a08f, 0x7a4550, 0x5f7a58][i], { yarim: true }); p.position.set(a, b + 0.12, z); p.rotation.y = PI + r; p.kollar.forEach((q, j) => { q.rotation.z = j ? 0.7 : -0.7; q.rotation.x = 2.2; }); p.visible = false; ic.add(p); return p; });
  return g;
}
