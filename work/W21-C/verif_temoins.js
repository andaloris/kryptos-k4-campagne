// W21-C verif_temoins.js : verifie qu'un temoin planté (temoins_secrets.json, ecrit par chiffreur_C.js) figure parmi les systemes coherents rendus par w21c.exe.
// Usage : node verif_temoins.js <lot> <prefixe_hits> [ids,separes,par,virgules]    Entrees : temoins_secrets.json, <prefixe_hits>_hits.tsv    Sortie : texte (retrouve ou non, details)
// Retrouve = une ligne de hits du texte avec le meme nom de variante, la meme structure (pa,pb) ou periode p, le meme flux (si comparable) ET un clair relu exact
// sur toutes les positions fixees (au moins 30) ; le nombre de lignes de meme variante/structure est rapporte.
'use strict';
const fs = require('fs'), path = require('path'); const lot = process.argv[2], pre = process.argv[3]; const only = process.argv[4] ? process.argv[4].split(',') : null;
const sec = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins_secrets.json'), 'utf8')).filter(s => s.lot === lot && (!only || only.includes(s.id)));
const lines = fs.readFileSync(path.join(__dirname, pre + '_hits.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
const t3 = lot.startsWith('T3'); let nOk = 0;
for (const s of sec) {
  let cand = lines.filter(f => f[0] === s.id && f[1] === s.nomSolveur); // placeholder
  const nom = t3 ? s.nom : (s.nom || nomVariante(s));
  cand = lines.filter(f => f[0] === s.id && f[1] === nom && (t3 ? +f[2] === s.p : (+f[2] === s.periods[0] && +f[3] === s.periods[1])));
  let good = 0, same = 0; let ef = null; if (lot === 'T1') ef = s.flux; else if (lot === 'T3a') { const m = s.flux.match(/fen(\d+)\+fen(\d+)/); ef = m[1] + '/' + m[2]; } else if (lot === 'T3ac') ef = s.flux; else if (lot === 'T3k') { const m = s.flux.match(/K(\d+)\+K(\d+)/); ef = m[1] + '/' + m[2]; }
  for (const f of cand) { const pl = f[f.length - 1]; let fx = 0, bad = 0; for (let i = 0; i < 97; i++) if (pl[i] !== '.') { fx++; if (pl[i] !== s.clair[i]) bad++; } const fl = t3 ? f[4] : f[5]; if (bad === 0 && fx >= 30 && (ef === null || fl === ef)) { good++; same++; } }
  const ok = good > 0; if (ok) nOk++;
  console.log(s.id + '\t' + (ok ? 'RETROUVE' : 'NON RETROUVE') + '\tvariante ' + nom + '\t' + (t3 ? 'p=' + s.p : 'pa,pb=' + s.periods) + '\tflux ' + s.flux + '\tlignes ' + cand.length + '\tclair exact ' + good + '\tflux identique ' + same);
}
console.log(lot + ' : ' + nOk + ' / ' + sec.length + ' retrouves');
function nomVariante(s) { const pos = s.kinds.indexOf('X'); const fr = []; s.kinds.forEach((k, i) => { if (k === 'F') fr.push(s.es[i]); }); const F = { '1,1': 'V', '1,-1': 'W', '-1,1': 'B' };
  return s.tabs + ' flux@' + (pos + 1) + ' ' + F[s.es[pos] + ',' + s.ss[pos]] + ' ea' + (fr[0] < 0 ? '-' : '+') + ' eb' + (fr[1] < 0 ? '-' : '+'); }
