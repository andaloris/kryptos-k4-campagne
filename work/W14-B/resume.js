// W14-B resume.js : resume les sorties de balayage.js. Lancement : node resume.js <sortie_resume.txt> <fichier1.jsonl> [fichier2.jsonl ...]
// Pour chaque jeu, lot, classe (0 = dispositions de E33, 1 = retournees/B8) : comptes bruts de K4 par nombre de verifications v, etendue des melanges
// (nombre de systemes a v>=4, 6, 8), rang de K4 (1 = le plus), meilleur de E33, lectures directes B6. Date : 2026-12-18
'use strict';
const fs = require('fs'), path = require('path');
const out = process.argv[2], files = process.argv.slice(3); const rec = {};
for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const o = JSON.parse(l); (rec[o.set] = rec[o.set] || {})[o.text] = o.res; }
const L = [];
const ge = (h, v) => { let s = 0; for (let i = v; i < h.length; i++) s += h[i]; return s; };
for (const set of Object.keys(rec).map(Number).sort((a, b) => a - b)) {
  const T = rec[set]; const k4 = T[0]; if (!k4) continue; const nsh = Object.keys(T).length - 1;
  L.push(`=== jeu ${set} : K4 + ${nsh} melanges ===`);
  for (const lot of ['B4', 'B5', 'B6', 'B7']) { if (!k4[lot] || (set > 24 && lot !== 'B6' )) continue;
    for (const cls of [0, 1]) { const h = k4[lot][cls].hist; const row = []; for (let v = 3; v <= 25; v++) if (h[v]) row.push(`${v}:${h[v]}`);
      let s = `${lot} cl${cls} K4 par v [${row.join(' ')}]`;
      for (const th of [4, 6, 8]) { const kk = ge(h, th); const sh = []; for (const t of Object.keys(T)) if (+t) sh.push(ge(T[t][lot][cls].hist, th)); const mn = Math.min(...sh), mx = Math.max(...sh), rg = 1 + sh.filter(x => x > kk).length;
        s += ` | v>=${th}: K4 ${kk}, melanges ${mn}-${mx}, rang ${rg}/${sh.length + 1}`; }
      if (lot === 'B4') { const hi = k4[lot][cls].histInj; s += ` | injectif K4: [${hi.map((x, i) => x && i >= 3 ? i + ':' + x : '').filter(Boolean).join(' ')}]`; }
      L.push(s); } }
  if (k4.E33) for (const cls of [0, 1]) { const b = k4.E33[cls].best; const sh = []; for (const t of Object.keys(T)) if (+t) sh.push(T[t].E33[cls].best.h);
    L.push(`E33 cl${cls} K4 meilleur ${b.h}/${b.cov} (${b.desc} flux ${b.sd}) ; n(h>=10) K4 ${k4.E33[cls].n10} ; melanges meilleur ${Math.min(...sh)}-${Math.max(...sh)} ; n(h>=10) melanges max ${Math.max(...Object.keys(T).filter(Number).map(t => T[t].E33[cls].n10))} ; coherents a cov>=6: ${ge(k4.E33[cls].hist, 6)}`); }
  if (k4.read) for (const cls of [0, 1]) { const r = k4.read[cls]; const sh = []; for (const t of Object.keys(T)) if (+t && T[t].read[cls].best) sh.push(T[t].read[cls].best.meanOut);
    const smax = sh.length ? Math.max(...sh) : null;
    L.push(`B6 lecture cl${cls} : K4 lectures ${r.nRead}, meilleure hors connus ${r.best ? r.best.meanOut.toFixed(2) + ' (q' + r.best.q + ' v' + r.best.v + ' nW' + r.best.nW + ' nOut' + r.best.nOut + ' ' + r.best.desc + ')' : '-'} ; melanges: ${sh.length} avec lecture, meilleure ${smax === null ? '-' : smax.toFixed(2)}`); }
}
fs.writeFileSync(out, L.join('\n') + '\n'); console.log(L.join('\n'));
