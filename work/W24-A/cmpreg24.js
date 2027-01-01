// W24-A cmpreg24.js : regression partie 2 : compare les comptes par (texte, v >= 4) de w24a (lots a deux flux, c libre) a ceux de work/W17-B ou work/W18-B lances a p = 1.
// Usage : node work/W24-A/cmpreg24.js <cnt ancien solveur> <cnt w24a> <fichier resultat>
'use strict';
const fs = require('fs'); const [oldf, newf, outf] = process.argv.slice(2);
const old = {}; for (const l of fs.readFileSync(oldf, 'utf8').split(/\r?\n/).filter(Boolean)) { const f = l.split('\t'); const c = f.slice(4).map(Number); old[f[0]] = c; }
const mine = {}; for (const l of fs.readFileSync(newf, 'utf8').split(/\r?\n/).filter(Boolean).slice(1)) { const f = l.split('\t'); if (f[1].startsWith('total')) continue; (mine[f[0]] = mine[f[0]] || {})[+f[1]] = +f[2]; }
let diff = 0, tot = 0, nz = 0; const lines = [];
for (const t of Object.keys(old)) for (let v = 4; v <= 23; v++) { const a = old[t][v - 1] || 0, b = (mine[t] && mine[t][v]) || 0; tot += a; if (a || b) nz++; if (a !== b) { diff++; lines.push(t + ' v=' + v + ' ancien ' + a + ' w24a ' + b); } }
const txt = 'textes ' + Object.keys(old).length + ' ; couples (texte,v) non nuls ' + nz + ' ; systemes comptes par l\'ancien solveur (v>=4) ' + tot + ' ; ecarts ' + diff + (diff ? '\n' + lines.slice(0, 10).join('\n') : ' : IDENTIQUES');
fs.writeFileSync(outf, txt + '\n'); console.log(txt);
