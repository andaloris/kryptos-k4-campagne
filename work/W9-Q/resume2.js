// W9-Q resume2.js : résume la partie 2 (dico_cnt_0_21.tsv, dico_cand_0_21.tsv, qiv_cnt_0_21.tsv, qiv_cand_0_21.tsv).
// Lancer : node work/W9-Q/resume2.js -> work/W9-Q/resume2.txt
// Pour chaque flux et p : vérifications (jeu de base), cohérents K4 (base ; somme 27 jeux), mélanges (moyenne, max, rang de K4).
// Candidats à >= 3 vérifications : meilleure note de clair fixé, K4 contre mélanges.
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname;
const FL = ['QIII-D', 'QIII-S', 'QI-std-D', 'QI-std-S', 'QI-KRY-D', 'QI-KRY-S', 'QII-std-D', 'QII-std-S', 'QII-KRY-D', 'QII-KRY-S'];
const rl = f => fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(x => x).map(l => l.split('\t'));
const out = []; const log = s => out.push(s);
// comptes
const cnt = {}; // key f|p -> {chk, base[21], all[21]}
for (const l of rl('dico_cnt_0_21.tsv')) {
  const [f, p, j, c, ch, n] = l.map(Number); const k = f + '|' + p;
  const o = cnt[k] = cnt[k] || { chk: 0, base: Array(21).fill(0), all: Array(21).fill(0), allChk3: Array(21).fill(0) };
  if (j === 0) { o.chk = ch; o.base[c] += n; } o.all[c] += n; if (ch >= 3) o.allChk3[c] += n;
}
const rank = (arr) => 1 + arr.slice(1).filter(x => x > arr[0]).length; // rang de K4 (1 = le plus grand)
log('PARTIE 2 (alphabets mots-cles, ' + 'alph.txt) : coherents par flux et periode. Colonnes : p verifs(base) | K4 base / melanges base moyenne max | K4 27 jeux (verifs>=3) / melanges moyenne max, rang');
let totSys = 0;
for (let f = 0; f < 10; f++) {
  log('== ' + FL[f]);
  for (let p = 1; p <= 52; p++) {
    const o = cnt[f + '|' + p]; if (!o) continue;
    const sb = o.base.slice(1), s3 = o.allChk3.slice(1);
    const mb = sb.reduce((a, b) => a + b, 0) / 20, m3 = s3.reduce((a, b) => a + b, 0) / 20;
    if (o.chk < 1) continue;
    log(p + '\t' + o.chk + '\t| ' + o.base[0] + ' / ' + mb.toFixed(2) + ' ' + Math.max(...sb) + '\t| ' + o.allChk3[0] + ' / ' + m3.toFixed(2) + ' ' + Math.max(...s3) + ' rang ' + rank(o.allChk3) + '/21');
  }
}
// candidats
const best = {}; let nK4 = 0; const k4lines = [];
for (const l of rl('dico_cand_0_21.tsv')) {
  const f = +l[0], p = +l[1], j = +l[2], c = +l[3], sc = +l[6], nfix = +l[8];
  if (c === 0) { nK4++; k4lines.push(l); }
  const k = c; if (!best[k] || sc > best[k][0]) best[k] = [sc, l.join(' ')];
}
log('');
log('Candidats coherents a >= 3 verifications (27 jeux, 10 flux, p 1-52) : K4 ' + nK4);
const bs = []; for (let c = 1; c <= 20; c++) bs.push(best[c] ? best[c][0] : -99);
log('Meilleure note de clair fixe (>= 8 quadgrammes hors lettres connues) : K4 ' + (best[0] ? best[0][0] : '-') + ' ; melanges ' + Math.min(...bs).toFixed(2) + ' a ' + Math.max(...bs).toFixed(2));
log('K4 meilleur : ' + (best[0] ? best[0][1] : '-'));
k4lines.sort((a, b) => +b[6] - +a[6]);
log('K4, 10 meilleurs (flux p jeu chiffre verifs alphabet note nq nfix clair) :');
for (const l of k4lines.slice(0, 10)) log('  ' + FL[+l[0]] + ' ' + l.slice(1).join(' '));
// alerte partielle
const al = k4lines.filter(l => +l[8] >= 40 && +l[6] > -5.2);
log('Alerte partielle (>= 40 lettres fixees hors connues et note > -5,2) : ' + al.length);
// QIV
if (fs.existsSync(path.join(D, 'qiv_cnt_0_21.tsv'))) {
  log(''); log('QIV (deux mots-cles) : couples coherents par forme et p (jeux 0, 25, 26 ; verifs >= 6) : K4 / melanges moyenne max');
  const q = {};
  for (const l of rl('qiv_cnt_0_21.tsv')) { const [fo, p, j, c, m, n] = l.map(Number); const k = fo + '|' + p + '|' + j; const o = q[k] = q[k] || { m, v: Array(21).fill(0) }; o.v[c] += n; }
  for (const k of Object.keys(q).sort((a, b) => { const x = a.split('|').map(Number), y = b.split('|').map(Number); return x[0] - y[0] || x[2] - y[2] || x[1] - y[1]; })) {
    const o = q[k], s = o.v.slice(1); const [fo, p, j] = k.split('|');
    log((fo === '0' ? 'D' : 'S') + ' p' + p + ' jeu' + j + ' verifs ' + o.m + ' : ' + o.v[0] + ' / ' + (s.reduce((a, b) => a + b, 0) / 20).toFixed(2) + ' ' + Math.max(...s));
  }
  const qb = {}; const qk = [];
  for (const l of rl('qiv_cand_0_21.tsv')) { const c = +l[3], sc = +l[7]; if (c === 0) qk.push(l); if (qb[c] === undefined || sc > qb[c]) qb[c] = sc; }
  const qs = []; for (let c = 1; c <= 20; c++) qs.push(qb[c] === undefined ? -99 : qb[c]);
  log('QIV meilleure note de clair fixe : K4 ' + (qb[0] === undefined ? '-' : qb[0]) + ' ; melanges ' + Math.min(...qs) + ' a ' + Math.max(...qs) + ' ; K4 couples ' + qk.length);
  qk.sort((a, b) => +b[7] - +a[7]); for (const l of qk.slice(0, 5)) log('  ' + l.join(' '));
}
fs.writeFileSync(path.join(D, 'resume2.txt'), out.join('\n') + '\n');
console.log(out.filter(l => !/^\d/.test(l)).join('\n'));
