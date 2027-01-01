'use strict';
// union28.js (W28-A, reprise 26/12) : cellules DISTINCTES de K4 des lots lot21 (gr, rk) sur les 25 jeux : coherentes au jeu 0, nouvelles (jeux retires seulement), nombre de jeux qui les portent, v max, liste a v >= 4.
//   Verifie au passage qu'une cellule du jeu 0 est presente dans les 24 jeux (monotonie). Entrees : res/<src>_j<j>_k4cells.tsv. Sorties : res/union28_<src>.txt, res/union28_<src>_v4.tsv
// Usage : node union28.js <gr|rk>
const fs = require('fs'), path = require('path'); const src = process.argv[2], R = path.join(__dirname, 'res');
const m = new Map();
for (let j = 0; j <= 24; j++) for (const l of fs.readFileSync(path.join(R, src + '_j' + j + '_k4cells.tsv'), 'utf8').split('\n').slice(1)) { if (!l) continue; const c = l.split('\t'); const k = c.slice(0, 5).join('\t'); let e = m.get(k); if (!e) m.set(k, e = { base: false, js: 0, v: -1, jl: [] }); const v = +c[5]; if (v > e.v) e.v = v; if (j === 0) e.base = true; else { e.js++; if (e.jl.length < 24) e.jl.push(j + ':' + v); } }
let base = 0, nw = 0, badMono = 0; const hb = {}, hn = {}, carried = {}; const v4 = [];
for (const [k, e] of m) { if (e.base) { base++; hb[e.v] = (hb[e.v] || 0) + 1; if (e.js !== 24) badMono++; } else { nw++; hn[e.v] = (hn[e.v] || 0) + 1; carried[e.js] = (carried[e.js] || 0) + 1; } if (e.v >= 4) v4.push(k + '\t' + (e.base ? 'jeu0' : 'nouvelle') + '\t' + e.v + '\t' + e.jl.join(',')); }
const h = (o) => Object.keys(o).map((k) => k + ':' + o[k]).join(' ');
const out = src + ' : cellules distinctes coherentes de K4 : ' + m.size + ' = jeu 0 ' + base + ' (v max par cellule sur les 25 jeux : ' + h(hb) + ' ; absentes d\'un jeu retire : ' + badMono + ') + nouvelles ' + nw + ' (par nombre de jeux porteurs : ' + h(carried) + ' ; v : ' + h(hn) + ') ; a v >= 4 : ' + v4.length + '\n';
fs.writeFileSync(path.join(R, 'union28_' + src + '.txt'), out); fs.writeFileSync(path.join(R, 'union28_' + src + '_v4.tsv'), 'flux\ttype\tp\ttableau\tsigne\tbase\tv_max\tjeux:v\n' + v4.join('\n') + '\n'); console.log(out);
