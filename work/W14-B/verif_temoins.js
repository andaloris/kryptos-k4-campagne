// W14-B verif_temoins.js : fait passer les temoins plantes (temoins_b.jsonl) dans le solveur moteur.js et dit si chacun est retrouve.
// Lancement : node verif_temoins.js   -> ecrit temoins_resultat.txt (et affiche). Programme final du solveur : rejouer apres toute modification.
// Date : 2026-12-18
'use strict';
const fs = require('fs'), path = require('path');
const M = require('./moteur.js'); M.disp();
const W = fs.readFileSync(path.join(__dirname, 'temoins_b.jsonl'), 'utf8').split('\n').filter(Boolean).map(JSON.parse);
const lines = [];
const SRCN = M.SRC.map(s => s.n);
for (const w of W) {
  const lot = w.lot; const t0 = Date.now();
  const testable = w.expV >= 6; const listMin = Math.max(1, Math.min(w.expV, 6));
  const R = M.run(w.ct, 0, { lots: [lot], listMin, listCap: 200000, topN: 200000 });
  const P = w.disp; let found = false, foundV = null, other = 0, inj = null, bestOther = 0, nEq = 0;
  let L, strs;
  if (lot === 'E33') { // regression/B8 seul : meilleure disposition par nombre de lettres justes
    const cls = P.flip ? 1 : 0; const b = R.E33[cls].best; const d = b.d, m = M.META.subarray(d * 6, d * 6 + 6);
    found = (b.h === w.cov) && (b.cov === w.cov); foundV = b.h; const e0 = R.E33[0].best, e1 = R.E33[1].best;
    lines.push(`${w.id} ${lot} ${w.desc} | couverture ${w.cov} | meilleur de la classe: ${b.h}/${b.cov} a ${b.desc} flux ${b.sd} | planted ${JSON.stringify(P)} ${JSON.stringify(w.str)} | hist coherents classe ${cls}: ${R.E33[cls].hist.map((x, i) => x ? i + ':' + x : '').filter(Boolean).join(' ')} | ${found ? 'TROUVE' : 'NON TROUVE'} ${testable ? '' : '(non testable)'} ${Date.now() - t0} ms`);
    continue;
  }
  L = R.top[lot]; const wantS = JSON.stringify(w.str);
  for (const x of L) {
    const m = M.META.subarray(x.d * 6, x.d * 6 + 6);
    const same = (m[0] === P.flip) && (m[1] === (P.just === 'R' ? 1 : 0)) && (SRCN[m[2]] === P.src) && (m[3] === P.mir) && (m[4] === P.dr) && (m[5] === P.dc);
    const sp = lot === 'B4' ? M.S4[x.s] : lot === 'B5' ? M.S5[x.s] : lot === 'B6' ? M.S6[x.s] : M.S7[x.s];
    const sameS = Object.keys(w.str).every(k => sp[k] === w.str[k]);
    const sameQ = lot === 'B6' ? x.q === w.q : lot === 'B7' ? x.q === w.L : true;
    const v = lot === 'B4' ? x.v % 100 : x.v;
    if (same && sameS && sameQ) { found = true; foundV = v; if (lot === 'B4') inj = x.v >= 100; }
  }
  // meilleur autre systeme (v maximal hors temoin) et nombre de systemes a v >= attendu
  let nAbove = 0; for (const x of L) { const v = lot === 'B4' ? x.v % 100 : x.v; if (v >= w.expV) nAbove++; }
  let extra = '';
  if (lot === 'B6') { const rd = R.read[0].best || R.read[1].best; if (rd) { let bad = 0, nf = 0; for (let i = 0; i < 97; i++) if (rd.txt[i] !== '.') { nf++; if (rd.txt[i] !== w.plain[i]) bad++; } extra = ` | lecture (meilleure) q${rd.q} ${rd.desc}: ${nf} lettres fixees, ${bad} fausses vs clair plante, moyenne hors connus ${rd.meanOut.toFixed(2)}`; } }
  const ok = found && foundV === w.expV;
  lines.push(`${w.id} ${lot} ${w.desc} | couverture ${w.cov} verifs attendues ${w.expV} | verifs trouvees ${foundV} | systemes a >= ${w.expV}: ${nAbove}${lot === 'B4' ? ' | injectif=' + inj + ' (attendu ' + w.inj + ')' : ''} | ${ok ? 'TROUVE' : 'NON TROUVE'} ${testable ? 'testable' : 'NON TESTABLE (v<6)'}${extra} | ${Date.now() - t0} ms`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_resultat.txt'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
