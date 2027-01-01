// W6-R : chiffreur-temoin ecrit a part (aucun code commun avec cle_courante.cs).
// Lit    : ../../data/sources.txt
// Ecrit  : temoins.txt (lignes "nom<TAB>chiffre<TAB>clair<TAB>description")
// Lancer : node temoins.js
const fs = require('fs');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const PT = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';
const N = PT.length;
const src = {};
for (const l of fs.readFileSync('../../data/sources.txt', 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length >= 2) src[f[0]] = f[1]; }
// ordre de lecture -> permutation P (P[i] = position du chiffre portant la lettre de clair i)
function permFromReadOrder(order) { const P = new Array(N); order.forEach((i, k) => { P[i] = k; }); return P; }
function colsPerm(w, colOrder, bottomUp) {
  const R = Math.ceil(N / w), order = [];
  for (const c of colOrder) { const rows = []; for (let r = 0; r < R; r++) if (r * w + c < N) rows.push(r * w + c); if (bottomUp) rows.reverse(); order.push(...rows); }
  return permFromReadOrder(order);
}
function rotPerm(w, sense) { // sense 0 : colonnes gauche->droite, chacune de bas en haut ; sense 1 : colonnes droite->gauche, de haut en bas
  const R = Math.ceil(N / w), order = [];
  if (sense === 0) { for (let c = 0; c < w; c++) for (let r = R - 1; r >= 0; r--) if (r * w + c < N) order.push(r * w + c); }
  else { for (let c = w - 1; c >= 0; c--) for (let r = 0; r < R; r++) if (r * w + c < N) order.push(r * w + c); }
  return permFromReadOrder(order);
}
function invPerm(P) { const Q = new Array(N); P.forEach((k, i) => { Q[k] = i; }); return Q; }
function enc(form, alph, p, k) {
  const a = alph.indexOf(p), b = alph.indexOf(k);
  return alph[form === 'Vig' ? (a + b) % 26 : form === 'Beau' ? (b - a + 26) % 26 : (a - b + 26) % 26];
}
function make(textName, rev, s, alphName, form, mode, P) {
  let t = src[textName].toUpperCase().replace(/[^A-Z]/g, ''); if (rev) t = t.split('').reverse().join('');
  const key = t.substr(s, N); if (key.length < N) throw new Error('fenetre trop courte ' + textName);
  const alph = alphName === 'KRY' ? KA : STD;
  let x = PT.split('');
  if (mode === 0) x = x.map((c, i) => enc(form, alph, c, key[i]));       // couche sur la position du clair, avant la transposition
  const y = new Array(N); for (let i = 0; i < N; i++) y[P[i]] = x[i];     // transposition
  if (mode === 1) for (let j = 0; j < N; j++) y[j] = enc(form, alph, y[j], key[j]); // couche sur la position du chiffre, apres
  return y.join('');
}
const W = [
  ['T1', 'pt:K3', false, 100, 'KRY', 'Beau', 1, colsPerm(7, [3, 0, 5, 1, 6, 2, 4], true), 'cle = clair K3 direct decalage 100, Beau/KRY, indexee par le chiffre, colonnes w=7 ordre 3,0,5,1,6,2,4 sens bas-haut, T'],
  ['T2', 'ct:K123', true, 300, 'std', 'Vig', 0, invPerm(rotPerm(11, 0)), 'cle = chiffre K123 inverse decalage 300, Vig/std, indexee par le clair, rotation w=11 sens 0, inverse'],
  ['T3', 'tab:rows_full', false, 400, 'KRY', 'Var', 1, invPerm(colsPerm(8, [5, 2, 7, 0, 3, 6, 1, 4], false)), 'cle = tableau rows_full decalage 400, Var/KRY, indexee par le chiffre, colonnes w=8 ordre 5,2,7,0,3,6,1,4 sens haut-bas, inverse'],
  ['T4', 'morse:E_0123456', false, 5, 'std', 'Vig', 0, colsPerm(4, [2, 0, 3, 1], false), 'cle = morse E_0123456 decalage 5, Vig/std, indexee par le clair, colonnes w=4 ordre 2,0,3,1, T'],
  ['T5', 'pt:K2cor', true, 150, 'std', 'Beau', 0, rotPerm(13, 1), 'cle = clair K2 corrige inverse decalage 150, Beau/std, indexee par le clair, rotation w=13 sens 1, T'],
  ['T6', 'ct:K2', false, 77, 'KRY', 'Var', 1, colsPerm(6, [4, 1, 5, 0, 3, 2], true), 'cle = chiffre K2 direct decalage 77, Var/KRY, indexee par le chiffre, colonnes w=6 ordre 4,1,5,0,3,2 sens bas-haut, T'],
  ['T7', 'tab:cols_body', true, 321, 'std', 'Beau', 1, invPerm(rotPerm(20, 1)), 'cle = tableau cols_body inverse decalage 321, Beau/std, indexee par le chiffre, rotation w=20 sens 1, inverse'],
];
let out = '';
for (const w of W) { const c = make(w[0 + 1], w[2], w[3], w[4], w[5], w[6], w[7]); out += w[0] + '\t' + c + '\t' + PT + '\t' + w[8] + '\n'; }
fs.writeFileSync('temoins.txt', out); console.log(out);
