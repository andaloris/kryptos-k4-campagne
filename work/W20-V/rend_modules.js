// W20-V (session principale, 18/12) : rend reutilisables comme modules mes trois programmes de controle de la vague 19
// (solveur Playfair de W19-B, solveur bifide/trifide de W19-A, chargeur de familles de W19-C), sans changer ce qu'ils
// font quand on les lance directement. Usage : node work/W20-V/rend_modules.js  (depuis la racine ; une copie
// <fichier>.avant_module est gardee a cote). Chaque remplacement doit s'appliquer exactement une fois.
'use strict';
const fs = require('fs');
const NOTE = "\n// 18/12 : gardes require.main et exports ajoutes pour work/W20-*/verif_principale.js ; lancement direct inchange.\n";
const P = [
  ['work/W19-B/verif_principale.js', [["\nif (!isMainThread) {\n", "\nif (!isMainThread && require.main === module) {\n"], ["\n} else {\n  const t0 = Date.now()", "\n} else if (require.main === module) {\n  const t0 = Date.now()"]], "module.exports = { creeSolveur, charge, digr, TABS, TNOM, m26 };\n"],
  ['work/W19-C/verif_principale.js', [["\nif (!isMainThread) {\n", "\nif (!isMainThread && require.main === module) {\n"], ["\n} else {\n", "\n} else if (require.main === module) {\n"]], "module.exports = { familles, cle, TABS };\n"],
  ['work/W19-A/verif_principale.js', [["\nif (!isMainThread) {\n", "\nif (!isMainThread && require.main === module) {\n"]], ""],
];
for (const [f, remps, exp] of P) { let t = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'); const avant = t;
  for (const [a, b] of remps) { const n = t.split(a).length - 1; if (n !== 1) { console.log('ABANDON ' + f + ' : ' + n + ' occurrence(s) de ' + JSON.stringify(a.slice(0, 40))); process.exit(1); } t = t.replace(a, () => b); }
  t = t.replace(/\n*$/, '\n') + NOTE + exp; fs.writeFileSync(f + '.avant_module', avant); fs.writeFileSync(f, t); console.log('modifie : ' + f); }
