'use strict';
// enc28.js (W28-A) : CHIFFREUR de temoins plantes, ECRIT A PART (n'importe ni lib21.js, ni cells21.js, ni dlots28.js, ni c4_28.js, ni nu28.js, ni lin26.js ; seulement fs/path).
//   Chaque temoin = un clair de 97 lettres (work/W4-G/clairs.txt : EASTNORTHEAST 21-33, BERLINCLOCK 63-73) chiffre etage par etage avec un masque libre tire au hasard.
//   Option « wrong » = indice (0-23) du couple connu dont la lettre claire est RENDUE FAUSSE dans le clair avant chiffrement (les 24 couples du solveur restent ceux des mots connus) :
//   le systeme vrai ne doit alors etre coherent que sur le jeu qui retire ce couple (jeu = couple + 1).
//   A = tableau (0 std, 1 KRYPTOS) ; a(x) = rang de x dans le tableau ; le chiffre est ecrit en lettres du MEME tableau (a(C) = valeur) sauf pour les modeles a masque en dernier (lettre de code = valeur du masque).
//   Modeles (a1, a2 = signes du CHIFFREUR ; la correspondance avec les signes du solveur est donnee dans le champ expect) :
//     e70/e50 type a : a(C_j) = nu[P_j] + k[j mod p] + sf t_j   (nu : code de lettre -> valeur)       type b : a(C_j) = nu[(a(P_j) + k) mod 26] + sf t_j
//                      type c : code(C_j) = nu[(a(P_j) + sf t_j + k) mod 26]                          type d : a(C_j) = nu[(a(P_j) + sf t_j) mod 26] + k[j mod p]
//       flux t_j : GR = Gromark (amorce de 2 a 5 chiffres, regle 1 : k[n] = k[n-L] + k[n-L+1], regle 2 : k[n] = k[n-1] + k[n-L], mod 10), RK = a(fenetre_j)
//     c3  (M,RK,AC)  : a(C_i) = mu[P_i] + a1 a(C_{i-L}) + a2 t_i   (i >= L)  ;  solveur : D = C + s1 C_{i-L} + s2 t, s1 = -a1, s2 = -a2
//     p2a (M,AC,RK)  : z_i = mu[P_i] + a1 z_{i-L} ; a(C_i) = z_i + a2 t_i    ;  solveur : s1 = -a1, s2 = -a2 (D = C + s1 C_{i-L} + s2 t_i + s1 s2 t_{i-L})
//     c5             : a(C_i) = mu[P_i] + a1 t1_i + a2 t2_i               ;  solveur : s1 = -a1, s2 = -a2
//     c4o1 (V,AC,M)  : x_i = a(P_i) + k[i mod p] ; y_i = x_i + a y_{i-L} ; code(C_i) = mu[y_i]           ; solveur : s = a
//     c4o3 (AC,M,V)  : y_i = a(P_i) + a y_{i-L} ; a(C_i) = mu[y_i] + k[i mod p]                          ; solveur : s = a
//     acf  (AC,M,y)  : z_i = a(P_i) + a1 z_{i-L1} ; a(C_i) = mu[z_i] + a2 y_i  (y = PG(q,d), RK, GR, ou AC : y_i = a(C_{i-L2}))  ; solveur : s1 = a1, s2 = -a2... (g = a(C) + s2 y, s2 = -a2)
//     acacm (AC1,AC2,M) : z_i = a(P_i) + a1 z_{i-L1} ; u_i = z_i + a2 u_{i-L2} ; code(C_i) = mu[u_i]   ; solveur : s1 = a1, s2 = a2
// Usage : node enc28.js [graine] > res/temoins28.json
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = (parseInt(process.argv[2] || '28', 10) || 28) >>> 0;
const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const m26 = (x) => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(R0, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
const CRIB = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73];
let WINS = null; function wins() { if (WINS) return WINS; WINS = []; const seen = new Set(); for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); WINS.push(w); } } } return WINS; }
let W2 = null; function wins2070() { if (W2) return W2; W2 = []; const seen = new Set(); const ok = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/; for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); if (!ok.test(f[0])) continue; const tx = f[1].toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); W2.push(w); } } } return W2; }
function gromark(L, rule) { const k = []; for (let j = 0; j < L; j++) k.push(rnd(10)); const pr = k.join(''); for (let m = L; m < 97; m++) k.push((rule === 1 ? k[m - L] + k[m - L + 1] : k[m - 1] + k[m - L]) % 10); return { v: k, id: L + ':' + pr + ':R' + rule }; }
function perm() { const a = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [a[x], a[y]] = [a[y], a[x]]; } return a; }
function plainWith(wrong) { let pl = clairs[rnd(clairs.length)]; if (wrong >= 0) { const q = CRIB[wrong]; const others = CRIB.filter((_, x) => x !== wrong).map((p2) => pl[p2]).filter((ch) => ch !== pl[q]); const c = others[rnd(others.length)]; /* lettre fausse = lettre d'un AUTRE couple connu : une lettre unique mal connue serait sinon invisible (pas de collision) */ pl = pl.slice(0, q) + c + pl.slice(q + 1); } return pl; }
function make(id, lot, A, sp) {
  const T = TAB[A]; const a = (c) => T.indexOf(c); const wrong = sp.wrong === undefined ? -1 : sp.wrong; const pl = plainWith(wrong); const P = [...pl].map(a); const mu = perm(); const out = []; const info = { id, lot, A, spec: sp, wrong, plain: pl, mask: mu };
  const flux = (src) => { if (src === 'GR') { const g = gromark(sp.gL || 3, sp.rule || 1); info.fluxId = g.id; return g.v; } if (src === 'RK') { const w = wins()[sp.win !== undefined ? sp.win : rnd(wins().length)]; info.win = wins().indexOf(w); info.winText = w; return [...w].map(a); } throw new Error(src); };
  const sf = sp.sf || 1, p = sp.p || 1, L = sp.L || 1, key = []; for (let r = 0; r < Math.max(p, 3); r++) key.push(r === 0 && (lot === 'c4o3') ? 0 : rnd(26)); info.key = key.slice(0, p);
  let C; // tableau de valeurs (rang) ou de codes
  if (lot === 'e70' || lot === 'e50') { const t = flux(lot === 'e70' ? 'GR' : 'RK'); info.stream = lot === 'e70' ? t.join('') : null; const code = (c) => c.charCodeAt(0) - 65;
    for (let j = 0; j < 97; j++) { const k = key[j % p]; let val; if (sp.type === 'a') val = m26(mu[code(pl[j])] + k + sf * t[j]); else if (sp.type === 'b') val = m26(mu[m26(P[j] + k)] + sf * t[j]); else if (sp.type === 'c') val = mu[m26(P[j] + sf * t[j] + k)]; else val = m26(mu[m26(P[j] + sf * t[j])] + k);
      out.push(sp.type === 'c' ? String.fromCharCode(65 + val) : T[val]); }
    info.expect = { flux: lot === 'e70' ? 'GR' : 'RK', type: sp.type, p, A, si: sf === 1 ? 0 : 1 }; }
  else if (lot === 'c3' || lot === 'p2a') { const t = flux('RK'); const Cv = [], z = []; for (let i = 0; i < 97; i++) { if (lot === 'c3') { const v = m26(mu[pl.charCodeAt(i) - 65] + (i >= L ? sp.a1 * Cv[i - L] : 0) + sp.a2 * t[i]); Cv.push(v); }
      else { const y = mu[pl.charCodeAt(i) - 65]; const zi = m26(y + (i >= L ? sp.a1 * z[i - L] : 0)); z.push(zi); Cv.push(m26(zi + sp.a2 * t[i])); } } for (const v of Cv) out.push(T[v]); info.expect = { win: info.win, L, s1: -sp.a1, s2: -sp.a2, A }; }
  else if (lot === 'c5') { const t1 = [...wins2070()[sp.win]].map(a); const w1 = sp.win; info.win = sp.win; const t2 = [...wins2070()[sp.win2]].map(a); info.win2 = sp.win2; for (let i = 0; i < 97; i++) out.push(T[m26(mu[pl.charCodeAt(i) - 65] + sp.a1 * t1[i] + sp.a2 * t2[i])]); info.expect = { w1, w2: sp.win2, s1: -sp.a1, s2: -sp.a2, A }; }
  else if (lot === 'c4o1') { const y = []; for (let i = 0; i < 97; i++) { const x = m26(P[i] + key[i % p]); y.push(m26(x + (i >= L ? sp.a * y[i - L] : 0))); out.push(String.fromCharCode(65 + mu[y[i]])); } info.expect = { p, L, s: sp.a, A }; }
  else if (lot === 'c4o3') { const y = []; for (let i = 0; i < 97; i++) { y.push(m26(P[i] + (i >= L ? sp.a * y[i - L] : 0))); out.push(T[m26(mu[y[i]] + key[i % p])]); } info.expect = { p, L, s: sp.a, A, key: info.key }; }
  else if (lot === 'acf') { let yv = null; if (sp.y === 'PG') { yv = Array.from({ length: 97 }, (_, i) => (sp.d * Math.floor(i / sp.q)) % 26); info.expect = { y: 'PG', q: sp.q, d: sp.d }; } else if (sp.y === 'RK') { yv = flux('RK'); info.expect = { y: 'RK', win: info.win }; } else if (sp.y === 'GR') { yv = flux('GR'); info.expect = { y: 'GR', fluxId: info.fluxId }; } else info.expect = { y: 'AC', L2: sp.L2 };
    const z = [], Cv = []; for (let i = 0; i < 97; i++) { z.push(m26(P[i] + (i >= sp.L1 ? sp.a1 * z[i - sp.L1] : 0))); const yy = sp.y === 'AC' ? (i >= sp.L2 ? Cv[i - sp.L2] : 0) : yv[i]; Cv.push(m26(mu[z[i]] + sp.a2 * yy)); } for (const v of Cv) out.push(T[v]); Object.assign(info.expect, { L1: sp.L1, s1: sp.a1, s2: -sp.a2, A }); }
  else if (lot === 'acacm') { const z = [], u = []; for (let i = 0; i < 97; i++) { z.push(m26(P[i] + (i >= sp.L1 ? sp.a1 * z[i - sp.L1] : 0))); u.push(m26(z[i] + (i >= sp.L2 ? sp.a2 * u[i - sp.L2] : 0))); out.push(String.fromCharCode(65 + mu[u[i]])); } info.expect = { L1: sp.L1, L2: sp.L2, s1: sp.a1, s2: sp.a2, A }; }
  else throw new Error(lot);
  info.text = out.join(''); if (info.text.length !== 97) throw new Error('longueur'); return info; }
const SP = [];
const add = (id, lot, A, sp) => SP.push([id, lot, A, sp]);
// E70 partie 1 (Gromark) : 4 types, bords : p 7 et 1, KRYPTOS, signe -1, amorce 5 chiffres, forme c (masque en dernier)
add('E70-a-p7-K-s-5', 'e70', 1, { type: 'a', p: 7, sf: -1, gL: 5, rule: 2 }); add('E70-b-p3-S-s+-4', 'e70', 0, { type: 'b', p: 3, sf: 1, gL: 4, rule: 1 }); add('E70-c-p1-K-s--2', 'e70', 1, { type: 'c', p: 1, sf: -1, gL: 2, rule: 1 }); add('E70-d-p5-S-s+-5', 'e70', 0, { type: 'd', p: 5, sf: 1, gL: 5, rule: 1 });
add('E70-a-p2-wrong0', 'e70', 0, { type: 'a', p: 2, sf: 1, gL: 3, rule: 1, wrong: 0 }); add('E70-c-p4-wrong12', 'e70', 1, { type: 'c', p: 4, sf: -1, gL: 5, rule: 2, wrong: 12 }); add('E70-a-p1-wrong13', 'e70', 0, { type: 'a', p: 1, sf: 1, gL: 4, rule: 2, wrong: 13 }); add('E70-b-p5-wrong23', 'e70', 1, { type: 'b', p: 5, sf: -1, gL: 3, rule: 2, wrong: 23 });
// E50 lot 2 (fenetres) : fenetre de numero eleve
add('E50-a-p7-K-s--w17429', 'e50', 1, { type: 'a', p: 7, sf: -1, win: 17429 }); add('E50-b-p1-S-s+', 'e50', 0, { type: 'b', p: 1, sf: 1, win: 8000 }); add('E50-c-p6-K-s+', 'e50', 1, { type: 'c', p: 6, sf: 1, win: 12345 }); add('E50-d-p3-S-s--', 'e50', 0, { type: 'd', p: 3, sf: -1, win: 17000 });
add('E50-a-p3-wrong0', 'e50', 0, { type: 'a', p: 3, sf: 1, win: 5000, wrong: 0 }); add('E50-d-p2-wrong12', 'e50', 1, { type: 'd', p: 2, sf: 1, win: 17429, wrong: 12 }); add('E50-a-p6-wrong13', 'e50', 0, { type: 'a', p: 6, sf: -1, win: 100, wrong: 13 }); add('E50-a-p1-wrong23', 'e50', 1, { type: 'a', p: 1, sf: -1, win: 9000, wrong: 23 }); // type a p = 1 : toute lettre fausse en collision est detectee par l'injectivite ; (une premiere version type c p 5 etait INVISIBLE par structure : arete pendante, voir plan.md, amendement)
// E59 C3, P2-a (M,AC,RK), C5
add('C3-L1-S', 'c3', 0, { L: 1, a1: 1, a2: 1, win: 16999 }); add('C3-L26-K-s-', 'c3', 1, { L: 26, a1: -1, a2: -1, win: 3 }); add('C3-L12-S-mixte', 'c3', 0, { L: 12, a1: 1, a2: -1, win: 17429 }); add('C3-L1-wrong0', 'c3', 0, { L: 1, a1: -1, a2: 1, win: 777, wrong: 0 }); add('C3-L20-wrong23', 'c3', 1, { L: 20, a1: 1, a2: 1, win: 14000, wrong: 23 }); add('C3-L8-wrong12', 'c3', 0, { L: 8, a1: 1, a2: -1, win: 2222, wrong: 12 });
add('P2a-L1-S', 'p2a', 0, { L: 1, a1: 1, a2: 1, win: 17429 }); add('P2a-L25-K-s-', 'p2a', 1, { L: 25, a1: -1, a2: -1, win: 11 }); add('P2a-L12-S-mixte', 'p2a', 0, { L: 12, a1: -1, a2: 1, win: 9999 }); add('P2a-L5-wrong13', 'p2a', 1, { L: 5, a1: 1, a2: -1, win: 6000, wrong: 13 });
add('C5-S-++', 'c5', 0, { a1: 1, a2: 1, win: 100, win2: 2000 }); add('C5-K-+-', 'c5', 1, { a1: 1, a2: -1, win: 5, win2: 2069 }); add('C5-S--', 'c5', 0, { a1: -1, a2: -1, win: 1500, win2: 1501 }); add('C5-K-wrong12', 'c5', 1, { a1: -1, a2: 1, win: 1, win2: 1999, wrong: 12 });
// E59 C4
add('C4O1-p12-L96', 'c4o1', 0, { p: 12, L: 96, a: 1 }); add('C4O1-p1-L1-K-s-', 'c4o1', 1, { p: 1, L: 1, a: -1 }); add('C4O1-p5-L7-S', 'c4o1', 0, { p: 5, L: 7, a: 1 }); add('C4O1-p3-wrong13', 'c4o1', 1, { p: 3, L: 2, a: 1, wrong: 13 });
add('C4O3-p3-L1-S', 'c4o3', 0, { p: 3, L: 1, a: 1 }); add('C4O3-p1-L40-K-s-', 'c4o3', 1, { p: 1, L: 40, a: -1 }); add('C4O3-p2-L96-S', 'c4o3', 0, { p: 2, L: 96, a: 1 }); add('C4O3-p3-wrong23', 'c4o3', 0, { p: 3, L: 3, a: -1, wrong: 23 });
// P2-c (AC, M, y) : y = PG, AC, RK, GR ; P2-d (3)
add('ACF-PG-q2d1', 'acf', 0, { y: 'PG', q: 2, d: 1, L1: 1, a1: 1, a2: 1 }); add('ACF-PG-q26d25-K', 'acf', 1, { y: 'PG', q: 26, d: 25, L1: 96, a1: -1, a2: -1 }); add('ACF-PG-q7d9', 'acf', 0, { y: 'PG', q: 7, d: 9, L1: 5, a1: 1, a2: -1 });
add('ACF-AC-L1', 'acf', 0, { y: 'AC', L1: 1, L2: 1, a1: 1, a2: 1 }); add('ACF-AC-L96-K', 'acf', 1, { y: 'AC', L1: 3, L2: 96, a1: -1, a2: 1 }); add('ACF-AC-mix', 'acf', 0, { y: 'AC', L1: 7, L2: 20, a1: 1, a2: -1 });
add('ACF-RK-w17429', 'acf', 0, { y: 'RK', L1: 2, a1: 1, a2: 1, win: 17429 }); add('ACF-RK-K-s-', 'acf', 1, { y: 'RK', L1: 11, a1: -1, a2: -1, win: 4000 }); add('ACF-RK-L1', 'acf', 0, { y: 'RK', L1: 1, a1: 1, a2: -1, win: 0 });
add('ACF-GR-5', 'acf', 0, { y: 'GR', L1: 4, a1: 1, a2: 1, gL: 5, rule: 2 }); add('ACF-GR-K-s-', 'acf', 1, { y: 'GR', L1: 15, a1: -1, a2: -1, gL: 2, rule: 1 }); add('ACF-GR-L1', 'acf', 0, { y: 'GR', L1: 1, a1: 1, a2: -1, gL: 4, rule: 1 });
add('ACACM-L1-L2', 'acacm', 0, { L1: 1, L2: 2, a1: 1, a2: 1 }); add('ACACM-L96', 'acacm', 1, { L1: 40, L2: 96, a1: -1, a2: -1 }); add('ACACM-mix-L9', 'acacm', 0, { L1: 9, L2: 9, a1: 1, a2: -1 }); add('ACACM-L5-L13-mix', 'acacm', 1, { L1: 5, L2: 13, a1: -1, a2: 1 });
const res = SP.map(([id, lot, A, sp]) => make(id, lot, A, sp));
console.log(JSON.stringify(res));
