// tableau22.js -- W22-A : tableau SANS TEXTE (structure seule : aucun chiffre de K4 ni des melanges n'est lu).
// Role   : cellules par lot ; pour chaque decalage L : positions utilisables, lettres claires distinctes, verifications maximales par modele
//          (P : n - lettres claires distinctes ; M : n - valeurs distinctes de f = A(P)+s x, min sur les 2 tableaux et 2 signes ; X1 : aretes hors arbre ;
//          cle libre : cycles de (lettres, rangs) pour p = 1..7 ; C : depend des lettres chiffrees, donc du texte : non donne ici, borne n - 1).
// Usage  : node tableau22.js > tableau_sans_texte.txt
'use strict';
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const jeux = JSON.parse(fs.readFileSync(path.join(R0, 'W6-F', 'jeux.json'), 'utf8'));
const KPOS = jeux.pairs.map(o => o.pos), KLET = jeux.pairs.map(o => o.p); const known = {}; KPOS.forEach((p, i) => { known[p] = KLET[i]; });
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ']; const m26 = x => ((x % 26) + 26) % 26;
const LAGS = []; for (let L = 1; L <= 12; L++) LAGS.push(L); for (let L = 30; L <= 52; L++) LAGS.push(L);
const out = [];
out.push('# Tableau sans texte W22-A (structure seule). Positions 0-indexees ; connus : 21-33 et 63-73 ; 13 lettres claires distinctes.');
out.push('# Nombre de cellules par lot (35 decalages AP, 2 tableaux, 2 signes pour chaque flux ; flux : AC 96, AP 35, PG 575, RK 17430, GR 221082)');
const NAP = 35, NPG = 575, NRK = 17430, NGR = 221082;
const lots = [['A1 X2(P) none', NAP * 4], ['A2 X2(P) AC', NAP * 96 * 8], ['A3 X2(P) AP2 (L1<L2)', NAP * (NAP - 1) / 2 * 8], ['A4 X2(P) PG', NAP * NPG * 8], ['A5 X2(P) RK', NAP * NRK * 8], ['A6 X2(P) GR', NAP * NGR * 8], ['A7 X2 cle libre p1-7', NAP * 2 * 2 * 7],
  ['B1 X3(C) none', NAP * 4], ['B3 X3(C) AP2 (L1<L2)', NAP * (NAP - 1) / 2 * 8], ['B4 X3(C) PG', NAP * NPG * 8], ['B5 X3(C) RK', NAP * NRK * 8], ['B6 X3(C) GR', NAP * NGR * 8],
  ['C1 X4(M) none', NAP * 4], ['C2 X4(M) AC', NAP * 96 * 8], ['C3 X4(M) AP2 ordonne', NAP * NAP * 8], ['C4 X4(M) PG', NAP * NPG * 8], ['C5 X4(M) RK', NAP * NRK * 8], ['C6 X4(M) GR', NAP * NGR * 8],
  ['D1 X1 none', NAP * 4], ['D2 X1 AC', NAP * 96 * 8], ['D4 X1 PG', NAP * NPG * 8], ['D5 X1 RK', NAP * NRK * 8], ['D6 X1 GR', NAP * NGR * 8]];
let tot = 0; for (const [n, c] of lots) { out.push(n + '\t' + c); tot += c; } out.push('TOTAL cellules (par texte) ' + tot + ' ; x 21 textes');
out.push('# Par decalage L : n = positions utilisables ; dP = lettres claires distinctes ; vP = n - dP ; vM(min) / vM(max) sur 2 tableaux x 2 signes ; vX1 = aretes hors arbre ; vPK[p] = cycles (cle libre)');
out.push('L\tn\tdP\tvP\tvM_min\tvM_max\tvX1\tvPK_p1..p7');
for (const L of LAGS) {
  const us = KPOS.filter(i => known[i - L] !== undefined); const n = us.length; const dP = new Set(us.map(i => known[i])).size;
  let vmin = 99, vmax = -1; for (const T of TAB) for (const s of [1, -1]) { const f = new Set(us.map(i => m26(T.indexOf(known[i]) + s * T.indexOf(known[i - L])))); const v = n - f.size; vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); }
  // X1 : graphe lettres, aretes (P_i, P_(i-L))
  const par = {}; const fd = x => { while (par[x] !== x) x = par[x]; return x; }; for (const i of us) { par[known[i]] = known[i]; par[known[i - L]] = known[i - L]; } let nt = 0; for (const i of us) { const a = fd(known[i]), b = fd(known[i - L]); if (a === b) nt++; else par[a] = b; }
  // PK : graphe lettres - rangs
  const pk = []; for (let p = 1; p <= 7; p++) { const q = {}; const f2 = x => { while (q[x] !== x) x = q[x]; return x; }; for (const i of us) { q['L' + known[i]] = 'L' + known[i]; q['R' + (i % p)] = 'R' + (i % p); } let c = 0; for (const i of us) { const a = f2('L' + known[i]), b = f2('R' + (i % p)); if (a === b) c++; else q[a] = b; } pk.push(c); }
  out.push([L, n, dP, n - dP, vmin, vmax, nt, pk.join(',')].join('\t')); }
out.push('# Troisieme etage AC(L2) : exige i >= L2 ; positions utilisables au plus n(L1) ; pour L2 <= 21 aucune perte ; 22-33 perte partielle du bloc 1 ; 34-62 bloc 1 perdu ; 63-73 bloc 2 partiel ; >= 74 : aucune position (cellule a 0 verification, coherente partout)');
let zero = 0, tot2 = 0; for (const L of LAGS) for (let L2 = 1; L2 <= 96; L2++) { const nn = KPOS.filter(i => known[i - L] !== undefined && i >= L2).length; tot2++; if (nn === 0) zero++; } out.push('AC : cellules (L1,L2) sans position utilisable : ' + zero + ' sur ' + tot2);
let zero3 = 0; for (let a = 0; a < NAP; a++) for (let b = a + 1; b < NAP; b++) { const nn = KPOS.filter(i => known[i - LAGS[a]] !== undefined && known[i - LAGS[b]] !== undefined).length; if (nn === 0) zero3++; } out.push('AP2 (paires L1<L2) sans position utilisable : ' + zero3 + ' sur ' + (NAP * (NAP - 1) / 2));
console.log(out.join('\n'));
