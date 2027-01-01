// w27a_temoins.js : session principale, vague 27 (19/12). TEMOINS PLANTES AVEC LETTRE PERDUE OU AJOUTEE pour
// work/W27-V/verif_w27a_naif.js (masque libre + cle periodique + autocle par le chiffre). Chiffreur ecrit a part, a
// l'indice VRAI x : cote clair : X = M[A(P)] - k[x mod p] ; cote chiffre : X = M[A(P) + k[x mod p]] (M = permutation au
// hasard) ; puis A(C[x]) = X + A(C[x-L]) (signe « - ») ou X - A(C[x-L]) (signe « + »), amorce au hasard avant L.
// Puis une lettre du chiffre est retiree (delta +1, indice vrai g) ou ajoutee (delta -1, indice grave g).
// Clairs : work/W4-G/clairs.txt avec une lettre inseree ou retiree en 45. N'importe aucun solveur.
// Usage   : node work/W27-V/w27a_temoins.js
// Sorties : work/W27-V/w27a_temoins_d1.txt, w27a_temoins_d-1.txt (id<TAB>texte), w27a_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const plans = [ // delta, g, L, p, tableau, signe, cote, clair
  [1, 47, 20, 3, 1, '-', 'clair', 0], [1, 63, 1, 2, 0, '+', 'chiffre', 1], [1, 34, 7, 1, 1, '+', 'clair', 2],
  [-1, 34, 30, 1, 0, '-', 'chiffre', 3], [-1, 62, 5, 3, 1, '+', 'clair', 4], [-1, 48, 12, 2, 0, '-', 'chiffre', 0]];
const secrets = [], lignes = { '1': '', '-1': '' };
plans.forEach((pl, n) => { const [delta, g, L, p, tb, signe, cote, clair] = pl, r = rng(2710 + n), A = AL[tb], P0 = clairs[clair];
  const P = delta === 1 ? P0.slice(0, 45) + 'Q' + P0.slice(45) : P0.slice(0, 45) + P0.slice(46);
  if (P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63 + delta, 11) !== 'BERLINCLOCK') throw new Error('clair');
  const M = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; }
  const k = Array.from({ length: p }, () => Math.floor(r() * 26)); let C = '';
  for (let x = 0; x < P.length; x++) { const a = A.indexOf(P[x]), X = cote === 'clair' ? m26(M[a] - k[x % p]) : M[m26(a + k[x % p])], src = x >= L ? A.indexOf(C[x - L]) : Math.floor(r() * 26);
    C += A[m26(signe === '-' ? X + src : X - src)]; }
  const G = delta === 1 ? C.slice(0, g) + C.slice(g + 1) : C.slice(0, g) + String.fromCharCode(65 + Math.floor(r() * 26)) + C.slice(g);
  if (G.length !== 97) throw new Error('longueur'); const id = 'A' + (n + 1); lignes[delta] += id + '\t' + G + '\n';
  secrets.push({ id, delta, g, L, p, tableau: ['std', 'KRYPTOS'][tb], signe, cote }); });
fs.writeFileSync('work/W27-V/w27a_temoins_d1.txt', lignes['1']); fs.writeFileSync('work/W27-V/w27a_temoins_d-1.txt', lignes['-1']);
fs.writeFileSync('work/W27-V/w27a_temoins_secrets.json', JSON.stringify(secrets, null, 1)); console.log(secrets.map(s => JSON.stringify(s)).join('\n'));
