// SCÈNES : mise en place des décors, un circuit par fonction. RESERVES = zones gardées sans arbres ni véhicules [x, z, rayon].
import * as THREE from 'three';
import { mix, lisse, hasard, bruit, relief, lieu, LONG, NUIT, FICHE, PLANCHERS, sol, DEPART } from './circuit.js';
import { axeRempart, distRempart, HAUT_REMPART } from './circuits.js';
import { distPiste } from './monde.js';
import { Rue, STYLES } from './ville.js';
import { Ville, poser, lampadaires, bancs, marche } from './decors.js';
import { palmiers } from './flore.js';
import { source } from './nuit.js';
import * as L from './lieux.js';
import { Bati } from './lieux.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, ligne = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const RESERVES = {
  dunes: [[-44, 77, 9], [-74, -44, 7], [-62, 112, 13], [40, 122, 14], [-122, 60, 18], [-122, 20, 16], [-122, 100, 16]],
  citadelle: [[-26, 54, 13], [0, 54, 14], [26, 54, 13], [14, 8, 17], [34, 8, 17], [23, 20, 10], [-20, 128, 22], [60, 112, 14], [-48, 70, 7], [52, 68, 7], [-60, -118, 6], [23, -6, 14]],
  remparts: [[-6, -14, 11], ...ligne(13, i => [-116 + i * 19, -112, 12]), [-72, 82, 12]],
  doubs: [[0, 48, 14], [-30, 47, 12], [66, 42, 14], [80, 40, 8], [-70, 108, 14], [-30, 104, 13], [20, 104, 14], [60, 106, 14]],
  costa: [...ligne(14, i => [-100 + i * 14.6, 106, 9]), [-40, 70, 12], [44, 68, 11], [16, 68, 10], [80, 100, 10], [0, 110, 12]],
  brabant: [[57, -26, 11], [57, -12, 11], [57, 2, 11], ...ligne(12, i => [96, -84 + i * 16, 9]), [24, 116, 18], [-105, 52, 16], [-42, 72, 7]],
};
/* piste dégagée pour un bâtiment */
const libre = (x, z, r) => distPiste(x, z) > r + 3.2;
const maisonsVers = (B, l, o) => { for (const [x, z, r, p] of l) if (libre(x, z, 6.5)) L.maison(B, x, z, r, { ...o, ...p }); };
/* une ville entière au loin : toits, façades, lampadaires de nuit */
const bourg = (M, n, f, cs, et = 2, style = 'ancien') => { const v = new Ville(M, style); for (let i = 0; i < n; i++) { const q = f(i); if (q) v.bat(q[0], q[1], 9 + hasard(i, 13) * 7, 9 + hasard(i, 14) * 3, et + Math.floor(hasard(i, 15) * 2), q[2] ?? hasard(i, 16) * 3, cs[i % cs.length], style === 'moderne'); if (q && NUIT && i % 2) { const y = relief(q[0] + 9, q[1] + 8) + 6; (M.halos ||= []).push([q[0] + 9, y, q[1] + 8, 7, i % 5 ? '#ff9a45' : '#ffe0b0', 1.5]); } } v.finir(); };

/* ================= COXYDE ================= */
function dunes(M) {
  const B = new Bati(M);
  L.moulinPivot(B, -44, 77, .35);
  /* camp de vacances : mobile-homes en rangs, haies et allées */
  for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const x = -96 + i * 13.5, z = 113 + j * 15; L.chalet(B, x + 2, z, Math.PI, i + j * 4); } for (let i = 0; i < 9; i++) L.chalet(B, -118 - (i % 2) * 14, 88 - Math.floor(i / 2) * 14 - (i % 2) * 4, Math.PI / 2, i + 2);
  L.tenteVIP(B, 44, 112, Math.PI, 28, 10); L.tenteVIP(B, 82, 112, Math.PI, 20, 9);
  /* bunker du mur de l'Atlantique, à moitié avalé par le sable */
  B.en(-74, -44, .5, relief(-74, -44) - 1.1, b => { b.bx('platre', 0, -2, 0, 9, 4.6, 7, '#8f8b80'); b.bx('platre', 0, 2.6, .3, 10.2, .9, 8.4, '#a09b8e'); b.bx('platre', 0, 3.5, .5, 6, .4, 5, '#928d80'); b.bx('sature', 0, 1.35, 3.52, 4.2, .55, .05, '#0b0c0d'); for (let i = 0; i < 3; i++) b.bx('platre', 0, 1.0 - i * .16, 3.6 + i * .2, 5 + i * .3, .16, .4, '#7d796e'); });
  /* base aérienne : hangars en tôle cintrée, tour de contrôle, manche à air */
  B.en(-168, 150, .5, b => { for (const u of [-24, 0, 24]) { const g = new THREE.CylinderGeometry(11, 11, 30, 26, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, .72, 1); b.aj('metal', g.translate(u, 0, 0), '#6d7d6c'); b.bx('lisse', u, 0, 15.02, 15, 5.4, .2, '#4a564b'); for (let k = -3; k <= 3; k++) b.bx('lisse', u + k * 2.1, 0, 15.15, .12, 5.4, .1, '#3a443b'); } b.bx('platre', 48, 0, 4, 7, 13, 7, '#d9d5c8'); b.bx('platre', 48, 13, 4, 9.6, .4, 9.6, '#c2beb2'); b.bx('sature', 48, 13.4, 4, 8.4, 2.6, 8.4, '#1c2a30'); b.bx('platre', 48, 16, 4, 9.8, .5, 9.8, '#d9d5c8'); b.cy('metal', 48, 16.5, 4, .08, .04, 6, '#c8202e'); });
  /* front de mer : immeubles blancs derrière la dernière dune */
  { const u = new Rue(M); for (let i = 0; i < 17; i++) { const x = -260 + i * 33; if (hasard(i, 4) > .82) continue; u.bat(x, -196 + hasard(i, 6) * 7, 24 + hasard(i, 5) * 8, 13, 4 + Math.floor(hasard(i, 7) * 5), 0, STYLES.mer); } u.finir(); }
  bourg(M, 46, i => [-280 + hasard(i, 1) * 560, 165 + hasard(i, 2) * 90], ['#e6dfd0', '#efeae0', '#e4d8c4', '#e9e4d8', '#d9b49a'], 1);
  B.finir();
  L.helico(M, 10, 46, -10, 62);
  /* ganivelles le long des dunes */
  const G = []; for (const c of [-1, 1]) { let q = []; for (let s = 0; s < LONG; s += 3) { const p = lieu(s, c * 5.2); if (p.z < 60 && Math.sin(s * .045 + c) > .1 && distPiste(p.x, p.z) > 4.4) q.push([p.x, p.z]); else { if (q.length > 3) G.push(q); q = []; } } if (q.length > 3) G.push(q); } L.ganivelles(M, G);
  lampadaires(M, ligne(9, i => [-84 + i * 19, 102.6])); marche(M, [[-18, 82, 0], [-13.4, 82, 0], [-8.8, 82, 0], [-4.2, 82, 0], [6, 83, 0], [10.6, 83, 0]]);
  for (let i = 0; i < 6; i++) { const x = -70 + i * 26, z = 104.6; poser(M, [new THREE.CylinderGeometry(.035, .05, 7, 8).translate(x, relief(x, z) + 3.5, z)].map(g => { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(.85), 3)); return g; })); L.drapeau(M, x + .04, relief(x, z) + 6.4, z, [['#111', '#f2c200', '#c8102e'], ['#fff', '#2b6fb3', '#fff'], ['#f2c200', '#111', '#f2c200']][i % 3], 2); }
}

/* ================= NAMUR ================= */
function citadelle(M) {
  const B = new Bati(M);
  L.tribune(B, 0, 54, 0, { l: 58 });
  /* donjon : terre-plein bastionné, deux tours rondes, porte */
  { const y = 7.0, P = [[4, -8], [44, -8], [48, 8], [42, 24], [23, 29], [4, 24], [-1, 8], [4, -8]]; L.rempart(B, P, { y, ext: 1, creneaux: 1, lum: 2, fond: 1.4, min: 5, force: 1.15 });
    const s = new THREE.Shape(P.slice(0, 7).map(([a, b]) => new THREE.Vector2(a, -b))); B.R = { x: 0, y: 0, z: 0, r: 0 }; B.aj('platre', new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y - .35, 0), M.meteo.neige ? '#cfd6de' : '#5a6440'); for (const [a, b] of [[4, 24], [42, 24], [48, 8], [-1, 8]]) L.guerite(B, a, y + .1, b);
    L.tourRonde(B, 12, 3, 4.4, 12, { y, toit: 1 }); L.tourRonde(B, 35, 1, 5.0, 15, { y, drapeau: ['#111', '#f2c200', '#c8102e'] }); B.en(23.5, 2, 0, y - .4, b => { b.bx('moellon', 0, 0, 0, 17, 7.5, 5.5, '#cfc5b0'); b.toit('ardoise', 17, 5.5, 7.5, 4, { mur: 'moellon', cm: '#cfc5b0' }); for (let i = 0; i < 4; i++) for (const e of [1.2, 4.4]) b.fen(0, -6 + i * 4, e, 2.75, 1.0, 1.7, { cadre: '#a89f8c' }); for (const u of [-7, 0, 7]) b.spot(u, .5, 7, 8, .5, 1.1); }); for (const [u, v] of [[12, 10], [35, 9], [6, -2], [42, -3]]) B.en(u, v, 0, y, b => b.spot(0, .1, 0, 8, .5, 1.2));
    if (NUIT) for (const [x, z] of [[-6, 6], [23, 34], [50, 12], [24, -14]]) source(M, x, z, relief(x, z) + 6, .5, 8, .5, .6); }
  /* remparts du bas, au-dessus de la vallée */
  { const P = [[-128, -98], [-104, -106], [-92, -118], [-64, -119], [-54, -112], [-20, -112], [-10, -120], [20, -120], [30, -112], [66, -113], [80, -122], [104, -118], [120, -100], [128, -76]]; L.rempart(B, P, { y: (x, z) => relief(x, z) + .25, ext: -1, creneaux: 1, lum: 4, min: 3, fond: 3 }); for (const [x, z] of [[-92, -118], [-10, -120], [20, -120], [104, -118]]) L.guerite(B, x, relief(x, z) + .4, z); }
  /* mur de soutènement et route au bord de l'esplanade */
  L.rempart(B, [[-78, 101], [-40, 103.5], [0, 104.5], [44, 103.5], [84, 99]], { y: (x, z) => relief(x, z) + .3, ext: 1, min: 1.4, fond: 1.5, parapet: .8 });
  /* château-hôtel : corps de logis de pierre et brique, tourelles d'ardoise */
  B.en(-20, 132, Math.PI, b => { const p = '#cbbfa6'; b.bx('brique', 0, 0, 0, 34, 11, 13, '#9a5a48'); b.bx('platre', 0, 0, 0, 34.3, 1.4, 13.3, p); b.toit('ardoise', 34, 13, 11, 8.5, { mur: 'brique', cm: '#9a5a48' }); for (const y of [5.2, 10.6]) b.bx('platre', 0, y, 0, 34.4, .35, 13.4, p); for (const a of [0, Math.PI]) for (let i = 0; i < 9; i++) for (const e of [1.7, 6.3]) { const u = -14.8 + i * 3.7; if (i === 4 && !e) continue; b.fen(a, u, e, 6.5, 1.3, 2.5, { cadre: p, linteau: p }); } for (let i = 0; i < 4; i++) { const u = -10.5 + i * 7; b.bx('platre', u, 11, 5.6, 2.4, 3.2, 1.6, p); b.fen(0, u, 11.7, 6.42, 1.3, 1.8, { cadre: p }); b.cy('ardoise', u, 14.2, 5.4, 1.9, .05, 2.6, '#fff', 4); } for (const [u, v, R, H] of [[-17, 6.5, 2.8, 17], [17, 6.5, 2.8, 17], [0, 7, 3.4, 20], [-17, -6.5, 2.4, 15]]) { b.cy('platre', u, 0, v, R, R, H, p, 22); b.cy('platre', u, H, v, R + .3, R + .3, .5, '#a99d86', 22); b.cy('ardoise', u, H + .5, v, R + .5, .04, R * 2.5, '#fff', 22); for (let k = 0; k < 4; k++) b.fen(0, u, 2.2 + k * 3.9, v + R - .06, .8, 1.7, { cadre: '#a99d86' }); b.halo(u, .5, v + R + 2, 3, '#ffc070', .5); } for (const u of [-12, 12]) b.chem(u, 17, 0, 5, '#9a5a48'); for (let i = 0; i < 5; i++) b.spot(-16 + i * 8, .1, 11, 9, .55, 1.1); });
  L.tenteVIP(B, 52, 68, Math.PI, 20, 9);
  B.finir();
  /* la ville au confluent : quais, toits, clochers, ponts illuminés */
  const toits = ['#d8c8ae', '#c98f74', '#b9694c', '#e2d3b8', '#c7a27e', '#a86a52']; bourg(M, 210, i => { const x = -300 + hasard(i, 1) * 600, z = i % 3 ? -192 - hasard(i, 2) * 96 : -346 - hasard(i, 2) * 70; return relief(x, z) > -45 && relief(x, z) < -30 && Math.abs(x - 30) + Math.abs(z + 236) > 34 ? [x, z, Math.round(hasard(i, 3) * 4) * 1.57 + .2] : null; }, toits, 3);
  const b2 = new Bati(M); /* ponts de pierre sur la Meuse */ for (const x of [-40, 110]) b2.en(x, -315, 0, -44, b => { b.bx('platre', 0, 1.2, 0, 9, 1.6, 58, '#c9bda4'); for (const d of [-4.4, 4.4]) b.bx('platre', d, 2.8, 0, .4, 1, 58, '#d6cbb4'); for (let i = -2; i <= 2; i++) b.bx('moellon', 0, -6, i * 11, 9, 7.4, 3, '#c9bda4'); if (NUIT) for (let i = -3; i <= 3; i++) for (const d of [-5, 5]) b.lum(d, .4, i * 8, .3, .5, 3, '#ffb060', .8); }); L.eglise(b2, 30, -236, .3, { e: 1.15, c: '#cfc0a6' }); L.eglise(b2, -96, -262, 1.4, { e: .8, nef: 1, fleche: 'dome', c: '#b88a70', mur: 'brique' }); L.eglise(b2, 148, -272, -.4, { e: .85, nef: 1 }); b2.finir();
  if (NUIT) for (let i = 0; i < 240; i++) { const x = -420 + hasard(i, 31) * 840, z = -370 - hasard(i, 32) * 230, y = relief(x, z) + 4; (M.halos ||= []).push([x, y, z, 5 + hasard(i, 33) * 4, i % 6 ? '#ff9c48' : '#e8f0ff', 1.3]); }
  { const l = []; for (let k = 0; k < 2; k++) { const x = -40 + k * 150, n = 7; for (let i = 0; i < n; i++) { const z = -293 - i * 7; l.push([x, z]); if (NUIT) for (const d of [-4, 4]) (M.halos ||= []).push([x + d, -37, z, 5, '#ffb060', 1.8]); } } }
  /* téléphérique : pylône, câbles, cabines éclairées qui montent et descendent */
  { const A = V(-60, relief(-60, -118) + 6, -118), Z = V(-96, -34, -300), P = new Bati(M); P.en(-60, -122, .2, relief(-60, -118) - 1, b => { b.bx('platre', 0, -8, 0, 13, 12, 9, '#b9b4a8'); b.bx('metal', 0, 4, 0, 13.4, 4.4, 9.4, '#3c4448'); b.fen(Math.PI, 0, .6, 4.5, 10, 2.8, { cadre: '#2b3033', vitrine: 1 }); b.fen(0, 0, .8, 4.5, 8, 2.4, { cadre: '#2b3033', vitrine: 1 }); b.bx('platre', 0, 8.4, 0, 14.4, .4, 10.4, '#d8d4ca'); }); P.R = { x: 0, y: 0, z: 0, r: 0 }; const cour = (d, t) => { const p = A.clone().lerp(Z, t); p.x += d; p.y -= Math.sin(Math.PI * t) * 7; return p; }; for (const d of [-2.4, 2.4]) for (let i = 0; i < 14; i++) P.ba('metal', cour(d, i / 14), cour(d, (i + 1) / 14), .045, '#4a4f52', 5); P.finir();
    for (const [d, o] of [[-2.4, 0], [2.4, .5]]) { const C = new Bati(M), G = new THREE.Group(), s0 = M.scene; M.scene = G; C.R = { x: 0, y: -4.2, z: 0, r: 0 }; C.bx('sature', 0, 0, 0, 2.6, .9, 3.6, '#c4203f'); C.bx('lum', 0, .95, 0, 2.5, 1.25, 3.5, NUIT ? '#ffd9a0' : '#2b3a42'); C.bx('sature', 0, 2.2, 0, 2.7, .3, 3.7, '#f1f1ee'); for (const u of [-1.28, 1.28]) for (const v of [-1.75, 0, 1.75]) C.bx('sature', u, .9, v, .1, 1.35, .1, '#f1f1ee'); C.ba('metal', V(0, 2.4, 0), V(0, 4.2, 0), .07, '#33383b', 6); C.finir(); M.scene = s0; s0.add(G); (M.animes ||= []).push(t => { const q = .5 - .5 * Math.cos(t * .05 + o * TAU); G.position.copy(cour(d, .02 + q * .96)); }); } }
  /* esplanade : candélabres, bancs, chalets, canons */
  lampadaires(M, [...ligne(8, i => [-66 + i * 19, 98]), ...ligne(8, i => [-60 + i * 18, 83.6]), [-52, 46], [-40, 40], [48, 46], [58, 58], [-70, 60], [72, 60], [-58, 36], [30, 38], [-12, 36]]); bancs(M, ligne(6, i => [-44 + i * 18, 98.6, 0])); marche(M, [[-40, 68, .3], [-35.6, 66.8, .3], [-31.2, 65.6, .3], [-56, 60, 1.2], [-55, 55.5, 1.2], [34, 72, 0], [68, 76, -.8], [66, 48, -1.2]]);
  canons(M, [[-70, -112, Math.PI], [0, -113, Math.PI], [48, -108, Math.PI], [92, -112, Math.PI]]);
}
function canons(M, l) { const B = new Bati(M); for (const [x, z, r] of l) if (distPiste(x, z) > 3.4) B.en(x, z, r, b => { const g = new THREE.LatheGeometry([[.02, -1.3], [.12, -1.28], [.24, -1.1], [.26, -.6], [.21, 0], [.17, 1.2], [.21, 1.3], [.19, 1.36], [.09, 1.36]].map(q => new THREE.Vector2(...q)), 18).rotateX(Math.PI / 2 - .10).translate(0, .92, .2); b.aj('metal', g, '#2f3336'); for (const k of [-.42, .42]) { b.bx('bois', k, .35, -.2, .14, .5, 1.9, '#6a4a34'); for (const v of [-.75, .55]) { const w = new THREE.CylinderGeometry(.33, .33, .12, 18).rotateZ(Math.PI / 2).translate(k * 1.35, .3, v); b.aj('bois', w, '#5a3f2c'); } } }); B.finir(); }

/* ================= HULST ================= */
function remparts(M) {
  const B = new Bati(M), yR = 15;
  L.moulin(B, -6, -14, .5, { c: '#a3937c' });
  /* basilique et ville close */
  L.eglise(B, 20, -176, .25, { e: 1.25, c: '#c9bda4', fleche: 'couronne', tour: 21 });
  { let x = -122, i = 0; while (x < 122) { const w = 6 + hasard(i, 3) * 2.6; if (Math.abs(x + w / 2 + 40) > 5 && Math.abs(x + w / 2 - 70) > 5) L.pignon(B, x + w / 2, -117, 0, w); x += w; i++; } }
  L.eglise(B, -122, -168, 0, { e: .6, nef: 1, mur: 'brique', c: '#8f5a48' });
  /* porte de la ville, à cheval sur le rempart */
  for (const [x, z] of [[132, -28], [-134, -28]]) B.en(x, z, Math.PI / 2, 0, b => { const c = '#b98a6c'; for (const k of [-1, 1]) { b.bx('brique', 0, 0, k * 4.6, 9, 11, 4.2, c); b.cy('brique', 5, 0, k * 6.2, 2.6, 2.4, 12.5, c, 20); b.cy('ardoise', 5, 12.5, k * 6.2, 3.0, .05, 6, '#fff', 20); b.cy('platre', 5, 12.1, k * 6.2, 2.75, 2.75, .4, '#d9d0bd', 20); } b.bx('brique', 0, 5.4, 0, 9, 5.6, 5.2, c); const R0 = b.R; b.toit('ardoise', 9, 13.4, 11, 6.5, { mur: 'brique', cm: c }); b.R = R0; for (const y of [3.8, 7.8, 10.7]) b.bx('platre', 0, y, 0, 9.3, .3, 13.7, '#d9d0bd'); for (const k of [-4, 0, 4]) b.fen(Math.PI / 2, k, 7.9 + (k ? 0 : .2), 4.5, 1.0, 1.7, { cadre: '#d9d0bd' }); });
  /* rangées derrière, maisons des prairies */
  bourg(M, 70, i => { const x = -210 + hasard(i, 1) * 420, z = -140 - hasard(i, 2) * 110; return Math.abs(x - 20) < 36 && z > -212 || Math.abs(x + 122) < 20 && z > -186 ? null : [x, z, Math.round(hasard(i, 3) * 2) * 1.57]; }, ['#a5694e', '#8a4a38', '#d9d0bc', '#c98a68', '#b5795a', '#e2dac8'], 1);
  maisonsVers(B, [...ligne(9, i => [-112 + i * 27, 122 + (i % 2) * 5, Math.PI]), [122, 74, -1.57], [124, 50, -1.57], [-126, 78, 1.57], [-127, 52, 1.57]]);
  L.tenteVIP(B, -34, 82, Math.PI, 24, 9); L.tenteVIP(B, 62, 78, Math.PI, 20, 8);
  /* passerelles arquées : arcs et garde-corps peints */
  for (const q of PLANCHERS) if (q.genre === 'amours') { const n = 16, Lg = (q.b - q.a + LONG) % LONG; B.R = { x: 0, y: 0, z: 0, r: 0 }; for (const d of [-2.5, 2.5]) { let p, h; for (let i = 0; i <= n; i++) { const s = q.a + Lg * i / n, w = lieu(s, d), t = i / n, f = V(w.x, q.y + q.fleche * Math.sin(Math.PI * t) - .2, w.z), g = V(w.x, q.y - 1.5 + (q.fleche + .75) * Math.sin(Math.PI * t), w.z); if (p) { B.ba('lisse', p, f, .13, '#e9e6dc', 8); B.ba('lisse', h, g, .13, '#e9e6dc', 8); } if (i % 2 === 0) B.ba('lisse', f, g, .06, '#e9e6dc', 6); p = f; h = g; } } }
  /* berges : roseaux et pieux, barques */
  { const l = []; for (let i = 0; i < 520; i++) { const c = i % 2, [x, z] = axeRempart(-126 + hasard(i, 1) * 252, c ? 31.3 + hasard(i, 2) * 1.2 : 45.6 + hasard(i, 2) * 1.4); if (distPiste(x, z) < 4 || bruit(x * .06, z * .06) < .48) continue; for (let k = 0; k < 7; k++) l.push([x + (hasard(i, k + 5) - .5) * .8, z + (hasard(k, i + 5) - .5) * .8, .9 + hasard(i, k + 20) * .9]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.014, 0, 0, .014, 0, 0, .012, .6, .02, -.012, .6, .02, 0, 1, .10], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, .5, 1, 0, .5, 1, 0, .5, 1, 0, .5, 1, 0, .5, 1], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4]); const I = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), l.length), m = new THREE.Matrix4(), e = new THREE.Euler(), c = new THREE.Color(); l.forEach(([x, z, h], i) => { m.makeRotationFromEuler(e.set((hasard(i, 1) - .5) * .3, hasard(i, 2) * 6.28, (hasard(i, 3) - .5) * .3)).scale(V(1.6, h, 1.6)).setPosition(x, Math.max(-1.0, relief(x, z) - .1), z); I.setMatrixAt(i, m); I.setColorAt(i, c.set('#a08a56').multiplyScalar(.6 + hasard(i, 4) * .7)); }); I.frustumCulled = false; I.receiveShadow = true; M.scene.add(I); }
  B.finir();
  L.tetards(M, [...ligne(12, i => axeRempart(-54 + i * 9, -3.6)).filter(([x, z]) => Math.hypot(x + 6, z + 14) > 12), ...ligne(16, i => [-112 + i * 14.5, -106])]);
  canons(M, [[-22, 6.4, 0], [30, 6.4, 0], [54, -6, .75], [-52, -4, -.75]].map(([x, z, r]) => [x, z, r]));
  lampadaires(M, [...ligne(11, i => [-110 + i * 22, -108.6]), ...ligne(7, i => axeRempart(-108 + i * 36, -5.4))]); bancs(M, ligne(5, i => [...axeRempart(-64 + i * 32, -4.6), 0])); marche(M, [[-60, 82, .4], [-55.8, 80.4, .4], [44, 80, 0], [0, 86, Math.PI], [4.6, 86, Math.PI], [9.2, 86, Math.PI]]);
  L.drapeau(M, 8, HAUT_REMPART + 9, -16, ['#ae1c28', '#fff', '#21468b'], 2.6, false); poser(M, [colo(new THREE.CylinderGeometry(.04, .08, 9.6, 8).translate(8, HAUT_REMPART + 5, -16), '#eceae2')]);
}
const colo = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

/* ================= BESANÇON ================= */
function doubs(M) {
  const B = new Bati(M), cx = 150, cz = -270, sommet = 96;
  /* éperon rocheux et citadelle de Vauban */
  L.massif(M, cx, cz, 420, 260, (x, z) => { const q = Math.hypot(x * .62, z * 1.25), f = (bruit(x * .03 + 5, z * .03) - .5) * 14 + (bruit(x * .09, z * .09) - .5) * 5; return Math.min(relief(x + cx, z + cz) - 6, 86) + (13 + f * .4) * lisse(96, 78, q + f) - 24 * lisse(100, 118, q); }, { roche: '#aba292', herbe: '#434a2e', seuil: .78, nx: 190, nz: 120, t: 26 });
  { const c = '#e2d6bc', c2 = '#bcb097', w = (l, y, o = {}) => L.rempart(B, l.map(([a, b]) => [cx + a, cz + b]), { y, ext: 1, c, c2, creneaux: 0, fond: 5, min: 9, parapet: 1.6, lum: 0, ...o }); const y = sommet + 7; w([[-118, 18], [-92, 40], [-60, 36], [-44, 46], [-12, 38], [10, 50], [44, 38], [70, 44], [104, 22], [122, 2]].reverse(), y); w([[122, 2], [104, -26], [40, -38], [-40, -38], [-104, -24], [-118, 18]].reverse(), y); w([[-150, 24], [-126, 48], [-92, 44]].reverse(), y - 13); w([[-64, 30], [-58, -30]], y + 5); w([[38, 34], [42, -34]], y + 6);
    for (const [a, b] of [[-92, 40], [-44, 46], [10, 50], [70, 44], [122, 2], [-118, 18]]) L.guerite(B, cx + a, y + .6, cz + b, { c });
    for (const [a, b, l, h] of [[-20, 14, 46, 10], [-14, -14, 40, 9], [74, 8, 34, 8], [-86, 6, 26, 8], [10, 2, 12, 15]]) B.en(cx + a, cz + b, .05, y - 3, b => { b.bx('platre', 0, 0, 0, l, h, 11, '#d9ccb0'); b.toit('tuile', l, 11, h, 5.5, { mur: 'platre', cm: '#d9ccb0' }); for (let i = 0, n = Math.round(l / 4); i < n; i++) for (let e = 0; e < Math.floor(h / 4); e++) b.fen(0, -l / 2 + (i + .5) * l / n, 1.2 + e * 3.8, 5.5, 1.3, 1.9, { cadre: '#bcb097' }); });
    if (NUIT) for (let i = 0; i < 16; i++) (M.halos ||= []).push([cx - 120 + i * 15.6, y - 8, cz + 56 - Math.abs(i - 8) * 3, 12, '#ffc078', 1.6]); }
  /* complexe sportif : gymnase, tribune du stade, pylônes, buts */
  B.en(-30, 47, 0, b => { b.bx('platre', 0, 0, 0, 24, 6.8, 13, '#dcd6c8'); b.bx('bois', 0, 3.2, 6.56, 24.1, 3.6, .14, '#b08a5c'); b.bx('metal', 0, 6.8, 0, 25, .5, 14, '#51595d'); b.fen(0, -4, .4, 6.55, 13, 2.5, { cadre: '#3a4246', vitrine: 1 }); b.porte(0, 7, 0, 6.6, 1.9, 2.4, '#7a2a2a'); for (let i = 0; i < 6; i++) b.fen(Math.PI, -10 + i * 4, 4.2, 6.5, 2.8, 1.4, { cadre: '#3a4246' }); for (let i = 0; i < 6; i++) b.bx('metal', -10 + i * 4, 7.3, 0, 1.6, .5, 8, '#7e898e'); });
  B.en(2, 47, 0, b => { for (let i = 0; i < 6; i++) { b.bx('platre', 0, 0, 3 - i * .8, 26, 1.0 + i * .42, .82, '#b5b0a6'); b.bx('sature', 0, 1.0 + i * .42, 3 - i * .8, 25, .10, .36, ['#c4203f', '#f1f1ee'][i % 2]); } b.bx('platre', 0, 0, -2.4, 26, 6.6, .4, '#cfcabe'); b.bx('metal', 0, 6.5, .8, 27, .22, 7.4, '#5b666b'); for (let i = 0; i <= 5; i++) { b.ba('metal', V(-12.5 + i * 5, 0, -2.2), V(-12.5 + i * 5, 6.5, -2.2), .10, '#7f8a8f', 8); b.ba('metal', V(-12.5 + i * 5, 3.5, -2.2), V(-12.5 + i * 5, 6.4, 3.4), .07, '#7f8a8f', 8); } for (let i = 0; i < 6; i++) for (let k = 0; k < 24; k++) if (hasard(i, k + 7) > .4) (M.gradins ||= []).push([...b.monde(-12 + k, 1.05 + i * .42, 3 - i * .8 + .15), 0]); });
  /* maisons comtoises : murs crème, volets, grands toits de tuile */
  maisonsVers(B, ligne(9, i => [-98 + i * 25, 104 + (i % 3) * 5, Math.PI + (hasard(i, 3) - .5) * .3, { mur: 'platre', c: ['#e2d6bc', '#d9c8a6', '#e8dfca', '#cdbb98'][i % 4], toit: 'tuile', w: 12, d: 11, ht: 5.6, volets: ['#6f8a76', '#8a5a42', '#5f7488', '#9a8a6a'][i % 4], h: 5.8 }]));
  L.eglise(B, -118, 128, 1.2, { e: .8, nef: 1, fleche: 'dome', c: '#d9ccb0', toit: 'tuile', tour: 17 });
  bourg(M, 60, i => { const a = -1.2 + hasard(i, 1) * 2.4, r = 150 + hasard(i, 2) * 120; return [Math.sin(a) * r, Math.cos(a) * r]; }, ['#e2d6bc', '#d9c8a6', '#e8dfca', '#cdbb98'], 1);
  L.tenteVIP(B, 66, 41, Math.PI, 22, 9); B.finir();
  /* pré de foot */ { const l = [], w = '#eef0f0', y = z => relief(0, z); for (const x of [-104, 104]) if (distPiste(x, 88) > 4) { const h = relief(x, 88); for (const z of [84.4, 91.6]) l.push(colo(new THREE.CylinderGeometry(.06, .06, 2.44, 8).translate(x, h + 1.22, z), w)); l.push(colo(new THREE.CylinderGeometry(.06, .06, 7.3, 8).rotateX(Math.PI / 2).translate(x, h + 2.44, 88), w)); } for (const [x, z] of [[-88, 78], [88, 82], [-44, 90], [44, 90]]) { if (distPiste(x, z) < 4) continue; const h = relief(x, z); l.push(colo(new THREE.CylinderGeometry(.09, .2, 16, 10).translate(x, h + 8, z), '#aab0b3')); for (const d of [-.7, 0, .7]) l.push(colo(new THREE.BoxGeometry(.6, .5, .2).translate(x + d, h + 15.8, z), '#33393c')); } if (l.length) poser(M, l, { roughness: .5 }); }
  lampadaires(M, ligne(8, i => [-80 + i * 23, 94])); bancs(M, ligne(5, i => [-60 + i * 30, 93, 0])); marche(M, [[30, 52, 0], [34.6, 52, 0], [39.2, 52, 0], [-60, 48, .2], [-55.6, 47, .2]]);
  murets(M, [[[-110, 97], [-62, 98], [-6, 97.4]], [[8, 97.4], [60, 98], [112, 96]]]);
}
/* muret de pierres sèches */
function murets(M, l) { const B = new Bati(M); for (const P of l) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], D = Math.hypot(c - a, d - b), n = Math.round(D / 1.6), r = Math.atan2(-(d - b), c - a); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = mix(a, c, t), z = mix(b, d, t); if (distPiste(x, z) < 3.6) continue; const y = relief(x, z), h = .85 + hasard(k, i) * .12; B.R = { x, y, z, r }; B.bx('moellon', 0, -.3, 0, D / n + .02, h + .3, .5, '#cdc2ab'); for (let q = 0; q < 4; q++) B.bx('platre', (q - 1.5) * D / n / 4, h, 0, D / n / 4 - .03, .14 + hasard(q, k) * .08, .54, new THREE.Color('#a59c88').multiplyScalar(.8 + hasard(k, q) * .4), (hasard(q, k + 3) - .5) * .2); } } B.finir(); }

/* ================= BENIDORM ================= */
function costa(M) {
  /* skyline : tours fines serrées le long de la mer */
  const T = []; for (let i = 0; i < 64; i++) { const x = -330 + (i % 22) * 31 + hasard(i, 1) * 16, z = 148 + Math.floor(i / 22) * 46 + hasard(i, 2) * 18; if (Math.abs(x + 8) < 20 && z < 176) continue; T.push([x, z, 17 + hasard(i, 3) * 12, 13 + hasard(i, 4) * 6, 34 + hasard(i, 5) ** 1.6 * 92, (hasard(i, 6) - .5) * .5, [0, 0, 2, 1][Math.floor(hasard(i, 7) * 4)], ['#ffffff', '#f3ead8', '#e6eef0', '#f6e2cc', '#ffffff'][i % 5]]); } for (let i = 0; i < 12; i++) T.push([150 + (i % 3) * 44 + hasard(i, 11) * 14, -90 + Math.floor(i / 3) * 52 + hasard(i, 12) * 16, 18, 15, 26 + hasard(i, 13) * 46, hasard(i, 14), [0, 2][i % 2], '#fff']); for (let i = 0; i < 9; i++) T.push([-168 - (i % 3) * 40, -20 + Math.floor(i / 3) * 52 + hasard(i, 15) * 14, 18, 14, 24 + hasard(i, 16) * 40, 1.57, [2, 0][i % 2], '#fff']);
  L.tours(M, T.filter(([x, z]) => distPiste(x, z) > 20 && Math.hypot(x, z) > 140));
  const B = new Bati(M);
  /* la double tour dorée réunie par un cône, et le gratte-ciel à gradins */
  B.en(-118, 250, .25, -8, b => { const H = 176, or = '#d9a441'; for (const k of [-1, 1]) { b.bx('dore', k * 19, 0, 0, 15, H, 13, or); b.bx('lisse', k * 19, H, 0, 15.6, 2, 13.6, '#d8d2c4'); for (let i = 1; i < 44; i++) b.bx('lisse', k * 19, i * 4, 0, 15.3, .35, 13.3, '#b98a3a'); } for (let i = 0; i < 9; i++) b.bx('dore', 0, 128 + i * 5.2, 0, 23.2 - 0 * i, 5.0, 11 * (.45 + i * .06), or); for (let i = 0; i < 7; i++) b.bx('dore', 0, 100 + i * 4, 0, 4 + i * 3, 4, 5 + i * .5, or); b.halo(-19, H + 4, 0, 7, '#ff3020', 1.2); b.halo(19, H + 4, 0, 7, '#ff3020', 1.2); });
  B.en(120, 262, -.2, -8, b => { for (const [w, h, d, z] of [[30, 150, 15, 0], [22, 172, 15, -1], [12, 188, 13, -2]]) { b.bx('dore', 0, 0, z, w, h, d, '#5f8fb0'); b.bx('lisse', 0, h, z, w + .6, 1.4, d + .6, '#e6e6e2'); } b.cy('metal', 0, 188, -2, .3, .1, 22, '#e6e6e2', 6); b.halo(0, 212, -2, 8, '#ff3020', 1.2); if (NUIT) for (let i = 0; i < 12; i++) b.lum(0, 20 + i * 12, 7.7, 28, .5, .2, '#5fb0ff', .9); });
  /* sierra : la montagne à l'entaille */
  L.massif(M, -120, -760, 1500, 620, (x, z) => { const r = Math.abs(z) / 300, a = Math.max(0, 1 - r) ** .8, q = x + 60, pic = 172 * Math.exp(-(((q + 40) / 74) ** 2)) + 128 * Math.exp(-(((q - 92) / 62) ** 2)) + 92 * Math.exp(-(((q - 20) / 215) ** 2)) + 92 * Math.exp(-(((q + 330) / 170) ** 2)) + 104 * Math.exp(-(((q - 380) / 180) ** 2)), ent = 62 * Math.exp(-(((q - 34) / 9) ** 2)) * lisse(120, 200, pic), n = (bruit(x * .012 + 3, z * .012) - .5) * 80 - Math.abs(bruit(x * .030, z * .022) - .5) * 92 + 14 - Math.abs(bruit(x * .075 + 4, z * .05) - .5) * 40 + (bruit(x * .16, z * .16) - .5) * 10; return -14 + a * (pic - ent + n * (.3 + pic / 250)) + 18 * bruit(x * .006, z * .006); }, { roche: '#a39a8e', herbe: '#4e5636', seuil: .80, y0: 120, y1: 260, nx: 240, nz: 90, t: 60 });
  /* villas blanches dans la pente et rue du parc */
  maisonsVers(B, [...ligne(10, i => [-128 - (i % 2) * 18, -96 + i * 20, Math.PI / 2, { mur: 'platre', c: '#f1ece0', toit: 'tuile', w: 12, volets: '#3f6f8a', jardin: 4 }]), ...ligne(7, i => [128 + (i % 2) * 16, -104 + i * 24, -Math.PI / 2, { mur: 'platre', c: ['#f1ece0', '#e8d2b0', '#f4efe6'][i % 3], toit: 'tuile', w: 11, volets: '#4a7a5a' }])]);
  /* parc : pergola, bassin, muret blanc, sculpture */
  B.en(-40, 70, 0, b => { b.cy('platre', 0, -.4, 0, 6.2, 6.2, 1.0, '#e9e2d2', 40); b.cy('lum', 0, .56, 0, 5.6, 5.6, .06, NUIT ? new THREE.Color('#146a8c').multiplyScalar(.8) : '#3f8fa6', 40); b.cy('platre', 0, .4, 0, .8, .5, 1.4, '#e9e2d2', 16); b.cy('platre', 0, 1.7, 0, 1.6, .9, .35, '#e9e2d2', 24); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.lum(Math.cos(a) * 5.2, .60, Math.sin(a) * 5.2, .25, .08, .25, '#a8e8ff', 1.3); } }); source(M, -40, 70, relief(-40, 70) + 2, .8, 6, -.8, .7);
  jets(M, -40, relief(-40, 70) + 1.9, 70);
  B.en(44, 68, 0, b => { for (let i = 0; i <= 6; i++) for (const k of [-2, 2]) { b.bx('platre', -9 + i * 3, 0, k, .42, 3.0, .42, '#f4efe4'); } for (let i = 0; i < 24; i++) b.bx('bois', -9.4 + i * .82, 3.12, 0, .12, .16, 5.4, '#b98a5a'); for (const k of [-2, 2]) b.bx('bois', 0, 3.0, k, 19.4, .16, .22, '#a87a4c'); for (let i = 0; i < 3; i++) b.bx('platre', -6 + i * 6, 0, 0, 2.6, .45, .6, '#e9e2d2'); for (let i = 0; i < 4; i++) { b.lum(-7 + i * 4.6, 2.95, 0, .2, .12, .2, '#ffd9a0', 1.4); source(M, ...(e => [e[0], e[2], e[1]])(b.monde(-7 + i * 4.6, 2.9, 0)), .5, 4, .6, .5); } });
  B.en(16, 68, 0, b => { /* grand anneau d'acier émaillé */ const c = ['#ff7a3c', '#f2c21a', '#2f9ad8']; [3.4, 2.4, 1.4].forEach((r, i) => { const g = new THREE.TorusGeometry(r, .28, 14, 60).rotateY(i * .7).translate(0, r + .3, 0); b.aj('sature', g, c[i]); }); b.cy('platre', 0, -.2, 0, 3.2, 3, .5, '#e9e2d2', 32); for (const a of [0, 2, 4]) b.spot(Math.cos(a) * 4.4, .1, Math.sin(a) * 4.4, 5, .2, .9); });
  for (const [a, b] of [[-112, -12], [6, 112]]) { const n = Math.round((b - a) / 6); for (let i = 0; i < n; i++) { const x = a + (i + .5) * 6, z = 103.6; B.en(x, z, 0, q => { q.bx('platre', 0, -.4, 0, 5.98, 1.25, .34, '#f1ece0'); q.bx('platre', 0, .85, 0, 6, .10, .5, '#d9a676'); q.bx('platre', 3, -.4, 0, .55, 1.6, .55, '#f1ece0'); }); } }
  L.tenteVIP(B, 84, 99, Math.PI, 18, 8);
  /* éclairage coloré des pins */ if (NUIT) for (const [x, z, t] of [[-70, -76, -.7], [20, -76, .9], [80, -44, -.6], [-10, -70, .8], [40, -80, -.5], [-44, -34, .9]]) source(M, x, z, relief(x, z) + 5, .7, 9, t, .6);
  B.finir();
  const P = []; for (let i = 0; i < 20; i++) P.push([-108 + i * 11.4, 107.5]); for (let i = 0; i < 14; i++) P.push([-86 + i * 13, 76.5 + 4 * Math.sin((-86 + i * 13) * .05)]); for (let i = 0; i < 9; i++) P.push([-16 + (i % 2 ? 4.4 : -4.4) + 0, 4 + i * 7]); P.push([-52, 76], [-30, 62], [-50, 60], [-28, 78], [70, 30], [88, 66], [60, 56], [-88, 30], [-68, 26], [16, 40], [40, 32], [84, 24], [-60, 66], [30, 70], [2, 66], [58, 70]); palmiers(M, P.filter(([x, z]) => distPiste(x, z) > 3.8 && !(Math.abs(z - 103.6) < 1)));
  lampadaires(M, [...ligne(10, i => [-100 + i * 22, 101]), ...ligne(9, i => [-92 + i * 22, 69.5 + 4 * Math.sin((-92 + i * 22) * .05)]), ...ligne(5, i => [-9 + (i % 2) * -7, 8 + i * 13])]); bancs(M, ligne(8, i => [-84 + i * 22, 74.8 + 4 * Math.sin((-84 + i * 22) * .05), Math.PI]).filter(([x, z]) => Math.hypot(x + 40, z - 70) > 8));
  marche(M, [[-68, 70, 0], [-63.4, 70, 0], [66, 70, 0], [70.6, 70, 0]]);
}
/* jets d'eau de la fontaine */
function jets(M, x, y, z) { const n = 420, a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('al', new THREE.BufferAttribute(a, 3)); const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: M.uT }, vertexShader: 'attribute vec3 al;uniform float uT;varying float v;void main(){float t=fract(uT*.55+al.x)*1.5,a=floor(al.y*9.)/9.*6.283+al.z*.12;float c=step(.72,al.z);vec3 p=vec3(cos(a)*(1.9-c*1.7)*t,(4.6+c*2.6)*t-4.9*t*t,sin(a)*(1.9-c*1.7)*t);v=smoothstep(1.5,.9,t);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=(1.6+al.z)*34./-q.z;}', fragmentShader: `varying float v;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(${NUIT ? '.45,.85,1.' : '.9,.95,1.'},v*.55*(1.-r*2.));}` })); o.position.set(x, y, z); o.frustumCulled = false; o.renderOrder = 4; M.scene.add(o); }

/* ================= HOOGERHEIDE ================= */
function brabant(M) {
  const B = new Bati(M);
  L.residence(B, 57, -12, -Math.PI / 2, { l: 40, et: 5 });
  /* rue du village : maisons de brique, haies, église */
  maisonsVers(B, [...ligne(11, i => [88 + (i % 3) * 1.2, -86 + i * 16.5, -Math.PI / 2]), ...ligne(9, i => [116 + (i % 2) * 5, -92 + i * 21, i % 2 ? -Math.PI / 2 : Math.PI / 2, { jardin: 3 }]), ...ligne(5, i => [56 + i * 19, 124 + (i % 2) * 6, Math.PI])]);
  L.eglise(B, 150, 60, Math.PI, { e: 1.0, nef: 1, mur: 'brique', c: '#8f5644', c2: '#cfc4ae', tour: 30, haut: 2.3 });
  bourg(M, 76, i => { const x = 146 + hasard(i, 1) * 150, z = -190 + hasard(i, 2) * 380; return Math.abs(z - 60) < 24 && x < 200 ? null : [x, z, Math.round(hasard(i, 3) * 2) * 1.57]; }, ['#9a5a44', '#8a4a38', '#a5694e', '#7a4234', '#c9bda6'], 1);
  /* village de tentes et chapiteau */
  L.tenteVIP(B, 24, 114, Math.PI, 36, 12); L.tenteVIP(B, -106, 52, Math.PI / 2, 26, 11); L.tenteVIP(B, -36, 6, 0, 16, 7);
  chapiteau(B, -34, 118, 11, ['#c4203f', '#f4f1e8']); chapiteau(B, -128, 92, 9, ['#1f5a8c', '#f4f1e8']);
  /* ferme : corps de logis, grange, silo */
  B.en(-150, -30, 1.1, b => { b.bx('brique', 0, 0, 0, 30, 4.4, 13, '#8a4a38'); b.toit('tuile', 30, 13, 4.4, 6.6, { mur: 'brique', cm: '#8a4a38' }); for (let i = 0; i < 3; i++) { b.bx('lisse', -9 + i * 9, 0, 6.56, 4, 3.6, .12, '#2f5a44'); b.bx('lisse', -9 + i * 9, .1, 6.64, .1, 3.4, .08, '#e9e4d8'); } b.cy('metal', 20, 0, -2, 2.4, 2.4, 11, '#b9c0c2', 20); b.cy('metal', 20, 11, -2, 2.5, .2, 1.6, '#9aa2a5', 20); });
  B.finir();
  /* clôtures de prairie */ clotures(M, [[[-118, 110], [-118, 40], [-119, -60], [-117, -112], [-60, -115], [0, -113]], [[-118, 110], [-90, 113], [-62, 113]]]);
  lampadaires(M, [...ligne(9, i => [78, -78 + i * 20]), ...ligne(4, i => [66, -30 + i * 13]), [32, -34], [8, -48]]); bancs(M, [[66, -18, -1.57], [66, 2, -1.57], [36, -30, 0]]); marche(M, [[60, 62, -.2], [58, 57, -.6], [33, 82, 2.6], [36.6, 78.8, 2.4], [-40, 74, 0], [-35.6, 74, 0], [-44.4, 74, 0], [-96, 34, .4]]);
  for (let i = 0; i < 7; i++) { const x = 65.4, z = 14 + i * 9; if (distPiste(x, z) < 3.6) continue; poser(M, [colo(new THREE.CylinderGeometry(.035, .06, 6.5, 8).translate(x, relief(x, z) + 3.2, z), '#eceae2')]); L.drapeau(M, x + .04, relief(x, z) + 5.8, z, [['#ae1c28', '#fff', '#21468b'], ['#c4203f', '#fff', '#c4203f'], ['#f2c200', '#c4203f', '#f2c200']][i % 3], 1.9, false); }
}
function chapiteau(B, x, z, R, c) { if (!libre(x, z, R)) return; B.en(x, z, 0, b => { const n = 20, H = 3.4, P = 5.6; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, p = (a, r, y) => V(Math.cos(a) * r, y, Math.sin(a) * r), k = c[i % 2], mid = .45, ym = H + P * .34; b.qd('toile', p(a1, R, H), p(a0, R, H), p(a0, R * mid, ym), p(a1, R * mid, ym), k); b.qd('toile', p(a1, R * mid, ym), p(a0, R * mid, ym), p(a0, .1, H + P), p(a0, .1, H + P), k); b.qd('toile', p(a1, R, 0), p(a0, R, 0), p(a0, R, H), p(a1, R, H), i % 2 ? '#eeeae0' : '#e2ddd0'); b.qd('toile', p(a1, R + .05, H - .5), p(a0, R + .05, H - .5), p(a0, R + .02, H + .02), p(a1, R + .02, H + .02), k); } b.cy('metal', 0, H + P - .2, 0, .06, .04, 2.2, '#dfe2e4', 6); b.halo(0, H, R + .5, 6, '#ffcf8a', .4); }); (B.M.occupes ||= []).push([x, z, R + 1]); }
function clotures(M, l) { const p = [], f = []; for (const P of l) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], D = Math.hypot(c - a, d - b), n = Math.round(D / 3); let q; for (let k = 0; k <= n; k++) { const x = mix(a, c, k / n), z = mix(b, d, k / n), y = relief(x, z); if (distPiste(x, z) < 4) { q = 0; continue; } p.push(colo(new THREE.CylinderGeometry(.055, .06, 1.4, 7).translate(x, y + .5, z), '#7a6a54')); if (q) for (const h of [.45, .8, 1.1]) { const A = V(q[0], q[1] + h, q[2]), C = V(x, y + h, z), e = C.clone().sub(A), L = e.length(); f.push(colo(new THREE.CylinderGeometry(.008, .008, L, 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.normalize())).translate((A.x + C.x) / 2, (A.y + C.y) / 2, (A.z + C.z) / 2), '#8a8d8f')); } q = [x, y, z]; } } poser(M, p, { roughness: .9 }); poser(M, f, { roughness: .5, metalness: .5 }); }

export const SCENES = { dunes, citadelle, remparts, doubs, costa, brabant };
