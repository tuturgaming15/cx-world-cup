// COUREURS : l'effectif de départ, les retouches faites dans l'éditeur et le personnage du joueur. Aucun dessin ici.
import { VEDETTES, QUALITES, GABARITS } from './physique.js';
import { regionaux, nationaux } from './viviers.js';
import { veloValable } from './velos.js';
const IDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16];
const EQUIPE = ['champion', 'visse', 'pinard', 'lions', 'povels', 'povels', 'crepe', 'lions', 'liege', 'rideau', 'povels', 'rideau', 'arret', 0, 'kilt', 'pinard', 'alpaga'];
/* cheveux, barbe (0 à 1), yeux, teint, lunettes (0 = sans) */
const TRAITS = [['#5a4029', .75, 1, '#fff6ef', 1], ['#3a281b', .5, 0, '#fffaf5', 4], ['#7a5230', .1, 1, '#fff3ee', 2], ['#3d2a1b', .12, 0, '#ffffff', 5], ['#8a6238', .05, 1, '#fff2ec', 0], ['#2a1d15', .7, 0, '#f6ebe0', 1], ['#6b4c30', .45, 2, '#ffffff', 4], ['#4a3a2e', .8, 1, '#fbeee4', 2], ['#33241a', .55, 0, '#fffaf6', 5], ['#9a7444', .2, 1, '#fff1ea', 3], ['#5d422b', .25, 2, '#ffffff', 1], ['#1c1411', .9, 0, '#ecd9c6', 0], ['#251a14', .65, 0, '#f2e2d2', 2], ['#4a3423', .35, 0, '#ffffff', 1], ['#a0562c', .4, 2, '#fff0ea', 0], ['#6a4a2c', .15, 1, '#fff6f0', 1], ['#4e3826', .3, 0, '#fff8f2', 3]];
export const VISAGE = { ovale: ['Visage', 'rond', 'allongé'], machoire: ['Mâchoire', 'fine', 'carrée'], menton: ['Menton', 'discret', 'fort'], joues: ['Joues', 'creusées', 'pleines'], nezlong: ['Nez, longueur', 'court', 'long'], nezlarge: ['Nez, largeur', 'fin', 'large'], nezbosse: ['Nez, profil', 'retroussé', 'busqué'], yeux: ['Yeux', 'plissés', 'grands'], sourcils: ['Sourcils', 'bas', 'hauts'], bouche: ['Bouche', 'étroite', 'large'], levres: ['Lèvres', 'fines', 'épaisses'], oreilles: ['Oreilles', 'collées', 'décollées'], age: ['Âge', 'jeune', 'mûr'] };
export const CHEVEUX = { Noir: '#16100d', Brun: '#33241a', Châtain: '#5a4029', 'Châtain clair': '#7a5230', Blond: '#a98046', Roux: '#a0562c', Gris: '#77726c' }, TEINTS = { 'Très clair': '#fff0ea', Clair: '#ffffff', Hâlé: '#ecd9c6', Mat: '#c9b6a2', Brun: '#8f7f70', Foncé: '#544b44' }, YEUX = ['Marron', 'Bleus', 'Verts'], VERRES = ['Sans', 'Rubis', 'Bleu', 'Noir', 'Vert', 'Rose', 'Or'], MONTURES = ['Masque', 'Demi-cadre', 'Cadre plein', 'Balayée', 'Légère'], CASQUES = [['', 'De l’équipe'], ['lisse', 'Galet'], ['ouvert', 'Ailes'], ['goutte', 'Goutte'], ['aero', 'Lame']];
export const BORNES = { q: [50, 100], taille: [160, 200], poids: [48, 95] };
const FORME = [0, 1, 3, 0, 2, 3, 1, 4, 0, 2, 1, 3, 0, 0, 4, 1, 2];
const zero = () => Object.fromEntries(Object.keys(VISAGE).map(k => [k, 0]));
const visu = (id, t = TRAITS[id]) => ({ visage: id, traits: zero(), cheveux: t[0], barbe: t[1], yeux: t[2], teint: t[3], lunettes: t[4], monture: FORME[id] ?? 0 });
export const ORIGINE = IDS.map((id, r) => { const [nom, q, style] = VEDETTES[r], [taille, poids] = GABARITS[nom]; return { id, cat: 'elite', rang: r, cle: nom, nom, q, style, taille, poids, equipe: EQUIPE[id], casque: '', velo: '', ...visu(id) }; });
/* trois catégories de seize coureurs ; budget et bornes des notes pour créer son personnage au même niveau */
export const CATEGORIES = { regional: { nom: 'Régionaux', aide: 'Des amateurs aux petits clubs. Idéal pour débuter une carrière.', moyenne: 62, plage: [50, 76] }, national: { nom: 'Nationaux', aide: 'Les pros français. Plus rapides, plus réguliers.', moyenne: 68, plage: [54, 82] }, elite: { nom: 'Élites', aide: 'Les vedettes mondiales.', moyenne: 74, plage: [60, 88] } };
const TOUS = [...ORIGINE, ...regionaux(Object.keys(VISAGE)), ...nationaux(Object.keys(VISAGE))];
export const modele = id => TOUS.find(f => f.id === +id);
export const PERSO = (cat = 'elite') => ({ id: 13, cat, cle: 'Toi', nom: 'Toi', style: 'À toi de jouer', q: Object.fromEntries(Object.keys(QUALITES).map(k => [k, CATEGORIES[cat].moyenne])), taille: 178, poids: 68, equipe: '', casque: '', velo: '', ...visu(13) });

/* ---- mémoire du navigateur ---- */
const CLE = 'cx-coureurs'; let RET = {};
const nb = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, coul = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
/* ne garde que des valeurs valables : un code collé peut contenir n'importe quoi */
export function propre(o, f) {
  o = o && typeof o === 'object' ? o : {}; const t = o.traits || {};
  return { ...f, nom: String(o.nom ?? f.nom).replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 22) || f.nom, q: Object.fromEntries(Object.keys(QUALITES).map(k => [k, Math.round(nb(o.q?.[k], ...BORNES.q, f.q[k]))])), taille: Math.round(nb(o.taille, ...BORNES.taille, f.taille)), poids: Math.round(nb(o.poids, ...BORNES.poids, f.poids)), visage: [...IDS, 13].includes(+o.visage) ? +o.visage : f.visage, traits: Object.fromEntries(Object.keys(VISAGE).map(k => [k, nb(t[k], -1, 1, 0)])), cheveux: coul(o.cheveux, f.cheveux), barbe: nb(o.barbe, 0, 1, f.barbe), yeux: Math.round(nb(o.yeux, 0, 2, f.yeux)), teint: coul(o.teint, f.teint), lunettes: Math.round(nb(o.lunettes, 0, 6, f.lunettes)), monture: Math.round(nb(o.monture, 0, 4, f.monture)), velo: veloValable(o.velo) ? o.velo : f.velo, casque: ['', 'lisse', 'aero', 'ouvert', 'goutte'].includes(o.casque) ? o.casque : f.casque, equipe: f.id === 13 ? '' : EQUIPES_OK.includes(o.equipe) && (o.equipe !== 'champion' || f.id === 0) ? o.equipe : f.equipe };
}
export const CLUBS = ['trifouillis', 'gadouille', 'rouille', 'rustine', 'chambre', 'pignon', 'tricolore', 'decathlonne', 'fdjeux', 'cofidix', 'total', 'hier', 'auberge', 'racine'];
export const EQUIPES_OK = [...CLUBS, 'champion', 'alpaga', 'visse', 'pinard', 'lions', 'povels', 'crepe', 'liege', 'rideau', 'arret', 'kilt'];
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(RET)); } catch {} };
export function lireCoureurs() { try { const o = JSON.parse(localStorage.getItem(CLE)); RET = {}; for (const f of TOUS) if (o?.[f.id]) RET[f.id] = propre(o[f.id], f); } catch { RET = {}; } }
export const effectif = (cat = 'elite') => TOUS.filter(f => f.cat === cat).map(f => RET[f.id] || f);
export const fiche = id => RET[+id] || modele(id) || ORIGINE[0];
export const modifie = id => !!RET[id];
export function enregistrerFiche(f) { const o = modele(f.id), p = propre(f, o); if (JSON.stringify(p) === JSON.stringify(o)) delete RET[f.id]; else RET[f.id] = p; garder(); }
export function origine(id) { if (id === undefined) RET = {}; else delete RET[id]; garder(); }
export const nomDe = cle => { const f = TOUS.find(f => f.cle === cle); return f ? fiche(f.id).nom : cle; };
/* code à partager : seulement ce qui a changé */
export const versCode = () => { const L = Object.values(RET).map(f => { const o = modele(f.id), d = { id: f.id }; for (const k of ['nom', 'q', 'taille', 'poids', 'visage', 'traits', 'cheveux', 'barbe', 'yeux', 'teint', 'lunettes', 'monture', 'casque', 'equipe', 'velo']) if (JSON.stringify(f[k]) !== JSON.stringify(o[k])) d[k] = f[k]; return d; }); return 'CX1.' + btoa(unescape(encodeURIComponent(JSON.stringify(L)))); };
export function depuisCode(t) { try { const L = JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^CX1\./, ''))))); if (!Array.isArray(L)) return 0; const N = {}; for (const d of L) { const f = modele(d?.id); if (f) N[f.id] = propre(d, f); } RET = N; garder(); return Object.keys(N).length; } catch { return -1; } }
