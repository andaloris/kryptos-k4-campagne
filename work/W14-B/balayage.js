// W14-B balayage.js : lance le solveur (moteur.js) sur K4 (ligne 0) et ses melanges (lignes 1-30), en parallele (fils), avec reprise.
// Ce que fait ce fichier : pour chaque (jeu de lettres connues, chiffre), appelle moteur.run et ajoute une ligne JSON au fichier de sortie.
// Lancement : node balayage.js <sortie.jsonl> <textes ex 0-30 ou 0,1,2> <jeux ex 0 ou 0-26> <lots ex E33,B4,B5,B6,B7> [fils=3]
// Sorties : <sortie.jsonl> (une ligne par couple jeu/texte), avancement_<nom>.txt. Priorite basse. Date : 2026-12-18
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const D = __dirname;
const parseList = s => { const o = []; for (const p of s.split(',')) { const m = p.match(/^(\d+)-(\d+)$/); if (m) for (let i = +m[1]; i <= +m[2]; i++) o.push(i); else o.push(+p); } return o; };
if (isMainThread) {
  const [out, tx, ss, lt, th] = process.argv.slice(2); if (!out) { console.error('usage'); process.exit(1); }
  try { os.setPriority(os.constants.priority.PRIORITY_LOW); } catch (e) {}
  const texts = fs.readFileSync(path.join(D, 'chiffres_k4_melanges.txt'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
  const outp = path.isAbsolute(out) ? out : path.join(D, out);
  const done = new Set(); if (fs.existsSync(outp)) for (const l of fs.readFileSync(outp, 'utf8').split('\n')) { if (!l) continue; try { const o = JSON.parse(l); done.add(o.set + '/' + o.text + '/' + o.lots); } catch (e) {} }
  const lots = lt.split(','); const jobs = [];
  for (const s of parseList(ss)) for (const t of parseList(tx)) if (!done.has(s + '/' + t + '/' + lots.join(','))) jobs.push({ set: s, text: t });
  const total = jobs.length + done.size; let fait = done.size; const nm = path.basename(outp).replace(/\.jsonl$/, '');
  const prog = () => fs.writeFileSync(path.join(D, 'avancement_' + nm + '.txt'), `${fait} ${total} ${nm}`.slice(0, 80) + '\n');
  prog(); const nth = Math.min(+(th || 3), 3); let next = 0, live = 0;
  const t0 = Date.now();
  const launch = () => { const w = new Worker(__filename, { workerData: { lots } }); live++;
    const feed = () => { if (next >= jobs.length) { w.postMessage(null); return; } const j = jobs[next++]; w.postMessage({ set: j.set, text: j.text, ct: texts[j.text] }); };
    w.on('message', m => { if (m.ready) { feed(); return; } fs.appendFileSync(outp, JSON.stringify({ set: m.set, text: m.text, lots: lots.join(','), ms: m.ms, res: m.res }) + '\n'); fait++; prog();
      console.log(`${fait}/${total} set ${m.set} text ${m.text} ${m.ms} ms`); feed(); });
    w.on('exit', () => { live--; if (!live) console.log('termine', Date.now() - t0, 'ms'); }); };
  for (let i = 0; i < Math.min(nth, jobs.length || 1); i++) launch();
} else {
  const M = require('./moteur.js'); M.disp(); parentPort.postMessage({ ready: true });
  parentPort.on('message', j => { if (j === null) { process.exit(0); } const t = Date.now(); const res = M.run(j.ct, j.set, { lots: workerData.lots }); parentPort.postMessage({ set: j.set, text: j.text, ms: Date.now() - t, res }); });
}
