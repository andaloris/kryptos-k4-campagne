// W9-D : calcul des verifications et des faux positifs attendus par famille (sur le jeu de base, delta 0 ; aucun chiffre K4 utilise).
// Lancer : node plan_calc.js > plan_calc.txt
'use strict';
const POS = []; for (let i = 21; i <= 33; i++) POS.push(i); for (let i = 63; i <= 73; i++) POS.push(i);
const lg = (x) => Math.log10(x);
const NW = 7771887, NCFG = 32;
let out = [];
// D1
let E1 = 0; out.push('D1 : p2 -> verifications (24 - rangs distincts) ; systemes ; E[coincidences testables >=4]');
for (let p2 = 1; p2 <= 26; p2++) {
  const d = new Set(POS.map(t => t % p2)).size, v = 24 - d, N = NW * NCFG;
  const e = v >= 4 ? N * Math.pow(26, -v) : 0; E1 += e;
  out.push(`  p2=${p2} verif=${v} systemes=${N.toExponential(2)} lfp=${(v * lg(26)).toFixed(1)} E=${e.toExponential(2)}${v < 4 ? ' (non testable)' : ''}`);
}
out.push('D1 total E (jeu de base, un texte) = ' + E1.toExponential(2));
// D2a : autocle par le clair, retard L : paires (i, i-L) toutes deux connues ; verifications = paires - 1
const known = new Set(POS);
const NA = 654267, NCOMB = 5, NS = 2;
let E2a = 0, E2b = 0, E2c = 0;
out.push('D2a : L -> paires, verifications');
const lagsA = []; for (let L = 1; L <= 12; L++) lagsA.push(L); for (let L = 30; L <= 52; L++) lagsA.push(L);
for (const L of lagsA) {
  let n = 0; for (const i of POS) if (known.has(i - L)) n++;
  const v = n - 1, N = NA * NCOMB * NS, e = v >= 4 ? N * Math.pow(26, -v) : 0; E2a += e;
  out.push(`  L=${L} paires=${n} verif=${v}${v < 4 ? ' (non testable)' : ' E=' + e.toExponential(2)}`);
}
out.push('D2a total E = ' + E2a.toExponential(2));
out.push('D2b : L -> positions connues avec i >= L (tout le chiffre est connu), verifications = n-1');
for (let L = 1; L <= 96; L++) {
  const n = POS.filter(i => i >= L).length, v = n - 1, N = NA * NCOMB * NS, e = v >= 4 ? N * Math.pow(26, -v) : 0; E2b += e;
  if (L <= 3 || L % 10 === 0 || (v >= 3 && v <= 5)) out.push(`  L=${L} n=${n} verif=${v}${v < 4 ? ' (non testable)' : ' E=' + e.toExponential(2)}`);
}
out.push('D2b total E = ' + E2b.toExponential(2));
out.push('D2c : p -> verifications (24 - classes distinctes), d 1..25 libre, deux signes de P');
for (let p = 1; p <= 24; p++) {
  const v = 24 - new Set(POS.map(t => t % p)).size, N = NA * NCOMB * 2 * 25, e = v >= 4 ? N * Math.pow(26, -v) : 0; E2c += e;
  out.push(`  p=${p} verif=${v} E=${e.toExponential(2)}`);
}
out.push('D2c total E = ' + E2c.toExponential(2));
console.log(out.join('\n'));
