// lecture_p2_w20a.js -- W20-A : lecture P2 (clair -> transposition -> Playfair) des cellules coherentes de K4 a m >= 9, avec le carre PARTIEL renvoye (un seul des carres compatibles).
// Usage : node lecture_p2_w20a.js liste.txt textes.txt famille mmin   Sortie : stdout. Q = Playfair^-1(C) sur les digrammes dechiffrables ; P[i] = Q[T[i]].
const L = require('./lib_w20a.js');
const { fs, KNOWN } = L;
const [, , lf, tf, fam, mmin] = process.argv;
const texts = {}; fs.readFileSync(tf, 'utf8').split(/\r?\n/).filter(x => x.trim()).forEach(l => { const [id, t] = l.split('\t'); texts[id] = t.trim(); });
const F = L.family(fam), by = {}; F.forEach(e => by[e.name] = e);
const q = {}; let N = 0; fs.readFileSync(L.W + 'W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/).filter(x => x).forEach(l => { const [g, c] = l.split(/\s+/); q[g] = +c; N += +c; });
const floor = Math.log10(0.01 / N);
function pfDec(sq, c, d) {
  const n = sq.n, ic = sq.idx[c], id = sq.idx[d]; if (ic === undefined || id === undefined) return null;
  const rc = Math.floor(ic / n), cc = ic % n, rd = Math.floor(id / n), cd = id % n;
  const g = (r, cl) => sq.cells[((r + n) % n) * n + ((cl + n) % n)];
  let o; if (rc === rd) o = [g(rc, cc - 1), g(rd, cd - 1)]; else if (cc === cd) o = [g(rc - 1, cc), g(rd - 1, cd)]; else o = [g(rc, cd), g(rd, cc)];
  return (o[0] === '.' || o[1] === '.') ? null : o;
}
for (const ln of fs.readFileSync(lf, 'utf8').split(/\r?\n/).filter(x => x)) {
  const f = ln.split('\t'); if (f[4] !== 'K4' || +f[3] < +mmin) continue;
  const e = by[f[1]], ph = +f[2], sq = L.parseSq(f[5]), C = texts.K4;
  const Q = new Array(97).fill('?');
  for (const s of L.digrams(ph)) { const o = pfDec(sq, C[s], C[s + 1]); if (o) { Q[s] = o[0]; Q[s + 1] = o[1]; } }
  const P = e.perm.map((t, i) => Q[t]);
  let bad = 0, nk = 0; for (const i in KNOWN) if (P[i] !== '?') { nk++; if (P[i] !== KNOWN[i]) bad++; }
  let win = 0; for (let i = 0; i + 4 <= 97; i++) if (!P.slice(i, i + 4).includes('?')) win++;
  let sc = ''; if (win >= 30) { let t = 0, n = 0; for (const sg of P.join('').split('?').filter(x => x.length >= 4)) for (let i = 0; i + 4 <= sg.length; i++) { const g = sg.substr(i, 4); t += q[g] ? Math.log10(q[g] / N) : floor; n++; } sc = ' score=' + (t / n).toFixed(2); }
  console.log(f[1] + ' ph' + ph + ' m=' + f[3] + ' lettres placees ' + sq.cells.filter(c => c !== '.').length + '/26\n  P : ' + P.join('') + '\n  connues lues ' + nk + '/24 fausses ' + bad + ' ; fenetres lisibles ' + win + sc);
}
