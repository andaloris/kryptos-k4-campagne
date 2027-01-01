// work/W21-V/d7_tem_verdict.js : session principale, vague 21. Verdict des temoins de d7_temoins.js : le VRAI systeme
// (fenetre, variante v, pa, pb) figure-t-il parmi les systemes coherents listes par verif_d7.js pour chaque temoin ?
// La fenetre vraie est ramenee a son rang de catalogue (17 430 fenetres distinctes, meme ordre que verif_d7.js).
// Usage   : node work/W21-V/d7_tem_verdict.js <liste _systemes.tsv> [<liste> ...]
// Sortie  : work/W21-V/d7_tem_verdict.txt
'use strict';
const fs = require('fs');
const W = JSON.parse(fs.readFileSync('work/W21-V/d7_temoins_secrets.json', 'utf8')), rang = new Map(); let n = 0;
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (!rang.has(s)) rang.set(s, n++); } }
const rows = []; for (const f of process.argv.slice(2)) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) if (l.trim()) rows.push(l.split('\t'));
let out = 'd7_tem_verdict.js -- ' + new Date().toLocaleString('fr-FR') + '\n', ok = 0;
for (const w of W) { const r = rows.filter(x => x[0] === w.id), wi = rang.get(w.fenetre), vrai = r.find(x => +x[1] === wi && +x[2] === w.v && +x[3] === w.pa && +x[4] === w.pb);
  if (vrai) ok++; out += w.id + ' fenetre ' + wi + ' v=' + w.v + ' (' + w.pa + ',' + w.pb + ') : ' + (vrai ? 'RETROUVE (effB ' + vrai[5] + ')' : 'ABSENT') + ' ; systemes coherents du temoin : ' + r.length + (r.length ? ' [' + r.map(x => x.slice(1).join(',')).slice(0, 8).join(' | ') + ']' : '') + '\n'; }
out += 'retrouves : ' + ok + ' sur ' + W.length + '\n'; fs.writeFileSync('work/W21-V/d7_tem_verdict.txt', out); process.stdout.write(out);
