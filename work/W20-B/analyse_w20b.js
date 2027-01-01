// analyse_w20b.js -- W20-B : lit les fichiers de comptes d'un ou plusieurs lots et applique les criteres (ALERTE, MORT).
// Usage  : node analyse_w20b.js <sortie.txt> <prefixe_lot1> [<prefixe_lot2> ...]     (lit <p>.tsv et <p>.hits.tsv)
// Critere (journal W20) : ALERTE si K4 est coherent dans une cellule (nom, structure, famille) ou aucun melange ne l'est ET que le compte de K4 depasse celui de tous les melanges.
const fs = require('fs'); const [out, ...ps] = process.argv.slice(2); let txt = '';
for (const p of ps) {
  const L = fs.readFileSync(p + '.tsv', 'utf8').split('\n').filter(x => x).slice(1).map(l => l.split('\t'));
  const H = fs.readFileSync(p + '.hits.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t'));
  const tot = r => Number(r[7]), unr = r => Number(r[12]);
  const k4 = L.find(r => r[0] === 'K4'), mel = L.filter(r => r[0] !== 'K4');
  const maxMel = Math.max(...mel.map(tot)), mels = mel.map(tot);
  const k4h = H.filter(h => h[0] === 'K4' && h[4] === 'coherent'), melh = H.filter(h => h[0] !== 'K4' && h[4] === 'coherent');
  const key = h => h[1] + '|' + h[2] + '|' + h[3];
  const melKeys = new Set(melh.map(key));
  const seulK4 = k4h.filter(h => !melKeys.has(key(h)));
  txt += p + ' : tests/texte=' + k4[2] + ' ; K4 coherents=' + tot(k4) + ' ; non resolus K4=' + unr(k4) + ' ; melanges coherents (min,max,somme)=' + Math.min(...mels) + ',' + maxMel + ',' + mels.reduce((a, b) => a + b, 0) + ' ; non resolus melanges=' + mel.reduce((a, b) => a + unr(b), 0) + '\n';
  txt += '   cellules coherentes de K4 : ' + k4h.length + ' dont absentes de tous les melanges : ' + seulK4.length + ' ; ALERTE=' + (seulK4.length > 0 && tot(k4) > maxMel ? 'OUI' : 'non') + '\n';
  for (const h of k4h.slice(0, 20)) txt += '   K4 coherent : ' + h.join(' | ') + '\n';
}
fs.writeFileSync(out, txt); console.log(txt);
