// patch_verif_d7.js : session principale, vague 27 (19/12). Fabrique work/W27-V/verif_d7_d.js a partir de mon programme
// de la vague 21, work/W21-V/verif_d7.js (recomptage a part du lot T1 de E71 : deux cles periodiques libres + une
// fenetre de la sculpture, tableaux differents par etage), pour le rejouer SOUS LETTRE PERDUE OU AJOUTEE (classe D1) :
// le rang de cle et la lettre de fenetre se lisent a l'indice VRAI x = pos (21-33), pos + delta (63-73) ; les lettres
// (clair connu, chiffre) restent lues a la position gravee. delta vient de la variable d'environnement W27_DELTA
// (-1, 0, 1 ; defaut 0 = programme d'origine). Aucun de ces flux ne depend de la place g de la lettre.
// Chaque motif doit etre trouve exactement une fois dans la source, sinon rien n'est ecrit.
// Usage  : node work/W27-V/patch_verif_d7.js
// Sortie : work/W27-V/verif_d7_d.js (memes modes : tab, naif, run ; sorties de tab et naif dans work/W27-V/).
'use strict';
const fs = require('fs'); let s = fs.readFileSync('work/W21-V/verif_d7.js', 'utf8');
const reps = [
  ["// work/W21-V/verif_d7.js : session principale, vague 21.", "// work/W27-V/verif_d7_d.js : FICHIER FABRIQUE par work/W27-V/patch_verif_d7.js (vague 27) : work/W21-V/verif_d7.js avec\n// rang de cle et fenetre lus a l'indice vrai (W27_DELTA = -1, 0, 1). Ne pas modifier a la main.\n// Texte d'origine : session principale, vague 21."],
  ["if (POS.length !== 24) throw new Error('jeu');", "if (POS.length !== 24) throw new Error('jeu');\nconst DELTA = parseInt(process.env.W27_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0)); if (![-1, 0, 1].includes(DELTA)) throw new Error('delta');"],
  ["const ra = Int8Array.from(POS, i => i % pa), rb = Int8Array.from(POS, i => i % pb)", "const ra = Int8Array.from(IDX, i => i % pa), rb = Int8Array.from(IDX, i => i % pb)"],
  ["const w = Int8Array.from(POS, i => s.charCodeAt(i) - 65);", "const w = Int8Array.from(IDX, i => s.charCodeAt(i) - 65);"],
  ["const d = Int8Array.from(POS, i => k[i]);", "const d = Int8Array.from(IDX, i => k[i]);"],
  ["'work/W21-V/d7_structures.txt'", "'work/W27-V/d7d_structures_d' + DELTA + '.txt'"],
  ["'work/W21-V/d7_naif.txt'", "'work/W27-V/d7d_naif.txt'"],
  ["log = 'verif_d7.js run textes '", "log = 'verif_d7_d.js delta ' + DELTA + ' run textes '"]];
for (const [a, b] of reps) { if (s.split(a).length !== 2) { console.error('motif absent ou non unique : ' + a); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync('work/W27-V/verif_d7_d.js', s); console.log('work/W27-V/verif_d7_d.js ecrit (' + reps.length + ' remplacements)');
