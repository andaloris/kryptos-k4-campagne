// work/W24-V/w24a2_temoins.js : session principale, vague 24. CHIFFREUR A PART des temoins de verif_w24a2.js (n'importe
// aucun solveur) : d_i = c + somme des s*t_i ; forme c-p : rang(C_i) = rang(P_i) + d_i ; forme c+p : rang(C_i) = d_i -
// rang(P_i). AC(L) = rang de C[i-L] (lettre au hasard, graine fixe, pour i < L) ; RK(w) = rang de la lettre i de la
// fenetre w ; GR = terme i du Gromark (amorce, regle). Clairs : work/W4-G/clairs.txt.
// Usage : node work/W24-V/w24a2_temoins.js   Sorties : work/W24-V/w24a2_tem_<id>.txt, w24a2_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (!vus.has(s)) { vus.add(s); WS.push(s); } } }
const W = [
  { id: 'V1', lot: 'AAA', tab: 0, forme: 'c-p', c: 5, termes: [['AC', 3, 1], ['AC', 7, -1], ['AC', 20, 1]], clair: 0 },
  { id: 'V2', lot: 'AAR', tab: 1, forme: 'c+p', c: 17, termes: [['AC', 2, 1], ['AC', 66, -1], ['RK', 5000, -1]], clair: 1 },
  { id: 'V3', lot: 'AAG', tab: 0, forme: 'c+p', c: 0, termes: [['AC', 1, -1], ['AC', 40, 1], ['GR', '314', 2, 1]], clair: 2 },
  { id: 'V4', lot: 'ARR', tab: 1, forme: 'c-p', c: 9, termes: [['AC', 64, -1], ['RK', 100, 1], ['RK', 15000, -1]], clair: 3 },
  { id: 'V5', lot: 'ARG', tab: 0, forme: 'c-p', c: 25, termes: [['AC', 68, 1], ['RK', 42, -1], ['GR', '27182', 1, 1]], clair: 4 },
  { id: 'V6', lot: 'AGG', tab: 1, forme: 'c+p', c: 1, termes: [['AC', 65, -1], ['GR', '12', 1, -1], ['GR', '9999', 2, 1]], clair: 0 } ];
for (const w of W) { const r = rng(1000 + W.indexOf(w)), al = AL[w.tab], P = Array.from(CL[w.clair], ch => al.indexOf(ch)), C = [];
  const fixes = w.termes.filter(t => t[0] !== 'AC').map(t => { if (t[0] === 'RK') return { s: t[2], v: Array.from(WS[t[1]], ch => al.indexOf(ch)) }; const am = t[1], L = am.length, k = Array.from(am, Number); for (let i = L; i < N; i++) k[i] = (t[2] === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10; t.push(k.join('')); return { s: t[3], v: k }; });
  for (let i = 0; i < N; i++) { let d = w.c; for (const f of fixes) d += f.s * f.v[i]; for (const t of w.termes) if (t[0] === 'AC') d += t[2] * (i >= t[1] ? C[i - t[1]] : Math.floor(r() * 26)); C[i] = m26(w.forme === 'c-p' ? P[i] + d : d - P[i]); }
  w.chiffre = C.map(v => al[v]).join(''); fs.writeFileSync('work/W24-V/w24a2_tem_' + w.id + '.txt', w.id + '\t' + w.chiffre + '\n'); }
fs.writeFileSync('work/W24-V/w24a2_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(W.length + ' temoins');
