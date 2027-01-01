// W19-B : controle par la session principale (18/12) de la lecture des comptes de B1.
// Usage : node verif_principale_pouvoir.js > verif_principale_pouvoir.txt   (instantane, aucun calcul sur K4)
// Entree : run_b1.tsv (valeurs deja recomptees a part, 32 256 identiques : voir verif_principale.txt).
// Ce que ca fait : (1) recalcule ici le nombre de digrammes utilisables de chaque cellule B1 (digrammes des mots
//   connus dont les deux positions sont >= L) et le compare a la colonne ncons du sous-agent ; (2) pour chaque texte
//   pris a son tour comme texte « focal », compte les cellules ou il est coherent alors qu'au plus 1 des 20 autres
//   l'est (meme definition pour K4 et pour chaque melange : pas d'effet de selection), a >= 1 digramme puis a >= 8 ;
//   (3) liste les cellules de K4 de ce type, avec le nombre de digrammes et le nombre de melanges coherents.
'use strict';
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'run_b1.tsv'), 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => x.split('\t')), ent = L[0].slice(2), rows = L.slice(1);
const connu = i => (i >= 21 && i <= 33) || (i >= 63 && i <= 73);
let okN = 0, koN = 0; const nd = [];
for (const r of rows) { const Lg = +r[0].match(/L=(\d+)/)[1], o = +r[0].match(/ph=(\d)/)[1]; let n = 0; for (let i = o; i + 1 < 97; i += 2) if (connu(i) && connu(i + 1) && i >= Lg) n++; nd.push(n); if (n === +r[1]) okN++; else koN++; }
console.log('Nombre de digrammes par cellule : ' + okN + ' identiques au sous-agent, ' + koN + ' ecart(s) ; cellules a 0 digramme : ' + nd.filter(x => x === 0).length);
for (const seuil of [1, 8]) { const res = [];
  for (let f = 0; f < 21; f++) { let c = 0; rows.forEach((r, k) => { if (nd[k] < seuil || parseInt(r[2 + f], 10) < 1) return; let autres = 0; for (let t = 0; t < 21; t++) if (t !== f && parseInt(r[2 + t], 10) > 0) autres++; if (autres <= 1) c++; }); res.push(c); }
  const m = res.slice(1), tri = m.slice().sort((a, b) => a - b);
  console.log('Seuil >= ' + seuil + ' digramme(s), cellules ou le texte focal est coherent et au plus 1 des 20 autres : ' + ent.map((id, i) => id + ':' + res[i]).join(' '));
  console.log('  K4 = ' + res[0] + ' ; melanges min ' + tri[0] + ', mediane ' + tri[10] + ', max ' + tri[19] + ' ; melanges >= K4 : ' + m.filter(x => x >= res[0]).length + '/20'); }
console.log('Cellules de K4 (coherent, au plus 1 melange coherent, >= 1 digramme) :');
rows.forEach((r, k) => { if (nd[k] < 1 || parseInt(r[2], 10) < 1) return; let a = 0; for (let t = 1; t < 21; t++) if (parseInt(r[2 + t], 10) > 0) a++; if (a <= 1) console.log('  ' + r[0] + ' : ' + nd[k] + ' digrammes, ' + a + ' melange(s) coherent(s)'); });
const fort = rows.filter((r, k) => nd[k] >= 8); console.log('Cellules a >= 8 digrammes : ' + fort.length + ' ; K4 coherent dans ' + fort.filter(r => parseInt(r[2], 10) > 0).length + ' ; melanges coherents par texte : ' + ent.slice(1).map((id, i) => fort.filter(r => parseInt(r[3 + i], 10) > 0).length).join(' '));
