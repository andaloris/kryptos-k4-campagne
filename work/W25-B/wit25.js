'use strict';
// wit25.js (W25-B, derive de wit24.js : temoins decales enc25.js, jeu 25 ou 26 ; filtre jeu) : REJOUE les temoins plantes de enc24.js (partie 1) avec le solveur FINAL (lib21.js + cells24.js, memes fonctions que lot24.js).
// Pour chaque temoin : son texte remplace K4 (texte 0), les 20 melanges de work/W13-K/textes_nul.txt restent ; jeu 0 ; balayage COMPLET du catalogue de flux (P1a : 25 flux pour chaque p ; P1b : 650 flux),
//   retrouve = la vraie cellule (flux, type, p, tableau, signe) est coherente pour le texte 0 AVEC le nombre de verifications attendu (expChecks de l'encodeur) ; rapporte aussi nombre de melanges coherents dans cette cellule,
//   nombre de cellules coherentes du texte 0, lecture directe (lettres lues / fausses ; la completion est UNE des valides si le systeme est sous-determine).
// Usage : node wit25.js <temoins24.json> [jeu=0] > wit24_out.txt
const fs = require('fs'), path = require('path');
const X = require('./lib21.js'), C = require('./cells24.js');
const PM = 12, NT = 21, jeu = +((process.argv.find((a) => a.startsWith('jeu=')) || 'jeu=0').slice(4));
const W = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((w) => w.lot !== 'P1d0' && (w.lot === 'P1a' || w.lot === 'P1b') && w.jeu === jeu); const T0 = X.loadTextsFile(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'));
const pgFlux = (q, d) => { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = (d * Math.floor(i / q)) % 26; return [v, v]; };
console.log('id\tlot\tjeu\tflux vrai\tverifs attendues\tverifs solveur\tmelanges coherents dans la cellule\tcellules coherentes du temoin\tretrouve\tlecture lues/fausses');
let found = 0, tot = 0;
for (const w of W) {
  tot++; const ctx = C.mkCtx(jeu, PM), texts = T0.txt.slice(); texts[0] = w.text; const td = C.prep(ctx, texts); const kind = 'abcd'.indexOf(w.kind), p = w.p, A = w.A, si = w.si;
  const res = new Int8Array(4 * PM * 4 * NT); let ncoh = 0, trueV = -2, shc = 0;
  const visit = (sid, tvOf, pLo, pHi) => { for (let pp = pLo; pp <= pHi; pp++) { C.streamCells(ctx, td, tvOf(pp), res, pp, pp);
      for (let kd = 0; kd < 4; kd++) for (let q = 0; q < 4; q++) { const base = (((kd * PM + (pp - 1)) * 4) + q) * NT; if (res[base] >= 0) ncoh++;
        if (sid === (w.lot === 'P1a' ? w.d - 1 : (w.q - 1) * 25 + (w.d - 1)) && kd === kind && pp === p && q === A * 2 + si) { trueV = res[base]; shc = 0; for (let t = 1; t < NT; t++) if (res[base + t] >= 0) shc++; } } } };
  if (w.lot === 'P1a') { for (let sid = 0; sid < 25; sid++) visit(sid, (pp) => pgFlux(pp, sid + 1), 1, PM); }
  else { for (let sid = 0; sid < 650; sid++) { const tv = pgFlux(Math.floor(sid / 25) + 1, (sid % 25) + 1); visit(sid, () => tv, 1, PM); } }
  const ok = trueV >= 0 && trueV === w.expChecks; if (ok) found++;
  let lec = '-'; if (trueV >= 0) { const tv = pgFlux(w.q, w.d), det = {}; C.oneCell(ctx, td[0], tv, kind, p, A, si, det); const rd = C.readCell(ctx, w.text, tv[A], kind, p, A, si, det); let n = 0, bad = 0;
    for (let i = 0; i < 97; i++) { if (rd[i] === '.') continue; n++; if (w.plain[i] !== rd[i]) bad++; } lec = n + '/' + bad; }
  console.log([w.id, w.lot, jeu, 'q' + w.q + 'd' + w.d, w.expChecks, trueV, shc, ncoh, ok, lec].join('\t'));
}
console.log('TOTAL temoins ' + tot + ' retrouves (coherents ET verifs egales aux attendues) ' + found);
