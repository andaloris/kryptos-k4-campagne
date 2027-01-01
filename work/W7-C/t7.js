// W7-C : T7 {AC, AC} - deux autocles par le chiffre a la suite : y = AC1(P) (decalage L1, tableau a1, forme f1),
// C = AC2(y) (L2, a2, f2). Le chiffre etant connu partout, y puis P se calculent sans inconnue (hors amorces) :
// test exact, aucune cle libre (faux positif 26^-n pour n lettres verifiees).
// Lettre retiree (jeux 1-24) : clair et chiffre de cette position inconnus (tout ce qui en depend est ignore).
// Jeux 25-26 (delta) : sans objet (pas d'indice de cle), non rejoues.
// Usage : node t7.js <ct de> <ct a> <prefixe> [fichier temoin].  Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt ;
// une ligne par chiffre fini dans $AVANCE ou <prefixe>_avance.txt.  Date : 14/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'), E = require('./enc.js');
const [A0, A1, PRE, WIT] = process.argv.slice(2);
let cts = C.loadCts(20).slice(+A0, +A1 + 1);
if (WIT) cts = [{ name: path.basename(WIT), c: Array.from(fs.readFileSync(WIT, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }];
const md = C.md, AL = ['std', 'KA'], FORMS = ['Vig', 'Beau', 'Var'];
const FI = { Vig: (y, k) => y - k, Beau: (y, k) => k - y, Var: (y, k) => y + k };
const out = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
const cntOut = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
let trials = 0;
for (const ct of cts) {
  const t0 = Date.now(), cc = ct.c;
  const seen = new Map();
  for (const a1 of AL) for (const a2 of AL) for (const f1 of FORMS) for (const f2 of FORMS) {
    const A1 = C.AIDX[a1], T1 = C.ALET[a1], A2 = C.AIDX[a2], T2 = C.ALET[a2];
    for (let L2 = 1; L2 <= 96; L2++) {
      // y_j = AC2^-1 : entree de la seconde autocle (lettre std), -1 si inconnue (amorce)
      const y = new Int32Array(97).fill(-1);
      for (let j = L2; j < 97; j++) y[j] = T2[md(FI[f2](A2[cc[j]], A2[cc[j - L2]]))];
      for (let L1 = 1; L1 <= 96; L1++) {
        trials++;
        for (const set of C.SETS) {
          if (set.delta !== 0) continue;
          const rp = set.remove >= 0 ? C.PAIRS[set.remove].pos : -1;
          let n = 0, ok = true;
          for (const q of C.knowns(set)) {
            const j = q.pos;
            if (j - L1 - L2 < 0) continue; // amorce
            if (rp >= 0 && (j - rp === 0 || j - rp === L1 || j - rp === L2 || j - rp === L1 + L2)) continue; // depend du chiffre retire
            const pj = T1[md(FI[f1](A1[y[j]], A1[y[j - L1]]))];
            n++; if (pj !== q.p) { ok = false; break; }
          }
          if (!ok || n === 0) continue;
          const k = [a1, f1, L1, a2, f2, L2].join(' ');
          if (!seen.has(k)) seen.set(k, { jeux: [], n: 0 });
          const e = seen.get(k); e.jeux.push(set.id); e.n = Math.max(e.n, n);
        }
      }
    }
  }
  let tot = 0, base = 0, testable = 0, best = -99, bestK = '';
  for (const [k, e] of seen) {
    tot++; if (e.jeux.includes(0)) base++;
    const lfp = e.n * Math.log10(26); if (lfp >= 4) testable++;
    const [a1, f1, L1, a2, f2, L2] = k.split(' ');
    const st = [{ type: 'AC', alpha: a1, form: f1, L: +L1, primer: new Array(+L1).fill(0) }, { type: 'AC', alpha: a2, form: f2, L: +L2, primer: new Array(+L2).fill(0) }];
    const pl = E.decrypt(st, cc, 0), from = +L1 + +L2; const sc = from <= 77 ? C.quad(pl.slice(from)) : NaN;
    if (!isNaN(sc) && sc > best) { best = sc; bestK = k; }
    if (WIT || lfp >= 4 || sc > -5.5) out.write([ct.name, 'T7', k, 'n=' + e.n, lfp.toFixed(1), e.jeux.includes(0) ? 'base' : 'retrait', e.jeux.join(','), isNaN(sc) ? '' : sc.toFixed(3), C.toStr(pl)].join('\t') + '\n');
  }
  cntOut.write([ct.name, 'T7', tot, base, tot - base, 0, testable, 0, 0, best.toFixed(3), bestK].join('\t') + '\n');
  fs.appendFileSync(process.env.AVANCE || (PRE + '_avance.txt'), 'T7 ' + ct.name + ' fini en ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s\n');
}
out.end(); cntOut.end();
fs.appendFileSync(PRE + '_essais.txt', 'chiffres ' + cts.length + ' systemes ' + trials + ' (x 25 jeux)\n');
