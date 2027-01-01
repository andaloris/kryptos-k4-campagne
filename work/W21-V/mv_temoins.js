// work/W21-V/mv_temoins.js : session principale, vague 21. TEMOINS PLANTES pour le recomptage de W21-B (masque libre +
// cle periodique libre + un flux), ecrits a part du test (verif_mv.js n'est pas importe).
// Role    : chiffrer des clairs de work/W4-G/clairs.txt (mots connus en 21-33 et 63-73) avec une permutation m tiree
//           au hasard (masque), une cle k de periode p tiree au hasard et un flux t (Gromark ou fenetre), tableau A :
//           a : A(C) = m[A(P)] - k[r] + s*t          b : A(C) = minv[A(P) + k[r]] + s*t
//           c : A(C) = minv[A(P) + s*t + k[r]]        d : A(C) = m[A(P) + s*t] - k[r]
//           r = x mod p, t lu a l'indice vrai x. delta = +1 : clair de 98 lettres (lettre inseree en 50), lettre chiffree
//           de la position g retiree ; delta = -1 : clair de 96 lettres (lettre 50 retiree), lettre au hasard inseree en g.
// Usage   : node work/W21-V/mv_temoins.js
// Sorties : work/W21-V/mv_tem_<GR|RK>_<delta>.txt (id<TAB>texte de 97 lettres), work/W21-V/mv_tem_secrets.json.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return [f[0], f[1].toUpperCase().replace(/[^A-Z]/g, '')]; }));
const m26 = x => ((x % 26) + 26) % 26;
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
function gromark(amorce, regle, n) { const L = amorce.length, k = Array.from(amorce, Number); for (let i = L; i < n; i++) k.push((regle === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10); return k; }
function fabrique(w) {
  const al = AL[w.tab], r = rng(w.graine), src = clairs[w.clair];
  const P = w.delta === 1 ? src.slice(0, 50) + 'X' + src.slice(50) : w.delta === -1 ? src.slice(0, 50) + src.slice(51) : src;
  const m = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
  const minv = new Array(26); m.forEach((v, i) => { minv[v] = i; });
  const k = Array.from({ length: w.p }, () => Math.floor(r() * 26));
  let t;
  if (w.fam === 'GR') { const g = gromark(w.amorce, w.regle, 99); t = x => g[x]; } else { const tx = sculpt.get(w.ligne); if (!tx || tx.length < w.o + 97) throw new Error('fenetre'); const win = tx.substr(w.o, 97); t = x => x < 97 ? al.indexOf(win[x]) : 0; }
  let C = '';
  for (let x = 0; x < P.length; x++) { const a = al.indexOf(P[x]), kr = k[x % w.p], st = w.s * t(x); let c;
    if (w.type === 'a') c = m[a] - kr + st; else if (w.type === 'b') c = minv[m26(a + kr)] + st; else if (w.type === 'c') c = minv[m26(a + st + kr)]; else c = m[m26(a + st)] - kr;
    C += al[m26(c)]; }
  const grave = w.delta === 1 ? C.slice(0, w.g) + C.slice(w.g + 1) : w.delta === -1 ? C.slice(0, w.g) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r() * 26)] + C.slice(w.g) : C;
  if (grave.length !== 97) throw new Error('longueur'); return grave;
}
const W = [
  { id: 'MV01', fam: 'GR', delta: 0, type: 'a', p: 7, tab: 0, s: 1, amorce: '70413', regle: 2, clair: 0, graine: 51 },
  { id: 'MV02', fam: 'GR', delta: 0, type: 'b', p: 6, tab: 1, s: -1, amorce: '358', regle: 1, clair: 1, graine: 52 },
  { id: 'MV03', fam: 'GR', delta: 0, type: 'c', p: 7, tab: 1, s: 1, amorce: '29', regle: 2, clair: 2, graine: 53 },
  { id: 'MV04', fam: 'GR', delta: 0, type: 'd', p: 5, tab: 0, s: -1, amorce: '6021', regle: 1, clair: 3, graine: 54 },
  { id: 'MV05', fam: 'GR', delta: 1, type: 'b', p: 7, tab: 0, s: 1, amorce: '81726', regle: 1, g: 34, clair: 4, graine: 55 },
  { id: 'MV06', fam: 'GR', delta: -1, type: 'c', p: 4, tab: 1, s: -1, amorce: '94', regle: 1, g: 62, clair: 0, graine: 56 },
  { id: 'MV07', fam: 'RK', delta: 1, type: 'a', p: 7, tab: 1, s: 1, ligne: 'pt:K3', o: 20, g: 50, clair: 1, graine: 57 },
  { id: 'MV08', fam: 'RK', delta: -1, type: 'd', p: 6, tab: 0, s: -1, ligne: 'ct:K2', o: 100, g: 41, clair: 2, graine: 58 },
  { id: 'MV09', fam: 'RK', delta: 0, type: 'b', p: 7, tab: 0, s: 1, ligne: 'tab:rows_full', o: 200, clair: 3, graine: 59 },
];
const sortie = {};
for (const w of W) { const f = 'work/W21-V/mv_tem_' + w.fam + '_' + w.delta + '.txt'; (sortie[f] = sortie[f] || []).push(w.id + '\t' + fabrique(w)); }
for (const f of Object.keys(sortie)) fs.writeFileSync(f, sortie[f].join('\n') + '\n');
fs.writeFileSync('work/W21-V/mv_tem_secrets.json', JSON.stringify(W, null, 1));
console.log(W.length + ' temoins ecrits dans ' + Object.keys(sortie).length + ' fichiers');
