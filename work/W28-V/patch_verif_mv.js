// patch_verif_mv.js : session principale, vague 28 (26/12). Fabrique work/W28-V/verif_mv_j.js a partir de mon
// recomptage de la vague 21 (work/W21-V/verif_mv.js : masque libre + cle periodique libre p 1-7 + un flux, test exact
// ecrit a part, valide contre l'essai de toutes les cles) en lui ajoutant les JEUX A LETTRE RETIREE : variable
// d'environnement W28_JEU (0 = base, 1 a 24 = le couple connu d'indice jeu-1 de work/W6-F/jeux.json est retire ; 23
// lettres connues). Le numero de fenetre (W<n>, ordre de premiere apparition) est ecrit dans la liste des cellules.
// Usage : node work/W28-V/patch_verif_mv.js
'use strict';
const fs = require('fs');
let s = fs.readFileSync('work/W21-V/verif_mv.js', 'utf8');
const rep = (a, b, n) => { const k = s.split(a).length - 1; if (k !== n) throw new Error('attendu ' + n + ' occurrence(s), trouve ' + k + ' : ' + a.slice(0, 60)); s = s.split(a).join(b); };
const cut = s.indexOf('// ------------------------------------------------------------------------------------------------------------- passes');
if (cut < 0) throw new Error('marqueur passes');
let tete = s.slice(0, cut), passes = s.slice(cut);
tete = tete.replace("// work/W21-V/verif_mv.js : session principale, vague 21.", "// work/W28-V/verif_mv_j.js : FABRIQUE par work/W28-V/patch_verif_mv.js (vague 28) a partir de work/W21-V/verif_mv.js,\n// avec en plus les JEUX A LETTRE RETIREE : W28_JEU = 0 (base) ou 1 a 24 (couple connu d'indice jeu-1 retire, 23 lettres).\n// Texte d'origine : session principale, vague 21.");
tete = tete.replace("fs.writeFileSync('work/W21-V/mv_naif.txt', msg)", "fs.writeFileSync('work/W28-V/mv_naif.txt', msg)");
s = passes;
rep("const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });",
    "const JEU = parseInt(process.env.W28_JEU || '0', 10); if (!(JEU >= 0 && JEU <= 24) || J.sets[JEU].id !== JEU || J.sets[JEU].delta !== 0) throw new Error('jeu');\nconst RET = J.sets[JEU].remove; if ((JEU === 0) !== (RET === -1)) throw new Error('jeu ' + JEU);\nconst KNOWN = new Array(N).fill(null); J.pairs.forEach((p, q) => { if (q !== RET) KNOWN[p.pos] = p.p; });", 1);
rep("if (POS.length !== 24 || ", "const NK = POS.length; if (NK !== (JEU ? 23 : 24) || ", 1);
rep("for (let k = 0; k < 24; k++)", "for (let k = 0; k < NK; k++)", 4);
rep("teste(24, noeud, RG[p], poids, p)", "teste(NK, noeud, RG[p], poids, p)", 1);
rep("cellsTsv += [TX[t].id, ID[w], TYPES[kind], p, A, si, v]", "cellsTsv += [TX[t].id, 'W' + w + '=' + ID[w], TYPES[kind], p, A, si, v]", 1);
rep("let log = 'verif_mv.js ' + FAM + ' delta=' + DELTA", "let log = 'verif_mv_j.js ' + FAM + ' jeu=' + JEU + ' (' + NK + ' lettres) delta=' + DELTA", 1);
rep("usage : node verif_mv.js <GR|RK> <delta> <t0> <t1> <prefixe> [textes]", "usage : W28_JEU=<0-24> node work/W28-V/verif_mv_j.js <GR|RK> <delta> <t0> <t1> <prefixe> [textes]", 1);
fs.writeFileSync('work/W28-V/verif_mv_j.js', tete + s); console.log('ecrit : work/W28-V/verif_mv_j.js (' + (tete + s).split('\n').length + ' lignes)');
