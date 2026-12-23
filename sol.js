// SOL : relief fin de la piste (ornières, bourrelets, mottes, empreintes, flaques), touffes d'herbe et débris au sol.
import * as THREE from 'three';
import { LEGER, ECO } from './outils.js';
import { borne, mix, lisse, hasard, bruit, relief, surface, orniere, ecart, mod, N, PAS, X, Z, TX, TZ, LONG, PONT, GROUPES, horsSol, dansSable } from './circuit.js';
export const CARTE = 256, DEMI = 3.2;            // demi-largeur du ruban de piste (m)
const LIG = 84, LARG = 88, NR = 15, TRONCONS = 54; export const rangs = () => Math.ceil(LONG / LIG); const lt = () => LONG / TRONCONS;
export const AMPL = .26;                          // hauteur totale codée dans l'atlas (m)
/* tracé de chaque trace de pneu : décalage latéral le long du circuit */
export const trace = (s, r) => borne(orniere(s) * (r < 8 ? 1 : .3) + (hasard(r) - .5) * (r < 8 ? 1.0 : 3.8) + (bruit(s * .11, r * 9) - .5) * 1.1, -2.1, 2.1);
export const creux = (s, d, meteo) => { const f = surface(s, meteo); return f.bois ? 0 : -(f.boue * .038 + f.sable * .03) * Math.exp(-(((d - orniere(s)) / .55) ** 2)); };
const donnees = (d, w, h, lin) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = lin ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true; return t; };

export function preparerPiste(M) {     // tables du circuit puis atlas de relief, calculés une fois par météo
  const a = new Float32Array(N * 4), b = new Float32Array(N * 4), du = new Float32Array(N * 4), l = new Float32Array(N * NR * 4), n = 513, H = new Float32Array(n * n * 4);
  for (let i = 0; i < N; i++) { const s = i * PAS, f = surface(s, M.meteo); a.set([X[i], Z[i], TX[i], TZ[i]], i * 4); let pied = 0; for (const g of GROUPES) if (g.nom !== 'Tronc') pied = Math.max(pied, lisse(-9, -5, ecart(s, g.a)) * (1 - lisse(4, 9, ecart(s, g.b)))); if (dansSable(s - 8, 0)) pied = 1;
    b.set([f.boue, f.sable, pied, horsSol(s, .5) ? 1 : 0], i * 4); du.set([f.dur, 0, 0, 0], i * 4); for (let r = 0; r < NR; r++) l.set([trace(s, r), borne(.25 + bruit(s * .07, r * 5 + 3) * 1.1, 0, 1), 0, 0], (i + r * N) * 4); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[(i + j * n) * 4] = relief(i * .5 - 128, j * .5 - 128);
  const U = M.uSol; U.uTr = { value: donnees(a, N, 1) }; U.uZo = { value: donnees(b, N, 1) }; const tl = donnees(l, N, NR); U.uDu = { value: donnees(du, N, 1) }; U.uHf = { value: donnees(H, n, n) };
  const W = LEGER ? 2048 : 4096, HT = LEGER ? 1024 : M.q > 1 ? 4096 : 2048, rt = new THREE.WebGLRenderTarget(W, HT, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }), m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { ...U, uLi: { value: tl } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform highp sampler2D uLi,uZo,uTr,uDu;uniform sampler2D uNz;uniform float uHum,uNei;
    vec4 zo(float s){float f=s/${PAS};int i=int(floor(f)),n=${N};return mix(texelFetch(uZo,ivec2((i+n)%n,0),0),texelFetch(uZo,ivec2((i+1+n)%n,0),0),fract(f));}
    vec4 li(float s,int r){float f=s/${PAS};int i=int(floor(f)),n=${N};return mix(texelFetch(uLi,ivec2((i+n)%n,r),0),texelFetch(uLi,ivec2((i+1+n)%n,r),0),fract(f));}
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){float R=floor(u.y*${rangs()}.),s=R*${LIG}.+(u.x*${LARG}.-2.),d=((fract(u.y*${rangs()}.)-.02)/.96-.5)*${2 * DEMI};float s0=mod(s,${LONG.toFixed(1)});vec4 z=zo(s0);
    int i=int(floor(s0/${PAS}));vec4 t=texelFetch(uTr,ivec2(i%${N},0),0);vec2 P=t.xy+vec2(-t.w,t.z)*d+t.zw*fract(s0/${PAS})*${PAS};
    vec4 n1=texture2D(uNz,P*.09),n2=texture2D(uNz,P*.31+.3),n3=texture2D(uNz,P*.93+.6),n4=texture2D(uNz,P*2.7);
    float usure=1.-smoothstep(1.9,2.75,abs(d)+(n2.r-.5)*1.3),B=z.r,S=z.g,mou=clamp(B*1.05+S+uNei*.35,0.,1.);
    float h=(n1.r-.5)*.05*usure+(n2.g-.5)*.030*(.4+mou),trou=0.;
    float bo=${'mix(0.,0.,0.)'};vec4 l0=li(s0,0);float or=sin(s0*.045)*.7+sin(s0*.013+2.)*.6,q=(d-or)/.55;h-=(B*.038+S*.03)*exp(-q*q);
    float cr=0.,bd=0.;for(int r=0;r<${NR};r++){vec4 l=li(s0,r);float x=abs(d-l.x+(n4.g-.5)*.012),w=mix(.019,.034,mou),p=mix(.007,.062,mou*mou)*l.y*mix(1.,.8,S);float c=p*(1.-smoothstep(w*.75,w*1.45,x));cr=max(cr,c)+min(cr,c)*.35;float e=(x-w*1.9)/(w*1.15);bd=max(bd,p*.55*exp(-e*e)*(.4+1.2*n4.r));}
    h+=bd*(1.-smoothstep(0.,.02,cr))-cr;trou=clamp(cr/.035,0.,1.);
    float mo=1.-abs(n3.b*2.-1.);h+=mou*(pow(mo,2.5)*.034-.010)*(1.-.75*trou)*(.4+n2.a*1.1)*(1.-S*.5);h+=(n4.b-.5)*.010*(.35+mou)*(1.-.6*trou);
    if(z.b>.02)for(int c=0;c<3;c++){float fc=float(c),k=floor(s0/.42)+fc-1.;for(int e=0;e<2;e++){float a=h1(vec2(k,float(e)+3.)),g=h1(vec2(k,float(e)+7.)),y=h1(vec2(k,float(e)+11.));vec2 v=vec2(s0-(k+a)*.42,d-(g-.5)*3.6+0.);float an=(y-.5)*.7;v=vec2(v.x*cos(an)-v.y*sin(an),v.x*sin(an)+v.y*cos(an));float f=length(v/vec2(.145,.052*(1.-.25*smoothstep(0.,-.1,v.x))));h+=z.b*mix(.006,.036,mou)*(-1.+smoothstep(.75,1.05,f)+.45*exp(-pow((f-1.35)/.28,2.)))*step(f,2.4)*step(.2,y);}}
    h+=S*(sin((d*1.3+s0*4.+n2.r*7.)*2.2)*.008+(n3.g-.5)*.022);
    float W=mix(-.095,mix(-.055,.004,smoothstep(.35,.8,n1.b*.55+B*.55+(n2.b-.5)*.3)),smoothstep(.3,1.,uHum))*(1.-S)-S*.2;W=mix(W,-.2,smoothstep(1.7,2.5,abs(d)+(n2.r-.5)*.5));if(uHum<.9)W=mix(-.095,-.045,step(.8,B*1.6)*smoothstep(.55,.75,n1.b));if(uNei>.5)W=-.2;
    float du=texelFetch(uDu,ivec2(i%${N},0),0).r;h=mix(h,(n1.r-.5)*.012,du);trou*=1.-du;W=mix(W,uHum>.9?mix(-.02,.004,smoothstep(.42,.62,n1.b*.7+n2.b*.3)):-.2,du);h=mix((n2.g-.5)*.02,h,usure);gl_FragColor=vec4(clamp(.6+h/${AMPL},0.,1.),clamp(.6+W/${AMPL},0.,1.),trou*usure,clamp(n3.b*.6+n4.r*.4,0.,1.));}` });
  const S = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; S.add(q); const tm = M.rendu.toneMapping; M.rendu.toneMapping = THREE.NoToneMapping; M.rendu.setRenderTarget(rt); M.rendu.render(S, new THREE.Camera()); M.rendu.setRenderTarget(null); M.rendu.toneMapping = tm; m.dispose(); tl.dispose(); M.atlas = rt; U.uPi = { value: rt.texture };
}
export const glslAtlas = () => `uniform sampler2D uPi;vec2 at(vec2 q){float s=mod(q.x,${LONG.toFixed(1)}),R=floor(s/${LIG}.);return vec2((s-R*${LIG}.+2.)/${LARG}.,(R+.02+.96*clamp(q.y/${2 * DEMI}+.5,0.,1.))/${rangs()}.);}`;

export function rubanPiste(M, matiere) {      // géométrie fine près du coureur, plus légère au loin
  const grille = (ns, nd) => { const p = [], ix = [], g = new THREE.InstancedBufferGeometry(); for (let i = 0; i <= ns; i++) for (let j = 0; j <= nd; j++) p.push(i / ns * lt(), (j / nd * 2 - 1) * DEMI, 0); for (let i = 0; i < ns; i++) for (let j = 0; j < nd; j++) { const a = j + i * (nd + 1), b = a + nd + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('s0', new THREE.InstancedBufferAttribute(new Float32Array(TRONCONS), 1)); g.instanceCount = 0; return g; };
  const L = [ECO ? [70, 40] : [[110, 60], [140, 84], [270, 128]][M.q - 1], [40, 26]].map(([a, b]) => { const m = new THREE.Mesh(grille(a, b), matiere); m.frustumCulled = false; m.receiveShadow = true; M.scene.add(m); return m; });
  M.trierPiste = c => { const n = [0, 0]; for (let i = 0; i < TRONCONS; i++) { const s = (i + .5) * lt(), k = Math.floor(s / PAS) % N, dx = X[k] - c.x, dz = Z[k] - c.z; if (!M.vu(X[k], Z[k], c, 14)) continue; const p = dx * dx + dz * dz < [15, 19, 30][M.q - 1] ** 2 ? 0 : 1; L[p].geometry.attributes.s0.array[n[p]++] = i * lt(); } L.forEach((m, k) => { m.geometry.instanceCount = n[k]; m.geometry.attributes.s0.needsUpdate = true; m.visible = n[k] > 0; }); };
  M.piste = L; return L;
}
export const sommetPiste = () => `
  float fs=mod(position.x+s0,${LONG.toFixed(1)})/${PAS};int i0=int(floor(fs))%${N},i1=(i0+1)%${N};vec4 ta=mix(texelFetch(uTr,ivec2(i0,0),0),texelFetch(uTr,ivec2(i1,0),0),fract(fs)),tb=mix(texelFetch(uZo,ivec2(i0,0),0),texelFetch(uZo,ivec2(i1,0),0),fract(fs));
  vec2 T2=normalize(ta.zw);vec2 w2=ta.xy+vec2(-ta.w,ta.z)*position.y;vSD=vec2(position.x+s0,position.y);vT=T2;vZ=tb;
  vec2 g=(w2+128.)*2.;ivec2 gi=ivec2(floor(g));vec2 gf=fract(g);float a0=texelFetch(uHf,gi,0).r,a1=texelFetch(uHf,gi+ivec2(1,0),0).r,a2=texelFetch(uHf,gi+ivec2(0,1),0).r,a3=texelFetch(uHf,gi+ivec2(1,1),0).r;float hs=mix(mix(a0,a1,gf.x),mix(a2,a3,gf.x),gf.y);
  vec3 objectNormal=normalize(vec3(-(mix(a1-a0,a3-a2,gf.y))*2.,1.,-(mix(a2-a0,a3-a1,gf.x))*2.));float bd=1.-smoothstep(2.5,3.1,abs(position.y));
  float hp=(textureLod(uPi,at(vSD),1.5).r-.6)*${AMPL};vec3 pPiste=vec3(w2.x,hs+hp*bd-.10*smoothstep(2.75,3.2,abs(position.y))-.5*tb.w,w2.y);`;

export function touffes(M, tex, OMBRE, LUM) {   // touffes d'herbe photographiées, au-delà des rubalises
  const T = 46, nb = ECO ? 1200 : [3000, 7000, 20000][M.q - 1], pos = [], uv = [], nor = [], ind = [];
  for (let c = 0; c < 3; c++) { const a = c * 1.047, x = Math.cos(a), z = Math.sin(a); for (let j = 0; j <= 2; j++) for (const s of [-1, 1]) { const t = j / 2; pos.push(x * s * .5 - z * t * t * .16, t, z * s * .5 + x * t * t * .16); uv.push(s * .5 + .5, t); nor.push(-z * .35, .9, x * .35); } const k = c * 6; for (let j = 0; j < 2; j++) ind.push(k + j * 2, k + j * 2 + 1, k + j * 2 + 2, k + j * 2 + 1, k + j * 2 + 3, k + j * 2 + 2); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.setAttribute('al', new THREE.InstancedBufferAttribute(new Float32Array(nb * 4).map(() => Math.random()), 4)); g.instanceCount = nb;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: .7, side: THREE.DoubleSide, alphaToCoverage: true, alphaTest: .12, depthWrite: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, M.uSol); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
    attribute vec4 al;uniform sampler2D uHaut,uNz,uCarte2;uniform vec3 uCam;uniform float uT,uEauY;varying vec3 vW,vG;`)
    .replace('#include <beginnormal_vertex>', `vec2 q0=al.xy*${T}.,c0=uCam.xz,gp=c0+mod(q0-c0+${T / 2}.,${T}.)-${T / 2}.;float an=al.z*6.283,ca=cos(an),sa=sin(an);vec3 objectNormal=normalize(vec3(normal.x*ca-normal.z*sa,normal.y,normal.x*sa+normal.z*ca));`)
    .replace('#include <begin_vertex>', `vec4 hh=texture2D(uHaut,gp/${CARTE}.+.5);float bq=texture2D(uNz,gp*.02).r,bp=texture2D(uNz,gp*.09).g;float hors=smoothstep(2.5,3.6,hh.g+(al.w-.5)*1.2);float ta=(.13+al.w*al.w*.22+smoothstep(.5,.75,bq)*.22)*hors*(1.-smoothstep(${T * .34},${T * .49},distance(gp,c0)));ta*=step(.60-smoothstep(4.5,9.,hh.g)*.06,bp+al.z*.22+bq*.15)*(.65+.7*al.x);
    {vec4 c2=texture2D(uCarte2,gp/${CARTE}.+.5);ta*=1.-step(.35,max(c2.r,max(c2.g,c2.b*step(c2.a,.35))));ta*=1.+c2.a*.9;ta*=step(uEauY+.2,hh.r);}
    vec3 b0=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca)*vec3(ta*1.05,ta,ta*1.05);float w=(texture2D(uNz,gp*.03+uT*vec2(.05,.03)).b-.45)*.55*position.y*position.y*ta;vec3 transformed=vec3(gp.x+b0.x+w,hh.r-.02+b0.y,gp.y+b0.z+w*.5);vW=transformed;float sec=step(al.w,.35+bq*.5+texture2D(uCarte2,gp/${CARTE}.+.5).a);vG=vec3(sec,al.z,position.y);
    {float rg=sec>.5?2.:(al.y>.5?0.:1.),cl=floor(fract(al.z*7.7)*3.),ba=rg<.5?.11:rg<1.5?.25:.39;vMapUv=vec2((cl+.04+uv.x*.92)/3.,(rg+mix(ba,.97,uv.y))/4.);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;uniform vec3 uH,uH2;uniform float uNei;' + OMBRE).replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv);diffuseColor.a=tx.a;{vec3 c=tx.rgb;float l=dot(c,vec3(.3,.6,.1));c=mix(c,l*mix(vec3(1.12,1.12,.62),vec3(1.55,1.2,.68),vG.x),.55)*(.75+.95*vG.z)*(.85+.5*vG.y);c=mix(c,vec3(.72,.77,.84),uNei*smoothstep(.5,.95,vG.z)*.7);diffuseColor.rgb=c;}`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <lights_fragment_begin>', LUM).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*ombreLoin(vW)*(.05+.22*pow(max(dot(-geometryViewDir,directionalLights[0].direction),0.),2.))*vG.z;\n#endif'); };
  const h = new THREE.Mesh(g, m); h.receiveShadow = true; h.frustumCulled = false; h.renderOrder = 3; M.scene.add(h); return h;
}

export function debris(M, texF, texC, OMBRE, LUM) {   // cailloux, mottes et feuilles mortes en volume, posés autour de la caméra
  const T = 26, faire = (geo, nb, mat, genre) => { const g = new THREE.InstancedBufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(geo.index); g.setAttribute('al', new THREE.InstancedBufferAttribute(new Float32Array(nb * 4).map(() => Math.random()), 4)); g.setAttribute('am', new THREE.InstancedBufferAttribute(new Float32Array(nb * 2).map(() => Math.random()), 2)); g.instanceCount = nb;
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, M.uSol); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 al;attribute vec2 am;uniform sampler2D uCarte,uCarte2,uHaut,uNz,uA,uB;uniform float uEauY;uniform vec3 uCam;uniform float uAut,uHum;varying vec3 vW,vG;vec3 tourne(vec3 p,float a,float b){p=vec3(p.x,p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));return vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a));}`)
      .replace('#include <beginnormal_vertex>', `vec2 c0=uCam.xz,gp=c0+mod(al.xy*${T}.-c0+${T / 2}.,${T}.)-${T / 2}.;float ra=al.z*6.283,rb=(al.w-.5)*${genre === 'feuille' ? '1.1' : '2.5'};vec3 objectNormal=tourne(normal,ra,rb);`)
      .replace('#include <begin_vertex>', `vec2 gu=gp/${CARTE}.+.5;vec4 hh=texture2D(uHaut,gu),cc=texture2D(uCarte,gu);float bq=texture2D(uNz,gp*.045).r,us=smoothstep(.3,.6,cc.r);float ta=${genre === 'feuille' ? 'mix(.022,.040,am.x)*step(am.y,uAut*mix(.35+smoothstep(.4,.65,bq)*.9,.16,us))' : genre === 'motte' ? 'mix(.008,.036,am.x*am.x*am.x)*step(am.y,us*(.2+cc.b*1.3)*(1.-cc.g))' : 'mix(.006,.024,am.x*am.x*am.x)*step(am.y,us*(.55-cc.b*.35)*step(.42,bq))'};
      {vec4 c2=texture2D(uCarte2,gu);ta*=(1.-step(.4,c2.r))*(1.-step(.4,c2.b)*${genre === 'caillou' ? '.35' : '1.'})*step(uEauY+.1,hh.r);}
      ta*=1.-smoothstep(${T * .36},${T * .49},distance(gp,c0));vec3 transformed=tourne(position*vec3(1.,${genre === 'feuille' ? '1.' : '.72'},.8+al.w*.4),ra,rb)*ta+vec3(gp.x,hh.r+ta*${genre === 'feuille' ? '.35' : '.10'},gp.y);vW=transformed;vG=vec3(al.w,am);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vG;uniform float uNei,uHum;uniform sampler2D sB,sC;' + OMBRE).replace(genre === 'feuille' ? '#include <map_fragment>' : '#include <color_fragment>', genre === 'feuille' ? '#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(l)*mix(vec3(2.1,1.15,.45),vec3(1.9,1.65,.6),vG.x),diffuseColor.rgb,.25)*mix(vec3(1.),vec3(.85,.62,.5),vG.z)*mix(1.,.6,uHum);}' : `{vec2 q=vW.xz*2.3+vG.xy*9.+vW.y*3.;diffuseColor.rgb=texture2D(${genre === 'motte' ? 'sB' : 'sC'},q).rgb*${genre === 'motte' ? '(.75+.5*vG.x)*mix(vec3(1.9,1.75,1.5),vec3(.8,.72,.62),uHum)' : 'mix(vec3(.75),vec3(1.15,1.05,.95),vG.x)*mix(1.,.55,uHum)'};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.8,.86),uNei*.7*smoothstep(.2,.7,vNormal.y));}`).replace('#include <lights_fragment_begin>', LUM); }; mat.customProgramCacheKey = () => genre;
    const o = new THREE.Mesh(g, mat); o.receiveShadow = true; o.frustumCulled = false; M.scene.add(o); return o; };
  const caillou = (gr, f) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (bruit(p.getX(i) * f + gr, p.getY(i) * f + p.getZ(i) * f * 1.7) - .5) * .75; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); g.setIndex([...Array(p.count).keys()]); g.deleteAttribute('uv'); return g; };
  const fe = new THREE.PlaneGeometry(2, 2, 2, 2).rotateX(-Math.PI / 2); { const p = fe.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (p.getX(i) ** 2 * .35 - p.getZ(i) ** 2 * .15)); fe.computeVertexNormals(); }
  const K = ECO ? .12 : [.4, 1, 2][M.q - 1], h = M.meteo.humide; M.uSol.sC = { value: texC };
  return [faire(caillou(3, 1.6), Math.round(1500 * K), new THREE.MeshStandardMaterial({ roughness: mix(.9, .35, h) }), 'motte'), faire(caillou(9, 1.1), Math.round(700 * K), new THREE.MeshStandardMaterial({ roughness: mix(.85, .3, h) }), 'caillou'), faire(fe, Math.round(2600 * K), new THREE.MeshStandardMaterial({ map: texF, alphaTest: .45, side: THREE.DoubleSide, roughness: mix(.75, .35, h) }), 'feuille')];
}
