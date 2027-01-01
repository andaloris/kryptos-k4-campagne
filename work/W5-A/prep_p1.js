// prep_p1.js -- prepare un dossier de reprise par temoin pour work/W2-P1/p1.exe (E15, E18).
// Lit temoins_E15.json, temoins_E18.json. Ecrit p1_<ID>/cp_*.txt (points de reprise pre-remplis) et lance.cmd (commande exacte).
// Pour un temoin en mode T de largeur >= 15 : toutes les taches (prefixes de 3 colonnes) sont declarees faites SAUF celle du temoin
// (et l'autre sens de lecture est entierement declare fait). Le programme p1.exe n'est pas modifie.
'use strict';
const fs = require('fs');
const all = JSON.parse(fs.readFileSync('temoins_E15.json')).concat(JSON.parse(fs.readFileSync('temoins_E18.json')));
const cmds = [];
for (const wt of all) {
  const dir = 'p1_' + wt.id; fs.mkdirSync(dir, { recursive: true });
  const w = wt.w, m = wt.mode === 'T' ? 0 : 1;
  const prefill = m === 0 && w >= 15;
  if (prefill) {
    const tasks = []; // memes numeros que le programme : prefixes (a,b,c) en ordre lexicographique
    for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) { if (b === a) continue; for (let c = 0; c < w; c++) { if (c === a || c === b) continue; tasks.push([a, b, c].join()); } }
    const mine = tasks.indexOf(wt.ord.slice(0, 3).join());
    for (let d = 0; d < 2; d++) {
      let s = '';
      for (let t = 0; t < tasks.length; t++) if (!(d === wt.dir && t === mine)) s += t + ' 0 0\n';
      fs.writeFileSync(dir + '/cp_w' + w + '_d' + d + '_m0.txt', s);
    }
    console.log(wt.id, 'tache du temoin', mine, '/', tasks.length);
  }
  cmds.push('..\\W2-P1\\p1.exe ct=' + wt.ct + ' mode=' + m + ' run ' + w + ' ' + w + ' 2 ' + dir + ' > ' + dir + '\\log.txt');
}
fs.writeFileSync('lancer_p1.cmd', '@echo off\r\n' + cmds.map(c => c).join('\r\n') + '\r\n');
console.log(cmds.join('\n'));
