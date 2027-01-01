// W10-V chiffre_E44.js -- chiffreur Quagmire écrit d'après le TEXTE de E44 (brief) et de results/W9-Q.md seulement.
// Définition retenue (clé périodique libre = un décalage k_j par rang j = i mod p) :
//   QI   : c = STD[ idxA(p) + k ]          (alphabet clair mêlé, chiffre std)
//   QII  : c = A[ idxSTD(p) + k ]          (l'inverse)
//   QIII : c = A[ idxA(p) + k ]            (même alphabet mêlé des deux côtés)
//   QIV  : c = B[ idxA(p) + k ]            (deux mots-clés)
//   forme D : indice + k ; forme S : k - indice (type Beaufort).
// Lancer : node chiffre_E44.js   -> écrit temoins_E44.txt (2 chiffrés) et secrets_E44.txt (paramètres + heure)
// Lit : ../W4-G/clairs.txt, ../W9-L/mots.txt (liste de mots, donnée seulement).
'use strict';
const fs = require('fs');
const L = require('./lib.js');
function enc(pt, form, type, A, B, key) {
  const p = key.length; let ct = '';
  for (let i = 0; i < pt.length; i++) {
    const k = key[i % p];
    let inA, outA;
    if (type === 'QI') { inA = A; outA = L.STD; }
    else if (type === 'QII') { inA = L.STD; outA = A; }
    else if (type === 'QIII') { inA = A; outA = A; }
    else { inA = A; outA = B; }
    const x = inA.indexOf(pt[i]);
    const y = form === 'D' ? L.mod(x + k, 26) : L.mod(k - x, 26);
    ct += outA[y];
  }
  return ct;
}
function dec(ct, form, type, A, B, key) {
  const p = key.length; let pt = '';
  for (let i = 0; i < ct.length; i++) {
    const k = key[i % p];
    let inA, outA;
    if (type === 'QI') { inA = A; outA = L.STD; }
    else if (type === 'QII') { inA = L.STD; outA = A; }
    else if (type === 'QIII') { inA = A; outA = A; }
    else { inA = A; outA = B; }
    const y = outA.indexOf(ct[i]);
    const x = form === 'D' ? L.mod(y - k, 26) : L.mod(k - y, 26);
    pt += inA[x];
  }
  return pt;
}
module.exports = { enc, dec };
if (require.main === module) {
  const r = L.rng(4401);
  const mots = fs.readFileSync(__dirname + '/../W9-L/mots.txt', 'utf8').split(/\r?\n/).map(l => l.split('\t')[0]).filter(w => /^[A-Z]{7,12}$/.test(w));
  const pick = () => mots[Math.floor(r() * mots.length)];
  const cl = L.clairs();
  const out = [], sec = [];
  // texte 1 : QIII forme S (la moins courante), construction 2, mot rare, période 13
  { const w = pick(); const A = L.kwAlpha2(w); const p = 13; const key = []; for (let j = 0; j < p; j++) key.push(Math.floor(r() * 26));
    const pt = cl[1]; const ct = enc(pt, 'S', 'QIII', A, null, key);
    if (dec(ct, 'S', 'QIII', A, null, key) !== pt) throw 'aller-retour';
    out.push(ct); sec.push(`T1 QIII forme S construction2 mot=${w} A=${A} p=${p} cle=${key.join(',')} clair=#2`); }
  // texte 2 : QIV forme D, deux mots-clés construction 1, période 8
  { const w1 = pick(), w2 = pick(); const A = L.kwAlpha1(w1), B = L.kwAlpha1(w2); const p = 8; const key = []; for (let j = 0; j < p; j++) key.push(Math.floor(r() * 26));
    const pt = cl[3]; const ct = enc(pt, 'D', 'QIV', A, B, key);
    if (dec(ct, 'D', 'QIV', A, B, key) !== pt) throw 'aller-retour';
    out.push(ct); sec.push(`T2 QIV forme D construction1 mot_clair=${w1} A=${A} mot_chiffre=${w2} B=${B} p=${p} cle=${key.join(',')} clair=#4`); }
  fs.writeFileSync(__dirname + '/temoins_E44.txt', out.join('\n') + '\n');
  fs.writeFileSync(__dirname + '/secrets_E44.txt', `écrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
  console.log(sec.join('\n'));
}
