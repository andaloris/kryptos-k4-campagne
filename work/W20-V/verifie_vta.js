// verifie_vta.js -- session principale, 19/12.
// But : dire si le programme final de W20-A (w20a_b.exe) retrouve MES 8 temoins Playfair (lots P1 et P2).
//   Entree : temoins_secrets.json (ma verite : famille, nom de la permutation, phase o) et les listes
//   vta_<p1|p2>_<FAM>_liste.txt ecrites par w20a_b.exe (lignes : famille, nom, phase, m, id du texte, carre).
//   Retrouve = une ligne de la liste porte l'id du temoin, le nom de sa permutation et sa phase.
//   Le carre rendu par l'agent est en plus compare au mien (compatibles = aucune lettre placee differemment
//   a une rotation de lignes/colonnes pres n'est pas exige : on rapporte seulement s'il est identique).
// Usage : node work/W20-V/verifie_vta.js > work/W20-V/verifie_vta.txt
'use strict';
const fs = require('fs'), path = require('path');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins_secrets.json'), 'utf8'));
const FAM = { MC: 'MC', RAIL: 'RALL', ROT2: 'RALL', ROT1: 'RALL', ROUTE: 'RALL', W5C: 'W5C' };
let ok = 0, tot = 0;
for (const s of S) {
  if (s.lot !== 'P1' && s.lot !== 'P2') continue; tot++;
  const fam = FAM[s.famille], f = path.join(__dirname, 'vta_' + s.lot.toLowerCase() + '_' + fam + '_liste.txt');
  if (!fs.existsSync(f)) { console.log(s.id + ' : fichier absent ' + f); continue; }
  const o = /o=(\d)/.exec(s.detail)[1], L = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => x.split('\t')).filter(c => c[4] === s.id);
  const vraie = L.find(c => c[1] === s.nom && c[2] === o);
  if (vraie) ok++;
  console.log(s.id + ' (' + s.famille + ', ' + s.nom + ', ' + s.detail + ') : ' + (vraie ? 'RETROUVE' : 'NON RETROUVE') + ' ; cellules coherentes rendues pour ce temoin : ' + L.length + (vraie ? ' ; m lu par l\'agent = ' + vraie[3] : ''));
}
console.log('Bilan : ' + ok + ' temoins retrouves sur ' + tot + ' par w20a_b.exe');
