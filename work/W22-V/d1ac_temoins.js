// work/W22-V/d1ac_temoins.js : session principale, vague 22. TEMOINS PLANTES pour verif_d1_ac.js (une cle periodique
// libre + deux flux parmi autocle par le chiffre AC, autocle par le clair AP, fenetre RK ; lettre perdue ou ajoutee
// dans la gravure). Chiffreur ecrit a part : il chiffre le VRAI texte lettre par lettre, puis abime la gravure.
// Role    : vrai clair = clair de work/W4-G/clairs.txt avec une lettre inseree en 50 (delta +1, 98 lettres) ou la lettre
//           50 retiree (delta -1, 96 lettres) ; a l'indice vrai x : A(C) = cle[x mod p] + s1*u1 + s2*u2 + A(P) (flux c-p)
//           ou - A(P) (flux c+p), rangs dans le tableau std ou KRYPTOS ; AC(L) : u = rang de la lettre chiffree x-L ;
//           AP(L) : u = rang de la lettre claire x-L (amorce au hasard pour x < L) ; RK : u = rang de la lettre x de la
//           fenetre. Gravure : delta +1, la lettre vraie g est retiree ; delta -1, une lettre au hasard est inseree en g.
// Usage   : node work/W22-V/d1ac_temoins.js
// Sorties : work/W22-V/d1ac_tem_p1.txt, d1ac_tem_m1.txt (id<TAB>texte grave de 97 lettres), d1ac_tem_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], STD = AL[0], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(), rang = new Map(); { let n = 0;
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = f[1].toUpperCase().replace(/[^A-Z]/g, ''); sculpt.set(f[0], tx);
    for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (!rang.has(s)) rang.set(s, n++); } } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
function fabrique(w) { const al = AL[w.flux >> 1], sp = (w.flux & 1) ? -1 : 1, r = rng(w.graine), src = clairs[w.clair];
  const P = w.delta === 1 ? src.slice(0, 50) + 'X' + src.slice(50) : src.slice(0, 50) + src.slice(51);
  const cle = Array.from({ length: w.p }, () => Math.floor(r() * 26)), amorce = Array.from({ length: 200 }, () => Math.floor(r() * 26));
  const win = w.fen ? sculpt.get(w.fen.ligne).substr(w.fen.o, 97) : null; if (w.fen) { if (win.length !== 97) throw new Error('fenetre'); w.fenetre = rang.get(win); }
  let C = '';
  const val = (f, x, j) => f.t === 'AC' ? (x >= f.L ? al.indexOf(C[x - f.L]) : amorce[j * 100 + x]) : f.t === 'AP' ? (x >= f.L ? al.indexOf(P[x - f.L]) : amorce[j * 100 + x]) : (x < 97 ? al.indexOf(win[x]) : 0);
  for (let x = 0; x < P.length; x++) C += al[m26(cle[x % w.p] + w.s1 * val(w.f1, x, 0) + w.s2 * val(w.f2, x, 1) + sp * al.indexOf(P[x]))];
  const grave = w.delta === 1 ? C.slice(0, w.g) + C.slice(w.g + 1) : C.slice(0, w.g) + STD[Math.floor(r() * 26)] + C.slice(w.g);
  if (grave.length !== 97) throw new Error('longueur'); return grave; }
const AC = L => ({ t: 'AC', L }), AP = L => ({ t: 'AP', L }), RK = { t: 'RK' };
const W = [
  { id: 'DA01', lot: 'B1', delta: 1, g: 40, f1: AC(3), f2: AC(11), s1: 1, s2: -1, flux: 0, p: 5, clair: 0, graine: 201 },
  { id: 'DA02', lot: 'B1', delta: -1, g: 62, f1: AC(1), f2: AC(30), s1: -1, s2: -1, flux: 3, p: 4, clair: 1, graine: 202 },
  { id: 'DA03', lot: 'B2', delta: 1, g: 63, f1: AC(25), f2: RK, fen: { ligne: 'pt:K3', o: 40 }, s1: 1, s2: 1, flux: 2, p: 6, clair: 2, graine: 203 },
  { id: 'DA04', lot: 'B2', delta: -1, g: 34, f1: AC(8), f2: RK, fen: { ligne: 'ct:K2', o: 100 }, s1: -1, s2: 1, flux: 1, p: 20, clair: 3, graine: 204 },
  { id: 'DA05', lot: 'B3', delta: 1, g: 50, f1: AC(14), f2: AP(5), s1: 1, s2: -1, flux: 3, p: 3, clair: 4, graine: 205 },
  { id: 'DA06', lot: 'B3', delta: -1, g: 45, f1: AC(40), f2: AP(41), s1: -1, s2: 1, flux: 0, p: 2, clair: 0, graine: 206 },
  { id: 'DA07', lot: 'B4', delta: 1, g: 37, f1: AP(2), f2: AP(5), s1: 1, s2: 1, flux: 2, p: 4, clair: 1, graine: 207 },
  { id: 'DA08', lot: 'B4', delta: -1, g: 55, f1: AP(1), f2: AP(40), s1: 1, s2: -1, flux: 1, p: 2, clair: 2, graine: 208 },
  { id: 'DA09', lot: 'B5', delta: 1, g: 34, f1: AP(42), f2: RK, fen: { ligne: 'pt:K2eng', o: 31 }, s1: -1, s2: -1, flux: 0, p: 3, clair: 3, graine: 209 },
  { id: 'DA10', lot: 'B5', delta: -1, g: 48, f1: AP(6), f2: RK, fen: { ligne: 'ct:K3', o: 5 }, s1: 1, s2: -1, flux: 3, p: 5, clair: 4, graine: 210 },
  { id: 'DA11', lot: 'B2', delta: 1, g: 47, f1: AC(20), f2: RK, fen: { ligne: 'ct:K2|rev', o: 12 }, s1: -1, s2: -1, flux: 0, p: 7, clair: 1, graine: 211 },
];
const p1 = [], m1 = []; for (const w of W) (w.delta === 1 ? p1 : m1).push(w.id + '\t' + fabrique(w));
fs.writeFileSync('work/W22-V/d1ac_tem_p1.txt', p1.join('\n') + '\n'); fs.writeFileSync('work/W22-V/d1ac_tem_m1.txt', m1.join('\n') + '\n');
fs.writeFileSync('work/W22-V/d1ac_tem_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' ' + w.lot + ' delta ' + w.delta + ' g=' + w.g + ' ' + w.f1.t + (w.f1.L || '') + ' ' + w.f2.t + (w.f2.L || '') + (w.fen ? ' fenetre ' + w.fenetre : '') + ' s1=' + w.s1 + ' s2=' + w.s2 + ' flux=' + w.flux + ' p=' + w.p).join('\n'));
