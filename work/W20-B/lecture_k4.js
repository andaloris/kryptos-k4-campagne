// lecture_k4.js -- W20-B : lecture du clair implique par le carre rendu pour chaque cellule coherente d'un texte (K4 par defaut) ; score quadgrammes.
// Usage  : node lecture_k4.js <prefixe hits Q3> <textes id TAB texte> <sortie.txt> [id du texte, defaut K4]
// Regle  : '?' = cellule vide du carre trouve (ce carre n'est PAS unique : seules les lettres connues et les egalites sont forcees) ;
//          fenetres de 4 lettres fixees dont une au moins n'est pas une lettre connue ; score = moyenne du log10 de proba (quadgrammes work/W2-P4), plancher log10(0,01/total) ; score seulement si >= 30 fenetres.
const fs = require('fs'), path = require('path');
const [pref, tfile, outf, idArg] = process.argv.slice(2); const want = idArg || 'K4';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const KN = new Array(97).fill(null); 'EASTNORTHEAST'.split('').forEach((c, i) => KN[21 + i] = c); 'BERLINCLOCK'.split('').forEach((c, i) => KN[63 + i] = c);
const texts = {}; for (const l of fs.readFileSync(tfile, 'utf8').split('\n')) if (l) { const f = l.split('\t'); texts[f[0]] = f[1]; }
const Q = new Map(); let tot = 0; for (const l of fs.readFileSync(path.join(__dirname, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split('\n')) { if (!l) continue; const [q, c] = l.split(' '); Q.set(q, +c); tot += +c; }
const floor = Math.log10(0.01 / tot), lp = q => Q.has(q) ? Math.log10(Q.get(q) / tot) : floor;
const mod = x => ((x % 26) + 26) % 26;
function blocks(p, off) { const b = []; let s = 0; if (off > 0) { b.push([0, Math.min(off, 97)]); s = off; } while (s < 97) { b.push([s, Math.min(p, 97 - s)]); s += p; } return b; }
const rows = fs.readFileSync(pref + '.hits.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t')).filter(r => r[4] === 'coherent' && r[0] === want);
let out = '';
for (const r of rows) {
  const [tid, nom, st, fam, , carre] = r; const [word, tab, f, stg] = nom.split('|'); const TAB = tab === 'STD' ? STD : KA; const form = +f.slice(1); const k = i => TAB.indexOf(word[i % word.length]);
  const [p, off, dir] = st.split('|'); const bl = blocks(+p, +off); const C = texts[tid].split(''); const D = fam === 'trif' ? 3 : 2;
  const toks = carre.split(' '); if (toks[0].startsWith('R=')) toks.shift(); const pos = {}, at = {}; for (const t of toks) { const [l, co] = t.split('='); pos[l] = co.split('').map(Number); at[co] = l; }
  let Y; if (stg === 'apresF') Y = C.map((c, j) => TAB[form === 0 ? mod(TAB.indexOf(c) - k(j)) : mod(k(j) - TAB.indexOf(c))]); else Y = C.slice();
  const X = new Array(97).fill('?');
  for (const [s, Lb] of bl) {
    const digs = new Array(D * Lb);
    if (dir === 'dec') { // X = F(Y) : digs[a*Lb+i] = coord a de Y[s+i] ; X[s+j] = cellule(digs[D*j ..])
      for (let i = 0; i < Lb; i++) for (let a = 0; a < D; a++) digs[a * Lb + i] = pos[Y[s + i]][a];
      for (let j = 0; j < Lb; j++) { const co = []; for (let b = 0; b < D; b++) co.push(digs[D * j + b]); X[s + j] = at[co.join('')] || '?'; }
    } else { // Y = F(X) : digs[D*j+b] = coord b de Y[s+j] ; X[s+i] = cellule(digs[i], digs[Lb+i], ...)
      for (let j = 0; j < Lb; j++) for (let b = 0; b < D; b++) digs[D * j + b] = pos[Y[s + j]][b];
      for (let i = 0; i < Lb; i++) { const co = []; for (let a = 0; a < D; a++) co.push(digs[a * Lb + i]); X[s + i] = at[co.join('')] || '?'; }
    }
  }
  let P = X; if (stg === 'avantF') P = X.map((c, i) => c === '?' ? '?' : TAB[form === 0 ? mod(TAB.indexOf(c) + k(i)) : mod(k(i) - TAB.indexOf(c))]);
  let okKnown = 0; for (let i = 0; i < 97; i++) if (KN[i] && P[i] === KN[i]) okKnown++;
  let nq = 0, sum = 0; for (let i = 0; i + 4 <= 97; i++) { const w = P.slice(i, i + 4); if (w.includes('?')) continue; let nonknown = false; for (let q = 0; q < 4; q++) if (!KN[i + q]) nonknown = true; if (!nonknown) continue; nq++; sum += lp(w.join('')); }
  out += [nom, st, fam, 'connues_justes=' + okKnown + '/24', 'cases_vides=' + P.filter(x => x === '?').length, 'fenetres=' + nq, 'score=' + (nq >= 30 ? (sum / nq).toFixed(2) : 'non_calcule'), P.join('')].join('\t') + '\n';
}
fs.writeFileSync(outf, out); console.log(rows.length + ' lectures ecrites dans ' + outf);
