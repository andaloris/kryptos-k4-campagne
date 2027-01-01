// verif_p1.js -- verifie, pour chaque temoin E15/E18, si une ligne "H" de hits_*.txt de p1.exe couvre la vraie configuration
// (largeur, sens, mode, prefixe d'ordre ou motif L/S, bit alphabet/forme/periode, modele). Lit temoins_E15.json, temoins_E18.json,
// p1_<ID>/hits_*.txt. Ecrit verif_p1_out.txt. Lancer : node verif_p1.js
'use strict';
const fs = require('fs');
const all = JSON.parse(fs.readFileSync('temoins_E15.json')).concat(JSON.parse(fs.readFileSync('temoins_E18.json')));
let out = '';
for (const wt of all) {
  const w = wt.w, m = wt.mode === 'T' ? 0 : 1, nL = 97 - (Math.ceil(97 / w) - 1) * w;
  const c4 = (wt.alpha === 'std' ? 0 : 1) * 2 + (wt.form === 'C-P' ? 0 : 1), bit = BigInt(c4 * 16 + wt.p - 1);
  const f = 'p1_' + wt.id + '/hits_w' + w + '_d' + wt.dir + '_m' + m + '.txt';
  let cover = 0, lines = 0, anyBit = 0;
  if (fs.existsSync(f)) for (const ln of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!ln.startsWith('H ')) continue; lines++;
    const t = ln.split(' '), k = +t[5], pat = k > 0 ? t[6].split(',') : [];
    let ok = true;
    for (let i = 0; i < k; i++) {
      const x = pat[i], c = wt.ord[i];
      if (x === 'L') { if (!(c < nL)) ok = false; } else if (x === 'S') { if (!(c >= nL)) ok = false; } else if (+x !== c) ok = false;
    }
    const a = BigInt('0x' + t[7 + wt.model]);
    if (!((a >> bit) & 1n)) ok = false; else anyBit++;
    if (ok) cover++;
  }
  out += wt.id + ' w=' + w + ' sens=' + wt.dir + ' mode=' + wt.mode + ' modele=' + wt.model + ' p=' + wt.p + ' : lignes de compatibles=' + lines + ', couvrant la vraie config=' + cover + (cover ? '  => SIGNALE' : '  => ABSENT') + '\n';
}
fs.writeFileSync('verif_p1_out.txt', out); console.log(out);
