// W13-K verif.js : verifie que le solveur w13k.exe retrouve les temoins plantes (temoins_secrets.json, fabriques par chiffreur.js).
// Role    : recalcule INDEPENDAMMENT du solveur (union-find) le nombre de verifications h du systeme plante, dit si le
//           temoin est testable (h >= 6 : seuil de la regle MORT), puis cherche la ligne du fichier de candidates
//           (<prefixe>_cand.tsv, lance avec l'option "tout") qui porte le meme flux, les memes periodes et la meme
//           transposition, et compare le clair relu (lettres fixees) au vrai clair.
// Usage   : node verif.js <prefixe_cand> [sortie.txt]   (ex : node verif.js tem verif_tem.txt)
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname; const pre = process.argv[2] || 'tem'; const outf = process.argv[3] || ('verif_' + pre + '.txt');
const sec = JSON.parse(fs.readFileSync(path.join(here, 'temoins_secrets.json'), 'utf8'));
const CPOS = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73];
function buildT(spec) { return null; }
// transposition recalculee a partir de la description (meme conventions que chiffreur.js, ecrite ici independamment)
const N = 97;
function Tdesc(d) {
  let m;
  if ((m = /^decimation a=(\d+) b=(\d+)$/.exec(d))) return Array.from({ length: N }, (_, i) => (+m[1] * i + +m[2]) % N);
  m = /^colonnes w=(\d+) ordre=(\d+) sens=(\d) (direct|inverse)$/.exec(d); const w = +m[1], ord = m[2].split('').map(Number), dir = +m[3];
  const T = new Array(N).fill(-1); let k = 0; const nr = Math.ceil(N / w);
  for (const c of ord) { const rows = []; for (let l = 0; l < nr; l++) rows.push(l); if (dir === 1) rows.reverse(); for (const l of rows) { const p = l * w + c; if (p < N) T[p] = k++; } }
  if (m[4] === 'inverse') { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
  return T;
}
function hOf(T, p1, p2, skip, dl) { dl = dl || 0;
  const par = new Map(); const find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  let nodes = 0, comps = 0, edges = 0;
  for (let j = 0; j < 24; j++) { if (j === skip) continue; edges++; const sh = j >= 13 ? dl : 0; const a = 'a' + (((CPOS[j] + sh) % p1 + p1) % p1), b = 'b' + (((T[CPOS[j]] + sh) % p2 + p2) % p2);
    for (const x of [a, b]) if (!par.has(x)) { par.set(x, x); nodes++; comps++; }
    const ra = find(a), rb = find(b); if (ra !== rb) { par.set(ra, rb); comps--; } }
  return edges - (nodes - comps);
}
const cand = fs.readFileSync(path.join(here, pre + '_cand.tsv'), 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'));
const out = []; let testables = 0, trouves = 0, presents = 0, total = 0;
for (const s of sec) {
  const T = Tdesc(s.T); if (s.T.indexOf('inverse') < 0 && s.T.indexOf('direct') < 0 && s.T.indexOf('decimation') < 0) throw new Error('desc');
  // flux attendu : chaque Beaufort (B) inverse le signe du clair ; eps = +1 -> D (d = c-p), eps = -1 -> S (d = c+p)
  const nb = (s.f1 === 'B' ? 1 : 0) + (s.f2 === 'B' ? 1 : 0); const flux = (s.alph === 'kry' ? 'kry' : 'std') + (nb % 2 === 0 ? '-D' : '-S');
  const fj = s.fausse === '-' ? -1 : +/j=(\d+)/.exec(s.fausse)[1]; const dl = s.decalage || 0; const set = fj >= 0 ? fj + 1 : dl === -1 ? 25 : dl === 1 ? 26 : 0; const skip = fj;
  const h = hOf(T, s.p1, s.p2, skip, dl); const testable = h >= 6;
  const lines = cand.filter(c => c[0] === s.id && +c[1] === set && c[2] === flux && +c[3] === s.p1 && +c[4] === s.p2);
  let found = false, bad = 0, nfix = 0, hs = -1, desc = '';
  for (const c of lines) { const mem = (c[15] || '').split(' ; ').filter(x => x); for (const e of mem) { const k = e.indexOf('|'); if (e.slice(0, k) === s.T) { hs = +c[5]; const pl = e.slice(k + 1); found = true; nfix = 0; bad = 0; for (let i = 0; i < N; i++) if (pl[i] !== '.') { nfix++; if (pl[i] !== s.clairChiffre[i] && !(fj >= 0 && i === CPOS[fj])) bad++; } } } }
  const rel = found && bad === 0;
  total++; if (testable) testables++; if (testable && rel) trouves++; if (rel) presents++;
  out.push(s.id + '\t' + s.T + '\tp1=' + s.p1 + ' p2=' + s.p2 + '\t' + s.alph + ' ' + s.f1 + s.f2 + '\tflux ' + flux + '\tjeu ' + set + '\th_independant=' + h + (hs >= 0 ? ' h_solveur=' + hs : '') + '\t' + (testable ? 'TESTABLE' : 'non testable (h<6)') + '\t' + (found ? ('trouve, fixees=' + nfix + ', erreurs de lecture=' + bad) : 'ABSENT des candidates >= 3 verifs') + (fj >= 0 ? '\t(lettre connue fausse j=' + fj + ' : ' + s.fausse + ')' : ''));
}
out.push('BILAN : ' + total + ' temoins ; testables (h>=6) ' + testables + ' dont retrouves ' + trouves + ' ; retrouves tous niveaux ' + presents);
fs.writeFileSync(path.join(here, outf), out.join('\n') + '\n'); console.log(out.join('\n'));
