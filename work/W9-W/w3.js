// W9-W famille W3 : PORTAX (ACA). Definition utilisee (validee sur l'exemple publie, voir valid_portax.js et plan.md) :
// blocs de 2p lettres = 2 rangees de p ; paire verticale (a au-dessus de b) chiffree avec la lettre de cle de sa colonne ;
// la lettre de cle K fixe un glissement s = floor(rang(K)/2) (0..12) de la table 4 rangees (R1 A-M fixe ; R2 N-Z, R3 ACE..Y, R4 BDF..Z glissantes).
// Colonne c : R1=A+c, R2=13+(c+s)%13, R3=2((c+s)%13), R4=2((c+s)%13)+1. a est dans R1/R2, b dans R3/R4 ; coins opposes du rectangle ;
// meme colonne -> les deux autres lettres de la colonne (haut puis bas).
// Test EXACT : pour chaque colonne de cle (index t mod p), l'intersection des ensembles de glissements s admis par les paires
// entierement connues doit etre non vide. p = 1..12 ; alphabets std / KRYPTOS (rangs) ; 27 jeux. Blocs complets seulement.
// Lancer : node w3.js <k4 | fichier_temoins> <sortie.tsv>
'use strict';
const L = require('./lib.js'); const fs = require('fs');
const [,, arg, outf] = process.argv; const texts = L.getTexts(arg);
const ALPH = { std: L.STD, KA: L.KA };
// table mask[a][b][c][d] = bits s (0..12) pour lesquels (a,b)->(c,d)   (a,b,c,d rangs 0-25)
const MASK = new Int16Array(26 * 26 * 26 * 26);
for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) for (let s = 0; s < 13; s++) {
  let ra, ca; if (a < 13) { ra = 1; ca = a; } else { ra = 2; ca = L.md(a - 13 - s) % 13; ca = ((a - 13 - s) % 13 + 13) % 13; }
  const m = Math.floor(b / 2), rb = (b % 2 === 0) ? 3 : 4, cb = ((m - s) % 13 + 13) % 13;
  const row = (r, c) => { const q = (c + s) % 13; return r === 1 ? c : r === 2 ? 13 + q : r === 3 ? 2 * q : 2 * q + 1; };
  let c1, c2;
  if (ca === cb) { c1 = row(ra === 1 ? 2 : 1, ca); c2 = row(rb === 3 ? 4 : 3, ca); }
  else { c1 = row(ra, cb); c2 = row(rb, ca); }
  MASK[((a * 26 + b) * 26 + c1) * 26 + c2] |= 1 << s;
}
const rows = [];
let nsys = 0;
for (const T of texts) for (const set of L.SETS) {
  const kn = L.knowns(set); const byPos = {}; kn.forEach(q => byPos[q.pos] = q);
  for (const an in ALPH) { const Ai = L.AIDX[an];
    for (let p = 1; p <= 12; p++) {
      const colMask = new Int32Array(p).fill(0x1fff), colN = new Int32Array(p);
      let np = 0;
      for (let i = 0; i < 97; i++) {
        const q1 = byPos[i], q2 = byPos[i + p]; if (!q1 || !q2) continue;
        const t = q1.t; if (q2.t !== t + p) continue; const r = t % (2 * p); if (r >= p) continue;
        if (((Math.floor(t / (2 * p)) + 1) * 2 * p) > 97) continue;
        const m = MASK[((Ai[q1.p] * 26 + Ai[q2.p]) * 26 + Ai[T.c[i]]) * 26 + Ai[T.c[i + p]]];
        const col = t % p; colMask[col] &= m; colN[col]++; np++;
      }
      let ok = 1; for (let c = 0; c < p; c++) if (colMask[c] === 0) ok = 0;
      let ncol = 0; for (let c = 0; c < p; c++) if (colN[c] > 0) ncol++;
      nsys++; rows.push([T.name, set.id, an, p, np, ncol, ok].join('\t'));
    }
  }
}
fs.writeFileSync(outf, 'texte\tjeu\talpha\tp\tpaires\tcolonnes\tcoherent\n' + rows.join('\n') + '\n');
console.log('systemes', nsys);
