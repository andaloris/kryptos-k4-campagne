// W13-S : controle independant par la session principale (18/12). Usage : node verif_principale.js > verif_principale.txt
// Refait, sans reprendre lib.js ni run.js du sous-agent, le coeur de la fiche sur le JEU DE BASE :
//   1. classes de jeux de periodes (equivalents, force >= 4, 0 < force < 4, force 0) pour 3 cles (p <= 26) et 4 cles (p <= 16) ;
//   2. nombre de systemes (jeu de periodes x flux) coherents pour K4, par tranche de force ;
//   3. les temoins T01 a T04 de temoins_ct.txt sont-ils coherents a leurs periodes et sur leur flux.
// Methode : une equation par lettre connue, somme des cles = d (mod 26) ; elimination de Gauss ecrite ici, mod 2 puis mod 13.
// Lecture seule, un fil, quelques secondes.
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const KNOWN = []; for (const [s, w] of [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']]) for (let i = 0; i < w.length; i++) KNOWN.push([s + i, w[i]]);
const FLUX = [[0, -1, 'std C-P'], [0, 1, 'std C+P'], [1, -1, 'KRY C-P'], [1, 1, 'KRY C+P']];
const inv13 = x => { for (let y = 1; y < 13; y++) if ((x * y) % 13 === 1) return y; return 0; };

// second membre pour un texte et un flux
function membres(ct, a, signe) { return KNOWN.map(([i, ch]) => { const c = ALPH[a].indexOf(ct[i]), p = ALPH[a].indexOf(ch); return ((c + signe * p) % 26 + 26) % 26; }); }
// lignes de coefficients : une inconnue par (cle j, residu i mod p_j)
function lignes(P) {
  const off = []; let n = 0; for (const p of P) { off.push(n); n += p; }
  return { n, rows: KNOWN.map(([i]) => { const r = new Array(n).fill(0); P.forEach((p, j) => { r[off[j] + (i % p)] = 1; }); return r; }) };
}
// Gauss mod q sur [A | b] ; rend { rang, coherent }
function gauss(rows, b, q, n) {
  const M = rows.map((r, k) => r.map(v => v % q).concat([b[k] % q])); let rang = 0;
  for (let col = 0; col < n && rang < M.length; col++) {
    let piv = -1; for (let r = rang; r < M.length; r++) if (M[r][col] !== 0) { piv = r; break; }
    if (piv < 0) continue;
    const t = M[piv]; M[piv] = M[rang]; M[rang] = t;
    const iv = q === 2 ? 1 : inv13(M[rang][col]);
    for (let c = col; c <= n; c++) M[rang][c] = (M[rang][c] * iv) % q;
    for (let r = 0; r < M.length; r++) if (r !== rang && M[r][col] !== 0) { const f = M[r][col]; for (let c = col; c <= n; c++) M[r][c] = ((M[r][c] - f * M[rang][c]) % q + q) % q; }
    rang++;
  }
  let coherent = true; for (let r = rang; r < M.length; r++) if (M[r][n] !== 0) coherent = false;
  return { rang, coherent };
}
function jeux(m, pmax) { const L = []; const rec = (deb, cur) => { if (cur.length === m) { L.push(cur.slice()); return; } for (let p = deb; p <= pmax; p++) { cur.push(p); rec(p + 1, cur); cur.pop(); } }; rec(2, []); return L; }
const equivalent = P => P.some((p, a) => P.some((q, b) => a !== b && q % p === 0));
function force(P) { const { n, rows } = lignes(P), z = new Array(KNOWN.length).fill(0); const r2 = gauss(rows, z, 2, n).rang, r13 = gauss(rows, z, 13, n).rang; return { r2, r13, f: (KNOWN.length - r2) * Math.log10(2) + (KNOWN.length - r13) * Math.log10(13) }; }
function coherent(ct, P, a, signe) { const { n, rows } = lignes(P), b = membres(ct, a, signe); return gauss(rows, b, 2, n).coherent && gauss(rows, b, 13, n).coherent; }

console.log('Controle independant de W13-S, jeu de base -- ' + new Date().toLocaleString('fr-FR'));
const tranches = { '0<f<1': 0, '1<=f<2': 0, '2<=f<4': 0, 'f>=4': 0 };
let fp = 0;
for (const [m, pmax] of [[3, 26], [4, 16]]) {
  const cl = { equivalents: 0, 'force>=4': 0, '0<force<4': 0, 'force 0': 0, total: 0 };
  for (const P of jeux(m, pmax)) {
    cl.total++;
    if (equivalent(P)) { cl.equivalents++; continue; }
    const F = force(P);
    if (F.f >= 4) { cl['force>=4']++; fp += 4 * Math.pow(10, -F.f); } else if (F.f > 1e-9) cl['0<force<4']++; else { cl['force 0']++; continue; }
    for (const [a, s, nom] of FLUX) if (coherent(K4, P, a, s)) {
      const t = F.f >= 4 ? 'f>=4' : F.f >= 2 ? '2<=f<4' : F.f >= 1 ? '1<=f<2' : '0<f<1'; tranches[t]++;
      if (F.f >= 4) console.log('  K4 COHERENT a force >= 4 : ' + P.join(',') + ' ' + nom + ' force ' + F.f.toFixed(2));
    }
  }
  console.log(m + ' cles : ' + JSON.stringify(cl));
}
console.log('K4, systemes coherents par tranche de force : ' + JSON.stringify(tranches) + ' ; faux positifs attendus a force >= 4 : ' + fp.toExponential(3));
console.log('Fiche du sous-agent : 3 cles 768 / 122 / 94 / 1316 ; 4 cles 940 / 19 / 33 / 373 ; K4 10 (0-1), 8 (1-2), 0 (2-4), 0 (>=4) ; FP 8.149e-3');
// temoins : forme V -> c = p + k (flux C-P) ; forme B -> c = k - p (flux C+P) ; forme W -> c = p - k (flux C-P)
const ct = fs.readFileSync(path.join(__dirname, 'temoins_ct.txt'), 'utf8').split(/\r?\n/).filter(l => /^[A-Z]{97}$/.test(l.trim())).map(l => l.trim());
const T = [['T01', [3, 5, 7], 0, -1], ['T02', [4, 7, 9], 1, 1], ['T03', [2, 3, 5, 7], 0, 1], ['T04', [3, 5, 7, 8], 1, -1]];
T.forEach(([nom, P, a, s], k) => {
  const bon = coherent(ct[k], P, a, s); const autres = FLUX.filter(([a2, s2]) => !(a2 === a && s2 === s)).map(([a2, s2, n2]) => n2 + ':' + (coherent(ct[k], P, a2, s2) ? 'oui' : 'non')).join(' ');
  console.log('temoin ' + nom + ' periodes ' + P.join(',') + ' : coherent sur son flux ' + (bon ? 'OUI' : 'NON') + ' ; autres flux ' + autres + ' ; K4 aux memes periodes : ' + FLUX.map(([a2, s2, n2]) => n2 + ':' + (coherent(K4, P, a2, s2) ? 'oui' : 'non')).join(' '));
});
