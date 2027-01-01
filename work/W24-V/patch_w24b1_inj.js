// work/W24-V/patch_w24b1_inj.js : session principale, vague 24. Retouche de verif_w24b1.js : avec la variable
// d'environnement X1B_INJ=1, l'injectivite du masque est testee aussi ENTRE composantes (retour arriere sur le decalage
// de chaque composante, plafonne a 200 000 pas ; au plafond la cellule est gardee et comptee a part). Sans la variable,
// rien ne change (test necessaire seulement). Copie avant retouche : verif_w24b1_v1.js.
// Usage : node work/W24-V/patch_w24b1_inj.js
'use strict';
const fs = require('fs'), f = 'work/W24-V/verif_w24b1.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('X1B_INJ')) { console.error('deja applique'); process.exit(1); }
fs.writeFileSync('work/W24-V/verif_w24b1_v1.js', s);
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('repere absent ou multiple : ' + a.slice(0, 50)); s = s.replace(a, b); };
rep("  return eq - noeuds + comps; }", "  if (INJ && comps > 1) { const cs = new Map(); for (const k of occ.keys()) { const r = (k / 26) | 0; if (!cs.has(r)) cs.set(r, []); cs.get(r).push(k % 26); } const L = [...cs.values()].sort((x, y) => y.length - x.length), pris = new Uint8Array(26); let pas = 0, plafond = false;\n    const rec = c => { if (c === L.length) return true; for (let o = 0; o < (c === 0 ? 1 : 26); o++) { if (++pas > 200000) { plafond = true; return true; } let ok = true; for (const v of L[c]) if (pris[(v + o) % 26]) { ok = false; break; } if (!ok) continue; for (const v of L[c]) pris[(v + o) % 26] = 1; if (rec(c + 1)) return true; for (const v of L[c]) pris[(v + o) % 26] = 0; } return false; };\n    const ok = rec(0); if (plafond) NPLAF++; if (!ok) return -1; }\n  return eq - noeuds + comps; }");
rep("function trouve(x) {", "const INJ = process.env.X1B_INJ === '1'; let NPLAF = 0;\nfunction trouve(x) {");
rep("fs.writeFileSync(PRE + '_textes.tsv', tt);", "log += 'injectivite entre composantes : ' + (INJ ? 'testee ; cellules au plafond du retour arriere : ' + NPLAF : 'non testee') + '\\n';\nfs.writeFileSync(PRE + '_textes.tsv', tt);");
fs.writeFileSync(f, s); console.log('verif_w24b1.js retouche');
