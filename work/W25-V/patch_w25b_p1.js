// patch_w25b_p1.js : session principale (19/12). Fabrique, a partir de MES trois programmes de la vague 24
// (work/W24-V/verif_w24b1.js, verif_w24b2.js, verif_w24b2b.js : recomptages a part de W24-B, jeu de base), des copies
// qui lisent les INDICES DE POSITION a l'indice VRAI des jeux 25 et 26 : x = pos (pos <= 33), x = pos + delta (pos >= 63).
// Les lettres (claire, chiffree) restent lues a la position gravee. Variable d'environnement W25_DELTA : -1 (jeu 25,
// lettre en trop), +1 (jeu 26, lettre omise), 0 (jeu de base, comportement d'origine).
// Usage   : node work/W25-V/patch_w25b_p1.js
// Sorties : work/W25-V/verif_w25b_b1.js, verif_w25b_b2.js, verif_w25b_b2b.js (usage inchange). Echoue si un motif a
//           remplacer n'est pas trouve le nombre de fois attendu.
'use strict';
const fs = require('fs');
const IDXL = "\nconst DELTA = parseInt(process.env.W25_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0));   // W25 : indice vrai";
function patch(src, dst, reps) {
  let s = fs.readFileSync(src, 'utf8');
  for (const [a, b, n] of reps) { const k = s.split(a).length - 1; if (k !== n) throw new Error(src + ' : motif "' + a + '" trouve ' + k + ' fois, attendu ' + n); s = s.split(a).join(b); }
  s = '// COPIE de ' + src + ' faite par work/W25-V/patch_w25b_p1.js (19/12) : indices de position lus a l\'indice VRAI\n// (W25_DELTA = -1 pour le jeu 25, +1 pour le jeu 26) ; usage inchange, prefixe de sortie a donner.\n' + s;
  fs.writeFileSync(dst, s); console.log(dst + ' ecrit');
}
patch('work/W24-V/verif_w24b1.js', 'work/W25-V/verif_w25b_b1.js', [
  ['if (KN[i]) POS.push(i);', 'if (KN[i]) POS.push(i);' + IDXL, 1],
  ['const r = POS[j] % p;', 'const r = IDX[j] % p;', 1],
  ['t = s * d * Math.floor(i / q);', 't = s * d * Math.floor(IDX[j] / q);', 1]]);
patch('work/W24-V/verif_w24b2.js', 'work/W25-V/verif_w25b_b2.js', [
  ['if (KNOWN[i]) POS.push(i);', 'if (KNOWN[i]) POS.push(i);' + IDXL, 1],
  ['contraintes(p1, p2, POS)', 'contraintes(p1, p2, IDX)', 1],
  ['Math.floor(POS[k] / q)', 'Math.floor(IDX[k] / q)', 1],
  ["if (lot === 'R' && !FTX)", "if (lot === 'R' && !FTX && DELTA === 0)", 1]]);
patch('work/W24-V/verif_w24b2b.js', 'work/W25-V/verif_w25b_b2b.js', [
  ['if (KN[i]) POS.push(i);', 'if (KN[i]) POS.push(i);' + IDXL, 1],
  ['const r = POS[j] % p;', 'const r = IDX[j] % p;', 1],
  ['Math.floor(POS[', 'Math.floor(IDX[', 4]]);
