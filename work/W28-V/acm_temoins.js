// acm_temoins.js : session principale, vague 28 (26/12). TEMOINS PLANTES pour work/W28-V/verif_acm.js (autocle en
// premier, masque libre, dernier etage y). Chiffreur ecrit a part, PAR ETAGES (du clair vers le chiffre) :
//   z_i = A(P_i) + s1 z_{i-L1} (i >= L1 ; avant : z_i = A(P_i) + s1 x amorce tiree au hasard) ; w_i = mu(z_i), mu
//   permutation de 0..25 tiree au hasard ; puis A(C_i) = w_i - s2 y_i, avec
//   lot RK : y_i = rang de la lettre i de la fenetre ; lot AC : y_i = A(C_{i-L2}) (i >= L2 ; avant : amorce au hasard).
// Le clair porte les 24 lettres connues justes : le vrai systeme doit etre coherent au jeu de base.
// Usage   : node work/W28-V/acm_temoins.js
// Sorties : work/W28-V/acm_temoins_<AC|RK>.txt (id<TAB>texte), acm_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, N = 97;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/).map(l => l.trim());
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const W = [], vues = new Set();
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); W.push(sub); } }
if (W.length !== 17430) throw new Error('fenetres');
const plans = [ // lot, tableau, L1, s1, flux (L2 ou fenetre), s2, clair
  ['AC', 0, 1, 1, 3, -1, 0], ['AC', 1, 2, -1, 7, 1, 1], ['AC', 1, 3, 1, 1, 1, 2], ['RK', 0, 1, -1, 4321, 1, 3], ['RK', 1, 2, 1, 17000, -1, 4], ['RK', 0, 5, -1, 99, -1, 0]];
const secrets = [], lignes = { AC: '', RK: '' };
plans.forEach((pl, q) => { const [lot, tb, L1, s1, fx, s2, ci] = pl, r = rng(9100 + 13 * q), A = AL[tb], P = clairs[ci];
  if (P.length !== N || P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair');
  const mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const z = new Array(N), C = new Array(N), t = lot === 'RK' ? Array.from(W[fx], ch => A.indexOf(ch)) : null;
  for (let i = 0; i < N; i++) { z[i] = m26(A.indexOf(P[i]) + s1 * (i >= L1 ? z[i - L1] : Math.floor(r() * 26))); const w = mu[z[i]];
    const y = lot === 'RK' ? t[i] : (i >= fx ? C[i - fx] : Math.floor(r() * 26)); C[i] = m26(w - s2 * y); }
  const id = 'N' + (q + 1); lignes[lot] += id + '\t' + C.map(c => A[c]).join('') + '\n';
  secrets.push({ id, lot, tableau: tb, L1, s1, flux: lot === 'AC' ? 'L2=' + fx : 'W' + fx, s2 }); });
for (const l of ['AC', 'RK']) fs.writeFileSync('work/W28-V/acm_temoins_' + l + '.txt', lignes[l]);
fs.writeFileSync('work/W28-V/acm_temoins_secrets.json', JSON.stringify(secrets, null, 1)); console.log(secrets.map(x => JSON.stringify(x)).join('\n'));
