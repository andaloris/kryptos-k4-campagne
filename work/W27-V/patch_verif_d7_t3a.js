// patch_verif_d7_t3a.js : session principale, vague 27 (19/12). Fabrique work/W27-V/verif_d7_t3a_d.js a partir de mon
// programme de la vague 21, work/W21-V/verif_d7_t3a.js (recomptage a part du lot T3a de E71 : fenetre A + cle periodique
// libre p 1-20 + fenetre B, tableaux differents par etage), pour le rejouer SOUS LETTRE PERDUE OU AJOUTEE : le rang de
// cle et les lettres de fenetres se lisent a l'indice VRAI x = pos (21-33), pos + delta (63-73) ; clair connu et chiffre
// restent lus a la position gravee. delta = variable d'environnement W27_DELTA (-1, 0, 1 ; defaut 0 = programme d'origine).
// Chaque motif doit etre trouve exactement une fois, sinon rien n'est ecrit.
// Usage  : node work/W27-V/patch_verif_d7_t3a.js      Sortie : work/W27-V/verif_d7_t3a_d.js (meme usage que l'original).
'use strict';
const fs = require('fs'); let s = fs.readFileSync('work/W21-V/verif_d7_t3a.js', 'utf8');
const reps = [
  ["// work/W21-V/verif_d7_t3a.js : session principale, vague 21.", "// work/W27-V/verif_d7_t3a_d.js : FICHIER FABRIQUE par work/W27-V/patch_verif_d7_t3a.js (vague 27) : work/W21-V/verif_d7_t3a.js\n// avec rang de cle et fenetres lus a l'indice vrai (W27_DELTA = -1, 0, 1). Ne pas modifier a la main.\n// Texte d'origine : session principale, vague 21."],
  ["PLid = Int8Array.from(pairs, p => p.p.charCodeAt(0) - 65);", "PLid = Int8Array.from(pairs, p => p.p.charCodeAt(0) - 65);\nconst DELTA = parseInt(process.env.W27_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0)); if (![-1, 0, 1].includes(DELTA)) throw new Error('delta');"],
  ["WID.push(Int8Array.from(POS, i => s.charCodeAt(i) - 65));", "WID.push(Int8Array.from(IDX, i => s.charCodeAt(i) - 65));"],
  ["const r = POS[k] % p;", "const r = IDX[k] % p;"],
  ["log = 'verif_d7_t3a.js textes='", "log = 'verif_d7_t3a_d.js delta ' + DELTA + ' textes='"]];
for (const [a, b] of reps) { if (s.split(a).length !== 2) { console.error('motif absent ou non unique : ' + a); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync('work/W27-V/verif_d7_t3a_d.js', s); console.log('work/W27-V/verif_d7_t3a_d.js ecrit (' + reps.length + ' remplacements)');
