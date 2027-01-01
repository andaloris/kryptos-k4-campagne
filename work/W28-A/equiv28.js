'use strict';
// equiv28.js (W28-A) : DEMONSTRATIONS NUMERIQUES (cas tires au hasard) que des ordres de la partie 2 ont les MEMES equations qu'un lot deja fait.
//   (1) P2-b = (RK, M, AC) : chiffrement par etages  x_i = a(P_i) + a1 t_i ; y = mu(x) ; C_i = y_i + a2 C_{i-L} (i >= L)  donne  mu(f_i) = g_i  avec f_i = a(P_i) + s1 t_i, g_i = a(C_i) + s2 a(C_{i-L}),
//       s1 = a1, s2 = -a2 : c'est le test (M) de E62 « RK puis AC » (work/W18-A/plan.md : mu(A(P_i)+s1 x_i) = A(C_i)+s2 y_i, x = RK, y = AC(L), coherent <=> f_i = f_j <=> g_i = g_j).
//       Verifie : (a) le texte chiffre par etages passe le test de partition de W18 (100 %) ; (b) sur des chiffres perturbes (une lettre changee) le test de partition de W18 et le test « g -> f est une fonction injective » (inverse de l'etage) donnent le MEME verdict.
//   (2) P2-d (1) : composition de deux autocles (cle = sortie de chaque etage) dans les deux ordres : la formule D de C2b (W17-C) est la meme (operateur symetrique) : chiffrement (AC L1,s1 puis AC L2,s2) et (AC L2,s2 puis AC L1,s1), D(L1,L2,s1,s2) = mu(P) pour i >= L1+L2 dans les deux cas.
//   (3) P2-d (2) (AC1, M, AC2) = P2-c avec y = AC : voir les temoins ACF-AC* de wit28.js (le chiffreur enc28.js y code exactement (AC1, M, AC2)).
// Usage : node equiv28.js [graine] > res/equiv28.txt     (aucun solveur importe ; fenetres de work/W6-R/textes.txt, clairs de work/W4-G/clairs.txt ; K4 non lu)
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ']; const m26 = (x) => ((x % 26) + 26) % 26;
let seed = (+process.argv[2] || 28) >>> 0; const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const clairs = fs.readFileSync(path.join(R0, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
const wins = []; { const seen = new Set(); for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
const perm = () => { const a = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [a[x], a[y]] = [a[y], a[x]]; } return a; };
const POS = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73];
let log = '';
// (1)
{ let n = 0, okA = 0, agree = 0, nAcc = 0, bothTrue = 0;
  const partition = (f, g, idx) => { for (let a = 0; a < idx.length; a++) for (let b = a + 1; b < idx.length; b++) if ((f[idx[a]] === f[idx[b]]) !== (g[idx[a]] === g[idx[b]])) return false; return true; }; // regle de W18-A
  const inverse = (f, g, idx) => { const fw = new Map(), bw = new Map(); for (const i of idx) { if (fw.has(g[i]) && fw.get(g[i]) !== f[i]) return false; if (bw.has(f[i]) && bw.get(f[i]) !== g[i]) return false; fw.set(g[i], f[i]); bw.set(f[i], g[i]); } return true; }; // g -> f fonction injective (inverse du masque)
  for (let it = 0; it < 20000; it++) { const A = rnd(2), T = TAB[A], a = (c) => T.indexOf(c), L = 1 + rnd(96), a1 = rnd(2) ? 1 : -1, a2 = rnd(2) ? 1 : -1; const pl = clairs[rnd(clairs.length)], t = [...wins[rnd(wins.length)]].map(a), mu = perm();
    const C = []; for (let i = 0; i < 97; i++) { const y = mu[m26(a(pl[i]) + a1 * t[i])]; C.push(m26(y + (i >= L ? a2 * C[i - L] : 0))); }
    const s1 = a1, s2 = -a2; const f = [], g = []; const idx = []; for (let i = 0; i < 97; i++) { f.push(m26(a(pl[i]) + s1 * t[i])); g.push(m26(C[i] + s2 * (i >= L ? C[i - L] : 0))); if (i >= L) idx.push(POS.includes(i) ? i : i); }
    const ids = idx.filter((i) => POS.includes(i)); n++; if (partition(f, g, idx) && inverse(f, g, idx)) okA++;
    // perturbation : une lettre chiffree changee
    const C2 = C.slice(); C2[ids.length ? ids[rnd(ids.length)] : 50] = rnd(26); const g2 = []; for (let i = 0; i < 97; i++) g2.push(m26(C2[i] + s2 * (i >= L ? C2[i - L] : 0))); nAcc++; const p1 = partition(f, g2, ids), p2 = inverse(f, g2, ids); if (p1 === p2) agree++; if (p1 && p2) bothTrue++; }
  log += '(1) (RK,M,AC) = E62 L5 « RK puis AC » : ' + n + ' temoins tires (fenetre, L, signes, tableau, masque au hasard) : test de partition de W18 ET test inverse passes : ' + okA + '/' + n + ' ; chiffres perturbes : ' + nAcc + ', verdicts identiques ' + agree + ', encore coherents (les deux) ' + bothTrue + '\n'; }
// (2)
{ let n = 0, ok1 = 0, ok2 = 0;
  for (let it = 0; it < 20000; it++) { const A = rnd(2), T = TAB[A], a = (c) => T.indexOf(c); const L1 = 1 + rnd(40), L2 = 1 + rnd(40), s1 = rnd(2) ? 1 : -1, s2 = rnd(2) ? 1 : -1; const pl = clairs[rnd(clairs.length)], mu = perm();
    const y = [...pl].map((c) => mu[c.charCodeAt(0) - 65]); const ac = (x, L, s) => { const o = []; for (let i = 0; i < 97; i++) o.push(m26(x[i] + (i >= L ? s * o[i - L] : 0))); return o; };
    const C12 = ac(ac(y, L1, s1), L2, s2), C21 = ac(ac(y, L2, s2), L1, s1); // (AC1 puis AC2) et (AC2 puis AC1)
    const D = (C) => (i) => m26(C[i] - s2 * C[i - L2] - s1 * C[i - L1] + s1 * s2 * C[i - L1 - L2]); let g1 = true, g2 = true; for (let i = L1 + L2; i < 97; i++) { if (D(C12)(i) !== y[i]) g1 = false; if (D(C21)(i) !== y[i]) g2 = false; } n++; if (g1) ok1++; if (g2) ok2++; }
  log += '(2) composition de deux autocles (cle = sortie de l\'etage) : ' + n + ' tirages ; ordre (L1,s1) puis (L2,s2) : D(L1,L2,s1,s2) = mu(P) pour tout i >= L1+L2 dans ' + ok1 + '/' + n + ' ; ordre (L2,s2) puis (L1,s1) : meme formule, ' + ok2 + '/' + n + ' (operateur (1 - s1 S^L1)(1 - s2 S^L2) symetrique)\n'; }
fs.mkdirSync(path.join(__dirname, 'res'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'res', 'equiv28.txt'), log); console.log(log);
