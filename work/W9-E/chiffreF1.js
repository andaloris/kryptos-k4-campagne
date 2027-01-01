// W9-E partie C : chiffreur SÉPARÉ des témoins F1 (écrit indépendamment de f1.cs).
// Témoin 1 (juste) : décimation n=98, a=29, b=5, L=11, mot KRYPTOSXYZQ... (11 lettres), tableau KRYPTOS, Vigenère.
// Témoin 2 (une lettre connue fausse) : double rotation K3 en 8 puis 12 (rang de la lettre dans la sortie), L=7,
//   tableau std, Beaufort ; puis la lettre chiffrée en position 30 est remplacée (la base doit échouer, le jeu
//   « sans couple 9 (E@30) » doit réussir).
// Témoin 3 (juste) : décimation n=97, a=40, b=71, L=23, std Variante.
// Clair : ligne 1 de work/W4-G/clairs.txt.  Lancer : node chiffreF1.js -> temoinsF1.txt (une ligne par témoin)
const fs = require('fs'), path = require('path');
const KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ', STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const P = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/)[0].trim();
if (P.length !== 97 || P.slice(21, 34) !== 'EASTNORTHEAST' || P.slice(63, 74) !== 'BERLINCLOCK') throw new Error('clair');
function enc(alpha, form, keyAt) {
  let s = '';
  for (let i = 0; i < 97; i++) { const a = alpha.indexOf(P[i]), k = alpha.indexOf(keyAt(i));
    const r = form === 'vig' ? a + k : form === 'beau' ? k - a : a - k; s += alpha[((r % 26) + 26) % 26]; }
  return s;
}
// rotation d'un quart de tour d'une grille de largeur w remplie en lignes (dernière ligne incomplète)
function rotate(seq, w) { const rows = []; for (let i = 0; i < seq.length; i += w) rows.push(seq.slice(i, i + w));
  const out = []; for (let col = 0; col < w; col++) for (let r = rows.length - 1; r >= 0; r--) if (col < rows[r].length) out.push(rows[r][col]); return out; }
const w1 = 'KRYPTOSXYZQ';
const t1 = enc(KRY, 'vig', i => w1[((29 * (i + 0) + 5) % 98) % 11]);
const order = rotate(rotate([...Array(97).keys()], 8), 12); const rank = []; order.forEach((src, t) => rank[src] = t);
const w2 = 'SHADOWS';
let t2 = enc(STD, 'beau', i => w2[rank[i] % 7]);
t2 = t2.slice(0, 30) + (t2[30] === 'Q' ? 'R' : 'Q') + t2.slice(31);
const w3 = 'ILLUSIONSANDLAYERSOFKEY';
const t3 = enc(STD, 'var', i => w3[((40 * i + 71) % 97) % 23]);
fs.writeFileSync(path.join(__dirname, 'temoinsF1.txt'), [t1, t2, t3].join('\n') + '\n');
console.log([t1, t2, t3].join('\n'));
