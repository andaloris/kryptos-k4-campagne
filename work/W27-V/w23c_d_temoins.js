// w23c_d_temoins.js : session principale, vague 27 (19/12). TEMOINS PLANTES AVEC LETTRE PERDUE OU AJOUTEE pour
// work/W27-V/verif_w23c_d.js (E75 : deux cles periodiques libres + pas progressif + un flux, lots C3, C4, C5).
// Chiffreur ecrit a part, lettre par lettre a l'indice VRAI x : valeur dv = k1[x mod p1] + k2[x mod p2] + pas + s*t[x],
// pas = d*floor(x/q) (C4, C5) ou d1*floor(x/p1) + d2*floor(x/p2) (C3, sans flux) ; t = rang (dans le tableau) de la
// lettre x de la fenetre (C4) ou chiffre du flux Gromark (C5) ; chiffre : forme c-p, A(C) = dv + A(P) ; forme c+p,
// A(C) = dv - A(P) ; tableau std ou KRYPTOS. Puis une lettre du chiffre est retiree (delta +1, indice vrai g 34-63) ou
// ajoutee (delta -1, indice grave g 34-62). Clairs : work/W4-G/clairs.txt avec une lettre inseree ou retiree en 45.
// N'importe aucun solveur. Les fichiers de sortie commencent par K4 (exige par le solveur).
// Usage   : node work/W27-V/w23c_d_temoins.js
// Sorties : work/W27-V/w23c_d_temoins_d1.txt, w23c_d_temoins_d-1.txt (id<TAB>texte), w23c_d_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/), K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4;
const WIN = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); WIN.push(s + (tx[o + 97] || 'A')); } } }
function gromark(amorce, regle) { const k = amorce.split('').map(Number), L = k.length; for (let n = L; n < 98; n++) k.push((regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10); return k; }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const plans = [ // lot, delta, g, tableau, forme (0 c-p, 1 c+p), p1, p2, q, d (ou [d1, d2] pour C3), s, flux, clair
  ['C3', 1, 34, 1, 0, 5, 6, 0, [3, 25], 0, null, 0], ['C3', -1, 62, 0, 1, 4, 7, 0, [1, 12], 0, null, 1],
  ['C4', 1, 63, 0, 1, 4, 7, 7, 25, -1, 5078, 2], ['C4', -1, 34, 1, 0, 5, 6, 5, 1, 1, 17429, 3],
  ['C5', 1, 47, 1, 1, 2, 13, 2, 11, 1, ['90817', 2], 4], ['C5', -1, 50, 0, 0, 5, 6, 6, 7, -1, ['37', 1], 0]];
const secrets = [], lignes = { '1': 'K4\t' + K4 + '\n', '-1': 'K4\t' + K4 + '\n' }, rang = { '1': 0, '-1': 0 };
plans.forEach((pl, n) => { const [lot, delta, g, tb, forme, p1, p2, q, d, s, flux, clair] = pl, r = rng(2730 + n), A = AL[tb], P0 = clairs[clair];
  const P = delta === 1 ? P0.slice(0, 45) + 'Q' + P0.slice(45) : P0.slice(0, 45) + P0.slice(46);
  if (P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63 + delta, 11) !== 'BERLINCLOCK') throw new Error('clair');
  const k1 = Array.from({ length: p1 }, () => Math.floor(r() * 26)), k2 = Array.from({ length: p2 }, () => Math.floor(r() * 26)), gr = lot === 'C5' ? gromark(flux[0], flux[1]) : null; let C = '';
  for (let x = 0; x < P.length; x++) { const pas = lot === 'C3' ? d[0] * Math.floor(x / p1) + d[1] * Math.floor(x / p2) : d * Math.floor(x / q);
    const t = lot === 'C4' ? A.indexOf(WIN[flux][x]) : lot === 'C5' ? gr[x] : 0, dv = k1[x % p1] + k2[x % p2] + pas + s * t;
    C += A[m26(forme ? dv - A.indexOf(P[x]) : dv + A.indexOf(P[x]))]; }
  const G = delta === 1 ? C.slice(0, g) + C.slice(g + 1) : C.slice(0, g) + String.fromCharCode(65 + Math.floor(r() * 26)) + C.slice(g);
  if (G.length !== 97) throw new Error('longueur'); const id = 'V' + (n + 1); lignes[delta] += id + '\t' + G + '\n';
  secrets.push({ id, lot, delta, g, rang: ++rang[delta], tableau: 'SK'[tb], forme: forme ? 'c+p' : 'c-p', p1, p2, q, d, s, flux }); });
fs.writeFileSync('work/W27-V/w23c_d_temoins_d1.txt', lignes['1']); fs.writeFileSync('work/W27-V/w23c_d_temoins_d-1.txt', lignes['-1']);
fs.writeFileSync('work/W27-V/w23c_d_temoins_secrets.json', JSON.stringify(secrets, null, 1)); console.log(secrets.map(s => JSON.stringify(s)).join('\n'));
