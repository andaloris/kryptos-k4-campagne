// W18-B verif_temoins18.js : VERIFICATEUR des temoins plantes (code a part : recalcule lui-meme le nombre de verifications v attendu).
// But : pour chaque temoin de temoins18.json d'un lot, cherche dans <prefixe>_hits.tsv (sortie du solveur sur temoins18_<lot>.txt) le systeme plante
//   (alphabet, forme, p, flux compares par CONTENU : chiffres Gromark, fenetre, lag, signe) ; "retrouve" = systeme coherent present ET clair relu exact sur les lettres fixees
//   ('?' = non fixee) ; un temoin a v < 6 attendu est declare NON TESTABLE (absent des hits par construction).
// Usage : node work/W18-B/verif_temoins18.js <lot> <prefixe du solveur>     Sortie : <prefixe>_verif.txt et ecran.
'use strict';
const fs = require('fs'), path = require('path');
const [LOT, PRE] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins18.json'), 'utf8')).filter(t => t.lot === LOT);
const F = fs.readFileSync(path.join(__dirname, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const G = fs.readFileSync(path.join(__dirname, 'gr_flux.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')[1]);
const J = fs.readFileSync(path.join(__dirname, 'jeux.tsv'), 'utf8').split(/\r?\n/).filter(Boolean)[0].split('\t')[2].split(',').map(x => x.split(':')).map(([p, l]) => [+p, l]);
const known = new Map(J);
const hits = fs.existsSync(PRE + '_hits.tsv') ? fs.readFileSync(PRE + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')) : [];
function vAttendu(t) {
  const ok = (s, pos) => !s ? true : s.kind === 'AC' ? pos >= s.L : s.kind === 'AP' ? (pos - s.L >= 0 && known.has(pos - s.L)) : true;
  const ranks = new Set(); let n = 0;
  for (const [pos] of J) if (ok(t.s1, pos) && ok(t.s2, pos)) { n++; ranks.add(pos % t.p); }
  return n - ranks.size;
}
const sg = x => x > 0 ? '+' : '-';
const sigT = (s, R, g) => !s ? null : s.kind === 'RK' ? 'RK' + sg(s.sg) + R : s.kind === 'GR' ? 'GR' + sg(s.sg) + g : s.kind + sg(s.sg) + s.L;
const parse = s => { if (s === '-') return null; const m = /^(AC|AP|RK|GR)([+-])(\d+)$/.exec(s); return m[1] === 'RK' ? 'RK' + m[2] + F[+m[3]] : m[1] === 'GR' ? 'GR' + m[2] + G[+m[3]] : s; };
const out = []; let nT = 0, nF = 0, nNT = 0;
for (const t of T) {
  const v = vAttendu(t);
  const want = [sigT(t.s1, t.fenetre1, t.gr1), sigT(t.s2, t.fenetre2, t.gr2)].filter(Boolean).sort().join('|');
  const res = hits.filter(h => h[0] === t.id && h[3] === (t.a ? 'KA' : 'std') && h[4] === (t.f ? 'c+p' : 'c-p') && +h[7] === t.p && [parse(h[5]), parse(h[6])].filter(Boolean).sort().join('|') === want);
  if (v < 6) { nNT++; out.push(t.id + '\tNON TESTABLE (v attendu ' + v + ')\t' + (res.length ? 'trouve quand meme, v=' + res[0][8] : 'absent des hits (normal)')); continue; }
  nT++;
  if (!res.length) { out.push(t.id + '\tMANQUE (v attendu ' + v + ')'); continue; }
  const h = res[0], pl = h[16]; let bad = 0, fixed = 0;
  for (let i = 0; i < 97; i++) if (pl[i] !== '?') { fixed++; if (pl[i] !== t.clair[i]) bad++; }
  const rel = bad === 0 && fixed > 0;
  if (rel && +h[8] === v) nF++;
  out.push(t.id + '\t' + (rel ? 'RETROUVE' : 'LECTURE FAUSSE') + '\tv attendu ' + v + ' v solveur ' + h[8] + ' p ' + t.p + ' lettres fixees ' + fixed + ' erreurs ' + bad + ' (24 connues justes : ' + h[11] + '/' + h[10] + ')' + (+h[8] !== v ? ' ECART DE v' : ''));
}
out.push('BILAN ' + LOT + ' : testables ' + nT + ', retrouves ' + nF + ', non testables ' + nNT);
fs.writeFileSync(PRE + '_verif.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
