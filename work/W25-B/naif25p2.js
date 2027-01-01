// W25-B naif25p2.js : DENOMBREMENT NAIF de la partie 2 aux deltas +1 / -1 (ecrit a part : n'importe ni w25b.cs ni enc25a.js ; AUCUNE jointure, AUCUN pre-calcul de classes : une enumeration separee pour CHAQUE g).
// Role : sur une portee reduite (RK : limR premieres fenetres de work/W24-A/fenetres.txt ; GR : limG premiers flux de gr_flux.txt), liste TOUS les systemes coherents a v >= 4 (c libre) d'un lot et de textes donnes,
//   pour chaque g (34..63 si delta +1, 34..62 si delta -1) : lecture AC a l'indice vrai, source grave selon g, equation retiree si la source est la lettre omise ; puis DEDOUBLONNE les g de meme
//   systeme (memes flux, memes positions utilisables, memes sources gravees lues aux positions utilisables). Meme format de noms que le solveur (sans le suffixe @g), pour comparaison exacte.
// Usage : node work/W25-B/naif25p2.js <lot> <delta> <textes> <limR> <limG> <sortie>      Sortie : lignes "texte<TAB>flux<TAB>c<TAB>v<TAB>noms tries" (triees)
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const mod = x => ((x % 26) + 26) % 26;
const [lot, deltaS, textsf, limR, limG, outf] = process.argv.slice(2); const delta = +deltaS;
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8')); const pairs = J.pairs.slice().sort((a, b) => a.pos - b.pos);
const xs = pairs.map(p => (p.pos <= 33 ? p.pos : p.pos + delta));
const fen = fs.readFileSync(path.join(W, 'W24-A', 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean).slice(0, +limR);
const gr = fs.readFileSync(path.join(W, 'W24-A', 'gr_flux.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')).slice(0, +limG);
const texts = fs.readFileSync(textsf, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
const nA = [...lot].filter(c => c === 'A').length, nR = [...lot].filter(c => c === 'R').length, nG = [...lot].filter(c => c === 'G').length;
const gset = []; for (let g = 34; g <= (delta === 1 ? 63 : 62); g++) gset.push(g);
function src(z, g) { if (z < 0) return -2; let s; if (delta === 1) { if (z < g) s = z; else if (z === g) return -1; else s = z - 1; } else s = z < g ? z : z + 1; return s >= 0 && s < 97 ? s : -2; }
const combos = (n, k) => { const res = []; const rec = (st, cur) => { if (cur.length === k) { res.push(cur.slice()); return; } for (let i = st; i < n; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); } }; rec(0, []); return res; };
const signs = k => { const r = []; for (let m = 0; m < (1 << k); m++) r.push(Array.from({ length: k }, (_, i) => (m >> i & 1) ? -1 : 1)); return r; };
const LAGS = [1, 2, 3, 5, 8, 10, 11, 15, 20, 30, 33, 34, 35, 40, 41, 45, 60, 64, 65, 66, 67, 69, 70, 75]; // sous-ensemble de lags (portee reduite ; le solveur est filtre de meme a la comparaison)
const accs = combos(LAGS.length, nA).map(c => c.map(x => LAGS[x])), rcs = combos(fen.length, nR), gcs = combos(gr.length, nG);
const sA = signs(nA), sR = signs(nR), sG = signs(nG); const out = [];
for (const [tid, T] of texts) for (let a = 0; a < 2; a++) {
  const A = ALPH[a]; const C = [...T].map(ch => A.indexOf(ch));
  const winv = fen.map(w => pairs.map((p, j) => A.indexOf(w[xs[j]]))), grv = gr.map(([id, s]) => pairs.map((p, j) => +s[xs[j]]));
  for (let f = 0; f < 2; f++) {
    const d = pairs.map(p => f === 0 ? mod(C[p.pos] - A.indexOf(p.p)) : mod(C[p.pos] + A.indexOf(p.p)));
    for (const ac of accs) { const lmax = nA ? ac[nA - 1] : 0; const seenOut = new Set();
      for (const g of gset.length && nA ? gset : [0]) {
        const js = []; pairs.forEach((p, j) => { if (xs[j] >= lmax && ac.every(L => src(xs[j] - L, g) >= 0)) js.push(j); }); if (js.length < 5) continue;
        // classe : sources gravees lues aux positions utilisables (aucun pre-calcul : relues ici pour CHAQUE g)
        const sigAC = ac.map(L => js.map(j => src(xs[j] - L, g)).join(',')).join('|') + '#' + js.join(',');
        for (const sa of sA) {
          const base = js.map(j => { let v = d[j]; ac.forEach((L, q) => { v -= sa[q] * A.indexOf(T[src(xs[j] - L, g)]); }); return v; });
          for (const rc of rcs) for (const sr of sR) {
            const b2 = base.map((v, jj) => { let x = v; rc.forEach((w, q) => { x -= sr[q] * winv[w][js[jj]]; }); return x; });
            for (const gc of gcs) for (const sg of sG) {
              if (gc.some((gg, q) => gg === 0 && sg[q] < 0)) continue;
              const y0 = mod(b2[0] - gc.reduce((s, gg, q) => s + sg[q] * grv[gg][js[0]], 0)); let ok = true;
              for (let jj = 1; jj < js.length && ok; jj++) { if (mod(b2[jj] - gc.reduce((s, gg, q) => s + sg[q] * grv[gg][js[jj]], 0)) !== y0) ok = false; }
              if (!ok) continue;
              const names = []; ac.forEach((L, q) => names.push('AC' + L + (sa[q] > 0 ? '+' : '-'))); rc.forEach((w, q) => names.push('RK' + w + (sr[q] > 0 ? '+' : '-'))); gc.forEach((gg, q) => names.push(gr[gg][0] + (sg[q] > 0 ? '+' : '-')));
              const line = tid + '\ta' + a + (f === 0 ? 'c-p' : 'c+p') + '\t' + y0 + '\t' + (js.length - 1) + '\t' + names.sort().join('|'); const kk = sigAC + '#' + line; if (!seenOut.has(kk)) { seenOut.add(kk); out.push(line); }
            }
          }
        }
      }
    }
  }
}
fs.writeFileSync(outf, out.sort().join('\n') + '\n'); console.log(lot + ' delta ' + delta + ' : ' + out.length + ' systemes coherents a v >= 4 (un par classe de g, dedoublonnage APRES evaluation de chaque g)');
