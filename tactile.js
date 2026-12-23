// TACTILE : joystick flottant à gauche, boutons à droite. Le coureur pédale tout seul, on choisit quand sprinter et freiner.
const $ = i => document.getElementById(i);
export const tactile = { actif: false, dir: 0, hx: 0, hy: 0, frein: false, sprint: false, fronts: {} };
export const APPAREIL_TACTILE = matchMedia('(hover:none) and (pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || ''));
export function brancherTactile(reveil, ecran) {
  const pt = e => ecran.couche ? [e.clientY, ecran.H - e.clientX] : [e.clientX, e.clientY]; let RAYON = 50;   // position du doigt dans le jeu, couché ou non
  const z = $('manche-zone'), base = $('stick'), pouce = $('pouce'); let id = null, x0 = 0, y0 = 0;
  const allumer = () => { if (!tactile.actif) { tactile.actif = true; document.body.classList.add('tactile'); } reveil?.(); };
  const lacher = () => { id = null; tactile.dir = tactile.hx = tactile.hy = 0; base.classList.remove('pris'); base.style.left = base.style.top = ''; pouce.style.transform = ''; };
  z.addEventListener('pointerdown', e => { if (id !== null) return; allumer(); id = e.pointerId; try { z.setPointerCapture(id); } catch {} const [X, Y] = pt(e), zy = z.offsetTop; RAYON = base.offsetWidth * .45; x0 = Math.max(RAYON + 8, X); y0 = Math.min(zy + z.offsetHeight - RAYON - 8, Math.max(zy + RAYON, Y)); base.classList.add('pris'); base.style.left = x0 + 'px'; base.style.top = y0 - zy + 'px'; bouger(e); });
  const bouger = e => { if (e.pointerId !== id) return; const [X, Y] = pt(e); let d = X - x0; if (Math.abs(d) > RAYON) { x0 += d - Math.sign(d) * RAYON; d = Math.sign(d) * RAYON; base.style.left = x0 + 'px'; } const dy = Math.max(-RAYON, Math.min(RAYON, Y - y0)) * .35, v = d / RAYON, m = Math.max(0, Math.abs(v) - .08) / .92; tactile.dir = Math.sign(v) * m ** 1.35; tactile.hx = Math.sign(v) * m ** 1.5; { const w = Math.max(-1, Math.min(1, -(Y - y0) / RAYON)), q = Math.max(0, Math.abs(w) - .08) / .92; tactile.hy = Math.sign(w) * q ** 1.5; } pouce.style.transform = `translate(${d}px,${dy}px)`; };
  z.addEventListener('pointermove', bouger); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(n, e => { if (e.pointerId === id) lacher(); });
  for (const b of document.querySelectorAll('#tactile button[data-t]')) { const k = b.dataset.t, tenu = k === 'sprint' || k === 'frein';
    b.addEventListener('pointerdown', e => { allumer(); e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('appui'); if (k === 'sprint') tactile.fronts.tirer = true; if (tenu) tactile[k] = true; else tactile.fronts[k] = true; try { navigator.vibrate?.(12); } catch {} });
    const fin = () => { b.classList.remove('appui'); if (tenu) tactile[k] = false; }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, fin); b.addEventListener('click', e => { if (e.detail === 0) { if (!tenu) tactile.fronts[k] = true; } }); }
  $('tactile').addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
  addEventListener('touchstart', allumer, { passive: true, once: true }); if (APPAREIL_TACTILE) allumer();
  tactile.relacher = () => { lacher(); tactile.sprint = tactile.frein = false; tactile.fronts = {}; };
}
/* boutons utiles à cet instant ; ceux conseillés clignotent */
export function boutonsTactiles(c, stand, conseils) {
  const velo = c.etat === 'velo' || c.etat === 'chute', vis = { sauter: velo, descendre: true, porter: !velo, changer: stand }, txt = { descendre: velo ? 'Descendre' : 'Remonter', porter: c.etat === 'epaule' ? 'Poser' : 'Porter' };
  for (const b of document.querySelectorAll('#tactile .geste')) { const k = b.dataset.t; b.hidden = !vis[k]; if (txt[k] && b.textContent !== txt[k]) b.textContent = txt[k]; b.classList.toggle('conseil', conseils.includes(k)); }
  { const b = document.querySelector('#tactile [data-t=sprint]'), t = c.etat === 'tir' ? 'Tirer' : 'Sprint'; b.classList.toggle('vide', !!c.vide && c.etat !== 'tir'); if (b.textContent !== t) b.textContent = t; }
}
export async function pleinEcran() { try { const d = document.documentElement; if (!document.fullscreenElement) await (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d, { navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch {} }
