// p2_temoins.js : session principale, vague 27 (19/12). TEMOINS PLANTES pour work/W27-V/verif_p2.js (partie 2 de W27-B :
// une cle periodique libre + deux flux, tableaux differents par etage). Chiffreur ecrit a part : il chiffre lettre par
// lettre, etage par etage, dans l'ordre des positions, et n'importe ni le solveur ni le code du sous-agent.
// Role    : clairs de work/W4-G/clairs.txt (mots connus en 21-33 et 63-73). Etage : sortie = lettre de rang
//           (e*A(entree) + add) mod 26 dans SON tableau. Cle : e = ek, add = k[i mod p] (cle au hasard). Flux A (etage
//           libre le plus bas) et B (le plus haut) : formes V (+1,+1), W (+1,-1), B (-1,+1), add = sw * x ; x = rang,
//           dans le tableau de l'etage, de la lettre du flux (AC(L) : chiffre i-L ; AP(L) : clair i-L ; avant L, une
//           amorce au hasard ; RK(w) : fenetre w), ou le chiffre du flux Gromark n (ordre : regle 1 puis 2, amorces de
//           2 a 5 chiffres, doublons retires).
// Usage   : node work/W27-V/p2_temoins.js
// Sorties : work/W27-V/p2_temoins.txt (id<TAB>texte), work/W27-V/p2_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, EW = [1, 1, -1], SW = [1, -1, 1];
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const WIN = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); WIN.push(s); } } }
const GRS = []; { const vus = new Set();
  for (const regle of [1, 2]) for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) { const k = String(a).padStart(L, '0').split('').map(Number);
    for (let n = L; n < 97; n++) k.push((regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10); const s = k.join(''); if (vus.has(s)) continue; vus.add(s); GRS.push(k); } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const plans = [ // lot, type A, n A, type B, n B, tableaux, place de la cle, forme A, forme B, ek, p, clair
  ['B3', 'AC', 5, 'AP', 3, [1, 0, 1], 0, 1, 2, -1, 7, 0], ['B3', 'AP', 40, 'AC', 17, [0, 1, 1], 2, 0, 1, 1, 3, 1],
  ['B5', 'AP', 2, 'RK', 12345, [1, 1, 0], 1, 2, 0, -1, 13, 2], ['B5', 'RK', 0, 'AP', 41, [0, 0, 1], 0, 1, 1, 1, 4, 3],
  ['G2', 'AP', 1, 'GR', 200000, [1, 0, 0], 2, 0, 2, -1, 20, 4], ['G2', 'GR', 7, 'AP', 6, [0, 1, 0], 1, 2, 1, 1, 5, 0],
  ['B1', 'AC', 30, 'AC', 1, [0, 1, 1], 1, 1, 0, -1, 19, 1], ['B4', 'AP', 3, 'AP', 42, [1, 1, 0], 0, 2, 2, -1, 2, 2]];
const secrets = []; let lignes = '';
plans.forEach((pl, n) => { const [lot, tyA, nA, tyB, nB, tab, kp, fA, fB, ek, p, clair] = pl, r = rng(2790 + n), P = clairs[clair], k = Array.from({ length: p }, () => Math.floor(r() * 26)); let C = '';
  const amorce = Array.from({ length: 97 }, () => AL[0][Math.floor(r() * 26)]);
  for (let i = 0; i < 97; i++) { let l = P[i], premier = true;
    for (let s = 0; s < 3; s++) { const T = AL[tab[s]];
      if (s === kp) { l = T[m26(ek * T.indexOf(l) + k[i % p])]; continue; }
      const ty = premier ? tyA : tyB, nn = premier ? nA : nB, fo = premier ? fA : fB; premier = false;
      const x = ty === 'GR' ? GRS[nn][i] : T.indexOf(ty === 'AC' ? (i >= nn ? C[i - nn] : amorce[i]) : ty === 'AP' ? (i >= nn ? P[i - nn] : amorce[i]) : WIN[nn][i]);
      l = T[m26(EW[fo] * T.indexOf(l) + SW[fo] * x)]; }
    C += l; }
  const nomF = (ty, nn) => ty === 'RK' ? 'fen#' + nn : ty === 'GR' ? 'gr#' + nn : ty + nn, id = 'P' + (n + 1);
  const nom = tab.map(x => 'SK'[x]).join('') + ' cle@' + (kp + 1) + ' A=' + 'VWB'[fA] + ' B=' + 'VWB'[fB] + ' ek' + (ek > 0 ? '+' : '-');
  lignes += id + '\t' + C + '\n'; secrets.push({ id, n, lot, nom, arr: tyA + ',' + tyB, fluxA: nomF(tyA, nA), fluxB: nomF(tyB, nB), p, lags: [tyA, tyB].map((ty, j) => (ty === 'AC' || ty === 'AP') ? (j ? nB : nA) : null).filter(x => x !== null), clair: P }); });
fs.writeFileSync('work/W27-V/p2_temoins.txt', lignes); fs.writeFileSync('work/W27-V/p2_temoins_secrets.json', JSON.stringify(secrets, null, 1));
console.log(secrets.map(s => [s.id, s.lot, s.nom, s.arr, s.fluxA, s.fluxB, 'p ' + s.p].join(' ; ')).join('\n'));
