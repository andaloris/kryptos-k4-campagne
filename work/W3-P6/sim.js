// W3-P6 simulateur. Usage : node sim.js null N seed  |  node sim.js fam N seed
const fs=require('fs'),path=require('path');
const K4="OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
const L=97;
let s=(+process.argv[4]||12345)>>>0;
function rnd(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s;}
function ri(n){return rnd()%n;}
const cnt=new Int32Array(676), touched=new Int32Array(100);
function stats(c){ // returns [A,B,ioc*L*(L-1)]
  const h=[0,0,0,0,0,0,0];for(let i=0;i<L-1;i++)if(c[i]===c[i+1])h[i%7]++;
  let A=0;for(let r=0;r<7;r++)if(h[r]>A)A=h[r];
  let B=0,nt=0;for(let i=0;i+21<L;i++){const k=c[i]*26+c[i+21];if(cnt[k]++>0)B++;touched[nt++]=k;}
  for(let j=0;j<nt;j++)cnt[touched[j]]=0;
  const f=new Int32Array(26);for(let i=0;i<L;i++)f[c[i]]++;let q=0;for(let i=0;i<26;i++)q+=f[i]*(f[i]-1);
  return [A,B,q];
}
const QF=0.040*L*(L-1);
function coset(c,p){let s=0;for(let r=0;r<p;r++){const f=new Int32Array(26);let n=0;for(let i=r;i<L;i+=p){f[c[i]]++;n++;}
  let q=0;for(let i=0;i<26;i++)q+=f[i]*(f[i]-1);s+=q/(n*(n-1));}return s/p;}
const K4C7=coset(Uint8Array.from(K4,ch=>ch.charCodeAt(0)-65),7);
if(process.argv[2]==='k4c'){console.log('K4 coset7 IoC',K4C7.toFixed(4),'coset21',coset(Uint8Array.from(K4,ch=>ch.charCodeAt(0)-65),21).toFixed(4));process.exit(0);}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=ri(i+1);const t=a[i];a[i]=a[j];a[j]=t;}}
const mode=process.argv[2],N=+process.argv[3];
if(mode==='null'||mode==='iid'){
  const c=Uint8Array.from(K4,ch=>ch.charCodeAt(0)-65);
  let nA=0,nB=0,nS=0,nSC=0;
  for(let t=0;t<N;t++){ if(mode==='null')shuffle(c); else for(let i=0;i<L;i++)c[i]=ri(26);
    const [A,B,q]=stats(c);const a=A>=5,b=B>=11,f=q<=QF; if(a)nA++; if(b&&f)nB++; if(a&&b&&f){nS++;if(coset(c,7)<=K4C7+1e-9)nSC++;} }
  console.log(JSON.stringify({mode,N,seed:+process.argv[4],nA,nBF:nB,nS,nSC}));
  process.exit(0);
}
// corpus
const dir='C:/Users/utilisateur/Desktop/k4-campagne/work/W2-P4/dl';
let parts=[];for(const f of fs.readdirSync(dir).filter(x=>/^pg\d+\.txt$/.test(x))){
  const t=fs.readFileSync(path.join(dir,f),'latin1').toUpperCase().replace(/[^A-Z]/g,'');
  parts.push(t.slice(5000,t.length-20000));} // retire en-tetes/pieds Gutenberg grossierement
const corpus=Uint8Array.from(parts.join(''),ch=>ch.charCodeAt(0)-65);
function window(out){const o=ri(corpus.length-L);for(let i=0;i<L;i++)out[i]=corpus[o+i];}
function keyP(p){const k=new Uint8Array(p);for(let i=0;i<p;i++)k[i]=ri(26);return k;}
function randPerm(n){const a=new Int32Array(n);for(let i=0;i<n;i++)a[i]=i;shuffle(a);return a;}
// inverse colonnes largeur w : clair ecrit colonne par colonne (ordre ord) dans grille w de large, lu en lignes
function invCol(P,w,ord,out){let j=0;for(const col of ord)for(let i=col;i<L;i+=w)out[i]=P[j++];}
// colonnes largeur w : clair ecrit en lignes, lu colonne par colonne dans l'ordre ord
function col(P,w,ord,out){let j=0;for(const c of ord)for(let i=c;i<L;i+=w)out[j++]=P[i];}
const P=new Uint8Array(L),T=new Uint8Array(L),C=new Uint8Array(L),R=new Uint8Array(L);
const fams={
 F1(){window(P);const k=keyP(7);for(let i=0;i<L;i++)C[i]=(P[i]+k[i%7])%26;},
 F2(){window(P);const k=keyP(21);for(let i=0;i<L;i++)C[i]=(P[i]+k[i%21])%26;},
 F3(){window(P);invCol(P,21,randPerm(21),T);const k=keyP(7);for(let i=0;i<L;i++)C[i]=(T[i]+k[i%7])%26;},
 F4(){window(P);invCol(P,21,randPerm(21),T);const k=keyP(21);for(let i=0;i<L;i++)C[i]=(T[i]+k[i%21])%26;},
 F5(){window(P);invCol(P,21,randPerm(21),T);window(R);for(let i=0;i<L;i++)C[i]=(T[i]+R[i])%26;},
 F6(){window(P);invCol(P,7,randPerm(7),T);const k=keyP(7);for(let i=0;i<L;i++)C[i]=(T[i]+k[i%7])%26;},
 F7(){window(P);const k=keyP(7);for(let i=0;i<L;i++)T[i]=(P[i]+k[i%7])%26;col(T,7,randPerm(7),C);},
 F8(){window(P);const a=keyP(7),b=keyP(14);for(let i=0;i<L;i++)C[i]=(P[i]+a[i%7]+b[(i/7)|0])%26;},
 F9(){window(P);const p=randPerm(L);for(let i=0;i<L;i++)T[i]=P[p[i]];const k=keyP(7);for(let i=0;i<L;i++)C[i]=(T[i]+k[i%7])%26;},
 F10(){window(P);window(R);for(let i=0;i<L;i++)C[i]=(P[i]+R[i])%26;},
};
const only=process.argv[5]?process.argv[5].split(','):Object.keys(fams);
for(const name of only){let nA=0,nB=0,nF=0,nS=0,nSC=0,nAB=0,sumA=0,sumB=0,sumQ=0;
  for(let t=0;t<N;t++){fams[name]();const [A,B,q]=stats(C);const a=A>=5,b=B>=11,f=q<=QF;
    if(a)nA++;if(b)nB++;if(f)nF++;if(a&&b)nAB++;if(a&&b&&f){nS++;if(coset(C,7)<=K4C7+1e-9)nSC++;}sumA+=A;sumB+=B;sumQ+=q;}
  console.log(JSON.stringify({fam:name,N,nA,nB,nF,nAB,nS,nSC,mA:+(sumA/N).toFixed(3),mB:+(sumB/N).toFixed(3),mIoC:+(sumQ/N/(L*(L-1))).toFixed(4)}));}
