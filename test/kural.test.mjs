import test from 'node:test'; import assert from 'node:assert/strict';
import { deniz, denizIlerlet, su, LIMAN } from '../src/dalga.js';
import { oyunYap, basla, adim, seferBasla, tekrar, duduk } from '../src/kural.js';
import { kiyiUzakligi } from '../src/dalga.js';
import { botGirdi } from '../src/bot.js';
const DT = 1 / 120;
test('tekne fırtınada yüzer, devrilmez, uçup gitmez', () => {
  for (const s of [0.72, 1.2]) {
    const o = oyunYap(); basla(o); o.hedefSiddet = deniz.siddet = s; o.tekne.x = 100; o.tekne.z = 300; o.kisiler = [{ durum: 'suda', x: 900, z: 900, guc: 1e9, al: 0, gorun: 0 }];
    let enFark = 0, enRoll = 0, enHiz = 0, hava = 0, n = 0;
    for (let i = 0; i < 120 * 60; i++) { adim(o, { gaz: 1, dumen: i % 1600 < 300 ? 1 : 0 }, DT); o.tekne.govde = 100; o.olaylar.length = 0; const t = o.tekne;
      enFark = Math.max(enFark, Math.abs(t.y - su(t.x, t.z).y)); enRoll = Math.max(enRoll, Math.abs(t.roll)); enHiz = Math.max(enHiz, t.hiz); if (t.islak < 0.3) hava++; n++; }
    console.log(`siddet ${s}: su farkı ${enFark.toFixed(2)} m, yatma ${(enRoll * 57.3).toFixed(0)}°, hız ${enHiz.toFixed(1)} m/s, havada %${(hava / n * 100).toFixed(1)}`);
    assert.ok(enFark < 6 && enRoll < 1.1 && enHiz < 28);
  }
});
test('kazazedeler kayanın içinde değil', async () => {
  const { SEFERLER } = await import('../src/kural.js');
  for (const s of SEFERLER) for (const [x, z] of s.yer) assert.ok(kiyiUzakligi(x, z) > 7, `${x},${z}: ${kiyiUzakligi(x, z).toFixed(1)}`);
});
test('bot oyunu baştan şafağa bitirir', () => {
  const o = oyunYap(); basla(o); let battı = 0, kayit = [], sonS = 0;
  for (let i = 0; i < 120 * 60 * 16 && o.durum !== 'sonuc'; i++) {
    adim(o, botGirdi(o), DT); if (i % 900 === 0) duduk(o);
    for (const e of o.olaylar) { if (['carpma', 'devVurdu', 'devAsildi', 'kayip'].includes(e.tip)) kayit.push(e.tip); if (e.tip === 'sefer') { console.log(`sefer ${e.n + 1} @${o.sure.toFixed(0)}s gövde ${o.tekne.govde.toFixed(0)}`); } }
    o.olaylar.length = 0; o.telsiz.length = 0;
    if (o.durum === 'batti') { battı++; tekrar(o); if (battı > 5) break; }
  }
  const say = {}; for (const k of kayit) say[k] = (say[k] || 0) + 1;
  console.log(`durum ${o.durum}, ${o.kurtulan} kurtulan, ${o.kayip} kayıp, ${o.sure.toFixed(0)} s, ${battı} batış`, say);
  assert.equal(o.durum, 'sonuc');
});
