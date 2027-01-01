// W18-C verif_tem_c1_noac.js : temoins sans autocle (cle periodique + transposition) contre c1.exe ... noac forms=12 (tem_noac_hits.tsv). Usage : node verif_tem_c1_noac.js
'use strict';
const fs = require('fs'); const sec = JSON.parse(fs.readFileSync('temoins_c1_noac_secrets.json', 'utf8')); const first = new Map();
for (const ln of fs.readFileSync('../W15-R/w5c.txt', 'utf8').split(/\r?\n/)) { if (!ln) continue; const c = ln.split('\t'); if (!first.has(c[2])) first.set(c[2], c[0]); }
const H = fs.readFileSync('tem_noac_hits.tsv', 'utf8').split('\n').filter(x => x).map(l => l.split('\t'));
for (const w of sec) { const f = w.ordre === 'VT' ? 1 : 2, nm = first.get(w.T.join(' ')); const h = H.find(h => h[0] === w.id && +h[1] === f && +h[2] === w.a && +h[6] === w.p && h[8] === nm); let bad = 0, fx = 0;
  if (h) for (let i = 0; i < 97; i++) if (h[11][i] !== '.') { fx++; if (h[11][i] !== w.plaintext[i]) bad++; }
  console.log(w.id + '\t' + w.ordre + '\tp=' + w.p + '\t' + (h ? 'RETROUVE v=' + h[7] + ' lettres fixees ' + fx + ' fausses ' + bad : 'non retrouve')); }
