// W18-B chiffreur18.js : CHIFFREUR de temoins plantes (ecrit a part du solveur : n'importe ni solveur18.cs ni gr_flux.txt ni prep18.js ; regenere les flux Gromark avec son propre code).
// Modele : d_i = k[i mod p] + s1_i + s2_i (mod 26) ; d = A[c]-A[p] (f=0) ou A[c]+A[p] (f=1) ; A = std (a=0) ou KRYPTOS (a=1).
// Flux : AC(L,sg) s_i = sg*A[c_{i-L}] (0 si i < L) ; AP(L,sg) s_i = sg*A[p_{i-L}] (0 si i < L) ; RK(nom@decalage,sg) s_i = sg*A[R[i]], R = fenetre de 97 lettres de work/W6-R/textes.txt ;
//   GR(regle, amorce, sg) s_i = sg*g[i], g = flux Gromark (regle 1 : k[n]=k[n-L]+k[n-L+1] ; regle 2 : k[n]=k[n-1]+k[n-L] ; mod 10).
// Entrees : work/W6-R/textes.txt, work/W4-G/clairs.txt (5 clairs de 97 lettres, lettres connues aux bonnes positions). Aucune lecture de K4.
// Sorties : work/W18-B/temoins18.json (specification complete), work/W18-B/temoins18_<lot>.txt (lignes "id<TAB>chiffre"), pour G1..G4 et R3.
// Usage : node work/W18-B/chiffreur18.js
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = 18181818; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ri = n => Math.floor(rnd() * n); const mod = x => ((x % 26) + 26) % 26;
const textes = {}; for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, t] = l.split('\t'); textes[n] = t.replace(/[^A-Z]/g, ''); }
const clairs = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
clairs.push('THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL');
function gromark(rule, primer) { const k = primer.split('').map(Number), L = k.length; while (k.length < 97) { const m = k.length; k.push(rule === 1 ? (k[m - L] + k[m - L + 1]) % 10 : (k[m - 1] + k[m - L]) % 10); } return k; }
const AC = (L, sg) => ({ kind: 'AC', L, sg }), AP = (L, sg) => ({ kind: 'AP', L, sg }), RK = (nom, off, sg) => ({ kind: 'RK', nom, off, sg }), GR = (rule, primer, sg) => ({ kind: 'GR', rule, primer, sg });
// [lot, clair, a, f, p, s1, s2]
const SPEC = [
  // G1 {AC,GR} : bord = p 20 ; p 17 (v 7) ; decalage 33 ; un non testable (decalage 70 : 4 equations)
  ['G1', 0, 0, 0, 20, AC(5, 1), GR(1, '98765', -1)], ['G1', 1, 1, 1, 17, AC(1, -1), GR(2, '31415', 1)], ['G1', 2, 0, 1, 6, AC(33, 1), GR(1, '07', 1)], ['G1', 3, 1, 0, 9, AC(70, -1), GR(2, '4821', -1)],
  // G2 {AP,GR} : AP(1) p 17 ; AP(41) croise les deux blocs, p 5 (v 6) ; AP(2) p 12 ; un non testable (AP 90)
  ['G2', 0, 0, 0, 17, AP(1, 1), GR(2, '55555', -1)], ['G2', 1, 1, 1, 5, AP(41, -1), GR(1, '2718', 1)], ['G2', 2, 0, 1, 12, AP(2, 1), GR(2, '90210', 1)], ['G2', 3, 1, 0, 4, AP(90, 1), GR(1, '314', -1)],
  // G3 {GR,RK} : p 17 et 18 (v 7), p 20 (v 11), p 1 (v 23) ; tous testables
  ['G3', 0, 0, 0, 17, GR(1, '73519', 1), RK('pt:K2eng', 10, 1)], ['G3', 1, 1, 1, 18, GR(2, '86420', -1), RK('ct:K3|rev', 100, -1)], ['G3', 2, 0, 1, 20, GR(1, '1357', 1), RK('tab:rows_full', 400, -1)], ['G3', 3, 1, 0, 1, GR(2, '24', -1), RK('pt:K3', 77, 1)],
  // G4 {GR,GR} : p 17 (++), p 18 (--), p 20 (+-), p 1 (-+)
  ['G4', 0, 1, 1, 17, GR(1, '12345', 1), GR(2, '67890', 1)], ['G4', 1, 0, 0, 18, GR(1, '9999', -1), GR(2, '3141', -1)], ['G4', 2, 1, 0, 20, GR(2, '48151', 1), GR(1, '62342', -1)], ['G4', 3, 0, 1, 1, GR(2, '777', -1), GR(1, '858', 1)],
  // R3 : GR seul (regression b) : p 17, p 20, p 24 (non testable : v 5)
  ['R3', 0, 0, 0, 17, GR(1, '24680', 1), null], ['R3', 1, 1, 1, 20, GR(2, '13579', -1), null], ['R3', 2, 0, 0, 24, GR(1, '8642', 1), null]
];
const out = []; const perLot = {};
SPEC.forEach(([lot, ic, a, f, p, s1, s2]) => {
  const A = ALPH[a], P = clairs[ic], key = Array.from({ length: p }, () => ri(26));
  const win = s => { if (!s || s.kind !== 'RK') return null; const R = textes[s.nom].substr(s.off, 97); if (R.length !== 97) throw new Error('fenetre ' + s.nom); return R; };
  const R1 = win(s1), R2 = win(s2), G1 = s1 && s1.kind === 'GR' ? gromark(s1.rule, s1.primer) : null, G2 = s2 && s2.kind === 'GR' ? gromark(s2.rule, s2.primer) : null; let c = '';
  const val = (s, R, G, i) => {
    if (!s) return 0;
    if (s.kind === 'AC') return i >= s.L ? s.sg * A.indexOf(c[i - s.L]) : 0;
    if (s.kind === 'AP') return i >= s.L ? s.sg * A.indexOf(P[i - s.L]) : 0;
    if (s.kind === 'GR') return s.sg * G[i];
    return s.sg * A.indexOf(R[i]);
  };
  for (let i = 0; i < 97; i++) {
    const d = mod(key[i % p] + val(s1, R1, G1, i) + val(s2, R2, G2, i)), pi = A.indexOf(P[i]);
    c += A[f === 0 ? mod(d + pi) : mod(d - pi)];
  }
  const id = 'T' + lot + '_' + (perLot[lot] = (perLot[lot] || 0) + 1);
  out.push({ id, lot, clair: P, chiffre: c, a, f, p, s1, s2, fenetre1: R1, fenetre2: R2, gr1: G1 ? G1.join('') : null, gr2: G2 ? G2.join('') : null, cle: key });
});
fs.writeFileSync(path.join(D, 'temoins18.json'), JSON.stringify(out, null, 1));
for (const lot of Object.keys(perLot)) fs.writeFileSync(path.join(D, 'temoins18_' + lot + '.txt'), out.filter(o => o.lot === lot).map(o => o.id + '\t' + o.chiffre).join('\n') + '\n');
console.log(out.map(o => o.id + ' a' + o.a + ' f' + o.f + ' p' + o.p + ' ' + JSON.stringify(o.s1) + ' ' + JSON.stringify(o.s2)).join('\n'));
