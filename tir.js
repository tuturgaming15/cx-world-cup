// BIATHLON, première partie : où poser le stand de tir, et les règles du tir. Aucun dessin ici.
import { borne, lisse, mix, lieu, relief, ecart, mod, LONG, LARGEUR, GROUPES, SABLES, PLANCHERS, STAND, DEPART, FICHE, X, Z, N } from './circuit.js';
export const TIR = { actif: false, dx: 0, s: -1, c: 1, pret: false }, LIGNE = LARGEUR + 2.6, PORTEE = 12, COULOIRS = 12, PAS_C = 1.2, CIBLES = 5, ECART_C = .185, HAUT_C = 1.5, MOI_C = 5;
const dp = (x, z) => { let m = 1e9; for (let i = 0; i < N; i += 2) { const q = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (q < m) m = q; } return Math.sqrt(m); };
/* un rectangle dégagé et plat au bord d'une ligne droite, loin des obstacles */
export function chercherTir(interdits = [], debut = .22) {
  TIR.pret = false; let best = null; const eau = FICHE.eau?.y ?? -1e9;
  for (let s = 0; s < LONG; s += 4) { const e = ecart(s, DEPART); if (e > -60 && e < 70 || mod(s - DEPART) < LONG * debut || ecart(s, STAND.a) > -16 && ecart(s, STAND.b) < 14) continue;
    if (GROUPES.some(g => ecart(s, g.a) > -30 && ecart(s, g.b) < 16) || SABLES.some(q => ecart(s, q.a) > -14 && ecart(s, q.b) < 10) || PLANCHERS.some(q => ecart(s, q.a) > -16 && ecart(s, q.b) < 14 && Math.abs(ecart(s, q.a)) < 90)) continue;
    const L = lieu(s); if (Math.abs(L.k) > .03 || Math.abs(lieu(s - 7).k) > .06 || Math.abs(lieu(s + 7).k) > .06) continue;
    for (const c of [1, -1]) { let hi = -1e9, lo = 1e9, ok = true, y0 = 0, bosse = 0; const P = (a, b) => [L.x + L.tx * a - L.tz * c * b, L.z + L.tz * a + L.tx * c * b]; y0 = relief(...P(0, LIGNE));
      for (let b = LARGEUR + 1; ok && b <= LIGNE + PORTEE + 1.6; b += 1.7) for (let a = -7.2; a <= 7.2; a += 2.4) { const [x, z] = P(a, b), y = relief(x, z); if (Math.max(Math.abs(x), Math.abs(z)) > 121 || y < eau + .35 || b > LARGEUR + 2.2 && dp(x, z) < LARGEUR + 1.5 || interdits.some(([u, v, r]) => (u - x) ** 2 + (v - z) ** 2 < (r + .4) ** 2)) { ok = false; break; } hi = Math.max(hi, y); lo = Math.min(lo, y); if (b > LIGNE) bosse = Math.max(bosse, y - y0); }
      if (!ok || bosse > 1.0) continue; const cout = (hi - lo) + Math.abs(L.k) * 20 + Math.abs(ecart(s, DEPART + LONG * .55)) / LONG * 1.2; if (!best || cout < best.cout) best = { s, c, cout, h: hi - lo }; } }
  if (!best) return debut > .1 ? chercherTir(interdits, .08) : null; const L = lieu(best.s), c = best.c, n = [-L.tz * c, L.tx * c]; Object.assign(TIR, { pret: true, s: best.s, c, h: best.h, cout: best.cout, x: L.x + n[0] * LIGNE, z: L.z + n[1] * LIGNE, tx: L.tx, tz: L.tz, nx: n[0], nz: n[1] }); TIR.y = relief(TIR.x, TIR.z); return TIR;
}
/* vrai du côté du stand de tir : ni panneaux, ni public, ni rubalise */
export const zoneTir = (s, d = 0) => TIR.actif && TIR.pret && Math.abs(ecart(s, TIR.s)) < 8.6 && (!d || Math.sign(d) === TIR.c);

export const dansTir = (x, z) => { if (!TIR.actif || !TIR.pret) return false; const u = x - TIR.x, v = z - TIR.z, a = u * TIR.tx + v * TIR.tz, b = u * TIR.nx + v * TIR.nz; return Math.abs(a) < 8.6 && b > -2.4 && b < PORTEE + 2.6; };

/* ---------- règles ---------- */
/* un canard : corps ovale et tête ronde, tourné vers la droite du tireur */
export const touche = (x, y, m = 0) => (x / (.060 + m)) ** 2 + ((y + .016) / (.040 + m)) ** 2 < 1 || Math.hypot(x - .036, y - .046) < .029 + m;
export const DUR = { facile: { trem: .75, marge: .010, amp: .035, vit: .55 }, normal: { trem: 1.2, marge: .002, amp: .075, vit: .8 }, dur: { trem: 1.45, marge: 0, amp: .10, vit: 1.1 } };
/* la rangée de canards glisse doucement de gauche à droite, comme à la fête foraine */
export const glisser = (t, niveau) => { const d = DUR[niveau] || DUR.normal; TIR.dx = d.amp * Math.sin(t * d.vit); };
export const PENALITE = 5, cibleX = i => (i - (CIBLES - 1) / 2) * ECART_C;
export const passeTir = (s0, s1) => TIR.actif && TIR.pret && s0 > DEPART + 5 && ecart(TIR.s, s0) > 0 && ecart(TIR.s, s1) <= 0 && Math.abs(ecart(TIR.s, s0)) < 3;
/* balancement de la carabine : il dépend du cœur, comme en vrai */
export const tremble = (t, fc, k = 1) => { const a = (.018 + .080 * lisse(112, 180, fc)) * k; return [a * (Math.sin(t * 1.9) * .55 + Math.sin(t * 3.7 + 1.3) * .33 + Math.sin(t * 7.3) * .12), a * (Math.sin(t * 1.45 + .6) * .62 + Math.sin(t * 4.3) * .28 + Math.sin(t * 8.1 + 2) * .10)]; };
export function entrerTir(c, tous) {
  const pris = tous.filter(o => o !== c && o.etat === 'tir').map(o => o.tir.lane); const l = [...Array(COULOIRS).keys()].filter(k => k !== MOI_C && !pris.includes(k)), lane = c.moi ? MOI_C : l.length ? l[Math.floor(Math.random() * l.length)] : -1;
  if (lane < 0) { c.v = 0; c.attend = 1; return false; }   // tous les couloirs sont pris : on patiente au bord
  c.etat = 'tir'; c.v = 0; c.h = c.vy = c.glisse = c.psi = c.penche = 0; c.tir = { lane, phase: 'arrive', t: 1.6, av: 0, d0: c.d, tps: Math.random() * 9, x: 0, y: -.20, vx: 0, vy: 0, cool: .4, etats: Array(CIBLES).fill(0), coups: 0, attente: 1.4 + Math.random() * 1.2 }; return true;
}
export function pasTir(c, dt, e, j) {
  const T = c.tir, dire = (type, texte) => c.evts.push({ type, texte }); T.tps += dt; T.t -= dt; T.recul = Math.max(0, (T.recul || 0) - dt * 4); T.av = T.phase === 'arrive' ? borne(1 - T.t / 1.5, 0, 1) : T.phase === 'sort' ? borne(T.t / 1.3, 0, 1) : 1; c.v = T.av > 0 && T.av < 1 ? 2.6 : 0; c.P += (0 - c.P) * Math.min(1, dt * 4); c.fc += (104 - c.fc) * dt / 19; c.reserve = Math.min(19000, c.reserve + 330 * dt); c.dir = 0; c.sprinte = false; T.cool -= dt;
  const D = DUR[j.niveau] || DUR.normal, aide = c.moi && !j.demo ? D.trem : 1, [sx, sy] = tremble(T.tps, c.fc, aide); T.vise = [T.x + sx, T.y + sy];
  const tirer = touche => { const i = touche; T.coups++; T.cool = 1.25; T.recul = 1; T.bx = (T.bx || 0) + (Math.random() - .5) * .16; T.by = (T.by ?? T.y) + .10 + Math.random() * .05; if (i >= 0) { T.etats[i] = 1; } T.dernier = i >= 0; (T.serie ||= []).push(i >= 0); (c.stats.tirs ||= [0, 0])[1]++; if (i >= 0) c.stats.tirs[0]++; c.evts.push({ type: 'tir', ok: i >= 0, moi: c.moi, x: T.vise[0], y: T.vise[1] }); };
  if (T.phase === 'arrive') { if (T.t <= 0) T.phase = 'vise'; }
  else if (T.phase === 'vise') {
    if (c.moi && !j.demo) {
      /* la carabine pèse : elle suit la main avec un peu de retard, et le recul la fait sauter */
      T.vx += (borne(e.hx || 0, -1, 1) * .40 - T.vx) * Math.min(1, dt * 8); T.vy += (borne(e.hy || 0, -1, 1) * .30 - T.vy) * Math.min(1, dt * 8); T.bx = borne((T.bx ?? T.x) + T.vx * dt + (e.mx || 0) * .7, -.62, .62); T.by = borne((T.by ?? T.y) + T.vy * dt + (e.my || 0) * .7, -.30, .30); T.x += (T.bx - T.x) * Math.min(1, dt * 7); T.y += (T.by - T.y) * Math.min(1, dt * 7);
      T.veut = e.tirer ? .3 : Math.max(0, (T.veut || 0) - dt); if (T.veut > 0 && T.cool <= 0) { T.veut = 0; let t = -1; for (let i = 0; i < CIBLES; i++) if (!T.etats[i] && touche(T.vise[0] - cibleX(i) - TIR.dx, T.vise[1], D.marge)) t = i; tirer(t); }
    } else if ((T.attente -= dt) <= 0) { const p = borne(.50 + ((c.q?.technique ?? 80) - 65) / 38 * .32 - borne((c.fc - 150) / 40, 0, 1) * .10, .4, .95), i = T.etats.findIndex((v, k) => !v && k >= T.coups); T.vise = [cibleX(T.coups), 0]; tirer(Math.random() < p && i >= 0 ? i : -1); T.attente = 1.9 + Math.random() * 1.7; }
    if (T.coups >= CIBLES) { T.phase = 'bilan'; T.t = 1.3; const n = T.etats.filter(Boolean).length; T.rates = CIBLES - n; if (c.moi) dire(n === CIBLES ? 'parfait' : n >= 3 ? 'geste' : 'rate', n === CIBLES ? 'Sans-faute, 5 sur 5 !' : `${n} sur ${CIBLES} : ${T.rates * PENALITE} s de pénalité`); }
  } else if (T.phase === 'bilan') { if (T.t <= 0) { T.phase = 'peine'; T.t = T.rates * PENALITE; } }
  else if (T.phase === 'peine') { if (T.t <= 0) { T.phase = 'sort'; T.t = 1.3; } }
  else if (T.t <= 0) { c.etat = 'remonte'; c.t = .5; c.bonMonte = false; c.v = 2.6; c.d = T.d0; c.psi = 0; c.fini0 = 0; if (c.moi) dire('geste', 'C’est reparti !'); }
}

/* où se trouve un coureur au stand : marche entre la piste et son couloir */
export const couloir = (k, b = 0) => { const a = (k - (COULOIRS - 1) / 2) * PAS_C; return [TIR.x + TIR.tx * a + TIR.nx * b, TIR.z + TIR.tz * a + TIR.nz * b]; };
export function placeTir(c) {
  const T = c.tir, e = lisse(0, 1, T.av), p = lieu(c.dist, c.d), [x, z] = couloir(T.lane), r = lisse(.45, 1, T.av), dx = x - p.x, dz = z - p.z, q = Math.hypot(dx, dz) || 1, s = T.phase === 'sort' ? -1 : 1; let tx = mix(p.tx, dx / q * s, lisse(0, .3, e)), tz = mix(p.tz, dz / q * s, lisse(0, .3, e)); tx = mix(tx, TIR.nx, r); tz = mix(tz, TIR.nz, r); const l = Math.hypot(tx, tz) || 1;
  const u = mix(p.x, x, e), v = mix(p.z, z, e); return { x: u, z: v, tx: tx / l, tz: tz / l, y: relief(u, v) + .02 };
}

/* ---------- élimination ---------- */
export const ELIM = { premier: 40, suivant: 18 };
export function pasElim(j, dt) {
  const E = j.elim; if (!E || j.fini) return; E.t -= dt; const vifs = j.tous.filter(c => !c.out), der = vifs.reduce((a, b) => b.dist < a.dist ? b : a); E.der = der; E.reste = vifs.length; if (E.t > 0) return;
  der.out = vifs.length; der.outT = j.t; der.stats.survie = j.t; der.evts.push({ type: 'elimine', moi: der.moi, nom: der.nom }); E.sifflet = { nom: der.nom, moi: der.moi, n: (E.sifflet?.n || 0) + 1 }; E.t = ELIM.suivant; E.reste--;
  if (der.moi || E.reste === 1) { j.fini = true; for (const c of j.tous) if (!c.out) c.stats.survie = j.t; }
}
