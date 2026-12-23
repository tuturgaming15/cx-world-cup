// MENU : écrans, retour en arrière, déplacement au clavier ou à la manette, petits bruits d'atelier.
const $ = i => document.getElementById(i), M = $('menu');
export const menu = { ecr: 'titre', foyer: 'coupe', flux: 'course', ouvrir: null };
const PARENT = { neuve: 'titre', coupe: 'titre', carriere: 'coupe', coureurs: 'titre', circuit: 'coureurs', reglages: 'titre', commandes: 'reglages', credits: 'reglages', partage: 'coureurs' };
const PREMIER = { neuve: '#creer', coupe: '#goCoupe', carriere: '#ameliorer button', coureurs: '#choixCoureur [aria-checked=true]', circuit: '#bande [aria-checked=true]', reglages: '.ecr[data-ecr=reglages] [aria-checked=true]', commandes: '#retourM', credits: '#retourM', partage: '#code' };

/* ---- bruits : un cran de roue libre pour bouger, un changement de vitesse pour valider ---- */
let ctx = null, bruit = null, volume = 1; export const reglerBips = v => { volume = v; };
export function bip(genre = 'cran') {
  if (!volume) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') { if (!navigator.userActivation?.hasBeenActive) return; ctx.resume(); } } catch { return; }
  if (!bruit) { bruit = ctx.createBuffer(1, 2400, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < 2400; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 180); }
  const t = ctx.currentTime, clic = (q, f, g) => { const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = bruit; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = 2.2; v.gain.value = g * volume; s.connect(k); k.connect(v); v.connect(ctx.destination); s.start(t + q); };
  if (genre === 'cran') clic(0, 3400, .55); else if (genre === 'retour') { clic(0, 2100, .6); clic(.05, 1500, .5); } else { clic(0, 2600, .8); clic(.045, 1700, 1); const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(190, t + .045); o.frequency.exponentialRampToValueAtTime(70, t + .16); v.gain.setValueAtTime(.28 * volume, t + .045); v.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(v); v.connect(ctx.destination); o.start(t + .045); o.stop(t + .22); }
}

/* ---- écrans ---- */
export const foyer = () => { const e = menu.ecr === 'titre' ? M.querySelector(`.item[data-va=${menu.foyer}]`) : M.querySelector(PREMIER[menu.ecr]); e?.focus({ preventScroll: true }); const s = M.querySelector(`.ecr[data-ecr=${menu.ecr}]`); if (menu.ecr === 'circuit') e?.scrollIntoView({ block: 'nearest', inline: 'center' }); if (s) s.scrollTop = 0; };
export function aller(n, son = 'oui') { if (son) bip(son); menu.ecr = n; M.dataset.ecr = n; const s = M.querySelector(`.ecr[data-ecr=${n}]`); s.scrollTop = 0; menu.ouvrir?.(n); foyer(); }
export function retour() { const p = PARENT[menu.ecr]; if (p) aller(p, 'retour'); return !!p; }
$('retourM').onclick = retour;
M.addEventListener('focusin', e => { const b = e.target.closest('.item'); if (b) menu.foyer = b.dataset.va; });
for (const b of document.querySelectorAll('.item')) b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && document.activeElement !== b) { b.focus({ preventScroll: true }); bip(); } });

/* ---- lignes d'options : une valeur à la fois, une flèche de chaque côté ---- */
for (const g of document.querySelectorAll('.opts [role=radiogroup]')) for (const d of [-1, 1]) { const b = document.createElement('button'); b.className = 'chev'; b.textContent = d < 0 ? '‹' : '›'; b.tabIndex = -1; b.setAttribute('aria-label', d < 0 ? 'Choix précédent' : 'Choix suivant'); b.addEventListener('pointerdown', e => e.preventDefault()); b.onclick = () => tourner(g, d); d < 0 ? g.before(b) : g.after(b); }
for (const g of document.querySelectorAll('.opts [role=radiogroup]')) g.addEventListener('click', e => { if (e.isTrusted && e.target.closest('button') && e.detail) { e.stopImmediatePropagation(); tourner(g, 1); } }, true);
function tourner(g, d) { const l = [...g.children], i = l.findIndex(b => b.getAttribute('aria-checked') === 'true'), n = l[(i + d + l.length) % l.length]; n.click(); n.focus({ preventScroll: true }); }

/* ---- déplacements ---- */
export const panneau = () => ['menu', 'editeur', 'pause', 'fin'].map($).find(p => !p.hidden);
const focusables = () => { const p = panneau(); return p ? [...p.querySelectorAll('button[data-f],[role=radiogroup],input,textarea,summary')].filter(e => e.offsetParent && !e.disabled) : []; };
const colonnes = g => { const l = [...g.children]; let n = 1; while (n < l.length && Math.abs(l[n].offsetTop - l[0].offsetTop) < l[0].offsetHeight * .5) n++; return n; };
const viser = e => { const r = e.getAttribute('role') === 'radiogroup' ? e.querySelector('[aria-checked=true]') || e.children[0] : e; r.focus(); r.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
export function naviguer(s) {   // haut, bas
  const a = document.activeElement, g = a?.closest?.('#choixCoureur'); if (g) { const l = [...g.children], c = colonnes(g), n = l[l.indexOf(a) + s * c]; if (n) { n.click(); n.focus(); n.scrollIntoView({ block: 'nearest' }); return; } }
  if (panneau()?.id === 'menu' && !['commandes', 'credits'].includes(menu.ecr)) bip(); const l = focusables(); if (!l.length) { const e = M.querySelector(`.ecr[data-ecr=${menu.ecr}]`); e?.scrollBy({ top: s * 120 }); return; }
  let i = l.findIndex(e => e === a || e.contains(a)); i = i < 0 ? 0 : (i + s + l.length) % l.length; viser(l[i]);
}
export function ajuster(s) {   // gauche, droite
  const a = document.activeElement, g = a?.closest('[role=radiogroup]');
  if (g?.closest('.opts')) return tourner(g, s);
  if (g) { const l = [...g.children], i = Math.min(l.length - 1, Math.max(0, l.indexOf(a) + s)); if (l[i] === a && g.id === 'choixCoureur' && s > 0) return $('suite').offsetParent ? $('suite').focus() : $('modifier').focus(); l[i].click(); l[i].focus(); l[i].scrollIntoView({ block: 'nearest', inline: 'center' }); }
  else if (a?.type === 'range') { a.value = +a.value + s * +a.step; a.dispatchEvent(new Event('input')); }
  else if (s < 0 && a?.closest('.droite')) document.querySelector('#choixCoureur [aria-checked=true]').focus();
  else if (a?.closest('.actions')) { const l = [...a.closest('.actions').children].filter(e => e.offsetParent && !e.disabled); l[(l.indexOf(a) + s + l.length) % l.length].focus(); bip(); }
}
export function valider() { const p = panneau(), a = document.activeElement; if (!p) return; if (a && a !== document.body && p.contains(a) && !a.closest('[role=radiogroup]')) return a.click(); if (a?.closest('#choixCoureur')) return ($('suite').offsetParent ? $('suite') : $('modifier')).click(); if (a?.closest('.opts') && a.closest('[role=radiogroup]')) return ajuster2(a); [...p.querySelectorAll('.go')].find(e => e.offsetParent && !e.disabled)?.click(); }
const ajuster2 = a => tourner(a.closest('[role=radiogroup]'), 1);
document.addEventListener('keydown', e => { if (e.code === 'Enter' && document.activeElement?.closest?.('#menu [role=radiogroup]')) { e.preventDefault(); valider(); } });
/* rappel des touches en bas d'écran */
export function aide(source) { const k = source === 'manette' ? [['A', 'Valider'], ['B', 'Retour'], ['Croix', 'Se déplacer']] : [['Entrée', 'Valider'], ['Échap', 'Retour'], ['Flèches', 'Se déplacer']], s = source + (menu.ecr === 'titre'); if (aide.s === s) return; aide.s = s; $('aideM').replaceChildren(...(source === 'tactile' ? [] : k.filter(x => menu.ecr !== 'titre' || x[1] !== 'Retour').flatMap(([a, b]) => { const q = document.createElement('kbd'); q.textContent = a; return [q, b]; }))); }
