// W15-H verif.js : verifie les temoins plantes. Lit temoins_secrets.json et les fichiers <prefixe>_cand.tsv du solveur.
// Usage : node verif.js <prefixe sans _cand.tsv, de la forme dossier/x_<lot>> [seuil=60]   (ex : node verif.js tw/t_h1 60)
// Sortie : une ligne par temoin. RETROUVE = lecture identique au clair vrai sur toutes les lettres determinees (au moins "seuil").
//          CELLULE = pas de lecture assez longue, mais la cellule vraie (alphabets, phase, parametre) est coherente (lots h1, h1b, h3).
//          v = verifications de cette cellule ; testable = v >= 6.
'use strict';
const fs = require('fs');
const sec = JSON.parse(fs.readFileSync(__dirname + '/temoins_secrets.json', 'utf8'));
const pref = process.argv[2], thr = +(process.argv[3] || 60);
const lines = fs.readFileSync(pref + '_cand.tsv', 'utf8').split('\n').filter(x => x);
const ids = fs.readFileSync(__dirname + '/temoins_' + pref.split('_').pop() + '.txt', 'utf8').split('\n').filter(x => x).map(x => x.split('\t')[0]);
function trueDesc(p, lot) {
  if (lot === 'h1') return 'pa=' + p.pa + ' ac=' + p.ca + ' ph=' + p.phase + ' P=' + p.P;
  if (lot === 'h1b') return 'pa=' + p.pa + ' ac=' + p.ca + ' ph=' + p.phase + ' p=' + p.p;
  if (lot === 'h3' || lot === 'h5a') return 'pa=' + p.pa + ' ac=' + p.ca + ' ph=' + p.phase + ' sg=' + (p.sg < 0 ? '-' : '+') + ' L=' + p.L;
  return null;
}
for (const id of ids) {
  const s = sec[id]; let best = null, cell = null, nl = 0; const td = trueDesc(s.params, s.lot);
  for (const l of lines) { const f = l.split('\t'); if (f[0] !== id || f[1] !== '0') continue; nl++;
    const v = +(f.find(x => x.startsWith('v=')) || 'v=0').slice(2);
    const rd = f[f.length - 1]; let det = 0, ok = true; for (let i = 0; i < 97; i++) if (rd[i] !== '?') { det++; if (rd[i] !== s.plain[i]) ok = false; }
    if (ok && det >= thr) { if (!best || v > best.v) best = { v, det, desc: f[3] }; }
    if (td && f[3] === td) cell = { v };
  }
  const st = best ? 'RETROUVE' : cell ? 'CELLULE' : 'non'; const vv = best ? best.v : cell ? cell.v : 'NA';
  console.log(id + '\t' + s.lot + '\t' + st + '\tv=' + vv + '\ttestable=' + (vv !== 'NA' ? (vv >= 6 ? 'oui' : 'non') : '-') + '\tdet=' + (best ? best.det : 0) + '\tcandidats=' + nl + '\t' + (best ? best.desc : td || '') + '\ttrue=' + JSON.stringify(s.params).slice(0, 90));
}
