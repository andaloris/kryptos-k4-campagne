// work/W21-V/d2_temoins.js : session principale, vague 21. TEMOINS PLANTES pour la cle a retroaction (classe D2),
// ecrits a part du verificateur (d2_verif.js) : ce fichier ne l'importe pas.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt (mots connus en 21-33 et 63-73) avec une cle a retroaction.
//           kappa_i suit la recurrence du modele ; les valeurs d'amorce (la ou la recurrence n'est pas definie) sont tirees.
//           forme 'C-P' : A(C_i) = kappa_i + A(P_i) ; forme 'C+P' : A(C_i) = kappa_i - A(P_i) ; A = rang dans le tableau.
//           R1 : kappa_i = a*kappa_(i-1) + b*x_(i-L) + e, x = A(C) (retro 'C') ou A(P) (retro 'P') ; amorce si i = 0 ou i < L.
//           R2 : kappa_i = a*kappa_(i-1) + b*kappa_(i-2) + e ; amorce pour i < 2.
//           R3 : kappa_i = a*kappa_(i-L) + e ; amorce pour i < L.
// Usage   : node work/W21-V/d2_temoins.js
// Sorties : work/W21-V/d2_temoins.txt (id<TAB>chiffre), work/W21-V/d2_temoins_secrets.json (parametres vrais).
'use strict';
const fs = require('fs');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const m = x => ((x % 26) + 26) % 26;
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function chiffre(t) {
  const al = t.tab === 'std' ? STD : KRY, P = clairs[t.clair], r = rng(t.graine), n = P.length;
  const kap = new Array(n), C = new Array(n);
  for (let i = 0; i < n; i++) {
    let k;
    if (t.modele === 'R1') {
      if (i === 0 || i < t.L) k = Math.floor(r() * 26);
      else { const x = t.retro === 'C' ? al.indexOf(C[i - t.L]) : al.indexOf(P[i - t.L]); k = m(t.a * kap[i - 1] + t.b * x + t.e); }
    } else if (t.modele === 'R2') {
      k = i < 2 ? Math.floor(r() * 26) : m(t.a * kap[i - 1] + t.b * kap[i - 2] + t.e);
    } else {
      k = i < t.L ? Math.floor(r() * 26) : m(t.a * kap[i - t.L] + t.e);
    }
    kap[i] = k;
    C[i] = al[t.forme === 'C-P' ? m(k + al.indexOf(P[i])) : m(k - al.indexOf(P[i]))];
  }
  return C.join('');
}
const T = [
  { id: 'D2T01', modele: 'R1', tab: 'std', forme: 'C-P', retro: 'C', a: 3, b: 5, e: 11, L: 1, clair: 0, graine: 11 },
  { id: 'D2T02', modele: 'R1', tab: 'kry', forme: 'C+P', retro: 'C', a: 7, b: 25, e: 0, L: 20, clair: 1, graine: 12 },
  { id: 'D2T03', modele: 'R1', tab: 'kry', forme: 'C-P', retro: 'P', a: 17, b: 2, e: 4, L: 5, clair: 2, graine: 13 },
  { id: 'D2T04', modele: 'R1', tab: 'std', forme: 'C+P', retro: 'P', a: 1, b: 9, e: 23, L: 42, clair: 3, graine: 14 },
  { id: 'D2T05', modele: 'R1', tab: 'std', forme: 'C-P', retro: 'C', a: 5, b: 0, e: 7, L: 1, clair: 4, graine: 15 },
  { id: 'D2T06', modele: 'R2', tab: 'std', forme: 'C-P', a: 1, b: 1, e: 0, clair: 0, graine: 16 },
  { id: 'D2T07', modele: 'R2', tab: 'kry', forme: 'C+P', a: 11, b: 4, e: 19, clair: 1, graine: 17 },
  { id: 'D2T08', modele: 'R3', tab: 'kry', forme: 'C-P', a: 3, e: 8, L: 2, clair: 2, graine: 18 },
  { id: 'D2T09', modele: 'R3', tab: 'std', forme: 'C+P', a: 21, e: 1, L: 12, clair: 3, graine: 19 },
  { id: 'D2T10', modele: 'R3', tab: 'std', forme: 'C-P', a: 9, e: 5, L: 42, clair: 4, graine: 20 },
];
fs.writeFileSync('work/W21-V/d2_temoins.txt', T.map(t => t.id + '\t' + chiffre(t)).join('\n') + '\n');
fs.writeFileSync('work/W21-V/d2_temoins_secrets.json', JSON.stringify(T, null, 1));
console.log(T.length + ' temoins ecrits');
