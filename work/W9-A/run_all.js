// W9-A : lance les solveurs (3 processus a la fois, priorite BelowNormal), phase 'tem' (temoins seuls) ou 'k4' (K4 + 20 melanges).
// Usage : node run_all.js tem|k4 [modeles separes par des virgules]     (a lancer en arriere-plan ; ecrit dans tem/ ou res/)
// Sorties : <dossier>/<M>_s<k>_{hits,cnt,info,avance}...  et avancement_<phase>.txt (declaration des compteurs a la racine).
// Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const phase = process.argv[2], only = process.argv[3] ? process.argv[3].split(',') : null;
const dir = path.join(__dirname, phase === 'tem' ? 'tem' : 'res'); fs.mkdirSync(dir, { recursive: true });
const SH = { M1: 1, M2: 1, M3: 2, M5: 1, M6: 1, M8: 1, M9: 1, M10: 3, M11: 4, M13: 3, M14: 4 };
const LABEL = { M1: '{V,G}', M2: '{V,W}', M3: '{V,GRID}', M4: '{V,N}', M5: '{G,G}', M6: '{G,W}', M7: '{G,N}', M8: '{G,AP}', M9: '{AP,AP}', M10: '{AP,W}', M11: '{AP,GRID}', M12: '{AP,N}', M13: '{AC,W}', M14: '{AC,GRID}' };
const lst = fs.readFileSync(path.join(__dirname, 'temoins', 'liste.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
const jobs = []; const decl = [];
for (const M of Object.keys(LABEL)) {
  if (only && !only.includes(M)) continue;
  const dig = ['M4', 'M7', 'M12'].includes(M), nsh = dig ? 1 : SH[M];
  const wit = lst.filter(x => x[1] === M).map(x => path.join('temoins', x[0] + '.txt')).join(',');
  const av = path.join(path.relative(__dirname, dir), M + '_avance.txt'); try { fs.unlinkSync(path.join(__dirname, av)); } catch (e) { }
  decl.push('@' + av.replace(/\\/g, '/') + ' ' + (dig ? 1 : nsh * 60) + ' ' + M + ' ' + LABEL[M] + (phase === 'tem' ? ' temoins' : ' K4 + 20 melanges'));
  for (let k = 0; k < nsh; k++) {
    const pre = path.join(path.relative(__dirname, dir), M + '_s' + k);
    for (const e of ['_hits.tsv', '_cnt.tsv', '_info.txt']) try { fs.unlinkSync(path.join(__dirname, pre + e)); } catch (e2) { }
    const args = dig ? ['w9_dig.js', M, pre] : ['w9_lin.js', M, String(k), String(nsh), pre];
    if (phase === 'tem') args.push('wit', wit); else args.push('ct', '0', '20');
    jobs.push({ M, k, args, w: ({ M11: 5, M14: 5, M10: 3, M13: 3, M3: 2 })[M] || 1 });
  }
}
fs.writeFileSync(path.join(__dirname, 'avancement_' + phase + '.txt'), decl.join('\n') + '\n');
jobs.sort((a, b) => b.w - a.w);
let running = 0, next = 0, done = 0; const MAXP = 3;
function launch() {
  while (running < MAXP && next < jobs.length) {
    const j = jobs[next++]; running++;
    const env = Object.assign({}, process.env, { AVANCE: path.join(dir, j.M + '_avance.txt') });
    const ch = cp.spawn('node', j.args, { cwd: __dirname, env, stdio: ['ignore', 'ignore', fs.openSync(path.join(dir, 'erreurs.txt'), 'a')] });
    try { os.setPriority(ch.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { }
    const t0 = new Date();
    ch.on('exit', (code) => { running--; done++; fs.appendFileSync(path.join(dir, 'journal_run.txt'), j.M + ' fragment ' + j.k + ' code ' + code + ' debut ' + t0.toLocaleTimeString('fr-FR') + ' fin ' + new Date().toLocaleTimeString('fr-FR') + '\n'); if (done === jobs.length) fs.appendFileSync(path.join(dir, 'journal_run.txt'), 'FIN ' + new Date().toLocaleString('fr-FR') + '\n'); launch(); });
  }
}
launch();
