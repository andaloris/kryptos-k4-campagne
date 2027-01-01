// W6-G temoins.js : chiffreur INDEPENDANT (ne partage aucun code avec testA.js / testB.cs / testC.cs).
// Lit  : ../W6-R/textes.txt (lignes "nom<TAB>lettres"). Ecrit dans ce dossier : cts_K4.txt, melanges.txt (30 melanges),
//        temoins_A.txt, temoins_B.txt, temoins_C.txt (lignes "nom<TAB>chiffre"), verite.txt (parametres plantes).
// Lancer : node temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname;
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const AL = [STD, KA];
let s32 = 20261214; function rnd() { s32 |= 0; s32 = s32 + 0x6D2B79F5 | 0; let t = Math.imul(s32 ^ s32 >>> 15, 1 | s32); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = n => Math.floor(rnd() * n);
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// clair-temoin : 97 lettres, cribs EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73 (indices a partir de 0)
const WORDS = ['THE', 'MESSAGE', 'WAS', 'HIDDEN', 'IN', 'EAST', 'NORTHEAST', 'THE', 'OLD', 'STONE', 'WALL', 'BESIDE', 'THE', 'ROADS', 'BERLIN', 'CLOCK', 'AND', 'NOBODY', 'KNEW', 'THE', 'ANSWERS'];
const PT = WORDS.join('');
if (PT.length !== 97 || PT.substr(21, 13) !== 'EASTNORTHEAST' || PT.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair-temoin invalide ' + PT.length);
const enc = (p, k, f, ap, ac) => { const pi = AL[ap].indexOf(p); return AL[ac][(((f ? k - pi : pi + k) % 26) + 26) % 26]; }; // f=0 : C=P+k ; f=1 : C=k-P
const W = (name, rows) => fs.writeFileSync(path.join(D, name), rows.map(r => r.join('\t')).join('\n') + '\n');
const truth = [];

// ---- K4 et melanges
W('cts_K4.txt', [['K4', K4]]);
const mel = []; for (let i = 1; i <= 30; i++) mel.push(['melange' + (i < 10 ? '0' : '') + i, shuffled(K4.split('')).join('')]);
W('melanges.txt', mel);

// ---- temoins A : cle qui repart a chaque mot
function encA(words, kw, ap, ac, f) { let out = ''; for (const w of words) for (let t = 0; t < w.length; t++) out += enc(w[t], kw[t % kw.length], f, ap, ac); return out; }
const tA = [];
{ // A1 : mots (a) "INEAST|NORTHEAST" : le mot portant EAST commence en 19 (0-idx) = 20 en 1-idx ; L=5 ; flux p1 c1 f0
  const w1 = WORDS.slice(); w1.splice(4, 2, 'INEAST'); const kw1 = [10, 20, 2, 10, 24]; // 'KUCKY' en indices
  tA.push(['tA1', encA(w1, kw1, 1, 1, 0)]); truth.push('tA1 : test A (a), mot contenant EAST commence en 19 (0-idx), L=5, cle indices ' + kw1 + ', alphabet KRYPTOS/KRYPTOS, C=P+k');
  // A2 : mot unique "INEASTNORTHEAST" commencant en 19 ; L=9 ; flux p0 c0 f1 (Beaufort std)
  const w2 = WORDS.slice(); w2.splice(4, 3, 'INEASTNORTHEAST'); const kw2 = [15, 0, 11, 8, 12, 15, 18, 4, 19];
  tA.push(['tA2', encA(w2, kw2, 0, 0, 1)]); truth.push('tA2 : test A (b), EASTNORTHEAST dans un mot commencant en 19 (0-idx), L=9, cle ' + kw2 + ', std/std, C=k-P');
  // A3 : (a) EAST commence le mot (s=21), L=12 ; flux p0 c1 f0
  const kw3 = [3, 17, 5, 22, 9, 1, 14, 20, 7, 25, 11, 2];
  tA.push(['tA3', encA(WORDS, kw3, 0, 1, 0)]); truth.push('tA3 : test A (a), EAST commence en 21 (0-idx), L=12, cle ' + kw3 + ', clair std / chiffre KRYPTOS, C=P+k');
}
W('temoins_A.txt', tA);

// ---- temoins B : cle periodique ecrite en colonnes, ordre de colonnes libre
function cellIndex(w, order, rowsUp, trunc) { const N = 97, H = Math.ceil(N / w), idx = new Array(N); let cnt = 0;
  for (const c of order) for (let rr = 0; rr < H; rr++) { const r = rowsUp ? H - 1 - rr : rr; const g = r * w + c; if (g < N) idx[g] = cnt++; else if (!trunc) cnt++; } return idx; }
const tB = [];
function plantB(name, w, order, L, trunc, rowsUp, ap, ac, f) {
  const kw = []; for (let i = 0; i < L; i++) kw.push(ri(26)); const idx = cellIndex(w, order, rowsUp, trunc);
  let ct = ''; for (let g = 0; g < 97; g++) ct += enc(PT[g], kw[idx[g] % L], f, ap, ac);
  tB.push([name, ct]); truth.push(`${name} : test B w=${w} ordre=[${order}] L=${L} trunc=${trunc} basEnHaut=${rowsUp} flux p${ap}c${ac}${f ? '+' : '-'} cle=${kw}`);
}
plantB('tB1', 14, [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 0, 1], 11, 1, 0, 1, 1, 0);          // voisin du dernier enumere
plantB('tB2', 9, shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8]), 6, 0, 1, 0, 0, 1);
plantB('tB3', 12, shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), 17, 1, 0, 0, 1, 0);
plantB('tB4', 14, [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 1, 2, 0], 13, 0, 0, 1, 1, 1);          // autre voisin du dernier
W('temoins_B.txt', tB);

// ---- temoins C : cle courante en colonnes
const TXT = {}; for (const l of fs.readFileSync(path.join(D, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length >= 2) TXT[f[0]] = f[1]; }
const tC = [];
function plantC(name, text, off, w, colRev, rowsUp, trunc, form, al) {
  const H = Math.ceil(97 / w), m = trunc ? 97 : H * w, win = TXT[text].substr(off, m);
  if (win.length !== m) throw new Error('fenetre ' + name);
  const order = []; for (let c = 0; c < w; c++) order.push(colRev ? w - 1 - c : c);
  const idx = cellIndex(w, order, rowsUp, trunc); let ct = '';
  for (let g = 0; g < 97; g++) { const k = AL[al].indexOf(win[idx[g]]), p = AL[al].indexOf(PT[g]);
    const c = form === 'V' ? p + k : form === 'B' ? k - p : p - k; ct += AL[al][((c % 26) + 26) % 26]; }
  tC.push([name, ct]); truth.push(`${name} : test C texte=${text} decalage=${off} w=${w} colonnesInversees=${colRev} basEnHaut=${rowsUp} trunc=${trunc} forme=${form === 'V' ? 'Vigenere' : form === 'B' ? 'Beaufort' : 'Variante'} alphabet=${al ? 'KRYPTOS' : 'std'}`);
}
plantC('tC1', 'pt:K3', 100, 13, 0, 0, 1, 'B', 1);
plantC('tC2', 'tab:rows_body|rev', 300, 31, 1, 1, 0, 'V', 0);
plantC('tC3', 'morse:E_0123456', 5, 7, 0, 1, 1, 'X', 0);
plantC('tC4', 'ct:K123|rev', 200, 2, 1, 0, 0, 'X', 1);
W('temoins_C.txt', tC);
fs.writeFileSync(path.join(D, 'verite.txt'), 'clair-temoin : ' + PT + '\n' + truth.join('\n') + '\n');
console.log(truth.join('\n'));
