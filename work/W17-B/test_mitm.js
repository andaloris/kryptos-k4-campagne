// W17-B test_mitm.js : validation de la rencontre au milieu (lot B6) contre une enumeration NAIVE ecrite ici (code a part), sur les 300 premieres fenetres.
// But : 20 chiffres plantes (fenetres tirees parmi les 600 premieres, signes ++, --, +-, alphabets, formes, p 1-20 au hasard) + 4 chiffres aleatoires ;
//   enumeration naive de TOUTES les paires de fenetres et de tous les (a, f, p, signes) a v >= 6 ; comparaison avec le solveur (W17_NWMAX=300).
// Usage : node work/W17-B/test_mitm.js (depuis la racine)   Sortie : test_mitm_out.txt et ecran. Aucune lecture de K4.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const D = __dirname, NWMAX = 300;
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const F = fs.readFileSync(path.join(D, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean).slice(0, NWMAX);
const J = fs.readFileSync(path.join(D, 'jeux.tsv'), 'utf8').split(/\r?\n/).filter(Boolean)[0].split('\t')[2].split(',').map(x => x.split(':')).map(([p, l]) => [+p, l]);
const clairs = fs.readFileSync(path.join(D, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
let seed = 424242; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; const ri = n => Math.floor(rnd() * n);
const mod = x => ((x % 26) + 26) % 26;
const texts = [], truth = [];
for (let k = 0; k < 24; k++) {
  const a = ri(2), f = ri(2), p = 1 + ri(20), w1 = ri(NWMAX), w2 = (w1 + 1 + ri(NWMAX - 1)) % NWMAX, g1 = ri(2) ? 1 : -1, g2 = ri(2) ? 1 : -1, P = clairs[ri(5)], A = ALPH[a];
  const key = Array.from({ length: p }, () => ri(26)); let c = '';
  if (k < 20) for (let i = 0; i < 97; i++) { const d = mod(key[i % p] + g1 * A.indexOf(F[w1][i]) + g2 * A.indexOf(F[w2][i])), pi = A.indexOf(P[i]); c += A[f === 0 ? mod(d + pi) : mod(d - pi)]; }
  else for (let i = 0; i < 97; i++) c += A[ri(26)];
  texts.push('M' + k + '\t' + c); truth.push({ a, f, p, w1, w2, g1, g2, planted: k < 20 });
}
fs.writeFileSync(path.join(D, 'test_mitm_textes.txt'), texts.join('\n') + '\n');
// naive
const naive = [];
texts.forEach((l, k) => {
  const c = l.split('\t')[1];
  for (let a = 0; a < 2; a++) { const A = ALPH[a], ci = Array.from(c, ch => A.indexOf(ch));
    const win = F.map(w => Array.from(w, ch => A.indexOf(ch)));
    for (let f = 0; f < 2; f++) {
      const d = J.map(([pos, l]) => mod(f === 0 ? ci[pos] - A.indexOf(l) : ci[pos] + A.indexOf(l)));
      for (let p = 1; p <= 20; p++) {
        const clo = {}; J.forEach(([pos], j) => { (clo[pos % p] = clo[pos % p] || []).push(j); }); const cls = clo; const cl = Object.values(clo);
        const v = J.length - Object.keys(cls).length; if (v < 6) continue;
        for (let w1 = 0; w1 < NWMAX; w1++) for (let w2 = 0; w2 < NWMAX; w2++) { if (w1 === w2) continue;
          for (const [g1, g2] of [[1, 1], [-1, -1], [1, -1]]) {
            if (g1 === g2 && w2 < w1) continue;
            let ok = true;
            for (const j of cl) { let r0 = null; for (const jj of j) { const pos = J[jj][0], r = mod(d[jj] - g1 * win[w1][pos] - g2 * win[w2][pos]); if (r0 === null) r0 = r; else if (r !== r0) { ok = false; break; } } if (!ok) break; }
            if (ok) naive.push('M' + k + '|' + a + '|' + f + '|' + p + '|' + g1 + ':' + F[w1] + '|' + g2 + ':' + F[w2] + '|' + v);
          } }
      }
    } }
});
fs.writeFileSync(path.join(D, 'test_mitm_hits.tsv'), ''); 
cp.execFileSync(path.join(D, 'solveur.exe'), ['run', 'B6', '0', path.join(D, 'test_mitm'), path.join(D, 'test_mitm_textes.txt'), '20', '3'], { env: Object.assign({}, process.env, { W17_NWMAX: String(NWMAX) }), cwd: path.join(D, '..', '..') });
const sol = fs.readFileSync(path.join(D, 'test_mitm_hits.tsv'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')).map(h => {
  const pr = s => { const m = /^RK([+-])(\d+)$/.exec(s); return (m[1] === '+' ? '1' : '-1') + ':' + F[+m[2]]; };
  return h[0] + '|' + (h[3] === 'std' ? 0 : 1) + '|' + (h[4] === 'c-p' ? 0 : 1) + '|' + h[7] + '|' + pr(h[5]) + '|' + pr(h[6]) + '|' + h[8]; });
// comparer comme ensembles ; l'ordre (w1, w2) des paires de meme signe peut differer : normaliser
const norm = s => { const q = s.split('|'); const x = [q[4], q[5]]; if (q[4].split(':')[0] === q[5].split(':')[0]) x.sort(); return [q[0], q[1], q[2], q[3], x[0], x[1], q[6]].join('|'); };
const A = new Set(naive.map(norm)), B = new Set(sol.map(norm));
const manque = [...A].filter(x => !B.has(x)), surplus = [...B].filter(x => !A.has(x));
const out = ['naif ' + A.size + ' solveur ' + B.size + ' ; manquants chez le solveur ' + manque.length + ' ; en trop ' + surplus.length, 'plantes retrouves par le naif : ' + truth.filter((t, k) => t.planted && [...A].some(x => x.startsWith('M' + k + '|'))).length + ' sur 20'];
fs.writeFileSync(path.join(D, 'test_mitm_out.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
