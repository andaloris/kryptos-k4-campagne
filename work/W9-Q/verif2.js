// W9-Q verif2.js : vérifie que dico.exe retrouve les témoins plantés de la partie 2 (temoins_p2.txt).
// Lancer : node work/W9-Q/verif2.js  -> work/W9-Q/verif2.txt
// Témoin retrouvé : une ligne candidate (jeu de base, bon flux, bon p) dont le clair partiel est exact partout où il
// est fixé, avec l'alphabet planté (mot du témoin). Pour p à moins de 3 vérifications : le compte de cohérents > 0.
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname;
const T = fs.readFileSync(path.join(D, 'temoins_p2.txt'), 'utf8').trim().split(/\r?\n/).map(l => l.split('\t'));
const rd = f => fs.existsSync(path.join(D, f)) ? fs.readFileSync(path.join(D, f), 'utf8').trim().split(/\r?\n/).map(l => l.split('\t')) : [];
const cand = rd('dico_cand_0_30_temoins_p2.tsv'), cnt = rd('dico_cnt_0_30_temoins_p2.tsv'), qc = rd('qiv_cand_30_35_temoins_p2.tsv');
const al = new Map(fs.readFileSync(path.join(D, 'alph.txt'), 'utf8').trim().split(/\r?\n/).map(l => { const t = l.split('\t'); return [t[2], t[0] + '/' + t[1]]; }));
function flux(t) { if (t[1] === 'QIII') return t[2] === 'D' ? 0 : 1; const b = t[1] === 'QI' ? 2 : 6; return b + (t[3] === 'KRY' ? 2 : 0) + (t[2] === 'S' ? 1 : 0); }
const out = []; let ok = 0, n = 0;
T.forEach((t, ci) => {
  const p = t[4], P = t[6]; n++;
  const agree = s => { for (let i = 0; i < 97; i++) if (s[i] !== '.' && s[i] !== P[i]) return false; return true; };
  if (t[1] === 'QIV') {
    const [A, B] = t[7].split('|'); const wa = al.get(A), wb = al.get(B);
    const hit = qc.filter(l => +l[3] === ci && l[1] === p && l[2] === '0' && +l[0] === (t[2] === 'D' ? 0 : 1) && l[5] === wa && l[6] === wb && agree(l[10]));
    out.push(t[0] + '\t' + (hit.length ? 'RETROUVE' : 'manque') + '\t' + wa + '|' + wb); if (hit.length) ok++; return;
  }
  const f = flux(t), w = al.get(t[7]);
  const c = cnt.find(l => +l[0] === f && l[1] === p && l[2] === '0' && +l[3] === ci);
  const checks = c ? +c[4] : -1;
  let found;
  if (checks >= 3) found = cand.some(l => +l[0] === f && l[1] === p && l[2] === '0' && +l[3] === ci && l[5] === w && agree(l[9]));
  else found = c && +c[5] > 0;
  out.push(t[0] + '\tflux ' + f + '\tverifs ' + checks + '\t' + (found ? 'RETROUVE' : 'manque') + '\t' + w + (c ? '\tcoherents ' + c[5] : ''));
  if (found) ok++;
});
out.push('retrouves ' + ok + '/' + n);
fs.writeFileSync(path.join(D, 'verif2.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
