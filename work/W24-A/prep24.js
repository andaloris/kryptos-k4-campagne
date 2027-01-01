// W24-A prep24.js : prepare les donnees d'entree (aucune lecture du chiffre K4, aucun calcul sur K4 ni sur les melanges).
// Role : fenetres.txt (17 430 fenetres distinctes de 97 lettres de work/W6-R/textes.txt), gr_flux.txt (221 082 flux Gromark distincts, 97 chiffres),
//        connues.txt ("pos:lettre,..." les 24 lettres connues, de work/W6-F/jeux.json) ; compare fenetres/gr_flux aux fichiers de work/W18-B.
// Usage : node work/W24-A/prep24.js (depuis la racine)   Sorties : work/W24-A/fenetres.txt, gr_flux.txt, connues.txt, prep24_sortie.txt
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const D = __dirname, W = path.join(D, '..');
const out = [];
const seen = new Set(), win = []; let n = 0;
for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) {
  const f = l.split('\t'); if (f.length < 2) continue; const t = f[1].replace(/[^A-Z]/g, '');
  for (let o = 0; o + 97 <= t.length; o++) { n++; const w = t.substr(o, 97); if (!seen.has(w)) { seen.add(w); win.push(w); } }
}
fs.writeFileSync(path.join(D, 'fenetres.txt'), win.join('\n') + '\n');
out.push('fenetres ' + n + ' distinctes ' + win.length);
const gs = new Set(), gr = []; let tot = 0;
for (const rule of [1, 2]) for (let L = 2; L <= 5; L++) {
  const lim = Math.pow(10, L);
  for (let z = 0; z < lim; z++) {
    const k = new Array(97).fill(0); let q = z; for (let j = L - 1; j >= 0; j--) { k[j] = q % 10; q = (q - k[j]) / 10; }
    for (let i = L; i < 97; i++) k[i] = rule === 1 ? (k[i - L] + k[i - L + 1]) % 10 : (k[i - 1] + k[i - L]) % 10;
    tot++; const s = k.join(''); if (gs.has(s)) continue; gs.add(s); gr.push('GR' + rule + '_' + String(z).padStart(L, '0') + '\t' + s);
  }
}
fs.writeFileSync(path.join(D, 'gr_flux.txt'), gr.join('\n') + '\n');
out.push('gromark engendres ' + tot + ' distincts ' + gr.length);
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8'));
fs.writeFileSync(path.join(D, 'connues.txt'), J.pairs.map(p => p.pos + ':' + p.p).join(',') + '\n');
out.push('connues ' + J.pairs.length + ' : ' + J.pairs.map(p => p.pos + ':' + p.p).join(','));
const md5 = f => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
for (const f of ['fenetres.txt', 'gr_flux.txt']) { const a = md5(path.join(D, f)), b = md5(path.join(W, 'W18-B', f)); out.push(f + ' md5 ' + a + ' ; W18-B ' + b + ' ; identique ' + (a === b)); }
fs.writeFileSync(path.join(D, 'prep24_sortie.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
