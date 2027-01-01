// W6-G testA.js : cle interrompue a mot-cle court (la cle repart a sa 1re lettre au debut de chaque mot du clair).
// Lit  : un ou plusieurs fichiers de chiffres (lignes "nom<TAB>chiffre97"), passes en arguments.
// Ecrit: res_A.tsv (lignes "nom<TAB>variante<TAB>metrique<TAB>valeur") et det_A.txt (systemes coherents ou a deficit 1).
// Lancer : node testA.js cts_K4.txt melanges.txt temoins_A.txt      (quelques secondes)
// Systemes : (un mot / deux mots) x s=0..21 x L=1..12 x 8 flux = 4224 par chiffre. Deficit = nb de controles violes
// au mieux (somme sur les classes d'indice de cle de taille - multiplicite maximale) ; 0 = coherent exact.
'use strict';
const fs = require('fs'), path = require('path');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
function words(s, one) { // [position 0-idx, mot, indice de depart dans la cle]
  return one ? [[21, 'EASTNORTHEAST', 21 - s], [63, 'BERLIN', 0], [69, 'CLOCK', 0]]
             : [[21, 'EAST', 21 - s], [25, 'NORTHEAST', 0], [63, 'BERLIN', 0], [69, 'CLOCK', 0]];
}
function evalSystem(ct, W, L, ap, ac, f) {
  const cls = new Map(); let tot = 0;
  for (const [p, w, i0] of W) for (let t = 0; t < w.length; t++) {
    const pi = AL[ap].indexOf(w[t]), ci = AL[ac].indexOf(ct[p + t]);
    const k = (((f ? ci + pi : ci - pi) % 26) + 26) % 26, c = (i0 + t) % L;
    if (!cls.has(c)) cls.set(c, new Array(26).fill(0)); cls.get(c)[k]++; tot++;
  }
  let def = 0; for (const a of cls.values()) { let s = 0, m = 0; for (const x of a) { s += x; if (x > m) m = x; } def += s - m; }
  return { def, ncls: cls.size, tot };
}
const rows = [], det = []; let trials = 0;
for (const file of process.argv.slice(2)) for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
  const f = line.split('\t'); if (f.length < 2 || f[1].length !== 97) continue; const name = f[0], ct = f[1];
  let n0 = 0, n1 = 0, c0 = -1, c1 = -1, mindef = 99, nsys = 0;
  for (const one of [0, 1]) for (let s = 0; s <= 21; s++) { const W = words(s, one);
    for (let L = 1; L <= 12; L++) for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let fl = 0; fl < 2; fl++) {
      nsys++; const r = evalSystem(ct, W, L, ap, ac, fl); if (r.def < mindef) mindef = r.def;
      const tag = `${one ? 'EASTNORTHEAST' : 'EAST|NORTHEAST'} debut=${s + 1}(1-idx) L=${L} flux p${ap}c${ac}${fl ? '+' : '-'}`;
      if (r.def === 0) { n0++; const c = r.tot - r.ncls; if (c > c0) c0 = c; det.push(`${name} coherent ${tag} c=${c}`); }
      else if (r.def === 1) { n1++; const c = r.tot - r.ncls - 1; if (c > c1) c1 = c; det.push(`${name} deficit1 ${tag} c=${c}`); }
    } }
  trials = nsys;
  for (const [k, v] of [['systemes', nsys], ['n_coherents', n0], ['c_max_coherent', c0], ['n_deficit1', n1], ['c_max_deficit1', c1], ['deficit_min', mindef]]) rows.push([name, 'base', k, v].join('\t'));
}
fs.writeFileSync(path.join(__dirname, 'res_A.tsv'), rows.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'det_A.txt'), det.join('\n') + '\n');
console.log('systemes par chiffre : ' + trials + ' ; lignes de detail : ' + det.length);
