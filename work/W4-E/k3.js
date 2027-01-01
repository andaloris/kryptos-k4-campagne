const fs=require('fs');
const L=fs.readFileSync('../../data/sources.txt','utf8').split(/\r?\n/);
const get=n=>L.find(l=>l.startsWith(n+'\t')).split('\t')[1];
const ct=get('ct:K3'), pt=get('pt:K3'); const N=ct.length;
// rotate: string s laid out in rows of width w (h rows, full grid), rotate clockwise, read rows
function rot(s,w,cw){const h=s.length/w;let o='';
 if(cw){for(let c=0;c<w;c++)for(let r=h-1;r>=0;r--)o+=s[r*w+c];}
 else{for(let c=w-1;c>=0;c--)for(let r=0;r<h;r++)o+=s[r*w+c];}return o;}
const divs=[];for(let d=1;d<=N;d++)if(N%d==0)divs.push(d);
for(const a of divs)for(const b of divs)for(const ca of [1,0])for(const cb of [1,0]){
 const r=rot(rot(ct,a,ca),b,cb); if(r===pt)console.log('ct->pt: width',a,ca?'cw':'ccw','then width',b,cb?'cw':'ccw');}
// decimation: position map pt index i -> ct index j (unique letters ambiguous) -> use derived perm
// derive perm from found method
// perm via index string
function rotI(arr,w,cw){const h=arr.length/w;const o=[];
 if(cw){for(let c=0;c<w;c++)for(let r=h-1;r>=0;r--)o.push(arr[r*w+c]);}
 else{for(let c=w-1;c>=0;c--)for(let r=0;r<h;r++)o.push(arr[r*w+c]);}return o;}
const idx=[...Array(N).keys()];
const P=rotI(rotI(idx,24,1),8,1); // P[i]= ct index giving pt[i]
let ok=P.every((j,i)=>ct[j]===pt[i]);console.log('perm ok',ok, P.slice(0,10));
for(const M of [N,N+1,N-1])for(let a=1;a<M;a++)for(let b=0;b<M;b++){ if(P.every((j,i)=>j===((a*i+b)%M+M)%M)) console.log('ct idx = ',a,'*i+',b,' mod',M);}
// 1-indexed: j+1 = a*(i+1) mod 337 ?
for(let a=1;a<337;a++){ if(P.every((j,i)=>j+1===(a*(i+1))%337)) console.log('1-idx decimation mod 337, a=',a);
 if(P.every((j,i)=>(N-j)===(a*(i+1))%337)) console.log('rev 1-idx decimation mod 337 a=',a);}
