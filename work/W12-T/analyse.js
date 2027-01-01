// W12-T analyse.js : synthese des calculs sur K4 + 20 melanges (lots A et B) -> resultats_calc.md
// Usage   : node analyse.js
// Entrees : kA_resume.tsv kA_cnt.tsv kA_cand.tsv ; kB1_*, kB2_* (memes noms)
// Sortie  : resultats_calc.md (tableaux : comptes de systemes coherents par nombre de verifications, meilleures notes,
//           rang de K4 parmi les 21 textes, paires designees, test d'alerte)
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
const rd = f => { const p = path.join(here, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(x => x.split('\t')) : []; };
const out = [];
const rank = (vals, id) => { const v = vals[id]; let g = 0, e = 0; for (const k in vals) { if (vals[k] > v) g++; else if (vals[k] === v && k !== id) e++; } return (1 + g) + (e ? ' (ex aequo avec ' + e + ')' : ''); };

// ---------------- lot A ----------------
const resA = rd('kA_resume.tsv'), cntA = rd('kA_cnt.tsv'), candA = rd('kA_cand.tsv');
out.push('# Lot A : K4 et 20 melanges\n');
out.push('texte | coh>=3 jeu0 | coh>=3 27 jeux | coh 1-2 verifs jeu0 | meilleure note jeu0 | meilleure note 27 jeux');
out.push('--- | --- | --- | --- | --- | ---');
const c3 = {}, c3a = {}, bn = {}, bna = {};
for (const r of resA) { c3[r[0]] = +r[1]; c3a[r[0]] = +r[2]; bn[r[0]] = +r[4]; bna[r[0]] = +r[5]; out.push([r[0], r[1], r[2], r[3], r[4], r[5]].join(' | ')); }
out.push('\nRang de K4 parmi ' + resA.length + ' textes (1 = le plus haut) : coh>=3 jeu0 : ' + rank(c3, 'K4') + ' ; coh>=3 27 jeux : ' + rank(c3a, 'K4') + ' ; meilleure note jeu0 : ' + rank(bn, 'K4') + ' ; meilleure note 27 jeux : ' + rank(bna, 'K4'));
const best0 = Math.max.apply(null, resA.filter(r => r[0] !== 'K4').map(r => +r[4]));
out.push('Meilleure note jeu0 de K4 : ' + bn['K4'] + ' ; des 20 melanges : ' + best0.toFixed(3) + ' ; seuil d\'alerte -5.2');
out.push('ALERTE lot A : ' + ((bn['K4'] > -5.2 && bn['K4'] > best0) ? 'OUI' : 'non'));

// verifications maximales coherentes (jeu 0) par texte, et distribution
const mx = {}, hist = {};
for (const r of cntA) { if (r[1] !== '0') continue; const t = r[0], ch = +r[6], n = +r[7]; mx[t] = Math.max(mx[t] || 0, ch); hist[t] = hist[t] || {}; hist[t][ch] = (hist[t][ch] || 0) + n; }
out.push('\nJeu de base : verifications maximales d\'un systeme coherent : K4 = ' + mx['K4'] + ' ; melanges : ' + resA.filter(r => r[0] !== 'K4').map(r => mx[r[0]] || 0).join(' '));
out.push('Histogramme K4 (verifs:nb coherents), jeu 0 : ' + Object.keys(hist['K4'] || {}).sort((a, b) => a - b).map(k => k + ':' + hist['K4'][k]).join(' '));
const hm = {}; for (const r of resA) if (r[0] !== 'K4') for (const k in (hist[r[0]] || {})) hm[k] = (hm[k] || 0) + hist[r[0]][k] / 20;
out.push('Histogramme moyen des 20 melanges : ' + Object.keys(hm).sort((a, b) => a - b).map(k => k + ':' + hm[k].toFixed(1)).join(' '));

// paires designees : classe 1 (largeur 7) x periodes 19,20,21,38 ; classe 2 (decimations)
out.push('\n## Paires designees (jeu de base) : nb de systemes coherents a verifs >= 3 par classe et periode');
out.push('texte | w7 x 19 | w7 x 20 | w7 x 21 | w7 x 38 | w7 toutes periodes | decimations 19/38/59/78, toutes periodes');
out.push('--- | --- | --- | --- | --- | --- | ---');
for (const r of resA) {
  const t = r[0]; const f = (cl, Ls) => { let s = 0; for (const x of cntA) if (x[0] === t && x[1] === '0' && +x[5] === cl && +x[6] >= 3 && (!Ls || Ls.indexOf(+x[4]) >= 0)) s += +x[7]; return s; };
  out.push([t, f(1, [19]), f(1, [20]), f(1, [21]), f(1, [38]), f(1), f(2)].join(' | '));
}
out.push('\nCandidates de K4 dans les paires designees (jeu 0, classe 1, periodes 19/20/21/38) avec la plus haute verification :');
const dk = candA.filter(c => c[0] === 'K4' && c[1] === '0' && c[6] === '1' && [19, 20, 21, 38].indexOf(+c[4]) >= 0).sort((a, b) => +b[5] - +a[5]).slice(0, 8);
for (const c of dk) out.push('  ' + c.slice(2, 12).join(' | '));
out.push('Meilleures candidates K4, jeu 0 (note) :');
for (const c of candA.filter(c => c[0] === 'K4' && c[1] === '0').sort((a, b) => +b[8] - +a[8]).slice(0, 5)) out.push('  ' + c.slice(2, 12).join(' | '));
out.push('Meilleures candidates K4, 27 jeux (note) :');
for (const c of candA.filter(c => c[0] === 'K4').sort((a, b) => +b[8] - +a[8]).slice(0, 5)) out.push('  jeu ' + c[1] + ' | ' + c.slice(2, 12).join(' | '));

// ---------------- lot B ----------------
const resB = rd('kB1_resume.tsv').concat(rd('kB2_resume.tsv')), cntB = rd('kB1_cnt.tsv').concat(rd('kB2_cnt.tsv')), candB = rd('kB1_cand.tsv').concat(rd('kB2_cand.tsv'));
out.push('\n# Lot B : K4 et 20 melanges (periodes 7, 14, 19, 20, 21 ; w7 ; jeu de base)\n');
out.push('texte | coh>=3 | verifs max | meilleure note | description');
out.push('--- | --- | --- | --- | ---');
const bc3 = {}, bbn = {}, bmx = {};
for (const r of cntB) { const t = r[0], ch = +r[4]; bmx[t] = Math.max(bmx[t] || 0, ch); }
for (const r of resB) { bc3[r[0]] = +r[1]; bbn[r[0]] = +r[2]; out.push([r[0], r[1], bmx[r[0]] || 0, r[2], r[3]].join(' | ')); }
if (resB.length) {
  out.push('\nRang de K4 parmi ' + resB.length + ' textes : coh>=3 : ' + rank(bc3, 'K4') + ' ; meilleure note : ' + rank(bbn, 'K4'));
  const bb0 = Math.max.apply(null, resB.filter(r => r[0] !== 'K4').map(r => +r[2]));
  out.push('Meilleure note K4 : ' + bbn['K4'] + ' ; des melanges : ' + bb0.toFixed(3) + ' ; ALERTE lot B : ' + ((bbn['K4'] > -5.2 && bbn['K4'] > bb0) ? 'OUI' : 'non'));
  const hb = {}; for (const r of cntB) { const t = r[0] === 'K4' ? 'K4' : 'M'; hb[t] = hb[t] || {}; hb[t][+r[4]] = (hb[t][+r[4]] || 0) + +r[5]; }
  out.push('Histogramme K4 (verifs:nb coherents) : ' + Object.keys(hb['K4'] || {}).sort((a, b) => a - b).map(k => k + ':' + hb['K4'][k]).join(' '));
  out.push('Histogramme moyen des melanges : ' + Object.keys(hb['M'] || {}).sort((a, b) => a - b).map(k => k + ':' + (hb['M'][k] / 20).toFixed(1)).join(' '));
  out.push('Meilleures candidates K4 lot B :');
  for (const c of candB.filter(c => c[0] === 'K4').sort((a, b) => +b[6] - +a[6]).slice(0, 5)) out.push('  ' + c.slice(1, 10).join(' | '));
  out.push('Candidates K4 de verifs maximale :');
  for (const c of candB.filter(c => c[0] === 'K4').sort((a, b) => +b[4] - +a[4]).slice(0, 5)) out.push('  ' + c.slice(1, 10).join(' | '));
}
fs.writeFileSync(path.join(here, 'resultats_calc.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
