// Oyunun kuralları: seferler, kazazedeler, dev dalga. Çizimden habersizdir.
import { su, deniz, denizIlerlet, LIMAN, RUZGAR, GEMI } from './dalga.js';
import { tekneYap, tekneAdim, carp } from './tekne.js';

export const SEFERLER = [
  { ad: 'Balıkçı teknesi', siddet: 0.72, guc: 210, dev: 0, ilkDev: 0,
    yer: [[38, 176], [92, 196], [-14, 236]],
    telsiz: ['Fener: Poyraz, küçük bir balıkçı teknesi battı. Üç kişi suda.', 'Fener: İskeleden çık, düz ilerle. Projektörünü suda gezdir. Haritada turuncu halka arama bölgesi.'] },
  { ad: 'Kayalıklar', siddet: 0.98, guc: 220, dev: 64, ilkDev: 34,
    yer: [[-96, 206], [-166, 186], [-186, 244], [-126, 290]],
    telsiz: ['Fener: Dört kişi doğudaki kayalıklara sürüklendi.', 'Fener: Deniz büyüyor kaptan. Kayalara dikkat et.'] },
  { ad: 'Yük gemisi', siddet: 1.2, guc: 260, dev: 46, ilkDev: 26,
    yer: [[176, 296], [244, 300], [176, 366], [228, 384], [262, 344]],
    telsiz: ['Fener: Yük gemisi Karadayı ikiye ayrılıyor. Beş kişi atladı!', 'Fener: Ateşi göreceksin, kuzeybatıda. Bu en kötüsü.'] },
];
export const TOPLAM = SEFERLER.reduce((a, s) => a + s.yer.length, 0);

export function oyunYap() {
  const o = {
    durum: 'menu', sefer: 0, sure: 0, seferSure: 0, kurtulan: 0, kayip: 0, kisiler: [], sandiklar: [],
    tekne: tekneYap(LIMAN.x, LIMAN.z + 6, 0), devSayac: 0, dudukBekle: 0, simsekSayac: 5, simsekVar: 0,
    telsiz: [], olaylar: [], hedefSiddet: 0.72, safak: 0, gemiBat: 0, ipucu: '', sonHal: null, bitisBekle: 0,
  };
  o.olay = (e) => o.olaylar.push(e);
  return o;
}
const soyle = (o, ...s) => { for (const m of s) o.telsiz.push(m); };

export function seferBasla(o, n) {
  const s = SEFERLER[n];
  o.sefer = n; o.seferSure = 0; o.durum = 'oyun'; o.hedefSiddet = s.siddet; o.devSayac = s.ilkDev || 1e9; deniz.dev.acik = false;
  o.sonHal = { kurtulan: o.kurtulan, kayip: o.kayip };
  o.kisiler = s.yer.map(([x, z], i) => ({ i, x, z, x0: x, z0: z, goruldu: false, y: 0, guc: s.guc - i * 6, tamGuc: s.guc, durum: 'suda', al: 0, gorun: 0, faz: i * 1.7 }));
  o.sandiklar = [];
  if (n === 2) for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 34 + (i * 13) % 42;
    o.sandiklar.push({ x: GEMI.x + Math.sin(a) * r, z: GEMI.z + Math.cos(a) * r, yaw: i * 1.3, vx: 0, vz: 0, y: 0, renk: i % 5 });
  }
  o.telsiz.length = 0; soyle(o, ...s.telsiz);
  o.olay({ tip: 'sefer', n });
}
export function basla(o) {
  o.kurtulan = 0; o.kayip = 0; o.sure = 0; o.safak = 0; o.gemiBat = 0;
  o.tekne = tekneYap(LIMAN.x, LIMAN.z + 6, 0);
  seferBasla(o, 0);
}
export function tekrar(o) {
  o.kurtulan = o.sonHal.kurtulan; o.kayip = o.sonHal.kayip; if (o.sefer === 2) o.gemiBat = 0;
  o.tekne = tekneYap(LIMAN.x, LIMAN.z + 6, 0);
  seferBasla(o, o.sefer);
}
export function duduk(o) {
  if (o.durum !== 'oyun' || o.dudukBekle > 0) return false;
  o.dudukBekle = 6; o.olay({ tip: 'duduk' });
  let cevap = 0;
  for (const k of o.kisiler) if (k.durum === 'suda') {
    const d = Math.hypot(k.x - o.tekne.x, k.z - o.tekne.z);
    if (d < 210) { k.gorun = 5; cevap++; o.olay({ tip: 'islik', x: k.x, z: k.z, gecik: 0.7 + d / 300 + cevap * 0.18 }); }
  }
  return true;
}
function devBasla(o) {
  const v = deniz.dev, a = RUZGAR + (o.sefer === 2 ? (Math.random() - 0.5) * 0.9 : 0);
  v.acik = true; v.vurdu = false; v.H = 0; v.dx = Math.sin(a); v.dz = Math.cos(a);
  v.c = v.dx * o.tekne.x + v.dz * o.tekne.z - 235;
  v.tepe = o.sefer === 2 ? 11.5 : 9.5;
  soyle(o, 'Fener: DEV DALGA! Burnunu dalgaya çevir!');
  o.olay({ tip: 'devGeliyor' });
}

export function adim(o, g, dt) {
  denizIlerlet(dt);
  deniz.siddet += (o.hedefSiddet - deniz.siddet) * Math.min(1, dt * 0.22);
  const t = o.tekne, oynuyor = o.durum === 'oyun';
  t.yuk = o.kisiler.filter((k) => k.durum === 'teknede').length;
  tekneAdim(t, oynuyor ? g : { gaz: o.durum === 'safak' ? 0.12 : 0, dumen: 0 }, dt, o.olay);

  // şimşek
  o.simsekSayac -= dt; o.simsekVar = Math.max(0, o.simsekVar - dt);
  if (o.simsekSayac <= 0 && o.durum !== 'safak' && o.durum !== 'sonuc') {
    o.simsekSayac = 6 + Math.random() * 9 - o.sefer * 1.4;
    o.simsekVar = 0.7;
    const yon = t.yaw + (Math.random() - 0.5) * 2, uzak = 300 + Math.random() * 900;
    o.olay({ tip: 'simsek', yon, uzak });
    for (const k of o.kisiler) if (k.durum === 'suda' && Math.hypot(k.x - t.x, k.z - t.z) < 130) k.gorun = Math.max(k.gorun, 1.6);
  }

  const v = deniz.dev;
  if (v.acik) {
    v.c += 17.5 * dt;
    const s = v.dx * t.x + v.dz * t.z - v.c;
    v.H = v.tepe * Math.min(1, Math.max(0, (235 - Math.abs(s)) / 60 + 0.02)) * (o.durum === 'safak' ? 0 : 1);
    if (!v.vurdu && s < 9 && s > -20) {
      v.vurdu = true;
      const korun = Math.hypot(t.x - LIMAN.x, t.z - LIMAN.z) < 60;
      const ileri = Math.sin(t.yaw) * v.dx + Math.cos(t.yaw) * v.dz, hiza = Math.abs(ileri);
      if (oynuyor && !korun) {
        if (hiza < 0.72) {
          const g2 = (0.72 - hiza) / 0.72, hasar = 14 + g2 * 34;
          t.govde -= hasar; t.vroll += Math.sign(Math.cos(t.yaw) * v.dx - Math.sin(t.yaw) * v.dz) * -(1.2 + g2 * 1.7);
          t.vx += v.dx * 7 * g2; t.vz += v.dz * 7 * g2;
          o.olay({ tip: 'devVurdu', guc: 0.6 + g2 * 0.4, hasar });
        } else { o.olay({ tip: 'devAsildi' }); soyle(o, 'Poyraz: Üstünden aştık! Devam!'); }
      }
    }
    if (s < -230) v.acik = false;
  }

  for (const k of o.kisiler) {
    k.gorun = Math.max(0, k.gorun - dt); if (k.gorun > 0 || k.yakin) k.goruldu = true;
    if (k.durum === 'suda') {
      const h = su(k.x, k.z); k.y = h.y;
      if (!oynuyor) continue;
      k.guc -= dt;
      const dx = k.x - t.x, dz = k.z - t.z, d = Math.hypot(dx, dz), hiz = Math.hypot(t.vx, t.vz);
      k.yakin = d < 11;
      if (d < 11 && hiz < 6.2) {
        if (k.al === 0) o.olay({ tip: 'halat' });
        k.al += dt / 1.5;
        const cek = Math.min(1, dt * 1.6); if (d > 2.6) { k.x -= dx * cek * 0.6; k.z -= dz * cek * 0.6; }
      } else k.al = Math.max(0, k.al - dt * 0.8);
      if (d < 2.4 && k.al < 0.2) { k.x += dx / (d || 1) * dt * 6; k.z += dz / (d || 1) * dt * 6; }
      if (k.al >= 1) {
        k.durum = 'teknede'; o.olay({ tip: 'alindi' });
        const kalan = o.kisiler.filter((q) => q.durum === 'suda').length;
        soyle(o, kalan ? `Poyraz: Bir kişi güvertede. ${kalan} kişi kaldı.` : 'Poyraz: Hepsi güvertede. Fenere dönüyoruz!');
      } else if (k.guc <= 0) {
        k.durum = 'kayip'; o.kayip++; o.olay({ tip: 'kayip' }); soyle(o, 'Fener: Bir ışık söndü. Onu kaybettik.');
      }
    }
  }
  for (const s of o.sandiklar) {
    s.vx *= Math.exp(-0.6 * dt); s.vz *= Math.exp(-0.6 * dt); s.x += s.vx * dt; s.z += s.vz * dt;
    s.y = su(s.x, s.z).y;
    for (const lz of [4.5, -3.5]) {
      const px = t.x + Math.sin(t.yaw) * lz, pz = t.z + Math.cos(t.yaw) * lz, dx = px - s.x, dz = pz - s.z, d = Math.hypot(dx, dz);
      if (d < 4.4 && d > 0) { const nx = dx / d, nz = dz / d; s.vx -= nx * 2.2; s.vz -= nz * 2.2; carp(t, nx, nz, (4.4 - d) * 0.5, lz, o.olay, 0.7); }
    }
  }

  if (oynuyor) {
    o.sure += dt; o.seferSure += dt; o.dudukBekle = Math.max(0, o.dudukBekle - dt);
    if (o.sefer === 2) o.gemiBat = Math.min(1, o.gemiBat + dt / 230);
    const s = SEFERLER[o.sefer];
    if (s.dev && !v.acik) { o.devSayac -= dt; if (o.devSayac <= 0) { o.devSayac = s.dev; devBasla(o); } }

    const ld = Math.hypot(t.x - LIMAN.x, t.z - LIMAN.z), hiz = Math.hypot(t.vx, t.vz);
    o.limanda = ld < LIMAN.r + 6;
    if (o.limanda && t.govde < 100) t.govde = Math.min(100, t.govde + 9 * dt);
    const tek = o.kisiler.filter((k) => k.durum === 'teknede');
    if (o.limanda && hiz < 5 && tek.length) {
      o.bitisBekle += dt;
      if (o.bitisBekle > 0.45) { o.bitisBekle = 0; tek[0].durum = 'kurtuldu'; o.kurtulan++; o.olay({ tip: 'indi', n: o.kurtulan }); }
    }
    const suda = o.kisiler.filter((k) => k.durum === 'suda');
    o.ipucu = '';
    const yakin = suda.find((k) => k.yakin);
    if (yakin && hiz >= 6.2) o.ipucu = 'YAVAŞLA'; else if (yakin) o.ipucu = 'TEKNEYE ALINIYOR';
    else if (tek.length && o.limanda && hiz >= 5) o.ipucu = 'YANAŞMAK İÇİN YAVAŞLA';
    if (!suda.length && !o.kisiler.some((k) => k.durum === 'teknede')) {
      if (o.sefer < 2) seferBasla(o, o.sefer + 1);
      else {
        o.durum = 'safak'; o.hedefSiddet = 0.16; o.safakSure = 0; deniz.dev.acik = false; o.telsiz.length = 0;
        soyle(o, o.kurtulan === TOPLAM ? 'Fener: On ikisi de burada. Kaptan... hepsini getirdin.' : `Fener: ${o.kurtulan} kişi bu sabahı senin sayende görüyor.`, 'Fener: Bak, gün doğuyor.');
        o.olay({ tip: 'safak' });
      }
    }
    if (t.govde <= 0) { t.govde = 0; o.durum = 'batti'; o.telsiz.length = 0; soyle(o, 'Fener: Poyraz, cevap ver. Poyraz!'); o.olay({ tip: 'batti' }); }
  }
  if (o.durum === 'safak') {
    o.safakSure += dt; o.safak = Math.min(1, o.safakSure / 15);
    deniz.siddet += (0.16 - deniz.siddet) * dt * 0.25;
    if (o.safakSure > 17) { o.durum = 'sonuc'; o.olay({ tip: 'sonuc' }); }
  }
  if (o.durum === 'batti') { t.y -= dt * 0.9; t.vroll += dt * 0.6; }
}
