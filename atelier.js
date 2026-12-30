// ATELIER : choix du coureur, éditeur et création du personnage. Construit les panneaux ; l'aperçu 3D est dessiné par jeu.js.
import { QUALITES } from './physique.js';
import { EQUIPES } from './maillots.js';
import * as C from './coureurs.js';
import { MARQUES, lireVelo } from './velos.js';
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const metres = t => (t / 100).toFixed(2).replace('.', ',') + ' m', moyenne = q => Math.round(Object.values(q).reduce((a, b) => a + b, 0) / Object.keys(q).length), signe = v => v ? (v > 0 ? '+' : '−') + Math.round(Math.abs(v) * 10) : '0';
export const nomEquipe = f => EQUIPES[f.equipe]?.nom || '';
export const atelier = { brouillon: null, mode: null, fermer: null };   // brouillon : fiche en cours de retouche

export function barres(q) { const d = el('div', 'barres'); for (const k in QUALITES) { const b = el('i'); b.style.setProperty('--v', (q[k] - 50) * 2 + '%'); d.append(el('span', '', QUALITES[k]), b, el('b', '', q[k])); } return d; }
const court = n => n.replace(/^\S+\.\s*/, '');
/* grille des seize coureurs (un bouton radio par coureur, réglé par jeu.js) */
export function remplirChoix(g, choisi, cat) { const L = C.effectif(cat); if (g.children.length && g.children[0].dataset.v !== String(L[0].id)) g.replaceChildren(); if (!g.children.length) g.append(...L.map(f => { const b = el('button'); b.dataset.v = f.id; return b; })); L.forEach((f, i) => { const b = g.children[i], e = EQUIPES[f.equipe]; b.replaceChildren(el('span', '', court(f.nom))); b.style.setProperty('--e', e.velo[0]); b.style.setProperty('--p', C.modifie(f.id) ? 'none' : `url(${new URL(`res/ui/tetes_${cat}.webp`, location.href).href})`); b.style.backgroundPosition = `${i % 6 * 20}% ${Math.floor(i / 6) * 50}%`; b.setAttribute('aria-label', f.nom); b.setAttribute('aria-checked', String(f.id) === String(choisi)); b.tabIndex = String(f.id) === String(choisi) ? 0 : -1; }); }
export function resume(d, f) { d.replaceChildren(el('h3', '', f.nom), el('p', '', `${nomEquipe(f)} · ${metres(f.taille)}, ${f.poids} kg`), el('p', 'aide', `${f.style}. Vélo ${MARQUES[lireVelo(f.velo, f.equipe).marque].nom}. Note moyenne ${moyenne(f.q)}.`), barres(f.q)); }

/* ---- éditeur ---- */
function curseur(nom, v, a, b, pas, dire, poser, bouts) {
  const l = el('label', 'cur'), r = el('input'), o = el('b', '', dire(v)); r.type = 'range'; r.min = a; r.max = b; r.step = pas; r.value = v; r.setAttribute('aria-label', nom); if (bouts) r.setAttribute('aria-valuetext', dire(v)); r.addEventListener('input', () => { poser(+r.value); o.textContent = dire(+r.value); if (bouts) r.setAttribute('aria-valuetext', dire(+r.value)); }); l.append(el('span', '', nom), r, o); if (bouts) l.title = `${bouts[0]} à gauche, ${bouts[1]} à droite`; return l;
}
function choix(nom, L, v, poser, cl = '') {   // L : [valeur, texte, couleur]
  const d = el('div', 'ch'), g = el('div', cl); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', nom); const maj = x => [...g.children].forEach(b => { const o = b.dataset.v === String(x); b.setAttribute('aria-checked', o); b.tabIndex = o ? 0 : -1; });
  g.append(...L.map(([k, t, c]) => { const b = el('button', '', c ? '' : t); b.type = 'button'; b.dataset.v = k; if (c) { b.style.background = c; if (c.includes('gradient')) b.style.backgroundOrigin = 'border-box'; b.setAttribute('aria-label', t); b.title = t; } b.onclick = () => { poser(k); maj(k); }; return b; })); maj(v); if (![...g.children].some(b => b.tabIndex === 0)) g.children[0].tabIndex = 0;
  g.addEventListener('keydown', e => { if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return; const i = [...g.children].indexOf(document.activeElement), n = g.children[Math.max(0, Math.min(g.children.length - 1, i + (e.code === 'ArrowLeft' ? -1 : 1)))]; n.click(); n.focus(); e.preventDefault(); }); d.append(el('span', '', nom), g); return d;
}
const bloc = (t, vue, ...x) => { const s = el('section', 'bloc'); s.dataset.vue = vue; s.append(el('h3', '', t), ...x.filter(Boolean)); return s; };
/* mode : 'coureur' (un des seize), 'neuf' (personnage avant la saison), 'perso' (personnage pendant la saison) */
export function ouvrirEditeur(f, mode, fini, cat = f.cat || 'elite') {
  const K = C.CATEGORIES[cat], b = atelier.brouillon = { ...f, q: { ...f.q }, traits: { ...f.traits } }, P = $('editeur'), neuf = mode === 'neuf', perso = neuf || mode === 'perso'; atelier.mode = mode; atelier.fermer = () => { atelier.brouillon = null; atelier.mode = null; };
  const nom = el('input'); nom.type = 'text'; nom.maxLength = 22; nom.value = perso && f.nom === 'Toi' ? '' : f.nom; nom.placeholder = perso ? 'Ton nom' : f.nom; nom.autocomplete = 'off'; nom.spellcheck = false; nom.setAttribute('aria-label', 'Nom'); nom.oninput = () => { b.nom = nom.value.trim() || (perso ? 'Toi' : f.nom); };
  const reste = el('p', 'aide'), ok = el('button', 'go', neuf ? 'Commencer la saison' : 'Enregistrer'), total = () => { const s = Object.values(b.q).reduce((a, x) => a + x, 0); if (neuf) { const r = K.moyenne * 8 - s; reste.textContent = r > 0 ? `${r} point${r > 1 ? 's' : ''} à répartir. Une note va de ${K.plage[0]} à ${K.plage[1]}.` : r < 0 ? `${-r} point${r < -1 ? 's' : ''} de trop : baisse une autre note.` : 'Tous tes points sont répartis.'; reste.classList.toggle('trop', r < 0); ok.disabled = r < 0; } else reste.textContent = `Note moyenne : ${moyenne(b.q)}.`; };
  const [qa, qb] = neuf ? K.plage : C.BORNES.q, notes = mode === 'perso' ? el('p', 'aide', 'Tes notes progressent pendant la saison, dans « Mon coureur ».') : null;
  const ids = [13, ...C.ORIGINE.map(x => x.id)], ch = Object.entries(C.CHEVEUX).map(([n, c]) => [c, n, c]), peau = c => { const n = parseInt(c.slice(1), 16), m = [222, 172, 142]; return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map((x, i) => Math.round(x * m[i] / 255)).join()})`; }, te = Object.entries(C.TEINTS).map(([n, c]) => [c, n, peau(c)]); if (!ch.some(x => x[0] === f.cheveux)) ch.unshift([f.cheveux, 'Couleur actuelle', f.cheveux]); if (!te.some(x => x[0] === f.teint)) te.unshift([f.teint, 'Teint actuel', peau(f.teint)]);
  const corps = el('div', 'edit');
  /* vélo : marque, puis coloris de cette marque */
  const v0 = lireVelo(b.velo, b.equipe), etat = { m: v0.marque, c: v0.col === null ? 'e' : v0.col }, info = el('p', 'aide'), boite = el('div'), poserVelo = () => { b.velo = `${etat.m}.${etat.c}`; const M = MARQUES[etat.m], x = etat.c === 'e' ? (perso ? 'aux couleurs du club' : 'aux couleurs de l’équipe') : M.col[etat.c][0].toLowerCase(); info.textContent = `${M.modele}, ${x}. ${M.info}`; }, couleurs = () => { const M = MARQUES[etat.m], ch = choix('Coloris', [...M.col.map((c, i) => [i, c[0], `linear-gradient(115deg,${c[1]} 55%,${c[2]} 56%)`]), ...(perso && neuf ? [] : [['e', perso ? 'Couleurs du club' : 'Couleurs de l’équipe', 'conic-gradient(#c8102e 0 33%,#f2c200 0 66%,#1a4fb0 0)']])], etat.c, c => { etat.c = c === 'e' ? 'e' : +c; poserVelo(); }, 'pastilles'); boite.replaceChildren(ch); };
  if (neuf && etat.c === 'e') etat.c = 0; if (neuf || b.velo) poserVelo(); couleurs(); { const x = b.velo; poserVelo(); b.velo = neuf ? b.velo : x; }
  const blocVelo = bloc('Vélo', 'velo', choix('Marque', Object.entries(MARQUES).map(([k, M]) => [k, M.nom]), etat.m, m => { etat.m = m; if (etat.c === 'e' && neuf) etat.c = 0; poserVelo(); couleurs(); }, 'deuxlignes tiers'), boite, info, el('p', 'aide', 'La marque change le cadre et le style, pas la vitesse.'));
  corps.append(
    bloc('Nom', 'corps', nom),
    notes ? bloc('Notes', 'corps', notes) : bloc('Notes', 'corps', reste, ...Object.entries(QUALITES).map(([k, n]) => curseur(n, b.q[k], qa, qb, 1, v => v, v => { b.q[k] = v; total(); }))),
    bloc('Gabarit', 'corps', curseur('Taille', b.taille, ...C.BORNES.taille, 1, metres, v => b.taille = v), curseur('Poids', b.poids, ...C.BORNES.poids, 1, v => v + ' kg', v => b.poids = v)),
    bloc('Visage', 'tete', choix('Visage de départ', ids.map((id, i) => [id, i + 1]), b.visage, v => b.visage = +v, 'nums'), ...Object.entries(C.VISAGE).map(([k, [n, x, y]]) => curseur(n, b.traits[k], -1, 1, .1, signe, v => b.traits[k] = Math.abs(v) < .05 ? 0 : v, [x, y])), choix('Yeux', C.YEUX.map((n, i) => [i, n]), b.yeux, v => b.yeux = +v), choix('Teint', te, b.teint, v => b.teint = v, 'pastilles'), choix('Cheveux', ch, b.cheveux, v => b.cheveux = v, 'pastilles'), curseur('Barbe', b.barbe, 0, 1, .05, v => Math.round(v * 100) + ' %', v => b.barbe = v), choix('Lunettes', C.MONTURES.map((n, i) => [i, n]), b.monture, v => b.monture = +v, 'deuxlignes tiers'), choix('Verres', C.VERRES.map((n, i) => [i, n]), b.lunettes, v => b.lunettes = +v, 'deuxlignes tiers')),
    blocVelo,
    perso ? bloc('Tenue', 'corps', el('p', 'aide', neuf ? 'Maillots, casques et peintures de vélo se débloquent pendant la saison.' : 'Ta tenue se choisit dans « Mon coureur ».')) : bloc('Tenue', 'corps', choix('Équipe', C.EQUIPES_OK.filter(e => (e !== 'champion' || f.id === 0) && (f.cat === 'elite') === !C.CLUBS.includes(e)).map(e => [e, e === 'champion' ? 'Champion du monde' : EQUIPES[e].nom.split('–')[0]]), b.equipe, v => { b.equipe = v; }, 'deuxlignes'), choix('Casque', C.CASQUES, b.casque, v => b.casque = v)));
  ok.dataset.f = ''; ok.onclick = () => { const r = C.propre(b, perso ? { ...C.PERSO(cat), q: f.q } : C.modele(f.id)); atelier.fermer(); fini(r); };
  const non = el('button', 'sec', neuf ? 'Retour' : 'Annuler'); non.id = 'annuler'; non.dataset.f = ''; non.onclick = () => { atelier.fermer(); fini(null); };
  const raz = el('button', 'sec', perso ? 'Repartir de zéro' : 'Remettre d’origine'); raz.dataset.f = ''; raz.onclick = () => { const o = perso ? { ...C.PERSO(cat), q: neuf ? C.PERSO(cat).q : f.q } : C.modele(f.id); ouvrirEditeur(o, mode, fini, cat); P.scrollTop = 0; P.querySelector('input').focus(); };
  const pied = el('div', 'pied'), deux = el('div', 'deux'); deux.append(non, raz); pied.append(ok, deux); P.replaceChildren(el('h2', '', neuf ? 'Crée ton coureur' : perso ? 'Ton coureur' : 'Modifier'), corps, pied); total();
}
/* partage par code */
export function brancherPartage(fait) {
  const t = $('code'), d = $('codeInfo'); $('copier').onclick = async () => { t.value = C.versCode(); t.select(); try { await navigator.clipboard.writeText(t.value); d.textContent = 'Code copié. Envoie-le à ton ami.'; } catch { d.textContent = 'Copie le code affiché.'; } };
  $('charger').onclick = () => { const n = C.depuisCode(t.value); d.textContent = n < 0 ? 'Ce code n’est pas valable. Vérifie qu’il est entier.' : n ? `${n} coureur${n > 1 ? 's' : ''} modifié${n > 1 ? 's' : ''}.` : 'Ce code remet tous les coureurs d’origine.'; if (n >= 0) fait(); };
  $('toutOrigine').onclick = () => { C.origine(); d.textContent = 'Tous les coureurs sont d’origine.'; fait(); };
}
