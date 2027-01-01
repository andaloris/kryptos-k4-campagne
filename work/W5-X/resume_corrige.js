// W5-X (E27) : resume CORRIGE du test 1, par la session principale (18/12/2026).
// Usage : node resume_corrige.js > p1_resume_corrige.txt   (lecture seule des comptes bruts ; aucun calcul sur K4)
// Pourquoi : analyse_p1.js (14/12) decoupait chaque famille par split(',') sans retirer l'element vide de tete. Le programme
//   t1.cs ecrit les familles 1 a 5 avec une virgule en tete (",0,0,...") : pour ces cinq familles, la valeur lue a la
//   periode p etait donc celle de la periode p-1 (et 0 a p = 1). Seule la famille 0 (decimations mod 97) etait juste.
//   Trouve le 18/12 par la regression de W18-C (une cellule de K4 coherente a p = 10 sur les colonnes, la ou E27 disait 0).
// Entrees : p1_k4.txt (2 lignes : masque injectif, puis sans injectivite), p1_sh.txt (200 melanges : id, injectif, sans).
// Sortie : meme tableau que p1_resume.txt, juste cette fois, avec l'ancien chiffre de K4 a cote, puis le detail par famille.
'use strict';
const fs = require('fs'), path = require('path');
const NF = 6, PM = 48, FAM = ['F1 affine97', 'F2 mod98', 'F3 mod99', 'F4 rot simple', 'F5 rot double', 'F6 colonnes w2-7'];
const NEN = [9312, 12070, 23244, 302, 68678, 23448], tot = NEN.reduce((a, b) => a + b, 0) * 4;
const juste = s => s.trim().split(';').filter(x => x.length).map(f => f.split(',').filter(x => x !== '').map(Number));
const faux = s => s.trim().split(';').filter(x => x.length).map(f => f.split(',').map(Number)); // l'ancienne lecture
const k = fs.readFileSync(path.join(__dirname, 'p1_k4.txt'), 'utf8').trim().split('\n');
const sh = fs.readFileSync(path.join(__dirname, 'p1_sh.txt'), 'utf8').trim().split('\n').map(l => l.split('\t'));
const k4 = juste(k[0]), k4faux = faux(k[0]), shi = sh.map(f => juste(f[1]));
for (const a of [k4, ...shi]) { if (a.length !== NF) throw new Error('familles'); for (const f of a) if (f.length !== PM) throw new Error('periodes : ' + f.length); }
const som = (a, p) => { let s = 0; for (let f = 0; f < NF; f++) s += a[f][p - 1]; return s; };
console.log('E27, test 1, resume corrige -- ' + new Date().toLocaleString('fr-FR'));
console.log('melanges : ' + shi.length + ' ; systemes par periode : ' + tot);
console.log('');
console.log('== masque injectif ==');
console.log('p | K4 | K4 dans l\'ancien resume | moy. melanges | min | max | melanges >= K4 | fraction moy. | testable (< 20 %)');
const testables = [];
for (let p = 1; p <= PM; p++) { const v = shi.map(s => som(s, p)), mean = v.reduce((a, b) => a + b, 0) / v.length, kk = som(k4, p), frac = mean / tot; if (frac < 0.20) testables.push(p);
  console.log(p + ' | ' + kk + ' | ' + som(k4faux, p) + ' | ' + mean.toFixed(1) + ' | ' + Math.min(...v) + ' | ' + Math.max(...v) + ' | ' + v.filter(x => x >= kk).length + '/' + v.length + ' | ' + frac.toFixed(3) + ' | ' + (frac < 0.20 ? 'oui' : 'NON')); }
console.log('');
console.log('periodes testables : ' + testables.join(','));
console.log('');
console.log('Par famille, periodes 8 a 14 : K4 / moyenne des melanges / maximum / melanges >= K4');
for (let f = 0; f < NF; f++) { const row = []; for (let p = 8; p <= 14; p++) { const v = shi.map(s => s[f][p - 1]), m = v.reduce((a, b) => a + b, 0) / v.length; row.push('p' + p + ' ' + k4[f][p - 1] + ' / ' + m.toFixed(2) + ' / ' + Math.max(...v) + ' / ' + v.filter(x => x >= k4[f][p - 1]).length); } console.log(FAM[f] + ' (' + NEN[f] * 4 + ' systemes) : ' + row.join(' ; ')); }
