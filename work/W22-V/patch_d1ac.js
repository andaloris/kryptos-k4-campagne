// work/W22-V/patch_d1ac.js : session principale, vague 22. Retouche de verif_d1_ac.js : 7e argument facultatif « struct »
// = dedoublonnage STRUCTURAL des configurations sur g, convention de W22-B (plan.md, point 3) : une configuration d'un
// flux AC(L) est le vecteur des 24 INDICES GRAVES lus (-1 = inutilisable), pas les lettres ; pour deux flux, le couple
// des deux vecteurs. Sans cet argument rien ne change (dedoublonnage sur les lettres lues aux positions utilisables).
// Usage : node work/W22-V/patch_d1ac.js    (refuse si deja applique ; copie d'origine : verif_d1_ac_v1.js)
'use strict';
const fs = require('fs'), f = 'work/W22-V/verif_d1_ac.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('STRUCT')) { console.error('deja applique'); process.exit(1); }
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('repere absent ou multiple : ' + a.slice(0, 60)); s = s.replace(a, b); };
fs.writeFileSync('work/W22-V/verif_d1_ac_v1.js', s);
rep("const acVec = (t, L, g) => IDX.map(x => cz(t, x - L, g));",
    "const STRUCT = process.argv[7] === 'struct';\nfunction ci(z, g) { if (z < 0) return -1; if (DELTA === 0) return z < N ? z : -1; if (z < g) return z; if (DELTA === 1) return z === g ? -1 : z - 1; return z + 1 < N ? z + 1 : -1; }   // indice GRAVE lu\nconst acIdx = (L, g) => IDX.map(x => ci(x - L, g)).join(',');\nconst acVec = (t, L, g) => IDX.map(x => cz(t, x - L, g));");
rep("let key = mask + '|'; for (let k = 0; k < 24; k++) if (mask >> k & 1) key += (v1 ? v1[k] : '') + '.' + (v2 ? v2[k] : '') + ',';",
    "let key = mask + '|'; if (STRUCT) key = (a1 ? '' : acIdx(L1, g)) + '|' + (lot === 'B1' ? acIdx(L2, g) : ''); else for (let k = 0; k < 24; k++) if (mask >> k & 1) key += (v1 ? v1[k] : '') + '.' + (v2 ? v2[k] : '') + ',';");
rep("let key = mask + '|'; for (let k = 0; k < 24; k++) if (mask >> k & 1) key += v1[k] + ','; if (vus.has(key)) continue;",
    "let key = mask + '|'; if (STRUCT) key = acIdx(L, g); else for (let k = 0; k < 24; k++) if (mask >> k & 1) key += v1[k] + ','; if (vus.has(key)) continue;");
fs.writeFileSync(f, s); console.log('verif_d1_ac.js retouche ; origine gardee dans verif_d1_ac_v1.js');
