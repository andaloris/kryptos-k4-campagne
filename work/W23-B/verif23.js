// W23-B verif23.js : juge les TEMOINS PLANTES. Programme SEPARE du solveur (ne lit ni h23.cs ni gen23.cs ; lit seulement les fichiers de permutations pour retrouver T d'un representant de groupe).
// Usage   : node verif23.js <lot t2a|t2b|t3a|t3b> <prefixe de sortie du solveur, ex. tw/t2a>   (lit <prefixe>_cand.tsv et <prefixe>_cnt.tsv, temoins23_secrets.json)
// Critere : temoin RETROUVE = une ligne candidate (systeme coherent a D inversible) dont le representant T a la meme signature que la vraie T (positions utiles du lot),
//           avec les memes pa, ac, phase ; lecture exacte = toutes les lettres fixees (non '?') de la lecture egales au vrai clair. Sorties : tableau sur stdout.
'use strict';
const fs = require('fs'), path = require('path'); const here = __dirname; const N = 97;
const lot = process.argv[2], pref = process.argv[3];
const m = lot.startsWith('t2') ? 2 : 3, after = lot.endsWith('a');
const KN = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73];
let pos; if (after) { pos = []; const [a0,a1,b0,b1] = m === 2 ? [20,34,62,74] : [19,35,61,75]; for (let i = a0; i <= a1; i++) pos.push(i); for (let i = b0; i <= b1; i++) pos.push(i); } else pos = KN;
const sig = T => pos.map(p => T[p]).join(',');
const files = ['route.txt','rail.txt','rot.txt','route_deja.txt','rail_deja.txt','rot_deja.txt'];
const byName = new Map(); const sigsNew = new Set();
for (const f of files) for (const line of fs.readFileSync(path.join(here, f), 'utf8').split(/\r?\n/)) { if (!line) continue; const p = line.split('\t'); const T = p[2].split(' ').map(Number); byName.set(p[0], T); if (!f.includes('deja')) sigsNew.add(sig(T)); }
const w5sig = new Set(); for (const line of fs.readFileSync(path.join(here, 'w5c.txt'), 'utf8').split(/\r?\n/)) { if (!line) continue; w5sig.add(sig(line.split('\t')[2].split(' ').map(Number))); }
const secs = JSON.parse(fs.readFileSync(path.join(here, 'temoins23_secrets.json'), 'utf8')).filter(s => s.lot === lot);
const cand = fs.readFileSync(path.join(here, pref + '_cand.tsv'), 'utf8').split(/\r?\n/).filter(x => x);
const cnt = fs.readFileSync(path.join(here, pref + '_cnt.tsv'), 'utf8').split(/\r?\n/).filter(x => x);
let found = 0, tot = 0;
for (const s of secs) {
  tot++; const sg = sig(s.T); const inW5 = w5sig.has(sg), inFam = sigsNew.has(sg);
  let equiv = false, ok = false, exact = false, nfix = 0, ncand = 0, vmin = '';
  for (const l of cand) { const f = l.split('\t'); if (f[0] !== s.id || f[1] !== '0') continue; ncand++;
    const d = f[3]; const mm = /pa=(\w+) ac=(\w+) ph=(\d+) T\[\d+\]=(\S+) /.exec(d); if (!mm) continue; const T = byName.get(mm[4]); if (!T) continue;
    if (mm[1] === s.pa && mm[2] === s.ac && Number(mm[3]) === s.ph && sig(T) === sg) { ok = true; const rd = f[f.length - 1]; exact = true; nfix = 0; if (rd.length === N) { for (let i = 0; i < N; i++) if (rd[i] !== '?') { nfix++; if (rd[i] !== s.clair[i]) exact = false; } } else exact = null; vmin = f.find(x => x.startsWith('v=')); }
    else if (mm[1] === s.pa && mm[2] === s.ac && Number(mm[3]) === s.ph && f[f.length - 1].length === N) { let ex = true, nf = 0; const rd = f[f.length - 1]; for (let i = 0; i < N; i++) if (rd[i] !== '?') { nf++; if (rd[i] !== s.clair[i]) ex = false; } if (ex && nf >= 60) equiv = true; } }
  const cl = cnt.find(x => x.startsWith(s.id + '\t0\t')).split('\t');
  console.log([s.id, lot, s.desc, 'm=' + m, 'ph=' + s.ph, s.pa + '/' + s.ac, 'sig dans famille nouvelle: ' + inFam, 'sig dans W5-C: ' + inW5, 'candidats: ' + ncand, 'cellules coherentes inv.: ' + cl[8], 'RETROUVE: ' + ok + (ok ? ' ' + vmin + (exact === null ? ' (D non unique : pas de lecture)' : ' lecture fixe ' + nfix + '/97 exacte: ' + exact) : (equiv ? ' ; par un groupe EQUIVALENT (autre signature, memes tableaux et phase, lecture exacte)' : ''))].join(' | '));
  if (ok) found++;
}
console.log('BILAN ' + lot + ' : ' + found + ' / ' + tot + ' retrouves');
