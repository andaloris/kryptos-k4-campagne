// W18-C verif_tem_c2.js : verifie les temoins plantes du lot C2 contre tem_c2_<id>_k4cells.tsv (sortie de c2.exe run ... read=all sur les 21 textes du temoin).
// Usage : node verif_tem_c2.js > fichier. Entrees : temoins_c2_secrets.json, tem_c2_<id>_k4cells.tsv. Retrouve = cellule plantee coherente ET lettres fixees de la lecture exactes (au moins une lettre fixee hors lettres connues citee).
'use strict';
const fs = require('fs');
const sec = JSON.parse(fs.readFileSync('temoins_c2_secrets.json', 'utf8'));
let ok = 0, test = 0, testOk = 0;
for (const w of sec) {
  const f = 'tem_c2_' + w.id + '_k4cells.tsv'; const L = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(x => x) : [];
  const cell = L.map(l => l.split('\t')).find(c => c.includes('p=' + w.p) && c.includes('tableau=' + w.a) && c.includes('cote=' + w.cote) && c.includes('index=' + (w.ix === 'i' ? 'i' : 'T[i]')));
  let msg = 'non retrouve', trouve = false, testable = false;
  if (cell) {
    testable = cell.includes('TESTABLE'); const ver = cell.find(x => x.startsWith('verifications=')), mel = cell.find(x => x.startsWith('melanges_coherents=')), pl = cell.find(x => x.startsWith('placements=')), rd = (cell.find(x => x.startsWith('lecture=')) || '').slice(8), fen = cell.find(x => x.startsWith('fenetres='));
    let fixed = 0, bad = 0; for (let i = 0; i < 97 && rd.length === 97; i++) if (rd[i] !== '.') { fixed++; if (rd[i] !== w.plaintext[i]) bad++; }
    trouve = bad === 0; msg = (trouve ? 'RETROUVE ' : 'COHERENT mais lecture fausse ') + ver + ' ' + mel + ' ' + pl + ' ' + fen + ' lettres fixees ' + fixed + ' fausses ' + bad;
  }
  if (testable) test++; if (trouve) ok++; if (trouve && testable) testOk++;
  console.log(w.id + '\tp=' + w.p + ' tableau ' + w.a + ' cote ' + w.cote + ' index ' + w.ix + ' cle ' + w.kf + '\t' + (testable ? 'TESTABLE' : 'non testable') + '\t' + msg);
}
console.log('bilan : retrouves ' + ok + ' sur ' + sec.length + ' ; testables ' + test + ' dont retrouves ' + testOk);
