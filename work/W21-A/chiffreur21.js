// W21-A chiffreur21.js : CHIFFREUR de temoins plantes du modele D1 (lettre perdue ou ajoutee dans la gravure). ECRIT A PART : n'importe ni lib15/lib17/lib21, ni solveur21, ni gr_flux.txt, ni fenetres.txt ; regenere Gromark et fenetres.
// Modele : d_i = k[i mod p] (B6, G3, G4) ou k1[i mod p1] + k2[i mod p2] (A3, A4) + flux, i = INDICE VRAI (0..N-1), N = 98 (delta +1) ou 96 (delta -1) ; d = A[c]-A[p] (f = 0) ou A[c]+A[p] (f = 1) ; A = std (a = 0) ou KRYPTOS (a = 1).
//   Flux : A3 d*floor(i/q) (q = p1 ou p2) ; A4 sg*gromark[i] ; RK sg*A[R[i]] (R = sous-chaine de work/W6-R/textes.txt) ; GR sg*gromark[i].
//   delta = +1 : clair de 98 lettres (une lettre inseree en g, EASTNORTHEAST en 21-33, BERLINCLOCK en 64-74), chiffre de 98 lettres dont la lettre g est RETIREE (gravure : 97 lettres, g dans 34..62).
//   delta = -1 : clair de 96 lettres (une lettre retiree, BERLINCLOCK en 62-72), chiffre de 96 lettres dans lequel une lettre au hasard est INSEREE en g (gravure : 97 lettres, g dans 34..62).
// Entrees : work/W4-G/clairs.txt (5 clairs de 97 lettres, mots connus aux bonnes positions), work/W6-R/textes.txt. Aucune lecture de K4. Graine fixe.
// Usage : node chiffreur21.js     Sorties : temoins21.json (specification complete), temoins21_<lot>.txt (lignes "id<TAB>chiffre grave de 97 lettres"), pour A3, A4, B6, G3, G4.
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = 21212121; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ri = n => Math.floor(rnd() * n); const mod = x => ((x % 26) + 26) % 26;
const textes = {}; for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, t] = l.split('\t'); textes[n] = t.replace(/[^A-Z]/g, ''); }
const clairs = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
clairs.forEach(c => { if (c.length !== 97 || c.substr(21, 13) !== 'EASTNORTHEAST' || c.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair'); });
function gromark(rule, primer, n) { const k = primer.split('').map(Number), L = k.length; while (k.length < n) { const m = k.length; k.push(rule === 1 ? (k[m - L] + k[m - L + 1]) % 10 : (k[m - 1] + k[m - L]) % 10); } return k; }
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
// verifications attendues, calcul independant : equations (24) - rangs touches (B6/G3/G4) ; A3/A4 : arêtes - (noeuds touches - composantes) (union-find)
function vAttendu(delta, p1, p2) {
  const pos = []; for (let x = 21; x <= 33; x++) pos.push(x); for (let x = 63; x <= 73; x++) pos.push(x);
  const ix = pos.map(x => x >= 63 ? x + delta : x);
  if (p2 === undefined) return ix.length - new Set(ix.map(i => i % p1)).size;
  const par = new Map(); const f = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  for (const i of ix) { const a = 'a' + (i % p1), b = 'b' + (i % p2); if (!par.has(a)) par.set(a, a); if (!par.has(b)) par.set(b, b); par.set(f(a), f(b)); }
  const roots = new Set([...par.keys()].map(f)); return ix.length - (par.size - roots.size);
}
function couple(delta, pred) { for (let a = 2; a <= 26; a++) for (let b = a; b <= 26; b++) if (lcm(a, b) > 24 && pred(vAttendu(delta, a, b))) return [a, b]; throw new Error('aucun couple'); }
const RK = (nom, off, sg) => ({ kind: 'RK', nom, off, sg }), GR = (rule, primer, sg) => ({ kind: 'GR', rule, primer, sg }), PG = (q, d) => ({ kind: 'PG', q, d });
// [lot, clair, a, f, delta, g, p (B6, G3, G4) ou [p1, p2] (A3, A4), s1, s2]
const SPEC = [];
const c1 = couple(1, v => v === 6), c2 = couple(-1, v => v >= 12), c3 = couple(1, v => v >= 10), c4 = couple(-1, v => v === 6), c5 = couple(1, v => v >= 14), c6 = couple(-1, v => v >= 9);
// L1 : A3 (k1, k2, progressive attachee a q = p1 ou p2)
SPEC.push(['A3', 0, 1, 1, 1, 34, c1, PG(c1[1], 25), null], ['A3', 1, 0, 0, -1, 62, c2, PG(c2[0], 1), null], ['A3', 2, 1, 0, 1, 62, c3, PG(c3[0], 13), null], ['A3', 3, 0, 1, -1, 34, c4, PG(c4[1], 7), null], ['A3', 4, 0, 0, 1, 48, c5, PG(c5[1], 3), null]);
// L1 : A4 (k1, k2, Gromark amorce de 5 chiffres ou 2)
SPEC.push(['A4', 0, 0, 0, 1, 34, c1, GR(1, '31415', 1), null], ['A4', 1, 1, 1, -1, 62, c2, GR(2, '92653', -1), null], ['A4', 2, 0, 1, 1, 62, c3, GR(1, '07', -1), null], ['A4', 3, 1, 0, -1, 34, c6, GR(2, '58979', 1), null], ['A4', 4, 0, 0, 1, 41, c5, GR(2, '27182', 1), null]);
// L2 : B6 (une cle de periode p, deux fenetres)
SPEC.push(['B6', 0, 0, 0, 1, 34, 20, RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1)], ['B6', 1, 1, 1, -1, 62, 20, RK('tab:rows_full', 400, 1), RK('pt:K3', 77, 1)], ['B6', 2, 0, 1, 1, 62, 17, RK('pt:K2eng', 200, -1), RK('tab:rows_full', 30, -1)], ['B6', 3, 1, 0, -1, 34, 18, RK('pt:K3', 5, 1), RK('ct:K3|rev', 150, -1)], ['B6', 4, 0, 0, 1, 51, 1, RK('pt:K2eng', 20, 1), RK('pt:K3', 100, -1)]);
// L3 : G3 (cle de periode p, Gromark, fenetre), G4 (cle, deux Gromark)
SPEC.push(['G3', 0, 0, 0, 1, 34, 20, GR(1, '73519', 1), RK('pt:K2eng', 10, 1)], ['G3', 1, 1, 1, -1, 62, 20, GR(2, '86420', -1), RK('tab:rows_full', 400, -1)], ['G3', 2, 0, 1, 1, 62, 17, GR(1, '1357', 1), RK('pt:K3', 77, 1)], ['G3', 3, 1, 0, -1, 34, 18, GR(2, '24', -1), RK('ct:K3|rev', 100, 1)], ['G3', 4, 0, 0, 1, 45, 1, GR(2, '90210', 1), RK('pt:K3', 5, -1)]);
SPEC.push(['G4', 0, 1, 1, 1, 34, 20, GR(1, '12345', 1), GR(2, '67890', 1)], ['G4', 1, 0, 0, -1, 62, 20, GR(1, '99999', -1), GR(2, '31415', -1)], ['G4', 2, 1, 0, 1, 62, 17, GR(2, '48151', 1), GR(1, '62342', -1)], ['G4', 3, 0, 1, -1, 34, 18, GR(2, '77777', -1), GR(1, '85858', 1)], ['G4', 4, 1, 1, 1, 55, 1, GR(2, '24680', 1), GR(1, '13579', -1)]);
const out = [], perLot = {};
SPEC.forEach(([lot, ic, a, f, delta, g, pp, s1, s2]) => {
  const A = ALPH[a], N = 97 + delta, base = clairs[ic];
  let P;
  if (delta === 1) P = base.slice(0, g) + 'XQZJVKWYUHFBMGDPCLINORTESAXQZ'[ri(26)] + base.slice(g); else P = base.slice(0, g) + base.slice(g + 1);
  if (P.length !== N) throw new Error('longueur clair');
  const known = delta === 1 ? [P.substr(21, 13), P.substr(64, 11)] : [P.substr(21, 13), P.substr(62, 11)];
  if (known[0] !== 'EASTNORTHEAST' || known[1] !== 'BERLINCLOCK') throw new Error('mots connus ' + lot + ' ' + known);
  const two = Array.isArray(pp), p1 = two ? pp[0] : pp, p2 = two ? pp[1] : null;
  const k1 = Array.from({ length: p1 }, () => ri(26)), k2 = two ? Array.from({ length: p2 }, () => ri(26)) : null;
  const win = s => s && s.kind === 'RK' ? textes[s.nom].substr(s.off, 98) : null, grs = s => s && s.kind === 'GR' ? gromark(s.rule, s.primer, 98) : null;
  const R1 = win(s1), R2 = win(s2), G1 = grs(s1), G2 = grs(s2);
  if ((R1 && R1.length !== 98) || (R2 && R2.length !== 98)) throw new Error('fenetre trop courte');
  const val = (s, R, G, i) => { if (!s) return 0; if (s.kind === 'PG') return s.d * Math.floor(i / s.q); if (s.kind === 'GR') return s.sg * G[i]; return s.sg * A.indexOf(R[i]); };
  let C = '';
  for (let i = 0; i < N; i++) {
    const kk = two ? k1[i % p1] + k2[i % p2] : k1[i % p1];
    const d = mod(kk + val(s1, R1, G1, i) + val(s2, R2, G2, i)), pi = A.indexOf(P[i]);
    C += A[f === 0 ? mod(d + pi) : mod(d - pi)];
  }
  let E, ins = null;
  if (delta === 1) E = C.slice(0, g) + C.slice(g + 1); else { ins = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[ri(26)]; E = C.slice(0, g) + ins + C.slice(g); }
  if (E.length !== 97) throw new Error('gravure');
  const id = 'T' + lot + '_' + (perLot[lot] = (perLot[lot] || 0) + 1);
  out.push({ id, lot, delta, g, ins, clair_vrai: P, chiffre_vrai: C, chiffre_grave: E, a, f, p1, p2, s1, s2, fenetre1: R1, fenetre2: R2, gr1: G1 ? G1.join('') : null, gr2: G2 ? G2.join('') : null, k1, k2, v_attendu: vAttendu(delta, p1, p2 === null ? undefined : p2) });
});
fs.writeFileSync(path.join(D, 'temoins21.json'), JSON.stringify(out, null, 1));
for (const lot of Object.keys(perLot)) fs.writeFileSync(path.join(D, 'temoins21_' + lot + '.txt'), out.filter(o => o.lot === lot).map(o => o.id + '\t' + o.chiffre_grave).join('\n') + '\n');
console.log(out.map(o => o.id + ' delta ' + o.delta + ' g ' + o.g + ' a' + o.a + ' f' + o.f + ' p ' + o.p1 + (o.p2 ? ',' + o.p2 : '') + ' v ' + o.v_attendu + ' ' + JSON.stringify(o.s1) + (o.s2 ? ' ' + JSON.stringify(o.s2) : '')).join('\n'));
