// enc22.js -- W22-A : chiffreur de temoins plantes, ECRIT A PART (n'importe aucun code du solveur w22 / w18 / lib14).
// Role   : fabrique des chiffres plantes pour les modeles X1, X2, X3, X4 et PK (cle periodique libre), clair = work/W4-G/clairs.txt (cribs aux bonnes positions).
// Usage  : node enc22.js [graine] > temoins22.tsv      (ecrit aussi temoins22_cles.json : masques et parametres)
// Sortie : TSV  id, modele, tab(0 std,1 KRYPTOS), L1, sA, yfam, ydesc, sB, p, chiffre, clair, mu(lettre->valeur, 26 entiers)
// Modeles (i = 0..96 ; A = rang dans le tableau ; x_i = A(P_(i-L1)) si i >= L1, sinon amorce libre au hasard) :
//   X2 : A(C_i) = mu[P_i] + sA x_i + sB y_i              (masque cote clair, autocle sur le clair brut, y dernier etage)
//   X3 : C_i = T[mu[ A(P_i) + sA x_i + sB y_i ]]          (masque cote chiffre)
//   X4 : A(C_i) = mu[ A(P_i) + sA x_i ] + sB y_i          (masque au milieu)
//   X1 : v_i = mu[P_i] ; A(C_i) = v_i + sA v_(i-L1) + sB z_i   (autocle sur le texte MASQUE ; amorce libre)
//   PK : A(C_i) = mu[P_i] + sA x_i + k[i mod p]           (cle periodique libre)
//   y/z : none ; AC = A(C_(i-L2)) ; AP = A(P_(i-L2)) ; PG = d*floor(i/q) ; RK = A(fenetre[i]) ; GR = chiffre Gromark
// (les signes sA, sB sont ceux du chiffreur ; la table de correspondance avec les signes du solveur est dans plan.md)
'use strict';
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '22', 10);
const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(R0, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.trim());
for (const c of clairs) { if (c.length !== 97 || c.substr(21, 13) !== 'EASTNORTHEAST' || c.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair'); }
const wins = []; { const seen = new Set();
  for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
function gromark(nd) { const L = nd, rule = 1 + rnd(2); const k = []; for (let j = 0; j < L; j++) k.push(rnd(10));
  for (let n = L; n < 97; n++) k.push(((rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L])) % 10); return k; }
function mkY(fam, tab, o) { // renvoie {v: tableau de 97 valeurs, desc}
  if (fam === 'PG') { const q = o.q || 2 + rnd(25), d = o.d || 1 + rnd(25); return { v: Array.from({ length: 97 }, (_, i) => (d * Math.floor(i / q)) % 26), desc: q + ',' + d }; }
  if (fam === 'RK') { const w = o.last ? wins[wins.length - 1] : wins[rnd(wins.length)]; return { v: [...w].map(c => TAB[tab].indexOf(c)), desc: w }; }
  if (fam === 'GR') { const k = gromark(o.nd || 2 + rnd(4)); return { v: k, desc: k.join('') }; }
  return { v: new Array(97).fill(0), desc: '-' }; }
function enc(model, tab, L1, sA, yfam, L2, sB, p, mu, P, Y, kper) {
  const T = TAB[tab], A = c => T.indexOf(c); const C = []; const rk = []; // rk[i] = A(C_i)
  const prx = Array.from({ length: 97 }, () => rnd(26)), pry = Array.from({ length: 97 }, () => rnd(26)); const v = []; // v : texte masque pour X1
  const pa = i => A(P[i]);
  for (let i = 0; i < 97; i++) {
    const x = i >= L1 ? pa(i - L1) : prx[i];
    let y = 0; if (yfam === 'AC') y = i >= L2 ? rk[i - L2] : pry[i]; else if (yfam === 'AP') y = i >= L2 ? pa(i - L2) : pry[i]; else if (yfam !== 'none') y = Y.v[i];
    let c;
    if (model === 'X2') c = m26(mu[P.charCodeAt(i) - 65] + sA * x + sB * y);
    else if (model === 'X3') { c = mu[m26(pa(i) + sA * x + sB * y)]; }
    else if (model === 'X4') c = m26(mu[m26(pa(i) + sA * x)] + sB * y);
    else if (model === 'PK') c = m26(mu[P.charCodeAt(i) - 65] + sA * x + kper[i % p]);
    else if (model === 'X1') { v.push(mu[P.charCodeAt(i) - 65]); const vx = i >= L1 ? v[i - L1] : prx[i]; c = m26(v[i] + sA * vx + sB * y); }
    else throw new Error(model);
    rk.push(c); C.push(T[c]); }
  return C.join(''); }
// specification : [modele, yfam, L1, L2, options]
const SPEC = [];
const S = (m, yf, L1, L2, o) => SPEC.push([m, yf, L1, L2, o || {}]);
// X2
S('X2','none',1,0); S('X2','none',12,0); S('X2','none',52,0); S('X2','none',43,0);
S('X2','AC',3,17); S('X2','AC',12,96); S('X2','AC',31,2);
S('X2','AP',3,7); S('X2','AP',12,52); S('X2','AP',30,45); S('X2','AP',52,30);
S('X2','PG',4,0,{q:26,d:7}); S('X2','PG',2,0); S('X2','RK',2,0); S('X2','RK',10,0,{last:1});
S('X2','GR',9,0,{nd:5}); S('X2','GR',52,0,{nd:3}); S('X2','GR',1,0,{nd:2});
// PK
S('PK','none',2,0,{p:7}); S('PK','none',1,0,{p:1}); S('PK','none',40,0,{p:5}); S('PK','none',3,0,{p:6});
// X3
S('X3','none',6,0); S('X3','none',12,0); S('X3','AP',1,2); S('X3','AP',52,12); S('X3','PG',5,0); S('X3','RK',3,0); S('X3','GR',7,0,{nd:5}); S('X3','GR',52,0);
// X4
S('X4','none',8,0); S('X4','none',52,0); S('X4','AC',4,33); S('X4','AC',12,96); S('X4','AP',5,5); S('X4','AP',30,3); S('X4','PG',1,0); S('X4','RK',11,0); S('X4','GR',2,0); S('X4','GR',30,0,{nd:5}); S('X4','RK',45,0,{last:1});
// X1
S('X1','none',1,0,{sA:1}); S('X1','none',1,0,{sA:-1}); S('X1','none',12,0); S('X1','none',52,0); S('X1','AC',2,40); S('X1','AC',12,96); S('X1','PG',3,0); S('X1','RK',6,0); S('X1','GR',1,0); S('X1','GR',45,0,{nd:5});
const rows = [], keys = []; let n = 0;
function row(id, model, tab, L1, sA, yfam, yd, sB, p, ct, pt, mu) { rows.push([id, model, tab, L1, sA, yfam, yd, sB, p, ct, pt, mu.join(',')].join('\t')); }
for (const [model, yfam, L1, L2, o] of SPEC) {
  n++; const tab = rnd(2), sA = o.sA || (rnd(2) ? 1 : -1), sB = yfam === 'none' ? 0 : (rnd(2) ? 1 : -1); const mu = [...Array(26).keys()];
  for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [mu[x], mu[y]] = [mu[y], mu[x]]; }
  const P = clairs[rnd(clairs.length)]; const p = o.p || 0; const kper = Array.from({ length: 7 }, () => rnd(26));
  const Y = (yfam === 'PG' || yfam === 'RK' || yfam === 'GR') ? mkY(yfam, tab, o) : { v: null, desc: yfam === 'AC' || yfam === 'AP' ? String(L2) : '-' };
  const ct = enc(model, tab, L1, sA, yfam, L2, sB, p, mu, P, Y, kper);
  const id = 'W_' + model + '_' + yfam + '_L' + L1 + (yfam === 'AC' || yfam === 'AP' ? '_' + L2 : '') + (p ? '_p' + p : '') + '_' + n;
  row(id, model, tab, L1, sA, yfam, Y.desc, sB, p, ct, P, mu); keys.push({ id, mu: mu.join(','), kper: model === 'PK' ? kper.slice(0, p).join(',') : '' });
  // controle negatif : lettre chiffree changee a la position 22 (connue), pour L1 = 1 et 2 seulement
  if (L1 <= 2 && yfam === 'none' && model !== 'X2') { const c2 = ct.substr(0, 22) + String.fromCharCode(65 + (ct.charCodeAt(22) - 65 + 1 + rnd(24)) % 26) + ct.substr(23); row('NEG_' + id, model, tab, L1, sA, yfam, Y.desc, sB, p, c2, P, mu); }
}
{ // controle negatif X2 aussi
  const model = 'X2', tab = 0, mu = [...Array(26).keys()]; const P = clairs[0]; const ct = enc(model, tab, 1, 1, 'none', 0, 0, 0, mu, P, { v: null }, []);
  const c2 = ct.substr(0, 22) + String.fromCharCode(65 + (ct.charCodeAt(22) - 65 + 3) % 26) + ct.substr(23); row('NEG_X2_none_L1', model, tab, 1, 1, 'none', '-', 0, 0, c2, P, mu); }
console.log(rows.join('\n')); fs.writeFileSync(path.join(__dirname, 'temoins22_cles.json'), JSON.stringify(keys, null, 1));
