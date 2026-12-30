// VIVIERS : les coureurs des catégories régionale et nationale. L'élite vient de physique.js. Noms inventés, notes fictives et modifiables.
const h = (i, j) => { const s = Math.sin(i * 91.7 + j * 47.3) * 43758.5453; return s - Math.floor(s); };
const K = ['puissance', 'depart', 'endurance', 'saut', 'sable', 'boue', 'pied', 'technique'];
const T = { clair: '#ffffff', rose: '#fff0ea', hale: '#ecd9c6', mat: '#c9b6a2', brun: '#8f7f70', fonce: '#544b44' }, C = { noir: '#16100d', brun: '#33241a', chatain: '#5a4029', clair: '#7a5230', blond: '#a98046', roux: '#a0562c', gris: '#77726c' };
/* nom, moyenne, points forts, point faible, style, taille, poids, équipe, visage de départ, cheveux, barbe, yeux, teint, lunettes, casque, vélo */
const REG = [
  ['A. Charbon-Ardent', 66, 'puissance endurance', 'sable', 'Ne lâche jamais l’affaire', 180, 71, 'trifouillis', 3, C.chatain, .35, 0, T.clair, 2, '', 'canyonne.2'],
  ['N. Malle-Poste', 66, 'endurance boue', 'saut', 'Livre toujours à l’heure', 182, 74, 'gadouille', 0, C.brun, .6, 1, T.clair, 4, 'lisse', 'bmce.0'],
  ['N. Dany-Selle', 65, 'technique depart', 'pied', 'Ne quitte jamais sa selle', 177, 68, 'trifouillis', 5, C.noir, .2, 0, T.hale, 1, 'ouvert', 'treck.1'],
  ['N. Double-Plateau', 65, 'sable technique', 'boue', 'Toujours sur la grosse plaque', 175, 66, 'rustine', 7, C.clair, .1, 2, T.rose, 3, '', 'specialise.0'],
  ['A. Houx-Vert', 65, 'boue pied', 'depart', 'Pique dans les sous-bois', 178, 67, 'rouille', 9, C.roux, .45, 2, T.rose, 5, 'aero', 'lapierrette.2'],
  ['T. École-Buisson', 64, 'saut technique', 'endurance', 'Prend toujours le chemin des écoliers', 174, 63, 'chambre', 10, C.blond, .05, 1, T.clair, 0, '', 'canondaille.0'],
  ['V. Tour-de-Roue', 64, 'depart sable', 'boue', 'Un tour d’avance dans la tête', 183, 76, 'pignon', 6, C.brun, .5, 0, T.hale, 2, 'aero', 'geant.0'],
  ['D. Bonnet-Haut', 64, 'pied endurance', 'saut', 'Chapeau bas dans les escaliers', 172, 64, 'gadouille', 8, C.noir, .75, 0, T.mat, 4, 'lisse', 'pinardello.0'],
  ['D. Gadoue', 64, 'boue puissance', 'technique', 'Plus c’est sale, mieux c’est', 173, 58, 'rouille', 2, C.chatain, .15, 0, T.clair, 1, 'ouvert', 'ridele.0'],
  ['T. Chaud-Devant', 63, 'depart puissance', 'endurance', 'Part à fond, finit cuit', 181, 73, 'chambre', 11, C.clair, .3, 1, T.clair, 5, '', 'cervelas.0'],
  ['S. Vin-Chaud', 63, 'endurance sable', 'depart', 'Meilleur en hiver', 179, 70, 'chambre', 12, C.clair, .55, 1, T.rose, 3, 'lisse', 'cervelas.3'],
  ['S. Verglas', 63, 'technique saut', 'puissance', 'Glisse comme personne', 176, 62, 'rustine', 15, C.blond, .1, 1, T.rose, 2, 'aero', 'treck.2'],
  ['A. Beau-Monde', 63, 'saut depart', 'boue', 'Détente de basketteur', 184, 74, 'pignon', 14, C.noir, .4, 0, T.fonce, 1, 'aero', 'bmce.2'],
  ['K. Sous-Bois', 62, 'boue technique', 'sable', 'Connaît chaque racine', 170, 65, 'rouille', 4, C.brun, .65, 0, T.hale, 0, 'ouvert', 'geant.2'],
  ['H. Le-Sabre', 62, 'pied saut', 'endurance', 'Tranchant dans les relances', 186, 72, 'trifouillis', 1, C.brun, .25, 2, T.clair, 4, '', 'canyonne.1'],
  ['U. La-Caillasse', 62, 'puissance boue', 'depart', 'Solide comme un pavé', 178, 80, 'pignon', 16, C.noir, .8, 0, T.mat, 5, 'lisse', 'ridele.2'],
];
const NAT = [
  ['J. du Beau-Vélo', 79, 'endurance technique', 'depart', 'Le maillot tricolore sur les épaules', 181, 67, 'tricolore', 3, C.chatain, .2, 1, T.clair, 0, '', 'lapierrette.0'],
  ['A. Sparadrap', 79, 'puissance pied', 'saut', 'Tombe, se relève, repart', 183, 70, 'decathlonne', 9, C.brun, .3, 0, T.clair, 2, '', 'canondaille.0'],
  ['L. du Beau-Temps', 78, 'boue endurance', 'sable', 'Paradoxalement meilleur sous la pluie', 176, 63, 'fdjeux', 15, C.clair, .15, 2, T.rose, 4, '', 'lapierrette.0'],
  ['T. Tomate', 77, 'depart saut', 'endurance', 'Rouge dès le premier tour', 179, 69, 'cofidix', 10, C.roux, .4, 1, T.rose, 1, '', 'pinardello.1'],
  ['M. Gros-Calibre', 77, 'puissance depart', 'technique', 'Part comme un boulet', 187, 79, 'total', 6, C.brun, .7, 0, T.hale, 3, '', 'bmce.1'],
  ['A. Bénit-Soit', 76, 'sable technique', 'pied', 'Trajectoires miraculeuses', 178, 66, 'hier', 1, C.noir, .5, 0, T.clair, 5, '', 'cervelas.0'],
  ['D. Menu-du-Jour', 76, 'endurance boue', 'saut', 'Copieux et régulier', 175, 67, 'auberge', 7, C.chatain, .6, 0, T.hale, 2, '', 'geant.3'],
  ['S. Chaîne-Sautée', 75, 'saut puissance', 'boue', 'Rapide quand la mécanique suit', 180, 71, 'racine', 11, C.noir, .35, 2, T.clair, 4, '', 'treck.0'],
  ['F. Double-Haie', 75, 'saut technique', 'sable', 'Franchit tout en deux temps', 174, 61, 'decathlonne', 12, C.brun, .1, 1, T.clair, 1, '', 'canondaille.1'],
  ['M. Crispe-Main', 74, 'technique boue', 'depart', 'Les doigts soudés aux cocottes', 171, 60, 'fdjeux', 4, C.blond, .05, 1, T.rose, 5, '', 'lapierrette.1'],
  ['R. Le-Landau', 74, 'depart sable', 'pied', 'Le plus jeune du peloton', 173, 59, 'cofidix', 14, C.clair, 0, 1, T.rose, 0, '', 'pinardello.3'],
  ['N. Bonhomme-Neige', 73, 'boue endurance', 'sable', 'Fond au soleil', 185, 78, 'auberge', 8, C.blond, .45, 1, T.rose, 3, '', 'geant.0'],
  ['J. Simone', 73, 'pied endurance', 'saut', 'Grimpe les talus en courant', 177, 62, 'hier', 5, C.noir, .55, 0, T.brun, 2, '', 'cervelas.2'],
  ['L. Bisou', 72, 'depart technique', 'boue', 'Embrasse souvent les piquets', 182, 68, 'racine', 2, C.chatain, .25, 2, T.clair, 4, '', 'treck.1'],
  ['V. Guidon-Fin', 72, 'technique sable', 'puissance', 'Passe là où les autres s’arrêtent', 169, 57, 'total', 16, C.brun, .15, 0, T.hale, 5, '', 'specialise.1'],
  ['Y. Terrain-Gras', 71, 'boue puissance', 'technique', 'Un tracteur à deux roues', 180, 82, 'auberge', 0, C.roux, .85, 0, T.rose, 1, '', 'ridele.1'],
];
const faire = (L, cat, i0, traits) => L.map(([nom, m, forts, faible, style, taille, poids, equipe, visage, cheveux, barbe, yeux, teint, lunettes, casque, velo], r) => {
  const id = i0 + r, q = {}; K.forEach((k, j) => q[k] = m + Math.round((h(id, j) - .5) * 7)); for (const k of forts.split(' ')) q[k] += 6; q[faible] -= 6; let e = m * 8 - K.reduce((a, k) => a + q[k], 0); for (let j = 0; e; j++) { q[K[j % 8]] += Math.sign(e); e -= Math.sign(e); }
  return { id, cat, rang: r, cle: nom, nom, q, style, taille, poids, equipe, casque, velo, visage, traits: Object.fromEntries(traits.map((k, j) => [k, h(id, j + 20) > .45 ? Math.round((h(id, j + 40) - .5) * 11) / 10 : 0])), cheveux, barbe, yeux, teint, lunettes: lunettes && Math.floor(h(id, 71) * 5) === 0 ? 6 : lunettes, monture: Math.floor(h(id, 63) * 5) };
});
export const regionaux = t => faire(REG, 'regional', 100, t), nationaux = t => faire(NAT, 'national', 200, t);
