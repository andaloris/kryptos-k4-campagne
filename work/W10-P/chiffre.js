// W10-P chiffre.js : CHIFFREMENT des temoins plantes (code separe du solveur lecture.cs ; ecrit independamment, par indexOf sur des chaines).
// Lancer : node chiffre.js            Lit : work/W4-G/clairs.txt, work/W9-Q/alph_grand.txt, temoins_liste.js (liste des temoins)
// Ecrit : temoins.txt  (id TAB chiffre TAB verite_sur_axe_idx(98) TAB description)
// Conventions : clair en position pos (0-indexee) ; indice de cle idx = pos pour pos <= 33, pos + delta pour pos >= 63 (delta 0, -1, +1) ;
//   periodique : cle k[idx mod p], lettres de cle tirees au hasard (pas un mot) ; autocle par le clair : K_idx = P'[idx - L] (L premieres cles au hasard).
//   Tableaux : std = std/std ; QI = clair dans A, chiffre std ; QII = clair std, chiffre dans A ; QIII = A des deux cotes.
//   Formes : V (c = p + k), B (c = k - p), W variant (c = p - k), sur les rangs.  kconv : P (rang de la lettre-cle cote clair) ou C (cote chiffre).
'use strict';
const fs = require('fs'), path = require('path');
const B = path.join(__dirname, '..', '..');
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const clairs = fs.readFileSync(path.join(B, 'work/W4-G/clairs.txt'), 'utf8').trim().split(/\r?\n/);
const alphs = fs.readFileSync(path.join(B, 'work/W9-Q/alph_grand.txt'), 'utf8').split(/\r?\n/).filter(x => x.length > 0).map(l => l.split('\t')[2]);
let seed = 8675309;
function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
function ri(n) { return Math.floor(rnd() * n); }
const mod = x => ((x % 26) + 26) % 26;
const T = require('./temoins_liste.js');
const out = [];
T.forEach((s, n) => {
  const clair = clairs[n % clairs.length]; const delta = s.delta || 0;
  let A = s.group === 'std' ? AZ : s.group === 'KRY' ? KRY : alphs[ri(alphs.length)];
  const plainAl = (s.constr === 'QI' || s.constr === 'QIII') ? A : AZ;     // alphabet cote clair
  const cipAl = (s.constr === 'QII' || s.constr === 'QIII') ? A : AZ;       // alphabet cote chiffre
  if (s.group === 'std') { /* std/std */ }
  // verite sur l axe idx : P'[idx]
  const Pp = new Array(98).fill('.');
  for (let idx = 0; idx < 97; idx++) Pp[idx] = String.fromCharCode(65 + ri(26));
  for (let pos = 0; pos < 97; pos++) { if (delta === 0 || pos <= 33) Pp[pos] = clair[pos]; else if (pos >= 63) Pp[pos + delta] = clair[pos]; }
  const enc = (pl, k) => { // rangs ; k = valeur de cle
    const rp = plainAl.indexOf(pl); let rc;
    if (s.form === 'V') rc = mod(rp + k); else if (s.form === 'B') rc = mod(k - rp); else rc = mod(rp - k);
    return cipAl[rc];
  };
  let ct = new Array(97).fill('?'); let key = '';
  if (s.fam === 'A') {
    const p = s.p; const k = []; for (let r = 0; r < p; r++) k.push(ri(26)); key = k.map(x => AZ[x]).join('');
    for (let pos = 0; pos < 97; pos++) { const idx = (delta !== 0 && pos >= 63) ? pos + delta : pos; ct[pos] = enc(clair[pos], k[idx % p]); }
    if (s.err !== undefined) { // une lettre connue FAUSSE : la gravure dit clair[pos], le vrai clair etait autre chose
      const pos = s.err; let other = clair[pos]; while (other === clair[pos]) other = String.fromCharCode(65 + ri(26));
      const idx = (delta !== 0 && pos >= 63) ? pos + delta : pos; ct[pos] = enc(other, k[idx % p]);
    }
  } else {
    const L = s.L; const kal = s.kconv === 'C' ? cipAl : plainAl; const primer = []; for (let r = 0; r < L; r++) primer.push(ri(26));
    for (let pos = 0; pos < 97; pos++) {
      let idx; if (delta === 0 || pos <= 33) idx = pos; else if (pos >= 63) idx = pos + delta; else { ct[pos] = String.fromCharCode(65 + ri(26)); continue; }
      const kval = idx < L ? primer[idx] : kal.indexOf(Pp[idx - L]);
      ct[pos] = enc(Pp[idx], kval);
    }
    key = 'primer ' + primer.map(x => AZ[x]).join('');
  }
  out.push([s.id, ct.join(''), Pp.join(''), JSON.stringify(s) + ' alph=' + (s.group === 'BIG' ? A : s.group) + ' cle=' + key].join('\t'));
});
fs.writeFileSync(path.join(__dirname, 'temoins.txt'), out.join('\n') + '\n');
console.log(out.length + ' temoins -> temoins.txt');
