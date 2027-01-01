'use strict';
// distinct28.js (W28-A, reprise 26/12) : lots c3 et p2a, texte K4 (ou temoin) seul : (1) cellules DISTINCTES coherentes, separees en « jeu 0 » (donc coherentes dans les 24 jeux) et « nouvelles »
//   (coherentes sur 1 ou 2 jeux retires et pas au jeu 0), avec leur v ; (2) lecture directe hors mots connus de TOUTES les cellules coherentes au jeu 0 (masque inverse D -> lettre claire,
//   relu aux positions i >= L dont la valeur D est dans l'image ; fenetres de 4 lettres lues avec au moins une position hors mots connus ; note si au moins 30 fenetres).
//   Utilise evalText / catalogue de dlots28.js (memes definitions de D). Controle : les comptes par jeu redonnent <lot>_jeux.tsv.
// Usage : node distinct28.js <c3|p2a> <K4 | temoin id de res/temoins28.json>     Sortie : res/distinct28_<lot>_<id>.txt
const fs = require('fs'), path = require('path'), os = require('os');
const X = require('./lib21.js'), D8 = require('./dlots28.js'), C = require('./cells21.js');
try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
const [lot, who] = process.argv.slice(2);
const W = who === 'K4' ? null : JSON.parse(fs.readFileSync(path.join(__dirname, 'res', 'temoins28.json'), 'utf8')).find((w) => w.id === who);
const text = who === 'K4' ? X.K4 : W.text;
const TAB = [X.STD, X.KA]; const pos = D8.pos, pc = D8.pc, f0 = D8.f0;
const known = new Uint8Array(97); for (const q of X.CRIB_POS) known[q] = 1;
const wins = D8.catalogue(lot); const res = new Int32Array(5), D = new Int32Array(24);
let cells = 0, base = 0, new1 = 0, new2 = 0; const hb = new Array(26).fill(0), hn = new Array(26).fill(0); const perJ = new Array(25).fill(0);
let maxWin = 0, nRead = 0, best = -99, bestInfo = '';
const Ds = new Int32Array(97), inv = new Int32Array(26), rd = new Array(97);
for (let w = 0; w < wins.length; w++) for (let A = 0; A < 2; A++) {
  const ti = X.idxText(wins[w], A), Ci = X.idxText(text, A);
  for (let L = 1; L <= 96; L++) for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
    cells++; const f = f0[L];
    const dval = (i) => { let d = Ci[i] + s1 * Ci[i - L] + s2 * ti[i]; if (lot === 'p2a') d += s1 * s2 * ti[i - L]; return ((d % 26) + 26) % 26; };
    for (let e = f; e < 24; e++) D[e] = dval(pos[e]);
    D8.evalText(D, f, res, 0);
    if (res[0] < 0) {
      const js = []; if (res[1] >= 0) js.push([res[1] + 1, res[2]]); if (res[3] >= 0) js.push([res[3] + 1, res[4]]);
      if (js.length) { if (js.length === 1) new1++; else new2++; hn[Math.max(...js.map((x) => x[1]))]++; for (const x of js) perJ[x[0]]++; }
      continue;
    }
    base++; hb[res[0]]++;
    // lecture directe
    inv.fill(-1); for (let e = f; e < 24; e++) inv[D[e]] = pc[e];
    let n = 0, sum = 0;
    for (let i = 0; i < 97; i++) { if (i < L) { rd[i] = '.'; continue; } const p = inv[dval(i)]; rd[i] = p >= 0 ? String.fromCharCode(65 + p) : '.'; }
    for (let q = 0; q + 4 <= 97; q++) { if (rd[q] === '.' || rd[q + 1] === '.' || rd[q + 2] === '.' || rd[q + 3] === '.') continue; if (known[q] && known[q + 1] && known[q + 2] && known[q + 3]) continue; n++; }
    if (n > maxWin) maxWin = n;
    if (n >= 30) { nRead++; const sc = C.scoreRead(rd.join('')); if (sc.mean > best) { best = sc.mean; bestInfo = [w, L, s1, s2, A, sc.n, rd.join('')].join(' '); } }
  }
}
const h = (a) => a.map((x, v) => (x ? v + ':' + x : '')).filter(Boolean).join(' ');
const out = 'distinct28 ' + lot + ' ' + who + ' ' + new Date().toString() + '\ncellules ' + cells + '\ncoherentes au jeu 0 (portees par les 25 jeux) : ' + base + ' ; histogramme v : ' + h(hb)
  + '\nnouvelles (coherentes seulement sur des jeux retires) : ' + (new1 + new2) + ' distinctes, dont portees par 1 jeu ' + new1 + ', par 2 jeux ' + new2 + ' ; histogramme du plus grand v : ' + h(hn)
  + '\nnouvelles par jeu (1..24) : ' + perJ.slice(1).join(',') + '\nlecture directe des ' + base + ' cellules du jeu 0 : maximum de fenetres lues ' + maxWin + ' ; cellules a >= 30 fenetres ' + nRead + (nRead ? ' ; meilleure note ' + best.toFixed(2) + ' : ' + bestInfo : '') + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'distinct28_' + lot + '_' + who + '.txt'), out); console.log(out);
