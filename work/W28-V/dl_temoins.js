// dl_temoins.js : session principale, vague 28 (26/12). TEMOINS PLANTES A UNE LETTRE CONNUE FAUSSE pour
// work/W28-V/verif_dlots.js (lots C3, P2A, C5 : masque libre + deux etages). Chiffreur ecrit a part, PAR ETAGES (du
// clair vers le chiffre), sans la formule D du recomptage :
//   C3  : y = mu(P) ; x_i = y_i + e t_i ; C_i = x_i + f C_{i-L} (i >= L ; avant L : C_i = x_i).   Cellule attendue : s1 = -f, s2 = -e.
//   P2A : y = mu(P) ; z_i = y_i + a z_{i-L} (i >= L ; avant L : z_i = y_i) ; C_i = z_i + b t_i.   Cellule attendue : s1 = -a, s2 = -b.
//   C5  : C_i = mu(P_i) + e1 t1_i + e2 t2_i.                                                       Cellule attendue : s1 = -e1, s2 = -e2.
//   (mu = application injective lettre claire -> valeur 0..25, tiree au hasard ; t = rang de la lettre de la fenetre
//   dans le tableau ; C_i designe ici le rang dans le tableau de la lettre chiffree.)
// Le clair porte les mots connus SAUF une lettre (couple q) : le vrai systeme ne doit pas etre coherent au jeu de base.
// Usage   : node work/W28-V/dl_temoins.js
// Sorties : work/W28-V/dl_temoins_<C3|P2A|C5>.txt (id<TAB>texte), dl_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, N = 97;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/).map(l => l.trim());
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
function fenetres(filtre) { const W = [], vues = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); if (filtre && !filtre.test(f[0])) continue; const tx = f[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); W.push(sub); } } return W; }
const WALL = fenetres(null), W5 = fenetres(/^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/);
if (WALL.length !== 17430 || W5.length !== 2070) throw new Error('fenetres');
const plans = [ // lot, tableau, L, s1, s2, fenetre(s), couple faux q, clair
  ['C3', 1, 7, 1, -1, [16000], 3, 0], ['C3', 0, 20, -1, 1, [5], 20, 1], ['P2A', 1, 3, 1, 1, [12345], 12, 2], ['P2A', 0, 15, -1, -1, [17429], 13, 3],
  ['C5', 0, 0, 1, -1, [10, 2000], 0, 4], ['C5', 1, 0, -1, -1, [1500, 2069], 23, 0]];
const secrets = [], lignes = { C3: '', P2A: '', C5: '' };
plans.forEach((pl, n) => { const [lot, tb, L, s1, s2, fw, q, ci] = pl, r = rng(2860 + 7 * n), A = AL[tb];
  const pos = J.pairs[q].pos, vraie = J.pairs[q].p; let P = clairs[ci];
  if (P.length !== N || P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63, 11) !== 'BERLINCLOCK' || P[pos] !== vraie) throw new Error('clair');
  let autre; do { autre = String.fromCharCode(65 + Math.floor(r() * 26)); } while (autre === vraie);
  P = P.slice(0, pos) + autre + P.slice(pos + 1);
  const mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const y = Array.from(P, ch => mu[ch.charCodeAt(0) - 65]), C = new Array(N);
  if (lot === 'C3') { const t = Array.from(WALL[fw[0]], ch => A.indexOf(ch)), e = -s2, f = -s1; for (let i = 0; i < N; i++) { const x = m26(y[i] + e * t[i]); C[i] = i >= L ? m26(x + f * C[i - L]) : x; } }
  else if (lot === 'P2A') { const t = Array.from(WALL[fw[0]], ch => A.indexOf(ch)), a = -s1, b = -s2, z = new Array(N); for (let i = 0; i < N; i++) { z[i] = i >= L ? m26(y[i] + a * z[i - L]) : y[i]; C[i] = m26(z[i] + b * t[i]); } }
  else { const t1 = Array.from(W5[fw[0]], ch => A.indexOf(ch)), t2 = Array.from(W5[fw[1]], ch => A.indexOf(ch)); for (let i = 0; i < N; i++) C[i] = m26(y[i] - s1 * t1[i] - s2 * t2[i]); }
  const id = 'D' + (n + 1); lignes[lot] += id + '\t' + C.map(c => A[c]).join('') + '\n';
  secrets.push({ id, lot, tableau: tb, L, s1, s2, fenetres: fw.join('+'), couple_faux: q, position: pos, lettre_vraie: vraie, lettre_plantee: autre, jeu: q + 1 }); });
for (const l of ['C3', 'P2A', 'C5']) fs.writeFileSync('work/W28-V/dl_temoins_' + l + '.txt', lignes[l]);
fs.writeFileSync('work/W28-V/dl_temoins_secrets.json', JSON.stringify(secrets, null, 1)); console.log(secrets.map(x => JSON.stringify(x)).join('\n'));
