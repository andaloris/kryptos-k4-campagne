// W16-E verif16.js (copie de work/W15-R/verif15.js : lit les permutations de ../W15-R) : verifie que le solveur w15r.exe retrouve les temoins plantes (temoins16_secrets.json, fabriques par chiffreur15.js).
// Role    : (1) retrouve la permutation PLANTEE (T complet, calcule par chiffreur15.js) dans le fichier de permutations de la famille et note sa description ;
//           (2) recalcule INDEPENDAMMENT du solveur (union-find) le nombre de verifications h du systeme plante ; testable = h >= 6 (seuil MORT) ;
//           (3) cherche la ligne du fichier de candidates (<prefixe>_cand.tsv, solveur lance avec l'option "tout") portant le meme flux, les memes periodes et
//               cette transposition, et compare le clair relu (lettres fixees) au vrai clair.
// Usage   : node verif15.js <famille: route|rail|rot> <prefixe_cand> <fichier_permutations> <sortie.txt>
// Entrees : temoins16_secrets.json, <prefixe>_cand.tsv, le fichier de permutations (et w5c.txt pour dire si une permutation absente est deja dans W5-C). Sortie : <sortie.txt>.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname; const [fam, pre, permf, outf] = process.argv.slice(2);
const sec = JSON.parse(fs.readFileSync(path.join(here, 'temoins16_secrets.json'), 'utf8')).filter(s => s.fam === fam);
const CPOS = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73]; const N = 97;
function hOf(T, p1, p2) {
  const par = new Map(); const find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  let nodes = 0, comps = 0, edges = 0;
  for (let j = 0; j < 24; j++) { edges++; const a = 'a' + (CPOS[j] % p1), b = 'b' + (T[CPOS[j]] % p2);
    for (const x of [a, b]) if (!par.has(x)) { par.set(x, x); nodes++; comps++; }
    const ra = find(a), rb = find(b); if (ra !== rb) { par.set(ra, rb); comps--; } }
  return edges - (nodes - comps);
}
const byT = new Map(); for (const l of fs.readFileSync(permf, 'utf8').split(/\r?\n/)) { if (!l) continue; const f = l.split('\t'); byT.set(f[2], f[0]); }
const w5rows = new Set(); for (const l of fs.readFileSync('../W15-R/w5c.txt', 'utf8').split(/\r?\n/)) { if (!l) continue; const v = l.split('\t')[2].split(' ').map(Number); w5rows.add(CPOS.map(p => v[p]).join(',')); }
const cand = fs.readFileSync(path.join(here, pre + '_cand.tsv'), 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'));
const out = []; let total = 0, testables = 0, trouves = 0, presents = 0;
for (const s of sec) {
  const key = s.T.join(' '); const desc = byT.get(key); const h = hOf(s.T, s.p1, s.p2); const testable = h >= 6;
  const nb = (s.f1 === 'B' ? 1 : 0) + (s.f2 === 'B' ? 1 : 0); const flux = (s.alph === 'kry' ? 'kry' : 'std') + (nb % 2 === 0 ? '-D' : '-S');
  let found = false, bad = 0, nfix = 0, hs = -1;
  if (desc) { const lines = cand.filter(c => c[0] === s.id && +c[1] === 0 && c[2] === flux && +c[3] === s.p1 && +c[4] === s.p2);
    for (const c of lines) for (const e of (c[15] || '').split(' ; ').filter(x => x)) { const k = e.indexOf('|'); if (e.slice(0, k) === desc) { hs = +c[5]; const pl = e.slice(k + 1); found = true; nfix = 0; bad = 0; for (let i = 0; i < N; i++) if (pl[i] !== '.') { nfix++; if (pl[i] !== s.clair[i]) bad++; } } } }
  const rel = found && bad === 0; total++; if (testable) testables++; if (testable && rel) trouves++; if (rel) presents++;
  const covered = !desc && w5rows.has(CPOS.map(p => s.T[p]).join(','));
  out.push(s.id + '\t' + s.desc + '\tfichier: ' + (desc || ('ABSENTE du fichier de permutations' + (covered ? ' (ligne deja dans W5-C : ecartee par construction)' : ' : ECHEC DU GENERATEUR'))) + '\tp1=' + s.p1 + ' p2=' + s.p2 + '\t' + s.alph + ' ' + s.f1 + s.f2 + '\tflux ' + flux +
    '\th_independant=' + h + (hs >= 0 ? ' h_solveur=' + hs : '') + '\t' + (testable ? 'TESTABLE' : 'non testable (h<6)') + '\t' + (found ? ('trouve, fixees=' + nfix + ', erreurs de lecture=' + bad) : 'ABSENT des candidates >= 3 verifs'));
}
out.push('BILAN ' + fam + ' : ' + total + ' temoins ; testables (h>=6) ' + testables + ' dont retrouves ' + trouves + ' ; retrouves tous niveaux ' + presents);
fs.writeFileSync(path.join(here, outf), out.join('\n') + '\n'); console.log(out.join('\n'));
