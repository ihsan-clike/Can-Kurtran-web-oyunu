// Denizin tek kaynağı. Aynı dalga tablosu hem ekran kartına hem fiziğe gider.
export const G = 9.81;
export const RUZGAR = 0.55;
export const ruzgarX = Math.sin(RUZGAR), ruzgarZ = Math.cos(RUZGAR);

// [rüzgâra göre açı, dalga boyu (m), yükseklik (m)]
export const DALGALAR = [
  [0.0, 96, 2.1], [0.45, 61, 1.25], [-0.55, 38, 0.75],
  [0.9, 23, 0.4], [-0.95, 14.5, 0.22], [0.2, 9.1, 0.11],
].map(([a, L, A]) => {
  const k = (2 * Math.PI) / L;
  return { dx: Math.sin(a + RUZGAR), dz: Math.cos(a + RUZGAR), k, A, w: Math.sqrt(G * k) };
});
const N = DALGALAR.length;

export const deniz = {
  t: 0, siddet: 0.7,
  faz: new Float32Array(N),
  dev: { acik: false, dx: 0, dz: 1, c: 0, H: 0, vurdu: false },
};
export function denizIlerlet(dt) {
  deniz.t += dt;
  for (let i = 0; i < N; i++) deniz.faz[i] = (DALGALAR[i].w * deniz.t) % (2 * Math.PI);
}

// --- Dünya: kaya ve kıyılar ---
export const LIMAN = { x: 0, z: 74, r: 17 };
export const DAIRELER = [
  { x: 0, z: 0, r: 36, tur: 'ada' },
  { x: -112, z: 176, r: 8, h: 9 }, { x: -146, z: 214, r: 11, h: 13 }, { x: -186, z: 214, r: 7, h: 8 },
  { x: -168, z: 156, r: 9, h: 10 }, { x: -122, z: 254, r: 7, h: 7 }, { x: -208, z: 262, r: 12, h: 15 },
  { x: -70, z: 232, r: 5, h: 5 }, { x: 118, z: 96, r: 8, h: 9 }, { x: 150, z: 214, r: 6, h: 6 },
  { x: -60, z: -70, r: 12, h: 12 }, { x: 70, z: -40, r: 9, h: 8 }, { x: 330, z: 250, r: 13, h: 14 },
];
export const CUBUKLAR = [ // iskele, dalgakıran, batık gemi
  { ax: 13, az: 26, bx: 13, bz: 66, r: 2.2, tur: 'iskele' },
  { ax: -30, az: 22, bx: -40, bz: 66, r: 5, tur: 'dalgakiran' },
  { ax: 222, az: 306, bx: 196, bz: 362, r: 7.5, tur: 'gemi' },
];
export const GEMI = { x: 209, z: 334, yaw: Math.atan2(196 - 222, 362 - 306) };

export function kiyiUzakligi(x, z) {
  let d = 1e9;
  for (const c of DAIRELER) d = Math.min(d, Math.hypot(x - c.x, z - c.z) - c.r);
  for (const s of CUBUKLAR) {
    const ex = s.bx - s.ax, ez = s.bz - s.az;
    const t = Math.max(0, Math.min(1, ((x - s.ax) * ex + (z - s.az) * ez) / (ex * ex + ez * ez)));
    d = Math.min(d, Math.hypot(x - s.ax - ex * t, z - s.az - ez * t) - s.r);
  }
  return d;
}
const yumusak = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function sonumHesapla(x, z) { // liman içi sakin
  return 0.1 + 0.9 * yumusak(26, 120, Math.hypot(x - 0, (z - 58)));
}

export const HARITA_N = 256, HARITA_BOY = 1200;
export const harita = new Float32Array(HARITA_N * HARITA_N * 2);
for (let j = 0; j < HARITA_N; j++) for (let i = 0; i < HARITA_N; i++) {
  const x = ((i + 0.5) / HARITA_N - 0.5) * HARITA_BOY, z = ((j + 0.5) / HARITA_N - 0.5) * HARITA_BOY;
  const o = (j * HARITA_N + i) * 2;
  harita[o] = Math.max(-20, Math.min(60, kiyiUzakligi(x, z)));
  harita[o + 1] = sonumHesapla(x, z);
}
export function sonum(x, z) {
  const u = Math.max(0, Math.min(HARITA_N - 1.001, (x / HARITA_BOY + 0.5) * HARITA_N - 0.5));
  const v = Math.max(0, Math.min(HARITA_N - 1.001, (z / HARITA_BOY + 0.5) * HARITA_N - 0.5));
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, o = (j * HARITA_N + i) * 2 + 1, s = HARITA_N * 2;
  return (harita[o] * (1 - fu) + harita[o + 2] * fu) * (1 - fv) + (harita[o + s] * (1 - fu) + harita[o + s + 2] * fu) * fv;
}

export const DEV_ON = 13, DEV_ARKA = 27;
const sonuc = { y: 0, rx: 0, rz: 0, kirik: 0 };
// Verilen dünya noktasında su yüksekliği. Yatay kayma üç turda geri çözülür.
export function su(x, z, cik = sonuc) {
  const s = deniz.siddet * sonum(x, z);
  let rx = x, rz = z, y = 0, kirik = 0;
  for (let tur = 0; tur < 4; tur++) {
    let ox = 0, oz = 0; y = 0; kirik = 0;
    for (let i = 0; i < N; i++) {
      const d = DALGALAR[i], th = d.k * (d.dx * rx + d.dz * rz) - deniz.faz[i];
      const A = d.A * s, c = Math.cos(th) * A, sn = Math.sin(th) * A;
      ox += d.dx * c; oz += d.dz * c; y += sn; kirik += d.k * sn;
    }
    if (tur < 3) { rx = x - ox; rz = z - oz; }
  }
  const v = deniz.dev;
  if (v.acik) {
    const q = v.dx * rx + v.dz * rz - v.c, ch = 1 / Math.cosh(q / (q > 0 ? DEV_ON : DEV_ARKA));
    y += v.H * sonum(x, z) * ch * ch;
  }
  cik.y = y; cik.rx = rx; cik.rz = rz; cik.kirik = kirik;
  return cik;
}

export const DALGA_GLSL = /* glsl */`
#define DN ${N}
uniform vec4 uD[DN]; uniform float uFaz[DN]; uniform float uSid; uniform vec4 uDev; uniform sampler2D uHarita;
vec2 harita(vec2 p){ return texture2D(uHarita, p/${HARITA_BOY}.0+0.5).rg; }
float devProfil(vec2 r){ float q=dot(uDev.xy,r)-uDev.z; float c=1./cosh(clamp(q/(q>0.?${DEV_ON}.:${DEV_ARKA}.),-8.,8.)); return c*c; }
vec3 dalga(vec2 r, float s){
  vec3 o=vec3(0.);
  for(int i=0;i<DN;i++){ float th=uD[i].z*dot(uD[i].xy,r)-uFaz[i]; float A=uD[i].w*s; o+=vec3(uD[i].x*cos(th),sin(th),uD[i].y*cos(th))*A; }
  return o;
}`;
