// compare_w25t.js : session principale, met cote a cote mes recomptages de W25-T et les valeurs du sous-agent.
// Usage   : node work/W25-V/compare_w25t.js > work/W25-V/compare_w25t.txt
// Entrees : work/W25-V/verif_w25t_nj.txt, _nu.txt, _r14_tout.txt, _r14_clair_nt.txt (sorties de verif_w25t.js).
//           Valeurs du sous-agent recopiees de work/W25-T/traces.md et work/W25-T/diag_R14.txt (tableau AG ci-dessous).
// Sorties : texte sur la sortie standard.
'use strict';
const fs = require('fs'), path = require('path');
const lire = f => { const o = {}; for (const l of fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/)) { const i = l.indexOf('='); if (i > 0) o[l.slice(0, i)] = l.slice(i + 1); } return o; };
const AG = {
  marge: { fA: 5.7e-4, fB: 3.4e-4, fS3: 4.8e-3, fS4: 0.045, fS6: 5.7e-5, fC2: 2.2e-4, fPAR: 0.078 },
  lift: { fA_fB: 5.4, fS3_fS6: 23.5, fS6_fPAR: 4.1, fS4_fC2: 1.05 },
  r14: { tout: { fS3: 159174, JB: 6191, N: 1e6, lrS3: 33.2, lrJB: 102 }, clair_nt: { fS3: 159365, JB: 6266, N: 1e6, lrS3: 33.3, lrJB: 103 } },
};
const nj = lire('verif_w25t_nj.txt'), nu = lire('verif_w25t_nu.txt');
console.log('# compare_w25t : session principale contre sous-agent W25-T');
console.log('\n## Nul NJ (permutation des 97 lettres de K4) : marges ; moi N=' + nj.N + ', sous-agent N=1e8');
for (const f of Object.keys(AG.marge)) { const m = nj['marge_' + f]; console.log(`  ${f}\tmoi ${m}\tsous-agent ${AG.marge[f].toExponential(2)}`); }
console.log('\n## Nul NJ : dependances (lift) ; moi [IC 95 %] contre sous-agent');
for (const p of Object.keys(AG.lift)) console.log(`  ${p}\tmoi ${nj['paire_' + p]}\tsous-agent ${AG.lift[p]}`);
const t3 = s => s.split(' ').map(Number);
const N0 = +nu.N, u3 = t3(nu.fS3_tous_uneparite_melange), uJ = t3(nu.JB_tous_uneparite_melange), uP = t3(nu.tirages_tous_uneparite_melange);
console.log(`\n## Nul NU (24 lettres chiffrees uniformes), N=${N0}`);
console.log(`  P(fS3) = ${(u3[0] / N0).toExponential(3)} (${u3[0]}) ; P(JB) = ${(uJ[0] / N0).toExponential(3)} (${uJ[0]})`);
console.log(`  sous-agent (deduit de ses LR) : P(fS3) = ${(AG.r14.tout.fS3 / 1e6 / AG.r14.tout.lrS3).toExponential(3)} ; P(JB) = ${(AG.r14.tout.JB / 1e6 / AG.r14.tout.lrJB).toExponential(3)}`);
const lr = (a, na, b, nb) => { const v = (a / na) / (b / nb), e = Math.exp(1.96 * Math.sqrt(1 / Math.max(a, 1) + 1 / Math.max(b, 1))); return `${v.toFixed(v < 10 ? 2 : 1)} [${(v / e).toFixed(v < 10 ? 2 : 1)}-${(v * e).toFixed(v < 10 ? 2 : 1)}]`; };
for (const v of ['tout', 'clair_nt']) {
  const r = lire('verif_w25t_r14_' + v + '.txt'), N = +r.N, r3 = t3(r.fS3_tous_uneparite_melange), rJ = t3(r.JB_tous_uneparite_melange), rP = t3(r.tirages_tous_uneparite_melange), a = AG.r14[v];
  console.log(`\n## Famille R14, variante ${v}, N=${N}`);
  console.log(`  P(fS3) moi ${(r3[0] / N).toFixed(4)}, sous-agent ${(a.fS3 / a.N).toFixed(4)} ; P(JB) moi ${(rJ[0] / N).toExponential(3)}, sous-agent ${(a.JB / a.N).toExponential(3)}`);
  console.log(`  LR(fS3) moi ${lr(r3[0], N, u3[0], N0)}, sous-agent ${a.lrS3} ; LR(JB) moi ${lr(rJ[0], N, uJ[0], N0)}, sous-agent ${a.lrJB}`);
  console.log('  DIAGNOSTIC POST HOC de la session principale (parite des 24 valeurs c + p ; K4 : 8 impaires, donc "melange") :');
  console.log(`    tirages a une seule parite : R14 ${(rP[1] / N).toFixed(4)}, NU ${(uP[1] / N0).toExponential(2)} ; tirages "melange" (minorite >= 8) : R14 ${(rP[2] / N).toFixed(4)}, NU ${(uP[2] / N0).toFixed(4)}`);
  console.log(`    parmi les tirages R14 ou JB est vrai (${rJ[0]}) : une seule parite ${rJ[1]} (${(100 * rJ[1] / Math.max(rJ[0], 1)).toFixed(1)} %), melange ${rJ[2]} (${(100 * rJ[2] / Math.max(rJ[0], 1)).toFixed(1)} %)`);
  console.log(`    LR(JB ET melange) = ${lr(rJ[2], N, uJ[2], N0)} (R14 ${rJ[2]} sur ${N} ; NU ${uJ[2]} sur ${N0})`);
  console.log(`    LR(fS3 ET melange) = ${lr(r3[2], N, u3[2], N0)} (R14 ${r3[2]} ; NU ${u3[2]})`);
}
