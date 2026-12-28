import * as THREE from 'three';
import { U, ISIK_GLSL, DALGA_GLSL } from './ortak.js';

// Tekneyle birlikte kayan iz dokusu: suya damga basılır, zamanla söner.
export const IZ_BOY = 130, IZ_N = 256;
export function izYap(renderer) {
  const yap = () => new THREE.WebGLRenderTarget(IZ_N, IZ_N, { depthBuffer: false, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  let a = yap(), b = yap(); const orta = new THREE.Vector2(), T = IZ_BOY / IZ_N;
  const m = new THREE.ShaderMaterial({
    uniforms: { uE: { value: null }, uKay: { value: new THREE.Vector2() }, uSon: { value: 0.99 }, uS: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, uO: { value: orta }, uGur: U.uGur },
    vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v; uniform sampler2D uE,uGur; uniform vec2 uKay,uO; uniform float uSon; uniform vec4 uS[5];
      void main(){ vec2 q=v+uKay; float e=0.; vec2 t=vec2(1./${IZ_N}.);
        if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) e=texture2D(uE,q).r*.8+.05*(texture2D(uE,q+vec2(t.x,0.)).r+texture2D(uE,q-vec2(t.x,0.)).r+texture2D(uE,q+vec2(0.,t.y)).r+texture2D(uE,q-vec2(0.,t.y)).r);
        e=max(0.,e*uSon-.0016); vec2 p=(v-.5)*${IZ_BOY}.+uO;
        for(int i=0;i<5;i++){ float d=length(p-uS[i].xy); e=max(e,uS[i].w*smoothstep(uS[i].z,uS[i].z*.35,d)); }
        gl_FragColor=vec4(e,0.,0.,1.); }`, depthTest: false, depthWrite: false,
  });
  const sahne = new THREE.Scene(), kam = new THREE.Camera(); sahne.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return {
    orta, get doku() { return a.texture; },
    guncelle(x, z, damga, dt) {
      const nx = Math.round(x / T) * T, nz = Math.round(z / T) * T;
      m.uniforms.uKay.value.set((nx - orta.x) / IZ_BOY, (nz - orta.y) / IZ_BOY); orta.set(nx, nz);
      m.uniforms.uSon.value = Math.exp(-dt * 0.22);
      for (let i = 0; i < 5; i++) { const s = damga[i]; m.uniforms.uS.value[i].set(s ? s[0] : 0, s ? s[1] : 0, s ? s[2] : 0.01, s ? s[3] : 0); }
      m.uniforms.uE.value = a.texture; const e = renderer.getRenderTarget();
      renderer.setRenderTarget(b); renderer.render(sahne, kam); renderer.setRenderTarget(e); [a, b] = [b, a];
    },
  };
}

export function denizYap(iz) {
  const N = 190, p = [], ix = [];
  const egri = (u) => Math.sign(u) * (62 * Math.abs(u) + 760 * Math.pow(Math.abs(u), 4.2));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) p.push(egri((i / N) * 2 - 1), 0, egri((j / N) * 2 - 1));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uIz: { value: null }, uIzO: { value: iz.orta }, uMerkez: { value: new THREE.Vector2() } },
    vertexShader: `${DALGA_GLSL}
      uniform vec2 uMerkez; varying vec3 vP; varying vec2 vR; varying float vS;
      void main(){ vec2 r=position.xz+uMerkez; vec2 h=harita(r); vS=uSid*h.g; vec3 o=dalga(r,vS);
        o.y+=uDev.w*h.g*devProfil(r); vR=r; vP=vec3(r.x+o.x,o.y,r.y+o.z);
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `${DALGA_GLSL}${ISIK_GLSL}
      uniform sampler2D uIz; uniform vec2 uIzO; uniform vec4 uLK[6]; uniform vec3 uLR[6];
      varying vec3 vP; varying vec2 vR; varying float vS;
      void main(){
        vec3 V=cameraPosition-vP; float uz=length(V); V/=uz;
        vec2 e=vec2(0.); float kir=0.;
        for(int i=0;i<DN;i++){ float L=6.283/uD[i].z; float w=1.-smoothstep(L*9.,L*26.,uz); if(w<=0.) continue;
          float th=uD[i].z*dot(uD[i].xy,vR)-uFaz[i]; float kA=uD[i].z*uD[i].w*vS*w; e+=uD[i].xy*kA*cos(th); kir+=kA*sin(th); }
        float dev=0.;
        if(uDev.w>.05){ float q=dot(uDev.xy,vR)-uDev.z; float w=q>0.?${13}.:${27}.; dev=devProfil(vR); float H=uDev.w*(vS/max(uSid,.01)); e+=uDev.xy*(-2.*H/w*dev*tanh(clamp(q/w,-6.,6.))); dev*=H/11.; if(q>0.) kir+=dev*.35; }
        // ince kıpırtı: iki kabartma, zıt yön
        vec2 rz=uD[0].xy; vec2 w1=vR*.085+rz*uT*-.045, w2=vR*.21+vec2(rz.y,-rz.x)*uT*.05-rz*uT*.05;
        vec4 g1=texture2D(uGur,w1), g2=texture2D(uGur,w2);
        float yakin=1.-smoothstep(30.,260.,uz); float sert=.25+.75*min(1.,vS);
        e+=((g1.rg-.5)*.78+(g2.rg-.5)*.7*yakin)*sert*(.35+.65*yakin);
        vec3 N=normalize(vec3(-e.x/(1.-min(kir,.7)*.6),1.,-e.y/(1.-min(kir,.7)*.6)));
        // köpük
        vec2 h=harita(vR); vec2 bk=vec2(texture2D(uGur,vR*.019).a,texture2D(uGur,vR.yx*.023+.4).a)-.5;
        float ag=texture2D(uGur,vR*.043+bk*.55+g1.rg*.10).b, ag2=texture2D(uGur,vR.yx*.131-bk*.7-g2.rg*.12).b, ince=texture2D(uGur,vR*.39+bk).a;
        float doku=(ag*.45+ag2*.55)*(.45+.75*ince)+ince*.28-.05;
        vec2 cz=vec2(dot(vR,vec2(rz.y,-rz.x))*.055,dot(vR,rz)*.006-uT*.004);
        float cizgi=texture2D(uGur,cz).a*texture2D(uGur,cz*3.1+.3).a;
        float tepe=smoothstep(.30,.80,kir+(g1.a-.5)*.5)*step(.02,vS);
        float kopuk=tepe*smoothstep(.25,.95,doku+tepe*.75);
        kopuk+=smoothstep(.33,.60,cizgi)*.5*smoothstep(.35,1.1,vS)*smoothstep(.25,1.,doku+.15);
        float dalgaci=.5+.5*sin(h.r*.9-uT*1.3+g1.a*5.); float kiyi=smoothstep(9.,0.,h.r-dalgaci*2.5)*smoothstep(-5.,-1.,h.r);
        kopuk+=kiyi*smoothstep(.2,.9,doku+kiyi*.55)*(.45+.55*min(1.,vS*1.5));
        vec2 iu=(vR-uIzO)/${IZ_BOY}.+.5; float iz=0.;
        if(iu.x>0.&&iu.x<1.&&iu.y>0.&&iu.y<1.){ iz=texture2D(uIz,iu).r; kopuk+=smoothstep(.16,.8,iz*(.30+doku*1.15))*.92; }
        kopuk+=dev*smoothstep(.45,1.,dev+doku*.35-.12)*1.1;
        kopuk=clamp(kopuk,0.,1.);
        // ışık
        float NV=max(dot(N,V),0.); float F=.02+.9*pow(1.-NV,5.); F=min(F,.62);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 ort=mix(uUfuk,uTepe,.35)+uSimsek*vec3(.16,.21,.32);
        float yuk=clamp(vP.y*.09+.42+dev*.4,0.,1.);
        vec3 govde=mix(vec3(.075,.135,.225),vec3(.12,.36,.47),yuk*yuk)*ort*(.45+1.25*yuk*yuk);
        govde+=uSimsek*vec3(.02,.12,.13)*yuk*yuk;
        vec3 G=uGunes; float gy=pow(max(dot(-V,G),0.),3.); govde+=uGunesRenk*vec3(.03,.16,.13)*gy*yuk*1.6*(.3+vS);
        vec3 c=mix(govde,gok(R),F);
        vec3 kI=ort*(.95+.5*N.y);
        // projektör
        float p=projektor(vP); vec3 Lp=normalize(uPP-vP);
        if(p>.001){ float nl=max(dot(N,Lp),0.); vec3 H=normalize(Lp+V); c+=PROJ*p*(vec3(.014,.066,.068)*(.3+nl)+pow(max(dot(N,H),0.),90.)*1.6*(.1+F*2.)); kI+=PROJ*p*1.25*(.25+nl); }
        float f=fener(vP); vec3 Lf=normalize(uFP-vP);
        if(f>.001){ float nl=max(dot(N,Lf),0.); vec3 H=normalize(Lf+V); c+=FENER*f*(vec3(.02,.075,.065)+pow(max(dot(N,H),0.),40.)*.7); kI+=FENER*f*.7*(.4+nl); }
        for(int i=0;i<6;i++){ vec3 l=uLK[i].xyz-vP; float d=length(l); if(uLK[i].w<=0.||d>uLK[i].w*9.) continue; l/=d; float a=1./(1.+d*d/(uLK[i].w*uLK[i].w)); vec3 H=normalize(l+V);
          c+=uLR[i]*(a*.05*vec3(.4,.9,.8)+pow(max(dot(N,H),0.),110.)*.55*sqrt(a)); kI+=uLR[i]*a*.55*(.4+max(dot(N,l),0.)); }
        vec3 HG=normalize(G+V); c+=uGunesRenk*pow(max(dot(N,HG),0.),130.)*1.5; kI+=uGunesRenk*max(dot(N,G),0.)*.4;
        vec3 HS=normalize(uSimsekYon+V); c+=uSimsek*vec3(.6,.75,1.)*pow(max(dot(N,HS),0.),24.)*.5; kI+=uSimsek*vec3(.5,.62,.85)*.4*max(dot(N,uSimsekYon),0.);
        c=mix(c,kI*vec3(.80,.88,.90),kopuk*.88);
        gl_FragColor=vec4(sisle(c,vP,cameraPosition),1.);
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2;
  return { mesh, guncelle(x, z) { m.uniforms.uMerkez.value.set(Math.round(x), Math.round(z)); m.uniforms.uIz.value = iz.doku; } };
}

export function gokYap() {
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `${ISIK_GLSL} varying vec3 d;
      void main(){ vec3 n=normalize(d); vec3 c=gok(n); float y=max(n.y,.0);
        vec2 q=n.xz/(y+.16); vec2 r=vec2(.52,.85)*uT*.012;
        float a=texture2D(uGur,q*.055+r*.6).a, b=texture2D(uGur,q*.16+r*1.5+a*.12).a, e=texture2D(uGur,q*.43+r*2.6).a;
        float bul=a*.55+b*.32+e*.16; float yog=smoothstep(.34,.74,bul+.1*(1.-uSafak)-.06*uSafak);
        float alt=smoothstep(.75,.3,bul);
        vec3 bk=mix(uUfuk*1.5,uTepe*.55,yog)+uGunesRenk*(.05+.5*pow(max(dot(n,uGunes),0.),3.))*(.25+alt);
        float f=max(dot(n,uSimsekYon),0.); bk+=uSimsek*vec3(.55,.7,1.)*(.05+1.7*pow(f,9.)*(1.2-yog)+.35*pow(f,2.5)*alt);
        c=mix(c,bk,(.35+.6*yog)*smoothstep(.0,.16,y));
        float s=dot(n,uGunes); c+=uGunesRenk*4.*smoothstep(.9994,.9998,s);
        gl_FragColor=vec4(c,1.); }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), m); mesh.frustumCulled = false; mesh.renderOrder = 1; return mesh;
}
