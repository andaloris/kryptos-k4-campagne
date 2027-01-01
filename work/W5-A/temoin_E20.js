// temoin_E20.js -- 3 temoins E20 (masque monoalphabetique arbitraire + tableau), chiffreur ecrit a part (formulation par LETTRES, pas par valeurs).
// Lit lib.js. Ecrit temoins_E20.json, temoins_E20.txt. Ensuite : wsl python3 -B driver_E20.py wit  (voir en-tete de driver_E20.py)
// Chiffrement : lettre masquee = masque[clair] (alphabet melange de 26 lettres) ; puis tableau sur l'alphabet choisi (indices dans cet alphabet).
'use strict';
const L = require('./lib.js'), fs = require('fs');
let seed = 424242; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed >> 8; };
function randMask() { const a = L.STD.split(''); for (let i = 25; i > 0; i--) { const j = rnd() % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.join(''); }
function mq(wt, i) { return L.ALPHA[wt.alpha].indexOf(wt.mask[L.STD.indexOf(wt.plain[i])]); } // indice de la lettre masquee
const W = [
  { id: 'E20-1', model: 'M1', alpha: 'KRYPTOS', alpha_tag: 'KRY', p: 45, form: 'Beaufort', plain: L.PLAIN_A, note: 'masque + cle periodique p=45 (periode "morte" la plus haute), alphabet KRYPTOS, forme Beaufort (C = K - masque), masque aleatoire' },
  { id: 'E20-2', model: 'M4', alpha: 'std', alpha_tag: 'STD', p: 9, d: 7, plain: L.PLAIN_B, note: 'masque + cle progressive p=9 (plus grande periode testable), pas d=7 par tour de cle, alphabet std, forme Variante (C = masque - cle)' },
  { id: 'E20-3', model: 'M5', alpha: 'KRYPTOS', alpha_tag: 'KRY', L: 66, s: -1, plain: L.PLAIN_A, note: 'masque + autoclef sur le CHIFFRE, decalage L=66 (plus grand testable), signe -1 (C_i = masque_i - C_{i-L}), amorce aleatoire, KRYPTOS' },
];
const lines = [];
for (const wt of W) {
  wt.mask = randMask(); const A = L.ALPHA[wt.alpha]; const c = [];
  if (wt.model === 'M1') { wt.key = Array.from({ length: wt.p }, () => rnd() % 26); for (let i = 0; i < 97; i++) c.push(L.mod(wt.key[i % wt.p] - mq(wt, i), 26)); }
  if (wt.model === 'M4') { wt.key = Array.from({ length: wt.p }, () => rnd() % 26); for (let i = 0; i < 97; i++) c.push(L.mod(mq(wt, i) - (wt.key[i % wt.p] + wt.d * Math.floor(i / wt.p)), 26)); }
  if (wt.model === 'M5') { wt.primer = Array.from({ length: wt.L }, () => rnd() % 26); for (let i = 0; i < 97; i++) c.push(L.mod(mq(wt, i) + (i < wt.L ? wt.primer[i] : wt.s * c[i - wt.L]), 26)); }
  wt.ct = c.map(v => A[v]).join('');
  // dechiffreur a part : on retrouve le clair masque puis on defait le masque
  const inv = []; for (let i = 0; i < 26; i++) inv[wt.mask.charCodeAt(i) - 65] = L.STD[i];
  let back = '';
  for (let i = 0; i < 97; i++) {
    const ci = A.indexOf(wt.ct[i]); let q;
    if (wt.model === 'M1') q = L.mod(wt.key[i % wt.p] - ci, 26);
    if (wt.model === 'M4') q = L.mod(ci + wt.key[i % wt.p] + wt.d * Math.floor(i / wt.p), 26);
    if (wt.model === 'M5') q = L.mod(ci - (i < wt.L ? wt.primer[i] : wt.s * A.indexOf(wt.ct[i - wt.L])), 26);
    back += inv[A[q].charCodeAt(0) - 65];
  }
  if (back !== wt.plain) throw new Error('auto-dechiffrement KO ' + wt.id);
  lines.push(wt.id + ' ' + wt.model + ' ' + wt.alpha + ' | ' + wt.note + ' | masque=' + wt.mask + '\n   ct=' + wt.ct);
}
fs.writeFileSync('temoins_E20.json', JSON.stringify(W)); fs.writeFileSync('temoins_E20.txt', lines.join('\n') + '\n'); console.log(lines.join('\n'));
