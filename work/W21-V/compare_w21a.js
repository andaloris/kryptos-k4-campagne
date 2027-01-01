// work/W21-V/compare_w21a.js : session principale, vague 21. Comparaison CELLULE PAR CELLULE des comptes de W21-A
// avec mes recomptages faits a part (verif_d1_a.js, verif_d1_b.js, d2_verif.js).
// Cle de comparaison : (lot, decalage, texte, nombre de verifications) -> nombre de systemes coherents ;
//   pour la cle a retroaction : (modele, texte, transitions) -> reglages coherents (transitions >= 1).
// jeu 25 = delta -1 (lettre en trop), jeu 26 = delta +1 (lettre omise). Une ligne absente d'un cote vaut 0.
// Usage   : node work/W21-V/compare_w21a.js
// Entrees : work/W21-A/res/k4_A3_comptes.tsv, k4_A4_j25_comptes.tsv, k4_A4_j26_comptes.tsv, k4_B6_cnt.tsv, k4_G3_cnt.tsv,
//           k4_G4_cnt.tsv, k4_retro_comptes.tsv ; work/W21-V/d1a_delta{1,-1}_cnt.tsv, d1b_delta{1,-1}_B6G3G4_cnt.tsv, d2_k4_cnt.tsv.
// Sortie  : work/W21-V/compare_w21a.txt
'use strict';
const fs = require('fs');
const lit = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const idTexte = x => /^\d+$/.test(x) ? (x === '0' ? 'K4' : 'M' + String(x).padStart(2, '0')) : x;
const deltaDe = j => j === '25' ? -1 : j === '26' ? 1 : null;
const ag = new Map(), moi = new Map();
const pose = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
// --- agent : A3, A4 (lot, jeu, texte, verifs, coherents)
for (const f of ['k4_A3_comptes.tsv', 'k4_A4_j25_comptes.tsv', 'k4_A4_j26_comptes.tsv']) for (const r of lit('work/W21-A/res/' + f)) { const d = deltaDe(r[1]); if (d === null || !/^\d+$/.test(r[3])) continue; pose(ag, [r[0], d, idTexte(r[2]), +r[3]].join('|'), +r[4]); }
// --- agent : B6, G3, G4 (texte, jeu, lot, n, v1..v24)
for (const lot of ['B6', 'G3', 'G4']) for (const r of lit('work/W21-A/res/k4_' + lot + '_cnt.tsv')) { const d = deltaDe(r[1]); if (d === null || r[2] !== lot) continue; for (let v = 1; v <= 24; v++) { const n = +r[3 + v] || 0; if (n) pose(ag, [lot, d, idTexte(r[0]), v].join('|'), n); } }
// --- moi : (lot, delta, texte, verifs, coherents)
for (const f of ['d1a_delta1_cnt.tsv', 'd1a_delta-1_cnt.tsv', 'd1b_delta1_B6G3G4_cnt.tsv', 'd1b_delta-1_B6G3G4_cnt.tsv']) for (const r of lit('work/W21-V/' + f)) { if (!/^-?\d+$/.test(r[1]) || !/^\d+$/.test(r[3])) continue; pose(moi, [r[0], +r[1], r[2], +r[3]].join('|'), +r[4]); }
// --- retroaction
const agR = new Map(), moiR = new Map();
for (const r of lit('work/W21-A/res/k4_retro_comptes.tsv')) { if (!/^\d+$/.test(r[2]) || +r[2] < 1) continue; pose(agR, [r[0], r[1], +r[2]].join('|'), +r[4]); }
for (const r of lit('work/W21-V/d2_k4_cnt.tsv')) { if (!/^\d+$/.test(r[2]) || +r[2] < 1) continue; pose(moiR, [r[0], r[1], +r[2]].join('|'), +r[5]); }
let out = 'compare_w21a.js -- ' + new Date().toLocaleString('fr-FR') + '\n';
function compare(nom, A, B, groupe) { const cles = new Set([...A.keys(), ...B.keys()]), par = new Map(); let ecarts = [];
  for (const k of cles) { const a = A.get(k) || 0, b = B.get(k) || 0, g = groupe(k); const s = par.get(g) || { n: 0, same: 0, sa: 0, sb: 0 }; s.n++; s.sa += a; s.sb += b; if (a === b) s.same++; else ecarts.push(k + ' agent ' + a + ' moi ' + b); par.set(g, s); }
  out += '\n' + nom + ' : ' + cles.size + ' cellules non nulles comparees, ecarts ' + ecarts.length + '\n';
  for (const [g, s] of [...par.entries()].sort()) out += '  ' + g + ' : ' + s.n + ' cellules, identiques ' + s.same + ' ; sommes agent ' + s.sa + ' moi ' + s.sb + '\n';
  for (const e of ecarts.slice(0, 40)) out += '  ECART ' + e + '\n'; if (ecarts.length > 40) out += '  ... ' + (ecarts.length - 40) + ' autres\n'; return ecarts.length; }
// les lots A (cles libres seules) : tous niveaux ; les lots B6, G3, G4 : comparer au niveau commun (voir plus bas)
const lotDe = k => k.split('|')[0], sousEns = (M, lots, vmin) => new Map([...M.entries()].filter(([k]) => lots.includes(lotDe(k)) && +k.split('|')[3] >= vmin));
let tot = 0;
tot += compare('Lots A3, A4 (lettre perdue), tous niveaux de verification', sousEns(ag, ['A3', 'A4'], 1), sousEns(moi, ['A3', 'A4'], 1), k => k.split('|').slice(0, 2).join(' delta '));
tot += compare('Lots B6, G3, G4 (lettre perdue), 6 verifications ou plus', sousEns(ag, ['B6', 'G3', 'G4'], 6), sousEns(moi, ['B6', 'G3', 'G4'], 6), k => k.split('|').slice(0, 2).join(' delta '));
const bas = compare('Lots B6, G3, G4, 1 a 5 verifications (si les deux cotes les comptent)', new Map([...ag.entries()].filter(([k]) => ['B6', 'G3', 'G4'].includes(lotDe(k)) && +k.split('|')[3] < 6)), new Map([...moi.entries()].filter(([k]) => ['B6', 'G3', 'G4'].includes(lotDe(k)) && +k.split('|')[3] < 6)), k => k.split('|').slice(0, 2).join(' delta '));
tot += compare('Cle a retroaction (transitions >= 1)', agR, moiR, k => k.split('|')[0]);
out += '\nECARTS aux niveaux compares des deux cotes (hors 1 a 5 verifications de B6, G3, G4) : ' + tot + ' ; ecarts au niveau 1 a 5 : ' + bas + '\n';
fs.writeFileSync('work/W21-V/compare_w21a.txt', out); process.stdout.write(out);
