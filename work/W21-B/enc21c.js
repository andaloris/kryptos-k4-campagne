'use strict';
// enc21c.js (W21-B) : CHIFFREUR de temoins plantes pour D1c et D1d (masque libre + DEUX flux parmi RK, GR, PG ; places (P), (C), (M)) avec lettre perdue ou ajoutee.
//   ECRIT A PART : n'importe pas le solveur (w21.cs) ni lib21.js ; derive de la logique de work/W18-A/enc18.js (modele identique, ajout du decalage).
// Usage  : node enc21c.js [graine] [d1d]      Sorties : temoins21c_dp1.tsv (delta = +1, jeu 26 : clair de 98 lettres, une lettre chiffree retiree en g 34..62)
//                                                  temoins21c_dm1.tsv (delta = -1, jeu 25 : clair de 96 lettres, une lettre au hasard inseree en g 34..62)
// Format TSV : id, place(P|C|M), fx, fy, tab(0 std,1 KRYPTOS), s1, s2, xdesc, ydesc, chiffre(97), clair(97 ; '?' aux positions 34-62, sinon la lettre claire VRAIE de la position gravee i : i < 34 -> i ; i >= 63 -> i + delta)
// Modeles (j = position vraie, A = rang dans le tableau) :  P : A(C_j) = mu[P_j] - s1 x_j - s2 y_j ; C : C_j = lettre mu[(A(P_j) + s1 x_j + s2 y_j) mod 26] ; M : A(C_j) = mu[(A(P_j) + s1 x_j) mod 26] - s2 y_j.
// Flux : RK = fenetre de 97 lettres (xdesc = la fenetre), GR = Gromark (xdesc = ses 97 premiers chiffres), PG = d*floor(j/q) mod 26 (xdesc = "q,d"). Par famille de lot : 4 temoins (delta +1 g=34 ; +1 g=62 ; -1 g=34 ; -1 g=62).
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '2121', 10) >>> 0;
const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const m26 = (x) => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(R0, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
const D1D = process.argv[3] === 'd1d'; // D1d : seulement les fenetres K1-K3 (2 070 fenetres de E59 C5) et la famille (P,RK,RK)
const OKID = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/;
const wins = []; { const seen = new Set();
  for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; if (D1D && !OKID.test(ln.split('\t')[0])) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
function perm() { const a = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [a[x], a[y]] = [a[y], a[x]]; } return a; }
function mkFlow(fam, tab, edge) {
  if (fam === 'RK') { const w = edge ? wins[wins.length - 1 - rnd(30)] : wins[rnd(wins.length)]; const v = [...w].map((c) => TAB[tab].indexOf(c)); v.push(0); return { v, desc: w }; }
  if (fam === 'GR') { const L = edge ? 5 : 2 + rnd(4), rule = 1 + rnd(2); const k = []; for (let j = 0; j < L; j++) k.push(rnd(10));
    for (let n = L; n < 98; n++) k.push((rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10); return { v: k, desc: k.slice(0, 97).join('') }; }
  const q = edge ? 20 + rnd(7) : 2 + rnd(25), d = 1 + rnd(25); return { v: Array.from({ length: 98 }, (_, i) => (d * Math.floor(i / q)) % 26), desc: q + ',' + d }; }
function mkPlain(delta) { const base = clairs[rnd(clairs.length)]; const h = 34 + rnd(29);
  if (delta === 1) return base.slice(0, h) + String.fromCharCode(65 + rnd(26)) + base.slice(h); return base.slice(0, h) + base.slice(h + 1); }
const SPEC = [['P', 'RK', '-'], ['P', 'GR', '-'], ['P', 'PG', '-'], ['C', 'RK', '-'], ['C', 'GR', '-'], ['C', 'PG', '-'], ['P', 'RK', 'RK'], ['P', 'GR', 'RK'], ['P', 'GR', 'GR'],
  ['C', 'RK', 'RK'], ['C', 'GR', 'RK'], ['C', 'GR', 'GR'], ['P', 'PG', 'RK'], ['P', 'PG', 'GR'], ['P', 'PG', 'PG'], ['C', 'PG', 'RK'], ['C', 'PG', 'GR'], ['C', 'PG', 'PG'],
  ['M', 'RK', 'RK'], ['M', 'RK', 'GR'], ['M', 'GR', 'RK'], ['M', 'GR', 'GR'], ['M', 'RK', 'PG'], ['M', 'GR', 'PG'], ['M', 'PG', 'RK'], ['M', 'PG', 'GR'], ['M', 'PG', 'PG']];
const rows = { 1: [], '-1': [] }; let n = 0;
for (const [place, fx, fy] of (D1D ? [['P', 'RK', 'RK']] : SPEC)) for (const [delta, gsel] of [[1, 'lo'], [1, 'hi'], [-1, 'lo'], [-1, 'hi']]) {
  const tab = rnd(2), s1 = rnd(2) ? 1 : -1, s2 = fy === '-' ? 0 : (rnd(2) ? 1 : -1), edge = gsel === 'hi', mu = perm();
  const X = mkFlow(fx, tab, edge); let Y = null; if (fy !== '-') { Y = mkFlow(fy, tab, edge); while (Y.desc === X.desc) Y = mkFlow(fy, tab, edge); }
  const pl = mkPlain(delta), N = pl.length; const b = 63 + delta; if (pl.substr(21, 13) !== 'EASTNORTHEAST' || pl.substr(b, 11) !== 'BERLINCLOCK' || N !== 97 + delta) throw new Error('clair');
  const T = TAB[tab], C = [];
  for (let j = 0; j < N; j++) { const x = X.v[j], y = Y ? Y.v[j] : 0, P = pl.charCodeAt(j) - 65, AP = T.indexOf(pl[j]);
    if (place === 'P') C.push(T[m26(mu[P] - s1 * x - s2 * y)]);
    else if (place === 'C') C.push(String.fromCharCode(65 + mu[m26(AP + s1 * x + s2 * y)]));
    else C.push(T[m26(mu[m26(AP + s1 * x)] - s2 * y)]); }
  const g = gsel === 'lo' ? 34 : 62; let ct;
  if (delta === 1) ct = C.slice(0, g).concat(C.slice(g + 1)).join(''); else ct = C.slice(0, g).concat([String.fromCharCode(65 + rnd(26))]).concat(C.slice(g)).join('');
  if (ct.length !== 97) throw new Error('longueur');
  let pt = ''; for (let i = 0; i < 97; i++) pt += (i >= 34 && i <= 62) ? '?' : pl[i < 34 ? i : i + delta];
  const id = 'D_' + (delta === 1 ? 'p1' : 'm1') + '_g' + g + '_' + place + '_' + fx + (fy === '-' ? '' : fy) + '_' + (n++);
  rows[delta].push([id, place, fx, fy, tab, s1, s2, X.desc, Y ? Y.desc : '-', ct, pt].join('\t')); }
fs.writeFileSync(path.join(__dirname, D1D ? 'temoins21d_dp1.tsv' : 'temoins21c_dp1.tsv'), rows[1].join('\n') + '\n'); fs.writeFileSync(path.join(__dirname, D1D ? 'temoins21d_dm1.tsv' : 'temoins21c_dm1.tsv'), rows['-1'].join('\n') + '\n');
console.log('temoins ecrits : ' + rows[1].length + ' (delta +1), ' + rows['-1'].length + ' (delta -1)');
