// Deneme sürücüsü: oyunu baştan sona oynayıp bitirilebildiğini gösterir (?bot).
import { deniz, kiyiUzakligi, LIMAN } from './dalga.js';
export function botGirdi(o) {
  const t = o.tekne, suda = o.kisiler.filter((k) => k.durum === 'suda');
  let hx = LIMAN.x, hz = LIMAN.z, dur = 14;
  if (suda.length) { const k = suda.reduce((a, b) => (Math.hypot(a.x - t.x, a.z - t.z) < Math.hypot(b.x - t.x, b.z - t.z) ? a : b)); hx = k.x; hz = k.z; dur = 9; }
  const d = Math.hypot(hx - t.x, hz - t.z);
  let vx = (hx - t.x) / d, vz = (hz - t.z) / d;
  for (const r of [12, 24, 38]) for (const a of [-0.5, 0, 0.5]) { // kayadan kaç
    const px = t.x + Math.sin(t.yaw + a) * r, pz = t.z + Math.cos(t.yaw + a) * r, k = kiyiUzakligi(px, pz);
    if (k < 9 && r < d + 6) { const gx = kiyiUzakligi(px + 1, pz) - kiyiUzakligi(px - 1, pz), gz = kiyiUzakligi(px, pz + 1) - kiyiUzakligi(px, pz - 1), w = (9 - k) / 9 * 1.1; vx += (gx + vz * 0.8) * w * 0.5; vz += (gz - vx * 0.8) * w * 0.5; }
  }
  let gaz = d > 45 ? 1 : d > dur ? Math.max(0.3, (d - dur) / 36) : -Math.sign(t.hiz) * Math.min(1, Math.abs(t.hiz) / 4);
  const v = deniz.dev;
  if (v.acik) { const s = v.dx * t.x + v.dz * t.z - v.c; if (s > -10 && s < 110) { vx = -v.dx; vz = -v.dz; gaz = 0.8; } }
  const h = Math.atan2(vx, vz); let f = h - t.yaw; f = Math.atan2(Math.sin(f), Math.cos(f));
  if (Math.abs(f) > 1.2) gaz = Math.min(gaz, 0.55);
  return { gaz, dumen: Math.max(-1, Math.min(1, -f * 2.2)) };
}
