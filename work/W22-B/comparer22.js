// W22-B comparer22.js : compare deux fichiers de comptes au format cnt (texte, jeu, lot, essais, v=1..24) pour un jeu donne.
// Usage : node comparer22.js <mes_comptes.tsv> <comptes_origine.tsv> [jeu=0]
// Entrees : les deux fichiers ; sortie : IDENTIQUE (nombre de textes) ou la liste des ecarts. Code de sortie 0 si identique.
'use strict';
const fs = require('fs');
const [mine, orig, jeuArg] = process.argv.slice(2); const jeu = jeuArg || '0';
const rd = f => { const m = new Map(); for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { if (!l) continue; const c = l.split('\t'); if (c[1] !== jeu) continue; m.set(c[0], c.slice(3).join('\t')); } return m; };
const A = rd(mine), B = rd(orig); let bad = 0;
for (const [k, v] of B) { if (!A.has(k)) { console.log('absent chez moi : ' + k); bad++; } else if (A.get(k) !== v) { console.log('ECART ' + k + '\n  moi    ' + A.get(k) + '\n  origine ' + v); bad++; } }
for (const k of A.keys()) if (!B.has(k)) { console.log('en trop chez moi : ' + k); bad++; }
console.log(bad === 0 ? 'IDENTIQUE : ' + A.size + ' textes (essais + comptes par v), fichiers ' + mine + ' contre ' + orig : 'ECARTS : ' + bad);
process.exit(bad ? 1 : 0);
