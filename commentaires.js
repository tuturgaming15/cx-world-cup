// COMMENTATEURS : décident quoi dire selon ce qui se passe en course. Les voix sont dans sons.js.
import { ID, lieu, horsSol, surface, ecart, mod, GROUPES, SABLES, DEPART, LONG, TOURS, NUIT, PONT } from './circuit.js';
import { classement, tour, arrivee, REGLAGES } from './physique.js';
export class Commentaires {
  constructor(sons) { this.s = sons; this.neuf('sec'); }
  neuf(meteo) { Object.assign(this, { place: 0, stable: 0, cand: 0, tour: 1, plein: 9, vus: {}, fin: 0, chutes: new Set(), parti: false, meteo, t: 0, raide: 0, seul: 0 }); this.s.file.length = 0; }
  accueil() { this.s.dire('intro_' + (ID === 'flandres' ? this.meteo : ID), 4, { valide: 4 }); }
  evenement(e) {
    const d = (k, p, o) => this.s.dire(k, p, o), x = e.texte || ''; if (/5 sur 5/.test(x)) return d('tir_plein', 4, { delai: .3 }); if (/pénalité/.test(x)) return /^[012] /.test(x) && d('tir_rate', 3, { delai: .3 });
    if (/terre dans le sable/.test(x)) d('sable', 3, { i: 2, pause: 20 }); else if (e.type === 'chute') { d(/barrière/i.test(x) ? 'barriere' : / !$/.test(x) ? 'imprevu' : 'chute', 4, { delai: .25 }); d('releve', 2, { delai: 4.5, valide: 3 }); }
    else if (/Crevaison/.test(x)) d('crevaison', 4); else if (/Déraillement/.test(x)) d('chaine', 4); else if (/Changement/.test(x)) d('changement', 3, { pause: 4 });
    else if (/rubalises/.test(x)) d('rubalise', 2, { pause: 25 }); else if (/accroché|Porte/.test(x)) d('accroche', 3, { pause: 10 });
    else if (/Saut réussi/.test(x)) d('saut', 3, { pause: 14 }); else if (e.type === 'parfait' && Math.random() < .55) d('parfait', 2, { pause: 22, delai: .3, valide: 2 });
  }
  suivre(dt, j) {
    const c = j.moi, d = (k, p, o) => this.s.dire(k, p, o); this.t += dt; this.s.regie(); if (j.depart > 0) return;
    if (!this.parti) { this.parti = true; this.s.depart(); d('depart', 4, { delai: .5, valide: 5 }); d('avis_' + this.meteo, 2, { delai: 6, valide: 6 }); }
    if (c.fini) return; const l = classement(j.tous), p = l.indexOf(c) + 1, s = mod(c.dist), reste = arrivee() - c.dist, n = tour(c);
    // place : annoncée seulement si elle tient une seconde
    if (p !== this.cand) { this.cand = p; this.stable = 0; } else if ((this.stable += dt) > 1 && p !== this.place && j.t > 12) { const a = this.place; this.place = p; if (a) { if (p === 1) d('tete', 4, { pause: 25 }); else if (p < a) d(p === 3 && Math.random() < .8 ? 'podium' : 'gagne', 3, { pause: 9 }); else d('perd', 3, { pause: 12 }); } }
    if (n !== this.tour) { this.tour = n; if (n === TOURS) { this.s.dernierTour(); d('tour3', 5, { delai: .8, valide: 6 }); d('avis_final', 2, { delai: 5, valide: 7 }); } else d('tour2', 4, { valide: 6 }); }
    if (reste < 190 && this.fin < 1) { this.fin = 1; d('final', 4, { i: 0 }); } if (reste < 95 && this.fin < 2) { this.fin = 2; d('final', 4, { i: Math.random() < .5 ? 1 : 2, valide: 5 }); }
    // lieux : une phrase un peu avant d'arriver, pas à tous les tours
    const av = c.v * 2.6 + 5, lieuDit = (k, pos, f = .7, o = {}) => { const q = ecart(pos, s), id = k + pos + n; if (q > 0 && q < av && !this.vus[id]) { this.vus[id] = 1; if (Math.random() < f || n === 1) d(k, 2, { valide: 2, pause: 18, ...o }); } };
    if (reste > 220) { for (const g of GROUPES) lieuDit({ Planches: 'planches', Escalier: 'escalier', Tronc: 'tronc' }[g.nom], g.a, .75, g.nom === 'Escalier' && PONT.sol ? { i: Math.random() < .5 ? 0 : 2 } : {}); for (const q of SABLES) lieuDit('sable', q.a, .75); }
    if (c.sf?.dur > .9 && ID === 'lyon') d('paves', 2, { pause: 150, valide: 2 }); else if (c.sf?.dur > .4 && ID === 'zandvoort') d('rivage', 2, { pause: 170, valide: 2 }); if (ID === 'lyon' && c.dist > DEPART + 40 && horsSol(c.dist) && !(c.pente > .2)) { const pier = c.sf?.dur > .5, q = lieu(c.dist).x; if (q < -62 && q > -101) d('saone', 3, { i: pier ? 0 : 1, pause: 90, valide: 2 }); } if (c.sf?.bois && ID === 'annecy') d('ponton', 2, { pause: 150, valide: 2 });
    if ((c.sf?.boue || 0) > .75) d('boue', 2, { pause: 48, valide: 1.5 }); if (c.pente > .12) { if ((this.raide += dt) > .8) d('butte', 2, { pause: 60, valide: 1.5 }); } else this.raide = 0;
    if (c.reserve < REGLAGES.reserve * .12) d('fatigue', 3, { pause: 38 }); if (c.reserve < REGLAGES.reserve * .25) this.vide = 1; else if (this.vide && c.reserve > REGLAGES.reserve * .7) { this.vide = 0; d('relance', 2, { pause: 45, valide: 3 }); } if (c.boueVelo > .65 && ecart(DEPART, s) < 60 && ecart(DEPART, s) > 0 && n < TOURS) d('stand', 2, { pause: 60, valide: 4 });
    for (const o of j.tous) if (o !== c) { const q = o.dist - c.dist; if (o.etat === 'chute') { if (!this.chutes.has(o.i) && q > 0 && q < 22) { this.chutes.add(o.i); d('autre_chute', 4, { pause: 12 }); } } else this.chutes.delete(o.i); }
    // remplissage quand il ne se passe rien
    if (this.s.enCours || this.s.file.length) this.plein = 6 + Math.random() * 8; else if ((this.plein -= dt) < 0 && reste > 260) {
      const pr = Math.min(...j.tous.filter(o => o !== c).map(o => Math.abs(o.dist - c.dist))), k = Math.random(); this.plein = 5;
      if (k < .28 && p > 1 && l[0].nom === l[0].cle && this.s.textes?.['mene_' + l[0].i]) d('mene_' + l[0].i, 1, { pause: 50 }); else if (k < .42 && pr < 3) d('groupe', 1, { pause: 45 }); else if (k < .5 && pr > 14) d('solo', 1, { pause: 60, i: p === 1 ? 1 : 0 }); else if (NUIT && k < .58 && this.s.textes?.nuit) d('nuit', 1, { pause: 120 }); else if (k < .66 && this.s.textes?.['decor_' + ID]) d('decor_' + ID, 1, { pause: 80 }); else d('causerie', 1, { pause: 16 });
    }
  }
  arrivee(p) { this.s.file.length = 0; this.s.arrivee(p); this.s.dire(p === 1 ? 'victoire' : p <= 3 ? 'fin_podium' : p <= 9 ? 'fin_milieu' : 'fin_loin', 5, { delai: .3, valide: 8, i: p === 1 && ID !== 'flandres' ? 0 : undefined }); }
}
