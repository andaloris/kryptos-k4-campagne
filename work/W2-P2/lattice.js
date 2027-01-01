// Test "treillis" : Beaufort std, cle dans S avec prob 2/3, autre sinon. Viterbi trigrammes, cribs fixes.
const fs=require('fs'), path=require('path');
const CT="OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
const PTW="INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
const crib=new Array(97).fill(-1);
[[21,"EASTNORTHEAST"],[63,"BERLINCLOCK"]].forEach(([s,w])=>{for(let i=0;i<w.length;i++)crib[s+i]=w.charCodeAt(i)-65;});
// LM trigram
const txt=fs.readFileSync(path.join(__dirname,'corpus_topics.txt'),'latin1').toUpperCase().replace(/[^A-Z]/g,'');
const tri=new Float64Array(26*26*26).fill(0.5), bi=new Float64Array(676).fill(13);
for(let i=0;i+2<txt.length;i++){const a=txt.charCodeAt(i)-65,b=txt.charCodeAt(i+1)-65,c=txt.charCodeAt(i+2)-65;tri[(a*26+b)*26+c]++;bi[a*26+b]++;}
const LP=new Float64Array(17576);for(let ab=0;ab<676;ab++)for(let c=0;c<26;c++)LP[ab*26+c]=Math.log(tri[ab*26+c]/bi[ab]);
// rng
let seed=987654321;function rnd(){seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296;}
function viterbi(ct,S,ret){ // ct: array of 97 ints
  const inS=new Array(26).fill(false);S.forEach(k=>inS[k]=true);
  const lin=Math.log(2/3/S.length), lout=Math.log(1/3/(26-S.length));
  const allow=i=>{ if(crib[i]>=0) return [[crib[i],0]]; const r=[];for(let x=0;x<26;x++){const k=(ct[i]+x)%26;r.push([x,inS[k]?lin:lout]);}return r;};
  let sc=new Float64Array(676).fill(-Infinity); const bp=[];
  const a0=allow(0),a1=allow(1);
  for(const [x,l] of a0)for(const [y,m] of a1)sc[x*26+y]=Math.max(sc[x*26+y],l+m+Math.log(bi[x*26+y]/txt.length));
  for(let i=2;i<97;i++){const ns=new Float64Array(676).fill(-Infinity),b=new Int16Array(676).fill(-1);const al=allow(i);
    for(let ab=0;ab<676;ab++){const s=sc[ab];if(s===-Infinity)continue;const bb=ab%26;
      for(const [c,l] of al){const v=s+LP[ab*26+c]+l,t=bb*26+c;if(v>ns[t]){ns[t]=v;b[t]=ab;}}}
    sc=ns;bp.push(b);}
  let best=-Infinity,bs=0;for(let ab=0;ab<676;ab++)if(sc[ab]>best){best=sc[ab];bs=ab;}
  if(!ret)return best;
  const out=[bs%26,(bs/26|0)];let st=bs;for(let i=bp.length-1;i>=0;i--){st=bp[i][st];out.push(st/26|0);}
  return [best,out.reverse().map(x=>String.fromCharCode(65+x)).join('')];
}
function shuffledFree(ct){const f=[];for(let i=0;i<97;i++)if(crib[i]<0)f.push(ct[i]);
  for(let i=f.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[f[i],f[j]]=[f[j],f[i]];}
  const o=ct.slice();let q=0;for(let i=0;i<97;i++)if(crib[i]<0)o[i]=f[q++];return o;}
function pval(ct,S,n){const s0=viterbi(ct,S);let ge=0;for(let t=0;t<n;t++)if(viterbi(shuffledFree(ct),S)>=s0)ge++;return [s0,(ge+1)/(n+1)];}
const MODELS={L1:[6,9,10,11,14],L2:[8,9,10,11,12]};
const k4=[...CT].map(c=>c.charCodeAt(0)-65);
const NN=+process.argv[2]||300, NP=+process.argv[3]||20, NPN=+process.argv[4]||50;
for(const [name,S] of Object.entries(MODELS)){
  const [s0,p]=pval(k4,S,NN); const dec=viterbi(k4,S,true)[1];
  console.log(name,"K4 score",s0.toFixed(1),"p vs",NN,"shuffles =",p.toFixed(4),"best path:",dec);
  // planted controls
  let det=0,ps=[];for(let r=0;r<NP;r++){
    const pc=[];for(let i=0;i<97;i++){let k;if(rnd()<2/3)k=S[Math.floor(rnd()*S.length)];else{do{k=Math.floor(rnd()*26);}while(S.includes(k));}
      pc.push(((k-(PTW.charCodeAt(i)-65))%26+26)%26);}
    const [sp,pp]=pval(pc,S,NPN);ps.push(pp);if(pp<=0.02)det++;
    if(r==0)console.log("  planted #0 best path:",viterbi(pc,S,true)[1]);}
  console.log("  planted: detected (p<=0.02 vs",NPN,"shuffles)",det,"/",NP," p-values:",ps.map(x=>x.toFixed(2)).join(' '));
}
