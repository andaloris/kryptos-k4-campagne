// analyse_w20a.js -- W20-A : lit les fichiers *_cnt.tsv des lots K4 + 20 melanges et compare K4 aux melanges (aucun calcul de chiffrement).
// Usage  : node analyse_w20a.js prefixe1 prefixe2 ...   (ex. k4_p1_W5C k4_p2_MC ...)  Sortie : stdout et analyse_w20a.txt ; TSV par lot : <prefixe>_parTexte.tsv
// Pour P1/P2 : par m, coherentes de K4 contre min/mediane/max des melanges, et total par texte ; pour P3 : total par texte (cellules = mot x systeme).
const fs = require('fs');
const out = [];
for (const pre of process.argv.slice(2)) {
  const parts = pre.split('+');
  let rows = fs.readFileSync(parts[0] + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(x => x).map(l => l.split('\t'));
  const log = parts.map(p => fs.readFileSync(p + '_log.txt', 'utf8').trim()).join('\n');
  if (parts.length > 1 && !pre.includes('_p3_')) { // fusion de lots P1/P2 : somme des cellules testees, coherentes, non resolues par (texte, m)
    const acc = {}; for (const p of parts) for (const r of fs.readFileSync(p + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'))) { const k = r[0] + '|' + r[1]; if (!acc[k]) acc[k] = [r[0], r[1], 0, 0, 0]; acc[k][2] += +r[2]; acc[k][3] += +r[3]; acc[k][4] += +r[4]; }
    rows = [rows[0]].concat(Object.values(acc).map(a => a.map(String)));
  }
  out.push('== ' + pre + '\n' + log);
  const tot = {}, unr = {};
  let table = [];
  if (pre.includes('_p3_')) {
    const ids = rows[0].slice(2);
    for (const t of ids) { tot[t] = 0; unr[t] = 0; }
    for (const p of parts) for (const r of fs.readFileSync(p + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'))) ids.forEach((t, i) => { const v = r[2 + i]; const m = /^(\d+)(?:u(\d+))?$/.exec(v); tot[t] += +m[1]; unr[t] += m[2] ? +m[2] : 0; });
  } else {
    const byM = {};
    for (const r of rows.slice(1)) {
      const [t, m, tested, coh, un] = r; tot[t] = (tot[t] || 0) + +coh; unr[t] = (unr[t] || 0) + +un;
      byM[m] = byM[m] || { tested: +tested, v: {} }; byM[m].v[t] = +coh;
    }
    for (const m of Object.keys(byM).map(Number).sort((a, b) => a - b)) {
      const mel = Object.keys(byM[m].v).filter(t => t.startsWith('M')).map(t => byM[m].v[t]).sort((a, b) => a - b);
      const med = mel[Math.floor(mel.length / 2)];
      out.push('  m=' + m + ' cellules=' + byM[m].tested + ' K4=' + byM[m].v['K4'] + ' melanges min/med/max=' + mel[0] + '/' + med + '/' + mel[mel.length - 1] + (byM[m].v['K4'] > mel[mel.length - 1] ? '  <-- K4 > tous' : ''));
    }
  }
  const mel = Object.keys(tot).filter(t => t.startsWith('M')).map(t => tot[t]).sort((a, b) => a - b);
  out.push('  TOTAL coherentes K4=' + tot['K4'] + ' (non resolues ' + unr['K4'] + ') ; melanges min/med/max=' + mel[0] + '/' + mel[Math.floor(mel.length / 2)] + '/' + mel[mel.length - 1] + ' ; non resolues melanges=' + Object.keys(unr).filter(t => t.startsWith('M')).reduce((a, t) => a + unr[t], 0));
  fs.writeFileSync(parts.join('_') + '_parTexte.tsv', 'texte\tcellules_coherentes\tnon_resolues\n' + Object.keys(tot).map(t => t + '\t' + tot[t] + '\t' + unr[t]).join('\n') + '\n');
}
fs.writeFileSync('analyse_w20a.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
