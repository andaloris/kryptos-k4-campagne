// W9-W : resume de w4.js. Lancer : node resume_w4.js <tsv_k4> [sortie]. Par (cote, L) : K4 contre melanges (200), FP analytique (K4), testabilite.
const fs=require('fs');const lines=fs.readFileSync(process.argv[2],'utf8').split('\n').slice(1).filter(x=>x&&x[0]!==' ');
const rows=lines.map(l=>l.split('\t'));const by={};for(const r of rows){(by[r[1]+'|'+r[2]]=by[r[1]+'|'+r[2]]||{})[r[0]]=r;}
const out=['cote L | systemes distincts | K4 coherents base / au moins un retrait | melanges(200) moyenne base / retrait, max | FP0 log10(1/FP0) | FP1 | testable(base)'];
for(const side of ['C','P'])for(let L=1;L<=16;L++){const B=by[side+'|'+L];if(!B)continue;const k=B.K4;const m=Object.keys(B).filter(n=>n!=='K4').map(n=>B[n]);
 const mean=(i)=>m.reduce((a,r)=>a+ +r[i],0)/m.length, mx=(i)=>Math.max(...m.map(r=>+r[i]));
 const fp0=+k[6],fp1=+k[7];
 out.push(`${side} L=${L} | ${k[3]} | ${k[4]} / ${k[5]} | ${mean(4).toFixed(2)} / ${mean(5).toFixed(2)}, max ${mx(4)}/${mx(5)} | ${fp0.toExponential(2)} (${fp0>0?(-Math.log10(fp0)).toFixed(1):'inf'}) | ${fp1.toExponential(2)} | ${fp0>0&&-Math.log10(fp0)>=4?'oui':'NON'}`);}
fs.writeFileSync(process.argv[3]||'resultats_w4.txt',out.join('\n')+'\n');console.log(out.join('\n'));
