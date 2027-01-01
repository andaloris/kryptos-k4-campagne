// testables.js -- W19-A : pour un TSV de lot, nombre de cellules coherentes ET testables (au plus 1 autre melange coherent) par texte (K4 contre 20 melanges, melange contre les 19 autres).
// Usage : node testables.js res_A1.tsv   -> imprime K4 puis les 20 melanges
const fs=require('fs');const L=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(x=>x.length);
const NT=L[0].split('\t').length-5;const cnt=new Array(NT).fill(0), cnt8=new Array(NT).fill(0);
for(let i=1;i<L.length;i++){const c=L[i].split('\t');const v=+c[1];const co=[];for(let t=0;t<NT;t++)co.push(+c[3+t]>0);
 const mt=co.slice(1).filter(x=>x).length;
 if(co[0]&&mt<=1){cnt[0]++;if(v>=8)cnt8[0]++;}
 for(let t=1;t<NT;t++) if(co[t]&&(mt-1)<=1){cnt[t]++;if(v>=8)cnt8[t]++;}}
console.log('coherentes et testables par texte (K4, M01..M20) : '+cnt.join(' '));
console.log('  dont v>=8 : '+cnt8.join(' '));
const m=cnt.slice(1);console.log('K4='+cnt[0]+' ; melanges min-max '+Math.min(...m)+'-'+Math.max(...m)+' moyenne '+(m.reduce((a,b)=>a+b,0)/20).toFixed(1));
