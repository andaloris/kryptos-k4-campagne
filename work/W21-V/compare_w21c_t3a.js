// work/W21-V/compare_w21c_t3a.js : session principale, vague 21. Compare les comptes du lot T3a de W21-C
// (work/W21-C/k4_T3a_cnt.tsv : texte, variante, v, nombre) a mon recomptage (work/W21-V/d7t3_k4_comptes.tsv), cellule
// par cellule (texte, nom de variante, verifications). Une ligne absente d'un cote vaut 0.
// Usage : node work/W21-V/compare_w21c_t3a.js    Sortie : work/W21-V/compare_w21c_t3a.txt
'use strict';
const fs = require('fs');
const lit = f => new Map(fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => { const r = l.split('\t'); return [r[0] + '|' + r[1] + '|' + r[2], +r[3]]; }));
const A = lit('work/W21-C/k4_T3a_cnt.tsv'), M = lit('work/W21-V/d7t3_k4_comptes.tsv'), cles = new Set([...A.keys(), ...M.keys()]);
let same = 0, sa = 0, sm = 0; const ec = [], parT = new Map();
for (const k of cles) { const a = A.get(k) || 0, m = M.get(k) || 0; sa += a; sm += m; if (a === m) same++; else ec.push(k + ' agent ' + a + ' moi ' + m); const t = k.split('|')[0], s = parT.get(t) || [0, 0]; s[0] += a; s[1] += m; parT.set(t, s); }
let out = 'compare_w21c_t3a.js -- ' + new Date().toLocaleString('fr-FR') + '\ncellules non nulles (texte, variante, verifications) : ' + cles.size + ' ; identiques ' + same + ' ; ecarts ' + ec.length + ' ; sommes agent ' + sa + ' moi ' + sm + '\n';
out += 'par texte (agent/moi) : ' + [...parT.entries()].sort().map(([t, s]) => t + ' ' + s[0] + '/' + s[1]).join(' ; ') + '\n' + ec.slice(0, 30).map(e => 'ECART ' + e).join('\n') + '\n';
fs.writeFileSync('work/W21-V/compare_w21c_t3a.txt', out); process.stdout.write(out);
