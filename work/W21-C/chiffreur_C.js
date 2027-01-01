// W21-C chiffreur_C.js : TEMOINS PLANTES de la piste D7 (trois etages sur tableaux differents). Programme SEPARE de w21c.cs : n'importe rien, ecrit sans reutiliser le solveur.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt (EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73) par trois etages ; un etage = lettre de sortie =
//           ALPHABET[(e*rang(entree) + kappa) mod 26], dans son alphabet (std ou KRYPTOS) ; la lettre est gardee entre deux etages. Etage libre : kappa = cle[i mod p] ;
//           etage a flux : kappa = s*x_i, x_i = rang de la lettre de fenetre (dans l'alphabet de l'etage), ou d*floor(i/q), ou chiffre Gromark, ou rang de C_(i-L) (autocle).
// Usage   : node chiffreur_C.js     Entrees : ../W4-G/clairs.txt, fenetres.txt, fenetres_k123.txt
// Sorties : temoins_<lot>.txt (id<TAB>chiffre) pour les lots T1 T2a T2b T2c T3a T3ac T3k ; temoins_secrets.json (vrai systeme, avec le nom de variante du solveur).
'use strict';
const fs = require('fs'), path = require('path'); const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ'; const N = 97; const AL = { S: STD, K: KRY };
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
const wins = fs.readFileSync(path.join(here, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const winsK = fs.readFileSync(path.join(here, 'fenetres_k123.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const mod = (x, m) => ((x % m) + m) % m;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const FORMS = { V: [1, 1], W: [1, -1], B: [-1, 1] };           // (e, s)
const FLET = { '1,1': 'V', '1,-1': 'W', '-1,1': 'B' };
// stages : tableau tabs 'SKS' ; kinds : ['F','X','F'] (F = cle libre, X = flux) ; es : e des etages ; ss : s du flux ; periods pour les F dans l'ordre
function encrypt(P, tabs, kinds, es, ss, periods, keys, xfun) {
  // xfun(i, C) -> x_i du flux ; pour l'autocle xfun lit C (tableau en cours de remplissage)
  const C = new Array(N);
  for (let i = 0; i < N; i++) {
    let L = P[i]; let fi = 0;
    for (let s = 0; s < 3; s++) { const al = AL[tabs[s]]; const r = al.indexOf(L); let kap;
      if (kinds[s] === 'F') { kap = keys[fi][i % periods[fi]]; fi++; } else { kap = ss[s] * xfun(i, C, al); }
      L = al[mod(es[s] * r + kap, 26)]; }
    C[i] = L; }
  return C.join('');
}
const out = {}, sec = [];
function name(tabs, kinds, es, ss) { const pos = kinds.indexOf('X'); const fr = []; kinds.forEach((k, s) => { if (k === 'F') fr.push(es[s]); });
  return tabs + ' flux@' + (pos + 1) + ' ' + FLET[es[pos] + ',' + ss[pos]] + ' ea' + (fr[0] < 0 ? '-' : '+') + ' eb' + (fr[1] < 0 ? '-' : '+'); }
function add(lot, id, ci, seed, o) {
  const r = rng(seed); const P = clairs[ci % clairs.length]; const keys = o.periods.map(p => Array.from({ length: p }, () => Math.floor(r() * 26)));
  const C = encrypt(P, o.tabs, o.kinds, o.es, o.ss, o.periods, keys, o.xfun);
  (out[lot] = out[lot] || []).push(id + '\t' + C);
  sec.push({ lot, id, clair: P, tabs: o.tabs, kinds: o.kinds, es: o.es, ss: o.ss, periods: o.periods, keys, nom: o.nom || null, pa: o.periods[0], pb: o.periods[1], extra: o.extra || null, flux: o.flux }); }
const rankIn = (al, ch) => al.indexOf(ch);
// ---- T1 : flux = fenetre de la sculpture, lu dans l'alphabet de l'etage a flux
function t1(id, ci, seed, tabs, pos, form, ea, eb, pa, pb, w) {
  const kinds = ['F', 'F', 'F']; kinds[pos] = 'X'; const es = [0, 0, 0], ss = [0, 0, 0]; const [ew, sw] = FORMS[form]; let k = 0; const fe = [ea, eb];
  for (let s = 0; s < 3; s++) { if (s === pos) { es[s] = ew; ss[s] = sw; } else { es[s] = fe[k++]; } }
  const xfun = (i, C, al) => al.indexOf(wins[w][i]);
  add('T1', id, ci, seed, { tabs, kinds, es, ss, periods: [pa, pb], xfun, flux: 'fenetres#' + w });
}
t1('TC01', 0, 301, 'SKS', 0, 'V', 1, 1, 5, 6, 1234);
t1('TC02', 1, 302, 'KKS', 1, 'B', -1, 1, 7, 10, 8765);
t1('TC03', 2, 303, 'SKS', 2, 'W', 1, -1, 13, 5, 15000);
t1('TC04', 3, 304, 'KSK', 0, 'B', 1, -1, 22, 3, 432);      // grande periode (22)
t1('TC05', 4, 305, 'SSK', 1, 'W', -1, -1, 4, 26, 777);       // periode 26 : NON testable (effB < 6), cherche en restreignant la portee
// ---- T2a : cle progressive d*floor(i/q) (flux = valeur directe)
function t2a(id, ci, seed, tabs, pos, form, ea, eb, pa, pb, d, q) {
  const kinds = ['F', 'F', 'F']; kinds[pos] = 'X'; const es = [0, 0, 0], ss = [0, 0, 0]; const [ew, sw] = FORMS[form]; let k = 0; const fe = [ea, eb];
  for (let s = 0; s < 3; s++) { if (s === pos) { es[s] = ew; ss[s] = sw; } else { es[s] = fe[k++]; } }
  add('T2a', id, ci, seed, { tabs, kinds, es, ss, periods: [pa, pb], xfun: (i) => (d * Math.floor(i / q)) % 26, flux: 'prog d=' + d + ' q=' + q });
}
t2a('TP01', 5, 311, 'SKS', 1, 'V', 1, 1, 4, 7, 7, 4);
t2a('TP02', 6, 312, 'KSS', 0, 'B', -1, 1, 5, 6, 19, 6);
t2a('TP03', 7, 313, 'SKK', 2, 'V', 1, -1, 7, 5, 3, 5);
t2a('TP04', 8, 314, 'KKS', 1, 'B', 1, 1, 5, 7, 24, 7);
// ---- T2b : autocle par le chiffre en DERNIER etage, lag L ; x_i = rang de C_(i-L) dans l'alphabet du dernier etage (i < L : amorce arbitraire 0)
function t2b(id, ci, seed, tabs, form, ea, eb, pa, pb, L) {
  const kinds = ['F', 'F', 'X']; const [ew, sw] = FORMS[form]; const es = [ea, eb, ew], ss = [0, 0, sw];
  add('T2b', id, ci, seed, { tabs, kinds, es, ss, periods: [pa, pb], xfun: (i, C, al) => (i >= L ? al.indexOf(C[i - L]) : 0), flux: 'AC L=' + L, extra: { L } });
}
t2b('TA01', 9, 321, 'SKS', 'V', 1, 1, 5, 6, 3);
t2b('TA02', 10, 322, 'KKS', 'B', -1, 1, 4, 7, 12);
t2b('TA03', 11, 323, 'SSK', 'W', 1, -1, 7, 5, 20);
t2b('TA04', 0, 324, 'KSK', 'V', 1, 1, 5, 6, 96);       // L = 96 : une seule lettre utilisable : NON testable
// ---- T2c : Gromark (amorce de 2 a 5 chiffres)
function gro(rule, primer) { const g = primer.slice(), Lp = primer.length; while (g.length < N) { const m = g.length; g.push(rule === 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10); } return g; }
function t2c(id, ci, seed, tabs, pos, form, ea, eb, pa, pb, rule, primer) {
  const kinds = ['F', 'F', 'F']; kinds[pos] = 'X'; const es = [0, 0, 0], ss = [0, 0, 0]; const [ew, sw] = FORMS[form]; let k = 0; const fe = [ea, eb];
  for (let s = 0; s < 3; s++) { if (s === pos) { es[s] = ew; ss[s] = sw; } else { es[s] = fe[k++]; } }
  const g = gro(rule, primer); add('T2c', id, ci, seed, { tabs, kinds, es, ss, periods: [pa, pb], xfun: (i) => g[i], flux: 'Gromark R' + rule + ' ' + primer.join('') });
}
t2c('TG01', 1, 331, 'SKS', 2, 'V', 1, 1, 5, 6, 1, [3, 1, 4, 1, 5]);
t2c('TG02', 2, 332, 'KKS', 0, 'W', 1, -1, 4, 7, 2, [8, 2]);
t2c('TG03', 3, 333, 'SSK', 1, 'B', -1, 1, 6, 5, 1, [2, 7, 1]);
// ---- T3 : une cle libre ; stages = [flux A, cle, flux B] (kp = 1), [cle, A, B] (kp = 0), [A, B, cle] (kp = 2)
function t3(lot, id, ci, seed, tabs, kp, fA, fB, ek, p, xA, xB, flux, extra) {
  const kinds = kp === 0 ? ['F', 'A', 'B'] : kp === 1 ? ['A', 'F', 'B'] : ['A', 'B', 'F']; const es = [0, 0, 0], ss = [0, 0, 0];
  for (let s = 0; s < 3; s++) { if (kinds[s] === 'F') es[s] = ek; else { const [e, sg] = FORMS[kinds[s] === 'A' ? fA : fB]; es[s] = e; ss[s] = sg; } }
  const C = [], r = rng(seed); const P = clairs[ci % clairs.length]; const key = Array.from({ length: p }, () => Math.floor(r() * 26)); const Cs = new Array(N);
  for (let i = 0; i < N; i++) { let L = P[i];
    for (let s = 0; s < 3; s++) { const al = AL[tabs[s]]; const rk = al.indexOf(L); let kap; if (kinds[s] === 'F') kap = key[i % p]; else kap = ss[s] * (kinds[s] === 'A' ? xA(i, Cs, al) : xB(i, Cs, al)); L = al[mod(es[s] * rk + kap, 26)]; }
    Cs[i] = L; }
  (out[lot] = out[lot] || []).push(id + '\t' + Cs.join('')); const fn = 'VWB'.split(''); const tn = tabs;
  sec.push({ lot, id, clair: P, tabs, kp, fA, fB, ek, p, key, flux, extra: extra || null, nom: tn + ' cle@' + (kp + 1) + ' A=' + fA + ' B=' + fB + ' ek' + (ek < 0 ? '-' : '+') });
}
const wx = (w, arr) => (i, C, al) => al.indexOf(arr[w][i]);
t3('T3a', 'TW01', 4, 341, 'SKS', 1, 'V', 'B', 1, 17, wx(2000, wins), wx(9000, wins), 'fen2000+fen9000');
t3('T3a', 'TW02', 5, 342, 'KKS', 1, 'W', 'V', -1, 5, wx(100, wins), wx(16000, wins), 'fen100+fen16000');
t3('T3a', 'TW03', 6, 343, 'SKK', 1, 'B', 'W', 1, 12, wx(5555, wins), wx(5555, wins), 'fen5555+fen5555');
t3('T3a', 'TW04', 7, 344, 'KSK', 1, 'V', 'V', -1, 18, wx(321, wins), wx(12321, wins), 'fen321+fen12321');
t3('T3ac', 'TX01', 8, 351, 'SKS', 1, 'V', 'B', 1, 12, wx(3000, wins), (i, C, al) => (i >= 5 ? al.indexOf(C[i - 5]) : 0), 'fen3000+AC5', { L: 5 });
t3('T3ac', 'TX02', 9, 352, 'KKS', 1, 'B', 'V', -1, 15, wx(8000, wins), (i, C, al) => (i >= 20 ? al.indexOf(C[i - 20]) : 0), 'fen8000+AC20', { L: 20 });
t3('T3ac', 'TX03', 10, 353, 'SSK', 1, 'W', 'W', 1, 19, wx(11000, wins), (i, C, al) => (i >= 2 ? al.indexOf(C[i - 2]) : 0), 'fen11000+AC2', { L: 2 });
t3('T3k', 'TK01', 11, 361, 'SKS', 0, 'V', 'B', 1, 12, wx(77, winsK), wx(1500, winsK), 'K77+K1500 cle@1');
t3('T3k', 'TK02', 0, 362, 'KSS', 2, 'B', 'W', -1, 14, wx(1999, winsK), wx(300, winsK), 'K1999+K300 cle@3');
t3('T3k', 'TK03', 1, 363, 'SKK', 0, 'W', 'V', -1, 17, wx(900, winsK), wx(900, winsK), 'K900+K900 cle@1');
for (const lot of Object.keys(out)) fs.writeFileSync(path.join(here, 'temoins_' + lot + '.txt'), out[lot].join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins_secrets.json'), JSON.stringify(sec, null, 1));
console.log(Object.keys(out).map(l => l + ':' + out[l].length).join(' ') + ' temoins ecrits');
