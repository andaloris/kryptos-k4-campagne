// temoin_E15_E18.js -- fabrique les 6 chiffres-temoins E15 (colonnes w12-16 x cle periodique) et E18 (w17).
// Lit : lib.js. Ecrit : temoins_E15.json, temoins_E18.json, temoins_E15_E18.txt (parametrage lisible).
// Lancer : node temoin_E15_E18.js
'use strict';
const L = require('./lib.js'), fs = require('fs');
function mkKey(seed, p, alpha) { let s = seed; let k = ''; for (let i = 0; i < p; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; k += L.ALPHA[alpha][(s >> 8) % 26]; } return k; }
function encrypt(wt) {
  const R = L.colRead(97, wt.w, wt.ord, wt.dir), idx = L.ident(97);
  if (wt.model === 0) { // substitution puis transposition : cle indexee par la position du clair
    const x = L.subLayer(wt.plain, idx, wt.key, wt.alpha, wt.form);
    return L.applyRead(x, R, wt.mode);
  }
  const x = L.applyRead(wt.plain, R, wt.mode); // transposition puis substitution : cle indexee par la position du chiffre
  return L.subLayer(x, idx, wt.key, wt.alpha, wt.form);
}
function decrypt(wt, ct) {
  const R = L.colRead(97, wt.w, wt.ord, wt.dir), idx = L.ident(97);
  if (wt.model === 0) { const y0 = L.unapplyRead(ct, R, wt.mode); return L.subLayerDec(y0, idx, wt.key, wt.alpha, wt.form); }
  const y = L.subLayerDec(ct, idx, wt.key, wt.alpha, wt.form); return L.unapplyRead(y, R, wt.mode);
}
const W = [
  // E15 : coins de w12-16
  { id: 'E15-1', w: 16, dir: 1, mode: 'T', alpha: 'KRYPTOS', form: 'C+P', model: 0, p: 16, ord: L.seqDesc(16), plain: L.PLAIN_A, note: 'largeur max, lecture bas-haut, ordre decroissant (dernier enumere), KRYPTOS C+P, p=16, cle indexee par le clair' },
  { id: 'E15-2', w: 15, dir: 1, mode: 'inv', alpha: 'std', form: 'C+P', model: 1, p: 16, ord: L.nearLast(15, 5), plain: L.PLAIN_B, note: 'mode inverse, lecture bas-haut, ordre = 6e avant la fin, std C+P, p=16, cle indexee par le chiffre' },
  { id: 'E15-3', w: 12, dir: 0, mode: 'T', alpha: 'KRYPTOS', form: 'C-P', model: 1, p: 15, ord: L.seqDesc(12), plain: L.PLAIN_B, note: 'largeur min, ordre decroissant, KRYPTOS C-P, p=15, cle indexee par le chiffre' },
  // E18 : largeur 17
  { id: 'E18-1', w: 17, dir: 1, mode: 'T', alpha: 'KRYPTOS', form: 'C+P', model: 0, p: 16, ord: L.seqDesc(17), plain: L.PLAIN_B, note: 'w=17 ordre decroissant (dernier), bas-haut, KRYPTOS C+P, p=16, cle indexee par le clair' },
  { id: 'E18-2', w: 17, dir: 0, mode: 'inv', alpha: 'KRYPTOS', form: 'C+P', model: 1, p: 14, ord: L.nearLast(17, 3), plain: L.PLAIN_A, note: 'w=17 mode inverse, haut-bas, 4e avant la fin, KRYPTOS C+P, p=14, cle indexee par le chiffre' },
  { id: 'E18-3', w: 17, dir: 0, mode: 'T', alpha: 'std', form: 'C-P', model: 1, p: 16, ord: L.nearLast(17, 2), plain: L.PLAIN_A, note: 'w=17 T, haut-bas, 3e avant la fin, std C-P, p=16, cle indexee par le chiffre' },
];
let seed = 20261214;
const lines = [], out = { E15: [], E18: [] };
for (const wt of W) {
  wt.key = mkKey(seed += 7919, wt.p, wt.alpha);
  wt.ct = encrypt(wt);
  const back = decrypt(wt, wt.ct);
  if (back !== wt.plain) throw new Error('auto-dechiffrement KO ' + wt.id);
  if (new Set(wt.ord).size !== wt.w) throw new Error('ordre');
  out[wt.id.slice(0, 3)].push(wt);
  lines.push(wt.id + ' w=' + wt.w + ' sens=' + wt.dir + ' mode=' + wt.mode + ' alph=' + wt.alpha + ' ' + wt.form + ' modele=' + wt.model + (wt.model === 0 ? '(cle par clair)' : '(cle par chiffre)') + ' p=' + wt.p + ' cle=' + wt.key + ' ord=' + wt.ord.join(',') + ' | ' + wt.note + '\n   ct=' + wt.ct);
}
fs.writeFileSync('temoins_E15.json', JSON.stringify(out.E15, null, 1)); fs.writeFileSync('temoins_E18.json', JSON.stringify(out.E18, null, 1));
fs.writeFileSync('temoins_E15_E18.txt', lines.join('\n') + '\n');
console.log(lines.join('\n'));
