// acm_une.js : session principale, vague 28 (26/12). Diagnostic d'UNE cellule du lot « autocle en premier, masque,
// fenetre » : ecrit les equations nu(g_i) - s1 nu(g_{i-L1}) = A(P_i) et les resout par FORCE BRUTE independante
// (propagation par composante avec les 26 valeurs de racine, sans le code de verif_acm.js), pour departager un temoin
// manque. Usage : node work/W28-V/acm_une.js <fichier de textes> <id> <fenetre> <L1> <s1> <s2> <tableau>
'use strict';
const fs = require('fs'), [FT, ID, Ws, L1s, s1s, s2s, tbs] = process.argv.slice(2), w = +Ws, L1 = +L1s, s1 = +s1s, s2 = +s2s, tb = +tbs, N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], A = AL[tb], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const T = fs.readFileSync(FT, 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[0] === ID)[1].trim();
const W = [], vues = new Set();
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); W.push(sub); } }
const g = Array.from({ length: N }, (_, i) => m26(A.indexOf(T[i]) + s2 * A.indexOf(W[w][i])));
const E = J.pairs.filter(p => p.pos >= L1).map(p => ({ i: p.pos, a: g[p.pos], b: g[p.pos - L1], c: A.indexOf(p.p) }));
console.log('equations ' + E.length + ' : ' + E.map(e => 'nu(' + e.a + ')' + (s1 > 0 ? '-' : '+') + 'nu(' + e.b + ')=' + e.c + '@' + e.i).join(' '));
const noeuds = [...new Set(E.flatMap(e => [e.a, e.b]))]; console.log('noeuds ' + noeuds.length);
// force brute : composantes, puis pour chaque composante les valeurs de racine qui satisfont toutes ses equations
const comp = new Map(); let nc = 0; for (const x of noeuds) if (!comp.has(x)) { const k = nc++, pile = [x]; comp.set(x, k); while (pile.length) { const y = pile.pop(); for (const e of E) { if (e.a === y && !comp.has(e.b)) { comp.set(e.b, k); pile.push(e.b); } if (e.b === y && !comp.has(e.a)) { comp.set(e.a, k); pile.push(e.a); } } } }
const sols = [];
for (let k = 0; k < nc; k++) { const xs = noeuds.filter(x => comp.get(x) === k), es = E.filter(e => comp.get(e.a) === k), L = [];
  for (let r = 0; r < 26; r++) { const val = new Map([[xs[0], r]]); let ch = true, ok = true;
    while (ch && ok) { ch = false; for (const e of es) { const ha = val.has(e.a), hb = val.has(e.b);
        if (ha && hb) { if (m26(val.get(e.a) - s1 * val.get(e.b) - e.c)) ok = false; } else if (ha) { val.set(e.b, m26(s1 * (val.get(e.a) - e.c))); ch = true; } else if (hb) { val.set(e.a, m26(s1 * val.get(e.b) + e.c)); ch = true; } } }
    if (ok && new Set(val.values()).size === val.size) L.push([...val.values()]); }
  console.log('composante ' + k + ' : noeuds ' + xs.length + ', equations ' + es.length + ', valeurs de racine possibles ' + L.length); sols.push(L); }
function rec(k, pris) { if (k === nc) return true; for (const v of sols[k]) if (v.every(x => !pris.has(x))) { v.forEach(x => pris.add(x)); if (rec(k + 1, pris)) return true; v.forEach(x => pris.delete(x)); } return false; }
console.log('verdict par force brute : ' + (sols.every(L => L.length) && rec(0, new Set()) ? 'COHERENT' : 'INCOHERENT'));
