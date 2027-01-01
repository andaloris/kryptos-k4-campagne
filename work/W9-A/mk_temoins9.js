// W9-A : fabrique les chiffres temoins plantes (chiffreur enc9.js, ecrit a part des solveurs) pour les 14 modeles.
// Pour chaque modele : un temoin juste (a retrouver au jeu de base), un temoin dont une lettre CLAIRE connue est fausse
//   (clair de controle modifie a cette position, a retrouver au jeu qui retire cette position) ; quelques temoins de decalage.
// Sorties : temoins/<nom>.txt (97 lettres), temoins/liste.tsv (nom, modele, id attendu, alphabets, classe attendue).
// Lancer : node mk_temoins9.js     Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./enc9.js'); const C = require('./common.js');
const dir = path.join(__dirname, 'temoins'); fs.mkdirSync(dir, { recursive: true });
let s = 16122026; const rnd = (n) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; };
const key = (n) => Array.from({ length: n }, () => rnd(26));
const lst = [];
const rankOf = (pos) => C.PAIRS.findIndex(q => q.pos === pos);
// decoupage en mots (regle W6-G ecrite a part du solveur) : indice dans le mot de chaque position ; hors mots connus : indices au hasard
function wIdx(one, s0) {
  const a = new Array(97).fill(-1), i0 = 21 - s0;
  const words = one ? [[21, 13, i0], [63, 6, 0], [69, 5, 0]] : [[21, 4, i0], [25, 9, 0], [63, 6, 0], [69, 5, 0]];
  for (const [p, n, st] of words) for (let t = 0; t < n; t++) a[p + t] = st + t;
  for (let j = 0; j < 97; j++) if (a[j] < 0) a[j] = (j >= 21 - i0 && j < 21) ? j - (21 - i0) : rnd(7);
  return a;
}
const V = (q, form) => ({ type: 'V', key: key(q), form });
const G = (p, d, form) => ({ type: 'G', key: key(p), d, form });
const W = (L, one, s0, form) => ({ type: 'W', key: key(L), idx: wIdx(one, s0), form });
const GR = (w, o, form) => ({ type: 'GRID', w, o, a: key(w), b: key(Math.floor((100 + o) / w) + 3), form });
const N = (form) => ({ type: 'N', dig: Array.from({ length: 97 }, () => rnd(10)), form });
const AP = (L, form) => ({ type: 'AP', L, primer: key(L), form });
const AC = (L, form) => ({ type: 'AC', L, primer: key(L), form });
const set = (o, k, v) => { o[k] = v; return o; };
const withForm = (o, f) => { o.form = f; return o; };
const wid = (L, one, s0) => `W(L${L},${one ? 'mot1' : 'mots2'},s${s0})`;
function plant(name, model, id, aP, aC, stages, cls, delta = 0, wrongPos = -1, wshift = 0) {
  let P = E.CTRL;
  if (wrongPos >= 0) { const l = P[wrongPos], nl = wshift ? E.ALPH[aP][(E.ALPH[aP].indexOf(l) + wshift) % 26] : String.fromCharCode(65 + (l.charCodeAt(0) - 65 + 1 + rnd(24)) % 26); P = P.slice(0, wrongPos) + nl + P.slice(wrongPos + 1); }
  const c = E.encrypt(P, aP, aC, stages, delta);
  fs.writeFileSync(path.join(dir, name + '.txt'), c + '\n');
  lst.push([name, model, id, aP + '/' + aC, wrongPos >= 0 ? 'retrait:' + rankOf(wrongPos) : cls, 'delta=' + delta, 'faute@' + wrongPos].join('\t'));
}
// M1 {V,G}
plant('M1a', 'M1', 'V5+G7 Beau', 'std', 'KA', [V(5, 'Beau'), G(7, 4, 'Vig')], 'base');
plant('M1b', 'M1', 'V4+G6 Vig', 'KA', 'KA', [G(6, 3, 'Var'), V(4, 'Var')], 'base', 0, 31);
plant('M1c', 'M1', 'V4+G5 Vig', 'std', 'std', [V(4, 'Vig'), G(5, 2, 'Vig')], 'delta:1', 1);
// M2 {V,W}
plant('M2a', 'M2', 'V3+' + wid(4, 0, 9) + ' Vig', 'std', 'std', [V(3, 'Vig'), W(4, 0, 9, 'Vig')], 'base');
plant('M2b', 'M2', 'V5+' + wid(2, 1, 3) + ' Beau', 'KA', 'std', [W(2, 1, 3, 'Beau'), V(5, 'Vig')], 'base', 0, 66);
// M3 {V,GRID}
plant('M3a', 'M3', 'V3+GRID(w6,o2) Vig', 'std', 'KA', [V(3, 'Vig'), GR(6, 2, 'Vig')], 'base');
plant('M3b', 'M3', 'V2+GRID(w5,o1) Beau', 'KA', 'KA', [GR(5, 1, 'Beau'), V(2, 'Vig')], 'base', 0, 24);
plant('M3c', 'M3', 'V3+GRID(w6,o2) Vig', 'std', 'std', [V(3, 'Vig'), GR(6, 2, 'Vig')], 'delta:-1', -1);
// M4 {V,N}
plant('M4a', 'M4', 'V4+N S-', 'std', 'KA', [V(4, 'Beau'), N('Vig')], 'base');
plant('M4b', 'M4', 'V3+N S+', 'KA', 'std', [N('Var'), V(3, 'Vig')], 'base', 0, 65);
plant('M4c', 'M4', 'V3+N S+', 'std', 'std', [V(3, 'Vig'), N('Vig')], 'delta:1', 1);
// M5 {G,G}
plant('M5a', 'M5', 'G4+G9 Vig', 'std', 'std', [G(4, 2, 'Vig'), G(9, 5, 'Vig')], 'base');
plant('M5b', 'M5', 'G3+G5 Beau', 'KA', 'std', [G(3, 7, 'Beau'), G(5, 1, 'Vig')], 'base', 0, 70);
// M6 {G,W}
plant('M6a', 'M6', 'G5+' + wid(3, 1, 5) + ' Vig', 'std', 'KA', [G(5, 3, 'Vig'), W(3, 1, 5, 'Vig')], 'base');
plant('M6b', 'M6', 'G4+' + wid(2, 0, 12) + ' Beau', 'KA', 'KA', [W(2, 0, 12, 'Beau'), G(4, 5, 'Vig')], 'base', 0, 22);
// M7 {G,N}
plant('M7a', 'M7', 'G5+N d3 S+', 'std', 'std', [G(5, 3, 'Vig'), N('Vig')], 'base');
plant('M7b', 'M7', 'G4+N d6 S+', 'KA', 'KA', [N('Var'), G(4, 6, 'Vig')], 'base', 0, 24);
// M8 {G,AP}
plant('M8a', 'M8', 'G4>AP7 Vig,Beau', 'std', 'KA', [G(4, 3, 'Vig'), AP(7, 'Beau')], 'base');
plant('M8b', 'M8', 'AP5>G6 Var,Beau', 'KA', 'std', [AP(5, 'Var'), G(6, 2, 'Beau')], 'base', 0, 28);
// M9 {AP,AP}
plant('M9a', 'M9', 'AP3>AP8 Vig,Var', 'std', 'std', [AP(3, 'Vig'), AP(8, 'Var')], 'base');
plant('M9b', 'M9', 'AP2>AP6 Vig,Beau', 'KA', 'std', [AP(6, 'Beau'), AP(2, 'Vig')], 'base', 0, 22);
// M10 {AP,W}
plant('M10a', 'M10', 'AP3>' + wid(2, 0, 4) + ' Vig,Vig', 'std', 'KA', [AP(3, 'Vig'), W(2, 0, 4, 'Vig')], 'base');
plant('M10b', 'M10', wid(3, 1, 10) + '>AP4 Beau,Var', 'KA', 'KA', [W(3, 1, 10, 'Beau'), AP(4, 'Var')], 'base', 0, 25);
// M11 {AP,GRID}
plant('M11a', 'M11', 'AP4>GRID(w5,o0) Vig,Vig', 'std', 'std', [AP(4, 'Vig'), GR(5, 0, 'Vig')], 'base');
plant('M11b', 'M11', 'GRID(w4,o3)>AP3 Beau,Beau', 'KA', 'std', [GR(4, 3, 'Beau'), AP(3, 'Beau')], 'base', 0, 27);
// M12 {AP,N}
plant('M12a', 'M12', 'AP4>N Vig,Vig', 'std', 'KA', [AP(4, 'Vig'), N('Vig')], 'base');
plant('M12b', 'M12', 'AP3>N Beau,Var', 'KA', 'KA', [AP(3, 'Beau'), N('Var')], 'base', 0, 33);
plant('M12c', 'M12', 'N>AP5 Vig,Var', 'std', 'std', [N('Vig'), AP(5, 'Var')], 'base');
plant('M12d', 'M12', 'N>AP2 Beau,Vig', 'KA', 'std', [N('Beau'), AP(2, 'Vig')], 'base', 0, 64);
// M13 {AC,W}
plant('M13a', 'M13', 'AC5>' + wid(2, 0, 2) + ' Vig,Vig', 'std', 'std', [AC(5, 'Vig'), W(2, 0, 2, 'Vig')], 'base');
plant('M13b', 'M13', wid(4, 0, 7) + '>AC3 Beau,Var', 'std', 'KA', [W(4, 0, 7, 'Beau'), AC(3, 'Var')], 'base', 0, 69);
plant('M14a', 'M14', 'AC3>GRID(w6,o1) Beau,Vig', 'KA', 'KA', [AC(3, 'Beau'), GR(6, 1, 'Vig')], 'base');
plant('M14b', 'M14', 'GRID(w3,o2)>AC6 Vig,Vig', 'std', 'KA', [GR(3, 2, 'Vig'), AC(6, 'Vig')], 'base', 0, 29);

// Temoins ajoutes apres les premiers resultats (M4b : erreur absorbee par l'arc de 10 ; M12c : L=5 non testable, lfp < 4) : memes modeles, mieux concus
plant('M4d', 'M4', 'V4+N S+', 'std', 'std', [V(4, 'Vig'), N('Vig')], 'base', 0, 66, 13);
plant('M12e', 'M12', 'N>AP3 Vig,Var', 'std', 'std', [N('Vig'), AP(3, 'Var')], 'base');
fs.writeFileSync(path.join(dir, 'liste.tsv'), lst.join('\n') + '\n');
console.log(lst.length + ' temoins');
