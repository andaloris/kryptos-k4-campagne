// W27-B chiffreur27c.js : CHIFFREUR de temoins E71 (T1 : deux cles libres + un etage a fenetre ; T3a : une cle libre au milieu + deux fenetres) sous lettre perdue ou ajoutee (delta = -1 ou +1), ECRIT A PART du solveur (n'importe pas w27c.cs).
// Hypothese chiffree (plan.md, partie 1b) : etage = ALPHABET[(e*rang(entree) + kappa) mod 26] dans son tableau (S = std, K = KRYPTOS), lettre transmise entre etages ; kappa = cle[x mod p] (etage libre) ou sw*rang(win[x]) (etage a fenetre) ;
//   x = INDICE VRAI ; clair vrai = clair de 97 lettres avec une lettre 'Q' inseree (delta +1) ou retiree (delta -1) a l'indice 40 ; le texte grave = chiffre vrai sans la lettre g (delta +1) ou avec une lettre quelconque inseree a g (delta -1).
// Fournit : encryptStages(spec), expectedEff(delta, pa, pb) (verifications T1 attendues, union-find) et expectedV(delta, p) (T3a : 24 - classes). Usage : module.
'use strict';
const CH = require('./chiffreur27.js');
const AL = { S: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', K: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' }; const FORMS = { V: [1, 1], W: [1, -1], B: [-1, 1] };
const mod = (x, m) => ((x % m) + m) % m;
// spec : { plain (97), delta, tabs 'SKS', kinds ['F','X','F'] | ['X','F','X'], es [3], ss [3], periods [pa,pb] ou [p], keys [[..],[..]], wins [win ou null...] (une fenetre par etage 'X'), g, filler }
function encryptStages(spec) {
  const P = CH.truePlain(spec.plain, spec.delta), n = P.length, C = new Array(n);
  for (let x = 0; x < n; x++) { let L = P[x], fi = 0, wi = 0;
    for (let s = 0; s < 3; s++) { const al = AL[spec.tabs[s]], r = al.indexOf(L); let kap;
      if (spec.kinds[s] === 'F') { kap = spec.keys[fi][x % spec.periods[fi]]; fi++; } else { const w = spec.wins[wi++]; kap = spec.ss[s] * (x < 97 ? al.indexOf(w[x]) : 0); }
      L = al[mod(spec.es[s] * r + kap, 26)]; }
    C[x] = L; }
  const trueC = C.join(''); return { trueC, trueP: P, engraved: CH.engrave(trueC, spec.delta, spec.g, spec.filler || 'Z') };
}
// effB (E39, work/W21-C/plan.md) = cycles du graphe biparti - 1 (jauge additive libre quand deux etages libres ont le meme tableau ou non : la valeur du solveur de reference se lit ainsi, verifiee sur TC01 (5,6) : 14 cycles, effB 13)
function expectedEff(delta, pa, pb) { return CH.expectedChecks(CH.knownIdx(delta), pa, pb) - 1; }
function expectedV(delta, p) { const xs = CH.knownIdx(delta); return xs.length - new Set(xs.map(x => x % p)).size; }
module.exports = { AL, FORMS, encryptStages, expectedEff, expectedV };
