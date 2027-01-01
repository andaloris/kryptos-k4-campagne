// W9-W : resume de w1.exe (k4_w1_comptes.tsv). Par variante : K4 (base, au moins un retrait), melanges officiels (20) et 200 : moyenne, max, rang de K4.
const fs=require('fs');const R=fs.readFileSync('k4_w1_comptes.tsv','utf8').split('\n').slice(1).filter(x=>x).map(l=>l.split('\t'));
const by={};for(const r of R){(by[r[1]]=by[r[1]]||{})[r[0]]=[+r[2],+r[3]];}
const out=[];
for(const v in by){const k=by[v].K4;const nm=Object.keys(by[v]).filter(n=>n!=='K4');const m20=nm.slice(0,20).map(n=>by[v][n]),m200=nm.map(n=>by[v][n]);
 const f=(a,i)=>(a.reduce((s,x)=>s+x[i],0)/a.length).toFixed(2), mx=(a,i)=>Math.max(...a.map(x=>x[i]));
 const rk=(i)=>m200.filter(x=>x[i]>=k[i]).length+1;
 out.push(`${v}: K4 base=${k[0]} retrait=${k[1]} | 20 mel: moy ${f(m20,0)}/${f(m20,1)} max ${mx(m20,0)}/${mx(m20,1)} | 200 mel: moy ${f(m200,0)}/${f(m200,1)} max ${mx(m200,0)}/${mx(m200,1)} rang K4(retrait) ${rk(1)}/201`);}
console.log(out.join('\n'));fs.writeFileSync('resultats_w1_comptes.txt',out.join('\n')+'\n');
