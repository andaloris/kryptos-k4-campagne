// W9-D : agrege res/*.txt (sorties des tranches d1.exe / d2.exe) : coincidences par texte, rang de K4, meilleurs clairs, alertes.
// Lancer : node agreg.js > agreg_out.txt
'use strict';
const fs = require('fs');
const files = fs.readdirSync('res').filter(f => /^d[12].*\.txt$/.test(f) && !/prog/.test(f)).sort();
const groups = {};
for (const f of files) {
  const m = f.match(/^(d1_base|d1_delta|d2a_base|d2b_base|d2c_base|d2c_delta)_\d+\.txt$/); if (!m) continue;
  (groups[m[1]] = groups[m[1]] || []).push(f);
}
const num = (s) => +s.split('=')[1];
const out = [];
for (const g of Object.keys(groups).sort()) {
  const T = {}; let nfin = 0, ntr = 0; const hits = [];
  for (const f of groups[g]) {
    ntr++; const L = fs.readFileSync('res/' + f, 'latin1').split(/\r?\n/);
    if (L[L.length - 2] === '#FIN' || L[L.length - 1] === '#FIN') nfin++;
    for (const l of L) {
      if (l.startsWith('TEXT\t')) {
        const a = l.split('\t'); const t = T[a[1]] = T[a[1]] || { ex: 0, one: 0, nt: 0, bug: 0 };
        t.ex += num(a[2]); t.one += num(a[3]); t.nt += num(a[4]); t.bug += num(a[5]);
      } else if (l.startsWith('HIT\t')) {
        const a = l.split('\t'); const o = { text: a[1], line: l };
        for (const x of a) { if (x.startsWith('avg=')) o.avg = x.slice(4).replace(',', '.'); if (x.startsWith('nq=')) o.nq = +x.slice(3); if (x.startsWith('kind')) o.kind = x; if (x.startsWith('fixed=')) o.fixed = +x.slice(6); }
        o.avgn = o.avg === 'NA' ? -99 : +o.avg; hits.push(o);
      }
    }
  }
  out.push(`## ${g} : ${nfin}/${ntr} tranches terminees`);
  const names = Object.keys(T); const k4 = T['K4'];
  if (!k4) { out.push('(pas de K4)'); continue; }
  const sh = names.filter(n => n !== 'K4');
  const stat = (key) => { const v = sh.map(n => T[n][key]); const mean = v.reduce((a, b) => a + b, 0) / v.length; const rank = 1 + v.filter(x => x > k4[key]).length; return `K4=${k4[key]}  melanges ${v.length}: moy ${mean.toFixed(1)} min ${Math.min(...v)} max ${Math.max(...v)}  rang K4 ${rank}/${v.length + 1}`; };
  out.push('exactes distinctes (24/24, >=4 verif.) : ' + stat('ex'));
  out.push('a une erreur distinctes (23/24, >=4 verif.) : ' + stat('one'));
  out.push('non testables exactes : K4=' + k4.nt + ' ; bugs : ' + names.reduce((a, n) => a + T[n].bug, 0));
  // meilleurs clairs
  const good = (o) => o.nq >= 8;
  const byText = {}; for (const h of hits) if (good(h)) { if (!byText[h.text] || h.avgn > byText[h.text].avgn) byText[h.text] = h; }
  const k4best = byText['K4']; const shBest = sh.map(n => byText[n] ? byText[n].avgn : -99);
  out.push('meilleur clair note (nq>=8) : K4=' + (k4best ? k4best.avg + ' (nq ' + k4best.nq + ', ' + k4best.kind + ')' : 'aucun') + ' ; melanges: max ' + Math.max(...shBest).toFixed(2));
  const alerts = hits.filter(h => h.nq >= 20 && h.avgn > -4.8 && h.kind === 'kind0');
  const alerts1 = hits.filter(h => h.nq >= 20 && h.avgn > -4.8 && h.kind === 'kind1');
  const cur = hits.filter(h => h.nq >= 8 && h.avgn > -5.5);
  out.push(`ALERTES 24/24 : ${alerts.length} (dont K4 : ${alerts.filter(h => h.text === 'K4').length}) ; a une erreur : ${alerts1.length} (K4 : ${alerts1.filter(h => h.text === 'K4').length}) ; curiosites (avg>-5.5) : ${cur.length} (K4 : ${cur.filter(h => h.text === 'K4').length})`);
  for (const h of hits.filter(h => h.text === 'K4' && h.nq >= 8).sort((a, b) => b.avgn - a.avgn).slice(0, 3)) out.push('  K4 top : ' + h.line.slice(0, 400));
  for (const h of alerts.concat(alerts1).slice(0, 5)) out.push('  ALERTE ligne : ' + h.line.slice(0, 400));
  out.push('');
}
console.log(out.join('\n'));
