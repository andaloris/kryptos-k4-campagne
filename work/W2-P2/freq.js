// Consequence testable du modele "cle presque constante" : la distribution des lettres chiffrees.
// Beaufort std C = k - P ; k dans S avec prob 2/3 (uniforme dans S), autre lettre sinon.
// Stat LLR = somme sur les 73 positions hors crib de log(q(C)/(1/26)) ; et IoC des 97 lettres.
const fs=require('fs'),path=require('path');
const CT="OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
const isCrib=i=>(i>=21&&i<34)||(i>=63&&i<74);
const txt=fs.readFileSync(path.join(__dirname,'corpus_topics.txt'),'latin1').toUpperCase().replace(/[^A-Z]/g,'');
const pE=new Array(26).fill(0);for(const ch of txt)pE[ch.charCodeAt(0)-65]++;const T=txt.length;for(let i=0;i<26;i++)pE[i]/=T;
let seed=24681357;function rnd(){seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296;}
function key(S){if(rnd()<2/3)return S[Math.floor(rnd()*S.length)];let k;do{k=Math.floor(rnd()*26);}while(S.includes(k));return k;}
function ioc(a){const c=new Array(26).fill(0);a.forEach(x=>c[x]++);let s=0;c.forEach(n=>s+=n*(n-1));return s/(a.length*(a.length-1));}
const MODELS={L1:[6,9,10,11,14],L2:[8,9,10,11,12],K_only:[10]};
const k4=[...CT].map(c=>c.charCodeAt(0)-65);const N=20000;
for(const [name,S] of Object.entries(MODELS)){
  const pk=new Array(26).fill(0);for(let k=0;k<26;k++)pk[k]=S.includes(k)?2/3/S.length:1/3/(26-S.length);
  const q=new Array(26).fill(0);for(let c=0;c<26;c++)for(let k=0;k<26;k++)q[c]+=pk[k]*pE[((k-c)%26+26)%26];
  const llr=a=>{let s=0;for(let i=0;i<97;i++)if(!isCrib(i))s+=Math.log(q[a[i]]*26);return s;};
  const o=llr(k4),oi=ioc(k4);let h0=0,h1=0,h1i=0;const h1v=[];
  for(let t=0;t<N;t++){
    const u=[];for(let i=0;i<97;i++)u.push(Math.floor(rnd()*26)); if(llr(u)>=o)h0++;
    const st=Math.floor(rnd()*(T-100));const c=[];for(let i=0;i<97;i++){const P=txt.charCodeAt(st+i)-65;c.push(((key(S)-P)%26+26)%26);}
    const l=llr(c);h1v.push(l);if(l<=o)h1++;if(ioc(c)<=oi)h1i++;}
  h1v.sort((a,b)=>a-b);
  console.log(name,"S=",S.map(k=>String.fromCharCode(65+k)).join(''),"LLR(K4)=",o.toFixed(2),
   "P_H0(LLR>=obs)=",(h0/N).toFixed(4),"P_H1(LLR<=obs)=",((h1+1)/(N+1)).toFixed(5),"H1 median LLR=",h1v[N>>1].toFixed(2),
   "| IoC K4=",oi.toFixed(4),"P_H1(IoC<=obs)=",((h1i+1)/(N+1)).toFixed(4));
  // control: planted ciphertext from the model must look like H1 (p_H0 small)
  let det=0;for(let r=0;r<50;r++){const st=Math.floor(rnd()*(T-100));const c=[];for(let i=0;i<97;i++){c.push(((key(S)-(txt.charCodeAt(st+i)-65))%26+26)%26);}
    const l=llr(c);let g=0;for(let t=0;t<2000;t++){const u=[];for(let i=0;i<97;i++)u.push(Math.floor(rnd()*26));if(llr(u)>=l)g++;}if(g/2000<=0.05)det++;}
  console.log("   planted controls rejected H0 at 5%:",det,"/ 50");
}
