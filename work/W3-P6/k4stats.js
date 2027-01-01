// Etape 1 : statistiques C1 sur K4 (doublets mod 7, bigrammes verticaux largeur 21)
const K4="OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
function doubles(c){const d=[];for(let i=0;i+1<c.length;i++)if(c[i]===c[i+1])d.push(i);return d;}
function sigA(c,m){const d=doubles(c);const h=new Array(m).fill(0);for(const i of d)h[i%m]++;return Math.max(...h);}
// def1 : nb d'occurrences en surplus (somme (n-1) sur types vus >=2) ; def2 : nb de paires egales ; def3 : nb de types repetes
function vert(c,w){const m=new Map();for(let i=0;i+w<c.length;i++){const k=c[i]+c[i+w];m.set(k,(m.get(k)||0)+1);}
 let s1=0,s2=0,s3=0;for(const n of m.values()){if(n>=2){s1+=n-1;s2+=n*(n-1)/2;s3++;}}return [s1,s2,s3];}
function ioc(c){const f=new Array(26).fill(0);for(const x of c)f[x.charCodeAt(0)-65]++;let s=0;for(const n of f)s+=n*(n-1);return s/(c.length*(c.length-1));}
console.log("doubles(0-idx):",doubles(K4).join(","),"mod7:",doubles(K4).map(i=>i%7).join(","));
console.log("A=",sigA(K4,7));
for(const w of [7,14,21,28])console.log("w",w,"vert(surplus,paires,types)=",vert(K4,w).join(","));
console.log("IoC",ioc(K4).toFixed(4));
