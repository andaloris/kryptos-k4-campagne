// lib.js -- outils communs de W5-A (audit croise). Ne lit ni n'ecrit rien ; importe par les temoin_*.js.
// Chiffreur ET dechiffreur ecrits a part, d'apres les definitions de results/*.md et des en-tetes des programmes
// (pas de code de chiffrement recopie). Lancer : node temoin_E15.js (etc.)
'use strict';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPHA = { std: STD, KRYPTOS: KRY };
const PLAIN_A = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';
const PLAIN_B = 'ATDAWNTHEFERRYLEFTTHE' + 'EASTNORTHEAST' + 'SHOREANDCROSSEDTHEWIDERIVERTO' + 'BERLINCLOCK' + 'STRUCKNOONASTHEYARRIVED';
function checkPlain(p) {
  if (p.length !== 97 || p.substr(21, 13) !== 'EASTNORTHEAST' || p.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair invalide');
}
checkPlain(PLAIN_A); checkPlain(PLAIN_B);
const mod = (a, n) => ((a % n) + n) % n;

// substitution : form 'C-P' (K=C-P, donc C=P+K), 'C+P' (K=C+P, donc C=K-P), 'P-C' (variante, C=P-K)
function subEnc(ch, kch, alpha, form) {
  const A = ALPHA[alpha], p = A.indexOf(ch), k = A.indexOf(kch);
  const c = form === 'C-P' ? p + k : form === 'C+P' ? k - p : p - k;
  return A[mod(c, 26)];
}
function subDec(ch, kch, alpha, form) {
  const A = ALPHA[alpha], c = A.indexOf(ch), k = A.indexOf(kch);
  const p = form === 'C-P' ? c - k : form === 'C+P' ? k - c : c + k;
  return A[mod(p, 26)];
}
// cle periodique : key[(index) mod p] ; index = tableau d'indices (position du clair ou du chiffre)
function subLayer(text, idxArr, key, alpha, form) {
  let o = '';
  for (let i = 0; i < text.length; i++) o += subEnc(text[i], key[idxArr[i] % key.length], alpha, form);
  return o;
}
function subLayerDec(text, idxArr, key, alpha, form) {
  let o = '';
  for (let i = 0; i < text.length; i++) o += subDec(text[i], key[idxArr[i] % key.length], alpha, form);
  return o;
}
// transposition par colonnes : ecriture en lignes (largeur w), lecture colonne par colonne dans l'ordre ord,
// dir 0 = chaque colonne de haut en bas, dir 1 = de bas en haut. Renvoie R : R[o] = indice de grille lu en o-ieme.
function colRead(n, w, ord, dir) {
  const rows = Math.ceil(n / w), R = [];
  for (const c of ord) {
    if (dir === 0) { for (let r = 0; r < rows; r++) if (r * w + c < n) R.push(r * w + c); }
    else { for (let r = rows - 1; r >= 0; r--) if (r * w + c < n) R.push(r * w + c); }
  }
  if (R.length !== n) throw new Error('lecture incomplete');
  return R;
}
// applique la lecture R. mode 'T' : sortie[o] = entree[R[o]] ; mode 'inv' : sortie[R[o]] = entree[o]
function applyRead(text, R, mode) {
  const out = new Array(text.length);
  for (let o = 0; o < R.length; o++) { if (mode === 'T') out[o] = text[R[o]]; else out[R[o]] = text[o]; }
  return out.join('');
}
function unapplyRead(text, R, mode) { return applyRead(text, R, mode === 'T' ? 'inv' : 'T'); }
// ordre de colonnes : permutations utiles
function seqDesc(w) { const a = []; for (let i = w - 1; i >= 0; i--) a.push(i); return a; }
function seqAsc(w) { const a = []; for (let i = 0; i < w; i++) a.push(i); return a; }
// i-eme permutation lexicographique en partant de la fin (0 = derniere = decroissante)
function nearLast(w, back) {
  const a = seqDesc(w);
  for (let b = 0; b < back; b++) { // permutation precedente lexicographique
    let i = w - 2; while (i >= 0 && a[i] <= a[i + 1]) i--;
    if (i < 0) break;
    let j = w - 1; while (a[j] >= a[i]) j--;
    [a[i], a[j]] = [a[j], a[i]];
    for (let l = i + 1, r = w - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
  }
  return a;
}
function ident(n) { const a = []; for (let i = 0; i < n; i++) a.push(i); return a; }
module.exports = { STD, KRY, ALPHA, PLAIN_A, PLAIN_B, mod, subEnc, subDec, subLayer, subLayerDec, colRead, applyRead, unapplyRead, seqDesc, seqAsc, nearLast, ident, checkPlain };
