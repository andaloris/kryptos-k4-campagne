// W21-C analyse.js : lit les comptes (<prefixe>_cnt.tsv : texte, variante, effB (ou v), nb) et les hits (<prefixe>_hits.tsv) d'un ou plusieurs passages (prefixes separes par des virgules,
//   les comptes s'ajoutent) et applique les criteres de la declaration : K4 contre les melanges par niveau, ALERTE (>= 8 la ou aucun melange n'en a ; lecture > -5,2 ET > meilleur melange + 0,3).
// Usage : node analyse.js <prefixes> [niveau_testable=6]    Sortie : stdout (rediriger vers <lot>_analyse.txt)
'use strict';
const fs = require('fs'), path = require('path'); const pres = process.argv[2].split(','); const TEST = +(process.argv[3] || 6);
const cnt = {}; const texts = new Set(); const hits = [];
for (const pre of pres) {
  for (const l of fs.readFileSync(path.join(__dirname, pre + '_cnt.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean)) { const f = l.split('\t'); texts.add(f[0]); const k = f[0] + '|' + (+f[2]); cnt[k] = (cnt[k] || 0) + (+f[3]); }
  const hp = path.join(__dirname, pre + '_hits.tsv'); if (fs.existsSync(hp)) for (const l of fs.readFileSync(hp, 'utf8').split(/\r?\n/).slice(1).filter(Boolean)) hits.push(l.split('\t'));
}
const ids = ['K4'].concat(Array.from({ length: 20 }, (_, i) => 'M' + String(i + 1).padStart(2, '0'))); const have = ids.filter(i => texts.has(i) || Object.keys(cnt).some(k => k.startsWith(i + '|')));
const get = (t, h) => cnt[t + '|' + h] || 0; const tot = (t, h) => { let s = 0; for (let x = h; x < 26; x++) s += get(t, x); return s; };
console.log('textes presents dans les comptes : ' + (Object.keys(cnt).map(k => k.split('|')[0]).filter((v, i, a) => a.indexOf(v) === i).length) + ' ; K4 + melanges demandes : ' + ids.length);
const sh = ids.filter(t => t !== 'K4');
console.log('niveau\tK4 (a ce niveau)\tmelanges : min\tmoyenne\tmax\trang K4 (nb de melanges >= K4, sur ' + sh.length + ')\tK4 cumule (>= niveau)\tmelanges cumule : max');
for (let h = TEST; h <= 25; h++) { const k = get('K4', h), v = sh.map(t => get(t, h)); const c = tot('K4', h), cv = sh.map(t => tot(t, h)); if (k === 0 && Math.max.apply(null, v) === 0 && c === 0) continue;
  console.log(h + '\t' + k + '\t' + Math.min.apply(null, v) + '\t' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2) + '\t' + Math.max.apply(null, v) + '\t' + v.filter(x => x >= k).length + '\t' + c + '\t' + Math.max.apply(null, cv)); }
console.log('K4 testable (>= ' + TEST + ') : ' + tot('K4', TEST) + ' systemes coherents ; melanges (par texte) : ' + sh.map(t => tot(t, TEST)).join(' '));
let alerte = []; for (let h = 8; h <= 25; h++) { const c = tot('K4', h); if (c > 0 && sh.every(t => tot(t, h) === 0)) alerte.push('niveau >= ' + h + ' : K4 ' + c + ', melanges 0'); }
console.log('ALERTE (>= 8 verifications la ou aucun melange n\'en a) : ' + (alerte.length ? alerte.join(' ; ') : 'non'));
const score = f => { const nq = +f[f.length - 3 + 0 >= 0 ? f.length - 3 : 0]; return null; };
// hits : colonnes ... nq, note, clair en fin de ligne
const best = {}; for (const f of hits) { const n = f.length; const note = parseFloat(f[n - 2]), nq = +f[n - 3]; if (!(nq >= 30)) continue; const id = f[0]; if (best[id] === undefined || note > best[id].note) best[id] = { note, line: f.slice(0, n - 1).join(' ') }; }
const bm = sh.map(t => best[t] ? best[t].note : -99); const bestM = Math.max.apply(null, bm); const k4n = best['K4'] ? best['K4'].note : -99;
console.log('Lecture directe hors mots connus (>= 30 fenetres de 4 lettres) : meilleure note K4 ' + k4n + ' ; meilleur melange ' + bestM + ' ; ALERTE lecture (K4 > -5,2 ET > melange + 0,3) : ' + ((k4n > -5.2 && k4n > bestM + 0.3) ? 'OUI' : 'non'));
const k4hits = hits.filter(f => f[0] === 'K4'); console.log('hits K4 enregistres (coherents a effB/v >= recmin) : ' + k4hits.length); for (const f of k4hits.slice(0, 30)) console.log('  K4 : ' + f.slice(0, f.length - 1).join(' | ') + ' | ' + f[f.length - 1].slice(0, 97));
