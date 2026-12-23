// WORLD CUP : calendrier, points, classement général, progression et matériel. Aucun dessin ici.
import { CIRCUITS, CALENDRIER } from './circuits.js';
import { QUALITES } from './physique.js';
import { PERSO, propre, nomDe, effectif, CATEGORIES } from './coureurs.js';
export const POINTS = [40, 30, 25, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10];   // barème de la vraie Coupe du monde
export const DUREES = { courte: ['Courte', 2000], normale: ['Normale', 3200], longue: ['Longue', 5200] };
/* matériel : une question de style, sans effet sur la vitesse */
const best = s => Math.min(99, ...s.res.map(r => r.place));
export const MATERIEL = {
  maillot: [['Jaune et noir', ['#f2c200', '#12151c', 0]], ['Ardoise et orange', ['#e8671b', '#2b3440', 2], 'Finis une course', s => s.res.length > 0], ['Bleu roi', ['#1a4fb0', '#f3f3f1', 1], 'Entre dans les 10', s => best(s) <= 10], ['Vert forêt', ['#1f7a4a', '#0f1a16', 1], 'Entre dans les 5', s => best(s) <= 5], ['Blanc et rouge', ['#f1f0ec', '#c8102e', 2], 'Monte sur un podium', s => best(s) <= 3], ['Noir et or', ['#c79a3a', '#0d0e10', 0], 'Gagne une course', s => best(s) === 1]],
  casque: [['Blanc et noir', ['#f1f1ee', '#15171b', 'ouvert']], ['Aéro orange', ['#ff5a1f', '#15171a', 'aero'], 'Entre dans les 8', s => best(s) <= 8], ['Aéro noir', ['#15171a', '#8d949b', 'lisse'], 'Monte sur un podium', s => best(s) <= 3], ['Doré', ['#c79a3a', '#111214', 'aero'], 'Mène la World Cup', s => s.res.length > 0 && classementGeneral(s)[0].nom === 'Toi']],
  velo: [['Noir et jaune', ['#14161a', '#f2c200']], ['Rouge', ['#b3121f', '#15171a'], 'Entre dans les 10', s => best(s) <= 10], ['Bleu nacré', ['#2f7fb8', '#eef1f2'], 'Dispute 3 courses', s => s.res.length >= 3], ['Blanc et or', ['#efeee9', '#c79a3a'], 'Gagne une course', s => best(s) === 1]],
};
const CLE = 'cx-saison'; let S = null;
export const saison = () => S;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
export function lire() { try { const s = JSON.parse(localStorage.getItem(CLE)); if (s?.v === 1 && Array.isArray(s.res)) { S = s; if (!CATEGORIES[S.cat]) S.cat = 'elite'; { const a = 'N. Douillet', n = 'N. Double-Plateau'; if (S.pts?.[a] !== undefined) { S.pts[n] = S.pts[a]; delete S.pts[a]; } for (const r of S.res) if (r.podium) r.podium = r.podium.map(x => x === a ? n : x); } S.perso = propre(S.perso, { ...PERSO(S.cat), q: S.q }); } } catch {} return S; }
function tirer(p) { let r = Math.random(); for (const k in p) if ((r -= p[k]) < 0) return k; return 'sec'; }
/* rivaux de la World Cup : les quinze premiers de la catégorie */
export const rivaux = (cat = S?.cat) => effectif(cat || 'elite').slice(0, 15), RIVAUX = cat => rivaux(cat).map(f => f.cle);
export const personnage = () => ({ ...S.perso, q: { ...S.q } });
/* en course, le vélo débloqué garde le cadre choisi et change de couleurs */
export const enPiste = () => { const p = personnage(); if (S.eq.velo) p.velo = (p.velo || 'canyonne.e').split('.')[0] + '.e'; return p; };
export function retoucher(p) { S.perso = propre({ ...p, q: S.q }, { ...PERSO(S.cat), q: S.q }); garder(); }
export function nouvelle(duree, niveau, perso, cat = 'elite') { perso ||= PERSO(cat); S = { v: 1, duree, niveau, cat, perso, i: 0, pts: {}, res: [], libres: 0, q: { ...perso.q }, eq: { maillot: 0, casque: 0, velo: 0 }, meteo: {} }; meteoDe(CALENDRIER[0]); garder(); return S; }
export const effacer = () => { S = null; try { localStorage.removeItem(CLE); } catch {} };
export const prochaine = () => S && CIRCUITS[CALENDRIER[S.i]] ? CALENDRIER[S.i] : null;
export function meteoDe(id) { if (!CIRCUITS[id]) return 'sec'; if (!S.meteo[id]) { S.meteo[id] = tirer(CIRCUITS[id].meteo); garder(); } return S.meteo[id]; }
export const toursPour = (duree, longueur) => Math.max(2, Math.round(DUREES[duree][1] / longueur));
export function classementGeneral(s = S) { const noms = [...RIVAUX(s.cat), 'Toi']; return noms.map((nom, i) => ({ nom, aff: nom === 'Toi' ? s.perso?.nom || 'Toi' : nomDe(nom), i, pts: s.pts[nom] || 0 })).sort((a, b) => b.pts - a.pts || a.i - b.i); }
export const grille = () => classementGeneral().map(c => c.nom);
export const look = (s = S) => ({ maillot: MATERIEL.maillot[s.eq.maillot][1], casque: MATERIEL.casque[s.eq.casque][1], velo: MATERIEL.velo[s.eq.velo][1] });
export const ouvert = (type, i) => { const m = MATERIEL[type][i]; return !m[3] || S.deb?.includes(type + i); };
export function choisir(type, i) { if (ouvert(type, i)) { S.eq[type] = i; garder(); } }
export const cout = v => v >= 97 ? 0 : v >= 86 ? 2 : 1;
export function ameliorer(k) { const c = cout(S.q[k]); if (c && S.libres >= c) { S.libres -= c; S.q[k]++; garder(); return true; } return false; }
/* fin de course : renvoie ce que le joueur a gagné */
export function enregistrer(ordre, stats) {
  const id = CALENDRIER[S.i], place = ordre.indexOf('Toi') + 1; ordre.forEach((n, i) => S.pts[n] = (S.pts[n] || 0) + (POINTS[i] || 0)); S.res.push({ id, place, podium: ordre.slice(0, 3) }); S.i++;
  const g = 3 + Math.floor((16 - place) / 2.5) + (place === 1 ? 3 : 0) + (stats.chutes === 0 ? 1 : 0); S.libres += g; S.deb ||= []; const neufs = []; for (const t in MATERIEL) MATERIEL[t].forEach((m, i) => { if (m[3] && !S.deb.includes(t + i) && m[3](S)) { S.deb.push(t + i); neufs.push({ maillot: 'maillot ', casque: 'casque ', velo: 'vélo ' }[t] + m[0].toLowerCase()); } });
  if (CALENDRIER[S.i]) meteoDe(CALENDRIER[S.i]); garder(); return { place, points: POINTS[place - 1] || 0, progres: g, neufs };
}
