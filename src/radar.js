// Radar haritası (burun yukarı) ve rüzgâr göstergesi
import { DAIRELER, CUBUKLAR, LIMAN, deniz, RUZGAR } from './dalga.js';
const TAU = Math.PI * 2;
export function radarYap(cv, rz) {
  const x = cv.getContext('2d'), w = rz.getContext('2d'); let tara = 0;
  return function ciz(o, t, yaw, dt, buyuk) {
    const S = buyuk ? 460 : 190, d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== S * d) { cv.width = cv.height = S * d; cv.style.width = cv.style.height = S + 'px'; }
    const R = S / 2, men = buyuk ? 470 : 230, k = (R - 4) / men; tara = (tara + dt * 1.7) % TAU;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, S, S); x.save(); x.beginPath(); x.arc(R, R, R - 2, 0, TAU); x.clip(); x.fillStyle = 'rgba(4,20,26,.82)'; x.fillRect(0, 0, S, S);
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (wx, wz) => { const a = wx - t.x, b = wz - t.z; return [R - (a * c - b * s) * k, R - (a * s + b * c) * k]; }; // sağ el: -x
    x.strokeStyle = 'rgba(130,220,215,.20)'; x.lineWidth = 1; for (let r = 100; r <= men; r += 100) { x.beginPath(); x.arc(R, R, r * k, 0, TAU); x.stroke(); }
    x.beginPath(); x.moveTo(R, 0); x.lineTo(R, S); x.moveTo(0, R); x.lineTo(S, R); x.stroke();
    if (x.createConicGradient) { const g = x.createConicGradient(tara - Math.PI / 2, R, R); g.addColorStop(0, 'rgba(90,235,215,0)'); g.addColorStop(0.8, 'rgba(90,235,215,0)'); g.addColorStop(1, 'rgba(90,235,215,.30)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }
    x.fillStyle = '#6f9a86'; for (const q of DAIRELER) { const [a, b] = P(q.x, q.z); x.beginPath(); x.arc(a, b, Math.max(2.5, q.r * k), 0, TAU); x.fill(); }
    x.lineCap = 'round'; for (const q of CUBUKLAR) { const gemi = q.tur === 'gemi'; x.strokeStyle = gemi ? '#ff8a3c' : '#6f9a86'; x.lineWidth = Math.max(2.5, q.r * 2 * k); x.beginPath(); x.moveTo(...P(q.ax, q.az)); x.lineTo(...P(q.bx, q.bz)); x.stroke(); }
    const v = deniz.dev; if (v.acik) { const m = v.c - (v.dx * t.x + v.dz * t.z), px = t.x + v.dx * m, pz = t.z + v.dz * m; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(...P(px + v.dz * 600, pz - v.dx * 600)); x.lineTo(...P(px - v.dz * 600, pz + v.dx * 600)); x.stroke(); }
    const suda = o.kisiler.filter((q) => q.durum === 'suda');
    if (suda.length) { // arama bölgesi
      const mx = o.kisiler.reduce((a, q) => a + q.x0, 0) / o.kisiler.length, mz = o.kisiler.reduce((a, q) => a + q.z0, 0) / o.kisiler.length, r = Math.max(...o.kisiler.map((q) => Math.hypot(q.x0 - mx, q.z0 - mz))) + 18; const [a, b] = P(mx, mz);
      x.setLineDash([5, 6]); x.strokeStyle = 'rgba(255,140,70,.9)'; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, r * k, 0, TAU); x.stroke(); x.setLineDash([]);
      const u = Math.hypot(a - R, b - R); if (u > R - 14) { const f = Math.atan2(b - R, a - R); x.save(); x.translate(R + Math.cos(f) * (R - 13), R + Math.sin(f) * (R - 13)); x.rotate(f); x.fillStyle = '#ff6a1f'; x.beginPath(); x.moveTo(9, 0); x.lineTo(-6, -7); x.lineTo(-6, 7); x.fill(); x.restore(); }
      for (const q of suda) if (q.goruldu) { const [m, n] = P(q.x, q.z); x.fillStyle = '#ff6a1f'; x.beginPath(); x.arc(m, n, 4 + Math.sin(deniz.t * 5) * 1, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.stroke(); }
    }
    { let [a, b] = P(LIMAN.x, LIMAN.z); const u = Math.hypot(a - R, b - R), m = R - 13; if (u > m) { a = R + ((a - R) / u) * m; b = R + ((b - R) / u) * m; } x.fillStyle = '#ffd79a'; x.beginPath(); x.moveTo(a, b - 8); x.lineTo(a + 5, b + 6); x.lineTo(a - 5, b + 6); x.fill(); x.fillRect(a - 7, b + 6, 14, 2); }
    x.save(); x.translate(R, R); x.rotate(-(t.yaw - yaw)); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -9); x.lineTo(5.5, 7); x.lineTo(0, 4); x.lineTo(-5.5, 7); x.fill(); x.restore();
    x.restore(); x.strokeStyle = 'rgba(190,225,225,.5)'; x.lineWidth = 2; x.beginPath(); x.arc(R, R, R - 2, 0, TAU); x.stroke();
    { const a = yaw, px = R + Math.sin(a) * (R - 12), py = R - Math.cos(a) * (R - 12); x.fillStyle = '#eef3f2'; x.font = '700 13px Bahnschrift,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('K', px, py); }
    // rüzgâr: ok nereye estiğini gösterir
    const W = 78; if (rz.width !== W * d) { rz.width = rz.height = W * d; rz.style.width = rz.style.height = W + 'px'; } w.setTransform(d, 0, 0, d, 0, 0); w.clearRect(0, 0, W, W); w.translate(W / 2, W / 2); w.fillStyle = 'rgba(4,20,26,.72)'; w.strokeStyle = 'rgba(190,225,225,.5)'; w.lineWidth = 2; w.beginPath(); w.arc(0, 0, W / 2 - 2, 0, TAU); w.fill(); w.stroke();
    w.rotate(yaw - RUZGAR + Math.sin(deniz.t * 2.1) * 0.06 * deniz.siddet); w.fillStyle = '#7fe0ff'; w.beginPath(); w.moveTo(0, -26); w.lineTo(9, -9); w.lineTo(3.2, -11); w.lineTo(3.2, 24); w.lineTo(-3.2, 24); w.lineTo(-3.2, -11); w.lineTo(-9, -9); w.fill();
  };
}
