// W7-Q : verifie que chaque temoin plante est retrouve sous le BON jeu et pas sous le jeu de base (sauf H3 omise/ajoutee : base attendue).
// Lit : temoins.json, h2_hits_tem.txt, h3_hits_tem.txt (sorties de h2.exe / h3.exe sur temoins_h2.txt / temoins_h3.txt).  Ecrit : verif_temoins_out.txt (et stdout).
// Lancer : node verif_temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8'));
const out = [];
const alphIdx = { STD: 0, STDi: 1, KRY: 2, KRYi: 3 };
let ok = 0, tot = 0;
const h2 = fs.readFileSync(path.join(__dirname, 'h2_hits_tem.txt'), 'utf8').split('\n').filter(x => x).map(l => l.split(' '));
const h3 = fs.readFileSync(path.join(__dirname, 'h3_hits_tem.txt'), 'utf8').split('\n').filter(x => x).map(l => l.split(' '));
T.filter(t => t.famille === 'H2').forEach((t, ci) => {
  tot++;
  const mine = h2.filter(r => +r[0] === ci);
  const rec = mine.filter(r => +r[1] === t.b && +r[2] === t.L && r[3] === t.rule && r[4] === t.primer && +r[5] === alphIdx[t.alph]);
  const sets = new Set(); rec.forEach(r => r[6].split(',').forEach(s => sets.add(+s)));
  const good = sets.has(t.jeu) && !sets.has(0);
  if (good) ok++;
  out.push(t.id + ' (' + t.err + ', b=' + t.b + ' L=' + t.L + ' ' + t.rule + ' ' + t.alph + ') bon jeu ' + t.jeu + ' : jeux ou retrouve = [' + [...sets].join(',') + '] ; base retrouvee: ' + sets.has(0) + ' ; autres touches du chiffre: ' + (mine.length - rec.length) + ' -> ' + (good ? 'RETROUVE' : 'ECHEC'));
});
T.filter(t => t.famille === 'H3').forEach((t, ci) => {
  tot++;
  const rec = h3.filter(r => +r[0] === ci && r[1] === t.wp && r[2] === t.wc && +r[3] === t.dirc);
  const n = h3.filter(r => +r[0] === ci).length;
  let W = 0, D = 0; rec.forEach(r => { W |= parseInt(r[4], 16); D |= parseInt(r[5], 16); });
  const bitW = (W >>> t.jeu) & 1, bitD = (D >>> t.jeu) & 1;
  const hit = t.type === 'W' ? bitW : bitD;
  const base = t.type === 'W' ? (W & 1) : (D & 1);
  let good;
  if (t.err === 'faux') good = hit && !(W & 1) && !(D & 1); else good = hit && base;
  // pour omise/ajoutee : le jeu 25/26 n'existe pas dans H3 ; on attend la base
  if (t.err !== 'faux') good = !!base;
  if (good) ok++;
  out.push(t.id + ' (' + t.err + ', type ' + t.type + ', ' + t.wp + '/' + t.wc + (t.dirc ? ' inv' : '') + ') bon jeu ' + (t.err === 'faux' ? t.jeu : 'base (position-independant)') + ' : W=' + (W >>> 0).toString(16) + ' D=' + (D >>> 0).toString(16) + ' ; touches du chiffre ' + n + ' -> ' + (good ? 'RETROUVE' : 'ECHEC'));
});
out.push('TEMOINS RETROUVES : ' + ok + '/' + tot);
fs.writeFileSync(path.join(__dirname, 'verif_temoins_out.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
