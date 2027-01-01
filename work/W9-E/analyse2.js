// W9-E marche 2 : analyse des simulations (res/fam_*.json, res/null.json, res/obs.json) -> analyse2.txt
// Lancer : node analyse2.js
// LR d'une famille = P_F(événement au moins aussi extrême que l'observation) / P_0 (lettres uniformes).
// LR(J) = LR(JA) x LR(JB) (indépendance conditionnelle déclarée dans plan2.md) ; J direct donné à côté.
// Compte nul : borne 3/N (affichée avec <). Témoins : rang de la famille plantée parmi les 88 (tri sur P_F(JA)*P_F(JB),
// compte nul remplacé par 0,5).
const fs = require('fs'), path = require('path');
const { EV, NE, FAM, CTRL } = require('./sim.js');
const D = path.join(__dirname, 'res');
const obs = JSON.parse(fs.readFileSync(path.join(D, 'obs.json')));
const nul = JSON.parse(fs.readFileSync(path.join(D, 'null.json')));
const fams = []; for (let f = 0; f < FAM.length; f++) { const p = path.join(D, `fam_${f}.json`); if (fs.existsSync(p)) fams.push(JSON.parse(fs.readFileSync(p))); }
const E = n => EV.indexOf(n);
const out = [];
const pr = (c, N) => c > 0 ? c / N : 3 / N;
const fmt = x => x >= 100 ? x.toExponential(1) : x >= 10 ? x.toFixed(0) : x.toFixed(2);
// --- K4 sous le hasard
const k4 = obs[0]; const N0 = nul.uniforme.N, NM = nul.melanges.N;
out.push(`Familles simulées : ${fams.length} ; hasard uniforme N=${N0} ; mélanges de K4 N=${NM}`);
out.push(`K4 : d=${k4.st[9]} m7=${k4.st[10]} S1=${k4.st[0]} S1tous=${k4.st[1]} S2=${k4.st[2]} S3=${k4.st[3]} S3max=${k4.st[4]} S4=${k4.st[5]} S4b=${k4.st[6]} S5=${k4.st[7]} S6=${k4.st[8]}`);
out.push('P0 (uniforme) et P(mélanges) de chaque événement pour K4 :');
for (let k = 0; k < NE; k++) out.push(`  ${EV[k].padEnd(7)} uniforme ${(nul.uniforme.counts[k] / N0).toExponential(3)} (${nul.uniforme.counts[k]})   melanges ${(nul.melanges.counts[k] / NM).toExponential(3)} (${nul.melanges.counts[k]})`);
// --- LR pour K4
const rows = [];
for (const F of fams) {
  const c = F.counts.slice(0, NE), N = F.N, u = nul.uniforme.counts;
  const lr = k => pr(c[k], N) / pr(u[k], N0);
  const lrm = k => pr(c[k], N) / pr(nul.melanges.counts[k], NM);
  const LRJ = lr(E('JA')) * lr(E('JB')), LRJm = lrm(E('JA')) * lrm(E('JB'));
  const five = ['S1', 'S2', 'S3', 'S4', 'S5'].map(n => lr(E(n)));
  rows.push({ name: F.name, excl: F.excl, c, N, LRJ, LRJm, five, lrAll: EV.map((_, k) => lr(k)), up: k => c[k] === 0,
    ok: LRJ >= 100 && five.filter(x => x >= 3).length >= 3 });
}
rows.sort((a, b) => b.LRJ - a.LRJ);
out.push('\nK4 : sous-familles triées par LR(J) = LR(JA) x LR(JB) contre le hasard uniforme (< = compte nul, borne 3/N)');
out.push(['famille', 'exclue ?', ...EV.map(e => 'LR ' + e), 'LR(J)', 'LR(J) vs melanges', 'J direct (compte)', 'seuil'].join('\t'));
for (const r of rows) out.push([r.name, r.excl, ...r.lrAll.map((x, k) => (r.c[k] === 0 ? '<' : '') + fmt(x)), fmt(r.LRJ), fmt(r.LRJm), r.c[E('J')], r.ok ? 'OUI' : 'non'].join('\t'));
// --- remarque : clé Beaufort std « texte » et motif K?KKK
out.push('\nP_F(S3 >= 22), P_F(S6 = motif K?KKK), P_F(S3>=22 et S6) — tirés des comptes (S6 et S3 conjoints non comptés : produit indicatif)');
for (const r of rows) out.push(`  ${r.name.padEnd(42)} S3 ${(r.c[E('S3')] / r.N).toExponential(2)}  S6 ${(r.c[E('S6')] / r.N).toExponential(2)}  S1S3S4 ${r.c[E('S1S3S4')]}`);
// --- témoins
out.push('\nTémoins plantés : rang de la famille plantée parmi ' + fams.length + ' (tri sur P_F(JA)*P_F(JB))');
for (const [nm] of CTRL) {
  const ranks = [], lrs = [];
  obs.forEach((o, oi) => { if (o.fam !== nm) return;
    const sc = fams.map(F => { const c = F.counts, b = oi * NE; const p = k => (c[b + k] || 0.5) / F.N; return { name: F.name, s: p(E('JA')) * p(E('JB')) }; });
    const u = nul.uniforme.counts, b = oi * NE; const p0 = k => (u[b + k] || 0.5) / N0;
    sc.sort((x, y) => y.s - x.s); const own = sc.findIndex(x => x.name === nm); ranks.push(own + 1);
    lrs.push(sc[own].s / (p0(E('JA')) * p0(E('JB')))); });
  ranks.sort((a, b) => a - b); lrs.sort((a, b) => a - b);
  out.push(`  ${nm.padEnd(40)} rangs ${ranks.join(',')} ; médiane ${ranks[ranks.length >> 1]} ; LR(J) médian de la famille plantée ${fmt(lrs[lrs.length >> 1])}`);
}
fs.writeFileSync(path.join(__dirname, 'analyse2.txt'), out.join('\n') + '\n');
console.log(out.slice(0, 20).join('\n'));
