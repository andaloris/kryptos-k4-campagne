'use strict';
// tableau28.js (W28-A) : TABLEAU SANS TEXTE (aucun texte, K4 ni melange, n'est lu : seulement les positions et les lettres CLAIRES des mots connus).
// Role   : par lot (P1-i/ii type a, P1-iii, P1-iv, P2-a), nombre de cellules, v maximal par structure, nombre de cellules testables (v maximal >= 6), attendu par hasard
//          (somme sur les cellules de 26^-v_max : probabilite qu'un texte aleatoire soit coherent a v_max egalites imposees ; borne haute du nombre de cellules coherentes a v maximal).
// Usage  : node tableau28.js > res/tableau_sans_texte.txt
// Entrees: work/W6-F/jeux.json (via lib21.js). Sorties : stdout.
const X = require('./lib21.js');
const S = X.SETS;
const out = [];
const log = (s) => out.push(s);
function distinctPlain(set, L) { // positions utilisees (pos >= L) : n et lettres claires distinctes
  let n = 0; const seen = new Set(); for (let e = 0; e < set.n; e++) if (set.pos[e] >= L) { n++; seen.add(set.pc[e]); } return { n, d: seen.size };
}
log('TABLEAU SANS TEXTE W28-A (aucun texte lu). Jeux 0 (base, 24 couples) et 1-24 (23 couples).');
log('');
log('A. P1-i (GR 221 082 flux) et P1-ii (RK 17 430 fenetres), type a : v_max = (n - lettres claires distinctes) - p + 1, n = 23 ou 24 aretes, tous flux, tous signes, tous tableaux.');
log('jeu\tn\tlettres_distinctes\tv_max p=1..7');
for (const st of S) { if (st.id >= 25) break; const d = distinctPlain(st, 0); const r = []; for (let p = 1; p <= 7; p++) r.push(d.n - d.d - p + 1); log(st.id + '\t' + d.n + '\t' + d.d + '\t' + r.join(' ')); }
// cellules par (jeu) : GR 24 761 184 ; RK 1 952 160 dont type a = 1/4. Testables (type a, v_max >= 6) = flux x p tels que v_max >= 6 x 2 tableaux x 2 signes
log('');
log('Cellules du type a (par texte et par jeu) dont v_max >= 6 : flux x (nombre de p de 1 a 7 avec v_max >= 6) x 4 ; les types b, c, d : v_max lu par cellule (depend du texte et du flux) : borne structurelle seulement (c : n - lettres chiffrees distinctes - p + 1).');
let tot = { GR: 0, RK: 0 };
for (let j = 0; j <= 24; j++) { const d = distinctPlain(S[j], 0); let np = 0; for (let p = 1; p <= 7; p++) if (d.n - d.d - p + 1 >= 6) np++; tot.GR += 221082 * np * 4; tot.RK += 17430 * np * 4; if (j === 0 || j === 1 || j === 5) log('jeu ' + j + ' : p testables (v_max >= 6) = ' + np + ' -> GR ' + 221082 * np * 4 + ' cellules, RK ' + 17430 * np * 4 + ' cellules'); }
log('somme sur les 24 jeux retires (hors jeu 0) : GR ' + (tot.GR - 221082 * 6 * 4) + ' cellules type a testables ; RK ' + (tot.RK - 17430 * 6 * 4));
// attendu par hasard : somme 26^-v_max sur type a (v_max = 12 - p ou 11 - p), pour un texte aleatoire
function chanceA(nflux, j) { const d = distinctPlain(S[j], 0); let s = 0; for (let p = 1; p <= 7; p++) s += nflux * 4 * Math.pow(26, -(d.n - d.d - p + 1)); return s; }
let eGR = 0, eRK = 0; for (let j = 1; j <= 24; j++) { eGR += chanceA(221082, j); eRK += chanceA(17430, j); }
log('Attendu par hasard : nombre de cellules du type a COHERENTES A v_max par texte aleatoire, somme des 24 jeux : GR ' + eGR.toExponential(2) + ', RK ' + eRK.toExponential(2) + ' (jeu 0 : GR ' + chanceA(221082, 0).toExponential(2) + ', RK ' + chanceA(17430, 0).toExponential(2) + ').');
log('');
log('B. Lots a fonction injective (P1-iii C3 : D = C + s1 C_{L} + s2 t ; P2-a : D = (1 + sigma1 S^L)(C + sigma2 t) ; P1-iv C5 : D = C + s1 t1 + s2 t2) : v = positions utilisees - lettres claires distinctes parmi elles, FONCTION DE L ET DU JEU seulement.');
log('P1-iii et P2-a : 17 430 x 96 x 8 = 13 386 240 cellules par texte et par jeu, v_max(L, jeu) ci-dessous ; P1-iv : 17 131 320 cellules, v_max = n - lettres distinctes.');
log('jeu\tL_max_testable (v_max>=6)\tvaleurs v_max par L (L=1,10,21,22,25,30,33,34,40,63,64,73,74)');
const probeL = [1, 10, 21, 22, 25, 30, 33, 34, 40, 63, 64, 73, 74];
let exp3 = 0, exp5 = 0, test3 = 0; const perL = {};
for (let j = 0; j <= 24; j++) { let Lmax = 0; const vs = []; let e3 = 0, t3 = 0; for (let L = 1; L <= 96; L++) { const d = distinctPlain(S[j], L); const v = d.n - d.d; if (v >= 6) Lmax = L; if (v >= 6) t3++; e3 += Math.pow(26, -v); if (probeL.includes(L)) vs.push(v); }
  const d0 = distinctPlain(S[j], 0);
  log(j + '\t' + Lmax + '\t' + vs.join(' ') + '\t(P1-iv : v_max ' + (d0.n - d0.d) + ')');
  if (j >= 1) { exp3 += e3 * 17430 * 8; test3 += t3 * 17430 * 8; exp5 += 17131320 * Math.pow(26, -(d0.n - d0.d)); } else perL.base = { e3, t3 };
}
log('Cellules P1-iii / P2-a dont v_max >= 6 : jeu 0 : ' + (perL.base.t3 * 17430 * 8) + ' ; somme des 24 jeux retires : ' + test3 + ' (L de 1 a la valeur L_max_testable, dans les jeux ou elle est atteinte).');
log('Attendu par hasard (somme 26^-v_max) du nombre de cellules coherentes a v_max, par texte aleatoire : P1-iii/P2-a jeu 0 : ' + (perL.base.e3 * 17430 * 8).toExponential(2) + ' (dont la contribution v>=6 est negligeable : seule la queue a v_max faible domine) ; 24 jeux : ' + exp3.toExponential(2) + ' ; P1-iv 24 jeux (v_max constant) : ' + exp5.toExponential(2) + ' cellules coherentes a v_max.');
let e6 = 0; for (let j = 0; j <= 24; j++) { if (j === 0) continue; for (let L = 1; L <= 96; L++) { const d = distinctPlain(S[j], L); const v = d.n - d.d; if (v >= 6) e6 += 17430 * 8 * Math.pow(26, -v); } }
log('Attendu par hasard de cellules P1-iii/P2-a coherentes a v_max >= 6 (somme des 24 jeux retires, un texte aleatoire) : ' + e6.toExponential(2));
console.log(out.join('\n'));
