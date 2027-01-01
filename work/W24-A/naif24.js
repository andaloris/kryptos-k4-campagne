// W24-A naif24.js : DENOMBREMENT NAIF de la partie 2 (ecrit a part : n'importe ni w24a.cs ni chiffreur24.js ; aucune jointure, enumeration brute de tous les systemes).
// Role : sur une portee reduite (RK : limR premieres fenetres de fenetres.txt ; GR : limG premiers flux de gr_flux.txt), liste TOUS les systemes coherents a v >= 4
//        (c libre) pour un lot et des textes donnes, au meme format de noms que le solveur, pour comparaison exacte avec la sortie W24_LISTALL=1 du solveur.
// Usage : node work/W24-A/naif24.js <lot> <textes> <limR> <limG> <sortie>      Sortie : lignes "texte<TAB>flux<TAB>c<TAB>v<TAB>noms tries"
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const mod = x => ((x % 26) + 26) % 26;
const [lot, textsf, limR, limG, outf] = process.argv.slice(2);
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8')); const pairs = J.pairs.slice().sort((a, b) => a.pos - b.pos);
const fen = fs.readFileSync(path.join(D, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean).slice(0, +limR);
const gr = fs.readFileSync(path.join(D, 'gr_flux.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')).slice(0, +limG);
const texts = fs.readFileSync(textsf, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
const nA = [...lot].filter(c => c === 'A').length, nR = [...lot].filter(c => c === 'R').length, nG = [...lot].filter(c => c === 'G').length;
const out = [];
// combinaisons croissantes d'indices
function combos(n, k) { const res = []; const rec = (start, cur) => { if (cur.length === k) { res.push(cur.slice()); return; } for (let i = start; i < n; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); } }; rec(0, []); return res; }
const accs = combos(96, nA).map(c => c.map(x => x + 1));
const rcs = combos(fen.length, nR), gcs = combos(gr.length, nG);
const signs = k => { const r = []; for (let m = 0; m < (1 << k); m++) r.push(Array.from({ length: k }, (_, i) => (m >> i & 1) ? -1 : 1)); return r; };
const sA = signs(nA), sR = signs(nR), sG = signs(nG);
for (const [tid, T] of texts) {
  for (let a = 0; a < 2; a++) {
    const A = ALPH[a]; const C = [...T].map(ch => A.indexOf(ch));
    const winv = fen.map(w => pairs.map(p => A.indexOf(w[p.pos])));
    const grv = gr.map(([id, s]) => pairs.map(p => +s[p.pos]));
    for (let f = 0; f < 2; f++) {
      const d = pairs.map(p => f === 0 ? mod(C[p.pos] - A.indexOf(p.p)) : mod(C[p.pos] + A.indexOf(p.p)));
      for (const ac of accs) {
        const lmax = nA ? ac[nA - 1] : 0; const js = []; pairs.forEach((p, j) => { if (p.pos >= lmax) js.push(j); }); if (js.length < 5) continue;
        for (const sa of sA) {
          const base = js.map(j => { let v = d[j]; ac.forEach((L, q) => { v -= sa[q] * A.indexOf(T[pairs[j].pos - L]); }); return v; });
          for (const rc of rcs) for (const sr of sR) {
            const b2 = base.map((v, jj) => { let x = v; rc.forEach((w, q) => { x -= sr[q] * winv[w][js[jj]]; }); return x; });
            for (const gc of gcs) for (const sg of sG) {
              if (gc.some((g, q) => g === 0 && sg[q] < 0)) continue;
              const y0 = mod(b2[0] - gc.reduce((s, g, q) => s + sg[q] * grv[g][js[0]], 0)); let ok = true;
              for (let jj = 1; jj < js.length && ok; jj++) { if (mod(b2[jj] - gc.reduce((s, g, q) => s + sg[q] * grv[g][js[jj]], 0)) !== y0) ok = false; }
              if (!ok) continue;
              const names = []; ac.forEach((L, q) => names.push('AC' + L + (sa[q] > 0 ? '+' : '-'))); rc.forEach((w, q) => names.push('RK' + w + (sr[q] > 0 ? '+' : '-'))); gc.forEach((g, q) => names.push(gr[g][0] + (sg[q] > 0 ? '+' : '-')));
              out.push(tid + '\ta' + a + (f === 0 ? 'c-p' : 'c+p') + '\t' + y0 + '\t' + (js.length - 1) + '\t' + names.sort().join('|'));
            }
          }
        }
      }
    }
  }
}
fs.writeFileSync(outf, out.sort().join('\n') + '\n'); console.log(lot + ' : ' + out.length + ' systemes coherents a v >= 4');
