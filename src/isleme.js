// Son işlem: parlama, camdaki damlalar, ACES, renk. Kaynak çözünürlüğü ayarlanabilir.
import * as THREE from 'three';
export function islemeYap(renderer) {
  const secenek = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const ana = new THREE.WebGLRenderTarget(4, 4, { ...secenek, samples: 0 });
  const b = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { ...secenek, depthBuffer: false }));
  const V = 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mal = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
  const parlak = mal({ t: { value: null }, p: { value: new THREE.Vector2() } }, `varying vec2 v; uniform sampler2D t; uniform vec2 p;
    void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*p; c+=min(texture2D(t,v+o).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.55,1.5,l),1.); }`);
  const bul = mal({ t: { value: null }, p: { value: new THREE.Vector2() } }, `varying vec2 v; uniform sampler2D t; uniform vec2 p;
    void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316; c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }`);
  const son = mal({ t: { value: null }, b1: { value: null }, b2: { value: null }, z: { value: 0 }, isl: { value: 0 }, has: { value: 0 }, saf: { value: 0 }, kar: { value: 0 }, or: { value: 1.6 }, poz: { value: 1 }, px: { value: new THREE.Vector2() } }, `
    varying vec2 v; uniform sampler2D t,b1,b2; uniform float z,isl,has,saf,kar,or,poz; uniform vec2 px;
    float r1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    vec2 damla(vec2 u,float s,float hiz){ u*=s; float kol=floor(u.x); u.y+=z*hiz*(.4+r1(vec2(kol,3.))); vec2 id=floor(u); vec2 f=fract(u)-.5; float n=r1(id); if(n>isl) return vec2(0.);
      vec2 o=(vec2(r1(id+7.),r1(id+13.))-.5)*.55; float yas=fract(z*.35+n*9.); vec2 q=f-o; q.y*=.8; float d=length(q); float R=.07+.13*r1(id+3.); return q*smoothstep(R,R*.55,d)*(1.-yas)/R*-1.; }
    vec3 T(vec2 p){ vec3 q=texture2D(t,p).rgb; return q/(1.+q); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){
      vec2 u=v; vec2 d=vec2(0.); if(isl>.01){ vec2 q=v*vec2(or,1.); d=damla(q,7.,.10)+damla(q+3.7,15.,.0); u+=d*.035; }
      // kenar yumuşatma (FXAA): kenar yönünü parlaklık farkından bulur
      vec3 c=T(u), a=T(u+px*vec2(-1.,-1.)), b=T(u+px*vec2(1.,-1.)), e=T(u+px*vec2(-1.,1.)), g=T(u+px*vec2(1.,1.));
      const vec3 Y=vec3(.3,.59,.11); float lm=dot(c,Y),la=dot(a,Y),lb=dot(b,Y),le=dot(e,Y),lg=dot(g,Y);
      float mn=min(lm,min(min(la,lb),min(le,lg))),mx=max(lm,max(max(la,lb),max(le,lg)));
      vec2 yn=vec2(-((la+lb)-(le+lg)),(la+le)-(lb+lg)); float az=max((la+lb+le+lg)*.03,.0078); yn=clamp(yn/(min(abs(yn.x),abs(yn.y))+az),-8.,8.)*px;
      vec3 A=.5*(T(u+yn*-.1667)+T(u+yn*.1667)), B=A*.5+.25*(T(u-yn*.5)+T(u+yn*.5)); float lB=dot(B,Y);
      c=mx-mn<max(.02,mx*.1)?max(vec3(0.),c+(c-(a+b+e+g)*.25)*.18):(lB<mn||lB>mx?A:B);
      c=c/max(vec3(.02),1.-c);
      c+=texture2D(b1,u).rgb*.42+texture2D(b2,u).rgb*.55;
      c*=poz*1.55; c=aces(c);
      float l=dot(c,vec3(.3,.59,.11));
      c=mix(c,c*mix(vec3(.86,1.0,1.10),vec3(1.07,1.0,.92),smoothstep(.05,.7,l)),1.-saf*.6);
      c=mix(vec3(l),c,1.10);
      c=pow(c,vec3(1./2.2));
      vec2 m=(v-.5)*vec2(1.05,1.); float kn=smoothstep(.95,.28,length(m)); c*=mix(.52,1.,kn);
      c=mix(c,vec3(.55,.04,.02),has*(1.-kn)*.8);
      c+=(r1(v*vec2(913.,717.)+fract(z)*7.)-.5)*.035; c*=1.-kar;
      gl_FragColor=vec4(c,1.); }`);
  const sahne = new THREE.Scene(), kam = new THREE.Camera(), dort = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), son); dort.frustumCulled = false; sahne.add(dort);
  const gec = (m, h) => { dort.material = m; renderer.setRenderTarget(h); renderer.render(sahne, kam); };
  return {
    ana, son: son.uniforms,
    boyut(w, h, olcek, ornek) {
      const a = Math.max(2, Math.round(w * olcek)), c = Math.max(2, Math.round(h * olcek));
      if (ana.samples !== ornek) { ana.samples = ornek; ana.dispose(); }
      ana.setSize(a, c); b[0].setSize(a >> 2, c >> 2); b[1].setSize(a >> 2, c >> 2); b[2].setSize(a >> 4, c >> 4); b[3].setSize(a >> 4, c >> 4);
      son.uniforms.or.value = w / h; son.uniforms.px.value.set(1 / a, 1 / c);
    },
    ciz(scene, camera) {
      renderer.setRenderTarget(ana); renderer.clear(); renderer.render(scene, camera);
      parlak.uniforms.t.value = ana.texture; parlak.uniforms.p.value.set(1 / ana.width, 1 / ana.height); gec(parlak, b[0]);
      const bl = (g, h, x, y) => { bul.uniforms.t.value = g.texture; bul.uniforms.p.value.set(x / h.width, y / h.height); gec(bul, h); };
      bl(b[0], b[1], 1, 0); bl(b[1], b[0], 0, 1); bl(b[0], b[2], 1, 0); bl(b[2], b[3], 0, 1.2); bl(b[3], b[2], 1.2, 0);
      son.uniforms.t.value = ana.texture; son.uniforms.b1.value = b[0].texture; son.uniforms.b2.value = b[2].texture; gec(son, null);
    },
  };
}
