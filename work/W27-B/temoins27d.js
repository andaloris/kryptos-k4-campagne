// W27-B temoins27d.js : fabrique les TEMOINS PLANTES de la partie 2 (un fichier par lot : temoins27d_<lot>.txt = id<TAB>chiffre de 97 lettres) et temoins27d.json (vrai systeme + v attendu), avec chiffreur27d.js.
// Usage : node temoins27d.js   Entrees : ../W4-G/clairs.txt, fenetres.txt (donnees : liste des fenetres), chiffreur27d.js. Sorties : temoins27d_<lot>.txt, temoins27d.json
'use strict';
const fs = require('fs'), path = require('path');
const CH = require('./chiffreur27d.js');
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === 97);
const wins = fs.readFileSync(path.join(__dirname, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === 97);
const GRL = CH.gromarkList();
let seed = 20261221; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const ri = n => Math.floor(rnd() * n);
const lots = {}, secrets = [];
// add(lot, id, tabs, kp, fA, fB, ek, p, A, B) ; A, B : {type, L | w | gi}
function add(lot, id, ci, tabs, kp, fA, fB, ek, p, A, B) {
  seed = 20261221 + 131 * secrets.length;
  const mk = st => { const o = Object.assign({}, st); o.amorce = Array.from({ length: 97 }, () => ri(26)); if (st.type === 'RK') o.win = wins[st.w]; if (st.type === 'GR') o.g = GRL[st.gi].g; return o; };
  const spec = { plain: clairs[ci % clairs.length], tabs, kp, fA, fB, ek, p, key: Array.from({ length: p }, () => ri(26)), A: mk(A), B: mk(B) };
  const ct = CH.encrypt(spec), v = CH.expectedV(spec);
  (lots[lot] = lots[lot] || []).push(id + '\t' + ct);
  secrets.push({ lot, id, tabs, kp, fA, fB, ek, p, A: { type: A.type, L: A.L, w: A.w, gi: A.gi }, B: { type: B.type, L: B.L, w: B.w, gi: B.gi }, v, plain: spec.plain, name: CH.variantName(spec), key: spec.key });
}
// B1 {AC,AC} : bord p = 1, p = 20, lags egaux et petits/grands
add('B1', 'WB101', 0, 'SSK', 0, 'V', 'B', 1, 1, { type: 'AC', L: 1 }, { type: 'AC', L: 2 });
add('B1', 'WB102', 1, 'KKS', 2, 'W', 'W', -1, 20, { type: 'AC', L: 5 }, { type: 'AC', L: 7 });
add('B1', 'WB103', 2, 'SKK', 1, 'B', 'V', -1, 7, { type: 'AC', L: 20 }, { type: 'AC', L: 20 });
add('B1', 'WB104', 3, 'KSK', 1, 'V', 'W', 1, 3, { type: 'AC', L: 30 }, { type: 'AC', L: 4 });
// B3 {AC,AP} : arrangement 0 (A = AC, B = AP) et 1 (A = AP, B = AC)
add('B3', 'WB301', 4, 'SKS', 0, 'V', 'V', 1, 4, { type: 'AC', L: 1 }, { type: 'AP', L: 1 });
add('B3', 'WB302', 5, 'KKS', 1, 'B', 'W', -1, 13, { type: 'AP', L: 2 }, { type: 'AC', L: 30 });
add('B3', 'WB303', 6, 'SSK', 2, 'W', 'B', 1, 2, { type: 'AC', L: 12 }, { type: 'AP', L: 5 });
add('B3', 'WB304', 7, 'KSK', 0, 'B', 'B', -1, 9, { type: 'AP', L: 1 }, { type: 'AC', L: 3 });
// B4 {AP,AP}
add('B4', 'WB401', 8, 'SKS', 1, 'V', 'W', 1, 5, { type: 'AP', L: 1 }, { type: 'AP', L: 2 });
add('B4', 'WB402', 9, 'KKS', 0, 'W', 'B', -1, 11, { type: 'AP', L: 3 }, { type: 'AP', L: 3 });
add('B4', 'WB403', 10, 'SSK', 2, 'B', 'V', 1, 1, { type: 'AP', L: 5 }, { type: 'AP', L: 4 });
add('B4', 'WB404', 11, 'KSS', 1, 'V', 'V', -1, 8, { type: 'AP', L: 2 }, { type: 'AP', L: 1 });
// B5 {AP,RK} : fenetre en B puis en A ; premiere et derniere fenetre
add('B5', 'WB501', 0, 'SKS', 2, 'V', 'W', 1, 6, { type: 'AP', L: 1 }, { type: 'RK', w: 0 });
add('B5', 'WB502', 1, 'KKS', 0, 'W', 'B', -1, 10, { type: 'RK', w: 17429 }, { type: 'AP', L: 2 });
add('B5', 'WB503', 2, 'SSK', 1, 'B', 'V', 1, 20, { type: 'AP', L: 4 }, { type: 'RK', w: 8765 });
add('B5', 'WB504', 3, 'KSK', 1, 'V', 'W', -1, 1, { type: 'RK', w: 1234 }, { type: 'AP', L: 3 });
// G1 {AC,GR} : amorces de 2 a 5 chiffres (indices de la liste de flux)
const gi = (rule, primer) => { const g = CH.gromark(rule, primer, 97).join(''); return GRL.findIndex(r => r.g.join('') === g); };
add('G1', 'WG101', 4, 'SKS', 0, 'V', 'W', 1, 5, { type: 'AC', L: 1 }, { type: 'GR', gi: gi(1, [3, 1, 4, 1, 5]) });
add('G1', 'WG102', 5, 'KKS', 2, 'B', 'V', -1, 12, { type: 'GR', gi: gi(2, [9, 9]) }, { type: 'AC', L: 6 });
add('G1', 'WG103', 6, 'SSK', 1, 'W', 'B', 1, 3, { type: 'AC', L: 17 }, { type: 'GR', gi: gi(1, [0, 7]) });
add('G1', 'WG104', 7, 'KSK', 1, 'V', 'V', -1, 20, { type: 'GR', gi: GRL.length - 1 }, { type: 'AC', L: 2 });
// G2 {AP,GR}
add('G2', 'WG201', 8, 'SKS', 2, 'V', 'V', 1, 7, { type: 'AP', L: 1 }, { type: 'GR', gi: gi(2, [4, 2, 1]) });
add('G2', 'WG202', 9, 'KKS', 0, 'B', 'W', -1, 4, { type: 'GR', gi: gi(1, [2, 7, 1, 8]) }, { type: 'AP', L: 3 });
add('G2', 'WG203', 10, 'SSK', 1, 'W', 'V', 1, 16, { type: 'AP', L: 2 }, { type: 'GR', gi: 0 });
add('G2', 'WG204', 11, 'KSK', 2, 'V', 'B', -1, 1, { type: 'GR', gi: gi(2, [1, 2, 3, 4, 5]) }, { type: 'AP', L: 5 });
// G3 {GR,RK} (si le lot est fait) : un flux GR et une fenetre
add('G3', 'WG301', 0, 'SKS', 1, 'V', 'W', 1, 9, { type: 'GR', gi: gi(1, [3, 1, 4, 1, 5]) }, { type: 'RK', w: 4321 });
add('G3', 'WG302', 1, 'KKS', 0, 'B', 'V', -1, 2, { type: 'RK', w: 9999 }, { type: 'GR', gi: gi(2, [9, 9]) });
add('G3', 'WG303', 2, 'SSK', 2, 'W', 'B', 1, 14, { type: 'GR', gi: gi(1, [0, 7]) }, { type: 'RK', w: 17429 });
for (const l of Object.keys(lots)) fs.writeFileSync(path.join(__dirname, 'temoins27d_' + l + '.txt'), lots[l].join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins27d.json'), JSON.stringify(secrets, null, 1));
console.log(Object.keys(lots).map(l => l + ':' + lots[l].length).join(' ') + ' ; v attendus : ' + secrets.map(s => s.id + '=' + s.v).join(' '));
