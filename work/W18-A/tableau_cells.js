// tableau_cells.js -- W18-A : tableau SANS texte (nombre de flux, de cellules et de verifications par lot). Aucune lecture de K4 ni des melanges.
// Usage : node tableau_cells.js > tableau_sans_texte.txt
const nf = { AC: 96, RK: 17430, GR: 221082, PG: 575 };
const lots = [['L0','P','AC','-'],['L0','P','RK','-'],['L0','P','RK2070','RK2070'],['L0','P','AC','RK'],['L0','P','GR','-'],['L0','P','PG','-'],['L0','C','RK','-'],['L0','C','GR','-'],['L0','C','PG','-'],
 ['L1','P','RK','RK'],['L2','P','GR','RK'],['L2','P','GR','GR'],['L2','P','AC','GR'],['L3','C','RK','RK'],['L3','C','GR','RK'],['L3','C','GR','GR'],
 ['L4','P','AC','PG'],['L4','P','PG','RK'],['L4','P','PG','GR'],['L4','P','PG','PG'],['L4','C','PG','RK'],['L4','C','PG','GR'],['L4','C','PG','PG'],
 ['L5','M','RK','RK'],['L5','M','RK','AC'],['L5','M','GR','AC'],['L5','M','PG','AC'],['L5','M','RK','GR'],['L5','M','GR','RK'],['L5','M','GR','GR'],['L5','M','RK','PG'],['L5','M','GR','PG'],['L5','M','PG','RK'],['L5','M','PG','GR'],['L5','M','PG','PG']];
console.log('lot\tplace\tflux\tnb flux\tcellules (signes x 2 tableaux)\tv (positions utilisables - valeurs depart ; base)');
for (const [lot, pl, a, b] of lots) { let n, nm;
  if (a === 'RK2070') { n = 2070 * 2069 / 2 * 8; nm = '{RK,RK} 2070 x 2070'; } else if (b === '-') { n = nf[a] * 4; nm = a; } else if (a !== b) { n = nf[a] * nf[b] * 8; nm = (pl === 'M' ? a + ' puis ' + b : '{' + a + ',' + b + '}'); } else { n = pl === 'M' ? nf[a] * (nf[a] - 1) * 8 : nf[a] * (nf[a] - 1) / 2 * 8; nm = (pl === 'M' ? a + ' puis ' + b : '{' + a + ',' + b + '}'); }
  const v = pl === 'P' ? (a === 'AC' || b === 'AC' ? '11 si L <= 21, decroit avec L (positions i >= L), 0 pour L >= 74' : '11 (24 - 13 lettres claires distinctes)') : pl === 'C' ? '24 - lettres chiffrees distinctes aux 24 positions (depend du texte)' : '24 - valeurs distinctes de f (depend du flux), 0..11';
  console.log(lot + '\t' + pl + '\t' + nm + '\t' + (b === '-' ? nf[a] : (a === 'RK2070' ? 2070 : nf[a] + ' x ' + nf[b])) + '\t' + n.toExponential(3) + ' (' + n + ')\t' + v); }
