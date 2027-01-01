// work/W23-V/patch_x1f.js : session principale, vague 23. Retouche de verif_x1f.js : argument facultatif « decalage
// seul » (6e argument) qui restreint le passage a un decalage L et liste alors TOUTES les cellules coherentes (v >= 0),
// pour controler un temoin dont la cellule plantee a moins de 3 verifications. Sans cet argument, rien ne change.
// Usage : node work/W23-V/patch_x1f.js   (refuse si deja applique ; copie d'origine : verif_x1f_v1.js)
'use strict';
const fs = require('fs'), f = 'work/W23-V/verif_x1f.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('LSEUL')) { console.error('deja applique'); process.exit(1); }
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('repere absent ou multiple : ' + a.slice(0, 50)); s = s.replace(a, b); };
fs.writeFileSync('work/W23-V/verif_x1f_v1.js', s);
rep("const [LOT, PRE, T0s, T1s, FTa] = process.argv.slice(2), T0 = parseInt(T0s, 10), T1 = parseInt(T1s, 10), FT = FTa || 'work/W13-K/textes_nul.txt';",
    "const [LOT, PRE, T0s, T1s, FTa, LSa] = process.argv.slice(2), T0 = parseInt(T0s, 10), T1 = parseInt(T1s, 10), FT = FTa && FTa !== '-' ? FTa : 'work/W13-K/textes_nul.txt', LSEUL = parseInt(LSa, 10) || 0, SEUIL = LSEUL ? 0 : 3;");
rep("    for (let L = 1; L <= 96; L++) for (const s of [1, -1]) {", "    for (let L = 1; L <= 96; L++) for (const s of [1, -1]) { if (LSEUL && L !== LSEUL) continue;");
rep("ncoh++; h[v]++; if (v >= 3) cel += [tx.id, tab, L, s, 'AC' + L2, e, v]", "ncoh++; h[v]++; if (v >= SEUIL) cel += [tx.id, tab, L, s, 'AC' + L2, e, v]");
rep("ncoh++; h[v]++; if (v >= 3) cel += [tx.id, tab, L, s, WID[w], e, v]", "ncoh++; h[v]++; if (v >= SEUIL) cel += [tx.id, tab, L, s, WID[w], e, v]");
rep("// Usage   : node work/W23-V/verif_x1f.js <A|Ba|Bb|Bc> <prefixe> <texte debut> <texte fin> [fichier de textes]",
    "// Usage   : node work/W23-V/verif_x1f.js <A|Ba|Bb|Bc> <prefixe> <texte debut> <texte fin> [fichier de textes ou -] [decalage seul]\n//           avec un « decalage seul » L : passage restreint a ce decalage, toutes les cellules coherentes listees.");
fs.writeFileSync(f, s); console.log('verif_x1f.js retouche ; origine gardee dans verif_x1f_v1.js');
