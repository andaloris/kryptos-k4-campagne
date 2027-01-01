// W21-A comparer21.js : REGRESSION delta = 0. Compare deux fichiers de comptes (lignes lot/jeu/texte/verifs/coherents) ou (solveur : texte jeu lot essais v1..v24) pour le jeu 0.
// Usage : node comparer21.js <format A|S> <fichier d'origine> <fichier nouveau> <jeu=0> [lot filtre]
//   format A : colonnes lot, jeu, texte(indice), verifs, coherents (run17/run21) ; format S : colonnes id, jeu, lot, essais, v=1..24 (solveur17B/18/21), compare essais et comptes.
// Sortie : ecran (IDENTIQUE ou liste des ecarts). Aucun ecart toléré.
'use strict';
const fs = require('fs');
const [fmt, fo, fn, jeu, lotf] = process.argv.slice(2); const J = jeu === undefined ? '0' : jeu;
const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
function table(f) {
  const m = new Map(); const rows = rd(f);
  if (fmt === 'A') { for (const r of rows.slice(1)) { if (r[1] !== J) continue; if (lotf && r[0] !== lotf) continue; m.set(r[2] + '|' + r[3], +r[4]); } }
  else { for (const r of rows) { if (r[1] !== J) continue; if (lotf && r[2] !== lotf) continue; const t = r[0]; m.set(t + '|essais', +r[3]); for (let v = 1; v <= 24; v++) if (+r[3 + v]) m.set(t + '|' + v, +r[3 + v]); } }
  return m;
}
const a = table(fo), b = table(fn); const keys = new Set([...a.keys(), ...b.keys()]); const ec = [];
for (const k of keys) if ((a.get(k) || 0) !== (b.get(k) || 0)) ec.push(k + ' : origine ' + (a.get(k) || 0) + ' nouveau ' + (b.get(k) || 0));
let tot = 0; for (const [k, v] of a) if (!k.endsWith('essais')) tot += v;
console.log(ec.length ? 'ECARTS ' + ec.length + '\n' + ec.slice(0, 30).join('\n') : 'IDENTIQUE : ' + a.size + ' lignes (origine) = ' + b.size + ' (nouveau), somme des comptes ' + tot);
