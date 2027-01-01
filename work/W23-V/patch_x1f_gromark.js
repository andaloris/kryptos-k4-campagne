// work/W23-V/patch_x1f_gromark.js : session principale, vague 23. Retouche de verif_x1f.js pour recompter le lot D de
// W23-A (troisieme etage = flux Gromark, 221 082 flux distincts : amorces de 2 a 5 chiffres, 2 regles) :
//   lots Da, Db, Dc = memes places (a), (b), (c) que Ba, Bb, Bc, le flux etant la suite de chiffres (0-9) ;
//   dernier argument « a-b » = plage de decalages (en plus du decalage seul) ;
//   variable d'environnement X1F_SEUIL = seuil de la liste des cellules (defaut : 3, ou 0 avec un decalage seul).
// Sans ces options, rien ne change. Copie avant retouche : verif_x1f_v2.js.  Usage : node work/W23-V/patch_x1f_gromark.js
'use strict';
const fs = require('fs'), f = 'work/W23-V/verif_x1f.js'; let s = fs.readFileSync(f, 'utf8');
if (s.includes('GRS')) { console.error('deja applique'); process.exit(1); }
fs.writeFileSync('work/W23-V/verif_x1f_v2.js', s);
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('repere absent ou multiple : ' + a.slice(0, 50)); s = s.replace(a, b); };
rep("LSEUL = parseInt(LSa, 10) || 0, SEUIL = LSEUL ? 0 : 3;", "LR = (LSa || '').split('-').map(x => parseInt(x, 10)), LSEUL = LR.length === 1 ? (LR[0] || 0) : 0, LMIN = LR.length === 2 ? LR[0] : (LSEUL || 1), LMAX = LR.length === 2 ? LR[1] : (LSEUL || 96), SEUIL = process.env.X1F_SEUIL !== undefined ? parseInt(process.env.X1F_SEUIL, 10) : (LSEUL ? 0 : 3);");
rep("if (!['A', 'Ba', 'Bb', 'Bc'].includes(LOT)", "if (!['A', 'Ba', 'Bb', 'Bc', 'Da', 'Db', 'Dc'].includes(LOT)");
rep("let WS = [], WID = [];", "let WS = [], WID = [], GRS = [];\nif (LOT[0] === 'D') { const vus = new Set(); for (let Lg = 2; Lg <= 5; Lg++) for (let a = 0; a < Math.pow(10, Lg); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(97); let x = a; for (let j = Lg - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; } for (let n = Lg; n < 97; n++) k[n] = (regle === 1 ? k[n - Lg] + k[n - Lg + 1] : k[n - 1] + k[n - Lg]) % 10; const q = k.join(''); if (vus.has(q)) continue; vus.add(q); GRS.push(k); WID.push('GR' + regle + '_' + String(a).padStart(Lg, '0')); } if (GRS.length !== 221082) throw new Error('Gromark ' + GRS.length); }");
rep("if (LOT !== 'A') { const vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt'", "if (LOT[0] === 'B') { const vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt'");
rep("const W = LOT === 'A' ? null : WS.map(", "const W = LOT === 'A' ? null : LOT[0] === 'D' ? GRS : WS.map(");
rep("if (LSEUL && L !== LSEUL) continue;", "if (L < LMIN || L > LMAX) continue;");
rep("if (LOT === 'Ba') E =", "if (LOT[1] === 'a') E ="); rep("else if (LOT === 'Bb') E =", "else if (LOT[1] === 'b') E =");
fs.writeFileSync(f, s); console.log('verif_x1f.js retouche');
