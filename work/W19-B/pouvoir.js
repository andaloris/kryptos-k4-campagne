// pouvoir.js -- W19-B : mesure du pouvoir du test. Pour chaque texte (K4, M01..M20) pris comme "focal", compte les cellules (>=1 digramme)
// ou le focal est coherent et ou au plus 1 des AUTRES melanges (hors focal et hors K4) est coherent/non resolu. K4 : reference = 20 melanges ;
// melange Mi : reference = 19 autres melanges (legerement plus laxiste pour Mi). Option min digrammes en 2e argument.
// Usage : node pouvoir.js run_b1.tsv [mindig]  -> stdout
const fs = require('fs');
const f = process.argv[2]; const mind = +(process.argv[3] || 1);
const L = fs.readFileSync(f, 'utf8').replace(/\r/g, '').trim().split('\n'); const H = L[0].split('\t');
const rows = L.slice(1).map(l => l.split('\t')).filter(r => +r[1] >= mind);
const poss = v => v !== '0' && v !== '-';
const nT = H.length - 2; // K4 + 20
const res = [];
for (let foc = 0; foc < nT; foc++) {
  let cnt = 0, cnt8 = 0;
  for (const r of rows) {
    const v = r.slice(2);
    if (!poss(v[foc])) continue;
    let ref = 0; for (let j = 1; j < nT; j++) if (j !== foc && poss(v[j])) ref++;
    if (ref <= 1) { cnt++; if (+r[1] >= 8 && ref === 0) cnt8++; }
  }
  res.push([H[foc + 2], cnt, cnt8]);
}
console.log(f + ' mindig=' + mind);
console.log(res.map(x => x[0] + ':' + x[1]).join(' '));
const mel = res.slice(1).map(x => x[1]).sort((a, b) => a - b);
console.log('K4=' + res[0][1] + ' ; melanges (reference 19) min=' + mel[0] + ' mediane=' + mel[10] + ' max=' + mel[19] + ' ; melanges >= K4 : ' + mel.filter(x => x >= res[0][1]).length + '/20');
