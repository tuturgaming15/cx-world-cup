// CIEL : cumulus en volume calculés une seule fois au chargement, puis simplement affichés.
import * as THREE from 'three';
import { hasard, mix } from './circuit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function bruit3D(n = 48) {   // R grandes masses, V bourgeons, B détails : répétable
  const d = new Uint8Array(n ** 3 * 4), H = new Map(), h = (x, y, z, f, s) => { const k = ((x % f + f) % f) + 61 * ((y % f + f) % f) + 3721 * ((z % f + f) % f) + s * 226981; let v = H.get(k); if (v === undefined) { v = hasard(k * .731, s + 3); H.set(k, v); } return v; }, l = t => t * t * (3 - 2 * t);
  const val = (x, y, z, f, s) => { const X = Math.floor(x * f), Y = Math.floor(y * f), Z = Math.floor(z * f), u = l(x * f - X), v = l(y * f - Y), w = l(z * f - Z), a = (i, j) => mix(h(X, Y + i, Z + j, f, s), h(X + 1, Y + i, Z + j, f, s), u); return mix(mix(a(0, 0), a(1, 0), v), mix(a(0, 1), a(1, 1), v), w); };
  const cel = (x, y, z, f, s) => { const X = Math.floor(x * f), Y = Math.floor(y * f), Z = Math.floor(z * f); let m = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = X + i, b = Y + j, c = Z + k, q = (a + h(a, b, c, f, s) - x * f) ** 2 + (b + h(a, b, c, f, s + 1) - y * f) ** 2 + (c + h(a, b, c, f, s + 2) - z * f) ** 2; if (q < m) m = q; } return 1 - Math.min(1, Math.sqrt(m)); };
  for (let z = 0, q = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, q += 4) { const a = x / n, b = y / n, c = z / n; d[q] = 255 * (.6 * val(a, b, c, 4, 0) + .4 * val(a, b, c, 8, 1)); d[q + 1] = 255 * (.65 * cel(a, b, c, 5, 5) + .35 * cel(a, b, c, 10, 9)); d[q + 2] = 255 * cel(a, b, c, 14, 15); d[q + 3] = 255; }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
let N3 = null;
const FRAG = `precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D n3;uniform vec3 sol,haut,bas,cs,ombre;uniform float couv,dens,voile,gris;
float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float D(vec3 p,bool fin){float y=(p.y-1.05)/1.15;if(y<0.||y>1.)return 0.;vec3 q=p*.082;float m=texture(n3,vec3(q.x,.31,q.z)).r*.55+texture(n3,vec3(q.x*2.7+.4,.7,q.z*2.7)).r*.45;
 float g=smoothstep(1.-couv,1.-couv+.17,m);float haut_=mix(.12,1.,g*g);float forme=g*smoothstep(0.,.10,y)*(1.-smoothstep(haut_*.45,haut_,y));if(forme<=.01)return 0.;
 vec3 b=texture(n3,p*.36+vec3(0.,.1,0.)).rgb,b2=texture(n3,p*.93+.3).rgb;float bo=b.g*.58+b2.g*.42;float d=forme*1.5-(1.-bo)*mix(.95,1.75,y);if(fin&&d>-.4){float e=texture(n3,p*2.3).g*.6+texture(n3,p*3.7).b*.4;d-=(1.-e)*.62*(1.-clamp(d*.6,0.,.35));}return clamp(d*4.2,0.,1.)*dens;}
vec3 air(vec3 v){float y=max(v.y,0.),s=max(dot(v,sol),0.);vec3 c=mix(bas,haut,1.-exp(-y*4.2));c=mix(c,c*vec3(.72,.82,1.),smoothstep(.35,1.,y));vec3 ch=cs/max(cs.r,.001)*min(1.,cs.r);c+=ch*(pow(s,3.)*.10+pow(s,14.)*.32+pow(s,90.)*1.1)*(1.-gris*.85);c=mix(c,mix(bas,ch,.45)*1.15,exp(-y*13.)*(.30+.5*pow(s,2.))*(1.-gris*.7));return c;}
void main(){float az=(u.x-.5)*6.2831853,el=u.y*u.y*1.5607;vec3 v=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));vec3 c=air(v);
 float T=1.;vec3 L=vec3(0.);float s=dot(v,sol);
 if(v.y>.012){float R=60.,t0=(1.05)/(v.y+.018),t1=min(2.2/(v.y+.018),52.);float n=72.;float dt=(t1-t0)/n;if(t0<50.){float t=t0+dt*ha(gl_FragCoord.xy);
  float ph=mix(.55+.45*s*s,1.6*pow(max(s,0.),7.)+.35,.55);
  for(float i=0.;i<n;i++){vec3 p=v*t;p.y=t*(v.y+.018);float d=D(p,true);if(d>.003){float o=0.,l=.07;vec3 q=p;for(int k=0;k<6;k++){q+=sol*l;o+=D(q,k<2)*l;l*=1.55;}
    float be=exp(-o*6.)*.75+exp(-o*1.1)*.25,po=1.-exp(-d*dt*22.);float y=clamp((p.y-1.05)/1.15,0.,1.);vec3 am=mix(ombre,haut*.9+bas*.55,y*.8+.1)*mix(1.,.35+1.35*texture(n3,vec3(p.x*.13,.5,p.z*.13)).r,gris)*(.72+.5*texture(n3,p*.9).g);vec3 e=cs*be*ph*(.55+.45*po)*.62+am;
    float a=1.-exp(-d*dt*9.);float loin=1.-exp(-t*.030);e=mix(e,air(normalize(vec3(v.x,max(v.y,.02),v.z))),loin);L+=T*a*e;T*=1.-a;if(T<.015)break;}t+=dt;}}}
 c=c*T+L;
 // cirrus légers très haut
 if(v.y>.03){vec2 p=v.xz/(v.y+.12);float w=texture(n3,vec3(p.x*.06+p.y*.02,.2,p.y*.18)).r*.6+texture(n3,vec3(p.x*.2,.6,p.y*.75)).r*.4;c+=(cs*.16+bas*.18)*smoothstep(.52,.86,w)*T*voile*smoothstep(.03,.2,v.y);}
 gl_FragColor=vec4(min(c,vec3(24.)),1.);}`;
export async function cuireCiel(rendu, C, soleil, avance) {
  N3 ||= bruit3D(); const [w, h] = globalThis.CIEL_T || [2560, 768], rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); rt.texture.wrapS = THREE.RepeatWrapping; rt.scissorTest = true;
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { n3: { value: N3 }, sol: { value: soleil }, haut: { value: V(...C.haut) }, bas: { value: V(...C.bas) }, cs: { value: new THREE.Color(C.cSol).multiplyScalar(C.iSol * C.nLum) }, ombre: { value: V(...C.ombre) }, couv: { value: C.nuage }, dens: { value: C.nDens }, voile: { value: C.voile }, gris: { value: C.gris } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG }), S = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), cam = new THREE.Camera(); q.frustumCulled = false; S.add(q);
  const nx = 8, ny = 2; for (let i = 0; i < nx * ny; i++) { rt.scissor.set(i % nx * w / nx, Math.floor(i / nx) * h / ny, w / nx, h / ny); rendu.setRenderTarget(rt); const a = rendu.autoClear; rendu.autoClear = false; rendu.render(S, cam); rendu.autoClear = a; rendu.setRenderTarget(null); if (i % 2) { avance?.((i + 1) / nx / ny); await new Promise(r => setTimeout(r, 0)); } }
  rt.scissorTest = false; m.dispose(); return rt;
}
// Lecture de la carte du ciel dans une direction v (repère monde)
export const LIRE_CIEL = `vec3 lireCiel(sampler2D t,vec3 v){float el=asin(clamp(v.y,0.,1.));vec2 q=vec2(atan(v.x,v.z)/6.2831853+.5,sqrt(el/1.5607));return texture2D(t,q).rgb;}`;
