'use strict';
// verif_lin17.js (W17-C) : verifie lin26.decide contre une enumeration brute (toutes les valeurs mod 26 des inconnues, injectivite directe).
//   Instances du type C4 : equations nu_a - s nu_b - k_r = w (a, b parmi nnu lettres, r parmi p cles), nnu + p <= 4 inconnues, planted ou
//   aleatoires, avec et sans jauge (jauge seulement quand le systeme est invariant : toujours le cas ici). 1500 instances.
// Usage : node verif_lin17.js   Sortie : res/verif_lin17.txt
const fs = require('fs'), path = require('path'); const L = require('./lin26.js'), E = require('./enc17.js');
const rnd = E.prng(4242);
function brute(nv, nnu, eqs) {
  const tot = Math.pow(26, nv); const x = new Array(nv);
  for (let c = 0; c < tot; c++) { let t = c; for (let i = 0; i < nv; i++) { x[i] = t % 26; t = (t / 26) | 0; }
    let ok = true; for (const e of eqs) { let s = 0; for (const [v, co] of e.c) s += co * x[v]; if ((((s - e.r) % 26) + 26) % 26) { ok = false; break; } }
    if (!ok) continue; const seen = new Set(); for (let i = 0; i < nnu; i++) { if (seen.has(x[i])) { ok = false; break; } seen.add(x[i]); } if (ok) return true; }
  return false;
}
let tot = 0, pos = 0, bad = 0, unres = 0, out = '';
for (let it = 0; it < 1500; it++) {
  const nnu = 2 + Math.floor(rnd() * 3), p = Math.floor(rnd() * (5 - nnu)); const nv = nnu + p; // p peut valoir 0
  const s = rnd() < 0.5 ? 1 : -1, n = 2 + Math.floor(rnd() * 7);
  const planted = rnd() < 0.5; const xs = Array.from({ length: nv }, () => Math.floor(rnd() * 26)); const eqs = [];
  for (let e = 0; e < n; e++) { const a = Math.floor(rnd() * nnu), b = Math.floor(rnd() * nnu), r = p ? nnu + Math.floor(rnd() * p) : -1;
    const c = [[a, 1], [b, -s]]; if (r >= 0) c.push([r, -1]);
    let rhs = Math.floor(rnd() * 26); if (planted) { rhs = xs[a] - s * xs[b] - (r >= 0 ? xs[r] : 0); rhs = ((rhs % 26) + 26) % 26; }
    eqs.push({ c, r: rhs }); }
  const gauge = (s === 1 || p > 0); // invariance nu -> nu+c : cles -> cles+(1-s)c n existe que si p > 0 quand s = -1
  const d = L.decide(nv, nnu, eqs, gauge, 1e6); const b = brute(nv, nnu, eqs);
  tot++; if (b) pos++; if (!d.resolved) unres++; if (d.cons !== b) { bad++; if (bad < 4) out += 'DESACCORD it=' + it + ' nnu=' + nnu + ' p=' + p + ' s=' + s + ' ' + JSON.stringify(eqs) + ' decide=' + d.cons + ' brute=' + b + '\n'; }
}
out += 'instances ' + tot + ', avec solution injective (brute) ' + pos + ', non resolues ' + unres + ', desaccords ' + bad + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'verif_lin17.txt'), out); console.log(out);
