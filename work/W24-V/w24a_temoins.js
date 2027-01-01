// work/W24-V/w24a_temoins.js : session principale, vague 24. CHIFFREUR A PART des temoins de verif_w24a.js (n'importe
// aucun solveur). Chiffre un clair a mots connus en place (work/W4-G/clairs.txt) avec une cle a retroaction :
//   F1 : k_i = a*k_(i-1) + b*x_(i-L) + e ; F2 : k_i = a*k_(i-1) + b*k_(i-2) + c*x_(i-L) + e ; F3 : k_i = a*k_(i-m) + b*x_(i-L) + e ;
//   x = rang du chiffre (C) ou du clair (P) a i-L (0 si i < L) ; cles d'amorce au hasard (graine fixe) ; forme c-p :
//   rang(C) = rang(P) + k ; forme c+p : rang(C) = k - rang(P) ; rangs dans le tableau std ou KRYPTOS.
// Usage : node work/W24-V/w24a_temoins.js   Sorties : work/W24-V/w24a_tem.txt (K4 puis 6 temoins), w24a_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4, CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const W = [
  { id: 'Y1', F: 'F1', tab: 0, forme: 'c-p', nat: 'C', L: 1, a: 3, b: 5, e: 7, clair: 0 }, { id: 'Y2', F: 'F1', tab: 1, forme: 'c+p', nat: 'P', L: 2, a: 25, b: 1, e: 0, clair: 1 },
  { id: 'Y3', F: 'F1', tab: 1, forme: 'c-p', nat: 'C', L: 40, a: 11, b: 13, e: 20, clair: 2 }, { id: 'Y4', F: 'F2', tab: 0, forme: 'c+p', nat: 'C', L: 7, a: 9, b: 4, c: 17, e: 2, clair: 3 },
  { id: 'Y5', F: 'F3', tab: 0, forme: 'c-p', nat: 'P', L: 1, m: 5, a: 7, b: 3, e: 12, clair: 4 }, { id: 'Y6', F: 'F3', tab: 1, forme: 'c-p', nat: 'C', L: 3, m: 36, a: 5, b: 21, e: 9, clair: 0 }];
const lignes = ['K4\t' + K4];
for (const w of W) { const r = rng(700 + W.indexOf(w)), al = AL[w.tab], P = Array.from(CL[w.clair], ch => al.indexOf(ch)), C = [], k = [], m = w.F === 'F3' ? w.m : 1, dep = Math.max(m, w.F === 'F2' ? 2 : 1);
  for (let i = 0; i < N; i++) { const x = i >= w.L ? (w.nat === 'C' ? C[i - w.L] : P[i - w.L]) : 0;
    k[i] = i < dep ? Math.floor(r() * 26) : m26(w.a * k[i - m] + (w.F === 'F2' ? w.b * k[i - 2] + w.c * x : w.b * x) + w.e); C[i] = m26(w.forme === 'c-p' ? P[i] + k[i] : k[i] - P[i]); }
  w.chiffre = C.map(v => al[v]).join(''); lignes.push(w.id + '\t' + w.chiffre); }
fs.writeFileSync('work/W24-V/w24a_tem.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W24-V/w24a_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(lignes.length + ' lignes');
