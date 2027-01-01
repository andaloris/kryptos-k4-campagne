// W17-B chiffreur.js : CHIFFREUR de temoins plantes (ecrit a part du solveur : n'importe pas solveur.cs ni rien de W17-B).
// Modele : d_i = k[i mod p] + s1_i + s2_i (mod 26) ; d = A[c]-A[p] (f=0) ou A[c]+A[p] (f=1) ; A = std (a=0) ou KRYPTOS (a=1).
// Flux : AC(L,sg) s_i = sg*A[c_{i-L}] (0 si i < L) ; AP(L,sg) s_i = sg*A[p_{i-L}] (0 si i < L) ; RK(nom@decalage,sg) s_i = sg*A[R[i]], R = fenetre de 97 lettres de textes.txt.
// Entrees : work/W6-R/textes.txt, work/W4-G/clairs.txt (5 clairs de 97 lettres, lettres connues aux bonnes positions). Aucune lecture de K4.
// Sorties : work/W17-B/temoins.json (specification complete), work/W17-B/temoins_<lot>.txt (lignes "id<TAB>chiffre"), pour B1..B6, R0, R1, R2.
// Usage : node work/W17-B/chiffreur.js
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = 17181920; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const mod = x => ((x % 26) + 26) % 26;
const textes = {}; for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, t] = l.split('\t'); textes[n] = t.replace(/[^A-Z]/g, ''); }
const clairs = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const CTRL = 'THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL';
clairs.push(CTRL);
const AC = (L, sg) => ({ kind: 'AC', L, sg }), AP = (L, sg) => ({ kind: 'AP', L, sg }), RK = (nom, off, sg) => ({ kind: 'RK', nom, off, sg });
// [lot, clair, a, f, p, s1, s2]
const SPEC = [
  // B1 : bord = p 20 et p 6 avec decalage 33 (11 equations), un non testable (decalage 75 : 0 equation)
  ['B1', 0, 0, 0, 20, AC(5, 1), AC(11, -1)], ['B1', 1, 1, 1, 3, AC(2, 1), AC(40, 1)], ['B1', 2, 0, 1, 6, AC(30, -1), AC(33, 1)], ['B1', 3, 1, 0, 8, AC(60, 1), AC(75, -1)],
  // B2 : p 17 et 18 (v = 7 au mieux), lag 60 (11 equations), un non testable (lag 96)
  ['B2', 0, 0, 0, 17, AC(1, 1), RK('pt:K2eng', 10, 1)], ['B2', 1, 1, 1, 18, AC(20, -1), RK('ct:K3|rev', 100, -1)], ['B2', 2, 0, 1, 5, AC(60, 1), RK('tab:rows_full', 400, 1)], ['B2', 3, 1, 0, 9, AC(96, -1), RK('morse:E_0123456', 4, -1)],
  // B3 : AP(41) croise les deux blocs ; p 5 avec 11 equations (v = 6) ; AP(1) p 17 ; un non testable (AP 90)
  ['B3', 0, 0, 0, 12, AC(3, 1), AP(2, -1)], ['B3', 1, 1, 1, 5, AC(50, -1), AP(41, 1)], ['B3', 2, 0, 0, 17, AC(10, 1), AP(1, 1)], ['B3', 3, 1, 1, 4, AC(7, -1), AP(90, 1)],
  // B4
  ['B4', 0, 0, 0, 8, AP(1, 1), AP(2, -1)], ['B4', 1, 1, 1, 12, AP(3, 1), AP(5, 1)], ['B4', 2, 0, 1, 5, AP(41, -1), AP(42, 1)], ['B4', 3, 1, 0, 4, AP(1, -1), AP(41, 1)], ['B4', 4, 0, 0, 3, AP(60, 1), AP(70, -1)],
  // B5
  ['B5', 0, 0, 0, 17, AP(1, 1), RK('pt:K123cor', 333, 1)], ['B5', 1, 1, 1, 5, AP(41, 1), RK('tab:diag_body', 600, -1)], ['B5', 2, 0, 1, 20, AP(2, -1), RK('ct:K2', 250, 1)], ['B5', 3, 1, 0, 10, AP(80, 1), RK('pt:K3', 77, -1)],
  // B6 : p 17 et 18 (v = 7), p 20, p 1 ; signes ++, +-, --
  ['B6', 0, 1, 1, 17, RK('pt:K2cor', 120, 1), RK('tab:cols_body|rev', 321, 1)], ['B6', 1, 0, 0, 18, RK('ct:K123|rev', 500, 1), RK('tab:anti_full|rev', 700, -1)], ['B6', 2, 1, 0, 20, RK('pt:K123eng', 50, -1), RK('ct:K123', 20, -1)], ['B6', 3, 0, 1, 1, RK('tab:boustro_body', 40, 1), RK('pt:K2eng|rev', 200, 1)],
  // regressions (planter un systeme avec zero flux, ou un seul flux)
  ['R0', 0, 0, 0, 10, null, null], ['R0', 1, 1, 1, 17, null, null],
  ['R1', 0, 0, 0, 12, RK('pt:K2eng', 10, 1), null], ['R1', 1, 1, 1, 24, RK('tab:rows_full', 400, -1), null],
  ['R2', 0, 0, 0, 1, AC(7, 1), null], ['R2', 1, 1, 1, 1, AC(15, -1), null]
];
const out = []; const perLot = {};
SPEC.forEach(([lot, ic, a, f, p, s1, s2], k) => {
  const A = ALPH[a], P = clairs[ic], key = Array.from({ length: p }, () => ri(26));
  const win = s => { if (!s || s.kind !== 'RK') return null; const t = textes[s.nom], R = t.substr(s.off, 97); if (R.length !== 97) throw new Error('fenetre ' + s.nom); return R; };
  const R1 = win(s1), R2 = win(s2); let c = '';
  const val = (s, R, i) => {
    if (!s) return 0;
    if (s.kind === 'AC') return i >= s.L ? s.sg * A.indexOf(c[i - s.L]) : 0;
    if (s.kind === 'AP') return i >= s.L ? s.sg * A.indexOf(P[i - s.L]) : 0;
    return s.sg * A.indexOf(R[i]);
  };
  for (let i = 0; i < 97; i++) {
    const d = mod(key[i % p] + val(s1, R1, i) + val(s2, R2, i)), pi = A.indexOf(P[i]);
    const ci = f === 0 ? mod(d + pi) : mod(d - pi); // f=0 : d = A[c]-A[p] ; f=1 : d = A[c]+A[p]
    c += A[ci];
  }
  const id = 'T' + lot + '_' + (perLot[lot] = (perLot[lot] || 0) + 1);
  out.push({ id, lot, clair: P, chiffre: c, a, f, p, s1, s2, fenetre1: R1, fenetre2: R2, cle: key });
});
fs.writeFileSync(path.join(D, 'temoins.json'), JSON.stringify(out, null, 1));
for (const lot of Object.keys(perLot)) fs.writeFileSync(path.join(D, 'temoins_' + lot + '.txt'), out.filter(o => o.lot === lot).map(o => o.id + '\t' + o.chiffre).join('\n') + '\n');
console.log(out.map(o => o.id + ' a' + o.a + ' f' + o.f + ' p' + o.p + ' ' + JSON.stringify(o.s1) + ' ' + JSON.stringify(o.s2)).join('\n'));
