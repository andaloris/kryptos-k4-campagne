// work/W21-V/d7gr_temoins.js : session principale, vague 21. TEMOINS PLANTES pour verif_d7.js en mode GR (deux cles
// periodiques libres + un flux GROMARK, tableaux differents par etage). Chiffreur a part, lettre par lettre.
// Role    : comme d7_temoins.js, l'etage a flux ajoutant sw * chiffre Gromark g[i] (0-9) comme rang, e = ew.
// Usage   : node work/W21-V/d7gr_temoins.js
// Sorties : work/W21-V/d7gr_temoins.txt (id<TAB>texte), work/W21-V/d7gr_temoins_secrets.json (v, rang du flux dans le
//           catalogue des 221 082 flux distincts, pa, pb).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, N = 97;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
function gromark(amorce, regle) { const L = amorce.length, k = Array.from(amorce, Number); for (let n = L; n < N; n++) k.push((regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10); return k; }
const rang = new Map(); { let n = 0; for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const s = gromark(String(a).padStart(L, '0'), regle).join(''); if (!rang.has(s)) rang.set(s, n++); } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const etage = (al, e, kappa, ch) => al[m26(e * al.indexOf(ch) + kappa)];
function fabrique(w) { const r = rng(w.graine), P = clairs[w.clair], g = gromark(w.amorce, w.regle);
  const ka = Array.from({ length: w.pa }, () => Math.floor(r() * 26)), kb = Array.from({ length: w.pb }, () => Math.floor(r() * 26));
  const tabs = w.tableaux.map(x => AL[x]), ew = w.forme === 2 ? -1 : 1, sw = w.forme === 1 ? -1 : 1; let C = '';
  for (let i = 0; i < N; i++) { let ch = P[i], cle = 0;
    for (let st = 0; st < 3; st++) { const al = tabs[st];
      if (st === w.pos) ch = etage(al, ew, sw * g[i], ch); else { ch = cle === 0 ? etage(al, w.ea, ka[i % w.pa], ch) : etage(al, w.eb, kb[i % w.pb], ch); cle++; } }
    C += ch; }
  w.flux = rang.get(g.join('')); return C; }
const W = [
  { id: 'D7G1', pos: 1, tableaux: [0, 1, 1], forme: 1, ea: 1, eb: -1, pa: 5, pb: 13, amorce: '70413', regle: 2, clair: 0, graine: 111 },
  { id: 'D7G2', pos: 2, tableaux: [1, 0, 1], forme: 2, ea: -1, eb: 1, pa: 15, pb: 2, amorce: '358', regle: 1, clair: 1, graine: 112 },
  { id: 'D7G3', pos: 0, tableaux: [1, 1, 0], forme: 0, ea: 1, eb: 1, pa: 4, pb: 7, amorce: '6021', regle: 1, clair: 2, graine: 113 },
];
const lignes = W.map(w => w.id + '\t' + fabrique(w));
for (const w of W) { const t = w.tableaux[0] * 4 + w.tableaux[1] * 2 + w.tableaux[2]; w.v = ((t * 3 + w.pos) * 3 + w.forme) * 4 + (w.ea < 0 ? 2 : 0) + (w.eb < 0 ? 1 : 0); }
fs.writeFileSync('work/W21-V/d7gr_temoins.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W21-V/d7gr_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' v=' + w.v + ' flux ' + w.flux + ' (' + w.pa + ',' + w.pb + ')').join('\n'));
