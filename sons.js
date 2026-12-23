// SONS : enregistrements libres mixés en direct (res/son/) et commentaires en français (res/voix.mp3).
const BOUCLES = ['terre', 'boue', 'sable', 'neige', 'bois', 'roue', 'souffle', 'vent', 'nature', 'pluie', 'public', 'rumeur'];
const COURTS = ['ovation', 'chute0', 'chute1', 'choc', 'reception', 'saut', 'porter', 'cale', 'velcro', 'crevaison', 'sifflet', 'cloche', 'eclat', ...['boue', 'herbe', 'bois', 'neige'].flatMap(t => [0, 1, 2].map(i => `pas_${t}${i}`))];
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), au = Math.random;
export class Sons {
  constructor() { this.volume = 1; this.voixActive = true; this.b = {}; this.n = {}; this.sacs = {}; this.file = []; this.muet = 0; this.vu = {}; this.sousTitre = () => {}; }
  /* le navigateur n'autorise le son qu'après un premier clic */
  demarrer() {
    if (this.a) { this.a.resume(); return; }
    try { this.a = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const a = this.a, bus = (v, vers) => { const g = a.createGain(); g.gain.value = v; g.connect(vers); return g; };
    const lim = a.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .18; lim.connect(a.destination);
    this.sortie = bus(this.volume, lim); this.fond = bus(1, this.sortie); this.effets = bus(1, this.sortie); this.parole = bus(1.15, this.sortie);
    this.charger();
  }
  async charger() {
    const lire = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return r; };
    const un = async n => { try { this.b[n] = await this.a.decodeAudioData(await (await lire(`./res/son/${n}.mp3`)).arrayBuffer()); } catch { return; } if (BOUCLES.includes(n)) this.lancer(n); };
    try { this.pts = await (await lire('./res/son/boucles.json')).json(); } catch { this.pts = {}; }
    this.banque(this.choix || 'voix_a');
    const L = [...BOUCLES, ...COURTS]; await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (L.length) await un(L.shift()); }));
  }
  /* voix_a : imitation de la voix du créateur du jeu ; voix : voix de synthèse */
  async banque(n) { this.choix = n; if (!this.a) return; const m = this.banques ||= {}; try { m[n] ||= Promise.all([fetch(`./res/${n}.json`).then(r => r.json()), fetch(`./res/${n}.mp3`).then(r => r.arrayBuffer())]); const [t, o] = await m[n]; if (this.choix !== n) return; this.taire(); this.sacs = {}; this.der = {}; this.textes = t; this.octets = o; } catch { delete m[n]; } }
  lancer(n) { const a = this.a, s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(), [d, f] = this.pts[n] || [0, this.b[n].duration]; s.buffer = this.b[n]; s.loop = true; s.loopStart = d; s.loopEnd = f; k.type = 'lowpass'; k.frequency.value = 16000; g.gain.value = 0; s.connect(k); k.connect(g); g.connect(['public', 'rumeur', 'nature', 'pluie', 'vent'].includes(n) ? this.fond : this.effets); s.start(0, d + au() * (f - d)); this.n[n] = { s, k, g }; }
  jouer(n, vol = 1, taux = 1, delai = 0) { const a = this.a, b = this.b[n]; if (!a || !b) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = taux * (.96 + au() * .08); g.gain.value = vol; s.connect(g); g.connect(this.effets); s.start(a.currentTime + delai); }
  /* coup de carabine synthétisé, puis coin-coin du canard touché */
  coup(ok, vol = 1) { const a = this.a; if (!a) return; const t = a.currentTime, n = Math.floor(a.sampleRate * .5); if (!this.bruit) { this.bruit = a.createBuffer(1, n, a.sampleRate); const d = this.bruit.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (au() * 2 - 1); }
    const env = (f, g0, dur, type = 'lowpass', dep = 0) => { const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.bruit; k.type = type; k.frequency.value = f; g.gain.setValueAtTime(g0 * vol, t + dep); g.gain.exponentialRampToValueAtTime(.0008, t + dep + dur); s.connect(k); k.connect(g); g.connect(this.effets); s.start(t + dep); s.stop(t + dep + dur); }; env(5200, 1.1, .07); env(900, .9, .22); env(420, .28, .45, 'lowpass', .09);
    if (ok) for (const [dep, f0, du] of [[.10, 430, .13], [.27, 390, .19]]) { const o = a.createOscillator(), q = t + dep, g = a.createGain(), k = a.createBiquadFilter(), k2 = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * .8, q); o.frequency.linearRampToValueAtTime(f0, q + du * .25); o.frequency.exponentialRampToValueAtTime(f0 * .62, q + du); k.type = k2.type = 'bandpass'; k.frequency.value = 1150; k.Q.value = 3.2; k2.frequency.value = 2500; k2.Q.value = 4; g.gain.setValueAtTime(.0001, t); g.gain.setValueAtTime(.0001, q); g.gain.exponentialRampToValueAtTime(1.0 * vol, q + .015); g.gain.exponentialRampToValueAtTime(.001, q + du); o.connect(k); o.connect(k2); k.connect(g); k2.connect(g); g.connect(this.effets); o.start(q); o.stop(q + du + .02); } else env(1500, .22, .10, 'bandpass', .07); }
  evenement(e) {
    switch (e.type) {
      case 'tir': this.coup(e.ok); break;
      case 'chute': this.jouer('chute' + (au() < .5 ? 0 : 1), 1); break;
      case 'choc': this.jouer('choc', .55); break;
      case 'saut': this.jouer('saut', .8); break;
      case 'porter': this.jouer('porter', .9); break;
      case 'geste': case 'parfait': if (/Changement/.test(e.texte)) this.jouer('velcro', .9); else if (/Descente|pied/.test(e.texte)) this.jouer('cale', 1); else if (/Remont/.test(e.texte)) this.jouer('cale', .8, .9); break;
      case 'rate': if (/Crevaison/.test(e.texte)) this.jouer('crevaison', .9); else this.jouer('choc', .5, 1.15); break;
    }
  }
  depart() { this.jouer('sifflet', .9); this.jouer('ovation', .8, 1, .25); }
  dernierTour() { this.jouer('cloche', .9); this.jouer('ovation', .45, 1, .6); }
  arrivee(place) { this.jouer('ovation', place <= 3 ? 1.1 : .6); }
  suivre(dt, c, foule, pluie, neige, voisins, actif) {
    const a = this.a; if (!a) return; const t = a.currentTime, v = c.v, s = c.sf || {}, velo = c.etat === 'velo', sol = velo && !c.h ? Math.min(1, v / 8) : 0;
    const r = (n, g, taux, f, tc = .12) => { const o = this.n[n]; if (!o) return; o.g.gain.setTargetAtTime(actif ? g : 0, t, tc); if (taux) o.s.playbackRate.setTargetAtTime(taux, t, .15); if (f) o.k.frequency.setTargetAtTime(f, t, .15); };
    const bois = s.bois ? 1 : 0, sable = s.sable || 0, boue = (s.boue || 0) * (1 - bois), nei = neige * (1 - bois) * (1 - sable), terre = (1 - bois) * (1 - sable) * (1 - boue * .7) * (1 - nei * .8), tx = .72 + v * .045, clair = 700 + v * 420, av = Math.min(1, voisins * .3);
    r('terre', terre * (sol ** 1.2 * .62 + av * .10), tx, clair); r('boue', boue * (sol * .85 + av * .12), .75 + v * .035, 900 + v * 380); r('sable', sable * sol * .8, tx, clair + 900); r('neige', nei * sol * .7, tx, clair + 300); r('bois', bois * sol * .75, .7 + v * .06, 2600);
    r('roue', velo && c.P < 25 && v > 1.2 ? Math.min(.38, .12 + v * .03) : 0, .45 + v * .07, 0, .05);
    const ef = borne((c.fc - 138) / 45, 0, 1); r('souffle', ef * .42, .85 + ef * .38, 2600 + ef * 1500, .6);
    r('vent', Math.min(.75, .10 + v * v * .0055), .9 + v * .012, 500 + v * 330, .3); r('nature', .8 * (1 - pluie * .7) * (1 - foule * .5), 0, 0, .8); r('pluie', pluie * .8, 0, 0, .8);
    r('public', foule ** 1.3 * 1.0, 0, 5000 + foule * 9000, .5); r('rumeur', .22 + foule * .35, 0, 0, .8);
    const parle = this.enCours ? .5 : 1; this.fond.gain.setTargetAtTime(parle, t, .25); this.effets.gain.setTargetAtTime(this.enCours ? .78 : 1, t, .25);
    if (!actif) return;
    if (!velo && c.etat !== 'chute' && Math.floor(c.foulee / Math.PI) !== this.pas) { this.pas = Math.floor(c.foulee / Math.PI); const q = bois ? 'bois' : boue > .35 ? 'boue' : nei > .4 ? 'neige' : 'herbe'; this.jouer(`pas_${q}${Math.floor(au() * 3)}`, .75 + au() * .2); }
    if (this.vol && !c.h) this.jouer('reception', .8); this.vol = c.h > .12;
    if (velo && boue > .7 && v > 4 && au() < dt * .9) this.jouer('eclat', .35, .8 + au() * .4);
  }
  /* ---------- commentaires ---------- */
  dire(cle, prio = 2, o = {}) {    // prio 1 remplissage … 5 arrivée ; délai avant de parler, durée de validité
    if (!this.voixActive || !this.textes || !this.a) return false; if (!this.textes[cle]) cle = cle.startsWith('intro_') ? 'intro_sec' : { saut: 'parfait', accroche: 'rubalise', chaine: 'crevaison' }[cle]; const nb = this.textes[cle]?.length; if (!nb) return false; if (o.i >= nb) { o = { ...o, i: undefined, pause: 40 }; } const t = this.a.currentTime; if (o.pause && t - (this.vu[cle] ?? -1e9) < o.pause) return false; this.vu[cle] = t;
    this.file.push({ cle, prio, t0: t + (o.delai || 0), fin: t + (o.delai || 0) + (o.valide ?? 2.5), i: o.i }); return true;
  }
  tirer(cle) { const n = this.textes[cle].length; let s = this.sacs[cle]; if (!s?.length) { s = [...Array(n).keys()].sort(() => au() - .5); if (n > 1 && s[0] === this.der?.[cle]) s.push(s.shift()); this.sacs[cle] = s; } const i = s.shift(); (this.der ||= {})[cle] = i; return i; }
  async parler(q) {
    const [d, l, txt, dur] = this.textes[q.cle][q.i ?? this.tirer(q.cle)], jeton = this.enCours = { prio: q.prio, fin: this.a.currentTime + dur + .4 }; let b; try { b = await this.a.decodeAudioData(this.octets.slice(d, d + l)); } catch { this.enCours = null; return; }
    if (this.enCours !== jeton) return; const s = this.a.createBufferSource(), g = this.a.createGain(); s.buffer = b; s.connect(g); g.connect(this.parole); s.start(); jeton.s = s; jeton.g = g; jeton.fin = this.a.currentTime + b.duration; this.sousTitre(txt.slice(2), txt[0]);
    s.onended = () => { if (this.enCours === jeton) { this.enCours = null; this.muet = this.a.currentTime; this.sousTitre(''); } };
  }
  couper() { const e = this.enCours; if (e) { if (e.g) { const t = this.a.currentTime; e.g.gain.setTargetAtTime(0, t, .03); e.s.stop(t + .15); } this.enCours = null; this.muet = this.a.currentTime; this.sousTitre(''); } }
  taire() { this.file.length = 0; this.couper(); }
  regie() {      // choisit la prochaine phrase : la plus importante d'abord, les vieilles sont oubliées
    if (!this.a || !this.textes) return; const t = this.a.currentTime; if (this.enCours && t > this.enCours.fin + 1.5) { this.enCours = null; this.muet = t; this.sousTitre(''); }
    this.file = this.file.filter(q => q.fin > t); const p = this.file.filter(q => q.t0 <= t).sort((a, b) => b.prio - a.prio)[0]; if (!p) return;
    if (this.enCours) { if (p.prio >= 4 && p.prio > this.enCours.prio) this.couper(); else return; }
    if (t - this.muet < [0, 5, 1.1, .5, .15, .15][p.prio]) return; this.file.splice(this.file.indexOf(p), 1); this.parler(p);
  }
  regler(v) { this.volume = v; if (this.sortie) this.sortie.gain.value = v; }
}
