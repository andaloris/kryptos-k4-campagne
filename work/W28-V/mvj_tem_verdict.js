// mvj_tem_verdict.js : session principale, vague 28 (26/12). Verdict des temoins a une lettre connue fausse
// (work/W28-V/mvj_temoins_secrets.json) passes dans verif_mv_j.js : le vrai systeme (flux, type, p, tableau, signe)
// doit etre COHERENT au jeu qui retire la lettre fausse, et INCOHERENT au jeu de base et aux autres jeux essayes
// (sinon le temoin ne prouve pas que le retrait est lu ; dit « sans pouvoir » avec son nombre de verifications).
// Usage : node work/W28-V/mvj_tem_verdict.js > work/W28-V/mvj_tem_verdict.txt
'use strict';
const fs = require('fs');
const S = JSON.parse(fs.readFileSync('work/W28-V/mvj_temoins_secrets.json', 'utf8'));
const JEUX = { RK: [0, 1, 13, 14, 24], GR: [0, 6, 19, 14, 1] };
let ok = 0, okAutres = 0;
for (const s of S) { const res = {};
  for (const j of JEUX[s.famille]) { const f = 'work/W28-V/mvj_tem_' + s.famille + '_j' + j + '_cells.tsv'; if (!fs.existsSync(f)) { res[j] = 'absent'; continue; }
    const l = fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).map(x => x.split('\t')).filter(x => x[0] === s.id && (s.famille === 'RK' ? x[1].startsWith(s.flux + '=') : x[1].endsWith('=' + s.flux)) && x[2] === s.type && +x[3] === s.p && +x[4] === s.tableau && +x[5] === (s.signe === 1 ? 0 : 1));
    res[j] = l.length ? 'coherent v=' + l[0][6] : 'incoherent'; }
  const bon = String(res[s.jeu]).startsWith('coherent'), autres = JEUX[s.famille].filter(j => j !== s.jeu).every(j => res[j] === 'incoherent');
  if (bon) ok++; if (autres) okAutres++;
  console.log(s.id + ' ' + s.famille + ' type ' + s.type + ' p ' + s.p + ' tableau ' + s.tableau + ' signe ' + s.signe + ' flux ' + s.flux + ' lettre fausse en ' + s.position + ' (jeu ' + s.jeu + ') : ' + (bon ? 'RETROUVE' : 'MANQUE') + ' au jeu ' + s.jeu + ' (' + res[s.jeu] + ') ; autres jeux : ' + JEUX[s.famille].filter(j => j !== s.jeu).map(j => 'j' + j + ' ' + res[j]).join(', '));
}
console.log('temoins retrouves au jeu qui retire la lettre fausse : ' + ok + '/' + S.length + ' ; incoherents a tous les autres jeux essayes (dont le jeu de base) : ' + okAutres + '/' + S.length);
