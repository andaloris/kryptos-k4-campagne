// W9-W : resume de w3.js (Portax). Lancer : node resume_w3.js <tsv_k4>. Sortie : texte (resultats_w3.txt aussi si 2e argument).
const fs=require('fs');const R=fs.readFileSync(process.argv[2],'utf8').split('\n').slice(1).filter(x=>x).map(l=>l.split('\t'));
const out=[];const by={};for(const r of R){(by[r[0]]=by[r[0]]||[]).push(r);}
const names=Object.keys(by);const nm=names.filter(n=>n!=='K4');
function cons(t,set,p){return by[t].filter(r=>(set==='base'?r[1]==='0':set==='rem'?(+r[1]>=1&&+r[1]<=24):set==='delta'?(+r[1]>=25):true)&&(p?+r[3]===p:true)&&+r[4]>0&&r[6]==='1').length;}
// FP par p (jeu base, 2 alphabets) : somme 13^colonnes / 676^paires
for(let p=1;p<=12;p++){let fp=0,np=0,nc=0;for(const r of by['K4'].filter(r=>r[1]==='0'&&+r[3]===p)){np=+r[4];nc=+r[5];if(np>0)fp+=Math.pow(13,nc)/Math.pow(676,np);}
 // une erreur : majorant = somme sur les 24 retraits (jeux 1-24)
 let fp1=0;for(const r of by['K4'].filter(r=>+r[1]>=1&&+r[1]<=24&&+r[3]===p)){if(+r[4]>0)fp1+=Math.pow(13,+r[5])/Math.pow(676,+r[4]);}
 const k4b=cons('K4','base',p),k4r=cons('K4','rem',p);
 const mb=nm.length?nm.reduce((a,t)=>a+cons(t,'base',p),0)/nm.length:0,mr=nm.length?nm.reduce((a,t)=>a+cons(t,'rem',p),0)/nm.length:0;
 out.push(`p=${p} paires(base)=${np} colonnes=${nc} | FP(base,2 alph)=${fp.toExponential(2)} log10(1/FP)=${fp>0?(-Math.log10(fp)).toFixed(1):'vacuous'} | FP(1 erreur)=${fp1.toExponential(2)} | K4 coherents base=${k4b} retraits=${k4r} | melanges (${nm.length}) moyenne base=${mb.toFixed(3)} retraits=${mr.toFixed(3)}`);}
fs.writeFileSync(process.argv[3]||'resultats_w3.txt',out.join('\n')+'\n');console.log(out.join('\n'));
