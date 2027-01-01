// compare_p2.js : session principale, vague 27 (19/12). Compare mes comptes de la partie 2 de W27-B (verif_p2.js,
// fichiers <prefixe>_cnt.tsv et _sys.tsv) a ceux du sous-agent (work/W27-B/res2b/k4_<lot>_cnt.tsv et _hits.tsv).
// (1) comptes par (texte, verifications) pour les textes que j'ai faits ; (2) pour K4, liste des systemes a
// v >= seuil de liste : (variante, arrangement, flux A, flux B, p, v) et, quand les deux existent, le clair lu.
// Les comptes de plusieurs prefixes S'ADDITIONNENT (tranches de textes disjointes, ou tranches de decalages d'un meme texte).
// Usage  : node work/W27-V/compare_p2.js <lot> <prefixe> [<prefixe> ...]      Sortie : texte (a rediriger).
'use strict';
const fs = require('fs'), lot = process.argv[2], pres = process.argv.slice(3);
const lit = f => fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t'));
const ag = new Map(lit('work/W27-B/res2b/k4_' + lot + '_cnt.tsv').map(f => [f[0] + '\t' + f[1], +f[2]])), moi = new Map(), textes = new Set(); let sys = [];
for (const p of pres) { for (const f of lit(p + '_cnt.tsv')) { moi.set(f[0] + '\t' + f[1], (moi.get(f[0] + '\t' + f[1]) || 0) + +f[2]); textes.add(f[0]); } sys = sys.concat(lit(p + '_sys.tsv')); }
for (const p of pres) for (const l of fs.readFileSync(p + '_log.txt', 'utf8').split('\n')) { const m = l.match(/^(\S+) : systemes/); if (m) textes.add(m[1]); }
let ident = 0, ecarts = 0, out = 'lot ' + lot + ' : textes compares ' + [...textes].join(' ') + '\n';
const cles = new Set([...moi.keys(), ...[...ag.keys()].filter(k => textes.has(k.split('\t')[0]))]);
for (const k of [...cles].sort()) { const a = ag.get(k) || 0, m = moi.get(k) || 0; if (a === m) ident++; else { ecarts++; out += '  ECART ' + k.replace('\t', ' v=') + ' : agent ' + a + ' ; moi ' + m + '\n'; } }
out += '  comptes (texte, v) : ' + ident + ' identiques, ' + ecarts + ' ecarts\n';
const k4 = [...cles].filter(k => k.startsWith('K4\t')).sort().map(k => 'v' + k.split('\t')[1] + ':' + (moi.get(k) || 0)).join(' '); if (k4) out += '  K4 : ' + k4 + '\n';
const vl = sys.length ? Math.min(...sys.map(f => +f[6])) : null;
if (textes.has('K4') && vl !== null) { const cle = f => f.slice(1, 7).join('|'), A = new Map(lit('work/W27-B/res2b/k4_' + lot + '_hits.tsv').filter(f => f[0] === 'K4' && +f[6] >= vl).map(f => [cle(f), f[10]])), M = new Map(sys.filter(f => f[0] === 'K4').map(f => [cle(f), f[10]]));
  let communs = 0, seulA = 0, seulM = 0, lectId = 0, lectDiff = 0; for (const [k, c] of M) { if (A.has(k)) { communs++; const a = A.get(k); let d = 0; for (let i = 0; i < 97; i++) if (a[i] !== '.' && c[i] !== '.' && a[i] !== c[i]) d++; if (d) lectDiff++; else lectId++; } else { seulM++; out += '  chez moi seulement : ' + k + '\n'; } }
  for (const k of A.keys()) if (!M.has(k)) { seulA++; out += '  chez l agent seulement : ' + k + '\n'; }
  out += '  systemes de K4 a v >= ' + vl + ' : ' + communs + ' communs, ' + seulA + ' chez l agent seulement, ' + seulM + ' chez moi seulement ; lectures sans desaccord ' + lectId + ', avec desaccord ' + lectDiff + '\n'; }
process.stdout.write(out);
