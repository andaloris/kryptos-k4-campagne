// W9-C : flux externes du lot A2 de la carte W7-C.
// Ce que fait ce module : (1) GR = flux Gromark par amorce de 2 a 5 chiffres, deux regles de recurrence (R1 : k_n = k_{n-L} + k_{n-L+1} ;
//   R2 : k_n = k_{n-1} + k_{n-L}), mod 10, 100 termes ; flux identiques fusionnes (comptes dans mult) ;
//   (2) RK = fenetres distinctes de 97 lettres des textes de la sculpture (work/W6-R/textes.txt, meme liste que W8-A : 17 430).
// Usage : module (require('./ext.js')).  Pour compter : node ext.js    Entrees : common.js, ../W6-R/textes.txt.   Date : 16/12/2026.
'use strict';
const C = require('./common.js');
function gromark(rule, primer, n) {
  const g = primer.slice(), L = primer.length;
  while (g.length < n) { const m = g.length; g.push(rule === 1 ? (g[m - L] + g[m - L + 1]) % 10 : (g[m - 1] + g[m - L]) % 10); }
  return g;
}
// renvoie { n, arr (Uint8Array n*100), id(s), mult(s), total (flux avant fusion) }
function loadGR() {
  const seen = new Map(), ids = [], mult = [], rows = []; let total = 0;
  for (const rule of [1, 2]) for (let L = 2; L <= 5; L++) for (let z = 0; z < Math.pow(10, L); z++) {
    const pr = []; let q = z; for (let i = 0; i < L; i++) { pr.unshift(q % 10); q = Math.floor(q / 10); }
    const g = gromark(rule, pr, 100); total++;
    const key = g.join('');
    if (seen.has(key)) { mult[seen.get(key)]++; continue; }
    seen.set(key, ids.length); ids.push('GR' + rule + '_' + pr.join('')); mult.push(1); rows.push(g);
  }
  const arr = new Uint8Array(rows.length * 100); rows.forEach((g, s) => arr.set(g, s * 100));
  return { n: rows.length, arr, S: 100, id: (s) => ids[s], mult: (s) => mult[s], total, kind: 'GR' };
}
// renvoie { n, arr[aK] (Uint8Array n*100, indices dans l'alphabet aK, 97 lettres + 3 de remplissage), id(s), total }
function loadRK() {
  const T = C.loadTexts(), seen = new Map(), src = [];
  for (let ti = 0; ti < T.length; ti++) for (let off = 0; off + 97 <= T[ti].t.length; off++) {
    const key = T[ti].t.slice(off, off + 97).join(',');
    if (!seen.has(key)) { seen.set(key, src.length); src.push({ name: T[ti].name, ti, off }); }
  }
  const W = src.length, arr = {};
  for (const a of ['std', 'KA']) {
    arr[a] = new Uint8Array(W * 100);
    src.forEach((s, w) => { const t = T[s.ti].t; for (let k = 0; k < 97; k++) arr[a][w * 100 + k] = C.AIDX[a][t[s.off + k]]; });
  }
  return { n: W, arr, S: 100, id: (w) => src[w].name + '@' + src[w].off, mult: () => 1, total: W, kind: 'RK' };
}
module.exports = { gromark, loadGR, loadRK };
if (require.main === module) {
  const g = loadGR(), r = loadRK();
  console.log('GR : flux ' + g.total + ' avant fusion, ' + g.n + ' distincts ; RK : ' + r.n + ' fenetres distinctes');
}
