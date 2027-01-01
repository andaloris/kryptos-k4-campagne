const fs = require('fs');
const NF = 6, PM = 48, FAM = ['F1 affine97', 'F2 mod98', 'F3 mod99', 'F4 rot simple', 'F5 rot double', 'F6 colonnes w2-7'];
const NEN = { 0: 9312, 1: 12070, 2: 23244, 3: 302, 4: 68678, 5: 23448 }; // entrees par famille ; systemes = x4 par p
function parse(s) { return s.trim().split(';').filter(x => x.length).map(f => f.split(',').map(Number)); } // [fam][p-1]
const k = fs.readFileSync('p1_k4.txt', 'utf8').trim().split('\n'); const k4i = parse(k[0]), k40 = parse(k[1]);
const sh = fs.readFileSync('p1_sh.txt', 'utf8').trim().split('\n').map(l => { const f = l.split('\t'); return { i: parse(f[1]), z: parse(f[2]) }; });
const tot = Object.values(NEN).reduce((a, b) => a + b, 0) * 4;
console.log('melanges : ' + sh.length + ' ; systemes par periode : ' + tot);
function sumFam(a, p) { let s = 0; for (let f = 0; f < NF; f++) s += a[f][p - 1]; return s; }
function report(label, k4, shs) {
  console.log('\n== ' + label + ' ==\np | K4 | moy.melanges | max | rang(K4>=; n melanges >= K4) | fraction moy. | testable');
  const testable = [];
  for (let p = 1; p <= PM; p++) {
    const v = shs.map(s => sumFam(s, p)); const mean = v.reduce((a, b) => a + b, 0) / v.length; const mx = Math.max(...v); const ge = v.filter(x => x >= sumFam(k4, p)).length;
    const frac = mean / tot; const t = frac < 0.20; if (t) testable.push(p);
    console.log(p + ' | ' + sumFam(k4, p) + ' | ' + mean.toFixed(1) + ' | ' + mx + ' | ' + ge + '/' + v.length + ' | ' + frac.toFixed(3) + ' | ' + (t ? 'oui' : 'NON'));
  }
  return testable;
}
const t1 = report('masque injectif (primaire)', k4i, sh.map(s => s.i));
const t0 = report('masque non injectif (comme W3-M)', k40, sh.map(s => s.z));
console.log('\nperiodes testables (injectif) : ' + t1.join(','));
// par famille, periodes testables
console.log('\nPar famille (K4 / moyenne melanges) pour p testables :');
for (let f = 0; f < NF; f++) { const row = []; for (const p of t1) { const m = sh.reduce((a, s) => a + s.i[f][p - 1], 0) / sh.length; if (k4i[f][p - 1] > 0 || m > 0.05) row.push('p' + p + ':' + k4i[f][p - 1] + '/' + m.toFixed(2)); } console.log(FAM[f] + ' : ' + row.join(' ')); }
