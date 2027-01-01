// W19-C verif_temoins.js : verifie que chaque temoin plante est retrouve par le solveur (systeme T1, T2, flux, p present dans hits ET lecture exacte).
// Usage : node verif_temoins.js <lot> <prefixe_hits>   (lit temoins_<lot>_secrets.json et <prefixe>_hits.tsv) ; ecrit sur la sortie standard.
const fs = require('fs'); const lot = process.argv[2], pre = process.argv[3];
const sec = JSON.parse(fs.readFileSync('temoins_' + lot + '_secrets.json', 'utf8'));
const hits = fs.readFileSync(pre + '_hits.tsv', 'latin1').split('\n').slice(1).map(l => l.replace(/\r$/, '')).filter(x => x).map(l => l.split('\t'));
let ok = 0;
for (const s of sec) {
  const hs = hits.filter(h => h[0] === s.id && h[2] === s.T1 && h[3] === s.T2 && +h[4] === s.flux && +h[5] === s.p);
  let found = hs.length > 0, exact = false, nfix = 0, wrong = 0, v = -1;
  if (found) { const h = hs[0]; v = +h[6]; const rd = h[9]; for (let i = 0; i < rd.length; i++) if (rd[i] !== '.') { nfix++; if (rd[i] !== s.plain[i]) wrong++; } exact = wrong === 0; }
  const others = hits.filter(h => h[0] === s.id).length;
  console.log(s.id + ' ' + s.note + ' | T1=' + s.T1 + ' T2=' + s.T2 + ' flux=' + s.flux + ' p=' + s.p + ' | retrouve=' + found + ' v=' + v + ' lettres_fixees=' + nfix + ' fausses=' + wrong + ' | systemes coherents du texte=' + others);
  if (found && exact) ok++;
}
console.log('RETROUVES ' + ok + '/' + sec.length);
