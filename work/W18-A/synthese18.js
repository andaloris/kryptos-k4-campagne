// synthese18.js -- W18-A : synthese des resumes (res/ jeu de base, res_rem/ 24 jeux a une lettre retiree). Usage : node synthese18.js > synthese.txt
const fs = require('fs'), path = require('path');
function parse(f) { const s = fs.readFileSync(f, 'utf8'); const o = {}; let m;
  m = s.match(/cellules (\d+) ; testables (\d+)/); o.cells = +m[1]; o.test = +m[2];
  m = s.match(/K4 coherent (\d+) \(dont testables (\d+), v>=6 testables (\d+)\) ; melanges coherents min-moy-max (\d+)-([\d.]+)-(\d+) ; rang K4 (\d+)/); o.k4 = +m[1]; o.k4t = +m[2]; o.v6 = +m[3]; o.shmean = +m[5]; o.shmax = +m[6]; o.rank = +m[7];
  m = s.match(/histogramme v \(K4 coherent TESTABLE\) : (.*)/); o.hT = m[1]; let mx = -1; for (const p of m[1].split(' ')) if (p) mx = Math.max(mx, +p.split(':')[0]); o.vmaxT = mx;
  m = s.match(/ALERTES \(K4 coherent, v>=8, aucun melange\) : (\d+)/); o.alert = +m[1];
  m = s.match(/lecture directe : cellules K4 testables lues \(>=30 fenetres\) : (\d+) sur (\d+)/); o.read = +m[1]; o.readOf = +m[2]; m = s.match(/meilleur score K4 (\S+)/); o.readBest = m[1];
  o.low = /ATTENTION/.test(s); const lo = s.match(/rang equitable leave-one-out : K4 (\d+), melanges (\d+)-([\d.]+)-(\d+) ; rang (\d+)/); o.loo = lo ? lo.slice(1).join(' ') : ''; return o; }
const out = ['lot\tjeu\tcellules\ttestables\tK4 coherent\tK4 coh. testables\tv>=6 testables\tv max (testables)\talertes\tmelanges moy\tmelanges max\trang K4\tlectures>=30 fenetres\tmeilleur score\tLOO K4 / mel min-moy-max / rang\tattention e<4'];
const names = fs.readdirSync('res').filter(f => f.endsWith('_resume.txt')).map(f => f.replace('_resume.txt', '')).sort();
for (const n of names) { const o = parse(path.join('res', n + '_resume.txt')); out.push([n, 'base', o.cells, o.test, o.k4, o.k4t, o.v6, o.vmaxT, o.alert, o.shmean, o.shmax, o.rank, o.read + '/' + o.readOf, o.readBest, o.loo, o.low].join('\t')); }
out.push(''); out.push('JEUX A UNE LETTRE RETIREE : somme sur les 24 jeux (K4 coherent testable ; v max atteint ; alertes ; jeux avec texte a moins de 4 aretes)');
const lots = {}; if (fs.existsSync('res_rem')) for (const f of fs.readdirSync('res_rem').filter(f => f.endsWith('_resume.txt'))) { const m = f.match(/^(.*)_r(\d+)_resume\.txt$/); const o = parse(path.join('res_rem', f)); (lots[m[1]] = lots[m[1]] || []).push(o); }
out.push('lot\tjeux\tK4 coherent (somme)\tK4 coh. testables (somme)\tv>=6 testables (somme)\tv max testables\talertes (somme)\tmax melanges moy.\tjeux a attention'); 
for (const n of Object.keys(lots).sort()) { const a = lots[n]; out.push([n, a.length, a.reduce((s, o) => s + o.k4, 0), a.reduce((s, o) => s + o.k4t, 0), a.reduce((s, o) => s + o.v6, 0), Math.max(...a.map(o => o.vmaxT)), a.reduce((s, o) => s + o.alert, 0), Math.max(...a.map(o => o.shmean)).toFixed(1), a.filter(o => o.low).length].join('\t')); }
console.log(out.join('\n'));
