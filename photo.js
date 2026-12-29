// PHOTO : le rendu d'image des ordinateurs puissants.
// Image du monde → lumière rebondie et occlusion (visibilité par secteurs) → cumul temporel → mise au point.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const SOMMET = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const cible = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
const COMMUN = `precision highp float;precision highp int;varying vec2 u;uniform highp sampler2D tz;uniform mat4 ip;uniform vec2 px;uniform float im;
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec3 pos(vec2 q,float z){vec4 p=ip*vec4(vec3(q,z)*2.-1.,1.);return p.xyz/p.w;}`;
/* Occlusion et rebond : deux tranches par pixel, 32 secteurs de visibilité par tranche (les objets fins n'assombrissent pas tout) */
const REBOND = `${COMMUN}uniform sampler2D tc;uniform float ech,ray;
  vec3 P(vec2 q){return pos(q,textureLod(tz,q,0.).r);}
  vec3 norm(vec2 q,vec3 c){vec3 a=P(q+vec2(px.x,0.)),b=P(q-vec2(px.x,0.)),d=P(q+vec2(0.,px.y)),e=P(q-vec2(0.,px.y));vec3 h=abs(a.z-c.z)<abs(b.z-c.z)?a-c:c-b,v=abs(d.z-c.z)<abs(e.z-c.z)?d-c:c-e;return normalize(cross(h,v));}
  uint secteurs(float a,float b){uint s=uint(clamp(a,0.,1.)*32.),n=uint(ceil(clamp(b-a,0.,1.)*32.));uint m=n>=32u?0xFFFFFFFFu:((1u<<n)-1u);return s>=32u?0u:m<<s;}
  int bits(uint v){v=v-((v>>1u)&0x55555555u);v=(v&0x33333333u)+((v>>2u)&0x33333333u);return int((((v+(v>>4u))&0x0F0F0F0Fu)*0x01010101u)>>24u);}
  void main(){float z=textureLod(tz,u,0.).r;if(z>=.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    vec3 c=pos(u,z),n=norm(u,c),vv=normalize(-c);float nz=ign(gl_FragCoord.xy+5.588238*im),nz2=fract(ign(gl_FragCoord.yx+vec2(17.,91.)+3.7*im)+im*.618034);
    float rp=min(ray*ech/max(-c.z,.1),.32),occ=0.;vec3 gi=vec3(0.);const int TR=2;const int PA=6;
    for(int s=0;s<TR;s++){float phi=(float(s)+nz)/float(TR)*3.14159265;vec2 om=vec2(cos(phi),sin(phi)),dir=om*vec2(px.y/px.x>0.?px.x/px.y:1.,1.);
      vec3 ds=vec3(om,0.),od=ds-vv*dot(ds,vv),ax=normalize(cross(ds,vv)),pn=n-ax*dot(n,ax);float lp=length(pn);float cN=clamp(dot(pn,vv)/max(lp,1e-4),0.,1.),N=sign(dot(od,pn))*acos(cN);uint occupe=0u;
      for(int cote=0;cote<2;cote++){float sg=cote==0?1.:-1.;for(int k=0;k<PA;k++){float t=(float(k)+nz2)/float(PA);t=t*t+.6*px.y/rp;vec2 q=u+dir*sg*t*rp;if(q.x<-.08||q.y<-.08||q.x>1.08||q.y>1.08)break;q=clamp(q,px,1.-px);
          vec3 S=P(q),d=S-c;float l=length(d);if(l<1e-4)continue;vec3 db=d-vv*(.16+.02*-c.z);vec2 fb=vec2(dot(normalize(d),vv),dot(normalize(db),vv));fb=acos(clamp(fb,-1.,1.));fb=clamp((sg*-fb-N+1.5707963)/3.14159265,0.,1.);if(sg>0.)fb=fb.yx;fb=1.-fb;fb=vec2(min(fb.x,fb.y),max(fb.x,fb.y));
          uint b=secteurs(fb.x,fb.y),neuf=b&~occupe;float att=smoothstep(ray*1.15,ray*.35,l);if(att<=0.)continue;if(neuf!=0u){vec3 L=min(textureLod(tc,q,0.).rgb,vec3(3.));float w=float(bits(neuf))/32.;gi+=L*w*max(dot(n,d/l),0.)*att;}
          if(fract(nz2*7.13+float(k)*.37)<att)occupe|=b;}}
      occ+=float(bits(occupe))/32.;}
    gl_FragColor=vec4(gi/float(TR),1.-occ/float(TR));}`;
/* Cumul de l'occlusion : filtre dans l'espace guidé par la profondeur, puis dans le temps */
const LISSE = `${COMMUN}uniform sampler2D tg,th;uniform mat4 rep;uniform float neuf,pas;uniform vec3 dm;uniform sampler2D tc;
  float Z(vec2 q){return pos(q,textureLod(tz,q,0.).r).z;}
  void main(){float z=textureLod(tz,u,0.).r;if(z>=.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}float zc=pos(u,z).z,pw=0.;vec4 s=vec4(0.);float a=ign(gl_FragCoord.xy+im*2.1)*6.2832;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
    for(int i=0;i<9;i++){vec2 o=i==0?vec2(0.):R*vec2(cos(float(i)*2.399),sin(float(i)*2.399))*sqrt(float(i)/8.)*pas;vec2 q=u+o*px;float w=exp(-abs(Z(q)-zc)/(.03+.015*-zc))*(1.-.05*float(i));s+=textureLod(tg,q,0.)*w;pw+=w;}s/=pw;
    if(neuf<.5){vec3 pr=vec3(u,z)*2.-1.;vec4 q=rep*vec4(pr,1.);vec2 h=q.xy/q.w*.5+.5;if(textureLod(tc,u,0.).a<.75)h=u;if(q.w>0.&&h.x>0.&&h.y>0.&&h.x<1.&&h.y<1.){vec4 v=textureLod(th,h,0.);s=mix(v,s,.12);}}
    gl_FragColor=s;}`;
const MELANGE = `${COMMUN}uniform sampler2D tc,tg;uniform vec2 pg;uniform float fAO,fGI;
  float Z(vec2 q){return pos(q,textureLod(tz,q,0.).r).z;}
  void main(){vec4 c=textureLod(tc,u,0.);float z=textureLod(tz,u,0.).r;if(z>=.99999){gl_FragColor=c;return;}float zc=pos(u,z).z;vec4 g=vec4(0.);float w=0.;
    for(int i=0;i<4;i++){vec2 q=u+(vec2(i&1,i>>1)-.5)*pg;float k=exp(-abs(Z(q)-zc)/(.02+.01*-zc))+1e-4;g+=textureLod(tg,q,0.)*k;w+=k;}g/=w;
    float loin=exp(-max(-zc-18.,0.)*.022),l=dot(c.rgb,vec3(.3,.59,.11)),ao=pow(clamp(g.a,0.,1.),fAO);ao=mix(1.,ao,loin);ao=mix(ao,1.,smoothstep(.55,2.6,l)*.55);
    vec3 al=c.rgb/max(max(c.r,max(c.g,c.b)),.02);al=mix(vec3(.38),al*.62,.75);vec3 mb=max(vec3(ao),((ao*(2.0404*al-.3324)+(-4.7951*al+.6417))*ao+(2.7552*al+.6903))*ao);
    gl_FragColor=vec4(c.rgb*mb+g.rgb*al*fGI*loin,c.a);}`;
/* Anticrénelage temporel : chaque image est décalée d'une fraction de pixel et s'ajoute aux précédentes */
const CUMUL = `${COMMUN}uniform sampler2D tc,th;uniform mat4 rep,repC;uniform float neuf,mel;uniform vec2 gi;
  vec3 ycc(vec3 c){c=c/(1.+max(c.r,max(c.g,c.b)));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
  vec3 rgb(vec3 y){vec3 c=vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z);c=max(c,0.);return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
  vec4 cr(vec2 q){vec2 s=1./px,p=q*s,c=floor(p-.5)+.5,f=p-c,f2=f*f,f3=f2*f;vec2 w0=-.5*f3+f2-.5*f,w1=1.5*f3-2.5*f2+1.,w2=-1.5*f3+2.*f2+.5*f,w3=.5*f3-.5*f2,w12=w1+w2,t0=(c-1.)*px,t3=(c+2.)*px,t12=(c+w2/w12)*px;
    vec4 r=textureLod(th,vec2(t12.x,t0.y),0.)*w12.x*w0.y+textureLod(th,vec2(t0.x,t12.y),0.)*w0.x*w12.y+textureLod(th,t12,0.)*w12.x*w12.y+textureLod(th,vec2(t3.x,t12.y),0.)*w3.x*w12.y+textureLod(th,vec2(t12.x,t3.y),0.)*w12.x*w3.y;return max(r/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),0.);}
  void main(){vec4 c=textureLod(tc,u,0.);if(neuf>.5){gl_FragColor=vec4(c.rgb,1.);return;}
    vec3 m=vec3(0.),m2=vec3(0.),mn=vec3(9.),mx=vec3(-9.);float zm=1.;vec2 qm=u;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 q=u+vec2(i,j)*px;vec3 y=ycc(textureLod(tc,q,0.).rgb);m+=y;m2+=y*y;mn=min(mn,y);mx=max(mx,y);float z=textureLod(tz,q,0.).r;if(z<zm){zm=z;qm=q;}}
    m/=9.;vec3 e=sqrt(max(m2/9.-m*m,0.))*1.25;bool cou=textureLod(tc,qm,0.).a<.75;
    vec4 h=(cou?repC:rep)*vec4(vec3(u-gi,zm)*2.-1.,1.);vec2 q=h.xy/h.w*.5+.5;vec3 y=ycc(c.rgb);if(h.w<=0.||q.x<0.||q.y<0.||q.x>1.||q.y>1.){gl_FragColor=vec4(c.rgb,1.);return;}
    vec3 v=ycc(cr(q).rgb),lo=max(mn,m-e),hi=min(mx,m+e),ce=(lo+hi)*.5,ex=(hi-lo)*.5+1e-4,d=(v-ce)/ex;float k=max(abs(d.x),max(abs(d.y),abs(d.z)));if(k>1.)v=ce+(v-ce)/k;
    float vit=length((q-u)/px),a=mix(mel,.16,clamp(vit*.03,0.,1.));a=mix(a,.22,clamp((k-1.)*.25,0.,1.));if(cou)a=max(a,.30);   // coureurs : dossards et visages restent nets
    gl_FragColor=vec4(rgb(mix(v,y,a)),1.);}`;
/* Mise au point : le fond et l'avant-plan se floutent comme avec un vrai objectif */
const OBJECTIF = `${COMMUN}uniform sampler2D tc;uniform float foc,ouv,maxi;
  float coc(vec2 q){float d=-pos(q,min(textureLod(tz,q,0.).r,.99999)).z;return clamp((d-foc)/d*ouv,-maxi,maxi);}
  void main(){vec3 c=textureLod(tc,u,0.).rgb;if(maxi<.6){gl_FragColor=vec4(c,1.);return;}float k=coc(u);vec3 s=c;float w=1.;for(int i=1;i<44;i++){float r=sqrt(float(i)/44.)*maxi,a=float(i)*2.39996;vec2 q=u+vec2(cos(a),sin(a))*r*px;float kk=coc(q),ks=kk>k?min(abs(kk),abs(k)*1.3+.5):abs(kk);float p=smoothstep(r-1.,r+1.,ks);vec3 e=textureLod(tc,q,0.).rgb;p*=1.+dot(min(e,vec3(6.)),vec3(.12));s+=e*p;w+=p;}gl_FragColor=vec4(s/w,1.);}`;
const pass = (f, un) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, glslVersion: null, vertexShader: SOMMET, fragmentShader: f, uniforms: Object.fromEntries(Object.entries({ tz: null, ip: new THREE.Matrix4(), px: new THREE.Vector2(), im: 0, ...un }).map(([k, v]) => [k, { value: v }])) });
const HALTON = Array.from({ length: 16 }, (_, i) => { const h = (n, b) => { let f = 1, r = 0; while (n) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; }; return [h(i + 1, 2) - .5, h(i + 1, 3) - .5]; });
export class Photo extends Pass {
  constructor(scene, camera, o = {}) {
    super(); this.scene = scene; this.camera = camera; this.o = { ao: 1.35, gi: .9, rayon: 2.2, ...o }; this.im = 0; this.neuf = true; this.needsSwap = true; this.fx = new FullScreenQuad(); this.vp = new THREE.Matrix4(); this.joueur = new THREE.Vector3(); this.foc = 0; this.ouv = 0;
    this.beautyRenderTarget = cible(4, 4, { depthBuffer: true, samples: o.samples || 0, minFilter: THREE.LinearFilter }); this.beautyRenderTarget.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.g = [0, 1, 2].map(() => cible(4, 4)); this.m = cible(4, 4); this.h = [cible(4, 4), cible(4, 4)]; const N = null, M = () => new THREE.Matrix4();
    this.p = { rebond: pass(REBOND, { tc: N, ech: 1, ray: 2 }), lisse: pass(LISSE, { tg: N, th: N, tc: N, rep: M(), neuf: 1, pas: 5, dm: new THREE.Vector3() }), melange: pass(MELANGE, { tc: N, tg: N, pg: new THREE.Vector2(), fAO: 1, fGI: 1 }), cumul: pass(CUMUL, { tc: N, th: N, rep: M(), repC: M(), neuf: 1, mel: .09, gi: new THREE.Vector2() }), objectif: pass(OBJECTIF, { tc: N, foc: 5, ouv: 0, maxi: 12 }) };
  }
  setSize(w, h) { this.w = w; this.H = h; this.beautyRenderTarget.setSize(w, h); this.m.setSize(w, h); for (const t of this.h) t.setSize(w, h); const a = Math.ceil(w / 2), b = Math.ceil(h / 2); for (const t of this.g) t.setSize(a, b); this.neuf = true; }
  tir(r, m, t, un) { for (const k in un) { const u = m.uniforms[k]; if (u.value?.copy && !u.value.isTexture && un[k]) u.value.copy(un[k]); else u.value = un[k]; } this.fx.material = m; r.setRenderTarget(t); this.fx.render(r); }
  render(r, ecrit) {
    const c = this.camera, { w, H: h, p } = this, B = this.beautyRenderTarget, tz = B.depthTexture; c.updateMatrixWorld(); this.im = (this.im + 1) % 4096; if (this.lum) { const s = this.lum.shadow; s.r0 ??= s.radius; s.radius = s.r0 + (this.im % 8) * .00125; }
    const vp0 = new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), P0 = c.projectionMatrix.clone(), I0 = c.projectionMatrixInverse.clone(), [jx, jy] = HALTON[this.im % 16]; c.projectionMatrix.elements[8] -= jx * 2 / w; c.projectionMatrix.elements[9] -= jy * 2 / h; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const ac = r.autoClear; r.autoClear = true; r.setRenderTarget(B); r.clear(); r.render(this.scene, c); r.autoClear = false;
    const vp = new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), ip = c.projectionMatrixInverse, neuf = this.neuf ? 1 : 0;
    const rep = this.vp.clone().multiply(vp0.clone().invert()), dj = this.jp ? this.joueur.clone().sub(this.jp) : new THREE.Vector3(), repC = this.vp.clone().multiply(new THREE.Matrix4().makeTranslation(-dj.x, -dj.y, -dj.z)).multiply(vp0.clone().invert());
    const px = new THREE.Vector2(1 / w, 1 / h), pg = new THREE.Vector2(1 / this.g[0].width, 1 / this.g[0].height), com = { tz, ip, im: this.im };
    if (this.o.ao) { this.tir(r, p.rebond, this.g[2], { ...com, px, tc: neuf ? B.texture : this.h[0].texture, ech: c.projectionMatrix.elements[5] * .5, ray: this.o.rayon }); this.tir(r, p.lisse, this.g[1], { ...com, px: pg, tg: this.g[2].texture, th: this.g[0].texture, tc: B.texture, rep, neuf, pas: 5 }); this.g = [this.g[1], this.g[0], this.g[2]];
      this.tir(r, p.melange, this.m, { ...com, px, pg, tc: B.texture, tg: this.g[0].texture, fAO: this.o.ao, fGI: this.o.gi }); }
    this.tir(r, p.cumul, this.h[1], { ...com, px, tc: this.o.ao ? this.m.texture : B.texture, th: this.h[0].texture, rep, repC, neuf, gi: new THREE.Vector2(0, 0) }); this.h.reverse();
    this.tir(r, p.objectif, this.renderToScreen ? null : ecrit, { ...com, px, tc: this.h[0].texture, foc: this.foc || 5, ouv: this.ouv * h / 900, maxi: Math.max(.01, Math.min(16, this.ouv) * h / 900) });
    this.vp.copy(vp0); this.jp = (this.jp || new THREE.Vector3()).copy(this.joueur); this.neuf = false; c.projectionMatrix.copy(P0); c.projectionMatrixInverse.copy(I0); r.autoClear = ac;
  }
  dispose() { for (const k in this.p) this.p[k].dispose(); for (const t of [...this.g, ...this.h, this.m, this.beautyRenderTarget]) t.dispose(); }
}
