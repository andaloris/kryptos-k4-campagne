// W13-K verif_B.js : verifie que w13kb.exe retrouve les temoins du lot B (temoinsB_secrets.json de chiffreur_B.js).
// Role    : recalcule INDEPENDAMMENT effB (graphe biparti, composantes, cycles : somme sur les composantes a cycles de cycles-1),
//           dit si le temoin est testable (effB >= 6), cherche dans <prefixe>_cand.tsv la ligne du bon texte, de la bonne variante,
//           des bonnes periodes, dont la liste des membres contient la transposition plantee avec un clair relu exact.
// Usage   : node verif_B.js <prefixe> [sortie]
'use strict';
const fs = require('fs'), path = require('path'); const here = __dirname; const pre = process.argv[2]; const outf = process.argv[3] || ('verif_' + pre + '.txt'); const N = 97;
const sec = JSON.parse(fs.readFileSync(path.join(here, 'temoinsB_secrets.json'), 'utf8'));
const CPOS = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73];
function Tdesc(d) { let m; if ((m = /^decimation a=(\d+) b=(\d+)$/.exec(d))) return Array.from({ length: N }, (_, i) => (+m[1] * i + +m[2]) % N);
  m = /^colonnes w=(\d+) ordre=(\d+) sens=(\d) (direct|inverse)$/.exec(d); const w = +m[1], ord = m[2].split('').map(Number), dir = +m[3]; const T = new Array(N).fill(-1); let k = 0; const nr = Math.ceil(N / w);
  for (const c of ord) { const rows = []; for (let l = 0; l < nr; l++) rows.push(l); if (dir === 1) rows.reverse(); for (const l of rows) { const p = l * w + c; if (p < N) T[p] = k++; } }
  if (m[4] === 'inverse') { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; } return T; }
function effB(T, p1, p2) { const par = new Map(), ed = new Map(), nd = new Map(); const find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  const E = []; for (let j = 0; j < 24; j++) { const a = 'a' + (CPOS[j] % p1), b = 'b' + (T[CPOS[j]] % p2); for (const x of [a, b]) if (!par.has(x)) par.set(x, x); E.push([a, b]); }
  for (const [a, b] of E) { const ra = find(a), rb = find(b); if (ra !== rb) par.set(ra, rb); }
  for (const x of par.keys()) { const r = find(x); nd.set(r, (nd.get(r) || 0) + 1); } for (const [a] of E) { const r = find(a); ed.set(r, (ed.get(r) || 0) + 1); }
  let eff = 0; for (const [r, n] of nd) { const cyc = ed.get(r) - n + 1; if (cyc > 0) eff += cyc - 1; } return eff; }
const cand = fs.readFileSync(path.join(here, pre + '_cand.tsv'), 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'));
const out = []; let nt = 0, ok = 0, all = 0;
for (const s of sec) {
  const T = Tdesc(s.T); const e = effB(T, s.p1, s.p2); const testable = e >= 6;
  const e1 = (s.f1 === 'B' ? -1 : 1), e2 = (s.f2 === 'B' ? -1 : 1); const vn = (s.ord === 'sk' ? 'std>kry' : 'kry>std') + (e1 < 0 ? ' e1-' : ' e1+') + (e2 < 0 ? ' e2-' : ' e2+');
  const lines = cand.filter(c => c[0] === s.id && c[1] === vn && +c[2] === s.p1 && +c[3] === s.p2);
  let found = false, bad = 0, nfix = 0, hs = -1;
  for (const c of lines) { const mem = (c[12] || '').split(' ; ').filter(x => x); for (const m of mem) { const k = m.indexOf('|'); if (m.slice(0, k) === s.T) { found = true; hs = +c[4]; const pl = m.slice(k + 1); nfix = 0; bad = 0; for (let i = 0; i < N; i++) if (pl[i] !== '.') { nfix++; if (pl[i] !== s.clair[i]) bad++; } } } }
  const rel = found && bad === 0; nt += testable ? 1 : 0; ok += testable && rel ? 1 : 0; all += rel ? 1 : 0;
  out.push(s.id + '\t' + s.T + '\tp1=' + s.p1 + ' p2=' + s.p2 + '\t' + vn + '\teffB_independant=' + e + (hs >= 0 ? ' effB_solveur=' + hs : '') + '\t' + (testable ? 'TESTABLE' : 'non testable (effB<6)') + '\t' + (found ? 'trouve, fixees=' + nfix + ', erreurs de lecture=' + bad : 'ABSENT'));
}
out.push('BILAN : ' + sec.length + ' temoins ; testables ' + nt + ' dont retrouves ' + ok + ' ; retrouves tous niveaux ' + all);
fs.writeFileSync(path.join(here, outf), out.join('\n') + '\n'); console.log(out.join('\n'));
