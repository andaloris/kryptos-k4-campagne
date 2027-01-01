// work/W23-V/patch_w23c.js : session principale, vague 23. Retouche de verif_w23c.js : 3e argument facultatif = fichier
// de textes (id<TAB>texte) a la place de work/W13-K/textes_nul.txt, pour etalonner un compte sur plus de melanges.
// Avec ce fichier, la comparaison au sous-agent est sautee. Sans lui, rien ne change.
// Usage : node work/W23-V/patch_w23c.js   (refuse si deja applique ; copie d'origine : verif_w23c_v1.js)
'use strict';
const fs = require('fs'), f = 'work/W23-V/verif_w23c.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('FTX')) { console.error('deja applique'); process.exit(1); }
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('repere absent ou multiple : ' + a.slice(0, 60)); s = s.replace(a, b); };
fs.writeFileSync('work/W23-V/verif_w23c_v1.js', s);
rep("const TEXTES = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8')", "const FTX = process.argv[4] || '';\nconst TEXTES = fs.readFileSync(FTX || 'work/W13-K/textes_nul.txt', 'utf8')");
rep("if (POS.length !== 24 || TEXTES.length !== 21 || TEXTES[0] !== J.K4) throw new Error('donnees');", "if (POS.length !== 24 || (!FTX && TEXTES.length !== 21) || TEXTES[0] !== J.K4) throw new Error('donnees');");
rep("const f = 'work/W23-C/res/k4_' + lot + '_comptes.tsv'; if (!fs.existsSync(f)) {", "const f = 'work/W23-C/res/k4_' + lot + '_comptes.tsv'; if (FTX) return; if (!fs.existsSync(f)) {");
rep("// Usage   : node work/W23-V/verif_w23c.js <lots, ex. C1,C2,C3,C4,C5> [prefixe, defaut work/W23-V/w23c]", "// Usage   : node work/W23-V/verif_w23c.js <lots, ex. C1,C2,C3,C4,C5> [prefixe, defaut work/W23-V/w23c] [fichier de textes, K4 en premier]");
fs.writeFileSync(f, s); console.log('verif_w23c.js retouche');
