// work/W23-V/melanges_etalon.js : session principale, vague 23. Ecrit K4 suivi de n permutations de ses lettres
// (melange de Fisher-Yates, generateur congruentiel a graine fixe), pour etalonner un compte sur plus de 20 melanges.
// Usage : node work/W23-V/melanges_etalon.js <n> <graine> <sortie>      Sortie : lignes id<TAB>texte (K4, P0001...)
'use strict';
const fs = require('fs'), n = parseInt(process.argv[2], 10), graine = parseInt(process.argv[3], 10), sortie = process.argv[4];
if (!(n > 0) || !(graine >= 0) || !sortie) { console.error('usage : node melanges_etalon.js <n> <graine> <sortie>'); process.exit(2); }
const K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4; let s = graine >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const L = ['K4\t' + K4]; for (let j = 1; j <= n; j++) { const a = K4.split(''); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } L.push('P' + String(j).padStart(4, '0') + '\t' + a.join('')); }
fs.writeFileSync(sortie, L.join('\n') + '\n'); console.log(L.length + ' lignes dans ' + sortie);
