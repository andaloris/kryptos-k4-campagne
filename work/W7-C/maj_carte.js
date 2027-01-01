// W7-C : mise a jour de la carte des paires d'etages (carte.md) apres les tests des vagues 7 a 9.
// Ecrit par la session principale le 17/12/2026. Lancer : node work/W7-C/maj_carte.js
// Lit  : work/W7-C/carte.md
// Ecrit: work/W7-C/carte.md (statut des cases « VIDE ET TESTABLE » remplace par le test qui les a traitees),
//        work/W7-C/carte_avant_maj_1712.md (copie de la carte d'avant, une seule fois),
//        work/W7-C/maj_carte.txt (compte par test et liste des cases restees vides).
// Source du rattachement case -> test : les plans des pistes (work/W9-A/plan.md, work/W9-B/plan.md,
// work/W9-C/plan.md) et les entrees E34, E36, E37, E38, E40 du brief. Rien n'est recalcule ici.
const fs = require('fs'), path = require('path');
const dir = __dirname, f = path.join(dir, 'carte.md'), sauve = path.join(dir, 'carte_avant_maj_1712.md');
let txt = fs.readFileSync(f, 'utf8');
if (txt.includes('## Mise à jour du 17/12/2026')) { console.log('carte deja a jour, rien fait'); process.exit(0); }
if (!fs.existsSync(sauve)) fs.writeFileSync(sauve, txt);

// paires non ordonnees : les deux cases ; 'X>Y' : la seule case X→Y
const tests = [
  ['E34, W7-C', ['V,RK', 'V,AC', 'G,AC', 'M,RK', 'V,AP', 'V,GR', 'AC,AC']],
  ['E36, W8-A', ['RK,AC', 'GR,AC', 'AP,AC', 'RK,RK', 'GR,RK', 'RK,N', 'GR,N', 'N>AC']],
  ['E37, W9-A', ['V,G', 'V,W', 'V,GRID', 'V,N', 'G,G', 'G,W', 'G,N', 'G,AP', 'AP,AP', 'AP,W', 'AP,GRID', 'AP,N', 'AC,W', 'AC,GRID']],
  ['E38, W9-C', ['G,GR', 'G,RK', 'AP,GR', 'AP,RK', 'GR,GR', 'GR,W', 'GR,GRID', 'RK,W', 'RK,GRID']],
  ['E40, W9-B', ['M,W', 'M,QG', 'Q,G', 'Q>AC', 'Q,GR', 'Q,RK', 'G>M', 'AP>M', 'AC>M', 'G,QG', 'AP>QG', 'AC,QG', 'GR,QG', 'RK,QG', 'QG,N']],
];
const nonTestable = { 'AC→N': 'E36, W8-A : mesuré, 61 % des systèmes cohérents sur les mélanges' };
const de = {};
for (const [nom, liste] of tests) for (const m of liste) {
  if (m.includes('>')) { const [a, b] = m.split('>'); de[a + '→' + b] = nom; }
  else { const [a, b] = m.split(','); de[a + '→' + b] = nom; de[b + '→' + a] = nom; }
}
const compte = {}, restees = [], lignes = txt.split('\n');
for (let i = 0; i < lignes.length; i++) {
  const c = lignes[i].split('|');
  if (c.length < 4 || c[2].trim() !== 'VIDE ET TESTABLE') continue;
  const cas = c[1].trim();
  if (nonTestable[cas]) { c[2] = ' NON TESTABLE '; c[3] = c[3].replace(/\s*$/, '') + ' [' + nonTestable[cas] + '] '; compte['non testable (mesuré)'] = (compte['non testable (mesuré)'] || 0) + 1; }
  else if (de[cas]) { c[2] = ' TESTÉE, RIEN '; c[3] = c[3].replace(/\s*$/, '') + ' [' + de[cas] + '] '; compte[de[cas]] = (compte[de[cas]] || 0) + 1; }
  else { restees.push(cas); continue; }
  lignes[i] = c.join('|');
}
const bilan = [];
bilan.push('Cases « VIDE ET TESTABLE » rattachées à un test :');
let total = 0;
for (const k of Object.keys(compte)) { bilan.push('  ' + k + ' : ' + compte[k]); total += compte[k]; }
bilan.push('  total : ' + total);
bilan.push('Cases restées « VIDE ET TESTABLE » : ' + restees.length + (restees.length ? ' (' + restees.join(', ') + ')' : ''));
const ajout = ['', '## Mise à jour du 17/12/2026 (session principale, maj_carte.js)',
  'Chaque case vide et testable porte maintenant le test qui l\'a traitée, entre crochets en fin de ligne.',
  '« TESTÉE, RIEN » veut dire : morte dans la portée du test nommé (voir l\'entrée du brief), pas morte en général ;',
  'les coins peu contraints (grands retards, périodes proches de 26) restent non testables.'].concat(bilan);
fs.writeFileSync(f, lignes.join('\n').replace(/\s*$/, '\n') + ajout.join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'maj_carte.txt'), bilan.join('\n') + '\n');
console.log(bilan.join('\n'));
