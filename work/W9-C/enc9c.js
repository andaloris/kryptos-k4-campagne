// W9-C (copie de W9-A/enc9.js + etages GR et RK) : chiffreur de reference (sens CHIFFREMENT, ecrit a part du solveur symbolique qui dechiffre) pour fabriquer les temoins.
// Ce que fait ce module : chiffre un clair de 97 lettres par deux etages (V, G, W, GRID, N, AP, AC) sur des alphabets std/KRYPTOS
//   (clair indexe dans aP, chiffre dans aC) ; formes Vig y=x+k, Beau y=k-x, Var y=x-k ; indice de cle t(j) = j (j<63) ou j+delta.
// Usage : module (utilise par mk_temoins9.js).  Date : 16/12/2026.
'use strict';
const ALPH = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const m26 = (v) => ((v % 26) + 26) % 26;
const FORM = { Vig: (x, k) => x + k, Beau: (x, k) => k - x, Var: (x, k) => x - k };
// plein texte de controle : 97 lettres, lettres connues a leur place (positions 21-33 et 63-73, 0-indexees)
const CTRL = 'THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL';
if (CTRL.length !== 97) throw new Error('CTRL');
function encrypt(P, aP, aC, stages, delta) {
  const n = P.length, lvl = [new Array(n)];
  for (let k = 0; k < stages.length; k++) lvl.push(new Array(n));
  for (let j = 0; j < n; j++) lvl[0][j] = ALPH[aP].indexOf(P[j]);
  for (let j = 0; j < n; j++) {
    const t = j >= 63 ? j + delta : j;
    for (let k = 0; k < stages.length; k++) {
      const s = stages[k]; let key;
      switch (s.type) {
        case 'V': key = s.key[t % s.key.length]; break;
        case 'G': { const p = s.key.length; key = s.key[t % p] + s.d * Math.floor(t / p); break; }
        case 'W': key = s.key[s.idx[j] % s.key.length]; break;
        case 'GRID': key = s.a[(t + s.o) % s.w] + s.b[Math.floor((t + s.o) / s.w)]; break;
        case 'N': key = s.dig[j]; break;
        case 'GR': key = s.g[t]; break;                                   // flux Gromark (chiffres), indice de cle t
        case 'RK': key = ALPH[s.aK].indexOf(s.text[s.off + t]); break;    // cle courante : lettre du texte a l'indice t, rang dans l'alphabet aK
        case 'AP': key = j >= s.L ? lvl[k][j - s.L] : s.primer[j]; break;
        case 'AC': key = j >= s.L ? lvl[k + 1][j - s.L] : s.primer[j]; break;
        default: throw new Error('type ' + s.type);
      }
      lvl[k + 1][j] = m26(FORM[s.form](lvl[k][j], key));
    }
  }
  return lvl[stages.length].map(v => ALPH[aC][v]).join('');
}
module.exports = { encrypt, CTRL, ALPH, m26 };
