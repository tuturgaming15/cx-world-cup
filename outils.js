// Petites fonctions de calcul partagées.
/* version légère : 1 sur téléphone et tablette, 2 après un chargement interrompu */
export const LEGER = globalThis.CX_LEGER || 0;
export const ECO = globalThis.CX_ECO || 0;   // 0 : normal ; 1 : ordinateur modeste ; 2 : très modeste
export const borne = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const lisse = (a, b, x) => { const t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const hasard = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export function bruit(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hasard(i, j), hasard(i + 1, j), a), mix(hasard(i, j + 1), hasard(i + 1, j + 1), a), b); }
