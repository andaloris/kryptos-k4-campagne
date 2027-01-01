// W24-A chiffreur24.js : CHIFFREUR de temoins plantes (ecrit a part du solveur : n'importe ni w24a.cs ni rien de W24-A, ne lit pas K4).
// Partie 1 : cle k_i obeissant a une recurrence (formes F1..F5, R0 = F1 avec a = 0), x = chiffre (C) ou clair (P) ; positions sans recurrence applicable : k_i aleatoire.
// Partie 2 : d_i = c + somme s*t_i, flux AC(L) (chiffre decale, 0 si i < L), RK (fenetre de la sculpture), GR (Gromark regenere ici depuis l'amorce).
// d = A[C]-A[P] (f=0, c-p) ou A[C]+A[P] (f=1, c+p) ; A = std (a=0) ou KRYPTOS (a=1).
// Entrees : work/W6-R/textes.txt, work/W4-G/clairs.txt (5 clairs + 1 clair de controle), work/W6-F/jeux.json (positions connues, controle des clairs).
// Sorties : work/W24-A/temoins_p1.txt, temoins_p1.json, temoins_p2.txt, temoins_p2.json (lignes id<TAB>chiffre).
// Usage : node work/W24-A/chiffreur24.js (depuis la racine)
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = 24192024; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const mod = x => ((x % 26) + 26) % 26;
const textes = {}; for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, t] = l.split('\t'); textes[n] = t.replace(/[^A-Z]/g, ''); }
const clairs = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
clairs.push('THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL');
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8'));
for (const [ic, P] of clairs.entries()) { if (P.length !== 97) throw new Error('clair ' + ic + ' longueur ' + P.length); for (const q of J.pairs) if (P[q.pos] !== q.p) throw new Error('clair ' + ic + ' : lettre connue fausse en ' + q.pos); }
const K = new Set(J.pairs.map(q => q.pos));

// ---------- partie 1
// [id, forme, clair, a, f, N, params, coefficients]  forme : 'F1' (a,b,e), 'F2' (a,b,c,e), 'F3' (a,b,e ; m), 'F4' (a,b,c,e ; L1,L2), 'F5' (a,b,g,e), 'R0' (= F1 avec a = 0 : b,e)
const S1 = [
  ['F1_1', 'F1', 0, 0, 0, 'C', { L: 1 }, [7, 3, 11]],
  ['F1_2', 'F1', 1, 1, 1, 'P', { L: 5 }, [25, 25, 25]],
  ['F1_3', 'F1', 2, 0, 1, 'C', { L: 60 }, [1, 0, 4]],
  ['F1_4', 'F1', 3, 0, 0, 'C', { L: 2 }, [0, 1, 0]],
  ['F1_5', 'F1', 4, 1, 0, 'C', { L: 66 }, [13, 2, 0]],
  ['F2_1', 'F2', 0, 0, 0, 'C', { L: 3 }, [2, 5, 7, 9]],
  ['F2_2', 'F2', 1, 1, 1, 'C', { L: 12 }, [25, 25, 25, 0]],
  ['F2_3', 'F2', 2, 0, 1, 'C', { L: 1 }, [1, 1, 1, 1]],
  ['F2_4', 'F2', 3, 1, 0, 'C', { L: 60 }, [3, 8, 5, 17]],
  ['F3_1', 'F3', 0, 0, 0, 'C', { m: 2, L: 3 }, [4, 9, 6]],
  ['F3_2', 'F3', 1, 1, 1, 'C', { m: 6, L: 1 }, [25, 1, 25]],
  ['F3_3', 'F3', 2, 0, 1, 'C', { m: 40, L: 5 }, [3, 11, 8]],
  ['F3_4', 'F3', 3, 1, 0, 'C', { m: 44, L: 2 }, [5, 7, 2]],
  ['F3_5', 'F3', 4, 0, 0, 'C', { m: 52, L: 4 }, [2, 2, 2]],
  ['F4_1', 'F4', 0, 0, 0, 'C', { L1: 5, L2: 1 }, [3, 4, 5, 6]],
  ['F4_2', 'F4', 1, 1, 1, 'C', { L1: 1, L2: 6 }, [25, 25, 25, 25]],
  ['F4_3', 'F4', 2, 0, 1, 'C', { L1: 40, L2: 3 }, [9, 1, 21, 3]],
  ['F4_4', 'F4', 3, 1, 0, 'C', { L1: 2, L2: 2 }, [0, 12, 13, 14]],
  ['F5_1', 'F5', 0, 0, 0, 'C', { L: 1 }, [3, 4, 3, 5]],
  ['F5_2', 'F5', 1, 1, 1, 'P', { L: 2 }, [25, 7, 25, 1]],
  ['F5_3', 'F5', 2, 0, 0, 'C', { L: 30 }, [1, 3, 13, 9]],
  ['R0_1', 'R0', 0, 0, 0, 'C', { L: 1 }, [0, 1, 0]],
  ['R0_2', 'R0', 1, 1, 1, 'C', { L: 7 }, [0, 25, 3]],
  ['R0_3', 'R0', 2, 0, 1, 'P', { L: 3 }, [0, 1, 0]]
];
function gen1(spec) {
  const [id, form, ic, a, f, N, pr, co] = spec; const A = ALPH[a], P = clairs[ic];
  const Pa = [...P].map(ch => A.indexOf(ch)); const k = new Array(97).fill(-1), Ca = new Array(97).fill(-1);
  const x = (i, L) => N === 'C' ? Ca[i - L] : Pa[i - L];
  const need = i => { // indices necessaires disponibles ?
    switch (form) {
      case 'F1': case 'F5': case 'R0': return i - 1 >= 0 && i - pr.L >= 0;
      case 'F2': return i - 2 >= 0 && i - pr.L >= 0;
      case 'F3': return i - pr.m >= 0 && i - pr.L >= 0;
      case 'F4': return i - 1 >= 0 && i - pr.L1 >= 0 && i - pr.L2 >= 0;
    }
  };
  for (let i = 0; i < 97; i++) {
    let val;
    if (!need(i)) val = ri(26);
    else switch (form) {
      case 'F1': val = co[0] * k[i - 1] + co[1] * x(i, pr.L) + co[2]; break;
      case 'R0': val = 0 * k[i - 1] + co[1] * x(i, pr.L) + co[2]; break;
      case 'F2': val = co[0] * k[i - 1] + co[1] * k[i - 2] + co[2] * x(i, pr.L) + co[3]; break;
      case 'F3': val = co[0] * k[i - pr.m] + co[1] * x(i, pr.L) + co[2]; break;
      case 'F4': val = co[0] * k[i - 1] + co[1] * Ca[i - pr.L1] + co[2] * Pa[i - pr.L2] + co[3]; break;
      case 'F5': val = co[0] * k[i - 1] + co[1] * x(i, pr.L) + co[2] * i + co[3]; break;
    }
    k[i] = mod(val);
    Ca[i] = f === 0 ? mod(k[i] + Pa[i]) : mod(k[i] - Pa[i]);
  }
  return { id, partie: 1, form, clair: ic, a, f, N, params: pr, coef: co, k, chiffre: Ca.map(r => A[r]).join('') };
}
const out1 = S1.map(gen1);
fs.writeFileSync(path.join(D, 'temoins_p1.json'), JSON.stringify(out1, null, 1));
fs.writeFileSync(path.join(D, 'temoins_p1.txt'), out1.map(o => o.id + '\t' + o.chiffre).join('\n') + '\n');

// ---------- partie 2
const AC = (L, sg) => ({ type: 'AC', L, sg }), RK = (nom, off, sg) => ({ type: 'RK', nom, off, sg }), GR = (rule, primer, sg) => ({ type: 'GR', rule, primer, sg });
const gromark = (rule, primer) => { const Ln = primer.length, k = [...primer].map(Number); for (let n = Ln; n < 97; n++) k[n] = rule === 1 ? (k[n - Ln] + k[n - Ln + 1]) % 10 : (k[n - 1] + k[n - Ln]) % 10; return k; };
// [id, lot, clair, a, f, c, flux...]
const S2 = [
  ['AA_1', 'AA', 0, 0, 0, 3, AC(5, 1), AC(11, -1)], ['AA_2', 'AA', 1, 1, 1, 0, AC(2, -1), AC(66, 1)], ['AA_3', 'AA', 2, 0, 1, 25, AC(30, -1), AC(33, -1)], ['AA_4', 'AA', 3, 1, 0, 9, AC(60, 1), AC(69, 1)],
  ['AR_1', 'AR', 0, 0, 0, 7, AC(1, 1), RK('pt:K2eng', 10, 1)], ['AR_2', 'AR', 1, 1, 1, 0, AC(20, -1), RK('ct:K3|rev', 100, -1)], ['AR_3', 'AR', 2, 0, 1, 12, AC(67, 1), RK('tab:rows_full', 400, 1)], ['AR_4', 'AR', 3, 1, 0, 25, AC(96, -1), RK('morse:E_0123456', 4, -1)],
  ['RR_1', 'RR', 0, 0, 0, 5, RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1)], ['RR_2', 'RR', 1, 1, 1, 0, RK('tab:rows_full', 400, -1), RK('pt:K123eng', 50, -1)], ['RR_3', 'RR', 2, 0, 1, 18, RK('ct:K123', 20, 1), RK('pt:K2cor', 120, 1)],
  ['AG_1', 'AG', 0, 0, 0, 4, AC(3, 1), GR(1, '4107', 1)], ['AG_2', 'AG', 1, 1, 1, 0, AC(21, -1), GR(2, '73', -1)], ['AG_3', 'AG', 2, 0, 1, 20, AC(68, 1), GR(1, '90851', 1)], ['AG_4', 'AG', 3, 1, 0, 11, AC(40, -1), GR(2, '260', -1)],
  ['AAA_1', 'AAA', 0, 0, 0, 2, AC(4, 1), AC(9, -1), AC(15, 1)], ['AAA_2', 'AAA', 1, 1, 1, 0, AC(1, -1), AC(2, -1), AC(3, -1)], ['AAA_3', 'AAA', 2, 0, 1, 14, AC(30, 1), AC(45, 1), AC(66, -1)], ['AAA_4', 'AAA', 3, 1, 0, 25, AC(10, 1), AC(50, -1), AC(67, 1)], ['AAA_5', 'AAA', 4, 0, 0, 6, AC(5, 1), AC(20, 1), AC(69, -1)],
  ['AAR_1', 'AAR', 0, 0, 0, 1, AC(5, 1), AC(11, -1), RK('pt:K2eng', 10, 1)], ['AAR_2', 'AAR', 1, 1, 1, 0, AC(2, -1), AC(66, 1), RK('ct:K3|rev', 100, -1)], ['AAR_3', 'AAR', 2, 0, 1, 25, AC(30, -1), AC(60, -1), RK('tab:rows_full', 400, 1)], ['AAR_4', 'AAR', 3, 1, 0, 13, AC(1, 1), AC(67, 1), RK('morse:E_0123456', 4, -1)],
  ['ARR_1', 'ARR', 0, 0, 0, 8, AC(3, 1), RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1)], ['ARR_2', 'ARR', 1, 1, 1, 0, AC(66, -1), RK('tab:rows_full', 400, -1), RK('pt:K123eng', 50, 1)], ['ARR_3', 'ARR', 2, 0, 1, 24, AC(21, 1), RK('ct:K123', 20, -1), RK('pt:K2cor', 120, -1)], ['ARR_4', 'ARR', 3, 1, 0, 3, AC(40, -1), RK('pt:K123eng', 333, 1), RK('ct:K2', 250, 1)],
  ['RRR_1', 'RRR', 0, 0, 0, 10, RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1), RK('tab:rows_full', 400, 1)], ['RRR_2', 'RRR', 1, 1, 1, 0, RK('pt:K123eng', 50, -1), RK('ct:K123', 20, -1), RK('pt:K2cor', 120, -1)], ['RRR_3', 'RRR', 2, 0, 1, 25, RK('ct:K2', 250, 1), RK('pt:K123eng', 333, 1), RK('morse:E_0123456', 4, -1)],
  ['AAG_1', 'AAG', 0, 0, 0, 6, AC(5, 1), AC(11, -1), GR(1, '4107', 1)], ['AAG_2', 'AAG', 1, 1, 1, 0, AC(2, -1), AC(66, 1), GR(2, '73', -1)], ['AAG_3', 'AAG', 2, 0, 1, 25, AC(30, -1), AC(67, -1), GR(1, '90851', 1)], ['AAG_4', 'AAG', 3, 1, 0, 16, AC(20, 1), AC(21, 1), GR(2, '5555', -1)],
  ['ARG_1', 'ARG', 0, 0, 0, 9, AC(3, 1), RK('pt:K2eng', 10, 1), GR(1, '4107', -1)], ['ARG_2', 'ARG', 1, 1, 1, 0, AC(66, -1), RK('tab:rows_full', 400, -1), GR(2, '73', 1)], ['ARG_3', 'ARG', 2, 0, 1, 25, AC(21, 1), RK('ct:K123', 20, -1), GR(1, '90851', -1)], ['ARG_4', 'ARG', 3, 1, 0, 2, AC(67, -1), RK('ct:K2', 250, 1), GR(2, '260', 1)],
  ['RRG_1', 'RRG', 0, 0, 0, 15, RK('pt:K2eng', 10, 1), RK('ct:K3|rev', 100, -1), GR(1, '4107', 1)], ['RRG_2', 'RRG', 1, 1, 1, 0, RK('pt:K123eng', 50, -1), RK('ct:K123', 20, -1), GR(2, '73', -1)], ['RRG_3', 'RRG', 2, 0, 1, 25, RK('ct:K2', 250, 1), RK('pt:K123eng', 333, 1), GR(1, '90851', 1)],
  ['RGG_1', 'RGG', 0, 0, 0, 5, RK('pt:K2eng', 10, 1), GR(1, '4107', 1), GR(2, '260', -1)], ['RGG_2', 'RGG', 1, 1, 1, 0, RK('tab:rows_full', 400, -1), GR(2, '73', -1), GR(1, '90851', -1)], ['RGG_3', 'RGG', 2, 0, 1, 25, RK('ct:K2', 250, 1), GR(1, '4107', -1), GR(2, '5555', 1)],
  ['AGG_1', 'AGG', 0, 0, 0, 12, AC(3, 1), GR(1, '4107', 1), GR(2, '260', -1)], ['AGG_2', 'AGG', 1, 1, 1, 0, AC(66, -1), GR(2, '73', -1), GR(1, '90851', -1)], ['AGG_3', 'AGG', 2, 0, 1, 25, AC(21, 1), GR(1, '4107', -1), GR(2, '5555', 1)], ['AGG_4', 'AGG', 3, 1, 0, 1, AC(40, -1), GR(2, '73', 1), GR(1, '12345', 1)]
];
function gen2(spec) {
  const [id, lot, ic, a, f, c, ...fl] = spec; const A = ALPH[a], P = clairs[ic]; const Pa = [...P].map(ch => A.indexOf(ch));
  const streams = fl.map(s => {
    if (s.type === 'RK') { const t = textes[s.nom]; const R = t.substr(s.off, 97); if (R.length !== 97) throw new Error('fenetre ' + s.nom); return Object.assign({}, s, { win: R }); }
    if (s.type === 'GR') return Object.assign({}, s, { digits: gromark(s.rule, s.primer).join('') });
    return s;
  });
  const Ca = new Array(97).fill(-1);
  for (let i = 0; i < 97; i++) {
    let d = c;
    for (const s of streams) { let t; if (s.type === 'AC') t = i >= s.L ? Ca[i - s.L] : 0; else if (s.type === 'RK') t = A.indexOf(s.win[i]); else t = +s.digits[i]; d += s.sg * t; }
    d = mod(d); Ca[i] = f === 0 ? mod(d + Pa[i]) : mod(d - Pa[i]);
  }
  return { id, partie: 2, lot, clair: ic, a, f, c, streams, chiffre: Ca.map(r => A[r]).join('') };
}
const out2 = S2.map(gen2);
fs.writeFileSync(path.join(D, 'temoins_p2.json'), JSON.stringify(out2, null, 1));
fs.writeFileSync(path.join(D, 'temoins_p2.txt'), out2.map(o => o.id + '\t' + o.chiffre).join('\n') + '\n');
console.log('temoins partie 1 : ' + out1.length + ' ; partie 2 : ' + out2.length);

// ---------- temoins pour le controle naif (portee reduite : fenetres d'indice < 60 = decalages 0..59 de pt:K2eng ; Gromark d'amorce a 2 chiffres)
const S3 = [
  ['N_AA', 'AA', 1, 1, 0, 4, AC(7, 1), AC(66, -1)], ['N_AAA', 'AAA', 2, 0, 1, 20, AC(3, 1), AC(12, -1), AC(65, 1)],
  ['N_AR', 'AR', 0, 0, 0, 7, AC(4, 1), RK('pt:K2eng', 12, -1)], ['N_RR', 'RR', 1, 1, 1, 3, RK('pt:K2eng', 5, 1), RK('pt:K2eng', 40, -1)], ['N_AG', 'AG', 2, 0, 1, 9, AC(66, -1), GR(1, '73', 1)],
  ['N_AAR', 'AAR', 3, 1, 0, 11, AC(3, 1), AC(67, -1), RK('pt:K2eng', 30, 1)], ['N_ARR', 'ARR', 4, 0, 0, 0, AC(8, -1), RK('pt:K2eng', 20, 1), RK('pt:K2eng', 50, 1)], ['N_RRR', 'RRR', 0, 1, 1, 25, RK('pt:K2eng', 1, 1), RK('pt:K2eng', 17, -1), RK('pt:K2eng', 55, -1)],
  ['N_AAG', 'AAG', 1, 0, 1, 6, AC(2, 1), AC(60, 1), GR(2, '41', -1)], ['N_ARG', 'ARG', 2, 1, 0, 19, AC(65, 1), RK('pt:K2eng', 33, -1), GR(1, '05', 1)], ['N_RRG', 'RRG', 3, 0, 0, 14, RK('pt:K2eng', 9, -1), RK('pt:K2eng', 25, 1), GR(2, '99', 1)], ['N_AGG', 'AGG', 4, 1, 1, 2, AC(10, -1), GR(1, '73', 1), GR(2, '41', 1)]
];
const out3 = S3.map(gen2);
fs.writeFileSync(path.join(D, 'temoins_naif.json'), JSON.stringify(out3, null, 1));
fs.writeFileSync(path.join(D, 'temoins_naif.txt'), out3.map(o => o.id + '\t' + o.chiffre).join('\n') + '\n');
