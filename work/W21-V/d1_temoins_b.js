// work/W21-V/d1_temoins_b.js : session principale, vague 21. TEMOINS PLANTES pour l'hypothese « lettre perdue ou ajoutee
// dans la gravure » (classe D1), modeles E58 B6, E60 G3 et G4 (une cle periodique libre + deux flux), ecrits a part
// du verificateur verif_d1_b.js (ce fichier ne l'importe pas).
// Role    : meme construction que d1_temoins.js : delta = +1 : clair de 98 lettres (lettre inseree en 50), chiffre a
//           l'indice vrai x, lettre chiffree de la position g RETIREE ; delta = -1 : clair de 96 lettres (lettre 50
//           retiree), chiffre, lettre au hasard INSEREE en g. Texte grave : 97 lettres, mots connus en 21-33 et 63-73.
//           Chiffrement : rang(C[x]) = e*rang(P[x]) + k[x mod p] + somme des flux, dans le tableau ; e = +1 (c-p), -1 (c+p).
//           Flux fenetre : sg * rang de la lettre x de la fenetre (ligne id de work/W6-R/textes.txt, decalage o) ;
//           flux Gromark : sg * chiffre x (amorce, regle 1 : k[n] = k[n-L]+k[n-L+1] ; regle 2 : k[n] = k[n-1]+k[n-L], mod 10).
// Usage   : node work/W21-V/d1_temoins_b.js
// Sorties : work/W21-V/d1b_temoins_p1.txt (delta +1), d1b_temoins_m1.txt (delta -1), d1b_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', kry: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return [f[0], f[1].toUpperCase().replace(/[^A-Z]/g, '')]; }));
const m = x => ((x % 26) + 26) % 26;
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 22695477) + 1) >>> 0; return s / 4294967296; }; }
function gromark(amorce, regle, n) { const L = amorce.length, k = Array.from(amorce, Number); for (let i = L; i < n; i++) k.push((regle === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10); return k; }
function fabrique(t) {
  const al = AL[t.tab], r = rng(t.graine), src = clairs[t.clair];
  const P = t.delta === 1 ? src.slice(0, 50) + 'X' + src.slice(50) : src.slice(0, 50) + src.slice(51);
  const k = Array.from({ length: t.p }, () => Math.floor(r() * 26));
  const flux = t.flux.map(f => { if (f.type === 'RK') { const tx = sculpt.get(f.id); if (!tx || tx.length < f.o + 97) throw new Error('fenetre ' + f.id); const w = tx.substr(f.o, 97); return x => x < 97 ? f.sg * al.indexOf(w[x]) : 0; }
    const g = gromark(f.amorce, f.regle, 99); return x => f.sg * g[x]; });
  let C = '';
  for (let x = 0; x < P.length; x++) { let s = 0; for (const f of flux) s += f(x); C += al[m((t.forme === 'c-p' ? 1 : -1) * al.indexOf(P[x]) + k[x % t.p] + s)]; }
  const grave = t.delta === 1 ? C.slice(0, t.g) + C.slice(t.g + 1) : C.slice(0, t.g) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r() * 26)] + C.slice(t.g);
  if (grave.length !== 97) throw new Error('longueur');
  return grave;
}
const T = [
  { id: 'D1BP1', delta: 1, lot: 'B6', tab: 'std', forme: 'c-p', p: 11, g: 34, clair: 0, graine: 41, flux: [{ type: 'RK', id: 'pt:K2eng', o: 10, sg: 1 }, { type: 'RK', id: 'ct:K2', o: 30, sg: -1 }] },
  { id: 'D1BP2', delta: 1, lot: 'G4', tab: 'std', forme: 'c-p', p: 7, g: 62, clair: 2, graine: 42, flux: [{ type: 'GR', amorce: '27', regle: 2, sg: 1 }, { type: 'GR', amorce: '90514', regle: 1, sg: -1 }] },
  { id: 'D1BP3', delta: 1, lot: 'G3', tab: 'kry', forme: 'c-p', p: 18, g: 45, clair: 4, graine: 43, flux: [{ type: 'GR', amorce: '608', regle: 1, sg: -1 }, { type: 'RK', id: 'tab:cols_body', o: 300, sg: 1 }] },
  { id: 'D1BM1', delta: -1, lot: 'G3', tab: 'kry', forme: 'c+p', p: 20, g: 40, clair: 1, graine: 44, flux: [{ type: 'GR', amorce: '31415', regle: 1, sg: 1 }, { type: 'RK', id: 'pt:K3', o: 5, sg: 1 }] },
  { id: 'D1BM2', delta: -1, lot: 'B6', tab: 'kry', forme: 'c-p', p: 20, g: 62, clair: 3, graine: 45, flux: [{ type: 'RK', id: 'ct:K3', o: 100, sg: 1 }, { type: 'RK', id: 'pt:K2eng', o: 200, sg: 1 }] },
  { id: 'D1BM3', delta: -1, lot: 'G4', tab: 'std', forme: 'c+p', p: 13, g: 34, clair: 0, graine: 46, flux: [{ type: 'GR', amorce: '1234', regle: 2, sg: 1 }, { type: 'GR', amorce: '77', regle: 1, sg: 1 }] },
];
const sortie = { 1: [], '-1': [] };
for (const t of T) sortie[t.delta].push(t.id + '\t' + fabrique(t));
fs.writeFileSync('work/W21-V/d1b_temoins_p1.txt', sortie[1].join('\n') + '\n');
fs.writeFileSync('work/W21-V/d1b_temoins_m1.txt', sortie['-1'].join('\n') + '\n');
fs.writeFileSync('work/W21-V/d1b_temoins_secrets.json', JSON.stringify(T, null, 1));
console.log(T.length + ' temoins ecrits');
