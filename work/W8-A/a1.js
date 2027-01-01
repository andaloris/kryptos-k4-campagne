// W8-A / A1 {N, AC} : cle de chiffres non periodique N + autocle par le chiffre AC (retard L 1-96).
// But : tester exactement, sur les jeux 0-24 (25 jeux ; delta sans objet), les deux ordres d'etage :
//   N puis AC : y_j = AC^-1(C_j, C_{j-L}) exact ; n_j = residu(P_j, y_j) doit etre un chiffre 0-9 (stricte) ou rester
//     dans un arc cyclique de 10 valeurs (chiffres + constante ; Vig et Beau seulement, Var = Vig sous arc).
//   AC puis N : chaine d'ensembles de candidats n_{j-L} -> n_j le long des classes mod L, memes fenetres.
// Entrees : lib8.js, common.js, enc.js (non utilise ici), chiffres K4 + 20 melanges.
// Usage : node a1.js <ct de> <ct a> <prefixe> [fichier temoin].  Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, _avance.txt.
// Date : 14/12/2026.
'use strict';
const L8 = require('./lib8.js');
const { AIDX, ALET, FWD, SK, SX, NK, KPOS, KPIDX, isKnownPos, ARC, fitsArc, lfpDig, lfpArc, lfpDiff, removalCands, Cnt, ctIdx } = L8;
const S = L8.setup(process.argv.slice(2));
const ORD = []; for (let L = 0; L <= 96; L++) ORD.push(Array.from({ length: NK }, (_, r) => r).sort((a, b) => (KPOS[a] % (L || 1)) - (KPOS[b] % (L || 1)) || KPOS[a] - KPOS[b]));
let trials = 0;
const FN = ['Vig', 'Beau', 'Var'];
for (const ct of S.cts) {
  const t0 = Date.now(), cI = ctIdx(ct.c);
  const cn = { nas: new Cnt('A1 N>AC stricte'), naw: new Cnt('A1 N>AC arc10'), ans: new Cnt('A1 AC>N stricte'), anw: new Cnt('A1 AC>N arc10') };
  const rec = (cnt, par, cls, neff, lfp, tag) => {
    cnt.add(cls, lfp);
    if (lfp >= (process.env.HITALL ? 0 : 4) || S.WIT) S.hits.write([ct.name, cnt.name, par, ['base', 'retrait', 'delta'][cls], tag, 'neff=' + neff, lfp.toFixed(1)].join('\t') + '\n');
  };
  for (let aA = 0; aA < 2; aA++) for (let fA = 0; fA < 3; fA++) for (let aN = 0; aN < 2; aN++) for (let fN = 0; fN < 3; fN++) {
    const cA = cI[aA], cN = cI[aN], PA = KPIDX[aA], PN = KPIDX[aN];
    for (let L = 1; L <= 96; L++) {
      const par = ['a_AC=' + L8.AL[aA], FN[fA], 'a_N=' + L8.AL[aN], FN[fN], 'L=' + L].join(' ');
      // ---------- N puis AC
      {
        const ev = [], nres = [];
        for (let r = 0; r < NK; r++) {
          const j = KPOS[r]; if (j < L) continue;
          const yA = SX[fA][cA[j] * 26 + cA[j - L]]; const yN = AIDX[L8.AL[aN]][ALET[L8.AL[aA]][yA]];
          ev.push(r); nres.push(SK[fN][PN[r] * 26 + yN]);
        }
        const nv = ev.length;
        // stricte
        cn.nas.sys++; trials++;
        { const mm = []; for (let i = 0; i < nv; i++) if (nres[i] > 9) { mm.push(KPOS[ev[i]]); if (mm.length > 2) break; }
          if (mm.length === 0) rec(cn.nas, par, 0, nv, lfpDig(nv), 'base');
          else if (mm.length <= 2) { let bn = -1; const lst = []; for (const a of removalCands(mm, L)) { const ne = nv - (KPOS[a] >= L ? 1 : 0) - (KPOS[a] + L < 97 && isKnownPos[KPOS[a] + L] >= 0 ? 1 : 0); lst.push(a); if (ne > bn) bn = ne; }
            if (lst.length) rec(cn.nas, par, 1, bn, lfpDig(bn), 'retrait:' + lst.join(',')); } }
        // arc 10 (Vig, Beau)
        if (fN < 2) {
          cn.naw.sys++; trials++;
          let mask = 0; for (let i = 0; i < nv; i++) mask |= 1 << nres[i];
          if (fitsArc(mask)) rec(cn.naw, par, 0, nv, lfpArc(nv), 'base');
          else {
            let bn = -1; const lst = [];
            for (let a = 0; a < NK; a++) { const pa = KPOS[a]; let m = 0, ne = 0;
              for (let i = 0; i < nv; i++) { const j = KPOS[ev[i]]; if (j === pa || j === pa + L) continue; m |= 1 << nres[i]; ne++; }
              if (fitsArc(m)) { lst.push(a); if (ne > bn) bn = ne; } }
            if (lst.length) rec(cn.naw, par, 1, bn, lfpArc(bn), 'retrait:' + lst.join(','));
          }
        }
      }
      // ---------- AC puis N : propagation d'ensembles de candidats
      {
        const order = ORD[L], excl = new Uint8Array(NK);
        const run = (wm) => {
          let prevJ = -999, St = 0, edges = 0;
          for (let o = 0; o < NK; o++) {
            const r = order[o]; if (excl[r]) continue; const j = KPOS[r]; if (j < L) continue;
            const Sp = (j - L === prevJ) ? St : wm; let Sn = 0;
            for (let n = 0; n < 26; n++) if (Sp >> n & 1) {
              const yNp = SX[fN][cN[j - L] * 26 + n]; const yAp = AIDX[L8.AL[aA]][ALET[L8.AL[aN]][yNp]];
              const yA = FWD[fA][PA[r] * 26 + yAp]; const yN = AIDX[L8.AL[aN]][ALET[L8.AL[aA]][yA]];
              const nj = SK[fN][yN * 26 + cN[j]]; if (wm >> nj & 1) Sn |= 1 << nj;
            }
            if (!Sn) return -1; prevJ = j; St = Sn; edges++;
          }
          return edges;
        };
        const tryAll = (arc) => { const cs = arc ? 26 : 1; for (let c = 0; c < cs; c++) { const e = run(ARC[c]); if (e >= 0) return e; } return -1; };
        const modes = fN < 2 ? [false, true] : [false];
        for (const arc of modes) {
          const cnt = arc ? cn.anw : cn.ans; cnt.sys++; trials++;
          excl.fill(0); let e = tryAll(arc);
          if (e >= 0) { rec(cnt, par, 0, e, lfpDiff(e), 'base'); continue; }
          let bn = -1; const lst = [];
          for (let a = 0; a < NK; a++) { excl.fill(0); excl[a] = 1; const b = KPOS[a] + L < 97 ? isKnownPos[KPOS[a] + L] : -1; if (b >= 0) excl[b] = 1;
            const e2 = tryAll(arc); if (e2 >= 0) { lst.push(a); if (e2 > bn) bn = e2; } }
          if (lst.length) rec(cnt, par, 1, bn, lfpDiff(bn), 'retrait:' + lst.join(','));
        }
      }
    }
  }
  L8.finish(S, 'A1', ct, [cn.nas, cn.naw, cn.ans, cn.anw], t0);
}
S.hits.end(); S.cnt.end();
L8.essais(S, 'A1', 'chiffres ' + S.cts.length + ' systemes balayes ' + trials + ' (x 25 jeux)');
