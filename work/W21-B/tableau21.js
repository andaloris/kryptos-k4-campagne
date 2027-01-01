'use strict';
// tableau21.js (W21-B) : TABLEAU SANS TEXTE : nombre de cellules par lot et par jeu (0 base, 25 = delta -1, 26 = delta +1), verifications par cellule. Aucun texte lu.
// Usage : node tableau21.js > tableau_sans_texte.txt   (tailles de catalogue : RK 17430 / 2070, GR 221082, PG 575 (jeux 0 et 26) ou 600 (jeu 25), mesurees par `w21.exe cells delta=..`)
const N = { 0: { RK: 17430, GR: 221082, PG: 575, R2: 2070 }, 25: { RK: 17430, GR: 221082, PG: 600, R2: 2070 }, 26: { RK: 17430, GR: 221082, PG: 575, R2: 2070 } };
const P = [['L0 (P) RK', 'P', 'RK'], ['L0 (P) GR', 'P', 'GR'], ['L0 (P) PG', 'P', 'PG'], ['L0 (C) RK', 'C', 'RK'], ['L0 (C) GR', 'C', 'GR'], ['L0 (C) PG', 'C', 'PG'],
  ['D1d = L0 (P) {RK,RK} 2070 (E59 C5)', 'P', 'R2', 'R2'], ['L1 (P) {RK,RK}', 'P', 'RK', 'RK'], ['L2 (P) {GR,RK}', 'P', 'GR', 'RK'], ['L2 (P) {GR,GR}', 'P', 'GR', 'GR'],
  ['L3 (C) {RK,RK}', 'C', 'RK', 'RK'], ['L3 (C) {GR,RK}', 'C', 'GR', 'RK'], ['L3 (C) {GR,GR}', 'C', 'GR', 'GR'], ['L4 (P) {PG,RK}', 'P', 'PG', 'RK'], ['L4 (P) {PG,GR}', 'P', 'PG', 'GR'], ['L4 (P) {PG,PG}', 'P', 'PG', 'PG'],
  ['L4 (C) {PG,RK}', 'C', 'PG', 'RK'], ['L4 (C) {PG,GR}', 'C', 'PG', 'GR'], ['L4 (C) {PG,PG}', 'C', 'PG', 'PG'], ['L5 (M) RK puis RK', 'M', 'RK', 'RK'], ['L5 (M) RK puis GR', 'M', 'RK', 'GR'], ['L5 (M) GR puis RK', 'M', 'GR', 'RK'],
  ['L5 (M) GR puis GR', 'M', 'GR', 'GR'], ['L5 (M) RK puis PG', 'M', 'RK', 'PG'], ['L5 (M) GR puis PG', 'M', 'GR', 'PG'], ['L5 (M) PG puis RK', 'M', 'PG', 'RK'], ['L5 (M) PG puis GR', 'M', 'PG', 'GR'], ['L5 (M) PG puis PG', 'M', 'PG', 'PG']];
const cells = (pl, a, b, n) => { if (!b) return n[a] * 4; const n1 = n[a], n2 = n[b]; if (a !== b) return n1 * n2 * 8; return pl === 'M' ? n1 * (n1 - 1) * 8 : n1 * (n1 - 1) / 2 * 8; };
console.log('TABLEAU SANS TEXTE W21-B (aucun texte lu). Jeux : 0 = base (regression), 25 = delta -1 (lettre en trop), 26 = delta +1 (lettre omise). Positions de cribs : 24 pour tous les jeux.');
console.log('\nA. Partie 1 / D1a (flux Gromark 221 082) et D1b / regression E50 lot 2 (fenetres 17 430) : cellules = flux x 4 types x 7 periodes x 2 tableaux x 2 signes (112 par flux), par texte et par jeu');
console.log('flux\tcellules par texte et par jeu\tx 21 textes\tjeux (0 / 25 / 26)\ttotal sur les 3 jeux');
for (const [nm, n] of [['Gromark', 221082], ['fenetres RK', 17430]]) console.log([nm, n * 112, n * 112 * 21, '3', n * 112 * 21 * 3].join('\t'));
console.log('Verifications par cellule = aretes (24) - noeuds + composantes ; l injectivite du masque s ajoute sans etre comptee. Type a : noeuds = 13 lettres claires distinctes + p rangs -> au plus 12 - p ' +
  '(p=1 : 11, p=2 : 10, p=3 : 9, p=4 : 8, p=5 : 7, p=6 : 6, p=7 : 5) ; types b, c, d : noeuds = valeurs X / lettres chiffrees distinctes / valeurs A(P)+s t distinctes aux 24 positions + p rangs : dependent des textes et des flux (au plus 24 - noeuds), donc non donnees ici.');
console.log('\nB. D1c / D1d : lots de E62 sans autocle (mesure des tailles de catalogue : jeu 0 : PG 575 ; jeu 25 : PG 600 ; jeu 26 : PG 575 ; RK 17 430 ; GR 221 082 ; RK 2 070 pour D1d)');
console.log('lot\tcellules jeu 0\tcellules jeu 25\tcellules jeu 26\tverifications par cellule (v)');
for (const [nm, pl, a, b] of P) { const row = [0, 25, 26].map((j) => cells(pl, a, b, N[j])); const v = pl === 'P' ? '11 (24 - 13 lettres claires distinctes)' : pl === 'C' ? '24 - lettres chiffrees distinctes aux 24 positions (depend du texte)' : '24 - valeurs distinctes de f (depend du flux), 0..11';
  console.log([nm, row[0], row[1], row[2], v].join('\t')); }
let t0 = 0, t25 = 0, t26 = 0; for (const [nm, pl, a, b] of P) { if (nm.startsWith('D1d')) continue; t0 += cells(pl, a, b, N[0]); t25 += cells(pl, a, b, N[25]); t26 += cells(pl, a, b, N[26]); }
console.log('D1c (27 lots hors D1d), cellules au total : ' + t0.toExponential(3) + ' / ' + t25.toExponential(3) + ' / ' + t26.toExponential(3) + ' par texte (21 textes)');
console.log('\nC. Essais prevus (cellules x 21 textes) : partie 1 (jeu 0) ' + (221082 * 112 * 21).toExponential(3) + ' ; D1a (jeux 25, 26) ' + (221082 * 112 * 21 * 2).toExponential(3) + ' ; D1b (jeux 25, 26) ' + (17430 * 112 * 21 * 2).toExponential(3) + ' ; D1c (jeux 25, 26) ' + ((t25 + t26) * 21).toExponential(3) + ' ; D1d (jeux 25, 26) ' + (cells('P', 'R2', 'R2', N[0]) * 2 * 21).toExponential(3));
