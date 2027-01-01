// W9-W : resume des sorties de w2.js. Lancer : node resume_w2.js <tsv>. Par texte : systemes coherents par jeu de base/retrait/delta, et meilleur nombre de paires concordantes.
const fs=require('fs');const L=fs.readFileSync(process.argv[2],'utf8').split('\n').slice(1).filter(x=>x).map(l=>l.split('\t'));
const by={};for(const r of L){const t=r[0];(by[t]=by[t]||[]).push(r);}
const names=Object.keys(by);
const stats=[];
for(const t of names){const R=by[t];const cons=R.filter(r=>r[7]==='1');
 const base=cons.filter(r=>r[1]==='0').length, rem=cons.filter(r=>+r[1]>=1&&+r[1]<=24).length, del=cons.filter(r=>+r[1]>=25).length;
 const b0=R.filter(r=>r[1]==='0');const full=b0.reduce((m,r)=>Math.max(m,+r[6]/Math.max(1,+r[5])),0);const mx=b0.reduce((m,r)=>Math.max(m,+r[6]),0);
 const sets=[...new Set(cons.map(r=>r[1]))].join(',');
 stats.push({t,base,rem,del,mx,sets});
}
const small=names.length<30;
for(const s of stats){ if(small||s.t==='K4'||s.t==='mel1'||s.t==='mel2') console.log(s.t,'coherents base',s.base,'retrait',s.rem,'delta',s.del,'max concordantes (base)',s.mx,small?'jeux '+s.sets.slice(0,60):'');}
if(!small){const m=stats.filter(s=>s.t!=='K4');const mean=(f)=>m.reduce((a,s)=>a+f(s),0)/m.length;
 console.log('melanges',m.length,'moyenne coherents base',mean(s=>s.base).toFixed(4),'retrait',mean(s=>s.rem).toFixed(4),'delta',mean(s=>s.del).toFixed(4),'max concordantes: moyenne',mean(s=>s.mx).toFixed(2),'max',Math.max(...m.map(s=>s.mx)));
 const k=stats.find(s=>s.t==='K4');console.log('K4 max concordantes base',k.mx,'rang',m.filter(s=>s.mx>=k.mx).length+1,'/',m.length+1);}
