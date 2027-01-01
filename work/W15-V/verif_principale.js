// W15-V : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, quelques secondes)
// Hypothese rejouee : d[i] = k1[i mod p1] + k2[i mod p2] + s*R[i] (mod 26), deux cles periodiques libres, R = une fenetre de
//   97 lettres d'un texte de la sculpture (toutes les sous-chaines de 97 lettres des textes de work/W6-R/textes.txt),
//   s = +1 ou -1, d = c-p ou c+p, indices dans l'alphabet std ou KRYPTOS : 8 variantes.
// Section 1 : nombre de fenetres (attendu 17 430).
// Section 2 : jeu de base, K4 seul, tous les couples 2 <= p1 <= p2 <= 26 de ppcm > 24 : nombre de verifications du couple
//   (24 - rang, sans texte) et nombre de systemes coherents (fenetre x variante). Compare ligne a ligne a k4_comptes.tsv (jeu 0).
// Section 3 : sans cle courante (R nul), couples 2..26 : couples ou K4 est coherent avec au moins une verification (regression E39).
// Methode : pour chaque couple, les contraintes de cycle du graphe biparti (rangs de k1 / rangs de k2) sont tirees une fois,
//   sous forme de combinaisons entieres des 24 valeurs e[j] = d[j] - s*R[j] ; un systeme est coherent si toutes valent 0 mod 26.
// Entrees : ../W6-R/textes.txt ; k4_comptes.tsv (pour comparer seulement).
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now();
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const KNOWN = new Array(97).fill(null);
for (let j = 0; j < 13; j++) KNOWN[21 + j] = 'EASTNORTHEAST'[j];
for (let j = 0; j < 11; j++) KNOWN[63 + j] = 'BERLINCLOCK'[j];
const POS = []; for (let i = 0; i < 97; i++) if (KNOWN[i]) POS.push(i);
const out = s => console.log(s);
const pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a * b / pgcd(a, b);

// ---------- section 1 : fenetres ----------
const fen = []; // {id, off, r : Int8Array(24*2) indices std puis KRYPTOS aux positions connues}
let nTextes = 0, nBrut = 0; const vues = new Set();
for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) {
  if (!ln.trim()) continue; const f = ln.split('\t'); const id = f.length > 1 ? f[0] : 'ligne' + nTextes, tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); nTextes++;
  for (let o = 0; o + 97 <= tx.length; o++) { const sub = tx.substr(o, 97); nBrut++; if (vues.has(sub)) continue; vues.add(sub); // W6-R : fenetres DISTINCTES
    const r = new Int8Array(48); for (let j = 0; j < 24; j++) { const ch = tx[o + POS[j]]; r[j] = STD.indexOf(ch); r[24 + j] = KRY.indexOf(ch); } fen.push({ id, off: o, r }); }
}
out('Recomptage W15-V par la session principale -- ' + new Date().toLocaleString('fr-FR'));
out('Section 1 : ' + nTextes + ' textes, ' + nBrut + ' fenetres de 97 lettres dont ' + fen.length + ' distinctes (attendu 17430)');

// d aux positions connues, par alphabet (0 std, 1 KRYPTOS) et forme (0 : c-p, 1 : c+p)
const D = [0, 1, 2, 3].map(v => { const al = v < 2 ? STD : KRY; return POS.map(i => { const c = al.indexOf(K4[i]), p = al.indexOf(KNOWN[i]); return v % 2 === 0 ? c - p : c + p; }); });

// contraintes de cycle d'un couple : liste de vecteurs de 24 coefficients entiers
function contraintes(p1, p2) {
  const n = p1 + p2, par = new Array(n), vec = new Array(n); for (let q = 0; q < n; q++) { par[q] = q; vec[q] = new Int32Array(24); }
  // variables : X_a = k1[a], Y_b = -k2[b] ; arete j : X_a - Y_b = e[j] ; vec[q] = X_q - X_parent(q) en combinaison des e
  const find = q => { const acc = new Int32Array(24); while (par[q] !== q) { for (let k = 0; k < 24; k++) acc[k] += vec[q][k]; q = par[q]; } return { r: q, acc }; };
  const cons = [];
  for (let j = 0; j < 24; j++) { const A = find(POS[j] % p1), B = find(p1 + POS[j] % p2);
    if (A.r === B.r) { const c = new Int32Array(24); for (let k = 0; k < 24; k++) c[k] = A.acc[k] - B.acc[k]; c[j] -= 1; cons.push(c); }
    else { par[B.r] = A.r; for (let k = 0; k < 24; k++) vec[B.r][k] = A.acc[k] - B.acc[k]; vec[B.r][j] -= 1; } }
  return cons;
}
function coherent(cons, e) { for (const c of cons) { let s = 0; for (let k = 0; k < 24; k++) s += c[k] * e[k]; if (s % 26 !== 0) return false; } return true; }

// ---------- section 2 ----------
const ag = new Map();
for (const ln of fs.readFileSync(path.join(DIR, 'k4_comptes.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] === '0') ag.set(f[1] + ',' + f[2], { v: +f[3], k4: +f[4] }); }
let nCouples = 0, nTest = 0, nZero = 0, memes = 0, diff = [], total = 0, parV = {}; const e = new Int32Array(24);
for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) { if (ppcm(p1, p2) <= 24) continue; nCouples++;
  const cons = contraintes(p1, p2), v = cons.length; if (v >= 6) nTest++; if (v === 0) { nZero++; if (ag.has(p1 + ',' + p2)) diff.push(p1 + ',' + p2 + ' : 0 verification ici, ligne presente chez le sous-agent'); continue; }
  let n = 0;
  for (const w of fen) for (let var8 = 0; var8 < 8; var8++) { const dv = var8 >> 1, s = (var8 & 1) ? -1 : 1, off = dv < 2 ? 0 : 24; const d = D[dv];
    for (let k = 0; k < 24; k++) e[k] = d[k] - s * w.r[off + k]; total++; if (coherent(cons, e)) n++; }
  parV[v] = parV[v] || { couples: 0, k4: 0 }; parV[v].couples++; parV[v].k4 += n;
  const a = ag.get(p1 + ',' + p2);
  if (a && a.v === v && a.k4 === n) memes++; else diff.push(p1 + ',' + p2 + ' : ici ' + v + ' verifications, ' + n + ' systemes ; sous-agent ' + (a ? a.v + ' / ' + a.k4 : 'ligne absente'));
}
out(''); out('Section 2 : jeu de base, K4. Couples de ppcm > 24 : ' + nCouples + ' (attendu 250) ; a 6 verifications ou plus : ' + nTest + ' (attendu 55) ; sans verification : ' + nZero + ' (attendu 118)');
out('systemes essayes : ' + total + ' (fenetres x 8 variantes x couples a au moins une verification)');
out('verifs\tcouples\tsystemes coherents K4');
for (const v of Object.keys(parV).map(Number).sort((a, b) => a - b)) out(v + '\t' + parV[v].couples + '\t' + parV[v].k4);
out('Comparaison a k4_comptes.tsv (jeu 0, ' + ag.size + ' lignes) : ' + memes + ' couples identiques (verifications et nombre de systemes), ' + diff.length + ' ecart(s)');
for (const x of diff.slice(0, 20)) out('  ECART ' + x);
out('Systemes coherents de K4 a 6 verifications ou plus : ' + Object.keys(parV).filter(v => +v >= 6).reduce((s, v) => s + parV[v].k4, 0));

// ---------- section 3 : R nul ----------
out(''); out('Section 3 : sans cle courante, couples 2 <= p1 <= p2 <= 26, K4, jeu de base (regression E39)');
const VN = ['std c-p', 'std c+p', 'KRYPTOS c-p', 'KRYPTOS c+p']; let n3 = 0;
for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) { const cons = contraintes(p1, p2); if (!cons.length) continue;
  for (let dv = 0; dv < 4; dv++) { for (let k = 0; k < 24; k++) e[k] = D[dv][k]; if (coherent(cons, e)) { n3++; out('  coherent : (' + p1 + ',' + p2 + ') ' + VN[dv] + ', ' + cons.length + ' verification(s)'); } } }
out('  total : ' + n3 + ' (sous-agent : K4 coherent seulement en (9,19) et (12,15), a 1 verification)');
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
