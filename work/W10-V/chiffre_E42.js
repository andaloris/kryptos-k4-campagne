// W10-V chiffre_E42.js -- chiffreur « cryptographe de Wheatstone », d'après le TEXTE de E42 (brief) et results/W9-W.md seuls.
// Définition retenue (sans blanc entre les mots) :
//   anneau extérieur (clair) de 27 cases : case 0 = blanc, cases 1..26 = alphabet extérieur O ;
//   anneau intérieur (chiffre) de 26 cases : alphabet I. Les deux aiguilles partent de la case 0.
//   Pour chaque lettre claire : la grande aiguille avance dans le sens horaire de d = (pos(P) - S) mod 27 cases
//   (d = 27, tour complet, si la lettre est répétée) ; S += d ; lettre chiffrée = I[S mod 26] (la petite aiguille
//   avance du même nombre de crans sur 26 cases).
// Lancer : node chiffre_E42.js -> temoins_E42.txt, secrets_E42.txt.  Lit : ../W4-G/clairs.txt, ../W9-L/alphabets.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
function enc(pt, O, I) {
  let S = 0, ct = '';
  for (const ch of pt) {
    const pos = O.indexOf(ch) + 1;
    let d = L.mod(pos - S, 27); if (d === 0) d = 27;
    S += d; ct += I[S % 26];
  }
  return ct;
}
function dec(ct, O, I) {
  let S = 0, pt = '';
  for (const ch of ct) {
    const target = I.indexOf(ch); // S' = S + d, d in 1..27, S' mod 26 = target
    let d = L.mod(target - S, 26); if (d === 0) d = 26; // d in 1..26 ; d = 27 donne aussi S+1 mod 26 : ambigu
    // le déchiffrement exact demande de savoir si d = 1 ou 27 ; on choisit d tel que la case extérieure soit une lettre
    let S2 = S + d; let pos = S2 % 27;
    if (pos === 0 || (d === 1 && false)) { /* blanc : impossible sans blanc */ }
    pt += O[pos - 1] || '?'; S = S2;
  }
  return pt;
}
module.exports = { enc };
if (require.main === module) {
  const r = L.rng(4201);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const al = fs.readFileSync(__dirname + '/../W9-L/alphabets.txt', 'utf8').split(/\r?\n/).filter(Boolean);
  const cl = L.clairs(); const out = [], sec = [];
  // T1 : extérieur = alphabet mot-clé tiré dans la liste (mot de 9 lettres ou plus), intérieur = permutation aléatoire
  let line; do { line = al[Math.floor(r() * al.length)]; } while (line.split(' ')[0].length < 9);
  const [w1, O1] = line.split(' '); if (O1 !== L.kwAlpha1(w1)) throw 'construction';
  const I1 = shuffle(L.STD.split('')).join('');
  out.push(enc(cl[0], O1, I1)); sec.push(`T1 exterieur=mot-cle ${w1} O=${O1} interieur=${I1} sans blanc clair#1`);
  // T2 : extérieur = KRYPTOS, intérieur = permutation aléatoire
  const I2 = shuffle(L.STD.split('')).join('');
  out.push(enc(cl[2], L.KRY, I2)); sec.push(`T2 exterieur=KRYPTOS interieur=${I2} sans blanc clair#3`);
  fs.writeFileSync(__dirname + '/temoins_E42.txt', out.join('\n') + '\n');
  fs.writeFileSync(__dirname + '/secrets_E42.txt', `ecrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
  console.log(sec.join('\n'));
}
