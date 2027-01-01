// W10-V chiffre_E31.js -- chiffreurs des dispositions A et B de E31, d'après le TEXTE du brief et de results/W6-G.md seulement.
// Flux (8) : indice du clair dans s1 (std ou KRYPTOS), du chiffre dans s2 (std ou KRYPTOS), forme C-P (c = p + k) ou
//   C+P (c = k - p). Clé = mot-clé de longueur L, lettre = valeur 0-25.
// A : la clé repart au début de chaque MOT du clair : k(i) = kw[(i - début_du_mot(i)) mod L].
// B : T^-1 o Vig o T : on écrit le clair en lignes de largeur w, on lit les colonnes dans l'ordre sigma (de haut en bas,
//     ou de bas en haut), grille tronquée (97 cases, dernière ligne incomplète) ; la j-ième lettre lue reçoit kw[j mod L] ;
//     chaque lettre reste à sa place : k(i) = kw[rang de lecture de i mod L].
// Lancer : node chiffre_E31.js -> temoins_E31A.txt, temoins_E31B.txt, secrets_E31.txt.  Lit : ../W4-G/clairs.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
function encStream(pt, keyAt, s1, s2, form) {
  let o = '';
  for (let i = 0; i < pt.length; i++) {
    const x = s1.indexOf(pt[i]), k = keyAt[i];
    o += s2[L.mod(form === 'C-P' ? x + k : k - x, 26)];
  }
  return o;
}
function keyWords(words, kw) { // words : liste des mots dont la concaténation = clair
  const k = []; for (const w of words) for (let j = 0; j < w.length; j++) k.push(kw[j % kw.length]); return k;
}
function readOrder(n, w, sigma, upward) { // rang de lecture de chaque position, grille tronquée
  const rows = Math.ceil(n / w), rank = new Array(n); let j = 0;
  for (const col of sigma) {
    const cells = []; for (let r = 0; r < rows; r++) { const i = r * w + col; if (i < n) cells.push(i); }
    if (upward) cells.reverse();
    for (const i of cells) rank[i] = j++;
  }
  return rank;
}
module.exports = { encStream, keyWords, readOrder };
if (require.main === module) {
  const r = L.rng(3101);
  const cl = L.clairs();
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rk = n => { const k = []; for (let j = 0; j < n; j++) k.push(Math.floor(r() * 26)); return k; };
  const sec = [];
  // A1 : clair #1 découpé en mots, EAST | NORTHEAST séparés, L = 12 (bord), clair std / chiffre KRYPTOS, C+P
  const w1 = 'IN THE CENTER OF THIS CITY EAST NORTHEAST FROM ROTES RATHAUS CHIMES FROM THE BERLIN CLOCK ARE HEARD ACROSS THE SQUARE'.split(' ');
  if (w1.join('') !== cl[0]) throw 'mots1';
  const kA1 = rk(12); const A1 = encStream(cl[0], keyWords(w1, kA1), L.STD, L.KRY, 'C+P');
  sec.push(`A1 clair#1 mots=${w1.join('|')} L=12 kw=${kA1.join(',')} s1=STD s2=KRY forme=C+P`);
  // A2 : clair #3, EASTNORTHEAST d'un seul mot, BERLIN | CLOCK, L = 5, std/std, C-P
  const w3 = 'WE KNEW THE PLACE WELL TOO EASTNORTHEAST OF THE QUIET VILLAGE BY THE RIVER AT BERLIN CLOCK THE BELLS RANG OUT OVER TOWN'.split(' ');
  if (w3.join('') !== cl[2]) throw 'mots3';
  const kA2 = rk(5); const A2 = encStream(cl[2], keyWords(w3, kA2), L.STD, L.STD, 'C-P');
  sec.push(`A2 clair#3 mots=${w3.join('|')} L=5 kw=${kA2.join(',')} s1=STD s2=STD forme=C-P`);
  // B1 : clair #2, w=9, lecture de haut en bas, L=7, KRY/KRY, C+P
  const s9 = shuffle([...Array(9).keys()]); const kB1 = rk(7);
  const rk1 = readOrder(97, 9, s9, false); const B1 = encStream(cl[1], rk1.map(j => kB1[j % 7]), L.KRY, L.KRY, 'C+P');
  sec.push(`B1 clair#2 w=9 sigma(ordre de lecture des colonnes)=${s9.join(',')} haut->bas grille tronquee L=7 kw=${kB1.join(',')} s1=KRY s2=KRY forme=C+P`);
  // B2 : clair #5, w=12 (bord), lecture de bas en haut, L=16, KRY clair / std chiffre, C-P
  const s12 = shuffle([...Array(12).keys()]); const kB2 = rk(16);
  const rk2 = readOrder(97, 12, s12, true); const B2 = encStream(cl[4], rk2.map(j => kB2[j % 16]), L.KRY, L.STD, 'C-P');
  sec.push(`B2 clair#5 w=12 sigma=${s12.join(',')} bas->haut grille tronquee L=16 kw=${kB2.join(',')} s1=KRY s2=STD forme=C-P`);
  fs.writeFileSync(__dirname + '/temoins_E31A.txt', A1 + '\n' + A2 + '\n');
  fs.writeFileSync(__dirname + '/temoins_E31B.txt', B1 + '\n' + B2 + '\n');
  fs.writeFileSync(__dirname + '/secrets_E31.txt', `ecrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
  console.log(sec.join('\n'));
}
