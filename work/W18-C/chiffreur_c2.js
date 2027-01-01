// W18-C chiffreur_c2.js : TEMOINS PLANTES du lot C2 (masque libre + cle periodique libre + transposition). Programme a part (ne lit ni c2.cs ni le generateur).
// Role    : chiffre un clair anglais de 97 lettres (../W4-G/clairs.txt) avec : masque (permutation aleatoire de 26), cle periodique (Vigenere/Beaufort/Variant), transposition C[T[i]] = y_i.
//           cote 'clair'   : y_i = rang_tableau_a de M[P_i] +/- k  (le masque agit sur la lettre claire, puis la cle) ; lettre chiffree = AL[a][y_i]
//           cote 'chiffre' : z_i = A(P_i) +/- k ; la lettre chiffree est M2[z_i] (masque sur la sortie de la cle : lettre chiffree = lettre quelconque assignee a z)
//           cle indexee par i ('i') ou par T[i] ('T').
// Usage   : node chiffreur_c2.js     Sorties : pour chaque temoin W : tem_c2_<id>_textes.txt (le temoin puis 20 melanges de ses lettres : meme role que textes_nul.txt), tem_c2_<id>_perm.txt (une ligne de permutation), temoins_c2_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const clairs = fs.readFileSync('../W4-G/clairs.txt', 'utf8').split(/\r?\n/).filter(x => x.trim());
const files = { route: '../W15-R/route.txt', rail: '../W15-R/rail.txt', rot: '../W15-R/rot.txt' };
const cache = {};
function permLine(f, idx) { if (!cache[f]) cache[f] = fs.readFileSync(files[f], 'utf8').split(/\r?\n/).filter(x => x); const ln = cache[f][idx].split('\t'); return { name: ln[0], T: ln[2].split(' ').map(Number), raw: cache[f][idx] }; }
let seed = 20261218; function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const m26 = x => ((x % 26) + 26) % 26;
// id, fichier+ligne, tableau, cote, index, forme de cle, p, clair
const SPEC = [
  ['C2a', ['rot', 12345], 0, 'clair', 'i', 'vig', 3, 0],
  ['C2b', ['route', 6000], 1, 'chiffre', 'T', 'beau', 5, 1],
  ['C2c', ['rail', 1500], 0, 'clair', 'i', 'var', 8, 2],
  ['C2d', ['rot', 30000], 1, 'chiffre', 'i', 'var', 10, 3],
  ['C2e', ['route', 2500], 0, 'chiffre', 'T', 'vig', 2, 4],
  ['C2f', ['rot', 5000], 1, 'clair', 'T', 'beau', 6, 0],
  ['C2g', ['rail', 4000], 0, 'chiffre', 'i', 'beau', 9, 1],
];
const sec = [];
for (const [id, pf, a, cote, ix, kf, p, ci] of SPEC) {
  const { name, T, raw } = permLine(pf[0], pf[1]); const P = clairs[ci]; const k = Array.from({ length: p }, () => rnd(26));
  const M = shuffle([...Array(26).keys()]); // M[x] : image de x
  const C = new Array(97);
  for (let i = 0; i < 97; i++) {
    const r = (ix === 'i' ? i : T[i]) % p; const kk = k[r]; let y;
    if (cote === 'clair') { const x = M[P.charCodeAt(i) - 65]; y = kf === 'vig' ? m26(x + kk) : kf === 'beau' ? m26(kk - x) : m26(x - kk); C[T[i]] = AL[a][y]; }
    else { const x = AL[a].indexOf(P[i]); const z = kf === 'vig' ? m26(x + kk) : kf === 'beau' ? m26(kk - x) : m26(x - kk); C[T[i]] = String.fromCharCode(65 + M[z]); }
  }
  const ct = C.join(''); const lignes = [id + '\t' + ct]; for (let q = 1; q <= 20; q++) lignes.push('S' + String(q).padStart(2, '0') + '\t' + shuffle(ct.split('')).join(''));
  fs.writeFileSync('tem_c2_' + id + '_textes.txt', lignes.join('\n') + '\n'); fs.writeFileSync('tem_c2_' + id + '_perm.txt', raw + '\n');
  sec.push({ id, perm: name, a, cote, ix, kf, p, plaintext: P, mask: M, key: k });
}
fs.writeFileSync('temoins_c2_secrets.json', JSON.stringify(sec)); console.log('temoins C2 : ' + sec.length);
