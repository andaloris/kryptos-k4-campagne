// work/W23-A/nuls23.js : calibrage. Ecrit res/nuls100.txt : K4 puis 100 permutations aleatoires des lettres de K4 (graine 23).
// Usage : node work/W23-A/nuls23.js ; Entrees : work/W13-K/textes_nul.txt (ligne K4) ; Sortie : work/W23-A/res/nuls100.txt
'use strict'; const fs = require('fs');
const k4 = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/)[0].split('\t')[1].trim();
let seed = 23; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
let out = 'K4\t' + k4 + '\n'; for (let q = 1; q <= 100; q++) { const a = k4.split(''); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } out += 'P' + String(q).padStart(3, '0') + '\t' + a.join('') + '\n'; }
fs.writeFileSync('work/W23-A/res/nuls100.txt', out); console.log('ok');
