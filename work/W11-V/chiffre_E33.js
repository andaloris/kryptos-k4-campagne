// W11-V chiffre_E33.js -- chiffreur à l'aveugle pour l'audit de E33 (W7-M), écrit d'après le TEXTE du brief et de
// results/W7-M.md, et la grille gravée work/W7-M/grille.txt (données validées, pas du code).
// Lancer : node chiffre_E33.js (depuis work/W11-V). Lit work/W7-M/grille.txt, work/W4-G/clairs.txt.
// Écrit temoins_E33.txt ; affiche les secrets.
// Conventions : rangées gravées 0-indexées (chiffré : 0..27, K4 = rangée 24 col 27-30 puis rangées 25-27 entières) ;
//   case de K4 (r, c), c = colonne dans la rangée calée à gauche, 0-indexée. Lettre de clé = source[r+dr][c+dc] (sans miroir)
//   ou source[r+dr][31-c+dc] (miroir). Les rangées de la source sont numérotées dans la source (0-indexées).
//   Flux : idxC(C) = idxP(P) + idxK(K) (forme C-P), = idxK(K) - idxP(P) (C+P), = idxP(P) - idxK(K) (P-C), chaque alphabet std ou KRYPTOS.
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const lines = fs.readFileSync(path.join(__dirname, '..', 'W7-M', 'grille.txt'), 'utf8').split(/\r?\n/);
const ct = [], tab = []; let cur = null;
for (const l of lines) {
  if (l.startsWith('# CHIFFR')) { cur = ct; continue; }
  if (l.startsWith('# TABLEAU')) { cur = tab; continue; }
  if (l.startsWith('#') || !cur) continue;
  const m = l.match(/^\s*\d+ \[(\d+)\] (.*)$/); if (m) cur.push(m[2].substr(0, +m[1]).padEnd(+m[1]));
}
// cases de K4
const cells = []; cells.push(...[27, 28, 29, 30].map(c => [24, c]));
for (let r = 25; r <= 27; r++) for (let c = 0; c < 31; c++) cells.push([r, c]);
if (cells.map(([r, c]) => ct[r][c]).join('') !== L.K4) throw new Error('grille K4');
const clairs = L.clairs();
function make(name, P, src, dr, dc, mirror, Ap, Ac, Ak, form) {
  let C = '';
  cells.forEach(([r, c], t) => {
    const row = src[r + dr]; const cc = mirror ? 31 - c + dc : c + dc; const K = row[cc];
    if (!K || !/[A-Z]/.test(K)) throw new Error(`${name} case hors source t=${t}`);
    const p = Ap.indexOf(P[t]), k = Ak.indexOf(K);
    const v = form === 'C-P' ? p + k : form === 'C+P' ? k - p : p - k;
    C += Ac[L.mod(v, 26)];
  });
  return C;
}
const out = [];
const T1 = make('E33-T1', clairs[4], tab, -18, 0, false, L.STD, L.STD, L.STD, 'C+P');
out.push(['E33-T1', T1]);
console.log('E33-T1 clair=clairs[4] ; source tableau entier (28 rangées) ; dr=-18 dc=0 ; sans miroir ; calage gauche ; P std, C std, clé std ; forme C+P (Beaufort)');
const T2 = make('E33-T2', clairs[1], ct.slice(0, 14), -14, -1, true, L.KRY, L.KRY, L.STD, 'P-C');
out.push(['E33-T2', T2]);
console.log('E33-T2 clair=clairs[1] ; source panneau K1+K2 (rangées 0-13 du chiffré) ; dr=-14 dc=-1 ; MIROIR (31-c+dc) ; calage gauche ; P KRYPTOS, C KRYPTOS, clé lue en std ; forme P-C (Variante)');
fs.writeFileSync(path.join(__dirname, 'temoins_E33.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
