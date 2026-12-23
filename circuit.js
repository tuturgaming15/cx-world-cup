// CIRCUIT en cours : tracé, relief, surfaces et obstacles, calculés à partir d'une fiche de circuits.js. Aucun dessin ici.
import { borne, mix, lisse, hasard, bruit } from './outils.js';
import { CIRCUITS } from './circuits.js';
export { borne, mix, lisse, hasard, bruit };
export const LARGEUR = 2.3, PAS = .5;     // demi-largeur de piste et pas d'échantillonnage (m)
export let ID, FICHE, TOURS = 3, N = 1, LONG = 1, X, Z, TX, TZ, K, PONT, DEPART = 0, STAND, SABLES = [], OBSTACLES = [], GROUPES = [], PLANCHERS = [], relief = () => 0;
export let NUIT = false;   // course sous les projecteurs
export const reglerTours = n => { TOURS = n; };
let BOUES = [], DURS = [], FERMES = [], HORS;
export const mod = s => ((s % LONG) + LONG) % LONG;
export const ecart = (a, b) => { let d = mod(a - b); return d > LONG / 2 ? d - LONG : d; };   // a - b sur la boucle
// Point du circuit : s le long de la piste, d vers la droite
export function lieu(s, d = 0) {
  const u = mod(s) / PAS, i = Math.floor(u) % N, j = (i + 1) % N, t = u - Math.floor(u), tx = mix(TX[i], TX[j], t), tz = mix(TZ[i], TZ[j], t);
  return { x: mix(X[i], X[j], t) - tz * d, z: mix(Z[i], Z[j], t) + tx * d, tx, tz, k: mix(K[i], K[j], t) };
}
export function proche(x, z) { let b = 1e9, r = 0; for (let i = 0; i < N; i++) { const q = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (q < b) { b = q; r = i * PAS; } } return r; }
export const dansSable = (s, av = 1) => SABLES.some(q => ecart(s, q.a) > -av && ecart(s, q.b) < 0);
/* vrai là où la piste ne touche pas le sol : passerelle ou ponton */
export const horsSol = (s, m = 0) => { const i = Math.floor(mod(s) / PAS) % N; if (!m) return HORS[i] === 1; for (let k = -Math.ceil(m / PAS); k <= m / PAS; k++) if (HORS[(i + k + N) % N]) return true; return false; };

export function charger(id, nuit = false) {
  NUIT = !!nuit;   const F = FICHE = CIRCUITS[id]; ID = id; relief = F.relief; const P0 = F.points, brut = [], n = P0.length;
  for (let i = 0; i < n; i++) { const [p, a, b, q] = [-1, 0, 1, 2].map(k => P0[(i + k + n) % n]); for (let j = 0; j < 200; j++) { const t = j / 200, f = k => .5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - q[k]) * t * t + (3 * a[k] - p[k] - 3 * b[k] + q[k]) * t ** 3); brut.push([f(0), f(1)]); } }
  const cumul = [0]; for (let i = 1; i <= brut.length; i++) { const a = brut[i - 1], b = brut[i % brut.length]; cumul.push(cumul[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  N = Math.round(cumul[brut.length] / PAS); LONG = N * PAS; X = new Float32Array(N); Z = new Float32Array(N); TX = new Float32Array(N); TZ = new Float32Array(N); K = new Float32Array(N);
  { let j = 0; for (let i = 0; i < N; i++) { const c = i / N * cumul[brut.length]; while (cumul[j + 1] < c) j++; const t = (c - cumul[j]) / (cumul[j + 1] - cumul[j]), a = brut[j], b = brut[(j + 1) % brut.length]; X[i] = mix(a[0], b[0], t); Z[i] = mix(a[1], b[1], t); }
    const m = i => (i + N) % N; for (let i = 0; i < N; i++) { const dx = X[m(i + 2)] - X[m(i - 2)], dz = Z[m(i + 2)] - Z[m(i - 2)], l = Math.hypot(dx, dz); TX[i] = dx / l; TZ[i] = dz / l; }
    const k0 = new Float32Array(N); for (let i = 0; i < N; i++) { const a = m(i - 3), b = m(i + 3); k0[i] = (TX[a] * TZ[b] - TZ[a] * TX[b]) / (6 * PAS); } for (let i = 0; i < N; i++) { let q = 0; for (let j = -4; j <= 4; j++) q += k0[m(i + j)]; K[i] = q / 9; } }
  const P = (x, z) => proche(x, z); DEPART = P(...F.depart); STAND = { a: P(...F.stand), b: P(...F.stand) + 26 };
  /* un obstacle se pose toujours sur du plat et en ligne droite, au plus près de l'endroit prévu */
  const loinDe = (s, m) => GROUPES.every(g => Math.abs(ecart(s, g.a)) > m && Math.abs(ecart(s, g.b)) > m), zonePl = (s, m) => (F.planchers || []).some(([a, b, c, d]) => { const p = P(a, b), q = P(c, d); return ecart(s, p) > -m && ecart(s, q) < m && Math.abs(ecart(s, p)) < 120; });
  const poserPlat = (s0, av, ap, pont) => { let best = s0, bc = 1e9; for (let e = 0; e < LONG / 2; e += 1.5) for (const c of e ? [-1, 1] : [1]) { const s = mod(s0 + c * e); if (e * .0006 > bc) return best; if (s < av + 6 || s > LONG - ap - 6 || ecart(s, DEPART) > -30 - ap && ecart(s, DEPART) < 34 + av || ecart(s, STAND.a) > -14 - ap && ecart(s, STAND.b) < 8 + av || !loinDe(s, pont ? 70 : 45 + av) || zonePl(s, 14 + av) || SABLES.some(q => ecart(s, q.a) > -14 - ap && ecart(s, q.b) < 6 + av)) continue;
      let k = 0, dv = 0, lg = 0; for (let u = -av; u <= ap; u += 1.5) { const p = lieu(s + u), a = lieu(s + u, 2), b = lieu(s + u, -2), n = lieu(s + u + 1.5); k = Math.max(k, Math.abs(p.k)); if (!pont) { dv = Math.max(dv, Math.abs(relief(a.x, a.z) - relief(b.x, b.z)) / 4); lg = Math.max(lg, Math.abs(relief(n.x, n.z) - relief(p.x, p.z)) / 1.5); } }
      const cout = e * .0006 + Math.max(0, k - .022) * 14 + Math.max(0, dv - .05) * 12 + Math.max(0, lg - .06) * 6; if (cout < bc) { bc = cout; best = s; } } return best; };
  GROUPES = [];
  /* escalier taillé dans la pente : la piste suit la corde entre le pied et le haut des marches */
  if (F.escalier) { const e = F.escalier, c = P(e.x, e.z), a = c - e.long / 2, b = c + e.long / 2, A = lieu(a), B = lieu(b), base = F.relief, ya = base(A.x, A.z), yb = base(B.x, B.z), L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L;
    PONT = { actif: true, sol: true, s: c, a, b, c: b, d: b, y: yb, demi: 2.1, marches: e.marches, ya, yd: yb, genre: e.genre };
    relief = (x, z) => { const h = base(x, z), dx = x - A.x, dz = z - A.z, u = dx * ux + dz * uz, v = Math.abs(dx * uz - dz * ux); if (u < -3 || u > L + 3 || v > 5.5) return h; const c = ya + (yb - ya) * borne(u / L, 0, 1), k = lisse(5.5, 2.6, v) * lisse(-3, 0, u) * lisse(L + 3, L, u); return mix(h, c - .16 * lisse(0, .4, u) * lisse(L, L - .4, u) * lisse(3, 2.4, v), k); }; }
  else
  /* passerelle : au croisement du circuit, ou à l'endroit indiqué */
  if (F.pont) { let sb; if (F.pont === 'croix') { let m = 1e9; for (let i = Math.floor(LONG * .75 / PAS); i < N; i++) for (let j = 100; j < N / 2; j++) { const q = (X[i] - X[j]) ** 2 + (Z[i] - Z[j]) ** 2; if (q < m) { m = q; sb = i * PAS; } } } else sb = F.pontLibre ? poserPlat(P(...F.pont), 16, 24, true) : P(...F.pont);
    const c = lieu(sb), A = lieu(sb - 14), D = lieu(sb + 21); PONT = { actif: true, s: sb, a: sb - 14, b: sb - 7, c: sb + 7, d: sb + 21, y: F.pont === 'croix' ? relief(c.x, c.z) + 3.05 : Math.max(relief(c.x, c.z), relief(A.x, A.z), relief(D.x, D.z)) + 2.9, demi: 2.1, marches: 14, ya: relief(A.x, A.z), yd: relief(D.x, D.z) }; }
  else PONT = { actif: false, s: -1e7, a: -1e7, b: -1e7, c: -1e7, d: -1e7, y: 0, demi: 2.1, marches: 0, ya: 0, yd: 0 };
  PLANCHERS = (F.planchers || []).map(([a, b, c, d, y, o]) => ({ a: P(a, b), b: P(c, d), y, genre: 'ponton', fleche: 0, ...o })); SABLES = F.sables.map(([a, b, l]) => { const s = P(a, b); return { a: s, b: s + l }; });
  BOUES = F.boues.map(([a, b, r, f]) => [P(a, b), r, f]); const seg = l => (l || []).map(([a, b, c, d]) => ({ a: P(a, b), b: P(c, d) })); DURS = seg(F.durs); FERMES = seg(F.fermes);
  HORS = new Uint8Array(N); for (let i = 0; i < N; i++) { const s = i * PAS; if ((s > PONT.a && s < PONT.d) || PLANCHERS.some(p => dans(s, p))) HORS[i] = 1; }
  if (PONT.actif) GROUPES = [{ a: PONT.a, b: PONT.d }]; const sPl = poserPlat(P(...F.planches), 9, 12); OBSTACLES = [{ type: 'planche', nom: 'Planches', s: sPl, h: .4, groupe: 0 }, { type: 'planche', nom: 'Planches', s: sPl + 4.2, h: .4, groupe: 0 }]; GROUPES = [{ a: sPl, b: sPl + 4.2, nom: 'Planches' }];
  if (F.tronc) { GROUPES.push(...(PONT.actif ? [{ a: PONT.a, b: PONT.d }] : [])); const s = poserPlat(P(...F.tronc), 8, 8); if (PONT.actif) GROUPES.pop(); OBSTACLES.push({ type: 'tronc', nom: 'Tronc', s, h: .26, groupe: 1 }); GROUPES.push({ a: s, b: s, nom: 'Tronc' }); }
  if (PONT.actif) { OBSTACLES.push({ type: 'escalier', nom: 'Escalier', s: PONT.a, fin: PONT.b, h: 0, groupe: 2 }); GROUPES.push({ a: PONT.a, b: PONT.b, nom: 'Escalier' }); }
  GROUPES.sort((p, q) => p.a - q.a);
}
const dans = (s, z) => { const l = mod(z.b - z.a); return mod(s - z.a) <= l; };
const fondu = (s, z, m) => { const l = mod(z.b - z.a), q = mod(s - z.a), u = q > (LONG + l) / 2 ? q - LONG : q; return lisse(-m, m, u) * (1 - lisse(l - m, l + m, u)); };
// Hauteur du sol roulant
export function sol(s, d = 0) {
  s = mod(s);
  if (s > PONT.a && s < PONT.d) return s < PONT.b ? mix(PONT.ya, PONT.y, (s - PONT.a) / (PONT.b - PONT.a)) : s < PONT.c ? PONT.y : mix(PONT.y, PONT.yd, (s - PONT.c) / (PONT.d - PONT.c));
  for (const q of PLANCHERS) if (dans(s, q)) { const l = mod(q.b - q.a), u = mod(s - q.a), p = lieu(s, d), t = Math.min(lisse(0, 3, u), lisse(0, 3, l - u)); const y = q.y + q.fleche * Math.sin(Math.PI * u / l); const r = relief(p.x, p.z); return t >= 1 || r < q.y - .75 ? y : mix(r, y, t); }
  const p = lieu(s, d); return relief(p.x, p.z);
}
export const orniere = s => Math.sin(s * .045) * .7 + Math.sin(s * .013 + 2) * .6;     // meilleure trajectoire
export function surface(s, meteo) {
  s = mod(s); if (HORS[Math.floor(s / PAS) % N]) return PLANCHERS.some(q => q.genre === 'pierre' && dans(s, q)) || PONT.sol && s >= PONT.a - 1 && s <= PONT.b + 1 && PONT.genre !== 'rondins' ? { bois: 0, boue: 0, sable: 0, dur: 1 } : { bois: 1, boue: 0, sable: 0, dur: 0 };
  let sable = 0, dur = 0; for (const q of SABLES) sable = Math.max(sable, fondu(s, q, 1)); for (const q of DURS) dur = Math.max(dur, fondu(s, q, 1.5)); for (const q of FERMES) dur = Math.max(dur, fondu(s, q, 4) * .62);
  let boue = FICHE.boueBase ?? .12; for (const [c, r, f] of BOUES) boue = Math.max(boue, f * (1 - lisse(r * .6, r, Math.abs(ecart(s, c)))));
  // sur une plage, tout ce qui n'est ni ferme ni profond reste du sable tassé, un peu lourd
  return { bois: 0, sable, dur, boue: borne(boue * mix(.45, 1.1, meteo.humide) + meteo.humide * (FICHE.decor === 'plage' ? .03 : .12), 0, 1) * (1 - sable) * (1 - dur) };
}
export const METEOS = {
  sec: { nom: 'Temps sec', humide: .1, adherence: 1, neige: 0, pluie: 0, vent: .4 },
  pluie: { nom: 'Pluie', humide: 1, adherence: .82, neige: 0, pluie: 1, vent: .8 },
  neige: { nom: 'Neige', humide: .45, adherence: .74, neige: 1, pluie: 0, vent: .5 },
};
charger('flandres');
