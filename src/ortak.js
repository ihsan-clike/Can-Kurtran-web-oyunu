// Bütün malzemelerin paylaştığı ışık, gökyüzü ve gürültü.
import * as THREE from 'three';
import { DALGALAR, deniz, harita, HARITA_N, DALGA_GLSL } from './dalga.js';

function haritaDoku() {
  const v = new Uint16Array(HARITA_N * HARITA_N * 4);
  for (let i = 0; i < HARITA_N * HARITA_N; i++) {
    v[i * 4] = THREE.DataUtils.toHalfFloat(harita[i * 2]); v[i * 4 + 1] = THREE.DataUtils.toHalfFloat(harita[i * 2 + 1]);
  }
  const t = new THREE.DataTexture(v, HARITA_N, HARITA_N, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
// Döşenen doku: RG eğim, B köpük ağı, A bulut gürültüsü
function gurultuDoku(N = 256) {
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const h = new Float32Array(N * N), fb = new Float32Array(N * N), v = new Uint8Array(N * N * 4);
  for (let q = 0; q < 46; q++) {
    const a = r() * 6.283, f = 3 + r() * 19, ix = Math.round(Math.cos(a) * f), iy = Math.round(Math.sin(a) * f), p = r() * 6.283;
    const L = Math.hypot(ix, iy) || 1, g = 1 / Math.pow(L, 1.05);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] += Math.sin(((ix * x + iy * y) / N) * 6.28318 + p) * g;
  }
  for (let o = 0; o < 6; o++) { // değer gürültüsü, döşenir
    const c = 4 << o, d = new Float32Array(c * c).map(() => r()), g = Math.pow(0.52, o);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x / N) * c, w = (y / N) * c, i = u | 0, j = w | 0; let a = u - i, b = w - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const i1 = (i + 1) % c, j1 = (j + 1) % c;
      fb[y * N + x] += g * ((d[j * c + i] * (1 - a) + d[j * c + i1] * a) * (1 - b) + (d[j1 * c + i] * (1 - a) + d[j1 * c + i1] * a) * b);
    }
  }
  const C = 11, px = [], py = []; for (let i = 0; i < C * C; i++) { px.push(r()); py.push(r()); }
  let mn = 9, mx = -9; for (const q of fb) { mn = Math.min(mn, q); mx = Math.max(mx, q); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
    const bx = fb[i] * 0.35, u = (x / N) * C + bx, w = (y / N) * C + bx, ci = Math.floor(u), cj = Math.floor(w); let a = 9, b = 9;
    for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) {
      const k = ((cj + m + C) % C) * C + ((ci + n + C) % C), q = Math.hypot(ci + n + px[k] - u, cj + m + py[k] - w);
      if (q < a) { b = a; a = q; } else if (q < b) b = q;
    }
    v[i * 4] = 127.5 + Math.max(-1, Math.min(1, dx * 1.5)) * 127; v[i * 4 + 1] = 127.5 + Math.max(-1, Math.min(1, dy * 1.5)) * 127;
    v[i * 4 + 2] = 255 * Math.pow(1 - Math.min(1, (b - a) * 1.7), 1.6); v[i * 4 + 3] = (255 * (fb[i] - mn)) / (mx - mn);
  }
  const t = new THREE.DataTexture(v, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const U = {
  uD: { value: DALGALAR.map((d) => new THREE.Vector4(d.dx, d.dz, d.k, d.A)) }, uFaz: { value: deniz.faz }, uSid: { value: 1 },
  uDev: { value: new THREE.Vector4(0, 1, 0, 0) }, uHarita: { value: haritaDoku() }, uGur: { value: gurultuDoku() }, uT: { value: 0 },
  uUfuk: { value: new THREE.Color() }, uTepe: { value: new THREE.Color() }, uGunes: { value: V3(-0.55, 0.07, 0.83).normalize() }, uGunesRenk: { value: new THREE.Color(0, 0, 0) },
  uSimsek: { value: 0 }, uSimsekYon: { value: V3(0, 0.2, 1) }, uSafak: { value: 0 },
  uPP: { value: V3(0, 5, 0) }, uPY: { value: V3(0, 0, 1) }, uPG: { value: 1 },
  uFP: { value: V3(-4, 46, -4) }, uFY: { value: new THREE.Vector2(0, 1) }, uFG: { value: 1 },
  uLK: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, 0)) }, uLR: { value: Array.from({ length: 6 }, () => new THREE.Color(0, 0, 0)) },
  uSis: { value: 0.0042 },
};
export const ISIK_GLSL = /* glsl */`
uniform vec3 uUfuk,uTepe,uGunes,uGunesRenk,uSimsekYon,uPP,uPY,uFP; uniform vec2 uFY; uniform float uSimsek,uPG,uFG,uSis,uSafak,uT; uniform sampler2D uGur;
const vec3 PROJ=vec3(1.0,.93,.78); const vec3 FENER=vec3(1.0,.86,.6);
vec3 gok(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(uUfuk,uTepe,pow(y,.5));
  float s=max(dot(d,uGunes),0.); c+=uGunesRenk*(pow(s,5.)*.13+pow(s,40.)*.42);
  float f=max(dot(normalize(d+vec3(0.,.12,0.)),uSimsekYon),0.);
  c+=uSimsek*vec3(.5,.66,1.)*(.10+.85*pow(f,6.));
  return c;
}
float projektor(vec3 p){ vec3 l=p-uPP; float d=length(l); float c=dot(l/d,uPY); float k=smoothstep(.962,.992,c); return uPG*k*(.55+.45*smoothstep(.985,.998,c))/(1.+d*d*.00035); }
float fener(vec3 p){ vec2 q=p.xz-uFP.xz; float d=length(q); float c=abs(dot(q/d,uFY)); return uFG*smoothstep(.9965,.9999,c)*exp(-d*.0035)*smoothstep(20.,60.,d); }
float sisMiktari(float d){ float q=d*uSis; return 1.-exp(-q*q-q*.35); }
vec3 sisle(vec3 c, vec3 p, vec3 kam){ vec3 v=p-kam; float d=length(v); vec3 n=v/d; return mix(c,gok(vec3(n.x,.015,n.z)),sisMiktari(d)); }
`;
export { DALGA_GLSL };

export function havaGuncelle(o) {
  const s = o.safak, k = s * s * (3 - 2 * s);
  U.uSafak.value = k; U.uSid.value = deniz.siddet; U.uT.value = deniz.t;
  const v = deniz.dev; U.uDev.value.set(v.dx, v.dz, v.c, v.acik ? v.H : 0);
  U.uUfuk.value.setRGB(0.030 + 0.50 * k, 0.047 + 0.25 * k, 0.062 + 0.17 * k);
  U.uTepe.value.setRGB(0.006 + 0.10 * k, 0.011 + 0.17 * k, 0.020 + 0.30 * k);
  U.uGunesRenk.value.setRGB(2.5 * k, 1.05 * k, 0.32 * k);
  U.uSis.value = 0.0044 - 0.0026 * k; U.uFG.value = 1 - k; U.uPG.value = 1 - k;
}
