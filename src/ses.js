// Tek ses dosyası yok: rüzgâr, deniz, motor, gök gürültüsü, düdük, müzik hepsi kodla.
let ax = null, ana, yankı, beyaz, kahve; const k = {}; let sessiz = false;
const zaman = () => ax.currentTime;
function gurultu(sn, koyu) { const b = ax.createBuffer(1, ax.sampleRate * sn, ax.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (koyu) { y = (y + 0.02 * w) / 1.02; d[i] = y * 3.5; } else d[i] = w; } if (koyu) { const n = 4000; for (let i = 0; i < n; i++) { const a = i / n; d[d.length - n + i] = d[d.length - n + i] * (1 - a) + d[i] * a; } } return b; }
const kaz = (v, h) => { const g = ax.createGain(); g.gain.value = v; g.connect(h || ana); return g; };
const suz = (t, f, q, h) => { const s = ax.createBiquadFilter(); s.type = t; s.frequency.value = f; s.Q.value = q; s.connect(h); return s; };
function dongu(buf, hiz, h) { const s = ax.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = hiz; s.connect(h); s.start(0, Math.random() * 2); return s; }
const git = (p, v, t = 0.1) => p.setTargetAtTime(v, zaman(), t);

export function sesAc() {
  if (ax) { ax.resume(); return; }
  ax = new (window.AudioContext || window.webkitAudioContext)();
  const sik = ax.createDynamicsCompressor(); sik.threshold.value = -16; sik.ratio.value = 5; sik.connect(ax.destination);
  ana = ax.createGain(); ana.gain.value = sessiz ? 0 : 0.8; ana.connect(sik);
  beyaz = gurultu(3, false); kahve = gurultu(5, true);
  const ir = ax.createBuffer(2, ax.sampleRate * 2.8, ax.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6); }
  yankı = ax.createConvolver(); yankı.buffer = ir; yankı.connect(kaz(0.5));
  k.ruzG = kaz(0); k.ruz = suz('bandpass', 420, 1.6, k.ruzG); dongu(beyaz, 0.7, k.ruz);
  k.ulG = kaz(0); k.ul = suz('bandpass', 900, 9, k.ulG); dongu(beyaz, 1, k.ul);
  k.denG = kaz(0); dongu(kahve, 0.8, suz('lowpass', 420, 0.4, k.denG));
  k.yagG = kaz(0); dongu(beyaz, 1.2, suz('highpass', 3800, 0.3, k.yagG));
  k.suG = kaz(0); k.su = suz('bandpass', 1100, 0.5, k.suG); dongu(beyaz, 0.9, k.su);
  k.motG = kaz(0); k.motS = suz('lowpass', 240, 1.5, k.motG); k.mot = [1, 1.005, 2.01, 0.5].map((c, i) => { const o = ax.createOscillator(); o.type = i === 3 ? 'triangle' : 'sawtooth'; o.frequency.value = 40 * c; o.connect(kaz(i === 2 ? 0.25 : 0.5, k.motS)); o.start(); return [o, c]; });
  k.devG = kaz(0); dongu(kahve, 0.42, suz('lowpass', 150, 0.8, k.devG));
  k.muzG = kaz(0); k.muzG.connect(yankı); k.muzS = suz('lowpass', 520, 0.6, k.muzG);
  k.muz = [0, 1, 2, 3].map((i) => [-4, 4].map((c) => { const o = ax.createOscillator(); o.type = i ? 'sawtooth' : 'triangle'; o.detune.value = c * (1 + i * 0.5); o.connect(kaz(i ? 0.09 : 0.22, k.muzS)); o.start(); return o; }));
  akor(0);
}
const AKOR = [[38, 45, 53, 57], [34, 46, 53, 58], [36, 43, 51, 55], [33, 45, 52, 57]], SAFAK = [[38, 50, 57, 66], [43, 50, 59, 67], [35, 47, 62, 66], [45, 52, 61, 69]];
let sayac = 0, sira = 0, safakta = false;
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
function akor(i) { const a = (safakta ? SAFAK : AKOR)[i % 4]; k.muz.forEach((c, j) => c.forEach((o) => o.frequency.setTargetAtTime(hz(a[j]), zaman(), 0.35))); }
export function safakMuzik(v) { safakta = v; sayac = 99; }
export function sesKis(v) { sessiz = v; if (ax) git(ana.gain, v ? 0 : 0.8, 0.05); }
export const sessizMi = () => sessiz;

export function sesGuncelle(dt, s) { // s: siddet, gaz, hiz, pervane, dev, menu, safak
  if (!ax) return;
  const t = zaman(), es = 0.6 + 0.4 * Math.sin(t * 0.37) * Math.sin(t * 0.83 + 1), sd = Math.min(1.3, s.siddet);
  git(k.ruzG.gain, 0.02 + 0.13 * sd * (0.6 + es * 0.6), 0.3); git(k.ruz.frequency, 260 + 380 * es * sd, 0.4);
  git(k.ulG.gain, 0.10 * Math.max(0, sd - 0.35) * es * es, 0.4); git(k.ul.frequency, 560 + 520 * es, 0.5);
  git(k.denG.gain, 0.16 + 0.34 * sd, 0.3); git(k.yagG.gain, 0.045 * s.yagmur, 0.3);
  git(k.suG.gain, Math.min(0.11, Math.abs(s.hiz) * 0.0075) * s.islak, 0.08); git(k.su.frequency, 700 + Math.abs(s.hiz) * 60, 0.1);
  const dv = 34 + 38 * Math.abs(s.gaz) + (s.pervane < 0.4 ? 26 * Math.abs(s.gaz) : 0); for (const [o, c] of k.mot) git(o.frequency, dv * c, s.pervane < 0.4 ? 0.07 : 0.16);
  git(k.motG.gain, s.motor ? 0.11 + 0.10 * Math.abs(s.gaz) : 0, 0.15); git(k.motS.frequency, 170 + 330 * Math.abs(s.gaz), 0.1);
  git(k.devG.gain, 1.5 * s.dev * s.dev, 0.2);
  git(k.muzG.gain, s.safak > 0 ? 0.55 : s.menu ? 0.34 : 0.17 + 0.18 * s.dev, 0.8); git(k.muzS.frequency, s.safak > 0 ? 500 + 1500 * s.safak : 380 + 500 * s.dev, 0.6);
  sayac += dt; if (sayac > (safakta ? 4.2 : 7)) { sayac = 0; akor(sira++); }
}
function patla(buf, hiz, tip, f0, f1, v, sure, atak = 0.005, yer = 0, yk = 0.3, gec = 0) {
  const t = zaman() + gec, g = ax.createGain(), s = ax.createBiquadFilter(), p = ax.createStereoPanner(), b = ax.createBufferSource(); b.buffer = buf; b.playbackRate.value = hiz; b.loop = true; s.type = tip; p.pan.value = yer;
  s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + atak); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  b.connect(s); s.connect(g); g.connect(p); p.connect(ana); if (yk) { const y = kaz(yk, yankı); p.connect(y); } b.start(t, Math.random() * 2); b.stop(t + sure + 0.05);
}
function ton(tip, f0, f1, v, sure, { atak = 0.01, yer = 0, gec = 0, yk = 0.4, tit = 0 } = {}) {
  const t = zaman() + gec, o = ax.createOscillator(), g = ax.createGain(), p = ax.createStereoPanner(); o.type = tip; p.pan.value = yer; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sure);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + atak); g.gain.setValueAtTime(v, t + sure * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  if (tit) { const l = ax.createOscillator(), lg = ax.createGain(); l.frequency.value = tit; lg.gain.value = f0 * 0.06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + sure); }
  o.connect(g); g.connect(p); p.connect(ana); p.connect(kaz(yk, yankı)); o.start(t); o.stop(t + sure + 0.05);
}
export const ses = {
  gok(uzak, yer) { if (!ax) return; const g = uzak / 340 * 0.55, v = Math.max(0.35, 1.3 - uzak / 1100); if (uzak < 600) patla(beyaz, 1, 'bandpass', 2400, 300, v * 0.5, 0.35, 0.002, yer, 0.5, g); patla(kahve, 0.7, 'lowpass', 900, 60, v * 1.5, 3.6, 0.04, yer, 0.6, g); patla(kahve, 0.45, 'lowpass', 260, 50, v * 1.3, 5, 0.6, yer, 0.4, g + 0.4); },
  cakil(g) { if (!ax) return; patla(kahve, 0.9, 'lowpass', 320, 50, 0.7 + g * 1.1, 0.5, 0.004, 0, 0.15); patla(beyaz, 0.8, 'bandpass', 1700, 500, 0.10 + g * 0.2, 0.9, 0.03, 0, 0.25); },
  carpma(g) { if (!ax) return; patla(kahve, 1.3, 'lowpass', 700, 70, 1.6 * g + 0.6, 0.6, 0.002); ton('square', 92, 48, 0.16, 0.5, { yk: 0.5 }); patla(beyaz, 0.5, 'bandpass', 900, 1500, 0.2, 0.7, 0.05); },
  dev(g) { if (!ax) return; patla(kahve, 0.6, 'lowpass', 600, 45, 2.4 * g, 2.4, 0.01); patla(beyaz, 0.7, 'bandpass', 1400, 250, 0.6 * g, 2.6, 0.06, 0, 0.5); },
  duduk() { if (!ax) return; for (const f of [185, 233, 277]) ton('sawtooth', f * 0.985, f, 0.075, 1.25, { atak: 0.06, yk: 0.7 }); },
  islik(gec, yer, uz) { if (!ax) return; const v = 0.16 * Math.max(0.25, 1 - uz / 260); for (let i = 0; i < 2; i++) ton('sine', 2350, 2520, v, 0.32, { atak: 0.03, yer, gec: gec + i * 0.42, tit: 28, yk: 0.8 }); },
  telsiz() { if (!ax) return; patla(beyaz, 1, 'bandpass', 1800, 1500, 0.06, 0.16, 0.004, 0.2, 0); ton('sine', 1180, 1180, 0.035, 0.09, { gec: 0.13, yk: 0 }); },
  alindi() { if (!ax) return; [62, 69, 74].forEach((n, i) => ton('triangle', hz(n), hz(n), 0.13, 0.7, { gec: i * 0.09, yk: 0.8 })); },
  indi(n) { if (!ax) return; ton('triangle', hz(66 + ((n * 2) % 12)), hz(66 + ((n * 2) % 12)), 0.15, 0.9, { yk: 0.9 }); ton('sine', hz(78 + ((n * 2) % 12)), hz(78 + ((n * 2) % 12)), 0.06, 1.1, { gec: 0.05, yk: 0.9 }); },
  kayip() { if (!ax) return; [57, 53, 50].forEach((n, i) => ton('triangle', hz(n), hz(n) * 0.98, 0.14, 1.5, { gec: i * 0.35, yk: 0.9 })); },
  alarm() { if (!ax) return; for (let i = 0; i < 3; i++) ton('square', 620, 620, 0.05, 0.2, { gec: i * 0.32, yk: 0.2 }); },
  halat() { if (!ax) return; patla(beyaz, 1.5, 'bandpass', 700, 2600, 0.12, 0.35, 0.05); },
};
export const sesDurum = () => ax && ax.state;
