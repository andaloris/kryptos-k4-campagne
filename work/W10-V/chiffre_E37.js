// W10-V chiffre_E37.js -- chiffreur « deux étages alignés à flux additifs sans source externe » (lot A1, E37), d'après le
// TEXTE du brief (E37), de results/W9-A.md et de la légende des étages de work/W7-C/carte.md seulement.
// Modèle : flux K_i = k1_i + k2_i (deux étages sur le même tableau commutent et s'additionnent, règle R2 de la carte) ;
//   tableau = (alphabet du clair s1, alphabet du chiffre s2) dans {std, KRYPTOS}^2 ; forme Vig c = p + K, Beau c = K - p,
//   Var c = p - K (indices dans s1 et s2).
// Étages : V périodique (p, mot-clé) ; G progressive (base[i mod p] + d * floor(i/p)) ; N chiffres 0-9 non périodiques ;
//   W clé qui repart à chaque mot du clair (mot-clé de longueur L).
// Lancer : node chiffre_E37.js -> temoins_E37.txt, secrets_E37.txt.  Lit : ../W4-G/clairs.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
function enc(pt, s1, s2, form, K) {
  let o = '';
  for (let i = 0; i < pt.length; i++) {
    const x = s1.indexOf(pt[i]);
    const y = form === 'Vig' ? x + K[i] : form === 'Beau' ? K[i] - x : x - K[i];
    o += s2[L.mod(y, 26)];
  }
  return o;
}
module.exports = { enc };
if (require.main === module) {
  const r = L.rng(3701);
  const rk = (n, m) => { const k = []; for (let j = 0; j < n; j++) k.push(Math.floor(r() * (m || 26))); return k; };
  const cl = L.clairs(); const out = [], sec = [];
  // T1 {G,N} : progressive p = 8, d = 3 + chiffres 0-9 aléatoires ; clair std, chiffre KRYPTOS ; Variante
  { const p = 8, d = 3, base = rk(8), dig = rk(97, 10);
    const K = []; for (let i = 0; i < 97; i++) K.push(base[i % p] + d * Math.floor(i / p) + dig[i]);
    out.push(enc(cl[0], L.STD, L.KRY, 'Var', K));
    sec.push(`T1 {G,N} G: p=${p} d=${d} base=${base.join(',')} ; N: chiffres=${dig.join('')} ; s1=STD s2=KRY forme=Var (c=p-K) clair#1`); }
  // T2 {V,W} : périodique p = 6 + clé par mot L = 12 (bord) ; KRYPTOS/KRYPTOS ; Beaufort
  { const words = 'THE MESSAGE WAS HIDDEN IN EAST NORTHEAST OF THE OLD STONE WALL WHERE WE MET IN BERLIN CLOCK AND THE WIND CARRIED IT AWAY'.split(' ');
    if (words.join('') !== cl[1]) throw 'mots';
    const p = 6, kv = rk(6), Lw = 12, kw = rk(12);
    const K = []; let i = 0; for (const w of words) for (let j = 0; j < w.length; j++, i++) K.push(kv[i % p] + kw[j % Lw]);
    out.push(enc(cl[1], L.KRY, L.KRY, 'Beau', K));
    sec.push(`T2 {V,W} V: p=${p} cle=${kv.join(',')} ; W: L=${Lw} cle=${kw.join(',')} mots=${words.join('|')} ; s1=KRY s2=KRY forme=Beau (c=K-p) clair#2`); }
  fs.writeFileSync(__dirname + '/temoins_E37.txt', out.join('\n') + '\n');
  fs.writeFileSync(__dirname + '/secrets_E37.txt', `ecrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
  console.log(sec.join('\n'));
}
