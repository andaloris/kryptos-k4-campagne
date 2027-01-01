// work/W24-V/w24c_tem_verdict.js : session principale, vague 24. Passe chaque temoin de w24c_temoins.js dans
// verif_w24c.js (son lot, son delta) et cherche la cellule plantee dans la liste des cellules coherentes du temoin
// (configuration = classe du g plante, lue dans le fichier de classes ; flux, signes, tableau).
// Usage : node work/W24-V/w24c_tem_verdict.js   Sortie : work/W24-V/w24c_tem_verdict.txt
'use strict';
const fs = require('fs'), cp = require('child_process'), W = JSON.parse(fs.readFileSync('work/W24-V/w24c_tem_secrets.json', 'utf8')); let out = 'temoin\tlot\tdelta\tg plante\tconfiguration\tverdict\tligne\n';
for (const w of W) { const pre = 'work/W24-V/w24c_tem_' + w.id;
  cp.execFileSync('node', ['work/W24-V/verif_w24c.js', String(w.delta), w.lot, pre, pre + '.txt'], { env: Object.assign({}, process.env, { W24C_SEUIL: '1', W24C_CLASSES: '1' }), stdio: 'ignore' });
  const fam = w.L2 ? 'ACAC' : 'AC', lags = w.L2 ? w.L + ':' + w.L2 : String(w.L), cl = fs.readFileSync(pre + '_classes_' + fam + '_d' + w.delta + '.tsv', 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[0] === fam && f[1] === lags && +f[2] === w.g);
  const conf = lags + ':' + cl[3], fl = !w.flux ? '-' : w.flux.RK !== undefined ? String(w.flux.RK) : w.flux.GR ? '|' + w.flux.GR[0] + '/' + w.flux.GR[1] : '|' + w.flux.PG[0] + ':' + w.flux.PG[1];
  const L = fs.readFileSync(pre + '_' + w.lot + '_d' + w.delta + '_k4v4.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim()).slice(1).map(l => l.split('\t'));
  const okF = s => fl === '-' ? s === '-' : fl[0] === '|' ? s.endsWith(fl) : s === fl;
  const hit = L.find(f => +f[7] === w.tab && (w.place === 'P' ? f[3] === conf && okF(f[4]) && f[5] === (w.L2 ? w.sAC + '/' + w.sAC2 : String(w.sAC)) && (fl === '-' || +f[6] === w.sS) : okF(f[3]) && f[4] === conf && +f[5] === w.sS && +f[6] === w.sAC));
  out += [w.id, w.lot, w.delta, w.g, conf, hit ? 'RETROUVE a ' + hit[8] + ' verifications' : 'ABSENT', hit ? hit.join(' ') : '(' + L.length + ' cellules listees)'].join('\t') + '\n'; }
fs.writeFileSync('work/W24-V/w24c_tem_verdict.txt', out); process.stdout.write(out);
