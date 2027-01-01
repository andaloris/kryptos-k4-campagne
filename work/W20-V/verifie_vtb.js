// verifie_vtb.js -- session principale, 19/12.
// But : dire si le programme final de W20-B (w20b.exe) retrouve MES 8 temoins bifide/trifide (lots Q1 et Q2).
//   Entree : temoins_secrets.json (ma verite : nom de la permutation, famille F, periode, decalage, sens) et les
//   listes vtb_Q<1|2>_<ensemble>.hits.tsv ecrites par w20b.exe (texte, nom, structure "p|off|enc|dec", famille).
//   Mon sens 0 = enc, 1 = dec (etabli sur les 10 temoins Q3 de l'agent, voir q3_temoins_agent_liste.tsv).
//   Retrouve = une ligne porte l'id du temoin, le nom de sa permutation, sa structure et sa famille.
// Usage : node work/W20-V/verifie_vtb.js > work/W20-V/verifie_vtb.txt
'use strict';
const fs = require('fs'), path = require('path');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins_secrets.json'), 'utf8'));
const ENS = { MC: 'mc', RAIL: 'rall', ROT2: 'rall', ROT1: 'rall', ROUTE: 'rall', W5C: 'w5c8' };
let ok = 0, tot = 0;
for (const s of S) {
  if (s.lot !== 'Q1' && s.lot !== 'Q2') continue; tot++;
  const f = path.join(__dirname, 'vtb_' + s.lot + '_' + ENS[s.famille] + '.hits.tsv');
  if (!fs.existsSync(f)) { console.log(s.id + ' : fichier absent'); continue; }
  const m = /^(\w+)\|per=(\d+)\|off=(\d+)\|sens=(\d)$/.exec(s.detail), st = m[2] + '|' + m[3] + '|' + (m[4] === '0' ? 'enc' : 'dec');
  const L = fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(x => x.trim()).map(x => x.split('\t')).filter(c => c[0] === s.id);
  const vraie = L.find(c => c[1] === s.nom && c[2] === st && c[3] === m[1]);
  if (vraie) ok++;
  console.log(s.id + ' (' + s.nom + ', ' + s.detail + ') : ' + (vraie ? 'RETROUVE' : 'NON RETROUVE') + ' ; lignes coherentes rendues pour ce temoin : ' + L.length);
}
console.log('Bilan : ' + ok + ' temoins retrouves sur ' + tot + ' par w20b.exe');
