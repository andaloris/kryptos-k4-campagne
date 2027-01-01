// W27-B verif27d.js : REJEU des temoins de la partie 2 avec le programme FINAL (w27d.exe) : pour chaque temoin (temoins27d.json), lance w27d.exe sur son chiffre (hitall, seuil = v attendu)
//   et cherche dans _hits.tsv un systeme a la variante, aux flux et a la periode plantes, avec le v attendu ; verifie aussi la lecture (la cle plantee redonne le clair aux positions lues).
// Usage : node verif27d.js [lot]   Entrees : temoins27d.json, temoins27d_<lot>.txt, w27d.exe. Sorties : verif27d_out.txt (ajout), temoins27d_res/ (fichiers de travail).
'use strict';
const fs = require('fs'), cp = require('child_process');
const sec = JSON.parse(fs.readFileSync('temoins27d.json', 'utf8')); const only = process.argv[2]; fs.mkdirSync('temoins27d_res', { recursive: true });
const out = []; let ok = 0, n = 0;
for (const s of sec) { if (only && s.lot !== only) continue; n++;
  const txt = fs.readFileSync('temoins27d_' + s.lot + '.txt', 'utf8').split('\n').filter(x => x.startsWith(s.id + '\t'));
  fs.writeFileSync('temoins27d_res/' + s.id + '.txt', txt.join('\n') + '\n');
  if (s.v < 1) { out.push(s.id + ' v=0 : NON TESTABLE (cas limite, attendu : aucun systeme)'); continue; }
  const pre = 'temoins27d_res/' + s.id; const nameOf = { B1: 0, B3: 0, B4: 0, B5: 0, G1: 0, G2: 0, G3: 0 };
  cp.execFileSync('./w27d.exe', ['run', 'lot=' + s.lot, 'texts=' + pre + '.txt', 'ids=all', 'vmin=' + s.v, 'hmin=' + s.v, 'hitall=2', 'out=' + pre], { stdio: 'pipe' });
  const rows = fs.readFileSync(pre + '_hits.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
  const nm = n => (n.type === 'AC' || n.type === 'AP') ? n.type + n.L : n.type === 'RK' ? 'fen#' + n.w : 'gr#' + s.gi_;
  const want = s.name, wa = s.A, wb = s.B;
  const cand = rows.filter(r => r[1] === want && +r[5] === s.p && +r[6] === s.v);
  const hit = cand.find(r => { const [fa, fb] = [r[3], r[4]]; const m = (f, st) => (st.type === 'AC' || st.type === 'AP') ? f === st.type + st.L : st.type === 'RK' ? f === 'fen#' + st.w : f.startsWith('gr#'); return m(fa, wa) && m(fb, wb); });
  let lect = '';
  if (hit) { const clair = hit[10]; let bad = 0, fixed = 0; for (let i = 0; i < 97; i++) if (clair[i] !== '.') { fixed++; if (clair[i] !== s.plain[i]) bad++; } lect = ' lecture : ' + fixed + ' lettres, ' + bad + ' fausses'; if (bad > 0) { out.push(s.id + ' ECHEC lecture' + lect); continue; } }
  if (hit) ok++; out.push(s.id + ' ' + s.lot + ' ' + want + ' p' + s.p + ' ' + wa.type + (wa.L || wa.w || '') + '/' + wb.type + (wb.L || wb.w || '') + ' v=' + s.v + ' : ' + (hit ? 'RETROUVE' : 'MANQUE') + lect);
}
const msg = (only || 'tous') + ' : ' + ok + '/' + sec.filter(s => (!only || s.lot === only) && s.v >= 1).length + ' temoins testables retrouves (' + n + ' lus)';
out.push(msg); fs.appendFileSync('verif27d_out.txt', new Date().toISOString() + '\n' + out.join('\n') + '\n'); console.log(out.join('\n'));
