// NUIT : carte d'éclairage du site (projecteurs, lampadaires, monuments illuminés), lue par toutes les matières. De jour, elle vaut 1 partout.
import { zoneTir } from './tir.js';
import * as THREE from 'three';
import { borne, mix, lisse, hasard, relief, lieu, LONG, LARGEUR, NUIT, FICHE, horsSol, ecart, DEPART, STAND, mod } from './circuit.js';
import { LEGER } from './outils.js';
const n = 256, D = new Uint16Array(n * n * 4), H = THREE.DataUtils.toHalfFloat, tex = new THREE.DataTexture(D, n, n, THREE.RGBAFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter;
/* même texture pour toutes les matières : la copie automatique des uniformes la laisse passer telle quelle */
export const CARTE_NUIT = Object.create(tex, { isTexture: { value: false } });
for (const k of ['standard', 'physical']) THREE.ShaderLib[k].uniforms.uNuit = { value: CARTE_NUIT };
/* R force, V teinte (0 blanc froid, 1 ambre, négatif bleu), B altitude de la lampe, A part de lumière douce ; A < 0 : plein jour */
THREE.ShaderChunk.lights_physical_pars_fragment += `
uniform sampler2D uNuit;float gJour=1.;vec3 gNuD=vec3(1.),gNuF=vec3(0.);`;
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('vec3 geometryPosition = - vViewPosition;', `vec3 geometryPosition = - vViewPosition;
#ifdef STANDARD
{vec3 wq=cameraPosition+(vec4(geometryPosition,0.)*viewMatrix).xyz;vec4 nq=texture2D(uNuit,wq.xz/256.+.5);if(nq.a>-.5){gJour=0.;float he=nq.r*exp(-max(wq.y-nq.b,0.)*.13);vec3 co=nq.g<0.?mix(vec3(1.,.97,.93),vec3(.22,.42,1.),min(1.,-nq.g)):mix(vec3(1.,.97,.93),vec3(1.,.62,.27),min(1.,nq.g));gNuD=co*he*(1.-.75*nq.a)+vec3(.012,.018,.030);gNuF=co*he*(.10+nq.a*.75);float lo=smoothstep(118.,150.,max(abs(wq.x),abs(wq.z)));gNuD=mix(gNuD,vec3(.030,.036,.055),lo);gNuF=mix(gNuF,vec3(.30,.185,.105)*(.45+.55*exp(-max(wq.y+40.,0.)*.02)),lo);}}
#endif`).replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#ifdef STANDARD\ndirectLight.color*=gNuD;\n#endif\n').replace('vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );', 'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );\n#ifdef STANDARD\nirradiance+=gNuF*2.2;\n#endif\n');

/* ciels de nuit : la lumière principale devient celle des projecteurs, la lune n'éclaire que le ciel */
const BASE = { nLum: .55, nDens: 1, gris: 0, rayons: 0, cSol: '#fff3e0', iSol: 6.2, iLune: .16, cLune: '#bcd2ff', iEnv: .85, expo: 1.18, nuit: 1 };
const NUITS = {
  sec: { ...BASE, voile: .25, haut: [.0030, .0062, .020], bas: [.030, .034, .052], nuage: .46, ombre: [.010, .012, .020], brume: '#0c1119', dens: .0024 },
  pluie: { ...BASE, voile: 0, gris: .5, haut: [.010, .012, .018], bas: [.040, .040, .046], nuage: .80, ombre: [.016, .017, .021], brume: '#141820', dens: .0062, iSol: 5.4 },
  neige: { ...BASE, voile: .2, haut: [.010, .015, .030], bas: [.055, .060, .078], nuage: .66, ombre: [.022, .025, .034], brume: '#1a212d', dens: .0046, iSol: 4.2 },
};
/* ciel d'une course : météo, puis ambiance propre au circuit, puis nuit */
export const cielPour = (C, meteo) => { const f = FICHE.ciel || {}, j = { ...C, ...f.tous, ...f[meteo] }; return NUIT ? { ...j, ...NUITS[meteo], ...FICHE.cielNuit } : j; };

/* ajoute une source : portée en mètres, teinte, part douce */
export const source = (M, x, z, y, force, portee, teinte = 0, doux = .25) => { (M.sources ||= []).push([x, z, y, force, portee, teinte, doux]); };
export function cuireNuit(M) {
  const E = n * n, F = new Float32Array(E), T = new Float32Array(E), Y = new Float32Array(E), A = new Float32Array(E);
  if (NUIT) for (const [x, z, y, f, p, t, d] of M.sources || []) { const R = Math.min(120, p * 3.2), i0 = Math.max(1, Math.floor(x - R + 128)), i1 = Math.min(n - 2, Math.ceil(x + R + 128)), j0 = Math.max(1, Math.floor(z - R + 128)), j1 = Math.min(n - 2, Math.ceil(z + R + 128)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = ((i + .5 - 128 - x) ** 2 + (j + .5 - 128 - z) ** 2) / (p * p), w = f / (1 + q) ** 2 * lisse(10.2, 5, q); if (w < .002) continue; const k = i + j * n; F[k] += w; T[k] += w * t; Y[k] += w * y; A[k] += w * d; } }
  for (let k = 0; k < E; k++) { const w = F[k]; if (!NUIT) { D[k * 4] = H(1); D[k * 4 + 3] = H(-1); D[k * 4 + 1] = D[k * 4 + 2] = 0; continue; } const f = w / (1 + w * .42); D[k * 4] = H(f); D[k * 4 + 1] = H(w ? T[k] / w : 0); D[k * 4 + 2] = H(w ? Y[k] / w : 0); D[k * 4 + 3] = H(w ? A[k] / w : .2); }
  tex.needsUpdate = true; halos(M);
}
/* halos : petites lueurs autour des lampes, plus larges sous la pluie */
function halos(M) {
  const L = M.halos || []; if (!NUIT || !L.length) return; const p = [], c = [], t = [], k = new THREE.Color(); for (const [x, y, z, r, col, f = 1] of L) { p.push(x, y, z); k.set(col).multiplyScalar(f); c.push(k.r, k.g, k.b); t.push(r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('co', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('ta', new THREE.Float32BufferAttribute(t, 1));
  const h = 1 + M.meteo.pluie * .9 + M.meteo.neige * .5, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uE: M.uEcran = { value: 900 } }, vertexShader: `attribute vec3 co;attribute float ta;uniform float uE;varying vec3 v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);float d=-q.z;gl_Position=projectionMatrix*q;gl_PointSize=min(uE*.45,ta*${h.toFixed(2)}*uE*projectionMatrix[1][1]/max(d,.5));v=co*smoothstep(.6,3.,d)*(1.-.75*smoothstep(80.,600.,d))/${h.toFixed(2)};gl_Position.z-=.0006*gl_Position.w;}`, fragmentShader: 'varying vec3 v;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float a=exp(-r*r*7.)*.75+exp(-r*r*70.)*1.6;a*=1.-r;gl_FragColor=vec4(v*a*.55,1.);}' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; M.scene.add(o); M.points = o; o.onBeforeRender = r => { const c = r.getCurrentViewport?.(new THREE.Vector4()); if (c) M.uEcran.value = c.w; };
}
/* mâts de projecteurs le long de la piste : pied lesté, tête à quatre panneaux de LED tournés vers la piste */
export function projecteurs(M, outils) {
  if (!NUIT) return; const { distPiste, gene, eauY, teinter, fondre, cyl, boite, barre, V } = outils, P = []; let der = -99;
  const libre = (x, z) => distPiste(x, z) > 3.1 && relief(x, z) > eauY() + .3 && !(M.occupes || []).some(([a, b, q]) => (a - x) ** 2 + (b - z) ** 2 < (q + .6) ** 2);
  for (let s = 4; s < LONG; s += 3) { if (s - der < 16) continue; for (const c of Math.sin(s * .13) > 0 ? [1, -1] : [-1, 1]) { if (zoneTir(s, c)) continue; let ok = 0; for (const d of [3.9, 5, 6.4, 8]) { const p = lieu(s, c * d); if (!libre(p.x, p.z) || gene(s, p.x, p.z, 3.2)) continue; if (c > 0 && ecart(s, STAND.a) > -2 && ecart(s, STAND.b) < 2 && d < 7) continue; const q = lieu(s + 2); P.push([p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z), relief(p.x, p.z)]); ok = 1; break; } if (ok) { der = s; break; } } }
  /* balises lumineuses au ras du sol, des deux côtés de la piste */
  { const B = []; for (let s = 0; s < LONG; s += 5) for (const c of [-1, 1]) { const p = lieu(s, c * (LARGEUR + .42)); if (zoneTir(s, c) || horsSol(s, 1) || gene(s, p.x, p.z, 2.6) || relief(p.x, p.z) < eauY() + .1) continue; B.push([p.x, relief(p.x, p.z), p.z]); const q = lieu(s, c * (LARGEUR - .5)); source(M, q.x, q.z, relief(q.x, q.z) + 1.4, .34, 2.4, .45, .5); (M.halos ||= []).push([p.x, relief(p.x, p.z) + .42, p.z, .75, '#ffdca0', .8]); } const m = new THREE.Matrix4(), I = (g, k) => { const o = new THREE.InstancedMesh(g, k, B.length); B.forEach(([x, y, z], i) => o.setMatrixAt(i, m.makeTranslation(x, y, z))); o.frustumCulled = false; M.scene.add(o); }; I(cyl(0, -.05, 0, .06, .05, .42, '#24282b', 8), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); I(cyl(0, .36, 0, .065, .065, .13, '#ffffff', 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd79a').multiplyScalar(3) })); }
  const l = [], e = [], h = 8.6, g = '#8b9196'; l.push(boite(0, 0, 0, 1.3, .34, 1.3, '#5d6264'), boite(0, .34, 0, .5, .5, .5, '#c9a21c'), cyl(0, .3, 0, .11, .07, h, g, 10), boite(0, h - .1, .08, 2.7, .1, .12, g)); for (const k of [-1, 1]) l.push(barre(V(k * .55, .3, k * .55), V(0, 2.4, 0), .03, g, 5));
  for (const x of [-1.05, -.35, .35, 1.05]) { const q = new THREE.BoxGeometry(.60, .46, .10).rotateX(.62).translate(x, h + .22, .22); l.push(teinter(q, '#23272a')); const f = new THREE.PlaneGeometry(.52, .38).rotateX(.62).translate(x, h + .185, .29); e.push(teinter(f, '#ffffff')); }
  const m4 = new THREE.Matrix4(), I = (G, m, om) => { const o = new THREE.InstancedMesh(G, m, P.length); P.forEach(([x, z, r, y], i) => o.setMatrixAt(i, m4.makeRotationY(r).setPosition(x, y - .05, z))); o.castShadow = om; o.frustumCulled = false; M.scene.add(o); };
  I(fondre(l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 }), true); I(fondre(e), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4e2', emissiveIntensity: 9 }), false);
  for (const [x, z, r, y] of P) { const u = Math.sin(r), v = Math.cos(r); source(M, x + u * 4.2, z + v * 4.2, y + 7.5, 1.75, 11, .06, .20); (M.halos ||= []).push([x + u * .35, y + h + .2, z + v * .35, 2.6, '#fff0dc', 1.1]); } M.mats = P;
}
