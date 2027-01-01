// W8-A / A7 {RK, N} et {GR, N} : flux de cle connu (fenetre de la sculpture ou Gromark) + cle de chiffres N non periodique.
// But : pour chaque flux, chaque combinaison de tableaux/formes (36) et chaque ordre, calculer le residu n_j aux 24 connus ;
//   test stricte : tous dans 0-9 ; test arc : tous dans un arc cyclique de 10 valeurs (chiffres + constante ; Vig et Beau).
//   Une erreur (un connu retire) ou un decalage de +-1 du bloc 2 (indice de cle des flux).
//   Ordre KN : P -> flux -> y -> N -> C.  Ordre NK : P -> N -> y -> flux -> C.
// Usage : node a7.js RK|GR <ct de> <ct a> <prefixe> [fichier temoin].  Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, _avance.txt.
// Date : 14/12/2026.
'use strict';
const L8 = require('./lib8.js');
const { AIDX, ALET, FWD, SK, SX, NK, KPOS, KPIDX, kidx, DELTAS, ARC, fitsArc, popc, lfpDig, lfpArc, Cnt, ctIdx, AL, FORMS } = L8;
const KIND = process.argv[2];
const S = L8.setup(process.argv.slice(3));
const KS = KIND === 'RK' ? L8.loadWindows() : L8.loadStreams();
const W = KS.n, SS = KS.S, KEY = KS.arr;
const ORDN = ['KN', 'NK'];
let trials = 0;
for (const ct of S.cts) {
  const t0 = Date.now(), cI = ctIdx(ct.c);
  const cn = {}; for (const o of ORDN) for (const m of ['stricte', 'arc10']) cn[o + m] = new Cnt('A7 ' + KIND + ' ' + o + ' ' + m);
  for (let ord = 0; ord < 2; ord++) for (let aK = 0; aK < 2; aK++) for (let fK = 0; fK < 3; fK++) for (let aN = 0; aN < 2; aN++) for (let fN = 0; fN < 3; fN++) {
    const cK = cI[aK], cN = cI[aN], PK = KPIDX[aK], PN = KPIDX[aN], K = KEY[aK];
    // tbl[r*26+k] = residu n pour la cle k
    const tbl = new Uint8Array(NK * 26);
    for (let r = 0; r < NK; r++) { const j = KPOS[r]; for (let k = 0; k < 26; k++) {
      if (ord === 0) { const yK = FWD[fK][PK[r] * 26 + k]; const yN = AIDX[AL[aN]][ALET[AL[aK]][yK]]; tbl[r * 26 + k] = SK[fN][yN * 26 + cN[j]]; }
      else { const yK = SX[fK][cK[j] * 26 + k]; const yN = AIDX[AL[aN]][ALET[AL[aK]][yK]]; tbl[r * 26 + k] = SK[fN][PN[r] * 26 + yN]; } } }
    const tt = DELTAS.map(d => Int32Array.from(KPOS, p => kidx(p, d)));
    const par0 = [KIND, ORDN[ord], 'aK=' + AL[aK], FORMS[fK], 'aN=' + AL[aN], FORMS[fN]].join(' ');
    const cS = cn[ORDN[ord] + 'stricte'], cA = cn[ORDN[ord] + 'arc10'], doArc = fN < 2;
    cS.sys += W; trials += W; if (doArc) { cA.sys += W; trials += W; }
    const rec = (cnt, cls, neff, lfp, tag, w) => {
      cnt.add(cls, lfp);
      if (lfp >= 4 || S.WIT) S.hits.write([ct.name, cnt.name, par0 + ' ' + KS.id(w), ['base', 'retrait', 'delta'][cls], tag, 'neff=' + neff, lfp.toFixed(1)].join('\t') + '\n');
    };
    const n1 = new Uint8Array(13);
    for (let w = 0; w < W; w++) {
      const base = w * SS;
      // bloc 1 (13 premiers connus) : independant de delta
      let v1 = 0, m1 = 0;
      for (let r = 0; r < 13; r++) { const n = tbl[r * 26 + K[base + tt[0][r]]]; n1[r] = n; if (n > 9) v1++; m1 |= 1 << n; }
      // ---- stricte
      if (v1 <= 1) {
        let v2 = 0, vr = -1; for (let r = 13; r < NK; r++) if (tbl[r * 26 + K[base + tt[0][r]]] > 9) { v2++; vr = r; }
        const tot = v1 + v2;
        if (tot === 0) rec(cS, 0, NK, lfpDig(NK), 'base', w);
        else if (tot === 1) rec(cS, 1, NK - 1, lfpDig(NK - 1), 'retrait', w);
        else if (v1 === 0) for (let d = 1; d <= 2; d++) { let ok = true; for (let r = 13; r < NK; r++) if (tbl[r * 26 + K[base + tt[d][r]]] > 9) { ok = false; break; } if (ok) { rec(cS, 2, NK, lfpDig(NK), 'delta:' + (d === 1 ? '-1' : '+1'), w); break; } }
      }
      // ---- arc
      if (doArc && popc(m1) <= 11) {
        let m2 = 0; for (let r = 13; r < NK; r++) m2 |= 1 << tbl[r * 26 + K[base + tt[0][r]]];
        const mm = m1 | m2;
        if (fitsArc(mm)) rec(cA, 0, NK, lfpArc(NK), 'base', w);
        else {
          let found = false;
          if (popc(mm) <= 11) {
            const cnt = new Int32Array(26); const res = new Uint8Array(NK);
            for (let r = 0; r < NK; r++) { res[r] = tbl[r * 26 + K[base + tt[0][r]]]; cnt[res[r]]++; }
            for (let a = 0; a < NK && !found; a++) if (cnt[res[a]] === 1 && fitsArc(mm & ~(1 << res[a]))) { rec(cA, 1, NK - 1, lfpArc(NK - 1), 'retrait:' + a, w); found = true; }
          }
          if (!found) for (let d = 1; d <= 2; d++) { let m = m1; for (let r = 13; r < NK; r++) m |= 1 << tbl[r * 26 + K[base + tt[d][r]]]; if (fitsArc(m)) { rec(cA, 2, NK, lfpArc(NK), 'delta:' + (d === 1 ? '-1' : '+1'), w); break; } }
        }
      }
    }
  }
  L8.finish(S, 'A7' + KIND, ct, Object.values(cn), t0);
}
S.hits.end(); S.cnt.end();
L8.essais(S, 'A7' + KIND, 'chiffres ' + S.cts.length + ' flux ' + W + ' systemes balayes ' + trials + ' (x 27 jeux)');
