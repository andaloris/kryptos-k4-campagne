// finalise_E86.js : session principale, vague 27 (19/12). Remplit l'entree E86 (W27-A) a partir du projet
// work/W27-V/E86_projet.txt : remplace @@LOTA@@ par le resultat de mon recomptage (lu dans les journaux
// work/W27-V/w27a_k4_d<delta>_log.txt), et verifie qu'aucune ligne ne depasse 118 caracteres.
// Usage : node work/W27-V/finalise_E86.js   -> work/W27-V/E86.txt
'use strict';
const fs = require('fs');
const tot = d => { let n = 0, e = 0, k4 = 0, t = 0; for (const l of fs.readFileSync('work/W27-V/w27a_k4_d' + d + '_log.txt', 'utf8').split(/\r?\n/)) { const m = l.match(/^(\S+) : cellules coherentes \(p 1-3\) (\d+) ; comparaison au sous-agent : (\d+) identiques, (\d+) ecarts/); if (m) { t++; n += +m[3]; e += +m[4]; if (m[1] === 'K4') k4 = +m[2]; } } return { n, e, k4, t }; };
const a = tot(1), b = tot(-1), z = tot(0);
if (a.t !== 21 || b.t !== 21 || z.t !== 21) throw new Error('textes');
const fr = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const txt = '\n    ' + fr(a.n + b.n) + ' cells identical at delta +1 and -1, ' + (a.e + b.e) + ' discrepancy (K4 consistent in ' + a.k4 + ' and ' + b.k4 + ' cells);\n    delta 0 identical too (' + fr(z.n) + ' cells, ' + z.e + ' discrepancy; K4 consistent in ' + z.k4 + ', as in E50).';
const out = fs.readFileSync('work/W27-V/E86_projet.txt', 'utf8').replace(' @@LOTA@@', txt);
if (out.includes('@@')) throw new Error('marqueur restant');
const longues = out.split('\n').filter(l => l.length > 118); if (longues.length) throw new Error('ligne trop longue : ' + longues[0]);
fs.writeFileSync('work/W27-V/E86.txt', out); console.log(txt);
