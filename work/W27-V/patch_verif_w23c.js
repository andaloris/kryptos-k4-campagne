// patch_verif_w23c.js : session principale, vague 27 (19/12). Fabrique work/W27-V/verif_w23c_d.js a partir de mon
// programme de la vague 23, work/W23-V/verif_w23c.js (recomptage a part de E75 : deux cles periodiques libres + pas
// progressif + un flux), pour rejouer les lots C3, C4 et C5 SOUS LETTRE PERDUE OU AJOUTEE (jeux 25 et 26) : rangs de
// cle, pas d*floor(x/q), fenetre et flux Gromark lus a l'indice VRAI x = pos (21-33), pos + delta (63-73) ; clair connu
// et chiffre lus a la position gravee. delta = variable d'environnement W27_DELTA (-1, 0, 1 ; defaut 0). Les lots C1
// et C2 (autocles) ne sont PAS adaptes : le programme fabrique les refuse quand delta n'est pas nul.
// La comparaison finale se fait avec work/W27-B/res/k4_<lot>_j<25|26>_comptes.tsv (le sous-agent ne compte C4 et C5 qu'a
// partir de 2 verifications : le niveau 1 n'est pas compare pour ces deux lots).
// Chaque motif doit etre trouve le nombre de fois attendu, sinon rien n'est ecrit.
// Usage  : node work/W27-V/patch_verif_w23c.js     Sortie : work/W27-V/verif_w23c_d.js (meme usage que l'original).
'use strict';
const fs = require('fs'); let s = fs.readFileSync('work/W23-V/verif_w23c.js', 'utf8');
const reps = [
  ["// work/W23-V/verif_w23c.js : session principale, vague 23.", "// work/W27-V/verif_w23c_d.js : FICHIER FABRIQUE par work/W27-V/patch_verif_w23c.js (vague 27) : work/W23-V/verif_w23c.js\n// avec rangs, pas et flux lus a l'indice vrai (W27_DELTA = -1, 0, 1 ; lots C3, C4, C5). Ne pas modifier a la main.\n// Texte d'origine : session principale, vague 23.", 1],
  ["const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);", "const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);\nconst DELTA = parseInt(process.env.W27_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0)); if (![-1, 0, 1].includes(DELTA)) throw new Error('delta');\nif (DELTA && LOTS.some(l => l === 'C1' || l === 'C2')) throw new Error('C1 et C2 ne sont pas adaptes a la lettre perdue');", 1],
  ["contraintes(p1, p2, POS)", "contraintes(p1, p2, IDX)", 2],
  ["Math.floor(POS[k] / p1)", "Math.floor(IDX[k] / p1)", 1], ["Math.floor(POS[k] / p2)", "Math.floor(IDX[k] / p2)", 1], ["Math.floor(POS[k] / q)", "Math.floor(IDX[k] / q)", 1],
  ["Int8Array.from(POS, i => a.indexOf(w[i]))", "Int8Array.from(IDX, i => a.indexOf(w[i]))", 1],
  ["Int8Array.from(POS, i => k[i])", "Int8Array.from(IDX, i => k[i])", 1],
  ["const f = 'work/W23-C/res/k4_' + lot + '_comptes.tsv';", "const f = DELTA ? 'work/W27-B/res/k4_' + lot + '_j' + (DELTA === 1 ? 26 : 25) + '_comptes.tsv' : 'work/W23-C/res/k4_' + lot + '_comptes.tsv';", 1],
  ["q[1] === '0'", "q[1] === String(DELTA === 0 ? 0 : DELTA === 1 ? 26 : 25)", 1],
  ["if (!cnt[t][v] && !ag.has(k)) continue;", "if ((lot === 'C4' || lot === 'C5') && v === 1) continue; if (!cnt[t][v] && !ag.has(k)) continue;", 1],
  ["let log = 'verif_w23c.js lots '", "let log = 'verif_w23c_d.js delta ' + DELTA + ' lots '", 1]];
for (const [a, b, n] of reps) { if (s.split(a).length !== n + 1) { console.error('motif trouve ' + (s.split(a).length - 1) + ' fois au lieu de ' + n + ' : ' + a); process.exit(1); } s = s.split(a).join(b); }
fs.writeFileSync('work/W27-V/verif_w23c_d.js', s); console.log('work/W27-V/verif_w23c_d.js ecrit (' + reps.length + ' motifs)');
