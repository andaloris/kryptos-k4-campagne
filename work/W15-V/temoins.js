// W15-V temoins.js : CHIFFREUR de temoins plantes (ecrit a part : n'importe ni lib15.js ni le solveur).
// Hypothese : d[i] = k1[i mod p1] + k2[i mod p2] + s*R[i] (mod 26), d = c-p (flux pair) ou c+p (flux impair), alphabet std (f<2) ou KRYPTOS (f>=2).
// Entrees : ../W6-R/textes.txt (texte et decalage de la fenetre R), ../W4-G/clairs.txt (clairs anglais portant EASTNORTHEAST en 21-33
//   et BERLINCLOCK en 63-73, base 0).
// Sortie : temoins.json (liste de temoins : clair, chiffre, fenetre, f, s, p1, p2, k1, k2). Usage : node temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
let seed = 20261218; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const textes = {}; for (const l of fs.readFileSync(path.join(__dirname, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, t] = l.split('\t'); textes[n] = t; }
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
// [clair, texte, decalage, f, s, p1, p2]
const SPEC = [
  [0, 'pt:K2eng', 10, 0, 1, 7, 12], [1, 'ct:K3|rev', 100, 1, -1, 5, 13], [2, 'pt:K123cor', 333, 2, 1, 8, 20], [3, 'tab:rows_full', 400, 3, -1, 3, 16],
  [4, 'ct:K2', 250, 0, -1, 4, 15], [0, 'tab:cols_body|rev', 321, 1, 1, 9, 15], [1, 'pt:K3', 77, 2, -1, 2, 23], [2, 'morse:E_0123456', 4, 3, 1, 14, 21],
  [3, 'ct:K123|rev', 500, 0, 1, 6, 11], [4, 'tab:diag_body', 600, 2, 1, 12, 18], [0, 'pt:K2cor', 120, 1, 1, 3, 26], [2, 'tab:anti_full|rev', 700, 3, -1, 5, 21]
];
const out = [];
SPEC.forEach(([ic, nom, off, f, s, p1, p2], k) => {
  const t = textes[nom], R = t.substr(off, 97), P = clairs[ic], A = f < 2 ? STD : KRY, sg = (f % 2 === 0) ? -1 : 1;
  if (R.length !== 97) throw new Error('fenetre trop courte ' + nom);
  const k1 = Array.from({ length: p1 }, () => ri(26)), k2 = Array.from({ length: p2 }, () => ri(26));
  let c = '';
  for (let i = 0; i < 97; i++) {
    const d = (((k1[i % p1] + k2[i % p2] + s * A.indexOf(R[i])) % 26) + 26) % 26, pi = A.indexOf(P[i]);
    const ci = sg === -1 ? (d + pi) % 26 : (((d - pi) % 26) + 26) % 26; // d = c - p  ou  d = c + p
    c += A[ci];
  }
  out.push({ id: 'T' + (k + 1), clair: P, chiffre: c, texte: nom, decalage: off, fenetre: R, f, s, p1, p2, k1, k2 });
});
fs.writeFileSync(path.join(__dirname, 'temoins.json'), JSON.stringify(out, null, 1));
console.log(out.map(o => o.id + ' f' + o.f + ' s' + o.s + ' (' + o.p1 + ',' + o.p2 + ') ' + o.texte + '@' + o.decalage).join('\n'));
