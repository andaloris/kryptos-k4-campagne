// work/W21-V/d7t3b_temoins.js : session principale, vague 21. TEMOINS PLANTES pour verif_d7_t3b.js (cle periodique libre
// en premier ou en dernier etage, deux fenetres de K1 a K3 sur les deux autres, tableaux differents par etage).
// Chiffreur ecrit a part, lettre par lettre, etage par etage, dans l'ordre du chiffrement.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt. Un etage : sortie = lettre de rang (e*A(entree) + kappa_i)
//           mod 26 dans son tableau ; fenetre : e = ew, kappa = sw * rang de la lettre de fenetre ; cle : e, k[i mod p].
// Usage   : node work/W21-V/d7t3b_temoins.js
// Sorties : work/W21-V/d7t3b_temoins.txt (id<TAB>texte), work/W21-V/d7t3b_temoins_secrets.json (nom de variante, p,
//           rangs des deux fenetres dans la liste des 2 070).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, EW = [1, 1, -1], SW = [1, -1, 1];
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(), rang = new Map(); let n = 0;
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = f[1].toUpperCase().replace(/[^A-Z]/g, ''); sculpt.set(f[0], tx);
  if (!/^(pt|ct):K[123](eng|cor)?(\|rev)?$/.test(f[0])) continue; for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (!rang.has(s)) rang.set(s, n++); } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const etage = (al, e, kappa, ch) => al[m26(e * al.indexOf(ch) + kappa)];
function fabrique(w) { const r = rng(w.graine), P = clairs[w.clair], wa = sculpt.get(w.A.ligne).substr(w.A.o, 97), wb = sculpt.get(w.B.ligne).substr(w.B.o, 97); if (wa.length !== 97 || wb.length !== 97) throw new Error('fenetre');
  const k = Array.from({ length: w.p }, () => Math.floor(r() * 26)), tabs = w.tableaux.map(x => AL[x]); let C = '';
  for (let i = 0; i < 97; i++) { let ch = P[i], fen = 0;
    for (let st = 0; st < 3; st++) { const al = tabs[st];
      if (st === w.cle - 1) ch = etage(al, w.e, k[i % w.p], ch);
      else { const fo = fen === 0 ? w.fa : w.fb, x = fen === 0 ? wa[i] : wb[i]; ch = etage(al, EW[fo], SW[fo] * al.indexOf(x), ch); fen++; } }
    C += ch; }
  w.nom = w.tableaux.map(x => 'SK'[x]).join('') + ' cle@' + w.cle + ' A=' + 'VWB'[w.fa] + ' B=' + 'VWB'[w.fb] + ' ek' + (w.e > 0 ? '+' : '-'); w.wa = rang.get(wa); w.wb = rang.get(wb); return C; }
const W = [
  { id: 'D7B1', cle: 1, tableaux: [1, 0, 0], fa: 0, fb: 2, e: 1, p: 9, A: { ligne: 'pt:K3', o: 40 }, B: { ligne: 'ct:K2', o: 120 }, clair: 0, graine: 131 },
  { id: 'D7B2', cle: 3, tableaux: [0, 0, 1], fa: 1, fb: 0, e: -1, p: 13, A: { ligne: 'ct:K3|rev', o: 10 }, B: { ligne: 'pt:K2eng', o: 200 }, clair: 1, graine: 132 },
  { id: 'D7B3', cle: 3, tableaux: [1, 0, 1], fa: 2, fb: 1, e: 1, p: 4, A: { ligne: 'pt:K2cor|rev', o: 5 }, B: { ligne: 'pt:K3', o: 77 }, clair: 2, graine: 133 },
  { id: 'D7B4', cle: 1, tableaux: [0, 1, 0], fa: 1, fb: 1, e: -1, p: 20, A: { ligne: 'ct:K2|rev', o: 33 }, B: { ligne: 'ct:K3', o: 190 }, clair: 3, graine: 134 },
];
fs.writeFileSync('work/W21-V/d7t3b_temoins.txt', W.map(w => w.id + '\t' + fabrique(w)).join('\n') + '\n');
fs.writeFileSync('work/W21-V/d7t3b_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' : ' + w.nom + ' p=' + w.p + ' fenetres ' + w.wa + ',' + w.wb).join('\n'));
