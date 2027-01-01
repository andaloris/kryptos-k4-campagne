// W6-G resume.js : compare K4 aux melanges pour chaque test.
// Lit  : res_A.tsv, res_B.tsv, res_C.tsv (nom, variante, metrique, valeur ; "K4" et "melangeNN")
// Ecrit: resume.txt. Lancer : node resume.js
'use strict';
const fs = require('fs'), path = require('path');
const out = [];
function load(f) { const M = {}; if (!fs.existsSync(path.join(__dirname, f))) return M;
  for (const l of fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/)) { const t = l.split('\t'); if (t.length < 4) continue;
    ((M[t[0]] = M[t[0]] || {})[t[1]] = M[t[0]][t[1]] || {})[t[2]] = t[3]; } return M; }
const num = x => x === undefined ? 0 : Number(x);
function cmp(title, M, variant, metrics) { // metrics : {nom: fonction(rowMetrics)->valeur ; plus grand = plus remarquable}
  const sh = Object.keys(M).filter(n => n.startsWith('melange') && M[n][variant]); const k4 = M.K4 && M.K4[variant];
  if (!k4) return;
  out.push(`${title} [${variant}] melanges avec ce variant : ${sh.length}`);
  for (const [mn, fn] of Object.entries(metrics)) {
    const v = fn(k4), arr = sh.map(n => fn(M[n][variant])); const mean = arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
    const ge = arr.filter(x => x >= v).length;
    out.push(`  ${mn.padEnd(22)} K4=${v}  melanges: moyenne ${mean.toFixed(2)} min ${Math.min(...arr)} max ${Math.max(...arr)}  rang K4 (>=): ${ge + 1}/${arr.length + 1}`);
  }
}
const ge = (pre, k) => r => { let s = 0; for (const key of Object.keys(r)) { const m = key.match(new RegExp('^' + pre + '_?c(\\d+)$')); if (m && Number(m[1]) >= k) s += Number(r[key]); } return s; };
const mxc = pre => r => { let s = -1; for (const key of Object.keys(r)) { const m = key.match(new RegExp('^' + pre + '_?c(\\d+)$')); if (m && Number(r[key]) > 0) s = Math.max(s, Number(m[1])); } return s; };
// A
{ const M = load('res_A.tsv'); out.push('=== Test A ===');
  cmp('A', M, 'base', { 'n_coherents': r => num(r.n_coherents), 'n_deficit1': r => num(r.n_deficit1), 'moins deficit_min': r => -num(r.deficit_min) }); }
// B
{ const M = load('res_B.tsv'); out.push('=== Test B ===');
  if (M.K4 && M.K4.base && !M.K4.base0) { M.K4.base0 = {}; for (const [k, v] of Object.entries(M.K4.base)) if (k.startsWith('def0')) M.K4.base0[k] = v; } // feuilles a deficit 0 de K4 = base0
  for (const n of Object.keys(M)) if (n.startsWith('melange') && M[n].base) { /* 'base' (tolerance 1) des melanges : garde tel quel */ }
  for (const v of ['base', 'base0', 'p1', 'm1']) cmp('B', M, v, { 'def0 c>=4': ge('def0', 4), 'def0 c>=6': ge('def0', 6), 'def0 c>=8': ge('def0', 8), 'def0 c max': mxc('def0'), 'def1 c>=6': ge('def1', 6), 'def1 c>=8': ge('def1', 8), 'def1 c max': mxc('def1') }); }
// C
{ const M = load('res_C.tsv'); out.push('=== Test C ===');
  for (const v of ['base', 'p1', 'm1']) cmp('C', M, v, { 'justes>=5': ge('n', 5), 'justes>=6': ge('n', 6), 'justes>=7': ge('n', 7), 'justes>=8': ge('n', 8), 'justes max': r => num(r.max), 'justes>=23': ge('n', 23) }); }
fs.writeFileSync(path.join(__dirname, 'resume.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
