// mvj_temoins.js : session principale, vague 28 (26/12). TEMOINS PLANTES A UNE LETTRE CONNUE FAUSSE pour
// work/W28-V/verif_mv_j.js (masque libre + cle periodique libre + un flux : fenetre de la sculpture RK ou Gromark GR).
// Chiffreur ecrit a part (n'importe aucun solveur). Le clair vrai porte les mots connus SAUF une lettre (couple
// d'indice q de work/W6-F/jeux.json remplace par une autre lettre) : le vrai systeme ne doit etre retrouve QUE sur
// le jeu q+1, qui retire cette lettre.
// Modele (definitions de work/W21-V/verif_mv.js) : t_i = rang A de la lettre i de la fenetre (RK) ou chiffre Gromark
//   (GR) ; m = permutation au hasard de 0..25 ; k = cle de periode p ; s = +1 ou -1 ; A = rang dans le tableau.
//   type a : A(C_i) = m[A(P_i)] - k[i mod p] + s t_i          type b : A(C_i) = m^-1[A(P_i) + k[i mod p]] + s t_i
//   type c : A(C_i) = m^-1[A(P_i) + s t_i + k[i mod p]]        type d : A(C_i) = m[A(P_i) + s t_i] - k[i mod p]
// Gromark : amorce de L chiffres ; regle 1 k[n] = k[n-L] + k[n-L+1] ; regle 2 k[n] = k[n-1] + k[n-L] (mod 10).
// Usage   : node work/W28-V/mvj_temoins.js
// Sorties : work/W28-V/mvj_temoins_RK.txt, mvj_temoins_GR.txt (id<TAB>texte), mvj_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, N = 97;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/).map(l => l.trim());
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
// fenetres dans l'ordre de premiere apparition (pour donner au temoin le meme numero que le recomptage)
const WIN = [], vues = new Set();
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); WIN.push(sub); } }
if (WIN.length !== 17430) throw new Error('fenetres ' + WIN.length);
const gromark = (amorce, regle) => { const L = amorce.length, k = amorce.split('').map(Number); for (let n = L; n < N; n++) k.push((regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10); return k; };
const plans = [ // famille, type, p, tableau, signe, flux (numero de fenetre, ou amorce + regle), couple faux q, clair
  ['RK', 'a', 3, 1, -1, 17012, 0, 0], ['RK', 'b', 7, 0, 1, 9000, 12, 1], ['RK', 'c', 1, 1, 1, 15, 13, 2], ['RK', 'd', 5, 0, -1, 17429, 23, 3],
  ['GR', 'a', 2, 0, 1, ['90817', 2], 5, 4], ['GR', 'b', 6, 1, -1, ['407', 1], 18, 0], ['GR', 'd', 7, 1, 1, ['99998', 1], 13, 1], ['GR', 'c', 4, 0, -1, ['73', 2], 0, 2]];
const secrets = [], lignes = { RK: '', GR: '' };
plans.forEach((pl, n) => { const [fam, type, p, tb, s, flux, q, ci] = pl, r = rng(2800 + n), A = AL[tb];
  const pos = J.pairs[q].pos, vraie = J.pairs[q].p; let P = clairs[ci];
  if (P.length !== N || P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63, 11) !== 'BERLINCLOCK' || P[pos] !== vraie) throw new Error('clair');
  let autre; do { autre = String.fromCharCode(65 + Math.floor(r() * 26)); } while (autre === vraie);
  P = P.slice(0, pos) + autre + P.slice(pos + 1);
  const m = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
  const mi = new Array(26); m.forEach((v, i) => { mi[v] = i; });
  const k = Array.from({ length: p }, () => Math.floor(r() * 26));
  const t = fam === 'RK' ? WIN[flux].split('').map(ch => A.indexOf(ch)) : gromark(flux[0], flux[1]);
  let C = '';
  for (let i = 0; i < N; i++) { const a = A.indexOf(P[i]), kk = k[i % p], st = s * t[i];
    const c = type === 'a' ? m26(m[a] - kk + st) : type === 'b' ? m26(mi[m26(a + kk)] + st) : type === 'c' ? mi[m26(a + st + kk)] : m26(m[m26(a + st)] - kk);
    C += A[c]; }
  const id = 'J' + (n + 1); lignes[fam] += id + '\t' + C + '\n';
  secrets.push({ id, famille: fam, type, p, tableau: tb, signe: s, flux: fam === 'RK' ? 'W' + flux : flux[0].length + ':' + flux[0] + ':R' + flux[1], couple_faux: q, position: pos, lettre_vraie: vraie, lettre_plantee: autre, jeu: q + 1 }); });
fs.writeFileSync('work/W28-V/mvj_temoins_RK.txt', lignes.RK); fs.writeFileSync('work/W28-V/mvj_temoins_GR.txt', lignes.GR);
fs.writeFileSync('work/W28-V/mvj_temoins_secrets.json', JSON.stringify(secrets, null, 1)); console.log(secrets.map(x => JSON.stringify(x)).join('\n'));
