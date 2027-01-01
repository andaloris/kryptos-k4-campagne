// W9-Q resume_grand.js : résume la partie 2 sur la GRANDE liste (dico_cnt_<c>_<c+1>_grandk4.tsv, dico_cand_*,
// qiv_cnt_*, qiv_cand_*). Lancer : node work/W9-Q/resume_grand.js -> work/W9-Q/resume_grand.txt
// Par flux : nombre de systèmes cohérents à >= 4 vérifications (27 jeux, p 1-52) pour K4 et les 20 mélanges, rang de K4
// (1 = le plus grand) ; meilleure note de clair fixé (décodés à >= 4 vérifications). QIV : couples à >= 6 et >= 8 vérifications.
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname;
const FL = ['QIII-D', 'QIII-S', 'QI-std-D', 'QI-std-S', 'QI-KRY-D', 'QI-KRY-S', 'QII-std-D', 'QII-std-S', 'QII-KRY-D', 'QII-KRY-S'];
const rd = f => fs.existsSync(path.join(D, f)) ? fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(x => x).map(l => l.split('\t')) : null;
const cnt = FL.map(() => Array(21).fill(0)), best = FL.map(() => Array(21).fill(-99)), qc = [[Array(21).fill(0), Array(21).fill(0)], [Array(21).fill(0), Array(21).fill(0)]], qb = Array(21).fill(-99);
const done = [], doneQ = []; const top = [];
for (let c = 0; c <= 20; c++) {
  const a = rd('dico_cnt_' + c + '_' + (c + 1) + '_grandk4.tsv'); if (a) { done.push(c); for (const l of a) if (+l[4] >= 4) cnt[+l[0]][c] += +l[5]; }
  const b = rd('dico_cand_' + c + '_' + (c + 1) + '_grandk4.tsv'); if (b) for (const l of b) { const s = +l[6]; if (s > best[+l[0]][c]) best[+l[0]][c] = s; if (c === 0) top.push(l); }
  const q = rd('qiv_cnt_' + c + '_' + (c + 1) + '_grandk4.tsv'); if (q) { doneQ.push(c); for (const l of q) { const m = +l[4]; qc[+l[0]][0][c] += +l[5]; if (m >= 8) qc[+l[0]][1][c] += +l[5]; } }
  const qd = rd('qiv_cand_' + c + '_' + (c + 1) + '_grandk4.tsv'); if (qd) for (const l of qd) if (+l[7] > qb[c]) qb[c] = +l[7];
}
const sh = done.filter(c => c > 0), shq = doneQ.filter(c => c > 0);
const rank = (v, S) => 1 + S.filter(c => v[c] > v[0]).length;
const st = (v, S) => S.length ? (S.reduce((x, c) => x + v[c], 0) / S.length).toFixed(1) + ' (' + Math.min(...S.map(c => v[c])) + '-' + Math.max(...S.map(c => v[c])) + ')' : '-';
const out = ['Grande liste : chiffrés faits ' + done.length + '/21 (simple), ' + doneQ.length + '/21 (QIV)',
  'flux\tK4 coherents (>=4 verifs)\tmelanges moyenne (min-max)\trang K4\tmeilleur clair K4\tmelanges (min a max)'];
FL.forEach((f, i) => {
  const bs = sh.map(c => best[i][c]);
  out.push([f, cnt[i][0], st(cnt[i], sh), rank(cnt[i], sh) + '/' + (sh.length + 1), best[i][0].toFixed(2), bs.length ? Math.min(...bs).toFixed(2) + ' a ' + Math.max(...bs).toFixed(2) : '-'].join('\t'));
});
for (let fo = 0; fo < 2; fo++) for (let k = 0; k < 2; k++) out.push('QIV ' + (fo ? 'S' : 'D') + (k ? ' >=8 verifs' : ' >=6 verifs') + '\tK4 ' + qc[fo][k][0] + '\tmelanges ' + st(qc[fo][k], shq) + '\trang ' + rank(qc[fo][k], shq) + '/' + (shq.length + 1));
const qs = shq.map(c => qb[c]); out.push('QIV meilleur clair fixe (>= 8 verifs) : K4 ' + qb[0].toFixed(2) + ' ; melanges ' + (qs.length ? Math.min(...qs).toFixed(2) + ' a ' + Math.max(...qs).toFixed(2) : '-'));
top.sort((a, b) => +b[6] - +a[6]); out.push('K4, 5 meilleurs clairs fixes :'); for (const l of top.slice(0, 5)) out.push('  ' + FL[+l[0]] + ' ' + l.slice(1).join(' '));
fs.writeFileSync(path.join(D, 'resume_grand.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
