// But : lancer le balayage sur les 3 témoins et vérifier qu'il retrouve 24/24 à la bonne configuration.
// Entrées : temoins.txt, temoins_chiffres.txt. Sortie : temoins_resultat.txt. Date : 2026-12-14
const fs = require('fs'); const B = require('./balayage.js');
const W = fs.readFileSync(__dirname + '/temoins.txt', 'utf8').split('\n').filter(x => x).map(JSON.parse);
let out = '';
for (const w of W) {
  const r = B.sweep(w.ct);
  const exp = { src: w.src, just: w.just, mirror: w.mirror, dr: w.dr, dc: w.dc, ap: w.ap, ac: w.ac, f: [0, 1, 2][w.form], ka: w.ka };
  const hits24 = r.top.filter(t => t.hits === 24);
  const found = hits24.some(t => { const fl = B.FLUX[t.flux]; return t.src === exp.src && t.just === exp.just && t.mirror === exp.mirror && t.dr === exp.dr && t.dc === exp.dc && fl.ap === exp.ap && fl.ac === exp.ac && fl.f === exp.f && fl.ka === exp.ka; });
  out += `${w.name}: attendu ${JSON.stringify(exp)}; meilleur ${JSON.stringify(r.best)}; configs à 24/24: ${hits24.length}; retrouvé exact: ${found}\n`;
}
fs.writeFileSync(__dirname + '/temoins_resultat.txt', out); console.log(out);
