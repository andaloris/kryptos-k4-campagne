// work/W23-A/tableau23.js : sous-agent W23-A. TABLEAU SANS TEXTE (aucun chiffre, aucun melange) : par decalage L, nombre d'aretes
//   (equations entre deux lettres claires connues, apres chainage a travers les positions inconnues) et nombre de verifications
//   possibles v = aretes - (lettres touchees - composantes), pour le test par chaines ; version AC(L2) avec coupure ; nombre de cellules par lot.
// Usage   : node work/W23-A/tableau23.js > work/W23-A/tableau_sans_texte.txt
// Entrees : work/W6-F/jeux.json (positions connues). Sorties : stdout.
'use strict';
const fs = require('fs'); const N = 97;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(-1); J.pairs.forEach(p => { KN[p.pos] = p.p.charCodeAt(0) - 65; });
function edges(L, L2) { const E = [];
  for (let r = 0; r < L; r++) { let a = -1;
    for (let i = r; i < N; i += L) { const valid = i >= L && i >= L2;
      if (!valid) { a = KN[i] >= 0 ? i : -1; continue; }
      if (KN[i] >= 0) { if (a >= 0) E.push([KN[i], KN[a]]); a = i; } } }
  return E; }
function vOf(E) { if (!E.length) return 0; const par = {}; const f = x => par[x] === x ? x : (par[x] = f(par[x]));
  for (const [u, v] of E) { if (!(u in par)) par[u] = u; if (!(v in par)) par[v] = v; par[f(u)] = f(v); }
  const nodes = Object.keys(par).length, comps = new Set(Object.keys(par).map(x => f(+x))).size; return E.length - (nodes - comps); }
let out = 'TABLEAU SANS TEXTE W23-A (positions 0-indexees ; connus 21-33 et 63-73)\n';
out += 'L : aretes / v possible (lots A-D place a et b ; independants de s et du tableau)\n';
let line = [], maxL = 0;
for (let L = 1; L <= 96; L++) { const E = edges(L, 0); if (E.length) maxL = L; line.push(L + ':' + E.length + '/v' + vOf(E)); }
out += line.join(' ') + '\nDernier decalage avec arete : ' + maxL + ' ; decalages sans arete (53-96) : cellules triviales (coherentes a v=0 pour tout texte).\n';
const nzL = []; for (let L = 1; L <= 96; L++) if (edges(L, 0).length) nzL.push(L);
out += 'Decalages avec au moins une arete : ' + nzL.length + ' (' + nzL.join(',') + ')\n';
// AC : par L2, nombre de decalages L avec arete, somme des aretes
out += 'Lot A (AC place a) : par L2 : nombre de decalages L ayant >= 1 arete / aretes totales sur L 1-12 (somme) / v max sur L 1-12\n'; const ac = [];
let totCells = 0;
for (let L2 = 1; L2 <= 96; L2++) { let nl = 0, se = 0, vm = 0; for (let L = 1; L <= 96; L++) { const E = edges(L, L2); if (E.length) { nl++; if (L <= 12) { se += E.length; vm = Math.max(vm, vOf(E)); } } } ac.push(L2 + ':' + nl + '/' + se + '/v' + vm); }
out += ac.join(' ') + '\n';
const nL = nzL.length;
out += '\nNOMBRE DE CELLULES PAR TEXTE (cellule = L, s, tableau, [flux, e, place]) ; "avec arete" = decalages 1-52 ayant au moins une arete (' + nL + ')\n';
out += 'R0 : 96 x 2 x 2 = 384 (dont ' + (96 - nL) * 4 + ' triviales sans arete)\n';
out += 'A  : AC(L2 1-96) x e(2) x 384 = ' + 96 * 2 * 384 + '\n';
out += 'B  : RK 17430 x e(2) x places(3) x ' + nL * 4 + ' (avec arete) = ' + 17430 * 2 * 3 * nL * 4 + '\n';
out += 'C  : V p 1-8 x ' + nL * 4 + ' = ' + 8 * nL * 4 + ' ; PG p 1-8 x d 1-25 x ' + nL * 4 + ' = ' + 8 * 25 * nL * 4 + '\n';
out += 'D  : GR 221082 x e(2) x places(3) x (L 1-12 : 48) = ' + 221082 * 2 * 3 * 48 + ' ; L 13-52 : x ' + (nL - 12) * 4 + ' = ' + 221082 * 2 * 3 * (nL - 12) * 4 + '\n';
console.log(out);
