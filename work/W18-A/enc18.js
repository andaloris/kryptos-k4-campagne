// enc18.js -- W18-A : chiffreur de temoins plantes (ECRIT A PART : aucun code du solveur w18.cs).
// Role   : fabrique des chiffres plantes pour chaque lot (masque libre + 1 ou 2 flux), clair = lignes de work/W4-G/clairs.txt (cribs aux bonnes positions).
// Usage  : node enc18.js [graine] > temoins18.tsv        (ecrit aussi temoins18_cles.json : masque et parametres)
// Sortie : TSV  id, place(P|C|M), fx, fy, tab(0 std,1 KRYPTOS), s1, s2, xdesc, ydesc, chiffre, clair
//   xdesc/ydesc : AC -> L ; RK -> la fenetre (97 lettres) ; GR -> les 97 chiffres ; PG -> q,d
// Modeles (indices i 0..96, A = rang dans le tableau) :
//   P : A(C_i) = mu(P_i) - s1 x_i - s2 y_i    (mu : lettre -> 0..25)       ; AC_i = A(C_{i-L}) si i >= L, sinon 0
//   C : C_i = lettre mu(A(P_i) + s1 x_i + s2 y_i)
//   M : A(C_i) = mu(A(P_i) + s1 x_i) - s2 y_i
'use strict';
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '18', 10);
const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(R0, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.trim());
for (const c of clairs) { if (c.length !== 97 || c.substr(21, 13) !== 'EASTNORTHEAST' || c.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair'); }
// fenetres : propres a ce fichier
const wins = []; { const seen = new Set();
  for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
function gromark() { const L = 2 + rnd(4), rule = 1 + rnd(2); const k = []; for (let j = 0; j < L; j++) k.push(rnd(10)); const pr = k.join('');
  for (let n = L; n < 97; n++) k.push(((rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L])) % 10); return { v: k, desc: k.join(''), info: 'amorce ' + pr + ' regle ' + rule }; }
function gromarkL5() { const L = 5, rule = 1 + rnd(2); const k = []; for (let j = 0; j < L; j++) k.push(rnd(10)); const pr = k.join('');
  for (let n = L; n < 97; n++) k.push(((rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L])) % 10); return { v: k, desc: k.join(''), info: 'amorce ' + pr + ' regle ' + rule }; }
function mkFlow(fam, tab, edge) {
  if (fam === 'RK') { const w = edge ? wins[wins.length - 1 - rnd(30)] : wins[rnd(wins.length)]; return { v: [...w].map(c => TAB[tab].indexOf(c)), desc: w, info: 'fenetre' }; }
  if (fam === 'GR') { const g = edge ? gromarkL5() : gromark(); return g; }
  if (fam === 'PG') { const q = edge ? 20 + rnd(7) : 2 + rnd(25), d = 1 + rnd(25); return { v: Array.from({ length: 97 }, (_, i) => (d * Math.floor(i / q)) % 26), desc: q + ',' + d, info: 'q=' + q + ' d=' + d }; }
  throw new Error(fam); }
function enc(place, fx, fy, tab, s1, s2, X, Y, L, mu, P) { // L : lag AC (fx ou fy = AC)
  const T = TAB[tab], C = new Array(97); const A = c => T.indexOf(c); const ac = (i, rk) => (i >= L ? rk[i - L] : 0); const rk = new Array(97).fill(0); // rk : A(C_i) deja calcules
  const out = [];
  for (let i = 0; i < 97; i++) { const x = fx === 'AC' ? ac(i, rk) : (X ? X.v[i] : 0), y = fy === 'AC' ? ac(i, rk) : (Y ? Y.v[i] : 0);
    if (place === 'P') { const a = m26(mu[P.charCodeAt(i) - 65] - s1 * x - s2 * y); rk[i] = a; out.push(T[a]); }
    else if (place === 'C') { const e = m26(A(P[i]) + s1 * x + s2 * y); out.push(String.fromCharCode(65 + mu[e])); }
    else { const f = m26(A(P[i]) + s1 * x); const a = m26(mu[f] - s2 * y); rk[i] = a; out.push(T[a]); } }
  return out.join(''); }
// specification des lots : [place, fx, fy, nb temoins]
const SPEC = [['P','AC','-'],['P','RK','-'],['P','GR','-'],['P','PG','-'],['C','RK','-'],['C','GR','-'],['C','PG','-'],
  ['P','RK','RK'],['P','GR','RK'],['P','GR','GR'],['P','AC','GR'],['P','AC','RK'],['P','AC','PG'],['P','PG','RK'],['P','PG','GR'],['P','PG','PG'],
  ['C','RK','RK'],['C','GR','RK'],['C','GR','GR'],['C','PG','RK'],['C','PG','GR'],['C','PG','PG'],
  ['M','RK','RK'],['M','RK','AC'],['M','GR','AC'],['M','PG','AC'],['M','RK','GR'],['M','GR','RK'],['M','GR','GR'],['M','PG','RK'],['M','RK','PG'],['M','GR','PG'],['M','PG','GR'],['M','PG','PG']];
const NPER = parseInt(process.argv[3] || '5', 10); const rows = [], keys = [];
for (const [place, fx, fy] of SPEC) for (let n = 0; n < NPER; n++) {
  const tab = rnd(2), s1 = rnd(2) ? 1 : -1, s2 = fy === '-' ? 0 : (rnd(2) ? 1 : -1), edge = n < 2; const mu = [...Array(26).keys()];
  for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [mu[x], mu[y]] = [mu[y], mu[x]]; }
  const P = clairs[rnd(clairs.length)]; let L = 0, X = null, Y = null, xd = '', yd = '-', info = '';
  if (fx === 'AC') { L = 8 + rnd(40) + (edge ? 0 : 0); xd = String(L); info += 'L=' + L; } else { X = mkFlow(fx, tab, edge); xd = X.desc; info += fx + ' ' + X.info; }
  if (fy === 'AC') { L = 8 + rnd(40); yd = String(L); info += ' L=' + L; } else if (fy !== '-') { Y = mkFlow(fy, tab, edge); while (Y.desc === (X && X.desc)) Y = mkFlow(fy, tab, edge); yd = Y.desc; info += ' ' + fy + ' ' + Y.info; }
  const ct = enc(place, fx, fy, tab, s1, s2, X, Y, L, mu, P);
  const id = 'W_' + place + '_' + fx + (fy === '-' ? '' : fy) + '_' + n;
  rows.push([id, place, fx, fy, tab, s1, s2, xd, yd, ct, P].join('\t')); keys.push({ id, info, mu: mu.join(',') }); }
console.log(rows.join('\n')); fs.writeFileSync(path.join(__dirname, 'temoins18_cles.json'), JSON.stringify(keys, null, 1));
