// W9-Q resume1.js : résume la partie 1 (faisab_k4.tsv) en table période x type.
// Lancer : node work/W9-Q/resume1.js   -> work/W9-Q/resume1.txt
// Colonnes par type : K4 base (F/x/?), nb de jeux faisables pour K4 (/27), mélanges faisables au jeu de base (/20),
// mélanges faisables sur au moins un jeu (/20). '?' = indéterminé (limite de noeuds).
'use strict';
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'faisab_k4.tsv'), 'utf8').trim().split(/\n/);
const NAMES = ['QI-std', 'QI-KRY', 'QII-std', 'QII-KRY', 'QIII-D', 'QIII-S'];
const R = {}; // R[t][p] = {k4base, k4sets, k4undet, shBase, shAny, undet}
for (const l of L) {
  const [t, p, j, c, r] = l.split(' ').map(Number);
  R[t] = R[t] || {}; const o = R[t][p] = R[t][p] || { k4base: null, k4sets: 0, k4und: 0, shBase: 0, shAny: new Set(), und: 0, shUndBase: 0 };
  if (c === 0) { if (j === 0) o.k4base = r; if (r === 1) o.k4sets++; if (r === 2) o.k4und++; }
  else { if (j === 0 && r === 1) o.shBase++; if (j === 0 && r === 2) o.shUndBase++; if (r === 1) o.shAny.add(c); if (r === 2) o.und++; }
}
const out = [];
out.push('Partie 1 : faisabilite exacte, alphabet libre. Case = K4 base (F faisable, x impossible, ? indetermine) / jeux K4 faisables sur 27 / melanges faisables jeu de base sur 20 / melanges faisables sur au moins un jeu sur 20');
out.push('p\t' + NAMES.filter((n, t) => R[t]).join('\t\t'));
for (let p = 1; p <= 52; p++) {
  const row = [p];
  for (let t = 0; t < 6; t++) if (R[t]) {
    const o = R[t][p]; if (!o) { row.push('-'); continue; }
    row.push((o.k4base === 1 ? 'F' : o.k4base === 0 ? 'x' : '?') + ' ' + o.k4sets + (o.k4und ? '(+' + o.k4und + '?)' : '') + '/27 ' + o.shBase + (o.shUndBase ? '(+' + o.shUndBase + '?)' : '') + '/20 ' + o.shAny.size + '/20' + (o.und ? ' und' + o.und : ''));
  }
  out.push(row.join('\t'));
}
// listes
for (let t = 0; t < 6; t++) if (R[t]) {
  const dead = [], deadBase = [], und = [];
  for (let p = 1; p <= 52; p++) { const o = R[t][p]; if (!o) continue; if (o.k4sets === 0 && o.k4und === 0) dead.push(p); if (o.k4base === 0) deadBase.push(p); if (o.k4und) und.push(p); }
  out.push(NAMES[t] + ' : impossible sur les 27 jeux : ' + dead.join(',') + ' | impossible au jeu de base : ' + deadBase.join(',') + (und.length ? ' | indetermines : ' + und.join(',') : ''));
}
fs.writeFileSync(path.join(__dirname, 'resume1.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
