// W19-A : suite de verif_principale_alerte.js (session principale, 18/12). Lecture APRES COUP, a compter comme telle.
// Usage : node verif_principale_groupes.js > verif_principale_groupes.txt   (quelques secondes, lit res_A1.tsv)
// Pourquoi : les cellules du lot A1 ne sont pas independantes. Toutes celles d'un meme reglage d'autocle
//   (decalage L, signe, tableau) partagent le meme texte intermediaire, et une solution 5x5 vaut aussi en 6x6 et 7x7.
//   L'unite honnete est donc le REGLAGE (384 = 96 L x 2 signes x 2 tableaux), pas la cellule.
// Ce que ca fait : pour chaque texte focal (compare aux 20 autres), cellules « seul coherent » a 8 egalites ou plus,
//   regroupees par reglage : nombre de reglages touches, taille des plus gros groupes, part des 3 plus gros.
//   Puis, pour K4, la liste de ses plus gros reglages avec, pour le meme reglage, le compte de chaque melange.
'use strict';
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'res_A1.tsv'), 'utf8').split(/\r?\n/).filter(x => x.startsWith('A1|'));
const NT = 21, G = Array.from({ length: NT }, () => new Map()), Gcoh = Array.from({ length: NT }, () => new Map());
for (const l of L) { const c = l.split('\t'), f = c[0].split('|'), g = f[5] + ' ' + f[6] + ' ' + f[7], E = +c[2]; if (E < 8) continue; let n = 0; const v = []; for (let t = 0; t < NT; t++) { v.push(+c[3 + t] > 0); if (v[t]) n++; }
  for (let t = 0; t < NT; t++) if (v[t]) { Gcoh[t].set(g, (Gcoh[t].get(g) || 0) + 1); if (n === 1) G[t].set(g, (G[t].get(g) || 0) + 1); } }
const nom = t => t === 0 ? 'K4' : 'M' + String(t).padStart(2, '0');
console.log('Cellules « seul coherent » (8 egalites ou plus) regroupees par reglage d\'autocle (L, signe, tableau) :');
const lignes = []; for (let t = 0; t < NT; t++) { const a = [...G[t].entries()].sort((x, y) => y[1] - x[1]), tot = a.reduce((s, x) => s + x[1], 0), top3 = a.slice(0, 3).reduce((s, x) => s + x[1], 0);
  lignes.push({ t, tot, ng: a.length, top: a[0] ? a[0][1] : 0, top3, reste: tot - top3 }); console.log('  ' + nom(t) + ' : ' + tot + ' cellules dans ' + a.length + ' reglages ; plus gros : ' + a.slice(0, 4).map(x => x[0] + ' (' + x[1] + ')').join(', ') + ' ; hors des 3 plus gros : ' + (tot - top3)); }
const rang = (cle) => { const k = lignes[0][cle], m = lignes.slice(1).map(x => x[cle]).sort((a, b) => a - b); return 'K4 ' + k + ' ; melanges min ' + m[0] + ', mediane ' + m[10] + ', max ' + m[19] + ' ; melanges >= K4 : ' + m.filter(x => x >= k).length + '/20'; };
console.log(''); console.log('Nombre de reglages touches : ' + rang('ng')); console.log('Taille du plus gros reglage : ' + rang('top')); console.log('Cellules des 3 plus gros reglages : ' + rang('top3')); console.log('Cellules hors des 3 plus gros reglages : ' + rang('reste'));
console.log(''); console.log('Les 8 plus gros reglages de K4, avec pour chacun : cellules ou K4 est seul coherent | cellules coherentes de K4 dans ce reglage | cellules coherentes de chaque melange dans ce reglage (min, mediane, max)');
for (const [g, n] of [...G[0].entries()].sort((x, y) => y[1] - x[1]).slice(0, 8)) { const m = []; for (let t = 1; t < NT; t++) m.push(Gcoh[t].get(g) || 0); m.sort((a, b) => a - b); console.log('  ' + g + ' : ' + n + ' | ' + (Gcoh[0].get(g) || 0) + ' | ' + m[0] + ', ' + m[10] + ', ' + m[19]); }
