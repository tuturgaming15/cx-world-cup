// VÉLOS : marques parodiques. Chaque cadre a sa propre géométrie, dans l'esprit des vélos de cyclo-cross et de gravel actuels.
/* peinture : 0 unie à touches, 1 bicolore, 2 dégradé, 3 mouchetée. Points [hauteur, profondeur] ; rayons [largeur, hauteur]. */
const sel = y => -.02 - .148 * (y - .285) / .53;   // axe du tube de selle
export const MARQUES = {
  canyonne: { nom: 'Canyonne', modele: 'Inflation CX', info: 'Tube du haut cassé vers la selle : facile à porter sur l’épaule.', logo: ['CANYONNE', '900', 1.5],
    tt: [[.846, sel(.846)], [.826, -.125], [.796, -.062], [.803, .06], [.819, .22], [.836, .383]], ttR: [[.014, .015], [.016, .020], [.016, .016], [.017, .016], [.018, .019], [.020, .026]], st: .845, ss: { y: .735, c: .012, r: [.0062, .0088] }, dtR: [[.030, .030], [.025, .029], [.024, .031]], carre: 3.4, fo: [.034, .046, .052], 
    col: [['Noir furtif', '#121316', '#3a3d42', 0], ['Blanc et gris', '#eef0f1', '#8d949b', 1], ['Bleu nuit', '#1b3f8f', '#e9edf4', 0], ['Rouge braise', '#a81722', '#16171b', 2]] },
  bmce: { nom: 'BMCé', modele: 'Caillus 01', info: 'Haubans très bas et tubes anguleux, taillés pour la vitesse.', logo: ['bmcé', '900', 1],
    tt: [[.806, sel(.806)], [.820, .08], [.846, .378]], ttR: [[.013, .020], [.014, .017], [.019, .024]], st: .826, ss: { y: .632, c: -.004, r: [.0062, .0125] }, dt: [[.285, -.02], [.468, .178], [.690, .404]], dtR: [[.030, .032], [.022, .040], [.021, .038]], stR: [[.028, .028], [.014, .033], [.0135, .026]], carre: 6, fo: [.038, .054, .058], foR: [[.013, .030], [.0085, .029], [.0075, .023], [.006, .011]],
    col: [['Rouge usine', '#d1121c', '#111215', 1], ['Noir carbone', '#0f1012', '#c4c8cc', 0], ['Vert acide', '#b8d41c', '#15171a', 0], ['Argent', '#b9bfc5', '#d1121c', 0]] },
  treck: { nom: 'Treck', modele: 'Bouhn', info: 'Lignes classiques et tube du haut légèrement bombé.', logo: ['TRECK', '900', 1.7],
    tt: [[.794, sel(.794) - .004], [.815, -.02], [.832, .16], [.838, .383]], ttR: [[.012, .015], [.018, .014], [.021, .015], [.021, .023]], st: .838, ss: { y: .775, c: .018, r: [.0058, .0085] }, dtR: [[.031, .029], [.027, .027], [.024, .027]], carre: 2.7, fo: [.036, .049, .055],
    col: [['Rouge vipère', '#b5121b', '#f1f1ef', 0], ['Bleu profond', '#143a6b', '#59b7d9', 2], ['Blanc', '#f0f1ef', '#1b1d22', 0], ['Vert olive', '#4b5538', '#d8b45a', 0]] },
  specialise: { nom: 'Spécialiste', modele: 'S-Croûte', info: 'Tubes ronds et fins : le plus léger du lot.', logo: ['Spécialiste', 'italic 800', 1.15],
    tt: [[.788, sel(.788)], [.838, .383]], ttR: [[.0125, .013], [.0165, .0175]], st: .806, ss: { y: .772, c: .0, r: [.0052, .0062] }, dtR: [[.026, .025], [.0215, .022], [.021, .022]], stR: [[.024, .023], [.0145, .0165], [.014, .0155]], carre: 2, fo: [.034, .048, .055], foR: [[.014, .018], [.0095, .0165], [.0075, .013], [.0055, .009]],
    col: [['Blanc nacré', '#f0ece6', '#b9a58c', 2], ['Noir satin', '#17181a', '#d8dadc', 0], ['Rose poudré', '#d59a94', '#5a2230', 2], ['Bleu glacier', '#8fb4c4', '#20303c', 3]] },
  cervelas: { nom: 'Cervelas', modele: 'Asperge 5', info: 'Gros tube diagonal aérodynamique qui épouse la roue.', logo: ['cervelas', '800', 1.2],
    tt: [[.800, sel(.800)], [.826, .12], [.850, .376]], ttR: [[.013, .017], [.0155, .017], [.018, .026]], st: .820, ss: { y: .668, c: .010, r: [.0058, .0115] }, dt: [[.285, -.02], [.395, .098], [.515, .200], [.612, .300], [.700, .404]], dtR: [[.030, .040], [.024, .049], [.0215, .046], [.020, .044], [.020, .036]], stR: [[.028, .036], [.0145, .038], [.0135, .026]], carre: 3, fo: [.040, .053, .057], foR: [[.013, .031], [.0085, .029], [.0070, .022], [.0055, .011]],
    col: [['Noir et jaune', '#141518', '#f2dc18', 0], ['Prune', '#4a1f3d', '#c9a7bd', 2], ['Vert sauge', '#7f9583', '#1c2620', 0], ['Blanc et rouge', '#f1f1ef', '#c8161d', 1]] },
  canondaille: { nom: 'Canondaille', modele: 'Super-Crisse', info: 'Haubans abaissés et tube de selle en delta.', logo: ['canondaille', '900', 1],
    tt: [[.803, sel(.803)], [.838, .383]], ttR: [[.013, .016], [.018, .023]], st: .822, ss: { y: .690, c: .006, r: [.0056, .0098] }, dtR: [[.031, .034], [.025, .035], [.023, .034]], stR: [[.030, .038], [.0155, .026], [.0135, .020]], carre: 2.8, fo: [.036, .050, .056],
    col: [['Vert équipe', '#3f9b37', '#0f1110', 0], ['Noir marbre', '#16171a', '#8a8f96', 3], ['Violet', '#4b2a86', '#d6c8f0', 2], ['Sable', '#c9b695', '#33291f', 0]] },
  geant: { nom: 'Géant', modele: 'TCQuiche', info: 'Tube du haut très plongeant, cadre compact et nerveux.', logo: ['GÉANT', '900', 1.7],
    tt: [[.718, sel(.718)], [.775, .10], [.834, .383]], ttR: [[.014, .016], [.016, .017], [.020, .024]], st: .742, ss: { y: .690, c: .0, r: [.0058, .0088] }, dtR: [[.031, .032], [.027, .031], [.025, .030]], carre: 3.6, fo: [.036, .050, .055],
    col: [['Bleu royal', '#1546b8', '#f0f2f5', 0], ['Noir et cuivre', '#141417', '#b06a3a', 0], ['Orange', '#e8641b', '#17181b', 1], ['Gris tempête', '#5d666f', '#c8d22a', 0]] },
  ridele: { nom: 'Ridelé', modele: 'X-Nuit', info: 'La belge des sous-bois : robuste, droite, faite pour la boue.', logo: ['RIDELÉ', 'italic 900', 1.5],
    tt: [[.812, sel(.812)], [.840, .383]], ttR: [[.016, .013], [.021, .021]], st: .828, ss: { y: .752, c: .014, r: [.0066, .0092] }, dtR: [[.031, .033], [.027, .034], [.026, .034]], stR: [[.028, .028], [.0155, .024], [.0145, .021]], carre: 5, fo: [.040, .056, .060], foR: [[.015, .025], [.010, .024], [.0085, .019], [.006, .011]],
    col: [['Noir et rouge', '#17171a', '#d8202a', 1], ['Jaune des Flandres', '#f0c30c', '#141416', 1], ['Gris béton', '#9aa0a3', '#23262a', 3], ['Bleu canard', '#0f5a66', '#e9dfc6', 0]] },
  pinardello: { nom: 'Pinardello', modele: 'Dogme Croisé', info: 'Fourche et haubans ondulés, à l’italienne.', logo: ['PINARDELLO', '900', 1.1],
    tt: [[.812, sel(.812)], [.812, .02], [.822, .20], [.846, .378]], ttR: [[.013, .017], [.016, .017], [.018, .018], [.019, .027]], st: .830, ss: { y: .742, c: .030, r: [.0060, .0105] }, dt: [[.285, -.02], [.445, .150], [.590, .290], [.694, .404]], dtR: [[.030, .033], [.025, .035], [.022, .034], [.021, .034]], carre: 3, fo: [.038, .054, .056], onde: .026, foR: [[.014, .027], [.0095, .026], [.0080, .020], [.006, .011]],
    col: [['Bleu et or', '#1c2150', '#d2a552', 1], ['Rouge Trévise', '#9c1220', '#f2efe9', 2], ['Noir brillant', '#0e0f12', '#6d7278', 0], ['Champagne', '#cdb78f', '#2a2118', 2]] },
  lapierrette: { nom: 'Lapierrette', modele: 'Crosshille', info: 'Haubans qui filent jusqu’au tube du haut, à la bourguignonne.', logo: ['lapierrette', '800', 1],
    tt: [[.806, sel(.806)], [.822, .10], [.838, .383]], ttR: [[.013, .014], [.0155, .016], [.019, .022]], st: .822, ss: { y: .806, z: -.075, c: .004, large: .030, r: [.0055, .0078] }, dtR: [[.029, .030], [.024, .028], [.022, .028]], carre: 2.3, fo: [.035, .049, .055],
    col: [['Bleu, blanc, rouge', '#1c3fa0', '#d8202a', 2], ['Rouge et noir', '#c0161f', '#121316', 1], ['Vert sapin', '#173d2c', '#d9c08a', 0], ['Blanc craie', '#efeee9', '#1c3fa0', 0]] },
};
export const VELO_EQUIPE = { champion: 'canyonne', alpaga: 'canyonne', visse: 'cervelas', pinard: 'pinardello', lions: 'treck', povels: 'ridele', crepe: 'specialise', liege: 'bmce', rideau: 'canondaille', arret: 'geant', kilt: 'lapierrette', tricolore: 'lapierrette', decathlonne: 'canondaille', fdjeux: 'lapierrette', cofidix: 'pinardello', total: 'bmce', hier: 'cervelas', auberge: 'geant', racine: 'treck' };
/* vélo d'une fiche : « marque.coloris » ; coloris e = couleurs de l'équipe ou du joueur */
export const lireVelo = (v, equipe) => { const [m, c] = String(v || '').split('.'), k = MARQUES[m] ? m : VELO_EQUIPE[equipe] || 'canyonne', n = +c; return { marque: k, col: MARQUES[m] && c !== 'e' && MARQUES[k].col[n] ? n : null }; };
export const veloValable = v => { const [m, c] = String(v || '').split('.'); return !!MARQUES[m] && (c === 'e' || !!MARQUES[m].col[+c]); };
export { sel };
