// work/W22-V/verif_pf_doubles.js : session principale, vague 22. CONTROLE a part du resultat Playfair de W22-C :
// les 2 cellules Playfair coherentes de la vague 20 (work/W20-V/p3_K4_liste.tsv : cle periodique donnee par un mot,
// retiree APRES un Playfair) ont-elles, dans le texte D = C - k ou k - C, un digramme a lettre doublee ? Un Playfair ne
// sort jamais deux fois la meme lettre dans un digramme (plan de W20-A, ligne 10) : un tel digramme tue la cellule.
// Decoupage : phase 0 = digrammes (0,1),(2,3)... ; phase 1 = (1,2),(3,4)... ; rangs dans le tableau standard.
// Usage : node work/W22-V/verif_pf_doubles.js      Sortie : work/W22-V/verif_pf_doubles.txt
'use strict';
const fs = require('fs'), K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', m = x => ((x % 26) + 26) % 26;
let out = 'verif_pf_doubles.js -- ' + new Date().toLocaleString('fr-FR') + '\n';
for (const l of fs.readFileSync('work/W20-V/p3_K4_liste.tsv', 'utf8').split(/\r?\n/).filter(x => x.trim())) { const f = l.split('\t'), d = f[1].split('|'), mot = f[2], forme = d[2].split('=')[1], ph = +d[4].split('=')[1], tab = d[1].split('=')[1];
  if (tab !== 'std') { out += f[1] + ' : tableau non standard, non traite\n'; continue; }
  let D = ''; for (let i = 0; i < 97; i++) { const c = A.indexOf(K4[i]), k = A.indexOf(mot[i % mot.length]); D += A[m(forme === 'C-k' ? c - k : k - c)]; }
  const dbl = []; for (let s = ph; s + 1 < 97; s += 2) if (D[s] === D[s + 1]) dbl.push(s + '-' + (s + 1) + ' ' + D[s] + D[s + 1]);
  out += f[1] + ' ' + mot + ' : D = ' + D + '\n   digrammes a lettre doublee : ' + (dbl.length ? dbl.join(', ') + ' -> cellule MORTE' : 'aucun') + '\n'; }
fs.writeFileSync('work/W22-V/verif_pf_doubles.txt', out); process.stdout.write(out);
