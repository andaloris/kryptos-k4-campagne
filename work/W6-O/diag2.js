// W6-O diag2.js — D3 : clé qui repart au début de chaque mot (clé interrompue). Plan : work/W6-O/plan.md.
// Lit : rien (données en dur). Écrit : work/W6-O/diag2_out.txt. Lancer : node work/W6-O/diag2.js (< 1 s).
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const out = []; const log = s => { out.push(s); console.log(s); };
// mots : [position 0-indexée, mot, indice de départ dans la clé]
function words(s, one) { // s = début (0-indexé) du mot qui contient EAST ; one = EASTNORTHEAST d'un seul tenant
  if (one) return [[21, 'EASTNORTHEAST', 21 - s], [63, 'BERLIN', 0], [69, 'CLOCK', 0]];
  return [[21, 'EAST', 21 - s], [25, 'NORTHEAST', 0], [63, 'BERLIN', 0], [69, 'CLOCK', 0]];
}
function cells(ct, W) { const C = []; for (const [p, w, i0] of W) for (let t = 0; t < w.length; t++) C.push({ idx: i0 + t, p: w[t], c: ct[p + t] }); return C; }
function additive(ct, W) { // renvoie liste des flux cohérents
  const ok = [];
  for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let f = 0; f < 2; f++) {
    const key = {}; let good = true, checks = 0;
    for (const x of cells(ct, W)) { const pi = AL[ap].indexOf(x.p), ci = AL[ac].indexOf(x.c); const k = ((f ? ci + pi : ci - pi) % 26 + 26) % 26;
      if (key[x.idx] === undefined) key[x.idx] = k; else { checks++; if (key[x.idx] !== k) { good = false; break; } } }
    if (good) ok.push(`p${ap}c${ac}${f ? '+' : '-'} (${checks} contrôles)`);
  }
  return ok;
}
function free(ct, W) { // alphabets libres par indice : contradictions d'injectivité et coïncidences
  const m = {}; let contra = 0, coinc = 0, pairs = 0;
  for (const x of cells(ct, W)) { m[x.idx] = m[x.idx] || []; m[x.idx].push(x); }
  for (const k in m) { const L = m[k]; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
    const same = L[a].p === L[b].p, sc = L[a].c === L[b].c;
    if (same) { pairs++; if (sc) coinc++; else contra++; } else if (sc) contra++; } }
  return { contra, coinc, pairs };
}
log('D3 clé qui repart à chaque mot — ' + new Date().toISOString());
// témoin : clair de remplissage + mots connus, clé KA Vigenère « ABSCISSA » repartant aux mots (débuts : s=18, 25, 63, 69)
(function () {
  const pt = 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'.split('');
  const W = words(18, false); for (const [p, w] of W) for (let t = 0; t < w.length; t++) pt[p + t] = w[t];
  const kw = 'ABSCISSA'; const ct = pt.slice();
  for (const [p, w, i0] of W) for (let t = 0; t < w.length; t++) { const k = AL[1].indexOf(kw[(i0 + t) % kw.length]);
    ct[p + t] = AL[1][(AL[1].indexOf(pt[p + t]) + k) % 26]; }
  // mot-clé de longueur 8 : l'indice doit être pris mod 8 ; le test (indices bruts) suppose une clé assez longue,
  // on plante donc aussi avec une clé de 13 lettres sans répétition d'indice
  const kw2 = 'PALIMPSESTXYZ'; const ct2 = pt.slice();
  for (const [p, w, i0] of W) for (let t = 0; t < w.length; t++) { const k = AL[1].indexOf(kw2[i0 + t]);
    ct2[p + t] = AL[1][(AL[1].indexOf(pt[p + t]) + k) % 26]; }
  const r = additive(ct2.join(''), W); log('Témoin (KA, Vig, clé longue, s=18) : ' + (r.some(x => x.startsWith('p1c1-')) ? 'RETROUVÉ ' : 'MANQUÉ ') + JSON.stringify(r));
})();
let surv = 0, tried = 0;
for (const one of [false, true]) for (let s = 0; s <= 21; s++) {
  const W = words(s, one); tried += 8; const r = additive(K4, W); surv += r.length;
  const f = free(K4, W);
  if (r.length || s === 21) log(`${one ? 'EASTNORTHEAST' : 'EAST|NORTHEAST'} début=${s + 1} : additifs cohérents ${JSON.stringify(r)} ; libres : paires même clair ${f.pairs}, coïncidences ${f.coinc}, contradictions ${f.contra}`);
}
log(`(a) additif : ${surv} cohérents sur ${tried} systèmes`);
// (b) résumé des alphabets libres
const rows = [];
for (const one of [false, true]) for (let s = 0; s <= 21; s++) { const f = free(K4, words(s, one)); rows.push(`${one ? 1 : 0},${s + 1},${f.pairs},${f.coinc},${f.contra}`); }
log('(b) libres [un_mot,début,paires,coïncidences,contradictions] : ' + rows.filter(x => x.split(',')[4] === '0').join(' | '));
fs.writeFileSync(path.join(__dirname, 'diag2_out.txt'), out.join('\n') + '\n');
