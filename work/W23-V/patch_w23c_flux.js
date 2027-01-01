// work/W23-V/patch_w23c_flux.js : session principale, vague 23. Retouche de verif_w23c.js : la variable d'environnement
// W23C_DV (0 std c-p, 1 std c+p, 2 KRYPTOS c-p, 3 KRYPTOS c+p) restreint le compte a un seul des 4 flux, pour voir de
// quel flux vient un ecart. Sans elle, rien ne change. Copie avant retouche : verif_w23c_v2.js.
// Usage : node work/W23-V/patch_w23c_flux.js   (refuse si deja applique)
'use strict';
const fs = require('fs'), f = 'work/W23-V/verif_w23c.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('W23C_DV')) { console.error('deja applique'); process.exit(1); }
fs.writeFileSync('work/W23-V/verif_w23c_v2.js', s);
const a = 'for (let dv = 0; dv < 4; dv++)', n = s.split(a).length - 1; if (n !== 3) throw new Error('boucles sur les flux : ' + n);
s = s.split(a).join('for (const dv of DVS)');
const b = "const COUPLES = [];"; if (s.split(b).length !== 2) throw new Error('repere'); s = s.replace(b, "const DVS = process.env.W23C_DV !== undefined ? [parseInt(process.env.W23C_DV, 10)] : [0, 1, 2, 3];\n" + b);
fs.writeFileSync(f, s); console.log('verif_w23c.js retouche (' + n + ' boucles)');
