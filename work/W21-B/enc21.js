'use strict';
// enc21.js (W21-B) : CHIFFREUR de temoins plantes pour la partie 1 (masque + cle periodique + flux Gromark), D1a (idem, lettre perdue/ajoutee)
//   et D1b (masque + cle + fenetre de la sculpture, lettre perdue/ajoutee). ECRIT A PART : n'importe ni lib21.js, ni cells21.js, ni le solveur.
// Usage  : node enc21.js [graine] > temoins21.json     Sortie : tableau JSON de temoins {id, lot, delta, g, src, kind, p, A, si, stream, text, plain, truePlain, mask, key}
// Modele (A = rang dans le tableau std ou KRYPTOS, j = position VRAIE du texte non decale, t_j = flux, k = cle de periode p, nu = permutation) :
//   a : A(C_j) = nu[P_j] + k[j mod p] + s t_j            (nu : lettre -> 0..25, masque cote clair)
//   b : A(C_j) = nu[(A(P_j) + k[j mod p]) mod 26] + s t_j   (nu : 0..25 -> 0..25)
//   c : C_j = lettre de code nu[(A(P_j) + s t_j + k[j mod p]) mod 26]                  (masque en dernier)
//   d : A(C_j) = nu[(A(P_j) + s t_j) mod 26] + k[j mod p]
//   delta = 0 : texte de 97 lettres. delta = +1 : clair de 98 lettres (BERLINCLOCK en 64-74), UNE lettre chiffree retiree a l'indice vrai g (34..62).
//   delta = -1 : clair de 96 lettres (BERLINCLOCK en 62-72), UNE lettre au hasard inseree a l'indice grave g (34..62).
// Flux : GR = Gromark (amorce de 2 a 5 chiffres, regle 1 : k[n]=k[n-L]+k[n-L+1], regle 2 : k[n]=k[n-1]+k[n-L], mod 10), t_j = g_j ; RK = fenetre de 97 lettres de work/W6-R/textes.txt, t_j = A(lettre j).
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '21', 10) >>> 0;
const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const m26 = (x) => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(R0, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
const wins = []; { const seen = new Set();
  for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
function gromark(L, rule, n) { const k = []; for (let j = 0; j < L; j++) k.push(rnd(10)); const pr = k.join('');
  for (let m = L; m < n; m++) k.push((rule === 1 ? k[m - L] + k[m - L + 1] : k[m - 1] + k[m - L]) % 10); return { v: k, pr, rule }; }
function perm() { const a = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [a[x], a[y]] = [a[y], a[x]]; } return a; }
// clair de la longueur voulue avec les cribs aux bonnes places
function mkPlain(delta) {
  const base = clairs[rnd(clairs.length)]; // 97 lettres, EASTNORTHEAST 21-33, BERLINCLOCK 63-73
  if (delta === 0) return base;
  const h = 34 + rnd(29); // lettre ajoutee ou retiree dans 34..62
  if (delta === 1) { const f = String.fromCharCode(65 + rnd(26)); return base.slice(0, h) + f + base.slice(h); } // 98 lettres, BERLINCLOCK en 64-74
  return base.slice(0, h) + base.slice(h + 1); // 96 lettres, BERLINCLOCK en 62-72
}
function check(pl, delta) { const b = 63 + delta; if (pl.substr(21, 13) !== 'EASTNORTHEAST' || pl.substr(b, 11) !== 'BERLINCLOCK' || pl.length !== 97 + delta) throw new Error('clair ' + delta + ' ' + pl); }
const out = [];
function make(id, lot, delta, gsel, src, kind, p, A, si, opts) {
  opts = opts || {}; const pl = mkPlain(delta); check(pl, delta); const N = pl.length, T = TAB[A], s = si === 0 ? 1 : -1;
  let tv, stream, info;
  if (src === 'gr') { const L = opts.L || (2 + rnd(4)), rule = opts.rule || (1 + rnd(2)); const g = gromark(L, rule, 98); tv = g.v; stream = g.v.slice(0, 97).join(''); info = 'amorce ' + g.pr + ' regle ' + rule; }
  else { const w = wins[opts.win !== undefined ? opts.win : rnd(wins.length)]; tv = [...w].map((c) => T.indexOf(c)); stream = w; info = 'fenetre'; tv.push(0); /* indice 97 jamais lu par le solveur (i+1 <= 74 pour les cribs) */ }
  const key = Array.from({ length: p }, () => rnd(26)), nu = perm(); const C = [];
  for (let j = 0; j < N; j++) { const P = pl.charCodeAt(j) - 65, AP = T.indexOf(pl[j]), t = tv[j] * s, k = key[j % p];
    if (kind === 'a') C.push(T[m26(nu[P] + k + t)]);
    else if (kind === 'b') C.push(T[m26(nu[m26(AP + k)] + t)]);
    else if (kind === 'c') C.push(String.fromCharCode(65 + nu[m26(AP + t + k)]));
    else C.push(T[m26(nu[m26(AP + t)] + k)]); }
  let g = null, ct;
  if (delta === 0) ct = C.join('');
  else if (delta === 1) { g = gsel === 'lo' ? 34 : gsel === 'hi' ? 62 : 34 + rnd(29); ct = C.slice(0, g).concat(C.slice(g + 1)).join(''); }
  else { g = gsel === 'lo' ? 34 : gsel === 'hi' ? 62 : 34 + rnd(29); ct = C.slice(0, g).concat([String.fromCharCode(65 + rnd(26))]).concat(C.slice(g)).join(''); }
  if (ct.length !== 97) throw new Error('longueur ' + ct.length);
  out.push({ id, lot, delta, g, src, kind, p, A, si, stream, info, text: ct, plain: pl, mask: nu.join(','), key: key.join(',') });
}
// partie 1 (delta 0) : un par type, une periode 7, une amorce de 5 chiffres, les deux tableaux, les deux signes
make('P1_a_p7_std_gr5', 'P1', 0, null, 'gr', 'a', 7, 0, 0, { L: 5, rule: 1 });
make('P1_b_p5_kr_gr2', 'P1', 0, null, 'gr', 'b', 5, 1, 1, { L: 2, rule: 2 });
make('P1_c_p7_kr_gr5', 'P1', 0, null, 'gr', 'c', 7, 1, 0, { L: 5, rule: 2 });
make('P1_d_p6_std_gr4', 'P1', 0, null, 'gr', 'd', 6, 0, 1, { L: 4, rule: 1 });
make('P1_a_p1_kr_gr3', 'P1', 0, null, 'gr', 'a', 1, 1, 1, { L: 3, rule: 2 });
make('P1_c_p4_std_gr5', 'P1', 0, null, 'gr', 'c', 4, 0, 1, { L: 5, rule: 1 });
// D1a : Gromark, delta +1 / -1, g bords et aleatoire, quatre types
const plan = [['+', 'lo', 'a', 7, 0, 0], ['+', 'hi', 'b', 6, 1, 1], ['+', 'rand', 'c', 5, 0, 1], ['+', 'rand', 'd', 7, 1, 0], ['-', 'lo', 'a', 5, 1, 1], ['-', 'hi', 'b', 7, 0, 0], ['-', 'rand', 'c', 6, 1, 0], ['-', 'rand', 'd', 4, 0, 1]];
plan.forEach(([sg, gs, kind, p, A, si], n) => { make('D1a_' + sg + '_' + gs + '_' + kind + '_p' + p + '_' + n, 'D1a', sg === '+' ? 1 : -1, gs, 'gr', kind, p, A, si, { L: n % 2 ? 5 : 2 + rnd(4) }); });
// D1b : fenetre de la sculpture
plan.forEach(([sg, gs, kind, p, A, si], n) => { make('D1b_' + sg + '_' + gs + '_' + kind + '_p' + p + '_' + n, 'D1b', sg === '+' ? 1 : -1, gs, 'rk', kind, p, A, si, {}); });
// D1b, fenetres du bord du catalogue (derniere fenetre)
make('D1b_+_hi_a_p7_lastwin', 'D1b', 1, 'hi', 'rk', 'a', 7, 1, 0, { win: wins.length - 1 });
make('D1b_-_lo_c_p7_lastwin', 'D1b', -1, 'lo', 'rk', 'c', 7, 0, 1, { win: wins.length - 1 });
console.log(JSON.stringify(out));
