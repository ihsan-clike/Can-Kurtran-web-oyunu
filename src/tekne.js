// Tekne fiziği: altı noktadan kaldıran su. Çizimden habersizdir.
import { su, kiyiUzakligi, ruzgarX, ruzgarZ, deniz, G } from './dalga.js';

const NOKTA = [[2, 5.6], [-2, 5.6], [2.1, 0], [-2.1, 0], [2, -5.6], [-2, -5.6]];
const olc = { y: 0, rx: 0, rz: 0, kirik: 0 };

export function tekneYap(x, z, yaw) {
  const t = {
    x, z, yaw, y: su(x, z).y, pitch: 0, roll: 0,
    vx: 0, vy: 0, vz: 0, vyaw: 0, vpitch: 0, vroll: 0,
    gaz: 0, dumen: 0, islak: 1, pervane: 1, hiz: 0, rx: x, rz: z,
    govde: 100, carpmaBekle: 0, havada: 0, once: new Float32Array(6), yuk: 0,
  };
  for (let i = 0; i < 6; i++) t.once[i] = NaN;
  return t;
}
export const POZ = ['x', 'y', 'z', 'yaw', 'pitch', 'roll'];

export function tekneAdim(t, g, dt, olay) {
  t.gaz += (g.gaz - t.gaz) * Math.min(1, dt * 3.2);
  t.dumen += (g.dumen - t.dumen) * Math.min(1, dt * 5);
  const sy = Math.sin(t.yaw), cy = Math.cos(t.yaw), sp = Math.sin(t.pitch), sr = Math.sin(t.roll);
  let ay = -G, tp = 0, tr = 0, islak = 0, kic = 0, bas = 0, egimIleri = 0, egimYan = 0;
  for (let i = 0; i < 6; i++) {
    const [lx, lz] = NOKTA[i];
    const wx = t.x + lx * cy + lz * sy, wz = t.z - lx * sy + lz * cy;
    const wy = t.y + lz * sp + lx * sr;
    const h = su(wx, wz, olc).y;
    const fark = h - wy, ilk = Number.isNaN(t.once[i]) ? fark : t.once[i];
    const dFark = Math.max(-7, Math.min(9, (fark - ilk) / dt));
    t.once[i] = fark;
    egimIleri += h * lz; egimYan += h * lx;
    if (fark > 0) {
      const dal = Math.min(fark, 1.7);
      const F = Math.max(0, dal * (G / 3) + Math.min(dFark, 5) * 0.75 * Math.min(1, dal * 1.6));
      ay += F; tp += F * lz; tr += F * lx;
      islak += 1 / 6;
      if (lz < 0 && lz !== 0) kic += 0.5;
      if (ilk <= 0 && dFark > 4.2) bas = Math.max(bas, dFark * (lz > 0 ? 1 : 0.7));
    }
  }
  egimIleri /= 4 * 5.6 * 5.6; egimYan /= 4 * 4 + 2 * 4.41;
  if (bas > 0 && t.havada > 0.12) olay({ tip: 'cakil', guc: Math.min(1, (bas - 3.5) / 7) });
  t.havada = islak > 0.2 ? 0 : t.havada + dt;
  t.islak += (islak - t.islak) * Math.min(1, dt * 12);
  t.pervane = kic;

  if (islak === 0) ay *= 1.35; // havada biraz ağır: uçmasın, çakılsın
  t.vy = Math.min(4.6, t.vy + ay * dt);
  t.vpitch += (tp / 13) * dt; t.vroll += (tr / 3.6 - Math.sin(t.roll) * 2.2) * dt;
  t.vpitch *= Math.exp(-1.5 * dt); t.vroll *= Math.exp(-1.7 * dt);

  // yatay: itiş, sürtünme, dalganın yokuşu
  let ileri = t.vx * sy + t.vz * cy, yan = t.vx * cy - t.vz * sy;
  const agir = 1 - t.yuk * 0.025;
  const itis = (t.gaz > 0 ? t.gaz * 5.4 : t.gaz * 3.2) * kic * agir;
  ileri += (itis - (ileri * 0.12 + ileri * Math.abs(ileri) * 0.0125) * (0.25 + 0.75 * islak)) * dt;
  yan *= Math.exp(-(0.15 + 1.9 * islak) * dt);
  const yokus = 0.62 * G * Math.min(1, islak * 1.3);
  ileri -= Math.max(-0.6, Math.min(0.6, egimIleri)) * yokus * dt;
  yan -= Math.max(-0.6, Math.min(0.6, egimYan)) * yokus * 0.55 * dt;
  t.vx = ileri * sy + yan * cy + ruzgarX * deniz.siddet * 0.16 * dt;
  t.vz = ileri * cy - yan * sy + ruzgarZ * deniz.siddet * 0.16 * dt;
  t.hiz = ileri;

  const tutus = 0.42 + 0.58 * Math.min(1, Math.abs(ileri) / 8);
  const hedefDonus = -t.dumen * 0.82 * tutus * (ileri < -0.6 ? -0.7 : 1) * (0.3 + 0.7 * islak);
  t.vyaw += (hedefDonus - t.vyaw) * Math.min(1, dt * 2.6);
  t.vroll += t.vyaw * ileri * 0.055 * dt * 6 * islak;

  t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt;
  t.yaw += t.vyaw * dt; t.pitch += t.vpitch * dt; t.roll += t.vroll * dt;
  t.pitch = Math.max(-0.95, Math.min(0.95, t.pitch)); t.roll = Math.max(-1.15, Math.min(1.15, t.roll));

  // kıyı, kaya, batık: hasar yol hızından değil yaklaşma hızından
  t.carpmaBekle -= dt;
  for (const lz of [5.8, 0, -5.8]) {
    const px = t.x + Math.sin(t.yaw) * lz, pz = t.z + Math.cos(t.yaw) * lz, d = kiyiUzakligi(px, pz);
    if (d < 1.9) {
      let nx = kiyiUzakligi(px + 0.4, pz) - kiyiUzakligi(px - 0.4, pz), nz = kiyiUzakligi(px, pz + 0.4) - kiyiUzakligi(px, pz - 0.4);
      const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n;
      carp(t, nx, nz, 1.9 - d, lz, olay);
    }
  }
  const o = su(t.x, t.z, olc); t.rx = o.rx; t.rz = o.rz;
}

export function carp(t, nx, nz, ice, lz, olay, oran = 1) {
  t.x += nx * ice; t.z += nz * ice;
  const yakin = -(t.vx * nx + t.vz * nz);
  if (yakin <= 0) return;
  t.vx += nx * yakin * 1.35; t.vz += nz * yakin * 1.35;
  t.vyaw += Math.sign(lz || 1) * (Math.cos(t.yaw) * nx - Math.sin(t.yaw) * nz) * Math.min(1.2, yakin * 0.12);
  if (yakin > 1.6 && t.carpmaBekle <= 0) {
    t.carpmaBekle = 0.9;
    const hasar = (yakin - 1.6) * 3.4 * oran;
    t.govde -= hasar; t.vroll += (Math.random() - 0.5) * yakin * 0.18;
    olay({ tip: 'carpma', guc: Math.min(1, yakin / 11), hasar });
  }
}
