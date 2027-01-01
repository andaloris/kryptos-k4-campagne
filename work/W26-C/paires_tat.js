// W26-C : contrôle de portée « clé entre deux transpositions » (E65 + E82), dénombrement SANS texte.
// Rôle   : recompose les tailles de lots annoncées par E65 et E82 à partir des tailles de familles du brief,
//          et vérifie que chaque couple ordonné (T1, T2) parmi routes, rail, rotations simples, rotations doubles
//          (et colonnes à mot-clé) tombe dans au moins un lot. Aucun chiffré lu.
// Usage  : node work/W26-C/paires_tat.js > work/W26-C/paires_tat.txt
// Entrées: constantes recopiées du brief (E65 l. 606-618, E82 l. 1019-1036).
// Sortie : texte (tailles recalculées contre tailles annoncées ; matrice de couverture des couples de familles).
const F = { MC: 468, RO: 14760, RA: 4506, ROT: 34002, ROT2: 33722 };
F.ROT1 = F.ROT - F.ROT2; // rotations simples, déduites (le brief ne donne pas ce nombre)
const STRUCT = F.RO + F.RA + F.ROT;
const tout = F.MC + STRUCT;
const lots = [
  ['E65 K2 mot-clé x structuré et retour', 2 * F.MC * STRUCT, 5.0e7],
  ['E65 K3 rail et routes entre eux', (F.RO + F.RA) ** 2, 3.7e8],
  ['E65 K4a rotations simples x tout et retour', 2 * F.ROT1 * tout - F.ROT1 ** 2, 3.0e7],
  ['E65 K4b rail x rotations doubles et retour', 2 * F.RA * F.ROT2, 3.0e8],
  ['E82 L1 routes x rotations doubles et retour', 2 * F.RO * F.ROT2, 995473440],
  ['E82 L2 rotations doubles entre elles', F.ROT2 ** 2, 1137173284],
];
console.log('Rotations simples déduites (34 002 - 33 722) : ' + F.ROT1 + ' (non donné dans le brief : déduit)');
for (const [n, calc, annonce] of lots) console.log(`${n} : calculé ${calc.toLocaleString('fr-FR')} ; annoncé ${annonce.toLocaleString('fr-FR')} ; rapport ${(calc / annonce).toFixed(3)}`);
const tot65 = 74624 + lots.slice(0, 4).reduce((s, l) => s + l[1], 0);
console.log(`E65 total (avec K1 = 74 624) : ${tot65.toExponential(3)} (annoncé 7,5e8)`);
// Couverture des couples ordonnés de familles
const fam = ['MC', 'RO', 'RA', 'ROT1', 'ROT2'];
const cov = (a, b) => {
  const s = [];
  if (a === 'MC' && b === 'MC') s.push('E65 K1 (un mot >= 9 lettres ; mots plus courts : E16 w <= 8)');
  if ((a === 'MC') !== (b === 'MC')) s.push('E65 K2');
  if (['RO', 'RA'].includes(a) && ['RO', 'RA'].includes(b)) s.push('E65 K3');
  if ((a === 'ROT1' || b === 'ROT1')) s.push('E65 K4a');
  if ((a === 'RA' && b === 'ROT2') || (a === 'ROT2' && b === 'RA')) s.push('E65 K4b');
  if ((a === 'RO' && b === 'ROT2') || (a === 'ROT2' && b === 'RO')) s.push('E82 L1');
  if (a === 'ROT2' && b === 'ROT2') s.push('E82 L2');
  return s.length ? s.join(' + ') : 'NON COUVERT';
};
console.log('\nCouverture des couples ordonnés (T1 en ligne, T2 en colonne) :');
let trous = 0;
for (const a of fam) for (const b of fam) { const c = cov(a, b); if (c === 'NON COUVERT') trous++; console.log(`  ${a} x ${b} : ${c}`); }
console.log(`Couples de familles non couverts : ${trous}`);
console.log('Portée commune : période 1-16, jeu de base seul, 2 tableaux x 2 signes, lettre i en face de lettre i.');
