// dl_tem_verdict.js : session principale, vague 28 (26/12). Verdict des temoins de work/W28-V/dl_temoins.js passes
// dans verif_dlots.js (liste a v >= 1, les 25 jeux en un passage) : le vrai systeme (fenetre(s), L, s1, s2, tableau)
// doit etre coherent au jeu qui retire la lettre fausse et absent du jeu de base ; les autres jeux ou il est
// coherent sont donnes (une contradiction oppose deux positions : retirer l'une ou l'autre la leve).
// Usage : node work/W28-V/dl_tem_verdict.js > work/W28-V/dl_tem_verdict.txt
'use strict';
const fs = require('fs');
const S = JSON.parse(fs.readFileSync('work/W28-V/dl_temoins_secrets.json', 'utf8')); let ok = 0, ok0 = 0;
for (const s of S) { const l = fs.readFileSync('work/W28-V/dl/tem_' + s.lot + '_liste.tsv', 'utf8').split(/\r?\n/).slice(1).map(x => x.split('\t')).filter(x => x[0] === s.id && x[2] === s.fenetres && +x[3] === s.L && +x[4] === s.s1 && +x[5] === s.s2 && +x[6] === s.tableau);
  const jeux = l.map(x => 'j' + x[1] + '(v=' + x[7] + ')'), bon = l.some(x => +x[1] === s.jeu), base = l.some(x => +x[1] === 0); if (bon) ok++; if (!base) ok0++;
  console.log(s.id + ' ' + s.lot + ' tableau ' + s.tableau + ' L ' + s.L + ' s1 ' + s.s1 + ' s2 ' + s.s2 + ' fenetres ' + s.fenetres + ' lettre fausse en ' + s.position + ' (jeu ' + s.jeu + ') : ' + (bon ? 'RETROUVE' : 'MANQUE') + ' ; jeux ou le vrai systeme est coherent : ' + (jeux.join(' ') || 'aucun') + ' ; au jeu de base : ' + (base ? 'coherent' : 'incoherent')); }
console.log('temoins retrouves au jeu qui retire la lettre fausse : ' + ok + '/' + S.length + ' ; incoherents au jeu de base : ' + ok0 + '/' + S.length);
