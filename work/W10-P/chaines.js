// W10-P chaines.js : verifications d autocle par le clair, retard L, par jeu (27 jeux de ../W9-Q/jeux.txt).
//   Noeuds = indices de clair 0..97. Lien i : (i-L, i) existe si le chiffre a l indice i existe et i >= L.
//   Les delta-jeux decalent l indice des positions >= 63 (idx = pos + delta) ; les indices sans chiffre (34 .. 62+delta') n ont pas de lien.
//   verifications = lettres connues d une composante - 1, sommees.
// Lancer : node chaines.js     Lit : ../W9-Q/jeux.txt     Ecrit : chaines.txt
'use strict';
const fs = require('fs');
const js = fs.readFileSync(__dirname + '/../W9-Q/jeux.txt', 'utf8').trim().split(/\r?\n/);
const out = [];
for (const l of js) {
  const f = l.split('\t'); const t = f[2].split(' ').map(x => x.split(':').map((v, i) => i == 1 ? v : +v));
  const avail = new Array(98).fill(false); const delta = t.length && f[0] == '25' ? -1 : f[0] == '26' ? 1 : 0;
  for (let pos = 0; pos < 97; pos++) { if (delta === 0 || pos <= 33) avail[pos] = true; else if (pos >= 63) avail[pos + delta] = true; }
  const row = [];
  for (let L = 1; L <= 52; L++) {
    const par = [...Array(98).keys()]; const find = x => par[x] == x ? x : (par[x] = find(par[x]));
    for (let i = L; i < 98; i++) if (avail[i]) par[find(i)] = find(i - L);
    const cnt = {}; for (const u of t) { const r = find(u[0]); cnt[r] = (cnt[r] || 0) + 1; }
    let chk = 0; for (const r in cnt) chk += cnt[r] - 1;
    row.push(L + ':' + chk);
  }
  out.push(f[0] + '\t' + row.join(' '));
}
fs.writeFileSync(__dirname + '/chaines.txt', out.join('\n') + '\n');
for (const i of [0, 25, 26]) console.log(out[i].split('\t')[1].split(' ').filter(x => [10, 11, 12, 30, 31, 32, 33, 49, 50, 51, 52].includes(+x.split(':')[0])).join(' '));
