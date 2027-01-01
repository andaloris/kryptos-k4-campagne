// work/W24-V/w24b1_temoins.js : session principale, vague 24. CHIFFREUR A PART des temoins de verif_w24b1.js (n'importe
// aucun solveur) : masque mu au hasard (graine fixe), cle kappa de periode p, pas t_i = d*floor(i/q), signe s :
//   a : A(C) = mu[A(P)] - kappa + s*t          b : A(C) = mu^-1[A(P) + kappa] + s*t
//   c : A(C) = mu^-1[A(P) + s*t + kappa]       d : A(C) = mu[A(P) + s*t] - kappa        (kappa = kappa[i mod p])
// Clairs : work/W4-G/clairs.txt.  Usage : node work/W24-V/w24b1_temoins.js
// Sorties : work/W24-V/w24b1_tem.txt (4 temoins, id<TAB>texte), w24b1_tem_<id>.txt (le temoin puis M01-M20, pour le
//           programme du sous-agent), w24b1_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N), MEL = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).slice(1);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const W = [ { id: 'U1', place: 'a', tab: 0, s: 1, p: 3, kappa: [4, 17, 9], q: 3, d: 7, clair: 0 }, { id: 'U2', place: 'b', tab: 1, s: -1, p: 5, kappa: [1, 22, 13, 8, 19], q: 5, d: 25, clair: 1 },
  { id: 'U3', place: 'c', tab: 1, s: 1, p: 2, kappa: [11, 3], q: 26, d: 1, clair: 2 }, { id: 'U4', place: 'd', tab: 0, s: -1, p: 7, kappa: [6, 0, 21, 15, 2, 24, 10], q: 1, d: 12, clair: 3 } ];
const lignes = [];
for (const w of W) { const r = rng(800 + W.indexOf(w)), mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; } const inv = new Array(26); mu.forEach((v, x) => { inv[v] = x; });
  const al = AL[w.tab], C = Array.from(CL[w.clair], (ch, i) => { const P = al.indexOf(ch), t = w.s * w.d * Math.floor(i / w.q), k = w.kappa[i % w.p];
    return al[m26(w.place === 'a' ? mu[P] - k + t : w.place === 'b' ? inv[m26(P + k)] + t : w.place === 'c' ? inv[m26(P + t + k)] : mu[m26(P + t)] - k)]; }).join('');
  w.chiffre = C; lignes.push(w.id + '\t' + C); fs.writeFileSync('work/W24-V/w24b1_tem_' + w.id + '.txt', [w.id + '\t' + C].concat(MEL).join('\n') + '\n'); }
fs.writeFileSync('work/W24-V/w24b1_tem.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W24-V/w24b1_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(lignes.length + ' temoins');
