// W27-B verif27c.js : REJEU des temoins E71 sous lettre perdue/ajoutee avec le programme FINAL (w27c.exe, delta = -1 ou +1) : pour chaque temoin de temoins27c.json, lance w27c.exe (t1 ou t3a) sur son texte et cherche, dans _hits.tsv, une ligne
//   a la variante, aux periodes et (T1) a l'effB attendus, (T3a) au v attendu et aux fenetres plantees, dont la lecture est juste a toutes les positions lues (au moins 30). Usage : node verif27c.js [T1|T3a]. Sortie : verif27c_out.txt (ajout).
'use strict';
const fs = require('fs'), cp = require('child_process'); const only = process.argv[2];
const sec = JSON.parse(fs.readFileSync('temoins27c.json', 'utf8')); const out = []; let ok = 0, n = 0;
for (const s of sec) { if (only && s.lot !== only) continue; n++;
  const line = fs.readFileSync('temoins27c_' + s.lot + '.txt', 'utf8').split('\n').filter(x => x.startsWith(s.id + '\t')); const pre = 'tem27c_' + s.id; fs.writeFileSync(pre + '.txt', line.join('\n') + '\n');
  const args = s.lot === 'T1' ? ['t1', 'set=diff', 'delta=' + s.delta, 'texts=' + pre + '.txt', 'out=' + pre, 'recmin=' + s.eff, 'pair=' + s.pa + ',' + s.pb, 'vname=' + s.nom] : ['t3a', 'delta=' + s.delta, 'texts=' + pre + '.txt', 'out=' + pre, 'vmin=' + s.v, 'pmax=' + s.p];
  if (s.lot === 'T1') args.push('wlo=' + s.w, 'whi=' + (s.w + 1));
  cp.execFileSync('./w27c.exe', args, { stdio: 'pipe' });
  const rows = fs.readFileSync(pre + '_hits.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
  const cand = s.lot === 'T1' ? rows.filter(f => f[1] === s.nom && +f[2] === s.pa && +f[3] === s.pb && +f[4] === s.eff) : rows.filter(f => f[1] === s.nom && +f[2] === s.p && +f[3] === s.v && f[4] === s.wA + '/' + s.wB);
  let good = 0; for (const f of cand) { const pl = f[f.length - 1]; let fx = 0, bad = 0; for (let i = 0; i < 97; i++) if (pl[i] !== '.') { fx++; if (pl[i] !== s.plain[i]) bad++; } if (bad === 0 && fx >= 30) good++; }
  if (good > 0) ok++; out.push(s.id + ' ' + s.lot + ' delta ' + s.delta + ' g ' + s.g + ' ' + s.nom + ' ' + (s.lot === 'T1' ? 'pa,pb ' + s.pa + ',' + s.pb + ' effB ' + s.eff : 'p ' + s.p + ' v ' + s.v) + ' : ' + (good > 0 ? 'RETROUVE' : 'MANQUE') + ' (lignes ' + cand.length + ', lectures justes ' + good + ')'); }
out.push((only || 'tous') + ' : ' + ok + '/' + n + ' retrouves'); fs.appendFileSync('verif27c_out.txt', new Date().toISOString() + '\n' + out.join('\n') + '\n'); console.log(out.join('\n'));
