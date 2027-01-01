// W4-G : resume les fichiers produits par gpuanneal2 et ecrit le resume sur le disque.
// Usage : node resume.js            (depuis work/W4-G)
// Lit   : calib_a.txt (etalonnage, une ligne par controle), runK4/gpu_results.txt (passe K4, une ligne par configuration).
// Ecrit : calib_resume.txt, k4_resume.txt ; affiche les memes textes.
const fs = require('fs');
const path = require('path');
const here = __dirname;
function lire(f) { const p = path.join(here, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split(/\r?\n/).filter(l => l.trim()) : []; }
const maintenant = new Date().toLocaleString('fr-FR');

// ---- etalonnage ----
{
  const L = lire('calib_a.txt').map(l => l.split('\t'));
  const g = {};
  for (const f of L) {
    const m = /w(\d+)_i(\d)_k/.exec(f[0]); if (!m) continue;
    const k = m[1] + ' ' + (m[2] === '0' ? 'direct ' : 'inverse');
    g[k] = g[k] || { n: 0, ok: 0, exact: 0, x4: 0 };
    g[k].n++;
    if (f[1].startsWith('TROUVE')) { g[k].ok++; if (f[1] === 'TROUVE_EXACT') g[k].exact++; if (f[2] !== 'x1') g[k].x4++; }
  }
  const out = ['Etalonnage du recuit GPU par controles a solution connue (calib_a.txt), releve du ' + maintenant,
    'Budget : 32 768 chaines x 24 000 pas, puis x4 en cas d\'echec. "detectes" = solution retrouvee (cle juste, note anglaise) ;',
    '"ordre exact" = l\'ordre des colonnes aussi ; "x4" = il a fallu le budget quadruple.', '',
    'largeur mode     detectes  ordre exact  x4'];
  let tot = 0, ok = 0;
  for (const k of Object.keys(g)) {
    const v = g[k]; tot += v.n; ok += v.ok;
    out.push(k.padEnd(16) + ' ' + (v.ok + '/' + v.n).padEnd(9) + ' ' + String(v.exact).padEnd(12) + ' ' + v.x4);
  }
  out.push('', 'Total : ' + ok + '/' + tot + ' detectes.');
  const bad = L.filter(f => !f[1].startsWith('TROUVE'));
  out.push('Rates : ' + bad.length);
  for (const f of bad) out.push('  ' + f.slice(0, 6).join(' | '));
  fs.writeFileSync(path.join(here, 'calib_resume.txt'), out.join('\n') + '\n');
  console.log(out.join('\n'));
}

// ---- passe K4 ----
{
  const L = lire('runK4/gpu_results.txt').map(l => l.split('\t')).filter(f => f.length >= 5);
  // colonnes : id, note, lettres connues incoherentes, moyenne par quadgramme, drapeau, cle, ordre, clair
  const g = {}; const signales = [];
  for (const f of L) {
    const m = /^w(\d+)_i(\d)_/.exec(f[0]); if (!m) continue;
    const k = m[1] + ' ' + (m[2] === '0' ? 'direct ' : 'inverse');
    const note = parseFloat(f[1]), mism = parseInt(f[2], 10), avg = parseFloat(f[3]);
    g[k] = g[k] || { n: 0, best: -1e9, bestId: '', sans: 0 };
    g[k].n++; if (note > g[k].best) { g[k].best = note; g[k].bestId = f[0]; }
    if (mism === 0) g[k].sans++;
    if (note > -440 || (mism === 0 && avg > -5.2) || f[4] === 'CANDIDAT') signales.push(f);
  }
  const out = ['', 'Passe K4 sur carte graphique (runK4/gpu_results.txt), releve du ' + maintenant,
    'Reperes : une solution anglaise note entre -420 et -380 ; le bruit est vers -500 et en dessous.',
    'Signale = note > -440, ou aucune lettre connue incoherente avec une moyenne > -5,2.', '',
    'largeur mode     configurations  meilleure note  (configuration)            sans incoherence'];
  let tot = 0;
  for (const k of Object.keys(g)) {
    const v = g[k]; tot += v.n;
    out.push(k.padEnd(16) + ' ' + (v.n + '/256').padEnd(15) + ' ' + v.best.toFixed(1).padEnd(15) + ' ' + v.bestId.padEnd(26) + ' ' + v.sans);
  }
  out.push('', 'Total : ' + tot + ' configurations faites sur 4 864.');
  out.push('SIGNALES : ' + signales.length);
  for (const f of signales) out.push('  ' + f.join(' | '));
  fs.writeFileSync(path.join(here, 'k4_resume.txt'), out.join('\n') + '\n');
  console.log(out.join('\n'));
}
