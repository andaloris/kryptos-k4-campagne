// naif_w20a.js -- W20-A : controle NAIF et independant (Node) du tableau sans texte : refait la distribution du nombre de digrammes P2
//   par famille et par phase, et le nombre de permutations distinctes, puis compare a tableau_sans_texte.tsv (produit par w20a.exe tableau).
// Usage : node naif_w20a.js   Entree : tableau_sans_texte.tsv ; sortie : stdout (OK / ECART) et naif_tableau.txt
const L = require('./lib_w20a.js');
const rows = L.fs.readFileSync('tableau_sans_texte.tsv', 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'));
let out = [], bad = 0, tot = 0;
for (const fam of ['W5C', 'RALL', 'MC']) {
  const F = L.family(fam);
  const dist = [{}, {}];
  for (const e of F) for (const ph of [0, 1]) {
    const kq = new Array(97).fill(false); for (const i in L.KNOWN) kq[e.perm[i]] = true;
    let m = 0; for (let s = ph; s + 1 < 97; s += 2) if (kq[s] && kq[s + 1]) m++;
    dist[ph][m] = (dist[ph][m] || 0) + 1;
  }
  for (const r of rows.filter(r => r[0] === 'P2' && r[1] === fam)) {
    tot++; const ph = +r[2], m = +r[5], n = +r[6];
    if ((dist[ph][m] || 0) !== n) { bad++; out.push('ECART ' + fam + ' ph' + ph + ' m' + m + ' : naif ' + dist[ph][m] + ' vs ' + n); }
  }
  const nd = rows.find(r => r[0] === 'P1' && r[1] === fam)[3];
  out.push(fam + ' distinctes naif ' + F.length + ' vs ' + nd);
  if (+nd !== F.length) bad++;
}
out.push('lignes de distribution comparees : ' + tot + ', ecarts : ' + bad);
L.fs.writeFileSync('naif_tableau.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
