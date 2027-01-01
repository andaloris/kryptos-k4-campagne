// But : temoins plantes pour les familles a..g de W7-H (faux chiffres de 97 lettres, regle propre, clair connu aux memes positions).
// Entrees : h_lib.js. Sortie : temoins_out.txt. Date : 14/12/2026.
'use strict';
const fs = require('fs');
const L = require('./h_lib.js');
const { AL, IDX, BLOCKS, FAMS, knownPlain, mod } = L;
let seed = 20261214;
function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = n => Math.floor(rnd() * n);
function plain97() { const P = knownPlain(); return P.map(x => x || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[ri(26)]); }
function randFx() { return L.FLUX[ri(8)]; }
function encL(fx, pch, k, aPidx, aCal) { // aPidx: table lettre->idx, aCal: chaine alphabet chiffre
  const ip = aPidx[pch]; const ic = fx[2] === '-' ? ip + k : k - ip; return aCal[mod(ic, 26)];
}
function permute() { const a = [...Array(26).keys()]; for (let i = 25; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const W = []; // {fam, label, C, check(blkResults, blk)}
function mk(fam, label, fx, P, keyAt, ex) { // keyAt(i, Csofar) -> k
  const C = [];
  for (let i = 0; i < 97; i++) { const k = keyAt(i, C); C.push(encL(fx, P[i], k, IDX[fx[0]], AL[fx[1]])); }
  W.push({ fam, label, C: C.join(''), fx, ex });
}
// a
for (const p of [3, 4, 5]) { const fx = randFx(), P = plain97(), key = [...Array(p)].map(() => ri(26)); mk('a', `a p=${p} ${fx}`, fx, P, i => key[i % p], () => `a|${fx}|p${p}`); }
// b : alphabets libres
for (const p of [2, 3, 4]) {
  const P = plain97(), pm = [...Array(p)].map(permute), C = P.map((c, i) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[pm[i % p][IDX.S[c]]]).join('');
  W.push({ fam: 'b', label: `b p=${p}`, C, fx: 'SS-', ex: () => `b|p${p}` });
}
// c : autoclé chiffré / clair, c=0 ou c libre
function mkAuto(fam, label, mode, Lg, c) {
  const fx = randFx(), P = plain97(), primer = [...Array(100)].map(() => ri(26));
  mk(fam, label + ' ' + fx, fx, P, (i, Cs) => {
    if (i < Lg) return primer[i];
    return mod((mode === 'ct' ? IDX[fx[1]][Cs[i - Lg]] : IDX[fx[0]][P[i - Lg]]) + c, 26);
  }, () => `c-${mode}|${fx}|L${Lg}|${c === 0 ? 'c0' : 'cfree'}`);
}
mkAuto('c', 'c ct L=3 c0', 'ct', 3, 0); mkAuto('c', 'c ct L=7 c=5', 'ct', 7, 5);
mkAuto('c', 'c pt L=2 c0', 'pt', 2, 0); mkAuto('c', 'c pt L=3 c=11', 'pt', 3, 11);
// d : progressive
for (const [form, p, d] of [[1, 3, 7], [1, 5, 11], [2, 2, 3], [2, 4, 19]]) {
  const fx = randFx(), P = plain97(), a = [...Array(p)].map(() => ri(26)), ph = form === 1 ? ri(p) : 0;
  mk('d', `d form${form} p=${p} d=${d} ph=${ph} ${fx}`, fx, P,
    i => form === 1 ? mod(a[(i + ph) % p] + d * Math.floor((i + ph) / p), 26) : mod(a[i % p] + d * i, 26),
    blk => form === 1 ? `d1|${fx}|p${p}|ph${(blk.start + ph) % p}|d${d}` : `d2|${fx}|p${p}|d${d}`);
}
// e : cle de chiffres 0-9 non periodique + decalage
for (let t = 0; t < 3; t++) { const fx = randFx(), P = plain97(), off = ri(26), key = [...Array(97)].map(() => ri(10)); mk('e', `e off=${off} ${fx}`, fx, P, i => (key[i] + off) % 26, () => `e|${fx}`); }
// f : Gromark base 10
for (const [rule, Lg] of [[1, 2], [2, 4], [1, 5]]) {
  const fx = randFx(), P = plain97(), k = [...Array(Lg)].map(() => ri(10));
  for (let i = Lg; i < 97; i++) k.push(rule === 1 ? (k[i - Lg] + k[i - Lg + 1]) % 10 : (k[i - 1] + k[i - Lg]) % 10);
  mk('f', `f rule${rule} L=${Lg} ${fx}`, fx, P, i => k[i], () => `f|${fx}|r${rule}|L${Lg}`);
}
// g : alphabet mot-cle
const A = L.loadAlph();
for (const [m, form, p] of [[1, '-', 2], [2, '+', 3], [3, '-', 4]]) {
  const al = A[ri(A.length)], P = plain97(), key = [...Array(p)].map(() => ri(26));
  const std = IDX.S; const alIdx = {}; for (let i = 0; i < 26; i++) alIdx[al.al[i]] = i;
  const xp = m === 3 ? std : alIdx, calpha = m === 2 ? L.STD : al.al;
  const C = P.map((c, i) => { const ip = xp[c], k = key[i % p]; const ic = form === '-' ? ip + k : k - ip; return calpha[mod(ic, 26)]; }).join('');
  W.push({ fam: 'g', label: `g M${m} ${form} p=${p} kw=${al.kw}`, C, fx: '', ex: () => `g|M${m}|${form}|p${p}`, kw: al.kw });
}
const lines = []; let allOk = true;
for (const w of W) {
  const res = [];
  for (const blk of BLOCKS) {
    const out = []; FAMS[w.fam](w.C, blk, out);
    const g = w.ex(blk);
    const found = out.some(o => o.g === g && (!w.kw || o.d === w.kw));
    res.push(`${blk.name}:${found ? 'RETROUVE' : 'RATE'}(${out.length} etiquettes)`);
    if (!found) allOk = false;
  }
  lines.push(`${w.fam} | ${w.label} | ${res.join(' ')}`);
}
lines.push(allOk ? 'TOUS LES TEMOINS RETROUVES' : 'ECHEC : au moins un temoin rate');
fs.writeFileSync(__dirname + '/temoins_out.txt', lines.join('\n') + '\n');
console.log(lines.join('\n'));
