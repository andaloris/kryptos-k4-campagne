// W25-B lectures25.js : meilleures lectures directes (hors mots connus, >= 30 fenetres de 4 lettres, quadgrammes) par lot : K4 contre le meilleur melange. ALERTE si note K4 > -5.2 ET > meilleur melange + 0.3.
// Lit res/<tag>_<lot>_hits.tsv (systemes coherents a v>=6 avec lecture) ; colonnes : texte, flux, c, v, systeme, fen, note, fen_strict, note_strict, connues, [DEG], lecture. Utilise la colonne "note" (fenetres hors lettres connues, >= 30) ; "note_strict" en sus.
// Usage : node work/W25-B/lectures25.js <tag> <sortie> [lots...]
'use strict'; const fs = require('fs'), path = require('path'); const D = __dirname; const tag = process.argv[2], outf = process.argv[3];
const lots = process.argv.length > 4 ? process.argv.slice(4) : ['AAA', 'AAR', 'AAG', 'ARR', 'ARG', 'AGG', 'RRR', 'RRG']; const out = ['# lectures25 ' + tag + ' : lot, nb hits lus K4, meilleure note K4 (fen), meilleure note melange (texte), ecart, ALERTE ?'];
for (const lot of lots) { const f = path.join(D, 'res', tag + '_' + lot + '_hits.tsv'); if (!fs.existsSync(f)) continue;
  let bk = -99, bkl = '', bm = -99, bmt = '', nk = 0;
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { const c = l.split('\t'); if (c.length < 12) continue; const note = parseFloat(c[6]); if (isNaN(note) || +c[5] < 30) continue;
    if (c[0] === 'K4') { nk++; if (note > bk) { bk = note; bkl = c[4] + ' ' + c[1] + ' c=' + c[2]; } } else if (note > bm) { bm = note; bmt = c[0]; } }
  const al = bk > -5.2 && bk > bm + 0.3; out.push([lot, nk, bk === -99 ? '-' : bk.toFixed(2), bm === -99 ? '-' : bm.toFixed(2) + ' (' + bmt + ')', bk === -99 ? '-' : (bk - bm).toFixed(2), al ? 'ALERTE ' + bkl : 'non'].join('\t')); }
fs.writeFileSync(outf, out.join('\n') + '\n'); console.log(out.join('\n'));
