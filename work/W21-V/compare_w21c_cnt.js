// work/W21-V/compare_w21c_cnt.js : session principale, vague 21. Compare un fichier de comptes de W21-C
// (texte, variante, verifications, nombre) a un de mes recomptages (meme forme), cellule par cellule
// (texte, nom de variante, verifications). Une ligne absente d'un cote vaut 0. Seuls les textes presents dans la
// liste donnee (ou tous) sont compares.
// Usage  : node work/W21-V/compare_w21c_cnt.js <comptes agent> <mes comptes> <sortie> [textes separes par des virgules]
'use strict';
const fs = require('fs');
const [fa, fm, fo, lst] = process.argv.slice(2); if (!fa || !fm || !fo) { console.error('usage : node compare_w21c_cnt.js <agent> <moi> <sortie> [textes]'); process.exit(2); }
const garde = lst ? new Set(lst.split(',')) : null;
const lit = f => new Map(fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')).filter(r => !garde || garde.has(r[0])).map(r => [r[0] + '|' + r[1] + '|' + r[2], +r[3]]));
const A = lit(fa), M = lit(fm), cles = new Set([...A.keys(), ...M.keys()]);
let same = 0, sa = 0, sm = 0; const ec = [], parT = new Map();
for (const k of cles) { const a = A.get(k) || 0, m = M.get(k) || 0; sa += a; sm += m; if (a === m) same++; else ec.push(k + ' agent ' + a + ' moi ' + m); const t = k.split('|')[0], s = parT.get(t) || [0, 0]; s[0] += a; s[1] += m; parT.set(t, s); }
let out = 'compare_w21c_cnt.js ' + fa + ' contre ' + fm + (lst ? ' ; textes ' + lst : '') + ' -- ' + new Date().toLocaleString('fr-FR') + '\ncellules non nulles (texte, variante, verifications) : ' + cles.size + ' ; identiques ' + same + ' ; ecarts ' + ec.length + ' ; sommes agent ' + sa + ' moi ' + sm + '\n';
out += 'par texte (agent/moi) : ' + ([...parT.entries()].sort().map(([t, s]) => t + ' ' + s[0] + '/' + s[1]).join(' ; ') || 'aucune cellule non nulle des deux cotes') + '\n' + ec.slice(0, 30).map(e => 'ECART ' + e).join('\n') + '\n';
fs.writeFileSync(fo, out); process.stdout.write(out);
