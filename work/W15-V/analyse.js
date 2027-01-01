// W15-V analyse.js : depouille k4_comptes.tsv et k4_lectures.tsv (run_k4.js) selon les criteres de plan.md.
// Sorties : resultats.txt (tout le detail), alertes.txt. Usage : node analyse.js
'use strict';
const fs = require('fs'), path = require('path');
const d = __dirname, nW = 17430, PER = nW * 8;
const lire = f => fs.readFileSync(path.join(d, f), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
const cc = lire('k4_comptes.tsv').map(r => ({ jeu: +r[0], p1: +r[1], p2: +r[2], v: +r[3], c: r.slice(4).map(Number) }));
const lec = lire('k4_lectures.tsv').map(r => ({ jeu: +r[0], p1: +r[1], p2: +r[2], v: +r[3], t: +r[4], w: +r[5], f: +r[6], s: +r[7], fix: +r[8], n: +r[9], m: r[10] === '' ? null : +r[10], ns: +r[11], ms: r[12] === '' ? null : +r[12] }));
const out = [];
const rang = (k4, mel) => { const sup = mel.filter(x => x > k4).length, egal = mel.filter(x => x === k4).length; return (sup + 1) + (egal ? '-' + (sup + 1 + egal) : '') + ' sur 21'; };
function bilan(titre, cells) {
  out.push(titre); out.push('verifs\tcouples\tK4\tmelanges min/moy/max\tattendu hasard (par texte)\trang K4 (1 = le plus de systemes)');
  const niv = [...new Set(cells.map(x => x.v))].sort((a, b) => a - b);
  for (const v of niv) {
    const cs = cells.filter(x => x.v === v), tot = new Array(21).fill(0);
    for (const x of cs) for (let t = 0; t < 21; t++) tot[t] += x.c[t];
    const mel = tot.slice(1), moy = mel.reduce((a, b) => a + b, 0) / 20;
    out.push(v + '\t' + cs.length + '\t' + tot[0] + '\t' + Math.min(...mel) + '/' + moy.toFixed(2) + '/' + Math.max(...mel) + '\t' + (cs.length * PER * Math.pow(26, -v)).toExponential(2) + '\t' + rang(tot[0], mel));
  }
  out.push('');
}
const base = cc.filter(x => x.jeu === 0);
bilan('JEU DE BASE (K4 contre 20 melanges ; couples ppcm > 24 ; par nombre de verifications)', base);
bilan('27 JEUX CUMULES (cases jeu x couple ; par nombre de verifications)', cc);
// couples testables, jeu de base
const test = base.filter(x => x.v >= 6), nonT = base.filter(x => x.v < 6);
const morts = test.filter(x => x.c[0] === 0), vivants = test.filter(x => x.c[0] > 0);
out.push('Jeu de base : couples testables (>= 6 verifications) ' + test.length + ' ; MORTS (K4 sans fenetre coherente) ' + morts.length + ' ; avec au moins un systeme coherent pour K4 : ' + vivants.length);
for (const x of vivants) out.push('  VIVANT (' + x.p1 + ',' + x.p2 + ') verifs ' + x.v + ' K4 ' + x.c[0] + ' melanges ' + x.c.slice(1).join(','));
const nonTcount = 250 - test.length; // y compris les 0 verification (non lances)
out.push('Couples non testables (0 a 5 verifications) : ' + nonTcount + ' dont ' + nonT.length + ' avec 1 a 5 verifications (les autres : 0 verification, coherents d\'office, non lances).');
// toutes les cases >= 6 verifications sur 27 jeux
const t27 = cc.filter(x => x.v >= 6), m27 = t27.filter(x => x.c[0] === 0);
out.push('27 jeux : cases (jeu, couple) a >= 6 verifications ' + t27.length + ' ; K4 sans systeme coherent dans ' + m27.length + ' ; avec systemes dans ' + (t27.length - m27.length));
for (const x of t27.filter(x => x.c[0] > 0)) out.push('  jeu ' + x.jeu + ' (' + x.p1 + ',' + x.p2 + ') verifs ' + x.v + ' K4 ' + x.c[0] + ' melanges (somme) ' + x.c.slice(1).reduce((a, b) => a + b, 0));
// niveaux >= 8
const h8 = cc.filter(x => x.v >= 8), k8 = h8.filter(x => x.c[0] > 0);
let tot8 = new Array(21).fill(0); for (const x of h8) for (let t = 0; t < 21; t++) tot8[t] += x.c[t];
out.push('Systemes coherents a >= 8 verifications (27 jeux, ' + h8.length + ' cases) : K4 ' + tot8[0] + ' ; melanges ' + tot8.slice(1).join(','));
// lectures
out.push('');
out.push('LECTURES DIRECTES (systemes coherents a >= 6 verifications ; fenetres de 4 lettres fixees contenant au moins une lettre hors des 24 connues)');
const par = (f) => { const g = {}; for (const r of lec.filter(f)) (g[r.t] = g[r.t] || []).push(r); return g; };
function lecRes(titre, f) {
  const sel = lec.filter(f); const par_t = new Array(21).fill(0), lis = new Array(21).fill(0), best = new Array(21).fill(null), bests = new Array(21).fill(null);
  for (const r of sel) { par_t[r.t]++; if (r.n >= 30 && r.m !== null) { lis[r.t]++; if (best[r.t] === null || r.m > best[r.t].m) best[r.t] = r; } if (r.ns >= 30 && r.ms !== null && (bests[r.t] === null || r.ms > bests[r.t].ms)) bests[r.t] = r; }
  const bm = Math.max(...best.slice(1).map(x => x ? x.m : -99)), bms = Math.max(...bests.slice(1).map(x => x ? x.ms : -99));
  out.push(titre + ' : systemes lus K4 ' + par_t[0] + ', melanges ' + par_t.slice(1).reduce((a, b) => a + b, 0) + ' ; avec >= 30 fenetres : K4 ' + lis[0] + ', melanges ' + lis.slice(1).reduce((a, b) => a + b, 0));
  out.push('   meilleur K4 (>=1 lettre hors connues) : ' + (best[0] ? best[0].m.toFixed(2) + ' (jeu ' + best[0].jeu + ' (' + best[0].p1 + ',' + best[0].p2 + ') n=' + best[0].n + ')' : 'aucun systeme lisible') + ' ; meilleur melange : ' + (bm > -99 ? bm.toFixed(2) : 'aucun'));
  out.push('   variante stricte (aucune lettre connue) : meilleur K4 ' + (bests[0] ? bests[0].ms.toFixed(2) : 'aucun') + ' ; meilleur melange ' + (bms > -99 ? bms.toFixed(2) : 'aucun'));
  return { k4: best[0] ? best[0].m : null, mel: bm };
}
const r0 = lecRes('Jeu de base', r => r.jeu === 0), rt = lecRes('27 jeux', r => true);
// alertes
const alertes = [];
if (k8.length) for (const x of k8) { const m = x.c.slice(1).reduce((a, b) => a + b, 0); alertes.push('K4 coherent a ' + x.v + ' verifications, jeu ' + x.jeu + ' (' + x.p1 + ',' + x.p2 + '), K4 ' + x.c[0] + ', melanges (somme) ' + m + (m === 0 ? ' : SANS EQUIVALENT' : ' : equivalent chez les melanges')); }
for (const [nom, r] of [['base', r0], ['27 jeux', rt]]) if (r.k4 !== null && r.k4 > -5.2 && r.k4 >= r.mel + 0.3) alertes.push('Lecture K4 ' + nom + ' : ' + r.k4.toFixed(2) + ' contre meilleur melange ' + r.mel.toFixed(2));
out.push(''); out.push(alertes.length ? 'ALERTES (a rapporter telles quelles) :' : 'Aucune alerte.'); for (const a of alertes) out.push('  ' + a);
fs.writeFileSync(path.join(d, 'resultats.txt'), out.join('\n') + '\n'); fs.writeFileSync(path.join(d, 'alertes.txt'), (alertes.length ? alertes.join('\n') : 'aucune') + '\n');
console.log(out.join('\n'));
