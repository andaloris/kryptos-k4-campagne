// W16-E scan16.js : cherche des structures (T, p1, p2) de temoins avec p1 ou p2 dans 27-52 et h >= 6 (h calcule par union-find, independamment du solveur).
// Usage : node scan16.js > scan16.txt   Entrees : lib16.js. Sortie : lignes "famille desc p1 p2 h".
'use strict';
const L = require('./lib16.js')(); const { CPOS, N } = L;
function hOf(T, p1, p2) { const par = new Map(); const find = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  let nodes = 0, comps = 0; for (let j = 0; j < 24; j++) { const a = 'a' + (CPOS[j] % p1), b = 'b' + (T[CPOS[j]] % p2); for (const x of [a, b]) if (!par.has(x)) { par.set(x, x); nodes++; comps++; } const ra = find(a), rb = find(b); if (ra !== rb) { par.set(ra, rb); comps--; } } return 24 - (nodes - comps); }
const C = [];
for (let w = 5; w <= 20; w++) for (const iv of [false, true]) { C.push(['route', 'spirale w=' + w + (iv ? ' inv' : ''), () => { let T = L.routeSpirale(w, 0, true, true, 0); return iv ? L.inv(T) : T; }]); C.push(['route', 'diag w=' + w + (iv ? ' inv' : ''), () => { let T = L.routeDiag(w, 0, true); return iv ? L.inv(T) : T; }]); C.push(['route', 'boust w=' + w + (iv ? ' inv' : ''), () => { let T = L.routeBoustroCol(w, 0); return iv ? L.inv(T) : T; }]); }
for (let r = 2; r <= 48; r += 1) for (const off of [0, 3, 7]) for (const iv of [false, true]) C.push(['rail', 'rail r=' + r + ' off=' + off + ' bas=false' + (iv ? ' inv' : ''), () => { let T = L.rail(r, off, false); return iv ? L.inv(T) : T; }]);
for (let w1 = 3; w1 <= 30; w1 += 1) for (const w2 of [4, 7, 9, 11, 14]) for (const iv of [false, true]) C.push(['rot', 'rot2 w1=' + w1 + ' horaire w2=' + w2 + ' horaire' + (iv ? ' inv' : ''), () => { let T = L.rotT([[w1, true], [w2, true]], 0); return iv ? L.inv(T) : T; }]);
const out = [];
for (const [fam, d, f] of C) { const T = f(); for (let p1 = 2; p1 <= 52; p1++) for (let p2 = 2; p2 <= 52; p2++) { if (p1 <= 26 && p2 <= 26) continue; const h = hOf(T, p1, p2); if (h >= 6) out.push(fam + '\t' + d + '\t' + p1 + '\t' + p2 + '\t' + h); } }
console.log(out.length + ' structures h>=6'); console.log(out.join('\n'));
