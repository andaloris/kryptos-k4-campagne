// W9-Q resume3.js : résume la partie 3 (p3_out.tsv) par (type, période).
// Lancer : node work/W9-Q/resume3.js -> work/W9-Q/resume3.txt
// Bruit : tous les mélanges faisables traités (5, 10 ou 20 selon la config), rang de K4 (1 = meilleur).
// Témoin retrouvé : >= 90 lettres justes sur 97. Bruit : les 5 premiers mélanges ayant au moins une solution partielle.
// Verdict : MORT si témoins >= 90 % ET K4 < meilleur bruit + 0,15 ET K4 < pire témoin - 0,5 (quad moyen) ;
//           NON TESTABLE si meilleur bruit > -5,0 ; sinon FAIBLE.
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname;
const NAMES = ['QI-std', 'QI-KRY', 'QII-std', 'QII-KRY', 'QIII-D', 'QIII-S'];
const L = ['p3_out.tsv', 'p3b_out.tsv'].filter(f => fs.existsSync(path.join(D, f))).flatMap(f => fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(x => x).map(l => l.split('\t')));
const G = {};
for (const l of L) {
  const k = l[1] + '|' + l[2]; const g = G[k] = G[k] || { tem: [], br: [], k4: null };
  if (l[3] === 'saute') continue;
  if (l[0].startsWith('tem')) g.tem.push(l); else if (l[0].startsWith('bruit')) { if (l[3] !== '0') g.br.push(l); } else if (l[0].startsWith('k4')) g.k4 = l;
}
const out = ['type\tp\ttemoins retrouves\tnote temoins (quad moy)\tsolutions K4\tK4 quad moy\tbruit (5 melanges faisables) quad moy\tverdict'];
for (const k of Object.keys(G).sort((a, b) => { const x = a.split('|').map(Number), y = b.split('|').map(Number); return x[0] - y[0] || x[1] - y[1]; })) {
  const g = G[k]; const [t, p] = k.split('|');
  const ok = g.tem.filter(l => +l[6] >= 90).length; const ts = g.tem.map(l => +l[5]);
  const bs = g.br.map(l => +l[5]); const k4 = g.k4 ? (g.k4[3] === '0' ? null : +g.k4[5]) : undefined;
  let v = '?';
  const bmax = bs.length ? Math.max(...bs) : null, tmin = ts.length ? Math.min(...ts) : null;
  if (g.k4 && g.k4[3] === '0') v = 'MORT (0 solution exacte)';
  else if (bmax !== null && bmax > -5.0) v = 'NON TESTABLE';
  else if (g.tem.length && ok / g.tem.length >= 0.9 && k4 !== undefined && k4 !== null && (bmax === null || k4 < bmax + 0.15) && k4 < tmin - 0.5) v = 'MORT dans la portee';
  else if (k4 !== undefined) v = 'FAIBLE';
  out.push([NAMES[t], p, ok + '/' + g.tem.length, ts.length ? Math.min(...ts).toFixed(2) + ' a ' + Math.max(...ts).toFixed(2) : '-', g.k4 ? g.k4[3] : '-', k4 === null ? '-' : k4 === undefined ? 'pas fait' : k4.toFixed(3), bs.length ? bs.length + ' : ' + Math.min(...bs).toFixed(2) + ' a ' + Math.max(...bs).toFixed(2) + ' med ' + bs.slice().sort((a,b)=>a-b)[Math.floor(bs.length/2)].toFixed(2) + (k4 != null ? ' ; rang K4 ' + (1 + bs.filter(x => x > k4).length) + '/' + (bs.length + 1) : '') : '0 faisable', v].join('\t'));
}
const k4l = L.filter(l => l[0].startsWith('k4') && l[3] !== '0');
out.push(''); out.push('Clairs K4 (meilleurs par config) :');
for (const l of k4l) out.push(NAMES[l[1]] + ' p' + l[2] + ' ' + l[5] + ' ' + l[7]);
fs.writeFileSync(path.join(D, 'resume3.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
