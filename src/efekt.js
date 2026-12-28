import * as THREE from 'three';
import { U, ISIK_GLSL, DALGA_GLSL } from './ortak.js';
import { su, ruzgarX, ruzgarZ, deniz } from './dalga.js';

export function yagmurYap(n = 5200) {
  const p = new Float32Array(n * 6), u = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set(a, i * 6); p.set(a, i * 6 + 3); u[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uc', new THREE.BufferAttribute(u, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uKay: { value: new THREE.Vector3() }, uGuc: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${ISIK_GLSL} attribute float uc; uniform vec3 uKay; uniform float uGuc; varying float vI;
      void main(){ vec3 K=vec3(64.,38.,64.); vec3 hiz=vec3(${(ruzgarX * 20).toFixed(2)},-27.,${(ruzgarZ * 20).toFixed(2)})*(.85+.3*fract(position.x*37.));
        vec3 w=mod(position*K+uKay-cameraPosition,K)-K*.5+cameraPosition; vec3 q=w-hiz*uc*.022; float d=distance(q,cameraPosition);
        vI=uGuc*(.030+.12*uSimsek+1.5*projektor(q)+.5*fener(q))*smoothstep(1.,5.,d)*smoothstep(33.,16.,d)*(1.-.6*uc); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
    fragmentShader: 'varying float vI; void main(){ gl_FragColor=vec4(vec3(.78,.88,1.)*vI,1.); }',
  });
  const k = new THREE.LineSegments(g, m); k.frustumCulled = false; k.renderOrder = 8;
  return { mesh: k, guncelle(dt, guc) { const h = m.uniforms.uKay.value; h.x = (h.x + ruzgarX * 20 * dt) % 64; h.y = (h.y - 27 * dt) % 38; h.z = (h.z + ruzgarZ * 20 * dt) % 64; m.uniforms.uGuc.value = guc; k.visible = guc > 0.02; } };
}

// rüzgâr: dalganın yüzünü yalayan su tozu çizgileri
export function ruzgarYap(n = 1100) {
  const p = new Float32Array(n * 6), u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set(a, i * 6); p.set(a, i * 6 + 3); u[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uc', new THREE.BufferAttribute(u, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uYol: { value: 0 }, uGuc: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${DALGA_GLSL}${ISIK_GLSL} attribute float uc; uniform float uYol,uGuc; varying float vI;
      void main(){ vec2 K=vec2(150.); vec2 r=vec2(${ruzgarX.toFixed(4)},${ruzgarZ.toFixed(4)}); vec2 q=mod(position.xz*K+r*uYol*(.8+.4*position.y)-cameraPosition.xz,K)-K*.5+cameraPosition.xz; float yas=fract(uT*.55+position.y*19.);
        vec2 b=q-r*uc*(2.+5.*position.y); b+=vec2(r.y,-r.x)*sin(uT*2.+position.x*40.+uc)*.25; vec2 h=harita(b); vec3 o=dalga(b,uSid*h.g); vec3 w=vec3(b.x,o.y+uDev.w*h.g*devProfil(b)+.25+position.y*1.5,b.y); float d=distance(w,cameraPosition);
        vI=uGuc*sin(yas*3.1416)*(.075+.35*uSimsek+.9*projektor(w)+.6*fener(w))*smoothstep(3.,11.,d)*smoothstep(75.,40.,d)*(1.-uc)*smoothstep(.3,.9,h.g); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: 'varying float vI; void main(){ gl_FragColor=vec4(vec3(.85,.93,1.)*vI,1.); }' });
  const k = new THREE.LineSegments(g, m); k.frustumCulled = false; k.renderOrder = 7.5; return { mesh: k, guncelle(dt, guc) { m.uniforms.uYol.value = (m.uniforms.uYol.value + dt * 27) % 15000; m.uniforms.uGuc.value = guc; k.visible = guc > 0.03; } };
}

export function serpintiYap(n = 2400) {
  const p = new Float32Array(n * 3).fill(-999), o = new Float32Array(n * 2), v = new Float32Array(n * 3), ym = new Float32Array(n * 2); let s = 0;
  const g = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(p, 3), aO = new THREE.BufferAttribute(o, 2); aP.setUsage(THREE.DynamicDrawUsage); aO.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', aP); g.setAttribute('oz', aO);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uB: { value: 700 } }, transparent: true, depthWrite: false,
    vertexShader: `${ISIK_GLSL} attribute vec2 oz; uniform float uB; varying float vA; varying vec3 vC; varying float vD;
      void main(){ vec4 q=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(130.,oz.x*uB/max(.5,-q.z)); vA=oz.y*smoothstep(1.5,6.,-q.z); vD=fract(position.x*3.7);
        vC=mix(uUfuk,uTepe,.3)*1.7+vec3(.105,.13,.15)*smoothstep(60.,10.,-q.z)*(1.-uSafak)+PROJ*projektor(position)*.75+FENER*fener(position)*.6+uSimsek*vec3(.3,.38,.52)+uGunesRenk*.16; }`,
    fragmentShader: `uniform sampler2D uGur; varying float vA; varying vec3 vC; varying float vD; void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); float n=texture2D(uGur,gl_PointCoord*.33+vD).a; float a=smoothstep(.5,.05,d+(.5-n)*.42)*vA; if(a<.01) discard; gl_FragColor=vec4(vC,a); }`,
  });
  const k = new THREE.Points(g, m); k.frustumCulled = false; k.renderOrder = 7;
  return {
    mesh: k, mal: m,
    at(x, y, z, vx, vy, vz, boy, omur) { const i = s; s = (s + 1) % n; p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; v[i * 3] = vx; v[i * 3 + 1] = vy; v[i * 3 + 2] = vz; ym[i * 2] = ym[i * 2 + 1] = omur; o[i * 2] = boy; },
    guncelle(dt) {
      const rx = ruzgarX * 13 * deniz.siddet, rz = ruzgarZ * 13 * deniz.siddet, sr = 1 - Math.exp(-1.1 * dt);
      for (let i = 0; i < n; i++) { if (ym[i * 2] <= 0) continue; const j = i * 3; ym[i * 2] -= dt; v[j] += (rx - v[j]) * sr; v[j + 2] += (rz - v[j + 2]) * sr; v[j + 1] -= 8.2 * dt; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt; o[i * 2] += dt * 1.9; const q = ym[i * 2] / ym[i * 2 + 1]; o[i * 2 + 1] = q <= 0 ? 0 : Math.min(1, q * 1.6) * 0.6; if (ym[i * 2] <= 0) p[j + 1] = -999; }
      aP.needsUpdate = aO.needsUpdate = true;
    },
  };
}
// dalga tepelerinden rüzgârla kopan su
export function tepeSerpinti(sp, x, z, dt) {
  const say = Math.min(14, Math.round(deniz.siddet * 520 * dt));
  for (let i = 0; i < say; i++) { const a = Math.random() * 6.283, r = 8 + Math.random() * 62, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, h = su(px, pz); if (h.kirik > 0.4) sp.at(px, h.y + 0.2, pz, ruzgarX * 9, 1.2 + Math.random() * 2.2, ruzgarZ * 9, 0.7 + Math.random() * 1.3, 0.7 + Math.random() * 0.7); }
}

export function huzmeYap(boy, yaricap, renk, guc) {
  const g = new THREE.CylinderGeometry(yaricap, 0.12, boy, 40, 1, true); g.translate(0, boy / 2, 0); g.rotateX(Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uR: { value: new THREE.Color(renk) }, uK: { value: guc } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vP,vN; varying float vZ; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*vec3(position.xy,0.); vZ=position.z; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `${ISIK_GLSL} uniform vec3 uR; uniform float uK; varying vec3 vP,vN; varying float vZ;
      void main(){ vec3 V=normalize(cameraPosition-vP); float k=abs(dot(normalize(vN),V)); float z=vZ/${boy.toFixed(1)}; float n=texture2D(uGur,vP.xz*.006+vec2(uT*.03,vP.y*.02-uT*.05)).a; float yak=smoothstep(2.,14.,distance(cameraPosition,vP));
        float a=pow(k,3.2)*(1.-z)*(1.-z)/(1.+z*6.)*(.7+.5*n)*uK*yak; gl_FragColor=vec4(uR*a,1.); }`,
  });
  const k = new THREE.Mesh(g, m); k.renderOrder = 6; k.frustumCulled = false; k.guc = m.uniforms.uK; return k;
}

export function parilti(n) { // lamba haleleri: tek çizim
  const p = new Float32Array(n * 3), r = new Float32Array(n * 4), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('rk', new THREE.BufferAttribute(r, 4));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uB: { value: 700 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${ISIK_GLSL} attribute vec4 rk; uniform float uB; varying vec3 vC; void main(){ vec4 q=viewMatrix*vec4(position,1.); q.z+=1.2; gl_Position=projectionMatrix*q; float d=length(q.xyz); gl_PointSize=rk.w>0.?clamp(rk.w*uB/max(1.,-q.z),7.,420.):0.; vC=rk.rgb*(1.-.75*sisMiktari(d)); }`,
    fragmentShader: 'varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),3.)*.55+smoothstep(.16,.02,d)*1.3; gl_FragColor=vec4(vC*a,1.); }' });
  const k = new THREE.Points(g, m); k.frustumCulled = false; k.renderOrder = 9;
  return { mesh: k, mal: m, koy(i, x, y, z, R, G, B, b) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; r[i * 4] = R; r[i * 4 + 1] = G; r[i * 4 + 2] = B; r[i * 4 + 3] = b; }, bitir() { g.attributes.position.needsUpdate = g.attributes.rk.needsUpdate = true; } };
}

export function atesYap() {
  const g = new THREE.PlaneGeometry(1, 1, 1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uG: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 v; varying float s; void main(){ v=uv; vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; s=fract(o.x*.37+o.z*.11); vec2 e=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); gl_Position=projectionMatrix*viewMatrix*vec4(o+r*position.x*e.x+vec3(0.,1.,0.)*position.y*e.y,1.); }',
    fragmentShader: 'uniform sampler2D uGur; uniform float uT,uG; varying vec2 v; varying float s; void main(){ vec2 q=v; q.x+=(texture2D(uGur,vec2(v.y*.4+s,uT*.35-v.y*.5)).a-.5)*.5*v.y+v.y*v.y*.18; float n=texture2D(uGur,vec2(q.x*.42+s,q.y*.32-uT*.62)).a*.6+texture2D(uGur,vec2(q.x*1.1,q.y*.8-uT*1.1)).a*.4; float e=1.-abs(q.x-.5)*2.1; float a=smoothstep(.0,.55,e*(1.15-v.y)-(n*1.0-.12)*(.25+v.y)); a*=smoothstep(0.,.08,v.y); vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.72,.25),a*a)*a*2.6; gl_FragColor=vec4(c*uG,1.); }' });
  return { yap(x, y, z, w, h) { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.scale.set(w, h, 1); k.renderOrder = 5; return k; }, mal: m };
}
