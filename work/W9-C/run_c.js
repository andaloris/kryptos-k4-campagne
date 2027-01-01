// W9-C : lance les solveurs du lot A2 (3 processus a la fois, priorite BelowNormal), phase 'tem' (temoins seuls) ou 'k4' (K4 + 20 melanges).
// Usage : node run_c.js tem|k4 [modeles separes par des virgules]   (a lancer en arriere-plan ; ecrit dans tem/ ou res/)
// Sorties : <dossier>/<M>_s<k>_{hits,cnt,info,avance}...  et avancement_<phase>.txt (declaration des compteurs, a la racine), journal_run.txt.
// Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const phase = process.argv[2], only = process.argv[3] ? process.argv[3].split(',') : null;
const dir = path.join(__dirname, phase === 'tem' ? 'tem' : 'res'); fs.mkdirSync(dir, { recursive: true });
const SH = { B1: 1, B2: 1, B3: 3, B4: 2, B6: 3, B7: 3, B8: 2, B9: 3, B5: 1 };
const TOT = { B1: 96, B2: 96, B3: 1026, B4: 1026, B6: 480, B7: 1088, B8: 480, B9: 1088 };
const LABEL = { B1: '{G,GR}', B2: '{G,RK}', B3: '{AP,GR}', B4: '{AP,RK}', B5: '{GR,GR}', B6: '{GR,W}', B7: '{GR,GRID}', B8: '{RK,W}', B9: '{RK,GRID}' };
const lst = fs.readFileSync(path.join(__dirname, 'temoins', 'liste.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
const jobs = [], decl = [];
for (const M of Object.keys(LABEL)) {
  if (only && !only.includes(M)) continue;
  const wit = lst.filter(x => x[1] === M).map(x => path.join('temoins', x[0] + '.txt')).join(',');
  const rel = path.relative(__dirname, dir), av = rel + '/' + M + '_avance.txt'; try { fs.unlinkSync(path.join(__dirname, av)); } catch (e) { }
  const nc = phase === 'tem' ? wit.split(',').length : 21;
  decl.push('@' + av + ' ' + (M === 'B5' ? nc * 4 : TOT[M]) + ' ' + M + ' ' + LABEL[M] + (phase === 'tem' ? ' temoins' : ' K4 + 20 melanges'));
  for (let k = 0; k < SH[M]; k++) {
    const pre = rel + '/' + M + '_s' + k;
    for (const e of ['_hits.tsv', '_cnt.tsv', '_info.txt']) try { fs.unlinkSync(path.join(__dirname, pre + e)); } catch (e2) { }
    const args = M === 'B5' ? ['w9c_gg.js', pre] : ['w9c_lin.js', M, String(k), String(SH[M]), pre];
    if (phase === 'tem') args.push('wit', wit); else if (M !== 'B5') args.push('ct', '0', '20'); else args.push('ct', '0', '20');
    jobs.push({ M, k, args, w: ({ B7: 6, B9: 6, B3: 5, B4: 4, B6: 4, B8: 3, B1: 2, B2: 1, B5: 7 })[M] || 1 });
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
    ch.on('exit', (code) => { running--; done++; fs.appendFileSync(path.join(dir, 'journal_run.txt'), j.M + ' fragment ' + j.k + ' code ' + code + ' debut ' + t0.toLocaleTimeString('fr-FR') + ' fin ' + new Date().toLocaleTimeString('fr-FR') + '\n'); if (done === jobs.length) fs.appendFileSync(path.join(dir, 'journal_run.txt'), 'TOUT FINI ' + new Date().toLocaleTimeString('fr-FR') + '\n'); launch(); });
  }
}
launch();
