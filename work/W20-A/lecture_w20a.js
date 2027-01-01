// lecture_w20a.js -- W20-A : lecture, avec le carre PARTIEL renvoye par le solveur, des digrammes dechiffrables du reste du texte (P3A seulement : D = f(C,k) connu partout).
// Role    : pour une cellule coherente de K4, dechiffre (Playfair inverse) chaque digramme dont les deux lettres sont PLACEES dans le carre et dont la sortie tombe sur une case
//           portant une lettre placee ; compte les fenetres de 4 lettres consecutives lisibles ; score quadgrammes (work/W2-P4/quadgrams.txt) si >= 30 fenetres.
//           ATTENTION : le carre est un seul des carres compatibles (le solveur renvoie le premier) ; ce n'est pas une lecture determinee, seulement le meilleur cas pour le test.
// Usage   : node lecture_w20a.js liste.txt textes.txt     Sortie : stdout
const L = require('./lib_w20a.js');
const { fs, TAB, KNOWN } = L;
const rk = (tab, ch) => TAB[tab].indexOf(ch), lt = (tab, r) => TAB[tab][((r % 26) + 26) % 26];
const q = {}; let N = 0;
fs.readFileSync(L.W + 'W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/).filter(x => x).forEach(l => { const [g, c] = l.split(/\s+/); q[g] = +c; N += +c; });
const floor = Math.log10(0.01 / N);
const score = s => { let t = 0, n = 0; for (let i = 0; i + 4 <= s.length; i++) { const g = s.substr(i, 4); t += q[g] ? Math.log10(q[g] / N) : floor; n++; } return n ? t / n : null; };
const texts = {}; fs.readFileSync(process.argv[3], 'utf8').split(/\r?\n/).filter(x => x.trim()).forEach(l => { const [id, t] = l.split('\t'); texts[id] = t.trim(); });
function pfDec(sq, c, d) {
  const n = sq.n, ic = sq.idx[c], id = sq.idx[d]; if (ic === undefined || id === undefined) return null;
  const rc = Math.floor(ic / n), cc = ic % n, rd = Math.floor(id / n), cd = id % n;
  const g = (r, cl) => sq.cells[((r + n) % n) * n + ((cl + n) % n)];
  let o;
  if (rc === rd) o = [g(rc, cc - 1), g(rd, cd - 1)]; else if (cc === cd) o = [g(rc - 1, cc), g(rd - 1, cd)]; else o = [g(rc, cd), g(rd, cc)];
  return (o[0] === '.' || o[1] === '.') ? null : o;
}
console.log('echelle : score = moyenne de log10(freq) des fenetres de 4 lettres ; plancher ' + floor.toFixed(2) + ' ; anglais ~ -4,2 ; hasard ~ -8,3');
for (const ln of fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter(x => x)) {
  const f = ln.split('\t'); if (f[2] !== 'K4') continue;
  const sid = f[1], word = f[3], sq = L.parseSq(f[4]);
  const kv = {}; sid.split('|').slice(1).forEach(x => { const [a, b] = x.split('='); kv[a] = b; });
  if (!sid.startsWith('P3A')) { console.log(sid + ' ' + word + ' : lecture non prevue pour P3B'); continue; }
  const C = texts.K4, p = word.length, tab = kv.T, ph = +kv.ph, k = word.split('').map(c => rk(tab, c));
  const D = [...C].map((c, i) => kv.form === 'C-k' ? lt(tab, rk(tab, c) - k[i % p]) : lt(tab, k[i % p] - rk(tab, c)));
  const P = new Array(97).fill('?');
  for (const s of L.digrams(ph)) { const o = pfDec(sq, D[s], D[s + 1]); if (o) { P[s] = o[0]; P[s + 1] = o[1]; } }
  const placed = sq.cells.filter(c => c !== '.').length;
  let bad = 0, nk = 0; for (const i in KNOWN) { if (P[i] !== '?') { nk++; if (P[i] !== KNOWN[i]) bad++; } }
  let win = 0; for (let i = 0; i + 4 <= 97; i++) if (!P.slice(i, i + 4).includes('?')) win++;
  const txt = P.join('');
  let sc = ''; if (win >= 30) { const segs = txt.split('?').filter(x => x.length >= 4); let t = 0, n = 0; for (const sg of segs) for (let i = 0; i + 4 <= sg.length; i++) { const g = sg.substr(i, 4); t += q[g] ? Math.log10(q[g] / N) : floor; n++; } sc = ' score=' + (t / n).toFixed(2); }
  console.log(sid + ' ' + word + ' carre ' + f[4] + ' (lettres placees ' + placed + '/26)\n  lecture partielle : ' + txt + '\n  lettres connues lues ' + nk + '/24, fausses ' + bad + ' ; fenetres de 4 lisibles ' + win + sc);
}
