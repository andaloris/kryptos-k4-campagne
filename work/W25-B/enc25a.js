// W25-B enc25a.js : CHIFFREUR de temoins plantes pour la PARTIE 2 (lettre perdue ou ajoutee sur les lots de W24-A). ECRIT A PART : n'importe ni w25b.cs, ni w24a.cs, ni aucun solveur, ne lit pas K4.
// Role : fabrique le chiffre VRAI (98 lettres si delta = +1 : lettre omise ; 96 lettres si delta = -1 : lettre en trop) puis l'ENGRAVE a g (delta +1 : la lettre vraie d'indice g est omise ; delta -1 : une lettre
//   aleatoire est inseree a l'indice grave g). Lettres connues : indices vrais 21-33 et 63+delta .. 73+delta ; positions gravees 21-33, 63-73. Tout (autocle AC, fenetres RK, Gromark GR, i mod 26 de F5, voisinages k_(i-m))
//   est lu a l'indice VRAI sur le chiffre/clair VRAI.
// Partie 2a : d_x = c + somme s*t_x, flux AC(L) (t_x = A(chiffre vrai [x-L]), 0 si x < L), RK (fenetre de la sculpture), GR (Gromark regenere ici) ; d = A[C]-A[P] (f=0) ou A[C]+A[P] (f=1) ; A = std (a=0) ou KRYPTOS (a=1).
// Partie 2b : cle k_x obeissant a la recurrence F1..F5 / R0 (sinon aleatoire), x = chiffre vrai (C) ou clair vrai (P).
// Entrees : work/W6-R/textes.txt, work/W4-G/clairs.txt, work/W6-F/jeux.json (controle des lettres connues). Sorties : temoins25a_<tag>.json et .txt (lignes id<TAB>chiffre grave de 97 lettres), tag = dp1 | dm1 | d0 (RGG).
// Usage : node work/W25-B/enc25a.js (depuis la racine du projet)
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = 25192025; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const mod = x => ((x % 26) + 26) % 26;
const textes = {}; for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, t] = l.split('\t'); textes[n] = t.replace(/[^A-Z]/g, ''); }
const clairs = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
clairs.push('THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL');
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8'));
for (const [ic, P] of clairs.entries()) { if (P.length !== 97) throw new Error('clair ' + ic); for (const q of J.pairs) if (P[q.pos] !== q.p) throw new Error('clair ' + ic + ' connue fausse ' + q.pos); }
const GPOS = J.pairs.map(q => q.pos);
const trueIdx = (pos, delta) => (pos <= 33 ? pos : pos + delta);
function truePlain(ic, delta) { const c = clairs[ic]; if (delta === 0) return c; if (delta === 1) return c.slice(0, 34) + String.fromCharCode(65 + ri(26)) + c.slice(34); return c.slice(0, 40) + c.slice(41); }
function engrave(Ct, delta, g) { if (delta === 0) return Ct.join(''); if (delta === 1) return Ct.filter((_, z) => z !== g).join(''); const o = []; for (let z = 0; z < Ct.length; z++) { if (z === g) o.push(ALPH[0][ri(26)]); o.push(Ct[z]); } return o.join(''); }
const gromark = (rule, primer) => { const Ln = primer.length, k = [...primer].map(Number); for (let n = Ln; n < 98; n++) k[n] = rule === 1 ? (k[n - Ln] + k[n - Ln + 1]) % 10 : (k[n - 1] + k[n - Ln]) % 10; return k; };
const AC = (L, sg) => ({ type: 'AC', L, sg }), RK = (nom, off, sg) => ({ type: 'RK', nom, off, sg }), GR = (rule, primer, sg) => ({ type: 'GR', rule, primer, sg });
// ---------- partie 2a : [id, lot, clair, a, f, c, {g1 (delta+1), g2 (delta-1)}, flux...]
const S2 = [
  ['AAA_1', 'AAA', 0, 0, 0, 3, [55, 34], AC(5, 1), AC(9, -1), AC(15, 1)], ['AAA_2', 'AAA', 1, 1, 1, 0, [63, 62], AC(1, -1), AC(2, -1), AC(3, -1)], ['AAA_3', 'AAA', 2, 0, 1, 25, [34, 48], AC(30, 1), AC(45, 1), AC(66, -1)], ['AAA_4', 'AAA', 3, 1, 0, 9, [48, 62], AC(10, 1), AC(50, -1), AC(67, 1)],
  ['AAR_1', 'AAR', 0, 0, 0, 1, [58, 34], AC(5, 1), AC(11, -1), RK('pt:K2eng', 10, 1)], ['AAR_2', 'AAR', 1, 1, 1, 0, [63, 62], AC(2, -1), AC(66, 1), RK('ct:K3|rev', 100, -1)], ['AAR_3', 'AAR', 2, 0, 1, 25, [34, 48], AC(30, -1), AC(60, -1), RK('tab:rows_full', 400, 1)], ['AAR_4', 'AAR', 3, 1, 0, 13, [40, 62], AC(1, 1), AC(67, 1), RK('morse:E_0123456', 4, -1)],
  ['AAG_1', 'AAG', 0, 0, 0, 6, [58, 34], AC(5, 1), AC(11, -1), GR(1, '4107', 1)], ['AAG_2', 'AAG', 1, 1, 1, 0, [63, 62], AC(2, -1), AC(66, 1), GR(2, '73', -1)], ['AAG_3', 'AAG', 2, 0, 1, 25, [34, 48], AC(30, -1), AC(67, -1), GR(1, '90851', 1)], ['AAG_4', 'AAG', 3, 1, 0, 16, [47, 62], AC(20, 1), AC(21, 1), GR(2, '5555', -1)],
  ['ARR_1', 'ARR', 0, 0, 0, 8, [60, 34], AC(8, 1), RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1)], ['ARR_2', 'ARR', 1, 1, 1, 0, [63, 62], AC(1, -1), RK('tab:rows_full', 400, -1), RK('pt:K123eng', 50, 1)], ['ARR_3', 'ARR', 2, 0, 1, 24, [34, 48], AC(30, 1), RK('ct:K123', 20, -1), RK('pt:K2cor', 120, -1)], ['ARR_4', 'ARR', 3, 1, 0, 3, [50, 62], AC(40, -1), RK('pt:K123eng', 333, 1), RK('ct:K2', 250, 1)],
  ['ARG_1', 'ARG', 0, 0, 0, 9, [60, 34], AC(8, 1), RK('pt:K2eng', 10, 1), GR(1, '4107', -1)], ['ARG_2', 'ARG', 1, 1, 1, 0, [63, 62], AC(1, -1), RK('tab:rows_full', 400, -1), GR(2, '73', 1)], ['ARG_3', 'ARG', 2, 0, 1, 25, [34, 48], AC(30, 1), RK('ct:K123', 20, -1), GR(1, '90851', -1)], ['ARG_4', 'ARG', 3, 1, 0, 2, [50, 62], AC(40, -1), RK('ct:K2', 250, 1), GR(2, '260', 1)],
  ['AGG_1', 'AGG', 0, 0, 0, 12, [60, 34], AC(8, 1), GR(1, '4107', 1), GR(2, '260', -1)], ['AGG_2', 'AGG', 1, 1, 1, 0, [63, 62], AC(2, -1), GR(2, '73', -1), GR(1, '90851', -1)], ['AGG_3', 'AGG', 2, 0, 1, 25, [34, 48], AC(30, 1), GR(1, '4107', -1), GR(2, '5555', 1)], ['AGG_4', 'AGG', 3, 1, 0, 1, [50, 62], AC(40, -1), GR(2, '73', 1), GR(1, '12345', 1)],
  ['RRR_1', 'RRR', 0, 0, 0, 10, [55, 34], RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1), RK('tab:rows_full', 400, 1)], ['RRR_2', 'RRR', 1, 1, 1, 0, [34, 62], RK('pt:K123eng', 50, -1), RK('ct:K123', 20, -1), RK('pt:K2cor', 120, -1)], ['RRR_3', 'RRR', 2, 0, 1, 25, [63, 48], RK('ct:K2', 250, 1), RK('pt:K123eng', 333, 1), RK('morse:E_0123456', 4, -1)],
  ['RRG_1', 'RRG', 0, 0, 0, 15, [55, 34], RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1), GR(1, '4107', 1)], ['RRG_2', 'RRG', 1, 1, 1, 0, [34, 62], RK('pt:K123eng', 50, -1), RK('ct:K123', 20, -1), GR(2, '73', -1)], ['RRG_3', 'RRG', 2, 0, 1, 25, [63, 48], RK('ct:K2', 250, 1), RK('pt:K123eng', 333, 1), GR(1, '90851', 1)]
];
// RGG (delta 0 seulement : partie 3)
const S3 = [
  ['RGG_1', 'RGG', 0, 0, 0, 5, [0, 0], RK('pt:K2eng', 10, 1), GR(1, '4107', 1), GR(2, '260', -1)], ['RGG_2', 'RGG', 1, 1, 1, 0, [0, 0], RK('tab:rows_full', 400, -1), GR(2, '73', -1), GR(1, '90851', -1)], ['RGG_3', 'RGG', 2, 0, 1, 25, [0, 0], RK('ct:K2', 250, 1), GR(1, '4107', -1), GR(2, '5555', 1)]
];
function gen2(spec, delta) {
  const [id, lot, ic, a, f, c, gs, ...fl] = spec; const g = delta === 1 ? gs[0] : delta === -1 ? gs[1] : 0;
  const A = ALPH[a], P = truePlain(ic, delta), N = P.length, Pa = [...P].map(ch => A.indexOf(ch));
  const streams = fl.map(s => { if (s.type === 'RK') { const R = textes[s.nom].substr(s.off, 97); if (R.length !== 97) throw new Error('fenetre ' + s.nom); return Object.assign({}, s, { win: R }); } if (s.type === 'GR') return Object.assign({}, s, { digits: gromark(s.rule, s.primer).join('') }); return s; });
  const Ca = new Array(N).fill(-1);
  for (let x = 0; x < N; x++) {
    let d = c;
    for (const s of streams) { let t; if (s.type === 'AC') t = x >= s.L ? Ca[x - s.L] : 0; else if (s.type === 'RK') t = x < 97 ? A.indexOf(s.win[x]) : 0; else t = +s.digits[x]; d += s.sg * t; }
    d = mod(d); Ca[x] = f === 0 ? mod(d + Pa[x]) : mod(d - Pa[x]);
  }
  const text = engrave(Ca.map(r => A[r]), delta, g); if (text.length !== 97) throw new Error('longueur gravee');
  for (const p of GPOS) if (text[p] !== A[Ca[trueIdx(p, delta)]]) throw new Error('lettre connue mal alignee ' + id); // controle de l'engravure
  return { id: id + '_' + (delta === 1 ? 'dp1' : delta === -1 ? 'dm1' : 'd0'), partie: 2, lot, clair: ic, a, f, c, delta, g, streams, chiffre: text };
}
// ---------- partie 2b : [id, forme, clair, a, f, N, {delta+1 g, delta-1 g}, params, coefficients]
const S1 = [
  ['F1_1', 'F1', 0, 0, 0, 'C', [60, 34], { L: 10 }, [7, 3, 11]], ['F1_2', 'F1', 1, 1, 1, 'P', [63, 62], { L: 5 }, [25, 25, 25]], ['F1_3', 'F1', 2, 0, 1, 'C', [34, 48], { L: 40 }, [1, 0, 4]], ['F1_4', 'F1', 3, 0, 0, 'C', [58, 62], { L: 1 }, [0, 1, 0]],
  ['F2_1', 'F2', 0, 0, 0, 'C', [60, 34], { L: 10 }, [2, 5, 7, 9]], ['F2_2', 'F2', 1, 1, 1, 'C', [63, 62], { L: 1 }, [25, 25, 25, 0]], ['F2_3', 'F2', 2, 0, 1, 'P', [34, 48], { L: 12 }, [1, 1, 1, 1]], ['F2_4', 'F2', 3, 1, 0, 'C', [50, 62], { L: 40 }, [3, 8, 5, 17]],
  ['F3_1', 'F3', 0, 0, 0, 'C', [60, 34], { m: 2, L: 10 }, [4, 9, 6]], ['F3_2', 'F3', 1, 1, 1, 'C', [63, 62], { m: 40, L: 1 }, [25, 1, 25]], ['F3_3', 'F3', 2, 0, 1, 'C', [34, 48], { m: 44, L: 5 }, [3, 11, 8]], ['F3_4', 'F3', 3, 1, 0, 'P', [50, 62], { m: 6, L: 2 }, [5, 7, 2]], ['F3_5', 'F3', 4, 0, 0, 'C', [56, 55], { m: 52, L: 4 }, [2, 2, 2]],
  ['F4_1', 'F4', 0, 0, 0, 'C', [60, 34], { L1: 10, L2: 1 }, [3, 4, 5, 6]], ['F4_2', 'F4', 1, 1, 1, 'C', [63, 62], { L1: 1, L2: 6 }, [25, 25, 25, 25]], ['F4_3', 'F4', 2, 0, 1, 'C', [34, 48], { L1: 40, L2: 3 }, [9, 1, 21, 3]], ['F4_4', 'F4', 3, 1, 0, 'C', [50, 62], { L1: 2, L2: 2 }, [0, 12, 13, 14]],
  ['F5_1', 'F5', 0, 0, 0, 'C', [60, 34], { L: 10 }, [3, 4, 3, 5]], ['F5_2', 'F5', 1, 1, 1, 'P', [63, 62], { L: 2 }, [25, 7, 25, 1]], ['F5_3', 'F5', 2, 0, 0, 'C', [34, 48], { L: 30 }, [1, 3, 13, 9]], ['F5_4', 'F5', 3, 1, 1, 'C', [58, 62], { L: 1 }, [1, 5, 25, 3]],
  ['R0_1', 'R0', 0, 0, 0, 'C', [60, 34], { L: 10 }, [0, 1, 0]], ['R0_2', 'R0', 1, 1, 1, 'C', [63, 62], { L: 7 }, [0, 25, 3]], ['R0_3', 'R0', 2, 0, 1, 'P', [34, 48], { L: 3 }, [0, 1, 0]], ['R0_4', 'R0', 3, 1, 0, 'C', [50, 62], { L: 40 }, [0, 7, 9]]
];
function gen1(spec, delta) {
  const [id, form, ic, a, f, N, gs, pr, co] = spec; const g = delta === 1 ? gs[0] : gs[1];
  const A = ALPH[a], P = truePlain(ic, delta), NT = P.length, Pa = [...P].map(ch => A.indexOf(ch)); const k = new Array(NT).fill(-1), Ca = new Array(NT).fill(-1);
  const x = (i, L) => N === 'C' ? Ca[i - L] : Pa[i - L];
  const need = i => { switch (form) { case 'F1': case 'F5': case 'R0': return i - 1 >= 0 && i - pr.L >= 0; case 'F2': return i - 2 >= 0 && i - pr.L >= 0; case 'F3': return i - pr.m >= 0 && i - pr.L >= 0; case 'F4': return i - 1 >= 0 && i - pr.L1 >= 0 && i - pr.L2 >= 0; } };
  for (let i = 0; i < NT; i++) {
    let val;
    if (!need(i)) val = ri(26);
    else switch (form) {
      case 'F1': val = co[0] * k[i - 1] + co[1] * x(i, pr.L) + co[2]; break;
      case 'R0': val = co[1] * x(i, pr.L) + co[2]; break;
      case 'F2': val = co[0] * k[i - 1] + co[1] * k[i - 2] + co[2] * x(i, pr.L) + co[3]; break;
      case 'F3': val = co[0] * k[i - pr.m] + co[1] * x(i, pr.L) + co[2]; break;
      case 'F4': val = co[0] * k[i - 1] + co[1] * Ca[i - pr.L1] + co[2] * Pa[i - pr.L2] + co[3]; break;
      case 'F5': val = co[0] * k[i - 1] + co[1] * x(i, pr.L) + co[2] * (i % 26) + co[3]; break;
    }
    k[i] = mod(val); Ca[i] = f === 0 ? mod(k[i] + Pa[i]) : mod(k[i] - Pa[i]);
  }
  const text = engrave(Ca.map(r => A[r]), delta, g); if (text.length !== 97) throw new Error('longueur gravee');
  for (const p of GPOS) if (text[p] !== A[Ca[trueIdx(p, delta)]]) throw new Error('lettre connue mal alignee ' + id);
  return { id: id + '_' + (delta === 1 ? 'dp1' : 'dm1'), partie: 1, form, clair: ic, a, f, N, delta, g, params: pr, coef: co, chiffre: text };
}
function out(tag, arr) { fs.writeFileSync(path.join(D, 'temoins25a_' + tag + '.json'), JSON.stringify(arr, null, 1)); fs.writeFileSync(path.join(D, 'temoins25a_' + tag + '.txt'), arr.map(o => o.id + '\t' + o.chiffre).join('\n') + '\n'); }
for (const [delta, tag] of [[1, 'dp1'], [-1, 'dm1']]) out(tag, S2.map(s => gen2(s, delta)).concat(S1.map(s => gen1(s, delta))));
out('d0', S3.map(s => gen2(s, 0)));
console.log('temoins : dp1 ' + (S2.length + S1.length) + ', dm1 ' + (S2.length + S1.length) + ', d0 (RGG) ' + S3.length);
