// PHYSIQUE ET RÈGLES : coureurs, gestes, fatigue, adversaires. Aucun dessin ici.
import { TIR, glisser, passeTir, entrerTir, pasTir, pasElim } from './tir.js';
import { borne, mix, lisse, lieu, sol, surface, orniere, mod, ecart, LARGEUR, LONG, TOURS, OBSTACLES, GROUPES, PONT, STAND, DEPART, FICHE, dansSable } from './circuit.js';

export const REGLAGES = {
  seuil: 295,            // watts tenus sans s'épuiser
  reserve: 19000,        // joules disponibles au-dessus du seuil
  adversaires: 15,
  niveaux: { facile: .84, normal: .93, dur: 1.02 },
  categories: { regional: { libre: 1.075, coupe: 1.115 }, national: { libre: 1.05, coupe: 1.055 }, elite: { libre: 1, coupe: 1 } },   // les notes baissent, l'écart avec le joueur reste jouable
  /* coup de pouce au joueur : dérapages, équilibre dans le sable, imprévus, récupération */
  aides: { facile: { angle: 1.17, bord: 1.35, derape: .60, plaque: .60, sable: .68, imprevu: .35, recup: 1.18 }, normal: { angle: 1.25, bord: 1, derape: 1, plaque: 1, sable: 1, imprevu: 1, recup: 1 }, dur: { angle: 1.36, bord: .9, derape: 1.12, plaque: 1.12, sable: 1.14, imprevu: 1.25, recup: .95 } },
  saut: 3.3,             // impulsion du saut (m/s) sur sol sec
  recup: 1.35,            // vitesse à laquelle la réserve remonte dès qu'on relâche
  plaques: .30,           // perte d'adhérence maximale sur une plaque fuyante
  derapage: 1.75,         // vitesse à laquelle la glissade s'installe quand on en demande trop
  faute: .0065,           // virages pris trop fort par les adversaires (par seconde à la limite)
  imprevu: 2.6e-4,       // chutes « sans raison » : probabilité par seconde (environ une course sur neuf)
  equilibre: { chute: 1.72, prise: 4.2, secousse: 1.55 },   // sable : vitesse de bascule, force de correction, secousses
};
export const PNEUS = {
  file: { nom: 'Lisses', aide: 'rapides sur le sec, fuyants dans la boue', roule: .86, herbe: .95, boue: .72 },
  inter: { nom: 'Mixtes', aide: 'bons partout', roule: 1, herbe: 1.03, boue: .92 },
  boue: { nom: 'Boue', aide: 'accrochent dans le gras, lents sur le dur', roule: 1.13, herbe: 1.05, boue: 1.14 },
};

/* Qualités de 0 à 100. 80 = neutre. Noms inventés : clins d'œil aux vedettes de la discipline. */
export const QUALITES = { puissance: 'Puissance', depart: 'Départ', endurance: 'Endurance', saut: 'Saut', sable: 'Sable', boue: 'Boue', pied: 'À pied', technique: 'Technique' };
const Q = (puissance, depart, endurance, saut, sable, boue, pied, technique) => ({ puissance, depart, endurance, saut, sable, boue, pied, technique });
export const VEDETTES = [
  ['M. van des Poules', Q(98, 93, 92, 98, 97, 90, 90, 97), 'Saute tout, partout'],
  ['W. van Ourte', Q(96, 84, 97, 82, 95, 95, 97, 90), 'Le roi de la boue et de la course à pied'],
  ['T. Pique-Coq', Q(92, 80, 93, 95, 86, 88, 93, 98), 'Funambule du vélo'],
  ['T. Niche', Q(89, 97, 84, 93, 84, 82, 86, 90), 'Fusée au départ'],
  ['E. Hisse-Herbe', Q(88, 95, 86, 72, 78, 92, 90, 87), 'Petit gabarit, gros départs'],
  ['M. Vent-Tournant', Q(87, 86, 88, 78, 88, 90, 86, 92), 'Trajectoires parfaites'],
  ['L. Swing', Q(86, 88, 87, 74, 96, 80, 82, 88), 'Spécialiste du sable'],
  ['L. van des Gares', Q(85, 92, 87, 88, 86, 82, 84, 93), 'Vieux renard'],
  ['T. Alerte', Q(86, 76, 94, 62, 82, 92, 88, 80), 'Moteur diesel'],
  ['J. Neuf-Huîtres', Q(87, 80, 90, 66, 86, 84, 92, 80), 'Grand coureur à pied'],
  ['P. Rond-Art', Q(83, 90, 80, 86, 85, 78, 82, 84), 'Attaque tôt, paie après'],
  ['F. Orties', Q(82, 82, 86, 76, 80, 80, 84, 86), 'Régulier'],
  ['C. Aventurini', Q(81, 84, 80, 90, 78, 74, 80, 89), 'Bon sauteur'],
  ['C. Maçon', Q(80, 78, 84, 84, 72, 88, 85, 82), 'Aime quand ça colle'],
  ['Q. Hermine', Q(82, 86, 78, 70, 74, 76, 78, 80), 'Explosif, vite fatigué'],
  ['T. des Gros-Mollets', Q(87, 85, 83, 87, 86, 82, 84, 86), 'La relève, sans complexe'],
];
/* taille (cm) et poids (kg) */
export const GABARITS = {"M. van des Poules": [184, 75], "W. van Ourte": [190, 78], "T. Pique-Coq": [170, 58], "T. Niche": [176, 64], "E. Hisse-Herbe": [165, 56], "M. Vent-Tournant": [177, 62], "L. Swing": [179, 71], "L. van des Gares": [169, 58], "T. Alerte": [184, 70], "J. Neuf-Huîtres": [185, 71], "P. Rond-Art": [180, 68], "F. Orties": [174, 63], "C. Aventurini": [165, 60], "Toi": [178, 68], "C. Maçon": [175, 60], "Q. Hermine": [177, 62], "T. des Gros-Mollets": [182, 70]};
const AUCUNE = REGLAGES.aides.normal, aideDe = c => c.aide || AUCUNE;
const q01 = (c, k) => ((c.q?.[k] ?? 80) - 80) / 20;      // -1 (60) … 0 (80) … +1 (100)
export function coureur(i, o = {}) {
  const pl = o.place ?? i, r = Math.floor(pl / 4), c = pl % 4;
  return { i, dist: DEPART - 1.5 - r * 2.6, d: -1.65 + c * 1.1, v: 0, psi: 0, h: 0, vy: 0, etat: 'velo', t: 0, seuil: REGLAGES.seuil, reserve: REGLAGES.reserve, fc: 118, travail: 0,
    pneu: 'inter', pression: 1.7, boueVelo: 0, boueCorps: 0, creve: false, chaine: 0, glisse: 0, pedalier: 0, foulee: 0, P: 0, dir: 0, penche: 0, fini: 0, evts: [], talent: 1, stats: { chutes: 0, parfaits: 0, sauts: 0, vmax: 0, tours: [] }, eq: 0, eqv: 0, reaction: 0, ...o };
}
export const tour = c => borne(Math.floor((c.dist - DEPART) / LONG) + 1, 1, TOURS);
export const arrivee = () => DEPART + TOURS * LONG;

export function adherence(c, sf, meteo) {
  const p = PNEUS[c.pneu];
  let mu = sf.bois ? .62 : mix(.78 * p.herbe, .50 * p.boue, sf.boue);
  if (sf.sable) mu = mix(mu, .5, sf.sable); if (sf.dur) mu = mix(mu, .80 - meteo.humide * .10 - (c.pneu === 'boue' ? .06 : 0), sf.dur);
  mu *= 1 + q01(c, 'technique') * .06 + q01(c, 'boue') * .07 * sf.boue;
  return mu * 1.10 * meteo.adherence * (1 + (1.75 - c.pression) * .22) * (c.creve ? .7 : 1);
}
const dire = (c, type, texte) => c.evts.push({ type, texte });
function chute(c, texte) {
  if (c.etat === 'chute') return;
  c.etat = 'chute'; c.t = 2.4; c.v *= .35; c.h = 0; c.vy = 0; c.glisse = 0; c.stats.chutes++; c.boueCorps = Math.min(1, c.boueCorps + .25); c.cote = c.dir >= 0 ? 1 : -1;
  if (Math.random() < .18) c.chaine = 2.2;
  dire(c, 'chute', texte);
}
function trebuche(c, texte) { c.v *= .3; c.trebuche = .7; dire(c, 'rate', texte); }
export function prochain(s) { let b = null, m = 1e9; for (const g of GROUPES) { const e = ecart(g.a, s); if (e > 0 && e < m) { m = e; b = g; } } return { g: b, dist: m }; }
export function dansGroupe(s) { return GROUPES.find(g => ecart(s, g.a) >= 0 && ecart(s, g.b) <= .5); }
export const auStand = c => { const e = ecart(c.dist, STAND.a); return e > 0 && e < STAND.b - STAND.a; };

/* sol gras : 0 = sec et ferme, 1 = patinoire */
export const gras = (sf, meteo) => sf.bois ? meteo.humide * .5 : (1 - (sf.dur || 0) * .6) * borne(sf.boue * .8 + meteo.humide * .32 + meteo.neige * .35, 0, 1);
/* le passage des vélos creuse la piste : un compteur tous les 2 m et par bande de 60 cm */
/* plaques qui accrochent moins : toujours au même endroit du tour, on peut les apprendre */
const brut = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const plaque = (s, d) => { const x = mod(s) / 4.2 + Math.floor((d + 9) / 1.1) * 57.3, i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return lisse(.58, .88, brut(i) * (1 - w) + brut(i + 1) * w); };
const BANDES = 8, nbCases = () => Math.ceil(LONG / 2); const casePiste = (s, d) => (Math.floor(mod(s) / 2) % nbCases()) * BANDES + borne(Math.floor((d + 2.4) / .6), 0, BANDES - 1);
export function avancer(c, dt, e, meteo, piste) {
  const s = c.dist, sf = surface(s, meteo), L = lieu(s), G = 9.81;
  const y = sol(s, c.d), pente = borne((sol(s + .6, c.d) - sol(s - .6, c.d)) / 1.2, -.7, .7), devers = sf.bois ? 0 : (sol(s, c.d + .5) - sol(s, c.d - .5));
  let mu = c.mu = adherence(c, sf, meteo); const air = c.h > 0 || c.vy > 0, escalier = PONT.actif && ecart(s, PONT.a) > 0 && ecart(s, PONT.b) < 0;
  if (piste && !sf.bois && (sf.dur || 0) < .3) { const k = casePiste(s, c.d), u = piste[k]; if (k !== c.case) { c.case = k; piste[k] = Math.min(1, u + .034 * (.35 + .65 * meteo.humide) * (c.etat === 'velo' ? 1 : .6)); } c.usure = u; sf.boue = borne(sf.boue + u * mix(.10, .42, meteo.humide) * (1 - sf.sable), 0, 1); }
  c.pente = pente; c.sf = sf; c.sprinte = c.etat === 'velo' && e.sprint && !c.vide; const glu = gras(sf, meteo); c.dir += (e.dir - c.dir) * Math.min(1, dt * 9);
  let P = 0, masse = 84 + c.boueVelo * 3;
  c.t = Math.max(0, c.t - dt); c.trebuche = Math.max(0, (c.trebuche || 0) - dt);

  /* --- gestes --- */
  if (c.etat === 'velo') {
    if (e.sauter && !air && c.v > 2) { // l'appel dépend du sol, de l'élan, du poids de boue et de la fraîcheur
      const elan = lisse(2.4, 5.6, c.v); c.vy = REGLAGES.saut * (1 - .30 * glu) * (.80 + .20 * elan) * (1 - .10 * c.boueVelo) * (c.reserve > 900 ? 1 : .88) * (1 + q01(c, 'saut') * .05); c.reserve -= 420; c.stats.sauts++; dire(c, 'saut'); if (glu > .5 && c.v > 3) c.glisse = Math.min(.36, c.glisse + (glu - .4) * (.25 + Math.abs(c.dir) * .35)); }
    if (e.descendre && !air) {
      const p = prochain(s), bon = p.dist > c.v * .5 + .4 && p.dist < c.v * .5 + 5.5;
      c.etat = 'descend'; c.t = .5; if (c.v > 8) c.v *= .8; if (!bon) c.v *= .85;
      if (bon) c.stats.parfaits++;
      dire(c, bon ? 'parfait' : 'geste', bon ? 'Descente parfaite' : p.dist < c.v * .5 + .4 ? 'Descente trop tardive' : sf.sable > .5 ? 'À pied dans le sable' : pente > .1 ? 'À pied dans la montée' : 'Descente trop tôt');
    }
    if (e.changer && auStand(c)) {
      if (c.d > .2) { c.etat = 'changement'; c.t = 3; dire(c, 'geste', 'Changement de vélo'); } else dire(c, 'rate', 'Serre à droite pour le stand');
    }
  } else if (c.etat === 'descend' && c.t <= 0) c.etat = 'pied';
  else if (c.etat === 'pied' || c.etat === 'epaule') {
    if (e.porter && c.t <= 0) { c.etat = c.etat === 'pied' ? 'epaule' : 'pied'; c.t = .35; dire(c, 'porter'); }
    else if (e.descendre && c.t <= 0) {
      let der = 99; for (const g of GROUPES) { const q = ecart(s, g.b); if (q > 0) der = Math.min(der, q); }
      c.bonMonte = der < 6 && !escalier; c.t = c.etat === 'epaule' ? .6 : .45; c.etat = 'remonte';
    } else if (e.changer && auStand(c)) { c.etat = 'changement'; c.t = 2.4; dire(c, 'geste', 'Changement de vélo'); }
  } else if (c.etat === 'remonte' && c.t <= 0) {
    c.etat = 'velo'; if (c.bonMonte) { c.v = Math.max(c.v, 3.4); c.stats.parfaits++; dire(c, 'parfait', 'Remontée parfaite'); }
  } else if (c.etat === 'chute' && c.t <= 0) { c.etat = 'remonte'; c.t = .6; c.bonMonte = false; c.d = borne(c.d, -LARGEUR + .4, LARGEUR - .4); c.psi = 0; }
  else if (c.etat === 'changement' && c.t <= 0) { c.etat = 'remonte'; c.t = .45; c.bonMonte = false; c.boueVelo = 0; c.creve = false; c.chaine = 0; dire(c, 'parfait', 'Vélo propre !'); }

  /* --- équilibre dans le sable : le vélo bascule d'un côté, on le rattrape avec gauche et droite --- */
  if (c.etat === 'velo' && sf.sable > .35 && !air && c.v > .9) {
    const E = REGLAGES.equilibre, trace = Math.abs(c.d - orniere(s)) < .42, adr = q01(c, 'sable'), lent = 1 - lisse(1.8, 5, c.v), courbe = lisse(.015, .09, Math.abs(L.k));
    c.vague = (c.vague || 0) + ((Math.random() - .5) * 9 - (c.vague || 0) * 1.6) * dt; if (!c.sableT) { c.sableT = .01; c.eqv = (Math.random() < .5 ? -1 : 1) * .45; } c.sableT += dt;
    const u = e.corr ?? e.dir; c.eqv += (c.eq * E.chute * E.chute * aideDe(c).sable * (trace ? 1 : 1.4) * (1 + lent * .5) * (1 - .45 * courbe) + c.vague * E.secousse * (trace ? .75 : 1.25) * (1 - .55 * courbe) + u * E.prise * (1 + adr * .2)) * dt; c.eqv *= 1 - Math.min(.5, dt * (1.5 + adr * .5)); c.eq += c.eqv * dt; c.psi += c.eq * .06 * dt; c.d += (orniere(s) - c.d) * (trace ? .8 : .3) * dt; c.psi *= 1 - (trace ? 1.6 : .9) * dt;
    if (Math.abs(c.eq) > 1) { const vite = c.v > 3.6 && Math.random() < .62; c.dirC = Math.sign(c.eq); c.cote = c.dirC; c.eq = c.eqv = 0; if (vite) { chute(c, 'Planté dans le sable'); c.cote = c.dirC; } else { c.etat = 'descend'; c.t = .35; c.v *= .45; dire(c, 'rate', 'Pied à terre dans le sable'); } }
  } else { c.sableT = 0; const k = Math.exp(-dt * 4); c.eq *= k; c.eqv *= k; }
  if (sf.sable > .35 && c.etat === 'velo') mu *= .92;

  /* --- mouvement --- */
  if (c.reserve <= 0) c.vide = 1; else if (c.reserve > REGLAGES.reserve * .07) c.vide = 0; const frais = c.vide ? .88 : 1, forme = c.seuil * (1 - borne(c.travail / (1.15e6 * (1 + q01(c, 'endurance') * .5)), 0, .07));
  if (c.etat === 'velo') {
    P = air || c.chaine > 0 ? 0 : (e.sprint && !c.vide ? 2.5 : borne(e.pedale, 0, 1) * 1.25) * forme; if (c.vide) P = Math.min(P, forme * frais);
    if (c.chaine > 0 && c.v < 3) { c.chaine -= dt; if (c.chaine <= 0) dire(c, 'geste', 'Chaîne remise'); }
    const bonneLigne = Math.abs(c.d - orniere(s)) < .45;
    let crr = mix(.019, .072, sf.boue) * (bonneLigne ? .8 : 1); if (sf.bois) crr = .008; if (FICHE.decor === 'plage') crr = mix(Math.max(crr, .036), crr, sf.dur); crr = mix(crr, FICHE.decor === 'plage' ? .021 : .009, sf.dur);
    crr *= 1 - q01(c, 'boue') * .10 * sf.boue; crr = mix(crr, (bonneLigne ? .092 : .148) * (1 - q01(c, 'sable') * .10) + Math.abs(c.dir) * .008 + Math.abs(c.eq) * .03, sf.sable) + meteo.neige * .012 * (1 - sf.bois);
    crr *= PNEUS[c.pneu].roule * (1 + (c.pression - 1.75) * mix(-.28, .22, sf.boue + sf.sable)) * (1 + c.boueVelo * .22) * (c.creve ? 1.9 : 1);
    const v = Math.max(c.v, 1.6), motrice = Math.min(P / v, mu * masse * G * .62);
    if (P / v > mu * masse * G * .62 + 20) c.patine = .2; else c.patine = Math.max(0, (c.patine || 0) - dt);
    let a = (motrice - .25 * (1 - (c.abri || 0) * .3) * c.v * c.v - (air ? 0 : crr * masse * G)) / masse - (air ? 0 : G * pente / Math.hypot(1, pente));
    a -= air ? 0 : borne(e.frein, 0, 1) * Math.min(mu * G * .8, 5.5);
    if (escalier) a = Math.min(a, (0.5 - c.v) * 6);
    c.v = Math.max(0, c.v + a * dt); c.pedalier += air || P < 5 ? 0 : dt * mix(6.5, 10.5, borne(P / (forme * 1.6), 0, 1));
    if (c.v < .7 && P > 0 && !escalier) c.v = Math.min(.9, c.v + dt);       // on pousse du pied pour repartir
  } else if (c.etat === 'chute') c.v = Math.max(0, c.v - 7 * dt);
  else {
    const eff = Math.max(e.pedale, e.sprint ? 1 : 0); P = (e.sprint && !c.vide ? 1.7 : .55 + eff * .6) * forme;
    let vm = (c.etat === 'changement' ? 2.2 : c.etat === 'epaule' ? 3.7 : 4) * mix(.55, 1, eff) * (e.sprint && !c.vide ? 1.18 : 1) * frais;
    vm *= 1 + q01(c, 'pied') * .09; const ep = c.etat === 'epaule'; vm *= 1 / (1 + (ep ? 2.1 : 3.0) * Math.max(0, pente)) * (1 - (ep ? .10 : .26) * sf.boue) * (1 - (ep ? .08 : .27) * sf.sable) * (c.trebuche > 0 ? .3 : 1);
    if (escalier) vm *= c.etat === 'epaule' ? 1.25 : .55;
    if (c.etat === 'descend' || c.etat === 'remonte') vm = Math.max(vm, 3.2);
    c.v += borne(vm - c.v, -(c.etat === 'descend' ? .8 : 2.4) * dt, 4 * dt); c.foulee += c.v * dt * 2.3;
  }
  /* --- direction : guidon, force centrifuge, dévers --- */
  const incl = Math.abs(devers), aMax = Math.max(1.1, mu * G * .82 - incl * 3.4), v = Math.max(c.v, .5), ornier = lisse(.2, .6, sf.sable) * (c.etat === 'velo' ? 1 : 0), suit = e.assist ? 1 : ornier, aide = L.k * c.v * suit;   // seul le sable (et les adversaires) suit la courbe : ailleurs, le joueur dirige lui-même
  if (c.etat !== 'chute') {
    /* dans le sable la roue suit la trace toute seule : gauche et droite ne servent plus qu'à tenir debout */
    const voulu = aide + c.dir * (1 - .95 * ornier) * (e.assist ? Math.min(1.5, aMax * 1.05 / v) : c.etat === 'velo' ? Math.min(1.45, aMax * (aideDe(c).angle || 1.25) / v) : 1.7), lim = (air ? .15 : aMax) / v, lacet = c.etat === 'velo' ? borne(voulu, -lim, lim) : voulu;
    c.psi += (lacet - L.k * c.v * Math.cos(c.psi)) * dt; c.psi -= c.psi * (Math.abs(c.dir) < .12 ? 2.2 : .5) * suit * dt; c.psi = borne(c.psi, -1.2, 1.2);
    c.penche += (borne(lacet * c.v / G, -.65, .65) - c.penche) * Math.min(1, dt * 8);
    if (c.etat === 'velo' && !air) {
      const abus = sf.sable > .35 ? -1 : Math.abs(voulu) * v / (aMax * (1 - REGLAGES.plaques * aideDe(c).plaque * plaque(s, c.d) * (.60 + .40 * glu) * (1 - q01(c, 'technique') * .22))) - (e.assist ? .985 : 1.05) + (Math.abs(voulu) * v > aMax * .6 ? borne(e.frein, 0, 1) * .16 + (e.sprint ? .10 : 0) : 0);
      c.glisse = borne(c.glisse + (abus > 0 ? borne(abus, 0, .6) * REGLAGES.derapage * aideDe(c).derape : -1.25) * dt, 0, 1); c.averti = Math.max(0, (c.averti || 0) - dt);
      /* les adversaires aussi entrent parfois trop fort dans un virage : souvent rattrapé, parfois non */
      if (e.assist && c.glisse < .2 && sf.sable < .3 && Math.abs(L.k) * v * v > aMax * .42 && Math.random() < dt * REGLAGES.faute * (1 + glu) * (1 - q01(c, 'technique') * .5)) { if (Math.random() < .42) chute(c, 'Perte d’adhérence'); else c.glisse = .42; }
      if (c.glisse > .24) { c.v *= 1 - c.glisse * .30 * dt; if (!c.averti) { c.averti = 5; dire(c, 'derape', c.moi ? 'Ça glisse ! Redresse' : ''); } }
      const der = Math.max(0, incl - .115 - mu * .10) * (1 + 2.4 * borne(e.frein, 0, 1) + (Math.sign(c.dir) === -Math.sign(devers) ? Math.abs(c.dir) * .9 : 0)) * lisse(2, 5, c.v); c.derive = der; c.glisse = borne(c.glisse + der * 1.6 * (1 - q01(c, 'technique') * .3) * dt, 0, 1);
      if (c.glisse > .54 && c.v > 3.2) chute(c, der > .05 ? 'Glissade dans le dévers' : 'Perte d’adhérence');
    }
  }
  const latGlisse = air ? 0 : -devers * (1.2 - mu) * (c.etat === 'velo' ? 3.6 + 3.2 * borne(e.frein, 0, 1) + c.glisse * 5 : 1.2) * lisse(.5, 3, c.v);
  c.d += (Math.sin(c.psi) * c.v + latGlisse) * dt;
  const avance = Math.cos(c.psi) * c.v * dt / Math.max(.5, 1 - c.d * L.k);
  const bord = LARGEUR - (sf.bois ? .35 : .12);
  c.colleB = Math.max(0, (c.colleB || 0) - dt); c.frotte = c.colleB > 0 && c.v > 3.6 && c.etat === "velo" ? (c.frotte || 0) + dt * c.v / 7 : Math.max(0, (c.frotte || 0) - dt * 2);
  if (Math.abs(c.d) > bord) { c.d = borne(c.d, -bord, bord); c.touche = Math.max(0, (c.touche || 0) - dt); const choque = c.v * Math.sin(Math.min(1.5, Math.abs(c.psi))) * (Math.sign(c.psi) === Math.sign(c.d) ? 1 : 0) / (aideDe(c).bord || 1), appuie = Math.sign(c.dir) === Math.sign(c.d) && Math.abs(c.dir) > .45 && c.v > 3.8; c.colleB = appuie ? .6 : 0;
    if (!e.assist && c.etat === 'velo' && (choque > 3.1 || choque > 2.1 && Math.random() < (choque - 2.1) * .7 || c.frotte > .55 * (aideDe(c).bord || 1))) { const f = c.frotte > .55 * (aideDe(c).bord || 1); c.frotte = c.colleB = 0; c.touche = 1.2; c.dir = Math.sign(c.d); chute(c, f ? 'Guidon accroché dans la barrière' : 'Dans la barrière !'); c.barriere = 1; c.v *= .3; c.psi = 0; c.d -= Math.sign(c.d) * .25; }
    else if (Math.abs(c.psi) > .28 && c.v > 5 && !c.touche) { c.touche = 1.2; c.v *= Math.abs(c.psi) > .6 ? .55 : .75; dire(c, 'rate', 'Dans les rubalises'); } else c.v *= 1 - .7 * dt; if (Math.sign(c.psi) === Math.sign(c.d)) c.psi *= .2; }
  /* --- saut --- */
  if (air) { c.vy -= G * dt; c.h += c.vy * dt; if (c.h <= 0) { c.h = 0; if (c.vy < -2) { dire(c, 'choc'); if (c.v > 4.5 && (Math.abs(c.psi) > .62 || Math.abs(c.dir) > .8 && Math.random() < .04 + glu * .32)) chute(c, 'Réception ratée'); else if (glu > .5) c.glisse = Math.min(.38, c.glisse + (glu - .4) * .22); } c.vy = 0; } }
  /* --- obstacles franchis --- */
  for (const o of OBSTACLES) if (o.h) { const q = ecart(o.s, s); if (q >= 0 && q < avance) {
    if (c.etat === 'velo') { if (c.h + .13 < o.h) { if (o.type === 'tronc' && c.v < 3) { c.v *= .3; dire(c, 'choc'); } else if (o.type === 'planche' && c.h + .13 > o.h - .10) { c.v *= .5; c.glisse = Math.min(.40, c.glisse + .22); choc(c, 1.2, meteo); dire(c, 'rate', 'Roue arrière accrochée'); } else { choc(c, 2, meteo); chute(c, 'Obstacle accroché'); } } else { c.stats.reussis = (c.stats.reussis || 0) + 1; dire(c, 'parfait', 'Saut réussi'); } }
    else if (c.etat === 'descend' || c.etat === 'remonte') trebuche(c, 'Pied accroché');
    else if (c.etat === 'pied') trebuche(c, 'Porte le vélo !');
  } }
  if (c.etat === 'velo' && c.v > 6 && !air && Math.random() < dt * .02 * (sf.boue + .3)) choc(c, .5, meteo);
  if (c.etat === 'velo' && !air && c.v > 3.6 && s - DEPART > 60 && !c.fini) {   // l'obstacle que personne n'a vu
    const risque = REGLAGES.imprevu * aideDe(c).imprevu * dt * (1 + .35 * meteo.humide + .3 * meteo.neige) * (1 - q01(c, 'technique') * .35); c.repit = Math.max(0, (c.repit || 0) - dt);
    if (!c.repit && Math.random() < risque * 2.6) { c.repit = 40; const mots = sf.bois ? 'Planche mouillée' : sf.dur > .5 ? 'Pavé descellé' : sf.sable > .35 ? 'Trou dans le sable' : meteo.neige && Math.random() < .5 ? 'Plaque de glace' : sf.boue > .5 ? 'Trou caché dans la boue' : (FICHE.decor === 'plage' ? ['Bois flotté sous le sable', 'Coquillages', 'Ornière cachée'] : FICHE.decor === 'lyon' ? ['Gravier qui roule', 'Bouteille oubliée', 'Trou dans le gravier'] : ['Pierre cachée', 'Racine invisible', 'Trou dans l’herbe'])[Math.floor(Math.random() * 3)];
      if (Math.random() < .385) { c.dir = Math.random() - .5; chute(c, mots + ' !'); } else { c.v *= .78; c.glisse = Math.min(.36, c.glisse + .2); choc(c, .8, meteo); dire(c, 'rate', mots + ', rattrapé !'); } } }
  c.dist += avance; c.stats.vmax = Math.max(c.stats.vmax, c.v);
  /* --- corps et matériel --- */
  c.boueVelo = Math.min(1, c.boueVelo + sf.boue ** 2 * c.v * dt * .0014 * (c.etat === 'epaule' ? 0 : 1) * mix(.3, 1.3, meteo.humide));
  c.boueCorps = Math.min(1, c.boueCorps + sf.boue * c.v * dt * .0008 * mix(.2, 1.6, meteo.humide));
  c.reserve = borne(c.reserve + (P > forme ? forme - P : (1.12 * forme - P) * REGLAGES.recup * aideDe(c).recup * (1 + q01(c, 'endurance') * .15)) * dt, 0, REGLAGES.reserve); c.travail += P * dt; c.P += (P - c.P) * Math.min(1, dt * 5);
  const cible = 112 + 78 * borne(P / forme * .8 + (1 - c.reserve / REGLAGES.reserve) * .25, 0, 1.05); c.fc += (cible - c.fc) * dt / (cible > c.fc ? 14 : 26);
}
function choc(c, force, meteo) {
  dire(c, 'choc');
  if (!c.creve && Math.random() < force * borne(1.75 - c.pression, 0, .6) * .16) { c.creve = true; dire(c, 'rate', 'Crevaison ! Va au stand'); }
  else if (c.chaine <= 0 && Math.random() < force * (.006 + c.boueVelo * .06)) { c.chaine = 2; dire(c, 'rate', 'Déraillement ! Ralentis pour remettre la chaîne'); }
}

/* ---- décisions des adversaires ---- */
export function piloter(c, dt, meteo, tous) {
  const e = { assist: true, pedale: .80, frein: 0, dir: 0, sprint: false, sauter: false, descendre: false, porter: false, changer: false }, s = c.dist, parcouru = c.dist - DEPART;
  if (c.reaction > 0) { c.reaction -= dt; return { ...e, pedale: 0 }; }
  // vitesse possible dans les virages à venir
  let vmax = 20, serre = 0; const am = (c.mu || .6) * 9.81 * .8 * (c.prudence || .9);
  for (let q = 0; q < 26; q += 2) { const k = Math.abs(lieu(s + q).k); if (q < 10) serre = Math.max(serre, k); if (k > .01) vmax = Math.min(vmax, Math.sqrt(am / k + 2 * 2.6 * q)); }
  if (TIR.actif && TIR.pret) { const q = ecart(TIR.s, s); if (q > 0 && q < 24) vmax = Math.min(vmax, 2.6 + q * .32); } { const p = prochain(s); if (p.g?.nom === 'Planches' && p.dist < 16) vmax = Math.min(vmax, 7.3 + p.dist * .12); }
  if (c.glisse > .2) { vmax = Math.min(vmax, c.v); } if (c.derive > .01) vmax = Math.min(vmax, Math.max(3, c.v - .3));
  // trafic : dans les passages étroits on ne double pas, on freine, et l'accordéon s'étire
  const etroit = lisse(.035, .09, serre), presse = (c.colle || 0) > 1.4, larg = presse ? .62 : mix(1.05, .74, etroit); let devant = null, dq = 99;
  for (const o of tous) if (o !== c && !o.fini) { const q = o.dist - s; if (q > .2 && q < 9 && Math.abs(o.d - c.d) < larg && q < dq) { dq = q; devant = o; } }
  if (devant && c.etat === 'velo') { const garde = 1.5 + c.v * (.10 + etroit * .16); if (dq < garde + Math.max(0, c.v - devant.v) * .7) { const libre = vmax; vmax = Math.min(vmax, Math.max(1.2, devant.v + (dq - garde) * .9)); if (libre > devant.v + .5 && devant.etat === 'velo') c.gene = devant; else c.gene = null; } else if (!presse) c.gene = null; } else if (!presse) c.gene = null;
  // bloqué derrière plus lent que soi : on s'écarte et on relance pour doubler
  c.colle = c.gene ? Math.min(4, (c.colle || 0) + dt) : Math.max(0, (c.colle || 0) - dt * .8);
  if (c.v > vmax) { e.pedale = 0; e.frein = borne((c.v - vmax) * .8, .1, c.derive > .01 ? .25 : 1); }
  const part = c.reserve / REGLAGES.reserve, reste = arrivee() - c.dist, dep = q01(c, 'depart');
  if (part > .35 && (c.pente > .06 || (c.v < 4.5 && c.v < vmax - 1))) e.pedale = 1; if (c.pente < -.08 && c.v > 3.5) e.pedale = 0;
  // départ à bloc, puis chacun trouve son rythme en un demi-tour
  if (parcouru < 420 && e.pedale > .5) e.pedale = Math.max(e.pedale, .74 + (.17 + dep * .07) * (1 - lisse(200, 420, parcouru)));
  // relances en sortie de virage, attaques et retours sur le coureur de devant
  c.souffle = Math.max(0, (c.souffle || 0) - dt); c.elan = Math.max(0, (c.elan || 0) - dt); const libre = !devant || dq > 4;
  if (!c.souffle && parcouru > 90 && c.etat === 'velo' && libre && vmax - c.v > 2.4 && part > .42 && c.pente > -.05 && !dansSable(s)) { c.elan = 1.4 + Math.random() * 1.8; c.souffle = 7 + Math.random() * 9; }
  else if (!c.souffle && part > .86 && Math.random() < dt * .06) { c.elan = 4 + Math.random() * 4; c.souffle = 22; }
  if (c.elan && part > .18 && c.v < vmax - .6) e.sprint = true; else if (part > .6 && e.pedale > .5) e.pedale = Math.min(1, e.pedale + .14);
  if ((reste < 160 && part > .05) || (parcouru < 55 + dep * 30 && part > .5 - dep * .15)) e.sprint = c.v < vmax;
  // trajectoire et dépassements
  let but = borne(orniere(s + 5) + (c.voie || 0) * (1 - etroit * .6) * (dansSable(s + 4) ? .12 : 1), -1.8, 1.8);
  for (const o of tous) if (o !== c) { const q = o.dist - c.dist, tombe = o.etat === 'chute'; if (q > -.8 && q < (tombe ? 9 : 5) && Math.abs(o.d - c.d) < .75 && (o.v < c.v + .3 || q < 1.6)) but = o.d > 0 ? o.d - 1.15 : o.d + 1.15; }
  if (presse && c.gene && c.gene.dist - s > -.6 && !dansSable(s)) { const g = c.gene; if (!c.cotePasse || c.passe !== g) { c.passe = g; const pris = k => tous.filter(o => o !== c && o !== g && Math.abs(o.dist - g.dist) < 3 && Math.abs(o.d - (g.d + k * 1.1)) < .6).length + (Math.abs(g.d + k * 1.1) > LARGEUR - .35 ? 3 : 0); c.cotePasse = pris(1) === pris(-1) ? (g.d > 0 ? -1 : 1) : pris(1) < pris(-1) ? 1 : -1; } but = borne(g.d + c.cotePasse * 1.1, -LARGEUR + .35, LARGEUR - .35); if (part > .12 && c.v < vmax && etroit < .7) e.pedale = 1; if (part > .35 && c.v < vmax - .5 && etroit < .4) e.sprint = true; }
  if ((c.creve || c.boueVelo > .8) && ecart(STAND.a, s) < 25 && ecart(s, STAND.b) < 0) { but = 1.5; if (auStand(c) && c.d > .3) e.changer = true; }
  c.but = c.but === undefined ? but : c.but + (but - c.but) * Math.min(1, dt * 1.8); const vis = borne((c.but - c.d) * .32 - c.psi * 2.1, -1, 1); c.vis = (c.vis || 0) + (vis - (c.vis || 0)) * Math.min(1, dt * 5); e.dir = c.vis;
  // équilibre dans le sable : plus ou moins adroit
  { const a = q01(c, 'sable'), vise = -(c.eq * (1.9 + a * .7) + c.eqv * (.75 + a * .35)); c.corr = (c.corr || 0) + (borne(vise, -1, 1) - (c.corr || 0)) * Math.min(1, dt * (4.2 + a * 2.6)); e.corr = c.corr; }
  // gestes
  const p = prochain(s), g = dansGroupe(s);
  if (c.etat === 'velo') {
    const o = OBSTACLES.find(o => { const q = ecart(o.s, s); return o.h && q > 0 && q < 9; }), od = o ? ecart(o.s, s) : 99;
    // planches : on ne saute que si la voie est libre, le sol assez ferme et l'élan suffisant
    if (p.g && p.dist < 13 && c.choixPour !== p.g.a + Math.floor(s / LONG) * 1e4) {
      c.choixPour = p.g.a + Math.floor(s / LONG) * 1e4; const glu = gras(c.sf || surface(s, meteo), meteo), gene = tous.some(x => { const q = x.dist - s; return x !== c && q > .3 && q < 12 && Math.abs(x.d - c.d) < 1 && (x.v < c.v - .6 || x.etat !== 'velo' || q < 3.2 + c.v * .3); });
      const vaut = (c.q?.saut ?? 80) - glu * 42 - (c.boueVelo * 10) - (1 - part) * 8 + (Math.random() - .5) * 8; c.saute = p.g.nom === 'Tronc' || (p.g.nom === 'Planches' && !gene && c.v > 4.6 && vaut > 67); c.fauteSaut = c.saute && p.g.nom === 'Planches' && Math.random() < borne((92 - vaut) * .005, .01, .10) ? 1 : 0;
    }
    const bloque = c.saute && p.g?.nom === 'Planches' && p.dist > 4 && devant && dq < 5 && devant.etat !== 'velo'; if (bloque) c.saute = false;
    if (o && c.saute && c.v > 3) { if (od < c.v * (c.fauteSaut ? .13 : .29) + .1 && !c.h && c.vy <= 0) e.sauter = true; }
    else if (p.g && p.dist < c.v * .5 + 1.2 + c.marge && p.g.nom !== 'Tronc') e.descendre = true;
    else if (p.g && p.g.nom === 'Tronc' && p.dist < 9 && !c.saute) c.saute = true;
    else if (g && g.nom === 'Escalier') e.descendre = true;
    else if (c.v < 2.4 && (c.sf?.sable > .5 || c.pente > .14 || c.v < 1.5 && c.sf?.boue > .5 && c.pente > .05 && c.chaine <= 0)) e.descendre = true;   // trop lent : on finit en courant
    else if (dansSable(s) && !dansSable(s - 2.5, 0) && (c.q?.pied ?? 80) > (c.q?.sable ?? 80) + 4 && c.v < 5.2) e.descendre = true;
  } else if (c.etat === 'pied' || c.etat === 'epaule') {
    e.pedale = .8; const besoin = g || p.dist < 7 && p.g.nom !== 'Tronc', sable = c.sf.sable > .5 || c.pente > .1;
    if ((besoin || sable) && c.etat === 'pied') e.porter = true;
    if (!besoin && !sable) { let der = 99; for (const q of GROUPES) { const r = ecart(s, q.b); if (r > 0) der = Math.min(der, r); } if (der > .7 + c.marge * .5) e.descendre = true; }
  }
  return e;
}
// Contacts et abri entre coureurs
export function contacts(tous, dt = 1 / 60) {
  for (const a of tous) { a.abri = 0; a.heurt = Math.max(0, (a.heurt || 0) - dt); for (const b of tous) if (a !== b) { const q = b.dist - a.dist, l = b.d - a.d;
    if (q > 1 && q < 5 && Math.abs(l) < .8) a.abri = Math.max(a.abri, 1 - (q - 1) / 4);
    // un coureur à terre bloque le passage
    if (b.etat === 'chute' && b.t > .5 && q > 0 && q < 1.1 && Math.abs(l) < .55 && a.etat !== 'chute' && !a.h) { if (a.etat === 'velo' && a.v > 4.2 && !a.heurt) { a.heurt = 3; if (Math.random() < .55) chute(a, 'Pris dans la chute'); else { a.v *= .35; dire(a, 'choc'); } } else a.v = Math.min(a.v, 1.6); a.d = borne(a.d - Math.sign(l || 1) * .6 * dt * 3, -LARGEUR + .15, LARGEUR - .15); }
    if (Math.abs(q) < 1.5 && Math.abs(l) < .55 && a.etat !== 'chute' && b.etat !== 'chute' && Math.abs(a.h - b.h) < .3) {
      const f = (.55 - Math.abs(l)) * 7 * dt * (l === 0 ? (a.i < b.i ? 1 : -1) : -Math.sign(l)); a.d = borne(a.d + f, -LARGEUR + .15, LARGEUR - .15); const dv = a.v - b.v;
      if (q > .35 && dv > 0) { if (dv > 2.4 && a.etat === 'velo' && !a.heurt) { a.heurt = 1.6; dire(a, 'choc'); if (dv > 3.8 && Math.random() < .5) chute(a, 'Accrochage'); else { a.v = mix(a.v, b.v, .8); a.glisse = Math.min(.4, a.glisse + .12); } } else a.v = mix(a.v, b.v, Math.min(1, 5 * dt)); }
      // coup d'épaule : celui qui appuie gagne la ligne, l'autre perd un peu d'élan
      if (Math.abs(q) < 1 && Math.sign(b.dir) === -Math.sign(l) && Math.abs(b.dir) > .6 && Math.abs(b.psi) > .12) { a.d = borne(a.d - Math.sign(l) * .9 * dt, -LARGEUR + .15, LARGEUR - .15); a.v *= 1 - .25 * dt; if (Math.abs(b.psi) > .42 && b.v > 6 && !a.heurt && a.etat === 'velo') { a.heurt = 2; dire(a, 'choc'); if (Math.random() < .35) chute(a, 'Accrochage'); } }
    } } }
}
export function classement(tous) { return tous.slice().sort((a, b) => a.out || b.out ? (a.out || 0) - (b.out || 0) : a.fini && b.fini ? a.fini - b.fini : a.fini ? -1 : b.fini ? 1 : b.dist - a.dist); }
export function creerCourse(niveau, choix, meteo) {
  const f = REGLAGES.niveaux[niveau] * (REGLAGES.categories[choix.cat] || REGLAGES.categories.elite)[choix.grille ? 'coupe' : 'libre'], tous = [], { grille, fiches, cat, ...moiO } = choix, liste = fiches || VEDETTES.slice(0, REGLAGES.adversaires).map(([nom, q, style], i) => ({ id: i < 13 ? i : i + 1, cle: nom, nom, q, style })), rang = n => grille ? Math.max(0, grille.indexOf(n)) : undefined;
  for (const fiche of liste) { const { nom, q, style, cle, id: k } = fiche, forme = 1 + (Math.random() - .5) * .085;
    tous.push(coureur(k, { nom, cle, fiche: fiches ? fiche : null, q, style, place: grille ? rang(cle) : fiche.rang, seuil: REGLAGES.seuil * f * forme * (.80 + (q.puissance > 70 ? .0082 : .0055) * (q.puissance - 70)), prudence: .70 + (q.technique - 70) / 30 * .14 + Math.random() * .05, marge: Math.random() * (1.9 - (q.technique - 70) / 30), voie: (Math.random() - .5) * 1.2, reaction: borne(.34 - (q.depart - 80) * .012 + Math.random() * .22 + (Math.random() < .06 ? .7 : 0), .03, 1.2), pneu: meteo.humide > .4 ? 'boue' : 'inter', pression: meteo.humide > .4 ? 1.6 : 1.75 })); }
  const moi = coureur(moiO.fiche?.id ?? 13, { nom: 'Toi', cle: 'Toi', moi: true, q: Q(80, 80, 80, 80, 80, 80, 80, 80), style: 'À toi de jouer', place: rang('Toi') ?? moiO.fiche?.rang, aide: REGLAGES.aides[niveau], ...moiO }); if (moiO.q) moi.seuil = REGLAGES.seuil * (.905 + (moi.q.puissance - 74) * .0055); tous.push(moi);
  return { tous, moi, t: 0, meteo, depart: 4, fini: false, piste: new Float32Array(nbCases() * BANDES) };
}
export function pasCourse(j, dt, cmd, auto) {
  if (j.depart > 0) { j.depart -= dt; if (j.depart > 0) return; }
  j.t += dt;
  if (j.elim) pasElim(j, dt); if (j.tir) glisser(j.t, j.niveau); j.demo = auto;
  for (const c of j.tous) {
    if (c.out) { if (j.t - c.outT > 2.6) { if (!c.parti) { c.parti = 1; c.dist -= 5e4; } continue; } avancer(c, dt, { assist: true, pedale: 0, frein: .6, dir: 0 }, j.meteo, null); continue; }
    if (c.etat === 'tir') { pasTir(c, dt, c.moi && !auto ? cmd : {}, j); continue; }
    if (c.attend) { c.attend = 0; if (!entrerTir(c, j.tous)) continue; else continue; }
    const av0 = c.dist; let e = c.moi && !auto && !c.fini ? cmd : piloter(c, dt, j.meteo, j.tous); if (c.fini) e = { ...e, pedale: .25, sprint: false };
    const t0 = tour(c); avancer(c, dt, e, j.meteo, j.piste); if (tour(c) > t0) c.stats.tours.push(j.t);
    if (j.tir && !c.fini && c.etat !== 'chute' && passeTir(av0, c.dist)) entrerTir(c, j.tous);
    if (!c.fini && c.dist >= arrivee()) { c.premier = !j.tous.some(o => o.fini); c.fini = j.t; if (c.moi) j.fini = true; }
  }
  contacts(j.elim || j.tir ? j.tous.filter(c => !c.out && c.etat !== 'tir') : j.tous, dt);
}
