// d7d_t3a_temoins.js : session principale, vague 27 (19/12). TEMOINS PLANTES AVEC LETTRE PERDUE OU AJOUTEE pour
// work/W27-V/verif_d7_t3a_d.js (lot T3a de E71 : fenetre A a l'etage 1, cle periodique libre a l'etage 2, fenetre B a
// l'etage 3, tableaux differents par etage). Chiffreur ecrit a part, lettre par lettre a l'indice VRAI, puis une lettre
// du chiffre est retiree (delta +1, indice vrai g 34-63) ou ajoutee (delta -1, indice grave g 34-62). N'importe aucun
// solveur. Clairs : work/W4-G/clairs.txt, avec une lettre inseree ou retiree en 45 pour placer les mots connus aux
// indices vrais. Un etage : sortie = lettre de rang (e*A(entree) + kappa) mod 26 dans SON tableau ; formes de flux
// V (+1,+1), W (+1,-1), B (-1,+1) ; nom de variante comme le solveur : « SKK cle@2 A=W B=W ek+ ».
// Usage   : node work/W27-V/d7d_t3a_temoins.js
// Sorties : work/W27-V/d7d_t3a_temoins_d1.txt, d7d_t3a_temoins_d-1.txt (id<TAB>texte), d7d_t3a_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, EW = [1, 1, -1], SW = [1, -1, 1];
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const WIN = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); WIN.push(s + (tx[o + 97] || 'A')); } } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const plans = [ // delta, g, clair, fenetre A, fenetre B, tableaux, forme A, forme B, e, p
  [1, 34, 0, 100, 17000, [0, 1, 1], 1, 2, -1, 7], [1, 63, 1, 9000, 9000, [1, 0, 1], 0, 0, 1, 18], [1, 48, 2, 4321, 1234, [1, 1, 0], 2, 1, -1, 13],
  [-1, 34, 3, 17429, 0, [0, 0, 1], 2, 2, 1, 6], [-1, 62, 4, 555, 16161, [0, 1, 0], 1, 0, -1, 17], [-1, 49, 0, 12000, 3000, [1, 0, 0], 0, 1, 1, 11]];
const secrets = [], lignes = { '1': '', '-1': '' };
plans.forEach((pl, n) => { const [delta, g, clair, wa, wb, tab, fa, fb, e, p] = pl, r = rng(2750 + n), P0 = clairs[clair];
  const P = delta === 1 ? P0.slice(0, 45) + 'Q' + P0.slice(45) : P0.slice(0, 45) + P0.slice(46);
  if (P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63 + delta, 11) !== 'BERLINCLOCK') throw new Error('clair');
  const k = Array.from({ length: p }, () => Math.floor(r() * 26)), T = tab.map(x => AL[x]); let C = '';
  for (let x = 0; x < P.length; x++) { let ch = P[x];
    ch = T[0][m26(EW[fa] * T[0].indexOf(ch) + SW[fa] * T[0].indexOf(WIN[wa][x]))];
    ch = T[1][m26(e * T[1].indexOf(ch) + k[x % p])];
    ch = T[2][m26(EW[fb] * T[2].indexOf(ch) + SW[fb] * T[2].indexOf(WIN[wb][x]))]; C += ch; }
  const G = delta === 1 ? C.slice(0, g) + C.slice(g + 1) : C.slice(0, g) + String.fromCharCode(65 + Math.floor(r() * 26)) + C.slice(g);
  if (G.length !== 97) throw new Error('longueur');
  const id = 'U' + (n + 1), nom = tab.map(x => 'SK'[x]).join('') + ' cle@2 A=' + 'VWB'[fa] + ' B=' + 'VWB'[fb] + ' ek' + (e > 0 ? '+' : '-');
  lignes[delta] += id + '\t' + G + '\n'; secrets.push({ id, delta, g, wa, wb, nom, p }); });
fs.writeFileSync('work/W27-V/d7d_t3a_temoins_d1.txt', lignes['1']); fs.writeFileSync('work/W27-V/d7d_t3a_temoins_d-1.txt', lignes['-1']);
fs.writeFileSync('work/W27-V/d7d_t3a_temoins_secrets.json', JSON.stringify(secrets, null, 1)); console.log(secrets.map(s => JSON.stringify(s)).join('\n'));
