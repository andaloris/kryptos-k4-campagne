// W27-B chiffreur27.js : CHIFFREUR de temoins E75 sous lettre perdue ou ajoutee, ecrit A PART du solveur (n'importe NI lib15, NI lib17, NI lib23, NI lib27).
// Hypothese chiffree : d_x = k1[x mod p1] + k2[x mod p2] + sum dd*floor(x/q) + s_x (mod 26), x = INDICE VRAI (0-indexe) ; d_x = idx(c_x) + sg*idx(p_x), donc idx(c_x) = d_x - sg*idx(p_x).
//   Flux s : NONE : 0 ; AC : sig*idx(c_{x-L}) (c vrai ; x < L : amorce) ; AP : sig*idx(p_{x-L}) ; WIN : sig*idx(win[x]) (x >= 97 : lettre 'A') ; GR : sig*g_x (Gromark base 10).
//   Chiffre vrai de longueur 97+delta (delta +1 : 98 lettres dont une sera omise a l'indice vrai g ; delta -1 : 96 lettres, une lettre en trop sera inseree a l'indice grave g).
//   Clair vrai : le clair de 97 lettres (EASTNORTHEAST 21-33, BERLINCLOCK 63-73) auquel on insere (delta +1) ou retire (delta -1) UNE lettre a l'indice 40 : mots connus aux indices vrais 21-33 et 63+delta..73+delta.
//   Texte grave = chiffre vrai sans la lettre g (delta +1) ou avec une lettre quelconque inseree a g (delta -1).
// Fournit aussi expectedChecks(...) (verifications attendues, union-find, code a part). Usage : module. Sorties : aucune.
'use strict';
const AL = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const m26 = x => ((x % 26) + 26) % 26;
function gromarkSeq(rule, primer, n) { const L = primer.length, g = primer.slice(); for (let i = L; i < n; i++) g.push(rule === 1 ? (g[i - L] + g[i - L + 1]) % 10 : (g[i - 1] + g[i - L]) % 10); return g; }
function truePlain(plain97, delta) { if (delta === 0) return plain97; if (delta === 1) return plain97.slice(0, 40) + 'Q' + plain97.slice(40); return plain97.slice(0, 40) + plain97.slice(41); }
function knownIdx(delta) { const a = []; for (let x = 21; x <= 33; x++) a.push(x); for (let x = 63 + delta; x <= 73 + delta; x++) a.push(x); return a; }
function encryptTrue(spec) {
  const A = AL[spec.alph], P = truePlain(spec.plain, spec.delta), n = P.length, ci = new Array(n), pi = Array.from(P, ch => A.indexOf(ch));
  const fl = spec.flux, g = fl.type === 'GR' ? gromarkSeq(fl.rule, fl.primer, n) : null;
  for (let x = 0; x < n; x++) {
    let s = 0;
    if (fl.type === 'AC') s = x >= fl.L ? fl.sig * ci[x - fl.L] : spec.amorce[x];
    else if (fl.type === 'AP') s = x >= fl.L ? fl.sig * pi[x - fl.L] : spec.amorce[x];
    else if (fl.type === 'WIN') s = fl.sig * (x < 97 ? A.indexOf(fl.win[x]) : 0);
    else if (fl.type === 'GR') s = fl.sig * g[x];
    let st = 0; for (const [dd, q] of (spec.steps || [])) st += dd * Math.floor(x / q);
    const d = spec.k1[x % spec.p1] + spec.k2[x % spec.p2] + st + s;
    ci[x] = m26(d - spec.sg * pi[x]);
  }
  const c = ci.map(v => A[v]).join('');
  return { trueC: c, trueP: P };
}
function engrave(trueC, delta, g, filler) { if (delta === 0) return trueC; if (delta === 1) return trueC.slice(0, g) + trueC.slice(g + 1); return trueC.slice(0, g) + filler + trueC.slice(g); }
// engraved index read by the source of true index z (delta, g) : -1 if removed
function srcIdx(z, delta, g) { if (z < 0) return -1; if (delta === 0) return z; if (delta === 1) return z < g ? z : (z === g ? -1 : z - 1); return z < g ? z : z + 1; }
// verifications attendues = equations - noeuds touches + composantes (graphe biparti rangs de cle 1 / rangs de cle 2)
function expectedChecks(xs, p1, p2) {
  const par = new Map(); const find = a => { while (par.get(a) !== a) { par.set(a, par.get(par.get(a))); a = par.get(a); } return a; };
  for (const x of xs) { const a = 'a' + (x % p1), b = 'b' + (x % p2); if (!par.has(a)) par.set(a, a); if (!par.has(b)) par.set(b, b); par.set(find(a), find(b)); }
  const roots = new Set(); for (const k of par.keys()) roots.add(find(k));
  return xs.length - par.size + roots.size;
}
// equations retenues pour un lot
function equations(lot, delta, L, g) {
  const K = knownIdx(delta), set = new Set(K), out = [];
  for (const x of K) {
    if (lot === 'C1') { const z = x - L; if (srcIdx(z, delta, g) >= 0) out.push(x); }
    else if (lot === 'C2') { if (x - L >= 0 && set.has(x - L)) out.push(x); }
    else out.push(x);
  }
  return out;
}
module.exports = { AL, encryptTrue, engrave, truePlain, knownIdx, srcIdx, expectedChecks, equations, gromarkSeq };
