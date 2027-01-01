// annonces_check.js — W26-L, 19/12/2026
// Rôle : contrôle de FORME des clairs ANNONCÉS publiquement pour K4 (aucune attaque, aucun déchiffrement).
//        Pour chaque clair annoncé : nombre de lettres ; EASTNORTHEAST en 21-33 et BERLINCLOCK en 63-73
//        (positions comptées de 0). Ces clairs sont des affirmations NON VÉRIFIÉES, pas des solutions.
// Usage : node work/W26-L/annonces_check.js > work/W26-L/annonces_check.txt
// Entrées : les chaînes ci-dessous, recopiées des pages lues le 19/12/2026 (source indiquée).
// Sorties : texte sur la sortie standard (copie dans annonces_check.txt).
'use strict';
const annonces = [
  { src: 'solvekryptos.com (lu le 19/12/2026), « reconstruction »',
    txt: 'THECOMPASSROSEISHEREXEASTNORTHEASTTHISISYOURPOSITIONXCOMMISSIONBERLINCLOCKWHICHISNORTHEASTOFHEREX' },
  { src: 'github.com/ElodineOfficial/KryptosK4 (lu le 19/12/2026), fragment 1 (position non donnée)',
    txt: 'DONOTLOCATETHEBERLINCLOC' },
  { src: 'github.com/ElodineOfficial/KryptosK4 (lu le 19/12/2026), fragment 2 (position non donnée)',
    txt: 'JSEEKNOWTHEWESTWALLOFXXX' },
];
for (const a of annonces) {
  const t = a.txt.replace(/[^A-Z]/g, '');
  const n = t.length;
  const ene = t.slice(21, 34) === 'EASTNORTHEAST';
  const bc = t.slice(63, 74) === 'BERLINCLOCK';
  console.log(`${a.src}\n  lettres = ${n} ; EASTNORTHEAST en 21-33 : ${ene ? 'oui' : 'non'} ; BERLINCLOCK en 63-73 : ${bc ? 'oui' : 'non'}` +
    `\n  indexOf(EASTNORTHEAST) = ${t.indexOf('EASTNORTHEAST')} ; indexOf(BERLINCLOC) = ${t.indexOf('BERLINCLOC')}`);
}
