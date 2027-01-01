// W24-A analyse24.js : depouille les sorties de w24a (K4 + 20 melanges) selon les criteres du plan.
// Partie 2 : node work/W24-A/analyse24.js p2 <lot> <prefixe> <attendu v>=6 par texte (nombre)>  -> <prefixe>_analyse.txt
// Partie 1 : node work/W24-A/analyse24.js p1 <prefixe>                                               -> <prefixe>_analyse.txt
'use strict';
const fs = require('fs');
const mode = process.argv[2];
const out = [];
const rang = (k, mel) => { const sup = mel.filter(x => x > k).length, eg = mel.filter(x => x === k).length; return (sup + 1) + (eg ? '-' + (sup + 1 + eg) + ' (ex aequo ' + eg + ')' : '') + ' sur ' + (mel.length + 1); };
if (mode === 'p2') {
  const lot = process.argv[3], pre = process.argv[4], ex = process.argv[5] || '?';
  const cnt = {}; for (const l of fs.readFileSync(pre + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1)) { const f = l.split('\t'); if (f[1].startsWith('total')) continue; (cnt[f[0]] = cnt[f[0]] || new Array(24).fill(0))[+f[1]] = +f[2]; }
  const hits = fs.readFileSync(pre + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split('\t'));
  const texts = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')[0]);
  for (const t of texts) if (!cnt[t]) cnt[t] = new Array(24).fill(0);
  const mel = texts.filter(t => t !== 'K4');
  out.push('LOT ' + lot + ' : coherents par v (K4 | melanges min/moy/max | rang K4) ; attendu hasard v>=6 par texte (tableau) = ' + ex);
  for (let v = 4; v <= 23; v++) { const k = cnt['K4'][v], ms = mel.map(t => cnt[t][v]); if (k === 0 && ms.every(x => x === 0)) continue; out.push('v=' + v + '\t' + k + '\t' + Math.min(...ms) + '/' + (ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(2) + '/' + Math.max(...ms) + '\t' + rang(k, ms)); }
  const s6 = t => cnt[t].slice(6).reduce((a, b) => a + b, 0), s4 = t => cnt[t].slice(4).reduce((a, b) => a + b, 0);
  const m6 = mel.map(s6), m4 = mel.map(s4);
  out.push('v>=6 : K4 ' + s6('K4') + ' ; melanges ' + Math.min(...m6) + '/' + (m6.reduce((a, b) => a + b, 0) / m6.length).toFixed(2) + '/' + Math.max(...m6) + ' ; rang ' + rang(s6('K4'), m6));
  out.push('v>=4 : K4 ' + s4('K4') + ' ; melanges ' + Math.min(...m4) + '/' + (m4.reduce((a, b) => a + b, 0) / m4.length).toFixed(2) + '/' + Math.max(...m4) + ' ; rang ' + rang(s4('K4'), m4));
  const hi = [8, 10, 12].map(v => 'v>=' + v + ' K4 ' + cnt['K4'].slice(v).reduce((a, b) => a + b, 0) + ' / melanges ' + mel.map(t => cnt[t].slice(v).reduce((a, b) => a + b, 0)).join(',')); out.push(hi.join(' ; '));
  // lectures
  const best = {}; for (const h of hits) { const note = parseFloat(h[6]); const nw = +h[5]; if (isNaN(note) || nw < 30) continue; if (!(h[0] in best) || note > best[h[0]].note) best[h[0]] = { note, h }; }
  const mm = mel.filter(t => best[t]).map(t => best[t].note), bm = mm.length ? Math.max(...mm) : -99, k = best['K4'];
  out.push('Lecture directe (v>=6, >= 30 fenetres) : systemes lus K4 ' + hits.filter(h => h[0] === 'K4' && parseFloat(h[6]) === parseFloat(h[6])).length + ', melanges ' + hits.filter(h => h[0] !== 'K4' && !isNaN(parseFloat(h[6]))).length + ' ; meilleur K4 ' + (k ? k.note.toFixed(2) + ' (' + k.h[4] + ' ' + k.h[1] + ')' : 'aucun') + ' ; meilleur melange ' + (mm.length ? bm.toFixed(2) : 'aucun'));
  const k4h = hits.filter(h => h[0] === 'K4'); out.push('Coherents de K4 a v>=6 : ' + k4h.length + (k4h.length ? ' (voir hits)' : ''));
  const al = []; if (s6('K4') > 0 && m6.every(x => x === 0)) al.push('K4 a ' + s6('K4') + ' coherent(s) v>=6 et aucun melange'); if (k && k.note > -5.2 && k.note >= bm + 0.3) al.push('lecture K4 ' + k.note.toFixed(2) + ' contre meilleur melange ' + bm.toFixed(2));
  const verdict = s6('K4') === 0 ? 'MORT (K4 : aucun coherent testable)' + (m6.every(x => x === 0) && s4('K4') === 0 ? '' : '') : (al.length ? 'ALERTE' : 'NON DISCRIMINANT (K4 dans la distribution des melanges)');
  out.push(al.length ? 'ALERTES : ' + al.join(' ; ') : 'Aucune alerte.'); out.push('VERDICT ' + lot + ' : ' + verdict);
} else {
  const pre = process.argv[3];
  const rows = fs.readFileSync(pre + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split('\t'));
  const formes = [...new Set(rows.map(r => r[1]))];
  for (const fm of formes) {
    const R = rows.filter(r => r[1] === fm), sum = r => r[5].split(' ').slice(2).map(Number).reduce((a, b) => a + b, 0), sd = r => r[6].split(' ').slice(2).map(Number).reduce((a, b) => a + b, 0); // v>=6
    const k4 = R.find(r => r[0] === 'K4'), mel = R.filter(r => r[0] !== 'K4');
    out.push(fm + ' : cellules enumerees (v>=4) K4 ' + k4[2] + ' ; testables (v>=6) ' + k4[3] + ' ; attendu hasard ' + k4[4] + ' | coherentes non degenerees v>=6 : K4 ' + sum(k4) + ', melanges ' + mel.map(sum).join(',') + ' | degenerees seules v>=6 : K4 ' + sd(k4) + ', melanges ' + mel.map(sd).join(',') + ' | v>=4 non deg : K4 ' + k4[5].split(' ').map(Number).reduce((a, b) => a + b, 0) + ', melanges ' + mel.map(r => r[5].split(' ').map(Number).reduce((a, b) => a + b, 0)).join(','));
  }
}
fs.writeFileSync(process.argv[mode === 'p2' ? 4 : 3] + '_analyse.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
