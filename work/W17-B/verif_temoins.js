// W17-B verif_temoins.js : VERIFICATEUR des temoins plantes (code a part : recalcule lui-meme le nombre de verifications v attendu).
// But : pour chaque temoin de temoins.json d'un lot, cherche dans <prefixe>_hits.tsv (sortie du solveur sur temoins_<lot>.txt) le systeme plante
//   (alphabet, forme, p, flux compares par contenu de fenetre/signe/decalage) ; "retrouve" = systeme coherent present ET clair relu exact sur les lettres fixees
//   (lettres '?' = non fixees) ; un temoin a v < 6 attendu est declare NON TESTABLE (absent des hits par construction).
// Usage : node work/W17-B/verif_temoins.js <lot> <prefixe du solveur>     Sortie : <prefixe>_verif.txt et ecran.
'use strict';
const fs = require('fs'), path = require('path');
const [LOT, PRE] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8')).filter(t => t.lot === LOT);
const F = fs.readFileSync(path.join(__dirname, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const J = fs.readFileSync(path.join(__dirname, 'jeux.tsv'), 'utf8').split(/\r?\n/).filter(Boolean)[0].split('\t')[2].split(',').map(x => x.split(':')).map(([p, l]) => [+p, l]);
const known = new Map(J);
const hits = fs.existsSync(PRE + '_hits.tsv') ? fs.readFileSync(PRE + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')) : [];
// v attendu, recalcule ici : equations utilisables - rangs touches
function vAttendu(t) {
  const ok = (s, pos) => !s ? true : s.kind === 'AC' ? pos >= s.L : s.kind === 'AP' ? (pos - s.L >= 0 && known.has(pos - s.L)) : true;
  const ranks = new Set(); let n = 0;
  for (const [pos] of J) if (ok(t.s1, pos) && ok(t.s2, pos)) { n++; ranks.add(pos % t.p); }
  return n - ranks.size;
}
const sig = (kind, param, sg, win) => kind === 'RK' ? 'RK' + (sg > 0 ? '+' : '-') + win : kind + (sg > 0 ? '+' : '-') + param;
const parse = (s, wi) => { if (s === '-') return null; const m = /^(AC|AP|RK)([+-])(\d+)$/.exec(s); return m[1] === 'RK' ? 'RK' + m[2] + F[+m[3]] : m[1] + m[2] + m[3]; };
const out = []; let nT = 0, nF = 0, nNT = 0;
for (const t of T) {
  const v = vAttendu(t);
  const want = [t.s1 ? sig(t.s1.kind, t.s1.L, t.s1.sg, t.fenetre1) : null, t.s2 ? sig(t.s2.kind, t.s2.L, t.s2.sg, t.fenetre2) : null].filter(Boolean).sort().join('|');
  const res = hits.filter(h => h[0] === t.id && h[3] === (t.a ? 'KA' : 'std') && h[4] === (t.f ? 'c+p' : 'c-p') && +h[7] === t.p &&
    [parse(h[5]), parse(h[6])].filter(Boolean).sort().join('|') === want);
  if (v < 6) { nNT++; out.push(t.id + '\tNON TESTABLE (v attendu ' + v + ')\t' + (res.length ? 'trouve quand meme, v=' + res[0][8] : 'absent des hits (normal)')); continue; }
  nT++;
  if (!res.length) { out.push(t.id + '\tMANQUE (v attendu ' + v + ')'); continue; }
  const h = res[0], pl = h[16]; let bad = 0, fixed = 0;
  for (let i = 0; i < 97; i++) if (pl[i] !== '?') { fixed++; if (pl[i] !== t.clair[i]) bad++; }
  const rel = bad === 0 && fixed > 0;
  if (rel && +h[8] === v) nF++;
  out.push(t.id + '\t' + (rel ? 'RETROUVE' : 'LECTURE FAUSSE') + '\tv attendu ' + v + ' v solveur ' + h[8] + ' lettres fixees ' + fixed + ' erreurs ' + bad + ' (24 connues justes : ' + h[11] + '/' + h[10] + ')' + (+h[8] !== v ? ' ECART DE v' : ''));
}
out.push('BILAN ' + LOT + ' : testables ' + nT + ', retrouves ' + nF + ', non testables ' + nNT);
fs.writeFileSync(PRE + '_verif.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
