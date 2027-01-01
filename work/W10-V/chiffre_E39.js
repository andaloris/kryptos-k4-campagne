// W10-V chiffre_E39.js -- chiffreur « deux clés périodiques libres empilées », d'après le TEXTE de E39 seulement.
// Définition retenue : deux étages de substitution alignés, clé 1 de période p1, clé 2 de période p2 (lettres libres).
//   Même tableau : les deux étages sur le même tableau (flux somme ou différence des deux clés).
//   Tableaux différents : étage 1 sur tableau T1, étage 2 sur tableau T2 (std/KRYPTOS), formes Vig/Beau/Var chacune.
//   Vig : y = x + k ; Beau : y = k - x ; Var : y = x - k ; lettre -> indice dans le tableau de l'étage.
// Lancer : node chiffre_E39.js -> temoins_E39.txt, secrets_E39.txt.  Lit : ../W4-G/clairs.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
function stage(txt, T, form, key) {
  let o = '';
  for (let i = 0; i < txt.length; i++) {
    const x = T.indexOf(txt[i]), k = key[i % key.length];
    const y = form === 'V' ? x + k : form === 'B' ? k - x : x - k;
    o += T[L.mod(y, 26)];
  }
  return o;
}
function invStage(txt, T, form, key) {
  let o = '';
  for (let i = 0; i < txt.length; i++) {
    const y = T.indexOf(txt[i]), k = key[i % key.length];
    const x = form === 'V' ? y - k : form === 'B' ? k - y : y + k;
    o += T[L.mod(x, 26)];
  }
  return o;
}
module.exports = { stage, invStage };
if (require.main === module) {
  const r = L.rng(3901);
  const rk = p => { const k = []; for (let j = 0; j < p; j++) k.push(Math.floor(r() * 26)); return k; };
  const cl = L.clairs(); const out = [], sec = [];
  // T1 : même tableau KRYPTOS, étage 1 Vig p1=4, étage 2 Beaufort p2=44 (bord : grande période encore testable)
  { const k1 = rk(4), k2 = rk(44); const pt = cl[0];
    const ct = stage(stage(pt, L.KRY, 'V', k1), L.KRY, 'B', k2);
    if (invStage(invStage(ct, L.KRY, 'B', k2), L.KRY, 'V', k1) !== pt) throw 'aller-retour';
    out.push(ct); sec.push(`T1 meme tableau KRYPTOS ; etage1 Vig p1=4 k1=${k1.join(',')} ; etage2 Beaufort p2=44 k2=${k2.join(',')} ; clair #1`); }
  // T2 : tableaux différents, étage 1 std Variante p1=7, étage 2 KRYPTOS Vig p2=10
  { const k1 = rk(7), k2 = rk(10); const pt = cl[4];
    const ct = stage(stage(pt, L.STD, 'A', k1), L.KRY, 'V', k2);
    if (invStage(invStage(ct, L.KRY, 'V', k2), L.STD, 'A', k1) !== pt) throw 'aller-retour';
    out.push(ct); sec.push(`T2 tableaux differents ; etage1 STD Variante (y=x-k) p1=7 k1=${k1.join(',')} ; etage2 KRYPTOS Vig p2=10 k2=${k2.join(',')} ; clair #5`); }
  fs.writeFileSync(__dirname + '/temoins_E39.txt', out.join('\n') + '\n');
  fs.writeFileSync(__dirname + '/secrets_E39.txt', `ecrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
  console.log(sec.join('\n'));
}
