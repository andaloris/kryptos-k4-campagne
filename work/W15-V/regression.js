// W15-V regression.js : REGRESSION sans cle courante (R nul). Le solveur de lib15.js doit redonner E39 (W9-E, paires.js) pour K4, jeu de base,
//   quatre flux a meme tableau (STD diff/somme, KRY diff/somme), couples 2 <= p1 <= p2 <= 26, K4 contre les 200 melanges.
// Compare couple par couple : (1) cases ou K4 est coherent (work/W9-E/paires_k4.tsv : verifications, melanges coherents sur 200) ;
//   (2) les paires declarees avant calcul par W9-E (work/W9-E/paires_resume.txt) a meme tableau dans la portee : verifications, K4, melanges.
// Entrees : W6-F/melanges.txt, W9-E/paires_k4.tsv, W9-E/paires_resume.txt. Sortie : regression_out.txt. Usage : node regression.js
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib15.js');
const textes = L.lireTexte(path.join(__dirname, '..', 'W6-F', 'melanges.txt')).slice(0, 201);
if (textes[0] !== L.J.K4) throw new Error('ligne 1 != K4');
const cr = L.cribsDuJeu(L.J.sets[0]);
const NOMS = { 'STD=STD difference': 0, 'STD=STD somme': 1, 'KRY=KRY difference': 2, 'KRY=KRY somme': 3 };
const mine = new Map(); // cle "f|p1|p2" -> {checks, k4, mel}
let cellulesK4 = 0, cellulesMel = 0;
for (const [p1, p2] of L.couples(2, 26)) {
  const P = L.prep(cr, p1, p2); if (P.checks === 0) continue;
  const res = L.runCell(P, textes, null, 1);
  for (let f = 0; f < 4; f++) {
    let k4 = 0, mel = 0;
    // comptage par flux : refaire par flux via les hits (cap 1 par texte ne suffit pas) -> recompte direct
    mine.set(f + '|' + p1 + '|' + p2, { checks: P.checks, P, f });
  }
  mine.get('0|' + p1 + '|' + p2).res = res;
}
// recompte par flux : runCell avec cap 1 donne le total ; on separe par flux en relancant chaque flux isole via un masque de texte
// (methode simple : tester chaque flux comme un solveur 1-flux en appelant Dvec directement)
function coherentFlux(P, ct, f) {
  const D = L.Dvec(ct, P.cr, f);
  for (const cy of P.cycles) { let s = 0; for (let k = 0; k < cy.js.length; k++) s += cy.cs[k] * D[cy.js[k]]; if (L.mod26(s) !== 0) return false; }
  return true;
}
const rec = new Map();
for (const [key, v] of mine) {
  const [f, p1, p2] = key.split('|').map(Number);
  let k4 = coherentFlux(v.P, textes[0], f) ? 1 : 0, mel = 0;
  for (let t = 1; t < 201; t++) if (coherentFlux(v.P, textes[t], f)) mel++;
  rec.set(key, { checks: v.checks, k4, mel });
  if (k4) cellulesK4++; cellulesMel += mel;
}
// controle croise : le total de runCell (4 flux) = somme des comptages par flux
let incoh = 0;
for (const [key, v] of mine) if (v.res) { const [, p1, p2] = key.split('|').map(Number); for (let t = 0; t < 201; t++) { let s = 0; for (let f = 0; f < 4; f++) s += coherentFlux(v.P, textes[t], f) ? 1 : 0; if (s !== v.res.counts[t]) incoh++; } }
const out = []; let ok = true;
// (1) cases K4-coherentes de E39 dans la portee
const tsv = fs.readFileSync(path.join(__dirname, '..', 'W9-E', 'paires_k4.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
const e39 = tsv.filter(r => r[0] === '0' && r[1] in NOMS && +r[2] <= +r[3] && +r[3] <= 26 && +r[2] >= 2);
out.push('E39 (paires_k4.tsv), jeu de base, meme tableau, 2 <= p1 <= p2 <= 26, K4 coherent : ' + e39.length + ' case(s)');
for (const r of e39) {
  const m = rec.get(NOMS[r[1]] + '|' + r[2] + '|' + r[3]);
  const bon = m && m.k4 === 1 && m.checks === +r[4] && m.mel === +r[6];
  if (!bon) ok = false;
  out.push('  ' + r[1] + ' (' + r[2] + ',' + r[3] + ') E39 : ' + r[4] + ' verif, melanges ' + r[6] + '/200 ; ici : ' + (m ? m.checks + ' verif, K4 ' + (m.k4 ? 'coherent' : 'incoherent') + ', melanges ' + m.mel + '/200' : 'absent') + ' -> ' + (bon ? 'IDENTIQUE' : 'DIFFERENT'));
}
let mienK4 = 0, absentsE39 = [];
for (const [key, v] of rec) if (v.k4) { mienK4++; const [f, p1, p2] = key.split('|').map(Number); if (!e39.some(r => NOMS[r[1]] === f && +r[2] === p1 && +r[3] === p2)) absentsE39.push(key); }
out.push('Cases K4-coherentes trouvees ici : ' + mienK4 + ' (E39 : ' + e39.length + ') ; cases ici et pas dans E39 : ' + absentsE39.length + (absentsE39.length ? ' ' + absentsE39.join(' ') : ''));
if (absentsE39.length) ok = false;
// (2) paires declarees
const lignes = fs.readFileSync(path.join(__dirname, '..', 'W9-E', 'paires_resume.txt'), 'utf8').split(/\r?\n/);
let nDecl = 0;
for (const l of lignes) {
  const m = l.match(/^\s+(STD=STD difference|STD=STD somme|KRY=KRY difference|KRY=KRY somme) \((\d+),(\d+)\) : (\d+) verifications ; K4 (\w+) ; melanges coherents (\d+)\/200/);
  if (!m) continue; const p1 = +m[2], p2 = +m[3]; if (p1 < 2 || p2 > 26 || p1 > p2) continue;
  const mm = rec.get(NOMS[m[1]] + '|' + p1 + '|' + p2); nDecl++;
  const bon = mm && mm.checks === +m[4] && (mm.k4 ? 'COHERENT' : 'incoherent') === m[5] && mm.mel === +m[6]; if (!bon) ok = false;
  out.push('  declaree ' + m[1] + ' (' + p1 + ',' + p2 + ') E39 : ' + m[4] + ' verif, K4 ' + m[5] + ', melanges ' + m[6] + '/200 ; ici : ' + (mm ? mm.checks + ' verif, K4 ' + (mm.k4 ? 'COHERENT' : 'incoherent') + ', melanges ' + mm.mel + '/200' : 'absent') + ' -> ' + (bon ? 'IDENTIQUE' : 'DIFFERENT'));
}
out.push('Paires declarees comparees : ' + nDecl + ' ; controle interne runCell/par flux, desaccords : ' + incoh);
if (incoh) ok = false;
// bilan par nombre de verifications (K4 et melanges, toutes cases meme tableau, p <= 26)
const b = {};
for (const v of rec.values()) { const c = Math.min(v.checks, 6); b[c] = b[c] || { cases: 0, k4: 0, mel: 0 }; b[c].cases++; b[c].k4 += v.k4; b[c].mel += v.mel; }
out.push('Bilan (meme tableau, 2 <= p1 <= p2 <= 26, tous ppcm) : verifications / cases / K4 coherent / melanges (moyenne par melange)');
for (const c of Object.keys(b).map(Number).sort((x, y) => x - y)) out.push('  ' + (c === 6 ? '6 et plus' : c) + '\t' + b[c].cases + '\t' + b[c].k4 + '\t' + (b[c].mel / 200).toFixed(2));
out.push(ok ? 'REGRESSION : le solveur redonne E39 (cases K4-coherentes, verifications, melanges, paires declarees).' : 'REGRESSION : ECART avec E39, voir plus haut.');
fs.writeFileSync(path.join(__dirname, 'regression_out.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
