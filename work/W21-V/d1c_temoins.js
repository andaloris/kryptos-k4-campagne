// work/W21-V/d1c_temoins.js : session principale, vague 21. TEMOINS PLANTES pour verif_d1_c.js (masque libre + un ou
// deux flux enumeres, lettre perdue ou ajoutee dans la gravure). Chiffreur ecrit a part : verif_d1_c.js n'est pas importe.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt avec un masque mu tire au hasard (permutation de 26) et un ou deux
//           flux lus a l'indice VRAI x, puis perdre ou ajouter une lettre dans la gravure :
//           (P) A(C) = mu[P] - s1 x - s2 y      (C) C = mu[A(P) + s1 x + s2 y]      (M) A(C) = mu[A(P) + s1 x] - s2 y
//           delta = +1 : clair de 98 lettres (lettre inseree en 50), lettre chiffree de la position g retiree ;
//           delta = -1 : clair de 96 lettres (lettre 50 retiree), lettre au hasard inseree en g.
// Usage   : node work/W21-V/d1c_temoins.js
// Sorties : work/W21-V/d1c_tem_p1.txt, d1c_tem_m1.txt (id<TAB>texte de 97 lettres), work/W21-V/d1c_tem_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], STD = AL[0];
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return [f[0], f[1].toUpperCase().replace(/[^A-Z]/g, '')]; }));
const m26 = x => ((x % 26) + 26) % 26;
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
function flux(f, al) { if (!f) return () => 0;
  if (f.fam === 'GR') { const L = f.amorce.length, k = Array.from(f.amorce, Number); for (let i = L; i < 99; i++) k.push((f.regle === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10); return x => k[x]; }
  if (f.fam === 'PG') return x => (f.d * Math.floor(x / f.q)) % 26;
  const tx = sculpt.get(f.ligne); if (!tx || tx.length < f.o + 97) throw new Error('fenetre ' + f.ligne); const win = tx.substr(f.o, 97); return x => x < 97 ? al.indexOf(win[x]) : 0; }
function fabrique(w) { const al = AL[w.tab], r = rng(w.graine), src = clairs[w.clair];
  const P = w.delta === 1 ? src.slice(0, 50) + 'X' + src.slice(50) : src.slice(0, 50) + src.slice(51);
  const mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const fx = flux(w.x, al), fy = flux(w.y, al), s1 = w.s1, s2 = w.s2 || 1; let C = '';
  for (let i = 0; i < P.length; i++) { const p = P[i];
    if (w.forme === 'P') C += al[m26(mu[STD.indexOf(p)] - s1 * fx(i) - s2 * fy(i))];
    else if (w.forme === 'C') C += STD[mu[m26(al.indexOf(p) + s1 * fx(i) + s2 * fy(i))]];
    else C += al[m26(mu[m26(al.indexOf(p) + s1 * fx(i))] - s2 * fy(i))]; }
  const grave = w.delta === 1 ? C.slice(0, w.g) + C.slice(w.g + 1) : C.slice(0, w.g) + STD[Math.floor(r() * 26)] + C.slice(w.g);
  if (grave.length !== 97) throw new Error('longueur'); return grave; }
const RKa = { fam: 'RK', ligne: 'pt:K2eng', o: 31 }, RKb = { fam: 'RK', ligne: 'ct:K2', o: 12 }, RKc = { fam: 'RK', ligne: 'pt:K3', o: 77 };
const GRa = { fam: 'GR', amorce: '4071', regle: 1 }, GRb = { fam: 'GR', amorce: '93526', regle: 2 }, GRc = { fam: 'GR', amorce: '618', regle: 2 };
const W = [
  { id: 'DC01', lot: 'L1_P_RKRK (et L0_P_RKRK2070)', forme: 'P', delta: 1, g: 34, tab: 0, s1: 1, s2: -1, x: RKa, y: RKb, clair: 0, graine: 71 },
  { id: 'DC02', lot: 'L3_C_GRRK', forme: 'C', delta: 1, g: 62, tab: 1, s1: -1, s2: 1, x: RKc, y: GRa, clair: 1, graine: 72 },
  { id: 'DC03', lot: 'L5_M_RKGR', forme: 'M', delta: 1, g: 47, tab: 0, s1: 1, s2: 1, x: RKb, y: GRb, clair: 2, graine: 73 },
  { id: 'DC04', lot: 'L0_P_GR', forme: 'P', delta: 1, g: 55, tab: 1, s1: -1, x: GRc, clair: 3, graine: 74 },
  { id: 'DC05', lot: 'L2_P_GRGR', forme: 'P', delta: -1, g: 62, tab: 1, s1: 1, s2: 1, x: GRa, y: GRb, clair: 4, graine: 75 },
  { id: 'DC06', lot: 'L3_C_RKRK', forme: 'C', delta: -1, g: 34, tab: 0, s1: 1, s2: -1, x: RKa, y: RKc, clair: 0, graine: 76 },
  { id: 'DC07', lot: 'L5_M_GRRK', forme: 'M', delta: -1, g: 41, tab: 1, s1: -1, s2: -1, x: GRc, y: RKb, clair: 1, graine: 77 },
  { id: 'DC08', lot: 'L0_C_RK', forme: 'C', delta: -1, g: 58, tab: 0, s1: -1, x: RKc, clair: 2, graine: 78 },
  { id: 'DC09', lot: 'L5_M_GRGR', forme: 'M', delta: -1, g: 49, tab: 0, s1: 1, s2: -1, x: GRb, y: GRa, clair: 3, graine: 79 },
  { id: 'DC10', lot: 'L2_P_GRRK', forme: 'P', delta: 1, g: 40, tab: 0, s1: -1, s2: 1, x: GRb, y: RKc, clair: 4, graine: 80 },
];
const p1 = [], m1 = []; for (const w of W) (w.delta === 1 ? p1 : m1).push(w.id + '\t' + fabrique(w));
fs.writeFileSync('work/W21-V/d1c_tem_p1.txt', p1.join('\n') + '\n'); fs.writeFileSync('work/W21-V/d1c_tem_m1.txt', m1.join('\n') + '\n');
fs.writeFileSync('work/W21-V/d1c_tem_secrets.json', JSON.stringify(W, null, 1));
console.log(W.length + ' temoins : ' + p1.length + ' a delta +1, ' + m1.length + ' a delta -1');
