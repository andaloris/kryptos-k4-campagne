// work/W23-V/patch_w23b_w5c.js : session principale, vague 23. Retouche de verif_w23b.js : avec la variable
// d'environnement W23B_FAMILLE=w5c, les groupes sont ceux de la famille W5-C elle-meme (decimations, colonnes de largeur
// 2 a 8, regenerees ici) au lieu des listes route/rail/rot, sans rien ecarter. Sert a refermer le trou de E55 (Hill 3x3
// + transposition W5-C apres Hill : la signature des groupes ne couvrait pas les positions 19, 35, 61 et 75).
// Sans la variable, rien ne change. Copie avant retouche : verif_w23b_v1.js.   Usage : node work/W23-V/patch_w23b_w5c.js
'use strict';
const fs = require('fs'), f = 'work/W23-V/verif_w23b.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('W23B_FAMILLE')) { console.error('deja applique'); process.exit(1); }
fs.writeFileSync('work/W23-V/verif_w23b_v1.js', s);
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('repere absent ou multiple : ' + a.slice(0, 50)); s = s.replace(a, b); };
rep("const excl = new Set();\nif (mode === 'a') {", "const FAM = process.env.W23B_FAMILLE || '', excl = new Set(), W5C = [];\nconst garde = (T, d) => { if (FAM === 'w5c') W5C.push({ d, T }); else excl.add(sig(T)); };\nif (mode === 'a' || FAM === 'w5c') {");
rep("T[i] = (a * i + b) % N; excl.add(sig(T)); }", "T[i] = (a * i + b) % N; garde(T, 'decimation a=' + a + ' b=' + b); }");
rep("excl.add(sig(T)); excl.add(sig(inverse(T))); } }", "const d = 'colonnes w=' + w + ' ordre=' + ord.join('') + ' sens=' + sens; garde(T, d + ' direct'); garde(inverse(T), d + ' inverse'); } }");
rep("for (const f of FICH) for (const ln of", "if (FAM === 'w5c') for (const { d, T } of W5C) { lues++; const s = sig(T); if (vus.has(s)) continue; vus.add(s); G.push({ d, T, s }); }\nelse for (const f of FICH) for (const ln of");
rep("fs.writeFileSync(PRE + '_' + LOT + '.txt', log);", "fs.writeFileSync(PRE + '_' + LOT + '.txt', log.replace('-- ', (FAM ? 'famille ' + FAM + ' ' : '') + '-- '));");
fs.writeFileSync(f, s); console.log('verif_w23b.js retouche');
