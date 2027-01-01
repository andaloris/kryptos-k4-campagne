// W18-B prep18.js : PREPARATION des flux Gromark (aucun calcul sur K4 ni sur les melanges, aucune lecture du chiffre).
// But : gr_flux.txt = les flux Gromark distincts sur 97 termes (amorces de 2 a 5 chiffres, deux regles), une ligne "id<TAB>97 chiffres" ;
//   verifie aussi que fenetres.txt (copie de W17-B) est bien la liste des 17 430 fenetres distinctes de work/W6-R/textes.txt.
// Regles : 1 : k[n]=k[n-L]+k[n-L+1] mod 10 ; 2 : k[n]=k[n-1]+k[n-L] mod 10 (L = longueur de l'amorce). Ordre : regle 1 puis 2, L 2..5, amorce croissante ; premier exemplaire garde.
// Usage : node work/W18-B/prep18.js (depuis la racine)   Sorties : work/W18-B/gr_flux.txt, ecran (attendu 222200 engendres, 221082 distincts).
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname;
const seen = new Set(), out = []; let total = 0;
for (const rule of [1, 2]) for (let L = 2; L <= 5; L++) {
  const lim = Math.pow(10, L);
  for (let z = 0; z < lim; z++) {
    const k = new Array(97).fill(0); let q = z; for (let j = L - 1; j >= 0; j--) { k[j] = q % 10; q = (q - k[j]) / 10; }
    for (let n = L; n < 97; n++) k[n] = rule === 1 ? (k[n - L] + k[n - L + 1]) % 10 : (k[n - 1] + k[n - L]) % 10;
    total++; const s = k.join(''); if (seen.has(s)) continue; seen.add(s);
    out.push('GR' + rule + '_' + String(z).padStart(L, '0') + '\t' + s);
  }
}
fs.writeFileSync(path.join(D, 'gr_flux.txt'), out.join('\n') + '\n');
console.log('Gromark engendres ' + total + ', distincts ' + out.length + ' (attendu 222200 et 221082)');
const seenW = new Set(), W = [];
for (const l of fs.readFileSync(path.join(D, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length < 2) continue; const t = f[1].replace(/[^A-Z]/g, ''); for (let o = 0; o + 97 <= t.length; o++) { const w = t.substr(o, 97); if (!seenW.has(w)) { seenW.add(w); W.push(w); } } }
const mine = fs.readFileSync(path.join(D, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
console.log('fenetres recalculees ' + W.length + ', fichier ' + mine.length + ', identiques ' + (W.length === mine.length && W.every((w, i) => w === mine[i])));
