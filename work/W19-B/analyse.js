// analyse.js -- W19-B : depouille les TSV de comptes (un par lot) : cellules, testables, K4 coherent, fourchette des melanges, ALERTE.
// Usage   : node analyse.js run_b1_b1.tsv ... (les fichiers sont <prefixe>_<mode>.tsv) ; sortie : stdout (rediriger vers un fichier).
// Definitions : valeur "c" ou "cuU" (c = cles/instances coherentes, U = non resolues). Coherent(c>0) ; non resolu (c=0,U>0) ; incoherent.
// Cellule TESTABLE : au plus 1 melange sur 20 coherent ou non resolu (conservateur). Cellule "0 digramme" : non testable.
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, 'utf8').replace(/\r/g, '').trim().split('\n'); const H = L[0].split('\t');
  const nT = H.length - 2; const rows = L.slice(1).map(l => l.split('\t'));
  const parse = v => { if (v === '-') return { c: 0, u: 0, nd: 1 }; const m = v.match(/^(\d+)(?:u(\d+))?$/); return { c: +m[1], u: m[2] ? +m[2] : 0, nd: 0 }; };
  let total = rows.length, testable = 0, k4coh = 0, k4cohTest = 0, k4unr = 0, alerts = [], k4list = [], notdone = 0, zero = 0, k4testRes = [];
  const melCohCells = new Array(nT - 1).fill(0), melCohTest = new Array(nT - 1).fill(0);
  const hist = {};
  for (const r of rows) {
    const nc = +r[1]; const v = r.slice(2).map(parse);
    if (v.some(x => x.nd)) notdone++;
    const k4 = v[0]; const mel = v.slice(1);
    const melPoss = mel.filter(x => x.c > 0 || x.u > 0).length;
    hist[melPoss] = (hist[melPoss] || 0) + 1;
    const test = nc > 0 && melPoss <= 1; if (nc === 0) zero++;
    mel.forEach((x, i) => { if (x.c > 0) { melCohCells[i]++; if (test) melCohTest[i]++; } });
    if (test) testable++;
    if (k4.c > 0) { k4coh++; k4list.push(r[0] + '\tncons=' + nc + '\tk4=' + k4.c + '\tmelanges_possibles=' + melPoss + (test ? '\tTESTABLE' : '')); if (test) { k4cohTest++; if (melPoss === 0 && nc >= 8) alerts.push(r[0]); } }
    if (k4.c === 0 && k4.u > 0) k4unr++;
  }
  console.log('== ' + f);
  console.log('cellules ' + total + ' ; a 0 digramme (non testables) ' + zero + ' ; testables ' + testable + ' ; non faites (delai) ' + notdone);
  console.log('K4 coherent dans ' + k4coh + ' cellules (dont testables ' + k4cohTest + ') ; K4 non resolu (sans coherent) dans ' + k4unr + ' cellules');
  console.log('melanges coherents (sur ' + (nT - 1) + ') : cellules coherentes par melange min=' + Math.min(...melCohCells) + ' max=' + Math.max(...melCohCells) + ' ; dans cellules testables min=' + Math.min(...melCohTest) + ' max=' + Math.max(...melCohTest));
  console.log('histogramme (nb de melanges coherents/non resolus -> nb cellules) : ' + Object.keys(hist).sort((a, b) => a - b).map(k => k + ':' + hist[k]).join(' '));
  console.log('ALERTE (K4 coherent, testable, aucun melange, >= 8 digrammes) : ' + (alerts.length ? alerts.join(' ; ') : 'aucune'));
  fs.writeFileSync(f.replace('.tsv', '_cohK4.txt'), k4list.join('\n') + '\n');
}
