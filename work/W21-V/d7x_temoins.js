// work/W21-V/d7x_temoins.js : session principale, vague 21. TEMOINS PLANTES pour les lots T2a (cle progressive) et T2b
// (autocle par le chiffre en dernier etage) de W21-C, a passer dans SON programme (modes prog et ac de w21c.exe) :
// je n'ai pas recompte ces deux lots, ce sont mes temoins qui controlent ses generateurs de flux.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt par trois etages alignes a tableaux differents : deux cles
//           periodiques tirees au hasard (pa, pb) et un etage a flux. Un etage : sortie = lettre de rang
//           (e*A(entree) + kappa_i) mod 26 dans son tableau ; etage a flux : e = ew, kappa_i = sw * x_i.
//           PG : x_i = d*floor(i/q) mod 26, q = pa ou pb. AC : etage 3, x_i = rang dans le tableau 3 de la lettre
//           chiffree i - L (amorce au hasard pour i < L).  Formes : 0 V (+1,+1), 1 W (+1,-1), 2 B (-1,+1).
// Usage   : node work/W21-V/d7x_temoins.js
// Sorties : work/W21-V/d7x_temoins.txt (id<TAB>texte), work/W21-V/d7x_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, N = 97;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const etage = (al, e, kappa, ch) => al[m26(e * al.indexOf(ch) + kappa)];
function fabrique(w) { const r = rng(w.graine), P = clairs[w.clair];
  const ka = Array.from({ length: w.pa }, () => Math.floor(r() * 26)), kb = Array.from({ length: w.pb }, () => Math.floor(r() * 26)), amorce = Array.from({ length: N }, () => Math.floor(r() * 26));
  const tabs = w.tableaux.map(x => AL[x]), ew = w.forme === 2 ? -1 : 1, sw = w.forme === 1 ? -1 : 1, q = w.q === 'pa' ? w.pa : w.pb; let C = '';
  for (let i = 0; i < N; i++) { let ch = P[i], cle = 0;
    for (let st = 0; st < 3; st++) { const al = tabs[st];
      if (st === w.pos) { const x = w.lot === 'PG' ? (w.d * Math.floor(i / q)) % 26 : (i >= w.L ? al.indexOf(C[i - w.L]) : amorce[i]); ch = etage(al, ew, sw * x, ch); }
      else { ch = cle === 0 ? etage(al, w.ea, ka[i % w.pa], ch) : etage(al, w.eb, kb[i % w.pb], ch); cle++; } }
    C += ch; }
  w.nom = w.tableaux.map(x => 'SK'[x]).join('') + ' flux@' + (w.pos + 1) + ' ' + 'VWB'[w.forme] + ' ea' + (w.ea > 0 ? '+' : '-') + ' eb' + (w.eb > 0 ? '+' : '-'); w.clairTexte = P; return C; }
const W = [
  { id: 'D7P1', lot: 'PG', pos: 0, tableaux: [1, 0, 0], forme: 0, ea: 1, eb: -1, pa: 6, pb: 5, d: 11, q: 'pa', clair: 0, graine: 121 },
  { id: 'D7P2', lot: 'PG', pos: 2, tableaux: [0, 1, 0], forme: 2, ea: -1, eb: -1, pa: 4, pb: 7, d: 5, q: 'pb', clair: 1, graine: 122 },
  { id: 'D7A1', lot: 'AC', pos: 2, tableaux: [0, 1, 1], forme: 1, ea: 1, eb: 1, pa: 5, pb: 6, L: 7, clair: 2, graine: 123 },
  { id: 'D7A2', lot: 'AC', pos: 2, tableaux: [1, 1, 0], forme: 0, ea: -1, eb: 1, pa: 7, pb: 4, L: 15, clair: 3, graine: 124 },
];
fs.writeFileSync('work/W21-V/d7x_temoins.txt', W.map(w => w.id + '\t' + fabrique(w)).join('\n') + '\n');
fs.writeFileSync('work/W21-V/d7x_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' : ' + w.lot + ' ' + w.nom + ' (' + w.pa + ',' + w.pb + ')' + (w.lot === 'PG' ? ' d=' + w.d + ' q=' + (w.q === 'pa' ? w.pa : w.pb) : ' L=' + w.L)).join('\n'));
