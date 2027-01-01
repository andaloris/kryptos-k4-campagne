// work/W21-V/d7t3_temoins.js : session principale, vague 21. TEMOINS PLANTES pour verif_d7_t3a.js (fenetre A, cle
// periodique libre, fenetre B, tableaux differents par etage). Chiffreur ecrit a part, lettre par lettre, etage par etage.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt : etage 1 flux A (tableau A1), etage 2 cle de periode p tiree au
//           hasard (tableau A2, signe e), etage 3 flux B (tableau A3). Un etage : sortie = lettre de rang
//           (e*A(entree) + kappa_i) mod 26 dans son tableau ; flux : e = ew, kappa = sw * rang de la lettre de fenetre.
// Usage   : node work/W21-V/d7t3_temoins.js
// Sorties : work/W21-V/d7t3_temoins.txt (id<TAB>texte), work/W21-V/d7t3_temoins_secrets.json (nom de variante, p,
//           rangs de catalogue des deux fenetres).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, EW = [1, 1, -1], SW = [1, -1, 1];
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(), rang = new Map(); let n = 0;
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = f[1].toUpperCase().replace(/[^A-Z]/g, ''); sculpt.set(f[0], tx);
  for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (!rang.has(s)) rang.set(s, n++); } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const etage = (al, e, kappa, ch) => al[m26(e * al.indexOf(ch) + kappa)];
function fabrique(w) { const r = rng(w.graine), P = clairs[w.clair], wa = sculpt.get(w.A.ligne).substr(w.A.o, 97), wb = sculpt.get(w.B.ligne).substr(w.B.o, 97); if (wa.length !== 97 || wb.length !== 97) throw new Error('fenetre');
  const k = Array.from({ length: w.p }, () => Math.floor(r() * 26)), [t1, t2, t3] = w.tableaux.map(x => AL[x]); let C = '';
  for (let i = 0; i < 97; i++) { let ch = etage(t1, EW[w.fa], SW[w.fa] * t1.indexOf(wa[i]), P[i]); ch = etage(t2, w.e, k[i % w.p], ch); ch = etage(t3, EW[w.fb], SW[w.fb] * t3.indexOf(wb[i]), ch); C += ch; }
  w.nom = w.tableaux.map(x => 'SK'[x]).join('') + ' cle@2 A=' + 'VWB'[w.fa] + ' B=' + 'VWB'[w.fb] + ' ek' + (w.e > 0 ? '+' : '-'); w.wa = rang.get(wa); w.wb = rang.get(wb); return C; }
const W = [
  { id: 'D7K1', tableaux: [0, 1, 1], fa: 1, fb: 1, e: 1, p: 7, A: { ligne: 'pt:K3', o: 15 }, B: { ligne: 'ct:K2', o: 80 }, clair: 0, graine: 101 },
  { id: 'D7K2', tableaux: [1, 0, 1], fa: 0, fb: 2, e: -1, p: 18, A: { ligne: 'pt:K2eng', o: 60 }, B: { ligne: 'pt:K2eng', o: 60 }, clair: 1, graine: 102 },
  { id: 'D7K3', tableaux: [1, 1, 0], fa: 2, fb: 0, e: 1, p: 20, A: { ligne: 'ct:K3', o: 5 }, B: { ligne: 'pt:K3', o: 150 }, clair: 2, graine: 103 },
  { id: 'D7K4', tableaux: [0, 0, 1], fa: 0, fb: 0, e: -1, p: 1, A: { ligne: 'ct:K2', o: 200 }, B: { ligne: 'pt:K2cor', o: 33 }, clair: 3, graine: 104 },
];
fs.writeFileSync('work/W21-V/d7t3_temoins.txt', W.map(w => w.id + '\t' + fabrique(w)).join('\n') + '\n');
fs.writeFileSync('work/W21-V/d7t3_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' : ' + w.nom + ' p=' + w.p + ' fenetres ' + w.wa + ',' + w.wb).join('\n'));
