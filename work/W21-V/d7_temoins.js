// work/W21-V/d7_temoins.js : session principale, vague 21. TEMOINS PLANTES pour verif_d7.js (trois etages alignes,
// deux cles periodiques libres + une fenetre, tableaux differents d'un etage a l'autre). Chiffreur ecrit a part :
// il chiffre lettre par lettre, etage par etage, et n'importe ni verif_d7.js ni le code du sous-agent.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt (mots connus en 21-33 et 63-73). Un etage : sortie = lettre de
//           rang (e*A(entree) + kappa_i) mod 26 dans son tableau A. Etage a flux : e = ew, kappa_i = sw * rang de la
//           lettre i de la fenetre ; etages a cle : e = ea ou eb, kappa_i = ka[i mod pa] ou kb[i mod pb], cles au hasard.
//           Ordre des etages : pos = place du flux (0, 1, 2) ; la cle a est le premier etage a cle.
// Usage   : node work/W21-V/d7_temoins.js
// Sorties : work/W21-V/d7_temoins.txt (id<TAB>texte), work/W21-V/d7_temoins_secrets.json (avec v, fenetre, pa, pb).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return [f[0], f[1].toUpperCase().replace(/[^A-Z]/g, '')]; }));
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const etage = (al, e, kappa, ch) => al[m26(e * al.indexOf(ch) + kappa)];
function fabrique(w) { const r = rng(w.graine), P = clairs[w.clair], win = sculpt.get(w.ligne).substr(w.o, 97); if (win.length !== 97) throw new Error('fenetre');
  const ka = Array.from({ length: w.pa }, () => Math.floor(r() * 26)), kb = Array.from({ length: w.pb }, () => Math.floor(r() * 26));
  const tabs = w.tableaux.map(x => AL[x]), ew = w.forme === 2 ? -1 : 1, sw = w.forme === 1 ? -1 : 1; let C = '';
  for (let i = 0; i < 97; i++) { let ch = P[i], cle = 0;
    for (let st = 0; st < 3; st++) { const al = tabs[st];
      if (st === w.pos) ch = etage(al, ew, sw * al.indexOf(win[i]), ch);
      else { ch = cle === 0 ? etage(al, w.ea, ka[i % w.pa], ch) : etage(al, w.eb, kb[i % w.pb], ch); cle++; } }
    C += ch; }
  return C; }
const W = [
  { id: 'D7T1', pos: 0, tableaux: [0, 1, 0], forme: 0, ea: 1, eb: 1, pa: 3, pb: 10, ligne: 'pt:K3', o: 40, clair: 0, graine: 91 },
  { id: 'D7T2', pos: 1, tableaux: [1, 1, 0], forme: 2, ea: 1, eb: -1, pa: 13, pb: 2, ligne: 'ct:K2', o: 55, clair: 1, graine: 92 },
  { id: 'D7T3', pos: 2, tableaux: [0, 0, 1], forme: 1, ea: -1, eb: 1, pa: 2, pb: 15, ligne: 'pt:K2eng', o: 10, clair: 2, graine: 93 },
  { id: 'D7T4', pos: 1, tableaux: [1, 0, 1], forme: 0, ea: -1, eb: -1, pa: 7, pb: 11, ligne: 'pt:K2cor', o: 120, clair: 3, graine: 94 },
  { id: 'D7T5', pos: 0, tableaux: [1, 0, 0], forme: 2, ea: 1, eb: 1, pa: 8, pb: 10, ligne: 'ct:K3', o: 200, clair: 4, graine: 95 },
];
for (const w of W) { const t = w.tableaux[0] * 4 + w.tableaux[1] * 2 + w.tableaux[2]; w.v = ((t * 3 + w.pos) * 3 + w.forme) * 4 + (w.ea < 0 ? 2 : 0) + (w.eb < 0 ? 1 : 0); w.fenetre = sculpt.get(w.ligne).substr(w.o, 97); }
fs.writeFileSync('work/W21-V/d7_temoins.txt', W.map(w => w.id + '\t' + fabrique(w)).join('\n') + '\n');
fs.writeFileSync('work/W21-V/d7_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.length + ' temoins ecrits');
