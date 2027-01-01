// analyse.js -- W19-A : depouille les TSV de lots (res_<lot>[_suffixe].tsv + .sum) : cellules testables, alertes, puissance par melange.
// Usage : node analyse.js <fichier.tsv> [<fichier2.tsv> ...]   -> ecrit <fichier>.analyse.txt pour chacun et affiche un resume
// Definitions : cellule coherente pour un texte = au moins une cle coherente (ou statut inconnu). TESTABLE = au plus 1 des 20 melanges coherent.
//   ALERTE K4 = K4 coherent, v >= 8, aucun melange coherent. Pour un melange m : meme definition contre les 19 autres melanges (K4 exclu).
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, 'utf8').split('\n').filter(x => x.length);
  const hdr = L[0].split('\t'); const NT = hdr.length - 5; // label v E + NT + unk + k4key
  const sum = fs.readFileSync(f + '.sum', 'utf8'); const cells = Number(/cellules=(\d+)/.exec(sum)[1]);
  const ids = hdr.slice(3, 3 + NT);
  const hasK4 = ids[0] === 'K4'; const m0 = hasK4 ? 1 : 0;
  let multi = 0, k4coh = 0, k4cohTest = 0, k4cohTestV8 = 0, alerts = []; const melAlert = new Array(NT).fill(0);
  const melCoh = new Array(NT).fill(0), melCohV8 = new Array(NT).fill(0);
  let cellsV8 = 0; const k4byMel = {}; let k4v8byMel = {};
  const ge2 = [];
  for (let i = 1; i < L.length; i++) {
    const c = L[i].split('\t'); const v = Number(c[1]);
    const co = []; for (let t = 0; t < NT; t++) co.push(Number(c[3 + t]) > 0);
    const melTotal = co.slice(m0).filter(x => x).length;
    if (melTotal >= 2) multi++;
    if (hasK4 && co[0]) { k4coh++; if (melTotal <= 1) { k4cohTest++; if (v >= 8) k4cohTestV8++; } k4byMel[melTotal] = (k4byMel[melTotal] || 0) + 1; if (v >= 8) k4v8byMel[melTotal] = (k4v8byMel[melTotal] || 0) + 1; }
    if (hasK4 && co[0] && v >= 8 && melTotal === 0) alerts.push(c[0] + ' v=' + v + ' cle=' + c[3 + NT + 1]);
    for (let t = m0; t < NT; t++) {
      if (co[t]) { melCoh[t]++; if (v >= 8) melCohV8[t]++; }
      const others = melTotal - (co[t] ? 1 : 0);
      if (co[t] && v >= 8 && others === 0) melAlert[t]++;
    }
  }
  // alertes par tranche de v et par famille
  const bins=[[8,15],[16,23],[24,31],[32,47],[48,200]];
  const binK=bins.map(()=>0), binM=bins.map(()=>new Array(NT).fill(0));
  const famK={}, famM={};
  for (let i = 1; i < L.length; i++) { const c = L[i].split('\t'); const v = Number(c[1]); const co=[]; for (let t=0;t<NT;t++) co.push(Number(c[3+t])>0); const melTotal=co.slice(m0).filter(x=>x).length; const fam=c[0].split('|')[1];
    const b=bins.findIndex(x=>v>=x[0]&&v<=x[1]); if(b<0) continue;
    if(hasK4&&co[0]&&melTotal===0){binK[b]++; famK[fam]=(famK[fam]||0)+1;}
    for(let t=m0;t<NT;t++){ if(co[t]&&melTotal-1===0){binM[b][t]++; famM[fam]=famM[fam]||new Array(NT).fill(0); famM[fam][t]++;} } }
  const out = [];
  out.push('fichier ' + f + ' ; cellules=' + cells + ' ; cellules avec au moins un texte coherent=' + (L.length - 1) + ' ; cellules a >=2 melanges coherents=' + multi + ' ; TESTABLES=' + (cells - multi));
  if (hasK4) {
    out.push('K4 coherent : ' + k4coh + ' cellules ; dont testables ' + k4cohTest + ' ; dont testables avec v>=8 : ' + k4cohTestV8);
    out.push('K4 coherent, par nombre de melanges coherents dans la cellule : ' + JSON.stringify(k4byMel) + ' ; v>=8 seulement : ' + JSON.stringify(k4v8byMel));
    out.push('ALERTES K4 (v>=8, aucun melange) : ' + alerts.length);
    alerts.slice(0, 60).forEach(a => out.push('   ' + a));
  }
  const ma = melAlert.slice(m0);
  out.push('melanges : cellules coherentes min-max = ' + Math.min(...melCoh.slice(m0)) + '-' + Math.max(...melCoh.slice(m0)) + ' ; avec v>=8 min-max = ' + Math.min(...melCohV8.slice(m0)) + '-' + Math.max(...melCohV8.slice(m0)));
  out.push('puissance : alertes par melange (contre les 19 autres) : ' + ma.join(' ') + ' ; moyenne ' + (ma.reduce((a, b) => a + b, 0) / ma.length).toFixed(1) + ' ; max ' + Math.max(...ma) + (hasK4 ? ' ; K4 : ' + alerts.length : ''));
  out.push('alertes par tranche de v (K4 | melanges moyenne, max) : '+bins.map((x,b)=>x[0]+'-'+x[1]+': '+binK[b]+' | '+(binM[b].slice(m0).reduce((a,c)=>a+c,0)/(NT-m0)).toFixed(1)+', '+Math.max(...binM[b].slice(m0))).join(' ; '));
  out.push('alertes par famille (K4 | melanges moyenne, max) : '+Object.keys(Object.assign({},famK,famM)).map(f=>f+': '+(famK[f]||0)+' | '+(famM[f]?(famM[f].slice(m0).reduce((a,c)=>a+c,0)/(NT-m0)).toFixed(1)+', '+Math.max(...famM[f].slice(m0)):'0')).join(' ; '));
  if (hasK4) out.push('K4 coherent total ' + k4coh + ' vs melanges ' + melCoh.slice(1).join(' '));
  fs.writeFileSync(f + '.analyse.txt', out.join('\n') + '\n');
  console.log(out.join('\n'));
}
