// W8-A / A2 {RK, AC} et A3 {GR, AC} : flux de cle connu (fenetre de la sculpture ou flux Gromark) + autocle par le chiffre.
// But : test exact, deux ordres. Ordre KA (cle puis AC) : y = AC^-1(C) lu sur le chiffre, la cle residuelle doit egaler
//   le flux aux positions connues. Ordre AK (AC puis cle) : y = K^-1(C) avec le flux, puis P = AC^-1(y) compare aux connus
//   (il faut la cle en j et en j-L). Une erreur toleree : un connu retire annule les equations en a et a+L ;
//   jeux delta +-1 sans retrait. Seuls les systemes avec >= 6 equations valides (j >= L, L <= 68) sont balayes.
// Entrees : lib8.js, flux (W6-R textes pour A2, amorces Gromark 2-5 chiffres pour A3), chiffres K4 + 20 melanges.
// Usage : node a23.js A2|A3 <ct de> <ct a> <prefixe> [fichier temoin].  Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, _avance.txt.
// Date : 14/12/2026.
'use strict';
const L8 = require('./lib8.js');
const { E, C, AIDX, ALET, FWD, SK, SX, NK, KPOS, KPIDX, isKnownPos, kidx, DELTAS, lfpEq, removalCands, Cnt, ctIdx, AL, FORMS } = L8;
const TEST = process.argv[2];
const S = L8.setup(process.argv.slice(3));
const KS = TEST === 'A2' ? L8.loadWindows() : L8.loadStreams();
const W = KS.n, SS = KS.S, KEY = KS.arr;
const ORDN = TEST === 'A2' ? ['RK>AC', 'AC>RK'] : ['GR>AC', 'AC>GR'];
let trials = 0;
for (const ct of S.cts) {
  const t0 = Date.now(), cI = ctIdx(ct.c);
  const cn = [new Cnt(TEST + ' ' + ORDN[0]), new Cnt(TEST + ' ' + ORDN[1])];
  for (let ord = 0; ord < 2; ord++) for (let aK = 0; aK < 2; aK++) for (let fK = 0; fK < 3; fK++) for (let aA = 0; aA < 2; aA++) for (let fA = 0; fA < 3; fA++) {
    const cA = cI[aA], cK = cI[aK], PK = KPIDX[aK], PA = KPIDX[aA], K = KEY[aK];
    const cnt = cn[ord];
    for (let L = 1; L <= 96; L++) {
      const ev = []; for (let r = 0; r < NK; r++) if (KPOS[r] >= L) ev.push(r);
      const nv = ev.length; if (nv < 6) continue;
      cnt.sys += W; trials += W;
      const ta = DELTAS.map(d => Int32Array.from(ev, r => kidx(KPOS[r], d)));
      const tb = DELTAS.map(d => Int32Array.from(ev, r => kidx(KPOS[r] - L, d)));
      const tgt = new Uint8Array(nv), cond = ord === 1 ? new Uint8Array(nv * 676) : null;
      if (ord === 0) {
        for (let i = 0; i < nv; i++) { const r = ev[i], j = KPOS[r];
          const yA = SX[fA][cA[j] * 26 + cA[j - L]]; const yK = AIDX[AL[aK]][ALET[AL[aA]][yA]];
          tgt[i] = SK[fK][PK[r] * 26 + yK]; }
      } else {
        for (let i = 0; i < nv; i++) { const r = ev[i], j = KPOS[r];
          for (let ka = 0; ka < 26; ka++) { const y1 = AIDX[AL[aA]][ALET[AL[aK]][SX[fK][cK[j] * 26 + ka]]];
            for (let kb = 0; kb < 26; kb++) { const y2 = AIDX[AL[aA]][ALET[AL[aK]][SX[fK][cK[j - L] * 26 + kb]]];
              cond[i * 676 + ka * 26 + kb] = SX[fA][y1 * 26 + y2] === PA[r] ? 1 : 0; } } }
      }
      const bad = (w, d, i) => ord === 0 ? K[w * SS + ta[d][i]] !== tgt[i] : !cond[i * 676 + K[w * SS + ta[d][i]] * 26 + K[w * SS + tb[d][i]]];
      for (let w = 0; w < W; w++) {
        let mm = 0, m1 = -1, m2 = -1;
        for (let i = 0; i < nv; i++) if (bad(w, 0, i)) { mm++; if (mm === 1) m1 = i; else if (mm === 2) m2 = i; else break; }
        let cls = -1, neff = 0, tag = '', dsel = 0;
        if (mm === 0) { cls = 0; neff = nv; tag = 'base'; }
        else if (mm <= 2) {
          const mp = [KPOS[ev[m1]]]; if (mm === 2) mp.push(KPOS[ev[m2]]);
          let bn = -1, ba = -1;
          for (const a of removalCands(mp, L)) { const ne = nv - (KPOS[a] >= L ? 1 : 0) - (KPOS[a] + L < 97 && isKnownPos[KPOS[a] + L] >= 0 ? 1 : 0); if (ne > bn) { bn = ne; ba = a; } }
          if (ba >= 0) { cls = 1; neff = bn; tag = 'retrait:' + ba; }
        }
        if (cls < 0) for (let d = 1; d <= 2; d++) { let ok = true; for (let i = 0; i < nv; i++) if (bad(w, d, i)) { ok = false; break; } if (ok) { cls = 2; neff = nv; tag = 'delta:' + (d === 1 ? '-1' : '+1'); dsel = d; break; } }
        if (cls < 0) continue;
        const lfp = lfpEq(neff); cnt.add(cls, lfp);
        const par = [ORDN[ord], 'aK=' + AL[aK], FORMS[fK], 'aA=' + AL[aA], FORMS[fA], 'L=' + L, KS.id(w)].join(' ');
        if (neff >= (+process.env.MINNEFF || 8) || S.WIT) {
          const stK = KS.stage(w, AL[aK], FORMS[fK]), stA = { type: 'AC', alpha: AL[aA], form: FORMS[fA], L, primer: new Array(L).fill(0) };
          const pl = E.decrypt(ord === 0 ? [stK, stA] : [stA, stK], ct.c, DELTAS[dsel]);
          const sc = C.quad(pl.slice(L)); let mt = 0; for (const r of ev) if (pl[KPOS[r]] === (KPOS[r] >= 0 ? C.PAIRS[r].p.charCodeAt(0) - 65 : -1)) mt++;
          L8.best(cnt, sc, par);
          S.hits.write([ct.name, cnt.name, par, ['base', 'retrait', 'delta'][cls], tag, 'neff=' + neff, lfp.toFixed(1), 'connus_ok=' + mt, sc.toFixed(3), C.toStr(pl)].join('\t') + '\n');
        }
      }
    }
  }
  L8.finish(S, TEST, ct, cn, t0);
}
S.hits.end(); S.cnt.end();
L8.essais(S, TEST, 'chiffres ' + S.cts.length + ' flux ' + W + ' systemes balayes ' + trials + ' (x 27 jeux ; L <= 68, >= 6 equations)');
