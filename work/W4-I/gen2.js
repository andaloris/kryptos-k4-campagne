var cp=require('child_process'),fs=require('fs');
var W=require('./witnesses.json');var P=W.filter(function(o){return o.w===21}).map(function(o){return o.plain;});
var pos=[];[[22,'EAST'],[26,'NORTHEAST'],[64,'BERLIN'],[70,'CLOCK']].forEach(function(a){for(var i=0;i<a[1].length;i++)pos.push(a[0]-1+i);});
var s=777; function rnd(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296;}
function cover(w,ord){var rows=Math.ceil(97/w),T=new Array(97),o=0;for(var k=0;k<w;k++){var c=ord[k];for(var r=0;r<rows;r++){var i=r*w+c;if(i<97)T[i]=o++;}}
 var inv=new Array(97);for(var i=0;i<97;i++)inv[T[i]]=i;var set={};pos.forEach(function(p){set[inv[p]%16]=1;});return Object.keys(set).length;}
var out=[];
[21,25].forEach(function(w){var n=0,tries=0;while(n<3){tries++;var ord=[];for(var j=0;j<w;j++)ord.push(j);
 for(var j=w-1;j>0;j--){var k=Math.floor(rnd()*(j+1));var t=ord[j];ord[j]=ord[k];ord[k]=t;}
 if(cover(w,ord)<16)continue;
 var key='';for(var j=0;j<16;j++)key+=String.fromCharCode(65+Math.floor(rnd()*26));
 var p=P[(n+(w===25?2:0))%5];
 var ct=cp.execFileSync('../W2-P1/p1.exe',['plant',p,''+w,'0','1','2','1','16',key,ord.join(',')]).toString().trim();
 out.push({id:'w'+w+'c'+(n+1),w:w,plain:p,key:key,ord:ord.join(','),ct:ct});n++;}
 console.log('w',w,'tries',tries);});
fs.writeFileSync('witnesses2.json',JSON.stringify(out,null,1));
