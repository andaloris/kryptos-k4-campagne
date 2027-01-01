// verifie_carre.js -- W20-B : verification INDEPENDANTE (Node) des carres rendus par w20b.exe pour les cellules coherentes.
// Role   : pour chaque ligne coherente d'un fichier .hits.tsv, recalcule les egalites de coordonnees a partir de la definition de F (plan.md) et controle
//          que le carre rendu (lettre=coordonnees) les satisfait, que les lettres requises sont placees, dans des cellules distinctes et dans R^D cellules.
// Usage  : node verifie_carre.js <kind: Q1|Q2|Q3 (A ou B deduit du nom)> <prefixe .hits.tsv> <fichier textes id TAB texte> [N max de lignes]
//          (Q3A = apres F, Q3B = avant F ; Q1/Q2 : nom de permutation cherche dans work/W15-R/*.txt, mots cles mc:MOT_sens=S_direct|inverse)
// Sortie : une ligne par cellule verifiee : OK ou ECHEC (raison) ; resume en fin.
const fs = require('fs'), path = require('path');
const [kind0, pref, tfile, nmax] = process.argv.slice(2); const kind = kind0;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const KN = new Array(97).fill(null); 'EASTNORTHEAST'.split('').forEach((c, i) => KN[21 + i] = c); 'BERLINCLOCK'.split('').forEach((c, i) => KN[63 + i] = c);
const texts = {}; for (const l of fs.readFileSync(tfile, 'utf8').split('\n')) if (l) { const f = l.split('\t'); texts[f[0]] = f[1]; }
const perms = {};
function loadPerms() { for (const fn of ['route', 'rail', 'rot', 'w5c']) for (const l of fs.readFileSync(path.join(__dirname, '..', 'W15-R', fn + '.txt'), 'utf8').split('\n')) { if (!l) continue; const f = l.split('\t'); perms[f[0].split('#')[0]] = f[2].split(' ').map(Number); } }
function mcPerm(word, sens, inverse) { const w = word.length, len = []; for (let c = 0; c < w; c++) len.push(Math.floor(97 / w) + (c < 97 % w ? 1 : 0)); const ord = [...Array(w).keys()].sort((a, b) => word[a] < word[b] ? -1 : word[a] > word[b] ? 1 : a - b); const start = new Array(w); let s = 0; ord.forEach(c => { start[c] = s; s += len[c]; }); const T = []; for (let i = 0; i < 97; i++) { const c = i % w, row = Math.floor(i / w); T.push(start[c] + (sens === 0 ? row : len[c] - 1 - row)); } if (!inverse) return T; const inv = new Array(97); T.forEach((t, i) => inv[t] = i); return inv; }
if (kind0 === 'Q1' || kind0 === 'Q2') loadPerms();
function blocks(p, off) { const b = []; let s = 0; if (off > 0) { b.push([0, Math.min(off, 97)]); s = off; } while (s < 97) { b.push([s, Math.min(p, 97 - s)]); s += p; } return b; }
const mod = x => ((x % 26) + 26) % 26;
const rows = fs.readFileSync(pref + '.hits.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t')).filter(r => r[4] === 'coherent');
let ok = 0, bad = 0; const lim = nmax ? +nmax : rows.length;
for (const r of rows.slice(0, lim)) {
  const [tid, nom, st, fam, , carre] = r; const kind = kind0 === 'Q3' ? (nom.endsWith('apresF') ? 'Q3A' : 'Q3B') : kind0; const C = texts[tid].split(''); const [p, off, dir] = st.split('|'); const bl = blocks(+p, +off);
  const D = fam === 'trif' ? 3 : 2;
  let Xk = new Array(97).fill(null), Y = new Array(97), q2 = null; // Xk : lettres connues du texte X ; Y : lettres de Y
  if (kind === 'Q1' || kind === 'Q2') {
    let T; if (nom.startsWith('mc:')) { const m = nom.match(/^mc:([A-Z]+)_sens=(\d)_(direct|inverse)$/); T = mcPerm(m[1], +m[2], m[3] === 'inverse'); } else T = perms[nom.split('#')[0]];
    if (!T) { console.log(r.join(' '), 'ECHEC permutation introuvable'); bad++; continue; }
    if (kind === 'Q1') { for (let i = 0; i < 97; i++) Xk[i] = KN[i]; for (let j = 0; j < 97; j++) Y[j] = C[T[j]]; }
    else { for (let i = 0; i < 97; i++) if (KN[i]) Xk[T[i]] = KN[i]; for (let j = 0; j < 97; j++) Y[j] = C[j]; }
  } else {
    const [word, tab, f, stg] = nom.split('|'); const TAB = tab === 'STD' ? STD : KA; const form = +f.slice(1); const k = i => TAB.indexOf(word[i % word.length]);
    if (kind === 'Q3A') { for (let i = 0; i < 97; i++) Xk[i] = KN[i]; for (let j = 0; j < 97; j++) { const rk = TAB.indexOf(C[j]); Y[j] = TAB[form === 0 ? mod(rk - k(j)) : mod(k(j) - rk)]; } }
    else { for (let i = 0; i < 97; i++) Xk[i] = KN[i] ? TAB[form === 0 ? mod(TAB.indexOf(KN[i]) - k(i)) : mod(k(i) - TAB.indexOf(KN[i]))] : null; for (let j = 0; j < 97; j++) Y[j] = C[j]; }
  }
  // carre
  const toks = carre.split(' '); let R; if (toks[0].startsWith('R=')) R = +toks.shift().slice(2); else R = 3;
  const pos = {}; for (const t of toks) { const [l, co] = t.split('='); pos[l] = co.split('').map(Number); }
  let err = null; const cells = new Set(); for (const l of Object.keys(pos)) { const c = pos[l].join(','); if (cells.has(c)) err = 'deux lettres dans la cellule ' + c; cells.add(c); if (pos[l].some(v => v >= R) || pos[l].length !== D) err = 'coordonnee hors carre ' + l; }
  const need = new Set(Y.concat(Xk.filter(x => x))); for (const l of need) if (!pos[l]) err = 'lettre requise non placee ' + l;
  let neq = 0;
  for (const [s, Lb] of bl) for (let k = 0; k < D * Lb && !err; k++) {
    const i = k % Lb, a = Math.floor(k / Lb), j = Math.floor(k / D), b = k % D; let xl, ax, yl, ay;
    if (dir === 'enc') { xl = Xk[s + i]; ax = a; yl = Y[s + j]; ay = b; } else { xl = Xk[s + j]; ax = b; yl = Y[s + i]; ay = a; }
    if (!xl) continue; neq++;
    if (pos[xl][ax] !== pos[yl][ay]) err = 'egalite violee k=' + k + ' bloc ' + s;
  }
  if (!err && neq !== 24 * D) err = 'nombre d egalites ' + neq;
  if (err) { bad++; console.log('ECHEC', r.slice(0, 5).join(' | '), err); } else { ok++; console.log('OK    ', r.slice(0, 5).join(' | '), 'egalites=' + neq + ' lettres placees=' + Object.keys(pos).length + ' R=' + R); }
}
console.log('resume : verifies ' + (ok + bad) + ' OK=' + ok + ' ECHEC=' + bad);
